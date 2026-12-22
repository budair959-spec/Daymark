// Übungen, Trainings und Rezepte.
'use strict';

// seite: Übung wird je Seite gemacht, partner: gleiche Bewegung am anderen Ort
const UEBUNGEN = {
  'goblet-kniebeuge': { name: 'Goblet-Kniebeuge', ort: 'gym', art: 'Beine', muskeln: 'Oberschenkel, Gesäß, Rumpf', wdh: '8–12', start: 12, partner: 'band-kniebeuge',
    schritte: ['Halte die Kettlebell mit beiden Händen dicht vor der Brust.', 'Stell die Füße etwa schulterbreit und spann den Bauch an.', 'Setz dich tief nach unten, die Fersen bleiben am Boden.', 'Drück dich über die ganzen Füße wieder hoch.'],
    fehler: 'Die Kettlebell wandert vom Körper weg. Halte sie nah an der Brust.', quelle: ['NASM', 'https://www.nasm.org/resource-center/exercise-library/goblet-squat'] },
  'kreuzheben': { name: 'Kettlebell-Kreuzheben', ort: 'gym', art: 'Hüfte', muskeln: 'Gesäß, hintere Oberschenkel, Rücken', wdh: '8–12', start: 16, partner: 'gesaessbruecke',
    schritte: ['Stell die Kettlebell mittig zwischen deine Füße.', 'Schieb die Hüfte nach hinten, der Rücken bleibt gerade.', 'Fass den Griff und spann Bauch und Rücken an.', 'Steh auf, bis du ganz gerade stehst. Dann langsam zurück.'],
    fehler: 'Der Rücken wird rund. Schieb die Hüfte nach hinten statt nach unten.', quelle: ['Get Fit Now', 'https://getfitnow.com/how-to-start-kettlebell-training'] },
  'bodenpresse': { name: 'Bodenpresse', ort: 'gym', art: 'Drücken', muskeln: 'Brust, Schultern, Trizeps', wdh: '8–10', start: 8, seite: 1, partner: 'band-brustdruecken',
    schritte: ['Leg dich auf den Rücken und stell die Füße auf.', 'Halte die Kettlebell neben der Brust, das Handgelenk ist gerade.', 'Drück sie senkrecht nach oben.', 'Senk sie langsam ab, bis der Oberarm den Boden berührt.'],
    fehler: 'Das Handgelenk knickt ab. Halte Hand und Unterarm in einer Linie.', quelle: ['Get Fit Now', 'https://getfitnow.com/how-to-start-kettlebell-training'] },
  'rudern': { name: 'Einarmiges Rudern', ort: 'gym', art: 'Ziehen', muskeln: 'Rücken, Bizeps', wdh: '8–12', start: 12, seite: 1, partner: 'band-sitzrudern',
    schritte: ['Stütz ein Knie und eine Hand auf die Bank.', 'Lass die Kettlebell mit geradem Rücken hängen.', 'Zieh sie zur Hüfte, der Ellbogen bleibt nah am Körper.', 'Lass sie langsam wieder sinken.'],
    fehler: 'Der Oberkörper dreht sich mit. Zieh zur Hosentasche, nicht zur Achsel.', quelle: ['Fleximuscles', 'https://www.fleximuscles.co.za/blogs/news/kettlebell-exercises-for-beginners'] },
  'koffer-trage': { name: 'Koffer-Trage', ort: 'gym', art: 'Rumpf', muskeln: 'Seitlicher Rumpf, Griffkraft', wdh: '20–30 Sek.', start: 16, seite: 1, partner: 'bird-dog',
    schritte: ['Halte die Kettlebell mit einer Hand neben dem Körper.', 'Zieh die Schultern nach hinten und mach dich groß.', 'Geh langsam mit kurzen Schritten.', 'Wechsle nach der Hälfte die Seite.'],
    fehler: 'Du lehnst dich zur Seite. Bleib so gerade, als würdest du nichts tragen.', quelle: ['Get Fit Now', 'https://getfitnow.com/how-to-start-kettlebell-training'] },
  'ausfallschritt': { name: 'Ausfallschritt nach hinten', ort: 'gym', art: 'Beine', muskeln: 'Oberschenkel, Gesäß', wdh: '6–8', start: 8, seite: 1, partner: 'kickback',
    schritte: ['Halte die Kettlebell mit beiden Händen vor der Brust.', 'Mach einen großen Schritt nach hinten.', 'Senk das hintere Knie Richtung Boden.', 'Drück dich mit dem vorderen Bein zurück in den Stand.'],
    fehler: 'Der Schritt ist zu kurz. Das vordere Knie bleibt über dem Fuß.', quelle: ['Sportsfable', 'https://www.sportsfable.com/kettlebell-workout/'] },
  'schwung': { name: 'Kettlebell-Schwung', ort: 'gym', art: 'Hüfte', muskeln: 'Gesäß, hintere Oberschenkel, Kondition', wdh: '10', start: 12, partner: 'good-morning',
    schritte: ['Führ die Kettlebell zwischen den Beinen nach hinten.', 'Streck die Hüfte kräftig nach vorn.', 'Lass die Kettlebell bis etwa Brusthöhe fliegen.', 'Lass sie zurückschwingen und schieb die Hüfte wieder nach hinten.'],
    fehler: 'Die Arme heben das Gewicht. Die Kraft kommt aus der Hüfte.', hinweis: 'Mach den Schwung erst, wenn das Kreuzheben sicher sitzt. Lass ihn dir am besten einmal im Gym zeigen und halte den Platz hinter und vor dir frei.', quelle: ['Harvard Health', 'https://www.health.harvard.edu/exercise-and-fitness/3-kettlebell-moves'] },
  'halbkniend-druecken': { name: 'Drücken im Halbkniestand', ort: 'gym', art: 'Drücken', muskeln: 'Schultern, Trizeps, Rumpf', wdh: '5–8', start: 8, seite: 1, partner: 'band-schulterdruecken',
    schritte: ['Knie dich auf ein Knie, der andere Fuß steht vorn.', 'Halte die Kettlebell an der Schulter, sie liegt am Unterarm.', 'Spann Bauch und Gesäß an und drück sie nach oben.', 'Führ sie langsam zurück zur Schulter.'],
    fehler: 'Du lehnst dich nach hinten. Spann das Gesäß an und nimm weniger Gewicht.', quelle: ['Sportsfable', 'https://www.sportsfable.com/kettlebell-workout/'] },
  'dead-bug': { name: 'Dead Bug', ort: 'gym', art: 'Rumpf', muskeln: 'Tiefe Bauchmuskeln', wdh: '8 je Seite', partner: 'bicycle-crunch',
    schritte: ['Leg dich auf den Rücken, Arme nach oben, Knie über der Hüfte.', 'Drück den unteren Rücken leicht in den Boden.', 'Streck einen Arm und das andere Bein langsam aus.', 'Komm zurück und wechsle die Seite.'],
    fehler: 'Der untere Rücken hebt ab. Streck das Bein dann weniger weit aus.', quelle: ['FitnessInstructor.ai', 'https://fitnessinstructor.ai/programs/kettlebell-workout-plan'] },

  'band-kniebeuge': { name: 'Kniebeuge mit Band', ort: 'home', art: 'Beine', muskeln: 'Oberschenkel, Gesäß', wdh: '15–20', band: 'Loop-Band über den Knien', start: 1, partner: 'goblet-kniebeuge',
    schritte: ['Zieh das Loop-Band knapp über beide Knie.', 'Stell die Füße schulterbreit.', 'Geh tief und drück die Knie dabei leicht nach außen.', 'Steh wieder auf, die Fersen bleiben am Boden.'],
    fehler: 'Die Knie fallen nach innen. Halte immer Spannung auf dem Band.', quelle: ['Fitbook', 'https://www.fitbook.de/fitness/uebungen-widerstandsband-beine-und-po'] },
  'gesaessbruecke': { name: 'Gesäßbrücke mit Band', ort: 'home', art: 'Hüfte', muskeln: 'Gesäß, hintere Oberschenkel', wdh: '15–20', band: 'Loop-Band über den Knien', start: 1, partner: 'kreuzheben',
    schritte: ['Leg dich auf den Rücken und stell die Füße hüftbreit auf.', 'Heb das Becken, bis Schultern, Hüfte und Knie eine Linie bilden.', 'Drück die Knie leicht nach außen und halte kurz.', 'Senk das Becken langsam ab.'],
    fehler: 'Der Rücken geht ins Hohlkreuz. Die Kraft kommt aus dem Gesäß.', quelle: ['Liftosaur', 'https://www.liftosaur.com/exercises/band-glute-bridge'] },
  'band-brustdruecken': { name: 'Brustdrücken mit Band', ort: 'home', art: 'Drücken', muskeln: 'Brust, Schultern, Trizeps', wdh: '10–12', band: 'Langes Band mit Türanker', start: 1, partner: 'bodenpresse',
    schritte: ['Befestige das Band hinter dir auf Brusthöhe an einem Türanker.', 'Stell dich in Schrittstellung, die Hände sind neben der Brust.', 'Drück beide Hände nach vorn, bis die Arme fast gestreckt sind.', 'Komm langsam zurück.'],
    fehler: 'Das Band zieht dich nach hinten. Geh einen Schritt näher an die Tür.', hinweis: 'Schließ die Tür ganz und zieh vor dem ersten Satz kräftig am Anker. Das Band darf nicht an einer harten Kante reiben.', quelle: ['theSkimm', 'https://www.theskimm.com/fitness/exercises/resistance-band-exercises-beginners'] },
  'band-sitzrudern': { name: 'Sitzrudern mit Band', ort: 'home', art: 'Ziehen', muskeln: 'Rücken, Bizeps', wdh: '10–12', band: 'Langes Band', start: 1, partner: 'rudern',
    schritte: ['Setz dich mit langen Beinen hin und leg das Band um beide Füße.', 'Mach den Rücken gerade.', 'Zieh die Ellbogen am Körper vorbei nach hinten.', 'Lass das Band langsam wieder nach vorn.'],
    fehler: 'Du ziehst mit Schwung aus dem Rücken. Der Oberkörper bleibt ruhig.', hinweis: 'Leg das Band fest um die Mitte der Füße, damit es nicht abrutscht.', quelle: ['theSkimm', 'https://www.theskimm.com/fitness/exercises/resistance-band-exercises-beginners'] },
  'bird-dog': { name: 'Bird Dog mit Band', ort: 'home', art: 'Rumpf', muskeln: 'Rumpf, Rücken, Gesäß', wdh: '10 je Seite', band: 'Langes Band', start: 0, seite: 1, partner: 'koffer-trage',
    schritte: ['Geh in den Vierfüßlerstand.', 'Ein Bandende liegt um den Fuß, das andere in der Hand gegenüber.', 'Streck diesen Arm und dieses Bein gleichzeitig aus.', 'Zieh Ellbogen und Knie langsam zurück.'],
    fehler: 'Die Hüfte kippt zur Seite. Streck dich nur so weit, wie du ruhig bleibst.', quelle: ['theSkimm', 'https://www.theskimm.com/fitness/exercises/resistance-band-exercises-beginners'] },
  'kickback': { name: 'Kickback im Stehen', ort: 'home', art: 'Beine', muskeln: 'Gesäß, hintere Oberschenkel', wdh: '12–15', band: 'Loop-Band über den Knöcheln', start: 0, seite: 1, partner: 'ausfallschritt',
    schritte: ['Zieh das Loop-Band über beide Knöchel.', 'Halte dich an der Wand oder am Türrahmen fest.', 'Führ ein Bein gestreckt nach hinten.', 'Komm langsam zurück, das Band bleibt gespannt.'],
    fehler: 'Der Oberkörper schwingt mit. Mach die Bewegung kleiner.', quelle: ['Fitbook', 'https://www.fitbook.de/fitness/uebungen-widerstandsband-beine-und-po'] },
  'good-morning': { name: 'Good Morning mit Band', ort: 'home', art: 'Hüfte', muskeln: 'Hintere Oberschenkel, Gesäß, Rücken', wdh: '12–15', band: 'Langes Band', start: 0, partner: 'schwung',
    schritte: ['Stell dich auf das Band und leg es über die Schultern.', 'Beug die Knie leicht.', 'Schieb die Hüfte nach hinten und neig den geraden Oberkörper.', 'Streck die Hüfte, bis du wieder stehst.'],
    fehler: 'Der Rücken wird rund. Geh nur so tief, wie er gerade bleibt.', hinweis: 'Das Band liegt auf den Schultern, nicht am Hals.', quelle: ['free-exercise-db', 'https://github.com/yuhonas/free-exercise-db'] },
  'band-schulterdruecken': { name: 'Schulterdrücken mit Band', ort: 'home', art: 'Drücken', muskeln: 'Schultern, Trizeps', wdh: '8–10', band: 'Langes Band', start: 0, partner: 'halbkniend-druecken',
    schritte: ['Stell dich auf das Band, die Hände sind auf Schulterhöhe.', 'Spann Bauch und Gesäß an.', 'Drück die Hände nach oben, die Arme bleiben minimal gebeugt.', 'Senk sie langsam zur Schulter.'],
    fehler: 'Du gehst ins Hohlkreuz. Nimm ein leichteres Band.', quelle: ['theSkimm', 'https://www.theskimm.com/fitness/exercises/resistance-band-exercises-beginners'] },
  'band-rudern': { name: 'Vorgebeugtes Rudern mit Band', ort: 'home', art: 'Ziehen', muskeln: 'Oberer Rücken, Bizeps', wdh: '10–12', band: 'Langes Band', start: 1, partner: 'rudern',
    schritte: ['Stell dich auf das Band und fass beide Enden.', 'Neig dich mit geradem Rücken nach vorn.', 'Zieh die Hände zu den Rippen.', 'Drück die Schulterblätter kurz zusammen und lass langsam nach.'],
    fehler: 'Du richtest dich beim Ziehen auf. Der Oberkörper bleibt geneigt.', quelle: ['theSkimm', 'https://www.theskimm.com/fitness/exercises/resistance-band-exercises-beginners'] },
  'bicycle-crunch': { name: 'Bicycle Crunch mit Band', ort: 'home', art: 'Rumpf', muskeln: 'Gerade und seitliche Bauchmuskeln', wdh: '30 Sek.', band: 'Loop-Band um die Füße', start: 0, partner: 'dead-bug',
    schritte: ['Leg dich auf den Rücken und zieh das Loop-Band um beide Füße.', 'Heb Schultern und Beine leicht an.', 'Zieh ein Knie heran, das andere Bein streckt sich.', 'Dreh dich mit dem Ellbogen zum Knie und wechsle.'],
    fehler: 'Du ziehst am Kopf. Die Hände liegen nur leicht an.', quelle: ['theSkimm', 'https://www.theskimm.com/fitness/exercises/resistance-band-exercises-beginners'] },

  'marschieren': { name: 'Marschieren', art: 'Aufwärmen', text: 'Zieh die Knie abwechselnd hoch.' },
  'hueftbeuge': { name: 'Hüftbeuge', art: 'Aufwärmen', text: 'Hände an die Hüfte, Po weit nach hinten.' },
  'armkreisen': { name: 'Arme hoch und runter', art: 'Aufwärmen', text: 'Lange Arme, ruhig und groß bewegen.' }
};

const TRAININGS = {
  A: { gym: ['goblet-kniebeuge', 'kreuzheben', 'bodenpresse', 'rudern', 'koffer-trage'], home: ['band-kniebeuge', 'gesaessbruecke', 'band-brustdruecken', 'band-sitzrudern', 'bird-dog'] },
  B: { gym: ['ausfallschritt', 'schwung', 'halbkniend-druecken', 'rudern', 'dead-bug'], home: ['kickback', 'good-morning', 'band-schulterdruecken', 'band-rudern', 'bicycle-crunch'] }
};
const AUFWAERMEN = ['marschieren', 'hueftbeuge', 'armkreisen'];
const KILO = [4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40];
const BAENDER = ['Leicht', 'Mittel', 'Schwer', 'Sehr schwer'];

// Durchschnittswerte: kcal und g Eiweiß pro 100 g
const LEBENSMITTEL = {
  skyr: ['Skyr natur', 65, 10.8], quark: ['Magerquark', 70, 12.2], huettenkaese: ['Hüttenkäse', 90, 12], hafer: ['Zarte Haferflocken', 370, 13.3],
  beeren: ['Beeren (TK)', 45, 1], walnuss: ['Walnüsse', 690, 15], honig: ['Honig', 310, 0], ei: ['Eier', 140, 12, 55], brot: ['Vollkornbrot', 215, 7.5],
  tomate: ['Tomate', 19, 1], oel: ['Rapsöl', 885, 0], milch: ['Milch 1,5 %', 47, 3.4], banane: ['Banane', 93, 1.1, 120], gurke: ['Salatgurke', 13, 0.6],
  kartoffeln: ['Kartoffeln', 74, 2], kraeuter: ['Kräuter (TK)', 45, 3], leinoel: ['Leinöl', 885, 0], linsen: ['Rote Linsen (trocken)', 341, 25], kichererbsen: ['Kichererbsen (Dose)', 122, 8],
  paprika: ['Paprika', 35, 1.1], haehnchen: ['Hähnchenbrustfilet', 109, 23.3], moehren: ['Möhren', 36, 0.9], lachs: ['Lachsfilet', 195, 20], erbsen: ['Erbsen (TK)', 80, 5.6],
  butter: ['Butter', 740, 0.7], tofu: ['Tofu natur', 138, 15.4], reis: ['Reis (trocken)', 350, 7.5], gemuese: ['Pfannengemüse (TK, ungewürzt)', 35, 2], soja: ['Sojasoße', 60, 8],
  thunfisch: ['Thunfisch im eigenen Saft', 104, 23]
};

// zutaten: [Lebensmittel, Gramm für 1 Portion]
const REZEPTE = [
  { id: 'skyr-bowl', name: 'Skyr-Bowl mit Beeren', mahl: 'f', min: 5, veg: 1, allergene: 'Milch, Hafer (Gluten), Walnüsse', extra: 'Zimt',
    zutaten: [['skyr', 250], ['hafer', 30], ['beeren', 100], ['walnuss', 10], ['honig', 7]],
    schritte: ['Beeren kurz antauen lassen.', 'Skyr glatt rühren und in eine Schüssel geben.', 'Haferflocken, Beeren und gehackte Walnüsse darauf verteilen.', 'Mit Honig und etwas Zimt abschließen.'],
    bild: ['bowl', '#fffaf2', 'oats', 'berries', 'nuts'] },
  { id: 'ruehrei', name: 'Rührei mit Hüttenkäse', mahl: 'f', min: 10, veg: 1, allergene: 'Ei, Milch, Gluten', extra: 'Schnittlauch, Salz, Pfeffer',
    zutaten: [['ei', 110], ['huettenkaese', 100], ['brot', 50], ['tomate', 100], ['oel', 5]],
    schritte: ['Eier mit etwas Salz verquirlen.', 'Öl in der Pfanne erhitzen und die Eier bei mittlerer Hitze langsam stocken lassen.', 'Pfanne vom Herd nehmen und den Hüttenkäse unterheben.', 'Mit Brot, Tomate und Schnittlauch servieren.'],
    bild: ['plate', '#ffffff', 'bread', 'egg', 'tomato', 'herbs'] },
  { id: 'overnight-skyr', name: 'Overnight Skyr im Glas', mahl: 'f', min: 5, warten: 'plus eine Nacht im Kühlschrank', veg: 1, togo: 1, allergene: 'Milch, Hafer (Gluten)', extra: '',
    zutaten: [['skyr', 250], ['hafer', 40], ['beeren', 100], ['milch', 50]],
    schritte: ['Skyr, Haferflocken und Milch in einem Schraubglas verrühren.', 'Beeren darauf geben und das Glas schließen.', 'Über Nacht in den Kühlschrank stellen.', 'Morgens umrühren und mitnehmen.'],
    bild: ['bowl', '#e9d3e6', 'oats', 'berries'] },
  { id: 'bananenquark', name: 'Bananenquark mit Zimt', mahl: 'f', min: 3, veg: 1, togo: 1, allergene: 'Milch', extra: 'Zimt',
    zutaten: [['quark', 250], ['banane', 120], ['milch', 40]],
    schritte: ['Quark mit der Milch cremig rühren.', 'Banane in Scheiben schneiden.', 'Die Hälfte unterheben, den Rest darauf legen.', 'Mit Zimt bestreuen.'],
    bild: ['bowl', '#fffaf2', 'banana', 'cinnamon'] },
  { id: 'pancakes', name: 'Quark-Hafer-Pancakes', mahl: 'f', min: 15, veg: 1, allergene: 'Milch, Ei, Hafer (Gluten)', extra: '1 Prise Salz',
    zutaten: [['quark', 150], ['ei', 55], ['hafer', 50], ['milch', 30], ['beeren', 80], ['oel', 5]],
    schritte: ['Quark, Ei, Haferflocken, Milch und Salz glatt pürieren.', 'Teig fünf Minuten quellen lassen.', 'Kleine Pancakes in wenig Öl bei mittlerer Hitze von beiden Seiten backen.', 'Mit den Beeren servieren.'],
    bild: ['plate', '#ffffff', 'pancakes', 'berries'] },
  { id: 'huettenkaese-brot', name: 'Hüttenkäse-Brot mit Gurke', mahl: 'f', min: 5, veg: 1, togo: 1, allergene: 'Milch, Gluten', extra: 'Schnittlauch, Salz, Pfeffer',
    zutaten: [['brot', 100], ['huettenkaese', 150], ['gurke', 100]],
    schritte: ['Gurke in dünne Scheiben schneiden.', 'Hüttenkäse mit Salz, Pfeffer und Schnittlauch verrühren.', 'Auf das Brot streichen.', 'Mit den Gurkenscheiben belegen.'],
    bild: ['plate', '#ffffff', 'bread2', 'cucumber', 'herbs'] },

  { id: 'kraeuterquark', name: 'Pellkartoffeln mit Kräuterquark', mahl: 'a', min: 25, veg: 1, allergene: 'Milch', extra: 'Salz, Pfeffer, etwas Zitronensaft',
    zutaten: [['kartoffeln', 350], ['quark', 200], ['kraeuter', 15], ['milch', 30], ['leinoel', 5]],
    schritte: ['Kartoffeln waschen und in Salzwasser etwa 20 Minuten weich kochen.', 'Quark mit Milch, Kräutern, Zitronensaft, Salz und Pfeffer verrühren.', 'Kartoffeln abgießen und pellen.', 'Mit dem Quark anrichten und das Leinöl darüber geben.'],
    bild: ['plate', '#ffffff', 'potatoes', 'dip', 'herbs'] },
  { id: 'linsensalat', name: 'Linsensalat mit Kichererbsen', mahl: 'a', min: 20, veg: 1, togo: 1, allergene: 'keine der Hauptallergene, Dosen prüfen', extra: 'Essig, Salz, Pfeffer',
    zutaten: [['linsen', 60], ['kichererbsen', 100], ['paprika', 100], ['gurke', 100], ['oel', 10]],
    schritte: ['Linsen in Wasser etwa 8 Minuten bissfest kochen und abgießen.', 'Kichererbsen abspülen, Paprika und Gurke würfeln.', 'Aus Öl, Essig, Salz und Pfeffer ein Dressing rühren.', 'Alles mischen. Schmeckt warm und kalt.'],
    bild: ['bowl', '#e58a3c', 'chickpeas', 'peppers', 'cucumber', 'herbs'] },
  { id: 'haehnchen', name: 'Hähnchen mit Kartoffeln und Möhren', mahl: 'a', min: 30, allergene: 'keine der Hauptallergene, Gewürze prüfen', extra: 'Paprikapulver, Salz, Pfeffer',
    zutaten: [['haehnchen', 150], ['kartoffeln', 250], ['moehren', 150], ['oel', 10]],
    schritte: ['Kartoffeln und Möhren klein würfeln und in Salzwasser etwa 12 Minuten garen.', 'Hähnchen würzen und in der Hälfte des Öls bei mittlerer Hitze von jeder Seite etwa 6 Minuten braten.', 'Prüfen, dass das Fleisch innen nirgends mehr rosa ist.', 'Gemüse abgießen, kurz im restlichen Öl schwenken und dazu servieren.'],
    bild: ['plate', '#ffffff', 'chicken', 'potatoes2', 'carrots'] },
  { id: 'lachs', name: 'Lachs mit Erbsen und Kartoffeln', mahl: 'a', min: 25, allergene: 'Fisch, Milch', extra: '½ Zitrone, Salz, Pfeffer',
    zutaten: [['lachs', 125], ['kartoffeln', 250], ['erbsen', 150], ['butter', 5]],
    schritte: ['Ofen auf 180 °C Umluft vorheizen. TK-Lachs vorher im Kühlschrank auftauen.', 'Kartoffeln klein schneiden und etwa 15 Minuten kochen, die Erbsen für die letzten 4 Minuten dazugeben.', 'Lachs mit Zitrone, Salz und Pfeffer würzen und 10 bis 12 Minuten backen, bis er durch ist.', 'Gemüse abgießen, Butter unterheben und mit dem Lachs servieren.'],
    bild: ['plate', '#ffffff', 'salmon', 'peas', 'potatoes2', 'lemon'] },
  { id: 'tofu-pfanne', name: 'Tofu-Gemüse-Pfanne mit Reis', mahl: 'a', min: 25, veg: 1, allergene: 'Soja, Gluten (Sojasoße)', extra: 'Pfeffer, etwas Ingwer',
    zutaten: [['tofu', 150], ['reis', 60], ['gemuese', 250], ['soja', 20], ['oel', 10]],
    schritte: ['Reis nach Packung kochen.', 'Tofu trocken tupfen, würfeln und in Öl rundum goldbraun braten. Herausnehmen.', 'Gemüse in derselben Pfanne etwa 8 Minuten braten.', 'Tofu und Sojasoße dazugeben, kurz erhitzen und mit Reis servieren.'],
    bild: ['bowl', '#fffdf6', 'rice', 'tofu', 'peppers', 'peas'] },
  { id: 'thunfisch-abendbrot', name: 'Abendbrot mit Thunfisch', mahl: 'a', min: 10, allergene: 'Fisch, Milch, Gluten', extra: 'Salz, Pfeffer, etwas Zitronensaft',
    zutaten: [['brot', 100], ['thunfisch', 100], ['huettenkaese', 100], ['tomate', 100], ['gurke', 100]],
    schritte: ['Thunfisch abtropfen lassen und mit dem Hüttenkäse verrühren.', 'Mit Zitronensaft, Salz und Pfeffer abschmecken.', 'Auf das Brot streichen.', 'Tomate und Gurke in Scheiben dazu legen.'],
    bild: ['plate', '#ffffff', 'bread2', 'tuna', 'tomato', 'cucumber'] }
];

// Einfache Teller-Bilder aus Formen
function dish(r) {
  const [form, base, ...tops] = r.bild;
  const C = (x, y, s, f, e = '') => `<circle cx="${x}" cy="${y}" r="${s}" fill="${f}" ${e}/>`;
  const R = (x, y, w, h, f, rot = 0, q = 4) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${q}" fill="${f}" transform="rotate(${rot} ${x} ${y})"/>`;
  const many = (list, fn) => list.map((p, i) => fn(p[0], p[1], i)).join('');
  const T = {
    oats: () => many([[62, 78], [70, 92], [58, 100], [74, 108], [64, 118], [82, 84], [84, 100], [54, 88], [78, 120], [68, 68]], (x, y, i) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="4" fill="${i % 2 ? '#d9b27a' : '#e8c896'}" transform="rotate(${i * 37} ${x} ${y})"/>`),
    berries: () => many([[118, 74], [132, 84], [120, 92], [136, 102], [122, 110], [108, 84], [110, 101], [130, 120]], (x, y, i) => C(x, y, i % 3 ? 7.5 : 9, i % 2 ? '#c8234a' : '#3f3f9e') + C(x - 2, y - 3, 1.8, '#ffffff99')),
    nuts: () => many([[94, 66], [100, 128], [92, 114]], (x, y, i) => `<path d="M${x - 8} ${y} q8 -10 16 0 q-8 9 -16 0Z" fill="#9a6233" transform="rotate(${i * 50} ${x} ${y})"/>`),
    cinnamon: () => many([[70, 118], [84, 126], [100, 122], [116, 128], [128, 116], [92, 134]], (x, y) => C(x, y, 1.8, '#a5622a')),
    banana: () => many([[74, 76], [94, 70], [114, 76], [68, 97], [90, 92], [112, 97], [130, 90]], (x, y) => C(x, y, 11, '#f3d468') + C(x, y, 8, '#fbeaa6') + C(x, y, 1.6, '#c79a34')),
    bread: () => R(74, 86, 46, 62, '#8a5a30', -14, 14) + R(74, 86, 38, 54, '#b98552', -14, 11) + many([[66, 74], [80, 82], [70, 96], [82, 102]], (x, y) => C(x, y, 1.8, '#7a4c26')),
    bread2: () => R(74, 98, 44, 74, '#8a5a30', -8, 14) + R(74, 98, 36, 66, '#fbf6ea', -8, 11) + R(126, 98, 44, 74, '#8a5a30', 8, 14) + R(126, 98, 36, 66, '#fbf6ea', 8, 11),
    egg: () => many([[112, 78], [126, 88], [110, 96], [128, 104], [116, 114], [98, 104]], (x, y, i) => C(x, y, 13, i % 2 ? '#ffd658' : '#ffe48c')),
    tomato: () => many([[92, 138], [112, 141], [131, 133]], (x, y) => C(x, y, 11, '#d8321f') + C(x, y, 8, '#f0634d') + C(x - 3, y, 1.7, '#ffe3a8') + C(x + 3, y - 2, 1.7, '#ffe3a8')),
    cucumber: () => many([[70, 78], [78, 98], [70, 118], [124, 78], [132, 98], [124, 118]], (x, y) => C(x, y, 11, '#3f8a3b') + C(x, y, 8.8, '#d5edb4') + C(x, y, 3, '#b9dc90')),
    herbs: () => many([[86, 72], [104, 88], [118, 70], [96, 108], [124, 110], [80, 96], [110, 124]], (x, y, i) => R(x, y, 7, 2.4, '#2f7d32', i * 41, 1)),
    pancakes: () => many([[84, 106], [90, 98], [96, 90]], (x, y) => C(x, y + 3, 34, '#a9652a') + C(x, y, 34, '#dd9d4e') + C(x, y, 27, '#ebb469')),
    potatoes: () => many([[70, 80], [92, 70], [68, 106], [90, 94]], (x, y, i) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="12" fill="${i % 2 ? '#ecc865' : '#f3d47c'}" transform="rotate(${i * 34} ${x} ${y})"/>`),
    potatoes2: () => many([[70, 116], [84, 126], [98, 132], [84, 110], [70, 132], [100, 118]], (x, y, i) => R(x, y, 16, 13, i % 2 ? '#ecc865' : '#f3d47c', i * 25, 5)),
    dip: () => C(120, 108, 29, '#d63420') + C(120, 108, 24, '#fffef9') + many([[112, 102], [124, 98], [128, 112], [114, 116], [120, 108]], (x, y, i) => R(x, y, 6, 2.2, '#2f7d32', i * 50, 1)),
    chickpeas: () => many([[72, 80], [90, 70], [112, 72], [130, 86], [66, 100], [132, 110], [104, 100], [84, 126], [112, 128]], (x, y) => C(x, y, 8, '#f0cf8d') + C(x + 2, y - 2, 2, '#fff1cf')),
    peppers: () => many([[84, 86], [118, 92], [96, 116], [122, 122], [76, 112], [104, 76]], (x, y, i) => R(x, y, 15, 7, i % 2 ? '#e23b26' : '#ffc21f', i * 47, 3)),
    chicken: () => `<path d="M62 74 Q82 50 116 60 Q138 68 124 86 Q104 100 78 98 Q56 94 62 74Z" fill="#c97a35"/><path d="M68 76 Q86 58 114 66 Q128 72 118 82 Q100 92 80 90 Q64 88 68 76Z" fill="#e3a25c"/><path d="M80 66 L90 90 M96 62 L105 88 M111 64 L117 82" stroke="#9a5520" stroke-width="3.5" stroke-linecap="round"/>`,
    carrots: () => many([[120, 104], [134, 96], [122, 120], [136, 112], [112, 132], [128, 132]], (x, y) => C(x, y, 8, '#e8701a') + C(x, y, 4, '#f59440')),
    salmon: () => `<path d="M58 78 Q88 52 130 64 Q142 76 128 90 Q92 104 64 98 Q54 90 58 78Z" fill="#f0805e"/><path d="M74 72 Q82 84 76 97 M92 66 Q101 80 95 96 M111 63 Q121 77 114 92" stroke="#ffc9b3" stroke-width="3.5" fill="none"/>`,
    peas: () => many([[116, 108], [126, 104], [136, 108], [120, 118], [131, 117], [112, 126], [124, 128], [106, 116]], (x, y, i) => C(x, y, 6, i % 2 ? '#5aa83a' : '#77c24e')),
    lemon: () => C(140, 84, 11, '#ffd23f') + C(140, 84, 8, '#fff0a8') + `<path d="M133 84H147M136.500 78L143.500 90M143.500 78L136.500 90" stroke="#ffd23f" stroke-width="1.6"/>`,
    rice: () => many([[66, 82], [76, 74], [72, 94], [62, 98], [82, 86], [70, 108], [84, 102], [78, 116], [88, 72]], (x, y, i) => R(x, y, 9, 4, '#e9e0c8', i * 40, 2)),
    tofu: () => many([[112, 72], [130, 82], [114, 92], [134, 102], [98, 84]], (x, y, i) => R(x, y, 18, 18, '#d99a4a', i * 19, 4) + R(x, y, 13, 13, '#f6dfae', i * 19, 3)),
    tuna: () => many([[72, 84], [78, 100], [72, 114], [126, 82], [122, 98], [128, 114]], (x, y, i) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="${i % 2 ? '#d7a08a' : '#e6b8a4'}" transform="rotate(${i * 33} ${x} ${y})"/>`)
  };
  const plate = form === 'bowl' ? C(100, 100, 80, '#17120f') + C(100, 100, 68, base) : C(100, 100, 82, '#ffffff') + C(100, 100, 82, 'none', 'stroke="#17120f22" stroke-width="2"') + C(100, 100, 62, '#f3efec');
  return `<svg class="dish" viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="104" cy="108" rx="82" ry="80" fill="#0002"/>${plate}${tops.map(t => T[t]()).join('')}</svg>`;
}
