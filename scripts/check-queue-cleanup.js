const fs = require('fs');
const vm = require('vm');

const app = fs.readFileSync('app.js', 'utf8');
const widget = fs.readFileSync('widget.html', 'utf8');
const main = fs.readFileSync('main.js', 'utf8');
const preload = fs.readFileSync('preload.js', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');

function must(condition, message) {
  if (!condition) throw new Error(message);
}

function normalizeText(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().trim();
}

// Execute the production duplicate-grouping helpers without the DOM or IndexedDB.
const start = app.indexOf('function normalizeDuplicateText(');
const end = app.indexOf('  function chooseDuplicateKeeper(', start);
must(start >= 0 && end > start, 'No se encontraron los helpers puros de detección de duplicados.');
const sandbox = { normalizeText };
vm.createContext(sandbox);
vm.runInContext(`${app.slice(start, end)}\nthis.findDuplicateSongGroups = findDuplicateSongGroups;\nthis.duplicateSongsCompatible = duplicateSongsCompatible;`, sandbox);

const tagged = (id, overrides = {}) => ({
  id,
  title: 'Canción de prueba',
  artist: 'Artista de prueba',
  album: 'Álbum de prueba',
  trackNumber: 1,
  discNumber: 1,
  duration: 210,
  size: 2400000,
  name: `${id}.mp3`,
  addedAt: Number(id.replace(/\D/g, '')) || 1,
  favorite: false,
  playCount: 0,
  listenSeconds: 0,
  ...overrides,
});

const pair = sandbox.findDuplicateSongGroups([
  tagged('song-1', { title: 'Canción de Prueba', duration: 210.0, name: 'copy-a.mp3', size: 1800000 }),
  tagged('song-2', { title: 'Cancion de prueba', duration: 212.4, name: 'copy-b.mp3', size: 2500000 }),
]);
must(pair.length === 1 && pair[0].length === 2, 'No se detectaron metadatos equivalentes con duración compatible.');

const differentDuration = sandbox.findDuplicateSongGroups([
  tagged('song-1', { duration: 210, name: 'copy-a.mp3' }),
  tagged('song-2', { duration: 235, name: 'copy-b.mp3' }),
]);
must(differentDuration.length === 0, 'Se marcó como duplicado un archivo con duración materialmente distinta.');

const differentArtist = sandbox.findDuplicateSongGroups([
  tagged('song-1'), tagged('song-2', { artist: 'Otro artista' }),
]);
must(differentArtist.length === 0, 'Se marcaron como duplicados canciones de artistas diferentes.');

const unknownDurationSameFile = sandbox.findDuplicateSongGroups([
  tagged('song-1', { duration: null, name: 'Copia.MP3', size: 123456 }),
  tagged('song-2', { duration: 0, name: 'copia.mp3', size: 123456 }),
]);
must(unknownDurationSameFile.length === 1, 'No se detectó la copia de nombre y tamaño idénticos con duración desconocida.');

const unknownDurationDifferentFilesSameSize = sandbox.findDuplicateSongGroups([
  tagged('song-1', { duration: null, name: 'Copia-A.MP3', size: 123456 }),
  tagged('song-2', { duration: 0, name: 'Copia-B.MP3', size: 123456 }),
]);
must(unknownDurationDifferentFilesSameSize.length === 0, 'Se marcaron dos archivos distintos como duplicados sin duración ni nombre coincidente.');

const unknownDurationDifferentFilesVeryDifferentSize = sandbox.findDuplicateSongGroups([
  tagged('song-1', { duration: null, name: 'Copia-A.MP3', size: 123456 }),
  tagged('song-2', { duration: 0, name: 'Copia-B.MP3', size: 250000 }),
]);
must(unknownDurationDifferentFilesVeryDifferentSize.length === 0, 'Se marcaron archivos de tamaño muy distinto como duplicados sin disponer de duración.');

const untaggedDifferentNames = sandbox.findDuplicateSongGroups([
  tagged('song-1', { artist: 'Artista desconocido', album: 'Álbum desconocido', duration: 210, name: 'tema-a.mp3' }),
  tagged('song-2', { artist: 'Artista desconocido', album: 'Álbum desconocido', duration: 210, name: 'tema-b.mp3' }),
]);
must(untaggedDifferentNames.length === 0, 'Se marcaron como duplicados títulos sin metadatos fiables y con nombres diferentes.');

// Verify durable BPM queue flag, normal-order reset, safe IndexedDB writes and current queue reveal.
must(/state\.bpmFlowApplied\s*=\s*true/.test(app), 'Aplicar ẞetaBPM no marca la cola como ordenada por flujo.');
must(/function bindTrackRows\(root = els\.libraryBody, playHandler = playLibraryTrack\)/.test(app), 'Las filas de biblioteca no usan la lógica de restauración de cola.');
must(/if \(String\(id\) !== String\(state\.currentId\) && state\.bpmFlowApplied\)[\s\S]*?state\.queueIds = state\.library\.map\(song => song\.id\)/.test(app), 'Al seleccionar otra canción no se restaura el orden normal de biblioteca.');
must(/bpmFlowApplied:state\.bpmFlowApplied/.test(app), 'El estado temporal de ẞetaBPM no se persiste.');
must(/db\.transaction\(\[SONG_STORE, AUDIO_STORE, PLAYLIST_STORE, HISTORY_STORE\], 'readwrite'\)/.test(app), 'La limpieza de duplicados no usa una transacción atómica que proteja audio, playlists e historial.');
must(/audioStore\.delete\(id\)/.test(app) && /historyStore\.getAll\(\)/.test(app) && /remapPlaylistSongs/.test(app), 'La limpieza de duplicados no limpia las entradas de audio/remapea referencias relacionadas.');
must(/data-id="\$\{escapeAttr\(song\.id\)\}"/.test(app) && /function revealCurrentQueueItem\(/.test(app), 'No se puede localizar la canción actual dentro de la cola principal.');
must(/requestAnimationFrame\(\(\) => \{ revealCurrentQueueItem\(\); setTimeout\(revealCurrentQueueItem, 180\); \}\)/.test(app), 'Al reabrir la cola principal no se busca la canción actual.');
must(/id="removeDuplicatesBtn"/.test(html) && /id="duplicatesStatus"/.test(html), 'Falta el control de limpieza de duplicados en Ajustes.');
must(/onWidgetDragReset:/.test(preload) && /desktop-widget-drag-reset/.test(main), 'Falta la señal IPC que libera el estado de arrastre entre procesos.');
must(/resetManualDragState\(false\)/.test(widget) && /lostCaptureRecoveryTimer/.test(widget), 'El renderer no recupera el estado al perder la captura del puntero.');
must(/onWidgetDragReset\?\.\(\(\) => resetManualDragState\(false\)\)/.test(widget), 'El renderer no escucha el reset de arrastre.');
must(/function scrollWidgetQueueToCurrent\(/.test(widget) && /wasQueueOpen/.test(widget), 'La cola del widget no se desplaza hasta la canción actual al abrirse.');
must(/const delta = Number\(event\.deltaY\) \|\| Number\(event\.deltaX\) \|\| 0/.test(widget), 'La rueda de volumen no admite ruedas verticales y trackpads horizontales.');

console.log('Pruebas de regresión superadas: detección conservadora de duplicados, preservación de referencias, restauración de cola BPM y recuperación/scroll del widget.');
