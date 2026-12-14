/* tests/test-midi.cjs — prüft den MIDI-Schreiber ohne Browser */
const fs = require('fs'), path = require('path'), vm = require('vm');

const sandbox = { module: { exports: {} }, exports: {}, console, Blob: function () {}, URL: {} };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'midi.js'), 'utf8'), sandbox);
const MidiFile = sandbox.MidiFile || sandbox.module.exports;

let pass = 0, fail = 0;
const ok = (c, l, e) => { c ? (pass++, console.log('  ✓ ' + l)) : (fail++, console.log('  ✗ ' + l + (e ? ' → ' + e : ''))); };

const bytes = MidiFile.build([
  { name: 'Cantus firmus', channel: 0, program: 52, notes: [{ pitch: 60, start: 0, dur: 4 }, { pitch: 62, start: 4, dur: 4 }, { pitch: 64, start: 8, dur: 4 }] },
  { name: 'Gegenstimme', channel: 1, program: 19, notes: [{ pitch: 72, start: 0, dur: 4 }, { pitch: 69, start: 4, dur: 4 }] }
], 80);

ok(bytes[0] === 0x4D && bytes[1] === 0x54 && bytes[2] === 0x68 && bytes[3] === 0x64, 'Header "MThd" vorhanden');
ok(bytes[4] === 0 && bytes[5] === 0 && bytes[6] === 0 && bytes[7] === 6, 'Header-Länge = 6');
const format = (bytes[8] << 8) | bytes[9];
const ntrks = (bytes[10] << 8) | bytes[11];
const div = (bytes[12] << 8) | bytes[13];
ok(format === 1, 'Format 1 (mehrspurig)', String(format));
ok(ntrks === 2, 'Zwei Spuren', String(ntrks));
ok(div === 480, '480 Ticks pro Viertel', String(div));

// Track-Chunks abzählen
let i = 14, trackCount = 0, totalNoteOn = 0;
while (i < bytes.length) {
  const id = String.fromCharCode(bytes[i], bytes[i + 1], bytes[i + 2], bytes[i + 3]);
  const len = (bytes[i + 4] << 24) | (bytes[i + 5] << 16) | (bytes[i + 6] << 8) | bytes[i + 7];
  if (id === 'MTrk') { trackCount++; }
  for (let j = i + 8; j < i + 8 + len; j++) if ((bytes[j] & 0xF0) === 0x90) totalNoteOn++;
  i += 8 + len;
}
ok(trackCount === 2, 'Zwei MTrk-Chunks', String(trackCount));
ok(totalNoteOn === 5, '5 Note-On-Events (3 CF + 2 Gegenstimme)', String(totalNoteOn));
ok(bytes[bytes.length - 1] === 0x00 && bytes[bytes.length - 2] === 0x2F, 'End-of-Track am Dateiende');

// Tempo-Meta (500000 µs = 120 bpm; bei 80 bpm ≈ 750000)
const idx = bytes.indexOf(0x51);
const mpq = (bytes[idx + 2] << 16) | (bytes[idx + 3] << 8) | bytes[idx + 4];
ok(Math.abs(mpq - Math.round(60000000 / 80)) <= 2, 'Tempo-Meta entspricht 80 BPM', String(mpq));

console.log('\n==== ' + pass + ' bestanden, ' + fail + ' fehlgeschlagen ====');
process.exit(fail ? 1 : 0);
