// Räume und Personen: vorab in 3D berechnete Bilder. Maße in Bühnen-Einheiten, die Person steht bei x = 195, y = 545.
'use strict';

const r1 = v => Math.round(v * 10) / 10;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const misch = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const BAND_FARBE = ['#ffd23f', '#ff5a4a', '#35c07a', '#4a95ff'];

function tageszeit(h = new Date().getHours()) { return h >= 5 && h < 10 ? 'morgen' : h >= 10 && h < 16 ? 'tag' : h >= 16 && h < 21 ? 'abend' : 'nacht'; }

const FX = 195, FY = 290, FR = 163; // Fenster: Mitte und Rahmen
const BOX = { heute: [0, 116, 390, 474], training: [0, 116, 390, 474], detail: [0, 160, 390, 432], karte: [-14, 168, 418, 418] };
const TIEF = { gym: '#3a0a10', home: '#07293a' };
let vorschauWer = null; // Person, die im Einstieg gerade ausprobiert wird
const wer = () => FILM[vorschauWer] ? vorschauWer : FILM[S.wer] ? S.wer : 'mann';
const standbild = (id, ende, w = wer()) => `bilder/${w}/${id}-${ende ? 'b' : 'a'}.webp`;
let szNr = 0;

function raumBild(ort, zeit, klein) {
  if (klein) return `<image href="bilder/raum-${ort}-${zeit}-k.webp" x="-60" y="110" width="510" height="490" preserveAspectRatio="none"/>`;
  const n = 's' + (++szNr), t = TIEF[ort];
  return `<defs><linearGradient id="${n}"><stop offset="0" stop-color="${t}"/><stop offset=".16" stop-color="${t}" stop-opacity="0"/><stop offset=".84" stop-color="${t}" stop-opacity="0"/><stop offset="1" stop-color="${t}"/></linearGradient><linearGradient id="${n}o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t}"/><stop offset=".17" stop-color="${t}" stop-opacity="0"/><stop offset=".84" stop-color="${t}" stop-opacity="0"/><stop offset="1" stop-color="${t}"/></linearGradient></defs>
  <rect x="-2000" y="-1500" width="4400" height="3600" fill="${t}"/><image href="bilder/raum-${ort}-${zeit}.webp" x="-305" y="-250" width="1000" height="1150" preserveAspectRatio="none"/><rect x="-306" y="-251" width="1002" height="1152" fill="url(#${n})"/><rect x="-306" y="-251" width="1002" height="1152" fill="url(#${n}o)"/>`;
}

const ebene = (cls, box, inhalt, klein) => `<svg class="${cls}" viewBox="${BOX[box].join(' ')}" preserveAspectRatio="xMidYMax ${klein ? 'slice' : 'meet'}" aria-hidden="true">${inhalt}</svg>`;

// Ebenen übereinander: Raum, Dunkelheit, Ring, Person.
// opt: box = Ausschnitt; leben = Person bewegt sich; ring = Fortschrittsring; ende = Endstellung zeigen
function szene(ort, id, opt = {}) {
  const box = opt.box || 'karte', klein = !opt.leben, zeit = opt.zeit || tageszeit(), [x, y, w, h] = FILM[wer()][id];
  return `<span class="szene" data-box="${box}" role="img" aria-label="${esc(UEBUNGEN[id].name)}">` + ebene('raum', box, raumBild(ort, zeit, klein), klein) + '<span class="dimm"></span>' + (opt.ring ? ebene('ringe', box, ringe()) : '') +
    (klein ? ebene('vorn', box, `<image href="${standbild(id, opt.ende)}" x="${x}" y="${y}" width="${w}" height="${h}"/>`, klein) : `<span class="vorn"><canvas data-id="${id}"></canvas></span>`) + '</span>';
}

// Der Fensterrahmen als Fortschrittsring. setzeRing füllt ihn von 0 bis 1.
const ringe = () => `<g fill="none" stroke-width="11" stroke-linecap="round" transform="rotate(-90 ${FX} ${FY})"><circle cx="${FX}" cy="${FY}" r="${FR}" stroke="#0b0305" stroke-opacity=".72"/><circle class="ring schein" opacity="0" cx="${FX}" cy="${FY}" r="${FR}" stroke="#ffc760" stroke-opacity=".28" stroke-width="26" pathLength="100" stroke-dasharray="0 200"/><circle class="ring" opacity="0" cx="${FX}" cy="${FY}" r="${FR}" stroke="#ffd584" pathLength="100" stroke-dasharray="0 200"/></g>`;
function setzeRing(wo, p) {
  const v = Math.max(0, Math.min(1, p)) * 100;
  for (const c of wo.querySelectorAll('.ring')) { c.style.strokeDasharray = r1(v) + ' 200'; c.style.opacity = v < 0.2 ? 0 : 1; }
}

// Nur das Fenster mit Ring, z. B. für den Wochenstand
function fenster(ort, inhalt = '') {
  const n = 's' + (++szNr);
  return `<svg class="rund" viewBox="${FX - 182} ${FY - 182} 364 364" aria-hidden="true"><defs><clipPath id="${n}"><circle cx="${FX}" cy="${FY}" r="${FR}"/></clipPath></defs><g clip-path="url(#${n})">${raumBild(ort, tageszeit(), true)}<rect x="0" y="100" width="390" height="390" fill="${TIEF[ort]}" fill-opacity=".42"/></g>${ringe()}${inhalt}</svg>`;
}

// ---------- Bewegung ----------
// Sekunden für einmal hin und zurück (oder eine volle Runde)
const TEMPO = { 'schwung': 1.9, 'marschieren': 1.5, 'koffer-trage': 1.35, 'bicycle-crunch': 2.4, 'dead-bug': 6.4, 'armkreisen': 3.2, 'ausfallschritt': 3.8, 'goblet-kniebeuge': 3.6, 'band-kniebeuge': 3.6, 'trinken': 12 };
const filme = new Map(); // zuletzt gezeigte Bildfolgen, höchstens drei im Speicher: jetzt, als Nächstes, Trinkpause
const naechstesBild = () => new Promise(requestAnimationFrame);

// Aufbau einer Folge: n Hauptbilder, dazwischen je mal - 1 Zwischenbilder; bei 'wechsel' erst Seite A, dann Seite B
function aufbau(eintrag) {
  const [, , , , , n, lauf, mal = 1, dateien = 0] = eintrag, seiten = lauf === 'wechsel' ? 2 : 1, je = n / seiten;
  const luecken = lauf === 'kreis' ? je : je - 1, lang = luecken * mal + (lauf === 'kreis' ? 0 : 1);
  return { n, lauf, mal, dateien, lang, summe: lang * seiten, je, zwischen: luecken * seiten * (mal - 1), proSeite: luecken * (mal - 1) };
}
// Entpackt ein Blatt einmal und schneidet es in Einzelbilder, vier je Bildschirmbild, damit nichts stockt
async function zerlege(f, src, anzahl, sp, platz) {
  const datei = new Image(); datei.src = src; await datei.decode();
  if (f.weg) return;
  const blatt = await createImageBitmap(datei), w = blatt.width / sp, h = blatt.height / Math.ceil(anzahl / sp);
  try {
    for (let i = 0; i < anzahl && !f.weg; i++) {
      const teil = await createImageBitmap(blatt, i % sp * w, Math.floor(i / sp) * h, w, h);
      if (f.weg) teil.close(); else f.teile[platz(i)] = teil;
      if (i % 4 === 3) await naechstesBild();
    }
  } finally { blatt.close(); }
}
async function ladeFilm(f, k, eintrag) {
  const a = aufbau(eintrag), sp = eintrag[4], m = a.mal - 1;
  await zerlege(f, `bilder/${k}.webp`, a.n, sp, i => Math.floor(i / a.je) * a.lang + i % a.je * a.mal);
  if (f.weg) return;
  f.schritt = a.mal; // läuft schon mit den Hauptbildern, die Zwischenbilder kommen nach
  try {
    for (let d = 0, vor = 0; d < a.dateien; d++) {
      const anzahl = Math.floor(a.zwischen * (d + 1) / a.dateien) - vor, ab = vor;
      await zerlege(f, `bilder/${k}-z${d + 1}.webp`, anzahl, sp, i => { const z = i + ab, g = z % a.proSeite; return Math.floor(z / a.proSeite) * a.lang + Math.floor(g / m) * a.mal + g % m + 1; });
      if (f.weg) return;
      vor += anzahl;
    }
    f.schritt = 1;
  } catch { /* ohne Zwischenbilder weiter */ }
}
function film(id) {
  const k = wer() + '/' + id;
  let f = filme.get(k);
  if (f && !(f.fehler < Date.now())) { filme.delete(k); filme.set(k, f); return f; }
  if (f) verwirf(f);
  f = { teile: [], schritt: 0, still: null, fehler: Infinity, weg: false };
  const spaeter = () => { f.fehler = Date.now() + 4000; }, still = new Image();
  still.src = standbild(id); still.decode().then(() => { f.still = still; }, spaeter);
  ladeFilm(f, k, FILM[wer()][id]).catch(spaeter);
  filme.delete(k); filme.set(k, f);
  if (filme.size > 3) { const alt = filme.keys().next().value; verwirf(filme.get(alt)); filme.delete(alt); }
  return f;
}
// Nach längerer Pause im Hintergrund kann das Handy die Bilder verworfen haben: neu laden
let versteckt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { versteckt = Date.now(); return; }
  if (Date.now() - versteckt > 10000) { filme.forEach(verwirf); filme.clear(); }
});
function verwirf(f) { f.weg = true; f.schritt = 0; for (const t of f.teile) t?.close(); f.teile = []; }

// Trinkpause, 12 Sekunden: kurz durchatmen, Flasche heben, trinken, absetzen, ausruhen
function trinkBild(n, t) {
  const atem = s => (1 - Math.cos(s * 2 * Math.PI / 3.4)) / 2 * 5;
  if (t < 0.9) return atem(t * 1.7 / 0.9 * 2);
  if (t < 2.4) return (t - 0.9) / 1.5 * (n - 1);
  if (t < 5) return n - 1 - (1 - Math.cos((t - 2.4) * 2 * Math.PI / 0.65)) * 0.9;
  if (t < 6.5) return (1 - (t - 5) / 1.5) * (n - 1);
  return atem((t - 6.5) * 6.8 / 5.5);
}
// Welches Bild an der Stelle p (Anteil einer Wiederholung) dran ist, mit Nachkommastelle zum Überblenden
function bildNr(id, n, lauf, p) {
  p = (p % 1 + 1) % 1;
  if (id === 'trinken') return trinkBild(n, p * TEMPO.trinken);
  const hin = (q, m) => Math.max(0, Math.min(1, ((q < 0.5 ? q * 2 : 2 - q * 2) - 0.05) / 0.9)) * (m - 1);
  if (lauf === 'kreis') return p * n;
  if (lauf === 'wechsel') return p < 0.5 ? hin(p * 2, n / 2) : n / 2 + hin(p * 2 - 1, n / 2);
  return hin(p, n);
}

function setzeLage(sz) {
  const c = sz.querySelector('canvas'), b = BOX[sz.dataset.box];
  if (!c) return;
  const [x, y, w, h] = FILM[wer()][c.dataset.id], s = Math.min(sz.clientWidth / b[2], sz.clientHeight / b[3]);
  const links = c.dataset.spiegel ? 2 * FX - x - w : x;
  Object.assign(c.style, { left: r1((sz.clientWidth - b[2] * s) / 2 + (links - b[0]) * s) + 'px', top: r1(sz.clientHeight - (b[1] + b[3] - y) * s) + 'px', width: r1(w * s) + 'px', height: r1(h * s) + 'px', transform: c.dataset.spiegel ? 'scaleX(-1)' : '' });
}
const masse = new ResizeObserver(e => e.forEach(x => setzeLage(x.target)));

// Malt die Person auf ihre Zeichenfläche. t = Uhr in Sekunden, takt = Stand der Musik oder null,
// zwei = nur Start und Ende im Wechsel (reduzierte Bewegung)
function male(c, t, zwei, takt) {
  const id = c.dataset.id, w = wer(), f = film(id), [, , b, h] = FILM[w][id], neu = w + id + (c.dataset.spiegel || '');
  if (c.dataset.neu !== neu) {
    if (!c.dataset.neu) masse.observe(c.closest('.szene'));
    c.dataset.neu = neu; c.runde = 0; c.zeit = t; c.zuletzt = ''; c.width = b * 2; c.height = h * 2; setzeLage(c.closest('.szene'));
  }
  const g = c.getContext('2d');
  if (!f.schritt) { if (f.still && c.zuletzt !== 'still') { c.zuletzt = 'still'; g.clearRect(0, 0, c.width, c.height); g.drawImage(f.still, 0, 0, c.width, c.height); } c.zeit = t; return; }
  const { lauf, lang, summe } = aufbau(FILM[w][id]), s = f.schritt, ende = lauf === 'kreis' ? summe / 2 : lang - 1;
  const dt = t - c.zeit, trinkt = id === 'trinken'; c.zeit = t;
  if (c.dataset.steht) c.runde = 0; // steht bereit, gleich geht es los
  else if (takt && !trinkt) { // mit Musik: Wiederholungen liegen auf den Schlägen, kleine Abweichungen gleiten hinein
    const B = schlaegeProWdh(id, lauf, takt.sl), d = takt.schlaege / B - c.runde;
    c.runde += dt / (B * takt.sl) + (d - Math.round(d)) * Math.min(1, dt * 5);
  } else c.runde += dt / (TEMPO[id] || 3.1);
  const x = zwei ? (!trinkt && !c.dataset.steht && Math.floor(t / 2) % 2 ? ende : 0) : bildNr(id, summe, lauf, c.runde), seite = lauf === 'wechsel' && x >= lang ? lang : 0, i = seite + Math.floor((x - seite) / s) * s;
  const k = Math.round(Math.max(0, Math.min(1, ((x - i) / s - 0.5) * 1.8 + 0.5)) * 8) / 8; // kurz überblenden, sonst wirken schnelle Arme doppelt
  if (c.zuletzt === i + '/' + k + '/' + s) return;
  c.zuletzt = i + '/' + k + '/' + s;
  const bild = nr => g.drawImage(f.teile[nr], 0, 0, c.width, c.height);
  g.globalCompositeOperation = 'copy'; g.globalAlpha = 1 - k; bild(i);
  if (k) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = k; bild((i + s) % summe); }
}
