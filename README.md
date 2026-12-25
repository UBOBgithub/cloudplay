# cloudplay

Lightweight, open-source, ad-free desktop SoundCloud player built with Rust and Tauri v2.

## Capabilities

- **Low Footprint**: Pure-Rust audio engine (`symphonia` + `cpal` + `ringbuf`) with system WebView2 UI (~10 MB single-file executable, near-zero CPU when minimized to System Tray).
- **Direct Streaming**: Smart auto-routing, built-in DoH + TLS ClientHello fragmentation, and 14 KB parallel HTTP Range streaming for CloudFront CDN.
- **Audio Engine**: Bit-exact 1:1 / 4-point Catmull-Rom cubic resampling, 5-band real-time biquad EQ (`Flat`, `Bass+`, `Club`, `Vocal`, `Treble`, `Soft`), live output device switching, optional crossfade, loudness normalization with soft limiter, and 32-band FFT spectrum visualizer.
- **Offline Downloads**: Save tracks, playlists, likes, or queue to `Music\cloudplay` in parallel. Downloaded tracks play directly from local storage without network traffic.
- **Desktop Integration**: Mini-Player mode (`390x168` always-on-top), Focus listening mode, System Tray playback, Windows SMTC media keys, Discord Rich Presence, synced lyrics via LRCLIB with timing offset, Fisher-Yates shuffle, layout-independent hotkeys, and Russian / English interface.

## Installation

Download the standalone `cloudplay.exe` from the Releases section, or build from source below.

## Build From Source (Windows)

Requirements:
- [Rust](https://rustup.rs/) (`x86_64-pc-windows-gnu` toolchain)
- MinGW-w64 (for example, `winget install BrechtSanders.WinLibs.POSIX.UCRT`)

```powershell
cargo test --lib
cargo build --release
```

The standalone binary is created at `target\release\cloudplay.exe`.

## Privacy Policy

cloudplay does not collect telemetry, analytics, crash reports, or usage statistics.

Data stored locally on your device:
- Application settings (`config.toml`), including hotkeys, EQ preset, language, and optional proxy configuration.
- Optional SoundCloud `oauth_token` cookie if you choose to sync your account.
- Local library data (likes, playback history, local playlists) and optional disk audio cache.
- Tracks explicitly downloaded by you into `Music\cloudplay`.

Network connections are made only to SoundCloud (streaming and search), LRCLIB (only when you open the Lyrics panel), and local Discord IPC (only when Discord Rich Presence is enabled).

## Terms of Use & License

cloudplay is free, open-source software distributed under the [MIT License](LICENSE), provided "as is" without warranty of any kind.

cloudplay is an independent third-party client and is not affiliated with, endorsed by, or sponsored by SoundCloud Global Limited & Co. KG. You are responsible for using this software in accordance with SoundCloud's Terms of Use and applicable copyright laws in your jurisdiction.
