// Klickt die App im Browser durch: node test/ui.test.js [bilder-ordner]
// Prüft Spieler anlegen, X01 komplett bis Game Shot, Rückgängig, Cricket, Training, Statistik und Einstellungen.
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const assert = require('assert');

const URL = 'file://' + path.join(__dirname, '../web/index.html');
const bilder = process.argv[2];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const fehler = [];
  global.__page = page;
  page.on('pageerror', e => fehler.push(e.message));
  page.on('console', m => { if (m.type() === 'error') fehler.push(m.text()); });
  // Gesprochenes mitschreiben statt abspielen
  await page.addInitScript(() => {
    window.__gesagt = [];
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: { speak: u => window.__gesagt.push(u.text), cancel() {}, getVoices: () => [], onvoiceschanged: null } });
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  });
  const foto = async n => { if (bilder) await page.screenshot({ path: path.join(bilder, n + '.png') }); };
  const klick = sel => page.click(sel);
  const dart = async (s, m) => {
    if (m === 2 || m === 3) await klick(`[data-a="mult"][data-v="${m}"]`);
    await klick(`.pad [data-a="dart"][data-v="${s}"]${s === 25 || s === 0 ? `[data-m="${s === 0 ? 0 : m || 1}"]` : ''}`);
  };
  const text = sel => page.textContent(sel);
  const gesagt = () => page.evaluate(() => window.__gesagt.slice(-1)[0]);

  await page.goto(URL);
  await foto('01-start');

  // Spieler anlegen über „Neues Spiel“
  await klick('[data-a="zu"][data-v="neu"]');
  for (const n of ['Anna', 'Ben']) { await page.fill('#neuerName', n); await klick('[data-a="spielerNeu"]'); }
  assert.strictEqual(await page.locator('.chip.an').count(), 2);
  await klick('[data-a="opt"][data-k="start"][data-v="301"]');
  await foto('02-neues-spiel');
  await klick('[data-a="starten"]');
  assert.ok((await gesagt()).includes('Game on'));

  // X01 301: Anna 180
  await dart(20, 3); await dart(20, 3); await dart(20, 3);
  assert.strictEqual(await gesagt(), 'Einhundertachtzig! Ben.');
  let reste = await page.$$eval('.sp .gross-zahl', els => els.map(e => e.textContent));
  assert.deepStrictEqual(reste, ['121', '301']);
  // Ben: 26
  await dart(20); await dart(1); await dart(5);
  assert.ok((await gesagt()).startsWith('26. Anna, du brauchst 121.'));
  await foto('03-x01');
  // Anna: T20 (Rest 61), dann Rückgängig, dann T20 T7 D20
  await dart(20, 3);
  assert.strictEqual(await page.$$eval('.aufnahme .slot', e => e[0].textContent), 'T20');
  await klick('.pad [data-a="rueck"]');
  assert.strictEqual(await page.$$eval('.aufnahme .slot', e => e[0].textContent), '·');
  // Ben ist wieder? Nein: Rückgängig nimmt nur Annas Dart zurück, Anna ist weiter dran
  assert.ok((await page.getAttribute('.sp:nth-child(1)', 'class')).includes('dran'));
  await dart(20, 3); await dart(7, 3); await dart(20, 2);
  await page.waitForSelector('.sieger');
  assert.ok((await text('.sieger h2')).includes('Anna gewinnt'));
  assert.ok((await gesagt()).includes('Game Shot'));
  await foto('04-ende');
  // Letzten Wurf zurück und wieder rein
  await klick('[data-a="rueck"]');
  await page.waitForSelector('.pad');
  assert.strictEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('dartcoach.v1.spiele')).length), 0);
  await dart(20, 2);
  await page.waitForSelector('.sieger');
  assert.strictEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('dartcoach.v1.spiele')).length), 1);

  // Revanche: Ben fängt an
  await klick('[data-a="revanche"]');
  assert.ok((await page.getAttribute('.sp:nth-child(1)', 'class')).includes('dran'));
  assert.strictEqual(await text('.sp:nth-child(1) .name span'), 'Ben');
  // Bust testen: Ben 301 -> T20 T20 T20 (121), Anna 3 Miss, Ben T20 T20 = Bust
  await dart(20, 3); await dart(20, 3); await dart(20, 3);
  await klick('.pad [data-a="weiter"]');
  await dart(20, 3); await dart(20, 3);
  assert.ok((await gesagt()).startsWith('Überworfen!'));
  // Spiel abbrechen über Menü
  await klick('[data-a="menue"]');
  await page.click('#modal [data-i="2"]');
  await page.click('#modal [data-i="1"]');
  await page.waitForSelector('.logo');

  // Cricket
  await klick('[data-a="zu"][data-v="neu"]');
  await klick('[data-a="modus"][data-v="cricket"]');
  await klick('[data-a="starten"]');
  await klick('.pad [data-v="20"][data-m="3"]');
  await klick('.pad [data-v="20"][data-m="3"]');
  await klick('.pad [data-v="19"][data-m="1"]');
  assert.strictEqual(await gesagt(), '7 Marks. Ben.');
  await foto('05-cricket');
  await klick('[data-a="menue"]'); await page.click('#modal [data-i="2"]'); await page.click('#modal [data-i="1"]');

  // Around the Clock allein
  await klick('[data-a="zu"][data-v="neu"]');
  await klick('[data-a="modus"][data-v="atc"]');
  await klick('[data-a="waehle"]:has-text("Ben")');
  await klick('[data-a="starten"]');
  await klick('.pad [data-v="1"][data-m="1"]');
  await klick('.pad [data-v="2"][data-m="1"]');
  await klick('.pad [data-a="dart"][data-v="0"]');
  assert.strictEqual(await gesagt(), '2 Treffer. Ziel 3.');
  await foto('06-atc');
  await klick('[data-a="menue"]'); await page.click('#modal [data-i="2"]'); await page.click('#modal [data-i="1"]');

  // Bob's 27
  await klick('[data-a="zu"][data-v="neu"]');
  await klick('[data-a="modus"][data-v="bobs27"]');
  await klick('[data-a="starten"]');
  await klick('.pad [data-v="1"][data-m="2"]');
  await klick('.pad [data-a="dart"][data-v="0"]');
  await klick('.pad [data-a="dart"][data-v="0"]');
  assert.strictEqual(await gesagt(), 'Ein Treffer, plus 2. Stand 29. Doppel 2.');
  await foto('07-bobs27');
  // volles Pad umschalten
  await klick('.pad [data-a="pad"]');
  assert.strictEqual(await page.locator('.pad .reihe [data-a="dart"]:not([data-m])').count(), 20);
  await klick('[data-a="zurueck"]');

  // Statistik
  await klick('[data-a="zu"][data-v="statistik"]');
  await page.waitForSelector('.board');
  assert.ok((await text('.inhalt')).includes('3-Dart-Schnitt'));
  await foto('08-statistik');
  await page.screenshot({ path: bilder ? path.join(bilder, '08b-statistik-ganz.png') : '/dev/null', fullPage: true });
  await klick('[data-a="zurueck"]');

  // Einstellungen + Sicherung
  await klick('[data-a="zu"][data-v="einstellungen"]');
  await klick('[data-a="export"]');
  const sicherung = await page.inputValue('#modal textarea');
  assert.ok(JSON.parse(sicherung).spieler.length === 2);
  await page.click('#modal [data-i="2"]');
  await foto('09-einstellungen');

  // Querformat
  await page.setViewportSize({ width: 900, height: 420 });
  await klick('[data-a="zurueck"]');
  await klick('[data-a="zu"][data-v="neu"]');
  await klick('[data-a="modus"][data-v="x01"]');
  await klick('[data-a="waehle"]:has-text("Ben")');
  await klick('[data-a="starten"]');
  await page.click('#modal [data-i="1"]');   // laufendes Bob's-27-Spiel verwerfen
  await page.waitForSelector('.pad');
  await foto('10-quer');

  // Fortsetzen nach Neuladen
  await dart(19, 3);
  await page.reload();
  await page.waitForSelector('[data-a="fortsetzen"]');
  await klick('[data-a="fortsetzen"]');
  assert.strictEqual(await page.$$eval('.aufnahme .slot', e => e[0].textContent), 'T19');

  assert.deepStrictEqual(fehler, []);
  await browser.close();
  console.log('UI-Test bestanden');
})().catch(async e => { console.error('UI-Test fehlgeschlagen:', e.message); if (bilder && global.__page) await global.__page.screenshot({ path: path.join(bilder, 'fehler.png') }); process.exit(1); });
