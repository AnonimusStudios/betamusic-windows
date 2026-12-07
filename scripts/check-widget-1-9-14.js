const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const widget = read('widget.html');
const index = read('index.html');
const app = read('app.js');
const main = read('main.js');
const css = read('styles.css');
const pkg = JSON.parse(read('package.json'));
const failures = [];
const must = (condition, message) => { if (!condition) failures.push(message); };

must(pkg.version === '2.0.0-beta.1.5', 'La versión del paquete debe ser 1.9.89.');
for (const id of ['queueSearch', 'queueSearchClear', 'shuffle', 'repeat', 'widgetExperimentalBadge']) {
  must(widget.includes(`id="${id}"`), `Falta elemento del widget: ${id}.`);
}
must(!widget.includes('id="queueNote"'), 'El pie antiguo de la cola debe estar reemplazado por búsqueda.');
must(widget.includes('data-queue-action="play-after-current"'), 'Falta la acción reproducir después de la pista actual.');
must(widget.includes('data-queue-action="rating"'), 'Falta la acción para puntuar canciones.');
must(widget.includes('data-queue-action="metadata"'), 'Falta la acción para editar metadatos.');
must(widget.includes('data-queue-more='), 'Faltan los menús contextuales de tres puntos.');
must(widget.includes("action:'reorder-queue-item'"), 'El widget no envía operaciones de reordenamiento.');
must(widget.includes('queue-opening') && widget.includes('queue-closing'), 'Faltan animaciones de abrir/cerrar la cola.');
must(widget.includes('normalizeQueueText') && widget.includes('getVisibleQueueEntries'), 'Falta la búsqueda filtrada en la cola virtualizada.');
must(widget.includes('pendingQueueFocusId'), 'El widget debe mantener visible la pista después de reordenarla.');
must(widget.includes("prefs.widgetControlMode==='advanced'"), 'El modo avanzado de transporte no está conectado a preferencias.');
must(widget.includes('prefs.widgetExperimental3D'), 'La apariencia experimental 3D no está conectada a preferencias.');
must(widget.includes('menu-up'), 'El menú contextual debe poder abrir hacia arriba cerca del borde inferior.');
must(widget.includes("String(left.album||'')!==String(right.album||'')"), 'Los cambios de álbum deben invalidar la lista virtualizada.');
must(main.includes("widgetControlMode: 'simple', widgetPremiumTheme: 'light', widgetPremiumDarkBackgroundMode: 'cover', widgetCoverTint: true, widgetExperimental3D: false"), 'Faltan valores predeterminados seguros del widget.');
must(main.includes("out.widgetControlMode = out.widgetControlMode === 'advanced' ? 'advanced' : 'simple'"), 'El modo de controles no se está saneando.');
must(main.includes("['play-after-current', 'rating', 'metadata', 'actions'].includes(command.operation)"), 'La capa IPC no valida las acciones de cada canción.');
must(main.includes("...(Object.prototype.hasOwnProperty.call(input, 'shuffle')"), 'Los estados parciales no deben restablecer aleatorio/repetición.');
must(app.includes('function reorderQueueItem(sourceId, targetId, position = \'before\')'), 'Falta la función de reordenamiento estable.');
must(app.includes("state.queueIndex = state.currentId ? state.queueIds.findIndex(id => String(id) === String(state.currentId)) : -1"), 'El índice actual no se recalcula a partir del ID estable.');
must(app.includes("case 'queue-song-action'"), 'El reproductor principal no maneja las acciones de canciones del widget.');
must(css.includes('#queueList .queue-item.drop-before') && css.includes('#queueList .queue-item.drop-after'), 'Faltan indicadores visuales del destino de arrastre.');

// Regression checks for the 1.9.15 EQ layout handshake, animated search, crisp 3D and cover-reactive WinUI cards.
must(widget.includes('.widget-shell.eq-open.has-queue:not(.edge-horizontal) .widget-eq-panel{grid-row:1;'), 'El EQ no debe crecer verticalmente junto a la lista de reproducción.');
must(widget.includes('.widget-shell.eq-open.eq-side-left:not(.has-queue) .widget{grid-column:2;}'), 'El reproductor debe cambiar de columna cuando el EQ se abre por la izquierda.');
must(widget.includes('.widget-shell.eq-open.eq-side-left{grid-template-columns:minmax(0,var(--widget-eq-panel-width,280px))'), 'El EQ izquierdo debe reservar su propia columna.');
must(!widget.includes('phase===\'pre-resize\'') && !widget.includes('widget-eq-panel-ready') && widget.includes('phase===\'show\'') && widget.includes('phase===\'closed\''), 'El renderizador no debe iniciar el grid antes de que el proceso principal cambie la geometría.');
must(widget.includes('widget-shell.eq-layout-pending .widget-eq-panel{visibility:hidden!important;'), 'El EQ debe permanecer oculto mientras se estabiliza la geometría.');
must(widget.includes('widgetSearchAnimationEnabled') && widget.includes('queue-search-animations-disabled') && widget.includes('display:none!important;visibility:hidden!important;opacity:0!important;animation:none!important'), 'Desactivar la animación del buscador debe quitar el contorno en vez de congelarlo.');
must(widget.includes('.widget.experimental-3d .track-grid,') && widget.includes('transform:none !important;transform-style:flat !important;filter:none !important') && widget.includes('0 11px 0 rgba(var(--accent-rgb),.22)'), 'El modo 3D debe conservar profundidad sin desenfocar ni transformar el contenido real.');
must(widget.includes('#shuffle.active') && widget.includes('rgba(var(--accent-rgb),.94)'), 'El botón aleatorio necesita un relleno dinámico visible cuando está activo.');
must(main.includes("if (['rating', 'metadata', 'actions'].includes(operation))") && main.includes('revealMainWindow(true);'), 'Las tarjetas de puntuar y metadatos deben mostrarse aunque el reproductor estuviera oculto.');
must(app.includes("backgroundMode: ['win','cover'].includes(v.backgroundMode)") && app.includes('winui-cover-background'), 'ẞetaWinUI debe conservar su modo de fondo dinámico por portada.');
must(widget.includes('widget-eq-panel-width') && widget.includes('grid-column:1;transform:translateX(-13px)'), 'La bandeja EQ lateral conserva su ancho y animación lateral.');

must(index.includes('id="widgetSearchAnimationToggle"') && app.includes("widgetSearchAnimationToggle: 'widgetSearchAnimationEnabled'"), 'El ajuste de animación del buscador debe estar visible y conectado a preferencias.');
must(main.includes('widgetSearchAnimationEnabled: true') && main.includes("'widgetSearchAnimationEnabled'"), 'La preferencia de animación debe persistirse desde el proceso principal.');
must(main.includes("desktopPrefs.widgetDockSide === 'right' ? 'left'"), 'En el borde derecho, el ecualizador debe colocarse hacia el interior de la pantalla.');
must(index.includes('<option value="cover">Dinámico según la portada</option>') && css.includes('body.interface-winui.winui-cover-background'), 'La configuración de ẞetaWinUI debe exponer el fondo dinámico y aplicarlo visualmente.');
must(css.includes('body.interface-winui .glass') && css.includes('border-radius: 17px !important'), 'ẞetaWinUI debe mantener las esquinas redondeadas del refinamiento visual.');

// Exercise the actual reordering function body against a long stable-ID queue.
const start = app.indexOf('  function reorderQueueItem(sourceId, targetId, position = \'before\') {');
const end = app.indexOf('  function moveQueueSongAfterCurrent(id) {', start);
must(start >= 0 && end > start, 'No se pudo aislar la función de reordenamiento para su prueba.');
if (start >= 0 && end > start) {
  const source = app.slice(start, end);
  const queueIds = Array.from({ length: 25050 }, (_, i) => `song-${i + 1}`);
  const originalSet = new Set(queueIds);
  const state = { queueIds: queueIds.slice(), currentId: 'song-501', queueIndex: 500, bpmFlowApplied: false };
  let persisted = 0, rendered = 0, published = 0, preloaded = 0;
  const context = {
    state,
    persistState: () => { persisted++; },
    renderQueue: () => { rendered++; },
    publishDesktopPlayerState: () => { published++; },
    preloadNextTrack: () => { preloaded++; },
    requestAnimationFrame: callback => { callback(); return 1; },
    virtualQueueRowHeight: 56,
    els: { queueList: { clientHeight: 360, scrollTop: 0 } },
    handleVirtualQueueScroll: () => {},
    String, Math, Number
  };
  vm.runInNewContext(`${source};globalThis.runReorder=reorderQueueItem;`, context);
  const success = context.runReorder('song-820', 'song-200', 'before');
  must(success === true, 'La operación de reordenamiento debe completarse.');
  must(state.queueIds.length === 25050, 'El reordenamiento no debe alterar la cantidad de pistas.');
  must(new Set(state.queueIds).size === originalSet.size, 'El reordenamiento no debe duplicar ni perder IDs.');
  must(state.queueIds[199] === 'song-820', 'La pista 820 debe quedar en la posición 200.');
  must(state.currentId === 'song-501', 'La pista que se reproduce debe conservar su identidad.');
  must(state.queueIds[state.queueIndex] === state.currentId, 'El índice actual debe seguir apuntando a la misma pista.');
  must(persisted > 0 && rendered > 0 && published > 0 && preloaded > 0, 'El cambio debe persistirse, renderizarse, publicarse y revisar la siguiente pista.');
}

if (failures.length) {
  console.error(failures.map((failure, index) => `${index + 1}. ${failure}`).join('\n'));
  process.exit(1);
}
console.log('ẞetaMusic 1.9.15: geometría del EQ estable, 3D nítido, animaciones y WinUI dinámico verificados.');
