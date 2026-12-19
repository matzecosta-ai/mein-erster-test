// Text für die Sprachausgabe („Caller“) nach einem Wurf. Gibt null zurück, wenn nichts zu sagen ist.
(function () {
'use strict';
const DC = window.DC = window.DC || {};
const { Dart, Checkout } = DC;

function wegSprech(weg) {
  return weg.map(d => d.s === 25 ? (d.m === 2 ? 'Bull' : 'Single Bull') : (d.m === 3 ? 'Triple ' : d.m === 2 ? 'Doppel ' : '') + d.s).join(', ');
}

function x01Punkte(e) {
  if (e.bust) return 'Überworfen!';
  if (e.punkte === 180) return 'Einhundertachtzig!';
  if (e.punkte === 0) return 'Keine Punkte.';
  return e.punkte + '.';
}

function naechsterX01(sp, z, einst) {
  const i = z.dran, name = sp.spieler[i].name, rest = z.rest[i];
  if (!z.drin[i]) return einst.rest === 'nie' ? '' : name + ', noch ' + rest + '.';
  const weg = Checkout.vorschlag(rest, 3, z.o.aus);
  if (weg) {
    let t = name + ', du brauchst ' + rest + '.';
    if (einst.weg) t += ' ' + wegSprech(weg) + '.';
    return t;
  }
  if (einst.rest === 'immer') return name + ', noch ' + rest + '.';
  return z.n > 1 ? name + '.' : '';
}

function naechster(sp, z, einst) {
  const i = z.dran, name = sp.spieler[i].name;
  if (z.modus === 'x01') return naechsterX01(sp, z, einst);
  if (z.modus === 'atc') return (z.n > 1 ? name + ', ' : '') + 'Ziel ' + DC.zielName(DC.ATC.ziel(z, i)) + '.';
  if (z.modus === 'bobs27') {
    const ziel = DC.Bobs27.ziel(z, i);
    return (z.n > 1 ? name + ', ' : '') + (ziel === 25 ? 'Bull.' : 'Doppel ' + ziel + '.');
  }
  return z.n > 1 ? name + '.' : '';
}

function nachWurf(sp, z, einst) {
  einst = Object.assign({ rest: 'finish', weg: true }, einst || {});
  const teile = [];
  let ende = false;
  for (const e of z.ev) {
    const name = e.sp !== null && e.sp !== undefined ? sp.spieler[e.sp].name : '';
    if (e.t === 'aufnahme') {
      if (z.modus === 'x01') teile.push(x01Punkte(e));
      else if (z.modus === 'cricket') teile.push(e.marks === 0 ? 'Keine Marks.' : e.marks === 1 ? 'Ein Mark.' : e.marks + ' Marks.');
      else if (z.modus === 'atc') teile.push(e.treffer === 0 ? 'Kein Treffer.' : e.treffer === 1 ? 'Ein Treffer.' : e.treffer + ' Treffer.');
      else if (z.modus === 'bobs27') teile.push((e.treffer ? (e.treffer === 1 ? 'Ein Treffer' : e.treffer + ' Treffer') + ', plus ' + e.delta : 'Kein Treffer, minus ' + (-e.delta)) + '. Stand ' + e.score + '.');
    } else if (e.t === 'leg') {
      teile.push('Game Shot! Das Leg geht an ' + name + '.');
    } else if (e.t === 'raus') {
      teile.push(name + ' ist raus.');
    } else if (e.t === 'spiel') {
      ende = true;
      if (z.modus === 'bobs27') teile.push(e.sp === null ? 'Spiel vorbei.' : (z.n > 1 ? name + ' gewinnt mit ' + z.score[e.sp] + ' Punkten.' : 'Geschafft! Endstand ' + z.score[e.sp] + '.'));
      else if (z.modus === 'atc') teile.push(z.n > 1 ? name + ' gewinnt!' : 'Geschafft, in ' + z.stats[e.sp].darts + ' Darts!');
      else teile.push('Game Shot, und das Spiel! ' + name + ' gewinnt.');
    }
  }
  if (!teile.length) return null;
  if (!ende && z.ev.some(e => e.t === 'aufnahme' || e.t === 'leg')) {
    const n = naechster(sp, z, einst);
    if (n) teile.push(n);
  }
  return teile.join(' ');
}

DC.Ansage = { nachWurf, wegSprech };
})();
