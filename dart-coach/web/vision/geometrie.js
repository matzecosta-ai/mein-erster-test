// Geometrie für die Kamera: Homographie (Kamerabild <-> Board-Ebene in mm) und Feld aus einem Punkt.
// Board-Koordinaten: Mitte = (0,0), x nach rechts, y nach unten, Einheit Millimeter (Turnierboard).
(function () {
'use strict';
const DC = window.DC = window.DC || {};

const REIHE = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const R = { bull: 6.35, single: 15.9, tripleInnen: 99, tripleAussen: 107, doppelInnen: 162, doppelAussen: 170 };
const RINGE = [R.bull, R.single, R.tripleInnen, R.tripleAussen, R.doppelInnen, R.doppelAussen];

// Kalibrierpunkte: Mitte der Doppelfelder 20 (oben), 6 (rechts), 3 (unten), 11 (links)
const R_DOPPEL_MITTE = (R.doppelInnen + R.doppelAussen) / 2;
const KALIB = [
  { name: 'Doppel 20', x: 0, y: -R_DOPPEL_MITTE },
  { name: 'Doppel 6', x: R_DOPPEL_MITTE, y: 0 },
  { name: 'Doppel 3', x: 0, y: R_DOPPEL_MITTE },
  { name: 'Doppel 11', x: -R_DOPPEL_MITTE, y: 0 }
];

// Löst A·x = b (Gauß mit Pivotsuche)
function loese(A, b) {
  const n = b.length;
  const M = A.map((z, i) => z.concat([b[i]]));
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
    if (Math.abs(M[p][k]) < 1e-12) return null;
    [M[k], M[p]] = [M[p], M[k]];
    for (let i = k + 1; i < n; i++) {
      const f = M[i][k] / M[k][k];
      for (let j = k; j <= n; j++) M[i][j] -= f * M[k][j];
    }
  }
  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = M[i][n];
    for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j];
    x[i] = s / M[i][i];
  }
  return x;
}

// Homographie aus 4 Punktpaaren: von[i] -> nach[i]. Ergebnis: 9 Zahlen (Zeilen einer 3x3-Matrix)
function homographie(von, nach) {
  const A = [], b = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = von[i], [u, v] = nach[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  const h = loese(A, b);
  return h ? h.concat([1]) : null;
}

function anwenden(H, x, y) {
  const w = H[6] * x + H[7] * y + H[8];
  return [(H[0] * x + H[1] * y + H[2]) / w, (H[3] * x + H[4] * y + H[5]) / w];
}

function invers(H) {
  const [a, b, c, d, e, f, g, h, i] = H;
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
  const det = a * A + b * B + c * C;
  if (Math.abs(det) < 1e-15) return null;
  const inv = [A, -(b * i - c * h), b * f - c * e, B, a * i - c * g, -(a * f - c * d), C, -(a * h - b * g), a * e - b * d];
  return inv.map(v => v / inv[8]);
}

// Feld zu einem Punkt auf dem Board (mm). Dazu: Abstand zum nächsten Draht (mm) als Maß für die Sicherheit.
function feld(x, y) {
  const r = Math.hypot(x, y);
  const grad = (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360;    // 0° = oben (20), im Uhrzeigersinn
  const idx = Math.floor(((grad + 9) % 360) / 18);
  const s = REIHE[idx];
  // Radialer Abstand zum nächsten Ring
  let drahtR = Infinity;
  for (const ring of RINGE) drahtR = Math.min(drahtR, Math.abs(r - ring));
  // Abstand zum nächsten Segmentdraht (nur außerhalb des Bulls relevant)
  const imSegment = ((grad + 9) % 18);
  const winkelAbstand = Math.min(imSegment, 18 - imSegment) * Math.PI / 180;
  const drahtS = r > R.single ? r * Math.sin(winkelAbstand) : Infinity;
  const draht = Math.min(drahtR, drahtS);

  let d;
  if (r <= R.bull) d = { s: 25, m: 2 };
  else if (r <= R.single) d = { s: 25, m: 1 };
  else if (r <= R.tripleInnen) d = { s, m: 1 };
  else if (r <= R.tripleAussen) d = { s, m: 3 };
  else if (r <= R.doppelInnen) d = { s, m: 1 };
  else if (r <= R.doppelAussen) d = { s, m: 2 };
  else d = { s: 0, m: 0 };
  return { dart: d, r, grad, draht };
}

// Mitte eines Feldes in mm (für Tests und Anzeige)
function feldMitte(d) {
  if (d.s === 25) return d.m === 2 ? [0, 0] : [0, -(R.bull + R.single) / 2];
  const idx = REIHE.indexOf(d.s);
  const r = d.m === 3 ? (R.tripleInnen + R.tripleAussen) / 2 : d.m === 2 ? R_DOPPEL_MITTE : (R.tripleAussen + R.doppelInnen) / 2;
  const a = idx * 18 * Math.PI / 180;
  return [r * Math.sin(a), -r * Math.cos(a)];
}

// Linien des Boards (in mm) zum Einzeichnen über das Kamerabild
function drahtLinien() {
  const linien = [];
  for (const ring of RINGE) {
    const kreis = [];
    for (let k = 0; k <= 72; k++) { const a = k / 72 * 2 * Math.PI; kreis.push([ring * Math.cos(a), ring * Math.sin(a)]); }
    linien.push(kreis);
  }
  for (let k = 0; k < 20; k++) {
    const a = (k * 18 + 9) * Math.PI / 180;
    linien.push([[R.single * Math.sin(a), -R.single * Math.cos(a)], [R.doppelAussen * Math.sin(a), -R.doppelAussen * Math.cos(a)]]);
  }
  return linien;
}

// Aus der Homographie (Board-mm -> Bild) die Lage der Kamera schätzen (Brennweite unbekannt,
// Bildmitte als Hauptpunkt). Ergebnis: Funktion, die für einen Bildpunkt die Richtung liefert,
// in die ein senkrecht im Board steckender Dart im Bild von der Spitze aus zeigt.
function kamera(Hb2i, breite, hoehe) {
  const cx = breite / 2, cy = hoehe / 2;
  const h = Hb2i;
  // Spalten der zentrierten Homographie
  const c = k => [h[k] - cx * h[6 + k], h[3 + k] - cy * h[6 + k], h[6 + k]];
  const h1 = c(0), h2 = c(1), h3 = c(2);
  const kandidaten = [];
  const z1 = h1[2] * h2[2];
  if (Math.abs(z1) > 1e-12) kandidaten.push(-(h1[0] * h2[0] + h1[1] * h2[1]) / z1);
  const z2 = h1[2] * h1[2] - h2[2] * h2[2];
  if (Math.abs(z2) > 1e-12) kandidaten.push((h2[0] * h2[0] + h2[1] * h2[1] - h1[0] * h1[0] - h1[1] * h1[1]) / z2);
  const ok = kandidaten.filter(f2 => f2 > 0).map(Math.sqrt).filter(f => f > 0.2 * breite && f < 8 * breite);
  if (!ok.length) return null;
  const f = ok.reduce((a, b) => a + b, 0) / ok.length;
  const kinv = v => [v[0] / f, v[1] / f, v[2]];
  const a1 = kinv(h1), a2 = kinv(h2), a3 = kinv(h3);
  let lam = 1 / Math.hypot(...a1);
  if (a3[2] * lam < 0) lam = -lam;                       // Board liegt vor der Kamera
  const r1 = a1.map(v => v * lam), r2 = a2.map(v => v * lam), t = a3.map(v => v * lam);
  const r3 = [r1[1] * r2[2] - r1[2] * r2[1], r1[2] * r2[0] - r1[0] * r2[2], r1[0] * r2[1] - r1[1] * r2[0]];
  const kamZ = -(r3[0] * t[0] + r3[1] * t[1] + r3[2] * t[2]);   // Kamera-Position senkrecht zum Board
  const d = r3.map(v => v * Math.sign(kamZ || 1));           // Richtung „aus dem Board heraus“ in Kamerakoordinaten
  return {
    f,
    abstand: Math.abs(kamZ),
    // Richtung Spitze -> Flight im Bild an Punkt (x, y)
    richtung(x, y) {
      const u = x - cx, v = y - cy;
      const dx = f * d[0] - u * d[2], dy = f * d[1] - v * d[2];
      const l = Math.hypot(dx, dy);
      return l > 1e-9 ? [dx / l, dy / l] : null;
    }
  };
}

DC.Geo = { REIHE, R, KALIB, homographie, anwenden, invers, feld, feldMitte, drahtLinien, kamera };
})();
