// Versteht gesprochene Würfe, z. B. „Triple zwanzig, zwanzig, fünf“, „Doppel 16“, „Bull“, „daneben“,
// sowie Befehle wie „zurück“ und „weiter“. Die Spracherkennung liefert mal Wörter, mal Ziffern („T20“, „20“).
(function () {
'use strict';
const DC = window.DC = window.DC || {};

const ZAHLEN = {
  null: 0, eins: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, fuenf: 5, sechs: 6, sieben: 7, acht: 8,
  neun: 9, zehn: 10, elf: 11, zwoelf: 12, dreizehn: 13, vierzehn: 14, fuenfzehn: 15, sechzehn: 16,
  siebzehn: 17, achtzehn: 18, neunzehn: 19, zwanzig: 20, fuenfundzwanzig: 25, fuenfzig: 50,
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11,
  twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18,
  nineteen: 19, twenty: 20
};
const TRIPLE = ['triple', 'tripel', 'trippel', 'tripple', 'treble', 'trible', 'dreifach', 'dreifache', 'dreifacher', 't'];
const DOPPEL = ['double', 'doppel', 'doppelt', 'doppelte', 'doppelter', 'zweifach', 'dabbel', 'dobel', 'd'];
const SINGLE = ['single', 'einfach', 'einfache', 'einzel', 'einzelne', 's'];
const BULL = ['bull', 'bulls', 'bullseye', 'bulle', 'bully', 'pull', 'mitte'];
const HALB = ['halbes', 'halb', 'outer', 'aeusseres', 'kleines', 'gruenes'];
const DANEBEN = ['daneben', 'miss', 'vorbei', 'nichts', 'niete', 'aus', 'raus', 'kein', 'keiner', 'fehlwurf', 'null'];
const ZURUECK = ['zurueck', 'rueckgaengig', 'korrektur', 'undo', 'loeschen', 'falsch'];
const WEITER = ['weiter', 'fertig', 'naechster', 'next', 'ende'];
const FUELL = ['ein', 'eine', 'einen', 'und', 'dann', 'noch', 'die', 'der', 'das', 'mal', 'auf', 'in', 'ins', 'im', 'eye', 'ich', 'hab', 'habe', 'hatte'];

function normalisiere(text) {
  return String(text).toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .replace(/bull'?s[\s-]*eye/g, 'bullseye')
    .replace(/(\d)\s*[x×]\s*(\d+)/g, (_, a, b) => (a === '3' ? 'triple ' : a === '2' ? 'doppel ' : '') + b)
    .replace(/\b([tds])\s?(\d{1,2})\b/g, '$1 $2')
    .replace(/[.,;:!?\-–]/g, ' ')
    .split(/\s+/).filter(Boolean);
}

function zahl(w) {
  if (/^\d+$/.test(w)) return Number(w);
  return Object.prototype.hasOwnProperty.call(ZAHLEN, w) ? ZAHLEN[w] : null;
}

// Ergebnis: { darts: [{s,m}], befehl: null | 'zurueck' | 'weiter', unerkannt: [Wörter] }
function verstehe(text) {
  const w = normalisiere(text);
  const out = { darts: [], befehl: null, unerkannt: [] };
  let faktor = 0, halb = false;
  for (let k = 0; k < w.length; k++) {
    const t = w[k];
    if (TRIPLE.includes(t)) { faktor = 3; continue; }
    if (DOPPEL.includes(t)) { faktor = 2; continue; }
    if (SINGLE.includes(t)) { faktor = 1; continue; }
    if (HALB.includes(t)) { halb = true; continue; }
    if (BULL.includes(t)) {
      out.darts.push({ s: 25, m: (halb || faktor === 1) ? 1 : 2 });
      faktor = 0; halb = false; continue;
    }
    if (ZURUECK.includes(t)) { out.befehl = 'zurueck'; continue; }
    if (WEITER.includes(t)) { out.befehl = 'weiter'; continue; }
    // „null“ als Wurf nur, wenn kein Faktor davor steht
    if (DANEBEN.includes(t) && !faktor) { out.darts.push({ s: 0, m: 0 }); continue; }
    const n = zahl(t);
    if (n !== null) {
      if (n === 0) out.darts.push({ s: 0, m: 0 });
      else if (n >= 1 && n <= 20) out.darts.push({ s: n, m: faktor || 1 });
      else if (n === 25) out.darts.push({ s: 25, m: faktor === 2 ? 2 : 1 });
      else if (n === 50) out.darts.push({ s: 25, m: 2 });
      else out.unerkannt.push(t);
      faktor = 0; halb = false; continue;
    }
    if (FUELL.includes(t)) continue;
    out.unerkannt.push(t);
  }
  return out;
}

DC.Sprachparser = { verstehe, normalisiere };
})();
