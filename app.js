(() => {
  'use strict';

  try { if (window.localStorage.getItem('auro-startup-animation-enabled') === 'false') document.documentElement.classList.add('startup-animation-off'); } catch {}

  const DB_NAME = 'aurora-player-db';
  const DB_VERSION = 4;
  const SONG_STORE = 'songs';
  const AUDIO_STORE = 'audio';
  const SETTINGS_STORE = 'settings';
  const PLAYLIST_STORE = 'playlists';
  const HISTORY_STORE = 'history';
  const SETTINGS_KEY = 'player-state';
  const JS_TAG_FIELDS = ['title', 'artist', 'album', 'genre', 'picture', 'track', 'tracknumber', 'disc', 'year', 'lyrics', 'unsyncedlyrics', 'USLT', 'SYLT', 'ULT', 'SLT', 'LYRICS', 'SYNCEDLYRICS', 'UNSYNCEDLYRICS', '©lyr', 'replaygain_track_gain', 'replaygain_album_gain'];
  const $ = (selector) => document.querySelector(selector);
  const els = {
    audio: $('#audio'), filePicker: $('#filePicker'), folderPicker: $('#folderPicker'), addMusicBtn: $('#addMusicBtn'), clearLibraryBtn: $('#clearLibraryBtn'), chooseLibraryFolderBtn: $('#chooseLibraryFolderBtn'), libraryFolderStatus: $('#libraryFolderStatus'),
    librarySearch: $('#librarySearch'), libraryBody: $('#libraryBody'), sectionTitle: $('#sectionTitle'), viewDescription: $('#viewDescription'), libraryToolbarActions: $('#libraryToolbarActions'),
    libraryStatus: $('#libraryStatus'), storageStatus: $('#storageStatus'), statsStatus: $('#statsStatus'), queueList: $('#queueList'), queueCount: $('#queueCount'),
    coverArt: $('#coverArt'), coverFallback: $('#coverFallback'), nowTitle: $('#nowTitle'), nowArtist: $('#nowArtist'), nowAlbum: $('#nowAlbum'), nowFavoriteBtn: $('#nowFavoriteBtn'), nowAddPlaylistBtn: $('#nowAddPlaylistBtn'), nowLyricsBtn: $('#nowLyricsBtn'), nowSongActionsBtn: $('#nowSongActionsBtn'), lyricsOverlay: $('#lyricsOverlay'), closeLyricsBtn: $('#closeLyricsBtn'), lyricsTitle: $('#lyricsTitle'), lyricsSubtitle: $('#lyricsSubtitle'), lyricsContent: $('#lyricsContent'), lyricsSource: $('#lyricsSource'), lyricsRetryBtn: $('#lyricsRetryBtn'), seekFill: $('#seekFill'), seekHead: $('#seekHead'), startupIntro: $('#startupIntro'),
    currentTime: $('#currentTime'), duration: $('#duration'), seekBar: $('#seekBar'), volumeBar: $('#volumeBar'), volumeLabel: $('#volumeLabel'), playBtn: $('#playBtn'), prevBtn: $('#prevBtn'), nextBtn: $('#nextBtn'), shuffleBtn: $('#shuffleBtn'), repeatBtn: $('#repeatBtn'),
    toggleEq: $('#toggleEq'), togglePlaylist: $('#togglePlaylist'), playlistPanel: $('#playlistPanel'), toast: $('#toast'), qualityPill: $('#qualityPill'), backdrop: $('.backdrop'),
    settingsBtn: $('#settingsBtn'), settingsOverlay: $('#settingsOverlay'), closeSettingsBtn: $('#closeSettingsBtn'), performanceModeToggle: $('#performanceModeToggle'), glassEffectToggle: $('#glassEffectToggle'), transparencyToggle: $('#transparencyToggle'), animationsToggle: $('#animationsToggle'), dynamicBackgroundToggle: $('#dynamicBackgroundToggle'), startupAnimationToggle: $('#startupAnimationToggle'), googleAccountBtn: $('#googleAccountBtn'), googleAccountStatus: $('#googleAccountStatus'), crossfadeToggle: $('#crossfadeToggle'), crossfadeSeconds: $('#crossfadeSeconds'), gaplessToggle: $('#gaplessToggle'), replayGainToggle: $('#replayGainToggle'), limiterToggle: $('#limiterToggle'), fadeInToggle: $('#fadeInToggle'), fadeInSeconds: $('#fadeInSeconds'), fadeOutToggle: $('#fadeOutToggle'), fadeOutSeconds: $('#fadeOutSeconds'),
    queueCurrentBtn: $('#queueCurrentBtn'), playlistCurrentBtn: $('#playlistCurrentBtn'), clearQueueBtn: $('#clearQueueBtn'), saveQueueBtn: $('#saveQueueBtn'), newPlaylistBtn: $('#newPlaylistBtn'),
    playlistModal: $('#playlistModal'), playlistNameInput: $('#playlistNameInput'), confirmPlaylistBtn: $('#confirmPlaylistBtn'), cancelPlaylistBtn: $('#cancelPlaylistBtn'), closePlaylistModal: $('#closePlaylistModal'),
    playlistPickerModal: $('#playlistPickerModal'), playlistPickerList: $('#playlistPickerList'), closePickerModal: $('#closePickerModal'), createFromPickerBtn: $('#createFromPickerBtn'), onlineConnectBtn: $('#onlineConnectBtn'), settingsOnlineBtn: $('#settingsOnlineBtn'), onlineSettingsOverlay: $('#onlineSettingsOverlay'), closeOnlineSettingsBtn: $('#closeOnlineSettingsBtn'), cancelOnlineBtn: $('#cancelOnlineBtn'), saveOnlineBtn: $('#saveOnlineBtn'), disconnectOnlineBtn: $('#disconnectOnlineBtn'), jamendoClientIdInput: $('#jamendoClientIdInput'), onlineStatus: $('#onlineStatus')
  };
  const state = {
    library: [], playlists: [], history: [], queueIds: [], queueIndex: -1, currentId: null, playNextIds: [], libraryOrderIds: [], view: 'songs', query: '',
    shuffle: false, repeat: 'off', volume: 0.9, playlistOpen: true, resumeTime: 0, restoredTime: 0, performanceMode: false, performanceRestore: null, glassEnabled: true, transparencyEnabled: true, animationsEnabled: true, eqBands: Array(20).fill(0), eqEnabled: true, eqMode: 'graphic20', eqPresetName: 'flat', parametricBands: [{frequency:80,gain:0,q:1},{frequency:250,gain:0,q:1},{frequency:1000,gain:0,q:1},{frequency:4000,gain:0,q:1},{frequency:10000,gain:0,q:1}], preampDb: 0, stereoWidth: 1, loudnessEnabled: false, crossfeedEnabled: false, eqProfiles: [], bassBoost: 0, balance: 0, theme: 'violet', compactMode: false, miniPlayer: false,
    libraryViewMode: 'list', interfaceMode: 'classic', premiumQueueOpen: false, premiumPreferencesVersion: 1, premiumSettings: { mode: 'light', showCoverGlow: true, backgroundMode: 'white', backgroundIntensity: 55, searchAnimationEnabled: true, showSongCovers: false, progressBarStyle: 'default', immersiveCoverEdgeEnabled: false }, keyboardShortcuts: { immersive: 'F10', playPause: 'Space', shuffle: 'Ctrl+Shift+S', next: 'Alt+ArrowRight', previous: 'Alt+ArrowLeft', repeat: 'Ctrl+Shift+R' }, suprSettings: { accentMode: 'violet', customAccent: '#a99bff', coverSize: 'medium', density: 'comfortable', motionEnabled: false }, winuiSettings: { accentMode: 'cover', customAccent: '#9c91ff', coverSize: 'medium', density: 'comfortable', motionEnabled: true, playerAnimationsEnabled: true, ambientEnabled: true, backgroundMode: 'fluent' }, designSettings: { playerSize: 'medium', toolbarSize: 'medium', sidebarMode: 'default', accentMode: 'orange', customAccent: '#ff795f', motionEnabled: true }, swagSettings: { accentMode: 'violet', customAccent: '#b94cff', coverSize: 'medium', motionEnabled: true }, winSettings: { accentMode: 'cover', customAccent: '#51d5f4', coverSize: 'medium', density: 'comfortable', motionEnabled: true, ambientEnabled: true }, dynamicBackgroundEnabled: false, albumDetail: null, artistDetail: null, playlistDetailId: null, recommendationPage: 0, libraryFolderName: '', startupAnimationEnabled: true, bpmFlowMode: 'custom', bpmFlowApplied: false, bpmSessionProfile: 'balanced', performanceProfile: 'custom', onboardingComplete: false, googleAccount: null, crossfadeEnabled: true, crossfadeSeconds: 5, gaplessEnabled: true, replayGainEnabled: false, finalLimiterEnabled: true, fadeInEnabled: true, fadeInSeconds: 0.8, fadeOutEnabled: true, fadeOutSeconds: 0.8,
    pickerSongId: null, editingPlaylistId: null, onlineFavorites: [], jamendoClientId: '', onlineResults: [], onlineCurrentIndex: -1, onlineCurrentTrack: null, onlineLoading: false
  };
  let db = null, saveTimer = null, toastTimer = null, searchTimer = null, libraryTransitionTimer = null, libraryTransitionToken = 0, queueAnimationTimer = null, queueAnimationToken = 0, audioContext = null, sourceNode = null, secondarySource = null, masterGain = null, limiterNode = null, audioGraphReady = false, lastCountedPlayId = null, eqFilters = [], bassFilter = null, subsonicFilter = null, balanceNode = null, loudnessLowFilter = null, loudnessHighFilter = null, widthSplitter = null, widthMerger = null, widthGains = null, analyserNode = null, eqAnimationFrame = 0, eqLastDrawAt = 0, eqComparisonSnapshot = null, eqComparisonActive = 'A', eqOriginalSnapshot = null, eqOriginalBypass = false, primaryDeckGain = null, secondaryDeckGain = null, secondaryAudio = null, activeDeck = 'primary', transitionTimer = null, transitionToken = 0, crossfadeStartedForId = null, currentLoadToken = 0, preloadLoadToken = 0, pendingPreloadId = null, virtualLibrarySongs = null, virtualLibraryRowHeight = 58, virtualQueueRowHeight = 56, virtualRenderFrame = 0;
  // 1.9.89: bandera de transición en curso (evita invalidar el deck entrante y ended duplicados).
  let transitionInFlight = false;
  // 1.9.89: estado del modo inmersivo de ẞetaPremium.
  let immersiveActive = false, immersiveHideTimer = 0, immersiveReturnFocus = null, immersiveSeeking = false, immersiveLyricsOpen = false, immersivePlaylistOpen = false, immersiveLibraryOpen = false, immersivePointerTop = false, immersivePointerBottom = false, immersivePointerLibrary = false, immersiveLyricsTrackKey = '', immersiveLyricsCloseTimer = 0;
  let songByIdMap = new Map();
  const coverCache = new Map();
  let swagCoverAccentToken = 0, winCoverAccentToken = 0, winUiCoverAccentToken = 0;
  let lastListenPosition = null, lastListenWriteAt = 0, lastResumePersistBucket = -1, lyricsRequestToken = 0;
  let bpmAnalysisToken = 0, bpmAnalysisInProgress = false, bpmAnalysisContext = null;
  let desktopStatePublishAt = 0, desktopCoverSongKey = '', desktopCoverDataUrl = '', desktopCoverLoadingKey = '', desktopCoverToken = 0, desktopQueueCacheSignature = '', desktopQueueCacheReady = false, desktopQueueCacheDirty = true;

  document.addEventListener('DOMContentLoaded', init);
  const interfaceNodeOrigins = new Map();
  function repositionInterfaceNodes(mode) {
    const shell = document.querySelector('.app-shell');
    const targets = {
      '.brand-block': mode === 'modern' ? shell : null,
      '.search-box': null,
      '.header-actions': null,
      '.view-tabs': mode === 'modern' ? shell : (mode === 'win' || mode === 'winui') ? document.getElementById('winNavSlot') : mode === 'premium' ? document.getElementById('premiumNavSlot') : null,
      '.now-playing': (mode === 'win' || mode === 'winui') ? document.getElementById('winTrackStage') : mode === 'premium' ? document.getElementById('premiumAlbumStage') : null,
      '.library-panel': (mode === 'win' || mode === 'winui') ? document.getElementById('winLibraryDeck') : mode === 'premium' ? document.getElementById('premiumLibraryDeck') : null,
      '.player-card': (mode === 'win' || mode === 'winui') ? document.getElementById('winPlayerDock') : null,
      '.queue-panel': (mode === 'win' || mode === 'winui') ? document.getElementById('winQueueRail') : mode === 'premium' ? document.getElementById('premiumQueueRail') : null,
      '.winui-player-identity': mode === 'premium' ? document.getElementById('premiumTrackSummary') : null,
      '.timeline-row': mode === 'premium' ? document.getElementById('premiumTimelineSlot') : null,
      '.transport': mode === 'premium' ? document.getElementById('premiumTransportSlot') : null,
      '.volume-row': mode === 'premium' ? document.getElementById('premiumVolumeSlot') : null,
      '#togglePlaylist': mode === 'premium' ? document.getElementById('premiumQueueToggleSlot') : null,
      '#nowFavoriteBtn': mode === 'premium' ? document.getElementById('premiumExtraActions') : null,
      '#nowAddPlaylistBtn': mode === 'premium' ? document.getElementById('premiumExtraActions') : null,
      '#nowLyricsBtn': mode === 'premium' ? document.getElementById('premiumExtraActions') : null,
      '#nowSongActionsBtn': mode === 'premium' ? document.getElementById('premiumExtraActions') : null
    };
    for (const [selector, target] of Object.entries(targets)) {
      const node = document.querySelector(selector);
      if (!node) continue;
      if (!interfaceNodeOrigins.has(selector)) interfaceNodeOrigins.set(selector, { parent: node.parentNode, nextSibling: node.nextSibling });
      const origin = interfaceNodeOrigins.get(selector);
      if (target && node.parentNode !== target) target.appendChild(node);
      else if (!target && origin?.parent && node.parentNode !== origin.parent) {
        if (origin.nextSibling?.parentNode === origin.parent) origin.parent.insertBefore(node, origin.nextSibling);
        else origin.parent.appendChild(node);
      }
    }
  }
  const DEFAULT_KEYBOARD_SHORTCUTS = Object.freeze({ immersive: 'F10', playPause: 'Space', shuffle: 'Ctrl+Shift+S', next: 'Alt+ArrowRight', previous: 'Alt+ArrowLeft', repeat: 'Ctrl+Shift+R' });
  function normalizeKeyboardShortcuts(value = state.keyboardShortcuts) {
    const source = value && typeof value === 'object' ? value : {};
    const normalized = {};
    for (const [action, fallback] of Object.entries(DEFAULT_KEYBOARD_SHORTCUTS)) {
      const candidate = String(source[action] || fallback).trim();
      normalized[action] = candidate.length <= 48 && candidate ? candidate : fallback;
    }
    // Duplicate assignments are repaired to defaults instead of making one action unreachable.
    const seen = new Set();
    for (const [action, fallback] of Object.entries(DEFAULT_KEYBOARD_SHORTCUTS)) {
      const combo = normalized[action].toLocaleLowerCase();
      if (seen.has(combo)) normalized[action] = fallback;
      seen.add(normalized[action].toLocaleLowerCase());
    }
    state.keyboardShortcuts = normalized;
    return normalized;
  }

  function normalizePremiumSettings(value = state.premiumSettings) {
    const raw = value && typeof value === 'object' ? value : {};
    const backgroundMode = ['white', 'cover-gradient', 'cover-tint'].includes(raw.backgroundMode) ? raw.backgroundMode : 'white';
    const rawIntensity = Number(raw.backgroundIntensity);
    const backgroundIntensity = Number.isFinite(rawIntensity) ? Math.max(0, Math.min(100, Math.round(rawIntensity))) : 55;
    state.premiumSettings = {
      mode: raw.mode === 'dark' ? 'dark' : 'light',
      showCoverGlow: raw.showCoverGlow !== false,
      backgroundMode,
      backgroundIntensity,
      searchAnimationEnabled: raw.searchAnimationEnabled !== false,
      showSongCovers: raw.showSongCovers === true,
      progressBarStyle: raw.progressBarStyle === 'premium' ? 'premium' : 'default',
      // 1.9.89: animación ambiental de la portada; independiente de showCoverGlow y desactivada por defecto.
      coverAuraEnabled: raw.coverAuraEnabled === true,
      immersiveCoverEdgeEnabled: raw.immersiveCoverEdgeEnabled === true
    };
    // 1.9.89: BarSamsung es la tercera opción; cualquier valor desconocido sigue cayendo en BarDefault.
    if (raw.progressBarStyle === 'samsung') state.premiumSettings.progressBarStyle = 'samsung';
    state.premiumPreferencesVersion = 1;
    return state.premiumSettings;
  }

  function applyPremiumSettings() {
    const settings = normalizePremiumSettings();
    const premiumActive = state.interfaceMode === 'premium';
    const dark = settings.mode === 'dark';
    document.body.classList.toggle('premium-dark', premiumActive && dark);
    document.body.classList.toggle('premium-cover-gradient', premiumActive && !dark && settings.backgroundMode === 'cover-gradient');
    document.body.classList.toggle('premium-cover-tint', premiumActive && !dark && settings.backgroundMode === 'cover-tint');
    document.body.classList.toggle('premium-library-covers', premiumActive && settings.showSongCovers);
    document.body.classList.toggle('premium-search-animation-disabled', premiumActive && !settings.searchAnimationEnabled);
    document.body.classList.toggle('premium-bar-premium', premiumActive && settings.progressBarStyle === 'premium');
    document.body.classList.toggle('premium-bar-samsung', premiumActive && settings.progressBarStyle === 'samsung');
    const auraActive = premiumActive && settings.coverAuraEnabled;
    document.body.classList.toggle('premium-cover-aura', auraActive);
    syncCoverAura(auraActive);
    const immersiveLayer = document.getElementById('immersiveLayer');
    if (immersiveLayer) immersiveLayer.classList.toggle('immersive-edge-enabled', premiumActive && settings.immersiveCoverEdgeEnabled);
    const intensity = settings.backgroundIntensity / 100;
    document.body.style.setProperty('--premium-gradient-primary', `${(intensity * 35).toFixed(1)}%`);
    document.body.style.setProperty('--premium-gradient-primary-fade', `${(intensity * 16).toFixed(1)}%`);
    document.body.style.setProperty('--premium-gradient-secondary', `${(intensity * 27).toFixed(1)}%`);
    if (premiumActive) document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
    const glow = document.getElementById('premiumDynamicGlow');
    if (glow) glow.hidden = !premiumActive || dark || !settings.showCoverGlow;
    const glowToggle = document.getElementById('premiumCoverGlowToggle');
    if (glowToggle) glowToggle.disabled = dark;
    if (premiumActive) applyPremiumCoverTint();
  }

  function syncPremiumSettingsUI() {
    const settings = normalizePremiumSettings();
    const mode = document.getElementById('premiumModeSelect');
    const background = document.getElementById('premiumBackgroundModeSelect');
    const glow = document.getElementById('premiumCoverGlowToggle');
    const glowRow = document.getElementById('premiumCoverGlowRow');
    const intensityRow = document.getElementById('premiumBackgroundIntensityRow');
    const intensity = document.getElementById('premiumBackgroundIntensityRange');
    const intensityValue = document.getElementById('premiumBackgroundIntensityValue');
    const searchAnimation = document.getElementById('premiumSearchAnimationToggle');
    const covers = document.getElementById('premiumSongCoversToggle');
    const progressBar = document.getElementById('premiumProgressBarStyleSelect');
    const coverAura = document.getElementById('premiumCoverAuraToggle');
    const immersiveEdge = document.getElementById('premiumImmersiveEdgeToggle');
    if (coverAura) coverAura.checked = settings.coverAuraEnabled;
    if (immersiveEdge) immersiveEdge.checked = settings.immersiveCoverEdgeEnabled;
    if (mode) mode.value = settings.mode;
    if (background) background.value = settings.backgroundMode;
    if (glow) glow.checked = settings.showCoverGlow;
    if (glowRow) glowRow.hidden = settings.mode === 'dark';
    if (intensity) intensity.value = String(settings.backgroundIntensity);
    if (intensityValue) intensityValue.textContent = `${settings.backgroundIntensity}%`;
    if (intensityRow) intensityRow.hidden = settings.mode === 'dark' || settings.backgroundMode === 'white';
    if (searchAnimation) searchAnimation.checked = settings.searchAnimationEnabled;
    if (covers) covers.checked = settings.showSongCovers;
    if (progressBar) progressBar.value = settings.progressBarStyle;
    applyPremiumSettings();
  }

  function syncWidgetPresentationAvailability() {
    const premiumActive = state.interfaceMode === 'premium';
    const presentation = document.getElementById('premiumWidgetPresentationSelect');
    const presentationRow = document.getElementById('widgetPresentationSetting');
    if (presentation) presentation.disabled = !premiumActive;
    if (presentationRow) {
      presentationRow.classList.toggle('setting-unavailable', !premiumActive);
      presentationRow.setAttribute('aria-disabled', String(!premiumActive));
    }

    const widgetIsPremium = presentation?.value === 'premium';
    const darkTheme = document.getElementById('widgetPremiumThemeSelect')?.value === 'dark';
    const backgroundSelect = document.getElementById('widgetPremiumDarkBackgroundModeSelect');
    const backgroundRow = document.getElementById('widgetPremiumDarkBackgroundSetting');
    const backgroundAvailable = premiumActive && widgetIsPremium && darkTheme;
    if (backgroundSelect) backgroundSelect.disabled = !backgroundAvailable;
    if (backgroundRow) {
      backgroundRow.classList.toggle('setting-unavailable', !backgroundAvailable);
      backgroundRow.setAttribute('aria-disabled', String(!backgroundAvailable));
    }
  }

  function bindPremiumSettings() {
    document.getElementById('openPremiumSettingsBtn')?.addEventListener('click', openPremiumSettings);
    document.getElementById('closePremiumSettingsBtn')?.addEventListener('click', closePremiumSettings);
    document.getElementById('donePremiumSettingsBtn')?.addEventListener('click', closePremiumSettings);
    document.getElementById('premiumSettingsOverlay')?.addEventListener('click', event => {
      if (event.target === document.getElementById('premiumSettingsOverlay')) closePremiumSettings();
    });
    document.getElementById('resetPremiumSettingsBtn')?.addEventListener('click', () => {
      state.premiumSettings = { mode: 'light', showCoverGlow: true, backgroundMode: 'white', backgroundIntensity: 55, searchAnimationEnabled: true, showSongCovers: false, progressBarStyle: 'default', coverAuraEnabled: false, immersiveCoverEdgeEnabled: false };
      applyPremiumSettings(); syncPremiumSettingsUI(); renderLibrary(); applyPremiumCoverTint(); persistState();
      showToast('Ajustes de ẞetaPremium restablecidos.');
    });
    document.getElementById('premiumModeSelect')?.addEventListener('change', event => {
      state.premiumSettings = normalizePremiumSettings();
      state.premiumSettings.mode = event.target.value === 'dark' ? 'dark' : 'light';
      applyPremiumSettings(); syncPremiumSettingsUI(); persistState();
    });
    document.getElementById('premiumBackgroundModeSelect')?.addEventListener('change', event => {
      state.premiumSettings = normalizePremiumSettings();
      state.premiumSettings.backgroundMode = ['white', 'cover-gradient', 'cover-tint'].includes(event.target.value) ? event.target.value : 'white';
      applyPremiumSettings(); syncPremiumSettingsUI(); persistState();
    });
    document.getElementById('premiumBackgroundIntensityRange')?.addEventListener('input', event => {
      const settings = normalizePremiumSettings();
      settings.backgroundIntensity = Math.max(0, Math.min(100, Number(event.target.value) || 0));
      const output = document.getElementById('premiumBackgroundIntensityValue');
      if (output) output.textContent = `${settings.backgroundIntensity}%`;
      applyPremiumSettings(); applyPremiumCoverTint(); persistState();
    });
    document.getElementById('premiumCoverGlowToggle')?.addEventListener('change', event => {
      state.premiumSettings = normalizePremiumSettings();
      state.premiumSettings.showCoverGlow = Boolean(event.target.checked);
      applyPremiumSettings(); syncPremiumSettingsUI(); persistState();
    });
    document.getElementById('premiumSearchAnimationToggle')?.addEventListener('change', event => {
      state.premiumSettings = normalizePremiumSettings();
      state.premiumSettings.searchAnimationEnabled = Boolean(event.target.checked);
      applyPremiumSettings(); persistState();
    });
    document.getElementById('premiumSongCoversToggle')?.addEventListener('change', event => {
      state.premiumSettings = normalizePremiumSettings();
      state.premiumSettings.showSongCovers = Boolean(event.target.checked);
      applyPremiumSettings(); renderLibrary(); persistState();
    });
    document.getElementById('premiumCoverAuraToggle')?.addEventListener('change', event => {
      state.premiumSettings = normalizePremiumSettings();
      state.premiumSettings.coverAuraEnabled = Boolean(event.target.checked);
      applyPremiumSettings(); persistState();
    });
    document.getElementById('premiumImmersiveEdgeToggle')?.addEventListener('change', event => {
      state.premiumSettings = normalizePremiumSettings();
      state.premiumSettings.immersiveCoverEdgeEnabled = Boolean(event.target.checked);
      applyPremiumSettings(); persistState();
    });
    document.getElementById('premiumProgressBarStyleSelect')?.addEventListener('change', event => {
      state.premiumSettings = normalizePremiumSettings();
      state.premiumSettings.progressBarStyle = event.target.value === 'premium' ? 'premium' : 'default';
      if (event.target.value === 'samsung') state.premiumSettings.progressBarStyle = 'samsung';
      applyPremiumSettings();
      updateSeekFill(Number(els.seekBar?.value) || 0);
      persistState();
    });
  }

  function openPremiumSettings() {
    if (state.interfaceMode !== 'premium') { showToast('Selecciona ẞetaPremium para personalizar este tema.'); return; }
    syncPremiumSettingsUI();
    const overlay = document.getElementById('premiumSettingsOverlay');
    if (overlay) { overlay.classList.add('open'); overlay.setAttribute('aria-hidden', 'false'); }
  }

  function closePremiumSettings() {
    const overlay = document.getElementById('premiumSettingsOverlay');
    if (overlay) { overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true'); }
  }

  function preparePremiumHome(forceDefaultView = false) {
    // The home view is the complete song library. Album detail is an explicit navigation choice.
    if (forceDefaultView) {
      state.view = 'songs';
      state.albumDetail = null;
      state.artistDetail = null;
      state.playlistDetailId = null;
      state.query = '';
      if (els.librarySearch) els.librarySearch.value = '';
    }
    syncViewTabs();
  }

  function applyInterfaceMode() {
    state.interfaceMode = ['modern', 'swag', 'win', 'winui', 'premium'].includes(state.interfaceMode) ? state.interfaceMode : 'classic';
    const useModernLayout = state.interfaceMode === 'modern';
    document.body.classList.toggle('interface-modern', state.interfaceMode === 'modern');
    document.body.classList.toggle('interface-swag', state.interfaceMode === 'swag');
    document.body.classList.toggle('interface-win', state.interfaceMode === 'win');
    document.body.classList.toggle('interface-winui', state.interfaceMode === 'winui');
    document.body.classList.toggle('interface-premium', state.interfaceMode === 'premium');
    // Persist the active-theme context separately from the user's Premium widget choice.
    // Main switches back to widget.html as soon as another theme becomes active.
    if (window.betaDesktop?.setPreferences) {
      window.betaDesktop.setPreferences({ premiumThemeActive: state.interfaceMode === 'premium' }).catch(error => console.debug('No se pudo sincronizar el tema activo con el widget:', error));
    }
    document.documentElement.style.colorScheme = state.interfaceMode === 'premium' ? (state.premiumSettings?.mode === 'dark' ? 'dark' : 'light') : 'dark';
    document.body.classList.toggle('premium-queue-open', state.interfaceMode === 'premium' && Boolean(state.premiumQueueOpen));
    document.body.classList.remove('interface-supr');
    repositionInterfaceNodes(state.interfaceMode);
    syncWinUiPlayerSummary();
    const selector = document.getElementById('interfaceModeSelect');
    if (selector && selector.value !== state.interfaceMode) selector.value = state.interfaceMode;
    const designEntry = document.getElementById('designSettingsEntry');
    if (designEntry) designEntry.hidden = state.interfaceMode !== 'modern';
    const swagEntry = document.getElementById('swagSettingsEntry');
    if (swagEntry) swagEntry.hidden = state.interfaceMode !== 'swag';
    const winEntry = document.getElementById('winSettingsEntry');
    if (winEntry) winEntry.hidden = state.interfaceMode !== 'win';
    const winUiEntry = document.getElementById('winuiSettingsEntry');
    if (winUiEntry) winUiEntry.hidden = state.interfaceMode !== 'winui';
    const premiumEntry = document.getElementById('premiumSettingsEntry');
    if (premiumEntry) premiumEntry.hidden = state.interfaceMode !== 'premium';
    syncWidgetPresentationAvailability();
    if (state.interfaceMode !== 'premium') {
      document.body.classList.remove('premium-dark', 'premium-cover-gradient', 'premium-cover-tint', 'premium-library-covers', 'premium-queue-open', 'premium-bar-premium');
      const premiumGlow = document.getElementById('premiumDynamicGlow');
      if (premiumGlow) premiumGlow.hidden = true;
    }
    if (state.interfaceMode !== 'swag') {
      const overlay = document.getElementById('swagSettingsOverlay');
      if (overlay) { overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true'); }
    }
    if (state.interfaceMode !== 'win') closeWinSettings();
    if (state.interfaceMode !== 'winui') closeWinUiSettings();
    if (state.interfaceMode !== 'premium') closePremiumSettings();
    syncImmersiveAvailability();
    closeSuprSettings();
    applyDesignSettings();
    applySwagSettings();
    applyWinSettings();
    applyWinUiSettings();
    if (state.interfaceMode === 'premium') applyPremiumSettings();
    document.body.classList.toggle('win-queue-hidden', state.interfaceMode === 'win' && !state.playlistOpen);
    document.body.classList.toggle('winui-queue-hidden', state.interfaceMode === 'winui' && !state.playlistOpen);
    document.body.classList.toggle('premium-queue-open', state.interfaceMode === 'premium' && Boolean(state.premiumQueueOpen));
    document.body.classList.remove('supr-queue-hidden');
    if (state.interfaceMode === 'swag' && state.swagSettings?.accentMode === 'cover') applySwagCoverAccentIfNeeded();
    if (state.interfaceMode === 'win' && state.winSettings?.accentMode === 'cover') applyWinCoverAccentIfNeeded();
    if (state.interfaceMode === 'winui' && winUiNeedsCoverPalette()) applyWinUiCoverAccentIfNeeded();
  }

  async function init() {
    // Install the widget bridge first so an already-visible floating widget never races
    // the main window's command listener during startup.
    setupSettingsCategories(); setupDesktopExperienceBridge(); initializePremiumWaveform(); initializeSamsungBar(); bindEvents(); bindImmersiveMode(); setupMediaSession(); createSecondaryDeck();
    setInterval(() => publishDesktopPlayerState(false), 850);
    els.coverArt.addEventListener('load', () => { applyCoverAccentIfNeeded(); applyPremiumCoverTint(); syncImmersiveTrack(); }); setVolume(state.volume); applyTheme(state.theme||'violet'); document.body.classList.toggle('compact-mode',Boolean(state.compactMode)); document.body.classList.toggle('mini-player-mode',Boolean(state.miniPlayer)); updatePanelVisibility(false); applyUiEffects();
    try {
      db = await openDatabase(); await restoreState(); applyInterfaceMode(); syncSwagSettingsUI(); syncWinSettingsUI(); syncWinUiSettingsUI(); syncSuprSettingsUI(); const interfaceModeControl=document.getElementById('interfaceModeSelect'); if(interfaceModeControl) interfaceModeControl.addEventListener('change',()=>{const nextMode=['modern','swag','win','winui','premium'].includes(interfaceModeControl.value)?interfaceModeControl.value:'classic';if(nextMode==='premium'&&state.interfaceMode!=='premium')preparePremiumHome(true);if(nextMode!=='premium')state.premiumQueueOpen=false;state.interfaceMode=nextMode;applyInterfaceMode();renderAll();updatePanelVisibility(false);applyPremiumCoverTint();persistState();}); await loadData(); if(state.interfaceMode==='premium'){preparePremiumHome(false);syncPremiumSettingsUI();applyPremiumSettings();applyPremiumCoverTint();updatePremiumAlbumHeader();persistState();} publishDesktopPlayerState(true); const libraryModeControl=document.getElementById('libraryViewMode'); if(libraryModeControl) libraryModeControl.value=state.libraryViewMode||'list'; renderAll(); syncViewTabs(); syncLibraryFolderUI(); updatePanelVisibility(false); document.body.classList.toggle('compact-mode',Boolean(state.compactMode)); document.body.classList.toggle('mini-player-mode',Boolean(state.miniPlayer)); applyPerformanceMode(); applyUiEffects(); syncPlaybackSettingsUI(); setVolume(state.volume); updateOnlineStatus(); document.documentElement.classList.toggle('startup-animation-off', !state.startupAnimationEnabled); try { localStorage.setItem('auro-startup-animation-enabled', String(state.startupAnimationEnabled)); } catch {} finishStartupIntro(); syncGoogleAccountUI(); queueWelcomeExperience(); els.storageStatus.textContent = 'IndexedDB listo';
    } catch (error) { console.error(error); els.storageStatus.textContent = 'Almacenamiento no disponible'; showToast('No se pudo inicializar la biblioteca.'); finishStartupIntro(); syncGoogleAccountUI(); queueWelcomeExperience(); }
  }

  function bindEvents() {
    els.libraryBody.addEventListener('scroll', handleVirtualLibraryScroll, { passive: true });
    els.queueList.addEventListener('scroll', handleVirtualQueueScroll, { passive: true });
    bindQueueReordering();
    setupSongDropToPlayer();
    els.addMusicBtn?.addEventListener('click', () => els.filePicker.click());
    document.getElementById('addMusicFromSettingsBtn')?.addEventListener('click', () => els.filePicker?.click());
    document.getElementById('addFolderFromSettingsBtn')?.addEventListener('click', () => els.folderPicker?.click());
    els.filePicker.addEventListener('change', async (event) => { if (event.target.files?.length) { try { await importFiles([...event.target.files]); } catch(error) { console.error(error); showToast(`Error al importar: ${error.message||error}`); } } event.target.value = ''; });
    els.chooseLibraryFolderBtn?.addEventListener('click', () => els.folderPicker?.click());
    els.folderPicker?.addEventListener('change', async event => {
      const files = [...(event.target.files || [])];
      event.target.value = '';
      if (!files.length) return;
      const relative = files.find(file => file.webkitRelativePath)?.webkitRelativePath || '';
      const folderName = relative.split('/')[0] || 'Carpeta seleccionada';
      state.libraryFolderName = folderName;
      syncLibraryFolderUI();
      persistState();
      try { await importFiles(files, { folderName }); }
      catch (error) { console.error(error); showToast(`Error al leer la carpeta: ${error.message || error}`); }
    });
    document.addEventListener('click', handleEnhancedAction);
    document.body.addEventListener('dragover', (event) => {
      if (!event.dataTransfer?.types?.includes('Files')) return;
      event.preventDefault(); event.dataTransfer.dropEffect = 'copy';
      const panel = event.target.closest?.('#playlistPanel');
      const libraryPanel = event.target.closest?.('#libraryBody, .library-panel');
      document.getElementById('playlistPanel')?.classList.toggle('file-drop-target', Boolean(panel));
      document.getElementById('libraryBody')?.classList.toggle('file-drop-target', Boolean(libraryPanel));
      document.querySelectorAll('#queueList .file-drop-before, #libraryBody .file-drop-before').forEach(row => row.classList.remove('file-drop-before'));
      const queueRow = panel ? event.target.closest?.('#queueList [data-id]') : null;
      const libraryRow = libraryPanel ? event.target.closest?.('#libraryBody .track-row[data-id]') : null;
      if (queueRow) queueRow.classList.add('file-drop-before');
      if (libraryRow) libraryRow.classList.add('file-drop-before');
    });
    const clearQueueFileDropMarks = () => {
      document.getElementById('playlistPanel')?.classList.remove('file-drop-target');
      document.getElementById('libraryBody')?.classList.remove('file-drop-target');
      document.querySelectorAll('#queueList .file-drop-before, #libraryBody .file-drop-before').forEach(row => row.classList.remove('file-drop-before'));
    };
    document.body.addEventListener('dragleave', (event) => { if (!event.relatedTarget) clearQueueFileDropMarks(); });
    document.body.addEventListener('drop', async (event) => {
      if (!event.dataTransfer?.files?.length) return;
      event.preventDefault();
      const droppedFiles = [...event.dataTransfer.files];
      const overQueue = Boolean(event.target.closest?.('#playlistPanel'));
      const overLibrary = Boolean(event.target.closest?.('#libraryBody, .library-panel'));
      const queueBeforeId = overQueue ? String(event.target.closest?.('#queueList [data-id]')?.dataset.id || '') : '';
      const libraryBeforeId = overLibrary ? String(event.target.closest?.('#libraryBody .track-row[data-id]')?.dataset.id || '') : '';
      clearQueueFileDropMarks();
      const audioFiles = droppedFiles.filter(isDroppableAudioFile);
      if (!audioFiles.length) {
        showToast('No se encontraron archivos de audio compatibles.');
        return;
      }
      if (overLibrary) {
        showQueueDropChoice({
          x: event.clientX, y: event.clientY, count: audioFiles.length,
          title: audioFiles.length === 1 ? 'Añadir 1 canción a la biblioteca' : `Añadir ${audioFiles.length} canciones a la biblioteca`,
          hereLabel: 'Añadir aquí', endLabel: 'Añadir al final',
          onChoose: mode => addExternalFilesToLibrary(audioFiles, mode, libraryBeforeId)
        });
        return;
      }
      if (overQueue) {
        showQueueDropChoice({ x: event.clientX, y: event.clientY, count: audioFiles.length, endLabel: 'Añadir debajo', onChoose: mode => addExternalFilesToQueue(audioFiles, mode, queueBeforeId) });
        return;
      }
      await importFiles(audioFiles);
    });
    els.librarySearch.addEventListener('input', (event) => { clearTimeout(searchTimer); searchTimer = setTimeout(() => { state.query = normalizeText(event.target.value); if(state.view === 'online') searchOnline(state.query); else renderLibrary(); }, 180); });
    document.querySelectorAll('.tab-btn').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.view)));
    els.playBtn.addEventListener('click', togglePlay); els.prevBtn.addEventListener('click', playPrevious); els.nextBtn.addEventListener('click', () => playNext(true)); els.shuffleBtn.addEventListener('click', toggleShuffle); els.repeatBtn.addEventListener('click', cycleRepeat);
    els.clearLibraryBtn.addEventListener('click', clearLibrary); els.nowFavoriteBtn.addEventListener('click', () => state.currentId && toggleFavorite(state.currentId)); els.nowAddPlaylistBtn?.addEventListener('click', addCurrentSongToPlaylist); els.nowLyricsBtn?.addEventListener('click', () => openLyrics(false)); els.closeLyricsBtn?.addEventListener('click', closeLyrics); els.lyricsRetryBtn?.addEventListener('click', () => openLyrics(true)); els.lyricsOverlay?.addEventListener('click', event => { if (event.target === els.lyricsOverlay) closeLyrics(); }); els.nowSongActionsBtn?.addEventListener('click', () => { if (state.onlineCurrentTrack) { showToast('Las acciones de edición están disponibles para canciones locales.'); return; } if (state.currentId) showSongActions(state.currentId, els.nowSongActionsBtn); });
    els.queueCurrentBtn?.addEventListener('click', () => state.currentId && addToQueue(state.currentId)); els.playlistCurrentBtn?.addEventListener('click', () => state.currentId && openPlaylistPicker(state.currentId));
    els.clearQueueBtn?.addEventListener('click', clearQueue); els.saveQueueBtn?.addEventListener('click', saveQueueAsPlaylist); els.newPlaylistBtn?.addEventListener('click', () => openPlaylistModal());
    els.settingsBtn.addEventListener('click', () => openSettings()); els.closeSettingsBtn.addEventListener('click', closeSettings); els.settingsOverlay.addEventListener('click', (e) => { if (e.target === els.settingsOverlay) closeSettings(); });
    bindDesignSettings();
    bindSwagSettings();
    bindWinSettings();
    bindWinUiSettings();
    bindPremiumSettings();
    bindKeyboardShortcutSettings();
    bindSuprSettings();
    els.googleAccountBtn?.addEventListener('click', handleGoogleAccountButton);
    document.getElementById('statsBtn').addEventListener('click', openStatsModal);
    document.getElementById('miniBtn').addEventListener('click', toggleMiniPlayer);
    bindPlaybackSettings();
    const libraryViewMode = document.getElementById('libraryViewMode'); if (libraryViewMode) { libraryViewMode.value = state.libraryViewMode || 'list'; libraryViewMode.addEventListener('change', () => { state.libraryViewMode = libraryViewMode.value === 'grid' ? 'grid' : 'list'; renderLibrary(); persistState(); }); }
    document.getElementById('removeDuplicatesBtn')?.addEventListener('click', removeDuplicateSongs);
    els.seekBar.addEventListener('input', () => { const value=Number(els.seekBar.value); updateSeekFill(value); if (Number.isFinite(els.audio.duration)) els.audio.currentTime = value / 100 * els.audio.duration; });
    els.volumeBar.addEventListener('input', () => { setVolume(Number(els.volumeBar.value)); persistState(); });
    const primaryDeckEl = els.audio;
    primaryDeckEl.addEventListener('loadedmetadata', () => { if (els.audio === primaryDeckEl) onMetadataLoaded(); }); primaryDeckEl.addEventListener('timeupdate', () => { if (els.audio === primaryDeckEl) onTimeUpdate(); });
    els.audio.addEventListener('play', () => { setPlayButtonState(true); resumeAudioContextIfNeeded(); }); els.audio.addEventListener('pause', () => { if(els.audio===document.getElementById('audio')) setPlayButtonState(false); resumeAudioContextIfNeeded(); });
    primaryDeckEl.addEventListener('ended', () => { if (els.audio === primaryDeckEl && !transitionTimer && !transitionInFlight) handleEnded(); }); primaryDeckEl.addEventListener('error', () => { if (els.audio === primaryDeckEl) showToast('Este archivo no se puede reproducir.'); });
    els.toggleEq.addEventListener('click', () => openEqualizer()); document.getElementById('openEqFromSettingsBtn')?.addEventListener('click', () => { closeSettings(); openEqualizer(); }); els.togglePlaylist.addEventListener('click', () => { if(state.interfaceMode==='premium'){state.premiumQueueOpen=!state.premiumQueueOpen;updatePanelVisibility();if(state.premiumQueueOpen){renderQueue();requestAnimationFrame(()=>{revealCurrentQueueItem();setTimeout(revealCurrentQueueItem,180);});}persistState();return;}state.playlistOpen = !state.playlistOpen; updatePanelVisibility(); if (state.playlistOpen) { requestAnimationFrame(() => { revealCurrentQueueItem(); setTimeout(revealCurrentQueueItem, 180); }); } persistState(); });
    document.getElementById('betaBpmBtn')?.addEventListener('click', openBetaBpm);
    document.getElementById('closeBetaBpmBtn')?.addEventListener('click', closeBetaBpm);
    document.getElementById('betaBpmOverlay')?.addEventListener('click', e => { if (e.target.id === 'betaBpmOverlay') closeBetaBpm(); });
    document.getElementById('bpmModeSelect')?.addEventListener('change', e => { state.bpmFlowMode = ['smart','energy','custom'].includes(e.target.value) ? e.target.value : 'custom'; persistState(); updateBpmUi(); });
    document.getElementById('bpmSessionSelect')?.addEventListener('change', e => { state.bpmSessionProfile = ['chill','balanced','energy','custom'].includes(e.target.value) ? e.target.value : 'balanced'; persistState(); });
    document.getElementById('bpmAnalyzeCurrentBtn')?.addEventListener('click', analyzeCurrentBpm);
    document.getElementById('bpmAnalyzeLibraryBtn')?.addEventListener('click', () => analyzeLibraryBpm(false));
    document.getElementById('bpmStopBtn')?.addEventListener('click', stopBpmAnalysis);
    document.getElementById('bpmApplyFlowBtn')?.addEventListener('click', applyBpmFlow);

    els.confirmPlaylistBtn.addEventListener('click', confirmPlaylist); els.cancelPlaylistBtn.addEventListener('click', closePlaylistModal); els.closePlaylistModal.addEventListener('click', closePlaylistModal);
    els.playlistModal.addEventListener('click', (e) => { if (e.target === els.playlistModal) closePlaylistModal(); }); els.closePickerModal.addEventListener('click', closePlaylistPicker); els.playlistPickerModal.addEventListener('click', (e) => { if (e.target === els.playlistPickerModal) closePlaylistPicker(); });
    els.createFromPickerBtn.addEventListener('click', () => { const songId = state.pickerSongId; closePlaylistPicker(); openPlaylistModal(null, songId); });
    els.onlineConnectBtn?.addEventListener('click', openOnlineSettings); els.settingsOnlineBtn?.addEventListener('click', openOnlineSettings); els.closeOnlineSettingsBtn?.addEventListener('click', closeOnlineSettings); els.cancelOnlineBtn?.addEventListener('click', closeOnlineSettings); els.onlineSettingsOverlay?.addEventListener('click', (e) => { if(e.target===els.onlineSettingsOverlay) closeOnlineSettings(); }); els.saveOnlineBtn?.addEventListener('click', saveOnlineSettings); els.disconnectOnlineBtn?.addEventListener('click', disconnectOnline); els.jamendoClientIdInput?.addEventListener('keydown', e=>{ if(e.key==='Enter') saveOnlineSettings(); });
    document.addEventListener('visibilitychange', resumeAudioContextIfNeeded);
    document.addEventListener('keydown', (event) => {
      if (handleConfiguredKeyboardShortcut(event)) return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !['INPUT','TEXTAREA'].includes(document.activeElement?.tagName)) { event.preventDefault(); els.librarySearch.focus(); els.librarySearch.select(); }
      if (event.key === 'Escape') { closeSettings(); closeBetaBpm(); closeDesignSettings(); closeSwagSettings(); closeWinSettings(); closeWinUiSettings(); closeSuprSettings(); closePlaylistModal(); closePlaylistPicker(); closeLyrics(); closePremiumSettings(); closeModalById('equalizerModal'); closeModalById('onlineSettingsOverlay'); document.querySelector('.song-actions-popover')?.remove(); }
    });
  }

  function syncViewTabs() {
    document.querySelectorAll('.tab-btn').forEach(tab => tab.classList.toggle('active', tab.dataset.view === state.view));
  }
  function switchView(view) {
    if (!view || view === state.view) return;
    state.view = view;
    if (view !== 'albums') state.albumDetail = null;
    if (view !== 'artists') state.artistDetail = null;
    if (view !== 'playlists') state.playlistDetailId = null;
    syncViewTabs();
    if (view === 'playlists' || view === 'albums' || view === 'recommendations') { state.query = ''; els.librarySearch.value = ''; }
    else state.query = normalizeText(els.librarySearch.value || '');
    animateLibraryRender(() => {
      if (view === 'online') {
        els.librarySearch.placeholder = 'Buscar música online...';
        renderOnlineHome();
        if (state.jamendoClientId && !state.onlineResults.length) searchOnline(state.query || '');
      } else {
        els.librarySearch.placeholder = 'Buscar canción, artista, álbum o playlist...';
        renderLibrary();
      }
    });
    persistState();
  }

  function animateLibraryRender(render) {
    const body = els.libraryBody;
    const token = ++libraryTransitionToken;
    clearTimeout(libraryTransitionTimer);
    body.classList.remove('view-entering');
    body.classList.add('view-leaving');
    libraryTransitionTimer = setTimeout(() => {
      if (token !== libraryTransitionToken) return;
      render();
      body.classList.remove('view-leaving');
      body.classList.add('view-entering');
      libraryTransitionTimer = setTimeout(() => {
        if (token === libraryTransitionToken) body.classList.remove('view-entering');
      }, 420);
    }, 95);
  }

  function openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (event) => {
        const database = request.result;
        if (!database.objectStoreNames.contains(SONG_STORE)) database.createObjectStore(SONG_STORE, { keyPath: 'id' });
        if (!database.objectStoreNames.contains(SETTINGS_STORE)) database.createObjectStore(SETTINGS_STORE, { keyPath: 'key' });
        if (!database.objectStoreNames.contains(PLAYLIST_STORE)) database.createObjectStore(PLAYLIST_STORE, { keyPath: 'id' });
        if (!database.objectStoreNames.contains(HISTORY_STORE)) {
          const history = database.createObjectStore(HISTORY_STORE, { keyPath: 'id', autoIncrement: true });
          history.createIndex('songId', 'songId', { unique: false });
          history.createIndex('playedAt', 'playedAt', { unique: false });
        } else {
          const history = request.transaction.objectStore(HISTORY_STORE);
          if (!history.indexNames.contains('songId')) history.createIndex('songId', 'songId', { unique: false });
          if (!history.indexNames.contains('playedAt')) history.createIndex('playedAt', 'playedAt', { unique: false });
        }
        const songs = request.transaction.objectStore(SONG_STORE);
        const audio = database.objectStoreNames.contains(AUDIO_STORE)
          ? request.transaction.objectStore(AUDIO_STORE)
          : database.createObjectStore(AUDIO_STORE, { keyPath: 'id' });
        if (!songs.indexNames.contains('sourceKey')) songs.createIndex('sourceKey', 'sourceKey', { unique: false });
        // Version 4: keep the large audio Blob out of the metadata records. This cursor
        // migration is transactional, so existing music stays intact if the upgrade fails.
        if (event.oldVersion < 4) {
          const cursorRequest = songs.openCursor();
          cursorRequest.onsuccess = () => {
            const cursor = cursorRequest.result;
            if (!cursor) return;
            const record = cursor.value;
            if (record && record.blob instanceof Blob) {
              audio.put({ id: record.id, blob: record.blob });
              delete record.blob;
              cursor.update(record);
            }
            cursor.continue();
          };
        }
      };
      request.onsuccess = () => {
        const database = request.result;
        database.onversionchange = () => database.close();
        resolve(database);
      };
      request.onerror = () => reject(request.error || new Error('IndexedDB error'));
      request.onblocked = () => { console.warn('La actualización de la base de datos está bloqueada por otra ventana de ẞetaMusic.'); try { if (els.storageStatus) els.storageStatus.textContent = 'Cierra otras ventanas de ẞetaMusic para actualizar'; showToast('Cierra todas las ventanas de ẞetaMusic y vuelve a abrir esta versión.'); } catch {} };
    });
  }
  function tx(storeName, mode = 'readonly') { return db.transaction(storeName, mode).objectStore(storeName); }
  function idbRequest(request) { return new Promise((resolve, reject) => { request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error); }); }
  function transactionDone(transaction) {
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error('Error de IndexedDB'));
      transaction.onabort = () => reject(transaction.error || new Error('Transacción cancelada'));
    });
  }
  function readLegacyPlaylistArrays() {
    const result = [];
    for (const key of ['auro-playlists', 'aurora-player-playlists', 'auro.music.playlists']) {
      try {
        const value = JSON.parse(localStorage.getItem(key) || 'null');
        if (Array.isArray(value)) result.push(...value);
      } catch {}
    }
    return result;
  }
  function normalizePlaylistRecord(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const sourceIds = Array.isArray(raw.songIds) ? raw.songIds
      : Array.isArray(raw.songIDs) ? raw.songIDs
      : Array.isArray(raw.songs) ? raw.songs
      : Array.isArray(raw.tracks) ? raw.tracks
      : Array.isArray(raw.items) ? raw.items : [];
    const ids = sourceIds.map(item => {
      if (item && typeof item === 'object') return item.songId ?? item.trackId ?? item.track_id ?? item.id ?? item.songID ?? null;
      return item;
    }).filter(id => id !== null && id !== undefined && String(id).trim() !== '').map(String);
    const now = Date.now();
    return {
      id: String(raw.id ?? raw.uuid ?? raw.playlistId ?? raw.playlist_id ?? crypto.randomUUID()),
      name: String(raw.name ?? raw.title ?? raw.playlistName ?? raw.playlist_name ?? 'Playlist importada').trim() || 'Playlist importada',
      songIds: [...new Set(ids)],
      createdAt: Number(raw.createdAt ?? raw.created_at ?? raw.created ?? raw.timestamp) || now,
      updatedAt: Number(raw.updatedAt ?? raw.updated_at) || now
    };
  }
  async function savePlaylistRecords(records) {
    if (!db || !records.length) return;
    const transaction = db.transaction(PLAYLIST_STORE, 'readwrite');
    const store = transaction.objectStore(PLAYLIST_STORE);
    records.forEach(record => store.put(record));
    await transactionDone(transaction);
  }
  async function loadData() {
    state.library = await idbRequest(tx(SONG_STORE).getAll());
    // Defensive cleanup for older/incomplete migrations: never keep audio Blob objects in UI state.
    state.library.forEach(song => { if (song && song.blob instanceof Blob) delete song.blob; });
    rebuildSongLookup();
    const storedPlaylists = await idbRequest(tx(PLAYLIST_STORE).getAll());
    state.history = await idbRequest(tx(HISTORY_STORE).getAll());
    // Older builds used different property names for playlists. Normalize and migrate them
    // instead of silently dropping records that still exist in IndexedDB or old state.
    const candidates = [...storedPlaylists, ...(Array.isArray(state.playlists) ? state.playlists : []), ...readLegacyPlaylistArrays()];
    const byId = new Map();
    for (const candidate of candidates) {
      const playlist = normalizePlaylistRecord(candidate);
      if (!playlist) continue;
      const existing = byId.get(playlist.id);
      if (!existing || playlist.updatedAt >= existing.updatedAt) byId.set(playlist.id, playlist);
    }
    state.playlists = [...byId.values()].sort((a, b) => a.createdAt - b.createdAt);
    // Repair playlist entries that contain song metadata instead of the current IDs.
    let repaired = false;
    for (const playlist of state.playlists) {
      const legacySource = candidates.find(candidate => String(candidate?.id ?? candidate?.uuid ?? candidate?.playlistId ?? candidate?.playlist_id ?? '') === playlist.id && (Array.isArray(candidate?.songs) || Array.isArray(candidate?.tracks)))
        || candidates.find(candidate => String(candidate?.id ?? candidate?.uuid ?? candidate?.playlistId ?? candidate?.playlist_id ?? '') === playlist.id);
      const embeddedSongs = Array.isArray(legacySource?.songs) ? legacySource.songs : Array.isArray(legacySource?.tracks) ? legacySource.tracks : [];
      for (const item of embeddedSongs) {
        if (!item || typeof item !== 'object') continue;
        const legacyId = item.songId ?? item.trackId ?? item.track_id ?? item.id ?? item.songID;
        let match = legacyId !== undefined && legacyId !== null ? songById(String(legacyId)) : null;
        if (!match) match = state.library.find(song => (item.sourceKey && song.sourceKey === item.sourceKey) ||
          (normalizeText(item.title || item.name) === normalizeText(song.title) && normalizeText(item.artist || '') === normalizeText(song.artist) && normalizeText(item.album || '') === normalizeText(song.album)));
        if (match && !playlist.songIds.includes(match.id)) { playlist.songIds.push(match.id); repaired = true; }
      }
    }
    if (state.playlists.length && (storedPlaylists.length !== state.playlists.length || repaired || state.playlists.some(p => !storedPlaylists.some(old => old.id === p.id && Array.isArray(old.songIds) && old.name === p.name)))) {
      await savePlaylistRecords(state.playlists);
    }
    state.library.forEach(song => { song.title = cleanText(song.title) || String(song.name || 'Canción').replace(/\.[^.]+$/, ''); song.artist = cleanText(song.artist) || 'Artista desconocido'; song.album = cleanText(song.album) || 'Álbum desconocido'; song.genre = cleanText(song.genre) || 'Sin género'; song.listenSeconds = Math.max(0, Number(song.listenSeconds) || 0); song.lyrics = String(song.lyrics || ''); song.lyricsSource = String(song.lyricsSource || ''); song.externalPlainLyrics = String(song.externalPlainLyrics || ''); song.externalSyncedLyrics = String(song.externalSyncedLyrics || ''); if (!Number.isFinite(Number(song.trackNumber))) song.trackNumber = parseLeadingNumber(song.trackNumber || song.track); if (!Number.isFinite(Number(song.discNumber))) song.discNumber = parseLeadingNumber(song.discNumber || song.disc); });
    state.library.sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0));
    syncLibraryOrder();
    rebuildSongLookup();
    state.history.sort((a, b) => (b.playedAt || 0) - (a.playedAt || 0));
    const valid = new Set(state.library.map(song => song.id));
    state.queueIds = (Array.isArray(state.queueIds) ? state.queueIds : []).filter(id => valid.has(id));
    state.playNextIds = (Array.isArray(state.playNextIds) ? state.playNextIds : []).filter(id => valid.has(id) && state.queueIds.includes(id));
    if (!state.queueIds.length) state.queueIds = state.shuffle ? smartShuffledIds([...valid]) : [...valid];
    dedupeQueueIds();
    if (state.currentId && valid.has(state.currentId)) state.queueIndex = state.queueIds.indexOf(state.currentId);
    else { state.currentId = state.queueIds[0] || null; state.queueIndex = state.currentId ? state.queueIds.indexOf(state.currentId) : -1; state.restoredTime = 0; }
    if (state.currentId) await setCurrentTrack(state.currentId, { autoplay: false, restoreTime: state.restoredTime });
  }
  function normalizeDuplicateText(value) {
    return normalizeText(value).replace(/\s+/g, ' ').trim();
  }
  function duplicateFileStem(song) {
    return normalizeDuplicateText(String(song?.name || '').replace(/\.[^.]+$/, ''));
  }
  function duplicateSongSignature(song) {
    const title = normalizeDuplicateText(song?.title || duplicateFileStem(song));
    if (!title) return null;
    const artist = normalizeDuplicateText(song?.artist || '');
    const album = normalizeDuplicateText(song?.album || '');
    const unknownArtists = new Set(['', 'artista desconocido', 'unknown artist', 'unknown']);
    const unknownAlbums = new Set(['', 'album desconocido', 'unknown album', 'unknown']);
    const reliableTags = !unknownArtists.has(artist) && !unknownAlbums.has(album);
    const stem = duplicateFileStem(song);
    const size = Number(song?.size) || 0;
    // Untagged files are grouped only if the filename and byte size match.
    if (!reliableTags) return stem && size > 0 ? `file:${stem}:${size}` : null;
    return `tags:${JSON.stringify([title, artist, album, Number(song?.trackNumber) || 0, Number(song?.discNumber) || 0])}`;
  }
  function duplicateSongsCompatible(a, b) {
    const signatureA = duplicateSongSignature(a);
    const signatureB = duplicateSongSignature(b);
    if (!signatureA || signatureA !== signatureB) return false;
    if (signatureA.startsWith('file:')) {
      return duplicateFileStem(a) === duplicateFileStem(b)
        && Number(a?.size) > 0 && Number(a.size) === Number(b?.size);
    }
    const durationA = Number(a?.duration) || 0;
    const durationB = Number(b?.duration) || 0;
    const stemA = duplicateFileStem(a);
    const stemB = duplicateFileStem(b);
    const sizeA = Number(a?.size) || 0;
    const sizeB = Number(b?.size) || 0;
    const sameSource = String(a?.sourceKey || '') !== '' && String(a.sourceKey) === String(b?.sourceKey || '');
    if (sameSource) return true;
    if (!(sizeA > 0 && sizeB > 0)) return false;
    if (durationA > 0 && durationB > 0) {
      if (Math.abs(durationA - durationB) > 2.5) return false;
      // Matching tags and duration can still describe an alternate recording.
      // Require another conservative signal: same filename stem or comparable
      // file sizes. Never delete on metadata alone when sizes are unavailable.
      const sizeRatio = Math.max(sizeA, sizeB) / Math.min(sizeA, sizeB);
      return (stemA !== '' && stemA === stemB) || sizeRatio <= 1.5;
    }
    // Duration is often unknown until a track is played. In that case, do not
    // infer duplicates from tags/size alone: require the same filename stem and
    // exact byte size, which avoids removing different versions prematurely.
    return stemA !== '' && stemA === stemB && sizeA === sizeB;
  }
  function findDuplicateSongGroups(songs) {
    const buckets = new Map();
    for (const song of songs || []) {
      const signature = duplicateSongSignature(song);
      if (!signature) continue;
      if (!buckets.has(signature)) buckets.set(signature, []);
      buckets.get(signature).push(song);
    }
    const groups = [];
    for (const bucket of buckets.values()) {
      const ordered = [...bucket].sort((a, b) => (Number(a.addedAt) || 0) - (Number(b.addedAt) || 0));
      const localGroups = [];
      for (const song of ordered) {
        const group = localGroups.find(candidate => candidate.every(member => duplicateSongsCompatible(member, song)));
        if (group) group.push(song);
        else localGroups.push([song]);
      }
      groups.push(...localGroups.filter(group => group.length > 1));
    }
    return groups;
  }
  function chooseDuplicateKeeper(group) {
    const active = group.find(song => String(song.id) === String(state.currentId));
    if (active) return active;
    return [...group].sort((a, b) => (Number(a.addedAt) || 0) - (Number(b.addedAt) || 0))[0];
  }
  function mergeDuplicateSongMetadata(group, keeper) {
    const merged = { ...keeper };
    const firstNonEmptyFields = [
      'title', 'artist', 'album', 'genre', 'year', 'name', 'sourceKey',
      'trackNumber', 'discNumber', 'duration', 'size', 'coverBlob', 'lyrics',
      'externalPlainLyrics', 'externalSyncedLyrics', 'replayGainTrackDb', 'replayGainAlbumDb'
    ];
    for (const field of firstNonEmptyFields) {
      const numericField = ['duration', 'size'].includes(field);
      const empty = merged[field] === null || merged[field] === undefined || merged[field] === ''
        || (field === 'coverBlob' && !merged[field])
        || (numericField && (!(Number(merged[field]) > 0) || !Number.isFinite(Number(merged[field]))));
      if (empty) {
        const found = group.find(song => song[field] !== null && song[field] !== undefined && song[field] !== ''
          && (field !== 'coverBlob' || song[field])
          && (!numericField || (Number(song[field]) > 0 && Number.isFinite(Number(song[field])))));
        if (found) merged[field] = found[field];
      }
    }
    const bestAnalysis = [...group]
      .filter(song => Number(song.bpmAnalyzedAt) > 0 && Number(song.energy) > 0)
      .sort((a, b) => (Number(b.bpmAnalyzedAt) || 0) - (Number(a.bpmAnalyzedAt) || 0))[0];
    if (bestAnalysis) {
      merged.bpm = bestAnalysis.bpm;
      merged.energy = bestAnalysis.energy;
      merged.bpmAnalyzedAt = bestAnalysis.bpmAnalyzedAt;
      delete merged.bpmAnalysisError;
    } else if (!merged.bpmAnalysisError) {
      const failedAnalysis = group.find(song => song.bpmAnalysisError);
      if (failedAnalysis) merged.bpmAnalysisError = failedAnalysis.bpmAnalysisError;
    }
    merged.favorite = group.some(song => Boolean(song.favorite));
    merged.playCount = group.reduce((total, song) => total + Math.max(0, Number(song.playCount) || 0), 0);
    merged.listenSeconds = group.reduce((total, song) => total + Math.max(0, Number(song.listenSeconds) || 0), 0);
    merged.lastPlayed = Math.max(0, ...group.map(song => Number(song.lastPlayed) || 0));
    merged.searchText = normalizeText(`${merged.title || ''} ${merged.artist || ''} ${merged.album || ''} ${merged.genre || ''} ${merged.name || ''}`);
    return merged;
  }
  function remapPlaylistSongs(playlist, remap) {
    const seen = new Set();
    const songIds = [];
    for (const originalId of Array.isArray(playlist.songIds) ? playlist.songIds : []) {
      const songId = remap.get(String(originalId)) ?? originalId;
      const key = String(songId);
      if (seen.has(key)) continue;
      seen.add(key);
      songIds.push(songId);
    }
    const unchanged = JSON.stringify(playlist.songIds || []) === JSON.stringify(songIds);
    return { ...playlist, songIds, updatedAt: unchanged ? playlist.updatedAt : Date.now() };
  }
  async function removeDuplicateSongs() {
    const status = document.getElementById('duplicatesStatus');
    const button = document.getElementById('removeDuplicatesBtn');
    if (!db || state.library.length < 2) {
      if (status) status.textContent = 'Añade al menos dos canciones para analizar duplicados.';
      showToast('No hay suficientes canciones para buscar duplicados.');
      return;
    }
    if (button) button.disabled = true;
    if (status) status.textContent = 'Analizando títulos, artistas, álbumes y duración…';
    try {
      const groups = findDuplicateSongGroups(state.library);
      const duplicateCount = groups.reduce((total, group) => total + group.length - 1, 0);
      if (!duplicateCount) {
        if (status) status.textContent = 'No se encontraron canciones repetidas.';
        showToast('No se encontraron duplicados.');
        return;
      }
      if (status) status.textContent = `Se detectaron ${duplicateCount} repetición(es) en ${groups.length} grupo(s).`;
      const duplicatePreview = groups.slice(0, 8).map(group => {
        const sample = group[0];
        return `• ${sample.title || sample.name} — ${sample.artist || 'Artista desconocido'} (${group.length} entradas)`;
      }).join('\n');
      const moreGroups = groups.length > 8 ? `\n… y ${groups.length - 8} grupo(s) más.` : '';
      const confirmed = confirm(
        `Se detectaron ${duplicateCount} entradas repetidas en ${groups.length} grupo(s).\n\n` +
        `Primeros grupos detectados:\n${duplicatePreview}${moreGroups}\n\n` +
        'Se conservará una copia por grupo (priorizando la canción que está sonando), se actualizarán las playlists e historial y se combinarán favoritos y estadísticas.\n\n' +
        'Los archivos originales del disco NO se borrarán. Solo se quitarán entradas duplicadas de la biblioteca de ẞetaMusic.\n\n¿Continuar?'
      );
      if (!confirmed) {
        if (status) status.textContent = 'Operación cancelada. No se modificó la biblioteca.';
        return;
      }

      const duplicateToKeeper = new Map();
      const mergedByKeeperId = new Map();
      const removedIds = [];
      for (const group of groups) {
        const keeper = chooseDuplicateKeeper(group);
        const merged = mergeDuplicateSongMetadata(group, keeper);
        mergedByKeeperId.set(String(keeper.id), merged);
        for (const song of group) {
          if (String(song.id) === String(keeper.id)) continue;
          duplicateToKeeper.set(String(song.id), keeper.id);
          removedIds.push(song.id);
        }
      }
      const nextPlaylists = state.playlists.map(playlist => remapPlaylistSongs(playlist, duplicateToKeeper));
      const changedPlaylists = nextPlaylists.filter((playlist, index) => {
        const before = state.playlists[index];
        return JSON.stringify(before?.songIds || []) !== JSON.stringify(playlist.songIds || []);
      });
      const transaction = db.transaction([SONG_STORE, AUDIO_STORE, PLAYLIST_STORE, HISTORY_STORE], 'readwrite');
      const songsStore = transaction.objectStore(SONG_STORE);
      const audioStore = transaction.objectStore(AUDIO_STORE);
      const playlistsStore = transaction.objectStore(PLAYLIST_STORE);
      const historyStore = transaction.objectStore(HISTORY_STORE);
      for (const merged of mergedByKeeperId.values()) {
        const record = { ...merged };
        delete record.blob;
        songsStore.put(record);
      }
      for (const id of removedIds) {
        songsStore.delete(id);
        audioStore.delete(id);
      }
      for (const playlist of changedPlaylists) playlistsStore.put(playlist);
      const historyRequest = historyStore.getAll();
      historyRequest.onsuccess = () => {
        for (const entry of historyRequest.result || []) {
          const targetId = duplicateToKeeper.get(String(entry.songId));
          if (targetId !== undefined) historyStore.put({ ...entry, songId: targetId });
        }
      };
      historyRequest.onerror = () => { try { transaction.abort(); } catch {} };
      await transactionDone(transaction);

      state.library = state.library
        .filter(song => !duplicateToKeeper.has(String(song.id)))
        .map(song => mergedByKeeperId.get(String(song.id)) || song);
      state.playlists = nextPlaylists;
      state.history = state.history.map(entry => {
        const targetId = duplicateToKeeper.get(String(entry.songId));
        return targetId === undefined ? entry : { ...entry, songId: targetId };
      });
      if (state.currentId !== null && state.currentId !== undefined) {
        state.currentId = duplicateToKeeper.get(String(state.currentId)) ?? state.currentId;
      }
      const validIds = new Set(state.library.map(song => String(song.id)));
      const remappedQueue = state.queueIds.map(id => duplicateToKeeper.get(String(id)) ?? id);
      const seenQueueIds = new Set();
      state.queueIds = remappedQueue.filter(id => {
        const key = String(id);
        if (!validIds.has(key) || seenQueueIds.has(key)) return false;
        seenQueueIds.add(key);
        return true;
      });
      if (state.currentId && validIds.has(String(state.currentId)) && !state.queueIds.some(id => String(id) === String(state.currentId))) {
        state.queueIds.unshift(state.currentId);
      }
      state.queueIndex = state.currentId ? state.queueIds.findIndex(id => String(id) === String(state.currentId)) : -1;
      rebuildSongLookup();
      syncLibraryFolderUI();
      renderAll();
      updateBpmUi();
      persistState();
      if (status) status.textContent = `Listo: se quitaron ${duplicateCount} entrada(s) duplicada(s); se conservó una copia por cada grupo (${groups.length} grupo(s)).`;
      showToast(`Duplicados eliminados: ${duplicateCount}.`);
    } catch (error) {
      console.error('No se pudieron eliminar los duplicados:', error);
      if (status) status.textContent = 'No se completó la limpieza. Recarga la biblioteca y comprueba las canciones antes de volver a intentarlo.';
      showToast('No se pudieron eliminar los duplicados.');
    } finally {
      if (button) button.disabled = false;
    }
  }

  async function clearLibrary() {
    if (!confirm('¿Borrar toda la biblioteca, playlists e historial?\n\nEsta acción no se puede deshacer.')) return;
    try {
      currentLoadToken++; preloadLoadToken++; pendingPreloadId = null;
      els.audio.pause(); releaseAudioUrl(); els.audio.removeAttribute('src'); els.audio.load();
      if (secondaryAudio) clearDeckAudio(secondaryAudio);
      await Promise.all([idbRequest(tx(SONG_STORE,'readwrite').clear()), idbRequest(tx(AUDIO_STORE,'readwrite').clear()), idbRequest(tx(PLAYLIST_STORE,'readwrite').clear()), idbRequest(tx(HISTORY_STORE,'readwrite').clear())]);
      for (const url of coverCache.values()) if (url.startsWith('blob:')) URL.revokeObjectURL(url); coverCache.clear();
      Object.assign(state, { library: [], playlists: [], history: [], queueIds: [], queueIndex: -1, currentId: null, playNextIds: [], libraryOrderIds: [], query: '', albumDetail: null, playlistDetailId: null, resumeTime: 0, restoredTime: 0, libraryFolderName: '', bpmFlowApplied: false }); rebuildSongLookup(); virtualLibrarySongs = null; syncLibraryFolderUI(); els.librarySearch.value = ''; renderAll(); persistState(); showToast('Biblioteca eliminada.');
    } catch (error) { console.error(error); showToast('No se pudo borrar la biblioteca.'); }
  }
  async function restoreState() {
    const saved = await idbRequest(tx(SETTINGS_STORE).get(SETTINGS_KEY)); if (!saved?.value) { try { const startupPref=localStorage.getItem('auro-startup-animation-enabled'); if(startupPref!==null) state.startupAnimationEnabled=startupPref==='true'; } catch {} normalizePremiumSettings(); normalizeKeyboardShortcuts(); return; }
    const premiumHomeNeedsMigration = saved.value.interfaceMode === 'premium' && Number(saved.value.premiumPreferencesVersion || 0) < 1;
    Object.assign(state, saved.value);
    state.playNextIds = Array.isArray(state.playNextIds) ? state.playNextIds.map(String) : [];
    state.libraryOrderIds = Array.isArray(state.libraryOrderIds) ? state.libraryOrderIds.map(String) : [];
    if (premiumHomeNeedsMigration) { state.view = 'songs'; state.albumDetail = null; state.artistDetail = null; state.playlistDetailId = null; state.premiumQueueOpen = false; }
    state.premiumPreferencesVersion = 1;
    normalizePremiumSettings(); normalizeKeyboardShortcuts(); migrateEqualizerState(); state.volume = clamp(Number(state.volume),0,1); state.crossfadeSeconds=clamp(Number(state.crossfadeSeconds??5),1,12); state.fadeInSeconds=clamp(Number(state.fadeInSeconds??0.8),0,5); state.fadeOutSeconds=clamp(Number(state.fadeOutSeconds??0.8),0,5); state.repeat = ['off','all','one'].includes(state.repeat) ? state.repeat : 'off'; state.view = ['songs','favorites','playlists','recent','most','recommendations','albums','artists','online'].includes(state.view) ? state.view : 'songs'; state.libraryViewMode = state.libraryViewMode === 'grid' ? 'grid' : 'list'; state.interfaceMode = ['modern','swag','win','winui','premium'].includes(state.interfaceMode) ? state.interfaceMode : 'classic';
    state.designSettings = normalizeDesignSettings(state.designSettings);
    state.swagSettings = normalizeSwagSettings(state.swagSettings);
    state.winSettings = normalizeWinSettings(state.winSettings);
    state.winuiSettings = normalizeWinUiSettings(state.winuiSettings);
    state.onlineFavorites = Array.isArray(state.onlineFavorites) ? state.onlineFavorites : [];
    state.jamendoClientId = String(state.jamendoClientId || ''); state.performanceMode = Boolean(state.performanceMode);
    state.glassEnabled = state.glassEnabled !== false; state.transparencyEnabled = state.transparencyEnabled !== false; state.animationsEnabled = state.animationsEnabled !== false; state.dynamicBackgroundEnabled = state.dynamicBackgroundEnabled === true; state.startupAnimationEnabled = state.startupAnimationEnabled !== false;
    if (state.performanceMode) { if (!state.performanceRestore || typeof state.performanceRestore !== 'object') state.performanceRestore = { glassEnabled: state.glassEnabled, transparencyEnabled: state.transparencyEnabled, animationsEnabled: state.animationsEnabled }; state.glassEnabled = false; state.transparencyEnabled = false; state.animationsEnabled = false; }
    try { const startupPref = localStorage.getItem('auro-startup-animation-enabled'); if (startupPref !== null) state.startupAnimationEnabled = startupPref === 'true'; } catch {}
    state.performanceProfile = ['high','balanced','low','custom'].includes(state.performanceProfile) ? state.performanceProfile : 'custom'; state.onboardingComplete = Boolean(state.onboardingComplete); state.googleAccount = state.googleAccount && typeof state.googleAccount === 'object' ? state.googleAccount : null;
    try { const savedAccount = localStorage.getItem('auro-google-profile-v1'); if (savedAccount) state.googleAccount = JSON.parse(savedAccount); } catch {}
    state.albumDetail = null; state.playlistDetailId = null; state.query = ''; state.libraryFolderName = String(state.libraryFolderName || ''); state.recommendationPage = Math.max(0, Number(state.recommendationPage) || 0); state.bpmFlowMode = ['smart','energy','custom'].includes(state.bpmFlowMode) ? state.bpmFlowMode : 'custom'; state.bpmFlowApplied = Boolean(state.bpmFlowApplied); state.bpmSessionProfile = ['chill','balanced','energy','custom'].includes(state.bpmSessionProfile) ? state.bpmSessionProfile : 'balanced'; state.restoredTime = Number(state.resumeTime) || 0;
  }
  function persistState(extra={}) {
    clearTimeout(saveTimer); saveTimer=setTimeout(async()=>{ if(!db)return; const value={queueIds:state.queueIds,queueIndex:state.queueIndex,currentId:state.currentId,playNextIds:state.playNextIds,libraryOrderIds:state.libraryOrderIds,view:state.view,shuffle:state.shuffle,repeat:state.repeat,volume:state.volume,playlistOpen:state.playlistOpen,performanceMode:state.performanceMode,performanceRestore:state.performanceRestore,glassEnabled:state.glassEnabled,transparencyEnabled:state.transparencyEnabled,animationsEnabled:state.animationsEnabled,dynamicBackgroundEnabled:state.dynamicBackgroundEnabled,startupAnimationEnabled:state.startupAnimationEnabled,performanceProfile:state.performanceProfile,onboardingComplete:state.onboardingComplete,googleAccount:state.googleAccount,libraryViewMode:state.libraryViewMode,interfaceMode:state.interfaceMode,premiumQueueOpen:state.premiumQueueOpen,premiumSettings:state.premiumSettings,premiumPreferencesVersion:state.premiumPreferencesVersion,designSettings:state.designSettings,swagSettings:state.swagSettings,winSettings:state.winSettings,winuiSettings:state.winuiSettings,suprSettings:state.suprSettings,eqBands:state.eqBands,eqEnabled:state.eqEnabled,eqMode:state.eqMode,eqPresetName:state.eqPresetName,parametricBands:state.parametricBands,preampDb:state.preampDb,stereoWidth:state.stereoWidth,loudnessEnabled:state.loudnessEnabled,crossfeedEnabled:state.crossfeedEnabled,eqProfiles:state.eqProfiles,bassBoost:state.bassBoost,balance:state.balance,theme:state.theme,compactMode:state.compactMode,miniPlayer:state.miniPlayer,crossfadeEnabled:state.crossfadeEnabled,crossfadeSeconds:state.crossfadeSeconds,gaplessEnabled:state.gaplessEnabled,replayGainEnabled:state.replayGainEnabled,finalLimiterEnabled:state.finalLimiterEnabled,fadeInEnabled:state.fadeInEnabled,fadeInSeconds:state.fadeInSeconds,fadeOutEnabled:state.fadeOutEnabled,fadeOutSeconds:state.fadeOutSeconds,resumeTime:Number(els.audio.currentTime||0),onlineFavorites:state.onlineFavorites,jamendoClientId:state.jamendoClientId,libraryFolderName:state.libraryFolderName,recommendationPage:state.recommendationPage,bpmFlowMode:state.bpmFlowMode,bpmFlowApplied:state.bpmFlowApplied,bpmSessionProfile:state.bpmSessionProfile,keyboardShortcuts:state.keyboardShortcuts,...extra}; try{await idbRequest(tx(SETTINGS_STORE,'readwrite').put({key:SETTINGS_KEY,value}));}catch(e){console.warn(e);}},150);
  }

  // ---- Archivos externos soltados en la lista de reproducción (1.9.21) ----
  function isDroppableAudioFile(file) { return String(file?.type || '').startsWith('audio/') || /\.(mp3|m4a|flac|ogg|wav|aac|webm|aiff|opus)$/i.test(String(file?.name || '')); }
  function showQueueDropChoice({ x, y, count, onChoose, title = '', hereLabel = 'Añadir aquí', endLabel = 'Añadir al final' }) {
    document.getElementById('songDropChoice')?.remove();
    const choice = document.createElement('div'); choice.id = 'songDropChoice'; choice.className = 'song-drop-choice'; choice.setAttribute('role', 'menu');
    const heading = title || (count === 1 ? 'Añadir 1 canción' : `Añadir ${count} canciones`);
    choice.innerHTML = `<strong>${escapeHTML(heading)}</strong><button type="button" data-drop-add="here" role="menuitem">${escapeHTML(hereLabel)}</button><button type="button" data-drop-add="end" role="menuitem">${escapeHTML(endLabel)}</button><button type="button" data-drop-cancel role="menuitem">Cancelar</button>`;
    choice.style.left = `${Math.max(12, Math.min(window.innerWidth - 264, x - 126))}px`; choice.style.top = `${Math.max(12, Math.min(window.innerHeight - 190, y + 10))}px`;
    document.body.appendChild(choice);
    const close = () => { choice.remove(); document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', onKey, true); };
    const outside = event => { if (!choice.contains(event.target)) close(); };
    const onKey = event => { if (event.key === 'Escape') close(); };
    setTimeout(() => { document.addEventListener('pointerdown', outside, true); document.addEventListener('keydown', onKey, true); }, 0);
    choice.addEventListener('click', async event => {
      const button = event.target.closest('button'); if (!button) return;
      const mode = button.dataset.dropAdd; close();
      if (mode === 'here' || mode === 'end') { try { await onChoose(mode); } catch (error) { console.error(error); showToast('No se pudieron añadir los archivos a la lista.'); } }
    });
    choice.querySelector('button')?.focus();
  }
  async function addExternalFilesToQueue(files, mode, beforeId = '') {
    const ids = []; await importFiles(files, { collectIds: ids, keepQueue: true });
    const unique = [...new Set(ids)].filter(id => songById(id)); if (!unique.length) return;
    const queue = state.queueIds.filter(id => songById(id) && !unique.includes(id));
    let at = queue.length;
    if (mode === 'here') {
      const target = beforeId ? queue.indexOf(beforeId) : -1;
      if (target >= 0) at = target;
      else { const current = state.currentId ? queue.indexOf(state.currentId) : -1; at = current >= 0 ? current + 1 : queue.length; }
    }
    queue.splice(at, 0, ...unique);
    state.queueIds = queue; state.queueIndex = state.currentId ? queue.indexOf(state.currentId) : -1; state.bpmFlowApplied = false;
    if (!state.currentId && queue[0]) { state.currentId = queue[0]; state.queueIndex = 0; await setCurrentTrack(queue[0], { autoplay: false }); }
    renderAll(); persistState(); publishDesktopPlayerState(true, true);
    showToast(`${unique.length} canción${unique.length === 1 ? '' : 'es'} ${mode === 'here' ? 'añadida' + (unique.length === 1 ? '' : 's') + ' en la posición elegida' : 'añadida' + (unique.length === 1 ? '' : 's') + ' al final de la lista'}.`);
  }

  async function addExternalFilesToLibrary(files, mode, beforeId = '') {
    const previousLibraryIds = new Set(state.library.map(song => String(song.id)));
    const previousQueue = [...state.queueIds];
    const previousQueueSet = new Set(previousQueue.map(String));
    const queueMirrorsLibrary = !state.shuffle && previousQueue.length === previousLibraryIds.size
      && [...previousLibraryIds].every(id => previousQueueSet.has(id));
    const importedIds = [];
    await importFiles(files, { collectNewIds: importedIds, keepQueue: true });
    const newIds = [...new Set(importedIds.map(String))].filter(id => songById(id) && !previousLibraryIds.has(id));
    if (!newIds.length) {
      showToast('Esos archivos ya estaban en la biblioteca o no contienen audio compatible.');
      return;
    }

    const nextOrder = state.libraryOrderIds.map(String).filter(id => !newIds.includes(id));
    const targetIndex = mode === 'here' && beforeId ? nextOrder.indexOf(String(beforeId)) : -1;
    nextOrder.splice(targetIndex >= 0 ? targetIndex : nextOrder.length, 0, ...newIds);
    state.libraryOrderIds = nextOrder;
    syncLibraryOrder();

    const validIds = new Set(state.library.map(song => String(song.id)));
    if (queueMirrorsLibrary) {
      state.queueIds = state.library.map(song => song.id);
    } else {
      const nextQueue = previousQueue.filter(id => validIds.has(String(id)));
      const missing = newIds.filter(id => !nextQueue.some(queueId => String(queueId) === id));
      let insertion = nextQueue.length;
      if (mode === 'here' && beforeId) {
        const index = nextQueue.findIndex(id => String(id) === String(beforeId));
        if (index >= 0) insertion = index;
        else {
          const current = state.currentId ? nextQueue.findIndex(id => String(id) === String(state.currentId)) : -1;
          insertion = current >= 0 ? current + 1 : 0;
        }
      }
      nextQueue.splice(insertion, 0, ...missing);
      state.queueIds = nextQueue;
    }
    state.queueIndex = state.currentId ? state.queueIds.findIndex(id => String(id) === String(state.currentId)) : -1;
    state.playNextIds = (state.playNextIds || []).filter(id => state.queueIds.some(queueId => String(queueId) === String(id)));
    state.bpmFlowApplied = false;
    if (!state.currentId && state.queueIds[0]) await setCurrentTrack(state.queueIds[0], { autoplay: false });
    renderAll();
    persistState();
    publishDesktopPlayerState(true, true);
    showToast(`${newIds.length} canción${newIds.length === 1 ? '' : 'es'} añadida${newIds.length === 1 ? '' : 's'} ${mode === 'here' ? 'en la posición elegida' : 'al final de la biblioteca'}.`);
  }

  async function importFiles(files, options = {}) {
    const pickedFiles = Array.from(files || []);
    const sidecarLyrics = await collectLyricsSidecars(pickedFiles);
    const sidecarBasenames = new Map();
    for (const sidecar of pickedFiles) {
      if (!/\.lrc$/i.test(String(sidecar?.name || '')) || Number(sidecar.size) > 2 * 1024 * 1024) continue;
      const key = lyricsSidecarKey({ name: String(sidecar.name).split(/[\\/]/).pop() });
      const current = sidecarBasenames.get(key) || { text: '', count: 0 };
      current.count++;
      if (!current.text) current.text = sidecarLyrics.get(lyricsSidecarKey(sidecar)) || '';
      sidecarBasenames.set(key, current);
    }
    const libraryBasenames = new Map();
    for (const song of state.library) {
      const key = lyricsSidecarKey({ name: String(song.name || String(song.sourceKey || '').split('|')[0]).split(/[\\/]/).pop() });
      libraryBasenames.set(key, (libraryBasenames.get(key) || 0) + 1);
    }
    const findSidecarForSong = song => {
      const sourcePath = String(song.sourceKey || '').split('|')[0] || String(song.name || '');
      const exact = sidecarLyrics.get(lyricsSidecarKey({ webkitRelativePath: sourcePath, name: sourcePath }));
      if (exact) return exact;
      const basename = lyricsSidecarKey({ name: String(song.name || sourcePath).split(/[\\/]/).pop() });
      const sidecar = sidecarBasenames.get(basename);
      return sidecar?.count === 1 && libraryBasenames.get(basename) === 1 ? sidecar.text : '';
    };
    const existing = new Set(state.library.map(song => song.sourceKey));
    const newIds = [];
    let batch = [];
    let importedCount = 0;
    let scannedCount = 0;
    if (options.folderName) { state.libraryFolderName = options.folderName; syncLibraryFolderUI(); }

    const flushBatch = async () => {
      if (!batch.length) return;
      const committed = await writeSongs(batch);
      state.library.push(...committed);
      rebuildSongLookup();
      newIds.push(...committed.map(song => song.id));
      if (Array.isArray(options.collectNewIds)) options.collectNewIds.push(...committed.map(song => song.id));
      importedCount += committed.length;
      // Release temporary references to the source Blobs after IndexedDB has committed.
      batch = [];
    };

    for (const file of pickedFiles) {
      if (/\.lrc$/i.test(String(file.name || ''))) continue;
      if (!(String(file.type || '').startsWith('audio/')) && !/\.(mp3|m4a|flac|ogg|wav|aac|webm|aiff|opus)$/i.test(file.name)) continue;
      const folderRelativePath = String(file.webkitRelativePath || '').replace(/\\/g, '/');
      const sourceKey = `${folderRelativePath || file.name}|${file.size}|${file.lastModified}`;
      if (existing.has(sourceKey)) { if (options.collectIds) { const known = state.library.find(item => item.sourceKey === sourceKey); if (known) options.collectIds.push(known.id); } continue; }
      scannedCount++;
      if (scannedCount === 1 || scannedCount % 10 === 0) showToast(`Analizando ${file.name}…`);
      const song = await readSongMetadata(file, sourceKey);
      if (options.collectIds) options.collectIds.push(song.id);
      if (!song.lyrics) {
        const sidecar = sidecarLyrics.get(lyricsSidecarKey(file));
        if (sidecar) { song.lyrics = sidecar; song.lyricsSource = 'sidecar'; }
      }
      batch.push(song);
      existing.add(sourceKey);
      if (batch.length >= 12) await flushBatch();
    }
    await flushBatch();

    // Include just-imported items in this uniqueness check too; two albums may contain
    // identically named tracks, and a basename-only LRC match would be ambiguous then.
    libraryBasenames.clear();
    for (const song of state.library) {
      const key = lyricsSidecarKey({ name: String(song.name || String(song.sourceKey || '').split('|')[0]).split(/[\\/]/).pop() });
      libraryBasenames.set(key, (libraryBasenames.get(key) || 0) + 1);
    }

    const existingLyricsUpdates = [];
    for (const song of state.library) {
      if (lyricTextValue(song.lyrics)) continue;
      const sidecarText = findSidecarForSong(song);
      if (!sidecarText) continue;
      song.lyrics = sidecarText;
      song.lyricsSource = 'sidecar';
      existingLyricsUpdates.push(song);
    }
    if (existingLyricsUpdates.length) {
      const transaction = db.transaction([SONG_STORE], 'readwrite');
      const store = transaction.objectStore(SONG_STORE);
      for (const song of existingLyricsUpdates) {
        const metadataOnly = { ...song };
        delete metadataOnly.blob;
        store.put(metadataOnly);
      }
      await transactionDone(transaction);
      rebuildSongLookup();
    }

    if (!importedCount) {
      if (existingLyricsUpdates.length) {
        renderAll(); persistState();
        showToast(`Se asociaron letras .LRC a ${existingLyricsUpdates.length} canción${existingLyricsUpdates.length === 1 ? '' : 'es'} de la biblioteca.`);
      } else {
        persistState(); showToast(options.folderName ? 'La carpeta no contiene canciones nuevas compatibles.' : 'No se encontraron canciones nuevas ni archivos de letras asociados.');
      }
      return;
    }
    state.library.sort((a, b) => (a.addedAt || 0) - (b.addedAt || 0));
    syncLibraryOrder();
    rebuildSongLookup();
    if (!options.keepQueue) { state.queueIds = state.shuffle ? [...state.queueIds, ...shuffledIds(newIds)] : state.library.map(song => song.id); state.bpmFlowApplied = false; }
    if (!state.currentId && !options.keepQueue) {
      state.currentId = state.queueIds[0] || null;
      state.queueIndex = state.currentId ? state.queueIds.indexOf(state.currentId) : -1;
      if (state.currentId) await setCurrentTrack(state.currentId, { autoplay: false });
    }
    renderAll(); persistState();
    showToast(`${importedCount} canción${importedCount === 1 ? '' : 'es'} añadida${importedCount === 1 ? '' : 's'}${options.folderName ? ' desde la carpeta' : ''}.`);
  }
  function syncLibraryFolderUI() {
    if (!els.libraryFolderStatus) return;
    if (state.libraryFolderName) {
      const count = state.library.filter(song => String(song.sourceKey || '').startsWith(`${state.libraryFolderName}/`)).length;
      els.libraryFolderStatus.textContent = `Última carpeta: ${state.libraryFolderName}${count ? ` · ${count} canción(es) importadas desde ella` : ''}`;
    } else els.libraryFolderStatus.textContent = 'Todavía no has seleccionado una carpeta.';
  }
  async function readSongMetadata(file, sourceKey) {
    const metadata = await readTags(file);
    const title = cleanText(metadata.title) || file.name.replace(/\.[^.]+$/, '');
    const artist = cleanText(metadata.artist) || 'Artista desconocido';
    const album = cleanText(metadata.album) || 'Álbum desconocido';
    const genre = cleanText(metadata.genre) || 'Sin género';
    const rawTrack = metadata.track ?? metadata.tracknumber ?? metadata.trackNumber ?? '';
    const rawDisc = metadata.disc ?? metadata.discnumber ?? '';
    const embeddedLyrics = extractEmbeddedLyrics(metadata);
    return {
      id: crypto.randomUUID(), sourceKey, name: file.name, mime: file.type || inferMime(file.name), size: file.size,
      addedAt: Date.now(), title, artist, album, genre,
      trackNumber: parseLeadingNumber(rawTrack), discNumber: parseLeadingNumber(rawDisc), year: cleanText(metadata.year),
      searchText: normalizeText(`${title} ${artist} ${album} ${genre} ${file.name}`), duration: null,
      coverBlob: pictureToBlob(metadata.picture), blob: file, lyrics: embeddedLyrics, lyricsSource: embeddedLyrics ? 'embedded' : '', externalPlainLyrics: '', externalSyncedLyrics: '',
      replayGainTrackDb: parseReplayGain(metadata.replaygain_track_gain), replayGainAlbumDb: parseReplayGain(metadata.replaygain_album_gain),
      favorite: false, playCount: 0, listenSeconds: 0, lastPlayed: 0
    };
  }
  function parseLeadingNumber(value) { const match = String(value ?? '').match(/^\s*(\d+)/); return match ? Number(match[1]) : 0; }
  function parseReplayGain(value){if(value==null)return null;const m=String(value).match(/[-+]?\d+(?:[.,]\d+)?/);return m?Number(m[0].replace(',','.')):null;}
  function readTags(file) {
    return new Promise(resolve => {
      if (!window.jsmediatags) { resolve({}); return; }
      try {
        new window.jsmediatags.Reader(file).setTagsToRead(JS_TAG_FIELDS).read({
          onSuccess: result => resolve(result?.tags && typeof result.tags === 'object' ? result.tags : {}),
          onError: () => resolve({})
        });
      } catch { resolve({}); }
    });
  }
  function lyricCandidateToText(candidate, depth = 0) {
    if (depth > 4 || candidate == null) return '';
    if (typeof candidate === 'string') return candidate.replace(/^\uFEFF/, '').trim();
    if (Array.isArray(candidate)) {
      const rows = candidate.map(item => {
        if (typeof item === 'string') return item.trim();
        if (!item || typeof item !== 'object') return '';
        const text = lyricCandidateToText(item.text ?? item.lyrics ?? item.value, depth + 1);
        if (!text) return '';
        const rawTime = item.timestamp ?? item.timeStamp ?? item.time ?? item.startTime ?? item.start;
        if (rawTime == null || rawTime === '') return text;
        let seconds = Number(rawTime);
        if (!Number.isFinite(seconds)) return text;
        // ID3 SYLT timestamps are often milliseconds; small values are treated as seconds.
        if (seconds >= 1000) seconds /= 1000;
        const minutes = Math.floor(Math.max(0, seconds) / 60);
        const whole = Math.floor(Math.max(0, seconds) % 60);
        const centis = Math.floor((Math.max(0, seconds) % 1) * 100);
        return `[${String(minutes).padStart(2, '0')}:${String(whole).padStart(2, '0')}.${String(centis).padStart(2, '0')}]${text}`;
      }).filter(Boolean);
      return rows.join('\n').trim();
    }
    if (typeof candidate === 'object') {
      for (const key of ['text', 'lyrics', 'value', 'content', 'unsynchronizedLyrics', 'unsyncedLyrics', 'data', 'SYLT', 'USLT']) {
        const nested = candidate[key];
        if (nested == null || nested === candidate) continue;
        const value = lyricCandidateToText(nested, depth + 1);
        if (value) return value;
      }
    }
    return '';
  }
  function extractEmbeddedLyrics(metadata) {
    if (!metadata || typeof metadata !== 'object') return '';
    const candidates = [
      metadata.lyrics, metadata.unsyncedlyrics, metadata.unsynchronizedLyrics,
      metadata.USLT, metadata.SYLT, metadata.ULT, metadata.SLT,
      metadata.LYRICS, metadata.SYNCEDLYRICS, metadata.UNSYNCEDLYRICS,
      metadata['©lyr']
    ];
    for (const candidate of candidates) {
      const value = lyricCandidateToText(candidate);
      if (value) return value;
    }
    // Some readers expose lyric frames only under their ID3 frame key.
    for (const [key, value] of Object.entries(metadata)) {
      if (/^(?:USLT|SYLT|ULT|SLT|LYRICS|SYNCEDLYRICS|UNSYNCEDLYRICS|©lyr)$/i.test(key)) {
        const text = lyricCandidateToText(value);
        if (text) return text;
      }
    }
    return '';
  }
  function lyricsSidecarKey(file) {
    const relative = String(file?.webkitRelativePath || file?.name || '').replace(/\\/g, '/').toLocaleLowerCase();
    return relative.replace(/\.(?:lrc|mp3|m4a|flac|ogg|wav|aac|webm|aiff|opus|wma)$/i, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  async function collectLyricsSidecars(files) {
    const found = new Map();
    for (const file of files) {
      if (!/\.lrc$/i.test(String(file?.name || '')) || Number(file.size) > 2 * 1024 * 1024) continue;
      try {
        const text = String(await file.text()).replace(/^\uFEFF/, '').trim();
        if (text) found.set(lyricsSidecarKey(file), text);
      } catch (error) { console.debug('No se pudo leer un archivo LRC asociado.', error?.message || error); }
    }
    return found;
  }
  function decodeLyricBytes(bytes, encoding = 3) {
    try {
      let decoder = 'utf-8';
      if (encoding === 0) decoder = 'windows-1252';
      else if (encoding === 1) decoder = bytes[0] === 0xFE && bytes[1] === 0xFF ? 'utf-16be' : 'utf-16le';
      else if (encoding === 2) decoder = 'utf-16be';
      else if (encoding !== 3) decoder = 'utf-8';
      return new TextDecoder(decoder).decode(bytes).replace(/^\uFEFF/, '').replace(/\0+$/g, '').trim();
    } catch { return ''; }
  }
  function findLyricTerminator(bytes, start, end, encoding) {
    if (encoding === 1 || encoding === 2) {
      for (let i = start; i + 1 < end; i++) if (bytes[i] === 0 && bytes[i + 1] === 0) return { index: i, length: 2 };
    } else {
      for (let i = start; i < end; i++) if (bytes[i] === 0) return { index: i, length: 1 };
    }
    return { index: end, length: 0 };
  }
  function formatLrcTimestamp(seconds) {
    const safe = Math.max(0, Number(seconds) || 0);
    return `[${String(Math.floor(safe / 60)).padStart(2,'0')}:${String(Math.floor(safe % 60)).padStart(2,'0')}.${String(Math.floor((safe % 1) * 100)).padStart(2,'0')}]`;
  }
  function parseId3EmbeddedLyrics(buffer) {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer || 0);
    if (bytes.length < 10 || bytes[0] !== 0x49 || bytes[1] !== 0x44 || bytes[2] !== 0x33) return '';
    const version = bytes[3];
    if (version < 2 || version > 4) return '';
    const tagSize = ((bytes[6] & 0x7f) << 21) | ((bytes[7] & 0x7f) << 14) | ((bytes[8] & 0x7f) << 7) | (bytes[9] & 0x7f);
    const end = Math.min(bytes.length, 10 + tagSize);
    let offset = 10;
    // Skip an ID3 extended header when present (v2.3 size excludes its own 4-byte field;
    // v2.4 stores a synchsafe total size). The tag reader remains the primary parser.
    if (version >= 3 && (bytes[5] & 0x40) && offset + 4 <= end) {
      let extendedSize = 0;
      if (version === 4) {
        extendedSize = ((bytes[offset] & 0x7f) << 21) | ((bytes[offset + 1] & 0x7f) << 14)
          | ((bytes[offset + 2] & 0x7f) << 7) | (bytes[offset + 3] & 0x7f);
        if (extendedSize >= 4 && offset + extendedSize <= end) offset += extendedSize;
      } else {
        extendedSize = ((bytes[offset] << 24) >>> 0) + (bytes[offset + 1] << 16) + (bytes[offset + 2] << 8) + bytes[offset + 3];
        if (extendedSize <= end - offset - 4) offset += 4 + extendedSize;
      }
    }
    while (offset < end) {
      const headerSize = version === 2 ? 6 : 10;
      if (offset + headerSize > end) break;
      const id = String.fromCharCode(...bytes.subarray(offset, offset + (version === 2 ? 3 : 4)));
      if (!id.replace(/\0/g, '').trim()) break;
      let size = 0;
      if (version === 2) size = (bytes[offset + 3] << 16) | (bytes[offset + 4] << 8) | bytes[offset + 5];
      else if (version === 4) size = ((bytes[offset + 4] & 0x7f) << 21) | ((bytes[offset + 5] & 0x7f) << 14) | ((bytes[offset + 6] & 0x7f) << 7) | (bytes[offset + 7] & 0x7f);
      else size = ((bytes[offset + 4] << 24) >>> 0) + (bytes[offset + 5] << 16) + (bytes[offset + 6] << 8) + bytes[offset + 7];
      const dataStart = offset + headerSize, dataEnd = Math.min(end, dataStart + size);
      if (size <= 0 || dataEnd > end || dataEnd <= dataStart) break;
      const frameId = (id === 'ULT' || id === 'USLT') ? 'USLT' : (id === 'SLT' || id === 'SYLT' ? 'SYLT' : '');
      if (frameId && dataEnd - dataStart >= (frameId === 'USLT' ? 5 : 7)) {
        const encoding = bytes[dataStart];
        const descriptorStart = dataStart + (frameId === 'USLT' ? 4 : 6);
        const separator = findLyricTerminator(bytes, descriptorStart, dataEnd, encoding);
        const textStart = Math.min(dataEnd, separator.index + separator.length);
        if (frameId === 'USLT') {
          const lyric = decodeLyricBytes(bytes.subarray(textStart, dataEnd), encoding);
          if (lyric) return lyric;
        } else {
          const timeFormat = bytes[dataStart + 4];
          const rows = [];
          let cursor = textStart;
          while (cursor < dataEnd - 4 && rows.length < 5000) {
            const textEnd = findLyricTerminator(bytes, cursor, dataEnd, encoding);
            if (textEnd.index <= cursor || textEnd.index + textEnd.length + 4 > dataEnd) break;
            const lyricText = decodeLyricBytes(bytes.subarray(cursor, textEnd.index), encoding);
            const timestampAt = textEnd.index + textEnd.length;
            const stamp = (bytes[timestampAt] * 0x1000000) + (bytes[timestampAt + 1] << 16) + (bytes[timestampAt + 2] << 8) + bytes[timestampAt + 3];
            // ID3 SYLT time format 1 is MPEG frames (75 fps); format 2 is milliseconds.
            const seconds = timeFormat === 2 ? stamp / 1000 : stamp / 75;
            if (lyricText) rows.push(`${formatLrcTimestamp(seconds)}${lyricText}`);
            cursor = timestampAt + 4;
          }
          if (rows.length) return rows.join('\n');
        }
      }
      offset = dataEnd;
    }
    return '';
  }
  function parseFlacEmbeddedLyrics(buffer) {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer || 0);
    if (bytes.length < 8 || String.fromCharCode(...bytes.subarray(0,4)) !== 'fLaC') return '';
    let offset = 4;
    while (offset + 4 <= bytes.length) {
      const header = bytes[offset], type = header & 0x7f;
      const size = (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3];
      const start = offset + 4, end = start + size;
      if (end > bytes.length || size <= 0) break;
      if (type === 4) {
        const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        let pos = start;
        if (pos + 4 > end) return '';
        const vendorLen = view.getUint32(pos, true); pos += 4 + vendorLen;
        if (pos + 4 > end) return '';
        const count = Math.min(view.getUint32(pos, true), 10000); pos += 4;
        let plain = '', synced = '';
        for (let i = 0; i < count && pos + 4 <= end; i++) {
          const length = view.getUint32(pos, true); pos += 4;
          if (length <= 0 || pos + length > end) break;
          const comment = new TextDecoder('utf-8').decode(bytes.subarray(pos, pos + length)); pos += length;
          const equals = comment.indexOf('='); if (equals <= 0) continue;
          const key = comment.slice(0, equals).toUpperCase(); const value = comment.slice(equals + 1).trim();
          if (!value) continue;
          if (/^(?:SYNCEDLYRICS|SYLT|LYRICS_LRC)$/.test(key) && !synced) synced = value;
          else if (/^(?:LYRICS|UNSYNCEDLYRICS|LYRIC)$/.test(key) && !plain) plain = value;
        }
        if (synced || plain) return synced || plain;
      }
      offset = end;
      if (header & 0x80) break;
    }
    return '';
  }
  function readLe32(bytes, offset, end = bytes.length) {
    if (offset < 0 || offset + 4 > end) return null;
    return (bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16) | (bytes[offset + 3] << 24)) >>> 0;
  }
  function parseVorbisCommentPacket(packet, offset = 0) {
    const bytes = packet instanceof Uint8Array ? packet : new Uint8Array(packet || 0);
    const end = bytes.length;
    let pos = offset;
    const vendorLength = readLe32(bytes, pos, end);
    if (vendorLength == null || vendorLength > end - pos - 4) return '';
    pos += 4 + vendorLength;
    const count = readLe32(bytes, pos, end);
    if (count == null || count > 10000) return '';
    pos += 4;
    let plain = '', synced = '';
    for (let i = 0; i < count && pos + 4 <= end; i++) {
      const length = readLe32(bytes, pos, end); pos += 4;
      if (length == null || length <= 0 || pos + length > end) break;
      let comment = '';
      try { comment = new TextDecoder('utf-8').decode(bytes.subarray(pos, pos + length)); } catch {}
      pos += length;
      const equals = comment.indexOf('=');
      if (equals <= 0) continue;
      const key = comment.slice(0, equals).trim().toUpperCase();
      const value = comment.slice(equals + 1).replace(/^\uFEFF/, '').trim();
      if (!value) continue;
      if (/^(?:SYNCEDLYRICS|SYLT|LYRICS_LRC)$/.test(key) && !synced) synced = value;
      else if (/^(?:LYRICS|UNSYNCEDLYRICS|LYRIC)$/.test(key) && !plain) plain = value;
    }
    return synced || plain;
  }
  function parseOggEmbeddedLyrics(buffer) {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer || 0);
    const pageSignature = [0x4f, 0x67, 0x67, 0x53]; // OggS
    let offset = 0;
    let packetParts = [];
    let packetLength = 0;
    const packetHas = (packet, prefix) => prefix.every((value, i) => packet[i] === value);
    while (offset + 27 <= bytes.length) {
      // Search forward defensively: a malformed/truncated page must not lock the parser.
      if (!pageSignature.every((value, i) => bytes[offset + i] === value)) { offset++; continue; }
      const segmentCount = bytes[offset + 26];
      const lacingStart = offset + 27;
      const payloadStart = lacingStart + segmentCount;
      if (payloadStart > bytes.length) break;
      let payloadOffset = payloadStart;
      for (let segment = 0; segment < segmentCount; segment++) {
        const segmentLength = bytes[lacingStart + segment];
        if (payloadOffset + segmentLength > bytes.length) return '';
        if (segmentLength) {
          packetParts.push(bytes.subarray(payloadOffset, payloadOffset + segmentLength));
          packetLength += segmentLength;
        }
        payloadOffset += segmentLength;
        if (segmentLength < 255) {
          if (packetLength && packetLength <= 4 * 1024 * 1024) {
            const packet = new Uint8Array(packetLength);
            let target = 0;
            for (const part of packetParts) { packet.set(part, target); target += part.length; }
            // Vorbis comments packet: 0x03 + "vorbis"; Opus comments packet: "OpusTags".
            let commentOffset = -1;
            if (packet.length >= 7 && packetHas(packet, [0x03,0x76,0x6f,0x72,0x62,0x69,0x73])) commentOffset = 7;
            else if (packet.length >= 8 && packetHas(packet, [0x4f,0x70,0x75,0x73,0x54,0x61,0x67,0x73])) commentOffset = 8;
            if (commentOffset >= 0) {
              const lyrics = parseVorbisCommentPacket(packet, commentOffset);
              if (lyrics) return lyrics;
            }
          }
          packetParts = [];
          packetLength = 0;
        }
      }
      if (payloadOffset <= offset) break;
      offset = payloadOffset;
    }
    return '';
  }
  function parseMp4EmbeddedLyrics(buffer) {
    const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer || 0);
    const dataFourcc = [0x64,0x61,0x74,0x61];
    const lyricFourcc = [0xa9,0x6c,0x79,0x72]; // ©lyr
    const equalAt = (offset, pattern) => offset >= 0 && offset + pattern.length <= bytes.length && pattern.every((v, i) => bytes[offset + i] === v);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let typeAt = 4; typeAt + 4 <= bytes.length; typeAt++) {
      if (!equalAt(typeAt, lyricFourcc) || typeAt < 4) continue;
      const atomStart = typeAt - 4;
      const atomSize = view.getUint32(atomStart, false);
      if (atomSize < 16 || atomStart + atomSize > bytes.length) continue;
      const atomEnd = atomStart + atomSize;
      for (let dataTypeAt = typeAt + 4; dataTypeAt + 16 <= atomEnd; dataTypeAt++) {
        if (!equalAt(dataTypeAt, dataFourcc)) continue;
        const dataStart = dataTypeAt - 4;
        const dataSize = view.getUint32(dataStart, false);
        if (dataSize < 16 || dataStart + dataSize > atomEnd) continue;
        const text = decodeLyricBytes(bytes.subarray(dataStart + 16, dataStart + dataSize), 3);
        if (text) return text;
        dataTypeAt = dataStart + dataSize - 1;
      }
      typeAt = atomEnd - 1;
    }
    return '';
  }
  async function readEmbeddedLyricsFromBlob(blob) {
    if (!(blob instanceof Blob)) return { text: '', source: '' };
    try {
      const metadata = await readTags(blob);
      const extracted = extractEmbeddedLyrics(metadata);
      if (extracted) return { text: extracted, source: 'embedded' };
    } catch (error) { console.debug('No se pudieron leer las etiquetas de letras.', error?.message || error); }
    try {
      // Lyrics usually live in the leading metadata blocks, so avoid loading a full large audio file into memory.
      const sample = await blob.slice(0, Math.min(Number(blob.size) || 0, 16 * 1024 * 1024)).arrayBuffer();
      const bytes = new Uint8Array(sample);
      const raw = parseId3EmbeddedLyrics(bytes) || parseFlacEmbeddedLyrics(bytes)
        || parseOggEmbeddedLyrics(bytes) || parseMp4EmbeddedLyrics(bytes);
      if (raw) return { text: raw, source: 'embedded' };
      // Some M4A/MP4 files place the moov/ilst metadata near the end instead of using fast-start.
      // A bounded tail read can recover ©lyr without loading the full audio into memory.
      if (Number(blob.size) > 16 * 1024 * 1024) {
        const tailSize = Math.min(Number(blob.size) || 0, 8 * 1024 * 1024);
        const tail = new Uint8Array(await blob.slice(Math.max(0, blob.size - tailSize)).arrayBuffer());
        const tailLyrics = parseMp4EmbeddedLyrics(tail);
        if (tailLyrics) return { text: tailLyrics, source: 'embedded' };
      }
    } catch (error) { console.debug('No se pudieron analizar las etiquetas binarias de letras.', error?.message || error); }
    return { text: '', source: '' };
  }
  function pictureToBlob(picture){if(!picture?.data?.length)return null;try{return new Blob([new Uint8Array(picture.data)],{type:picture.format||'image/jpeg'});}catch{return null;}}
  async function writeSongs(songs) {
    const transaction = db.transaction([SONG_STORE, AUDIO_STORE], 'readwrite');
    const songStore = transaction.objectStore(SONG_STORE);
    const audioStore = transaction.objectStore(AUDIO_STORE);
    const metadataRecords = songs.map(song => {
      const metadata = { ...song };
      const audioBlob = metadata.blob;
      delete metadata.blob;
      songStore.put(metadata);
      if (audioBlob instanceof Blob) audioStore.put({ id: metadata.id, blob: audioBlob });
      return metadata;
    });
    await transactionDone(transaction);
    return metadataRecords;
  }
  async function getAudioBlob(songId) {
    const record = await idbRequest(tx(AUDIO_STORE).get(songId));
    if (record?.blob instanceof Blob) return record.blob;
    // Compatibility fallback for a legacy record if a previous release was interrupted.
    const legacySong = songById(songId);
    return legacySong?.blob instanceof Blob ? legacySong.blob : null;
  }


  // ẞetaBPM: analysis is opt-in, sequential, cached on each song record, and never alters audio blobs.
  function openBetaBpm() {
    const overlay = document.getElementById('betaBpmOverlay');
    if (!overlay) return;
    overlay.classList.add('open'); overlay.setAttribute('aria-hidden', 'false');
    const mode = document.getElementById('bpmModeSelect'); if (mode) mode.value = state.bpmFlowMode || 'custom';
    const profile = document.getElementById('bpmSessionSelect'); if (profile) profile.value = state.bpmSessionProfile || 'balanced';
    updateBpmUi();
  }
  function closeBetaBpm() {
    const overlay = document.getElementById('betaBpmOverlay');
    if (overlay) { overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true'); }
  }
  function updateBpmUi(statusText) {
    const analyzed = state.library.filter(song => Boolean(song.bpmAnalyzedAt) && Number(song.energy) > 0).length;
    const current = songById(state.currentId);
    const counter = document.getElementById('bpmAnalyzedCount');
    const currentLabel = document.getElementById('bpmCurrentValue');
    const status = document.getElementById('bpmAnalysisStatus');
    if (counter) counter.textContent = `${analyzed.toLocaleString()} / ${state.library.length.toLocaleString()} analizadas`;
    if (currentLabel) currentLabel.textContent = current ? `${Number(current.bpm) > 0 ? `${Math.round(current.bpm)} BPM` : current.bpmAnalyzedAt ? 'Tempo no detectado' : 'BPM sin analizar'} · energía ${Number(current.energy) > 0 ? Math.round(current.energy) : '—'}/100` : 'Reproduce o selecciona una canción local.';
    if (status && statusText !== undefined) status.textContent = statusText;
    const analyzeCurrent = document.getElementById('bpmAnalyzeCurrentBtn');
    if (analyzeCurrent) analyzeCurrent.disabled = !current || bpmAnalysisInProgress;
    const analyzeLibrary = document.getElementById('bpmAnalyzeLibraryBtn');
    if (analyzeLibrary) analyzeLibrary.disabled = bpmAnalysisInProgress || !state.library.length;
    const stop = document.getElementById('bpmStopBtn'); if (stop) stop.disabled = !bpmAnalysisInProgress;
    const apply = document.getElementById('bpmApplyFlowBtn'); if (apply) apply.disabled = state.library.length < 2;
    const mode = document.getElementById('bpmModeSelect'); if (mode && mode.value !== state.bpmFlowMode) mode.value = state.bpmFlowMode;
    const profile = document.getElementById('bpmSessionSelect'); if (profile && profile.value !== state.bpmSessionProfile) profile.value = state.bpmSessionProfile;
    const description = document.getElementById('bpmModeDescription');
    if (description) description.textContent = state.bpmFlowMode === 'smart'
      ? 'Smart Flow prioriza tempos cercanos y compatibles; las canciones sin análisis se colocan al final.'
      : state.bpmFlowMode === 'energy'
        ? 'Energy Flow construye una curva de intensidad: inicio más suave, punto alto hacia el centro y cierre más calmado.'
        : 'Custom Flow combina tempo e intensidad y ajusta la curva según el perfil elegido.';
  }
  function ensureBpmAnalysisContext() {
    if (bpmAnalysisContext && bpmAnalysisContext.state !== 'closed') return bpmAnalysisContext;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) throw new Error('Este sistema no ofrece Web Audio para analizar BPM.');
    try { bpmAnalysisContext = new Ctx({ sampleRate: 11025 }); }
    catch { bpmAnalysisContext = new Ctx(); }
    return bpmAnalysisContext;
  }
  function estimateBpmAndEnergy(audioBuffer) {
    const channel = audioBuffer.getChannelData(0);
    const rate = audioBuffer.sampleRate || 11025;
    const windowSize = Math.max(64, Math.floor(rate * 0.02));
    const maxSamples = Math.min(channel.length, Math.floor(rate * 45));
    const frameCount = Math.floor(maxSamples / windowSize);
    if (frameCount < 250) return { bpm: null, energy: 0 };
    const rms = new Float32Array(frameCount);
    let rmsSum = 0;
    for (let frame = 0; frame < frameCount; frame++) {
      const start = frame * windowSize;
      const end = Math.min(start + windowSize, maxSamples);
      let sum = 0;
      for (let i = start; i < end; i++) sum += channel[i] * channel[i];
      const value = Math.sqrt(sum / Math.max(1, end - start));
      rms[frame] = value; rmsSum += value;
    }
    const meanRms = rmsSum / frameCount;
    const db = 20 * Math.log10(Math.max(0.00001, meanRms));
    const energy = Math.round(clamp((db + 55) * 2, 1, 100));
    const onset = new Float32Array(frameCount);
    let onsetMean = 0;
    for (let i = 1; i < frameCount; i++) {
      // Rising short-window energy approximates an onset envelope without retaining waveforms.
      const value = Math.max(0, rms[i] - rms[i - 1]);
      onset[i] = value; onsetMean += value;
    }
    onsetMean /= Math.max(1, frameCount - 1);
    let onsetPower = 0;
    for (let i = 0; i < frameCount; i++) { onset[i] -= onsetMean; onsetPower += onset[i] * onset[i]; }
    if (onsetPower < 1e-9) return { bpm: null, energy };
    const fps = rate / windowSize;
    const minLag = Math.max(2, Math.floor(fps * 60 / 200));
    const maxLag = Math.min(Math.floor(fps * 60 / 55), Math.floor(frameCount / 3));
    let bestLag = -1, bestScore = -Infinity;
    const scores = [];
    for (let lag = minLag; lag <= maxLag; lag++) {
      let dot = 0, left = 0, right = 0;
      for (let i = lag; i < frameCount; i++) {
        const a = onset[i], b = onset[i - lag]; dot += a * b; left += a * a; right += b * b;
      }
      const score = dot / Math.sqrt(Math.max(1e-12, left * right));
      scores.push({ lag, score });
      // Gently penalize very fast subdivisions so a beat is not always reported as its double-time.
      const bpm = 60 * fps / lag;
      const adjusted = score * (bpm > 175 ? 0.96 : bpm < 62 ? 0.98 : 1);
      if (adjusted > bestScore) { bestScore = adjusted; bestLag = lag; }
    }
    if (bestLag < 0 || bestScore < 0.025) return { bpm: null, energy };
    // Half-time/double-time is inherently ambiguous. When a slow candidate has a
    // similarly strong peak at half its lag, prefer the double-time interpretation
    // (e.g. 64 -> 128) instead of blindly reporting the slower subdivision.
    const initialBpm = 60 * fps / bestLag;
    if (initialBpm < 80) {
      const doubledLag = Math.round(bestLag / 2);
      const doubledPeak = scores.find(item => item.lag === doubledLag);
      if (doubledPeak && 60 * fps / doubledLag <= 200 && doubledPeak.score >= bestScore * 0.45) bestLag = doubledLag;
    }
    let refinedLag = bestLag;
    const bestIndex = scores.findIndex(item => item.lag === bestLag);
    if (bestIndex > 0 && bestIndex < scores.length - 1) {
      const a = scores[bestIndex - 1].score, b = scores[bestIndex].score, c = scores[bestIndex + 1].score;
      const denom = a - 2 * b + c;
      if (Math.abs(denom) > 1e-8) refinedLag += clamp(0.5 * (a - c) / denom, -0.5, 0.5);
    }
    const bpm = Math.round(clamp(60 * fps / refinedLag, 55, 200));
    return { bpm, energy };
  }
  async function analyzeOneBpm(song, force = false) {
    if (!song) return { ok: false, reason: 'missing' };
    if (!force && song.bpmAnalyzedAt && Number(song.energy) > 0) return { ok: true, cached: true, bpm: song.bpm || null };
    const audioBlob = await getAudioBlob(song.id);
    if (!(audioBlob instanceof Blob)) throw new Error('No se encontró el audio guardado.');
    // Prevent unexpectedly high peak memory on huge lossless files; user can retry after converting the file.
    if (audioBlob.size > 80 * 1024 * 1024) {
      song.bpmAnalyzedAt = Date.now(); song.bpmAnalysisError = 'file-too-large';
      await idbRequest(tx(SONG_STORE, 'readwrite').put(song));
      return { ok: false, reason: 'large' };
    }
    const ctx = ensureBpmAnalysisContext();
    const raw = await audioBlob.arrayBuffer();
    const buffer = await ctx.decodeAudioData(raw);
    const result = estimateBpmAndEnergy(buffer);
    song.bpm = result.bpm;
    song.energy = result.energy;
    song.bpmAnalyzedAt = Date.now();
    delete song.bpmAnalysisError;
    await idbRequest(tx(SONG_STORE, 'readwrite').put(song));
    return { ok: true, bpm: result.bpm, energy: result.energy };
  }
  async function analyzeCurrentBpm() {
    const song = songById(state.currentId);
    if (!song || bpmAnalysisInProgress) return;
    bpmAnalysisInProgress = true; const token = ++bpmAnalysisToken; updateBpmUi(`Analizando “${song.title}”…`);
    try {
      const result = await analyzeOneBpm(song, true);
      if (token !== bpmAnalysisToken) return;
      updateBpmUi(result.ok ? `Resultado: ${result.bpm ? `${result.bpm} BPM` : 'tempo no detectado'} · energía ${result.energy || song.energy}/100.` : 'No se pudo analizar la canción.');
      showToast(result.ok ? 'Análisis ẞetaBPM guardado.' : 'No se pudo analizar esa canción.');
    } catch (error) { console.warn('ẞetaBPM:', error); updateBpmUi(`No se pudo analizar “${song.title}”: ${error.message || error}`); }
    finally { bpmAnalysisInProgress = false; await closeBpmAnalysisContext(); updateBpmUi(); }
  }
  async function analyzeLibraryBpm(force = false) {
    if (bpmAnalysisInProgress || !state.library.length) return;
    const todo = state.library.filter(song => force || !song.bpmAnalyzedAt || !(Number(song.energy) > 0));
    if (!todo.length) { updateBpmUi('La biblioteca ya está analizada. No se volvió a procesar ninguna canción.'); return; }
    bpmAnalysisInProgress = true; const token = ++bpmAnalysisToken; let done = 0, estimated = 0, skipped = 0, failed = 0;
    updateBpmUi(`Preparando análisis de ${todo.length.toLocaleString()} canciones…`);
    try {
      for (const song of todo) {
        if (token !== bpmAnalysisToken) break;
        try {
          const result = await analyzeOneBpm(song, force);
          if (result.ok) { done++; if (Number(song.bpm) > 0) estimated++; else skipped++; }
          else skipped++;
        } catch (error) { failed++; console.warn(`ẞetaBPM no pudo analizar ${song.title}:`, error); }
        updateBpmUi(`Progreso ${done + failed + skipped}/${todo.length} · BPM detectado ${estimated} · sin tempo ${skipped} · errores ${failed}.`);
        // Yield regularly so playback and the interface continue responding on large libraries.
        await new Promise(resolve => setTimeout(resolve, 15));
      }
      const cancelled = token !== bpmAnalysisToken;
      updateBpmUi(cancelled ? `Análisis detenido. Procesadas ${done + failed + skipped} de ${todo.length}.` : `Análisis terminado: ${estimated} con BPM, ${skipped} sin tempo o omitidas, ${failed} errores.`);
    } finally {
      bpmAnalysisInProgress = false; await closeBpmAnalysisContext(); updateBpmUi();
    }
  }
  function stopBpmAnalysis() {
    if (!bpmAnalysisInProgress) return;
    bpmAnalysisToken++;
    updateBpmUi('Deteniendo el análisis tras la canción actual…');
  }
  async function closeBpmAnalysisContext() {
    const ctx = bpmAnalysisContext; bpmAnalysisContext = null;
    if (ctx && ctx.state !== 'closed') { try { await ctx.close(); } catch {} }
  }
  function normalizedTempo(bpm) {
    let value = Number(bpm);
    if (!(value > 0)) return null;
    while (value < 80) value *= 2;
    while (value > 160) value /= 2;
    return value;
  }
  function tempoDistance(a, b) {
    const first = normalizedTempo(a), second = normalizedTempo(b);
    if (!first || !second) return 999;
    return Math.abs(first - second);
  }
  function getEnergyTarget(index, total) {
    if (total <= 1) return 50;
    const phase = index / (total - 1);
    const arc = Math.sin(Math.PI * phase);
    if (state.bpmSessionProfile === 'chill') return 22 + 28 * arc;
    if (state.bpmSessionProfile === 'energy') return 25 + 75 * arc;
    if (state.bpmSessionProfile === 'custom') return 15 + 85 * arc;
    return 35 + 40 * arc;
  }
  function orderByBpmFlow(ids) {
    const uniqueIds = [...new Set(ids)].filter(id => songById(id));
    if (uniqueIds.length < 2) return uniqueIds;
    const currentId = state.currentId && uniqueIds.includes(state.currentId) ? state.currentId : null;
    const remaining = uniqueIds.filter(id => id !== currentId);
    const mode = state.bpmFlowMode || 'custom';
    const ordered = [];
    if (mode === 'energy') {
      const candidates = remaining.map((id, index) => ({ id, index, energy: Number(songById(id)?.energy) || 50 }));
      // Greedy fit to a wave-shaped energy arc: gentle opening, peak in the middle, calm ending.
      while (candidates.length) {
        const position = ordered.length + (currentId ? 1 : 0);
        const target = getEnergyTarget(position, uniqueIds.length);
        candidates.sort((a,b) => Math.abs(a.energy-target)-Math.abs(b.energy-target) || a.index-b.index);
        ordered.push(candidates.shift().id);
      }
    } else {
      let previous = currentId ? songById(currentId) : null;
      while (remaining.length) {
        let bestIndex = 0, bestScore = Infinity;
        for (let i = 0; i < remaining.length; i++) {
          const song = songById(remaining[i]);
          const bpm = Number(song?.bpm) || 0;
          const energy = Number(song?.energy) || 50;
          let score;
          if (mode === 'smart') score = bpm && Number(previous?.bpm) ? tempoDistance(bpm, previous.bpm) : (bpm ? 35 : 999);
          else {
            const tempoScore = bpm && Number(previous?.bpm) ? tempoDistance(bpm, previous.bpm) / 50 : (bpm ? 0.7 : 1.8);
            const target = getEnergyTarget(ordered.length + (currentId ? 1 : 0), uniqueIds.length);
            const energyScore = Math.abs(energy - target) / 100;
            score = tempoScore * 0.68 + energyScore * 0.32;
          }
          if (score < bestScore) { bestScore = score; bestIndex = i; }
        }
        const nextId = remaining.splice(bestIndex, 1)[0]; ordered.push(nextId); previous = songById(nextId);
      }
    }
    return currentId ? [currentId, ...ordered] : ordered;
  }
  function applyBpmFlow() {
    if (state.library.length < 2) { showToast('Añade al menos dos canciones.'); return; }
    const ids = state.queueIds.length ? state.queueIds.filter(id => songById(id)) : state.library.map(song => song.id);
    const reordered = orderByBpmFlow(ids);
    if (reordered.length < 2) { showToast('No hay suficientes canciones en la cola.'); return; }
    state.queueIds = reordered;
    state.queueIndex = state.currentId ? state.queueIds.indexOf(state.currentId) : -1;
    state.shuffle = false;
    state.bpmFlowApplied = true;
    renderQueue(); updateControls(); persistState();
    const label = state.bpmFlowMode === 'smart' ? 'Smart Flow' : state.bpmFlowMode === 'energy' ? 'Energy Flow' : 'Custom Flow';
    showToast(`${label} aplicado a ${reordered.length.toLocaleString()} canciones.`);
  }

  function renderAll() { renderLibrary(); renderQueue(); updateNowPlaying(); updateControls(); applyPremiumCoverTint(); updateStats(); }
  function finishStartupIntro() {
    const intro = els.startupIntro;
    if (!intro) return;
    if (!state.startupAnimationEnabled) { intro.remove(); return; }
    intro.classList.add('intro-ready');
    setTimeout(() => {
      if (!intro.isConnected) return;
      intro.classList.add('is-exiting');
      const remove = () => intro.remove();
      intro.addEventListener('transitionend', remove, { once: true });
      setTimeout(remove, 850);
    }, 950);
  }
  function initializePremiumWaveform() {
    const track = document.getElementById('seekTrack');
    if (!track || track.querySelector('.premium-waveform')) return;
    const waveform = document.createElement('div');
    waveform.className = 'premium-waveform';
    waveform.setAttribute('aria-hidden', 'true');
    const makeBars = className => {
      const layer = document.createElement('div');
      layer.className = `premium-waveform-bars ${className}`;
      const fragment = document.createDocumentFragment();
      const count = 56;
      for (let index = 0; index < count; index++) {
        // A deterministic multi-harmonic profile gives the seekbar a musical waveform
        // without decoding audio again or consuming CPU with a per-frame analyser.
        const x = index / (count - 1);
        const envelope = .34 + .66 * Math.pow(Math.sin(Math.PI * x), .55);
        const harmonic = .30 + .22 * Math.abs(Math.sin(index * 1.71)) + .18 * Math.abs(Math.sin(index * .47 + .8)) + .12 * Math.abs(Math.cos(index * .91));
        const height = Math.round(Math.max(12, Math.min(100, envelope * harmonic * 100)));
        const bar = document.createElement('i');
        bar.style.setProperty('--wave-height', `${height}%`);
        bar.style.setProperty('--wave-delay', `${-((index * 37) % 1100)}ms`);
        fragment.appendChild(bar);
      }
      layer.appendChild(fragment);
      return layer;
    };
    waveform.append(makeBars('premium-waveform-base'), makeBars('premium-waveform-played'));
    track.insertBefore(waveform, track.firstChild);
  }

  // ---- 1.9.89: BarSamsung (reproducción visual propia inspirada en el reproductor multimedia de One UI 9) ----
  // Solo DOM estático + CSS: la onda se anima con una animación CSS (sin requestAnimationFrame ni AudioContext)
  // y el avance real llega por --seek-progress, que ya actualiza updateSeekFill() desde el elemento de audio.
  function initializeSamsungBar() {
    const track = document.getElementById('seekTrack');
    if (!track || track.querySelector('.samsung-bar')) return;
    const bar = document.createElement('div');
    bar.className = 'samsung-bar';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<div class="samsung-bar-rail"></div><div class="samsung-bar-played"><i class="samsung-wave samsung-wave-glow"></i><i class="samsung-wave samsung-wave-main"></i><i class="samsung-wave samsung-wave-spec"></i></div>';
    track.insertBefore(bar, track.firstChild);
    applySamsungBarPalette(null, null, false);
  }
  // ---- 1.9.89: MODO INMERSIVO (solo ẞetaPremium) ----
  // Capa fija dentro de la ventana principal: no mueve ni destruye el reproductor original; solo lo oculta
  // visualmente mientras está activa. Reutiliza el elemento de audio, el progreso real y los controles existentes.
  function immersiveAvailable() { return state.interfaceMode === 'premium'; }
  function syncImmersiveAvailability() {
    const button = document.getElementById('immersiveToggle');
    if (button) button.hidden = !immersiveAvailable();
    if (!immersiveAvailable() && immersiveActive) exitImmersive({ restoreFocus: false });
  }
  function syncImmersiveTrack() {
    if (!immersiveActive) return;
    const title = document.getElementById('immersiveTitle'), artist = document.getElementById('immersiveArtist');
    const image = document.getElementById('immersiveCoverImg'), fallback = document.getElementById('immersiveCoverFallback');
    if (title) title.textContent = els.nowTitle?.textContent || '';
    if (artist) artist.textContent = els.nowArtist?.textContent || '';
    const source = els.coverArt && !els.coverArt.hidden ? (els.coverArt.getAttribute('src') || '') : '';
    if (image) {
      if (source) { if (image.getAttribute('src') !== source) image.setAttribute('src', source); image.hidden = false; }
      else { image.removeAttribute('src'); image.hidden = true; }
    }
    if (fallback) fallback.hidden = Boolean(source);
    const lyricsTitle = document.getElementById('immersiveLyricsTitle');
    if (lyricsTitle) lyricsTitle.textContent = title?.textContent || 'Letras';
  }
  function syncImmersiveProgress(progress) {
    if (!immersiveActive) return;
    const seek = document.getElementById('immersiveSeek');
    const value = clamp(Number(progress) || 0, 0, 100);
    if (seek) { if (!immersiveSeeking) seek.value = String(value); seek.style.setProperty('--seek-progress', `${value}%`); }
    const current = document.getElementById('immersiveCurrent'), total = document.getElementById('immersiveDuration');
    if (current) current.textContent = formatTime(Number(els.audio.currentTime) || 0);
    if (total) total.textContent = formatTime(Number(els.audio.duration));
  }
  function syncImmersivePlayState(playing) {
    const button = document.getElementById('immersivePlay');
    if (!button) return;
    button.innerHTML = playing ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14M17 5v14"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7V5Z"/></svg>';
    button.setAttribute('aria-label', playing ? 'Pausar' : 'Reproducir');
    button.title = playing ? 'Pausar' : 'Reproducir';
  }
  function applyImmersivePalette(primaryRgb, secondaryRgb, hasCover) {
    const layer = document.getElementById('immersiveLayer');
    if (!layer) return;
    let colors = ['#9aa0b4', '#c3c7d6'];
    if (hasCover && Array.isArray(primaryRgb)) colors = [coverToneColor(primaryRgb), coverToneColor(secondaryRgb || primaryRgb, 24, .02)];
    layer.style.setProperty('--immersive-a', colors[0]);
    layer.style.setProperty('--immersive-b', colors[1]);
  }
  function renderImmersivePlaylist() {
    const root = document.getElementById('immersivePlaylistList');
    if (!root) return;
    const ids = Array.isArray(state.queueIds) ? state.queueIds : [];
    // Mantener la cola completa: las pistas ya reproducidas siguen visibles y la actual solo se resalta.
    const entries = ids.map((id, queueIndex) => ({ id, queueIndex, song: songById(id) })).filter(entry => entry.song);
    if (!entries.length) {
      root.innerHTML = '<div class="immersive-playlist-empty">Tu cola está vacía.<span>Añade canciones desde la biblioteca.</span></div>';
      return;
    }
    root.innerHTML = entries.map(({ id, queueIndex, song }) => {
      const cover = coverSrc(song);
      const active = String(id) === String(state.currentId);
      return `<button class="immersive-queue-item${active ? ' active' : ''}" type="button" data-immersive-track-id="${escapeAttr(id)}" aria-current="${active ? 'true' : 'false'}">${cover ? `<img src="${escapeAttr(cover)}" alt="" loading="lazy" decoding="async">` : '<span class="immersive-queue-fallback">♫</span>'}<span class="immersive-queue-copy"><strong>${escapeHTML(song.title || 'Canción')}</strong><small>${escapeHTML(song.artist || 'Artista desconocido')}</small></span><span class="immersive-queue-index">${active ? '▶' : String(queueIndex + 1).padStart(2, '0')}</span></button>`;
    }).join('');
    const active = root.querySelector?.('.immersive-queue-item.active');
    active?.scrollIntoView?.({ block: 'center', behavior: state.animationsEnabled ? 'smooth' : 'auto' });
  }
  function toggleImmersivePlaylist(force) {
    if (!immersiveActive) return;
    immersivePlaylistOpen = force === undefined ? !immersivePlaylistOpen : Boolean(force);
    if (immersivePlaylistOpen) {
      hideImmersiveLyricsImmediately(); toggleImmersiveLibrary(false);
    }
    const panel = document.getElementById('immersivePlaylistPanel');
    const button = document.getElementById('immersivePlaylistBtn');
    if (panel) panel.hidden = !immersivePlaylistOpen;
    if (button) button.setAttribute('aria-expanded', String(immersivePlaylistOpen));
    const layer = document.getElementById('immersiveLayer');
    layer?.classList.toggle('immersive-playlist-open', immersivePlaylistOpen);
    if (immersivePlaylistOpen) renderImmersivePlaylist();
  }
  function closeImmersivePlaylist() { toggleImmersivePlaylist(false); }
  function hideImmersiveLyricsImmediately() {
    clearTimeout(immersiveLyricsCloseTimer);
    immersiveLyricsOpen = false;
    const layer = document.getElementById('immersiveLayer');
    const panel = document.getElementById('immersiveLyricsPanel');
    const button = document.getElementById('immersiveCoverLyricsBtn');
    layer?.classList.remove('immersive-lyrics-open', 'immersive-lyrics-closing');
    if (panel) panel.hidden = true;
    if (button) button.setAttribute('aria-pressed', 'false');
  }
  function toggleImmersiveLyrics(force) {
    if (!immersiveActive) return;
    const nextOpen = force === undefined ? !immersiveLyricsOpen : Boolean(force);
    const layer = document.getElementById('immersiveLayer');
    const panel = document.getElementById('immersiveLyricsPanel');
    const button = document.getElementById('immersiveCoverLyricsBtn');
    clearTimeout(immersiveLyricsCloseTimer);
    if (nextOpen) {
      immersiveLyricsOpen = true;
      closeImmersivePlaylist(); toggleImmersiveLibrary(false);
      layer?.classList.remove('immersive-lyrics-closing');
      layer?.classList.add('immersive-lyrics-open');
      if (panel) panel.hidden = false;
      if (button) { button.setAttribute('aria-pressed', 'true'); button.title = 'Ocultar letras'; }
      immersiveLyricsTrackKey = immersiveCurrentTrackKey();
      void openLyrics(false, 'immersive');
      return;
    }
    if (!immersiveLyricsOpen) return;
    immersiveLyricsOpen = false;
    layer?.classList.remove('immersive-lyrics-open');
    layer?.classList.add('immersive-lyrics-closing');
    if (button) { button.setAttribute('aria-pressed', 'false'); button.title = 'Mostrar letras'; }
    // Keep the panel in the layout during its exit motion, then remove it after the transition.
    immersiveLyricsCloseTimer = setTimeout(() => {
      if (immersiveLyricsOpen) return;
      if (panel) panel.hidden = true;
      layer?.classList.remove('immersive-lyrics-closing');
      immersiveLyricsCloseTimer = 0;
    }, state.animationsEnabled && !state.performanceMode ? 520 : 0);
  }
  function renderImmersiveLibrary() {
    const root = document.getElementById('immersiveLibraryGrid');
    if (!root) return;
    const items = typeof buildRecommendations === 'function' ? buildRecommendations().slice(0, 8) : [];
    if (!items.length) {
      root.innerHTML = '<div class="immersive-library-empty"><strong>Aún no hay recomendaciones.</strong><span>Añade música a tu biblioteca para preparar una selección personalizada.</span></div>';
      return;
    }
    root.innerHTML = items.map(item => {
      const cover = item.cover || (item.song ? coverSrc(item.song) : '');
      const image = cover ? `<img src="${escapeAttr(cover)}" alt="" loading="lazy" decoding="async">` : '<span class="immersive-library-fallback">♫</span>';
      const album = item.type === 'album';
      return `<button class="immersive-library-card${album ? ' is-album' : ' is-song'}" type="button" data-immersive-rec-type="${album ? 'album' : 'song'}" data-immersive-rec-id="${escapeAttr(item.id)}">${image}<span class="immersive-library-card-copy"><small>${album ? 'ÁLBUM' : 'PARA TI'}</small><strong>${escapeHTML(item.title || 'Sin título')}</strong><em>${escapeHTML(item.subtitle || '')}</em><i>${album ? 'Explorar álbum ↗' : 'Reproducir ▶'}</i></span></button>`;
    }).join('');
  }
  function toggleImmersiveLibrary(force) {
    if (!immersiveActive) return;
    immersiveLibraryOpen = force === undefined ? !immersiveLibraryOpen : Boolean(force);
    if (immersiveLibraryOpen) {
      closeImmersivePlaylist(); hideImmersiveLyricsImmediately();
    }
    const panel = document.getElementById('immersiveLibraryPanel');
    const button = document.getElementById('immersiveLibraryBtn');
    const layer = document.getElementById('immersiveLayer');
    if (panel) panel.hidden = !immersiveLibraryOpen;
    if (button) button.setAttribute('aria-expanded', String(immersiveLibraryOpen));
    layer?.classList.toggle('immersive-library-open', immersiveLibraryOpen);
    if (immersiveLibraryOpen) renderImmersiveLibrary();
  }
  function closeImmersiveLibrary() { toggleImmersiveLibrary(false); }
  function activateImmersiveRecommendation(event) {
    const card = event.target.closest?.('[data-immersive-rec-type]');
    if (!card) return;
    const id = String(card.dataset.immersiveRecId || '');
    const type = card.dataset.immersiveRecType;
    const song = songById(id);
    if (!song) return;
    closeImmersiveLibrary();
    if (type === 'album') {
      exitImmersive({ restoreFocus: false });
      openAlbumDetail(song);
    } else playById(id);
  }
  function immersiveCurrentTrackKey() {
    const online = state.onlineCurrentTrack;
    return online ? `online:${online.id || online.url || `${online.name || ''}|${online.artist_name || ''}`}` : (state.currentId ? `local:${state.currentId}` : 'none');
  }
  function refreshImmersiveLyricsForTrack() {
    if (!immersiveLyricsOpen) return;
    const key = immersiveCurrentTrackKey();
    if (key === immersiveLyricsTrackKey) return;
    immersiveLyricsTrackKey = key;
    const content = document.getElementById('immersiveLyricsContent');
    if (content) content.innerHTML = '<div class="lyrics-loading">♫<span>Cargando letras de la nueva canción…</span></div>';
    void openLyrics(false, 'immersive');
  }
  function enterImmersive() {
    if (!immersiveAvailable() || immersiveActive) return false;
    const layer = document.getElementById('immersiveLayer');
    if (!layer) return false;
    clearTimeout(immersiveHideTimer);
    immersiveActive = true; immersiveLyricsOpen = false; immersivePlaylistOpen = false; immersiveLibraryOpen = false; immersiveLyricsTrackKey = '';
    immersivePointerTop = false; immersivePointerBottom = false; immersivePointerLibrary = false; clearTimeout(immersiveLyricsCloseTimer);
    immersiveLyricsCloseTimer = 0;
    immersiveReturnFocus = document.activeElement && document.activeElement !== document.body ? document.activeElement : document.getElementById('immersiveToggle');
    layer.hidden = false; layer.setAttribute('aria-hidden', 'false');
    layer.classList.remove('immersive-lyrics-open', 'immersive-lyrics-closing', 'immersive-playlist-open', 'immersive-library-open', 'immersive-hot-top', 'immersive-hot-bottom', 'immersive-hot-library');
    const lyricsPanel = document.getElementById('immersiveLyricsPanel'); if (lyricsPanel) lyricsPanel.hidden = true;
    const playlistPanel = document.getElementById('immersivePlaylistPanel'); if (playlistPanel) playlistPanel.hidden = true;
    const libraryPanel = document.getElementById('immersiveLibraryPanel'); if (libraryPanel) libraryPanel.hidden = true;
    document.getElementById('immersivePlaylistBtn')?.setAttribute('aria-expanded', 'false');
    document.getElementById('immersiveLibraryBtn')?.setAttribute('aria-expanded', 'false');
    document.getElementById('immersiveCoverLyricsBtn')?.setAttribute('aria-pressed', 'false');
    document.body.classList.add('immersive-active');
    document.getElementById('immersiveToggle')?.setAttribute('aria-pressed', 'true');
    syncImmersiveTrack(); applyPremiumCoverTint();
    syncImmersivePlayState(!els.audio.paused);
    syncImmersiveProgress(Number(els.seekBar?.value) || 0);
    void layer.offsetWidth;
    layer.classList.add('open');
    layer.focus?.();
    return true;
  }
  function exitImmersive({ restoreFocus = true } = {}) {
    if (!immersiveActive) return false;
    const layer = document.getElementById('immersiveLayer');
    immersiveActive = false; immersiveSeeking = false; immersiveLyricsOpen = false; immersivePlaylistOpen = false; immersiveLibraryOpen = false; immersiveLyricsTrackKey = '';
    immersivePointerTop = false; immersivePointerBottom = false; immersivePointerLibrary = false; clearTimeout(immersiveLyricsCloseTimer); immersiveLyricsCloseTimer = 0;
    document.body.classList.remove('immersive-active');
    document.getElementById('immersiveToggle')?.setAttribute('aria-pressed', 'false');
    if (layer) {
      layer.classList.remove('open', 'immersive-lyrics-open', 'immersive-lyrics-closing', 'immersive-playlist-open', 'immersive-library-open', 'immersive-hot-top', 'immersive-hot-bottom', 'immersive-hot-library');
      layer.setAttribute('aria-hidden', 'true');
      clearTimeout(immersiveHideTimer);
      immersiveHideTimer = setTimeout(() => { if (!immersiveActive) layer.hidden = true; }, 420);
    }
    const lyricsPanel = document.getElementById('immersiveLyricsPanel'); if (lyricsPanel) lyricsPanel.hidden = true;
    const playlistPanel = document.getElementById('immersivePlaylistPanel'); if (playlistPanel) playlistPanel.hidden = true;
    const libraryPanel = document.getElementById('immersiveLibraryPanel'); if (libraryPanel) libraryPanel.hidden = true;
    if (restoreFocus && immersiveReturnFocus?.focus) immersiveReturnFocus.focus();
    immersiveReturnFocus = null;
    return true;
  }
  function shortcutComboFromEvent(event) {
    const rawKey = event.code === 'Space' || event.key === ' ' ? 'Space' : String(event.key || '');
    if (!rawKey || ['Control','Alt','Shift','Meta','CapsLock','Dead','Unidentified'].includes(rawKey)) return '';
    if (['Escape','Tab','Backspace','Delete','Enter'].includes(rawKey)) return '';
    const key = rawKey.length === 1 ? rawKey.toUpperCase() : rawKey;
    const parts = [];
    if (event.ctrlKey) parts.push('Ctrl');
    if (event.altKey) parts.push('Alt');
    if (event.shiftKey && rawKey.length !== 1) parts.push('Shift');
    else if (event.shiftKey) parts.push('Shift');
    if (event.metaKey) parts.push('Meta');
    parts.push(key);
    return parts.join('+');
  }
  function refreshKeyboardShortcutUI() {
    const shortcuts = normalizeKeyboardShortcuts();
    document.querySelectorAll('[data-keyboard-shortcut]').forEach(input => {
      const action = input.dataset.keyboardShortcut;
      input.value = shortcuts[action] || '';
      if (input.dataset.recording !== 'true') input.placeholder = 'Seleccionar para cambiar';
    });
  }
  function bindKeyboardShortcutSettings() {
    normalizeKeyboardShortcuts();
    document.querySelectorAll('[data-keyboard-shortcut]').forEach(input => {
      input.addEventListener('focus', () => {
        input.dataset.recording = 'true'; input.placeholder = 'Pulsa la combinación…';
      });
      input.addEventListener('blur', () => {
        input.dataset.recording = 'false'; refreshKeyboardShortcutUI();
      });
      input.addEventListener('keydown', event => {
        event.preventDefault(); event.stopPropagation();
        if (event.key === 'Escape') { input.blur(); return; }
        const combo = shortcutComboFromEvent(event);
        if (!combo) return;
        const action = input.dataset.keyboardShortcut;
        const shortcuts = normalizeKeyboardShortcuts();
        const collision = Object.entries(shortcuts).find(([key, value]) => key !== action && value.toLocaleLowerCase() === combo.toLocaleLowerCase());
        if (collision) { showToast(`Ese atajo ya está asignado a ${collision[0]}.`); return; }
        shortcuts[action] = combo;
        state.keyboardShortcuts = shortcuts;
        input.dataset.recording = 'false';
        refreshKeyboardShortcutUI(); persistState(); input.blur();
        showToast(`Atajo actualizado: ${combo}`);
      });
    });
    document.querySelectorAll('[data-shortcut-reset]').forEach(button => button.addEventListener('click', () => {
      const action = button.dataset.shortcutReset;
      if (!Object.prototype.hasOwnProperty.call(DEFAULT_KEYBOARD_SHORTCUTS, action)) return;
      const shortcuts = normalizeKeyboardShortcuts(); shortcuts[action] = DEFAULT_KEYBOARD_SHORTCUTS[action];
      state.keyboardShortcuts = shortcuts; refreshKeyboardShortcutUI(); persistState(); showToast('Atajo restablecido.');
    }));
    document.getElementById('resetAllShortcutsBtn')?.addEventListener('click', () => {
      state.keyboardShortcuts = { ...DEFAULT_KEYBOARD_SHORTCUTS };
      refreshKeyboardShortcutUI(); persistState(); showToast('Todos los atajos fueron restablecidos.');
    });
    refreshKeyboardShortcutUI();
  }
  function handleConfiguredKeyboardShortcut(event) {
    if (event.defaultPrevented || event.repeat) return false;
    const target = event.target || document.activeElement;
    const tag = String(target?.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable || target?.closest?.('[contenteditable="true"]')) return false;
    const combo = shortcutComboFromEvent(event);
    if (!combo) return false;
    // Permite F10 y los atajos modificados incluso cuando el foco quedó en un botón;
    // Space se deja al control enfocado para conservar la activación accesible por teclado.
    if (combo === 'Space' && target?.closest?.('button, a, [role="button"]')) return false;
    const action = Object.entries(normalizeKeyboardShortcuts()).find(([, value]) => value.toLocaleLowerCase() === combo.toLocaleLowerCase())?.[0];
    if (!action) return false;
    event.preventDefault();
    switch (action) {
      case 'immersive':
        if (immersiveActive) exitImmersive();
        else if (immersiveAvailable()) enterImmersive();
        else showToast('El modo inmersivo está disponible en ẞetaPremium.');
        break;
      case 'playPause': togglePlay(); break;
      case 'shuffle': toggleShuffle(); break;
      case 'next': playNext(true); break;
      case 'previous': playPrevious(); break;
      case 'repeat': cycleRepeat(); break;
    }
    return true;
  }

  function bindImmersiveMode() {
    document.getElementById('immersiveToggle')?.addEventListener('click', () => { if (immersiveActive) exitImmersive(); else enterImmersive(); });
    document.getElementById('immersiveExitBtn')?.addEventListener('click', () => exitImmersive());
    document.getElementById('immersivePlay')?.addEventListener('click', togglePlay);
    document.getElementById('immersivePrev')?.addEventListener('click', playPrevious);
    document.getElementById('immersiveNext')?.addEventListener('click', () => playNext(true));
    document.getElementById('immersiveCoverLyricsBtn')?.addEventListener('click', () => toggleImmersiveLyrics());
    document.getElementById('immersivePlaylistBtn')?.addEventListener('click', () => toggleImmersivePlaylist());
    document.getElementById('immersivePlaylistClose')?.addEventListener('click', () => closeImmersivePlaylist());
    document.getElementById('immersiveLibraryBtn')?.addEventListener('click', () => toggleImmersiveLibrary());
    document.getElementById('immersiveLibraryClose')?.addEventListener('click', () => closeImmersiveLibrary());
    document.getElementById('immersiveLibraryGrid')?.addEventListener('click', activateImmersiveRecommendation);
    document.getElementById('immersivePlaylistList')?.addEventListener('click', event => {
      const item = event.target.closest?.('[data-immersive-track-id]');
      if (!item) return;
      const id = item.dataset.immersiveTrackId;
      if (id) { closeImmersivePlaylist(); playById(id); }
    });
    const immersiveLayer = document.getElementById('immersiveLayer');
    immersiveLayer?.addEventListener('pointermove', event => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      const rect = immersiveLayer.getBoundingClientRect?.() || { left: 0, right: window.innerWidth || 0, bottom: window.innerHeight || 0 };
      const top = event.clientY <= 96;
      const bottom = event.clientX >= rect.right - 112 && event.clientY >= rect.bottom - 112;
      const library = event.clientX <= rect.left + 112 && event.clientY >= rect.bottom - 112;
      if (top !== immersivePointerTop) { immersivePointerTop = top; immersiveLayer.classList.toggle('immersive-hot-top', top); }
      if (bottom !== immersivePointerBottom) { immersivePointerBottom = bottom; immersiveLayer.classList.toggle('immersive-hot-bottom', bottom); }
      if (library !== immersivePointerLibrary) { immersivePointerLibrary = library; immersiveLayer.classList.toggle('immersive-hot-library', library); }
    });
    immersiveLayer?.addEventListener('pointerleave', () => {
      immersivePointerTop = false; immersivePointerBottom = false; immersivePointerLibrary = false;
      immersiveLayer.classList.remove('immersive-hot-top', 'immersive-hot-bottom', 'immersive-hot-library');
    });
    const seek = document.getElementById('immersiveSeek');
    if (seek) {
      const begin = () => { immersiveSeeking = true; }, end = () => { immersiveSeeking = false; };
      seek.addEventListener('pointerdown', begin); seek.addEventListener('pointerup', end); seek.addEventListener('pointercancel', end); seek.addEventListener('blur', end);
      seek.addEventListener('input', () => {
        const value = clamp(Number(seek.value) || 0, 0, 100);
        const duration = Number(els.audio.duration);
        if (Number.isFinite(duration) && duration > 0) els.audio.currentTime = value / 100 * duration;
        if (els.seekBar) els.seekBar.value = String(value);
        updateSeekFill(value);
      });
    }
    document.addEventListener('keydown', event => {
      if (!immersiveActive || event.key !== 'Escape') return;
      if (document.querySelector('.settings-overlay.open, .song-actions-popover')) return;
      event.preventDefault(); exitImmersive();
    }, true);
  }

  // Tono legible a partir de un color de portada (reutilizado por BarSamsung y por la animación de portada).
  function coverToneColor(rgb, hueShift = 0, lightShift = 0) {
    const [h, sat, light] = rgbToHsl(rgb[0], rgb[1], rgb[2]);
    const muted = sat < .12; // portadas grises: se mantienen neutras en lugar de teñirlas
    return hslToHex((h + hueShift + 360) % 360, muted ? sat : Math.max(.5, Math.min(.92, sat)), Math.max(.4, Math.min(.68, (muted ? Math.max(.46, Math.min(.6, light)) : Math.max(.46, Math.min(.64, light))) + lightShift)));
  }
  // 1.9.89: aura ambiental alrededor de la portada. El elemento existe solo mientras el ajuste está activo.
  function syncCoverAura(active) {
    const wrap = document.getElementById('coverWrap');
    if (!wrap) return;
    let aura = wrap.querySelector('.cover-aura');
    if (active && !aura) {
      aura = document.createElement('div');
      aura.className = 'cover-aura';
      aura.setAttribute('aria-hidden', 'true');
      aura.innerHTML = '<i class="cover-aura-glow"></i><i class="cover-aura-ring"></i>';
      wrap.insertBefore(aura, wrap.firstChild);
    } else if (!active && aura) aura.remove();
  }
  function applyCoverAuraPalette(primaryRgb, secondaryRgb, hasCover) {
    const aura = document.querySelector('.cover-aura');
    if (!aura) return;
    let colors = ['#9aa0b4', '#c3c7d6', '#9aa0b4']; // sin portada: neutral, nunca la paleta anterior
    if (hasCover && Array.isArray(primaryRgb)) {
      const second = secondaryRgb || primaryRgb;
      colors = [coverToneColor(primaryRgb), coverToneColor(second, 0, .04), coverToneColor(primaryRgb, 38)];
    }
    aura.style.setProperty('--cover-aura-a', colors[0]);
    aura.style.setProperty('--cover-aura-b', colors[1]);
    aura.style.setProperty('--cover-aura-c', colors[2]);
  }
  function applySamsungBarPalette(primaryRgb, secondaryRgb, hasCover) {
    const bar = document.querySelector('.samsung-bar');
    if (!bar) return;
    let colors = ['#8c92a3', '#a3a8b6', '#bcc0cb']; // paleta neutral: nunca se hereda la de la canción anterior
    if (hasCover && Array.isArray(primaryRgb)) {
      const tone = coverToneColor;
      const first = rgbToHsl(primaryRgb[0], primaryRgb[1], primaryRgb[2]);
      const second = rgbToHsl(...(secondaryRgb || primaryRgb));
      const distance = Math.min(Math.abs(first[0] - second[0]), 360 - Math.abs(first[0] - second[0]));
      if (first[1] < .12 && second[1] < .12) colors = [tone(primaryRgb, 0, -.06), tone(primaryRgb, 0, 0), tone(primaryRgb, 0, .08)];
      else colors = distance < 24
        ? [tone(primaryRgb, -22), tone(primaryRgb, 0), tone(primaryRgb, 34)]
        : [tone(primaryRgb), tone(secondaryRgb || primaryRgb), tone(secondaryRgb || primaryRgb, 30)];
    }
    bar.style.setProperty('--samsung-bar-a', colors[0]);
    bar.style.setProperty('--samsung-bar-b', colors[1]);
    bar.style.setProperty('--samsung-bar-c', colors[2]);
  }

  function updateSeekFill(value) {
    const progress = clamp(Number(value) || 0, 0, 100);
    if (els.seekFill) els.seekFill.style.width = `${progress}%`;
    if (els.seekHead) els.seekHead.style.left = `${progress}%`;
    if (els.seekBar) els.seekBar.style.setProperty('--seek-progress', `${progress}%`);
    const seekTrack = document.getElementById('seekTrack');
    if (seekTrack) seekTrack.style.setProperty('--seek-progress', `${progress}%`);
    if (immersiveActive) syncImmersiveProgress(progress);
  }
  function setPlayButtonState(playing) {
    if (!els.playBtn) return;
    const wasPlaying = els.playBtn.classList.contains('is-playing');
    let glyph = els.playBtn.querySelector('.play-glyph');
    if (!glyph) {
      els.playBtn.replaceChildren();
      glyph = document.createElement('span');
      glyph.className = 'play-glyph';
      glyph.setAttribute('aria-hidden', 'true');
      els.playBtn.appendChild(glyph);
    }
    glyph.innerHTML = playing ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14M17 5v14"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7V5Z"/></svg>';
    if (wasPlaying !== Boolean(playing)) {
      // Animate only on an actual state change, not on routine player refreshes.
      glyph.classList.remove('is-transitioning');
      void glyph.offsetWidth;
      glyph.classList.add('is-transitioning');
    }
    els.playBtn.setAttribute('aria-label', playing ? 'Pausar' : 'Reproducir');
    els.playBtn.title = playing ? 'Pausar' : 'Reproducir';
    els.playBtn.classList.toggle('is-playing', playing);
    document.body.classList.toggle('premium-audio-playing', Boolean(playing));
    syncImmersivePlayState(Boolean(playing));
    document.querySelector('.player-card')?.classList.toggle('is-playing', playing);
    publishDesktopPlayerState(true);
  }
  function syncNowPlaylistButton() {
    const button = els.nowAddPlaylistBtn; if (!button) return;
    const online = Boolean(state.onlineCurrentTrack);
    const local = !online && Boolean(state.currentId && songById(state.currentId));
    button.disabled = !local && !online;
    button.title = online ? 'Las pistas online no se pueden guardar en playlists locales' : local ? 'Añadir canción a una playlist' : 'Selecciona una canción primero';
    button.setAttribute('aria-label', button.title);
  }
  function syncNowActionsButton() {
    const button = els.nowSongActionsBtn; if (!button) return;
    const local = !state.onlineCurrentTrack && Boolean(state.currentId && songById(state.currentId));
    button.disabled = !local; button.title = local ? 'Acciones de la canción' : 'Las acciones de edición están disponibles para música local';
    button.setAttribute('aria-label', button.title);
    if (els.nowLyricsBtn) { els.nowLyricsBtn.disabled = !state.onlineCurrentTrack && !local; els.nowLyricsBtn.title = local || state.onlineCurrentTrack ? 'Mostrar letras de la canción' : 'Selecciona una canción para ver las letras'; }
  }
  function filteredLibrary() {
    let songs = [...state.library];
    let scored = null;
    if (state.query) {
      scored = new Map();
      songs = songs.filter(song => { const score = smartSearchScore(song, state.query); if (score <= 0) return false; scored.set(song.id, score); return true; });
    }
    if (state.view === 'favorites') songs = songs.filter(song => song.favorite);
    if (state.view === 'recent') { const rank = new Map(); state.history.forEach((item, i) => { if (!rank.has(item.songId)) rank.set(item.songId, i); }); songs = songs.filter(song => rank.has(song.id)).sort((a, b) => rank.get(a.id) - rank.get(b.id)); }
    if (state.view === 'most') songs = songs.filter(song => song.playCount > 0).sort((a, b) => (b.playCount || 0) - (a.playCount || 0));
    if (scored) songs.sort((a, b) => scored.get(b.id) - scored.get(a.id));
    return songs;
  }
  function smartSearchScore(song, query) {
    const tokens = normalizeText(query).split(/\s+/).filter(Boolean);
    if (!tokens.length) return 1;
    const fields = [
      { value: normalizeText(song.title), weight: 5 },
      { value: normalizeText(song.artist), weight: 4 },
      { value: normalizeText(song.album), weight: 3 },
      { value: normalizeText(song.genre), weight: 2 },
      { value: normalizeText(song.name), weight: 1.5 }
    ].filter(field => field.value);
    let total = 0;
    for (const token of tokens) {
      let best = 0;
      for (const field of fields) {
        const value = field.value;
        let score = 0;
        if (value === token) score = 32;
        else if (value.startsWith(token)) score = 24;
        else if (value.includes(token)) score = 16;
        const words = value.split(/[^a-z0-9]+/).filter(Boolean);
        for (const word of words) {
          if (word === token) score = Math.max(score, 30);
          else if (word.startsWith(token)) score = Math.max(score, 23);
          else if (token.length >= 4) {
            const distance = editDistanceAtMostTwo(word, token);
            if (distance === 1) score = Math.max(score, 13);
            else if (distance === 2 && token.length >= 7) score = Math.max(score, 6);
          }
        }
        best = Math.max(best, score * field.weight);
      }
      if (best <= 0) return 0;
      total += best;
    }
    return total / tokens.length;
  }
  function editDistanceAtMostTwo(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 3;
    if (a === b) return 0;
    let previous = Array.from({length: b.length + 1}, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const current = [i]; let rowMin = i;
      for (let j = 1; j <= b.length; j++) {
        current[j] = Math.min(current[j - 1] + 1, previous[j] + 1, previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        rowMin = Math.min(rowMin, current[j]);
      }
      if (rowMin > 2) return 3;
      previous = current;
    }
    return previous[b.length];
  }
  function setToolbarActions(html) { if (els.libraryToolbarActions) els.libraryToolbarActions.innerHTML = html || ''; }

  function premiumAlbumMatches(song, album, artist) {
    const songAlbum = cleanText(song?.album) || 'Álbum desconocido';
    const songArtist = cleanText(song?.artist) || 'Artista desconocido';
    return normalizeText(songAlbum) === normalizeText(album || 'Álbum desconocido') && normalizeText(songArtist) === normalizeText(artist || 'Artista desconocido');
  }

  function premiumAlbumGroups() {
    const groups = new Map();
    for (const song of state.library) {
      const album = cleanText(song.album) || 'Álbum desconocido';
      const artist = cleanText(song.artist) || 'Artista desconocido';
      const key = `${normalizeText(album)}::${normalizeText(artist)}`;
      let group = groups.get(key);
      if (!group) {
        group = { album, artist, songs: [], coverSong: song, year: '', key };
        groups.set(key, group);
      }
      group.songs.push(song);
      if (!group.coverSong?.coverBlob && song.coverBlob) group.coverSong = song;
      if (!group.year && song.year) group.year = String(song.year);
    }
    return [...groups.values()].sort((a, b) => a.album.localeCompare(b.album, undefined, { numeric: true, sensitivity: 'base' }) || a.artist.localeCompare(b.artist, undefined, { numeric: true, sensitivity: 'base' }));
  }

  function updatePremiumAlbumHeader(groups = null) {
    if (state.interfaceMode !== 'premium') return;
    const get = id => document.getElementById(id);
    const kicker = get('premiumAlbumKicker'), title = get('premiumAlbumTitle'), artist = get('premiumAlbumArtist'), meta = get('premiumAlbumMeta'), rating = get('premiumAlbumRating'), ratingValue = get('premiumRatingValue'), dots = get('premiumRatingDots');
    if (!title || !artist || !meta) return;
    const detail = state.view === 'albums' && state.albumDetail ? state.albumDetail : null;
    if (detail) {
      const songs = state.library.filter(song => premiumAlbumMatches(song, detail.album, detail.artist));
      const total = songs.reduce((sum, song) => sum + (Number(song.duration) || 0), 0);
      const years = songs.map(song => String(song.year || '').trim()).filter(Boolean);
      const rated = songs.map(song => Number(song.rating) || 0).filter(value => value > 0);
      const avg = rated.length ? rated.reduce((sum, value) => sum + value, 0) / rated.length : null;
      if (kicker) kicker.textContent = 'ÁLBUM SELECCIONADO';
      title.textContent = detail.album || 'Álbum desconocido';
      artist.textContent = detail.artist || 'Artista desconocido';
      meta.textContent = [years[0] || '', `${songs.length} ${songs.length === 1 ? 'canción' : 'canciones'}`, total ? formatTime(total) : ''].filter(Boolean).join(' · ');
      if (rating) rating.hidden = !avg;
      if (ratingValue) ratingValue.textContent = avg ? avg.toFixed(1) : '—';
      if (dots) dots.textContent = avg ? `${'●'.repeat(Math.round(avg))}${'○'.repeat(Math.max(0, 5 - Math.round(avg)))}` : '○○○○○';
      return;
    }
    const titles = { songs: 'Canciones', favorites: 'Favoritas', playlists: 'Playlists', recent: 'Reproducidas recientemente', most: 'Más reproducidas', recommendations: 'Para ti', albums: 'Álbumes', artists: 'Artistas', online: 'ẞeta Online' };
    const descriptions = { songs: 'Toda tu música local', favorites: 'Tu selección personal', playlists: `${state.playlists.length} listas creadas`, recent: 'Tu historial de escucha', most: 'Tus canciones más escuchadas', recommendations: 'Una selección basada en tus hábitos', albums: 'Álbumes de tu biblioteca', artists: 'Artistas de tu colección', online: 'Explora música online' };
    if (kicker) kicker.textContent = state.view === 'online' ? 'EXPLORAR MÚSICA' : 'TU BIBLIOTECA';
    title.textContent = titles[state.view] || 'Biblioteca';
    artist.textContent = state.view === 'albums' ? `${(groups || premiumAlbumGroups()).length} álbumes en tu biblioteca` : (descriptions[state.view] || 'Tu colección musical');
    meta.textContent = `${state.library.length.toLocaleString()} canciones · ${state.playlists.length} playlists`;
    if (rating) rating.hidden = true;
  }

  function refreshPremiumAlbumUi() {
    if (state.interfaceMode !== 'premium') return;
    const groups = premiumAlbumGroups();
    updatePremiumAlbumHeader(groups);
  }

  function renderLibrary() {
    virtualLibrarySongs = null;
    refreshPremiumAlbumUi();
    if (state.view === 'online') { setToolbarActions(''); renderOnlineHome(); return; }
    const descriptions = { songs: 'Toda tu música local', favorites: 'Canciones que marcaste con ❤️', playlists: 'Tus listas personalizadas', recent: 'Lo último que escuchaste', most: 'Tus canciones más reproducidas', recommendations: 'Selección personalizada según tus hábitos de escucha', albums: 'Álbumes detectados en tu biblioteca', artists: 'Artistas de tu biblioteca' };
    const titles = { songs: 'Canciones', favorites: 'Favoritas', playlists: 'Playlists', recent: 'Recientes', most: 'Más reproducidas', recommendations: 'Para ti', albums: 'Álbumes', artists: 'Artistas' };
    els.sectionTitle.textContent = titles[state.view] || 'Biblioteca';
    els.viewDescription.textContent = descriptions[state.view] || '';
    if (state.view === 'recommendations') { setToolbarActions(''); renderRecommendations(); return; }
    if (state.view === 'playlists') {
      if (state.playlistDetailId && state.playlists.some(item => item.id === state.playlistDetailId)) {
        setToolbarActions('<button class="secondary-btn toolbar-create-btn" id="playlistBackBtn" type="button">← Todas las playlists</button>');
        document.getElementById('playlistBackBtn')?.addEventListener('click', () => { state.playlistDetailId = null; renderLibrary(); });
        renderPlaylistDetail(state.playlistDetailId); return;
      }
      state.playlistDetailId = null;
      setToolbarActions('<button class="secondary-btn toolbar-create-btn" id="playlistCreateInView" type="button">＋ Nueva playlist</button>');
      document.getElementById('playlistCreateInView')?.addEventListener('click', () => openPlaylistModal());
      renderPlaylists(); return;
    }
    state.playlistDetailId = null;
    if (state.view === 'albums' && state.albumDetail) {
      setToolbarActions('<button class="secondary-btn toolbar-create-btn" id="albumBackBtn" type="button">← Todos los álbumes</button><button class="secondary-btn toolbar-create-btn premium-play-album" id="playAlbumToolbarBtn" type="button">▶ Reproducir álbum</button>');
      document.getElementById('albumBackBtn')?.addEventListener('click', () => { state.albumDetail = null; renderLibrary(); });
      document.getElementById('playAlbumToolbarBtn')?.addEventListener('click', () => playAlbum(state.albumDetail.album, state.albumDetail.artist));
      renderAlbumDetail(); return;
    }
    if (state.view === 'artists' && state.artistDetail) {
      setToolbarActions('<button class="secondary-btn toolbar-create-btn" id="artistBackBtn" type="button">← Todos los artistas</button>');
      document.getElementById('artistBackBtn')?.addEventListener('click', () => { state.artistDetail = null; renderLibrary(); });
      renderArtistDetail(state.artistDetail); return;
    }
    setToolbarActions('');
    const songs = filteredLibrary();
    if (!songs.length) { els.libraryBody.innerHTML = emptyStateHTML(state.library.length ? 'Sin resultados' : 'Tu biblioteca está vacía', state.library.length ? 'Prueba otra búsqueda.' : 'Añade tus archivos de audio para comenzar.'); return; }
    if (state.view === 'albums') renderAlbums(songs);
    else if (state.view === 'artists') renderArtists(songs);
    else renderSongs(songs);
  }
  function buildRecommendations() {
    const songs = [...state.library];
    if (!songs.length) return [];
    const artistAffinity = new Map(), genreAffinity = new Map();
    for (const song of songs) {
      const base = (Number(song.playCount) || 0) * 2 + (Number(song.listenSeconds) || 0) / 180 + (song.favorite ? 2 : 0);
      const artist = normalizeText(song.artist || 'Artista desconocido');
      const genre = normalizeText(song.genre || 'Sin género');
      artistAffinity.set(artist, (artistAffinity.get(artist) || 0) + base);
      genreAffinity.set(genre, (genreAffinity.get(genre) || 0) + base * .45);
    }
    const now = Date.now();
    const songItems = songs.map(song => {
      const ageDays = song.lastPlayed ? (now - Number(song.lastPlayed)) / 86400000 : 999;
      const recency = song.lastPlayed ? Math.max(0, 2 - ageDays / 5) : 0;
      const score = (Number(song.playCount) || 0) * 2.25 + (Number(song.listenSeconds) || 0) / 170 + (song.favorite ? 2.2 : 0) + recency + (artistAffinity.get(normalizeText(song.artist)) || 0) * .12 + (genreAffinity.get(normalizeText(song.genre)) || 0) * .1;
      return { type: 'song', id: song.id, song, title: song.title, subtitle: song.artist, cover: '', score };
    }).sort((a,b)=>b.score-a.score);
    const groups = new Map();
    songs.forEach(song => {
      const album = cleanText(song.album) || 'Álbum desconocido';
      const artist = cleanText(song.artist) || 'Artista desconocido';
      const key = `${normalizeText(album)}::${normalizeText(artist)}`;
      if (!groups.has(key)) groups.set(key, {type:'album', id:song.id, album, artist, songs:[], coverSong:song, score:0, lastPlayed:0});
      const group = groups.get(key); group.songs.push(song);
      const listened = Number(song.listenSeconds) || 0;
      group.score += (Number(song.playCount)||0) * 1.45 + listened / 340 + (song.favorite ? .7 : 0);
      group.lastPlayed = Math.max(group.lastPlayed, Number(song.lastPlayed)||0);
      if (!group.coverSong.coverBlob && song.coverBlob) group.coverSong = song;
    });
    const albumItems = [...groups.values()].map(group => {
      const ageDays = group.lastPlayed ? (now-group.lastPlayed)/86400000 : 999;
      const recency = group.lastPlayed ? Math.max(0, 1.5-ageDays/6) : 0;
      group.score += Math.min(group.songs.length, 8) * .5 + recency;
      return { type:'album', id:group.id, album:group.album, artist:group.artist, songIds:group.songs.map(song=>song.id), song:group.coverSong, title:group.album, subtitle:`${group.artist} · ${group.songs.length} canción${group.songs.length===1?'':'es'}`, cover:'', score:group.score };
    }).sort((a,b)=>b.score-a.score);
    // Interleave tracks and albums so the page recommends both kinds of content.
    const result=[]; const topSongs=songItems.slice(0,8); const topAlbums=albumItems.slice(0,8);
    topSongs.forEach(item => { item.cover = item.song?.coverBlob ? coverSrc(item.song) : ''; });
    topAlbums.forEach(item => { item.cover = item.song?.coverBlob ? coverSrc(item.song) : ''; });
    for(let i=0;i<Math.max(topSongs.length,topAlbums.length);i++) { if(topSongs[i]) result.push(topSongs[i]); if(topAlbums[i]) result.push(topAlbums[i]); }
    return result.slice(0,16);
  }
  function renderRecommendations({ animateDirection = 'next' } = {}) {
    if (state.query) {
      const matches = filteredLibrary();
      els.viewDescription.textContent = `Resultados relacionados con “${els.librarySearch.value.trim()}”`;
      els.libraryBody.innerHTML = matches.length ? trackRowsHTML(matches) : emptyStateHTML('No hay coincidencias', 'Prueba con otro título, artista o álbum.');
      if (matches.length) bindTrackRows();
      return;
    }
    if (!state.library.length) { els.libraryBody.innerHTML = emptyStateHTML('Todavía no hay recomendaciones', 'Añade música y reproduce tus canciones. ẞetaMusic usará tus reproducciones y el tiempo de escucha para preparar una selección personal.'); return; }
    const items = buildRecommendations();
    const pageSize = 4; const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
    state.recommendationPage = ((Number(state.recommendationPage)||0) % pageCount + pageCount) % pageCount;
    const start = state.recommendationPage * pageSize;
    const pageItems = items.slice(start,start+pageSize);
    const cards = pageItems.map(item => {
      const cover = item.cover ? `<img class="recommendation-cover" loading="lazy" decoding="async" src="${escapeAttr(item.cover)}" alt="">` : '<div class="recommendation-cover recommendation-cover-fallback">♫</div>';
      const type = item.type === 'album' ? 'ÁLBUM RECOMENDADO' : 'PARA VOLVER A ESCUCHAR';
      const hint = item.type === 'album' ? 'Abrir álbum ↗' : 'Reproducir ahora ▶';
      return `<article class="recommendation-card" role="button" tabindex="0" draggable="${item.type === 'song' ? 'true' : 'false'}" data-rec-type="${item.type}" data-rec-id="${escapeAttr(item.id)}" title="${item.type==='album'?'Ver álbum':'Reproducir canción'}">${cover}<div class="recommendation-copy"><span class="recommendation-type">${type}</span><strong>${escapeHTML(item.title)}</strong><span>${escapeHTML(item.subtitle)}</span><div class="recommendation-hint">${hint}</div></div></article>`;
    }).join('');
    const dotButtons = Array.from({length:pageCount},(_,i)=>`<button class="recommendation-dot ${i===state.recommendationPage?'active':''}" type="button" data-rec-page="${i}" aria-label="Página ${i+1}" aria-current="${i===state.recommendationPage?'page':'false'}"></button>`).join('');
    els.libraryBody.innerHTML = `<section class="recommendation-stage"><header class="recommendation-header"><div class="recommendation-heading"><span class="recommendation-kicker">TU AURORA MUSICAL · HOY</span><h3>Tus recomendaciones para hoy</h3><p>Una selección que aprende de tus canciones, álbumes y tiempo de escucha. Todo se calcula localmente a partir de tu biblioteca.</p></div><span class="recommendation-count">${items.length} selecciones</span></header><div class="recommendation-book"><div class="recommendation-page ${animateDirection==='back'?'flip-back':''}">${cards}</div></div><nav class="recommendation-controls" aria-label="Páginas de recomendaciones"><button type="button" data-rec-prev ${state.recommendationPage===0?'disabled':''}>← Anterior</button><div class="recommendation-dots">${dotButtons}</div><button type="button" data-rec-next ${state.recommendationPage>=pageCount-1?'disabled':''}>Siguiente →</button></nav><p class="recommendation-note">Las recomendaciones mejoran a medida que escuchas canciones completas. No se envía tu historial a un servidor.</p></section>`;
    const flip = direction => { if (direction==='back' && state.recommendationPage>0) state.recommendationPage--; else if (direction==='next' && state.recommendationPage<pageCount-1) state.recommendationPage++; else return; persistState(); renderRecommendations({animateDirection:direction}); };
    els.libraryBody.querySelector('[data-rec-prev]')?.addEventListener('click',()=>flip('back'));
    els.libraryBody.querySelector('[data-rec-next]')?.addEventListener('click',()=>flip('next'));
    els.libraryBody.querySelectorAll('[data-rec-page]').forEach(button=>button.addEventListener('click',()=>{const target=Number(button.dataset.recPage);if(target===state.recommendationPage)return;state.recommendationPage=target;persistState();renderRecommendations({animateDirection:target<start/pageSize?'back':'next'});}));
    els.libraryBody.querySelectorAll('[data-rec-type]').forEach(card=>{
      const activate=()=>{const item=items.find(entry=>entry.id===card.dataset.recId&&entry.type===card.dataset.recType);if(!item)return;if(item.type==='album')openAlbumDetail(item.song);else playById(item.id);};
      card.addEventListener('click',activate);card.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();activate();}});
    });
  }

  function trackRowsHTML(songs, extraClass = '', forceList = false, indexOffset = 0) {
    return `<div class="song-list ${!forceList && state.libraryViewMode === 'grid' ? 'song-grid-view' : ''} ${extraClass}">${songs.map((song, index) => {
      const playing = song.id === state.currentId; const cover = coverSrc(song);
      const rating = '★'.repeat(song.rating || 0) + '☆'.repeat(5 - (song.rating || 0));
      return `<div class="track-row ${playing ? 'playing' : ''}" data-id="${escapeAttr(song.id)}" draggable="true"><div class="track-index" aria-hidden="true">${index + indexOffset + 1}</div><div class="track-main">${cover ? `<img class="row-cover" loading="lazy" decoding="async" width="38" height="38" src="${cover}" alt="">` : '<div class="row-cover"></div>'}<div class="track-text"><div class="track-title">${escapeHTML(song.title)}</div><div class="track-sub">${escapeHTML(song.artist)} <span class="row-rating">${rating}</span></div></div></div><div class="track-cell track-album">${escapeHTML(song.album)}</div><div class="track-cell track-format">${escapeHTML(extensionOf(song.name).toUpperCase())}</div><button class="track-like ${song.favorite ? 'active' : ''}" data-fav="${escapeAttr(song.id)}" title="Favorito">${song.favorite ? '♥' : '♡'}</button><button class="row-menu" data-menu="${escapeAttr(song.id)}" type="button" aria-label="Acciones de ${escapeAttr(song.title)}">⋯</button><div class="track-cell track-duration">${formatTime(song.duration)}</div></div>`;
    }).join('')}</div>`;
  }
  function renderSongs(songs) {
    if (state.libraryViewMode === 'list' && songs.length > 240) {
      virtualLibrarySongs = songs;
      renderVirtualLibraryWindow();
      return;
    }
    virtualLibrarySongs = null;
    els.libraryBody.innerHTML = trackRowsHTML(songs);
    bindTrackRows();
    pruneCoverCache();
  }
  function renderVirtualLibraryWindow() {
    if (!virtualLibrarySongs) return;
    const songs = virtualLibrarySongs;
    const rowHeight = virtualLibraryRowHeight;
    const scrollTop = els.libraryBody.scrollTop;
    const viewportHeight = Math.max(360, els.libraryBody.clientHeight || 600);
    const overscan = 12;
    const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
    const end = Math.min(songs.length, Math.ceil((scrollTop + viewportHeight) / rowHeight) + overscan);
    const top = start * rowHeight;
    els.libraryBody.innerHTML = `<div class="virtual-song-space" style="position:relative;height:${songs.length * rowHeight}px"><div class="virtual-song-window" style="position:absolute;top:${top}px;left:0;right:0">${trackRowsHTML(songs.slice(start, end), '', true, start)}</div></div>`;
    bindTrackRows();
    const first = els.libraryBody.querySelector('.track-row');
    if (first) {
      const css = getComputedStyle(first);
      const measured = first.getBoundingClientRect().height + (parseFloat(css.marginTop) || 0) + (parseFloat(css.marginBottom) || 0);
      if (Number.isFinite(measured) && measured > 38 && Math.abs(measured - virtualLibraryRowHeight) > 3) {
        virtualLibraryRowHeight = measured;
        const currentTop = els.libraryBody.scrollTop;
        const target = Math.min(currentTop, Math.max(0, songs.length * virtualLibraryRowHeight - viewportHeight));
        els.libraryBody.scrollTop = target;
        renderVirtualLibraryWindow();
        return;
      }
    }
    pruneCoverCache();
  }
  function handleVirtualLibraryScroll() {
    if (!virtualLibrarySongs || virtualRenderFrame) return;
    virtualRenderFrame = requestAnimationFrame(() => { virtualRenderFrame = 0; renderVirtualLibraryWindow(); });
  }
  function handleVirtualQueueScroll() {
    if (!state.queueIds || state.queueIds.length <= 100 || virtualQueueRenderFrame) return;
    virtualQueueRenderFrame = requestAnimationFrame(() => { virtualQueueRenderFrame = 0; renderQueue(); });
  }
  let virtualQueueRenderFrame = 0;
  function pruneCoverCache(maxEntries = 240) {
    if (coverCache.size <= maxEntries) return;
    const inUse = new Set(Array.from(document.querySelectorAll('img[src]'), img => img.getAttribute('src')));
    const bg = [document.documentElement.style.getPropertyValue('--bg-image'), document.body.style.getPropertyValue('--bg-image')].join(' ');
    for (const [id, url] of coverCache) {
      if (coverCache.size <= maxEntries) break;
      if (id === state.currentId || inUse.has(url) || bg.includes(url)) continue;
      URL.revokeObjectURL(url);
      coverCache.delete(id);
    }
  }
  function bindTrackRows(root = els.libraryBody, playHandler = playLibraryTrack) {
    root.querySelectorAll('.track-row').forEach(row => row.addEventListener('click', event => { if (event.target.closest('[data-fav],[data-menu]')) return; playHandler(row.dataset.id); }));
    root.querySelectorAll('[data-fav]').forEach(button => button.addEventListener('click', event => { event.stopPropagation(); toggleFavorite(button.dataset.fav); }));
    root.querySelectorAll('[data-menu]').forEach(button => button.addEventListener('click', event => { event.stopPropagation(); showSongActions(button.dataset.menu, button); }));
  }
  function renderPlaylists() {
    const query = state.query;
    const lists = state.playlists.filter(playlist => !query || normalizeText(playlist.name).includes(query));
    els.libraryBody.innerHTML = lists.length ? `<div class="playlist-grid">${lists.map(playlist => {
      const ids = Array.isArray(playlist.songIds) ? playlist.songIds : [];
      const song = ids.map(songById).find(Boolean); const cover = song?.coverBlob ? coverSrc(song) : '';
      return `<article class="playlist-card" data-playlist="${escapeAttr(playlist.id)}"><div class="playlist-cover">${cover ? `<img loading="lazy" decoding="async" src="${cover}" alt="">` : '♫'}</div><strong>${escapeHTML(playlist.name)}</strong><span>${ids.length} canción${ids.length === 1 ? '' : 'es'}</span><div class="playlist-card-actions"><button data-play-playlist="${escapeAttr(playlist.id)}" type="button" title="Reproducir">▶</button><button data-delete-playlist="${escapeAttr(playlist.id)}" type="button">Eliminar</button></div></article>`;
    }).join('')}</div>` : `<div class="empty-state playlist-empty"><div><div class="empty-icon">♫</div><h3>No tienes playlists todavía</h3><p>Crea una lista para organizar tu música.</p><button class="primary-btn" id="emptyCreatePlaylist" type="button">＋ Crear playlist</button></div></div>`;
    document.getElementById('emptyCreatePlaylist')?.addEventListener('click', () => openPlaylistModal());
    els.libraryBody.querySelectorAll('[data-play-playlist]').forEach(button => button.addEventListener('click', event => { event.stopPropagation(); playPlaylist(button.dataset.playPlaylist); }));
    els.libraryBody.querySelectorAll('[data-delete-playlist]').forEach(button => button.addEventListener('click', event => { event.stopPropagation(); deletePlaylist(button.dataset.deletePlaylist); }));
    els.libraryBody.querySelectorAll('.playlist-card').forEach(card => card.addEventListener('click', () => showPlaylist(card.dataset.playlist)));
  }
  function showPlaylist(id) { if (!state.playlists.some(playlist => playlist.id === id)) return; state.playlistDetailId = id; state.query = ''; els.librarySearch.value = ''; renderLibrary(); }
  function renderPlaylistDetail(id) {
    const playlist = state.playlists.find(item => item.id === id); if (!playlist) return;
    const songs = (Array.isArray(playlist.songIds) ? playlist.songIds : []).map(songById).filter(Boolean);
    els.sectionTitle.textContent = playlist.name; els.viewDescription.textContent = `${songs.length} de ${playlist.songIds.length} canciones disponibles`;
    const representative = songs.find(song => song.coverBlob);
    els.libraryBody.innerHTML = `<section class="collection-detail"><div class="collection-detail-art">${representative ? `<img loading="lazy" decoding="async" src="${coverSrc(representative)}" alt="">` : '♫'}</div><div class="collection-detail-info"><span class="eyebrow">PLAYLIST</span><h3>${escapeHTML(playlist.name)}</h3><p>${songs.length} canciones · lista personal</p><button class="primary-btn" id="playPlaylistDetail" type="button" ${songs.length ? '' : 'disabled'}>▶ Reproducir lista</button></div></section>${songs.length ? trackRowsHTML(songs, 'collection-track-list') : '<div class="empty-state"><div><h3>Esta playlist está vacía</h3><p>Añade canciones con el botón ＋ del reproductor o desde las acciones de cada pista.</p></div></div>'}`;
    document.getElementById('playPlaylistDetail')?.addEventListener('click', () => playPlaylist(id)); bindTrackRows(els.libraryBody, songId => playPlaylistTrack(id, songId));
  }
  function sortAlbumSongs(songs) {
    return [...songs].sort((a, b) => {
      const ad = Number(a.discNumber) || 1, bd = Number(b.discNumber) || 1;
      if (ad !== bd) return ad - bd;
      const at = Number(a.trackNumber) || 0, bt = Number(b.trackNumber) || 0;
      if (at && bt && at !== bt) return at - bt;
      if (at && !bt) return -1; if (bt && !at) return 1;
      return (a.addedAt || 0) - (b.addedAt || 0) || a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: 'base' });
    });
  }
  function renderAlbums(songs) {
    if (state.interfaceMode === 'premium') {
      const groups = premiumAlbumGroups();
      els.libraryBody.innerHTML = `<div class="album-grid premium-album-grid">${groups.map(group => {
        const cover = group.coverSong?.coverBlob ? coverSrc(group.coverSong) : '';
        return `<article class="album-card" data-album="${escapeAttr(group.album)}" data-artist="${escapeAttr(group.artist)}">${cover ? `<img class="album-cover" loading="lazy" decoding="async" src="${escapeAttr(cover)}" alt="">` : '<div class="album-cover"></div>'}<strong>${escapeHTML(group.album)}</strong><span>${escapeHTML(group.artist)} · ${group.songs.length} temas</span></article>`;
      }).join('')}</div>`;
      els.libraryBody.querySelectorAll('.album-card').forEach(card => card.addEventListener('click', () => {
        state.albumDetail = { album: card.dataset.album, artist: card.dataset.artist };
        state.query = ''; if (els.librarySearch) els.librarySearch.value = ''; renderLibrary(); persistState();
      }));
      return;
    }
    const albums = new Map();
    songs.forEach(song => {
      const key = `${song.album}\0${song.artist}`;
      if (!albums.has(key)) albums.set(key, { album: song.album || 'Álbum desconocido', artist: song.artist || 'Artista desconocido', songs: [], cover: song.coverBlob ? song : null });
      const group = albums.get(key); group.songs.push(song); if (!group.cover && song.coverBlob) group.cover = song;
    });
    const groups = [...albums.values()].sort((a, b) => a.album.localeCompare(b.album, undefined, { sensitivity: 'base' }));
    els.libraryBody.innerHTML = `<div class="album-grid">${groups.map(album => {
      const cover = album.cover ? coverSrc(album.cover) : '';
      return `<article class="album-card" data-album="${escapeAttr(album.album)}" data-artist="${escapeAttr(album.artist)}">${cover ? `<img class="album-cover" loading="lazy" decoding="async" src="${cover}" alt="">` : '<div class="album-cover"></div>'}<strong>${escapeHTML(album.album)}</strong><span>${escapeHTML(album.artist)} · ${album.songs.length} temas</span></article>`;
    }).join('')}</div>`;
    els.libraryBody.querySelectorAll('.album-card').forEach(card => card.addEventListener('click', () => {
      state.albumDetail = { album: card.dataset.album, artist: card.dataset.artist };
      state.query = ''; els.librarySearch.value = ''; renderLibrary();
    }));
  }
  function renderAlbumDetail() {
    const detail = state.albumDetail; if (!detail) return;
    const songs = sortAlbumSongs(state.library.filter(song => state.interfaceMode === 'premium' ? premiumAlbumMatches(song, detail.album, detail.artist) : song.album === detail.album && song.artist === detail.artist));
    if (!songs.length) { state.albumDetail = null; renderLibrary(); return; }
    const coverSong = songs.find(song => song.coverBlob) || songs[0];
    const cover = coverSong?.coverBlob ? coverSrc(coverSong) : '';
    const totalSeconds = songs.reduce((sum, song) => sum + (Number(song.duration) || 0), 0);
    els.sectionTitle.textContent = detail.album; els.viewDescription.textContent = `${detail.artist} · ${songs.length} canciones`;
    if (state.interfaceMode === 'premium') {
      els.libraryBody.innerHTML = `<div class="premium-track-heading" aria-hidden="true"><span>N.º</span><span>CANCIÓN</span><span>DURACIÓN</span><span></span></div>${trackRowsHTML(songs, 'premium-album-track-list', true)}`;
      refreshPremiumAlbumUi();
      bindTrackRows(els.libraryBody, songId => playAlbumTrack(detail.album, detail.artist, songId));
      return;
    }
    els.libraryBody.innerHTML = `<section class="collection-detail album-detail-hero"><div class="collection-detail-art">${cover ? `<img loading="lazy" decoding="async" src="${cover}" alt="">` : '♫'}</div><div class="collection-detail-info"><span class="eyebrow">ÁLBUM</span><h3>${escapeHTML(detail.album)}</h3><p>${escapeHTML(detail.artist)} · ${songs.length} canciones${totalSeconds ? ` · ${formatTime(totalSeconds)}` : ''}${songs.some(song => song.year) ? ` · ${escapeHTML(songs.find(song => song.year)?.year || '')}` : ''}</p><button class="primary-btn" id="playAlbumDetail" type="button">▶ Reproducir álbum</button></div></section><div class="album-track-heading"><span>N.º</span><span>CANCIÓN</span><span>ÁLBUM</span><span>TIPO</span><span>FAV.</span><span></span><span>DURACIÓN</span></div>${trackRowsHTML(songs, 'collection-track-list', true)}`;
    document.getElementById('playAlbumDetail')?.addEventListener('click', () => playAlbum(detail.album, detail.artist)); bindTrackRows(els.libraryBody, songId => playAlbumTrack(detail.album, detail.artist, songId));
  }
  async function playAlbumTrack(album, artist, songId) {
    const songs = sortAlbumSongs(state.library.filter(song => state.interfaceMode === 'premium' ? premiumAlbumMatches(song, album, artist) : song.album === album && song.artist === artist));
    const ids = songs.map(song => song.id); if (!ids.includes(songId)) return;
    state.queueIds = ids; state.queueIndex = ids.indexOf(songId); state.shuffle = false; state.bpmFlowApplied = false; updateControls();
    await setCurrentTrack(songId, { autoplay: true }); persistState(); renderQueue();
  }
  async function playAlbum(album, artist) {
    const songs = sortAlbumSongs(state.library.filter(song => state.interfaceMode === 'premium' ? premiumAlbumMatches(song, album, artist) : song.album === album && song.artist === artist));
    if (!songs.length) return;
    state.queueIds = songs.map(song => song.id); state.queueIndex = 0; state.shuffle = false; state.bpmFlowApplied = false; updateControls();
    await setCurrentTrack(songs[0].id, { autoplay: true }); persistState(); renderQueue();
  }
  function renderArtists(songs) {
    const artists = new Map(); songs.forEach(song => { if (!artists.has(song.artist)) artists.set(song.artist, []); artists.get(song.artist).push(song); });
    els.libraryBody.innerHTML = `<div class="artist-grid">${[...artists.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([artist, list]) => `<article class="artist-card" data-artist="${escapeAttr(artist)}"><div class="artist-avatar">${escapeHTML((artist[0] || '?').toUpperCase())}</div><strong>${escapeHTML(artist)}</strong><span>${list.length} temas</span></article>`).join('')}</div>`;
    els.libraryBody.querySelectorAll('.artist-card').forEach(card => card.addEventListener('click', () => openArtistDetail(card.dataset.artist)));
  }
  function sortArtistSongs(artist) {
    return state.library.filter(song => song.artist === artist).sort((a, b) => {
      const albumOrder = (a.album || '').localeCompare(b.album || '', undefined, { numeric: true, sensitivity: 'base' });
      if (albumOrder) return albumOrder;
      return sortAlbumSongs([a, b]).indexOf(a) - sortAlbumSongs([a, b]).indexOf(b);
    });
  }
  function openAlbumDetail(song) {
    if (!song) return;
    state.view = 'albums'; state.albumDetail = { album: song.album || 'Álbum desconocido', artist: song.artist || 'Artista desconocido' };
    state.artistDetail = null; state.playlistDetailId = null; state.query = ''; els.librarySearch.value = '';
    syncViewTabs(); renderLibrary(); persistState();
  }
  function openArtistDetail(artist) {
    if (!artist) return;
    state.view = 'artists'; state.artistDetail = artist; state.albumDetail = null; state.playlistDetailId = null;
    state.query = ''; els.librarySearch.value = ''; syncViewTabs(); renderLibrary(); persistState();
  }
  function renderArtistDetail(artist) {
    const songs = sortArtistSongs(artist);
    if (!songs.length) { state.artistDetail = null; renderLibrary(); return; }
    const coverSong = songs.find(song => song.coverBlob) || songs[0];
    const cover = coverSong?.coverBlob ? coverSrc(coverSong) : '';
    const albums = new Set(songs.map(song => song.album || 'Álbum desconocido'));
    const totalSeconds = songs.reduce((sum, song) => sum + (Number(song.duration) || 0), 0);
    els.sectionTitle.textContent = artist; els.viewDescription.textContent = `${songs.length} canciones · ${albums.size} álbum${albums.size === 1 ? '' : 'es'}`;
    els.libraryBody.innerHTML = `<section class="collection-detail artist-detail-hero"><div class="collection-detail-art">${cover ? `<img loading="lazy" decoding="async" src="${cover}" alt="">` : '♫'}</div><div class="collection-detail-info"><span class="eyebrow">ARTISTA</span><h3>${escapeHTML(artist)}</h3><p>${songs.length} canciones · ${albums.size} álbum${albums.size === 1 ? '' : 'es'}${totalSeconds ? ` · ${formatTime(totalSeconds)}` : ''}</p><button class="primary-btn" id="playArtistDetail" type="button">▶ Reproducir artista</button></div></section><div class="album-track-heading"><span>N.º</span><span>CANCIÓN</span><span>ÁLBUM</span><span>TIPO</span><span>FAV.</span><span></span><span>DURACIÓN</span></div>${trackRowsHTML(songs, 'collection-track-list', true)}`;
    document.getElementById('playArtistDetail')?.addEventListener('click', () => playArtist(artist));
    bindTrackRows(els.libraryBody, songId => playArtistTrack(artist, songId));
  }
  async function playArtist(artist) {
    const songs = sortArtistSongs(artist); if (!songs.length) return;
    state.queueIds = songs.map(song => song.id); state.queueIndex = 0; state.shuffle = false; state.bpmFlowApplied = false; updateControls();
    await setCurrentTrack(songs[0].id, { autoplay: true }); persistState(); renderQueue();
  }
  async function playArtistTrack(artist, songId) {
    const ids = sortArtistSongs(artist).map(song => song.id); if (!ids.includes(songId)) return;
    state.queueIds = ids; state.queueIndex = ids.indexOf(songId); state.shuffle = false; state.bpmFlowApplied = false; updateControls();
    await setCurrentTrack(songId, { autoplay: true }); persistState(); renderQueue();
  }

  function closeLyrics() { if (!els.lyricsOverlay) return; els.lyricsOverlay.classList.remove('open'); els.lyricsOverlay.setAttribute('aria-hidden','true'); }
  function lyricTextValue(value) { return typeof value === 'string' ? value.trim() : ''; }
  function lyricsLinesMarkup(text, synced = false) {
    const lines = [];
    for (const rawLine of String(text || '').split(/\r?\n/)) {
      const trimmed = rawLine.trim();
      if (!trimmed) continue;
      if (synced) {
        const times = [...trimmed.matchAll(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g)];
        const lyric = trimmed.replace(/(?:\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\])+\s*/g,'').trim();
        if (!lyric) continue;
        if (times.length) for (const match of times) { const fraction = String(match[3] || '0'); const seconds = Number(match[1])*60 + Number(match[2]) + Number((fraction+'00').slice(0,3))/1000; lines.push({text:lyric,time:seconds}); }
        else lines.push({text:trimmed,time:null});
      } else lines.push({text:trimmed,time:null});
    }
    if (!lines.length) return '<div class="lyrics-empty"><div><strong>No se encontraron letras</strong><p>Esta canción no contiene letras incrustadas y no se pudo encontrar una versión en línea.</p></div></div>';
    return `<div class="lyrics-lines" data-synced="${synced?'true':'false'}">${lines.map(line=>line.time===null?`<div class="lyric-line">${escapeHTML(line.text)}</div>`:`<button class="lyric-line" type="button" data-lyric-time="${line.time.toFixed(3)}">${escapeHTML(line.text)}</button>`).join('')}</div>`;
  }
  function updateLyricsHighlight() {
    const roots = [];
    if (els.lyricsOverlay?.classList.contains('open') && els.lyricsContent) roots.push(els.lyricsContent);
    const immersiveRoot = document.getElementById('immersiveLyricsContent');
    if (immersiveActive && immersiveLyricsOpen && immersiveRoot) roots.push(immersiveRoot);
    const current = Number(els.audio.currentTime) || 0;
    for (const root of roots) {
      const linesRoot = root.querySelector?.('.lyrics-lines[data-synced="true"]');
      if (!linesRoot) continue;
      const timed = [...linesRoot.querySelectorAll('[data-lyric-time]')];
      let active = null, activeIndex = -1;
      timed.forEach((line, index) => {
        const time = Number(line.dataset.lyricTime);
        if (Number.isFinite(time) && time <= current) { active = line; activeIndex = index; }
      });
      timed.forEach(line => line.classList.toggle('active', line === active));
      const previous = Number(linesRoot.dataset.activeIndex ?? -2);
      if (active && activeIndex !== previous && !document.hidden && !root.contains(document.activeElement)) {
        active.scrollIntoView?.({ block: 'center', behavior: state.animationsEnabled ? 'smooth' : 'auto' });
      }
      linesRoot.dataset.activeIndex = String(activeIndex);
    }
  }
  function bindLyricsSeek(container) {
    container?.querySelectorAll('[data-lyric-time]').forEach(line => line.addEventListener('click', () => {
      const time = Number(line.dataset.lyricTime);
      if (Number.isFinite(time) && Number.isFinite(els.audio.duration)) els.audio.currentTime = Math.min(time, els.audio.duration);
    }));
  }
  function displayLyrics(text, synced, source, container = els.lyricsContent) {
    if (!container) return;
    container.innerHTML = lyricsLinesMarkup(text, synced);
    bindLyricsSeek(container);
    if (container === els.lyricsContent && els.lyricsSource) els.lyricsSource.textContent = source || 'Letras disponibles';
    if (container.id === 'immersiveLyricsContent') {
      const status = document.getElementById('immersiveLyricsStatus');
      if (status) status.textContent = source || (synced ? 'Letras sincronizadas' : 'Letras sin sincronización');
    }
    updateLyricsHighlight();
  }
  function lyricsSearchKey(value) {
    return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase()
      .replace(/\.(mp3|m4a|flac|wav|aac|ogg|opus|wma)$/i, '')
      .replace(/\b(feat\.?|featuring|ft\.?)\b.*$/i, ' ')
      .replace(/[\[\](){}]/g, ' ').replace(/[^\p{L}\p{N}]+/gu, ' ').replace(/\s+/g, ' ').trim();
  }
  function lyricsTitleVariants(value) {
    const raw = String(value || '').trim().replace(/\.(mp3|m4a|flac|wav|aac|ogg|opus|wma)$/i, '');
    const variants = [raw];
    const noFeat = raw.replace(/\s*[-–—]?\s*\b(feat\.?|featuring|ft\.?)\b.*$/i, '').trim();
    if (noFeat && noFeat !== raw) variants.push(noFeat);
    const noBrackets = noFeat.replace(/\s*[([][^)\]]*[)\]]\s*/g, ' ').replace(/\s+/g, ' ').trim();
    if (noBrackets && noBrackets !== noFeat) variants.push(noBrackets);
    const baseVersion = noBrackets.replace(/\s*[-–—:]?\s*\b(official\s+(audio|video|lyric video)|lyrics?|audio|video|remaster(ed)?(\s+\d{4})?|radio edit|album version|single version|explicit|clean version|mono|stereo)\b.*$/i, '').trim();
    if (baseVersion && baseVersion !== noBrackets) variants.push(baseVersion);
    return [...new Set(variants.filter(v => v && lyricsSearchKey(v).length >= 2))].slice(0, 4);
  }
  function lyricsTitleFit(item, requestedTitle) {
    const candidateTitle = lyricsSearchKey(item.trackName || item.name || '');
    const wantedTitle = lyricsSearchKey(requestedTitle || '');
    if (!candidateTitle || !wantedTitle) return 0;
    if (candidateTitle === wantedTitle) return 5;
    if (candidateTitle.includes(wantedTitle) || wantedTitle.includes(candidateTitle)) return 3.7;
    const a = new Set(candidateTitle.split(' ')), b = new Set(wantedTitle.split(' '));
    const common = [...a].filter(word => b.has(word)).length;
    return common ? 3.5 * common / Math.max(a.size, b.size) : 0;
  }
  function lyricsCandidateScore(item, track, requestedTitle) {
    const candidateTitle = lyricsSearchKey(item.trackName || item.name || '');
    const candidateArtist = lyricsSearchKey(item.artistName || '');
    const candidateAlbum = lyricsSearchKey(item.albumName || '');
    const titleKey = lyricsSearchKey(requestedTitle || track.title || track.name || '');
    const artistKey = lyricsSearchKey(track.artist || track.artist_name || '');
    const albumKey = lyricsSearchKey(track.album || track.album_name || '');
    const wordScore = (a, b) => {
      if (!a || !b) return 0;
      if (a === b) return 8;
      if (a.includes(b) || b.includes(a)) return 5;
      const aa = new Set(a.split(' ')), bb = new Set(b.split(' '));
      const common = [...aa].filter(x => bb.has(x)).length;
      return common ? 4 * common / Math.max(aa.size, bb.size) : 0;
    };
    let score = wordScore(candidateTitle, titleKey) * 1.25 + wordScore(candidateArtist, artistKey);
    if (albumKey && candidateAlbum) score += wordScore(candidateAlbum, albumKey) * .35;
    const dur = Number(track.duration), candidateDur = Number(item.duration);
    if (Number.isFinite(dur) && dur > 1 && Number.isFinite(candidateDur) && candidateDur > 1) {
      const delta = Math.abs(dur - candidateDur);
      if (delta <= 2) score += 2.5; else if (delta <= 6) score += 1.4; else if (delta > 18) score -= 1.2;
    }
    if (item.syncedLyrics) score += .2;
    if (item.instrumental) score -= 3;
    return score;
  }
  async function findOnlineLyrics(track) {
    if (!window.auroOnline?.fetchJson) throw new Error('La búsqueda de letras requiere la conexión online.');
    let lyricsRequestCount = 0;
    const fetchLyricsJson = async url => {
      if (lyricsRequestCount > 0) await new Promise(resolve => setTimeout(resolve, 250));
      lyricsRequestCount++;
      return window.auroOnline.fetchJson(url);
    };
    const originalTitle = String(track.title || track.name || '').trim();
    const artistInput = String(track.artist || track.artist_name || '').trim();
    const originalArtist = /^(?:artista desconocido|unknown artist|unknown|desconocido|n\/?a|undefined|null)$/i.test(artistInput) ? '' : artistInput;
    const album = String(track.album || track.album_name || '').trim();
    const duration = Number(track.duration);
    if (!originalTitle) throw new Error('Falta el título de la canción para buscar letras.');
    const getParams = (title, includeAlbum, includeDuration) => {
      const p = new URLSearchParams(); p.set('track_name', title); if (originalArtist) p.set('artist_name', originalArtist);
      if (includeAlbum && album) p.set('album_name', album);
      if (includeDuration && Number.isFinite(duration) && duration > 1 && duration <= 3600) p.set('duration', String(Math.round(duration)));
      return p;
    };
    const titles = lyricsTitleVariants(originalTitle);
    // First try the strict LRCLIB signature match, then retry without duration: the service
    // intentionally requires a very close duration match and tagged files may differ slightly.
    const exactAttempts = originalArtist ? [
      getParams(originalTitle, true, true),
      getParams(originalTitle, true, false),
      getParams(originalTitle, false, false)
    ] : [];
    for (const params of exactAttempts) {
      try {
        const exact = await fetchLyricsJson(`https://lrclib.net/api/get?${params.toString()}`);
        if (exact && (lyricTextValue(exact.plainLyrics) || lyricTextValue(exact.syncedLyrics))) return exact;
      } catch (error) {
        // A 404 is a normal miss; 429/network errors are allowed to fall through to search.
        console.debug('Coincidencia exacta de letras no disponible; probando búsqueda alternativa.', error?.message || error);
      }
    }
    const attempts = [];
    const addStructured = (title, withAlbum) => {
      const params = new URLSearchParams(); params.set('track_name', title); if (originalArtist) params.set('artist_name', originalArtist);
      if (withAlbum && album) params.set('album_name', album);
      attempts.push(`https://lrclib.net/api/search?${params.toString()}`);
    };
    const addQuery = (query) => { const clean = String(query || '').trim(); if (!clean) return; const params = new URLSearchParams({ q: clean }); attempts.push(`https://lrclib.net/api/search?${params.toString()}`); };
    addStructured(originalTitle, true);
    if (titles[1]) addStructured(titles[1], false);
    if (titles[2]) addStructured(titles[2], false);
    addQuery(originalArtist ? `${originalTitle} ${originalArtist}` : originalTitle);
    if (titles[1] && titles[1] !== originalTitle) addQuery(originalArtist ? `${titles[1]} ${originalArtist}` : titles[1]);
    addQuery(originalTitle);
    const allResults = [];
    let lastError = null;
    for (const url of [...new Set(attempts)].slice(0, 6)) {
      try {
        const results = await fetchLyricsJson(url);
        if (Array.isArray(results)) allResults.push(...results);
        if (allResults.some(item => item && (lyricTextValue(item.plainLyrics) || lyricTextValue(item.syncedLyrics)))) {
          const candidates = allResults.filter(item => item && (lyricTextValue(item.plainLyrics) || lyricTextValue(item.syncedLyrics)));
          const ranked = candidates.map(item => ({
            item,
            score: Math.max(...titles.map(title => lyricsCandidateScore(item, track, title))),
            titleFit: Math.max(...titles.map(title => lyricsTitleFit(item, title)))
          })).sort((a,b) => (b.score + b.titleFit * 1.5) - (a.score + a.titleFit * 1.5));
          // Require a credible title match; an artist-only match must never return another track's lyrics.
          if (ranked.length && ranked[0].score >= 5.5 && ranked[0].titleFit >= 2.8) return ranked[0].item;
        }
      } catch (error) { lastError = error; }
    }
    const candidates = allResults.filter(item => item && (lyricTextValue(item.plainLyrics) || lyricTextValue(item.syncedLyrics)));
    const ranked = candidates.map(item => ({
      item,
      score: Math.max(...titles.map(title => lyricsCandidateScore(item, track, title))),
      titleFit: Math.max(...titles.map(title => lyricsTitleFit(item, title)))
    })).sort((a,b)=>(b.score+b.titleFit*1.5)-(a.score+a.titleFit*1.5));
    if (ranked.length && ranked[0].score >= 5.5 && ranked[0].titleFit >= 2.8) return ranked[0].item;
    if (lastError && !allResults.length) {
      if (/HTTP 429/.test(String(lastError.message || lastError))) throw new Error('LRCLIB está limitando temporalmente las búsquedas. Espera un momento y vuelve a intentarlo.');
      throw new Error('No se pudo consultar LRCLIB. Comprueba Internet e inténtalo de nuevo.');
    }
    throw new Error('LRCLIB no encontró una coincidencia suficientemente fiable. Prueba «Buscar letras» otra vez o revisa el título y el artista de los metadatos.');
  }
  async function openLyrics(forceOnline = false, target = 'modal') {
    const localSong = state.currentId ? songById(state.currentId) : null;
    const online = state.onlineCurrentTrack;
    if (!localSong && !online) { showToast('Selecciona una canción para ver sus letras.'); return; }
    const token = ++lyricsRequestToken;
    const immersiveTarget = target === 'immersive';
    const targetContainer = immersiveTarget ? document.getElementById('immersiveLyricsContent') : els.lyricsContent;
    const targetIsOpen = () => immersiveTarget ? (immersiveActive && immersiveLyricsOpen) : Boolean(els.lyricsOverlay?.classList.contains('open'));
    if (!immersiveTarget) { els.lyricsOverlay.classList.add('open'); els.lyricsOverlay.setAttribute('aria-hidden','false'); }
    const title = localSong?.title || online?.name || 'Canción';
    const artist = localSong?.artist || online?.artist_name || 'Artista desconocido';
    if (!immersiveTarget) {
      els.lyricsTitle.textContent = title;
      els.lyricsSubtitle.textContent = `${artist}${localSong?.album ? ` · ${localSong.album}` : (online?.album_name ? ` · ${online.album_name}` : '')}`;
    } else {
      const immersiveTitle = document.getElementById('immersiveLyricsTitle');
      if (immersiveTitle) immersiveTitle.textContent = title;
    }
    let embedded = localSong ? lyricTextValue(localSong.lyrics) : '';
    // Existing libraries may have been imported by older releases that did not read lyric frames.
    // Re-scan the stored audio blob on demand; never replace the audio or the song ID.
    if (!forceOnline && localSong && !embedded) {
      try {
        const audioBlob = await getAudioBlob(localSong.id);
        if (audioBlob instanceof Blob) {
          const recovered = await readEmbeddedLyricsFromBlob(audioBlob);
          if (token !== lyricsRequestToken || !targetIsOpen()) return;
          if (recovered.text) {
            embedded = lyricTextValue(recovered.text);
            localSong.lyrics = embedded;
            localSong.lyricsSource = recovered.source || 'embedded';
            try { await idbRequest(tx(SONG_STORE, 'readwrite').put(localSong)); }
            catch (error) { console.warn('Las letras se encontraron, pero no se pudo guardar el metadato recuperado.', error); }
          }
        }
      } catch (error) { console.debug('No se pudieron recuperar letras locales en esta pista.', error?.message || error); }
    }
    const externalPlain = localSong ? lyricTextValue(localSong.externalPlainLyrics) : '';
    const externalSynced = localSong ? lyricTextValue(localSong.externalSyncedLyrics) : '';
    if (!forceOnline && embedded) {
      const synchronized = /^\s*\[\d{1,2}:\d{2}(?:[.:]\d{1,3})?\]/m.test(embedded);
      const source = localSong?.lyricsSource === 'sidecar' ? 'Letras leídas del archivo .LRC asociado'
        : synchronized ? 'Letras sincronizadas incrustadas en el audio' : 'Letras incrustadas en el archivo de audio';
      displayLyrics(embedded, synchronized, source, targetContainer); return;
    }
    if (!forceOnline && (externalPlain || externalSynced)) { displayLyrics(externalSynced || externalPlain,Boolean(externalSynced),'Letras proporcionadas por LRCLIB',targetContainer); return; }
    if (targetContainer) targetContainer.innerHTML = '<div class="lyrics-loading">♫<span>Buscando letras para esta canción…</span></div>';
    if (immersiveTarget) {
      const status = document.getElementById('immersiveLyricsStatus'); if (status) status.textContent = 'Consultando el catálogo de letras…';
    } else els.lyricsSource.textContent = 'Consultando un catálogo de letras online.';
    try {
      const result = await findOnlineLyrics({title,artist,album:localSong?.album||online?.album_name||'',duration:Number(els.audio.duration)||Number(localSong?.duration)||0});
      if (token !== lyricsRequestToken || !targetIsOpen()) return;
      const synced = lyricTextValue(result.syncedLyrics), plain = lyricTextValue(result.plainLyrics);
      if (!synced && !plain) throw new Error('El catálogo no contiene letras para esta canción.');
      if (localSong) {
        localSong.externalPlainLyrics=plain; localSong.externalSyncedLyrics=synced;
        idbRequest(tx(SONG_STORE,'readwrite').put(localSong)).catch(console.error);
      }
      displayLyrics(synced||plain,Boolean(synced),'Letras proporcionadas por LRCLIB',targetContainer);
    } catch (error) {
      if (token !== lyricsRequestToken) return;
      if (!targetIsOpen()) return;
      if (targetContainer) targetContainer.innerHTML = `<div class="lyrics-empty"><div><strong>No se encontraron letras</strong><p>${escapeHTML(String(error?.message || 'No se pudo conectar con el catálogo.'))}</p><p>Comprueba la conexión a Internet o usa un archivo que tenga letras incrustadas.</p></div></div>`;
      if (immersiveTarget) { const status = document.getElementById('immersiveLyricsStatus'); if (status) status.textContent = 'No hay letras disponibles'; }
      else els.lyricsSource.textContent = 'La búsqueda online no encontró una coincidencia.';
    }
  }

  function renderQueue() {
    // The queue is already validated when restored/imported/edited. Keep the ID
    // list as the source of truth and materialize only the visible virtual window.
    desktopQueueCacheDirty = true;
    const ids = Array.isArray(state.queueIds) ? state.queueIds : [];
    const oldScrollTop = els.queueList.scrollTop;
    const total = ids.length;
    els.queueCount.textContent = String(total);
    if (!total) {
      els.queueList.innerHTML = '<div class="empty-state" style="min-height:180px"><div><div class="empty-icon">☷</div><p>La cola está vacía.</p></div></div>';
      publishDesktopPlayerState(true);
      return;
    }
    const renderItem = (song, index) => { const cover = coverSrc(song); return `<div class="queue-item ${song.id === state.currentId ? 'active' : ''}" data-id="${escapeAttr(song.id)}" draggable="true">${cover ? `<img class="queue-cover" loading="lazy" decoding="async" width="34" height="34" src="${cover}" alt="">` : '<div class="queue-cover"></div>'}<div class="queue-title"><strong>${escapeHTML(song.title)}</strong><span>${escapeHTML(song.artist)}</span></div><span class="queue-number" data-queue-drag-handle="true" title="Arrastra desde el número para reordenar">${index + 1}</span></div>`; };
    if (total > 100) {
      const rowHeight = virtualQueueRowHeight;
      const viewportHeight = Math.max(200, els.queueList.clientHeight || 360);
      const start = Math.max(0, Math.floor(oldScrollTop / rowHeight) - 5);
      const end = Math.min(total, Math.ceil((oldScrollTop + viewportHeight) / rowHeight) + 5);
      const top = start * rowHeight;
      const visibleTracks = ids.slice(start, end).map((id, offset) => ({ song: songById(id), index: start + offset })).filter(entry => entry.song);
      els.queueList.innerHTML = `<div class="virtual-queue-space" style="position:relative;height:${total * rowHeight}px"><div class="virtual-queue-window" style="position:absolute;top:${top}px;left:0;right:0">${visibleTracks.map(({ song, index }) => renderItem(song, index)).join('')}</div></div>`;
      els.queueList.scrollTop = oldScrollTop;
    } else {
      const tracks = ids.map((id, index) => ({ song: songById(id), index })).filter(entry => entry.song);
      els.queueList.innerHTML = tracks.map(({ song, index }) => renderItem(song, index)).join('');
      els.queueList.scrollTop = oldScrollTop;
    }
    els.queueList.querySelectorAll('.queue-item').forEach(item => item.addEventListener('click', () => { if (Date.now() < queueSuppressClickUntil) return; playById(item.dataset.id); }));
    pruneCoverCache();
    publishDesktopPlayerState(true);
  }
  let queueReorderDragState = null;
  let queueSuppressClickUntil = 0;
  function bindQueueReordering() {
    const list = els.queueList;
    list.addEventListener('pointerdown', event => {
      if (event.button !== 0 || queueReorderDragState) return;
      const handle = event.target.closest?.('[data-queue-drag-handle]');
      const row = event.target.closest?.('.queue-item');
      if (!handle || !row || !list.contains(row)) return;
      queueReorderDragState = {
        id: String(row.dataset.id || ''), pointerId: event.pointerId,
        startX: event.clientX, startY: event.clientY, x: event.clientX, y: event.clientY,
        active: false, targetId: '', position: 'before', ghost: null, raf: 0, sourceTitle: row.querySelector('.queue-title strong')?.textContent || 'Canción'
      };
    });
    const updateTarget = drag => {
      list.querySelectorAll('.queue-item.drop-before,.queue-item.drop-after').forEach(row => row.classList.remove('drop-before','drop-after'));
      const hit = document.elementFromPoint(drag.x, drag.y)?.closest?.('.queue-item');
      if (!hit || !list.contains(hit) || !hit.dataset.id || String(hit.dataset.id) === drag.id) { drag.targetId=''; return; }
      const rect = hit.getBoundingClientRect();
      drag.targetId = String(hit.dataset.id);
      drag.position = drag.y >= rect.top + rect.height / 2 ? 'after' : 'before';
      hit.classList.add(drag.position === 'after' ? 'drop-after' : 'drop-before');
    };
    const frame = () => {
      const drag = queueReorderDragState;
      if (!drag || !drag.active) return;
      const rect = list.getBoundingClientRect();
      if (drag.x >= rect.left && drag.x <= rect.right && drag.y >= rect.top && drag.y <= rect.bottom) {
        const edge = Math.min(42, rect.height * .18);
        if (drag.y < rect.top + edge) list.scrollTop -= Math.max(4, Math.round((rect.top + edge - drag.y) * .38));
        else if (drag.y > rect.bottom - edge) list.scrollTop += Math.max(4, Math.round((drag.y - (rect.bottom - edge)) * .38));
        updateTarget(drag);
      }
      drag.raf = requestAnimationFrame(frame);
    };
    window.addEventListener('pointermove', event => {
      const drag = queueReorderDragState;
      if (!drag || event.pointerId !== drag.pointerId) return;
      drag.x = event.clientX; drag.y = event.clientY;
      if (!drag.active && Math.hypot(drag.x - drag.startX, drag.y - drag.startY) >= 6) {
        drag.active = true;
        try { list.setPointerCapture(event.pointerId); } catch {}
        document.body.classList.add('queue-reordering-active');
        const ghost = document.createElement('div'); ghost.className = 'queue-drag-ghost'; ghost.textContent = drag.sourceTitle;
        document.body.appendChild(ghost); drag.ghost = ghost;
        drag.raf = requestAnimationFrame(frame);
      }
      if (!drag.active) return;
      event.preventDefault();
      if (drag.ghost) { drag.ghost.style.left = `${drag.x + 12}px`; drag.ghost.style.top = `${drag.y + 12}px`; }
      updateTarget(drag);
    }, true);
    const finish = event => {
      const drag = queueReorderDragState;
      if (!drag || (event.pointerId !== undefined && event.pointerId !== drag.pointerId)) return;
      if (drag.active) {
        queueSuppressClickUntil = Date.now() + 500;
        updateTarget(drag);
        if (drag.targetId && drag.targetId !== drag.id) reorderQueueItem(drag.id, drag.targetId, drag.position);
        event.preventDefault?.();
        try { if (list.hasPointerCapture?.(drag.pointerId)) list.releasePointerCapture(drag.pointerId); } catch {}
      }
      if (drag.raf) cancelAnimationFrame(drag.raf);
      drag.ghost?.remove();
      list.querySelectorAll('.queue-item.drop-before,.queue-item.drop-after').forEach(row => row.classList.remove('drop-before','drop-after'));
      document.body.classList.remove('queue-reordering-active');
      queueReorderDragState = null;
    };
    window.addEventListener('pointerup', finish, true);
    window.addEventListener('pointercancel', finish, true);
  }
  function reorderQueueItem(sourceId, targetId, position = 'before') {
    const source = String(sourceId || ''), target = String(targetId || '');
    if (!source || !target || source === target || !Array.isArray(state.queueIds)) return false;
    const fromIndex = state.queueIds.findIndex(id => String(id) === source);
    const originalTargetIndex = state.queueIds.findIndex(id => String(id) === target);
    if (fromIndex < 0 || originalTargetIndex < 0) return false;
    const [moving] = state.queueIds.splice(fromIndex, 1);
    const targetAfterRemoval = state.queueIds.findIndex(id => String(id) === target);
    if (targetAfterRemoval < 0) { state.queueIds.splice(Math.min(fromIndex, state.queueIds.length), 0, moving); return false; }
    const insertionIndex = Math.max(0, Math.min(state.queueIds.length, targetAfterRemoval + (position === 'after' ? 1 : 0)));
    state.queueIds.splice(insertionIndex, 0, moving);
    state.queueIndex = state.currentId ? state.queueIds.findIndex(id => String(id) === String(state.currentId)) : -1;
    state.bpmFlowApplied = false;
    if (typeof noteQueueMutation === 'function') noteQueueMutation();
    persistState(); renderQueue();
    const movedIndex = state.queueIds.findIndex(id => String(id) === source);
    if (movedIndex >= 0 && state.queueIds.length > 100) requestAnimationFrame(() => {
      const rowHeight = virtualQueueRowHeight;
      const viewportHeight = Math.max(200, els.queueList.clientHeight || 360);
      els.queueList.scrollTop = Math.max(0, movedIndex * rowHeight - Math.max(0, (viewportHeight - rowHeight) / 2));
      handleVirtualQueueScroll();
    });
    publishDesktopPlayerState(true, true);
    preloadNextTrack();
    return true;
  }
  function consumePlayNextId(id) {
    const key = String(id || '');
    if (!key || !Array.isArray(state.playNextIds) || !state.playNextIds.length) return;
    state.playNextIds = state.playNextIds.filter(queuedId => String(queuedId) !== key);
  }
  // 1.9.89: playSongNext es deliberadamente autocontenida (solo usa state y los callbacks inyectados).
  // La prioridad vive en el propio orden de state.queueIds; state.playNextIds solo recuerda el
  // tramo consecutivo tras la pista actual para mantener el orden de selección (A → D → C → B).
  function playSongNext(id) {
    const source = String(id || '');
    if (!source || !songById(source)) { showToast('La canción ya no está disponible en la biblioteca.'); return false; }
    if (source === String(state.currentId || '')) { showToast('Esa canción ya es la pista actual.'); return false; }

    const current = String(state.currentId || '');
    const queue = state.queueIds.filter(queueId => songById(queueId) && String(queueId) !== source);
    if (current && !queue.some(queueId => String(queueId) === current)) queue.unshift(state.currentId);
    const currentIndex = current ? queue.findIndex(queueId => String(queueId) === current) : -1;
    const pending = new Set((Array.isArray(state.playNextIds) ? state.playNextIds : []).map(String));
    const run = [];
    for (let index = Math.max(0, currentIndex + 1); index < queue.length && pending.has(String(queue[index])); index++) run.push(String(queue[index]));
    const insertionIndex = (currentIndex >= 0 ? currentIndex + 1 : 0) + run.length;
    queue.splice(insertionIndex, 0, source);
    state.queueIds = queue;
    state.playNextIds = [...run, source];
    state.queueIndex = current ? queue.findIndex(queueId => String(queueId) === current) : -1;
    state.bpmFlowApplied = false;
    persistState(); renderQueue(); publishDesktopPlayerState(true, true); preloadNextTrack();
    showToast('La canción se reproducirá después de la pista actual.');
    return true;
  }
  function moveQueueSongAfterCurrent(id) { return playSongNext(id); }
  // ---- 1.9.89: una única fuente de verdad para "cuál es la siguiente pista" ----
  // El orden REAL lo define state.queueIds + state.currentId. state.playNextIds solo recuerda
  // qué pistas consecutivas tras la actual fueron pedidas con "Reproducir siguiente".
  function syncQueueIndex() {
    if (!Array.isArray(state.queueIds)) state.queueIds = [];
    const current = state.currentId ? String(state.currentId) : '';
    if (!current) return;
    if (String(state.queueIds[state.queueIndex] ?? '') !== current) state.queueIndex = state.queueIds.findIndex(id => String(id) === current);
  }
  function dedupeQueueIds() {
    if (!Array.isArray(state.queueIds)) { state.queueIds = []; return; }
    const seen = new Set(), unique = [];
    for (const id of state.queueIds) { const key = String(id); if (seen.has(key)) continue; seen.add(key); unique.push(id); }
    if (unique.length !== state.queueIds.length) state.queueIds = unique;
  }
  function priorityRunAfter(queue, currentIndex) {
    const pending = new Set((Array.isArray(state.playNextIds) ? state.playNextIds : []).map(String));
    const run = [];
    for (let index = Math.max(0, currentIndex + 1); index < queue.length && pending.has(String(queue[index])); index++) run.push(queue[index]);
    return run;
  }
  function reconcilePlayNextIds() {
    syncQueueIndex();
    state.playNextIds = priorityRunAfter(state.queueIds, state.currentId ? state.queueIndex : -1).map(String);
  }
  // Una precarga solo es válida si coincide con la siguiente pista actual y gapless está activo.
  function invalidateStalePreload() {
    if (transitionTimer || transitionInFlight) return;
    const deck = inactiveAudioDeck();
    const wanted = state.gaplessEnabled && !state.onlineCurrentTrack ? String(getNextQueueId() || '') : '';
    if (pendingPreloadId && pendingPreloadId !== wanted) { preloadLoadToken++; pendingPreloadId = null; }
    if (deck && deck !== els.audio && deck.dataset.preloadId && deck.dataset.preloadId !== wanted) { preloadLoadToken++; pendingPreloadId = null; clearDeckAudio(deck); }
  }
  function noteQueueMutation() { dedupeQueueIds(); reconcilePlayNextIds(); invalidateStalePreload(); }

  function revealCurrentQueueItem() {
    const queueOpen = state.interfaceMode === 'premium' ? Boolean(state.premiumQueueOpen) : Boolean(state.playlistOpen);
    if (!queueOpen || !state.currentId || !els.queueList || !state.queueIds.length) return;
    const index = state.queueIds.findIndex(id => String(id) === String(state.currentId));
    if (index < 0) return;
    if (state.queueIds.length > 100) {
      const rowHeight = virtualQueueRowHeight;
      const viewportHeight = Math.max(200, els.queueList.clientHeight || 360);
      const target = Math.max(0, index * rowHeight - Math.max(0, (viewportHeight - rowHeight) / 2));
      if (Math.abs(els.queueList.scrollTop - target) > 5) {
        els.queueList.scrollTop = target;
        renderQueue();
      }
    }
    requestAnimationFrame(() => {
      const currentRow = [...els.queueList.querySelectorAll('.queue-item')]
        .find(row => String(row.dataset.id) === String(state.currentId));
      if (!currentRow) return;
      const listRect = els.queueList.getBoundingClientRect();
      const rowRect = currentRow.getBoundingClientRect();
      if (rowRect.top < listRect.top || rowRect.bottom > listRect.bottom) {
        els.queueList.scrollTop += rowRect.top - listRect.top - Math.max(0, (els.queueList.clientHeight - rowRect.height) / 2);
      }
    });
  }
  // ---- Movimiento propio de ßetaPremium (1.9.80): clases temporales que activan animaciones CSS ----
  let premiumMotionCoverId = '', premiumMotionTimers = {};
  function premiumMotionPulse(cls, ms) {
    const body = document.body; if (!body.classList.contains('interface-premium') || state.performanceMode || !state.animationsEnabled) return;
    clearTimeout(premiumMotionTimers[cls]); body.classList.remove(cls); void body.offsetWidth; body.classList.add(cls);
    premiumMotionTimers[cls] = setTimeout(() => body.classList.remove(cls), ms);
  }
  function premiumMotionOnTrack(id) { if (id && id !== premiumMotionCoverId) { premiumMotionCoverId = id; premiumMotionPulse('premium-cover-swap', 900); } }
  document.addEventListener('click', event => { if (event.target.closest?.('.tab-btn')) premiumMotionPulse('premium-view-enter', 1000); }, true);

  function updateNowPlaying(){
    premiumMotionOnTrack(state.currentId); syncNowPlaylistButton(); syncNowActionsButton();
    const online = state.onlineCurrentTrack || null;
    const localSong = online ? null : songById(state.currentId);
    const cover = online ? (online.album_image || online.image || '') : coverSrc(localSong);
    const trackKey = online
      ? `online:${online.id || online.url || `${online.name || ''}|${online.artist_name || ''}`}`
      : (localSong ? `local:${localSong.id}` : 'none');

    // Invalidate pending palette reads whenever the track changes, so a late image
    // decode from the previous song cannot repaint the new track's accent.
    if (state._nowPlayingThemeTrackKey !== trackKey) {
      state._nowPlayingThemeTrackKey = trackKey;
      swagCoverAccentToken++; winCoverAccentToken++; winUiCoverAccentToken++;
      state._coverAccent = DESIGN_PALETTE.orange;
      state._swagCoverAccent = SWAG_PALETTE.violet; state._swagCoverSourceKey = null;
      state._winCoverAccent = WIN_PALETTE.cyan; state._winCoverSourceKey = null;
      state._winUiCoverAccent = WINUI_PALETTE.violet; state._winUiCoverSourceKey = null;
    }

    if (online) {
      const t = online;
      els.nowTitle.textContent=t.name||'Canción online'; els.nowArtist.textContent=t.artist_name||'Artista desconocido';
      els.nowAlbum.textContent=t.album_name||'ẞeta Online'; els.qualityPill.textContent='ONLINE';
      els.nowFavoriteBtn.disabled=true; els.nowFavoriteBtn.classList.remove('active'); els.nowFavoriteBtn.textContent='♡';
      if (cover) { if (els.coverArt.getAttribute('src') !== cover) els.coverArt.src=cover; els.coverArt.hidden=false; els.coverFallback.hidden=true; }
      else { els.coverArt.removeAttribute('src'); els.coverArt.removeAttribute('srcset'); els.coverArt.hidden=true; els.coverFallback.hidden=false; }
      applyCoverAccentIfNeeded(); syncWinUiPlayerSummary(); updateOnlineBackground(t);
      try{if('mediaSession' in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:t.name||'',artist:t.artist_name||'',album:t.album_name||'ẞeta Online',artwork:cover?[{src:cover}]:[]});}catch{}
      applyPremiumCoverTint(); refreshPremiumAlbumUi();
      if (immersiveActive) { syncImmersiveTrack(); if (immersivePlaylistOpen) renderImmersivePlaylist(); if (immersiveLyricsOpen) refreshImmersiveLyricsForTrack(); }
      return;
    }

    els.nowFavoriteBtn.disabled=false;
    if (!localSong) {
      els.nowTitle.textContent='Ninguna canción seleccionada'; els.nowArtist.textContent='Añade tus archivos de audio para comenzar';
      els.nowAlbum.textContent='Biblioteca local'; els.coverArt.removeAttribute('src'); els.coverArt.removeAttribute('srcset');
      els.coverArt.hidden=true; els.coverFallback.hidden=false; els.nowFavoriteBtn.classList.remove('active');
      applyCoverAccentIfNeeded(); updateBackground(null); syncWinUiPlayerSummary(); applyPremiumCoverTint(); refreshPremiumAlbumUi();
      if (immersiveActive) { syncImmersiveTrack(); if (immersivePlaylistOpen) renderImmersivePlaylist(); if (immersiveLyricsOpen) refreshImmersiveLyricsForTrack(); }
      return;
    }
    const song=localSong;
    els.nowTitle.textContent=song.title; els.nowArtist.textContent=song.artist; els.nowAlbum.textContent=song.album;
    els.qualityPill.textContent=extensionOf(song.name).toUpperCase();
    if (cover) { if (els.coverArt.getAttribute('src') !== cover) els.coverArt.src=cover; els.coverArt.hidden=false; els.coverFallback.hidden=true; }
    else { els.coverArt.removeAttribute('src'); els.coverArt.removeAttribute('srcset'); els.coverArt.hidden=true; els.coverFallback.hidden=false; }
    // Always refresh cover-derived accents for the newly selected song; fallback
    // palettes are explicit when the artwork is absent, never inherited.
    applyCoverAccentIfNeeded(); updateBackground(song);
    syncWinUiPlayerSummary(); els.nowFavoriteBtn.classList.toggle('active',Boolean(song.favorite));
    els.nowFavoriteBtn.textContent=song.favorite?'♥':'♡';
    try{if('mediaSession' in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:song.title,artist:song.artist,album:song.album});}}catch{}
    applyPremiumCoverTint(); refreshPremiumAlbumUi();
    if (immersiveActive) { syncImmersiveTrack(); if (immersivePlaylistOpen) renderImmersivePlaylist(); if (immersiveLyricsOpen) refreshImmersiveLyricsForTrack(); }
    if(document.hidden && typeof Notification!=='undefined' && Notification.permission==='granted'){new Notification('ẞetaMusic',{body:`${song.title} — ${song.artist}`});}
  }

  function createSecondaryDeck(){
    if(secondaryAudio)return;
    secondaryAudio=new Audio(); secondaryAudio.preload='auto'; secondaryAudio.volume=1; secondaryAudio.style.display='none'; secondaryAudio.setAttribute('aria-hidden','true');
    document.body.appendChild(secondaryAudio);
    secondaryAudio.addEventListener('play',()=>{if(els.audio===secondaryAudio){setPlayButtonState(true);resumeAudioContextIfNeeded();}});
    secondaryAudio.addEventListener('pause',()=>{if(els.audio===secondaryAudio){setPlayButtonState(false);resumeAudioContextIfNeeded();}});
    secondaryAudio.addEventListener('error',()=>{if(els.audio===secondaryAudio)showToast('Este archivo no se puede reproducir.');});
    secondaryAudio.addEventListener('timeupdate',()=>{if(els.audio===secondaryAudio)onTimeUpdate();});
    secondaryAudio.addEventListener('loadedmetadata',()=>{if(els.audio===secondaryAudio)onMetadataLoaded();});
    secondaryAudio.addEventListener('ended',async()=>{if(els.audio===secondaryAudio&&!transitionTimer&&!transitionInFlight)await handleEnded();});
  }
  function activeAudio(){return els.audio;}
  function deckForAudio(el){return el===secondaryAudio?'secondary':'primary';}
  function deckGainForAudio(el){return el===secondaryAudio?secondaryDeckGain:primaryDeckGain;}
  function setDeckActive(el){els.audio=el;activeDeck=el===secondaryAudio?'secondary':'primary';}
  function clearDeckAudio(deck) {
    if (!deck) return;
    deck.pause();
    if (deck.dataset.objectUrl) { URL.revokeObjectURL(deck.dataset.objectUrl); delete deck.dataset.objectUrl; }
    delete deck.dataset.preloadId;
    delete deck.dataset.currentSongId;
    deck.removeAttribute('src');
    deck.load();
  }
  function stopSecondary(){if(!secondaryAudio)return;clearDeckAudio(secondaryAudio);}
  async function setCurrentTrack(id, { autoplay = false, restoreTime = 0 } = {}) {
    const song = songById(id);
    if (!song) return;
    const loadToken = ++currentLoadToken;
    transitionToken++;
    if (transitionTimer) { clearTimeout(transitionTimer); transitionTimer = null; }
    state.currentId = id;
    consumePlayNextId(id);
    if (state.interfaceMode === 'premium' && state.view === 'albums') {
      const selectedTrack = songById(id);
      if (selectedTrack && state.albumDetail && !premiumAlbumMatches(selectedTrack, state.albumDetail.album, state.albumDetail.artist)) {
        state.albumDetail = { album: selectedTrack.album || 'Álbum desconocido', artist: selectedTrack.artist || 'Artista desconocido' };
      }
    }
    lastCountedPlayId = null;
    lastListenPosition = Number(restoreTime) || 0;
    setPlayButtonState(false);
    els.seekBar.value = '0';
    updateSeekFill(0);
    state.queueIndex = state.queueIds.indexOf(id);
    if (state.queueIndex < 0) {
      state.queueIds = state.library.map(item => item.id);
      state.queueIndex = state.queueIds.indexOf(id);
    }

    // The in-memory library stores metadata only. Retrieve only the selected audio file.
    const audioBlob = await getAudioBlob(id);
    if (loadToken !== currentLoadToken) return;
    if (!(audioBlob instanceof Blob)) {
      showToast('No se pudo leer el archivo de audio de esta canción.');
      return;
    }
    await updateBackground(song);
    if (loadToken !== currentLoadToken) return;
    const idleDeck = inactiveAudioDeck();
    if (idleDeck && idleDeck !== els.audio) clearDeckAudio(idleDeck);
    releaseAudioUrl();
    delete els.audio.dataset.preloadId;
    const objectUrl = URL.createObjectURL(audioBlob);
    els.audio.dataset.objectUrl = objectUrl;
    els.audio.dataset.currentSongId = String(id);
    els.audio.src = objectUrl;
    els.audio.preload = 'metadata';
    els.audio.load();
    state.resumeTime = restoreTime || 0;
    updateNowPlaying(); renderQueue(); renderLibrary(); persistState({ resumeTime: state.resumeTime });
    if (autoplay) {
      try {
        await ensureAudioGraph(); await resumeContext();
        if (loadToken !== currentLoadToken) return;
        if (state.fadeInEnabled) {
          const gain = deckGainForAudio(els.audio);
          if (gain) { gain.gain.cancelScheduledValues(audioContext.currentTime); gain.gain.setValueAtTime(0, audioContext.currentTime); gain.gain.linearRampToValueAtTime(1, audioContext.currentTime + state.fadeInSeconds); }
        }
        await els.audio.play();
      } catch (error) { console.debug(error); }
    }
    if (loadToken === currentLoadToken) preloadNextTrack();
  }
  function releaseAudioUrl() {
    if (els.audio.dataset.objectUrl) { URL.revokeObjectURL(els.audio.dataset.objectUrl); delete els.audio.dataset.objectUrl; }
  }
  function getNextQueueId() { syncQueueIndex(); if (!state.queueIds.length) return null; let next = state.queueIndex + 1; if (next >= state.queueIds.length) { if (state.repeat === 'all' || state.shuffle) next = 0; else return null; } return state.queueIds[next] || null; }
  function inactiveAudioDeck() { const primary = document.getElementById('audio'); return els.audio === secondaryAudio ? primary : secondaryAudio; }
  function findPreloadedDeck(id) { const wanted = String(id); return [document.getElementById('audio'), secondaryAudio].find(deck => deck && deck !== els.audio && deck.dataset.preloadId === wanted && deck.dataset.objectUrl) || null; }
  async function preloadNextTrack() {
    invalidateStalePreload();
    if (!state.gaplessEnabled || !secondaryAudio || transitionTimer || transitionInFlight || state.onlineCurrentTrack) return;
    const nextId = getNextQueueId();
    if (!nextId || nextId === state.currentId) return;
    const deck = inactiveAudioDeck();
    if (!deck || deck === els.audio) return;
    const wanted = String(nextId);
    if (deck.dataset.preloadId === wanted && deck.dataset.objectUrl && deck.getAttribute('src')) return;
    if (pendingPreloadId === wanted) return;
    pendingPreloadId = wanted;
    const requestToken = ++preloadLoadToken;
    clearDeckAudio(deck);
    let audioBlob;
    try { audioBlob = await getAudioBlob(nextId); } catch (error) { console.warn('No se pudo preparar la siguiente pista.', error); }
    if (requestToken !== preloadLoadToken) { if (pendingPreloadId === wanted) pendingPreloadId = null; return; }
    if (pendingPreloadId === wanted) pendingPreloadId = null;
    if (!(audioBlob instanceof Blob) || !state.gaplessEnabled || transitionTimer || transitionInFlight || getNextQueueId() !== nextId || inactiveAudioDeck() !== deck) return;
    const url = URL.createObjectURL(audioBlob);
    deck.preload = 'auto';
    deck.dataset.objectUrl = url;
    deck.dataset.preloadId = wanted;
    deck.src = url;
    deck.load();
  }
  async function playLibraryTrack(id) {
    if (!songById(id)) return;
    // Applying a BPM Flow is a temporary ordering for the existing queue. A new
    // selection from the library starts a normal library-order queue again;
    // clicking the current song keeps the usual play/pause behavior.
    if (String(id) !== String(state.currentId) && state.bpmFlowApplied) {
      state.queueIds = state.library.map(song => song.id);
      state.queueIndex = state.queueIds.findIndex(queueId => String(queueId) === String(id));
      state.shuffle = false;
      state.bpmFlowApplied = false;
      updateControls();
      await setCurrentTrack(id, { autoplay: true });
      renderQueue();
      persistState();
      showToast('Cola normal restablecida.');
      return;
    }
    await playById(id);
  }
  async function playById(id){state.onlineCurrentTrack=null;state.onlineCurrentIndex=-1;if(String(id)===String(state.currentId))return togglePlay();await setCurrentTrack(id,{autoplay:true});}
  async function togglePlay(){if(state.onlineCurrentTrack){try{if(els.audio.paused)await els.audio.play();else els.audio.pause();}catch(e){console.error(e);showToast('No se pudo reproducir la pista online.');}return;}if(!state.currentId){if(state.library[0])await setCurrentTrack(state.library[0].id,{autoplay:true});else showToast('Añade una canción primero.');return;}try{await ensureAudioGraph();await resumeContext();if(els.audio.paused){if(typeof Notification!=='undefined'&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});const g=deckGainForAudio(els.audio);if(g&&state.fadeInEnabled){const now=audioContext.currentTime;g.gain.cancelScheduledValues(now);g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(1,now+state.fadeInSeconds);}await els.audio.play();}else if(state.fadeOutEnabled&&deckGainForAudio(els.audio)){await fadePause();}else els.audio.pause();}catch(e){console.error(e);showToast('No se pudo iniciar la reproducción.');}}
  async function fadePause(){const g=deckGainForAudio(els.audio);const d=Math.max(0,Number(state.fadeOutSeconds)||0);if(!g||!d){els.audio.pause();return;}const now=audioContext.currentTime;g.gain.cancelScheduledValues(now);g.gain.setValueAtTime(g.gain.value,now);g.gain.linearRampToValueAtTime(0,now+d);await new Promise(r=>setTimeout(r,d*1000));if(els.audio.paused)return;els.audio.pause();g.gain.setValueAtTime(1,audioContext.currentTime);}

  async function playNext(userRequested=false,retries=2){
    if(state.onlineCurrentTrack){ await playNextOnline(); return; }
    if(userRequested&&transitionTimer){clearTimeout(transitionTimer);transitionTimer=null;transitionToken++;crossfadeStartedForId=null;const fadingDeck=inactiveAudioDeck();if(fadingDeck&&fadingDeck!==els.audio)clearDeckAudio(fadingDeck);const activeGain=deckGainForAudio(els.audio);if(activeGain&&audioContext){const t=audioContext.currentTime;activeGain.gain.cancelScheduledValues(t);activeGain.gain.setValueAtTime(1,t);}}
    if(!state.queueIds.length)return;
    if(state.repeat==='one'&&!userRequested){els.audio.currentTime=0;await els.audio.play().catch(()=>{});return;}
    const nextId=getNextQueueId();if(!nextId)return;
    if(!userRequested&&state.crossfadeEnabled&&Number(state.crossfadeSeconds)>0&&Number(els.audio.duration)>0){await crossfadeTo(nextId);return;}
    const preloadedDeck=state.gaplessEnabled?findPreloadedDeck(nextId):null;
    if(preloadedDeck){
      const oldAudio=els.audio;
      try{await ensureAudioGraph();await resumeContext();}catch{}
      if(getNextQueueId()!==nextId){if(retries>0)await playNext(userRequested,retries-1);return;}
      preloadedDeck.pause();
      try{preloadedDeck.currentTime=0;}catch{}
      setDeckActive(preloadedDeck);
      try{await preloadedDeck.play();}
      catch(error){setDeckActive(oldAudio);console.warn('El audio precargado no pudo iniciarse; se recarga la pista.',error);await setCurrentTrack(nextId,{autoplay:true});return;}
      if(getNextQueueId()!==nextId){preloadedDeck.pause();setDeckActive(oldAudio);clearDeckAudio(preloadedDeck);if(retries>0)await playNext(userRequested,retries-1);return;}
      state.currentId=nextId;state.queueIndex=state.queueIds.indexOf(nextId);consumePlayNextId(nextId);lastCountedPlayId=null;lastListenPosition=0;crossfadeStartedForId=null;state.resumeTime=0;
      const now=audioContext?.currentTime||0,oldGain=deckGainForAudio(oldAudio),newGain=deckGainForAudio(preloadedDeck);
      if(oldGain){oldGain.gain.cancelScheduledValues(now);oldGain.gain.setValueAtTime(0,now);}
      if(newGain){newGain.gain.cancelScheduledValues(now);newGain.gain.setValueAtTime(1,now);}
      clearDeckAudio(oldAudio);
      delete preloadedDeck.dataset.preloadId;
      updateNowPlaying();renderQueue();renderLibrary();persistState({resumeTime:0});preloadNextTrack();return;
    }
    await setCurrentTrack(nextId,{autoplay:true});
  }
  function playPrevious(){if(state.onlineCurrentTrack){playPreviousOnline();return;}if(!state.queueIds.length)return;if(els.audio.currentTime>3){els.audio.currentTime=0;return;}const index=state.queueIndex<=0?state.queueIds.length-1:state.queueIndex-1;if(state.repeat==='off'&&!state.shuffle&&state.queueIndex<=0)return;setCurrentTrack(state.queueIds[index],{autoplay:true});}
  async function handleEnded(){if(state.onlineCurrentTrack){await playNextOnline();return;}if(state.repeat==='one'){els.audio.currentTime=0;await els.audio.play().catch(()=>{});return;}await playNext(false);}
  // 1.9.89: el destino del crossfade se revalida tras cada await; si la cola cambió mientras se
  // preparaba la transición se descarta la pista obsoleta y se reinicia hacia la siguiente real.
  async function crossfadeTo(nextId, depth = 0) {
    transitionInFlight = true;
    try {
      const outcome = await crossfadeToStep(nextId);
      if (outcome === 'stale' && depth < 3) {
        const fresh = getNextQueueId();
        if (fresh && String(fresh) !== String(nextId)) await crossfadeTo(fresh, depth + 1);
      }
    } finally { if (depth === 0) transitionInFlight = false; }
    if (depth === 0 && !transitionTimer && !state.onlineCurrentTrack && els.audio && els.audio.ended) await handleEnded();
  }
  async function crossfadeToStep(nextId){
    const stillNext=()=>String(getNextQueueId()||'')===String(nextId);
    const startingSongId=state.currentId;
    const nextSong=songById(nextId);if(!nextSong){await setCurrentTrack(nextId,{autoplay:true});return;}
    await ensureAudioGraph();await resumeContext();
    if(state.currentId!==startingSongId)return;
    if(!stillNext())return 'stale';
    const token=++transitionToken, oldAudio=els.audio, newAudio=oldAudio===secondaryAudio?document.getElementById('audio'):secondaryAudio;
    if(!newAudio){await setCurrentTrack(nextId,{autoplay:true});return;}
    const preloaded=newAudio.dataset.preloadId===String(nextId)&&Boolean(newAudio.dataset.objectUrl);
    if(!preloaded){clearDeckAudio(newAudio);const audioBlob=await getAudioBlob(nextId);if(!(audioBlob instanceof Blob)){await setCurrentTrack(nextId,{autoplay:true});return;}if(token!==transitionToken){if(newAudio!==els.audio)clearDeckAudio(newAudio);return;}if(!stillNext()){clearDeckAudio(newAudio);return 'stale';}const url=URL.createObjectURL(audioBlob);newAudio.dataset.objectUrl=url;newAudio.dataset.preloadId=String(nextId);newAudio.preload='auto';newAudio.src=url;}
    newAudio.currentTime=0;newAudio.volume=1;if(!preloaded)newAudio.load();
    const oldGain=deckGainForAudio(oldAudio),newGain=deckGainForAudio(newAudio);if(!oldGain||!newGain){await setCurrentTrack(nextId,{autoplay:true});return;}
    const now=audioContext.currentTime,d=Math.max(0.5,Math.min(12,Number(state.crossfadeSeconds)||5));
    newGain.gain.cancelScheduledValues(now);oldGain.gain.cancelScheduledValues(now);newGain.gain.setValueAtTime(0,now);oldGain.gain.setValueAtTime(Math.max(0,oldGain.gain.value),now);
    try{await newAudio.play();}catch(e){await setCurrentTrack(nextId,{autoplay:true});return;}
    if(token!==transitionToken){if(newAudio!==els.audio)clearDeckAudio(newAudio);return;}
    if(!stillNext()){newAudio.pause();clearDeckAudio(newAudio);newGain.gain.cancelScheduledValues(audioContext.currentTime);newGain.gain.setValueAtTime(0,audioContext.currentTime);return 'stale';}
    // Switch metadata/UI as soon as the incoming deck actually starts, while audio crossfade continues.
    state.currentId=nextId; state.queueIndex=state.queueIds.indexOf(nextId); consumePlayNextId(nextId); lastCountedPlayId=null; lastListenPosition=0; state.resumeTime=0; setDeckActive(newAudio); crossfadeStartedForId=String(nextId);
    updateNowPlaying(); renderQueue(); renderLibrary(); setPlayButtonState(true); persistState({resumeTime:0});
    newGain.gain.linearRampToValueAtTime(1,now+d);oldGain.gain.linearRampToValueAtTime(0,now+d);
    transitionTimer=setTimeout(async()=>{
      if(token!==transitionToken)return;
      clearDeckAudio(oldAudio);
      crossfadeStartedForId=null;
      const activeGain=deckGainForAudio(newAudio);if(activeGain)activeGain.gain.setValueAtTime(1,audioContext.currentTime);
      transitionTimer=null;setPlayButtonState(!newAudio.paused);persistState({resumeTime:Number(newAudio.currentTime)||0});preloadNextTrack();
    },d*1000+40);
  }
  function resumeContext(){return audioContext?.state==='suspended'?audioContext.resume():Promise.resolve();}
  function toggleShuffle(){state.shuffle=!state.shuffle;state.bpmFlowApplied=false;const priorityBeforeShuffle=(Array.isArray(state.playNextIds)?state.playNextIds:[]).map(String).filter(id=>songById(id));state.playNextIds=[];const current=state.currentId;state.queueIds=state.shuffle?(current?[current,...smartShuffledIds(state.library.map(s=>s.id).filter(id=>id!==current))]:smartShuffledIds(state.library.map(s=>s.id))):state.library.map(s=>s.id);state.queueIndex=current?state.queueIds.indexOf(current):-1;if(current&&priorityBeforeShuffle.length){const keep=new Set(priorityBeforeShuffle.filter(id=>id!==String(current)));const rest=state.queueIds.filter(id=>!keep.has(String(id)));const at=rest.findIndex(id=>String(id)===String(current));const ordered=priorityBeforeShuffle.filter(id=>keep.has(id));rest.splice(at+1,0,...ordered);state.queueIds=rest;state.queueIndex=at;state.playNextIds=ordered;}invalidateStalePreload();renderQueue();updateControls();persistState();preloadNextTrack();showToast(state.shuffle?'Aleatorio activado':'Aleatorio desactivado');}
  function cycleRepeat(){state.repeat=state.repeat==='off'?'all':state.repeat==='all'?'one':'off';updateControls();persistState();publishDesktopPlayerState(true);showToast(state.repeat==='off'?'Repetición desactivada':state.repeat==='all'?'Repetir lista':'Repetir canción');}
  function updateControls(){els.shuffleBtn.classList.toggle('active',state.shuffle);els.repeatBtn.classList.toggle('active',state.repeat!=='off');els.repeatBtn.textContent=state.repeat==='one'?'↻1':'↻';}
  function updatePanelVisibility(animate = true){
    if(state.interfaceMode==='premium'){
      const open=Boolean(state.premiumQueueOpen);
      document.body.classList.toggle('premium-queue-open',open);
      els.togglePlaylist.title=open?'Ocultar cola':'Mostrar cola';
      els.togglePlaylist.setAttribute('aria-pressed',String(open));
      els.togglePlaylist.setAttribute('aria-expanded',String(open));
      els.togglePlaylist.classList.toggle('active',open);
      const rail=document.getElementById('premiumQueueRail');
      if(rail)rail.setAttribute('aria-hidden',String(!open));
      if(els.playlistPanel)els.playlistPanel.style.display=open?'':'none';
      return;
    }
    const layout = document.querySelector('.content-layout');
    const stack = document.querySelector('.side-stack');
    const panel = els.playlistPanel;
    const body = document.body;
    const token = ++queueAnimationToken;
    clearTimeout(queueAnimationTimer);
    if(!panel || !layout){ return; }
    const modern = state.interfaceMode === 'modern';
    body.classList.toggle('swag-queue-hidden', state.interfaceMode === 'swag' && !state.playlistOpen);
    body.classList.toggle('win-queue-hidden', state.interfaceMode === 'win' && !state.playlistOpen);
    body.classList.toggle('winui-queue-hidden', state.interfaceMode === 'winui' && !state.playlistOpen);
    body.classList.remove('supr-queue-hidden');

    // Keep the queue toggle and the visual state in sync for keyboard/screen-reader users.
    els.togglePlaylist.title = state.playlistOpen ? 'Ocultar cola' : 'Mostrar cola';
    els.togglePlaylist.setAttribute('aria-pressed', String(state.playlistOpen));
    els.togglePlaylist.setAttribute('aria-expanded', String(state.playlistOpen));
    els.togglePlaylist.classList.toggle('active', state.playlistOpen);
    if (stack) stack.setAttribute('aria-hidden', state.playlistOpen ? 'false' : 'true');

    if(!animate){
      body.classList.remove('modern-queue-transitioning','modern-queue-opening','modern-queue-closing');
      body.classList.toggle('modern-queue-hidden', modern && !state.playlistOpen);
      panel.classList.remove('queue-closing','queue-opening','queue-reveal');
      layout.classList.remove('queue-opening','queue-closing');
      if(state.playlistOpen){
        panel.style.display='';
        layout.classList.remove('queue-hidden');
      } else {
        layout.classList.add('queue-hidden');
        panel.style.display='none';
      }
      return;
    }

    body.classList.add('modern-queue-transitioning');
    if(state.playlistOpen){
      // The canvas contracts smoothly as the queue slides back into view.
      body.classList.remove('modern-queue-hidden','modern-queue-closing');
      if (modern) body.classList.add('modern-queue-opening');
      else body.classList.remove('modern-queue-opening');
      panel.style.display='';
      layout.classList.remove('queue-hidden','queue-closing');
      panel.classList.remove('queue-closing','queue-reveal','queue-opening');
      // Force a clean start frame so repeated rapid clicks never leave a stale transition.
      void panel.offsetWidth;
      layout.classList.add('queue-opening');
      panel.classList.add('queue-opening');
      requestAnimationFrame(()=>{
        if(token!==queueAnimationToken)return;
        panel.classList.add('queue-reveal');
      });
      queueAnimationTimer=setTimeout(()=>{
        if(token!==queueAnimationToken)return;
        panel.classList.remove('queue-opening','queue-reveal');
        layout.classList.remove('queue-opening');
        body.classList.remove('modern-queue-transitioning','modern-queue-opening');
      },modern ? 680 : 620);
    } else {
      // Let the inspector visibly sweep away while the central canvas gains its space.
      // .modern-queue-closing keeps the panel visible until its motion has completed.
      body.classList.toggle('modern-queue-hidden', modern);
      body.classList.toggle('modern-queue-closing', modern);
      body.classList.remove('modern-queue-opening');
      panel.classList.remove('queue-opening','queue-reveal');
      layout.classList.remove('queue-opening');
      panel.classList.add('queue-closing');
      layout.classList.add('queue-closing');
      queueAnimationTimer=setTimeout(()=>{
        if(token!==queueAnimationToken)return;
        layout.classList.add('queue-hidden');
        panel.style.display='none';
        panel.classList.remove('queue-closing');
        layout.classList.remove('queue-closing');
        body.classList.remove('modern-queue-transitioning','modern-queue-closing');
      },modern ? 490 : 300);
    }
  }
  function updateStats(){const favorites=state.library.filter(s=>s.favorite).length;els.libraryStatus.textContent=`${state.library.length} canción${state.library.length===1?'':'es'} local${state.library.length===1?'':'es'}`;els.statsStatus.textContent=`${favorites} favorita${favorites===1?'':'s'} · ${state.playlists.length} playlist${state.playlists.length===1?'':'s'}`;}
  function setVolume(value){state.volume=clamp(value,0,1);els.audio.volume=1;if(secondaryAudio)secondaryAudio.volume=1;if(audioGraphReady)applyAudioSettings();else if(masterGain)updateMasterGain();els.volumeBar.value=String(state.volume);els.volumeBar.style.setProperty('--volume-progress',`${state.volume*100}%`);els.volumeLabel.textContent=`${Math.round(state.volume*100)}%`;publishDesktopPlayerState(true);}
  async function toggleFavorite(id){const song=songById(id);if(!song)return;song.favorite=!song.favorite;await idbRequest(tx(SONG_STORE,'readwrite').put(song));renderAll();showToast(song.favorite?'Añadida a favoritas':'Quitada de favoritas');}
  function addCurrentSongToPlaylist() {
    if (state.onlineCurrentTrack) { showToast('Las pistas online no se pueden guardar en playlists locales.'); return; }
    if (state.currentId && songById(state.currentId)) { openPlaylistPicker(state.currentId); return; }
    showToast('Selecciona una canción primero.');
  }
  function addToQueue(id) { if (!songById(id)) return; if (!state.queueIds.includes(id)) state.queueIds.push(id); renderQueue(); persistState(); showToast('Añadida a la cola.'); }
  function clearQueue() { state.bpmFlowApplied = false; state.playNextIds = []; if (!state.currentId) { state.queueIds = []; state.queueIndex = -1; } else { state.queueIds = [state.currentId]; state.queueIndex = 0; } invalidateStalePreload(); renderQueue(); persistState(); publishDesktopPlayerState(true, true); showToast('Cola limpiada.'); }
  async function saveQueueAsPlaylist() { const ids = state.queueIds.filter(id => songById(id)); if (!ids.length) { showToast('La cola está vacía.'); return; } openPlaylistModal(null, null, ids); }
  function openPlaylistModal(playlistId = null, songId = null, initialIds = null) {
    state.editingPlaylistId = playlistId; state.pickerSongId = songId;
    els.playlistModal.classList.add('open'); els.playlistModal.setAttribute('aria-hidden', 'false');
    els.playlistNameInput.value = playlistId ? (state.playlists.find(item => item.id === playlistId)?.name || '') : (initialIds ? 'Mi cola' : '');
    els.confirmPlaylistBtn.textContent = playlistId ? 'Guardar' : 'Crear playlist';
    els.playlistModal.dataset.initialIds = initialIds ? JSON.stringify(initialIds) : '';
    setTimeout(() => els.playlistNameInput.focus(), 50);
  }
  function closePlaylistModal() { els.playlistModal.classList.remove('open'); els.playlistModal.setAttribute('aria-hidden', 'true'); }
  async function confirmPlaylist() {
    const name = els.playlistNameInput.value.trim();
    if (!name) { showToast('Escribe un nombre.'); return; }
    try {
      const existing = state.editingPlaylistId ? state.playlists.find(item => item.id === state.editingPlaylistId) : null;
      if (existing) {
        existing.name = name; existing.updatedAt = Date.now();
        await savePlaylistRecords([existing]); showToast('Playlist actualizada.');
      } else {
        let ids = [];
        try { ids = JSON.parse(els.playlistModal.dataset.initialIds || '[]'); } catch {}
        const pickedSongId = state.pickerSongId;
        if (pickedSongId && songById(pickedSongId) && !ids.includes(pickedSongId)) ids.push(pickedSongId);
        const playlist = { id: crypto.randomUUID(), name, songIds: [...new Set(ids.filter(id => songById(id)))], createdAt: Date.now(), updatedAt: Date.now() };
        await savePlaylistRecords([playlist]);
        state.playlists = [...state.playlists.filter(item => item.id !== playlist.id), playlist].sort((a, b) => a.createdAt - b.createdAt);
        showToast('Playlist creada.');
      }
      state.editingPlaylistId = null; state.pickerSongId = null; state.playlistDetailId = null; state.albumDetail = null;
      state.view = 'playlists'; state.query = ''; els.librarySearch.value = '';
      syncViewTabs(); closePlaylistModal(); renderAll(); persistState();
    } catch (error) { console.error(error); showToast('No se pudo guardar la playlist. Comprueba el almacenamiento.'); }
  }
  function openPlaylistPicker(songId) {
    state.pickerSongId = songId;
    const playlists = [...state.playlists].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
    els.playlistPickerList.innerHTML = playlists.length ? playlists.map(playlist => {
      const ids = Array.isArray(playlist.songIds) ? playlist.songIds : [];
      const validCount = ids.map(songById).filter(Boolean).length;
      const coverSong = ids.map(songById).find(song => song?.coverBlob);
      const cover = coverSong ? coverSrc(coverSong) : '';
      const alreadyIncluded = ids.includes(songId);
      const art = cover
        ? `<img src="${escapeAttr(cover)}" alt="" loading="lazy" decoding="async">`
        : '<span class="picker-art-fallback" aria-hidden="true">♫</span>';
      return `<button class="picker-item ${alreadyIncluded ? 'is-included' : ''}" data-picker="${escapeAttr(playlist.id)}" type="button" ${alreadyIncluded ? 'aria-disabled="true"' : ''} aria-label="${escapeAttr(alreadyIncluded ? `${playlist.name}, ya contiene esta canción` : `Añadir a ${playlist.name}`)}">
        <span class="picker-art">${art}<i aria-hidden="true">♫</i></span>
        <span class="picker-copy"><strong>${escapeHTML(playlist.name)}</strong><small>${validCount} canción${validCount === 1 ? '' : 'es'}${alreadyIncluded ? ' · Ya está añadida' : ''}</small></span>
        <span class="picker-action" aria-hidden="true">${alreadyIncluded ? '✓' : '+'}</span>
      </button>`;
    }).join('') : '<div class="picker-empty"><span>♫</span><strong>Todavía no hay playlists</strong><small>Crea una lista para organizar tu música.</small></div>';
    els.playlistPickerList.querySelectorAll('[data-picker]').forEach(button => button.addEventListener('click', () => {
      if (button.classList.contains('is-included')) { showToast('Esta canción ya está en esa playlist.'); return; }
      addSongToPlaylist(button.dataset.picker, songId);
    }));
    els.playlistPickerModal.classList.add('open'); els.playlistPickerModal.setAttribute('aria-hidden', 'false');
  }
  function closePlaylistPicker() { els.playlistPickerModal.classList.remove('open'); els.playlistPickerModal.setAttribute('aria-hidden', 'true'); }
  async function addSongToPlaylist(playlistId, songId) {
    const playlist = state.playlists.find(item => item.id === playlistId); if (!playlist) return;
    playlist.songIds = Array.isArray(playlist.songIds) ? playlist.songIds : [];
    if (!playlist.songIds.includes(songId)) playlist.songIds.push(songId);
    playlist.updatedAt = Date.now();
    try {
      await savePlaylistRecords([playlist]); closePlaylistPicker();
      if (state.view === 'playlists' && state.playlistDetailId === playlist.id) renderLibrary();
      renderAll(); showToast(`Añadida a ${playlist.name}.`);
    } catch (error) { console.error(error); showToast('No se pudo actualizar la playlist.'); }
  }
  async function deletePlaylist(id) {
    const playlist = state.playlists.find(item => item.id === id);
    if (!playlist || !confirm(`¿Eliminar la playlist “${playlist.name}”?`)) return;
    try {
      const transaction = db.transaction(PLAYLIST_STORE, 'readwrite'); transaction.objectStore(PLAYLIST_STORE).delete(id); await transactionDone(transaction);
      state.playlists = state.playlists.filter(item => item.id !== id); if (state.playlistDetailId === id) state.playlistDetailId = null;
      renderAll(); showToast('Playlist eliminada.');
    } catch (error) { console.error(error); showToast('No se pudo eliminar la playlist.'); }
  }
  async function playPlaylistTrack(playlistId, songId) {
    const playlist = state.playlists.find(item => item.id === playlistId); if (!playlist) return;
    const ids = (playlist.songIds || []).filter(id => songById(id)); if (!ids.includes(songId)) return;
    state.queueIds = [...ids]; state.queueIndex = state.queueIds.indexOf(songId); state.bpmFlowApplied = false;
    await setCurrentTrack(songId, { autoplay: true }); persistState(); renderQueue();
  }
  async function playPlaylist(id){const p=state.playlists.find(x=>x.id===id);if(!p)return;const ids=p.songIds.filter(x=>songById(x));if(!ids.length){showToast('La playlist está vacía.');return;}state.queueIds=[...ids];state.queueIndex=0;state.bpmFlowApplied=false;await setCurrentTrack(ids[0],{autoplay:true});persistState();renderQueue();}

  function recordPlay(id){const song=songById(id);if(!song)return;song.playCount=(song.playCount||0)+1;song.lastPlayed=Date.now();song.listenSeconds=Math.max(0,Number(song.listenSeconds)||0);idbRequest(tx(SONG_STORE,'readwrite').put(song)).catch(console.error);const entry={songId:id,playedAt:Date.now()};state.history.unshift(entry);state.history=state.history.slice(0,500);idbRequest(tx(HISTORY_STORE,'readwrite').add(entry)).catch(console.error);updateStats();if(state.view==='recommendations')renderRecommendations();}
  function trackListeningTime() {
    const song = !state.onlineCurrentTrack && songById(state.currentId);
    const position = Number(els.audio.currentTime) || 0;
    if (!song || els.audio.paused || els.audio.seeking) { lastListenPosition = position; return; }
    if (lastListenPosition !== null) {
      const delta = position - lastListenPosition;
      if (delta > 0 && delta <= 2.5) song.listenSeconds = Math.max(0, Number(song.listenSeconds)||0) + delta;
    }
    lastListenPosition = position;
    const now = Date.now();
    if (now - lastListenWriteAt >= 15000) {
      lastListenWriteAt = now;
      idbRequest(tx(SONG_STORE,'readwrite').put(song)).catch(console.error);
      if (state.view==='recommendations') renderRecommendations();
    }
  }
  function onMetadataLoaded(){const seconds=Number(els.audio.duration);els.duration.textContent=formatTime(seconds);els.seekBar.value='0';updateSeekFill(0);if(state.resumeTime>0&&state.resumeTime<seconds-1)els.audio.currentTime=state.resumeTime;const song=songById(state.currentId);if(song&&(!song.duration||Math.abs(song.duration-seconds)>1)&&Number.isFinite(seconds)){song.duration=seconds;idbRequest(tx(SONG_STORE,'readwrite').put(song)).catch(console.error);}state.resumeTime=0;lastListenPosition=Number(els.audio.currentTime)||0;lastResumePersistBucket=Math.floor(lastListenPosition/5);applyReplayGain();preloadNextTrack();publishDesktopPlayerState(true);}
  function onTimeUpdate(){trackListeningTime();updateLyricsHighlight();const duration=Number(els.audio.duration),current=Number(els.audio.currentTime);els.currentTime.textContent=formatTime(current);if(duration>0){const progress=current/duration*100;els.seekBar.value=String(progress);updateSeekFill(progress);}else updateSeekFill(0);const resumeBucket=Math.floor(current/5);if(state.currentId&&resumeBucket>0&&resumeBucket!==lastResumePersistBucket){lastResumePersistBucket=resumeBucket;persistState({resumeTime:current});}if(state.crossfadeEnabled&&state.crossfadeSeconds>0&&duration>0&&!transitionTimer&&crossfadeStartedForId!==state.currentId){const remaining=duration-current;if(remaining<=Math.min(Number(state.crossfadeSeconds),duration-0.2)&&remaining>0.15&&!els.audio.paused){crossfadeStartedForId=state.currentId;playNext(false).catch(()=>{});}}publishDesktopPlayerState(false);}
  const EQ_FREQUENCIES = [31, 44, 63, 88, 125, 177, 250, 354, 500, 707, 1000, 1414, 2000, 2828, 4000, 5657, 8000, 11314, 16000, 20000];
  const EQ_LABELS = ['31','44','63','88','125','177','250','354','500','707','1k','1.4k','2k','2.8k','4k','5.7k','8k','11.3k','16k','20k'];
  const EQ_10_INDICES = [0,2,4,6,8,10,12,14,16,18];
  const EQ_10_LABELS = ['31','62','125','250','500','1k','2k','4k','8k','16k'];
  const EQ_PARAM_DEFAULTS = [{frequency:80,gain:0,q:1},{frequency:250,gain:0,q:1},{frequency:1000,gain:0,q:1},{frequency:4000,gain:0,q:1},{frequency:10000,gain:0,q:1}];
  function migrateEqualizerState() {
    const raw = Array.isArray(state.eqBands) ? state.eqBands.map(v => clamp(Number(v) || 0, -15, 15)) : [];
    if (raw.length < 20) {
      if (raw.length === 10) {
        const expanded = Array(20).fill(0);
        for (let i=0;i<10;i++) expanded[i*2] = raw[i];
        for (let i=0;i<19;i++) if (i%2===1) expanded[i] = (expanded[i-1] + expanded[i+1])/2;
        state.eqBands = expanded;
      } else {
        const expanded = Array(20).fill(0);
        for (let i=0;i<Math.min(raw.length,20);i++) expanded[i] = raw[i];
        state.eqBands = expanded;
      }
    } else state.eqBands = raw.slice(0,20);
    state.eqEnabled = state.eqEnabled !== false;
    state.eqMode = ['graphic10','graphic20','parametric'].includes(state.eqMode) ? state.eqMode : 'graphic20';
    state.eqPresetName = String(state.eqPresetName || 'flat');
    state.parametricBands = Array.isArray(state.parametricBands) && state.parametricBands.length === 5
      ? state.parametricBands.map((b,i)=>({frequency:clamp(Number(b?.frequency)||EQ_PARAM_DEFAULTS[i].frequency,20,20000),gain:clamp(Number(b?.gain)||0,-12,12),q:clamp(Number(b?.q)||1,.3,8)}))
      : EQ_PARAM_DEFAULTS.map(b=>({...b}));
    state.preampDb = clamp(Number(state.preampDb)||0,-12,6);
    state.stereoWidth = clamp(Number(state.stereoWidth??1),0,2);
    state.loudnessEnabled = Boolean(state.loudnessEnabled);
    state.crossfeedEnabled = Boolean(state.crossfeedEnabled);
    state.eqProfiles = Array.isArray(state.eqProfiles) ? state.eqProfiles.filter(p=>p && typeof p.name==='string' && p.config && typeof p.config==='object').slice(0,60) : [];
    state.bassBoost = clamp(Number(state.bassBoost)||0,-6,9);
    state.balance = clamp(Number(state.balance)||0,-1,1);
  }
  function createWidthMatrix(ctx) {
    widthSplitter = ctx.createChannelSplitter(2); widthMerger = ctx.createChannelMerger(2);
    widthGains = {ll:ctx.createGain(),lr:ctx.createGain(),rl:ctx.createGain(),rr:ctx.createGain()};
    widthSplitter.connect(widthGains.ll,0); widthSplitter.connect(widthGains.lr,0);
    widthSplitter.connect(widthGains.rl,1); widthSplitter.connect(widthGains.rr,1);
    widthGains.ll.connect(widthMerger,0,0); widthGains.rl.connect(widthMerger,0,0);
    widthGains.lr.connect(widthMerger,0,1); widthGains.rr.connect(widthMerger,0,1);
    applyStereoWidth();
  }
  async function ensureAudioGraph(){
    if(audioGraphReady)return;
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
    createSecondaryDeck();audioContext=new C();
    sourceNode=audioContext.createMediaElementSource(document.getElementById('audio'));
    secondarySource=audioContext.createMediaElementSource(secondaryAudio);
    primaryDeckGain=audioContext.createGain();secondaryDeckGain=audioContext.createGain();primaryDeckGain.gain.value=1;secondaryDeckGain.gain.value=0;
    subsonicFilter=audioContext.createBiquadFilter();subsonicFilter.type='highpass';subsonicFilter.frequency.value=15;subsonicFilter.Q.value=Math.SQRT1_2;
    eqFilters=EQ_FREQUENCIES.map((f,i)=>{const filter=audioContext.createBiquadFilter();filter.type='peaking';filter.frequency.value=f;filter.Q.value=1.4;filter.gain.value=0;return filter;});
    bassFilter=audioContext.createBiquadFilter();bassFilter.type='lowshelf';bassFilter.frequency.value=82;bassFilter.gain.value=Number(state.bassBoost||0);
    loudnessLowFilter=audioContext.createBiquadFilter();loudnessLowFilter.type='lowshelf';loudnessLowFilter.frequency.value=110;loudnessLowFilter.gain.value=0;
    loudnessHighFilter=audioContext.createBiquadFilter();loudnessHighFilter.type='highshelf';loudnessHighFilter.frequency.value=8500;loudnessHighFilter.gain.value=0;
    balanceNode=audioContext.createStereoPanner();balanceNode.pan.value=Number(state.balance||0);
    masterGain=audioContext.createGain();masterGain.gain.value=state.volume*getSafeHeadroom();
    limiterNode=audioContext.createDynamicsCompressor();limiterNode.threshold.value=-2;limiterNode.knee.value=1.5;limiterNode.ratio.value=state.finalLimiterEnabled?20:1;limiterNode.attack.value=.002;limiterNode.release.value=.12;
    analyserNode=audioContext.createAnalyser();analyserNode.fftSize=2048;analyserNode.smoothingTimeConstant=.78;
    sourceNode.connect(primaryDeckGain);secondarySource.connect(secondaryDeckGain);
    primaryDeckGain.connect(subsonicFilter);secondaryDeckGain.connect(subsonicFilter);subsonicFilter.connect(eqFilters[0]);
    for(let i=0;i<eqFilters.length-1;i++)eqFilters[i].connect(eqFilters[i+1]);
    eqFilters[eqFilters.length-1].connect(bassFilter);bassFilter.connect(loudnessLowFilter);loudnessLowFilter.connect(loudnessHighFilter);
    createWidthMatrix(audioContext);loudnessHighFilter.connect(widthSplitter);widthMerger.connect(balanceNode);
    balanceNode.connect(masterGain);masterGain.connect(limiterNode);limiterNode.connect(analyserNode);analyserNode.connect(audioContext.destination);
    audioGraphReady=true;applyAudioSettings();resumeAudioContextIfNeeded();
  }
  function setAudioParamSmooth(param,value,time=.018){if(!param)return;const now=audioContext?.currentTime||0;try{param.cancelScheduledValues(now);param.setTargetAtTime(value,now,time);}catch{param.value=value;}}
  function applyStereoWidth(){
    if(!widthGains||!audioContext)return;
    const width=clamp(Number(state.stereoWidth??1),0,2)*(state.crossfeedEnabled ? .88 : 1);
    const direct=(1+width)/2,cross=(1-width)/2;
    setAudioParamSmooth(widthGains.ll.gain,direct);setAudioParamSmooth(widthGains.rr.gain,direct);
    setAudioParamSmooth(widthGains.lr.gain,cross);setAudioParamSmooth(widthGains.rl.gain,cross);
  }
  function getEqBandGains(){
    if(!state.eqEnabled)return Array(20).fill(0);
    if(state.eqMode==='parametric')return EQ_FREQUENCIES.map((_,i)=>i<5?clamp(Number(state.parametricBands?.[i]?.gain)||0,-12,12):0);
    if(state.eqMode==='graphic10')return EQ_FREQUENCIES.map((_,i)=>EQ_10_INDICES.includes(i)?clamp(Number(state.eqBands?.[i])||0,-15,15):0);
    return EQ_FREQUENCIES.map((_,i)=>clamp(Number(state.eqBands?.[i])||0,-15,15));
  }
  function getBiquadResponseDb(type, frequency, sampleRate, centerFrequency, gainDb, q = 1) {
    const nyquist = sampleRate / 2;
    const f0 = clamp(Number(centerFrequency) || 1000, 1, nyquist * .999);
    const f = clamp(Number(frequency) || 20, 1, nyquist * .999);
    const gain = Number(gainDb) || 0;
    if (Math.abs(gain) < .0001) return 0;
    const omega0 = 2 * Math.PI * f0 / sampleRate;
    const omega = 2 * Math.PI * f / sampleRate;
    const cos0 = Math.cos(omega0);
    const sin0 = Math.sin(omega0);
    const A = Math.pow(10, gain / 40);
    let b0, b1, b2, a0, a1, a2;

    if (type === 'peaking') {
      const alpha = sin0 / (2 * clamp(Number(q) || 1, .3, 8));
      b0 = 1 + alpha * A; b1 = -2 * cos0; b2 = 1 - alpha * A;
      a0 = 1 + alpha / A; a1 = -2 * cos0; a2 = 1 - alpha / A;
    } else {
      // RBJ Audio EQ Cookbook shelf coefficients (slope S = 1).
      const alpha = sin0 / Math.SQRT2;
      const beta = 2 * Math.sqrt(A) * alpha;
      if (type === 'lowshelf') {
        b0 = A * ((A + 1) - (A - 1) * cos0 + beta);
        b1 = 2 * A * ((A - 1) - (A + 1) * cos0);
        b2 = A * ((A + 1) - (A - 1) * cos0 - beta);
        a0 = (A + 1) + (A - 1) * cos0 + beta;
        a1 = -2 * ((A - 1) + (A + 1) * cos0);
        a2 = (A + 1) + (A - 1) * cos0 - beta;
      } else if (type === 'highshelf') {
        b0 = A * ((A + 1) + (A - 1) * cos0 + beta);
        b1 = -2 * A * ((A - 1) + (A + 1) * cos0);
        b2 = A * ((A + 1) + (A - 1) * cos0 - beta);
        a0 = (A + 1) - (A - 1) * cos0 + beta;
        a1 = 2 * ((A - 1) - (A + 1) * cos0);
        a2 = (A + 1) - (A - 1) * cos0 - beta;
      } else return 0;
    }

    const cos1 = Math.cos(omega), sin1 = Math.sin(omega);
    const cos2 = Math.cos(2 * omega), sin2 = Math.sin(2 * omega);
    const numeratorReal = b0 + b1 * cos1 + b2 * cos2;
    const numeratorImag = -(b1 * sin1 + b2 * sin2);
    const denominatorReal = a0 + a1 * cos1 + a2 * cos2;
    const denominatorImag = -(a1 * sin1 + a2 * sin2);
    const numerator = numeratorReal * numeratorReal + numeratorImag * numeratorImag;
    const denominator = denominatorReal * denominatorReal + denominatorImag * denominatorImag;
    return 10 * Math.log10(Math.max(1e-12, numerator / Math.max(1e-12, denominator)));
  }
  function getSafeHeadroom(){
    const sampleRate = audioContext?.sampleRate || 48000;
    const gains = getEqBandGains();
    const parametric = state.eqMode === 'parametric' && state.eqEnabled;
    let peak = 0;
    // Sum the real magnitude response of the cascaded biquad filters at logarithmic
    // frequency points. This mirrors the configured EQ more closely than a Gaussian estimate.
    for (let sample = 0; sample < 192; sample++) {
      const frequency = 20 * Math.pow(1000, sample / 191);
      let responseDb = 0;
      if (state.eqEnabled && parametric) {
        for (const band of state.parametricBands || []) {
          responseDb += getBiquadResponseDb('peaking', frequency, sampleRate,
            clamp(Number(band?.frequency) || 1000, 20, 20000),
            clamp(Number(band?.gain) || 0, -12, 12),
            clamp(Number(band?.q) || 1, .3, 8));
        }
      } else if (state.eqEnabled) {
        const q = state.eqMode === 'graphic10' ? .9 : 1.4;
        for (let i = 0; i < gains.length; i++) {
          if (gains[i]) responseDb += getBiquadResponseDb('peaking', frequency, sampleRate, EQ_FREQUENCIES[i], gains[i], q);
        }
      }
      if (state.eqEnabled) responseDb += getBiquadResponseDb('lowshelf', frequency, sampleRate, 82, clamp(Number(state.bassBoost) || 0, -6, 9));
      if (state.loudnessEnabled) {
        const loudness = clamp((.72 - clamp(Number(state.volume) || 0, 0, 1)) * 8, 0, 5.8);
        responseDb += getBiquadResponseDb('lowshelf', frequency, sampleRate, 110, loudness);
        responseDb += getBiquadResponseDb('highshelf', frequency, sampleRate, 8500, loudness * .42);
      }
      peak = Math.max(peak, responseDb);
    }
    // Keep 1 dB of additional margin for inter-sample peaks and codec/source variation.
    return Math.pow(10, -Math.max(0, peak + 1) / 20);
  }
  function getReplayGainDb(){
    if(!state.replayGainEnabled)return 0;
    const song=songById(state.currentId);if(!song)return 0;
    const track = song.replayGainTrackDb;
    const album = song.replayGainAlbumDb;
    const value = track !== null && track !== undefined && Number.isFinite(Number(track)) ? Number(track) : (album !== null && album !== undefined && Number.isFinite(Number(album)) ? Number(album) : 0);
    return clamp(value,-24,12);
  }
  function updateMasterGain(){
    if(!masterGain)return;
    const linear=Number(state.volume||0)*Math.pow(10,((Number(state.preampDb)||0)+getReplayGainDb())/20)*getSafeHeadroom();
    setAudioParamSmooth(masterGain.gain,clamp(linear,0,4));
  }
  function applyAudioSettings(){
    if(!audioGraphReady)return;
    const gains=getEqBandGains();
    eqFilters.forEach((filter,i)=>{
      const param=state.eqMode==='parametric'&&state.eqEnabled&&i<5?state.parametricBands[i]:null;
      setAudioParamSmooth(filter.frequency,param?clamp(Number(param.frequency)||EQ_PARAM_DEFAULTS[i].frequency,20,20000):EQ_FREQUENCIES[i]);
      setAudioParamSmooth(filter.Q,param?clamp(Number(param.q)||1,.3,8):(state.eqMode==='graphic10'?.9:1.4));
      setAudioParamSmooth(filter.gain,state.eqEnabled?gains[i]:0);
    });
    setAudioParamSmooth(bassFilter?.gain,state.eqEnabled?clamp(Number(state.bassBoost)||0,-6,9):0);
    const loudness=state.loudnessEnabled?clamp((.72-clamp(Number(state.volume)||0,0,1))*8,0,5.8):0;
    setAudioParamSmooth(loudnessLowFilter?.gain,loudness);setAudioParamSmooth(loudnessHighFilter?.gain,loudness*.42);
    setAudioParamSmooth(balanceNode?.pan,clamp(Number(state.balance)||0,-1,1));applyStereoWidth();updateMasterGain();
    if(limiterNode){limiterNode.threshold.value=-2;limiterNode.knee.value=1.5;limiterNode.ratio.value=state.finalLimiterEnabled?20:1;limiterNode.attack.value=.002;limiterNode.release.value=.12;}
  }
  function resumeAudioContextIfNeeded(){if(!els.audio.paused&&audioGraphReady&&audioContext?.state==='suspended')audioContext.resume().catch(()=>{});}
  async function updateBackground(song) {
    const root = document.documentElement;
    if (state.dynamicBackgroundEnabled && song?.coverBlob) {
      const url = coverSrc(song).replace(/"/g, '%22');
      root.style.setProperty('--bg-image', `url("${url}")`);
    } else {
      root.style.removeProperty('--bg-image');
    }
    if (!song?.coverBlob) {
      root.style.removeProperty('--accent'); root.style.removeProperty('--accent-2'); return;
    }
    const palette = await extractPalette(song.coverBlob);
    if (palette.length >= 2 && song.id === state.currentId) {
      root.style.setProperty('--accent', palette[0]); root.style.setProperty('--accent-2', palette[1]);
    }
  }
  async function updateOnlineBackground(track) {
    const root = document.documentElement;
    const cover = track?.album_image || track?.image;
    if (state.dynamicBackgroundEnabled && cover) {
      try { const parsed = new URL(cover); if (['https:', 'http:'].includes(parsed.protocol)) root.style.setProperty('--bg-image', `url("${parsed.href.replace(/"/g, '%22')}")`); else root.style.removeProperty('--bg-image'); }
      catch { root.style.removeProperty('--bg-image'); }
    } else root.style.removeProperty('--bg-image');
    if (!cover) { root.style.removeProperty('--accent'); root.style.removeProperty('--accent-2'); return; }
    try {
      const parsed = new URL(cover); if (!['https:', 'http:'].includes(parsed.protocol)) return;
      const img = new Image(); img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas'); canvas.width = canvas.height = 40;
          const ctx = canvas.getContext('2d', { willReadFrequently: true }); ctx.drawImage(img, 0, 0, 40, 40);
          const pixels = ctx.getImageData(0, 0, 40, 40).data, colors = new Map();
          for (let i = 0; i < pixels.length; i += 16) { const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2], l = (r + g + b) / 3; if (l < 24 || l > 242) continue; const key = `${Math.round(r / 24) * 24},${Math.round(g / 24) * 24},${Math.round(b / 24) * 24}`; colors.set(key, (colors.get(key) || 0) + 1); }
          const palette = [...colors.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([rgb]) => `rgb(${rgb})`);
          if (palette.length >= 2 && state.onlineCurrentTrack === track) { root.style.setProperty('--accent', palette[0]); root.style.setProperty('--accent-2', palette[1]); }
        } catch {}
      };
      img.src = parsed.href;
    } catch {}
  }
  function extractPalette(blob){return new Promise(resolve=>{const url=URL.createObjectURL(blob),img=new Image();img.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=40;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,40,40);const p=ctx.getImageData(0,0,40,40).data,b=new Map();for(let i=0;i<p.length;i+=16){const r=p[i],g=p[i+1],bl=p[i+2],br=(r+g+bl)/3;if(br<25||br>240)continue;const k=`${Math.round(r/24)*24},${Math.round(g/24)*24},${Math.round(bl/24)*24}`;b.set(k,(b.get(k)||0)+1);}resolve([...b.entries()].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([rgb])=>`rgb(${rgb})`));}catch{resolve(['#8c72ff','#4ab7ff']);}finally{URL.revokeObjectURL(url);}};img.onerror=()=>{URL.revokeObjectURL(url);resolve(['#8c72ff','#4ab7ff']);};img.src=url;});}
  function coverSrc(song) { if (!song?.coverBlob) return ''; if (coverCache.has(song.id)) return coverCache.get(song.id); const url = URL.createObjectURL(song.coverBlob); coverCache.set(song.id, url); return url; }

  function showSongActions(id, anchor = null){
    const song = songById(id); if (!song) return;
    document.getElementById('songActionsMenu')?.remove();
    const menu = document.createElement('div'); menu.id = 'songActionsMenu'; menu.className = 'song-actions-popover';
    menu.setAttribute('role','menu'); menu.setAttribute('aria-label', `Acciones para ${song.title}`);
    menu.innerHTML = `<div class="song-actions-popover-title">${escapeHTML(song.title)}</div>
      <button role="menuitem" data-song-action="play-next"><span>↪</span> Reproducir siguiente</button>
      <div class="song-actions-divider"></div>
      <button role="menuitem" data-song-action="album"><span>▣</span> Ir al álbum</button>
      <button role="menuitem" data-song-action="artist"><span>♫</span> Ir al artista</button>
      <button role="menuitem" data-song-action="metadata"><span>✎</span> Editar metadatos</button>
      <button role="menuitem" data-song-action="cover"><span>▧</span> Cambiar portada</button>
      <button role="menuitem" data-song-action="rating"><span>★</span> Puntuar canción <small>${Number(song.rating)||0}/5</small></button>
      <button role="menuitem" data-song-action="playlist"><span>＋</span> Añadir a playlist</button>
      <div class="song-actions-divider"></div><button role="menuitem" class="danger-action" data-song-action="delete"><span>⌫</span> Eliminar de biblioteca</button>`;
    document.body.appendChild(menu);
    const rect = anchor?.getBoundingClientRect?.();
    const width = Math.min(248, window.innerWidth - 24);
    let left = rect ? rect.right - width : window.innerWidth / 2 - width / 2;
    let top = rect ? rect.bottom + 7 : window.innerHeight / 2;
    left = Math.max(12, Math.min(window.innerWidth - width - 12, left));
    menu.style.left = `${left}px`; menu.style.top = `${Math.max(12, Math.min(window.innerHeight - 340, top))}px`;
    let outside = null;
    const close = () => { menu.classList.add('closing'); if (outside) document.removeEventListener('pointerdown', outside, true); setTimeout(() => menu.remove(), 120); };
    menu.addEventListener('click', event => {
      const button = event.target.closest('[data-song-action]'); if (!button) return;
      const action = button.dataset.songAction; close();
      if (action === 'play-next') playSongNext(id);
      else if (action === 'album') openAlbumDetail(songById(id));
      else if (action === 'artist') { const current = songById(id); if (current) openArtistDetail(current.artist); }
      else if (action === 'metadata') editMetadata(id);
      else if (action === 'cover') chooseCover(id);
      else if (action === 'rating') rateSong(id);
      else if (action === 'playlist') openPlaylistPicker(id);
      else if (action === 'delete') removeSong(id);
    });
    outside = event => { if (!menu.contains(event.target) && event.target !== anchor) close(); };
    setTimeout(() => document.addEventListener('pointerdown', outside, true), 0);
    menu.querySelector('button')?.focus({preventScroll:true});
  }

  function setupSongDropToPlayer(){
    let draggedSongId = null;
    const playerTargets = ['.now-playing', '.player-card', '.win-player-dock'];
    document.addEventListener('dragstart', event => {
      const row = event.target.closest?.('.track-row,.queue-item,[data-rec-type="song"]');
      if (!row) return;
      const id = row.dataset.id || (row.dataset.recType === 'song' ? row.dataset.recId : null);
      if (!id || !songById(id)) return;
      draggedSongId = String(id);
      event.dataTransfer?.setData('application/x-betamusic-song', draggedSongId);
      event.dataTransfer?.setData('text/plain', draggedSongId);
      if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy';
      document.body.classList.add('song-dragging');
    });
    document.addEventListener('dragend', () => { draggedSongId = null; document.body.classList.remove('song-dragging'); document.querySelectorAll('.song-drop-target').forEach(el => el.classList.remove('song-drop-target')); });
    document.addEventListener('dragover', event => {
      const target = event.target.closest?.(playerTargets.join(','));
      if (!target || !draggedSongId) return;
      event.preventDefault(); if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
      target.classList.add('song-drop-target');
    });
    document.addEventListener('dragleave', event => {
      const target = event.target.closest?.(playerTargets.join(','));
      if (target && !target.contains(event.relatedTarget)) target.classList.remove('song-drop-target');
    });
    document.addEventListener('drop', event => {
      const target = event.target.closest?.(playerTargets.join(','));
      if (!target || !draggedSongId || !songById(draggedSongId)) return;
      event.preventDefault(); event.stopPropagation();
      const id = draggedSongId; draggedSongId = null; document.body.classList.remove('song-dragging');
      document.querySelectorAll('.song-drop-target').forEach(el => el.classList.remove('song-drop-target'));
      document.getElementById('songDropChoice')?.remove();
      const choice = document.createElement('div'); choice.id = 'songDropChoice'; choice.className = 'song-drop-choice';
      choice.innerHTML = `<strong>Agregar “${escapeHTML(songById(id).title)}”</strong><button data-drop-add="here">Agregar aquí</button><button data-drop-add="end">Agregar debajo · al final</button><button data-drop-cancel>Cancelar</button>`;
      const rect = target.getBoundingClientRect(); choice.style.left = `${Math.max(12,Math.min(window.innerWidth-264,rect.left+rect.width/2-126))}px`; choice.style.top = `${Math.max(12,Math.min(window.innerHeight-180,rect.bottom+8))}px`;
      document.body.appendChild(choice);
      choice.addEventListener('click', async e => {
        const button = e.target.closest('button'); if (!button) return;
        if (button.hasAttribute('data-drop-cancel')) { choice.remove(); return; }
        const song = songById(id); if (!song) { choice.remove(); return; }
        const ids = state.queueIds.filter(queueId => songById(queueId));
        const existing = ids.findIndex(queueId => String(queueId) === String(id));
        if (existing >= 0) ids.splice(existing,1);
        if (button.dataset.dropAdd === 'here') {
          const current = state.currentId ? ids.findIndex(queueId => String(queueId) === String(state.currentId)) : -1;
          ids.splice(current >= 0 ? current + 1 : 0, 0, song.id);
        } else ids.push(song.id);
        state.queueIds = ids; state.queueIndex = state.currentId ? ids.findIndex(queueId => String(queueId) === String(state.currentId)) : -1;
        renderQueue(); persistState(); choice.remove(); showToast(button.dataset.dropAdd === 'here' ? 'Canción añadida después de la pista actual.' : 'Canción añadida al final de la cola.');
      });
    }, true);
  }
  function editMetadata(id){
    const song = songById(id);
    if (!song) return;
    document.getElementById('metadataEditorModal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'metadataEditorModal';
    modal.className = 'settings-overlay';
    modal.setAttribute('aria-hidden', 'false');
    modal.innerHTML = `<section class="settings-modal glass small-modal metadata-editor-modal" role="dialog" aria-modal="true" aria-labelledby="metadataEditorTitle">
      <div class="settings-header"><div><span class="settings-eyebrow">BIBLIOTECA</span><h2 id="metadataEditorTitle">Editar metadatos</h2><p class="modal-subtitle">Los cambios se guardan en la biblioteca de ẞetaMusic.</p></div><button class="settings-close" data-editor-close type="button" aria-label="Cerrar">×</button></div>
      <form class="metadata-form"><label>Título<input id="metadataTitle" class="modal-input" maxlength="240" value="${escapeAttr(song.title)}" required></label><label>Artista<input id="metadataArtist" class="modal-input" maxlength="240" value="${escapeAttr(song.artist)}"></label><label>Álbum<input id="metadataAlbum" class="modal-input" maxlength="240" value="${escapeAttr(song.album)}"></label><label>Género<input id="metadataGenre" class="modal-input" maxlength="120" value="${escapeAttr(song.genre || '')}"></label><div class="modal-actions"><button data-editor-cancel class="secondary-btn" type="button">Cancelar</button><button class="primary-btn" type="submit">Guardar cambios</button></div></form>
    </section>`;
    document.body.appendChild(modal);
    requestAnimationFrame(() => modal.classList.add('open'));
    const close = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); setTimeout(() => modal.remove(), 220); };
    modal.querySelector('[data-editor-close]').addEventListener('click', close);
    modal.querySelector('[data-editor-cancel]').addEventListener('click', close);
    modal.addEventListener('click', event => { if (event.target === modal) close(); });
    modal.querySelector('form').addEventListener('submit', async event => {
      event.preventDefault();
      const current = songById(id);
      if (!current) { close(); return; }
      const title = modal.querySelector('#metadataTitle').value.trim();
      if (!title) { modal.querySelector('#metadataTitle').focus(); showToast('El título no puede estar vacío.'); return; }
      current.title = title;
      current.artist = modal.querySelector('#metadataArtist').value.trim() || 'Artista desconocido';
      current.album = modal.querySelector('#metadataAlbum').value.trim() || 'Álbum desconocido';
      current.genre = modal.querySelector('#metadataGenre').value.trim() || 'Sin género';
      current.searchText = normalizeText(`${current.title} ${current.artist} ${current.album} ${current.genre} ${current.name}`);
      try {
        await idbRequest(tx(SONG_STORE, 'readwrite').put(current));
        close(); renderAll();
        if (current.id === state.currentId) updateNowPlaying();
        showToast('Metadatos actualizados.');
      } catch (error) { console.error(error); showToast('No se pudieron guardar los metadatos.'); }
    });
    setTimeout(() => modal.querySelector('#metadataTitle')?.focus(), 40);
  }
  function chooseCover(id){
    const input=document.createElement('input');input.type='file';input.accept='image/*';input.onchange=async()=>{const f=input.files?.[0];if(!f)return;const s=songById(id);if(!s)return;s.coverBlob=f;const oldCoverUrl=coverCache.get(id);if(oldCoverUrl){URL.revokeObjectURL(oldCoverUrl);coverCache.delete(id);}await idbRequest(tx(SONG_STORE,'readwrite').put(s));renderAll();await updateBackground(s);showToast('Portada actualizada.');};input.click();
  }
  function rateSong(id){
    const song = songById(id);
    if (!song) return;
    document.getElementById('ratingEditorModal')?.remove();
    let selectedRating = Number(song.rating || 0);
    const modal = document.createElement('div');
    modal.id = 'ratingEditorModal';
    modal.className = 'settings-overlay';
    modal.setAttribute('aria-hidden', 'false');
    modal.innerHTML = `<section class="settings-modal glass small-modal rating-editor-modal" role="dialog" aria-modal="true" aria-labelledby="ratingEditorTitle">
      <div class="settings-header"><div><span class="settings-eyebrow">BIBLIOTECA</span><h2 id="ratingEditorTitle">Puntuar canción</h2><p class="modal-subtitle">Guarda tu valoración personal de esta pista.</p></div><button class="settings-close" data-rating-close type="button" aria-label="Cerrar">×</button></div>
      <div class="rating-song-name">${escapeHTML(song.title)}<span>${escapeHTML(song.artist)}</span></div>
      <div class="rating-stars" role="group" aria-label="Puntuación de cero a cinco">${[1,2,3,4,5].map(n=>`<button type="button" data-rating-value="${n}" aria-label="${n} de 5 estrellas" aria-pressed="${n<=selectedRating}">${n<=selectedRating?'★':'☆'}</button>`).join('')}</div>
      <div class="rating-value" data-rating-label>${selectedRating ? `${selectedRating} / 5` : 'Sin puntuar'}</div>
      <div class="modal-actions rating-modal-actions"><button class="text-button" data-rating-clear type="button">Quitar puntuación</button><button class="secondary-btn" data-rating-cancel type="button">Cancelar</button><button class="primary-btn" data-rating-save type="button">Guardar</button></div>
    </section>`;
    document.body.appendChild(modal);
    requestAnimationFrame(() => modal.classList.add('open'));
    const updateRating = () => {
      modal.querySelectorAll('[data-rating-value]').forEach(button => {
        const value = Number(button.dataset.ratingValue);
        button.textContent = value <= selectedRating ? '★' : '☆';
        button.setAttribute('aria-pressed', String(value <= selectedRating));
        button.classList.toggle('selected', value <= selectedRating);
      });
      modal.querySelector('[data-rating-label]').textContent = selectedRating ? `${selectedRating} / 5` : 'Sin puntuar';
    };
    const close = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); setTimeout(() => modal.remove(), 220); };
    modal.addEventListener('click', async event => {
      if (event.target === modal || event.target.closest('[data-rating-close]') || event.target.closest('[data-rating-cancel]')) { close(); return; }
      const star = event.target.closest('[data-rating-value]');
      if (star) { selectedRating = Number(star.dataset.ratingValue); updateRating(); return; }
      if (event.target.closest('[data-rating-clear]')) { selectedRating = 0; updateRating(); return; }
      if (event.target.closest('[data-rating-save]')) {
        const current = songById(id);
        if (!current) { close(); return; }
        current.rating = selectedRating;
        try {
          await idbRequest(tx(SONG_STORE, 'readwrite').put(current));
          close(); renderAll(); showToast(selectedRating ? `Puntuación guardada: ${selectedRating}/5` : 'Puntuación eliminada.');
        } catch (error) { console.error(error); showToast('No se pudo guardar la puntuación.'); }
      }
    });
    updateRating();
  }
  const DESIGN_DEFAULTS = Object.freeze({ playerSize:'medium', toolbarSize:'medium', sidebarMode:'default', accentMode:'orange', customAccent:'#ff795f', motionEnabled:true });
  const DESIGN_PALETTE = { orange:['#ff795f','#d4f56a'], violet:['#a78bfa','#67e8f9'], blue:['#60a5fa','#22d3ee'], cyan:['#2dd4bf','#a7f3d0'], green:['#4ade80','#bef264'], pink:['#f472b6','#fb7185'] };
  function normalizeDesignSettings(value={}) {
    const validModes=['orange','violet','blue','cyan','green','pink','custom','cover'];
    const out={...DESIGN_DEFAULTS,...(value&&typeof value==='object'?value:{})};
    if(!['medium','small'].includes(out.playerSize))out.playerSize='medium';
    if(!['medium','small'].includes(out.toolbarSize))out.toolbarSize='medium';
    if(!['default','minimal'].includes(out.sidebarMode))out.sidebarMode='default';
    // Discard legacy per-button positions: ẞetaDesing now configures the entire toolbar card as one unit.
    for(const key of ['searchPosition','eqPosition','statsPosition','miniPosition','settingsPosition','queuePosition','addMusicPosition'])delete out[key];
    if(!validModes.includes(out.accentMode))out.accentMode='orange';
    if(!/^#[0-9a-f]{6}$/i.test(String(out.customAccent)))out.customAccent='#ff795f';
    out.motionEnabled=out.motionEnabled!==false;
    return out;
  }
  function bindDesignSettings(){
    const open=$('#openDesignSettingsBtn'), overlay=$('#designSettingsOverlay');
    if(open)open.addEventListener('click',openDesignSettings);
    $('#closeDesignSettingsBtn')?.addEventListener('click',closeDesignSettings);
    $('#doneDesignSettingsBtn')?.addEventListener('click',closeDesignSettings);
    $('#resetDesignSettingsBtn')?.addEventListener('click',()=>{state.designSettings={...DESIGN_DEFAULTS};applyDesignSettings();syncDesignSettingsUI();persistState();showToast('Ajustes de ẞetaDesing restablecidos.');});
    overlay?.addEventListener('click',e=>{if(e.target===overlay)closeDesignSettings();});
    const map={designPlayerSize:'playerSize',designToolbarSize:'toolbarSize',designSidebarMode:'sidebarMode',designAccentMode:'accentMode',designCustomColor:'customAccent',designMotionToggle:'motionEnabled'};
    Object.entries(map).forEach(([id,key])=>{const el=document.getElementById(id);if(!el)return;el.addEventListener('change',()=>{state.designSettings=normalizeDesignSettings(state.designSettings);let value=el.type==='checkbox'?el.checked:el.value;if(key==='customAccent')state.designSettings.accentMode='custom';state.designSettings[key]=value;state.designSettings=normalizeDesignSettings(state.designSettings);applyDesignSettings();if(state.designSettings.accentMode==='cover')applyCoverAccentIfNeeded();syncDesignSettingsUI();persistState();});});
  }
  function openDesignSettings(){
    if(state.interfaceMode!=='modern'){showToast('Cambia a ẞetaDesing para personalizar este tema.');return;}
    const overlay=$('#designSettingsOverlay');if(!overlay)return;syncDesignSettingsUI();overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');
  }
  function closeDesignSettings(){const overlay=$('#designSettingsOverlay');if(overlay){overlay.classList.remove('open');overlay.setAttribute('aria-hidden','true');}}
  function syncDesignSettingsUI(){
    state.designSettings=normalizeDesignSettings(state.designSettings);
    const map={designPlayerSize:'playerSize',designToolbarSize:'toolbarSize',designSidebarMode:'sidebarMode',designAccentMode:'accentMode'};
    Object.entries(map).forEach(([id,key])=>{const el=document.getElementById(id);if(el)el.value=state.designSettings[key];});
    const color=$('#designCustomColor');if(color)color.value=state.designSettings.customAccent;
    const motion=$('#designMotionToggle');if(motion)motion.checked=state.designSettings.motionEnabled;
    const row=$('#designCustomColorRow');if(row)row.hidden=state.designSettings.accentMode!=='custom';
  }
  function applyDesignSettings(){
    state.designSettings=normalizeDesignSettings(state.designSettings);
    const d=state.designSettings, body=document.body;
    body.classList.remove('des-player-large','des-player-medium','des-player-small');
    body.classList.remove('desing-motion-enabled','desing-motion-disabled');
    body.classList.toggle('desing-sidebar-minimal', state.interfaceMode==='modern' && d.sidebarMode==='minimal');
    const topbar=document.querySelector('.topbar');
    if(topbar){
      topbar.classList.remove('des-toolbar-large','des-toolbar-medium','des-toolbar-small');
    }
    if(state.interfaceMode==='modern'){
      body.classList.add(`des-player-${d.playerSize}`);
      body.classList.toggle('desing-motion-enabled',Boolean(d.motionEnabled));
      body.classList.toggle('desing-motion-disabled',!d.motionEnabled);
      if(topbar)topbar.classList.add(`des-toolbar-${d.toolbarSize}`);
    }
    syncDesignSidebarLabels();
    const colors=accentColors();
    if(state.interfaceMode==='modern'){
      body.style.setProperty('--accent',colors[0]);body.style.setProperty('--accent-2',colors[1]);
      body.style.setProperty('--design-accent',colors[0]);body.style.setProperty('--design-accent-2',colors[1]);
    }else{
      body.style.removeProperty('--accent');body.style.removeProperty('--accent-2');
      body.style.removeProperty('--design-accent');body.style.removeProperty('--design-accent-2');
    }
    if(state.interfaceMode==='modern' && !state.playlistOpen)body.classList.add('modern-queue-hidden');else body.classList.remove('modern-queue-hidden');
    if(state.interfaceMode!=='swag')body.classList.remove('swag-queue-hidden');
    syncDesignSettingsVisibility();
  }
  function syncDesignSidebarLabels(){
    const names={songs:'Canciones',favorites:'Favoritas',playlists:'Playlists',recent:'Recientes',most:'Más reproducidas',recommendations:'Para ti',albums:'Álbumes',artists:'Artistas',online:'Online'};
    document.querySelectorAll('.view-tabs .tab-btn[data-view]').forEach(button=>{
      const name=names[button.dataset.view]||button.textContent.trim();
      button.title=name;button.setAttribute('aria-label',name);
    });
  }
  function syncDesignSettingsVisibility(){const entry=$('#designSettingsEntry');if(entry)entry.hidden=state.interfaceMode!=='modern';}
  function accentColors(){
    const d=normalizeDesignSettings(state.designSettings);
    if(d.accentMode==='custom')return [d.customAccent,secondaryFor(d.customAccent)];
    if(d.accentMode==='cover')return state._coverAccent||DESIGN_PALETTE.orange;
    return DESIGN_PALETTE[d.accentMode]||DESIGN_PALETTE.orange;
  }
  function secondaryFor(hex){const rgb=hexToRgb(hex);if(!rgb)return '#d4f56a';const hsl=rgbToHsl(rgb.r,rgb.g,rgb.b);hsl[0]=(hsl[0]+145)%360;hsl[1]=Math.max(.55,hsl[1]);hsl[2]=Math.min(.78,Math.max(.58,hsl[2]));return hslToHex(...hsl);}
  function hexToRgb(hex){const m=/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);return m?{r:parseInt(m[1],16),g:parseInt(m[2],16),b:parseInt(m[3],16)}:null;}
  function rgbToHsl(r,g,b){r/=255;g/=255;b/=255;const max=Math.max(r,g,b),min=Math.min(r,g,b);let h=0,s=0,l=(max+min)/2;if(max!==min){const d=max-min;s=l>.5?d/(2-max-min):d/(max+min);switch(max){case r:h=(g-b)/d+(g<b?6:0);break;case g:h=(b-r)/d+2;break;default:h=(r-g)/d+4;}h*=60;}return[h,s,l];}
  function hslToHex(h,s,l){s=Math.min(1,Math.max(0,s));l=Math.min(1,Math.max(0,l));const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;let [r,g,b]=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return '#'+[r,g,b].map(v=>Math.round((v+m)*255).toString(16).padStart(2,'0')).join('');}
  const SWAG_PALETTE = {
    violet: ['#b94cff', '#32dff2'], cyan: ['#23d9ef', '#b94cff'],
    magenta: ['#ff3dbb', '#6c6cff'], blue: ['#4388ff', '#24e2ef'],
    green: ['#b8f542', '#2de2c5'], pink: ['#ff5caa', '#b94cff'],
    orange: ['#ff873d', '#ff3dbb']
  };
  function normalizeSwagSettings(value={}) {
    const v = value && typeof value === 'object' ? value : {};
    const modes = ['violet','cyan','magenta','blue','green','pink','orange','custom','cover'];
    const sizes = ['small','medium','large'];
    return {
      accentMode: modes.includes(v.accentMode) ? v.accentMode : 'violet',
      customAccent: /^#[0-9a-f]{6}$/i.test(v.customAccent||'') ? v.customAccent : '#b94cff',
      coverSize: sizes.includes(v.coverSize) ? v.coverSize : 'medium',
      motionEnabled: v.motionEnabled !== false
    };
  }
  function swagAccentColors() {
    const d = normalizeSwagSettings(state.swagSettings);
    if (d.accentMode === 'custom') return [d.customAccent, secondaryFor(d.customAccent)];
    if (d.accentMode === 'cover') return state._swagCoverAccent || SWAG_PALETTE.violet;
    return SWAG_PALETTE[d.accentMode] || SWAG_PALETTE.violet;
  }
  function applySwagSettings() {
    state.swagSettings = normalizeSwagSettings(state.swagSettings);
    const [accent, secondary] = swagAccentColors();
    const root = document.body;
    root.style.setProperty('--swag-accent', accent);
    root.style.setProperty('--swag-secondary', secondary);
    const coverSizes = { small: '150px', medium: '218px', large: '270px' };
    root.style.setProperty('--swag-cover-size', coverSizes[state.swagSettings.coverSize] || coverSizes.medium);
    root.classList.toggle('swag-motion-disabled', state.swagSettings.motionEnabled === false);
    const row = $('#swagCustomColorRow');
    if (row) row.hidden = state.swagSettings.accentMode !== 'custom';
    const preview = $('#swagPalettePreview');
    if (preview) {
      preview.style.setProperty('--preview-accent', accent);
      preview.style.setProperty('--preview-secondary', secondary);
      const label = preview.querySelector('strong');
      if (label) label.textContent = state.swagSettings.accentMode === 'cover' ? 'AUTOMÁTICO · PORTADA ACTUAL' : 'VISTA PREVIA DE LA PALETA';
    }
    const entry = $('#swagSettingsEntry');
    if (entry) entry.hidden = state.interfaceMode !== 'swag';
  }
  function bindSwagSettings() {
    $('#openSwagSettingsBtn')?.addEventListener('click', openSwagSettings);
    $('#closeSwagSettingsBtn')?.addEventListener('click', closeSwagSettings);
    $('#doneSwagSettingsBtn')?.addEventListener('click', closeSwagSettings);
    $('#resetSwagSettingsBtn')?.addEventListener('click', () => {
      state.swagSettings = { accentMode: 'violet', customAccent: '#b94cff', coverSize: 'medium', motionEnabled: true };
      applySwagSettings(); syncSwagSettingsUI(); persistState();
      showToast('Ajustes de ẞetaSwag restablecidos.');
    });
    $('#swagSettingsOverlay')?.addEventListener('click', e => { if (e.target === $('#swagSettingsOverlay')) closeSwagSettings(); });
    $('#swagAccentMode')?.addEventListener('change', e => {
      state.swagSettings = normalizeSwagSettings(state.swagSettings);
      state.swagSettings.accentMode = e.target.value;
      applySwagSettings();
      if (state.swagSettings.accentMode === 'cover') applySwagCoverAccentIfNeeded();
      syncSwagSettingsUI(); persistState();
    });
    $('#swagCustomColor')?.addEventListener('input', e => {
      state.swagSettings = normalizeSwagSettings(state.swagSettings);
      state.swagSettings.customAccent = e.target.value;
      state.swagSettings.accentMode = 'custom';
      applySwagSettings(); syncSwagSettingsUI(); persistState();
    });
    $('#swagMotionToggle')?.addEventListener('change', e => {
      state.swagSettings.motionEnabled = e.target.checked;
      applySwagSettings(); persistState();
    });
    $('#swagCoverSize')?.addEventListener('change', e => {
      state.swagSettings = normalizeSwagSettings(state.swagSettings);
      state.swagSettings.coverSize = e.target.value;
      applySwagSettings(); persistState();
    });
  }
  function openSwagSettings() {
    if (state.interfaceMode !== 'swag') { showToast('Cambia a ẞetaSwag para personalizar este tema.'); return; }
    syncSwagSettingsUI();
    const overlay = $('#swagSettingsOverlay');
    if (overlay) { overlay.classList.add('open'); overlay.setAttribute('aria-hidden', 'false'); }
  }
  function closeSwagSettings() {
    const overlay = $('#swagSettingsOverlay');
    if (overlay) { overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true'); }
  }
  function syncSwagSettingsUI() {
    state.swagSettings = normalizeSwagSettings(state.swagSettings);
    const mode = $('#swagAccentMode'); if (mode) mode.value = state.swagSettings.accentMode;
    const color = $('#swagCustomColor'); if (color) color.value = state.swagSettings.customAccent;
    const motion = $('#swagMotionToggle'); if (motion) motion.checked = state.swagSettings.motionEnabled;
    const coverSize = $('#swagCoverSize'); if (coverSize) coverSize.value = state.swagSettings.coverSize;
    const row = $('#swagCustomColorRow'); if (row) row.hidden = state.swagSettings.accentMode !== 'custom';
    applySwagSettings();
  }

  const WIN_PALETTE = {
    cyan: ['#51d5f4', '#8b8fff'], blue: ['#4f87ff', '#42d6ef'],
    violet: ['#a281ff', '#53d5f5'], mint: ['#54e1b1', '#5cc8fa'],
    amber: ['#ffbd69', '#ff7c91'], pink: ['#ff69b7', '#9b83ff']
  };
  function normalizeWinSettings(value = {}) {
    const v = value && typeof value === 'object' ? value : {};
    const modes = ['cyan','blue','violet','mint','amber','pink','custom','cover'];
    const sizes = ['small','medium','large'];
    return {
      accentMode: modes.includes(v.accentMode) ? v.accentMode : 'cover',
      customAccent: /^#[0-9a-f]{6}$/i.test(v.customAccent || '') ? v.customAccent : '#51d5f4',
      coverSize: sizes.includes(v.coverSize) ? v.coverSize : 'medium',
      density: v.density === 'compact' ? 'compact' : 'comfortable',
      motionEnabled: v.motionEnabled !== false,
      ambientEnabled: v.ambientEnabled !== false
    };
  }
  function winAccentColors() {
    const d = normalizeWinSettings(state.winSettings);
    if (d.accentMode === 'custom') return [d.customAccent, secondaryFor(d.customAccent)];
    if (d.accentMode === 'cover') return state._winCoverAccent || WIN_PALETTE.cyan;
    return WIN_PALETTE[d.accentMode] || WIN_PALETTE.cyan;
  }
  function applyWinSettings() {
    state.winSettings = normalizeWinSettings(state.winSettings);
    const d = state.winSettings, [accent, secondary] = winAccentColors();
    document.body.style.setProperty('--win-accent', accent);
    document.body.style.setProperty('--win-secondary', secondary);
    const coverSizes = { small: '154px', medium: '210px', large: '252px' };
    document.body.style.setProperty('--win-cover-size', coverSizes[d.coverSize] || coverSizes.medium);
    document.body.classList.toggle('win-motion-disabled', !d.motionEnabled);
    document.body.classList.toggle('win-ambient-disabled', !d.ambientEnabled);
    document.body.classList.toggle('win-density-compact', d.density === 'compact');
    const entry = $('#winSettingsEntry'); if (entry) entry.hidden = state.interfaceMode !== 'win';
    const row = $('#winCustomColorRow'); if (row) row.hidden = d.accentMode !== 'custom';
    const preview = $('#winPalettePreview');
    if (preview) {
      preview.style.setProperty('--preview-accent', accent);
      preview.style.setProperty('--preview-secondary', secondary);
      const label = preview.querySelector('strong');
      if (label) label.textContent = d.accentMode === 'cover' ? 'COLOR TOMADO DE LA PORTADA ACTUAL' : 'VISTA PREVIA DE LA PALETA';
    }
  }
  function bindWinSettings() {
    $('#openWinSettingsBtn')?.addEventListener('click', openWinSettings);
    $('#closeWinSettingsBtn')?.addEventListener('click', closeWinSettings);
    $('#doneWinSettingsBtn')?.addEventListener('click', closeWinSettings);
    $('#resetWinSettingsBtn')?.addEventListener('click', () => {
      state.winSettings = { accentMode: 'cover', customAccent: '#51d5f4', coverSize: 'medium', density: 'comfortable', motionEnabled: true, ambientEnabled: true };
      state._winCoverSourceKey = null; state._winCoverAccent = null;
      applyWinSettings(); syncWinSettingsUI();
      if (state.interfaceMode === 'win') applyWinCoverAccentIfNeeded();
      persistState(); showToast('Ajustes de ẞetaWin restablecidos.');
    });
    $('#winSettingsOverlay')?.addEventListener('click', e => { if (e.target === $('#winSettingsOverlay')) closeWinSettings(); });
    $('#winAccentMode')?.addEventListener('change', e => {
      state.winSettings = normalizeWinSettings(state.winSettings); state.winSettings.accentMode = e.target.value;
      applyWinSettings(); if (e.target.value === 'cover') applyWinCoverAccentIfNeeded(); syncWinSettingsUI(); persistState();
    });
    $('#winCustomColor')?.addEventListener('input', e => {
      state.winSettings = normalizeWinSettings(state.winSettings); state.winSettings.customAccent = e.target.value; state.winSettings.accentMode = 'custom';
      applyWinSettings(); syncWinSettingsUI(); persistState();
    });
    $('#winCoverSize')?.addEventListener('change', e => { state.winSettings = normalizeWinSettings(state.winSettings); state.winSettings.coverSize = e.target.value; applyWinSettings(); persistState(); });
    $('#winDensity')?.addEventListener('change', e => { state.winSettings = normalizeWinSettings(state.winSettings); state.winSettings.density = e.target.value; applyWinSettings(); persistState(); });
    $('#winMotionToggle')?.addEventListener('change', e => { state.winSettings.motionEnabled = e.target.checked; applyWinSettings(); persistState(); });
    $('#winAmbientToggle')?.addEventListener('change', e => { state.winSettings.ambientEnabled = e.target.checked; applyWinSettings(); persistState(); });
  }
  function openWinSettings() {
    if (state.interfaceMode !== 'win') { showToast('Selecciona ẞetaWin para personalizar este tema.'); return; }
    syncWinSettingsUI(); const overlay = $('#winSettingsOverlay');
    if (overlay) { overlay.classList.add('open'); overlay.setAttribute('aria-hidden', 'false'); }
  }
  function closeWinSettings() {
    const overlay = $('#winSettingsOverlay');
    if (overlay) { overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true'); }
  }
  function syncWinSettingsUI() {
    state.winSettings = normalizeWinSettings(state.winSettings);
    const d = state.winSettings;
    const map = { winAccentMode: d.accentMode, winCustomColor: d.customAccent, winCoverSize: d.coverSize, winDensity: d.density };
    for (const [id, value] of Object.entries(map)) { const el = document.getElementById(id); if (el) el.value = value; }
    const motion = $('#winMotionToggle'); if (motion) motion.checked = d.motionEnabled;
    const ambient = $('#winAmbientToggle'); if (ambient) ambient.checked = d.ambientEnabled;
    const row = $('#winCustomColorRow'); if (row) row.hidden = d.accentMode !== 'custom';
    applyWinSettings();
  }

  const WINUI_PALETTE = {
    cyan: ['#79dafa', '#b0a4ff'], blue: ['#78a7ff', '#7fe0f0'],
    violet: ['#a99bff', '#78d9f4'], mint: ['#77e2c0', '#8ec9ff'],
    amber: ['#ffc778', '#ff9eb0'], pink: ['#ff86c5', '#aaa0ff']
  };
  function normalizeWinUiSettings(value = {}) {
    const v = value && typeof value === 'object' ? value : {};
    const modes = ['cyan','blue','violet','mint','amber','pink','custom','cover'];
    const sizes = ['small','medium','large'];
    return {
      accentMode: modes.includes(v.accentMode) ? v.accentMode : 'cover',
      customAccent: /^#[0-9a-f]{6}$/i.test(v.customAccent || '') ? v.customAccent : '#9c91ff',
      coverSize: sizes.includes(v.coverSize) ? v.coverSize : 'medium',
      density: v.density === 'compact' ? 'compact' : 'comfortable',
      motionEnabled: v.motionEnabled !== false,
      playerAnimationsEnabled: v.playerAnimationsEnabled !== false,
      ambientEnabled: v.ambientEnabled !== false,
      backgroundMode: ['win','cover'].includes(v.backgroundMode) ? v.backgroundMode : 'fluent'
    };
  }
  function winUiAccentColors() {
    const d = normalizeWinUiSettings(state.winuiSettings);
    if (d.accentMode === 'custom') return [d.customAccent, secondaryFor(d.customAccent)];
    if (d.accentMode === 'cover') return state._winUiCoverAccent || WINUI_PALETTE.violet;
    return WINUI_PALETTE[d.accentMode] || WINUI_PALETTE.violet;
  }
  function applyWinUiSettings() {
    state.winuiSettings = normalizeWinUiSettings(state.winuiSettings);
    const d = state.winuiSettings, [accent, secondary] = winUiAccentColors();
    document.body.style.setProperty('--winui-accent', accent);
    document.body.style.setProperty('--winui-secondary', secondary);
    const coverSizes = { small: '154px', medium: '210px', large: '252px' };
    document.body.style.setProperty('--winui-cover-size', coverSizes[d.coverSize] || coverSizes.medium);
    document.body.classList.toggle('winui-motion-disabled', !d.motionEnabled);
    document.body.classList.toggle('winui-player-animations-disabled', !d.playerAnimationsEnabled);
    document.body.classList.toggle('winui-ambient-disabled', !d.ambientEnabled);
    document.body.classList.toggle('winui-density-compact', d.density === 'compact');
    document.body.classList.toggle('winui-black-background', d.backgroundMode === 'win');
    document.body.classList.toggle('winui-cover-background', d.backgroundMode === 'cover');
    const coverPalette = Array.isArray(state._winUiCoverAccent) ? state._winUiCoverAccent : WINUI_PALETTE.violet;
    document.body.style.setProperty('--winui-cover-background-a', coverPalette[0] || accent);
    document.body.style.setProperty('--winui-cover-background-b', coverPalette[1] || secondary);
    const entry = $('#winuiSettingsEntry'); if (entry) entry.hidden = state.interfaceMode !== 'winui';
    const row = $('#winuiCustomColorRow'); if (row) row.hidden = d.accentMode !== 'custom';
    const preview = $('#winuiPalettePreview');
    if (preview) {
      preview.style.setProperty('--preview-accent', accent);
      preview.style.setProperty('--preview-secondary', secondary);
      const label = preview.querySelector('strong');
      if (label) label.textContent = d.accentMode === 'cover' ? 'AUTOMÁTICO · PORTADA ACTUAL' : 'VISTA PREVIA DE LA PALETA';
    }
  }
  function bindWinUiSettings() {
    $('#openWinUiSettingsBtn')?.addEventListener('click', openWinUiSettings);
    $('#closeWinUiSettingsBtn')?.addEventListener('click', closeWinUiSettings);
    $('#doneWinUiSettingsBtn')?.addEventListener('click', closeWinUiSettings);
    $('#resetWinUiSettingsBtn')?.addEventListener('click', () => {
      state.winuiSettings = { accentMode: 'cover', customAccent: '#9c91ff', coverSize: 'medium', density: 'comfortable', motionEnabled: true, playerAnimationsEnabled: true, ambientEnabled: true, backgroundMode: 'fluent' };
      state._winUiCoverSourceKey = null; state._winUiCoverAccent = null;
      applyWinUiSettings(); syncWinUiSettingsUI();
      if (state.interfaceMode === 'winui') applyWinUiCoverAccentIfNeeded();
      persistState(); showToast('Ajustes de ẞetaWinUi restablecidos.');
    });
    $('#winuiSettingsOverlay')?.addEventListener('click', e => { if (e.target === $('#winuiSettingsOverlay')) closeWinUiSettings(); });
    $('#winuiAccentMode')?.addEventListener('change', e => {
      state.winuiSettings = normalizeWinUiSettings(state.winuiSettings); state.winuiSettings.accentMode = e.target.value;
      applyWinUiSettings(); if (winUiNeedsCoverPalette()) applyWinUiCoverAccentIfNeeded(); syncWinUiSettingsUI(); persistState();
    });
    $('#winuiCustomColor')?.addEventListener('input', e => {
      state.winuiSettings = normalizeWinUiSettings(state.winuiSettings); state.winuiSettings.customAccent = e.target.value; state.winuiSettings.accentMode = 'custom';
      applyWinUiSettings(); syncWinUiSettingsUI(); persistState();
    });
    $('#winuiCoverSize')?.addEventListener('change', e => { state.winuiSettings = normalizeWinUiSettings(state.winuiSettings); state.winuiSettings.coverSize = e.target.value; applyWinUiSettings(); persistState(); });
    $('#winuiDensity')?.addEventListener('change', e => { state.winuiSettings = normalizeWinUiSettings(state.winuiSettings); state.winuiSettings.density = e.target.value; applyWinUiSettings(); persistState(); });
    $('#winuiMotionToggle')?.addEventListener('change', e => { state.winuiSettings.motionEnabled = e.target.checked; applyWinUiSettings(); persistState(); });
    $('#winuiPlayerAnimationsToggle')?.addEventListener('change', e => { state.winuiSettings.playerAnimationsEnabled = e.target.checked; applyWinUiSettings(); persistState(); });
    $('#winuiAmbientToggle')?.addEventListener('change', e => { state.winuiSettings.ambientEnabled = e.target.checked; applyWinUiSettings(); persistState(); });
    $('#winuiBackgroundMode')?.addEventListener('change', e => { state.winuiSettings = normalizeWinUiSettings(state.winuiSettings); state.winuiSettings.backgroundMode = ['win','cover'].includes(e.target.value) ? e.target.value : 'fluent'; applyWinUiSettings(); if (winUiNeedsCoverPalette()) applyWinUiCoverAccentIfNeeded(); persistState(); });
  }
  function openWinUiSettings() {
    if (state.interfaceMode !== 'winui') { showToast('Selecciona ẞetaWinUi para personalizar este tema.'); return; }
    syncWinUiSettingsUI(); const overlay = $('#winuiSettingsOverlay');
    if (overlay) { overlay.classList.add('open'); overlay.setAttribute('aria-hidden', 'false'); }
  }
  function closeWinUiSettings() {
    const overlay = $('#winuiSettingsOverlay');
    if (overlay) { overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true'); }
  }
  function syncWinUiSettingsUI() {
    state.winuiSettings = normalizeWinUiSettings(state.winuiSettings);
    const d = state.winuiSettings;
    const map = { winuiAccentMode: d.accentMode, winuiCustomColor: d.customAccent, winuiCoverSize: d.coverSize, winuiDensity: d.density, winuiBackgroundMode: d.backgroundMode };
    for (const [id, value] of Object.entries(map)) { const el = document.getElementById(id); if (el) el.value = value; }
    const motion = $('#winuiMotionToggle'); if (motion) motion.checked = d.motionEnabled;
    const ambient = $('#winuiAmbientToggle'); if (ambient) ambient.checked = d.ambientEnabled;
    const playerAnimations = $('#winuiPlayerAnimationsToggle'); if (playerAnimations) playerAnimations.checked = d.playerAnimationsEnabled;
    const row = $('#winuiCustomColorRow'); if (row) row.hidden = d.accentMode !== 'custom';
    applyWinUiSettings();
  }
  function winUiNeedsCoverPalette() {
    const settings = normalizeWinUiSettings(state.winuiSettings);
    return settings.accentMode === 'cover' || settings.backgroundMode === 'cover';
  }
  function winUiSecondaryFor(hex){
    const rgb = hexToRgb(hex); if (!rgb) return '#b8b2ff';
    const hsl = rgbToHsl(rgb.r,rgb.g,rgb.b);
    // Keep the secondary light within the cover's colour family; avoid the old complementary green/cyan jump.
    hsl[0] = (hsl[0] + 10) % 360; hsl[1] = Math.min(.72, Math.max(.28, hsl[1] * .82)); hsl[2] = Math.min(.82, Math.max(.56, hsl[2] + .16));
    return hslToHex(...hsl);
  }
  async function applyWinUiCoverAccentIfNeeded() {
    if (state.interfaceMode !== 'winui' || !winUiNeedsCoverPalette()) { winUiCoverAccentToken++; return; }
    const song = state.onlineCurrentTrack ? null : songById(state.currentId);
    const remoteCover = state.onlineCurrentTrack?.album_image || state.onlineCurrentTrack?.image || '';
    const localCoverKey = song?.coverBlob ? `local:${song.id}:${coverSrc(song)}` : '';
    const sourceKey = localCoverKey || (remoteCover ? `remote:${remoteCover}` : 'no-cover');
    if (state._winUiCoverSourceKey === sourceKey && state._winUiCoverAccent) { applyWinUiSettings(); return; }
    state._winUiCoverSourceKey = sourceKey;
    const token = ++winUiCoverAccentToken;
    if (!song?.coverBlob && !remoteCover) { state._winUiCoverAccent = WINUI_PALETTE.violet; applyWinUiSettings(); return; }
    try {
      let palette = [];
      if (song?.coverBlob) palette = await extractLocalSwagPalette(song.coverBlob);
      else {
        let parsed; try { parsed = new URL(remoteCover); } catch { parsed = null; }
        if (parsed && ['https:', 'http:'].includes(parsed.protocol)) palette = await extractRemoteSwagPalette(parsed.href);
      }
      if (token !== winUiCoverAccentToken || state.interfaceMode !== 'winui' || !winUiNeedsCoverPalette() || state._winUiCoverSourceKey !== sourceKey) return;
      let accent = cssColorToHex(palette[0]);
      if (accent) {
        const rgb = hexToRgb(accent);
        if (rgb) {
          const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
          if (hsl[1] < .16) { hsl[0] = 245; hsl[1] = .58; hsl[2] = Math.min(.68, Math.max(.42, hsl[2])); }
          else { hsl[1] = Math.max(.38, hsl[1]); hsl[2] = Math.min(.76, Math.max(.46, hsl[2])); }
          accent = hslToHex(...hsl);
        }
        state._winUiCoverAccent = [accent, winUiSecondaryFor(accent)];
      } else if (!state._winUiCoverAccent) state._winUiCoverAccent = WINUI_PALETTE.violet;
      applyWinUiSettings();
    } catch (err) {
      if (token !== winUiCoverAccentToken) return;
      console.debug('No se pudo extraer el color de la portada para ẞetaWinUi.', err);
      if (!state._winUiCoverAccent) state._winUiCoverAccent = WINUI_PALETTE.violet;
      applyWinUiSettings();
    }
  }
  const SUPR_PALETTE = {
    violet: ['#a99bff', '#d4ccff'],
    ice: ['#c6d5e7', '#8297b3'],
    mint: ['#7bd8bb', '#b4f1d8'],
    amber: ['#edbc70', '#f4d6a4']
  };
  function normalizeSuprSettings(value = {}) {
    const v = value && typeof value === 'object' ? value : {};
    const modes = ['violet', 'ice', 'mint', 'amber', 'custom'];
    const sizes = ['small', 'medium', 'large'];
    return {
      accentMode: modes.includes(v.accentMode) ? v.accentMode : 'violet',
      customAccent: /^#[0-9a-f]{6}$/i.test(v.customAccent || '') ? v.customAccent : '#a99bff',
      coverSize: sizes.includes(v.coverSize) ? v.coverSize : 'medium',
      density: v.density === 'compact' ? 'compact' : 'comfortable',
      motionEnabled: v.motionEnabled === true
    };
  }
  function suprAccentColors() {
    const d = normalizeSuprSettings(state.suprSettings);
    if (d.accentMode === 'custom') return [d.customAccent, secondaryFor(d.customAccent)];
    return SUPR_PALETTE[d.accentMode] || SUPR_PALETTE.violet;
  }
  function applySuprSettings() {
    state.suprSettings = normalizeSuprSettings(state.suprSettings);
    const d = state.suprSettings;
    const [accent, secondary] = suprAccentColors();
    document.body.style.setProperty('--supr-accent', accent);
    document.body.style.setProperty('--supr-secondary', secondary);
    const coverSizes = { small: '100px', medium: '124px', large: '146px' };
    document.body.style.setProperty('--supr-cover-size', coverSizes[d.coverSize] || coverSizes.medium);
    document.body.classList.toggle('supr-density-compact', d.density === 'compact');
    document.body.classList.toggle('supr-motion-enabled', d.motionEnabled);
    const entry = $('#suprSettingsEntry'); if (entry) entry.hidden = state.interfaceMode !== 'supr';
    const row = $('#suprCustomColorRow'); if (row) row.hidden = d.accentMode !== 'custom';
    const preview = $('#suprPalettePreview');
    if (preview) {
      preview.style.setProperty('--preview-accent', accent);
      preview.style.setProperty('--preview-secondary', secondary);
      const label = preview.querySelector('strong');
      if (label) label.textContent = `${d.accentMode === 'custom' ? 'COLOR PERSONALIZADO' : ({violet:'VIOLETA ELÉCTRICO',ice:'PLATA HELADA',mint:'MENTA TÉCNICA',amber:'ÁMBAR'}[d.accentMode] || 'NEXUS')} · NEXUS`;
    }
  }
  function bindSuprSettings() {
    $('#openSuprSettingsBtn')?.addEventListener('click', openSuprSettings);
    $('#closeSuprSettingsBtn')?.addEventListener('click', closeSuprSettings);
    $('#doneSuprSettingsBtn')?.addEventListener('click', closeSuprSettings);
    $('#resetSuprSettingsBtn')?.addEventListener('click', () => {
      state.suprSettings = { accentMode: 'violet', customAccent: '#a99bff', coverSize: 'medium', density: 'comfortable', motionEnabled: false };
      applySuprSettings(); syncSuprSettingsUI(); persistState(); showToast('Ajustes de ẞetaSupr restablecidos.');
    });
    $('#suprSettingsOverlay')?.addEventListener('click', e => { if (e.target === $('#suprSettingsOverlay')) closeSuprSettings(); });
    $('#suprAccentMode')?.addEventListener('change', e => {
      state.suprSettings = normalizeSuprSettings(state.suprSettings);
      state.suprSettings.accentMode = e.target.value;
      applySuprSettings(); syncSuprSettingsUI(); persistState();
    });
    $('#suprCustomColor')?.addEventListener('input', e => {
      state.suprSettings = normalizeSuprSettings(state.suprSettings);
      state.suprSettings.customAccent = e.target.value; state.suprSettings.accentMode = 'custom';
      applySuprSettings(); syncSuprSettingsUI(); persistState();
    });
    $('#suprCoverSize')?.addEventListener('change', e => { state.suprSettings = normalizeSuprSettings(state.suprSettings); state.suprSettings.coverSize = e.target.value; applySuprSettings(); persistState(); });
    $('#suprDensity')?.addEventListener('change', e => { state.suprSettings = normalizeSuprSettings(state.suprSettings); state.suprSettings.density = e.target.value; applySuprSettings(); persistState(); });
    $('#suprMotionToggle')?.addEventListener('change', e => { state.suprSettings = normalizeSuprSettings(state.suprSettings); state.suprSettings.motionEnabled = e.target.checked; applySuprSettings(); persistState(); });
  }
  function openSuprSettings() {
    if (state.interfaceMode !== 'supr') { showToast('Selecciona ẞetaSupr para personalizar este tema.'); return; }
    syncSuprSettingsUI(); const overlay = $('#suprSettingsOverlay');
    if (overlay) { overlay.classList.add('open'); overlay.setAttribute('aria-hidden', 'false'); }
  }
  function closeSuprSettings() {
    const overlay = $('#suprSettingsOverlay');
    if (overlay) { overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true'); }
  }
  function syncSuprSettingsUI() {
    state.suprSettings = normalizeSuprSettings(state.suprSettings);
    const d = state.suprSettings;
    const map = { suprAccentMode: d.accentMode, suprCustomColor: d.customAccent, suprCoverSize: d.coverSize, suprDensity: d.density };
    for (const [id, value] of Object.entries(map)) { const el = document.getElementById(id); if (el) el.value = value; }
    const motion = $('#suprMotionToggle'); if (motion) motion.checked = d.motionEnabled;
    const row = $('#suprCustomColorRow'); if (row) row.hidden = d.accentMode !== 'custom';
  }

  function syncWinUiPlayerSummary() {
    const title = $('#winuiPlayerTitle'), artist = $('#winuiPlayerArtist'), art = $('#winuiPlayerArt'), glyph = $('#winuiPlayerGlyph');
    if (!title || !artist || !art || !glyph) return;
    const online = state.onlineCurrentTrack;
    const song = state.currentId ? songById(state.currentId) : null;
    title.textContent = online?.name || song?.title || 'Ninguna canción seleccionada';
    artist.textContent = online?.artist_name || song?.artist || 'Tu música aparecerá aquí';
    const source = online ? (online.album_image || online.image || '') : (song ? coverSrc(song) : '');
    if (source) {
      if (art.getAttribute('src') !== source) art.src = source;
      art.hidden = false; glyph.hidden = true;
    } else {
      art.removeAttribute('src'); art.hidden = true; glyph.hidden = false;
    }
  }

  function cssColorToHex(color) {
    if (/^#[0-9a-f]{6}$/i.test(String(color || ''))) return String(color);
    const match = String(color || '').match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (!match) return '';
    return '#' + match.slice(1, 4).map(v => Math.max(0, Math.min(255, Number(v))).toString(16).padStart(2, '0')).join('');
  }

  function readDominantSwagPalette(img) {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 40;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return [];
    ctx.drawImage(img, 0, 0, 40, 40);
    const pixels = ctx.getImageData(0, 0, 40, 40).data;
    const vibrant = new Map(), neutral = new Map();
    for (let i = 0; i < pixels.length; i += 16) {
      const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2], brightness = (r + g + b) / 3;
      if (pixels[i + 3] < 128 || brightness < 20 || brightness > 245) continue;
      const hsl = rgbToHsl(r, g, b);
      const key = `${Math.min(255, Math.round(r / 24) * 24)},${Math.min(255, Math.round(g / 24) * 24)},${Math.min(255, Math.round(b / 24) * 24)}`;
      const palette = hsl[1] >= .19 ? vibrant : neutral;
      const weight = hsl[1] >= .19 ? 1 + hsl[1] : 1;
      palette.set(key, (palette.get(key) || 0) + weight);
    }
    const colors = vibrant.size ? vibrant : neutral;
    return [...colors.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([rgb]) => `rgb(${rgb})`);
  }

  function applyPremiumCoverTint() {
    if (state.interfaceMode !== 'premium') return;
    const glow = document.getElementById('premiumDynamicGlow');
    const settings = normalizePremiumSettings();
    let rgb = [224, 220, 235];
    let secondaryRgb = [236, 232, 244];
    let samsungHasCover = false;
    try {
      const img = els.coverArt;
      if (img && !img.hidden && img.complete && img.naturalWidth > 0) {
        const palette = readDominantSwagPalette(img);
        const parseRgb = value => {
          const match = String(value || '').match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/i);
          return match ? match.slice(1, 4).map(Number) : null;
        };
        rgb = parseRgb(palette[0]) || rgb;
        secondaryRgb = parseRgb(palette[1]) || rgb;
        samsungHasCover = Boolean(parseRgb(palette[0]));
      }
    } catch (error) {
      // A missing or unreadable artwork must not interfere with playback or settings.
      console.debug('ẞetaPremium: no se pudo extraer el tinte de la portada.', error);
    }
    const mixWithWhite = amount => color => color.map(channel => Math.round(255 * (1 - amount) + channel * amount));
    const intensity = settings.backgroundIntensity / 100;
    const [tintR, tintG, tintB] = mixWithWhite(.22 * intensity)(rgb); // Intensity scales from neutral white to a soft cover tint.
    const [surfaceR, surfaceG, surfaceB] = mixWithWhite(.12 * intensity)(rgb);
    if (settings.progressBarStyle === 'samsung') applySamsungBarPalette(rgb, secondaryRgb, samsungHasCover);
    if (settings.coverAuraEnabled) applyCoverAuraPalette(rgb, secondaryRgb, samsungHasCover);
    if (immersiveActive) applyImmersivePalette(rgb, secondaryRgb, samsungHasCover);
    document.body.style.setProperty('--premium-cover-color', `rgb(${rgb.join(', ')})`);
    document.body.style.setProperty('--premium-cover-color-secondary', `rgb(${secondaryRgb.join(', ')})`);
    document.body.style.setProperty('--premium-tint-top', `rgb(${tintR}, ${tintG}, ${tintB})`);
    document.body.style.setProperty('--premium-tint-surface', `rgb(${surfaceR}, ${surfaceG}, ${surfaceB})`);
    if (glow) {
      const [glowR, glowG, glowB] = mixWithWhite(.30)(rgb);
      const color = `rgba(${glowR}, ${glowG}, ${glowB}, .88)`;
      glow.style.color = color;
      glow.style.setProperty('--premium-glow-color', color);
      glow.hidden = state.interfaceMode !== 'premium' || settings.mode === 'dark' || !settings.showCoverGlow;
    }
  }

  function extractLocalSwagPalette(blob) {
    return new Promise(resolve => {
      let settled = false;
      const url = URL.createObjectURL(blob);
      const finish = value => { if (settled) return; settled = true; URL.revokeObjectURL(url); resolve(value); };
      const img = new Image();
      img.onload = () => { try { finish(readDominantSwagPalette(img)); } catch { finish([]); } };
      img.onerror = () => finish([]);
      img.src = url;
    });
  }

  function extractRemoteSwagPalette(url) {
    return new Promise(resolve => {
      let settled = false;
      const finish = value => { if (settled) return; settled = true; clearTimeout(timeout); resolve(value); };
      const timeout = setTimeout(() => { img.src = ''; finish([]); }, 8000);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => { try { finish(readDominantSwagPalette(img)); } catch { finish([]); } };
      img.onerror = async () => {
        // If the image host blocks canvas access, fetch through the tightly whitelisted Electron bridge.
        try {
          if (!window.auroOnline?.fetchCoverImage) { finish([]); return; }
          const dataUrl = await window.auroOnline.fetchCoverImage(url);
          if (settled || !dataUrl || !String(dataUrl).startsWith('data:image/')) { finish([]); return; }
          const safeImage = new Image();
          safeImage.onload = () => { try { finish(readDominantSwagPalette(safeImage)); } catch { finish([]); } };
          safeImage.onerror = () => finish([]);
          safeImage.src = dataUrl;
        } catch { finish([]); }
      };
      img.src = url;
    });
  }

  async function applySwagCoverAccentIfNeeded() {
    if (state.interfaceMode !== 'swag' || state.swagSettings?.accentMode !== 'cover') { swagCoverAccentToken++; return; }
    const song = state.onlineCurrentTrack ? null : songById(state.currentId);
    const remoteCover = state.onlineCurrentTrack?.album_image || state.onlineCurrentTrack?.image || '';
    const localCoverKey = song?.coverBlob ? `local:${song.id}:${coverSrc(song)}` : '';
    const sourceKey = localCoverKey || (remoteCover ? `remote:${remoteCover}` : 'no-cover');
    if (state._swagCoverSourceKey === sourceKey && state._swagCoverAccent) { applySwagSettings(); return; }
    state._swagCoverSourceKey = sourceKey;
    const token = ++swagCoverAccentToken;
    if (!song?.coverBlob && !remoteCover) {
      state._swagCoverAccent = SWAG_PALETTE.violet;
      applySwagSettings(); return;
    }
    try {
      let palette = [];
      if (song?.coverBlob) palette = await extractLocalSwagPalette(song.coverBlob);
      else {
        let parsed;
        try { parsed = new URL(remoteCover); } catch { parsed = null; }
        if (parsed && ['https:', 'http:'].includes(parsed.protocol)) palette = await extractRemoteSwagPalette(parsed.href);
      }
      if (token !== swagCoverAccentToken || state.interfaceMode !== 'swag' || state.swagSettings?.accentMode !== 'cover' || state._swagCoverSourceKey !== sourceKey) return;
      let accent = cssColorToHex(palette[0]);
      if (accent) {
        const sampled = hexToRgb(accent);
        if (sampled) {
          const hsl = rgbToHsl(sampled.r, sampled.g, sampled.b);
          if (hsl[1] < .16) {
            // Monochrome artwork still gets a distinct color mood instead of a muddy gray accent.
            hsl[0] = 215; hsl[1] = .68; hsl[2] = Math.min(.62, Math.max(.42, hsl[2]));
            accent = hslToHex(...hsl);
          }
        }
        state._swagCoverAccent = [accent, secondaryFor(accent)];
      } else {
        // If a remote host denies image access, retain the last successful sampled palette.
        if (!state._swagCoverAccent) state._swagCoverAccent = SWAG_PALETTE.violet;
      }
      applySwagSettings();
    } catch (err) {
      if (token !== swagCoverAccentToken) return;
      console.debug('No se pudo extraer la paleta de la portada para ẞetaSwag.', err);
      if (!state._swagCoverAccent) state._swagCoverAccent = SWAG_PALETTE.violet;
      applySwagSettings();
    }
  }

  async function applyWinCoverAccentIfNeeded() {
    if (state.interfaceMode !== 'win' || state.winSettings?.accentMode !== 'cover') { winCoverAccentToken++; return; }
    const song = state.onlineCurrentTrack ? null : songById(state.currentId);
    const remoteCover = state.onlineCurrentTrack?.album_image || state.onlineCurrentTrack?.image || '';
    const localCoverKey = song?.coverBlob ? `local:${song.id}:${coverSrc(song)}` : '';
    const sourceKey = localCoverKey || (remoteCover ? `remote:${remoteCover}` : 'no-cover');
    if (state._winCoverSourceKey === sourceKey && state._winCoverAccent) { applyWinSettings(); return; }
    state._winCoverSourceKey = sourceKey;
    const token = ++winCoverAccentToken;
    if (!song?.coverBlob && !remoteCover) { state._winCoverAccent = WIN_PALETTE.cyan; applyWinSettings(); return; }
    try {
      let palette = [];
      if (song?.coverBlob) palette = await extractLocalSwagPalette(song.coverBlob);
      else {
        let parsed; try { parsed = new URL(remoteCover); } catch { parsed = null; }
        if (parsed && ['https:', 'http:'].includes(parsed.protocol)) palette = await extractRemoteSwagPalette(parsed.href);
      }
      if (token !== winCoverAccentToken || state.interfaceMode !== 'win' || state.winSettings?.accentMode !== 'cover' || state._winCoverSourceKey !== sourceKey) return;
      let accent = cssColorToHex(palette[0]);
      if (accent) {
        const rgb = hexToRgb(accent);
        if (rgb) {
          const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
          if (hsl[1] < .16) { hsl[0] = 198; hsl[1] = .64; hsl[2] = Math.min(.62, Math.max(.42, hsl[2])); }
          else { hsl[1] = Math.max(.46, hsl[1]); hsl[2] = Math.min(.7, Math.max(.42, hsl[2])); }
          accent = hslToHex(...hsl);
        }
        state._winCoverAccent = [accent, secondaryFor(accent)];
      } else if (!state._winCoverAccent) state._winCoverAccent = WIN_PALETTE.cyan;
      applyWinSettings();
    } catch (err) {
      if (token !== winCoverAccentToken) return;
      console.debug('No se pudo extraer el color de la portada para ẞetaWin.', err);
      if (!state._winCoverAccent) state._winCoverAccent = WIN_PALETTE.cyan;
      applyWinSettings();
    }
  }

  function applyCoverAccentIfNeeded(){
    applySwagCoverAccentIfNeeded();
    applyWinCoverAccentIfNeeded();
    applyWinUiCoverAccentIfNeeded();
    if(state.interfaceMode!=='modern'||state.designSettings?.accentMode!=='cover')return;
    if(!els.coverArt||els.coverArt.hidden){state._coverAccent=DESIGN_PALETTE.orange;applyDesignSettings();return;}
    try{const img=els.coverArt;if(!img.complete||!img.naturalWidth)return;const canvas=document.createElement('canvas');canvas.width=24;canvas.height=24;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,24,24);const data=ctx.getImageData(0,0,24,24).data;let r=0,g=0,b=0,n=0;for(let i=0;i<data.length;i+=16){const a=data[i+3]/255;if(a<.5)continue;const hi=Math.max(data[i],data[i+1],data[i+2]),lo=Math.min(data[i],data[i+1],data[i+2]);if(hi-lo<12)continue;r+=data[i];g+=data[i+1];b+=data[i+2];n++;}if(!n){for(let i=0;i<data.length;i+=16){if(data[i+3]<128)continue;r+=data[i];g+=data[i+1];b+=data[i+2];n++;}}if(n){let rr=Math.round(r/n),gg=Math.round(g/n),bb=Math.round(b/n);const h=rgbToHsl(rr,gg,bb);h[1]=Math.max(.5,h[1]);h[2]=Math.min(.72,Math.max(.48,h[2]));const accent=hslToHex(...h);state._coverAccent=[accent,secondaryFor(accent)];applyDesignSettings();}}
    catch(err){console.debug('No se pudo extraer el color de la portada; se vuelve al color naranja.',err);state._coverAccent=DESIGN_PALETTE.orange;applyDesignSettings();}
  }

  function openEqualizer(){
    const skin=state.interfaceMode==='premium'?'premium':state.interfaceMode==='win'?'win':state.interfaceMode==='winui'?'winui':'standard';
    let modal=document.getElementById('equalizerModal');
    if(modal&&modal.dataset.eqSkin!==skin){stopEqAnimation();modal.remove();modal=null;}
    if(!modal){modal=createEqualizerModal(skin);document.body.appendChild(modal);}
    modal.classList.add('open');modal.setAttribute('aria-hidden','false');renderEqMode(modal);syncEqualizerUI();startEqAnimation();
  }
  function closeModalById(id){const m=document.getElementById(id);if(m){m.classList.remove('open');m.setAttribute('aria-hidden','true');if(id==='equalizerModal')stopEqAnimation();}}
  function createEqualizerModal(skin='standard'){
    const m=document.createElement('div');m.id='equalizerModal';m.className=`settings-overlay eq-interface-${skin}`;m.dataset.eqSkin=skin;m.setAttribute('aria-hidden','true');
    const header=skin==='win'
      ? `<div class="eq-win-banner"><span class="eq-win-led"></span><span>ẞETA AUDIO ENGINE</span><b>DSP · REAL-TIME PROCESSING</b></div><div class="settings-header"><div><span class="settings-eyebrow">ẞETAWIN / AUDIO WORKSPACE</span><h2>Audio Engine</h2><p class="modal-subtitle">Procesamiento en tiempo real · control de ganancia y dinámica</p></div><button class="settings-close" data-close-eq aria-label="Cerrar ecualizador">×</button></div>`
      : skin==='winui'
      ? `<div class="settings-header"><div><span class="settings-eyebrow">ẞETAWINUI · FLUENT AUDIO</span><h2>Audio Engine</h2><p class="modal-subtitle">Esculpe la respuesta, controla la escena estéreo y protege los picos.</p></div><button class="settings-close" data-close-eq aria-label="Cerrar ecualizador">×</button></div><div class="eq-engine-summary"><div><span class="eq-summary-icon">≋</span><span><strong>ẞeta Audio Engine</strong><small>Procesamiento local</small></span></div><div><span class="eq-engine-led"></span><span><strong id="eqEngineStatus">Motor preparado</strong><small>Sin servicios externos</small></span></div><div><strong id="eqSummaryMode">20 BANDAS</strong><small>Modo de ecualización</small></div></div>`
      : skin==='premium'
      ? `<div class="eq-premium-masthead"><span class="eq-premium-mark">≋</span><div><span class="settings-eyebrow">ẞETAPREMIUM · AUDIO LAB</span><h2>Ecualizador</h2><p class="modal-subtitle">Modela el sonido con precisión. Cada ajuste se aplica en tiempo real.</p></div><span class="eq-premium-status"><i></i> DSP LOCAL</span><button class="settings-close" data-close-eq aria-label="Cerrar ecualizador">×</button></div><div class="eq-engine-summary"><div><span class="eq-summary-icon">⌁</span><span><strong>ẞeta Audio Engine</strong><small>Procesamiento local</small></span></div><div><span class="eq-engine-led"></span><span><strong id="eqEngineStatus">Motor preparado</strong><small>Sin servicios externos</small></span></div><div><strong id="eqSummaryMode">20 BANDAS</strong><small>Modo de ecualización</small></div></div>`
      : `<div class="settings-header"><div><span class="settings-eyebrow">ẞETA AUDIO ENGINE · DSP</span><h2>Ecualizador profesional</h2><p class="modal-subtitle">Filtros reales · margen de ganancia · estéreo · perfiles guardables</p></div><button class="settings-close" data-close-eq aria-label="Cerrar ecualizador">×</button></div>`;
    m.innerHTML=`<section class="settings-modal glass audio-eq-modal eq-modal-${skin} eq-engine-modal">
      ${header}
      <div class="eq-engine-toolbar">
        <label class="eq-master-toggle"><input id="eqEnabledToggle" type="checkbox"><span class="eq-toggle-track"><i></i></span><span><strong>Procesamiento EQ</strong><small>Activar / omitir filtros</small></span></label>
        <div class="eq-toolbar-actions"><button type="button" class="secondary-btn" data-eq-ab title="Compara dos configuraciones A/B">A/B · Preparar</button><button type="button" class="secondary-btn" data-eq-original title="Comparar con el audio sin EQ, Bass Boost, Loudness ni efectos de anchura estéreo">Original</button><span class="eq-safe-chip"><i></i><span id="eqProtectionText">Headroom automático</span></span></div>
      </div>
      <div class="eq-topbar eq-engine-topbar"><div class="eq-preset-wrap"><span>PERFIL DE SONIDO</span><select id="eqPreset"><option value="flat">Flat / Original</option><option value="bass">Bass</option><option value="deepbass">Deep Bass</option><option value="rock">Rock</option><option value="pop">Pop</option><option value="vocal">Vocal</option><option value="electronic">Electronic</option><option value="acoustic">Acoustic</option><option value="podcast">Podcast / Voz</option><option value="night">Night</option><option value="treble">Detalle / Agudos</option><option value="custom">Personalizado</option></select></div><button class="secondary-btn" type="button" data-eq-save-profile>Guardar perfil</button><button class="secondary-btn" type="button" data-eq-export>Exportar</button><label class="secondary-btn eq-import-btn">Importar<input id="eqImportFile" type="file" accept="application/json,.json" hidden></label><button class="secondary-btn" type="button" data-reset-eq>Restablecer</button></div>
      <div class="eq-mode-switch" role="tablist" aria-label="Modo del ecualizador"><button type="button" role="tab" data-eq-mode="graphic10">10 bandas</button><button type="button" role="tab" data-eq-mode="graphic20">20 bandas</button><button type="button" role="tab" data-eq-mode="parametric">Paramétrico</button><span id="eqModeDescription">Control rápido de diez bandas</span></div>
      <div class="eq-graph-panel"><div class="eq-graph-heading"><div><strong id="eqGraphTitle">Curva de respuesta</strong><small id="eqGraphHint">Representación aproximada de la curva del ecualizador</small></div><div class="eq-graph-tabs"><button type="button" data-eq-view="curve" class="active">Curva EQ</button><button type="button" data-eq-view="spectrum">Espectro en vivo</button></div></div><canvas id="eqGraphCanvas" height="144" aria-label="Curva de respuesta del ecualizador"></canvas></div>
      <div class="eq-section-heading"><div><span>02 / FREQUENCY SHAPER</span><strong>Balance de frecuencias</strong><small>Ajusta cada banda y observa la curva en tiempo real.</small></div><div class="eq-range-legend"><span>−15 dB</span><i></i><span>0 dB</span><i></i><span>+15 dB</span></div></div>
      <div class="eq-band-rack aimp-eq" id="eqBandRack" aria-label="Bandas de ecualización"></div>
      <div class="eq-parametric-panel" id="eqParametricPanel" hidden></div>
      <div class="eq-section-heading eq-controls-heading"><div><span>03 / SIGNAL PROCESSING</span><strong>Cadena de señal</strong><small>Ganancia, imagen estéreo y protección dinámica.</small></div></div>
      <div class="eq-bottom-grid eq-engine-controls">
        <div class="eq-control eq-control-wide"><div><strong>Preamp / ganancia previa</strong><output id="preampVal">0 dB</output></div><input id="preampSlider" type="range" min="-12" max="6" step="0.5" value="0" aria-label="Ganancia previa"><small>El headroom automático intenta conservar margen frente a picos.</small></div>
        <div class="eq-control"><div><strong>Bass Boost</strong><output id="bassVal">0 dB</output></div><input id="bassSlider" type="range" min="-6" max="9" step="0.5" value="0" aria-label="Refuerzo de graves"><small>Refuerzo / control de graves mediante filtro low-shelf.</small></div>
        <div class="eq-control"><div><strong>Balance estéreo</strong><output id="balanceVal">Centro</output></div><input id="balanceSlider" type="range" min="-1" max="1" step="0.01" value="0" aria-label="Balance estéreo"><small>Izquierda ← · → Derecha</small></div>
        <div class="eq-control"><div><strong>Anchura estéreo</strong><output id="widthVal">100%</output></div><input id="widthSlider" type="range" min="0" max="2" step="0.01" value="1" aria-label="Anchura estéreo"><small>0% mono · 100% original · 200% ampliado.</small></div>
      </div>
      <div class="eq-feature-grid">
        <label class="eq-feature-card"><span class="eq-feature-icon">↔</span><span><strong>ReplayGain</strong><small>Normalización con ganancia de pista o álbum disponible.</small></span><input id="eqReplayGainToggle" type="checkbox"><i></i></label>
        <label class="eq-feature-card"><span class="eq-feature-icon">◖</span><span><strong>Loudness</strong><small>Compensación tonal suave a volumen bajo.</small></span><input id="eqLoudnessToggle" type="checkbox"><i></i></label>
        <label class="eq-feature-card"><span class="eq-feature-icon">◉</span><span><strong>Crossfeed suave</strong><small>Reduce ligeramente la separación de canales para auriculares.</small></span><input id="eqCrossfeedToggle" type="checkbox"><i></i></label>
        <label class="eq-feature-card"><span class="eq-feature-icon">⌁</span><span><strong>Limitador de picos</strong><small>Compresor final rápido para controlar picos excesivos.</small></span><input id="eqLimiterToggle" type="checkbox"><i></i></label>
      </div>
      <p class="eq-engine-footnote">La protección es dinámica, no un limitador brickwall certificado. El resultado final también depende del archivo, el volumen y el equipo de salida.</p>
      <div class="modal-actions"><button class="secondary-btn" data-close-eq>Cerrar</button></div>
    </section>`;
    m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-close-eq]'))closeModalById('equalizerModal');});
    m.querySelector('#eqEnabledToggle').addEventListener('change',e=>{state.eqEnabled=e.target.checked;applyAudioSettings();syncEqualizerUI();persistState();});
    m.querySelectorAll('[data-eq-mode]').forEach(btn=>btn.addEventListener('click',()=>{state.eqMode=btn.dataset.eqMode;applyAudioSettings();renderEqMode(m);syncEqualizerUI();persistState();}));
    m.querySelectorAll('[data-eq-view]').forEach(btn=>btn.addEventListener('click',()=>{m.querySelectorAll('[data-eq-view]').forEach(b=>b.classList.toggle('active',b===btn));m.dataset.eqView=btn.dataset.eqView;const c=m.querySelector('#eqGraphCanvas');c.setAttribute('aria-label',btn.dataset.eqView==='spectrum'?'Analizador del espectro de audio':'Curva de respuesta del ecualizador');m.querySelector('#eqGraphTitle').textContent=btn.dataset.eqView==='spectrum'?'Espectro de audio en vivo':'Curva de respuesta';m.querySelector('#eqGraphHint').textContent=btn.dataset.eqView==='spectrum'?'Analizador FFT; solo se actualiza mientras esta ventana está abierta.':'Respuesta calculada a partir de los filtros activos.';drawEqGraph();}));
    m.querySelector('#eqPreset').addEventListener('change',e=>{const v=e.target.value;if(v.startsWith('profile:')){const profile=state.eqProfiles.find(p=>p.id===v.slice(8));if(profile)loadEqConfig(profile.config);return;}applyEqPreset(v);});
    m.querySelector('[data-reset-eq]').addEventListener('click',()=>applyEqPreset('flat'));
    m.querySelector('[data-eq-save-profile]').addEventListener('click',saveEqProfile);
    m.querySelector('[data-eq-export]').addEventListener('click',exportEqProfile);
    m.querySelector('#eqImportFile').addEventListener('change',importEqProfile);
    m.querySelector('[data-eq-ab]').addEventListener('click',toggleEqAB);
    m.querySelector('[data-eq-original]').addEventListener('click',toggleEqOriginal);
    m.querySelector('#preampSlider').addEventListener('input',e=>{state.preampDb=Number(e.target.value);state.eqPresetName='custom';applyAudioSettings();syncEqualizerUI();persistState();});
    m.querySelector('#bassSlider').addEventListener('input',e=>{state.bassBoost=Number(e.target.value);state.eqPresetName='custom';applyAudioSettings();syncEqualizerUI();persistState();});
    m.querySelector('#balanceSlider').addEventListener('input',e=>{state.balance=Number(e.target.value);applyAudioSettings();syncEqualizerUI();persistState();});
    m.querySelector('#widthSlider').addEventListener('input',e=>{state.stereoWidth=Number(e.target.value);applyAudioSettings();syncEqualizerUI();persistState();});
    m.querySelector('#eqReplayGainToggle').addEventListener('change',e=>{state.replayGainEnabled=e.target.checked;applyReplayGain();syncEqualizerUI();persistState();});
    m.querySelector('#eqLoudnessToggle').addEventListener('change',e=>{state.loudnessEnabled=e.target.checked;applyAudioSettings();persistState();});
    m.querySelector('#eqCrossfeedToggle').addEventListener('change',e=>{state.crossfeedEnabled=e.target.checked;applyAudioSettings();persistState();});
    m.querySelector('#eqLimiterToggle').addEventListener('change',e=>{state.finalLimiterEnabled=e.target.checked;applyAudioSettings();syncEqualizerUI();persistState();});
    return m;
  }
  function createEqBandSlider(index,mode){
    const actualIndex=mode==='graphic10'?EQ_10_INDICES[index]:index;
    const freq=EQ_FREQUENCIES[actualIndex],label=mode==='graphic10'?EQ_10_LABELS[index]:EQ_LABELS[index];
    const wrap=document.createElement('label');wrap.className='eq-band';wrap.innerHTML=`<output id="eqVal${actualIndex}">0 dB</output><input aria-label="${freq} Hz" type="range" min="-15" max="15" step="0.5" value="0" data-eq="${actualIndex}"><span>${label}<small>${freq>=1000?'kHz':'Hz'}</small></span>`;
    const range=wrap.querySelector('input');range.addEventListener('input',()=>{state.eqBands[actualIndex]=Number(range.value);state.eqPresetName='custom';applyAudioSettings();syncEqualizerUI();persistState();});return wrap;
  }
  function renderEqMode(modal){
    if(!modal)return;const mode=state.eqMode||'graphic20',rack=modal.querySelector('#eqBandRack'),param=modal.querySelector('#eqParametricPanel');rack.dataset.eqLayout=mode==='graphic10'?'10':'20';
    modal.querySelectorAll('[data-eq-mode]').forEach(b=>{const active=b.dataset.eqMode===mode;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active));});
    rack.hidden=mode==='parametric';param.hidden=mode!=='parametric';rack.replaceChildren();
    if(mode!=='parametric'){const indices=mode==='graphic10'?Array.from({length:10},(_,i)=>i):Array.from({length:20},(_,i)=>i);indices.forEach(i=>rack.appendChild(createEqBandSlider(i,mode)));}
    else {
      param.innerHTML=state.parametricBands.map((b,i)=>`<div class="eq-param-card" data-param-card="${i}"><div class="eq-param-head"><strong>Filtro ${i+1}</strong><output id="paramGain${i}">${b.gain>0?'+':''}${b.gain.toFixed(1)} dB</output></div><label>Frecuencia <output id="paramFreq${i}">${Math.round(b.frequency)} Hz</output><input data-param="${i}" data-param-field="frequency" type="range" min="0" max="1000" step="1" value="${Math.round(1000*Math.log(clamp(Number(b.frequency)||EQ_PARAM_DEFAULTS[i].frequency,20,20000)/20)/Math.log(1000))}"></label><label>Ganancia <input data-param="${i}" data-param-field="gain" type="range" min="-12" max="12" step="0.5" value="${b.gain}"></label><label>Q / anchura <output id="paramQ${i}">${b.q.toFixed(2)}</output><input data-param="${i}" data-param-field="q" type="range" min="0.3" max="8" step="0.05" value="${b.q}"></label></div>`).join('');
      param.querySelectorAll('[data-param]').forEach(input=>input.addEventListener('input',()=>{const i=Number(input.dataset.param),field=input.dataset.paramField;state.parametricBands[i][field]=field==='frequency'?20*Math.pow(1000,Number(input.value)/1000):Number(input.value);state.eqPresetName='custom';applyAudioSettings();syncEqualizerUI();persistState();}));
    }
    modal.querySelector('#eqModeDescription').textContent=mode==='graphic10'?'Control rápido de diez bandas':mode==='graphic20'?'Ajuste de veinte bandas en pasos de frecuencia más finos':'Cinco filtros paramétricos con frecuencia, ganancia y Q independientes';
    const summary=modal.querySelector('#eqSummaryMode');if(summary)summary.textContent=mode==='graphic10'?'10 BANDAS':mode==='graphic20'?'20 BANDAS':'PARAMÉTRICO';
    syncEqualizerUI();
  }
  function syncEqualizerUI(){
    const m=document.getElementById('equalizerModal');if(!m)return;
    const enabled=m.querySelector('#eqEnabledToggle');if(enabled)enabled.checked=state.eqEnabled!==false;
    m.querySelectorAll('[data-eq]').forEach(x=>{const i=Number(x.dataset.eq),v=Number(state.eqBands?.[i]||0);x.value=String(v);const out=m.querySelector('#eqVal'+i);if(out)out.textContent=`${v>0?'+':''}${v.toFixed(1)} dB`;});
    const setRange=(id,v)=>{const el=m.querySelector('#'+id);if(el)el.value=String(v);};
    const setText=(id,t)=>{const el=m.querySelector('#'+id);if(el)el.textContent=t;};
    setRange('preampSlider',state.preampDb);setText('preampVal',`${Number(state.preampDb||0)>0?'+':''}${Number(state.preampDb||0).toFixed(1)} dB`);
    setRange('bassSlider',state.bassBoost);setText('bassVal',`${Number(state.bassBoost||0)>0?'+':''}${Number(state.bassBoost||0).toFixed(1)} dB`);
    setRange('balanceSlider',state.balance);setText('balanceVal',state.balance<-.01?`Izq. ${Math.round(Math.abs(state.balance)*100)}%`:state.balance>.01?`Der. ${Math.round(state.balance*100)}%`:'Centro');
    setRange('widthSlider',state.stereoWidth);setText('widthVal',`${Math.round(Number(state.stereoWidth||0)*100)}%`);
    ['eqReplayGainToggle','eqLoudnessToggle','eqCrossfeedToggle','eqLimiterToggle'].forEach((id,i)=>{const el=m.querySelector('#'+id);if(el)el.checked=[state.replayGainEnabled,state.loudnessEnabled,state.crossfeedEnabled,state.finalLimiterEnabled][i];});
    const eqMax=state.eqMode==='graphic10'?10:state.eqMode==='graphic20'?20:5;setText('eqProtectionText',`Headroom · −${Math.max(0,Math.round(-20*Math.log10(Math.max(.0001,getSafeHeadroom()))))} dB`);
    const status=m.querySelector('#eqEngineStatus');if(status)status.textContent=audioGraphReady?'Motor de audio activo':'Motor preparado';
    const preset=m.querySelector('#eqPreset');if(preset){renderEqProfileOptions(preset);const isKnown=[...preset.options].some(o=>o.value===state.eqPresetName);preset.value=isKnown?state.eqPresetName:'custom';}
    const ab=m.querySelector('[data-eq-ab]');if(ab)ab.textContent=eqComparisonSnapshot?`A/B · ${eqComparisonActive}`:'A/B · Preparar';
    const original=m.querySelector('[data-eq-original]');if(original){original.classList.toggle('active',eqOriginalBypass);original.textContent=eqOriginalBypass?'Restaurar EQ':'Original';}
    m.querySelectorAll('[data-param-card]').forEach(card=>{const i=Number(card.dataset.paramCard),b=state.parametricBands[i];if(!b)return;const g=card.querySelector('#paramGain'+i),f=card.querySelector('#paramFreq'+i),q=card.querySelector('#paramQ'+i);if(g)g.textContent=`${b.gain>0?'+':''}${b.gain.toFixed(1)} dB`;if(f)f.textContent=b.frequency>=1000?`${(b.frequency/1000).toFixed(b.frequency>=10000?1:2).replace(/\.?0+$/,'')} kHz`:`${Math.round(b.frequency)} Hz`;if(q)q.textContent=b.q.toFixed(2);});
    if(eqAnimationFrame===0)drawEqGraph();
  }
  function renderEqProfileOptions(select){
    const existing=new Set([...select.options].map(o=>o.value));
    let group=select.querySelector('optgroup[data-user-profiles]');if(!group){group=document.createElement('optgroup');group.label='Mis perfiles';group.dataset.userProfiles='true';select.appendChild(group);}group.replaceChildren();
    state.eqProfiles.forEach(p=>{const opt=document.createElement('option');opt.value=`profile:${p.id}`;opt.textContent=p.name;group.appendChild(opt);});
  }
  function expandEq10(values){const out=Array(20).fill(0);for(let i=0;i<10;i++)out[i*2]=Number(values[i])||0;for(let i=1;i<19;i+=2)out[i]=(out[i-1]+out[i+1])/2;out[19]=out[18];return out;}
  function applyEqPreset(name){
    const presets={flat:[0,0,0,0,0,0,0,0,0,0],bass:[3,4,3,2,1,0,0,0,0,0],deepbass:[5,5,3,1,0,-1,-1,0,0,0],rock:[4,3,2,0,-1,-1,2,3,4,3],pop:[-1,1,3,4,2,0,-1,-1,1,2],vocal:[-3,-2,0,2,4,4,2,0,-1,-2],electronic:[3,2,1,0,-1,1,3,4,3,2],acoustic:[2,1,0,1,2,2,1,2,3,2],podcast:[-4,-3,-1,2,4,4,2,0,-2,-4],night:[2,1,0,1,2,2,1,0,-1,-2],treble:[-2,-2,-1,0,1,2,3,4,4,3]};
    if(name==='custom'){state.eqPresetName='custom';syncEqualizerUI();return;}
    state.eqBands=expandEq10(presets[name]||presets.flat);state.eqMode='graphic20';state.eqEnabled=true;state.eqPresetName=name;state.preampDb=0;state.bassBoost=name==='bass'?2.5:name==='deepbass'?3.5:0;
    if(name==='podcast')state.parametricBands=EQ_PARAM_DEFAULTS.map((b,i)=>({...b,gain:[-2,2,3,1,-2][i]}));
    applyAudioSettings();const m=document.getElementById('equalizerModal');if(m)renderEqMode(m);syncEqualizerUI();persistState();
  }
  function snapshotEqConfig(){return JSON.parse(JSON.stringify({eqEnabled:state.eqEnabled,eqMode:state.eqMode,eqBands:state.eqBands,parametricBands:state.parametricBands,preampDb:state.preampDb,bassBoost:state.bassBoost,balance:state.balance,stereoWidth:state.stereoWidth,loudnessEnabled:state.loudnessEnabled,crossfeedEnabled:state.crossfeedEnabled,finalLimiterEnabled:state.finalLimiterEnabled,replayGainEnabled:state.replayGainEnabled}));}
  function loadEqConfig(config){if(!config||typeof config!=='object'||Array.isArray(config))return;const old=state.eqProfiles;const allowed=['eqEnabled','eqMode','eqBands','parametricBands','preampDb','bassBoost','balance','stereoWidth','loudnessEnabled','crossfeedEnabled','finalLimiterEnabled','replayGainEnabled'];const safe={};for(const key of allowed)if(Object.prototype.hasOwnProperty.call(config,key))safe[key]=config[key];Object.assign(state,safe);state.eqProfiles=old;migrateEqualizerState();state.eqPresetName='custom';applyAudioSettings();const m=document.getElementById('equalizerModal');if(m)renderEqMode(m);syncEqualizerUI();persistState();}
  function saveEqProfile(){const name=prompt('Nombre para este perfil de sonido:','Mi perfil');if(!name||!name.trim())return;const clean=name.trim().slice(0,48),id=(crypto.randomUUID?.()||`profile-${Date.now()}`);state.eqProfiles=state.eqProfiles.filter(p=>p.name.toLocaleLowerCase()!==clean.toLocaleLowerCase());state.eqProfiles.push({id,name:clean,config:snapshotEqConfig(),updatedAt:Date.now()});state.eqProfiles=state.eqProfiles.slice(-60);state.eqPresetName=`profile:${id}`;persistState();syncEqualizerUI();showToast(`Perfil “${clean}” guardado.`);}
  function exportEqProfile(){const payload={product:'ẞetaMusic',type:'beta-audio-profile',version:1,name:state.eqPresetName==='custom'?'Perfil personalizado':state.eqPresetName,config:snapshotEqConfig()};const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='betamusic-audio-profile.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  async function importEqProfile(event){const input=event.target;const file=input.files?.[0];input.value='';if(!file)return;try{if(file.size>256*1024)throw new Error('El archivo supera 256 KB.');const payload=JSON.parse(await file.text());if(payload?.type!=='beta-audio-profile'||payload.version!==1||!payload.config||typeof payload.config!=='object')throw new Error('No es un perfil compatible de ẞetaMusic.');loadEqConfig(payload.config);showToast('Perfil de sonido importado.');}catch(err){console.warn(err);showToast(err.message||'No se pudo importar el perfil.');}}
  function toggleEqAB(){if(!eqComparisonSnapshot){eqComparisonSnapshot={a:snapshotEqConfig(),b:null};eqComparisonActive='B';showToast('Configuración A guardada. Ajusta el sonido y vuelve a pulsar A/B para comparar.');}else if(eqComparisonActive==='B'){eqComparisonSnapshot.b=snapshotEqConfig();eqComparisonActive='A';loadEqConfig(eqComparisonSnapshot.a);showToast('Comparando configuración A.');}else{eqComparisonActive='B';if(eqComparisonSnapshot.b)loadEqConfig(eqComparisonSnapshot.b);showToast('Comparando configuración B.');}syncEqualizerUI();}
  function toggleEqOriginal(){if(!eqOriginalBypass){eqOriginalSnapshot=snapshotEqConfig();eqOriginalBypass=true;state.eqEnabled=false;state.bassBoost=0;state.loudnessEnabled=false;state.stereoWidth=1;state.crossfeedEnabled=false;applyAudioSettings();}else{const restore=eqOriginalSnapshot;eqOriginalBypass=false;eqOriginalSnapshot=null;if(restore)loadEqConfig(restore);}syncEqualizerUI();}
  function drawEqGraph(){
    const m=document.getElementById('equalizerModal'),canvas=m?.querySelector('#eqGraphCanvas');if(!canvas)return;
    const rect=canvas.getBoundingClientRect();if(!rect.width)return;
    const dpr=Math.min(window.devicePixelRatio||1,1.5),w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round((rect.height||144)*dpr));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    const ctx=canvas.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,w,h);
    const themeStyle=getComputedStyle(m),themeAccent=themeStyle.getPropertyValue('--eq-accent').trim()||'#9b8cff';
    const view=m.dataset.eqView||'curve',pad={l:25*dpr,r:12*dpr,t:8*dpr,b:21*dpr},pw=w-pad.l-pad.r,ph=h-pad.t-pad.b;
    ctx.lineWidth=1*dpr;ctx.font=`${9*dpr}px sans-serif`;ctx.textBaseline='middle';
    if(view==='spectrum'){
      const data=analyserNode?new Uint8Array(analyserNode.frequencyBinCount):null;if(data&&audioContext?.state==='running')analyserNode.getByteFrequencyData(data);
      ctx.strokeStyle=state.interfaceMode==='premium'?'rgba(58,65,83,.10)':'rgba(160,175,205,.14)';for(let i=0;i<4;i++){const y=pad.t+ph*(i/3);ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(pad.l+pw,y);ctx.stroke();}
      const bins=56,bw=pw/bins;for(let i=0;i<bins;i++){let magnitude=0;if(data&&audioContext?.state==='running'){const min=Math.floor(Math.pow(i/bins,2.25)*data.length),max=Math.max(min+1,Math.floor(Math.pow((i+1)/bins,2.25)*data.length));for(let k=min;k<Math.min(max,data.length);k++)magnitude=Math.max(magnitude,data[k]/255);}
        const bh=Math.max(2*dpr,magnitude*ph*.9);ctx.fillStyle=state.eqEnabled?themeAccent:'rgba(130,140,160,.55)';ctx.fillRect(pad.l+i*bw+1*dpr,pad.t+ph-bh,Math.max(1,bw-2*dpr),bh);}
      if(!data||audioContext?.state!=='running'){ctx.fillStyle=state.interfaceMode==='premium'?'rgba(65,72,90,.62)':'rgba(190,199,220,.7)';ctx.fillText('Reproduce una canción para ver el espectro',pad.l+8*dpr,pad.t+18*dpr);}return;
    }
    const dbMin=-18,dbMax=18,ys=db=>pad.t+(dbMax-db)/(dbMax-dbMin)*ph;
    ctx.strokeStyle=state.interfaceMode==='premium'?'rgba(58,65,83,.12)':'rgba(160,175,205,.16)';ctx.fillStyle=state.interfaceMode==='premium'?'rgba(65,72,90,.67)':'rgba(190,199,220,.65)';
    for(let db=-18;db<=18;db+=6){const y=ys(db);ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(pad.l+pw,y);ctx.stroke();ctx.fillText(`${db}`,2*dpr,y);}
    const responseFreq=new Float32Array(180);for(let i=0;i<responseFreq.length;i++)responseFreq[i]=25*Math.pow(20000/25,i/(responseFreq.length-1));
    const actualDb=new Float32Array(responseFreq.length);let hasLiveResponse=false;
    if(audioGraphReady&&eqFilters.length&&eqFilters.every(filter=>typeof filter.getFrequencyResponse==='function')){
      const mags=new Float32Array(responseFreq.length),phase=new Float32Array(responseFreq.length);hasLiveResponse=true;
      for(const filter of eqFilters){filter.getFrequencyResponse(responseFreq,mags,phase);for(let j=0;j<mags.length;j++)actualDb[j]+=20*Math.log10(Math.max(1e-6,mags[j]));}
      if(bassFilter){bassFilter.getFrequencyResponse(responseFreq,mags,phase);for(let j=0;j<mags.length;j++)actualDb[j]+=20*Math.log10(Math.max(1e-6,mags[j]));}
    }
    const gains=getEqBandGains(),points=[];
    for(let p=0;p<responseFreq.length;p++){
      const f=responseFreq[p];let db=actualDb[p];
      if(!hasLiveResponse){
        if(state.eqEnabled&&state.eqMode!=='parametric'){for(let i=0;i<EQ_FREQUENCIES.length;i++){const distance=Math.log(f/EQ_FREQUENCIES[i]);db+=gains[i]*Math.exp(-(distance*distance)/(2*(state.eqMode==='graphic10'?.36:.22)**2));}}
        else if(state.eqEnabled){for(const band of state.parametricBands){const distance=Math.log(f/Math.max(20,band.frequency)),sigma=Math.max(.08,Math.log(2)/Math.max(.3,band.q));db+=band.gain*Math.exp(-(distance*distance)/(2*sigma*sigma));}}
        if(state.eqEnabled)db+=Number(state.bassBoost||0)/(1+Math.pow(f/82,2));
      }
      db=clamp(db,-18,18);points.push([pad.l+p/(responseFreq.length-1)*pw,ys(db)]);
    }
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=state.eqEnabled?themeAccent:'rgba(140,150,170,.72)';ctx.lineWidth=2*dpr;ctx.stroke();
    ctx.lineTo(pad.l+pw,ys(0));ctx.lineTo(pad.l,ys(0));ctx.closePath();ctx.globalAlpha=state.eqEnabled?.12:.08;ctx.fillStyle=state.eqEnabled?themeAccent:'rgba(140,150,170,1)';ctx.fill();ctx.globalAlpha=1;
    [['31',0],['125',.2],['500',.4],['2k',.6],['8k',.8],['20k',1]].forEach(([label,ratio])=>{ctx.fillStyle=state.interfaceMode==='premium'?'rgba(65,72,90,.67)':'rgba(190,199,220,.65)';ctx.fillText(label,pad.l+pw*ratio-7*dpr,h-8*dpr);});
  }
  function startEqAnimation(){stopEqAnimation();const tick=now=>{const m=document.getElementById('equalizerModal');if(!m||!m.classList.contains('open')){eqAnimationFrame=0;return;}if(now-eqLastDrawAt>42){drawEqGraph();eqLastDrawAt=now;}eqAnimationFrame=requestAnimationFrame(tick);};eqAnimationFrame=requestAnimationFrame(tick);}
  function stopEqAnimation(){if(eqAnimationFrame)cancelAnimationFrame(eqAnimationFrame);eqAnimationFrame=0;}
  function toggleMiniPlayer(force){state.miniPlayer=typeof force==='boolean'?force:!state.miniPlayer;document.body.classList.toggle('mini-player-mode',state.miniPlayer);persistState();showToast(state.miniPlayer?'Mini reproductor activado':'Mini reproductor desactivado');}
  function openStatsModal(){
    let modal=document.getElementById('statsModal');
    if(!modal){modal=document.createElement('div');modal.id='statsModal';modal.className='settings-overlay';modal.setAttribute('aria-hidden','true');document.body.appendChild(modal);}
    const stats=window.BetaMusicStatistics?.summarize(state.library,state.history) || {
      totalSongs:state.library.length,totalPlays:state.library.reduce((n,s)=>n+(Number(s.playCount)||0),0),
      favorites:state.library.filter(s=>s.favorite).length,averageRating:0,listenedSeconds:0,
      totalBytes:state.library.reduce((n,s)=>n+(Number(s.size)||0),0),durationSeconds:state.library.reduce((n,s)=>n+(Number(s.duration)||0),0),
      playedSongs:0,historyRecords:state.history.length,topSongs:[],topArtists:[],daily:[]
    };
    const listeningTime=seconds=>{const value=Math.max(0,Math.floor(Number(seconds)||0));const hours=Math.floor(value/3600),minutes=Math.floor((value%3600)/60);return hours?`${hours} h ${minutes} min`:`${minutes} min`;};
    const topSongs=stats.topSongs.length?stats.topSongs.map((song,index)=>`<li><span class="stats-rank">${index+1}</span><span class="stats-item-copy"><strong>${escapeHTML(song.title)}</strong><small>${escapeHTML(song.artist)}</small></span><span class="stats-item-value">${song.plays} <small>reprod.</small></span></li>`).join(''):'<li class="stats-empty-row">Todavía no hay suficientes reproducciones.</li>';
    const topArtists=stats.topArtists.length?stats.topArtists.map((artist,index)=>`<li><span class="stats-rank">${index+1}</span><span class="stats-item-copy"><strong>${escapeHTML(artist.artist)}</strong><small>${artist.songs} canción${artist.songs===1?'':'es'}</small></span><span class="stats-item-value">${artist.plays} <small>reprod.</small></span></li>`).join(''):'<li class="stats-empty-row">Los artistas aparecerán al escuchar música.</li>';
    const daily=stats.daily.map(day=>`<div class="stats-day" title="${escapeAttr(day.dateLabel)}: ${day.plays} reproducciones"><div class="stats-bar-track"><i style="--bar-height:${Math.max(2,day.percent)}%"></i></div><strong>${day.plays}</strong><span>${escapeHTML(day.label)}</span></div>`).join('');
    const maxPlays=stats.daily.reduce((n,day)=>n+day.plays,0);
    modal.innerHTML=`<section class="settings-modal glass stats-modal" role="dialog" aria-modal="true" aria-labelledby="statsTitle">
      <div class="settings-header"><div><span class="settings-eyebrow">ẞETAMUSIC · RESUMEN LOCAL</span><h2 id="statsTitle">Estadísticas musicales</h2><p class="modal-subtitle">Tus hábitos de escucha, calculados en este equipo. No se envían a ningún servidor.</p></div><button class="settings-close" data-close-stats type="button" aria-label="Cerrar estadísticas">×</button></div>
      <div class="stats-grid stats-grid-primary">
        <div><strong>${stats.totalSongs.toLocaleString('es-ES')}</strong><span>Canciones en biblioteca</span></div>
        <div><strong>${stats.totalPlays.toLocaleString('es-ES')}</strong><span>Reproducciones</span></div>
        <div><strong>${listeningTime(stats.listenedSeconds)}</strong><span>Tiempo escuchado</span></div>
        <div><strong>${stats.playedSongs.toLocaleString('es-ES')}</strong><span>Canciones reproducidas</span></div>
        <div><strong>${stats.favorites.toLocaleString('es-ES')}</strong><span>Favoritas</span></div>
        <div><strong>${stats.averageRating.toFixed(1)}</strong><span>Valoración media</span></div>
      </div>
      <div class="stats-detail-grid">
        <section class="stats-panel"><div class="stats-panel-heading"><div><h3>Actividad reciente</h3><p>Reproducciones por día · últimos 7 días</p></div><strong>${maxPlays}</strong></div><div class="stats-week-chart">${daily || '<p class="stats-empty">Todavía no hay actividad registrada.</p>'}</div></section>
        <section class="stats-panel"><div class="stats-panel-heading"><div><h3>Canciones más escuchadas</h3><p>Ordenadas por reproducciones</p></div></div><ol class="stats-ranking">${topSongs}</ol></section>
        <section class="stats-panel"><div class="stats-panel-heading"><div><h3>Artistas principales</h3><p>Por reproducciones acumuladas</p></div></div><ol class="stats-ranking">${topArtists}</ol></section>
      </div>
      <div class="stats-footer">${state.playlists.length} playlist${state.playlists.length===1?'':'s'} · ${stats.historyRecords} registros de historial reciente · ${formatBytes(stats.totalBytes)} de archivos · ${formatTime(stats.durationSeconds)} de música en la biblioteca</div>
    </section>`;
    modal.onclick=event=>{if(event.target===modal||event.target.closest('[data-close-stats]'))closeModalById('statsModal');};
    modal.classList.add('open');modal.setAttribute('aria-hidden','false');
  }

  function applyTheme(theme){state.theme=theme;document.documentElement.dataset.theme=theme;persistState();}
  function showDetailedStats(){openStatsModal();}
  function handleEnhancedAction(e){if(e.target.closest('#emptyAddBtn')){els.filePicker.click();return;}}
  function setupMediaSession(){if(!('mediaSession' in navigator))return;const bind=(name,fn)=>{try{navigator.mediaSession.setActionHandler(name,fn);}catch{}};bind('play',()=>els.audio.play());bind('pause',()=>els.audio.pause());bind('nexttrack',()=>playNext(true));bind('previoustrack',playPrevious);}
  async function removeSong(id){const song=songById(id);if(!song)return;if(!confirm(`¿Eliminar “${song.title}” de la biblioteca?`))return;try{if(id===state.currentId)currentLoadToken++;await Promise.all([idbRequest(tx(SONG_STORE,'readwrite').delete(id)),idbRequest(tx(AUDIO_STORE,'readwrite').delete(id))]);state.library=state.library.filter(s=>s.id!==id);rebuildSongLookup();const staleCoverUrl=coverCache.get(id);if(staleCoverUrl){URL.revokeObjectURL(staleCoverUrl);coverCache.delete(id);}state.queueIds=state.queueIds.filter(x=>x!==id);state.bpmFlowApplied=false;state.playlists.forEach(p=>p.songIds=p.songIds.filter(x=>x!==id));for(const p of state.playlists)await idbRequest(tx(PLAYLIST_STORE,'readwrite').put(p));if(id===state.currentId){state.currentId=state.queueIds[0]||null;if(state.currentId)await setCurrentTrack(state.currentId);else{els.audio.pause();releaseAudioUrl();els.audio.removeAttribute('src');els.audio.load();}}renderAll();}catch(e){console.error(e);showToast('No se pudo eliminar.');}}
  function emptyStateHTML(title,message){return `<div class="empty-state"><div><div class="empty-icon">♫</div><h3>${escapeHTML(title)}</h3><p>${escapeHTML(message)}</p>${!state.library.length?'<button class="primary-btn" id="emptyAddBtn">Añadir música</button>':''}</div></div>`;}
  let activeSettingsCategory = 'appearance';
  function settingsCategoryForTitle(title) {
    const value = String(title || '').trim().toLocaleUpperCase();
    if (value.includes('APARIENCIA')) return 'appearance';
    if (value.includes('ATAJOS')) return 'shortcuts';
    if (value.includes('BIBLIOTECA')) return 'library';
    if (value.includes('REPRODUCCIÓN') || value === 'FADE' || value.includes('CONTROLES DE ENTRADA')) return 'playback';
    if (value.includes('RENDIMIENTO')) return 'effects';
    if (value.includes('ESCRITORIO')) return 'desktop';
    if (value.includes('CUENTA')) return 'account';
    if (value.includes('ONLINE')) return 'online';
    if (value.includes('DATOS')) return 'data';
    return 'appearance';
  }
  function selectSettingsCategory(category) {
    const content = document.querySelector('#settingsOverlay .settings-content');
    if (!content) return;
    const valid = ['appearance','shortcuts','library','playback','effects','desktop','account','online','data'];
    activeSettingsCategory = valid.includes(category) ? category : 'appearance';
    content.querySelectorAll('.settings-sections-body > .settings-section').forEach(section => { section.hidden = section.dataset.settingsCategory !== activeSettingsCategory; });
    content.querySelectorAll('.settings-category-button').forEach(button => {
      const active = button.dataset.category === activeSettingsCategory;
      button.classList.toggle('active', active); button.setAttribute('aria-pressed', String(active));
    });
    const body = content.querySelector('.settings-sections-body'); if (body) body.scrollTop = 0;
  }
  function setupSettingsCategories() {
    const content = document.querySelector('#settingsOverlay .settings-content');
    if (!content || content.dataset.categoriesReady === 'true') return;
    content.dataset.categoriesReady = 'true';
    const sections = [...content.children].filter(node => node.classList?.contains('settings-section'));
    const nav = document.createElement('nav'); nav.className = 'settings-category-nav'; nav.setAttribute('aria-label','Categorías de configuración');
    const categories = [
      ['appearance','Apariencia','◈'],['shortcuts','Atajos','⌘'],['library','Biblioteca','▧'],['playback','Reproducción','♫'],['effects','Rendimiento','◌'],['desktop','Widget y escritorio','▣'],['account','Cuenta','◎'],['online','ẞeta Online','↗'],['data','Datos','▤']
    ];
    categories.forEach(([key,label,icon]) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'settings-category-button'; button.dataset.category = key;
      button.innerHTML = `<span aria-hidden="true">${icon}</span><strong>${label}</strong>`;
      button.addEventListener('click', () => selectSettingsCategory(key)); nav.appendChild(button);
    });
    const body = document.createElement('div'); body.className = 'settings-sections-body';
    sections.forEach(section => {
      const title = section.querySelector('.settings-section-title')?.textContent || '';
      section.dataset.settingsCategory = settingsCategoryForTitle(title);
      body.appendChild(section);
    });
    content.replaceChildren(nav, body);
    content.closest('.settings-modal')?.classList.add('category-settings-modal');
    selectSettingsCategory('appearance');
  }
  function openSettings(category = activeSettingsCategory){setupSettingsCategories();els.settingsOverlay.classList.add('open');els.settingsOverlay.setAttribute('aria-hidden','false');selectSettingsCategory(category);syncPlaybackSettingsUI();syncDesignSettingsUI();} function closeSettings(){els.settingsOverlay.classList.remove('open');els.settingsOverlay.setAttribute('aria-hidden','true');}
  function bindPlaybackSettings(){
    const bind=(el,fn)=>{if(!el)return;el.addEventListener('change',fn);};
    bind(els.performanceModeToggle, () => {
      const enable = els.performanceModeToggle.checked;
      if (enable && !state.performanceMode) state.performanceRestore = { glassEnabled: state.glassEnabled, transparencyEnabled: state.transparencyEnabled, animationsEnabled: state.animationsEnabled };
      state.performanceMode = enable;
      state.performanceProfile = 'custom';
      if (!enable && state.performanceRestore) {
        state.glassEnabled = state.performanceRestore.glassEnabled !== false;
        state.transparencyEnabled = state.performanceRestore.transparencyEnabled !== false;
        state.animationsEnabled = state.performanceRestore.animationsEnabled !== false;
        state.performanceRestore = null;
      }
      applyPerformanceMode(); syncPlaybackSettingsUI(); persistState();
    });
    bind(els.glassEffectToggle,()=>{state.glassEnabled=els.glassEffectToggle.checked;state.performanceProfile='custom';applyUiEffects();persistState();});
    bind(els.transparencyToggle,()=>{state.transparencyEnabled=els.transparencyToggle.checked;state.performanceProfile='custom';applyUiEffects();persistState();});
    bind(els.animationsToggle,()=>{state.animationsEnabled=els.animationsToggle.checked;state.performanceProfile='custom';applyUiEffects();persistState();});
    bind(els.dynamicBackgroundToggle,()=>{state.dynamicBackgroundEnabled=els.dynamicBackgroundToggle.checked;state.performanceProfile='custom';applyUiEffects();persistState();});
    bind(els.startupAnimationToggle,()=>{state.performanceProfile='custom';state.startupAnimationEnabled=els.startupAnimationToggle.checked;document.documentElement.classList.toggle('startup-animation-off',!state.startupAnimationEnabled);try{localStorage.setItem('auro-startup-animation-enabled',String(state.startupAnimationEnabled));}catch{}if(!state.startupAnimationEnabled&&els.startupIntro?.isConnected)els.startupIntro.remove();persistState();});
    bind(els.crossfadeToggle,()=>{state.crossfadeEnabled=els.crossfadeToggle.checked;persistState();});bind(els.crossfadeSeconds,()=>{state.crossfadeSeconds=clamp(Number(els.crossfadeSeconds.value),1,12);syncPlaybackSettingsUI();persistState();});
    bind(els.gaplessToggle,()=>{state.gaplessEnabled=els.gaplessToggle.checked;persistState();invalidateStalePreload();if(state.gaplessEnabled)preloadNextTrack();});bind(els.replayGainToggle,()=>{state.replayGainEnabled=els.replayGainToggle.checked;applyReplayGain();persistState();});bind(els.limiterToggle,()=>{state.finalLimiterEnabled=els.limiterToggle.checked;persistState();});
    bind(els.fadeInToggle,()=>{state.fadeInEnabled=els.fadeInToggle.checked;persistState();});bind(els.fadeInSeconds,()=>{state.fadeInSeconds=clamp(Number(els.fadeInSeconds.value),0,5);syncPlaybackSettingsUI();persistState();});bind(els.fadeOutToggle,()=>{state.fadeOutEnabled=els.fadeOutToggle.checked;persistState();});bind(els.fadeOutSeconds,()=>{state.fadeOutSeconds=clamp(Number(els.fadeOutSeconds.value),0,5);syncPlaybackSettingsUI();persistState();});
  }
  function syncPlaybackSettingsUI() {
    if (!els.performanceModeToggle) return;
    els.performanceModeToggle.checked = Boolean(state.performanceMode);
    if (els.glassEffectToggle) { els.glassEffectToggle.checked = Boolean(state.glassEnabled); els.glassEffectToggle.disabled = Boolean(state.performanceMode); }
    if (els.transparencyToggle) { els.transparencyToggle.checked = Boolean(state.transparencyEnabled); els.transparencyToggle.disabled = Boolean(state.performanceMode); }
    if (els.animationsToggle) { els.animationsToggle.checked = Boolean(state.animationsEnabled); els.animationsToggle.disabled = Boolean(state.performanceMode); }
    if (els.dynamicBackgroundToggle) els.dynamicBackgroundToggle.checked = Boolean(state.dynamicBackgroundEnabled);
    if (els.startupAnimationToggle) els.startupAnimationToggle.checked = Boolean(state.startupAnimationEnabled);
    els.crossfadeToggle.checked = Boolean(state.crossfadeEnabled); els.crossfadeSeconds.value = String(state.crossfadeSeconds); $('#crossfadeSecondsValue').textContent = `${state.crossfadeSeconds} s`;
    els.gaplessToggle.checked = Boolean(state.gaplessEnabled); els.replayGainToggle.checked = Boolean(state.replayGainEnabled); els.limiterToggle.checked = Boolean(state.finalLimiterEnabled);
    els.fadeInToggle.checked = Boolean(state.fadeInEnabled); els.fadeInSeconds.value = String(state.fadeInSeconds); $('#fadeInSecondsValue').textContent = `${Number(state.fadeInSeconds).toFixed(1)} s`;
    els.fadeOutToggle.checked = Boolean(state.fadeOutEnabled); els.fadeOutSeconds.value = String(state.fadeOutSeconds); $('#fadeOutSecondsValue').textContent = `${Number(state.fadeOutSeconds).toFixed(1)} s`;
  }
  function applyReplayGain(){updateMasterGain();}

  function applyPerformanceMode() {
    if (state.performanceMode) {
      // Performance mode is a real low-effects profile: disable all three expensive UI effects.
      state.glassEnabled = false;
      state.transparencyEnabled = false;
      state.animationsEnabled = false;
    }
    document.body.classList.toggle('performance-mode', Boolean(state.performanceMode));
    if (els.performanceModeToggle) els.performanceModeToggle.checked = Boolean(state.performanceMode);
    applyUiEffects();
    syncPlaybackSettingsUI();
  }

  function applyUiEffects() {
    document.body.classList.toggle('ui-glass-disabled', !state.glassEnabled);
    document.body.classList.toggle('ui-transparency-disabled', !state.transparencyEnabled);
    document.body.classList.toggle('ui-animations-disabled', !state.animationsEnabled);
    document.body.classList.toggle('ui-dynamic-background-disabled', !state.dynamicBackgroundEnabled);
    if (els.glassEffectToggle) els.glassEffectToggle.checked = Boolean(state.glassEnabled);
    if (els.transparencyToggle) els.transparencyToggle.checked = Boolean(state.transparencyEnabled);
    if (els.animationsToggle) els.animationsToggle.checked = Boolean(state.animationsEnabled);
    if (els.dynamicBackgroundToggle) els.dynamicBackgroundToggle.checked = Boolean(state.dynamicBackgroundEnabled);
    if (els.startupAnimationToggle) els.startupAnimationToggle.checked = Boolean(state.startupAnimationEnabled);
    const song = songById(state.currentId);
    if (song) updateBackground(song);
    else if (state.onlineCurrentTrack) updateOnlineBackground(state.onlineCurrentTrack);
    else document.documentElement.style.removeProperty('--bg-image');
  }
  const JAMENDO_API='https://api.jamendo.com/v3.0/tracks/';
  function updateOnlineStatus(){if(!els.onlineStatus)return;if(state.jamendoClientId){els.onlineStatus.textContent='Online conectado';els.onlineStatus.classList.add('online-ok');}else{els.onlineStatus.textContent='Online desconectado';els.onlineStatus.classList.remove('online-ok');}}

  function readStoredGoogleProfile() {
    try {
      const value = JSON.parse(localStorage.getItem('auro-google-profile-v1') || 'null');
      return value && typeof value === 'object' && value.email ? value : null;
    } catch { return null; }
  }
  function storeGoogleProfile(profile) {
    state.googleAccount = profile && profile.email ? {
      id: String(profile.id || ''), email: String(profile.email), name: String(profile.name || profile.email),
      picture: String(profile.picture || ''), verified: profile.verified === true, associatedAt: Date.now(),
    } : null;
    try {
      if (state.googleAccount) localStorage.setItem('auro-google-profile-v1', JSON.stringify(state.googleAccount));
      else localStorage.removeItem('auro-google-profile-v1');
    } catch {}
    syncGoogleAccountUI();
    persistState();
  }
  function syncGoogleAccountUI() {
    const profile = (state.googleAccount && state.googleAccount.email) ? state.googleAccount : readStoredGoogleProfile();
    if (profile) state.googleAccount = profile;
    if (els.googleAccountStatus) {
      els.googleAccountStatus.textContent = profile
        ? `Cuenta asociada en este equipo: ${profile.email}. ẞetaMusic no guarda el token de acceso ni sincroniza esta identidad con un servidor.`
        : 'Opcional. La cuenta solo se asocia localmente en este equipo; aún no hay sincronización ni contador global.';
    }
    if (els.googleAccountBtn) els.googleAccountBtn.textContent = profile ? 'Quitar cuenta' : 'Conectar con Google';
  }
  async function runGoogleSignIn(statusElement, buttonElement) {
    if (buttonElement) { buttonElement.disabled = true; buttonElement.dataset.originalText = buttonElement.textContent; buttonElement.textContent = 'Conectando…'; }
    if (statusElement) { statusElement.classList.remove('is-error','is-success'); statusElement.textContent = 'Comprobando la configuración de Google…'; }
    try {
      const status = await window.auroAuth?.getStatus?.();
      if (!status?.configured) {
        const message = `La autenticación está preparada, pero falta el Client ID de Google. Archivo de configuración: ${status?.configPath || 'google-auth-config.json'}. Puedes continuar sin cuenta y activarla más adelante.`;
        if (statusElement) { statusElement.classList.add('is-error'); statusElement.textContent = message; }
        else showToast(`Falta configurar el Client ID de Google. Archivo: ${status?.configPath || 'google-auth-config.json'}`);
        return false;
      }
      if (statusElement) statusElement.textContent = 'Se abrirá el navegador predeterminado para iniciar sesión con Google…';
      const response = await window.auroAuth.signInWithGoogle();
      if (!response?.ok) {
        const message = response?.reason === 'not-configured'
          ? 'Falta configurar las credenciales de Google.'
          : (response?.message || 'No se pudo completar el inicio de sesión.');
        if (statusElement) { statusElement.classList.add('is-error'); statusElement.textContent = message; }
        else showToast(message);
        return false;
      }
      storeGoogleProfile(response.profile);
      if (buttonElement === onboarding.signInBtn && onboarding.continueBtn) onboarding.continueBtn.textContent = 'Continuar a la configuración →';
      if (statusElement) { statusElement.classList.remove('is-error'); statusElement.classList.add('is-success'); statusElement.textContent = `Google verificó la cuenta ${response.profile.email}. El perfil se guarda solo en este equipo.`; }
      showToast(`Cuenta de Google verificada: ${response.profile.email}`);
      return true;
    } catch (error) {
      const message = `No se pudo iniciar sesión: ${error?.message || error}`;
      if (statusElement) { statusElement.classList.add('is-error'); statusElement.textContent = message; }
      else showToast(message);
      return false;
    } finally {
      if (buttonElement) { buttonElement.disabled = false; buttonElement.textContent = buttonElement.dataset.originalText || 'Continuar'; delete buttonElement.dataset.originalText; }
    }
  }
  async function handleGoogleAccountButton() {
    if (state.googleAccount || readStoredGoogleProfile()) {
      storeGoogleProfile(null);
      showToast('Se quitó la asociación local de Google. No se cerró la sesión del navegador.');
      return;
    }
    const ok = await runGoogleSignIn(null, els.googleAccountBtn);
    if (ok) showToast('Cuenta asociada localmente a ẞetaMusic.');
  }

  const onboarding = {
    overlay: document.getElementById('welcomeOverlay'),
    accountStep: document.getElementById('welcomeAccountStep'),
    profileStep: document.getElementById('welcomeProfileStep'),
    stepLabel: document.getElementById('welcomeStepLabel'),
    authStatus: document.getElementById('welcomeAuthStatus'),
    signInBtn: document.getElementById('googleSignInBtn'),
    continueBtn: document.getElementById('continueWithoutAccountBtn'),
    backBtn: document.getElementById('backToAccountBtn'),
    finishBtn: document.getElementById('finishWelcomeBtn'),
    hardwareSummary: document.getElementById('hardwareSummary'),
    customOptions: document.getElementById('customProfileOptions'),
  };
  let selectedWelcomeProfile = 'balanced';
  let hardwareInfo = null;
  let welcomeScheduled = false;

  function queueWelcomeExperience() {
    if (welcomeScheduled || !onboarding.overlay) return;
    welcomeScheduled = true;
    let alreadyCompleted = false;
    try { alreadyCompleted = localStorage.getItem('auro-onboarding-complete-v1') === 'true'; } catch {}
    if (state.onboardingComplete || alreadyCompleted) return;
    const wait = state.startupAnimationEnabled ? 1850 : 80;
    setTimeout(() => {
      let completed = false;
      try { completed = localStorage.getItem('auro-onboarding-complete-v1') === 'true'; } catch {}
      if (!completed && !state.onboardingComplete) openWelcomeExperience();
    }, wait);
  }
  async function openWelcomeExperience() {
    if (!onboarding.overlay) return;
    onboarding.continueBtn.disabled = true;
    onboarding.overlay.classList.add('open');
    onboarding.overlay.setAttribute('aria-hidden','false');
    onboarding.accountStep.hidden = false;
    onboarding.profileStep.hidden = true;
    onboarding.stepLabel.textContent = 'BIENVENIDA · 1 DE 2';
    const stored = state.googleAccount || readStoredGoogleProfile();
    if (stored && onboarding.authStatus) {
      onboarding.continueBtn.textContent = 'Continuar a la configuración →';
      onboarding.authStatus.classList.remove('is-error');
      onboarding.authStatus.classList.add('is-success');
      onboarding.authStatus.textContent = `En este equipo ya está asociada la cuenta ${stored.email}. Puedes continuar o volver a conectarte con Google.`;
    } else {
      onboarding.continueBtn.textContent = 'Continuar sin cuenta →';
    }
    try {
      const status = await window.auroAuth?.getStatus?.();
      if (status?.configured) {
        if (onboarding.authStatus && !stored) onboarding.authStatus.textContent = 'Google está configurado. El acceso se abrirá de forma segura en tu navegador.';
      } else if (onboarding.authStatus && !stored) {
        onboarding.authStatus.textContent = `Inicio de sesión preparado; falta el Client ID de Google. Archivo: ${status?.configPath || 'google-auth-config.json'}. Puedes seguir sin cuenta.`;
      }
    } catch {}
    try {
      hardwareInfo = await window.auroAuth?.getSystemInfo?.();
    } catch { hardwareInfo = null; }
    const recommendation = hardwareInfo?.recommendedProfile || 'balanced';
    selectedWelcomeProfile = recommendation;
    if (onboarding.hardwareSummary) {
      onboarding.hardwareSummary.textContent = hardwareInfo
        ? `Equipo detectado: ${hardwareInfo.ramGb} GB de RAM, ${hardwareInfo.logicalThreads} hilos lógicos y ${hardwareInfo.gpuDescription || 'GPU no identificada'} (${hardwareInfo.cpuModel}). Perfil sugerido: ${profileTitle(recommendation)}. Puedes elegir cualquier otro.`
        : 'No se pudo consultar todo el hardware. Elige el perfil que prefieras; puedes cambiarlo luego en Configuración.';
    }
    syncWelcomeProfileCards();
    fillCustomProfileInputsFromState();
    onboarding.continueBtn.disabled = false;
  }
  function profileTitle(profile) { return ({high:'Visual premium',balanced:'Equilibrado',low:'Bajo consumo',custom:'Personalizado'})[profile] || 'Equilibrado'; }
  function syncWelcomeProfileCards() {
    document.querySelectorAll('.profile-card[data-profile]').forEach(card => card.setAttribute('aria-pressed', String(card.dataset.profile === selectedWelcomeProfile)));
    if (onboarding.customOptions) onboarding.customOptions.hidden = selectedWelcomeProfile !== 'custom';
  }
  function fillCustomProfileInputsFromState() {
    const controls = {
      customGlass: state.glassEnabled,
      customTransparency: state.transparencyEnabled,
      customAnimations: state.animationsEnabled,
      customDynamicBackground: state.dynamicBackgroundEnabled,
      customStartupAnimation: state.startupAnimationEnabled,
    };
    for (const [id,value] of Object.entries(controls)) {
      const control = document.getElementById(id);
      if (control) control.checked = Boolean(value);
    }
  }
  function showWelcomeProfileStep() {
    onboarding.accountStep.hidden = true;
    onboarding.profileStep.hidden = false;
    onboarding.stepLabel.textContent = 'CONFIGURACIÓN · 2 DE 2';
    syncWelcomeProfileCards();
    fillCustomProfileInputsFromState();
  }
  function returnToWelcomeAccountStep() {
    onboarding.profileStep.hidden = true;
    onboarding.accountStep.hidden = false;
    onboarding.stepLabel.textContent = 'BIENVENIDA · 1 DE 2';
  }
  function applyWelcomeProfile(profile) {
    state.performanceProfile = profile;
    if (profile === 'high') {
      Object.assign(state,{performanceMode:false,performanceRestore:null,glassEnabled:true,transparencyEnabled:true,animationsEnabled:true,dynamicBackgroundEnabled:true,startupAnimationEnabled:true});
    } else if (profile === 'balanced') {
      Object.assign(state,{performanceMode:false,performanceRestore:null,glassEnabled:false,transparencyEnabled:true,animationsEnabled:true,dynamicBackgroundEnabled:false,startupAnimationEnabled:true});
    } else if (profile === 'low') {
      Object.assign(state,{performanceMode:true,performanceRestore:{glassEnabled:false,transparencyEnabled:false,animationsEnabled:false},glassEnabled:false,transparencyEnabled:false,animationsEnabled:false,dynamicBackgroundEnabled:false,startupAnimationEnabled:false});
    } else {
      const get = id => Boolean(document.getElementById(id)?.checked);
      const glassEnabled = get('customGlass');
      const transparencyEnabled = get('customTransparency');
      const animationsEnabled = get('customAnimations');
      Object.assign(state,{performanceMode:false,performanceRestore:null,glassEnabled,transparencyEnabled,animationsEnabled,dynamicBackgroundEnabled:get('customDynamicBackground'),startupAnimationEnabled:get('customStartupAnimation')});
    }
    document.documentElement.classList.toggle('startup-animation-off', !state.startupAnimationEnabled);
    try { localStorage.setItem('auro-startup-animation-enabled',String(state.startupAnimationEnabled)); } catch {}
    applyPerformanceMode();
    applyUiEffects();
    syncPlaybackSettingsUI();
    persistState({performanceProfile:state.performanceProfile});
  }
  function finishWelcomeExperience() {
    applyWelcomeProfile(selectedWelcomeProfile);
    state.onboardingComplete = true;
    try { localStorage.setItem('auro-onboarding-complete-v1','true'); } catch {}
    persistState({onboardingComplete:true,performanceProfile:state.performanceProfile,googleAccount:state.googleAccount});
    onboarding.overlay.classList.remove('open');
    onboarding.overlay.setAttribute('aria-hidden','true');
    setTimeout(() => { onboarding.overlay?.remove(); }, 450);
    showToast(`Configuración aplicada: ${profileTitle(selectedWelcomeProfile)}.`);
  }
  onboarding.signInBtn?.addEventListener('click', async () => {
    const ok = await runGoogleSignIn(onboarding.authStatus,onboarding.signInBtn);
    if (ok) {
      onboarding.authStatus?.classList.add('is-success');
      syncGoogleAccountUI();
    }
  });
  onboarding.continueBtn?.addEventListener('click', showWelcomeProfileStep);
  onboarding.backBtn?.addEventListener('click', returnToWelcomeAccountStep);
  onboarding.finishBtn?.addEventListener('click', finishWelcomeExperience);
  document.querySelectorAll('.profile-card[data-profile]').forEach(card => card.addEventListener('click', () => {
    selectedWelcomeProfile = card.dataset.profile;
    syncWelcomeProfileCards();
  }));

  function openOnlineSettings(){if(!els.onlineSettingsOverlay)return;els.jamendoClientIdInput.value=state.jamendoClientId||'';els.onlineSettingsOverlay.classList.add('open');els.onlineSettingsOverlay.setAttribute('aria-hidden','false');setTimeout(()=>els.jamendoClientIdInput.focus(),50);}
  function closeOnlineSettings(){if(!els.onlineSettingsOverlay)return;els.onlineSettingsOverlay.classList.remove('open');els.onlineSettingsOverlay.setAttribute('aria-hidden','true');}
  function saveOnlineSettings(){state.jamendoClientId=String(els.jamendoClientIdInput.value||'').trim();persistState();updateOnlineStatus();closeOnlineSettings();if(state.jamendoClientId){showToast('ẞeta Online conectado.');if(state.view==='online')searchOnline(state.query||'');}else showToast('Client ID vacío.');}
  function disconnectOnline(){state.jamendoClientId='';state.onlineResults=[];state.onlineCurrentTrack=null;state.onlineCurrentIndex=-1;persistState();updateOnlineStatus();closeOnlineSettings();if(state.view==='online')renderOnlineHome();showToast('ẞeta Online desconectado.');}
  function onlineTrackCard(t,i){const fav=state.onlineFavorites.includes(String(t.id));const cover=t.album_image||t.image||'';return `<div class="online-track" data-online-index="${i}"><img class="online-cover" loading="lazy" decoding="async" src="${escapeAttr(cover)}" alt=""><div class="online-track-info"><strong>${escapeHTML(t.name||'Sin título')}</strong><span>${escapeHTML(t.artist_name||'Artista desconocido')}</span><small>${escapeHTML(t.album_name||'Single')} · ${formatTime(Number(t.duration)||0)}</small></div><button class="online-fav ${fav?'active':''}" data-online-fav="${escapeAttr(t.id)}" title="Favorito">${fav?'♥':'♡'}</button><button class="online-play" data-online-play="${i}" title="Reproducir">▶</button></div>`;}
  function renderOnlineHome(){els.sectionTitle.textContent='ẞeta Online';els.viewDescription.textContent=state.jamendoClientId?'Catálogo online · música independiente':'Conecta un catálogo para comenzar';if(els.newPlaylistBtn) els.newPlaylistBtn.style.display='none';if(!state.jamendoClientId){els.libraryBody.innerHTML=`<div class="online-empty"><div class="online-empty-icon">◉</div><h3>Escucha música online</h3><p>Conecta tu Client ID para buscar y reproducir música del catálogo compatible con ẞetaMusic.</p><button class="primary-btn" id="onlineEmptyConnect">⚙ Conectar catálogo</button><small>Fuente: Jamendo · ẞetaMusic no descarga ni almacena las pistas online.</small></div>`;document.getElementById('onlineEmptyConnect')?.addEventListener('click',openOnlineSettings);return;}if(state.onlineLoading){els.libraryBody.innerHTML='<div class="online-empty"><div class="online-spinner">◌</div><h3>Buscando música…</h3><p>Consultando el catálogo online.</p></div>';return;}if(!state.onlineResults.length){els.libraryBody.innerHTML=`<div class="online-empty"><div class="online-empty-icon">♫</div><h3>Descubre música</h3><p>Busca una canción, artista, género o estado de ánimo en la barra superior.</p><div class="online-chips"><button data-online-query="electronic">Electronic</button><button data-online-query="rock">Rock</button><button data-online-query="jazz">Jazz</button><button data-online-query="chill">Chill</button><button data-online-query="pop">Pop</button></div></div>`;bindOnlineDynamic();return;}els.libraryBody.innerHTML=`<div class="online-head"><div><span class="eyebrow">CATÁLOGO ONLINE</span><h3>${state.query?`Resultados para “${escapeHTML(state.query)}”`:'Descubrir'}</h3></div><span class="online-count">${state.onlineResults.length} pistas · Jamendo</span></div><div class="online-list">${state.onlineResults.map(onlineTrackCard).join('')}</div>`;bindOnlineDynamic();}
  function bindOnlineDynamic(){els.libraryBody.querySelectorAll('[data-online-play]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();playOnlineIndex(Number(b.dataset.onlinePlay));}));els.libraryBody.querySelectorAll('[data-online-index]').forEach(r=>r.addEventListener('dblclick',()=>playOnlineIndex(Number(r.dataset.onlineIndex))));els.libraryBody.querySelectorAll('[data-online-fav]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();toggleOnlineFavorite(String(b.dataset.onlineFav));}));els.libraryBody.querySelectorAll('[data-online-query]').forEach(b=>b.addEventListener('click',()=>{state.query=normalizeText(b.dataset.onlineQuery);els.librarySearch.value=b.dataset.onlineQuery;searchOnline(state.query);}));}
  async function searchOnline(query=''){if(state.view!=='online')return;if(!state.jamendoClientId){renderOnlineHome();return;}state.onlineLoading=true;renderOnlineHome();try{const u=new URL(JAMENDO_API);u.searchParams.set('client_id',state.jamendoClientId);u.searchParams.set('format','json');u.searchParams.set('limit','40');u.searchParams.set('audioformat','mp32');u.searchParams.set('imagesize','200');u.searchParams.set('type','single albumtrack');if(query)u.searchParams.set('search',query);else{u.searchParams.set('featured','1');u.searchParams.set('order','popularity_week');}const data=window.auroOnline?.fetchJson ? await window.auroOnline.fetchJson(u.toString()) : await (await fetch(u.toString())).json();if(data?.headers?.status!=='success')throw new Error(data?.headers?.error_message||'La API rechazó la solicitud.');state.onlineResults=(data.results||[]).filter(t=>t.audio);state.onlineLoading=false;renderOnlineHome();if(!state.onlineResults.length)showToast('No se encontraron pistas.');}catch(e){console.error(e);state.onlineResults=[];state.onlineLoading=false;renderOnlineHome();showToast('No se pudo conectar con el catálogo online. Revisa Internet y el Client ID.');}}
  function toggleOnlineFavorite(id){const i=state.onlineFavorites.indexOf(id);if(i>=0)state.onlineFavorites.splice(i,1);else state.onlineFavorites.push(id);persistState();renderOnlineHome();}
  async function playOnlineIndex(index){const track=state.onlineResults[index];if(!track)return;state.onlineCurrentTrack=track;state.onlineCurrentIndex=index;state.currentId=null;state.resumeTime=0;state.queueIds=[];state.queueIndex=-1;state.bpmFlowApplied=false;releaseAudioUrl();els.audio.src=track.audio;els.audio.load();updateNowPlaying();renderQueue();try{await ensureAudioGraph();await resumeContext();await els.audio.play();}catch(e){try{await els.audio.play();}catch(err){console.error(err);showToast('No se pudo reproducir la pista online.');}}}
  async function playNextOnline(){if(!state.onlineResults.length)return;let i=state.onlineCurrentIndex+1;if(i>=state.onlineResults.length)i=0;await playOnlineIndex(i);}
  async function playPreviousOnline(){if(els.audio.currentTime>3){els.audio.currentTime=0;return;}let i=state.onlineCurrentIndex-1;if(i<0)i=state.onlineResults.length-1;await playOnlineIndex(i);}
  async function createWidgetQueueThumbnail(blob) {
    if (!(blob instanceof Blob) || blob.size > 12 * 1024 * 1024) return '';
    let bitmap = null;
    try {
      bitmap = await createImageBitmap(blob);
      const canvas = document.createElement('canvas'); canvas.width = 64; canvas.height = 64;
      const context = canvas.getContext('2d', { alpha: false }); if (!context) return '';
      const side = Math.min(bitmap.width, bitmap.height), sx = Math.max(0, (bitmap.width - side) / 2), sy = Math.max(0, (bitmap.height - side) / 2);
      context.drawImage(bitmap, sx, sy, side, side, 0, 0, 64, 64);
      const result = canvas.toDataURL('image/webp', .68);
      return result.length <= 180000 ? result : '';
    } catch { return ''; }
    finally { try { bitmap?.close?.(); } catch {} }
  }
  async function sendWidgetQueueThumbnails(ids) {
    if (!window.betaDesktop || !Array.isArray(ids)) return;
    const unique = [...new Set(ids.map(id => String(id || '')).filter(Boolean))].slice(0, 80);
    const entries = await Promise.all(unique.map(async id => {
      const song = songById(id); if (!song?.coverBlob) return null;
      const src = await createWidgetQueueThumbnail(song.coverBlob);
      return src ? [id, src] : null;
    }));
    const covers = Object.fromEntries(entries.filter(Boolean));
    if (Object.keys(covers).length) { try { window.betaDesktop.sendQueueCovers(covers); } catch {} }
  }

  function setupDesktopExperienceBridge() {
    if (!window.betaDesktop) return;
    const prefIds = {
      widgetExperimental3DToggle: 'widgetExperimental3D', widgetSearchAnimationToggle: 'widgetSearchAnimationEnabled',
      desktopWidgetToggle: 'widgetEnabled', widgetAlwaysOnTopToggle: 'widgetAlwaysOnTop',
      widgetPinnedToggle: 'widgetPinned', widgetShowAlbumToggle: 'widgetShowAlbum',
      widgetShowVolumeToggle: 'widgetShowVolume', widgetShowCoverToggle: 'widgetShowCover', widgetShowProgressToggle: 'widgetShowProgress', widgetGlowToggle: 'widgetGlow', widgetQueueMatchColorToggle: 'widgetQueueMatchColor', widgetCoverTintToggle: 'widgetCoverTint', widgetTransparencyToggle: 'widgetTransparencyEnabled',
      edgeAutoHideToggle: 'edgeAutoHide', keepRunningInBackgroundToggle: 'keepRunningInBackground'
    };
    const readUiPatch = () => {
      const patch = {};
      for (const [id,key] of Object.entries(prefIds)) { const el = document.getElementById(id); if (el) patch[key] = Boolean(el.checked); }
      const selectPairs = [['widgetColorModeSelect','widgetColorMode'],['widgetQueueItemDisplaySelect','widgetQueueItemDisplay'],['widgetQueueBackgroundModeSelect','widgetQueueBackgroundMode'],['widgetControlModeSelect','widgetControlMode'],['widgetPremiumThemeSelect','widgetPremiumTheme'],['widgetPremiumDarkBackgroundModeSelect','widgetPremiumDarkBackgroundMode'],['edgeHidePositionSelect','edgeHidePosition']];
      for (const [id,key] of selectPairs) { const el=document.getElementById(id); if(el) patch[key]=el.value; }
      const color=document.getElementById('widgetAccentColorInput'); if(color) patch.widgetAccentColor=color.value;
      const opacity=document.getElementById('widgetOpacityRange'); if(opacity) patch.widgetOpacity=Number(opacity.value);
      const radius=document.getElementById('widgetCornerRadiusRange'); if(radius) patch.widgetCornerRadius=Number(radius.value);
      return patch;
    };
    const sync = async () => {
      try {
        const prefs = await window.betaDesktop.getPreferences();
        for (const [id,key] of Object.entries(prefIds)) { const el=document.getElementById(id); if(el) el.checked=Boolean(prefs[key]); }
        for (const [id,key] of [['widgetColorModeSelect','widgetColorMode'],['widgetQueueItemDisplaySelect','widgetQueueItemDisplay'],['widgetQueueBackgroundModeSelect','widgetQueueBackgroundMode'],['widgetControlModeSelect','widgetControlMode'],['widgetPremiumThemeSelect','widgetPremiumTheme'],['widgetPremiumDarkBackgroundModeSelect','widgetPremiumDarkBackgroundMode'],['edgeHidePositionSelect','edgeHidePosition']]) { const el=document.getElementById(id); if(el) el.value=prefs[key]||el.value; }
        const presentation=document.getElementById('premiumWidgetPresentationSelect'); if(presentation) presentation.value=prefs.widgetPresentation==='premium'?'premium':'classic';
        syncWidgetPresentationAvailability();
        const color=document.getElementById('widgetAccentColorInput'); if(color) color.value=prefs.widgetAccentColor||'#a99aff';
        const opacity=document.getElementById('widgetOpacityRange'); if(opacity) opacity.value=String(prefs.widgetOpacity??94);
        if(opacity) opacity.disabled = prefs.widgetTransparencyEnabled === false;
        const opacityOut=document.getElementById('widgetOpacityValue'); if(opacityOut) opacityOut.textContent=`${opacity?.value||94}%`;
        const radius=document.getElementById('widgetCornerRadiusRange'); if(radius) radius.value=String(prefs.widgetCornerRadius??22);
        const radiusOut=document.getElementById('widgetCornerRadiusValue'); if(radiusOut) radiusOut.textContent=`${radius?.value||22} px`;
        const quick=document.getElementById('widgetQuickBtn'); if(quick){quick.classList.toggle('active',Boolean(prefs.widgetEnabled));quick.setAttribute('aria-pressed',String(Boolean(prefs.widgetEnabled)));quick.title=prefs.widgetEnabled?'Ocultar widget de escritorio':'Mostrar widget de escritorio';}
        const toggle=document.getElementById('toggleDesktopWidgetBtn'); if(toggle) toggle.textContent=prefs.widgetEnabled?'Ocultar widget':'Mostrar widget';
      } catch (error) { console.warn('No se pudieron leer las opciones de escritorio:', error); }
    };
    const saveFromUi = async () => {
      try { await window.betaDesktop.setPreferences(readUiPatch()); }
      catch (error) { console.error(error); showToast('No se pudieron guardar los ajustes del widget.'); }
      await sync();
    };
    Object.keys(prefIds).concat(['widgetColorModeSelect','widgetQueueItemDisplaySelect','widgetQueueBackgroundModeSelect','widgetControlModeSelect','widgetPremiumThemeSelect','widgetPremiumDarkBackgroundModeSelect','widgetAccentColorInput','widgetOpacityRange','widgetCornerRadiusRange','edgeHidePositionSelect']).forEach(id=>{
      const el=document.getElementById(id); if(!el)return;
      el.addEventListener('change',saveFromUi);
      if(id==='widgetOpacityRange')el.addEventListener('input',()=>{const out=document.getElementById('widgetOpacityValue');if(out)out.textContent=`${el.value}%`;});
      if(id==='widgetCornerRadiusRange')el.addEventListener('input',()=>{const out=document.getElementById('widgetCornerRadiusValue');if(out)out.textContent=`${el.value} px`;});
    });
    const presentationSelector = document.getElementById('premiumWidgetPresentationSelect');
    presentationSelector?.addEventListener('change', async event => {
      const selector = event.currentTarget;
      if (state.interfaceMode !== 'premium') {
        try {
          const prefs = await window.betaDesktop.getPreferences();
          selector.value = prefs.widgetPresentation === 'premium' ? 'premium' : 'classic';
        } catch { selector.value = 'classic'; }
        syncWidgetPresentationAvailability();
        showToast('Activa ẞetaPremium para cambiar la presentación del widget.');
        return;
      }
      const presentation = selector.value === 'premium' ? 'premium' : 'classic';
      selector.disabled = true;
      try {
        await window.betaDesktop.setPreferences({ widgetPresentation: presentation });
        showToast(presentation === 'premium' ? 'Widget Premium activado.' : 'Widget Clásico activado.');
      } catch (error) {
        console.error('No se pudo cambiar la presentación del widget:', error);
        showToast('No se pudo cambiar el diseño del widget.');
        try { const prefs = await window.betaDesktop.getPreferences(); selector.value = prefs.widgetPresentation === 'premium' ? 'premium' : 'classic'; } catch {}
      } finally { syncWidgetPresentationAvailability(); }
    });
    document.getElementById('widgetPremiumThemeSelect')?.addEventListener('change', syncWidgetPresentationAvailability);

    const toggleWidget = async () => {
      try { const prefs=await window.betaDesktop.getPreferences(); await window.betaDesktop.setPreferences({widgetEnabled:!prefs.widgetEnabled}); if(!prefs.widgetEnabled) await window.betaDesktop.openWidget(); await sync(); }
      catch(error){console.error(error);showToast('No se pudo cambiar la visibilidad del widget.');}
    };
    document.getElementById('widgetQuickBtn')?.addEventListener('click',toggleWidget);
    document.getElementById('toggleDesktopWidgetBtn')?.addEventListener('click',toggleWidget);
    document.getElementById('openDesktopWidgetBtn')?.addEventListener('click',async()=>{try{await window.betaDesktop.setPreferences({widgetEnabled:true});await window.betaDesktop.openWidget();await sync();}catch(error){console.error(error);showToast('No se pudo abrir el widget de escritorio.');}});
    document.getElementById('hideMainToEdgeBtn')?.addEventListener('click',async()=>{try{const ok=await window.betaDesktop.hideMainToEdge();if(!ok)showToast('No se pudo ocultar la ventana en el borde.');else closeSettings();}catch(error){console.error(error);showToast('No se pudo ocultar la ventana.');}});
    window.betaDesktop.onPreferencesChanged(prefs=>{
      for(const [id,key] of Object.entries(prefIds)){const el=document.getElementById(id);if(el)el.checked=Boolean(prefs[key]);}
      for(const [id,key] of [['widgetColorModeSelect','widgetColorMode'],['widgetQueueItemDisplaySelect','widgetQueueItemDisplay'],['widgetQueueBackgroundModeSelect','widgetQueueBackgroundMode'],['widgetControlModeSelect','widgetControlMode'],['widgetPremiumThemeSelect','widgetPremiumTheme'],['widgetPremiumDarkBackgroundModeSelect','widgetPremiumDarkBackgroundMode'],['edgeHidePositionSelect','edgeHidePosition']]){const el=document.getElementById(id);if(el)el.value=prefs[key]||el.value;}
      const presentation=document.getElementById('premiumWidgetPresentationSelect');if(presentation)presentation.value=prefs.widgetPresentation==='premium'?'premium':'classic';syncWidgetPresentationAvailability();
      const color=document.getElementById('widgetAccentColorInput');if(color)color.value=prefs.widgetAccentColor||'#a99aff';
      const opacity=document.getElementById('widgetOpacityRange');if(opacity)opacity.value=String(prefs.widgetOpacity??94);if(opacity)opacity.disabled=prefs.widgetTransparencyEnabled===false;const opacityOut=document.getElementById('widgetOpacityValue');if(opacityOut)opacityOut.textContent=`${opacity?.value||94}%`;
      const radius=document.getElementById('widgetCornerRadiusRange');if(radius)radius.value=String(prefs.widgetCornerRadius??22);const radiusOut=document.getElementById('widgetCornerRadiusValue');if(radiusOut)radiusOut.textContent=`${radius?.value||22} px`;
      const quick=document.getElementById('widgetQuickBtn');if(quick){quick.classList.toggle('active',Boolean(prefs.widgetEnabled));quick.setAttribute('aria-pressed',String(Boolean(prefs.widgetEnabled)));}
      const toggle=document.getElementById('toggleDesktopWidgetBtn');if(toggle)toggle.textContent=prefs.widgetEnabled?'Ocultar widget':'Mostrar widget';
    });
    window.betaDesktop.onWidgetCommand(command=>{
      if(!command||typeof command!=='object')return;
      switch(command.action){
        case 'play': togglePlay(); break;
        case 'next': playNext(true); break;
        case 'previous': playPrevious(); break;
        case 'shuffle': toggleShuffle(); break;
        case 'repeat': cycleRepeat(); break;
        case 'reorder-queue-item': reorderQueueItem(command.id, command.targetId, command.position); break;
        case 'queue-song-action': { const id=String(command.id||''); if(!songById(id))break; if(command.operation==='play-after-current') moveQueueSongAfterCurrent(id); else if(command.operation==='rating') rateSong(id); else if(command.operation==='metadata') editMetadata(id); else if(command.operation==='actions') showSongActions(id); break; }
        case 'seek': {const duration=Number(els.audio.duration);const pct=Math.max(0,Math.min(1,Number(command.value)||0));if(Number.isFinite(duration)&&duration>0)els.audio.currentTime=pct*duration;publishDesktopPlayerState(true);break;}
        case 'volume': setVolume(Math.max(0,Math.min(1,Number(command.value)||0)));persistState();break;
        case 'request-state': publishDesktopPlayerState(true, true);break;
        case 'queue-drop-files': {
          const paths = Array.isArray(command.paths) ? command.paths.slice(0, 200) : [];
          (async () => {
            try {
              const entries = await window.betaDesktop.readDroppedFiles(paths);
              const files = (entries || []).map(entry => new File([entry.data], entry.name, { lastModified: entry.lastModified, type: inferMime(entry.name) }));
              if (files.length) await addExternalFilesToQueue(files, command.mode === 'here' ? 'here' : 'end', String(command.beforeId || ''));
              else showToast('No se encontraron archivos de audio compatibles en lo que arrastraste.');
            } catch (error) { console.error(error); showToast('No se pudieron añadir los archivos arrastrados desde el widget.'); }
          })();
          break;
        }
        case 'play-queue-item': {const id=String(command.id||'');if(songById(id))setCurrentTrack(id,{autoplay:true});break;}
        case 'request-queue-covers': sendWidgetQueueThumbnails(command.ids).catch(error=>console.warn('No se pudieron preparar las miniaturas de la cola:',error)); break;
        case 'eq-set-band': {const i=Number(command.index);if(Number.isInteger(i)&&i>=0&&i<20){state.eqBands[i]=clamp(Number(command.value)||0,-15,15);state.eqPresetName='custom';applyAudioSettings();syncEqualizerUI();persistState();publishDesktopPlayerState(true);}break;}
        case 'eq-set-enabled': state.eqEnabled=Boolean(command.value);applyAudioSettings();syncEqualizerUI();persistState();publishDesktopPlayerState(true);break;
        case 'eq-set-mode': if(['graphic10','graphic20','parametric'].includes(command.mode)){state.eqMode=command.mode;applyAudioSettings();const modal=document.getElementById('equalizerModal');if(modal)renderEqMode(modal);syncEqualizerUI();persistState();publishDesktopPlayerState(true);}break;
        case 'eq-set-preamp': state.preampDb=clamp(Number(command.value)||0,-12,12);state.eqPresetName='custom';applyAudioSettings();syncEqualizerUI();persistState();publishDesktopPlayerState(true);break;
        case 'eq-set-bass': state.bassBoost=clamp(Number(command.value)||0,0,12);state.eqPresetName='custom';applyAudioSettings();syncEqualizerUI();persistState();publishDesktopPlayerState(true);break;
        case 'eq-set-param': {const i=Number(command.index),field=String(command.field||'');const allowed={frequency:[20,20000],gain:[-12,12],q:[.3,8]};if(Number.isInteger(i)&&i>=0&&i<5&&allowed[field]){state.parametricBands[i][field]=clamp(Number(command.value)||0,...allowed[field]);state.eqPresetName='custom';applyAudioSettings();syncEqualizerUI();persistState();publishDesktopPlayerState(true);}break;}
        case 'open-widget-settings': openSettings('desktop'); break;
      }
    });
    document.getElementById('settingsBtn')?.addEventListener('click',()=>{sync();});
    // Tell the main process that the widget-command listener is attached. This prevents
    // startup commands from being sent into a renderer before its listener exists.
    try { window.betaDesktop.reportRendererReady(); } catch (error) { console.error('No se pudo registrar el puente del widget:', error); }
    try { publishDesktopPlayerState(true); } catch (error) { console.error('No se pudo publicar el estado inicial del widget:', error); }
    sync();
  }
  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      if (!(blob instanceof Blob)) { resolve(''); return; }
      // Covers only: never duplicate audio blobs or the library into a second window.
      if (blob.size > 1.8 * 1024 * 1024) { resolve(''); return; }
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
      reader.onerror = () => reject(reader.error || new Error('No se pudo leer la portada'));
      reader.readAsDataURL(blob);
    });
  }
  // ---- Forma de onda real del widget Premium (1.9.21) ----
  // Se analiza el audio de cada canción local una sola vez, a baja frecuencia (8 kHz), y se guardan
  // 96 valores de energía por canción. Es ligero, no toca el motor de audio y se cachea en memoria.
  const WAVE_POINTS = 96, WAVE_CACHE_LIMIT = 160, WAVE_MAX_BYTES = 80 * 1024 * 1024;
  const waveCache = new Map(), wavePending = new Set(), waveFailed = new Set();
  // Serial, debounced analysis avoids overlapping full-file decodes when the user skips tracks.
  let waveAnalysisTimer = 0, waveAnalysisScheduledId = null, waveAnalysisBusy = false;
  function waveHash(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function pseudoWave(seed) {
    let t = waveHash(String(seed || 'beta')) || 1;
    const rnd = () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
    const out = []; let v = .5;
    for (let i = 0; i < WAVE_POINTS; i++) { v = v * .55 + rnd() * .45; out.push(Math.round(255 * Math.max(.16, Math.min(1, .25 + v * .85)))); }
    return out;
  }
  async function analyzeWavePeaks(blob) {
    if (!(blob instanceof Blob) || !blob.size || blob.size > WAVE_MAX_BYTES) return null;
    const Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!Ctx) return null;
    const decoded = await new Ctx(1, 8000, 8000).decodeAudioData(await blob.arrayBuffer());
    const channels = Math.max(1, decoded.numberOfChannels), length = decoded.length; if (!length) return null;
    const data = []; for (let c = 0; c < channels; c++) data.push(decoded.getChannelData(c));
    const bins = new Float64Array(WAVE_POINTS), size = length / WAVE_POINTS;
    for (let b = 0; b < WAVE_POINTS; b++) {
      const from = Math.floor(b * size), to = Math.max(from + 1, Math.min(length, Math.floor((b + 1) * size)));
      const step = Math.max(1, Math.floor((to - from) / 400)); let sum = 0, n = 0;
      for (let i = from; i < to; i += step) { let m = 0; for (let c = 0; c < channels; c++) m += data[c][i] * data[c][i]; sum += m / channels; n++; }
      bins[b] = n ? Math.sqrt(sum / n) : 0;
    }
    const sorted = Array.from(bins).sort((x, y) => x - y), ref = sorted[Math.floor(sorted.length * .95)] || sorted[sorted.length - 1] || 1;
    if (!(ref > 1e-5)) return null;
    // Raíz cuadrada para que las partes suaves sigan siendo visibles; las más fuertes llegan al máximo.
    return Array.from(bins, v => Math.round(255 * Math.max(.1, Math.min(1, Math.pow(v / ref, .62)))));
  }
  function ensureWavePeaks(song) {
    if (!song || waveCache.has(song.id) || wavePending.has(song.id) || waveFailed.has(song.id)) return;
    // Do not decode in parallel. If a new song becomes current during the debounce,
    // cancel the stale request and analyze only the latest active track.
    if (waveAnalysisScheduledId !== null && waveAnalysisScheduledId !== song.id) {
      clearTimeout(waveAnalysisTimer);
      wavePending.delete(waveAnalysisScheduledId);
      waveAnalysisTimer = 0;
      waveAnalysisScheduledId = null;
    }
    if (waveAnalysisBusy) return;
    wavePending.add(song.id);
    waveAnalysisScheduledId = song.id;
    waveAnalysisTimer = setTimeout(async () => {
      waveAnalysisTimer = 0;
      waveAnalysisScheduledId = null;
      if (String(state.currentId) !== String(song.id)) {
        wavePending.delete(song.id);
        return;
      }
      waveAnalysisBusy = true;
      try {
        const blob = await getAudioBlob(song.id);
        const peaks = await analyzeWavePeaks(blob);
        if (peaks) { waveCache.set(song.id, peaks); if (waveCache.size > WAVE_CACHE_LIMIT) waveCache.delete(waveCache.keys().next().value); }
        else waveFailed.add(song.id);
      } catch (error) {
        waveFailed.add(song.id);
        console.debug('No se pudo analizar la forma de onda.', error?.message || error);
      } finally {
        waveAnalysisBusy = false;
        wavePending.delete(song.id);
        // Publishing again schedules the newest current track if it changed while decoding.
        publishDesktopPlayerState(true);
      }
    }, 1100);
  }
  function currentWavePayload(song, online, songKey) {
    if (!song) return { waveKey: songKey, waveState: 'fallback', wave: pseudoWave(songKey) };
    const peaks = waveCache.get(song.id);
    if (peaks) return { waveKey: String(song.id), waveState: 'ready', wave: peaks };
    ensureWavePeaks(song);
    if (waveFailed.has(song.id)) return { waveKey: String(song.id), waveState: 'fallback', wave: pseudoWave(song.id) };
    return { waveKey: String(song.id), waveState: 'pending', wave: [] };
  }

  function publishDesktopPlayerState(force = false, forceQueue = false) {
    if (!window.betaDesktop) return;
    const now = Date.now();
    if (!force && now - desktopStatePublishAt < 650) return;
    desktopStatePublishAt = now;
    const online = state.onlineCurrentTrack;
    const song = online ? null : songById(state.currentId);
    const songKey = online ? `online:${online.id || online.audio || online.name || ''}` : (song ? `local:${song.id}` : 'none');
    let cover = online ? String(online.album_image || online.image || '') : (song && desktopCoverSongKey === songKey ? desktopCoverDataUrl : '');
    // The queue is sent in full, but only when its membership/order changes (or a
    // forced refresh is requested). This prevents both the old 180-track window and
    // unnecessary cloning of thousands of rows on every progress tick.
    let queueSignature = desktopQueueCacheSignature;
    const refreshQueueCache = !desktopQueueCacheReady || forceQueue || desktopQueueCacheDirty;
    if (refreshQueueCache) queueSignature = state.queueIds.map(id => String(id)).join('\u001f');
    const shouldSendQueue = refreshQueueCache || queueSignature !== desktopQueueCacheSignature;
    const payload = {
      title: online ? (online.name || 'Canción online') : (song?.title || els.nowTitle?.textContent?.trim() || 'ẞetaMusic'),
      artist: online ? (online.artist_name || 'Artista desconocido') : (song?.artist || els.nowArtist?.textContent?.trim() || (song ? 'Artista desconocido' : 'Reproduce tu biblioteca')),
      album: online ? (online.album_name || 'ẞeta Online') : (song?.album || els.nowAlbum?.textContent?.trim() || ''),
      cover, playing: Boolean(els.audio && !els.audio.paused), currentTime: Number(els.audio?.currentTime) || 0,
      duration: Number(els.audio?.duration) || Number(song?.duration) || 0, volume: Number(state.volume) || 0,
      accent: (getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#a99aff'),
      online: Boolean(online), currentId: song ? String(song.id) : '', queueCount: state.queueIds.length, queueOffset: 0,
      ...currentWavePayload(song, online, songKey),
      shuffle: Boolean(state.shuffle), repeat: ['off','all','one'].includes(state.repeat) ? state.repeat : 'off',
      eqState: { eqEnabled: state.eqEnabled !== false, eqMode: state.eqMode || 'graphic20', eqBands: state.eqBands, parametricBands: state.parametricBands, preampDb: state.preampDb, bassBoost: state.bassBoost }
    };
    if (shouldSendQueue) {
      payload.queue = state.queueIds.map(id => { const queued = songById(id); return queued ? { id: String(queued.id), title: queued.title || 'Sin título', artist: queued.artist || 'Artista desconocido', album: queued.album || '' } : null; }).filter(Boolean);
      desktopQueueCacheSignature = queueSignature; desktopQueueCacheReady = true; desktopQueueCacheDirty = false;
    }
    try { window.betaDesktop.sendPlayerState(payload); } catch {}
    if (song && song.coverBlob && desktopCoverSongKey !== songKey && desktopCoverLoadingKey !== songKey) {
      desktopCoverSongKey = songKey; desktopCoverDataUrl = ''; desktopCoverLoadingKey = songKey;
      const token = ++desktopCoverToken;
      blobToDataUrl(song.coverBlob).then(dataUrl => {
        if (token !== desktopCoverToken || desktopCoverSongKey !== songKey) return;
        desktopCoverDataUrl = dataUrl; desktopCoverLoadingKey = ''; publishDesktopPlayerState(true);
      }).catch(() => { if (desktopCoverLoadingKey === songKey) desktopCoverLoadingKey = ''; });
    } else if (songKey !== desktopCoverSongKey && !song?.coverBlob) {
      desktopCoverToken++; desktopCoverSongKey = songKey; desktopCoverDataUrl = ''; desktopCoverLoadingKey = '';
    }
  }

  function formatTime(v){if(!Number.isFinite(v))return'0:00';const t=Math.max(0,Math.floor(v)),m=Math.floor(t/60),s=t%60;return `${m}:${String(s).padStart(2,'0')}`;} function formatBytes(v){if(!v)return'0 B';const u=['B','KB','MB','GB'],i=Math.min(u.length-1,Math.floor(Math.log(v)/Math.log(1024)));return `${(v/1024**i).toFixed(i?1:0)} ${u[i]}`;} function inferMime(n){const e=extensionOf(n).toLowerCase();return({mp3:'audio/mpeg',m4a:'audio/mp4',flac:'audio/flac',ogg:'audio/ogg',wav:'audio/wav',aac:'audio/aac',webm:'audio/webm'})[e]||'audio/*';} function extensionOf(n){return String(n).split('.').pop()||'';} function cleanText(v){return Array.isArray(v)?v.join(', '):String(v||'').trim();} function normalizeText(v){return String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase().trim();} function clamp(v,min,max){return Math.min(max,Math.max(min,v));} function smartShuffledIds(ids){const pool=[...ids];const result=[];while(pool.length){let total=0;const weights=pool.map(id=>{const s=songById(id);const plays=s?.playCount||0;const recent=s?.lastPlayed||0;const age=recent?Math.max(0,1-(Date.now()-recent)/604800000):1;const w=1/(1+plays*0.8+age*0.7);total+=w;return w;});let r=Math.random()*total,chosen=pool.length-1;for(let i=0;i<pool.length;i++){r-=weights[i];if(r<=0){chosen=i;break;}}result.push(pool.splice(chosen,1)[0]);}return result;} function shuffledIds(ids){const a=[...ids];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;} function rebuildSongLookup(){songByIdMap=new Map(state.library.map(song=>[String(song.id),song]));}
  function syncLibraryOrder(){const valid=new Set(state.library.map(song=>String(song.id)));const order=[];const seen=new Set();for(const id of Array.isArray(state.libraryOrderIds)?state.libraryOrderIds:[]){const key=String(id);if(valid.has(key)&&!seen.has(key)){seen.add(key);order.push(key);}}for(const song of state.library){const key=String(song.id);if(!seen.has(key)){seen.add(key);order.push(key);}}state.libraryOrderIds=order;const rank=new Map(order.map((id,index)=>[id,index]));state.library.sort((a,b)=>(rank.get(String(a.id))??Number.MAX_SAFE_INTEGER)-(rank.get(String(b.id))??Number.MAX_SAFE_INTEGER));}
  function songById(id){return songByIdMap.get(String(id))||null;} function hashString(t){let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return(h>>>0).toString(36);} function escapeHTML(v){return String(v).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));} function escapeAttr(v){return escapeHTML(v);} function showToast(m){clearTimeout(toastTimer);els.toast.textContent=m;els.toast.classList.add('show');toastTimer=setTimeout(()=>els.toast.classList.remove('show'),1900);}
  els.libraryBody.addEventListener('click',(event)=>{if(event.target.id==='emptyAddBtn')els.filePicker.click();});
  els.audio.addEventListener('play',()=>{const song=songById(state.currentId);if(song&&lastCountedPlayId!==song.id){lastCountedPlayId=song.id;recordPlay(song.id);}});
  els.audio.addEventListener('pause',()=>{const song=!state.onlineCurrentTrack&&songById(state.currentId);if(song&&db)idbRequest(tx(SONG_STORE,'readwrite').put(song)).catch(console.error);lastListenPosition=Number(els.audio.currentTime)||0;});
  ['play','pause','loadedmetadata','durationchange','seeked','emptied','ended'].forEach(type=>els.audio.addEventListener(type,()=>publishDesktopPlayerState(true)));
})();
