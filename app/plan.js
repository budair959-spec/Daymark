// Persönlicher Plan: Ziel und Erfahrung bestimmen Zeiten, Sätze und Startgewichte. Vier Wochen werden langsam schwerer.
'use strict';

const ZIELE = {
  kraft: { name: 'Kraft aufbauen', text: 'Lange Pausen, dafür mehr Gewicht', arbeit: 40, pause: 90, bild: 'kreuzheben' },
  fit: { name: 'Fit bleiben', text: 'Ausgewogen für den ganzen Körper', arbeit: 40, pause: 60, bild: 'goblet-kniebeuge' },
  abnehmen: { name: 'Abnehmen', text: 'Kurze Pausen, der Puls bleibt oben', arbeit: 40, pause: 45, bild: 'schwung' }
};
// wochen: je Woche [Sätze, Sekunden zusätzlich pro Satz], schritt: Stufen über oder unter dem üblichen Startgewicht
const STUFEN = {
  neu: { name: 'Neu dabei', text: 'Leicht anfangen, Technik lernen', schritt: -1, wochen: [[2, 0], [2, 5], [3, 0], [3, 5]], bild: 'marschieren' },
  etwas: { name: 'Etwas Erfahrung', text: 'Du kennst die meisten Übungen', schritt: 0, wochen: [[3, 0], [3, 5], [3, 10], [4, 5]], bild: 'rudern' },
  geuebt: { name: 'Regelmäßig dabei', text: 'Mehr Sätze und mehr Gewicht', schritt: 1, wochen: [[3, 5], [4, 0], [4, 5], [4, 10]], bild: 'halbkniend-druecken' }
};
const WOCHEN = ['Ankommen', 'Dranbleiben', 'Neue Mischung', 'Endspurt'];
const MUSTER = { A: 'Ganzkörper A', B: 'Ganzkörper B', C: 'Ganzkörper C', D: 'Ganzkörper D' };

const stufe = (p = S.profil) => STUFEN[p?.stufe] || STUFEN.etwas;
const paar = woche => woche > 2 ? ['C', 'D'] : ['A', 'B'];
const proWoche = (tage = S.tage) => Object.values(tage).filter(Boolean).length || 2;
const inWoche = (woche, p = S.profil, arbeit = S.arbeit) => { const [saetze, plus] = stufe(p).wochen[woche - 1]; return { saetze, arbeit: arbeit + plus }; };
const wochenText = (woche, p, arbeit) => { const w = inWoche(woche, p, arbeit); return `${w.saetze} Sätze${S.modus === 'zeit' ? ` zu ${w.arbeit} Sek.` : woche > 1 ? ', mehr Wiederholungen' : ''}`; };

function dran() {
  const [a, b] = paar(S.plan.woche);
  return S.letztes === a ? b : a;
}
// Wer neu anfängt, lernt erst das Kreuzheben. Der Schwung kommt später.
const training = (w, ort) => TRAININGS[w][ort].map(id => id === 'schwung' && S.profil?.stufe === 'neu' ? 'kreuzheben' : id);

function startGewicht(id) {
  const u = UEBUNGEN[id], home = u.ort === 'home', liste = home ? BAENDER.map((_, i) => i) : KILO;
  if (u.start === undefined) return undefined;
  return liste[Math.min(liste.length - 1, Math.max(0, liste.indexOf(u.start) + stufe().schritt * (home ? 1 : 2)))];
}
// Was schon trainiert wurde, behält sein Gewicht, auch wenn sich die Erfahrung ändert
function gewichteHalten() {
  for (const l of LOGS) for (const e of l.ex) if (UEBUNGEN[e.id] && gewicht(e.id) !== undefined) S.gewicht[e.id] = gewicht(e.id);
}

// Nach Wiederholungen: ab der zweiten Woche gilt die obere Hälfte des Bereichs, aus 8–12 wird 10–12
function wdhZiel(u) {
  const m = /^(\d+)–(\d+)(.*)$/.exec(u.wdh);
  return m && S.plan.woche > 1 ? `${Math.round((+m[1] + +m[2]) / 2)}–${m[2]}${m[3]}` : u.wdh;
}

// Vorgaben für ein Training. Sie bleiben gespeichert, damit ein unterbrochenes Training gleich weitergeht.
function vorgaben(kurz) {
  if (kurz) return { zeit: true, arbeit: 40, pause: 20, saetze: 3 };
  return { zeit: S.modus === 'zeit', pause: S.pause, ...inWoche(S.plan.woche) };
}

// Ein Training zählt für die Woche. Verpasste Tage verschieben den Plan nur, es geht nichts verloren.
function planWeiter() {
  const p = S.plan;
  if (++p.n < proWoche()) return '';
  p.n = 0; p.woche++;
  if (p.woche <= WOCHEN.length) return `Woche ${p.woche} beginnt: ${WOCHEN[p.woche - 1]}, ${wochenText(p.woche)}`;
  p.woche = 1; p.runde++;
  if (S.profil?.stufe === 'neu') { gewichteHalten(); S.profil.stufe = 'etwas'; }
  return `4 Wochen geschafft! Runde ${p.runde} beginnt mit deinen neuen Gewichten.`;
}

function wochenListe() {
  const p = S.plan, ziel = proWoche(), n = Math.min(p.n, ziel);
  return `<ol class="wochen">${WOCHEN.map((name, i) => {
    const w = i + 1, jetzt = w === p.woche, vorbei = w < p.woche;
    return `<li class="${jetzt ? 'jetzt' : vorbei ? 'vorbei' : ''}" ${jetzt ? 'aria-current="step"' : ''}><i>${vorbei ? ico('haken') : w}</i><div><h3>${name}</h3><p>${wochenText(w)}<br>${MUSTER[paar(w)[0]]} und ${paar(w)[1]}</p>${jetzt ? `<p class="punkte" role="img" aria-label="${n} von ${ziel} Trainings geschafft">${Array.from({ length: ziel }, (_, k) => `<span class="${k < n ? 'an' : ''}"></span>`).join('')}<b>${n} von ${ziel}</b></p>` : ''}</div></li>`;
  }).join('')}</ol>`;
}
