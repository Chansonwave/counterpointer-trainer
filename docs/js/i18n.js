/* i18n.js — Sprachschicht (Deutsch/Englisch) für den Counterpointer-Klon
 *
 * Alle sichtbaren Texte der Oberfläche, der Gattungen und der Regel-Engine
 * liegen hier. Die Theorie-Engine selbst gibt nur Schlüssel + Parameter aus
 * (z. B. { key: 'rule.parallelFifth' }), damit sie sprachneutral bleibt.
 */
var I18n = (function () {
  'use strict';

  var DICT = {
    de: {
      /* --- Rahmen --- */
      'app.title': 'Counterpointer',
      'app.subtitle': 'Kontrapunkt-Trainer · Species nach Fux',
      'app.solvedChip': 'Übungen ohne Fehler abgeschlossen',

      /* --- Gattungen --- */
      'species.1.name': 'Erste Gattung',
      'species.1.sub': 'Note gegen Note (ganze Noten)',
      'species.1.short': 'Erste',
      'species.1.summary': 'Zu jedem Ton des Cantus firmus schreibst du genau eine Note. Alles ist Konsonanz — hier lernst du das Gerüst: Konsonanzen, Parallelen, Melodieführung.',
      'species.2.name': 'Zweite Gattung',
      'species.2.sub': 'Zwei Noten gegen eine (halbe Noten)',
      'species.2.short': 'Zweite',
      'species.2.summary': 'Zwei Noten pro CF-Ton. Die erste Hälfte eines Taktes ist Konsonanz, die zweite darf Dissonanz sein — aber nur als Durchgangs- oder Wechselnote.',
      'species.3.name': 'Dritte Gattung',
      'species.3.sub': 'Vier Noten gegen eine (Viertel)',
      'species.3.short': 'Dritte',
      'species.3.summary': 'Vier Noten pro CF-Ton. Konsonanz auf den schweren Zählzeiten (1 und 3), Dissonanzen nur auf 2 und 4 als Durchgang/Wechsel.',
      'species.4.name': 'Vierte Gattung',
      'species.4.sub': 'Synkopierte Halbe (Vorhalte)',
      'species.4.short': 'Vierte',
      'species.4.summary': 'Halbe Noten mit Synkope. Dissonanzen entstehen als Vorhalt: gehaltene Note, die dissonant wird und schrittweise abwärts aufgelöst wird.',
      'species.5.name': 'Fünfte Gattung',
      'species.5.sub': 'Blühende Gegenstimme (Viertel)',
      'species.5.short': 'Fünfte',
      'species.5.summary': 'Blühende Gegenstimme in Vierteln: schwere Zählzeit konsonant, Dissonanzen als Durchgang/Wechsel. Die Prüfung ist milder, weil viele Figurkombinationen stilistisch vertretbar sind.',

      /* --- Modi --- */
      'mode.ionian': 'Ionisch (Dur)',
      'mode.dorian': 'Dorisch',
      'mode.phrygian': 'Phrygisch',
      'mode.lydian': 'Lydisch',
      'mode.mixolydian': 'Mixolydisch',
      'mode.aeolian': 'Äolisch (Moll)',
      'mode.on': 'auf',
      'mode.generated': 'generiert',
      'cf.cf-ion-1.title': 'Ionisch · ruhiger Bogen',
      'cf.cf-ion-2.title': 'Ionisch · weiter Ambitus',
      'cf.cf-dor-1.title': 'Dorisch · klassisch',
      'cf.cf-dor-2.title': 'Dorisch · wellenförmig',
      'cf.cf-phr-1.title': 'Phrygisch · schlicht',
      'cf.cf-lyd-1.title': 'Lydisch · mit Quarte',
      'cf.cf-mix-1.title': 'Mixolydisch · Cantus',
      'cf.cf-aeo-1.title': 'Äolisch · getragen',
      'cf.random.title': '{{mode}} · Zufall #{{seed}}',

      /* --- Übungsleiste --- */
      'ex.mode': 'Modus',
      'ex.cf': 'Cantus firmus',
      'ex.random': 'Zufalls-CF',
      'ex.voiceUpper': 'Gegenstimme oben',
      'ex.voiceLower': 'Gegenstimme unten',
      'ex.meta': '{{notes}} Töne · {{mode}} · {{voice}}',
      'ex.measures': '{{n}} Takte',

      /* --- Transport --- */
      'transport.play': '▶ Abspielen',
      'transport.pause': '⏸ Pause',
      'transport.stop': '■ Stopp',
      'transport.tempo': 'Tempo',
      'transport.onlyCp': 'nur Gegenstimme',
      'transport.metronome': 'Metronom',
      'transport.eval': '✓ Prüfen',
      'transport.solution': '💡 Musterlösung',
      'transport.solutionBusy': '💡 rechne …',
      'transport.solutionTitle': 'Eine regelkonforme Beispiel-Gegenstimme eintragen',
      'transport.midi': 'MIDI…',
      'transport.clear': 'Leeren',
      'transport.guide': 'Leitfaden',
      'transport.settings': '⚙︎ Einstellungen',

      /* --- Touch-Werkzeuge --- */
      'touch.del': '⌫ Note löschen',
      'touch.undo': '↶ Rückgängig',
      'touch.play': '▶ Hören',
      'touch.hint': 'Tippe ins System = Note setzen · nochmal auf denselben Ton = löschen',

      /* --- Bewertung --- */
      'status.title': 'Bewertung',
      'status.notes': 'Noten gesetzt',
      'status.errors': 'Fehler',
      'status.notChecked': 'Noch nicht geprüft',
      'status.missing': 'Es fehlen noch {{n}} Noten.',
      'status.violations': '{{n}} Regelverstoß|{{n}} Regelverstöße',
      'status.hints': '{{n}} Hinweis|{{n}} Hinweise',
      'status.styleHints': '{{n}} stilistischer Hinweis|{{n}} stilistische Hinweise',
      'status.clean': 'Regelkonform. Sauber geschrieben!',
      'status.cleanWithHints': 'Regelkonform — {{hints}}.',
      'status.solution': 'Musterlösung · regelkonform',
      'status.widgetReadyT': 'Bereit?',
      'status.widgetReadyS': 'Setze Noten und drücke „Prüfen“.',
      'status.widgetFixT': 'Weiter feilen',
      'status.widgetFixS': 'Klicke einen Hinweis unten an — der Ton wird markiert.',
      'status.widgetCleanT': 'Sauber!',
      'status.widgetCleanS': 'Nächster Schritt: Tempo hören, dann neue Gattung oder neuer CF.',
      'status.widgetSolutionT': 'Musterlösung',
      'status.widgetSolutionS': 'Höre sie an, dann leere sie und schreibe es selbst — ⌘Z holt deinen Stand zurück.',

      /* --- Rückmeldungen --- */
      'fb.title': 'Rückmeldung',
      'fb.empty': 'Prüfe deine Arbeit, um Rückmeldungen zu sehen.',
      'fb.clean': 'Keine Beanstandungen — alle Regeln der Gattung sind erfüllt.',

      /* --- Ausgewählter Ton --- */
      'span.title': 'Ausgewählter Ton',
      'span.select': 'Wähle eine Note, um das Intervall zum Cantus firmus zu sehen.',
      'span.over': '{{note}} über {{cf}}',
      'span.consonant': 'Konsonanz',
      'span.dissonant': 'Dissonanz',
      'span.pos': 'Takt {{bar}}, Zählzeit {{beat}} · {{interval}}',

      /* --- Fortschritt --- */
      'progress.title': 'Fortschritt',
      'progress.overall': 'Übungen fehlerfrei',
      'progress.of': '{{done}} von {{total}}',
      'progress.perSpecies': 'Nach Gattung',
      'progress.none': 'Noch keine Übung abgeschlossen — leg los!',
      'progress.percent': '{{p}} %',
      'progress.reset': 'Fortschritt zurücksetzen',
      'progress.resetConfirm': 'Gesamten Fortschritt und alle gespeicherten Übungen löschen?',
      'progress.resetDone': 'Fortschritt zurückgesetzt.',

      /* --- Hinweiskarte --- */
      'hint.title': 'Gattung im Blick',
      'hint.legendTop': 'oben',
      'hint.legendBottom': 'unten',
      'hint.emptyUpper': 'Klicke in das obere System, um deine erste Note über dem Cantus firmus zu setzen.',
      'hint.emptyLower': 'Klicke in das untere System, um deine erste Note unter dem Cantus firmus zu setzen.',
      'settings.version': 'Version {{v}} · Build {{b}}',
      'settings.storageInfo': '{{kb}} KB lokal gespeichert · {{done}} von {{total}} Übungen geschafft.',
      'hint.keys': 'Klick = Note setzen · Rechtsklick = löschen · ↑↓ = Tonhöhe · Shift+↑↓ = Oktave · A–G = Tonname · ←→ = Takt wählen · Leertaste = hören · ⌘Z = rückgängig',

      /* --- Einstellungen --- */
      'settings.title': 'Einstellungen',
      'settings.language': 'Sprache',
      'settings.languageHint': 'Gilt für die gesamte App — auch für die Fachbegriffe und Regeltexte.',
      'settings.tempo': 'Höchstes Übungstempo',
      'settings.save': 'Gespeichert',
      'settings.data': 'Daten',
      'settings.close': 'Schließen',
      'settings.about': 'Über die App',

      /* --- Meldungen --- */
      'toast.loaded': 'Weitergemacht bei: {{species}} · {{n}} gespeicherte Übungen.',
      'toast.noSolution': 'Für diesen Cantus firmus wurde keine Lösung gefunden — bitte Zufalls-CF probieren.',
      'toast.solution': 'Musterlösung eingetragen ({{hints}}, {{ms}} ms). ⌘Z macht es rückgängig.',
      'toast.undoNothing': 'Nichts rückgängig zu machen.',
      'toast.undo': 'Rückgängig.',
      'toast.midi': 'MIDI-Datei erzeugt: {{name}}',
      'toast.noNotes': 'Noch keine Gegenstimme — nichts zu exportieren.',
      'toast.evalClean': 'Regelkonform — gut gemacht!',
      'toast.evalMissing': 'Es fehlen noch {{n}} Noten.',
      'toast.evalErrors': '{{n}} Regelverstoß gefunden.|{{n}} Regelverstöße gefunden.',
      'toast.cleared': 'Gegenstimme geleert. ⌘Z holt sie zurück.',
      'toast.clearConfirm': 'Gegenstimme vollständig leeren?',
      'toast.solutionModule': 'Musterlösungs-Modul nicht geladen.',
      'toast.paused': 'Pause — Wiedergabe gestoppt.',

      /* --- Leitfaden-Rahmen --- */
      'guide.tabsGeneral': 'Allgemein',
      'guide.tabsSpecies': 'Gattung',
      'guide.tabsGlossary': 'Glossar',
      'guide.tip': 'Tipp: Der Leitfaden beschreibt den strengen Satz nach Fux. In der fünften Gattung prüft die App bewusst milder.',

      /* --- Regeltexte (Engine) --- */
      'rule.incomplete': '{{n}} von {{total}} Noten fehlen noch.',
      'rule.mode': 'Note {{note}} gehört nicht zum Modus ({{mode}}).',
      'rule.unclear': 'Intervall {{a}}–{{b}} ist melodisch unklar (übermäßig/vermindert).',
      'rule.dissonance1': 'Dissonanz ({{label}}): in der ersten Gattung sind nur Konsonanzen erlaubt.',
      'rule.unison': 'Einklang nur am Anfang und Ende.',
      'rule.dissonanceStrong': 'Dissonanz ({{label}}) auf der schweren Zählzeit — hier muss Konsonanz stehen.',
      'rule.dissonanceStrongBeat': 'Dissonanz ({{label}}) auf Zählzeit {{beat}} — schwere Viertel müssen konsonant sein.',
      'rule.dissonancePassing': 'Dissonanz ({{label}}) ist keine Durchgangs-/Wechselnote.',
      'rule.suspensionPrep': 'Dissonanz ({{label}}) ohne Vorbereitung — die Note muss gehalten werden (Synkope).',
      'rule.suspensionResolve': 'Vorhalt löst nicht schrittweise abwärts auf.',
      'rule.parallelOct': 'Parallele Oktaven/Einklänge.',
      'rule.parallelFifth': 'Parallele Quinten.',
      'rule.directOct': 'Verdeckte Oktave: beide Stimmen laufen gleich und die Oberstimme springt in die Konsonanz.',
      'rule.directFifth': 'Verdeckte Quinte: beide Stimmen laufen gleich und die Oberstimme springt in die Konsonanz.',
      'rule.crossAbove': 'Stimmkreuzung: die Gegenstimme liegt unter dem Cantus firmus.',
      'rule.crossBelow': 'Stimmkreuzung: die Gegenstimme liegt über dem Cantus firmus.',
      'rule.spacing': 'Stimmenabstand größer als eine Dezime.',
      'rule.repeat1': 'Tonwiederholung ist in der ersten Gattung nicht erlaubt.',
      'rule.repeatStrong': 'Tonwiederholung auf der schweren Zählzeit.',
      'rule.leapLarge': 'Sprung größer als eine Oktave.',
      'rule.tritone': 'Übermäßiger oder verminderter Sprung ({{label}}) — im strengen Satz nicht erlaubt.',
      'rule.seventhMajor': 'Große Septime als Sprung — nicht stilgerecht.',
      'rule.seventhMinor': 'Kleine Septime als Sprung — nur im freien Satz üblich.',
      'rule.leapRecover': 'Sprung wird nicht durch einen Schritt in Gegenrichtung ausgeglichen.',
      'rule.leapRecoverWarn': 'Nach einem Sprung sollte ein Schritt folgen (nicht wieder ein Sprung).',
      'rule.direction': 'Zu viele Schritte in gleicher Richtung — die Melodie verliert ihr Gleichgewicht.',
      'rule.climax': 'Der höchste Ton ({{note}}) wird mehrfach erreicht — der Höhepunkt muss einmalig sein.',
      'rule.ambitus': 'Ambitus größer als eine Dezime.',
      'rule.start': 'Der erste Ton muss eine perfekte Konsonanz bilden (Einklang, Quinte oder Oktave).',
      'rule.end': 'Der Schluss muss Oktave oder Einklang mit dem Cantus firmus sein.',
      'rule.endStep': 'Der Schluss wird nicht schrittweise erreicht.',
      'rule.rangeHigh': 'Note liegt außerhalb des üblichen Diskant-/Sopranumfangs (G3–A5).',
      'rule.rangeLow': 'Note liegt außerhalb des üblichen Alt-/Tenorumfangs (E2–E4).',

      /* --- Intervalle --- */
      'interval.P1': 'Prime', 'interval.m2': 'kleine Sekunde', 'interval.M2': 'große Sekunde',
      'interval.m3': 'kleine Terz', 'interval.M3': 'große Terz', 'interval.P4': 'Quarte',
      'interval.A4': 'übermäßige Quarte', 'interval.d5': 'verminderte Quinte', 'interval.P5': 'Quinte',
      'interval.m6': 'kleine Sexte', 'interval.M6': 'große Sexte', 'interval.m7': 'kleine Septime',
      'interval.M7': 'große Septime', 'interval.P8': 'Oktave'
    },

    en: {
      'app.title': 'Counterpointer',
      'app.subtitle': 'Counterpoint trainer · species after Fux',
      'app.solvedChip': 'Exercises completed without errors',

      'species.1.name': 'First species',
      'species.1.sub': 'Note against note (whole notes)',
      'species.1.short': 'First',
      'species.1.summary': 'One note for every note of the cantus firmus. Everything is consonance — this is where you learn the framework: consonances, parallels, melodic shaping.',
      'species.2.name': 'Second species',
      'species.2.sub': 'Two notes against one (half notes)',
      'species.2.short': 'Second',
      'species.2.summary': 'Two notes per cantus note. The first half of the bar is a consonance, the second may be dissonant — but only as a passing or neighbour tone.',
      'species.3.name': 'Third species',
      'species.3.sub': 'Four notes against one (quarters)',
      'species.3.short': 'Third',
      'species.3.summary': 'Four notes per cantus note. Consonance on the strong beats (1 and 3), dissonance only on 2 and 4 as passing or neighbour notes.',
      'species.4.name': 'Fourth species',
      'species.4.sub': 'Syncopated halves (suspensions)',
      'species.4.short': 'Fourth',
      'species.4.summary': 'Half notes with syncopation. Dissonance arises as a suspension: a held note becomes dissonant and resolves downwards by step.',
      'species.5.name': 'Fifth species',
      'species.5.sub': 'Florid counterpoint (quarters)',
      'species.5.short': 'Fifth',
      'species.5.summary': 'Florid counterpoint in quarters: strong beat consonant, dissonances as passing or neighbour notes. Checking is deliberately milder, since many figurations are stylistically defensible.',

      'mode.ionian': 'Ionian (major)',
      'mode.dorian': 'Dorian',
      'mode.phrygian': 'Phrygian',
      'mode.lydian': 'Lydian',
      'mode.mixolydian': 'Mixolydian',
      'mode.aeolian': 'Aeolian (minor)',
      'mode.on': 'on',
      'mode.generated': 'generated',
      'cf.cf-ion-1.title': 'Ionian · calm arch',
      'cf.cf-ion-2.title': 'Ionian · wider range',
      'cf.cf-dor-1.title': 'Dorian · classic',
      'cf.cf-dor-2.title': 'Dorian · undulating',
      'cf.cf-phr-1.title': 'Phrygian · plain',
      'cf.cf-lyd-1.title': 'Lydian · with fourth',
      'cf.cf-mix-1.title': 'Mixolydian · cantus',
      'cf.cf-aeo-1.title': 'Aeolian · sustained',
      'cf.random.title': '{{mode}} · random #{{seed}}',

      'ex.mode': 'Mode',
      'ex.cf': 'Cantus firmus',
      'ex.random': 'Random CF',
      'ex.voiceUpper': 'Counterpoint above',
      'ex.voiceLower': 'Counterpoint below',
      'ex.meta': '{{notes}} notes · {{mode}} · {{voice}}',
      'ex.measures': '{{n}} bars',

      'transport.play': '▶ Play',
      'transport.pause': '⏸ Pause',
      'transport.stop': '■ Stop',
      'transport.tempo': 'Tempo',
      'transport.onlyCp': 'counterpoint only',
      'transport.metronome': 'Metronome',
      'transport.eval': '✓ Evaluate',
      'transport.solution': '💡 Model answer',
      'transport.solutionBusy': '💡 working …',
      'transport.solutionTitle': 'Insert a rule-compliant example counterpoint',
      'transport.midi': 'MIDI…',
      'transport.clear': 'Clear',
      'transport.guide': 'Study guide',
      'transport.settings': '⚙︎ Settings',

      'touch.del': '⌫ Delete note',
      'touch.undo': '↶ Undo',
      'touch.play': '▶ Listen',
      'touch.hint': 'Tap the staff to place a note · tap the same note again to delete it',

      'status.title': 'Assessment',
      'status.notes': 'Notes placed',
      'status.errors': 'Errors',
      'status.notChecked': 'Not evaluated yet',
      'status.missing': '{{n}} notes still missing.',
      'status.violations': '{{n}} rule violation|{{n}} rule violations',
      'status.hints': '{{n}} hint|{{n}} hints',
      'status.styleHints': '{{n}} stylistic hint|{{n}} stylistic hints',
      'status.clean': 'Rule-compliant. Cleanly written!',
      'status.cleanWithHints': 'Rule-compliant — {{hints}}.',
      'status.solution': 'Model answer · rule-compliant',
      'status.widgetReadyT': 'Ready?',
      'status.widgetReadyS': 'Enter notes and press “Evaluate”.',
      'status.widgetFixT': 'Keep refining',
      'status.widgetFixS': 'Click a hint below — the note gets marked.',
      'status.widgetCleanT': 'Clean!',
      'status.widgetCleanS': 'Next step: listen at tempo, then a new species or a new CF.',
      'status.widgetSolutionT': 'Model answer',
      'status.widgetSolutionS': 'Listen to it, then clear it and write it yourself — ⌘Z brings your work back.',

      'fb.title': 'Feedback',
      'fb.empty': 'Evaluate your work to see feedback.',
      'fb.clean': 'Nothing to criticise — every rule of this species is satisfied.',

      'span.title': 'Selected note',
      'span.select': 'Select a note to see its interval against the cantus firmus.',
      'span.over': '{{note}} above {{cf}}',
      'span.consonant': 'consonance',
      'span.dissonant': 'dissonance',
      'span.pos': 'Bar {{bar}}, beat {{beat}} · {{interval}}',

      'progress.title': 'Progress',
      'progress.overall': 'Exercises without errors',
      'progress.of': '{{done}} of {{total}}',
      'progress.perSpecies': 'By species',
      'progress.none': 'No exercise completed yet — off you go!',
      'progress.percent': '{{p}} %',
      'progress.reset': 'Reset progress',
      'progress.resetConfirm': 'Delete all progress and every saved exercise?',
      'progress.resetDone': 'Progress reset.',

      'hint.title': 'Species at a glance',
      'hint.legendTop': 'top',
      'hint.legendBottom': 'bottom',
      'hint.emptyUpper': 'Click into the upper staff to place your first note above the cantus firmus.',
      'hint.emptyLower': 'Click into the lower staff to place your first note below the cantus firmus.',
      'settings.version': 'Version {{v}} · build {{b}}',
      'settings.storageInfo': '{{kb}} KB stored locally · {{done}} of {{total}} exercises done.',
      'hint.keys': 'Click = place a note · right click = delete · ↑↓ = pitch · Shift+↑↓ = octave · A–G = note name · ←→ = choose bar · space = listen · ⌘Z = undo',

      'settings.title': 'Settings',
      'settings.language': 'Language',
      'settings.languageHint': 'Applies to the whole app — including terminology and rule texts.',
      'settings.tempo': 'Maximum practice tempo',
      'settings.save': 'Saved',
      'settings.data': 'Data',
      'settings.close': 'Close',
      'settings.about': 'About this app',

      'toast.loaded': 'Continuing at: {{species}} · {{n}} saved exercises.',
      'toast.noSolution': 'No solution found for this cantus firmus — try a random CF.',
      'toast.solution': 'Model answer inserted ({{hints}}, {{ms}} ms). ⌘Z undoes it.',
      'toast.undoNothing': 'Nothing to undo.',
      'toast.undo': 'Undone.',
      'toast.midi': 'MIDI file created: {{name}}',
      'toast.noNotes': 'No counterpoint yet — nothing to export.',
      'toast.evalClean': 'Rule-compliant — well done!',
      'toast.evalMissing': '{{n}} notes still missing.',
      'toast.evalErrors': '{{n}} rule violation found.|{{n}} rule violations found.',
      'toast.cleared': 'Counterpoint cleared. ⌘Z brings it back.',
      'toast.clearConfirm': 'Clear the whole counterpoint?',
      'toast.solutionModule': 'Model-answer module not loaded.',
      'toast.paused': 'Paused — playback stopped.',

      'guide.tabsGeneral': 'Basics',
      'guide.tabsSpecies': 'Species',
      'guide.tabsGlossary': 'Glossary',
      'guide.tip': 'Tip: the guide describes strict writing after Fux. In fifth species the app deliberately checks more leniently.',

      'rule.incomplete': '{{n}} of {{total}} notes still missing.',
      'rule.mode': 'Note {{note}} is not part of the mode ({{mode}}).',
      'rule.unclear': 'Interval {{a}}–{{b}} is ambiguous (augmented/diminished).',
      'rule.dissonance1': 'Dissonance ({{label}}): first species allows consonances only.',
      'rule.unison': 'Unison only at the beginning and at the end.',
      'rule.dissonanceStrong': 'Dissonance ({{label}}) on the strong beat — a consonance belongs here.',
      'rule.dissonanceStrongBeat': 'Dissonance ({{label}}) on beat {{beat}} — strong beats must be consonant.',
      'rule.dissonancePassing': 'Dissonance ({{label}}) is neither a passing nor a neighbour note.',
      'rule.suspensionPrep': 'Dissonance ({{label}}) without preparation — the note must be held (suspension).',
      'rule.suspensionResolve': 'The suspension does not resolve downwards by step.',
      'rule.parallelOct': 'Parallel octaves/unisons.',
      'rule.parallelFifth': 'Parallel fifths.',
      'rule.directOct': 'Hidden octave: both voices move in the same direction and the upper voice leaps into the consonance.',
      'rule.directFifth': 'Hidden fifth: both voices move in the same direction and the upper voice leaps into the consonance.',
      'rule.crossAbove': 'Voice crossing: the counterpoint lies below the cantus firmus.',
      'rule.crossBelow': 'Voice crossing: the counterpoint lies above the cantus firmus.',
      'rule.spacing': 'Distance between the voices exceeds a tenth.',
      'rule.repeat1': 'Repeated notes are not allowed in first species.',
      'rule.repeatStrong': 'Repeated note on a strong beat.',
      'rule.leapLarge': 'Leap larger than an octave.',
      'rule.tritone': 'Augmented or diminished leap ({{label}}) — not allowed in strict style.',
      'rule.seventhMajor': 'Major seventh as a leap — not in keeping with the style.',
      'rule.seventhMinor': 'Minor seventh as a leap — common only in free writing.',
      'rule.leapRecover': 'The leap is not balanced by a step in the opposite direction.',
      'rule.leapRecoverWarn': 'A step should follow a leap (not another leap).',
      'rule.direction': 'Too many steps in the same direction — the melody loses its balance.',
      'rule.climax': 'The highest note ({{note}}) is reached more than once — the climax must be unique.',
      'rule.ambitus': 'Range larger than a tenth.',
      'rule.start': 'The first note must form a perfect consonance (unison, fifth or octave).',
      'rule.end': 'The final note must be an octave or unison with the cantus firmus.',
      'rule.endStep': 'The final note is not approached by step.',
      'rule.rangeHigh': 'Note lies outside the usual soprano range (G3–A5).',
      'rule.rangeLow': 'Note lies outside the usual alto/tenor range (E2–E4).',

      'interval.P1': 'unison', 'interval.m2': 'minor second', 'interval.M2': 'major second',
      'interval.m3': 'minor third', 'interval.M3': 'major third', 'interval.P4': 'fourth',
      'interval.A4': 'augmented fourth', 'interval.d5': 'diminished fifth', 'interval.P5': 'fifth',
      'interval.m6': 'minor sixth', 'interval.M6': 'major sixth', 'interval.m7': 'minor seventh',
      'interval.M7': 'major seventh', 'interval.P8': 'octave'
    }
  };

  var lang = 'de';

  function setLang(next) {
    lang = DICT[next] ? next : 'de';
    document.documentElement.lang = lang;
    return lang;
  }
  function getLang() { return lang; }
  function available() { return Object.keys(DICT); }

  /**
   * Übersetzt einen Schlüssel. Werte mit "|" sind Singular|Plural.
   * Platzhalter: {{name}}
   */
  function t(key, params) {
    var table = DICT[lang] || DICT.de;
    var raw = table[key];
    if (raw == null) raw = (DICT.de[key] != null ? DICT.de[key] : key);
    if (raw.indexOf('|') >= 0 && params && params.n != null) {
      var parts = raw.split('|');
      raw = (params.n === 1 ? parts[0] : parts[1] || parts[0]);
    }
    if (!params) return raw;
    return raw.replace(/\{\{(\w+)\}\}/g, function (m, name) {
      return params[name] != null ? String(params[name]) : m;
    });
  }

  /** Statische Texte im DOM übersetzen (Elemente mit data-i18n) */
  function apply(root) {
    var scope = root || document;
    scope.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    scope.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
    });
    scope.querySelectorAll('[data-i18n-label]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-label');
      var label = el.querySelector('span.lbl');
      if (label) label.textContent = t(key);
    });
  }

  /** Regeltext aus einem Engine-Ergebnis {key, params} */
  function ruleText(err) {
    if (!err) return '';
    if (!err.key) return err.message || '';
    var params = {};
    if (err.params) {
      Object.keys(err.params).forEach(function (k) {
        var v = err.params[k];
        // einige Parameter sind selbst Sprachschlüssel (z. B. Modusnamen)
        if (typeof v === 'string' && /^(mode|species|rule|cf)\./.test(v)) params[k] = t(v);
        else params[k] = v;
      });
    }
    return t(err.key, params);
  }

  return {
    t: t, setLang: setLang, getLang: getLang, available: available,
    apply: apply, ruleText: ruleText, DICT: DICT
  };
})();

/** Kurzform */
function t(key, params) { return I18n.t(key, params); }
