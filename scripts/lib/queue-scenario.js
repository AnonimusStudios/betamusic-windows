'use strict';
// Escenarios de cola sobre el app.js real: biblioteca A,B,C,D con audio simulado.
const { loadApp } = require('./app-harness');

function fakeDb(loadLog) {
  return { transaction: () => ({ objectStore: () => ({
    get: key => { const req = {}; loadLog && loadLog.push(String(key)); setTimeout(() => { req.result = { blob: new Blob([String(key)]) }; req.onsuccess && req.onsuccess(); }, 1); return req; },
    put: () => { const req = {}; setTimeout(() => req.onsuccess && req.onsuccess(), 1); return req; },
  }) }) };
}

async function createScenario({ ids = ['A', 'B', 'C', 'D'], gapless = true, crossfade = false, crossfadeSeconds = 4, shuffle = false, repeat = 'off', audioContext = true } = {}) {
  const { env, beta } = loadApp({ audioContext });
  const loadLog = [];
  beta.setDb(fakeDb(loadLog));
  beta.state.library = ids.map(id => ({ id, title: 'Canción ' + id, artist: 'Artista', album: 'Álbum' }));
  beta.rebuildSongMap();
  beta.state.queueIds = [...ids]; beta.state.queueIndex = 0; beta.state.currentId = null; beta.state.playNextIds = [];
  beta.state.gaplessEnabled = gapless; beta.state.crossfadeEnabled = crossfade; beta.state.crossfadeSeconds = crossfadeSeconds; beta.state.shuffle = shuffle; beta.state.repeat = repeat;
  beta.state.fadeInEnabled = false; beta.state.fadeOutEnabled = false;
  if (audioContext) { await beta.ensureAudioGraph(); }
  return { env, beta, loadLog };
}
const tick = (ms = 5) => new Promise(r => setTimeout(r, ms));
module.exports = { createScenario, tick, fakeDb };
