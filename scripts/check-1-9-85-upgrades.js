'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const stats = require(path.join(root, 'statistics.js'));
require(path.join(root, 'vendor', 'offline-metadata-reader.js'));
const reader = globalThis.BetaMusicOfflineMetadataReader;

function frame(id, payload) {
  const header = Buffer.alloc(10);
  header.write(id, 0, 4, 'ascii');
  header.writeUInt32BE(payload.length, 4);
  return Buffer.concat([header, payload]);
}
function syncSafe(value) {
  return Buffer.from([(value >> 21) & 0x7F, (value >> 14) & 0x7F, (value >> 7) & 0x7F, value & 0x7F]);
}
function id3File() {
  const title = frame('TIT2', Buffer.concat([Buffer.from([3]), Buffer.from('Prueba offline') ]));
  const artist = frame('TPE1', Buffer.concat([Buffer.from([3]), Buffer.from('Artista local') ]));
  const apic = frame('APIC', Buffer.concat([Buffer.from([0]), Buffer.from('image/jpeg\0', 'binary'), Buffer.from([3]), Buffer.from('\0', 'binary'), Buffer.from([0xFF, 0xD8, 0xFF, 0xD9])]));
  const body = Buffer.concat([title, artist, apic]);
  return new Blob([Buffer.from('ID3'), Buffer.from([3, 0, 0]), syncSafe(body.length), body]);
}
function flacFile() {
  const comments = ['TITLE=Álbum local', 'ARTIST=Grupo de prueba', 'TRACKNUMBER=4', 'LYRICS=Letra incrustada'];
  const vendor = Buffer.from('TestVendor');
  const chunks = [Buffer.alloc(4), vendor, Buffer.alloc(4)];
  chunks[0].writeUInt32LE(vendor.length, 0);
  chunks[2].writeUInt32LE(comments.length, 0);
  for (const comment of comments) {
    const data = Buffer.from(comment, 'utf8');
    const size = Buffer.alloc(4); size.writeUInt32LE(data.length, 0);
    chunks.push(size, data);
  }
  const metadata = Buffer.concat(chunks);
  const header = Buffer.from([0x84, (metadata.length >> 16) & 255, (metadata.length >> 8) & 255, metadata.length & 255]);
  return new Blob([Buffer.from('fLaC'), header, metadata]);
}


function le32(value) { const b = Buffer.alloc(4); b.writeUInt32LE(value, 0); return b; }
function mp4Box(type, payload) {
  const header = Buffer.alloc(8); header.writeUInt32BE(payload.length + 8, 0); header.write(type, 4, 4, 'latin1');
  return Buffer.concat([header, payload]);
}
function mp4Item(type, value, isPicture = false) {
  const dataHeader = Buffer.alloc(8); dataHeader.writeUInt32BE(isPicture ? 13 : 1, 0);
  return mp4Box(type, mp4Box('data', Buffer.concat([dataHeader, Buffer.from(value)])));
}
function mp4File(withLeadingPadding = false) {
  const ilst = mp4Box('ilst', Buffer.concat([
    mp4Item('\u00A9nam', 'Título MP4 offline'),
    mp4Item('\u00A9ART', 'Artista MP4'),
    mp4Item('covr', Buffer.from([0xFF, 0xD8, 0xFF, 0xD9]), true)
  ]));
  const moov = mp4Box('moov', mp4Box('udta', mp4Box('meta', Buffer.concat([Buffer.alloc(4), ilst]))));
  const ftyp = mp4Box('ftyp', Buffer.from('M4A isom', 'ascii'));
  const padding = withLeadingPadding ? Buffer.alloc(16 * 1024 * 1024, 0x55) : Buffer.alloc(0);
  return Object.assign(new Blob([ftyp, padding, moov]), { name: 'offline-test.m4a' });
}
function oggOpusFile() {
  const comments = ['TITLE=Opus sin Internet', 'ARTIST=Artista Opus', 'ALBUM=Álbum Opus'];
  const vendor = Buffer.from('OfflineTest');
  const parts = [Buffer.from('OpusTags'), le32(vendor.length), vendor, le32(comments.length)];
  for (const comment of comments) { const data = Buffer.from(comment, 'utf8'); parts.push(le32(data.length), data); }
  const tagsPacket = Buffer.concat(parts);
  const packets = [Buffer.from('OpusHead'), tagsPacket];
  const segmentTable = Buffer.from([8, tagsPacket.length]);
  const pageHeader = Buffer.alloc(27);
  pageHeader.write('OggS', 0, 4, 'ascii'); pageHeader[4] = 0; pageHeader[26] = 2;
  return Object.assign(new Blob([pageHeader, segmentTable, ...packets]), { name: 'offline-test.opus' });
}

(async () => {
  const mp3 = await reader.readFile(id3File());
  assert.equal(mp3.title, 'Prueba offline');
  assert.equal(mp3.artist, 'Artista local');
  assert.equal(mp3.picture?.format, 'image/jpeg');
  assert.deepEqual(Array.from(mp3.picture.data), [0xFF, 0xD8, 0xFF, 0xD9]);
  const callbackResult = await new Promise((resolve, reject) => {
    new globalThis.jsmediatags.Reader(id3File()).setTagsToRead(['title', 'artist', 'picture']).read({ onSuccess: resolve, onError: reject });
  });
  assert.equal(callbackResult.tags.title, 'Prueba offline');
  assert.equal(callbackResult.tags.picture.format, 'image/jpeg');

  const flac = await reader.readFile(flacFile());
  assert.equal(flac.title, 'Álbum local');
  assert.equal(flac.artist, 'Grupo de prueba');
  assert.equal(flac.track, '4');
  assert.equal(flac.lyrics, 'Letra incrustada');

  const opus = await reader.readFile(oggOpusFile());
  assert.equal(opus.title, 'Opus sin Internet');
  assert.equal(opus.artist, 'Artista Opus');
  assert.equal(opus.album, 'Álbum Opus');

  const mp4 = await reader.readFile(mp4File(false));
  assert.equal(mp4.title, 'Título MP4 offline');
  assert.equal(mp4.artist, 'Artista MP4');
  assert.equal(mp4.picture?.format, 'image/jpeg');
  assert.deepEqual(Array.from(mp4.picture.data), [0xFF, 0xD8, 0xFF, 0xD9]);

  // Regression: a large M4A can put its moov/cover atom at the end of the file.
  const mp4AtEnd = await reader.readFile(mp4File(true));
  assert.equal(mp4AtEnd.title, 'Título MP4 offline');
  assert.equal(mp4AtEnd.picture?.format, 'image/jpeg');

  const now = new Date(2026, 10, 19, 12).getTime();
  const library = [
    { id: 'a', title: 'Uno', artist: 'Artista A', playCount: 8, listenSeconds: 3600, favorite: true, rating: 5, duration: 180, size: 1000 },
    { id: 'b', title: 'Dos', artist: 'Artista A', playCount: 3, listenSeconds: 900, rating: 4, duration: 240, size: 2000 },
    { id: 'c', title: 'Tres', artist: 'Artista B', playCount: 0, listenSeconds: 0, duration: 120, size: 3000 }
  ];
  const history = [
    { songId: 'a', playedAt: now },
    { songId: 'b', playedAt: now },
    { songId: 'a', playedAt: now - 86400000 * 2 }
  ];
  const result = stats.summarize(library, history, now);
  assert.equal(result.totalSongs, 3);
  assert.equal(result.totalPlays, 11);
  assert.equal(result.listenedSeconds, 4500);
  assert.equal(result.favorites, 1);
  assert.equal(result.playedSongs, 2);
  assert.equal(result.topSongs[0].id, 'a');
  assert.equal(result.topArtists[0].artist, 'Artista A');
  assert.equal(result.daily.reduce((n, day) => n + day.plays, 0), 3);
  assert.equal(result.daily.length, 7);

  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  const widget = fs.readFileSync(path.join(root, 'widget.html'), 'utf8');
  const premium = fs.readFileSync(path.join(root, 'premium-widget.html'), 'utf8');
  assert.match(html, /vendor\/offline-metadata-reader\.js/);
  assert.match(html, /statistics\.js/);
  assert.doesNotMatch(html, /cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com/);
  assert.match(app, /window\.BetaMusicStatistics\?\.summarize/);
  assert.match(app, /modal\.onclick=event=>/);
  assert.match(app, /resumeBucket!==lastResumePersistBucket/);
  assert.match(app, /desktopQueueCacheDirty/);
  assert.match(app, /ids\.slice\(start, end\)\.map\(\(id, offset\) => \({ song: songById\(id\), index: start \+ offset }\)\)/);
  assert.match(css, /stats-week-chart/);
  for (const source of [widget, premium]) {
    assert.match(source, /const queueChanged=Object\.prototype\.hasOwnProperty\.call\(incoming,'queue'\)/);
    assert.match(source, /if\(queueChanged\|\|currentTrackChanged\)renderQueue\(\)/);
  }
  console.log('1.9.85 upgrades: OK (offline ID3/FLAC/Ogg/MP4 artwork and tags, tail-moov fallback, local statistics, queue/widget optimizations).');
})().catch(error => { console.error(error); process.exitCode = 1; });
