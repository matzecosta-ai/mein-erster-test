// Kamera-Test (Beta): Bild einstellen (Zoom), Board kalibrieren, Darts per Vorher/Nachher-Vergleich
// erkennen, Trefferquote messen. Die Erkennung steckt in vision/erkennung.js und vision/geometrie.js.
//
// Koordinaten: Kalibrierpunkte, Homographie und Kamera-Lage beziehen sich immer auf das volle Videobild.
// Darauf liegen zwei Ausschnitte: „anz“ (was man sieht, digitaler Zoom) und „arb“ (was ausgewertet
// wird: nach dem Kalibrieren nur der Board-Bereich, in voller Auflösung).
(function () {
'use strict';
const { Dart, Geo, Erkennung, Ausrichten, Finden } = window.DC;
const A = window.DCApp;
const { esc } = A;
const KEY = 'dartcoach.v1.kamera';

function laden() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
const E = Object.assign({
  geraet: '', schwelle: 28,
  kalibs: {},                       // Kalibrierung je Ausrichtung: { hoch, quer }
  vorlage: null,                    // So sieht das leere Board aus (für automatisches Nachführen)
  zaehler: { richtig: 0, falsch: 0, verpasst: 0 }, ansage: true, maske: false,
  zoom: 1, zentrum: null,           // zoom: Kamera-Zoom (falls vorhanden) bzw. digitaler Zoom; zentrum: Bildmitte beim digitalen Zoom
  nurDigital: false,                // true: Kamera-Zoom des Geräts nicht benutzen
  autoAusschnitt: true,             // Bild automatisch auf das Board zuschneiden (bis man selbst zoomt)
  imSpiel: false,                   // Kamera im Spiel benutzen
  spielZaehler: { erkannt: 0, korrigiert: 0 },
  lern: []                          // Korrekturen aus dem Spiel (Position + richtiges Feld) für spätere Verbesserungen
}, laden());
// Ältere Versionen hatten nur eine Kalibrierung
if (E.kalib) { if (!E.kalibs.hoch && !E.kalibs.quer) E.kalibs[E.kalib.vh > E.kalib.vw ? 'hoch' : 'quer'] = Object.assign({ quelle: 'hand' }, E.kalib); delete E.kalib; }
const ausrichtung = (w, h) => h > w ? 'hoch' : 'quer';
function sichern() { try { localStorage.setItem(KEY, JSON.stringify(E)); } catch (e) { /* egal */ } }

const PW = 640;                     // Breite des Arbeitsbilds für die Bildverarbeitung
const DIGITAL_MAX = 5;
const K = {
  stream: null, track: null, video: null, cv: null, ctx: null, arbeit: null, actx: null,
  vw: 0, vh: 0, hwZoom: null, hwZoomGeraet: null, anz: null, arb: null, PH: 0, s: 1,
  punkte: [], Hi2b: null, Hb2i: null, kam: null, roi: null, linien: null,
  modus: 'aus', ref: null, leer: null, prev: null, ruhig: 0, bewegt: false, ruheZaehler: 0,
  imBoard: [], timer: null, raf: null, ziehen: -1, lupe: null, maske: null, maskeBild: null,
  korrektur: null, korrMult: 1, status: '', geraete: [], startet: false, quelle: 'hand', dreht: false,
  suchZiel: 'test', sucht: false, letzteSuche: 0, suchVersuche: 0, besteSuche: 0
};

// Das Video-Element bleibt die ganze Zeit bestehen (die Ansichten werden bei jedem Dart neu gezeichnet)
K.video = document.createElement('video');
K.video.id = 'kamVideo';
K.video.muted = true; K.video.playsInline = true; K.video.setAttribute('playsinline', '');
document.body.appendChild(K.video);

// ---------- Ansicht ----------
A.ANSICHTEN.kamera = () => A.kopf('Kamera-Test', 'Beta') + `
  <div class="inhalt kam">
    <div class="kam-bild" id="kamBild" hidden><canvas id="kamCanvas"></canvas></div>
    <div class="kam-status" id="kamStatus"></div>
    <div id="kamPanel"></div>
  </div>`;
A.NACH_RENDER.kamera = () => {
  K.cv = document.getElementById('kamCanvas');
  K.ctx = K.cv.getContext('2d');
  K.cv.addEventListener('pointerdown', zeigerRunter);
  K.cv.addEventListener('pointermove', zeigerBewegt);
  K.cv.addEventListener('pointerup', zeigerHoch);
  K.cv.addEventListener('pointercancel', zeigerHoch);
  if (K.stream) {
    K.video.srcObject = K.stream; K.video.play().catch(() => {});
    document.getElementById('kamBild').hidden = false;
    leinwandGroesse();
  }
  panel();
};
A.VERLASSEN.kamera = () => stoppen();
document.addEventListener('visibilitychange', () => {
  if (document.hidden && K.stream) { stoppen(); if (A.ansicht() === 'kamera') panel(); }
  if (!document.hidden && A.ansicht() === 'spiel' && E.imSpiel) A.render();
});

function quote() {
  const z = E.zaehler, n = z.richtig + z.falsch + z.verpasst;
  return { n, text: n ? `${z.richtig} von ${n} richtig (${Math.round(z.richtig / n * 100)} %) · ${z.falsch} falsch · ${z.verpasst} nicht erkannt` : 'Noch keine Würfe bewertet' };
}
function spielQuote() {
  const z = E.spielZaehler;
  return z.erkannt ? `${z.erkannt} Darts erkannt, ${z.korrigiert} korrigiert (${Math.round((z.erkannt - z.korrigiert) / z.erkannt * 100)} % richtig)` : '';
}
function status(t) { K.status = t; const el = document.getElementById('kamStatus'); if (el) el.textContent = t; }

function zoomRegler() {
  const hw = K.hwZoom;
  const min = hw ? hw.min : 1, max = hw ? hw.max : DIGITAL_MAX, schritt = hw ? (hw.step || 0.1) : 0.1;
  return `<div class="feld"><label>Zoom: <b id="kamZoomWert">${E.zoom.toFixed(1)}×</b> <span class="kam-klein">${hw ? '(Kamera-Zoom)' : '(digital, Ausschnitt in voller Auflösung)'}</span></label>
    <div class="zeile"><button class="knopf" data-a="kamZoomSchritt" data-v="-1">−</button><input type="range" min="${min}" max="${max}" step="${schritt}" value="${E.zoom}" data-ke="zoom"><button class="knopf" data-a="kamZoomSchritt" data-v="1">+</button></div></div>`;
}

function panel() {
  const el = document.getElementById('kamPanel');
  if (!el) return;
  status(K.status);
  if (K.modus === 'aus') {
    el.innerHTML = `
      <p>So testest du, wie gut die Kamera deine Darts erkennt:</p>
      <ol class="kam-liste">
        <li>Handy <b>fest</b> neben oder über dem Board befestigen (Halterung, Lichtring an), hoch oder quer.</li>
        <li>Kamera starten. Die App <b>sucht das Board selbst</b> (an den roten und grünen Ringen) und legt ein grünes Gitter darauf.</li>
        <li>Werfen. Die App erkennt jeden Dart, du tippst nur „Richtig“ oder „Falsch“.</li>
      </ol>
      <button class="knopf prim breit" data-a="kamStart">📷 Kamera starten</button>
      ${quote().n ? `<p class="kam-klein">Bisher: ${quote().text}</p>` : ''}
      ${spielQuote() ? `<p class="kam-klein">Im Spiel: ${spielQuote()}</p>` : ''}
      <p class="kam-klein">Im Spiel schaltest du die Kamera mit 📷 oben rechts ein – auch ohne vorher hier zu testen.</p>`;
    return;
  }
  if (K.modus === 'laden') { el.innerHTML = '<div class="kam-anweisung">Einen Moment …</div>'; return; }
  if (K.modus === 'suchen') {
    el.innerHTML = `<div class="kam-anweisung">🔍 Suche das Board …</div>
      <p class="kam-klein">Richte die Kamera so aus, dass das <b>ganze Board</b> im Bild ist – hoch oder quer ist egal. Gefunden wird es an den roten und grünen Ringen; du musst nichts antippen.</p>
      ${K.suchVersuche >= 3 ? `<p class="kam-klein">Klappt es nicht? Lichtring an, Board ganz im Bild und nicht zu schräg.${K.besteSuche > 0.15 ? ' Beste Übereinstimmung bisher: ' + Math.round(K.besteSuche * 100) + ' % (nötig: 50 %).' : ''}</p>` : ''}
      <div class="kacheln"><button class="knopf" data-a="kamEinstellen">🔍 Zoom</button><button class="knopf" data-a="kamZumKalib">Punkte selbst setzen</button></div>`;
    return;
  }
  const geraete = K.geraete.length > 1 ? `<div class="feld"><label>Kamera</label><select id="kamGeraet">${K.geraete.map((d, i) => `<option value="${esc(d.deviceId)}" ${d.deviceId === E.geraet ? 'selected' : ''}>${esc(d.label || 'Kamera ' + (i + 1))}</option>`).join('')}</select></div>` : '';
  if (K.modus === 'einstellen') {
    el.innerHTML = `<div class="kam-anweisung">Bild einstellen</div>
      <p class="kam-klein">Normalerweise nicht nötig. Ist das Board sehr klein im Bild, kannst du heranzoomen: mit dem Regler oder ${K.hwZoom ? '− / +' : '<b>zwei Fingern im Bild</b> (wie bei Fotos). Mit einem Finger verschiebst du das Bild, Antippen holt die Stelle in die Mitte'}.</p>
      ${zoomRegler()}
      ${K.hwZoomGeraet ? `<button class="knopf" data-a="kamZoomArt">${K.hwZoom ? 'Zoomt das Bild nicht? Digitalen Zoom benutzen' : 'Kamera-Zoom des Handys benutzen'}</button>` : ''}
      ${geraete}
      ${E.autoAusschnitt ? '' : '<button class="knopf" data-a="kamAuto">Bild wieder automatisch auf das Board zuschneiden</button>'}
      <button class="knopf prim breit" data-a="kamSuchen">Board automatisch suchen</button>
      <button class="knopf breit" style="margin-top:8px" data-a="kamZumKalib">Punkte selbst setzen</button>`;
    return;
  }
  if (K.modus === 'kalibrieren') {
    const n = K.punkte.length;
    el.innerHTML = n < 4
      ? `<div class="kam-anweisung">Tippe auf die Mitte von <b>${Geo.KALIB[n].name}</b> <span>(${n + 1} von 4)</span></div>
         <p class="kam-klein">Tipp: Finger gedrückt halten und schieben, die Lupe oben links hilft beim Zielen.</p>
         <div class="kacheln">${n ? '<button class="knopf" data-a="kamPunktWeg">↶ Punkt zurück</button>' : ''}<button class="knopf" data-a="kamEinstellen">🔍 Zoom ändern</button><button class="knopf" data-a="kamSuchen">Automatisch suchen</button></div>`
      : `<div class="kam-anweisung">Liegt das grüne Gitter genau auf den Drähten?</div>
         <p class="kam-klein">Wenn nicht: Punkte mit dem Finger verschieben, bis es passt. Je genauer, desto besser die Erkennung.</p>
         <div class="kacheln"><button class="knopf" data-a="kamNeuKalib">Neu antippen</button><button class="knopf prim" data-a="kamTesten">Passt – testen</button><button class="knopf" data-a="kamSuchen">Automatisch suchen</button></div>`;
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
  el.innerHTML = `${K.hwZoom ? '' : zoomRegler()}${karte}
    <div class="kam-runde">${K.imBoard.map(d => `<span class="${d.bewertung || ''}">${Dart.kurz(d.bewertung === 'falsch' ? d.korrekt : d.dart)}</span>`).join('') || '<span class="leer">noch keine Darts im Board</span>'}</div>
    <p class="kam-quote">${quote().text}</p>
    <div class="kacheln">
      <button class="knopf" data-a="kamVerpasst">Dart nicht erkannt</button>
      <button class="knopf" data-a="kamLeer">Board ist leer</button>
      <button class="knopf" data-a="kamFoto">📷 Foto speichern</button>
      <button class="knopf" data-a="kamSuchen">Board neu suchen</button>
      <button class="knopf" data-a="kamKalib">Punkte selbst setzen</button>
    </div>
    <button class="knopf breit" data-a="kamEinstellen">🔍 Zoom / Bildausschnitt ändern</button>
    <h2>Feineinstellung</h2>
    <div class="feld"><label>Empfindlichkeit: <span id="kamSchwelleWert">${E.schwelle}</span> (kleiner = empfindlicher)</label><input type="range" min="12" max="60" step="2" value="${E.schwelle}" data-ke="schwelle"></div>
    <label class="schalter"><div>Unterschiede rot zeigen<small>Was die Kamera als „neu“ erkennt</small></div><input type="checkbox" data-ke="maske" ${E.maske ? 'checked' : ''}></label>
    <label class="schalter"><div>Erkannte Felder ansagen</div><input type="checkbox" data-ke="ansage" ${E.ansage ? 'checked' : ''}></label>
    ${K.guete ? `<p class="kam-klein">Bildabgleich mit dem kalibrierten Board: ${Math.round(K.guete * 100)} %</p>` : ''}
    <p class="kam-klein">Ausgewertet wird ein Bereich von ${K.arb ? Math.round(K.arb.w) + ' × ' + Math.round(K.arb.h) : '–'} Kamerapixeln (Kamera: ${K.vw} × ${K.vh}).</p>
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
async function starten(ziel) {
  ziel = ziel || 'test';
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    A.toast('Kamera nicht verfügbar. Im Browser nur über https, in der App die Kamera-Erlaubnis geben.');
    if (ziel === 'spiel') { E.imSpiel = false; sichern(); A.render(); }
    return;
  }
  K.startet = true;
  try { await kameraOeffnen(ziel); } finally { K.startet = false; }
}
async function kameraOeffnen(ziel) {
  try {
    const video = E.geraet ? { deviceId: { exact: E.geraet } } : { facingMode: { ideal: 'environment' } };
    // Volle Auflösung: wichtig, damit nach dem Heranzoomen noch genug Details da sind
    video.width = { ideal: 1920 }; video.height = { ideal: 1080 };
    K.stream = await navigator.mediaDevices.getUserMedia({ video, audio: false });
  } catch (e) {
    if (E.geraet) { E.geraet = ''; sichern(); return kameraOeffnen(ziel); }
    A.toast('Kamera konnte nicht gestartet werden: ' + (e.name === 'NotAllowedError' ? 'keine Erlaubnis' : e.message));
    if (ziel === 'spiel') { E.imSpiel = false; sichern(); if (A.ansicht() === 'spiel') A.render(); }
    return;
  }
  // Ansicht inzwischen verlassen? Dann gleich wieder aus
  if (A.ansicht() !== (ziel === 'spiel' ? 'spiel' : 'kamera')) { K.stream.getTracks().forEach(t => t.stop()); K.stream = null; return; }
  try { K.geraete = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput'); } catch (e) { K.geraete = []; }
  K.track = K.stream.getVideoTracks()[0];
  const einst = K.track.getSettings ? K.track.getSettings() : {};
  if (einst.deviceId && !E.geraet) E.geraet = einst.deviceId;
  // Echter Kamera-Zoom, wenn das Gerät ihn anbietet
  const cap = K.track.getCapabilities ? K.track.getCapabilities() : {};
  K.hwZoomGeraet = cap.zoom && cap.zoom.max > cap.zoom.min ? { min: cap.zoom.min, max: cap.zoom.max, step: cap.zoom.step } : null;
  K.hwZoom = E.nurDigital ? null : K.hwZoomGeraet;
  if (K.hwZoom) {
    E.zoom = Math.min(K.hwZoom.max, Math.max(K.hwZoom.min, E.zoom));
    if (!await hwZoomSetzen(E.zoom)) { K.hwZoom = null; E.zoom = 1; }
  } else E.zoom = Math.min(DIGITAL_MAX, Math.max(1, E.zoom));

  K.video.srcObject = K.stream;
  const bildEl = document.getElementById('kamBild'); if (bildEl) bildEl.hidden = false;
  await new Promise(r => { if (K.video.readyState >= 1) r(); else K.video.onloadedmetadata = r; });
  try { await K.video.play(); } catch (e) { /* stumm, sollte gehen */ }
  K.timer = setInterval(schritt, 110);
  zeichnen();
  await einrichten(ziel);
}

const warte = ms => new Promise(r => setTimeout(r, ms));

// Bildformat übernehmen, passende Kalibrierung laden (oder aus der anderen Ausrichtung umrechnen) und
// automatisch an das aktuelle Bild anpassen. Läuft beim Start und wenn das Handy gedreht wird.
async function einrichten(ziel) {
  K.dreht = true;
  try { await einrichtenInnen(ziel); } finally { K.dreht = false; }
}
async function einrichtenInnen(ziel) {
  const zeigen = () => { if (ziel === 'spiel') { if (A.ansicht() === 'spiel') A.render(); } else panel(); };
  K.vw = K.video.videoWidth; K.vh = K.video.videoHeight;
  K.modus = 'laden'; K.prev = K.ref = K.leer = null; K.imBoard = []; K.korrektur = null; korrekturSchliessen();
  K.Hb2i = null;
  anzeigeSetzen();
  leinwandGroesse();
  const k = kalibLaden();
  K.punkte = k ? k.punkte : [];
  K.quelle = k ? k.quelle : 'hand';
  kalibrierungBerechnen(K.quelle);
  // Keine Kalibrierung für dieses Format: Board automatisch suchen
  if (K.punkte.length !== 4 || !K.Hi2b) { sucheStarten(ziel); zeigen(); return; }

  // Ein Moment, bis Belichtung und Fokus eingependelt sind, dann am Bild prüfen und nachführen
  status('Kalibrierung wird geprüft …');
  zeigen();
  await warte(700);
  if (!K.stream) return;
  const r = nachfuehren();
  // Nur umgerechnet und nicht am Bild prüfbar, oder das Board sieht anders aus: neu suchen
  if ((!r.ok && !r.ohne) || (r.ohne && K.quelle === 'abgeleitet')) { sucheStarten(ziel); zeigen(); return; }
  if (!E.vorlage) vorlageAufnehmen();
  let meldung = '';
  if (r.ok && k.quelle === 'abgeleitet') meldung = 'Kalibrierung automatisch auf ' + (ausrichtung(K.vw, K.vh) === 'hoch' ? 'Hochformat' : 'Querformat') + ' angepasst';
  else if (r.ok && r.bewegt > 1.5) meldung = 'Kalibrierung automatisch nachgeführt (Kamera leicht verschoben)';
  if (ziel === 'spiel') spielStarten(); else testStarten();
  if (meldung) status(meldung);
  zeigen();
}

// ---------- Board automatisch suchen ----------
function sucheStarten(ziel) {
  K.suchZiel = ziel;
  K.modus = 'suchen';
  K.punkte = []; K.Hi2b = K.Hb2i = K.kam = K.linien = null;
  K.suchVersuche = 0; K.besteSuche = 0; K.letzteSuche = 0;
  K.imBoard = []; K.korrektur = null;
  anzeigeSetzen();
  status('Suche das Board …');
}

// Ganzes Kamerabild oder Board-Bereich als RGBA-Ausschnitt (höchstens max Pixel lang)
function ausschnitt(radiusMm, max) {
  let x0 = 0, y0 = 0, x1 = K.vw, y1 = K.vh;
  if (radiusMm && K.Hb2i) {
    x0 = Infinity; y0 = Infinity; x1 = -Infinity; y1 = -Infinity;
    for (let k = 0; k < 48; k++) {
      const a = k / 48 * 2 * Math.PI;
      const [x, y] = Geo.anwenden(K.Hb2i, radiusMm * Math.cos(a), radiusMm * Math.sin(a));
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
    x1 = Math.min(K.vw, Math.ceil(x1)); y1 = Math.min(K.vh, Math.ceil(y1));
    if (x1 - x0 < 40 || y1 - y0 < 40) { x0 = 0; y0 = 0; x1 = K.vw; y1 = K.vh; }
  }
  const w = x1 - x0, h = y1 - y0, s = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas'); c.width = Math.round(w * s); c.height = Math.round(h * s);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(K.video, x0, y0, w, h, 0, 0, c.width, c.height);
  return { data: ctx.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height, x0, y0, s };
}

function suchTakt() {
  if (K.sucht || K.video.readyState < 2 || Date.now() - K.letzteSuche < 1200) return;
  K.sucht = true;
  try { boardSuchen(); } finally { K.sucht = false; K.letzteSuche = Date.now(); }
}

function boardSuchen() {
  const b = ausschnitt(0, 640);
  const r = Finden.suchen(b.data, b.w, b.h, b.x0, b.y0, b.s);
  K.suchVersuche++;
  K.besteSuche = Math.max(K.besteSuche, r ? r.guete : 0);
  if (!r || r.guete < 0.5) {
    status(K.suchVersuche < 3 ? 'Suche das Board …' : 'Board noch nicht gefunden – ganzes Board im Bild? Genug Licht?');
    if (A.ansicht() === 'kamera') panel();
    return;
  }
  // Gefunden: im Board-Bereich mit höherer Auflösung nachschärfen
  K.punkte = r.punkte; K.quelle = 'auto';
  kalibrierungBerechnen('auto');
  if (!K.Hb2i) return;
  const f = ausschnitt(240, 1000);
  const r2 = Finden.nachschaerfen(f.data, f.w, f.h, f.x0, f.y0, f.s, K.punkte);
  if (r2.guete >= r.guete - 0.05) { K.punkte = r2.punkte; kalibrierungBerechnen('auto'); }
  K.guete = Math.max(r.guete, r2.guete);
  vorlageAufnehmen();
  if (navigator.vibrate) navigator.vibrate([20, 60, 20]);
  if (K.suchZiel === 'spiel') { spielStarten(); status('Board gefunden ✓ – bereit'); if (A.ansicht() === 'spiel') A.render(); }
  else { testStarten(); status('Board gefunden ✓ – wirf einen Dart'); panel(); }
}

// Gespeicherte Kalibrierung für das aktuelle Bildformat; sonst aus der anderen Ausrichtung umrechnen
function kalibLaden() {
  const hier = ausrichtung(K.vw, K.vh), dort = hier === 'hoch' ? 'quer' : 'hoch';
  const passt = k => k && k.punkte && k.punkte.length === 4 && (!K.hwZoom || Math.abs((k.hwZoom || 1) - E.zoom) < 0.05);
  const k = E.kalibs[hier];
  if (passt(k)) {
    if (Math.abs(k.vw / k.vh - K.vw / K.vh) < 0.01) {
      const f = K.vw / k.vw;
      return { punkte: k.punkte.map(([x, y]) => [x * f, y * f]), quelle: k.quelle || 'hand' };
    }
    return { punkte: Ausrichten.umrechnen(k.punkte, k.vw, k.vh, K.vw, K.vh), quelle: 'abgeleitet' };
  }
  const o = E.kalibs[dort];
  if (passt(o)) return { punkte: Ausrichten.umrechnen(o.punkte, o.vw, o.vh, K.vw, K.vh), quelle: 'abgeleitet' };
  return null;
}

// Board-Bereich (mit Rand) als Graubild für das Nachführen
function bildFuerAusrichten() {
  const b = ausschnitt(270, 800);
  return { g: Erkennung.grau(b.data, b.w, b.h), w: b.w, h: b.h, x0: b.x0, y0: b.y0, s: b.s };
}

function vorlageLesen() {
  try {
    const v = Uint8Array.from(atob(E.vorlage), ch => ch.charCodeAt(0));
    return v.length === Ausrichten.RASTER.length / 2 ? v : null;
  } catch (e) { return null; }
}
function vorlageAufnehmen() {
  if (!K.Hb2i || K.punkte.length !== 4 || !K.vw) return;
  const v = Ausrichten.vorlage(bildFuerAusrichten(), K.punkte);
  let t = ''; for (let i = 0; i < v.length; i++) t += String.fromCharCode(v[i]);
  E.vorlage = btoa(t); sichern();
}

// Kalibrierpunkte an das aktuelle Bild anpassen. { ok, bewegt } oder { ohne: true } ohne Vorlage
function nachfuehren() {
  const v = E.vorlage ? vorlageLesen() : null;
  if (!v || K.punkte.length !== 4 || !K.Hb2i) return { ohne: true };
  const r = Ausrichten.verfeinern(bildFuerAusrichten(), K.punkte, v);
  K.guete = r.nachher;
  if (!(r.nachher >= 0.45)) return { ok: false, guete: r.nachher };
  const bewegt = Math.max(...r.punkte.map((p, i) => Math.hypot(p[0] - K.punkte[i][0], p[1] - K.punkte[i][1])));
  K.punkte = r.punkte;
  if (K.quelle === 'abgeleitet' || bewegt > 1.5) K.quelle = 'auto';
  kalibrierungBerechnen(K.quelle);
  return { ok: true, bewegt, guete: r.nachher };
}

// Handy gedreht (Bildformat hat sich geändert): alles für das neue Format neu einrichten
async function gedreht() {
  const ziel = K.modus === 'spiel' || (K.modus === 'suchen' && K.suchZiel === 'spiel') ? 'spiel' : 'test';
  if (ziel === 'spiel') A.toast('Handy gedreht – Kalibrierung wird angepasst');
  await einrichten(ziel);
}

// Kamera-Zoom setzen und prüfen, ob das Gerät ihn wirklich übernimmt (manche melden Zoom, setzen ihn aber nicht)
async function hwZoomSetzen(z) {
  try { await K.track.applyConstraints({ advanced: [{ zoom: z }] }); } catch (e) { return false; }
  const ist = K.track.getSettings ? K.track.getSettings().zoom : undefined;
  return typeof ist === 'number' && Math.abs(ist - z) < 0.11;
}
function aufDigitalUmschalten(meldung) {
  K.hwZoom = null;
  E.zoom = Math.min(DIGITAL_MAX, Math.max(1, E.zoom));
  if (meldung) A.toast(meldung);
  anzeigeSetzen();
}

function stoppen() {
  if (K.stream) K.stream.getTracks().forEach(t => t.stop());
  K.stream = null; K.track = null;
  clearInterval(K.timer); K.timer = null;
  cancelAnimationFrame(K.raf); K.raf = null;
  K.modus = 'aus'; K.prev = K.ref = K.leer = null; K.imBoard = []; K.korrektur = null;
  korrekturSchliessen();
  status('');
}

function leinwandGroesse() {
  if (!K.cv || !K.vw) return;
  const a = K.anz || { w: K.vw, h: K.vh };
  const b = K.modus === 'spiel' ? 720 : Math.min(1280, K.vw);
  const h = Math.round(b * a.h / a.w);
  if (K.cv.width !== b) K.cv.width = b;
  if (K.cv.height !== h) K.cv.height = h;
}

// Sichtbarer Ausschnitt (digitaler Zoom); beim Kamera-Zoom immer das ganze Bild.
// Im Spiel: quadratischer Ausschnitt um das Board.
function anzeigeSetzen() {
  anzeigeBerechnen();
  leinwandGroesse();
}
function anzeigeBerechnen() {
  if ((K.modus === 'spiel' || (K.modus === 'test' && E.autoAusschnitt)) && K.Hb2i) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let k = 0; k < 48; k++) {
      const a = k / 48 * 2 * Math.PI;
      const [x, y] = Geo.anwenden(K.Hb2i, 205 * Math.cos(a), 205 * Math.sin(a));
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
    const seite = Math.max(x1 - x0, y1 - y0);
    const w = Math.min(K.vw, seite), h = Math.min(K.vh, seite);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    K.anz = { x: Math.min(Math.max(0, cx - w / 2), K.vw - w), y: Math.min(Math.max(0, cy - h / 2), K.vh - h), w, h };
    return;
  }
  const z = K.hwZoom || E.autoAusschnitt ? 1 : E.zoom;
  const w = K.vw / z, h = K.vh / z;
  const [cx, cy] = E.zentrum && !K.hwZoom && !E.autoAusschnitt ? [E.zentrum[0] * K.vw, E.zentrum[1] * K.vh] : [K.vw / 2, K.vh / 2];
  K.anz = { x: Math.min(Math.max(0, cx - w / 2), K.vw - w), y: Math.min(Math.max(0, cy - h / 2), K.vh - h), w, h };
}

// Auswertungs-Ausschnitt: das Board (bis 23 cm um die Mitte) in voller Auflösung, sonst der sichtbare Bereich
function arbeitSetzen() {
  let r = K.anz ? Object.assign({}, K.anz) : { x: 0, y: 0, w: K.vw, h: K.vh };
  if (K.Hb2i) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let k = 0; k < 48; k++) {
      const a = k / 48 * 2 * Math.PI;
      const [x, y] = Geo.anwenden(K.Hb2i, 230 * Math.cos(a), 230 * Math.sin(a));
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(K.vw, x1); y1 = Math.min(K.vh, y1);
    if (x1 - x0 > 40 && y1 - y0 > 40) r = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  K.arb = r;
  K.s = PW / r.w;
  K.PH = Math.max(1, Math.round(r.h * K.s));
  K.arbeit = document.createElement('canvas'); K.arbeit.width = PW; K.arbeit.height = K.PH;
  K.actx = K.arbeit.getContext('2d', { willReadFrequently: true });
  K.prev = K.ref = K.leer = null; K.maske = null; K.maskeBild = null;
  K.roi = null;
  if (K.Hi2b) {
    const roi = new Uint8Array(PW * K.PH);
    for (let y = 0; y < K.PH; y++) for (let x = 0; x < PW; x++) {
      const [bx, by] = Geo.anwenden(K.Hi2b, r.x + x / K.s, r.y + y / K.s);
      if (bx * bx + by * by < 250 * 250) roi[y * PW + x] = 1;
    }
    K.roi = roi;
  }
}
// Arbeitsbild-Koordinaten <-> Videokoordinaten
const zuVideo = (x, y) => [K.arb.x + x / K.s, K.arb.y + y / K.s];

// quelle: 'hand' (angetippt), 'auto' (automatisch nachgeführt), 'abgeleitet' (nur umgerechnet).
// Ohne Angabe: der Nutzer hat die Punkte gerade geändert.
function kalibrierungBerechnen(quelle) {
  const vonHand = !quelle;
  K.Hi2b = K.Hb2i = K.kam = K.linien = null;
  if (K.punkte.length === 4) {
    K.Hi2b = Geo.homographie(K.punkte, Geo.KALIB.map(p => [p.x, p.y]));
    if (K.Hi2b) {
      K.Hb2i = Geo.invers(K.Hi2b);
      K.kam = Geo.kamera(K.Hb2i, K.vw, K.vh);
      K.linien = Geo.drahtLinien().map(l => l.map(([x, y]) => Geo.anwenden(K.Hb2i, x, y)));
      const hier = ausrichtung(K.vw, K.vh);
      if (vonHand) {
        K.quelle = 'hand';
        E.vorlage = null;                                   // wird nach dem Bestätigen neu aufgenommen
        delete E.kalibs[hier === 'hoch' ? 'quer' : 'hoch'];  // die andere Ausrichtung wird daraus neu berechnet
      }
      E.kalibs[hier] = { vw: K.vw, vh: K.vh, punkte: K.punkte, hwZoom: K.hwZoom ? E.zoom : 1, quelle: K.quelle };
      sichern();
    }
  }
}

function bild() {
  K.actx.drawImage(K.video, K.arb.x, K.arb.y, K.arb.w, K.arb.h, 0, 0, PW, K.PH);
  return Erkennung.grau(K.actx.getImageData(0, 0, PW, K.PH).data, PW, K.PH);
}

function spielStarten() {
  K.modus = 'spiel';
  K.imBoard = []; K.korrektur = null;
  arbeitSetzen();
  anzeigeSetzen();
  leinwandGroesse();
  status('Kamera bereit – Board sollte leer sein');
}

function testStarten() {
  K.modus = 'test';
  K.imBoard = []; K.korrektur = null;
  arbeitSetzen();
  anzeigeSetzen();                     // setzt auch Referenzbilder zurück (werden im nächsten Schritt aufgenommen)
  status('Bereit – wirf einen Dart');
}

const optionen = () => ({ schwelle: E.schwelle, roi: K.roi, richtung: K.kam ? (x, y) => K.kam.richtung(...zuVideo(x, y)) : null });

// Läuft ca. 9× pro Sekunde: Bewegung beobachten; wenn es wieder ruhig ist, auswerten
function schritt() {
  if (K.stream && K.vw && !K.dreht && K.video.videoWidth && (K.video.videoWidth !== K.vw || K.video.videoHeight !== K.vh)) { gedreht(); return; }
  if (K.modus === 'suchen') { suchTakt(); return; }
  if (!K.video || K.video.readyState < 2 || (K.modus !== 'test' && K.modus !== 'spiel') || !K.roi) return;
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
      korrekturSchliessen();
      status('Board leer – bereit'); panel();
      if (K.modus === 'spiel') A.kameraLeer();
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
  const tip = zuVideo(e.spitze.x, e.spitze.y), flight = zuVideo(e.spitze.flight.x, e.spitze.flight.y);
  const [bx, by] = Geo.anwenden(K.Hi2b, tip[0], tip[1]);
  const f = Geo.feld(bx, by);
  const eintrag = { tip, flight, dart: f.dart, mm: [bx, by], draht: f.draht, perGeometrie: e.spitze.perGeometrie, bewertung: null, idx: -1 };
  K.imBoard.push(eintrag);
  K.ref = cur;
  K.korrektur = null;
  status('Erkannt: ' + Dart.kurz(f.dart));
  if (K.modus === 'spiel') {
    // Ins Spiel eintragen; die Ansage macht das Spiel (Feld + Punkte)
    // Nummer schon vorher setzen: das Spiel zeichnet beim Eintragen die Leiste mit den Korrektur-Knöpfen neu
    eintrag.idx = A.S.laufend ? A.S.laufend.darts.length : -1;
    if (A.kameraWurf(f.dart, [bx, by]) < 0) eintrag.idx = -1;
    else { E.spielZaehler.erkannt++; sichern(); }
    return;
  }
  if (E.ansage && window.Sprache) Sprache.sprich(Dart.sprech(f.dart));
  if (navigator.vibrate) navigator.vibrate(20);
  panel();
}

// ---------- Zeichnen (Kamerabild + Einblendungen auf einer Leinwand) ----------
function zeichnen() {
  K.raf = requestAnimationFrame(zeichnen);
  const c = K.ctx, a = K.anz;
  if (!c || !K.vw || !a || K.video.readyState < 2) return;
  const d = K.cv.width / a.w;                                 // Videopixel -> Leinwandpixel
  const zuC = (x, y) => [(x - a.x) * d, (y - a.y) * d];
  const px = K.cv.width / Math.max(1, K.cv.clientWidth);     // 1 Bildschirmpixel in Leinwandpixeln
  c.drawImage(K.video, a.x, a.y, a.w, a.h, 0, 0, K.cv.width, K.cv.height);

  if (E.maske && K.maske && K.modus === 'test' && K.arb) {
    if (!K.maskeBild) {
      const m = document.createElement('canvas'); m.width = PW; m.height = K.PH;
      const mc = m.getContext('2d'), id = mc.createImageData(PW, K.PH);
      for (let i = 0; i < K.maske.length; i++) if (K.maske[i]) { id.data[i * 4] = 255; id.data[i * 4 + 1] = 40; id.data[i * 4 + 2] = 40; id.data[i * 4 + 3] = 170; }
      mc.putImageData(id, 0, 0); K.maskeBild = m;
    }
    const [mx, my] = zuC(K.arb.x, K.arb.y);
    c.drawImage(K.maskeBild, mx, my, K.arb.w * d, K.arb.h * d);
  }
  const linienZeichnen = (abb, breite) => {
    c.strokeStyle = 'rgba(40, 255, 130, 0.75)'; c.lineWidth = breite;
    for (const l of K.linien) { c.beginPath(); l.forEach(([x, y], i) => { const [X, Y] = abb(x, y); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.stroke(); }
  };
  if (K.linien && K.modus !== 'einstellen') {
    if (K.modus === 'spiel') c.globalAlpha = 0.35;
    linienZeichnen(zuC, 1.5 * px);
    c.globalAlpha = 1;
  }
  if (K.modus === 'test' && K.arb) {
    // Rahmen des ausgewerteten Bereichs
    const [x0, y0] = zuC(K.arb.x, K.arb.y);
    c.strokeStyle = 'rgba(242, 179, 61, 0.35)'; c.lineWidth = 1 * px; c.setLineDash([6 * px, 6 * px]);
    c.strokeRect(x0, y0, K.arb.w * d, K.arb.h * d); c.setLineDash([]);
  }
  if (K.modus === 'einstellen') {
    // Fadenkreuz in der Mitte als Zielhilfe
    c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.5 * px;
    const mx = K.cv.width / 2, my = K.cv.height / 2;
    c.beginPath(); c.moveTo(mx - 20 * px, my); c.lineTo(mx + 20 * px, my); c.moveTo(mx, my - 20 * px); c.lineTo(mx, my + 20 * px); c.stroke();
  }
  if (K.modus === 'kalibrieren') {
    K.punkte.forEach(([x, y], i) => {
      const [X, Y] = zuC(x, y);
      c.fillStyle = 'rgba(242, 179, 61, 0.9)'; c.beginPath(); c.arc(X, Y, 7 * px, 0, 7); c.fill();
      c.fillStyle = '#000'; c.font = `bold ${11 * px}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(String(i + 1), X, Y);
    });
  }
  for (const dt of K.imBoard) {
    const [tx, ty] = zuC(...dt.tip), [fx, fy] = zuC(...dt.flight);
    c.strokeStyle = dt.bewertung === 'falsch' ? '#ff5a5f' : '#f2b33d'; c.lineWidth = 2.5 * px;
    c.beginPath(); c.moveTo(tx, ty); c.lineTo(fx, fy); c.stroke();
    c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(tx, ty, 5 * px, 0, 7); c.fill();
    c.font = `bold ${16 * px}px sans-serif`; c.textAlign = 'left'; c.textBaseline = 'bottom';
    const txt = Dart.kurz(dt.bewertung === 'falsch' ? dt.korrekt : dt.dart);
    c.lineWidth = 4 * px; c.strokeStyle = '#000'; c.strokeText(txt, tx + 8 * px, ty - 4 * px);
    c.fillText(txt, tx + 8 * px, ty - 4 * px);
  }
  // Lupe beim Kalibrieren: zeigt die Umgebung des Fingers stark vergrößert
  if (K.lupe) {
    const g = 150 * px, q = 40 / d * px, [lx, ly] = K.lupe, o = 8 * px;
    c.save();
    c.beginPath(); c.rect(o, o, g, g); c.clip();
    c.drawImage(K.video, lx - q / 2, ly - q / 2, q, q, o, o, g, g);
    if (K.linien) linienZeichnen((x, y) => [o + (x - lx + q / 2) * g / q, o + (y - ly + q / 2) * g / q], 1 * px);
    c.restore();
    c.strokeStyle = '#fff'; c.lineWidth = 2 * px; c.strokeRect(o, o, g, g);
    c.strokeStyle = '#ff3b3b'; c.beginPath();
    c.moveTo(o + g / 2, o + g / 2 - 12 * px); c.lineTo(o + g / 2, o + g / 2 + 12 * px);
    c.moveTo(o + g / 2 - 12 * px, o + g / 2); c.lineTo(o + g / 2 + 12 * px, o + g / 2); c.stroke();
  }
}

// ---------- Antippen und Ziehen ----------
function videoPunkt(e) {
  const r = K.cv.getBoundingClientRect();
  return [K.anz.x + (e.clientX - r.left) / r.width * K.anz.w, K.anz.y + (e.clientY - r.top) / r.height * K.anz.h];
}
// Ein Finger: Kalibrierpunkt setzen/verschieben bzw. Bild verschieben; zwei Finger: zoomen (digital)
const finger = new Map();
let pinch = null, schieben = null, neuerPunkt = false;
function bildschirmAnteil(x, y) { const r = K.cv.getBoundingClientRect(); return [(x - r.left) / r.width, (y - r.top) / r.height]; }

// Der Nutzer zoomt oder verschiebt selbst: automatischen Zuschnitt beenden, Ausschnitt übernehmen
function manuell() {
  if (!E.autoAusschnitt) return;
  E.autoAusschnitt = false;
  if (!K.hwZoom && K.anz) {
    E.zoom = Math.round(Math.min(DIGITAL_MAX, Math.max(1, K.vw / K.anz.w)) * 100) / 100;
    E.zentrum = [(K.anz.x + K.anz.w / 2) / K.vw, (K.anz.y + K.anz.h / 2) / K.vh];
  }
  anzeigeSetzen();
}

function zeigerRunter(e) {
  if (!K.vw || !K.anz) return;
  finger.set(e.pointerId, [e.clientX, e.clientY]);
  try { K.cv.setPointerCapture(e.pointerId); } catch (err) { /* egal */ }
  e.preventDefault();
  if (finger.size === 2) {
    // Ein gerade gesetzter Punkt war der Anfang einer Zoom-Geste: wieder entfernen
    if (K.ziehen >= 0) { if (neuerPunkt) K.punkte.pop(); K.ziehen = -1; K.lupe = null; kalibrierungBerechnen(); panel(); }
    schieben = null;
    if (!K.hwZoom) {
      manuell();
      const [p1, p2] = [...finger.values()];
      const [fx, fy] = bildschirmAnteil((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2);
      pinch = { d0: Math.hypot(p1[0] - p2[0], p1[1] - p2[1]) || 1, z0: E.zoom, fest: [K.anz.x + fx * K.anz.w, K.anz.y + fy * K.anz.h] };
    }
    return;
  }
  if (finger.size > 2) return;
  const p = videoPunkt(e);
  if (K.modus === 'kalibrieren') {
    const nah = K.anz.w * 0.05;
    neuerPunkt = false;
    K.ziehen = K.punkte.findIndex(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < nah);
    if (K.ziehen < 0 && K.punkte.length < 4) { K.punkte.push(p); K.ziehen = K.punkte.length - 1; neuerPunkt = true; }
    if (K.ziehen >= 0) K.lupe = p;
    else if (!K.hwZoom) schieben = { x: e.clientX, y: e.clientY, anz: Object.assign({}, K.anz), bewegt: false, p };
    return;
  }
  if (!K.hwZoom && (K.modus === 'einstellen' || K.modus === 'test')) {
    schieben = { x: e.clientX, y: e.clientY, anz: Object.assign({}, K.anz), bewegt: false, p };
  }
}

function zeigerBewegt(e) {
  if (!finger.has(e.pointerId)) return;
  finger.set(e.pointerId, [e.clientX, e.clientY]);
  if (pinch && finger.size === 2) {
    const [p1, p2] = [...finger.values()];
    const [fx, fy] = bildschirmAnteil((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2);
    digitalZoom(pinch.z0 * Math.hypot(p1[0] - p2[0], p1[1] - p2[1]) / pinch.d0, pinch.fest, fx, fy);
    return;
  }
  if (schieben) {
    const r = K.cv.getBoundingClientRect();
    const dx = e.clientX - schieben.x, dy = e.clientY - schieben.y;
    if (!schieben.bewegt && Math.hypot(dx, dy) > 8) {
      schieben.bewegt = true;
      if (E.autoAusschnitt) { manuell(); schieben.anz = Object.assign({}, K.anz); }
    }
    if (!schieben.bewegt) return;
    const a = schieben.anz;
    E.zentrum = [(a.x + a.w / 2 - dx / r.width * a.w) / K.vw, (a.y + a.h / 2 - dy / r.height * a.h) / K.vh];
    anzeigeSetzen();
    return;
  }
  if (K.ziehen < 0) return;
  const p = videoPunkt(e);
  K.punkte[K.ziehen] = p; K.lupe = p;
  if (K.punkte.length === 4) kalibrierungBerechnen();
}

function zeigerHoch(e) {
  finger.delete(e.pointerId);
  if (pinch) { if (finger.size < 2) { pinch = null; sichern(); } return; }
  if (schieben) {
    // Nur angetippt (nicht geschoben): beim Einstellen diese Stelle in die Mitte holen
    if (!schieben.bewegt && K.modus === 'einstellen') { E.zentrum = [schieben.p[0] / K.vw, schieben.p[1] / K.vh]; anzeigeSetzen(); }
    schieben = null; sichern();
    return;
  }
  if (K.ziehen < 0) return;
  K.ziehen = -1; K.lupe = null; neuerPunkt = false;
  kalibrierungBerechnen();
  panel();
}

function zoomAnzeigen() {
  const w = document.getElementById('kamZoomWert'); if (w) w.textContent = E.zoom.toFixed(1) + '×';
  const r = document.querySelector('[data-ke="zoom"]'); if (r) r.value = E.zoom;
}

// Digitaler Zoom so, dass der Videopunkt „fest“ unter der Bildschirmstelle (Anteil fx, fy) bleibt
function digitalZoom(z, fest, fx, fy) {
  E.zoom = Math.round(Math.min(DIGITAL_MAX, Math.max(1, z)) * 100) / 100;
  const w = K.vw / E.zoom, h = K.vh / E.zoom;
  E.zentrum = [(fest[0] - fx * w + w / 2) / K.vw, (fest[1] - fy * h + h / 2) / K.vh];
  anzeigeSetzen();
  zoomAnzeigen();
}

async function zoomSetzen(z) {
  const hw = K.hwZoom;
  if (!hw) manuell();
  z = Math.round(Math.min(hw ? hw.max : DIGITAL_MAX, Math.max(hw ? hw.min : 1, z)) * 10) / 10;
  if (z === E.zoom) return;
  E.zoom = z; sichern();
  if (hw) {
    if (!await hwZoomSetzen(z)) {
      E.zoom = 1;
      aufDigitalUmschalten('Der Kamera-Zoom funktioniert auf diesem Gerät nicht – digitaler Zoom ist jetzt aktiv.');
      await zoomSetzen(z);
      panel();
      return;
    }
    // Kamera-Zoom verändert das Bild: vorhandene Kalibrierung passt nicht mehr
    if (K.punkte.length) { K.punkte = []; kalibrierungBerechnen(); A.toast('Zoom geändert – das Board wird danach neu gesucht'); }
  }
  anzeigeSetzen();
  zoomAnzeigen();
}

// ---------- Foto speichern (ganzes Kamerabild in voller Auflösung) ----------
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

// ---------- Kamera im Spiel ----------
A.HAKEN.kameraAn = () => E.imSpiel;
A.HAKEN.kopfKnopf = () => `<button class="ikon ${E.imSpiel ? 'kam-an' : 'aus'}" data-a="kamSpiel" aria-label="Kamera">📷</button>`;
A.HAKEN.brett = () => `<canvas id="kamCanvas"></canvas>${K.stream ? '' : '<div class="kam-start">Kamera startet …</div>'}`;
A.HAKEN.leiste = sp => {
  const n = sp.darts.length;
  const chips = K.imBoard.filter(d => d.idx >= 0 && d.idx < n).map(d => {
    const i = K.imBoard.indexOf(d);
    return `<button class="${d.bewertung === 'falsch' ? 'falsch' : ''}" data-a="kamSpielKorr" data-v="${i}">${Dart.kurz(d.bewertung === 'falsch' ? d.korrekt : d.dart)}</button>`;
  }).join('');
  return `<div class="kam-leiste"><div class="kam-status" id="kamStatus">${esc(K.status)}</div>
    ${chips ? `<div class="kam-chips"><small>Falsch erkannt? Antippen:</small>${chips}</div>` : ''}</div>`;
};
A.NACH_RENDER.spiel = () => {
  if (!E.imSpiel) return;
  const cv = document.getElementById('kamCanvas');
  if (cv) { K.cv = cv; K.ctx = cv.getContext('2d'); leinwandGroesse(); }
  if (!K.stream && !K.startet) starten('spiel');
};
A.VERLASSEN.spiel = () => { if (K.stream) stoppen(); };

function korrekturSchliessen() {
  const el = document.getElementById('kamKorr');
  if (el) el.remove();
  if (K.modus === 'spiel') K.korrektur = null;
}
function korrekturZeigen() {
  if (K.modus !== 'spiel') { panel(); return; }
  let el = document.getElementById('kamKorr');
  if (!el) { el = document.createElement('div'); el.id = 'kamKorr'; document.body.appendChild(el); }
  const d = K.imBoard[K.korrektur.i];
  el.innerHTML = `<div class="box">${korrekturPad().replace('Was war es wirklich?', `Erkannt: <b style="display:inline;font-size:1rem">${Dart.kurz(d.dart)}</b> – was war es wirklich?`)}</div>`;
}

// ---------- Aktionen ----------
Object.assign(A.AKTION, {
  kamStart: () => starten('test'),
  kamEinstellen: () => { K.modus = 'einstellen'; K.imBoard = []; K.korrektur = null; anzeigeSetzen(); status(''); panel(); },
  kamZumKalib: () => { K.modus = 'kalibrieren'; anzeigeSetzen(); status('Kalibrieren'); panel(); },
  kamSuchen: () => { sucheStarten('test'); panel(); },
  kamAuto: () => { E.autoAusschnitt = true; E.zentrum = null; if (!K.hwZoom) E.zoom = 1; sichern(); anzeigeSetzen(); panel(); },
  kamZoomArt: async () => {
    E.nurDigital = !!K.hwZoom; sichern();
    if (K.hwZoom) { await hwZoomSetzen(K.hwZoom.min); E.zoom = 1; aufDigitalUmschalten(); }
    else { K.hwZoom = K.hwZoomGeraet; E.zoom = K.hwZoom.min; E.zentrum = null; await hwZoomSetzen(E.zoom); anzeigeSetzen(); }
    if (K.punkte.length) { K.punkte = []; kalibrierungBerechnen(); A.toast('Zoom-Art geändert – das Board wird danach neu gesucht'); }
    panel();
  },
  kamZoomSchritt: v => zoomSetzen(E.zoom + Number(v) * (K.hwZoom ? Math.max(K.hwZoom.step || 0.1, (K.hwZoom.max - K.hwZoom.min) / 20) : 0.25)),
  kamPunktWeg: () => { K.punkte.pop(); kalibrierungBerechnen(); panel(); },
  kamNeuKalib: () => { K.punkte = []; kalibrierungBerechnen(); panel(); },
  kamTesten: () => {
    if (K.punkte.length !== 4 || !K.Hi2b) return;
    if (K.quelle !== 'hand') { K.quelle = 'hand'; kalibrierungBerechnen('hand'); }   // vom Nutzer bestätigt
    if (!E.vorlage) vorlageAufnehmen();
    testStarten(); panel();
  },
  kamKalib: () => { K.modus = 'kalibrieren'; K.imBoard = []; K.korrektur = null; anzeigeSetzen(); status('Kalibrieren'); panel(); },
  kamRichtig: () => { const d = K.imBoard[K.imBoard.length - 1]; if (!d || d.bewertung) return; d.bewertung = 'richtig'; E.zaehler.richtig++; sichern(); panel(); },
  kamFalsch: () => { K.korrektur = true; K.korrMult = 1; panel(); },
  kamKorrMult: v => { K.korrMult = Number(v); korrekturZeigen(); },
  kamKorrAbbr: () => { K.korrektur = null; korrekturSchliessen(); panel(); },
  kamSpiel: async () => {
    if (E.imSpiel) { E.imSpiel = false; sichern(); stoppen(); A.render(); return; }
    E.imSpiel = true; sichern();
    A.toast('Kamera an – bitte vorher die Darts aus dem Board ziehen');
    A.render();
  },
  kamSpielKorr: v => { K.korrektur = { i: Number(v) }; K.korrMult = 1; korrekturZeigen(); },
  kamKorr: v => {
    if (K.modus === 'spiel' && K.korrektur) {
      const d = K.imBoard[K.korrektur.i], s = Number(v);
      korrekturSchliessen();
      if (!d) return;
      const neu = Dart.neu(s, s === 0 ? 0 : (s === 25 ? 1 : K.korrMult));
      if (Dart.kurz(neu) === Dart.kurz(d.bewertung === 'falsch' ? d.korrekt : d.dart)) return;
      if (d.bewertung !== 'falsch') E.spielZaehler.korrigiert++;
      d.korrekt = neu;
      d.bewertung = Dart.kurz(neu) === Dart.kurz(d.dart) ? null : 'falsch';
      if (!d.bewertung) E.spielZaehler.korrigiert--;
      E.lern.push({ mm: d.mm.map(v => Math.round(v * 10) / 10), erkannt: Dart.kurz(d.dart), richtig: Dart.kurz(neu), zeit: Date.now() });
      if (E.lern.length > 300) E.lern.splice(0, E.lern.length - 300);
      sichern();
      A.ersetzeDart(d.idx, neu);
      return;
    }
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
  if (e.target.id === 'kamGeraet') { E.geraet = e.target.value; E.kalibs = {}; E.vorlage = null; sichern(); stoppen(); starten('test'); return; }
  const k = e.target.dataset.ke;
  if (!k || k === 'zoom') return;
  E[k] = e.target.type === 'checkbox' ? e.target.checked : Number(e.target.value);
  K.maskeBild = null;
  sichern();
});
document.addEventListener('input', e => {
  if (e.target.dataset.ke === 'schwelle') { const el = document.getElementById('kamSchwelleWert'); if (el) el.textContent = e.target.value; }
  if (e.target.dataset.ke === 'zoom') zoomSetzen(Number(e.target.value));
});

// Für Tests: interner Zustand
window.__kamera = K;
window.__kameraEinst = E;
})();
