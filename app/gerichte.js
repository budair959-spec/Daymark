// Gerichte von oben auf gedecktem Tisch, komplett aus Formen gezeichnet.
'use strict';

const RAD = Math.PI / 180;
const FARBVERLAUF = new Set();
// Rundlicher Farbverlauf je Farbe, einmal pro Seite angelegt
function gr(c) {
  const id = 'f' + c.slice(1);
  if (!FARBVERLAUF.has(id)) {
    FARBVERLAUF.add(id);
    let d = document.querySelector('#farben');
    if (!d) { document.body.insertAdjacentHTML('beforeend', '<svg id="farben" width="0" height="0" style="position:absolute" aria-hidden="true"><defs></defs></svg>'); d = document.querySelector('#farben'); }
    d.insertAdjacentHTML('beforeend', `<radialGradient id="${id}" cx=".66" cy=".28" r=".82"><stop offset="0" stop-color="${misch(c, '#ffffff', 0.55)}"/><stop offset=".38" stop-color="${c}"/><stop offset="1" stop-color="${misch(c, '#2a0a10', 0.5)}"/></radialGradient>`);
  }
  return `url(#${id})`;
}

const GLASUR = { weiss: ['#fdfaf6', '#e6dcd4', '#fffefc'], blau: ['#2f6f93', '#173f5a', '#3f86ab'], gruen: ['#7da38b', '#486b57', '#93b8a0'], rot: ['#c4553a', '#7c2a1e', '#d96c4e'], dunkel: ['#3b3236', '#1b1417', '#4c4247'], glas: ['#d5e6ea', '#9fbcc4', '#eaf5f7'] };
const TISCH = {
  holz: ['#c98a58', '#8f5530', n => [0, 48, 96, 144, 192].map((y, i) => `<rect y="${y}" width="320" height="48" fill="${i % 2 ? '#c08150' : '#cd8f5e'}"/><path d="M0 ${y}H320" stroke="#7a4425" stroke-width="1.600"/><path d="M${20 + i * 30} ${y + 14}q60 6 120 0t140 2M${i * 20} ${y + 32}q50 -5 110 0t160 -2" stroke="#8f5530" stroke-opacity=".35" fill="none" stroke-width="1.400"/>`).join('')],
  leinen: ['#e9c9b0', '#c08f74', () => `<path d="${Array.from({ length: 27 }, (_, i) => `M0 ${i * 9}H320`).join('')}${Array.from({ length: 36 }, (_, i) => `M${i * 9} 0V240`).join('')}" stroke="#b98468" stroke-opacity=".22"/><path d="M0 28H320M0 36H320M288 0V240M296 0V240" stroke="#c4553a" stroke-opacity=".7" stroke-width="3"/>`],
  stein: ['#8fb3b5', '#55797f', () => `<path d="M-10 60Q80 20 150 70T340 50M-10 190Q90 150 180 200T340 170M200 -10Q230 60 330 90" stroke="#d7eaea" stroke-opacity=".5" fill="none" stroke-width="2"/>`],
  dunkel: ['#5a2a2a', '#30100f', n => [0, 60, 120, 180].map((y, i) => `<path d="M0 ${y}H320" stroke="#220a0a" stroke-width="2"/><path d="M${i * 24} ${y + 24}q80 6 150 0t170 2" stroke="#7d4340" stroke-opacity=".6" fill="none" stroke-width="1.400"/>`).join('')]
};

function dish(r, cls = '') {
  const [form, glasur, inhalt, tisch, ...tops] = r.bild, g = GLASUR[glasur], t = TISCH[tisch], n = 'd' + (++szNr);
  const C = (x, y, s, c) => `<circle cx="${x}" cy="${y}" r="${s}" fill="${gr(c)}"/>`;
  const E = (x, y, a, b, c, w = 0) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${gr(c)}" transform="rotate(${w} ${x} ${y})"/>`;
  const R = (x, y, w, h, f, rot = 0, q = 4) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${q}" fill="${gr(f)}" transform="rotate(${rot} ${x} ${y})"/>`;
  const F = (x, y, s, c, o = 1) => `<circle cx="${x}" cy="${y}" r="${s}" fill="${c}" fill-opacity="${o}"/>`;
  const many = (list, fn) => list.map((p, i) => fn(p[0], p[1], i)).join('');
  const gurke = l => many(l, (x, y) => C(x, y, 11.5, '#3f8a3b') + F(x, y, 9.4, '#dff2c0') + F(x, y, 5.5, '#c4e39b') + many([[-2, -2], [2, -1], [0, 2.4]], (a, b) => F(x + a, y + b, 0.9, '#f6fbe6')));
  const blaetter = l => many(l, (x, y, i) => `<path transform="translate(${x} ${y}) rotate(${i * 67})" d="M0 0C4 -7 12 -7 16 0C12 5 4 5 0 0Z" fill="${gr('#3f9a46')}"/><path transform="translate(${x} ${y}) rotate(${i * 67})" d="M1 0H14" stroke="#d2f0b8" stroke-opacity=".6" stroke-width=".8"/>`);
  const T = {
    swirl: () => `<path d="M58 100Q80 60 124 74T134 126Q100 146 76 122T104 92" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="7" stroke-linecap="round"/>`,
    honey: () => `<path d="M52 122Q70 108 88 124T122 126Q136 118 146 124" fill="none" stroke="#e79a1f" stroke-width="4.600" stroke-linecap="round"/><path d="M54 120Q70 107 87 122" fill="none" stroke="#ffe3a0" stroke-width="1.400" stroke-linecap="round"/>`,
    oats: () => many([[62, 78], [70, 92], [56, 98], [74, 108], [62, 116], [82, 84], [86, 99], [52, 86], [76, 121], [68, 67], [92, 112], [79, 72]], (x, y, i) => E(x, y, 7, 4.8, i % 2 ? '#d9ab6c' : '#ecca94', i * 37) + `<path d="M${x - 4} ${y}h8" stroke="#a87437" stroke-width=".9" transform="rotate(${i * 37} ${x} ${y})"/>`),
    berries: () => many([[114, 70], [131, 80], [118, 90], [137, 98], [122, 109], [104, 82], [108, 101], [134, 118], [146, 86]], (x, y, i) => i % 3 === 1 ? many([[-4, -3], [3, -5], [5, 2], [-1, 3], [-6, 3], [2, 7]], (a, b) => C(x + a, y + b, 4.4, '#d92a52')) : C(x, y, i % 3 ? 7.4 : 9.4, '#4650b8') + `<path d="M${x - 2.500} ${y - 1}l2.500 -2 2.500 2 -1 2.600h-3Z" fill="#232a66"/>`),
    nuts: () => many([[92, 62], [98, 130], [90, 142], [120, 132]], (x, y, i) => `<g transform="rotate(${i * 50} ${x} ${y})"><path d="M${x - 10} ${y}q4 -11 10 -7q6 -4 10 7q-4 9 -10 6q-6 3 -10 -6Z" fill="${gr('#a86a35')}"/><path d="M${x - 7} ${y}q3 -4 6 0t7 0" stroke="#6b3a18" stroke-width="1.200" fill="none"/></g>`),
    cinnamon: () => many([[62, 118], [70, 126], [84, 132], [100, 126], [112, 134], [124, 124], [92, 118], [78, 114], [108, 117], [134, 112], [96, 140]], (x, y, i) => F(x, y, 1.3 + i % 3 * 0.5, '#a5562a', 0.85)) + `<g transform="rotate(-28 128 132)"><rect x="108" y="127" width="44" height="9" rx="4" fill="${gr('#a5562a')}"/><path d="M110 131.500H150" stroke="#5e2a10" stroke-width="1.600"/></g>`,
    banana: () => many([[72, 80], [90, 70], [110, 70], [128, 80], [66, 99], [85, 92], [105, 92], [124, 100]], (x, y, i) => E(x, y, 12.5, 11.5, '#f3cf5c', i * 20) + F(x, y, 9, '#fff0b8') + many([[-2.5, 0], [2, -2], [1.5, 2.500]], (a, b) => F(x + a, y + b, 1, '#b98a2c'))),
    bread: () => R(68, 88, 50, 68, '#8a5227', -14, 16) + R(68, 88, 41, 59, '#c18a54', -14, 13) + many([[60, 74], [74, 82], [62, 96], [76, 104], [70, 92], [58, 84], [80, 72]], (x, y, i) => i % 2 ? F(x, y, 1.6, '#7a4320') : E(x, y, 3, 1.6, '#f0d6a4', i * 40)),
    bread2: () => many([[70, 98, -8], [130, 98, 8]], (x, y, i) => R(x, y, 50, 80, '#8a5227', i ? 8 : -8, 17) + R(x, y, 41, 71, '#fff9ee', i ? 8 : -8, 14) + many([[-9, -22], [6, -12], [-4, 4], [9, 18], [-8, 26], [4, 30]], (a, b) => F(x + a, y + b, 4.5, '#ffffff') + F(x + a - 1.5, y + b + 2, 3, '#ecdcc8', 0.5))),
    egg: () => many([[108, 74], [126, 84], [112, 92], [130, 102], [116, 112], [98, 100], [140, 90], [100, 84]], (x, y, i) => E(x, y, 15, 11.5, i % 2 ? '#ffcb3d' : '#ffe07a', i * 48)),
    tomato: () => many([[84, 140], [106, 146], [128, 139]], (x, y, i) => C(x, y, 12.5, '#d8301d') + F(x, y, 9.4, '#f4694f') + many([[0, -5], [4.500, 2.500], [-4.500, 2.500]], (a, b) => `<ellipse cx="${x + a}" cy="${y + b}" rx="2.600" ry="3.400" fill="#ffc48a"/>`)),
    cucumber: () => gurke([[64, 72], [74, 90], [66, 108], [74, 126], [126, 72], [136, 90], [128, 108], [134, 126]]),
    cucumber2: () => gurke([[66, 88], [84, 122], [132, 96]]),
    cucumber3: () => gurke([[92, 40], [112, 40], [102, 54]]),
    herbs: () => blaetter([[86, 70], [104, 92], [122, 74], [92, 112], [126, 114], [76, 96], [108, 128]]),
    pancakes: () => many([[98, 116], [100, 108], [96, 100], [100, 92]], (x, y) => E(x, y + 4, 43, 41, '#a55f24') + E(x, y, 43, 41, '#e0a052')) + `<ellipse cx="100" cy="92" rx="36" ry="34" fill="#f0bd74" fill-opacity=".75"/><rect x="74" y="72" width="17" height="15" rx="3" fill="${gr('#ffe58a')}" transform="rotate(-14 82 80)"/>`,
    potatoes: () => many([[64, 80], [88, 66], [62, 106], [86, 94], [112, 62]], (x, y, i) => E(x, y, 17, 13.5, i % 2 ? '#eec25a' : '#f7d67c', i * 34) + F(x - 4, y + 3, 0.9, '#a5762a') + F(x + 5, y - 2, 0.8, '#a5762a')),
    potatoes2: () => many([[60, 112], [76, 124], [94, 134], [78, 106], [60, 128], [94, 116], [112, 128], [78, 142]], (x, y, i) => R(x, y, 19, 16, i % 2 ? '#e8b64e' : '#f5d077', i * 25, 6)),
    dip: () => C(118, 114, 33, '#c4553a') + F(118, 114, 27, '#fffdf7') + `<path d="M100 112Q112 96 128 104T132 124Q118 134 108 122" fill="none" stroke="#e9dfd0" stroke-width="4" stroke-linecap="round"/>` + many([[108, 106], [122, 100], [130, 114], [112, 122], [120, 112], [126, 126]], (x, y, i) => `<rect x="${x}" y="${y}" width="6" height="2.200" rx="1" fill="#2f8a3a" transform="rotate(${i * 50} ${x} ${y})"/>`),
    lentils: () => many(Array.from({ length: 46 }, (_, i) => [100 + Math.cos(i * 2.4) * Math.sqrt(i) * 9, 100 + Math.sin(i * 2.4) * Math.sqrt(i) * 9]), (x, y, i) => E(r1(x), r1(y), 4.6, 3.6, i % 3 ? '#e8923e' : '#c96a24', i * 30)),
    chickpeas: () => many([[70, 78], [90, 66], [114, 70], [132, 84], [62, 102], [136, 112], [102, 100], [82, 130], [114, 132], [100, 82]], (x, y) => C(x, y, 9, '#eec47c') + `<path d="M${x - 1} ${y - 6}q3 3 0 7" stroke="#b98a44" stroke-width="1.200" fill="none"/>`),
    peppers: () => many([[80, 88], [120, 94], [94, 118], [124, 124], [70, 114], [106, 72], [112, 110]], (x, y, i) => `<path transform="translate(${x} ${y}) rotate(${i * 47})" d="M-10 3Q0 -9 10 3L8 6Q0 -3 -8 6Z" fill="${gr(i % 2 ? '#e23b26' : '#ffbe1f')}"/>`),
    chicken: () => `<path d="M54 74Q74 42 116 50Q148 56 136 82Q116 104 82 104Q48 98 54 74Z" fill="${gr('#d08038')}"/><path d="M66 72Q84 54 114 60M72 86Q96 92 122 78" stroke="#ffdca0" stroke-opacity=".6" stroke-width="2.400" fill="none" stroke-linecap="round"/><path d="M76 58L88 98M94 53L106 97M112 53L123 88" stroke="#6e3410" stroke-width="4" stroke-linecap="round" stroke-opacity=".85"/>`,
    carrots: () => many([[122, 104], [138, 96], [126, 120], [142, 112], [130, 136], [146, 126]], (x, y, i) => E(x, y, 9.4, 8.4, '#ec7420', i * 30) + F(x, y, 4, '#ffb368') + F(x, y, 1.4, '#e8842e')),
    salmon: () => `<path d="M48 78Q80 42 130 54Q150 66 134 86Q96 106 58 104Q42 94 48 78Z" fill="${gr('#f47c56')}"/><path d="M66 70Q78 84 70 102M84 60Q98 78 90 102M104 55Q118 72 110 96M122 55Q134 70 126 88" stroke="#ffd3bd" stroke-width="3.400" fill="none" stroke-linecap="round"/><path d="M52 98Q90 108 130 88" stroke="#a83c26" stroke-opacity=".5" stroke-width="2" fill="none"/>`,
    peas: () => many([[116, 110], [127, 106], [138, 111], [120, 121], [132, 120], [111, 130], [124, 132], [104, 117], [142, 122], [136, 132], [146, 104], [116, 141]], (x, y, i) => C(x, y, 6.6, i % 2 ? '#4fa336' : '#74c94b')),
    broccoli: () => many([[128, 118], [74, 124], [104, 134]], (x, y) => `<path d="M${x} ${y}l-3 13h7Z" fill="#a8cf7c"/>` + many([[-8, 0], [0, -7], [8, -1], [-3, -2], [4, 3]], (a, b) => C(x + a, y + b, 7, '#3f9040'))),
    lemon: () => many([[148, 78], [140, 62]], (x, y) => C(x, y, 13, '#ffcf33') + F(x, y, 10, '#fff3b0') + `<path d="${[0, 60, 120].map(w => `M${r1(x - 8.5 * Math.cos(w * RAD))} ${r1(y - 8.5 * Math.sin(w * RAD))}L${r1(x + 8.5 * Math.cos(w * RAD))} ${r1(y + 8.5 * Math.sin(w * RAD))}`).join('')}" stroke="#ffcf33" stroke-width="1.600"/>`),
    rice: () => many(Array.from({ length: 34 }, (_, i) => [74 + Math.cos(i * 2.4) * Math.sqrt(i) * 6, 92 + Math.sin(i * 2.4) * Math.sqrt(i) * 6.6]), (x, y, i) => `<rect x="${r1(x - 5)}" y="${r1(y - 2)}" width="10" height="4.200" rx="2.100" fill="${i % 3 ? '#fffdf4' : '#e6d9bd'}" transform="rotate(${i * 53} ${r1(x)} ${r1(y)})"/>`),
    tofu: () => many([[112, 68], [132, 80], [114, 90], [136, 102], [96, 80], [116, 110]], (x, y, i) => R(x, y + 2, 21, 21, '#b8752c', i * 19, 4) + R(x, y, 18, 17, '#f5d898', i * 19, 3) + `<path d="M${x - 5} ${y - 3}h10M${x - 5} ${y + 3}h10" stroke="#b8752c" stroke-opacity=".75" stroke-width="1.700" transform="rotate(${i * 19} ${x} ${y})"/>`),
    sesame: () => many([[104, 62], [122, 72], [108, 98], [128, 92], [140, 88], [92, 72], [120, 102], [100, 108]], (x, y, i) => `<ellipse cx="${x}" cy="${y}" rx="2.200" ry="1.300" fill="${i % 3 ? '#fff3d0' : '#2b1620'}" transform="rotate(${i * 50} ${x} ${y})"/>`),
    tuna: () => many([[66, 78], [74, 96], [66, 114], [78, 82], [72, 128], [126, 78], [134, 96], [126, 114], [136, 82], [132, 128]], (x, y, i) => E(x, y, 11, 6, i % 2 ? '#d79a82' : '#efc3ac', i * 33))
  };
  const schale = form === 'bowl'
    ? `<circle cx="100" cy="100" r="90" fill="${gr(g[0])}"/><circle cx="100" cy="100" r="86" fill="none" stroke="${g[2]}" stroke-width="2.600"/><circle cx="100" cy="100" r="78" fill="${misch(g[1], '#1a0508', 0.35)}"/><circle cx="100" cy="102" r="75" fill="${gr(inhalt)}"/>`
    : `<circle cx="100" cy="100" r="94" fill="${gr(g[0])}"/><circle cx="100" cy="100" r="91.500" fill="none" stroke="${g[2]}" stroke-width="2.200"/><circle cx="100" cy="100" r="70" fill="${misch(g[0], g[1], 0.35)}"/><circle cx="101" cy="102" r="67" fill="${gr(misch(g[0], g[2], 0.5))}"/>`;
  const besteck = `<g transform="translate(36 34) rotate(-6)" fill="#efe6e0"><path d="M-3 60Q-4 40 -9 34Q-12 28 -12 4Q-12 1 -10 1Q-8 1 -8 4V24Q-8 26 -6.500 26Q-5 26 -5 24V3Q-5 0 -3 0Q-1 0 -1 3V24Q-1 26 .5 26Q2 26 2 24V4Q2 1 4 1Q6 1 6 4Q6 28 3 34Q-2 40 -1 60L2 170Q2 175 -2 175Q-6 175 -6 170Z" fill="${gr('#d9cfc9')}"/></g>`;
  const sprenkel = glasur === 'weiss' || glasur === 'glas' ? '' : `<g fill="#fff" fill-opacity=".4">${[[24, 78], [18, 112], [40, 156], [74, 180], [128, 182], [164, 154], [182, 110], [176, 66], [146, 28], [96, 14], [52, 30]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${0.8 + i % 3 * 0.4}"/>`).join('')}</g>`;
  return `<svg class="dish ${cls}" viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${n}t" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3d6" stop-opacity=".55"/><stop offset=".45" stop-color="#fff3d6" stop-opacity="0"/><stop offset="1" stop-color="#1d060a" stop-opacity=".5"/></linearGradient><filter id="${n}s" x="-20%" y="-20%" width="150%" height="150%"><feColorMatrix values="0 0 0 0 .16 0 0 0 0 .04 0 0 0 0 .06 0 0 0 .55 0"/><feOffset dx="-2.200" dy="3.200"/><feGaussianBlur stdDeviation="1.500"/></filter></defs>
  <rect width="320" height="240" fill="${t[0]}"/>${t[2]()}<rect width="320" height="240" fill="url(#${n}t)"/><path d="M320 0H214L120 240H238L320 60Z" fill="#fff3d6" fill-opacity=".13"/>
  <g transform="translate(-10 12)" fill="#2a0a10" fill-opacity=".34"><circle cx="162" cy="120" r="${form === 'bowl' ? 95 : 98}"/></g>${besteck}
  <g transform="translate(60 18) scale(1.02)">${schale}${sprenkel}<g transform="translate(-20 -20) scale(1.2)">${tops.map((x, i) => `<use href="#${n}z${i}" filter="url(#${n}s)"/><g id="${n}z${i}">${T[x]()}</g>`).join('')}</g><path d="M150 26A90 90 0 0 1 188 78" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/></g></svg>`;
}
