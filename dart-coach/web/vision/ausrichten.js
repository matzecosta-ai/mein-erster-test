// Kalibrierung automatisch nachführen.
// Beim Kalibrieren merkt sich die App, wie das leere Board aussieht – als Raster in Board-Koordinaten
// (mm), also unabhängig von Kamera, Zoom und Hoch-/Querformat. Später werden die vier Kalibrierpunkte
// so verschoben, dass das Kamerabild, auf das Board zurückgerechnet, wieder möglichst genau zu diesem
// Raster passt (normierte Kreuzkorrelation: unempfindlich gegen Helligkeit und Kontrast).
(function () {
'use strict';
const DC = window.DC = window.DC || {};
const { Geo } = DC;

const RMAX = 182;                    // bis in den Zahlenring
function gitter(schritt) {
  const g = [];
  for (let y = -RMAX; y <= RMAX; y += schritt) for (let x = -RMAX; x <= RMAX; x += schritt) if (x * x + y * y <= RMAX * RMAX) g.push(x, y);
  return g;
}
const FEIN = gitter(4), GROB = gitter(8);
// Index der groben Punkte im feinen Raster (damit die Vorlage nur einmal gespeichert werden muss)
const GROB_IDX = (() => {
  const idx = [], pos = new Map();
  for (let i = 0; i < FEIN.length; i += 2) pos.set(FEIN[i] + ',' + FEIN[i + 1], i / 2);
  for (let i = 0; i < GROB.length; i += 2) idx.push(pos.get(GROB[i] + ',' + GROB[i + 1]));
  return idx;
})();
const ZIELE = Geo.KALIB.map(p => [p.x, p.y]);

// bild: { g: Graustufen, w, h, x0, y0, s } – Videopunkt (x, y) liegt bei Pixel ((x - x0) * s, (y - y0) * s)
function abtasten(bild, punkte, raster) {
  const H = Geo.homographie(ZIELE, punkte);
  const n = raster.length / 2, out = new Float32Array(n);
  if (!H) return out.fill(NaN);
  const { g, w, h, x0, y0, s } = bild;
  for (let i = 0; i < n; i++) {
    const bx = raster[2 * i], by = raster[2 * i + 1];
    const d = H[6] * bx + H[7] * by + H[8];
    const px = ((H[0] * bx + H[1] * by + H[2]) / d - x0) * s, py = ((H[3] * bx + H[4] * by + H[5]) / d - y0) * s;
    if (!(px >= 0 && py >= 0 && px < w - 1 && py < h - 1)) { out[i] = NaN; continue; }
    const ix = px | 0, iy = py | 0, fx = px - ix, fy = py - iy, k = iy * w + ix;
    out[i] = (g[k] * (1 - fx) + g[k + 1] * fx) * (1 - fy) + (g[k + w] * (1 - fx) + g[k + w + 1] * fx) * fy;
  }
  return out;
}

function korrelation(a, b) {
  let n = 0, sa = 0, sb = 0, saa = 0, sbb = 0, sab = 0;
  for (let i = 0; i < a.length; i++) {
    const x = a[i], y = b[i];
    if (y !== y) continue;           // NaN: außerhalb des Bildes
    n++; sa += x; sb += y; saa += x * x; sbb += y * y; sab += x * y;
  }
  if (n < a.length * 0.6) return -1; // zu viel außerhalb des Bildes
  const va = saa - sa * sa / n, vb = sbb - sb * sb / n;
  if (va <= 0 || vb <= 0) return -1;
  return (sab - sa * sb / n) / Math.sqrt(va * vb);
}

// Vorlage: Helligkeit des leeren Boards an den Rasterpunkten (0–255)
function vorlage(bild, punkte) {
  const v = abtasten(bild, punkte, FEIN), u = new Uint8Array(v.length);
  for (let i = 0; i < v.length; i++) u[i] = v[i] === v[i] ? Math.round(v[i]) : 128;
  return u;
}
const grobeVorlage = v => Float32Array.from(GROB_IDX, i => v[i]);

// Mehrere Kanäle (z. B. Helligkeit und Rot-Grün): bild und v dürfen Listen sein, die Güte ist der Mittelwert
const liste = x => Array.isArray(x) ? x : [x];
function mehrfach(bilder, vs, punkte, raster) {
  let summe = 0;
  for (let c = 0; c < bilder.length; c++) summe += korrelation(vs[c], abtasten(bilder[c], punkte, raster));
  return summe / bilder.length;
}
function guete(bild, punkte, v) { return mehrfach(liste(bild), liste(v), punkte, FEIN); }

// Einfache Bergsteiger-Suche: jeden Parameter in ± Schrittweite probieren, Schritt halbieren
function klettern(p, schritt, minSchritt, bewerte) {
  let best = bewerte(p);
  const st = schritt.slice();
  while (st[0] >= minSchritt[0]) {
    let besser = true, runden = 0;
    while (besser && runden++ < 20) {
      besser = false;
      for (let i = 0; i < p.length; i++) for (const r of [1, -1]) {
        const q = p.slice(); q[i] += r * st[i];
        const w = bewerte(q);
        if (w > best + 1e-6) { best = w; p = q; besser = true; }
      }
    }
    for (let i = 0; i < st.length; i++) st[i] /= 2;
  }
  return { p, best };
}

// Kalibrierpunkte an das aktuelle Bild anpassen. Gibt { punkte, vorher, nachher } zurück.
function verfeinern(bild, punkte, v, opt) {
  const bilder = liste(bild), vs = liste(v), vg = vs.map(grobeVorlage);
  const suche = opt && opt.suche !== undefined ? opt.suche : 6;
  const cx = punkte.reduce((a, p) => a + p[0], 0) / 4, cy = punkte.reduce((a, p) => a + p[1], 0) / 4;
  const R = punkte.reduce((a, p) => a + Math.hypot(p[0] - cx, p[1] - cy), 0) / 4;   // Board-Radius in Pixeln
  const vorher = mehrfach(bilder, vs, punkte, FEIN);
  // Verschieben, drehen, skalieren um die Mitte
  const aehnlich = q => punkte.map(([x, y]) => {
    const c = Math.cos(q[2]) * q[3], s = Math.sin(q[2]) * q[3], dx = x - cx, dy = y - cy;
    return [cx + c * dx - s * dy + q[0], cy + s * dx + c * dy + q[1]];
  });
  const grob = q => mehrfach(bilder, vg, aehnlich(q), GROB);
  // 1. Grobe Suche nach der Verschiebung (bis 30 % des Board-Radius)
  let best = { q: [0, 0, 0, 1], w: grob([0, 0, 0, 1]) };
  const st = R * 0.05;
  for (let dy = -suche; dy <= suche; dy++) for (let dx = -suche; dx <= suche; dx++) {
    const q = [dx * st, dy * st, 0, 1], w = grob(q);
    if (w > best.w) best = { q, w };
  }
  // 2. Verschieben, drehen, skalieren fein
  const a = klettern(best.q, [st / 2, st / 2, 0.03, 0.03], [0.2, 0.2, 0.0005, 0.0005], grob);
  // 3. Jeden der vier Punkte einzeln (erfasst auch geänderte Perspektive)
  const start = aehnlich(a.p).flat();
  const fein = q => mehrfach(bilder, vs, [[q[0], q[1]], [q[2], q[3]], [q[4], q[5]], [q[6], q[7]]], FEIN);
  const b = klettern(start, new Array(8).fill(Math.max(1, R * 0.02)), new Array(8).fill(0.2), fein);
  const neu = [[b.p[0], b.p[1]], [b.p[2], b.p[3]], [b.p[4], b.p[5]], [b.p[6], b.p[7]]];
  return { punkte: neu, vorher, nachher: b.best };
}

// Kalibrierung auf ein anderes Bildformat übertragen (Handy gedreht: das Bild dreht sich um die
// Bildmitte mit, die Darstellung bleibt aufrecht – Punkte behalten ihren Abstand zur Mitte)
function umrechnen(punkte, altW, altH, neuW, neuH) {
  const s = Math.max(neuW, neuH) / Math.max(altW, altH);
  return punkte.map(([x, y]) => [neuW / 2 + (x - altW / 2) * s, neuH / 2 + (y - altH / 2) * s]);
}

DC.Ausrichten = { vorlage, guete, verfeinern, umrechnen, abtasten, RASTER: FEIN };
})();
