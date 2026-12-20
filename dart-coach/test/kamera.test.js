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
  await seite2.waitForFunction(() => window.__kamera.modus === 'suchen');
  await seite2.click('[data-a="kamEinstellen"]');
  assert.strictEqual(await seite2.evaluate(() => window.__kamera.hwZoom), null, 'nicht funktionierender Kamera-Zoom wird nicht benutzt');
  assert.ok((await seite2.textContent('#kamPanel')).includes('digital'));
  await seite2.$eval('[data-ke="zoom"]', el => { el.value = 3; el.dispatchEvent(new Event('input', { bubbles: true })); });
  assert.ok(Math.abs(await seite2.evaluate(() => window.__kamera.anz.w) - 640 / 3) < 1);

  // Kamera im Spiel, Handy quer: links das Kamerabild, rechts das Scoreboard
  const seite3 = await browser.newPage({ viewport: { width: 844, height: 390 } });
  seite3.on('pageerror', e => fehler.push(e.message));
  seite3.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  await seite3.addInitScript(p => {
    if (!localStorage.getItem('dartcoach.v1.kamera')) localStorage.setItem('dartcoach.v1.kamera', JSON.stringify({ kalib: { vw: 640, vh: 480, punkte: p }, ansage: false }));
  }, punkte);
  await seite3.goto('file://' + path.join(__dirname, '../web/index.html'));
  await seite3.click('[data-a="zu"][data-v="neu"]');
  for (const n of ['Anna', 'Ben']) { await seite3.fill('#neuerName', n); await seite3.click('[data-a="spielerNeu"]'); }
  await seite3.click('[data-a="starten"]');
  // Ohne Kamera: gezeichnete Scheibe links, Anna groß rechts
  await seite3.click('[data-a="dart"][data-v="20"]');
  assert.ok(await seite3.isVisible('.brett svg.board'), 'Scheibe links');
  assert.ok(await seite3.isVisible('.tafel.quer .jetzt'), 'Scoreboard rechts');
  assert.strictEqual(await seite3.textContent('.tafel.quer .jetzt .name span'), 'Anna');
  assert.strictEqual(await seite3.locator('.brett .marke').count(), 1, 'Dart auf der Scheibe markiert');
  const bb = await seite3.locator('.brett').boundingBox(), tb = await seite3.locator('.tafel.quer').boundingBox();
  assert.ok(bb.x + bb.width <= tb.x + 1, 'Scheibe links vom Scoreboard');
  if (bilder) await seite3.screenshot({ path: path.join(bilder, 'spiel-quer.png') });
  await seite3.click('[data-a="rueck"]');
  // Kamera einschalten
  await seite3.click('[data-a="kamSpiel"]');
  await seite3.waitForFunction(() => window.__kamera.modus === 'spiel');
  await seite3.waitForFunction(() => window.DCApp.S.laufend.darts.length >= 2, null, { timeout: 30000 });
  let darts = await seite3.evaluate(() => window.DCApp.S.laufend.darts);
  assert.deepStrictEqual(darts.slice(0, 2).map(d => Dart.kurz(d) + ':' + d.q), ['T20:kamera', '5:kamera']);
  assert.ok(darts[0].x !== undefined, 'Position wird gespeichert');
  if (bilder) await seite3.screenshot({ path: path.join(bilder, 'spiel-quer-kamera.png') });
  // Zweiten Dart korrigieren: war eine 20
  await seite3.click('.kam-chips button[data-v="1"]');
  if (bilder) await seite3.screenshot({ path: path.join(bilder, 'spiel-korrektur.png') });
  await seite3.click('#kamKorr [data-a="kamKorr"][data-v="20"]');
  darts = await seite3.evaluate(() => window.DCApp.S.laufend.darts);
  assert.deepStrictEqual(darts.slice(0, 2).map(Dart.kurz), ['T20', '20']);
  assert.strictEqual(darts[1].q, 'korrektur');
  // Darts werden gezogen: dritter Dart zählt als daneben, Ben ist dran
  await seite3.waitForFunction(() => window.DCApp.S.laufend.darts.length >= 3, null, { timeout: 30000 });
  darts = await seite3.evaluate(() => window.DCApp.S.laufend.darts);
  assert.ok(darts[2].s === 0 && darts.length === 3, 'dritter Dart daneben');
  assert.strictEqual(await seite3.textContent('.tafel.quer .jetzt .name span'), 'Ben');
  assert.ok((await seite3.textContent('.tafel.quer .folgt')).includes('421'), 'Anna hat 501 - 80 = 421');
  const ez = await seite3.evaluate(() => window.__kameraEinst.spielZaehler);
  assert.deepStrictEqual(ez, { erkannt: 2, korrigiert: 1 });
  // Hochformat: Kamerabild oben als Streifen
  await seite3.setViewportSize({ width: 390, height: 844 });
  assert.ok(await seite3.isVisible('#kamCanvas'));
  if (bilder) await seite3.screenshot({ path: path.join(bilder, 'spiel-hoch-kamera.png') });
  // Kamera wieder aus
  await seite3.click('[data-a="kamSpiel"]');
  assert.strictEqual(await seite3.evaluate(() => window.__kamera.stream), null);

  await browser.close();

  // Kalibriert im Querformat, jetzt hochkant: Kalibrierung wird umgerechnet und am Bild nachgeführt
  const hochW = 480, hochH = 640;
  const versatz = [22, -15];
  const hoch = boardBild(K, hochW, hochH, versatz);
  const datei2 = path.join(os.tmpdir(), 'dart-coach-hoch.y4m');
  const uv2 = Buffer.alloc((hochW / 2) * (hochH / 2) * 2, 128);
  const teile2 = [Buffer.from(`YUV4MPEG2 W${hochW} H${hochH} F10:1 Ip A1:1 C420jpeg\n`)];
  for (let k = 0; k < 20; k++) teile2.push(Buffer.from('FRAME\n'), Buffer.from(hoch), uv2);
  fs.writeFileSync(datei2, Buffer.concat(teile2));
  const browser2 = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-video-capture=' + datei2] });
  const seite4 = await browser2.newPage({ viewport: { width: 390, height: 844 } });
  seite4.on('pageerror', e => fehler.push(e.message));
  // Vorlage des leeren Boards, wie sie die App beim Kalibrieren im Querformat aufnimmt
  const { Ausrichten } = DC;
  const vorlage = Buffer.from(Ausrichten.vorlage({ g: leer, w: W, h: H, x0: 0, y0: 0, s: 1 }, punkte)).toString('base64');
  await seite4.addInitScript(a => localStorage.setItem('dartcoach.v1.kamera', JSON.stringify({ kalibs: { quer: { vw: 640, vh: 480, punkte: a.punkte, quelle: 'hand' } }, vorlage: a.vorlage, ansage: false })), { punkte, vorlage });
  await seite4.goto('file://' + path.join(__dirname, '../web/index.html'));
  await seite4.click('[data-a="zu"][data-v="kamera"]');
  await seite4.click('[data-a="kamStart"]');
  await seite4.waitForFunction(() => window.__kamera.modus === 'test', null, { timeout: 15000 });
  const k4 = await seite4.evaluate(() => ({ vw: window.__kamera.vw, vh: window.__kamera.vh, punkte: window.__kamera.punkte, quelle: window.__kamera.quelle, kalibs: Object.keys(window.__kameraEinst.kalibs) }));
  assert.deepStrictEqual([k4.vw, k4.vh], [hochW, hochH], 'Hochformat-Bild');
  assert.strictEqual(k4.quelle, 'auto');
  assert.deepStrictEqual(k4.kalibs.sort(), ['hoch', 'quer']);
  // Soll: dieselben Board-Punkte, um den Unterschied der Bildmitten und den Versatz verschoben
  const soll = punkte.map(([x, y]) => [x - (W - hochW) / 2 + versatz[0], y - (H - hochH) / 2 + versatz[1]]);
  const abw = Math.max(...k4.punkte.map((p, i) => Math.hypot(p[0] - soll[i][0], p[1] - soll[i][1])));
  console.log('   Hochformat: Kalibrierung ' + abw.toFixed(2) + ' px daneben, ' + await seite4.textContent('#kamStatus'));
  assert.ok(abw < 1.5, 'Kalibrierung im Hochformat passt (' + abw + ' px)');
  if (bilder) await seite4.screenshot({ path: path.join(bilder, 'kamera-hochformat.png') });
  await browser2.close();

  assert.deepStrictEqual(fehler, []);
  console.log('Kamera-Test bestanden');
})().catch(e => { console.error('Kamera-Test fehlgeschlagen:', e.message); process.exit(1); });
