// Fasst gespeicherte Spiele zu Statistiken pro Spieler zusammen.
(function () {
'use strict';
const DC = window.DC = window.DC || {};

const r1 = x => Math.round(x * 10) / 10;
const schnitt = (punkte, darts) => darts ? r1(punkte / darts * 3) : 0;

function fuerSpieler(spiele, spielerId) {
  const s = {
    x01: { spiele: 0, siege: 0, darts: 0, punkte: 0, f9Punkte: 0, f9Darts: 0, n180: 0, n140: 0, n100: 0,
      hoechste: 0, versuche: 0, checkouts: 0, hoechsterCheckout: 0, besteLeg: 0, legs: 0, verlauf: [] },
    cricket: { spiele: 0, siege: 0, darts: 0, marks: 0, besteAufnahme: 0, verlauf: [] },
    atc: { spiele: 0, durch: 0, besteDarts: 0, darts: 0, hits: 0 },
    bobs27: { spiele: 0, beste: null, summe: 0, verlauf: [] },
    treffer: {}, spiele: 0, siege: 0
  };
  const sortiert = spiele.slice().sort((a, b) => a.start - b.start);
  for (const g of sortiert) {
    const i = g.spieler.findIndex(p => p.id === spielerId);
    if (i < 0) continue;
    const st = g.stats[i];
    const sieg = g.sieger === spielerId;
    s.spiele++; if (sieg && g.spieler.length > 1) s.siege++;
    for (const k in st.treffer) s.treffer[k] = (s.treffer[k] || 0) + st.treffer[k];
    if (g.modus === 'x01') {
      const x = s.x01;
      x.spiele++; if (sieg) x.siege++;
      for (const k of ['darts', 'punkte', 'f9Punkte', 'f9Darts', 'n180', 'n140', 'n100', 'versuche', 'checkouts']) x[k] += st[k];
      x.legs += st.legsGewonnen;
      x.hoechste = Math.max(x.hoechste, st.hoechste);
      x.hoechsterCheckout = Math.max(x.hoechsterCheckout, st.hoechsterCheckout);
      if (st.besteLeg && (!x.besteLeg || st.besteLeg < x.besteLeg)) x.besteLeg = st.besteLeg;
      if (st.darts) x.verlauf.push({ t: g.start, wert: schnitt(st.punkte, st.darts) });
    } else if (g.modus === 'cricket') {
      const c = s.cricket;
      c.spiele++; if (sieg) c.siege++;
      c.darts += st.darts; c.marks += st.marks;
      c.besteAufnahme = Math.max(c.besteAufnahme, st.besteAufnahme);
      if (st.darts) c.verlauf.push({ t: g.start, wert: r1(st.marks / st.darts * 3) });
    } else if (g.modus === 'atc') {
      const a = s.atc;
      a.spiele++; a.darts += st.darts; a.hits += st.hits;
      if (st.dartsBisFertig) { a.durch++; if (!a.besteDarts || st.dartsBisFertig < a.besteDarts) a.besteDarts = st.dartsBisFertig; }
    } else if (g.modus === 'bobs27') {
      const b = s.bobs27;
      b.spiele++; b.summe += st.score;
      if (b.beste === null || st.score > b.beste) b.beste = st.score;
      b.verlauf.push({ t: g.start, wert: st.score });
    }
  }
  const x = s.x01;
  x.schnitt = schnitt(x.punkte, x.darts);
  x.first9 = schnitt(x.f9Punkte, x.f9Darts);
  x.quote = x.versuche ? r1(x.checkouts / x.versuche * 100) : 0;
  s.cricket.mpr = s.cricket.darts ? r1(s.cricket.marks / s.cricket.darts * 3) : 0;
  s.atc.quote = s.atc.darts ? r1(s.atc.hits / s.atc.darts * 100) : 0;
  s.bobs27.schnitt = s.bobs27.spiele ? r1(s.bobs27.summe / s.bobs27.spiele) : 0;
  return s;
}

// Kennzahlen eines einzelnen Spielers in einem laufenden oder fertigen Spiel
function imSpiel(modus, st) {
  if (modus === 'x01') return [
    ['Schnitt', schnitt(st.punkte, st.darts)], ['First 9', schnitt(st.f9Punkte, st.f9Darts)],
    ['Darts', st.darts], ['Checkout', st.versuche ? Math.round(st.checkouts / st.versuche * 100) + ' %' : '–'],
    ['Höchste', st.hoechste], ['180 / 140+ / 100+', st.n180 + ' / ' + st.n140 + ' / ' + st.n100]
  ];
  if (modus === 'cricket') return [['MPR', st.darts ? r1(st.marks / st.darts * 3) : 0], ['Marks', st.marks], ['Darts', st.darts], ['Beste Aufnahme', st.besteAufnahme + ' Marks']];
  if (modus === 'atc') return [['Darts', st.darts], ['Trefferquote', st.darts ? Math.round(st.hits / st.darts * 100) + ' %' : '–']];
  if (modus === 'bobs27') return [['Punkte', st.score], ['Runden', st.runden], ['Doppel-Treffer', st.hits], ['Quote', st.darts ? Math.round(st.hits / st.darts * 100) + ' %' : '–']];
  return [];
}

DC.Statistik = { fuerSpieler, imSpiel, schnitt };
})();
