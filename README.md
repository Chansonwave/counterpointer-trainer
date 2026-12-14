# Counterpointer · Kontrapunkt-Trainer (Klon)

Ein eigenständiger, offline laufender Kontrapunkt-Trainer im Stil von **Counterpointer 3**
(Ars Nova Software) — komplett neu gebaut, ohne fremden Code, mit eigener Musiktheorie-Engine.

**Web-Version (iPhone/iPad/Desktop):** https://chansonwave.github.io/counterpointer-trainer/
**macOS-App:** `~/Downloads/Counterpointer.app` (natives Fenster, WebKit)

### Auf dem iPhone installieren

1. Link in **Safari** öffnen: https://chansonwave.github.io/counterpointer-trainer/
2. **Teilen**-Symbol → **„Zum Home-Bildschirm"** → *Hinzufügen*
3. Die App startet danach im Vollbild ohne Browserleiste und funktioniert **offline**
   (Service Worker cached alle Dateien nach dem ersten Laden).

Bedienung am Telefon: ins System tippen = Note setzen, nochmal auf denselben Ton tippen =
löschen; die Werkzeugleiste unter dem Notenblatt hat „Note löschen", „Rückgängig" und
„Hören"; das Notenblatt scrollt horizontal.

## Was die App kann

- **Fünf Gattungen** der Species-Lehre nach Fux: Note gegen Note, zwei/vier Noten gegen eine,
  Synkopen mit Vorhalten, blühende Gegenstimme.
- **Cantus firmus**: 8 handgeschriebene CFs in sechs Modi (Ionisch, Dorisch, Phrygisch,
  Lydisch, Mixolydisch, Äolisch) plus Generator für beliebig viele Zufalls-CFs
  (regelkonform geprüft, mit Seed, in der Übungsliste gespeichert).
- **Gegenstimme oben oder unten**, automatische Schlüsselwahl (Violin-/Bassschlüssel)
  mit minimalen Hilfslinien.
- **Regelprüfung** mit ~20 Regeln: Konsonanz/Dissonanz je Zählzeit, Parallelen (Quinten,
  Oktaven), verdeckte Quinten/Oktaven, Stimmkreuzung, Abstand, Vorhalts-Vorbereitung und
  -Auflösung, melodische Sprünge, Tritonus, Sprungausgleich, Höhepunkt-Regel, Anfang/Schluss,
  Tonmaterial des Modus, Stimmumfang.
- **Live-Feedback**: Fehlermarken am Ton (rot = Regelverstoß, gelb = Hinweis), Klick auf einen
  Hinweis springt zum betroffenen Ton, Intervall zum CF wird zum gewählten Ton angezeigt.
- **Wiedergabe** mit eigenem WebAudio-Synth (zwei Stimmen, Tempo 48–132, Metronom,
  „nur Gegenstimme"), Playback-Hervorhebung.
- **MIDI-Export** (Format 1, zwei Spuren, Tempo) für Logic/Cubase/Studio One.
- **Zweisprachig (DE/EN)** über den Einstellungs-Tab — Oberfläche, Gattungs- und Intervallnamen,
  Regeltexte, Musterlösung, Leitfaden und Glossar wechseln komplett die Sprache.
- **Echte Pause**: Play/Pause stoppt Töne und Metronom sofort; erneutes Play beginnt die
  Sequenz von vorne.
- **Fortschritt**: Balken über alle Übungen (Cantus firmus × Gattung × Stimmlage = 80),
  zusätzlich pro Gattung; wird lokal mitgespeichert.
- **Weitermachen, wo du warst**: Gattung, Cantus firmus, Stimmlage, Auswahl, Tempo und Sprache
  werden beim Start wiederhergestellt.
- **Tempo bis 150 BPM** (einstellbar im Einstellungs-Tab).
- **Musterlösung**: erzeugt eine geprüfte Beispiel-Gegenstimme (Aufbau + Feinschliff mit der
  eigenen Prüf-Engine als Bewertung, Seed pro Aufruf) — nur Läufe ohne Regelverstoß werden
  eingetragen; ⌘Z stellt den eigenen Stand wieder her.
- **Lernleitfaden** (Allgemein / Gattung / Glossar) und **persistente Übungen** (localStorage).

## Architektur

```
index.html          UI-Gerüst
css/styles.css      dunkles Studio-Theme + Notenpapier
js/theory.js        Musiktheorie-Kern: Pitch-/Intervallmathematik, Modi, CF-Generator, Regel-Engine
js/notation.js      SVG-Notensatz (zwei Systeme, Hilfslinien, Hälse, Vorhaltsbindungen, Hit-Tests)
js/audio.js         WebAudio-Synth für Wiedergabe und Notenvorschau
js/midi.js          SMF-Writer (Format 1)
js/guide.js         Lernleitfaden (deutsch)
js/solution.js      Musterlösungs-Generator (struktureller Aufbau + Bergsteigen, Engine als Fitness)
js/app.js           Zustand, Interaktion, Persistenz, UI
macos/main.swift    macOS-Hülle: NSWindow + WKWebView, Menüs, Zoom, Vollbild
macos/verify.swift  Headless-Prüfwerkzeug: lädt die App in WebKit, macht Snapshots, fragt den DOM ab
macos/make-icon.py  generiert das App-Icon (Pillow)
build.sh            baut die .app und installiert sie nach ~/Downloads
```

## Tests

```bash
node tests/test-theory.cjs      # 42 Prüfungen: Intervalle, CF-Validierung, alle Regelprüfungen
node tests/test-midi.cjs        # 9 Prüfungen: SMF-Header, Spuren, Tempo, Events
node tests/test-solution.cjs    # Musterlösungen für alle Gattungen/Stimmen/Modi müssen fehlerfrei sein
node tests/bench-solution.cjs   # Laufzeit-Check des Generators
./build.sh                      # baut + installiert
./build/verify <Resources> [js] # WebKit-Snapshot + DOM-Zustand (nach dem Build neu kompilieren)
```

## Satzmodell

- Der **Schlusston ist in jeder Gattung eine ganze Note**: das letzte Maß hat genau eine
  Position (`Theory.totalSlots()`), alle anderen `slots` Positionen. Damit ist der
  schrittweise Schluss auch in der 2.–5. Gattung möglich.
- Der **Höhepunkt** wird nur im Inneren der Linie beurteilt; Anfangston und Schlussoktave
  zählen nicht als Gipfel.
- Der Cantus firmus bleibt in allen Gattungen eine ganze Note pro Takt.

## Hinweise

- macOS schützt bereits gestartete App-Bundles (TCC „App Management"). Deshalb legt
  `build.sh` die alte Installation über den Finder in den Papierkorb, bevor es neu kopiert.
- Die 5. Gattung arbeitet hier mit durchgehenden Vierteln; Melismen (gemischte Notenwerte)
  sind bewusst nicht Teil der automatischen Prüfung — im Leitfaden so benannt.
- Kein Netzwerkzugriff, keine Telemetrie, keine fremden Assets (Notenschlüssel kommen aus
  den Systemschriften von macOS).
