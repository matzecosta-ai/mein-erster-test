// Grundbausteine: ein Dart ist { s: Segment (0 = daneben, 1–20, 25 = Bull), m: Faktor (1–3, Bull nur 1–2) }.
// Alle Logik-Dateien sind reines JavaScript ohne Oberfläche, damit sie getestet werden können
// und später auch Kamera oder Ring dieselben Würfe liefern können.
(function () {
'use strict';
const DC = window.DC = window.DC || {};

const Dart = {
  neu(s, m) {
    s = Number(s); m = Number(m) || 1;
    if (!s) return { s: 0, m: 0 };
    if (s === 50) return { s: 25, m: 2 };
    if (s === 25 && m > 2) m = 2;
    return { s, m };
  },
  gueltig(d) {
    if (!d) return false;
    if (d.s === 0) return true;
    if (d.s >= 1 && d.s <= 20) return d.m >= 1 && d.m <= 3;
    if (d.s === 25) return d.m === 1 || d.m === 2;
    return false;
  },
  wert: d => d.s * d.m,
  istDoppel: d => d.m === 2,
  istTriple: d => d.m === 3,
  kurz(d) {
    if (!d.s) return '–';
    if (d.s === 25) return d.m === 2 ? 'Bull' : '25';
    return (d.m === 3 ? 'T' : d.m === 2 ? 'D' : '') + d.s;
  },
  sprech(d) {
    if (!d.s) return 'daneben';
    if (d.s === 25) return d.m === 2 ? 'Bull' : 'Single Bull';
    return (d.m === 3 ? 'Triple ' : d.m === 2 ? 'Doppel ' : '') + d.s;
  }
};

// Zum nächsten Spieler, der noch im Spiel ist (z.raus / z.durch markieren ausgeschiedene bzw. fertige Spieler)
function naechster(z) {
  let i = z.dran;
  for (let k = 0; k < z.n; k++) {
    i = (i + 1) % z.n;
    if (!(z.raus && z.raus[i]) && !(z.durch && z.durch[i])) { z.dran = i; return true; }
  }
  return false;
}

function zaehleTreffer(st, d) {
  const k = Dart.kurz(d);
  st.treffer[k] = (st.treffer[k] || 0) + 1;
}

DC.Dart = Dart;
DC.Basis = { naechster, zaehleTreffer };
})();
