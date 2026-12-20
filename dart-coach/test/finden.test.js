// Automatische Board-Suche in der App mit einer künstlichen Farbkamera: node test/finden.test.js [bilder-ordner]
// Keine gespeicherte Kalibrierung: die App muss das Board selbst finden, quer und hochkant, auch im Spiel.
'use strict';
const { chromium } = require('playwright');
const fs = require('fs');
const os = require('os');
const path = require('path');
const assert = require('assert');
const { DC, W, H, kameraBauen, boardBildFarbe, yuv } = require('./kunstbild');
const { Geo } = DC;

const bilder = process.argv[2];
const K = kameraBauen([70, -280, 470]);

function video(name, w, h, opt) {
  const bild = yuv(boardBildFarbe(K, w, h, opt), w, h);
  const datei = path.join(os.tmpdir(), name);
  const teile = [Buffer.from(`YUV4MPEG2 W${w} H${h} F10:1 Ip A1:1 C420jpeg\n`)];
  for (let k = 0; k < 10; k++) teile.push(Buffer.from('FRAME\n'), bild);
  fs.writeFileSync(datei, Buffer.concat(teile));
  return datei;
}
// Soll-Kalibrierpunkte im Format w×h
function soll(w, h, versatz) {
  const dx = -(W - w) / 2 + versatz[0], dy = -(H - h) / 2 + versatz[1];
  return Geo.KALIB.map(p => { const [x, y] = Geo.anwenden(K.Hb2i, p.x, p.y); return [x + dx, y + dy]; });
}
const abstand = (a, b) => Math.max(...a.map((p, i) => Math.hypot(p[0] - b[i][0], p[1] - b[i][1])));

async function seite(datei, viewport) {
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--use-file-for-fake-video-capture=' + datei] });
  const page = await browser.newPage({ viewport });
  const fehler = [];
  page.on('pageerror', e => fehler.push(e.message));
  page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  await page.goto('file://' + path.join(__dirname, '../web/index.html'));
  return { browser, page, fehler };
}

(async () => {
  // 1. Kamera-Test, quer: ohne Antippen gefunden
  for (const [name, w, h, versatz, vp] of [['quer', 640, 480, [0, 0], { width: 844, height: 390 }], ['hochkant', 480, 640, [18, -12], { width: 390, height: 844 }]]) {
    const { browser, page, fehler } = await seite(video('dart-coach-farbe-' + name + '.y4m', w, h, { versatz }), vp);
    await page.click('[data-a="zu"][data-v="kamera"]');
    await page.click('[data-a="kamStart"]');
    await page.waitForFunction(() => window.__kamera.modus === 'test', null, { timeout: 20000 });
    const k = await page.evaluate(() => ({ punkte: window.__kamera.punkte, vw: window.__kamera.vw, vh: window.__kamera.vh, guete: window.__kamera.guete }));
    assert.deepStrictEqual([k.vw, k.vh], [w, h]);
    const abw = abstand(k.punkte, soll(w, h, versatz));
    console.log(`   ${name}: Board gefunden, ${abw.toFixed(2)} px daneben, Güte ${k.guete.toFixed(2)}`);
    assert.ok(abw < 2, 'Kalibrierung ' + abw.toFixed(2) + ' px daneben');
    assert.ok((await page.textContent('#kamStatus')).includes('gefunden'));
    if (bilder) await page.screenshot({ path: path.join(bilder, 'finden-' + name + '.png') });
    assert.deepStrictEqual(fehler, []);
    await browser.close();
  }

  // 2. Im Spiel: Kamera einschalten ohne jede Einrichtung
  const { browser, page, fehler } = await seite(video('dart-coach-farbe-spiel.y4m', 640, 480, {}), { width: 844, height: 390 });
  await page.click('[data-a="zu"][data-v="neu"]');
  await page.fill('#neuerName', 'Anna'); await page.click('[data-a="spielerNeu"]');
  await page.click('[data-a="starten"]');
  await page.click('[data-a="kamSpiel"]');
  await page.waitForFunction(() => window.__kamera.modus === 'spiel', null, { timeout: 20000 });
  const abw = abstand(await page.evaluate(() => window.__kamera.punkte), soll(640, 480, [0, 0]));
  console.log(`   im Spiel: Board gefunden, ${abw.toFixed(2)} px daneben`);
  assert.ok(abw < 2);
  if (bilder) await page.screenshot({ path: path.join(bilder, 'finden-spiel.png') });
  assert.deepStrictEqual(fehler, []);
  await browser.close();
  console.log('Such-Test bestanden');
})().catch(e => { console.error('Such-Test fehlgeschlagen:', e.message); process.exit(1); });
