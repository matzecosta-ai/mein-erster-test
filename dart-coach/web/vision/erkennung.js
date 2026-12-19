// Dart-Erkennung ohne KI: Vorher/Nachher-Vergleich zweier Graubilder.
// 1. Unterschied pro Pixel (mit Ausgleich, falls die Kamera heller/dunkler nachregelt)
// 2. Rauschen entfernen, zusammenhängende Flächen finden, die größte ist der neue Dart
// 3. Hauptachse des Darts bestimmen; das schmale Ende ist die Spitze (der Flight ist breit)
// Nur die Spitze steckt in der Board-Ebene, deshalb wird nur sie über die Homographie umgerechnet.
(function () {
'use strict';
const DC = window.DC = window.DC || {};

function grau(rgba, w, h) {
  const g = new Uint8Array(w * h);
  for (let i = 0, j = 0; i < g.length; i++, j += 4) g[i] = (rgba[j] * 77 + rgba[j + 1] * 150 + rgba[j + 2] * 29) >> 8;
  return g;
}

function mittelwert(bild, roi) {
  let s = 0, n = 0;
  for (let i = 0; i < bild.length; i += 3) if (!roi || roi[i]) { s += bild[i]; n++; }
  return n ? s / n : 0;
}

// Anteil der Pixel (im Bereich roi), die sich deutlich verändert haben – für die Bewegungserkennung
function bewegung(a, b, w, h, schwelle, roi) {
  const versatz = mittelwert(b, roi) - mittelwert(a, roi);
  let n = 0, z = 0;
  for (let i = 0; i < a.length; i += 2) {
    if (roi && !roi[i]) continue;
    z++;
    if (Math.abs(b[i] - a[i] - versatz) > schwelle) n++;
  }
  return z ? n / z : 0;
}

function differenz(ref, cur, w, h, schwelle, roi) {
  const versatz = mittelwert(cur, roi) - mittelwert(ref, roi);
  const m = new Uint8Array(w * h);
  for (let i = 0; i < m.length; i++) {
    if (roi && !roi[i]) continue;
    if (Math.abs(cur[i] - ref[i] - versatz) > schwelle) m[i] = 1;
  }
  return m;
}

// Öffnen (Erosion, dann Dilatation) mit 3x3: entfernt einzelne Störpixel
function oeffnen(m, w, h) {
  const e = new Uint8Array(m.length), d = new Uint8Array(m.length);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    if (!m[i]) continue;
    // „weiche“ Erosion: Pixel bleibt, wenn mindestens 3 der 8 Nachbarn gesetzt sind (dünne Barrels überleben)
    const n = m[i - 1] + m[i + 1] + m[i - w] + m[i + w] + m[i - w - 1] + m[i - w + 1] + m[i + w - 1] + m[i + w + 1];
    if (n >= 3) e[i] = 1;
  }
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x;
    if (e[i] || e[i - 1] || e[i + 1] || e[i - w] || e[i + w]) d[i] = 1;
  }
  return d;
}

// Zusammenhängende Flächen (8er-Nachbarschaft); gibt Pixellisten zurück, größte zuerst
function flaechen(m, w, h, minFlaeche) {
  const besucht = new Uint8Array(m.length);
  const stapel = new Int32Array(m.length);
  const out = [];
  for (let start = 0; start < m.length; start++) {
    if (!m[start] || besucht[start]) continue;
    let sp = 0; stapel[sp++] = start; besucht[start] = 1;
    const px = [];
    while (sp) {
      const i = stapel[--sp];
      px.push(i);
      const x = i % w, y = (i - x) / w;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx;
        if (m[j] && !besucht[j]) { besucht[j] = 1; stapel[sp++] = j; }
      }
    }
    if (px.length >= minFlaeche) out.push(px);
  }
  return out.sort((a, b) => b.length - a.length);
}

// Spitze eines Dart-Umrisses: Hauptachse, dann das schmalere Ende
function spitze(px, w, richtung) {
  const n = px.length;
  let mx = 0, my = 0;
  for (const i of px) { mx += i % w; my += (i / w) | 0; }
  mx /= n; my /= n;
  let sxx = 0, syy = 0, sxy = 0;
  for (const i of px) { const dx = i % w - mx, dy = ((i / w) | 0) - my; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; }
  sxx /= n; syy /= n; sxy /= n;
  const spur = (sxx + syy) / 2, diff = Math.sqrt(((sxx - syy) / 2) ** 2 + sxy * sxy);
  const l1 = spur + diff, l2 = Math.max(spur - diff, 1e-6);
  let vx, vy;
  if (Math.abs(sxy) > 1e-9) { vx = sxy; vy = l1 - sxx; } else if (sxx >= syy) { vx = 1; vy = 0; } else { vx = 0; vy = 1; }
  const len = Math.hypot(vx, vy); vx /= len; vy /= len;

  let tmin = Infinity, tmax = -Infinity;
  const t = new Float32Array(n);
  px.forEach((i, k) => { const v = (i % w - mx) * vx + (((i / w) | 0) - my) * vy; t[k] = v; if (v < tmin) tmin = v; if (v > tmax) tmax = v; });
  const L = tmax - tmin;
  const rand = Math.max(L * 0.25, 1);
  let nA = 0, nB = 0;
  for (let k = 0; k < n; k++) { if (t[k] < tmin + rand) nA++; if (t[k] > tmax - rand) nB++; }
  // Welches Ende ist die Spitze? Erst über die Kamera-Geometrie (der Dart zeigt im Bild von der
  // Spitze weg in eine bekannte Richtung), sonst über die Breite (der Flight ist breiter).
  let amAnfang = nA <= nB, sicherRichtung = false;
  if (richtung) {
    const ax = mx + vx * tmin, ay = my + vy * tmin, bx = mx + vx * tmax, by = my + vy * tmax;
    const eA = richtung(ax, ay), eB = richtung(bx, by);
    if (eA && eB) {
      const passtA = vx * eA[0] + vy * eA[1];       // Spitze am Anfang: Flight liegt in +v-Richtung
      const passtB = -(vx * eB[0] + vy * eB[1]);    // Spitze am Ende: Flight liegt in -v-Richtung
      if (Math.max(Math.abs(passtA), Math.abs(passtB)) > 0.35) { amAnfang = passtA >= passtB; sicherRichtung = true; }
    }
  }
  const zone = Math.max(L * 0.04, 1.5);
  let sx = 0, sy = 0, sn = 0, fx = 0, fy = 0, fn = 0;
  for (let k = 0; k < n; k++) {
    const i = px[k], x = i % w, y = (i / w) | 0;
    const beiSpitze = amAnfang ? t[k] < tmin + zone : t[k] > tmax - zone;
    const beiFlight = amAnfang ? t[k] > tmax - rand : t[k] < tmin + rand;
    if (beiSpitze) { sx += x; sy += y; sn++; }
    if (beiFlight) { fx += x; fy += y; fn++; }
  }
  return {
    x: sx / sn, y: sy / sn,
    flight: { x: fx / fn, y: fy / fn },
    laenge: L,
    gestreckt: Math.sqrt(l1 / l2),          // > 2: deutlich länglich, Richtung verlässlich
    breiteVerhaeltnis: Math.min(nA, nB) / Math.max(nA, nB),  // klein: Spitze/Flight klar unterscheidbar
    perGeometrie: sicherRichtung
  };
}

// Dilatation mit einem Quadrat (Radius r): verbindet Teile eines Darts, die getrennt erscheinen
// (z. B. dunkler Schaft vor dunklem Feld zwischen Barrel und Flight)
function dilatation(m, w, h, r) {
  const zeile = new Uint8Array(m.length), out = new Uint8Array(m.length);
  for (let y = 0; y < h; y++) {
    let letzte = -1e9;
    for (let x = 0; x < w; x++) { if (m[y * w + x]) letzte = x; if (x - letzte <= r) zeile[y * w + x] = 1; }
    letzte = 1e9;
    for (let x = w - 1; x >= 0; x--) { if (m[y * w + x]) letzte = x; if (letzte - x <= r) zeile[y * w + x] = 1; }
  }
  for (let x = 0; x < w; x++) {
    let letzte = -1e9;
    for (let y = 0; y < h; y++) { if (zeile[y * w + x]) letzte = y; if (y - letzte <= r) out[y * w + x] = 1; }
    letzte = 1e9;
    for (let y = h - 1; y >= 0; y--) { if (zeile[y * w + x]) letzte = y; if (letzte - y <= r) out[y * w + x] = 1; }
  }
  return out;
}

// Hauptfunktion. opt: { schwelle, minFlaeche, maxAnteil, luecke (px), roi, richtung(x,y) aus Geo.kamera }
// Ergebnis: { status: 'nichts' | 'dart' | 'zuviel', spitze, flaeche, maske }
function analysiere(ref, cur, w, h, opt) {
  opt = Object.assign({ schwelle: 30, minFlaeche: 25, maxAnteil: 0.06, luecke: 8, roi: null, richtung: null }, opt || {});
  const roh = differenz(ref, cur, w, h, opt.schwelle, opt.roi);
  const maske = oeffnen(roh, w, h);
  let gesamt = 0;
  for (let i = 0; i < maske.length; i++) gesamt += maske[i];
  let roiGroesse = w * h;
  if (opt.roi) { roiGroesse = 0; for (let i = 0; i < opt.roi.length; i++) roiGroesse += opt.roi[i]; }
  if (gesamt > opt.maxAnteil * roiGroesse) return { status: 'zuviel', flaeche: gesamt, maske };
  // Teile, die nah beieinander liegen, gehören zum selben Dart
  const verbunden = dilatation(maske, w, h, opt.luecke);
  const gruppen = flaechen(verbunden, w, h, 1)
    .map(g => g.filter(i => maske[i]))
    .filter(g => g.length >= opt.minFlaeche)
    .sort((a, b) => b.length - a.length);
  if (!gruppen.length) return { status: 'nichts', flaeche: gesamt, maske };
  const s = spitze(gruppen[0], w, opt.richtung);
  return { status: 'dart', spitze: s, flaeche: gruppen[0].length, weitere: gruppen.length - 1, maske };
}

DC.Erkennung = { grau, bewegung, differenz, oeffnen, dilatation, flaechen, spitze, analysiere, mittelwert };
})();
