// Zeichnet ein Dartboard als SVG. Mit Werten (z. B. Trefferzahlen je Feld) wird es zur Heatmap.
// Maße in Millimetern nach Turnierboard: Bull 6,35 · Single Bull 15,9 · Triple 99–107 · Doppel 162–170.
(function () {
'use strict';
const REIHE = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const RINGE = [
  { r1: 15.9, r2: 99, f: s => String(s), art: 'single' },
  { r1: 99, r2: 107, f: s => 'T' + s, art: 'ring' },
  { r1: 107, r2: 162, f: s => String(s), art: 'single' },
  { r1: 162, r2: 170, f: s => 'D' + s, art: 'ring' }
];

const pol = (r, grad) => { const a = grad * Math.PI / 180; return [r * Math.cos(a), r * Math.sin(a)]; };
const f2 = n => n.toFixed(2);

function sektor(r1, r2, a1, a2) {
  const [x1, y1] = pol(r2, a1), [x2, y2] = pol(r2, a2), [x3, y3] = pol(r1, a2), [x4, y4] = pol(r1, a1);
  return `M${f2(x1)} ${f2(y1)}A${r2} ${r2} 0 0 1 ${f2(x2)} ${f2(y2)}L${f2(x3)} ${f2(y3)}A${r1} ${r1} 0 0 0 ${f2(x4)} ${f2(y4)}Z`;
}

// Farbe zwischen dunkel (0) und leuchtend orange (1)
function heiss(t) {
  const a = [38, 46, 42], b = [255, 140, 30], c = [255, 236, 120];
  const mix = (p, q, u) => p.map((v, k) => Math.round(v + (q[k] - v) * u));
  const rgb = t < 0.7 ? mix(a, b, t / 0.7) : mix(b, c, (t - 0.7) / 0.3);
  return `rgb(${rgb.join(',')})`;
}

function svg(werte) {
  const heat = !!werte;
  let max = 0;
  if (heat) for (const k in werte) if (k !== '–' && werte[k] > max) max = werte[k];
  const farbe = (key, basis) => {
    if (!heat) return basis;
    const v = werte[key] || 0;
    return v ? heiss(Math.sqrt(v / max)) : '#1d2420';
  };
  let teile = '';
  REIHE.forEach((s, k) => {
    const mitte = -90 + k * 18, a1 = mitte - 9, a2 = mitte + 9;
    const gerade = k % 2 === 0;
    for (const ring of RINGE) {
      const basis = ring.art === 'single' ? (gerade ? '#1b1b1b' : '#efe3c2') : (gerade ? '#c8262c' : '#1d8a4a');
      const key = ring.f(s);
      teile += `<path d="${sektor(ring.r1, ring.r2, a1, a2)}" fill="${farbe(key, basis)}" stroke="#9a9a9a" stroke-width="0.6"><title>${key}: ${heat ? (werte[key] || 0) : ''}</title></path>`;
    }
    const [tx, ty] = pol(186, mitte);
    teile += `<text x="${f2(tx)}" y="${f2(ty)}" text-anchor="middle" dominant-baseline="central" font-size="17" font-weight="700" fill="#f2ead3">${s}</text>`;
  });
  teile += `<circle r="15.9" fill="${farbe('25', '#1d8a4a')}" stroke="#9a9a9a" stroke-width="0.6"><title>25: ${heat ? (werte['25'] || 0) : ''}</title></circle>`;
  teile += `<circle r="6.35" fill="${farbe('Bull', '#c8262c')}" stroke="#9a9a9a" stroke-width="0.6"><title>Bull: ${heat ? (werte.Bull || 0) : ''}</title></circle>`;
  return `<svg class="board" viewBox="-205 -205 410 410" role="img" aria-label="Dartboard"><circle r="204" fill="#111"/>${teile}</svg>`;
}

window.Board = { svg, REIHE };
})();
