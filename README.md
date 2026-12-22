# Daymark Fitness

Deutsche Fitness-App: Trainingsplan mit Timer für Kettlebell (Gym) und Widerstandsband (Zuhause), dazu einfache Rezepte für Frühstück und Abendessen.

## Öffnen

`app/index.html` im Browser öffnen. Es gibt keinen Build-Schritt und keine Abhängigkeiten.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `app/daten.js` | Übungen, Trainings A bis D, Rezepte, Nährwerte |
| `app/szene.js` | Räume, Personen und Fortschrittsring: zeigt die vorab in 3D berechneten Bilder |
| `app/plan.js` | Ziele, Erfahrungsstufen und 4-Wochen-Plan mit Steigerung |
| `app/start.js` | Persönlicher Start: fünf Fragen, die den Plan einstellen |
| `app/fortschritt.js` | Gewichtskurven, Rekorde und Wochenstände aus den Trainings |
| `app/filme.js` | Lage und Aufbau jeder Bildfolge, automatisch erzeugt |
| `app/bilder/` | Räume (Gym und Zuhause, je vier Tageszeiten) und Bildfolgen aller Übungen und der Trinkpause für Mann und Frau; `-z1`, `-z2` sind Zwischenbilder für flüssige Bewegung |
| `app/gerichte.js` | Eigene Zeichnungen der Gerichte |
| `app/ton.js` | Signaltöne und Ansage, im Browser erzeugt |
| `app/musik.js` | Trainingsmusik: plant die Abschnitte auf den Schlag genau zum Timer |
| `app/musik/` | Vier eigene Stücke im 4/4-Takt: Hip-Hop (144), Pop (132), Electro (156), Metal (168 Schläge pro Minute), hart und schnell gespielt. Neue Fassungen bekommen neue Dateinamen, damit kein Browser alte Musik zum neuen Tempo spielt |
| `app/speicher.js` | Speichern auf dem Gerät und, als Claude-Artifact, im eigenen Konto |
| `app/app.js` | Ansichten, Timer, Einkaufsliste, Verlauf |
| `app/stil.css` | Gestaltung, hell und dunkel |

## Hinweise

- Nährwerte sind aus Durchschnittswerten berechnet und gerundet.
- Die Übungstexte sind eigene Zusammenfassungen. Vor einer Veröffentlichung sollte ein Trainer sie prüfen.
- Die 3D-Personen stammen aus Microsoft Rocketbox (MIT-Lizenz, siehe `app/LIZENZ-ROCKETBOX.txt`). Bewegungen, Geräte und Räume sind eigene Arbeit, berechnet mit Blender.
- Die Musik ist für diese App komponiert. Verwendete Instrumente und Lizenzen stehen in `app/LIZENZ-MUSIK.txt`. Damit sie geladen werden kann, muss die App über einen Webserver laufen; direkt als Datei geöffnet läuft alles außer der Musik.
