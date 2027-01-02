# Taktgenau: Entscheidungen

Warum etwas so ist, wie es ist. Nur den Abschnitt lesen, den eine Änderung betrifft. Der Stand steht in `PROGRESS.md`.

## Wertung und Auswertung

- Messung und Belohnung sind getrennt: Gemessen wird immer, Punkte gibt es nur in der Punktejagd. Im Training zeigt die Laufzeile nur getroffen oder daneben, ohne Worte: „Zu früh“ für den letzten Schlag widersprach sonst dem Rat, der die letzten Schläge zusammenfasst. Treffer zählen überall gleich, nach Abstand zum Klick.
- Genauigkeit = Median des Abstands zum Klick ohne Vorzeichen. Sie hängt nicht von der Toleranz ab und ist deshalb das Maß für den Fortschritt.
- Abweichungen in ms, negativ heißt zu früh.
- Jeder Anschlag gehört zum nächsten Rasterpunkt. Fast gleichzeitige Töne zählen als ein Anschlag.
- Gewertet wird vom ersten bis zum letzten Anschlag, Pausen am Rand zählen nicht. Ausnahme: Eine zu Ende gespielte Runde wird ganz gewertet.
- Die Toleranz ist auf ein Viertel des Notenabstands begrenzt.
- Vorschlag nach der Runde, erst ab 16 Noten: ab 90 % Treffern 5 BPM schneller. Darunter nennt er die Hauptursache: ausgelassene Noten oder falsche Töne (mehr als die Hälfte der Fehler) → 5 BPM langsamer; Lage → gleiches Tempo, früher oder später spielen; sonst Streuung → ab 70 % Treffern mit Unterteilung (eigener Knopf), wenn sie noch aus ist, sonst 5 BPM langsamer. Der Text nennt die Streuung nicht beim Namen, sondern was man hört: manche oder viele Noten zu früh oder zu spät (02.01.2027, der frühere Satz mit „Streuung“ und „Lage“ war unverständlich).
- Wertung nach Klick (seit 30.12.2026, ersetzt die getrennte Wertung nach Gleichmäßigkeit): Spielen nach dem Klick ist der Kern. Treffer, Serie, Sterne, Rekorde und Tempo-Leiter hängen am Abstand zum Klick. Die eigene Lage (Median der letzten 16 Anschläge, höchstens 35 % des Notenabstands; die ersten Anschläge, ein Takt oder höchstens 8, an ihrem gemeinsamen Median) bringt nur Bonus. Anlass: Wer sich zum Klick hin korrigierte, bekam dafür Fehler. Lage zum Klick in Worten: bis 10 ms „auf dem Klick“, bis 30 ms „etwas“, darüber „deutlich“.
- Punkte: Perfekt 100 (innere Hälfte der Toleranz zum Klick), Gut 50, dazu 25 Bonus, wenn der Anschlag höchstens die halbe Toleranz von der eigenen Lage entfernt ist, alles mal Faktor (×2 ab 8, ×3 ab 16, ×4 ab 32 Treffern in Folge). Neben dem Klick, aber gleichmäßig: kein Treffer, 25 Punkte ohne Faktor, und die Serie bleibt stehen, statt abzubrechen.
- Rekord je Einheit, Tempo, Toleranz und Rundenlänge, nur für vollständige Runden. Rekorde der Wertung nach Klick haben den Vorsatz „k|“. Die älteren (ohne Vorsatz und „g|“) bleiben gespeichert, werden aber nicht mehr angezeigt.
- Sterne ab 70, 85 und 95 % Treffern.
- Tempo-Leiter: Es zählen laufend die letzten 3 Takte (bei langen Notenwechseln 7). Liegt der Anteil der Treffer am Ende eines Takts bei mindestens 80 %, wird das nächste Tempo angekündigt und gilt einen Takt später. Danach bleibt es mindestens 4 Takte, damit nur Takte im neuen Tempo entscheiden. Zusätzliche Anschläge zählen dagegen. Anlass (02.01.2027, echtes Spiel): Vorher entschieden feste Stufen von 4 Takten, und der fast volle Balken sprang auf null. Gute Takte über die Grenze einer Stufe hinweg waren verloren. Simuliert mit 12 ms zu früh ± 14 ms: 3,3 statt 2,4 Stufen in 32 Takten, bei sehr genauem Spiel fast unverändert. Die Säule wächst nur am Anfang von null, weil dort noch Takte fehlen.
- Schwelle 80 % statt 90 % (02.01.2027): Bei ± 20 ms Toleranz und ± 15 ms Streuung gelänge eine Stufe mit 90 % selbst mittig auf dem Klick nur bei etwa jedem sechsten Versuch, mit 80 % bei gut der Hälfte. Rekorde der Leiter tragen `leiter80x`, frühere Regeln (`leiter`, `leiter80`) sind nicht vergleichbar.
- Rat nach der Tempo-Leiter: Ohne geschaffte Stufe richtet er sich nach der Hauptursache. Wer nur zu früh oder zu spät liegt, bleibt beim Tempo. Mit geschaffter Stufe nennt er die Lage, sobald sie im Schnitt mehr als 10 ms vom Klick abweicht.
- Rekorde gelten für alle Eingaben gemeinsam, aber je Klickart einzeln. Die früheren gelten für „jeder Schlag“.
- Tempo in den Pausen: gemeinsame Steigung der Abweichungen über alle Pausen, jede Pause mit eigenem Ausgangswert. Die Lage zum Klick geht deshalb nicht ein. „Schneller“ oder „langsamer“ ab 1 % und nur, wenn es klar über der Streuung liegt, „gehalten“, wenn höchstens 3 % möglich sind, sonst „nicht eindeutig“.
- Bei steigendem Tempo mit 3+1 fällt die Pause in den vierten Takt, der für die Stufe nicht zählt.
- Erst ungenau, dann genau auf derselben Note: Die Note ist getroffen und auch beim Spielen so gefärbt. Der erste Anschlag zählt als zusätzlich und bricht die Serie ab.

## Wechselnde Notenwerte und Swing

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

## Messung, Kalibrierung und Eingabe

- Mikrofonmessung: 8 Klicks, 10 Anschläge, 4 Klicks als Gegenprobe. Versatz = Klickverzögerung + (MIDI-Zeit − Zeit des Geräuschs); die Latenz des Mikrofons hebt sich dabei auf, die persönliche Neigung spielt keine Rolle. Weicht die Gegenprobe um mehr als 5 ms ab, gilt die Messung nicht. Die Aufnahme bleibt im Arbeitsspeicher. Das Ergebnis zeigt Klick- und Tastenwert einzeln mit Streuung.
- Prüfrunde: In jedem zweiten Takt schweigt der Klick, nur diese Anschläge werden verglichen. 4 Takte genügen: 8 Vergleiche, nötig sind 6, und die Messung schwankt am echten Gerät nur um ± 0,5 bis 0,7 ms. Das Ergebnis nennt nur Messfehler und Schwankung, nichts zum Spiel. Bis 5 ms Unterschied gilt die Messung als genau, sonst rät das Programm, erst neu zu laden und zu wiederholen, und bietet einen Versatz an. Das Mikrofon ist dabei an; ob Windows die Tonausgabe ohne Mikrofon anders verzögert, zeigt sie nicht.
- Neustart der Tonausgabe (02.01.2027): `prepareAudio()` hält den `AudioContext` vor jeder Runde und Messung an und setzt ihn fort. Der Ton kam zeitweise rund 23 ms später, als der Browser meldete, ohne gemeldete Tonaussetzer; ein Neustart behob es sofort. Ablesen lässt sich der Fehler nicht, nur das Mikrofon deckt ihn auf. Der Neustart kostet keine merkliche Zeit. Ausnahme ist das Mikrofon als Eingabe, dessen Verzögerung gleich bleiben soll.
- Live-Vergleich: Der Klick klingt alle zwei Sekunden. Verglichen werden nur Schläge in der Pause dazwischen, weil sich auf dem Klick beide Geräusche überdecken. Früher sollte man auch auf den Klick schlagen, das war unklar und störte die Messung. Seit dem 02.01.2027 zeigen zwei Felder, wann man hört und wann man schlägt; der genaue Zeitpunkt ist egal, deshalb nennt das Ergebnis nur den Unterschied zwischen MIDI und Audio und nicht die Lage. „Schlagen“ leuchtet kürzer, als Schläge zählen, damit auch ein Schlag am Rand gilt. Ende nach 12 verglichenen Schlägen, spätestens nach 85 s; ab 6 Schlägen gibt es ein Urteil mit denselben Grenzen wie in der Prüfrunde. Der Versatz ändert sich nur per Knopf. Die Verzögerung des Klicks wird laufend nachgemessen. Stimmen die letzten acht Klicks nicht überein, gilt der letzte sichere Wert weiter, früher brach der Vergleich dann mitten im Spiel ab.
- Bluetooth-Kopfhörer: Messung ohne Mikrofon, weil Windows mit aktivem Mikrofon oft den Klangmodus und damit die Verzögerung ändert.
- Das Aufnahmemodul ist als data-URL eingebettet, weil Browser blob-URLs bei file:// ablehnen.
- Kalibrierung ohne Mikrofon: 4 Anschläge zum Einschwingen, dann Mittelwert ohne Ausreißer, bis der Standardfehler höchstens 2,5 ms beträgt (mindestens 10 Werte, Schluss nach 40 Anschlägen). Gegentest mit 8 Schlägen, bestätigt bis 10 ms Abweichung. Gerätelatenz und persönliche Neigung, vor oder nach dem Klick zu spielen, lassen sich per MIDI nicht trennen.
- Mikrofon als Eingabe: Die Schläge werden direkt in der Audiozeit erkannt. Klick und Schlag laufen über dasselbe Mikrofon, deshalb ist die Verzögerung des Klicks in der Aufnahme schon der ganze Versatz. Das Mikrofon bleibt offen, solange es gewählt ist, weil sich seine Latenz beim Öffnen ändern kann. Zwischen zwei Schlägen müssen 40 ms liegen.
- Treffen im Einzähler vier Schläge auf 5 ms gleichmäßig ein, hört das Mikrofon den Klick. Das Programm rät dann zu Kopfhörern.
- Verpasste Noten und das Rundenende warten den Versatz ab, weil Schläge vom Mikrofon später eintreffen.
- Bei Tastatur als Eingabe zählt auch die Leertaste als Anschlag. Esc stoppt immer.
- Start per Pad: vier gleichmäßige Anschläge (je Abstand höchstens 15 % vom Mittel) auf demselben Pad oder derselben Taste, nur auf Startseite und Auswertung und nur mit MIDI. Davor müssen 1,5 s Pause liegen, damit Weiterspielen nach dem Rundenende nichts auslöst. Das Tempo der Schläge ändert die Einstellung nicht.

## Verlauf und gespeicherte Daten

- Einstellungen, Versatz und Verlauf liegen im Browser je Adresse. Die Online-Fassung fängt deshalb leer an; der Verlauf lässt sich als Datei übertragen, der Versatz wird neu gemessen oder von Hand eingetragen.
- Verlauf: gespeichert werden Runden aus allen Modi mit festem Tempo, wenn sie zu Ende gespielt sind, endlose ab 4 Takten, jeweils nur, wenn mindestens die Hälfte der Noten gespielt wurde. Steigendes Tempo zählt nicht, weil es kein einzelnes Tempo hat. Vergleichbar sind gleicher Notenwert, gleiche Übung, gleiche Klickart und Tempo auf 10 BPM gerundet. Verglichen wird mit dem Median der letzten 5 Runden; unter 10 % oder 2 ms Unterschied heißt es „etwa so genau“.
- Der Verlauf liegt getrennt von den Einstellungen im Browser („taktgenau-verlauf“). Beim Laden einer Datei kommt nur dazu, was fehlt; ungültige Einträge fallen weg.
- „Treffer in Folge“ ist entfallen (30.12.2026): Die Punktejagd zeigt die Serie schon und dazu die Noten. Alte Runden behalten den Namen im Verlauf, wer den Modus eingestellt hatte, landet in der Punktejagd.
- Zwei offene Fenster: Vor jedem Speichern kommt dazu, was das andere gespeichert hat (Runden, Versätze, höhere Rekorde). Alle übrigen Einstellungen gelten je Fenster, das zuletzt gespeicherte bleibt.

## Klavier und Noten

- Klaviermodus: Die Oktavlage ist frei. Ein falscher Ton ist kein Treffer, seine Zeit zählt aber für die Rhythmuswerte, nicht für das Fingerprofil. Nur in der Laufzeile. Hanon geht hier über eine Oktave, im Original über zwei.
- Alle Noten sind selbst gezeichnetes SVG, ohne Bibliothek und Notenschrift. Triolen stehen als Achtel, Quintolen bis Septolen als Sechzehntel.
- Rückmeldung in der Notenzeile über die Notenköpfe: Treffer in der Stufenfarbe; daneben gegangene Anschläge in Rostrot an der wirklich gespielten Stelle und Tonhöhe, die Vorgabe wird blass; ausgelassen blass; zusätzlich in Rostrot und hohl.
- Anschläge aus anderen Oktaven erscheinen auf der gezeigten Klaviatur in der Oktave der Übung.
- Das Fingerprofil setzt voraus, dass der angezeigte Fingersatz gespielt wird. MIDI überträgt keine Finger.

## Gestaltung und Bedienung

- Veröffentlicht wird direkt aus `main`: Jeder Push erscheint nach kurzer Zeit online. Es gibt nur eine Fassung der App, die frühere Kopie im Ordner `taktgenau-web` ist gelöscht.
- Grenzen der Tempobezeichnungen: Larghetto ab 60, Adagio ab 66, Andante ab 76, Moderato ab 108, Allegro ab 120, Presto ab 168, Prestissimo ab 200 BPM, darunter Largo. Reihenfolge und Lage passen zur Skala des Wittner Taktell, genaue Grenzen sind dort nicht aufgedruckt. Das Wort steht an der Skala, auf dem Handy darunter.
- Vorbild der Gestaltung ist das Taktell des Nutzers samt Karton. Name, Schriftzug und Zeichen von Wittner kommen in der App nicht vor, weil sie öffentlich ist.
- Farben der Faktoren: Die Stufenfarbe tragen nur Noten, Trefferflächen, Faktor und Rekordbalken. Der Grund der Laufzeile wird je Stufe etwas goldener, weil die ganze Zeile in der Stufenfarbe zu sehr störte. Gold oder Bronze kommt für ×4 nicht infrage: Bei Rotgrünschwäche ist es nicht vom Rostrot für daneben zu unterscheiden.
- Die App ist immer hell, auch bei dunklem Systemdesign. Dunkel ist nur die Kopfzeile.
- Barlow Condensed ist als kleine Teilmenge (deutsche Zeichen, drei Schnitte, zusammen rund 23 KB) in der Datei eingebettet, damit die App per Doppelklick und ohne Internet läuft und die Überschriften auf jedem System gleich aussehen. Gleich breite Ziffern sind darin der Standard. Lizenz: SIL Open Font License, der Hinweis steht bei der Schrift, der volle Text in `OFL.txt`. Old Standard ist mit „Notenblatt“ entfallen. Texte stehen in Bahnschrift, auf anderen Systemen in einer Ersatzschrift.
- Lage zum Klick beim Spielen: Skala mit Zeiger und ein Satz mit Rat („Im Schnitt deutlich vor dem Klick: spiel später“), in beiden Modi und bei Klavier. Sie nimmt den Median der letzten 5 bis 8 Anschläge, damit eine Korrektur schnell sichtbar wird; die Wertung nutzt weiter 16. Grenzen wie in der Auswertung (10 und 30 ms), keine Millisekunden. In stillen Takten schweigt sie, sonst verriete sie das Tempo. Die gestrichelte Linie und die Hinweise „du treibst“ und „du schleppst“ sind entfallen, weil sie zu früh mit zu schnell vermischten.
- Tempoänderung und Schrittweite sind eine Auswahl, Klickart und Pausenlänge ebenfalls, seit 01.01.2027 offen nebeneinander statt als Liste. Die gespeicherten Werte sind dieselben wie vorher.
- Rhythmuszeile: Treffer färben den Notenkopf, ein Punkt darunter zeigt die gespielte Stelle. Daneben gegangene Anschläge stehen in Rostrot an der gespielten Stelle, zusätzliche sind hohl.
- Belohnungstöne nur bei höherem Faktor und Rekord, weich und auf den nächsten Schlag gelegt, damit sie das Metronom nicht stören.
- Während des Spielens sind keine Einstellungen und keine Millisekunden zu sehen (außer beim Kalibrieren).
- Startseite neu geordnet (01.01.2027), ersetzt die Fassung vom 30.12.2026 mit einer Spalte und Vorschau unter den Einstellungen. Ausgewählt aus mehreren Entwürfen: Links steht das Metronom, rechts die Übung. In vergleichbaren Apps (Metronome: Rhythm Practice, Time Trainer, Melodics, Time Guru) sind steigendes Tempo, Stille im Klick und Wechsel der Notenwerte eigene Übungswerkzeuge. Bei uns standen sie als Listen mit „bleibt gleich“ zwischen den Grundeinstellungen. Jetzt liegen sie mit Swing unter „Schwieriger machen“, zeigen ihren Stand und darunter immer die Auswahl eines Feldes, zuerst „Tempo steigt“. So bleibt die Höhe gleich und die Möglichkeiten sind sichtbar.
- Die Vorschau zeigt nur die Noten („weniger ist mehr“). Der Ablauf mit Dauer (`describeTask()`) steht als Hinweis am Startknopf, der Tipp zum Start per Pad nur noch bei der Auswertung.
- Der Stab der Skala schwingt nicht, auch nicht kurz nach dem Einstellen (Wunsch des Nutzers). Das Tempo steht bewusst zweimal da, im Gewicht und als Zahlenfeld.
- Geblieben vom 30.12.2026: Das Instrument ist die wichtigste Auswahl und steht als Umschalter oben in der Mitte, jetzt in der Kopfzeile, weil das eine Zeile spart. Das Menü ist ohne Text. Die Toleranz wird selten geändert und steht deshalb in den Einstellungen, die Lautstärke des Klicks dafür auf der Startseite. „Drums“ bleibt als Name für den geplanten Modus frei.
- Instrument, Tempoänderung, Länge und Modus sind getrennte Fragen. Die Länge entfällt bei steigendem Tempo, der Modus gilt für beide Instrumente. Alte gespeicherte Werte werden beim ersten Laden übernommen. Übung, Tonart und Hand bleiben gemerkt, wenn „Rhythmus“ gewählt ist.
- Kalibrierung und Prüfrunde führen dorthin zurück, wo sie gestartet wurden: zu den Einstellungen oder, beim Angebot vor dem ersten Start, auf die Startseite.
- Klick mit Pausen: Schlagpunkte und Noten laufen in der Stille weiter (so gewünscht), nur der Ton fehlt. Der Einzähler ist immer ganz zu hören. Bei „2 und 4“ ist die Unterteilung gesperrt, weil sie die fehlenden Schläge verriete.
