# Taktgenau: Projektstand

Stand: 25.12.2026

Trainingsprogramm für rhythmische Präzision per MIDI. Eine einzelne HTML-Datei ohne Abhängigkeiten, läuft in Chrome und Edge.

## Aufbau

- `taktgenau.html`: das ganze Programm. Die Auswertungslogik steht zwischen den Markierungen `CORE-START` und `CORE-END` und kommt ohne Browser aus.
- `tests/core.test.js`: liest diesen Block direkt aus der HTML-Datei. Ausführen mit `node --test tests/core.test.js`.

## Fertig

- Einheiten von Vierteln bis 32steln, auch Triole, Quintole, Sextole und Septole; 30 bis 240 BPM, 4/4-Takt
- Metronom mit Einzähler und zuschaltbarer Unterteilung
- MIDI-Eingang wählbar, Versatz je Eingang gespeichert
- Kalibrierung, die endet, sobald der Wert genau genug ist, mit Gegentest; wird vor dem ersten Start angeboten
- Ansichten: Einrichten, Spielen, Auswertung, dazu das Ergebnis der Kalibrierung
- Zwei Spielansichten: „Serie“ (Treffer in Folge, Skala, Taktfelder) und „Laufzeile“ (Ziele fahren von rechts auf eine Jetzt-Linie zu; ersetzt die vierzeilige Taktansicht aus dem ersten Commit)
- Laufzeile mit Wertung je Anschlag, Punkten, Faktor ×1 bis ×4, Rekord, Farbwechsel und abschaltbaren Belohnungstönen
- Runden mit 8 oder 16 Takten oder endlos
- Tempo-Leiter: läuft bis Stopp, Tempo steigt nach geschafften Stufen um 2, 5 oder 10 BPM, Rekord ist das höchste geschaffte Tempo
- Klaviermodus mit vorgegebenen Tönen: Fünftonlage, Tonleiter, Dreiklang, Hanon Nr. 1, jeweils in C-, G-, D-, A-, E- und F-Dur, rechte oder linke Hand, mit Fingersatz und Profil pro Finger
- Aufgabe auf der Startseite: Zusammenfassung mit Dauer, Notenbild des ersten Takts (Hanon: zwei Takte) mit Schlüssel, Vorzeichen und Fingersatz, Klaviatur mit den Tasten der Übung; bei beliebigen Tasten der Rhythmus auf einer Linie
- Einheiten als Noten statt als Zahlen
- Laufzeile im Klaviermodus als laufende Notenzeile mit Schlüssel, Vorzeichen, Balken und Fingersatz; rechts eine senkrechte Klaviatur, deren weiße Tasten auf Höhe der Linien und Zwischenräume liegen (unter 700 px Breite ausgeblendet)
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
- Während des Spielens sind keine Einstellungen und keine Millisekunden zu sehen (außer beim Kalibrieren).
- Kalibrierung: 4 Anschläge zum Einschwingen, dann Mittelwert ohne Ausreißer, bis der Standardfehler höchstens 2,5 ms beträgt (mindestens 10 Werte, Schluss nach 40 Anschlägen). Gegentest mit 8 Schlägen, bestätigt bis 10 ms Abweichung. Gerätelatenz und persönliche Neigung, vor oder nach dem Klick zu spielen, lassen sich per MIDI nicht trennen.
- Tempo-Leiter: Stufen zu 4 Takten. Die ersten 3 zählen, im 4. wird das nächste Tempo angekündigt. Ab 90 % geht es weiter, sonst bleibt das Tempo. Zusätzliche Anschläge zählen dagegen.
- Klaviermodus: Die Oktavlage ist frei. Ein falscher Ton ist kein Treffer, seine Zeit zählt aber für die Rhythmuswerte, nicht für das Fingerprofil. Nur in der Laufzeile. Hanon geht hier über eine Oktave, im Original über zwei.
- Alle Noten sind selbst gezeichnetes SVG, ohne Bibliothek und Notenschrift. Triolen stehen als Achtel, Quintolen bis Septolen als Sechzehntel.
- Rückmeldung in der Notenzeile über die Notenköpfe: Treffer in der Stufenfarbe; daneben gegangene Anschläge orange an der wirklich gespielten Stelle und Tonhöhe, die Vorgabe wird blass; ausgelassen blass; zusätzlich orange und hohl.
- Anschläge aus anderen Oktaven erscheinen auf der gezeigten Klaviatur in der Oktave der Übung.
- Das Fingerprofil setzt voraus, dass der angezeigte Fingersatz gespielt wird. MIDI überträgt keine Finger.

## Offen

- [ ] Laufzeile mit echtem Keyboard testen (bisher nur simuliertes MIDI)
- [ ] Neue Kalibrierung, Tempo-Leiter, Klaviermodus und Klaviatur mit echtem Keyboard testen
- [ ] Klaviermodus für beide Hände zusammen
- [ ] Beurteilen, ob Hinweise, Töne und Farbwechsel beim Spielen motivieren oder ablenken

## Bewusst nicht enthalten

- Prüfung, ob der angezeigte Fingersatz wirklich gespielt wird
- Übungsverlauf über mehrere Tage
