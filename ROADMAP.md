# Taktgenau: Roadmap

Was als Nächstes kommen kann. Der aktuelle Stand steht in `PROGRESS.md`.

## Geplant: Tempo steigt

- [ ] Schwellenwert für die Temposteigerung frei einstellbar machen (derzeit fest 80 % Treffer, `STAGE_RATE`). Zu beachten: Der Strich an der Säule beim Spielen folgt `STAGE_RATE` schon, Strich (CSS) und Text bei „Beste 3 Takte je Tempo“ in der Auswertung noch nicht, und Rekorde verschiedener Schwellen sind nicht vergleichbar (70 % ist leichter als 90 %), brauchen also je Schwelle einen eigenen Schlüssel (derzeit `leiter80x`).

## Möglich: Swing, Stufe 2

- [ ] Eigener Swing: kein festes Ziel, gewertet wird, wie konstant das eigene Verhältnis bleibt. Erst entscheiden, wenn es Messwerte aus echtem Spiel gibt.
- [ ] Gerade und geswingte Achtel im Wechsel
- [ ] Swing-Sechzehntel
- [ ] Ride-Muster („ding, ding-da-ding“). Braucht Pausen im Raster und ist deshalb der größte Umbau.

## Geplant: Drums

Voraussetzung ist erfüllt: Tastatur, Maus und Mikrofon sind als Eingabe eingebaut.

### 1. Modus „Drums“ mit Rudiments

- [ ] Übungen: Einzelschläge (RLRL), Doppelschläge (RRLL), Paradiddle (RLRR LRLL), Paradiddle-diddle (RLRRLL)
- [ ] Laufzeile mit einer Linie, R und L an den Noten
- [ ] Zuordnung der Hände: Computertastatur F links und J rechts, linke und rechte Maustaste, bei MIDI zwei Tasten oder Pads
- [ ] Falsche Hand erkennen. Das Mikrofon kann das nicht und setzt den angezeigten Handsatz voraus.
- [ ] Auswertung je Hand: Lage und Streuung links und rechts im Vergleich

### 2. Grooves

- [ ] Hi-Hat, Snare und Bassdrum in Schlagzeugnotation, zum Beispiel ein Rockbeat in Achteln
- [ ] Eingabe über E-Drum, MIDI-Pads oder Computertastatur, nicht über Maus oder Mikrofon
- [ ] Jede Trommel einzeln werten. Größter Umbau, weil gleichzeitige Töne bisher als ein Anschlag zählen.

Erst entscheiden, wenn die Rudiments erprobt sind.
