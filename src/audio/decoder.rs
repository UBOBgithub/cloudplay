use anyhow::{anyhow, Result};
use futures_util::StreamExt;
use reqwest::Client;
use ringbuf::traits::{Observer, Producer};
use ringbuf::HeapProd;
use std::fs::{File, OpenOptions};
use std::io::{Read, Seek, SeekFrom, Write};
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, AtomicI64, AtomicU64, AtomicU8, Ordering};
use std::sync::{Arc, Condvar, Mutex};
use std::time::Duration;
use symphonia::core::audio::SampleBuffer;
use symphonia::core::codecs::{DecoderOptions, CODEC_TYPE_NULL};
use symphonia::core::errors::Error as SymphoniaError;
use symphonia::core::formats::{FormatOptions, SeekMode, SeekTo};
use symphonia::core::io::{MediaSource, MediaSourceStream};
use symphonia::core::meta::MetadataOptions;
use symphonia::core::probe::Hint;
use symphonia::core::units::Time;

/// Chunk size <= 14 KB to stay safely under ISP 16 KB per-connection throttling (including HTTP headers).
const RANGE_CHUNK_SIZE: u64 = 14_336;
const RANGE_CONCURRENCY: usize = 16;
const HLS_PREFETCH_CONCURRENCY: usize = 4;

/// Auto-detected CDN throttle state: 0 = unknown, 1 = fast direct GET works, 2 = 16KB ISP throttle active.
static CDN_THROTTLE_STATE: AtomicU8 = AtomicU8::new(0);

/// Resets cached CDN throttle detection (e.g. after switching proxy or VPN).
pub fn reset_cdn_throttle_state() {
    CDN_THROTTLE_STATE.store(0, Ordering::Relaxed);
}

pub struct DownloadProgress {
    pub downloaded: u64,
    pub complete: bool,
    pub cancelled: bool,
    pub error: Option<String>,
}

pub struct StreamShared {
    pub progress: Mutex<DownloadProgress>,
    pub condvar: Condvar,
}

impl StreamShared {
    pub fn new() -> Arc<Self> {
        Arc::new(Self {
            progress: Mutex::new(DownloadProgress {
                downloaded: 0,
                complete: false,
                cancelled: false,
                error: None,
            }),
            condvar: Condvar::new(),
        })
    }

    pub fn add_bytes(&self, n: u64) {
        let mut p = self.progress.lock().unwrap();
        p.downloaded += n;
        self.condvar.notify_all();
    }

    pub fn mark_complete(&self) {
        let mut p = self.progress.lock().unwrap();
        p.complete = true;
        self.condvar.notify_all();
    }

    pub fn mark_error(&self, err: String) {
        let mut p = self.progress.lock().unwrap();
        p.error = Some(err);
        p.complete = true;
        self.condvar.notify_all();
    }

    pub fn cancel(&self) {
        let mut p = self.progress.lock().unwrap();
        p.cancelled = true;
        self.condvar.notify_all();
    }
}

/// Disk-backed streaming MediaSource: keeps RAM near zero even for multi-hour mixes.
pub struct StreamingDiskSource {
    file: File,
    pos: u64,
    shared: Arc<StreamShared>,
}

impl StreamingDiskSource {
    pub fn new(file: File, shared: Arc<StreamShared>) -> Self {
        Self {
            file,
            pos: 0,
            shared,
        }
    }
}

impl Read for StreamingDiskSource {
    fn read(&mut self, buf: &mut [u8]) -> std::io::Result<usize> {
        loop {
            {
                let mut guard = self.shared.progress.lock().unwrap();
                while self.pos >= guard.downloaded && !guard.complete && !guard.cancelled {
                    guard = self.shared.condvar.wait(guard).unwrap();
                }
                if guard.cancelled {
                    return Ok(0);
                }
                if let Some(ref err) = guard.error {
                    if self.pos >= guard.downloaded {
                        return Err(std::io::Error::new(
                            std::io::ErrorKind::Other,
                            err.clone(),
                        ));
                    }
                }
                if self.pos >= guard.downloaded && guard.complete {
                    return Ok(0);
                }
            }

            self.file.seek(SeekFrom::Start(self.pos))?;
            let n = self.file.read(buf)?;
            if n > 0 {
                self.pos += n as u64;
                return Ok(n);
            }
            std::thread::sleep(Duration::from_millis(5));
        }
    }
}

impl Seek for StreamingDiskSource {
    fn seek(&mut self, pos: SeekFrom) -> std::io::Result<u64> {
        let downloaded = {
            let guard = self.shared.progress.lock().unwrap();
            guard.downloaded
        };
        let target: i64 = match pos {
            SeekFrom::Start(v) => v as i64,
            SeekFrom::Current(d) => self.pos as i64 + d,
            SeekFrom::End(d) => downloaded as i64 + d,
        };
        if target < 0 {
            return Err(std::io::Error::new(
                std::io::ErrorKind::InvalidInput,
                "Negative seek position",
            ));
        }
        let target_u64 = (target as u64).min(downloaded);
        self.pos = self.file.seek(SeekFrom::Start(target_u64))?;
        Ok(self.pos)
    }
}

impl MediaSource for StreamingDiskSource {
    fn is_seekable(&self) -> bool {
        // Sequential streaming mode ensures symphonia's isomp4 demuxer streams fMP4
        // (init.mp4 + dataXXX.m4s) cleanly without seeking past the downloaded frontier.
        false
    }

    fn byte_len(&self) -> Option<u64> {
        let guard = self.shared.progress.lock().unwrap();
        if guard.complete {
            Some(guard.downloaded)
        } else {
            None
        }
    }
}

#[derive(Debug, Clone)]
pub struct HlsSegment {
    pub url: String,
    pub duration_secs: f64,
}

#[derive(Debug, Clone)]
pub struct HlsPlaylist {
    pub init_url: Option<String>,
    pub segments: Vec<HlsSegment>,
}

impl HlsPlaylist {
    /// Returns `(segment_index, exact_start_ms)` for a target seek position.
    pub fn segment_for_ms(&self, target_ms: u64) -> (usize, u64) {
        let target_secs = target_ms as f64 / 1000.0;
        let mut acc = 0.0f64;
        for (i, seg) in self.segments.iter().enumerate() {
            if acc + seg.duration_secs > target_secs || i + 1 == self.segments.len() {
                return (i, (acc * 1000.0).round() as u64);
            }
            acc += seg.duration_secs;
        }
        (0, 0)
    }

    pub fn urls_from(&self, start_seg: usize) -> Vec<String> {
        let mut urls = Vec::with_capacity(self.segments.len().saturating_sub(start_seg) + 1);
        if let Some(ref init) = self.init_url {
            urls.push(init.clone());
        }
        for seg in self.segments.iter().skip(start_seg) {
            urls.push(seg.url.clone());
        }
        urls
    }
}

/// Parses an HLS m3u8 playlist with `#EXT-X-MAP` init segment and `#EXTINF` durations.
pub async fn fetch_hls_playlist(http: &Client, m3u8_url: &str) -> Result<HlsPlaylist> {
    let text = http
        .get(m3u8_url)
        .send()
        .await?
        .error_for_status()?
        .text()
        .await?;

    let base = m3u8_url
        .rsplit_once('/')
        .map(|(b, _)| format!("{}/", b))
        .unwrap_or_default();

    let mut init_url = None;
    let mut segments = Vec::new();
    let mut pending_dur = 10.0f64;

    for line in text.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }
        if let Some(rest) = trimmed.strip_prefix("#EXT-X-MAP:") {
            if let Some(uri_start) = rest.find("URI=\"") {
                let after = &rest[uri_start + 5..];
                if let Some(uri_end) = after.find('"') {
                    let uri = &after[..uri_end];
                    init_url = Some(if uri.starts_with("http://") || uri.starts_with("https://") {
                        uri.to_string()
                    } else {
                        format!("{}{}", base, uri)
                    });
                }
            }
            continue;
        }
        if let Some(rest) = trimmed.strip_prefix("#EXTINF:") {
            let num_str = rest.split(',').next().unwrap_or("10.0").trim();
            if let Ok(d) = num_str.parse::<f64>() {
                pending_dur = d;
            }
            continue;
        }
        if trimmed.starts_with('#') {
            continue;
        }
        let url = if trimmed.starts_with("http://") || trimmed.starts_with("https://") {
            trimmed.to_string()
        } else {
            format!("{}{}", base, trimmed)
        };
        segments.push(HlsSegment {
            url,
            duration_secs: pending_dur,
        });
        pending_dur = 10.0;
    }

    if segments.is_empty() {
        return Err(anyhow!("HLS playlist contained no audio segments"));
    }
    Ok(HlsPlaylist { init_url, segments })
}

/// Convenience wrapper returning flat list of segment URLs (init first).
pub async fn fetch_hls_segments(http: &Client, m3u8_url: &str) -> Result<Vec<String>> {
    let pl = fetch_hls_playlist(http, m3u8_url).await?;
    Ok(pl.urls_from(0))
}

/// Parses total size from an HTTP `Content-Range: bytes 0-12287/198432` header.
fn parse_content_range_total(header_val: &str) -> Option<u64> {
    let (_, total_str) = header_val.rsplit_once('/')?;
    total_str.trim().parse::<u64>().ok()
}

/// Downloads a single byte range with fast 2.5s timeout + retries over a fresh TCP connection.
async fn fetch_range_once(client: &Client, url: &str, start: u64, end: u64) -> Result<Vec<u8>> {
    let mut last_err = None;
    for _attempt in 0..4 {
        let res = client
            .get(url)
            .header("Range", format!("bytes={}-{}", start, end))
            .header("Connection", "close")
            .timeout(Duration::from_millis(2500))
            .send()
            .await;
        match res {
            Ok(resp) => match resp.error_for_status() {
                Ok(ok_resp) => match ok_resp.bytes().await {
                    Ok(b) => return Ok(b.to_vec()),
                    Err(e) => last_err = Some(e.into()),
                },
                Err(e) => last_err = Some(e.into()),
            },
            Err(e) => last_err = Some(e.into()),
        }
    }
    Err(last_err.unwrap_or_else(|| anyhow!("Range chunk fetch failed")))
}

/// Tries a fast direct full GET (used when ISP does not throttle at 16 KB, e.g. VPN/proxy/fast CDN).
async fn try_direct_full_get(http: &Client, url: &str, timeout_ms: u64) -> Option<Vec<u8>> {
    let resp = http
        .get(url)
        .timeout(Duration::from_millis(timeout_ms))
        .send()
        .await
        .ok()?
        .error_for_status()
        .ok()?;
    let bytes = resp.bytes().await.ok()?;
    if bytes.is_empty() {
        return None;
    }
    Some(bytes.to_vec())
}

/// Downloads a URL: uses fast single-request GET when unthrottled, or 14 KB x 16 parallel Range chunks
/// when Russian ISP 16 KB CloudFront throttling is detected.
pub async fn fetch_url_range_chunked(http: &Client, url: &str) -> Result<Vec<u8>> {
    let state = CDN_THROTTLE_STATE.load(Ordering::Relaxed);
    if state == 1 {
        if let Some(data) = try_direct_full_get(http, url, 4000).await {
            return Ok(data);
        }
        // Direct GET stalled — switch to chunked mode for remaining requests
        CDN_THROTTLE_STATE.store(2, Ordering::Relaxed);
    } else if state == 0 {
        if let Some(data) = try_direct_full_get(http, url, 2200).await {
            if data.len() > 24_000 {
                CDN_THROTTLE_STATE.store(1, Ordering::Relaxed);
            }
            return Ok(data);
        }
        CDN_THROTTLE_STATE.store(2, Ordering::Relaxed);
    }

    // 1. Fetch first chunk (0..14335) with retries to get initial bytes + exact total Content-Range length
    let mut first_resp = None;
    let mut last_err = None;
    for _ in 0..3 {
        match http
            .get(url)
            .header("Range", format!("bytes=0-{}", RANGE_CHUNK_SIZE - 1))
            .header("Connection", "close")
            .timeout(Duration::from_millis(2500))
            .send()
            .await
        {
            Ok(r) => match r.error_for_status() {
                Ok(ok) => {
                    first_resp = Some(ok);
                    break;
                }
                Err(e) => last_err = Some(e.into()),
            },
            Err(e) => last_err = Some(e.into()),
        }
    }
    let first_resp = first_resp
        .ok_or_else(|| last_err.unwrap_or_else(|| anyhow!("Initial range request failed")))?;

    let total_len = first_resp
        .headers()
        .get(reqwest::header::CONTENT_RANGE)
        .and_then(|v| v.to_str().ok())
        .and_then(parse_content_range_total);

    let first_bytes = first_resp.bytes().await?;
    let Some(total) = total_len else {
        // Server returned full 200 OK body (small file or Range unsupported)
        return Ok(first_bytes.to_vec());
    };

    if (first_bytes.len() as u64) >= total {
        return Ok(first_bytes.to_vec());
    }

    let mut out = Vec::with_capacity(total as usize);
    out.extend_from_slice(&first_bytes);

    // 2. Build remaining 12 KB byte ranges
    let mut ranges = Vec::new();
    let mut offset = first_bytes.len() as u64;
    while offset < total {
        let end = (offset + RANGE_CHUNK_SIZE - 1).min(total - 1);
        ranges.push((offset, end));
        offset = end + 1;
    }

    // 3. Fetch remaining chunks concurrently (6 parallel connections, ordered output)
    let url_owned = url.to_string();
    let mut stream = futures_util::stream::iter(ranges.into_iter().map(|(start, end)| {
        let client = http.clone();
        let u = url_owned.clone();
        async move { fetch_range_once(&client, &u, start, end).await }
    }))
    .buffered(RANGE_CONCURRENCY);

    while let Some(chunk_res) = stream.next().await {
        let chunk = chunk_res?;
        out.extend_from_slice(&chunk);
    }

    Ok(out)
}

/// Streams a single progressive URL directly to disk.
/// Tries a single fast GET stream first when ISP throttling is not active, then falls back
/// to 14 KB parallel Range chunks to stay under per-connection ISP throttling.
async fn stream_progressive_to_file(
    http: &Client,
    url: &str,
    writer: &mut File,
    shared: &Arc<StreamShared>,
) -> Result<()> {
    let throttle_state = CDN_THROTTLE_STATE.load(Ordering::Relaxed);
    if throttle_state != 2 {
        let try_full = tokio::time::timeout(Duration::from_secs(4), async {
            let resp = http
                .get(url)
                .send()
                .await?
                .error_for_status()?;
            let mut stream = resp.bytes_stream();
            let mut total_written = 0u64;
            while let Some(chunk_res) = tokio::time::timeout(Duration::from_secs(3), stream.next())
                .await
                .map_err(|_| anyhow!("Direct stream stalled"))?
            {
                if shared.progress.lock().unwrap().cancelled {
                    return Ok::<u64, anyhow::Error>(total_written);
                }
                let chunk = chunk_res?;
                writer.write_all(&chunk)?;
                total_written += chunk.len() as u64;
                shared.add_bytes(chunk.len() as u64);
            }
            writer.flush()?;
            Ok(total_written)
        })
        .await;

        if let Ok(Ok(written)) = try_full {
            if written > 24_000 {
                CDN_THROTTLE_STATE.store(1, Ordering::Relaxed);
            }
            return Ok(());
        }
        // Reset file & progress before falling back to Range chunks
        let _ = writer.set_len(0);
        let _ = std::io::Seek::seek(writer, std::io::SeekFrom::Start(0));
        shared.progress.lock().unwrap().downloaded = 0;
        CDN_THROTTLE_STATE.store(2, Ordering::Relaxed);
    }

    let first_resp = http
        .get(url)
        .header("Range", format!("bytes=0-{}", RANGE_CHUNK_SIZE - 1))
        .header("Connection", "close")
        .timeout(Duration::from_secs(6))
        .send()
        .await?
        .error_for_status()?;

    let total_len = first_resp
        .headers()
        .get(reqwest::header::CONTENT_RANGE)
        .and_then(|v| v.to_str().ok())
        .and_then(parse_content_range_total);

    let first_bytes = first_resp.bytes().await?;
    writer.write_all(&first_bytes)?;
    writer.flush()?;
    shared.add_bytes(first_bytes.len() as u64);

    let Some(total) = total_len else {
        return Ok(());
    };
    if (first_bytes.len() as u64) >= total {
        return Ok(());
    }

    let mut ranges = Vec::new();
    let mut offset = first_bytes.len() as u64;
    while offset < total {
        let end = (offset + RANGE_CHUNK_SIZE - 1).min(total - 1);
        ranges.push((offset, end));
        offset = end + 1;
    }

    let url_owned = url.to_string();
    let mut stream = futures_util::stream::iter(ranges.into_iter().map(|(start, end)| {
        let client = http.clone();
        let u = url_owned.clone();
        async move { fetch_range_once(&client, &u, start, end).await }
    }))
    .buffered(RANGE_CONCURRENCY);

    while let Some(chunk_res) = stream.next().await {
        if shared.progress.lock().unwrap().cancelled {
            return Ok(());
        }
        let chunk = chunk_res?;
        writer.write_all(&chunk)?;
        shared.add_bytes(chunk.len() as u64);
    }
    writer.flush()?;
    Ok(())
}

/// Streams a list of URLs (either HLS segments with 3x concurrent prefetching or a progressive URL) to disk.
pub async fn download_urls_to_file(
    http: Client,
    urls: Vec<String>,
    part_path: PathBuf,
    final_cache_path: Option<PathBuf>,
    shared: Arc<StreamShared>,
) {
    let res: Result<()> = async {
        let mut writer = OpenOptions::new()
            .create(true)
            .write(true)
            .truncate(true)
            .open(&part_path)?;

        if urls.len() == 1 {
            stream_progressive_to_file(&http, &urls[0], &mut writer, &shared).await?;
        } else {
            // Prefetch up to 3 HLS segments concurrently while writing in exact order
            let mut seg_stream = futures_util::stream::iter(urls.into_iter().map(|url| {
                let client = http.clone();
                let sh = shared.clone();
                async move {
                    if sh.progress.lock().unwrap().cancelled {
                        return Ok(Vec::new());
                    }
                    let mut last_err = None;
                    for _ in 0..2 {
                        if sh.progress.lock().unwrap().cancelled {
                            return Ok(Vec::new());
                        }
                        match fetch_url_range_chunked(&client, &url).await {
                            Ok(data) => return Ok(data),
                            Err(e) => last_err = Some(e),
                        }
                    }
                    Err(last_err.unwrap_or_else(|| anyhow!("HLS segment fetch failed")))
                }
            }))
            .buffered(HLS_PREFETCH_CONCURRENCY);

            while let Some(seg_res) = seg_stream.next().await {
                if shared.progress.lock().unwrap().cancelled {
                    return Ok(());
                }
                let data = seg_res?;
                if data.is_empty() {
                    continue;
                }
                writer.write_all(&data)?;
                writer.flush()?;
                shared.add_bytes(data.len() as u64);
            }
        }
        writer.flush()?;
        Ok(())
    }
    .await;

    match res {
        Ok(()) => {
            let cancelled = shared.progress.lock().unwrap().cancelled;
            shared.mark_complete();
            if !cancelled {
                if let Some(dest) = final_cache_path {
                    let src_copy = part_path.clone();
                    let _ = tokio::task::spawn_blocking(move || {
                        let tmp = dest.with_extension("cache.tmp");
                        if std::fs::copy(&src_copy, &tmp).is_ok() {
                            if std::fs::rename(&tmp, &dest).is_err() {
                                let _ = std::fs::remove_file(&dest);
                                let _ = std::fs::rename(&tmp, &dest);
                            }
                        }
                    })
                    .await;
                }
            }
        }
        Err(e) => {
            shared.mark_error(e.to_string());
        }
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum DecodeOutcome {
    Finished,
    Stopped,
    SeekHls(u64),
}

pub struct DecodeContext {
    pub dst_sample_rate: u32,
    pub dst_channels: u16,
    pub stop_flag: Arc<AtomicBool>,
    pub seek_request_ms: Arc<AtomicI64>,
    pub base_position_ms: Arc<AtomicU64>,
    pub samples_played: Arc<AtomicU64>,
    pub clear_flag: Arc<AtomicBool>,
    pub initial_pos_ms: u64,
    pub is_hls_stream: bool,
}

/// Decodes a MediaSource with symphonia and feeds resampled f32 frames into the ring buffer.
pub fn decode_media_source(
    source: Box<dyn MediaSource>,
    ext_hint: &str,
    prod: &mut HeapProd<f32>,
    ctx: &DecodeContext,
) -> Result<DecodeOutcome> {
    let mss = MediaSourceStream::new(source, Default::default());
    let mut hint = Hint::new();
    if !ext_hint.is_empty() {
        hint.with_extension(ext_hint);
    }

    let probed = symphonia::default::get_probe()
        .format(
            &hint,
            mss,
            &FormatOptions::default(),
            &MetadataOptions::default(),
        )
        .map_err(|e| anyhow!("Unsupported or corrupted audio stream: {}", e))?;

    let mut format = probed.format;
    let track = format
        .tracks()
        .iter()
        .find(|t| t.codec_params.codec != CODEC_TYPE_NULL)
        .ok_or_else(|| anyhow!("No decodable audio track found"))?;

    let track_id = track.id;
    let codec_params = track.codec_params.clone();
    let mut decoder = symphonia::default::get_codecs()
        .make(&codec_params, &DecoderOptions::default())
        .map_err(|e| anyhow!("Codec initialization failed: {}", e))?;

    let mut sample_buf: Option<SampleBuffer<f32>> = None;
    // Persistent 3-frame overlap history for seamless 4-point Catmull-Rom cubic resampling across packet boundaries
    let mut history: Vec<f32> = Vec::new();
    let mut history_ch: usize = 0;
    let mut work_buf: Vec<f32> = Vec::new();
    let mut resample_pos: f64 = 1.0;

    ctx.base_position_ms
        .store(ctx.initial_pos_ms, Ordering::Relaxed);
    ctx.samples_played.store(0, Ordering::Relaxed);

    loop {
        if ctx.stop_flag.load(Ordering::Relaxed) {
            return Ok(DecodeOutcome::Stopped);
        }

        // Check pending seek request
        let seek_ms = ctx.seek_request_ms.swap(-1, Ordering::AcqRel);
        if seek_ms >= 0 {
            if ctx.is_hls_stream {
                ctx.clear_flag.store(true, Ordering::Release);
                return Ok(DecodeOutcome::SeekHls(seek_ms as u64));
            }
            let secs = (seek_ms as f64) / 1000.0;
            let time = Time::from(secs);
            if format
                .seek(
                    SeekMode::Coarse,
                    SeekTo::Time {
                        time,
                        track_id: Some(track_id),
                    },
                )
                .is_ok()
            {
                decoder.reset();
                ctx.clear_flag.store(true, Ordering::Release);
                ctx.base_position_ms.store(seek_ms as u64, Ordering::Relaxed);
                ctx.samples_played.store(0, Ordering::Relaxed);
                history.clear();
                resample_pos = 1.0;
            }
        }

        let packet = match format.next_packet() {
            Ok(p) => p,
            Err(SymphoniaError::IoError(ref e))
                if e.kind() == std::io::ErrorKind::UnexpectedEof =>
            {
                break;
            }
            Err(SymphoniaError::ResetRequired) => {
                decoder.reset();
                continue;
            }
            Err(e) => return Err(anyhow!("Audio demux error: {}", e)),
        };

        if packet.track_id() != track_id {
            continue;
        }

        let decoded = match decoder.decode(&packet) {
            Ok(d) => d,
            Err(SymphoniaError::DecodeError(_)) => continue,
            Err(SymphoniaError::ResetRequired) => {
                decoder.reset();
                continue;
            }
            Err(e) => return Err(anyhow!("Audio decode error: {}", e)),
        };

        let spec = *decoded.spec();
        let src_rate = spec.rate;
        let src_ch = spec.channels.count().max(1);
        let frames_in = decoded.frames();
        if frames_in == 0 {
            continue;
        }

        let sbuf = sample_buf.get_or_insert_with(|| {
            SampleBuffer::<f32>::new(decoded.capacity() as u64, spec)
        });
        if sbuf.capacity() < frames_in * src_ch {
            *sbuf = SampleBuffer::<f32>::new(decoded.capacity() as u64, spec);
        }
        sbuf.copy_interleaved_ref(decoded);
        let samples = sbuf.samples();

        let dst_ch = ctx.dst_channels as usize;

        if src_rate == ctx.dst_sample_rate {
            // Fast 1:1 bit-exact path when source and output sample rates match
            for f in 0..frames_in {
                if ctx.stop_flag.load(Ordering::Relaxed) {
                    return Ok(DecodeOutcome::Stopped);
                }
                if ctx.seek_request_ms.load(Ordering::Acquire) >= 0 {
                    break;
                }
                while prod.vacant_len() < dst_ch {
                    if ctx.stop_flag.load(Ordering::Relaxed)
                        || ctx.seek_request_ms.load(Ordering::Acquire) >= 0
                    {
                        break;
                    }
                    std::thread::sleep(Duration::from_millis(5));
                }
                if ctx.stop_flag.load(Ordering::Relaxed) {
                    return Ok(DecodeOutcome::Stopped);
                }
                if ctx.seek_request_ms.load(Ordering::Acquire) >= 0 {
                    break;
                }
                for c in 0..dst_ch {
                    let sc = if src_ch == 1 { 0 } else { c.min(src_ch - 1) };
                    let _ = prod.try_push(samples[f * src_ch + sc]);
                }
            }
            continue;
        }

        // Seamless 4-point Catmull-Rom cubic resampling across packet boundaries
        const HIST_FRAMES: usize = 3;
        if history_ch != src_ch || history.len() != HIST_FRAMES * src_ch {
            history.clear();
            history.resize(HIST_FRAMES * src_ch, 0.0);
            history_ch = src_ch;
            resample_pos = 1.0;
        }

        work_buf.clear();
        work_buf.extend_from_slice(&history);
        work_buf.extend_from_slice(&samples[..frames_in * src_ch]);
        let total_frames = HIST_FRAMES + frames_in;
        let ratio = (src_rate as f64) / (ctx.dst_sample_rate as f64);

        // Need idx-1, idx, idx+1, idx+2 -> idx >= 1 and idx + 2 < total_frames
        while (resample_pos as usize) + 2 < total_frames {
            if ctx.stop_flag.load(Ordering::Relaxed) {
                return Ok(DecodeOutcome::Stopped);
            }
            if ctx.seek_request_ms.load(Ordering::Acquire) >= 0 {
                break;
            }

            let idx = (resample_pos as usize).max(1);
            let t = (resample_pos - idx as f64) as f32;
            let t2 = t * t;
            let t3 = t2 * t;

            while prod.vacant_len() < dst_ch {
                if ctx.stop_flag.load(Ordering::Relaxed)
                    || ctx.seek_request_ms.load(Ordering::Acquire) >= 0
                {
                    break;
                }
                std::thread::sleep(Duration::from_millis(5));
            }
            if ctx.stop_flag.load(Ordering::Relaxed) {
                return Ok(DecodeOutcome::Stopped);
            }
            if ctx.seek_request_ms.load(Ordering::Acquire) >= 0 {
                break;
            }

            for c in 0..dst_ch {
                let sc = if src_ch == 1 { 0 } else { c.min(src_ch - 1) };
                let y0 = work_buf[(idx - 1) * src_ch + sc];
                let y1 = work_buf[idx * src_ch + sc];
                let y2 = work_buf[(idx + 1) * src_ch + sc];
                let y3 = work_buf[(idx + 2) * src_ch + sc];
                let val = 0.5
                    * ((2.0 * y1)
                        + (-y0 + y2) * t
                        + (2.0 * y0 - 5.0 * y1 + 4.0 * y2 - y3) * t2
                        + (-y0 + 3.0 * y1 - 3.0 * y2 + y3) * t3);
                let _ = prod.try_push(val);
            }

            resample_pos += ratio;
        }

        // Preserve trailing 3 frames for seamless continuity into the next packet
        let keep_start = (total_frames - HIST_FRAMES) * src_ch;
        history.copy_from_slice(&work_buf[keep_start..]);
        resample_pos -= frames_in as f64;
        if resample_pos < 1.0 {
            resample_pos = 1.0;
        }
    }

    // Drain remaining buffered samples before signaling natural end
    while !prod.is_empty() && !ctx.stop_flag.load(Ordering::Relaxed) {
        if ctx.seek_request_ms.load(Ordering::Acquire) >= 0 {
            if ctx.is_hls_stream {
                let seek_ms = ctx.seek_request_ms.swap(-1, Ordering::AcqRel);
                if seek_ms >= 0 {
                    ctx.clear_flag.store(true, Ordering::Release);
                    return Ok(DecodeOutcome::SeekHls(seek_ms as u64));
                }
            }
            break;
        }
        std::thread::sleep(Duration::from_millis(20));
    }

    if ctx.stop_flag.load(Ordering::Relaxed) {
        Ok(DecodeOutcome::Stopped)
    } else {
        Ok(DecodeOutcome::Finished)
    }
}
