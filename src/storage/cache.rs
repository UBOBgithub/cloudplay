use anyhow::Result;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Arc;
use std::time::SystemTime;

fn compute_dir_size(dir: &Path) -> u64 {
    let Ok(entries) = fs::read_dir(dir) else {
        return 0;
    };
    entries
        .flatten()
        .map(|e| {
            let p = e.path();
            match e.metadata() {
                Ok(m) if m.is_file() => m.len(),
                Ok(m) if m.is_dir() => compute_dir_size(&p),
                _ => 0,
            }
        })
        .sum()
}

#[derive(Clone)]
pub struct AudioCache {
    dir: PathBuf,
    enabled: bool,
    max_bytes: u64,
    total_bytes: Arc<AtomicU64>,
}

impl AudioCache {
    pub fn new(dir: PathBuf, enabled: bool, max_mb: u64) -> Self {
        let _ = fs::create_dir_all(&dir);
        let initial = compute_dir_size(&dir);
        Self {
            dir,
            enabled,
            max_bytes: max_mb.saturating_mul(1024 * 1024),
            total_bytes: Arc::new(AtomicU64::new(initial)),
        }
    }

    pub fn set_limits(&mut self, enabled: bool, max_mb: u64) {
        self.enabled = enabled;
        self.max_bytes = max_mb.saturating_mul(1024 * 1024);
    }

    pub fn is_enabled(&self) -> bool {
        self.enabled && self.max_bytes > 0
    }

    /// Returns path to cached audio file if it exists on disk.
    pub fn get(&self, track_id: u64) -> Option<PathBuf> {
        if !self.enabled {
            return None;
        }
        for ext in ["mp3", "m4a", "ogg"] {
            let p = self.dir.join(format!("{}.{}", track_id, ext));
            if p.exists() {
                if let Ok(meta) = fs::metadata(&p) {
                    if meta.len() > 1024 {
                        // Touch mtime for LRU
                        let _ = touch_file(&p);
                        return Some(p);
                    }
                }
            }
        }
        None
    }

    pub fn target_path(&self, track_id: u64, ext: &str) -> PathBuf {
        self.dir.join(format!("{}.{}", track_id, ext))
    }

    #[allow(dead_code)]
    /// Saves audio bytes atomically to disk cache and enforces LRU size limit.
    pub fn put(&self, track_id: u64, ext: &str, data: &[u8]) -> Result<PathBuf> {
        let dest = self.target_path(track_id, ext);
        if !self.enabled || self.max_bytes == 0 {
            return Ok(dest);
        }
        let tmp = dest.with_extension("part");
        fs::write(&tmp, data)?;
        fs::rename(&tmp, &dest)?;
        let _ = self.evict_if_needed();
        Ok(dest)
    }

    pub fn total_size_bytes(&self) -> u64 {
        self.total_bytes.load(Ordering::Relaxed)
    }

    pub fn refresh_size(&self) {
        self.total_bytes.store(compute_dir_size(&self.dir), Ordering::Relaxed);
    }

    pub fn clear(&self) -> Result<()> {
        if let Ok(entries) = fs::read_dir(&self.dir) {
            for entry in entries.flatten() {
                let p = entry.path();
                if p.is_dir() {
                    let _ = fs::remove_dir_all(&p);
                } else {
                    let _ = fs::remove_file(&p);
                }
            }
        }
        self.total_bytes.store(0, Ordering::Relaxed);
        Ok(())
    }

    pub fn evict_if_needed(&self) -> Result<()> {
        let Ok(entries) = fs::read_dir(&self.dir) else {
            return Ok(());
        };
        let mut files: Vec<(PathBuf, u64, SystemTime)> = entries
            .flatten()
            .filter_map(|e| {
                let p = e.path();
                let meta = e.metadata().ok()?;
                if !meta.is_file() {
                    return None;
                }
                let mtime = meta.modified().unwrap_or(SystemTime::UNIX_EPOCH);
                Some((p, meta.len(), mtime))
            })
            .collect();

        let mut total: u64 = files.iter().map(|(_, sz, _)| *sz).sum();
        if total <= self.max_bytes {
            self.refresh_size();
            return Ok(());
        }

        // Sort oldest first (LRU)
        files.sort_by_key(|(_, _, mtime)| *mtime);
        for (path, sz, _) in files {
            if total <= self.max_bytes {
                break;
            }
            if fs::remove_file(&path).is_ok() {
                total = total.saturating_sub(sz);
            }
        }
        self.refresh_size();
        Ok(())
    }
}

fn touch_file(path: &Path) -> Result<()> {
    let f = fs::OpenOptions::new().write(true).open(path)?;
    f.set_modified(SystemTime::now())?;
    Ok(())
}
