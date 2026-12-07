'use strict';
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.resolve(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));

function extractFunction(source, functionName) {
  const start = source.indexOf(`function ${functionName}(`);
  assert(start >= 0, `Missing function ${functionName}`);
  const open = source.indexOf('{', start);
  let depth = 0;
  let quote = null;
  let escaped = false;
  for (let i = open; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue; }
    if (ch === '{') depth++;
    if (ch === '}' && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error(`Unclosed function ${functionName}`);
}

// Library action menu and queue operation.
assert(app.includes('data-song-action="play-next"'), 'The track action menu must expose Reproducir siguiente');
assert(app.includes("if (action === 'play-next') playSongNext(id)"), 'The menu must route the action to playSongNext');
assert(app.includes('function consumePlayNextId(id)'), 'Priority items must be consumed when playback starts');
assert(app.includes('playNextIds:state.playNextIds'), 'The play-next priority state must persist');
const playSongNextSource = extractFunction(app, 'playSongNext');
const playSongNext = new Function('state', 'songById', 'showToast', 'persistState', 'renderQueue', 'publishDesktopPlayerState', 'preloadNextTrack', `${playSongNextSource}; return playSongNext;`)(
  null, null, null, null, null, null, null
);
function runQueueCase(initialQueue, currentId, initialPriority, selectedIds) {
  const library = new Set(['current', 'a', 'b', 'c', 'd']);
  const state = { queueIds: [...initialQueue], queueIndex: initialQueue.indexOf(currentId), currentId, playNextIds: [...initialPriority], bpmFlowApplied: false };
  const notices = [];
  const fn = new Function('state', 'songById', 'showToast', 'persistState', 'renderQueue', 'publishDesktopPlayerState', 'preloadNextTrack', `${playSongNextSource}; return playSongNext;`)(
    state, id => library.has(String(id)) ? { id: String(id) } : null, message => notices.push(message), () => {}, () => {}, () => {}, () => {}
  );
  for (const id of selectedIds) fn(id);
  return { state, notices };
}
let result = runQueueCase(['current', 'a', 'b'], 'current', [], ['b']);
assert.deepStrictEqual(result.state.queueIds, ['current', 'b', 'a'], 'A song already in the queue must move to the next slot');
result = runQueueCase(['current', 'a', 'b'], 'current', [], ['d']);
assert.deepStrictEqual(result.state.queueIds, ['current', 'd', 'a', 'b'], 'A song outside the active queue must be inserted without deleting existing tracks');
result = runQueueCase(['current', 'a', 'b'], 'current', [], ['b', 'a']);
assert.deepStrictEqual(result.state.queueIds, ['current', 'b', 'a'], 'Repeated play-next selections must preserve selection order');
assert.deepStrictEqual(result.state.playNextIds, ['b', 'a'], 'The priority queue metadata must track the selected tracks');

// Stable library ordering survives application restarts.
assert(app.includes('libraryOrderIds:state.libraryOrderIds'), 'Library order must persist in player settings');
assert(app.includes('await importFiles(files, { collectNewIds: importedIds, keepQueue: true })'), 'Library drop must distinguish genuinely new imports from duplicates');
assert(app.includes("onChoose: mode => addExternalFilesToLibrary(audioFiles, mode, libraryBeforeId)"), 'Library drop options must call the position-aware importer');
assert(app.includes('data-drop-add="here"') && app.includes('data-drop-add="end"'), 'Both drop insertion options must exist');
assert(app.includes("event.target.closest?.('#libraryBody, .library-panel')"), 'External files must be recognized over the library');
const syncOrderSource = extractFunction(app, 'syncLibraryOrder');
const syncOrder = new Function('state', `${syncOrderSource}; return syncLibraryOrder;`)(null);
const orderState = { libraryOrderIds: ['b', 'unknown', 'a'], library: [{ id: 'a' }, { id: 'b' }, { id: 'c' }] };
new Function('state', `${syncOrderSource}; syncLibraryOrder();`)(orderState);
assert.deepStrictEqual(orderState.library.map(song => song.id), ['b', 'a', 'c'], 'Saved order must be applied and new songs appended');
assert.deepStrictEqual(orderState.libraryOrderIds, ['b', 'a', 'c'], 'Unknown IDs must be pruned and all songs retained');

// Text selection is disabled on labels while editable controls remain selectable.
assert(css.includes('-webkit-user-select: none !important') && css.includes('user-select: none !important'), 'App text selection must be disabled');
assert(css.includes('input, textarea, select, [contenteditable="true"]') && css.includes('user-select: text !important'), 'Form fields must remain editable/selectable');

// DSP refinements and build contract.
assert(app.includes("subsonicFilter.type='highpass'" ) && app.includes('subsonicFilter.frequency.value=15'), 'A gentle subsonic cleanup stage must exist');
assert(app.includes('filter.Q.value=1.4'), 'The graphic EQ must use the refined filter Q');
assert(app.includes('for (let sample = 0; sample < 192; sample++)'), 'Headroom must sample the combined log-frequency response');
assert(app.includes("getBiquadResponseDb('peaking'"), 'Headroom must model actual peaking-filter response');
assert(app.includes("getBiquadResponseDb('lowshelf'") && app.includes("getBiquadResponseDb('highshelf'"), 'Headroom must include bass and loudness shelf response');
assert(app.includes('Math.max(0, peak + 1)'), 'Headroom must keep the additional peak margin');
const biquadSource = extractFunction(app, 'getBiquadResponseDb');
const clampFn = (value, min, max) => Math.min(max, Math.max(min, value));
const biquadResponse = new Function('clamp', `${biquadSource}; return getBiquadResponseDb;`)(clampFn);
assert(Math.abs(biquadResponse('peaking', 1000, 48000, 1000, 0, 1)) < 0.001, 'A zero-gain peaking band must be transparent');
assert(Math.abs(biquadResponse('peaking', 1000, 48000, 1000, 6, 1) - 6) < 0.02, 'A peaking band must produce its configured center gain');
assert(Math.abs(biquadResponse('peaking', 1000, 48000, 1000, -6, 1) + 6) < 0.02, 'A peaking cut must produce its configured center attenuation');
assert(biquadResponse('lowshelf', 20, 48000, 120, 6) > 5.5, 'The bass shelf response must match its low-frequency gain');
assert(biquadResponse('highshelf', 18000, 48000, 8000, 6) > 5.5, 'The treble shelf response must match its high-frequency gain');
assert(app.includes('limiterNode.ratio.value=state.finalLimiterEnabled?20:1'), 'The final limiter must remain user-configurable');
assert(pkg.version === '2.0.0-beta.1.5' && lock.version === '2.0.0-beta.1.5' && lock.packages[''].version === '2.0.0-beta.1.5', 'package and lock versions must match');
assert(pkg.scripts.prebuild === 'npm run check' && pkg.scripts['prebuild:portable'] === 'npm run check' && pkg.scripts['prebuild:all'] === 'npm run check', 'Every packaging command must run checks before packaging');
assert(pkg.build.asar === true && pkg.build.files.includes('vendor/**/*') && pkg.build.files.includes('app.js'), 'The packaged app must include runtime assets and use ASAR');
assert(!pkg.build.files.includes('scripts/**/*'), 'Development regression scripts must not be bundled in the installer');
assert(fs.existsSync(path.join(root, 'build', 'installer.nsh')), 'The custom NSIS include referenced by the build config must exist');
assert(fs.existsSync(path.join(root, '.npmrc')), 'npm must use resilient download/retry settings for slow links');
console.log('ẞetaMusic 1.9.88: play-next ordering, stable library import order, drag/drop choices, text interaction, DSP headroom and build packaging verified.');
