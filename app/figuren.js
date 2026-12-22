// Eigene Übungszeichnungen. Jede Übung hat zwei Posen (Start, Ende).
// Eine Pose nennt Hüfte, Oberkörperwinkel, Füße und Hände; Knie und Ellbogen werden berechnet.
'use strict';

const LEN = { torso: 56, thigh: 43, shin: 42, upper: 29, fore: 28 };
const RAD = Math.PI / 180;

// Gelenk zwischen a und b; das Ziel wird auf die mögliche Reichweite begrenzt.
function joint(a, b, l1, l2, side) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 0.01;
  const max = l1 + l2 - 0.3, min = Math.abs(l1 - l2) + 6;
  const c = Math.min(max, Math.max(min, d));
  dx *= c / d; dy *= c / d; d = c;
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - m * m)) * side;
  return {
    mid: [a[0] + dx * m / d + dy / d * h, a[1] + dy * m / d - dx / d * h],
    end: [a[0] + dx, a[1] + dy]
  };
}

// hip, t = Oberkörperwinkel (0 aufrecht, + nach vorn), fN/fF = Knöchel vorn/hinten im Bild,
// hN/hF = Hände relativ zur Schulter, kN/kF/eN/eF = Beugerichtung, aN/aF = Fußwinkel, n = Kopfneigung
const POSES = {
  'goblet-kniebeuge': [
    { hip: [150, 124], t: 3, fN: [152, 206], fF: [144, 206], hN: [24, 17], hF: [21, 18] },
    { hip: [116, 170], t: 30, fN: [152, 206], fF: [144, 206], hN: [22, 20], hF: [19, 21], n: -18 }],
  'kreuzheben': [
    { hip: [118, 146], t: 62, fN: [146, 206], fF: [138, 206], hN: [-2, 52], hF: [-5, 52], n: -22 },
    { hip: [146, 123], t: 0, fN: [146, 206], fF: [138, 206], hN: [8, 55], hF: [5, 55] }],
  'bodenpresse': [
    { hip: [168, 200], t: -90, fN: [232, 206], fF: [222, 206], hN: [12, -26], hF: [50, 4], eN: 1, eF: 1, n: 0 },
    { hip: [168, 200], t: -90, fN: [232, 206], fF: [222, 206], hN: [2, -56], hF: [50, 4], eN: 1, eF: 1, n: 0 }],
  'rudern': [
    { hip: [122, 128], t: 76, fN: [112, 206], fF: [98, 163], hN: [2, 55], hF: [6, 46], kF: 1, aF: 180, n: -14 },
    { hip: [122, 128], t: 76, fN: [112, 206], fF: [98, 163], hN: [-26, 18], hF: [6, 46], kF: 1, aF: 180, n: -14 }],
  'koffer-trage': [
    { hip: [140, 125], t: 2, fN: [166, 206], fF: [112, 200], hN: [2, 56], hF: [20, 48], aF: 35 },
    { hip: [180, 125], t: 2, fN: [154, 200], fF: [206, 206], hN: [2, 56], hF: [-18, 50], aN: 35 }],
  'ausfallschritt': [
    { hip: [160, 124], t: 2, fN: [162, 206], fF: [154, 206], hN: [23, 17], hF: [20, 18] },
    { hip: [136, 160], t: 6, fN: [174, 206], fF: [80, 196], hN: [23, 17], hF: [20, 18], aF: 60 }],
  'schwung': [
    { hip: [116, 144], t: 62, fN: [150, 206], fF: [142, 206], hN: [-42, 34], hF: [-45, 33], n: -24, eN: -1, eF: -1 },
    { hip: [148, 123], t: -3, fN: [150, 206], fF: [142, 206], hN: [55, 6], hF: [53, 7] }],
  'halbkniend-druecken': [
    { hip: [140, 164], t: 0, fN: [182, 206], fF: [98, 201], hN: [16, 2], hF: [-14, 46], aF: 180, eN: -1 },
    { hip: [140, 164], t: 0, fN: [182, 206], fF: [98, 201], hN: [4, -56], hF: [-14, 46], aF: 180, eN: -1 }],
  'dead-bug': [
    { hip: [160, 200], t: -90, fN: [204, 158], fF: [200, 158], hN: [2, -56], hF: [-2, -56], n: 0, aN: 0, aF: 0, kN: -1, kF: -1 },
    { hip: [160, 200], t: -90, fN: [243, 192], fF: [200, 158], hN: [2, -56], hF: [-50, -20], n: 0, aN: -30, aF: 0, kN: -1, kF: -1 }],

  'band-kniebeuge': [
    { hip: [150, 124], t: 3, fN: [152, 206], fF: [144, 206], hN: [30, 22], hF: [27, 23] },
    { hip: [116, 170], t: 32, fN: [152, 206], fF: [144, 206], hN: [48, 10], hF: [45, 11], n: -20 }],
  'gesaessbruecke': [
    { hip: [160, 200], t: -90, fN: [214, 206], fF: [206, 206], hN: [48, 8], hF: [48, 6], eN: 1, eF: 1, n: 0 },
    { hip: [150, 171], t: -121, fN: [206, 206], fF: [198, 206], hN: [48, 8], hF: [48, 6], eN: 1, eF: 1, n: 31 }],
  'band-brustdruecken': [
    { hip: [150, 125], t: 6, fN: [172, 206], fF: [122, 204], hN: [12, 14], hF: [8, 16], aF: 25 },
    { hip: [152, 125], t: 8, fN: [172, 206], fF: [122, 204], hN: [56, 6], hF: [54, 8], aF: 25 }],
  'band-sitzrudern': [
    { hip: [108, 198], t: 8, fN: [190, 200], fF: [186, 200], hN: [54, 14], hF: [52, 15], aN: -80, aF: -80 },
    { hip: [108, 198], t: -4, fN: [190, 200], fF: [186, 200], hN: [6, 30], hF: [3, 31], aN: -80, aF: -80 }],
  'bird-dog': [
    { hip: [122, 160], t: 84, fN: [84, 204], fF: [80, 204], hN: [2, 55], hF: [-2, 55], aN: 180, aF: 180, n: -8 },
    { hip: [122, 160], t: 84, fN: [40, 152], fF: [80, 204], hN: [2, 55], hF: [55, -10], aN: 200, aF: 180, n: -8 }],
  'kickback': [
    { hip: [150, 124], t: 6, fN: [148, 204], fF: [152, 206], hN: [34, 34], hF: [32, 35] },
    { hip: [152, 124], t: 12, fN: [92, 180], fF: [152, 206], hN: [34, 30], hF: [32, 31], aN: 40 }],
  'good-morning': [
    { hip: [148, 123], t: 0, fN: [150, 206], fF: [142, 206], hN: [13, 1], hF: [10, 2] },
    { hip: [120, 130], t: 70, fN: [150, 206], fF: [142, 206], hN: [6, 14], hF: [3, 14], n: -26 }],
  'band-schulterdruecken': [
    { hip: [150, 123], t: 0, fN: [152, 206], fF: [144, 206], hN: [18, 0], hF: [14, 1] },
    { hip: [150, 123], t: 0, fN: [152, 206], fF: [144, 206], hN: [5, -56], hF: [1, -56] }],
  'band-rudern': [
    { hip: [118, 138], t: 58, fN: [148, 206], fF: [140, 206], hN: [-6, 53], hF: [-9, 53], n: -24 },
    { hip: [118, 138], t: 58, fN: [148, 206], fF: [140, 206], hN: [-28, 24], hF: [-31, 24], n: -24 }],
  'bicycle-crunch': [
    { hip: [160, 200], t: -66, fN: [186, 150], fF: [240, 186], hN: [-10, -12], hF: [-12, -10], n: 8, eN: -1, eF: -1, kN: -1, kF: -1, aN: -10, aF: -20 },
    { hip: [160, 200], t: -66, fN: [240, 186], fF: [186, 150], hN: [-10, -12], hF: [-12, -10], n: 8, eN: -1, eF: -1, kN: -1, kF: -1, aN: -20, aF: -10 }],

  'marschieren': [
    { hip: [150, 124], t: 2, fN: [166, 166], fF: [148, 206], hN: [-16, 48], hF: [26, 26], aN: 12 },
    { hip: [150, 124], t: 2, fN: [152, 206], fF: [164, 166], hN: [28, 26], hF: [-18, 48], aF: 12 }],
  'hueftbeuge': [
    { hip: [148, 123], t: 0, fN: [150, 206], fF: [142, 206], hN: [6, 44], hF: [4, 45] },
    { hip: [120, 132], t: 64, fN: [150, 206], fF: [142, 206], hN: [-26, 34], hF: [-29, 34], n: -24 }],
  'armkreisen': [
    { hip: [150, 123], t: 0, fN: [152, 206], fF: [144, 206], hN: [10, 55], hF: [-10, 55] },
    { hip: [150, 123], t: 0, fN: [152, 206], fF: [144, 206], hN: [14, -54], hF: [-14, -54] }]
};

// Geräte: kb = Kettlebell an der Hand, band = Linie zwischen Punkten, loop = Schlaufe am Bein
const GERAETE = {
  'goblet-kniebeuge': { kb: 'hang' }, 'kreuzheben': { kb: 'hang' }, 'bodenpresse': { kb: 'rack' },
  'rudern': { kb: 'hang', bench: [78, 172, 126] }, 'koffer-trage': { kb: 'hang' }, 'ausfallschritt': { kb: 'hang' },
  'schwung': { kb: 'swing' }, 'halbkniend-druecken': { kb: 'rack' }, 'dead-bug': {},
  'band-kniebeuge': { loop: 'knee' }, 'gesaessbruecke': { loop: 'knee' },
  'band-brustdruecken': { post: 34, band: [['handN', [34, 82]], ['handF', [34, 82]]] },
  'band-sitzrudern': { band: [['handN', 'soleN']] },
  'bird-dog': { band: [['handF', 'soleN']] },
  'kickback': { loop: 'ankle', post: 196 },
  'good-morning': { band: [['neck', 'soleN']] },
  'band-schulterdruecken': { band: [['handN', 'soleN'], ['handF', 'soleF']] },
  'band-rudern': { band: [['handN', 'soleN'], ['handF', 'soleF']] },
  'bicycle-crunch': { loop: 'feet' },
  'marschieren': {}, 'hueftbeuge': {}, 'armkreisen': {}
};

function mix(a, b, k) {
  const out = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[key], y = b[key];
    if (Array.isArray(x)) out[key] = x.map((v, i) => v + (y[i] - v) * k);
    else if (/^[ek]/.test(key)) out[key] = x ?? y;
    else out[key] = (x ?? 0) + ((y ?? 0) - (x ?? 0)) * k;
  }
  return out;
}

function skeleton(p) {
  const s = Math.sin(p.t * RAD), c = Math.cos(p.t * RAD);
  const sh = [p.hip[0] + s * LEN.torso, p.hip[1] - c * LEN.torso];
  const ha = (p.t + (p.n || 0)) * RAD;
  const head = [sh[0] + Math.sin(ha) * 25, sh[1] - Math.cos(ha) * 25];
  const legN = joint(p.hip, p.fN, LEN.thigh, LEN.shin, p.kN ?? 1);
  const legF = joint(p.hip, p.fF, LEN.thigh, LEN.shin, p.kF ?? 1);
  const armN = joint(sh, [sh[0] + p.hN[0], sh[1] + p.hN[1]], LEN.upper, LEN.fore, p.eN ?? -1);
  const armF = joint(sh, [sh[0] + p.hF[0], sh[1] + p.hF[1]], LEN.upper, LEN.fore, p.eF ?? -1);
  const sole = (e, a = 0) => [e[0] + 5 * Math.cos(a * RAD) - 8 * Math.sin(a * RAD), e[1] + 5 * Math.sin(a * RAD) + 8 * Math.cos(a * RAD)];
  return {
    hip: p.hip, sh, head, ha,
    kneeN: legN.mid, footN: legN.end, kneeF: legF.mid, footF: legF.end,
    elbN: armN.mid, handN: armN.end, elbF: armF.mid, handF: armF.end,
    soleN: sole(legN.end, p.aN), soleF: sole(legF.end, p.aF), neck: [sh[0] - 4 * c, sh[1] - 4 * s - 2]
  };
}

const r1 = v => Math.round(v * 10) / 10;
const pts = a => a.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L');

// ---------- Farben und Licht ----------
const LICHT = [0.6, -0.8]; // Richtung zum Licht: rechts oben
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const misch = (a, b, k) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const STOFF = {
  haut: ['#ffd2ac', '#d58d65', '#7c3a33'], hautFern: ['#b56c50', '#8f4a3c', '#5a2527'],
  hemd: ['#fffdf6', '#efdccb', '#a5776f'], hose: ['#7d5560', '#3d2530', '#1d0d15'], hoseFern: ['#3d2530', '#2c1821', '#170a10']
};
// Gewichte tragen wie im Kettlebell-Sport eine Farbe, Bänder je nach Stärke
const KG_FARBE = { 4: '#d8d2cc', 6: '#7fd1c4', 8: '#f277a6', 10: '#8fc4f2', 12: '#2f7fe6', 14: '#3fb3c4', 16: '#f7c02c', 18: '#e9d58a', 20: '#8d55d6', 24: '#2fa862', 28: '#f58a1f', 32: '#e23a30', 36: '#9aa0a8', 40: '#f3efe9' };
const BAND_FARBE = ['#ffd23f', '#ff5a4a', '#35c07a', '#4a95ff'];

let gradNr = 0;
const verlauf = (id, x1, y1, x2, y2, [hell, mitte, dunkel], q) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}"><stop offset="0" stop-color="${misch(mitte, hell, q)}"/><stop offset=".3" stop-color="${misch(mitte, hell, q * 0.35)}"/><stop offset=".58" stop-color="${mitte}"/><stop offset="1" stop-color="${misch(mitte, dunkel, q)}"/></linearGradient>`;

// Körperteil von a nach b, vorn und hinten unterschiedlich gewölbt, mit Licht und Schatten
function glied(a, b, ra, rb, vorn, hinten, stoff, flach) {
  let dx = b[0] - a[0], dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], n = [u[1], -u[0]];
  const P = (t, off) => r1(a[0] + u[0] * l * t + n[0] * off) + ' ' + r1(a[1] + u[1] * l * t + n[1] * off);
  const s = n[0] * LICHT[0] + n[1] * LICHT[1], sg = s < 0 ? -1 : 1, m = (Math.max(ra, rb) + Math.max(vorn, hinten) * 0.6) * sg;
  const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], id = 'v' + (++gradNr);
  return verlauf(id, c[0] + n[0] * m, c[1] + n[1] * m, c[0] - n[0] * m, c[1] - n[1] * m, STOFF[stoff], Math.min(1, Math.abs(s) * 1.15)) +
    `<path fill="url(#${id})" d="M${P(0, ra)}C${P(0.3, ra + vorn)} ${P(0.62, rb + vorn * 0.55)} ${P(1, rb)}${flach ? 'L' + P(1, -rb) : `A${rb} ${rb} 0 0 1 ${P(1, -rb)}`}C${P(0.62, -(rb + hinten * 0.55))} ${P(0.3, -(ra + hinten))} ${P(0, -ra)}A${ra} ${ra} 0 0 1 ${P(0, ra)}Z"/>`;
}
// Form im gedrehten Körpersystem, Verlauf folgt trotzdem dem Licht
function form(d, w, breite, stoff, mitteY = 0) {
  const a = w * RAD, s = Math.cos(a) * LICHT[0] + Math.sin(a) * LICHT[1], sg = s < 0 ? -1 : 1, id = 'v' + (++gradNr);
  return verlauf(id, breite * sg, mitteY, -breite * sg, mitteY, STOFF[stoff], Math.min(1, Math.abs(s) * 1.15)) + `<path fill="url(#${id})" d="${d}"/>`;
}

function schuh(e, w = 0, fern) {
  const [o, sohle, linie] = fern ? ['#b9a7a3', '#8f3a2c', '#8d7b78'] : ['#ffffff', '#ff7a4d', '#d9cbc6'];
  return `<g transform="translate(${r1(e[0])} ${r1(e[1])}) rotate(${r1(w)})"><path d="M-6.500 -5.500 L4 -6.500 C6 -2.500 11 .5 16 1.800 C20 2.800 20.500 5 20 7 L-7.500 7 C-9 3 -8 -1 -6.500 -5.500Z" fill="${o}"/><path d="M-8 5.500 H20.300 C21 7.500 20 9.200 18 9.200 H-6 C-8 9.200 -8.600 7.500 -8 5.500Z" fill="${sohle}"/><path d="M5 -3.500 L8 -5 M8.500 -1.300 L11 -3 M-6 1.500 C-2 3.500 3 3.500 6 1" stroke="${linie}" stroke-width="1.300" fill="none"/></g>`;
}

function kettlebellForm(kg, farbe, zahl = true) {
  const r = 9.5 + Math.min(40, kg) * 0.21, c = r + 7, id = 'v' + (++gradNr), h = misch(farbe, '#ffffff', 0.62), d = misch(farbe, '#180308', 0.62);
  return `<radialGradient id="${id}" cx=".66" cy=".26" r=".85"><stop offset="0" stop-color="${h}"/><stop offset=".32" stop-color="${farbe}"/><stop offset="1" stop-color="${d}"/></radialGradient>
  <path d="M${r1(-r * 0.62)} ${r1(c - r * 0.6)} L-6.800 0 Q-6 -4 0 -4 Q6 -4 6.800 0 L${r1(r * 0.62)} ${r1(c - r * 0.6)}" fill="none" stroke="${d}" stroke-width="5.400"/><path d="M${r1(-r * 0.62)} ${r1(c - r * 0.6)} L-6.800 0 Q-6 -4 0 -4 Q6 -4 6.800 0 L${r1(r * 0.62)} ${r1(c - r * 0.6)}" fill="none" stroke="${misch(farbe, '#ffffff', 0.15)}" stroke-width="3.200" transform="translate(.5 -.6)"/>
  <path d="M${r1(-r * 0.62)} ${r1(c + r * 0.86)} A${r1(r)} ${r1(r)} 0 1 1 ${r1(r * 0.62)} ${r1(c + r * 0.86)}Z" fill="url(#${id})"/>${zahl ? `<text x="0" y="${r1(c + 3.6)}" text-anchor="middle" font-family="Sofia Sans Extra Condensed,sans-serif" font-size="${r1(r * 0.92)}" font-weight="800" fill="#fff" fill-opacity=".92" stroke="none">${kg}</text>` : ''}`;
}

function bandLinie(a, b, farbe, st) {
  const w = Math.max(2.6, (4.2 + st * 1.1) * Math.min(1.1, 92 / (Math.hypot(b[0] - a[0], b[1] - a[1]) + 30))), d = `M${pts([a, b])}`;
  return `<path d="${d}" stroke="${misch(farbe, '#30060c', 0.45)}" stroke-width="${r1(w + 1.6)}"/><path d="${d}" stroke="${farbe}" stroke-width="${r1(w)}"/><path d="${d}" stroke="#fff" stroke-opacity=".5" stroke-width="1.100" transform="translate(.6 -${r1(w * 0.22)})"/>`;
}

function kopf(s) {
  const w = s.ha / RAD;
  return glied(s.sh, [s.head[0] - Math.sin(s.ha) * 4, s.head[1] + Math.cos(s.ha) * 4], 6.6, 5.8, 0, 0, 'haut') +
    `<g transform="translate(${r1(s.head[0])} ${r1(s.head[1])}) rotate(${r1(w)})">` +
    form('M-1 -14.500C6 -14.500 11.500 -10.500 12 -4.500L14.800 1.300Q15 3.100 12.600 3.300L12.900 5Q13.200 6.400 12 7.400Q12.200 12.400 7.500 13.400Q2.500 14 -2 9.500L-7 9C-15 4 -14 -14.500 -1 -14.500Z', w, 14, 'haut') +
    `<path d="M11.800 -7.500C9 -10 5 -8.500 1.500 -7.800C.6 -4.500 .2 -2 -.6 1.600L-3 1.200C-3.500 5.500 -5.500 9 -9 9.600C-17.500 3 -16.500 -18.500 -.5 -18.500C7.500 -19 14 -13.500 11.800 -7.500Z" fill="#2b1620"/><path d="M-11 -9C-8 -15 0 -17 6 -14.500" stroke="#7a4a4a" stroke-width="1.600" fill="none" stroke-opacity=".8"/>
    <path d="M12.400 -6.800C4 -10.300 -6 -9.300 -14.200 -4.800" stroke="#ff7a4d" stroke-width="3.800" fill="none"/>
    <ellipse cx="-2.600" cy="2" rx="2.700" ry="3.700" fill="#c47a56"/><path d="M6.800 -.8Q8.500 -1.800 10 -.8" stroke="#2b1620" stroke-width="1.700" fill="none"/><path d="M9.300 7.200Q10.800 7.700 12 7.200" stroke="#8c4538" stroke-width="1.100" fill="none"/></g>`;
}

function bein(h, k, f, seite, fern, w) {
  const v = seite > 0 ? 1 : -1, haut = fern ? 'hautFern' : 'haut';
  const wade = v > 0 ? [0.6, 4.2] : [4.2, 0.6], schenkel = v > 0 ? [2.6, 1.4] : [1.4, 2.6];
  const saum = [h[0] + (k[0] - h[0]) * 0.56, h[1] + (k[1] - h[1]) * 0.56];
  const knoechel = [f[0] + (k[0] - f[0]) * 0.13, f[1] + (k[1] - f[1]) * 0.13];
  return schuh(f, w, fern) + glied(k, f, 7.2, 4.4, ...wade, haut) + glied(knoechel, f, 5.3, 5.3, 0, 0, fern ? 'hoseFern' : 'hemd') +
    glied(h, k, 11.4, 7.3, ...schenkel, haut) + glied(h, saum, 13.4, 12.2, schenkel[0], schenkel[1], fern ? 'hoseFern' : 'hose', true);
}
function arm(sh, e, h, seite, fern) {
  const v = seite < 0 ? [1.8, 0.8] : [0.8, 1.8], haut = fern ? 'hautFern' : 'haut';
  return glied(sh, e, 7.4, 5.4, ...v, haut) + glied(e, h, 5.6, 3.8, v[1], v[0], haut) +
    `<circle cx="${r1(h[0])}" cy="${r1(h[1])}" r="5.200" fill="${STOFF[haut][1]}"/><path d="M${r1(h[0] - 2)} ${r1(h[1] - 3.4)}a4.200 4.200 0 0 1 5.200 2.600" stroke="${STOFF[haut][0]}" stroke-width="1.400" fill="none"/>`;
}

function geraet(id) {
  const g = typeof gewicht === 'function' ? gewicht(id) : undefined;
  return g ?? (GERAETE[id].kb ? 12 : 1);
}

function drawFigure(id, k = 0) {
  const [a, b] = POSES[id], g = GERAETE[id], p = mix(a, b, k), s = skeleton(p), st = geraet(id);
  const at = n => typeof n === 'string' ? s[n] : n;
  const bf = BAND_FARBE[st] || BAND_FARBE[1];
  let back = '', mid = '', front = '';
  const tief = [s.hip, s.sh, s.head, s.kneeN, s.kneeF, s.footN, s.footF].filter(q => q[1] > 140).map(q => q[0]);
  const x1 = Math.min(...tief) - 16, x2 = Math.max(...tief) + 22;
  back += `<ellipse cx="${r1((x1 + x2) / 2 - 5)}" cy="217" rx="${r1((x2 - x1) / 2 + 10)}" ry="6.500" fill="#150206" fill-opacity=".42"/>`;
  if (g.post) back += `<path d="M${g.post - 5} 215V-160H${g.post + 5}V215Z" fill="#f3e3d2"/><path d="M${g.post + 1.5} 215V-160H${g.post + 5}V215Z" fill="#b98d78"/>` + (g.band ? `<path d="M${g.post - 7} 78H${g.post + 7}V87H${g.post - 7}Z" fill="#2b1620"/>` : '');
  if (g.bench) { const [x, y, w] = g.bench; back += `<path d="M${x + 16} 215L${x + 20} ${y + 8}M${x + w - 16} 215L${x + w - 20} ${y + 8}M${x + 9} 215H${x + 25}M${x + w - 25} 215H${x + w - 9}" stroke="#1d0d15" stroke-width="5"/><rect x="${x - 2}" y="${y - 2}" width="${w + 4}" height="12" rx="5.500" fill="#2b1620"/><path d="M${x + 4} ${y + 0.5}H${x + w - 4}" stroke="#a88088" stroke-width="2"/>`; }
  for (const [u, v] of g.band || []) front += bandLinie(at(u), at(v), bf, st);
  if (g.loop) {
    const N = { knee: [s.kneeN, s.hip], ankle: [s.footN, s.kneeN], feet: [s.soleN, s.footN] }[g.loop];
    const F = { knee: [s.kneeF, s.hip], ankle: [s.footF, s.kneeF], feet: [s.soleF, s.footF] }[g.loop];
    const on = ([j, up], f) => [j[0] + (up[0] - j[0]) * f, j[1] + (up[1] - j[1]) * f];
    const n = on(N, 0.27), f = on(F, 0.27);
    const dx = N[1][0] - N[0][0], dy = N[1][1] - N[0][1], d = Math.hypot(dx, dy) || 1, w = g.loop === 'knee' ? 9.6 : 7;
    if (g.loop !== 'knee') mid += bandLinie(n, f, bf, st);
    front += bandLinie([n[0] - dy / d * w, n[1] + dx / d * w], [n[0] + dy / d * w, n[1] - dx / d * w], bf, st + 2.5);
  }
  let kb = '';
  if (g.kb) {
    const fa = Math.atan2(s.handN[1] - s.elbN[1], s.handN[0] - s.elbN[0]) / RAD - 90;
    kb = `<g transform="translate(${r1(s.handN[0])} ${r1(s.handN[1])}) rotate(${r1(g.kb === 'hang' ? 0 : g.kb === 'swing' ? fa : fa + 215)})">${kettlebellForm(st, KG_FARBE[st] || '#2f7fe6')}</g>`;
  }
  const rumpf = `<g transform="translate(${r1(s.hip[0])} ${r1(s.hip[1])}) rotate(${r1(p.t)})">` +
    form('M-12.500 -12C-15 -4 -13.500 6 -9 10H9C12.500 6 13 -4 11.500 -12Z', p.t, 14, 'hose', -4) +
    form('M-11.500 -8C-12.500 -18 -13 -26 -14.500 -36C-15.500 -46 -13 -57 -6 -61.500C-2 -63.500 4 -63 7 -60.500C12 -56 15 -48 15 -41C15 -31 11.500 -22 11.800 -8Q0 -4.500 -11.500 -8Z', p.t, 15, 'hemd', -34) +
    `<path d="M8.500 -27C6 -24 1 -23 -3 -24M10.500 -14C6 -11 -2 -11 -7 -13" stroke="#a5776f" stroke-opacity=".55" stroke-width="1.300" fill="none"/></g>`;
  const seiteN = p.kN ?? 1, seiteF = p.kF ?? 1;
  const far = bein(s.hip, s.kneeF, s.footF, seiteF, true, p.aF) + arm(s.sh, s.elbF, s.handF, p.eF ?? -1, true);
  const near = bein(s.hip, s.kneeN, s.footN, seiteN, false, p.aN), armN = arm(s.sh, s.elbN, s.handN, p.eN ?? -1, false);
  const hinten = g.kb === 'rack';
  return back + far + mid + kopf(s) + near + rumpf + (hinten ? '' : kb) + front + armN + (hinten ? kb : '');
}
