const fs = require('fs');
const vm = require('vm');
let topHandle;

class FakeClassList {
  constructor() { this.items = new Set(); }
  toggle(name, force) { if (force === undefined) force = !this.items.has(name); if (force) this.items.add(name); else this.items.delete(name); return force; }
  add(name) { this.items.add(name); }
  remove(name) { this.items.delete(name); }
  contains(name) { return this.items.has(name); }
}
class FakeElement {
  constructor(id = '') {
    this.id = id; this.dataset = {}; this.classList = new FakeClassList(); this.style = { setProperty() {} };
    this.listeners = new Map(); this.attributes = new Map(); this.textContent = ''; this.innerHTML = ''; this.value = '0';
    this.title = ''; this.complete = false; this.naturalWidth = 0; this.naturalHeight = 0; this.src = '';
  }
  addEventListener(type, callback) { if (!this.listeners.has(type)) this.listeners.set(type, []); this.listeners.get(type).push(callback); }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  removeAttribute(name) { this.attributes.delete(name); if (name === 'src') this.src = ''; }
  querySelectorAll() { return []; }
  querySelector(selector) { return selector === '.top' ? topHandle : null; }
  setPointerCapture() {}
  releasePointerCapture() {}
  hasPointerCapture() { return false; }
  dispatch(type, event = {}) { for (const callback of this.listeners.get(type) || []) callback({ target: this, ...event }); }
}
async function runSmoke(widgetFile) {
  topHandle = null;
  const html = fs.readFileSync(widgetFile, 'utf8');
  const script = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)][0]?.[1];
  if (!script) throw new Error(`No se encontró el script principal de ${widgetFile}`);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  topHandle = new FakeElement('topHandle');
  const elements = new Map(ids.map(id => [id, new FakeElement(id)]));
  const calls = [];
  let playerStateHandler = null;
  let prefsHandler = null;
  const prefs = { widgetExpanded: false, widgetPlaylistOpen: false, widgetPinned: false, widgetDocked: false, widgetColorMode: 'cover', widgetAccentColor: '#a99aff', widgetOpacity: 94, widgetCornerRadius: 22, widgetShowAlbum: true, widgetShowVolume: true, widgetShowCover: true, widgetShowProgress: true, widgetGlow: true, widgetQueueMatchColor: true, widgetBounds: null };
  const state = { title: 'Canción de prueba', artist: 'Artista de prueba', album: 'Álbum de prueba', cover: '', playing: true, currentTime: 31, duration: 185, volume: 0.64, queue: [], queueCount: 0, queueOffset: 0, currentId: 'test-1', online: false };
  const desktop = {
    getPreferences: async () => ({ ...prefs }),
    setPreferences: async patch => { Object.assign(prefs, patch); if (prefsHandler) prefsHandler({ ...prefs }); return { ...prefs }; },
    getPlayerState: async () => ({ ...state }),
    sendWidgetCommand: command => { calls.push(command); return Promise.resolve({ ok: true }); },
    sendWidgetDrag: (phase, point) => { calls.push({ action: 'drag', phase, point }); },
    showMain: () => { calls.push({ action: 'showMain' }); return Promise.resolve(true); },
    onWidgetCommand: () => {},
    onPlayerState: callback => { playerStateHandler = callback; },
    onPreferencesChanged: callback => { prefsHandler = callback; },
    onEdgePosition: () => {},
  };
  const document = {
    body: new FakeElement('body'),
    documentElement: new FakeElement('documentElement'),
    getElementById: id => elements.get(id) || null,
    createElement: tag => new FakeElement(tag),
  };
  const window = { betaDesktop: desktop, addEventListener() {} };
  const sandbox = { window, document, console, Promise, Map, Math, Number, String, Boolean, Array, Object, Date, setInterval: () => 1, clearInterval() {}, URL };
  vm.runInNewContext(script, sandbox, { filename: `${widgetFile}#script-1`, timeout: 2000 });
  // Let initial getPreferences/getPlayerState promises paint the renderer state.
  await new Promise(resolve => setImmediate(resolve));
  if (elements.get('title').textContent !== state.title) throw new Error('El widget no pintó el título del estado inicial.');
  if (elements.get('artist').textContent !== state.artist) throw new Error('El widget no pintó el artista del estado inicial.');
  if (elements.get('album').textContent !== state.album) throw new Error('El widget no pintó el álbum del estado inicial.');
  if (!String(elements.get('play').innerHTML).includes('M8 5v14')) throw new Error('El botón de reproducción no reflejó el estado activo.');
  elements.get('play').dispatch('click');
  elements.get('prev').dispatch('click');
  elements.get('next').dispatch('click');
  if (!calls.some(c => c.action === 'play') || !calls.some(c => c.action === 'previous') || !calls.some(c => c.action === 'next')) {
    throw new Error('Uno o más botones de transporte no emitieron su comando.');
  }
  const pointerTarget = { closest: () => null };
  topHandle.dispatch('pointerdown', { button: 0, pointerId: 1, screenX: 42, screenY: 18, target: pointerTarget, preventDefault() {} });
  topHandle.dispatch('pointermove', { pointerId: 1, screenX: 57, screenY: 24, target: pointerTarget });
  topHandle.dispatch('pointerup', { pointerId: 1, screenX: 60, screenY: 27, target: pointerTarget });
  if (!calls.some(c => c.action === 'drag' && c.phase === 'start') || !calls.some(c => c.action === 'drag' && c.phase === 'move' && c.point?.screenX === 57 && c.point?.screenY === 24) || !calls.some(c => c.action === 'drag' && c.phase === 'end' && c.point?.screenX === 60 && c.point?.screenY === 27)) {
    throw new Error('La cabecera no emitió la secuencia completa de arrastre manual con coordenadas exactas.');
  }
  elements.get('volumeRail').dispatch('wheel', { deltaY: -100, preventDefault() {}, stopPropagation() {} });
  if (!calls.some(c => c.action === 'volume' && Math.abs(c.value - 0.69) < 0.001)) {
    throw new Error('La rueda del ratón no aumentó el volumen 5 puntos porcentuales.');
  }
  if (typeof playerStateHandler !== 'function') throw new Error('No se registró el listener de estado de reproducción.');
  playerStateHandler({ title: 'Segunda canción', artist: 'Segundo artista', playing: false, currentTime: 0, duration: 210, volume: 0.4, cover: '' });
  if (elements.get('title').textContent !== 'Segunda canción' || elements.get('artist').textContent !== 'Segundo artista') {
    throw new Error('El widget no se actualizó tras recibir un cambio de canción.');
  }
  console.log(`Prueba de humo superada para ${widgetFile}: metadatos, actualización de estado, transporte, arrastre manual y volumen.`);
}
async function main() {
  for (const widgetFile of ['widget.html', 'premium-widget.html']) await runSmoke(widgetFile);
}
main().catch(error => { console.error(error.stack || error.message || error); process.exitCode = 1; });
