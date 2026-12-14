/* audio.js — einfacher WebAudio-Synth für Wiedergabe und Notenvorschau */
var Sound = (function () {
  'use strict';
  var ctx = null, master = null, timerList = [], playing = false, active = [];

  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.85;
      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 3;
      master.connect(comp);
      comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function hz(pitch) { return 440 * Math.pow(2, (pitch - 69) / 12); }

  /** Ein Ton mit weichem Anschlag; timbre: 'cp' (Oberstimme) | 'cf' (Cantus) */
  function tone(pitch, when, dur, timbre) {
    var c = ensure();
    var f = hz(pitch);
    var g = c.createGain();
    var peak = timbre === 'cf' ? 0.22 : 0.19;
    var attack = timbre === 'cf' ? 0.02 : 0.008;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(peak, when + attack);
    g.gain.exponentialRampToValueAtTime(peak * 0.45, when + Math.min(dur * 0.6, 0.5));
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur + 0.12);
    g.connect(master);

    var filt = c.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.value = timbre === 'cf' ? 1600 : 2600;
    filt.Q.value = 0.6;
    filt.connect(g);

    var osc1 = c.createOscillator();
    osc1.type = timbre === 'cf' ? 'sine' : 'triangle';
    osc1.frequency.value = f;
    var o1 = c.createGain(); o1.gain.value = timbre === 'cf' ? 1 : 0.75;
    osc1.connect(o1); o1.connect(filt);

    var osc2 = c.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = f * 2;
    var o2 = c.createGain(); o2.gain.value = timbre === 'cf' ? 0.25 : 0.16;
    osc2.connect(o2); o2.connect(filt);

    var osc3 = c.createOscillator();
    osc3.type = 'sine';
    osc3.frequency.value = f * 3;
    var o3 = c.createGain(); o3.gain.value = timbre === 'cf' ? 0.06 : 0.07;
    osc3.connect(o3); o3.connect(filt);

    [osc1, osc2, osc3].forEach(function (o) {
      active.push(o);
      o.onended = function () {
        var idx = active.indexOf(o);
        if (idx >= 0) active.splice(idx, 1);
        try { o.disconnect(); } catch (e) { }
      };
      o.start(when);
      o.stop(when + dur + 0.2);
    });
  }

  function preview(pitch, timbre) {
    ensure();
    tone(pitch, ctx.currentTime + 0.01, 0.55, timbre || 'cp');
  }

  function click(when, accent) {
    var c = ensure();
    var g = c.createGain();
    g.gain.setValueAtTime(accent ? 0.12 : 0.06, when);
    g.gain.exponentialRampToValueAtTime(0.0001, when + 0.06);
    g.connect(master);
    var o = c.createOscillator();
    o.type = 'square';
    o.frequency.value = accent ? 1800 : 1200;
    o.connect(g);
    active.push(o);
    o.onended = function () {
      var idx = active.indexOf(o);
      if (idx >= 0) active.splice(idx, 1);
      try { o.disconnect(); } catch (e) { }
    };
    o.start(when); o.stop(when + 0.07);
  }

  /**
   * events: [{pitch, start (in Beats), dur (in Beats), voice}]
   * cbTick(slotIndex, beatIndex), cbEnd()
   */
  function play(events, bpm, opts) {
    stop();
    var c = ensure();
    opts = opts || {};
    var secPerBeat = 60 / Math.max(30, bpm);
    var t0 = c.currentTime + 0.12;
    playing = true;
    var maxBeats = 0;

    events.slice().sort(function (a, b) { return a.start - b.start; }).forEach(function (ev) {
      var when = t0 + ev.start * secPerBeat;
      tone(ev.pitch, when, Math.max(0.08, ev.dur * secPerBeat * 0.96), ev.voice || 'cp');
      maxBeats = Math.max(maxBeats, ev.start + ev.dur);
    });

    if (opts.metronome) {
      var beats = Math.ceil(maxBeats * 2) / 2;
      for (var b = 0; b < beats; b++) click(t0 + b * secPerBeat, b % 4 === 0);
    }

    // Tick-Planung für Hervorhebung
    var ticks = opts.ticks || [];
    ticks.forEach(function (tk) {
      var id = setTimeout(function () {
        if (playing && opts.onTick) opts.onTick(tk.index, tk.beat);
      }, Math.max(0, (t0 + tk.beat * secPerBeat - c.currentTime) * 1000));
      timerList.push(id);
    });
    var endId = setTimeout(function () {
      playing = false;
      if (opts.onEnd) opts.onEnd();
    }, Math.max(0, (t0 + maxBeats * secPerBeat - c.currentTime) * 1000) + 220);
    timerList.push(endId);
  }

  /** Sofortiger Stopp: alle geplanten und klingenden Töne werden beendet */
  function stop() {
    timerList.forEach(clearTimeout);
    timerList = [];
    playing = false;
    active.forEach(function (o) {
      try { o.stop(0); } catch (e) { }
      try { o.disconnect(); } catch (e) { }
    });
    active = [];
    if (ctx && master) {
      try {
        var now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(0.85, now);
      } catch (e) { }
    }
  }

  return { preview: preview, play: play, stop: stop, ensure: ensure, isPlaying: function () { return playing; } };
})();
