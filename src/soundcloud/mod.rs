pub mod api;
pub mod auth;

use anyhow::{Context, Result};
use reqwest::{Client, Proxy};
use std::sync::Arc;
use std::time::Duration;
use tokio::sync::RwLock;

use crate::config::AppConfig;
use crate::network::{
    detect_running_local_proxies, detect_windows_system_proxy, start_dpi_bypass_proxy,
    ConnectionMode,
};

pub const API_V2_BASE: &str = "https://api-v2.soundcloud.com";
const USER_AGENT: &str = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";

#[derive(Clone)]
pub struct SoundCloudClient {
    pub http: Client,
    pub client_id: Arc<RwLock<Option<String>>>,
    pub oauth_token: Arc<RwLock<Option<String>>>,
    pub me: Arc<RwLock<Option<crate::models::Artist>>>,
    pub mode: ConnectionMode,
}

fn build_http_client(proxy_url: Option<&str>, timeout_secs: u64) -> Result<Client> {
    let mut builder = Client::builder()
        .user_agent(USER_AGENT)
        .connect_timeout(Duration::from_secs(timeout_secs.min(10)))
        .timeout(Duration::from_secs(timeout_secs))
        .pool_max_idle_per_host(4);

    if let Some(p) = proxy_url.filter(|s| !s.trim().is_empty()) {
        let proxy = Proxy::all(p.trim()).with_context(|| format!("Invalid proxy URL: {}", p))?;
        builder = builder.proxy(proxy);
    } else {
        builder = builder.no_proxy();
    }

    builder.build().context("Failed to build HTTP client")
}

async fn probe_soundcloud(http: &Client) -> bool {
    http.head("https://api-v2.soundcloud.com/tracks/293")
        .timeout(Duration::from_secs(4))
        .send()
        .await
        .is_ok_and(|r| r.status().as_u16() < 500)
}

impl SoundCloudClient {
    pub fn new(config: &AppConfig) -> Result<Self> {
        let mode = if let Some(p) = config.proxy.as_deref().filter(|s| !s.trim().is_empty()) {
            ConnectionMode::CustomProxy(p.trim().to_string())
        } else if let Some(sys) = detect_windows_system_proxy() {
            ConnectionMode::SystemProxy(sys)
        } else {
            ConnectionMode::Direct
        };
        let http = build_http_client(mode.proxy_url(), 30)?;

        Ok(Self {
            http,
            client_id: Arc::new(RwLock::new(config.cached_client_id.clone())),
            oauth_token: Arc::new(RwLock::new(
                config
                    .oauth_token
                    .clone()
                    .filter(|s| !s.trim().is_empty()),
            )),
            me: Arc::new(RwLock::new(None)),
            mode,
        })
    }

    /// Automatically selects the best working connection mode to SoundCloud:
    /// Custom proxy -> Windows System proxy -> Direct -> Built-in DPI Bypass (DoH + TLS split) -> Auto-detected local proxies.
    pub async fn connect_smart(config: &AppConfig, force_dpi_bypass: bool) -> Result<Self> {
        let mut selected_mode = None;

        // 1. Explicit user proxy always wins
        if let Some(p) = config.proxy.as_deref().filter(|s| !s.trim().is_empty()) {
            selected_mode = Some(ConnectionMode::CustomProxy(p.trim().to_string()));
        }

        // 2. Forced DPI bypass via CLI
        if selected_mode.is_none() && force_dpi_bypass {
            if let Ok(url) = start_dpi_bypass_proxy().await {
                selected_mode = Some(ConnectionMode::DpiBypass(url));
            }
        }

        // 3. Windows system proxy (v2rayN / Hiddify / Clash / Nekoray system proxy)
        if selected_mode.is_none() {
            if let Some(sys) = detect_windows_system_proxy() {
                if let Ok(test_http) = build_http_client(Some(&sys), 5) {
                    if probe_soundcloud(&test_http).await {
                        selected_mode = Some(ConnectionMode::SystemProxy(sys));
                    }
                }
            }
        }

        // 4. Direct connection check
        if selected_mode.is_none() {
            if let Ok(test_http) = build_http_client(None, 4) {
                if probe_soundcloud(&test_http).await {
                    selected_mode = Some(ConnectionMode::Direct);
                }
            }
        }

        // 5. Built-in DPI Bypass (DoH + TLS ClientHello Record Split)
        let mut started_dpi: Option<String> = None;
        if selected_mode.is_none() && config.dpi_bypass {
            if let Ok(url) = start_dpi_bypass_proxy().await {
                started_dpi = Some(url.clone());
                if let Ok(test_http) = build_http_client(Some(&url), 6) {
                    if probe_soundcloud(&test_http).await {
                        selected_mode = Some(ConnectionMode::DpiBypass(url));
                    }
                }
            }
        }

        // 6. Auto-scan running local proxies (v2rayN, Clash, Hiddify, Nekoray, ByeDPI, Tor)
        if selected_mode.is_none() {
            for candidate in detect_running_local_proxies().await {
                if let Ok(test_http) = build_http_client(Some(&candidate), 5) {
                    if probe_soundcloud(&test_http).await {
                        selected_mode = Some(ConnectionMode::LocalProxy(candidate));
                        break;
                    }
                }
            }
        }

        let mode = selected_mode.unwrap_or_else(|| {
            if let Some(dpi) = started_dpi {
                ConnectionMode::DpiBypass(dpi)
            } else {
                ConnectionMode::Direct
            }
        });

        let http = build_http_client(mode.proxy_url(), 30)?;
        Ok(Self {
            http,
            client_id: Arc::new(RwLock::new(config.cached_client_id.clone())),
            oauth_token: Arc::new(RwLock::new(
                config
                    .oauth_token
                    .clone()
                    .filter(|s| !s.trim().is_empty()),
            )),
            me: Arc::new(RwLock::new(None)),
            mode,
        })
    }

    /// Ensures we have a working client_id, scraping SoundCloud's web bundles if needed.
    /// Returns the active client_id.
    pub async fn ensure_client_id(&self) -> Result<String> {
        {
            let guard = self.client_id.read().await;
            if let Some(cid) = guard.as_ref() {
                if !cid.is_empty() && auth::verify_client_id(&self.http, cid).await {
                    return Ok(cid.clone());
                }
            }
        }

        let fresh = auth::scrape_client_id(&self.http).await?;
        let mut guard = self.client_id.write().await;
        *guard = Some(fresh.clone());
        Ok(fresh)
    }

    pub async fn get_client_id(&self) -> Result<String> {
        let existing = self.client_id.read().await.clone();
        match existing {
            Some(cid) if !cid.is_empty() => Ok(cid),
            _ => self.ensure_client_id().await,
        }
    }

    #[allow(dead_code)]
    pub async fn set_oauth_token(&self, token: Option<String>) {
        let clean = token.map(|t| t.trim().to_string()).filter(|t| !t.is_empty());
        *self.oauth_token.write().await = clean;
        *self.me.write().await = None;
    }

    pub async fn is_authenticated(&self) -> bool {
        self.oauth_token.read().await.is_some()
    }

    pub(crate) async fn apply_auth(&self, req: reqwest::RequestBuilder) -> reqwest::RequestBuilder {
        if let Some(token) = self.oauth_token.read().await.as_ref() {
            req.header("Authorization", format!("OAuth {}", token))
        } else {
            req
        }
    }
}
