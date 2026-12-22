const { invoke } = window.__TAURI__.core;
const { listen } = window.__TAURI__.event;

// ── i18n (RU / EN) ───────────────────────────────────────────────────────────
const I18N = {
  ru: {
    nav_search: "Поиск",
    nav_library: "Медиатека",
    nav_queue: "Очередь",
    nav_account: "Аккаунт",
    nav_settings: "Настройки",
    paste_url: "Вставить ссылку",
    local_playlists: "Плейлисты",
    search_placeholder: "Поиск треков, плейлистов, артистов...",
    tracks: "Треки",
    playlists: "Плейлисты",
    artists: "Артисты",
    back: "Назад",
    play_all: "▶ Играть всё",
    download_all: "⤓ Скачать всё",
    open_folder: "Открыть папку",
    downloading_label: "Скачивание",
    download_done: "Загрузка завершена",
    set_downloads: "Папка загрузок на ПК",
    set_downloads_desc: "Все скачанные треки и плейлисты сохраняются в Music\\cloudplay",
    lib_likes: "Лайки",
    lib_history: "История",
    lib_downloaded: "Скачанные",
    empty_downloaded: "Пока нет скачанных треков — нажми ⤓ на любом треке или плейлисте",
    badge_pc: "✓ ПК",
    set_hotkeys: "Горячие клавиши управления",
    set_hotkeys_desc: "Нажми на клавишу, чтобы переназначить (работает в любой раскладке RU/EN)",
    reset_hotkeys: "Сбросить",
    press_key: "Нажми клавишу...",
    hk_play_pause: "Пауза / Плей",
    hk_next_track: "Следующий трек",
    hk_prev_track: "Предыдущий трек",
    hk_seek_forward: "Перемотка +5 сек",
    hk_seek_backward: "Перемотка -5 сек",
    hk_vol_up: "Громкость +",
    hk_vol_down: "Громкость −",
    hk_toggle_shuffle: "Перемешать",
    hk_cycle_repeat: "Повтор (Repeat)",
    hk_cycle_eq: "Эквалайзер",
    hk_toggle_viz: "Визуализатор",
    hk_toggle_lyrics: "Текст песни",
    hk_toggle_mini: "Мини-плеер",
    hk_focus_search: "Поиск",
    clear_queue: "Очистить",
    sync: "↻ Обновить",
    lyrics: "Текст",
    up_next: "Далее",
    nothing_playing: "Ничего не играет",
    empty_search_h: "Найди любую музыку на SoundCloud",
    empty_search_p: "Прямой стриминг без рекламы • Работает из России без VPN",
    quick_genres: "Быстрый старт",
    recently_played: "Недавно прослушанное",
    reconnecting: "Переподключение...",
    empty_queue: "Очередь пуста",
    empty_likes: "Пока нет лайков — нажми ♡ на любом треке",
    empty_history: "История прослушиваний пуста",
    empty_playlists: "Нет локальных плейлистов — нажми ＋ слева",
    guest_title: "Гостевой режим",
    guest_desc: "Поиск, прослушивание, локальные лайки и плейлисты работают без входа. Чтобы синхронизировать аккаунт SoundCloud, вставь cookie oauth_token в Настройках.",
    open_settings: "Открыть настройки",
    searching: "Поиск...",
    loading: "Загрузка...",
    no_results: "Ничего не найдено",
    tracks_count: "треков",
    followers: "подписчиков",
    modal_url_title: "Открыть ссылку SoundCloud",
    modal_url_ph: "https://soundcloud.com/artist/track",
    modal_pl_title: "Новый локальный плейлист",
    modal_pl_ph: "Название плейлиста",
    modal_add_pl_title: "Добавить в плейлист",
    cancel: "Отмена",
    open: "Открыть",
    create: "Создать",
    save: "Сохранить",
    saved_toast: "Сохранено",
    set_lang: "Язык интерфейса",
    set_lang_desc: "Мгновенное переключение Русский / English",
    set_tray: "Сворачивать в трей при закрытии (×)",
    set_tray_desc: "Музыка продолжает играть в фоне, выход через ПКМ в трее",
    set_autoplay: "Автопродолжение / Радио по треку",
    set_autoplay_desc: "Подгружать похожие треки, когда очередь заканчивается",
    set_eq: "5-полосный эквалайзер",
    set_eq_desc: "Пресет обработки звука в реальном времени (клавиша E)",
    set_norm: "Нормализация громкости + лимитер",
    set_norm_desc: "Выравнивает тихие и громкие треки SoundCloud",
    set_viz: "Визуализатор плеера",
    set_viz_desc: "Волна SoundCloud или живой 32-полосный FFT-спектр (клавиша V)",
    set_skip_go: "Автопропуск Go+ превью (30 сек)",
    set_skip_go_desc: "Пропускать 30-секундные ознакомительные треки в очереди",
    set_cache: "Дисковый кэш треков",
    set_cache_desc: "Кэшировать прослушанное для мгновенного повторного запуска",
    clear_cache: "Очистить кэш",
    set_discord: "Discord Rich Presence",
    set_discord_desc: "Показывать текущий трек в статусе Discord",
    set_dpi: "Встроенный DPI Bypass (DoH + TLS split)",
    set_dpi_desc: "Автоматический обход при блокировке API провайдером",
    set_proxy: "HTTP / SOCKS5 Прокси",
    set_proxy_desc: "Оставь пустым для автовыбора (например socks5h://127.0.0.1:1080)",
    set_token: "SoundCloud oauth_token",
    set_token_desc: "Cookie oauth_token из браузера для синхронизации лайков и плейлистов",
    lyrics_not_found: "Текст песни не найден",
    play_first_lyrics: "Включи трек, чтобы увидеть текст",
  },
  en: {
    nav_search: "Search",
    nav_library: "Library",
    nav_queue: "Queue",
    nav_account: "Account",
    nav_settings: "Settings",
    paste_url: "Paste URL",
    local_playlists: "Playlists",
    search_placeholder: "Search tracks, playlists, artists...",
    tracks: "Tracks",
    playlists: "Playlists",
    artists: "Artists",
    back: "Back",
    play_all: "▶ Play All",
    download_all: "⤓ Download All",
    open_folder: "Open Folder",
    downloading_label: "Downloading",
    download_done: "Download complete",
    set_downloads: "Downloads Folder",
    set_downloads_desc: "All downloaded tracks and playlists are saved to Music\\cloudplay",
    lib_likes: "Likes",
    lib_history: "History",
    lib_downloaded: "Downloaded",
    empty_downloaded: "No downloaded tracks yet — click ⤓ on any track or playlist",
    badge_pc: "✓ PC",
    set_hotkeys: "Control Hotkeys",
    set_hotkeys_desc: "Click any key to rebind (works across RU/EN keyboard layouts)",
    reset_hotkeys: "Reset",
    press_key: "Press a key...",
    hk_play_pause: "Play / Pause",
    hk_next_track: "Next Track",
    hk_prev_track: "Previous Track",
    hk_seek_forward: "Seek +5s",
    hk_seek_backward: "Seek -5s",
    hk_vol_up: "Volume Up",
    hk_vol_down: "Volume Down",
    hk_toggle_shuffle: "Shuffle",
    hk_cycle_repeat: "Repeat Mode",
    hk_cycle_eq: "Equalizer",
    hk_toggle_viz: "Visualizer",
    hk_toggle_lyrics: "Lyrics",
    hk_toggle_mini: "Mini-Player",
    hk_focus_search: "Focus Search",
    clear_queue: "Clear",
    sync: "↻ Refresh",
    lyrics: "Lyrics",
    up_next: "Up Next",
    nothing_playing: "Nothing playing",
    empty_search_h: "Search anything on SoundCloud",
    empty_search_p: "Ad-free direct streaming • Ultra-low RAM",
    quick_genres: "Quick Picks",
    recently_played: "Recently Played",
    reconnecting: "Reconnecting...",
    empty_queue: "Queue is empty",
    empty_likes: "No likes yet — click ♡ on any track",
    empty_history: "Listening history is empty",
    empty_playlists: "No local playlists yet — click ＋ in the sidebar",
    guest_title: "Guest Mode",
    guest_desc: "Search, playback, local likes and playlists work without signing in. To sync your SoundCloud account, paste your oauth_token cookie in Settings.",
    open_settings: "Open Settings",
    searching: "Searching...",
    loading: "Loading...",
    no_results: "No results found",
    tracks_count: "tracks",
    followers: "followers",
    modal_url_title: "Open SoundCloud URL",
    modal_url_ph: "https://soundcloud.com/artist/track",
    modal_pl_title: "New Local Playlist",
    modal_pl_ph: "Playlist name",
    modal_add_pl_title: "Add to Playlist",
    cancel: "Cancel",
    open: "Open",
    create: "Create",
    save: "Save",
    saved_toast: "Saved",
    set_lang: "Language",
    set_lang_desc: "Instant switch between Russian and English",
    set_tray: "Minimize to Tray on Close (×)",
    set_tray_desc: "Keep playing in background; quit via tray right-click menu",
    set_autoplay: "Autoplay / Related Radio",
    set_autoplay_desc: "Queue related tracks automatically when queue ends",
    set_eq: "5-Band Equalizer",
    set_eq_desc: "Real-time audio preset (hotkey: E)",
    set_norm: "Volume Normalization + Limiter",
    set_norm_desc: "Levels quiet and loud SoundCloud tracks",
    set_viz: "Player Visualizer",
    set_viz_desc: "SoundCloud Waveform or 32-band real-time FFT Spectrum (hotkey: V)",
    set_skip_go: "Auto-skip Go+ 30s previews",
    set_skip_go_desc: "Skip 30-second snippet tracks automatically in queue",
    set_cache: "Local Disk Audio Cache",
    set_cache_desc: "Cache played tracks for instant replay",
    clear_cache: "Clear Cache",
    set_discord: "Discord Rich Presence",
    set_discord_desc: "Show current track in your Discord status",
    set_dpi: "Built-in DPI Bypass (DoH + TLS split)",
    set_dpi_desc: "Automatic fallback if ISP blocks SoundCloud API",
    set_proxy: "HTTP / SOCKS5 Proxy",
    set_proxy_desc: "Leave empty for auto (e.g. socks5h://127.0.0.1:1080)",
    set_token: "SoundCloud oauth_token",
    set_token_desc: "Browser oauth_token cookie for syncing likes & playlists",
    lyrics_not_found: "Lyrics not found",
    play_first_lyrics: "Play a track to view lyrics",
  },
};

function t(key) {
  const lang = appState?.config?.language === "en" ? "en" : "ru";
  return I18N[lang][key] || I18N.ru[key] || key;
}

// ── Global Frontend State ────────────────────────────────────────────────────
let appState = null;
let libraryData = { local_likes: [], history: [], local_playlists: [] };
let accountData = null;
let activeView = "search";
let searchKind = "tracks";
let searchResults = null;
let drillDown = null; // { title, tracks }
let librarySection = "likes";
let openedLocalPlIdx = null;
let accountSection = "likes";
let openedAccountPl = null;
let drawerOpen = false;
let drawerTab = "lyrics";
let lyricsState = { trackId: null, loading: false, data: null, error: null };
let spectrumBars = new Array(32).fill(0);
let currentPosMs = 0;
let isDraggingSeek = false;
let dragPreviewMs = 0;
let lastMutedVol = 0.8;
let toastTimer = null;

// ── Deterministic Apple Music-style Gradient Cover (fallback if artwork blocked) ──
function trackGradient(seed) {
  const h1 = (Math.abs(Number(seed) * 2654435761) % 360);
  const h2 = (h1 + 48) % 360;
  return `linear-gradient(135deg, hsl(${h1}, 58%, 38%) 0%, hsl(${h2}, 52%, 22%) 100%)`;
}

function artProxyUrl(rawUrl, size = "-t300x300.") {
  if (!rawUrl) return null;
  const sized = rawUrl.replace("-large.", size);
  if (sized.startsWith("https://")) {
    return `http://scart.localhost/img?u=${encodeURIComponent(sized)}`;
  }
  return sized;
}

function coverHtml(trackOrUrl, seed, sizeClass = "") {
  const raw = typeof trackOrUrl === "string" ? trackOrUrl : trackOrUrl?.artwork_url;
  const url = artProxyUrl(raw, "-t300x300.");
  const grad = trackGradient(seed || 42);
  if (url) {
    return `<div class="cover-art ${sizeClass}" style="background:${grad}">
      <img src="${escAttr(url)}" loading="lazy" onerror="this.remove()" alt="" />
    </div>`;
  }
  return `<div class="cover-art ${sizeClass}" style="background:${grad}"><span>♪</span></div>`;
}

function fmtMs(ms) {
  const s = Math.floor((ms || 0) / 1000);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function escAttr(s) {
  return esc(s);
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), 3200);
}

let lastDownloadFolder = null;
let dlHideTimer = null;
let downloadedKeys = new Set();
let downloadedTracks = [];
let recordingHotkeyAction = null;

const DEFAULT_HOTKEYS = {
  play_pause: "Space",
  next_track: "Numpad9",
  prev_track: "Numpad7",
  seek_forward: "ArrowRight",
  seek_backward: "ArrowLeft",
  vol_up: "NumpadAdd",
  vol_down: "NumpadSubtract",
  toggle_shuffle: "NumpadMultiply",
  cycle_repeat: "NumpadDecimal",
  cycle_eq: "KeyE",
  toggle_viz: "KeyV",
  toggle_lyrics: "KeyL",
  toggle_mini: "KeyM",
  focus_search: "Slash",
};

const HOTKEY_ACTIONS = Object.keys(DEFAULT_HOTKEYS);

function getHotkeys() {
  return { ...DEFAULT_HOTKEYS, ...(appState?.config?.hotkeys || {}) };
}

function fmtKeyCode(code) {
  if (!code) return "—";
  if (code.startsWith("Key")) return code.slice(3);
  if (code.startsWith("Digit")) return code.slice(5);
  return code
    .replace("NumpadAdd", "Num +")
    .replace("NumpadSubtract", "Num −")
    .replace("NumpadMultiply", "Num *")
    .replace("NumpadDivide", "Num /")
    .replace("NumpadDecimal", "Num .")
    .replace("Numpad", "Num ")
    .replace("ArrowRight", "→")
    .replace("ArrowLeft", "←")
    .replace("ArrowUp", "↑")
    .replace("ArrowDown", "↓")
    .replace("Slash", "/");
}

function sanitizeTrackKey(artist, title) {
  const raw = `${artist} - ${title}`.replace(/[<>:"/\\|?*]/g, "_").replace(/[\x00-\x1f]/g, " ").trim().replace(/\.+$/, "");
  return (raw || "track").slice(0, 120).toLowerCase();
}

function isTrackDownloaded(tr) {
  if (!tr) return false;
  if (tr.local_path) return true;
  return downloadedKeys.has(sanitizeTrackKey(tr.artist || "", tr.title || ""));
}

async function refreshDownloaded() {
  try {
    const keys = await invoke("get_downloaded_keys");
    downloadedKeys = new Set(keys || []);
    renderSidebarPlaylists();
    if (activeView === "library" && (librarySection === "downloaded" || librarySection === "playlists")) {
      downloadedTracks = await invoke("get_downloaded_tracks");
      renderLibraryView();
    }
  } catch {}
}

async function openDownloadedPlaylist() {
  openedLocalPlIdx = null;
  librarySection = "downloaded";
  downloadedTracks = await invoke("get_downloaded_tracks");
  downloadedKeys = new Set(await invoke("get_downloaded_keys"));
  renderSidebarPlaylists();
  switchView("library");
}

function startBatchDownload(tracks, subfolder) {
  if (!tracks || !tracks.length) {
    showToast(t("no_results"));
    return;
  }
  invoke("export_tracks_batch", { tracks, subfolder: subfolder || null }).catch(err => showToast(String(err)));
}

function updateDownloadBar(p) {
  const bar = document.getElementById("download-bar");
  const lbl = document.getElementById("dl-label");
  const trk = document.getElementById("dl-track");
  const fill = document.getElementById("dl-progress-fill");
  const cancelBtn = document.getElementById("btn-dl-cancel");
  clearTimeout(dlHideTimer);
  lastDownloadFolder = p.folder || null;
  bar.classList.remove("hidden");
  const pct = p.total > 0 ? Math.min(100, Math.round((p.done / p.total) * 100)) : 0;
  fill.style.width = `${pct}%`;
  if (p.active) {
    lbl.textContent = `⤓ ${t("downloading_label")}: ${p.done} / ${p.total}`;
    trk.textContent = p.current_title || "";
    cancelBtn.classList.remove("hidden");
  } else {
    lbl.textContent = `✓ ${t("download_done")}: ${p.done - p.failed} / ${p.total}`;
    trk.textContent = p.folder || "";
    cancelBtn.classList.add("hidden");
    refreshDownloaded();
    dlHideTimer = setTimeout(() => bar.classList.add("hidden"), 6000);
  }
}

function applyI18n() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
}

// ── Renderers ────────────────────────────────────────────────────────────────
function updateBackdrop(track) {
  const bg = document.getElementById("bg-blur");
  if (!track) {
    bg.style.backgroundImage = "";
    bg.style.background = "radial-gradient(circle at 22% 25%, #2a2438 0%, #101016 55%, #09090c 100%)";
    return;
  }
  const grad = trackGradient(track.id);
  if (track.artwork_url) {
    const hi = artProxyUrl(track.artwork_url, "-t500x500.");
    // Preload with Image() so we only switch backgroundImage if reachable (else keep lush gradient!)
    const img = new Image();
    img.onload = () => {
      if (appState?.current_track?.id === track.id) {
        bg.style.backgroundImage = `url("${hi}")`;
      }
    };
    img.onerror = () => {
      bg.style.backgroundImage = "";
      bg.style.background = grad;
    };
    bg.style.background = grad;
    img.src = hi;
  } else {
    bg.style.backgroundImage = "";
    bg.style.background = grad;
  }
}

function renderPlayer() {
  if (!appState) return;
  const tr = appState.current_track;
  const likedSet = new Set(appState.liked_ids || []);

  document.body.classList.toggle("mini-mode", !!appState.mini_mode);
  document.getElementById("route-badge").textContent = appState.connection_label || "...";
  document.getElementById("queue-count-badge").textContent = appState.queue.length;

  const coverEl = document.getElementById("player-cover");
  if (tr) {
    const grad = trackGradient(tr.id);
    coverEl.style.background = grad;
    const coverSize = document.body.classList.contains("focus-mode") ? "-t500x500." : "-t200x200.";
    const artUrl = artProxyUrl(tr.artwork_url, coverSize);
    const coverSig = `${tr.id}|${coverSize}`;
    if (coverEl.dataset.tid !== coverSig) {
      coverEl.dataset.tid = coverSig;
      coverEl.innerHTML = artUrl
        ? `<img src="${escAttr(artUrl)}" onerror="this.remove()" alt="" />`
        : "<span>♪</span>";
      updateBackdrop(tr);
    }
    document.getElementById("player-title").textContent = tr.title;
    document.getElementById("player-artist").textContent = tr.artist + (tr.is_go_plus ? " • Go+ 30s" : "");
    document.getElementById("time-tot").textContent = fmtMs(tr.duration_ms);
    const likeBtn = document.getElementById("btn-player-like");
    const isLiked = likedSet.has(tr.id);
    likeBtn.textContent = isLiked ? "♥" : "♡";
    likeBtn.classList.toggle("liked", isLiked);
  } else {
    coverEl.dataset.tid = "";
    coverEl.innerHTML = "<span>♪</span>";
    document.getElementById("player-title").textContent = t("nothing_playing");
    document.getElementById("player-artist").textContent = "cloudplay";
    document.getElementById("time-tot").textContent = "00:00";
  }

  const playBtn = document.getElementById("btn-play");
  playBtn.textContent = appState.status === "Playing" ? "❚❚" : (appState.status === "Loading" ? "◌" : "▶");

  document.getElementById("btn-shuffle").classList.toggle("active", appState.shuffle);
  const repBtn = document.getElementById("btn-repeat");
  repBtn.classList.toggle("active", appState.repeat !== "Off");
  repBtn.textContent = appState.repeat === "One" ? "↻1" : "↻";

  const eqLabel = { Flat: "Flat", BassBoost: "Bass+", Club: "Club", Vocal: "Vocal", Treble: "Treble", Soft: "Soft" }[appState.config.eq_preset] || appState.config.eq_preset;
  document.getElementById("btn-eq").textContent = `EQ: ${eqLabel}`;
  document.getElementById("btn-eq").classList.toggle("active", appState.config.eq_preset !== "Flat");

  const vizBtn = document.getElementById("btn-viz");
  vizBtn.textContent = appState.config.visualizer_spectrum ? "Spec" : "Wave";
  vizBtn.classList.toggle("active", appState.config.visualizer_spectrum);

  const vol = Math.round((appState.config.volume ?? 0.8) * 100);
  document.getElementById("vol-slider").value = vol;
  document.getElementById("btn-mute").textContent = vol === 0 ? "🔇" : (vol < 45 ? "🔉" : "🔊");

  drawVisualizer();
  syncAndroidMediaNotification();
}

let lastAndroidMediaSig = "";
function syncAndroidMediaNotification() {
  if (!window.AndroidMedia || !appState) return;
  const tr = appState.current_track;
  const isPlaying = appState.status === "Playing";
  if (!tr) {
    if (lastAndroidMediaSig !== "stopped") {
      lastAndroidMediaSig = "stopped";
      try { window.AndroidMedia.stopPlayback(); } catch (_) {}
    }
    return;
  }
  const artUrl = tr.artwork_url ? tr.artwork_url.replace("-large.", "-t500x500.") : "";
  const sig = `${tr.id}|${isPlaying}|${tr.title}|${tr.artist}`;
  if (sig === lastAndroidMediaSig) return;
  lastAndroidMediaSig = sig;
  try {
    window.AndroidMedia.updatePlayback(
      tr.title || "cloudplay",
      tr.artist || "SoundCloud",
      artUrl,
      isPlaying,
      Number(tr.duration_ms || 0),
      Number(currentPosMs || 0)
    );
  } catch (_) {}
}

window.__androidMediaAction = (action) => {
  if (action === "toggle") invoke("toggle_play_pause");
  else if (action === "play") {
    if (appState?.status !== "Playing") invoke("toggle_play_pause");
  } else if (action === "pause") {
    if (appState?.status === "Playing") invoke("toggle_play_pause");
  } else if (action === "next") invoke("next_track");
  else if (action === "prev") invoke("prev_track");
};

function renderTrackCards(tracks, container) {
  if (!tracks || tracks.length === 0) {
    container.innerHTML = `<div class="empty-state"><p>${t("no_results")}</p></div>`;
    return;
  }
  const curId = appState?.current_track?.id;
  const likedSet = new Set(appState?.liked_ids || []);

  container.innerHTML = `<div class="card-grid">${tracks.map((tr, i) => {
    const isPlaying = tr.id === curId;
    const isLiked = likedSet.has(tr.id);
    return `
      <div class="media-card ${isPlaying ? "playing" : ""}" data-idx="${i}" data-tid="${tr.id}">
        <div class="card-art-wrap">
          ${coverHtml(tr, tr.id)}
          <button class="card-play-fab" data-act="play" data-idx="${i}">${isPlaying && appState.status === "Playing" ? "❚❚" : "▶"}</button>
        </div>
        <div class="card-title" title="${escAttr(tr.title)}">${esc(tr.title)}</div>
        <div class="card-sub" title="${escAttr(tr.artist)}">${esc(tr.artist)}</div>
        <div class="card-footer">
          <span class="card-sub">${fmtMs(tr.duration_ms)}</span>
          ${tr.is_go_plus ? `<span class="badge-go">Go+ 30s</span>` : ""}
          ${isTrackDownloaded(tr) ? `<span class="badge-pc" title="Saved on PC">${t("badge_pc")}</span>` : ""}
          <div style="display:flex;gap:2px">
            <button class="icon-btn sm ${isLiked ? "liked" : ""}" data-act="like" data-idx="${i}">${isLiked ? "♥" : "♡"}</button>
            <button class="icon-btn sm" data-act="queue" data-idx="${i}" title="+ Queue">＋</button>
            <button class="icon-btn sm" data-act="addpl" data-idx="${i}" title="+ Playlist">☰</button>
          </div>
        </div>
      </div>
    `;
  }).join("")}</div>`;

  container.querySelectorAll(".media-card").forEach(card => {
    card.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-act]");
      const idx = Number(card.dataset.idx);
      const track = tracks[idx];
      if (!track) return;
      if (btn) {
        e.stopPropagation();
        const act = btn.dataset.act;
        if (act === "play") invoke("play_list", { tracks, startIndex: idx });
        else if (act === "like") invoke("toggle_like", { track });
        else if (act === "queue") invoke("queue_append", { track });
        else if (act === "addpl") openAddToPlaylistModal(track);
        return;
      }
      invoke("play_list", { tracks, startIndex: idx });
    });
  });
}

function renderTrackListRows(tracks, container, opts = {}) {
  if (!tracks || tracks.length === 0) {
    container.innerHTML = `<div class="empty-state"><p>${opts.emptyText || t("no_results")}</p></div>`;
    return;
  }
  const curId = appState?.current_track?.id;
  const likedSet = new Set(appState?.liked_ids || []);

  container.innerHTML = `<div class="track-list">${tracks.map((tr, i) => {
    const isPlaying = opts.isQueue ? (i === appState?.current_index) : (tr.id === curId);
    const isLiked = likedSet.has(tr.id);
    const isDl = isTrackDownloaded(tr);
    const actionsHtml = opts.compact
      ? (opts.isQueue ? `<button class="icon-btn sm" data-act="remove" data-idx="${i}" title="Remove">✕</button>` : "")
      : opts.isDownloaded
      ? `<button class="icon-btn sm" data-act="delete_file" data-idx="${i}" title="Delete from PC" style="color:var(--danger)">🗑</button>`
      : `
          <button class="icon-btn sm ${isLiked ? "liked" : ""}" data-act="like" data-idx="${i}">${isLiked ? "♥" : "♡"}</button>
          ${opts.isQueue
            ? `<button class="icon-btn sm" data-act="remove" data-idx="${i}" title="Remove">✕</button>`
            : `<button class="icon-btn sm" data-act="queue" data-idx="${i}" title="+ Queue">＋</button>`}
          <button class="icon-btn sm" data-act="addpl" data-idx="${i}" title="+ Playlist">☰</button>
          <button class="icon-btn sm" data-act="save" data-idx="${i}" title="${isDl ? "Saved on PC" : "Save"}">${isDl ? "✓" : "⤓"}</button>
        `;
    return `
      <div class="track-row ${opts.compact ? "compact" : ""} ${isPlaying ? "playing" : ""}" data-idx="${i}" data-tid="${tr.id}" data-is-queue="${opts.isQueue ? "1" : "0"}">
        <span class="track-idx">${isPlaying ? "▶" : i + 1}</span>
        ${coverHtml(tr, tr.id, "xs")}
        <div class="track-info">
          <div class="track-title" title="${escAttr(tr.title)}">${esc(tr.title)} ${tr.is_go_plus ? `<span class="badge-go">Go+ 30s</span>` : ""}${!opts.isDownloaded && isDl ? `<span class="badge-pc">${t("badge_pc")}</span>` : ""}</div>
          <div class="track-artist" title="${escAttr(tr.artist)}">${esc(tr.artist)}</div>
        </div>
        <div class="track-actions">${actionsHtml}</div>
        <span class="track-dur">${fmtMs(tr.duration_ms)}</span>
      </div>
    `;
  }).join("")}</div>`;

  container.querySelectorAll(".track-row").forEach(row => {
    row.addEventListener("click", (e) => {
      const idx = Number(row.dataset.idx);
      const track = tracks[idx];
      if (!track) return;
      const btn = e.target.closest("[data-act]");
      if (btn) {
        e.stopPropagation();
        const act = btn.dataset.act;
        if (act === "like") invoke("toggle_like", { track });
        else if (act === "queue") invoke("queue_append", { track });
        else if (act === "remove") invoke("queue_remove", { index: idx });
        else if (act === "addpl") openAddToPlaylistModal(track);
        else if (act === "save") {
          showToast(`⤓ ${track.title}...`);
          invoke("export_track", { track }).then(() => refreshDownloaded()).catch(err => showToast(String(err)));
        } else if (act === "delete_file" && track.local_path) {
          invoke("delete_downloaded_track", { path: track.local_path })
            .then(() => {
              showToast(`🗑 ${track.title}`);
              refreshDownloaded();
            })
            .catch(err => showToast(String(err)));
        }
        return;
      }
      if (opts.isQueue) invoke("play_queue_index", { index: idx });
      else invoke("play_list", { tracks, startIndex: idx });
    });
  });
}

function renderSearchView() {
  const resEl = document.getElementById("search-results");
  const ddBar = document.getElementById("drilldown-bar");

  if (drillDown) {
    ddBar.classList.remove("hidden");
    document.getElementById("drilldown-title").textContent = `${drillDown.title} (${drillDown.tracks.length})`;
    renderTrackListRows(drillDown.tracks, resEl);
    return;
  }
  ddBar.classList.add("hidden");

  if (!searchResults) {
    const genres = ["Lo-Fi", "Phonk", "Electronic", "Hip-Hop", "Ambient", "Drum & Bass", "Synthwave", "Indie", "House", "Breakcore"];
    const recent = (libraryData.history || []).slice(0, 12).map(h => h.track);
    resEl.innerHTML = `
      <div class="section-heading">${t("quick_genres")}</div>
      <div class="genre-chips">${genres.map(g => `<button class="genre-chip" data-genre="${escAttr(g)}">${esc(g)}</button>`).join("")}</div>
      ${recent.length ? `<div class="section-heading">${t("recently_played")}</div><div id="home-recent"></div>` : `<div class="empty-state"><h2>${t("empty_search_h")}</h2><p>${t("empty_search_p")}</p></div>`}
    `;
    resEl.querySelectorAll("[data-genre]").forEach(btn => {
      btn.onclick = () => {
        const inp = document.getElementById("search-input");
        inp.value = btn.dataset.genre;
        document.getElementById("btn-search-clear").classList.remove("hidden");
        searchKind = "tracks";
        document.querySelectorAll("#search-kind-seg .seg-btn").forEach(x => x.classList.toggle("active", x.dataset.kind === "tracks"));
        doSearch();
      };
    });
    if (recent.length) {
      renderTrackCards(recent, document.getElementById("home-recent"));
    }
    return;
  }

  if (searchResults.kind === "Tracks") {
    renderTrackCards(searchResults.items, resEl);
  } else if (searchResults.kind === "Playlists") {
    const pls = searchResults.items || [];
    if (!pls.length) {
      resEl.innerHTML = `<div class="empty-state"><p>${t("no_results")}</p></div>`;
      return;
    }
    resEl.innerHTML = `<div class="card-grid">${pls.map((p, i) => `
      <div class="media-card" data-pl-idx="${i}">
        <div class="card-art-wrap">${coverHtml(p.artwork_url, i + 101)}</div>
        <div class="card-title">${esc(p.title)}</div>
        <div class="card-sub">${esc(p.author)} • ${p.track_count} ${t("tracks_count")}</div>
      </div>
    `).join("")}</div>`;
    resEl.querySelectorAll("[data-pl-idx]").forEach(el => {
      el.addEventListener("click", async () => {
        const pl = pls[Number(el.dataset.plIdx)];
        resEl.innerHTML = `<div class="empty-state"><p>${t("loading")}</p></div>`;
        try {
          const full = await invoke("get_playlist_tracks", { playlistId: pl.id });
          drillDown = { title: full.title, tracks: full.tracks };
          renderSearchView();
        } catch (err) {
          showToast(String(err));
          renderSearchView();
        }
      });
    });
  } else if (searchResults.kind === "Artists") {
    const arts = searchResults.items || [];
    if (!arts.length) {
      resEl.innerHTML = `<div class="empty-state"><p>${t("no_results")}</p></div>`;
      return;
    }
    resEl.innerHTML = `<div class="card-grid">${arts.map((a, i) => `
      <div class="media-card" data-art-idx="${i}">
        <div class="card-art-wrap" style="border-radius:50%">${coverHtml(a.avatar_url, a.id)}</div>
        <div class="card-title">${esc(a.username)}</div>
        <div class="card-sub">${a.track_count} ${t("tracks_count")} • ${a.followers_count} ${t("followers")}</div>
      </div>
    `).join("")}</div>`;
    resEl.querySelectorAll("[data-art-idx]").forEach(el => {
      el.addEventListener("click", async () => {
        const art = arts[Number(el.dataset.artIdx)];
        resEl.innerHTML = `<div class="empty-state"><p>${t("loading")}</p></div>`;
        try {
          const tracks = await invoke("get_artist_tracks", { artistId: art.id });
          drillDown = { title: art.username, tracks };
          renderSearchView();
        } catch (err) {
          showToast(String(err));
          renderSearchView();
        }
      });
    });
  }
}

function renderSidebarPlaylists() {
  const el = document.getElementById("sidebar-playlists");
  const pls = libraryData.local_playlists || [];
  const dlItem = `
    <div class="pl-item" data-sys-dl="1">
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">💾 ${esc(t("lib_downloaded"))}</span>
      <span style="font-size:11px;opacity:.75">${downloadedKeys.size}</span>
    </div>`;
  el.innerHTML = dlItem + pls.map((p, i) => `
    <div class="pl-item" data-idx="${i}">
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">♫ ${esc(p.title)}</span>
      <span style="font-size:11px;opacity:.6">${p.tracks.length}</span>
    </div>
  `).join("");
  const dlEl = el.querySelector("[data-sys-dl]");
  if (dlEl) dlEl.addEventListener("click", openDownloadedPlaylist);
  el.querySelectorAll(".pl-item[data-idx]").forEach(item => {
    item.addEventListener("click", () => {
      openedLocalPlIdx = Number(item.dataset.idx);
      librarySection = "playlists";
      switchView("library");
    });
  });
}

function renderLibraryView() {
  const el = document.getElementById("library-content");
  document.querySelectorAll("#library-seg .seg-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.sec === librarySection);
  });
  const libDlBtn = document.getElementById("btn-lib-downloadall");
  if (libDlBtn) {
    const showHeaderDl = (librarySection === "likes" && (libraryData.local_likes || []).length > 0)
      || (librarySection === "history" && (libraryData.history || []).length > 0);
    libDlBtn.classList.toggle("hidden", !showHeaderDl);
  }

  if (librarySection === "likes") {
    renderTrackListRows(libraryData.local_likes || [], el, { emptyText: t("empty_likes") });
  } else if (librarySection === "history") {
    const tracks = (libraryData.history || []).map(h => h.track);
    renderTrackListRows(tracks, el, { emptyText: t("empty_history") });
  } else if (librarySection === "downloaded") {
    el.innerHTML = `
      <div class="drilldown-bar">
        <span class="drilldown-title">💾 ${t("lib_downloaded")} (${downloadedTracks.length})</span>
        <button id="btn-dl-refresh" class="btn-glass sm">${t("sync")}</button>
        <button id="btn-dl-openfolder" class="btn-glass sm">📁 ${t("open_folder")}</button>
        ${downloadedTracks.length ? `<button id="btn-dl-playall" class="btn-primary sm">${t("play_all")}</button>` : ""}
      </div>
      <div id="lib-dl-tracks"></div>`;
    document.getElementById("btn-dl-refresh").onclick = async () => {
      downloadedTracks = await invoke("get_downloaded_tracks");
      downloadedKeys = new Set(await invoke("get_downloaded_keys"));
      renderLibraryView();
    };
    document.getElementById("btn-dl-openfolder").onclick = () => invoke("open_downloads_folder", { subfolder: null });
    const playAllBtn = document.getElementById("btn-dl-playall");
    if (playAllBtn) playAllBtn.onclick = () => invoke("play_list", { tracks: downloadedTracks, startIndex: 0 });
    renderTrackListRows(downloadedTracks, document.getElementById("lib-dl-tracks"), {
      isDownloaded: true,
      emptyText: t("empty_downloaded"),
    });
  } else {
    const pls = libraryData.local_playlists || [];
    if (openedLocalPlIdx !== null && pls[openedLocalPlIdx]) {
      const pl = pls[openedLocalPlIdx];
      el.innerHTML = `
        <div class="drilldown-bar">
          <button id="btn-lib-back" class="btn-glass sm">← ${t("back")}</button>
          <span class="drilldown-title">${esc(pl.title)} (${pl.tracks.length})</span>
          <button id="btn-lib-dlall" class="btn-glass sm">${t("download_all")}</button>
          <button id="btn-lib-playall" class="btn-primary sm">${t("play_all")}</button>
          <button id="btn-lib-del" class="btn-glass sm" style="color:var(--danger)">✕</button>
        </div>
        <div id="lib-pl-tracks"></div>`;
      document.getElementById("btn-lib-back").onclick = () => { openedLocalPlIdx = null; renderLibraryView(); };
      document.getElementById("btn-lib-dlall").onclick = () => startBatchDownload(pl.tracks, pl.title);
      document.getElementById("btn-lib-playall").onclick = () => { if (pl.tracks.length) invoke("play_list", { tracks: pl.tracks, startIndex: 0 }); };
      document.getElementById("btn-lib-del").onclick = async () => {
        await invoke("delete_local_playlist", { playlistIdx: openedLocalPlIdx });
        openedLocalPlIdx = null;
        await refreshLibrary();
      };
      renderTrackListRows(pl.tracks, document.getElementById("lib-pl-tracks"), { emptyText: t("no_results") });
      return;
    }
    const dlCard = `
      <div class="media-card" data-sys-dl-card="1">
        <div class="card-art-wrap">
          <div class="cover-art" style="background:linear-gradient(135deg,#059669,#0f766e,#115e59)"><span>💾</span></div>
        </div>
        <div class="card-title">${esc(t("lib_downloaded"))}</div>
        <div class="card-sub">${downloadedKeys.size} ${t("tracks_count")}</div>
      </div>`;
    el.innerHTML = `<div class="card-grid">${dlCard}${pls.map((p, i) => `
      <div class="media-card" data-lpl="${i}">
        <div class="card-art-wrap">${coverHtml(p.tracks[0], i + 500)}</div>
        <div class="card-title">${esc(p.title)}</div>
        <div class="card-sub">${p.tracks.length} ${t("tracks_count")}</div>
      </div>
    `).join("")}</div>`;
    const dlCardEl = el.querySelector("[data-sys-dl-card]");
    if (dlCardEl) dlCardEl.onclick = openDownloadedPlaylist;
    el.querySelectorAll("[data-lpl]").forEach(c => {
      c.onclick = () => { openedLocalPlIdx = Number(c.dataset.lpl); renderLibraryView(); };
    });
  }
}

function renderQueueView() {
  const el = document.getElementById("queue-content");
  renderTrackListRows(appState?.queue || [], el, { isQueue: true, emptyText: t("empty_queue") });
}

function renderAccountView() {
  const el = document.getElementById("account-content");
  const seg = document.getElementById("account-seg");
  const syncBtn = document.getElementById("btn-account-sync");
  const accDlBtn = document.getElementById("btn-account-downloadall");
  const hasToken = !!(appState?.config?.oauth_token);

  if (!hasToken) {
    seg.classList.add("hidden");
    syncBtn.classList.add("hidden");
    if (accDlBtn) accDlBtn.classList.add("hidden");
    el.innerHTML = `<div class="empty-state">
      <h2>${t("guest_title")}</h2>
      <p style="max-width:460px;line-height:1.5">${t("guest_desc")}</p>
      <button id="btn-go-settings" class="btn-primary">${t("open_settings")}</button>
    </div>`;
    document.getElementById("btn-go-settings").onclick = () => switchView("settings");
    return;
  }

  seg.classList.remove("hidden");
  syncBtn.classList.remove("hidden");
  if (!accountData) {
    el.innerHTML = `<div class="empty-state"><p>${t("loading")}</p></div>`;
    loadAccount();
    return;
  }

  document.getElementById("account-heading").textContent = `@${accountData.user.username}`;
  if (accDlBtn) {
    accDlBtn.classList.toggle("hidden", !(!openedAccountPl && accountSection === "likes" && (accountData.likes || []).length > 0));
  }
  if (openedAccountPl) {
    el.innerHTML = `<div class="drilldown-bar">
      <button id="btn-acc-back" class="btn-glass sm">← ${t("back")}</button>
      <span class="drilldown-title">${esc(openedAccountPl.title)}</span>
      <button id="btn-acc-dlall" class="btn-glass sm">${t("download_all")}</button>
      <button id="btn-acc-playall" class="btn-primary sm">${t("play_all")}</button>
    </div><div id="acc-pl-tracks"></div>`;
    document.getElementById("btn-acc-back").onclick = () => { openedAccountPl = null; renderAccountView(); };
    document.getElementById("btn-acc-dlall").onclick = () => startBatchDownload(openedAccountPl.tracks, openedAccountPl.title);
    document.getElementById("btn-acc-playall").onclick = () => invoke("play_list", { tracks: openedAccountPl.tracks, startIndex: 0 });
    renderTrackListRows(openedAccountPl.tracks, document.getElementById("acc-pl-tracks"));
    return;
  }

  if (accountSection === "likes") {
    renderTrackListRows(accountData.likes || [], el, { emptyText: t("no_results") });
  } else {
    const pls = accountData.playlists || [];
    el.innerHTML = `<div class="card-grid">${pls.map((p, i) => `
      <div class="media-card" data-apl="${i}">
        <div class="card-art-wrap">${coverHtml(p.artwork_url, i + 700)}</div>
        <div class="card-title">${esc(p.title)}</div>
        <div class="card-sub">${p.track_count} ${t("tracks_count")}</div>
      </div>
    `).join("")}</div>`;
    el.querySelectorAll("[data-apl]").forEach(c => {
      c.onclick = async () => {
        const pl = pls[Number(c.dataset.apl)];
        el.innerHTML = `<div class="empty-state"><p>${t("loading")}</p></div>`;
        openedAccountPl = await invoke("get_playlist_tracks", { playlistId: pl.id });
        renderAccountView();
      };
    });
  }
}

function renderSettingsView() {
  if (!appState) return;
  const c = appState.config;
  const cacheMb = (appState.cache_size_bytes / (1024 * 1024)).toFixed(1);
  const el = document.getElementById("settings-content");

  const eqPresets = ["Flat", "BassBoost", "Club", "Vocal", "Treble", "Soft"];
  const eqNames = { Flat: "Flat", BassBoost: "Bass+", Club: "Club", Vocal: "Vocal", Treble: "Treble", Soft: "Soft" };

  el.innerHTML = `
    <div class="setting-card">
      <div class="setting-info"><span class="setting-title">${t("set_lang")}</span><span class="setting-desc">${t("set_lang_desc")}</span></div>
      <div class="seg-control">
        <button class="seg-btn ${c.language !== "en" ? "active" : ""}" data-set-lang="ru">Русский</button>
        <button class="seg-btn ${c.language === "en" ? "active" : ""}" data-set-lang="en">English</button>
      </div>
    </div>
    ${toggleRow("close_to_tray", t("set_tray"), t("set_tray_desc"), c.close_to_tray)}
    ${toggleRow("autoplay_related", t("set_autoplay"), t("set_autoplay_desc"), c.autoplay_related)}
    <div class="setting-card">
      <div class="setting-info"><span class="setting-title">${t("set_eq")}</span><span class="setting-desc">${t("set_eq_desc")}</span></div>
      <div class="seg-control">${eqPresets.map(p => `<button class="seg-btn ${c.eq_preset === p ? "active" : ""}" data-set-eq="${p}">${eqNames[p]}</button>`).join("")}</div>
    </div>
    ${toggleRow("normalize_volume", t("set_norm"), t("set_norm_desc"), c.normalize_volume)}
    ${toggleRow("visualizer_spectrum", t("set_viz"), t("set_viz_desc"), c.visualizer_spectrum)}
    ${toggleRow("skip_go_plus_previews", t("set_skip_go"), t("set_skip_go_desc"), c.skip_go_plus_previews)}
    <div class="setting-card">
      <div class="setting-info"><span class="setting-title">${t("set_downloads")}</span><span class="setting-desc">${t("set_downloads_desc")}</span></div>
      <button id="btn-open-downloads" class="btn-glass sm">📁 ${t("open_folder")}</button>
    </div>
    <div class="setting-card">
      <div class="setting-info"><span class="setting-title">${t("set_cache")} (${cacheMb} / ${c.cache_max_mb} MB)</span><span class="setting-desc">${t("set_cache_desc")}</span></div>
      <div style="display:flex;align-items:center;gap:10px">
        <button id="btn-clear-cache" class="btn-glass sm">${t("clear_cache")}</button>
        <label class="switch"><input type="checkbox" data-toggle="cache_enabled" ${c.cache_enabled ? "checked" : ""}><span class="slider"></span></label>
      </div>
    </div>
    ${toggleRow("discord_rpc", t("set_discord"), t("set_discord_desc"), c.discord_rpc)}
    ${toggleRow("dpi_bypass", t("set_dpi"), t("set_dpi_desc"), c.dpi_bypass)}
    <div class="setting-card">
      <div class="setting-info"><span class="setting-title">${t("set_proxy")}</span><span class="setting-desc">${t("set_proxy_desc")}</span></div>
      <div style="display:flex;gap:6px">
        <input id="inp-proxy" class="setting-input" value="${escAttr(c.proxy || "")}" placeholder="socks5h://127.0.0.1:1080" />
        <button id="btn-save-proxy" class="btn-glass sm">${t("save")}</button>
      </div>
    </div>
    <div class="setting-card">
      <div class="setting-info"><span class="setting-title">${t("set_token")}</span><span class="setting-desc">${t("set_token_desc")}</span></div>
      <div style="display:flex;gap:6px">
        <input id="inp-token" class="setting-input" type="password" value="${escAttr(c.oauth_token || "")}" placeholder="oauth_token" />
        <button id="btn-save-token" class="btn-glass sm">${t("save")}</button>
      </div>
    </div>
    <div class="setting-card hotkeys-card">
      <div class="hotkeys-head">
        <div class="setting-info"><span class="setting-title">${t("set_hotkeys")}</span><span class="setting-desc">${t("set_hotkeys_desc")}</span></div>
        <button id="btn-reset-hotkeys" class="btn-glass sm">${t("reset_hotkeys")}</button>
      </div>
      <div class="hotkeys-grid">
        ${HOTKEY_ACTIONS.map(act => {
          const hk = getHotkeys();
          const isRec = recordingHotkeyAction === act;
          return `<div class="hotkey-row">
            <span>${t("hk_" + act)}</span>
            <button class="hotkey-btn ${isRec ? "recording" : ""}" data-hk-act="${act}">
              ${isRec ? t("press_key") : esc(fmtKeyCode(hk[act]))}
            </button>
          </div>`;
        }).join("")}
      </div>
    </div>
  `;

  el.querySelectorAll("[data-hk-act]").forEach(btn => {
    btn.onclick = () => {
      const act = btn.dataset.hkAct;
      recordingHotkeyAction = recordingHotkeyAction === act ? null : act;
      renderSettingsView();
    };
  });
  document.getElementById("btn-reset-hotkeys").onclick = async () => {
    recordingHotkeyAction = null;
    await invoke("update_settings", { patch: { hotkeys: { ...DEFAULT_HOTKEYS } } });
    showToast(t("saved_toast"));
  };

  el.querySelectorAll("[data-toggle]").forEach(inp => {
    inp.onchange = () => invoke("update_settings", { patch: { [inp.dataset.toggle]: inp.checked } });
  });
  el.querySelectorAll("[data-set-lang]").forEach(btn => {
    btn.onclick = async () => {
      await invoke("update_settings", { patch: { language: btn.dataset.setLang } });
      applyI18n();
      renderAll();
    };
  });
  el.querySelectorAll("[data-set-eq]").forEach(btn => {
    btn.onclick = () => invoke("update_settings", { patch: { eq_preset: btn.dataset.setEq } });
  });
  document.getElementById("btn-open-downloads").onclick = () => invoke("open_downloads_folder", { subfolder: null });
  document.getElementById("btn-clear-cache").onclick = async () => {
    await invoke("clear_cache");
    showToast(t("saved_toast"));
  };
  document.getElementById("btn-save-proxy").onclick = async () => {
    await invoke("update_settings", { patch: { proxy: document.getElementById("inp-proxy").value } });
    showToast(t("saved_toast"));
  };
  document.getElementById("btn-save-token").onclick = async () => {
    accountData = null;
    await invoke("update_settings", { patch: { oauth_token: document.getElementById("inp-token").value } });
    showToast(t("saved_toast"));
  };
}

function toggleRow(key, title, desc, checked) {
  return `<div class="setting-card">
    <div class="setting-info"><span class="setting-title">${title}</span><span class="setting-desc">${desc}</span></div>
    <label class="switch"><input type="checkbox" data-toggle="${key}" ${checked ? "checked" : ""}><span class="slider"></span></label>
  </div>`;
}

// ── Right Drawer (Lyrics / Up Next) ──────────────────────────────────────────
function renderDrawer() {
  const drawer = document.getElementById("drawer");
  drawer.classList.toggle("hidden", !drawerOpen);
  if (!drawerOpen) return;

  document.querySelectorAll("#drawer-seg .seg-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.tab === drawerTab);
  });

  const body = document.getElementById("drawer-body");
  if (drawerTab === "queue") {
    renderTrackListRows(appState?.queue || [], body, { isQueue: true, compact: true, emptyText: t("empty_queue") });
    return;
  }

  const tr = appState?.current_track;
  if (!tr) {
    body.innerHTML = `<div class="empty-state"><p>${t("play_first_lyrics")}</p></div>`;
    return;
  }
  if (lyricsState.trackId !== tr.id) {
    loadLyricsFor(tr);
  }
  if (lyricsState.loading) {
    body.innerHTML = `<div class="empty-state"><p>${t("loading")}</p></div>`;
    return;
  }
  if (lyricsState.error || !lyricsState.data) {
    body.innerHTML = `<div class="empty-state"><p>${t("lyrics_not_found")}</p></div>`;
    return;
  }

  const d = lyricsState.data;
  if (d.synced && d.synced.length > 0) {
    const offSec = (lyricsOffsetMs / 1000).toFixed(1);
    const sign = lyricsOffsetMs > 0 ? "+" : "";
    body.innerHTML = `
      <div class="lyrics-sync-bar">
        <button id="btn-lyr-minus" class="btn-glass sm" title="Earlier">-0.5s</button>
        <button id="btn-lyr-reset" class="btn-glass sm" title="Reset sync">${sign}${offSec}s</button>
        <button id="btn-lyr-plus" class="btn-glass sm" title="Later">+0.5s</button>
      </div>
      <div class="lyrics-container" id="lyrics-list">${d.synced.map((l, i) =>
        `<div class="lyric-line" data-lidx="${i}" data-ms="${l.time_ms}">${esc(l.text || "♪")}</div>`
      ).join("")}</div>`;
    document.getElementById("btn-lyr-minus").onclick = () => { lyricsOffsetMs -= 500; renderDrawer(); };
    document.getElementById("btn-lyr-reset").onclick = () => { lyricsOffsetMs = 0; renderDrawer(); };
    document.getElementById("btn-lyr-plus").onclick = () => { lyricsOffsetMs += 500; renderDrawer(); };
    body.querySelectorAll(".lyric-line").forEach(el => {
      el.onclick = () => invoke("seek", { ms: Math.max(0, Number(el.dataset.ms) - lyricsOffsetMs) });
    });
    updateActiveLyricLine();
  } else {
    body.innerHTML = `<div class="lyrics-container">${(d.plain || []).map(l =>
      `<div class="lyric-line" style="color:rgba(255,255,255,0.78);cursor:default">${esc(l || " ")}</div>`
    ).join("")}</div>`;
  }
}

let lyricsOffsetMs = 0;

function updateActiveLyricLine() {
  if (!drawerOpen || drawerTab !== "lyrics" || !lyricsState.data?.synced?.length) return;
  const list = document.getElementById("lyrics-list");
  if (!list) return;
  const synced = lyricsState.data.synced;
  // +300ms visual lead compensates for smooth-scroll animation & frame latency
  const effectiveMs = currentPosMs + 300 + lyricsOffsetMs;
  let active = 0;
  for (let i = synced.length - 1; i >= 0; i--) {
    if (synced[i].time_ms <= effectiveMs) {
      active = i;
      break;
    }
  }
  const prev = list.querySelector(".lyric-line.active");
  const next = list.querySelector(`.lyric-line[data-lidx="${active}"]`);
  if (prev !== next) {
    if (prev) prev.classList.remove("active");
    if (next) {
      next.classList.add("active");
      next.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }
}

async function loadLyricsFor(track) {
  lyricsOffsetMs = 0;
  lyricsState = { trackId: track.id, loading: true, data: null, error: null };
  renderDrawer();
  try {
    const data = await invoke("fetch_lyrics", {
      artist: track.artist,
      title: track.title,
      durationMs: track.duration_ms || null,
    });
    if (lyricsState.trackId === track.id) {
      lyricsState = { trackId: track.id, loading: false, data, error: null };
      renderDrawer();
    }
  } catch (err) {
    if (lyricsState.trackId === track.id) {
      lyricsState = { trackId: track.id, loading: false, data: null, error: String(err) };
      renderDrawer();
    }
  }
}

// ── 60 FPS Canvas Visualizer (Waveform / FFT Spectrum) ───────────────────────
function drawVisualizer() {
  const canvas = document.getElementById("viz-canvas");
  if (!canvas || !appState) return;
  const rect = canvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const dpr = window.devicePixelRatio || 1;
  const w = Math.floor(rect.width * dpr);
  const h = Math.floor(rect.height * dpr);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }

  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, w, h);

  const dur = appState.current_track?.duration_ms || 0;
  const shownMs = isDraggingSeek ? dragPreviewMs : currentPosMs;
  const progress = dur > 0 ? Math.min(1, Math.max(0, shownMs / dur)) : 0;

  if (appState.config.visualizer_spectrum) {
    // 32-band real-time FFT spectrum
    const bars = spectrumBars;
    const count = bars.length;
    const gap = Math.max(2, Math.floor(w * 0.006));
    const barW = Math.max(2, (w - gap * (count - 1)) / count);
    for (let i = 0; i < count; i++) {
      const ratio = i / count;
      const lvl = Math.max(4, bars[i] || 0) / 100;
      const bh = Math.max(3 * dpr, lvl * (h - 2 * dpr));
      const x = i * (barW + gap);
      ctx.fillStyle = ratio <= progress ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.28)";
      ctx.beginPath();
      ctx.roundRect(x, h - bh, barW, bh, 2 * dpr);
      ctx.fill();
    }
    return;
  }

  // SoundCloud-style Waveform
  const peaks = appState.waveform_peaks || [];
  if (peaks.length === 0) {
    // Clean Apple Music pill scrubber fallback
    const cy = h / 2;
    const th = 4 * dpr;
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.beginPath();
    ctx.roundRect(0, cy - th / 2, w, th, th / 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.roundRect(0, cy - th / 2, w * progress, th, th / 2);
    ctx.fill();
    return;
  }

  const barsCount = Math.min(peaks.length, Math.max(36, Math.floor(rect.width / 4)));
  const gap = 1.5 * dpr;
  const barW = Math.max(1.5 * dpr, (w - gap * (barsCount - 1)) / barsCount);
  const midY = h * 0.68;

  for (let i = 0; i < barsCount; i++) {
    const pIdx = Math.floor((i * peaks.length) / barsCount);
    const val = Math.max(8, peaks[pIdx] || 10) / 100;
    const topH = val * (midY - 2 * dpr);
    const botH = val * (h - midY - 1 * dpr);
    const x = i * (barW + gap);
    const played = (i / barsCount) <= progress;

    ctx.fillStyle = played ? "rgba(255,255,255,0.94)" : "rgba(255,255,255,0.25)";
    ctx.fillRect(x, midY - topH, barW, topH);
    ctx.fillStyle = played ? "rgba(255,255,255,0.42)" : "rgba(255,255,255,0.12)";
    ctx.fillRect(x, midY + 1 * dpr, barW, botH);
  }
}

// ── Modals ───────────────────────────────────────────────────────────────────
function openModal(title, bodyHtml) {
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-body").innerHTML = bodyHtml;
  document.getElementById("modal-backdrop").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal-backdrop").classList.add("hidden");
}

function openUrlModal() {
  openModal(t("modal_url_title"), `
    <input id="m-url-inp" class="modal-input" placeholder="${t("modal_url_ph")}" />
    <div class="modal-actions">
      <button id="m-cancel" class="btn-glass sm">${t("cancel")}</button>
      <button id="m-ok" class="btn-primary sm">${t("open")}</button>
    </div>
  `);
  const inp = document.getElementById("m-url-inp");
  inp.focus();
  const submit = async () => {
    const url = inp.value.trim();
    if (!url) return;
    closeModal();
    showToast(t("loading"));
    try {
      const res = await invoke("resolve_url", { url });
      if (res.kind === "Track") {
        await invoke("play_list", { tracks: [res.data], startIndex: 0 });
      } else if (res.kind === "Playlist") {
        drillDown = { title: res.data.title, tracks: res.data.tracks };
        switchView("search");
        if (res.data.tracks.length) invoke("play_list", { tracks: res.data.tracks, startIndex: 0 });
      } else if (res.kind === "Artist") {
        drillDown = { title: res.data[0].username, tracks: res.data[1] };
        switchView("search");
      }
    } catch (err) {
      showToast(String(err));
    }
  };
  document.getElementById("m-cancel").onclick = closeModal;
  document.getElementById("m-ok").onclick = submit;
  inp.onkeydown = e => { if (e.key === "Enter") submit(); };
}

function openNewPlaylistModal() {
  openModal(t("modal_pl_title"), `
    <input id="m-pl-inp" class="modal-input" placeholder="${t("modal_pl_ph")}" />
    <div class="modal-actions">
      <button id="m-cancel" class="btn-glass sm">${t("cancel")}</button>
      <button id="m-ok" class="btn-primary sm">${t("create")}</button>
    </div>
  `);
  const inp = document.getElementById("m-pl-inp");
  inp.focus();
  const submit = async () => {
    const title = inp.value.trim();
    if (!title) return;
    await invoke("create_local_playlist", { title });
    closeModal();
    await refreshLibrary();
    showToast(`+ ${title}`);
  };
  document.getElementById("m-cancel").onclick = closeModal;
  document.getElementById("m-ok").onclick = submit;
  inp.onkeydown = e => { if (e.key === "Enter") submit(); };
}

function openAddToPlaylistModal(track) {
  const pls = libraryData.local_playlists || [];
  if (!pls.length) {
    openNewPlaylistModal();
    return;
  }
  openModal(t("modal_add_pl_title"), `
    <div class="track-list">${pls.map((p, i) => `
      <div class="track-row" data-pick-pl="${i}">
        <div class="track-info"><div class="track-title">♫ ${esc(p.title)}</div><div class="track-artist">${p.tracks.length} ${t("tracks_count")}</div></div>
      </div>
    `).join("")}</div>
  `);
  document.querySelectorAll("[data-pick-pl]").forEach(r => {
    r.onclick = async () => {
      const idx = Number(r.dataset.pickPl);
      await invoke("add_to_local_playlist", { playlistIdx: idx, track });
      closeModal();
      await refreshLibrary();
      showToast(`+ ${pls[idx].title}`);
    };
  });
}

// ── Navigation & Actions ─────────────────────────────────────────────────────
function switchView(name) {
  activeView = name;
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.view === name));
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === `view-${name}`));
  renderActiveView();
}

function renderActiveView() {
  if (activeView === "search") renderSearchView();
  else if (activeView === "library") renderLibraryView();
  else if (activeView === "queue") renderQueueView();
  else if (activeView === "account") renderAccountView();
  else if (activeView === "settings") renderSettingsView();
}

function renderAll() {
  applyI18n();
  renderPlayer();
  renderSidebarPlaylists();
  renderActiveView();
  renderDrawer();
}

async function doSearch() {
  const q = document.getElementById("search-input").value.trim();
  if (!q) return;
  drillDown = null;
  document.getElementById("search-results").innerHTML = `<div class="empty-state"><p>${t("searching")}</p></div>`;
  try {
    searchResults = await invoke("search", { query: q, kind: searchKind });
    renderSearchView();
  } catch (err) {
    showToast(String(err));
    document.getElementById("search-results").innerHTML = `<div class="empty-state"><p>${esc(String(err))}</p></div>`;
  }
}

async function refreshLibrary() {
  libraryData = await invoke("get_library");
  renderSidebarPlaylists();
  if (activeView === "library") renderLibraryView();
}

async function loadAccount() {
  try {
    accountData = await invoke("sync_account");
    if (activeView === "account") renderAccountView();
  } catch (err) {
    showToast(String(err));
  }
}

// ── Event Wiring ─────────────────────────────────────────────────────────────
function initEvents() {
  document.querySelectorAll(".nav-btn").forEach(b => {
    b.onclick = () => switchView(b.dataset.view);
  });

  const sInp = document.getElementById("search-input");
  const sClear = document.getElementById("btn-search-clear");
  sInp.addEventListener("input", () => sClear.classList.toggle("hidden", !sInp.value));
  sInp.addEventListener("keydown", e => { if (e.key === "Enter") doSearch(); });
  sClear.onclick = () => { sInp.value = ""; sClear.classList.add("hidden"); searchResults = null; drillDown = null; renderSearchView(); sInp.focus(); };

  document.querySelectorAll("#search-kind-seg .seg-btn").forEach(b => {
    b.onclick = () => {
      searchKind = b.dataset.kind;
      document.querySelectorAll("#search-kind-seg .seg-btn").forEach(x => x.classList.toggle("active", x === b));
      if (sInp.value.trim()) doSearch();
    };
  });

  document.getElementById("btn-drilldown-back").onclick = () => { drillDown = null; renderSearchView(); };
  document.getElementById("btn-drilldown-downloadall").onclick = () => {
    if (drillDown?.tracks?.length) startBatchDownload(drillDown.tracks, drillDown.title);
  };
  document.getElementById("btn-drilldown-playall").onclick = () => {
    if (drillDown?.tracks?.length) invoke("play_list", { tracks: drillDown.tracks, startIndex: 0 });
  };

  document.querySelectorAll("#library-seg .seg-btn").forEach(b => {
    b.onclick = async () => {
      librarySection = b.dataset.sec;
      openedLocalPlIdx = null;
      if (librarySection === "downloaded") {
        downloadedTracks = await invoke("get_downloaded_tracks");
        downloadedKeys = new Set(await invoke("get_downloaded_keys"));
      }
      renderLibraryView();
    };
  });
  document.getElementById("btn-lib-downloadall").onclick = () => {
    if (librarySection === "likes") startBatchDownload(libraryData.local_likes || [], "Likes");
    else if (librarySection === "history") startBatchDownload((libraryData.history || []).map(h => h.track), "History");
  };

  document.querySelectorAll("#account-seg .seg-btn").forEach(b => {
    b.onclick = () => {
      accountSection = b.dataset.sec;
      openedAccountPl = null;
      document.querySelectorAll("#account-seg .seg-btn").forEach(x => x.classList.toggle("active", x === b));
      renderAccountView();
    };
  });
  document.getElementById("btn-account-downloadall").onclick = () => {
    if (accountData?.likes?.length) startBatchDownload(accountData.likes, "SoundCloud Likes");
  };
  document.getElementById("btn-account-sync").onclick = () => { accountData = null; loadAccount(); };

  document.getElementById("btn-queue-downloadall").onclick = () => {
    if (appState?.queue?.length) startBatchDownload(appState.queue, "Queue");
  };
  document.getElementById("btn-queue-clear").onclick = () => invoke("queue_clear");
  document.getElementById("btn-dl-folder").onclick = () => invoke("open_downloads_folder", { subfolder: lastDownloadFolder });
  document.getElementById("btn-dl-cancel").onclick = () => invoke("cancel_batch_download");
  document.getElementById("btn-open-url").onclick = openUrlModal;
  document.getElementById("btn-new-playlist").onclick = openNewPlaylistModal;
  document.getElementById("modal-close").onclick = closeModal;
  document.getElementById("modal-backdrop").onclick = e => { if (e.target.id === "modal-backdrop") closeModal(); };

  // Player controls
  document.getElementById("btn-play").onclick = () => invoke("toggle_play_pause");
  document.getElementById("btn-next").onclick = () => invoke("next_track");
  document.getElementById("btn-prev").onclick = () => invoke("prev_track");
  document.getElementById("btn-shuffle").onclick = () => invoke("toggle_shuffle");
  document.getElementById("btn-repeat").onclick = () => invoke("cycle_repeat");
  document.getElementById("btn-eq").onclick = async () => {
    const lbl = await invoke("cycle_eq");
    showToast(`EQ: ${lbl}`);
  };
  document.getElementById("btn-viz").onclick = () => {
    if (!appState) return;
    invoke("update_settings", { patch: { visualizer_spectrum: !appState.config.visualizer_spectrum } });
  };
  document.getElementById("btn-player-like").onclick = () => {
    if (appState?.current_track) invoke("toggle_like", { track: appState.current_track });
  };
  document.getElementById("btn-player-save").onclick = () => {
    if (!appState?.current_track) return;
    showToast(`⤓ ${appState.current_track.title}...`);
    invoke("export_track", { track: appState.current_track }).catch(err => showToast(String(err)));
  };
  document.getElementById("btn-lyrics").onclick = () => {
    if (document.body.classList.contains("focus-mode")) {
      const opening = !document.body.classList.contains("focus-lyrics");
      document.body.classList.toggle("focus-lyrics", opening);
      drawerOpen = opening;
      drawerTab = "lyrics";
      renderDrawer();
      setTimeout(resizeCanvas, 60);
      return;
    }
    drawerOpen = !(drawerOpen && drawerTab === "lyrics");
    drawerTab = "lyrics";
    renderDrawer();
  };
  document.getElementById("btn-drawer-queue").onclick = () => {
    drawerOpen = !(drawerOpen && drawerTab === "queue");
    drawerTab = "queue";
    renderDrawer();
  };
  document.getElementById("route-badge").onclick = async () => {
    showToast(t("reconnecting"));
    try {
      await invoke("reconnect");
    } catch (err) {
      showToast(String(err));
    }
  };
  document.getElementById("player-cover").ondblclick = () => {
    if (appState?.mini_mode) invoke("toggle_mini_player");
  };
  document.getElementById("btn-drawer-close").onclick = () => {
    drawerOpen = false;
    document.body.classList.remove("focus-lyrics");
    renderDrawer();
    if (document.body.classList.contains("focus-mode")) {
      setTimeout(resizeCanvas, 60);
    }
  };
  document.querySelectorAll("#drawer-seg .seg-btn").forEach(b => {
    b.onclick = () => { drawerTab = b.dataset.tab; renderDrawer(); };
  });

  document.getElementById("btn-mini").onclick = () => invoke("toggle_mini_player");
  document.getElementById("btn-tray").onclick = () => invoke("hide_to_tray");

  // Desktop Fullscreen Listening / Focus Mode (click current track cover to enter, ← or Esc to exit)
  const enterFocusMode = () => {
    if (window.innerWidth <= 768) return;
    if (document.body.classList.contains("mini-mode")) return;
    if (!appState?.current_track) return;
    document.body.classList.add("focus-mode");
    drawerOpen = false;
    document.body.classList.remove("focus-lyrics");
    renderDrawer();
    renderPlayer();
    setTimeout(resizeCanvas, 50);
  };
  const exitFocusMode = () => {
    if (!document.body.classList.contains("focus-mode")) return;
    document.body.classList.remove("focus-mode", "focus-lyrics");
    drawerOpen = false;
    renderDrawer();
    renderPlayer();
    setTimeout(resizeCanvas, 50);
  };
  const playerCoverEl = document.getElementById("player-cover");
  if (playerCoverEl) {
    playerCoverEl.addEventListener("click", (e) => {
      if (window.innerWidth <= 768) return;
      e.stopPropagation();
      if (!document.body.classList.contains("focus-mode")) {
        enterFocusMode();
      }
    });
  }
  const btnFocusExit = document.getElementById("btn-focus-exit");
  if (btnFocusExit) {
    btnFocusExit.onclick = () => exitFocusMode();
  }

  // Mobile fullscreen Now Playing toggle
  const playerLeft = document.querySelector("#player-bar .player-left");
  if (playerLeft) {
    playerLeft.addEventListener("click", (e) => {
      if (window.innerWidth > 768) return;
      if (e.target.closest("button")) return;
      if (!document.body.classList.contains("mobile-player-open")) {
        document.body.classList.add("mobile-player-open");
        setTimeout(resizeCanvas, 50);
      }
    });
  }
  const btnMobileCollapse = document.getElementById("btn-mobile-collapse");
  if (btnMobileCollapse) {
    btnMobileCollapse.onclick = () => {
      document.body.classList.remove("mobile-player-open");
      setTimeout(resizeCanvas, 50);
    };
  }

  const volSlider = document.getElementById("vol-slider");
  volSlider.oninput = () => invoke("set_volume", { volume: Number(volSlider.value) / 100 });
  document.querySelector(".player-right").addEventListener("wheel", e => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.05 : -0.05;
    const next = Math.min(1, Math.max(0, (appState?.config?.volume ?? 0.8) + delta));
    invoke("set_volume", { volume: next });
  }, { passive: false });
  document.getElementById("btn-mute").onclick = () => {
    const cur = appState?.config?.volume ?? 0.8;
    if (cur > 0) { lastMutedVol = cur; invoke("set_volume", { volume: 0 }); }
    else invoke("set_volume", { volume: lastMutedVol || 0.8 });
  };

  // Click / Drag seek on Canvas visualizer (preview at 60fps, single seek RPC on release!)
  const vizWrap = document.getElementById("viz-wrap");
  const hoverTip = document.getElementById("viz-hover-time");
  const ratioFromEv = (e) => {
    const r = vizWrap.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
  };
  vizWrap.addEventListener("pointerdown", e => {
    const dur = appState?.current_track?.duration_ms || 0;
    if (dur <= 0) return;
    isDraggingSeek = true;
    try { vizWrap.setPointerCapture(e.pointerId); } catch (_) {}
    dragPreviewMs = Math.round(dur * ratioFromEv(e));
    document.getElementById("time-cur").textContent = fmtMs(dragPreviewMs);
    drawVisualizer();
  });
  const finishSeekDrag = (commit) => {
    if (!isDraggingSeek) return;
    isDraggingSeek = false;
    if (commit) {
      currentPosMs = dragPreviewMs;
      invoke("seek", { ms: dragPreviewMs });
    }
    drawVisualizer();
  };
  window.addEventListener("pointerup", () => finishSeekDrag(true));
  window.addEventListener("pointercancel", () => finishSeekDrag(false));
  window.addEventListener("blur", () => finishSeekDrag(false));
  vizWrap.addEventListener("pointermove", e => {
    const dur = appState?.current_track?.duration_ms || 0;
    if (dur <= 0) return;
    const ratio = ratioFromEv(e);
    hoverTip.textContent = fmtMs(dur * ratio);
    hoverTip.style.left = `${ratio * 100}%`;
    hoverTip.classList.remove("hidden");
    if (isDraggingSeek) {
      dragPreviewMs = Math.round(dur * ratio);
      document.getElementById("time-cur").textContent = fmtMs(dragPreviewMs);
      drawVisualizer();
    }
  });
  vizWrap.addEventListener("pointerleave", () => hoverTip.classList.add("hidden"));

  // Global customizable keyboard + Numpad shortcuts (works in RU & EN layouts via e.code!)
  window.addEventListener("keydown", async e => {
    if (recordingHotkeyAction) {
      e.preventDefault();
      e.stopPropagation();
      if (e.code === "Escape") {
        recordingHotkeyAction = null;
        renderSettingsView();
        return;
      }
      if (["ShiftLeft", "ShiftRight", "ControlLeft", "ControlRight", "AltLeft", "AltRight", "MetaLeft", "MetaRight"].includes(e.code)) {
        return;
      }
      const nextHk = { ...getHotkeys(), [recordingHotkeyAction]: e.code };
      recordingHotkeyAction = null;
      await invoke("update_settings", { patch: { hotkeys: nextHk } });
      showToast(`${t("saved_toast")}: ${fmtKeyCode(e.code)}`);
      renderSettingsView();
      return;
    }

    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") {
      if (e.key === "Escape") document.activeElement.blur();
      return;
    }
    if (e.key === "Escape" && document.body.classList.contains("focus-mode")) {
      exitFocusMode();
      return;
    }

    if (e.code === "Escape") {
      if (!document.getElementById("modal-backdrop").classList.contains("hidden")) closeModal();
      else if (appState?.mini_mode) invoke("toggle_mini_player");
      return;
    }

    const hk = getHotkeys();
    const code = e.code;

    if (code === hk.play_pause || code === "Numpad0") { e.preventDefault(); invoke("toggle_play_pause"); }
    else if (code === hk.seek_forward || code === "Numpad6") {
      const dur = appState?.current_track?.duration_ms || 0;
      if (dur) invoke("seek", { ms: Math.min(dur, currentPosMs + 5000) });
    } else if (code === hk.seek_backward || code === "Numpad4" || code === "Numpad8") {
      invoke("seek", { ms: Math.max(0, currentPosMs - 5000) });
    } else if (code === hk.next_track) invoke("next_track");
    else if (code === hk.prev_track) invoke("prev_track");
    else if (code === hk.vol_up) invoke("set_volume", { volume: Math.min(1, (appState?.config?.volume ?? 0.8) + 0.05) });
    else if (code === hk.vol_down) invoke("set_volume", { volume: Math.max(0, (appState?.config?.volume ?? 0.8) - 0.05) });
    else if (code === hk.toggle_shuffle) invoke("toggle_shuffle");
    else if (code === hk.cycle_repeat) invoke("cycle_repeat");
    else if (code === hk.focus_search || code === "NumpadDivide") { e.preventDefault(); switchView("search"); sInp.focus(); }
    else if (code === hk.toggle_viz) invoke("update_settings", { patch: { visualizer_spectrum: !appState?.config?.visualizer_spectrum } });
    else if (code === hk.cycle_eq) invoke("cycle_eq");
    else if (code === hk.toggle_mini) invoke("toggle_mini_player");
    else if (code === hk.toggle_lyrics) { drawerOpen = !drawerOpen; drawerTab = "lyrics"; renderDrawer(); }
    else if (code === "KeyU") openUrlModal();
  });

  window.addEventListener("resize", drawVisualizer);
}

/// In-place lightweight DOM patch for playing/liked states (zero scroll reset, zero flicker!).
function patchPlayingAndLikedInPlace() {
  if (!appState) return;
  const curId = String(appState.current_track?.id ?? "");
  const isPlaying = appState.status === "Playing";
  const likedSet = new Set((appState.liked_ids || []).map(String));

  document.querySelectorAll(".media-card[data-tid]").forEach(card => {
    const tid = card.dataset.tid;
    const active = tid === curId;
    card.classList.toggle("playing", active);
    const fab = card.querySelector(".card-play-fab");
    if (fab) fab.textContent = active && isPlaying ? "❚❚" : "▶";
    const lb = card.querySelector('[data-act="like"]');
    if (lb) {
      const lk = likedSet.has(tid);
      lb.classList.toggle("liked", lk);
      lb.textContent = lk ? "♥" : "♡";
    }
  });

  document.querySelectorAll(".track-row[data-tid]").forEach(row => {
    const tid = row.dataset.tid;
    const isQueueRow = row.dataset.isQueue === "1";
    const active = isQueueRow
      ? Number(row.dataset.idx) === appState.current_index
      : tid === curId;
    row.classList.toggle("playing", active);
    const idxEl = row.querySelector(".track-idx");
    if (idxEl) idxEl.textContent = active ? "▶" : String(Number(row.dataset.idx) + 1);
    const lb = row.querySelector('[data-act="like"]');
    if (lb) {
      const lk = likedSet.has(tid);
      lb.classList.toggle("liked", lk);
      lb.textContent = lk ? "♥" : "♡";
    }
  });
}

// ── Bootstrap ────────────────────────────────────────────────────────────────
async function boot() {
  initEvents();
  appState = await invoke("get_state");
  currentPosMs = appState.position_ms || 0;
  libraryData = await invoke("get_library");
  downloadedKeys = new Set((await invoke("get_downloaded_keys")) || []);
  renderAll();

  await listen("state:changed", async (ev) => {
    const prevTrackId = appState?.current_track?.id;
    const prevQueueLen = appState?.queue?.length ?? 0;
    const prevLang = appState?.config?.language;
    appState = ev.payload;
    if (appState?.current_track?.id !== prevTrackId) {
      isDraggingSeek = false;
    }
    if (!isDraggingSeek) {
      currentPosMs = appState.position_ms || 0;
      document.getElementById("time-cur").textContent = fmtMs(currentPosMs);
    }
    if (prevLang !== appState.config.language) applyI18n();
    renderPlayer();

    // Patch playing/liked states in-place without resetting scroll or wiping Settings inputs!
    patchPlayingAndLikedInPlace();

    if (activeView === "queue" && prevQueueLen !== appState.queue.length) {
      renderQueueView();
    } else if (activeView === "settings" && document.activeElement?.tagName !== "INPUT") {
      renderSettingsView();
    }

    if (drawerOpen) {
      if (drawerTab === "queue" && prevQueueLen !== appState.queue.length) renderDrawer();
      else if (drawerTab === "lyrics" && prevTrackId !== appState?.current_track?.id) renderDrawer();
    }
    if (prevTrackId !== appState?.current_track?.id) {
      libraryData = await invoke("get_library");
      renderSidebarPlaylists();
      if (activeView === "library" && librarySection === "history") renderLibraryView();
    }
  });

  await listen("player:tick", (ev) => {
    const p = ev.payload;
    if (appState && p.status) appState.status = p.status;
    if (p.spectrum_bars) spectrumBars = p.spectrum_bars;
    if (!isDraggingSeek) {
      currentPosMs = p.position_ms || 0;
      document.getElementById("time-cur").textContent = fmtMs(currentPosMs);
    }
    drawVisualizer();
    updateActiveLyricLine();
  });

  await listen("download:progress", (ev) => updateDownloadBar(ev.payload));
  await listen("app:toast", (ev) => showToast(ev.payload));
}

boot();
