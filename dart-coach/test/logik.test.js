// Tests der Spiellogik: node test/logik.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ctx = {}; ctx.window = ctx;
vm.createContext(ctx);
for (const f of ['basis', 'checkout', 'x01', 'cricket', 'training', 'spiel', 'sprachparser', 'ansage', 'statistik']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../web/logik', f + '.js'), 'utf8'), ctx, { filename: f + '.js' });
}
const { Dart, Checkout, Spiel, Sprachparser, Ansage, Statistik } = ctx.DC;

let n = 0, fehler = 0;
function test(name, fn) {
  n++;
  try { fn(); } catch (e) { fehler++; console.log('✗ ' + name + '\n   ' + e.message); }
}
const D = s => {   // "T20" -> {s:20,m:3}
  if (s === '-' || s === '0') return { s: 0, m: 0 };
  if (s === 'Bull') return { s: 25, m: 2 };
  const m = { T: 3, D: 2 }[s[0]] || 1;
  return { s: Number(s.replace(/^[TDS]/, '')), m };
};
const werfe = (sp, liste) => { let z; for (const x of liste.split(/\s+/)) z = Spiel.wurf(sp, D(x)); return z; };
const spieler = (k) => Array.from({ length: k }, (_, i) => ({ id: 'p' + i, name: ['Anna', 'Ben', 'Cem'][i] }));
const json = x => JSON.parse(JSON.stringify(x));

// ---------- Darts ----------
test('Dart-Werte und Namen', () => {
  assert.strictEqual(Dart.wert(D('T20')), 60);
  assert.strictEqual(Dart.wert(D('Bull')), 50);
  assert.strictEqual(Dart.kurz(D('D16')), 'D16');
  assert.strictEqual(Dart.kurz({ s: 25, m: 1 }), '25');
  assert.ok(!Dart.gueltig({ s: 25, m: 3 }));
  assert.ok(!Dart.gueltig({ s: 21, m: 1 }));
  assert.deepStrictEqual(json(Dart.neu(50)), { s: 25, m: 2 });
});

// ---------- Checkout ----------
test('Checkout-Wege', () => {
  const w = (r, d, a) => { const x = Checkout.vorschlag(r, d, a); return x ? x.map(Dart.kurz).join(' ') : null; };
  assert.strictEqual(w(170), 'T20 T20 Bull');
  assert.strictEqual(w(40), 'D20');
  assert.strictEqual(w(32), 'D16');
  assert.strictEqual(w(100), 'T20 D20');
  assert.strictEqual(w(60), '20 D20');
  assert.strictEqual(w(50), 'Bull');
  for (const bogey of [169, 168, 166, 165, 163, 162, 159]) assert.strictEqual(w(bogey), null, 'Bogey ' + bogey);
  assert.strictEqual(w(101, 2), 'T17 Bull');
  assert.strictEqual(w(109, 2), null);
  assert.strictEqual(w(1), null);
  assert.strictEqual(w(3, 1, 'einfach'), '3');
  assert.strictEqual(w(57, 1, 'master'), 'T19');
});

test('Jeder Rest von 2 bis 170 (außer Bogeys) hat einen gültigen Weg', () => {
  for (let r = 2; r <= 170; r++) {
    const weg = Checkout.vorschlag(r, 3, 'doppel');
    if (!weg) { assert.ok([169, 168, 166, 165, 163, 162, 159].includes(r), 'kein Weg für ' + r); continue; }
    assert.strictEqual(weg.reduce((a, d) => a + Dart.wert(d), 0), r);
    assert.strictEqual(weg[weg.length - 1].m, 2);
  }
});

// ---------- X01 ----------
test('501: Punkte, Wechsel, Rest', () => {
  const sp = Spiel.neu('x01', { start: 501 }, spieler(2));
  let z = werfe(sp, 'T20 T20 T20');
  assert.strictEqual(z.rest[0], 321);
  assert.strictEqual(z.dran, 1);
  assert.deepStrictEqual(json(z.ev[0]).punkte, 180);
  z = werfe(sp, '20 1 5');
  assert.strictEqual(z.rest[1], 475);
  assert.strictEqual(z.dran, 0);
});

test('Überworfen setzt Rest zurück und beendet die Aufnahme', () => {
  const sp = Spiel.neu('x01', { start: 101 }, spieler(1));
  let z = werfe(sp, 'T20 D20');   // 101-60-40 = 1 -> Bust (Double-Out)
  assert.strictEqual(z.rest[0], 101);
  assert.ok(z.ev[0].bust);
  assert.strictEqual(z.aufnahme.length, 0);
  z = werfe(sp, 'T20 1 D20');      // 0 mit Doppel
  assert.ok(z.fertig);
  assert.strictEqual(z.sieger, 0);
  assert.strictEqual(z.stats[0].hoechsterCheckout, 101);
  assert.strictEqual(z.stats[0].besteLeg, 5);
});

test('Finish ohne Doppel ist Bust, Single-Out erlaubt es', () => {
  let sp = Spiel.neu('x01', { start: 80 }, spieler(1));
  let z = werfe(sp, 'T20 20');
  assert.strictEqual(z.rest[0], 80, 'Single 20 auf 20 Rest ist Bust');
  sp = Spiel.neu('x01', { start: 80, aus: 'einfach' }, spieler(1));
  z = werfe(sp, 'T20 20');
  assert.ok(z.fertig);
  sp = Spiel.neu('x01', { start: 80, aus: 'master' }, spieler(1));
  z = werfe(sp, 'D10 T20');
  assert.ok(z.fertig, 'Master-Out mit Triple');
});

test('Double-In: Punkte zählen erst ab dem ersten Doppel', () => {
  const sp = Spiel.neu('x01', { start: 301, ein: 'doppel' }, spieler(1));
  const z = werfe(sp, 'T20 D10 20');
  assert.strictEqual(z.rest[0], 301 - 20 - 20);
});

test('Legs: First to 2, Anwurf wechselt', () => {
  const sp = Spiel.neu('x01', { start: 40, legs: 2 }, spieler(2));
  let z = werfe(sp, 'D20');
  assert.ok(!z.fertig);
  assert.strictEqual(z.legs[0], 1);
  assert.strictEqual(z.ev.find(e => e.t === 'leg').sp, 0);
  assert.strictEqual(z.dran, 1, 'Leg 2 beginnt Spieler 2');
  assert.strictEqual(z.rest[0], 40);
  z = werfe(sp, 'D20');
  assert.strictEqual(z.legs[1], 1);
  assert.strictEqual(z.dran, 0);
  z = werfe(sp, 'D20');
  assert.ok(z.fertig);
  assert.strictEqual(z.sieger, 0);
});

test('Rückgängig über Aufnahmen und Legs', () => {
  const sp = Spiel.neu('x01', { start: 40, legs: 2 }, spieler(2));
  werfe(sp, 'D20');
  let z = Spiel.zurueck(sp);
  assert.strictEqual(z.legs[0], 0);
  assert.strictEqual(z.dran, 0);
  assert.strictEqual(z.rest[0], 40);
});

test('Aufnahme beenden füllt mit daneben auf', () => {
  const sp = Spiel.neu('x01', {}, spieler(2));
  werfe(sp, 'T20');
  const z = Spiel.aufnahmeBeenden(sp);
  assert.strictEqual(sp.darts.length, 3);
  assert.strictEqual(z.dran, 1);
  assert.strictEqual(z.rest[0], 441);
});

test('X01-Statistik: Schnitt, First 9, Checkout-Quote', () => {
  const sp = Spiel.neu('x01', { start: 101 }, spieler(1));
  const z = werfe(sp, 'T20 1 D18 D20');   // Bust (D18 -> 4 ... nein): 101-60-1=40, D18 -> 4 Rest, D20 -> Bust
  // 101-60-1-36 = 4 nach Aufnahme 1; Aufnahme 2: D20 -> Bust
  assert.strictEqual(z.rest[0], 4);
  const z2 = werfe(sp, '- D2');
  assert.ok(z2.fertig);
  const st = z2.stats[0];
  assert.strictEqual(st.darts, 6);
  assert.strictEqual(Statistik.schnitt(st.punkte, st.darts), 50.5);
  // Versuche: D18 (bei 40), D20 (bei 4), daneben (bei 4), D2 (bei 4) = 4, ein Checkout
  assert.strictEqual(st.versuche, 4);
  assert.strictEqual(st.checkouts, 1);
});

// ---------- Cricket ----------
test('Cricket: schließen, punkten, gewinnen', () => {
  const sp = Spiel.neu('cricket', {}, spieler(2));
  let z = werfe(sp, 'T20 T20 -');
  assert.strictEqual(z.marks[0][20], 3);
  assert.strictEqual(z.punkte[0], 60);
  z = werfe(sp, 'T20 - -');           // Ben schließt die 20
  assert.strictEqual(z.marks[1][20], 3);
  z = werfe(sp, 'T20 - -');           // 20 ist bei allen zu: keine Punkte
  assert.strictEqual(z.punkte[0], 60);
});

test('Cricket gewinnt erst, wenn alles zu und vorne', () => {
  const sp = Spiel.neu('cricket', {}, spieler(2));
  werfe(sp, 'T20 T19 T18');  werfe(sp, 'T15 T15 T15');   // Ben: 90 Punkte auf der 15
  let z = werfe(sp, 'T17 T16 T15');
  werfe(sp, '- - -');
  z = werfe(sp, 'Bull 25 -');
  assert.ok(!z.fertig, 'Anna hat alles zu, liegt aber hinten');
  assert.strictEqual(z.marks[0][25], 3);
  werfe(sp, '- - -');
  z = werfe(sp, 'T19');
  assert.ok(!z.fertig, '57 < 90');
  z = werfe(sp, 'T19');               // 114 Punkte: vorne und alles zu
  assert.ok(z.fertig);
  assert.strictEqual(z.sieger, 0);
  assert.strictEqual(z.punkte[0], 114);
});

test('Cut-Throat: Punkte gehen an Gegner', () => {
  const sp = Spiel.neu('cricket', { variante: 'cutthroat' }, spieler(2));
  const z = werfe(sp, 'T20 T20 -');
  assert.strictEqual(z.punkte[0], 0);
  assert.strictEqual(z.punkte[1], 60);
});

test('Cricket mit Rundenlimit', () => {
  const sp = Spiel.neu('cricket', { runden: 1 }, spieler(2));
  werfe(sp, 'T20 20 -');
  const z = werfe(sp, '- - -');
  assert.ok(z.fertig);
  assert.strictEqual(z.sieger, 0);
});

// ---------- Training ----------
test('Around the Clock', () => {
  const sp = Spiel.neu('atc', { bull: false }, spieler(1));
  let z = werfe(sp, '1 5 2');
  assert.strictEqual(z.pos[0], 2);
  assert.strictEqual(z.ev[0].treffer, 2);
  const liste = []; for (let s = 3; s <= 20; s++) liste.push(String(s));
  z = werfe(sp, liste.join(' '));
  assert.ok(z.fertig);
  assert.strictEqual(z.stats[0].dartsBisFertig, 21);
  const sp2 = Spiel.neu('atc', { sprung: true }, spieler(1));
  z = werfe(sp2, 'T1');
  assert.strictEqual(z.pos[0], 3);
});

test("Bob's 27", () => {
  const sp = Spiel.neu('bobs27', {}, spieler(1));
  let z = werfe(sp, 'D1 D1 1');
  assert.strictEqual(z.score[0], 31);
  z = werfe(sp, '- - -');
  assert.strictEqual(z.score[0], 27);
  const sp2 = Spiel.neu('bobs27', {}, spieler(1));
  z = werfe(sp2, '- - - - - - - - - - - - - - -');  // 27-2-4-6-8 = 7, dann -10 -> raus
  assert.ok(z.fertig);
  assert.ok(z.raus[0]);
});

test("Bob's 27 mit zwei Spielern läuft bis Bull", () => {
  const sp = Spiel.neu('bobs27', { ausscheiden: false }, spieler(2));
  let z = werfe(sp, 'D1 - -');
  let darts = 3;
  while (!z.fertig) { z = Spiel.wurf(sp, { s: 0, m: 0 }); darts++; }
  assert.strictEqual(darts, 2 * 21 * 3);
  assert.strictEqual(z.sieger, 0);
  assert.strictEqual(z.runde[1], 21);
});

// ---------- Spracheingabe ----------
test('Sprachparser', () => {
  const v = t => { const r = Sprachparser.verstehe(t); return r.darts.map(Dart.kurz).join(' ') + (r.befehl ? ' !' + r.befehl : '') + (r.unerkannt.length ? ' ?' + r.unerkannt.join(',') : ''); };
  assert.strictEqual(v('Triple zwanzig, zwanzig, fünf'), 'T20 20 5');
  assert.strictEqual(v('Triple 20 20 5'), 'T20 20 5');
  assert.strictEqual(v('T20 D16 Bull'), 'T20 D16 Bull');
  assert.strictEqual(v('Doppel sechzehn'), 'D16');
  assert.strictEqual(v('dreifach neunzehn und daneben'), 'T19 –');
  assert.strictEqual(v('Single Bull'), '25');
  assert.strictEqual(v('halbes Bull'), '25');
  assert.strictEqual(v("Bull's Eye"), 'Bull');
  assert.strictEqual(v('25'), '25');
  assert.strictEqual(v('50'), 'Bull');
  assert.strictEqual(v('zurück'), ' !zurueck');
  assert.strictEqual(v('Treble twenty'), 'T20');
  assert.strictEqual(v('3 x 20'), 'T20');
  assert.strictEqual(v('Doppel zwölf'), 'D12');
  assert.strictEqual(v('Banane'), ' ?banane');
});

// ---------- Ansage ----------
test('Ansage nach einer Aufnahme', () => {
  const sp = Spiel.neu('x01', { start: 301 }, spieler(2));
  let z = werfe(sp, 'T20 T20 T20');
  assert.strictEqual(Ansage.nachWurf(sp, z, {}), 'Einhundertachtzig! Ben.');
  z = werfe(sp, '20 20 20');
  assert.strictEqual(Ansage.nachWurf(sp, z, {}), '60. Anna, du brauchst 121. Triple 20, Triple 11, Doppel 14.'.replace('Triple 20, Triple 11, Doppel 14', Ansage.wegSprech(Checkout.vorschlag(121, 3, 'doppel'))));
  z = Spiel.wurf(sp, D('T20'));
  assert.strictEqual(Ansage.nachWurf(sp, z, {}), null, 'mitten in der Aufnahme keine Ansage');
});

test('Ansage Game Shot', () => {
  const sp = Spiel.neu('x01', { start: 40 }, spieler(2));
  const z = werfe(sp, 'D20');
  assert.strictEqual(Ansage.nachWurf(sp, z, {}), '40. Game Shot, und das Spiel! Anna gewinnt.');
});

// ---------- Statistik ----------
test('Statistik über mehrere Spiele', () => {
  const spiele = [];
  for (let k = 0; k < 2; k++) {
    const sp = Spiel.neu('x01', { start: 101 }, spieler(2));
    const z = werfe(sp, 'T20 1 D20');
    spiele.push(Spiel.ergebnis(sp, z));
  }
  const s = Statistik.fuerSpieler(spiele, 'p0');
  assert.strictEqual(s.x01.spiele, 2);
  assert.strictEqual(s.x01.siege, 2);
  assert.strictEqual(s.x01.schnitt, 101);
  assert.strictEqual(s.x01.besteLeg, 3);
  assert.strictEqual(s.x01.quote, 100);
  assert.strictEqual(s.treffer.T20, 2);
  const b = Statistik.fuerSpieler(spiele, 'p1');
  assert.strictEqual(b.siege, 0);
});

console.log((n - fehler) + ' von ' + n + ' Tests bestanden');
process.exit(fehler ? 1 : 0);
