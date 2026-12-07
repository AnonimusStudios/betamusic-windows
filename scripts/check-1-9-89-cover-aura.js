'use strict';
// ẞetaMusic 1.9.89 — Animación de portada independiente del resplandor superior.
const fs = require('fs'), path = require('path'), assert = require('assert');
const { loadApp } = require('./lib/app-harness');
const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const plain = v => JSON.parse(JSON.stringify(v));
const { beta, env } = loadApp();
const body = env.documentStub.body;
const wrap = env.documentStub.getElementById('coverWrap');
const auraInWrap = () => wrap.querySelector('.cover-aura');
function apply(settings, mode = 'premium') { beta.state.interfaceMode = mode; beta.state.premiumSettings = settings; beta.applyPremiumSettings(); }

// Preferencia independiente, desactivada por defecto y compatible con 1.9.88.
assert.strictEqual(plain(beta.normalizePremiumSettings({})).coverAuraEnabled, false, 'las preferencias antiguas no activan la animación');
assert.strictEqual(plain(beta.normalizePremiumSettings({ coverAuraEnabled: true })).coverAuraEnabled, true);
assert.strictEqual(plain(beta.normalizePremiumSettings({ coverAuraEnabled: 'yes' })).coverAuraEnabled, false, 'solo true activa la animación');
assert.strictEqual(plain(beta.normalizePremiumSettings({ showCoverGlow: false, coverAuraEnabled: true })).showCoverGlow, false, 'showCoverGlow y la animación no se mezclan');
assert(html.includes('id="premiumCoverAuraToggle"') && html.includes('Animación de portada'), 'Falta el interruptor en Personalizar ẞetaPremium');
assert(html.includes('id="premiumCoverGlowToggle"'), 'El resplandor superior conserva su propio interruptor');

// Activar / desactivar: el elemento y la clase existen solo con el ajuste activo.
apply({ mode: 'light', showCoverGlow: true, coverAuraEnabled: false });
assert(!body.classList.contains('premium-cover-aura')); assert.strictEqual(auraInWrap(), null, 'desactivada: no debe existir ningún elemento');
apply({ mode: 'light', showCoverGlow: false, coverAuraEnabled: true });
assert(body.classList.contains('premium-cover-aura')); assert(auraInWrap(), 'activada: se crea el contorno alrededor del contenedor');
assert.strictEqual(wrap.children.filter(c => String(c.className).includes('cover-aura')).length, 1);
apply({ mode: 'light', showCoverGlow: false, coverAuraEnabled: true });
assert.strictEqual(wrap.children.filter(c => String(c.className).includes('cover-aura')).length, 1, 'activar dos veces no duplica el elemento');
apply({ mode: 'light', showCoverGlow: true, coverAuraEnabled: false });
assert(!body.classList.contains('premium-cover-aura')); assert.strictEqual(auraInWrap(), null, 'al desactivar no queda resplandor ni elemento');
assert(!body.classList.contains('premium-dark'));
// Independiente del resplandor superior: con la animación activa el resplandor sigue su propio ajuste.
apply({ mode: 'light', showCoverGlow: true, coverAuraEnabled: true });
assert.strictEqual(env.documentStub.getElementById('premiumDynamicGlow').hidden, false);
apply({ mode: 'light', showCoverGlow: false, coverAuraEnabled: true });
assert.strictEqual(env.documentStub.getElementById('premiumDynamicGlow').hidden, true);
assert(body.classList.contains('premium-cover-aura'));

// Otros temas: nunca aparece, aunque la preferencia guardada esté activa.
apply({ mode: 'light', coverAuraEnabled: true }, 'classic');
assert(!body.classList.contains('premium-cover-aura')); assert.strictEqual(auraInWrap(), null, 'fuera de ẞetaPremium no hay animación');
apply({ mode: 'dark', coverAuraEnabled: true }, 'premium');
assert(body.classList.contains('premium-cover-aura') && body.classList.contains('premium-dark'), 'funciona también en oscuro');

// Paleta: sigue la portada, neutral sin portada y sin herencia.
const aura = () => auraInWrap().style;
const read = () => ['a', 'b', 'c'].map(k => aura()['--cover-aura-' + k]);
beta.applyCoverAuraPalette([220, 60, 60], [250, 170, 50], true); const one = read();
beta.applyCoverAuraPalette([40, 120, 230], [30, 200, 220], true); const two = read();
assert.notDeepStrictEqual(one, two, 'el color cambia al cambiar de portada');
beta.applyCoverAuraPalette(null, null, false); const none = read();
assert.notDeepStrictEqual(none, two);
beta.applyCoverAuraPalette([220, 60, 60], [250, 170, 50], true); beta.applyCoverAuraPalette(null, null, false);
assert.deepStrictEqual(read(), none, 'sin portada se usa la paleta neutral, no la anterior');

// Diseño: iluminación Edge solo en el perímetro redondeado, sin destello blanco giratorio.
const auraStart = css.indexOf('Edge Cover: contorno luminoso');
const auraCss = css.slice(auraStart, css.indexOf('2.0 Beta: la ventana de letras', auraStart));
assert(/\.cover-aura\s*\{\s*display:\s*none/.test(auraCss), 'oculta por defecto');
assert(/#coverWrap > \.cover-aura \{[^}]*z-index:\s*3[^}]*border-radius:\s*inherit/.test(auraCss), 'capa Edge contenida en la portada');
assert(/cover-aura-ring \{[^}]*inset:\s*0[^}]*border-radius:\s*inherit/.test(auraCss), 'el anillo respeta las esquinas de la portada');
assert(/linear-gradient\(118deg,\s*var\(--cover-aura-a\)/.test(auraCss), 'el contorno usa la paleta de la portada');
assert(!/conic-gradient|coverAuraSpin|rotate\(/.test(auraCss), 'no hay destellos giratorios ni rotación');
assert(!/cover-wrap > img|cover-wrap img/.test(auraCss), 'no se modifica la imagen');
assert(/performance-mode[^}]*animation:\s*none/.test(auraCss) && /ui-animations-disabled[^}]*animation:\s*none/.test(auraCss), 'respeta el modo de rendimiento');
assert(/prefers-reduced-motion: reduce[\s\S]*animation: none/.test(auraCss), 'respeta la reducción de movimiento');
assert(!/blur\(|backdrop-filter/.test(auraCss), 'sin filtros blur');
assert(!/requestAnimationFrame|setInterval/.test(app.slice(app.indexOf('function syncCoverAura'), app.indexOf('function applySamsungBarPalette'))), 'sin bucles JS');
assert(/body\.interface-premium\.premium-cover-aura/.test(auraCss.split('\n').filter(l => /premium-cover-aura/.test(l)).join('\n')), 'reglas acotadas a ẞetaPremium');
console.log('ẞetaMusic 2.0.0 Beta: Edge Cover (independiente, persistente, ausente al desactivar y en otros temas, colores por portada, sin mover la imagen) verificada.');
