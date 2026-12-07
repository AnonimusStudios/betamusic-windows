/* Local-only music statistics. This module reads existing song/history fields and
 * deliberately does not create or migrate IndexedDB stores. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.BetaMusicStatistics = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const number = value => {
    const result = Number(value);
    return Number.isFinite(result) && result > 0 ? result : 0;
  };
  const localKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const dayLabel = date => date.toLocaleDateString('es-ES', { weekday: 'short' }).replace('.', '');
  const normalizeArtist = value => String(value || '').trim() || 'Artista desconocido';

  function summarize(library, history, now = Date.now()) {
    const songs = Array.isArray(library) ? library : [];
    const entries = Array.isArray(history) ? history : [];
    const playedSongs = songs.filter(song => number(song?.playCount) > 0);
    const rated = songs.filter(song => number(song?.rating) > 0);
    const favorites = songs.filter(song => Boolean(song?.favorite)).length;
    const totalPlays = songs.reduce((sum, song) => sum + number(song?.playCount), 0);
    const listenedSeconds = songs.reduce((sum, song) => sum + number(song?.listenSeconds), 0);
    const durationSeconds = songs.reduce((sum, song) => sum + number(song?.duration), 0);
    const totalBytes = songs.reduce((sum, song) => sum + number(song?.size), 0);
    const averageRating = rated.length ? rated.reduce((sum, song) => sum + number(song.rating), 0) / rated.length : 0;

    const topSongs = playedSongs.slice().sort((a, b) => number(b.playCount) - number(a.playCount) || number(b.listenSeconds) - number(a.listenSeconds)).slice(0, 5).map(song => ({
      id: String(song.id ?? ''), title: String(song.title || song.name || 'Sin título'), artist: normalizeArtist(song.artist),
      plays: number(song.playCount), listenSeconds: number(song.listenSeconds)
    }));

    const artistMap = new Map();
    for (const song of songs) {
      const artist = normalizeArtist(song?.artist);
      const key = artist.toLocaleLowerCase();
      let item = artistMap.get(key);
      if (!item) { item = { artist, songs: 0, plays: 0, listenSeconds: 0 }; artistMap.set(key, item); }
      item.songs++;
      item.plays += number(song?.playCount);
      item.listenSeconds += number(song?.listenSeconds);
    }
    const topArtists = [...artistMap.values()].filter(item => item.plays > 0)
      .sort((a, b) => b.plays - a.plays || b.listenSeconds - a.listenSeconds || a.artist.localeCompare(b.artist))
      .slice(0, 5);

    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    const daily = [];
    for (let offset = 6; offset >= 0; offset--) {
      const date = new Date(today);
      date.setDate(today.getDate() - offset);
      daily.push({ key: localKey(date), label: dayLabel(date), dateLabel: date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit' }), plays: 0 });
    }
    const dailyByKey = new Map(daily.map(day => [day.key, day]));
    for (const entry of entries) {
      const timestamp = number(entry?.playedAt);
      if (!timestamp) continue;
      const date = new Date(timestamp);
      const day = dailyByKey.get(localKey(date));
      if (day) day.plays++;
    }
    const dailyMax = Math.max(1, ...daily.map(day => day.plays));
    for (const day of daily) day.percent = Math.round(day.plays / dailyMax * 100);

    return {
      totalSongs: songs.length,
      playedSongs: playedSongs.length,
      totalPlays,
      listenedSeconds,
      durationSeconds,
      totalBytes,
      favorites,
      averageRating,
      ratedSongs: rated.length,
      historyRecords: entries.length,
      topSongs,
      topArtists,
      daily,
      dailyMax
    };
  }

  return { summarize };
});
