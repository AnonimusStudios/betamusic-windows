const { app, BrowserWindow, ipcMain, shell, Menu, dialog, screen } = require('electron');
const https = require('https');
const http = require('http');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');

// ẞetaMusic uses its own in-app interface; hide Electron's native menu bar.
try { Menu.setApplicationMenu(null); } catch (error) { console.warn('No se pudo ocultar el menú nativo de Electron:', error); }

// Keep the existing data directory from Auro Music 4.6.1 so IndexedDB, preferences and OAuth config remain accessible after rebranding.
try { app.setPath('userData', path.join(app.getPath('appData'), 'Auro Music')); } catch (error) { console.warn('No se pudo conservar la carpeta de datos anterior:', error); }

function getGoogleAuthConfigPath() { return path.join(app.getPath('userData'), 'google-auth-config.json'); }
const GOOGLE_AUTH_TIMEOUT_MS = 180000;
// Set these to the public GitHub repository used for desktop releases.
const UPDATE_CONFIG = { owner: '', repo: '' };

const DESKTOP_PREFS_DEFAULTS = {
  widgetEnabled: false, widgetPresentation: 'classic', premiumThemeActive: false, widgetAlwaysOnTop: true, widgetExpanded: false,
  widgetPinned: false, widgetFixMigration: 4, widgetLayoutMigration: 0, widgetColorMode: 'cover', widgetAccentColor: '#a99aff', widgetQueueMatchColor: true, widgetQueueBackgroundMode: 'black', widgetControlMode: 'simple', widgetPremiumTheme: 'light', widgetPremiumDarkBackgroundMode: 'cover', widgetCoverTint: true, widgetExperimental3D: false, widgetSearchAnimationEnabled: true,
  widgetOpacity: 94, widgetTransparencyEnabled: true, widgetQueueItemDisplay: 'number', widgetCornerRadius: 22, widgetShowAlbum: true, widgetShowVolume: true, widgetShowCover: true, widgetShowProgress: true, widgetGlow: true,
  widgetPlaylistOpen: false, widgetDocked: false, widgetDockSide: 'right',
  edgeAutoHide: false, edgeHidePosition: 'right', keepRunningInBackground: true,
  widgetBounds: null
};
let desktopPrefs = { ...DESKTOP_PREFS_DEFAULTS };
let mainWindow = null;
let widgetWindow = null;
// The detachable EQ occupies a separate column; its geometry is transient and never overwrites the saved player-card size.
const WIDGET_EQ_PANEL_WIDTH = 280;
const WIDGET_EQ_PANEL_GAP = 10;
const WIDGET_EQ_EXTRA_WIDTH = WIDGET_EQ_PANEL_WIDTH + WIDGET_EQ_PANEL_GAP;
let widgetEqPanelOpen = false;
let widgetEqPanelSide = 'right';
let widgetEqGeometryExpanded = false;
let widgetEqActiveExtraWidth = 0;
let edgeTabWindow = null;
let widgetEdgeTabWindow = null;
let widgetEdgeState = null;
let widgetEdgeHideTimer = null;
let widgetEdgePollTimer = null;
let widgetEdgeTabCloseTimer = null;
let widgetEdgeTabHover = false;
let widgetAutoDockTimer = null;
let widgetAutoDockSuppressedUntil = 0;
let edgeState = null;
let edgeOperationInProgress = false;
let edgeMoveTimer = null;
let widgetBoundsSaveTimer = null;
let widgetManualDragState = null;
let latestPlayerState = { title: 'ẞetaMusic', artist: 'Reproduce tu biblioteca', album: '', cover: '', playing: false, currentTime: 0, duration: 0, volume: 0.9, shuffle: false, repeat: 'off', queue: [], queueCount: 0, queueOffset: 0, currentId: '' };
let mainRendererReady = false;
let pendingWidgetCommands = [];
let updateCheckInProgress = false;

function compareVersions(a, b) {
  const pa = String(a).replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  const pb = String(b).replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] || 0) - (pb[i] || 0);
    if (d !== 0) return d;
  }
  return 0;
}

function requestBuffer(url, redirects = 5) {
  return new Promise((resolve, reject) => {
    let parsed;
    try { parsed = new URL(url); } catch { reject(new Error('URL de actualización no válida')); return; }
    const client = parsed.protocol === 'https:' ? https : http;
    const req = client.get(parsed, { headers: { 'User-Agent': 'BetaMusic-Updater', Accept: 'application/vnd.github+json' } }, res => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && redirects > 0) {
        res.resume(); requestBuffer(new URL(res.headers.location, parsed).toString(), redirects - 1).then(resolve, reject); return;
      }
      if (res.statusCode < 200 || res.statusCode >= 300) { res.resume(); reject(new Error(`El servidor respondió HTTP ${res.statusCode}`)); return; }
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => resolve(Buffer.concat(chunks)));
    });
    req.setTimeout(30000, () => req.destroy(new Error('Tiempo de espera agotado')));
    req.on('error', reject);
  });
}

async function checkForUpdates(manual = false) {
  if (updateCheckInProgress) return;
  if (!UPDATE_CONFIG.owner || !UPDATE_CONFIG.repo) {
    if (manual) dialog.showMessageBox({ type: 'info', title: 'Actualizaciones de ẞetaMusic', message: 'El sistema está preparado, pero falta configurar el repositorio público de GitHub donde se publicarán las versiones de escritorio.', detail: 'No se descargará ni ejecutará ningún archivo mientras el repositorio no esté configurado.' });
    return;
  }
  updateCheckInProgress = true;
  try {
    const release = JSON.parse((await requestBuffer(`https://api.github.com/repos/${UPDATE_CONFIG.owner}/${UPDATE_CONFIG.repo}/releases/latest`)).toString('utf8'));
    if (!release || release.draft || release.prerelease || !release.tag_name) throw new Error('No se encontró una versión estable publicada.');
    const currentVersion = app.getVersion();
    if (compareVersions(release.tag_name, currentVersion) <= 0) {
      if (manual) dialog.showMessageBox({ type: 'info', title: 'ẞetaMusic está actualizado', message: `Ya tienes la versión ${currentVersion}.` });
      return;
    }
    const installer = (release.assets || []).find(a => /^BetaMusic-.*-Setup\.exe$/i.test(a.name));
    if (!installer || !installer.browser_download_url) throw new Error('La versión nueva no contiene un instalador BetaMusic-*-Setup.exe.');
    const choice = await dialog.showMessageBox({ type: 'info', buttons: ['Descargar e instalar', 'Más tarde'], defaultId: 0, cancelId: 1, title: 'Actualización disponible', message: `ẞetaMusic ${release.tag_name} está disponible.`, detail: `Versión instalada: ${currentVersion}\nNueva versión: ${release.tag_name}\n\nSe descargará el instalador oficial.` });
    if (choice.response !== 0) return;
    const { spawn } = require('child_process');
    const installerPath = path.join(app.getPath('temp'), `BetaMusic-${release.tag_name}-Setup.exe`);
    fs.writeFileSync(installerPath, await requestBuffer(installer.browser_download_url));
    const launch = await dialog.showMessageBox({ type: 'info', buttons: ['Abrir instalador', 'Cancelar'], defaultId: 0, cancelId: 1, title: 'Descarga completada', message: 'El instalador se descargó correctamente.', detail: 'La aplicación se cerrará antes de abrir el instalador.' });
    if (launch.response !== 0) return;
    const child = spawn(installerPath, [], { detached: true, stdio: 'ignore' });
    child.unref();
    app.quit();
  } catch (error) {
    if (manual) dialog.showMessageBox({ type: 'error', title: 'No se pudo buscar actualizaciones', message: 'No fue posible comprobar o descargar una actualización.', detail: error.message });
    console.warn('Error del actualizador:', error);
  } finally { updateCheckInProgress = false; }
}



function desktopPrefsPath() { return path.join(app.getPath('userData'), 'desktop-experience.json'); }
function sanitizeDesktopPrefs(input = {}) {
  const out = { ...DESKTOP_PREFS_DEFAULTS, ...(input && typeof input === 'object' ? input : {}) };
  out.widgetEnabled = Boolean(out.widgetEnabled);
  out.widgetPresentation = out.widgetPresentation === 'premium' ? 'premium' : 'classic';
  out.premiumThemeActive = Boolean(out.premiumThemeActive);
  out.widgetAlwaysOnTop = out.widgetAlwaysOnTop !== false;
  out.widgetExpanded = Boolean(out.widgetExpanded);
  out.widgetPinned = Boolean(out.widgetPinned);
  out.widgetFixMigration = Number(out.widgetFixMigration) || 0;
  out.widgetLayoutMigration = Number(out.widgetLayoutMigration) || 0;
  delete out.widgetStyle; // remove the old experimental widget theme preference
  out.widgetQueueMatchColor = out.widgetQueueMatchColor !== false;
  out.widgetQueueBackgroundMode = out.widgetQueueBackgroundMode === 'dynamic' ? 'dynamic' : 'black';
  out.widgetControlMode = out.widgetControlMode === 'advanced' ? 'advanced' : 'simple';
  out.widgetPremiumTheme = out.widgetPremiumTheme === 'dark' ? 'dark' : 'light';
  out.widgetPremiumDarkBackgroundMode = out.widgetPremiumDarkBackgroundMode === 'diffuse' ? 'diffuse' : 'cover';
  out.widgetCoverTint = out.widgetCoverTint !== false;
  out.widgetExperimental3D = Boolean(out.widgetExperimental3D);
  out.widgetSearchAnimationEnabled = out.widgetSearchAnimationEnabled !== false;
  out.widgetColorMode = ['cover', 'custom', 'mono'].includes(out.widgetColorMode) ? out.widgetColorMode : 'cover';
  out.widgetAccentColor = /^#[0-9a-f]{6}$/i.test(String(out.widgetAccentColor || '')) ? String(out.widgetAccentColor) : '#a99aff';
  out.widgetOpacity = Math.max(40, Math.min(100, Math.round(Number(out.widgetOpacity) || 94)));
  out.widgetTransparencyEnabled = out.widgetTransparencyEnabled !== false;
  out.widgetQueueItemDisplay = out.widgetQueueItemDisplay === 'cover' ? 'cover' : 'number';
  out.widgetCornerRadius = Math.max(8, Math.min(32, Math.round(Number(out.widgetCornerRadius) || 22)));
  out.widgetShowAlbum = out.widgetShowAlbum !== false;
  out.widgetShowVolume = out.widgetShowVolume !== false;
  out.widgetShowCover = out.widgetShowCover !== false;
  out.widgetShowProgress = out.widgetShowProgress !== false;
  out.widgetGlow = out.widgetGlow !== false;
  out.widgetPlaylistOpen = Boolean(out.widgetPlaylistOpen);
  out.widgetDocked = Boolean(out.widgetDocked);
  out.widgetDockSide = ['left', 'right', 'top', 'bottom'].includes(out.widgetDockSide) ? out.widgetDockSide : 'right';
  out.edgeAutoHide = Boolean(out.edgeAutoHide);
  out.edgeHidePosition = ['left', 'right', 'top', 'bottom', 'nearest'].includes(out.edgeHidePosition) ? out.edgeHidePosition : 'right';
  out.keepRunningInBackground = out.keepRunningInBackground !== false;
  const b = out.widgetBounds;
  if (b && Number.isFinite(Number(b.x)) && Number.isFinite(Number(b.y))) {
    out.widgetBounds = {
      x: Math.round(Number(b.x)), y: Math.round(Number(b.y)),
      width: Math.max(320, Math.min(620, Math.round(Number(b.width) || 390))),
      height: Math.max(220, Math.min(2400, Math.round(Number(b.height) || (out.widgetExpanded ? 296 : 258))))
    };
  } else out.widgetBounds = null;
  return out;
}
function loadDesktopPrefs() {
  try {
    const raw = JSON.parse(fs.readFileSync(desktopPrefsPath(), 'utf8'));
    desktopPrefs = sanitizeDesktopPrefs(raw);
    // One-time recovery from widget states saved by earlier experimental builds.
    // Unlock and undock only the widget; preserve playback/library data and the other preferences.
    if (Number(raw.widgetFixMigration) !== 4) {
      desktopPrefs.widgetPinned = false;
      desktopPrefs.widgetDocked = false;
      desktopPrefs.widgetBounds = null;
      desktopPrefs.widgetFixMigration = 4;
      saveDesktopPrefs();
    }
    // 1.9.3 could save the whole floating-window height (player + 300 px queue)
    // as the card height when the user enabled docking from settings. Correct the
    // recognizable default-size signatures once, while preserving custom sizes.
    if (Number(raw.widgetLayoutMigration) !== 1) {
      if (raw.widgetDocked && raw.widgetPlaylistOpen && raw.widgetBounds && desktopPrefs.widgetBounds) {
        const expectedCardHeight = raw.widgetExpanded ? 296 : 258;
        const legacyCombinedHeight = expectedCardHeight + 300;
        if (Math.abs(Number(raw.widgetBounds.height) - legacyCombinedHeight) <= 2) {
          desktopPrefs.widgetBounds = { ...desktopPrefs.widgetBounds, height: expectedCardHeight };
        }
      }
      desktopPrefs.widgetLayoutMigration = 1;
      saveDesktopPrefs();
    }
  } catch { desktopPrefs = { ...DESKTOP_PREFS_DEFAULTS }; }
}
function saveDesktopPrefs() {
  try { fs.mkdirSync(path.dirname(desktopPrefsPath()), { recursive: true }); fs.writeFileSync(desktopPrefsPath(), JSON.stringify(desktopPrefs, null, 2), 'utf8'); }
  catch (error) { console.warn('No se pudieron guardar las preferencias de escritorio:', error); }
}
function notifyDesktopPrefs() {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('desktop-preferences-changed', { ...desktopPrefs });
  if (widgetWindow && !widgetWindow.isDestroyed()) widgetWindow.webContents.send('desktop-preferences-changed', { ...desktopPrefs });
}
function sendLatestPlayerState(target = widgetWindow) {
  if (target && !target.isDestroyed()) target.webContents.send('desktop-player-state', latestPlayerState);
}
function sanitizeWidgetEqState(value = {}) {
  const rawBands = Array.isArray(value.eqBands) ? value.eqBands.slice(0, 20) : [];
  const bands = Array.from({ length: 20 }, (_, i) => Math.max(-15, Math.min(15, Number(rawBands[i]) || 0)));
  const rawParam = Array.isArray(value.parametricBands) ? value.parametricBands.slice(0, 5) : [];
  const parametricBands = Array.from({ length: 5 }, (_, i) => {
    const item = rawParam[i] || {};
    return { frequency: Math.max(20, Math.min(20000, Number(item.frequency) || [80, 250, 1000, 4000, 10000][i])), gain: Math.max(-12, Math.min(12, Number(item.gain) || 0)), q: Math.max(.3, Math.min(8, Number(item.q) || 1)) };
  });
  return { eqEnabled: value.eqEnabled !== false, eqMode: ['graphic10', 'graphic20', 'parametric'].includes(value.eqMode) ? value.eqMode : 'graphic20', eqBands: bands, parametricBands, preampDb: Math.max(-12, Math.min(12, Number(value.preampDb) || 0)), bassBoost: Math.max(0, Math.min(12, Number(value.bassBoost) || 0)) };
}

function normalizedPlayerState(input) {
  if (!input || typeof input !== 'object') return null;
  const safeString = (v, max = 260) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').slice(0, max);
  let cover = safeString(input.cover, 3 * 1024 * 1024);
  if (cover && !/^data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(cover) && !/^https:\/\//i.test(cover)) cover = '';
  const accent = /^#[0-9a-f]{3,8}$/i.test(String(input.accent || '')) ? String(input.accent) : '#a99aff';
  const queueProvided = Array.isArray(input.queue);
  const queue = queueProvided ? input.queue.slice(0, 100000).map(item => ({
    id: safeString(item && item.id, 160), title: safeString(item && item.title || 'Sin título', 180),
    artist: safeString(item && item.artist || 'Artista desconocido', 160), album: safeString(item && item.album || '', 180)
  })).filter(item => item.id) : [];
  return {
    title: safeString(input.title || 'ẞetaMusic', 260), artist: safeString(input.artist || '', 260),
    album: safeString(input.album || '', 260), cover, accent,
    playing: Boolean(input.playing), currentTime: Math.max(0, Number(input.currentTime) || 0),
    duration: Math.max(0, Number(input.duration) || 0), volume: Math.max(0, Math.min(1, Number(input.volume) || 0)),
    ...(queueProvided ? { queue, queueCount: Math.max(queue.length, Math.min(500000, Number(input.queueCount) || 0)), queueOffset: Math.max(0, Number(input.queueOffset) || 0) } : {}),
    ...(input.eqState && typeof input.eqState === 'object' ? { eqState: sanitizeWidgetEqState(input.eqState) } : {}),
    currentId: safeString(input.currentId || '', 160), online: Boolean(input.online),
    waveKey: safeString(input.waveKey || '', 200), waveState: ['pending', 'ready', 'fallback'].includes(input.waveState) ? input.waveState : 'fallback',
    wave: Array.isArray(input.wave) ? input.wave.slice(0, 128).map(v => Math.max(0, Math.min(255, Math.round(Number(v) || 0)))) : [],
    ...(Object.prototype.hasOwnProperty.call(input, 'shuffle') ? { shuffle: Boolean(input.shuffle) } : {}),
    ...(Object.prototype.hasOwnProperty.call(input, 'repeat') ? { repeat: ['off', 'all', 'one'].includes(input.repeat) ? input.repeat : 'off' } : {})
  };
}
function safelySendMainCommand(command) {
  if (!command || typeof command !== 'object') return false;
  if (!mainWindow || mainWindow.isDestroyed() || !mainWindow.webContents) return false;
  if (!mainRendererReady) {
    // Commands sent while index.html is loading are queued, not silently dropped.
    if (pendingWidgetCommands.length >= 50) pendingWidgetCommands.shift();
    pendingWidgetCommands.push({ ...command });
    return true;
  }
  try { mainWindow.webContents.send('desktop-widget-command', command); return true; }
  catch (error) { console.error('No se pudo enviar el comando del widget:', error); return false; }
}
function markMainRendererReady() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainRendererReady = true;
  const queued = pendingWidgetCommands.splice(0, pendingWidgetCommands.length);
  for (const command of queued) {
    try { mainWindow.webContents.send('desktop-widget-command', command); }
    catch (error) { console.error('No se pudo recuperar un comando pendiente del widget:', error); }
  }
  sendLatestPlayerState();
}
function animateWindowBounds(win, from, to, duration = 220, callback = () => {}) {
  if (!win || win.isDestroyed()) { callback(); return; }
  const start = Date.now();
  const raf = setInterval(() => {
    if (!win || win.isDestroyed()) { clearInterval(raf); callback(); return; }
    const t = Math.min(1, (Date.now() - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const bounds = {
      x: Math.round(from.x + (to.x - from.x) * eased),
      y: Math.round(from.y + (to.y - from.y) * eased),
      width: Math.round(from.width + (to.width - from.width) * eased),
      height: Math.round(from.height + (to.height - from.height) * eased)
    };
    try { win.setBounds(bounds, false); } catch {}
    if (t >= 1) { clearInterval(raf); callback(); }
  }, 16);
}
function getWorkAreaForBounds(bounds) {
  try { return screen.getDisplayMatching(bounds); }
  catch { return screen.getPrimaryDisplay(); }
}
function edgeTabBounds(edge, area, compact = false, cursor = null) {
  const w = compact ? ((edge === 'left' || edge === 'right') ? 22 : 54) : ((edge === 'left' || edge === 'right') ? 38 : 110);
  const h = compact ? ((edge === 'left' || edge === 'right') ? 48 : 22) : ((edge === 'left' || edge === 'right') ? 90 : 30);
  let x = area.x + Math.round((area.width - w) / 2);
  let y = area.y + Math.round((area.height - h) / 2);
  if (edge === 'left') { x = area.x; if (compact && cursor) y = Math.max(area.y + 8, Math.min(Math.round(cursor.y - h / 2), area.y + area.height - h - 8)); }
  if (edge === 'right') { x = area.x + area.width - w; if (compact && cursor) y = Math.max(area.y + 8, Math.min(Math.round(cursor.y - h / 2), area.y + area.height - h - 8)); }
  if (edge === 'top') { y = area.y; if (compact && cursor) x = Math.max(area.x + 8, Math.min(Math.round(cursor.x - w / 2), area.x + area.width - w - 8)); }
  if (edge === 'bottom') { y = area.y + area.height - h; if (compact && cursor) x = Math.max(area.x + 8, Math.min(Math.round(cursor.x - w / 2), area.x + area.width - w - 8)); }
  return { x, y, width: w, height: h };
}
function closeEdgeTab() {
  if (edgeTabWindow && !edgeTabWindow.isDestroyed()) { try { edgeTabWindow.close(); } catch {} }
  edgeTabWindow = null;
}
function createEdgeTab(edge, area) {
  closeEdgeTab();
  const bounds = edgeTabBounds(edge, area);
  edgeTabWindow = new BrowserWindow({
    ...bounds, frame: false, transparent: true, resizable: false, movable: false,
    minimizable: false, maximizable: false, fullscreenable: false, skipTaskbar: true,
    alwaysOnTop: true, hasShadow: false, show: false, backgroundColor: '#00000000',
    webPreferences: { contextIsolation: true, nodeIntegration: false, preload: path.join(__dirname, 'preload.js') }
  });
  edgeTabWindow.setAlwaysOnTop(true, 'screen-saver');
  edgeTabWindow.loadFile(path.join(__dirname, 'edge-tab.html'), { query: { edge } });
  edgeTabWindow.once('ready-to-show', () => { if (edgeTabWindow && !edgeTabWindow.isDestroyed()) edgeTabWindow.show(); });
  edgeTabWindow.on('closed', () => { edgeTabWindow = null; });
}
function tuckMainWindow(edge, force = false) {
  const win = mainWindow;
  if (!win || win.isDestroyed() || edgeState || edgeOperationInProgress) return false;
  if (!force && !desktopPrefs.edgeAutoHide) return false;
  const original = win.getBounds();
  const display = getWorkAreaForBounds(original);
  const area = display.workArea;
  // Move the whole main window out of the work area; only the independent edge tab remains visible.
  let hidden = { ...original };
  if (edge === 'left') hidden.x = area.x - original.width;
  else if (edge === 'right') hidden.x = area.x + area.width;
  else if (edge === 'top') hidden.y = area.y - original.height;
  else if (edge === 'bottom') hidden.y = area.y + area.height;
  else return false;
  edgeState = { edge, restoreBounds: { ...original }, hiddenBounds: { ...hidden }, displayId: display.id };
  edgeOperationInProgress = true;
  win.setAlwaysOnTop(true, 'floating');
  createEdgeTab(edge, area);
  animateWindowBounds(win, original, hidden, 240, () => {
    edgeOperationInProgress = false;
    if (win && !win.isDestroyed()) win.setBounds(hidden, false);
  });
  return true;
}
function revealMainWindow(focus = true) {
  const win = mainWindow;
  if (!win || win.isDestroyed()) return;
  if (edgeMoveTimer) { clearTimeout(edgeMoveTimer); edgeMoveTimer = null; }
  if (edgeState) {
    const state = edgeState;
    const from = win.getBounds();
    const to = state.restoreBounds;
    closeEdgeTab();
    edgeOperationInProgress = true;
    win.showInactive();
    win.setAlwaysOnTop(false);
    animateWindowBounds(win, from, to, 240, () => {
      edgeOperationInProgress = false;
      edgeState = null;
      if (win && !win.isDestroyed()) {
        win.setBounds(to, false);
        if (focus) win.focus();
      }
    });
  } else {
    closeEdgeTab();
    if (!win.isVisible()) win.show();
    if (focus) win.focus();
  }
}
function maybeAutoHideMainWindow() {
  if (!desktopPrefs.edgeAutoHide || edgeState || edgeOperationInProgress || !mainWindow || mainWindow.isDestroyed() || !mainWindow.isVisible() || mainWindow.isFullScreen()) return;
  const bounds = mainWindow.getBounds();
  const display = getWorkAreaForBounds(bounds);
  const area = display.workArea;
  const candidates = {
    left: Math.abs(bounds.x - area.x),
    right: Math.abs((bounds.x + bounds.width) - (area.x + area.width)),
    top: Math.abs(bounds.y - area.y),
    bottom: Math.abs((bounds.y + bounds.height) - (area.y + area.height))
  };
  let edge = desktopPrefs.edgeHidePosition;
  if (edge === 'nearest') {
    edge = Object.keys(candidates).sort((a, b) => candidates[a] - candidates[b])[0];
    if (candidates[edge] > 26) return;
  } else if (candidates[edge] > 26) return;
  tuckMainWindow(edge, false);
}
function getWidgetInitialBounds() {
  const expanded = desktopPrefs.widgetExpanded;
  const size = { width: expanded ? 410 : 390, height: expanded ? 296 : 258 };
  const saved = desktopPrefs.widgetBounds;
  if (!saved) return { ...size, x: undefined, y: undefined };
  try {
    const display = getWorkAreaForBounds({ x: saved.x, y: saved.y, width: saved.width, height: saved.height });
    const area = display.workArea;
    const width = Math.min(saved.width || size.width, Math.max(320, area.width));
    const height = Math.min(saved.height || size.height, Math.max(220, area.height));
    return {
      x: Math.max(area.x, Math.min(Math.round(saved.x), area.x + area.width - width)),
      y: Math.max(area.y, Math.min(Math.round(saved.y), area.y + area.height - height)),
      width, height
    };
  } catch { return { ...size, x: undefined, y: undefined }; }
}
function closeWidgetEdgeTab() {
  const oldTab = widgetEdgeTabWindow;
  widgetEdgeTabWindow = null;
  widgetEdgeTabHover = false;
  if (oldTab && !oldTab.isDestroyed()) { try { oldTab.close(); } catch {} }
}
function createWidgetEdgeTab(edge, area, cursor = null) {
  closeWidgetEdgeTab();
  widgetEdgeTabHover = false;
  const bounds = edgeTabBounds(edge, area, true, cursor);
  widgetEdgeTabWindow = new BrowserWindow({
    ...bounds, frame: false, transparent: true, resizable: false, movable: false,
    minimizable: false, maximizable: false, fullscreenable: false, skipTaskbar: true,
    alwaysOnTop: true, hasShadow: false, show: false, backgroundColor: '#00000000',
    webPreferences: { contextIsolation: true, nodeIntegration: false, preload: path.join(__dirname, 'preload.js') }
  });
  widgetEdgeTabWindow.setAlwaysOnTop(true, 'screen-saver');
  widgetEdgeTabWindow.loadFile(path.join(__dirname, 'edge-tab.html'), { query: { edge, target: 'widget' } });
  widgetEdgeTabWindow.once('ready-to-show', () => { if (widgetEdgeTabWindow && !widgetEdgeTabWindow.isDestroyed()) widgetEdgeTabWindow.show(); });
  const createdTab = widgetEdgeTabWindow;
  createdTab.on('closed', () => { if (widgetEdgeTabWindow === createdTab) widgetEdgeTabWindow = null; });
}
function applyWidgetGeometry(options = {}) {
  if (!widgetWindow || widgetWindow.isDestroyed()) return;
  const current = widgetWindow.getBounds();
  const display = options.workAreaPoint ? screen.getDisplayNearestPoint(options.workAreaPoint) : getWorkAreaForBounds(current);
  const area = display.workArea;
  const previous = options.previousPrefs || null;
  const defaultWidth = desktopPrefs.widgetExpanded ? 410 : 390;
  const defaultHeight = desktopPrefs.widgetExpanded ? 296 : 258;
  const wasEqExpanded = widgetEqGeometryExpanded;
  const oldEqExtra = widgetEqActiveExtraWidth;
  // While the EQ is open on the left, the outer window's x-coordinate is to the
  // left of the player card. Convert it back to the logical player-card anchor
  // before recalculating size/position, so repeated geometry updates never drift.
  let logicalX = Number.isFinite(options.position?.x) ? options.position.x : current.x;
  if (!Number.isFinite(options.position?.x) && wasEqExpanded && widgetEqPanelSide === 'left') logicalX += oldEqExtra;
  let baseWidth = Math.round(Number(desktopPrefs.widgetBounds?.width) || defaultWidth);
  let baseHeight = Math.round(Number(desktopPrefs.widgetBounds?.height) || defaultHeight);

  if (options.resetPreset) {
    baseWidth = defaultWidth;
    baseHeight = defaultHeight;
    desktopPrefs.widgetBounds = {
      ...(desktopPrefs.widgetBounds || {}),
      x: logicalX, y: current.y, width: baseWidth, height: baseHeight
    };
  }

  // Opening the queue adds a separate panel below the player card. Closing it
  // subtracts only the queue's preferred height; it must not redefine the card
  // as the full-screen dimensions used by an edge-docked host window.
  if (previous && previous.widgetPlaylistOpen !== desktopPrefs.widgetPlaylistOpen && !desktopPrefs.widgetDocked) {
    // The host window is temporarily wider while the detached EQ is open. Save
    // only the player card's width and logical origin so opening/closing the queue
    // cannot accumulate the EQ width or move the card on subsequent toggles.
    baseWidth = Math.round(Math.max(320, (current.width || baseWidth) - (wasEqExpanded ? oldEqExtra : 0)));
    baseHeight = desktopPrefs.widgetPlaylistOpen
      ? Math.max(defaultHeight, Math.round(current.height || baseHeight))
      : Math.max(defaultHeight, Math.round((current.height || baseHeight + 300) - 300));
    desktopPrefs.widgetBounds = {
      ...(desktopPrefs.widgetBounds || {}),
      x: logicalX, y: current.y, width: baseWidth, height: baseHeight
    };
  }

  // Bounds persistence is temporarily suspended while the side EQ is visible.
  // Save its logical player-card position when the panel closes so dragging the
  // combined window does not lose the new position on the next app launch.
  if (wasEqExpanded && !widgetEqPanelOpen && !desktopPrefs.widgetDocked) {
    desktopPrefs.widgetBounds = {
      ...(desktopPrefs.widgetBounds || {}),
      x: logicalX, y: current.y, width: baseWidth, height: baseHeight
    };
  }

  // A manual undock normally returns to the last floating position. When the
  // user physically drags the docked window away from an edge, however, keep
  // the just-dragged position instead of teleporting to the old coordinates.
  if (previous && previous.widgetDocked && !desktopPrefs.widgetDocked && !options.preserveCurrentPosition && desktopPrefs.widgetBounds) {
    // The saved floating origin is the player-card origin, not the temporary
    // outer-window origin used while the left-side EQ is expanded.
    logicalX = Number.isFinite(desktopPrefs.widgetBounds.x) ? desktopPrefs.widgetBounds.x : logicalX;
    current.x = logicalX;
    current.y = Number.isFinite(desktopPrefs.widgetBounds.y) ? desktopPrefs.widgetBounds.y : current.y;
  }

  const fullHorizontalQueueHost = desktopPrefs.widgetDocked && desktopPrefs.widgetPlaylistOpen && ['top', 'bottom'].includes(desktopPrefs.widgetDockSide);
  const eqExtra = widgetEqPanelOpen && !fullHorizontalQueueHost ? Math.min(WIDGET_EQ_EXTRA_WIDTH, Math.max(0, area.width - 320)) : 0;
  const maxBaseWidth = Math.max(320, Math.min(620, area.width - eqExtra));
  baseWidth = Math.max(320, Math.min(maxBaseWidth, baseWidth));
  baseHeight = Math.max(220, Math.min(600, baseHeight));
  let width = baseWidth + eqExtra;
  let height = desktopPrefs.widgetPlaylistOpen && !desktopPrefs.widgetDocked
    ? baseHeight + 300
    : baseHeight;
  height = Math.min(Math.max(220, height), area.height);
  let x = logicalX;
  let y = Number.isFinite(options.position?.y) ? options.position.y : current.y;

  if (desktopPrefs.widgetDocked) {
    const side = desktopPrefs.widgetDockSide;
    if (desktopPrefs.widgetPlaylistOpen) {
      // The window host can fill the monitor, but the player card remains its
      // saved size. CSS keeps that card compact and lets only the queue expand.
      if (side === 'left' || side === 'right') {
        width = baseWidth + eqExtra;
        height = area.height;
        x = side === 'left' ? area.x : area.x + area.width - width;
        y = area.y;
      } else {
        width = area.width;
        height = area.height;
        x = area.x;
        y = side === 'top' ? area.y : area.y + area.height - height;
      }
    } else {
      // Without the queue, even a top/bottom dock is just the regular-size
      // player card, centered along that edge—not a monitor-wide stretched card.
      width = baseWidth + eqExtra;
      height = baseHeight;
      if (side === 'left' || side === 'right') {
        x = side === 'left' ? area.x : area.x + area.width - width;
        y = area.y + Math.max(0, Math.round((area.height - height) / 2));
      } else {
        // Center the player + side EQ as a group for top/bottom docking.
        x = area.x + Math.max(0, Math.round((area.width - width) / 2));
        y = side === 'top' ? area.y : area.y + area.height - height;
      }
    }
  } else {
    // The panel is arranged beside the logical player card. If it is on the
    // left, the host starts one panel-width earlier but the player stays put.
    if (widgetEqPanelOpen && widgetEqPanelSide === 'left' && eqExtra > 0) x -= eqExtra;
    x = Math.max(area.x, Math.min(x, area.x + area.width - width));
    y = Math.max(area.y, Math.min(y, area.y + area.height - height));
  }

  if (widgetAutoDockTimer) { clearTimeout(widgetAutoDockTimer); widgetAutoDockTimer = null; }
  // A horizontally docked queue host intentionally spans the work area. Remove
  // the normal floating max-size constraint only while the queue host is full-screen;
  // otherwise Electron can silently clamp the window to 620 px and split the layout.
  const needsFullWorkArea = desktopPrefs.widgetDocked && desktopPrefs.widgetPlaylistOpen;
  const needsFullWidth = needsFullWorkArea && ['top', 'bottom'].includes(desktopPrefs.widgetDockSide);
  try {
    widgetWindow.setMinimumSize(320, 220);
    widgetWindow.setMaximumSize(
      needsFullWidth ? Math.max(620, area.width) : (widgetEqPanelOpen ? Math.max(620, 620 + WIDGET_EQ_EXTRA_WIDTH) : 620),
      needsFullWorkArea ? Math.max(2400, area.height) : 2400
    );
  } catch {}
  // Programmatic size/position changes must not be mistaken for a user's drag.
  widgetAutoDockSuppressedUntil = Date.now() + 500;
  widgetWindow.setBounds({ x, y, width, height }, false);
  widgetEqGeometryExpanded = Boolean(widgetEqPanelOpen && eqExtra > 0);
  widgetEqActiveExtraWidth = widgetEqGeometryExpanded ? eqExtra : 0;
  try { widgetWindow.setOpacity(desktopPrefs.widgetTransparencyEnabled ? desktopPrefs.widgetOpacity / 100 : 1); } catch {}
  try { widgetWindow.setAlwaysOnTop(desktopPrefs.widgetAlwaysOnTop, 'floating'); } catch {}
  saveDesktopPrefs();
}
function getWidgetRendererPath(prefs = desktopPrefs) {
  const filename = prefs.premiumThemeActive && prefs.widgetPresentation === 'premium' ? 'premium-widget.html' : 'widget.html';
  return path.join(__dirname, filename);
}
function createWidgetWindow() {
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    if (widgetEdgeState) revealWidgetWindow(true);
    widgetWindow.show(); widgetWindow.focus(); applyWidgetGeometry(); sendLatestPlayerState(); return;
  }
  const bounds = getWidgetInitialBounds();
  widgetWindow = new BrowserWindow({
    ...bounds, width: bounds.width || (desktopPrefs.widgetExpanded ? 410 : 390), height: bounds.height || (desktopPrefs.widgetExpanded ? 296 : 258),
    minWidth: 320, minHeight: 220, maxWidth: 620, maxHeight: 2400,
    frame: false, transparent: true, resizable: true, movable: true, minimizable: true,
    maximizable: false, fullscreenable: false, skipTaskbar: false, show: false,
    alwaysOnTop: desktopPrefs.widgetAlwaysOnTop, hasShadow: true, backgroundColor: '#00000000',
    webPreferences: { contextIsolation: true, nodeIntegration: false, preload: path.join(__dirname, 'preload.js') }
  });
  widgetWindow.setAlwaysOnTop(desktopPrefs.widgetAlwaysOnTop, 'floating');
  widgetWindow.setOpacity(desktopPrefs.widgetTransparencyEnabled ? desktopPrefs.widgetOpacity / 100 : 1);
  widgetWindow.loadFile(getWidgetRendererPath()).catch(error => console.error('ẞetaMusic no pudo cargar la presentación del widget:', error));
  widgetWindow.webContents.on('did-finish-load', () => {
    if (!widgetWindow || widgetWindow.isDestroyed()) return;
    sendLatestPlayerState(widgetWindow);
    // Ask the main renderer for a fresh snapshot after the widget has registered its listeners.
    safelySendMainCommand({ action: 'request-state' });
  });
  widgetWindow.webContents.on('preload-error', (_event, preloadPath, error) => {
    console.error('ẞetaMusic widget preload failed:', preloadPath, error);
  });
  widgetWindow.webContents.on('did-fail-load', (_event, code, description, url) => {
    console.error('ẞetaMusic widget failed to load:', code, description, url);
  });
  widgetWindow.once('ready-to-show', () => {
    if (!widgetWindow || widgetWindow.isDestroyed()) return;
    widgetWindow.show(); applyWidgetGeometry(); sendLatestPlayerState();
  });
  const persistBounds = () => {
    if (!widgetWindow || widgetWindow.isDestroyed() || desktopPrefs.widgetDocked || widgetEdgeState || widgetEqPanelOpen) return;
    if (widgetBoundsSaveTimer) clearTimeout(widgetBoundsSaveTimer);
    widgetBoundsSaveTimer = setTimeout(() => {
      if (!widgetWindow || widgetWindow.isDestroyed() || desktopPrefs.widgetDocked || widgetEdgeState || widgetEqPanelOpen) return;
      const b = widgetWindow.getBounds();
      desktopPrefs.widgetBounds = { ...b, height: desktopPrefs.widgetPlaylistOpen && !desktopPrefs.widgetDocked ? Math.max(desktopPrefs.widgetExpanded ? 296 : 258, b.height - 300) : b.height };
      saveDesktopPrefs();
    }, 450);
  };
  widgetWindow.on('move', () => {
    // A renderer-controlled drag owns every move until its pointer is released.
    // Programmatic bounds changes during dock/undock are also ignored briefly;
    // otherwise a resize event can be misread as a second drag and re-lock it.
    if (!widgetWindow || widgetWindow.isDestroyed() || widgetEdgeState || widgetManualDragState) return;
    if (Date.now() < widgetAutoDockSuppressedUntil) return;
    if (!desktopPrefs.widgetPinned && !desktopPrefs.widgetDocked) persistBounds();
    if (desktopPrefs.widgetPinned) return;
    if (widgetAutoDockTimer) clearTimeout(widgetAutoDockTimer);
    widgetAutoDockTimer = setTimeout(() => {
      widgetAutoDockTimer = null;
      if (!widgetWindow || widgetWindow.isDestroyed() || widgetEdgeState || widgetManualDragState || desktopPrefs.widgetPinned) return;
      if (!desktopPrefs.widgetDocked) autoDockWidgetToNearestEdge();
    }, 260);
  });
  widgetWindow.on('resize', persistBounds);
  widgetWindow.on('closed', () => {
    widgetManualDragState = null;
    widgetEqPanelOpen = false; widgetEqGeometryExpanded = false; widgetEqActiveExtraWidth = 0;
    widgetWindow = null;
    if (widgetBoundsSaveTimer) { clearTimeout(widgetBoundsSaveTimer); widgetBoundsSaveTimer = null; }
    if (widgetEdgeHideTimer) { clearTimeout(widgetEdgeHideTimer); widgetEdgeHideTimer = null; }
    stopWidgetEdgePoll();
    if (widgetAutoDockTimer) { clearTimeout(widgetAutoDockTimer); widgetAutoDockTimer = null; }
    closeWidgetEdgeTab(); widgetEdgeState = null;
    if (desktopPrefs.widgetEnabled) { desktopPrefs.widgetEnabled = false; saveDesktopPrefs(); notifyDesktopPrefs(); }
    if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isVisible() && !edgeState) mainWindow.show();
  });
}
function stopWidgetEdgePoll() {
  if (widgetEdgePollTimer) { clearInterval(widgetEdgePollTimer); widgetEdgePollTimer = null; }
  if (widgetEdgeTabCloseTimer) { clearTimeout(widgetEdgeTabCloseTimer); widgetEdgeTabCloseTimer = null; }
}
function cursorNearWidgetEdge(cursor, edge, area, threshold = 15) {
  if (edge === 'left') return cursor.x <= area.x + threshold && cursor.y >= area.y && cursor.y < area.y + area.height;
  if (edge === 'right') return cursor.x >= area.x + area.width - threshold && cursor.y >= area.y && cursor.y < area.y + area.height;
  if (edge === 'top') return cursor.y <= area.y + threshold && cursor.x >= area.x && cursor.x < area.x + area.width;
  if (edge === 'bottom') return cursor.y >= area.y + area.height - threshold && cursor.x >= area.x && cursor.x < area.x + area.width;
  return false;
}
function startWidgetEdgePoll() {
  stopWidgetEdgePoll();
  widgetEdgePollTimer = setInterval(() => {
    if (!widgetEdgeState || !widgetWindow || widgetWindow.isDestroyed()) { stopWidgetEdgePoll(); return; }
    const cursor = screen.getCursorScreenPoint();
    const display = screen.getDisplayNearestPoint(cursor);
    const area = display.workArea;
    const near = display.id === widgetEdgeState.displayId && cursorNearWidgetEdge(cursor, widgetEdgeState.edge, area, 18);
    if (near) {
      if (widgetEdgeTabCloseTimer) { clearTimeout(widgetEdgeTabCloseTimer); widgetEdgeTabCloseTimer = null; }
      if (!widgetEdgeTabWindow || widgetEdgeTabWindow.isDestroyed()) createWidgetEdgeTab(widgetEdgeState.edge, area, cursor);
    } else if (widgetEdgeTabWindow && !widgetEdgeTabHover && !widgetEdgeTabCloseTimer) {
      widgetEdgeTabCloseTimer = setTimeout(() => {
        widgetEdgeTabCloseTimer = null;
        if (!widgetEdgeTabHover && widgetEdgeState) closeWidgetEdgeTab();
      }, 320);
    }
  }, 100);
}
function tuckWidgetToEdge() {
  if (!widgetWindow || widgetWindow.isDestroyed() || !desktopPrefs.widgetDocked || !desktopPrefs.widgetPlaylistOpen || widgetEdgeState) return false;
  const original = widgetWindow.getBounds();
  const display = getWorkAreaForBounds(original); const area = display.workArea;
  const edge = desktopPrefs.widgetDockSide;
  const hidden = { ...original };
  if (edge === 'left') hidden.x = area.x - original.width + 8;
  else if (edge === 'right') hidden.x = area.x + area.width - 8;
  else if (edge === 'top') hidden.y = area.y - original.height + 8;
  else if (edge === 'bottom') hidden.y = area.y + area.height - 8;
  widgetEdgeState = { edge, restoreBounds: { ...original }, hiddenBounds: { ...hidden }, displayId: display.id };
  startWidgetEdgePoll();
  animateWindowBounds(widgetWindow, original, hidden, 210, () => { if (widgetWindow && !widgetWindow.isDestroyed()) widgetWindow.setBounds(hidden, false); });
  return true;
}
function revealWidgetWindow(focus = true) {
  if (widgetEdgeHideTimer) { clearTimeout(widgetEdgeHideTimer); widgetEdgeHideTimer = null; }
  stopWidgetEdgePoll();
  const win = widgetWindow;
  if (!win || win.isDestroyed()) return;
  if (widgetEdgeState) {
    const state = widgetEdgeState, from = win.getBounds(), to = state.restoreBounds;
    closeWidgetEdgeTab(); win.showInactive();
    animateWindowBounds(win, from, to, 210, () => {
      widgetEdgeState = null;
      if (win && !win.isDestroyed()) { win.setBounds(to, false); if (focus) win.focus(); }
    });
  } else { closeWidgetEdgeTab(); if (!win.isVisible()) win.show(); if (focus) win.focus(); }
}
function scheduleWidgetAutoHide() {
  if (widgetEdgeHideTimer) clearTimeout(widgetEdgeHideTimer);
  if (!desktopPrefs.widgetDocked || !desktopPrefs.widgetPlaylistOpen || widgetEdgeState) return;
  widgetEdgeHideTimer = setTimeout(() => { widgetEdgeHideTimer = null; tuckWidgetToEdge(); }, 650);
}
function saveCurrentWidgetBounds() {
  if (!widgetWindow || widgetWindow.isDestroyed()) return;
  const b = widgetWindow.getBounds();
  const defaults = desktopPrefs.widgetExpanded ? { width: 410, height: 296 } : { width: 390, height: 258 };
  const existing = desktopPrefs.widgetBounds || {};
  const isDockedFullHost = desktopPrefs.widgetDocked && desktopPrefs.widgetPlaylistOpen;
  const eqExtra = widgetEqGeometryExpanded ? widgetEqActiveExtraWidth : 0;
  const width = isDockedFullHost
    ? Math.round(Number(existing.width) || defaults.width)
    : Math.max(320, Math.min(620, Math.round(b.width - eqExtra)));
  const height = isDockedFullHost
    ? Math.round(Number(existing.height) || defaults.height)
    : Math.max(220, Math.min(600, Math.round(desktopPrefs.widgetPlaylistOpen ? b.height - 300 : b.height)));
  desktopPrefs.widgetBounds = {
    x: desktopPrefs.widgetDocked ? (Number.isFinite(existing.x) ? existing.x : b.x) : (widgetEqGeometryExpanded && widgetEqPanelSide === 'left' ? b.x + eqExtra : b.x),
    y: desktopPrefs.widgetDocked ? (Number.isFinite(existing.y) ? existing.y : b.y) : b.y,
    width, height
  };
  saveDesktopPrefs();
}
function autoDockWidgetToNearestEdge() {
  if (!widgetWindow || widgetWindow.isDestroyed() || desktopPrefs.widgetPinned || desktopPrefs.widgetDocked || widgetEdgeState) return false;
  const b = widgetWindow.getBounds();
  const cursor = screen.getCursorScreenPoint();
  const targetDisplay = screen.getDisplayNearestPoint(cursor);
  const targetArea = targetDisplay.workArea;
  const pointerDistances = {
    left: Math.abs(cursor.x - targetArea.x),
    right: Math.abs((targetArea.x + targetArea.width) - cursor.x),
    top: Math.abs(cursor.y - targetArea.y),
    bottom: Math.abs((targetArea.y + targetArea.height) - cursor.y)
  };
  const pointerEdge = Object.keys(pointerDistances).sort((a, c) => pointerDistances[a] - pointerDistances[c])[0];
  let edge = null;
  // The pointer is the reliable signal for edge docking: users often drag the
  // window past an edge while holding a point in the title bar, so the window
  // bounds themselves may extend well beyond the monitor at mouse-up.
  if (pointerDistances[pointerEdge] <= 18) edge = pointerEdge;
  else {
    const area = getWorkAreaForBounds(b).workArea;
    const distances = {
      left: Math.abs(b.x - area.x), right: Math.abs((b.x + b.width) - (area.x + area.width)),
      top: Math.abs(b.y - area.y), bottom: Math.abs((b.y + b.height) - (area.y + area.height))
    };
    const nearest = Object.keys(distances).sort((a, c) => distances[a] - distances[c])[0];
    if (distances[nearest] <= 26) edge = nearest;
  }
  if (!edge) { saveCurrentWidgetBounds(); return false; }
  const previousPrefs = { ...desktopPrefs };
  saveCurrentWidgetBounds(); // preserve the free-floating size/position before enabling docking
  // Put the window inside the target monitor first, so display matching uses
  // the monitor where the pointer released the drag (important with multiple displays).
  const safeX = Math.max(targetArea.x, Math.min(b.x, targetArea.x + targetArea.width - Math.min(b.width, targetArea.width)));
  const safeY = Math.max(targetArea.y, Math.min(b.y, targetArea.y + targetArea.height - Math.min(b.height, targetArea.height)));
  if (widgetAutoDockTimer) { clearTimeout(widgetAutoDockTimer); widgetAutoDockTimer = null; }
  widgetAutoDockSuppressedUntil = Date.now() + 180;
  try { widgetWindow.setPosition(safeX, safeY, false); } catch {}
  desktopPrefs.widgetDockSide = edge;
  desktopPrefs.widgetDocked = true;
  saveDesktopPrefs();
  applyWidgetGeometry({ previousPrefs });
  notifyDesktopPrefs();
  return true;
}
function isWidgetAtDockPosition() {
  if (!widgetWindow || widgetWindow.isDestroyed() || !desktopPrefs.widgetDocked) return false;
  const bounds = widgetWindow.getBounds();
  const area = getWorkAreaForBounds(bounds).workArea;
  const side = desktopPrefs.widgetDockSide;
  const near = (a, b, tolerance = 8) => Math.abs(a - b) <= tolerance;
  if (side === 'left' || side === 'right') {
    const expectedX = side === 'left' ? area.x : area.x + area.width - bounds.width;
    if (!near(bounds.x, expectedX)) return false;
    if (desktopPrefs.widgetPlaylistOpen) return near(bounds.y, area.y) && near(bounds.height, area.height, 12);
    const expectedY = area.y + Math.max(0, Math.round((area.height - bounds.height) / 2));
    return near(bounds.y, expectedY);
  }
  const expectedY = side === 'top' ? area.y : area.y + area.height - bounds.height;
  if (desktopPrefs.widgetPlaylistOpen) {
    return near(bounds.x, area.x) && near(bounds.width, area.width, 12) && near(bounds.y, expectedY);
  }
  const expectedX = area.x + Math.max(0, Math.round((area.width - bounds.width) / 2));
  return near(bounds.x, expectedX) && near(bounds.y, expectedY);
}



function clampWidgetValue(value, minimum, maximum) {
  return Math.max(minimum, Math.min(Number(value) || 0, maximum));
}

// Derive a compact floating position from the pointer, not from the old docked
// monitor-sized host. This is crucial for top/bottom docks whose host spans the
// whole work area while the visible player card remains centered in it.
function calculateFloatingWidgetBounds(drag, cursor, area, baseWidth, baseHeight, playlistOpen) {
  const width = Math.max(320, Math.min(620, Math.round(Number(baseWidth) || 390), area.width));
  const height = Math.max(220, Math.min(600, Math.round(Number(baseHeight) || 258)));
  const hostHeight = playlistOpen ? Math.min(area.height, height + 300) : height;
  let x;
  let y;
  if (drag.wasDocked && playlistOpen && ['top', 'bottom'].includes(drag.dockSide)) {
    // The visible card is centered across a full-width dock host. Center it
    // under the pointer on release rather than preserving a monitor-wide offset.
    x = cursor.x - Math.round(width / 2);
    y = cursor.y - clampWidgetValue(drag.offsetY, 10, 40);
  } else {
    const grabX = clampWidgetValue(drag.offsetX, 16, Math.max(16, width - 16));
    const grabY = clampWidgetValue(drag.offsetY, 10, Math.max(10, height - 10));
    x = cursor.x - grabX;
    y = cursor.y - grabY;
  }
  x = clampWidgetValue(Math.round(x), area.x, area.x + area.width - width);
  y = clampWidgetValue(Math.round(y), area.y, area.y + area.height - hostHeight);
  return { x, y, width, height };
}

function resetWidgetManualDragInteraction(reason = 'reset') {
  // Clear both sides of the drag handshake. The widget renderer can otherwise
  // retain its pointer-capture/grabbing state after docking changes the window.
  widgetManualDragState = null;
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    try { widgetWindow.webContents.send('desktop-widget-drag-reset', { reason }); } catch {}
  }
}

function finishWidgetManualDrag(senderId, point = null) {
  const drag = widgetManualDragState;
  if (!drag || drag.senderId !== senderId) return;
  const cursor = point && Number.isFinite(point.screenX) && Number.isFinite(point.screenY)
    ? { x: Math.round(point.screenX), y: Math.round(point.screenY) }
    : screen.getCursorScreenPoint();
  const dx = cursor.x - drag.startCursor.x;
  const dy = cursor.y - drag.startCursor.y;
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.moved = true;
  if (drag.moved && widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.setPosition(Math.round(drag.startBounds.x + dx), Math.round(drag.startBounds.y + dy), false);
  }
  // Release the drag state before applying final geometry, and suppress the
  // resulting BrowserWindow 'move' event so it cannot start a stale dock timer.
  widgetManualDragState = null;
  // Tell the renderer to clear any remaining capture/cursor state too. This is
  // deliberately idempotent: pointerup may already have cleared it locally.
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    try { widgetWindow.webContents.send('desktop-widget-drag-reset', { reason: 'finished' }); } catch {}
  }
  widgetAutoDockSuppressedUntil = Date.now() + 500;
  if (!drag.moved || !widgetWindow || widgetWindow.isDestroyed()) return;

  if (drag.wasDocked && desktopPrefs.widgetDocked && isWidgetAtDockPosition()) {
    // A short movement inside the dock tolerance should not leave the widget
    // slightly offset from the edge. Snap back to the exact dock geometry.
    applyWidgetGeometry();
    notifyDesktopPrefs();
    return;
  }

  if (drag.wasDocked && desktopPrefs.widgetDocked && !isWidgetAtDockPosition()) {
    const targetDisplay = screen.getDisplayNearestPoint(cursor);
    const area = targetDisplay.workArea;
    const saved = desktopPrefs.widgetBounds || {};
    const baseWidth = Math.max(320, Math.min(620, Math.round(Number(saved.width) || (desktopPrefs.widgetExpanded ? 410 : 390))));
    const baseHeight = Math.max(220, Math.min(600, Math.round(Number(saved.height) || (desktopPrefs.widgetExpanded ? 296 : 258))));
    const floating = calculateFloatingWidgetBounds(drag, cursor, area, baseWidth, baseHeight, desktopPrefs.widgetPlaylistOpen);
    const previousPrefs = { ...desktopPrefs };
    desktopPrefs.widgetDocked = false;
    desktopPrefs.widgetDockSide = drag.dockSide;
    desktopPrefs.widgetBounds = { ...floating };
    saveDesktopPrefs();
    applyWidgetGeometry({ previousPrefs, preserveCurrentPosition: true, position: { x: floating.x, y: floating.y }, workAreaPoint: cursor });
    notifyDesktopPrefs();
    // After a true undock, don't run a second geometry transition immediately.
    // If the user released on a different edge, the following move can dock it.
    return;
  }

  if (!desktopPrefs.widgetDocked) {
    saveCurrentWidgetBounds();
    autoDockWidgetToNearestEdge();
  }
}

ipcMain.on('desktop-widget-drag', (event, payload) => {
  // Only the widget's own renderer may move this BrowserWindow.
  if (!widgetWindow || widgetWindow.isDestroyed() || event.sender !== widgetWindow.webContents || !payload || typeof payload !== 'object') return;
  const phase = String(payload.phase || '');
  if (phase === 'start') {
    if (desktopPrefs.widgetPinned || widgetEdgeState) {
      resetWidgetManualDragInteraction('start-rejected');
      return;
    }
    const bounds = widgetWindow.getBounds();
    const liveCursor = screen.getCursorScreenPoint();
    // screenX/screenY are captured at pointerdown to avoid IPC latency making
    // the first part of a quick drag disappear. Electron's screen API returns DIP.
    const cursor = payload.point && Number.isFinite(payload.point.screenX) && Number.isFinite(payload.point.screenY)
      ? { x: Math.round(payload.point.screenX), y: Math.round(payload.point.screenY) }
      : liveCursor;
    widgetManualDragState = {
      senderId: event.sender.id,
      startBounds: { ...bounds },
      startCursor: { x: cursor.x, y: cursor.y },
      offsetX: cursor.x - bounds.x,
      offsetY: cursor.y - bounds.y,
      wasDocked: Boolean(desktopPrefs.widgetDocked),
      dockSide: desktopPrefs.widgetDockSide,
      moved: false
    };
    if (widgetAutoDockTimer) { clearTimeout(widgetAutoDockTimer); widgetAutoDockTimer = null; }
    widgetAutoDockSuppressedUntil = Date.now() + 1000;
    return;
  }
  const drag = widgetManualDragState;
  if (!drag || drag.senderId !== event.sender.id) return;
  if (phase === 'move') {
    const cursor = payload.point && Number.isFinite(payload.point.screenX) && Number.isFinite(payload.point.screenY)
      ? { x: Math.round(payload.point.screenX), y: Math.round(payload.point.screenY) }
      : screen.getCursorScreenPoint();
    const dx = cursor.x - drag.startCursor.x;
    const dy = cursor.y - drag.startCursor.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) drag.moved = true;
    if (!drag.moved) return;
    drag.lastCursor = { x: cursor.x, y: cursor.y };
    try { widgetWindow.setPosition(Math.round(drag.startBounds.x + dx), Math.round(drag.startBounds.y + dy), false); } catch {}
    return;
  }
  if (phase === 'end' || phase === 'cancel') finishWidgetManualDrag(event.sender.id, payload.point || null);
});

ipcMain.handle('desktop-get-player-state', (_event, includeQueue = true) => { const snapshot = { ...latestPlayerState }; if (includeQueue === false) delete snapshot.queue; else snapshot.queue = [...(latestPlayerState.queue || [])]; return snapshot; });
ipcMain.on('desktop-main-renderer-ready', () => markMainRendererReady());
ipcMain.handle('desktop-get-preferences', () => ({ ...desktopPrefs }));
ipcMain.handle('desktop-set-preferences', async (_event, patch) => {
  const previousPrefs = desktopPrefs;
  const source = patch && typeof patch === 'object' ? patch : {};
  const allowed = ['widgetEnabled', 'widgetPresentation', 'premiumThemeActive', 'widgetAlwaysOnTop', 'widgetExpanded', 'widgetPinned', 'widgetColorMode', 'widgetAccentColor', 'widgetQueueMatchColor', 'widgetQueueBackgroundMode', 'widgetOpacity', 'widgetTransparencyEnabled', 'widgetQueueItemDisplay', 'widgetControlMode', 'widgetPremiumTheme', 'widgetPremiumDarkBackgroundMode', 'widgetCoverTint', 'widgetExperimental3D', 'widgetSearchAnimationEnabled', 'widgetCornerRadius', 'widgetShowAlbum', 'widgetShowVolume', 'widgetShowCover', 'widgetShowProgress', 'widgetGlow', 'widgetPlaylistOpen', 'widgetDocked', 'widgetDockSide', 'edgeAutoHide', 'edgeHidePosition', 'keepRunningInBackground', 'widgetBounds'];
  const merged = { ...desktopPrefs };
  for (const key of allowed) if (Object.prototype.hasOwnProperty.call(source, key)) merged[key] = source[key];
  desktopPrefs = sanitizeDesktopPrefs(merged);
  if (desktopPrefs.widgetDocked !== previousPrefs.widgetDocked || desktopPrefs.widgetPinned !== previousPrefs.widgetPinned) {
    resetWidgetManualDragInteraction('preferences-changed');
  }
  saveDesktopPrefs();
  if (desktopPrefs.widgetDocked !== previousPrefs.widgetDocked && !desktopPrefs.widgetDocked && widgetEdgeState) revealWidgetWindow(false);
  if (desktopPrefs.widgetEnabled && (!widgetWindow || widgetWindow.isDestroyed())) createWidgetWindow();
  else if (!desktopPrefs.widgetEnabled && widgetWindow && !widgetWindow.isDestroyed()) { closeWidgetEdgeTab(); widgetEdgeState = null; widgetWindow.close(); }
  if (desktopPrefs.widgetEnabled && widgetWindow && !widgetWindow.isDestroyed()) {
    const rendererChanged = getWidgetRendererPath(desktopPrefs) !== getWidgetRendererPath(previousPrefs);
    const hadExpandedEq = Boolean(widgetEqGeometryExpanded);
    if (rendererChanged) {
      // A separate renderer keeps the Classic widget untouched. The Premium design
      // is selected only while the Premium theme is active and its preference is enabled.
      widgetEqPanelOpen = false;
      if (widgetEqGeometryExpanded) {
        widgetEqGeometryExpanded = false;
        widgetEqActiveExtraWidth = 0;
      }
      widgetWindow.webContents.loadFile(getWidgetRendererPath(desktopPrefs))
        .catch(error => console.error('ẞetaMusic no pudo cambiar la presentación del widget:', error));
    }
    if (desktopPrefs.widgetPlaylistOpen !== previousPrefs.widgetPlaylistOpen || desktopPrefs.widgetDocked !== previousPrefs.widgetDocked || desktopPrefs.widgetDockSide !== previousPrefs.widgetDockSide || desktopPrefs.widgetExpanded !== previousPrefs.widgetExpanded || (rendererChanged && hadExpandedEq)) {
      if (desktopPrefs.widgetDocked && !previousPrefs.widgetDocked) {
        const b = widgetWindow.getBounds();
        const defaultHeight = desktopPrefs.widgetExpanded ? 296 : 258;
        const transientEqWidth = widgetEqGeometryExpanded ? widgetEqActiveExtraWidth : 0;
        desktopPrefs.widgetBounds = {
          ...(previousPrefs.widgetBounds || {}),
          x: widgetEqGeometryExpanded && widgetEqPanelSide === 'left' ? b.x + transientEqWidth : b.x, y: b.y,
          width: Math.max(320, Math.min(620, Math.round(b.width - transientEqWidth))),
          height: Math.max(220, Math.min(600, Math.round(desktopPrefs.widgetPlaylistOpen ? b.height - 300 : b.height || defaultHeight)))
        };
      }
      // Keep the EQ panel outside the side occupied by the monitor edge. On a
      // vertical dock it opens inward; on top/bottom it opens to the right.
      if (widgetEqPanelOpen && (desktopPrefs.widgetDocked !== previousPrefs.widgetDocked || desktopPrefs.widgetDockSide !== previousPrefs.widgetDockSide)) {
        widgetEqPanelSide = desktopPrefs.widgetDocked && desktopPrefs.widgetDockSide === 'right' ? 'left'
          : desktopPrefs.widgetDocked && desktopPrefs.widgetDockSide === 'left' ? 'right' : 'right';
        try { widgetWindow.webContents.send('desktop-widget-command', { action: 'widget-eq-panel-side', side: widgetEqPanelSide, width: WIDGET_EQ_PANEL_WIDTH }); } catch {}
      }
      const rendererSwitchPosition = rendererChanged && hadExpandedEq ? {
        x: Number.isFinite(desktopPrefs.widgetBounds?.x)
          ? desktopPrefs.widgetBounds.x
          : widgetWindow.getBounds().x + (widgetEqPanelSide === 'left' ? WIDGET_EQ_EXTRA_WIDTH : 0),
        y: Number.isFinite(desktopPrefs.widgetBounds?.y) ? desktopPrefs.widgetBounds.y : widgetWindow.getBounds().y
      } : undefined;
      applyWidgetGeometry({ previousPrefs, resetPreset: desktopPrefs.widgetExpanded !== previousPrefs.widgetExpanded, ...(rendererSwitchPosition ? { position: rendererSwitchPosition } : {}) });
    }
    try { widgetWindow.setOpacity(desktopPrefs.widgetTransparencyEnabled ? desktopPrefs.widgetOpacity / 100 : 1); } catch {}
    widgetWindow.webContents.send('desktop-preferences-changed', { ...desktopPrefs });
  }
  if (!desktopPrefs.edgeAutoHide && edgeState) revealMainWindow(true);
  notifyDesktopPrefs();
  return { ...desktopPrefs };
});
ipcMain.handle('desktop-open-widget', async () => {
  desktopPrefs.widgetEnabled = true; saveDesktopPrefs(); createWidgetWindow(); notifyDesktopPrefs(); return true;
});
ipcMain.handle('desktop-hide-main-to-edge', async () => {
  if (!mainWindow || mainWindow.isDestroyed()) return false;
  let edge = desktopPrefs.edgeHidePosition;
  if (edge === 'nearest') {
    const b = mainWindow.getBounds(); const area = getWorkAreaForBounds(b).workArea;
    const distances = { left: Math.abs(b.x-area.x), right: Math.abs((b.x+b.width)-(area.x+area.width)), top: Math.abs(b.y-area.y), bottom: Math.abs((b.y+b.height)-(area.y+area.height)) };
    edge = Object.keys(distances).sort((a,b)=>distances[a]-distances[b])[0];
  }
  return tuckMainWindow(edge, true);
});
ipcMain.handle('desktop-show-main', async () => { revealMainWindow(true); return true; });
ipcMain.on('desktop-reveal-main', () => revealMainWindow(true));
ipcMain.on('desktop-player-state-update', (_event, input) => {
  const safe = normalizedPlayerState(input);
  if (!safe) return;
  latestPlayerState = { ...latestPlayerState, ...safe };
  // A full queue is broadcast only when it changes. Frequent playback-time ticks
  // carry a small state delta, avoiding thousands of cloned rows every 650 ms.
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    try { widgetWindow.webContents.send('desktop-player-state', safe); } catch {}
  }
});
ipcMain.on('desktop-widget-queue-covers-update', (_event, payload) => {
  if (!payload || typeof payload !== 'object' || !widgetWindow || widgetWindow.isDestroyed()) return;
  const covers = {};
  const entries = Object.entries(payload.covers && typeof payload.covers === 'object' ? payload.covers : {}).slice(0, 100);
  for (const [id, src] of entries) {
    const key = String(id).slice(0, 160);
    const value = String(src || '');
    if (key && value.length <= 180000 && /^data:image\/(?:png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/i.test(value)) covers[key] = value;
  }
  try { widgetWindow.webContents.send('desktop-widget-queue-covers', covers); } catch {}
});
ipcMain.on('desktop-reveal-widget', () => revealWidgetWindow(true));
const DROPPED_AUDIO_PATTERN = /\.(mp3|m4a|flac|ogg|wav|aac|webm|aiff|opus|lrc)$/i;
ipcMain.handle('desktop-read-dropped-files', async (_event, paths) => {
  // Solo se leen archivos de audio (y .lrc) con ruta absoluta, de uno en uno y con límites de tamaño.
  const list = Array.isArray(paths) ? paths.slice(0, 200) : [];
  const out = []; let total = 0;
  for (const raw of list) {
    try {
      const filePath = String(raw || '');
      if (!path.isAbsolute(filePath) || !DROPPED_AUDIO_PATTERN.test(filePath)) continue;
      const stat = await fs.promises.stat(filePath);
      if (!stat.isFile() || stat.size > 1024 * 1024 * 1024 || total + stat.size > 2 * 1024 * 1024 * 1024) continue;
      total += stat.size;
      out.push({ name: path.basename(filePath), lastModified: Math.round(stat.mtimeMs), data: await fs.promises.readFile(filePath) });
    } catch (error) { console.warn('No se pudo leer un archivo soltado:', error?.message || error); }
  }
  return out;
});
ipcMain.on('desktop-widget-action', (_event, command) => {
  if (!command || typeof command !== 'object') return;
  const action = String(command.action || '');
  if (action === 'widget-edge-tab-enter') { widgetEdgeTabHover = true; if (widgetEdgeTabCloseTimer) { clearTimeout(widgetEdgeTabCloseTimer); widgetEdgeTabCloseTimer = null; } return; }
  if (action === 'widget-edge-tab-leave') { widgetEdgeTabHover = false; return; }
  if (action === 'open-main') { revealMainWindow(true); return; }
  if (action === 'close-widget') { if (widgetWindow && !widgetWindow.isDestroyed()) widgetWindow.close(); return; }
  if (action === 'open-widget-settings') { revealMainWindow(true); safelySendMainCommand({ action: 'open-widget-settings' }); return; }
  if (action === 'cancel-dock-auto-hide') { if (widgetEdgeHideTimer) { clearTimeout(widgetEdgeHideTimer); widgetEdgeHideTimer = null; } return; }
  if (action === 'schedule-dock-auto-hide') { scheduleWidgetAutoHide(); return; }
  if (action === 'toggle-playlist') {
    const previousPrefs = { ...desktopPrefs };
    desktopPrefs.widgetPlaylistOpen = !desktopPrefs.widgetPlaylistOpen;
    saveDesktopPrefs(); if (widgetEdgeState) revealWidgetWindow(false); applyWidgetGeometry({ previousPrefs }); notifyDesktopPrefs(); return;
  }
  if (action === 'toggle-dock') {
    resetWidgetManualDragInteraction('toggle-dock');
    widgetAutoDockSuppressedUntil = Date.now() + 500;
    const previousPrefs = { ...desktopPrefs };
    if (!desktopPrefs.widgetDocked) {
      const b = widgetWindow && !widgetWindow.isDestroyed()
        ? widgetWindow.getBounds()
        : { x: 0, y: 0, width: 390, height: 258 };
      const area = getWorkAreaForBounds(b).workArea;
      const distances = {
        left: Math.abs(b.x - area.x),
        right: Math.abs((b.x + b.width) - (area.x + area.width)),
        top: Math.abs(b.y - area.y),
        bottom: Math.abs((b.y + b.height) - (area.y + area.height))
      };
      desktopPrefs.widgetDockSide = Object.keys(distances).sort((a, c) => distances[a] - distances[c])[0];
      saveCurrentWidgetBounds();
      desktopPrefs.widgetDocked = true;
    } else {
      if (widgetEdgeState && widgetWindow && !widgetWindow.isDestroyed()) {
        const restore = widgetEdgeState.restoreBounds;
        closeWidgetEdgeTab(); stopWidgetEdgePoll(); widgetEdgeState = null;
        widgetAutoDockSuppressedUntil = Date.now() + 500;
        widgetWindow.setBounds(restore, false);
      }
      desktopPrefs.widgetDocked = false;
    }
    if (widgetEqPanelOpen) {
      widgetEqPanelSide = desktopPrefs.widgetDocked && desktopPrefs.widgetDockSide === 'right' ? 'left'
        : desktopPrefs.widgetDocked && desktopPrefs.widgetDockSide === 'left' ? 'right' : 'right';
      try { widgetWindow.webContents.send('desktop-widget-command', { action: 'widget-eq-panel-side', side: widgetEqPanelSide, width: WIDGET_EQ_PANEL_WIDTH }); } catch {}
    }
    saveDesktopPrefs();
    applyWidgetGeometry({ previousPrefs });
    notifyDesktopPrefs();
    return;
  }
  if (action === 'toggle-size') {
    const previousPrefs = { ...desktopPrefs };
    desktopPrefs.widgetExpanded = !desktopPrefs.widgetExpanded;
    saveDesktopPrefs(); applyWidgetGeometry({ previousPrefs, resetPreset: true }); notifyDesktopPrefs(); return;
  }
  if (action === 'widget-eq-panel') {
    if (!widgetWindow || widgetWindow.isDestroyed()) return;
    const nextOpen = Boolean(command.value);
    if (nextOpen === widgetEqPanelOpen) return;
    if (nextOpen) {
      const b = widgetWindow.getBounds();
      const area = getWorkAreaForBounds(b).workArea;
      const cardWidth = Math.round(Number(desktopPrefs.widgetBounds?.width) || (desktopPrefs.widgetExpanded ? 410 : 390));
      if (desktopPrefs.widgetDocked && ['left', 'right'].includes(desktopPrefs.widgetDockSide)) {
        widgetEqPanelSide = desktopPrefs.widgetDockSide === 'left' ? 'right' : 'left';
      } else if (desktopPrefs.widgetDocked && ['top', 'bottom'].includes(desktopPrefs.widgetDockSide)) {
        widgetEqPanelSide = 'right';
      } else {
        const roomRight = area.x + area.width - (b.x + cardWidth);
        const roomLeft = b.x - area.x;
        widgetEqPanelSide = roomRight >= WIDGET_EQ_EXTRA_WIDTH ? 'right'
          : roomLeft >= WIDGET_EQ_EXTRA_WIDTH ? 'left'
          : roomRight >= roomLeft ? 'right' : 'left';
      }
      widgetEqPanelOpen = true;
      // Send the final side first, then synchronously update BrowserWindow bounds before
      // the renderer can commit the side-column grid. This avoids the old visible resize jump.
      try { widgetWindow.webContents.send('desktop-widget-command', { action: 'widget-eq-panel-side', side: widgetEqPanelSide, width: WIDGET_EQ_PANEL_WIDTH, phase: 'show' }); } catch {}
      applyWidgetGeometry();
    } else {
      // The renderer faded and hid the panel with eq-layout-pending; collapse native
      // bounds first, then tell the renderer it is safe to remove the grid column.
      widgetEqPanelOpen = false;
      applyWidgetGeometry();
      try { widgetWindow.webContents.send('desktop-widget-command', { action: 'widget-eq-panel-side', side: widgetEqPanelSide, width: WIDGET_EQ_PANEL_WIDTH, phase: 'closed' }); } catch {}
    }
    return;
  }
  if (action === 'request-state') {
    sendLatestPlayerState();
    safelySendMainCommand({ action: 'request-state' });
    return;
  }
  if (action === 'queue-drop-files') {
    const paths = Array.isArray(command.paths) ? command.paths.map(p => String(p || '').slice(0, 1024)).filter(Boolean).slice(0, 200) : [];
    if (paths.length) safelySendMainCommand({ action, paths, mode: command.mode === 'here' ? 'here' : 'end', beforeId: String(command.beforeId || '').slice(0, 160) });
    return;
  }
  if (action === 'play-queue-item') {
    const id = String(command.id || '').slice(0, 160);
    if (id) safelySendMainCommand({ action: 'play-queue-item', id });
    return;
  }
  if (action === 'request-queue-covers') {
    const ids = Array.isArray(command.ids) ? command.ids.map(id => String(id || '').slice(0, 160)).filter(Boolean).slice(0, 80) : [];
    if (ids.length) safelySendMainCommand({ action, ids });
    return;
  }
  if (action === 'reorder-queue-item') {
    const id = String(command.id || '').slice(0, 160);
    const targetId = String(command.targetId || '').slice(0, 160);
    const position = command.position === 'after' ? 'after' : 'before';
    if (id && targetId && id !== targetId) safelySendMainCommand({ action, id, targetId, position });
    return;
  }
  if (action === 'queue-song-action') {
    const id = String(command.id || '').slice(0, 160);
    const operation = ['play-after-current', 'rating', 'metadata', 'actions'].includes(command.operation) ? command.operation : '';
    if (id && operation) {
      // Rating, metadata and song-action cards live in the main renderer. The main
      // window is commonly hidden (not destroyed) when the user works from the
      // desktop widget; reveal it before forwarding so the requested card is visible.
      if (['rating', 'metadata', 'actions'].includes(operation)) {
        if ((!mainWindow || mainWindow.isDestroyed()) && app.isReady()) createWindow();
        if (mainWindow && !mainWindow.isDestroyed()) revealMainWindow(true);
      }
      safelySendMainCommand({ action, id, operation });
    }
    return;
  }
  if (['eq-set-band','eq-set-enabled','eq-set-mode','eq-set-preamp','eq-set-bass','eq-set-param'].includes(action)) {
    safelySendMainCommand({ action, index: command.index, field: command.field, mode: command.mode, value: command.value });
    return;
  }
  if (mainWindow && !mainWindow.isDestroyed()) safelySendMainCommand({ action, value: command.value, id: command.id });
});

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    let parsed;
    try { parsed = new URL(url); } catch { reject(new Error('URL inválida')); return; }
    const client = parsed.protocol === 'https:' ? https : http;
    const request = client.get(parsed, { headers: { 'User-Agent': 'ẞetaMusic/1.9.16' } }, (response) => {
      let body = '';
      response.setEncoding('utf8');
      response.on('data', chunk => { body += chunk; });
      response.on('end', () => {
        if (response.statusCode < 200 || response.statusCode >= 300) {
          reject(new Error(`HTTP ${response.statusCode}`));
          return;
        }
        try { resolve(JSON.parse(body)); }
        catch { reject(new Error('Respuesta JSON inválida')); }
      });
    });
    request.setTimeout(15000, () => request.destroy(new Error('Tiempo de espera agotado')));
    request.on('error', reject);
  });
}

ipcMain.handle('auro-online-fetch-json', async (_event, url) => {
  const parsed = new URL(String(url));
  const allowedHosts = new Set(['api.jamendo.com', 'lrclib.net']);
  if (parsed.protocol !== 'https:' || !allowedHosts.has(parsed.hostname) || !parsed.pathname.startsWith('/api/')) throw new Error('Destino no permitido');
  return fetchJson(parsed.toString());
});

// Download only known Jamendo cover-image hosts in the main process. This lets the
// renderer sample album colors even when Chromium blocks cross-origin canvas reads.
const ALLOWED_COVER_HOSTS = new Set(['usercontent.jamendo.com', 'images.jamendo.com', 'cdn.jamendo.com']);
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
function fetchCoverDataUrl(url, redirects = 0) {
  return new Promise((resolve, reject) => {
    let parsed;
    try { parsed = new URL(String(url)); } catch { reject(new Error('URL de portada inválida')); return; }
    if (parsed.protocol !== 'https:' || !ALLOWED_COVER_HOSTS.has(parsed.hostname) || parsed.username || parsed.password) {
      reject(new Error('Host de portada no permitido')); return;
    }
    const request = https.get(parsed, { headers: { 'User-Agent': 'ẞetaMusic/1.9.16', Accept: 'image/*' } }, response => {
      if ([301, 302, 303, 307, 308].includes(response.statusCode) && response.headers.location) {
        response.resume();
        if (redirects >= 3) { reject(new Error('Demasiadas redirecciones de portada')); return; }
        let target;
        try { target = new URL(response.headers.location, parsed); } catch { reject(new Error('Redirección de portada inválida')); return; }
        fetchCoverDataUrl(target.toString(), redirects + 1).then(resolve, reject);
        return;
      }
      if (response.statusCode < 200 || response.statusCode >= 300) { response.resume(); reject(new Error(`Portada HTTP ${response.statusCode}`)); return; }
      const mime = String(response.headers['content-type'] || '').split(';')[0].trim().toLowerCase();
      if (!ALLOWED_IMAGE_TYPES.has(mime)) { response.resume(); reject(new Error('Formato de portada no permitido')); return; }
      const chunks = []; let bytes = 0; const maxBytes = 3 * 1024 * 1024;
      response.on('data', chunk => {
        bytes += chunk.length;
        if (bytes > maxBytes) { request.destroy(new Error('La portada supera el tamaño permitido')); return; }
        chunks.push(chunk);
      });
      response.on('end', () => {
        if (!chunks.length || bytes > maxBytes) { reject(new Error('Portada vacía o demasiado grande')); return; }
        resolve(`data:${mime};base64,${Buffer.concat(chunks).toString('base64')}`);
      });
      response.on('error', reject);
    });
    request.setTimeout(12000, () => request.destroy(new Error('Tiempo agotado al descargar la portada')));
    request.on('error', reject);
  });
}

ipcMain.handle('auro-online-fetch-cover-image', async (_event, url) => fetchCoverDataUrl(url));


function readGoogleAuthConfig() {
  try {
    const config = JSON.parse(fs.readFileSync(getGoogleAuthConfigPath(), 'utf8'));
    const clientId = String(config.clientId || '').trim();
    const clientSecret = String(config.clientSecret || '').trim();
    const configured = Boolean(clientId && !/YOUR_|PEGA_AQUI|REEMPLAZA/i.test(clientId));
    return { configured, clientId: configured ? clientId : '', clientSecret };
  } catch {
    return { configured: false, clientId: '', clientSecret: '' };
  }
}

function postFormJson(url, values) {
  return new Promise((resolve, reject) => {
    let parsed;
    try { parsed = new URL(url); } catch { reject(new Error('URL OAuth no válida')); return; }
    if (parsed.protocol !== 'https:') { reject(new Error('El endpoint OAuth debe usar HTTPS')); return; }
    const body = new URLSearchParams(values).toString();
    const request = https.request(parsed, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(body),
        'User-Agent': 'ẞetaMusic/1.9.16',
      },
    }, (response) => {
      let raw = '';
      response.setEncoding('utf8');
      response.on('data', chunk => { raw += chunk; });
      response.on('end', () => {
        let data;
        try { data = JSON.parse(raw); } catch { reject(new Error('Respuesta OAuth JSON no válida')); return; }
        if (response.statusCode < 200 || response.statusCode >= 300) {
          const detail = data.error_description || data.error || `HTTP ${response.statusCode}`;
          reject(new Error(`Google no pudo completar la autenticación: ${detail}`));
          return;
        }
        resolve(data);
      });
    });
    request.setTimeout(20000, () => request.destroy(new Error('Tiempo agotado al contactar con Google')));
    request.on('error', reject);
    request.end(body);
  });
}

function getJsonWithBearer(url, accessToken) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' || parsed.hostname !== 'openidconnect.googleapis.com') {
      reject(new Error('Destino de perfil no permitido'));
      return;
    }
    const request = https.get(parsed, {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json', 'User-Agent': 'ẞetaMusic/1.9.16' },
    }, (response) => {
      let raw = '';
      response.setEncoding('utf8');
      response.on('data', chunk => { raw += chunk; });
      response.on('end', () => {
        if (response.statusCode < 200 || response.statusCode >= 300) {
          reject(new Error(`Google no devolvió el perfil (HTTP ${response.statusCode})`));
          return;
        }
        try { resolve(JSON.parse(raw)); } catch { reject(new Error('Respuesta de perfil no válida')); }
      });
    });
    request.setTimeout(15000, () => request.destroy(new Error('Tiempo agotado al consultar el perfil de Google')));
    request.on('error', reject);
  });
}

async function signInWithGoogle() {
  const config = readGoogleAuthConfig();
  if (!config.configured) return { ok: false, reason: 'not-configured' };

  const verifier = crypto.randomBytes(48).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  const expectedState = crypto.randomBytes(32).toString('base64url');
  let server = null;
  let timeout = null;
  let redirectUri = '';

  try {
    const callbackResult = await new Promise((resolve, reject) => {
      let settled = false;
      const finish = (error, value) => {
        if (settled) return;
        settled = true;
        if (timeout) clearTimeout(timeout);
        if (error) reject(error); else resolve(value);
      };

      server = http.createServer((request, response) => {
        let requestUrl;
        try { requestUrl = new URL(request.url, redirectUri || 'http://127.0.0.1'); }
        catch { response.writeHead(400); response.end('Solicitud no válida.'); return; }
        if (requestUrl.pathname !== '/oauth2callback') {
          response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
          response.end('Ruta no encontrada.');
          return;
        }
        if (requestUrl.searchParams.get('state') !== expectedState) {
          response.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
          response.end('La comprobación de seguridad no coincide. Puedes cerrar esta ventana.');
          return;
        }
        const oauthError = requestUrl.searchParams.get('error');
        if (oauthError) {
          response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          response.end('<!doctype html><meta charset="utf-8"><title>ẞetaMusic</title><p>Inicio de sesión cancelado. Puedes volver a ẞetaMusic.</p>');
          finish(new Error(oauthError === 'access_denied' ? 'Inicio de sesión cancelado por el usuario.' : `Google devolvió: ${oauthError}`));
          return;
        }
        const code = requestUrl.searchParams.get('code');
        if (!code) {
          response.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
          response.end('Google no devolvió un código de autorización.');
          finish(new Error('Google no devolvió un código de autorización.'));
          return;
        }
        response.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
        });
        response.end('<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>ẞetaMusic</title><body style="font-family:system-ui;background:#090b13;color:#f4f5ff;display:grid;place-items:center;min-height:90vh"><main style="max-width:520px;padding:32px;text-align:center"><h1>Acceso completado</h1><p>Ya puedes volver a ẞetaMusic. Puedes cerrar esta pestaña.</p></main></body></html>');
        finish(null, { code });
      });

      timeout = setTimeout(() => finish(new Error('El inicio de sesión tardó demasiado. Inténtalo otra vez.')), GOOGLE_AUTH_TIMEOUT_MS);
      if (timeout.unref) timeout.unref();
      server.on('error', (error) => finish(error));
      server.listen(0, '127.0.0.1', async () => {
        try {
          const address = server.address();
          redirectUri = `http://127.0.0.1:${address.port}/oauth2callback`;
          const params = new URLSearchParams({
            client_id: config.clientId,
            redirect_uri: redirectUri,
            response_type: 'code',
            scope: 'openid email profile',
            state: expectedState,
            code_challenge: challenge,
            code_challenge_method: 'S256',
            prompt: 'select_account',
          });
          await shell.openExternal(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
        } catch (error) {
          finish(new Error(`No se pudo abrir el navegador para Google: ${error.message || error}`));
        }
      });
    });

    const tokenData = await postFormJson('https://oauth2.googleapis.com/token', {
      client_id: config.clientId,
      ...(config.clientSecret ? { client_secret: config.clientSecret } : {}),
      code: callbackResult.code,
      code_verifier: verifier,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    });
    if (!tokenData.access_token) throw new Error('Google no entregó un token de acceso. Revisa el cliente OAuth.');

    const user = await getJsonWithBearer('https://openidconnect.googleapis.com/v1/userinfo', tokenData.access_token);
    if (!user.sub || !user.email || user.email_verified !== true) {
      throw new Error('Google no confirmó una dirección de correo verificada.');
    }
    // No se guarda el token ni se transmite el perfil a ningún servidor de ẞetaMusic.
    return {
      ok: true,
      profile: {
        id: String(user.sub),
        email: String(user.email),
        name: String(user.name || user.given_name || user.email),
        picture: String(user.picture || ''),
        verified: true,
        authenticatedAt: Date.now(),
      },
    };
  } finally {
    if (timeout) clearTimeout(timeout);
    if (server) {
      try { server.close(); } catch {}
    }
  }
}

ipcMain.handle('auro-auth-google-status', async () => {
  const config = readGoogleAuthConfig();
  return { configured: config.configured, configPath: getGoogleAuthConfigPath() };
});

ipcMain.handle('auro-auth-google-sign-in', async () => {
  try { return await signInWithGoogle(); }
  catch (error) {
    return { ok: false, reason: 'error', message: String(error?.message || error) };
  }
});

ipcMain.handle('auro-system-info', async () => {
  const cpuList = os.cpus() || [];
  const threads = cpuList.length || 1;
  const ramGb = Math.round((os.totalmem() / (1024 ** 3)) * 10) / 10;
  let gpuDescription = 'GPU no identificada';
  try {
    const gpuInfo = await app.getGPUInfo('basic');
    const descriptions = (gpuInfo.gpuDevice || [])
      .map(device => [device.vendorString, device.deviceString].filter(Boolean).join(' '))
      .filter(Boolean);
    if (descriptions.length) gpuDescription = [...new Set(descriptions)].join(' / ');
    else if (gpuInfo.auxAttributes?.glRenderer) gpuDescription = String(gpuInfo.auxAttributes.glRenderer);
  } catch { /* El perfil sigue funcionando si el controlador no expone información de GPU. */ }

  // Las Intel HD antiguas suelen sufrir con Glass y desenfoques; bajamos el perfil recomendado
  // solo cuando además el equipo no tiene una reserva alta de CPU/RAM.
  const olderIntelHd = /Intel[^|]*(?:HD Graphics\s*(?:2\d{3}|3\d{3}|4\d{3}|5\d{3}|6\d{3}))/i.test(gpuDescription);
  let recommendedProfile = 'low';
  if (ramGb >= 12 && threads >= 8 && !olderIntelHd) recommendedProfile = 'high';
  else if (ramGb >= 6 && threads >= 4 && !(olderIntelHd && (ramGb < 12 || threads < 8))) recommendedProfile = 'balanced';
  return {
    ramGb,
    logicalThreads: threads,
    cpuModel: cpuList[0]?.model || 'CPU no identificada',
    gpuDescription,
    platform: process.platform,
    recommendedProfile,
  };
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1050,
    minHeight: 680,
    backgroundColor: '#07090f',
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, 'preload.js'),
    },
    icon: path.join(__dirname, 'icon.ico'),
    title: 'ẞetaMusic 1.9.16',
  });

  mainWindow = win;
  mainRendererReady = false;
  win.webContents.on('did-start-loading', () => { mainRendererReady = false; });
  win.setMenuBarVisibility(false);
  win.on('move', () => {
    if (edgeOperationInProgress || edgeState) return;
    if (edgeMoveTimer) clearTimeout(edgeMoveTimer);
    edgeMoveTimer = setTimeout(maybeAutoHideMainWindow, 700);
  });
  win.on('close', (event) => {
    if (desktopPrefs.keepRunningInBackground && widgetWindow && !widgetWindow.isDestroyed() && widgetWindow.isVisible()) {
      event.preventDefault();
      if (edgeState) {
        const restoreBounds = edgeState.restoreBounds;
        closeEdgeTab(); edgeState = null;
        try { win.setBounds(restoreBounds, false); win.setAlwaysOnTop(false); } catch {}
      }
      win.hide();
      return;
    }
    closeEdgeTab();
    if (widgetWindow && !widgetWindow.isDestroyed()) { try { widgetWindow.close(); } catch {} }
  });
  win.on('closed', () => { if (mainWindow === win) { mainWindow = null; mainRendererReady = false; pendingWidgetCommands = []; } });
  // F11 toggles full-screen mode; Escape also exits through Electron's native behavior.
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    } else if (input.type === 'keyDown' && input.control && input.shift && input.key.toLowerCase() === 'u') {
      event.preventDefault();
      checkForUpdates(true);
    }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
  win.once('ready-to-show', () => win.show());
}

app.whenReady().then(() => {
  loadDesktopPrefs();
  try {
    const userConfig = getGoogleAuthConfigPath();
    if (!fs.existsSync(userConfig)) {
      const bundledTemplate = path.join(__dirname, 'google-auth-config.json');
      if (fs.existsSync(bundledTemplate)) fs.copyFileSync(bundledTemplate, userConfig);
      else fs.writeFileSync(userConfig, JSON.stringify({ clientId: 'YOUR_GOOGLE_DESKTOP_OAUTH_CLIENT_ID.apps.googleusercontent.com', clientSecret: '' }, null, 2));
    }
  } catch (error) { console.warn('No se pudo preparar la configuración de Google:', error); }
  createWindow();
  if (desktopPrefs.widgetEnabled) setTimeout(() => createWidgetWindow(), 650);
  // Automatic check after startup; safe no-op until UPDATE_CONFIG is configured.
  setTimeout(() => checkForUpdates(false), 12000);
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
