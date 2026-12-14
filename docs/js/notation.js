/* notation.js — SVG-Notensatz für das Counterpointer-Training
 * Zeichnet zwei Systeme (Ober-/Unterstimme) mit Noten, Hilfslinien, Vorhalten,
 * Auswahl und Fehlermarkierungen. Reine Darstellung + Geometrie für Hit-Tests.
 */
var Notation = (function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';

  var SPACE = 10;              // Abstand der Systemlinien
  var STAFF_H = SPACE * 4;     // Höhe eines Systems (5 Linien)
  var GAP = 92;                // Abstand zwischen den beiden Systemen
  var MARGIN_TOP = 30;
  var MARGIN_BOTTOM = 16;
  var MIN_SLOT = 21;           // kleinste sinnvolle Breite einer Notenposition
  var LM = 78;                 // linker Rand (Platz für Schlüssel)
  var LM_MOBILE = 52;          // schmaler Rand auf dem Smartphone
  var RM = 22;
  var MIN_SLOT_MOBILE = 26;    // Notenabstand auf dem Smartphone

  var NATURAL = [0, 2, 4, 5, 7, 9, 11];

  function stepOf(p) { return Theory.stepOf(p); }
  function pitchFromStep(step) {
    var oct = Math.floor(step / 7);
    var li = ((step % 7) + 7) % 7;
    return (oct + 1) * 12 + NATURAL[li];
  }

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    if (attrs) for (var k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  /** Clef-Auswahl: die Variante mit weniger Hilfslinien gewinnt */
  function chooseClef(pitches) {
    if (!pitches.length) return 'treble';
    var cost = function (clef) {
      var refStep = stepOf(CLEF_REF[clef]);        // unterste Linie
      var topStep = refStep + 8;                   // oberste Linie
      var sum = 0;
      pitches.forEach(function (p) {
        var st = stepOf(p);
        if (st > topStep) sum += st - topStep;
        else if (st < refStep) sum += refStep - st;
      });
      return sum;
    };
    return cost('treble') <= cost('bass') ? 'treble' : 'bass';
  }
  var CLEF_REF = { treble: Theory.parsePitch('E4'), bass: Theory.parsePitch('G2') };
  var CLEF_GLYPH = { treble: '\uD834\uDD1E', bass: '\uD834\uDD22' };

  /** Wie weit ragen Noten über/unter ein System hinaus? (in Halbtonschritten der Stufen) */
  function overhang(pitches, clef) {
    var refStep = stepOf(CLEF_REF[clef]);
    var topStep = refStep + 8;
    var above = 0, below = 0;
    pitches.forEach(function (p) {
      if (p == null) return;
      var st = stepOf(p);
      if (st > topStep) above = Math.max(above, st - topStep);
      if (st < refStep) below = Math.max(below, refStep - st);
    });
    return { above: above, below: below };
  }

  function layout(state, width, clefs) {
    var species = state.species;
    var slots = Theory.SLOTS[species];
    var cf = state.cf;
    var measures = cf.length;
    var mobile = !!state.mobile;
    var lm = mobile ? LM_MOBILE : LM;
    var rm = mobile ? 14 : RM;
    var usable = Math.max(160, width - lm - rm);
    var perSystem, measureW, systemWidth;

    if (mobile) {
      // Smartphone: ein einziges System, horizontal scrollbar — Noten bleiben lesbar
      perSystem = measures;
      measureW = Math.max(usable / measures, slots * MIN_SLOT_MOBILE);
      systemWidth = perSystem * measureW;
    } else {
      // Desktop: so viele Takte wie möglich, erst ab MIN_SLOT pro Note umbrechen
      var maxPerSystem = Math.max(1, Math.min(measures, Math.floor(usable / (slots * MIN_SLOT))));
      var systemCount = Math.ceil(measures / maxPerSystem);
      perSystem = Math.ceil(measures / systemCount);
      systemWidth = usable;
      measureW = usable / perSystem;
    }
    // Ränder aus dem möglichen Stimmumfang, nicht aus den aktuellen Noten:
    // sonst verschiebt sich das System beim Setzen jeder Note unter dem Finger.
    var cfPitches = (state.cf || []).slice();
    var cpRange = state.voice === 'lower' ? [36, 64] : [55, 84];
    var upperPitches = state.voice === 'lower' ? cfPitches : cpRange;
    var lowerPitches = state.voice === 'lower' ? cpRange : cfPitches;
    var overTop = overhang(upperPitches, (clefs && clefs.upper) || 'treble');
    var overBottom = overhang(lowerPitches, (clefs && clefs.lower) || 'bass');
    var marginTop = MARGIN_TOP + overTop.above * (SPACE / 2) + 6;
    var marginBottom = MARGIN_BOTTOM + overBottom.below * (SPACE / 2) + 6;

    var gap = mobile ? 62 : GAP;   // auf dem Smartphone enger, damit beide Systeme ins Bild passen
    var systems = Math.ceil(measures / perSystem);
    var systemHeight = STAFF_H + gap + STAFF_H + marginTop + marginBottom;
    var contentWidth = lm + systemWidth + rm;

    var geom = {
      width: Math.max(width, contentWidth),
      height: systems * systemHeight + 8,
      systems: [],
      perSystem: perSystem,
      measureW: measureW,
      lm: lm,
      rm: rm,
      gap: gap,
      systemWidth: systemWidth,
      mobile: mobile,
      dots: []   // {index, x, y, staff, headY}
    };

    for (var s = 0; s < systems; s++) {
      var yBase = s * systemHeight + marginTop;
      var upperTop = yBase;
      var lowerTop = yBase + STAFF_H + gap;
      geom.systems.push({
        index: s,
        upperTop: upperTop,
        lowerTop: lowerTop,
        xStart: lm,
        xEnd: lm + systemWidth,
        firstMeasure: s * perSystem,
        measures: Math.min(perSystem, measures - s * perSystem)
      });
    }
    return geom;
  }

  /** y-Position einer Note in einem System */
  function noteY(pitch, staffTop, clef) {
    var bottomLine = staffTop + STAFF_H;   // unterste Linie
    var refStep = stepOf(CLEF_REF[clef]);
    return bottomLine - (stepOf(pitch) - refStep) * (SPACE / 2);
  }

  function slotGeometry(state, geom) {
    var species = state.species;
    var slots = Theory.SLOTS[species];
    var total = Theory.totalSlots(state.cf.length, species);
    var out = [];
    for (var i = 0; i < total; i++) {
      var m = Theory.measureOfIndex(i, species);
      var sys = geom.systems[Math.floor(m / geom.perSystem)];
      if (!sys) continue;
      var localMeasure = m - sys.firstMeasure;
      var isLast = (i === total - 1);
      var slotW = isLast ? geom.measureW : geom.measureW / slots;   // Schlusston: ganze Note über den Takt
      var pos = isLast ? 0 : Theory.posOfIndex(i, species);
      var x = geom.lm + localMeasure * geom.measureW + pos * (geom.measureW / slots);
      var beatDur = isLast ? 4 : 4 / slots;
      var startBeat = isLast ? (state.cf.length - 1) * 4 : i * (4 / slots);
      out.push({ index: i, x: x, w: slotW, sys: sys, isLast: isLast, startBeat: startBeat, beatDur: beatDur });
    }
    return out;
  }

  function render(svg, state) {
    var width = state.width || Math.max(560, svg.parentNode ? svg.parentNode.clientWidth - 24 : 900);
    var species = state.species;
    var slots = Theory.SLOTS[species];
    var cf = state.cf;
    var line = state.line;
    var voice = state.voice;

    // Schlüssel zuerst bestimmen — die Systemränder hängen davon ab
    var cfPitches = cf.slice();
    var cpPitches = line.filter(function (p) { return p != null; });
    var clefUpper, clefLower;
    if (voice === 'upper') {
      clefUpper = chooseClef(cpPitches.length ? cpPitches : cfPitches.map(function (p) { return p + 12; }));
      clefLower = chooseClef(cfPitches);
    } else {
      clefUpper = chooseClef(cfPitches);
      clefLower = chooseClef(cpPitches.length ? cpPitches : cfPitches.map(function (p) { return p - 12; }));
    }
    var geom = layout(state, width, { upper: clefUpper, lower: clefLower });
    var errorMap = {};
    (state.errors || []).forEach(function (e) {
      if (e.index == null || e.index < 0) return;
      if (!errorMap[e.index] || e.severity === 'error') errorMap[e.index] = e;
    });

    svg.setAttribute('width', geom.width);
    svg.setAttribute('height', geom.height);
    svg.setAttribute('viewBox', '0 0 ' + geom.width + ' ' + geom.height);
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    var staffTop = { upper: null, lower: null };
    var clefOf = { upper: clefUpper, lower: clefLower };
    var partOfStaff = {
      upper: voice === 'upper' ? 'cp' : 'cf',
      lower: voice === 'upper' ? 'cf' : 'cp'
    };

    var gStaff = el('g', { 'class': 'staff-layer' }, svg);
    var gBars = el('g', { 'class': 'bar-layer' }, svg);
    var gSel = el('g', { 'class': 'sel-layer' }, svg);
    var gNotes = el('g', { 'class': 'note-layer' }, svg);
    var gMarks = el('g', { 'class': 'mark-layer' }, svg);

    var dots = [];
    var slotsG = slotGeometry(state, geom);

    geom.systems.forEach(function (sys) {
      staffTop.upper = sys.upperTop;
      staffTop.lower = sys.lowerTop;

      ['upper', 'lower'].forEach(function (key) {
        var top = staffTop[key];
        for (var l = 0; l < 5; l++) {
          el('line', {
            x1: sys.xStart, x2: sys.xEnd,
            y1: top + l * SPACE, y2: top + l * SPACE,
            'class': 'staff-line'
          }, gStaff);
        }
        // Schlüssel
        el('text', {
          x: sys.xStart - (geom.mobile ? 17 : 40),
          y: top + (key === 'upper' ? 0 : 0) + (clefOf[key] === 'treble' ? 3 * SPACE + 4 : 1 * SPACE + 3),
          'class': 'clef clef-' + clefOf[key],
          'font-size': SPACE * 4.35,
          'text-anchor': 'middle'
        }, gStaff).textContent = CLEF_GLYPH[clefOf[key]];
        // kleine Systemmarke am linken Rand (CF / GS)
        el('text', {
          x: 16, y: top + STAFF_H / 2 + 4,
          'class': 'staff-tag staff-tag-' + partOfStaff[key],
          'text-anchor': 'middle'
        }, gStaff).textContent = partOfStaff[key] === 'cf' ? 'CF' : 'GS';
      });

      // Taktstriche
      for (var mm = 0; mm <= sys.measures; mm++) {
        var xb = sys.xStart + mm * geom.measureW;
        el('line', {
          x1: xb, x2: xb, y1: sys.upperTop, y2: sys.upperTop + STAFF_H, 'class': 'bar-line' + (mm === sys.measures ? ' bar-end' : '')
        }, gBars);
        el('line', {
          x1: xb, x2: xb, y1: sys.lowerTop, y2: sys.lowerTop + STAFF_H, 'class': 'bar-line' + (mm === sys.measures ? ' bar-end' : '')
        }, gBars);
      }
    });

    function staffKeyForSlot(index) {
      var slot = slotsG[index];
      return slot ? (partOfStaff.upper === 'cp' ? 'upper' : 'lower') : 'upper';
    }

    // Auswahl-Hervorhebung
    if (state.selected != null && slotsG[state.selected]) {
      var sg = slotsG[state.selected];
      el('rect', {
        x: sg.x + 2, y: sg.sys.upperTop - 8,
        width: sg.w - 4, height: (sg.sys.lowerTop + STAFF_H) - sg.sys.upperTop + 20,
        'class': 'slot-selected', rx: 6
      }, gSel);
    }


    /** Zeichnet eine Note auf ein System */
    function drawNote(g, pitch, x, staffTopY, clef, kind, opts) {
      opts = opts || {};
      var bottomLine = staffTopY + STAFF_H;
      var refStep = stepOf(CLEF_REF[clef]);
      var y = bottomLine - (stepOf(pitch) - refStep) * (SPACE / 2);
      var topStep = refStep + 8;      // oberste Linie
      var botStep = refStep;

      // Hilfslinien
      var st = stepOf(pitch);
      if (st > topStep) {
        for (var s1 = topStep + 2; s1 <= st + ((st - topStep) % 2 === 0 ? 0 : 1) - 1; s1 += 2) {
          if (s1 <= st && (st - s1) % 2 === 0) {
            el('line', { x1: x - 13, x2: x + 13, y1: bottomLine - (s1 - refStep) * (SPACE / 2), y2: bottomLine - (s1 - refStep) * (SPACE / 2), 'class': 'ledger' }, g);
          }
        }
      } else if (st < botStep) {
        for (var s2 = botStep - 2; s2 >= st - ((botStep - st) % 2 === 0 ? 0 : 1) + 1; s2 -= 2) {
          if (s2 >= st && (st - s2) % 2 === 0) {
            el('line', { x1: x - 13, x2: x + 13, y1: bottomLine - (s2 - refStep) * (SPACE / 2), y2: bottomLine - (s2 - refStep) * (SPACE / 2), 'class': 'ledger' }, g);
          }
        }
      }

      var acc = Theory.accidentalOf(pitch);
      if (acc) {
        el('text', { x: x - 15, y: y + 4, 'class': 'accidental', 'text-anchor': 'middle' }, g).textContent = acc > 0 ? '\u266F' : '\u266D';
      }

      var headCls = 'note-head';
      if (kind === 'whole') headCls += ' hollow head-wide';
      else if (kind === 'half') headCls += ' hollow';
      el('ellipse', {
        cx: x, cy: y, rx: kind === 'whole' ? 7.2 : 6.2, ry: 4.9,
        transform: 'rotate(-23 ' + x + ' ' + y + ')',
        'class': headCls + (opts.errorSev === 'error' ? ' err-error' : opts.errorSev === 'warn' ? ' err-warn' : '')
      }, g);

      if (kind !== 'whole') {
        var up = y > staffTopY + STAFF_H / 2;
        var sx = up ? x + 5.4 : x - 5.4;
        el('line', {
          x1: sx, x2: sx, y1: y - (up ? 0.8 : -0.8), y2: y + (up ? -3.1 * SPACE : 3.1 * SPACE),
          'class': 'stem'
        }, g);
      }
      if (opts.badge) {
        var bx = x + (kind === 'whole' ? 11 : 8.5), by = y - 17;
        el('circle', { cx: bx, cy: by, r: 5.6, 'class': 'badge badge-' + opts.badge }, g);
        el('text', { x: bx, y: by + 3.2, 'class': 'badge-text', 'text-anchor': 'middle' }, g)
          .textContent = opts.badge === 'error' ? '!' : '?';
      }
      return y;
    }

    var durations = Theory.SPECIES[species].durations;

    slotsG.forEach(function (sg) {
      var i = sg.index;
      var m = Theory.measureOfIndex(i, species);
      var pos = Theory.posOfIndex(i, species);
      var kind = sg.isLast ? 'whole' : ({ 4: 'whole', 2: 'half', 1: 'quarter' }[durations[pos]] || 'quarter');
      var err = errorMap[i];
      // Gegenstimme
      if (partOfStaff.upper === 'cp' && line[i] != null) {
        var crack = err ? err.severity : null;
        var yy = drawNote(gNotes, line[i], sg.x + sg.w / 2, sg.sys.upperTop, clefUpper, kind,
          { badge: crack === 'error' ? 'error' : crack === 'warn' ? 'warn' : null, errorSev: crack });
        dots.push({ index: i, staff: 'upper', x: sg.x + sg.w / 2, y: yy });
      } else if (partOfStaff.lower === 'cp' && line[i] != null) {
        var crack2 = err ? err.severity : null;
        var yy2 = drawNote(gNotes, line[i], sg.x + sg.w / 2, sg.sys.lowerTop, clefLower, kind,
          { badge: crack2 === 'error' ? 'error' : crack2 === 'warn' ? 'warn' : null, errorSev: crack2 });
        dots.push({ index: i, staff: 'lower', x: sg.x + sg.w / 2, y: yy2 });
      }
      // Cantus firmus
      if (pos === 0) {
        var cfPitch = cf[m];
        if (partOfStaff.upper === 'cf') {
          drawNote(gNotes, cfPitch, sg.x + sg.w / 2, sg.sys.upperTop, clefUpper, species === 1 ? 'whole' : 'whole', {});
        } else {
          drawNote(gNotes, cfPitch, sg.x + sg.w / 2, sg.sys.lowerTop, clefLower, 'whole', {});
        }
      }
    });

    // Vorhalts-Bindungen (4. Gattung): gleiche Tonhöhe über Taktgrenze
    if (species === 4) {
      for (var q = 1; q < line.length; q++) {
        if (line[q] != null && line[q - 1] != null && line[q] === line[q - 1]) {
          var sA = dots.filter(function (d) { return d.index === q - 1; })[0];
          var sB = dots.filter(function (d) { return d.index === q; })[0];
          if (sA && sB) {
            var yyA = sA.y + (sA.staff === 'upper' ? 8 : -8);
            var midX = (sA.x + sB.x) / 2;
            el('path', {
              d: 'M' + (sA.x + 6) + ' ' + (sA.y + 6) + ' Q ' + midX + ' ' + (sA.y + 18) + ' ' + (sB.x - 6) + ' ' + (sB.y + 6),
              'class': 'tie'
            }, gNotes);
          }
        }
      }
    }

    /* --- Playhead (mitlaufende Linie) --- */
    var phGroup = el('g', { 'class': 'playhead', opacity: 0 }, svg);
    var firstSys = geom.systems[0];
    el('line', {
      x1: 0, x2: 0,
      y1: firstSys.upperTop - 12,
      y2: firstSys.lowerTop + STAFF_H + 12,
      'class': 'playhead-line'
    }, phGroup);
    el('path', { d: 'M -6 0 L 6 0 L 0 8 Z', 'class': 'playhead-head' }, phGroup);

    function setPlayhead(beat) {
      if (beat == null) { phGroup.setAttribute('opacity', 0); return; }
      var sgHit = null;
      for (var k = 0; k < slotsG.length; k++) {
        var s = slotsG[k];
        if (beat >= s.startBeat && beat < s.startBeat + s.beatDur) { sgHit = s; break; }
      }
      if (!sgHit) {
        var lastSlot = slotsG[slotsG.length - 1];
        if (lastSlot && beat >= lastSlot.startBeat) sgHit = lastSlot;
      }
      if (!sgHit) { phGroup.setAttribute('opacity', 0); return; }
      var frac = Math.min(1, Math.max(0, (beat - sgHit.startBeat) / sgHit.beatDur));
      var px = sgHit.x + frac * sgHit.w;
      // Linie an das System der aktuellen Position anpassen
      var lineEl = phGroup.firstChild;
      lineEl.setAttribute('y1', sgHit.sys.upperTop - 12);
      lineEl.setAttribute('y2', sgHit.sys.lowerTop + STAFF_H + 12);
      phGroup.setAttribute('transform', 'translate(' + px + ',0)');
      phGroup.setAttribute('opacity', 1);
    }

    // Klick-Zonen (unsichtbar) je Slot und System
    var hit = [];
    slotsG.forEach(function (sg) {
      ['upper', 'lower'].forEach(function (key) {
        var top = key === 'upper' ? sg.sys.upperTop : sg.sys.lowerTop;
        var r = el('rect', {
          x: sg.x, y: top - 30, width: sg.w, height: STAFF_H + 60,
          'class': 'hit', 'data-index': sg.index, 'data-staff': key, 'data-part': partOfStaff[key]
        }, svg);
        hit.push({ index: sg.index, staff: key, part: partOfStaff[key], x: sg.x, y: top - 30, w: sg.w, h: STAFF_H + 60 });
      });
    });

    svg._cp = {
      geom: geom,
      slots: slotsG,
      setPlayhead: setPlayhead,
      dots: dots,
      hit: hit,
      clefUpper: clefUpper,
      clefLower: clefLower,
      partOfStaff: partOfStaff,
      staffTopOf: function (index) {
        var sg = slotsG[index];
        return sg ? { upper: sg.sys.upperTop, lower: sg.sys.lowerTop } : null;
      },
      pitchAt: function (clientX, clientY) {
        var rect = svg.getBoundingClientRect();
        var x = clientX - rect.left;
        var y = clientY - rect.top;
        var zone = null;
        for (var h = 0; h < hit.length; h++) {
          var z = hit[h];
          if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) { zone = z; break; }
        }
        if (!zone) return null;
        if (zone.part !== 'cp') return { index: zone.index, staff: zone.staff, part: 'cf' };
        var top = zone.staff === 'upper' ? svg._cp.slots[zone.index].sys.upperTop : svg._cp.slots[zone.index].sys.lowerTop;
        var clef = zone.staff === 'upper' ? clefUpper : clefLower;
        var bottomLine = top + STAFF_H;
        var refStep = stepOf(CLEF_REF[clef]);
        var steps = Math.round((bottomLine - y) / (SPACE / 2));
        var pitch = pitchFromStep(refStep + steps);
        return { index: zone.index, staff: zone.staff, part: 'cp', pitch: pitch };
      }
    };
    return svg._cp;
  }

  return {
    render: render,
    SPACE: SPACE,
    STAFF_H: STAFF_H,
    noteY: noteY,
    CLEF_REF: CLEF_REF,
    pitchFromStep: pitchFromStep
  };
})();
