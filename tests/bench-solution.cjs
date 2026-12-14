/* Diagnose/Benchmark für die Musterlösung */
const fs = require('fs'), path = require('path'), vm = require('vm');
const base = path.join(__dirname, '..', 'js');

const sandbox = { module: { exports: {} }, exports: {}, console };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
const run = f => vm.runInContext(fs.readFileSync(path.join(base, f), 'utf8'), sandbox);
run('theory.js'); const T = sandbox.Theory;
run('solution.js'); const S = sandbox.Solution;

console.log('— Laufzeit je Gattung (Bibliotheks-CF, Oberstimme) —');
for (const sp of [1, 2, 3, 4, 5]) {
  const cf = T.LIBRARY[0].notes;
  const t0 = Date.now();
  const sol = S.generate({ species: sp, mode: 'ionian', cf, voice: 'upper' }, { seed: 12345 });
  const dt = Date.now() - t0;
  const res = sol ? T.evaluate({ species: sp, mode: 'ionian', cf, line: sol, voice: 'upper' }) : null;
  console.log(`  Gattung ${sp}: ${dt} ms, ${res ? res.errorCount + ' Fehler / ' + res.warnCount + ' Hinweise' : 'KEINE LÖSUNG'}`);
}

console.log('\n— Problemafall: äolisch, Gattung 2 —');
for (const seed of [3, 11]) {
  const cf = T.generateCF('aeolian', 11 + (seed % 4), 500 + seed);
  console.log('  CF:', cf.map(T.nameOf).join(' '));
  for (const voice of ['upper', 'lower']) {
    const t0 = Date.now();
    const sol = S.generate({ species: 2, mode: 'aeolian', cf, voice }, { seed: seed * 31, tries: 10 });
    const dt = Date.now() - t0;
    if (!sol) {
      // bestes Zwischenergebnis analysieren
      let rng = (s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)(seed * 31);
      const st = S._buildStructure({ species: 2, mode: 'aeolian', cf, voice }, rng, { nodes: 0 });
      const ref = st ? S._refine({ species: 2, mode: 'aeolian', cf, voice }, st, rng, 40) : null;
      const res = ref ? T.evaluate({ species: 2, mode: 'aeolian', cf, line: ref, voice }) : null;
      console.log(`  ${voice}: KEINE LÖSUNG (${dt} ms) — bestes Ergebnis:`,
        res ? res.errors.map(e => e.index + ':' + e.rule).join(', ') : 'kein Aufbau');
    } else {
      const res = T.evaluate({ species: 2, mode: 'aeolian', cf, line: sol, voice });
      console.log(`  ${voice}: ok (${dt} ms), ${res.errorCount} Fehler, ${res.warnCount} Hinweise`);
    }
  }
}
