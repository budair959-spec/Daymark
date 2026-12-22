// Räume mit rundem Fenster. Der Himmel im Fenster folgt der Uhrzeit.
'use strict';

const RAUM = {
  gym: { w: ['#c4513a', '#8b2520', '#470c13'], b: ['#5b171a', '#24060c'], deko: '#6a181a', dunkel: '#3a0a10' },
  home: { w: ['#2f8d9e', '#125468', '#07293a'], b: ['#c98455', '#5c2c20'], deko: '#0e4a5d', dunkel: '#07293a' }
};
const HIMMEL = {
  morgen: { s: ['#8cc3cf', '#ffd9b0', '#ff9f78'], licht: '#ffdcae', sonne: [206, 96, 24], kontur: ['#d98a7c', '#8f4a58'], dim: 0.02 },
  tag: { s: ['#4fa3d1', '#a9dbe6', '#fdf3d4'], licht: '#fff3d6', sonne: [214, 14, 17], kontur: ['#8fbccb', '#4d8299'], dim: 0 },
  abend: { s: ['#4b2a63', '#e0566a', '#ffb765'], licht: '#ffc385', sonne: [196, 112, 32], kontur: ['#a83c5c', '#54203f'], dim: 0.12 },
  nacht: { s: ['#0a1436', '#1f3a6e', '#5b6fa3'], licht: '#c3d4ff', sonne: [212, 18, 15], kontur: ['#24386a', '#0d1838'], dim: 0.3 }
};
function tageszeit(h = new Date().getHours()) { return h >= 5 && h < 10 ? 'morgen' : h >= 10 && h < 16 ? 'tag' : h >= 16 && h < 21 ? 'abend' : 'nacht'; }

const FX = 150, FY = 68, FR = 112; // Fenster: Mitte und Radius
let szNr = 0;

function draussen(ort, z, zeit) {
  const [fern, nah] = z.kontur;
  if (ort === 'home') return `<path d="M30 150Q80 104 130 136T220 118T280 140V190H30Z" fill="${fern}"/><path d="M30 168Q90 138 150 160T280 150V190H30Z" fill="${nah}"/>` +
    [[60, 158, 1], [76, 154, 0.75], [226, 154, 1.1], [246, 152, 0.8], [108, 156, 0.55]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -40L11 -18H6L15 0H-15L-6 -18H-11Z" fill="${misch(nah, '#04121a', 0.25)}"/>`).join('');
  const haus = [[36, 118, 26], [60, 98, 20], [84, 128, 24], [112, 110, 16], [132, 134, 30], [168, 104, 18], [190, 126, 26], [220, 92, 20], [244, 116, 26]];
  const vorn = [[30, 146, 34], [70, 138, 22], [98, 152, 34], [140, 144, 24], [172, 154, 30], [206, 136, 26], [238, 148, 34]];
  const lampen = zeit === 'tag' || zeit === 'morgen' ? '' : vorn.flatMap(([x, y, w], i) => [0, 1, 2, 3, 4].filter(n => (n * 7 + i * 3) % 4 < 2).map(n => `<rect x="${x + 5 + (n % 3) * 8}" y="${y + 6 + (n * 5 % 3) * 8}" width="3.200" height="4" fill="#ffd98a"/>`)).join('');
  return haus.map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="110" fill="${fern}"/>`).join('') + `<path d="M229 92V66" stroke="${fern}" stroke-width="2"/>` + vorn.map(([x, y, w]) => `<rect x="${x}" y="${y}" width="${w}" height="80" fill="${nah}"/>`).join('') + lampen;
}

function moebel(ort, r) {
  if (ort === 'gym') {
    const regal = [[20, 16], [-14, 12], [-48, 20], [-84, 24], [-122, 28], [-160, 32]], unten = [[14, 24], [-26, 28], [-68, 32], [-110, 20], [-152, 16]];
    const kb = ([x, kg], y) => { const rad = 9.5 + kg * 0.21; return `<g transform="translate(${x} ${r1(y - rad * 1.86 - 7)})">${kettlebellForm(kg, misch(KG_FARBE[kg], r.dunkel, 0.12), false)}</g>`; };
    return `<path d="M-190 206V112M38 206V112" stroke="${r.dunkel}" stroke-width="6"/><path d="M-194 146H42M-194 192H42" stroke="${r.dunkel}" stroke-width="7"/><path d="M-194 143H42M-194 189H42" stroke="#fff" stroke-opacity=".16" stroke-width="1.500"/>${regal.map(x => kb(x, 142)).join('')}${unten.map(x => kb(x, 188)).join('')}
    <path d="M282 206V-150M340 206V-150M520 206V-150" stroke="${r.dunkel}" stroke-width="9"/><path d="M285.500 206V-150M343.500 206V-150" stroke="#fff" stroke-opacity=".1" stroke-width="1.500"/><path d="M252 44H620" stroke="#c9b3ac" stroke-width="4"/>${[[262, 46, 8, '#e23a30'], [272, 40, 7, '#2f7fe6'], [280.5, 30, 6, '#f7c02c']].map(([x, h, w, c]) => `<rect x="${x}" y="${44 - h}" width="${w}" height="${h * 2}" rx="3.500" fill="${misch(c, r.dunkel, 0.35)}"/><rect x="${x + w - 2.4}" y="${46 - h}" width="1.600" height="${h * 2 - 4}" rx=".8" fill="#fff" fill-opacity=".3"/>`).join('')}`;
  }
  const blatt = (w, l, c, x = 6, y = 158) => `<g transform="translate(${x} ${y}) rotate(${w})"><path d="M0 0C-13 ${-l * 0.35} -13 ${-l * 0.8} 0 ${-l}C13 ${-l * 0.8} 13 ${-l * 0.35} 0 0Z" fill="${c}"/><path d="M0 0V${-l * 0.9}" stroke="#fff" stroke-opacity=".22" stroke-width="1.300"/></g>`;
  return `${blatt(-62, 58, '#0f5a4a')}${blatt(58, 52, '#15705a')}${blatt(-34, 78, '#16795c')}${blatt(30, 74, '#1d8d66')}${blatt(-10, 92, '#28a274')}${blatt(12, 60, '#36b583')}
  <path d="M-15 156H27L22 200Q21 204 17 204H-5Q-9 204 -10 200Z" fill="#e06a4a"/><path d="M12 156H27L22 200Q21 204 17 204H10Z" fill="#ff9a72"/><path d="M-17 152H29V162H-17Z" fill="#c4553a"/>
  <path d="M352 206V-20" stroke="#07212e" stroke-width="4"/><path d="M328 -22L338 -56H366L376 -22Z" fill="#ffd9a0"/><ellipse cx="352" cy="-22" rx="24" ry="4" fill="#fff3d6"/>
  <path d="M262 150Q262 134 278 134H420Q436 134 436 150V196H262Z" fill="#c98a2e"/><path d="M254 164Q254 152 266 152Q278 152 278 164V204H254Z" fill="#e0a23f"/><path d="M278 170H436V200H278Z" fill="#b57722"/><path d="M280 168H434" stroke="#ffd27a" stroke-width="2" stroke-opacity=".7"/><path d="M262 204V211M430 204V211" stroke="#3a1a12" stroke-width="5"/>
  <rect x="-150" y="-20" width="70" height="88" rx="3" fill="#f3e3d2"/><rect x="-143" y="-13" width="56" height="74" fill="#0c3f50"/><circle cx="-110" cy="18" r="15" fill="#ff9a72"/><path d="M-143 44Q-120 26 -87 46V61H-143Z" fill="#ffd9a0"/>`;
}

// Vier Ebenen übereinander: Raum, Dunkelheit, Ring, Figur. Nur die Figur wird beim Bewegen neu gemalt.
// opt: klein = ohne Möbel; ring = Fortschrittsring; leben = Figur bewegt sich; box = Ausschnitt
function szene(ort, id, k = 0, opt = {}) {
  const r = RAUM[ort], zeit = opt.zeit || tageszeit(), z = HIMMEL[zeit], n = 's' + (++szNr), [sx, sy, sr] = z.sonne;
  const box = opt.box || (opt.klein ? '34 -16 232 254' : '12 -58 276 300'), boden = 193;
  const ebene = (cls, inhalt) => `<svg class="${cls}" viewBox="${box}" preserveAspectRatio="${opt.par || 'xMidYMax meet'}" aria-hidden="true">${inhalt}</svg>`;
  return `<span class="szene ${opt.cls || ''}" role="img" aria-label="${esc(UEBUNGEN[id].name)}">` + ebene('raum', `
  <defs><linearGradient id="${n}h" x1="0" y1="0" x2="0" y2="1">${z.s.map((c, i) => `<stop offset="${[0, 0.5, 0.86][i]}" stop-color="${c}"/>`).join('')}</linearGradient>
  <radialGradient id="${n}w" gradientUnits="userSpaceOnUse" cx="${FX}" cy="${FY}" r="430">${r.w.map((c, i) => `<stop offset="${[0.2, 0.52, 1][i]}" stop-color="${misch(c, r.dunkel, z.dim)}"/>`).join('')}</radialGradient>
  <linearGradient id="${n}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${misch(r.b[0], r.dunkel, z.dim)}"/><stop offset="1" stop-color="${r.b[1]}"/></linearGradient>
  <radialGradient id="${n}l"><stop offset="0" stop-color="${z.licht}" stop-opacity=".95"/><stop offset=".55" stop-color="${z.licht}" stop-opacity=".5"/><stop offset="1" stop-color="${z.licht}" stop-opacity="0"/></radialGradient>
  <linearGradient id="${n}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${z.licht}" stop-opacity=".2"/><stop offset="1" stop-color="${z.licht}" stop-opacity="0"/></linearGradient>
  <linearGradient id="${n}f" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${r.dunkel}"/><stop offset="1" stop-color="${misch(r.w[0], z.licht, 0.45)}"/></linearGradient>
  <clipPath id="${n}c"><circle cx="${FX}" cy="${FY}" r="${FR}"/></clipPath>
  ${ort === 'gym' ? `<pattern id="${n}m" width="44" height="28" patternUnits="userSpaceOnUse"><path d="M0 .5H44M0 14.500H44M11 0V14M33 14V28" stroke="${r.dunkel}" stroke-opacity=".28" stroke-width="1.300"/><path d="M12 2.500H43M0 16.500H31" stroke="#fff" stroke-opacity=".05" stroke-width="1"/></pattern>` : `<pattern id="${n}m" width="34" height="60" patternUnits="userSpaceOnUse"><path d="M.5 0V60" stroke="${r.dunkel}" stroke-opacity=".34" stroke-width="1.400"/><path d="M2 0V60" stroke="#fff" stroke-opacity=".07" stroke-width="1"/></pattern>`}</defs>
  <rect x="-1500" y="-1200" width="3300" height="1400" fill="url(#${n}w)"/><rect x="-1500" y="-1200" width="3300" height="1400" fill="url(#${n}m)"/>
  <circle cx="${FX}" cy="${FY}" r="${FR * 1.75}" fill="url(#${n}l)" opacity=".3"/>
  <g class="fenster"><circle cx="${FX}" cy="${FY}" r="${FR + 9}" fill="url(#${n}f)"/><g clip-path="url(#${n}c)"><rect x="30" y="-50" width="240" height="240" fill="url(#${n}h)"/>
  ${zeit === 'nacht' ? [[70, 20], [96, -16], [120, 34], [180, -24], [232, 52], [64, 70], [150, 6], [246, 86], [104, 66]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 0.9 : 1.6}" fill="#fff" fill-opacity=".85"/>`).join('') : ''}
  <circle cx="${sx}" cy="${sy}" r="${sr * 2.6}" fill="${z.licht}" fill-opacity=".22"/><circle cx="${sx}" cy="${sy}" r="${sr * 1.6}" fill="${z.licht}" fill-opacity=".3"/><circle cx="${sx}" cy="${sy}" r="${sr}" fill="${zeit === 'nacht' ? '#f3f0ff' : '#fff6dd'}"/>
  ${zeit === 'nacht' ? '' : `<path d="M44 34h46a9 9 0 0 0-9-9 14 14 0 0 0-26-3 9 9 0 0 0-11 12ZM196 60h34a7 7 0 0 0-7-7 10 10 0 0 0-19-2 7 7 0 0 0-8 9Z" fill="#fff" fill-opacity=".42"/>`}
  ${draussen(ort, z, zeit)}<path d="M96 -60L30 90V130L130 -60Z" fill="#fff" fill-opacity=".1"/></g>
  <circle cx="${FX}" cy="${FY}" r="${FR}" fill="none" stroke="${r.dunkel}" stroke-width="3"/></g>
  ${opt.klein ? '' : `<g stroke-linecap="round">${moebel(ort, r)}</g>`}
  <rect x="-1500" y="${boden}" width="3300" height="1200" fill="url(#${n}b)"/><path d="M-1500 ${boden - 4}H1800" stroke="${r.dunkel}" stroke-width="8"/><path d="M-1500 ${boden}H1800" stroke="#fff" stroke-opacity=".14" stroke-width="1"/>
  <g stroke="${r.dunkel}" stroke-opacity=".34" stroke-width="1.400">${Array.from({ length: 33 }, (_, i) => { const x = FX + (i - 16) * 46; return `<path d="M${x} ${boden}L${FX + (i - 16) * 150} 560"/>`; }).join('')}${ort === 'gym' ? '<path d="M-1500 212H1800M-1500 246H1800M-1500 306H1800M-1500 400H1800"/>' : ''}</g>
  ${ort === 'home' ? `<ellipse cx="${FX}" cy="219" rx="150" ry="19" fill="#0a3345"/><ellipse cx="${FX}" cy="217" rx="150" ry="19" fill="#e7d3bd"/><ellipse cx="${FX}" cy="217" rx="135" ry="15.500" fill="none" stroke="#e06a4a" stroke-width="2.600"/><ellipse cx="${FX}" cy="217" rx="124" ry="13" fill="none" stroke="#125468" stroke-width="1.600"/>` : ''}
  <path d="M52 110L-34 224H334L248 110A${FR} ${FR} 0 0 1 52 110Z" fill="url(#${n}s)"/><ellipse cx="${FX}" cy="221" rx="${ort === 'gym' ? 178 : 160}" ry="24" fill="url(#${n}l)" opacity="${ort === 'gym' ? 0.62 : 0.42}"/>`) + '<span class="dimm"></span>' +
    (opt.ring ? ebene('ringe', ringe(r.dunkel)) : '') +
    ebene('vorn', (opt.leben ? `<g class="staub" fill="${z.licht}">${[[70, 150], [104, 96], [196, 130], [232, 168], [60, 190], [180, 176], [248, 120]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1 + i % 3 * 0.5}" style="animation-delay:${-i * 1.3}s"/>`).join('')}</g>` : '') +
      `<g class="figur ${opt.leben ? 'lebt' : ''}" data-fig="${id}" fill="none" stroke-linecap="round" stroke-linejoin="round">${drawFigure(id, k)}</g>`) + '</span>';
}

// Der Fensterrahmen als Fortschrittsring. setzeRing füllt ihn von 0 bis 1.
const ringe = dunkel => `<g fill="none" stroke-width="8" stroke-linecap="round" transform="rotate(-90 ${FX} ${FY})"><circle cx="${FX}" cy="${FY}" r="${FR + 9}" stroke="${dunkel}" stroke-opacity=".8"/><circle class="ring schein" opacity="0" cx="${FX}" cy="${FY}" r="${FR + 9}" stroke="#ffc760" stroke-opacity=".26" stroke-width="19" pathLength="100" stroke-dasharray="0 200"/><circle class="ring" opacity="0" cx="${FX}" cy="${FY}" r="${FR + 9}" stroke="#ffd584" pathLength="100" stroke-dasharray="0 200"/></g>`;
function setzeRing(wo, p) {
  const v = Math.max(0, Math.min(1, p)) * 100;
  for (const c of wo.querySelectorAll('.ring')) { c.style.strokeDasharray = r1(v) + ' 200'; c.style.opacity = v < 0.2 ? 0 : 1; }
}

// Nur das Fenster mit Ring, z. B. für den Wochenstand
function fenster(ort, inhalt = '') {
  const r = RAUM[ort], zeit = tageszeit(), z = HIMMEL[zeit], n = 's' + (++szNr), [sx, sy, sr] = z.sonne;
  return `<svg class="rund" viewBox="18 -64 264 264" aria-hidden="true"><defs><linearGradient id="${n}h" x1="0" y1="0" x2="0" y2="1">${z.s.map((c, i) => `<stop offset="${[0, 0.5, 0.86][i]}" stop-color="${c}"/>`).join('')}</linearGradient><clipPath id="${n}c"><circle cx="${FX}" cy="${FY}" r="${FR}"/></clipPath></defs>
  <g clip-path="url(#${n}c)"><rect x="30" y="-50" width="240" height="240" fill="url(#${n}h)"/><circle cx="${sx}" cy="${sy}" r="${sr * 1.8}" fill="${z.licht}" fill-opacity=".35"/><circle cx="${sx}" cy="${sy}" r="${sr}" fill="${zeit === 'nacht' ? '#f3f0ff' : '#fff6dd'}"/>${draussen(ort, z, zeit)}<rect x="30" y="-50" width="240" height="240" fill="${r.dunkel}" fill-opacity=".42"/></g>${ringe(r.dunkel)}${inhalt}</svg>`;
}
