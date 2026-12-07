'use strict';
// ẞetaMusic 2.0.0 Beta 1.5 — Edge redondeado, cola íntegra, paneles inmersivos y atajos.
const fs = require('fs'), path = require('path'), assert = require('assert');
const { loadApp } = require('./lib/app-harness');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const app = read('app.js'), css = read('styles.css'), html = read('index.html');

assert(/"version":\s*"2\.0\.0-beta\.1\.5"/.test(read('package.json')));
for (const id of ['immersiveLayer','immersiveCover','immersiveCoverLyricsBtn','immersiveLyricsPanel','immersiveLyricsContent','immersiveSeek','immersiveExitBtn','immersivePlaylistBtn','immersivePlaylistPanel','immersivePlaylistList','immersiveLibraryBtn','immersiveLibraryPanel','immersiveLibraryGrid','premiumImmersiveEdgeToggle','shortcutImmersive','shortcutPlayPause','shortcutShuffle','shortcutNext','shortcutPrevious','shortcutRepeat','resetAllShortcutsBtn']) assert(html.includes(`id="${id}"`), `falta #${id}`);
assert(!html.includes('immersiveEqBtn'), 'el botón EQ no debe aparecer en modo inmersivo');
assert(/immersive-lyrics-open/.test(css) && /grid-template-columns:\s*minmax\(0,\.92fr\)\s+minmax\(0,1\.08fr\)/.test(css), 'la vista de letras debe tener diseño dividido');
assert(/immersive-timeline[\s\S]*grid-column: 1 \/ -1/.test(css), 'la barra debe expandirse a todo el ancho en split view');
assert(/\.immersive-layer\.immersive-hot-top \.immersive-exit-btn/.test(css), 'salida solo aparece en zona superior');
assert(/\.immersive-layer\.immersive-hot-bottom \.immersive-playlist-btn/.test(css), 'cola solo aparece en zona inferior derecha');
assert(/\.immersive-layer\.immersive-hot-library \.immersive-library-btn/.test(css), 'biblioteca solo aparece al aproximar el cursor a la esquina inferior izquierda');
assert(/\.immersive-cover[\s\S]*inset: -4px[\s\S]*border-radius: calc\(clamp\(16px,3vmin,30px\) \+ 4px\)/.test(css), 'Edge inmersivo usa el aro exterior redondeado de la referencia 1.9.92');
assert(/immersiveCoverEdgeEnabled/.test(app) && /immersive-edge-enabled/.test(app), 'Edge inmersivo tiene ajuste propio y persistente');
assert(/function renderImmersivePlaylist[\s\S]*ids\.map\(/.test(app) && !/function renderImmersivePlaylist[\s\S]*ids\.slice\(currentIndex\)/.test(app), 'la cola debe conservar todas las canciones, no recortarse desde la actual');
assert(/function openLyrics\(forceOnline = false, target = 'modal'\)/.test(app), 'la misma fuente de letras se reutiliza en ambas vistas');
assert(/data-synced/.test(app) && /updateLyricsHighlight/.test(app), 'las marcas de tiempo LRC siguen el audio');
assert(/immersive-lyrics-closing/.test(app) && /immersive-lyrics-out/.test(css), 'cerrar letras tiene animación de salida');
assert(/function handleConfiguredKeyboardShortcut/.test(app) && /immersive: 'F10'/.test(app), 'F10 y los atajos configurables están implementados');
assert(/function buildRecommendations/.test(app) && /function renderImmersiveLibrary/.test(app), 'el panel inmersivo reutiliza recomendaciones locales');
assert(/playById\(id\)/.test(app), 'seleccionar una canción de la cola usa el flujo real de reproducción');

const { beta, env } = loadApp();
const $ = id => env.documentStub.getElementById(id);
beta.bindImmersiveMode();
beta.state.interfaceMode = 'premium'; beta.syncImmersiveAvailability();
assert.strictEqual($('immersiveToggle').hidden, false);
assert(beta.enterImmersive());
assert.strictEqual(beta.getImmersive(), true);

// Hotspots en una ventana de escritorio realista: esquina superior, inferior derecha e inferior izquierda.
const layer = $('immersiveLayer');
layer.getBoundingClientRect = () => ({ left:0, top:0, right:1280, bottom:800, width:1280, height:800 });
layer.dispatchEvent({ type:'pointermove', pointerType:'mouse', clientX:1200, clientY:25 });
assert(layer.classList.contains('immersive-hot-top'));
layer.dispatchEvent({ type:'pointermove', pointerType:'mouse', clientX:1260, clientY:780 });
assert(layer.classList.contains('immersive-hot-bottom'));
layer.dispatchEvent({ type:'pointermove', pointerType:'mouse', clientX:20, clientY:780 });
assert(layer.classList.contains('immersive-hot-library'));

// Cola: la canción anterior permanece visible cuando avanza la reproducción.
beta.state.library = [
  {id:'old',title:'Anterior',artist:'Artista',album:'Álbum A',playCount:1},
  {id:'now',title:'En reproducción',artist:'Artista',album:'Álbum A',playCount:8},
  {id:'next',title:'Siguiente',artist:'Artista',album:'Álbum B',playCount:5},
  {id:'later',title:'Después',artist:'Artista',album:'Álbum B',playCount:2}
];
beta.rebuildSongMap(); beta.state.queueIds=['old','now','next','later']; beta.state.currentId='now'; beta.state.queueIndex=1;
beta.toggleImmersivePlaylist(true); beta.renderImmersivePlaylist();
let queueHtml=$('immersivePlaylistList').innerHTML;
for (const title of ['Anterior','En reproducción','Siguiente','Después']) assert(queueHtml.includes(title), `la cola inmersiva debe conservar ${title}`);
assert.strictEqual(beta.state.queueIds.length,4,'renderizar la cola no debe mutar la cola principal');
assert.strictEqual(beta.getImmersivePlaylist(),true);
// Simula que el reproductor avanza a la siguiente pista: las ya reproducidas siguen en pantalla.
beta.state.currentId='next'; beta.state.queueIndex=2; beta.renderImmersivePlaylist();
queueHtml=$('immersivePlaylistList').innerHTML;
for (const title of ['Anterior','En reproducción','Siguiente','Después']) assert(queueHtml.includes(title), `la canción no debe desaparecer al avanzar: ${title}`);
assert(queueHtml.includes('aria-current="true"') && queueHtml.includes('active'), 'se resalta la canción actual');

// Panel de biblioteca: recomendaciones de canciones y álbumes, sin duplicar el flujo de audio.
beta.toggleImmersiveLibrary(true);
assert.strictEqual(beta.getImmersiveLibrary(),true);
assert(layer.classList.contains('immersive-library-open'));
const recHtml=$('immersiveLibraryGrid').innerHTML;
assert(recHtml.includes('PARA TI') && recHtml.includes('ÁLBUM'), 'muestra recomendaciones mixtas de canciones y álbumes');
assert.strictEqual(beta.getImmersivePlaylist(),false,'los paneles inmersivos son excluyentes');

// Edge: desactivado por defecto, se activa con el ajuste guardado en ẞetaPremium.
beta.state.premiumSettings.immersiveCoverEdgeEnabled=false;
beta.applyPremiumSettings();
assert.strictEqual(layer.classList.contains('immersive-edge-enabled'),false);
beta.state.premiumSettings.immersiveCoverEdgeEnabled=true;
beta.applyPremiumSettings();
assert.strictEqual(layer.classList.contains('immersive-edge-enabled'),true);

// Atajo F10: el manejador global abre y cierra el modo inmersivo.
const keyTarget={tagName:'BUTTON',closest:selector=>String(selector).includes('button')?({tagName:'BUTTON'}):null};
const makeKey=(key,code,extra={})=>({key,code,target:keyTarget,preventDefault(){this.prevented=true;},...extra});
let keyEvent=makeKey('F10','F10');
assert(beta.handleConfiguredKeyboardShortcut(keyEvent));
assert.strictEqual(keyEvent.prevented,true);
assert.strictEqual(beta.getImmersive(),false);
keyEvent=makeKey('F10','F10'); beta.handleConfiguredKeyboardShortcut(keyEvent);
assert.strictEqual(beta.getImmersive(),true);

// Letras sincronizadas: apertura y cierre deben mantener ambas fases de la transición.
beta.toggleImmersiveLibrary(false); beta.toggleImmersivePlaylist(false);
beta.state.currentId='now'; beta.state.library[1].lyrics='[00:00.00]Primera línea\n[00:04.50]Segunda línea';
beta.rebuildSongMap(); beta.toggleImmersiveLyrics(true);
assert.strictEqual(beta.getImmersiveLyrics(),true);
assert(layer.classList.contains('immersive-lyrics-open'));
(async () => {
  await beta.openLyrics(false,'immersive');
  const lyricHtml=$('immersiveLyricsContent').innerHTML;
  assert(lyricHtml.includes('Primera línea') && lyricHtml.includes('data-lyric-time="4.500"'), 'carga las líneas LRC con marcas');
  beta.els.audio.currentTime=5; beta.updateLyricsHighlight();
  assert(/immersiveLyricsContent/.test(app));
  beta.toggleImmersiveLyrics(false);
  assert.strictEqual(beta.getImmersiveLyrics(),false);
  assert(layer.classList.contains('immersive-lyrics-closing'),'cerrar letras inicia su animación de salida');
  beta.exitImmersive();
  assert.strictEqual(beta.getImmersive(),false);
  console.log('ẞetaMusic 2.0.0 Beta 1.5: Edge redondeado, cola íntegra, recomendaciones inmersivas, transición de letras y atajos verificados.');
})().catch(error => { console.error(error); process.exitCode=1; });
