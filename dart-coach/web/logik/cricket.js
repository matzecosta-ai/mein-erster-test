// Cricket: 15–20 und Bull je dreimal treffen. Standard (Punkte für sich) oder Cut-Throat (Punkte für die Gegner).
(function () {
'use strict';
const DC = window.DC = window.DC || {};
const { Basis } = DC;

const ZIELE = [20, 19, 18, 17, 16, 15, 25];

function leereStats() {
  return { darts: 0, marks: 0, aufnahmen: 0, besteAufnahme: 0, legsGewonnen: 0, treffer: {} };
}

function neuesLeg(z) {
  z.marks = Array.from({ length: z.n }, () => Object.fromEntries(ZIELE.map(s => [s, 0])));
  z.punkte = Array(z.n).fill(0);
  z.runde = 1;
  z.aufnahme = [];
  z.dran = z.legStarter;
}

const allesZu = (z, i) => ZIELE.every(s => z.marks[i][s] >= 3);
const cut = z => z.o.variante === 'cutthroat';

function fuehrt(z, i) {
  const andere = z.punkte.filter((_, j) => j !== i);
  if (!andere.length) return true;
  return cut(z) ? z.punkte[i] <= Math.min(...andere) : z.punkte[i] >= Math.max(...andere);
}

function besterNachPunkten(z) {
  let best = 0;
  const geschlossen = i => ZIELE.reduce((a, s) => a + z.marks[i][s], 0);
  for (let i = 1; i < z.n; i++) {
    const a = z.punkte[i], b = z.punkte[best];
    const besser = cut(z) ? a < b : a > b;
    if (besser || (a === b && geschlossen(i) > geschlossen(best))) best = i;
  }
  return best;
}

function legGewonnen(z, i) {
  z.stats[i].legsGewonnen++;
  z.legs[i]++;
  if (z.legs[i] >= z.o.legs) {
    z.fertig = true; z.sieger = i;
    z.ev.push({ t: 'spiel', sp: i });
  } else {
    z.ev.push({ t: 'leg', sp: i });
    z.leg++;
    z.legStarter = (z.legStarter + 1) % z.n;
    neuesLeg(z);
  }
}

function aufnahmeEnde(z, i) {
  const st = z.stats[i];
  const marks = z.aufnahmeMarks;
  st.aufnahmen++;
  if (marks > st.besteAufnahme) st.besteAufnahme = marks;
  z.letzte[i] = { darts: z.aufnahme.slice(), marks };
  z.ev.push({ t: 'aufnahme', sp: i, marks, darts: z.aufnahme.slice() });
  z.aufnahme = [];
}

const Cricket = {
  id: 'cricket',
  name: 'Cricket',
  ZIELE,
  standard: { variante: 'standard', legs: 1, runden: 0 },
  beschreibung(o) {
    return [cut({ o }) ? 'Cut-Throat' : 'Standard', o.runden ? 'max. ' + o.runden + ' Runden' : '',
      o.legs > 1 ? 'First to ' + o.legs + ' Legs' : ''].filter(Boolean).join(' · ');
  },

  start(o, n) {
    const z = {
      modus: 'cricket', o, n, dran: 0, legStarter: 0, leg: 1,
      legs: Array(n).fill(0), fertig: false, sieger: null,
      letzte: Array(n).fill(null), stats: Array.from({ length: n }, leereStats), ev: []
    };
    neuesLeg(z);
    return z;
  },

  wurf(z, d) {
    const i = z.dran, st = z.stats[i];
    if (!z.aufnahme.length) z.aufnahmeMarks = 0;
    z.aufnahme.push(d);
    st.darts++;
    Basis.zaehleTreffer(st, d);

    if (ZIELE.includes(d.s) && d.m > 0) {
      const vorher = z.marks[i][d.s];
      const zumSchliessen = Math.max(0, 3 - vorher);
      const schliessen = Math.min(d.m, zumSchliessen);
      const extra = d.m - schliessen;
      z.marks[i][d.s] = vorher + schliessen;
      st.marks += d.m;
      z.aufnahmeMarks += d.m;
      if (extra > 0) {
        const wert = extra * d.s;
        const offen = [...Array(z.n).keys()].filter(j => j !== i && z.marks[j][d.s] < 3);
        if (cut(z)) offen.forEach(j => { z.punkte[j] += wert; });
        else if (offen.length) z.punkte[i] += wert;
      }
    }

    if (allesZu(z, i) && fuehrt(z, i)) {
      aufnahmeEnde(z, i);
      legGewonnen(z, i);
      return;
    }
    if (z.aufnahme.length === 3) {
      aufnahmeEnde(z, i);
      Basis.naechster(z);
      if (z.dran === z.legStarter) {
        z.runde++;
        if (z.o.runden && z.runde > z.o.runden) legGewonnen(z, besterNachPunkten(z));
      }
    }
  },

  hinweis(z) {
    const offen = ZIELE.filter(s => z.marks[z.dran][s] < 3);
    return z.o.runden ? 'Runde ' + z.runde + ' von ' + z.o.runden : (offen.length ? 'Offen: ' + offen.map(s => s === 25 ? 'Bull' : s).join(' ') : '');
  }
};

DC.Cricket = Cricket;
})();
