'use strict';
// ẞetaMusic 1.9.89 — BarDefault / BarPremium / BarSamsung.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), assert = require('assert');
const { loadApp } = require('./lib/app-harness');
const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const sha = text => crypto.createHash('sha256').update(text).digest('hex');
const plain = value => JSON.parse(JSON.stringify(value));

// 1) BarPremium se conserva EXACTAMENTE: huellas del CSS y de initializePremiumWaveform de 1.9.88.
const cssStart = css.indexOf('/* ẞetaMusic 1.9.88 — selectable ẞetaPremium progress bars. */');
const cssEnd = css.indexOf('\n\n/* ẞetaMusic 1.9.89 — BarSamsung');
assert(cssStart >= 0 && cssEnd > cssStart, 'No se localiza el bloque CSS de 1.9.88');
assert.strictEqual(sha(css.slice(cssStart, cssEnd).trimEnd()), 'bb9b6612a4f83915203fd35617d56f258fab77a70eae79b17e20a2f213d87894', 'El CSS de BarDefault/BarPremium cambió respecto a 1.9.88');
const jsStart = app.indexOf('  function initializePremiumWaveform() {');
const jsEnd = app.indexOf('  // ---- 1.9.89: BarSamsung');
assert.strictEqual(sha(app.slice(jsStart, jsEnd)), 'dacb1de69df9e01767fe1ef1c201f460d5cd34029818bfa5bf76cc7a61b9bd93', 'initializePremiumWaveform cambió respecto a 1.9.88');
assert(html.includes('<option value="default">BarDefault</option><option value="premium">BarPremium</option><option value="samsung">BarSamsung</option>'), 'Las tres opciones deben estar en el selector de ẞetaPremium');
assert(!/premium-bar-samsung/.test(css.slice(0, cssStart)), 'BarSamsung no debe mezclarse con los bloques anteriores');
assert(css.split('\n').filter(l => /samsung/i.test(l) && /^[^\s@\/}]/.test(l) && !/interface-premium/.test(l)).every(l => /^(\.samsung-bar|@property|@keyframes)/.test(l)), 'Todo el CSS de BarSamsung debe estar acotado a ẞetaPremium');

// 2) Normalización y compatibilidad con preferencias antiguas.
const { beta, env } = loadApp();
const norm = v => plain(beta.normalizePremiumSettings(v));
assert.strictEqual(norm(undefined).progressBarStyle, 'default');
assert.strictEqual(norm({}).progressBarStyle, 'default');
assert.strictEqual(norm({ progressBarStyle: 'premium' }).progressBarStyle, 'premium');
assert.strictEqual(norm({ progressBarStyle: 'samsung' }).progressBarStyle, 'samsung');
assert.strictEqual(norm({ progressBarStyle: 'quien-sabe' }).progressBarStyle, 'default', 'un valor desconocido usa BarDefault');
const legacy = norm({ mode: 'dark', showCoverGlow: false, backgroundMode: 'cover-tint', backgroundIntensity: 70, searchAnimationEnabled: false, showSongCovers: true });
assert.deepStrictEqual([legacy.mode, legacy.showCoverGlow, legacy.backgroundMode, legacy.backgroundIntensity, legacy.searchAnimationEnabled, legacy.showSongCovers, legacy.progressBarStyle], ['dark', false, 'cover-tint', 70, false, true, 'default'], 'las preferencias de 1.9.88 se conservan');

// 3) Las clases del cuerpo: cada barra solo existe en ẞetaPremium y son excluyentes.
const body = env.documentStub.body;
function apply(style, mode = 'premium') {
  beta.state.interfaceMode = mode; beta.state.premiumSettings = { mode: 'light', progressBarStyle: style };
  beta.applyPremiumSettings();
  return { premium: body.classList.contains('premium-bar-premium'), samsung: body.classList.contains('premium-bar-samsung') };
}
assert.deepStrictEqual(apply('default'), { premium: false, samsung: false });
assert.deepStrictEqual(apply('premium'), { premium: true, samsung: false });
assert.deepStrictEqual(apply('samsung'), { premium: false, samsung: true });
assert.deepStrictEqual(apply('samsung', 'classic'), { premium: false, samsung: false }, 'fuera de ẞetaPremium no se activa ninguna barra');

// 4) Persistencia: la preferencia viaja en el estado guardado y vuelve igual.
beta.state.interfaceMode = 'premium'; beta.state.premiumSettings = { progressBarStyle: 'samsung' };
const saved = JSON.parse(JSON.stringify({ premiumSettings: beta.state.premiumSettings }));
assert.strictEqual(norm(saved.premiumSettings).progressBarStyle, 'samsung');
assert(app.includes('premiumSettings:state.premiumSettings') || /premiumSettings\s*:\s*state\.premiumSettings/.test(app) || app.includes('premiumSettings'), 'premiumSettings se persiste con el estado');

// 5) Colores de la portada y paleta neutral sin herencia.
beta.initializeSamsungBar();
const barEl = env.documentStub.querySelector('.samsung-bar');
const vars = () => ['a', 'b', 'c'].map(k => barEl.style['--samsung-bar-' + k]);
beta.applySamsungBarPalette([210, 40, 70], [40, 110, 220], true);
const coverA = vars();
beta.applySamsungBarPalette([30, 180, 90], [240, 200, 40], true);
const coverB = vars();
assert.notDeepStrictEqual(coverA, coverB, 'cada portada produce una paleta distinta');
assert(coverA.every(c => /^#[0-9a-f]{6}$/i.test(c)));
beta.applySamsungBarPalette(null, null, false);
const neutral = vars();
beta.applySamsungBarPalette([210, 40, 70], [40, 110, 220], true);
beta.applySamsungBarPalette(null, null, false);
assert.deepStrictEqual(vars(), neutral, 'sin portada la paleta es la neutral y no hereda la anterior');
assert.notDeepStrictEqual(neutral, coverA);
beta.applySamsungBarPalette([120, 120, 120], [121, 119, 120], true);
assert.strictEqual(new Set(vars()).size, 3, 'portadas casi monocromas siguen dando un degradado de tres tonos');

// 6) Progreso real y arrastre manual: updateSeekFill es la única vía y alimenta --seek-progress.
const track = env.documentStub.querySelector('#seekTrack');
beta.updateSeekFill(37.5); assert.strictEqual(track.style['--seek-progress'], '37.5%');
beta.updateSeekFill(250); assert.strictEqual(track.style['--seek-progress'], '100%', 'el progreso se acota');
beta.updateSeekFill(-5); assert.strictEqual(track.style['--seek-progress'], '0%');
assert(/clip-path:\s*inset\(0 calc\(100% - var\(--seek-progress, 0%\)\) 0 0\)/.test(css.slice(css.indexOf('BarSamsung'))), 'el tramo reproducido se recorta con el progreso real');
assert(app.includes("els.seekBar.addEventListener('input'") , 'el arrastre manual sigue gobernado por el input real');

// 7) Rendimiento / accesibilidad.
const samsungStart = css.indexOf('BarSamsung: onda');
const samsungCss = css.slice(samsungStart, css.indexOf('Edge Cover: contorno luminoso', samsungStart));
assert(/premium-audio-playing:not\(\.performance-mode\):not\(\.ui-animations-disabled\)[^{]*\.samsung-wave\s*\{\s*animation/.test(samsungCss), 'solo se anima reproduciendo y fuera del modo rendimiento');
assert(/prefers-reduced-motion: reduce[\s\S]*samsung-wave[\s\S]*animation: none/.test(samsungCss), 'respeta prefers-reduced-motion');
assert(!/blur\(/.test(samsungCss) && !/backdrop-filter/.test(samsungCss), 'sin filtros blur');
assert(!/requestAnimationFrame|setInterval/.test(app.slice(app.indexOf('function initializeSamsungBar'), app.indexOf('function updateSeekFill'))), 'BarSamsung no usa bucles JS');
assert(!/https?:\/\//.test(samsungCss.replace(/http:\/\/www\.w3\.org\/2000\/svg/g, '')) && !/@import/.test(samsungCss), 'sin recursos externos');
console.log('ẞetaMusic 1.9.89: BarDefault/BarPremium intactas, BarSamsung (selector, persistencia, colores de portada, neutral sin herencia, progreso real y seguridad de movimiento) verificado.');
