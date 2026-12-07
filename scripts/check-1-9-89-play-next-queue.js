'use strict';
// ẞetaMusic 1.9.89 — pruebas de COMPORTAMIENTO de "Reproducir siguiente".
// Ejecutan el app.js real (vía scripts/lib/app-harness.js) con decks de audio y Web Audio simulados.
const assert = require('assert');
const { createScenario, tick } = require('./lib/queue-scenario');

const plain = value => JSON.parse(JSON.stringify(value));
const slowDb = (beta, ms) => beta.setDb({ transaction: () => ({ objectStore: () => ({
  get: key => { const r = {}; setTimeout(() => { r.result = { blob: new Blob([String(key)]) }; r.onsuccess && r.onsuccess(); }, ms); return r; },
  put: () => { const r = {}; setTimeout(() => r.onsuccess && r.onsuccess(), 1); return r; } }) }) });

async function start(cfg = {}) {
  const sc = await createScenario(cfg);
  await sc.beta.setCurrentTrack(cfg.first || 'A', { autoplay: true });
  await tick(20);
  sc.beta.els.audio.duration = 200;
  return sc;
}
const playingDecks = sc => [sc.env.get('#audio'), sc.beta.getSecondary()].filter(d => d && !d.paused && d.src);
const loadedDecks = sc => [sc.env.get('#audio'), sc.beta.getSecondary()].filter(d => d && d.src);
async function advanceByEnd(beta, n) { const seq = []; for (let i = 0; i < n; i++) { await beta.handleEnded(); await tick(60); seq.push(beta.state.currentId); } return seq; }
async function crossfadeOnce(beta) { beta.els.audio.currentTime = 199.4; beta.onTimeUpdate(); await tick(1250); }

(async () => {
  const combos = [];
  for (const gapless of [true, false]) for (const crossfade of [true, false]) combos.push({ gapless, crossfade, crossfadeSeconds: 1 });

  // 1) Una canción prioritaria y 2) varias, en las cuatro combinaciones gapless × crossfade.
  for (const cfg of combos) {
    const label = `gapless=${cfg.gapless} crossfade=${cfg.crossfade}`;
    let sc = await start(cfg);
    await sc.beta.preloadNextTrack(); await tick(15);
    sc.beta.playSongNext('D'); await tick(20);
    assert.deepStrictEqual(plain(sc.beta.state.queueIds), ['A', 'D', 'B', 'C'], `${label}: cola tras elegir D`);
    assert.strictEqual(sc.beta.getNextQueueId(), 'D', `${label}: la siguiente real debe ser D`);
    if (cfg.crossfade) await crossfadeOnce(sc.beta); else { await sc.beta.handleEnded(); await tick(60); }
    assert.strictEqual(sc.beta.state.currentId, 'D', `${label}: al terminar A debe sonar D`);
    assert.strictEqual(playingDecks(sc).length, 1, `${label}: solo un deck debe sonar tras la transición`);

    sc = await start(cfg);
    await sc.beta.preloadNextTrack(); await tick(15);
    sc.beta.playSongNext('D'); sc.beta.playSongNext('C'); await tick(20);
    assert.deepStrictEqual(plain(sc.beta.state.queueIds), ['A', 'D', 'C', 'B'], `${label}: varias selecciones conservan el orden de elección`);
    assert.deepStrictEqual(plain(sc.beta.state.playNextIds), ['D', 'C']);
    if (cfg.crossfade) { await crossfadeOnce(sc.beta); } else { await sc.beta.handleEnded(); await tick(60); }
    assert.strictEqual(sc.beta.state.currentId, 'D', `${label}: primero D`);
    if (cfg.crossfade) { await crossfadeOnce(sc.beta); } else { await sc.beta.handleEnded(); await tick(60); }
    assert.strictEqual(sc.beta.state.currentId, 'C', `${label}: después C`);
    if (cfg.crossfade) { await crossfadeOnce(sc.beta); } else { await sc.beta.handleEnded(); await tick(60); }
    assert.strictEqual(sc.beta.state.currentId, 'B', `${label}: por último B`);
    assert.deepStrictEqual(plain(sc.beta.state.playNextIds), [], `${label}: las prioridades se consumen`);
    assert.strictEqual(new Set(sc.beta.state.queueIds).size, sc.beta.state.queueIds.length, `${label}: sin duplicados`);
  }

  // 3) Precarga obsoleta: B ya precargado, se elige D → el deck inactivo no puede conservar B.
  {
    const sc = await start({ gapless: true, crossfade: false });
    await sc.beta.preloadNextTrack(); await tick(20);
    const idle = () => (sc.beta.els.audio === sc.beta.getSecondary() ? sc.env.get('#audio') : sc.beta.getSecondary());
    assert.strictEqual(idle().dataset.preloadId, 'B', 'precondición: B precargado');
    sc.beta.playSongNext('D'); await tick(30);
    assert.strictEqual(idle().dataset.preloadId, 'D', 'la precarga de B debe sustituirse por D');
    assert.strictEqual(sc.beta.findPreloadedDeck('B'), null, 'B ya no puede considerarse precargado');
    sc.beta.state.gaplessEnabled = false; sc.beta.playSongNext('C'); await tick(30);
    assert.ok(!idle().dataset.preloadId, 'con gapless desactivado no debe quedar ninguna precarga');
  }

  // 4) Precarga en vuelo: se descarta la solicitud de B si cambia la siguiente.
  {
    const sc = await start({ gapless: true, crossfade: false });
    slowDb(sc.beta, 40);
    sc.beta.preloadNextTrack(); await tick(5); sc.beta.playSongNext('D');
    await sc.beta.handleEnded(); await tick(150);
    assert.strictEqual(sc.beta.state.currentId, 'D', 'una precarga de B en vuelo no puede imponerse sobre D');
  }

  // 5) Crossfade con poco tiempo restante: D se elige mientras crossfadeTo prepara la transición.
  for (const gapless of [false, true]) {
    const sc = await start({ gapless, crossfade: true, crossfadeSeconds: 1 });
    if (gapless) { await sc.beta.preloadNextTrack(); await tick(20); }
    slowDb(sc.beta, 60);
    sc.beta.els.audio.currentTime = 199.4; sc.beta.onTimeUpdate();
    // Con precarga, crossfadeTo solo tiene awaits en microtareas: D llega en la misma ventana; sin precarga, mientras se lee el blob.
    if (!gapless) await tick(10);
    sc.beta.playSongNext('D');
    await tick(1300);
    assert.strictEqual(sc.beta.state.currentId, 'D', `gapless=${gapless}: el crossfade no puede ir a la pista antigua precargada`);
    assert.strictEqual(sc.beta.state.queueIds.indexOf('D'), sc.beta.state.queueIndex, 'el índice debe apuntar a D');
    assert.ok(sc.beta.state.queueIds.includes('B') && sc.beta.state.queueIds.includes('C'));
    assert.strictEqual(playingDecks(sc).length, 1, 'tras reintentar, solo un deck suena');
    assert.strictEqual(sc.beta.getNextQueueId(), 'B', 'después de D continúa B');
  }

  // 6) Botón siguiente manual respeta la prioridad.
  for (const cfg of combos) {
    const sc = await start(cfg);
    await sc.beta.preloadNextTrack(); await tick(15);
    sc.beta.playSongNext('D'); await tick(20);
    await sc.beta.playNext(true); await tick(60);
    assert.strictEqual(sc.beta.state.currentId, 'D', `siguiente manual (gapless=${cfg.gapless}, crossfade=${cfg.crossfade})`);
    assert.strictEqual(playingDecks(sc).length, 1);
  }

  // 7) Elegir una canción durante el crossfade no deja un deck fantasma sonando.
  {
    const sc = await start({ gapless: false, crossfade: true, crossfadeSeconds: 2 });
    sc.beta.els.audio.currentTime = 198; sc.beta.onTimeUpdate(); await tick(200);
    assert.ok(sc.beta.getTransitionTimer(), 'precondición: crossfade en curso');
    await sc.beta.setCurrentTrack('C', { autoplay: true }); await tick(60);
    assert.strictEqual(sc.beta.state.currentId, 'C');
    assert.strictEqual(loadedDecks(sc).length, 1, 'el deck que se desvanecía debe quedar vacío');
    assert.strictEqual(playingDecks(sc).length, 1);
  }

  // 8) Reordenar y limpiar la cola mantienen la verdad única.
  {
    const sc = await start({ gapless: true, crossfade: false });
    sc.beta.playSongNext('D'); await tick(10);
    sc.beta.reorderQueueItem('C', 'D', 'before'); await tick(10);
    assert.deepStrictEqual(plain(sc.beta.state.queueIds), ['A', 'C', 'D', 'B']);
    assert.strictEqual(sc.beta.getNextQueueId(), 'C', 'tras reordenar manualmente manda el orden visible');
    const advanced = await advanceByEnd(sc.beta, 1);
    assert.strictEqual(advanced[0], 'C');
    sc.beta.clearQueue(); await tick(10);
    assert.deepStrictEqual(plain(sc.beta.state.queueIds), ['C']); assert.deepStrictEqual(plain(sc.beta.state.playNextIds), []);
    assert.strictEqual(sc.beta.getNextQueueId(), null);
  }

  // 9) Reinicio de la aplicación: la cola y la prioridad guardadas se recuperan.
  {
    const first = await start({ gapless: true, crossfade: false });
    first.beta.playSongNext('D'); first.beta.playSongNext('C');
    const saved = JSON.parse(JSON.stringify({ queueIds: first.beta.state.queueIds, queueIndex: first.beta.state.queueIndex, currentId: first.beta.state.currentId, playNextIds: first.beta.state.playNextIds }));
    const second = await createScenario({ gapless: true, crossfade: false });
    Object.assign(second.beta.state, saved);
    second.beta.state.playNextIds = second.beta.state.playNextIds.map(String);
    assert.strictEqual(second.beta.getNextQueueId(), 'D');
    await second.beta.setCurrentTrack('A', { autoplay: false }); await tick(20);
    second.beta.playSongNext('B'); await tick(10);
    assert.deepStrictEqual(plain(second.beta.state.queueIds), ['A', 'D', 'C', 'B'], 'tras reiniciar, una nueva prioridad se añade tras las anteriores');
  }

  // 10) Aleatorio y repetición.
  {
    const sc = await start({ gapless: true, crossfade: false, shuffle: false });
    sc.beta.playSongNext('D'); await tick(10);
    sc.beta.toggleShuffle(); await tick(20);
    assert.strictEqual(sc.beta.state.queueIds[0], 'A');
    assert.strictEqual(sc.beta.state.queueIds[1], 'D', 'activar aleatorio conserva la prioridad tras la actual');
    assert.strictEqual(sc.beta.getNextQueueId(), 'D');
    assert.strictEqual(new Set(sc.beta.state.queueIds).size, 4);
    sc.beta.toggleShuffle(); await tick(10);
    assert.strictEqual(sc.beta.getNextQueueId(), 'D');
    const one = await start({ gapless: true, crossfade: false, repeat: 'one' });
    one.beta.playSongNext('D'); await tick(10);
    await one.beta.handleEnded(); await tick(20);
    assert.strictEqual(one.beta.state.currentId, 'A', 'repetir una pista no salta a la prioritaria');
    await one.beta.playNext(true); await tick(60);
    assert.strictEqual(one.beta.state.currentId, 'D', 'el botón siguiente sí respeta la prioridad con repetición de pista');
    const all = await start({ gapless: true, crossfade: false, repeat: 'all', first: 'D' });
    all.beta.playSongNext('B'); await tick(10);
    assert.deepStrictEqual(plain(all.beta.state.queueIds), ['A', 'C', 'D', 'B'], 'B se coloca justo tras la actual D');
    const seq = await advanceByEnd(all.beta, 4);
    assert.deepStrictEqual(seq, ['B', 'A', 'C', 'D'], 'repetir toda la cola recorre el ciclo completo tras la prioritaria');
  }

  console.log('ẞetaMusic 1.9.89: Reproducir siguiente verificado (gapless × crossfade, varias selecciones, precarga obsoleta, carrera de crossfade, siguiente manual, reorden, reinicio, aleatorio y repetición).');
})().catch(error => { console.error(error); process.exit(1); });
