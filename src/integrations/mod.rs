use discord_rich_presence::{activity, DiscordIpc, DiscordIpcClient};
use souvlaki::{MediaControlEvent, MediaControls, MediaMetadata, MediaPlayback, PlatformConfig};
use std::time::{Duration, SystemTime, UNIX_EPOCH};
use tokio::sync::mpsc;

use crate::models::{PlaybackStatus, Track};

/// Public Discord Rich Presence client ID for cloudplay / SoundCloud status.
const DISCORD_APP_ID: &str = "1289654321098765432";

#[derive(Debug, Clone)]
pub enum MediaCommand {
    Toggle,
    Play,
    Pause,
    Next,
    Previous,
    Stop,
}

pub struct Integrations {
    controls: Option<MediaControls>,
    discord: Option<DiscordIpcClient>,
    discord_enabled: bool,
}

impl Integrations {
    pub fn new(
        enable_media_keys: bool,
        enable_discord: bool,
        hwnd_raw: Option<*mut std::ffi::c_void>,
        tx: mpsc::UnboundedSender<MediaCommand>,
    ) -> Self {
        let controls = if enable_media_keys {
            init_media_controls(hwnd_raw, tx)
        } else {
            None
        };

        let discord = if enable_discord {
            init_discord()
        } else {
            None
        };

        Self {
            controls,
            discord,
            discord_enabled: enable_discord,
        }
    }

    pub fn set_discord_enabled(&mut self, enabled: bool) {
        self.discord_enabled = enabled;
        if !enabled {
            if let Some(ref mut d) = self.discord {
                let _ = d.clear_activity();
                let _ = d.close();
            }
            self.discord = None;
        } else if self.discord.is_none() {
            self.discord = init_discord();
        }
    }

    pub fn update_now_playing(&mut self, track: Option<&Track>, status: PlaybackStatus, pos_ms: u64) {
        // 1. Update OS Media Controls (Windows SMTC / MPRIS / macOS Now Playing)
        if let Some(ref mut controls) = self.controls {
            match (track, status) {
                (Some(t), PlaybackStatus::Playing) => {
                    let _ = controls.set_metadata(MediaMetadata {
                        title: Some(&t.title),
                        artist: Some(&t.artist),
                        album: Some("SoundCloud"),
                        cover_url: t.artwork_url.as_deref(),
                        duration: Some(Duration::from_millis(t.duration_ms)),
                    });
                    let _ = controls.set_playback(MediaPlayback::Playing {
                        progress: Some(souvlaki::MediaPosition(Duration::from_millis(pos_ms))),
                    });
                }
                (Some(t), PlaybackStatus::Paused) => {
                    let _ = controls.set_metadata(MediaMetadata {
                        title: Some(&t.title),
                        artist: Some(&t.artist),
                        album: Some("SoundCloud"),
                        cover_url: t.artwork_url.as_deref(),
                        duration: Some(Duration::from_millis(t.duration_ms)),
                    });
                    let _ = controls.set_playback(MediaPlayback::Paused {
                        progress: Some(souvlaki::MediaPosition(Duration::from_millis(pos_ms))),
                    });
                }
                _ => {
                    let _ = controls.set_playback(MediaPlayback::Stopped);
                }
            }
        }

        // 2. Update Discord Rich Presence
        if self.discord_enabled {
            if self.discord.is_none() {
                self.discord = init_discord();
            }
            if let Some(ref mut client) = self.discord {
                match (track, status) {
                    (Some(t), PlaybackStatus::Playing) => {
                        let now_secs = SystemTime::now()
                            .duration_since(UNIX_EPOCH)
                            .map(|d| d.as_secs() as i64)
                            .unwrap_or(0);
                        let rem_secs = t.duration_ms.saturating_sub(pos_ms) / 1000;
                        let state_str = format!("by {}", t.artist);
                        let mut act = activity::Activity::new()
                            .details(&t.title)
                            .state(&state_str)
                            .timestamps(
                                activity::Timestamps::new()
                                    .start(now_secs - (pos_ms / 1000) as i64)
                                    .end(now_secs + rem_secs as i64),
                            );
                        if let Some(ref art) = t.artwork_url {
                            act = act.assets(
                                activity::Assets::new()
                                    .large_image(art)
                                    .large_text("cloudplay • SoundCloud"),
                            );
                        }
                        if client.set_activity(act).is_err() {
                            self.discord = None;
                        }
                    }
                    (Some(t), PlaybackStatus::Paused) => {
                        let state_str = format!("by {} (Paused)", t.artist);
                        let act = activity::Activity::new()
                            .details(&t.title)
                            .state(&state_str);
                        if client.set_activity(act).is_err() {
                            self.discord = None;
                        }
                    }
                    _ => {
                        let _ = client.clear_activity();
                    }
                }
            }
        }
    }
}

fn init_media_controls(
    hwnd_raw: Option<*mut std::ffi::c_void>,
    tx: mpsc::UnboundedSender<MediaCommand>,
) -> Option<MediaControls> {
    #[cfg(target_os = "windows")]
    let hwnd = {
        let h = hwnd_raw?;
        if h.is_null() {
            return None;
        }
        Some(h)
    };

    #[cfg(not(target_os = "windows"))]
    let hwnd = {
        let _ = hwnd_raw;
        None
    };

    let config = PlatformConfig {
        dbus_name: "cloudplay",
        display_name: "cloudplay",
        hwnd,
    };

    let mut controls = MediaControls::new(config).ok()?;
    let _ = controls.attach(move |event: MediaControlEvent| {
        let cmd = match event {
            MediaControlEvent::Toggle => Some(MediaCommand::Toggle),
            MediaControlEvent::Play => Some(MediaCommand::Play),
            MediaControlEvent::Pause => Some(MediaCommand::Pause),
            MediaControlEvent::Next => Some(MediaCommand::Next),
            MediaControlEvent::Previous => Some(MediaCommand::Previous),
            MediaControlEvent::Stop => Some(MediaCommand::Stop),
            _ => None,
        };
        if let Some(c) = cmd {
            let _ = tx.send(c);
        }
    });
    Some(controls)
}

fn init_discord() -> Option<DiscordIpcClient> {
    let mut client = DiscordIpcClient::new(DISCORD_APP_ID).ok()?;
    client.connect().ok()?;
    Some(client)
}
