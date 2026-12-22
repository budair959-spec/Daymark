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
| `app/bilder/` | Räume (Gym und Zuhause, je vier Tageszeiten) und Bildfolgen aller Übungen für Mann und Frau; `-z1`, `-z2` sind Zwischenbilder für flüssige Bewegung |
| `app/gerichte.js` | Eigene Zeichnungen der Gerichte |
| `app/ton.js` | Signaltöne und Ansage, im Browser erzeugt |
| `app/speicher.js` | Speichern auf dem Gerät und, als Claude-Artifact, im eigenen Konto |
| `app/app.js` | Ansichten, Timer, Einkaufsliste, Verlauf |
| `app/stil.css` | Gestaltung, hell und dunkel |

## Hinweise

- Nährwerte sind aus Durchschnittswerten berechnet und gerundet.
- Die Übungstexte sind eigene Zusammenfassungen. Vor einer Veröffentlichung sollte ein Trainer sie prüfen.
- Die 3D-Personen stammen aus Microsoft Rocketbox (MIT-Lizenz, siehe `app/LIZENZ-ROCKETBOX.txt`). Bewegungen, Geräte und Räume sind eigene Arbeit, berechnet mit Blender.
