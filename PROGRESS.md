# Taktgenau: Projektstand

Stand: 01.01.2027

Trainingsprogramm für rhythmische Präzision per MIDI. Eine einzelne HTML-Datei ohne Abhängigkeiten, läuft in Chrome und Edge.

Online: https://keyvesdabig-sketch.github.io/Taktgenau/ (Quelltext: https://github.com/keyvesdabig-sketch/Taktgenau)

Geplantes steht in `ROADMAP.md`, Farben, Schrift und Regeln der Gestaltung in `DESIGN.md`.

## Aufbau

- `taktgenau.html`: das ganze Programm. Die Auswertungslogik steht zwischen den Markierungen `CORE-START` und `CORE-END` und kommt ohne Browser aus.
- Einstellungen lädt `loadSettings()`, dort werden auch Werte früherer Fassungen übernommen. `createRun()` legt alle Felder einer laufenden Übung an (`run`), `finishRound()` die der ausgewerteten Runde (`shown`).
- `tests/core.test.js`: liest diesen Block direkt aus der HTML-Datei. Ausführen mit `node --test tests/core.test.js`.
- `index.html`: leitet nur zu `taktgenau.html` weiter, damit die App unter der Hauptadresse von GitHub Pages startet.
- `LICENSE` (MIT, für das Programm) und `OFL.txt` (für die eingebettete Schrift Barlow Condensed).
- `measure()` enthält den gemeinsamen Ablauf von Kalibrierung per Mikrofon und Live-Vergleich. Der Aufnahmepuffer (90 s, rund 17 MB) wird erst mit Beginn einer Aufnahme belegt und danach freigegeben. Ausnahme: Nach einer Prüfrunde bleibt die Aufnahme bis zur nächsten im Speicher, weil Wellenbild und Anhören sie brauchen.
- Feste Werte stehen je an einer Stelle im Kern: Tempogrenzen (`MIN_BPM`, `MAX_BPM`), Sterngrenzen (`STARS`), Mindestzahl der Noten (`MIN_NOTES`), Rasterpunkte je Takt (`session.barSteps`). Den Vorsatz der Rekorde setzt `recordId()` im Browserteil.

## Fertig

- Gestaltung „Metronom“ (neu am 01.01.2027, nach dem Metronom des Nutzers, ersetzt „Notenblatt“): silberne Skalenplatte als Grundfläche, schwarze Kopfzeile mit hellbrauner Kante, gegliedert mit Linien statt Kästen. Tannengrün steht für Bedienung, Jetzt-Linie und (heller) Treffer, Ocker für den wichtigsten Knopf und (sehr hell) die Toleranz, Rostrot für daneben. In der Punktejagd färben sich Treffer je Faktor: Tannengrün, gedämpftes Blau, Pflaume, Beerenrot. Überschriften und große Zahlen in Barlow Condensed, alles andere in Bahnschrift. Das Lineal beim Spielen trägt Zahlen in ms. Alle Ansichten bei 1280, 760 und 360 px angesehen, mit simulierten Anschlägen und künstlichen Messwerten; Aufbau und Bedienung sind unverändert.
- Einheiten von Vierteln bis 32steln, auch Triole, Quintole, Sextole und Septole; 30 bis 240 BPM, 4/4-Takt
- Wechselnde Notenwerte (01.01.2027, für Rhythmus und Klavier): Auswahl „Notenwert“ mit „bleibt gleich“, „im Wechsel“ (zwei Werte, je 1, 2 oder 4 Takte), „Pyramide“ (Viertel, Achtel, Triole, Sechzehntel und zurück, 8 Takte) und „zufällig“ (Viertel bis Sechzehntel, je 1, 2 oder 4 Takte, jede Runde neu gemischt). Beim Spielen steht im letzten Takt vor dem Wechsel „Gleich: Triole“. Die Auswertung zeigt Lage, Streuung und Treffer je Notenwert, den ersten Schlag nach jedem Wechsel gegen den Rest des Takts und in den Details ein Profil je Notenwert. In Training und Punktejagd, mit allen Klickarten, der Unterteilung und steigendem Tempo. Am Klavier läuft die Tonfolge über den Wechsel hinweg weiter.
- Swing (01.01.2027, für Rhythmus und Klavier): Feld „Achtel“ mit gerade, 1,5:1, 2:1 und 3:1, sichtbar, wenn Achtel vorkommen, auch mit wechselnden Notenwerten und steigendem Tempo. Im Einzähler klingt die zweite Achtel leise mit, mit Unterteilung die ganze Runde. Die Vorschau zeigt das Swing-Zeichen. Die Auswertung nennt das gespielte Verhältnis, ein Urteil dazu und in den Details die Schwankung der zweiten Achtel.
- Tempobezeichnung (Largo bis Prestissimo) bei der Überschrift „Tempo“, folgt dem BPM-Wert
- Metronom mit Einzähler und zuschaltbarer Unterteilung; Klick auf jedem Schlag, auf 2 und 4 oder mit Pausen (3+1, 2+2 oder 1+1 Takte)
- Bei Klick mit Pausen zeigt die Auswertung, ob das Tempo in der Stille gehalten wurde, und hinterlegt die stillen Takte in der Zeitachse
- MIDI-Eingang wählbar, Versatz je Eingang gespeichert
- Eingabe wählbar: MIDI, Computertastatur, Maus (auch Touch) oder Mikrofon mit Empfindlichkeit und Test; Versatz je Eingabe. Der Klaviermodus braucht MIDI.
- Kalibrierung per Mikrofon: misst Klick und Tastengeräusch in derselben Aufnahme, ohne dass man im Takt spielen muss; wird vor dem ersten Start angeboten
- Ersatz ohne Mikrofon: zum Klick spielen, endet, sobald der Wert genau genug ist, mit Gegentest
- Prüfrunde: 4 Takte Viertel bei 60 BPM, vergleicht die Werte des Programms je Anschlag mit der Aufnahme, mit Wellenbild, Anhören und Messwerten zur Tonausgabe
- Live-Vergleich von MIDI und Audio (Einstellungen, Kalibrierung prüfen): zeigt je Schlag die Abweichung vom Klick laut MIDI und laut Aufnahme, dazu Unterschied, Verlauf und Mittelwerte; gedacht für ein Drum-Pad
- Ansichten: Startseite, Spielen, Auswertung, Verlauf, Einstellungen, dazu Kalibrierung, Prüfrunde und Live-Vergleich
- Startseite in einer Spalte: oben in der Mitte der Umschalter „Rhythmus | Klavier“, rechts daneben die Checkbox „Punktejagd“ (aus heißt Training). Darunter je Gruppe eine Zeile mit Feldern nebeneinander: Tempo (♩ = 80 mit −, + und Tap, Tempoänderung, Länge), Übung (bei Klavier Tonfolge, Tonart und Hand, dann der Notenwert), Klick (Klickart, Unterteilung, Lautstärke). Danach Titel, Beschreibung der Runde und Vorschau. Start klebt am unteren Rand. Oben rechts nur Symbole: Keyboard (grüner Punkt: bereit, der Name steht im Hinweis; ohne Verbindung verbindet der Klick, sonst öffnet er die Einstellungen), Verlauf, Einstellungen. Verbindungsfehler stehen als Text neben dem Umschalter.
- „Einstellungen“ auf eigener Seite (zwischenzeitlich „Gerät und Klang“): Eingabe (Gerät, Eingang, Kalibrierung) und Wertung (Toleranz, Töne in der Punktejagd). Prüfrunde und Live-Vergleich stehen eingeklappt unter „Kalibrierung prüfen“, daneben „Versatz von Hand ändern“.
- Zwei Modi: „Training“ (Standard, auch für bestehende Nutzer): laufende Noten, Lageskala und Genauigkeit, ohne Punkte, Faktor, Sterne, Rekorde und Belohnungstöne. Dazu das Spiel „Punktejagd“ (früher „Laufzeile“; Ziele fahren von rechts auf eine Jetzt-Linie zu; ersetzt die vierzeilige Taktansicht aus dem ersten Commit)
- Laufzeile mit Wertung je Anschlag, in der Punktejagd mit Punkten, Faktor ×1 bis ×4, Rekord, Farbwechsel und abschaltbaren Belohnungstönen; ohne Klavier laufen Noten auf einer Linie, dahinter blass die Toleranz um den Klick. Darunter stehen der Rat, ein Lineal für die Lage zum Klick und der Fortschritt der Runde je Takt.
- Runden mit 8 oder 16 Takten oder endlos
- Tempo-Leiter (auf der Startseite „Tempoänderung: steigend“, ab Werk aus): läuft bis Stopp, Tempo steigt nach geschafften Stufen um 2, 5 oder 10 BPM, Rekord ist das höchste geschaffte Tempo
- Klaviermodus mit vorgegebenen Tönen: Fünftonlage, Tonleiter, Dreiklang, Hanon Nr. 1, jeweils in C-, G-, D-, A-, E- und F-Dur, rechte oder linke Hand, mit Fingersatz und Profil pro Finger
- Vorschau auf der Startseite: erster Takt (Hanon: zwei Takte) mit Schlüssel, Vorzeichen und Fingersatz, Klaviatur mit den Tasten der Übung; ohne Klavier der Rhythmus auf einer Linie
- Einheiten als Noten statt als Zahlen
- Laufzeile im Klaviermodus als laufende Notenzeile mit Schlüssel, Vorzeichen, Balken und Fingersatz; rechts eine senkrechte Klaviatur, deren weiße Tasten auf Höhe der Linien und Zwischenräume liegen (unter 700 px Breite ausgeblendet). Die nächste Taste ist ganz in Ocker gefärbt.
- Auswertung mit Fazit, Vorschlag, Vergleich mit den letzten Runden, Zeitachse und drei Hauptwerten: Genauigkeit, Lage, Streuung. In der Punktejagd zusätzlich Sterne, Punkte, Trefferquote und beste Serie, bei steigendem Tempo die Trefferquote je Tempo. Alles Weitere (Trefferquote im Training, Gleichmäßigkeit, ausgelassene und zusätzliche Noten, Profile) steht im aufklappbaren Bereich „Details“, der sich merkt, ob er offen ist.
- Bis 760 px Breite bleiben Start und in der Auswertung „Nochmal“ mit dem Vorschlag unten im Bild stehen
- Verlauf auf eigener Seite: Genauigkeit, Lage und Streuung je Runde, Auswahl nach Übung und Tempo, Tabelle der letzten 20 Runden mit Modus (in den Bildern: Training gefüllt, Spiel hohl), Sichern und Laden als Datei. Bilder ab der zweiten Runde über die volle Breite; bis zur zehnten steht dort, wie viele Runden bis zum Vergleich mit dem Anfang fehlen
- Online über GitHub Pages (31.12.2026), öffentliches Repository, MIT-Lizenz
- Korrekturen vom 31.12.2026: Die Leertaste startet auch nach einem Mausklick auf „Punktejagd“ oder „Unterteilung“, statt die Auswahl wieder umzuschalten. „Stopp“ bleibt auf dem Handy beim Spielen im Bild, auch quer. „Tempo in den Pausen“ ragt in der Auswertung nicht mehr über sein Feld hinaus.
- Korrekturen vom 01.01.2027: Gewähltes Instrument und gewählter Notenwert bleiben unter der Maus lesbar. „Mikrofon getrennt“ bleibt beim Spielen stehen, statt mit dem nächsten Takt zu verschwinden.
- Aufgeräumt am 01.01.2027, ohne Änderung am Verhalten: doppelte Regeln und Werte zusammengelegt, der Verlauf öffnet bei vielen Runden deutlich schneller. Verglichen mit der Fassung davor in 13 Ansichten bei drei Breiten; die Messwege liefen mit künstlichem Signal.

## Entscheidungen

- Veröffentlicht wird direkt aus `main`: Jeder Push erscheint nach kurzer Zeit online. Es gibt nur eine Fassung der App, die frühere Kopie im Ordner `taktgenau-web` ist gelöscht.
- Einstellungen, Versatz und Verlauf liegen im Browser je Adresse. Die Online-Fassung fängt deshalb leer an; der Verlauf lässt sich als Datei übertragen, der Versatz wird neu gemessen oder von Hand eingetragen.
- Grenzen der Tempobezeichnungen: Larghetto ab 60, Adagio ab 66, Andante ab 76, Moderato ab 108, Allegro ab 120, Presto ab 168, Prestissimo ab 200 BPM, darunter Largo. Reihenfolge und Lage passen zur Skala des Wittner Taktell, genaue Grenzen sind dort nicht aufgedruckt. Das Wort steht bei der Überschrift, weil neben „BPM“ der Knopf „Tap“ in eine zweite Zeile rutschte.
- Wechselnde Notenwerte: Gemessen wird der Übergang, weil die Schwierigkeit laut Übungsanleitungen dort liegt (Der Schlag dehnt sich, wenn sich die Notenzahl ändert). Jeder Wechsel ist ein Messwert: Mittel des ersten Schlags minus Mittel des Takts danach. Ein Urteil gibt es ab 3 Wechseln je Richtung, ab 5 ms und nur klar über der Streuung. In der Pyramide und beim Zufall zählen alle Wechsel zu kürzeren und alle zu längeren Noten zusammen.
- An der Grenze zweier Notenwerte gilt für die erste Note die Toleranz des kürzeren Abstands, weil ein früher Anschlag sonst zur letzten Note davor gehören könnte.
- Wer insgesamt 90 % trifft, im ersten Schlag nach einem Wechsel aber unter 70 %, bekommt kein schnelleres Tempo vorgeschlagen.
- Steigendes Tempo bei wechselnden Notenwerten: Eine Stufe umfasst ganze Durchgänge, 4 Takte oder 8 (Pyramide und 4 Takte je Notenwert). Der letzte Takt zählt wie sonst nicht für die Stufe. Die Werte je Notenwert und Übergang gelten über alle Tempi zusammen.
- Zufall: Gemischt werden nur Viertel bis Sechzehntel, weil Quintolen bis 32stel deutlich schwerer sind; die gibt es im Wechsel zu zweit. Nie derselbe Wert zweimal hintereinander, und jede Runde hat gleich viele Noten, damit Rekorde vergleichbar bleiben. Passen nur zwei Werte in die Runde, ergänzen sie sich deshalb (Viertel und Sechzehntel oder Achtel und Triole).
- Rekorde und Verlauf haben für wechselnde Notenwerte das Merkmal `flow`; Einträge ohne dieses Merkmal gelten wie bisher.
- Swing: Das gespielte Verhältnis ergibt sich aus den eigenen Abständen (Schlag, zweite Achtel, nächster Schlag) und hängt deshalb nicht von der Lage zum Klick ab. Ein Urteil gibt es ab 8 Achtelpaaren, ab 10 ms Unterschied und nur klar über der Streuung. Beim Spielen kommt der Rat zur zweiten Achtel ab 30 ms.
- Die Lage zum Klick zählt im Swing nur die Schläge. Sonst hieße es „34 ms vor dem Klick“, obwohl nur die zweite Achtel zu früh kommt. Treffer, Genauigkeit und Streuung zählen weiter alle Noten.
- Die Toleranz richtet sich auch im Swing nach dem kürzeren Abstand, bei 3:1 und 200 BPM rund ± 19 statt ± 20 ms.
- Swing mit festem Ziel: Gemessene Jazz-Schlagzeuger swingen langsam stärker (bis fast 3,5:1) und sehr schnell fast gerade, die Triole ist nur ein Richtwert. Deshalb drei Stärken zur Wahl, ohne Kopplung an das Tempo.
- Rekorde und Verlauf haben für Swing das Merkmal `swing`; Einträge ohne dieses Merkmal gelten als gerade.
- Vorbild der Gestaltung ist das Taktell des Nutzers samt Karton. Name, Schriftzug und Zeichen von Wittner kommen in der App nicht vor, weil sie öffentlich ist.
- Farben der Faktoren: Die Stufenfarbe tragen nur Noten, Trefferflächen, Faktor und Rekordbalken. Der Grund der Laufzeile wird je Stufe etwas goldener, weil die ganze Zeile in der Stufenfarbe zu sehr störte. Gold oder Bronze kommt für ×4 nicht infrage: Bei Rotgrünschwäche ist es nicht vom Rostrot für daneben zu unterscheiden.
- Die App ist immer hell, auch bei dunklem Systemdesign. Dunkel ist nur die Kopfzeile.
- Barlow Condensed ist als kleine Teilmenge (deutsche Zeichen, drei Schnitte, zusammen rund 23 KB) in der Datei eingebettet, damit die App per Doppelklick und ohne Internet läuft und die Überschriften auf jedem System gleich aussehen. Gleich breite Ziffern sind darin der Standard. Lizenz: SIL Open Font License, der Hinweis steht bei der Schrift, der volle Text in `OFL.txt`. Old Standard ist mit „Notenblatt“ entfallen. Texte stehen in Bahnschrift, auf anderen Systemen in einer Ersatzschrift.
- Lage zum Klick beim Spielen: Skala mit Zeiger und ein Satz mit Rat („Im Schnitt deutlich vor dem Klick: spiel später“), in beiden Modi und bei Klavier. Sie nimmt den Median der letzten 5 bis 8 Anschläge, damit eine Korrektur schnell sichtbar wird; die Wertung nutzt weiter 16. Grenzen wie in der Auswertung (10 und 30 ms), keine Millisekunden. In stillen Takten schweigt sie, sonst verriete sie das Tempo. Die gestrichelte Linie und die Hinweise „du treibst“ und „du schleppst“ sind entfallen, weil sie zu früh mit zu schnell vermischten.
- Tempoänderung und Schrittweite sind eine Auswahl, Klickart und Pausenlänge ebenfalls. Die gespeicherten Werte sind dieselben wie vorher.
- Rhythmuszeile: Treffer färben den Notenkopf, ein Punkt darunter zeigt die gespielte Stelle. Daneben gegangene Anschläge stehen in Rostrot an der gespielten Stelle, zusätzliche sind hohl.
- Messung und Belohnung sind getrennt: Gemessen wird immer, Punkte gibt es nur in der Punktejagd. Im Training zeigt die Laufzeile nur getroffen oder daneben, ohne Worte: „Zu früh“ für den letzten Schlag widersprach sonst dem Rat, der die letzten Schläge zusammenfasst. Treffer zählen überall gleich, nach Abstand zum Klick.
- „Treffer in Folge“ ist entfallen (30.12.2026): Die Punktejagd zeigt die Serie schon und dazu die Noten. Alte Runden behalten den Namen im Verlauf, wer den Modus eingestellt hatte, landet in der Punktejagd.
- Genauigkeit = Median des Abstands zum Klick ohne Vorzeichen. Sie hängt nicht von der Toleranz ab und ist deshalb das Maß für den Fortschritt.
- Verlauf: gespeichert werden Runden aus allen Modi mit festem Tempo, wenn sie zu Ende gespielt sind, endlose ab 4 Takten, jeweils nur, wenn mindestens die Hälfte der Noten gespielt wurde. Steigendes Tempo zählt nicht, weil es kein einzelnes Tempo hat. Vergleichbar sind gleicher Notenwert, gleiche Übung, gleiche Klickart und Tempo auf 10 BPM gerundet. Verglichen wird mit dem Median der letzten 5 Runden; unter 10 % oder 2 ms Unterschied heißt es „etwa so genau“.
- Der Verlauf liegt getrennt von den Einstellungen im Browser („taktgenau-verlauf“). Beim Laden einer Datei kommt nur dazu, was fehlt; ungültige Einträge fallen weg.
- Abweichungen in ms, negativ heißt zu früh.
- Jeder Anschlag gehört zum nächsten Rasterpunkt. Fast gleichzeitige Töne zählen als ein Anschlag.
- Gewertet wird vom ersten bis zum letzten Anschlag, Pausen am Rand zählen nicht. Ausnahme: Eine zu Ende gespielte Runde wird ganz gewertet.
- Die Toleranz ist auf ein Viertel des Notenabstands begrenzt.
- Vorschlag nach der Runde, erst ab 16 Noten: ab 90 % Treffern 5 BPM schneller. Darunter nennt er die Hauptursache: ausgelassene Noten oder falsche Töne (mehr als die Hälfte der Fehler) → 5 BPM langsamer; Lage → gleiches Tempo, früher oder später spielen; sonst Streuung → ab 70 % Treffern mit Unterteilung (eigener Knopf), wenn sie noch aus ist, sonst 5 BPM langsamer.
- Start per Pad: vier gleichmäßige Anschläge (je Abstand höchstens 15 % vom Mittel) auf demselben Pad oder derselben Taste, nur auf Startseite und Auswertung und nur mit MIDI. Davor müssen 1,5 s Pause liegen, damit Weiterspielen nach dem Rundenende nichts auslöst. Das Tempo der Schläge ändert die Einstellung nicht.
- Wertung nach Klick (seit 30.12.2026, ersetzt die getrennte Wertung nach Gleichmäßigkeit): Spielen nach dem Klick ist der Kern. Treffer, Serie, Sterne, Rekorde und Tempo-Leiter hängen am Abstand zum Klick. Die eigene Lage (Median der letzten 16 Anschläge, höchstens 35 % des Notenabstands; die ersten Anschläge, ein Takt oder höchstens 8, an ihrem gemeinsamen Median) bringt nur Bonus. Anlass: Wer sich zum Klick hin korrigierte, bekam dafür Fehler. Lage zum Klick in Worten: bis 10 ms „auf dem Klick“, bis 30 ms „etwas“, darüber „deutlich“.
- Punkte: Perfekt 100 (innere Hälfte der Toleranz zum Klick), Gut 50, dazu 25 Bonus, wenn der Anschlag höchstens die halbe Toleranz von der eigenen Lage entfernt ist, alles mal Faktor (×2 ab 8, ×3 ab 16, ×4 ab 32 Treffern in Folge). Neben dem Klick, aber gleichmäßig: kein Treffer, 25 Punkte ohne Faktor, und die Serie bleibt stehen, statt abzubrechen.
- Rekord je Einheit, Tempo, Toleranz und Rundenlänge, nur für vollständige Runden. Rekorde der Wertung nach Klick haben den Vorsatz „k|“. Die älteren (ohne Vorsatz und „g|“) bleiben gespeichert, werden aber nicht mehr angezeigt.
- Sterne ab 70, 85 und 95 % Treffern.
- Belohnungstöne nur bei höherem Faktor und Rekord, weich und auf den nächsten Schlag gelegt, damit sie das Metronom nicht stören.
- Während des Spielens sind keine Einstellungen und keine Millisekunden zu sehen (außer beim Kalibrieren).
- Mikrofonmessung: 8 Klicks, 10 Anschläge, 4 Klicks als Gegenprobe. Versatz = Klickverzögerung + (MIDI-Zeit − Zeit des Geräuschs); die Latenz des Mikrofons hebt sich dabei auf, die persönliche Neigung spielt keine Rolle. Weicht die Gegenprobe um mehr als 5 ms ab, gilt die Messung nicht. Die Aufnahme bleibt im Arbeitsspeicher. Das Ergebnis zeigt Klick- und Tastenwert einzeln mit Streuung.
- Prüfrunde: In jedem zweiten Takt schweigt der Klick, nur diese Anschläge werden verglichen. 4 Takte genügen: 8 Vergleiche, nötig sind 6, und die Messung schwankt am echten Gerät nur um ± 0,5 bis 0,7 ms. Das Ergebnis nennt nur Messfehler und Schwankung, nichts zum Spiel. Bis 5 ms Unterschied gilt die Messung als genau, sonst rät das Programm, erst neu zu laden und zu wiederholen, und bietet einen Versatz an. Das Mikrofon ist dabei an; ob Windows die Tonausgabe ohne Mikrofon anders verzögert, zeigt sie nicht.
- Live-Vergleich: Schläge im Sekundentakt, der Klick klingt nur auf jedem zweiten. Verglichen werden die Schläge dazwischen, weil sich auf dem Klick beide Geräusche überdecken; die Mitte errechnet sich aus den Klicks. Dauer höchstens 85 s, ab 6 Schlägen gibt es ein Urteil mit denselben Grenzen wie in der Prüfrunde. Der Versatz ändert sich nur per Knopf.
- Bluetooth-Kopfhörer: Messung ohne Mikrofon, weil Windows mit aktivem Mikrofon oft den Klangmodus und damit die Verzögerung ändert.
- Das Aufnahmemodul ist als data-URL eingebettet, weil Browser blob-URLs bei file:// ablehnen.
- Kalibrierung ohne Mikrofon: 4 Anschläge zum Einschwingen, dann Mittelwert ohne Ausreißer, bis der Standardfehler höchstens 2,5 ms beträgt (mindestens 10 Werte, Schluss nach 40 Anschlägen). Gegentest mit 8 Schlägen, bestätigt bis 10 ms Abweichung. Gerätelatenz und persönliche Neigung, vor oder nach dem Klick zu spielen, lassen sich per MIDI nicht trennen.
- Tempo-Leiter: Stufen zu 4 Takten. Die ersten 3 zählen, im 4. wird das nächste Tempo angekündigt. Ab 90 % geht es weiter, sonst bleibt das Tempo. Zusätzliche Anschläge zählen dagegen.
- Klaviermodus: Die Oktavlage ist frei. Ein falscher Ton ist kein Treffer, seine Zeit zählt aber für die Rhythmuswerte, nicht für das Fingerprofil. Nur in der Laufzeile. Hanon geht hier über eine Oktave, im Original über zwei.
- Alle Noten sind selbst gezeichnetes SVG, ohne Bibliothek und Notenschrift. Triolen stehen als Achtel, Quintolen bis Septolen als Sechzehntel.
- Rückmeldung in der Notenzeile über die Notenköpfe: Treffer in der Stufenfarbe; daneben gegangene Anschläge in Rostrot an der wirklich gespielten Stelle und Tonhöhe, die Vorgabe wird blass; ausgelassen blass; zusätzlich in Rostrot und hohl.
- Anschläge aus anderen Oktaven erscheinen auf der gezeigten Klaviatur in der Oktave der Übung.
- Das Fingerprofil setzt voraus, dass der angezeigte Fingersatz gespielt wird. MIDI überträgt keine Finger.
- Startseite nach Wunsch des Nutzers (30.12.2026): Das Instrument ist die wichtigste Auswahl und steht als Umschalter oben in der Mitte, alles in einer Spalte, die Vorschau unter den Einstellungen, das Menü ohne Text. Die Toleranz wird selten geändert und steht deshalb in den Einstellungen, die Lautstärke des Klicks dafür auf der Startseite. „Drums“ bleibt als Name für den geplanten Modus frei.
- Instrument, Tempoänderung, Länge und Modus sind getrennte Fragen. Die Länge entfällt bei steigendem Tempo, der Modus gilt für beide Instrumente. Alte gespeicherte Werte werden beim ersten Laden übernommen. Übung, Tonart und Hand bleiben gemerkt, wenn „Rhythmus“ gewählt ist.
- Kalibrierung und Prüfrunde führen dorthin zurück, wo sie gestartet wurden: zu den Einstellungen oder, beim Angebot vor dem ersten Start, auf die Startseite.
- Mikrofon als Eingabe: Die Schläge werden direkt in der Audiozeit erkannt. Klick und Schlag laufen über dasselbe Mikrofon, deshalb ist die Verzögerung des Klicks in der Aufnahme schon der ganze Versatz. Das Mikrofon bleibt offen, solange es gewählt ist, weil sich seine Latenz beim Öffnen ändern kann. Zwischen zwei Schlägen müssen 40 ms liegen.
- Treffen im Einzähler vier Schläge auf 5 ms gleichmäßig ein, hört das Mikrofon den Klick. Das Programm rät dann zu Kopfhörern.
- Verpasste Noten und das Rundenende warten den Versatz ab, weil Schläge vom Mikrofon später eintreffen.
- Bei Tastatur als Eingabe zählt auch die Leertaste als Anschlag. Esc stoppt immer.
- Rekorde gelten für alle Eingaben gemeinsam, aber je Klickart einzeln. Die früheren gelten für „jeder Schlag“.
- Klick mit Pausen: Schlagpunkte und Noten laufen in der Stille weiter (so gewünscht), nur der Ton fehlt. Der Einzähler ist immer ganz zu hören. Bei „2 und 4“ ist die Unterteilung gesperrt, weil sie die fehlenden Schläge verriete.
- Tempo in den Pausen: gemeinsame Steigung der Abweichungen über alle Pausen, jede Pause mit eigenem Ausgangswert. Die Lage zum Klick geht deshalb nicht ein. „Schneller“ oder „langsamer“ ab 1 % und nur, wenn es klar über der Streuung liegt, „gehalten“, wenn höchstens 3 % möglich sind, sonst „nicht eindeutig“.
- Bei steigendem Tempo mit 3+1 fällt die Pause in den vierten Takt, der für die Stufe nicht zählt.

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
- [ ] Beurteilen, ob Hinweise, Töne und Farbwechsel beim Spielen motivieren oder ablenken

## Bewusst nicht enthalten

- Prüfung, ob der angezeigte Fingersatz wirklich gespielt wird
