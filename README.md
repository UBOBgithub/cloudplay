# cloudplay

**Ultra-lightweight, open-source, ad-free desktop SoundCloud player built in Rust + Tauri v2.**

## Features

- **Zero Ads & Ultra-Low RAM**: Pure-Rust audio engine (`symphonia` + `cpal` + `ringbuf`) with system WebView2 UI (~10 MB single-file `.exe`, ~0% CPU when minimized to System Tray).
- **Direct Playback Without VPN**: Smart auto-routing, built-in DoH + TLS ClientHello fragmentation, and 14 KB parallel HTTP Range streaming for CloudFront CDN.
- **High-Fidelity Sound**: Bit-exact 1:1 / 4-point Catmull-Rom cubic resampling, 5-band real-time biquad EQ (`Flat`, `Bass+`, `Club`, `Vocal`, `Treble`, `Soft`), optional smooth loudness normalizer, and 32-band FFT spectrum visualizer.
- **Offline Downloads & Automatic «Downloaded» Playlist**: Save individual tracks or entire playlists/likes/queue to `Music\cloudplay` in parallel; downloaded tracks play directly from local PC storage with zero network traffic.
- **Modern UI & Controls**: Dynamic blurred cover backdrop, Mini-Player mode (`390×168` always-on-top), System Tray background playback, Windows SMTC media keys, Discord Rich Presence, synced lyrics (LRCLIB with fine sync offset), non-repeating Fisher-Yates Shuffle, customizable hotkeys (RU/EN layout-independent), and RU/EN interface.

## Installation

Download the latest **`cloudplay-setup-0.2.0.exe`** (installer) or standalone **`cloudplay.exe`** from the **Releases** tab.

## Build From Source (Windows)

Requirements:
- [Rust](https://rustup.rs/) (`x86_64-pc-windows-gnu` toolchain)
- MinGW-w64 (e.g. `winget install BrechtSanders.WinLibs.POSIX.UCRT`)

```powershell
cargo test
cargo build --release
```

The standalone single-file binary is created at `target\release\cloudplay.exe`.

## License

[MIT](LICENSE)
