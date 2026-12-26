pub mod cache;

use anyhow::Result;
use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;
use std::sync::{Mutex, OnceLock};
use std::time::UNIX_EPOCH;

use crate::models::{Playlist, Track};

const MAX_HISTORY: usize = 200;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct HistoryEntry {
    pub track: Track,
    pub played_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TrackListenStat {
    pub track: Track,
    #[serde(default)]
    pub listen_ms: u64,
    #[serde(default)]
    pub play_count: u32,
    #[serde(default)]
    pub last_played: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ArtistListenStat {
    pub artist: String,
    pub listen_ms: u64,
    pub play_count: u64,
    pub track_count: usize,
    pub artwork_url: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ListenStatsSnapshot {
    pub total_listen_ms: u64,
    pub total_plays: u64,
    pub unique_tracks: usize,
    pub top_tracks: Vec<TrackListenStat>,
    pub top_artists: Vec<ArtistListenStat>,
    pub track_listen_map: HashMap<u64, u64>,
}

#[derive(Debug, Default, Clone, Serialize, Deserialize)]
pub struct LocalLibrary {
    #[serde(default)]
    pub history: Vec<HistoryEntry>,
    #[serde(default)]
    pub local_likes: Vec<Track>,
    #[serde(default)]
    pub local_playlists: Vec<Playlist>,
    #[serde(default)]
    pub listen_stats: HashMap<u64, TrackListenStat>,
    #[serde(default)]
    pub total_listen_ms: u64,
}

pub struct StorageManager {
    library_path: PathBuf,
    pub library: LocalLibrary,
}

impl StorageManager {
    pub fn load(data_dir: &std::path::Path) -> Self {
        let library_path = data_dir.join("library.json");
        let library = if library_path.exists() {
            match fs::read_to_string(&library_path) {
                Ok(s) => match serde_json::from_str(&s) {
                    Ok(lib) => lib,
                    Err(e) => {
                        let bak = library_path.with_extension("json.bak");
                        let _ = fs::copy(&library_path, &bak);
                        eprintln!(
                            "cloudplay: failed to parse library.json ({}); backed up to {:?}",
                            e, bak
                        );
                        LocalLibrary::default()
                    }
                },
                Err(e) => {
                    eprintln!("cloudplay: failed to read library.json ({})", e);
                    LocalLibrary::default()
                }
            }
        } else {
            LocalLibrary::default()
        };
        Self {
            library_path,
            library,
        }
    }

    pub fn save(&self) -> Result<()> {
        let json = serde_json::to_string(&self.library)?;
        let tmp = self.library_path.with_extension("json.tmp");
        fs::write(&tmp, json)?;
        fs::rename(&tmp, &self.library_path)?;
        Ok(())
    }

    pub fn record_play(&mut self, track: &Track) {
        let now = Utc::now();
        self.library.history.retain(|e| e.track.id != track.id);
        self.library.history.insert(
            0,
            HistoryEntry {
                track: track.clone(),
                played_at: now,
            },
        );
        if self.library.history.len() > MAX_HISTORY {
            self.library.history.truncate(MAX_HISTORY);
        }
        let entry = self
            .library
            .listen_stats
            .entry(track.id)
            .or_insert_with(|| TrackListenStat {
                track: track.clone(),
                listen_ms: 0,
                play_count: 0,
                last_played: Some(now),
            });
        entry.play_count = entry.play_count.saturating_add(1);
        entry.last_played = Some(now);
        let prev_art = entry.track.artwork_url.clone();
        entry.track = track.clone();
        if entry.track.artwork_url.is_none() {
            entry.track.artwork_url = prev_art;
        }
        let _ = self.save();
    }

    pub fn add_listen_ms(&mut self, track: &Track, delta_ms: u64, persist: bool) {
        if delta_ms == 0 {
            return;
        }
        let now = Utc::now();
        self.library.total_listen_ms = self.library.total_listen_ms.saturating_add(delta_ms);
        if let Some(entry) = self.library.listen_stats.get_mut(&track.id) {
            entry.listen_ms = entry.listen_ms.saturating_add(delta_ms);
            entry.last_played = Some(now);
            if entry.track.artwork_url.is_none() && track.artwork_url.is_some() {
                entry.track.artwork_url = track.artwork_url.clone();
            }
        } else {
            self.library.listen_stats.insert(
                track.id,
                TrackListenStat {
                    track: track.clone(),
                    listen_ms: delta_ms,
                    play_count: 1,
                    last_played: Some(now),
                },
            );
        }
        if persist {
            let _ = self.save();
        }
    }

    pub fn build_listen_stats_snapshot(&self) -> ListenStatsSnapshot {
        let mut entries: Vec<TrackListenStat> = self
            .library
            .listen_stats
            .values()
            .filter(|e| e.listen_ms > 0 || e.play_count > 0)
            .cloned()
            .collect();

        let mut total_plays: u64 = 0;
        let mut track_listen_map: HashMap<u64, u64> = HashMap::with_capacity(entries.len());
        let mut artist_map: HashMap<String, ArtistListenStat> = HashMap::new();

        for e in &entries {
            total_plays = total_plays.saturating_add(e.play_count as u64);
            track_listen_map.insert(e.track.id, e.listen_ms);
            let raw_artist = e.track.artist.trim();
            let clean_artist = raw_artist
                .split_once(" / ")
                .map(|(a, _)| a.trim())
                .unwrap_or(raw_artist);
            let artist_name = if clean_artist.is_empty() {
                "Unknown"
            } else {
                clean_artist
            };
            let key = artist_name.to_lowercase();
            let a_entry = artist_map.entry(key).or_insert_with(|| ArtistListenStat {
                artist: artist_name.to_string(),
                listen_ms: 0,
                play_count: 0,
                track_count: 0,
                artwork_url: e.track.artwork_url.clone(),
            });
            a_entry.listen_ms = a_entry.listen_ms.saturating_add(e.listen_ms);
            a_entry.play_count = a_entry.play_count.saturating_add(e.play_count as u64);
            a_entry.track_count += 1;
            if a_entry.artwork_url.is_none() && e.track.artwork_url.is_some() {
                a_entry.artwork_url = e.track.artwork_url.clone();
            }
        }

        let unique_tracks = entries.len();
        entries.sort_by(|a, b| {
            b.listen_ms
                .cmp(&a.listen_ms)
                .then_with(|| b.play_count.cmp(&a.play_count))
        });
        entries.truncate(100);

        let mut top_artists: Vec<ArtistListenStat> = artist_map.into_values().collect();
        top_artists.sort_by(|a, b| {
            b.listen_ms
                .cmp(&a.listen_ms)
                .then_with(|| b.play_count.cmp(&a.play_count))
        });
        top_artists.truncate(20);

        ListenStatsSnapshot {
            total_listen_ms: self.library.total_listen_ms,
            total_plays,
            unique_tracks,
            top_tracks: entries,
            top_artists,
            track_listen_map,
        }
    }

    pub fn reset_listen_stats(&mut self) {
        self.library.listen_stats.clear();
        self.library.total_listen_ms = 0;
        let _ = self.save();
    }

    pub fn toggle_local_like(&mut self, track: &Track) -> bool {
        if let Some(pos) = self.library.local_likes.iter().position(|t| t.id == track.id) {
            self.library.local_likes.remove(pos);
            let _ = self.save();
            false
        } else {
            self.library.local_likes.insert(0, track.clone());
            let _ = self.save();
            true
        }
    }

    #[allow(dead_code)]
    pub fn is_locally_liked(&self, track_id: u64) -> bool {
        self.library.local_likes.iter().any(|t| t.id == track_id)
    }

    pub fn create_local_playlist(&mut self, title: String) -> Playlist {
        let id = format!("local-{}", Utc::now().timestamp_millis());
        let pl = Playlist {
            id,
            title,
            author: "Local".to_string(),
            track_count: 0,
            artwork_url: None,
            permalink_url: None,
            is_local: true,
            tracks: Vec::new(),
        };
        self.library.local_playlists.push(pl.clone());
        let _ = self.save();
        pl
    }

    pub fn add_track_to_local_playlist(&mut self, playlist_idx: usize, track: &Track) -> bool {
        if let Some(pl) = self.library.local_playlists.get_mut(playlist_idx) {
            if !pl.tracks.iter().any(|t| t.id == track.id) {
                pl.tracks.push(track.clone());
                pl.track_count = pl.tracks.len();
                let _ = self.save();
                return true;
            }
        }
        false
    }

    pub fn delete_local_playlist(&mut self, playlist_idx: usize) {
        if playlist_idx < self.library.local_playlists.len() {
            self.library.local_playlists.remove(playlist_idx);
            let _ = self.save();
        }
    }
}

/// Sanitizes a filename or folder name for Windows/macOS/Linux.
pub fn sanitize_filename(name: &str) -> String {
    let cleaned: String = name
        .chars()
        .map(|c| match c {
            '<' | '>' | ':' | '"' | '/' | '\\' | '|' | '?' | '*' => '_',
            c if c.is_control() => ' ',
            other => other,
        })
        .collect();
    let trimmed = cleaned.trim().trim_end_matches('.');
    if trimmed.is_empty() {
        "track".to_string()
    } else {
        trimmed.chars().take(120).collect()
    }
}

static MUSIC_DIR_OVERRIDE: std::sync::OnceLock<PathBuf> = std::sync::OnceLock::new();

/// Sets a platform-specific download directory (used on Android via Tauri PathResolver).
#[allow(dead_code)]
pub fn set_music_dir_override(dir: PathBuf) {
    let _ = fs::create_dir_all(&dir);
    let _ = MUSIC_DIR_OVERRIDE.set(dir);
}

/// Returns `%USERPROFILE%\Music\cloudplay` on desktop, or app-private Music dir on Android.
pub fn default_music_dir() -> PathBuf {
    if let Some(overridden) = MUSIC_DIR_OVERRIDE.get() {
        let _ = fs::create_dir_all(overridden);
        return overridden.clone();
    }
    #[cfg(not(target_os = "android"))]
    let base_dir = directories::UserDirs::new()
        .and_then(|u| u.audio_dir().map(|p| p.to_path_buf()))
        .or_else(|| directories::UserDirs::new().map(|u| u.home_dir().join("Music")))
        .unwrap_or_else(|| PathBuf::from("."));
    #[cfg(target_os = "android")]
    let base_dir = PathBuf::from(".");
    let out_dir = base_dir.join("cloudplay");
    let _ = fs::create_dir_all(&out_dir);
    out_dir
}

/// Canonical lookup key for matching a Track against files already downloaded on PC.
pub fn track_download_key(artist: &str, title: &str) -> String {
    sanitize_filename(&format!("{} - {}", artist, title)).to_lowercase()
}

fn artwork_index_path() -> PathBuf {
    default_music_dir().join(".artwork_index.json")
}

/// Loads saved `download_key -> artwork_url` map from `Music/cloudplay/.artwork_index.json`.
pub fn load_artwork_index() -> std::collections::HashMap<String, String> {
    let path = artwork_index_path();
    fs::read_to_string(&path)
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or_default()
}

static ART_INDEX_LOCK: OnceLock<Mutex<()>> = OnceLock::new();

/// Merges `artwork_url` entries for a slice of tracks into `Music/cloudplay/.artwork_index.json`.
pub fn record_tracks_artwork(tracks: &[Track]) {
    let lock = ART_INDEX_LOCK.get_or_init(|| Mutex::new(()));
    let _guard = lock.lock().unwrap_or_else(|e| e.into_inner());
    let mut map = load_artwork_index();
    let mut changed = false;
    for t in tracks {
        if let Some(ref art) = t.artwork_url {
            if !art.trim().is_empty() {
                let key = track_download_key(&t.artist, &t.title);
                if map.get(&key).map(|v| v != art).unwrap_or(true) {
                    map.insert(key, art.clone());
                    changed = true;
                }
            }
        }
    }
    if changed {
        let path = artwork_index_path();
        if let Ok(json) = serde_json::to_string(&map) {
            let tmp = path.with_extension("json.tmp");
            if fs::write(&tmp, json).is_ok() {
                let _ = fs::rename(&tmp, &path);
            }
        }
    }
}

fn collect_audio_files(dir: &std::path::Path, out: &mut Vec<PathBuf>) {
    let Ok(entries) = fs::read_dir(dir) else {
        return;
    };
    for entry in entries.flatten() {
        let path = entry.path();
        if path.is_dir() {
            collect_audio_files(&path, out);
        } else if let Some(ext) = path.extension().and_then(|e| e.to_str()) {
            let ext_l = ext.to_ascii_lowercase();
            if matches!(ext_l.as_str(), "m4a" | "mp3" | "ogg") {
                if let Ok(meta) = entry.metadata() {
                    if meta.len() > 1024 {
                        out.push(path);
                    }
                }
            }
        }
    }
}

/// Checks if a track is already downloaded anywhere inside `%USERPROFILE%\Music\cloudplay`.
pub fn find_downloaded_track(artist: &str, title: &str) -> Option<PathBuf> {
    let target_key = track_download_key(artist, title);
    let root = default_music_dir();
    let mut files = Vec::new();
    collect_audio_files(&root, &mut files);
    files.into_iter().find(|p| {
        p.file_stem()
            .and_then(|s| s.to_str())
            .is_some_and(|stem| stem.to_lowercase() == target_key)
    })
}

/// Returns lowercase file stems of all tracks currently saved in `Music\cloudplay`.
pub fn downloaded_track_keys() -> Vec<String> {
    let root = default_music_dir();
    let mut files = Vec::new();
    collect_audio_files(&root, &mut files);
    let mut keys: Vec<String> = files
        .into_iter()
        .filter_map(|p| p.file_stem().and_then(|s| s.to_str()).map(|s| s.to_lowercase()))
        .collect();
    keys.sort();
    keys.dedup();
    keys
}

/// Quickly probes audio duration in ms using symphonia metadata.
/// Falls back to scanning packet headers (no audio decoding) for fragmented HLS `.m4a` / VBR files
/// where the container header does not store `n_frames`.
pub fn probe_file_duration_ms(path: &std::path::Path) -> u64 {
    let Ok(file) = fs::File::open(path) else {
        return 0;
    };
    let mss = symphonia::core::io::MediaSourceStream::new(Box::new(file), Default::default());
    let mut hint = symphonia::core::probe::Hint::new();
    if let Some(ext) = path.extension().and_then(|e| e.to_str()) {
        hint.with_extension(ext);
    }
    let Ok(mut probed) = symphonia::default::get_probe().format(
        &hint,
        mss,
        &Default::default(),
        &Default::default(),
    ) else {
        return 0;
    };
    let Some(track) = probed
        .format
        .tracks()
        .iter()
        .find(|t| t.codec_params.codec != symphonia::core::codecs::CODEC_TYPE_NULL)
    else {
        return 0;
    };
    let track_id = track.id;
    let time_base = track.codec_params.time_base;
    let sample_rate = track.codec_params.sample_rate;

    if let (Some(n_frames), Some(sr)) = (track.codec_params.n_frames, sample_rate) {
        if n_frames > 0 && sr > 0 {
            return (n_frames * 1000) / (sr as u64);
        }
    }

    // Fragmented MP4 (HLS .m4a) & VBR MP3: scan packet headers without decoding audio (~1-2ms)
    let mut total_dur: u64 = 0;
    let mut max_end: u64 = 0;
    while let Ok(pkt) = probed.format.next_packet() {
        if pkt.track_id() == track_id {
            total_dur = total_dur.saturating_add(pkt.dur);
            max_end = max_end.max(pkt.ts.saturating_add(pkt.dur));
        }
    }
    let units = max_end.max(total_dur);
    if units == 0 {
        return 0;
    }
    if let Some(tb) = time_base {
        let t = tb.calc_time(units);
        return t.seconds.saturating_mul(1000) + (t.frac * 1000.0).round() as u64;
    }
    if let Some(sr) = sample_rate {
        if sr > 0 {
            return (units * 1000) / (sr as u64);
        }
    }
    0
}

fn stable_path_id(path: &str) -> u64 {
    let mut hash: u64 = 0xcbf29ce484222325;
    for b in path.as_bytes() {
        hash ^= *b as u64;
        hash = hash.wrapping_mul(0x100000001b3);
    }
    // Keep high bit set so local IDs never collide with SoundCloud numeric IDs
    hash | (1u64 << 62)
}

static DURATION_CACHE: OnceLock<Mutex<HashMap<(String, u64, u64), u64>>> = OnceLock::new();

fn cached_file_duration_ms(path: &std::path::Path, path_str: &str, size: u64, mtime_secs: u64) -> u64 {
    let cache = DURATION_CACHE.get_or_init(|| Mutex::new(HashMap::new()));
    let key = (path_str.to_string(), size, mtime_secs);
    if let Ok(guard) = cache.lock() {
        if let Some(&dur) = guard.get(&key) {
            return dur;
        }
    }
    let dur = probe_file_duration_ms(path);
    if let Ok(mut guard) = cache.lock() {
        if guard.len() > 4096 {
            guard.clear();
        }
        guard.insert(key, dur);
    }
    dur
}

/// Scans `%USERPROFILE%\Music\cloudplay` (including playlist subfolders) and returns playable Tracks,
/// enriching each track with known `artwork_url` from the artwork index and local library.
pub fn scan_downloaded_tracks_with_art(
    extra_art: &std::collections::HashMap<String, String>,
) -> Vec<Track> {
    let root = default_music_dir();
    let mut art_map = load_artwork_index();
    for (k, v) in extra_art {
        art_map.entry(k.clone()).or_insert_with(|| v.clone());
    }

    let mut files = Vec::new();
    collect_audio_files(&root, &mut files);
    // Fetch metadata ONCE per file (O(N) syscalls instead of O(N log N) inside sort_by)
    let mut entries: Vec<(PathBuf, u64, u64)> = files
        .into_iter()
        .map(|path| {
            let meta = fs::metadata(&path).ok();
            let size = meta.as_ref().map(|m| m.len()).unwrap_or(0);
            let mtime = meta
                .and_then(|m| m.modified().ok())
                .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
                .map(|d| d.as_secs())
                .unwrap_or(0);
            (path, size, mtime)
        })
        .collect();
    // Sort newest first
    entries.sort_by(|a, b| b.2.cmp(&a.2));

    entries
        .into_iter()
        .map(|(path, size, mtime)| {
            let stem = path
                .file_stem()
                .and_then(|s| s.to_str())
                .unwrap_or("Unknown")
                .to_string();
            let stem_key = stem.to_lowercase();
            let artwork_url = art_map.get(&stem_key).cloned();
            let (artist, title) = if let Some((a, t)) = stem.split_once(" - ") {
                (a.trim().to_string(), t.trim().to_string())
            } else {
                ("Local PC".to_string(), stem)
            };
            let path_str = path.display().to_string();
            let dur = cached_file_duration_ms(&path, &path_str, size, mtime);
            Track {
                id: stable_path_id(&path_str),
                title,
                artist,
                artist_id: 0,
                duration_ms: dur,
                full_duration_ms: dur,
                artwork_url,
                waveform_url: None,
                permalink_url: String::new(),
                is_go_plus: false,
                playback_count: 0,
                likes_count: 0,
                track_authorization: None,
                transcodings: Vec::new(),
                local_path: Some(path_str),
            }
        })
        .collect()
}

pub enum ExportOutcome {
    Downloaded(PathBuf),
    Skipped(PathBuf),
}

impl ExportOutcome {
    pub fn path(&self) -> &PathBuf {
        match self {
            ExportOutcome::Downloaded(p) | ExportOutcome::Skipped(p) => p,
        }
    }
}

/// Exports a single track to `out_dir`.
/// Skips if already downloaded, copies instantly from disk cache if cached, otherwise downloads via 12 KB Range chunks.
pub async fn export_track_to_dir(
    track: Track,
    client: crate::soundcloud::SoundCloudClient,
    cache: crate::storage::cache::AudioCache,
    out_dir: &std::path::Path,
) -> Result<ExportOutcome> {
    fs::create_dir_all(out_dir)?;
    record_tracks_artwork(std::slice::from_ref(&track));
    let safe_name = sanitize_filename(&format!("{} - {}", track.artist, track.title));

    // 1. Skip if already downloaded to this folder
    for ext in ["m4a", "mp3", "ogg"] {
        let existing = out_dir.join(format!("{}.{}", safe_name, ext));
        if let Ok(meta) = fs::metadata(&existing) {
            if meta.len() > 1024 {
                return Ok(ExportOutcome::Skipped(existing));
            }
        }
    }

    // 2. Fast path: already in disk cache
    if let Some(cached) = cache.get(track.id) {
        let ext = cached
            .extension()
            .and_then(|e| e.to_str())
            .unwrap_or("m4a");
        let dest = out_dir.join(format!("{}.{}", safe_name, ext));
        fs::copy(&cached, &dest)?;
        return Ok(ExportOutcome::Downloaded(dest));
    }

    // 3. Resolve and download via 12 KB parallel Range chunks
    let full = if track.best_transcoding().is_some() && track.track_authorization.is_some() {
        track
    } else {
        client.get_track(track.id).await?
    };
    let tr = full
        .best_transcoding()
        .ok_or_else(|| anyhow::anyhow!("No downloadable stream for this track"))?;
    let is_hls = tr.protocol == "hls";
    let ext = if tr.mime_type.contains("mp4") {
        "m4a"
    } else if tr.mime_type.contains("ogg") {
        "ogg"
    } else {
        "mp3"
    };

    let stream_url = client
        .resolve_stream_url(&tr.url, full.track_authorization.as_deref())
        .await?;
    let urls = if is_hls {
        crate::audio::decoder::fetch_hls_playlist(&client.http, &stream_url)
            .await?
            .urls_from(0)
    } else {
        vec![stream_url]
    };

    let dest = out_dir.join(format!("{}.{}", safe_name, ext));
    let part = out_dir.join(format!("{}.{}.part", safe_name, ext));
    let shared = crate::audio::decoder::StreamShared::new();
    crate::audio::decoder::download_urls_to_file(
        client.http.clone(),
        urls,
        part.clone(),
        Some(dest.clone()),
        shared.clone(),
    )
    .await;
    let _ = fs::remove_file(&part);

    if let Some(err) = shared.progress.lock().unwrap().error.clone() {
        let _ = fs::remove_file(&dest);
        return Err(anyhow::anyhow!(err));
    }

    Ok(ExportOutcome::Downloaded(dest))
}

/// Exports a track to the user's Music/cloudplay folder (copies instantly from cache if available).
pub async fn export_track_to_music(
    track: Track,
    client: crate::soundcloud::SoundCloudClient,
    cache: crate::storage::cache::AudioCache,
) -> Result<PathBuf> {
    let out_dir = default_music_dir();
    let res = export_track_to_dir(track, client, cache, &out_dir).await?;
    Ok(res.path().clone())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sample_track(id: u64, artist: &str, title: &str) -> Track {
        Track {
            id,
            title: title.to_string(),
            artist: artist.to_string(),
            artist_id: id,
            duration_ms: 180_000,
            full_duration_ms: 180_000,
            artwork_url: None,
            waveform_url: None,
            permalink_url: String::new(),
            is_go_plus: false,
            playback_count: 0,
            likes_count: 0,
            track_authorization: None,
            transcodings: Vec::new(),
            local_path: None,
        }
    }

    #[test]
    fn test_listen_stats_accumulation() {
        let tmp_dir = std::env::temp_dir().join(format!(
            "cloudplay_stats_test_{}",
            std::time::SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        let _ = fs::create_dir_all(&tmp_dir);
        let mut mgr = StorageManager::load(&tmp_dir);

        let t1 = sample_track(1, "Alpha / SoundCloud Likes", "One");
        let t2 = sample_track(2, "alpha", "Two");
        let t3 = sample_track(3, "Beta", "Three");

        mgr.record_play(&t1);
        mgr.add_listen_ms(&t1, 15_000, false);
        mgr.add_listen_ms(&t2, 45_000, false);
        mgr.add_listen_ms(&t3, 30_000, true);

        let snap = mgr.build_listen_stats_snapshot();
        assert_eq!(snap.total_listen_ms, 90_000);
        assert_eq!(snap.unique_tracks, 3);
        assert_eq!(snap.total_plays, 3);
        assert_eq!(snap.top_tracks[0].track.id, 2);
        assert_eq!(snap.top_tracks[1].track.id, 3);
        assert_eq!(snap.top_artists.len(), 2);
        assert_eq!(snap.top_artists[0].listen_ms, 60_000);
        assert_eq!(snap.top_artists[0].track_count, 2);
        assert_eq!(*snap.track_listen_map.get(&1).unwrap(), 15_000);

        mgr.reset_listen_stats();
        let cleared = mgr.build_listen_stats_snapshot();
        assert_eq!(cleared.total_listen_ms, 0);
        assert_eq!(cleared.unique_tracks, 0);
        assert!(cleared.top_tracks.is_empty());

        let _ = fs::remove_dir_all(&tmp_dir);
    }
}
