use anyhow::{anyhow, Context, Result};
use serde::{Deserialize, Serialize};

use super::{SoundCloudClient, API_V2_BASE};
use crate::models::{Artist, Playlist, Track, Transcoding};

#[derive(Debug, Clone, Serialize)]
#[serde(tag = "kind", content = "data")]
pub enum ResolvedUrl {
    Track(Track),
    Playlist(Playlist),
    Artist(Artist, Vec<Track>),
}

#[derive(Debug, Deserialize)]
struct CollectionResponse<T> {
    #[serde(default = "Vec::new")]
    collection: Vec<T>,
    #[serde(default)]
    next_href: Option<String>,
}

#[derive(Debug, Deserialize)]
struct RawTranscodingFormat {
    protocol: String,
    mime_type: String,
}

#[derive(Debug, Deserialize)]
struct RawTranscoding {
    url: String,
    #[serde(default)]
    duration: u64,
    #[serde(default)]
    snipped: bool,
    format: RawTranscodingFormat,
}

#[derive(Debug, Deserialize)]
struct RawMedia {
    #[serde(default)]
    transcodings: Vec<RawTranscoding>,
}

#[derive(Debug, Deserialize)]
struct RawUser {
    id: u64,
    #[serde(default)]
    username: String,
    #[serde(default)]
    full_name: String,
    #[serde(default)]
    followers_count: u64,
    #[serde(default)]
    track_count: u64,
    avatar_url: Option<String>,
    #[serde(default)]
    permalink_url: String,
}

#[derive(Debug, Deserialize)]
struct RawTrack {
    id: u64,
    #[serde(default)]
    title: Option<String>,
    #[serde(default)]
    duration: u64,
    #[serde(default)]
    full_duration: u64,
    artwork_url: Option<String>,
    waveform_url: Option<String>,
    #[serde(default)]
    permalink_url: String,
    #[serde(default)]
    policy: Option<String>,
    #[serde(default)]
    monetization_model: Option<String>,
    #[serde(default)]
    playback_count: Option<u64>,
    #[serde(default)]
    likes_count: Option<u64>,
    #[serde(default)]
    track_authorization: Option<String>,
    user: Option<RawUser>,
    media: Option<RawMedia>,
}

#[derive(Debug, Deserialize)]
struct RawPlaylist {
    id: u64,
    #[serde(default)]
    title: String,
    #[serde(default)]
    track_count: usize,
    artwork_url: Option<String>,
    permalink_url: Option<String>,
    user: Option<RawUser>,
    #[serde(default)]
    tracks: Vec<RawTrack>,
}

#[derive(Debug, Deserialize)]
struct RawLikeItem {
    track: Option<RawTrack>,
}

#[derive(Debug, Deserialize)]
struct StreamUrlResponse {
    url: String,
}

#[derive(Debug, Deserialize)]
struct WaveformResponse {
    #[serde(default)]
    samples: Vec<u16>,
}

fn convert_user(u: RawUser) -> Artist {
    Artist {
        id: u.id,
        username: u.username,
        full_name: u.full_name,
        followers_count: u.followers_count,
        track_count: u.track_count,
        avatar_url: u.avatar_url,
        permalink_url: u.permalink_url,
    }
}

fn convert_track(t: RawTrack) -> Option<Track> {
    let title = t.title?;
    let user = t.user;
    let artist = user
        .as_ref()
        .map(|u| u.username.clone())
        .unwrap_or_else(|| "Unknown".to_string());
    let artist_id = user.as_ref().map(|u| u.id).unwrap_or(0);
    let artwork_url = t
        .artwork_url
        .or_else(|| user.and_then(|u| u.avatar_url));

    let transcodings: Vec<Transcoding> = t
        .media
        .map(|m| {
            m.transcodings
                .into_iter()
                .map(|tr| Transcoding {
                    url: tr.url,
                    protocol: tr.format.protocol,
                    mime_type: tr.format.mime_type,
                    snipped: tr.snipped,
                    duration_ms: tr.duration,
                })
                .collect()
        })
        .unwrap_or_default();

    let full_dur = if t.full_duration > 0 {
        t.full_duration
    } else {
        t.duration
    };
    let is_go_plus = t.policy.as_deref() == Some("SNIP")
        || t.monetization_model.as_deref() == Some("SUB_HIGH_TIER")
        || (full_dur > 0 && t.duration > 0 && t.duration + 2000 < full_dur)
        || transcodings.iter().all(|tr| tr.snipped) && !transcodings.is_empty();

    Some(Track {
        id: t.id,
        title,
        artist,
        artist_id,
        duration_ms: t.duration,
        full_duration_ms: full_dur,
        artwork_url,
        waveform_url: t.waveform_url,
        permalink_url: t.permalink_url,
        is_go_plus,
        playback_count: t.playback_count.unwrap_or(0),
        likes_count: t.likes_count.unwrap_or(0),
        track_authorization: t.track_authorization,
        transcodings,
        local_path: None,
    })
}

fn convert_playlist(p: RawPlaylist) -> Playlist {
    let author = p
        .user
        .map(|u| u.username)
        .unwrap_or_else(|| "Unknown".to_string());
    let tracks: Vec<Track> = p.tracks.into_iter().filter_map(convert_track).collect();
    Playlist {
        id: p.id.to_string(),
        title: p.title,
        author,
        track_count: p.track_count.max(tracks.len()),
        artwork_url: p.artwork_url,
        permalink_url: p.permalink_url,
        is_local: false,
        tracks,
    }
}

impl SoundCloudClient {
    pub async fn search_tracks(&self, query: &str, limit: usize) -> Result<Vec<Track>> {
        let cid = self.get_client_id().await?;
        let url = format!("{}/search/tracks", API_V2_BASE);
        let req = self.http.get(&url).query(&[
            ("q", query),
            ("client_id", &cid),
            ("limit", &limit.to_string()),
        ]);
        let resp = self.apply_auth(req).await.send().await?;
        let data: CollectionResponse<RawTrack> = resp
            .error_for_status()
            .context("Track search failed")?
            .json()
            .await?;
        Ok(data.collection.into_iter().filter_map(convert_track).collect())
    }

    pub async fn search_playlists(&self, query: &str, limit: usize) -> Result<Vec<Playlist>> {
        let cid = self.get_client_id().await?;
        let url = format!("{}/search/playlists", API_V2_BASE);
        let req = self.http.get(&url).query(&[
            ("q", query),
            ("client_id", &cid),
            ("limit", &limit.to_string()),
        ]);
        let resp = self.apply_auth(req).await.send().await?;
        let data: CollectionResponse<RawPlaylist> = resp
            .error_for_status()
            .context("Playlist search failed")?
            .json()
            .await?;
        Ok(data.collection.into_iter().map(convert_playlist).collect())
    }

    pub async fn search_artists(&self, query: &str, limit: usize) -> Result<Vec<Artist>> {
        let cid = self.get_client_id().await?;
        let url = format!("{}/search/users", API_V2_BASE);
        let req = self.http.get(&url).query(&[
            ("q", query),
            ("client_id", &cid),
            ("limit", &limit.to_string()),
        ]);
        let resp = self.apply_auth(req).await.send().await?;
        let data: CollectionResponse<RawUser> = resp
            .error_for_status()
            .context("Artist search failed")?
            .json()
            .await?;
        Ok(data.collection.into_iter().map(convert_user).collect())
    }

    pub async fn get_artist_tracks(&self, artist_id: u64, limit: usize) -> Result<Vec<Track>> {
        let cid = self.get_client_id().await?;
        let url = format!("{}/users/{}/tracks", API_V2_BASE, artist_id);
        let req = self
            .http
            .get(&url)
            .query(&[("client_id", &cid), ("limit", &limit.to_string())]);
        let resp = self.apply_auth(req).await.send().await?;
        let data: CollectionResponse<RawTrack> = resp.error_for_status()?.json().await?;
        Ok(data.collection.into_iter().filter_map(convert_track).collect())
    }

    /// Fetches a full playlist and hydrates any stub track IDs returned by SoundCloud.
    pub async fn get_playlist_full(&self, playlist_id: &str) -> Result<Playlist> {
        let cid = self.get_client_id().await?;
        let url = format!("{}/playlists/{}", API_V2_BASE, playlist_id);
        let req = self.http.get(&url).query(&[("client_id", &cid)]);
        let resp = self.apply_auth(req).await.send().await?;
        let raw: RawPlaylist = resp.error_for_status()?.json().await?;

        let mut hydrated_tracks = Vec::new();
        let mut missing_ids = Vec::new();

        for rt in raw.tracks {
            if rt.title.is_some() && rt.media.is_some() {
                if let Some(t) = convert_track(rt) {
                    hydrated_tracks.push(t);
                }
            } else {
                missing_ids.push(rt.id);
            }
        }

        // Hydrate missing track stubs in batches of 40
        for chunk in missing_ids.chunks(40) {
            let ids_param: String = chunk
                .iter()
                .map(|id| id.to_string())
                .collect::<Vec<_>>()
                .join(",");
            let t_url = format!("{}/tracks", API_V2_BASE);
            let t_req = self
                .http
                .get(&t_url)
                .query(&[("ids", ids_param.as_str()), ("client_id", cid.as_str())]);
            if let Ok(r) = self.apply_auth(t_req).await.send().await {
                if let Ok(list) = r.json::<Vec<RawTrack>>().await {
                    for rt in list {
                        if let Some(t) = convert_track(rt) {
                            hydrated_tracks.push(t);
                        }
                    }
                }
            }
        }

        let author = raw
            .user
            .map(|u| u.username)
            .unwrap_or_else(|| "Unknown".to_string());
        Ok(Playlist {
            id: raw.id.to_string(),
            title: raw.title,
            author,
            track_count: hydrated_tracks.len(),
            artwork_url: raw.artwork_url,
            permalink_url: raw.permalink_url,
            is_local: false,
            tracks: hydrated_tracks,
        })
    }

    pub async fn get_track(&self, track_id: u64) -> Result<Track> {
        let cid = self.get_client_id().await?;
        let url = format!("{}/tracks/{}", API_V2_BASE, track_id);
        let req = self.http.get(&url).query(&[("client_id", &cid)]);
        let resp = self.apply_auth(req).await.send().await?;
        let raw: RawTrack = resp.error_for_status()?.json().await?;
        convert_track(raw).ok_or_else(|| anyhow!("Track {} has no metadata", track_id))
    }

    /// Fetches SoundCloud related tracks for Autoplay / Radio mode.
    pub async fn get_related_tracks(&self, track_id: u64, limit: usize) -> Result<Vec<Track>> {
        let cid = self.get_client_id().await?;
        let url = format!("{}/tracks/{}/related", API_V2_BASE, track_id);
        let req = self
            .http
            .get(&url)
            .query(&[("client_id", &cid), ("limit", &limit.to_string())]);
        let resp = self.apply_auth(req).await.send().await?;
        let data: CollectionResponse<RawTrack> = resp.error_for_status()?.json().await?;
        Ok(data.collection.into_iter().filter_map(convert_track).collect())
    }

    /// Resolves any SoundCloud URL (track, playlist, or artist) via `/resolve`.
    pub async fn resolve_url(&self, raw_url: &str) -> Result<ResolvedUrl> {
        let mut target = raw_url.trim().to_string();
        if !target.starts_with("http://") && !target.starts_with("https://") {
            target = format!("https://{}", target);
        }
        // Normalize m.soundcloud.com to soundcloud.com for /resolve
        target = target.replace("https://m.soundcloud.com/", "https://soundcloud.com/");

        // Follow short on.soundcloud.com redirects if needed
        if target.contains("on.soundcloud.com/") {
            if let Ok(r) = self.http.get(&target).send().await {
                let final_u = r.url().to_string();
                if final_u.contains("soundcloud.com") {
                    target = final_u;
                }
            }
        }

        let cid = self.get_client_id().await?;
        let url = format!("{}/resolve", API_V2_BASE);
        let req = self
            .http
            .get(&url)
            .query(&[("url", target.as_str()), ("client_id", cid.as_str())]);
        let resp = self.apply_auth(req).await.send().await?;
        let val: serde_json::Value = resp
            .error_for_status()
            .context("Could not resolve SoundCloud URL")?
            .json()
            .await?;

        let kind = val.get("kind").and_then(|k| k.as_str()).unwrap_or("");
        match kind {
            "track" => {
                let raw: RawTrack = serde_json::from_value(val)?;
                let track = convert_track(raw).ok_or_else(|| anyhow!("Invalid track data"))?;
                Ok(ResolvedUrl::Track(track))
            }
            "playlist" => {
                let raw: RawPlaylist = serde_json::from_value(val)?;
                let full = self.get_playlist_full(&raw.id.to_string()).await?;
                Ok(ResolvedUrl::Playlist(full))
            }
            "user" => {
                let raw: RawUser = serde_json::from_value(val)?;
                let artist = convert_user(raw);
                let tracks = self.get_artist_tracks(artist.id, 40).await?;
                Ok(ResolvedUrl::Artist(artist, tracks))
            }
            other => Err(anyhow!("Unsupported SoundCloud URL type: '{}'", other)),
        }
    }

    /// Resolves a SoundCloud transcoding URL into a direct audio or HLS m3u8 URL.
    pub async fn resolve_stream_url(
        &self,
        transcoding_url: &str,
        track_authorization: Option<&str>,
    ) -> Result<String> {
        let cid = self.get_client_id().await?;
        let mut params: Vec<(&str, &str)> = vec![("client_id", &cid)];
        if let Some(auth) = track_authorization.filter(|s| !s.is_empty()) {
            params.push(("track_authorization", auth));
        }
        let req = self.http.get(transcoding_url).query(&params);
        let resp = self.apply_auth(req).await.send().await?;
        let data: StreamUrlResponse = resp
            .error_for_status()
            .context("Failed to resolve stream URL")?
            .json()
            .await?;
        Ok(data.url)
    }

    /// Fetches SoundCloud waveform JSON and downsamples it to `target_bars` peaks (0..=100).
    pub async fn fetch_waveform(&self, waveform_url: &str, target_bars: usize) -> Result<Vec<u8>> {
        let resp: WaveformResponse = self
            .http
            .get(waveform_url)
            .send()
            .await?
            .error_for_status()?
            .json()
            .await?;
        if resp.samples.is_empty() || target_bars == 0 {
            return Ok(Vec::new());
        }
        let max_val = resp.samples.iter().copied().max().unwrap_or(1).max(1) as f32;
        let step = (resp.samples.len() as f32 / target_bars as f32).max(1.0);
        let mut out = Vec::with_capacity(target_bars);
        for i in 0..target_bars {
            let start = (i as f32 * step) as usize;
            let end = (((i + 1) as f32 * step) as usize).min(resp.samples.len());
            if start >= resp.samples.len() {
                break;
            }
            let peak = resp.samples[start..end.max(start + 1)]
                .iter()
                .copied()
                .max()
                .unwrap_or(0) as f32;
            out.push(((peak / max_val) * 100.0).round() as u8);
        }
        Ok(out)
    }

    #[allow(dead_code)]
    pub async fn fetch_bytes(&self, url: &str) -> Result<Vec<u8>> {
        let bytes = self
            .http
            .get(url)
            .send()
            .await?
            .error_for_status()?
            .bytes()
            .await?;
        Ok(bytes.to_vec())
    }

    /// Fetches authenticated user profile (`/me`).
    pub async fn fetch_me(&self) -> Result<Artist> {
        if !self.is_authenticated().await {
            return Err(anyhow!("Not signed in (set oauth_token in config or Settings)"));
        }
        let cid = self.get_client_id().await?;
        let url = format!("{}/me", API_V2_BASE);
        let req = self.http.get(&url).query(&[("client_id", &cid)]);
        let resp = self.apply_auth(req).await.send().await?;
        let raw: RawUser = resp
            .error_for_status()
            .context("OAuth token invalid or expired")?
            .json()
            .await?;
        let artist = convert_user(raw);
        *self.me.write().await = Some(artist.clone());
        Ok(artist)
    }

    /// Fetches all liked tracks of the authenticated user via `next_href` pagination.
    /// Pass `max_total = 0` for unlimited (up to 50 pages / 10,000 tracks).
    pub async fn fetch_my_likes(&self, max_total: usize) -> Result<Vec<Track>> {
        let me = match self.me.read().await.clone() {
            Some(m) => m,
            None => self.fetch_me().await?,
        };
        let cid = self.get_client_id().await?;
        let page_limit = if max_total > 0 {
            max_total.min(200)
        } else {
            200
        };
        let mut next_url: Option<String> = Some(format!(
            "{}/users/{}/track_likes?client_id={}&limit={}&linked_partitioning=1",
            API_V2_BASE, me.id, cid, page_limit
        ));
        let mut all_tracks: Vec<Track> = Vec::new();
        let mut seen_ids = std::collections::HashSet::new();

        for _page in 0..50 {
            let Some(mut url) = next_url.take() else {
                break;
            };
            if !url.contains("client_id=") {
                let sep = if url.contains('?') { '&' } else { '?' };
                url.push_str(&format!("{}client_id={}", sep, cid));
            }
            let req = self.http.get(&url);
            let resp = self.apply_auth(req).await.send().await?;
            let data: CollectionResponse<RawLikeItem> = resp.error_for_status()?.json().await?;
            if data.collection.is_empty() {
                break;
            }
            for item in data.collection {
                if let Some(tr) = item.track.and_then(convert_track) {
                    if seen_ids.insert(tr.id) {
                        all_tracks.push(tr);
                        if max_total > 0 && all_tracks.len() >= max_total {
                            return Ok(all_tracks);
                        }
                    }
                }
            }
            next_url = data.next_href.filter(|s| !s.trim().is_empty());
        }
        Ok(all_tracks)
    }

    /// Fetches all playlists of the authenticated user via `next_href` pagination.
    /// Pass `max_total = 0` for unlimited (up to 25 pages).
    pub async fn fetch_my_playlists(&self, max_total: usize) -> Result<Vec<Playlist>> {
        let me = match self.me.read().await.clone() {
            Some(m) => m,
            None => self.fetch_me().await?,
        };
        let cid = self.get_client_id().await?;
        let page_limit = if max_total > 0 {
            max_total.min(200)
        } else {
            200
        };
        let mut next_url: Option<String> = Some(format!(
            "{}/users/{}/playlists_without_albums?client_id={}&limit={}&linked_partitioning=1",
            API_V2_BASE, me.id, cid, page_limit
        ));
        let mut all_playlists: Vec<Playlist> = Vec::new();
        let mut seen_ids = std::collections::HashSet::new();

        for _page in 0..25 {
            let Some(mut url) = next_url.take() else {
                break;
            };
            if !url.contains("client_id=") {
                let sep = if url.contains('?') { '&' } else { '?' };
                url.push_str(&format!("{}client_id={}", sep, cid));
            }
            let req = self.http.get(&url);
            let resp = self.apply_auth(req).await.send().await?;
            let data: CollectionResponse<RawPlaylist> = resp.error_for_status()?.json().await?;
            if data.collection.is_empty() {
                break;
            }
            for raw in data.collection {
                let pl = convert_playlist(raw);
                if seen_ids.insert(pl.id.clone()) {
                    all_playlists.push(pl);
                    if max_total > 0 && all_playlists.len() >= max_total {
                        return Ok(all_playlists);
                    }
                }
            }
            next_url = data.next_href.filter(|s| !s.trim().is_empty());
        }
        Ok(all_playlists)
    }

    pub async fn like_track(&self, track_id: u64) -> Result<()> {
        let me = match self.me.read().await.clone() {
            Some(m) => m,
            None => self.fetch_me().await?,
        };
        let cid = self.get_client_id().await?;
        let url = format!("{}/users/{}/track_likes/{}", API_V2_BASE, me.id, track_id);
        let req = self.http.put(&url).query(&[("client_id", &cid)]);
        self.apply_auth(req).await.send().await?.error_for_status()?;
        Ok(())
    }
}
