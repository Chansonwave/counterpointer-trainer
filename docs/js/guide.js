/* guide.js — Lernleitfaden, zweisprachig (deutsch/englisch) */
var GUIDE = (function () {
  'use strict';

  var de = {
    general: [
      {
        title: 'Was ist Kontrapunkt?',
        text: 'Kontrapunkt ist die Kunst, zwei oder mehr eigenständige Melodien gleichzeitig so zu führen, dass sie zusammen gut klingen. "Punctus contra punctum" heißt wörtlich "Note gegen Note". In der Vokalpolyphonie der Renaissance (Palestrina) und im Barock (Bach) ist diese Technik die Grundlage des mehrstimmigen Satzes.'
      },
      {
        title: 'Was ist ein Cantus firmus?',
        text: 'Der Cantus firmus (CF) ist die vorgegebene Melodie, zu der du eine Gegenstimme schreibst. Er ist bewusst einfach gehalten: vorwiegend schrittweise Bewegung, ein einziger Höhepunkt, ein klarer Schluss auf der Finalis. Du darfst ihn nicht verändern — deine Arbeit ist die Gegenstimme.'
      },
      {
        title: 'Warum Gattungen (Species)?',
        text: 'Die Lehre nach Fux (Gradus ad Parnassum, 1725) zerlegt das Lernen in fünf Stufen. Jede Stufe erhöht nur den rhythmischen Aufwand, nicht die Regeln. Wer alle fünf Gattungen beherrscht, hat das Handwerk für freien Satz, Fuge und Choralsatz.'
      },
      {
        title: 'So arbeitest du hier',
        text: 'Wähle eine Gattung und einen Cantus firmus. Klicke in einen Takt auf das gewünschte Notensystem, um eine Note zu setzen; mit den Pfeiltasten verschiebst du den ausgewählten Ton, mit Entf löschst du ihn. Drücke dann "Prüfen" — jede Abweichung wird am Ton markiert und unten erklärt. Höre dein Ergebnis mit "Abspielen", exportiere es als MIDI-Datei. Am Telefon tippst du ins System; erneutes Tippen auf denselben Ton löscht ihn.'
      },
      {
        title: 'Die drei Konsonanz-Klassen',
        text: 'Perfekte Konsonanzen: Prime/Einklang, Quinte, Oktave (auch in Oktavlagen: 12, 15). Unvollkommene Konsonanzen: kleine und große Terz, kleine und große Sexte (auch Dezime, Tredezime). Dissonanzen: Sekunden, Quarten (im zweistimmigen Satz!), Septimen und alle verminderten/übermäßigen Intervalle. Perfekte Konsonanzen sind stark und brauchen Vorbereitung und Auflösung — deshalb die Parallelenverbote.'
      },
      {
        title: 'Warum das letzte Maß nur eine Note hat',
        text: 'In der klassischen Species-Lehre ist der Schlusston in jeder Gattung eine ganze Note — auch in der zweiten bis fünften Gattung, wo sonst zwei bzw. vier Noten auf einen Cantus-firmus-Ton kommen. Das ist kein Schönheitsfehler, sondern Satzregel: Der Cantus firmus hält die Finalis, und die Gegenstimme schließt mit ihr in der Oktave oder im Einklang. Nur so kann der vorletzte Ton schrittweise in den Schluss führen.'
      },
      {
        title: 'Die Musterlösung als Lernhilfe',
        text: 'Der Knopf „Musterlösung" trägt eine geprüfte Beispiel-Gegenstimme ein: Die App baut eine Linie nach den Regeln der gewählten Gattung auf und lässt sie erst dann stehen, wenn die eigene Prüf-Engine keinen einzigen Regelverstoß mehr findet. Höre sie dir mit „Abspielen" an und leere sie danach (⌘Z holt deinen eigenen Stand zurück). Abschreiben bringt nichts — Ziel ist, das Muster im Ohr zu haben.'
      },
      {
        title: 'Parallelen: das wichtigste Verbot',
        text: 'Zwei Stimmen dürfen sich nicht in parallelen Quinten oder Oktaven bewegen, denn dadurch verliert die zweite Stimme ihre Selbständigkeit — es klingt wie eine verstärkte Linie, nicht wie zwei. Auch verdeckte (direkte) Quinten/Oktaven sind zu vermeiden: beide Stimmen laufen in die gleiche Richtung, und die Oberstimme springt dabei in die perfekte Konsonanz.'
      },
      {
        title: 'Melodische Führung',
        text: 'Eine gute Gegenstimme ist singbar: überwiegend schrittweise, Sprünge höchstens bis zur Quinte (Oktave bleibt Ausnahme), kein Tritonus, kein Sprung über eine Oktave. Nach einem Sprung folgt ein Schritt in die Gegenrichtung. Ein einziger Höhepunkt, der nur einmal erreicht wird. Tonwiederholungen sind in der 1. Gattung verboten. Der Schluss wird schrittweise erreicht.'
      },
      {
        title: 'Anfang und Schluss',
        text: 'Die erste Note bildet mit dem CF eine perfekte Konsonanz (Einklang, Quinte oder Oktave), die letzte eine Oktave oder den Einklang. Der vorletzte Ton liegt schrittweise neben der Finalis. Ein Einklang mitten im Stück ist zu vermeiden — er klingt wie ein Schluss.'
      },
      {
        title: 'Fortschritt und Speichern',
        text: 'Jede Änderung wird sofort lokal auf dem Gerät gespeichert — ohne Konto, ohne Netz. Beim nächsten Start steht die App genau dort, wo du aufgehört hast: gleiche Gattung, gleicher Cantus firmus, gleiche Stimme. Der Fortschrittsbalken zählt, wie viele Übungen (Cantus firmus × Gattung × Stimmlage) du schon fehlerfrei geschrieben hast.'
      }
    ],
    species: {
      1: {
        title: 'Erste Gattung — Note gegen Note',
        intro: 'Zu jedem Ton des Cantus firmus genau eine Note, alle im gleichen Wert (ganze Noten). Alles ist lang und hörbar — jeder Fehler klingt sofort. Deshalb ist diese Gattung die Schule des vertikalen Hörens: Du lernst, welche Intervalle tragen und wie Stimmen sich bewegen dürfen.',
        rules: [
          'Nur Konsonanzen: Prime, Terz, Quinte, Sexte, Oktave (auch 10., 12., 13.).',
          'Erste Note: perfekte Konsonanz (Einklang, Quinte, Oktave).',
          'Letzte Note: Oktave oder Einklang; der Schluss wird schrittweise erreicht.',
          'Keine Parallelen in Quinten oder Oktaven, keine verdeckten Quinten/Oktaven.',
          'Keine Tonwiederholung — jede Note ist ein eigener Klang.',
          'Kein Einklang mitten im Stück.',
          'Bevorzuge kleine Schritte; Terz- und Sextsprünge sind erlaubt, Quinten sparsam.',
          'Ein Höhepunkt, nur einmal erreicht.'
        ]
      },
      2: {
        title: 'Zweite Gattung — Zwei Noten gegen eine',
        intro: 'Zwei halbe Noten pro CF-Ton. Die erste Hälfte ist Konsonanz (schwere Zählzeit), die zweite darf dissonant sein — aber nur, wenn sie wirklich Durchgang oder Wechsel ist. Damit beginnt das eigentliche Kontrapunkt-Denken: Dissonanz als Bewegung, nicht als Klang.',
        rules: [
          'Taktbeginn (1. Halbe): Konsonanz.',
          '2. Halbe: Konsonanz oder Durchgangs-/Wechselnote.',
          'Durchgangsnote: schrittweise zwischen zwei Tönen, gleiche Richtung; die umschließenden Töne sind konsonant.',
          'Wechselnote: Schritt weg und Schritt zurück (unterer/oberer Nachbar).',
          'Sprung in eine Dissonanz hinein ist kein Durchgang — verboten.',
          'Alle Parallelenverbote gelten weiter, auch zwischen den Halben.'
        ]
      },
      3: {
        title: 'Dritte Gattung — Vier Noten gegen eine',
        intro: 'Vier Viertel pro CF-Ton. Jetzt bekommt die Gegenstimme echte Melodiebögen: Durchgänge, Wechselnoten, kleine Figuren. Auf den schweren Zählzeiten (1 und 3) muss Konsonanz stehen, auf 2 und 4 darf Dissonanz als Durchgang auftreten.',
        rules: [
          'Schwere Viertel (1 und 3): Konsonanz.',
          'Leichte Viertel (2 und 4): Konsonanz oder Durchgang/Wechsel.',
          'Tonwiederholungen nur auf leichten Zählzeiten und sparsam.',
          'Melodie in Vierteln singbar halten: überwiegend Schritte, Sprünge ausgleichen.',
          'Keine parallelen Quinten/Oktaven, auch wenn sie nur über zwei Viertel hinweg entstehen.',
          'Höhepunkt einmalig; die Linie soll nicht dauerhaft in eine Richtung laufen.'
        ]
      },
      4: {
        title: 'Vierte Gattung — Synkopen und Vorhalte',
        intro: 'Halbe Noten, aber synkopiert: Die Note auf der leichten Zeit wird über den Taktstrich gehalten und wird dadurch auf der schweren Zeit dissonant. Diese Dissonanz muss aufgelöst werden — schrittweise abwärts. Das ist der Vorhalt, die wichtigste Dissonanzform der tonalen Musik.',
        rules: [
          'Note wird gehalten (gleiche Tonhöhe) und dadurch über dem nächsten CF-Ton dissonant: Vorhalt.',
          'Vorhalt löst sich schrittweise (Halbtonschritt oder Ganztonschritt) nach unten auf.',
          'Vorbereitung: Die Note war vorher konsonant (Konsonanz → Dissonanz → Konsonanz).',
          'Dissonanz ohne Vorbereitung (frei eingesetzt) ist ein Fehler.',
          'Kein Sprung von einem Vorhalt weg — Auflösung ist immer ein Schritt abwärts.',
          'Parallelen- und Stimmführungsregeln gelten unverändert.'
        ]
      },
      5: {
        title: 'Fünfte Gattung — Blühende Gegenstimme',
        intro: 'Die blühende Gegenstimme ist die eigentliche Probe: freie Figuren, wechselnde Bewegungsrichtungen, Dissonanzen nur dort, wo sie als Durchgang oder Wechsel wirklich weiterlaufen. In der klassischen Lehre mischt diese Gattung ganze, halbe und Viertelnoten (Melismen). Dieser Klon arbeitet mit durchgehenden Vierteln und prüft entsprechend milder.',
        rules: [
          'Auf schweren Zählzeiten Konsonanz; Dissonanzen nur als Durchgang/Wechsel.',
          'Figuren führen, aber immer mit Ziel.',
          'Sprünge bleiben selten und werden ausgeglichen; keine zwei Sprünge gleicher Richtung.',
          'Höhepunkt einmalig, Schluss schrittweise, letzte Note Oktave/Einklang.',
          'Parallelen und verdeckte Quinten/Oktaven bleiben verboten.',
          'Der Rhythmus soll atmen: nicht durchgehend gleichförmig, aber auch nicht zerrissen.'
        ]
      }
    },
    glossary: [
      ['Cantus firmus', 'Die vorgegebene Melodie, zu der die Gegenstimme geschrieben wird.'],
      ['Konsonanz', 'Zusammenklang, der als Ruhepunkt wirkt: Prime, Terz, Quinte, Sexte, Oktave.'],
      ['Dissonanz', 'Spannungsklang, der Auflösung verlangt: Sekunde, Quarte (zweistimmig), Septime, Tritonus.'],
      ['Durchgangsnote', 'Dissonante Note zwischen zwei konsonanten Tönen, schrittweise in gleicher Richtung.'],
      ['Wechselnote', 'Dissonante Note, die einen Schritt entfernt liegt und zum Ausgangston zurückkehrt.'],
      ['Vorhalt', 'Gehaltene Note, die auf schwerer Zeit dissonant wird und schrittweise abwärts aufgelöst wird.'],
      ['Parallele Quinten/Oktaven', 'Zwei Stimmen bewegen sich gleichzeitig in Quinten/Oktaven weiter — verboten.'],
      ['Verdeckte Quinte/Oktave', 'Beide Stimmen laufen gleichgerichtet in eine perfekte Konsonanz, Oberstimme springt.'],
      ['Finalis', 'Der Schlusston (Grundton) des Modus.'],
      ['Ambitus', 'Der Tonumfang einer Melodie.'],
      ['Höhepunkt (Climax)', 'Der höchste Ton der Gegenstimme — er soll einmalig bleiben.'],
      ['Species / Gattung', 'Die fünf Schwierigkeitsstufen der Kontrapunktlehre nach Fux.']
    ]
  };

  var en = {
    general: [
      {
        title: 'What is counterpoint?',
        text: 'Counterpoint is the art of combining two or more independent melodies so that they sound well together. "Punctus contra punctum" literally means "note against note". In Renaissance vocal polyphony (Palestrina) and in the Baroque (Bach) this technique is the foundation of part-writing.'
      },
      {
        title: 'What is a cantus firmus?',
        text: 'The cantus firmus (CF) is the given melody you write a counterpoint against. It is deliberately simple: mostly stepwise motion, a single climax, a clear close on the final. You may not change it — your task is the counterpoint.'
      },
      {
        title: 'Why species?',
        text: 'The method after Fux (Gradus ad Parnassum, 1725) divides learning into five stages. Each stage only increases rhythmic activity, not the rules. Anyone who masters all five species has the craft for free writing, fugue and chorale settings.'
      },
      {
        title: 'How to work here',
        text: 'Choose a species and a cantus firmus. Click into a bar on the staff you want to write in to place a note; arrow keys move the selected note, Delete removes it. Then press "Evaluate" — every departure is marked on the note and explained below. Listen with "Play", export as a MIDI file. On the phone you tap the staff; tapping the same note again deletes it.'
      },
      {
        title: 'The three classes of consonance',
        text: 'Perfect consonances: unison, fifth, octave (also in octave positions: 12th, 15th). Imperfect consonances: minor and major third, minor and major sixth (also tenth, thirteenth). Dissonances: seconds, fourths (in two-part writing!), sevenths and all diminished or augmented intervals. Perfect consonances are strong and need preparation and resolution — hence the rules against parallels.'
      },
      {
        title: 'Why the last bar has only one note',
        text: 'In classical species teaching the final note is a whole note in every species — including the second to fifth species, where two or four notes otherwise fall on one cantus note. This is a rule of part-writing, not a cosmetic detail: the cantus firmus holds the final and the counterpoint closes with it in octave or unison. Only then can the penultimate note lead into the close by step.'
      },
      {
        title: 'The model answer as a learning aid',
        text: 'The "Model answer" button inserts a checked example counterpoint: the app builds a line according to the rules of the chosen species and only keeps it once its own checking engine finds no violation at all. Listen to it with "Play" and clear it afterwards (⌘Z brings your own work back). Copying is pointless — the goal is to have the pattern in your ear.'
      },
      {
        title: 'Parallels: the most important prohibition',
        text: 'Two voices must not move in parallel fifths or octaves, because the second voice loses its independence — it sounds like one reinforced line instead of two. Hidden (direct) fifths and octaves are to be avoided as well: both voices move in the same direction and the upper voice leaps into the perfect consonance.'
      },
      {
        title: 'Melodic shaping',
        text: 'A good counterpoint is singable: mostly stepwise, leaps at most to the fifth (an octave stays the exception), no tritone, no leap beyond an octave. A leap is followed by a step in the opposite direction. One single climax, reached once only. Repeated notes are forbidden in first species. The close is approached by step.'
      },
      {
        title: 'Beginning and end',
        text: 'The first note forms a perfect consonance with the CF (unison, fifth or octave), the last an octave or a unison. The penultimate note lies a step away from the final. A unison in the middle of the piece is to be avoided — it sounds like an ending.'
      },
      {
        title: 'Progress and saving',
        text: 'Every change is stored locally on the device — no account, no network. On the next start the app is exactly where you left off: same species, same cantus firmus, same voice. The progress bar counts how many exercises (cantus firmus × species × voice) you have already written without errors.'
      }
    ],
    species: {
      1: {
        title: 'First species — note against note',
        intro: 'Exactly one note for every note of the cantus firmus, all of equal value (whole notes). Everything is long and audible — every error is heard immediately. This is the school of vertical listening: you learn which intervals carry and how voices may move.',
        rules: [
          'Consonances only: unison, third, fifth, sixth, octave (also 10th, 12th, 13th).',
          'First note: perfect consonance (unison, fifth, octave).',
          'Last note: octave or unison; the close is approached by step.',
          'No parallel fifths or octaves, no hidden fifths or octaves.',
          'No repeated notes — every note is a separate sonority.',
          'No unison in the middle of the piece.',
          'Prefer small steps; leaps of a third or sixth are fine, fifths sparingly.',
          'One climax, reached only once.'
        ]
      },
      2: {
        title: 'Second species — two notes against one',
        intro: 'Two half notes per cantus note. The first half is a consonance (strong beat), the second may be dissonant — but only if it is genuinely a passing or neighbour note. This is where contrapuntal thinking begins: dissonance as motion, not as sonority.',
        rules: [
          'Start of bar (1st half): consonance.',
          '2nd half: consonance or passing/neighbour note.',
          'Passing note: stepwise between two notes, same direction; the surrounding notes are consonant.',
          'Neighbour note: a step away and a step back (upper or lower neighbour).',
          'A leap into a dissonance is not a passing note — forbidden.',
          'All rules against parallels still apply, also between the half notes.'
        ]
      },
      3: {
        title: 'Third species — four notes against one',
        intro: 'Four quarter notes per cantus note. Now the counterpoint gets real melodic arcs: passing notes, neighbours, small figures. The strong beats (1 and 3) must be consonant; on 2 and 4 a dissonance may appear as a passing tone.',
        rules: [
          'Strong quarters (1 and 3): consonance.',
          'Weak quarters (2 and 4): consonance or passing/neighbour note.',
          'Repeated notes only on weak beats and sparingly.',
          'Keep the quarter-note melody singable: mostly steps, balance the leaps.',
          'No parallel fifths/octaves, even when they occur only across two quarters.',
          'One climax; the line should not run in one direction for long.'
        ]
      },
      4: {
        title: 'Fourth species — syncopations and suspensions',
        intro: 'Half notes, but syncopated: the note on the weak position is held across the barline and thereby becomes dissonant on the strong beat. That dissonance must resolve — downwards by step. This is the suspension, the most important dissonance type in tonal music.',
        rules: [
          'The note is held (same pitch) and thus becomes dissonant over the next cantus note: suspension.',
          'The suspension resolves downwards by step (semitone or whole tone).',
          'Preparation: the note was consonant before (consonance → dissonance → consonance).',
          'A dissonance without preparation (freely introduced) is an error.',
          'Never leap away from a suspension — the resolution is always a step down.',
          'Rules on parallels and voice leading apply unchanged.'
        ]
      },
      5: {
        title: 'Fifth species — florid counterpoint',
        intro: 'Florid counterpoint is the real test: free figures, changing directions, dissonances only where they continue as passing or neighbour notes. In classical teaching this species mixes whole, half and quarter notes (melismas). This app works with continuous quarters and checks accordingly more leniently.',
        rules: [
          'Consonance on strong beats; dissonances only as passing or neighbour notes.',
          'Let figures lead somewhere — always with a goal.',
          'Keep leaps rare and balance them; no two leaps in the same direction.',
          'One climax; close by step; final note octave or unison.',
          'Parallels and hidden fifths/octaves remain forbidden.',
          'The rhythm should breathe: neither uniformly even nor torn apart.'
        ]
      }
    },
    glossary: [
      ['Cantus firmus', 'The given melody against which the counterpoint is written.'],
      ['Consonance', 'A sonority that acts as a point of rest: unison, third, fifth, sixth, octave.'],
      ['Dissonance', 'A sonority that demands resolution: second, fourth (two-part), seventh, tritone.'],
      ['Passing note', 'A dissonant note between two consonant notes, stepwise in the same direction.'],
      ['Neighbour note', 'A dissonant note a step away that returns to the note it came from.'],
      ['Suspension', 'A held note that becomes dissonant on a strong beat and resolves downwards by step.'],
      ['Parallel fifths/octaves', 'Two voices moving on in fifths or octaves at the same time — forbidden.'],
      ['Hidden fifth/octave', 'Both voices move in the same direction into a perfect consonance, the upper voice by leap.'],
      ['Final', 'The closing note (tonic) of the mode.'],
      ['Ambitus', 'The range of a melody.'],
      ['Climax', 'The highest note of the counterpoint — it should remain unique.'],
      ['Species', 'The five stages of counterpoint study after Fux.']
    ]
  };

  function current(lang) { return lang === 'en' ? en : de; }

  return {
    de: de,
    en: en,
    current: current,
    general: de.general,
    species: de.species,
    glossary: de.glossary
  };
})();
