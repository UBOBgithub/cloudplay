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
    paste_url: "Открыть URL",
    local_playlists: "Плейлисты",
    search_placeholder: "Треки, плейлисты, исполнители...",
    tracks: "Треки",
    playlists: "Плейлисты",
    artists: "Исполнители",
    back: "Назад",
    play_all: "Играть всё",
    download_all: "Скачать всё",
    open_folder: "Открыть папку",
    downloading_label: "Загрузка",
    download_done: "Загрузка завершена",
    set_downloads: "Папка загрузок",
    set_downloads_desc: "Скачанные треки и плейлисты хранятся в Music\\cloudplay",
    lib_likes: "Лайки",
    lib_history: "История",
    lib_downloaded: "Скачанные",
    empty_downloaded: "Нет скачанных треков",
    badge_pc: "Локально",
    set_hotkeys: "Горячие клавиши",
    set_hotkeys_desc: "Нажмите на клавишу для переназначения (не зависит от раскладки)",
    reset_hotkeys: "Сбросить",
    press_key: "Нажмите клавишу...",
    hk_play_pause: "Воспроизведение / Пауза",
    hk_next_track: "Следующий трек",
    hk_prev_track: "Предыдущий трек",
    hk_seek_forward: "Перемотка +5 с",
    hk_seek_backward: "Перемотка −5 с",
    hk_vol_up: "Громкость +",
    hk_vol_down: "Громкость −",
    hk_toggle_shuffle: "Перемешать",
    hk_cycle_repeat: "Режим повтора",
    hk_cycle_eq: "Эквалайзер",
    hk_toggle_viz: "Визуализатор",
    hk_toggle_lyrics: "Текст песни",
    hk_toggle_mini: "Мини-плеер",
    hk_focus_search: "Фокус на поиск",
    clear_queue: "Очистить",
    sync: "Обновить",
    lyrics: "Текст",
    up_next: "Далее",
    nothing_playing: "Не воспроизводится",
    empty_search_h: "Поиск по SoundCloud",
    empty_search_p: "Введите название трека, плейлиста или исполнителя",
    quick_genres: "Жанры",
    recently_played: "Недавно прослушанное",
    reconnecting: "Подключение...",
    empty_queue: "Очередь пуста",
    empty_likes: "Нет понравившихся треков",
    empty_history: "История пуста",
    empty_playlists: "Нет локальных плейлистов",
    guest_title: "Вход не выполнен",
    guest_desc: "Для синхронизации лайков и плейлистов SoundCloud укажите cookie oauth_token в настройках.",
    open_settings: "Настройки",
    searching: "Поиск...",
    loading: "Загрузка...",
    no_results: "Ничего не найдено",
    tracks_count: "треков",
    followers: "подписчиков",
    modal_url_title: "Открыть ссылку SoundCloud",
    modal_url_ph: "https://soundcloud.com/artist/track",
    modal_pl_title: "Новый плейлист",
    modal_pl_ph: "Название плейлиста",
    modal_add_pl_title: "Добавить в плейлист",
    cancel: "Отмена",
    open: "Открыть",
    create: "Создать",
    save: "Сохранить",
    saved_toast: "Сохранено",
    set_lang: "Язык",
    set_lang_desc: "Русский / English",
    set_tray: "Сворачивать в трей при закрытии",
    set_tray_desc: "Воспроизведение продолжится в фоне; выход через меню трея",
    set_autoplay: "Автовоспроизведение похожих",
    set_autoplay_desc: "Добавлять похожие треки после окончания очереди",
    set_eq: "Эквалайзер (5 полос)",
    set_eq_desc: "Пресет обработки звука (клавиша E)",
    set_norm: "Нормализация громкости",
    set_norm_desc: "Выравнивание громкости с мягким лимитером",
    set_viz: "Визуализатор",
    set_viz_desc: "Волна или 32-полосный FFT-спектр (клавиша V)",
    set_skip_go: "Пропускать Go+ превью",
    set_skip_go_desc: "Автоматически пропускать 30-секундные ознакомительные треки",
    set_cache: "Кэш на диске",
    set_cache_desc: "Хранить прослушанные треки локально",
    clear_cache: "Очистить кэш",
    set_discord: "Discord Rich Presence",
    set_discord_desc: "Отображать текущий трек в статусе Discord",
    set_dpi: "DPI Bypass (DoH + TLS split)",
    set_dpi_desc: "Автоматический обход при блокировке API",
    set_proxy: "Прокси (HTTP / SOCKS5)",
    set_proxy_desc: "Пусто для автоопределения (например, socks5h://127.0.0.1:1080)",
    set_token: "SoundCloud oauth_token",
    set_token_desc: "Cookie oauth_token для синхронизации аккаунта",
    lyrics_not_found: "Текст не найден",
    play_first_lyrics: "Включите трек для отображения текста",
    now_playing: "Сейчас",
    next_in_queue: "Следующий в очереди",
    filter_placeholder: "Фильтр по названию или артисту...",
    shuffle_play: "Вперемешку",
    set_crossfade: "Плавный переход (Crossfade)",
    set_crossfade_desc: "Плавное затухание в конце и нарастание в начале трека",
    set_output: "Устройство вывода звука",
    set_output_desc: "Наушники, колонки или ЦАП (переключается сразу)",
    output_default: "По умолчанию (система)",
    off: "Выкл",
    dur_h: "ч",
    dur_m: "мин",
  },
  en: {
    nav_search: "Search",
    nav_library: "Library",
    nav_queue: "Queue",
    nav_account: "Account",
    nav_settings: "Settings",
    paste_url: "Open URL",
    local_playlists: "Playlists",
    search_placeholder: "Tracks, playlists, artists...",
    tracks: "Tracks",
    playlists: "Playlists",
    artists: "Artists",
    back: "Back",
    play_all: "Play All",
    download_all: "Download All",
    open_folder: "Open Folder",
    downloading_label: "Downloading",
    download_done: "Download complete",
    set_downloads: "Downloads Folder",
    set_downloads_desc: "Downloaded tracks and playlists are stored in Music\\cloudplay",
    lib_likes: "Likes",
    lib_history: "History",
    lib_downloaded: "Downloaded",
    empty_downloaded: "No downloaded tracks",
    badge_pc: "Local",
    set_hotkeys: "Hotkeys",
    set_hotkeys_desc: "Click a key to rebind (layout-independent)",
    reset_hotkeys: "Reset",
    press_key: "Press a key...",
    hk_play_pause: "Play / Pause",
    hk_next_track: "Next Track",
    hk_prev_track: "Previous Track",
    hk_seek_forward: "Seek +5s",
    hk_seek_backward: "Seek −5s",
    hk_vol_up: "Volume +",
    hk_vol_down: "Volume −",
    hk_toggle_shuffle: "Shuffle",
    hk_cycle_repeat: "Repeat",
    hk_cycle_eq: "Equalizer",
    hk_toggle_viz: "Visualizer",
    hk_toggle_lyrics: "Lyrics",
    hk_toggle_mini: "Mini-Player",
    hk_focus_search: "Focus Search",
    clear_queue: "Clear",
    sync: "Refresh",
    lyrics: "Lyrics",
    up_next: "Up Next",
    nothing_playing: "Not playing",
    empty_search_h: "Search SoundCloud",
    empty_search_p: "Enter a track, playlist, or artist name",
    quick_genres: "Genres",
    recently_played: "Recently Played",
    reconnecting: "Connecting...",
    empty_queue: "Queue is empty",
    empty_likes: "No liked tracks",
    empty_history: "History is empty",
    empty_playlists: "No local playlists",
    guest_title: "Not signed in",
    guest_desc: "To sync SoundCloud likes and playlists, set your oauth_token cookie in Settings.",
    open_settings: "Settings",
    searching: "Searching...",
    loading: "Loading...",
    no_results: "No results",
    tracks_count: "tracks",
    followers: "followers",
    modal_url_title: "Open SoundCloud URL",
    modal_url_ph: "https://soundcloud.com/artist/track",
    modal_pl_title: "New Playlist",
    modal_pl_ph: "Playlist name",
    modal_add_pl_title: "Add to Playlist",
    cancel: "Cancel",
    open: "Open",
    create: "Create",
    save: "Save",
    saved_toast: "Saved",
    set_lang: "Language",
    set_lang_desc: "Russian / English",
    set_tray: "Minimize to tray on close",
    set_tray_desc: "Keep playing in background; quit from the tray menu",
    set_autoplay: "Autoplay related tracks",
    set_autoplay_desc: "Queue related tracks when playback reaches the end",
    set_eq: "5-Band Equalizer",
    set_eq_desc: "Audio EQ preset (key E)",
    set_norm: "Volume normalization",
    set_norm_desc: "RMS loudness leveling with soft limiter",
    set_viz: "Visualizer",
    set_viz_desc: "Waveform or 32-band FFT spectrum (key V)",
    set_skip_go: "Skip Go+ previews",
    set_skip_go_desc: "Automatically skip 30-second preview tracks",
    set_cache: "Disk cache",
    set_cache_desc: "Store played tracks locally",
    clear_cache: "Clear Cache",
    set_discord: "Discord Rich Presence",
    set_discord_desc: "Show active track in Discord status",
    set_dpi: "DPI Bypass (DoH + TLS split)",
    set_dpi_desc: "Automatic bypass when ISP blocks API",
    set_proxy: "Proxy (HTTP / SOCKS5)",
    set_proxy_desc: "Leave empty for auto (e.g. socks5h://127.0.0.1:1080)",
    set_token: "SoundCloud oauth_token",
    set_token_desc: "Browser oauth_token cookie for account sync",
    lyrics_not_found: "Lyrics not found",
    play_first_lyrics: "Play a track to view lyrics",
    now_playing: "Now",
    next_in_queue: "Next in queue",
    filter_placeholder: "Filter by title or artist...",
    shuffle_play: "Shuffle",
    set_crossfade: "Crossfade",
    set_crossfade_desc: "Smooth fade-out at track end and fade-in on next track",
    set_output: "Audio output device",
    set_output_desc: "Headphones, speakers, or DAC (switches live)",
    output_default: "System default",
    off: "Off",
    dur_h: "h",
    dur_m: "m",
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
let showRemainingTime = localStorage.getItem("cp_remaining_time") === "1";

function updateTotalTimeLabel() {
  const el = document.getElementById("time-tot");
  if (!el) return;
  const dur = appState?.current_track?.duration_ms || 0;
  if (showRemainingTime && dur > 0) {
    const pos = isDraggingSeek ? dragPreviewMs : currentPosMs;
    const rem = Math.max(0, dur - pos);
    el.textContent = `−${fmtMs(rem)}`;
  } else {
    el.textContent = fmtMs(dur);
  }
}

function fmtTotalDuration(tracks) {
  const totalMs = (tracks || []).reduce((acc, tr) => acc + (tr?.duration_ms || 0), 0);
  const totalMin = Math.round(totalMs / 60000);
  if (totalMin < 60) return `${totalMin} ${t("dur_m")}`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h} ${t("dur_h")} ${m} ${t("dur_m")}`;
}

function eqBarsHtml(isPlaying) {
  return `<span class="eq-bars ${isPlaying ? "" : "paused"}" aria-hidden="true"><span></span><span></span><span></span></span>`;
}

// Geometric duotone SVG icon set (1.6px stroke + subtle fill, slightly larger)
const ICONS = {
  note: `<svg class="ico" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="17.5" r="3" fill="currentColor" fill-opacity="0.22"/><circle cx="17.5" cy="15.5" r="3" fill="currentColor" fill-opacity="0.22"/><path d="M9.5 17.5V5.5l11-2v12"/></svg>`,
  noteSm: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="6.5" cy="17.5" r="2.8" fill="currentColor" fill-opacity="0.22"/><circle cx="17.5" cy="15.5" r="2.8" fill="currentColor" fill-opacity="0.22"/><path d="M9.3 17.5V5.5l11-2v12"/></svg>`,
  searchSm: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.5" cy="10.5" r="6.5" fill="currentColor" fill-opacity="0.14"/><path d="m19.5 19.5-4.1-4.1"/></svg>`,
  shuffle: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 3 21 3 21 8"/><line x1="4" x2="21" y1="20" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" x2="21" y1="15" y2="21"/><line x1="4" x2="9" y1="4" y2="9"/></svg>`,
  back: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m14.5 18-6-6 6-6"/></svg>`,
  play: `<svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><polygon points="6.5 4.5 19.5 12 6.5 19.5 6.5 4.5"/></svg>`,
  pause: `<svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><rect x="6" y="4.5" width="4" height="15" rx="1.2"/><rect x="14" y="4.5" width="4" height="15" rx="1.2"/></svg>`,
  loading: `<svg class="ico ico-spin" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>`,
  heart: `<svg class="ico" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" fill="currentColor" fill-opacity="0.14"/></svg>`,
  heartFilled: `<svg class="ico" viewBox="0 0 24 24" width="17" height="17" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
  plus: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>`,
  close: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`,
  list: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="3" height="3" rx="0.8" fill="currentColor" fill-opacity="0.28"/><rect x="3" y="10.5" width="3" height="3" rx="0.8" fill="currentColor" fill-opacity="0.28"/><rect x="3" y="16.5" width="3" height="3" rx="0.8" fill="currentColor" fill-opacity="0.28"/><path d="M9.5 6H21"/><path d="M9.5 12H21"/><path d="M9.5 18H18"/></svg>`,
  download: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="15" width="18" height="5" rx="1.5" fill="currentColor" fill-opacity="0.16"/><polyline points="7.5 9.5 12 14 16.5 9.5"/><line x1="12" x2="12" y1="14" y2="3.5"/></svg>`,
  check: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.16" stroke="none"/><polyline points="20 6 9 17 4 12"/></svg>`,
  trash: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18.5 6.5v13a1.5 1.5 0 0 1-1.5 1.5H7a1.5 1.5 0 0 1-1.5-1.5v-13" fill="currentColor" fill-opacity="0.16"/><path d="M3.5 6.5h17"/><path d="M9 6.5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2.5"/></svg>`,
  folder: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" fill="currentColor" fill-opacity="0.18"/></svg>`,
  hardDrive: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" fill="currentColor" fill-opacity="0.18"/><line x1="22" x2="2" y1="12" y2="12"/><circle cx="6.5" cy="16" r="0.8" fill="currentColor"/><circle cx="10.5" cy="16" r="0.8" fill="currentColor"/></svg>`,
  volHigh: `<svg class="ico" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fill-opacity="0.24"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  volLow: `<svg class="ico" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fill-opacity="0.24"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`,
  volMute: `<svg class="ico" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fill-opacity="0.16"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/></svg>`,
  repeat: `<svg class="ico" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
  repeatOne: `<svg class="ico" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/><path d="M11 10h1v4"/></svg>`,
};

function artProxyUrl(rawUrl, size = "-t300x300.") {
  if (!rawUrl) return null;
  const sized = rawUrl.replace("-large.", size);
  if (sized.startsWith("https://")) {
    return `http://scart.localhost/img?u=${encodeURIComponent(sized)}`;
  }
  return sized;
}

function coverHtml(trackOrUrl, _seed, sizeClass = "") {
  const raw = typeof trackOrUrl === "string" ? trackOrUrl : trackOrUrl?.artwork_url;
  const url = artProxyUrl(raw, "-t300x300.");
  if (url) {
    return `<div class="cover-art ${sizeClass}">
      <img src="${escAttr(url)}" loading="lazy" onerror="this.remove()" alt="" />
    </div>`;
  }
  return `<div class="cover-art ${sizeClass}">${ICONS.note}</div>`;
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

// ── Adaptive Cover-Art Dynamic Palette Engine ────────────────────────────────
let vizColorStart = "#2dd4bf";
let vizColorEnd = "#06b6d4";
let vizColorReflect = "rgba(45, 212, 191, 0.34)";

function hslToRgb(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
}

function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map(v => v.toString(16).padStart(2, "0")).join("");
}

function contrastInk(r, g, b) {
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum > 0.52 ? "#071014" : "#ffffff";
}

function applyAccentTheme(rgb1, rgb2, accentRgb) {
  const root = document.documentElement.style;
  const hex1 = rgbToHex(...rgb1);
  const hex2 = rgbToHex(...rgb2);
  const hexMain = rgbToHex(...accentRgb);
  const ink = contrastInk(
    Math.round((rgb1[0] + rgb2[0]) / 2),
    Math.round((rgb1[1] + rgb2[1]) / 2),
    Math.round((rgb1[2] + rgb2[2]) / 2)
  );
  root.setProperty("--accent", hexMain);
  root.setProperty("--accent-bright", hex1);
  root.setProperty("--accent-cyan", hex2);
  root.setProperty("--accent-hover", hex2);
  root.setProperty("--accent-ink", ink);
  root.setProperty("--accent-rgb", `${rgb1[0]}, ${rgb1[1]}, ${rgb1[2]}`);
  root.setProperty("--accent-rgb-2", `${rgb2[0]}, ${rgb2[1]}, ${rgb2[2]}`);
  root.setProperty("--accent-grad", `linear-gradient(135deg, ${hex1} 0%, ${hex2} 100%)`);
  vizColorStart = hex1;
  vizColorEnd = hex2;
  vizColorReflect = `rgba(${rgb1[0]}, ${rgb1[1]}, ${rgb1[2]}, 0.34)`;
}

function applyDefaultTheme() {
  applyAccentTheme([45, 212, 191], [6, 182, 212], [20, 184, 166]);
}

function applyMonochromeTheme() {
  applyAccentTheme([228, 232, 238], [156, 168, 184], [206, 214, 224]);
}

function extractAndApplyCoverTheme(img) {
  try {
    const cv = document.createElement("canvas");
    cv.width = 32;
    cv.height = 32;
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, 32, 32);
    const data = ctx.getImageData(0, 0, 32, 32).data;

    const BINS = 24;
    const weights = new Float32Array(BINS);
    const hueSum = new Float32Array(BINS);
    const satSum = new Float32Array(BINS);
    let vibrantCount = 0;

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 180) continue;
      const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      const l = (max + min) / 2;
      const d = max - min;
      if (d < 0.04 || l < 0.10 || l > 0.92) continue;
      const s = d / (1 - Math.abs(2 * l - 1));
      if (s < 0.22) continue;

      let h = 0;
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (max === g) h = ((b - r) / d + 2) * 60;
      else h = ((r - g) / d + 4) * 60;

      const bin = Math.floor(h / (360 / BINS)) % BINS;
      const w = Math.pow(s, 1.65) * (1 - Math.abs(l - 0.50) * 1.15);
      if (w > 0) {
        weights[bin] += w;
        hueSum[bin] += h * w;
        satSum[bin] += s * w;
        vibrantCount++;
      }
    }

    if (vibrantCount < 18) {
      applyMonochromeTheme();
      return;
    }

    let bestBin = 0;
    for (let i = 1; i < BINS; i++) {
      if (weights[i] > weights[bestBin]) bestBin = i;
    }
    const wBest = weights[bestBin];
    if (wBest <= 0.001) {
      applyMonochromeTheme();
      return;
    }

    const domHue = hueSum[bestBin] / wBest;
    const domSat = Math.min(0.92, Math.max(0.68, satSum[bestBin] / wBest));
    const rgbBright = hslToRgb(domHue + 10, Math.min(0.95, domSat + 0.05), 0.60);
    const rgbDeep = hslToRgb(domHue - 14, domSat, 0.48);
    const rgbMain = hslToRgb(domHue, domSat, 0.54);
    applyAccentTheme(rgbBright, rgbDeep, rgbMain);
  } catch (_) {
    applyDefaultTheme();
  }
}

// ── Dual-Layer Crossfading & Audio-Reactive Blurred Backdrop ─────────────────
let activeBgSlot = "a";
let lastBgTrackId = null;
let smoothBass = 0;
let smoothMid = 0;
let smoothEnergy = 0;
let prevBass = 0;
let beatPulse = 0;
let colorDriftPhase = 0;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function seededTrackBackdrop(track) {
  let h = 2166136261;
  const key = String(track?.id || track?.title || "cloudplay");
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const hue1 = (Math.abs(h) % 360);
  const hue2 = (hue1 + 52 + (Math.abs(h >> 8) % 60)) % 360;
  return `radial-gradient(65% 65% at 24% 28%, oklch(0.52 0.16 ${hue1}) 0%, transparent 70%), radial-gradient(70% 70% at 78% 72%, oklch(0.46 0.15 ${hue2}) 0%, oklch(0.14 0.01 ${hue1}) 100%)`;
}

function swapBgLayer(bgValue, isImageUrl) {
  const nextSlot = activeBgSlot === "a" ? "b" : "a";
  const nextEl = document.getElementById(`bg-blur-${nextSlot}`);
  const prevEl = document.getElementById(`bg-blur-${activeBgSlot}`);
  if (!nextEl || !prevEl) return;
  if (isImageUrl) {
    nextEl.style.background = "";
    nextEl.style.backgroundImage = `url("${bgValue}")`;
  } else {
    nextEl.style.backgroundImage = "";
    nextEl.style.background = bgValue;
  }
  nextEl.classList.add("active");
  prevEl.classList.remove("active");
  activeBgSlot = nextSlot;
}

function makePreblurredBackdrop(img) {
  try {
    const cv = document.createElement("canvas");
    cv.width = 128;
    cv.height = 128;
    const ctx = cv.getContext("2d");
    ctx.filter = "blur(14px) saturate(1.6) brightness(0.9)";
    ctx.drawImage(img, -16, -16, 160, 160);
    return cv.toDataURL("image/jpeg", 0.78);
  } catch (_) {
    return img.src;
  }
}

function updateBackdrop(track) {
  const tid = track ? (track.id || track.title) : null;
  if (tid === lastBgTrackId) return;
  lastBgTrackId = tid;

  if (!track) {
    swapBgLayer("radial-gradient(65% 65% at 24% 24%, rgba(20, 184, 166, 0.45) 0%, rgba(6, 182, 212, 0.25) 45%, #0c1014 100%)", false);
    applyDefaultTheme();
    return;
  }
  if (!track.artwork_url) {
    swapBgLayer(seededTrackBackdrop(track), false);
    applyDefaultTheme();
    return;
  }
  const hi = artProxyUrl(track.artwork_url, "-t500x500.");
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    if ((appState?.current_track?.id || appState?.current_track?.title) === tid) {
      extractAndApplyCoverTheme(img);
      swapBgLayer(makePreblurredBackdrop(img), true);
    }
  };
  img.onerror = () => {
    if ((appState?.current_track?.id || appState?.current_track?.title) === tid) {
      swapBgLayer(seededTrackBackdrop(track), false);
      applyDefaultTheme();
    }
  };
  img.src = hi;
}

let cachedBgStage = null;
let cachedBeatGlow = null;

function updateReactiveBackdrop() {
  if (document.hidden || prefersReducedMotion.matches) return;
  if (!cachedBgStage) cachedBgStage = document.getElementById("bg-stage");
  if (!cachedBeatGlow) cachedBeatGlow = document.getElementById("bg-beat-glow");
  if (!cachedBgStage) return;

  const isPlaying = String(appState?.status || "").toLowerCase() === "playing";
  let rawBass = 0;
  let rawMid = 0;
  if (isPlaying && spectrumBars && spectrumBars.length >= 16) {
    for (let i = 0; i < 6; i++) rawBass += (spectrumBars[i] || 0);
    rawBass = rawBass / 600;
    for (let i = 6; i < 18; i++) rawMid += (spectrumBars[i] || 0);
    rawMid = rawMid / 1200;
  }

  // Silky, fluid bass & melody breathing — zero abrupt jerks
  smoothBass += (rawBass - smoothBass) * (rawBass > smoothBass ? 0.16 : 0.065);
  smoothMid += (rawMid - smoothMid) * (rawMid > smoothMid ? 0.12 : 0.06);

  const delta = rawBass - prevBass;
  prevBass = rawBass;
  if (isPlaying && delta > 0.05 && rawBass > 0.16) {
    beatPulse = Math.min(1, beatPulse + delta * 1.35);
  } else {
    beatPulse *= 0.90;
  }

  if (isPlaying) {
    colorDriftPhase += 0.008 + smoothMid * 0.018;
  }

  const scale = 1.04 + smoothBass * 0.095 + beatPulse * 0.045;
  const tx = Math.sin(colorDriftPhase * 0.55) * 14;
  const ty = Math.cos(colorDriftPhase * 0.42) * 10;
  const glowOp = isPlaying ? Math.min(0.68, 0.06 + smoothBass * 0.42 + beatPulse * 0.24) : 0;

  cachedBgStage.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
  if (cachedBeatGlow) cachedBeatGlow.style.opacity = glowOp.toFixed(3);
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
    const coverSize = document.body.classList.contains("focus-mode") ? "-t500x500." : "-t200x200.";
    const artUrl = artProxyUrl(tr.artwork_url, coverSize);
    const coverSig = `${tr.id}|${coverSize}`;
    if (coverEl.dataset.tid !== coverSig) {
      coverEl.dataset.tid = coverSig;
      coverEl.innerHTML = artUrl
        ? `<img src="${escAttr(artUrl)}" onerror="this.remove()" alt="" />`
        : ICONS.note;
      updateBackdrop(tr);
    }
    document.getElementById("player-title").textContent = tr.title;
    document.getElementById("player-artist").textContent = tr.artist + (tr.is_go_plus ? " • Go+ 30s" : "");
    updateTotalTimeLabel();
    const likeBtn = document.getElementById("btn-player-like");
    const isLiked = likedSet.has(tr.id);
    likeBtn.innerHTML = isLiked ? ICONS.heartFilled : ICONS.heart;
    likeBtn.classList.toggle("liked", isLiked);
  } else {
    coverEl.dataset.tid = "";
    coverEl.innerHTML = ICONS.note;
    updateBackdrop(null);
    document.getElementById("player-title").textContent = t("nothing_playing");
    document.getElementById("player-artist").textContent = "cloudplay";
    document.getElementById("time-tot").textContent = "00:00";
  }

  const playBtn = document.getElementById("btn-play");
  const nextPlayIcon = appState.status === "Playing"
    ? "pause"
    : (appState.status === "Loading" ? "loading" : "play");
  if (playBtn.dataset.iconState !== nextPlayIcon) {
    playBtn.dataset.iconState = nextPlayIcon;
    playBtn.innerHTML = ICONS[nextPlayIcon];
  }

  document.getElementById("btn-shuffle").classList.toggle("active", appState.shuffle);
  const repBtn = document.getElementById("btn-repeat");
  repBtn.classList.toggle("active", appState.repeat !== "Off");
  repBtn.innerHTML = appState.repeat === "One" ? ICONS.repeatOne : ICONS.repeat;

  const eqLabel = { Flat: "Flat", BassBoost: "Bass+", Club: "Club", Vocal: "Vocal", Treble: "Treble", Soft: "Soft" }[appState.config.eq_preset] || appState.config.eq_preset;
  document.getElementById("btn-eq").textContent = `EQ: ${eqLabel}`;
  document.getElementById("btn-eq").classList.toggle("active", appState.config.eq_preset !== "Flat");

  const vizBtn = document.getElementById("btn-viz");
  vizBtn.textContent = appState.config.visualizer_spectrum ? "Spec" : "Wave";
  vizBtn.classList.toggle("active", appState.config.visualizer_spectrum);

  const vol = Math.round((appState.config.volume ?? 0.8) * 100);
  document.getElementById("vol-slider").value = vol;
  document.getElementById("btn-mute").innerHTML = vol === 0
    ? ICONS.volMute
    : (vol < 45 ? ICONS.volLow : ICONS.volHigh);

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
          <button class="card-play-fab" data-act="play" data-idx="${i}">${isPlaying && appState.status === "Playing" ? ICONS.pause : ICONS.play}</button>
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
  const statusPlaying = appState?.status === "Playing";
  const likedSet = new Set(appState?.liked_ids || []);

  container.innerHTML = `<div class="track-list">${tracks.map((tr, i) => {
    const isPlaying = opts.isQueue ? (i === appState?.current_index) : (tr.id === curId);
    const isLiked = likedSet.has(tr.id);
    const isDl = isTrackDownloaded(tr);
    const actionsHtml = opts.compact
      ? (opts.isQueue ? `<button class="icon-btn sm" data-act="remove" data-idx="${i}" title="Remove">${ICONS.close}</button>` : "")
      : opts.isDownloaded
      ? `<button class="icon-btn sm" data-act="delete_file" data-idx="${i}" title="Delete" style="color:var(--danger)">${ICONS.trash}</button>`
      : `
          <button class="icon-btn sm ${isLiked ? "liked" : ""}" data-act="like" data-idx="${i}">${isLiked ? ICONS.heartFilled : ICONS.heart}</button>
          ${opts.isQueue
            ? `<button class="icon-btn sm" data-act="remove" data-idx="${i}" title="Remove">${ICONS.close}</button>`
            : `<button class="icon-btn sm" data-act="queue" data-idx="${i}" title="+ Queue">${ICONS.plus}</button>`}
          <button class="icon-btn sm" data-act="addpl" data-idx="${i}" title="+ Playlist">${ICONS.list}</button>
          <button class="icon-btn sm" data-act="save" data-idx="${i}" title="${isDl ? "Saved" : "Download"}">${isDl ? ICONS.check : ICONS.download}</button>
        `;
    return `
      <div class="track-row ${opts.compact ? "compact" : ""} ${isPlaying ? "playing" : ""}" data-idx="${i}" data-tid="${tr.id}" data-is-queue="${opts.isQueue ? "1" : "0"}">
        <span class="track-idx">${isPlaying ? eqBarsHtml(statusPlaying) : i + 1}</span>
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
          showToast(`${t("downloading_label")}: ${track.title}`);
          invoke("export_track", { track }).then(() => refreshDownloaded()).catch(err => showToast(String(err)));
        } else if (act === "delete_file" && track.local_path) {
          invoke("delete_downloaded_track", { path: track.local_path })
            .then(() => {
              showToast(track.title);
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
      <span class="pl-item-label">${ICONS.hardDrive}<span>${esc(t("lib_downloaded"))}</span></span>
      <span class="pill-count">${downloadedKeys.size}</span>
    </div>`;
  el.innerHTML = dlItem + pls.map((p, i) => `
    <div class="pl-item" data-idx="${i}">
      <span class="pl-item-label">${ICONS.noteSm}<span>${esc(p.title)}</span></span>
      <span class="pl-item-count">${p.tracks.length}</span>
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

function renderSpotifyCollection(tracks, container, cfg = {}) {
  const list = tracks || [];
  const arts = [];
  const seen = new Set();
  for (const tr of list) {
    const u = artProxyUrl(tr?.artwork_url, "-t200x200.");
    if (u && !seen.has(u)) {
      seen.add(u);
      arts.push(u);
      if (arts.length === 4) break;
    }
  }
  const mosaicHtml = arts.length >= 4
    ? `<div class="hero-mosaic">${arts.map(u => `<img src="${escAttr(u)}" alt="" loading="lazy" />`).join("")}</div>`
    : arts.length >= 1
    ? `<div class="hero-mosaic single"><img src="${escAttr(arts[0])}" alt="" loading="lazy" /></div>`
    : `<div class="hero-mosaic single"><div class="hero-mosaic-empty">${cfg.icon || ICONS.note}</div></div>`;

  const heroHtml = cfg.title ? `
    <div class="playlist-hero">
      ${mosaicHtml}
      <div class="hero-body">
        <div class="hero-title">${esc(cfg.title)}</div>
        <div class="hero-meta">${list.length} ${t("tracks_count")} • ${fmtTotalDuration(list)}</div>
        <div class="hero-actions">
          ${cfg.backBtnHtml || ""}
          ${list.length ? `<button class="hero-play-btn" data-hero-play="1" title="${t("play_all")}">${ICONS.play}</button>` : ""}
          ${list.length > 1 ? `<button class="btn-glass sm" data-hero-shuffle="1">${ICONS.shuffle}<span>${t("shuffle_play")}</span></button>` : ""}
          ${cfg.extraBtnsHtml || ""}
        </div>
      </div>
    </div>` : "";

  const filterHtml = list.length > 4 ? `
    <div class="list-filter-bar">
      <span class="search-ico" aria-hidden="true">${ICONS.searchSm}</span>
      <input type="text" class="list-filter-input" placeholder="${escAttr(t("filter_placeholder"))}" autocomplete="off" spellcheck="false" />
    </div>` : "";

  container.innerHTML = `${heroHtml}${filterHtml}<div class="collection-rows"></div>`;
  const rowsHost = container.querySelector(".collection-rows");
  renderTrackListRows(list, rowsHost, cfg.rowOpts || {});

  const playBtn = container.querySelector("[data-hero-play]");
  if (playBtn) playBtn.onclick = () => invoke("play_list", { tracks: list, startIndex: 0 });
  const shufBtn = container.querySelector("[data-hero-shuffle]");
  if (shufBtn) shufBtn.onclick = async () => {
    const startIdx = Math.floor(Math.random() * list.length);
    if (!appState?.shuffle) await invoke("toggle_shuffle");
    await invoke("play_list", { tracks: list, startIndex: startIdx });
  };

  const filterInput = container.querySelector(".list-filter-input");
  if (filterInput) {
    filterInput.addEventListener("input", () => {
      const q = filterInput.value.trim().toLowerCase();
      const filtered = q
        ? list.filter(tr => (tr.title || "").toLowerCase().includes(q) || (tr.artist || "").toLowerCase().includes(q))
        : list;
      renderTrackListRows(filtered, rowsHost, cfg.rowOpts || {});
    });
  }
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
    renderSpotifyCollection(libraryData.local_likes || [], el, {
      title: t("lib_likes"),
      icon: ICONS.heartFilled,
      rowOpts: { emptyText: t("empty_likes") },
    });
  } else if (librarySection === "history") {
    const tracks = (libraryData.history || []).map(h => h.track);
    renderSpotifyCollection(tracks, el, {
      title: t("lib_history"),
      rowOpts: { emptyText: t("empty_history") },
    });
  } else if (librarySection === "downloaded") {
    renderSpotifyCollection(downloadedTracks, el, {
      title: t("lib_downloaded"),
      icon: ICONS.hardDrive,
      extraBtnsHtml: `
        <button id="btn-dl-refresh" class="btn-glass sm">${t("sync")}</button>
        <button id="btn-dl-openfolder" class="btn-glass sm">${ICONS.folder}<span>${t("open_folder")}</span></button>`,
      rowOpts: { isDownloaded: true, emptyText: t("empty_downloaded") },
    });
    const refBtn = document.getElementById("btn-dl-refresh");
    if (refBtn) refBtn.onclick = async () => {
      downloadedTracks = await invoke("get_downloaded_tracks");
      downloadedKeys = new Set(await invoke("get_downloaded_keys"));
      renderLibraryView();
    };
    const fldBtn = document.getElementById("btn-dl-openfolder");
    if (fldBtn) fldBtn.onclick = () => invoke("open_downloads_folder", { subfolder: null });
  } else {
    const pls = libraryData.local_playlists || [];
    if (openedLocalPlIdx !== null && pls[openedLocalPlIdx]) {
      const pl = pls[openedLocalPlIdx];
      renderSpotifyCollection(pl.tracks, el, {
        title: pl.title,
        backBtnHtml: `<button id="btn-lib-back" class="btn-glass sm">${ICONS.back}<span>${t("back")}</span></button>`,
        extraBtnsHtml: `
          <button id="btn-lib-dlall" class="btn-glass sm">${t("download_all")}</button>
          <button id="btn-lib-del" class="btn-glass sm" style="color:var(--danger)" title="Delete">${ICONS.trash}</button>`,
        rowOpts: { emptyText: t("no_results") },
      });
      document.getElementById("btn-lib-back").onclick = () => { openedLocalPlIdx = null; renderLibraryView(); };
      document.getElementById("btn-lib-dlall").onclick = () => startBatchDownload(pl.tracks, pl.title);
      document.getElementById("btn-lib-del").onclick = async () => {
        await invoke("delete_local_playlist", { playlistIdx: openedLocalPlIdx });
        openedLocalPlIdx = null;
        await refreshLibrary();
      };
      return;
    }
    const dlCard = `
      <div class="media-card" data-sys-dl-card="1">
        <div class="card-art-wrap">
          <div class="cover-art downloaded-cover">${ICONS.hardDrive}</div>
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
  renderSpotifyCollection(appState?.queue || [], el, {
    rowOpts: { isQueue: true, emptyText: t("empty_queue") },
  });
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
    renderSpotifyCollection(openedAccountPl.tracks, el, {
      title: openedAccountPl.title,
      backBtnHtml: `<button id="btn-acc-back" class="btn-glass sm">${ICONS.back}<span>${t("back")}</span></button>`,
      extraBtnsHtml: `<button id="btn-acc-dlall" class="btn-glass sm">${t("download_all")}</button>`,
      rowOpts: {},
    });
    document.getElementById("btn-acc-back").onclick = () => { openedAccountPl = null; renderAccountView(); };
    document.getElementById("btn-acc-dlall").onclick = () => startBatchDownload(openedAccountPl.tracks, openedAccountPl.title);
    return;
  }

  if (accountSection === "likes") {
    renderSpotifyCollection(accountData.likes || [], el, {
      title: `${t("lib_likes")} — @${accountData.user.username}`,
      icon: ICONS.heartFilled,
      rowOpts: { emptyText: t("no_results") },
    });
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
      <div class="setting-info"><span class="setting-title">${t("set_output")}</span><span class="setting-desc">${t("set_output_desc")}</span></div>
      <div style="display:flex;align-items:center;gap:6px">
        <select id="sel-output-device" class="setting-select">
          <option value="">${t("output_default")}</option>
          ${c.output_device ? `<option value="${escAttr(c.output_device)}" selected>${esc(c.output_device)}</option>` : ""}
        </select>
        <button id="btn-refresh-audio" class="btn-glass sm" title="${t("sync")}">${t("sync")}</button>
      </div>
    </div>
    <div class="setting-card">
      <div class="setting-info"><span class="setting-title">${t("set_eq")}</span><span class="setting-desc">${t("set_eq_desc")}</span></div>
      <div class="seg-control">${eqPresets.map(p => `<button class="seg-btn ${c.eq_preset === p ? "active" : ""}" data-set-eq="${p}">${eqNames[p]}</button>`).join("")}</div>
    </div>
    ${toggleRow("normalize_volume", t("set_norm"), t("set_norm_desc"), c.normalize_volume)}
    <div class="setting-card">
      <div class="setting-info"><span class="setting-title">${t("set_crossfade")}</span><span class="setting-desc">${t("set_crossfade_desc")}</span></div>
      <div class="seg-control">${[0, 2, 3, 5].map(s => `<button class="seg-btn ${(c.crossfade_secs || 0) === s ? "active" : ""}" data-set-xfade="${s}">${s === 0 ? t("off") : `${s}s`}</button>`).join("")}</div>
    </div>
    ${toggleRow("visualizer_spectrum", t("set_viz"), t("set_viz_desc"), c.visualizer_spectrum)}
    ${toggleRow("skip_go_plus_previews", t("set_skip_go"), t("set_skip_go_desc"), c.skip_go_plus_previews)}
    <div class="setting-card">
      <div class="setting-info"><span class="setting-title">${t("set_downloads")}</span><span class="setting-desc">${t("set_downloads_desc")}</span></div>
      <button id="btn-open-downloads" class="btn-glass sm">${ICONS.folder}<span>${t("open_folder")}</span></button>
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
  el.querySelectorAll("[data-set-xfade]").forEach(btn => {
    btn.onclick = () => invoke("update_settings", { patch: { crossfade_secs: Number(btn.dataset.setXfade) } });
  });
  const selOut = document.getElementById("sel-output-device");
  const loadAudioDevs = async () => {
    if (!selOut) return;
    try {
      const devs = (await invoke("list_audio_devices")) || [];
      const cur = appState?.config?.output_device || "";
      const opts = [`<option value="">${t("output_default")}</option>`];
      const seen = new Set([""]);
      for (const d of devs) {
        if (seen.has(d)) continue;
        seen.add(d);
        opts.push(`<option value="${escAttr(d)}" ${d === cur ? "selected" : ""}>${esc(d)}</option>`);
      }
      if (cur && !seen.has(cur)) {
        opts.push(`<option value="${escAttr(cur)}" selected>${esc(cur)}</option>`);
      }
      selOut.innerHTML = opts.join("");
    } catch (_) {}
  };
  loadAudioDevs();
  if (selOut) {
    selOut.onchange = async () => {
      try {
        await invoke("update_settings", { patch: { output_device: selOut.value } });
        showToast(selOut.value || t("output_default"));
      } catch (err) {
        showToast(String(err));
      }
    };
  }
  const btnRefAudio = document.getElementById("btn-refresh-audio");
  if (btnRefAudio) btnRefAudio.onclick = loadAudioDevs;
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
  if (drawerTab === "now") {
    const tr = appState?.current_track;
    if (!tr) {
      body.innerHTML = `<div class="empty-state"><p>${t("nothing_playing")}</p></div>`;
      return;
    }
    const likedSet = new Set(appState.liked_ids || []);
    const isLiked = likedSet.has(tr.id);
    const isDl = isTrackDownloaded(tr);
    const artUrl = artProxyUrl(tr.artwork_url, "-t500x500.");
    const q = appState.queue || [];
    const curIdx = appState.current_index ?? -1;
    const nextIdx = (curIdx >= 0 && curIdx + 1 < q.length) ? curIdx + 1 : -1;
    const nextTr = nextIdx >= 0 ? q[nextIdx] : null;
    body.innerHTML = `
      <div class="now-panel">
        <div class="now-cover" id="now-panel-cover" title="Режим прослушивания">
          ${artUrl ? `<img src="${escAttr(artUrl)}" alt="" />` : `<div class="hero-mosaic-empty">${ICONS.note}</div>`}
        </div>
        <div class="now-meta-row">
          <div style="min-width:0;flex:1">
            <div class="now-title">${esc(tr.title)}</div>
            <div class="now-artist">${esc(tr.artist)}</div>
          </div>
          <div class="now-actions">
            <button id="now-btn-like" class="icon-btn ${isLiked ? "liked" : ""}" title="Нравится">${isLiked ? ICONS.heartFilled : ICONS.heart}</button>
            <button id="now-btn-save" class="icon-btn" title="${isDl ? "Saved" : "Download"}">${isDl ? ICONS.check : ICONS.download}</button>
          </div>
        </div>
        ${nextTr ? `
          <div class="now-next-card">
            <div class="now-next-label">${t("next_in_queue")}</div>
            <div class="now-next-row" id="now-next-play">
              ${coverHtml(nextTr, nextTr.id, "xs")}
              <div class="track-info">
                <div class="track-title">${esc(nextTr.title)}</div>
                <div class="track-artist">${esc(nextTr.artist)}</div>
              </div>
              <span class="track-dur">${fmtMs(nextTr.duration_ms)}</span>
            </div>
          </div>` : ""}
      </div>`;
    document.getElementById("now-panel-cover").onclick = () => {
      if (window.innerWidth > 768) {
        document.body.classList.add("focus-mode");
        renderPlayer();
      }
    };
    document.getElementById("now-btn-like").onclick = () => invoke("toggle_like", { track: tr });
    document.getElementById("now-btn-save").onclick = () => {
      showToast(`${t("downloading_label")}: ${tr.title}`);
      invoke("export_track", { track: tr }).then(() => refreshDownloaded()).catch(err => showToast(String(err)));
    };
    const nextRow = document.getElementById("now-next-play");
    if (nextRow) nextRow.onclick = () => invoke("play_queue_index", { index: nextIdx });
    return;
  }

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
      `<div class="lyric-line plain">${esc(l || " ")}</div>`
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

// ── Canvas Visualizer (Waveform / FFT Spectrum, cached geometry) ─────────────
let vizCanvasEl = null;
let vizCtx = null;
let vizCachedW = 0;
let vizCachedH = 0;
let vizCachedCssW = 0;
let vizCachedDpr = 1;

function invalidateVizSize() {
  vizCachedW = 0;
  vizCachedH = 0;
}

function drawVisualizer() {
  if (document.hidden || !appState) return;
  if (!vizCanvasEl) {
    vizCanvasEl = document.getElementById("viz-canvas");
    if (vizCanvasEl) {
      vizCtx = vizCanvasEl.getContext("2d");
      if (window.ResizeObserver) {
        new ResizeObserver(() => { invalidateVizSize(); drawVisualizer(); }).observe(vizCanvasEl);
      }
    }
  }
  if (!vizCanvasEl || !vizCtx) return;

  if (vizCachedW <= 0 || vizCachedH <= 0) {
    const rect = vizCanvasEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    vizCachedDpr = window.devicePixelRatio || 1;
    vizCachedCssW = rect.width;
    vizCachedW = Math.floor(rect.width * vizCachedDpr);
    vizCachedH = Math.floor(rect.height * vizCachedDpr);
    if (vizCanvasEl.width !== vizCachedW || vizCanvasEl.height !== vizCachedH) {
      vizCanvasEl.width = vizCachedW;
      vizCanvasEl.height = vizCachedH;
    }
  }

  const dpr = vizCachedDpr;
  const w = vizCachedW;
  const h = vizCachedH;
  const rect = { width: vizCachedCssW };
  const ctx = vizCtx;
  ctx.clearRect(0, 0, w, h);

  const dur = appState.current_track?.duration_ms || 0;
  const shownMs = isDraggingSeek ? dragPreviewMs : currentPosMs;
  const progress = dur > 0 ? Math.min(1, Math.max(0, shownMs / dur)) : 0;

  const accentGrad = ctx.createLinearGradient(0, 0, w, 0);
  accentGrad.addColorStop(0, vizColorStart);
  accentGrad.addColorStop(1, vizColorEnd);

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
      ctx.fillStyle = ratio <= progress ? accentGrad : "rgba(255,255,255,0.18)";
      ctx.beginPath();
      ctx.roundRect(x, h - bh, barW, bh, 1.5 * dpr);
      ctx.fill();
    }
    return;
  }

  // Waveform / progress bar
  const peaks = appState.waveform_peaks || [];
  if (peaks.length === 0) {
    const cy = h / 2;
    const th = 3 * dpr;
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    ctx.beginPath();
    ctx.roundRect(0, cy - th / 2, w, th, th / 2);
    ctx.fill();
    ctx.fillStyle = accentGrad;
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

    ctx.fillStyle = played ? accentGrad : "rgba(255,255,255,0.20)";
    ctx.fillRect(x, midY - topH, barW, topH);
    ctx.fillStyle = played ? vizColorReflect : "rgba(255,255,255,0.08)";
    ctx.fillRect(x, midY + 1 * dpr, barW, botH);
  }

  if (dur > 0 && progress > 0 && progress < 1) {
    const px = Math.round(w * progress);
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.fillRect(px - dpr * 0.75, 1 * dpr, 1.5 * dpr, h - 2 * dpr);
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
  document.getElementById("btn-play").onclick = (e) => {
    e.currentTarget.blur();
    invoke("toggle_play_pause");
  };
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

  document.getElementById("time-tot").onclick = () => {
    showRemainingTime = !showRemainingTime;
    localStorage.setItem("cp_remaining_time", showRemainingTime ? "1" : "0");
    updateTotalTimeLabel();
  };

  window.addEventListener("resize", () => { invalidateVizSize(); drawVisualizer(); });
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
    if (fab) fab.innerHTML = active && isPlaying ? ICONS.pause : ICONS.play;
    const lb = card.querySelector('[data-act="like"]');
    if (lb) {
      const lk = likedSet.has(tid);
      lb.classList.toggle("liked", lk);
      lb.innerHTML = lk ? ICONS.heartFilled : ICONS.heart;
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
    if (idxEl) idxEl.innerHTML = active ? eqBarsHtml(isPlaying) : String(Number(row.dataset.idx) + 1);
    const lb = row.querySelector('[data-act="like"]');
    if (lb) {
      const lk = likedSet.has(tid);
      lb.classList.toggle("liked", lk);
      lb.innerHTML = lk ? ICONS.heartFilled : ICONS.heart;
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
      else if (drawerTab === "now") renderDrawer();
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
      if (showRemainingTime) updateTotalTimeLabel();
    }
    drawVisualizer();
    updateReactiveBackdrop();
    updateActiveLyricLine();
  });

  await listen("download:progress", (ev) => updateDownloadBar(ev.payload));
  await listen("app:toast", (ev) => showToast(ev.payload));
}

boot();
