// Kamera-Test der App mit einer künstlichen Kamera: node test/kamera.test.js [bilder-ordner]
// Erzeugt ein Video (leeres Board, Dart 1, Dart 2, Darts gezogen) und spielt es Chromium als Kamera vor.
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');
const { DC, W, H, kameraBauen, boardBild, dartZeichnen, kopie } = require('./kunstbild');
const { Geo, Dart } = DC;

const bilder = process.argv[2];
const K = kameraBauen([90, -300, 430]);
const leer = boardBild(K);
const eins = kopie(leer); dartZeichnen(eins, K, Geo.feldMitte({ s: 20, m: 3 }));
const zwei = kopie(eins); dartZeichnen(zwei, K, Geo.feldMitte({ s: 5, m: 1 }));
const hand = kopie(zwei); for (let y = 120; y < 420; y++) for (let x = 180; x < 460; x++) hand[y * W + x] = 190;

// Video im Format YUV4MPEG2, 10 Bilder pro Sekunde
const folge = [[leer, 25], [eins, 25], [zwei, 25], [hand, 6], [leer, 25]];
const datei = path.join(os.tmpdir(), 'dart-coach-test.y4m');
const uv = Buffer.alloc((W / 2) * (H / 2) * 2, 128);
const teile = [Buffer.from(`YUV4MPEG2 W${W} H${H} F10:1 Ip A1:1 C420jpeg\n`)];
for (const [bild, anzahl] of folge) for (let k = 0; k < anzahl; k++) teile.push(Buffer.from('FRAME\n'), Buffer.from(bild), uv);
fs.writeFileSync(datei, Buffer.concat(teile));

(async () => {
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-video-capture=' + datei] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const fehler = [];
  page.on('pageerror', e => fehler.push(e.message));
  page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  // Kalibrierung vorgeben (als hätte man die vier Doppel genau angetippt)
  const punkte = Geo.KALIB.map(p => Geo.anwenden(K.Hb2i, p.x, p.y));
  await page.addInitScript(p => localStorage.setItem('dartcoach.v1.kamera', JSON.stringify({ kalib: { vw: 640, vh: 480, punkte: p }, ansage: false })), punkte);
  await page.goto('file://' + path.join(__dirname, '../web/index.html'));
  await page.click('[data-a="zu"][data-v="kamera"]');
  await page.click('[data-a="kamStart"]');
  await page.waitForFunction(() => window.__kamera.modus === 'test');

  // Die Folge läuft in Schleife; wir warten auf zwei erkannte Darts
  await page.waitForFunction(() => window.__kamera.imBoard.length >= 2, null, { timeout: 30000 });
  const erkannt = await page.evaluate(() => window.__kamera.imBoard.map(d => d.dart));
  const namen = erkannt.map(Dart.kurz);
  console.log('   erkannt: ' + namen.join(', '));
  assert.deepStrictEqual(namen.slice(0, 2), ['T20', '5']);
  if (bilder) await page.screenshot({ path: path.join(bilder, 'kamera-test.png') });
  await page.click('[data-a="kamRichtig"]');
  assert.ok((await page.textContent('.kam-quote')).startsWith('1 von 1 richtig'));
  // Darts werden gezogen (Hand, dann leeres Board) -> Runde zurückgesetzt
  await page.waitForFunction(() => window.__kamera.imBoard.length === 0, null, { timeout: 30000 });

  // Ausgewertet wird nur der Board-Bereich, nicht das ganze Bild
  const arb = await page.evaluate(() => window.__kamera.arb);
  assert.ok(arb.w < 640 && arb.h < 480, 'Auswertung auf das Board begrenzt');

  // Digitaler Zoom: 2×, Bull in die Mitte holen; die Kalibrierung bleibt gültig
  await page.click('[data-a="kamEinstellen"]');
  await page.$eval('[data-ke="zoom"]', el => { el.value = 2; el.dispatchEvent(new Event('input', { bubbles: true })); });
  assert.strictEqual(await page.evaluate(() => window.__kamera.anz.w), 320);
  const bull = Geo.anwenden(K.Hb2i, 0, 0);
  const box = await page.locator('#kamCanvas').boundingBox();
  const anz = await page.evaluate(() => window.__kamera.anz);
  await page.mouse.click(box.x + (bull[0] - anz.x) / anz.w * box.width, box.y + (bull[1] - anz.y) / anz.h * box.height);
  const anz2 = await page.evaluate(() => window.__kamera.anz);
  assert.ok(Math.abs(anz2.x + anz2.w / 2 - bull[0]) < 3 && Math.abs(anz2.y + anz2.h / 2 - bull[1]) < 3, 'Bull in der Mitte');
  if (bilder) await page.screenshot({ path: path.join(bilder, 'kamera-zoom.png') });

  // Zwei-Finger-Zoom: Finger auseinander -> stärker gezoomt
  const zeiger = (typ, id, x, y) => page.$eval('#kamCanvas', (el, a) => el.dispatchEvent(new PointerEvent(a.typ, { pointerId: a.id, clientX: a.x, clientY: a.y, bubbles: true, isPrimary: a.id === 1 })), { typ, id, x, y });
  const mx = box.x + box.width / 2, my = box.y + box.height / 2;
  await zeiger('pointerdown', 1, mx - 40, my); await zeiger('pointerdown', 2, mx + 40, my);
  await zeiger('pointermove', 2, mx + 120, my);
  await zeiger('pointerup', 1, mx - 40, my); await zeiger('pointerup', 2, mx + 120, my);
  const zoomNachher = await page.evaluate(() => window.__kamera.anz.w);
  assert.ok(zoomNachher < 320 * 0.6, 'Zwei-Finger-Zoom vergrößert (Breite ' + zoomNachher + ')');
  // Ein Finger: Bild verschieben
  const vorher = await page.evaluate(() => window.__kamera.anz.x);
  await zeiger('pointerdown', 3, mx, my); await zeiger('pointermove', 3, mx + 60, my); await zeiger('pointerup', 3, mx + 60, my);
  assert.ok(await page.evaluate(() => window.__kamera.anz.x) < vorher, 'Bild verschoben');
  // zurück auf 2× (Regler) für den Rest des Tests
  await page.$eval('[data-ke="zoom"]', el => { el.value = 2; el.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.click('[data-a="kamZumKalib"]');
  assert.strictEqual(await page.evaluate(() => window.__kamera.punkte.length), 4);
  await page.click('[data-a="kamTesten"]');
  await page.waitForFunction(() => window.__kamera.imBoard.length >= 1, null, { timeout: 30000 });
  if (bilder) await page.screenshot({ path: path.join(bilder, 'kamera-test-zoom.png') });

  // Kalibrierung ansehen
  await page.click('[data-a="kamKalib"]');
  if (bilder) await page.screenshot({ path: path.join(bilder, 'kamera-kalibrierung.png') });
  await page.click('[data-a="zurueck"]');
  await page.waitForSelector('.logo');
  assert.strictEqual(await page.evaluate(() => window.__kamera.stream), null, 'Kamera muss aus sein');

  // Gerät meldet Kamera-Zoom, setzt ihn aber nicht -> automatisch digitaler Zoom
  const seite2 = await browser.newPage({ viewport: { width: 390, height: 844 } });
  seite2.on('pageerror', e => fehler.push(e.message));
  await seite2.addInitScript(() => {
    localStorage.removeItem('dartcoach.v1.kamera');
    MediaStreamTrack.prototype.getCapabilities = () => ({ zoom: { min: 1, max: 8, step: 0.1 } });
    MediaStreamTrack.prototype.applyConstraints = async () => {};
  });
  await seite2.goto('file://' + path.join(__dirname, '../web/index.html'));
  await seite2.click('[data-a="zu"][data-v="kamera"]');
  await seite2.click('[data-a="kamStart"]');
  await seite2.waitForFunction(() => window.__kamera.modus === 'einstellen');
  assert.strictEqual(await seite2.evaluate(() => window.__kamera.hwZoom), null, 'nicht funktionierender Kamera-Zoom wird nicht benutzt');
  assert.ok((await seite2.textContent('#kamPanel')).includes('digital'));
  await seite2.$eval('[data-ke="zoom"]', el => { el.value = 3; el.dispatchEvent(new Event('input', { bubbles: true })); });
  assert.ok(Math.abs(await seite2.evaluate(() => window.__kamera.anz.w) - 640 / 3) < 1);

  assert.deepStrictEqual(fehler, []);
  await browser.close();
  console.log('Kamera-Test bestanden');
})().catch(e => { console.error('Kamera-Test fehlgeschlagen:', e.message); process.exit(1); });
