// Tests der Kamera-Logik mit künstlich erzeugten Bildern: node test/vision.test.js
// Ein schräg fotografiertes Board wird gezeichnet, dann Darts hineingesetzt. Geprüft wird, ob die
// Erkennung Spitze und Feld findet. Echte Fotos (Licht, Schatten, Glanz) sind schwieriger –
// das misst der Kamera-Test in der App.
'use strict';
const assert = require('assert');

const { DC, W, H, F, zufall, kameraBauen, boardBild, dartZeichnen, kopie, roiFuer } = require('./kunstbild');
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

console.log((n - fehler) + ' von ' + n + ' Tests bestanden');
process.exit(fehler ? 1 : 0);
