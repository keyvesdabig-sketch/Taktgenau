# Taktgenau

Ein Rhythmustrainer für den Browser. Du spielst zum Klick, und Taktgenau misst auf Millisekunden, wie genau du triffst: ob du zu früh oder zu spät bist, wie stark du schwankst und ob du mit der Zeit besser wirst.

**[Taktgenau öffnen](https://keyvesdabig-sketch.github.io/Taktgenau/)** (Chrome oder Edge)

## Was es kann

- **Rhythmus üben:** Viertel bis 32stel, auch Triolen, Quintolen, Sextolen und Septolen, bei 30 bis 240 BPM im 4/4-Takt
- **Notenwerte wechseln:** zwei Werte im Wechsel, zum Beispiel je 1 Takt Achtel und Triolen, als Pyramide von Vierteln bis Sechzehnteln und zurück oder in zufälliger Folge, auch am Klavier und mit steigendem Tempo. Die Auswertung zeigt, ob der erste Schlag nach dem Wechsel sitzt.
- **Swing:** Achtel gerade oder im Verhältnis 1,5:1, 2:1 oder 3:1. Der Einzähler lässt den Swing hören, die Auswertung zeigt dein eigenes Verhältnis.
- **Klavier üben:** Fünftonlage, Tonleiter, Dreiklang und Hanon Nr. 1 in sechs Dur-Tonarten, mit laufenden Noten, Klaviatur und Fingersatz
- **Klick nach Wahl:** auf jedem Schlag, nur auf 2 und 4 oder mit stillen Takten, in denen du das Tempo selbst halten musst
- **Steigendes Tempo:** Es wird schneller, sobald in den letzten 3 Takten 80 % der Noten sitzen. Eine Säule neben den Noten zeigt, wie nah du dran bist.
- **Auswertung:** Genauigkeit, Lage zum Klick und Streuung, dazu ein Vorschlag für die nächste Runde
- **Verlauf:** Fortschritt je Übung und Tempo, als Datei zu sichern und zu laden
- **Punktejagd:** dieselben Übungen als Spiel mit Punkten, Serien und Rekorden

## Loslegen

1. Seite öffnen und unter „Einstellungen“ die Eingabe wählen:

   | Eingabe | Geeignet für |
   | --- | --- |
   | MIDI | Keyboard, E-Drum, Pads. Für die Klavierübungen nötig. |
   | Mikrofon | Übungspad, Trommel, Tischplatte. Kopfhörer aufsetzen, sonst zählt der Klick als Schlag. |
   | Computertastatur, Maus | Ausprobieren ohne Instrument, auch per Touchscreen |

2. Vor dem ersten Start die angebotene Kalibrierung machen. Sie gleicht die Verzögerung von Gerät und Tonausgabe aus, ohne sie sind die Werte verschoben.
3. Tempo, Notenwert und Länge einstellen und starten. Esc stoppt.

## Offline nutzen

Das ganze Programm steckt in einer Datei: [`taktgenau.html`](taktgenau.html) herunterladen und per Doppelklick öffnen. Eine Installation oder Internetverbindung ist nicht nötig.

## Daten

Einstellungen und Verlauf bleiben in deinem Browser. Aufnahmen vom Mikrofon liegen nur im Arbeitsspeicher, die App überträgt nichts.

## Entwicklung

Kein Build, keine Abhängigkeiten. Die Tests der Auswertungslogik brauchen nur Node.js:

```bash
node --test tests/core.test.js
```

Der Stand steht in [PROGRESS.md](PROGRESS.md), Begründungen in [DECISIONS.md](DECISIONS.md), Geplantes in [ROADMAP.md](ROADMAP.md).

## Lizenz

Programm: [MIT](LICENSE). Eingebettete Schrift Barlow Condensed: [SIL Open Font License 1.1](OFL.txt).
