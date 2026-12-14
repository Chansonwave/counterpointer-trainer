/* app.js — Zustand, Interaktion und UI des Counterpointer-Klons */
(function () {
  'use strict';

  var STORE_KEY = 'counterpointer-clone-v1';
  var T = Theory;

  var store = {
    lines: {},       // "cfKey:species:voice" -> [pitch|null]
    randoms: [],     // {id, mode, notes, seed, title}
    stats: { solved: {}, attempts: {} },
    prefs: { tempo: 80, metronome: false }
  };

  var state = {
    species: 1,
    mode: 'ionian',
    cfKey: null,
    cf: null,
    voice: 'upper',
    line: null,
    selected: null,
    errors: [],
    result: null,
    revealed: false,
    playIndex: null,
    width: null,
    tempo: 80,
    isSolution: false,
    undoStack: [],
    mobile: false
  };

  /** Smartphone/Tablet-Erkennung (schmale Viewport oder grober Zeiger) */
  function isMobileLayout() {
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    return window.innerWidth <= 900 || (coarse && window.innerWidth <= 1024);
  }

  /* ---------- Undo ---------- */

  function pushUndo() {
    state.undoStack.push(state.line.slice());
    if (state.undoStack.length > 25) state.undoStack.shift();
  }

  function undo() {
    var prev = state.undoStack.pop();
    if (!prev) { flash('Nichts rückgängig zu machen.'); return; }
    state.line = prev;
    state.isSolution = false;
    evaluate(true);
    renderScore(); renderStatus(); renderFeedback(); renderSpanInfo();
    flash('Rückgängig.');
  }

  /* ---------- Persistenz ---------- */

  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        store.lines = parsed.lines || {};
        store.randoms = parsed.randoms || [];
        store.stats = parsed.stats || { solved: {}, attempts: {} };
        store.prefs = parsed.prefs || store.prefs;
      }
    } catch (e) { console.warn('Speicher konnte nicht gelesen werden', e); }
  }
  var saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try {
        store.prefs.tempo = state.tempo;
        localStorage.setItem(STORE_KEY, JSON.stringify(store));
      } catch (e) { console.warn('Speichern fehlgeschlagen', e); }
    }, 220);
  }

  /* ---------- Element-Helfer ---------- */

  function $(id) { return document.getElementById(id); }
  function setText(id, value) { var n = $(id); if (n) n.textContent = value; }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- Cantus firmus ---------- */

  function cfKeyOf() { return state.cfKey; }
  function lineKey() { return cfKeyOf() + ':' + state.species + ':' + state.voice; }

  function allCFs() {
    var list = T.LIBRARY.map(function (e) {
      return { key: e.id, mode: e.mode, title: e.title, notes: e.notes.slice(), src: 'library' };
    });
    store.randoms.forEach(function (r) {
      list.push({ key: r.id, mode: r.mode, title: r.title, notes: r.notes.slice(), src: 'random' });
    });
    return list;
  }

  function findCF(key) {
    var all = allCFs();
    for (var i = 0; i < all.length; i++) if (all[i].key === key) return all[i];
    return null;
  }

  function makeRandomCF(modeKey) {
    var mode = T.MODES[modeKey] || T.MODES.dorian;
    var seed = (Date.now() ^ (Math.random() * 0xffffffff)) >>> 0;
    var notes = T.generateCF(modeKey, 11 + Math.floor(Math.random() * 4), seed);
    if (!notes) return null;
    var id = 'rnd-' + seed;
    var entry = {
      id: id, mode: modeKey, seed: seed,
      title: mode.name + ' · Zufall #' + String(seed).slice(-4),
      notes: notes.slice()
    };
    store.randoms.unshift(entry);
    if (store.randoms.length > 24) store.randoms.pop();
    return { key: id, mode: modeKey, title: entry.title, notes: notes.slice(), src: 'random' };
  }

  function loadExercise(opts) {
    opts = opts || {};
    var cf = findCF(state.cfKey);
    if (!cf) {
      state.cfKey = T.LIBRARY[0].id;
      cf = findCF(state.cfKey);
    }
    state.cf = cf.notes;
    state.mode = cf.mode;
    var key = lineKey();
    var stored = store.lines[key];
    var need = T.totalSlots(state.cf.length, state.species);
    if (stored && stored.length === need) {
      state.line = stored.slice();
    } else {
      state.line = T.emptyLine(state.cf.length, state.species);
    }
    state.selected = opts.keepSelection ? Math.min(state.selected == null ? 0 : state.selected, need - 1) : 0;
    state.revealed = false;
    state.isSolution = false;
    state.undoStack = [];
    evaluate(true);
    renderAll();
  }

  /* ---------- Bewertung ---------- */

  function evaluate(silent) {
    var res = T.evaluate({
      species: state.species,
      mode: state.mode,
      cf: state.cf,
      line: state.line,
      voice: state.voice
    });
    state.result = res;
    state.errors = state.revealed ? res.errors : (silent ? [] : res.errors);
    store.lines[lineKey()] = state.line.slice();
    if (state.revealed && res.perfect && !state.isSolution) {
      store.stats.solved[lineKey()] = true;
    }
    save();
    return res;
  }

  /* ---------- Zeichnen ---------- */

  function renderScore() {
    var svg = $('score');
    var panel = svg.parentNode;
    state.mobile = isMobileLayout();
    state.width = state.mobile
      ? Math.max(300, panel.clientWidth - 16)
      : Math.max(520, panel.clientWidth - 26);
    Notation.render(svg, {
      species: state.species,
      cf: state.cf,
      line: state.line,
      voice: state.voice,
      selected: state.selected,
      errors: state.errors,
      playIndex: state.playIndex,
      width: state.width,
      mobile: state.mobile
    });
    renderEmptyHint();
    if (state.mobile) scrollToSlot(state.playIndex != null ? state.playIndex : state.selected);
  }

  /** Auf dem Smartphone den aktiven Takt ins Bild holen */
  function scrollToSlot(index) {
    if (index == null || !index) return;
    var svg = $('score');
    if (!svg || !svg._cp) return;
    var sg = svg._cp.slots[index];
    if (!sg) return;
    var paper = svg.parentNode;
    var visibleLeft = paper.scrollLeft + 40;
    var visibleRight = paper.scrollLeft + paper.clientWidth - 40;
    if (sg.x < visibleLeft || sg.x + sg.w > visibleRight) {
      paper.scrollTo({ left: Math.max(0, sg.x - paper.clientWidth / 2), behavior: 'smooth' });
    }
  }

  function renderEmptyHint() {
    var hint = $('emptyHint');
    var filled = state.line.filter(function (p) { return p != null; }).length;
    if (filled === 0) {
      hint.classList.remove('hidden');
      hint.textContent = state.voice === 'upper'
        ? 'Klicke in das obere System, um deine erste Note über dem Cantus firmus zu setzen.'
        : 'Klicke in das untere System, um deine erste Note unter dem Cantus firmus zu setzen.';
    } else {
      hint.classList.add('hidden');
    }
  }

  function renderStatus() {
    var res = state.result;
    var filled = state.line.filter(function (p) { return p != null; }).length;
    var total = state.line.length;
    $('stFilled').textContent = filled + ' / ' + total;
    var errBox = $('stErrors');
    var verdict = $('stVerdict');
    var bar = $('stBar');

    if (state.isSolution && res && res.errorCount === 0 && !res.missing) {
      errBox.textContent = '0';
      errBox.className = 'big good';
      verdict.textContent = 'Musterlösung · regelkonform' + (res.warnCount ? ' · ' + plural(res.warnCount, 'Hinweis', 'Hinweise') : '');
      verdict.className = 'verdict good';
      bar.style.width = '100%';
      bar.className = 'bar-fill good';
      widget('muster');
      return;
    }
    if (!state.revealed) {
      errBox.textContent = '—';
      verdict.textContent = 'Noch nicht geprüft';
      verdict.className = 'verdict';
      bar.style.width = '0%';
      widget('pruefen');
      return;
    }
    errBox.textContent = String(res.errorCount);
    errBox.className = 'big ' + (res.errorCount ? 'bad' : 'good');
    if (res.missing) {
      verdict.textContent = 'Es fehlen noch ' + res.missing + ' Noten.';
      verdict.className = 'verdict warn';
    } else if (res.errorCount === 0) {
      verdict.textContent = res.warnCount
        ? 'Regelkonform — ' + plural(res.warnCount, 'stilistischer Hinweis', 'stilistische Hinweise') + '.'
        : 'Regelkonform. Sauber geschrieben!';
      verdict.className = 'verdict good';
    } else {
      verdict.textContent = plural(res.errorCount, 'Regelverstoß', 'Regelverstöße') +
        (res.warnCount ? ' · ' + plural(res.warnCount, 'Hinweis', 'Hinweise') : '');
      verdict.className = 'verdict bad';
    }
    var pct = total ? Math.round(((total - res.missing) / total) * 100) : 0;
    bar.style.width = pct + '%';
    bar.className = 'bar-fill' + (res.errorCount ? ' bad' : ' good');
    widget(res.errorCount ? 'fehler' : 'sauber');
  }

  /** Plural-Helfer für saubere deutsche Texte */
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  function widget(kind) {
    var box = $('widgetBox');
    box.className = 'widget ' + kind;
    var map = {
      pruefen: { t: 'Bereit?', s: 'Setze Noten und drücke „Prüfen".' },
      fehler: { t: 'Weiter feilen', s: 'Klicke einen Hinweis unten an — der Ton wird markiert.' },
      sauber: { t: 'Sauber!', s: 'Nächster Schritt: Tempo hören, dann neue Gattung oder neuer CF.' },
      muster: { t: 'Musterlösung', s: 'Höre sie an, dann leere sie und schreibe es selbst — ⌘Z holt deinen Stand zurück.' }
    };
    var m = map[kind] || map.pruefen;
    $('widgetTitle').textContent = m.t;
    $('widgetSub').textContent = m.s;
  }

  function renderFeedback() {
    var list = $('fbList');
    list.innerHTML = '';
    if (!state.revealed) {
      var empty = el('div', 'fb-empty', 'Prüfe deine Arbeit, um Rückmeldungen zu sehen.');
      list.appendChild(empty);
      return;
    }
    var errs = (state.errors || []).slice().sort(function (a, b) {
      var sev = { error: 0, warn: 1, info: 2 };
      if (a.index < 0 && b.index >= 0) return 1;
      if (b.index < 0 && a.index >= 0) return -1;
      return (a.index - b.index) || (sev[a.severity] - sev[b.severity]);
    });
    if (!errs.length) {
      list.appendChild(el('div', 'fb-empty good', 'Keine Beanstandungen — alle Regeln der Gattung sind erfüllt.'));
      return;
    }
    errs.forEach(function (e) {
      var row = el('button', 'fb-row ' + e.severity);
      var idx = el('span', 'fb-idx', e.index >= 0 ? String(e.index + 1) : '!');
      var txt = el('span', 'fb-text', e.message);
      row.appendChild(idx);
      row.appendChild(txt);
      if (e.index >= 0) {
        row.addEventListener('click', function () {
          state.selected = e.index;
          renderScore();
          renderSpanInfo();
        });
      }
      list.appendChild(row);
    });
  }

  function renderSpanInfo() {
    var box = $('spanInfo');
    box.innerHTML = '';
    var i = state.selected;
    if (i == null || state.line[i] == null) {
      box.appendChild(el('div', 'muted', 'Wähle eine Note, um das Intervall zum Cantus firmus zu sehen.'));
      return;
    }
    var slots = T.SLOTS[state.species];
    var measureIdx = T.measureOfIndex(i, state.species);
    var cfPitch = state.cf[Math.min(state.cf.length - 1, measureIdx)];
    var p = state.line[i];
    var info = T.intervalInfo(Math.min(p, cfPitch), Math.max(p, cfPitch));
    var cons = T.isConsonance(info);
    var row = el('div', 'span-row');
    row.appendChild(el('span', 'span-note', T.nameOf(p) + ' über ' + T.nameOf(cfPitch)));
    row.appendChild(el('span', 'span-iv ' + (cons ? 'good' : 'bad'), info.label + ' · ' + (cons ? 'Konsonanz' : 'Dissonanz')));
    box.appendChild(row);
    var q = el('div', 'muted small');
    var beat = i === state.line.length - 1 ? 1 : T.posOfIndex(i, state.species) * (4 / slots) + 1;
    q.textContent = 'Takt ' + (measureIdx + 1) + ', Zählzeit ' + beat + ' · ' + info.german;
    box.appendChild(q);
  }

  function renderHeader() {
    var sp = T.SPECIES[state.species];
    setText('exSpecies', sp.name);
    setText('exSub', sp.sub);
    var mode = T.MODES[state.mode];
    setText('exMeta', state.cf.length + ' Töne · ' + mode.name + ' · ' + (state.voice === 'upper' ? 'Gegenstimme oben' : 'Gegenstimme unten'));
    document.querySelectorAll('#speciesTabs button').forEach(function (b) {
      b.classList.toggle('active', parseInt(b.dataset.species, 10) === state.species);
    });
    document.querySelectorAll('#voiceSeg button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.voice === state.voice);
    });
    var solvedCount = Object.keys(store.stats.solved).length;
    setText('stSolved', String(solvedCount));
    setText('speciesSummary', sp.summary);
    setText('paperFoot', 'Counterpointer · ' + sp.name + ' · ' + mode.name + ' auf ' + mode.tonicName + ' · ' + state.cf.length + ' Takte');
    var legend = $('staffLegend');
    if (legend) {
      legend.innerHTML = '';
      var top = state.voice === 'upper' ? 'Gegenstimme' : 'Cantus firmus';
      var bottom = state.voice === 'upper' ? 'Cantus firmus' : 'Gegenstimme';
      legend.innerHTML = 'oben: <b>' + top + '</b><span class="sep">·</span>unten: <b>' + bottom + '</b>';
    }
  }

  function renderAll() {
    renderHeader();
    renderScore();
    renderStatus();
    renderFeedback();
    renderSpanInfo();
    syncSelects();
  }

  function syncSelects() {
    var cfSel = $('cfSel');
    var modeSel = $('modeSel');
    if (modeSel.value !== state.mode) modeSel.value = state.mode;
    cfSel.innerHTML = '';
    var list = allCFs().filter(function (c) { return c.mode === state.mode; });
    if (!list.length) list = allCFs();
    list.forEach(function (c) {
      var o = document.createElement('option');
      o.value = c.key;
      o.textContent = c.title + (c.src === 'random' ? ' (generiert)' : '');
      if (c.key === state.cfKey) o.selected = true;
      cfSel.appendChild(o);
    });
    if (!list.some(function (c) { return c.key === state.cfKey; }) && list.length) {
      state.cfKey = list[0].key;
      cfSel.value = state.cfKey;
    }
  }

  /* ---------- Noteneingabe ---------- */

  function setNote(index, pitch) {
    if (index == null || index < 0 || index >= state.line.length) return;
    pushUndo();
    state.isSolution = false;
    var target = pitch;
    var part = state.voice === 'upper' ? { min: 55, max: 84 } : { min: 36, max: 64 };
    target = Math.max(part.min, Math.min(part.max, target));
    state.line[index] = target;
    state.selected = index;
    Sound.preview(target, 'cp');
    afterEdit();
  }

  function afterEdit() {
    evaluate(true);
    renderScore();
    renderStatus();
    renderFeedback();
    renderSpanInfo();
  }

  function moveSelected(delta) {
    var i = state.selected;
    if (i == null) return;
    if (state.line[i] == null) {
      var cfPitch = state.cf[Math.min(state.cf.length - 1, T.measureOfIndex(i, state.species))];
      setNote(i, cfPitch + (state.voice === 'upper' ? 12 : -12));
      return;
    }
    setNote(i, state.line[i] + delta);
  }

  function clearSelected() {
    var i = state.selected;
    if (i == null) return;
    pushUndo();
    state.isSolution = false;
    state.line[i] = null;
    afterEdit();
  }

  /* ---------- Musterlösung ---------- */

  function showSolution() {
    if (typeof Solution === 'undefined') { flash('Musterlösungs-Modul nicht geladen.'); return; }
    var btn = $('btnSolution');
    btn.disabled = true;
    var old = btn.textContent;
    btn.textContent = '💡 rechne …';
    // kurz warten, damit der Button-Zustand sichtbar wird, dann synchron rechnen
    setTimeout(function () {
      var t0 = Date.now();
      var sol = null;
      try {
        sol = Solution.generate({
          species: state.species, mode: state.mode, cf: state.cf, voice: state.voice
        }, { seed: (Date.now() >>> 0) });
      } catch (err) {
        console.error(err);
      }
      btn.disabled = false;
      btn.textContent = old;
      if (!sol) {
        flash('Für diesen Cantus firmus wurde keine Lösung gefunden — bitte Zufalls-CF probieren.');
        return;
      }
      pushUndo();
      state.line = sol;
      state.selected = 0;
      state.isSolution = true;
      state.revealed = true;
      evaluate();
      renderAll();
      var res = state.result;
      flash('Musterlösung eingetragen (' + plural(res.warnCount, 'Hinweis', 'Hinweise') +
        ', ' + (Date.now() - t0) + ' ms). ⌘Z macht es rückgängig.');
    }, 30);
  }

  /* ---------- Transport ---------- */

  /** Startbeat und Dauer einer Position (Schlusston = ganze Note) */
  function slotTiming(i, total) {
    var slots = T.SLOTS[state.species];
    var beats = 4 / slots;
    if (i === total - 1) return { start: (state.cf.length - 1) * 4, dur: 4 };
    return { start: i * beats, dur: beats };
  }

  function buildEvents(onlyCp) {
    var events = [];
    var ticks = [];
    if (!onlyCp) {
      state.cf.forEach(function (p, m) {
        events.push({ pitch: p, start: m * 4, dur: 4, voice: 'cf' });
      });
    }
    state.line.forEach(function (p, i) {
      if (p == null) return;
      var t = slotTiming(i, state.line.length);
      events.push({ pitch: p, start: t.start, dur: t.dur, voice: 'cp' });
      ticks.push({ index: i, beat: t.start });
    });
    return { events: events, ticks: ticks };
  }

  function playScore() {
    var onlyCp = $('onlyCp').checked;
    var built = buildEvents(onlyCp);
    if (!built.events.length) return;
    Sound.play(built.events, state.tempo, {
      metronome: $('metronome').checked,
      ticks: built.ticks,
      onTick: function (index) {
        state.playIndex = index;
        renderScore();
      },
      onEnd: function () {
        state.playIndex = null;
        renderScore();
      }
    });
    $('btnPlay').classList.add('playing');
    setTimeout(function () { $('btnPlay').classList.remove('playing'); }, 300);
  }

  function stopPlay() {
    Sound.stop();
    state.playIndex = null;
    renderScore();
  }

  /* ---------- MIDI-Export ---------- */

  function exportMidi() {
    var cfNotes = state.cf.map(function (p, m) { return { pitch: p, start: m * 4, dur: 4 }; });
    var cpNotes = [];
    state.line.forEach(function (p, i) {
      if (p == null) return;
      var t = slotTiming(i, state.line.length);
      cpNotes.push({ pitch: p, start: t.start, dur: t.dur });
    });
    if (!cpNotes.length) {
      flash('Noch keine Gegenstimme — nichts zu exportieren.');
      return;
    }
    var bytes = MidiFile.build([
      { name: 'Cantus firmus', channel: 0, program: 52, notes: cfNotes },
      { name: 'Gegenstimme', channel: 1, program: 19, notes: cpNotes }
    ], state.tempo);
    var name = 'kontrapunkt-' + state.species + '-gattung-' + state.mode + '.mid';
    MidiFile.download(name, bytes);
    flash('MIDI-Datei erzeugt: ' + name);
  }

  var flashTimer = null;
  function flash(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ---------- Leitfaden ---------- */

  function openGuide(tab) {
    var modal = $('guideModal');
    modal.classList.remove('hidden');
    var body = $('guideBody');
    body.innerHTML = '';
    var sp = GUIDE.species[state.species];
    var tabs = $('guideTabs');
    tabs.innerHTML = '';
    ['Allgemein', 'Gattung', 'Glossar'].forEach(function (label, idx) {
      var b = el('button', 'guide-tab' + (idx === tab ? ' active' : ''), label);
      b.addEventListener('click', function () { openGuide(idx); });
      tabs.appendChild(b);
    });
    if (tab === 0) {
      GUIDE.general.forEach(function (sec) {
        body.appendChild(el('h3', null, sec.title));
        body.appendChild(el('p', null, sec.text));
      });
    } else if (tab === 1) {
      body.appendChild(el('h2', null, sp.title));
      body.appendChild(el('p', 'lead', sp.intro));
      var ul = el('ul', 'rule-list');
      sp.rules.forEach(function (r) { ul.appendChild(el('li', null, r)); });
      body.appendChild(ul);
      body.appendChild(el('p', 'muted small', 'Tipp: Der Leitfaden beschreibt den strengen Satz nach Fux. In der fünften Gattung prüft die App bewusst milder.'));
    } else {
      var dl = el('dl', 'glossary');
      GUIDE.glossary.forEach(function (g) {
        dl.appendChild(el('dt', null, g[0]));
        dl.appendChild(el('dd', null, g[1]));
      });
      body.appendChild(dl);
    }
    body.scrollTop = 0;
  }

  /* ---------- Verdrahtung ---------- */

  function buildSpeciesTabs() {
    var wrap = $('speciesTabs');
    wrap.innerHTML = '';
    [1, 2, 3, 4, 5].forEach(function (n) {
      var b = el('button', null);
      b.dataset.species = String(n);
      b.innerHTML = '<span class="num">' + n + '</span><span class="lbl">' + T.SPECIES[n].name.replace(' Gattung', '') + '</span>';
      b.addEventListener('click', function () {
        if (state.species === n) return;
        state.species = n;
        loadExercise();
      });
      wrap.appendChild(b);
    });
  }

  function wire() {
    buildSpeciesTabs();

    var modeSel = $('modeSel');
    Object.keys(T.MODES).forEach(function (k) {
      var o = document.createElement('option');
      o.value = k;
      o.textContent = T.MODES[k].name + ' auf ' + T.MODES[k].tonicName;
      modeSel.appendChild(o);
    });
    modeSel.value = state.mode;
    modeSel.addEventListener('change', function () {
      state.mode = modeSel.value;
      var list = allCFs().filter(function (c) { return c.mode === state.mode; });
      if (!list.length) list = allCFs();
      state.cfKey = list[0].key;
      loadExercise();
    });

    $('cfSel').addEventListener('change', function () {
      state.cfKey = $('cfSel').value;
      loadExercise();
    });

    $('btnRandom').addEventListener('click', function () {
      var made = makeRandomCF(state.mode);
      if (!made) { flash('Konnte keinen gültigen Cantus firmus erzeugen.'); return; }
      state.cfKey = made.key;
      loadExercise();
      flash('Neuer Cantus firmus: ' + made.title);
    });

    document.querySelectorAll('#voiceSeg button').forEach(function (b) {
      b.addEventListener('click', function () {
        if (state.voice === b.dataset.voice) return;
        state.voice = b.dataset.voice;
        loadExercise();
      });
    });

    $('btnPlay').addEventListener('click', playScore);
    $('btnStop').addEventListener('click', stopPlay);

    var tempo = $('tempo');
    tempo.value = String(state.tempo);
    $('tempoVal').textContent = String(state.tempo);
    tempo.addEventListener('input', function () {
      state.tempo = parseInt(tempo.value, 10);
      $('tempoVal').textContent = tempo.value;
      save();
    });

    $('metronome').addEventListener('change', function () { save(); });

    $('btnEval').addEventListener('click', function () {
      state.revealed = true;
      state.isSolution = false;
      evaluate();
      renderAll();
      var r = state.result;
      if (r.perfect) flash('Regelkonform — gut gemacht!');
      else flash(r.missing ? plural(r.missing, 'Note fehlt', 'Noten fehlen') + ' noch.'
        : plural(r.errorCount, 'Regelverstoß', 'Regelverstöße') + ' gefunden.');
    });

    $('btnSolution').addEventListener('click', showSolution);

    $('btnClear').addEventListener('click', function () {
      if (!confirm('Gegenstimme vollständig leeren?')) return;
      pushUndo();
      state.line = T.emptyLine(state.cf.length, state.species);
      state.revealed = false;
      state.isSolution = false;
      state.selected = 0;
      evaluate(true);
      renderAll();
    });

    $('btnMidi').addEventListener('click', exportMidi);
    $('btnDel').addEventListener('click', function () { clearSelected(); });
    $('btnUndo').addEventListener('click', function () { undo(); });
    $('btnPlayM').addEventListener('click', function () {
      if (Sound.isPlaying()) stopPlay(); else playScore();
    });

    $('btnGuide').addEventListener('click', function () { openGuide(1); });
    $('guideClose').addEventListener('click', function () {
      $('guideModal').classList.add('hidden');
    });
    $('guideModal').addEventListener('click', function (ev) {
      if (ev.target === $('guideModal')) $('guideModal').classList.add('hidden');
    });

    var svg = $('score');
    // pointerdown deckt Maus, Stift und Finger ab (iOS tippt damit ohne 300-ms-Verzögerung)
    svg.addEventListener('pointerdown', function (ev) {
      if (!svg._cp) return;
      var hit = svg._cp.pitchAt(ev.clientX, ev.clientY);
      if (!hit) return;
      if (ev.pointerType === 'touch') ev.preventDefault();
      if (hit.part === 'cf') {
        if (T.posOfIndex(hit.index, state.species) === 0) {
          Sound.preview(state.cf[T.measureOfIndex(hit.index, state.species)], 'cf');
        }
        return;
      }
      // Auf Touch: erneutes Tippen auf denselben Ton löscht ihn (kein Rechtsklick)
      if (ev.pointerType !== 'mouse' && state.line[hit.index] === hit.pitch) {
        pushUndo();
        state.isSolution = false;
        state.line[hit.index] = null;
        state.selected = hit.index;
        afterEdit();
        return;
      }
      setNote(hit.index, hit.pitch);
      // Auf Touch nach dem Setzen zur nächsten Position weiterrücken (zügige Eingabe)
      if (ev.pointerType !== 'mouse' && hit.index < state.line.length - 1) {
        state.selected = hit.index + 1;
        renderScore();
        renderSpanInfo();
      }
    });

    svg.addEventListener('contextmenu', function (ev) {
      if (!svg._cp) return;
      var hit = svg._cp.pitchAt(ev.clientX, ev.clientY);
      if (hit && hit.part === 'cp') {
        ev.preventDefault();
        state.line[hit.index] = null;
        state.selected = hit.index;
        afterEdit();
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (!$('guideModal').classList.contains('hidden')) {
        if (ev.key === 'Escape') $('guideModal').classList.add('hidden');
        return;
      }
      var tag = (ev.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'select' || tag === 'textarea') return;

      if (ev.key === 'ArrowUp') { ev.preventDefault(); moveSelected(ev.shiftKey ? 12 : 1); return; }
      if (ev.key === 'ArrowDown') { ev.preventDefault(); moveSelected(ev.shiftKey ? -12 : -1); return; }
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
        ev.preventDefault();
        var d = ev.key === 'ArrowRight' ? 1 : -1;
        state.selected = Math.max(0, Math.min(state.line.length - 1, (state.selected == null ? 0 : state.selected) + d));
        renderScore(); renderSpanInfo();
        return;
      }
      if (ev.key === 'Backspace' || ev.key === 'Delete') { ev.preventDefault(); clearSelected(); return; }
      if (ev.key.toLowerCase() === 'z' && (ev.metaKey || ev.ctrlKey)) { ev.preventDefault(); undo(); return; }
      if (ev.key === ' ') { ev.preventDefault(); if (Sound.isPlaying()) stopPlay(); else playScore(); return; }
      if (ev.key === 'Enter') { ev.preventDefault(); $('btnEval').click(); return; }
      if (/^[a-gA-G]$/.test(ev.key) && ev.metaKey === false && ev.ctrlKey === false) {
        var i = state.selected;
        if (i == null) return;
        var cur = state.line[i];
        var octBase = cur == null
          ? (state.voice === 'upper' ? 5 : 3)
          : T.octaveOf(cur);
        var letter = ev.key.toUpperCase();
        var pcs = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
        var cand = (octBase + 1) * 12 + pcs[letter];
        if (cur != null && Math.abs(cand - cur) > 6) cand += (cand < cur ? 12 : -12);
        setNote(i, cand);
      }
    });

    window.addEventListener('resize', function () {
      clearTimeout(window._cpResize);
      window._cpResize = setTimeout(function () { renderScore(); }, 120);
    });
    window.addEventListener('orientationchange', function () {
      setTimeout(function () { renderScore(); }, 250);
    });

    // PWA: Service Worker nur über http(s) — unter file:// nicht erlaubt
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('sw.js').catch(function (e) {
        console.warn('Service Worker nicht registriert', e);
      });
    }
  }

  /* ---------- Start ---------- */

  function init() {
    load();
    state.tempo = store.prefs.tempo || 80;
    state.mode = 'ionian';
    state.cfKey = T.LIBRARY[0].id;
    wire();
    $('metronome').checked = !!store.prefs.metronome;
    loadExercise();
    var filled = Object.keys(store.lines).length;
    if (filled) flash('Gespeicherte Arbeit geladen (' + filled + ' Übungen).');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
