use anyhow::{Context, Result};
#[cfg(not(target_os = "android"))]
use directories::ProjectDirs;
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::PathBuf;

use crate::audio::dsp::EqPreset;

fn default_true() -> bool {
    true
}

pub fn default_hotkeys() -> HashMap<String, String> {
    [
        ("play_pause", "Space"),
        ("next_track", "Numpad9"),
        ("prev_track", "Numpad7"),
        ("seek_forward", "ArrowRight"),
        ("seek_backward", "ArrowLeft"),
        ("vol_up", "NumpadAdd"),
        ("vol_down", "NumpadSubtract"),
        ("toggle_shuffle", "NumpadMultiply"),
        ("cycle_repeat", "NumpadDecimal"),
        ("cycle_eq", "KeyE"),
        ("toggle_viz", "KeyV"),
        ("toggle_lyrics", "KeyL"),
        ("toggle_mini", "KeyM"),
        ("focus_search", "Slash"),
    ]
    .into_iter()
    .map(|(k, v)| (k.to_string(), v.to_string()))
    .collect()
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(default)]
pub struct AppConfig {
    /// Optional custom proxy URL (e.g. "socks5h://127.0.0.1:1080" or "http://127.0.0.1:8080").
    /// When None, system proxy settings are automatically used.
    pub proxy: Option<String>,
    /// Optional SoundCloud oauth_token cookie for syncing likes & playlists.
    pub oauth_token: Option<String>,
    /// Cached public client_id scraped from SoundCloud web bundles.
    pub cached_client_id: Option<String>,
    /// Automatically skip 30-second SoundCloud Go+ preview tracks in queue.
    pub skip_go_plus_previews: bool,
    /// Enable local disk caching of played tracks.
    pub cache_enabled: bool,
    /// Maximum disk cache size in megabytes (LRU eviction).
    pub cache_max_mb: u64,
    /// Enable Discord Rich Presence (requires a valid user Discord Application ID).
    pub discord_rpc: bool,
    /// Optional Discord Application ID for Rich Presence.
    #[serde(default)]
    pub discord_app_id: String,
    /// Enable global media keys & Windows SMTC / OS media controls.
    pub media_keys: bool,
    /// Playback volume (0.0 to 1.0).
    pub volume: f32,
    /// Automatically queue related tracks when the queue finishes.
    pub autoplay_related: bool,
    /// 5-band EQ preset.
    pub eq_preset: EqPreset,
    /// Gentle RMS volume normalization + soft limiter.
    pub normalize_volume: bool,
    /// Use real-time FFT spectrum visualizer instead of static waveform.
    pub visualizer_spectrum: bool,
    /// Hide to system tray when clicking the window close (X) button.
    pub close_to_tray: bool,
    /// UI language ("ru" or "en").
    pub language: String,
    /// Enable built-in DPI bypass (DoH + TLS ClientHello split) when direct connection is blocked.
    pub dpi_bypass: bool,
    /// Enable dynamic cover-art color adaptation & blurred backdrop.
    #[serde(default = "default_true")]
    pub dynamic_theme: bool,
    /// Show remaining time instead of total track duration in the player bar.
    #[serde(default)]
    pub show_remaining_time: bool,
    /// Smooth fade duration in seconds (0 = off, 2..5 = fade-out/fade-in).
    pub crossfade_secs: u8,
    /// Optional preferred audio output device name (None = system default).
    pub output_device: Option<String>,
    /// Customizable keyboard shortcuts (action -> KeyboardEvent.code).
    #[serde(default = "default_hotkeys")]
    pub hotkeys: HashMap<String, String>,
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            proxy: None,
            oauth_token: None,
            cached_client_id: None,
            skip_go_plus_previews: false,
            cache_enabled: true,
            cache_max_mb: 512,
            discord_rpc: false,
            discord_app_id: String::new(),
            media_keys: true,
            volume: 0.8,
            autoplay_related: true,
            eq_preset: EqPreset::Flat,
            normalize_volume: false,
            visualizer_spectrum: false,
            close_to_tray: true,
            language: "ru".to_string(),
            dpi_bypass: true,
            dynamic_theme: true,
            show_remaining_time: false,
            crossfade_secs: 0,
            output_device: None,
            hotkeys: default_hotkeys(),
        }
    }
}

#[derive(Debug, Clone)]
pub struct AppPaths {
    pub config_file: PathBuf,
    pub data_dir: PathBuf,
    pub cache_dir: PathBuf,
}

impl AppPaths {
    pub fn from_dirs(config_dir: PathBuf, data_dir: PathBuf, cache_dir: PathBuf) -> Result<Self> {
        fs::create_dir_all(&config_dir)?;
        fs::create_dir_all(&data_dir)?;
        fs::create_dir_all(&cache_dir)?;

        Ok(Self {
            config_file: config_dir.join("config.toml"),
            data_dir,
            cache_dir,
        })
    }

    #[cfg(not(target_os = "android"))]
    pub fn resolve() -> Result<Self> {
        let proj = ProjectDirs::from("io", "cloudplay", "cloudplay")
            .context("Could not determine OS config/data directories")?;

        Self::from_dirs(
            proj.config_dir().to_path_buf(),
            proj.data_local_dir().to_path_buf(),
            proj.cache_dir().to_path_buf(),
        )
    }
}

impl AppConfig {
    pub fn load(paths: &AppPaths) -> Result<Self> {
        if !paths.config_file.exists() {
            let cfg = Self::default();
            let _ = cfg.save(paths);
            return Ok(cfg);
        }
        let raw = fs::read_to_string(&paths.config_file)
            .with_context(|| format!("Failed to read config at {:?}", paths.config_file))?;
        let cfg: Self = match toml::from_str(&raw) {
            Ok(c) => c,
            Err(e) => {
                let bak = paths.config_file.with_extension("toml.bak");
                let _ = fs::copy(&paths.config_file, &bak);
                eprintln!(
                    "cloudplay: failed to parse config.toml ({}); backed up to {:?}",
                    e, bak
                );
                Self::default()
            }
        };
        Ok(cfg)
    }

    pub fn save(&self, paths: &AppPaths) -> Result<()> {
        let content = toml::to_string_pretty(self)?;
        let tmp = paths.config_file.with_extension("toml.tmp");
        fs::write(&tmp, content)?;
        fs::rename(&tmp, &paths.config_file)?;
        Ok(())
    }
}
