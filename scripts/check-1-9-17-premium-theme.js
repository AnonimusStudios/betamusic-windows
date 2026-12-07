'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

assert.equal(pkg.version, '2.0.0-beta.1.5', 'La versión del proyecto debe ser 1.9.89.');
assert.match(html, /<option value="premium">ẞetaPremium/, 'El selector de interfaz debe incluir ẞetaPremium.');
for (const id of [
  'premiumNavSlot', 'premiumWorkspace', 'premiumDynamicGlow', 'premiumAlbumStage',
  'premiumLibraryDeck', 'premiumAlbumTitle', 'premiumTransportSlot', 'premiumTimelineSlot',
  'premiumTrackSummary', 'premiumVolumeSlot', 'premiumQueueRail', 'premiumExtraActions'
]) {
  assert.match(html, new RegExp(`id="${id}"`), `Falta el contenedor ${id}.`);
}
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
assert.deepEqual([...new Set(duplicates)], [], 'No deben existir IDs duplicados en index.html.');
for (const symbol of [
  "state.interfaceMode === 'premium'", 'preparePremiumHome(', 'premiumAlbumGroups(',
  'updatePremiumAlbumHeader(', 'applyPremiumCoverTint(', 'normalizePremiumSettings(', 'applyPremiumSettings(', "skin==='premium'", 'premiumQueueOpen',
  'function premiumAlbumMatches(', 'premium-album-grid', "state.interfaceMode === 'premium' ? premiumAlbumMatches(song, album, artist)"
]) {
  assert.ok(app.includes(symbol), `Falta la lógica Premium: ${symbol}`);
}
assert.match(app, /index \+ indexOffset \+ 1/, 'La lista debe tener índices numéricos para ẞetaPremium.');
assert.match(app, /function renderAlbumDetail\(\)[\s\S]*?state\.interfaceMode === 'premium'/, 'El detalle del álbum debe contar con una vista compacta Premium.');
for (const selector of [
  'body.interface-premium', '.premium-dynamic-glow', '.premium-workspace',
  '.premium-player-bar', '.eq-interface-premium'
]) {
  assert.ok(css.includes(selector), `Falta CSS del tema: ${selector}`);
}
assert.match(css, /@media \(max-width: 760px\)[\s\S]*?body\.interface-premium/, 'El tema debe tener adaptación para ventanas estrechas.');
assert.ok(!html.includes('premiumPrevAlbum') && !html.includes('premiumNextAlbum'), 'ẞetaPremium no debe mostrar álbum anterior/siguiente.');
console.log('ẞetaMusic 1.9.80: contratos base de ẞetaPremium verificados.');
