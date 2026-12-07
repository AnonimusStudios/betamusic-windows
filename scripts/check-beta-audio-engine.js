'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const must = (condition, message) => { if (!condition) throw new Error(message); };
for (const token of [
  'const EQ_FREQUENCIES = [', 'function migrateEqualizerState()', 'function ensureAudioGraph()',
  'createBiquadFilter()', 'function applyStereoWidth()', 'function getSafeHeadroom()',
  'function getReplayGainDb()', 'function applyEqPreset(name)', 'function saveEqProfile()',
  'function exportEqProfile()', 'async function importEqProfile(event)', 'function toggleEqAB()',
  'function toggleEqOriginal()', 'function loadEqConfig(config)',
  'function drawEqGraph()', 'createAnalyser()', 'createDynamicsCompressor()',
  'state.eqMode', 'state.parametricBands', 'state.eqProfiles'
]) must(app.includes(token), `Falta integración DSP: ${token}`);
for (const id of ['eqEnabledToggle','eqPreset','eqBandRack','eqParametricPanel','eqGraphCanvas','preampSlider','bassSlider','balanceSlider','widthSlider','eqReplayGainToggle','eqLoudnessToggle','eqCrossfeedToggle','eqLimiterToggle','eqImportFile']) {
  must(app.includes(`id="${id}"`), `Falta el control del ecualizador ${id}`);
}
must(!html.includes('value="supr"'), 'ẞetaSupr no debe aparecer como interfaz seleccionable.');
must(!html.includes('id="suprSettingsOverlay"'), 'El diálogo de ajustes de ẞetaSupr debe eliminarse.');
must(html.includes('interfaceModeSelect'), 'Se debe conservar el selector de interfaces restantes.');
must(pkg.version === '2.0.0-beta.1.5', 'La versión del paquete debe ser 1.9.89.');
must(!app.includes('state.crossfeedEnabled?.88:1'), 'La expresión de crossfeed contiene una sintaxis inválida.');
must(app.includes('20*Math.pow(1000,Number(input.value)/1000)'), 'El control de frecuencia paramétrica debe tener escala logarítmica.');
must(app.includes('state.loudnessEnabled=false;state.stereoWidth=1;state.crossfeedEnabled=false;'), 'La comparación original debe omitir todos los efectos tonales temporales.');
must(app.includes('Object.prototype.hasOwnProperty.call(config,key)'), 'La importación de perfiles debe restringir los campos modificables a ajustes de audio.');
// Validate the 10-to-20-band upgrade path with a pure extraction in an isolated VM.
const start = app.indexOf('  function expandEq10(values)');
const end = app.indexOf('  function applyEqPreset(name)', start);
must(start >= 0 && end > start, 'No está disponible la conversión de presets de 10 a 20 bandas.');
const vm = require('node:vm');
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(`${app.slice(start, end)}\nthis.expandEq10 = expandEq10;`, sandbox);
const migrated = Array.from(sandbox.expandEq10([1,2,3,4,5,6,7,8,9,10]));
must(migrated.length === 20, 'La conversión debe producir 20 bandas.');
for (let i=0;i<10;i++) must(migrated[i*2] === i+1, `No se preservó la banda antigua ${i}.`);
must(migrated[1] === 1.5 && migrated[17] === 9.5, 'Los valores interpolados de las bandas nuevas no son correctos.');
console.log('ẞeta Audio Engine checks passed: EQ modes, DSP graph, profiles, migration, analyzer and Supr removal.');
