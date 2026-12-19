// Kamera-Test (Beta): Board kalibrieren, Darts per Vorher/Nachher-Vergleich erkennen, Trefferquote messen.
// Die Erkennung selbst steckt in vision/erkennung.js und vision/geometrie.js (getestet mit Kunstbildern).
(function () {
'use strict';
const { Dart, Geo, Erkennung } = window.DC;
const A = window.DCApp;
const { esc } = A;
const KEY = 'dartcoach.v1.kamera';

function laden() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
const E = Object.assign({ geraet: '', schwelle: 28, kalib: null, zaehler: { richtig: 0, falsch: 0, verpasst: 0 }, ansage: true, maske: false }, laden());
function sichern() { try { localStorage.setItem(KEY, JSON.stringify(E)); } catch (e) { /* egal */ } }

const PW = 640;                     // Arbeitsbreite für die Bildverarbeitung
const K = {
  stream: null, video: null, overlay: null, ctx: null, arbeit: null, actx: null,
  vw: 0, vh: 0, PH: 0, s: 1, punkte: [], Hi2b: null, Hb2i: null, kam: null, roi: null, linien: null,
  modus: 'aus', ref: null, leer: null, prev: null, ruhig: 0, bewegt: false, ruheZaehler: 0,
  imBoard: [], timer: null, raf: null, ziehen: -1, lupe: null, maske: null, maskeBild: null,
  korrektur: null, korrMult: 1, status: '', geraete: []
};

// ---------- Ansicht ----------
A.ANSICHTEN.kamera = () => A.kopf('Kamera-Test', 'Beta') + `
  <div class="inhalt kam">
    <div class="kam-bild" id="kamBild" hidden><video id="kamVideo" playsinline muted></video><canvas id="kamOverlay"></canvas></div>
    <div class="kam-status" id="kamStatus"></div>
    <div id="kamPanel"></div>
  </div>`;
A.NACH_RENDER.kamera = () => {
  K.video = document.getElementById('kamVideo');
  K.overlay = document.getElementById('kamOverlay');
  K.ctx = K.overlay.getContext('2d');
  K.overlay.addEventListener('pointerdown', zeigerRunter);
  K.overlay.addEventListener('pointermove', zeigerBewegt);
  K.overlay.addEventListener('pointerup', zeigerHoch);
  K.overlay.addEventListener('pointercancel', zeigerHoch);
  if (K.stream) { K.video.srcObject = K.stream; K.video.play().catch(() => {}); document.getElementById('kamBild').hidden = false; }
  panel();
};
A.VERLASSEN.kamera = () => stoppen();
document.addEventListener('visibilitychange', () => { if (document.hidden && K.stream) { stoppen(); if (A.ansicht() === 'kamera') panel(); } });

function quote() {
  const z = E.zaehler, n = z.richtig + z.falsch + z.verpasst;
  return { n, text: n ? `${z.richtig} von ${n} richtig (${Math.round(z.richtig / n * 100)} %) · ${z.falsch} falsch · ${z.verpasst} nicht erkannt` : 'Noch keine Würfe bewertet' };
}

function status(t) { K.status = t; const el = document.getElementById('kamStatus'); if (el) el.textContent = t; }

function panel() {
  const el = document.getElementById('kamPanel');
  if (!el) return;
  status(K.status);
  if (K.modus === 'aus') {
    el.innerHTML = `
      <p>So testest du, wie gut die Kamera deine Darts erkennt:</p>
      <ol class="kam-liste">
        <li>Handy <b>fest</b> neben oder über dem Board befestigen (Halterung, Lichtring an). Es darf sich danach nicht mehr bewegen.</li>
        <li>Kamera starten und die 4 Doppelfelder <b>D20, D6, D3, D11</b> im Bild antippen.</li>
        <li>Werfen. Die App erkennt jeden Dart, du tippst nur „Richtig“ oder „Falsch“.</li>
      </ol>
      <button class="knopf prim breit" data-a="kamStart">📷 Kamera starten</button>
      ${quote().n ? `<p class="kam-klein">Bisher: ${quote().text}</p>` : ''}`;
    return;
  }
  const geraete = K.geraete.length > 1 ? `<select id="kamGeraet">${K.geraete.map(d => `<option value="${esc(d.deviceId)}" ${d.deviceId === E.geraet ? 'selected' : ''}>${esc(d.label || 'Kamera')}</option>`).join('')}</select>` : '';
  if (K.modus === 'kalibrieren') {
    const n = K.punkte.length;
    el.innerHTML = n < 4
      ? `<div class="kam-anweisung">Tippe auf die Mitte von <b>${Geo.KALIB[n].name}</b> <span>(${n + 1} von 4)</span></div>
         <p class="kam-klein">Tipp: Finger gedrückt halten und schieben, die Lupe oben links hilft beim Zielen.</p>
         <div class="kacheln">${n ? '<button class="knopf" data-a="kamPunktWeg">↶ Punkt zurück</button>' : ''}${geraete}</div>`
      : `<div class="kam-anweisung">Liegt das grüne Gitter genau auf den Drähten?</div>
         <p class="kam-klein">Wenn nicht: Punkte mit dem Finger verschieben, bis es passt. Je genauer, desto besser die Erkennung.</p>
         <div class="kacheln"><button class="knopf" data-a="kamNeuKalib">Neu antippen</button><button class="knopf prim" data-a="kamTesten">Passt – testen</button></div>`;
    return;
  }
  // Testen
  const letzte = K.imBoard[K.imBoard.length - 1];
  let karte = `<div class="kam-karte leer">Wirf einen Dart …</div>`;
  if (letzte) {
    const sicher = letzte.draht >= 2 ? 'sicher' : 'knapp am Draht';
    karte = `<div class="kam-karte"><small>Dart ${K.imBoard.length}</small><b>${Dart.kurz(letzte.dart)}</b><small>${sicher}${letzte.perGeometrie ? '' : ' · Richtung geschätzt'}</small>
      ${letzte.bewertung ? `<div class="kam-bew ${letzte.bewertung}">${letzte.bewertung === 'richtig' ? '✓ richtig' : '✗ war ' + Dart.kurz(letzte.korrekt)}</div>`
        : `<div class="kacheln"><button class="knopf prim" data-a="kamRichtig">✓ Richtig</button><button class="knopf rot" data-a="kamFalsch">✗ Falsch</button></div>`}</div>`;
  }
  if (K.korrektur) karte = korrekturPad();
  el.innerHTML = `${karte}
    <div class="kam-runde">${K.imBoard.map(d => `<span class="${d.bewertung || ''}">${Dart.kurz(d.bewertung === 'falsch' ? d.korrekt : d.dart)}</span>`).join('') || '<span class="leer">noch keine Darts im Board</span>'}</div>
    <p class="kam-quote">${quote().text}</p>
    <div class="kacheln">
      <button class="knopf" data-a="kamVerpasst">Dart nicht erkannt</button>
      <button class="knopf" data-a="kamLeer">Board ist leer</button>
      <button class="knopf" data-a="kamFoto">📷 Foto speichern</button>
      <button class="knopf" data-a="kamKalib">Kalibrierung ändern</button>
    </div>
    <h2>Feineinstellung</h2>
    <div class="feld"><label>Empfindlichkeit: <span id="kamSchwelleWert">${E.schwelle}</span> (kleiner = empfindlicher)</label><input type="range" min="12" max="60" step="2" value="${E.schwelle}" data-ke="schwelle"></div>
    <label class="schalter"><div>Unterschiede rot zeigen<small>Was die Kamera als „neu“ erkennt</small></div><input type="checkbox" data-ke="maske" ${E.maske ? 'checked' : ''}></label>
    <label class="schalter"><div>Erkannte Felder ansagen</div><input type="checkbox" data-ke="ansage" ${E.ansage ? 'checked' : ''}></label>
    ${geraete ? `<div class="feld"><label>Kamera</label>${geraete}</div>` : ''}
    <button class="knopf breit" data-a="kamZaehlerReset">Zähler zurücksetzen</button>`;
}

function korrekturPad() {
  const m = K.korrMult;
  let zahlen = '';
  for (let s = 1; s <= 20; s++) zahlen += `<button data-a="kamKorr" data-v="${s}">${m === 3 ? 'T' : m === 2 ? 'D' : ''}${s}</button>`;
  return `<div class="kam-karte"><small>Was war es wirklich?</small>
    <div class="seg" style="justify-content:center;margin:8px 0">${[[1, 'Single'], [2, 'Double'], [3, 'Triple']].map(([v, t]) => `<button class="${m === v ? 'an' : ''}" data-a="kamKorrMult" data-v="${v}">${t}</button>`).join('')}</div>
    <div class="kam-pad">${zahlen}<button data-a="kamKorr" data-v="25">25</button><button data-a="kamKorr" data-v="50">Bull</button><button data-a="kamKorr" data-v="0">Daneben</button><button data-a="kamKorrAbbr">Abbrechen</button></div></div>`;
}

// ---------- Kamera ----------
async function starten() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    A.toast('Kamera nicht verfügbar. Im Browser nur über https, in der App die Kamera-Erlaubnis geben.');
    return;
  }
  try {
    const video = E.geraet ? { deviceId: { exact: E.geraet } } : { facingMode: { ideal: 'environment' } };
    video.width = { ideal: 1280 }; video.height = { ideal: 720 };
    K.stream = await navigator.mediaDevices.getUserMedia({ video, audio: false });
  } catch (e) {
    if (E.geraet) { E.geraet = ''; sichern(); return starten(); }
    A.toast('Kamera konnte nicht gestartet werden: ' + (e.name === 'NotAllowedError' ? 'keine Erlaubnis' : e.message));
    return;
  }
  try { K.geraete = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'); } catch (e) { K.geraete = []; }
  const track = K.stream.getVideoTracks()[0];
  const einst = track.getSettings ? track.getSettings() : {};
  if (einst.deviceId && !E.geraet) E.geraet = einst.deviceId;
  K.video.srcObject = K.stream;
  document.getElementById('kamBild').hidden = false;
  await new Promise(r => { if (K.video.readyState >= 1) r(); else K.video.onloadedmetadata = r; });
  try { await K.video.play(); } catch (e) { /* stumm, sollte gehen */ }
  K.vw = K.video.videoWidth; K.vh = K.video.videoHeight;
  K.overlay.width = K.vw; K.overlay.height = K.vh;
  K.s = PW / K.vw; K.PH = Math.round(K.vh * K.s);
  K.arbeit = document.createElement('canvas'); K.arbeit.width = PW; K.arbeit.height = K.PH;
  K.actx = K.arbeit.getContext('2d', { willReadFrequently: true });
  K.maskeBild = null;
  // Gespeicherte Kalibrierung übernehmen, wenn das Bildformat passt
  K.punkte = [];
  if (E.kalib && Math.abs(E.kalib.vw / E.kalib.vh - K.vw / K.vh) < 0.01) {
    const f = K.vw / E.kalib.vw;
    K.punkte = E.kalib.punkte.map(([x, y]) => [x * f, y * f]);
  }
  kalibrierungBerechnen();
  K.modus = K.punkte.length === 4 ? 'test' : 'kalibrieren';
  if (K.modus === 'test') testStarten(); else status('Kalibrieren');
  K.timer = setInterval(schritt, 110);
  zeichnen();
  panel();
}

function stoppen() {
  if (K.stream) K.stream.getTracks().forEach(t => t.stop());
  K.stream = null;
  clearInterval(K.timer); K.timer = null;
  cancelAnimationFrame(K.raf); K.raf = null;
  K.modus = 'aus'; K.prev = K.ref = K.leer = null; K.imBoard = []; K.korrektur = null;
  status('');
}

function kalibrierungBerechnen() {
  K.Hi2b = K.Hb2i = K.kam = K.roi = K.linien = null;
  if (K.punkte.length !== 4) return;
  K.Hi2b = Geo.homographie(K.punkte, Geo.KALIB.map(p => [p.x, p.y]));
  if (!K.Hi2b) return;
  K.Hb2i = Geo.invers(K.Hi2b);
  K.kam = Geo.kamera(K.Hb2i, K.vw, K.vh);
  K.linien = Geo.drahtLinien().map(l => l.map(([x, y]) => Geo.anwenden(K.Hb2i, x, y)));
  // Nur im Board-Bereich (bis 25 cm um die Mitte) nach Veränderungen suchen
  const roi = new Uint8Array(PW * K.PH);
  for (let y = 0; y < K.PH; y++) for (let x = 0; x < PW; x++) {
    const [bx, by] = Geo.anwenden(K.Hi2b, x / K.s, y / K.s);
    if (bx * bx + by * by < 250 * 250) roi[y * PW + x] = 1;
  }
  K.roi = roi;
  E.kalib = { vw: K.vw, vh: K.vh, punkte: K.punkte };
  sichern();
}

function bild() {
  K.actx.drawImage(K.video, 0, 0, PW, K.PH);
  return Erkennung.grau(K.actx.getImageData(0, 0, PW, K.PH).data, PW, K.PH);
}

function testStarten() {
  K.modus = 'test';
  K.imBoard = []; K.korrektur = null;
  K.prev = K.ref = K.leer = null;   // wird im nächsten Schritt gesetzt
  status('Bereit – wirf einen Dart');
}

const optionen = () => ({ schwelle: E.schwelle, roi: K.roi, richtung: K.kam ? (x, y) => K.kam.richtung(x / K.s, y / K.s) : null });

// Läuft ca. 9× pro Sekunde: Bewegung beobachten; wenn es wieder ruhig ist, auswerten
function schritt() {
  if (!K.video || K.video.readyState < 2 || K.modus !== 'test' || !K.roi) return;
  const cur = bild();
  if (!K.prev) { K.prev = K.ref = K.leer = cur; return; }
  const bew = Erkennung.bewegung(K.prev, cur, PW, K.PH, E.schwelle, K.roi);
  K.prev = cur;
  if (bew > 0.0015) {
    if (!K.bewegt) status('Bewegung …');
    K.bewegt = true; K.ruhig = 0; K.ruheZaehler = 0;
    return;
  }
  K.ruhig++;
  if (K.bewegt && K.ruhig >= 3) { K.bewegt = false; auswerten(cur); return; }
  // Langsame Lichtänderungen ausgleichen: nach längerer Ruhe die Referenz auffrischen
  if (++K.ruheZaehler % 40 === 0 && Erkennung.analysiere(K.ref, cur, PW, K.PH, optionen()).status === 'nichts') K.ref = cur;
}

function auswerten(cur) {
  // Darts gezogen? Dann sieht das Bild wieder aus wie das leere Board
  if (K.imBoard.length) {
    const leer = Erkennung.analysiere(K.leer, cur, PW, K.PH, optionen());
    if (leer.status === 'nichts') {
      K.imBoard = []; K.korrektur = null; K.ref = K.leer = cur; K.maske = null;
      status('Board leer – bereit'); panel();
      return;
    }
  }
  const e = Erkennung.analysiere(K.ref, cur, PW, K.PH, optionen());
  K.maske = e.maske; K.maskeBild = null;
  if (e.status === 'nichts') { K.ref = cur; status(K.imBoard.length ? 'Bereit für den nächsten Dart' : 'Bereit – wirf einen Dart'); return; }
  if (e.status === 'zuviel') {
    K.ref = cur;
    if (!K.imBoard.length) K.leer = cur;
    status('Große Veränderung – Hand vor dem Board, Kamera bewegt oder Licht? Bei leerem Board „Board ist leer“ tippen.');
    return;
  }
  const tip = [e.spitze.x / K.s, e.spitze.y / K.s], flight = [e.spitze.flight.x / K.s, e.spitze.flight.y / K.s];
  const [bx, by] = Geo.anwenden(K.Hi2b, tip[0], tip[1]);
  const f = Geo.feld(bx, by);
  K.imBoard.push({ tip, flight, dart: f.dart, mm: [bx, by], draht: f.draht, perGeometrie: e.spitze.perGeometrie, bewertung: null });
  K.ref = cur;
  K.korrektur = null;
  status('Erkannt: ' + Dart.kurz(f.dart));
  if (E.ansage && window.Sprache) Sprache.sprich(Dart.sprech(f.dart));
  if (navigator.vibrate) navigator.vibrate(20);
  panel();
}

// ---------- Zeichnen ----------
function zeichnen() {
  K.raf = requestAnimationFrame(zeichnen);
  const c = K.ctx;
  if (!c || !K.vw) return;
  c.clearRect(0, 0, K.vw, K.vh);
  const px = K.vw / Math.max(1, K.overlay.clientWidth);    // 1 Bildschirmpixel in Videopixeln
  if (E.maske && K.maske && K.modus === 'test') {
    if (!K.maskeBild) {
      const m = document.createElement('canvas'); m.width = PW; m.height = K.PH;
      const mc = m.getContext('2d'), id = mc.createImageData(PW, K.PH);
      for (let i = 0; i < K.maske.length; i++) if (K.maske[i]) { id.data[i * 4] = 255; id.data[i * 4 + 1] = 40; id.data[i * 4 + 2] = 40; id.data[i * 4 + 3] = 170; }
      mc.putImageData(id, 0, 0); K.maskeBild = m;
    }
    c.drawImage(K.maskeBild, 0, 0, K.vw, K.vh);
  }
  if (K.linien) {
    c.strokeStyle = 'rgba(40, 255, 130, 0.75)'; c.lineWidth = 1.5 * px;
    for (const l of K.linien) { c.beginPath(); l.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
  }
  if (K.modus === 'kalibrieren') {
    K.punkte.forEach(([x, y], i) => {
      c.fillStyle = 'rgba(242, 179, 61, 0.9)'; c.beginPath(); c.arc(x, y, 7 * px, 0, 7); c.fill();
      c.fillStyle = '#000'; c.font = `bold ${11 * px}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(String(i + 1), x, y);
    });
  }
  for (const d of K.imBoard) {
    c.strokeStyle = d.bewertung === 'falsch' ? '#ff5a5f' : '#f2b33d'; c.lineWidth = 2.5 * px;
    c.beginPath(); c.moveTo(d.tip[0], d.tip[1]); c.lineTo(d.flight[0], d.flight[1]); c.stroke();
    c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(d.tip[0], d.tip[1], 5 * px, 0, 7); c.fill();
    c.font = `bold ${16 * px}px sans-serif`; c.textAlign = 'left'; c.textBaseline = 'bottom';
    c.lineWidth = 4 * px; c.strokeStyle = '#000'; c.strokeText(Dart.kurz(d.dart), d.tip[0] + 8 * px, d.tip[1] - 4 * px);
    c.fillText(Dart.kurz(d.dart), d.tip[0] + 8 * px, d.tip[1] - 4 * px);
  }
  // Lupe beim Kalibrieren
  if (K.lupe && K.video) {
    const g = 150 * px, q = 36 * px, [lx, ly] = K.lupe;
    c.save();
    c.beginPath(); c.rect(8 * px, 8 * px, g, g); c.clip();
    c.drawImage(K.video, lx - q / 2, ly - q / 2, q, q, 8 * px, 8 * px, g, g);
    if (K.linien) {
      const sk = g / q;
      c.strokeStyle = 'rgba(40, 255, 130, 0.9)'; c.lineWidth = 1 * px;
      for (const l of K.linien) { c.beginPath(); l.forEach(([x, y], i) => { const X = 8 * px + (x - lx + q / 2) * sk, Y = 8 * px + (y - ly + q / 2) * sk; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke(); }
    }
    c.restore();
    c.strokeStyle = '#fff'; c.lineWidth = 2 * px; c.strokeRect(8 * px, 8 * px, g, g);
    c.strokeStyle = '#ff3b3b'; c.beginPath();
    c.moveTo(8 * px + g / 2, 8 * px + g / 2 - 12 * px); c.lineTo(8 * px + g / 2, 8 * px + g / 2 + 12 * px);
    c.moveTo(8 * px + g / 2 - 12 * px, 8 * px + g / 2); c.lineTo(8 * px + g / 2 + 12 * px, 8 * px + g / 2); c.stroke();
  }
}

// ---------- Antippen und Ziehen beim Kalibrieren ----------
function videoPunkt(e) {
  const r = K.overlay.getBoundingClientRect();
  return [(e.clientX - r.left) / r.width * K.vw, (e.clientY - r.top) / r.height * K.vh];
}
function zeigerRunter(e) {
  if (K.modus !== 'kalibrieren' || !K.vw) return;
  const p = videoPunkt(e);
  const nah = K.vw * 0.05;
  K.ziehen = K.punkte.findIndex(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < nah);
  if (K.ziehen < 0 && K.punkte.length < 4) { K.punkte.push(p); K.ziehen = K.punkte.length - 1; }
  if (K.ziehen >= 0) { K.overlay.setPointerCapture(e.pointerId); K.lupe = p; e.preventDefault(); }
}
function zeigerBewegt(e) {
  if (K.ziehen < 0) return;
  const p = videoPunkt(e);
  K.punkte[K.ziehen] = p; K.lupe = p;
  if (K.punkte.length === 4) kalibrierungBerechnen();
}
function zeigerHoch() {
  if (K.ziehen < 0) return;
  K.ziehen = -1; K.lupe = null;
  kalibrierungBerechnen();
  panel();
}

// ---------- Foto speichern ----------
function foto() {
  if (!K.video || !K.vw) return;
  const c = document.createElement('canvas'); c.width = K.vw; c.height = K.vh;
  c.getContext('2d').drawImage(K.video, 0, 0);
  const url = c.toDataURL('image/jpeg', 0.92);
  const name = 'dart-board-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.jpg';
  const B = window.AndroidSpeech;
  if (B && B.bildSpeichern) { B.bildSpeichern(name, url.split(',')[1]); return; }
  const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  A.toast('Foto gespeichert');
}

// ---------- Aktionen ----------
Object.assign(A.AKTION, {
  kamStart: () => starten(),
  kamPunktWeg: () => { K.punkte.pop(); kalibrierungBerechnen(); panel(); },
  kamNeuKalib: () => { K.punkte = []; kalibrierungBerechnen(); panel(); },
  kamTesten: () => { if (K.punkte.length === 4 && K.Hi2b) { testStarten(); panel(); } },
  kamKalib: () => { K.modus = 'kalibrieren'; K.imBoard = []; K.korrektur = null; status('Kalibrieren'); panel(); },
  kamRichtig: () => { const d = K.imBoard[K.imBoard.length - 1]; if (!d || d.bewertung) return; d.bewertung = 'richtig'; E.zaehler.richtig++; sichern(); panel(); },
  kamFalsch: () => { K.korrektur = true; K.korrMult = 1; panel(); },
  kamKorrMult: v => { K.korrMult = Number(v); panel(); },
  kamKorrAbbr: () => { K.korrektur = null; panel(); },
  kamKorr: v => {
    const d = K.imBoard[K.imBoard.length - 1];
    if (!d) return;
    const s = Number(v);
    d.korrekt = Dart.neu(s, s === 0 ? 0 : (s === 25 ? 1 : K.korrMult));
    if (Dart.kurz(d.korrekt) === Dart.kurz(d.dart)) { d.bewertung = 'richtig'; E.zaehler.richtig++; }
    else { d.bewertung = 'falsch'; E.zaehler.falsch++; }
    K.korrektur = null; sichern(); panel();
  },
  kamVerpasst: () => { E.zaehler.verpasst++; sichern(); if (K.prev) K.ref = K.prev; A.toast('Als „nicht erkannt“ gezählt'); panel(); },
  kamLeer: () => { if (K.prev) { K.ref = K.leer = K.prev; } K.imBoard = []; K.korrektur = null; status('Board leer – bereit'); panel(); },
  kamFoto: () => foto(),
  kamZaehlerReset: () => { E.zaehler = { richtig: 0, falsch: 0, verpasst: 0 }; sichern(); panel(); }
});

document.addEventListener('change', e => {
  if (e.target.id === 'kamGeraet') { E.geraet = e.target.value; sichern(); stoppen(); starten(); return; }
  const k = e.target.dataset.ke;
  if (!k) return;
  E[k] = e.target.type === 'checkbox' ? e.target.checked : Number(e.target.value);
  K.maskeBild = null;
  sichern();
});
document.addEventListener('input', e => {
  if (e.target.dataset.ke === 'schwelle') { const el = document.getElementById('kamSchwelleWert'); if (el) el.textContent = e.target.value; }
});

// Für Tests: interner Zustand
window.__kamera = K;
})();
