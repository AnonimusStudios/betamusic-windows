const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const app = read('app.js'), main = read('main.js'), pre = read('preload.js'), idx = read('index.html'), css = read('styles.css'), pw = read('premium-widget.html');
assert.equal(JSON.parse(read('package.json')).version, '2.0.0-beta.1.5', 'La versión debe ser 1.9.89.');
assert(idx.includes('VERSION 2.0.0 BETA'), 'La etiqueta de versión visible debe ser 1.9.89.');
// Letras: el botón no debe pasar el evento como forceOnline
assert(app.includes("nowLyricsBtn?.addEventListener('click', () => openLyrics(false))"), 'El botón de letras debe llamar a openLyrics(false).');
assert(app.includes("settingsBtn.addEventListener('click', () => openSettings())"), 'El engranaje no debe pasar el evento como categoría.');
// Forma de onda real
assert(app.includes('analyzeWavePeaks') && app.includes('currentWavePayload(song, online, songKey)'), 'Falta el análisis de forma de onda.');
assert(main.includes('waveKey') && main.includes('wave: Array.isArray(input.wave)'), 'main.js debe normalizar la forma de onda.');
assert(pw.includes('function renderWave()') && pw.includes('--wave-repeat'), 'El widget Premium debe dibujar la forma de onda.');
// Ajustes del widget
for (const id of ['widgetPremiumThemeSelect', 'widgetCoverTintToggle']) assert(idx.includes(`id="${id}"`), `Falta ${id} en los ajustes.`);
assert(main.includes("widgetPremiumTheme: 'light'") && main.includes('widgetCoverTint'), 'main.js debe conocer las nuevas preferencias.');
assert(pw.includes('wtheme-dark') && pw.includes('body.premium-widget.wtint'), 'El widget debe soportar tema oscuro y tinte.');
// Soltar archivos en la lista
assert(app.includes('showQueueDropChoice') && app.includes('addExternalFilesToQueue') && app.includes("case 'queue-drop-files'"), 'Falta el soltar archivos en la lista.');
assert(app.includes('Añadir aquí') && app.includes('Añadir debajo'), 'Faltan los textos del menú de soltar.');
assert(pre.includes('getPathForFile') && pre.includes('readDroppedFiles') && main.includes("'desktop-read-dropped-files'") && main.includes("action === 'queue-drop-files'"), 'Faltan los canales para soltar archivos desde el widget.');
assert(pw.includes('widgetDropChoice') && pw.includes("action:'queue-drop-files'"), 'El widget debe ofrecer el menú de soltar.');
assert(main.includes('DROPPED_AUDIO_PATTERN') && main.includes('path.isAbsolute(filePath)'), 'La lectura de archivos soltados debe validar rutas y extensiones.');
// Escape
assert(app.includes("closeModalById('equalizerModal')") && app.includes('closePremiumSettings(); closeModalById'), 'Escape debe cerrar el ecualizador y los ajustes de Premium.');
// Liquid Glass acotado a ßetaPremium
const start = css.indexOf('1.9.80 · ßetaPremium — Liquid Glass'); assert(start > 0, 'Falta el bloque Liquid Glass.');
const block = css.slice(css.lastIndexOf('/*', start), css.indexOf('1.9.80 · Correcciones de redimensionado')).replace(/\/\*[\s\S]*?\*\//g, '');
const bad = block.split('}').map(r => r.split('{')[0].replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\*[\s\S]*$/, '').trim()).filter(s => s && !s.startsWith('@') && !/^(from|to)$/.test(s) && !/^\d+%/.test(s) && !/^(0%|100%|from|to)/.test(s)).filter(sel => sel.split(',').some(p => p.trim() && !/interface-premium/.test(p) && !/^[\d%,. ]+$/.test(p.trim())));
assert.deepEqual(bad, [], 'Hay reglas Liquid Glass sin acotar a ßetaPremium: ' + bad.slice(0, 3).join(' | '));
assert(block.includes('performance-mode') && block.includes('prefers-reduced-motion'), 'El bloque debe respetar rendimiento y reducir movimiento.');
// El widget clásico conserva controles y contrato; la cola se actualiza de forma incremental.
const classic = read('widget.html');
assert(classic.includes('function renderQueue('), 'El widget clásico debe conservar el renderizador de cola.');
assert(classic.includes('if(queueChanged||currentTrackChanged)renderQueue()'), 'El widget clásico debe evitar redibujar la cola en cada tick de progreso.');
console.log('ẞetaMusic 1.9.80: comprobaciones de las mejoras verificadas.');
