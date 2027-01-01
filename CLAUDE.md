# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Taktgenau ist ein Rhythmustrainer (MIDI, Tastatur, Maus, Mikrofon) für Chrome und Edge: eine einzige HTML-Datei ohne Abhängigkeiten und ohne Build. Oberfläche, Kommentare, Dokumente und Commit-Texte sind deutsch.

`PROGRESS.md` enthält den Stand und die offenen Punkte, `ROADMAP.md` das Geplante, `DECISIONS.md` die Begründungen. `DECISIONS.md` nicht zu Beginn jeder Sitzung lesen, sondern vor einer Änderung den betroffenen Abschnitt (Wertung, Notenwerte und Swing, Messung, Daten, Klavier, Gestaltung). Nach Änderungen `PROGRESS.md` nachführen, dort je Funktion eine Zeile, Begründungen in `DECISIONS.md`.

## Befehle

```bash
node --test tests/core.test.js                                        # alle Tests
node --test --test-name-pattern="Quintolenprofil" tests/core.test.js  # einzelner Test nach Namen
python -m http.server 8765 --bind 127.0.0.1                           # lokaler Server
```

Zum Ausprobieren genügt ein Doppelklick auf `taktgenau.html`. Den lokalen Server braucht es, wenn der Browser unter `file://` weder `navigator.mediaDevices` noch `audioWorklet` anbietet (so in der Dateivorschau von Claude).

Jeder Push auf `main` veröffentlicht die App über GitHub Pages (https://keyvesdabig-sketch.github.io/Taktgenau/). `index.html` leitet nur zu `taktgenau.html` weiter.

## Aufbau von `taktgenau.html`

Auf Stilregeln, eingebettete Schrift (sehr lange base64-Zeilen, beim Lesen und Suchen kürzen) und HTML folgen zwei Skriptblöcke:

1. **Kern**, zwischen `CORE-START` und `CORE-END`: reine Logik ohne Browser-APIs (`Session`, `Progress`, `Ladder`, `Calibration`, `StrikeDetector`, `LiveCompare`, Übungen, Verlauf, Signalauswertung). Die Tests schneiden diesen Block per Regex heraus und führen ihn mit `new Function` aus. Ein neuer Name aus dem Kern muss deshalb in `tests/core.test.js` an beiden Stellen stehen: in der Destrukturierung und im `return`.
2. **Browserteil**: Audio, MIDI, Mikrofon, Ablauf und Zeichnen, gegliedert mit `// ---------- Name ----------`. Nicht durch Tests abgedeckt, also im Browser prüfen.

### Zeitbasis

Alle Anschläge und Klicks werden in hörbarer Audiozeit (Sekunden) verglichen. `sampleClock()` schätzt laufend den Abstand zwischen `performance.now()` und der Uhr des `AudioContext`, `toAudio(ms)` rechnet um. Der Versatz je Eingabe (`settings.offsets`, in ms) geht als `offsetMs` in die `Session`. Abweichungen sind in ms, negativ heißt zu früh.

### Takte und Notenwerte

Der Notenwert kann je Takt wechseln (`plan` der `Session`, aus `roundPlan(flow, bars)`; `flowPlan(flow)` liefert ohne Zufall die beteiligten Werte). Takt, Schlag und Stelle im Schlag deshalb nie aus `n` rechnen, sondern mit `barOf()`, `barStart()`, `beatStart()`, `beatIndex()`, `beatKeys()` und `positionIn()`. Notenwert und Tempo (`setTempo()`) können gleichzeitig wechseln, das Tempo nur am Taktanfang.

Im Swing (`swing` der `Session`, wirkt nur auf Achtel, `swung`) sind die Notenabstände ungleich. Zeiten und Rasterstellen deshalb nur mit `time()` und `indexAt()` umrechnen, Abstände mit `gap()`, nie mit `k * step`. Die Lage zum Klick kommt aus `placed()`, also ohne die zweite Achtel.

### Ablauf einer Runde

- `start(mode)` mit `play`, `cal` (Kalibrierung ohne Mikrofon) oder `check` (Prüfrunde) ruft `createRun()`. Das globale `run` ist die laufende Übung, `shown` die ausgewertete Runde.
- `tick()` läuft per Intervall, plant die Klicks rund 0,3 s voraus und erkennt das Rundenende. `frame()` zeichnet per `requestAnimationFrame`.
- MIDI, Tastatur und Maus laufen über `strike(at, note)` in Systemzeit, das Mikrofon über `onSound(t)` schon in Audiozeit. Beide münden in `register()`, das `Session.add()` und `Progress.hit()` aufruft.
- `stop()` führt je nach Modus zu `finishRound()` (Verlauf, Rekorde, Auswertung), `showCalibration()` oder `finishCheck()`.
- `measure()` ist der gemeinsame Rahmen für `micCalibrate()` und `runBench()`: Mikrofon öffnen, Abbruch, Fehler, Aufräumen.
- Ansichten sind `<section>`-Elemente, zwischen denen `show(view)` umschaltet. Nur in den Ansichten aus `canStart()` starten Leertaste und Pad eine Runde.

### Modus und Instrument

`settings.mode` (`training` oder `punkte`) und `settings.instrument` (`rhythmus` oder `klavier`) sind unabhängig. Gemessen wird immer, Punkte, Sterne, Rekorde und Belohnungstöne gibt es nur in der Punktejagd.

## Zu beachten

- Alles bleibt in der einen Datei und läuft offline, auch per `file://`. Das Aufnahmemodul ist deshalb eine data-URL (blob-URLs lehnen Browser dort ab), die Schrift ist eingebettet.
- Die eingebettete Schrift Barlow Condensed enthält nur eine Teilmenge (deutsche Zeichen). Fehlende Zeichen kommen aus Ersatzschriften.
- Farben, Schrift und Regeln der Gestaltung stehen in `DESIGN.md`. Vor Änderungen am Aussehen lesen, vor allem die Regeln zu den Kontrasten.
- Gespeicherte Daten der Nutzer müssen lesbar bleiben: `localStorage`-Schlüssel `taktgenau` (Einstellungen, Rekorde) und `taktgenau-verlauf` sowie die Verlaufsdatei. Versatz nur mit `setOffset()` ändern, denn `save()` übernimmt vorher die Werte eines zweiten Fensters. Alte Werte übernimmt `loadSettings()`, Verlaufseinträge prüft `cleanEntry()`. Ändert sich die Wertung, brauchen Rekorde einen neuen Vorsatz (derzeit `k|`).
- Noten sind selbst gezeichnet, als SVG in der Vorschau und auf Canvas in der Laufzeile. Zeichenflächen lesen ihre Farben über `readColors()` aus den CSS-Variablen.
