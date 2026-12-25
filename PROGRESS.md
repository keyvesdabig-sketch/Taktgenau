# Taktgenau: Projektstand

Stand: 25.12.2026

Trainingsprogramm für rhythmische Präzision per MIDI. Eine einzelne HTML-Datei ohne Abhängigkeiten, läuft in Chrome und Edge.

## Aufbau

- `taktgenau.html`: das ganze Programm. Die Auswertungslogik steht zwischen den Markierungen `CORE-START` und `CORE-END` und kommt ohne Browser aus.
- `tests/core.test.js`: liest diesen Block direkt aus der HTML-Datei. Ausführen mit `node --test tests/core.test.js`.

## Fertig

- Einheiten von Vierteln bis 32steln, auch Triole, Quintole, Sextole und Septole; 30 bis 240 BPM, 4/4-Takt
- Metronom mit Einzähler und zuschaltbarer Unterteilung
- MIDI-Eingang wählbar, Kalibrierung mit 16 Vierteln, Versatz je Eingang gespeichert
- Drei Ansichten: Einrichten, Spielen, Auswertung
- Zwei Spielansichten: „Serie“ (Treffer in Folge, Skala, Taktfelder) und „Laufzeile“ (Ziele fahren von rechts auf eine Jetzt-Linie zu; ersetzt die vierzeilige Taktansicht aus dem ersten Commit)
- Laufzeile mit Wertung je Anschlag, Punkten, Faktor ×1 bis ×4, Rekord, Farbwechsel und abschaltbaren Belohnungstönen
- Runden mit 8 oder 16 Takten oder endlos
- Auswertung mit Sternen, Fazit, Trefferquote, bester Serie, Zeitachse, Profil pro Position und Tempovorschlag

## Entscheidungen

- Abweichungen in ms, negativ heißt zu früh.
- Jeder Anschlag gehört zum nächsten Rasterpunkt. Fast gleichzeitige Töne zählen als ein Anschlag.
- Gewertet wird vom ersten bis zum letzten Anschlag, Pausen am Rand zählen nicht. Ausnahme: Eine zu Ende gespielte Runde wird ganz gewertet.
- Die Toleranz ist auf ein Viertel des Notenabstands begrenzt.
- Tempovorschlag: ab 90 % Treffern 5 BPM schneller, unter 70 % 5 BPM langsamer, erst ab 16 Noten.
- Punkte hängen nur an der Präzision: Perfekt (innere Hälfte der Toleranz) 100, Gut 50, mal Faktor (×2 ab 8, ×3 ab 16, ×4 ab 32 Treffern in Folge).
- Rekord je Einheit, Tempo, Toleranz und Rundenlänge, nur für vollständige Runden.
- Sterne ab 70, 85 und 95 % Treffern.
- Belohnungstöne nur bei höherem Faktor und Rekord, weich und auf den nächsten Schlag gelegt, damit sie das Metronom nicht stören.
- Während des Spielens sind keine Einstellungen und keine Millisekunden zu sehen.

## Offen

- [ ] Laufzeile mit echtem Keyboard testen (bisher nur simuliertes MIDI)
- [ ] Beurteilen, ob Hinweise, Töne und Farbwechsel beim Spielen motivieren oder ablenken

## Bewusst nicht enthalten

- Prüfung von Tonhöhen und Fingersätzen
- Übungsverlauf über mehrere Tage
