/* tests/test-solution.cjs — jede Musterlösung muss die eigene Regelprüfung bestehen */
const fs = require('fs'), path = require('path'), vm = require('vm');

const sandbox = { module: { exports: {} }, exports: {}, console };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
const run = (file) => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', file), 'utf8'), sandbox);

run('theory.js');
const T = sandbox.Theory || sandbox.module.exports;

run('solution.js');
const Solution = sandbox.Solution;

let pass = 0, fail = 0;
const failures = [];
function ok(cond, label, extra) {
  if (cond) { pass++; console.log('  ✓ ' + label); }
  else { fail++; failures.push(label + (extra ? ' → ' + extra : '')); console.log('  ✗ ' + label + (extra ? '  → ' + extra : '')); }
}

const seeds = [1, 7, 99, 4242];

for (const species of [1, 2, 3, 4, 5]) {
  console.log(`\n[Gattung ${species}]`);
  for (const voice of ['upper', 'lower']) {
    let done = 0, bad = 0, details = [];
    for (const entry of T.LIBRARY) {
      for (const seed of seeds) {
        const line = Solution.generate({
          species, mode: entry.mode, cf: entry.notes, voice
        }, { seed });
        if (!line) { bad++; details.push(`${entry.id}/s${seed}: keine Lösung`); continue; }
        const res = T.evaluate({ species, mode: entry.mode, cf: entry.notes, line, voice });
        if (res.errorCount === 0 && res.missing === 0) done++;
        else {
          bad++;
          details.push(`${entry.id}/s${seed}: ` + res.errors.filter(e => e.severity === 'error').slice(0, 2).map(e => e.index + ':' + e.rule).join(','));
        }
      }
    }
    const totalCases = T.LIBRARY.length * seeds.length;
    ok(bad === 0, `${voice}: ${done}/${totalCases} Musterlösungen fehlerfrei`, details.slice(0, 4).join(' | '));
  }
}

// Auch für generierte Cantus firmi (Zufall) und alle Modi
console.log('\n[Zufalls-Cantus-firmi]');
let rndOk = 0, rndBad = 0, rndDetails = [];
for (const mode of Object.keys(T.MODES)) {
  for (const seed of [3, 11]) {
    const cf = T.generateCF(mode, 11 + (seed % 4), 500 + seed);
    if (!cf) { rndDetails.push(mode + ': CF fehlt'); rndBad++; continue; }
    for (const species of [1, 2, 3, 4, 5]) {
      for (const voice of ['upper', 'lower']) {
        const line = Solution.generate({ species, mode, cf, voice }, { seed: seed * 31 });
        if (!line) { rndBad++; rndDetails.push(`${mode}/${species}/${voice}: keine Lösung`); continue; }
        const res = T.evaluate({ species, mode, cf, line, voice });
        if (res.errorCount === 0 && res.missing === 0) rndOk++;
        else { rndBad++; rndDetails.push(`${mode}/${species}/${voice}: ` + res.errors.filter(e => e.severity === 'error').slice(0, 2).map(e => e.index + ':' + e.rule).join(',')); }
      }
    }
  }
}
ok(rndBad === 0, `${rndOk}/${rndOk + rndBad} Zufalls-Fälle fehlerfrei`, rndDetails.slice(0, 5).join(' | '));

// Musterlösung darf die Nutzerdaten nicht verändern (reine Funktion)
console.log('\n[Nebenwirkungen]');
const cfTest = T.LIBRARY[0].notes.slice();
const line1 = Solution.generate({ species: 1, mode: 'ionian', cf: cfTest, voice: 'upper' }, { seed: 5 });
const line2 = Solution.generate({ species: 1, mode: 'ionian', cf: cfTest, voice: 'upper' }, { seed: 5 });
ok(JSON.stringify(cfTest) === JSON.stringify(T.LIBRARY[0].notes), 'Cantus firmus bleibt unverändert');
ok(JSON.stringify(line1) === JSON.stringify(line2), 'gleicher Seed → gleiche Lösung (reproduzierbar)');
ok(line1 && line1.length === cfTest.length, 'Lösung hat korrekte Länge');

console.log('\n==== ' + pass + ' bestanden, ' + fail + ' fehlgeschlagen ====');
if (fail) { console.log(failures.join('\n')); process.exit(1); }
