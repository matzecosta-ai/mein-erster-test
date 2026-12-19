// Checkout-Vorschläge: sucht den Weg mit den wenigsten Darts und bevorzugt beliebte Doppel
// (D20, D16, D8 …) sowie einfache Vorbereitungswürfe (Single vor Triple).
(function () {
'use strict';
const DC = window.DC = window.DC || {};
const { Dart } = DC;

const ALLE = [];
for (let s = 1; s <= 20; s++) for (let m = 1; m <= 3; m++) ALLE.push({ s, m });
ALLE.push({ s: 25, m: 1 }, { s: 25, m: 2 });

// Wie gern man auf diesem Doppel auscheckt (kleiner = lieber)
const DOPPEL_RANG = { 20: 0, 16: 0, 8: 0.05, 12: 0.2, 10: 0.2, 18: 0.3, 14: 0.4, 4: 0.4, 6: 0.5, 2: 0.5, 25: 0.9, 1: 1.2 };
// Triple, auf die man ohnehin zielt, sind als Vorbereitung leichter
const TRIPLE_RANG = { 20: 1.0, 19: 1.05, 18: 1.15, 17: 1.2, 16: 1.2 };

function kostenSchluss(d, aus) {
  if (d.m === 2) return DOPPEL_RANG[d.s] !== undefined ? DOPPEL_RANG[d.s] : 0.7;
  if (aus === 'master') return 1.2 - d.s * 0.01;            // Triple als Master-Out
  return d.m === 1 ? 0.1 - d.s * 0.001 : 0.9;                // Single-Out: Single am leichtesten
}

function kostenVorbereitung(d) {
  if (d.s === 25) return d.m === 2 ? 2.2 : 1.7;
  if (d.m === 3) return TRIPLE_RANG[d.s] || 1.4;
  if (d.m === 2) return 2.2;
  return 1 - d.s * 0.001;                                    // höhere Singles minimal bevorzugt
}

function passtAlsSchluss(d, aus) {
  if (aus === 'doppel') return d.m === 2;
  if (aus === 'master') return d.m >= 2;
  return true;
}

function finishAusEinem(rest, aus) {
  return ALLE.some(d => passtAlsSchluss(d, aus) && Dart.wert(d) === rest);
}

const cache = new Map();

// Gibt eine Liste von Darts zurück oder null, wenn mit den verbleibenden Darts kein Finish möglich ist.
function vorschlag(rest, dartsUebrig, aus) {
  dartsUebrig = dartsUebrig === undefined ? 3 : dartsUebrig;
  aus = aus || 'doppel';
  if (rest <= 0 || dartsUebrig <= 0 || rest > 180) return null;
  const key = rest + '|' + dartsUebrig + '|' + aus;
  if (cache.has(key)) return cache.get(key);
  const schluss = ALLE.filter(d => passtAlsSchluss(d, aus));
  let best = null, bestK = Infinity;
  const pruefe = (weg, k) => { if (k < bestK) { bestK = k; best = weg; } };
  for (let anzahl = 1; anzahl <= dartsUebrig && !best; anzahl++) {
    for (const f of schluss) {
      const fw = Dart.wert(f), fk = kostenSchluss(f, aus);
      if (anzahl === 1) { if (fw === rest) pruefe([f], fk); continue; }
      for (const a of ALLE) {
        const r1 = rest - Dart.wert(a) - fw;
        const ka = kostenVorbereitung(a);
        if (anzahl === 2) { if (r1 === 0) pruefe([a, f], ka + fk); continue; }
        if (r1 <= 0) continue;
        for (const b of ALLE) {
          if (Dart.wert(b) !== r1) continue;
          // Reihenfolge: der „schwerere“ (höhere) Wurf zuerst
          const weg = Dart.wert(a) >= Dart.wert(b) ? [a, b, f] : [b, a, f];
          pruefe(weg, ka + kostenVorbereitung(b) + fk);
        }
      }
    }
  }
  cache.set(key, best);
  return best;
}

DC.Checkout = { vorschlag, finishAusEinem };
})();
