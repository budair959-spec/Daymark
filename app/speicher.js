// Speichert auf dem Gerät und, falls die Seite eine Datenbank hat, zusätzlich im eigenen Konto.
'use strict';

const KEY = 'fitness.v1', LOGKEY = 'fitness.logs.v1';
const lies = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const schreib = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ohne Gerätespeicher weiter */ } };

const START = {
  at: 0, tage: { 1: 'gym', 3: 'home', 5: 'gym' }, modus: 'zeit', arbeit: 40, pause: 60, ton: true, stimme: false, musik: 'mix', musiklaut: 'mittel', wer: 'mann',
  profil: null, spaeter: false, plan: { runde: 1, woche: 1, n: 0 }, veg: false, eiw: false, lakto: false, groesse: 1, personen: 1,
  gewicht: {}, leicht: {}, kauf: [], heute: {}, letztes: null, geloescht: []
};
const S = { ...structuredClone(START), ...lies(KEY, {}) };
let LOGS = lies(LOGKEY, []);

const cloud = {
  col: null, bereit: false, kette: Promise.resolve(), timer: 0,
  reihe(fn) { this.kette = this.kette.then(fn).catch(() => {}); },
  settings() {
    if (!this.bereit) return;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.reihe(() => this.col.doc('settings').set({ json: JSON.stringify(S) })), 900);
  },
  log(l) { if (this.bereit) this.reihe(() => this.col.doc(l.id).set({ json: JSON.stringify(l) })); },
  weg(id) { if (this.bereit) this.reihe(() => this.col.doc(id).delete()); }
};

function sichern() { S.at = Date.now(); schreib(KEY, S); cloud.settings(); }
function logDazu(l) { LOGS.unshift(l); schreib(LOGKEY, LOGS); cloud.log(l); }
function logWeg(id) { LOGS = LOGS.filter(l => l.id !== id); S.geloescht.push(id); schreib(LOGKEY, LOGS); sichern(); cloud.weg(id); }
function logZurueck(l) {
  S.geloescht = S.geloescht.filter(i => i !== l.id);
  LOGS = [l, ...LOGS].sort((a, b) => b.ts - a.ts); schreib(LOGKEY, LOGS); sichern(); cloud.log(l);
}

async function cloudStart(neuZeichnen) {
  if (!window.claude?.use) return;
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = user && await user.id();
    if (!db || !id) return;
    cloud.col = db.collection('data/users/' + id);
    const snap = await cloud.col.get();
    if (snap.metadata?.fromCache) return; // ohne sicheren Stand nichts überschreiben
    let fern = null; const logs = [];
    for (const d of snap.docs) {
      try { const v = JSON.parse(d.data().json); d.id === 'settings' ? fern = v : logs.push(v); } catch { /* defekten Eintrag überspringen */ }
    }
    const geloescht = [...new Set([...S.geloescht, ...(fern?.geloescht || [])])];
    if (fern && fern.at > S.at) Object.assign(S, fern);
    S.geloescht = geloescht;
    const alle = new Map([...logs, ...LOGS].filter(l => !geloescht.includes(l.id)).map(l => [l.id, l]));
    const fernIds = new Set(logs.map(l => l.id));
    LOGS = [...alle.values()].sort((a, b) => b.ts - a.ts);
    schreib(KEY, S); schreib(LOGKEY, LOGS);
    cloud.bereit = true;
    for (const l of LOGS) if (!fernIds.has(l.id)) cloud.log(l);
    if (S.at && (!fern || S.at > fern.at)) cloud.settings();
    neuZeichnen();
  } catch { /* App läuft mit dem Gerätespeicher weiter */ }
}
