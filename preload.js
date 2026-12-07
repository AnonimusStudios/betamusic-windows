const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('auroOnline', {
  fetchJson: (url) => ipcRenderer.invoke('auro-online-fetch-json', url),
  fetchCoverImage: (url) => ipcRenderer.invoke('auro-online-fetch-cover-image', url),
});

contextBridge.exposeInMainWorld('auroAuth', {
  getStatus: () => ipcRenderer.invoke('auro-auth-google-status'),
  signInWithGoogle: () => ipcRenderer.invoke('auro-auth-google-sign-in'),
  getSystemInfo: () => ipcRenderer.invoke('auro-system-info'),
});

// Narrow, typed IPC bridge for the desktop widget and edge tab. No Node.js APIs
// or raw ipcRenderer access are exposed to page content.
contextBridge.exposeInMainWorld('betaDesktop', {
  getPreferences: () => ipcRenderer.invoke('desktop-get-preferences'),
  // Ruta real de un archivo soltado (Electron 32+ ya no expone File.path).
  getPathForFile: (file) => { try { return webUtils.getPathForFile(file) || ''; } catch { return ''; } },
  readDroppedFiles: (paths) => ipcRenderer.invoke('desktop-read-dropped-files', paths),
  setPreferences: (prefs) => ipcRenderer.invoke('desktop-set-preferences', prefs),
  openWidget: () => ipcRenderer.invoke('desktop-open-widget'),
  hideMainToEdge: () => ipcRenderer.invoke('desktop-hide-main-to-edge'),
  showMain: () => ipcRenderer.invoke('desktop-show-main'),
  revealMain: () => ipcRenderer.send('desktop-reveal-main'),
  revealWidget: () => ipcRenderer.send('desktop-reveal-widget'),
  // Renderer -> main-process channels are kept separate from main -> renderer events.
  sendPlayerState: (state) => ipcRenderer.send('desktop-player-state-update', state),
  getPlayerState: (includeQueue = true) => ipcRenderer.invoke('desktop-get-player-state', includeQueue),
  sendWidgetCommand: (command) => ipcRenderer.send('desktop-widget-action', command),
  sendQueueCovers: (covers) => ipcRenderer.send('desktop-widget-queue-covers-update', { covers }),
  onQueueCovers: (callback) => { const listener = (_event, covers) => callback(covers); ipcRenderer.on('desktop-widget-queue-covers', listener); return () => ipcRenderer.removeListener('desktop-widget-queue-covers', listener); },
  sendWidgetDrag: (phase, point) => {
    if (!['start', 'move', 'end', 'cancel'].includes(phase)) return;
    const payload = { phase };
    if (point && Number.isFinite(point.screenX) && Number.isFinite(point.screenY)) payload.point = { screenX: point.screenX, screenY: point.screenY };
    ipcRenderer.send('desktop-widget-drag', payload);
  },
  reportRendererReady: () => ipcRenderer.send('desktop-main-renderer-ready'),
  onWidgetCommand: (callback) => {
    const listener = (_event, command) => callback(command);
    ipcRenderer.on('desktop-widget-command', listener);
    return () => ipcRenderer.removeListener('desktop-widget-command', listener);
  },
  onPlayerState: (callback) => {
    const listener = (_event, state) => callback(state);
    ipcRenderer.on('desktop-player-state', listener);
    return () => ipcRenderer.removeListener('desktop-player-state', listener);
  },
  onPreferencesChanged: (callback) => {
    const listener = (_event, prefs) => callback(prefs);
    ipcRenderer.on('desktop-preferences-changed', listener);
    return () => ipcRenderer.removeListener('desktop-preferences-changed', listener);
  },
  onWidgetDragReset: (callback) => {
    const listener = (_event, detail) => callback(detail);
    ipcRenderer.on('desktop-widget-drag-reset', listener);
    return () => ipcRenderer.removeListener('desktop-widget-drag-reset', listener);
  },
  onEdgePosition: (callback) => {
    const listener = (_event, edge) => callback(edge);
    ipcRenderer.on('desktop-edge-position', listener);
    return () => ipcRenderer.removeListener('desktop-edge-position', listener);
  },
});
