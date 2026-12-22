'use strict';

const $ = q => document.querySelector(q);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
const TAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const ORT = { gym: 'Gym', home: 'Zuhause' };
const tagKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const I = {
  heute: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', plan: '<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>',
  rezepte: '<path d="M7 3v7a3 3 0 0 0 3 0V3M8.500 11v10M17 3c-3 3-3 8 0 9v9"/>', verlauf: '<path d="M4 20V11M10 20V4M16 20v-6M21 20H2"/>',
  tausch: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>', zu: '<path d="M6 6l12 12M18 6 6 18"/>', weiter: '<path d="M6 5l9 7-9 7zM19 5v14"/>', zurueck: '<path d="M18 5l-9 7 9 7zM5 5v14"/>',
  tonan: '<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6M19.500 6a8 8 0 0 1 0 12"/>', tonaus: '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>',
  links: '<path d="M15 5l-7 7 7 7"/>', rechts: '<path d="M9 5l7 7-7 7"/>', note: '<path d="M9 18V6l11-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>', korb: '<path d="M3 9h18l-2 11H5zM8 9l3-6M16 9l-3-6"/>',
  gym: '<path d="M8 9 9 4h6l1 5"/><circle cx="12" cy="14.500" r="6.500"/>', home: '<path d="M3 11l9-8 9 8M6 9v11h12V9"/>', frei: '<path d="M8 12h8"/>', muell: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', haken: '<path d="M5 13l4.500 4.500L19 7"/>', neu: '<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>'
};
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

// ---------- Tagesstand ----------
// An freien Tagen gilt schon der Ort des nächsten Trainingstags.
function naechsterOrt() {
  const t = new Date().getDay();
  return [0, 1, 2, 3, 4, 5, 6].map(i => S.tage[(t + i) % 7]).find(Boolean);
}
function heute() {
  const k = tagKey();
  if (S.heute.k !== k) S.heute = { k, ort: naechsterOrt() || S.heute.ort || 'gym', tausch: {}, f: 0, a: 0 };
  return S.heute;
}
function uebungenHeute() {
  const h = heute();
  return training(dran(), h.ort).map((id, i) => h.tausch[i] || id);
}
function gewicht(id) {
  return S.gewicht[id] ?? startGewicht(id);
}
function gewichtText(id) {
  const g = gewicht(id);
  return g === undefined ? '' : UEBUNGEN[id].ort === 'home' ? 'Band ' + BAENDER[g].toLowerCase() : g + ' kg';
}
function gewichtStep(id, r) {
  const home = UEBUNGEN[id].ort === 'home', liste = home ? BAENDER.map((_, i) => i) : KILO;
  const i = Math.min(liste.length - 1, Math.max(0, liste.indexOf(gewicht(id)) + r));
  if (liste[i] !== gewicht(id)) S.leicht[id] = 0;
  S.gewicht[id] = liste[i]; sichern();
}
const stepper = id => gewicht(id) === undefined ? '' : `<span class="stepper" data-stepper="${id}"><button data-do="gew" data-id="${id}" data-r="-1" aria-label="Weniger">−</button><b>${gewichtText(id)}</b><button data-do="gew" data-id="${id}" data-r="1" aria-label="Mehr">+</button></span>`;

// ---------- Ablauf eines Trainings ----------
function ablauf(ids, kurz, { zeit, arbeit, pause, saetze } = vorgaben(kurz)) {
  const p = [{ typ: 'bereit', id: AUFWAERMEN[0], dauer: 10 }];
  for (const id of kurz ? AUFWAERMEN.slice(0, 2) : AUFWAERMEN) p.push({ typ: 'warm', id, dauer: kurz ? 30 : 40 });
  ids.forEach((id, e) => {
    for (let s = 1; s <= saetze; s++) {
      p.push({ typ: 'pause', id, satz: s, von: saetze, e, dauer: s === 1 ? Math.max(pause, kurz ? 20 : 30) : pause });
      p.push({ typ: 'arbeit', id, satz: s, von: saetze, e, dauer: zeit ? arbeit : null });
    }
  });
  return p;
}
const minuten = p => Math.round(p.reduce((n, x) => n + (x.dauer ?? 40), 0) / 60);
const kurzIds = ids => ids.filter(id => ['Beine', 'Drücken', 'Ziehen'].includes(UEBUNGEN[id].art)).slice(0, 3);

// ---------- Rezepte ----------
function werte(r, portionen = S.groesse) {
  let k = 0, e = 0;
  for (const [z, g] of r.zutaten) { k += LEBENSMITTEL[z][1] * g / 100; e += LEBENSMITTEL[z][2] * g / 100; }
  return { kcal: Math.round(k * portionen / 5) * 5, eiw: Math.round(e * portionen) };
}
function menge(z, g) {
  const st = LEBENSMITTEL[z][3];
  if (!st) return (g < 20 ? Math.round(g) : Math.round(g / 5) * 5) + (z === 'milch' || z === 'haferdrink' ? ' ml' : ' g');
  const n = Math.max(0.5, Math.round(g / st * 2) / 2);
  return String(n).replace('.', ',') + ' Stück';
}
const zutat = z => S.lakto && LAKTOSEFREI[z] || LEBENSMITTEL[z][0];
// Eiweißreich heißt hier: mindestens 30 g in der normalen Portion
const schmeckt = r => (!S.veg || r.veg) && (!S.eiw || werte(r, 1).eiw >= 30);
function vorschlag(mahl) {
  const liste = REZEPTE.filter(r => r.mahl === mahl && schmeckt(r));
  const t = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  return liste[(t + heute()[mahl]) % liste.length];
}
function gericht(r, cls = '') {
  const w = werte(r);
  return `<button class="gericht ${cls}" data-do="rezept" data-id="${r.id}"><span class="foto">${dish(r)}</span><span class="was"><b class="name">${r.name}</b><span class="sm mut">${r.min}&nbsp;Min., ${w.kcal}&nbsp;kcal, ${w.eiw}&nbsp;g&nbsp;Eiweiß</span></span></button>`;
}

// ---------- Ansichten ----------
let neues = []; // Rekorde und Neuigkeiten aus dem gerade gespeicherten Training
let ansicht = 'heute', filter = { mahl: 'f', schnell: false, togo: false, da: [] }, bibliothek = 'gym';

const segOrt = (ort, tu, cls = '') => `<div class="seg ${cls}" role="group" aria-label="Ort">${['gym', 'home'].map(o => `<button data-do="${tu}" data-v="${o}" aria-pressed="${ort === o}">${ORT[o]}</button>`).join('')}</div>`;
const uebKarte = (id, ort, zusatz = '', zeit) => {
  const u = UEBUNGEN[id];
  return `<button class="ueb-karte" data-ort="${ort}" data-do="uebung" data-id="${id}">${szene(ort, id, { ende: 1, zeit })}<span class="was"><b class="name">${u.name}</b><span class="sm">${u.art}${zusatz ? ', ' + zusatz : ''}</span></span></button>`;
};

const ANSICHT = {
  heute() {
    const h = heute(), ids = uebungenHeute(), voll = ablauf(ids), laeuft = lies('fitness.lauf', null);
    const d = new Date(), geplant = S.tage[d.getDay()], fertig = LOGS.some(l => tagKey(new Date(l.ts)) === h.k);
    const offen = laeuft && Date.now() - laeuft.at < 6 * 36e5;
    return `<div class="hero">
      <div class="hero-kopf in">
        <div class="top"><span class="datum">${d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'short' })}</span>${segOrt(h.ort, 'ort', 'glas')}</div>
        <h1>${MUSTER[dran()]}</h1>
        <p>${ids.length} Übungen, etwa ${minuten(voll)} Minuten.<br>Woche ${S.plan.woche} von 4. ${fertig ? 'Heute schon trainiert, stark!' : geplant ? 'Heute ist Trainingstag.' : 'Heute ist frei.'}</p>
      </div>
      <div class="buehne">${szene(h.ort, ids[0], { leben: 1, box: 'heute' })}</div>
      <div class="hero-tu in">${offen ? '<button class="btn glanz" data-do="fortsetzen">Weitermachen</button><button class="btn zwei" data-do="start">Neu starten</button>' : `<button class="btn glanz" data-do="start">Training starten</button><button class="btn zwei" data-do="kurz">Kurz, ${minuten(ablauf(kurzIds(ids), true))} Min.</button>`}</div>
    </div>
    <div class="blatt">${S.profil ? '' : `<section class="in"><div class="leer"><h2>Passt der Plan zu dir?</h2><p>Fünf kurze Fragen zu Ziel, Erfahrung und Essen. Danach stimmen Sätze, Pausen und Startgewichte.</p><button class="btn" data-do="persoenlich">Plan auf mich einstellen</button></div></section>`}
    <section><div class="kopf in"><h2>Deine Übungen</h2><span class="pfeile"><button class="ico" data-do="blaettern" data-r="-1" aria-label="Vorherige Übungen">${ico('links')}</button><button class="ico" data-do="blaettern" data-r="1" aria-label="Weitere Übungen">${ico('rechts')}</button></span></div>
      <ul class="reihe" id="reihe">${ids.map((id, i) => `<li class="ueb">${uebKarte(id, UEBUNGEN[id].ort, gewichtText(id))}<button class="ico tausch" data-do="tausch" data-i="${i}" aria-label="${UEBUNGEN[id].name} tauschen gegen ${UEBUNGEN[UEBUNGEN[id].partner].name}">${ico('tausch')}</button></li>`).join('')}</ul>
      <p class="sm mut in">Mit den Pfeilen auf einer Karte tauschst du die Übung gegen ihren Partner mit ${h.ort === 'gym' ? 'Band' : 'Kettlebell'}.</p></section>
    <section class="in"><h2>Essen für heute</h2><div class="mahlzeiten">${['f', 'a'].map(m => `<div><div class="kopf"><h3>${m === 'f' ? 'Frühstück' : 'Abendessen'}</h3><button class="btn leise klein" data-do="anderes" data-v="${m}">Anderes</button></div>${gericht(vorschlag(m), 'gross ' + m)}</div>`).join('')}</div></section></div>`;
  },

  plan() {
    const t = new Date().getDay();
    const wahl = (key, werteListe, einheit) => `<select id="opt-${key}" data-opt="${key}">${werteListe.map(v => `<option value="${v}" ${S[key] === v ? 'selected' : ''}>${v} ${einheit}</option>`).join('')}</select>`;
    const an = (key, text) => `<div class="opt"><span id="l-${key}"><b>${text}</b></span><button class="schalter" role="switch" aria-checked="${S[key]}" aria-labelledby="l-${key}" data-do="schalter" data-v="${key}"></button></div>`;
    return `<div class="band"><div class="in"><h1>Dein Plan</h1><p>Tippe auf einen Tag: Gym, Zuhause oder frei.</p>
      <div class="woche">${[1, 2, 3, 4, 5, 6, 0].map(d => { const o = S.tage[d]; return `<button class="tag ${o || ''} ${d === t ? 'heute' : ''}" data-do="tag" data-v="${d}" aria-label="${TAGE[d]}: ${ORT[o] || 'frei'}"><i>${o ? ico(o) : ''}</i><b>${TAGE[d]}</b><span>${o === 'home' ? 'Haus' : ORT[o] || 'frei'}</span></button>`; }).join('')}</div></div></div>
    <div class="blatt in">
    <section><div class="kopf"><h2>Deine 4 Wochen</h2>${S.plan.runde > 1 ? `<b>Runde ${S.plan.runde}</b>` : ''}</div>${wochenListe()}
      <p class="sm mut">Jedes gespeicherte Training zählt. Verpasst du einen Tag, wartet der Plan auf dich.</p>
      <div class="opt profil"><span><b>${S.profil ? ZIELE[S.profil.ziel].name : 'Noch nicht auf dich eingestellt'}</b><br><span class="mut">${S.profil ? stufe().name : 'Fünf kurze Fragen'}</span></span><button class="btn klein ${S.profil ? 'leise' : ''}" data-do="persoenlich">${S.profil ? 'Neu einstellen' : 'Einstellen'}</button></div></section>
    <section><h2>Timer</h2>
      <div class="opt"><b>Ablauf</b><div class="seg hell" role="group">${[['zeit', 'Nach Zeit'], ['wdh', 'Nach Wiederholungen']].map(([v, n]) => `<button data-do="modus" data-v="${v}" aria-pressed="${S.modus === v}">${n}</button>`).join('')}</div></div>
      ${S.modus === 'zeit' ? `<div class="opt"><label for="opt-arbeit"><b>Übungszeit pro Satz</b>${inWoche(S.plan.woche).arbeit > S.arbeit ? `<br><span class="sm mut">diese Woche ${inWoche(S.plan.woche).arbeit - S.arbeit} Sek. länger</span>` : ''}</label>${wahl('arbeit', [30, 40, 50, 60], 'Sek.')}</div>` : ''}
      <div class="opt"><label for="opt-pause"><b>Pause zwischen den Sätzen</b></label>${wahl('pause', [20, 30, 45, 60, 90, 120], 'Sek.')}</div>
      ${an('ton', 'Signaltöne')}${KANN_SPRECHEN ? an('stimme', 'Übungen ansagen') : ''}
      <div class="opt"><span class="sm mut">Kein Ton zu hören? Prüfe am Handy den Lautlos-Schalter und die Lautstärke.</span><button class="btn leise klein" data-do="tontest">Ton testen</button></div></section>
    <section><h2>Musik</h2>${musikWahl()}
      <p class="sm mut">Die Musik läuft im Takt des Timers: hart und laut im Satz, etwas gedrosselt in der Pause, und kurz vor dem Start zieht sie an. Mix spielt zu jeder Übung einen anderen Stil.${navigator.audioSession ? ' Sie spielt auch, wenn das Handy lautlos gestellt ist.' : ''}</p></section>
    <section><h2>Wer zeigt die Übungen?</h2><div class="werwahl" role="group" aria-label="Wer zeigt die Übungen?">${[['mann', 'Mann'], ['frau', 'Frau']].map(([v, n]) => `<button data-do="wer" data-v="${v}" aria-pressed="${wer() === v}"><svg viewBox="${v === 'mann' ? '138 176 112 100' : '136 190 112 100'}" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${(([x, y, b, h]) => `<image href="${standbild('hueftbeuge', false, v)}" x="${x}" y="${y}" width="${b}" height="${h}"/>`)(FILM[v].hueftbeuge)}</svg><b>${n}</b></button>`).join('')}</div></section>
    <section><div class="kopf"><h2>Alle Übungen</h2>${segOrt(bibliothek, 'bib', 'hell')}</div><div class="gitter">${Object.entries(UEBUNGEN).filter(([, u]) => u.ort === bibliothek).map(([id], i) => uebKarte(id, bibliothek, '', ['tag', 'abend', 'morgen'][i % 3])).join('')}</div>
    <p class="sm mut" style="padding-top:16px">Die 3D-Personen stammen aus <a href="LIZENZ-ROCKETBOX.txt" target="_blank" rel="noopener">Microsoft Rocketbox</a> (MIT-Lizenz). Die Bewegungen sind für diese App gebaut, die <a href="LIZENZ-MUSIK.txt" target="_blank" rel="noopener">Musik</a> ist für sie komponiert.</p></section></div>`;
  },

  rezepte() {
    const mahl = REZEPTE.filter(r => r.mahl === filter.mahl);
    const passt = mahl.filter(r => schmeckt(r) && (!filter.schnell || r.min <= 10) && (!filter.togo || r.togo) && filter.da.every(z => r.zutaten.some(x => x[0] === z)));
    const vorrat = filter.mahl === 'f' ? ['skyr', 'quark', 'ei', 'hafer', 'brot', 'banane', 'huettenkaese', 'tofu'] : ['kartoffeln', 'quark', 'linsen', 'haehnchen', 'lachs', 'tofu', 'reis', 'kichererbsen', 'brot', 'thunfisch'];
    const chip = (an, tu, v, n) => `<button class="chip" aria-pressed="${an}" data-do="${tu}" data-v="${v}">${n}</button>`;
    const offen = S.kauf.filter(k => !k.ok).length;
    return `<div class="band"><div class="in"><div class="kopf"><h1>Rezepte</h1><button class="btn zwei klein" data-do="einkauf">${ico('korb')}Einkauf${offen ? ` (${offen})` : ''}</button></div>
    <div class="seg glas breit" role="group" aria-label="Mahlzeit">${[['f', 'Frühstück'], ['a', 'Abendessen']].map(([v, n]) => `<button data-do="mahl" data-v="${v}" aria-pressed="${filter.mahl === v}">${n}</button>`).join('')}</div></div></div>
    <div class="blatt in">
    <section class="eng"><h3>Dein Geschmack</h3><div class="chips">${GESCHMACK.map(([v, n]) => chip(S[v], 'geschmack', v, n)).join('')}</div>${S.lakto ? '<p class="sm mut">Skyr, Quark und Milch stehen als laktosefreie Variante im Rezept und auf der Einkaufsliste.</p>' : ''}</section>
    <section class="eng"><h3>Deine Portion</h3><div class="seg hell breit" role="group" aria-label="Portion">${[[0.8, 'Kleiner'], [1, 'Normal'], [1.25, 'Größer']].map(([v, n]) => `<button data-do="groesse" data-v="${v}" aria-pressed="${S.groesse === v}">${n}</button>`).join('')}</div></section>
    <section class="eng"><h3>Was hast du da?</h3><div class="chips">${chip(filter.schnell, 'fil', 'schnell', 'Bis 10 Min.')}${chip(filter.togo, 'fil', 'togo', 'Zum Mitnehmen')}</div><div class="chips">${vorrat.map(z => chip(filter.da.includes(z), 'da', z, LEBENSMITTEL[z][0].replace(/ \(.*| natur| \d.*|filet/g, '').replace('Zarte ', ''))).join('')}</div></section>
    <section><div class="essen" id="rezeptliste">${passt.map((r, i) => gericht(r, i % 5 ? '' : 'gross')).join('') || `<div class="leer"><h3>Dazu passt kein Rezept.</h3><button class="btn klein" data-do="reset">Filter löschen</button></div>`}</div>
    <p class="sm mut" style="padding-top:16px">kcal und Eiweiß sind pro Portion aus Durchschnittswerten berechnet und gerundet. Bei Allergien immer die Packung prüfen.</p></section></div>`;
  },

  verlauf() {
    const jetzt = montag(Date.now()), staende = wochenStaende(), wochen = Array.from({ length: 8 }, (_, i) => { const a = new Date(jetzt); a.setDate(a.getDate() - 7 * (7 - i)); return { a, min: 0, n: 0, ...staende.get(a.getTime()) }; });
    const serie = serien(staende).jetzt;
    const ziel = Object.values(S.tage).filter(Boolean).length, max = Math.max(30, ...wochen.map(w => w.min));
    const kopf = (text, zahl, was, p) => `<div class="band"><div class="in stand"><div><h1>Verlauf</h1>${text}</div><div class="ringbox" data-p="${p}">${fenster(heute().ort)}<p><b>${zahl}</b>${was}</p></div></div></div>`;
    const soll = ziel ? `von ${ziel} diese Woche` : 'diese Woche', anteil = wochen[7].n / (ziel || 1);
    if (!LOGS.length) return kopf('<p>Nach jedem Training füllt sich der Ring um das Fenster.</p>', 0, soll, 0) + `<div class="blatt in"><section><div class="leer"><h2>Hier steht bald dein erstes Training.</h2><p>Nach jedem Training siehst du Minuten, Gewichte und wie leicht es dir fiel.</p><button class="btn" data-do="geh" data-v="heute">Zum heutigen Training</button></div></section></div>`;
    return kopf(`<dl class="zahlen"><div><dt>${serie === 1 ? 'Woche' : 'Wochen'} in Folge</dt><dd>${serie}</dd></div><div><dt>Trainings gesamt</dt><dd>${LOGS.length}</dd></div></dl>`, wochen[7].n, soll, anteil) + `<div class="blatt in">
    ${neues.length ? `<section class="neues"><h2>Gerade geschafft</h2><ul>${neues.map(n => `<li>${ico('haken')}<span>${n}</span></li>`).join('')}</ul></section>` : ''}${kurvenTeil()}${rekordTeil()}
    <section><h2>Minuten pro Woche</h2><div class="balken">${wochen.map((w, i) => `<div>${w.min || ''}<i style="height:${w.min / max * 82}%;animation-delay:${i * 40}ms"></i></div>`).join('')}</div><div class="kw">${wochen.map(w => `<span>${w.a.getDate()}.${w.a.getMonth() + 1}.</span>`).join('')}</div></section>
    <section><h2>Trainings</h2><ul class="liste" id="logs">${LOGS.slice(0, 60).map(l => `<li class="eintrag"><div><h3>${new Date(l.ts).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' })}, ${l.kurz ? 'Kurzversion' : MUSTER[l.w] || 'Training'}</h3><p class="sm mut">${ORT[l.ort] || ''}, ${Number(l.min)} Min. ${l.ex.filter(e => UEBUNGEN[e.id]).map(e => `${UEBUNGEN[e.id].name}${e.g ? ' ' + esc(e.g) : ''}`).join(', ')}</p></div><button class="ico" data-do="logweg" data-id="${esc(l.id)}" aria-label="Training löschen">${ico('muell')}</button></li>`).join('')}</ul></section></div>`;
  }
};

const main = $('#main'), nav = $('#nav');
const SEITEN = [['heute', 'Heute'], ['plan', 'Plan'], ['rezepte', 'Rezepte'], ['verlauf', 'Verlauf']];
nav.innerHTML = '<span class="marke"></span>' + SEITEN.map(([v, n]) => `<button data-do="geh" data-v="${v}">${ico(v)}<span>${n}</span></button>`).join('');

function zeichne() {
  const y = scrollY, x = $('#reihe')?.scrollLeft || 0, ort = heute().ort;
  document.body.dataset.ort = ort; document.body.dataset.seite = ansicht;
  $('meta[name=theme-color]').content = TIEF[ort];
  main.innerHTML = ANSICHT[ansicht]();
  nav.style.setProperty('--i', SEITEN.findIndex(s => s[0] === ansicht));
  nav.querySelectorAll('button').forEach(b => b.dataset.v === ansicht ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  scrollTo(0, y);
  if ($('#reihe')) $('#reihe').scrollLeft = x;
  const kw = $('#kurvenwahl [aria-pressed=true]');
  if (kw) kw.parentNode.scrollLeft = kw.offsetLeft - 20;
  if ($('.ringbox')) { const b = $('.ringbox'); ruhig.matches ? setzeRing(b, b.dataset.p) : setTimeout(() => setzeRing(b, b.dataset.p), 120); }
}
// Wechsel mit Übergang: 'seite' blendet, 'ort' öffnet den neuen Raum aus dem Fenster heraus
function uebergang(art, tu) {
  if (!document.startViewTransition || ruhig.matches || document.hidden || document.querySelector('dialog[open]')) return tu();
  const wurzel = document.documentElement, f = $('.hero .fenster, .band')?.getBoundingClientRect();
  if (f) { wurzel.style.setProperty('--kx', f.x + f.width / 2 + 'px'); wurzel.style.setProperty('--ky', f.y + f.height / 2 + 'px'); }
  wurzel.dataset.wechsel = art;
  const v = document.startViewTransition(tu);
  v.ready.catch(() => {}); v.finished.catch(() => {}).then(() => delete wurzel.dataset.wechsel);
}
function geh(v) {
  uebergang('seite', () => { if (v !== 'verlauf') neues = []; ansicht = ANSICHT[v] ? v : 'heute'; zeichne(); scrollTo(0, 0); });
}
// Kurze Bewegung für das, was sich gerade geändert hat
function huepf(el, von = { opacity: 0, transform: 'scale(.94)' }, dauer = 280) {
  if (el && !ruhig.matches) el.animate([von, { opacity: 1, transform: 'none' }], { duration: dauer, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
let toastT;
const toastEl = $('#toast'); // bleibt erhalten, auch wenn ein Fenster neu gezeichnet wird
function toast(t) { const el = toastEl; (document.querySelector('dialog[open]') || document.body).append(el); el.textContent = t; el.classList.add('an'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('an'), 3200); }

// ---------- Detailfenster ----------
const sheet = $('#sheet');
function zeigeSheet(html, ort) {
  sheet.dataset.ort = ort || heute().ort;
  sheet.innerHTML = `<button class="ico zu" data-do="zu" aria-label="Schließen">${ico('zu')}</button>` + html;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}
function uebungSheet(id) {
  const u = UEBUNGEN[id];
  const bild = (ende, wort) => `<figure>${szene(u.ort, id, { ende })}<figcaption>${wort}</figcaption></figure>`;
  zeigeSheet(`<div class="buehne">${szene(u.ort, id, { leben: 1, box: 'detail' })}</div><div class="txt">
    <div><h2>${u.name}</h2><p class="mut">${u.muskeln}</p></div>
    <p><b>${inWoche(S.plan.woche).saetze} Sätze mit ${wdhZiel(u)}${/Sek|Seite/.test(u.wdh) ? '' : ' Wiederholungen'}${u.seite && !/Seite/.test(u.wdh) ? ' je Seite' : ''}</b>${u.band ? '<br>' + u.band : ''}</p>
    ${stepper(id) ? `<div class="row"><span>${u.ort === 'gym' ? 'Dein Gewicht' : 'Dein Band'}</span>${stepper(id)}</div>` : ''}
    <div class="bilder">${bild(0, 'Start')}${bild(1, 'Ende')}</div>
    <ol class="schritte">${u.schritte.map(s => `<li><span>${s}</span></li>`).join('')}</ol>
    <p class="achtung"><b>Häufiger Fehler:</b> ${u.fehler}</p>
    ${u.hinweis ? `<p><b>Wichtig:</b> ${u.hinweis}</p>` : ''}
    <p class="sm mut">Partner ${u.ort === 'gym' ? 'mit Band' : 'mit Kettlebell'}: <button class="link" data-do="uebung" data-id="${u.partner}">${UEBUNGEN[u.partner].name}</button><br>Zum Nachlesen: <a href="${u.quelle[1]}" target="_blank" rel="noopener">${u.quelle[0]}</a></p></div>`, u.ort);
}
let portionen = 1;
function rezeptSheet(id) {
  const r = REZEPTE.find(x => x.id === id), w = werte(r);
  zeigeSheet(`<div class="teller">${dish(r)}</div><div class="txt">
    <div><h2>${r.name}</h2><p class="mut">${r.min} Min.${r.warten ? ' ' + r.warten : ''}${r.veg ? ', vegetarisch' : ''}${r.togo ? ', zum Mitnehmen' : ''}</p></div>
    <p class="werte">${{ 0.8: 'Kleinere', 1: 'Pro', 1.25: 'Größere' }[S.groesse]} Portion: ${w.kcal} kcal, ${w.eiw} g Eiweiß</p>
    <div class="row"><span class="stepper"><button data-do="port" data-id="${id}" data-r="-1" aria-label="Weniger Portionen" ${portionen < 2 ? 'disabled' : ''}>−</button><b>${portionen} ${portionen === 1 ? 'Portion' : 'Portionen'}</b><button data-do="port" data-id="${id}" data-r="1" aria-label="Mehr Portionen" ${portionen > 5 ? 'disabled' : ''}>+</button></span></div>
    <div>${r.zutaten.map(([z, g]) => `<div class="zutat"><span>${zutat(z)}</span><b>${menge(z, g * portionen * S.groesse)}</b></div>`).join('')}${r.extra ? `<p class="sm mut" style="padding-top:10px">Dazu: ${r.extra}</p>` : ''}</div>
    <button class="btn" data-do="aufliste" data-id="${id}">Auf die Einkaufsliste</button>
    <ol class="schritte">${r.schritte.map(s => `<li><span>${s}</span></li>`).join('')}</ol>
    <p class="sm mut">Allergene: ${r.allergene}.${S.lakto && /Milch/.test(r.allergene) ? ' Laktosefreie Milchprodukte enthalten weiterhin Milcheiweiß.' : ''} Packungen bitte prüfen.</p></div>`);
}
function einkaufSheet() {
  zeigeSheet(`<div class="txt kaufzettel"><h2>Einkaufsliste</h2>
    <div>${S.kauf.map((k, i) => `<div class="kauf"><label><input type="checkbox" id="kauf-${i}" data-kauf="${i}" ${k.ok ? 'checked' : ''}><span>${esc(k.n)}${k.z ? ' <b>' + menge(k.z, k.g) + '</b>' : ''}</span></label><button class="ico" data-do="kaufweg" data-i="${i}" aria-label="${esc(k.n)} entfernen">${ico('zu')}</button></div>`).join('') || '<p class="mut">Noch leer. Öffne ein Rezept und tippe auf „Auf die Einkaufsliste“.</p>'}
    <form class="neu" id="kaufneu"><input id="kauftext" maxlength="60" placeholder="Etwas hinzufügen" aria-label="Etwas hinzufügen" autocomplete="off"><button class="btn klein">Dazu</button></form></div>
    ${S.kauf.some(k => k.ok) ? '<button class="btn leise klein" data-do="kaufrein">Abgehakte entfernen</button>' : ''}</div>`);
}

// ---------- Trainings-Player ----------
let wach = null;
async function wachHalten() { try { wach = await navigator.wakeLock?.request('screen'); } catch { wach = null; } }

const player = $('#player');
let L = null; // laufendes Training
let takt = 0;

function starte(kurz) {
  const h = heute(), ids = kurz ? kurzIds(uebungenHeute()) : uebungenHeute();
  const v = vorgaben(kurz);
  L = { ids, kurz: !!kurz, v, w: dran(), ort: h.ort, p: ablauf(ids, kurz, v), i: 0, rest: 10, seit: 0, mix: LOGS.length % REIHE.length, aktiv: 0, geschafft: {} };
  oeffne(); klang('satz');
}
function oeffne() {
  sitzung(musikAn()); tonStart(); wachHalten();
  player.dataset.ort = L.ort; player.className = '';
  player.innerHTML = `<div class="play">
    <div class="ptop"><button class="ico" data-do="beenden" aria-label="Training beenden">${ico('zu')}</button><b></b><button class="ico" data-do="musikfeld" aria-label="Musik wählen" aria-expanded="false">${ico('note')}</button><button class="ico" data-do="stumm"></button></div>
    <div class="bahn" aria-hidden="true">${bahn().map(() => '<i><b></b></i>').join('')}</div>
    <div class="buehne">${szene(L.ort, L.p[L.i].id, { leben: 1, ring: 1, box: 'training' })}</div>
    <div class="pname"><h2></h2><p id="tipp"></p></div>
    <div class="uhr" id="uhr" role="timer"></div><div class="pinfo"></div>
    <div class="steuer"><button class="ico" data-do="vor" data-r="-1" aria-label="Zurück">${ico('zurueck')}</button><button class="btn" id="haupt"></button><button class="ico" data-do="vor" data-r="1" aria-label="Überspringen">${ico('weiter')}</button></div></div>`;
  tonKnopf();
  if (!player.open) player.showModal();
  L.lauf = true; L.uhr = Date.now();
  phase(); clearInterval(takt); takt = setInterval(tick, 100);
}
// Schritte je Übung, Index 0 ist das Aufwärmen
const bahn = () => L.p.reduce((a, q, i) => { const k = q.e === undefined ? -1 : q.e; (a[k + 1] ??= []).push(i); return a; }, []);
function tonKnopf() {
  const b = player.querySelector('[data-do=stumm]');
  b.innerHTML = ico(S.ton ? 'tonan' : 'tonaus'); b.setAttribute('aria-label', S.ton ? 'Signaltöne ausschalten' : 'Signaltöne einschalten');
}
// Musikwahl, unter Plan und im Training
const musikWahl = () => `<div class="musikwahl"><div class="stile" role="group" aria-label="Musikstil">${[['mix', 'Mix'], ...Object.entries(STILE).map(([v, s]) => [v, s.name]), ['aus', 'Aus']].map(([v, n]) => `<button class="chip" data-do="musik" data-v="${v}" aria-pressed="${S.musik === v}"><span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>${n}</button>`).join('')}</div>
  <div class="seg hell breit" role="group" aria-label="Lautstärke der Musik">${[['leise', 'Leise'], ['mittel', 'Mittel'], ['laut', 'Laut']].map(([v, n]) => `<button data-do="musiklaut" data-v="${v}" aria-pressed="${S.musiklaut === v}">${n}</button>`).join('')}</div></div>`;
function musikKnoepfe() {
  document.querySelectorAll('.musikwahl').forEach(w => w.classList.toggle('spielt', !!probe || !!plan));
  document.querySelectorAll('[data-do=musik],[data-do=musiklaut]').forEach(b => b.setAttribute('aria-pressed', S[b.dataset.do] === b.dataset.v));
}
function musikfeld() {
  const da = player.querySelector('.mfeld'), knopf = player.querySelector('[data-do=musikfeld]');
  knopf.setAttribute('aria-expanded', !da);
  if (da) return da.remove();
  const e = document.createElement('div'); e.className = 'mfeld'; e.innerHTML = `<h2>Musik</h2>${musikWahl()}`;
  player.querySelector('.play').append(e); musikKnoepfe(); huepf(e, { opacity: 0, transform: 'translateY(-10px)' });
}
function merke() { const { p, lauf, uhr, ...r } = L; schreib('fitness.lauf', { ...r, at: Date.now() }); }
function fortsetzen() {
  const g = lies('fitness.lauf', null);
  if (!g) return zeichne();
  L = { ...g, v: g.v || { zeit: g.kurz || g.modus === 'zeit', arbeit: g.kurz ? 40 : g.arbeit, pause: g.kurz ? 20 : g.pause, saetze: 3 } };
  L.p = ablauf(L.ids, L.kurz, L.v);
  L.seit ??= L.p[L.i].dauer ? Math.max(0, L.p[L.i].dauer - L.rest) : 0;
  oeffne();
}
// sanft = der Timer ist abgelaufen: der Rest wandert mit, damit Uhr und Musik zusammenbleiben
function wechsle(r, sanft) {
  const n = L.i + r;
  if (n < 0) return;
  if (n >= L.p.length) return fertig();
  const d = L.p[n].dauer;
  L.i = n; L.rest = d && sanft ? d + Math.min(0, L.rest) : d; L.seit = d ? d - L.rest : 0; L.halb = false; L.sek = null; L.trinkt = false;
  phase(true, sanft);
}
function phase(neu, sanft) {
  const x = L.p[L.i], u = UEBUNGEN[x.id], ruhe = x.typ === 'pause' || x.typ === 'bereit', q = s => player.querySelector(s);
  player.classList.toggle('ruhe', ruhe);
  plane(!sanft);
  if (neu) {
    klang(ruhe ? 'pause' : 'los');
    sag(x.typ === 'pause' ? (x.satz === 1 ? 'Pause. Danach ' + u.name : 'Pause') : x.typ === 'arbeit' && x.satz > 1 ? 'Los' : u.name);
  }
  merke();
  q('.ptop b').textContent = x.typ === 'bereit' ? 'Gleich geht es los' : x.typ === 'pause' ? 'Pause, danach' : x.typ === 'warm' ? 'Aufwärmen' : `Satz ${x.satz} von ${x.von}`;
  bahn().forEach((b, i) => { player.querySelectorAll('.bahn b')[i].style.transform = `scaleX(${Math.max(0, Math.min(1, (L.i - b[0]) / b.length))})`; });
  q('.pinfo').innerHTML = x.typ === 'pause' ? stepper(x.id) + '<button class="btn zwei klein" data-do="mehr">+15 Sek.</button>'
    : x.typ === 'arbeit' ? `<span>${x.dauer ? gewichtText(x.id) || u.muskeln : 'Ziel: ' + wdhZiel(u) + (u.seite && !/Seite/.test(u.wdh) ? ' je Seite' : '')}</span>`
    : x.typ === 'bereit' ? (S.ton || musikAn() ? '<span>Kein Ton? Prüfe den Lautlos-Schalter.</span>' : '') : `<span>${u.text || ''}</span>`;
  if (q('h2').textContent !== u.name) { q('h2').textContent = u.name; huepf(q('h2'), { opacity: 0, transform: 'translateY(14px)' }); }
  film('trinken'); person();
  const naechste = L.p.slice(L.i).find(p => p.id !== x.id);
  if (naechste) film(naechste.id); // Bilder der nächsten Übung schon laden
  q('#tipp').textContent = tipp(x, u);
  const h = q('#haupt');
  h.dataset.do = x.dauer ? 'stopp' : 'satz'; h.textContent = x.dauer ? (L.lauf ? 'Pause' : 'Weiter') : 'Satz fertig';
  uhr();
}
// Was die Person gerade tut: üben; in der Pause eine neue Übung kurz vorzeigen, dann trinken und ausruhen; zuletzt bereitstehen
function rolle(x) {
  if (x.typ !== 'pause') return 'uebt';
  if (L.rest <= 3) return 'steht';
  if (x.satz === 1 && !L.trinkt && L.seit < zeigezeit(x)) return 'zeigt';
  L.trinkt = true;
  return 'trinkt';
}
// Bis zu drei ganze Wiederholungen, höchstens die halbe Pause
function zeigezeit(x) {
  const takt = taktstand(), eine = takt ? schlaegeProWdh(x.id, FILM[wer()][x.id][6], takt.sl) * takt.sl : TEMPO[x.id] || 3.1;
  return eine * Math.max(1, Math.min(3, Math.floor(x.dauer * 0.5 / eine)));
}
function person() {
  const x = L.p[L.i], r = rolle(x), c = player.querySelector('canvas'), id = r === 'trinkt' ? 'trinken' : x.id;
  c.dataset.steht = r === 'steht' ? '1' : '';
  if (c.dataset.id !== id) {
    const neu = id !== 'trinken' && r !== 'steht'; // neue Übung kommt von der Seite, sonst nur weich überblenden
    c.dataset.id = id;
    player.querySelector('.szene').setAttribute('aria-label', r === 'trinkt' ? 'Pause: Person trinkt Wasser' : UEBUNGEN[id].name);
    huepf(player.querySelector('.szene .vorn'), { opacity: 0, transform: neu ? 'translateX(28px)' : 'none' });
  }
  if (L.rolle !== r) { L.rolle = r; if (r === 'trinkt' || r === 'zeigt') $('#tipp').textContent = tipp(x, UEBUNGEN[x.id]); }
  spiegeln();
}
// Bei Übungen je Seite zeigt die Person in der zweiten Hälfte die andere Seite
function spiegeln() {
  const x = L.p[L.i];
  player.querySelector('canvas').dataset.spiegel = x.typ === 'arbeit' && L.halb ? '1' : '';
}
function tipp(x, u) {
  if (x.typ === 'warm' || x.typ === 'bereit') return '';
  if (x.typ === 'pause') return rolle(x) === 'zeigt' ? 'So geht die neue Übung' : x.satz === 1 ? (u.band || u.muskeln) : `Satz ${x.satz} von ${x.von}. Trink einen Schluck!`;
  return L.halb ? 'Jetzt die andere Seite' : u.seite && x.dauer ? 'Erst eine Seite, zur Hälfte wechseln' : u.schritte[Math.min(x.satz, u.schritte.length - 1)];
}
function uhr() {
  const x = L.p[L.i], el = $('#uhr'), u = UEBUNGEN[x.id];
  if (!el) return;
  setzeRing(player, x.dauer ? L.rest / Math.max(x.dauer, L.rest) : 1);
  if (!x.dauer) { el.innerHTML = `${esc(wdhZiel(u).replace(/ .*/, ''))}<small>${/Sek/.test(u.wdh) ? 'Sekunden' : 'Wiederholungen'}</small>`; el.classList.remove('ende'); return; }
  const s = Math.ceil(L.rest), text = s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s);
  if (el.textContent === text) return;
  el.textContent = text; el.classList.toggle('ende', s <= 3);
  if (s <= 3) huepf(el, { opacity: 1, transform: 'scale(1.16)' });
}
function tick() {
  if (!L || !L.p) return;
  const jetzt = Date.now(), dt = (jetzt - L.uhr) / 1000;
  L.uhr = jetzt;
  if (!L.lauf) return;
  if (dt > 8) { L.lauf = false; phase(); toast('Pausiert, weil der Bildschirm aus war.'); return; }
  const x = L.p[L.i];
  L.aktiv += dt; L.seit += dt;
  if (!x.dauer) return;
  L.rest -= dt;
  musikPruefen();
  if (x.typ === 'arbeit' && UEBUNGEN[x.id].seite && !L.halb && L.rest <= x.dauer / 2) {
    L.halb = true; spiegeln(); klang('seite'); sag('Seite wechseln'); $('#tipp').textContent = tipp(x, UEBUNGEN[x.id]); huepf($('#tipp'));
  }
  if (L.rest <= 0) { if (x.typ === 'arbeit') L.geschafft[x.id] = (L.geschafft[x.id] || 0) + 1; return wechsle(1, true); }
  person();
  const s = Math.ceil(L.rest);
  if (s !== L.sek) { L.sek = s; if (s <= 3) klang('zaehl'); }
  uhr();
}
function schliesse() {
  clearInterval(takt); takt = 0; L = null; musikAus();
  try { wach?.release(); } catch { /* schon frei */ }
  try { window.speechSynthesis?.cancel(); } catch { /* keine Ansage */ }
  player.close(); zeichne();
}
function fertig() {
  L.lauf = false; clearInterval(takt); takt = 0; musikAus(1.2);
  const ids = Object.keys(L.geschafft);
  L.gefuehl = Object.fromEntries(ids.map(i => [i, 'passt']));
  if (!ids.length) { schreib('fitness.lauf', null); toast('Kein Satz geschafft, deshalb nichts gespeichert.'); return schliesse(); }
  player.classList.remove('ruhe');
  klang('fertig'); sag('Geschafft');
  const funken = ruhig.matches ? '' : Array.from({ length: 22 }, (_, i) => `<i style="--w:${i * 360 / 22 + i % 3 * 7}deg;--d:${120 + i * 37 % 90}px;--f:${BAND_FARBE[i % 4]};animation-delay:${520 + i % 5 * 30}ms"></i>`).join('');
  const haken = `<g class="haken" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="195" cy="290" r="82" fill="#ffc760"/><path d="M155 293l29 28 54-60" stroke="#3a0a10" stroke-width="18" pathLength="100"/></g>`;
  player.innerHTML = `<div class="fertig"><div class="feier"><div class="rundbox">${fenster(L.ort, haken)}${funken}</div><h1>Geschafft!</h1><p>${Math.max(1, Math.round(L.aktiv / 60))} Min., ${Object.values(L.geschafft).reduce((a, b) => a + b, 0)} von ${L.ids.length * L.v.saetze} Sätzen.</p></div>
    <div class="blatt in"><h2>Wie war es?</h2>
    ${ids.map(id => `<div class="karteix"><h3>${UEBUNGEN[id].name}${gewichtText(id) ? ', ' + gewichtText(id) : ''}</h3><div class="seg breit" role="group" aria-label="${UEBUNGEN[id].name}">${['leicht', 'passt', 'schwer'].map(v => `<button data-do="gefuehl" data-id="${id}" data-v="${v}" aria-pressed="${v === 'passt'}">${v === 'passt' ? 'Passt' : v === 'leicht' ? 'Leicht' : 'Schwer'}</button>`).join('')}</div></div>`).join('')}
    <p class="mut">War eine Übung zweimal hintereinander leicht, stellt die App beim nächsten Mal mehr Gewicht oder ein stärkeres Band ein.</p>
    <button class="btn" data-do="speichern">Training speichern</button></div></div>`;
  player.scrollTop = 0; setTimeout(() => setzeRing(player, 1), 60);
}
function speichern() {
  const ex = Object.keys(L.geschafft).map(id => ({ id, s: L.geschafft[id], g: gewichtText(id), f: L.gefuehl[id] }));
  const hoch = [], m = verlaeufe();
  const rekorde = ex.filter(e => m.has(e.id) && alsZahl(e.g) > bestes(e.id, m)).map(e => `${UEBUNGEN[e.id].name} ${e.g.replace(' ', '\u00a0')}`);
  neues = rekorde.length ? [`${rekorde.length > 1 ? 'Neue Rekorde' : 'Neuer Rekord'}: ${rekorde.join(', ')}`] : [];
  logDazu({ id: 'log-' + Date.now(), ts: Date.now(), w: L.w, ort: L.ort, kurz: L.kurz, min: Math.max(1, Math.round(L.aktiv / 60)), ex });
  for (const e of ex) {
    if (gewicht(e.id) === undefined) continue;
    S.leicht[e.id] = e.f === 'leicht' ? (S.leicht[e.id] || 0) + 1 : 0;
    if (S.leicht[e.id] >= 2) { const v = gewicht(e.id); gewichtStep(e.id, 1); S.leicht[e.id] = 0; if (gewicht(e.id) !== v) hoch.push(`${UEBUNGEN[e.id].name} ${gewichtText(e.id).replace(' ', '\u00a0')}`); }
  }
  if (!L.kurz) S.letztes = L.w;
  const weiter = planWeiter();
  if (weiter) neues.push(weiter);
  if (hoch.length) neues.push('Nächstes Mal schwerer: ' + hoch.join(', '));
  S.heute.tausch = {};
  sichern(); schreib('fitness.lauf', null);
  schliesse(); geh('verlauf');
  toast('Training gespeichert.');
}

// ---------- Aktionen ----------
const TU = {
  ...FRAGE_TU,
  geh: d => { if (location.hash === '#' + d.v) geh(d.v); else location.hash = d.v; },
  ort: d => { if (heute().ort === d.v) return; uebergang('ort', () => { heute().ort = d.v; S.heute.tausch = {}; sichern(); zeichne(); $('#reihe').scrollLeft = 0; }); },
  start: () => starte(false), kurz: () => starte(true), fortsetzen,
  uebung: d => uebungSheet(d.id),
  tausch: d => {
    const ids = uebungenHeute(), alt = UEBUNGEN[ids[d.i]], orig = training(dran(), S.heute.ort)[d.i];
    S.heute.tausch[d.i] = S.heute.tausch[d.i] ? null : UEBUNGEN[orig].partner; sichern(); zeichne(); huepf(document.querySelectorAll('.ueb')[d.i]);
    toast(`${alt.name} getauscht gegen ${UEBUNGEN[uebungenHeute()[d.i]].name}`);
  },
  anderes: d => { heute()[d.v]++; sichern(); zeichne(); huepf($('.gericht.' + d.v)); },
  blaettern: d => { const r = $('#reihe'); r.scrollBy({ left: d.r * r.clientWidth * 0.7, behavior: ruhig.matches ? 'auto' : 'smooth' }); },
  tontest: () => { tonStart(); const an = S.ton; S.ton = true; klang('los'); S.ton = an; toast('Hörst du die Glocke? Sonst ist das Handy lautlos oder leise.'); },
  rezept: d => { portionen = S.personen; rezeptSheet(d.id); },
  port: d => { portionen = S.personen = Math.min(6, Math.max(1, portionen + +d.r)); sichern(); const y = sheet.scrollTop; rezeptSheet(d.id); sheet.scrollTop = y; },
  aufliste: d => {
    for (const [z, g] of REZEPTE.find(r => r.id === d.id).zutaten) {
      const n = zutat(z), viel = g * portionen * S.groesse, da = S.kauf.find(k => k.z === z && k.n === n && !k.ok);
      if (da) da.g += viel; else S.kauf.push({ n, z, g: viel, ok: false });
    }
    sichern(); zeichne(); toast('Zutaten stehen auf der Einkaufsliste.');
  },
  einkauf: einkaufSheet,
  kaufweg: d => { S.kauf.splice(d.i, 1); sichern(); einkaufSheet(); zeichne(); },
  kaufrein: () => { S.kauf = S.kauf.filter(k => !k.ok); sichern(); einkaufSheet(); zeichne(); },
  tag: d => { S.tage[d.v] = { gym: 'home', home: null }[S.tage[d.v]] ?? (S.tage[d.v] ? null : 'gym'); if (+d.v === new Date().getDay() && S.tage[d.v]) { heute().ort = S.tage[d.v]; S.heute.tausch = {}; } sichern(); zeichne(); huepf($(`.tag[data-v="${d.v}"] i`), { opacity: 1, transform: 'scale(.7)' }, 420); },
  modus: d => { S.modus = d.v; sichern(); zeichne(); },
  wer: d => { S.wer = d.v; sichern(); zeichne(); },
  schalter: d => { S[d.v] = !S[d.v]; sichern(); zeichne(); if (S[d.v]) { tonStart(); d.v === 'ton' ? klang('los') : sag('Ansage ist an'); } },
  bib: d => { bibliothek = d.v; zeichne(); },
  mahl: d => { filter.mahl = d.v; filter.da = []; zeichne(); },
  geschmack: d => { S[d.v] = !S[d.v]; sichern(); zeichne(); },
  groesse: d => { S.groesse = +d.v; sichern(); zeichne(); },
  kurve: d => { const x = $('#kurvenwahl').scrollLeft; kurve = d.v; punkt = null; zeichne(); $('#kurvenwahl').scrollLeft = x; huepf($('.kurve .feld')); },
  punkt: d => { punkt = +d.v; zeichne(); document.querySelector(`.kurve [data-v="${d.v}"]`)?.focus({ preventScroll: true }); },
  fil: d => { filter[d.v] = !filter[d.v]; zeichne(); },
  da: d => { filter.da = filter.da.includes(d.v) ? filter.da.filter(z => z !== d.v) : [...filter.da, d.v]; zeichne(); },
  reset: () => { S.veg = S.eiw = false; filter = { mahl: filter.mahl, schnell: false, togo: false, da: [] }; sichern(); zeichne(); },
  gew: d => { gewichtStep(d.id, +d.r); document.querySelectorAll(`[data-stepper="${d.id}"] b`).forEach(b => b.textContent = gewichtText(d.id)); if (!player.open) zeichne(); },
  logweg: d => {
    const l = LOGS.find(x => x.id === d.id); logWeg(d.id); zeichne(); toast('Training gelöscht. ');
    const b = document.createElement('button'); b.textContent = 'Rückgängig'; b.style.cssText = 'text-decoration:underline;font-weight:800;pointer-events:auto;min-height:32px';
    b.onclick = () => { logZurueck(l); zeichne(); toastEl.classList.remove('an'); b.remove(); }; toastEl.append(b);
  },
  zu: () => sheet.close(),
  // Player
  stopp: () => { L.lauf = !L.lauf; L.uhr = Date.now(); tonStart(); $('#haupt').textContent = L.lauf ? 'Pause' : 'Weiter'; merke(); plane(true); },
  satz: () => { const x = L.p[L.i]; L.geschafft[x.id] = (L.geschafft[x.id] || 0) + 1; tonStart(); wechsle(1); },
  vor: d => { L.lauf = true; wechsle(+d.r); },
  mehr: () => { L.rest += 15; uhr(); person(); plane(true); },
  stumm: () => { S.ton = !S.ton; sichern(); tonKnopf(); if (plan) plan.toene.gain.value = S.ton ? 1 : 0; klang('satz'); },
  musikfeld,
  musik: d => {
    S.musik = d.v; sichern(); sitzung(musikAn());
    if (L) { tonStart(); plane(true); return musikKnoepfe(); }
    zeichne();
    if (STILE[d.v]) hoerprobe(d.v, musikKnoepfe).then(musikKnoepfe); else probeAus();
    musikKnoepfe();
  },
  musiklaut: d => { S.musiklaut = d.v; sichern(); musikLautstaerke(); musikKnoepfe(); },
  beenden: () => {
    if (player.querySelector('.decke')) return;
    L.lauf = false; merke(); plane(true);
    const e = document.createElement('div'); e.className = 'decke';
    e.innerHTML = `<h2>Training beenden?</h2><button class="btn" data-do="zurueckins">Weiter trainieren</button><button class="btn zwei" data-do="abschluss">Beenden und speichern</button><button class="btn zwei" data-do="spaeter">Später fortsetzen</button><button class="btn zwei" data-do="verwerfen">Verwerfen</button>`;
    player.append(e); e.querySelector('button').focus();
  },
  zurueckins: () => { player.querySelector('.decke').remove(); L.lauf = true; L.uhr = Date.now(); phase(); },
  abschluss: () => fertig(),
  spaeter: () => schliesse(),
  verwerfen: () => { schreib('fitness.lauf', null); schliesse(); },
  gefuehl: d => { L.gefuehl[d.id] = d.v; player.querySelectorAll(`[data-do=gefuehl][data-id="${d.id}"]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === d.v)); },
  speichern
};

document.addEventListener('click', e => {
  if (e.target === sheet) return sheet.close();
  const b = e.target.closest('[data-do]');
  if (L && audio && audio.state !== 'running') tonStart(); // nach Anruf oder Sperre weckt jeder Tipp den Ton
  if (player.querySelector('.mfeld') && !e.target.closest('.mfeld') && b?.dataset.do !== 'musikfeld') musikfeld();
  if (b) TU[b.dataset.do]?.(b.dataset);
});
document.addEventListener('change', e => {
  const o = e.target.dataset;
  if (o.opt) { S[o.opt] = +e.target.value; sichern(); zeichne(); }
  if (o.kauf) { S.kauf[o.kauf].ok = e.target.checked; sichern(); zeichne(); einkaufSheet(); }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const t = $('#kauftext').value.trim();
  if (t) { S.kauf.push({ n: t, ok: false }); sichern(); einkaufSheet(); zeichne(); $('#kauftext').focus(); }
});
player.addEventListener('cancel', e => { e.preventDefault(); if (L?.gefuehl) return; if (L) TU.beenden(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (L?.lauf) wachHalten(); if (!L && !sheet.open && !startEl.open && S.heute.k !== tagKey()) zeichne(); } });
addEventListener('hashchange', () => geh(location.hash.slice(1)));

// Personen bewegen. Die Uhr steht, solange das Training pausiert.
let letzterZug = 0, lebenszeit = 0;
function bewege(t) {
  requestAnimationFrame(bewege);
  const takt = player.open ? taktstand() : null;
  if (!(L && player.open && !L.lauf)) lebenszeit += Math.min(t - letzterZug, 100) / 1000;
  letzterZug = t;
  const wo = player.open ? player : startEl.open ? startEl : sheet.open ? sheet : scrollY < innerHeight ? main : null;
  for (const c of wo?.querySelectorAll('.vorn canvas') || []) male(c, lebenszeit, ruhig.matches, takt);
}

heute();
ansicht = ANSICHT[location.hash.slice(1)] ? location.hash.slice(1) : 'heute';
zeichne();
document.body.classList.add('auftritt'); // einmaliger Einstieg: Fenster öffnet sich, Titel steigt auf
setTimeout(() => document.body.classList.remove('auftritt'), 1600);
requestAnimationFrame(bewege);
// Beim ersten Mal kommen die Fragen von selbst, aber erst, wenn klar ist, dass im Konto noch kein Plan liegt
function vielleichtFragen() {
  if (S.profil || S.spaeter || A || L || sheet.open || ansicht !== 'heute' || lies('fitness.lauf', null)) return;
  startOeffnen();
}
Promise.race([cloudStart(() => {
  if (A && S.profil && !A.nr) startSchliessen();
  if (!player.open && !sheet.open && !startEl.open) zeichne();
}), new Promise(r => setTimeout(r, 3000))]).then(vielleichtFragen);
