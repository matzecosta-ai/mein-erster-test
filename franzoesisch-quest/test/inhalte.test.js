// Prüft alle Inhalte der App: node test/inhalte.test.js
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx);
for (const f of ['themen', 'texte', 'zitate', 'dialoge']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../web/inhalte', f + '.js'), 'utf8').replace(/^window\.I = window\.I \|\| \{\};/m, 'var I = window.I = window.I || {};'), ctx);
const I = ctx.window.I;

let fails = 0, checks = 0;
const ok = (cond, msg) => { checks++; if (!cond) { fails++; console.log('✗ ' + msg); } };
const norm = s => String(s).toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim();
const words = s => (String(s).trim().match(/[A-Za-zÀ-ÿœ0-9'’-]+/g) || []).length;
const themes = I.THEMEN.map(t => t.id);

ok(themes.join() === 'q1,q2,q3,q4', 'vier Kurshalbjahre q1–q4');
for (const id of [...themes, 'methode']) {
  const v = I.VOKABELN[id]; ok(Array.isArray(v) && v.length >= 20, `Vokabeln ${id} vorhanden (≥20)`);
  const seen = new Set(); for (const p of v) { ok(p.length === 2 && p[0] && p[1], `Vokabel ${id}: ${p}`); ok(!seen.has(p[0]), `Vokabel doppelt: ${p[0]}`); seen.add(p[0]); }
}

const ids = new Set();
function checkGespraech(m) {
  ok(m.gespraech.length >= 2, `${m.id}: mindestens 2 Gesprächsfragen`);
  for (const g of m.gespraech) {
    ok(g.q && g.de && g.modele, `${m.id}: Frage vollständig`);
    ok(g.idees.length >= 3, `${m.id}: ≥3 Kernideen bei „${g.q}“`);
    // Die Musterantwort muss mindestens 2 Kernideen treffen (sonst sind die Schlüsselwörter schlecht gewählt)
    const t = norm(g.modele), hits = g.idees.filter(id => id.kw.some(k => t.includes(norm(k)))).length;
    ok(hits === g.idees.length, `${m.id}: Musterantwort trifft nur ${hits}/${g.idees.length} Kernideen bei „${g.q}“`);
    for (const id of g.idees) ok(id.kw.length && id.kw.every(k => k === norm(k)), `${m.id}: Schlüsselwörter klein und ohne Akzente: ${id.kw}`);
  }
}
for (const m of [...I.TEXTE, ...I.GRAFIKEN, ...I.ZITATE]) {
  ok(!ids.has(m.id), 'doppelte id ' + m.id); ids.add(m.id);
  ok(themes.includes(m.theme), `${m.id}: gültiges Thema`);
  checkGespraech(m);
}
for (const t of I.TEXTE) {
  const n = words(t.intro) + words(t.texte);
  ok(n <= 250, `${t.id}: ${n} Wörter (max. 250 inkl. Einleitung laut AV Prüfungen)`);
  ok(n >= 150, `${t.id}: ${n} Wörter – zu kurz`);
  ok(t.consignes.length === 2, `${t.id}: genau zwei Arbeitsaufträge`);
  ok(t.erwartung.length === 2, `${t.id}: Erwartungshorizont für beide Aufträge`);
}
for (const g of I.GRAFIKEN) { ok(g.consignes.length === 2, `${g.id}: zwei Arbeitsaufträge`); ok(g.daten.every(d => typeof d[1] === 'number'), `${g.id}: Zahlen`); }
for (const m of [...I.TEXTE, ...I.GRAFIKEN]) for (const q of m.qcm) ok(q.ok >= 0 && q.ok < q.o.length && new Set(q.o).size === q.o.length, `${m.id}: QCM „${q.q}“`);
for (const z of I.ZITATE) { ok(z.zitat && z.consigne && z.ideen.length >= 3, `${z.id}: Zitat vollständig`); }
for (const th of themes) {
  ok(I.TEXTE.filter(t => t.theme === th).length >= 2, `${th}: ≥2 Texte`);
  ok(I.ZITATE.filter(t => t.theme === th).length >= 3, `${th}: ≥3 Zitate`);
  ok(I.DIALOGE.filter(t => t.theme === th).length >= 4, `${th}: ≥4 Dialog-Duelle`);
}
for (const d of I.DIALOGE) {
  ok(d.a.filter(a => a[1]).length === 1, `Dialog „${d.q}“: genau eine beste Antwort`);
  ok(d.a.every(a => a[0] && a[2]), `Dialog „${d.q}“: Antworten mit Begründung`);
}
for (const f of I.FEHLER) ok(f.ok >= 0 && f.ok < f.o.length && new Set(f.o).size === f.o.length && f.regel, `Fehler: ${f.o[0]}`);
for (const k of I.PHRASEN) ok(k.liste.length >= 3 && k.liste.every(p => p.length === 2), `Redemittel ${k.kat}`);
ok(I.KONNEKTOREN.every(k => k === norm(k)), 'Konnektoren normalisiert');

// Konsistenz mit sw.js: alle Inhaltsdateien werden offline gecacht
const sw = fs.readFileSync(path.join(__dirname, '../web/sw.js'), 'utf8'), html = fs.readFileSync(path.join(__dirname, '../web/index.html'), 'utf8');
for (const src of [...html.matchAll(/<script src="([^"]+)"/g)].map(x => x[1])) ok(sw.includes(`'${src}'`), `sw.js cacht ${src}`);

const nQ = [...I.TEXTE, ...I.GRAFIKEN, ...I.ZITATE].reduce((a, m) => a + m.gespraech.length, 0);
console.log(`${I.TEXTE.length} Texte, ${I.GRAFIKEN.length} Grafiken, ${I.ZITATE.length} Zitate, ${nQ} Gesprächsfragen, ${I.DIALOGE.length} Dialog-Duelle, ${I.FEHLER.length} Fehler, ${I.PHRASEN.reduce((a, k) => a + k.liste.length, 0)} Redemittel, ${Object.values(I.VOKABELN).reduce((a, v) => a + v.length, 0)} Vokabeln`);
console.log(fails ? `❌ ${fails} von ${checks} Prüfungen fehlgeschlagen` : `✅ alle ${checks} Prüfungen bestanden`);
process.exit(fails ? 1 : 0);
