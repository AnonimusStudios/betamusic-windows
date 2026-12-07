'use strict';
// Harness de comportamiento: ejecuta el app.js REAL dentro de un entorno vm con un DOM simulado
// (Proxy permisivo) y expone, solo para pruebas, los internos del IIFE mediante un gancho añadido
// en memoria (el archivo en disco no se modifica).
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const classesOf = el => String(el?.className || '').split(/\s+/).filter(Boolean);
function findByClass(root, sel) {
  const m = /^\.([\w-]+)$/.exec(String(sel));
  if (!m) return null;
  for (const child of root.children || []) { if (classesOf(child).includes(m[1])) return child; const deep = findByClass(child, sel); if (deep) return deep; }
  return null;
}
function attach(parent, child, first) {
  if (!child || child.nodeType === 11 || child.tagName === 'FRAGMENT') { for (const c of [...(child?.children || [])]) attach(parent, c, false); return child; }
  detach(child);
  child.parentNode = parent; first ? parent.children.unshift(child) : parent.children.push(child);
  if (child.__registry) for (const cls of classesOf(child)) { child.__registry.set('.' + cls, child); child.__registry.__removed?.delete(cls); }
  return child;
}
function detach(child) {
  const parent = child?.parentNode;
  if (parent) { parent.children = parent.children.filter(c => c !== child); child.parentNode = null; }
  if (child?.__registry) for (const cls of classesOf(child)) { if (child.__registry.get('.' + cls) === child) child.__registry.delete('.' + cls); (child.__registry.__removed ||= new Set()).add(cls); }
}
function makeElement(tag = 'div', registry) {
  const listeners = {};
  const dataset = {};
  const attrs = {};
  const classes = new Set();
  const target = {
    tagName: String(tag).toUpperCase(), dataset, style: new Proxy({}, { get: (o, k) => (k === 'setProperty' ? (n, v) => { o[n] = v; } : k === 'removeProperty' ? n => { delete o[n]; } : o[k] ?? ''), set: (o, k, v) => { o[k] = v; return true; } }),
    children: [], childNodes: [], value: '0', checked: false, hidden: false, textContent: '', innerHTML: '', paused: true, currentTime: 0, duration: NaN, volume: 1, src: '', preload: 'auto', id: '',
    classList: { add: (...c) => c.forEach(x => classes.add(x)), remove: (...c) => c.forEach(x => classes.delete(x)), toggle: (c, f) => { const on = f === undefined ? !classes.has(c) : Boolean(f); on ? classes.add(c) : classes.delete(c); return on; }, contains: c => classes.has(c), [Symbol.iterator]: () => classes[Symbol.iterator]() },
    setAttribute: (k, v) => { attrs[k] = String(v); if (k === 'src') target.src = String(v); }, getAttribute: k => (k in attrs ? attrs[k] : (k === 'src' && target.src ? target.src : null)), removeAttribute: k => { delete attrs[k]; if (k === 'src') target.src = ''; }, hasAttribute: k => k in attrs,
    addEventListener: (t, fn) => { (listeners[t] ||= []).push(fn); }, removeEventListener: (t, fn) => { listeners[t] = (listeners[t] || []).filter(f => f !== fn); },
    dispatchEvent: ev => { (listeners[ev.type] || []).forEach(fn => fn(ev)); return true; },
    __listeners: listeners, __registry: registry, className: '', parentNode: null,
    // Árbol mínimo y fiel: los hijos añadidos se pueden buscar por clase y retirar con remove().
    appendChild: c => attach(target, c, false), append(c) { if (c) attach(target, c, false); }, prepend(c) { if (c) attach(target, c, true); }, insertBefore: c => attach(target, c, true), removeChild: c => { detach(c); return c; }, remove() { detach(target); }, replaceChildren() { target.children.length = 0; }, contains: () => false,
    querySelector: sel => findByClass(target, sel) ?? (String(sel).startsWith('.') ? null : makeElement('div', registry)), querySelectorAll: () => [], closest: () => null, matches: () => false,
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 100, bottom: 40, width: 100, height: 40, x: 0, y: 0 }),
    focus() {}, blur() {}, click() {}, scrollIntoView() {}, setPointerCapture() {}, releasePointerCapture() {}, hasPointerCapture: () => false, animate: () => ({ cancel() {}, finish() {}, onfinish: null }),
    getContext: () => new Proxy(function () {}, { get: () => () => new Proxy({}, { get: () => () => {} }), apply: () => undefined }),
    offsetWidth: 100, offsetHeight: 40, clientWidth: 400, clientHeight: 300, scrollTop: 0, scrollHeight: 300, scrollWidth: 400,
  };
  target.pause = function () { target.paused = true; };
  target.load = function () { if (target.src) { target.duration = target.__duration ?? 200; } };
  target.play = function () { target.paused = false; return Promise.resolve(); };
  return target;
}


function makeNode() {
  const param = () => ({ value: 1, setValueAtTime() {}, cancelScheduledValues() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = new Proxy({ gain: param(), frequency: param(), Q: param(), detune: param(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), pan: param(), fftSize: 2048, frequencyBinCount: 1024, connect: n => n, disconnect() {}, getByteFrequencyData() {}, getByteTimeDomainData() {}, getFloatFrequencyData() {}, getFloatTimeDomainData() {} }, { get: (o, k) => (k in o ? o[k] : (typeof k === 'string' ? param() : undefined)), set: (o, k, v) => { o[k] = v; return true; } });
  return node;
}
class FakeAudioContext {
  constructor() { this.state = 'running'; this.currentTime = 0; this.sampleRate = 48000; this.destination = makeNode(); }
  resume() { this.state = 'running'; return Promise.resolve(); } suspend() { return Promise.resolve(); } close() { return Promise.resolve(); }
  createMediaElementSource() { return makeNode(); } createGain() { return makeNode(); } createBiquadFilter() { return makeNode(); } createAnalyser() { return makeNode(); }
  createDynamicsCompressor() { return makeNode(); } createChannelSplitter() { return makeNode(); } createChannelMerger() { return makeNode(); } createStereoPanner() { return makeNode(); } createDelay() { return makeNode(); } createWaveShaper() { return makeNode(); } createBuffer() { return {}; } createBufferSource() { return makeNode(); } createConvolver() { return makeNode(); }
}

function createEnvironment(options = {}) {
  const registry = new Map();
  const get = sel => { if (registry.has(sel)) return registry.get(sel); if (/^\.[\w-]+$/.test(sel) && registry.__removed?.has(sel.slice(1))) return null; registry.set(sel, makeElement('div', registry)); return registry.get(sel); };
  const createdAudios = [];
  class FakeAudio { constructor() { const el = makeElement('audio', registry); el.__isAudio = true; createdAudios.push(el); return el; } }
  const docListeners = {}; const absent = new Set();
  const bodyEl = makeElement('body'); const htmlEl = makeElement('html');
  const documentStub = {
    body: bodyEl, documentElement: htmlEl, hidden: false, visibilityState: 'visible', readyState: 'complete', fonts: { ready: Promise.resolve() },
    querySelector: sel => (absent.has(sel) ? null : get(sel)), querySelectorAll: () => [], getElementById: id => get('#' + id), createElement: tag => makeElement(tag, registry), createTextNode: t => ({ textContent: t }),
    addEventListener(type, fn, capture) { (docListeners[type] ||= []).push(fn); }, removeEventListener() {}, dispatchEvent() { return true; }, hasFocus: () => true, createDocumentFragment: () => { const f = makeElement('fragment', registry); f.nodeType = 11; return f; },
  };
  const idbStub = { open() { const req = { result: null, error: null }; setTimeout(() => req.onerror && req.onerror({ target: req }), 0); return req; } };
  const store = new Map();
  const win = {
    document: documentStub, localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    addEventListener() {}, removeEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }),
    innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1, indexedDB: idbStub, requestAnimationFrame: cb => setTimeout(() => cb(Date.now()), 16), cancelAnimationFrame: id => clearTimeout(id),
    requestIdleCallback: cb => setTimeout(() => cb({ timeRemaining: () => 10 }), 1), cancelIdleCallback: id => clearTimeout(id), getComputedStyle: () => new Proxy({}, { get: (o, k) => (k === 'getPropertyValue' ? () => '' : '') }),
    AudioContext: options.audioContext === false ? undefined : FakeAudioContext, webkitAudioContext: undefined, Notification: undefined, navigator: { mediaSession: undefined, userAgent: 'node', hardwareConcurrency: 4, deviceMemory: 8, clipboard: {} },
    location: { href: 'file:///index.html', hash: '', search: '' }, history: { replaceState() {}, pushState() {} }, performance: { now: () => Date.now() },
    ResizeObserver: class { observe() {} unobserve() {} disconnect() {} }, IntersectionObserver: class { observe() {} unobserve() {} disconnect() {} }, MutationObserver: class { observe() {} disconnect() {} },
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } }, Event: class { constructor(type) { this.type = type; } }, Audio: FakeAudio, Image: class { set src(v) { this._s = v; setTimeout(() => this.onload && this.onload(), 0); } get src() { return this._s; } },
    URL: { createObjectURL: () => 'blob:fake-' + Math.random().toString(36).slice(2), revokeObjectURL() {} }, Blob, console, setTimeout, clearTimeout, setInterval, clearInterval, Promise, Date, Math, JSON, Map, Set, WeakMap, WeakSet, Array, Object, String, Number, Boolean, RegExp, Error, Symbol, Intl, TextDecoder, TextEncoder, Uint8Array, Float32Array, ArrayBuffer, DataView, Int16Array, Uint32Array, Uint16Array, Float64Array, Int32Array,
    crypto: { randomUUID: () => require('crypto').randomUUID(), getRandomValues: a => require('crypto').randomFillSync(a) },
    betaDesktop: undefined, auroOnline: undefined, auroAuth: undefined, isFinite, parseFloat, parseInt, isNaN, encodeURIComponent, decodeURIComponent, Notification_: undefined,
  };
  win.window = win; win.self = win; win.globalThis = win;
  const sandbox = vm.createContext(new Proxy(win, { get: (o, k) => (k in o ? o[k] : (typeof k === 'string' && /^[A-Z]/.test(k) && globalThis[k] ? globalThis[k] : undefined)), has: () => true, set: (o, k, v) => { o[k] = v; return true; } }));
  return { sandbox, win, createdAudios, get, documentStub, docListeners, absent, fireDocument: (type, ev) => (docListeners[type] || []).forEach(fn => fn({ type, preventDefault() {}, stopPropagation() {}, ...ev })) };
}

function loadApp(options = {}) {
  const file = process.env.BETA_APP_PATH || path.join(__dirname, '..', '..', 'app.js');
  let source = fs.readFileSync(file, 'utf8');
  const marker = source.lastIndexOf('})();');
  if (marker < 0) throw new Error('No se encontró el cierre del IIFE de app.js');
  const hook = `\n;globalThis.__beta = { state, els, songById, songByIdMap, playSongNext, moveQueueSongAfterCurrent, consumePlayNextId, getNextQueueId, preloadNextTrack, findPreloadedDeck, playNext, playPrevious, handleEnded, crossfadeTo, setCurrentTrack, reorderQueueItem, toggleShuffle, cycleRepeat, clearQueue, onTimeUpdate, getSecondary: () => secondaryAudio, createSecondaryDeck, getTransitionTimer: () => transitionTimer, getPendingPreload: () => pendingPreloadId, enterImmersive, exitImmersive, syncImmersiveTrack, syncImmersiveAvailability, applyImmersivePalette, bindImmersiveMode, toggleImmersiveLyrics, toggleImmersivePlaylist, renderImmersivePlaylist, toggleImmersiveLibrary, renderImmersiveLibrary, handleConfiguredKeyboardShortcut, normalizeKeyboardShortcuts, openLyrics, updateLyricsHighlight, getImmersiveLibrary: () => immersiveLibraryOpen, getImmersive: () => immersiveActive, getImmersiveLyrics: () => immersiveLyricsOpen, getImmersivePlaylist: () => immersivePlaylistOpen, applyInterfaceMode, togglePlay, normalizePremiumSettings, applyPremiumSettings, syncCoverAura, applyCoverAuraPalette, applySamsungBarPalette, initializeSamsungBar, updateSeekFill, applyPremiumCoverTint, ensureAudioGraph, getAudioBlob, setDb: v => { db = v; }, rebuildSongMap: () => { songByIdMap = new Map(state.library.map(song => [String(song.id), song])); }, setPlaybackTimers: () => {}, setHooks: h => { Object.assign(__hooks, h); } };\n`;
  source = source.slice(0, marker) + hook + source.slice(marker);
  const env = createEnvironment(options);
  vm.runInContext('var __hooks = {};', env.sandbox);
  vm.runInContext(source, env.sandbox, { filename: 'app.js' });
  return { env, beta: env.sandbox.__beta };
}

module.exports = { loadApp, createEnvironment, makeElement };
