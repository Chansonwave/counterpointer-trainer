/* guide.js — Lernleitfaden (deutsch) für den Counterpointer-Klon */
var GUIDE = (function () {
  'use strict';

  var general = [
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
      text: 'Wähle eine Gattung und einen Cantus firmus. Klicke in einen Takt auf das gewünschte Notenlinien-System, um eine Note zu setzen; mit den Pfeiltasten verschiebst du den ausgewählten Ton, mit Entf löschst du ihn. Drücke dann "Prüfen" — jede Abweichung wird am Ton markiert und unten erklärt. Höre dein Ergebnis mit "Abspielen", exportiere es als MIDI-Datei.'
    },
    {
      title: 'Die drei Konsonanz-Klassen',
      text: 'Perfekte Konsonanzen: Prime/Einklang, Quinte, Oktave (auch in Oktavlagen: 12, 15). Unvollkommene Konsonanzen: kleine und große Terz, kleine und große Sexte (auch Dezime, Tredezime). Dissonanzen: Sekunden, Quarten (im zweistimmigen Satz!), Septimen und alle verminderten/übermäßigen Intervalle. Perfekte Konsonanzen sind stark und brauchen Vorbereitung und Auflösung — deshalb die Parallelenverbote.'
    },
    {
      title: 'Warum das letzte Maß nur eine Note hat',
      text: 'In der klassischen Species-Lehre ist der Schlusston in jeder Gattung eine ganze Note — auch in der zweiten bis fünften Gattung, wo sonst zwei bzw. vier Noten auf einen Cantus-firmus-Ton kommen. Das ist kein Schönheitsfehler, sondern Satzregel: Der Cantus firmus hält die Finalis, und die Gegenstimme schließt mit ihr in der Oktave oder im Einklang. Nur so kann der vorletzte Ton schrittweise in den Schluss führen. Diese App bildet das ab: Das letzte Maß hat genau eine Position.'
    },
    {
      title: 'Die Musterlösung als Lernhilfe',
      text: 'Der Knopf „Musterlösung" trägt eine geprüfte Beispiel-Gegenstimme ein: Die App baut eine Linie nach den Regeln der gewählten Gattung auf und lässt sie erst dann stehen, wenn die eigene Prüf-Engine keinen einzigen Regelverstoß mehr findet. Höre sie dir mit „Abspielen" an, prüfe, an welchen Stellen sie Konsonanzen und Durchgänge setzt, und leere sie danach (⌘Z holt deinen eigenen Stand zurück). Abschreiben bringt nichts — Ziel ist, das Muster im Ohr zu haben.'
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
    }
  ];

  var species = {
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
        'Ein Höhepunkt, nur einmal erreicht; kein Ton doppelt so hoch wie nötig.'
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
        'Andere Dissonanzen (z. B. eine Septime über dem CF) bleiben stehen — Fehler.',
        'Alle Parallelenverbote gelten weiter; auch zwischen den Halben.'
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
      intro: 'Die blühende Gegenstimme ist die eigentliche Probe: freie Figuren, wechselnde Bewegungsrichtungen, Dissonanzen nur dort, wo sie als Durchgang oder Wechsel wirklich weiterlaufen. In der klassischen Lehre mischt diese Gattung ganze, halbe und Viertelnoten (Melismen). Dieser Klon arbeitet hier mit durchgehenden Vierteln und prüft entsprechend milder — Melismen sind bewusst nicht Teil der automatischen Prüfung.',
      rules: [
        'Auf schweren Zählzeiten Konsonanz; Dissonanzen nur als Durchgang/Wechsel.',
        'Figuren mischen: Viertel-, Halbe- und ganze Noten im Wechsel, aber immer mit Ziel.',
        'Sprünge bleiben selten und werden ausgeglichen; keine zwei Sprünge gleicher Richtung.',
        'Höhepunkt einmalig, Schluss schrittweise, letzte Note Oktave/Einklang.',
        'Parallelen und verdeckte Quinten/Oktaven bleiben verboten.',
        'Der Rhythmus soll atmen: nicht durchgehend gleichförmig, aber auch nicht zerrissen.'
      ]
    }
  };

  var glossary = [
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
  ];

  return { general: general, species: species, glossary: glossary };
})();
