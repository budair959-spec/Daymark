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
const limb = (a, w, col) => `<path d="M${pts(a)}" stroke="${col}" stroke-width="${w}"/>`;

function foot(e, ang = 0, col) {
  return `<g transform="translate(${r1(e[0])} ${r1(e[1])}) rotate(${r1(ang)})"><path d="M-5 -2 L-5 8 L17 8 Q17 2 9 0 L4 -4Z" fill="${col}"/></g>`;
}

function kettlebell(x, y, rot) {
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)})"><path d="M-8 9 L-6 -1 Q-5 -4 0 -4 Q5 -4 6 -1 L8 9" fill="none" stroke="var(--kb)" stroke-width="4.5"/><circle cy="19" r="13" fill="var(--kb)"/><path d="M-8 14 A10 10 0 0 1 0 9" fill="none" stroke="var(--kb-hi)" stroke-width="2.5"/></g>`;
}

function drawFigure(id, k = 0) {
  const [a, b] = POSES[id], g = GERAETE[id], p = mix(a, b, k), s = skeleton(p);
  const at = n => typeof n === 'string' ? s[n] : n;
  let back = '', mid = '', front = '';
  back += `<path d="M14 215H306" stroke="var(--floor)" stroke-width="3"/>`;
  if (g.post) back += `<path d="M${g.post} 215V14" stroke="var(--floor)" stroke-width="9"/>`;
  if (g.bench) { const [x, y, w] = g.bench; back += `<path d="M${x + 14} 215V${y + 6}M${x + w - 14} 215V${y + 6}" stroke="var(--floor)" stroke-width="7"/><path d="M${x} ${y + 4}H${x + w}" stroke="var(--floor)" stroke-width="11"/>`; }
  for (const [u, v] of g.band || []) front += `<path d="M${pts([at(u), at(v)])}" stroke="var(--band)" stroke-width="5"/>`;
  if (g.loop) {
    const N = { knee: [s.kneeN, s.hip], ankle: [s.footN, s.kneeN], feet: [s.soleN, s.footN] }[g.loop];
    const F = { knee: [s.kneeF, s.hip], ankle: [s.footF, s.kneeF], feet: [s.soleF, s.footF] }[g.loop];
    const on = ([j, up], f) => [j[0] + (up[0] - j[0]) * f, j[1] + (up[1] - j[1]) * f];
    const n = on(N, 0.26), f = on(F, 0.26);
    const dx = N[1][0] - N[0][0], dy = N[1][1] - N[0][1], d = Math.hypot(dx, dy) || 1, w = 9;
    if (g.loop !== 'knee') mid += `<path d="M${pts([n, f])}" stroke="var(--band)" stroke-width="5"/>`;
    front += `<path d="M${pts([[n[0] - dy / d * w, n[1] + dx / d * w], [n[0] + dy / d * w, n[1] - dx / d * w]])}" stroke="var(--band)" stroke-width="8"/>`;
  }
  let kb = '';
  if (g.kb) {
    const fa = Math.atan2(s.handN[1] - s.elbN[1], s.handN[0] - s.elbN[0]) / RAD - 90;
    kb = kettlebell(s.handN[0], s.handN[1], g.kb === 'hang' ? 0 : g.kb === 'swing' ? fa : fa + 215);
  }
  const far = limb([s.hip, s.kneeF, s.footF], 13, 'var(--far)') + foot(s.footF, p.aF, 'var(--shoe-far)') + limb([s.sh, s.elbF, s.handF], 10, 'var(--far)');
  const half = [(s.hip[0] + s.kneeN[0]) / 2, (s.hip[1] + s.kneeN[1]) / 2];
  const head = `<g transform="translate(${r1(s.head[0])} ${r1(s.head[1])}) rotate(${r1(s.ha / RAD)})"><path d="M-2 8 L-2 20" stroke="var(--skin)" stroke-width="10"/><circle r="13" fill="var(--skin)"/><path d="M11 -8 A13.5 13.5 0 1 0 -7 11.5 Q-4 2 -3 -3 Q5 -3 11 -8Z" fill="var(--hair)"/></g>`;
  const torso = `<path d="M${pts([s.hip, s.sh])}" stroke="var(--shirt)" stroke-width="25"/>`;
  const legN = limb([s.hip, s.kneeN, s.footN], 14, 'var(--skin)') + limb([s.hip, half], 19, 'var(--shorts)') + foot(s.footN, p.aN, 'var(--shoe)');
  const armN = limb([s.sh, s.elbN, s.handN], 11, 'var(--skin)');
  const kbBehind = g.kb === 'rack';
  return back + far + mid + head + legN + torso + (kbBehind ? '' : kb) + front + armN + (kbBehind ? kb : '');
}

function figure(id, k = 0, cls = '') {
  return `<svg class="fig ${cls}" viewBox="22 -14 256 236" data-fig="${id}" role="img" aria-label="${k < 0.5 ? 'Startposition' : 'Endposition'}"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${drawFigure(id, k)}</g></svg>`;
}
