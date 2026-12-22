// Signaltöne und Ansage. Die Töne erzeugt der Browser selbst, die Musik liegt in musik.js.
'use strict';

let audio = null, ausgang = null;
function tonStart() {
  try {
    if (!audio) {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      ausgang = audio.createGain(); ausgang.gain.value = 0.9;
      const k = audio.createDynamicsCompressor(); // laute Klänge verzerren nicht
      ausgang.connect(k).connect(audio.destination);
    }
    if (audio.state !== 'running') audio.resume();
  } catch { audio = null; }
}

// Ein Ton aus Teiltönen [Vielfaches, Lautstärke, Dauer]
function schlag(hz, teile, wann = 0, laut = 0.3, ziel = ausgang) {
  const t = audio.currentTime + Math.max(0, wann);
  for (const [mal, anteil, sek] of teile) {
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = hz * mal;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(laut * anteil, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + sek);
    o.connect(g).connect(ziel); o.start(t); o.stop(t + sek + 0.05);
  }
}
const GLOCKE = [[1, 1, 1.3], [2, 0.45, 0.8], [3.01, 0.28, 0.45], [5.2, 0.12, 0.2]];
const HOLZ = [[1, 1, 0.09], [2.7, 0.35, 0.04]];
const KLANG = {
  los() { schlag(659, GLOCKE, 0, 0.34); schlag(988, GLOCKE, 0.11, 0.38); },
  pause() { schlag(784, GLOCKE, 0, 0.26); schlag(523, GLOCKE, 0.15, 0.32); },
  zaehl() { schlag(1050, HOLZ, 0, 0.5); },
  seite() { schlag(880, GLOCKE, 0, 0.3); schlag(880, GLOCKE, 0.2, 0.3); },
  satz() { schlag(988, GLOCKE, 0, 0.26); },
  fertig() { [523, 659, 784, 1047, 1319].forEach((hz, i) => schlag(hz, GLOCKE, i * 0.11, 0.3)); }
};
const IM_TAKT = ['los', 'pause', 'zaehl', 'seite']; // mit Musik setzt der Plan diese Töne auf den Schlag
function klang(name) {
  if (!S.ton || !audio || (IM_TAKT.includes(name) && musikLaeuft())) return;
  try { if (audio.state !== 'running') audio.resume(); KLANG[name](); } catch { /* ohne Ton weiter */ }
}

const KANN_SPRECHEN = 'speechSynthesis' in window;
function sag(t) {
  if (!S.stimme || !KANN_SPRECHEN) return;
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'de-DE'; musikLeiser(u); speechSynthesis.speak(u); } catch { /* ohne Ansage weiter */ }
}
