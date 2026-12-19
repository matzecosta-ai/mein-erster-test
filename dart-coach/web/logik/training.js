// Trainingsspiele: Around the Clock und Bob's 27. Beide gehen allein oder mit mehreren Spielern.
(function () {
'use strict';
const DC = window.DC = window.DC || {};
const { Basis } = DC;

const zielName = s => s === 25 ? 'Bull' : String(s);

// ---------- Around the Clock ----------
function atcListe(o) {
  const l = [];
  for (let s = 1; s <= 20; s++) l.push(s);
  if (o.bull) l.push(25);
  return l;
}

const ATC = {
  id: 'atc',
  name: 'Around the Clock',
  training: true,
  standard: { sprung: false, bull: true },
  beschreibung(o) {
    return ['1 bis 20' + (o.bull ? ' + Bull' : ''), o.sprung ? 'Doppel/Triple springen weiter' : ''].filter(Boolean).join(' · ');
  },
  start(o, n) {
    return {
      modus: 'atc', o, n, dran: 0, liste: atcListe(o), pos: Array(n).fill(0), aufnahme: [], fertig: false, sieger: null,
      letzte: Array(n).fill(null), legs: Array(n).fill(0),
      stats: Array.from({ length: n }, () => ({ darts: 0, treffer: {}, hits: 0, dartsBisFertig: 0 })), ev: []
    };
  },
  ziel: (z, i) => z.liste[Math.min(z.pos[i], z.liste.length - 1)],
  wurf(z, d) {
    const i = z.dran, st = z.stats[i];
    const ziel = ATC.ziel(z, i);
    if (!z.aufnahme.length) z.aHits = 0;
    z.aufnahme.push(d);
    st.darts++;
    Basis.zaehleTreffer(st, d);
    if (d.s === ziel && d.m > 0) {
      st.hits++; z.aHits++;
      z.pos[i] += (z.o.sprung && ziel !== 25) ? d.m : 1;
    }
    const durch = z.pos[i] >= z.liste.length;
    if (durch || z.aufnahme.length === 3) {
      const treffer = z.aHits;
      z.letzte[i] = { darts: z.aufnahme.slice() };
      z.ev.push({ t: 'aufnahme', sp: i, darts: z.aufnahme.slice(), treffer });
      z.aufnahme = [];
      if (durch) {
        st.dartsBisFertig = st.darts;
        z.legs[i] = 1;
        z.fertig = true; z.sieger = i;
        z.ev.push({ t: 'spiel', sp: i });
        return;
      }
      Basis.naechster(z);
    }
  },
  hinweis(z) { return 'Ziel: ' + zielName(ATC.ziel(z, z.dran)); }
};

// ---------- Bob's 27 ----------
const BOB_ZIELE = [];
for (let s = 1; s <= 20; s++) BOB_ZIELE.push(s);
BOB_ZIELE.push(25);

const Bobs27 = {
  id: 'bobs27',
  name: "Bob's 27",
  training: true,
  ZIELE: BOB_ZIELE,
  standard: { ausscheiden: true },
  beschreibung(o) { return 'Doppel 1 bis Bull · Start mit 27' + (o.ausscheiden ? ' · raus bei 0' : ''); },
  start(o, n) {
    return {
      modus: 'bobs27', o, n, dran: 0, score: Array(n).fill(27), runde: Array(n).fill(0),
      raus: Array(n).fill(false), durch: Array(n).fill(false), aufnahme: [], fertig: false, sieger: null,
      letzte: Array(n).fill(null), legs: Array(n).fill(0),
      stats: Array.from({ length: n }, () => ({ darts: 0, treffer: {}, hits: 0, score: 27, runden: 0 })), ev: []
    };
  },
  ziel: (z, i) => BOB_ZIELE[Math.min(z.runde[i], BOB_ZIELE.length - 1)],
  wurf(z, d) {
    const i = z.dran, st = z.stats[i];
    const ziel = Bobs27.ziel(z, i);
    z.aufnahme.push(d);
    st.darts++;
    Basis.zaehleTreffer(st, d);
    if (z.aufnahme.length < 3) return;

    const treffer = z.aufnahme.filter(x => x.s === ziel && x.m === 2).length;
    const delta = treffer ? treffer * 2 * ziel : -2 * ziel;
    z.score[i] += delta;
    st.hits += treffer;
    st.score = z.score[i];
    st.runden++;
    z.runde[i]++;
    z.letzte[i] = { darts: z.aufnahme.slice(), delta };
    z.ev.push({ t: 'aufnahme', sp: i, darts: z.aufnahme.slice(), treffer, delta, score: z.score[i] });
    z.aufnahme = [];
    if (z.o.ausscheiden && z.score[i] <= 0) { z.raus[i] = true; z.ev.push({ t: 'raus', sp: i }); }
    else if (z.runde[i] >= BOB_ZIELE.length) z.durch[i] = true;

    if (!Basis.naechster(z)) {
      z.fertig = true;
      const kandidaten = [...Array(z.n).keys()].filter(j => !z.raus[j]);
      if (kandidaten.length) {
        z.sieger = kandidaten.reduce((a, b) => z.score[b] > z.score[a] ? b : a);
        z.legs[z.sieger] = 1;
      }
      z.ev.push({ t: 'spiel', sp: z.sieger });
    }
  },
  hinweis(z) {
    const ziel = Bobs27.ziel(z, z.dran);
    return 'Ziel: ' + (ziel === 25 ? 'Bull' : 'D' + ziel) + ' · Runde ' + (z.runde[z.dran] + 1) + '/21';
  }
};

DC.ATC = ATC;
DC.Bobs27 = Bobs27;
DC.zielName = zielName;
})();
