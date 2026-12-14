/* theory.js — Musiktheorie-Kern des Counterpointer-Klons
 * Reine Logik, keine DOM-Abhängigkeiten. Läuft im Browser (window.Theory) und in Node.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Theory = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ---------- Pitch-Grundlagen ---------- */

  // Buchstabe + Versetzungszeichen je Pitch-Class (C-basiert)
  var LETTER_INDEX = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6]; // C C# D D# E F F# G G# A A# B
  var ACCIDENTAL = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
  var LETTER_NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

  function pcOf(p) { return ((p % 12) + 12) % 12; }
  function octaveOf(p) { return Math.floor(p / 12) - 1; } // MIDI 60 = C4
  function stepOf(p) { return octaveOf(p) * 7 + LETTER_INDEX[pcOf(p)]; }
  function letterOf(p) { return LETTER_NAMES[LETTER_INDEX[pcOf(p)]]; }
  function accidentalOf(p) { return ACCIDENTAL[pcOf(p)]; }

  /** Notenname inkl. Oktave, z.B. 62 -> "D4", 66 -> "F#4" */
  function nameOf(p) {
    return letterOf(p) + (accidentalOf(p) ? '#' : '') + octaveOf(p);
  }
  function parsePitch(name) {
    var m = /^([A-Ga-g])([#b]?)(-?\d)$/.exec(String(name).trim());
    if (!m) throw new Error('Ungültiger Notenname: ' + name);
    var base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1].toUpperCase()];
    var acc = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
    return (parseInt(m[3], 10) + 1) * 12 + base + acc;
  }

  /* ---------- Intervalle ---------- */

  var QUAL = {
    1: { 0: ['P', 1] },
    2: { 0: ['d', 2], 1: ['m', 2], 2: ['M', 2], 3: ['A', 2] },
    3: { 2: ['d', 3], 3: ['m', 3], 4: ['M', 3], 5: ['A', 3] },
    4: { 4: ['d', 4], 5: ['P', 4], 6: ['A', 4] },
    5: { 6: ['d', 5], 7: ['P', 5], 8: ['A', 5] },
    6: { 7: ['d', 6], 8: ['m', 6], 9: ['M', 6], 10: ['A', 6] },
    7: { 9: ['d', 7], 10: ['m', 7], 11: ['M', 7], 12: ['A', 7] },
    8: { 11: ['d', 8], 12: ['P', 8], 13: ['A', 8] }
  };
  var NUM_NAMES = { 1: 'Prime', 2: 'Sekunde', 3: 'Terz', 4: 'Quarte', 5: 'Quinte', 6: 'Sexte', 7: 'Septime', 8: 'Oktave' };

  /** Intervall zwischen zwei Tönen (richtungsunabhängig, auf einfache Intervalle reduziert) */
  function intervalInfo(a, b) {
    var lo = Math.min(a, b), hi = Math.max(a, b);
    var semis = hi - lo;
    var generic = stepOf(hi) - stepOf(lo) + 1;
    var simpleSemis = semis;
    while (generic > 8) { generic -= 7; simpleSemis -= 12; }
    var entry = (QUAL[generic] || {})[simpleSemis] || null;
    var quality = entry ? entry[0] : null;
    var number = entry ? entry[1] : generic;
    return {
      semitones: semis,          // echte Halbtöne (auch über Oktave)
      generic: generic,          // einfaches Stufenintervall
      simpleSemitones: simpleSemis,
      quality: quality,          // P m M d A oder null (unbestimmbar)
      number: number,            // einfache Intervallzahl
      label: entry ? entry[0] + entry[1] : '?',
      german: (entry ? entry[0] : '?') + '. ' + (NUM_NAMES[generic] || generic + 'tel')
    };
  }

  var CONSONANT = { 1: 1, 3: 1, 5: 1, 6: 1, 8: 1 };
  function isConsonance(info) {
    if (!info.quality) return false;
    if (info.quality !== 'P' && info.quality !== 'm' && info.quality !== 'M') return false;
    return !!CONSONANT[info.number];
  }
  function isPerfect(info) {
    return info.quality === 'P' && (info.number === 1 || info.number === 5 || info.number === 8);
  }
  function perfectClass(info) {
    if (!isPerfect(info)) return null;
    if (info.number === 1 || info.number === 8) return 'oct';
    if (info.number === 5) return 'fifth';
    return null;
  }

  /* ---------- Modi ---------- */

  var MODES = {
    ionian: { key: 'ionian', name: 'Ionisch (Dur)', tonicPc: 0, steps: [0, 2, 4, 5, 7, 9, 11], tonicName: 'C' },
    dorian: { key: 'dorian', name: 'Dorisch', tonicPc: 2, steps: [0, 2, 3, 5, 7, 9, 10], tonicName: 'D' },
    phrygian: { key: 'phrygian', name: 'Phrygisch', tonicPc: 4, steps: [0, 1, 3, 5, 7, 8, 10], tonicName: 'E' },
    lydian: { key: 'lydian', name: 'Lydisch', tonicPc: 5, steps: [0, 2, 4, 6, 7, 9, 11], tonicName: 'F' },
    mixolydian: { key: 'mixolydian', name: 'Mixolydisch', tonicPc: 7, steps: [0, 2, 4, 5, 7, 9, 10], tonicName: 'G' },
    aeolian: { key: 'aeolian', name: 'Äolisch (Moll)', tonicPc: 9, steps: [0, 2, 3, 5, 7, 8, 10], tonicName: 'A' }
  };

  function modeScalePcs(modeKey) {
    var m = MODES[modeKey];
    if (!m) return [];
    return m.steps.map(function (s) { return pcOf(m.tonicPc + s); });
  }
  function inMode(pitch, modeKey) {
    return modeScalePcs(modeKey).indexOf(pcOf(pitch)) >= 0;
  }
  /** Skalentöne eines Modus in einem MIDI-Bereich, aufsteigend */
  function scalePitches(modeKey, lo, hi) {
    var out = [], pcs = modeScalePcs(modeKey);
    for (var p = lo; p <= hi; p++) if (pcs.indexOf(pcOf(p)) >= 0) out.push(p);
    return out;
  }

  /* ---------- Species ---------- */

  var SLOTS = { 1: 1, 2: 2, 3: 4, 4: 2, 5: 4 };

  var SPECIES = {
    1: {
      key: 1, name: 'Erste Gattung', sub: 'Note gegen Note (ganze Noten)',
      slots: 1, durations: [4],
      summary: 'Zu jedem Ton des Cantus firmus schreibst du genau eine Note. Alles ist Konsonanz — hier lernst du das Gerüst: Konsonanzen, Parallelen, Melodieführung.',
      checks: 'streng'
    },
    2: {
      key: 2, name: 'Zweite Gattung', sub: 'Zwei Noten gegen eine (halbe Noten)',
      slots: 2, durations: [2, 2],
      summary: 'Zwei Noten pro CF-Ton. Die erste Hälfte eines Taktes ist Konsonanz, die zweite darf Dissonanz sein — aber nur als Durchgangs- oder Wechselnote.',
      checks: 'streng'
    },
    3: {
      key: 3, name: 'Dritte Gattung', sub: 'Vier Noten gegen eine (Viertel)',
      slots: 4, durations: [1, 1, 1, 1],
      summary: 'Vier Noten pro CF-Ton. Konsonanz auf den schweren Zählzeiten (1 und 3), Dissonanzen nur auf 2 und 4 als Durchgang/Wechsel.',
      checks: 'streng'
    },
    4: {
      key: 4, name: 'Vierte Gattung', sub: 'Synkopierte Halbe (Vorhalte)',
      slots: 2, durations: [2, 2],
      summary: 'Halbe Noten mit Synkope. Dissonanzen entstehen als Vorhalt: gehaltene Note, die dissonant wird und schrittweise abwärts aufgelöst wird.',
      checks: 'streng'
    },
    5: {
      key: 5, name: 'Fünfte Gattung', sub: 'Blühende Gegenstimme (Viertel)',
      slots: 4, durations: [1, 1, 1, 1],
      summary: 'Blühende Gegenstimme in Vierteln: schwere Zählzeit konsonant, Dissonanzen als Durchgang/Wechsel. Die Prüfung ist milder, weil viele Figurkombinationen stilistisch vertretbar sind.',
      checks: 'mild'
    }
  };

  /* ---------- Cantus firmi (Fux-Stil, handgeschrieben) ---------- */

  function cf(names) { return names.map(parsePitch); }

  var LIBRARY = [
    { id: 'cf-ion-1', mode: 'ionian', title: 'Ionisch · ruhiger Bogen', notes: cf(['C4', 'D4', 'E4', 'F4', 'G4', 'F4', 'E4', 'D4', 'C4', 'E4', 'D4', 'C4']) },
    { id: 'cf-ion-2', mode: 'ionian', title: 'Ionisch · weiter Ambitus', notes: cf(['C4', 'E4', 'D4', 'F4', 'E4', 'G4', 'F4', 'A4', 'G4', 'F4', 'E4', 'D4', 'C4']) },
    { id: 'cf-dor-1', mode: 'dorian', title: 'Dorisch · klassisch', notes: cf(['D4', 'F4', 'E4', 'D4', 'G4', 'F4', 'A4', 'G4', 'F4', 'E4', 'D4']) },
    { id: 'cf-dor-2', mode: 'dorian', title: 'Dorisch · wellenförmig', notes: cf(['D4', 'E4', 'F4', 'G4', 'A4', 'G4', 'F4', 'E4', 'F4', 'G4', 'F4', 'E4', 'D4']) },
    { id: 'cf-phr-1', mode: 'phrygian', title: 'Phrygisch · schlicht', notes: cf(['E4', 'F4', 'G4', 'A4', 'B4', 'A4', 'G4', 'F4', 'E4', 'G4', 'F4', 'E4']) },
    { id: 'cf-lyd-1', mode: 'lydian', title: 'Lydisch · mit Quarte', notes: cf(['F4', 'G4', 'A4', 'B4', 'A4', 'G4', 'F4', 'A4', 'G4', 'F4', 'E4', 'F4']) },
    { id: 'cf-mix-1', mode: 'mixolydian', title: 'Mixolydisch · Cantus', notes: cf(['G4', 'A4', 'B4', 'C5', 'B4', 'A4', 'G4', 'A4', 'B4', 'A4', 'G4', 'F4', 'G4']) },
    { id: 'cf-aeo-1', mode: 'aeolian', title: 'Äolisch · getragen', notes: cf(['A4', 'C5', 'B4', 'A4', 'E4', 'F4', 'G4', 'A4', 'B4', 'A4', 'B4', 'A4']) }
  ];

  /* ---------- Prüfung des Cantus firmus ---------- */

  function validateCF(melody, modeKey) {
    var issues = [];
    var n = melody.length;
    if (n < 8) issues.push('Cantus firmus zu kurz (min. 8 Töne).');
    if (Math.max.apply(null, melody.map(octaveOf)) > 5) issues.push('Cantus firmus liegt zu hoch.');
    melody.forEach(function (p, i) {
      if (!inMode(p, modeKey)) issues.push('Note ' + (i + 1) + ' (' + nameOf(p) + ') liegt nicht im Modus.');
    });
    if (pcOf(melody[0]) !== MODES[modeKey].tonicPc) issues.push('Cantus firmus beginnt nicht auf der Finalis.');
    if (pcOf(melody[n - 1]) !== MODES[modeKey].tonicPc) issues.push('Cantus firmus endet nicht auf der Finalis.');
    // Höhepunkt: nur ein Gipfel, nicht am Anfang/Ende
    var hi = Math.max.apply(null, melody), lo = Math.min.apply(null, melody);
    var hiCount = melody.filter(function (p) { return p === hi; }).length;
    if (hiCount > 1) issues.push('Cantus firmus hat den Höhepunkt mehrfach.');
    if (melody[n - 1] === hi || melody[0] === hi) issues.push('Höhepunkt liegt auf Anfangs- oder Schlusston.');
    if (hi - lo > 16) issues.push('Ambitus größer als eine Dezime.');
    // Bewegung
    for (var i = 1; i < n; i++) {
      var iv = intervalInfo(melody[i - 1], melody[i]);
      if (iv.semitones === 0) issues.push('Tonwiederholung in Takt ' + (i + 1) + '.');
      if (iv.semitones > 7) issues.push('Sprung größer als eine Quinte in Takt ' + (i + 1) + '.');
      if (iv.quality === 'A' || iv.quality === 'd') issues.push('Tritonus/übermäßiger Sprung in Takt ' + (i + 1) + '.');
      if (iv.semitones >= 5) {
        var nx = i + 1 < n ? melody[i + 1] : null;
        if (nx !== null) {
          var dir1 = Math.sign(melody[i] - melody[i - 1]);
          var dir2 = Math.sign(nx - melody[i]);
          if (dir1 === dir2) issues.push('Zwei Sprünge in gleicher Richtung (Takt ' + (i + 1) + '/)');
          else if (Math.abs(nx - melody[i]) > 2) issues.push('Sprung nicht schrittweise ausgeglichen (Takt ' + (i + 1) + ').');
        }
      }
    }
    // Vorletzter Ton: Schritt zum Schluss
    if (Math.abs(melody[n - 1] - melody[n - 2]) > 2) issues.push('Schluss wird nicht schrittweise erreicht.');
    return issues;
  }

  /* ---------- Zufalls-Cantus-firmus ---------- */

  function makeRng(seed) {
    var s = seed == null ? (Date.now() >>> 0) : (seed >>> 0);
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function generateCF(modeKey, length, seed, register) {
    var rng = makeRng(seed);
    modeKey = MODES[modeKey] ? modeKey : 'dorian';
    length = length || 11;
    var lo = register === 'high' ? 55 : 48;   // G3 bzw. C3
    var hi = register === 'high' ? 74 : 67;   // D5 bzw. G4
    var scale = scalePitches(modeKey, lo, hi);
    var tonicIdx = -1;
    for (var i = 0; i < scale.length; i++) if (pcOf(scale[i]) === MODES[modeKey].tonicPc) { tonicIdx = i; break; }
    if (tonicIdx < 0) return null;

    for (var attempt = 0; attempt < 900; attempt++) {
      var idx = tonicIdx;                      // Startton = Finalis
      var melody = [scale[idx]];
      var lastDir = 0, leapsInRow = 0;
      var guard = 0;
      while (melody.length < length && guard++ < 400) {
        var r = rng();
        var step;
        if (leapsInRow >= 1 && r < 0.85) step = rng() < 0.5 ? -1 : 1;
        else if (r < 0.62) step = rng() < 0.5 ? -1 : 1;
        else if (r < 0.80) step = (rng() < 0.5 ? -1 : 1) * 2;
        else if (r < 0.92) step = (rng() < 0.5 ? -1 : 1) * 3;
        else step = (rng() < 0.5 ? -1 : 1) * 4;
        var next = idx + step;
        if (next < 0 || next >= scale.length) continue;
        var cand = scale[next];
        if (cand === melody[melody.length - 1]) continue;
        var dir = Math.sign(step);
        leapsInRow = Math.abs(step) > 1 ? leapsInRow + 1 : 0;
        if (leapsInRow > 1) { leapsInRow = 0; continue; }
        lastDir = dir;
        idx = next;
        melody.push(cand);
      }
      if (melody.length !== length) continue;
      // Schluss formen: vorletzter Ton = Nachbar der Finalis, letzter = Finalis
      var tonic = scale[tonicIdx];
      melody[length - 1] = tonic;
      var candidates = [tonic + 1, tonic - 1, tonic + 2, tonic - 2].filter(function (p) { return scale.indexOf(p) >= 0; });
      melody[length - 2] = candidates[Math.floor(rng() * candidates.length)];
      if (validateCF(melody, modeKey).length === 0) return melody;
    }
    return null;
  }

  /* ---------- Raster: Taktpositionen ---------- */

  /**
   * Anzahl der Notenpositionen einer Übung.
   * Der Schlusston ist in jeder Gattung eine ganze Note: das letzte Maß hat
   * genau eine Position (Fux-Konvention), alle anderen `slots` Positionen.
   */
  function totalSlots(cfLength, species) {
    var slots = SLOTS[species] || 1;
    if (cfLength <= 0) return 0;
    return (cfLength - 1) * slots + 1;
  }

  /** Taktnummer (0-basiert) zu einer Positionsnummer */
  function measureOfIndex(index, species) {
    var slots = SLOTS[species] || 1;
    return Math.floor(index / slots);
  }

  /** Position innerhalb des Taktes (0-basiert); der Schlusston liegt auf 0 */
  function posOfIndex(index, species) {
    var slots = SLOTS[species] || 1;
    return index % slots;
  }

  /** Übungslinie mit der richtigen Länge und ohne Noten */
  function emptyLine(cfLength, species) {
    var out = new Array(totalSlots(cfLength, species)).fill(null);
    return out;
  }

  /* ---------- Bewertung ---------- */

  function evaluate(ex) {
    var species = parseInt(ex.species, 10) || 1;
    var slots = SLOTS[species] || 1;
    var cf = ex.cf || [];
    var line = ex.line || [];
    var voice = ex.voice === 'lower' ? 'lower' : 'upper';
    var modeKey = ex.mode && MODES[ex.mode] ? ex.mode : null;
    var total = totalSlots(cf.length, species);
    var errors = [];
    var push = function (index, rule, message, severity) {
      errors.push({ index: index, rule: rule, message: message, severity: severity || 'error' });
    };
    var cfAt = function (i) {
      return cf[Math.min(cf.length - 1, measureOfIndex(i, species))];
    };
    var cpAt = function (i) { return line[i] == null ? null : line[i]; };
    var isMeasureStart = function (i) { return posOfIndex(i, species) === 0; };
    var posInMeasure = function (i) { return posOfIndex(i, species); };

    /* --- Vollständigkeit --- */
    var missing = 0;
    for (var i = 0; i < total; i++) if (line[i] == null) missing++;
    if (missing > 0) push(-1, 'incomplete', missing + ' von ' + total + ' Noten fehlen noch.', 'info');

    /* --- Tonmaterial --- */
    for (var i2 = 0; i2 < total; i2++) {
      var p = cpAt(i2);
      if (p == null) continue;
      if (modeKey && !inMode(p, modeKey)) {
        push(i2, 'mode', 'Note ' + nameOf(p) + ' gehört nicht zum Modus (' + MODES[modeKey].name + ').', 'warn');
      }
    }

    /* --- Vertikale Prüfungen --- */
    var vert = [];
    for (var v = 0; v < total; v++) {
      var a = cpAt(v), b = cfAt(v);
      if (a == null || b == null) { vert.push(null); continue; }
      var info = intervalInfo(Math.min(a, b), Math.max(a, b));
      vert.push({
        cp: a, cf: b, info: info, semis: Math.abs(a - b),
        consonant: isConsonance(info),
        perfect: isPerfect(info),
        pclass: perfectClass(info),
        number: info.number
      });
    }

    var upVoiceAt = function (i) {
      var a = cpAt(i), b = cfAt(i);
      if (a == null || b == null) return null;
      return voice === 'upper' ? a : b;
    };
    var lowVoiceAt = function (i) {
      var a = cpAt(i), b = cfAt(i);
      if (a == null || b == null) return null;
      return voice === 'upper' ? b : a;
    };

    // Konsonanz / Dissonanz je Gattung
    for (var v2 = 0; v2 < total; v2++) {
      var V = vert[v2];
      if (!V) continue;
      var pos = posInMeasure(v2);
      var strong = pos === 0;

      if (V.info.quality === null) {
        push(v2, 'unclear', 'Intervall ' + nameOf(V.cp) + '–' + nameOf(V.cf) + ' ist melodisch unklar (übermäßig/vermindert).', 'error');
        continue;
      }

      if (species === 1) {
        if (!V.consonant) push(v2, 'dissonance', 'Dissonanz (' + V.info.label + '): in der ersten Gattung sind nur Konsonanzen erlaubt.', 'error');
        if (V.semis === 0 && v2 !== 0 && v2 !== total - 1) push(v2, 'unison', 'Einklang nur am Anfang und Ende.', 'warn');
      } else if (species === 2) {
        if (strong && !V.consonant) push(v2, 'dissonance-strong', 'Dissonanz (' + V.info.label + ') auf der schweren Zählzeit — hier muss Konsonanz stehen.', 'error');
        if (!strong && !V.consonant && !isPassingOrNeighbor(line, v2)) push(v2, 'dissonance', 'Dissonanz (' + V.info.label + ') ist keine Durchgangs-/Wechselnote.', 'error');
      } else if (species === 3) {
        if ((pos === 0 || pos === 2) && !V.consonant) push(v2, 'dissonance-strong', 'Dissonanz (' + V.info.label + ') auf Zählzeit ' + (pos + 1) + ' — schwere Viertel müssen konsonant sein.', 'error');
        if ((pos === 1 || pos === 3) && !V.consonant && !isPassingOrNeighbor(line, v2)) push(v2, 'dissonance', 'Dissonanz (' + V.info.label + ') ist keine Durchgangs-/Wechselnote.', 'error');
      } else if (species === 4) {
        if (!V.consonant) {
          var held = v2 > 0 && line[v2 - 1] === line[v2];
          var next = v2 + 1 < total ? line[v2 + 1] : null;
          var resolvesDown = next != null && (line[v2] - next === 1 || line[v2] - next === 2);
          if (!held) push(v2, 'suspension-prep', 'Dissonanz (' + V.info.label + ') ohne Vorbereitung — die Note muss gehalten werden (Synkope).', 'error');
          else if (!resolvesDown) push(v2, 'suspension-resolve', 'Vorhalt löst nicht schrittweise abwärts auf.', 'error');
        }
      } else if (species === 5) {
        if (strong && !V.consonant) push(v2, 'dissonance-strong', 'Dissonanz (' + V.info.label + ') auf schwerer Zählzeit.', 'error');
        if (!strong && !V.consonant && !isPassingOrNeighbor(line, v2)) push(v2, 'dissonance', 'Dissonanz (' + V.info.label + ') ist keine Durchgangs-/Wechselnote.', 'warn');
      }
    }

    // Parallelen
    for (var p2 = 1; p2 < total; p2++) {
      var A = vert[p2 - 1], B = vert[p2];
      if (!A || !B) continue;
      if (A.pclass && B.pclass && A.pclass === B.pclass) {
        var msg = B.pclass === 'oct'
          ? 'Parallele Oktaven/Einklänge.'
          : 'Parallele Quinten.';
        push(p2, 'parallel', msg, 'error');
      }
    }

    // Verdeckte (direkte) Quinten/Oktaven: gleiche Richtung, Sprung in der Oberstimme
    for (var d = 1; d < total; d++) {
      var P = vert[d - 1], Q = vert[d];
      if (!P || !Q || !Q.pclass) continue;
      if (P.pclass === Q.pclass) continue; // schon Parallele
      var up0 = upVoiceAt(d - 1), up1 = upVoiceAt(d), lo0 = lowVoiceAt(d - 1), lo1 = lowVoiceAt(d);
      if (up0 == null || lo0 == null) continue;
      var dirUp = Math.sign(up1 - up0), dirLo = Math.sign(lo1 - lo0);
      if (dirUp !== 0 && dirUp === dirLo) {
        if (Math.abs(up1 - up0) > 2) {
          push(d, 'direct', 'Verdeckte ' + (Q.pclass === 'oct' ? 'Oktave' : 'Quinte') + ': beide Stimmen laufen gleich und die Oberstimme springt in die Konsonanz.', 'error');
        }
      }
    }

    // Stimmkreuzung / Abstand / Überlappung
    for (var c = 0; c < total; c++) {
      var Vv = vert[c];
      if (!Vv) continue;
      if (voice === 'upper' && Vv.cp < Vv.cf) push(c, 'cross', 'Stimmkreuzung: die Gegenstimme liegt unter dem Cantus firmus.', 'error');
      if (voice === 'lower' && Vv.cp > Vv.cf) push(c, 'cross', 'Stimmkreuzung: die Gegenstimme liegt über dem Cantus firmus.', 'error');
      if (Vv.semis > 16) push(c, 'spacing', 'Stimmenabstand größer als eine Dezime.', 'warn');
    }

    /* --- Melodische Prüfungen der Gegenstimme --- */
    var seq = [];
    for (var s2 = 0; s2 < total; s2++) if (line[s2] != null) seq.push({ i: s2, p: line[s2] });
    var sameDirRun = 0, prevDir = 0;

    for (var m = 1; m < seq.length; m++) {
      var prev = seq[m - 1], cur = seq[m];
      var semi = Math.abs(cur.p - prev.p);
      var iv = intervalInfo(prev.p, cur.p);
      var dir = Math.sign(cur.p - prev.p);

      if (semi === 0) {
        if (species === 1) push(cur.i, 'repeat', 'Tonwiederholung ist in der ersten Gattung nicht erlaubt.', 'error');
        else if (isMeasureStart(cur.i)) push(cur.i, 'repeat', 'Tonwiederholung auf der schweren Zählzeit.', 'warn');
      }

      if (semi > 12) {
        push(cur.i, 'leap-large', 'Sprung größer als eine Oktave.', 'error');
      } else if (iv.quality === 'A' || iv.quality === 'd') {
        push(cur.i, 'tritone', 'Übermäßiger oder verminderter Sprung (' + iv.label + ') — im strengen Satz nicht erlaubt.', 'error');
      } else if (semi === 11) {
        push(cur.i, 'seventh', 'Große Septime als Sprung — nicht stilgerecht.', 'error');
      } else if (semi === 10) {
        push(cur.i, 'seventh', 'Kleine Septime als Sprung — nur im freien Satz üblich.', 'warn');
      }

      if (semi >= 5) {
        var after = m + 1 < seq.length ? seq[m + 1] : null;
        if (after) {
          var dir2 = Math.sign(after.p - cur.p);
          if (dir2 === dir) push(cur.i, 'leap-recover', 'Sprung wird nicht durch einen Schritt in Gegenrichtung ausgeglichen.', 'error');
          else if (Math.abs(after.p - cur.p) > 2) push(cur.i, 'leap-recover', 'Nach einem Sprung sollte ein Schritt folgen (nicht wieder ein Sprung).', 'warn');
        }
      }

      if (dir !== 0 && dir === prevDir && semi <= 2) {
        sameDirRun++;
        if (sameDirRun >= 4) push(cur.i, 'direction', 'Zu viele Schritte in gleicher Richtung — die Melodie verliert ihr Gleichgewicht.', 'warn');
      } else {
        sameDirRun = 0;
      }
      if (semi <= 2) prevDir = dir; else prevDir = 0;
    }

    /* --- Höhepunkt ---
     * Der Höhepunkt wird nur im Inneren der Linie beurteilt: Anfangs- und
     * Schlusston sind durch die Satzregeln festgelegt und zählen nicht als Gipfel.
     */
    if (seq.length > 2) {
      var inner = seq.slice(1, seq.length - 1);
      var pitches = seq.map(function (o) { return o.p; });
      var innerPitches = inner.map(function (o) { return o.p; });
      var maxP = Math.max.apply(null, innerPitches);
      var minP = Math.min.apply(null, pitches);
      var maxIdx = inner.filter(function (o) { return o.p === maxP; });
      if (maxIdx.length > 1) {
        push(maxIdx[1].i, 'climax', 'Der höchste Ton (' + nameOf(maxP) + ') wird mehrfach erreicht — der Höhepunkt muss einmalig sein.', 'error');
      }
      if (Math.max.apply(null, pitches) - minP > 16) push(-1, 'ambitus', 'Ambitus größer als eine Dezime.', 'warn');
    }

    /* --- Anfang und Schluss --- */
    if (line[0] != null) {
      var first = vert[0];
      if (first && !first.perfect) {
        push(0, 'start', 'Der erste Ton muss eine perfekte Konsonanz bilden (Einklang, Quinte oder Oktave).', 'error');
      }
    }
    var lastIdx = total - 1;
    if (line[lastIdx] != null) {
      var lastV = vert[lastIdx];
      if (lastV) {
        var cls = lastV.pclass;
        if (cls !== 'oct' && !(lastV.semis === 12 || lastV.semis === 0)) {
          push(lastIdx, 'end', 'Der Schluss muss Oktave oder Einklang mit dem Cantus firmus sein.', 'error');
        }
      }
      if (line[lastIdx - 1] != null) {
        var stepToEnd = Math.abs(line[lastIdx] - line[lastIdx - 1]);
        if (stepToEnd > 2) push(lastIdx, 'end-step', 'Der Schluss wird nicht schrittweise erreicht.', 'warn');
      }
    }

    /* --- Stimmumfang --- */
    seq.forEach(function (o) {
      if (voice === 'upper' && (o.p < 55 || o.p > 81)) push(o.i, 'range', 'Note liegt außerhalb des üblichen Diskant-/Sopranumfangs (G3–A5).', 'warn');
      if (voice === 'lower' && (o.p < 40 || o.p > 64)) push(o.i, 'range', 'Note liegt außerhalb des üblichen Alt-/Tenorumfangs (E2–E4).', 'warn');
    });

    /* --- Sortierung / Zusammenfassung --- */
    var errOnly = errors.filter(function (e) { return e.severity === 'error'; });
    return {
      errors: errors,
      errorCount: errOnly.length,
      warnCount: errors.filter(function (e) { return e.severity === 'warn'; }).length,
      missing: missing,
      total: total,
      perfect: missing === 0 && errOnly.length === 0,
      verticals: vert
    };
  }

  /** Prüft, ob die Note an Index i eine Durchgangs- oder Wechselnote ist */
  function isPassingOrNeighbor(line, i) {
    var prev = i - 1 >= 0 ? line[i - 1] : null;
    var cur = line[i];
    var next = i + 1 < line.length ? line[i + 1] : null;
    if (cur == null) return false;
    var step = function (a, b) { return b != null && a != null && Math.abs(b - a) <= 2; };
    if (prev == null || next == null) return false;
    var passing = step(prev, cur) && step(cur, next) &&
      Math.sign(cur - prev) === Math.sign(next - cur);
    var neighbor = step(prev, cur) && next === prev;
    var neighbor2 = step(cur, next) && prev === next;
    return passing || neighbor || neighbor2;
  }

  return {
    LETTER_NAMES: LETTER_NAMES,
    MODES: MODES,
    SPECIES: SPECIES,
    SLOTS: SLOTS,
    LIBRARY: LIBRARY,
    pcOf: pcOf,
    octaveOf: octaveOf,
    stepOf: stepOf,
    letterOf: letterOf,
    accidentalOf: accidentalOf,
    nameOf: nameOf,
    parsePitch: parsePitch,
    intervalInfo: intervalInfo,
    isConsonance: isConsonance,
    isPerfect: isPerfect,
    perfectClass: perfectClass,
    modeScalePcs: modeScalePcs,
    scalePitches: scalePitches,
    inMode: inMode,
    validateCF: validateCF,
    generateCF: generateCF,
    emptyLine: emptyLine,
    totalSlots: totalSlots,
    measureOfIndex: measureOfIndex,
    posOfIndex: posOfIndex,
    isPassingOrNeighbor: isPassingOrNeighbor,
    evaluate: evaluate
  };
});
