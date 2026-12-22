// Persönlicher Start: fünf Fragen, danach passt der Plan. Übernommen wird erst am Ende.
'use strict';

const startEl = document.querySelector('#start');
const FRAGEN = ['ziel', 'stufe', 'tage', 'essen', 'wer', 'fertig'];
const GESCHMACK = [['veg', 'Vegetarisch', 'Ohne Fleisch und Fisch'], ['eiw', 'Viel Eiweiß', 'Ab 30 g pro Portion'], ['lakto', 'Ohne Laktose', 'Mit laktosefreien Milchprodukten']];
let A = null; // Antworten, solange die Fragen offen sind

function startOeffnen() {
  const orte = new Set(Object.values(S.tage).filter(Boolean));
  A = { nr: 0, ziel: S.profil?.ziel, stufe: S.profil?.stufe, tage: { ...S.tage }, ort: orte.size > 1 ? 'beides' : [...orte][0] || 'gym', veg: S.veg, eiw: S.eiw, lakto: S.lakto, wer: S.wer };
  startEl.innerHTML = `<div class="play fragen">
    <div class="ptop"><button class="ico" data-do="frageZurueck" aria-label="Zurück">${ico('links')}</button><b></b><button class="btn zwei klein" data-do="frageSpaeter">${S.profil ? 'Abbrechen' : 'Später'}</button></div>
    <div class="buehne"></div><div class="frage"></div><button class="btn" data-do="frageWeiter"></button></div>`;
  if (!startEl.open) startEl.showModal();
  frage();
}
function startSchliessen() { A = null; vorschauWer = null; startEl.close(); zeichne(); }

// Oben zeigt der Raum sofort, was die Antwort bewirkt
function frageBild() {
  const f = FRAGEN[A.nr], erster = Object.values(sortiert(A.tage))[0], ort = (A.nr > 2 || f === 'tage') && erster ? erster : 'gym';
  startEl.dataset.ort = ort; vorschauWer = A.wer;
  if (f === 'essen') {
    const r = REZEPTE.find(r => r.id === (A.lakto ? A.veg ? 'tofu-pfanne' : 'haehnchen-reis' : A.veg ? A.eiw ? 'kraeuterquark' : 'linsensalat' : A.eiw ? 'haehnchen' : 'lachs'));
    return ['essen' + r.id, `<span class="szene" data-box="training" role="img" aria-label="${r.name}">${ebene('raum', 'training', raumBild(ort, tageszeit()))}${ebene('ringe', 'training', `<defs><clipPath id="sclip"><circle cx="${FX}" cy="${FY}" r="${FR}"/></clipPath></defs><g clip-path="url(#sclip)">${dish(r).replace('<svg ', `<svg x="${FX - 220}" y="${FY - 165}" width="440" height="330" `)}</g>` + ringe())}</span>`];
  }
  const id = f === 'ziel' ? ZIELE[A.ziel]?.bild || 'armkreisen' : f === 'stufe' ? STUFEN[A.stufe]?.bild || 'marschieren' : f === 'wer' ? 'armkreisen' : ort === 'gym' ? 'goblet-kniebeuge' : 'band-kniebeuge';
  return [ort + id + A.wer, szene(ort, id, { leben: 1, ring: 1, box: 'training' })];
}
const sortiert = tage => Object.fromEntries([1, 2, 3, 4, 5, 6, 0].filter(d => tage[d]).map(d => ['t' + d, tage[d]]));

const FRAGE = {
  ziel: () => ['Was ist dein Ziel?', wahl('ziel', ZIELE)],
  stufe: () => ['Wie viel Erfahrung hast du?', wahl('stufe', STUFEN)],
  tage: () => ['Wann willst du trainieren?', `<div class="woche">${[1, 2, 3, 4, 5, 6, 0].map(d => { const o = A.tage[d]; return `<button class="tag ${o || ''}" data-do="frageTag" data-v="${d}" aria-pressed="${!!o}" aria-label="${TAGE[d]}${o ? ', ' + ORT[o] : ''}"><i>${o ? ico(o) : ''}</i><b>${TAGE[d]}</b></button>`; }).join('')}</div>
    <div class="seg glas breit" role="group" aria-label="Ort">${[['gym', 'Gym'], ['home', 'Zuhause'], ['beides', 'Beides']].map(([v, n]) => `<button data-do="frageOrt" data-v="${v}" aria-pressed="${A.ort === v}">${n}</button>`).join('')}</div>
    <p>${anzahl(A.tage) ? `${anzahl(A.tage)}-mal pro Woche.${anzahl(A.tage) === 1 ? ' Besser sind 2 oder 3 Tage.' : anzahl(A.tage) > 4 ? ' Gönn dir auch Pausentage.' : ''}` : 'Wähle mindestens einen Tag.'}</p>`],
  essen: () => ['Was isst du gern?', `<div class="wahl">${GESCHMACK.map(([v, n, t]) => `<button data-do="frageEssen" data-v="${v}" aria-pressed="${!!A[v]}"><b>${n}</b><span>${t}</span></button>`).join('')}</div>`],
  wer: () => ['Wer zeigt dir die Übungen?', `<div class="wahl zwei">${[['mann', 'Mann'], ['frau', 'Frau']].map(([v, n]) => `<button data-do="frageWahl" data-k="wer" data-v="${v}" aria-pressed="${A.wer === v}"><b>${n}</b></button>`).join('')}</div>`],
  fertig: () => {
    const z = ZIELE[A.ziel], geschmack = GESCHMACK.filter(([v]) => A[v]).map(g => g[1]).join(', ');
    return ['Dein Plan steht', `<ul class="summe"><li><b>${Object.keys(sortiert(A.tage)).map(d => TAGE[d.slice(1)]).join(', ')}</b><span>${A.ort === 'beides' ? 'Gym und Zuhause' : ORT[A.ort]}</span></li><li><b>${z.name}</b><span>${stufe(A).name}</span></li><li><b>4 Wochen</b><span>Start mit ${stufe(A).wochen[0][0]} Sätzen</span></li>${geschmack ? `<li><b>Rezepte</b><span>${geschmack}</span></li>` : ''}</ul>${LOGS.length ? '<p>Deine gespeicherten Gewichte und Trainings bleiben erhalten.</p>' : ''}`];
  }
};
const anzahl = tage => Object.values(tage).filter(Boolean).length;
const wahl = (k, liste) => `<div class="wahl">${Object.entries(liste).map(([v, o]) => `<button data-do="frageWahl" data-k="${k}" data-v="${v}" aria-pressed="${A[k] === v}"><b>${o.name}</b><span>${o.text}</span></button>`).join('')}</div>`;

function frage(neu = true) {
  const q = s => startEl.querySelector(s), f = FRAGEN[A.nr], [titel, inhalt] = FRAGE[f](), [marke, bild] = frageBild(), b = q('.buehne'), letzte = f === 'fertig';
  if (b.dataset.marke !== marke) { b.dataset.marke = marke; b.innerHTML = bild; huepf(b.querySelector('.vorn'), { opacity: 0, transform: 'translateX(24px)' }); }
  setzeRing(startEl, Math.max(.001, A.nr / (FRAGEN.length - 1)));
  q('.ptop b').textContent = letzte ? '' : `Frage ${A.nr + 1} von ${FRAGEN.length - 1}`;
  q('[data-do=frageZurueck]').style.visibility = A.nr ? '' : 'hidden';
  const w = q('[data-do=frageWeiter]');
  w.textContent = letzte ? 'Plan übernehmen' : 'Weiter';
  w.disabled = f === 'tage' ? !anzahl(A.tage) : (f === 'ziel' || f === 'stufe') && !A[f];
  const aktiv = document.activeElement?.dataset, box = q('.frage');
  box.innerHTML = `<h2 tabindex="-1">${titel}</h2>${inhalt}`;
  if (neu) { huepf(box, { opacity: 0, transform: 'translateY(16px)' }); q('h2').focus({ preventScroll: true }); }
  else if (aktiv?.v) box.querySelector(`[data-v="${aktiv.v}"]`)?.focus({ preventScroll: true });
}

function planUebernehmen() {
  const neueStufe = A.stufe !== S.profil?.stufe;
  gewichteHalten();
  S.profil = { ziel: A.ziel, stufe: A.stufe };
  Object.assign(S, { tage: A.tage, arbeit: ZIELE[A.ziel].arbeit, pause: ZIELE[A.ziel].pause, veg: A.veg, eiw: A.eiw, lakto: A.lakto, wer: A.wer });
  if (neueStufe) S.plan = { ...S.plan, woche: 1, n: 0 };
  S.heute = {}; heute(); sichern(); ansicht = 'heute'; startSchliessen(); scrollTo(0, 0);
  toast('Dein Plan ist eingestellt. Ändern kannst du ihn unter Plan.');
}

const FRAGE_TU = {
  persoenlich: startOeffnen,
  frageWahl: d => { A[d.k] = d.v; frage(false); },
  frageEssen: d => { A[d.v] = !A[d.v]; frage(false); },
  frageTag: d => {
    const an = Object.values(sortiert(A.tage));
    A.tage[d.v] = A.tage[d.v] ? null : A.ort === 'beides' ? (an.at(-1) === 'gym' ? 'home' : 'gym') : A.ort;
    frage(false);
  },
  frageOrt: d => {
    A.ort = d.v; let i = 0;
    for (const k of [1, 2, 3, 4, 5, 6, 0]) if (A.tage[k]) A.tage[k] = d.v === 'beides' ? ['gym', 'home'][i++ % 2] : d.v;
    frage(false);
  },
  frageWeiter: () => { if (A.nr === FRAGEN.length - 1) return planUebernehmen(); A.nr++; frage(); },
  frageZurueck: () => { A.nr--; frage(); },
  frageSpaeter: () => { S.spaeter = true; sichern(); startSchliessen(); }
};
startEl.addEventListener('cancel', e => { e.preventDefault(); if (A?.nr) FRAGE_TU.frageZurueck(); else FRAGE_TU.frageSpaeter(); });
