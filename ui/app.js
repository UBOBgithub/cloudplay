const { invoke } = window.__TAURI__.core;
const { listen } = window.__TAURI__.event;

const APP_VERSION = "0.2.13";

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
    hk_seek_backward: "Перемотка -5 с",
    hk_vol_up: "Громкость +",
    hk_vol_down: "Громкость -",
    hk_toggle_shuffle: "Перемешать",
    hk_cycle_repeat: "Режим повтора",
    hk_cycle_eq: "Эквалайзер",
    hk_toggle_viz: "Визуализатор",
    hk_toggle_lyrics: "Текст песни",
    hk_toggle_mini: "Мини-плеер",
    hk_focus_search: "Фокус на поиск",
    clear_queue: "Очистить",
    sync: "Обновить",
    retry: "Повторить",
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
    guest_title: "Вход не выполнен",
    guest_desc: "Для синхронизации лайков и плейлистов SoundCloud укажите cookie oauth_token в настройках.",
    open_settings: "Настройки",
    resolving_url: "Открытие ссылки...",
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
    close: "Закрыть",
    saved_toast: "Сохранено",
    set_group_audio: "Аудио и воспроизведение",
    set_group_interface: "Интерфейс",
    set_group_network: "Хранилище и сеть",
    set_group_hotkeys: "Управление с клавиатуры",
    set_group_about: "О приложении и правовая информация",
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
    instrumental: "Инструментал",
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
    // Tooltips
    tip_reconnect: "Переподключиться",
    tip_new_playlist: "Создать плейлист",
    tip_clear: "Очистить",
    tip_close: "Закрыть",
    tip_focus_exit: "Выйти (Esc)",
    tip_collapse: "Свернуть",
    tip_focus_mode: "Режим прослушивания",
    tip_like: "Нравится",
    tip_download: "Скачать трек",
    tip_saved: "Сохранено на ПК",
    tip_shuffle: "Перемешать",
    tip_prev: "Предыдущий",
    tip_play_pause: "Воспроизведение / Пауза",
    tip_next: "Следующий",
    tip_repeat: "Повтор",
    tip_time_toggle: "Переключить: всего / осталось",
    tip_eq: "Эквалайзер (E)",
    tip_viz: "Визуализатор (V)",
    tip_lyrics: "Текст песни",
    tip_queue: "Очередь",
    tip_volume: "Громкость",
    tip_mini: "Мини-плеер (M)",
    tip_tray: "Свернуть в трей",
    tip_add_queue: "Добавить в очередь",
    tip_add_playlist: "Добавить в плейлист",
    tip_remove: "Удалить",
    tip_lyr_earlier: "Раньше на 0.5 с",
    tip_lyr_reset: "Сбросить смещение",
    tip_lyr_later: "Позже на 0.5 с",
    aria_nav_primary: "Основная навигация",
    aria_nav_secondary: "Аккаунт и настройки",
    // About & Legal
    about_ver_k: "Версия",
    about_engine_k: "Движок",
    about_license_k: "Лицензия",
    about_model_k: "Распространение",
    about_model_v: "Бесплатно / Open Source",
    privacy_title: "Политика конфиденциальности",
    privacy_short: "Телеметрия и сбор аналитики отсутствуют. Настройки, кэш, токен SoundCloud и загрузки хранятся только локально на вашем ПК.",
    terms_title: "Условия использования и лицензия",
    terms_short: "Лицензия MIT. Независимый open-source клиент, не аффилированный с SoundCloud. Поставляется «как есть».",
    read_more: "Подробнее",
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
    hk_seek_backward: "Seek -5s",
    hk_vol_up: "Volume +",
    hk_vol_down: "Volume -",
    hk_toggle_shuffle: "Shuffle",
    hk_cycle_repeat: "Repeat",
    hk_cycle_eq: "Equalizer",
    hk_toggle_viz: "Visualizer",
    hk_toggle_lyrics: "Lyrics",
    hk_toggle_mini: "Mini-Player",
    hk_focus_search: "Focus Search",
    clear_queue: "Clear",
    sync: "Refresh",
    retry: "Retry",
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
    guest_title: "Not signed in",
    guest_desc: "To sync SoundCloud likes and playlists, set your oauth_token cookie in Settings.",
    open_settings: "Settings",
    resolving_url: "Resolving link...",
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
    close: "Close",
    saved_toast: "Saved",
    set_group_audio: "Audio & Playback",
    set_group_interface: "Interface",
    set_group_network: "Storage & Network",
    set_group_hotkeys: "Keyboard Controls",
    set_group_about: "About & Legal",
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
    instrumental: "Instrumental",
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
    // Tooltips
    tip_reconnect: "Reconnect",
    tip_new_playlist: "New playlist",
    tip_clear: "Clear",
    tip_close: "Close",
    tip_focus_exit: "Exit (Esc)",
    tip_collapse: "Collapse",
    tip_focus_mode: "Focus listening mode",
    tip_like: "Like",
    tip_download: "Download track",
    tip_saved: "Saved locally",
    tip_shuffle: "Shuffle",
    tip_prev: "Previous",
    tip_play_pause: "Play / Pause",
    tip_next: "Next",
    tip_repeat: "Repeat",
    tip_time_toggle: "Toggle total / remaining time",
    tip_eq: "Equalizer (E)",
    tip_viz: "Visualizer (V)",
    tip_lyrics: "Lyrics",
    tip_queue: "Queue",
    tip_volume: "Volume",
    tip_mini: "Mini-Player (M)",
    tip_tray: "Minimize to tray",
    tip_add_queue: "Add to queue",
    tip_add_playlist: "Add to playlist",
    tip_remove: "Remove",
    tip_lyr_earlier: "Earlier by 0.5s",
    tip_lyr_reset: "Reset timing offset",
    tip_lyr_later: "Later by 0.5s",
    aria_nav_primary: "Primary navigation",
    aria_nav_secondary: "Account and settings",
    // About & Legal
    about_ver_k: "Version",
    about_engine_k: "Engine",
    about_license_k: "License",
    about_model_k: "Distribution",
    about_model_v: "Free / Open Source",
    privacy_title: "Privacy Policy",
    privacy_short: "Zero telemetry or analytics. Settings, cache, optional SoundCloud token, and downloads remain strictly local on your device.",
    terms_title: "Terms of Use & License",
    terms_short: "MIT License. Independent open-source client, not affiliated with SoundCloud. Provided as-is without warranty.",
    read_more: "Details",
  },
};

function t(key) {
  const lang = appState?.config?.language === "en" ? "en" : "ru";
  return I18N[lang][key] || I18N.ru[key] || key;
}

function isEn() {
  return appState?.config?.language === "en";
}

// ── Global Frontend State ────────────────────────────────────────────────────
let appState = null;
let libraryData = { local_likes: [], history: [], local_playlists: [] };
let accountData = null;
let accountError = null;
let accountLoading = false;
let accountReqSeq = 0;
let searchReqSeq = 0;
let cachedAudioDevices = null;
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
    el.textContent = `-${fmtMs(rem)}`;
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

// ── Bespoke Precision Audio SVG Icon Set ─────────────────────────────────────
const ICONS = {
  note: `<svg class="ico" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/></svg>`,
  noteSm: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.8"/></svg>`,
  searchSm: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square"><circle cx="10.5" cy="10.5" r="6.25"/><path d="M15.4 15.4 20 20"/></svg>`,
  shuffle: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square" stroke-linejoin="miter"><path d="M3.5 7h4.2l8.6 10h4.2"/><path d="M18 14.5 20.5 17 18 19.5"/><path d="M20.5 7h-4.2l-2.4 2.8"/><path d="M3.5 17h4.2l2.4-2.8"/><path d="M18 4.5 20.5 7 18 9.5"/></svg>`,
  back: `<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square"><path d="M14.5 6 8.5 12l6 6"/></svg>`,
  play: `<svg class="ico" viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><polygon points="7.5 5 19.5 12 7.5 19"/></svg>`,
  pause: `<svg class="ico" viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><rect x="6.5" y="5" width="3.8" height="14"/><rect x="13.7" y="5" width="3.8" height="14"/></svg>`,
  loading: `<svg class="ico ico-spin" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="square"><path d="M20.5 12A8.5 8.5 0 1 1 12 3.5"/></svg>`,
  heart: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square" stroke-linejoin="miter"><path d="M12 20.2 4.3 12.9a4.9 4.9 0 0 1 0-7 4.7 4.7 0 0 1 6.8 0l.9.9.9-.9a4.7 4.7 0 0 1 6.8 0 4.9 4.9 0 0 1 0 7L12 20.2Z"/></svg>`,
  heartFilled: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="miter"><path d="M12 20.2 4.3 12.9a4.9 4.9 0 0 1 0-7 4.7 4.7 0 0 1 6.8 0l.9.9.9-.9a4.7 4.7 0 0 1 6.8 0 4.9 4.9 0 0 1 0 7L12 20.2Z"/></svg>`,
  plus: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square"><path d="M12 5v14"/><path d="M5 12h14"/></svg>`,
  close: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="square"><path d="M17.5 6.5 6.5 17.5"/><path d="M6.5 6.5 17.5 17.5"/></svg>`,
  list: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square"><path d="M4 6.5h16"/><path d="M4 12h16"/><path d="M4 17.5h10"/><path d="M17.5 15v5"/><path d="M15 17.5h5"/></svg>`,
  download: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square" stroke-linejoin="miter"><path d="M12 4v10.5"/><path d="M8 11l4 4 4-4"/><path d="M4.5 17.5V20h15v-2.5"/></svg>`,
  check: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="square" stroke-linejoin="miter"><path d="M4.5 12.5 9.5 17.5 19.5 6.5"/></svg>`,
  trash: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square"><path d="M4 6.5h16"/><path d="M9.5 6.5V4h5v2.5"/><path d="M6.5 6.5V20h11V6.5"/><path d="M10 10.5v6"/><path d="M14 10.5v6"/></svg>`,
  folder: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square"><path d="M3.5 6.5h6l2 2.5h9v10h-17z"/></svg>`,
  hardDrive: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square"><rect x="3.5" y="5" width="17" height="14"/><path d="M3.5 14h17"/><circle cx="7.5" cy="16.5" r="0.8" fill="currentColor" stroke="none"/><circle cx="11" cy="16.5" r="0.8" fill="currentColor" stroke="none"/></svg>`,
  volHigh: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square" stroke-linejoin="miter"><polygon points="4 9.5 8 9.5 13 5.5 13 18.5 8 14.5 4 14.5"/><path d="M16.5 9a4.2 4.2 0 0 1 0 6"/><path d="M19.5 6.5a8 8 0 0 1 0 11"/></svg>`,
  volLow: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square" stroke-linejoin="miter"><polygon points="4 9.5 8 9.5 13 5.5 13 18.5 8 14.5 4 14.5"/><path d="M16.5 9a4.2 4.2 0 0 1 0 6"/></svg>`,
  volMute: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square" stroke-linejoin="miter"><polygon points="4 9.5 8 9.5 13 5.5 13 18.5 8 14.5 4 14.5"/><path d="M16.5 9.5 21 14.5"/><path d="M21 9.5 16.5 14.5"/></svg>`,
  repeat: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square" stroke-linejoin="miter"><path d="M17.5 3.5 20.5 6.5l-3 3"/><path d="M4 11.5V6.5h16.5"/><path d="M6.5 20.5 3.5 17.5l3-3"/><path d="M20 12.5v5H3.5"/></svg>`,
  repeatOne: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="square" stroke-linejoin="miter"><path d="M17.5 3.5 20.5 6.5l-3 3"/><path d="M4 11.5V6.5h16.5"/><path d="M6.5 20.5 3.5 17.5l3-3"/><path d="M20 12.5v5H3.5"/><path d="M11.2 10h1.1v4.2"/></svg>`,
  wave: `<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="3" y="10" width="2" height="4"/><rect x="7" y="7" width="2" height="10"/><rect x="11" y="4" width="2" height="16"/><rect x="15" y="7" width="2" height="10"/><rect x="19" y="10" width="2" height="4"/></svg>`,
};

// ── Content-Shaped Skeleton Builders ─────────────────────────────────────────
function skeletonCardsHtml(count = 10, circular = false) {
  const cards = [];
  for (let i = 0; i < count; i++) {
    const w1 = 62 + ((i * 19) % 28);
    const w2 = 42 + ((i * 13) % 24);
    cards.push(`
      <div class="sk-card" aria-hidden="true">
        <div class="sk sk-art ${circular ? "round" : ""}"></div>
        <div class="sk sk-line" style="width:${w1}%"></div>
        <div class="sk sk-line sm" style="width:${w2}%"></div>
      </div>`);
  }
  return `<div class="card-grid" aria-busy="true">${cards.join("")}</div>`;
}

function skeletonTrackRowsHtml(count = 8, withHero = false) {
  const hero = withHero ? `
    <div class="sk-hero" aria-hidden="true">
      <div class="sk sk-hero-art"></div>
      <div class="sk-hero-body">
        <div class="sk sk-line lg" style="width:42%"></div>
        <div class="sk sk-line sm" style="width:24%"></div>
        <div class="sk sk-line" style="width:128px;height:32px;margin-top:4px"></div>
      </div>
    </div>` : "";
  const rows = [];
  for (let i = 0; i < count; i++) {
    const w1 = 36 + ((i * 17) % 34);
    const w2 = 20 + ((i * 11) % 22);
    rows.push(`
      <div class="sk-row" aria-hidden="true">
        <div class="sk sk-row-idx"></div>
        <div class="sk sk-row-thumb"></div>
        <div class="sk-row-info">
          <div class="sk sk-line" style="width:${w1}%"></div>
          <div class="sk sk-line sm" style="width:${w2}%"></div>
        </div>
        <div class="sk sk-row-dur"></div>
      </div>`);
  }
  return `<div aria-busy="true">${hero}<div class="track-list">${rows.join("")}</div></div>`;
}

function skeletonLyricsHtml() {
  const widths = [68, 84, 52, 76, 44, 88, 60, 74, 48, 80, 56, 66];
  return `<div class="sk-lyrics" aria-busy="true" aria-hidden="true">${widths
    .map(w => `<div class="sk sk-lyric-line" style="width:${w}%"></div>`)
    .join("")}</div>`;
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function artProxyUrl(rawUrl, size = "-t300x300.") {
  if (!rawUrl) return null;
  const sized = rawUrl.replace("-large.", size);
  if (sized.startsWith("https://")) {
    return `http://scart.localhost/img?u=${encodeURIComponent(sized)}`;
  }
  return sized;
}

window.__imgFallback = (img) => {
  const parent = img && img.parentElement;
  if (img) img.remove();
  if (parent && !parent.querySelector("img") && !parent.querySelector("svg")) {
    parent.innerHTML = ICONS.note;
  }
};

function coverHtml(trackOrUrl, _seed, sizeClass = "") {
  const raw = typeof trackOrUrl === "string" ? trackOrUrl : trackOrUrl?.artwork_url;
  const url = artProxyUrl(raw, "-t300x300.");
  if (url) {
    return `<div class="cover-art ${sizeClass}">
      <img src="${escAttr(url)}" loading="lazy" onerror="__imgFallback(this)" alt="" />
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
  if (!code) return "-";
  if (code.startsWith("Key")) return code.slice(3);
  if (code.startsWith("Digit")) return code.slice(5);
  return code
    .replace("NumpadAdd", "Num +")
    .replace("NumpadSubtract", "Num -")
    .replace("NumpadMultiply", "Num *")
    .replace("NumpadDivide", "Num /")
    .replace("NumpadDecimal", "Num .")
    .replace("Numpad", "Num ")
    .replace("ArrowRight", "Right")
    .replace("ArrowLeft", "Left")
    .replace("ArrowUp", "Up")
    .replace("ArrowDown", "Down")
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
    if (appState) renderPlayer();
    if (activeView === "library" && (librarySection === "downloaded" || librarySection === "playlists")) {
      downloadedTracks = await invoke("get_downloaded_tracks");
      renderLibraryView();
    }
  } catch (_) {}
}

async function openDownloadedPlaylist() {
  openedLocalPlIdx = null;
  librarySection = "downloaded";
  switchView("library");
  const el = document.getElementById("library-content");
  if (el) el.innerHTML = skeletonTrackRowsHtml(6, true);
  try {
    downloadedTracks = await invoke("get_downloaded_tracks");
    downloadedKeys = new Set(await invoke("get_downloaded_keys"));
  } catch (err) {
    showToast(String(err));
  }
  renderSidebarPlaylists();
  if (activeView === "library" && librarySection === "downloaded") {
    renderLibraryView();
  }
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
    lbl.innerHTML = `${ICONS.download}<span>${esc(t("downloading_label"))}: ${p.done} / ${p.total}</span>`;
    trk.textContent = p.current_title || "";
    cancelBtn.classList.remove("hidden");
  } else {
    lbl.innerHTML = `${ICONS.check}<span>${esc(t("download_done"))}: ${p.done - p.failed} / ${p.total}</span>`;
    trk.textContent = p.folder || "";
    cancelBtn.classList.add("hidden");
    refreshDownloaded();
    dlHideTimer = setTimeout(() => bar.classList.add("hidden"), 6000);
  }
}

function applyI18n() {
  document.documentElement.lang = isEn() ? "en" : "ru";
  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-title]").forEach(el => {
    const label = t(el.dataset.i18nTitle);
    el.title = label;
    if (el.tagName === "BUTTON") el.setAttribute("aria-label", label);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(el => {
    el.setAttribute("aria-label", t(el.dataset.i18nAria));
  });
}

// ── Disciplined Adaptive Cover-Art Accent Engine ─────────────────────────────
let vizColorPlayed = "#e57a2e";
let vizColorReflect = "rgba(229, 122, 46, 0.28)";
let lastAccentTrackId = null;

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

const WCAG_DARK_INK = [18, 14, 11];
const WCAG_LIGHT_INK = [240, 237, 232];
const WCAG_ACTIVE_SURFACE = [42, 46, 55];

function srgbLuminance(r, g, b) {
  const lin = c => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatioRgb(c1, c2) {
  const l1 = srgbLuminance(c1[0], c1[1], c1[2]);
  const l2 = srgbLuminance(c2[0], c2[1], c2[2]);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function contrastInk(r, g, b) {
  const bg = [r, g, b];
  return contrastRatioRgb(bg, WCAG_DARK_INK) >= contrastRatioRgb(bg, WCAG_LIGHT_INK)
    ? "#120e0b"
    : "#f0ede8";
}

function applyAccentTheme(rgbMain, rgbBright, rgbHover) {
  const root = document.documentElement.style;
  const hexMain = rgbToHex(...rgbMain);
  const hexBright = rgbToHex(...rgbBright);
  const hexHover = rgbToHex(...rgbHover);
  const ink = contrastInk(...rgbMain);

  root.setProperty("--accent", hexMain);
  root.setProperty("--accent-bright", hexBright);
  root.setProperty("--accent-hover", hexHover);
  root.setProperty("--accent-ink", ink);
  root.setProperty("--accent-rgb", `${rgbMain[0]}, ${rgbMain[1]}, ${rgbMain[2]}`);

  vizColorPlayed = hexMain;
  vizColorReflect = `rgba(${rgbMain[0]}, ${rgbMain[1]}, ${rgbMain[2]}, 0.28)`;
  lastVizKey = "";
}

function applyDefaultTheme() {
  applyAccentTheme([229, 122, 46], [242, 146, 75], [211, 107, 32]);
}

function applyMonochromeTheme() {
  applyAccentTheme([212, 207, 198], [227, 223, 215], [185, 180, 171]);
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
      if (d < 0.05 || l < 0.12 || l > 0.90) continue;
      const s = d / (1 - Math.abs(2 * l - 1));
      if (s < 0.24) continue;

      let h = 0;
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (max === g) h = ((b - r) / d + 2) * 60;
      else h = ((r - g) / d + 4) * 60;

      const bin = Math.floor(h / (360 / BINS)) % BINS;
      const w = Math.pow(s, 1.5) * (1 - Math.abs(l - 0.50) * 1.15);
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

    let domHue = hueSum[bestBin] / wBest;
    // Keep accent disciplined and legible; avoid purple-on-dark cliche
    if (domHue >= 250 && domHue <= 312) {
      applyDefaultTheme();
      return;
    }

    const domSat = Math.min(0.68, Math.max(0.46, satSum[bestBin] / wBest));
    let mainL = 0.56;
    let rgbMain = hslToRgb(domHue, domSat, mainL);
    const bestInkCr = (rgb) => Math.max(contrastRatioRgb(rgb, WCAG_DARK_INK), contrastRatioRgb(rgb, WCAG_LIGHT_INK));
    if (bestInkCr(rgbMain) < 5.0) {
      for (let l = 0.58; l <= 0.78; l += 0.02) {
        const cand = hslToRgb(domHue, domSat, l);
        if (contrastRatioRgb(cand, WCAG_DARK_INK) >= 5.0) {
          mainL = l;
          rgbMain = cand;
          break;
        }
      }
    }

    let brightL = Math.min(0.82, mainL + 0.08);
    let rgbBright = hslToRgb(domHue, Math.min(0.74, domSat + 0.04), brightL);
    while (contrastRatioRgb(rgbBright, WCAG_ACTIVE_SURFACE) < 5.0 && brightL < 0.86) {
      brightL += 0.02;
      rgbBright = hslToRgb(domHue, Math.min(0.74, domSat + 0.04), brightL);
    }

    const rgbHover = hslToRgb(domHue, domSat, Math.max(0.42, mainL - 0.06));
    applyAccentTheme(rgbMain, rgbBright, rgbHover);
  } catch (_) {
    applyDefaultTheme();
  }
}

function updateTrackAccent(track) {
  const tid = track ? (track.id || track.title) : null;
  if (tid === lastAccentTrackId) return;
  lastAccentTrackId = tid;

  if (!track || !track.artwork_url) {
    applyDefaultTheme();
    return;
  }

  const hi = artProxyUrl(track.artwork_url, "-t200x200.");
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    if ((appState?.current_track?.id || appState?.current_track?.title) === tid) {
      extractAndApplyCoverTheme(img);
      drawVisualizer();
    }
  };
  img.onerror = () => {
    if ((appState?.current_track?.id || appState?.current_track?.title) === tid) {
      applyDefaultTheme();
    }
  };
  img.src = hi;
}

// ── Player Bar Rendering ─────────────────────────────────────────────────────
function renderPlayer() {
  if (!appState) return;
  const tr = appState.current_track;
  const likedSet = new Set(appState.liked_ids || []);

  const isMini = !!appState.mini_mode;
  document.body.classList.toggle("mini-mode", isMini);
  if (isMini) {
    const hadOverlay = document.body.classList.contains("focus-mode")
      || document.body.classList.contains("focus-lyrics")
      || document.body.classList.contains("mobile-player-open")
      || drawerOpen;
    if (hadOverlay) {
      document.body.classList.remove("focus-mode", "focus-lyrics", "mobile-player-open");
      drawerOpen = false;
      renderDrawer();
    }
  }
  document.getElementById("route-badge").textContent = appState.connection_label || "...";
  document.getElementById("queue-count-badge").textContent = appState.queue.length;

  const coverEl = document.getElementById("player-cover");
  const likeBtn = document.getElementById("btn-player-like");
  const saveBtn = document.getElementById("btn-player-save");
  if (tr) {
    const coverSize = document.body.classList.contains("focus-mode") ? "-t500x500." : "-t200x200.";
    const artUrl = artProxyUrl(tr.artwork_url, coverSize);
    const coverSig = `${tr.id}|${coverSize}`;
    if (coverEl.dataset.tid !== coverSig) {
      coverEl.dataset.tid = coverSig;
      coverEl.innerHTML = artUrl
        ? `<img src="${escAttr(artUrl)}" onerror="__imgFallback(this)" alt="" />`
        : ICONS.note;
      updateTrackAccent(tr);
    }
    document.getElementById("player-title").textContent = tr.title;
    document.getElementById("player-artist").textContent = tr.artist + (tr.is_go_plus ? " · Go+ 30s" : "");
    updateTotalTimeLabel();
    const isLiked = likedSet.has(tr.id);
    likeBtn.innerHTML = isLiked ? ICONS.heartFilled : ICONS.heart;
    likeBtn.classList.toggle("liked", isLiked);
    const isDl = isTrackDownloaded(tr);
    if (saveBtn) {
      saveBtn.innerHTML = isDl ? ICONS.check : ICONS.download;
      saveBtn.classList.toggle("saved", isDl);
      const saveTip = t(isDl ? "tip_saved" : "tip_download");
      saveBtn.title = saveTip;
      saveBtn.setAttribute("aria-label", saveTip);
    }
  } else {
    coverEl.dataset.tid = "";
    coverEl.innerHTML = ICONS.note;
    updateTrackAccent(null);
    document.getElementById("player-title").textContent = t("nothing_playing");
    document.getElementById("player-artist").textContent = "cloudplay";
    document.getElementById("time-tot").textContent = "00:00";
    likeBtn.innerHTML = ICONS.heart;
    likeBtn.classList.remove("liked");
    if (saveBtn) {
      saveBtn.innerHTML = ICONS.download;
      saveBtn.classList.remove("saved");
      const saveTip = t("tip_download");
      saveBtn.title = saveTip;
      saveBtn.setAttribute("aria-label", saveTip);
    }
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

// ── Track Cards & Rows ───────────────────────────────────────────────────────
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
    const isDl = isTrackDownloaded(tr);
    const badgesHtml = (tr.is_go_plus || isDl) ? `<div class="card-badges">
      ${tr.is_go_plus ? `<span class="badge-go">Go+ 30s</span>` : ""}
      ${isDl ? `<span class="badge-pc" title="${escAttr(t("tip_saved"))}">${t("badge_pc")}</span>` : ""}
    </div>` : "";
    return `
      <div class="media-card ${isPlaying ? "playing" : ""}" data-idx="${i}" data-tid="${tr.id}">
        <div class="card-art-wrap">
          ${coverHtml(tr, tr.id)}
          ${badgesHtml}
          <button type="button" class="card-play-fab" data-act="play" data-idx="${i}" title="${escAttr(t("tip_play_pause"))}">${isPlaying && appState.status === "Playing" ? ICONS.pause : ICONS.play}</button>
        </div>
        <div class="card-title" title="${escAttr(tr.title)}">${esc(tr.title)}</div>
        <div class="card-sub" title="${escAttr(tr.artist)}">${esc(tr.artist)}</div>
        <div class="card-footer">
          <span class="card-dur">${fmtMs(tr.duration_ms)}</span>
          <div class="card-footer-actions">
            <button type="button" class="icon-btn sm ${isLiked ? "liked" : ""}" data-act="like" data-idx="${i}" title="${escAttr(t("tip_like"))}">${isLiked ? ICONS.heartFilled : ICONS.heart}</button>
            <button type="button" class="icon-btn sm" data-act="queue" data-idx="${i}" title="${escAttr(t("tip_add_queue"))}">${ICONS.plus}</button>
            <button type="button" class="icon-btn sm" data-act="addpl" data-idx="${i}" title="${escAttr(t("tip_add_playlist"))}">${ICONS.list}</button>
          </div>
        </div>
      </div>
    `;
  }).join("")}</div>`;

  const gridEl = container.querySelector(".card-grid");
  if (gridEl) {
    gridEl.addEventListener("click", (e) => {
      const card = e.target.closest(".media-card");
      if (!card || !gridEl.contains(card)) return;
      const idx = Number(card.dataset.idx);
      const track = tracks[idx];
      if (!track) return;
      const btn = e.target.closest("[data-act]");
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
  }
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
      ? (opts.isQueue ? `<button type="button" class="icon-btn sm" data-act="remove" data-idx="${i}" title="${escAttr(t("tip_remove"))}">${ICONS.close}</button>` : "")
      : opts.isDownloaded
      ? `<button type="button" class="icon-btn sm danger-act" data-act="delete_file" data-idx="${i}" title="${escAttr(t("tip_remove"))}">${ICONS.trash}</button>`
      : `
          <button type="button" class="icon-btn sm ${isLiked ? "liked" : ""}" data-act="like" data-idx="${i}" title="${escAttr(t("tip_like"))}">${isLiked ? ICONS.heartFilled : ICONS.heart}</button>
          ${opts.isQueue
            ? `<button type="button" class="icon-btn sm" data-act="remove" data-idx="${i}" title="${escAttr(t("tip_remove"))}">${ICONS.close}</button>`
            : `<button type="button" class="icon-btn sm" data-act="queue" data-idx="${i}" title="${escAttr(t("tip_add_queue"))}">${ICONS.plus}</button>`}
          <button type="button" class="icon-btn sm" data-act="addpl" data-idx="${i}" title="${escAttr(t("tip_add_playlist"))}">${ICONS.list}</button>
          <button type="button" class="icon-btn sm" data-act="save" data-idx="${i}" title="${escAttr(isDl ? t("tip_saved") : t("tip_download"))}">${isDl ? ICONS.check : ICONS.download}</button>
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

  const listEl = container.querySelector(".track-list");
  if (listEl) {
    listEl.addEventListener("click", (e) => {
      const row = e.target.closest(".track-row");
      if (!row || !listEl.contains(row)) return;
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
  }
}

// ── Views ────────────────────────────────────────────────────────────────────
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
      <div class="genre-chips">${genres.map(g => `<button type="button" class="genre-chip" data-genre="${escAttr(g)}">${esc(g)}</button>`).join("")}</div>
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
        <div class="card-title" title="${escAttr(p.title)}">${esc(p.title)}</div>
        <div class="card-sub">${esc(p.author)} · ${p.track_count} ${t("tracks_count")}</div>
      </div>
    `).join("")}</div>`;
    resEl.querySelectorAll("[data-pl-idx]").forEach(el => {
      el.addEventListener("click", async () => {
        const pl = pls[Number(el.dataset.plIdx)];
        const req = ++searchReqSeq;
        resEl.innerHTML = skeletonTrackRowsHtml(8, false);
        try {
          const full = await invoke("get_playlist_tracks", { playlistId: pl.id });
          if (req !== searchReqSeq) return;
          drillDown = { title: full.title, tracks: full.tracks };
          renderSearchView();
        } catch (err) {
          if (req !== searchReqSeq) return;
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
        <div class="card-art-wrap artist-avatar">${coverHtml(a.avatar_url, a.id)}</div>
        <div class="card-title" title="${escAttr(a.username)}">${esc(a.username)}</div>
        <div class="card-sub">${a.track_count} ${t("tracks_count")} · ${a.followers_count} ${t("followers")}</div>
      </div>
    `).join("")}</div>`;
    resEl.querySelectorAll("[data-art-idx]").forEach(el => {
      el.addEventListener("click", async () => {
        const art = arts[Number(el.dataset.artIdx)];
        const req = ++searchReqSeq;
        resEl.innerHTML = skeletonTrackRowsHtml(8, false);
        try {
          const tracks = await invoke("get_artist_tracks", { artistId: art.id });
          if (req !== searchReqSeq) return;
          drillDown = { title: art.username, tracks };
          renderSearchView();
        } catch (err) {
          if (req !== searchReqSeq) return;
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

function renderCollectionView(tracks, container, cfg = {}) {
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
    ? `<div class="hero-mosaic">${arts.map(u => `<img src="${escAttr(u)}" alt="" loading="lazy" onerror="__imgFallback(this)" />`).join("")}</div>`
    : arts.length >= 1
    ? `<div class="hero-mosaic single"><img src="${escAttr(arts[0])}" alt="" loading="lazy" onerror="__imgFallback(this)" /></div>`
    : `<div class="hero-mosaic single"><div class="hero-mosaic-empty">${cfg.icon || ICONS.note}</div></div>`;

  const heroHtml = cfg.title ? `
    <div class="playlist-hero">
      ${mosaicHtml}
      <div class="hero-body">
        <div class="hero-title">${esc(cfg.title)}</div>
        <div class="hero-meta">${list.length} ${t("tracks_count")} · ${fmtTotalDuration(list)}</div>
        <div class="hero-actions">
          ${cfg.backBtnHtml || ""}
          ${list.length ? `<button type="button" class="hero-play-btn" data-hero-play="1" title="${escAttr(t("play_all"))}">${ICONS.play}</button>` : ""}
          ${list.length > 1 ? `<button type="button" class="btn-surface sm" data-hero-shuffle="1">${ICONS.shuffle}<span>${t("shuffle_play")}</span></button>` : ""}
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
    renderCollectionView(libraryData.local_likes || [], el, {
      title: t("lib_likes"),
      icon: ICONS.heartFilled,
      rowOpts: { emptyText: t("empty_likes") },
    });
  } else if (librarySection === "history") {
    const tracks = (libraryData.history || []).map(h => h.track);
    renderCollectionView(tracks, el, {
      title: t("lib_history"),
      rowOpts: { emptyText: t("empty_history") },
    });
  } else if (librarySection === "downloaded") {
    renderCollectionView(downloadedTracks, el, {
      title: t("lib_downloaded"),
      icon: ICONS.hardDrive,
      extraBtnsHtml: `
        <button type="button" id="btn-dl-refresh" class="btn-surface sm">${t("sync")}</button>
        <button type="button" id="btn-dl-openfolder" class="btn-surface sm">${ICONS.folder}<span>${t("open_folder")}</span></button>`,
      rowOpts: { isDownloaded: true, emptyText: t("empty_downloaded") },
    });
    const refBtn = document.getElementById("btn-dl-refresh");
    if (refBtn) refBtn.onclick = async () => {
      el.innerHTML = skeletonTrackRowsHtml(6, true);
      try {
        downloadedTracks = await invoke("get_downloaded_tracks");
        downloadedKeys = new Set(await invoke("get_downloaded_keys"));
      } catch (err) {
        showToast(String(err));
      }
      renderLibraryView();
    };
    const fldBtn = document.getElementById("btn-dl-openfolder");
    if (fldBtn) fldBtn.onclick = () => invoke("open_downloads_folder", { subfolder: null });
  } else {
    const pls = libraryData.local_playlists || [];
    if (openedLocalPlIdx !== null && pls[openedLocalPlIdx]) {
      const pl = pls[openedLocalPlIdx];
      renderCollectionView(pl.tracks, el, {
        title: pl.title,
        backBtnHtml: `<button type="button" id="btn-lib-back" class="btn-surface sm">${ICONS.back}<span>${t("back")}</span></button>`,
        extraBtnsHtml: `
          <button type="button" id="btn-lib-dlall" class="btn-surface sm">${t("download_all")}</button>
          <button type="button" id="btn-lib-del" class="btn-surface danger sm" title="${escAttr(t("tip_remove"))}">${ICONS.trash}</button>`,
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
        <div class="card-title" title="${escAttr(p.title)}">${esc(p.title)}</div>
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
  renderCollectionView(appState?.queue || [], el, {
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
    document.getElementById("account-heading").textContent = t("nav_account");
    el.innerHTML = `<div class="empty-state">
      <h2>${t("guest_title")}</h2>
      <p>${t("guest_desc")}</p>
      <button type="button" id="btn-go-settings" class="btn-primary">${t("open_settings")}</button>
    </div>`;
    document.getElementById("btn-go-settings").onclick = () => switchView("settings");
    return;
  }

  seg.classList.remove("hidden");
  syncBtn.classList.remove("hidden");
  if (!accountData) {
    if (accountError) {
      el.innerHTML = `<div class="empty-state">
        <p>${esc(accountError)}</p>
        <button type="button" id="btn-acc-retry" class="btn-surface sm">${t("retry")}</button>
      </div>`;
      document.getElementById("btn-acc-retry").onclick = () => {
        accountError = null;
        renderAccountView();
      };
      return;
    }
    el.innerHTML = accountSection === "playlists"
      ? skeletonCardsHtml(8, false)
      : skeletonTrackRowsHtml(8, true);
    if (!accountLoading) loadAccount();
    return;
  }

  document.getElementById("account-heading").textContent = `@${accountData.user.username}`;
  if (accDlBtn) {
    accDlBtn.classList.toggle("hidden", !(!openedAccountPl && accountSection === "likes" && (accountData.likes || []).length > 0));
  }
  if (openedAccountPl) {
    renderCollectionView(openedAccountPl.tracks, el, {
      title: openedAccountPl.title,
      backBtnHtml: `<button type="button" id="btn-acc-back" class="btn-surface sm">${ICONS.back}<span>${t("back")}</span></button>`,
      extraBtnsHtml: `<button type="button" id="btn-acc-dlall" class="btn-surface sm">${t("download_all")}</button>`,
      rowOpts: {},
    });
    document.getElementById("btn-acc-back").onclick = () => { openedAccountPl = null; renderAccountView(); };
    document.getElementById("btn-acc-dlall").onclick = () => startBatchDownload(openedAccountPl.tracks, openedAccountPl.title);
    return;
  }

  if (accountSection === "likes") {
    renderCollectionView(accountData.likes || [], el, {
      title: `${t("lib_likes")} · @${accountData.user.username}`,
      icon: ICONS.heartFilled,
      rowOpts: { emptyText: t("no_results") },
    });
  } else {
    const pls = accountData.playlists || [];
    if (!pls.length) {
      el.innerHTML = `<div class="empty-state"><p>${t("no_results")}</p></div>`;
      return;
    }
    el.innerHTML = `<div class="card-grid">${pls.map((p, i) => `
      <div class="media-card" data-apl="${i}">
        <div class="card-art-wrap">${coverHtml(p.artwork_url, i + 700)}</div>
        <div class="card-title" title="${escAttr(p.title)}">${esc(p.title)}</div>
        <div class="card-sub">${p.track_count} ${t("tracks_count")}</div>
      </div>
    `).join("")}</div>`;
    el.querySelectorAll("[data-apl]").forEach(c => {
      c.onclick = async () => {
        const pl = pls[Number(c.dataset.apl)];
        const req = ++accountReqSeq;
        el.innerHTML = skeletonTrackRowsHtml(8, true);
        try {
          const full = await invoke("get_playlist_tracks", { playlistId: pl.id });
          if (req !== accountReqSeq) return;
          openedAccountPl = full;
          renderAccountView();
        } catch (err) {
          if (req !== accountReqSeq) return;
          showToast(String(err));
          renderAccountView();
        }
      };
    });
  }
}

// ── Settings & About / Legal ─────────────────────────────────────────────────
function openPrivacyModal() {
  const body = isEn() ? `
    <div class="legal-doc">
      <p>cloudplay is a local desktop client. It does not collect telemetry, analytics, crash dumps, or usage metrics, and operates no backend servers of its own.</p>
      <h4>Data Stored Locally on Your Device</h4>
      <ul>
        <li>Configuration file <span class="legal-code">config.toml</span>: language, audio output device, EQ preset, crossfade, hotkeys, and optional proxy URL.</li>
        <li>Optional SoundCloud <span class="legal-code">oauth_token</span> cookie if you enter it to synchronize likes and playlists.</li>
        <li>Local library state (likes, listening history, and local playlists) and optional disk audio cache.</li>
        <li>Tracks explicitly downloaded by you into <span class="legal-code">Music\\cloudplay</span>.</li>
      </ul>
      <h4>External Network Requests</h4>
      <ul>
        <li><strong>SoundCloud</strong>: search, metadata, artwork, and audio streams.</li>
        <li><strong>LRCLIB</strong>: requested only when you open the Lyrics tab for the active track.</li>
        <li><strong>Discord IPC</strong>: local inter-process communication only when Discord Rich Presence is enabled.</li>
      </ul>
      <p>Removing the application folder, cache, and <span class="legal-code">config.toml</span> permanently deletes all locally stored settings and tokens.</p>
    </div>
    <div class="modal-actions">
      <button type="button" id="m-legal-ok" class="btn-primary sm">${t("close")}</button>
    </div>` : `
    <div class="legal-doc">
      <p>cloudplay работает как локальный десктопный клиент. Приложение не собирает телеметрию, аналитику, отчёты о сбоях и статистику использования, а также не использует собственные серверы.</p>
      <h4>Данные, хранящиеся локально на вашем ПК</h4>
      <ul>
        <li>Файл настроек <span class="legal-code">config.toml</span>: язык, устройство вывода звука, пресет эквалайзера, crossfade, горячие клавиши и прокси (если указан).</li>
        <li>Cookie <span class="legal-code">oauth_token</span> SoundCloud, если вы добавили его вручную для синхронизации лайков и плейлистов.</li>
        <li>Локальная медиатека (лайки, история прослушивания, локальные плейлисты) и дисковый кэш аудио (если включён).</li>
        <li>Скачанные вами треки в папке <span class="legal-code">Music\\cloudplay</span>.</li>
      </ul>
      <h4>Сетевые подключения</h4>
      <ul>
        <li><strong>SoundCloud</strong>: поиск, метаданные, обложки и потоковое аудио.</li>
        <li><strong>LRCLIB</strong>: запрос выполняется только при открытии вкладки «Текст» для текущего трека.</li>
        <li><strong>Discord IPC</strong>: локальное подключение к клиенту Discord только при включённой опции Discord Rich Presence.</li>
      </ul>
      <p>Удаление кэша и файла <span class="legal-code">config.toml</span> полностью очищает все локально сохранённые параметры и токены.</p>
    </div>
    <div class="modal-actions">
      <button type="button" id="m-legal-ok" class="btn-primary sm">${t("close")}</button>
    </div>`;

  openModal(t("privacy_title"), body);
  const okBtn = document.getElementById("m-legal-ok");
  okBtn.onclick = closeModal;
  okBtn.focus();
}

function openTermsModal() {
  const body = isEn() ? `
    <div class="legal-doc">
      <h4>Open-Source License (MIT)</h4>
      <p>cloudplay is free, open-source software distributed under the MIT License (Copyright 2026 cloudplay contributors). Permission is granted to use, copy, modify, and distribute the software subject to the MIT License notice included in the repository.</p>
      <h4>No Affiliation with SoundCloud</h4>
      <p>cloudplay is an independent third-party desktop client and is not affiliated with, endorsed by, or sponsored by SoundCloud Global Limited &amp; Co. KG. All trademarks and audio content belong to their respective owners.</p>
      <h4>Terms of Local Use</h4>
      <p>You are responsible for using this client, including account synchronization and offline downloads, in compliance with SoundCloud's Terms of Use and applicable copyright laws in your jurisdiction.</p>
      <h4>Warranty Disclaimer</h4>
      <p>The software is provided "as is", without warranty of any kind, express or implied, including but not limited to merchantability, fitness for a particular purpose, and noninfringement.</p>
    </div>
    <div class="modal-actions">
      <button type="button" id="m-legal-ok" class="btn-primary sm">${t("close")}</button>
    </div>` : `
    <div class="legal-doc">
      <h4>Открытая лицензия (MIT)</h4>
      <p>cloudplay является бесплатным программным обеспечением с открытым исходным кодом и распространяется по лицензии MIT (Copyright 2026 cloudplay contributors). Исходный код и текст лицензии доступны в репозитории проекта.</p>
      <h4>Отсутствие аффилиации с SoundCloud</h4>
      <p>cloudplay является независимым сторонним клиентом и не аффилирован, не одобрен и не спонсируется SoundCloud Global Limited &amp; Co. KG. Все товарные знаки и аудиоматериалы принадлежат их правообладателям.</p>
      <h4>Условия использования локального клиента</h4>
      <p>Пользователь самостоятельно несёт ответственность за использование клиента, включая синхронизацию аккаунта и сохранение треков на диск, в соответствии с правилами SoundCloud и действующим законодательством об авторском праве.</p>
      <h4>Отказ от гарантий</h4>
      <p>Программное обеспечение предоставляется «как есть» (as is), без каких-либо явных или подразумеваемых гарантий, включая гарантии пригодности для конкретной цели и отсутствия нарушений прав третьих лиц.</p>
    </div>
    <div class="modal-actions">
      <button type="button" id="m-legal-ok" class="btn-primary sm">${t("close")}</button>
    </div>`;

  openModal(t("terms_title"), body);
  const okBtn = document.getElementById("m-legal-ok");
  okBtn.onclick = closeModal;
  okBtn.focus();
}

function toggleRow(key, title, desc, checked) {
  return `<div class="setting-row">
    <div class="setting-info"><span class="setting-title">${title}</span><span class="setting-desc">${desc}</span></div>
    <label class="switch"><input type="checkbox" data-toggle="${key}" ${checked ? "checked" : ""}><span class="slider"></span></label>
  </div>`;
}

function renderSettingsView() {
  if (!appState) return;
  const c = appState.config;
  const cacheMb = (appState.cache_size_bytes / (1024 * 1024)).toFixed(1);
  const el = document.getElementById("settings-content");
  const prevScroll = el.scrollTop || 0;

  const eqPresets = ["Flat", "BassBoost", "Club", "Vocal", "Treble", "Soft"];
  const eqNames = { Flat: "Flat", BassBoost: "Bass+", Club: "Club", Vocal: "Vocal", Treble: "Treble", Soft: "Soft" };

  const buildOutputOptions = (devs) => {
    const cur = c.output_device || "";
    const opts = [`<option value="">${t("output_default")}</option>`];
    const seen = new Set([""]);
    for (const d of (devs || [])) {
      if (seen.has(d)) continue;
      seen.add(d);
      opts.push(`<option value="${escAttr(d)}" ${d === cur ? "selected" : ""}>${esc(d)}</option>`);
    }
    if (cur && !seen.has(cur)) {
      opts.push(`<option value="${escAttr(cur)}" selected>${esc(cur)}</option>`);
    }
    return opts.join("");
  };

  el.innerHTML = `
    <div class="settings-group">
      <div class="settings-group-label">${t("set_group_audio")}</div>
      <div class="settings-panel">
        <div class="setting-row">
          <div class="setting-info"><span class="setting-title">${t("set_output")}</span><span class="setting-desc">${t("set_output_desc")}</span></div>
          <div class="setting-ctrl-row">
            <select id="sel-output-device" class="setting-select">
              ${buildOutputOptions(cachedAudioDevices)}
            </select>
            <button type="button" id="btn-refresh-audio" class="btn-surface sm" title="${escAttr(t("sync"))}">${t("sync")}</button>
          </div>
        </div>
        <div class="setting-row">
          <div class="setting-info"><span class="setting-title">${t("set_eq")}</span><span class="setting-desc">${t("set_eq_desc")}</span></div>
          <div class="seg-control">${eqPresets.map(p => `<button type="button" class="seg-btn ${c.eq_preset === p ? "active" : ""}" data-set-eq="${p}">${eqNames[p]}</button>`).join("")}</div>
        </div>
        ${toggleRow("normalize_volume", t("set_norm"), t("set_norm_desc"), c.normalize_volume)}
        <div class="setting-row">
          <div class="setting-info"><span class="setting-title">${t("set_crossfade")}</span><span class="setting-desc">${t("set_crossfade_desc")}</span></div>
          <div class="seg-control">${[0, 2, 3, 5].map(s => `<button type="button" class="seg-btn ${(c.crossfade_secs || 0) === s ? "active" : ""}" data-set-xfade="${s}">${s === 0 ? t("off") : `${s}s`}</button>`).join("")}</div>
        </div>
        ${toggleRow("autoplay_related", t("set_autoplay"), t("set_autoplay_desc"), c.autoplay_related)}
        ${toggleRow("skip_go_plus_previews", t("set_skip_go"), t("set_skip_go_desc"), c.skip_go_plus_previews)}
      </div>
    </div>

    <div class="settings-group">
      <div class="settings-group-label">${t("set_group_interface")}</div>
      <div class="settings-panel">
        <div class="setting-row">
          <div class="setting-info"><span class="setting-title">${t("set_lang")}</span><span class="setting-desc">${t("set_lang_desc")}</span></div>
          <div class="seg-control">
            <button type="button" class="seg-btn ${c.language !== "en" ? "active" : ""}" data-set-lang="ru">Русский</button>
            <button type="button" class="seg-btn ${c.language === "en" ? "active" : ""}" data-set-lang="en">English</button>
          </div>
        </div>
        ${toggleRow("visualizer_spectrum", t("set_viz"), t("set_viz_desc"), c.visualizer_spectrum)}
        ${toggleRow("close_to_tray", t("set_tray"), t("set_tray_desc"), c.close_to_tray)}
        ${toggleRow("discord_rpc", t("set_discord"), t("set_discord_desc"), c.discord_rpc)}
      </div>
    </div>

    <div class="settings-group">
      <div class="settings-group-label">${t("set_group_network")}</div>
      <div class="settings-panel">
        <div class="setting-row">
          <div class="setting-info"><span class="setting-title">${t("set_downloads")}</span><span class="setting-desc">${t("set_downloads_desc")}</span></div>
          <button type="button" id="btn-open-downloads" class="btn-surface sm">${ICONS.folder}<span>${t("open_folder")}</span></button>
        </div>
        <div class="setting-row">
          <div class="setting-info"><span class="setting-title">${t("set_cache")} (${cacheMb} / ${c.cache_max_mb} MB)</span><span class="setting-desc">${t("set_cache_desc")}</span></div>
          <div class="setting-ctrl-row">
            <button type="button" id="btn-clear-cache" class="btn-surface sm">${t("clear_cache")}</button>
            <label class="switch"><input type="checkbox" data-toggle="cache_enabled" ${c.cache_enabled ? "checked" : ""}><span class="slider"></span></label>
          </div>
        </div>
        ${toggleRow("dpi_bypass", t("set_dpi"), t("set_dpi_desc"), c.dpi_bypass)}
        <div class="setting-row">
          <div class="setting-info"><span class="setting-title">${t("set_proxy")}</span><span class="setting-desc">${t("set_proxy_desc")}</span></div>
          <div class="setting-ctrl-row">
            <input id="inp-proxy" class="setting-input" value="${escAttr(c.proxy || "")}" placeholder="socks5h://127.0.0.1:1080" />
            <button type="button" id="btn-save-proxy" class="btn-surface sm">${t("save")}</button>
          </div>
        </div>
        <div class="setting-row">
          <div class="setting-info"><span class="setting-title">${t("set_token")}</span><span class="setting-desc">${t("set_token_desc")}</span></div>
          <div class="setting-ctrl-row">
            <input id="inp-token" class="setting-input" type="password" value="${escAttr(c.oauth_token || "")}" placeholder="oauth_token" />
            <button type="button" id="btn-save-token" class="btn-surface sm">${t("save")}</button>
          </div>
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="settings-group-label">${t("set_group_hotkeys")}</div>
      <div class="settings-panel">
        <div class="setting-row hotkeys-card">
          <div class="hotkeys-head">
            <div class="setting-info"><span class="setting-title">${t("set_hotkeys")}</span><span class="setting-desc">${t("set_hotkeys_desc")}</span></div>
            <button type="button" id="btn-reset-hotkeys" class="btn-surface sm">${t("reset_hotkeys")}</button>
          </div>
          <div class="hotkeys-grid">
            ${HOTKEY_ACTIONS.map(act => {
              const hk = getHotkeys();
              const isRec = recordingHotkeyAction === act;
              return `<div class="hotkey-row">
                <span>${t("hk_" + act)}</span>
                <button type="button" class="hotkey-btn ${isRec ? "recording" : ""}" data-hk-act="${act}">
                  ${isRec ? t("press_key") : esc(fmtKeyCode(hk[act]))}
                </button>
              </div>`;
            }).join("")}
          </div>
        </div>
      </div>
    </div>

    <div class="settings-group">
      <div class="settings-group-label">${t("set_group_about")}</div>
      <div class="settings-panel">
        <div class="about-meta-list">
          <div class="about-meta-cell">
            <span class="about-meta-key">${t("about_ver_k")}</span>
            <span class="about-meta-val">v${APP_VERSION}</span>
          </div>
          <div class="about-meta-cell">
            <span class="about-meta-key">${t("about_engine_k")}</span>
            <span class="about-meta-val">Rust + Tauri v2</span>
          </div>
          <div class="about-meta-cell">
            <span class="about-meta-key">${t("about_license_k")}</span>
            <span class="about-meta-val">MIT</span>
          </div>
          <div class="about-meta-cell">
            <span class="about-meta-key">${t("about_model_k")}</span>
            <span class="about-meta-val">${t("about_model_v")}</span>
          </div>
        </div>
        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-title">${t("privacy_title")}</span>
            <span class="setting-desc">${t("privacy_short")}</span>
          </div>
          <button type="button" id="btn-open-privacy" class="btn-surface sm">${t("read_more")}</button>
        </div>
        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-title">${t("terms_title")}</span>
            <span class="setting-desc">${t("terms_short")}</span>
          </div>
          <button type="button" id="btn-open-terms" class="btn-surface sm">${t("read_more")}</button>
        </div>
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
      cachedAudioDevices = devs;
      selOut.innerHTML = buildOutputOptions(devs);
    } catch (_) {}
  };
  if (!cachedAudioDevices) loadAudioDevs();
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
    accountReqSeq++;
    accountLoading = false;
    accountData = null;
    accountError = null;
    await invoke("update_settings", { patch: { oauth_token: document.getElementById("inp-token").value } });
    showToast(t("saved_toast"));
  };
  document.getElementById("btn-open-privacy").onclick = openPrivacyModal;
  document.getElementById("btn-open-terms").onclick = openTermsModal;
  el.scrollTop = prevScroll;
}

// ── Right Drawer (Now / Lyrics / Up Next) ────────────────────────────────────
function renderDrawer() {
  const drawer = document.getElementById("drawer");
  drawer.classList.toggle("hidden", !drawerOpen);
  const btnLyr = document.getElementById("btn-lyrics");
  const btnDq = document.getElementById("btn-drawer-queue");
  if (btnLyr) btnLyr.classList.toggle("active", drawerOpen && drawerTab === "lyrics");
  if (btnDq) btnDq.classList.toggle("active", drawerOpen && drawerTab === "queue");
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
        <div class="now-cover" id="now-panel-cover" title="${escAttr(t("tip_focus_mode"))}">
          ${artUrl ? `<img src="${escAttr(artUrl)}" onerror="__imgFallback(this)" alt="" />` : `<div class="hero-mosaic-empty">${ICONS.note}</div>`}
        </div>
        <div class="now-meta-row">
          <div style="min-width:0;flex:1">
            <div class="now-title">${esc(tr.title)}</div>
            <div class="now-artist">${esc(tr.artist)}</div>
          </div>
          <div class="now-actions">
            <button type="button" id="now-btn-like" class="icon-btn ${isLiked ? "liked" : ""}" title="${escAttr(t("tip_like"))}">${isLiked ? ICONS.heartFilled : ICONS.heart}</button>
            <button type="button" id="now-btn-save" class="icon-btn" title="${escAttr(isDl ? t("tip_saved") : t("tip_download"))}">${isDl ? ICONS.check : ICONS.download}</button>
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
        setTimeout(resizeCanvas, 50);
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
    body.innerHTML = skeletonLyricsHtml();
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
        <button type="button" id="btn-lyr-minus" class="btn-surface sm" title="${escAttr(t("tip_lyr_earlier"))}">-0.5s</button>
        <button type="button" id="btn-lyr-reset" class="btn-surface sm" title="${escAttr(t("tip_lyr_reset"))}">${sign}${offSec}s</button>
        <button type="button" id="btn-lyr-plus" class="btn-surface sm" title="${escAttr(t("tip_lyr_later"))}">+0.5s</button>
      </div>
      <div class="lyrics-container" id="lyrics-list">${d.synced.map((l, i) => {
        const lineContent = l.text
          ? esc(l.text)
          : `<span class="lyric-instrumental">${ICONS.wave}<span>${esc(t("instrumental"))}</span></span>`;
        return `<div class="lyric-line" data-lidx="${i}" data-ms="${l.time_ms}">${lineContent}</div>`;
      }).join("")}</div>`;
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

// ── Canvas Visualizer (Waveform / 32-Band FFT Spectrum) ──────────────────────
let vizCanvasEl = null;
let vizCtx = null;
let vizCachedW = 0;
let vizCachedH = 0;
let vizCachedCssW = 0;
let vizCachedDpr = 1;
let lastVizKey = "";
let timeCurEl = null;
let lastTimeCurStr = "";

function setTimeCurText(ms) {
  if (!timeCurEl) timeCurEl = document.getElementById("time-cur");
  if (!timeCurEl) return;
  const s = fmtMs(ms);
  if (s !== lastTimeCurStr) {
    lastTimeCurStr = s;
    timeCurEl.textContent = s;
  }
}

function invalidateVizSize() {
  vizCachedW = 0;
  vizCachedH = 0;
  lastVizKey = "";
}

function resizeCanvas() {
  invalidateVizSize();
  drawVisualizer();
}

function drawVisualizer() {
  if (document.hidden || !appState) return;
  if (!vizCanvasEl) {
    vizCanvasEl = document.getElementById("viz-canvas");
    if (vizCanvasEl) {
      vizCtx = vizCanvasEl.getContext("2d");
      if (window.ResizeObserver) {
        new ResizeObserver(() => resizeCanvas()).observe(vizCanvasEl);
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

  const dur = appState.current_track?.duration_ms || 0;
  const shownMs = isDraggingSeek ? dragPreviewMs : currentPosMs;
  const progress = dur > 0 ? Math.min(1, Math.max(0, shownMs / dur)) : 0;

  if (appState.config.visualizer_spectrum) {
    lastVizKey = "";
    ctx.clearRect(0, 0, w, h);
    const bars = spectrumBars;
    const count = bars.length;
    const gap = Math.max(2, Math.floor(w * 0.006));
    const barW = Math.max(2, (w - gap * (count - 1)) / count);
    for (let i = 0; i < count; i++) {
      const ratio = i / count;
      const lvl = Math.max(4, bars[i] || 0) / 100;
      const bh = Math.max(2 * dpr, lvl * (h - 2 * dpr));
      const x = i * (barW + gap);
      ctx.fillStyle = ratio <= progress ? vizColorPlayed : "rgba(240, 237, 232, 0.16)";
      ctx.fillRect(x, h - bh, barW, bh);
    }
    return;
  }

  const peaks = appState.waveform_peaks || [];
  const playheadPx = Math.round(w * progress);
  const vizKey = `${w}|${h}|${playheadPx}|${peaks.length}|${vizColorPlayed}`;
  if (vizKey === lastVizKey) return;
  lastVizKey = vizKey;

  ctx.clearRect(0, 0, w, h);
  if (peaks.length === 0) {
    const cy = h / 2;
    const th = 3 * dpr;
    ctx.fillStyle = "rgba(240, 237, 232, 0.14)";
    ctx.fillRect(0, cy - th / 2, w, th);
    ctx.fillStyle = vizColorPlayed;
    ctx.fillRect(0, cy - th / 2, w * progress, th);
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

    ctx.fillStyle = played ? vizColorPlayed : "rgba(240, 237, 232, 0.18)";
    ctx.fillRect(x, midY - topH, barW, topH);
    ctx.fillStyle = played ? vizColorReflect : "rgba(240, 237, 232, 0.07)";
    ctx.fillRect(x, midY + 1 * dpr, barW, botH);
  }

  if (dur > 0 && progress > 0 && progress < 1) {
    const px = Math.round(w * progress);
    ctx.fillStyle = "rgba(240, 237, 232, 0.88)";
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
    <input id="m-url-inp" class="modal-input" placeholder="${escAttr(t("modal_url_ph"))}" />
    <div class="modal-actions">
      <button type="button" id="m-cancel" class="btn-surface sm">${t("cancel")}</button>
      <button type="button" id="m-ok" class="btn-primary sm">${t("open")}</button>
    </div>
  `);
  const inp = document.getElementById("m-url-inp");
  inp.focus();
  const submit = async () => {
    const url = inp.value.trim();
    if (!url) return;
    closeModal();
    showToast(t("resolving_url"));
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

function openNewPlaylistModal(trackToAdd = null) {
  openModal(t("modal_pl_title"), `
    <input id="m-pl-inp" class="modal-input" placeholder="${escAttr(t("modal_pl_ph"))}" />
    <div class="modal-actions">
      <button type="button" id="m-cancel" class="btn-surface sm">${t("cancel")}</button>
      <button type="button" id="m-ok" class="btn-primary sm">${t("create")}</button>
    </div>
  `);
  const inp = document.getElementById("m-pl-inp");
  inp.focus();
  const submit = async () => {
    const title = inp.value.trim();
    if (!title) return;
    try {
      await invoke("create_local_playlist", { title });
      closeModal();
      await refreshLibrary();
      if (trackToAdd && (libraryData.local_playlists || []).length > 0) {
        const newIdx = libraryData.local_playlists.length - 1;
        await invoke("add_to_local_playlist", { playlistIdx: newIdx, track: trackToAdd });
        await refreshLibrary();
      }
      showToast(`+ ${title}`);
    } catch (err) {
      showToast(String(err));
    }
  };
  document.getElementById("m-cancel").onclick = closeModal;
  document.getElementById("m-ok").onclick = submit;
  inp.onkeydown = e => { if (e.key === "Enter") submit(); };
}

function openAddToPlaylistModal(track) {
  const pls = libraryData.local_playlists || [];
  if (!pls.length) {
    openNewPlaylistModal(track);
    return;
  }
  openModal(t("modal_add_pl_title"), `
    <div class="track-list">${pls.map((p, i) => `
      <div class="track-row" data-pick-pl="${i}">
        ${ICONS.noteSm}
        <div class="track-info"><div class="track-title">${esc(p.title)}</div><div class="track-artist">${p.tracks.length} ${t("tracks_count")}</div></div>
      </div>
    `).join("")}</div>
  `);
  document.querySelectorAll("[data-pick-pl]").forEach(r => {
    r.onclick = async () => {
      const idx = Number(r.dataset.pickPl);
      try {
        await invoke("add_to_local_playlist", { playlistIdx: idx, track });
        closeModal();
        await refreshLibrary();
        showToast(`+ ${pls[idx].title}`);
      } catch (err) {
        showToast(String(err));
      }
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
  const req = ++searchReqSeq;
  drillDown = null;
  document.getElementById("drilldown-bar").classList.add("hidden");
  document.getElementById("search-results").innerHTML = skeletonCardsHtml(10, searchKind === "artists");
  try {
    const res = await invoke("search", { query: q, kind: searchKind });
    if (req !== searchReqSeq) return;
    searchResults = res;
    renderSearchView();
  } catch (err) {
    if (req !== searchReqSeq) return;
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
  if (accountLoading) return;
  const req = ++accountReqSeq;
  accountLoading = true;
  accountError = null;
  try {
    const data = await invoke("sync_account");
    if (req !== accountReqSeq) return;
    accountData = data;
  } catch (err) {
    if (req !== accountReqSeq) return;
    accountError = String(err);
    showToast(accountError);
  } finally {
    if (req === accountReqSeq) {
      accountLoading = false;
      if (activeView === "account") renderAccountView();
    }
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
  sClear.onclick = () => { searchReqSeq++; sInp.value = ""; sClear.classList.add("hidden"); searchResults = null; drillDown = null; renderSearchView(); sInp.focus(); };

  document.querySelectorAll("#search-kind-seg .seg-btn").forEach(b => {
    b.onclick = () => {
      searchKind = b.dataset.kind;
      document.querySelectorAll("#search-kind-seg .seg-btn").forEach(x => x.classList.toggle("active", x === b));
      if (sInp.value.trim()) doSearch();
    };
  });

  document.getElementById("btn-drilldown-back").onclick = () => { searchReqSeq++; drillDown = null; renderSearchView(); };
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
        document.querySelectorAll("#library-seg .seg-btn").forEach(x => x.classList.toggle("active", x === b));
        document.getElementById("library-content").innerHTML = skeletonTrackRowsHtml(6, true);
        try {
          downloadedTracks = await invoke("get_downloaded_tracks");
          downloadedKeys = new Set(await invoke("get_downloaded_keys"));
        } catch (err) {
          showToast(String(err));
        }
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
  document.getElementById("btn-account-sync").onclick = () => {
    accountReqSeq++;
    accountLoading = false;
    accountData = null;
    accountError = null;
    renderAccountView();
  };

  document.getElementById("btn-queue-downloadall").onclick = () => {
    if (appState?.queue?.length) startBatchDownload(appState.queue, "Queue");
  };
  document.getElementById("btn-queue-clear").onclick = () => invoke("queue_clear");
  document.getElementById("btn-dl-folder").onclick = () => invoke("open_downloads_folder", { subfolder: lastDownloadFolder });
  document.getElementById("btn-dl-cancel").onclick = () => invoke("cancel_batch_download");
  document.getElementById("btn-open-url").onclick = openUrlModal;
  document.getElementById("btn-new-playlist").onclick = () => openNewPlaylistModal();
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
    showToast(`${t("downloading_label")}: ${appState.current_track.title}`);
    invoke("export_track", { track: appState.current_track }).then(() => refreshDownloaded()).catch(err => showToast(String(err)));
  };
  const toggleLyricsPanel = () => {
    if (document.body.classList.contains("mini-mode")) return;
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
  document.getElementById("btn-lyrics").onclick = toggleLyricsPanel;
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

  // Desktop Fullscreen Listening / Focus Mode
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
      if (document.body.classList.contains("mini-mode")) return;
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
  let volSaveTimer = null;
  const setVolFast = (v, persistNow) => {
    const clamped = Math.min(1, Math.max(0, v));
    if (appState?.config) appState.config.volume = clamped;
    volSlider.value = Math.round(clamped * 100);
    const muteBtn = document.getElementById("btn-mute");
    if (muteBtn) {
      muteBtn.innerHTML = clamped === 0 ? ICONS.volMute : (clamped < 0.5 ? ICONS.volLow : ICONS.volHigh);
    }
    if (persistNow) {
      clearTimeout(volSaveTimer);
      volSaveTimer = null;
      invoke("set_volume", { volume: clamped, persist: true });
    } else {
      invoke("set_volume", { volume: clamped, persist: false });
      clearTimeout(volSaveTimer);
      volSaveTimer = setTimeout(() => {
        volSaveTimer = null;
        invoke("set_volume", { volume: clamped, persist: true });
      }, 280);
    }
  };
  volSlider.oninput = () => setVolFast(Number(volSlider.value) / 100, false);
  volSlider.onchange = () => setVolFast(Number(volSlider.value) / 100, true);
  document.querySelector(".player-right").addEventListener("wheel", e => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.05 : -0.05;
    setVolFast((appState?.config?.volume ?? 0.8) + delta, false);
  }, { passive: false });
  document.getElementById("btn-mute").onclick = () => {
    const cur = appState?.config?.volume ?? 0.8;
    if (cur > 0) { lastMutedVol = cur; setVolFast(0, true); }
    else setVolFast(lastMutedVol || 0.8, true);
  };

  // Click / Drag seek on Canvas visualizer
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

  // Global customizable keyboard + Numpad shortcuts (RU & EN layout-independent via e.code)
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

    if (e.key === "Escape" && !document.getElementById("modal-backdrop").classList.contains("hidden")) {
      closeModal();
      return;
    }
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
      if (e.key === "Escape") document.activeElement.blur();
      return;
    }
    if (e.key === "Escape" && document.body.classList.contains("focus-mode")) {
      exitFocusMode();
      return;
    }
    if (e.key === "Escape" && document.body.classList.contains("mobile-player-open")) {
      document.body.classList.remove("mobile-player-open");
      setTimeout(resizeCanvas, 50);
      return;
    }

    if (e.code === "Escape") {
      if (appState?.mini_mode) invoke("toggle_mini_player");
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
    else if (code === hk.toggle_lyrics) toggleLyricsPanel();
    else if (code === "KeyU") openUrlModal();
  });

  document.getElementById("time-tot").onclick = () => {
    showRemainingTime = !showRemainingTime;
    localStorage.setItem("cp_remaining_time", showRemainingTime ? "1" : "0");
    updateTotalTimeLabel();
  };

  window.addEventListener("resize", () => resizeCanvas());
}

// In-place lightweight DOM patch for playing/liked states (zero scroll reset)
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
  const resEl = document.getElementById("search-results");
  if (resEl) resEl.innerHTML = skeletonCardsHtml(8, false);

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

    patchPlayingAndLikedInPlace();

    if (activeView === "queue" && prevQueueLen !== appState.queue.length) {
      renderQueueView();
    } else if (activeView === "settings" && document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "SELECT") {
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
      setTimeCurText(currentPosMs);
      if (showRemainingTime) updateTotalTimeLabel();
    }
    drawVisualizer();
    updateActiveLyricLine();
  });

  await listen("download:progress", (ev) => updateDownloadBar(ev.payload));
  await listen("app:toast", (ev) => showToast(ev.payload));
}

boot();
