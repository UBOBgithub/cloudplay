use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Transcoding {
    pub url: String,
    pub protocol: String,
    pub mime_type: String,
    pub snipped: bool,
    pub duration_ms: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Track {
    pub id: u64,
    pub title: String,
    pub artist: String,
    pub artist_id: u64,
    pub duration_ms: u64,
    pub full_duration_ms: u64,
    pub artwork_url: Option<String>,
    pub waveform_url: Option<String>,
    pub permalink_url: String,
    pub is_go_plus: bool,
    pub playback_count: u64,
    pub likes_count: u64,
    #[serde(default)]
    pub track_authorization: Option<String>,
    #[serde(default)]
    pub transcodings: Vec<Transcoding>,
    /// Local file path if this track is loaded from PC Downloads folder.
    #[serde(default)]
    pub local_path: Option<String>,
}

impl Track {
    pub fn display_duration(&self) -> String {
        format_ms(self.duration_ms)
    }

    #[allow(dead_code)]
    pub fn thumbnail_url(&self) -> Option<String> {
        self.artwork_url
            .as_ref()
            .map(|u| u.replace("-large.", "-t200x200."))
    }

    /// Pick the best pure-Rust decodable transcoding.
    /// Priority: progressive MP3 > HLS AAC (fMP4, sample-accurate & HQ) > HLS MP3 > any non-mpegurl.
    pub fn best_transcoding(&self) -> Option<&Transcoding> {
        let is_mp3 = |t: &&Transcoding| {
            t.mime_type.contains("audio/mpeg") && !t.mime_type.contains("mpegurl")
        };
        let is_mp4 = |t: &&Transcoding| t.mime_type.contains("audio/mp4");
        let is_supported = |t: &&Transcoding| {
            !t.mime_type.contains("mpegurl") && !t.mime_type.contains("opus")
        };

        self.transcodings
            .iter()
            .find(|t| t.protocol == "progressive" && is_mp3(t))
            .or_else(|| {
                self.transcodings
                    .iter()
                    .find(|t| t.protocol == "hls" && is_mp4(t))
            })
            .or_else(|| {
                self.transcodings
                    .iter()
                    .find(|t| t.protocol == "hls" && is_mp3(t))
            })
            .or_else(|| self.transcodings.iter().find(is_supported))
            .or_else(|| {
                self.transcodings
                    .iter()
                    .find(|t| !t.mime_type.contains("opus"))
            })
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Playlist {
    pub id: String,
    pub title: String,
    pub author: String,
    pub track_count: usize,
    pub artwork_url: Option<String>,
    pub permalink_url: Option<String>,
    pub is_local: bool,
    #[serde(default)]
    pub tracks: Vec<Track>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Artist {
    pub id: u64,
    pub username: String,
    pub full_name: String,
    pub followers_count: u64,
    pub track_count: u64,
    pub avatar_url: Option<String>,
    pub permalink_url: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum RepeatMode {
    Off,
    All,
    One,
}

impl RepeatMode {
    pub fn cycle(self) -> Self {
        match self {
            RepeatMode::Off => RepeatMode::All,
            RepeatMode::All => RepeatMode::One,
            RepeatMode::One => RepeatMode::Off,
        }
    }

    #[allow(dead_code)]
    pub fn label(self) -> &'static str {
        match self {
            RepeatMode::Off => "Off",
            RepeatMode::All => "All",
            RepeatMode::One => "One",
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum PlaybackStatus {
    Stopped,
    Loading,
    Playing,
    Paused,
}

pub fn format_ms(ms: u64) -> String {
    let total_secs = ms / 1000;
    let mins = total_secs / 60;
    let secs = total_secs % 60;
    if mins >= 60 {
        let hrs = mins / 60;
        let rem_mins = mins % 60;
        format!("{}:{:02}:{:02}", hrs, rem_mins, secs)
    } else {
        format!("{:02}:{:02}", mins, secs)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_format_ms() {
        assert_eq!(format_ms(0), "00:00");
        assert_eq!(format_ms(65_000), "01:05");
        assert_eq!(format_ms(3_661_000), "1:01:01");
    }

    #[test]
    fn test_best_transcoding_priority() {
        let track = Track {
            id: 1,
            title: "T".into(),
            artist: "A".into(),
            artist_id: 1,
            duration_ms: 100_000,
            full_duration_ms: 100_000,
            artwork_url: None,
            waveform_url: None,
            permalink_url: String::new(),
            is_go_plus: false,
            playback_count: 0,
            likes_count: 0,
            track_authorization: None,
            transcodings: vec![
                Transcoding {
                    url: "hls-opus".into(),
                    protocol: "hls".into(),
                    mime_type: "audio/ogg; codecs=\"opus\"".into(),
                    snipped: false,
                    duration_ms: 100_000,
                },
                Transcoding {
                    url: "hls-mp3".into(),
                    protocol: "hls".into(),
                    mime_type: "audio/mpeg".into(),
                    snipped: false,
                    duration_ms: 100_000,
                },
                Transcoding {
                    url: "prog-mp3".into(),
                    protocol: "progressive".into(),
                    mime_type: "audio/mpeg".into(),
                    snipped: false,
                    duration_ms: 100_000,
                },
            ],
            local_path: None,
        };
        assert_eq!(track.best_transcoding().unwrap().url, "prog-mp3");
    }
}
