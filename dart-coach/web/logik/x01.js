// X01 (301 / 501 / 701 …) mit Single-/Double-/Master-In und -Out, mehreren Legs und Statistik.
(function () {
'use strict';
const DC = window.DC = window.DC || {};
const { Dart, Basis, Checkout } = DC;

const AUS_NAME = { doppel: 'Double-Out', master: 'Master-Out', einfach: 'Single-Out' };
const EIN_NAME = { doppel: 'Double-In', master: 'Master-In' };

function passt(d, regel) {
  if (regel === 'doppel') return d.m === 2;
  if (regel === 'master') return d.m >= 2;
  return d.s > 0;
}

function leereStats() {
  return {
    darts: 0, punkte: 0, aufnahmen: 0,
    f9Punkte: 0, f9Darts: 0,
    n180: 0, n140: 0, n100: 0, n60: 0, hoechste: 0,
    versuche: 0, checkouts: 0, hoechsterCheckout: 0, besteLeg: 0,
    legsGewonnen: 0, ueberworfen: 0, treffer: {}
  };
}

function neuesLeg(z) {
  z.rest = Array(z.n).fill(z.o.start);
  z.drin = Array(z.n).fill(z.o.ein === 'einfach');
  z.legDarts = Array(z.n).fill(0);
  z.legAufn = Array(z.n).fill(0);
  z.aufnahme = [];
  z.dran = z.legStarter;
}

function aufnahmeEnde(z, i, bust) {
  const st = z.stats[i];
  const darts = z.aufnahme.length;
  const punkte = bust ? 0 : z.startRest - z.rest[i];
  st.aufnahmen++;
  st.punkte += punkte;
  if (z.legAufn[i] < 3) { st.f9Punkte += punkte; st.f9Darts += darts; }
  z.legAufn[i]++;
  if (punkte >= 180) st.n180++;
  else if (punkte >= 140) st.n140++;
  else if (punkte >= 100) st.n100++;
  else if (punkte >= 60) st.n60++;
  if (punkte > st.hoechste) st.hoechste = punkte;
  if (bust) st.ueberworfen++;
  z.letzte[i] = { darts: z.aufnahme.slice(), punkte, bust };
  z.ev.push({ t: 'aufnahme', sp: i, punkte, bust, rest: z.rest[i], darts: z.aufnahme.slice() });
  z.aufnahme = [];
}

const X01 = {
  id: 'x01',
  name: 'X01',
  standard: { start: 501, ein: 'einfach', aus: 'doppel', legs: 1 },
  beschreibung(o) {
    return [String(o.start), EIN_NAME[o.ein], AUS_NAME[o.aus], o.legs > 1 ? 'First to ' + o.legs + ' Legs' : '']
      .filter(Boolean).join(' · ');
  },

  start(o, n) {
    const z = {
      modus: 'x01', o, n, dran: 0, legStarter: 0, leg: 1,
      legs: Array(n).fill(0), fertig: false, sieger: null,
      letzte: Array(n).fill(null), stats: Array.from({ length: n }, leereStats), ev: []
    };
    neuesLeg(z);
    return z;
  },

  wurf(z, d) {
    const i = z.dran, st = z.stats[i];
    if (!z.aufnahme.length) z.startRest = z.rest[i];
    z.aufnahme.push(d);
    st.darts++; z.legDarts[i]++;
    Basis.zaehleTreffer(st, d);

    const rest = z.rest[i];
    if (z.drin[i] && Checkout.finishAusEinem(rest, z.o.aus)) st.versuche++;
    if (!z.drin[i] && passt(d, z.o.ein)) z.drin[i] = true;
    const wert = z.drin[i] ? Dart.wert(d) : 0;
    const neu = rest - wert;

    const minRest = z.o.aus === 'einfach' ? 0 : 2;
    const bust = neu < 0 || (neu > 0 && neu < minRest) || (neu === 0 && !passt(d, z.o.aus));
    if (bust) {
      z.rest[i] = z.startRest;
      aufnahmeEnde(z, i, true);
      Basis.naechster(z);
      return;
    }
    z.rest[i] = neu;
    if (neu === 0) {
      st.checkouts++;
      st.legsGewonnen++;
      if (z.startRest > st.hoechsterCheckout) st.hoechsterCheckout = z.startRest;
      if (!st.besteLeg || z.legDarts[i] < st.besteLeg) st.besteLeg = z.legDarts[i];
      aufnahmeEnde(z, i, false);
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
      return;
    }
    if (z.aufnahme.length === 3) {
      aufnahmeEnde(z, i, false);
      Basis.naechster(z);
    }
  },

  // Für die Anzeige: Checkout-Weg des Spielers, der gerade dran ist
  hinweis(z) {
    const i = z.dran;
    if (!z.drin[i]) return z.o.ein === 'doppel' ? 'Mit einem Doppel beginnen' : 'Mit Doppel oder Triple beginnen';
    const weg = Checkout.vorschlag(z.rest[i], 3 - z.aufnahme.length, z.o.aus);
    return weg ? weg.map(Dart.kurz).join('  ') : '';
  }
};

DC.X01 = X01;
})();
