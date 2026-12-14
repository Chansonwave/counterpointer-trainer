/* tests/test-theory.js — Selbsttest der Regel-Engine (node tests/test-theory.js) */
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'theory.js'), 'utf8');
const sandbox = { module: { exports: {} }, exports: {}, console };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(src, sandbox);
const T = sandbox.module.exports;
let pass = 0, fail = 0;
function ok(cond, label, extra) {
  if (cond) { pass++; console.log('  ✓ ' + label); }
  else { fail++; console.log('  ✗ ' + label + (extra ? '  → ' + extra : '')); }
}
function rules(res) { return res.errors.map(e => e.rule); }
function has(res, rule) { return rules(res).includes(rule); }

/* ---------- Pitch/Intervall-Grundlagen ---------- */
console.log('\n[Pitch & Intervalle]');
ok(T.nameOf(60) === 'C4', 'MIDI 60 = C4', T.nameOf(60));
ok(T.nameOf(66) === 'F#4', 'MIDI 66 = F#4', T.nameOf(66));
ok(T.parsePitch('D4') === 62, 'parse D4 = 62', T.parsePitch('D4'));
ok(T.parsePitch('F#4') === 66, 'parse F#4 = 66', T.parsePitch('F#4'));
ok(T.intervalInfo(60, 67).label === 'P5', 'C4–G4 = P5', T.intervalInfo(60, 67).label);
ok(T.intervalInfo(60, 72).label === 'P8', 'C4–C5 = P8', T.intervalInfo(60, 72).label);
ok(T.intervalInfo(60, 79).label === 'P5', 'C4–G5 = P12 → P5', T.intervalInfo(60, 79).label);
ok(T.intervalInfo(62, 65).label === 'm3', 'D4–F4 = m3', T.intervalInfo(62, 65).label);
ok(T.intervalInfo(60, 66).label === 'A4', 'C4–F#4 = A4 (Tritonus)', T.intervalInfo(60, 66).label);
ok(T.isConsonance(T.intervalInfo(60, 65)) === false, 'C4–F4 (P4) dissonant im zweistimmigen Satz', String(T.isConsonance(T.intervalInfo(60, 65))));
ok(T.isConsonance(T.intervalInfo(64, 65)) === false, 'E4–F4 (m2) dissonant', T.isConsonance(T.intervalInfo(64, 65)));
ok(T.isPerfect(T.intervalInfo(60, 67)) === true, 'P5 perfekt', '');
ok(T.perfectClass(T.intervalInfo(60, 72)) === 'oct', 'P8 → Klasse oct', '');
ok(T.perfectClass(T.intervalInfo(60, 79)) === 'fifth', 'P12 → Klasse fifth', '');

/* ---------- Library-CFs ---------- */
console.log('\n[Cantus firmi der Bibliothek]');
T.LIBRARY.forEach(entry => {
  const issues = T.validateCF(entry.notes, entry.mode);
  ok(issues.length === 0, entry.title + ' (' + entry.notes.length + ' Töne)', issues.join(' | '));
});

/* ---------- Generator ---------- */
console.log('\n[Zufalls-Cantus-firmus]');
let genOk = 0, genBad = [];
['ionian', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'aeolian'].forEach((mode, mi) => {
  for (let s = 0; s < 6; s++) {
    const m = T.generateCF(mode, 11 + (s % 4), 1000 + mi * 37 + s);
    if (!m) { genBad.push(mode + ' #' + s + ': null'); continue; }
    const issues = T.validateCF(m, mode);
    if (issues.length) genBad.push(mode + ' #' + s + ': ' + issues.join('; '));
    else genOk++;
  }
});
ok(genOk >= 30, genOk + '/36 generierte CFs regelkonform', genBad.slice(0, 5).join(' | '));

/* ---------- Bewertung: erste Gattung ---------- */
console.log('\n[Erste Gattung: Regelprüfung]');

// CF in C (12 Töne), Gegenstimme eine Quinte/Oktave darüber
const cfC = T.LIBRARY[0].notes; // C4 D4 E4 F4 G4 F4 E4 D4 C4 E4 D4 C4
function base(species, mode, voice) {
  return { species, mode, cf: cfC, voice: voice || 'upper', line: T.emptyLine(cfC.length, species) };
}

// 1) Parallelquinten müssen erkannt werden
let ex = base(1, 'ionian');
// CF: C4 D4 ... Gegenstimme: G4 A4 (Quinten parallel)
ex.line[0] = 67; ex.line[1] = 69;
let r = T.evaluate(ex);
ok(has(r, 'parallel'), 'Parallele Quinten werden gemeldet', rules(r).join(','));
ok(r.errors.some(e => e.rule === 'parallel' && e.index === 1), 'Parallele an Index 1 lokalisiert', JSON.stringify(r.errors.filter(e => e.rule === 'parallel')));

// 2) Paralleloktaven
ex = base(1, 'ionian');
ex.line[0] = 72; ex.line[1] = 74; // C5 über C4, D5 über D4
r = T.evaluate(ex);
ok(r.errors.some(e => e.rule === 'parallel' && e.key === 'rule.parallelOct'), 'Parallele Oktaven werden gemeldet', rules(r).join(','));

// 3) Dissonanz in 1. Gattung
ex = base(1, 'ionian');
ex.line[0] = 72; ex.line[1] = 74; ex.line[2] = 76; // E5 über E4 = P8, dann F5 über F4 = P8 ...
ex.line[1] = 73; // C#5 über D4 wäre A4
r = T.evaluate(ex);
ok(has(r, 'dissonance') || has(r, 'unclear'), 'Dissonanz wird gemeldet', rules(r).join(','));

// 4) Verdeckte Quinte: Oberstimme springt, beide gleich gerichtet
ex = base(1, 'ionian');
ex.line[0] = 67;      // G4 über C4 = P5 (erlaubter Anfang)
ex.line[1] = 72;      // C5 über D4 = m7 → dissonant; nutzen wir für Sprungtest
ex.line[0] = 64;      // E4 über C4 = M3 ... Anfang muss perfekt sein → wird separat gemeldet
ex.line[1] = 69;      // A4 über D4 = P5, Oberstimme sprang E4→A4 (P4) → verdeckte Quinte?
r = T.evaluate(ex);
ok(has(r, 'direct'), 'Verdeckte Quinte bei Sprung in der Oberstimme', rules(r).join(','));

// 5) Ungültiger Anfang
ex = base(1, 'ionian');
ex.line[0] = 64; // M3
r = T.evaluate(ex);
ok(has(r, 'start'), 'Nicht-perfekter Anfang wird gemeldet', rules(r).join(','));

// 6) Falscher Schluss
ex = base(1, 'ionian');
ex.line[ex.line.length - 1] = 64; // E4 über C4 = M3
r = T.evaluate(ex);
ok(has(r, 'end'), 'Nicht-oktavierter Schluss wird gemeldet', rules(r).join(','));

// 7) Tonwiederholung in 1. Gattung
ex = base(1, 'ionian');
ex.line[0] = 67; ex.line[1] = 67;
r = T.evaluate(ex);
ok(has(r, 'repeat'), 'Tonwiederholung in 1. Gattung gemeldet', rules(r).join(','));

// 8) Sprung ohne Ausgleich
ex = base(1, 'ionian');
ex.line[0] = 60; ex.line[1] = 67; ex.line[2] = 69; // C4→G4 (P5) → A4 (weiter aufwärts, Sprung)
r = T.evaluate(ex);
ok(has(r, 'leap-recover'), 'Sprung ohne Ausgleich gemeldet', rules(r).join(','));

// 9) Höhepunkt mehrfach (im Inneren der Linie)
ex = base(1, 'ionian');
ex.line[0] = 72; ex.line[1] = 69; ex.line[2] = 71; ex.line[3] = 69; ex.line[4] = 71; ex.line[5] = 72;
r = T.evaluate(ex);
ok(has(r, 'climax'), 'Mehrfacher Höhepunkt gemeldet', rules(r).join(','));

// 9b) Die Schlussoktave darf nicht als "Höhepunkt am Schluss" gelten
ex = base(1, 'ionian');
ex.line = ['C5', 'A4', 'G4', 'A4', 'B4', 'D5', 'C5', 'B4', 'A4', 'C5', 'B4', 'C5'].map(T.parsePitch);
r = T.evaluate(ex);
ok(!r.errors.some(e => /^climax/.test(e.rule)), 'Schlussoktave zählt nicht als Höhepunkt', rules(r).join(','));
ok(r.errorCount === 0, 'Beispiellösung bleibt fehlerfrei', JSON.stringify(r.errors));

/* ---------- Raster / Schlusston ---------- */
console.log('\n[Raster: Schlusston als ganze Note]');
ok(T.totalSlots(12, 1) === 12, '1. Gattung: 12 Positionen', String(T.totalSlots(12, 1)));
ok(T.totalSlots(12, 2) === 23, '2. Gattung: 11×2 + Schlusston = 23 Positionen', String(T.totalSlots(12, 2)));
ok(T.totalSlots(12, 3) === 45, '3. Gattung: 11×4 + Schlusston = 45 Positionen', String(T.totalSlots(12, 3)));
ok(T.totalSlots(12, 4) === 23, '4. Gattung: 23 Positionen', String(T.totalSlots(12, 4)));
ok(T.totalSlots(12, 5) === 45, '5. Gattung: 45 Positionen', String(T.totalSlots(12, 5)));
ok(T.emptyLine(12, 2).length === 23, 'emptyLine nutzt die neue Rasterlänge');
ok(T.measureOfIndex(22, 2) === 11, 'Position 22 liegt im letzten Takt', String(T.measureOfIndex(22, 2)));
ok(T.posOfIndex(22, 2) === 0, 'Schlusston liegt auf Taktbeginn', String(T.posOfIndex(22, 2)));

// Schrittweise zum Schluss ist in der 2. Gattung jetzt möglich:
// CF endet …E4 D4 C4 → Takt 11 (Index 22) = C4, Vorhalteposition 21 = zweite Hälfte von Takt 10 (D4).
let endTest = { species: 2, mode: 'ionian', cf: cfC, voice: 'upper', line: T.emptyLine(cfC.length, 2) };
endTest.line[21] = T.parsePitch('D5');   // über D4 = Oktave (konsonant)
endTest.line[22] = T.parsePitch('C5');   // Schlussoktave
r = T.evaluate(endTest);
ok(!r.errors.some(e => e.rule === 'end-step'), 'Schluss wird schrittweise erreicht (2. Gattung)',
  JSON.stringify(r.errors.filter(e => e.index >= 21)));

/* ---------- Zweite Gattung ---------- */
console.log('\n[Zweite Gattung]');
const cf2 = T.LIBRARY[2].notes; // Dorisch
function base2(species, line) { return { species, mode: 'dorian', cf: cf2, voice: 'upper', line }; }

// Gültige Durchgangsnote: Dissonanz auf schwacher Zählzeit, schrittweise umschlossen
let line2 = T.emptyLine(cf2.length, 2);
line2[0] = cf2[0] + 12 + 7; // A5? prüfen wir: D4+19=D? besser konkret setzen
line2 = T.emptyLine(cf2.length, 2);
line2[0] = 74; // D5 über D4 = P8
line2[1] = 76; // E5 über D4 = M9/M2 → dissonant; als Durchgang zwischen 74 und 78
line2[2] = 78; // F#5? Dorisch hat F nat. Also 77 = F5
line2[1] = 76; line2[2] = 77; // D5 → E5 (Durchgang) → F5: E5 ist Durchgang? E5 zwischen D5 und F5, ja.
r = T.evaluate(base2(2, line2));
ok(!r.errors.some(e => e.rule === 'dissonance' && e.index === 1), 'Durchgangsnote auf schwacher Zeit akzeptiert', JSON.stringify(r.errors.filter(e => e.index === 1)));

// Dissonanz auf schwerer Zeit
line2 = T.emptyLine(cf2.length, 2);
line2[0] = 74; line2[1] = 76; line2[2] = 76; // E5 auf schwerer Zeit über E4? CF[1]=F4 → E5 über F4 = M7 dissonant
r = T.evaluate(base2(2, line2));
ok(r.errors.some(e => e.index === 2 && e.rule === 'dissonance-strong'), 'Dissonanz auf schwerer Zeit gemeldet', rules(r).join(','));

// Dissonanz ohne Durchgangscharakter
line2 = T.emptyLine(cf2.length, 2);
line2[0] = 74; line2[1] = 80; line2[2] = 86;
r = T.evaluate(base2(2, line2));
ok(r.errors.some(e => e.index === 1 && e.rule === 'dissonance'), 'Sprung-Dissonanz ohne Durchgang gemeldet', rules(r).join(','));

/* ---------- Vierte Gattung: Vorhalt ---------- */
console.log('\n[Vierte Gattung: Vorhalt]');
const cf4 = T.LIBRARY[0].notes;
let line4 = T.emptyLine(cf4.length, 4);
// Vorhalt über die Taktgrenze: Index 1 (Takt 1, 2. Hälfte) = Index 2 (Takt 2, 1. Hälfte)
line4[1] = 72; // C5 über C4 = P8
line4[2] = 72; // C5 über D4 = m7 → dissonant, gehalten (Vorhalt)
line4[3] = 71; // B4 über D4 = M6 → Auflösung schrittweise abwärts
r = T.evaluate({ species: 4, mode: 'ionian', cf: cf4, voice: 'upper', line: line4 });
ok(!r.errors.some(e => e.index === 2 && /suspension/.test(e.rule)), 'Vorhalt mit Vorbereitung + Auflösung akzeptiert', JSON.stringify(r.errors.filter(e => e.index === 2)));

// Vorhalt ohne korrekte Auflösung (Sprung aufwärts)
line4 = T.emptyLine(cf4.length, 4);
line4[1] = 72; line4[2] = 72; line4[3] = 74;
r = T.evaluate({ species: 4, mode: 'ionian', cf: cf4, voice: 'upper', line: line4 });
ok(r.errors.some(e => e.index === 2 && e.rule === 'suspension-resolve'), 'Fehlende Vorhaltsauflösung gemeldet', rules(r).join(','));

// Dissonanz ohne Vorbereitung (Note nicht gehalten)
line4 = T.emptyLine(cf4.length, 4);
line4[1] = 69; line4[2] = 72; line4[3] = 71;
r = T.evaluate({ species: 4, mode: 'ionian', cf: cf4, voice: 'upper', line: line4 });
ok(r.errors.some(e => e.index === 2 && e.rule === 'suspension-prep'), 'Dissonanz ohne Vorbereitung gemeldet', rules(r).join(','));

/* ---------- Unterstimme / Kreuzung ---------- */
console.log('\n[Unterstimme]');
let exLow = { species: 1, mode: 'ionian', cf: cfC, voice: 'lower', line: T.emptyLine(cfC.length, 1) };
exLow.line[0] = 48; // C3 unter C4 = P8
exLow.line[1] = 50;
r = T.evaluate(exLow);
ok(r.errors.some(e => e.rule === 'parallel'), 'Parallele Oktaven in der Unterstimme erkannt', rules(r).join(','));
exLow = { species: 1, mode: 'ionian', cf: cfC, voice: 'upper', line: T.emptyLine(cfC.length, 1) };
exLow.line[0] = 48;
r = T.evaluate(exLow);
ok(r.errors.some(e => e.rule === 'cross'), 'Stimmkreuzung erkannt', rules(r).join(','));

/* ---------- Vollständiges, korrektes Beispiel ---------- */
console.log('\n[Korrekte Lösung 1. Gattung, Unterstimme über C]');
// CF C4 D4 E4 F4 G4 F4 E4 D4 C4 E4 D4 C4
const good = ['C5', 'A4', 'G4', 'A4', 'B4', 'D5', 'C5', 'B4', 'A4', 'C5', 'B4', 'C5'].map(T.parsePitch);
let exGood = { species: 1, mode: 'ionian', cf: cfC, voice: 'upper', line: good };
r = T.evaluate(exGood);
console.log('  Fehler:', r.errors.map(e => e.index + ':' + e.rule + ' (' + e.key + ')').join(' | ') || 'keine');
ok(r.errorCount === 0, 'Handgebaute Lösung ist fehlerfrei (nur Warnungen erlaubt)', JSON.stringify(r.errors));

/* ---------- Sprachschlüssel der Engine ---------- */
console.log('\n[Regel-Schlüssel vorhanden]');
const i18nSandbox = { module: { exports: {} }, exports: {}, console, document: { documentElement: {} }, window: {} };
i18nSandbox.globalThis = i18nSandbox;
vm.createContext(i18nSandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'i18n.js'), 'utf8'), i18nSandbox);
const DICT = i18nSandbox.I18n.DICT;
const missingKeys = [];
for (const lang of ['de', 'en']) {
  for (const key of Object.keys(DICT.de)) {
    if (!DICT[lang][key]) missingKeys.push(lang + ':' + key);
  }
}
ok(missingKeys.length === 0, 'Deutsch und Englisch sind vollständig', missingKeys.slice(0, 6).join(', '));
// jeder Regel-Schlüssel der Engine muss übersetzt sein
const ruleKeys = new Set();
function collect(ex) {
  const res = T.evaluate(ex);
  res.errors.forEach(e => ruleKeys.add(e.key));
}
collect({ species: 1, mode: 'ionian', cf: cfC, voice: 'upper', line: cfC.map((p, i) => i === 0 ? p + 12 : p + 7) });
collect({ species: 4, mode: 'ionian', cf: cfC, voice: 'upper', line: T.emptyLine(cfC.length, 4) });
const untranslated = [...ruleKeys].filter(k => k && !DICT.de[k]);
ok(untranslated.length === 0, 'Alle Regeltexte sind übersetzt', untranslated.join(','));

console.log('\n==== ' + pass + ' bestanden, ' + fail + ' fehlgeschlagen ====');
process.exit(fail ? 1 : 0);
