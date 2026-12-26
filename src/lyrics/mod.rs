use anyhow::{anyhow, Result};
use reqwest::Client;
use serde::{Deserialize, Serialize};
use std::time::Duration;

#[derive(Debug, Clone, Serialize)]
pub struct SyncedLine {
    pub time_ms: u64,
    pub text: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct LyricsData {
    pub track_name: String,
    pub artist_name: String,
    pub synced: Vec<SyncedLine>,
    pub plain: Vec<String>,
}

#[derive(Deserialize)]
struct LrcLibItem {
    #[serde(rename = "trackName", default)]
    track_name: String,
    #[serde(rename = "artistName", default)]
    artist_name: String,
    #[serde(default)]
    duration: Option<f64>,
    #[serde(rename = "syncedLyrics")]
    synced_lyrics: Option<String>,
    #[serde(rename = "plainLyrics")]
    plain_lyrics: Option<String>,
}

fn pick_best_item(items: Vec<LrcLibItem>, duration_ms: Option<u64>, require_synced: bool) -> Option<LrcLibItem> {
    let target_secs = duration_ms.map(|ms| ms as f64 / 1000.0);
    let mut candidates: Vec<LrcLibItem> = items
        .into_iter()
        .filter(|i| {
            let has_synced = i.synced_lyrics.as_deref().is_some_and(|s| !s.trim().is_empty());
            let has_plain = i.plain_lyrics.as_deref().is_some_and(|s| !s.trim().is_empty());
            if require_synced {
                has_synced
            } else {
                has_synced || has_plain
            }
        })
        .collect();
    if candidates.is_empty() {
        return None;
    }
    if let Some(target) = target_secs {
        candidates.sort_by(|a, b| {
            let a_sync = a.synced_lyrics.as_deref().is_some_and(|s| !s.trim().is_empty());
            let b_sync = b.synced_lyrics.as_deref().is_some_and(|s| !s.trim().is_empty());
            let da = a.duration.map(|d| (d - target).abs()).unwrap_or(9999.0);
            let db = b.duration.map(|d| (d - target).abs()).unwrap_or(9999.0);
            // Prefer synced over plain, then closest duration match
            b_sync
                .cmp(&a_sync)
                .then_with(|| da.partial_cmp(&db).unwrap_or(std::cmp::Ordering::Equal))
        });
    }
    candidates.into_iter().next()
}

/// Fetches synced or plain lyrics from the free, keyless LRCLIB API using the shared HTTP client.
pub async fn fetch_lyrics(
    http: &Client,
    artist: &str,
    title: &str,
    duration_ms: Option<u64>,
) -> Result<LyricsData> {
    let ua = concat!("cloudplay/", env!("CARGO_PKG_VERSION"));
    let clean_title = clean_track_title(title);

    // 1. Try direct search on lrclib.net (preferring synced + closest duration match)
    let query = format!("{} {}", artist, clean_title);
    let resp = http
        .get("https://lrclib.net/api/search")
        .header("User-Agent", ua)
        .timeout(Duration::from_secs(8))
        .query(&[("q", query.as_str())])
        .send()
        .await?
        .error_for_status()?;

    let items: Vec<LrcLibItem> = resp.json().await?;
    let plain_fallback = pick_best_item(items, duration_ms, false);
    if let Some(ref item) = plain_fallback {
        if item
            .synced_lyrics
            .as_deref()
            .is_some_and(|s| !s.trim().is_empty())
        {
            return Ok(build_lyrics(plain_fallback.unwrap()));
        }
    }

    // 2. Fallback: search by cleaned title only (SoundCloud uploader name often differs from artist)
    if let Ok(resp2) = http
        .get("https://lrclib.net/api/search")
        .header("User-Agent", ua)
        .timeout(Duration::from_secs(8))
        .query(&[("q", clean_title.as_str())])
        .send()
        .await
        .and_then(|r| r.error_for_status())
    {
        if let Ok(items2) = resp2.json::<Vec<LrcLibItem>>().await {
            if let Some(synced_best) = pick_best_item(items2, duration_ms, true) {
                return Ok(build_lyrics(synced_best));
            }
        }
    }

    if let Some(fallback) = plain_fallback {
        return Ok(build_lyrics(fallback));
    }

    Err(anyhow!("Lyrics not found for '{}'", clean_title))
}

fn build_lyrics(item: LrcLibItem) -> LyricsData {
    let synced = item
        .synced_lyrics
        .as_deref()
        .map(parse_lrc)
        .unwrap_or_default();
    let plain = item
        .plain_lyrics
        .as_deref()
        .map(|s| s.lines().map(|l| l.to_string()).collect())
        .unwrap_or_default();
    LyricsData {
        track_name: item.track_name,
        artist_name: item.artist_name,
        synced,
        plain,
    }
}

/// Strips common SoundCloud noise like "(Official Audio)", "[Free DL]", etc. (case-insensitive).
fn clean_track_title(title: &str) -> String {
    let mut s = title.to_string();
    for pat in [
        r"(?i)\(\s*official\s+audio\s*\)",
        r"(?i)\(\s*official\s+video\s*\)",
        r"(?i)\[\s*free\s*dl\s*\]",
        r"(?i)\(\s*lyrics\s*\)",
    ] {
        if let Ok(re) = regex::Regex::new(pat) {
            s = re.replace_all(&s, "").to_string();
        }
    }
    s.trim().to_string()
}

/// Parses `[mm:ss.xx] line` LRC format (including multi-timestamp lines) into sorted timestamped lines.
pub fn parse_lrc(lrc: &str) -> Vec<SyncedLine> {
    let mut out = Vec::new();
    for line in lrc.lines() {
        let mut rest = line.trim();
        let mut timestamps = Vec::new();
        while let Some(after_open) = rest.strip_prefix('[') {
            let Some((ts, after_close)) = after_open.split_once(']') else {
                break;
            };
            if let Some((m_str, s_str)) = ts.split_once(':') {
                if let (Ok(mins), Ok(secs)) = (m_str.parse::<u64>(), s_str.parse::<f64>()) {
                    let time_ms = mins * 60_000 + (secs * 1000.0).round() as u64;
                    timestamps.push(time_ms);
                    rest = after_close;
                    continue;
                }
            }
            break;
        }
        let text = rest.trim();
        if !timestamps.is_empty() && !text.is_empty() {
            for time_ms in timestamps {
                out.push(SyncedLine {
                    time_ms,
                    text: text.to_string(),
                });
            }
        }
    }
    out.sort_by_key(|l| l.time_ms);
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_lrc() {
        let lrc = "[00:12.50] Hello world\n[01:05.00] Second line";
        let lines = parse_lrc(lrc);
        assert_eq!(lines.len(), 2);
        assert_eq!(lines[0].time_ms, 12_500);
        assert_eq!(lines[0].text, "Hello world");
        assert_eq!(lines[1].time_ms, 65_000);
    }

    #[test]
    fn test_parse_lrc_multi_timestamp() {
        let lrc = "[00:12.00][01:05.50] Chorus line\n[00:30.00] Verse";
        let lines = parse_lrc(lrc);
        assert_eq!(lines.len(), 3);
        assert_eq!(lines[0].time_ms, 12_000);
        assert_eq!(lines[0].text, "Chorus line");
        assert_eq!(lines[1].time_ms, 30_000);
        assert_eq!(lines[1].text, "Verse");
        assert_eq!(lines[2].time_ms, 65_500);
        assert_eq!(lines[2].text, "Chorus line");
    }
}
