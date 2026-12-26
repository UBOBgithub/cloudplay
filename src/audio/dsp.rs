use std::f32::consts::PI;
use std::sync::atomic::{AtomicBool, AtomicU8, Ordering};
use std::sync::{Arc, Mutex};

use serde::{Deserialize, Serialize};

pub const SPECTRUM_BANDS: usize = 32;
const FFT_SIZE: usize = 1024;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum EqPreset {
    Flat,
    BassBoost,
    Club,
    Vocal,
    Treble,
    Soft,
}

impl EqPreset {
    pub const ALL: [EqPreset; 6] = [
        EqPreset::Flat,
        EqPreset::BassBoost,
        EqPreset::Club,
        EqPreset::Vocal,
        EqPreset::Treble,
        EqPreset::Soft,
    ];

    pub fn from_u8(v: u8) -> Self {
        Self::ALL.get(v as usize).copied().unwrap_or(EqPreset::Flat)
    }

    pub fn to_u8(self) -> u8 {
        match self {
            EqPreset::Flat => 0,
            EqPreset::BassBoost => 1,
            EqPreset::Club => 2,
            EqPreset::Vocal => 3,
            EqPreset::Treble => 4,
            EqPreset::Soft => 5,
        }
    }

    pub fn next(self) -> Self {
        Self::from_u8((self.to_u8() + 1) % Self::ALL.len() as u8)
    }

    pub fn label(self) -> &'static str {
        match self {
            EqPreset::Flat => "Flat",
            EqPreset::BassBoost => "Bass+",
            EqPreset::Club => "Club",
            EqPreset::Vocal => "Vocal",
            EqPreset::Treble => "Treble",
            EqPreset::Soft => "Soft",
        }
    }

    /// 5-band gains in dB at [60 Hz, 230 Hz, 910 Hz, 3.6 kHz, 14 kHz].
    pub fn gains_db(self) -> [f32; 5] {
        match self {
            EqPreset::Flat => [0.0, 0.0, 0.0, 0.0, 0.0],
            EqPreset::BassBoost => [6.5, 4.0, 0.0, -0.5, 0.5],
            EqPreset::Club => [5.0, 2.5, -1.0, 2.5, 3.5],
            EqPreset::Vocal => [-2.0, -1.0, 3.5, 4.0, 1.0],
            EqPreset::Treble => [-1.0, 0.0, 0.5, 3.5, 5.5],
            EqPreset::Soft => [2.0, 1.0, 0.0, -2.0, -3.5],
        }
    }
}

/// Shared DSP control + real-time FFT spectrum state (zero-alloc read from UI).
#[derive(Clone)]
pub struct DspShared {
    pub eq_preset: Arc<AtomicU8>,
    pub normalize: Arc<AtomicBool>,
    pub spectrum_enabled: Arc<AtomicBool>,
    pub spectrum_bars: Arc<Mutex<[u8; SPECTRUM_BANDS]>>,
}

impl DspShared {
    pub fn new(preset: EqPreset, normalize: bool) -> Self {
        Self {
            eq_preset: Arc::new(AtomicU8::new(preset.to_u8())),
            normalize: Arc::new(AtomicBool::new(normalize)),
            spectrum_enabled: Arc::new(AtomicBool::new(true)),
            spectrum_bars: Arc::new(Mutex::new([0u8; SPECTRUM_BANDS])),
        }
    }

    pub fn set_preset(&self, preset: EqPreset) {
        self.eq_preset.store(preset.to_u8(), Ordering::Relaxed);
    }

    pub fn set_normalize(&self, enabled: bool) {
        self.normalize.store(enabled, Ordering::Relaxed);
    }

    pub fn set_spectrum_enabled(&self, enabled: bool) {
        self.spectrum_enabled.store(enabled, Ordering::Relaxed);
        if !enabled {
            self.clear_spectrum();
        }
    }

    pub fn clear_spectrum(&self) {
        if let Ok(mut bars) = self.spectrum_bars.try_lock() {
            bars.fill(0);
        }
    }

    pub fn snapshot_spectrum(&self) -> [u8; SPECTRUM_BANDS] {
        self.spectrum_bars
            .try_lock()
            .map(|g| *g)
            .unwrap_or([0u8; SPECTRUM_BANDS])
    }
}

#[derive(Clone, Copy)]
struct Biquad {
    b0: f32,
    b1: f32,
    b2: f32,
    a1: f32,
    a2: f32,
    x1: f32,
    x2: f32,
    y1: f32,
    y2: f32,
}

impl Biquad {
    fn identity() -> Self {
        Self {
            b0: 1.0,
            b1: 0.0,
            b2: 0.0,
            a1: 0.0,
            a2: 0.0,
            x1: 0.0,
            x2: 0.0,
            y1: 0.0,
            y2: 0.0,
        }
    }

    fn peaking(sample_rate: f32, freq: f32, q: f32, gain_db: f32) -> Self {
        if gain_db.abs() < 0.05 || freq >= sample_rate * 0.48 {
            return Self::identity();
        }
        let a = 10.0_f32.powf(gain_db / 40.0);
        let w0 = 2.0 * PI * freq / sample_rate;
        let cos_w0 = w0.cos();
        let alpha = w0.sin() / (2.0 * q);

        let b0 = 1.0 + alpha * a;
        let b1 = -2.0 * cos_w0;
        let b2 = 1.0 - alpha * a;
        let a0 = 1.0 + alpha / a;
        let a1 = -2.0 * cos_w0;
        let a2 = 1.0 - alpha / a;

        Self {
            b0: b0 / a0,
            b1: b1 / a0,
            b2: b2 / a0,
            a1: a1 / a0,
            a2: a2 / a0,
            x1: 0.0,
            x2: 0.0,
            y1: 0.0,
            y2: 0.0,
        }
    }

    #[inline]
    fn process(&mut self, x: f32) -> f32 {
        let y = self.b0 * x + self.b1 * self.x1 + self.b2 * self.x2
            - self.a1 * self.y1
            - self.a2 * self.y2;
        self.x2 = self.x1;
        self.x1 = x;
        self.y2 = self.y1;
        self.y1 = y;
        y
    }
}

const EQ_FREQS: [f32; 5] = [60.0, 230.0, 910.0, 3600.0, 14000.0];

/// Transparent soft-knee peak limiter: 100% linear (untouched) up to 0.90,
/// smoothly rounds peaks between 0.90 and 1.0 without distorting normal audio.
#[inline]
fn soft_limit(x: f32) -> f32 {
    let a = x.abs();
    if a <= 0.90 {
        x
    } else {
        let excess = (a - 0.90) / 0.10;
        let limited = 0.90 + 0.10 * excess.tanh();
        x.signum() * limited.min(1.0)
    }
}

/// Per-stream real-time DSP processor (runs inside the cpal audio callback with zero allocations).
pub struct AudioDsp {
    sample_rate: f32,
    channels: usize,
    active_preset: u8,
    block_normalize: bool,
    block_spectrum: bool,
    filters: Vec<[Biquad; 5]>, // per channel
    rms_env: f32,
    rms_alpha: f32,
    hann: [f32; FFT_SIZE],
    twiddles: Vec<(f32, f32)>,
    bin_ranges: [(usize, usize); SPECTRUM_BANDS],
    fft_buf: [f32; FFT_SIZE],
    fft_pos: usize,
    smooth_bars: [f32; SPECTRUM_BANDS],
    shared: DspShared,
}

impl AudioDsp {
    pub fn new(sample_rate: u32, channels: u16, shared: DspShared) -> Self {
        let ch = (channels as usize).max(1);
        let sr = sample_rate.max(8000) as f32;
        let preset_id = shared.eq_preset.load(Ordering::Relaxed);
        // Slow ~3.5 second loudness follower (prevents pumping/breathing on beats)
        let rms_alpha = 1.0 / (sr * ch as f32 * 3.5);
        // Precompute Hann window & logarithmic band bin ranges once (zero cos/powf in audio thread)
        let mut hann = [0.0f32; FFT_SIZE];
        for i in 0..FFT_SIZE {
            hann[i] = 0.5 * (1.0 - (2.0 * PI * i as f32 / (FFT_SIZE - 1) as f32).cos());
        }
        let mut twiddles = Vec::with_capacity(12);
        let mut stage_len = 2usize;
        while stage_len <= FFT_SIZE {
            let ang = -2.0 * PI / stage_len as f32;
            twiddles.push((ang.cos(), ang.sin()));
            stage_len <<= 1;
        }
        let max_bin = FFT_SIZE / 2;
        let min_f = 45.0_f32;
        let max_f = (sr * 0.45).max(min_f + 100.0);
        let ratio = max_f / min_f;
        let mut bin_ranges = [(1usize, 2usize); SPECTRUM_BANDS];
        for b in 0..SPECTRUM_BANDS {
            let f0 = min_f * ratio.powf(b as f32 / SPECTRUM_BANDS as f32);
            let f1 = min_f * ratio.powf((b + 1) as f32 / SPECTRUM_BANDS as f32);
            let bin_start = ((f0 * FFT_SIZE as f32) / sr).floor() as usize;
            let bin_end = ((f1 * FFT_SIZE as f32) / sr).ceil() as usize;
            let bin_start = bin_start.clamp(1, max_bin - 1);
            let bin_end = bin_end.clamp(bin_start + 1, max_bin);
            bin_ranges[b] = (bin_start, bin_end);
        }
        let mut dsp = Self {
            sample_rate: sr,
            channels: ch,
            active_preset: 255,
            block_normalize: shared.normalize.load(Ordering::Relaxed),
            block_spectrum: shared.spectrum_enabled.load(Ordering::Relaxed),
            filters: vec![[Biquad::identity(); 5]; ch],
            rms_env: 0.04,
            rms_alpha,
            hann,
            twiddles,
            bin_ranges,
            fft_buf: [0.0; FFT_SIZE],
            fft_pos: 0,
            smooth_bars: [0.0; SPECTRUM_BANDS],
            shared,
        };
        dsp.rebuild_filters(preset_id);
        dsp
    }

    fn rebuild_filters(&mut self, preset_id: u8) {
        self.active_preset = preset_id;
        let gains = EqPreset::from_u8(preset_id).gains_db();
        for ch_filters in &mut self.filters {
            for (i, &freq) in EQ_FREQS.iter().enumerate() {
                let mut f = Biquad::peaking(self.sample_rate, freq, 1.1, gains[i]);
                // Preserve delay line to avoid clicks on preset change
                f.x1 = ch_filters[i].x1;
                f.x2 = ch_filters[i].x2;
                f.y1 = ch_filters[i].y1;
                f.y2 = ch_filters[i].y2;
                ch_filters[i] = f;
            }
        }
    }

    /// Refreshes cached atomic DSP flags once per audio callback block (zero per-sample atomics).
    #[inline]
    pub fn begin_block(&mut self) {
        let preset_id = self.shared.eq_preset.load(Ordering::Relaxed);
        if preset_id != self.active_preset {
            self.rebuild_filters(preset_id);
        }
        self.block_normalize = self.shared.normalize.load(Ordering::Relaxed);
        self.block_spectrum = self.shared.spectrum_enabled.load(Ordering::Relaxed);
    }

    /// Processes a single interleaved sample using cached block DSP settings
    /// and updates the 1024-pt FFT spectrum (~46.9 Hz/bin at 48 kHz).
    #[inline]
    pub fn process_sample(&mut self, ch_idx: usize, mut sample: f32) -> f32 {
        // 1. 5-band Biquad EQ (skip when Flat)
        if self.active_preset != 0 {
            let c = ch_idx.min(self.channels - 1);
            for f in &mut self.filters[c] {
                sample = f.process(sample);
            }
        }

        // 2. Auto-normalization (slow 3.5s RMS loudness leveling + transparent peak limiter)
        if self.block_normalize {
            let sq = sample * sample;
            self.rms_env = self.rms_env * (1.0 - self.rms_alpha) + sq * self.rms_alpha;
            let rms = self.rms_env.sqrt().max(0.03);
            let target_rms = 0.20;
            let gain = (target_rms / rms).clamp(0.60, 1.60);
            sample = soft_limit(sample * gain);
        } else if self.active_preset != 0 {
            sample = soft_limit(sample);
        } else {
            sample = sample.clamp(-1.0, 1.0);
        }

        // 3. Feed channel 0 into FFT spectrum window (~46.8 Hz at 48 kHz, skipped when hidden or Bar mode)
        if ch_idx == 0 {
            if self.block_spectrum {
                self.fft_buf[self.fft_pos] = sample;
                self.fft_pos += 1;
                if self.fft_pos >= FFT_SIZE {
                    self.fft_pos = 0;
                    self.compute_spectrum();
                }
            } else if self.fft_pos != 0 {
                self.fft_pos = 0;
            }
        }

        sample
    }

    fn compute_spectrum(&mut self) {
        let mut re = [0.0f32; FFT_SIZE];
        let mut im = [0.0f32; FFT_SIZE];

        // Precomputed Hann window (zero cos() calls)
        for i in 0..FFT_SIZE {
            re[i] = self.fft_buf[i] * self.hann[i];
        }

        // In-place radix-2 Cooley-Tukey FFT (256 points, zero allocations)
        let mut j = 0usize;
        for i in 1..FFT_SIZE {
            let mut bit = FFT_SIZE >> 1;
            while j & bit != 0 {
                j ^= bit;
                bit >>= 1;
            }
            j ^= bit;
            if i < j {
                re.swap(i, j);
                im.swap(i, j);
            }
        }

        let mut len = 2usize;
        let mut stage = 0usize;
        while len <= FFT_SIZE {
            let (wlen_re, wlen_im) = self.twiddles[stage];
            let half = len >> 1;
            let mut i = 0;
            while i < FFT_SIZE {
                let mut w_re = 1.0f32;
                let mut w_im = 0.0f32;
                for k in 0..half {
                    let u_re = re[i + k];
                    let u_im = im[i + k];
                    let v_re = re[i + k + half] * w_re - im[i + k + half] * w_im;
                    let v_im = re[i + k + half] * w_im + im[i + k + half] * w_re;
                    re[i + k] = u_re + v_re;
                    im[i + k] = u_im + v_im;
                    re[i + k + half] = u_re - v_re;
                    im[i + k + half] = u_im - v_im;
                    let next_re = w_re * wlen_re - w_im * wlen_im;
                    let next_im = w_re * wlen_im + w_im * wlen_re;
                    w_re = next_re;
                    w_im = next_im;
                }
                i += len;
            }
            len <<= 1;
            stage += 1;
        }

        // Map bins 1..128 onto 32 spectrum bars using precomputed log ranges (zero powf() calls)
        let mut out = [0u8; SPECTRUM_BANDS];
        for b in 0..SPECTRUM_BANDS {
            let (bin_start, bin_end) = self.bin_ranges[b];

            let mut max_mag = 0.0f32;
            for k in bin_start..bin_end {
                let mag = (re[k] * re[k] + im[k] * im[k]).sqrt() / (FFT_SIZE as f32 * 0.25);
                if mag > max_mag {
                    max_mag = mag;
                }
            }
            // Log compression for natural visual dynamics
            let db = (max_mag * 6.0 + 1.0).ln() * 48.0;
            let val = db.clamp(0.0, 100.0);
            // Smooth attack/release
            if val > self.smooth_bars[b] {
                self.smooth_bars[b] = self.smooth_bars[b] * 0.35 + val * 0.65;
            } else {
                self.smooth_bars[b] = self.smooth_bars[b] * 0.78 + val * 0.22;
            }
            out[b] = self.smooth_bars[b].round() as u8;
        }

        if let Ok(mut guard) = self.shared.spectrum_bars.try_lock() {
            *guard = out;
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_eq_presets_cycle() {
        assert_eq!(EqPreset::Flat.next(), EqPreset::BassBoost);
        assert_eq!(EqPreset::Soft.next(), EqPreset::Flat);
    }

    #[test]
    fn test_dsp_fft_produces_energy() {
        let shared = DspShared::new(EqPreset::BassBoost, true);
        let mut dsp = AudioDsp::new(48000, 2, shared.clone());
        dsp.begin_block();
        for i in 0..1024 {
            let s = (2.0 * PI * 440.0 * i as f32 / 48000.0).sin() * 0.5;
            let _ = dsp.process_sample(0, s);
            let _ = dsp.process_sample(1, s);
        }
        let bars = shared.snapshot_spectrum();
        assert!(bars.iter().any(|&v| v > 10));
    }

    #[test]
    fn test_dsp_fft_skips_when_disabled() {
        let shared = DspShared::new(EqPreset::Flat, false);
        shared.set_spectrum_enabled(false);
        let mut dsp = AudioDsp::new(48000, 2, shared.clone());
        dsp.begin_block();
        for i in 0..1024 {
            let s = (2.0 * PI * 440.0 * i as f32 / 48000.0).sin() * 0.5;
            let _ = dsp.process_sample(0, s);
            let _ = dsp.process_sample(1, s);
        }
        let bars = shared.snapshot_spectrum();
        assert!(bars.iter().all(|&v| v == 0));
    }
}
