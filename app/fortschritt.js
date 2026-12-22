// Verlauf: Gewichtskurven, Rekorde und Wochen aus den gespeicherten Trainings.
'use strict';

const montag = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
const kurzDatum = ts => new Date(ts).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' }).replace(' ', '\u00a0');
// '12 kg' wird 12, 'Band mittel' wird 1
function alsZahl(g) {
  if (/^\d+ kg$/.test(g || '')) return parseInt(g, 10);
  const i = BAENDER.findIndex(b => 'Band ' + b.toLowerCase() === g);
  return i < 0 ? null : i;
}
const alsText = (id, v) => UEBUNGEN[id].ort === 'home' ? BAENDER[v] : v + ' kg';

// Je Übung alle Trainings mit Gewicht, älteste zuerst
function verlaeufe() {
  const m = new Map();
  for (const l of [...LOGS].sort((a, b) => a.ts - b.ts)) for (const e of l.ex) {
    const v = alsZahl(e.g);
    if (!UEBUNGEN[e.id] || v === null) continue;
    if (!m.has(e.id)) m.set(e.id, []);
    m.get(e.id).push({ ts: l.ts, v, s: e.s, f: e.f });
  }
  return m;
}
const bestes = (id, m = verlaeufe()) => Math.max(-1, ...(m.get(id) || []).map(p => p.v));

function wochenStaende() {
  const m = new Map();
  for (const l of LOGS) { const k = montag(l.ts).getTime(), w = m.get(k) || { n: 0, min: 0 }; w.n++; w.min += Number(l.min) || 0; m.set(k, w); }
  return m;
}
const vorwoche = t => { const x = new Date(t); x.setDate(x.getDate() - 7); return x.getTime(); };
function serien(m = wochenStaende()) {
  const lang = t => { let n = 0; while (m.has(t)) { n++; t = vorwoche(t); } return n; };
  const jetzt = montag(Date.now()).getTime();
  return { jetzt: lang(jetzt) || lang(vorwoche(jetzt)), beste: Math.max(0, ...[...m.keys()].map(lang)) };
}

let kurve = null, punkt = null; // gewählte Übung und angetippter Punkt
function kurvenTeil() {
  const m = verlaeufe();
  if (!m.size) return '';
  const ids = [...m.keys()].sort((a, b) => m.get(b).at(-1).ts - m.get(a).at(-1).ts || m.get(b).length - m.get(a).length);
  if (!m.has(kurve)) kurve = ids.reduce((a, b) => m.get(b).length > m.get(a).length ? b : a);
  const alle = m.get(kurve), p = alle.slice(-16), home = UEBUNGEN[kurve].ort === 'home', liste = home ? [0, 1, 2, 3] : KILO;
  const i0 = home ? 0 : Math.max(0, Math.min(...p.map(x => liste.indexOf(x.v))) - 1), i1 = home ? 3 : Math.min(liste.length - 1, Math.max(i0 + 3, ...p.map(x => liste.indexOf(x.v) + 1)));
  const stufen = liste.slice(i0, i1 + 1), schritt = Math.ceil(stufen.length / 5);
  const X = i => p.length === 1 ? 50 : i / (p.length - 1) * 100, Y = v => 100 - (liste.indexOf(v) - i0) / (i1 - i0) * 100;
  const nr = Math.min(punkt ?? p.length - 1, p.length - 1), q = p[nr];
  const linie = p.map((x, i) => i ? `H${r1(X(i))}V${r1(Y(x.v))}` : `M${r1(X(0))} ${r1(Y(x.v))}`).join('');
  return `<section><h2>Deine Gewichte</h2><div class="chips" id="kurvenwahl">${ids.map(id => `<button class="chip" data-do="kurve" data-v="${id}" aria-pressed="${id === kurve}">${UEBUNGEN[id].name}</button>`).join('')}</div>
    <p class="stand-kurve" aria-live="polite"><b>${alsText(kurve, q.v)}</b><span>${kurzDatum(q.ts)}, ${q.s} ${q.s === 1 ? 'Satz' : 'Sätze'}${q.f ? ', ' + { leicht: 'fiel leicht', passt: 'passte', schwer: 'war schwer' }[q.f] : ''}</span></p>
    <div class="kurve" role="group" aria-label="${UEBUNGEN[kurve].name}: Gewicht der letzten ${p.length} Trainings"><div class="skala" aria-hidden="true">${stufen.map((v, i) => i % schritt ? '' : `<span style="top:${r1(Y(v))}%">${alsText(kurve, v)}</span>`).join('')}</div>
    <div class="feld">${stufen.map((v, i) => i % schritt ? '' : `<hr style="top:${r1(Y(v))}%">`).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${linie}" vector-effect="non-scaling-stroke"/></svg>${p.map((x, i) => `<button data-do="punkt" data-v="${i}" class="${i === nr ? 'an' : ''}" style="left:${r1(X(i))}%;top:${r1(Y(x.v))}%;--b:${p.length > 1 ? r1(100 / (p.length - 1)) : 100}%" aria-label="${kurzDatum(x.ts)}: ${alsText(kurve, x.v)}"></button>`).join('')}</div></div>
    <div class="kurve-datum" aria-hidden="true"><span>${kurzDatum(p[0].ts)}</span>${p.length > 1 ? `<span>${kurzDatum(p.at(-1).ts)}</span>` : ''}</div>${p.length === 1 ? '<p class="sm mut">Ab dem zweiten Training siehst du hier eine Linie.</p>' : ''}</section>`;
}

function rekordTeil() {
  const m = verlaeufe(), wochen = [...wochenStaende()], r = [];
  for (const [ort, titel] of [['gym', 'Schwerste Kettlebell'], ['home', 'Stärkstes Band']]) {
    let top = null;
    for (const [id, p] of m) if (UEBUNGEN[id].ort === ort) for (const x of p) if (!top || x.v > top.v) top = { ...x, id };
    if (top) r.push([titel, alsText(top.id, top.v), `${UEBUNGEN[top.id].name}, ${kurzDatum(top.ts)}`]);
  }
  const serie = serien().beste, beste = wochen.reduce((a, b) => b[1].min > a[1].min ? b : a), lang = LOGS.reduce((a, b) => b.min > a.min ? b : a), satz = l => l.ex.reduce((n, e) => n + (Number(e.s) || 0), 0), viel = LOGS.reduce((a, b) => satz(b) > satz(a) ? b : a);
  r.push(['Beste Woche', `${beste[1].min} Min.`, `${beste[1].n} ${beste[1].n === 1 ? 'Training' : 'Trainings'}, ab ${kurzDatum(beste[0])}`]);
  r.push(['Längste Serie', serie + (serie === 1 ? ' Woche' : ' Wochen'), 'mit mindestens einem Training']);
  r.push(['Längstes Training', `${Number(lang.min)} Min.`, kurzDatum(lang.ts)], ['Meiste Sätze', String(satz(viel)), `an einem Tag, ${kurzDatum(viel.ts)}`]);
  return `<section><h2>Rekorde</h2><dl class="rekorde">${r.map(([t, z, w]) => `<div><dt>${t}</dt><dd>${z}</dd><dd class="sm">${w}</dd></div>`).join('')}</dl></section>`;
}
