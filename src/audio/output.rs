use anyhow::{anyhow, Result};
use cpal::traits::{DeviceTrait, HostTrait, StreamTrait};
use cpal::{SampleFormat, Stream, StreamConfig};
use ringbuf::traits::{Consumer, Observer, Split};
use ringbuf::{HeapCons, HeapProd, HeapRb};
use std::sync::atomic::{AtomicBool, AtomicU32, AtomicU64, Ordering};
use std::sync::Arc;

use crate::audio::dsp::{AudioDsp, DspShared};

pub struct AudioOutput {
    _keepalive_tx: std::sync::mpsc::Sender<()>,
    pub sample_rate: u32,
    pub channels: u16,
    pub volume: Arc<AtomicU32>,
    pub paused: Arc<AtomicBool>,
    pub samples_played: Arc<AtomicU64>,
    pub clear_flag: Arc<AtomicBool>,
    pub dsp: DspShared,
}

/// Lists available OS audio output device names (empty on Android).
pub fn list_output_devices() -> Vec<String> {
    #[cfg(target_os = "android")]
    {
        Vec::new()
    }
    #[cfg(not(target_os = "android"))]
    {
        let host = cpal::default_host();
        let mut names = Vec::new();
        if let Ok(devs) = host.output_devices() {
            for dev in devs {
                if let Ok(name) = dev.name() {
                    let trimmed = name.trim().to_string();
                    if !trimmed.is_empty() && !names.contains(&trimmed) {
                        names.push(trimmed);
                    }
                }
            }
        }
        names
    }
}

impl AudioOutput {
    /// Opens the requested (or default OS) audio output device on a dedicated keeper thread so `AudioOutput` is `Send + Sync`.
    pub fn open(
        initial_volume: f32,
        dsp: DspShared,
        device_name: Option<&str>,
    ) -> Result<(Self, HeapProd<f32>)> {
        let volume = Arc::new(AtomicU32::new(initial_volume.clamp(0.0, 1.0).to_bits()));
        let paused = Arc::new(AtomicBool::new(false));
        let samples_played = Arc::new(AtomicU64::new(0));
        let clear_flag = Arc::new(AtomicBool::new(false));
        let wanted_name = device_name
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty());

        let (init_tx, init_rx) = std::sync::mpsc::channel::<Result<(u32, u16, HeapProd<f32>)>>();
        let (keepalive_tx, keepalive_rx) = std::sync::mpsc::channel::<()>();

        let vol_c = volume.clone();
        let pause_c = paused.clone();
        let played_c = samples_played.clone();
        let clear_c = clear_flag.clone();
        let dsp_c = dsp.clone();

        std::thread::spawn(move || {
            let setup = (|| -> Result<(Stream, u32, u16, HeapProd<f32>)> {
                let host = cpal::default_host();
                #[cfg(not(target_os = "android"))]
                let device = wanted_name
                    .as_deref()
                    .and_then(|target| {
                        host.output_devices().ok().and_then(|mut devs| {
                            devs.find(|d| d.name().ok().as_deref().map(str::trim) == Some(target))
                        })
                    })
                    .or_else(|| host.default_output_device())
                    .ok_or_else(|| anyhow!("No audio output device found"))?;
                #[cfg(target_os = "android")]
                let device = {
                    let _ = wanted_name;
                    host.default_output_device()
                        .ok_or_else(|| anyhow!("No audio output device found"))?
                };

                #[cfg(not(target_os = "android"))]
                let (stream, sample_rate, channels, prod) = {
                    let supported = device.default_output_config()?;
                    let sample_rate = supported.sample_rate().0;
                    let channels = supported.channels();
                    let sample_format = supported.sample_format();
                    let config: StreamConfig = supported.into();

                    // 4 seconds of PCM ring buffer (~1.5 MB at 48kHz stereo) prevents network/CPU dropouts
                    let capacity = (sample_rate as usize) * (channels as usize) * 4;
                    let rb = HeapRb::<f32>::new(capacity);
                    let (prod, cons) = rb.split();

                    let err_fn = |err| {
                        let _ = err;
                    };
                    let audio_dsp = AudioDsp::new(sample_rate, channels, dsp_c);

                    let stream = match sample_format {
                        SampleFormat::F32 => build_stream_f32(
                            &device, &config, cons, vol_c, pause_c, played_c, clear_c, audio_dsp, err_fn,
                        )?,
                        SampleFormat::I16 => build_stream_i16(
                            &device, &config, cons, vol_c, pause_c, played_c, clear_c, audio_dsp, err_fn,
                        )?,
                        SampleFormat::U16 => build_stream_u16(
                            &device, &config, cons, vol_c, pause_c, played_c, clear_c, audio_dsp, err_fn,
                        )?,
                        other => return Err(anyhow!("Unsupported audio sample format: {:?}", other)),
                    };
                    stream.play()?;
                    (stream, sample_rate, channels, prod)
                };

                // On Android, cpal::Device::default_output_config() calls ndk_context::android_context()
                // which panics under Tauri. Try explicit Oboe configs in order of compatibility.
                #[cfg(target_os = "android")]
                let (stream, sample_rate, channels, prod) = {
                    let attempts = [
                        (48_000u32, SampleFormat::F32),
                        (48_000u32, SampleFormat::I16),
                        (44_100u32, SampleFormat::I16),
                        (44_100u32, SampleFormat::F32),
                    ];
                    let mut last_err = anyhow!("No supported Android audio config");
                    let mut opened = None;
                    for (sr, fmt) in attempts {
                        let ch = 2u16;
                        let config = StreamConfig {
                            channels: ch,
                            sample_rate: cpal::SampleRate(sr),
                            buffer_size: cpal::BufferSize::Default,
                        };
                        let capacity = (sr as usize) * (ch as usize) * 4;
                        let rb = HeapRb::<f32>::new(capacity);
                        let (prod, cons) = rb.split();
                        let audio_dsp = AudioDsp::new(sr, ch, dsp_c.clone());
                        let err_fn = |err| {
                            let _ = err;
                        };
                        let res = match fmt {
                            SampleFormat::F32 => build_stream_f32(
                                &device, &config, cons, vol_c.clone(), pause_c.clone(),
                                played_c.clone(), clear_c.clone(), audio_dsp, err_fn,
                            ),
                            SampleFormat::I16 => build_stream_i16(
                                &device, &config, cons, vol_c.clone(), pause_c.clone(),
                                played_c.clone(), clear_c.clone(), audio_dsp, err_fn,
                            ),
                            _ => Err(anyhow!("Unsupported")),
                        };
                        match res {
                            Ok(s) => match s.play() {
                                Ok(()) => {
                                    opened = Some((s, sr, ch, prod));
                                    break;
                                }
                                Err(e) => last_err = anyhow!("Oboe play failed: {}", e),
                            },
                            Err(e) => last_err = e,
                        }
                    }
                    opened.ok_or(last_err)?
                };
                Ok((stream, sample_rate, channels, prod))
            })();

            match setup {
                Ok((_stream, sr, ch, prod)) => {
                    let _ = init_tx.send(Ok((sr, ch, prod)));
                    // Keep cpal::Stream alive until AudioOutput is dropped
                    let _ = keepalive_rx.recv();
                }
                Err(e) => {
                    let _ = init_tx.send(Err(e));
                }
            }
        });

        let (sample_rate, channels, prod) = init_rx
            .recv()
            .map_err(|_| anyhow!("Audio thread failed to initialize"))??;

        Ok((
            Self {
                _keepalive_tx: keepalive_tx,
                sample_rate,
                channels,
                volume,
                paused,
                samples_played,
                clear_flag,
                dsp,
            },
            prod,
        ))
    }

    pub fn set_volume(&self, v: f32) {
        self.volume
            .store(v.clamp(0.0, 1.0).to_bits(), Ordering::Relaxed);
    }

    pub fn set_paused(&self, p: bool) {
        self.paused.store(p, Ordering::Relaxed);
        if p {
            self.dsp.clear_spectrum();
        }
    }

    pub fn request_clear(&self) {
        self.clear_flag.store(true, Ordering::Release);
    }
}

#[allow(clippy::too_many_arguments)]
fn build_stream_f32(
    device: &cpal::Device,
    config: &StreamConfig,
    mut cons: HeapCons<f32>,
    volume: Arc<AtomicU32>,
    paused: Arc<AtomicBool>,
    samples_played: Arc<AtomicU64>,
    clear_flag: Arc<AtomicBool>,
    mut dsp: AudioDsp,
    err_fn: impl FnMut(cpal::StreamError) + Send + 'static,
) -> Result<Stream> {
    let ch_count = config.channels.max(1) as usize;
    let stream = device.build_output_stream(
        config,
        move |data: &mut [f32], _| {
            if clear_flag.swap(false, Ordering::Acquire) {
                while cons.try_pop().is_some() {}
            }
            if paused.load(Ordering::Relaxed) {
                data.fill(0.0);
                return;
            }
            let vol = f32::from_bits(volume.load(Ordering::Relaxed));
            let mut played = 0u64;
            for frame in data.chunks_mut(ch_count) {
                if cons.occupied_len() >= ch_count {
                    for (c, sample) in frame.iter_mut().enumerate() {
                        if let Some(s) = cons.try_pop() {
                            let processed = dsp.process_sample(c, s);
                            *sample = (processed * vol).clamp(-1.0, 1.0);
                            played += 1;
                        } else {
                            *sample = 0.0;
                        }
                    }
                } else {
                    frame.fill(0.0);
                }
            }
            if played > 0 {
                samples_played.fetch_add(played, Ordering::Relaxed);
            }
        },
        err_fn,
        None,
    )?;
    Ok(stream)
}

#[allow(clippy::too_many_arguments)]
fn build_stream_i16(
    device: &cpal::Device,
    config: &StreamConfig,
    mut cons: HeapCons<f32>,
    volume: Arc<AtomicU32>,
    paused: Arc<AtomicBool>,
    samples_played: Arc<AtomicU64>,
    clear_flag: Arc<AtomicBool>,
    mut dsp: AudioDsp,
    err_fn: impl FnMut(cpal::StreamError) + Send + 'static,
) -> Result<Stream> {
    let ch_count = config.channels.max(1) as usize;
    let stream = device.build_output_stream(
        config,
        move |data: &mut [i16], _| {
            if clear_flag.swap(false, Ordering::Acquire) {
                while cons.try_pop().is_some() {}
            }
            if paused.load(Ordering::Relaxed) {
                data.fill(0);
                return;
            }
            let vol = f32::from_bits(volume.load(Ordering::Relaxed));
            let mut played = 0u64;
            for frame in data.chunks_mut(ch_count) {
                if cons.occupied_len() >= ch_count {
                    for (c, sample) in frame.iter_mut().enumerate() {
                        if let Some(s) = cons.try_pop() {
                            let processed = dsp.process_sample(c, s);
                            let v = (processed * vol).clamp(-1.0, 1.0);
                            *sample = (v * i16::MAX as f32) as i16;
                            played += 1;
                        } else {
                            *sample = 0;
                        }
                    }
                } else {
                    frame.fill(0);
                }
            }
            if played > 0 {
                samples_played.fetch_add(played, Ordering::Relaxed);
            }
        },
        err_fn,
        None,
    )?;
    Ok(stream)
}

#[allow(clippy::too_many_arguments)]
fn build_stream_u16(
    device: &cpal::Device,
    config: &StreamConfig,
    mut cons: HeapCons<f32>,
    volume: Arc<AtomicU32>,
    paused: Arc<AtomicBool>,
    samples_played: Arc<AtomicU64>,
    clear_flag: Arc<AtomicBool>,
    mut dsp: AudioDsp,
    err_fn: impl FnMut(cpal::StreamError) + Send + 'static,
) -> Result<Stream> {
    let ch_count = config.channels.max(1) as usize;
    let stream = device.build_output_stream(
        config,
        move |data: &mut [u16], _| {
            if clear_flag.swap(false, Ordering::Acquire) {
                while cons.try_pop().is_some() {}
            }
            if paused.load(Ordering::Relaxed) {
                data.fill(u16::MAX / 2);
                return;
            }
            let vol = f32::from_bits(volume.load(Ordering::Relaxed));
            let mut played = 0u64;
            for frame in data.chunks_mut(ch_count) {
                if cons.occupied_len() >= ch_count {
                    for (c, sample) in frame.iter_mut().enumerate() {
                        if let Some(s) = cons.try_pop() {
                            let processed = dsp.process_sample(c, s);
                            let v = ((processed * vol).clamp(-1.0, 1.0) * 0.5 + 0.5)
                                * u16::MAX as f32;
                            *sample = v as u16;
                            played += 1;
                        } else {
                            *sample = u16::MAX / 2;
                        }
                    }
                } else {
                    frame.fill(u16::MAX / 2);
                }
            }
            if played > 0 {
                samples_played.fetch_add(played, Ordering::Relaxed);
            }
        },
        err_fn,
        None,
    )?;
    Ok(stream)
}
