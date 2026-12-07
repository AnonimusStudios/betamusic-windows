/* ẞetaMusic Offline Metadata Reader
 * Local, self-contained reader for common embedded audio tags.
 * Supports ID3v2/v1 (MP3 and tagged WAV), FLAC Vorbis comments/pictures,
 * Ogg Vorbis/Opus comments, and common MP4/M4A atoms.
 * No network requests, external scripts, or runtime dependencies.
 */
(function (root) {
  'use strict';

  const MAX_HEAD = 16 * 1024 * 1024;
  const MAX_TAIL = 8 * 1024 * 1024;
  const decoder = typeof TextDecoder !== 'undefined' ? new TextDecoder() : null;
  const latinDecoder = typeof TextDecoder !== 'undefined' ? new TextDecoder('iso-8859-1') : null;

  function text(bytes, encoding = 3) {
    if (!bytes || !bytes.length) return '';
    let value = '';
    try {
      const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
      if (encoding === 1) {
        const utf16 = data.length >= 2 && data[0] === 0xFF && data[1] === 0xFE ? 'utf-16le' : 'utf-16be';
        value = decoder ? new TextDecoder(utf16).decode(data.subarray(data[0] === 0xFF || data[0] === 0xFE ? 2 : 0)) : '';
      } else if (encoding === 2) {
        value = decoder ? new TextDecoder('utf-16be').decode(data) : '';
      } else if (encoding === 0) {
        value = latinDecoder ? latinDecoder.decode(data) : Array.from(data, b => String.fromCharCode(b)).join('');
      } else {
        value = decoder ? decoder.decode(data) : Array.from(data, b => String.fromCharCode(b)).join('');
      }
    } catch { value = ''; }
    return value.replace(/\u0000+$/g, '').replace(/^\uFEFF/, '').trim();
  }

  function ascii(bytes, start, length) {
    let out = '';
    for (let i = start; i < Math.min(bytes.length, start + length); i++) out += String.fromCharCode(bytes[i]);
    return out;
  }
  function u32be(b, p) { return (((b[p] || 0) * 0x1000000) + ((b[p + 1] || 0) << 16) + ((b[p + 2] || 0) << 8) + (b[p + 3] || 0)) >>> 0; }
  function u32le(b, p) { return (((b[p + 3] || 0) * 0x1000000) + ((b[p + 2] || 0) << 16) + ((b[p + 1] || 0) << 8) + (b[p] || 0)) >>> 0; }
  function syncSafe(b, p) { return ((b[p] & 0x7F) << 21) | ((b[p + 1] & 0x7F) << 14) | ((b[p + 2] & 0x7F) << 7) | (b[p + 3] & 0x7F); }
  function dataBlob(bytes, mime) {
    if (!bytes || !bytes.length) return null;
    return { format: mime || 'image/jpeg', data: bytes };
  }
  function deUnsynchronise(bytes) {
    const out = new Uint8Array(bytes.length);
    let n = 0;
    for (let i = 0; i < bytes.length; i++) {
      out[n++] = bytes[i];
      if (bytes[i] === 0xFF && bytes[i + 1] === 0x00) i++;
    }
    return out.subarray(0, n);
  }
  function zeroTerminator(bytes, start, encoding) {
    if (encoding === 1 || encoding === 2) {
      for (let i = start; i + 1 < bytes.length; i += 2) if (bytes[i] === 0 && bytes[i + 1] === 0) return i;
    } else {
      for (let i = start; i < bytes.length; i++) if (bytes[i] === 0) return i;
    }
    return bytes.length;
  }
  function splitText(bytes, start, encoding) {
    const end = zeroTerminator(bytes, start, encoding);
    const step = encoding === 1 || encoding === 2 ? 2 : 1;
    return { value: text(bytes.subarray(start, end), encoding), next: Math.min(bytes.length, end + step) };
  }
  function applyTextTag(tags, id, value) {
    if (!value) return;
    const fields = {
      TIT2: 'title', TT2: 'title', TPE1: 'artist', TP1: 'artist', TPE2: 'albumartist',
      TALB: 'album', TAL: 'album', TCON: 'genre', TCO: 'genre', TRCK: 'track', TRK: 'track',
      TPOS: 'disc', TP1: 'artist', TDRC: 'year', TYER: 'year', TYE: 'year',
      TCOM: 'composer', TBPM: 'bpm'
    };
    const key = fields[id];
    if (key && !tags[key]) tags[key] = value;
  }
  function parseId3(bytes, tags) {
    if (ascii(bytes, 0, 3) !== 'ID3' || bytes.length < 10) return 0;
    const major = bytes[3], flags = bytes[5] || 0;
    let size = Math.min(syncSafe(bytes, 6), bytes.length - 10);
    if (size <= 0) return 10;
    let body = bytes.subarray(10, 10 + size);
    if (flags & 0x80) body = deUnsynchronise(body);
    let p = (flags & 0x40) ? (major === 3 ? 4 : major === 4 ? syncSafe(body, 0) + 4 : 0) : 0;
    if (p < 0 || p > body.length) p = 0;
    while (p + (major === 2 ? 6 : 10) <= body.length) {
      const headerSize = major === 2 ? 6 : 10;
      const id = ascii(body, p, major === 2 ? 3 : 4);
      if (!id || /^\x00+$/.test(id)) break;
      let frameSize = major === 2
        ? ((body[p + 3] << 16) | (body[p + 4] << 8) | body[p + 5])
        : (major === 4 ? syncSafe(body, p + 4) : u32be(body, p + 4));
      if (!frameSize || p + headerSize + frameSize > body.length) break;
      const frame = body.subarray(p + headerSize, p + headerSize + frameSize);
      p += headerSize + frameSize;
      const canonical = major === 2 ? ({ TT2: 'TT2', TP1: 'TP1', TAL: 'TAL', TCO: 'TCO', TRK: 'TRK', TYE: 'TYE', PIC: 'PIC' }[id] || id) : id;
      if (canonical[0] === 'T' && canonical !== 'TXXX' && frame.length > 1) {
        const value = text(frame.subarray(1), frame[0]).split('\u0000')[0];
        applyTextTag(tags, canonical, value);
      } else if (id === 'TXXX' && frame.length > 2) {
        const split = splitText(frame, 1, frame[0]);
        const value = text(frame.subarray(split.next), frame[0]);
        const desc = split.value.toLowerCase().replace(/\s+/g, '_');
        if (desc.includes('replaygain_track_gain')) tags.replaygain_track_gain = value;
        else if (desc.includes('replaygain_album_gain')) tags.replaygain_album_gain = value;
      } else if ((id === 'APIC' || id === 'PIC') && frame.length > 8 && !tags.picture) {
        const encoding = frame[0];
        let offset = 1, mime = 'image/jpeg';
        if (id === 'PIC') {
          const fmt = ascii(frame, offset, 3).toUpperCase(); offset += 3;
          mime = fmt === 'PNG' ? 'image/png' : fmt === 'JPG' || fmt === 'JPEG' ? 'image/jpeg' : 'image/jpeg';
        } else {
          const mimeEnd = zeroTerminator(frame, offset, 0);
          const mimeValue = ascii(frame, offset, mimeEnd - offset);
          if (mimeValue) mime = mimeValue.toLowerCase().startsWith('image/') ? mimeValue : `image/${mimeValue.toLowerCase()}`;
          offset = mimeEnd + 1;
        }
        offset++; // picture type
        offset = splitText(frame, offset, encoding).next;
        if (offset < frame.length) tags.picture = dataBlob(frame.subarray(offset), mime);
      } else if (id === 'USLT' && frame.length > 6) {
        const split = splitText(frame, 4, frame[0]);
        tags.lyrics = text(frame.subarray(split.next), frame[0]);
      } else if (id === 'SYLT' && frame.length > 8 && !tags.lyrics) {
        const split = splitText(frame, 6, frame[0]);
        const items = [];
        let q = split.next;
        while (q < frame.length) {
          const line = splitText(frame, q, frame[0]);
          q = line.next;
          if (q + 4 > frame.length) break;
          const ms = u32be(frame, q); q += 4;
          if (line.value) items.push({ text: line.value, timestamp: ms });
        }
        if (items.length) tags.SYLT = items;
      }
    }
    return 10 + size;
  }
  function parseId3v1(bytes, tags) {
    if (bytes.length < 128) return;
    const p = bytes.length - 128;
    if (ascii(bytes, p, 3) !== 'TAG') return;
    const fields = [['title', 3, 30], ['artist', 33, 30], ['album', 63, 30], ['year', 93, 4]];
    for (const [key, start, len] of fields) if (!tags[key]) tags[key] = text(bytes.subarray(p + start, p + start + len), 0);
    if (!tags.track && bytes[p + 125] === 0 && bytes[p + 126]) tags.track = String(bytes[p + 126]);
  }
  function pictureFromFlacBlock(block) {
    try {
      let p = 0;
      const type = u32be(block, p); p += 4;
      const mimeLen = u32be(block, p); p += 4;
      const mime = text(block.subarray(p, p + mimeLen), 0) || 'image/jpeg'; p += mimeLen;
      const descLen = u32be(block, p); p += 4 + descLen;
      p += 16; // width, height, color depth, indexed colors
      const imageLen = u32be(block, p); p += 4;
      if (!imageLen || p + imageLen > block.length) return null;
      return dataBlob(block.subarray(p, p + imageLen), mime);
    } catch { return null; }
  }
  function parseVorbisComments(bytes, tags) {
    try {
      let p = 0;
      if (ascii(bytes, 0, 7) === 'OpusTag') p = 8;
      else if (bytes.length >= 8 && ascii(bytes, 0, 7) === '\x03vorbis') p = 7;
      const vendorLength = u32le(bytes, p); p += 4 + vendorLength;
      const count = Math.min(u32le(bytes, p), 5000); p += 4;
      for (let i = 0; i < count && p + 4 <= bytes.length; i++) {
        const len = u32le(bytes, p); p += 4;
        if (!len || p + len > bytes.length) break;
        const entry = text(bytes.subarray(p, p + len), 3); p += len;
        const eq = entry.indexOf('='); if (eq < 1) continue;
        const key = entry.slice(0, eq).toUpperCase(), value = entry.slice(eq + 1);
        if (key === 'METADATA_BLOCK_PICTURE' && !tags.picture) {
          try { const binary = Uint8Array.from(atob(value), c => c.charCodeAt(0)); tags.picture = pictureFromFlacBlock(binary); } catch {}
        } else if (key === 'COVERART' && !tags.picture) {
          try { const binary = Uint8Array.from(atob(value), c => c.charCodeAt(0)); tags.picture = dataBlob(binary, 'image/jpeg'); } catch {}
        } else if (key === 'LYRICS' || key === 'UNSYNCEDLYRICS') tags.lyrics = tags.lyrics || value;
        else if (key === 'REPLAYGAIN_TRACK_GAIN') tags.replaygain_track_gain = value;
        else if (key === 'REPLAYGAIN_ALBUM_GAIN') tags.replaygain_album_gain = value;
        else if (key === 'TRACKNUMBER') tags.track = tags.track || value;
        else if (key === 'DISCNUMBER') tags.disc = tags.disc || value;
        else {
          const map = { TITLE: 'title', ARTIST: 'artist', ALBUM: 'album', ALBUMARTIST: 'albumartist', GENRE: 'genre', DATE: 'year', YEAR: 'year', COMPOSER: 'composer' };
          if (map[key] && !tags[map[key]]) tags[map[key]] = value;
        }
      }
    } catch {}
  }
  function parseFlac(bytes, tags) {
    if (ascii(bytes, 0, 4) !== 'fLaC') return;
    let p = 4, blocks = 0;
    while (p + 4 <= bytes.length && blocks++ < 128) {
      const header = bytes[p], type = header & 0x7F, len = (bytes[p + 1] << 16) | (bytes[p + 2] << 8) | bytes[p + 3];
      p += 4;
      if (!len || p + len > bytes.length) break;
      const block = bytes.subarray(p, p + len);
      if (type === 4) parseVorbisComments(block, tags);
      else if (type === 6 && !tags.picture) tags.picture = pictureFromFlacBlock(block);
      p += len;
      if (header & 0x80) break;
    }
  }
  function parseOgg(bytes, tags) {
    if (ascii(bytes, 0, 4) !== 'OggS') return;
    let p = 0, packet = [], packetCount = 0, pages = 0;
    while (p + 27 <= bytes.length && pages++ < 200) {
      if (ascii(bytes, p, 4) !== 'OggS') { p++; continue; }
      const segments = bytes[p + 26];
      if (p + 27 + segments > bytes.length) break;
      const table = p + 27, dataStart = table + segments;
      let cursor = dataStart;
      for (let i = 0; i < segments; i++) {
        const size = bytes[table + i];
        if (cursor + size > bytes.length) return;
        packet.push(bytes.subarray(cursor, cursor + size)); cursor += size;
        if (size < 255) {
          const length = packet.reduce((n, part) => n + part.length, 0);
          const merged = new Uint8Array(length); let at = 0;
          for (const part of packet) { merged.set(part, at); at += part.length; }
          packet = [];
          if (packetCount++ === 1 || ascii(merged, 0, 8) === 'OpusTags') parseVorbisComments(merged, tags);
        }
      }
      p = cursor;
      if (tags.title || tags.picture) break;
    }
  }
  function boxList(bytes, start, end, depth, visitor) {
    if (depth > 8) return;
    let p = start;
    while (p + 8 <= end) {
      let size = u32be(bytes, p), header = 8;
      const type = ascii(bytes, p + 4, 4);
      if (size === 1 && p + 16 <= end) { size = Number((BigInt(u32be(bytes, p + 8)) << 32n) | BigInt(u32be(bytes, p + 12))); header = 16; }
      else if (size === 0) size = end - p;
      if (!size || size < header || p + size > end) break;
      const payload = p + header, stop = p + size;
      if (visitor(type, payload, stop, depth) === false) return;
      p = stop;
    }
  }
  function parseMp4Region(bytes, tags) {
    const moovIndex = indexOfBytes(bytes, [0x6D, 0x6F, 0x6F, 0x76]);
    if (moovIndex < 4) return false;
    const start = moovIndex - 4, size = u32be(bytes, start), end = Math.min(bytes.length, start + size);
    if (size < 8 || end < start + size) return false;
    const containers = new Set(['moov', 'udta', 'trak', 'mdia', 'minf', 'stbl', 'edts', 'ilst']);
    function walk(a, b, depth) {
      boxList(bytes, a, b, depth, (type, payload, stop, level) => {
        if (type === 'meta') { walk(payload + 4, stop, level + 1); return; }
        if (type === 'data' && level > 0) return;
        if (containers.has(type)) { walk(payload, stop, level + 1); return; }
        const itemMap = { '\u00A9nam': 'title', '\u00A9ART': 'artist', '\u00A9alb': 'album', '\u00A9gen': 'genre', '\u00A9day': 'year', '\u00A9wrt': 'composer', 'aART': 'albumartist' };
        const key = itemMap[type];
        if (key || type === 'covr' || type === 'trkn' || type === 'disk' || type === '\u00A9lyr') {
          boxList(bytes, payload, stop, level + 1, (child, dataStart, dataEnd) => {
            if (child !== 'data' || dataEnd - dataStart < 8) return;
            const kind = u32be(bytes, dataStart) & 0xFFFFFF, content = bytes.subarray(dataStart + 8, dataEnd);
            if (key && !tags[key]) tags[key] = text(content, 3);
            else if (type === 'covr' && !tags.picture) tags.picture = dataBlob(content, kind === 14 ? 'image/png' : 'image/jpeg');
            else if (type === 'trkn' && content.length >= 6) tags.track = String((content[2] << 8) | content[3]);
            else if (type === 'disk' && content.length >= 6) tags.disc = String((content[2] << 8) | content[3]);
            else if (type === '\u00A9lyr') tags.lyrics = tags.lyrics || text(content, 0);
          });
          // Do not abort the parent box loop: subsequent ilst items contain artist,
          // album, track and cover data and must all be visited.
        }
      });
    }
    walk(start + 8, end, 0);
    return true;
  }
  function indexOfBytes(haystack, needle) {
    outer: for (let i = 0; i <= haystack.length - needle.length; i++) {
      for (let j = 0; j < needle.length; j++) if (haystack[i + j] !== needle[j]) continue outer;
      return i;
    }
    return -1;
  }
  function parseWav(bytes, tags) {
    if (ascii(bytes, 0, 4) !== 'RIFF' || ascii(bytes, 8, 4) !== 'WAVE') return;
    let p = 12, count = 0;
    while (p + 8 <= bytes.length && count++ < 1000) {
      const id = ascii(bytes, p, 4), len = u32le(bytes, p + 4), start = p + 8, end = start + len;
      if (end > bytes.length) break;
      if (id === 'LIST' && ascii(bytes, start, 4) === 'INFO') {
        let q = start + 4;
        while (q + 8 <= end) {
          const k = ascii(bytes, q, 4), n = u32le(bytes, q + 4), v = text(bytes.subarray(q + 8, q + 8 + n), 0);
          const map = { INAM: 'title', IART: 'artist', IPRD: 'album', IGNR: 'genre', ICRD: 'year' };
          if (map[k] && !tags[map[k]]) tags[map[k]] = v;
          q += 8 + n + (n & 1);
        }
      } else if (id === 'id3 ' && !tags.picture) parseId3(bytes.subarray(start, end), tags);
      p = end + (len & 1);
    }
  }
  async function readBlob(file, start, end) {
    const part = file.slice(start, end);
    return new Uint8Array(await part.arrayBuffer());
  }
  async function readFile(file) {
    const size = Number(file && file.size) || 0;
    if (!file || typeof file.slice !== 'function' || size <= 0) return {};
    const head = await readBlob(file, 0, Math.min(size, MAX_HEAD));
    const tags = {};
    const signature = ascii(head, 0, 4);
    if (signature === 'fLaC') parseFlac(head, tags);
    else if (signature === 'OggS') parseOgg(head, tags);
    else if (signature === 'RIFF') parseWav(head, tags);
    else parseId3(head, tags);
    if (!tags.title || !tags.artist || !tags.album) {
      const tail = size > MAX_HEAD ? await readBlob(file, Math.max(MAX_HEAD, size - MAX_TAIL), size) : head;
      if (tail !== head) parseId3v1(tail, tags);
      else parseId3v1(head, tags);
    }
    if (!tags.picture && (ascii(head, 4, 4) === 'ftyp' || /\.(?:m4a|mp4|m4b)$/i.test(String(file.name || '')))) {
      const foundMoovInHead = parseMp4Region(head, tags);
      // Fast-start MP4s keep moov near the beginning; many files place it at EOF.
      // In that case the tail must be examined even when the head contains no moov atom.
      if (!foundMoovInHead && size > head.length) {
        const tail = await readBlob(file, Math.max(0, size - MAX_TAIL), size);
        parseMp4Region(tail, tags);
      }
    }
    return tags;
  }

  function Reader(file) { this.file = file; this.tagsToRead = null; }
  Reader.prototype.setTagsToRead = function (fields) { this.tagsToRead = Array.isArray(fields) ? fields.slice() : null; return this; };
  Reader.prototype.read = function (callbacks) {
    const onSuccess = typeof callbacks?.onSuccess === 'function' ? callbacks.onSuccess : function () {};
    const onError = typeof callbacks?.onError === 'function' ? callbacks.onError : function () {};
    readFile(this.file).then(tags => onSuccess({ type: 'OFFLINE', tags })).catch(error => onError({ type: 'offline-reader', info: error?.message || String(error) }));
  };

  root.jsmediatags = root.jsmediatags || { Reader };
  root.BetaMusicOfflineMetadataReader = { Reader, readFile };
})(typeof window !== 'undefined' ? window : globalThis);
