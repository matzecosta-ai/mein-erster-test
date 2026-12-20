// Künstliche Kamerabilder eines Dartboards mit Darts (für Tests und das Test-Video)
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = {}; ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['logik/basis', 'vision/geometrie', 'vision/erkennung', 'vision/ausrichten', 'vision/finden']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../web', f + '.js'), 'utf8'), ctx, { filename: f });
}
const { Geo } = ctx.DC;

// Zufall mit festem Startwert, damit die Tests immer gleich laufen
let saat = 12345;
const zufall = () => { saat = (saat * 1103515245 + 12345) & 0x7fffffff; return saat / 0x7fffffff; };

const W = 640, H = 480, F = 560;

// Künstliche Kamera: Position in Board-Koordinaten (mm; x rechts, y unten, z aus dem Board heraus)
function kameraBauen(C) {
  const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const fw = norm(C.map(v => -v));                 // schaut auf die Boardmitte
  const rechts = norm(kreuz([0, -1, 0], fw));
  const unten = kreuz(rechts, fw);
  const proj = X => {
    const d = [X[0] - C[0], X[1] - C[1], X[2] - C[2]];
    const z = d[0] * fw[0] + d[1] * fw[1] + d[2] * fw[2];
    return [F * (d[0] * rechts[0] + d[1] * rechts[1] + d[2] * rechts[2]) / z + W / 2, F * (d[0] * unten[0] + d[1] * unten[1] + d[2] * unten[2]) / z + H / 2, z];
  };
  // Wie in der App: die vier angetippten Doppel ergeben die Homographie
  const bildpunkte = Geo.KALIB.map(p => proj([p.x, p.y, 0]).slice(0, 2));
  const Hb2i = Geo.homographie(Geo.KALIB.map(p => [p.x, p.y]), bildpunkte);
  return { C, proj, Hb2i, Hi2b: Geo.invers(Hb2i) };
}

// w, h: anderes Bildformat derselben Kamera (z. B. Hochformat 480×640: Handy um die Linse gedreht,
// die Bildmitte bleibt die optische Achse)
// versatz: Bildinhalt zusätzlich verschoben (Linse sitzt nicht genau im Drehpunkt der Halterung)
function boardBild(K, w = W, h = H, versatz = [0, 0]) {
  const g = new Uint8Array(w * h);
  const ox = (W - w) / 2 - versatz[0], oy = (H - h) / 2 - versatz[1];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [bx, by] = Geo.anwenden(K.Hi2b, x + ox, y + oy);
    const f = Geo.feld(bx, by);
    let v;
    if (f.r > 225) v = 120;
    else if (f.r > 170) v = 30;
    else {
      const gerade = Geo.REIHE.indexOf(f.dart.s) % 2 === 0;
      if (f.dart.s === 25) v = f.dart.m === 2 ? 95 : 110;
      else if (f.dart.m === 1) v = gerade ? 28 : 212;
      else v = gerade ? 92 : 112;
      if (f.draht < 0.6) v = 170;   // Drähte
    }
    g[y * w + x] = Math.max(0, Math.min(255, v + Math.round((zufall() - 0.5) * 8)));
  }
  return g;
}

function linie(g, ax, ay, bx, by, breite, wert) {
  const x0 = Math.floor(Math.min(ax, bx) - breite), x1 = Math.ceil(Math.max(ax, bx) + breite);
  const y0 = Math.floor(Math.min(ay, by) - breite), y1 = Math.ceil(Math.max(ay, by) + breite);
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
  for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) {
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l2));
    if (Math.hypot(x - ax - t * dx, y - ay - t * dy) <= breite / 2) g[y * W + x] = wert;
  }
}

// Echter Steeldart in 3D: Spitze 25 mm, Barrel 45 mm, Schaft 35 mm, Flight 45 mm (30 mm breit).
// Er steckt fast senkrecht, das hintere Ende etwas nach oben geneigt.
function dartZeichnen(g, K, tipMm) {
  const r = [(zufall() - 0.5) * 0.3, -0.2 + (zufall() - 0.5) * 0.3, 1];
  const l = Math.hypot(...r), d = r.map(v => v / l);
  const P = s => [tipMm[0] + d[0] * s, tipMm[1] + d[1] * s, d[2] * s];
  const teil = (a, b, breiteMm, wert) => {
    const pa = K.proj(P(a)), pb = K.proj(P(b));
    linie(g, pa[0], pa[1], pb[0], pb[1], Math.max(1.5, F * breiteMm / ((pa[2] + pb[2]) / 2)), wert);
  };
  teil(0, 25, 2.4, 175);
  teil(25, 70, 7, 150);
  teil(70, 105, 4, 60);
  teil(105, 150, 30, 240);
  return K.proj([tipMm[0], tipMm[1], 0]);
}

const kopie = g => new Uint8Array(g);
function roiFuer(K) { const r = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const [bx, by] = Geo.anwenden(K.Hi2b, x, y); if (Math.hypot(bx, by) < 260) r[y * W + x] = 1; } return r; }

// Farbiges Board (RGB, 3 Byte je Pixel) für die automatische Suche.
// opt: { versatz, licht (Helligkeit 0–1+), wand (RGB), stoerung (rotes Rechteck [x, y, b, h] im Bild) }
function boardBildFarbe(K, w = W, h = H, opt = {}) {
  const versatz = opt.versatz || [0, 0], licht = opt.licht || 1, wand = opt.wand || [140, 132, 120];
  const g = new Uint8Array(w * h * 3);
  const ox = (W - w) / 2 - versatz[0], oy = (H - h) / 2 - versatz[1];
  const FARBE = { schwarz: [28, 28, 30], hell: [226, 214, 178], rot: [196, 38, 44], gruen: [28, 128, 72], draht: [190, 190, 190], rand: [22, 22, 24] };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [bx, by] = Geo.anwenden(K.Hi2b, x + ox, y + oy);
    const f = Geo.feld(bx, by);
    let c;
    if (f.r > 225) c = wand;
    else if (f.r > 170) c = FARBE.rand;
    else {
      const gerade = Geo.REIHE.indexOf(f.dart.s) % 2 === 0;
      if (f.dart.s === 25) c = f.dart.m === 2 ? FARBE.rot : FARBE.gruen;
      else if (f.dart.m === 1) c = gerade ? FARBE.schwarz : FARBE.hell;
      else c = gerade ? FARBE.rot : FARBE.gruen;
      if (f.draht < 0.6) c = FARBE.draht;
    }
    if (opt.stoerung) { const [sx, sy, sw, sh] = opt.stoerung; if (x >= sx && x < sx + sw && y >= sy && y < sy + sh) c = [210, 30, 30]; }
    const k = (y * w + x) * 3;
    for (let i = 0; i < 3; i++) g[k + i] = Math.max(0, Math.min(255, Math.round(c[i] * licht + (zufall() - 0.5) * 10)));
  }
  return g;
}
// RGB -> RGBA (wie getImageData)
function rgba(rgb) {
  const out = new Uint8ClampedArray(rgb.length / 3 * 4);
  for (let i = 0, j = 0; i < rgb.length; i += 3, j += 4) { out[j] = rgb[i]; out[j + 1] = rgb[i + 1]; out[j + 2] = rgb[i + 2]; out[j + 3] = 255; }
  return out;
}
// RGB -> YUV 4:2:0 (ein Bild für ein y4m-Video)
function yuv(rgb, w, h) {
  const Y = Buffer.alloc(w * h), U = Buffer.alloc(w * h / 4), V = Buffer.alloc(w * h / 4);
  for (let i = 0; i < w * h; i++) Y[i] = Math.round(0.299 * rgb[3 * i] + 0.587 * rgb[3 * i + 1] + 0.114 * rgb[3 * i + 2]);
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
    let r = 0, g = 0, b = 0;
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const k = ((y + dy) * w + x + dx) * 3; r += rgb[k]; g += rgb[k + 1]; b += rgb[k + 2]; }
    r /= 4; g /= 4; b /= 4;
    const j = (y / 2) * (w / 2) + x / 2;
    U[j] = Math.max(0, Math.min(255, Math.round(128 - 0.169 * r - 0.331 * g + 0.5 * b)));
    V[j] = Math.max(0, Math.min(255, Math.round(128 + 0.5 * r - 0.419 * g - 0.081 * b)));
  }
  return Buffer.concat([Y, U, V]);
}

module.exports = { DC: ctx.DC, W, H, F, zufall, kameraBauen, boardBild, boardBildFarbe, rgba, yuv, linie, dartZeichnen, kopie, roiFuer };
