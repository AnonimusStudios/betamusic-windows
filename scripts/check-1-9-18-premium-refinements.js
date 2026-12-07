'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

assert.equal(pkg.version, '2.0.0-beta.1.5');
for (const id of [
  'premiumSettingsEntry', 'openPremiumSettingsBtn', 'premiumSettingsOverlay', 'closePremiumSettingsBtn',
  'donePremiumSettingsBtn', 'resetPremiumSettingsBtn', 'premiumModeSelect',
  'premiumBackgroundModeSelect', 'premiumCoverGlowToggle', 'premiumSongCoversToggle'
]) assert.match(html, new RegExp(`id="${id}"`), `Falta el control de configuración ${id}.`);
assert.ok(!html.includes('id="premiumPrevAlbum"') && !html.includes('id="premiumNextAlbum"'), 'No deben existir los botones laterales de álbum.');
assert.ok(!html.includes('id="premiumCoverActions"'), 'El favorito no debe tener un contenedor dentro de la portada.');
assert.match(app, /'#nowFavoriteBtn': mode === 'premium' \? document\.getElementById\('premiumExtraActions'\)/, 'El favorito debe estar en la fila de acciones bajo la portada.');
assert.match(app, /function preparePremiumHome\(forceDefaultView = false\)[\s\S]*?state\.view = 'songs'/, 'La entrada predeterminada a Premium debe ser Canciones.');
assert.match(app, /function normalizePremiumSettings\(/, 'Falta normalizar las preferencias persistentes de Premium.');
assert.match(app, /premiumSettings:state\.premiumSettings/, 'Las preferencias de Premium deben persistirse.');
assert.match(app, /renderQueue\(\);requestAnimationFrame\(\(\)=>\{revealCurrentQueueItem\(\)/, 'Abrir la cola debe volver a pintar las canciones.');
assert.match(css, /\.premium-queue-rail \.queue-panel\s*\{[\s\S]*?flex-direction:\s*column\s*!important/, 'La cola debe usar una disposición vertical para mostrar las pistas.');
assert.match(css, /body\.interface-premium\.premium-dark \.app-shell/, 'Debe existir un modo oscuro específico para Premium.');
assert.match(css, /body\.interface-premium\.premium-library-covers[^\{]*\.row-cover/, 'Debe existir el modo opcional de portadas por canción.');
assert.match(css, /body\.interface-premium \.song-actions-popover/, 'El menú de acciones debe adoptar el glass de Premium.');
assert.match(css, /body\.interface-premium #playlistPickerModal \.modal-card/, 'El selector de playlists debe adoptar el glass de Premium.');
assert.match(css, /premium-cover-gradient \.app-shell/, 'Debe existir el degradado visible basado en la portada.');
assert.match(css, /premium-cover-tint \.app-shell/, 'Debe existir el fondo casi blanco tintado según la portada.');
assert.match(css, /\.premium-settings-entry\[hidden\] \{ display: none !important; \}/, 'Los ajustes de Premium deben permanecer ocultos fuera del tema.');
assert.match(css, /\.premium-nav-strip, \.premium-workspace, \.premium-player-bar, \.premium-queue-rail \{ display: none; \}/, 'El layout Premium debe estar oculto en todos los temas por defecto.');
assert.match(app, /premium-cover-gradient/, 'El estado debe aceptar el modo de fondo degradado.');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
assert.deepEqual([...new Set(duplicates)], [], 'No deben existir IDs HTML duplicados.');
console.log('ẞetaMusic 1.9.80: refinamientos de ẞetaPremium verificados.');
