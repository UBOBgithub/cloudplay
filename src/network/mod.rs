use anyhow::{anyhow, Result};
use reqwest::Client;
use serde::Deserialize;
use std::collections::HashMap;
use std::net::{IpAddr, SocketAddr};
use std::sync::Arc;
use std::time::{Duration, Instant};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream};
use tokio::sync::RwLock;

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum ConnectionMode {
    Direct,
    CustomProxy(String),
    SystemProxy(String),
    DpiBypass(String), // Local loopback CONNECT proxy with DoH + TLS record split
    LocalProxy(String),
}

impl ConnectionMode {
    pub fn label(&self) -> String {
        match self {
            ConnectionMode::Direct => "Direct".into(),
            ConnectionMode::CustomProxy(p) => format!("Proxy ({})", p),
            ConnectionMode::SystemProxy(p) => format!("System Proxy ({})", p),
            ConnectionMode::DpiBypass(_) => "DPI Bypass (DoH + TLS Split)".into(),
            ConnectionMode::LocalProxy(p) => format!("Auto Local Proxy ({})", p),
        }
    }

    pub fn proxy_url(&self) -> Option<&str> {
        match self {
            ConnectionMode::Direct => None,
            ConnectionMode::CustomProxy(p)
            | ConnectionMode::SystemProxy(p)
            | ConnectionMode::DpiBypass(p)
            | ConnectionMode::LocalProxy(p) => Some(p.as_str()),
        }
    }
}

/// Reads Windows Internet Settings system proxy from HKCU Registry.
#[cfg(target_os = "windows")]
pub fn detect_windows_system_proxy() -> Option<String> {
    use std::os::windows::process::CommandExt;
    const CREATE_NO_WINDOW: u32 = 0x08000000;
    let out = std::process::Command::new("reg")
        .args([
            "query",
            r"HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings",
        ])
        .creation_flags(CREATE_NO_WINDOW)
        .output()
        .ok()?;
    let text = String::from_utf8_lossy(&out.stdout);
    let mut enabled = false;
    let mut server: Option<String> = None;

    for line in text.lines() {
        let trimmed = line.trim();
        if trimmed.starts_with("ProxyEnable") && trimmed.ends_with("0x1") {
            enabled = true;
        } else if trimmed.starts_with("ProxyServer") {
            let parts: Vec<&str> = trimmed.split_whitespace().collect();
            if parts.len() >= 3 {
                server = Some(parts[2..].join(" "));
            }
        }
    }

    if !enabled {
        return None;
    }
    let raw = server?.trim().to_string();
    if raw.is_empty() {
        return None;
    }

    // Handle either "127.0.0.1:7890" or "http=127.0.0.1:8080;https=127.0.0.1:8080;socks=127.0.0.1:1080"
    if raw.contains('=') {
        let mut socks_val = None;
        let mut https_val = None;
        let mut http_val = None;
        for part in raw.split(';') {
            if let Some((k, v)) = part.split_once('=') {
                let k = k.trim().to_lowercase();
                let v = v.trim().to_string();
                if k == "socks" {
                    socks_val = Some(format!("socks5h://{}", v));
                } else if k == "https" {
                    https_val = Some(format!("http://{}", v));
                } else if k == "http" {
                    http_val = Some(format!("http://{}", v));
                }
            }
        }
        socks_val.or(https_val).or(http_val)
    } else if raw.contains("://") {
        Some(raw)
    } else {
        Some(format!("http://{}", raw))
    }
}

#[cfg(not(target_os = "windows"))]
pub fn detect_windows_system_proxy() -> Option<String> {
    std::env::var("HTTPS_PROXY")
        .or_else(|_| std::env::var("ALL_PROXY"))
        .or_else(|_| std::env::var("HTTP_PROXY"))
        .ok()
        .filter(|s| !s.trim().is_empty())
}

/// Scans standard local proxy ports (v2rayN, Clash, Hiddify, Nekoray, Tor, ByeDPI, etc.) in parallel.
pub async fn detect_running_local_proxies() -> Vec<String> {
    let candidates: &[(&str, u16)] = &[
        ("socks5h", 10808), // v2rayN / Hiddify
        ("socks5h", 1080),  // Standard SOCKS5 / ByeDPI / Shadowsocks
        ("socks5h", 2080),  // Nekoray / Sing-box
        ("socks5h", 7890),  // Clash mixed port
        ("socks5h", 7891),  // Clash SOCKS
        ("socks5h", 12334), // Hiddify
        ("socks5h", 9050),  // Tor
        ("http", 10809),    // v2rayN HTTP
        ("http", 8080),     // Generic HTTP proxy
    ];

    let checks = candidates.iter().map(|&(scheme, port)| async move {
        let addr = SocketAddr::from(([127, 0, 0, 1], port));
        let ok = tokio::time::timeout(Duration::from_millis(200), TcpStream::connect(addr))
            .await
            .is_ok_and(|r| r.is_ok());
        if ok {
            Some(format!("{}://127.0.0.1:{}", scheme, port))
        } else {
            None
        }
    });

    futures_util::future::join_all(checks)
        .await
        .into_iter()
        .flatten()
        .collect()
}

#[derive(Deserialize)]
struct DohAnswer {
    #[serde(rename = "type")]
    rtype: u16,
    data: String,
}

#[derive(Deserialize)]
struct DohResponse {
    #[serde(rename = "Answer", default)]
    answer: Vec<DohAnswer>,
}

#[derive(Clone)]
struct DohResolver {
    http: Client,
    cache: Arc<RwLock<HashMap<String, (Vec<IpAddr>, Instant)>>>,
}

impl DohResolver {
    fn new() -> Self {
        let http = Client::builder()
            .timeout(Duration::from_secs(4))
            .no_proxy()
            .build()
            .unwrap_or_else(|_| Client::new());
        Self {
            http,
            cache: Arc::new(RwLock::new(HashMap::new())),
        }
    }

    async fn resolve(&self, host: &str) -> Result<Vec<IpAddr>> {
        if let Ok(ip) = host.parse::<IpAddr>() {
            return Ok(vec![ip]);
        }

        // Check in-memory TTL cache (10 min)
        {
            let guard = self.cache.read().await;
            if let Some((ips, ts)) = guard.get(host) {
                if ts.elapsed() < Duration::from_secs(600) && !ips.is_empty() {
                    return Ok(ips.clone());
                }
            }
        }

        // Try DoH endpoints by IP (bypasses ISP DNS poisoning)
        if !is_valid_hostname(host) {
            return Err(anyhow!("Invalid hostname {}", host));
        }
        let doh_urls = [
            format!("https://1.1.1.1/dns-query?name={}&type=A", host),
            format!("https://8.8.8.8/resolve?name={}&type=A", host),
            format!("https://1.0.0.1/dns-query?name={}&type=A", host),
        ];

        for url in doh_urls {
            let req = self
                .http
                .get(&url)
                .header("Accept", "application/dns-json");
            if let Ok(resp) = req.send().await {
                if let Ok(parsed) = resp.json::<DohResponse>().await {
                    let ips: Vec<IpAddr> = parsed
                        .answer
                        .into_iter()
                        .filter(|a| a.rtype == 1)
                        .filter_map(|a| a.data.parse::<IpAddr>().ok())
                        .collect();
                    if !ips.is_empty() {
                        let mut guard = self.cache.write().await;
                        guard.insert(host.to_string(), (ips.clone(), Instant::now()));
                        return Ok(ips);
                    }
                }
            }
        }

        // Fallback to OS DNS
        let addrs: Vec<IpAddr> = tokio::net::lookup_host((host, 443))
            .await?
            .map(|sa| sa.ip())
            .collect();
        if addrs.is_empty() {
            return Err(anyhow!("Could not resolve host {}", host));
        }
        Ok(addrs)
    }
}

fn is_valid_hostname(host: &str) -> bool {
    !host.is_empty()
        && host.len() <= 253
        && host
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b == b'.' || b == b'-')
}

fn is_allowed_tunnel_host(host: &str) -> bool {
    let h = host.to_ascii_lowercase();
    const ALLOWED_SUFFIXES: &[&str] = &[
        "soundcloud.com",
        "sndcdn.com",
        "lrclib.net",
        "wsrv.nl",
    ];
    is_valid_hostname(&h)
        && ALLOWED_SUFFIXES
            .iter()
            .any(|suffix| h == *suffix || h.ends_with(&format!(".{}", suffix)))
}

static DPI_PROXY_SINGLETON: std::sync::OnceLock<std::sync::Mutex<Option<String>>> =
    std::sync::OnceLock::new();

/// Starts an embedded zero-dependency loopback HTTP CONNECT tunnel with DoH + TLS Record Fragmentation.
/// Reuses the running singleton listener if already started to avoid leaking ports/tasks on reconnect.
pub async fn start_dpi_bypass_proxy() -> Result<String> {
    let slot = DPI_PROXY_SINGLETON.get_or_init(|| std::sync::Mutex::new(None));
    if let Ok(guard) = slot.lock() {
        if let Some(ref existing) = *guard {
            return Ok(existing.clone());
        }
    }

    let listener = TcpListener::bind("127.0.0.1:0").await?;
    let local_addr = listener.local_addr()?;
    let url = format!("http://{}", local_addr);
    let resolver = DohResolver::new();

    if let Ok(mut guard) = slot.lock() {
        if let Some(ref existing) = *guard {
            return Ok(existing.clone());
        }
        *guard = Some(url.clone());
    }

    tokio::spawn(async move {
        loop {
            let Ok((client_stream, _)) = listener.accept().await else {
                continue;
            };
            let res = resolver.clone();
            tokio::spawn(async move {
                let _ = handle_connect_client(client_stream, res).await;
            });
        }
    });

    Ok(url)
}

async fn handle_connect_client(mut client: TcpStream, resolver: DohResolver) -> Result<()> {
    let _ = client.set_nodelay(true);

    // Read HTTP CONNECT request headers
    let mut header_buf = vec![0u8; 4096];
    let mut total = 0usize;
    loop {
        let n = client.read(&mut header_buf[total..]).await?;
        if n == 0 {
            return Ok(());
        }
        total += n;
        if header_buf[..total].windows(4).any(|w| w == b"\r\n\r\n") || total >= header_buf.len() {
            break;
        }
    }

    let req_str = String::from_utf8_lossy(&header_buf[..total]);
    let first_line = req_str.lines().next().unwrap_or("");
    let mut parts = first_line.split_whitespace();
    let method = parts.next().unwrap_or("");
    let target = parts.next().unwrap_or("");

    if !method.eq_ignore_ascii_case("CONNECT") {
        let _ = client
            .write_all(b"HTTP/1.1 405 Method Not Allowed\r\n\r\n")
            .await;
        return Ok(());
    }

    let (host, port) = target
        .rsplit_once(':')
        .map(|(h, p)| (h.to_string(), p.parse::<u16>().unwrap_or(0)))
        .unwrap_or_else(|| (target.to_string(), 443));

    if port != 443 || !is_allowed_tunnel_host(&host) {
        let _ = client
            .write_all(b"HTTP/1.1 403 Forbidden\r\n\r\n")
            .await;
        return Ok(());
    }

    let ips = resolver.resolve(&host).await?;
    let mut upstream_opt = None;
    for ip in ips.into_iter().take(4) {
        let addr = SocketAddr::new(ip, port);
        if let Ok(Ok(stream)) =
            tokio::time::timeout(Duration::from_secs(5), TcpStream::connect(addr)).await
        {
            upstream_opt = Some(stream);
            break;
        }
    }

    let Some(mut upstream) = upstream_opt else {
        let _ = client
            .write_all(b"HTTP/1.1 502 Bad Gateway\r\n\r\n")
            .await;
        return Ok(());
    };
    let _ = upstream.set_nodelay(true);

    client
        .write_all(b"HTTP/1.1 200 Connection Established\r\n\r\n")
        .await?;
    client.flush().await?;

    // Intercept the first client packet (TLS ClientHello) and apply RFC-compliant
    // TLS Handshake Record Fragmentation right across the SNI hostname.
    let mut first_buf = vec![0u8; 8192];
    let n = tokio::time::timeout(Duration::from_secs(8), client.read(&mut first_buf)).await??;
    if n == 0 {
        return Ok(());
    }
    let first_pkt = &first_buf[..n];

    if let Some((rec1, rec2, trailing)) = fragment_tls_client_hello(first_pkt, host.as_bytes()) {
        upstream.write_all(&rec1).await?;
        upstream.flush().await?;
        tokio::time::sleep(Duration::from_millis(2)).await;
        upstream.write_all(&rec2).await?;
        if !trailing.is_empty() {
            upstream.write_all(&trailing).await?;
        }
        upstream.flush().await?;
    } else if first_pkt.len() > 2 {
        // Fallback TCP-level split
        upstream.write_all(&first_pkt[..2]).await?;
        upstream.flush().await?;
        tokio::time::sleep(Duration::from_millis(2)).await;
        upstream.write_all(&first_pkt[2..]).await?;
        upstream.flush().await?;
    } else {
        upstream.write_all(first_pkt).await?;
        upstream.flush().await?;
    }

    // Bidirectional zero-copy relay for the rest of the TLS session
    let _ = tokio::io::copy_bidirectional(&mut client, &mut upstream).await;
    Ok(())
}

/// Splits a TLS Handshake ClientHello record (`0x16`) into two valid TLS records,
/// slicing right through the middle of the SNI hostname if present.
pub fn fragment_tls_client_hello(
    pkt: &[u8],
    sni_host: &[u8],
) -> Option<(Vec<u8>, Vec<u8>, Vec<u8>)> {
    if pkt.len() < 10 || pkt[0] != 0x16 {
        return None;
    }
    let ver_maj = pkt[1];
    let ver_min = pkt[2];
    let rec_len = ((pkt[3] as usize) << 8) | (pkt[4] as usize);
    if rec_len < 4 || pkt.len() < 5 + rec_len {
        return None;
    }

    let payload = &pkt[5..5 + rec_len];
    let trailing = pkt[5 + rec_len..].to_vec();

    // Locate the SNI hostname inside ClientHello payload and split right through its center
    let split_at = if sni_host.len() >= 4 {
        payload
            .windows(sni_host.len())
            .position(|w| w.eq_ignore_ascii_case(sni_host))
            .map(|pos| pos + sni_host.len() / 2)
            .filter(|&s| s > 0 && s < rec_len)
            .unwrap_or(2)
    } else {
        2
    };

    let len1 = split_at;
    let len2 = rec_len - split_at;

    let mut rec1 = Vec::with_capacity(5 + len1);
    rec1.extend_from_slice(&[0x16, ver_maj, ver_min, (len1 >> 8) as u8, (len1 & 0xff) as u8]);
    rec1.extend_from_slice(&payload[..split_at]);

    let mut rec2 = Vec::with_capacity(5 + len2);
    rec2.extend_from_slice(&[0x16, ver_maj, ver_min, (len2 >> 8) as u8, (len2 & 0xff) as u8]);
    rec2.extend_from_slice(&payload[split_at..]);

    Some((rec1, rec2, trailing))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_tls_client_hello_fragmentation() {
        let mut pkt = vec![0x16, 0x03, 0x01, 0x00, 20];
        pkt.extend_from_slice(b"xxxxsoundcloud.comyy");
        let (r1, r2, trail) = fragment_tls_client_hello(&pkt, b"soundcloud.com").unwrap();
        assert!(trail.is_empty());
        assert_eq!(r1[0], 0x16);
        assert_eq!(r2[0], 0x16);
        // Combined payloads must equal original payload byte-for-byte
        let mut combined = Vec::new();
        combined.extend_from_slice(&r1[5..]);
        combined.extend_from_slice(&r2[5..]);
        assert_eq!(combined, b"xxxxsoundcloud.comyy");
        // Neither fragment contains the full "soundcloud.com" string
        assert!(!r1[5..].windows(14).any(|w| w == b"soundcloud.com"));
        assert!(!r2[5..].windows(14).any(|w| w == b"soundcloud.com"));
    }
}
