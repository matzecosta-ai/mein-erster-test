// Ein Spiel ist nur: Modus, Optionen, Spieler und die Liste aller geworfenen Darts.
// Der Spielstand wird jedes Mal aus dieser Liste neu berechnet. Dadurch ist „Rückgängig“
// über Aufnahmen und Legs hinweg einfach, und alte Spiele lassen sich später neu auswerten.
(function () {
'use strict';
const DC = window.DC = window.DC || {};
const { Dart } = DC;

const MODI = { x01: DC.X01, cricket: DC.Cricket, atc: DC.ATC, bobs27: DC.Bobs27 };

function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

const Spiel = {
  MODI,
  neueId: id,

  neu(modus, optionen, spieler) {
    const M = MODI[modus];
    return {
      id: 'g' + id(), modus,
      optionen: Object.assign({}, M.standard, optionen || {}),
      spieler: spieler.map(p => ({ id: p.id, name: p.name })),
      darts: [], start: Date.now(), ende: null
    };
  },

  zustand(sp) {
    const M = MODI[sp.modus];
    const z = M.start(sp.optionen, sp.spieler.length);
    for (const d of sp.darts) {
      if (z.fertig) break;
      z.ev = [];
      M.wurf(z, d);
    }
    if (!sp.darts.length) z.ev = [];
    return z;
  },

  // Fügt einen Dart hinzu; gibt den neuen Zustand zurück (z.ev = Ereignisse dieses Darts) oder null
  wurf(sp, d, quelle) {
    if (!Dart.gueltig(d)) return null;
    if (Spiel.zustand(sp).fertig) return null;
    const eintrag = { s: d.s, m: d.m };
    if (quelle && quelle !== 'touch') eintrag.q = quelle;
    if (d.x !== undefined) { eintrag.x = d.x; eintrag.y = d.y; }   // Platz für Kamera-Koordinaten
    sp.darts.push(eintrag);
    return Spiel.zustand(sp);
  },

  zurueck(sp) {
    sp.darts.pop();
    sp.ende = null;
    return Spiel.zustand(sp);
  },

  // Restliche Darts der Aufnahme als „daneben“ eintragen
  aufnahmeBeenden(sp) {
    let z = Spiel.zustand(sp);
    const wer = z.dran, n = z.aufnahme.length ? 3 - z.aufnahme.length : 3;
    for (let k = 0; k < n; k++) {
      z = Spiel.wurf(sp, { s: 0, m: 0 });
      if (!z || z.fertig || z.dran !== wer || !z.aufnahme.length) break;
    }
    return Spiel.zustand(sp);
  },

  // Datensatz für die Statistik (wird gespeichert, wenn das Spiel fertig ist)
  ergebnis(sp, z) {
    return {
      id: sp.id, modus: sp.modus, optionen: sp.optionen, spieler: sp.spieler,
      start: sp.start, ende: sp.ende || Date.now(),
      sieger: z.sieger !== null && z.sieger !== undefined ? sp.spieler[z.sieger].id : null,
      legs: z.legs ? z.legs.slice() : null,
      stats: JSON.parse(JSON.stringify(z.stats)),
      darts: sp.darts
    };
  },

  beschreibung(sp) {
    const M = MODI[sp.modus];
    return M.name === 'X01' ? M.beschreibung(sp.optionen) : M.name + ' · ' + M.beschreibung(sp.optionen);
  }
};

DC.Spiel = Spiel;
})();
