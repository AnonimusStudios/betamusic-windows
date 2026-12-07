const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const files = {
  main: read('main.js'),
  preload: read('preload.js'),
  app: read('app.js'),
  widget: read('widget.html'),
  premiumWidget: read('premium-widget.html'),
};
const errors = [];
const requirePattern = (source, regex, label) => {
  if (!regex.test(source)) errors.push(`Falta contrato: ${label}`);
};

// Assert that both directions of the IPC bridge use matching names.
requirePattern(files.preload, /sendPlayerState:\s*\(state\)\s*=>\s*ipcRenderer\.send\('desktop-player-state-update',\s*state\)/, 'renderer→main player state');
requirePattern(files.main, /ipcMain\.on\('desktop-player-state-update'/, 'main recibe player state');
requirePattern(files.main, /webContents\.send\('desktop-player-state',\s*latestPlayerState\)/, 'main→widget player state');
requirePattern(files.preload, /ipcRenderer\.on\('desktop-player-state',\s*listener\)/, 'widget recibe player state');
requirePattern(files.preload, /sendWidgetCommand:\s*\(command\)\s*=>\s*ipcRenderer\.send\('desktop-widget-action',\s*command\)/, 'widget→main command');
requirePattern(files.main, /ipcMain\.on\('desktop-widget-action'/, 'main recibe comandos del widget');
requirePattern(files.main, /webContents\.send\('desktop-widget-command',\s*command\)/, 'main→renderer command');
requirePattern(files.preload, /ipcRenderer\.on\('desktop-widget-command',\s*listener\)/, 'renderer recibe comandos del widget');
requirePattern(files.preload, /getPlayerState:\s*\(includeQueue = true\)\s*=>\s*ipcRenderer\.invoke\('desktop-get-player-state',\s*includeQueue\)/, 'consulta de estado inicial y sondeo ligero de cola');
requirePattern(files.main, /ipcMain\.handle\('desktop-get-player-state'/, 'main responde consulta inicial');
requirePattern(files.main, /if \(includeQueue === false\) delete snapshot\.queue/, 'sondeo periódico sin transferir la cola completa');
requirePattern(files.main, /input\.queue\.slice\(0, 100000\)/, 'sin recorte prematuro de la cola completa');
requirePattern(files.preload, /sendQueueCovers:\s*\(covers\)/, 'canal de miniaturas de la cola del widget');
requirePattern(files.preload, /reportRendererReady:\s*\(\)\s*=>\s*ipcRenderer\.send\('desktop-main-renderer-ready'\)/, 'renderer anuncia disponibilidad');
requirePattern(files.main, /ipcMain\.on\('desktop-main-renderer-ready'/, 'main recibe disponibilidad');
requirePattern(files.app, /window\.betaDesktop\.reportRendererReady\(\)/, 'app anuncia que los comandos ya tienen listener');
for (const action of ['play', 'next', 'previous', 'seek', 'volume', 'request-state', 'play-queue-item', 'open-widget-settings']) {
  if (!files.app.includes(`case '${action}'`)) errors.push(`El reproductor no maneja el comando del widget: ${action}`);
}

// Assert unique and existent IDs used by the widget's event wiring.
const ids = [...files.widget.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
const counts = new Map();
for (const id of ids) counts.set(id, (counts.get(id) || 0) + 1);
for (const [id, count] of counts) if (count > 1) errors.push(`ID duplicado en widget.html: ${id}`);
const refs = [...files.widget.matchAll(/\$\('([A-Za-z][\w-]*)'\)/g)].map(m => m[1]);
const idSet = new Set(ids);
for (const id of new Set(refs)) if (!idSet.has(id)) errors.push(`El script del widget referencia un ID inexistente: ${id}`);

// The new presentation must expose the same DOM contract, without changing the classic renderer.
const premiumIds = [...files.premiumWidget.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
const premiumCounts = new Map();
for (const id of premiumIds) premiumCounts.set(id, (premiumCounts.get(id) || 0) + 1);
for (const [id, count] of premiumCounts) if (count > 1) errors.push(`ID duplicado en premium-widget.html: ${id}`);
const premiumIdSet = new Set(premiumIds);
for (const id of new Set([...files.premiumWidget.matchAll(/\$\('([A-Za-z][\w-]*)'\)/g)].map(m => m[1]))) {
  if (!premiumIdSet.has(id)) errors.push(`El script Premium referencia un ID inexistente: ${id}`);
}
const classicScript = [...files.widget.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m => m[1]).join('\n');
const premiumScript = [...files.premiumWidget.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)].map(m => m[1]).join('\n');
// 1.9.80: el widget Premium añade funciones propias (forma de onda, tema, soltar archivos), así que ya no se exige
// igualdad byte a byte. Se exige que conserve TODO el contrato del clásico: la misma API del puente y los mismos comandos.
const contractOf = code => ({
  api: new Set([...code.matchAll(/betaDesktop\.([A-Za-z]+)/g)].map(m => m[1])),
  actions: new Set([...code.matchAll(/action\s*:\s*'([a-z0-9-]+)'/g)].map(m => m[1]))
});
const classicContract = contractOf(classicScript), premiumContract = contractOf(premiumScript);
for (const name of classicContract.api) if (!premiumContract.api.has(name)) errors.push(`El widget Premium no usa la API del puente que usa el clásico: betaDesktop.${name}`);
for (const name of classicContract.actions) if (!premiumContract.actions.has(name)) errors.push(`El widget Premium no envía el comando que envía el clásico: ${name}`);
if (premiumIds.length !== ids.length || [...idSet].some(id => !premiumIdSet.has(id))) errors.push('El DOM de premium-widget.html debe conservar los mismos controles funcionales que widget.html.');
requirePattern(files.premiumWidget, /<body class="premium-widget">/, 'clase visual aislada de Widget Premium');
requirePattern(files.premiumWidget, /--radius:\s*23px/, 'estética de radio/controles propia de Widget Premium');
requirePattern(files.main, /function getWidgetRendererPath\(prefs = desktopPrefs\)[\s\S]{0,220}prefs\.premiumThemeActive && prefs\.widgetPresentation === 'premium' \? 'premium-widget\.html' : 'widget\.html'/, 'el widget Premium se usa únicamente con la preferencia y el tema Premium activos');
requirePattern(files.app, /setPreferences\(\{ premiumThemeActive: state\.interfaceMode === 'premium' \}\)/, 'la app sincroniza el tema activo con el renderer del widget');

// The titlebar now uses pointer-captured JS dragging; no native Chromium drag region remains.
requirePattern(files.widget, /dragHandle\.addEventListener\('pointerdown'/, 'inicio del arrastre manual del widget');
requirePattern(files.widget, /dragHandle\.addEventListener\('pointermove'/, 'seguimiento del arrastre manual');
requirePattern(files.widget, /dragHandle\.addEventListener\('pointerup'/, 'finalización del arrastre al soltar el ratón');
requirePattern(files.preload, /sendWidgetDrag:/, 'puente IPC para el arrastre del widget');
requirePattern(files.main, /ipcMain\.on\('desktop-widget-drag'/, 'controlador IPC del arrastre manual');
if (/\.top\{[^}]*-webkit-app-region\s*:\s*drag/i.test(files.widget)) errors.push('La cabecera no debe utilizar el arrastre nativo de Chromium.');
requirePattern(files.widget, /\.window-tools\{[^}]*app-region:no-drag;[^}]*-webkit-app-region:no-drag/s, 'botones de la barra excluidos del arrastre');

// Regression contracts for 1.9.4: remove the ugly source label, preserve the
// fixed player-card footprint at horizontal edges, and restore geometry after a drag-undock.
if (/LOCAL AUDIO|trackPosition/i.test(files.widget)) errors.push('El rótulo LOCAL AUDIO y sus referencias deben estar eliminados del widget.');
requirePattern(files.widget, /\.widget-shell\.edge-horizontal\.has-queue\s+\.widget\{[^}]*width:min\(var\(--widget-card-width,376px\),100%\)/, 'la tarjeta conserva el ancho guardado cuando la lista ocupa la pantalla');
requirePattern(files.widget, /\.widget-shell\.has-queue\s+\.queue-panel\{flex:1 1 auto;min-height:0;\}/, 'la lista usa el espacio libre en el widget acoplado');
requirePattern(files.widget, /container-type:size/, 'el tamaño del contenido depende del tamaño real de la tarjeta, no del monitor');
requirePattern(files.widget, /class="volume-rail" id="volumeRail"/, 'control vertical de volumen');
requirePattern(files.widget, /volumeRail'\)\.addEventListener\('wheel'/, 'rueda del ratón para volumen');
requirePattern(files.main, /applyWidgetGeometry\(\{ previousPrefs, preserveCurrentPosition: true, position: \{ x: floating\.x, y: floating\.y \}, workAreaPoint: cursor \}\)/, 'el arrastre fuera del borde recupera dimensiones flotantes usando el monitor del cursor');
requirePattern(files.main, /if \(desktopPrefs\.widgetPlaylistOpen\) \{[\s\S]{0,850}width = area\.width;[\s\S]{0,100}height = area\.height;/, 'el contenedor horizontal ocupa el monitor y la tarjeta conserva tamaño propio');

if (errors.length) {
  console.error(errors.map((e, i) => `${i + 1}. ${e}`).join('\n'));
  process.exit(1);
}
console.log('Contrato de los widgets verificado: canales IPC, IDs, renderers Clásico/Premium, estado inicial, arrastre manual y volumen vertical.');
