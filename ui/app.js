const { invoke } = window.__TAURI__.core;
const { listen } = window.__TAURI__.event;

const APP_VERSION = "0.2.22";

function pluralRu(n, one, few, many) {
  const abs = Math.abs(Math.floor(n)) % 100;
  const last = abs % 10;
  if (abs >= 11 && abs <= 19) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

function fmtCount(n, type) {
  if (isEn()) {
    const map = {
      tracks: n === 1 ? "track" : "tracks",
      plays: n === 1 ? "play" : "plays",
      followers: n === 1 ? "follower" : "followers",
    };
    return `${n} ${map[type] || type}`;
  }
  const map = {
    tracks: ["трек", "трека", "треков"],
    plays: ["раз", "раза", "раз"],
    followers: ["подписчик", "подписчика", "подписчиков"],
  };
  const forms = map[type];
  return forms ? `${n} ${pluralRu(n, forms[0], forms[1], forms[2])}` : String(n);
}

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
    search_placeholder: "Что хочешь послушать?",
    your_library: "Моя медиатека",
    nav_home: "Главная",
    tip_nav_back: "Назад",
    tip_nav_fwd: "Вперёд",
    home_all: "Всё",
    browse_genres: "Обзор по жанрам",
    greet_morning: "Доброе утро",
    greet_afternoon: "Добрый день",
    greet_evening: "Добрый вечер",
    greet_night: "Доброй ночи",
    type_playlist: "Плейлист",
    type_offline: "Офлайн-коллекция",
    type_history: "История прослушивания",
    type_queue: "Очередь воспроизведения",
    type_profile: "Профиль SoundCloud",
    open_queue: "Открыть очередь",
    show_all: "Все",
    nav_stats: "Статистика",
    stats_total_time: "Всего прослушано",
    stats_total_plays: "Запусков треков",
    stats_unique_tracks: "Уникальных треков",
    stats_top_artists: "Топ исполнителей",
    stats_top_tracks: "Топ треков по времени",
    stats_empty_h: "Пока нет данных",
    stats_empty_p: "Включите любой трек — время прослушивания сохраняется автоматически, даже в трее.",
    stats_reset: "Сбросить",
    stats_reset_confirm: "Сбросить всю статистику времени прослушивания и счётчики запусков?",
    stats_reset_done: "Статистика очищена",
    stats_listened_prefix: "Прослушано",
    stats_plays_short: "раз",
    dur_s: "с",
    pinned_sub: "Закреплено",
    recent_sub: "Недавние треки",
    queue_sub: "Текущая очередь",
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
    set_theme_mode: "Оформление",
    set_theme_mode_desc: "Динамический фон и цвет кнопок от обложки трека или спокойная тёмная тема",
    theme_dynamic: "Динамичная",
    theme_static_dark: "Тёмная",
    set_tray: "Сворачивать в трей при закрытии",
    set_tray_desc: "Воспроизведение продолжится в фоне; выход через меню трея",
    set_autoplay: "Автовоспроизведение похожих",
    set_autoplay_desc: "Добавлять похожие треки после окончания очереди",
    set_eq: "Эквалайзер (5 полос)",
    set_eq_desc: "Пресет обработки звука (клавиша E)",
    set_norm: "Нормализация громкости",
    set_norm_desc: "Выравнивание громкости с мягким лимитером",
    set_viz: "Визуализатор",
    set_viz_desc: "Полоса прогресса или 32-полосный FFT-спектр (клавиша V)",
    set_skip_go: "Пропускать Go+ превью",
    set_skip_go_desc: "Автоматически пропускать 30-секундные ознакомительные треки",
    set_cache: "Кэш на диске",
    set_cache_desc: "Хранить прослушанные треки локально",
    clear_cache: "Очистить кэш",
    set_discord: "Discord Rich Presence",
    set_discord_desc: "Отображать текущий трек (нужен свой Discord App ID)",
    set_discord_app_id: "Discord App ID",
    set_discord_app_id_desc: "Application ID из Discord Developer Portal",
    set_dpi: "DPI Bypass (DoH + TLS split)",
    set_dpi_desc: "Автоматический обход при блокировке API",
    set_proxy: "Прокси (HTTP / SOCKS5)",
    set_proxy_desc: "Пусто для автоопределения (например, socks5h://127.0.0.1:1080)",
    set_token: "SoundCloud oauth_token",
    set_token_desc: "Cookie oauth_token для синхронизации аккаунта",
    token_saved_ph: "•••••••• (сохранён)",
    clear_token: "Удалить",
    delete_file_confirm_title: "Удалить файл с диска?",
    delete_file_confirm_desc: "Файл будет удалён без возможности восстановления:",
    delete_btn: "Удалить",
    lyrics_not_found: "Текст не найден",
    play_first_lyrics: "Включите трек для отображения текста",
    instrumental: "Инструментал",
    now_playing: "Сейчас",
    next_in_queue: "Следующий в очереди",
    filter_placeholder: "Фильтр по названию или артисту...",
    shuffle_play: "Вперемешку",
    set_crossfade: "Плавное затухание",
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
    col_title: "Название",
    tip_now_playing: "Экран «Сейчас играет»",
    tip_more: "Ещё",
    ctx_play: "Воспроизвести",
    ctx_pause: "Пауза",
    ctx_unlike: "Удалить из лайков",
    playlist_label: "Плейлист",
    downloaded_sub: "Локальные треки",
  },
  en: {
    nav_search: "Search",
    nav_library: "Library",
    nav_queue: "Queue",
    nav_account: "Account",
    nav_settings: "Settings",
    paste_url: "Open URL",
    local_playlists: "Playlists",
    search_placeholder: "What do you want to play?",
    your_library: "Your Library",
    nav_home: "Home",
    tip_nav_back: "Go back",
    tip_nav_fwd: "Go forward",
    home_all: "All",
    browse_genres: "Browse by genre",
    greet_morning: "Good morning",
    greet_afternoon: "Good afternoon",
    greet_evening: "Good evening",
    greet_night: "Good night",
    type_playlist: "Playlist",
    type_offline: "Offline collection",
    type_history: "Listening history",
    type_queue: "Playback queue",
    type_profile: "SoundCloud profile",
    open_queue: "Open queue",
    show_all: "Show all",
    nav_stats: "Stats",
    stats_total_time: "Total listening time",
    stats_total_plays: "Total plays",
    stats_unique_tracks: "Unique tracks",
    stats_top_artists: "Top artists",
    stats_top_tracks: "Top tracks by time",
    stats_empty_h: "No listening data yet",
    stats_empty_p: "Play any track — listening time is tracked automatically, even in the tray.",
    stats_reset: "Reset",
    stats_reset_confirm: "Reset all tracked listening time and play counts?",
    stats_reset_done: "Listening stats cleared",
    stats_listened_prefix: "Listened",
    stats_plays_short: "plays",
    dur_s: "s",
    pinned_sub: "Pinned",
    recent_sub: "Recent tracks",
    queue_sub: "Current queue",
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
    set_theme_mode: "Theme mode",
    set_theme_mode_desc: "Dynamic cover-art backdrop and accent colors, or static neutral dark theme",
    theme_dynamic: "Dynamic",
    theme_static_dark: "Static Dark",
    set_tray: "Minimize to tray on close",
    set_tray_desc: "Keep playing in background; quit from the tray menu",
    set_autoplay: "Autoplay related tracks",
    set_autoplay_desc: "Queue related tracks when playback reaches the end",
    set_eq: "5-Band Equalizer",
    set_eq_desc: "Audio EQ preset (key E)",
    set_norm: "Volume normalization",
    set_norm_desc: "RMS loudness leveling with soft limiter",
    set_viz: "Visualizer",
    set_viz_desc: "Progress bar or 32-band FFT spectrum (key V)",
    set_skip_go: "Skip Go+ previews",
    set_skip_go_desc: "Automatically skip 30-second preview tracks",
    set_cache: "Disk cache",
    set_cache_desc: "Store played tracks locally",
    clear_cache: "Clear Cache",
    set_discord: "Discord Rich Presence",
    set_discord_desc: "Show active track (requires your own Discord App ID)",
    set_discord_app_id: "Discord App ID",
    set_discord_app_id_desc: "Application ID from Discord Developer Portal",
    set_dpi: "DPI Bypass (DoH + TLS split)",
    set_dpi_desc: "Automatic bypass when ISP blocks API",
    set_proxy: "Proxy (HTTP / SOCKS5)",
    set_proxy_desc: "Leave empty for auto (e.g. socks5h://127.0.0.1:1080)",
    set_token: "SoundCloud oauth_token",
    set_token_desc: "Browser oauth_token cookie for account sync",
    token_saved_ph: "•••••••• (saved)",
    clear_token: "Remove",
    delete_file_confirm_title: "Delete file from disk?",
    delete_file_confirm_desc: "This audio file will be permanently removed:",
    delete_btn: "Delete",
    lyrics_not_found: "Lyrics not found",
    play_first_lyrics: "Play a track to view lyrics",
    instrumental: "Instrumental",
    now_playing: "Now",
    next_in_queue: "Next in queue",
    filter_placeholder: "Filter by title or artist...",
    shuffle_play: "Shuffle",
    set_crossfade: "Smooth fade",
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
    col_title: "Title",
    tip_now_playing: "Now playing view",
    tip_more: "More options",
    ctx_play: "Play",
    ctx_pause: "Pause",
    ctx_unlike: "Remove from Likes",
    playlist_label: "Playlist",
    downloaded_sub: "Local tracks",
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
let sidebarFilter = null; // null | "playlists"
let hasActivatedColor = false;
let dynamicThemeEnabled = localStorage.getItem("cp_dynamic_theme") !== "0";
let listenStats = null;
let statsRefreshTimer = null;

function cleanArtist(trackOrStr) {
  const isObj = trackOrStr && typeof trackOrStr === "object";
  const raw = String(isObj ? (trackOrStr.artist || "") : (trackOrStr || "")).trim();
  if (!raw) return "";
  if (isObj && trackOrStr.local_path) {
    return raw.replace(/\s+\/\s+[^/]+$/, "").trim();
  }
  return raw.replace(/\s+\/\s+(SoundCloud Likes|Likes|History|Queue|Downloads|Downloaded|Скачанные|Лайки|Очередь)$/i, "").trim();
}
let navHistory = [];
let navHistIdx = -1;
let isRestoringNav = false;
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

function fmtListenDuration(ms) {
  const totalSec = Math.max(0, Math.floor((ms || 0) / 1000));
  if (totalSec < 60) return `${totalSec} ${t("dur_s")}`;
  const totalMin = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  if (totalMin < 60) return sec > 0 ? `${totalMin} ${t("dur_m")} ${sec} ${t("dur_s")}` : `${totalMin} ${t("dur_m")}`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m > 0 ? `${h} ${t("dur_h")} ${m} ${t("dur_m")}` : `${h} ${t("dur_h")}`;
}

async function loadListenStats(shouldRender = true) {
  try {
    listenStats = await invoke("get_listen_stats");
  } catch (_) {}
  if (shouldRender) {
    if (activeView === "stats") renderStatsView();
    else if (activeView === "library" && librarySection === "stats") renderLibraryView();
    if (drawerOpen && drawerTab === "now") renderDrawer();
  }
}

function renderStatsInto(container) {
  if (!container) return;
  if (!listenStats) {
    container.innerHTML = skeletonTrackRowsHtml(6, false);
    loadListenStats(true);
    return;
  }
  const s = listenStats;
  const topTracks = s.top_tracks || [];
  const topArtists = s.top_artists || [];
  if (!topTracks.length && s.total_listen_ms === 0) {
    container.innerHTML = `<div class="empty-state"><h2>${esc(t("stats_empty_h"))}</h2><p>${esc(t("stats_empty_p"))}</p></div>`;
    return;
  }

  const maxTrackMs = Math.max(1, topTracks[0]?.listen_ms || 1);
  const artistsHtml = topArtists.length ? `
    <div class="section-heading">${esc(t("stats_top_artists"))}</div>
    <div class="stats-artists-grid">${topArtists.slice(0, 10).map(a => {
      const artUrl = artProxyUrl(a.artwork_url, "-t200x200.");
      const initial = (a.artist || "?").charAt(0).toUpperCase();
      return `
        <div class="stats-artist-card" data-stat-artist="${escAttr(a.artist)}">
          <div class="stats-artist-art">${artUrl ? `<img src="${escAttr(artUrl)}" loading="lazy" alt="" />` : esc(initial)}</div>
          <div class="stats-artist-meta">
            <div class="stats-artist-name">${esc(a.artist)}</div>
            <div class="stats-artist-sub">${esc(fmtListenDuration(a.listen_ms))} · ${a.play_count} ${esc(t("stats_plays_short"))}</div>
          </div>
        </div>`;
    }).join("")}</div>` : "";

  const tracksHtml = topTracks.length ? `
    <div class="section-heading">${esc(t("stats_top_tracks"))}</div>
    <div class="track-list">${topTracks.map((entry, i) => {
      const tr = entry.track;
      const pct = Math.min(100, Math.round((entry.listen_ms / maxTrackMs) * 100));
      return `
        <div class="stats-track-row" data-stat-tidx="${i}">
          <span class="track-idx"><span class="track-idx-num">${i + 1}</span></span>
          ${coverHtml(tr, tr.id, "xs")}
          <div class="stats-track-info">
            <div class="track-title" title="${escAttr(tr.title)}">${esc(tr.title)}</div>
            <div class="track-artist">${esc(cleanArtist(tr))}</div>
            <div class="stats-bar-track"><div class="stats-bar-fill" style="width:${pct}%"></div></div>
          </div>
          <span class="stats-plays-badge">×${entry.play_count}</span>
          <span class="stats-time-val">${esc(fmtListenDuration(entry.listen_ms))}</span>
        </div>`;
    }).join("")}</div>` : "";

  container.innerHTML = `
    <div class="stats-kpi-grid">
      <div class="stats-kpi-card">
        <div class="stats-kpi-val">${esc(fmtListenDuration(s.total_listen_ms))}</div>
        <div class="stats-kpi-lbl">${esc(t("stats_total_time"))}</div>
      </div>
      <div class="stats-kpi-card">
        <div class="stats-kpi-val">${s.total_plays}</div>
        <div class="stats-kpi-lbl">${esc(t("stats_total_plays"))}</div>
      </div>
      <div class="stats-kpi-card">
        <div class="stats-kpi-val">${s.unique_tracks}</div>
        <div class="stats-kpi-lbl">${esc(t("stats_unique_tracks"))}</div>
      </div>
    </div>
    ${artistsHtml}
    ${tracksHtml}
  `;

  container.querySelectorAll("[data-stat-artist]").forEach(el => {
    el.onclick = () => {
      const inp = document.getElementById("search-input");
      if (!inp) return;
      inp.value = el.dataset.statArtist;
      document.getElementById("btn-search-clear")?.classList.remove("hidden");
      searchKind = "tracks";
      document.querySelectorAll("#search-kind-seg .seg-btn").forEach(x => x.classList.toggle("active", x.dataset.kind === "tracks"));
      doSearch();
    };
  });

  const playable = topTracks.map(e => e.track);
  container.querySelectorAll("[data-stat-tidx]").forEach(el => {
    el.onclick = () => invoke("play_list", { tracks: playable, startIndex: Number(el.dataset.statTidx) });
  });
}

function renderStatsView() {
  renderStatsInto(document.getElementById("stats-content"));
}

function openResetStatsModal() {
  openModal(t("nav_stats"), `
    <p style="font-size:13px;color:var(--text-muted);line-height:1.5">${esc(t("stats_reset_confirm"))}</p>
    <div class="modal-actions">
      <button type="button" id="m-cancel" class="btn-surface sm">${esc(t("cancel"))}</button>
      <button type="button" id="m-ok" class="btn-surface danger sm">${esc(t("stats_reset"))}</button>
    </div>
  `);
  document.getElementById("m-cancel").onclick = closeModal;
  document.getElementById("m-ok").onclick = async () => {
    closeModal();
    try {
      await invoke("reset_listen_stats");
      await loadListenStats(true);
      showToast(t("stats_reset_done"));
    } catch (err) {
      showToast(String(err));
    }
  };
}

function eqBarsHtml(isPlaying) {
  return `<span class="eq-bars ${isPlaying ? "" : "paused"}" aria-hidden="true"><span></span><span></span><span></span></span>`;
}

// ── Cohesive Geometric Rounded-Cap SVG Icon Set ──────────────────────────────
const ICONS = {
  note: `<svg class="ico" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/></svg>`,
  noteSm: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.8"/></svg>`,
  searchSm: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.6 15.6 20 20"/></svg>`,
  shuffle: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 7h4l8.8 10h4.2"/><path d="M18 14.5 20.5 17 18 19.5"/><path d="M20.5 7h-4.2l-2.2 2.6"/><path d="M3.5 17h4l2.2-2.6"/><path d="M18 4.5 20.5 7 18 9.5"/></svg>`,
  back: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 6 8.5 12l6 6"/></svg>`,
  play: `<svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8.1 5.2a1 1 0 0 0-1.5.87v11.86a1 1 0 0 0 1.5.87l10.6-5.93a1 1 0 0 0 0-1.74L8.1 5.2Z"/></svg>`,
  playSm: `<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M8.1 5.2a1 1 0 0 0-1.5.87v11.86a1 1 0 0 0 1.5.87l10.6-5.93a1 1 0 0 0 0-1.74L8.1 5.2Z"/></svg>`,
  pause: `<svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><rect x="6.5" y="5" width="3.8" height="14" rx="1.2"/><rect x="13.7" y="5" width="3.8" height="14" rx="1.2"/></svg>`,
  pauseSm: `<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="6.5" y="5" width="3.8" height="14" rx="1.2"/><rect x="13.7" y="5" width="3.8" height="14" rx="1.2"/></svg>`,
  loading: `<svg class="ico ico-spin" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M20.5 12A8.5 8.5 0 1 1 12 3.5"/></svg>`,
  heart: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.2 4.3 12.9a4.9 4.9 0 0 1 0-7 4.7 4.7 0 0 1 6.8 0l.9.9.9-.9a4.7 4.7 0 0 1 6.8 0 4.9 4.9 0 0 1 0 7L12 20.2Z"/></svg>`,
  heartFilled: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M12 20.2 4.3 12.9a4.9 4.9 0 0 1 0-7 4.7 4.7 0 0 1 6.8 0l.9.9.9-.9a4.7 4.7 0 0 1 6.8 0 4.9 4.9 0 0 1 0 7L12 20.2Z"/></svg>`,
  plus: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>`,
  close: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17.5 6.5 6.5 17.5"/><path d="M6.5 6.5 17.5 17.5"/></svg>`,
  list: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 6.5h16"/><path d="M4 12h16"/><path d="M4 17.5h10"/><path d="M17.5 15v5"/><path d="M15 17.5h5"/></svg>`,
  download: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 8.2v6.6"/><path d="m9.2 12.4 2.8 2.8 2.8-2.8"/></svg>`,
  check: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5" fill="currentColor" stroke="none"/><path d="M8.4 12.2 10.9 14.7 15.8 9.6" stroke="var(--ink-inverse)" stroke-width="2.1"/></svg>`,
  dlBadge: `<svg class="ico" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><circle cx="8" cy="8" r="6.8" fill="currentColor"/><path d="M8 4.6v5.2M5.7 7.8 8 10.2l2.3-2.4" fill="none" stroke="var(--ink-inverse)" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  more: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><circle cx="5.5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18.5" cy="12" r="1.7"/></svg>`,
  clock: `<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>`,
  expand: `<svg class="ico" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m7 14 5-5 5 5"/></svg>`,
  trash: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5h16"/><path d="M9.5 6.5V4h5v2.5"/><path d="M6.5 6.5V20h11V6.5"/><path d="M10 10.5v6"/><path d="M14 10.5v6"/></svg>`,
  folder: `<svg class="ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 6.5h6l2 2.5h9v10h-17z"/></svg>`,
  hardDrive: `<svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.5v10"/><path d="m8 11 4 4 4-4"/><path d="M5 18.5h14"/></svg>`,
  volHigh: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="4 9.5 8 9.5 13 5.5 13 18.5 8 14.5 4 14.5"/><path d="M16.5 9a4.2 4.2 0 0 1 0 6"/><path d="M19.3 6.5a8 8 0 0 1 0 11"/></svg>`,
  volLow: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="4 9.5 8 9.5 13 5.5 13 18.5 8 14.5 4 14.5"/><path d="M16.5 9a4.2 4.2 0 0 1 0 6"/></svg>`,
  volMute: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="4 9.5 8 9.5 13 5.5 13 18.5 8 14.5 4 14.5"/><path d="M16.5 9.5 21 14.5"/><path d="M21 9.5 16.5 14.5"/></svg>`,
  repeat: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m17.5 3.5 3 3-3 3"/><path d="M4 11.5V8a1.5 1.5 0 0 1 1.5-1.5h15"/><path d="m6.5 20.5-3-3 3-3"/><path d="M20 12.5V16a1.5 1.5 0 0 1-1.5 1.5h-15"/></svg>`,
  repeatOne: `<svg class="ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m17.5 3.5 3 3-3 3"/><path d="M4 11.5V8a1.5 1.5 0 0 1 1.5-1.5h15"/><path d="m6.5 20.5-3-3 3-3"/><path d="M20 12.5V16a1.5 1.5 0 0 1-1.5 1.5h-15"/><path d="M11.2 10h1.1v4.2"/></svg>`,
  wave: `<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><rect x="3" y="10" width="2" height="4" rx="1"/><rect x="7" y="7" width="2" height="10" rx="1"/><rect x="11" y="4" width="2" height="16" rx="1"/><rect x="15" y="7" width="2" height="10" rx="1"/><rect x="19" y="10" width="2" height="4" rx="1"/></svg>`,
  pin: `<svg class="ico" viewBox="0 0 16 16" width="11" height="11" fill="currentColor" aria-hidden="true"><path d="M9.8 1.5 14.5 6.2l-1.4 1.4-.9-.5-2.6 2.6.4 1.8-1.4 1.4-2.4-2.4-3.7 3.7-1-1 3.7-3.7-2.4-2.4 1.4-1.4 1.8.4L8.9 3.5l-.5-.9 1.4-1.1Z"/></svg>`,
  user: `<svg class="ico" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.2" r="3.6"/><path d="M4.8 19.5c.9-3.5 3.5-5.3 7.2-5.3s6.3 1.8 7.2 5.3"/></svg>`,
  refresh: `<svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4.5v4.2h-4.2"/></svg>`,
  queueSm: `<svg class="ico" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5h16"/><path d="M4 12h16"/><path d="M4 17.5h9.5"/><polygon points="17 14.8 21 17.5 17 20.2" fill="currentColor" stroke="none"/></svg>`,
  history: `<svg class="ico" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3.5 4.5v4h4"/><path d="M12 7.5V12l3 2"/></svg>`,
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
  if (!parent || parent.querySelector("img")) return;
  const hasDirectSvg = Array.from(parent.children || []).some(c => c.tagName && c.tagName.toLowerCase() === "svg");
  if (!hasDirectSvg) {
    parent.insertAdjacentHTML("afterbegin", ICONS.note);
  }
};

function coverHtml(trackOrUrl, _seed, sizeClass = "") {
  const raw = typeof trackOrUrl === "string" ? trackOrUrl : trackOrUrl?.artwork_url;
  const url = artProxyUrl(raw, "-t300x300.");
  if (url) {
    return `<div class="cover-art ${sizeClass}">
      <img src="${escAttr(url)}" loading="lazy" alt="" />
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
    if (drawerOpen && drawerTab === "now") renderDrawer();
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
let vizColorPlayed = "#d4d8e0";
let lastAccentTrackId = null;
let isLightBackdrop = false;
const WCAG_LIGHT_SURFACE = [232, 236, 243];

// ── Pre-Blurred Reactive Backdrop Engine ─────────────────────────────────────
const bgCanvasState = {
  elA: null,
  elB: null,
  activeSlot: "a",
  hasArtwork: false,
  smoothEnergy: 0,
  phase: 0,
  settled: true,
  lastTickMs: 0,
};
const bgReducedMotionQuery = window.matchMedia
  ? window.matchMedia("(prefers-reduced-motion: reduce)")
  : null;

function getBackdropCanvases() {
  if (!bgCanvasState.elA) bgCanvasState.elA = document.getElementById("bg-canvas-a");
  if (!bgCanvasState.elB) bgCanvasState.elB = document.getElementById("bg-canvas-b");
  return bgCanvasState.elA && bgCanvasState.elB ? [bgCanvasState.elA, bgCanvasState.elB] : null;
}

function updateBackdropArtwork(img) {
  const pair = getBackdropCanvases();
  if (!pair) return;
  const [elA, elB] = pair;

  if (!img) {
    elA.classList.remove("active");
    elB.classList.remove("active");
    bgCanvasState.hasArtwork = false;
    bgCanvasState.smoothEnergy = 0;
    bgCanvasState.settled = true;
    elA.style.transform = "scale(1.04) translate3d(0px, 0px, 0px)";
    elB.style.transform = "scale(1.04) translate3d(0px, 0px, 0px)";
    return;
  }

  const target = bgCanvasState.activeSlot === "a" ? elB : elA;
  const prev = bgCanvasState.activeSlot === "a" ? elA : elB;

  if (target.width !== 320 || target.height !== 180) {
    target.width = 320;
    target.height = 180;
  }
  const ctx = target.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, target.width, target.height);
  const canFilter = typeof ctx.filter === "string";
  try {
    if (canFilter) {
      ctx.filter = "blur(28px) saturate(1.55) brightness(0.92)";
      ctx.drawImage(img, -36, -36, 392, 252);
      ctx.filter = "none";
    } else {
      ctx.drawImage(img, -36, -36, 392, 252);
      ctx.fillStyle = "rgba(12, 14, 18, 0.24)";
      ctx.fillRect(0, 0, target.width, target.height);
    }
  } catch (_) {
    try { ctx.filter = "none"; } catch (__) {}
    ctx.drawImage(img, -36, -36, 392, 252);
    ctx.fillStyle = "rgba(12, 14, 18, 0.24)";
    ctx.fillRect(0, 0, target.width, target.height);
  }

  target.style.transform = "scale(1.06) translate3d(0px, 0px, 0px)";
  target.classList.add("active");
  prev.classList.remove("active");
  bgCanvasState.activeSlot = bgCanvasState.activeSlot === "a" ? "b" : "a";
  bgCanvasState.hasArtwork = true;
  bgCanvasState.settled = false;
  bgCanvasState.lastTickMs = performance.now();
}

function updateBackdropMotion() {
  if (!dynamicThemeEnabled || document.hidden || !bgCanvasState.hasArtwork) return;
  const pair = getBackdropCanvases();
  if (!pair) return;
  const activeCanvas = bgCanvasState.activeSlot === "a" ? pair[0] : pair[1];

  if (bgReducedMotionQuery?.matches) {
    if (!bgCanvasState.settled) {
      activeCanvas.style.transform = "scale(1.04) translate3d(0px, 0px, 0px)";
      bgCanvasState.smoothEnergy = 0;
      bgCanvasState.settled = true;
    }
    return;
  }

  if (appState?.status !== "Playing") {
    if (!bgCanvasState.settled) {
      bgCanvasState.smoothEnergy *= 0.88;
      if (bgCanvasState.smoothEnergy < 0.005) {
        bgCanvasState.smoothEnergy = 0;
        activeCanvas.style.transform = "scale(1.04) translate3d(0px, 0px, 0px)";
        bgCanvasState.settled = true;
      } else {
        const s = 1.04 + bgCanvasState.smoothEnergy * 0.045;
        activeCanvas.style.transform = `scale(${s.toFixed(4)}) translate3d(0px, 0px, 0px)`;
      }
    }
    return;
  }

  const now = performance.now();
  const rawDt = bgCanvasState.lastTickMs > 0 ? (now - bgCanvasState.lastTickMs) / 1000 : 0.033;
  const dt = Math.min(0.1, Math.max(0.001, rawDt));
  bgCanvasState.lastTickMs = now;
  bgCanvasState.phase += dt;
  bgCanvasState.settled = false;

  let bassSum = 0;
  const bands = 11;
  for (let i = 0; i < bands; i++) {
    bassSum += spectrumBars[i] || 0;
  }
  const avgEnergy = (bassSum / bands) / 100;
  // Avoid idle 30fps GPU recompositing when FFT spectrum is off (zero energy)
  if (!appState?.config?.visualizer_spectrum && avgEnergy <= 0.01) {
    if (!bgCanvasState.settled) {
      activeCanvas.style.transform = "scale(1.06) translate3d(0px, 0px, 0px)";
      bgCanvasState.smoothEnergy = 0;
      bgCanvasState.settled = true;
    }
    return;
  }
  const target = Math.min(1, avgEnergy * 1.15);

  bgCanvasState.smoothEnergy = bgCanvasState.smoothEnergy * 0.88 + target * 0.12;

  const scale = 1.06 + bgCanvasState.smoothEnergy * 0.04;
  const driftX = Math.sin(bgCanvasState.phase * 0.34) * 6;
  const driftY = Math.cos(bgCanvasState.phase * 0.27) * 4.5;
  activeCanvas.style.transform = `scale(${scale.toFixed(4)}) translate3d(${driftX.toFixed(2)}px, ${driftY.toFixed(2)}px, 0)`;
}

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

const WCAG_DARK_INK = [0, 0, 0];
const WCAG_LIGHT_INK = [255, 255, 255];
const WCAG_ACTIVE_SURFACE = [31, 31, 31];

function srgbLuminance(r, g, b) {
  const lin = c => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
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
    ? "#000000"
    : "#ffffff";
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
  root.setProperty("--accent-soft", `rgba(${rgbMain[0]}, ${rgbMain[1]}, ${rgbMain[2]}, 0.16)`);

  vizColorPlayed = hexMain;
  lastVizKey = "";
}

function applyDefaultTheme() {
  isLightBackdrop = false;
  document.body.classList.remove("light-backdrop");
  applyAccentTheme([212, 216, 224], [238, 241, 246], [184, 190, 202]);
}

function applyMonochromeTheme(light = false) {
  isLightBackdrop = !!light;
  document.body.classList.toggle("light-backdrop", isLightBackdrop);
  if (isLightBackdrop) {
    applyAccentTheme([38, 44, 56], [24, 29, 38], [56, 64, 80]);
  } else {
    applyAccentTheme([226, 230, 238], [245, 247, 250], [198, 204, 214]);
  }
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
    let lumSum = 0;
    let opaqueCount = 0;

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 180) continue;
      const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
      // Use linearized perceptual luminance adjusted for backdrop brightness(0.92)
      lumSum += srgbLuminance(data[i] * 0.92, data[i + 1] * 0.92, data[i + 2] * 0.92);
      opaqueCount++;

      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      const l = (max + min) / 2;
      const d = max - min;
      if (d < 0.035 || l < 0.08 || l > 0.93) continue;
      const s = d / (1 - Math.abs(2 * l - 1));
      if (s < 0.14) continue;

      let h = 0;
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
      else if (max === g) h = ((b - r) / d + 2) * 60;
      else h = ((r - g) / d + 4) * 60;

      const bin = Math.floor(h / (360 / BINS)) % BINS;
      const w = Math.pow(s, 1.35) * (1 - Math.abs(l - 0.50) * 1.05);
      if (w > 0) {
        weights[bin] += w;
        hueSum[bin] += h * w;
        satSum[bin] += s * w;
        vibrantCount++;
      }
    }

    const avgLum = opaqueCount > 0 ? lumSum / opaqueCount : 0.12;
    const lightMode = avgLum >= 0.30;
    isLightBackdrop = lightMode;
    document.body.classList.toggle("light-backdrop", lightMode);

    if (vibrantCount < 6) {
      applyMonochromeTheme(lightMode);
      return;
    }

    let bestBin = 0;
    for (let i = 1; i < BINS; i++) {
      if (weights[i] > weights[bestBin]) bestBin = i;
    }
    const wBest = weights[bestBin];
    if (wBest <= 0.001) {
      applyMonochromeTheme(lightMode);
      return;
    }

    const domHue = hueSum[bestBin] / wBest;
    const domSat = lightMode
      ? Math.min(0.86, Math.max(0.58, (satSum[bestBin] / wBest) * 1.15))
      : Math.min(0.84, Math.max(0.56, (satSum[bestBin] / wBest) * 1.12));

    let mainL = lightMode ? 0.42 : 0.58;
    let rgbMain = hslToRgb(domHue, domSat, mainL);
    let rgbBright;
    let rgbHover;

    if (lightMode) {
      while (contrastRatioRgb(rgbMain, WCAG_LIGHT_SURFACE) < 4.5 && mainL > 0.26) {
        mainL -= 0.02;
        rgbMain = hslToRgb(domHue, domSat, mainL);
      }
      let brightL = Math.max(0.22, mainL - 0.06);
      rgbBright = hslToRgb(domHue, Math.min(0.90, domSat + 0.04), brightL);
      while (contrastRatioRgb(rgbBright, WCAG_LIGHT_SURFACE) < 5.2 && brightL > 0.16) {
        brightL -= 0.02;
        rgbBright = hslToRgb(domHue, Math.min(0.90, domSat + 0.04), brightL);
      }
      rgbHover = hslToRgb(domHue, domSat, Math.max(0.18, mainL - 0.05));
    } else {
      const bestInkCr = (rgb) => Math.max(contrastRatioRgb(rgb, WCAG_DARK_INK), contrastRatioRgb(rgb, WCAG_LIGHT_INK));
      if (bestInkCr(rgbMain) < 4.8) {
        for (let l = 0.60; l <= 0.78; l += 0.02) {
          const cand = hslToRgb(domHue, domSat, l);
          if (contrastRatioRgb(cand, WCAG_DARK_INK) >= 4.8) {
            mainL = l;
            rgbMain = cand;
            break;
          }
        }
      }
      let brightL = Math.min(0.84, mainL + 0.10);
      rgbBright = hslToRgb(domHue, Math.min(0.88, domSat + 0.04), brightL);
      while (contrastRatioRgb(rgbBright, WCAG_ACTIVE_SURFACE) < 5.0 && brightL < 0.88) {
        brightL += 0.02;
        rgbBright = hslToRgb(domHue, Math.min(0.88, domSat + 0.04), brightL);
      }
      rgbHover = hslToRgb(domHue, domSat, Math.max(0.42, mainL - 0.07));
    }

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
    updateBackdropArtwork(null);
    return;
  }

  const hi = artProxyUrl(track.artwork_url, "-t200x200.");
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    if ((appState?.current_track?.id || appState?.current_track?.title) === tid) {
      extractAndApplyCoverTheme(img);
      updateBackdropArtwork(img);
      drawVisualizer();
    }
  };
  img.onerror = () => {
    if ((appState?.current_track?.id || appState?.current_track?.title) === tid) {
      applyDefaultTheme();
      updateBackdropArtwork(null);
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
  const qCount = appState.queue.length;
  document.getElementById("queue-count-badge").textContent = qCount;
  document.querySelectorAll(".mobile-queue-count").forEach(el => { el.textContent = qCount; });

  // Sync top-bar account avatar circle
  const topAccBtn = document.getElementById("btn-top-account");
  const topAccAvatar = document.getElementById("top-account-avatar");
  if (topAccBtn && topAccAvatar) {
    const hasToken = !!(appState?.has_oauth_token);
    topAccBtn.classList.toggle("connected", hasToken);
    if (accountData?.user?.username) {
      topAccAvatar.textContent = accountData.user.username.charAt(0).toUpperCase();
    } else {
      topAccAvatar.innerHTML = ICONS.user;
    }
  }

  const coverEl = document.getElementById("player-cover");
  const likeBtn = document.getElementById("btn-player-like");
  const saveBtn = document.getElementById("btn-player-save");
  if (appState.status === "Playing" || appState.status === "Loading") {
    if (!hasActivatedColor) {
      hasActivatedColor = true;
      lastAccentTrackId = null;
    }
  }
  if (tr) {
    const coverSize = document.body.classList.contains("focus-mode") ? "-t500x500." : "-t200x200.";
    const artUrl = artProxyUrl(tr.artwork_url, coverSize);
    const coverSig = `${tr.id}|${coverSize}`;
    if (coverEl.dataset.tid !== coverSig) {
      coverEl.dataset.tid = coverSig;
      coverEl.innerHTML = (artUrl
        ? `<img src="${escAttr(artUrl)}" alt="" />`
        : ICONS.note) + `<span class="cover-expand-hint" aria-hidden="true">${ICONS.expand}</span>`;
    }
    updateTrackAccent((dynamicThemeEnabled && hasActivatedColor) ? tr : null);
    document.getElementById("player-title").textContent = tr.title;
    document.getElementById("player-artist").textContent = cleanArtist(tr) + (tr.is_go_plus ? " · Go+ 30s" : "");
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
  vizBtn.textContent = appState.config.visualizer_spectrum ? "Spec" : "Bar";
  vizBtn.classList.toggle("active", appState.config.visualizer_spectrum);

  const vol = Math.round((appState.config.volume ?? 0.8) * 100);
  const volEl = document.getElementById("vol-slider");
  volEl.value = vol;
  volEl.style.setProperty("--vol-pct", `${vol}%`);
  document.getElementById("btn-mute").innerHTML = vol === 0
    ? ICONS.volMute
    : (vol < 50 ? ICONS.volLow : ICONS.volHigh);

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

// ── Spotify-Style Floating Context Menu ──────────────────────────────────────
let ctxTriggerEl = null;
let ctxScrollEl = null;

function closeContextMenu() {
  const menu = document.getElementById("context-menu");
  if (menu) {
    menu.classList.add("hidden");
    menu.innerHTML = "";
  }
  ctxTriggerEl = null;
  ctxScrollEl = null;
}

function openTrackContextMenu(track, clientX, clientY, opts = {}) {
  const menu = document.getElementById("context-menu");
  if (!menu || !track) return;
  if (opts.triggerEl && ctxTriggerEl === opts.triggerEl && !menu.classList.contains("hidden")) {
    closeContextMenu();
    return;
  }
  ctxTriggerEl = opts.triggerEl || null;
  ctxScrollEl = opts.triggerEl
    ? (opts.triggerEl.closest(".scroll-area, #sidebar-playlists") || null)
    : (opts.sourceEl ? (opts.sourceEl.closest(".scroll-area, #sidebar-playlists") || null) : null);

  const likedSet = new Set(appState?.liked_ids || []);
  const isLiked = likedSet.has(track.id);
  const isDl = isTrackDownloaded(track);
  const isCur = opts.isQueue
    ? (typeof opts.index === "number" && opts.index === appState?.current_index)
    : (track.id === appState?.current_track?.id);
  const isActivePlaying = isCur && appState?.status === "Playing";

  const items = [
    { id: "play", icon: isActivePlaying ? ICONS.pauseSm : ICONS.playSm, label: isActivePlaying ? t("ctx_pause") : t("ctx_play") },
    { divider: true },
    { id: "like", icon: isLiked ? ICONS.heartFilled : ICONS.heart, label: isLiked ? t("ctx_unlike") : t("tip_like") },
    opts.isQueue
      ? { id: "remove", icon: ICONS.close, label: t("tip_remove") }
      : { id: "queue", icon: ICONS.plus, label: t("tip_add_queue") },
    { id: "addpl", icon: ICONS.list, label: t("tip_add_playlist") },
  ];

  if (opts.isDownloaded && track.local_path) {
    items.push({ divider: true });
    items.push({ id: "delete_file", icon: ICONS.trash, label: t("tip_remove"), danger: true });
  } else {
    items.push({ divider: true });
    items.push({ id: "save", icon: isDl ? ICONS.check : ICONS.download, label: isDl ? t("tip_saved") : t("tip_download") });
  }

  menu.innerHTML = items.map(it => it.divider
    ? `<div class="ctx-divider" role="separator"></div>`
    : `<button type="button" class="ctx-item ${it.danger ? "danger" : ""}" role="menuitem" data-ctx-act="${it.id}">${it.icon}<span>${esc(it.label)}</span></button>`
  ).join("");

  menu.classList.remove("hidden");
  const mw = menu.offsetWidth || 220;
  const mh = menu.offsetHeight || 220;
  const pad = 10;
  const rawLeft = opts.alignRight ? (clientX - mw) : clientX;
  const left = Math.max(pad, Math.min(rawLeft, window.innerWidth - mw - pad));
  const top = Math.max(pad, Math.min(clientY, window.innerHeight - mh - pad));
  menu.style.left = `${left}px`;
  menu.style.top = `${top}px`;

  menu.querySelectorAll("[data-ctx-act]").forEach(btn => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      const act = btn.dataset.ctxAct;
      closeContextMenu();
      if (act === "play") {
        if (isCur) invoke("toggle_play_pause");
        else if (opts.onPlay) opts.onPlay();
        else invoke("play_list", { tracks: [track], startIndex: 0 });
      } else if (act === "like") {
        invoke("toggle_like", { track });
      } else if (act === "queue") {
        invoke("queue_append", { track });
      } else if (act === "remove" && typeof opts.index === "number") {
        invoke("queue_remove", { index: opts.index });
      } else if (act === "addpl") {
        openAddToPlaylistModal(track);
      } else if (act === "save") {
        showToast(`${t("downloading_label")}: ${track.title}`);
        invoke("export_track", { track }).then(() => refreshDownloaded()).catch(err => showToast(String(err)));
      } else if (act === "delete_file" && track.local_path) {
        confirmDeleteDownloadedTrack(track);
      }
    };
  });
}

// ── Track Cards & Rows ───────────────────────────────────────────────────────
function renderTrackCards(tracks, container) {
  if (!tracks || tracks.length === 0) {
    container.innerHTML = `<div class="empty-state"><p>${t("no_results")}</p></div>`;
    return;
  }
  const curId = appState?.current_track?.id;
  const statusPlaying = appState?.status === "Playing";
  const likedSet = new Set(appState?.liked_ids || []);

  container.innerHTML = `<div class="card-grid">${tracks.map((tr, i) => {
    const isPlaying = tr.id === curId;
    const isLiked = likedSet.has(tr.id);
    const isDl = isTrackDownloaded(tr);
    const badgesHtml = tr.is_go_plus
      ? `<div class="card-badges"><span class="badge-go">Go+ 30s</span></div>`
      : "";
    return `
      <div class="media-card ${isPlaying ? "playing" : ""}" data-idx="${i}" data-tid="${tr.id}">
        <div class="card-art-wrap">
          ${coverHtml(tr, tr.id)}
          ${badgesHtml}
          <div class="card-top-actions ${isLiked ? "has-liked" : ""}">
            <button type="button" class="card-mini-btn ${isLiked ? "liked" : ""}" data-act="like" data-idx="${i}" title="${escAttr(t("tip_like"))}">${isLiked ? ICONS.heartFilled : ICONS.heart}</button>
            <button type="button" class="card-mini-btn" data-act="more" data-idx="${i}" title="${escAttr(t("tip_more"))}">${ICONS.more}</button>
          </div>
          <button type="button" class="card-play-fab" data-act="play" data-idx="${i}" title="${escAttr(t("tip_play_pause"))}">${isPlaying && statusPlaying ? ICONS.pause : ICONS.play}</button>
        </div>
        <div class="card-text">
          <div class="card-title" title="${escAttr(tr.title)}">${esc(tr.title)}</div>
          <div class="card-sub" title="${escAttr(cleanArtist(tr))}">
            ${isDl ? `<span class="dl-dot-ico" title="${escAttr(t("tip_saved"))}">${ICONS.dlBadge}</span>` : ""}
            <span class="card-sub-text">${esc(cleanArtist(tr))}</span>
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
        if (act === "play") {
          if (track.id === appState?.current_track?.id) invoke("toggle_play_pause");
          else invoke("play_list", { tracks, startIndex: idx });
        } else if (act === "like") {
          invoke("toggle_like", { track });
        } else if (act === "more") {
          const r = btn.getBoundingClientRect();
          openTrackContextMenu(track, r.right, r.bottom + 6, {
            alignRight: true,
            triggerEl: btn,
            onPlay: () => invoke("play_list", { tracks, startIndex: idx }),
          });
        }
        return;
      }
      invoke("play_list", { tracks, startIndex: idx });
    });

    gridEl.addEventListener("contextmenu", (e) => {
      const card = e.target.closest(".media-card");
      if (!card || !gridEl.contains(card)) return;
      const idx = Number(card.dataset.idx);
      const track = tracks[idx];
      if (!track) return;
      e.preventDefault();
      openTrackContextMenu(track, e.clientX, e.clientY, {
        sourceEl: card,
        onPlay: () => invoke("play_list", { tracks, startIndex: idx }),
      });
    });
  }
}

function confirmDeleteDownloadedTrack(track) {
  if (!track?.local_path) return;
  openModal(t("delete_file_confirm_title"), `
    <p class="legal-doc">${esc(t("delete_file_confirm_desc"))}</p>
    <p class="legal-code">${esc(track.title)}</p>
    <div class="modal-actions">
      <button type="button" id="m-del-cancel" class="btn-surface sm">${t("cancel")}</button>
      <button type="button" id="m-del-ok" class="btn-surface danger sm">${t("delete_btn")}</button>
    </div>
  `);
  document.getElementById("m-del-cancel").onclick = closeModal;
  document.getElementById("m-del-ok").onclick = async () => {
    closeModal();
    try {
      await invoke("delete_downloaded_track", { path: track.local_path });
      showToast(track.title);
      refreshDownloaded();
    } catch (err) {
      showToast(String(err));
    }
  };
}

function renderTrackListRows(tracks, container, opts = {}) {
  if (!tracks || tracks.length === 0) {
    container.innerHTML = `<div class="empty-state"><p>${opts.emptyText || t("no_results")}</p></div>`;
    return;
  }
  const origIndices = Array.isArray(opts.origIndices) && opts.origIndices.length === tracks.length
    ? opts.origIndices
    : null;
  const curId = appState?.current_track?.id;
  const statusPlaying = appState?.status === "Playing";
  const likedSet = new Set(appState?.liked_ids || []);

  const headerHtml = !opts.compact ? `
    <div class="track-list-header" aria-hidden="true">
      <span class="tl-h-idx">#</span>
      <span class="tl-h-title">${esc(t("col_title"))}</span>
      <span class="tl-h-dur">${ICONS.clock}</span>
    </div>` : "";

  container.innerHTML = `${headerHtml}<div class="track-list">${tracks.map((tr, i) => {
    const realIdx = origIndices ? origIndices[i] : i;
    const isPlaying = opts.isQueue ? (realIdx === appState?.current_index) : (tr.id === curId);
    const isLiked = likedSet.has(tr.id);
    const isDl = isTrackDownloaded(tr);
    const actionsHtml = opts.compact
      ? (opts.isQueue ? `<button type="button" class="icon-btn sm" data-act="remove" data-idx="${realIdx}" title="${escAttr(t("tip_remove"))}">${ICONS.close}</button>` : "")
      : opts.isDownloaded
      ? `
          <button type="button" class="icon-btn sm ${isLiked ? "liked" : ""}" data-act="like" data-idx="${realIdx}" title="${escAttr(t("tip_like"))}">${isLiked ? ICONS.heartFilled : ICONS.heart}</button>
          <button type="button" class="icon-btn sm danger-act" data-act="delete_file" data-idx="${realIdx}" title="${escAttr(t("tip_remove"))}">${ICONS.trash}</button>
          <button type="button" class="icon-btn sm" data-act="more" data-idx="${realIdx}" title="${escAttr(t("tip_more"))}">${ICONS.more}</button>
        `
      : `
          <button type="button" class="icon-btn sm ${isLiked ? "liked" : ""}" data-act="like" data-idx="${realIdx}" title="${escAttr(t("tip_like"))}">${isLiked ? ICONS.heartFilled : ICONS.heart}</button>
          <button type="button" class="icon-btn sm" data-act="more" data-idx="${realIdx}" title="${escAttr(t("tip_more"))}">${ICONS.more}</button>
        `;
    return `
      <div class="track-row ${opts.compact ? "compact" : ""} ${isPlaying ? "playing" : ""}" data-row-i="${i}" data-idx="${realIdx}" data-tid="${tr.id}" data-is-queue="${opts.isQueue ? "1" : "0"}">
        <span class="track-idx" data-act="idx-play" data-idx="${realIdx}">
          <span class="track-idx-num">${isPlaying ? eqBarsHtml(statusPlaying) : realIdx + 1}</span>
          <span class="track-idx-play">${isPlaying && statusPlaying ? ICONS.pauseSm : ICONS.playSm}</span>
        </span>
        ${coverHtml(tr, tr.id, "xs")}
        <div class="track-info">
          <div class="track-title" title="${escAttr(tr.title)}">${esc(tr.title)} ${tr.is_go_plus ? `<span class="badge-go">Go+ 30s</span>` : ""}</div>
          <div class="track-artist" title="${escAttr(cleanArtist(tr))}">
            ${!opts.isDownloaded && isDl ? `<span class="dl-dot-ico" title="${escAttr(t("tip_saved"))}">${ICONS.dlBadge}</span>` : ""}
            <span class="track-artist-text">${esc(cleanArtist(tr))}</span>
          </div>
        </div>
        <div class="track-actions">${actionsHtml}</div>
        <span class="track-dur">${fmtMs(tr.duration_ms)}</span>
      </div>
    `;
  }).join("")}</div>`;

  const listEl = container.querySelector(".track-list");
  if (listEl) {
    const playRow = (realIdx, rowI) => {
      if (opts.isQueue) invoke("play_queue_index", { index: realIdx });
      else invoke("play_list", { tracks, startIndex: rowI });
    };

    listEl.addEventListener("click", (e) => {
      const row = e.target.closest(".track-row");
      if (!row || !listEl.contains(row)) return;
      const realIdx = Number(row.dataset.idx);
      const rowI = Number(row.dataset.rowI);
      const track = tracks[rowI];
      if (!track) return;
      const btn = e.target.closest("[data-act]");
      if (btn) {
        e.stopPropagation();
        const act = btn.dataset.act;
        if (act === "idx-play") {
          const isCur = opts.isQueue
            ? (realIdx === appState?.current_index)
            : (track.id === appState?.current_track?.id);
          if (isCur) invoke("toggle_play_pause");
          else playRow(realIdx, rowI);
        } else if (act === "like") {
          invoke("toggle_like", { track });
        } else if (act === "queue") {
          invoke("queue_append", { track });
        } else if (act === "remove") {
          invoke("queue_remove", { index: realIdx });
        } else if (act === "addpl") {
          openAddToPlaylistModal(track);
        } else if (act === "more") {
          const r = btn.getBoundingClientRect();
          openTrackContextMenu(track, r.right, r.bottom + 6, {
            alignRight: true,
            triggerEl: btn,
            isQueue: opts.isQueue,
            isDownloaded: opts.isDownloaded,
            index: realIdx,
            onPlay: () => playRow(realIdx, rowI),
          });
        } else if (act === "save") {
          showToast(`${t("downloading_label")}: ${track.title}`);
          invoke("export_track", { track }).then(() => refreshDownloaded()).catch(err => showToast(String(err)));
        } else if (act === "delete_file" && track.local_path) {
          confirmDeleteDownloadedTrack(track);
        }
        return;
      }
      playRow(realIdx, rowI);
    });

    listEl.addEventListener("contextmenu", (e) => {
      const row = e.target.closest(".track-row");
      if (!row || !listEl.contains(row)) return;
      const realIdx = Number(row.dataset.idx);
      const rowI = Number(row.dataset.rowI);
      const track = tracks[rowI];
      if (!track) return;
      e.preventDefault();
      openTrackContextMenu(track, e.clientX, e.clientY, {
        sourceEl: row,
        isQueue: opts.isQueue,
        isDownloaded: opts.isDownloaded,
        index: realIdx,
        onPlay: () => playRow(realIdx, rowI),
      });
    });
  }
}

// ── Views ────────────────────────────────────────────────────────────────────
function getTimeGreeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return t("greet_morning");
  if (h >= 12 && h < 18) return t("greet_afternoon");
  if (h >= 18 && h < 23) return t("greet_evening");
  return t("greet_night");
}

function renderSearchView() {
  const viewEl = document.getElementById("view-search");
  const resEl = document.getElementById("search-results");
  const ddBar = document.getElementById("drilldown-bar");
  const hasSearch = !!(searchResults || drillDown);
  if (viewEl) viewEl.classList.toggle("has-search-results", hasSearch);
  const homeBtn = document.getElementById("btn-home");
  if (homeBtn) homeBtn.classList.toggle("active", activeView === "search" && !hasSearch);
  const sbSearchBtn = document.getElementById("btn-sb-search");
  if (sbSearchBtn) sbSearchBtn.classList.toggle("active", activeView === "search" && hasSearch);

  if (drillDown) {
    ddBar.classList.remove("hidden");
    document.getElementById("drilldown-title").textContent = `${drillDown.title} (${drillDown.tracks.length})`;
    renderTrackListRows(drillDown.tracks, resEl);
    return;
  }
  ddBar.classList.add("hidden");

  if (!searchResults) {
    const genrePalette = [
      { name: "Lo-Fi", color: "rgba(118, 96, 132, 0.34)" },
      { name: "Phonk", color: "rgba(138, 72, 88, 0.34)" },
      { name: "Electronic", color: "rgba(60, 118, 110, 0.34)" },
      { name: "Hip-Hop", color: "rgba(136, 86, 112, 0.34)" },
      { name: "Ambient", color: "rgba(74, 96, 136, 0.34)" },
      { name: "Drum & Bass", color: "rgba(146, 92, 74, 0.34)" },
      { name: "Synthwave", color: "rgba(104, 92, 152, 0.34)" },
      { name: "Indie", color: "rgba(132, 84, 102, 0.34)" },
      { name: "House", color: "rgba(76, 122, 92, 0.34)" },
      { name: "Breakcore", color: "rgba(86, 102, 148, 0.34)" },
    ];
    const recent = (libraryData.history || []).slice(0, 12).map(h => h.track).filter(Boolean);
    const likes = (libraryData.local_likes && libraryData.local_likes.length)
      ? libraryData.local_likes
      : (accountData?.likes || []);
    const dlList = downloadedTracks || [];
    const curId = appState?.current_track?.id;
    const statusPlaying = appState?.status === "Playing";
    const likedCount = (appState?.liked_ids || likes).length;
    const localPls = libraryData.local_playlists || [];
    const qCount = appState?.queue?.length ?? 0;

    // Quick-Access category tiles (pure category/collection shortcuts — no duplicated tracks)
    const quickItems = [
      { kind: "likes", title: t("lib_likes"), sub: fmtCount(likedCount, "tracks"), thumbClass: "likes-thumb", wash: "82, 59, 158", icon: ICONS.heartFilled },
      { kind: "downloaded", title: t("lib_downloaded"), sub: fmtCount(downloadedKeys.size, "tracks"), thumbClass: "dl-thumb", wash: "13, 106, 73", icon: ICONS.hardDrive },
      { kind: "history", title: t("lib_history"), sub: fmtCount((libraryData.history || []).length, "tracks"), icon: ICONS.history },
      { kind: "queue", title: t("nav_queue"), sub: fmtCount(qCount, "tracks"), icon: ICONS.queueSm },
    ];
    for (let i = 0; i < localPls.length && quickItems.length < 6; i++) {
      quickItems.push({
        kind: "playlist",
        plIdx: i,
        title: localPls[i].title,
        sub: fmtCount(localPls[i].tracks.length, "tracks"),
        art: artProxyUrl(localPls[i].tracks?.[0]?.artwork_url, "-t200x200."),
        icon: ICONS.note,
      });
    }

    const quickHtml = `
      <div class="quick-grid" id="home-quick">${quickItems.map((it, i) => {
        const artInner = it.art
          ? `<img src="${escAttr(it.art)}" loading="lazy" alt="" />`
          : it.icon;
        const canPlay = it.kind === "likes" || it.kind === "downloaded" || it.kind === "playlist";
        return `
          <div class="quick-tile" data-qidx="${i}" ${it.wash ? `data-wash="${it.wash}"` : ""}>
            <div class="quick-art ${it.thumbClass || ""}">${artInner}</div>
            <div class="quick-text">
              <div class="quick-title" title="${escAttr(it.title)}">${esc(it.title)}</div>
              <div class="quick-sub">${esc(it.sub)}</div>
            </div>
            ${canPlay ? `<button type="button" class="quick-play-fab" data-qact="play" data-qidx="${i}" title="${escAttr(t("tip_play_pause"))}">${ICONS.play}</button>` : ""}
          </div>`;
      }).join("")}</div>`;

    const likesShelf = likes.slice(0, 6);
    const dlShelf = dlList.slice(0, 6);
    const recentShelf = recent.slice(0, 6);
    const plsShelf = localPls.slice(0, 6);

    const sectionHead = (title, moreAttr) => `
      <div class="section-row">
        <div class="section-heading">${esc(title)}</div>
        ${moreAttr ? `<button type="button" class="section-more-btn" ${moreAttr}>${esc(t("show_all"))}</button>` : ""}
      </div>`;

    const plsHtml = plsShelf.length ? `
      ${sectionHead(t("local_playlists"), 'data-home-more="playlists"')}
      <div class="card-grid" id="home-playlists">${plsShelf.map((p, i) => `
        <div class="media-card" data-home-pl="${i}">
          <div class="card-art-wrap">
            ${coverHtml(p.tracks?.[0], i + 500)}
            ${p.tracks?.length ? `<button type="button" class="card-play-fab" data-home-pl-play="${i}" title="${escAttr(t("play_all"))}">${ICONS.play}</button>` : ""}
          </div>
          <div class="card-text">
            <div class="card-title" title="${escAttr(p.title)}">${esc(p.title)}</div>
            <div class="card-sub"><span class="card-sub-text">${fmtCount(p.tracks.length, "tracks")}</span></div>
          </div>
        </div>
      `).join("")}</div>` : "";

    resEl.innerHTML = `
      <h1 class="home-greeting">${esc(getTimeGreeting())}</h1>
      ${quickHtml}
      ${likesShelf.length ? `${sectionHead(t("lib_likes"), 'data-home-more="likes"')}<div id="home-likes"></div>` : ""}
      ${dlShelf.length ? `${sectionHead(t("lib_downloaded"), 'data-home-more="downloaded"')}<div id="home-downloaded"></div>` : ""}
      ${recentShelf.length ? `${sectionHead(t("recently_played"), 'data-home-more="history"')}<div id="home-recent"></div>` : ""}
      ${plsHtml}
      ${sectionHead(t("browse_genres"), "")}
      <div class="genre-cards-grid">${genrePalette.map(g => `
        <button type="button" class="genre-card" data-genre="${escAttr(g.name)}" style="--genre-bg:${g.color}">
          <span class="genre-card-title">${esc(g.name)}</span>
          <span class="genre-card-shape" aria-hidden="true"></span>
        </button>`).join("")}
      </div>
    `;

    resEl.querySelectorAll("[data-home-more]").forEach(btn => {
      btn.onclick = () => {
        const dest = btn.dataset.homeMore;
        if (dest === "downloaded") {
          openDownloadedPlaylist();
        } else {
          openedLocalPlIdx = null;
          librarySection = dest;
          switchView("library");
          refreshLibrary();
        }
      };
    });

    const quickEl = document.getElementById("home-quick");
    if (quickEl) {
      quickEl.addEventListener("click", async (e) => {
        const tile = e.target.closest(".quick-tile");
        if (!tile || !quickEl.contains(tile)) return;
        const idx = Number(tile.dataset.qidx);
        const item = quickItems[idx];
        if (!item) return;
        const isFab = !!e.target.closest('[data-qact="play"]');

        if (item.kind === "likes") {
          if (isFab) {
            e.stopPropagation();
            if (likes.length) invoke("play_list", { tracks: likes, startIndex: 0 });
            return;
          }
          openedLocalPlIdx = null;
          librarySection = "likes";
          switchView("library");
          refreshLibrary();
        } else if (item.kind === "downloaded") {
          if (isFab) {
            e.stopPropagation();
            try {
              if (!downloadedTracks.length) downloadedTracks = await invoke("get_downloaded_tracks");
              if (downloadedTracks.length) invoke("play_list", { tracks: downloadedTracks, startIndex: 0 });
            } catch (err) { showToast(String(err)); }
            return;
          }
          openDownloadedPlaylist();
        } else if (item.kind === "history") {
          openedLocalPlIdx = null;
          librarySection = "history";
          switchView("library");
          refreshLibrary();
        } else if (item.kind === "queue") {
          switchView("queue");
        } else if (item.kind === "playlist") {
          const pl = localPls[item.plIdx];
          if (!pl) return;
          if (isFab) {
            e.stopPropagation();
            if (pl.tracks?.length) invoke("play_list", { tracks: pl.tracks, startIndex: 0 });
            else showToast(t("no_results"));
            return;
          }
          openedLocalPlIdx = item.plIdx;
          librarySection = "playlists";
          switchView("library");
          renderSidebarPlaylists();
        }
      });
    }

    resEl.querySelectorAll("[data-home-pl]").forEach(card => {
      card.onclick = (e) => {
        const idx = Number(card.dataset.homePl);
        if (e.target.closest("[data-home-pl-play]")) {
          e.stopPropagation();
          if (localPls[idx]?.tracks?.length) invoke("play_list", { tracks: localPls[idx].tracks, startIndex: 0 });
          return;
        }
        openedLocalPlIdx = idx;
        librarySection = "playlists";
        switchView("library");
        renderSidebarPlaylists();
      };
    });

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
    if (likesShelf.length) renderTrackCards(likesShelf, document.getElementById("home-likes"));
    if (dlShelf.length) renderTrackCards(dlShelf, document.getElementById("home-downloaded"));
    if (recentShelf.length) renderTrackCards(recentShelf, document.getElementById("home-recent"));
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
        <div class="card-text">
          <div class="card-title" title="${escAttr(p.title)}">${esc(p.title)}</div>
          <div class="card-sub"><span class="card-sub-text">${esc(p.author)} · ${fmtCount(p.track_count, "tracks")}</span></div>
        </div>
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
        <div class="card-text">
          <div class="card-title" title="${escAttr(a.username)}">${esc(a.username)}</div>
          <div class="card-sub"><span class="card-sub-text">${fmtCount(a.track_count, "tracks")} · ${fmtCount(a.followers_count, "followers")}</span></div>
        </div>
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
  const hCount = libraryData.history?.length ?? 0;
  const hasSearch = !!(searchResults || drillDown);
  const isLikesActive = activeView === "library" && librarySection === "likes";
  const isDlActive = activeView === "library" && librarySection === "downloaded";
  const isHistActive = activeView === "library" && librarySection === "history";
  const isQueueActive = activeView === "queue";

  document.getElementById("btn-home")?.classList.toggle("active", activeView === "search" && !hasSearch);
  document.getElementById("btn-sb-search")?.classList.toggle("active", activeView === "search" && hasSearch);
  document.getElementById("btn-sb-likes")?.classList.toggle("active", isLikesActive);
  document.getElementById("btn-sb-downloaded")?.classList.toggle("active", isDlActive);
  document.getElementById("btn-sb-queue")?.classList.toggle("active", isQueueActive);

  if (!el) return;

  const historyHtml = hCount > 0 ? `
    <div class="pl-item pl-item-compact ${isHistActive ? "active" : ""}" data-sys-hist="1">
      <div class="pl-thumb history-thumb">${ICONS.history}</div>
      <div class="pl-item-title">${esc(t("lib_history"))}</div>
    </div>` : "";

  el.innerHTML = historyHtml + pls.map((p, i) => {
    const isPlActive = activeView === "library" && librarySection === "playlists" && openedLocalPlIdx === i;
    const art = artProxyUrl(p.tracks?.[0]?.artwork_url, "-t200x200.");
    return `
      <div class="pl-item pl-item-compact ${isPlActive ? "active" : ""}" data-idx="${i}">
        <div class="pl-thumb">${art ? `<img src="${escAttr(art)}" loading="lazy" alt="" />` : ICONS.noteSm}</div>
        <div class="pl-item-title">${esc(p.title)}</div>
      </div>`;
  }).join("");

  const hEl = el.querySelector("[data-sys-hist]");
  if (hEl) hEl.addEventListener("click", () => {
    openedLocalPlIdx = null;
    librarySection = "history";
    switchView("library");
    refreshLibrary();
  });
  el.querySelectorAll(".pl-item[data-idx]").forEach(item => {
    item.addEventListener("click", () => {
      openedLocalPlIdx = Number(item.dataset.idx);
      librarySection = "playlists";
      switchView("library");
      renderSidebarPlaylists();
    });
  });
}

function renderCollectionView(tracks, container, cfg = {}) {
  const list = tracks || [];
  const viewHost = container.closest(".view");
  if (viewHost) viewHost.classList.toggle("has-hero", !!cfg.title);

  let mosaicHtml = "";
  if (cfg.heroTheme === "likes") {
    mosaicHtml = `<div class="hero-mosaic single"><div class="hero-mosaic-empty likes-thumb">${ICONS.heartFilled}</div></div>`;
  } else if (cfg.heroTheme === "downloaded") {
    mosaicHtml = `<div class="hero-mosaic single"><div class="hero-mosaic-empty dl-thumb">${ICONS.hardDrive}</div></div>`;
  } else {
    const arts = [];
    const seen = new Set();
    for (const tr of list) {
      const u = artProxyUrl(tr?.artwork_url, "-t300x300.");
      if (u && !seen.has(u)) {
        seen.add(u);
        arts.push(u);
        if (arts.length === 4) break;
      }
    }
    mosaicHtml = arts.length >= 4
      ? `<div class="hero-mosaic">${arts.map(u => `<img src="${escAttr(u)}" alt="" loading="lazy" />`).join("")}</div>`
      : arts.length >= 1
      ? `<div class="hero-mosaic single"><img src="${escAttr(arts[0])}" alt="" loading="lazy" /></div>`
      : `<div class="hero-mosaic single"><div class="hero-mosaic-empty">${cfg.icon || ICONS.note}</div></div>`;
  }

  const themeClass = cfg.heroTheme ? `theme-${cfg.heroTheme}` : "";
  const heroHtml = cfg.title ? `
    <div class="playlist-hero ${themeClass}">
      ${mosaicHtml}
      <div class="hero-body">
        <div class="hero-type">${esc(cfg.typeLabel || t("type_playlist"))}</div>
        <div class="hero-title">${esc(cfg.title)}</div>
        <div class="hero-meta">${fmtCount(list.length, "tracks")} · ${fmtTotalDuration(list)}</div>
      </div>
    </div>` : "";

  const actionsHtml = cfg.title ? `
    <div class="hero-actions">
      ${cfg.backBtnHtml || ""}
      ${list.length ? `<button type="button" class="hero-play-btn" data-hero-play="1" title="${escAttr(t("play_all"))}">${ICONS.play}</button>` : ""}
      ${list.length > 1 ? `<button type="button" class="hero-icon-btn ${appState?.shuffle ? "active" : ""}" data-hero-shuffle="1" title="${escAttr(t("shuffle_play"))}">${ICONS.shuffle}</button>` : ""}
      ${cfg.extraBtnsHtml || ""}
    </div>` : "";

  const filterHtml = list.length > 4 ? `
    <div class="list-filter-bar">
      <span class="search-ico" aria-hidden="true">${ICONS.searchSm}</span>
      <input type="text" class="list-filter-input" placeholder="${escAttr(t("filter_placeholder"))}" autocomplete="off" spellcheck="false" />
    </div>` : "";

  const controlsHtml = (actionsHtml || filterHtml)
    ? `<div class="collection-controls">${actionsHtml}${filterHtml}</div>`
    : "";

  container.innerHTML = `${heroHtml}${controlsHtml}<div class="collection-rows"></div>`;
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
      if (!q) {
        renderTrackListRows(list, rowsHost, cfg.rowOpts || {});
        return;
      }
      const filtered = [];
      const origIndices = [];
      for (let idx = 0; idx < list.length; idx++) {
        const tr = list[idx];
        if ((tr.title || "").toLowerCase().includes(q) || (tr.artist || "").toLowerCase().includes(q)) {
          filtered.push(tr);
          origIndices.push(idx);
        }
      }
      renderTrackListRows(filtered, rowsHost, { ...(cfg.rowOpts || {}), origIndices });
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
      typeLabel: t("type_playlist"),
      heroTheme: "likes",
      icon: ICONS.heartFilled,
      rowOpts: { emptyText: t("empty_likes") },
    });
  } else if (librarySection === "history") {
    const tracks = (libraryData.history || []).map(h => h.track);
    renderCollectionView(tracks, el, {
      title: t("lib_history"),
      typeLabel: t("type_history"),
      heroTheme: "neutral",
      icon: ICONS.history,
      rowOpts: { emptyText: t("empty_history") },
    });
  } else if (librarySection === "stats") {
    document.getElementById("view-library")?.classList.remove("has-hero");
    renderStatsInto(el);
  } else if (librarySection === "downloaded") {
    renderCollectionView(downloadedTracks, el, {
      title: t("lib_downloaded"),
      typeLabel: t("type_offline"),
      heroTheme: "downloaded",
      icon: ICONS.hardDrive,
      extraBtnsHtml: `
        <button type="button" id="btn-dl-refresh" class="hero-icon-btn" title="${escAttr(t("sync"))}">${ICONS.refresh}</button>
        <button type="button" id="btn-dl-openfolder" class="hero-icon-btn" title="${escAttr(t("open_folder"))}">${ICONS.folder}</button>`,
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
        typeLabel: t("type_playlist"),
        backBtnHtml: `<button type="button" id="btn-lib-back" class="hero-icon-btn" title="${escAttr(t("back"))}">${ICONS.back}</button>`,
        extraBtnsHtml: `
          <button type="button" id="btn-lib-dlall" class="hero-icon-btn" title="${escAttr(t("download_all"))}">${ICONS.download}</button>
          <button type="button" id="btn-lib-del" class="hero-icon-btn danger" title="${escAttr(t("tip_remove"))}">${ICONS.trash}</button>`,
        rowOpts: { emptyText: t("no_results") },
      });
      document.getElementById("btn-lib-back").onclick = () => { openedLocalPlIdx = null; renderSidebarPlaylists(); renderLibraryView(); };
      document.getElementById("btn-lib-dlall").onclick = () => startBatchDownload(pl.tracks, pl.title);
      document.getElementById("btn-lib-del").onclick = async () => {
        await invoke("delete_local_playlist", { playlistIdx: openedLocalPlIdx });
        openedLocalPlIdx = null;
        await refreshLibrary();
      };
      return;
    }
    const libView = document.getElementById("view-library");
    if (libView) libView.classList.remove("has-hero");
    const dlCard = `
      <div class="media-card" data-sys-dl-card="1">
        <div class="card-art-wrap">
          <div class="cover-art downloaded-cover">${ICONS.hardDrive}</div>
          ${downloadedKeys.size > 0 ? `<button type="button" class="card-play-fab" data-pl-play="dl" title="${escAttr(t("play_all"))}">${ICONS.play}</button>` : ""}
        </div>
        <div class="card-text">
          <div class="card-title">${esc(t("lib_downloaded"))}</div>
          <div class="card-sub"><span class="card-sub-text">${downloadedKeys.size} ${t("tracks_count")}</span></div>
        </div>
      </div>`;
    el.innerHTML = `<div class="card-grid">${dlCard}${pls.map((p, i) => `
      <div class="media-card" data-lpl="${i}">
        <div class="card-art-wrap">
          ${coverHtml(p.tracks[0], i + 500)}
          ${p.tracks.length > 0 ? `<button type="button" class="card-play-fab" data-pl-play="${i}" title="${escAttr(t("play_all"))}">${ICONS.play}</button>` : ""}
        </div>
        <div class="card-text">
          <div class="card-title" title="${escAttr(p.title)}">${esc(p.title)}</div>
          <div class="card-sub"><span class="card-sub-text">${p.tracks.length} ${t("tracks_count")}</span></div>
        </div>
      </div>
    `).join("")}</div>`;
    const dlCardEl = el.querySelector("[data-sys-dl-card]");
    if (dlCardEl) dlCardEl.onclick = async (e) => {
      if (e.target.closest('[data-pl-play="dl"]')) {
        e.stopPropagation();
        try {
          if (!downloadedTracks.length) downloadedTracks = await invoke("get_downloaded_tracks");
          if (downloadedTracks.length) invoke("play_list", { tracks: downloadedTracks, startIndex: 0 });
        } catch (err) { showToast(String(err)); }
        return;
      }
      openDownloadedPlaylist();
    };
    el.querySelectorAll("[data-lpl]").forEach(c => {
      c.onclick = (e) => {
        const idx = Number(c.dataset.lpl);
        if (e.target.closest("[data-pl-play]")) {
          e.stopPropagation();
          if (pls[idx]?.tracks?.length) invoke("play_list", { tracks: pls[idx].tracks, startIndex: 0 });
          return;
        }
        openedLocalPlIdx = idx;
        renderSidebarPlaylists();
        renderLibraryView();
      };
    });
  }
}

function renderQueueView() {
  const el = document.getElementById("queue-content");
  renderCollectionView(appState?.queue || [], el, {
    title: t("nav_queue"),
    typeLabel: t("type_queue"),
    heroTheme: "neutral",
    icon: ICONS.queueSm,
    rowOpts: { isQueue: true, emptyText: t("empty_queue") },
  });
}

function renderAccountView() {
  const el = document.getElementById("account-content");
  const seg = document.getElementById("account-seg");
  const syncBtn = document.getElementById("btn-account-sync");
  const accDlBtn = document.getElementById("btn-account-downloadall");
  const hasToken = !!(appState?.has_oauth_token);

  if (!hasToken) {
    document.getElementById("view-account")?.classList.remove("has-hero");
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
      typeLabel: t("type_playlist"),
      backBtnHtml: `<button type="button" id="btn-acc-back" class="hero-icon-btn" title="${escAttr(t("back"))}">${ICONS.back}</button>`,
      extraBtnsHtml: `<button type="button" id="btn-acc-dlall" class="hero-icon-btn" title="${escAttr(t("download_all"))}">${ICONS.download}</button>`,
      rowOpts: {},
    });
    document.getElementById("btn-acc-back").onclick = () => { openedAccountPl = null; renderAccountView(); };
    document.getElementById("btn-acc-dlall").onclick = () => startBatchDownload(openedAccountPl.tracks, openedAccountPl.title);
    return;
  }

  if (accountSection === "likes") {
    renderCollectionView(accountData.likes || [], el, {
      title: t("lib_likes"),
      typeLabel: `${t("type_profile")} · @${accountData.user.username}`,
      heroTheme: "likes",
      icon: ICONS.heartFilled,
      rowOpts: { emptyText: t("no_results") },
    });
  } else {
    document.getElementById("view-account")?.classList.remove("has-hero");
    const pls = accountData.playlists || [];
    if (!pls.length) {
      el.innerHTML = `<div class="empty-state"><p>${t("no_results")}</p></div>`;
      return;
    }
    el.innerHTML = `<div class="card-grid">${pls.map((p, i) => `
      <div class="media-card" data-apl="${i}">
        <div class="card-art-wrap">${coverHtml(p.artwork_url, i + 700)}</div>
        <div class="card-text">
          <div class="card-title" title="${escAttr(p.title)}">${esc(p.title)}</div>
          <div class="card-sub"><span class="card-sub-text">${p.track_count} ${t("tracks_count")}</span></div>
        </div>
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
        <li><strong>DNS-over-HTTPS (Cloudflare / Google)</strong>: used only when built-in DPI bypass is enabled.</li>
        <li><strong>wsrv.nl</strong>: optional artwork fallback proxy used only if direct SoundCloud image CDN fails.</li>
        <li><strong>Discord IPC</strong>: local inter-process communication only when enabled with your own Discord App ID.</li>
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
        <li><strong>DNS-over-HTTPS (Cloudflare / Google)</strong>: используется только при включённом встроенном DPI Bypass.</li>
        <li><strong>wsrv.nl</strong>: резервный прокси обложек, вызывается только если прямой CDN SoundCloud недоступен.</li>
        <li><strong>Discord IPC</strong>: локальное подключение к клиенту Discord только при включённой опции и указанном вашем Discord App ID.</li>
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
        <div class="setting-row">
          <div class="setting-info"><span class="setting-title">${t("set_theme_mode")}</span><span class="setting-desc">${t("set_theme_mode_desc")}</span></div>
          <div class="seg-control">
            <button type="button" class="seg-btn ${dynamicThemeEnabled ? "active" : ""}" data-set-theme="dynamic">${t("theme_dynamic")}</button>
            <button type="button" class="seg-btn ${!dynamicThemeEnabled ? "active" : ""}" data-set-theme="static">${t("theme_static_dark")}</button>
          </div>
        </div>
        ${toggleRow("visualizer_spectrum", t("set_viz"), t("set_viz_desc"), c.visualizer_spectrum)}
        ${toggleRow("close_to_tray", t("set_tray"), t("set_tray_desc"), c.close_to_tray)}
        ${toggleRow("discord_rpc", t("set_discord"), t("set_discord_desc"), c.discord_rpc)}
        <div class="setting-row">
          <div class="setting-info"><span class="setting-title">${t("set_discord_app_id")}</span><span class="setting-desc">${t("set_discord_app_id_desc")}</span></div>
          <div class="setting-ctrl-row">
            <input id="inp-discord-id" class="setting-input" value="${escAttr(c.discord_app_id || "")}" placeholder="123456789012345678" />
            <button type="button" id="btn-save-discord-id" class="btn-surface sm">${t("save")}</button>
          </div>
        </div>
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
            <input id="inp-token" class="setting-input" type="password" value="" placeholder="${escAttr(appState?.has_oauth_token ? t("token_saved_ph") : "oauth_token")}" />
            <button type="button" id="btn-save-token" class="btn-surface sm">${t("save")}</button>
            ${appState?.has_oauth_token ? `<button type="button" id="btn-clear-token" class="btn-surface danger sm">${t("clear_token")}</button>` : ""}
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
            <span class="about-meta-val">v${esc(appState?.app_version || APP_VERSION)}</span>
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
      const nextRec = recordingHotkeyAction === act ? null : act;
      recordingHotkeyAction = nextRec;
      const hk = getHotkeys();
      el.querySelectorAll("[data-hk-act]").forEach(b => {
        const bAct = b.dataset.hkAct;
        const active = nextRec === bAct;
        b.classList.toggle("recording", active);
        b.textContent = active ? t("press_key") : fmtKeyCode(hk[bAct]);
      });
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
  el.querySelectorAll("[data-set-theme]").forEach(btn => {
    btn.onclick = () => {
      dynamicThemeEnabled = btn.dataset.setTheme === "dynamic";
      localStorage.setItem("cp_dynamic_theme", dynamicThemeEnabled ? "1" : "0");
      invoke("update_settings", { patch: { dynamic_theme: dynamicThemeEnabled } }).catch(() => {});
      lastAccentTrackId = null;
      if (!dynamicThemeEnabled) {
        applyDefaultTheme();
        updateBackdropArtwork(null);
        drawVisualizer();
      } else if (hasActivatedColor && appState?.current_track) {
        updateTrackAccent(appState.current_track);
      }
      el.querySelectorAll("[data-set-theme]").forEach(x => x.classList.toggle("active", x === btn));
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
  const btnSaveDiscordId = document.getElementById("btn-save-discord-id");
  if (btnSaveDiscordId) {
    btnSaveDiscordId.onclick = async () => {
      await invoke("update_settings", { patch: { discord_app_id: document.getElementById("inp-discord-id").value } });
      showToast(t("saved_toast"));
    };
  }
  document.getElementById("btn-save-token").onclick = async () => {
    const val = document.getElementById("inp-token").value.trim();
    if (!val) return;
    accountReqSeq++;
    accountLoading = false;
    accountData = null;
    accountError = null;
    await invoke("update_settings", { patch: { oauth_token: val } });
    document.getElementById("inp-token").value = "";
    showToast(t("saved_toast"));
  };
  const btnClearToken = document.getElementById("btn-clear-token");
  if (btnClearToken) {
    btnClearToken.onclick = async () => {
      accountReqSeq++;
      accountLoading = false;
      accountData = null;
      accountError = null;
      await invoke("update_settings", { patch: { clear_oauth_token: true } });
      showToast(t("saved_toast"));
    };
  }
  document.getElementById("btn-open-privacy").onclick = openPrivacyModal;
  document.getElementById("btn-open-terms").onclick = openTermsModal;
  el.scrollTop = prevScroll;
}

// ── Right Drawer (Now / Lyrics / Up Next) ────────────────────────────────────
function renderDrawer() {
  const drawer = document.getElementById("drawer");
  drawer.classList.toggle("hidden", !drawerOpen);
  const btnNow = document.getElementById("btn-drawer-now");
  const btnLyr = document.getElementById("btn-lyrics");
  const btnDq = document.getElementById("btn-drawer-queue");
  if (btnNow) btnNow.classList.toggle("active", drawerOpen && drawerTab === "now");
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
    const listenedMs = listenStats?.track_listen_map?.[tr.id] || 0;
    const listenLineHtml = listenedMs >= 5000
      ? `<div class="now-listen-stat">${esc(t("stats_listened_prefix"))}: ${esc(fmtListenDuration(listenedMs))}</div>`
      : "";
    body.innerHTML = `
      <div class="now-panel">
        <div class="now-cover" id="now-panel-cover" title="${escAttr(t("tip_focus_mode"))}">
          ${artUrl ? `<img src="${escAttr(artUrl)}" alt="" />` : `<div class="hero-mosaic-empty">${ICONS.note}</div>`}
        </div>
        <div class="now-meta-row">
          <div style="min-width:0;flex:1">
            <div class="now-title">${esc(tr.title)}</div>
            <div class="now-artist">${esc(cleanArtist(tr))}</div>
            ${listenLineHtml}
          </div>
          <div class="now-actions">
            <button type="button" id="now-btn-like" class="icon-btn ${isLiked ? "liked" : ""}" title="${escAttr(t("tip_like"))}">${isLiked ? ICONS.heartFilled : ICONS.heart}</button>
            <button type="button" id="now-btn-save" class="icon-btn ${isDl ? "saved" : ""}" title="${escAttr(isDl ? t("tip_saved") : t("tip_download"))}">${isDl ? ICONS.check : ICONS.download}</button>
          </div>
        </div>
        ${nextTr ? `
          <div class="now-next-card">
            <div class="now-next-head">
              <div class="now-next-label">${t("next_in_queue")}</div>
              <button type="button" id="now-open-queue" class="now-open-queue-btn">${esc(t("open_queue"))}</button>
            </div>
            <div class="now-next-row" id="now-next-play">
              ${coverHtml(nextTr, nextTr.id, "xs")}
              <div class="track-info">
                <div class="track-title">${esc(nextTr.title)}</div>
                <div class="track-artist">${esc(cleanArtist(nextTr))}</div>
              </div>
              <span class="track-dur">${fmtMs(nextTr.duration_ms)}</span>
            </div>
          </div>` : ""}
      </div>`;
    const openQBtn = document.getElementById("now-open-queue");
    if (openQBtn) openQBtn.onclick = () => { drawerTab = "queue"; renderDrawer(); };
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
    list.querySelectorAll(".lyric-line").forEach(el => {
      const idx = Number(el.dataset.lidx);
      el.classList.toggle("active", idx === active);
      el.classList.toggle("past", idx < active);
    });
    if (next) {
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
let vizHovering = false;
let timeCurEl = null;
let lastTimeCurStr = "";

function fillRoundedBar(ctx, x, y, w, h, r) {
  if (w <= 0 || h <= 0) return;
  const rad = Math.min(r, w / 2, h / 2);
  if (ctx.roundRect) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, rad);
    ctx.fill();
  } else {
    ctx.fillRect(x, y, w, h);
  }
}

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
    const gap = Math.max(2, Math.floor(w * 0.008));
    const barW = Math.max(2, (w - gap * (count - 1)) / count);
    const rad = Math.min(barW / 2, 2.5 * dpr);
    for (let i = 0; i < count; i++) {
      const ratio = i / count;
      const lvl = Math.max(4, bars[i] || 0) / 100;
      const bh = Math.max(2.5 * dpr, lvl * (h - 2 * dpr));
      const x = i * (barW + gap);
      ctx.fillStyle = (progress > 0 && ratio <= progress)
        ? vizColorPlayed
        : (isLightBackdrop ? "rgba(17, 21, 28, 0.20)" : "rgba(255, 255, 255, 0.18)");
      fillRoundedBar(ctx, x, h - bh, barW, bh, rad);
    }
    if ((vizHovering || isDraggingSeek) && dur > 0) {
      const px = Math.min(w - 5 * dpr, Math.max(5 * dpr, Math.round(w * progress)));
      ctx.beginPath();
      ctx.arc(px, h / 2, 4.5 * dpr, 0, Math.PI * 2);
      ctx.fillStyle = isLightBackdrop ? "#11151c" : "#ffffff";
      ctx.fill();
    }
    return;
  }

  const playheadPx = Math.round(w * progress);
  const hoverBit = (vizHovering || isDraggingSeek) ? 1 : 0;
  const lightBit = isLightBackdrop ? 1 : 0;
  const trackKey = appState.current_track?.id || "";
  const vizKey = `${trackKey}|${w}|${h}|${playheadPx}|${vizColorPlayed}|${hoverBit}|${lightBit}`;
  if (vizKey === lastVizKey) return;
  lastVizKey = vizKey;

  ctx.clearRect(0, 0, w, h);
  const cy = h / 2;
  const th = 4 * dpr;
  ctx.fillStyle = isLightBackdrop ? "rgba(17, 21, 28, 0.22)" : "rgba(255, 255, 255, 0.22)";
  fillRoundedBar(ctx, 0, cy - th / 2, w, th, th / 2);

  if (progress > 0) {
    ctx.save();
    ctx.shadowColor = vizColorPlayed;
    ctx.shadowBlur = 10 * dpr;
    ctx.fillStyle = vizColorPlayed;
    fillRoundedBar(ctx, 0, cy - th / 2, Math.max(th, w * progress), th, th / 2);
    ctx.restore();
  }

  if (hoverBit && dur > 0) {
    const px = Math.min(w - 5.5 * dpr, Math.max(5.5 * dpr, Math.round(w * progress)));
    ctx.save();
    ctx.shadowColor = vizColorPlayed;
    ctx.shadowBlur = 10 * dpr;
    ctx.beginPath();
    ctx.arc(px, cy, 5.5 * dpr, 0, Math.PI * 2);
    ctx.fillStyle = isLightBackdrop ? "#11151c" : "#ffffff";
    ctx.fill();
    ctx.restore();
  }
}

// ── Modals ───────────────────────────────────────────────────────────────────
function openModal(title, bodyHtml) {
  closeContextMenu();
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
        <div class="track-info"><div class="track-title">${esc(p.title)}</div><div class="track-artist">${fmtCount(p.tracks.length, "tracks")}</div></div>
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

// ── Navigation History & Actions ─────────────────────────────────────────────
function updateNavHistoryBtns() {
  const bBack = document.getElementById("btn-nav-back");
  const bFwd = document.getElementById("btn-nav-fwd");
  if (bBack) bBack.disabled = navHistIdx <= 0;
  if (bFwd) bFwd.disabled = navHistIdx >= navHistory.length - 1;
}

function makeNavSnapshot() {
  return {
    view: activeView,
    librarySection,
    openedLocalPlIdx,
    accountSection,
    openedAccountPl,
    searchResults,
    drillDown,
    query: document.getElementById("search-input")?.value || "",
  };
}

function pushNavSnapshot() {
  if (isRestoringNav) return;
  const snap = makeNavSnapshot();
  const prev = navHistory[navHistIdx];
  if (prev && prev.view === snap.view && prev.librarySection === snap.librarySection
      && prev.openedLocalPlIdx === snap.openedLocalPlIdx && prev.accountSection === snap.accountSection
      && prev.openedAccountPl === snap.openedAccountPl
      && prev.searchResults === snap.searchResults && prev.drillDown === snap.drillDown
      && prev.query === snap.query) {
    return;
  }
  navHistory = navHistory.slice(0, navHistIdx + 1);
  navHistory.push(snap);
  if (navHistory.length > 40) navHistory.shift();
  navHistIdx = navHistory.length - 1;
  updateNavHistoryBtns();
}

function applyNavSnapshot(snap) {
  if (!snap) return;
  isRestoringNav = true;
  librarySection = snap.librarySection;
  openedLocalPlIdx = snap.openedLocalPlIdx;
  accountSection = snap.accountSection;
  openedAccountPl = snap.openedAccountPl ?? null;
  searchResults = snap.searchResults ?? null;
  drillDown = snap.drillDown ?? null;
  const inp = document.getElementById("search-input");
  const clr = document.getElementById("btn-search-clear");
  if (inp) inp.value = snap.query || "";
  if (clr) clr.classList.toggle("hidden", !(snap.query || "").trim());
  switchView(snap.view);
  isRestoringNav = false;
  updateNavHistoryBtns();
}

function goHome() {
  searchReqSeq++;
  searchResults = null;
  drillDown = null;
  const inp = document.getElementById("search-input");
  const clr = document.getElementById("btn-search-clear");
  if (inp) inp.value = "";
  if (clr) clr.classList.add("hidden");
  switchView("search");
}

function switchView(name) {
  closeContextMenu();
  activeView = name;
  document.body.dataset.view = name;
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.view === name));
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === `view-${name}`));
  const homeBtn = document.getElementById("btn-home");
  if (homeBtn) homeBtn.classList.toggle("active", name === "search" && !searchResults && !drillDown);
  renderSidebarPlaylists();
  renderActiveView();
  pushNavSnapshot();
}

function renderActiveView() {
  if (activeView === "search") renderSearchView();
  else if (activeView === "library") renderLibraryView();
  else if (activeView === "queue") renderQueueView();
  else if (activeView === "stats") {
    loadListenStats(true);
  }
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
  if (activeView !== "search") switchView("search");
  const req = ++searchReqSeq;
  drillDown = null;
  document.getElementById("drilldown-bar").classList.add("hidden");
  document.getElementById("view-search")?.classList.add("has-search-results");
  document.getElementById("btn-home")?.classList.remove("active");
  document.getElementById("btn-sb-search")?.classList.add("active");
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

  const btnHome = document.getElementById("btn-home");
  if (btnHome) btnHome.onclick = goHome;
  const btnBrandHome = document.getElementById("btn-brand-home");
  if (btnBrandHome) btnBrandHome.onclick = goHome;
  const btnSbSearch = document.getElementById("btn-sb-search");
  if (btnSbSearch) btnSbSearch.onclick = () => {
    switchView("search");
    document.getElementById("search-input")?.focus();
  };
  const btnSbLikes = document.getElementById("btn-sb-likes");
  if (btnSbLikes) btnSbLikes.onclick = () => {
    openedLocalPlIdx = null;
    librarySection = "likes";
    switchView("library");
    refreshLibrary();
  };
  const btnSbDownloaded = document.getElementById("btn-sb-downloaded");
  if (btnSbDownloaded) btnSbDownloaded.onclick = () => openDownloadedPlaylist();
  const btnSbQueue = document.getElementById("btn-sb-queue");
  if (btnSbQueue) btnSbQueue.onclick = () => switchView("queue");
  const btnNavBack = document.getElementById("btn-nav-back");
  if (btnNavBack) btnNavBack.onclick = () => {
    if (navHistIdx > 0) { navHistIdx--; applyNavSnapshot(navHistory[navHistIdx]); }
  };
  const btnNavFwd = document.getElementById("btn-nav-fwd");
  if (btnNavFwd) btnNavFwd.onclick = () => {
    if (navHistIdx < navHistory.length - 1) { navHistIdx++; applyNavSnapshot(navHistory[navHistIdx]); }
  };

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
      renderSidebarPlaylists();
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
  const btnStatsRefresh = document.getElementById("btn-stats-refresh");
  if (btnStatsRefresh) btnStatsRefresh.onclick = () => loadListenStats(true);
  const btnStatsReset = document.getElementById("btn-stats-reset");
  if (btnStatsReset) btnStatsReset.onclick = openResetStatsModal;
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
      
      return;
    }
    drawerOpen = !(drawerOpen && drawerTab === "lyrics");
    drawerTab = "lyrics";
    renderDrawer();
  };
  document.getElementById("btn-lyrics").onclick = toggleLyricsPanel;
  const btnDrawerNow = document.getElementById("btn-drawer-now");
  if (btnDrawerNow) {
    btnDrawerNow.onclick = () => {
      if (document.body.classList.contains("mini-mode")) return;
      drawerOpen = !(drawerOpen && drawerTab === "now");
      drawerTab = "now";
      renderDrawer();
    };
  }
  document.getElementById("btn-drawer-queue").onclick = () => {
    drawerOpen = !(drawerOpen && drawerTab === "queue");
    drawerTab = "queue";
    renderDrawer();
  };

  window.addEventListener("pointerdown", (e) => {
    const menu = document.getElementById("context-menu");
    if (!menu || menu.classList.contains("hidden")) return;
    if (menu.contains(e.target)) return;
    if (ctxTriggerEl && ctxTriggerEl.contains(e.target)) return;
    closeContextMenu();
  }, true);
  window.addEventListener("scroll", (e) => {
    const menu = document.getElementById("context-menu");
    if (!menu || menu.classList.contains("hidden")) return;
    if (!ctxScrollEl || e.target === ctxScrollEl || e.target === document) {
      if (e.target && e.target.id === "drawer-body" && ctxScrollEl !== e.target) return;
      closeContextMenu();
    }
  }, true);
  window.addEventListener("resize", closeContextMenu);
  window.addEventListener("blur", closeContextMenu);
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
    closeContextMenu();
    document.body.classList.add("focus-mode");
    drawerOpen = false;
    document.body.classList.remove("focus-lyrics");
    renderDrawer();
    renderPlayer();
    
  };
  const exitFocusMode = () => {
    if (!document.body.classList.contains("focus-mode")) return;
    document.body.classList.remove("focus-mode", "focus-lyrics");
    drawerOpen = false;
    renderDrawer();
    renderPlayer();
    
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
        
      }
    });
  }
  const btnMobileCollapse = document.getElementById("btn-mobile-collapse");
  if (btnMobileCollapse) {
    btnMobileCollapse.onclick = () => {
      document.body.classList.remove("mobile-player-open");
      
    };
  }

  const volSlider = document.getElementById("vol-slider");
  let volSaveTimer = null;
  const setVolFast = (v, persistNow) => {
    const clamped = Math.min(1, Math.max(0, v));
    if (appState?.config) appState.config.volume = clamped;
    const pct = Math.round(clamped * 100);
    volSlider.value = pct;
    volSlider.style.setProperty("--vol-pct", `${pct}%`);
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
    setTimeCurText(dragPreviewMs);
    if (showRemainingTime) updateTotalTimeLabel();
    drawVisualizer();
  });
  const finishSeekDrag = (commit) => {
    if (!isDraggingSeek) return;
    isDraggingSeek = false;
    if (commit) {
      currentPosMs = dragPreviewMs;
      invoke("seek", { ms: dragPreviewMs });
    }
    setTimeCurText(currentPosMs);
    if (showRemainingTime) updateTotalTimeLabel();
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
      setTimeCurText(dragPreviewMs);
      if (showRemainingTime) updateTotalTimeLabel();
      drawVisualizer();
    }
  });
  vizWrap.addEventListener("pointerenter", () => {
    vizHovering = true;
    drawVisualizer();
  });
  vizWrap.addEventListener("pointerleave", () => {
    vizHovering = false;
    hoverTip.classList.add("hidden");
    drawVisualizer();
  });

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

    const ctxMenu = document.getElementById("context-menu");
    if (e.key === "Escape" && ctxMenu && !ctxMenu.classList.contains("hidden")) {
      closeContextMenu();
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
      
      return;
    }

    if (e.code === "Escape") {
      if (appState?.mini_mode) invoke("toggle_mini_player");
      return;
    }

    if (e.ctrlKey || e.altKey || e.metaKey) return;

    const hk = getHotkeys();
    const code = e.code;

    if (code === hk.play_pause || code === "Numpad0") { e.preventDefault(); invoke("toggle_play_pause"); }
    else if (code === hk.seek_forward || code === "Numpad6") {
      const dur = appState?.current_track?.duration_ms || 0;
      if (dur) invoke("seek", { ms: Math.min(dur, currentPosMs + 5000) });
    } else if (code === hk.seek_backward || code === "Numpad4") {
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
    invoke("update_settings", { patch: { show_remaining_time: showRemainingTime } }).catch(() => {});
    updateTotalTimeLabel();
  };

  // Single capture-phase fallback handler for all artwork images (CSP-safe, no inline onerror=)
  document.addEventListener("error", (e) => {
    const tgt = e.target;
    if (tgt && tgt.tagName === "IMG") __imgFallback(tgt);
  }, true);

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
      const topActs = card.querySelector(".card-top-actions");
      if (topActs) topActs.classList.toggle("has-liked", lk);
    }
  });

  document.querySelectorAll(".track-row[data-tid]").forEach(row => {
    const tid = row.dataset.tid;
    const isQueueRow = row.dataset.isQueue === "1";
    const active = isQueueRow
      ? Number(row.dataset.idx) === appState.current_index
      : tid === curId;
    row.classList.toggle("playing", active);
    const numEl = row.querySelector(".track-idx-num");
    if (numEl) numEl.innerHTML = active ? eqBarsHtml(isPlaying) : String(Number(row.dataset.idx) + 1);
    const playEl = row.querySelector(".track-idx-play");
    if (playEl) playEl.innerHTML = active && isPlaying ? ICONS.pauseSm : ICONS.playSm;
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

  applyDefaultTheme();
  appState = await invoke("get_state");
  if (typeof appState?.config?.dynamic_theme === "boolean") {
    dynamicThemeEnabled = appState.config.dynamic_theme;
  }
  if (typeof appState?.config?.show_remaining_time === "boolean") {
    showRemainingTime = appState.config.show_remaining_time;
  }
  currentPosMs = appState.position_ms || 0;
  libraryData = await invoke("get_library");
  downloadedKeys = new Set((await invoke("get_downloaded_keys")) || []);
  document.body.dataset.view = activeView;
  renderAll();
  pushNavSnapshot();

  // Preload downloaded tracks and listening stats in background
  invoke("get_downloaded_tracks").then(list => {
    downloadedTracks = list || [];
    if (activeView === "search" && !searchResults && !drillDown) renderSearchView();
  }).catch(() => {});
  loadListenStats(false);

  if (statsRefreshTimer) clearInterval(statsRefreshTimer);
  statsRefreshTimer = setInterval(() => {
    if (document.hidden || appState?.status !== "Playing") return;
    if (activeView === "stats" || (activeView === "library" && librarySection === "stats")) {
      loadListenStats(true);
    }
  }, 3000);

  await listen("state:changed", async (ev) => {
    const prevTrackId = appState?.current_track?.id;
    const prevQueueLen = appState?.queue?.length ?? 0;
    const prevLikedLen = appState?.liked_ids?.length ?? 0;
    const prevLang = appState?.config?.language;
    appState = ev.payload;
    if (appState?.current_track?.id !== prevTrackId) {
      isDraggingSeek = false;
    }
    if (!isDraggingSeek) {
      currentPosMs = appState.position_ms || 0;
      setTimeCurText(currentPosMs);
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
    const curLikedLen = appState?.liked_ids?.length ?? 0;
    if (prevTrackId !== appState?.current_track?.id || prevLikedLen !== curLikedLen) {
      libraryData = await invoke("get_library");
      renderSidebarPlaylists();
      if (prevTrackId !== appState?.current_track?.id) loadListenStats(true);
      if (activeView === "library" && librarySection === "history" && prevTrackId !== appState?.current_track?.id) {
        renderLibraryView();
      }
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
    updateBackdropMotion();
    updateActiveLyricLine();
  });

  await listen("download:progress", (ev) => updateDownloadBar(ev.payload));
  await listen("app:toast", (ev) => showToast(ev.payload));
}

boot();
