use anyhow::{anyhow, Context, Result};
use regex::Regex;
use reqwest::Client;

use super::API_V2_BASE;

/// Verifies if a cached client_id is still accepted by SoundCloud API v2.
pub async fn verify_client_id(http: &Client, client_id: &str) -> bool {
    let url = format!("{}/tracks/293?client_id={}", API_V2_BASE, client_id);
    match http.get(&url).send().await {
        Ok(resp) => resp.status().is_success() || resp.status().as_u16() == 404,
        Err(_) => false,
    }
}

/// Scrapes a fresh public `client_id` from SoundCloud.
/// Tries `m.soundcloud.com` first (fast single-request HTML extraction and reachable directly from Russia),
/// then falls back to `soundcloud.com` desktop JS bundles.
pub async fn scrape_client_id(http: &Client) -> Result<String> {
    let cid_re = Regex::new(r#"client_?[iI]d["':=\s]+["']?([a-zA-Z0-9]{32})"#)?;

    // 1. Fast path: m.soundcloud.com embeds clientId directly in HTML and works directly from RU
    if let Ok(resp) = http
        .get("https://m.soundcloud.com/")
        .header(
            "User-Agent",
            "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
        )
        .send()
        .await
    {
        if let Ok(html) = resp.text().await {
            for caps in cid_re.captures_iter(&html) {
                if let Some(m) = caps.get(1) {
                    let candidate = m.as_str().to_string();
                    if verify_client_id(http, &candidate).await {
                        return Ok(candidate);
                    }
                }
            }
            // Also check m.sndcdn.com Next.js chunks if not inline
            if let Ok(chunk_re) = Regex::new(r#"https://m\.sndcdn\.com/[^\s"']+\.js"#) {
                let mut chunks: Vec<String> = chunk_re
                    .find_iter(&html)
                    .map(|m| m.as_str().to_string())
                    .collect();
                chunks.reverse();
                for url in chunks.into_iter().take(8) {
                    if let Ok(r) = http.get(&url).send().await {
                        if let Ok(js) = r.text().await {
                            if let Some(caps) = cid_re.captures(&js) {
                                if let Some(m) = caps.get(1) {
                                    let candidate = m.as_str().to_string();
                                    if verify_client_id(http, &candidate).await {
                                        return Ok(candidate);
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // 2. Fallback: desktop soundcloud.com web bundles
    let html = http
        .get("https://soundcloud.com")
        .send()
        .await
        .context("Failed to reach soundcloud.com / m.soundcloud.com (check network or proxy settings)")?
        .text()
        .await?;

    let script_re = Regex::new(r#"https://a-v2\.sndcdn\.com/assets/[^\s"']+\.js"#)?;
    let mut script_urls: Vec<String> = script_re
        .find_iter(&html)
        .map(|m| m.as_str().to_string())
        .collect();

    script_urls.reverse();

    for url in script_urls.into_iter().take(10) {
        let Ok(resp) = http.get(&url).send().await else {
            continue;
        };
        let Ok(js) = resp.text().await else {
            continue;
        };
        if let Some(caps) = cid_re.captures(&js) {
            if let Some(m) = caps.get(1) {
                let candidate = m.as_str().to_string();
                if verify_client_id(http, &candidate).await {
                    return Ok(candidate);
                }
            }
        }
    }

    Err(anyhow!(
        "Could not extract SoundCloud client_id from SoundCloud web assets"
    ))
}
