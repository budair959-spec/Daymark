// Trainingsmusik im 4/4-Takt, für diese App komponiert. Sie folgt dem Timer: im Satz volle Kraft, in der Pause
// gedrosselt, die letzten vier Takte der Pause bauen sich auf, und der Satz beginnt genau auf der Eins.
'use strict';

// takte = Länge des vollen Teils, start = Takte, an denen ein Satz einsteigen kann, ton = Grundton für die Signaltöne
const STILE = {
  hiphop: { name: 'Hip-Hop', bpm: 144, takte: 32, start: [0, 16], ton: 698.46 },
  pop: { name: 'Pop', bpm: 132, takte: 32, start: [0, 16], ton: 587.33 },
  metal: { name: 'Metal', bpm: 168, takte: 32, start: [0, 16], ton: 523.25 },
  electro: { name: 'Electro', bpm: 156, takte: 32, start: [0, 16], ton: 659.26 }
};
const REIHE = ['hiphop', 'electro', 'pop', 'metal']; // Reihenfolge im Mix
const LAUT = { leise: 0.28, mittel: 0.55, laut: 0.78 };
const MARKE = 0.1; // Messmarke am Dateianfang, weil Browser MP3 unterschiedlich versetzt entpacken

const stuecke = new Map(); // höchstens zwei Stile entpackt im Speicher
let mischer = null, leiser = null, plan = null, probe = null, zuletztGeplant = 0;

const musikAn = () => S.musik !== 'aus';
const schlagLang = stil => 60 / STILE[stil].bpm;
function stilVon(x) {
  return STILE[S.musik] ? S.musik : REIHE[((L?.mix || 0) + (x.e ?? -1) + 1) % REIHE.length];
}
// Mit Musik verhält sich die App wie ein Musikspieler, ohne Musik laufen die Signaltöne neben anderer Musik
function sitzung(spielt) {
  try { if (navigator.audioSession) navigator.audioSession.type = spielt ? 'playback' : 'auto'; } catch { /* ältere Geräte */ }
}
// Fängt Spitzen weich ab, wenn laute Musik und Signaltöne zusammentreffen; bis 0,8 bleibt der Klang unverändert
function spitzen() {
  const halb = audio.createGain(), w = audio.createWaveShaper(), n = 8193, k = new Float32Array(n);
  for (let i = 0; i < n; i++) { const v = (i / (n - 1) * 2 - 1) * 2, a = Math.abs(v); k[i] = a < 0.8 ? v : Math.sign(v) * (0.8 + 0.18 * Math.tanh((a - 0.8) / 0.18)); }
  halb.gain.value = 0.5; w.curve = k; halb.connect(w).connect(audio.destination);
  return halb;
}
function musikBereit() {
  if (!audio) return false;
  if (!mischer) {
    leiser = audio.createGain(); mischer = audio.createGain(); mischer.gain.value = LAUT[S.musiklaut] || LAUT.mittel;
    leiser.connect(mischer).connect(spitzen());
    audio.addEventListener('statechange', () => { if (audio.state === 'running' && L?.lauf) plane(true); });
  }
  return true;
}
function musikLautstaerke() { mischer?.gain.setTargetAtTime(LAUT[S.musiklaut] || LAUT.mittel, audio.currentTime, 0.05); }

// Entpackt die Datei und schneidet sie in ihre Abschnitte
async function ladeStueck(stil) {
  const antwort = await fetch(`musik/${stil}-2.mp3`);
  if (!antwort.ok) throw new Error('Musik fehlt');
  const roh = await audio.decodeAudioData(await antwort.arrayBuffer()), r = roh.sampleRate, k0 = roh.getChannelData(0);
  let m = 0;
  for (let i = 1; i < r * 0.35; i++) if (Math.abs(k0[i]) > Math.abs(k0[m])) m = i;
  const takt = 4 * schlagLang(stil), teile = {};
  let ab = 0.5 - MARKE;
  for (const [name, sek] of [['voll', STILE[stil].takte * takt], ['ruhig', 8 * takt], ['aufbau', 4 * takt], ['start', 2.4], ['ende', 3]]) {
    const von = m + Math.round((ab + 0.05) * r), n = Math.round(sek * r), teil = audio.createBuffer(roh.numberOfChannels, n, r);
    for (let c = 0; c < roh.numberOfChannels; c++) teil.copyToChannel(roh.getChannelData(c).subarray(von, von + n), c);
    teile[name] = teil; ab += sek + 0.1;
  }
  return teile;
}
function stueck(stil) {
  let s = stuecke.get(stil);
  if (s && !(s.fehler && Date.now() - s.fehler > 5000)) return s;
  s = { teile: null, fehler: 0 };
  s.fertig = ladeStueck(stil).then(t => { s.teile = t; }, () => { s.fehler = Date.now(); });
  stuecke.set(stil, s);
  return s;
}

// ---------- Plan: was wann auf der Uhr des Tongeräts erklingt ----------
function verwerfe(p, sek = 0.08) {
  if (!p) return;
  const t = audio.currentTime;
  p.aus.gain.cancelScheduledValues(t); p.aus.gain.setValueAtTime(1, t); p.aus.gain.linearRampToValueAtTime(0, t + sek);
  for (const q of p.quellen) { try { q.stop(t + sek + 0.02); } catch { /* schon zu Ende */ } }
  setTimeout(() => p.aus.disconnect(), sek * 1000 + 300);
}
function neuerPlan() {
  const p = { aus: audio.createGain(), toene: audio.createGain(), teile: new Map(), quellen: [] };
  p.toene.gain.value = S.ton ? 1 : 0;
  p.aus.connect(leiser); p.toene.connect(p.aus);
  return p;
}
// Ein Abschnitt von von bis bis, bei Schleifen ab der Stelle versatz
function lege(p, puffer, von, bis, versatz = 0, staerke = 1, schleife = true, raus = 0.03) {
  const q = audio.createBufferSource(), g = audio.createGain();
  q.buffer = puffer; q.loop = schleife;
  g.gain.setValueAtTime(0.0001, von); g.gain.linearRampToValueAtTime(staerke, von + 0.006);
  if (bis < Infinity) { g.gain.setValueAtTime(staerke, Math.max(von + 0.006, bis - 0.004)); g.gain.linearRampToValueAtTime(0, bis + raus); }
  q.connect(g).connect(p.aus);
  q.start(von, ((versatz % puffer.duration) + puffer.duration) % puffer.duration);
  if (bis < Infinity) q.stop(bis + raus + 0.01);
  p.quellen.push(q);
}
// Plant Phase i von von bis bis; seit = schon vergangene Sekunden
function legePhase(p, i, von, bis, seit) {
  const x = L.p[i], stil = stilVon(x), t = stueck(stil).teile;
  if (!t) return false;
  const q = STILE[stil], sl = schlagLang(stil), takt = 4 * sl, frisch = seit < 0.15, ton = q.ton, danach = L.p[i + 1];
  const glocke = (hz, wann, laut) => schlag(hz, GLOCKE, wann - audio.currentTime, laut, p.toene);
  if (x.typ === 'arbeit' || x.typ === 'warm') {
    let ab = 0;
    if (x.typ === 'arbeit') ab = q.start[(x.satz - 1) % q.start.length] * takt;
    else for (let k = i - 1; L.p[k]?.typ === 'warm'; k--) ab += L.p[k].dauer; // Aufwärmen läuft in einem Stück durch
    lege(p, t.voll, von, bis, ab + seit, x.typ === 'arbeit' ? 1 : 0.72);
    if (frisch && x.typ === 'arbeit') { lege(p, t.start, von, von + t.start.duration, 0, 0.65, false); glocke(ton, von, 0.32); glocke(ton * 1.5, von + sl / 4, 0.36); }
    if (frisch && x.typ === 'warm') { glocke(ton, von, 0.26); glocke(ton * 1.5, von + sl / 4, 0.3); }
    const mitte = bis - x.dauer / 2;
    if (x.typ === 'arbeit' && x.dauer && UEBUNGEN[x.id].seite && mitte > von) { glocke(ton * 1.5, mitte, 0.42); glocke(ton * 1.5, mitte + sl / 2, 0.42); }
  } else {
    // Vom Ende her gerechnet, damit der Aufbau genau in den Satz mündet
    const hoch = danach?.typ === 'arbeit' ? t.aufbau.duration : 0, wechsel = bis - hoch;
    if (wechsel > von) lege(p, t.ruhig, von, wechsel, von - wechsel);
    if (hoch) lege(p, t.aufbau, Math.max(von, wechsel), bis, Math.max(0, von - wechsel), 1, false);
    if (frisch && x.typ === 'pause') { lege(p, t.ende, von, von + t.ende.duration, 0, 0.7, false); glocke(ton * 1.5, von, 0.26); glocke(ton, von + sl / 4, 0.34); }
  }
  if (bis < Infinity) for (let k = 4; k; k--) if (bis - k * sl > von) schlag(ton * 2, HOLZ, bis - k * sl - audio.currentTime, 0.58, p.toene); // vier Schläge vor dem Wechsel
  p.teile.set(i, { von, bis, seit, sl });
  return true;
}
// neu = alles verwerfen und ab jetzt planen (Sprung, Pause, anderer Stil); sonst nur ergänzen, was noch fehlt
function plane(neu) {
  if (neu || !L?.lauf) { verwerfe(plan); plan = null; }
  if (!L?.lauf || !L.p || !musikAn() || document.hidden || !musikBereit() || audio.state !== 'running') return;
  probeAus();
  const i = L.i, hier = [i, i + 1, i + 2].filter(k => L.p[k]).map(k => stilVon(L.p[k]));
  for (const k of stuecke.keys()) if (!hier.includes(k)) stuecke.delete(k);
  for (const k of new Set(hier)) { const s = stueck(k); if (!s.teile && !s.wartet) { s.wartet = true; s.fertig.then(() => { s.wartet = false; if (s.teile && stuecke.get(k) === s) plane(false); }); } }
  plan ??= neuerPlan();
  const jetzt = audio.currentTime, x = L.p[i];
  if (!plan.teile.has(i)) {
    const vorlauf = 0.05, alt = (Date.now() - L.uhr) / 1000, seit = L.seit + alt + vorlauf; // alt: seit dem letzten Tick
    if (!legePhase(plan, i, jetzt + vorlauf, x.dauer ? jetzt + Math.max(0.1, L.rest - alt) : Infinity, seit < 0.3 ? 0 : seit)) return;
    zuletztGeplant = Date.now();
  }
  for (const k of plan.teile.keys()) if (k < i - 1) plan.teile.delete(k);
  const ende = plan.teile.get(i).bis, n = L.p[i + 1];
  if (ende < Infinity && n && !plan.teile.has(i + 1)) legePhase(plan, i + 1, ende, n.dauer ? ende + n.dauer : Infinity, 0);
}
// Läuft gerade geplante Musik? Dann kommen die Signaltöne aus dem Plan und sitzen auf dem Schlag.
const musikLaeuft = () => !!plan && audio.state === 'running' && plan.teile.has(L?.i);
// Weicht die Musik vom Timer ab, etwa nach einer Störung, wird neu angesetzt
function musikPruefen() {
  if (!musikLaeuft()) return;
  const { bis } = plan.teile.get(L.i);
  if (bis < Infinity && Math.abs(bis - audio.currentTime - L.rest) > 0.15 && Date.now() - zuletztGeplant > 3000) plane(true);
}
// Schläge seit Beginn der Phase (bei Seitenwechsel seit der Hälfte), für Bewegungen im Takt
function taktstand() {
  if (!L?.lauf || !musikLaeuft()) return null;
  const p = plan.teile.get(L.i), x = L.p[L.i], t = audio.currentTime - (audio.outputLatency || 0);
  const anfang = x.typ === 'arbeit' && L.halb ? p.bis - x.dauer / 2 : p.von - p.seit;
  return { schlaege: (t - anfang) / p.sl, sl: p.sl };
}
// Schläge für eine Wiederholung: gerade Anzahl, möglichst nah am natürlichen Tempo
function schlaegeProWdh(id, lauf, sl) {
  const soll = (TEMPO[id] || 3.1) / sl, fern = n => Math.abs(Math.log(n / soll)), schritt = lauf === 'wechsel' ? 4 : 2;
  const n = Math.max(schritt, Math.round(soll / schritt) * schritt), wahl = [n - schritt, n, n + schritt].filter(v => v > 0).sort((a, b) => fern(a) - fern(b))[0];
  const drei = Math.round(soll);
  return lauf === 'hin' && fern(wahl) > 0.25 && fern(drei) < fern(wahl) ? drei : wahl;
}

function musikAus(sek = 0.6) { if (audio) verwerfe(plan, sek); plan = null; probeAus(); sitzung(false); }
// Während der Ansage wird die Musik leiser
let leiserT = 0;
function musikLeiser(u) {
  if (!musikLaeuft()) return;
  const g = leiser.gain, hoch = () => { clearTimeout(leiserT); g.setTargetAtTime(1, audio.currentTime, 0.15); };
  g.setTargetAtTime(0.3, audio.currentTime, 0.05);
  clearTimeout(leiserT); leiserT = setTimeout(hoch, 4000); u.onend = hoch;
}

// ---------- Hörprobe unter Plan ----------
function probeAus() { if (!probe) return; const p = probe; probe = null; clearTimeout(p.t); verwerfe(p.plan, 0.25); p.weg?.(); }
async function hoerprobe(stil, weg) {
  probeAus();
  if (L || !STILE[stil]) return;
  sitzung(true); tonStart();
  if (!musikBereit()) return;
  for (const k of stuecke.keys()) if (k !== stil) stuecke.delete(k);
  const p = probe = { plan: neuerPlan(), t: 0, weg }, s = stueck(stil);
  await s.fertig;
  if (probe !== p) return;
  if (!s.teile) { probeAus(); return toast('Die Musik lässt sich gerade nicht laden.'); }
  const q = STILE[stil], t = audio.currentTime + 0.08, lang = 6 * 4 * schlagLang(stil);
  lege(p.plan, s.teile.start, t, t + 2.4, 0, 0.65, false);
  lege(p.plan, s.teile.voll, t, t + lang, q.start[1] * 4 * schlagLang(stil));
  p.t = setTimeout(() => { probeAus(); if (!L) sitzung(false); }, lang * 1000);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (audio) verwerfe(plan); plan = null; probeAus(); if (!L) sitzung(false); return; }
  if (L?.lauf) { tonStart(); tick(); plane(true); }
});
