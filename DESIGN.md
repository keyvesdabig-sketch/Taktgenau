# Taktgenau: Gestaltung „Metronom“

Seit dem 01.01.2027 die Gestaltung von `taktgenau.html`, sie ersetzt „Notenblatt“.

Vorbild ist ein mechanisches Metronom aus Westdeutschland, ein Wittner Taktell Junior (Modell 825, hellbraun), und sein Karton. Grundlage sind der Entwurf „Taktell Design System“ und zwei Fotos des Geräts.

## Was vom Vorbild kommt

| Am Vorbild | In der App |
| :--- | :--- |
| Silberne Skalenplatte mit schwarzer Schrift | Grundfläche der ganzen Seite |
| Schwarzes Gehäuse | Kopfzeile |
| Hellbraune Gehäusekante | schmale Linie unter der Kopfzeile |
| Tannengrün des Kartons | Bedienung: gewählte Felder, Fokus, Jetzt-Linie |
| Ocker des Kartons | Start und der jeweils wichtigste Knopf |
| Skala mit Werten abwechselnd links und rechts | Tempoanzeige |
| Schmale Schrift der Tempobezeichnungen | Überschriften |
| Pendelstab mit Gewicht | Jetzt-Linie und Tempomarke |

Die App ist öffentlich. Name, Schriftzüge und Stimmgabel-Zeichen von Wittner kommen deshalb nicht vor, auch nicht nachgezeichnet. Das Logo bleibt „Taktgenau“.

## Farben

Ausgangspunkt sind Messungen in den Fotos. Weil Sonne und Zimmerlicht sie verfärben, sind die Werte von Hand ausgeglichen und für die Lesbarkeit angepasst. Die Namen sind die CSS-Variablen in `taktgenau.html`, neu gegenüber „Notenblatt“ sind `--frame`, `--edge` und `--accent`.

| Variable | Hex | Herkunft | Einsatz |
| :--- | :--- | :--- | :--- |
| `--page`, `--surface` | `#E6E3D9` | Skalenplatte, aufgehellt | Grundfläche |
| `--key` | `#FBFAF5` | Weiß des Kartons | weiße Klaviertasten, Schrift auf Tannengrün |
| `--chip` | `#D2CEC0` | Skalenplatte im Schatten | Auswahllisten, Fläche unter der Maus |
| `--ink` | `#1F2322` | Druckfarbe der Skala | Text, Noten, Skalenstriche |
| `--ink2` | `#4A504D` | Druckfarbe, heller | Nebentext |
| `--line` | `#C2BEB0` | Skalenplatte, dunkler | feine Trennlinien, nur Schmuck |
| `--line2` | `#74736A` | Skalenplatte, dunkler | Linien, die man erkennen muss |
| `--go` | `#24443A` | Tannengrün des Kartons | gewählte Felder, Fokus, Jetzt-Linie |
| `--accent` | `#CDB85F` | Ocker des Kartons | Start, „Nochmal“ |
| `--frame` | `#26282B` | schwarzes Gehäuse | Kopfzeile |
| `--edge` | `#D6A96C` | hellbraune Kante | Linie unter der Kopfzeile |
| `--in` | `#2A6650` | Tannengrün des Kartons, aufgehellt | Treffer |
| `--band` | `#E0D6AB` | Ocker des Kartons, stark aufgehellt | Toleranz um den Klick |
| `--out` | `#A0380F` | eigene Wahl, warmes Rostrot | daneben |
| `--l1` bis `--l4` | `#2A6650`, `#22609A`, `#74407F`, `#A3256A` | Tannengrün, dann gedämpftes Blau, Pflaume und Beerenrot | Faktor ×1 bis ×4 |

### Kontraste

Text braucht mindestens 4,5:1, Linien und Zeichen mindestens 3:1.

| Paar | Kontrast |
| :--- | ---: |
| `--ink` auf `--page` / `--chip` / `--accent` | 12,4 / 10,1 / 8,0 |
| `--ink2` auf `--page` / `--chip` | 6,4 / 5,2 |
| `--go` auf `--page`, `--key` auf `--go` | 8,3 / 10,2 |
| `--page` / `--accent` / `--edge` auf `--frame` | 11,5 / 7,5 / 6,9 |
| `--in` auf `--page` / `--band` | 5,2 / 4,6 |
| `--out` auf `--page` / `--band` | 5,3 / 4,7 |
| `--l2` bis `--l4` auf `--page` / `--band` | mindestens 5,1 / 4,5 |
| `--line2` auf `--page` / `--chip` | 3,7 / 3,0 |

Daraus folgen feste Regeln:

- **Ocker und Hellbraun nie allein auf der Platte.** Sie erreichen dort nur 1,5:1 und 1,7:1. Ockerfarbene Knöpfe haben dunkle Schrift und einen Rand in `--ink`. Auf der dunklen Kopfzeile sind beide frei verwendbar.
- **Fokus:** Rahmen in `--go` auf der Platte, in `--accent` auf der Kopfzeile, 3 px mit 2 px Abstand.
- **Treffer und daneben nie nur durch Farbe unterscheiden.** Grün und Rostrot sind gleich hell (1,02:1). Wie bisher zeigen auch Lage und Form den Unterschied: daneben steht an der gespielten Stelle, zusätzlich ist hohl.
- **Kein Bronze oder Gold für eine Stufe.** Es ist bei Rotgrünschwäche nicht von `--out` zu unterscheiden.
- **Text auf `--band`** nur in `--ink`. Die Farben ×2 bis ×4 stehen dort nur als Notenköpfe.

Die App bleibt immer hell, auch bei dunklem Systemdesign.

## Schrift

Zwei Familien statt fünf:

- **Überschriften, Tempobezeichnungen, Logo:** schmale Grotesk wie auf der Skala, `Barlow Condensed` in drei Schnitten (Medium, SemiBold, Bold). Die Tempobezeichnungen stehen wie am Vorbild in normaler Groß- und Kleinschreibung, nicht in Großbuchstaben.
- **Alles andere:** Bahnschrift mit den bisherigen Ersatzschriften, Zahlen mit gleicher Breite (`tabular-nums`).

Die App läuft offline und als einzelne Datei. Barlow Condensed ist deshalb als Teilmenge mit deutschen Zeichen eingebettet (zusammen rund 23 KB, als base64 rund 31 KB). Ihre gleich breiten Ziffern (Merkmal `tnum`) sind in der Teilmenge der Standard, damit laufende Werte nicht hin und her rücken, auch auf den Zeichenflächen. Fehlende Zeichen kommen aus dem schmalen Bahnschrift oder Arial Narrow. Im CSS heißt die Schriftfolge `--narrow`, auf den Zeichenflächen `NARROW`. Lizenz: SIL Open Font License, Text in `OFL.txt`.

## Aufbau

- **Eine Platte statt Karten.** Gegliedert wird mit feinen Linien. Rahmen wie am Metronom (dicker Strich an der Seite, dünner oben und unten) höchstens einmal je Ansicht.
- **Kopfzeile** dunkel mit hellbrauner Kante, so niedrig wie jetzt. Kein Rahmen um die ganze Seite, damit auf dem Handy keine Breite verloren geht.
- **Ecken** 2 px, keine Verläufe, kein nachgeahmtes Metall, keine Schlagschatten.
- **Start** bleibt unten im Bild, ebenso „Nochmal“ und auf dem Handy „Stopp“. Stopp ist ein Knopf mit Rand und nicht ocker, damit er nicht mit Start verwechselt wird.
- **Startseite:** links das Metronom (Skala, Tempo, Lautstärke, Unterteilung) im Rahmen der Skalenplatte, rechts die Übung: Notenwert, Noten, „Schwieriger machen“, Länge und Start. Beide Seiten sind gleich hoch, Start schließt mit dem Rahmen links ab. Auf dem Handy untereinander.
- **Noten der Startseite** auf einem hellen Blatt in `--key`, ohne Titel und Text und nur so hoch, wie die Noten es brauchen, sonst wirken sie verloren. Es ist die einzige abgehobene Fläche der Seite.
- **Umschalter Rhythmus/Klavier** in der Kopfzeile, gewählt in Ocker mit dunkler Schrift.
- **Kurze Auswahlen** stehen offen nebeneinander, der gewählte Wert in `--go` mit 4 px Unterstrich. Auswahllisten nur bei Tonfolge, Tonart und Hand, auf der Startseite ohne Fläche.
- **Felder unter „Schwieriger machen“:** Rand in `--line2`, aktiv ganz in `--go` mit Schrift in `--key`. Genau eines ist offen, am Rechner zeigt eine Spitze auf seine Auswahl. Der Stand steht immer als Text da, nie nur als Farbe.

### Tempo

BPM-Wert mit Tempobezeichnung wie bisher. Die Grenzen stehen nur im Code (`TEMPO_NAMES`). Reihenfolge und Lage der Namen auf der Skala des Vorbilds passen dazu, genaue Grenzen sind dort nicht aufgedruckt.

Die Skala von 30 bis 240 BPM ist das prägende Element der Startseite: Werte abwechselnd links und rechts, langsam oben, rechts die Tempobezeichnungen. Das Gewicht in `--go` zeigt das Tempo und lässt sich ziehen, es rastet auf den aufgedruckten Werten ein. Zwischenwerte gehen über Feld, − / + und „Tap“. Auf dem Handy liegt die Skala quer, mit jedem dritten Wert beschriftet. Der Stab schwingt nicht.

## Beim Spielen

- Die Laufzeile liegt auf der Platte, Noten in `--ink`, Treffer in der Stufenfarbe, daneben in `--out`.
- In der Punktejagd wird der Grund der Laufzeile mit jeder Stufe etwas goldener (`--accent`, 4 % je Stufe) und leuchtet beim Aufstieg kurz auf. Die Stufenfarbe tragen nur Noten, Trefferflächen, Faktor und Rekordbalken.
- Die Jetzt-Linie ist der Pendelstab: ein gerader Strich in `--go`. Sie steht still. Ein schwingendes Pendel würde von den Noten ablenken und einen zweiten Takt neben dem Klick zeigen.
- Bei steigendem Tempo steht links neben der Laufzeile eine senkrechte Säule mit dem Anteil der Treffer: Füllung in `--in`, Schwelle als Strich in `--ink` mit Zahl. Ab der Schwelle wechselt der Grund von `--chip` zu `--band`. Sie springt nie auf null zurück. Das aktuelle Tempo steht darüber als größte Zahl der Ansicht, in niedrigen Fenstern kleiner, damit „Stopp“ nicht weiter nach unten rutscht.
- Das Lineal für die Lage zum Klick sieht aus wie die Skala: Striche mit Zahlen, dahinter die Toleranz in `--band`.
- Grün heißt: innerhalb der eingestellten Toleranz. Es gibt keine feste Grenze wie ± 15 ms.
- Klaviertasten in `--key` und `--ink`.

## Auswertung und Verlauf

Die Diagramme verwenden dieselben Farben: `--in` für Treffer, `--out` für daneben, `--band` für die Toleranz, `--line2` für Achsen. Das kräftige Ocker und das Hellbraun kommen in Diagrammen nicht vor, nur das helle Ocker der Toleranz. Kühles Mintgrün und Grasgrün passen nicht zur warmen Platte (Rückmeldung zur Vorschau vom 01.01.2027).

## Offen

- Laufende Noten bei hohem Tempo am echten Gerät ansehen
