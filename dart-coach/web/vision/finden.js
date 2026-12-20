// Board automatisch im Kamerabild finden – ohne Antippen, egal ob hoch oder quer.
//
// 1. Farbmaske: Doppel-, Triple-Ring und Bull sind rot und grün, sonst ist ein Board schwarz/hell.
// 2. Größte zusammenhängende rot/grüne Flächen sind Kandidaten für den Doppel- (oder Triple-)Ring.
//    Aus ihrer Form (Momente) ergibt sich eine Ellipse: Mitte, Größe, Neigung.
// 3. Drehung: Rot und Grün wechseln sich von Segment zu Segment ab, die 20 ist rot. Von den zehn
//    passenden Drehungen wird die genommen, bei der die 20 oben liegt.
// 4. Feinabgleich (vision/ausrichten.js) mit einem künstlichen Board als Vorlage: Helligkeit und
//    Rot-Grün an rund 6500 Punkten. Das gleicht auch die Perspektive aus.
(function () {
'use strict';
const DC = window.DC = window.DC || {};
const { Geo, Erkennung, Ausrichten } = DC;

// ---------- Künstliche Vorlage ----------
let VORLAGE = null;
function vorlage() {
  if (VORLAGE) return VORLAGE;
  const R = Ausrichten.RASTER, n = R.length / 2;
  const g = new Float32Array(n), rg = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const f = Geo.feld(R[2 * i], R[2 * i + 1]);
    if (f.r > Geo.R.doppelAussen) { g[i] = 25; rg[i] = 0; continue; }          // Zahlenring
    if (f.dart.s === 25) { g[i] = 75; rg[i] = f.dart.m === 2 ? 1 : -1; continue; }
    const gerade = Geo.REIHE.indexOf(f.dart.s) % 2 === 0;                       // 20, 18, 13, … : schwarz/rot
    if (f.dart.m === 1) { g[i] = gerade ? 30 : 210; rg[i] = 0; }
    else { g[i] = 75; rg[i] = gerade ? 1 : -1; }
  }
  VORLAGE = [g, rg];
  return VORLAGE;
}

// ---------- Farbkanäle ----------
// rgba: Pixel eines Bildausschnitts; x0, y0, s: Videopunkt (x, y) liegt bei Pixel ((x - x0) * s, (y - y0) * s)
function kanaele(rgba, w, h, x0, y0, s) {
  const n = w * h, g = new Float32Array(n), rg = new Float32Array(n), maske = new Uint8Array(n);
  for (let i = 0, j = 0; i < n; i++, j += 4) {
    const r = rgba[j], gr = rgba[j + 1], b = rgba[j + 2];
    g[i] = (r + gr + b) / 3;
    rg[i] = (r - gr) / (r + gr + b + 30) * 255;
    const mx = Math.max(r, gr, b), mn = Math.min(r, gr, b), sat = mx - mn;
    if (mx > 40 && sat > 30 && sat > 0.35 * mx &&
        ((r === mx && r - gr > 0.3 * mx) || (gr === mx && gr - r > 0.2 * mx))) maske[i] = 1;
  }
  const bild = k => ({ g: k, w, h, x0: x0 || 0, y0: y0 || 0, s: s || 1 });
  return { bilder: [bild(g), bild(rg)], maske, w, h };
}

const rad = a => a * Math.PI / 180;
// Board-Punkt (mm) -> Bildpixel für eine Ellipsen-Hypothese (Affinität A, Mitte c)
const affin = (A, c) => (x, y) => [c[0] + A[0] * x + A[1] * y, c[1] + A[2] * x + A[3] * y];

function wert(k, x, y) {
  const { g, w, h } = k;
  if (!(x >= 0 && y >= 0 && x < w - 1 && y < h - 1)) return 0;
  const ix = x | 0, iy = y | 0, fx = x - ix, fy = y - iy, i = iy * w + ix;
  return (g[i] * (1 - fx) + g[i + 1] * fx) * (1 - fy) + (g[i + w] * (1 - fx) + g[i + w + 1] * fx) * fy;
}

// Hypothesen aus der Farbmaske: Mitte und Ellipse je großer rot/grüner Fläche
function hypothesen(K, maxAnzahl) {
  const { maske, w, h } = K;
  const dick = Erkennung.dilatation(maske, w, h, 2);
  const min = Math.max(30, w * h * 0.0004);
  const out = [];
  for (const fl of Erkennung.flaechen(dick, w, h, min).slice(0, maxAnzahl)) {
    let n = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0;
    for (const i of fl) {
      if (!maske[i]) continue;
      const x = i % w, y = (i - x) / w;
      n++; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y;
    }
    if (n < 40) continue;
    const cx = sx / n, cy = sy / n;
    const a = sxx / n - cx * cx, d = syy / n - cy * cy, b = sxy / n - cx * cy;
    const spur = (a + d) / 2, wurzel = Math.sqrt(Math.max(0, (a - d) * (a - d) / 4 + b * b));
    const l1 = spur + wurzel, l2 = spur - wurzel;
    if (l2 <= 0) continue;
    // Eigenvektor zu l1
    let vx = b, vy = l1 - a;
    if (Math.abs(vx) + Math.abs(vy) < 1e-9) { vx = 1; vy = 0; }
    const lv = Math.hypot(vx, vy); vx /= lv; vy /= lv;
    // Dünner Ring mit Radius r: Varianz r²/2 je Achse
    const r1 = Math.sqrt(2 * l1), r2 = Math.sqrt(2 * l2);
    if (r2 / r1 < 0.3 || r1 < 12) continue;        // zu schräg oder zu klein
    out.push({ c: [cx, cy], r1, r2, v: [vx, vy] });
  }
  return out;
}

// Drehung bestimmen: Rot-Grün entlang von Doppel- und Triple-Ring mit dem Soll-Muster vergleichen
function drehung(K, c, B) {
  const rgK = K.bilder[1];
  const proben = [];
  for (const r of [166, 103]) for (let a = 1; a < 360; a += 2) {
    const seg = Math.floor(((a + 9) % 360) / 18);
    proben.push([r * Math.sin(rad(a)), -r * Math.cos(rad(a)), seg % 2 === 0 ? 1 : -1]);
  }
  let best = -Infinity, bestT = 0;
  for (let t = 0; t < 360; t += 1) {
    const ct = Math.cos(rad(t)), st = Math.sin(rad(t));
    let sum = 0;
    for (const [x, y, e] of proben) {
      const xr = ct * x - st * y, yr = st * x + ct * y;
      const px = (c[0] + B[0] * xr + B[1] * yr - rgK.x0) * rgK.s, py = (c[1] + B[2] * xr + B[3] * yr - rgK.y0) * rgK.s;
      sum += e * wert(rgK, px, py);
    }
    if (sum > best) { best = sum; bestT = t; }
  }
  // Rot/Grün wiederholt sich alle 36°: die Drehung wählen, bei der die 20 im Bild oben ist
  let wahl = bestT, kleinste = Infinity;
  for (let k = 0; k < 10; k++) {
    const t = (bestT + 36 * k) % 360, ct = Math.cos(rad(t)), st = Math.sin(rad(t));
    const ux = -st * -1, uy = ct * -1;                               // R(t) · (0, -1)
    const dx = B[0] * ux + B[1] * uy, dy = B[2] * ux + B[3] * uy;
    const winkel = Math.abs(Math.atan2(dx, -dy));
    if (winkel < kleinste) { kleinste = winkel; wahl = t; }
  }
  return { t: wahl, staerke: best / proben.length };
}

// Board suchen. Gibt { punkte (Videokoordinaten), guete } der besten Hypothese zurück oder null.
function suchen(rgba, w, h, x0, y0, s) {
  x0 = x0 || 0; y0 = y0 || 0; s = s || 1;
  const K = kanaele(rgba, w, h, x0, y0, s);
  const V = vorlage();
  const kandidaten = [];
  for (const hyp of hypothesen(K, 5)) {
    // Die Fläche kann der Doppel- oder der Triple-Ring sein
    for (const ringMm of [166, 103]) {
      const [vx, vy] = hyp.v;
      const a = hyp.r1 / ringMm / s, b = hyp.r2 / ringMm / s;         // Videopixel je mm
      // B = V · diag(a, b) · Vᵀ: bildet den Board-Kreis auf die Ellipse ab (ohne Spiegelung)
      const B = [a * vx * vx + b * vy * vy, (a - b) * vx * vy, (a - b) * vx * vy, a * vy * vy + b * vx * vx];
      const c = [hyp.c[0] / s + x0, hyp.c[1] / s + y0];
      const d = drehung(K, c, B);
      if (d.staerke <= 2) continue;                                     // kein Rot-Grün-Wechsel
      const ct = Math.cos(rad(d.t)), st = Math.sin(rad(d.t));
      const A = [B[0] * ct + B[1] * st, -B[0] * st + B[1] * ct, B[2] * ct + B[3] * st, -B[2] * st + B[3] * ct];
      const abb = affin(A, c);
      const punkte = Geo.KALIB.map(p => abb(p.x, p.y));
      kandidaten.push({ punkte, vorab: Ausrichten.guete(K.bilder, punkte, V) });
    }
  }
  kandidaten.sort((p, q) => q.vorab - p.vorab);
  let best = null;
  for (const k of kandidaten.slice(0, 2)) {
    const r = Ausrichten.verfeinern(K.bilder, k.punkte, V, { suche: 3 });
    if (!best || r.nachher > best.guete) best = { punkte: r.punkte, guete: r.nachher };
  }
  return best;
}

// Gefundene Punkte in einem genaueren Bildausschnitt nachschärfen
function nachschaerfen(rgba, w, h, x0, y0, s, punkte) {
  const K = kanaele(rgba, w, h, x0, y0, s);
  const r = Ausrichten.verfeinern(K.bilder, punkte, vorlage(), { suche: 1 });
  return { punkte: r.punkte, guete: r.nachher };
}

DC.Finden = { suchen, nachschaerfen, vorlage, kanaele };
})();
