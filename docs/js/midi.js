/* midi.js — minimaler Standard-MIDI-Datei-Schreiber (Format 1, 2 Spuren) */
var MidiFile = (function () {
  'use strict';
  var PPQ = 480;

  function vlq(n) {
    var bytes = [n & 0x7f];
    n >>= 7;
    while (n > 0) {
      bytes.unshift((n & 0x7f) | 0x80);
      n >>= 7;
    }
    return bytes;
  }
  function str(s) { return Array.prototype.map.call(s, function (c) { return c.charCodeAt(0) & 0xff; }); }
  function u32(n) { return [(n >> 24) & 0xff, (n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff]; }
  function u16(n) { return [(n >> 8) & 0xff, n & 0xff]; }

  /** track: { name, channel, program, notes: [{pitch, start, dur}] } — Zeiten in Beats */
  function buildTrack(track, bpm, beatsPerMeasure) {
    var bytes = [];
    function push(arr) { bytes = bytes.concat(arr); }
    function event(delta, data) { push(vlq(delta)); push(data); }

    push([0xff, 0x03]); // Track-Name
    push(vlq(track.name.length));
    push(str(track.name));

    if (track.channel === 0) {
      var mpq = Math.round(60000000 / bpm);
      push(vlq(0)); push([0xff, 0x51, 0x03, (mpq >> 16) & 0xff, (mpq >> 8) & 0xff, mpq & 0xff]);
      // Taktangabe 4/4
      push(vlq(0)); push([0xff, 0x58, 0x04, 4, 2, 24, 8]);
    }
    event(0, [0xc0 | track.channel, track.program & 0x7f]);

    var events = [];
    track.notes.forEach(function (n) {
      events.push({ t: Math.round(n.start * PPQ), type: 'on', pitch: n.pitch });
      events.push({ t: Math.round((n.start + n.dur) * PPQ) - 1, type: 'off', pitch: n.pitch });
    });
    events.sort(function (a, b) { return a.t - b.t || (a.type === 'off' ? -1 : 1); });

    var last = 0;
    events.forEach(function (e) {
      var delta = Math.max(0, e.t - last);
      last = e.t;
      event(delta, [e.type === 'on' ? (0x90 | track.channel) : (0x80 | track.channel), e.pitch & 0x7f, e.type === 'on' ? 78 : 0]);
    });
    push(vlq(0)); push([0xff, 0x2f, 0x00]);
    return bytes;
  }

  /** tracks: siehe buildTrack; bpm: Zahl; Rückgabe: Uint8Array */
  function build(tracks, bpm) {
    var chunks = [];
    chunks = chunks.concat(str('MThd'));
    chunks = chunks.concat(u32(6));
    chunks = chunks.concat(u16(1));            // Format 1
    chunks = chunks.concat(u16(tracks.length));
    chunks = chunks.concat(u16(PPQ));
    tracks.forEach(function (t) {
      var data = buildTrack(t, bpm);
      chunks = chunks.concat(str('MTrk'));
      chunks = chunks.concat(u32(data.length));
      chunks = chunks.concat(data);
    });
    return new Uint8Array(chunks);
  }

  function download(filename, bytes) {
    var blob = new Blob([bytes], { type: 'audio/midi' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 400);
  }

  return { build: build, download: download, PPQ: PPQ };
})();
