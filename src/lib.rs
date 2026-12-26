mod audio;
mod config;
mod integrations;
mod lyrics;
mod models;
mod network;
mod soundcloud;
mod storage;

#[cfg(not(target_os = "android"))]
use clap::Parser;
use rand::seq::SliceRandom;
use rand::Rng;
use serde::{Deserialize, Serialize};
use std::collections::{HashSet, VecDeque};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::{Arc, Mutex, RwLock};
use std::time::{Duration, Instant};
#[cfg(not(target_os = "android"))]
use tauri::menu::{MenuBuilder, MenuItemBuilder};
#[cfg(not(target_os = "android"))]
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
#[cfg(not(target_os = "android"))]
use tauri::{LogicalSize, Size, WindowEvent};
use tauri::{AppHandle, Emitter, Manager, State};
use tokio::sync::{mpsc, Semaphore};

static ART_TMP_SEQ: AtomicU64 = AtomicU64::new(0);
const ART_MEM_CACHE_CAP: usize = 64;

use crate::audio::dsp::{EqPreset, SPECTRUM_BANDS};
use crate::audio::{AudioEngine, AudioEvent};
use crate::config::{AppConfig, AppPaths};
use crate::integrations::{Integrations, MediaCommand};
use crate::lyrics::LyricsData;
use crate::models::{Artist, PlaybackStatus, Playlist, RepeatMode, Track};
use crate::soundcloud::api::ResolvedUrl;
use crate::soundcloud::SoundCloudClient;
use crate::storage::cache::AudioCache;
use crate::storage::{
    default_music_dir, downloaded_track_keys, export_track_to_dir, export_track_to_music,
    record_tracks_artwork, sanitize_filename, scan_downloaded_tracks_with_art, track_download_key,
    ExportOutcome, LocalLibrary, StorageManager,
};

#[cfg(not(target_os = "android"))]
#[derive(Parser, Debug)]
#[command(name = "cloudplay", version, about = "Ultra-lightweight pure-Rust + Tauri v2 SoundCloud player without ads")]
struct Cli {
    /// Custom HTTP/HTTPS/SOCKS5 proxy URL (e.g. socks5h://127.0.0.1:1080)
    #[arg(long)]
    proxy: Option<String>,

    /// SoundCloud oauth_token cookie for syncing likes & playlists
    #[arg(long)]
    token: Option<String>,

    /// Disable Discord Rich Presence for this session
    #[arg(long)]
    no_discord: bool,

    /// Disable local disk audio cache for this session
    #[arg(long)]
    no_cache: bool,

    /// Force built-in DPI bypass (DoH + TLS ClientHello split)
    #[arg(long)]
    dpi_bypass: bool,

    /// Test connection to SoundCloud, print active route and sample decode, then exit
    #[arg(long)]
    check_connection: bool,
}

struct PlaybackShared {
    queue: Vec<Track>,
    current_index: Option<usize>,
    status: PlaybackStatus,
    shuffle: bool,
    shuffle_order: Vec<usize>,
    repeat: RepeatMode,
    waveform_peaks: Vec<u8>,
    prebuffered_for_track: Option<u64>,
    connection_label: String,
    client_ready: bool,
    account_user: Option<Artist>,
    mini_mode: bool,
    normal_size: (f64, f64),
}

impl PlaybackShared {
    fn new() -> Self {
        Self {
            queue: Vec::new(),
            current_index: None,
            status: PlaybackStatus::Stopped,
            shuffle: false,
            shuffle_order: Vec::new(),
            repeat: RepeatMode::Off,
            waveform_peaks: Vec::new(),
            prebuffered_for_track: None,
            connection_label: "Connecting...".into(),
            client_ready: false,
            account_user: None,
            mini_mode: false,
            normal_size: (1180.0, 760.0),
        }
    }

    /// Builds a Fisher-Yates permutation of `0..queue.len()` with `current_index` first,
    /// guaranteeing zero repeats in Shuffle mode until every track in the queue has played.
    fn rebuild_shuffle_order(&mut self) {
        let len = self.queue.len();
        if len == 0 {
            self.shuffle_order.clear();
            return;
        }
        let cur = self.current_index.filter(|&i| i < len);
        let mut rest: Vec<usize> = (0..len).filter(|&i| Some(i) != cur).collect();
        let mut rng = rand::thread_rng();
        rest.shuffle(&mut rng);
        self.shuffle_order.clear();
        if let Some(c) = cur {
            self.shuffle_order.push(c);
        }
        self.shuffle_order.extend(rest);
    }

    fn current_track(&self) -> Option<&Track> {
        self.current_index.and_then(|i| self.queue.get(i))
    }

    fn next_queue_index(&self, skip_go_plus: bool, manual: bool) -> Option<usize> {
        let len = self.queue.len();
        if len == 0 {
            return None;
        }
        let cur = self.current_index.unwrap_or(0);
        if !manual && self.repeat == RepeatMode::One {
            return Some(cur);
        }
        if self.shuffle && len > 1 && self.shuffle_order.len() == len {
            let cur_pos = self
                .shuffle_order
                .iter()
                .position(|&i| i == cur)
                .unwrap_or(0);
            let mut pos = cur_pos + 1;
            for _ in 0..len {
                if pos >= len {
                    if self.repeat == RepeatMode::All || manual {
                        pos = 0;
                    } else {
                        return None;
                    }
                }
                let idx = self.shuffle_order[pos];
                if idx != cur && (!skip_go_plus || !self.queue[idx].is_go_plus) {
                    return Some(idx);
                }
                pos += 1;
            }
            return None;
        }
        let mut idx = cur + 1;
        for _ in 0..len {
            if idx >= len {
                if self.repeat == RepeatMode::All || manual {
                    idx = 0;
                } else {
                    return None;
                }
            }
            if !skip_go_plus || !self.queue[idx].is_go_plus {
                return Some(idx);
            }
            idx += 1;
        }
        None
    }

    fn prev_queue_index(&self) -> Option<usize> {
        let len = self.queue.len();
        if len == 0 {
            return None;
        }
        let cur = self.current_index.unwrap_or(0);
        if self.shuffle && len > 1 && self.shuffle_order.len() == len {
            let cur_pos = self
                .shuffle_order
                .iter()
                .position(|&i| i == cur)
                .unwrap_or(0);
            if cur_pos > 0 {
                return Some(self.shuffle_order[cur_pos - 1]);
            } else if self.repeat == RepeatMode::All {
                return Some(self.shuffle_order[len - 1]);
            } else {
                return Some(self.shuffle_order[0]);
            }
        }
        if cur > 0 {
            Some(cur - 1)
        } else if self.repeat == RepeatMode::All {
            Some(len - 1)
        } else {
            Some(0)
        }
    }
}

pub struct BackendState {
    config: Mutex<AppConfig>,
    paths: AppPaths,
    sc: RwLock<SoundCloudClient>,
    storage: Mutex<StorageManager>,
    cache: Mutex<AudioCache>,
    audio: AudioEngine,
    playback: Mutex<PlaybackShared>,
    integrations: Mutex<Option<Integrations>>,
    window_visible: AtomicBool,
    download_active: Arc<AtomicBool>,
    download_cancel: Arc<AtomicBool>,
    art_http: tokio::sync::OnceCell<reqwest::Client>,
    art_mem_cache: Mutex<VecDeque<(u64, Vec<u8>)>>,
    art_sem: Arc<Semaphore>,
    rt_handle: tokio::runtime::Handle,
}

#[derive(Clone, Serialize)]
struct FullStateSnapshot {
    status: PlaybackStatus,
    position_ms: u64,
    current_track: Option<Track>,
    queue: Vec<Track>,
    current_index: Option<usize>,
    shuffle: bool,
    repeat: RepeatMode,
    waveform_peaks: Vec<u8>,
    spectrum_bars: Vec<u8>,
    config: AppConfig,
    cache_size_bytes: u64,
    connection_label: String,
    client_ready: bool,
    account_user: Option<Artist>,
    mini_mode: bool,
    liked_ids: Vec<u64>,
}

#[derive(Clone, Serialize)]
struct TickPayload {
    status: PlaybackStatus,
    position_ms: u64,
    spectrum_bars: Vec<u8>,
}

#[derive(Clone, Serialize)]
struct AccountSyncPayload {
    user: Artist,
    likes: Vec<Track>,
    playlists: Vec<Playlist>,
}

#[derive(Clone, Serialize)]
#[serde(tag = "kind", content = "items")]
enum SearchPayload {
    Tracks(Vec<Track>),
    Playlists(Vec<Playlist>),
    Artists(Vec<Artist>),
}

#[derive(Deserialize)]
struct SettingsPatch {
    autoplay_related: Option<bool>,
    eq_preset: Option<EqPreset>,
    normalize_volume: Option<bool>,
    visualizer_spectrum: Option<bool>,
    skip_go_plus_previews: Option<bool>,
    cache_enabled: Option<bool>,
    discord_rpc: Option<bool>,
    close_to_tray: Option<bool>,
    dpi_bypass: Option<bool>,
    language: Option<String>,
    proxy: Option<String>,
    oauth_token: Option<String>,
    crossfade_secs: Option<u8>,
    output_device: Option<String>,
    hotkeys: Option<std::collections::HashMap<String, String>>,
}

impl BackendState {
    fn snapshot(&self) -> FullStateSnapshot {
        let pb = self.playback.lock().unwrap();
        let cfg = self.config.lock().unwrap().clone();
        let cache_sz = self.cache.lock().unwrap().total_size_bytes();
        let liked_ids: Vec<u64> = self
            .storage
            .lock()
            .unwrap()
            .library
            .local_likes
            .iter()
            .map(|t| t.id)
            .collect();
        let pos_ms = if pb.status == PlaybackStatus::Playing || pb.status == PlaybackStatus::Paused
        {
            self.audio.current_position_ms()
        } else {
            0
        };
        let spectrum = if pb.status == PlaybackStatus::Playing {
            self.audio.snapshot_spectrum().to_vec()
        } else {
            vec![0u8; SPECTRUM_BANDS]
        };

        FullStateSnapshot {
            status: pb.status,
            position_ms: pos_ms,
            current_track: pb.current_track().cloned(),
            queue: pb.queue.clone(),
            current_index: pb.current_index,
            shuffle: pb.shuffle,
            repeat: pb.repeat,
            waveform_peaks: pb.waveform_peaks.clone(),
            spectrum_bars: spectrum,
            config: cfg,
            cache_size_bytes: cache_sz,
            connection_label: pb.connection_label.clone(),
            client_ready: pb.client_ready,
            account_user: pb.account_user.clone(),
            mini_mode: pb.mini_mode,
            liked_ids,
        }
    }

    fn emit_state(&self, app: &AppHandle) {
        let snap = self.snapshot();
        let _ = app.emit("state:changed", snap);
    }

    fn emit_toast(&self, app: &AppHandle, msg: impl Into<String>) {
        let _ = app.emit("app:toast", msg.into());
    }

    async fn get_art_http_client(&self) -> reqwest::Client {
        self.art_http
            .get_or_init(|| async {
                let sc_client = self.sc.read().unwrap().clone();
                if sc_client.mode.proxy_url().is_some() {
                    return sc_client.http;
                }
                reqwest::Client::builder()
                    .user_agent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/128.0.0.0 Safari/537.36")
                    .connect_timeout(Duration::from_secs(5))
                    .timeout(Duration::from_secs(10))
                    .pool_max_idle_per_host(12)
                    .no_proxy()
                    .build()
                    .unwrap_or(sc_client.http)
            })
            .await
            .clone()
    }

    async fn fetch_artwork_cached(&self, url: &str) -> Result<Vec<u8>, String> {
        let mut h: u64 = 0xcbf29ce484222325;
        for b in url.as_bytes() {
            h ^= *b as u64;
            h = h.wrapping_mul(0x100000001b3);
        }
        // 1. Bounded in-memory LRU hit (<0.05ms, zero disk I/O)
        {
            let mut mem = self.art_mem_cache.lock().unwrap();
            if let Some(pos) = mem.iter().position(|(k, _)| *k == h) {
                let entry = mem.remove(pos).unwrap();
                let bytes = entry.1.clone();
                mem.push_back(entry);
                return Ok(bytes);
            }
        }
        let art_dir = self.paths.cache_dir.join("art");
        let cache_file = art_dir.join(format!("{:016x}.img", h));
        if let Ok(bytes) = tokio::fs::read(&cache_file).await {
            if is_valid_image(&bytes) {
                let mut mem = self.art_mem_cache.lock().unwrap();
                if mem.len() >= ART_MEM_CACHE_CAP {
                    mem.pop_front();
                }
                mem.push_back((h, bytes.clone()));
                return Ok(bytes);
            }
            let _ = tokio::fs::remove_file(&cache_file).await;
        }

        let _permit = self
            .art_sem
            .acquire()
            .await
            .map_err(|_| "Artwork semaphore closed".to_string())?;
        // Re-check disk/memory after acquiring permit (coalesces duplicate concurrent requests)
        {
            let mut mem = self.art_mem_cache.lock().unwrap();
            if let Some(pos) = mem.iter().position(|(k, _)| *k == h) {
                let entry = mem.remove(pos).unwrap();
                let bytes = entry.1.clone();
                mem.push_back(entry);
                return Ok(bytes);
            }
        }

        let http = self.get_art_http_client().await;
        let dim = if url.contains("-t500x500.") { 500 } else { 300 };
        // Normalize to -t500x500. for crisp source, fall back to -large. if needed
        let src_hi = url
            .replace("-t300x300.", "-t500x500.")
            .replace("-t200x200.", "-t500x500.")
            .replace("-large.", "-t500x500.");
        let src_orig = url
            .replace("-t500x500.", "-large.")
            .replace("-t300x300.", "-large.")
            .replace("-t200x200.", "-large.");

        let candidates = [
            format!(
                "https://wsrv.nl/?url={}&w={}&h={}&fit=cover&output=webp",
                percent_encode(&src_hi),
                dim,
                dim
            ),
            format!(
                "https://wsrv.nl/?url={}&w={}&h={}&fit=cover&output=webp",
                percent_encode(&src_orig),
                dim,
                dim
            ),
            url.to_string(),
        ];

        let mut fetched: Option<Vec<u8>> = None;
        for cand in &candidates {
            if let Ok(resp) = http.get(cand).send().await {
                if resp.status().is_success() {
                    if let Ok(b) = resp.bytes().await {
                        if is_valid_image(&b) {
                            fetched = Some(b.to_vec());
                            break;
                        }
                    }
                }
            }
        }

        let bytes = fetched.ok_or_else(|| "Artwork fetch failed".to_string())?;
        let _ = tokio::fs::create_dir_all(&art_dir).await;
        let tmp = art_dir.join(format!(
            "{:016x}.{}.tmp",
            h,
            ART_TMP_SEQ.fetch_add(1, Ordering::Relaxed)
        ));
        if tokio::fs::write(&tmp, &bytes).await.is_ok() {
            let _ = tokio::fs::rename(&tmp, &cache_file).await;
        }
        {
            let mut mem = self.art_mem_cache.lock().unwrap();
            if mem.len() >= ART_MEM_CACHE_CAP {
                mem.pop_front();
            }
            mem.push_back((h, bytes.clone()));
        }
        Ok(bytes)
    }

    fn play_queue_idx(&self, app: &AppHandle, idx: usize) {
        let track = {
            let mut pb = self.playback.lock().unwrap();
            let Some(t) = pb.queue.get_mut(idx) else {
                return;
            };
            if t.duration_ms == 0 {
                if let Some(ref lp) = t.local_path {
                    let dur = crate::storage::probe_file_duration_ms(std::path::Path::new(lp));
                    if dur > 0 {
                        t.duration_ms = dur;
                        t.full_duration_ms = dur;
                    }
                }
            }
            let cloned = t.clone();
            pb.current_index = Some(idx);
            pb.waveform_peaks.clear();
            pb.prebuffered_for_track = None;
            cloned
        };

        self.storage.lock().unwrap().record_play(&track);
        let client = self.sc.read().unwrap().clone();
        let cache = self.cache.lock().unwrap().clone();
        self.audio
            .play_track(track.clone(), client.clone(), cache, self.rt_handle.clone());
        self.emit_state(app);

        // Fetch waveform peaks asynchronously
        if let Some(wf_url) = track.waveform_url.clone() {
            let app_clone = app.clone();
            let tid = track.id;
            self.rt_handle.spawn(async move {
                if let Ok(peaks) = client.fetch_waveform(&wf_url, 180).await {
                    let st = app_clone.state::<Arc<BackendState>>();
                    let updated = {
                        let mut pb = st.playback.lock().unwrap();
                        if pb.current_track().map(|t| t.id) == Some(tid) {
                            pb.waveform_peaks = peaks;
                            true
                        } else {
                            false
                        }
                    };
                    if updated {
                        st.emit_state(&app_clone);
                    }
                }
            });
        }
    }
}

#[tauri::command]
fn get_state(state: State<Arc<BackendState>>) -> FullStateSnapshot {
    state.snapshot()
}

#[tauri::command]
async fn search(
    state: State<'_, Arc<BackendState>>,
    query: String,
    kind: String,
) -> Result<SearchPayload, String> {
    let q = query.trim().to_string();
    if q.is_empty() {
        return Ok(SearchPayload::Tracks(Vec::new()));
    }
    let client = state.sc.read().unwrap().clone();
    match kind.as_str() {
        "playlists" => client
            .search_playlists(&q, 30)
            .await
            .map(SearchPayload::Playlists)
            .map_err(|e| e.to_string()),
        "artists" => client
            .search_artists(&q, 30)
            .await
            .map(SearchPayload::Artists)
            .map_err(|e| e.to_string()),
        _ => client
            .search_tracks(&q, 40)
            .await
            .map(SearchPayload::Tracks)
            .map_err(|e| e.to_string()),
    }
}

#[tauri::command]
async fn get_playlist_tracks(
    state: State<'_, Arc<BackendState>>,
    playlist_id: String,
) -> Result<Playlist, String> {
    let client = state.sc.read().unwrap().clone();
    client
        .get_playlist_full(&playlist_id)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn get_artist_tracks(
    state: State<'_, Arc<BackendState>>,
    artist_id: u64,
) -> Result<Vec<Track>, String> {
    let client = state.sc.read().unwrap().clone();
    client
        .get_artist_tracks(artist_id, 40)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn resolve_url(
    state: State<'_, Arc<BackendState>>,
    url: String,
) -> Result<ResolvedUrl, String> {
    let client = state.sc.read().unwrap().clone();
    client.resolve_url(&url).await.map_err(|e| e.to_string())
}

#[tauri::command]
fn play_list(
    app: AppHandle,
    state: State<Arc<BackendState>>,
    tracks: Vec<Track>,
    start_index: usize,
) {
    if tracks.is_empty() || start_index >= tracks.len() {
        return;
    }
    {
        let mut pb = state.playback.lock().unwrap();
        pb.queue = tracks;
        pb.current_index = Some(start_index);
        pb.rebuild_shuffle_order();
    }
    state.play_queue_idx(&app, start_index);
}

#[tauri::command]
fn play_queue_index(app: AppHandle, state: State<Arc<BackendState>>, index: usize) {
    state.play_queue_idx(&app, index);
}

#[tauri::command]
fn toggle_play_pause(app: AppHandle, state: State<Arc<BackendState>>) {
    let (action, resume_idx) = {
        let mut pb = state.playback.lock().unwrap();
        match pb.status {
            PlaybackStatus::Playing => {
                pb.status = PlaybackStatus::Paused;
                (1u8, None)
            }
            PlaybackStatus::Paused => {
                pb.status = PlaybackStatus::Playing;
                (2u8, None)
            }
            PlaybackStatus::Stopped => {
                let idx = pb.current_index.or_else(|| if pb.queue.is_empty() { None } else { Some(0) });
                (3u8, idx)
            }
            PlaybackStatus::Loading => (0u8, None),
        }
    };
    match action {
        1 => {
            state.audio.pause();
            state.emit_state(&app);
        }
        2 => {
            state.audio.resume();
            state.emit_state(&app);
        }
        3 => {
            if let Some(idx) = resume_idx {
                state.play_queue_idx(&app, idx);
            }
        }
        _ => {}
    }
}

#[tauri::command]
fn next_track(app: AppHandle, state: State<Arc<BackendState>>) {
    let skip_go = state.config.lock().unwrap().skip_go_plus_previews;
    let next = state.playback.lock().unwrap().next_queue_index(skip_go, true);
    if let Some(idx) = next {
        state.play_queue_idx(&app, idx);
    }
}

#[tauri::command]
fn prev_track(app: AppHandle, state: State<Arc<BackendState>>) {
    let prev = state.playback.lock().unwrap().prev_queue_index();
    if let Some(idx) = prev {
        state.play_queue_idx(&app, idx);
    }
}

#[tauri::command]
fn seek(state: State<Arc<BackendState>>, ms: u64) {
    state.audio.seek_ms(ms);
}

#[tauri::command]
fn set_volume(app: AppHandle, state: State<Arc<BackendState>>, volume: f32, persist: Option<bool>) {
    let v = volume.clamp(0.0, 1.0);
    let do_persist = persist.unwrap_or(true);
    {
        let mut cfg = state.config.lock().unwrap();
        cfg.volume = v;
        if do_persist {
            let _ = cfg.save(&state.paths);
        }
    }
    state.audio.set_volume(v);
    if do_persist {
        state.emit_state(&app);
    }
}

#[tauri::command]
fn toggle_shuffle(app: AppHandle, state: State<Arc<BackendState>>) {
    {
        let mut pb = state.playback.lock().unwrap();
        pb.shuffle = !pb.shuffle;
        if pb.shuffle {
            pb.rebuild_shuffle_order();
        }
    }
    state.emit_state(&app);
}

#[tauri::command]
fn cycle_repeat(app: AppHandle, state: State<Arc<BackendState>>) {
    {
        let mut pb = state.playback.lock().unwrap();
        pb.repeat = pb.repeat.cycle();
    }
    state.emit_state(&app);
}

#[tauri::command]
fn cycle_eq(app: AppHandle, state: State<Arc<BackendState>>) -> String {
    let next = {
        let mut cfg = state.config.lock().unwrap();
        cfg.eq_preset = cfg.eq_preset.next();
        let _ = cfg.save(&state.paths);
        cfg.eq_preset
    };
    state.audio.set_eq_preset(next);
    state.emit_state(&app);
    next.label().to_string()
}

#[tauri::command]
fn queue_append(app: AppHandle, state: State<Arc<BackendState>>, track: Track) {
    let title = track.title.clone();
    {
        let mut pb = state.playback.lock().unwrap();
        let new_idx = pb.queue.len();
        pb.queue.push(track);
        if pb.shuffle_order.len() == new_idx {
            let cur_pos = pb
                .current_index
                .and_then(|c| pb.shuffle_order.iter().position(|&i| i == c))
                .unwrap_or(0);
            let insert_at = if cur_pos + 1 >= pb.shuffle_order.len() {
                pb.shuffle_order.len()
            } else {
                rand::thread_rng().gen_range((cur_pos + 1)..=pb.shuffle_order.len())
            };
            pb.shuffle_order.insert(insert_at, new_idx);
        } else {
            pb.rebuild_shuffle_order();
        }
    }
    state.emit_state(&app);
    state.emit_toast(&app, format!("+ {}", title));
}

#[tauri::command]
fn queue_remove(app: AppHandle, state: State<Arc<BackendState>>, index: usize) {
    {
        let mut pb = state.playback.lock().unwrap();
        if index < pb.queue.len() {
            pb.queue.remove(index);
            if let Some(cur) = pb.current_index {
                if index < cur {
                    pb.current_index = Some(cur - 1);
                } else if index == cur {
                    pb.current_index = None;
                }
            }
            pb.rebuild_shuffle_order();
        }
    }
    state.emit_state(&app);
}

#[tauri::command]
fn queue_clear(app: AppHandle, state: State<Arc<BackendState>>) {
    state.audio.stop();
    {
        let mut pb = state.playback.lock().unwrap();
        pb.queue.clear();
        pb.shuffle_order.clear();
        pb.current_index = None;
        pb.status = PlaybackStatus::Stopped;
    }
    state.emit_state(&app);
}

#[tauri::command]
fn get_library(state: State<Arc<BackendState>>) -> LocalLibrary {
    state.storage.lock().unwrap().library.clone()
}

#[tauri::command]
fn get_listen_stats(state: State<Arc<BackendState>>) -> storage::ListenStatsSnapshot {
    state.storage.lock().unwrap().build_listen_stats_snapshot()
}

#[tauri::command]
fn reset_listen_stats(state: State<Arc<BackendState>>) -> Result<(), String> {
    state.storage.lock().unwrap().reset_listen_stats();
    Ok(())
}

#[tauri::command]
fn toggle_like(app: AppHandle, state: State<Arc<BackendState>>, track: Track) -> bool {
    let liked = state.storage.lock().unwrap().toggle_local_like(&track);
    let has_token = state
        .config
        .lock()
        .unwrap()
        .oauth_token
        .as_deref()
        .is_some_and(|s| !s.is_empty());
    if liked && has_token {
        let st = state.inner().clone();
        let tid = track.id;
        state.rt_handle.spawn(async move {
            let client = st.sc.read().unwrap().clone();
            let _ = client.like_track(tid).await;
        });
    }
    state.emit_state(&app);
    liked
}

#[tauri::command]
fn create_local_playlist(state: State<Arc<BackendState>>, title: String) -> Playlist {
    state.storage.lock().unwrap().create_local_playlist(title)
}

#[tauri::command]
fn add_to_local_playlist(
    state: State<Arc<BackendState>>,
    playlist_idx: usize,
    track: Track,
) -> bool {
    state
        .storage
        .lock()
        .unwrap()
        .add_track_to_local_playlist(playlist_idx, &track)
}

#[tauri::command]
fn delete_local_playlist(state: State<Arc<BackendState>>, playlist_idx: usize) {
    state
        .storage
        .lock()
        .unwrap()
        .delete_local_playlist(playlist_idx);
}

#[tauri::command]
async fn sync_account(
    app: AppHandle,
    state: State<'_, Arc<BackendState>>,
) -> Result<AccountSyncPayload, String> {
    let client = state.sc.read().unwrap().clone();
    let me = client.fetch_me().await.map_err(|e| e.to_string())?;
    let likes = client.fetch_my_likes(0).await.map_err(|e| e.to_string())?;
    let playlists = client
        .fetch_my_playlists(0)
        .await
        .map_err(|e| e.to_string())?;
    record_tracks_artwork(&likes);
    for pl in &playlists {
        record_tracks_artwork(&pl.tracks);
    }
    state.playback.lock().unwrap().account_user = Some(me.clone());
    state.emit_state(&app);
    Ok(AccountSyncPayload {
        user: me,
        likes,
        playlists,
    })
}

#[tauri::command]
async fn fetch_lyrics(
    artist: String,
    title: String,
    duration_ms: Option<u64>,
) -> Result<LyricsData, String> {
    crate::lyrics::fetch_lyrics(&artist, &title, duration_ms)
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
async fn export_track(
    app: AppHandle,
    state: State<'_, Arc<BackendState>>,
    track: Track,
) -> Result<String, String> {
    let client = state.sc.read().unwrap().clone();
    let cache = state.cache.lock().unwrap().clone();
    let path = export_track_to_music(track, client, cache)
        .await
        .map_err(|e| e.to_string())?;
    let disp = path.display().to_string();
    state.emit_toast(&app, format!("Saved: {}", disp));
    Ok(disp)
}

#[derive(Clone, Serialize)]
struct DownloadProgressPayload {
    active: bool,
    done: usize,
    total: usize,
    failed: usize,
    skipped: usize,
    current_title: String,
    folder: String,
}

#[tauri::command]
async fn export_tracks_batch(
    app: AppHandle,
    state: State<'_, Arc<BackendState>>,
    tracks: Vec<Track>,
    subfolder: Option<String>,
) -> Result<(), String> {
    if tracks.is_empty() {
        return Err("No tracks to download".into());
    }
    if state
        .download_active
        .compare_exchange(false, true, Ordering::AcqRel, Ordering::Acquire)
        .is_err()
    {
        return Err("Download already in progress".into());
    }
    state.download_cancel.store(false, Ordering::Release);

    let mut out_dir = default_music_dir();
    if let Some(sub) = subfolder
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
    {
        out_dir = out_dir.join(sanitize_filename(sub));
    }
    let _ = std::fs::create_dir_all(&out_dir);
    let folder_str = out_dir.display().to_string();

    let client = state.sc.read().unwrap().clone();
    let cache = state.cache.lock().unwrap().clone();
    let active_flag = state.download_active.clone();
    let cancel_flag = state.download_cancel.clone();
    let total = tracks.len();
    let app_c = app.clone();

    let _ = app.emit(
        "download:progress",
        DownloadProgressPayload {
            active: true,
            done: 0,
            total,
            failed: 0,
            skipped: 0,
            current_title: tracks[0].title.clone(),
            folder: folder_str.clone(),
        },
    );

    state.rt_handle.spawn(async move {
        use futures_util::StreamExt;
        use std::sync::atomic::AtomicUsize;

        let done_cnt = Arc::new(AtomicUsize::new(0));
        let fail_cnt = Arc::new(AtomicUsize::new(0));
        let skip_cnt = Arc::new(AtomicUsize::new(0));

        let mut stream = futures_util::stream::iter(tracks.into_iter().map(|track| {
            let client = client.clone();
            let cache = cache.clone();
            let dir = out_dir.clone();
            let cancel = cancel_flag.clone();
            let title = format!("{} — {}", track.artist, track.title);
            async move {
                if cancel.load(Ordering::Acquire) {
                    return (title, None);
                }
                let res = export_track_to_dir(track, client, cache, &dir).await;
                (title, Some(res))
            }
        }))
        .buffer_unordered(3);

        while let Some((title, maybe_res)) = stream.next().await {
            let Some(res) = maybe_res else {
                continue;
            };
            let d = done_cnt.fetch_add(1, Ordering::Relaxed) + 1;
            match res {
                Ok(ExportOutcome::Downloaded(_)) => {}
                Ok(ExportOutcome::Skipped(_)) => {
                    skip_cnt.fetch_add(1, Ordering::Relaxed);
                }
                Err(_) => {
                    fail_cnt.fetch_add(1, Ordering::Relaxed);
                }
            }
            let _ = app_c.emit(
                "download:progress",
                DownloadProgressPayload {
                    active: true,
                    done: d,
                    total,
                    failed: fail_cnt.load(Ordering::Relaxed),
                    skipped: skip_cnt.load(Ordering::Relaxed),
                    current_title: title,
                    folder: folder_str.clone(),
                },
            );
        }

        let done = done_cnt.load(Ordering::Relaxed);
        let failed = fail_cnt.load(Ordering::Relaxed);
        let skipped = skip_cnt.load(Ordering::Relaxed);
        let cancelled = cancel_flag.load(Ordering::Acquire);
        active_flag.store(false, Ordering::Release);

        let _ = app_c.emit(
            "download:progress",
            DownloadProgressPayload {
                active: false,
                done,
                total,
                failed,
                skipped,
                current_title: String::new(),
                folder: folder_str.clone(),
            },
        );

        let msg = if cancelled {
            format!("Cancelled ({}/{})", done, total)
        } else if failed > 0 {
            format!("Saved {}/{} (errors: {})", done - failed, total, failed)
        } else {
            format!("Saved {}/{} -> {}", done, total, folder_str)
        };
        let _ = app_c.emit("app:toast", msg);
    });

    Ok(())
}

#[tauri::command]
fn cancel_batch_download(state: State<'_, Arc<BackendState>>) {
    state.download_cancel.store(true, Ordering::Release);
}

#[tauri::command]
fn get_downloaded_tracks(state: State<'_, Arc<BackendState>>) -> Vec<Track> {
    let mut extra_art = std::collections::HashMap::new();
    {
        let lib = &state.storage.lock().unwrap().library;
        for entry in &lib.history {
            if let Some(ref art) = entry.track.artwork_url {
                extra_art.insert(
                    track_download_key(&entry.track.artist, &entry.track.title),
                    art.clone(),
                );
            }
        }
        for t in &lib.local_likes {
            if let Some(ref art) = t.artwork_url {
                extra_art.insert(track_download_key(&t.artist, &t.title), art.clone());
            }
        }
        for pl in &lib.local_playlists {
            for t in &pl.tracks {
                if let Some(ref art) = t.artwork_url {
                    extra_art.insert(track_download_key(&t.artist, &t.title), art.clone());
                }
            }
        }
    }
    scan_downloaded_tracks_with_art(&extra_art)
}

#[tauri::command]
fn get_downloaded_keys() -> Vec<String> {
    downloaded_track_keys()
}

#[tauri::command]
fn delete_downloaded_track(path: String) -> Result<(), String> {
    let p = std::path::PathBuf::from(&path);
    let root = default_music_dir();
    if !p.starts_with(&root) {
        return Err("Refusing to delete file outside Music\\cloudplay".into());
    }
    std::fs::remove_file(&p).map_err(|e| e.to_string())
}

#[tauri::command]
fn open_downloads_folder(subfolder: Option<String>) -> Result<String, String> {
    let mut dir = default_music_dir();
    if let Some(sub) = subfolder
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
    {
        let p = std::path::PathBuf::from(sub);
        if p.is_absolute() && p.exists() {
            dir = p;
        } else {
            dir = dir.join(sanitize_filename(sub));
        }
    }
    let _ = std::fs::create_dir_all(&dir);
    #[cfg(target_os = "windows")]
    {
        let _ = std::process::Command::new("explorer.exe").arg(&dir).spawn();
    }
    #[cfg(target_os = "macos")]
    {
        let _ = std::process::Command::new("open").arg(&dir).spawn();
    }
    #[cfg(target_os = "linux")]
    {
        let _ = std::process::Command::new("xdg-open").arg(&dir).spawn();
    }
    Ok(dir.display().to_string())
}

#[tauri::command]
async fn update_settings(
    app: AppHandle,
    state: State<'_, Arc<BackendState>>,
    patch: SettingsPatch,
) -> Result<AppConfig, String> {
    let mut reconnect = false;
    let updated = {
        let mut cfg = state.config.lock().unwrap();
        if let Some(v) = patch.autoplay_related {
            cfg.autoplay_related = v;
        }
        if let Some(v) = patch.eq_preset {
            cfg.eq_preset = v;
            state.audio.set_eq_preset(v);
        }
        if let Some(v) = patch.normalize_volume {
            cfg.normalize_volume = v;
            state.audio.set_normalize(v);
        }
        if let Some(v) = patch.visualizer_spectrum {
            cfg.visualizer_spectrum = v;
            let visible = state.window_visible.load(Ordering::Relaxed);
            state.audio.set_spectrum_enabled(visible && v);
        }
        if let Some(v) = patch.skip_go_plus_previews {
            cfg.skip_go_plus_previews = v;
        }
        if let Some(v) = patch.cache_enabled {
            cfg.cache_enabled = v;
            state.cache.lock().unwrap().set_limits(v, cfg.cache_max_mb);
        }
        if let Some(v) = patch.discord_rpc {
            cfg.discord_rpc = v;
            if let Some(ref mut integ) = *state.integrations.lock().unwrap() {
                integ.set_discord_enabled(v);
            }
        }
        if let Some(v) = patch.close_to_tray {
            cfg.close_to_tray = v;
        }
        if let Some(v) = patch.crossfade_secs {
            cfg.crossfade_secs = v.min(10);
        }
        if let Some(v) = patch.dpi_bypass {
            if cfg.dpi_bypass != v {
                cfg.dpi_bypass = v;
                reconnect = true;
            }
        }
        if let Some(v) = patch.language {
            cfg.language = v;
        }
        if let Some(p) = patch.proxy {
            let clean = if p.trim().is_empty() {
                None
            } else {
                Some(p.trim().to_string())
            };
            if cfg.proxy != clean {
                cfg.proxy = clean;
                reconnect = true;
            }
        }
        if let Some(t) = patch.oauth_token {
            let clean = if t.trim().is_empty() {
                None
            } else {
                Some(t.trim().to_string())
            };
            if cfg.oauth_token != clean {
                cfg.oauth_token = clean;
                reconnect = true;
            }
        }
        let mut output_changed = false;
        if let Some(dev) = patch.output_device {
            let clean = if dev.trim().is_empty() {
                None
            } else {
                Some(dev.trim().to_string())
            };
            if cfg.output_device != clean {
                cfg.output_device = clean;
                output_changed = true;
            }
        }
        if let Some(hk) = patch.hotkeys {
            cfg.hotkeys = hk;
        }
        let _ = cfg.save(&state.paths);
        (cfg.clone(), output_changed)
    };
    let (updated, output_changed) = updated;

    if output_changed {
        let (was_active, cur_idx, resume_pos) = {
            let pb = state.playback.lock().unwrap();
            let active = pb.status == PlaybackStatus::Playing || pb.status == PlaybackStatus::Paused;
            let pos = if active { state.audio.current_position_ms() } else { 0 };
            (active, pb.current_index, pos)
        };
        state
            .audio
            .switch_output_device(updated.output_device.as_deref(), updated.volume)
            .map_err(|e| format!("Audio device error: {}", e))?;
        if was_active {
            if let Some(idx) = cur_idx {
                state.play_queue_idx(&app, idx);
                if resume_pos > 1500 {
                    state.audio.seek_ms(resume_pos);
                }
            }
        }
    }

    if reconnect {
        if let Ok(new_client) = SoundCloudClient::connect_smart(&updated, false).await {
            let route = new_client.mode.label();
            let _ = new_client.ensure_client_id().await;
            *state.sc.write().unwrap() = new_client;
            let mut pb = state.playback.lock().unwrap();
            pb.connection_label = route;
            pb.client_ready = true;
            if updated.oauth_token.is_none() {
                pb.account_user = None;
            }
        }
    }

    state.emit_state(&app);
    Ok(updated)
}

#[tauri::command]
fn list_audio_devices() -> Vec<String> {
    crate::audio::output::list_output_devices()
}

#[tauri::command]
fn clear_cache(app: AppHandle, state: State<Arc<BackendState>>) -> u64 {
    let _ = state.cache.lock().unwrap().clear();
    let sz = state.cache.lock().unwrap().total_size_bytes();
    state.emit_state(&app);
    sz
}

#[tauri::command]
fn toggle_mini_player(app: AppHandle, state: State<Arc<BackendState>>) -> bool {
    #[cfg(target_os = "android")]
    {
        let _ = (app, state);
        return false;
    }
    #[cfg(not(target_os = "android"))]
    {
        let Some(win) = app.get_webview_window("main") else {
            return false;
        };
        let entering_mini = {
            let mut pb = state.playback.lock().unwrap();
            pb.mini_mode = !pb.mini_mode;
            if pb.mini_mode {
                if let Ok(sz) = win.inner_size() {
                    let sf = win.scale_factor().unwrap_or(1.0);
                    pb.normal_size = (sz.width as f64 / sf, sz.height as f64 / sf);
                }
            }
            pb.mini_mode
        };

        if entering_mini {
            let _ = win.set_always_on_top(true);
            let _ = win.set_size(Size::Logical(LogicalSize::new(390.0, 168.0)));
        } else {
            let (w, h) = state.playback.lock().unwrap().normal_size;
            let _ = win.set_always_on_top(false);
            let _ = win.set_size(Size::Logical(LogicalSize::new(w.max(960.0), h.max(640.0))));
        }

        state.emit_state(&app);
        entering_mini
    }
}

#[tauri::command]
async fn reconnect(
    app: AppHandle,
    state: State<'_, Arc<BackendState>>,
) -> Result<String, String> {
    let cfg = state.config.lock().unwrap().clone();
    let client = SoundCloudClient::connect_smart(&cfg, false)
        .await
        .map_err(|e| e.to_string())?;
    let route = client.mode.label();
    let cid = client.ensure_client_id().await.map_err(|e| e.to_string())?;
    {
        let mut c = state.config.lock().unwrap();
        c.cached_client_id = Some(cid);
        let _ = c.save(&state.paths);
    }
    *state.sc.write().unwrap() = client;
    {
        let mut pb = state.playback.lock().unwrap();
        pb.connection_label = route.clone();
        pb.client_ready = true;
    }
    state.emit_state(&app);
    state.emit_toast(&app, format!("Connected: {}", route));
    Ok(route)
}

#[tauri::command]
fn hide_to_tray(app: AppHandle, state: State<Arc<BackendState>>) {
    #[cfg(not(target_os = "android"))]
    if let Some(win) = app.get_webview_window("main") {
        let _ = win.hide();
        state.window_visible.store(false, Ordering::Relaxed);
    }
    #[cfg(target_os = "android")]
    {
        let _ = (app, state);
    }
}

#[cfg(not(target_os = "android"))]
fn show_main_window(app: &AppHandle, state: &BackendState) {
    if let Some(win) = app.get_webview_window("main") {
        let _ = win.show();
        let _ = win.unminimize();
        let _ = win.set_focus();
        state.window_visible.store(true, Ordering::Relaxed);
        state.emit_state(app);
    }
}

#[cfg(target_os = "windows")]
fn attach_parent_console_if_cli() {
    extern "system" {
        fn AttachConsole(dw_process_id: u32) -> i32;
    }
    unsafe {
        let _ = AttachConsole(0xFFFF_FFFF); // ATTACH_PARENT_PROCESS
    }
}

/// Extracts the embedded WebView2Loader.dll into `%LOCALAPPDATA%\cloudplay` and loads it
/// before Tauri initializes WebView2, making `cloudplay.exe` a true single-file executable.
#[cfg(target_os = "windows")]
fn ensure_embedded_webview2_loader(data_dir: &std::path::Path) {
    const EMBEDDED_DLL: &[u8] = include_bytes!("../assets/WebView2Loader.dll");
    let dll_path = data_dir.join("WebView2Loader.dll");
    let needs_write = std::fs::metadata(&dll_path)
        .map(|m| m.len() != EMBEDDED_DLL.len() as u64)
        .unwrap_or(true);
    if needs_write {
        let _ = std::fs::write(&dll_path, EMBEDDED_DLL);
    }
    extern "system" {
        fn LoadLibraryW(lp_lib_file_name: *const u16) -> *mut std::ffi::c_void;
    }
    let wide: Vec<u16> = dll_path
        .to_string_lossy()
        .encode_utf16()
        .chain(std::iter::once(0))
        .collect();
    unsafe {
        let _ = LoadLibraryW(wide.as_ptr());
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(target_os = "windows")]
    if std::env::args().len() > 1 {
        attach_parent_console_if_cli();
    }

    let rt = tokio::runtime::Builder::new_multi_thread()
        .enable_all()
        .build()
        .expect("Failed to create tokio runtime");
    let rt_handle = rt.handle().clone();

    #[cfg(not(target_os = "android"))]
    let (desktop_paths, desktop_config, force_dpi) = {
        let cli = Cli::parse();
        let paths = AppPaths::resolve().expect("Failed to resolve OS app paths");

        #[cfg(target_os = "windows")]
        ensure_embedded_webview2_loader(&paths.data_dir);

        let mut config = AppConfig::load(&paths).unwrap_or_default();
        if let Some(p) = cli.proxy {
            config.proxy = Some(p);
        }
        if let Some(t) = cli.token {
            config.oauth_token = Some(t);
        }
        if cli.no_discord {
            config.discord_rpc = false;
        }
        if cli.no_cache {
            config.cache_enabled = false;
        }
        if cli.dpi_bypass {
            config.dpi_bypass = true;
        }

        if cli.check_connection {
            let res: anyhow::Result<()> = rt.block_on(async {
                println!("Testing connection to SoundCloud...");
                let client = SoundCloudClient::connect_smart(&config, cli.dpi_bypass).await?;
                println!("Route: {}", client.mode.label());
                let cid = client.ensure_client_id().await?;
                println!("Client ID: {}...", &cid[..8.min(cid.len())]);
                let tracks = client.search_tracks("lofi", 3).await?;
                println!("Search test ('lofi'): {} tracks found", tracks.len());
                for t in &tracks {
                    println!("  - {} — {} [{}]", t.title, t.artist, t.display_duration());
                }
                if let Some(first) = tracks.first() {
                    if let Some(tr) = first.best_transcoding() {
                        let stream_url = client
                            .resolve_stream_url(&tr.url, first.track_authorization.as_deref())
                            .await?;
                        println!(
                            "Audio stream resolved ({}): OK ({}...)",
                            tr.protocol,
                            &stream_url[..52.min(stream_url.len())]
                        );
                        let segs =
                            crate::audio::decoder::fetch_hls_segments(&client.http, &stream_url)
                                .await?;
                        println!("HLS segments: {}", segs.len());
                        let mut buf = Vec::new();
                        for s in segs.iter().take(2) {
                            let b =
                                crate::audio::decoder::fetch_url_range_chunked(&client.http, s)
                                    .await?;
                            buf.extend_from_slice(&b);
                        }
                        println!("Downloaded first 2 segments: {} bytes", buf.len());
                        let cursor = std::io::Cursor::new(buf);
                        let mss = symphonia::core::io::MediaSourceStream::new(
                            Box::new(cursor),
                            Default::default(),
                        );
                        let mut hint = symphonia::core::probe::Hint::new();
                        hint.with_extension("m4a");
                        let mut probed = symphonia::default::get_probe().format(
                            &hint,
                            mss,
                            &Default::default(),
                            &Default::default(),
                        )?;
                        let track = probed.format.default_track().unwrap();
                        let tid = track.id;
                        let mut dec = symphonia::default::get_codecs()
                            .make(&track.codec_params, &Default::default())?;
                        let mut decoded_frames = 0usize;
                        for _ in 0..5 {
                            let pkt = probed.format.next_packet()?;
                            if pkt.track_id() != tid {
                                continue;
                            }
                            let audio_buf = dec.decode(&pkt)?;
                            decoded_frames += audio_buf.frames();
                        }
                        println!(
                            "Symphonia decode check: OK ({} PCM frames decoded!)",
                            decoded_frames
                        );
                    }
                }
                Ok(())
            });
            if let Err(e) = res {
                eprintln!("Connection check failed: {}", e);
                std::process::exit(1);
            }
            return;
        }
        (paths, config, cli.dpi_bypass)
    };

    #[cfg(target_os = "android")]
    let force_dpi = false;

    let rt_art = rt.handle().clone();
    let builder = tauri::Builder::default()
        .register_asynchronous_uri_scheme_protocol("scart", move |ctx, request, responder| {
            let uri_str = request.uri().to_string();
            let raw_url = extract_query_param(&uri_str, "u").unwrap_or_default();
            if !raw_url.starts_with("https://") {
                responder.respond(
                    tauri::http::Response::builder()
                        .status(400)
                        .body(Vec::new())
                        .unwrap(),
                );
                return;
            }
            let app_handle = ctx.app_handle().clone();
            let rt_c = rt_art.clone();
            rt_c.spawn(async move {
                let Some(st) = app_handle.try_state::<Arc<BackendState>>() else {
                    responder.respond(
                        tauri::http::Response::builder()
                            .status(503)
                            .body(Vec::new())
                            .unwrap(),
                    );
                    return;
                };
                match st.fetch_artwork_cached(&raw_url).await {
                    Ok(bytes) => {
                        let mime = detect_image_mime(&bytes);
                        responder.respond(
                            tauri::http::Response::builder()
                                .status(200)
                                .header("Content-Type", mime)
                                .header("Access-Control-Allow-Origin", "*")
                                .header("Cache-Control", "public, max-age=31536000")
                                .body(bytes)
                                .unwrap(),
                        );
                    }
                    Err(_) => {
                        responder.respond(
                            tauri::http::Response::builder()
                                .status(404)
                                .body(Vec::new())
                                .unwrap(),
                        );
                    }
                }
            });
        })
        .setup(move |app| {
        let handle = app.handle().clone();

        #[cfg(target_os = "android")]
        let (paths, config) = {
            let fallback_root = std::path::PathBuf::from("/data/user/0/io.cloudplay.desktop/files");
            let data_dir = app
                .path()
                .app_data_dir()
                .or_else(|_| app.path().app_local_data_dir())
                .unwrap_or_else(|_| fallback_root.clone());
            let cfg_dir = app
                .path()
                .app_config_dir()
                .unwrap_or_else(|_| data_dir.join("config"));
            let cache_dir = app
                .path()
                .app_cache_dir()
                .unwrap_or_else(|_| data_dir.join("cache"));
            crate::storage::set_music_dir_override(data_dir.join("Music"));
            let paths = AppPaths::from_dirs(cfg_dir, data_dir, cache_dir)?;
            let config = AppConfig::load(&paths).unwrap_or_default();
            (paths, config)
        };
        #[cfg(not(target_os = "android"))]
        let (paths, config) = (desktop_paths, desktop_config);

        let storage = StorageManager::load(&paths.data_dir);
        let cache = AudioCache::new(
            paths.cache_dir.clone(),
            config.cache_enabled,
            config.cache_max_mb,
        );
        let sc_client = SoundCloudClient::new(&config)?;
        let (audio_tx, mut audio_rx) = mpsc::unbounded_channel::<AudioEvent>();
        let (media_tx, mut media_rx) = mpsc::unbounded_channel::<MediaCommand>();

        let initial_viz = config.visualizer_spectrum;
        let audio = AudioEngine::new(
            config.volume,
            config.eq_preset,
            config.normalize_volume,
            config.output_device.as_deref(),
            paths.cache_dir.clone(),
            audio_tx,
        )?;
        audio.set_spectrum_enabled(initial_viz);

        let backend = Arc::new(BackendState {
            config: Mutex::new(config),
            paths,
            sc: RwLock::new(sc_client),
            storage: Mutex::new(storage),
            cache: Mutex::new(cache),
            audio,
            playback: Mutex::new(PlaybackShared::new()),
            integrations: Mutex::new(None),
            window_visible: AtomicBool::new(true),
            download_active: Arc::new(AtomicBool::new(false)),
            download_cancel: Arc::new(AtomicBool::new(false)),
            art_http: tokio::sync::OnceCell::new(),
            art_mem_cache: Mutex::new(VecDeque::with_capacity(ART_MEM_CACHE_CAP)),
            art_sem: Arc::new(Semaphore::new(6)),
            rt_handle: rt_handle.clone(),
        });

        app.manage(backend.clone());
        let backend_setup = backend.clone();
        let backend_events = backend;

        // 1. Initialize Windows SMTC / OS Media Controls with real Tauri HWND + Discord RPC
        let hwnd_raw = app.get_webview_window("main").and_then(|w| {
            #[cfg(target_os = "windows")]
            {
                w.hwnd().ok().map(|h| h.0 as *mut std::ffi::c_void)
            }
            #[cfg(not(target_os = "windows"))]
            {
                let _ = w;
                None
            }
        });
        {
            let cfg = backend_setup.config.lock().unwrap().clone();
            let integ = Integrations::new(cfg.media_keys, cfg.discord_rpc, hwnd_raw, media_tx);
            *backend_setup.integrations.lock().unwrap() = Some(integ);
        }

        // 2. Native System Tray with custom cloudplay icon & quick controls (desktop only)
        #[cfg(not(target_os = "android"))]
        {
            let show_item = MenuItemBuilder::with_id("toggle", "Show / Hide cloudplay").build(app)?;
            let mini_item = MenuItemBuilder::with_id("mini", "Mini-Player").build(app)?;
            let pp_item = MenuItemBuilder::with_id("playpause", "Play / Pause").build(app)?;
            let next_item = MenuItemBuilder::with_id("next", "Next Track").build(app)?;
            let prev_item = MenuItemBuilder::with_id("prev", "Previous Track").build(app)?;
            let quit_item = MenuItemBuilder::with_id("quit", "Quit cloudplay").build(app)?;
            let tray_menu = MenuBuilder::new(app)
                .items(&[&show_item, &mini_item])
                .separator()
                .items(&[&pp_item, &next_item, &prev_item])
                .separator()
                .item(&quit_item)
                .build()?;

            let tray_icon = tauri::image::Image::from_bytes(include_bytes!("../assets/cloudplay.ico"))
                .or_else(|_| {
                    app.default_window_icon()
                        .cloned()
                        .ok_or_else(|| tauri::Error::AssetNotFound("icon".into()))
                })?;

            let _tray = TrayIconBuilder::with_id("main-tray")
                .icon(tray_icon)
                .tooltip("cloudplay — SoundCloud")
                .menu(&tray_menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| {
                    let st = app.state::<Arc<BackendState>>();
                    match event.id().as_ref() {
                        "toggle" => {
                            if st.window_visible.load(Ordering::Relaxed) {
                                if let Some(w) = app.get_webview_window("main") {
                                    let _ = w.hide();
                                    st.window_visible.store(false, Ordering::Relaxed);
                                }
                            } else {
                                show_main_window(app, &st);
                            }
                        }
                        "mini" => {
                            show_main_window(app, &st);
                            let _ = toggle_mini_player(app.clone(), st);
                        }
                        "playpause" => {
                            let status = st.playback.lock().unwrap().status;
                            match status {
                                PlaybackStatus::Playing => st.audio.pause(),
                                PlaybackStatus::Paused => st.audio.resume(),
                                _ => {}
                            }
                        }
                        "next" => {
                            let skip_go = st.config.lock().unwrap().skip_go_plus_previews;
                            let next = st.playback.lock().unwrap().next_queue_index(skip_go, true);
                            if let Some(idx) = next {
                                st.play_queue_idx(app, idx);
                            }
                        }
                        "prev" => {
                            let prev = st.playback.lock().unwrap().prev_queue_index();
                            if let Some(idx) = prev {
                                st.play_queue_idx(app, idx);
                            }
                        }
                        "quit" => {
                            st.audio.stop();
                            let _ = st.config.lock().unwrap().save(&st.paths);
                            let _ = st.storage.lock().unwrap().save();
                            app.exit(0);
                        }
                        _ => {}
                    }
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        let st = app.state::<Arc<BackendState>>();
                        if st.window_visible.load(Ordering::Relaxed) {
                            if let Some(w) = app.get_webview_window("main") {
                                let _ = w.hide();
                                st.window_visible.store(false, Ordering::Relaxed);
                            }
                        } else {
                            show_main_window(app, &st);
                        }
                    }
                })
                .build(app)?;
        }

            // 3. Connect to SoundCloud in background (auto Russia bypass / proxy / client_id)
            let st_conn = backend_setup.clone();
            let h_conn = handle.clone();
            rt_handle.spawn(async move {
                let cfg = st_conn.config.lock().unwrap().clone();
                match SoundCloudClient::connect_smart(&cfg, force_dpi).await {
                    Ok(client) => {
                        let route = client.mode.label();
                        match client.ensure_client_id().await {
                            Ok(cid) => {
                                {
                                    let mut c = st_conn.config.lock().unwrap();
                                    c.cached_client_id = Some(cid);
                                    let _ = c.save(&st_conn.paths);
                                }
                                *st_conn.sc.write().unwrap() = client.clone();
                                {
                                    let mut pb = st_conn.playback.lock().unwrap();
                                    pb.connection_label = route.clone();
                                    pb.client_ready = true;
                                }
                                st_conn.emit_state(&h_conn);

                                // Auto-sync SoundCloud user if oauth_token is configured
                                if client.is_authenticated().await {
                                    if let Ok(me) = client.fetch_me().await {
                                        st_conn.playback.lock().unwrap().account_user = Some(me);
                                        st_conn.emit_state(&h_conn);
                                    }
                                }
                            }
                            Err(e) => {
                                st_conn.playback.lock().unwrap().connection_label =
                                    "Offline".into();
                                st_conn.emit_state(&h_conn);
                                st_conn.emit_toast(&h_conn, format!("Init error: {}", e));
                            }
                        }
                    }
                    Err(e) => {
                        st_conn.playback.lock().unwrap().connection_label = "Offline".into();
                        st_conn.emit_state(&h_conn);
                        st_conn.emit_toast(&h_conn, format!("Connection error: {}", e));
                    }
                }
            });

            // 4. Background coordinator task: AudioEvent + MediaCommand + 30fps UI tick + Pre-buffer
            let st_bg = backend_events;
            let h_bg = handle;
            rt_handle.spawn(async move {
                let mut tick = tokio::time::interval(Duration::from_millis(33));
                let mut last_integ_sync = Instant::now();
                let mut last_xfade_gain: f32 = 1.0;
                let mut last_spec_enabled: bool = st_bg.config.lock().unwrap().visualizer_spectrum;
                let mut last_listen_tick = Instant::now();
                let mut last_listen_save = Instant::now();
                let mut active_listen_track: Option<Track> = None;
                let mut pending_listen_ms: u64 = 0;

                loop {
                    tokio::select! {
                        Some(ev) = audio_rx.recv() => {
                            match ev {
                                AudioEvent::StatusChanged(status) => {
                                    let cur_track = {
                                        let mut pb = st_bg.playback.lock().unwrap();
                                        pb.status = status;
                                        pb.current_track().cloned()
                                    };
                                    let pos = st_bg.audio.current_position_ms();
                                    if let Some(ref mut integ) = *st_bg.integrations.lock().unwrap() {
                                        integ.update_now_playing(cur_track.as_ref(), status, pos);
                                    }
                                    #[cfg(not(target_os = "android"))]
                                    if let Some(tray) = h_bg.tray_by_id("main-tray") {
                                        let tip = match (&cur_track, status) {
                                            (Some(t), PlaybackStatus::Playing) => format!("▶ {} — {} | cloudplay", t.title, t.artist),
                                            (Some(t), PlaybackStatus::Paused) => format!("❚❚ {} — {} | cloudplay", t.title, t.artist),
                                            _ => "cloudplay — SoundCloud".into(),
                                        };
                                        let _ = tray.set_tooltip(Some(tip));
                                    }
                                    st_bg.emit_state(&h_bg);
                                }
                                AudioEvent::TrackEnded => {
                                    let (skip_go, autoplay) = {
                                        let c = st_bg.config.lock().unwrap();
                                        (c.skip_go_plus_previews, c.autoplay_related)
                                    };
                                    let next = st_bg.playback.lock().unwrap().next_queue_index(skip_go, false);
                                    if let Some(idx) = next {
                                        st_bg.play_queue_idx(&h_bg, idx);
                                    } else if autoplay {
                                        let last_track = st_bg.playback.lock().unwrap().current_track().cloned();
                                        if let Some(last) = last_track {
                                            let client = st_bg.sc.read().unwrap().clone();
                                            match client.get_related_tracks(last.id, 15).await {
                                                Ok(mut rel) => {
                                                    if skip_go {
                                                        rel.retain(|t| !t.is_go_plus);
                                                    }
                                                    let start_idx = {
                                                        let mut pb = st_bg.playback.lock().unwrap();
                                                        let existing: HashSet<u64> = pb.queue.iter().map(|t| t.id).collect();
                                                        let fresh: Vec<Track> = rel.into_iter().filter(|t| !existing.contains(&t.id)).collect();
                                                        if fresh.is_empty() {
                                                            None
                                                        } else {
                                                            let idx = pb.queue.len();
                                                            pb.queue.extend(fresh);
                                                            pb.current_index = Some(idx);
                                                            pb.rebuild_shuffle_order();
                                                            Some(idx)
                                                        }
                                                    };
                                                    if let Some(idx) = start_idx {
                                                        st_bg.play_queue_idx(&h_bg, idx);
                                                    } else {
                                                        st_bg.playback.lock().unwrap().status = PlaybackStatus::Stopped;
                                                        st_bg.emit_state(&h_bg);
                                                    }
                                                }
                                                Err(_) => {
                                                    st_bg.playback.lock().unwrap().status = PlaybackStatus::Stopped;
                                                    st_bg.emit_state(&h_bg);
                                                }
                                            }
                                        }
                                    } else {
                                        st_bg.playback.lock().unwrap().status = PlaybackStatus::Stopped;
                                        if let Some(ref mut integ) = *st_bg.integrations.lock().unwrap() {
                                            integ.update_now_playing(None, PlaybackStatus::Stopped, 0);
                                        }
                                        st_bg.emit_state(&h_bg);
                                    }
                                }
                                AudioEvent::Error(msg) => {
                                    st_bg.playback.lock().unwrap().status = PlaybackStatus::Stopped;
                                    st_bg.emit_state(&h_bg);
                                    st_bg.emit_toast(&h_bg, format!("Audio: {}", msg));
                                }
                            }
                        }
                        Some(cmd) = media_rx.recv() => {
                            match cmd {
                                MediaCommand::Toggle => {
                                    let action = {
                                        let mut pb = st_bg.playback.lock().unwrap();
                                        match pb.status {
                                            PlaybackStatus::Playing => {
                                                pb.status = PlaybackStatus::Paused;
                                                1u8
                                            }
                                            PlaybackStatus::Paused => {
                                                pb.status = PlaybackStatus::Playing;
                                                2u8
                                            }
                                            _ => 0u8,
                                        }
                                    };
                                    match action {
                                        1 => {
                                            st_bg.audio.pause();
                                            st_bg.emit_state(&h_bg);
                                        }
                                        2 => {
                                            st_bg.audio.resume();
                                            st_bg.emit_state(&h_bg);
                                        }
                                        _ => {}
                                    }
                                }
                                MediaCommand::Play => {
                                    if st_bg.playback.lock().unwrap().status == PlaybackStatus::Paused {
                                        st_bg.audio.resume();
                                    }
                                }
                                MediaCommand::Pause => {
                                    if st_bg.playback.lock().unwrap().status == PlaybackStatus::Playing {
                                        st_bg.audio.pause();
                                    }
                                }
                                MediaCommand::Next => {
                                    let skip_go = st_bg.config.lock().unwrap().skip_go_plus_previews;
                                    let next = st_bg.playback.lock().unwrap().next_queue_index(skip_go, true);
                                    if let Some(idx) = next {
                                        st_bg.play_queue_idx(&h_bg, idx);
                                    }
                                }
                                MediaCommand::Previous => {
                                    let prev = st_bg.playback.lock().unwrap().prev_queue_index();
                                    if let Some(idx) = prev {
                                        st_bg.play_queue_idx(&h_bg, idx);
                                    }
                                }
                                MediaCommand::Stop => {
                                    st_bg.audio.stop();
                                    st_bg.playback.lock().unwrap().status = PlaybackStatus::Stopped;
                                    st_bg.emit_state(&h_bg);
                                }
                            }
                        }
                        _ = tick.tick() => {
                            let (status, cur_id_dur, need_prebuf) = {
                                let pb = st_bg.playback.lock().unwrap();
                                let cur_meta = pb.current_track().map(|t| (t.id, t.duration_ms));
                                let pos = if pb.status == PlaybackStatus::Playing {
                                    st_bg.audio.current_position_ms()
                                } else {
                                    0
                                };
                                let prebuf = cur_meta.is_some_and(|(id, dur)| {
                                    pb.status == PlaybackStatus::Playing
                                        && dur > 15_000
                                        && pos + 12_000 >= dur
                                        && pb.prebuffered_for_track != Some(id)
                                });
                                (pb.status, cur_meta, prebuf)
                            };

                            if need_prebuf {
                                if let Some((cur_id, _)) = cur_id_dur {
                                    let skip_go = st_bg.config.lock().unwrap().skip_go_plus_previews;
                                    let next_track = {
                                        let mut pb = st_bg.playback.lock().unwrap();
                                        pb.prebuffered_for_track = Some(cur_id);
                                        pb.next_queue_index(skip_go, false)
                                            .and_then(|i| pb.queue.get(i).cloned())
                                    };
                                    if let Some(nt) = next_track {
                                        if nt.id != cur_id {
                                            let client = st_bg.sc.read().unwrap().clone();
                                            let cache = st_bg.cache.lock().unwrap().clone();
                                            st_bg.audio.prebuffer_track(nt, client, cache, st_bg.rt_handle.clone());
                                        }
                                    }
                                }
                            }

                            let (xfade_secs, base_vol, viz_spec) = {
                                let c = st_bg.config.lock().unwrap();
                                (c.crossfade_secs, c.volume, c.visualizer_spectrum)
                            };

                            // Smooth crossfade envelope (fade-in at start, fade-out at tail)
                            if xfade_secs > 0 && status == PlaybackStatus::Playing {
                                if let Some((_, dur_ms)) = cur_id_dur {
                                    let xfade_ms = (xfade_secs as u64) * 1000;
                                    if dur_ms > xfade_ms * 2 + 2000 {
                                        let pos = st_bg.audio.current_position_ms();
                                        let gain = if pos < xfade_ms {
                                            0.10 + 0.90 * (pos as f32 / xfade_ms as f32)
                                        } else if pos + xfade_ms > dur_ms {
                                            let rem = dur_ms.saturating_sub(pos);
                                            (rem as f32 / xfade_ms as f32).clamp(0.06, 1.0)
                                        } else {
                                            1.0
                                        };
                                        if (gain - last_xfade_gain).abs() > 0.015 {
                                            last_xfade_gain = gain;
                                            st_bg.audio.set_volume(base_vol * gain);
                                        }
                                    }
                                }
                            } else if (last_xfade_gain - 1.0).abs() > 0.015 {
                                last_xfade_gain = 1.0;
                                st_bg.audio.set_volume(base_vol);
                            }

                            // Track visibility via cached AtomicBool (zero Win32 polls in tray!)
                            let is_win_visible = st_bg.window_visible.load(Ordering::Relaxed);
                            let spec_needed = is_win_visible && viz_spec && status == PlaybackStatus::Playing;
                            if spec_needed != last_spec_enabled {
                                last_spec_enabled = spec_needed;
                                st_bg.audio.set_spectrum_enabled(spec_needed);
                            }

                            // Emit 30fps tick ONLY when visible AND actively playing
                            if is_win_visible && status == PlaybackStatus::Playing {
                                let pos = st_bg.audio.current_position_ms();
                                let bars = if viz_spec {
                                    st_bg.audio.snapshot_spectrum().to_vec()
                                } else {
                                    vec![0u8; SPECTRUM_BANDS]
                                };
                                let _ = h_bg.emit("player:tick", TickPayload {
                                    status,
                                    position_ms: pos,
                                    spectrum_bars: bars,
                                });
                            }

                            if status != PlaybackStatus::Stopped
                                && last_integ_sync.elapsed() >= Duration::from_secs(5)
                            {
                                last_integ_sync = Instant::now();
                                let cur_track = st_bg.playback.lock().unwrap().current_track().cloned();
                                let pos = st_bg.audio.current_position_ms();
                                if let Some(ref mut integ) = *st_bg.integrations.lock().unwrap() {
                                    integ.update_now_playing(cur_track.as_ref(), status, pos);
                                }
                            }

                            // Accurate real-time listening time tracking (capped dt prevents sleep jumps)
                            let dt_ms = (last_listen_tick.elapsed().as_millis() as u64).min(500);
                            last_listen_tick = Instant::now();
                            if status == PlaybackStatus::Playing {
                                if let Some((cur_id, _)) = cur_id_dur {
                                    if active_listen_track.as_ref().map(|t| t.id) != Some(cur_id) {
                                        if pending_listen_ms > 0 {
                                            if let Some(ref prev_tr) = active_listen_track {
                                                st_bg.storage.lock().unwrap().add_listen_ms(prev_tr, pending_listen_ms, true);
                                            }
                                            pending_listen_ms = 0;
                                            last_listen_save = Instant::now();
                                        }
                                        active_listen_track = st_bg.playback.lock().unwrap().current_track().cloned();
                                    }
                                    pending_listen_ms = pending_listen_ms.saturating_add(dt_ms);
                                    if pending_listen_ms >= 1_000 {
                                        let should_save = last_listen_save.elapsed() >= Duration::from_secs(15);
                                        if let Some(ref tr) = active_listen_track {
                                            st_bg.storage.lock().unwrap().add_listen_ms(tr, pending_listen_ms, should_save);
                                        }
                                        pending_listen_ms = 0;
                                        if should_save {
                                            last_listen_save = Instant::now();
                                        }
                                    }
                                }
                            } else if pending_listen_ms > 0 {
                                if let Some(ref tr) = active_listen_track {
                                    st_bg.storage.lock().unwrap().add_listen_ms(tr, pending_listen_ms, true);
                                }
                                pending_listen_ms = 0;
                                last_listen_save = Instant::now();
                            }
                        }
                    }
                }
            });

        Ok(())
    });

    #[cfg(not(target_os = "android"))]
    let builder = builder.on_window_event(|window, event| {
        let st = window.app_handle().state::<Arc<BackendState>>();
        match event {
            WindowEvent::CloseRequested { api, .. } => {
                let close_to_tray = st.config.lock().unwrap().close_to_tray;
                if close_to_tray {
                    api.prevent_close();
                    let _ = window.hide();
                    st.window_visible.store(false, Ordering::Relaxed);
                    st.audio.set_spectrum_enabled(false);
                } else {
                    st.audio.stop();
                    let _ = st.config.lock().unwrap().save(&st.paths);
                    let _ = st.storage.lock().unwrap().save();
                }
            }
            WindowEvent::Focused(true) => {
                st.window_visible.store(true, Ordering::Relaxed);
                let viz = st.config.lock().unwrap().visualizer_spectrum;
                st.audio.set_spectrum_enabled(viz);
            }
            _ => {}
        }
    });

    builder
        .invoke_handler(tauri::generate_handler![
            get_state,
            search,
            get_playlist_tracks,
            get_artist_tracks,
            resolve_url,
            play_list,
            play_queue_index,
            toggle_play_pause,
            next_track,
            prev_track,
            seek,
            set_volume,
            toggle_shuffle,
            cycle_repeat,
            cycle_eq,
            queue_append,
            queue_remove,
            queue_clear,
            get_library,
            get_listen_stats,
            reset_listen_stats,
            toggle_like,
            create_local_playlist,
            add_to_local_playlist,
            delete_local_playlist,
            sync_account,
            fetch_lyrics,
            export_track,
            export_tracks_batch,
            cancel_batch_download,
            open_downloads_folder,
            get_downloaded_tracks,
            get_downloaded_keys,
            delete_downloaded_track,
            update_settings,
            list_audio_devices,
            clear_cache,
            toggle_mini_player,
            reconnect,
            hide_to_tray,
        ])
        .run(tauri::generate_context!())
        .expect("error while running cloudplay");

    drop(rt);
}

fn extract_query_param(uri: &str, key: &str) -> Option<String> {
    let (_, query) = uri.split_once('?')?;
    let prefix = format!("{}=", key);
    for pair in query.split('&') {
        if let Some(val) = pair.strip_prefix(&prefix) {
            return Some(percent_decode(val));
        }
    }
    None
}

fn percent_decode(input: &str) -> String {
    let bytes = input.as_bytes();
    let mut out = Vec::with_capacity(bytes.len());
    let mut i = 0;
    while i < bytes.len() {
        if bytes[i] == b'%' && i + 2 < bytes.len() {
            let h1 = (bytes[i + 1] as char).to_digit(16);
            let h2 = (bytes[i + 2] as char).to_digit(16);
            if let (Some(a), Some(b)) = (h1, h2) {
                out.push(((a << 4) | b) as u8);
                i += 3;
                continue;
            }
        } else if bytes[i] == b'+' {
            out.push(b' ');
            i += 1;
            continue;
        }
        out.push(bytes[i]);
        i += 1;
    }
    String::from_utf8_lossy(&out).into_owned()
}

fn percent_encode(input: &str) -> String {
    let mut out = String::with_capacity(input.len() + 16);
    for b in input.bytes() {
        match b {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                out.push(b as char);
            }
            _ => {
                out.push_str(&format!("%{:02X}", b));
            }
        }
    }
    out
}

fn is_valid_image(bytes: &[u8]) -> bool {
    if bytes.len() < 12 {
        return false;
    }
    // JPEG, PNG, WEBP, GIF
    bytes.starts_with(&[0xFF, 0xD8, 0xFF])
        || bytes.starts_with(&[0x89, 0x50, 0x4E, 0x47])
        || (&bytes[0..4] == b"RIFF" && &bytes[8..12] == b"WEBP")
        || bytes.starts_with(b"GIF8")
}

fn detect_image_mime(bytes: &[u8]) -> &'static str {
    if bytes.starts_with(&[0x89, 0x50, 0x4E, 0x47]) {
        "image/png"
    } else if bytes.len() >= 12 && &bytes[0..4] == b"RIFF" && &bytes[8..12] == b"WEBP" {
        "image/webp"
    } else if bytes.starts_with(b"GIF8") {
        "image/gif"
    } else {
        "image/jpeg"
    }
}
