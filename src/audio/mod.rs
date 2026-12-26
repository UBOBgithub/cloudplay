pub mod decoder;
pub mod dsp;
pub mod output;

use anyhow::{anyhow, Result};
use ringbuf::traits::Observer;
use ringbuf::HeapProd;
use std::fs::File;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, AtomicI64, AtomicU64, Ordering};
use std::sync::Arc;
use tokio::sync::mpsc;

use crate::audio::decoder::{
    decode_media_source, download_urls_to_file, fetch_hls_playlist, DecodeContext, DecodeOutcome,
    StreamShared, StreamingDiskSource,
};
use crate::audio::dsp::{DspShared, EqPreset, SPECTRUM_BANDS};
use crate::audio::output::AudioOutput;
use crate::models::{PlaybackStatus, Track};
use crate::soundcloud::SoundCloudClient;
use crate::storage::cache::AudioCache;

#[derive(Debug, Clone)]
pub enum AudioEvent {
    StatusChanged(PlaybackStatus),
    TrackEnded,
    Error(String),
}

pub struct AudioEngine {
    output: std::sync::RwLock<AudioOutput>,
    dsp: DspShared,
    prod: Arc<std::sync::Mutex<Option<HeapProd<f32>>>>,
    device_gen: Arc<AtomicU64>,
    stop_flag: Arc<AtomicBool>,
    seek_request_ms: Arc<AtomicI64>,
    base_position_ms: Arc<AtomicU64>,
    active_download: Arc<std::sync::Mutex<Option<Arc<StreamShared>>>>,
    prebuffering_id: Arc<std::sync::Mutex<Option<u64>>>,
    event_tx: mpsc::UnboundedSender<AudioEvent>,
    temp_dir: PathBuf,
}

impl AudioEngine {
    pub fn new(
        initial_volume: f32,
        eq_preset: EqPreset,
        normalize: bool,
        initial_device: Option<&str>,
        temp_dir: PathBuf,
        event_tx: mpsc::UnboundedSender<AudioEvent>,
    ) -> Result<Self> {
        let dsp = DspShared::new(eq_preset, normalize);
        let (output, prod) = AudioOutput::open(
            initial_volume,
            dsp.clone(),
            initial_device,
            Some(event_tx.clone()),
        )?;
        Ok(Self {
            output: std::sync::RwLock::new(output),
            dsp,
            prod: Arc::new(std::sync::Mutex::new(Some(prod))),
            device_gen: Arc::new(AtomicU64::new(0)),
            stop_flag: Arc::new(AtomicBool::new(false)),
            seek_request_ms: Arc::new(AtomicI64::new(-1)),
            base_position_ms: Arc::new(AtomicU64::new(0)),
            active_download: Arc::new(std::sync::Mutex::new(None)),
            prebuffering_id: Arc::new(std::sync::Mutex::new(None)),
            event_tx,
            temp_dir,
        })
    }

    pub fn switch_output_device(&self, device_name: Option<&str>, volume: f32) -> Result<()> {
        self.stop();
        // Bump generation so any late-exiting decoder thread drops its stale producer instead of
        // overwriting the newly opened device's ring buffer producer.
        self.device_gen.fetch_add(1, Ordering::AcqRel);
        // Wait briefly for any active decoder thread to return the old ringbuf producer
        let mut old_prod = None;
        for _ in 0..80 {
            if let Some(p) = self.prod.lock().unwrap().take() {
                old_prod = Some(p);
                break;
            }
            std::thread::sleep(std::time::Duration::from_millis(10));
        }
        let (new_output, new_prod) = AudioOutput::open(
            volume,
            self.dsp.clone(),
            device_name,
            Some(self.event_tx.clone()),
        )?;
        {
            let mut out_guard = self.output.write().unwrap();
            *out_guard = new_output;
        }
        drop(old_prod);
        *self.prod.lock().unwrap() = Some(new_prod);
        Ok(())
    }

    pub fn set_volume(&self, vol: f32) {
        self.output.read().unwrap().set_volume(vol);
    }

    pub fn set_eq_preset(&self, preset: EqPreset) {
        self.dsp.set_preset(preset);
    }

    pub fn set_normalize(&self, enabled: bool) {
        self.dsp.set_normalize(enabled);
    }

    pub fn set_spectrum_enabled(&self, enabled: bool) {
        self.dsp.set_spectrum_enabled(enabled);
    }

    pub fn snapshot_spectrum(&self) -> [u8; SPECTRUM_BANDS] {
        self.dsp.snapshot_spectrum()
    }

    pub fn pause(&self) {
        self.output.read().unwrap().set_paused(true);
        let _ = self
            .event_tx
            .send(AudioEvent::StatusChanged(PlaybackStatus::Paused));
    }

    pub fn resume(&self) {
        self.output.read().unwrap().set_paused(false);
        let _ = self
            .event_tx
            .send(AudioEvent::StatusChanged(PlaybackStatus::Playing));
    }

    pub fn seek_ms(&self, target_ms: u64) {
        self.seek_request_ms
            .store(target_ms as i64, Ordering::Release);
    }

    pub fn current_position_ms(&self) -> u64 {
        let base = self.base_position_ms.load(Ordering::Relaxed);
        let out = self.output.read().unwrap();
        let samples = out.samples_played.load(Ordering::Relaxed);
        let frames = samples / (out.channels.max(1) as u64);
        let delta_ms = (frames * 1000) / (out.sample_rate.max(1) as u64);
        base + delta_ms
    }

    pub fn stop(&self) {
        self.stop_flag.store(true, Ordering::Release);
        if let Some(dl) = self.active_download.lock().unwrap().take() {
            dl.cancel();
        }
        let out = self.output.read().unwrap();
        out.request_clear();
        out.set_paused(false);
        self.dsp.clear_spectrum();
    }

    /// Pre-buffers the next track in the background into AudioCache so transitions are instant.
    pub fn prebuffer_track(
        &self,
        track: Track,
        client: SoundCloudClient,
        cache: AudioCache,
        rt_handle: tokio::runtime::Handle,
    ) {
        if !cache.is_enabled() || cache.get(track.id).is_some() {
            return;
        }
        {
            let mut guard = self.prebuffering_id.lock().unwrap();
            if *guard == Some(track.id) {
                return;
            }
            *guard = Some(track.id);
        }

        let temp_dir = self.temp_dir.clone();
        let prebuf_id = self.prebuffering_id.clone();

        rt_handle.spawn(async move {
            let _ = async {
                let track_full = if track.best_transcoding().is_some()
                    && track.track_authorization.is_some()
                {
                    track.clone()
                } else {
                    client.get_track(track.id).await?
                };
                let tr = track_full
                    .best_transcoding()
                    .ok_or_else(|| anyhow!("No transcoding"))?;
                let is_hls = tr.protocol == "hls";
                let ext = if tr.mime_type.contains("mp4") {
                    "m4a"
                } else if tr.mime_type.contains("ogg") {
                    "ogg"
                } else {
                    "mp3"
                };
                let stream_url = client
                    .resolve_stream_url(&tr.url, track_full.track_authorization.as_deref())
                    .await?;
                let urls = if is_hls {
                    fetch_hls_playlist(&client.http, &stream_url)
                        .await?
                        .urls_from(0)
                } else {
                    vec![stream_url]
                };
                let part_path = temp_dir.join(format!("prebuf_{}.part", track.id));
                let dest = cache.target_path(track.id, ext);
                let shared = StreamShared::new();
                download_urls_to_file(client.http.clone(), urls, part_path.clone(), Some(dest), shared).await;
                let _ = std::fs::remove_file(&part_path);
                let _ = cache.evict_if_needed();
                Ok::<(), anyhow::Error>(())
            }
            .await;

            let mut guard = prebuf_id.lock().unwrap();
            if *guard == Some(track.id) {
                *guard = None;
            }
        });
    }

    /// Starts playing a track asynchronously (from disk cache or live SoundCloud stream).
    /// Supports instant segment-level seeking on HLS streams!
    pub fn play_track(
        &self,
        track: Track,
        client: SoundCloudClient,
        cache: AudioCache,
        rt_handle: tokio::runtime::Handle,
    ) {
        self.stop();

        let prod_holder = self.prod.clone();
        let dev_gen_holder = self.device_gen.clone();
        let my_dev_gen = self.device_gen.load(Ordering::Acquire);
        self.stop_flag.store(true, Ordering::Release);
        let engine_stop = self.stop_flag.clone();
        let seek_req = self.seek_request_ms.clone();
        let base_pos = self.base_position_ms.clone();
        let (samples_played, clear_flag, paused_flag, dst_rate, dst_ch) = {
            let out = self.output.read().unwrap();
            (
                out.samples_played.clone(),
                out.clear_flag.clone(),
                out.paused.clone(),
                out.sample_rate,
                out.channels,
            )
        };
        let event_tx = self.event_tx.clone();
        let active_dl = self.active_download.clone();
        let temp_dir = self.temp_dir.clone();

        let _ = event_tx.send(AudioEvent::StatusChanged(PlaybackStatus::Loading));

        std::thread::spawn(move || {
            let mut prod = None;
            for _ in 0..100 {
                if let Some(p) = prod_holder.lock().unwrap().take() {
                    prod = Some(p);
                    break;
                }
                std::thread::sleep(std::time::Duration::from_millis(10));
            }
            let Some(mut prod) = prod else {
                let _ = event_tx.send(AudioEvent::Error(
                    "Audio engine busy; please try again".into(),
                ));
                return;
            };

            engine_stop.store(false, Ordering::Release);
            seek_req.store(-1, Ordering::Release);
            paused_flag.store(false, Ordering::Relaxed);
            // Only clear ringbuf if stale samples remain, and wait briefly for audio callback to ack
            if !prod.is_empty() {
                clear_flag.store(true, Ordering::Release);
                for _ in 0..10 {
                    if !clear_flag.load(Ordering::Acquire) {
                        break;
                    }
                    std::thread::sleep(std::time::Duration::from_millis(5));
                }
            } else {
                clear_flag.store(false, Ordering::Release);
            }
            seek_req.store(-1, Ordering::Release);
            base_pos.store(0, Ordering::Relaxed);
            samples_played.store(0, Ordering::Relaxed);

            let result = (|| -> Result<bool> {
                // 0. Check PC Downloads folder (Music\cloudplay) first — 0 network, instant offline playback!
                let local_file = track
                    .local_path
                    .as_ref()
                    .map(PathBuf::from)
                    .filter(|p| p.exists())
                    .or_else(|| crate::storage::find_downloaded_track(&track.artist, &track.title));

                if let Some(local_path) = local_file {
                    let ext = local_path
                        .extension()
                        .and_then(|e| e.to_str())
                        .unwrap_or("m4a")
                        .to_string();
                    let file = File::open(&local_path)?;
                    let _ = event_tx.send(AudioEvent::StatusChanged(PlaybackStatus::Playing));
                    let ctx = DecodeContext {
                        dst_sample_rate: dst_rate,
                        dst_channels: dst_ch,
                        stop_flag: engine_stop.clone(),
                        seek_request_ms: seek_req.clone(),
                        base_position_ms: base_pos.clone(),
                        samples_played: samples_played.clone(),
                        clear_flag: clear_flag.clone(),
                        initial_pos_ms: 0,
                        is_hls_stream: false,
                    };
                    let outcome = decode_media_source(Box::new(file), &ext, &mut prod, &ctx)?;
                    return Ok(outcome == DecodeOutcome::Finished);
                }

                // 1. Check disk cache next (instant playback + full random seeking)
                if let Some(cached_path) = cache.get(track.id) {
                    let ext = cached_path
                        .extension()
                        .and_then(|e| e.to_str())
                        .unwrap_or("mp3")
                        .to_string();
                    let file = File::open(&cached_path)?;
                    let _ = event_tx.send(AudioEvent::StatusChanged(PlaybackStatus::Playing));
                    let ctx = DecodeContext {
                        dst_sample_rate: dst_rate,
                        dst_channels: dst_ch,
                        stop_flag: engine_stop.clone(),
                        seek_request_ms: seek_req.clone(),
                        base_position_ms: base_pos.clone(),
                        samples_played: samples_played.clone(),
                        clear_flag: clear_flag.clone(),
                        initial_pos_ms: 0,
                        is_hls_stream: false,
                    };
                    let outcome = decode_media_source(Box::new(file), &ext, &mut prod, &ctx)?;
                    return Ok(outcome == DecodeOutcome::Finished);
                }

                // 2. Resolve transcoding URL from SoundCloud
                let track_with_media = if track.best_transcoding().is_some()
                    && track.track_authorization.is_some()
                {
                    track.clone()
                } else {
                    rt_handle.block_on(client.get_track(track.id))?
                };

                let transcoding = track_with_media
                    .best_transcoding()
                    .ok_or_else(|| anyhow!("No playable audio stream available for this track"))?;

                let is_hls = transcoding.protocol == "hls";
                let ext = if transcoding.mime_type.contains("mp4") {
                    "m4a"
                } else if transcoding.mime_type.contains("ogg") {
                    "ogg"
                } else {
                    "mp3"
                };

                let stream_url = rt_handle.block_on(client.resolve_stream_url(
                    &transcoding.url,
                    track_with_media.track_authorization.as_deref(),
                ))?;
                if engine_stop.load(Ordering::Relaxed) {
                    return Ok(false);
                }

                let hls_playlist = if is_hls {
                    Some(rt_handle.block_on(fetch_hls_playlist(&client.http, &stream_url))?)
                } else {
                    None
                };

                let mut start_seg: usize = 0;
                let mut start_pos_ms: u64 = 0;
                let mut seek_gen: u32 = 0;

                loop {
                    let urls = if let Some(ref pl) = hls_playlist {
                        pl.urls_from(start_seg)
                    } else {
                        vec![stream_url.clone()]
                    };

                    let part_path = temp_dir.join(format!("stream_{}_{}.part", track.id, seek_gen));
                    let _ = File::create(&part_path)?;
                    let read_file = File::open(&part_path)?;

                    let shared = StreamShared::new();
                    *active_dl.lock().unwrap() = Some(shared.clone());

                    // Only save to disk cache when playing full track from segment 0
                    let final_cache = if cache.is_enabled() && start_seg == 0 {
                        Some(cache.target_path(track.id, ext))
                    } else {
                        None
                    };
                    let http = client.http.clone();
                    let dl_part = part_path.clone();
                    let dl_shared = shared.clone();
                    let dl_cache = cache.clone();

                    rt_handle.spawn(async move {
                        let cleanup_part = dl_part.clone();
                        download_urls_to_file(http, urls, dl_part, final_cache, dl_shared).await;
                        let _ = std::fs::remove_file(&cleanup_part);
                        let _ = dl_cache.evict_if_needed();
                    });

                    let source = StreamingDiskSource::new(read_file, shared.clone());
                    let _ = event_tx.send(AudioEvent::StatusChanged(PlaybackStatus::Playing));

                    let ctx = DecodeContext {
                        dst_sample_rate: dst_rate,
                        dst_channels: dst_ch,
                        stop_flag: engine_stop.clone(),
                        seek_request_ms: seek_req.clone(),
                        base_position_ms: base_pos.clone(),
                        samples_played: samples_played.clone(),
                        clear_flag: clear_flag.clone(),
                        initial_pos_ms: start_pos_ms,
                        is_hls_stream: hls_playlist.is_some(),
                    };

                    let outcome = decode_media_source(Box::new(source), ext, &mut prod, &ctx);
                    shared.cancel();
                    let _ = std::fs::remove_file(&part_path);

                    match outcome? {
                        DecodeOutcome::Finished => return Ok(true),
                        DecodeOutcome::Stopped => return Ok(false),
                        DecodeOutcome::SeekHls(target_ms) => {
                            if let Some(ref pl) = hls_playlist {
                                let (seg_idx, actual_ms) = pl.segment_for_ms(target_ms);
                                start_seg = seg_idx;
                                start_pos_ms = actual_ms;
                                seek_gen = seek_gen.wrapping_add(1);
                                let _ = event_tx
                                    .send(AudioEvent::StatusChanged(PlaybackStatus::Loading));
                                continue;
                            } else {
                                return Ok(false);
                            }
                        }
                    }
                }
            })();

            if dev_gen_holder.load(Ordering::Acquire) == my_dev_gen {
                *prod_holder.lock().unwrap() = Some(prod);
            } else {
                drop(prod);
            }

            match result {
                Ok(true) => {
                    let _ = event_tx.send(AudioEvent::TrackEnded);
                }
                Ok(false) => {}
                Err(e) => {
                    let _ = event_tx.send(AudioEvent::Error(e.to_string()));
                }
            }
        });
    }
}
