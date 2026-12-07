const fs = require('fs');
const vm = require('vm');

const source = fs.readFileSync('main.js', 'utf8');
const start = source.indexOf('function applyWidgetGeometry(options = {}) {');
const end = source.indexOf('\nfunction createWidgetWindow() {', start);
if (start < 0 || end < 0) throw new Error('No se encontró applyWidgetGeometry() para las pruebas de geometría.');
const functionSource = source.slice(start, end);
const area = { x: 0, y: 0, width: 1920, height: 1040 };

function applyCase({ prefs, bounds, previous = null, options = {}, eqState = {} }) {
  const state = {
    desktopPrefs: structuredClone(prefs),
    widgetAutoDockTimer: null,
    widgetAutoDockSuppressedUntil: 0,
    widgetEqPanelOpen: Boolean(eqState.widgetEqPanelOpen),
    widgetEqPanelSide: eqState.widgetEqPanelSide || 'right',
    widgetEqGeometryExpanded: Boolean(eqState.widgetEqGeometryExpanded),
    widgetEqActiveExtraWidth: Number(eqState.widgetEqActiveExtraWidth) || 0,
    WIDGET_EQ_PANEL_WIDTH: 280,
    WIDGET_EQ_PANEL_GAP: 10,
    WIDGET_EQ_EXTRA_WIDTH: 290,
    saveDesktopPrefs() {},
    clearTimeout,
    Date,
    Math,
    Number,
  };
  state.widgetWindow = {
    bounds: { ...bounds },
    getBounds() { return { ...this.bounds }; },
    setBounds(next) { this.bounds = { ...next }; },
    setOpacity() {},
    setAlwaysOnTop() {},
    setMinimumSize(w, h) { this.minimum = { width: w, height: h }; },
    setMaximumSize(w, h) { this.maximum = { width: w, height: h }; },
    isDestroyed() { return false; },
  };
  state.getWorkAreaForBounds = () => ({ workArea: { ...area } });
  const run = vm.runInNewContext(`${functionSource}; applyWidgetGeometry`, state, { timeout: 1000 });
  run({ ...(previous ? { previousPrefs: previous } : {}), ...options });
  return { bounds: state.widgetWindow.bounds, prefs: state.desktopPrefs, maximum: state.widgetWindow.maximum, eqExpanded: state.widgetEqGeometryExpanded, eqExtra: state.widgetEqActiveExtraWidth };
}

const basePrefs = {
  widgetExpanded: false,
  widgetBounds: { x: 700, y: 200, width: 390, height: 258 },
  widgetDocked: true,
  widgetDockSide: 'top',
  widgetPlaylistOpen: true,
  widgetOpacity: 94,
  widgetAlwaysOnTop: true,
};

let result = applyCase({
  prefs: basePrefs,
  bounds: { x: 0, y: 0, width: 1920, height: 1040 },
});
if (result.bounds.width !== area.width || result.bounds.height !== area.height) {
  throw new Error(`El contenedor acoplado arriba no llena el área de trabajo: ${JSON.stringify(result.bounds)}`);
}
if (result.maximum.width < area.width || result.maximum.height < area.height) {
  throw new Error('Las restricciones máximas impedirían que el contenedor ocupe el área de trabajo.');
}

result = applyCase({
  prefs: { ...basePrefs, widgetDocked: true, widgetDockSide: 'top', widgetPlaylistOpen: false },
  bounds: { x: 0, y: 0, width: 390, height: 258 },
});
if (result.bounds.width !== 390 || result.bounds.height !== 258 || result.bounds.x !== 765 || result.bounds.y !== 0) {
  throw new Error(`El widget sin cola no conservó su tamaño al acoplarse arriba: ${JSON.stringify(result.bounds)}`);
}

result = applyCase({
  prefs: { ...basePrefs, widgetDocked: false, widgetDockSide: 'top', widgetPlaylistOpen: true },
  bounds: { x: 0, y: 120, width: 1920, height: 1040 },
  previous: { ...basePrefs, widgetDocked: true },
  options: { preserveCurrentPosition: true, position: { x: 765, y: 120 } },
});
if (result.bounds.width !== 390 || result.bounds.height !== 558 || result.bounds.x !== 765 || result.bounds.y !== 120) {
  throw new Error(`El desacoplamiento físico no restauró el tamaño flotante y la posición: ${JSON.stringify(result.bounds)}`);
}
if (result.maximum.width !== 620 || result.maximum.height !== 2400) {
  throw new Error('Las restricciones de tamaño normales no se restauraron después de desacoplar.');
}

result = applyCase({
  prefs: { ...basePrefs, widgetDocked: false, widgetDockSide: 'right', widgetPlaylistOpen: true, widgetBounds: { x: 765, y: 120, width: 390, height: 258 } },
  bounds: { x: 0, y: 0, width: 1920, height: 1040 },
  previous: { ...basePrefs, widgetDocked: true, widgetDockSide: 'top', widgetPlaylistOpen: true },
});
if (result.bounds.x !== 765 || result.bounds.y !== 120 || result.bounds.width !== 390 || result.bounds.height !== 558) {
  throw new Error(`El desacoplamiento desde preferencias debe restaurar la posición flotante guardada: ${JSON.stringify(result.bounds)}`);
}
result = applyCase({
  prefs: { ...basePrefs, widgetDocked: true, widgetDockSide: 'left', widgetPlaylistOpen: true },
  bounds: { x: 0, y: 0, width: 390, height: 1040 },
});
if (result.bounds.width !== 390 || result.bounds.height !== area.height || result.bounds.x !== 0 || result.bounds.y !== 0) {
  throw new Error(`El acoplamiento lateral no preservó el ancho de la tarjeta y la lista vertical: ${JSON.stringify(result.bounds)}`);
}


result = applyCase({
  prefs: { ...basePrefs, widgetDocked: false, widgetPlaylistOpen: false, widgetBounds: { x: 700, y: 200, width: 390, height: 258 } },
  bounds: { x: 700, y: 200, width: 390, height: 258 },
  eqState: { widgetEqPanelOpen: true, widgetEqPanelSide: 'right' },
});
if (result.bounds.width !== 680 || result.bounds.x !== 700 || !result.eqExpanded || result.prefs.widgetBounds.width !== 390) {
  throw new Error(`El EQ lateral derecho debe ampliar el host sin cambiar el tamaño guardado del reproductor: ${JSON.stringify(result)}`);
}
result = applyCase({
  prefs: { ...basePrefs, widgetDocked: false, widgetPlaylistOpen: false, widgetBounds: { x: 700, y: 200, width: 390, height: 258 } },
  bounds: { x: 700, y: 200, width: 390, height: 258 },
  eqState: { widgetEqPanelOpen: true, widgetEqPanelSide: 'left' },
});
if (result.bounds.width !== 680 || result.bounds.x !== 410 || !result.eqExpanded || result.prefs.widgetBounds.x !== 700 || result.prefs.widgetBounds.width !== 390) {
  throw new Error(`El EQ lateral izquierdo debe reservar espacio sin sobrescribir las dimensiones guardadas: ${JSON.stringify(result)}`);
}
result = applyCase({
  prefs: { ...basePrefs, widgetDocked: false, widgetPlaylistOpen: false, widgetBounds: { x: 700, y: 200, width: 390, height: 258 } },
  bounds: { x: 410, y: 200, width: 680, height: 258 },
  eqState: { widgetEqPanelOpen: false, widgetEqPanelSide: 'left', widgetEqGeometryExpanded: true, widgetEqActiveExtraWidth: 290 },
});
if (result.bounds.width !== 390 || result.bounds.x !== 700 || result.eqExpanded) {
  throw new Error(`Cerrar el EQ a la izquierda debe regresar a la coordenada lógica sin deriva: ${JSON.stringify(result)}`);
}
result = applyCase({
  prefs: { ...basePrefs, widgetDocked: false, widgetPlaylistOpen: true, widgetBounds: { x: 700, y: 200, width: 390, height: 258 } },
  bounds: { x: 700, y: 200, width: 680, height: 258 },
  previous: { ...basePrefs, widgetDocked: false, widgetPlaylistOpen: false },
  eqState: { widgetEqPanelOpen: true, widgetEqPanelSide: 'right', widgetEqGeometryExpanded: true, widgetEqActiveExtraWidth: 290 },
});
if (result.prefs.widgetBounds.width !== 390 || result.bounds.width !== 680 || result.bounds.height !== 558) {
  throw new Error(`Mostrar la cola con el EQ abierto no debe guardar los 290 px extra del panel: ${JSON.stringify(result)}`);
}

console.log('Pruebas de geometría superadas: tarjeta compacta en bordes horizontales, cola expandida y recuperación al desacoplar.');
