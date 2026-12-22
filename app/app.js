'use strict';

const $ = q => document.querySelector(q);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ruhig = matchMedia('(prefers-reduced-motion: reduce)');
const TAGE = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
const ORT = { gym: 'Gym', home: 'Zuhause' };
const MUSTER = { A: 'Ganzkörper A', B: 'Ganzkörper B' };
const tagKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const I = {
  heute: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>', plan: '<path d="M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12"/>',
  rezepte: '<path d="M7 3v7a3 3 0 0 0 3 0V3M8.500 11v10M17 3c-3 3-3 8 0 9v9"/>', verlauf: '<path d="M4 20V11M10 20V4M16 20v-6M21 20H2"/>',
  tausch: '<path d="M4 8h14l-4-4M20 16H6l4 4"/>', zu: '<path d="M6 6l12 12M18 6 6 18"/>', weiter: '<path d="M6 5l9 7-9 7zM19 5v14"/>', zurueck: '<path d="M18 5l-9 7 9 7zM5 5v14"/>',
  tonan: '<path d="M4 9v6h4l5 4V5L8 9zM17 9a4 4 0 0 1 0 6M19.500 6a8 8 0 0 1 0 12"/>', tonaus: '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>',
  gym: '<path d="M8 9 9 4h6l1 5"/><circle cx="12" cy="14.500" r="6.500"/>', home: '<path d="M3 11l9-8 9 8M6 9v11h12V9"/>', frei: '<path d="M8 12h8"/>', muell: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', neu: '<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>'
};
const ico = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;

// ---------- Tagesstand ----------
function heute() {
  const k = tagKey();
  if (S.heute.k !== k) S.heute = { k, ort: S.tage[new Date().getDay()] || S.heute.ort || 'gym', tausch: {}, f: 0, a: 0 };
  return S.heute;
}
const dran = () => S.letztes === 'A' ? 'B' : 'A';
function uebungenHeute() {
  const h = heute();
  return TRAININGS[dran()][h.ort].map((id, i) => h.tausch[i] || id);
}
function gewicht(id) {
  const u = UEBUNGEN[id];
  return S.gewicht[id] ?? u.start;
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
function ablauf(ids, kurz) {
  const zeit = S.modus === 'zeit' || kurz, arbeit = kurz ? 40 : S.arbeit, pause = kurz ? 20 : S.pause, saetze = 3;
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
function werte(r, portionen = 1) {
  let k = 0, e = 0;
  for (const [z, g] of r.zutaten) { k += LEBENSMITTEL[z][1] * g / 100; e += LEBENSMITTEL[z][2] * g / 100; }
  return { kcal: Math.round(k * portionen / 5) * 5, eiw: Math.round(e * portionen) };
}
function menge(z, g) {
  const st = LEBENSMITTEL[z][3];
  if (!st) return Math.round(g) + (z === 'milch' ? ' ml' : ' g');
  const n = Math.round(g / st * 10) / 10;
  return String(n).replace('.', ',') + ' Stück';
}
function vorschlag(mahl) {
  const liste = REZEPTE.filter(r => r.mahl === mahl && (!S.veg || r.veg));
  const t = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  return liste[(t + heute()[mahl]) % liste.length];
}
function gericht(r) {
  const w = werte(r);
  return `<button class="gericht" data-do="rezept" data-id="${r.id}"><span class="bild">${dish(r)}</span><span><h3>${r.name}</h3><span class="sm mut">${r.min} Min.${r.togo ? ', zum Mitnehmen' : ''}</span><span class="sm werte">${w.kcal} kcal, ${w.eiw} g Eiweiß</span></span></button>`;
}

// ---------- Ansichten ----------
let ansicht = 'heute', filter = { mahl: 'f', schnell: false, togo: false, da: [] }, bibliothek = 'gym';

const segOrt = (ort, tu, cls = '') => `<div class="seg ${cls}" role="group" aria-label="Ort">${['gym', 'home'].map(o => `<button data-do="${tu}" data-v="${o}" aria-pressed="${ort === o}">${ORT[o]}</button>`).join('')}</div>`;

const ANSICHT = {
  heute() {
    const h = heute(), ids = uebungenHeute(), voll = ablauf(ids), laeuft = lies('fitness.lauf', null);
    const d = new Date(), geplant = S.tage[d.getDay()], fertig = LOGS.some(l => tagKey(new Date(l.ts)) === h.k);
    const offen = laeuft && Date.now() - laeuft.at < 6 * 36e5;
    return `<div class="feld"><div class="hero in">
      <div class="top"><span class="meta">${d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</span>${segOrt(h.ort, 'ort')}</div>
      <h1>${MUSTER[dran()]}</h1>
      <p class="meta">${ids.length} Übungen, etwa ${minuten(voll)} Minuten<br>${fertig ? 'Heute schon trainiert. Stark!' : geplant ? 'Heute ist Trainingstag.' : 'Heute ist frei. Du kannst trotzdem trainieren.'}</p>
      ${figure(ids[0], 0, 'lebt')}
      <div class="row start">${offen ? '<button class="btn" data-do="fortsetzen">Weitermachen</button>' : ''}<button class="btn ${offen ? 'zwei' : ''}" data-do="start">${offen ? 'Neu starten' : 'Training starten'}</button><button class="btn zwei" data-do="kurz">Kurz: ${minuten(ablauf(kurzIds(ids), true))} Min.</button></div>
    </div></div>
    <section class="in"><h2>Deine Übungen</h2><ul class="liste">${ids.map((id, i) => {
      const u = UEBUNGEN[id];
      return `<li class="ueb" data-ort="${u.ort}"><button data-do="uebung" data-id="${id}"><span class="thumb">${figure(id, 1)}</span><span><h3>${u.name}</h3><span class="sm mut">${u.art}${gewichtText(id) ? ', ' + gewichtText(id) : ''}</span></span></button><button class="ico" data-do="tausch" data-i="${i}" aria-label="${u.name} tauschen gegen ${UEBUNGEN[u.partner].name}">${ico('tausch')}</button></li>`;
    }).join('')}</ul><p class="sm mut" style="padding-top:10px">Die Pfeile tauschen eine Übung gegen ihren Partner mit ${h.ort === 'gym' ? 'Band' : 'Kettlebell'}.</p></section>
    <section class="in"><h2>Essen für heute</h2><div class="essen">${['f', 'a'].map(m => `<div><div class="kopf"><h3>${m === 'f' ? 'Frühstück' : 'Abendessen'}</h3><button class="btn leise klein" data-do="anderes" data-v="${m}">Anderes</button></div>${gericht(vorschlag(m))}</div>`).join('')}</div></section>`;
  },

  plan() {
    const t = new Date().getDay();
    const wahl = (key, werteListe, einheit) => `<select id="opt-${key}" data-opt="${key}">${werteListe.map(v => `<option value="${v}" ${S[key] === v ? 'selected' : ''}>${v} ${einheit}</option>`).join('')}</select>`;
    const an = (key, text) => `<div class="opt"><span id="l-${key}"><b>${text}</b></span><button class="schalter" role="switch" aria-checked="${S[key]}" aria-labelledby="l-${key}" data-do="schalter" data-v="${key}"></button></div>`;
    return `<div class="in"><div class="seite"><h1>Dein Plan</h1><p class="mut">Tippe auf einen Tag: Gym, Zuhause oder frei.</p></div>
    <section><div class="woche">${[1, 2, 3, 4, 5, 6, 0].map(d => { const o = S.tage[d]; return `<button class="tag ${o || ''} ${d === t ? 'heute' : ''}" data-do="tag" data-v="${d}" aria-label="${TAGE[d]}: ${ORT[o] || 'frei'}">${TAGE[d]}${ico(o || 'frei')}<small>${o === 'home' ? 'Haus' : ORT[o] || 'frei'}</small></button>`; }).join('')}</div>
    <p class="sm mut" style="padding-top:14px">Ganzkörper A und B wechseln sich ab. Die WHO empfiehlt Krafttraining an mindestens 2 Tagen pro Woche.</p></section>
    <section><h2>Timer</h2>
      <div class="opt"><b>Ablauf</b><div class="seg hell" role="group">${[['zeit', 'Nach Zeit'], ['wdh', 'Nach Wiederholungen']].map(([v, n]) => `<button data-do="modus" data-v="${v}" aria-pressed="${S.modus === v}">${n}</button>`).join('')}</div></div>
      ${S.modus === 'zeit' ? `<div class="opt"><label for="opt-arbeit"><b>Übungszeit pro Satz</b></label>${wahl('arbeit', [30, 40, 50, 60], 'Sek.')}</div>` : ''}
      <div class="opt"><label for="opt-pause"><b>Pause zwischen den Sätzen</b></label>${wahl('pause', [20, 30, 45, 60, 90, 120], 'Sek.')}</div>
      ${an('ton', 'Signaltöne')}${an('stimme', 'Übungen ansagen')}</section>
    <section><div class="kopf"><h2>Alle Übungen</h2>${segOrt(bibliothek, 'bib', 'hell')}</div><div class="gitter" data-ort="${bibliothek}">${Object.entries(UEBUNGEN).filter(([, u]) => u.ort === bibliothek).map(([id, u]) => `<button class="karte" data-do="uebung" data-id="${id}"><span class="thumb">${figure(id, 1)}</span><span><b>${u.name}</b><br><span class="sm mut">${u.art}</span></span></button>`).join('')}</div></section></div>`;
  },

  rezepte() {
    const mahl = REZEPTE.filter(r => r.mahl === filter.mahl);
    const passt = mahl.filter(r => (!S.veg || r.veg) && (!filter.schnell || r.min <= 10) && (!filter.togo || r.togo) && filter.da.every(z => r.zutaten.some(x => x[0] === z)));
    const vorrat = filter.mahl === 'f' ? ['skyr', 'quark', 'ei', 'hafer', 'brot', 'banane', 'huettenkaese'] : ['kartoffeln', 'quark', 'linsen', 'haehnchen', 'lachs', 'tofu', 'brot', 'thunfisch'];
    const chip = (an, tu, v, n) => `<button class="chip" aria-pressed="${an}" data-do="${tu}" data-v="${v}">${n}</button>`;
    const offen = S.kauf.filter(k => !k.ok).length;
    return `<div class="in"><div class="seite kopf" style="display:flex"><h1>Rezepte</h1><button class="btn dunkel klein" data-do="einkauf">Einkaufsliste${offen ? ` (${offen})` : ''}</button></div>
    <div class="seg hell" role="group" aria-label="Mahlzeit">${[['f', 'Frühstück'], ['a', 'Abendessen']].map(([v, n]) => `<button data-do="mahl" data-v="${v}" aria-pressed="${filter.mahl === v}">${n}</button>`).join('')}</div>
    <section><div class="chips">${chip(S.veg, 'veg', '', 'Vegetarisch')}${chip(filter.schnell, 'fil', 'schnell', 'Bis 10 Min.')}${chip(filter.togo, 'fil', 'togo', 'Zum Mitnehmen')}</div></section>
    <section style="padding-top:18px"><h3 style="margin-bottom:10px">Was hast du da?</h3><div class="chips">${vorrat.map(z => chip(filter.da.includes(z), 'da', z, LEBENSMITTEL[z][0].replace(/ \(.*| natur| \d.*|filet/g, '').replace('Zarte ', ''))).join('')}</div></section>
    <section><div class="essen" id="rezepte">${passt.map(gericht).join('') || `<div class="leer"><h3>Dazu passt kein Rezept.</h3><button class="btn dunkel klein" data-do="reset">Filter löschen</button></div>`}</div>
    <p class="sm mut" style="padding-top:16px">kcal und Eiweiß sind pro Portion aus Durchschnittswerten berechnet und gerundet. Bei Allergien immer die Packung prüfen.</p></section></div>`;
  },

  verlauf() {
    const montag = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
    const jetzt = montag(Date.now()), wochen = Array.from({ length: 8 }, (_, i) => { const a = new Date(jetzt); a.setDate(a.getDate() - 7 * (7 - i)); return { a, min: 0, n: 0 }; });
    for (const l of LOGS) { const m = montag(l.ts).getTime(), w = wochen.find(w => w.a.getTime() === m); if (w) { w.min += l.min; w.n++; } }
    let serie = 0;
    for (let i = 7; i >= 0; i--) { if (wochen[i].n) serie++; else if (i < 7) break; }
    const ziel = Object.values(S.tage).filter(Boolean).length, max = Math.max(30, ...wochen.map(w => w.min));
    if (!LOGS.length) return `<div class="in"><div class="seite"><h1>Verlauf</h1></div><section><div class="leer"><h2>Hier steht bald dein erstes Training.</h2><p>Nach jedem Training siehst du Minuten, Gewichte und wie leicht es dir fiel.</p><button class="btn dunkel" data-do="geh" data-v="heute">Zum heutigen Training</button></div></section></div>`;
    return `<div class="in"><div class="seite"><h1>Verlauf</h1></div>
    <section class="zahlen"><div><b>${wochen[7].n}${ziel ? '/' + ziel : ''}</b>diese Woche</div><div><b>${serie}</b>${serie === 1 ? 'Woche' : 'Wochen'} in Folge</div><div><b>${LOGS.length}</b>Trainings gesamt</div></section>
    <section><h2>Minuten pro Woche</h2><div class="balken">${wochen.map(w => `<div>${w.min || ''}<i style="height:${w.min / max * 82}%"></i></div>`).join('')}</div><div class="kw">${wochen.map(w => `<span>${w.a.getDate()}.${w.a.getMonth() + 1}.</span>`).join('')}</div></section>
    <section><h2>Trainings</h2><ul class="liste" id="logs">${LOGS.slice(0, 60).map(l => `<li class="eintrag"><div><h3>${new Date(l.ts).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' })}, ${l.kurz ? 'Kurzversion' : MUSTER[l.w] || 'Training'}</h3><p class="sm mut">${ORT[l.ort] || ''}, ${Number(l.min)} Min. ${l.ex.filter(e => UEBUNGEN[e.id]).map(e => `${UEBUNGEN[e.id].name}${e.g ? ' ' + esc(e.g) : ''}`).join(', ')}</p></div><button class="ico" data-do="logweg" data-id="${esc(l.id)}" aria-label="Training löschen">${ico('muell')}</button></li>`).join('')}</ul></section></div>`;
  }
};

function zeichne() {
  const y = scrollY;
  document.body.dataset.ort = heute().ort;
  $('meta[name=theme-color]').content = heute().ort === 'gym' ? '#d63420' : '#1f57d6';
  $('#main').innerHTML = ANSICHT[ansicht]();
  $('#nav').innerHTML = [['heute', 'Heute'], ['plan', 'Plan'], ['rezepte', 'Rezepte'], ['verlauf', 'Verlauf']].map(([v, n]) => `<button data-do="geh" data-v="${v}" ${ansicht === v ? 'aria-current="page"' : ''}>${ico(v)}${n}</button>`).join('');
  scrollTo(0, y);
}
function geh(v) {
  ansicht = ANSICHT[v] ? v : 'heute';
  zeichne(); scrollTo(0, 0);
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
  zeigeSheet(`<div class="bilder"><div>${figure(id, 0)}Start</div><div>${figure(id, 1)}Ende</div></div><div class="txt">
    <div><h2>${u.name}</h2><p class="mut">${u.muskeln}</p></div>
    <p><b>3 Sätze mit ${u.wdh}${/Sek|Seite/.test(u.wdh) ? '' : ' Wiederholungen'}${u.seite && !/Seite/.test(u.wdh) ? ' je Seite' : ''}</b>${u.band ? '<br>' + u.band : ''}</p>
    ${stepper(id) ? `<div class="row"><span>${u.ort === 'gym' ? 'Dein Gewicht' : 'Dein Band'}</span>${stepper(id)}</div>` : ''}
    <ol class="schritte">${u.schritte.map(s => `<li><span>${s}</span></li>`).join('')}</ol>
    <p class="achtung"><b>Häufiger Fehler:</b> ${u.fehler}</p>
    ${u.hinweis ? `<p><b>Wichtig:</b> ${u.hinweis}</p>` : ''}
    <p class="sm mut">Partner ${u.ort === 'gym' ? 'mit Band' : 'mit Kettlebell'}: <button data-do="uebung" data-id="${u.partner}" style="text-decoration:underline;font-weight:700;min-height:44px">${UEBUNGEN[u.partner].name}</button><br>Zum Nachlesen: <a href="${u.quelle[1]}" target="_blank" rel="noopener">${u.quelle[0]}</a></p></div>`, u.ort);
}
let portionen = 1;
function rezeptSheet(id) {
  const r = REZEPTE.find(x => x.id === id), w = werte(r);
  zeigeSheet(`<div class="teller">${dish(r)}</div><div class="txt">
    <div><h2>${r.name}</h2><p class="mut">${r.min} Min.${r.warten ? ' ' + r.warten : ''}${r.veg ? ', vegetarisch' : ''}${r.togo ? ', zum Mitnehmen' : ''}</p></div>
    <p class="werte">Pro Portion: ${w.kcal} kcal, ${w.eiw} g Eiweiß</p>
    <div class="row"><span class="stepper"><button data-do="port" data-id="${id}" data-r="-1" aria-label="Weniger Portionen" ${portionen < 2 ? 'disabled' : ''}>−</button><b>${portionen} ${portionen === 1 ? 'Portion' : 'Portionen'}</b><button data-do="port" data-id="${id}" data-r="1" aria-label="Mehr Portionen" ${portionen > 5 ? 'disabled' : ''}>+</button></span></div>
    <div>${r.zutaten.map(([z, g]) => `<div class="zutat"><span>${LEBENSMITTEL[z][0]}</span><b>${menge(z, g * portionen)}</b></div>`).join('')}${r.extra ? `<p class="sm mut" style="padding-top:10px">Dazu: ${r.extra}</p>` : ''}</div>
    <button class="btn" data-do="aufliste" data-id="${id}">Auf die Einkaufsliste</button>
    <ol class="schritte">${r.schritte.map(s => `<li><span>${s}</span></li>`).join('')}</ol>
    <p class="sm mut">Allergene: ${r.allergene}. Packungen bitte prüfen.</p></div>`);
}
function einkaufSheet() {
  zeigeSheet(`<div class="txt" style="padding-top:26px"><h2>Einkaufsliste</h2>
    <div>${S.kauf.map((k, i) => `<div class="kauf"><label><input type="checkbox" id="kauf-${i}" data-kauf="${i}" ${k.ok ? 'checked' : ''}><span>${esc(k.n)}${k.z ? ' <b>' + menge(k.z, k.g) + '</b>' : ''}</span></label><button class="ico" data-do="kaufweg" data-i="${i}" aria-label="${esc(k.n)} entfernen">${ico('zu')}</button></div>`).join('') || '<p class="mut">Noch leer. Öffne ein Rezept und tippe auf „Auf die Einkaufsliste“.</p>'}
    <form class="neu" id="kaufneu"><input id="kauftext" maxlength="60" placeholder="Etwas hinzufügen" aria-label="Etwas hinzufügen" autocomplete="off"><button class="btn dunkel klein">Dazu</button></form></div>
    ${S.kauf.some(k => k.ok) ? '<button class="btn leise klein" data-do="kaufrein">Abgehakte entfernen</button>' : ''}</div>`);
}

// ---------- Ton und Ansage ----------
let audio;
function tonStart() { try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { audio = null; } }
function ton(hz, sek = 0.12) {
  if (!S.ton || !audio) return;
  try {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.frequency.value = hz; g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + sek);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + sek);
  } catch { /* ohne Ton weiter */ }
}
function sag(t) {
  if (!S.stimme || !window.speechSynthesis) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'de-DE'; speechSynthesis.speak(u); } catch { /* ohne Ansage weiter */ }
}
let wach = null;
async function wachHalten() { try { wach = await navigator.wakeLock?.request('screen'); } catch { wach = null; } }

// ---------- Trainings-Player ----------
const player = $('#player');
let L = null; // laufendes Training
let takt = 0;

function starte(kurz) {
  const h = heute(), ids = kurz ? kurzIds(uebungenHeute()) : uebungenHeute();
  L = { ids, kurz: !!kurz, w: dran(), ort: h.ort, p: ablauf(ids, kurz), i: 0, rest: 10, aktiv: 0, geschafft: {} };
  oeffne();
}
function oeffne() {
  tonStart(); wachHalten();
  player.dataset.ort = L.ort;
  if (!player.open) player.showModal();
  L.lauf = true; L.t = performance.now(); L.uhr = Date.now();
  phase(); clearInterval(takt); takt = setInterval(tick, 100);
}
function merke() { const { p, lauf, t, uhr, ...r } = L; schreib('fitness.lauf', { ...r, modus: S.modus, arbeit: S.arbeit, pause: S.pause, at: Date.now() }); }
function fortsetzen() {
  const g = lies('fitness.lauf', null);
  if (!g) return zeichne();
  L = { ...g };
  const alt = { modus: S.modus, arbeit: S.arbeit, pause: S.pause };
  Object.assign(S, { modus: g.modus, arbeit: g.arbeit, pause: g.pause });
  L.p = ablauf(L.ids, L.kurz);
  Object.assign(S, alt);
  oeffne();
}
function wechsle(r) {
  const n = L.i + r;
  if (n < 0) return;
  if (n >= L.p.length) return fertig();
  L.i = n; L.rest = L.p[n].dauer; L.halb = false; L.sek = null;
  phase(true);
}
function phase(neu) {
  const x = L.p[L.i], u = UEBUNGEN[x.id], ruhe = x.typ === 'pause' || x.typ === 'bereit';
  player.classList.toggle('pause-phase', ruhe);
  if (neu) {
    if (x.typ === 'arbeit' || x.typ === 'warm') { ton(880, 0.35); } else ton(440, 0.35);
    sag(x.typ === 'pause' ? (x.satz === 1 ? 'Pause. Danach ' + u.name : 'Pause') : x.typ === 'arbeit' && x.satz > 1 ? 'Los' : u.name);
  }
  merke();
  const titel = x.typ === 'bereit' ? 'Gleich geht es los' : x.typ === 'pause' ? 'Pause, danach' : x.typ === 'warm' ? 'Aufwärmen' : `Satz ${x.satz} von ${x.von}`;
  const info = x.typ === 'pause' ? (stepper(x.id) || '') + `<button class="btn zwei klein" data-do="mehr">+15 Sek.</button>` : x.typ === 'arbeit' ? `<span>${x.dauer ? gewichtText(x.id) || u.muskeln : 'Ziel: ' + u.wdh + (u.seite && !/Seite/.test(u.wdh) ? ' je Seite' : '')}</span>` : `<span>${u.text || ''}</span>`;
  const bahn = L.p.reduce((a, q, i) => { const k = q.e === undefined ? -1 : q.e; (a[k + 1] ??= []).push(i); return a; }, []);
  player.innerHTML = `<div class="play">
    <div class="ptop"><button class="ico" data-do="beenden" aria-label="Training beenden">${ico('zu')}</button><b>${titel}</b><button class="ico" data-do="stumm" aria-label="${S.ton ? 'Ton ausschalten' : 'Ton einschalten'}">${ico(S.ton ? 'tonan' : 'tonaus')}</button></div>
    <div class="bahn" aria-hidden="true">${bahn.map(b => `<i><b style="width:${Math.max(0, Math.min(1, (L.i - b[0]) / b.length)) * 100}%"></b></i>`).join('')}</div>
    ${figure(x.id, 0, 'lebt')}
    <div class="pname"><h2>${u.name}</h2><p id="tipp">${tipp(x, u)}</p></div>
    <div><div class="uhr" id="uhr" role="timer"></div><div class="pinfo">${info}</div></div>
    <div class="steuer"><button class="ico" data-do="vor" data-r="-1" aria-label="Zurück">${ico('zurueck')}</button><button class="btn" data-do="${x.dauer ? 'stopp' : 'satz'}" id="haupt">${x.dauer ? (L.lauf ? 'Pause' : 'Weiter') : 'Satz fertig'}</button><button class="ico" data-do="vor" data-r="1" aria-label="Überspringen">${ico('weiter')}</button></div></div>`;
  uhr();
}
function tipp(x, u) {
  if (x.typ === 'warm' || x.typ === 'bereit') return '';
  if (x.typ === 'pause') return x.satz === 1 ? (u.band || u.muskeln) : `Satz ${x.satz} von ${x.von}`;
  return L.halb ? 'Jetzt die andere Seite' : u.seite && x.dauer ? 'Erst eine Seite, zur Hälfte wechseln' : u.schritte[Math.min(x.satz, u.schritte.length - 1)];
}
function uhr() {
  const x = L.p[L.i], el = $('#uhr');
  if (!el) return;
  if (!x.dauer) { el.innerHTML = `${esc(UEBUNGEN[x.id].wdh.replace(/ .*/, ''))}<small>${/Sek/.test(UEBUNGEN[x.id].wdh) ? 'Sekunden' : 'Wiederholungen'}</small>`; return; }
  const s = Math.ceil(L.rest);
  el.textContent = s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : s;
  el.classList.toggle('ende', s <= 3);
}
function tick() {
  if (!L || !L.p) return;
  const jetzt = Date.now(), dt = (jetzt - L.uhr) / 1000;
  L.uhr = jetzt;
  if (!L.lauf) return;
  if (dt > 8) { L.lauf = false; phase(); toast('Pausiert, weil der Bildschirm aus war.'); return; }
  const x = L.p[L.i];
  L.aktiv += dt;
  if (!x.dauer) return;
  L.rest -= dt;
  if (x.typ === 'arbeit' && UEBUNGEN[x.id].seite && !L.halb && L.rest <= x.dauer / 2) {
    L.halb = true; ton(660, 0.2); setTimeout(() => ton(660, 0.2), 250); sag('Seite wechseln'); $('#tipp').textContent = tipp(x, UEBUNGEN[x.id]);
  }
  if (L.rest <= 0) { if (x.typ === 'arbeit') L.geschafft[x.id] = (L.geschafft[x.id] || 0) + 1; return wechsle(1); }
  const s = Math.ceil(L.rest);
  if (s !== L.sek) { L.sek = s; if (s <= 3) ton(600, 0.1); uhr(); }
}
function schliesse() {
  clearInterval(takt); takt = 0; L = null;
  try { wach?.release(); } catch { /* schon frei */ }
  try { window.speechSynthesis?.cancel(); } catch { /* keine Ansage */ }
  player.close(); zeichne();
}
function fertig() {
  L.lauf = false; clearInterval(takt); takt = 0;
  const ids = Object.keys(L.geschafft);
  L.gefuehl = Object.fromEntries(ids.map(i => [i, 'passt']));
  if (!ids.length) { schreib('fitness.lauf', null); toast('Kein Satz geschafft, deshalb nichts gespeichert.'); return schliesse(); }
  player.classList.remove('pause-phase');
  ton(660, 0.2); setTimeout(() => ton(880, 0.4), 220); sag('Geschafft');
  player.innerHTML = `<div class="fertig"><h1>Geschafft!</h1><p class="meta">${Math.max(1, Math.round(L.aktiv / 60))} Min., ${Object.values(L.geschafft).reduce((a, b) => a + b, 0)} von ${L.ids.length * 3} Sätzen. Wie war es?</p>
    ${ids.map(id => `<div class="karteix"><h3>${UEBUNGEN[id].name}${gewichtText(id) ? ', ' + gewichtText(id) : ''}</h3><div class="seg" role="group" aria-label="${UEBUNGEN[id].name}">${['leicht', 'passt', 'schwer'].map(v => `<button data-do="gefuehl" data-id="${id}" data-v="${v}" aria-pressed="${v === 'passt'}">${v === 'passt' ? 'Passt' : v === 'leicht' ? 'Leicht' : 'Schwer'}</button>`).join('')}</div></div>`).join('')}
    <p>War eine Übung zweimal hintereinander leicht, stellt die App beim nächsten Mal mehr Gewicht oder ein stärkeres Band ein.</p>
    <button class="btn" data-do="speichern">Training speichern</button></div>`;
  player.scrollTop = 0;
}
function speichern() {
  const ex = Object.keys(L.geschafft).map(id => ({ id, s: L.geschafft[id], g: gewichtText(id), f: L.gefuehl[id] }));
  const hoch = [];
  logDazu({ id: 'log-' + Date.now(), ts: Date.now(), w: L.w, ort: L.ort, kurz: L.kurz, min: Math.max(1, Math.round(L.aktiv / 60)), ex });
  for (const e of ex) {
    if (gewicht(e.id) === undefined) continue;
    S.leicht[e.id] = e.f === 'leicht' ? (S.leicht[e.id] || 0) + 1 : 0;
    if (S.leicht[e.id] >= 2) { const v = gewicht(e.id); gewichtStep(e.id, 1); S.leicht[e.id] = 0; if (gewicht(e.id) !== v) hoch.push(`${UEBUNGEN[e.id].name}: ${gewichtText(e.id)}`); }
  }
  if (!L.kurz) S.letztes = L.w;
  S.heute.tausch = {};
  sichern(); schreib('fitness.lauf', null);
  schliesse(); geh('verlauf');
  toast(hoch.length ? 'Nächstes Mal schwerer: ' + hoch.join(', ') : 'Training gespeichert.');
}

// ---------- Aktionen ----------
const TU = {
  geh: d => { if (location.hash === '#' + d.v) geh(d.v); else location.hash = d.v; },
  ort: d => { heute().ort = d.v; S.heute.tausch = {}; sichern(); zeichne(); },
  start: () => starte(false), kurz: () => starte(true), fortsetzen,
  uebung: d => uebungSheet(d.id),
  tausch: d => {
    const ids = uebungenHeute(), alt = UEBUNGEN[ids[d.i]], orig = TRAININGS[dran()][S.heute.ort][d.i];
    S.heute.tausch[d.i] = S.heute.tausch[d.i] ? null : UEBUNGEN[orig].partner; sichern(); zeichne();
    toast(`${alt.name} getauscht gegen ${UEBUNGEN[uebungenHeute()[d.i]].name}`);
  },
  anderes: d => { heute()[d.v]++; sichern(); zeichne(); },
  rezept: d => { portionen = 1; rezeptSheet(d.id); },
  port: d => { portionen = Math.min(6, Math.max(1, portionen + +d.r)); const y = sheet.scrollTop; rezeptSheet(d.id); sheet.scrollTop = y; },
  aufliste: d => {
    for (const [z, g] of REZEPTE.find(r => r.id === d.id).zutaten) {
      const da = S.kauf.find(k => k.z === z && !k.ok);
      if (da) da.g += g * portionen; else S.kauf.push({ n: LEBENSMITTEL[z][0], z, g: g * portionen, ok: false });
    }
    sichern(); zeichne(); toast('Zutaten stehen auf der Einkaufsliste.');
  },
  einkauf: einkaufSheet,
  kaufweg: d => { S.kauf.splice(d.i, 1); sichern(); einkaufSheet(); zeichne(); },
  kaufrein: () => { S.kauf = S.kauf.filter(k => !k.ok); sichern(); einkaufSheet(); zeichne(); },
  tag: d => { S.tage[d.v] = { gym: 'home', home: null }[S.tage[d.v]] ?? (S.tage[d.v] ? null : 'gym'); if (+d.v === new Date().getDay() && S.tage[d.v]) { heute().ort = S.tage[d.v]; S.heute.tausch = {}; } sichern(); zeichne(); },
  modus: d => { S.modus = d.v; sichern(); zeichne(); },
  schalter: d => { S[d.v] = !S[d.v]; sichern(); zeichne(); if (S[d.v]) { tonStart(); d.v === 'ton' ? ton(880, 0.3) : sag('Ansage ist an'); } },
  bib: d => { bibliothek = d.v; zeichne(); },
  mahl: d => { filter.mahl = d.v; filter.da = []; zeichne(); },
  veg: () => { S.veg = !S.veg; sichern(); zeichne(); },
  fil: d => { filter[d.v] = !filter[d.v]; zeichne(); },
  da: d => { filter.da = filter.da.includes(d.v) ? filter.da.filter(z => z !== d.v) : [...filter.da, d.v]; zeichne(); },
  reset: () => { S.veg = false; filter = { mahl: filter.mahl, schnell: false, togo: false, da: [] }; sichern(); zeichne(); },
  gew: d => { gewichtStep(d.id, +d.r); document.querySelectorAll(`[data-stepper="${d.id}"] b`).forEach(b => b.textContent = gewichtText(d.id)); if (!player.open) zeichne(); },
  logweg: d => {
    const l = LOGS.find(x => x.id === d.id); logWeg(d.id); zeichne(); toast('Training gelöscht. ');
    const b = document.createElement('button'); b.textContent = 'Rückgängig'; b.style.cssText = 'text-decoration:underline;font-weight:800;pointer-events:auto;min-height:32px';
    b.onclick = () => { logZurueck(l); zeichne(); toastEl.classList.remove('an'); b.remove(); }; toastEl.append(b);
  },
  zu: () => sheet.close(),
  // Player
  stopp: () => { L.lauf = !L.lauf; L.uhr = Date.now(); tonStart(); $('#haupt').textContent = L.lauf ? 'Pause' : 'Weiter'; merke(); },
  satz: () => { const x = L.p[L.i]; L.geschafft[x.id] = (L.geschafft[x.id] || 0) + 1; tonStart(); wechsle(1); },
  vor: d => { L.lauf = true; wechsle(+d.r); },
  mehr: () => { L.rest += 15; uhr(); },
  stumm: d => { S.ton = !S.ton; sichern(); const b = player.querySelector('[data-do=stumm]'); b.innerHTML = ico(S.ton ? 'tonan' : 'tonaus'); b.setAttribute('aria-label', S.ton ? 'Ton ausschalten' : 'Ton einschalten'); },
  beenden: () => {
    if (player.querySelector('.decke')) return;
    L.lauf = false; merke();
    const e = document.createElement('div'); e.className = 'decke';
    e.innerHTML = `<h2>Training beenden?</h2><button class="btn" data-do="zurueckins">Weiter trainieren</button><button class="btn zwei" data-do="abschluss">Beenden und speichern</button><button class="btn zwei" data-do="spaeter">Später fortsetzen</button><button class="btn zwei" data-do="verwerfen">Verwerfen</button>`;
    player.append(e); e.querySelector('button').focus();
  },
  zurueckins: () => { L.lauf = true; L.uhr = Date.now(); phase(); },
  abschluss: () => fertig(),
  spaeter: () => schliesse(),
  verwerfen: () => { schreib('fitness.lauf', null); schliesse(); },
  gefuehl: d => { L.gefuehl[d.id] = d.v; player.querySelectorAll(`[data-do=gefuehl][data-id="${d.id}"]`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === d.v)); },
  speichern
};

document.addEventListener('click', e => {
  if (e.target === sheet) return sheet.close();
  const b = e.target.closest('[data-do]');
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
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (L?.lauf) wachHalten(); if (!L && !sheet.open && S.heute.k !== tagKey()) zeichne(); } });
addEventListener('hashchange', () => geh(location.hash.slice(1)));

// Figuren bewegen
let letzterZug = 0;
function bewege(t) {
  requestAnimationFrame(bewege);
  if (t - letzterZug < 33) return;
  letzterZug = t;
  const steht = L && player.open && !L.lauf;
  if (steht) return;
  const k = ruhig.matches ? (Math.floor(t / 2000) % 2) : (1 - Math.cos(t / 3000 * 2 * Math.PI)) / 2;
  const wo = player.open ? player : $('#main');
  for (const f of wo.querySelectorAll('.fig.lebt')) f.firstElementChild.innerHTML = drawFigure(f.dataset.fig, k);
}

heute();
geh(location.hash.slice(1));
requestAnimationFrame(bewege);
cloudStart(() => { if (!player.open && !sheet.open) zeichne(); });
