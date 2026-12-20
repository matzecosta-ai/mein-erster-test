// Tests der Kamera-Logik mit künstlich erzeugten Bildern: node test/vision.test.js
// Ein schräg fotografiertes Board wird gezeichnet, dann Darts hineingesetzt. Geprüft wird, ob die
// Erkennung Spitze und Feld findet. Echte Fotos (Licht, Schatten, Glanz) sind schwieriger –
// das misst der Kamera-Test in der App.
'use strict';
const assert = require('assert');

const { DC, W, H, F, zufall, kameraBauen, boardBild, boardBildFarbe, rgba, dartZeichnen, kopie, roiFuer } = require('./kunstbild');
const { Geo, Erkennung, Dart } = DC;

let n = 0, fehler = 0;
function test(name, fn) { n++; try { fn(); } catch (e) { fehler++; console.log('✗ ' + name + '\n   ' + e.message); } }


const K = kameraBauen([90, -300, 430]);     // über dem Board, leicht rechts
const Hb2i = K.Hb2i, Hi2b = K.Hi2b;
const ROI = roiFuer(K);

function quoteTesten(K, leer, roi, anzahl, name) {
  const kam = Geo.kamera(K.Hb2i, W, H);
  let richtig = 0, gesamt = 0, fehlerPx = 0;
  const falsch = [];
  while (gesamt < anzahl) {
    const r = Math.sqrt(zufall()) * 168, a = zufall() * 2 * Math.PI;
    const tip = [r * Math.cos(a), r * Math.sin(a)];
    const soll = Geo.feld(tip[0], tip[1]);
    if (soll.draht < 2.5) continue;           // auf dem Draht ist auch für Menschen strittig
    gesamt++;
    const cur = kopie(leer);
    const [tx, ty] = dartZeichnen(cur, K, tip);
    const e = Erkennung.analysiere(leer, cur, W, H, { roi, richtung: kam && kam.richtung });
    if (e.status !== 'dart') { falsch.push(Dart.kurz(soll.dart) + ' nicht gefunden (' + e.status + ')'); continue; }
    fehlerPx += Math.hypot(e.spitze.x - tx, e.spitze.y - ty);
    const [bx, by] = Geo.anwenden(K.Hi2b, e.spitze.x, e.spitze.y);
    const ist = Geo.feld(bx, by);
    if (Dart.kurz(ist.dart) === Dart.kurz(soll.dart)) richtig++;
    else falsch.push(Dart.kurz(soll.dart) + ' als ' + Dart.kurz(ist.dart));
  }
  const quote = richtig / gesamt;
  console.log(`   ${name}: ${richtig}/${gesamt} richtig (${Math.round(quote * 100)} %), Spitze im Schnitt ${(fehlerPx / gesamt).toFixed(1)} px daneben${falsch.length ? '; falsch: ' + falsch.slice(0, 6).join(', ') : ''}`);
  return quote;
}

test('Kamera-Lage aus der Kalibrierung', () => {
  const kam = Geo.kamera(Hb2i, W, H);
  assert.ok(kam, 'keine Kamera berechnet');
  assert.ok(Math.abs(kam.f - F) / F < 0.05, 'Brennweite ' + kam.f);
  assert.ok(Math.abs(kam.abstand - 430) < 25, 'Abstand ' + kam.abstand);
});

test('Homographie: hin und zurück', () => {
  for (const p of Geo.KALIB) {
    const [x, y] = Geo.anwenden(Hb2i, p.x, p.y);
    const [bx, by] = Geo.anwenden(Hi2b, x, y);
    assert.ok(Math.hypot(bx - p.x, by - p.y) < 1e-6);
  }
});

test('Feld aus Punkt: alle Feldmitten', () => {
  for (const s of Geo.REIHE) for (const m of [1, 2, 3]) {
    const [x, y] = Geo.feldMitte({ s, m });
    const f = Geo.feld(x, y);
    assert.strictEqual(Dart.kurz(f.dart), Dart.kurz({ s, m }));
    assert.ok(f.draht > 3);
  }
  assert.strictEqual(Dart.kurz(Geo.feld(0, 0).dart), 'Bull');
  assert.strictEqual(Dart.kurz(Geo.feld(0, -10).dart), '25');
  assert.strictEqual(Dart.kurz(Geo.feld(0, -180).dart), '–');
  assert.strictEqual(Dart.kurz(Geo.feld(0, -103).dart), 'T20');
  assert.strictEqual(Dart.kurz(Geo.feld(103, 0).dart), 'T6');
});

const leer = boardBild(K);

test('Kein Dart, nur Helligkeit geändert: nichts erkannt', () => {
  const hell = leer.map(v => Math.min(255, v + 18));
  assert.strictEqual(Erkennung.analysiere(leer, hell, W, H, { roi: ROI }).status, 'nichts');
});

test('Große Veränderung (Hand vor dem Board): zuviel', () => {
  const hand = kopie(leer);
  for (let y = 150; y < 380; y++) for (let x = 200; x < 420; x++) hand[y * W + x] = 200;
  assert.strictEqual(Erkennung.analysiere(leer, hand, W, H, { roi: ROI }).status, 'zuviel');
});

test('Zufällige Darts, Kamera über dem Board', () => {
  assert.ok(quoteTesten(K, leer, ROI, 150, 'Kamera oben') >= 0.95, 'Quote zu niedrig');
});

test('Zufällige Darts, Kamera seitlich', () => {
  const K2 = kameraBauen([-360, -160, 360]);
  assert.ok(quoteTesten(K2, boardBild(K2), roiFuer(K2), 100, 'Kamera seitlich') >= 0.9, 'Quote zu niedrig');
});

test('Zweiter Dart neben dem ersten wird einzeln erkannt', () => {
  const eins = kopie(leer);
  dartZeichnen(eins, K, Geo.feldMitte({ s: 20, m: 3 }));
  const zwei = kopie(eins);
  dartZeichnen(zwei, K, Geo.feldMitte({ s: 1, m: 3 }));
  const e = Erkennung.analysiere(eins, zwei, W, H, { roi: ROI, richtung: Geo.kamera(Hb2i, W, H).richtung });
  assert.strictEqual(e.status, 'dart');
  const [bx, by] = Geo.anwenden(Hi2b, e.spitze.x, e.spitze.y);
  assert.strictEqual(Dart.kurz(Geo.feld(bx, by).dart), 'T1');
});

// ---------- Kalibrierung automatisch nachführen ----------
const { Ausrichten } = DC;
const bildVon = g => ({ g, w: W, h: H, x0: 0, y0: 0, s: 1 });
const punkteVon = K => Geo.KALIB.map(p => Geo.anwenden(K.Hb2i, p.x, p.y));
// Abweichung zweier Kalibrierungen: wie weit liegen Board-Punkte im Bild auseinander (max, Pixel)
function abweichung(punkte, K) {
  const H1 = Geo.homographie(Geo.KALIB.map(p => [p.x, p.y]), punkte);
  let m = 0;
  for (let r = 20; r <= 170; r += 30) for (let a = 0; a < 360; a += 20) {
    const x = r * Math.cos(a * Math.PI / 180), y = r * Math.sin(a * Math.PI / 180);
    const [u, v] = Geo.anwenden(H1, x, y), [u2, v2] = Geo.anwenden(K.Hb2i, x, y);
    m = Math.max(m, Math.hypot(u - u2, v - v2));
  }
  return m;
}
const VORLAGE = Ausrichten.vorlage(bildVon(leer), punkteVon(K));

test('Nachführen: Handy etwas verschoben, anderes Licht, Dart im Board', () => {
  const K2 = kameraBauen([150, -250, 470]);
  const bild = boardBild(K2);
  for (let i = 0; i < bild.length; i++) bild[i] = Math.min(255, Math.round(bild[i] * 0.75 + 30));   // dunkler, flacher
  dartZeichnen(bild, K2, Geo.feldMitte({ s: 20, m: 3 }));
  const start = punkteVon(K);
  const vorher = abweichung(start, K2);
  const t0 = Date.now();
  const r = Ausrichten.verfeinern(bildVon(bild), start, VORLAGE);
  const nachher = abweichung(r.punkte, K2);
  console.log(`   Nachführen: ${vorher.toFixed(1)} px -> ${nachher.toFixed(2)} px daneben, Güte ${r.vorher.toFixed(2)} -> ${r.nachher.toFixed(2)}, ${Date.now() - t0} ms`);
  assert.ok(vorher > 15, 'Ausgangslage muss deutlich daneben sein (' + vorher + ')');
  assert.ok(nachher < 1.5, 'danach höchstens 1,5 px daneben (' + nachher + ')');
  assert.ok(r.nachher > 0.6);
});

test('Nachführen: Bild gedreht und verschoben (Handy in der Halterung gedreht)', () => {
  const K2 = kameraBauen([90, -300, 430]);
  const bild = boardBild(K2);
  // Startpunkte: 4° verdreht und 40 px verschoben, wie nach dem Umrechnen auf das andere Format
  const c = [W / 2, H / 2], a = 4 * Math.PI / 180;
  const start = punkteVon(K2).map(([x, y]) => [c[0] + Math.cos(a) * (x - c[0]) - Math.sin(a) * (y - c[1]) + 40, c[1] + Math.sin(a) * (x - c[0]) + Math.cos(a) * (y - c[1]) - 25]);
  const r = Ausrichten.verfeinern(bildVon(bild), start, VORLAGE);
  const nachher = abweichung(r.punkte, K2);
  console.log(`   Gedreht: ${abweichung(start, K2).toFixed(1)} px -> ${nachher.toFixed(2)} px daneben`);
  assert.ok(nachher < 1.5, 'danach höchstens 1,5 px daneben (' + nachher + ')');
});

test('Nachführen erkennt, wenn gar kein Board im Bild ist', () => {
  const bild = new Uint8Array(W * H);
  for (let i = 0; i < bild.length; i++) bild[i] = Math.round(zufall() * 255);
  const r = Ausrichten.verfeinern(bildVon(bild), punkteVon(K), VORLAGE);
  assert.ok(r.nachher < 0.3, 'Güte niedrig (' + r.nachher + ')');
});

test('Umrechnen Hoch- auf Querformat: Abstand zur Bildmitte bleibt', () => {
  const p = Ausrichten.umrechnen([[540, 960], [640, 900]], 1080, 1920, 1920, 1080);
  assert.strictEqual(JSON.stringify(p), JSON.stringify([[960, 540], [1060, 480]]));
  const q = Ausrichten.umrechnen([[540, 960]], 720, 1280, 1920, 1080);   // andere Auflösung
  assert.strictEqual(JSON.stringify(q), JSON.stringify([[960 + (540 - 360) * 1.5, 540 + (960 - 640) * 1.5]]));
});

// ---------- Board automatisch finden ----------
function findeTest(name, K, w, h, opt, soll) {
  test('Board finden: ' + name, () => {
    const bild = rgba(boardBildFarbe(K, w, h, opt));
    const t0 = Date.now();
    const r = DC.Finden.suchen(bild, w, h);
    assert.ok(r, 'nichts gefunden');
    // Soll-Kalibrierung im Format w×h (Bildmitte und Versatz berücksichtigt)
    const v = (opt && opt.versatz) || [0, 0];
    const dx = -(W - w) / 2 + v[0], dy = -(H - h) / 2 + v[1];
    const Ks = { Hb2i: Geo.homographie(Geo.KALIB.map(p => [p.x, p.y]), Geo.KALIB.map(p => { const [x, y] = Geo.anwenden(K.Hb2i, p.x, p.y); return [x + dx, y + dy]; })) };
    const abw = abweichung(r.punkte, Ks);
    console.log(`   Finden ${name}: ${abw.toFixed(2)} px daneben, Güte ${r.guete.toFixed(2)}, ${Date.now() - t0} ms`);
    assert.ok(abw < 1.5, 'Abweichung ' + abw.toFixed(2) + ' px');
    assert.ok(r.guete > 0.6, 'Güte ' + r.guete);
  });
}
findeTest('Kamera oben, quer', kameraBauen([90, -300, 430]), W, H);
findeTest('Kamera seitlich', kameraBauen([-260, -120, 420]), W, H);
findeTest('hochkant, Linse versetzt', kameraBauen([90, -300, 430]), 480, 640, { versatz: [22, -15] });
findeTest('dunkel, rote Fläche an der Wand', kameraBauen([60, -250, 520]), W, H, { licht: 0.55, stoerung: [10, 10, 90, 140] });
findeTest('Board klein im Bild', kameraBauen([70, -280, 900]), W, H);

test('Board finden: kein Board im Bild', () => {
  const bild = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < bild.length; i++) bild[i] = (i % 4 === 3) ? 255 : Math.round(zufall() * 255);
  const r = DC.Finden.suchen(bild, W, H);
  assert.ok(!r || r.guete < 0.4, 'darf nichts Brauchbares finden (' + (r && r.guete) + ')');
});

console.log((n - fehler) + ' von ' + n + ' Tests bestanden');
process.exit(fehler ? 1 : 0);
