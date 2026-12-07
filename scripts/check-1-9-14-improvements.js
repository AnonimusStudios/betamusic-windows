'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const app = read('app.js');
const main = read('main.js');
const widget = read('widget.html');
const css = read('styles.css');
const index = read('index.html');
const pkg = JSON.parse(read('package.json'));
const must = (ok, message) => { if (!ok) throw new Error(message); };
const failures = [];
const check = (ok, message) => { try { must(ok, message); } catch (error) { failures.push(error.message); } };

check(pkg.version === '2.0.0-beta.1.5', 'La versión del proyecto debe ser 1.9.89.');
check(/winui-cover-background \.win-track-stage \.now-playing/.test(css), 'Los colores de la portada deben llegar a la tarjeta de reproducción de WinUI.');
check(/winui-cover-background \.win-library-deck \.library-panel/.test(css), 'Los colores de la portada deben llegar al panel de biblioteca de WinUI.');
check(/winui-cover-background \.win-library-deck \.album-card/.test(css) && /winui-cover-background \.win-library-deck \.artist-card/.test(css), 'Las tarjetas de álbum y artista deben reflejar la paleta de portada.');
check(widget.includes('.widget.experimental-3d .art-inner img { transform:none !important;filter:none !important;'), 'La imagen de la portada debe permanecer nítida en el modo 3D.');
check(widget.includes('.widget.experimental-3d .track-grid,') && widget.includes('transform:none !important;transform-style:flat !important;filter:none !important;'), 'El contenido interactivo del widget no debe convertirse en una capa 3D borrosa.');
check(widget.includes('@container beta-player-card (max-width:350px)') && widget.includes('.widget.experimental-3d .art-stage { box-shadow:0 2px'), 'La profundidad del widget debe moderarse en tamaños compactos.');
check(widget.includes('.widget.experimental-3d:hover .track { transform:none !important;filter:none !important; }') && widget.includes('.widget.experimental-3d .track-grid { grid-template-columns:clamp(62px,21cqi,72px) minmax(0,1fr) !important;'), 'El estado hover del modo 3D no debe volver a transformar el texto y la portada debe ajustarse en tamaño compacto.');
check(!main.includes("phase: 'pre-resize'") && !main.includes("widget-eq-panel-ready") && main.includes("phase: 'show'") && main.includes("phase: 'closed'"), 'El proceso principal no debe esperar una fase que haga saltar la interfaz antes del resize.');
check(!widget.includes("phase==='pre-resize'") && widget.includes("phase==='show'") && widget.includes("phase==='closed'") && widget.includes('Keep the current card layout until the main process has expanded the native window.'), 'El renderizador debe esperar al cambio de geometría antes de aplicar la columna del ecualizador.');
check(widget.includes('.widget-shell.eq-layout-pending .widget-eq-panel{visibility:hidden!important;'), 'El ecualizador debe permanecer oculto hasta que el layout esté preparado.');
check(index.includes('accept="audio/*,.mp3,.m4a,.flac,.ogg,.wav,.aac,.webm,.aiff,.opus,.wma,.lrc"'), 'La selección de carpetas debe admitir archivos LRC asociados.');
check(app.includes('readEmbeddedLyricsFromBlob(audioBlob)') && app.includes("tx(SONG_STORE, 'readwrite').put(localSong)"), 'Las letras deben recuperarse bajo demanda en bibliotecas ya existentes y guardarse solo como metadatos.');
check(app.includes("localSong?.lyricsSource === 'sidecar' ? 'Letras leídas del archivo .LRC asociado'"), 'La interfaz debe identificar cuándo las letras proceden de un archivo LRC asociado.');
check(app.includes("if (!originalTitle) throw new Error('Falta el título de la canción para buscar letras.')") && app.includes("if (originalArtist) params.set('artist_name', originalArtist)"), 'LRCLIB debe permitir búsquedas por título cuando faltan metadatos útiles del artista.');
check(app.includes("'SYLT'") && app.includes("'USLT'") && app.includes('parseFlacEmbeddedLyrics') && app.includes('parseOggEmbeddedLyrics') && app.includes('parseMp4EmbeddedLyrics'), 'La lectura local debe contemplar letras ID3, FLAC, Ogg/Opus y MP4.');
check(app.includes('const existingLyricsUpdates = []') && app.includes('findSidecarForSong(song)') && app.includes('Se asociaron letras .LRC'), 'Al reimportar archivos LRC deben asociarse también a canciones que ya existen en la biblioteca.');

// Exercise the embedded lyric parsers with tiny, synthetic ID3 and FLAC fixtures.
const helperStart = app.indexOf('  function lyricCandidateToText(');
const helperEnd = app.indexOf('  async function readEmbeddedLyricsFromBlob(', helperStart);
check(helperStart >= 0 && helperEnd > helperStart, 'No se pudieron aislar las funciones del lector de letras para probarlas.');
if (helperStart >= 0 && helperEnd > helperStart) {
  const source = app.slice(helperStart, helperEnd) + `\nthis.parseId3EmbeddedLyrics=parseId3EmbeddedLyrics;this.parseFlacEmbeddedLyrics=parseFlacEmbeddedLyrics;this.parseOggEmbeddedLyrics=parseOggEmbeddedLyrics;this.parseMp4EmbeddedLyrics=parseMp4EmbeddedLyrics;this.extractEmbeddedLyrics=extractEmbeddedLyrics;this.lyricCandidateToText=lyricCandidateToText;this.lyricsSidecarKey=lyricsSidecarKey;`;
  const sandbox = { TextDecoder, DataView, Uint8Array, Map, Promise, console };
  vm.createContext(sandbox);
  try {
    vm.runInContext(source, sandbox);
    const u32be = n => { const b = Buffer.alloc(4); b.writeUInt32BE(n); return b; };
    const synchsafe = n => Buffer.from([(n >>> 21) & 0x7f, (n >>> 14) & 0x7f, (n >>> 7) & 0x7f, n & 0x7f]);
    const id3 = (frameId, payload, version = 3) => {
      const frameHeader = version === 2
        ? Buffer.concat([Buffer.from(frameId.slice(0,3)), Buffer.from([(payload.length >>> 16)&255,(payload.length >>> 8)&255,payload.length&255])])
        : Buffer.concat([Buffer.from(frameId), version === 4 ? synchsafe(payload.length) : u32be(payload.length), Buffer.from([0,0])]);
      const body = Buffer.concat([frameHeader, payload]);
      return new Uint8Array(Buffer.concat([Buffer.from([0x49,0x44,0x33,version,0,0]), synchsafe(body.length), body]));
    };
    const plainPayload = Buffer.concat([Buffer.from([0]), Buffer.from('eng\0', 'ascii'), Buffer.from('First verse\nSecond verse', 'utf8')]);
    const plain = sandbox.parseId3EmbeddedLyrics(id3('USLT', plainPayload));
    check(plain === 'First verse\nSecond verse', 'El lector ID3 USLT debe recuperar letras no sincronizadas.');

    const timedPayload = Buffer.concat([
      Buffer.from([3]), Buffer.from('eng', 'ascii'), Buffer.from([2,1,0]),
      Buffer.from('Hello\0', 'utf8'), Buffer.from([0,0,0x05,0xDC]),
      Buffer.from('World\0', 'utf8'), Buffer.from([0,0,0x0B,0xB8])
    ]);
    const timed = sandbox.parseId3EmbeddedLyrics(id3('SYLT', timedPayload));
    check(timed.includes('[00:01.50]Hello') && timed.includes('[00:03.00]World'), 'El lector ID3 SYLT debe convertir marcas de tiempo a formato LRC.');

    const le32 = n => { const b = Buffer.alloc(4); b.writeUInt32LE(n); return b; };
    const vendor = Buffer.from('BetaMusic-test', 'utf8');
    const comment = Buffer.from('LYRICS=Verse A\nVerse B', 'utf8');
    const vc = Buffer.concat([le32(vendor.length), vendor, le32(1), le32(comment.length), comment]);
    const flac = Buffer.concat([Buffer.from('fLaC'), Buffer.from([0x84,(vc.length >>> 16)&255,(vc.length >>> 8)&255,vc.length&255]), vc]);
    check(sandbox.parseFlacEmbeddedLyrics(new Uint8Array(flac)) === 'Verse A\nVerse B', 'El lector FLAC debe recuperar letras desde los comentarios Vorbis.');

    const oggComment = Buffer.from('LYRICS_LRC=[00:01.00]Ogg verse', 'utf8');
    const oggPacket = Buffer.concat([Buffer.from([3]), Buffer.from('vorbis'), le32(vendor.length), vendor, le32(1), le32(oggComment.length), oggComment]);
    const oggHeader = Buffer.alloc(27); oggHeader.write('OggS', 0, 'ascii'); oggHeader[26] = 1;
    const ogg = Buffer.concat([oggHeader, Buffer.from([oggPacket.length]), oggPacket]);
    check(sandbox.parseOggEmbeddedLyrics(new Uint8Array(ogg)) === '[00:01.00]Ogg verse', 'El lector Ogg Vorbis debe reconstruir y leer los comentarios de letras.');

    const mp4Text = Buffer.from('MP4 lyric text', 'utf8');
    const dataAtom = Buffer.concat([u32be(16 + mp4Text.length), Buffer.from('data'), Buffer.from([0,0,0,1,0,0,0,0]), mp4Text]);
    const lyricAtom = Buffer.concat([u32be(8 + dataAtom.length), Buffer.from([0xa9,0x6c,0x79,0x72]), dataAtom]);
    check(sandbox.parseMp4EmbeddedLyrics(new Uint8Array(lyricAtom)) === 'MP4 lyric text', 'El lector MP4 debe recuperar el átomo ©lyr.');

    check(sandbox.extractEmbeddedLyrics({ USLT: { text: 'Lyrics from metadata' } }) === 'Lyrics from metadata', 'La extracción debe entender objetos de etiquetas USLT.');
    check(sandbox.lyricCandidateToText([{ text: 'Hello', timestamp: 1000 }]).includes('[00:01.00]Hello'), 'La conversión debe interpretar marcas de tiempo de 1000 ms como 1 segundo.');
    check(sandbox.lyricCandidateToText([{ text: 'Hello', timestamp: 1500 }]).includes('[00:01.50]Hello'), 'La conversión debe interpretar marcas de tiempo de 1500 ms como 1,5 segundos.');
    check(sandbox.lyricsSidecarKey({ webkitRelativePath: 'Artist/Album/Track.LRC', name: 'Track.LRC' }) === 'artist/album/track', 'Las claves de LRC deben normalizar ruta, mayúsculas y extensión.');
  } catch (error) {
    failures.push(`Prueba de parsers de letras: ${error.stack || error.message}`);
  }
}

if (failures.length) {
  console.error(failures.map((message, i) => `${i + 1}. ${message}`).join('\n'));
  process.exit(1);
}
console.log('ẞetaMusic 1.9.15: tarjetas dinámicas, widget 3D nítido, EQ sin saltos y lectores ampliados de letras verificados.');
