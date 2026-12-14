/* solution.js — erzeugt gültige Musterlösungen
 *
 * Zwei Phasen:
 *  1. Aufbau: Tiefensuche mit den strukturellen Regeln (Konsonanz je Zählzeit,
 *     Parallelen, Lage/Abstand, Anfang/Schluss). Das liefert fast immer eine
 *     vollständige, vertikal korrekte Linie.
 *  2. Feinschliff: Bergsteigen (hill climbing) über alle Notenpositionen.
 *     Bewertungsfunktion ist Theory.evaluate() — also genau die Engine, die auch
 *     die Arbeit des Nutzers prüft. Gewählt wird nur eine Linie ohne Regelverstoß.
 */
var Solution = (function () {
  'use strict';
  var T = Theory;

  function rngFrom(seed) {
    var s = (seed >>> 0) || 1;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function rangeFor(voice) {
    return voice === 'upper' ? { lo: 55, hi: 81 } : { lo: 40, hi: 64 };
  }

  function shuffle(arr, rng) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  /**
   * Bewertung einer Linie mit der echten Prüf-Engine.
   * Regelverstöße wiegen schwer, Hinweise leicht, fehlende Noten am schwersten.
   */
  function makeScorer(ex) {
    return function (line) {
      var r = T.evaluate({ species: ex.species, mode: ex.mode, cf: ex.cf, line: line, voice: ex.voice });
      var s = r.missing * 40;
      r.errors.forEach(function (e) {
        s += e.severity === 'error' ? 10 : e.severity === 'warn' ? 1 : 0;
      });
      return { score: s, result: r };
    };
  }

  /**
   * Phase 1: strukturell korrekte Linie aufbauen.
   * @returns {number[]|null}
   */
  function buildStructure(ex, rng, budget) {
    var species = ex.species;
    var slots = T.SLOTS[species];
    var cf = ex.cf;
    var voice = ex.voice === 'lower' ? 'lower' : 'upper';
    var total = T.totalSlots(cf.length, species);
    var r = rangeFor(voice);
    var pool = T.scalePitches(ex.mode, r.lo, r.hi);
    var line = new Array(total).fill(null);

    function cfAt(i) { return cf[Math.min(cf.length - 1, T.measureOfIndex(i, species))]; }
    function isStrong(i) {
      var pos = T.posOfIndex(i, species);
      if (species === 2 || species === 4) return pos === 0;
      if (species === 3) return pos === 0 || pos === 2;
      if (species === 5) return pos === 0;
      return true;
    }

    function ok(i, p) {
      var cfPitch = cfAt(i);
      var semis = Math.abs(p - cfPitch);
      var prev = i > 0 ? line[i - 1] : null;
      var edge = (i === 0 || i === total - 1);

      if (semis === 0 && !edge) return false;              // Einklang nur am Rand
      if (voice === 'upper' && p < cfPitch) return false;   // keine Kreuzung
      if (voice === 'lower' && p > cfPitch) return false;
      if (semis > 16) return false;                         // höchstens Dezime

      var info = T.intervalInfo(Math.min(p, cfPitch), Math.max(p, cfPitch));
      if (!info.quality) return false;
      var cons = T.isConsonance(info);
      var cls = T.perfectClass(info);

      if (i === 0 && !cls) return false;                    // Anfang: perfekte Konsonanz
      if (i === total - 1 && !(semis === 0 || semis === 12)) return false;

      if (prev != null) {
        var pv = T.intervalInfo(Math.min(prev, cfAt(i - 1)), Math.max(prev, cfAt(i - 1)));
        var pcls = T.perfectClass(pv);
        if (pcls && cls && pcls === cls) return false;       // Parallelen
      }

      if (!cons) {
        if (species === 1) return false;
        if (species === 4) {
          if (prev == null || prev !== p) return false;       // Vorhalt nur gehalten
          if (i === total - 1) return false;
        } else {
          if (isStrong(i)) return false;
          if (prev == null || Math.abs(p - prev) > 2) return false;
        }
      }
      return true;
    }

    function step(i) {
      if (i === total) return true;
      budget.nodes++;
      if (budget.nodes > 60000) return false;

      var cand = pool.filter(function (p) { return ok(i, p); });
      if (!cand.length) return false;
      // kleine Schritte zuerst, aber mit Streuung
      var prev = i > 0 ? line[i - 1] : null;
      cand = shuffle(cand, rng).sort(function (a, b) {
        var da = prev == null ? 0 : Math.abs(a - prev);
        var db = prev == null ? 0 : Math.abs(b - prev);
        return (da + rng() * 3) - (db + rng() * 3);
      });

      for (var c = 0; c < cand.length; c++) {
        line[i] = cand[c];
        if (step(i + 1)) return true;
        line[i] = null;
      }
      return false;
    }

    return step(0) ? line.slice() : null;
  }

  /** Phase 2: Bergsteigen mit der echten Prüf-Engine als Bewertung */
  function refine(ex, line, rng, maxPasses) {
    var r = rangeFor(ex.voice === 'lower' ? 'lower' : 'upper');
    var pool = T.scalePitches(ex.mode, r.lo, r.hi);
    var score = makeScorer(ex);
    var cur = line.slice();
    var curRes = score(cur);
    if (curRes.score === 0) return cur;

    function hotspots(res) {
      var idx = [];
      res.result.errors.forEach(function (e) {
        if (e.index == null || e.index < 0) return;
        for (var d = -2; d <= 2; d++) {
          var i = e.index + d;
          if (i >= 0 && i < cur.length && idx.indexOf(i) < 0) idx.push(i);
        }
      });
      if (!idx.length) for (var k = 0; k < cur.length; k++) idx.push(k);
      return idx;
    }

    for (var pass = 0; pass < (maxPasses || 30) && curRes.score > 0; pass++) {
      var improved = false;
      var order = shuffle(hotspots(curRes), rng);

      for (var oi = 0; oi < order.length; oi++) {
        var i = order[oi];
        var cands = shuffle(pool.slice(), rng);
        var bestScore = curRes.score, bestLine = null, bestRes = null;

        for (var ci = 0; ci < cands.length; ci++) {
          var p = cands[ci];
          if (p === cur[i]) continue;
          var trial = cur.slice();
          trial[i] = p;
          var res = score(trial);
          if (res.score < bestScore) {
            bestScore = res.score; bestLine = trial; bestRes = res;
          }
        }
        if (bestLine) {
          cur = bestLine; curRes = bestRes; improved = true;
        }
      }
      if (!improved) break;
    }
    return cur;
  }

  /**
   * @param {{species, mode, cf, voice}} ex
   * @param {{seed?:number, tries?:number}} opts
   * @returns {number[]|null}
   */
  function generate(ex, opts) {
    opts = opts || {};
    var tries = opts.tries || 10;
    var baseSeed = opts.seed == null ? 4711 : opts.seed;
    var scorer = makeScorer(ex);

    var best = null, bestScore = Infinity;

    for (var attempt = 0; attempt < tries; attempt++) {
      var rng = rngFrom(baseSeed + attempt * 7919);
      var structure = buildStructure(ex, rng, { nodes: 0 });
      if (!structure) continue;

      var refined = refine(ex, structure, rng, 14);
      var res = scorer(refined);
      if (res.result.errorCount !== 0 || res.result.missing !== 0) continue;

      if (res.score < bestScore) { best = refined; bestScore = res.score; }
      if (bestScore === 0) return best;
      if (attempt >= 4 && bestScore <= 2) return best;
    }
    return best;
  }

  return { generate: generate, _buildStructure: buildStructure, _refine: refine };
})();
