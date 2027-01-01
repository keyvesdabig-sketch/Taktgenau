# Taktgenau: Projektstand

Stand: 01.01.2027

Trainingsprogramm für rhythmische Präzision per MIDI. Eine einzelne HTML-Datei ohne Abhängigkeiten, läuft in Chrome und Edge.

Online: https://keyvesdabig-sketch.github.io/Taktgenau/ (Quelltext: https://github.com/keyvesdabig-sketch/Taktgenau)

Begründungen stehen in `DECISIONS.md`, Geplantes in `ROADMAP.md`, Farben, Schrift und Regeln der Gestaltung in `DESIGN.md`. Ausführliche Beschreibungen früherer Schritte stehen im Git-Verlauf.

## Aufbau

- `taktgenau.html`: das ganze Programm. Die Auswertungslogik steht zwischen den Markierungen `CORE-START` und `CORE-END` und kommt ohne Browser aus.
- Einstellungen lädt `loadSettings()`, dort werden auch Werte früherer Fassungen übernommen. `createRun()` legt alle Felder einer laufenden Übung an (`run`), `finishRound()` die der ausgewerteten Runde (`shown`).
- `tests/core.test.js`: liest diesen Block direkt aus der HTML-Datei. Ausführen mit `node --test tests/core.test.js`.
- `index.html`: leitet nur zu `taktgenau.html` weiter, damit die App unter der Hauptadresse von GitHub Pages startet.
- `LICENSE` (MIT, für das Programm) und `OFL.txt` (für die eingebettete Schrift Barlow Condensed).
- `measure()` enthält den gemeinsamen Ablauf von Kalibrierung per Mikrofon und Live-Vergleich. Der Aufnahmepuffer (90 s, rund 17 MB) wird erst mit Beginn einer Aufnahme belegt und danach freigegeben. Ausnahme: Nach einer Prüfrunde bleibt die Aufnahme bis zur nächsten im Speicher, weil Wellenbild und Anhören sie brauchen.
- Feste Werte stehen je an einer Stelle im Kern: Tempogrenzen (`MIN_BPM`, `MAX_BPM`), Sterngrenzen (`STARS`), Mindestzahl der Noten (`MIN_NOTES`), Rasterpunkte je Takt (`session.barSteps`). Den Vorsatz der Rekorde setzt `recordId()` im Browserteil.

## Fertig

- Notenwerte von Vierteln bis 32steln, auch Triole, Quintole, Sextole und Septole; 30 bis 240 BPM mit Tempobezeichnung, 4/4-Takt; 8 oder 16 Takte oder endlos
- Wechselnde Notenwerte: im Wechsel, Pyramide oder zufällig, mit Ankündigung „Gleich: …“ und Auswertung der Übergänge
- Swing-Achtel 1,5:1, 2:1 und 3:1, mit Hörhilfe im Einzähler und gespieltem Verhältnis in der Auswertung
- Metronom mit Einzähler und Unterteilung; Klick auf jedem Schlag, auf 2 und 4 oder mit Pausen, dazu die Auswertung des Tempos in der Stille
- Steigendes Tempo (Tempo-Leiter) um 2, 5 oder 10 BPM je geschaffter Stufe
- Training (Standard) und Punktejagd mit Punkten, Faktor ×1 bis ×4, Sternen, Rekorden und abschaltbaren Tönen
- Laufzeile für Rhythmus (eine Linie, Toleranz um den Klick) und Klavier (Notenzeile, Fingersatz, ab 700 px Breite Klaviatur), darunter Rat und Skala zur Lage
- Klaviermodus (nur MIDI): Fünftonlage, Tonleiter, Dreiklang, Hanon Nr. 1 in sechs Dur-Tonarten, rechte oder linke Hand, Profil pro Finger
- Eingabe per MIDI, Computertastatur, Maus (auch Touch) oder Mikrofon, Versatz je Eingabe und MIDI-Eingang; Start auch per Pad
- Kalibrierung per Mikrofon, Ersatz ohne Mikrofon, Prüfrunde mit Wellenbild, Live-Vergleich von MIDI und Audio
- Auswertung mit Fazit, Vorschlag, Vergleich mit den letzten Runden, Zeitachse, Genauigkeit, Lage und Streuung; Weiteres unter „Details“
- Verlauf auf eigener Seite, nach Übung und Tempo, als Datei zu sichern und zu laden
- Startseite mit ziehbarer Tempo-Skala, Noten auf knappem hellem Blatt und vier Feldern „Schwieriger machen“ (Tempo steigt, Klick setzt aus, Notenwert wechselt, Swing), angesehen bei 1280, 1000, 800 und 375 px
- Gestaltung „Metronom“, angesehen bei 1280, 760 und 360 px; Start, Stopp und „Nochmal“ bleiben auf dem Handy im Bild
- Online über GitHub Pages (31.12.2026), öffentliches Repository, MIT-Lizenz
- Korrekturen vom 01.01.2027 nach Prüfung des ganzen Programmcodes: Zwei offene Fenster überschreiben sich Verlauf, Versatz und Rekorde nicht mehr. Nach „Abbrechen“ während der Mikrofonfrage lässt sich sofort eine Runde starten. Ein genauer Anschlag nach einem ungenauen auf derselben Note wird beim Spielen als Treffer gefärbt.

## Offen

- [x] Live-Vergleich mit echtem Drum-Pad und Mikrofon (30.12.2026): MIDI und Audio liegen im Mittel 0,1 ms ± 0,8 auseinander, 26 verglichene von 30 Schlägen, Versatz 8 ms, Klick im Mikrofon 180,2 ms ± 0,3. Der Versatz stimmt für das Pad. Bisher ein Durchgang. Die gespielte Abweichung (−128 ms ± 66) gilt der stummen Mitte zwischen zwei Klicks und sagt nichts über das normale Spiel.
- [x] Farben der Faktoren ×2 bis ×4 auf die neue Gestaltung abgestimmt (01.01.2027): gedämpftes Blau, Pflaume, Beerenrot; der Grund der Laufzeile wird golden statt in der Stufenfarbe
- [ ] Wechselnde Notenwerte mit echtem Spiel prüfen: Passt das Urteil über den Übergang zum eigenen Eindruck, und reicht die Ankündigung „Gleich: …“, auch beim Zufall und wenn zugleich das Tempo steigt? Am Klavier mit echtem Keyboard. (bisher nur simulierte Anschläge)
- [ ] Swing mit echtem Spiel prüfen: Reicht die Hörhilfe im Einzähler, und passt das gemessene Verhältnis zum eigenen Eindruck? (bisher nur simulierte Anschläge)
- [ ] Neue Gestaltung am echten Keyboard ausprobieren, vor allem die Lesbarkeit der laufenden Noten bei hohem Tempo (bisher nur simulierte Anschläge; Prüfrunde und Mikrofonmessung in der neuen Gestaltung noch nicht durchgespielt)
- [ ] Laufzeile mit echtem Keyboard testen (bisher nur simuliertes MIDI)
- [ ] Mikrofonmessung am echten Keyboard prüfen: Wird das Anschlaggeräusch erkannt, und liefern zwei Messungen fast denselben Wert? (bisher nur künstliche Aufnahmen) Erster Versuch: läuft, Ergebnis einmal 10, einmal 15 ms. Vermutete Ursache: unterschiedlich erkannter Beginn des Tastengeräuschs.
- [x] Zu frühe Anschläge geklärt: Die Prüfrunde am Nektar Panorama T6 mit Focusrite Scarlett 2i2 zeigt 3,1 ms ± 0,7 Unterschied zwischen Programm und Aufnahme. Die Kalibrierung stimmt, das Spiel liegt rund 50 ms vor dem Klick (Streuung rund 40 ms).
- [x] Wertung nach Klick mit echtem Spiel am Drum-Pad geprüft (30.12.2026): passt so, Toleranz und Bonus bleiben. Runde davor am Drum-Pad noch mit alter Wertung: Achtel bei 100 BPM, im Mittel 15 ms vor dem Klick, Streuung 13 ms.
- [ ] Computertastatur, Maus und Mikrofon am echten Gerät testen (bisher nur simuliert), beim Mikrofon vor allem Empfindlichkeit und ob der Versatz nach einem Neustart gleich bleibt
- [ ] Tempo-Leiter, Klaviermodus und Klaviatur mit echtem Keyboard testen
- [ ] Klick mit Pausen mit echtem Spiel prüfen: Ist das Ergebnis bei der eigenen Streuung oft genug eindeutig? (bisher nur simuliert)
- [ ] Klaviermodus für beide Hände zusammen
- [ ] Training und Verlauf mit echtem Spiel über mehrere Tage prüfen (bisher nur simulierte Anschläge und erfundene Runden)
- [x] Start per Pad und neue Vorschläge am Drum-Pad geprüft (30.12.2026): passt
- [x] Befunde der UX-Analyse vom 30.12.2026 umgesetzt (Rückmeldung, Auswertung, Startseite, Handy, Verlauf mit wenigen Runden, Diagnose)
- [ ] Online-Fassung mit echtem MIDI-Gerät und Mikrofon testen (bisher nur geprüft, dass sie lädt und der lokalen Datei entspricht)
- [ ] Nach dem Aufräumen vom 01.01.2027 mit echtem Mikrofon prüfen: Kalibrierung, Prüfrunde, Live-Vergleich und das Abziehen des Mikrofons beim Spielen (bisher nur simuliert)
- [ ] Angeheftete Knöpfe am echten Handy prüfen, auch „Stopp“ beim Spielen (bisher nur in nachgestellter Handygröße). Bei nur 560 px Höhe verdeckt „Stopp“ in der Punktejagd die Beschriftungen unter Serie, Faktor und Punkten.
- [ ] Aussetzer der Zeitmessung klären (30.12.2026): Die Prüfrunde zeigte einmal 38,1 ms ± 0,7 Unterschied, nach dem Neuladen bei gleichem Versatz 5,5 ms ± 0,5. Vermutung: Der Browser hat die Tonverzögerung (rund 35 ms) nicht oder falsch gemeldet. Beim nächsten Mal die Messwerte zur Tonausgabe mit einer guten Runde vergleichen. Bis dahin bei großem Unterschied erst neu laden, nicht den Versatz ändern.
- [ ] Neue Startseite am echten Handy prüfen, vor allem das Ziehen an der Tempo-Skala (bisher nur mit der Maus), und ob der Tipp zum Start per Pad dort fehlt
- [ ] Beurteilen, ob Hinweise, Töne und Farbwechsel beim Spielen motivieren oder ablenken

## Bewusst nicht enthalten

- Prüfung, ob der angezeigte Fingersatz wirklich gespielt wird
