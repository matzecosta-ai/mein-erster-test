// Klickt die ganze App im Browser durch und meldet JavaScript-Fehler: node test/ui.test.js [screenshot-ordner]
'use strict';
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../web'), shots = process.argv[2];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, r));
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  // LanguageTool wird simuliert, damit der Test ohne Netz und immer gleich läuft
  let ltCalls = 0;
  await page.route('https://api.languagetool.org/**', route => { ltCalls++; const txt = new URLSearchParams(route.request().postData() || '').get('text') || ''; const at = Math.max(0, txt.lastIndexOf(' ') + 1); route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify({ matches: [{ offset: at, length: txt.length - at, message: 'Test-Meldung', replacements: [{ value: 'politique' }], rule: { id: 'TEST_RULE', category: { id: 'GRAMMAR' }, issueType: 'grammar' } }] }) }); });
  const shot = async n => { if (shots) await page.screenshot({ path: path.join(shots, n + '.png'), fullPage: false }); };
  const click = s => page.click(s);
  const visible = async v => page.waitForSelector(`#v-${v}:not([hidden])`);
  const back = () => page.evaluate(() => window.appBack());

  await page.goto(url); await visible('home'); await shot('01-home');

  // Quiz komplett durchspielen (immer die erste Antwort)
  async function playQuiz() {
    await visible('quiz');
    for (let k = 0; k < 30; k++) {
      await click('#q-card .choice');
      const next = await page.$('#q-next:not([hidden])'); if (!next) break;
      const label = await next.textContent(); await next.click();
      if (label.includes('Ergebnis')) break;
    }
    await visible('result');
  }
  // Sprech-Training: getippte Antwort auswerten
  async function playSpeak(n) {
    await visible('speak');
    for (let k = 0; k < n; k++) {
      await page.fill('#sp-txt', "D'abord, je pense que c'est important parce que les jeunes veulent agir. Par exemple, ils s'engagent dans des associations. Cependant, il faut aussi voter.");
      await click('#sp-eval'); await click('#sp-next');
    }
    await visible('result');
  }

  // Alle Kurshalbjahre und alle Materialien
  const nThemes = await page.$$eval('#themes .ch-card', l => l.length);
  for (let t = 0; t < nThemes; t++) {
    await page.click(`#themes .ch-card >> nth=${t}`); await visible('theme'); if (t === 0) await shot('02-theme');
    const nRows = await page.$$eval('#th-body .row-btn', l => l.length);
    for (let r = 0; r < nRows; r++) {
      await page.click(`#th-body .row-btn >> nth=${r}`); await visible('mat');
      if (t === 0 && r === 0) await shot('03-text');
      if (await page.$('#tts-hear')) { await click('#tts-hear'); await click('#tts-stop'); }
      const quizBtn = await page.$('#mat-actions .big-btn:has-text("Verständnis")');
      if (quizBtn) { await quizBtn.click(); await playQuiz(); await back(); await visible('mat'); }
      await click('#mat-actions .big-btn.red'); await visible('speak');
      await page.fill('#vt-txt', "Il s'agit d'un document. D'abord… ensuite… enfin, à mon avis…"); await click('#vt-done');
      await page.click('[data-erw] >> nth=0'); await click('#vt-save'); await visible('mat');
      await click('#mat-actions .big-btn.green');
      const nq = await page.evaluate(() => document.querySelector('#s-meta').textContent.split('/')[1]);
      await playSpeak(+nq); await back(); await visible('mat');
      await back(); await visible('theme');
    }
    await click('#th-duel'); await playQuiz(); await back(); await visible('theme');
    await click('#th-speak'); await playSpeak(5); await back();
    await click('#th-vquiz'); await playQuiz(); await back();
    await click('#th-vlist'); await visible('page'); await back(); await visible('theme');
    await back(); await visible('home');
  }

  // Modi der Startseite
  await click('#btn-duel'); await visible('quiz'); await shot('04-duel'); await click('#q-card .choice'); await shot('05-duel-answer'); await back();
  await click('#btn-duel'); await playQuiz(); await back();
  await click('#btn-speak'); await visible('speak');
  await page.fill('#sp-txt', "D'abord, je pense que oui, parce que c'est important. Par exemple, dans mon lycée… Cependant, il faut nuancer."); await click('#sp-eval'); await page.waitForSelector('#sp-gram .gok, #sp-gram .glist'); await shot('06-speak-eval'); await click('#sp-next');
  await back(); await visible('home');
  await click('#btn-daily'); await playQuiz(); await back();
  await click('#btn-blitz'); await visible('quiz'); await click('#q-card .choice');
  await page.evaluate(() => { /* Blitzrunde vorspulen */ });
  await page.waitForTimeout(400); await back(); await visible('home');
  await click('#btn-phrasen'); await visible('page'); await click('#ph-quiz'); await playQuiz(); await back(); await back();
  await click('#btn-fehler'); await playQuiz(); await back();
  await click('#btn-methode'); await visible('page'); await back();
  await click('#btn-info'); await visible('page'); await shot('07-info'); await back();
  // Satz-Check: eigene Regel + (simulierte) LanguageTool-Meldung
  await click('#btn-check'); await visible('page');
  await page.fill('#ck-txt', "Si j'aurais le temps, je m'intéresse pour la politique.");
  await click('#ck-go'); await page.waitForSelector('#ck-g .glist');
  const ck = await page.textContent('#ck-g');
  if (!/imparfait/i.test(ck) || !/intéresser à|s'intéresser/i.test(ck) || !ck.includes('Test-Meldung')) errors.push('Satz-Check zeigt nicht die erwarteten Meldungen: ' + ck.slice(0, 300));
  await shot('07b-check'); await back();

  // Prüfungs-Simulation komplett
  await click('#btn-sim'); await visible('sim'); await shot('08-sim-setup');
  await click('[data-sec="q2"]'); await click('[data-prep="5"]'); await click('#sim-go');
  await page.waitForSelector('#sim-notes'); await page.fill('#sim-notes', 'Intro\n1) résumé\n2) avis'); await shot('09-sim-prep');
  await click('#sim-next'); await page.waitForSelector('#sv-txt'); await page.fill('#sv-txt', "Il s'agit d'un article… D'abord… ensuite…"); await shot('10-sim-vortrag');
  await click('#sim-next');
  for (let part = 1; part <= 2; part++) {
    for (let k = 0; k < 6; k++) {
      const ta = await page.$('#sg-txt'); if (!ta) break;
      if (part === 1 && k === 0) await shot('11-sim-gespraech');
      await page.fill('#sg-txt', "Je pense que c'est une bonne question. D'abord, par exemple… Cependant…");
      await click('#sim-next');
      if (await page.$('#sv-txt')) { await page.fill('#sv-txt', 'Deuxième partie…'); await click('#sim-next'); break; }
    }
  }
  await page.waitForSelector('#sim-grade'); await page.fill('input[data-rate="s1"]', '11');
  await page.$eval('input[data-rate="s1"]', e => { e.value = 11; e.dispatchEvent(new Event('input')); });
  await shot('12-sim-eval'); await click('#sim-save'); await visible('result'); await shot('13-sim-result');
  await page.click('[data-home]'); await visible('home');

  await click('#btn-badges'); await visible('badges'); await shot('14-badges');
  await click('#btn-reset'); await click('#btn-reset'); await visible('home');

  const st = await page.evaluate(() => window.__app.S());
  console.log(`XP nach Reset: ${st.xp} (erwartet 0)`);
  if (!ltCalls) errors.push('LanguageTool wurde nie aufgerufen');
  await browser.close(); server.close();
  if (errors.length) { console.log('❌ JavaScript-Fehler:\n' + errors.join('\n')); process.exit(1); }
  console.log('✅ UI-Durchlauf ohne Fehler');
})().catch(e => { console.error('❌', e); process.exit(1); });
