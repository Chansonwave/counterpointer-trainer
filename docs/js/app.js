/* app.js — Zustand, Interaktion und UI des Counterpointer-Klons */
(function () {
  'use strict';

  var STORE_KEY = 'counterpointer-clone-v1';
  var APP_VERSION = '1.4';
  var APP_BUILD = '2026-12-14';
  var T = Theory;

  var store = {
    lines: {},       // "cfKey:species:voice" -> [pitch|null]
    randoms: [],     // {id, mode, notes, seed}
    stats: { solved: {}, attempts: {} },
    prefs: { tempo: 84, tempoMax: 150, metronome: false, lang: 'de' },
    session: null    // {species, cfKey, mode, voice, selected}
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
    playing: false,
    playBeat: null,
    width: null,
    tempo: 84,
    tempoMax: 150,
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
    if (!prev) { flash(t('toast.undoNothing')); return; }
    state.line = prev;
    state.isSolution = false;
    evaluate(true);
    renderScore(); renderStatus(); renderFeedback(); renderSpanInfo();
    flash(t('toast.undo'));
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
        store.prefs = Object.assign(store.prefs, parsed.prefs || {});
        store.session = parsed.session || null;
      }
    } catch (e) { console.warn('storage read failed', e); }
  }

  var saveTimer = null;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try {
        store.prefs.tempo = state.tempo;
        store.prefs.tempoMax = state.tempoMax;
        store.prefs.metronome = $('metronome').checked;
        store.session = {
          species: state.species,
          cfKey: state.cfKey,
          mode: state.mode,
          voice: state.voice,
          selected: state.selected
        };
        localStorage.setItem(STORE_KEY, JSON.stringify(store));
      } catch (e) { console.warn('storage write failed', e); }
    }, 200);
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
  /** Plural über die Sprachdatei: "3 Hinweise" / "3 hints" (Schlüssel mit Singular|Plural) */
  function plural(n, key) {
    return t(key, { n: n });
  }

  /* ---------- Cantus firmus ---------- */

  function cfTitle(entry) {
    if (entry.titleKey) return t(entry.titleKey);
    if (entry.mode && entry.seed != null) {
      return t('cf.random.title', { mode: t('mode.' + entry.mode), seed: String(entry.seed).slice(-4) });
    }
    return entry.title || entry.id;
  }

  function allCFs() {
    var list = T.LIBRARY.map(function (e) {
      return { key: e.id, mode: e.mode, titleKey: e.titleKey, notes: e.notes.slice(), src: 'library' };
    });
    store.randoms.forEach(function (r) {
      list.push({ key: r.id, mode: r.mode, seed: r.seed, notes: r.notes.slice(), src: 'random' });
    });
    return list;
  }

  function findCF(key) {
    var all = allCFs();
    for (var i = 0; i < all.length; i++) if (all[i].key === key) return all[i];
    return null;
  }

  function makeRandomCF(modeKey) {
    var seed = (Date.now() ^ (Math.random() * 0xffffffff)) >>> 0;
    var notes = T.generateCF(modeKey, 11 + Math.floor(Math.random() * 4), seed);
    if (!notes) return null;
    var id = 'rnd-' + seed;
    store.randoms.unshift({ id: id, mode: modeKey, seed: seed, notes: notes.slice() });
    if (store.randoms.length > 24) store.randoms.pop();
    return { key: id, mode: modeKey, seed: seed, notes: notes.slice(), src: 'random' };
  }

  function lineKey() { return state.cfKey + ':' + state.species + ':' + state.voice; }

  function loadExercise(opts) {
    opts = opts || {};
    var cf = findCF(state.cfKey);
    if (!cf) {
      state.cfKey = T.LIBRARY[0].id;
      cf = findCF(state.cfKey);
    }
    state.cf = cf.notes;
    state.mode = cf.mode;
    var stored = store.lines[lineKey()];
    var need = T.totalSlots(state.cf.length, state.species);
    if (stored && stored.length === need) {
      state.line = stored.slice();
    } else {
      state.line = T.emptyLine(state.cf.length, state.species);
    }
    var wantSelected = opts.keepSelection ? state.selected : (store.session && opts.restoreSelection ? store.session.selected : 0);
    state.selected = Math.max(0, Math.min(need - 1, wantSelected == null ? 0 : wantSelected));
    state.revealed = !!(opts.keepRevealed && state.revealed);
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
    if (state.playing && state.playBeat != null && svg._cp) svg._cp.setPlayhead(state.playBeat);
    // vertikal zentrieren, solange das Notenbild in das Blatt passt
    var svgH = parseInt(svg.getAttribute('height'), 10) || 0;
    panel.style.alignItems = svgH + 24 < panel.clientHeight ? 'center' : 'flex-start';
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
    if (!hint) return;
    var filled = state.line.filter(function (p) { return p != null; }).length;
    if (filled === 0) {
      hint.classList.remove('hidden');
      hint.textContent = t(state.voice === 'upper' ? 'hint.emptyUpper' : 'hint.emptyLower');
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
      verdict.textContent = t('status.solution') +
        (res.warnCount ? ' · ' + plural(res.warnCount, 'status.hints') : '');
      verdict.className = 'verdict good';
      bar.style.width = '100%';
      bar.className = 'bar-fill good';
      widget('muster');
      return;
    }
    if (!state.revealed) {
      errBox.textContent = '—';
      verdict.textContent = t('status.notChecked');
      verdict.className = 'verdict';
      bar.style.width = '0%';
      widget('pruefen');
      return;
    }
    errBox.textContent = String(res.errorCount);
    errBox.className = 'big ' + (res.errorCount ? 'bad' : 'good');
    if (res.missing) {
      verdict.textContent = t('status.missing', { n: res.missing });
      verdict.className = 'verdict warn';
    } else if (res.errorCount === 0) {
      verdict.textContent = res.warnCount
        ? t('status.cleanWithHints', { hints: plural(res.warnCount, 'status.styleHints') })
        : t('status.clean');
      verdict.className = 'verdict good';
    } else {
      verdict.textContent = plural(res.errorCount, 'status.violations') +
        (res.warnCount ? ' · ' + plural(res.warnCount, 'status.hints') : '');
      verdict.className = 'verdict bad';
    }
    var pct = total ? Math.round(((total - res.missing) / total) * 100) : 0;
    bar.style.width = pct + '%';
    bar.className = 'bar-fill' + (res.errorCount ? ' bad' : ' good');
    widget(res.errorCount ? 'fehler' : 'sauber');
  }

  function widget(kind) {
    var box = $('widgetBox');
    box.className = 'widget ' + kind;
    var map = {
      pruefen: ['status.widgetReadyT', 'status.widgetReadyS'],
      fehler: ['status.widgetFixT', 'status.widgetFixS'],
      sauber: ['status.widgetCleanT', 'status.widgetCleanS'],
      muster: ['status.widgetSolutionT', 'status.widgetSolutionS']
    };
    var m = map[kind] || map.pruefen;
    $('widgetTitle').textContent = t(m[0]);
    $('widgetSub').textContent = t(m[1]);
  }

  function renderFeedback() {
    var list = $('fbList');
    list.innerHTML = '';
    if (!state.revealed) {
      list.appendChild(el('div', 'fb-empty', t('fb.empty')));
      return;
    }
    var errs = (state.errors || []).slice().sort(function (a, b) {
      var sev = { error: 0, warn: 1, info: 2 };
      if (a.index < 0 && b.index >= 0) return 1;
      if (b.index < 0 && a.index >= 0) return -1;
      return (a.index - b.index) || (sev[a.severity] - sev[b.severity]);
    });
    if (!errs.length) {
      list.appendChild(el('div', 'fb-empty good', t('fb.clean')));
      return;
    }
    errs.forEach(function (e) {
      var row = el('button', 'fb-row ' + e.severity);
      row.appendChild(el('span', 'fb-idx', e.index >= 0 ? String(e.index + 1) : '!'));
      row.appendChild(el('span', 'fb-text', I18n.ruleText(e)));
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
      box.appendChild(el('div', 'muted', t('span.select')));
      return;
    }
    var slots = T.SLOTS[state.species];
    var measureIdx = T.measureOfIndex(i, state.species);
    var cfPitch = state.cf[Math.min(state.cf.length - 1, measureIdx)];
    var p = state.line[i];
    var info = T.intervalInfo(Math.min(p, cfPitch), Math.max(p, cfPitch));
    var cons = T.isConsonance(info);
    var row = el('div', 'span-row');
    row.appendChild(el('span', 'span-note', t('span.over', { note: T.nameOf(p), cf: T.nameOf(cfPitch) })));
    row.appendChild(el('span', 'span-iv ' + (cons ? 'good' : 'bad'),
      info.label + ' · ' + t(cons ? 'span.consonant' : 'span.dissonant')));
    box.appendChild(row);
    var beat = i === state.line.length - 1 ? 1 : T.posOfIndex(i, state.species) * (4 / slots) + 1;
    box.appendChild(el('div', 'muted small', t('span.pos', {
      bar: measureIdx + 1,
      beat: beat,
      interval: t('interval.' + info.label) !== 'interval.' + info.label
        ? t('interval.' + info.label)
        : info.german
    })));
  }

  /* ---------- Fortschritt ---------- */

  /** Gesamtzahl der Übungen: Bibliotheks-CF × Gattung × Stimmlage */
  function progressModel() {
    var cfs = T.LIBRARY.map(function (e) { return e.id; });
    var perSpecies = {};
    var done = 0, total = 0;
    [1, 2, 3, 4, 5].forEach(function (sp) {
      var d = 0, tt = 0;
      cfs.forEach(function (id) {
        ['upper', 'lower'].forEach(function (voice) {
          tt++;
          if (store.stats.solved[id + ':' + sp + ':' + voice]) d++;
        });
      });
      perSpecies[sp] = { done: d, total: tt };
      done += d; total += tt;
    });
    return { done: done, total: total, perSpecies: perSpecies };
  }

  function renderProgress() {
    var m = progressModel();
    var pct = m.total ? Math.round((m.done / m.total) * 100) : 0;
    setText('pgPercent', t('progress.percent', { p: pct }));
    setText('pgCount', t('progress.of', { done: m.done, total: m.total }));
    var bar = $('pgBar');
    if (bar) bar.style.width = pct + '%';

    var list = $('pgList');
    if (!list) return;
    list.innerHTML = '';
    if (!m.done) {
      list.appendChild(el('div', 'prog-empty muted small', t('progress.none')));
    }
    [1, 2, 3, 4, 5].forEach(function (sp) {
      var d = m.perSpecies[sp];
      var row = el('div', 'prog-row');
      row.appendChild(el('span', 'prog-name', t(T.SPECIES[sp].shortKey)));
      var track = el('div', 'prog-track');
      var fill = el('div', 'prog-fill');
      fill.style.width = (d.total ? Math.round((d.done / d.total) * 100) : 0) + '%';
      track.appendChild(fill);
      row.appendChild(track);
      row.appendChild(el('span', 'prog-num', d.done + '/' + d.total));
      list.appendChild(row);
    });
  }

  function renderHeader() {
    var sp = T.SPECIES[state.species];
    var mode = T.MODES[state.mode];
    setText('exSpecies', t(sp.nameKey));
    setText('exSub', t(sp.subKey));
    setText('exMeta', t('ex.meta', {
      notes: state.cf.length,
      mode: t(mode.nameKey) + ' ' + t('mode.on') + ' ' + mode.tonicName,
      voice: t(state.voice === 'upper' ? 'ex.voiceUpper' : 'ex.voiceLower')
    }));
    document.querySelectorAll('#speciesTabs button').forEach(function (b) {
      b.classList.toggle('active', parseInt(b.dataset.species, 10) === state.species);
    });
    document.querySelectorAll('#voiceSeg button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.voice === state.voice);
    });
    setText('stSolved', String(progressModel().done));
    setText('speciesSummary', t(sp.summaryKey));
    setText('paperFoot', 'Counterpointer · ' + t(sp.nameKey) + ' · ' + t(mode.nameKey) +
      ' ' + t('mode.on') + ' ' + mode.tonicName + ' · ' + t('ex.measures', { n: state.cf.length }));
    var legend = $('staffLegend');
    if (legend) {
      var top = t(state.voice === 'upper' ? 'ex.voiceUpper' : 'ex.cf');
      var bottom = t(state.voice === 'upper' ? 'ex.cf' : 'ex.voiceLower');
      legend.innerHTML = t('hint.legendTop') + ': <b>' + top + '</b><span class="sep">·</span>' +
        t('hint.legendBottom') + ': <b>' + bottom + '</b>';
    }
    updatePlayButton();
  }

  function renderAll() {
    renderHeader();
    renderScore();
    renderStatus();
    renderFeedback();
    renderSpanInfo();
    renderProgress();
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
      o.textContent = cfTitle(c) + (c.src === 'random' ? ' · ' + t('mode.generated') : '');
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
    var part = state.voice === 'upper' ? { min: 55, max: 84 } : { min: 36, max: 64 };
    var target = Math.max(part.min, Math.min(part.max, pitch));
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
    if (typeof Solution === 'undefined') { flash(t('toast.solutionModule')); return; }
    var btn = $('btnSolution');
    btn.disabled = true;
    btn.textContent = t('transport.solutionBusy');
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
      btn.textContent = t('transport.solution');
      if (!sol) {
        flash(t('toast.noSolution'));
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
      flash(t('toast.solution', {
        hints: plural(res.warnCount, 'status.hints'),
        ms: Date.now() - t0
      }));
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
      var tm = slotTiming(i, state.line.length);
      events.push({ pitch: p, start: tm.start, dur: tm.dur, voice: 'cp' });
      ticks.push({ index: i, beat: tm.start });
    });
    return { events: events, ticks: ticks };
  }

  function updatePlayButton() {
    var btn = $('btnPlay');
    if (!btn) return;
    btn.textContent = state.playing ? t('transport.pause') : t('transport.play');
    btn.classList.toggle('playing', state.playing);
    var m = $('btnPlayM');
    if (m) m.textContent = state.playing ? '⏸' : t('touch.play');
  }

  /* Playhead-Uhr: läuft unabhängig vom Audio-Scheduler (rAF), damit die Linie
     auch dann mitläuft, wenn WebKit Timer drosselt. */
  var playRaf = null;

  function startPlayheadClock(totalBeats) {
    stopPlayheadClock();
    var start = (window.performance && performance.now) ? performance.now() : Date.now();
    state.playBeat = 0;

    function now() { return (window.performance && performance.now) ? performance.now() : Date.now(); }

    function frame() {
      if (!state.playing) { playRaf = null; return; }
      var beat = (now() - start) / 1000 * (state.tempo / 60);
      var svg = $('score');
      if (beat >= totalBeats) {
        state.playBeat = null;
        state.playing = false;
        state.playIndex = null;
        if (svg && svg._cp) svg._cp.setPlayhead(null);
        updatePlayButton();
        playRaf = null;
        return;
      }
      state.playBeat = beat;
      if (svg && svg._cp) svg._cp.setPlayhead(beat);
      playRaf = requestAnimationFrame(frame);
    }
    playRaf = requestAnimationFrame(frame);
  }

  function stopPlayheadClock() {
    if (playRaf) cancelAnimationFrame(playRaf);
    playRaf = null;
    state.playBeat = null;
    var svg = $('score');
    if (svg && svg._cp) svg._cp.setPlayhead(null);
  }

  /** Startet die Wiedergabe immer vom Anfang der Sequenz */
  function playScore() {
    var built = buildEvents($('onlyCp').checked);
    if (!built.events.length) return;
    state.playing = true;
    updatePlayButton();
    Sound.play(built.events, state.tempo, {
      metronome: $('metronome').checked,
      onEnd: function () { /* Playhead-Uhr beendet sich selbst */ }
    });
    var total = state.cf.length * 4;   // ein Takt = 4 Beats, letzter Takt endet auf Beat Anzahl×4
    startPlayheadClock(total);
  }

  /** Echte Pause: sofortiger Stopp von Tönen, Metronom und Playhead */
  function pausePlay(silent) {
    Sound.stop();
    stopPlayheadClock();
    state.playing = false;
    state.playIndex = null;
    updatePlayButton();
    if (!silent) flash(t('toast.paused'));
  }

  function togglePlay() {
    if (state.playing) pausePlay(false);
    else playScore();
  }

  /* ---------- MIDI-Export ---------- */

  function exportMidi() {
    var cfNotes = state.cf.map(function (p, m) { return { pitch: p, start: m * 4, dur: 4 }; });
    var cpNotes = [];
    state.line.forEach(function (p, i) {
      if (p == null) return;
      var tm = slotTiming(i, state.line.length);
      cpNotes.push({ pitch: p, start: tm.start, dur: tm.dur });
    });
    if (!cpNotes.length) {
      flash(t('toast.noNotes'));
      return;
    }
    var bytes = MidiFile.build([
      { name: 'Cantus firmus', channel: 0, program: 52, notes: cfNotes },
      { name: 'Counterpoint', channel: 1, program: 19, notes: cpNotes }
    ], state.tempo);
    var name = 'counterpoint-species-' + state.species + '-' + state.mode + '.mid';
    MidiFile.download(name, bytes);
    flash(t('toast.midi', { name: name }));
  }

  var flashTimer = null;
  function flash(msg) {
    var node = $('toast');
    node.textContent = msg;
    node.classList.add('show');
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { node.classList.remove('show'); }, 2800);
  }

  /* ---------- Leitfaden ---------- */

  function openGuide(tab) {
    var modal = $('guideModal');
    modal.classList.remove('hidden');
    var g = GUIDE.current(I18n.getLang());
    var sp = g.species[state.species];
    var body = $('guideBody');
    body.innerHTML = '';
    var tabs = $('guideTabs');
    tabs.innerHTML = '';
    [t('guide.tabsGeneral'), t('guide.tabsSpecies'), t('guide.tabsGlossary')].forEach(function (label, idx) {
      var b = el('button', 'guide-tab' + (idx === tab ? ' active' : ''), label);
      b.addEventListener('click', function () { openGuide(idx); });
      tabs.appendChild(b);
    });
    if (tab === 0) {
      g.general.forEach(function (sec) {
        body.appendChild(el('h3', null, sec.title));
        body.appendChild(el('p', null, sec.text));
      });
    } else if (tab === 1) {
      body.appendChild(el('h2', null, sp.title));
      body.appendChild(el('p', 'lead', sp.intro));
      var ul = el('ul', 'rule-list');
      sp.rules.forEach(function (r) { ul.appendChild(el('li', null, r)); });
      body.appendChild(ul);
      body.appendChild(el('p', 'muted small', t('guide.tip')));
    } else {
      var dl = el('dl', 'glossary');
      g.glossary.forEach(function (entry) {
        dl.appendChild(el('dt', null, entry[0]));
        dl.appendChild(el('dd', null, entry[1]));
      });
      body.appendChild(dl);
    }
    body.scrollTop = 0;
  }

  /* ---------- Einstellungen ---------- */

  function openSettings() {
    $('settingsModal').classList.remove('hidden');
    syncSettings();
  }

  function syncSettings() {
    document.querySelectorAll('#langSeg button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.lang === I18n.getLang());
    });
    var slider = $('tempoMax');
    slider.value = String(state.tempoMax);
    setText('tempoMaxVal', String(state.tempoMax));
    var bytes = 0;
    try { bytes = (localStorage.getItem(STORE_KEY) || '').length; } catch (e) { }
    setText('versionInfo', t('settings.version', { v: APP_VERSION, b: APP_BUILD }));
    setText('storageInfo', t('settings.storageInfo', {
      kb: (bytes / 1024).toFixed(1),
      done: progressModel().done,
      total: progressModel().total
    }));
  }

  function setLanguage(lang) {
    I18n.setLang(lang);
    store.prefs.lang = lang;
    I18n.apply();
    buildSpeciesTabs();
    buildModeOptions();
    syncSettings();
    renderAll();
    if (!$('guideModal').classList.contains('hidden')) openGuide(1);
    save();
  }

  function resetProgress() {
    if (!confirm(t('progress.resetConfirm'))) return;
    store.stats.solved = {};
    store.lines = {};
    store.session = null;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) { }
    loadExercise();
    syncSettings();
    flash(t('progress.resetDone'));
  }

  /* ---------- Verdrahtung ---------- */

  function buildSpeciesTabs() {
    var wrap = $('speciesTabs');
    wrap.innerHTML = '';
    [1, 2, 3, 4, 5].forEach(function (n) {
      var b = el('button', null);
      b.dataset.species = String(n);
      b.innerHTML = '<span class="num">' + n + '</span><span class="lbl">' +
        t(T.SPECIES[n].shortKey) + '</span>';
      b.addEventListener('click', function () {
        if (state.species === n) return;
        pausePlay(true);
        state.species = n;
        state.revealed = false;
        loadExercise();
      });
      wrap.appendChild(b);
    });
  }

  function buildModeOptions() {
    var modeSel = $('modeSel');
    var current = modeSel.value || state.mode;
    modeSel.innerHTML = '';
    Object.keys(T.MODES).forEach(function (k) {
      var o = document.createElement('option');
      o.value = k;
      o.textContent = t('mode.' + k) + ' ' + t('mode.on') + ' ' + T.MODES[k].tonicName;
      modeSel.appendChild(o);
    });
    modeSel.value = current;
  }

  function wire() {
    buildSpeciesTabs();
    buildModeOptions();

    $('modeSel').addEventListener('change', function () {
      pausePlay(true);
      state.mode = $('modeSel').value;
      var list = allCFs().filter(function (c) { return c.mode === state.mode; });
      if (!list.length) list = allCFs();
      state.cfKey = list[0].key;
      loadExercise();
    });

    $('cfSel').addEventListener('change', function () {
      pausePlay(true);
      state.cfKey = $('cfSel').value;
      loadExercise();
    });

    $('btnRandom').addEventListener('click', function () {
      pausePlay(true);
      var made = makeRandomCF(state.mode);
      if (!made) { flash(t('toast.noSolution')); return; }
      state.cfKey = made.key;
      loadExercise();
    });

    document.querySelectorAll('#voiceSeg button').forEach(function (b) {
      b.addEventListener('click', function () {
        if (state.voice === b.dataset.voice) return;
        pausePlay(true);
        state.voice = b.dataset.voice;
        loadExercise();
      });
    });

    $('btnPlay').addEventListener('click', togglePlay);
    $('btnStop').addEventListener('click', function () { pausePlay(true); });

    var tempo = $('tempo');
    tempo.max = String(state.tempoMax);
    tempo.value = String(state.tempo);
    setText('tempoVal', String(state.tempo));
    tempo.addEventListener('input', function () {
      state.tempo = parseInt(tempo.value, 10);
      setText('tempoVal', tempo.value);
      save();
    });

    $('metronome').addEventListener('change', function () { save(); });

    $('btnEval').addEventListener('click', function () {
      state.revealed = true;
      state.isSolution = false;
      evaluate();
      renderAll();
      var r = state.result;
      if (r.perfect) flash(t('toast.evalClean'));
      else flash(r.missing
        ? t('toast.evalMissing', { n: r.missing })
        : plural(r.errorCount, 'toast.evalErrors'));
    });

    $('btnSolution').addEventListener('click', showSolution);

    $('btnClear').addEventListener('click', function () {
      if (!confirm(t('toast.clearConfirm'))) return;
      pausePlay(true);
      pushUndo();
      state.line = T.emptyLine(state.cf.length, state.species);
      state.revealed = false;
      state.isSolution = false;
      state.selected = 0;
      evaluate(true);
      renderAll();
      flash(t('toast.cleared'));
    });

    $('btnMidi').addEventListener('click', exportMidi);
    $('btnDel').addEventListener('click', clearSelected);
    $('btnUndo').addEventListener('click', undo);
    $('btnPlayM').addEventListener('click', togglePlay);

    $('btnGuide').addEventListener('click', function () { openGuide(1); });
    $('guideClose').addEventListener('click', function () {
      $('guideModal').classList.add('hidden');
    });
    $('guideModal').addEventListener('click', function (ev) {
      if (ev.target === $('guideModal')) $('guideModal').classList.add('hidden');
    });

    $('btnSettings').addEventListener('click', openSettings);
    $('settingsClose').addEventListener('click', function () {
      $('settingsModal').classList.add('hidden');
    });
    $('settingsModal').addEventListener('click', function (ev) {
      if (ev.target === $('settingsModal')) $('settingsModal').classList.add('hidden');
    });
    document.querySelectorAll('#langSeg button').forEach(function (b) {
      b.addEventListener('click', function () { setLanguage(b.dataset.lang); });
    });
    $('tempoMax').addEventListener('input', function () {
      state.tempoMax = parseInt($('tempoMax').value, 10);
      setText('tempoMaxVal', String(state.tempoMax));
      var tempo = $('tempo');
      tempo.max = String(state.tempoMax);
      if (state.tempo > state.tempoMax) {
        state.tempo = state.tempoMax;
        tempo.value = String(state.tempo);
        setText('tempoVal', String(state.tempo));
      }
      save();
    });
    $('btnResetProgress').addEventListener('click', resetProgress);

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
        pushUndo();
        state.line[hit.index] = null;
        state.selected = hit.index;
        afterEdit();
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (!$('settingsModal').classList.contains('hidden')) {
        if (ev.key === 'Escape') $('settingsModal').classList.add('hidden');
        return;
      }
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
      if (ev.key === ' ') { ev.preventDefault(); togglePlay(); return; }
      if (ev.key === 'Enter') { ev.preventDefault(); $('btnEval').click(); return; }
      if (/^[a-gA-G]$/.test(ev.key) && ev.metaKey === false && ev.ctrlKey === false) {
        var i = state.selected;
        if (i == null) return;
        var cur = state.line[i];
        var octBase = cur == null ? (state.voice === 'upper' ? 5 : 3) : T.octaveOf(cur);
        var pcs = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
        var cand = (octBase + 1) * 12 + pcs[ev.key.toUpperCase()];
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
        console.warn('service worker not registered', e);
      });
    }
  }

  /* ---------- Start ---------- */

  function init() {
    load();

    // Sprache und Einstellungen zuerst — alle Texte hängen daran
    I18n.setLang(store.prefs.lang || 'de');
    state.tempoMax = store.prefs.tempoMax || 150;
    state.tempo = Math.min(state.tempoMax, store.prefs.tempo || 84);

    // letzte Sitzung wiederherstellen
    var sess = store.session || {};
    state.species = sess.species >= 1 && sess.species <= 5 ? sess.species : 1;
    state.voice = sess.voice === 'lower' ? 'lower' : 'upper';
    state.mode = sess.mode && T.MODES[sess.mode] ? sess.mode : 'ionian';
    state.cfKey = sess.cfKey || T.LIBRARY[0].id;
    state.selected = typeof sess.selected === 'number' ? sess.selected : 0;

    I18n.apply();
    document.title = t('app.title') + ' · ' + t('app.subtitle').split('·')[0].trim();
    wire();
    $('metronome').checked = !!store.prefs.metronome;
    syncSettings();
    loadExercise({ restoreSelection: true });

    var filled = Object.keys(store.lines).filter(function (k) {
      var line = store.lines[k];
      return line && line.some(function (p) { return p != null; });
    }).length;
    if (filled) {
      flash(t('toast.loaded', { n: filled, species: t(T.SPECIES[state.species].nameKey) }));
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
