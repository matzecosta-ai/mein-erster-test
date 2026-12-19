// Oberfläche: Start, Spiel einrichten, Spielen, Spielende, Spieler, Statistik, Einstellungen.
(function () {
'use strict';
const { Dart, Spiel, Ansage, Statistik, Sprachparser } = window.DC;
const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const neueId = () => 'p' + Spiel.neueId();

// ---------- Speicher (localStorage) ----------
const KEY = 'dartcoach.v1.';
function laden(k, d) { try { const v = JSON.parse(localStorage.getItem(KEY + k)); return v === null || v === undefined ? d : v; } catch (e) { return d; } }
function sichern(k) { try { localStorage.setItem(KEY + k, JSON.stringify(S[k])); } catch (e) { toast('Speichern fehlgeschlagen (Speicher voll?)'); } }

const STANDARD_OPT = { x01: { start: 501, ein: 'einfach', aus: 'doppel', legs: 1 }, cricket: { variante: 'standard', legs: 1, runden: 0 }, atc: { sprung: false, bull: true }, bobs27: { ausscheiden: true } };
const S = {
  spieler: laden('spieler', []),
  spiele: laden('spiele', []),
  laufend: laden('laufend', null),
  einst: Object.assign({ ton: true, tempo: 1, stimme: '', rest: 'finish', weg: true, mikro: true, wach: true }, laden('einst', {})),
  setup: laden('setup', null)
};
if (!S.setup || !S.setup.opt) S.setup = { modus: 'x01', opt: {}, auswahl: [] };
for (const m in STANDARD_OPT) S.setup.opt[m] = Object.assign({}, STANDARD_OPT[m], S.setup.opt[m] || {});
Sprache.einstellen(S.einst);

// ---------- Kleine Helfer ----------
let toastTimer;
function toast(t) {
  const el = document.getElementById('toast');
  el.textContent = t; el.classList.add('an');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('an'), 2600);
}
function flash(t, art) {
  const el = document.getElementById('flash');
  el.innerHTML = `<div class="${art || ''}">${esc(t)}</div>`;
  setTimeout(() => { if (el.firstChild && el.firstChild.textContent === t) el.innerHTML = ''; }, 1500);
}
function modal(html, knoepfe) {
  return new Promise(fertig => {
    const m = document.getElementById('modal');
    m.innerHTML = `<div class="box">${html}<div class="knoepfe">${knoepfe.map((k, i) => `<button class="knopf ${k.art || ''}" data-i="${i}">${esc(k.t)}</button>`).join('')}</div></div>`;
    m.hidden = false;
    const inp = m.querySelector('input');
    if (inp) { inp.focus(); inp.addEventListener('keydown', e => { if (e.key === 'Enter') schliesse(knoepfe.length - 1); }); }
    function schliesse(i) {
      const wert = inp ? inp.value : (m.querySelector('textarea') || {}).value;
      m.hidden = true; m.innerHTML = '';
      fertig({ knopf: i, wert });
    }
    m.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => {
      const k = knoepfe[+b.dataset.i];
      if (k.klick) { k.klick(m); return; }
      schliesse(+b.dataset.i);
    }));
  });
}
const frage = async (text, ja) => (await modal(`<p>${esc(text)}</p>`, [{ t: 'Abbrechen' }, { t: ja || 'OK', art: 'rot' }])).knopf === 1;
async function eingabe(text, wert) {
  const r = await modal(`<p>${esc(text)}</p><input maxlength="24" value="${esc(wert || '')}">`, [{ t: 'Abbrechen' }, { t: 'OK', art: 'prim' }]);
  return r.knopf === 1 ? (r.wert || '').trim() : null;
}
const datum = t => new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: '2-digit' }) + ' ' + new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
const spielerName = id => (S.spieler.find(p => p.id === id) || {}).name;

const DARTBOARD_LOGO = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#111"/><circle cx="50" cy="50" r="40" fill="#c8262c"/><circle cx="50" cy="50" r="36" fill="#efe3c2"/><circle cx="50" cy="50" r="24" fill="#1d8a4a"/><circle cx="50" cy="50" r="20" fill="#1b1b1b"/><circle cx="50" cy="50" r="8" fill="#1d8a4a"/><circle cx="50" cy="50" r="4" fill="#c8262c"/><path d="M50 50 L86 16" stroke="#f2b33d" stroke-width="3.5" stroke-linecap="round"/><path d="M80 14 l10 -6 l-2 10 z" fill="#f2b33d"/></svg>`;

// ---------- Navigation ----------
let ansicht = 'start';
const stapel = [];
// Ansichten können beim Verlassen aufräumen (z. B. Kamera ausschalten) und nach dem Zeichnen starten
const VERLASSEN = {}, NACH_RENDER = {};
function zeige(v, ohneStapel) {
  if (!ohneStapel && v !== ansicht) stapel.push(ansicht);
  if (v !== ansicht && VERLASSEN[ansicht]) VERLASSEN[ansicht]();
  ansicht = v;
  if (v !== 'spiel') sperreLoesen();
  render();
  window.scrollTo(0, 0);
}
function zurueck() {
  const m = document.getElementById('modal');
  if (!m.hidden) { m.hidden = true; m.innerHTML = ''; return true; }
  if (ansicht === 'start') return false;
  if (ansicht === 'spiel' || ansicht === 'ende') { stapel.length = 0; zeige('start', true); return true; }
  zeige(stapel.pop() || 'start', true);
  return true;
}
window.appBack = zurueck;

function kopf(titel, unter, rechts) {
  return `<div class="kopf"><button class="ikon" data-a="zurueck" aria-label="Zurück">←</button><h1>${esc(titel)}${unter ? `<span class="unter">${esc(unter)}</span>` : ''}</h1>${rechts || ''}</div>`;
}

const ANSICHTEN = {};
function render() { app.innerHTML = ANSICHTEN[ansicht](); if (NACH_RENDER[ansicht]) NACH_RENDER[ansicht](); }

// ---------- Startseite ----------
ANSICHTEN.start = () => {
  const lauf = S.laufend && !Spiel.zustand(S.laufend).fertig ? S.laufend : null;
  return `<div class="inhalt">
    <div class="logo">${DARTBOARD_LOGO}<h1>Dart-Coach</h1><p>Zählen · Trainieren · Statistik</p></div>
    <div class="menue">
      ${lauf ? `<button class="gross haupt" data-a="fortsetzen"><span class="i">▶</span><div>Spiel fortsetzen<small>${esc(Spiel.beschreibung(lauf))} · ${esc(lauf.spieler.map(p => p.name).join(', '))}</small></div></button>` : ''}
      <button class="gross ${lauf ? '' : 'haupt'}" data-a="zu" data-v="neu"><span class="i">🎯</span><div>Neues Spiel<small>X01, Cricket, Training</small></div></button>
      <button class="gross" data-a="zu" data-v="spielerListe"><span class="i">👥</span><div>Spieler<small>${S.spieler.length} angelegt</small></div></button>
      <button class="gross" data-a="zu" data-v="statistik"><span class="i">📊</span><div>Statistik<small>${S.spiele.length} Spiele gespeichert</small></div></button>
      <button class="gross" data-a="zu" data-v="kamera"><span class="i">📷</span><div>Kamera-Test <small>Beta: Darts per Kamera erkennen und Trefferquote messen</small></div></button>
      <button class="gross" data-a="zu" data-v="einstellungen"><span class="i">⚙️</span><div>Einstellungen<small>Sprachausgabe, Spracheingabe, Daten</small></div></button>
    </div></div>`;
};

// ---------- Neues Spiel ----------
const MODUS_INFO = {
  x01: ['X01', '301 · 501 · 701'], cricket: ['Cricket', 'Standard · Cut-Throat'],
  atc: ['Around the Clock', 'Training: 1 bis 20'], bobs27: ["Bob's 27", 'Training: Doppel']
};
function seg(k, werte, aktuell) {
  return `<div class="seg">${werte.map(([v, t]) => `<button data-a="opt" data-k="${k}" data-v="${v}" class="${String(aktuell) === String(v) ? 'an' : ''}">${t}</button>`).join('')}</div>`;
}
const feld = (label, inhalt) => `<div class="feld"><label>${label}</label>${inhalt}</div>`;
const LEGS = [[1, '1'], [2, '2'], [3, '3'], [4, '4'], [5, '5'], [7, '7']];
const JANEIN = [['true', 'Ja'], ['false', 'Nein']];

ANSICHTEN.neu = () => {
  const m = S.setup.modus, o = S.setup.opt[m];
  let opts = '';
  if (m === 'x01') opts = feld('Startpunkte', seg('start', [[301, '301'], [501, '501'], [701, '701'], [170, '170'], [121, '121']], o.start))
    + feld('Check-In', seg('ein', [['einfach', 'Single'], ['doppel', 'Double'], ['master', 'Master']], o.ein))
    + feld('Check-Out', seg('aus', [['doppel', 'Double'], ['master', 'Master'], ['einfach', 'Single']], o.aus))
    + feld('Legs zum Sieg (First to)', seg('legs', LEGS, o.legs));
  if (m === 'cricket') opts = feld('Variante', seg('variante', [['standard', 'Standard'], ['cutthroat', 'Cut-Throat']], o.variante))
    + feld('Rundenlimit', seg('runden', [[0, 'ohne'], [10, '10'], [15, '15'], [20, '20']], o.runden))
    + feld('Legs zum Sieg (First to)', seg('legs', LEGS, o.legs));
  if (m === 'atc') opts = feld('Bull am Ende', seg('bull', JANEIN, o.bull)) + feld('Doppel / Triple springen weiter', seg('sprung', JANEIN, o.sprung));
  if (m === 'bobs27') opts = feld('Ausscheiden bei 0 Punkten', seg('ausscheiden', JANEIN, o.ausscheiden));

  const ausw = S.setup.auswahl.filter(id => S.spieler.some(p => p.id === id));
  const chips = S.spieler.map(p => {
    const nr = ausw.indexOf(p.id);
    return `<button class="chip ${nr >= 0 ? 'an' : ''}" data-a="waehle" data-v="${p.id}">${nr >= 0 ? `<span class="nr">${nr + 1}</span>` : ''}${esc(p.name)}</button>`;
  }).join('');
  return kopf('Neues Spiel') + `<div class="inhalt">
    <h2>Spielmodus</h2>
    <div class="kacheln">${Object.keys(MODUS_INFO).map(k => `<button class="kachel ${k === m ? 'an' : ''}" data-a="modus" data-v="${k}"><b>${MODUS_INFO[k][0]}</b><small>${MODUS_INFO[k][1]}</small></button>`).join('')}</div>
    <h2>Einstellungen</h2>${opts}
    <h2>Spieler (Reihenfolge = Antippen)</h2>
    <div class="chips">${chips || '<span class="leise">Noch keine Spieler. Lege unten einen an.</span>'}</div>
    <div class="zeile" style="margin-top:10px"><input id="neuerName" placeholder="Neuer Spieler" maxlength="24"><button class="knopf" data-a="spielerNeu">Hinzufügen</button></div>
    ${ausw.length > 1 ? `<div style="margin-top:10px"><button class="knopf" data-a="mischen">🔀 Reihenfolge mischen</button></div>` : ''}
    <button class="knopf prim breit" data-a="starten" ${ausw.length ? '' : 'disabled'}>Spiel starten${ausw.length ? ' (' + ausw.length + ' Spieler)' : ''}</button>
  </div>`;
};

function spielerAnlegen(name) {
  name = (name || '').trim();
  if (!name) return null;
  if (S.spieler.some(p => p.name.toLowerCase() === name.toLowerCase())) { toast('Den Namen gibt es schon'); return null; }
  const p = { id: neueId(), name };
  S.spieler.push(p); sichern('spieler');
  return p;
}

function starten(modus, opt, spielerListe) {
  S.laufend = Spiel.neu(modus, opt, spielerListe);
  sichern('laufend');
  letzteAufnahme = null; mult = 1; vollesPad = false;
  stapel.length = 0; stapel.push('start');
  ansicht = 'spiel'; render();
  sperreHolen();
  const z = Spiel.zustand(S.laufend);
  if (S.einst.ton) Sprache.sprich(ersteAnsage(S.laufend, z));
}
function ersteAnsage(sp, z) {
  const name = sp.spieler[z.dran].name;
  if (sp.modus === 'x01') return `${Spiel.beschreibung(sp)}. Game on! ${name} wirft an.`;
  if (sp.modus === 'cricket') return `Cricket. Game on! ${name} beginnt.`;
  if (sp.modus === 'atc') return `Around the Clock. ${sp.spieler.length > 1 ? name + ', ' : ''}Ziel 1.`;
  return `Bob's 27. ${sp.spieler.length > 1 ? name + ', ' : ''}Doppel 1.`;
}

// ---------- Spielen ----------
let mult = 1, vollesPad = false, letzteAufnahme = null, hoertZu = false, padOffen = false;
// Erweiterungen (Kamera) können sich hier einklinken
const HAKEN = {};
const kameraAn = () => !!(HAKEN.kameraAn && HAKEN.kameraAn());

ANSICHTEN.spiel = () => {
  const sp = S.laufend;
  if (!sp) return ANSICHTEN.start();
  const z = Spiel.zustand(sp);
  const M = Spiel.MODI[sp.modus];
  const legInfo = z.leg > 1 || (sp.optionen.legs || 1) > 1 ? ' · Leg ' + z.leg : '';
  const rechts = `${HAKEN.kopfKnopf ? HAKEN.kopfKnopf() : ''}<button class="ikon ${S.einst.ton ? '' : 'aus'}" data-a="ton" aria-label="Ton">${S.einst.ton ? '🔊' : '🔇'}</button><button class="ikon" data-a="menue" aria-label="Menü">⋯</button>`;
  const kam = kameraAn();
  return `<div class="spiel modus-${sp.modus} ${kam ? 'mit-kamera' : ''}">${kopf(M.name, (M.name === 'X01' ? Spiel.beschreibung(sp) : M.beschreibung(sp.optionen)) + legInfo, rechts)}
    <div class="brett">${kam && HAKEN.brett ? HAKEN.brett() : brettSvg(sp, z)}</div>
    ${tafel(sp, z)}
    ${sp.modus === 'cricket' ? '' : querTafel(sp, z)}
    ${aufnahmeZeile(sp, z)}
    <div class="tipp">${tippZeile(sp, z)}</div>
    ${kam && HAKEN.leiste ? HAKEN.leiste(sp, z) : ''}
    ${pad(sp, z)}</div>`;
};

// Dartscheibe mit den Darts der laufenden Aufnahme (ohne Kamera: an der Feldmitte bzw. an der echten Stelle)
function brettSvg(sp, z) {
  const marken = z.aufnahme.map((d, k) => {
    if (!d.s) return '';
    let [x, y] = d.x !== undefined ? [d.x, d.y] : DC.Geo.feldMitte(d);
    if (d.x === undefined) {
      // Gleiche Felder leicht versetzen, damit man alle Darts sieht
      const gleich = z.aufnahme.slice(0, k).filter(e => e.s === d.s && e.m === d.m).length;
      if (gleich) { const a = gleich * 2.1; x += 9 * Math.cos(a); y += 9 * Math.sin(a); }
    }
    return `<g class="marke"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="#f2b33d" stroke="#000" stroke-width="2.5"/><text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="11" font-weight="800" fill="#000">${k + 1}</text></g>`;
  }).join('');
  return Board.svg().replace('</svg>', marken + '</svg>');
}

// Werte eines Spielers für die Tafeln
function spielerInfo(sp, z, i) {
  const st = z.stats[i];
  let zahl = '', mini = '', extra = '';
  if (sp.modus === 'x01') {
    zahl = z.rest[i];
    const l = z.letzte[i];
    mini = `Ø ${Statistik.schnitt(st.punkte, st.darts).toFixed(1)}${l ? ' · Letzte: ' + (l.bust ? 'Bust' : l.punkte) : ''}`;
  } else if (sp.modus === 'atc') {
    const ziel = DC.ATC.ziel(z, i);
    zahl = ziel === 25 ? 'Bull' : ziel;
    extra = `<div class="balken"><i style="width:${Math.round(z.pos[i] / z.liste.length * 100)}%"></i></div>`;
    mini = `${st.darts} Darts · ${st.hits} Treffer`;
  } else if (sp.modus === 'bobs27') {
    zahl = z.score[i];
    const ziel = DC.Bobs27.ziel(z, i);
    mini = z.raus[i] ? 'ausgeschieden' : z.durch[i] ? 'fertig' : `Ziel ${ziel === 25 ? 'Bull' : 'D' + ziel} · Runde ${z.runde[i] + 1}/21`;
  }
  return { zahl, mini, extra, raus: !!(z.raus && z.raus[i]) };
}

// Querformat: wer dran ist, steht groß oben, darunter die anderen in Wurfreihenfolge
function querTafel(sp, z) {
  const n = sp.spieler.length, i0 = z.dran;
  const jetzt = spielerInfo(sp, z, i0);
  let danach = '';
  for (let k = 1; k < n; k++) {
    const i = (i0 + k) % n, w = spielerInfo(sp, z, i);
    danach += `<div class="folgt ${w.raus ? 'raus' : ''}"><span class="nr">${k === 1 ? 'Als Nächstes' : k + '.'}</span><span class="nm">${esc(sp.spieler[i].name)} ${legsPunkte(sp, z, i)}</span><b>${w.zahl}</b></div>`;
  }
  return `<div class="tafel quer"><div class="jetzt"><div class="name"><span>${esc(sp.spieler[i0].name)}</span>${legsPunkte(sp, z, i0)}</div>
    <div class="riesig">${jetzt.zahl}</div>${jetzt.extra}<div class="mini">${jetzt.mini}</div></div>${danach}</div>`;
}

function legsPunkte(sp, z, i) {
  const ziel = sp.optionen.legs || 1;
  if (ziel <= 1) return '';
  return `<span class="legs">${'●'.repeat(z.legs[i])}${'○'.repeat(Math.max(0, ziel - z.legs[i]))}</span>`;
}

function tafel(sp, z) {
  if (sp.modus === 'cricket') return cricketTafel(sp, z);
  const viele = sp.spieler.length > 4;
  return `<div class="tafel hoch ${viele ? 'viele' : ''}">${sp.spieler.map((p, i) => {
    const { zahl, mini, extra } = spielerInfo(sp, z, i);
    const raus = (z.raus && z.raus[i]) ? 'raus' : '';
    return `<div class="sp ${i === z.dran ? 'dran' : ''} ${raus}"><div class="name"><span>${esc(p.name)}</span>${legsPunkte(sp, z, i)}</div>
      <div class="gross-zahl">${zahl}</div>${extra}<div class="mini">${mini}</div></div>`;
  }).join('')}</div>`;
}

const MARK = ['', '/', '✕', 'Ⓧ'];
function cricketTafel(sp, z) {
  const Z = DC.Cricket.ZIELE;
  const kopfzeile = sp.spieler.map((p, i) => `<th class="${i === z.dran ? 'dran' : ''}">${esc(p.name)} ${legsPunkte(sp, z, i)}</th>`);
  const halb = Math.ceil(sp.spieler.length / 2);
  // Bei 2 Spielern: Spieler links und rechts der Zahlen, sonst alle rechts
  const links = sp.spieler.length === 2 ? [0] : [];
  const rechts = sp.spieler.map((_, i) => i).filter(i => !links.includes(i));
  const zelle = (i, s) => `<td class="m ${i === z.dran ? 'dran' : ''} ${z.marks[i][s] >= 3 ? 'voll' : ''}">${MARK[Math.min(3, z.marks[i][s])]}</td>`;
  const zeilen = Z.map(s => {
    const zu = sp.spieler.every((_, i) => z.marks[i][s] >= 3);
    return `<tr>${links.map(i => zelle(i, s)).join('')}<td class="ziel ${zu ? 'zu' : ''}">${s === 25 ? 'B' : s}</td>${rechts.map(i => zelle(i, s)).join('')}</tr>`;
  }).join('');
  void halb;
  return `<div class="tafel"><table class="cricket"><thead><tr>${links.map(i => kopfzeile[i]).join('')}<th></th>${rechts.map(i => kopfzeile[i]).join('')}</tr></thead>
    <tbody>${zeilen}<tr class="pkt">${links.map(i => `<td>${z.punkte[i]}</td>`).join('')}<td class="leise" style="font-size:.75rem;color:var(--leise)">Pkt</td>${rechts.map(i => `<td>${z.punkte[i]}</td>`).join('')}</tr></tbody></table></div>`;
}

function aufnahmeZeile(sp, z) {
  const darts = z.aufnahme;
  const slots = [0, 1, 2].map(k => darts[k] ? `<div class="slot">${Dart.kurz(darts[k])}</div>` : `<div class="slot leer">·</div>`).join('');
  let summe = '';
  if (sp.modus === 'x01' && darts.length) summe = darts.reduce((a, d) => a + Dart.wert(d), 0);
  if (sp.modus === 'cricket' && darts.length) summe = (z.aufnahmeMarks || 0) + ' M';
  return `<div class="aufnahme">${slots}<div class="summe">${summe}</div></div>`;
}

function tippZeile(sp, z) {
  const M = Spiel.MODI[sp.modus];
  const t = M.hinweis ? M.hinweis(z) : '';
  if (!z.aufnahme.length && letzteAufnahme) {
    return `<span class="leise">${esc(letzteAufnahme)}</span>${t ? ' · ' + esc(t) : ''}`;
  }
  return esc(t);
}

function mikroKnopf() {
  if (!S.einst.mikro || !Sprache.kannHoeren()) return '';
  return `<button class="mikro ${hoertZu ? 'hoert' : ''}" data-a="mikro" aria-label="Spracheingabe">🎤</button>`;
}

function pad(sp, z) {
  const mk = mikroKnopf();
  if (kameraAn() && !padOffen) {
    return `<div class="pad"><div class="reihe${mk ? '5' : '4'}"><button class="neben" data-a="dart" data-v="0" data-m="0">Daneben</button><button data-a="rueck" aria-label="Rückgängig">↶</button><button data-a="tastatur">⌨ Eingabe</button>${mk}<button data-a="weiter" aria-label="Aufnahme beenden">⏭</button></div></div>`;
  }
  const zu = kameraAn() ? `<button data-a="tastatur" class="tastatur-zu">Eingabe ausblenden</button>` : '';
  const unten = (extra) => `<div class="reihe${mk ? '4' : '3'}"><button class="neben" data-a="dart" data-v="0" data-m="0">Daneben</button><button data-a="rueck" aria-label="Rückgängig">↶</button>${mk}<button data-a="weiter" aria-label="Aufnahme beenden">⏭</button></div>${extra || ''}`;

  if (sp.modus === 'cricket' && !vollesPad) {
    // Zwei Zahlen pro Reihe, damit die Tafel genug Platz behält
    const knopf = (s, m) => s === 25
      ? `<button class="${m === 2 ? 'zahl d' : ''}" data-a="dart" data-v="25" data-m="${m}">${m === 2 ? 'Bull' : '25'}</button>`
      : `<button class="${m === 3 ? 'zahl t' : m === 2 ? 'zahl d' : ''}" data-a="dart" data-v="${s}" data-m="${m}">${m === 3 ? 'T' : m === 2 ? 'D' : ''}${s}</button>`;
    const zeilen = [[20, 19], [18, 17], [16, 15]].map(([a, b]) => [1, 2, 3].map(m => knopf(a, m)).join('') + [1, 2, 3].map(m => knopf(b, m)).join('')).join('')
      + knopf(25, 1) + knopf(25, 2) + `<button class="neben" data-a="dart" data-v="0" data-m="0">Miss</button><button data-a="rueck" aria-label="Rückgängig">↶</button>${mk || '<button data-a="pad">Alle</button>'}<button data-a="weiter" aria-label="Aufnahme beenden">⏭</button>`;
    return `<div class="pad"><div class="reihe6">${zeilen}</div>${zu}</div>`;
  }
  if (sp.modus === 'atc' && !vollesPad) {
    const ziel = DC.ATC.ziel(z, z.dran);
    const knoepfe = ziel === 25
      ? `<button class="gross-knopf" data-a="dart" data-v="25" data-m="1">25</button><button class="gross-knopf zahl d" data-a="dart" data-v="25" data-m="2">Bull</button><button class="gross-knopf neben" data-a="dart" data-v="0" data-m="0">Daneben</button>`
      : `<button class="gross-knopf" data-a="dart" data-v="${ziel}" data-m="1">${ziel}<small>Single</small></button><button class="gross-knopf zahl d" data-a="dart" data-v="${ziel}" data-m="2">D${ziel}<small>Doppel</small></button><button class="gross-knopf zahl t" data-a="dart" data-v="${ziel}" data-m="3">T${ziel}<small>Triple</small></button>`;
    return `<div class="pad"><div class="reihe3">${knoepfe}</div>${unten(`<button data-a="pad">Alle Felder zeigen</button>`)}${zu}</div>`;
  }
  if (sp.modus === 'bobs27' && !vollesPad) {
    const ziel = DC.Bobs27.ziel(z, z.dran);
    const name = ziel === 25 ? 'Bull' : 'D' + ziel;
    return `<div class="pad"><div class="reihe3"><button class="gross-knopf zahl t breit2" data-a="dart" data-v="${ziel}" data-m="2">Treffer ${name}</button><button class="gross-knopf neben" data-a="dart" data-v="0" data-m="0">Daneben</button></div>${unten(`<button data-a="pad">Alle Felder zeigen</button>`)}${zu}</div>`;
  }
  const p = mult === 3 ? 'T' : mult === 2 ? 'D' : '';
  const kl = mult === 3 ? 't' : mult === 2 ? 'd' : '';
  let zahlen = '';
  for (let s = 1; s <= 20; s++) zahlen += `<button class="zahl ${kl}" data-a="dart" data-v="${s}">${p}${s}</button>`;
  return `<div class="pad voll">
    <div class="reihe3"><button class="mult ${mult === 2 ? 'an' : ''}" data-a="mult" data-v="2">Double</button><button class="mult ${mult === 3 ? 'an' : ''}" data-a="mult" data-v="3">Triple</button>${sp.modus === 'x01' ? `<button data-a="dart" data-v="25" data-m="2" class="zahl d">Bull</button>` : `<button data-a="pad">Zurück</button>`}</div>
    <div class="reihe">${zahlen}</div>
    <div class="reihe" style="grid-template-columns:repeat(${4 + (mk ? 1 : 0) + (sp.modus !== 'x01' ? 1 : 0)},1fr)"><button data-a="dart" data-v="25" data-m="1">25</button>${sp.modus !== 'x01' ? `<button data-a="dart" data-v="25" data-m="2" class="zahl d">Bull</button>` : ''}<button class="neben" data-a="dart" data-v="0" data-m="0">Miss</button><button data-a="rueck" aria-label="Rückgängig">↶</button>${mk}<button data-a="weiter" aria-label="Aufnahme beenden">⏭</button></div>${zu}
  </div>`;
}

// Zentrale Eingabe: Touch, Sprache und später Kamera landen hier
function wirf(d, quelle) {
  const sp = S.laufend;
  const vorher = Spiel.zustand(sp);
  const z = Spiel.wurf(sp, d, quelle);
  if (!z) return null;
  mult = 1;
  sichern('laufend');
  if (navigator.vibrate) navigator.vibrate(12);
  nachWurf(sp, z, quelle === 'kamera' ? d : null);
  return z;
}

function nachWurf(sp, z, kameraDart) {
  let text = Ansage.nachWurf(sp, z, S.einst);
  // Von der Kamera erkannte Darts einzeln ansagen, damit man Fehler sofort merkt
  if (kameraDart) text = Dart.sprech(kameraDart) + '.' + (text ? ' ' + text : '');
  if (text && S.einst.ton) Sprache.sprich(text);
  for (const e of z.ev) {
    const name = e.sp !== null && e.sp !== undefined ? sp.spieler[e.sp].name : '';
    if (e.t === 'aufnahme') {
      const darts = e.darts.map(Dart.kurz).join(' ');
      if (sp.modus === 'x01') {
        letzteAufnahme = `${name}: ${darts} = ${e.bust ? 'Bust' : e.punkte}`;
        if (e.bust) flash('Überworfen', 'rot');
        else if (e.punkte === 180) flash('180!', 'gold');
        else if (e.punkte >= 140) flash(String(e.punkte));
      } else if (sp.modus === 'cricket') {
        letzteAufnahme = `${name}: ${darts} = ${e.marks} Marks`;
        if (e.marks >= 7) flash(e.marks + ' Marks!', 'gold');
      } else if (sp.modus === 'bobs27') {
        letzteAufnahme = `${name}: ${e.treffer} Treffer (${e.delta > 0 ? '+' : ''}${e.delta})`;
      } else letzteAufnahme = `${name}: ${darts}`;
    }
    if (e.t === 'leg') flash('Leg ' + name, 'gold');
    if (e.t === 'raus') flash(name + ' ist raus', 'rot');
  }
  if (z.fertig) {
    sp.ende = Date.now();
    sichern('laufend');
    ergebnisSpeichern(sp, z);
    zeige('ende', true);
  } else render();
}

// ---------- Kamera im Spiel ----------
// Erkannter Dart (mit Position in mm auf dem Board); gibt den Index in sp.darts zurück oder -1
function kameraWurf(d, mm) {
  if (ansicht !== 'spiel' || !S.laufend) return -1;
  const z = wirf(Object.assign({}, d, { x: Math.round(mm[0] * 10) / 10, y: Math.round(mm[1] * 10) / 10 }), 'kamera');
  return z ? S.laufend.darts.length - 1 : -1;
}

// Dart Nummer idx nachträglich korrigieren. Folgende Darts derselben Aufnahme werden neu eingetragen.
function ersetzeDart(idx, d) {
  const sp = S.laufend;
  if (!sp || idx < 0 || idx >= sp.darts.length) return false;
  const alt = sp.darts.slice(idx);
  // Wer hat die folgenden Darts geworfen? (vor der Korrektur)
  const werfer = [];
  sp.darts.length = idx;
  for (const e of alt) { werfer.push(Spiel.zustand(sp).dran); sp.darts.push(e); }
  const warFertig = Spiel.zustand(sp).fertig;
  sp.darts.length = idx;
  sp.ende = null;
  if (warFertig) { S.spiele = S.spiele.filter(g => g.id !== sp.id); sichern('spiele'); }
  const neu = Object.assign({}, d);
  if (alt[0].x !== undefined) { neu.x = alt[0].x; neu.y = alt[0].y; }
  Spiel.wurf(sp, neu, 'korrektur');
  let verworfen = 0;
  for (let k = 1; k < alt.length; k++) {
    const z = Spiel.zustand(sp);
    if (z.fertig || z.dran !== werfer[k]) { verworfen = alt.length - k; break; }
    sp.darts.push(alt[k]);
  }
  sichern('laufend');
  letzteAufnahme = null;
  if (verworfen) toast(verworfen === 1 ? 'Ein späterer Dart passte nicht mehr und wurde entfernt' : verworfen + ' spätere Darts passten nicht mehr und wurden entfernt');
  const z = Spiel.zustand(sp);
  if (z.fertig) { sp.ende = Date.now(); sichern('laufend'); ergebnisSpeichern(sp, z); zeige('ende', true); }
  else if (ansicht === 'spiel') render();
  return true;
}

// Die Kamera hat gesehen, dass die Darts gezogen wurden: offene Aufnahme mit „daneben“ auffüllen
function kameraLeer() {
  if (ansicht !== 'spiel' || !S.laufend) return;
  const z = Spiel.zustand(S.laufend);
  if (!z.fertig && z.aufnahme.length) { aufnahmeBeenden(); toast('Darts gezogen – fehlende Darts als „daneben“ gezählt'); }
  else render();
}

function ergebnisSpeichern(sp, z) {
  const r = Spiel.ergebnis(sp, z);
  const k = S.spiele.findIndex(g => g.id === r.id);
  if (k >= 0) S.spiele[k] = r; else S.spiele.push(r);
  sichern('spiele');
}

function rueckgaengig() {
  const sp = S.laufend;
  if (!sp || !sp.darts.length) return;
  const warFertig = Spiel.zustand(sp).fertig;
  Spiel.zurueck(sp);
  if (warFertig) { S.spiele = S.spiele.filter(g => g.id !== sp.id); sichern('spiele'); }
  sichern('laufend');
  letzteAufnahme = null;
  Sprache.stopp();
  if (ansicht !== 'spiel') { ansicht = 'spiel'; sperreHolen(); }
  render();
}

function aufnahmeBeenden() {
  const sp = S.laufend;
  const vorherDarts = sp.darts.length;
  const vorher = Spiel.zustand(sp);
  const wer = vorher.dran;
  let z = vorher;
  const anzahl = vorher.aufnahme.length ? 3 - vorher.aufnahme.length : 3;
  for (let k = 0; k < anzahl; k++) {
    z = Spiel.wurf(sp, { s: 0, m: 0 });
    if (!z || z.fertig || z.dran !== wer || !z.aufnahme.length) break;
  }
  if (sp.darts.length === vorherDarts) return;
  sichern('laufend');
  nachWurf(sp, Spiel.zustand(sp));
}

function mikro() {
  if (hoertZu) return;
  hoertZu = true; render();
  Sprache.hoere(text => {
    hoertZu = false;
    if (!text) { toast('Nichts verstanden'); render(); return; }
    const r = Sprachparser.verstehe(text);
    if (r.befehl === 'zurueck' && !r.darts.length) { rueckgaengig(); toast('↶ ' + text); return; }
    if (!r.darts.length && r.befehl !== 'weiter') { toast('Nicht verstanden: „' + text + '“'); render(); return; }
    const z0 = Spiel.zustand(S.laufend);
    const frei = 3 - z0.aufnahme.length;
    const wer = z0.dran;
    const genommen = r.darts.slice(0, frei);
    let ok = 0;
    for (const d of genommen) {
      const z = Spiel.zustand(S.laufend);
      if (z.fertig || z.dran !== wer || (ok > 0 && !z.aufnahme.length)) break;
      if (wirf(d, 'sprache')) ok++;
    }
    if (r.befehl === 'weiter' && !Spiel.zustand(S.laufend).fertig && Spiel.zustand(S.laufend).dran === wer) aufnahmeBeenden();
    toast('🎤 ' + (genommen.length ? genommen.slice(0, ok).map(Dart.kurz).join(', ') : text) + (r.darts.length > frei ? ' (mehr als 3 Darts)' : ''));
    if (ansicht === 'spiel') render();
  });
}

// Bildschirm anlassen, solange gespielt wird
let sperre = null;
async function sperreHolen() {
  if (!S.einst.wach || !('wakeLock' in navigator)) return;
  try { sperre = await navigator.wakeLock.request('screen'); } catch (e) { sperre = null; }
}
function sperreLoesen() { if (sperre) { sperre.release().catch(() => {}); sperre = null; } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && ansicht === 'spiel') sperreHolen(); });

async function spielMenue() {
  const r = await modal('<p><b>Spiel</b></p>', [
    { t: 'Weiterspielen' },
    { t: 'Neu starten' },
    { t: 'Spiel abbrechen', art: 'rot' }
  ]);
  if (r.knopf === 1 && await frage('Das Spiel mit denselben Einstellungen neu starten?', 'Neu starten')) {
    const sp = S.laufend; starten(sp.modus, sp.optionen, sp.spieler);
  }
  if (r.knopf === 2 && await frage('Spiel abbrechen? Es wird nicht in der Statistik gespeichert.', 'Abbrechen')) {
    S.laufend = null; sichern('laufend'); stapel.length = 0; zeige('start', true);
  }
}

// ---------- Spielende ----------
ANSICHTEN.ende = () => {
  const sp = S.laufend;
  if (!sp) return ANSICHTEN.start();
  const z = Spiel.zustand(sp);
  const sieger = z.sieger !== null && z.sieger !== undefined ? sp.spieler[z.sieger].name : null;
  let titel = sieger ? (sp.spieler.length > 1 ? sieger + ' gewinnt!' : 'Geschafft!') : 'Spiel vorbei';
  if (sp.modus === 'bobs27' && sp.spieler.length === 1) titel = z.raus[0] ? 'Ausgeschieden' : 'Endstand: ' + z.score[0];
  if (sp.modus === 'atc' && sp.spieler.length === 1) titel = 'Geschafft in ' + z.stats[0].darts + ' Darts';
  const kennz = sp.spieler.map((_, i) => Statistik.imSpiel(sp.modus, z.stats[i]));
  const zeilen = kennz[0].map((row, k) => `<tr><td>${row[0]}</td>${kennz.map(kz => `<td>${kz[k][1]}</td>`).join('')}</tr>`).join('');
  const legsZeile = (sp.optionen.legs || 1) > 1 ? `<tr><td>Legs</td>${z.legs.map(l => `<td>${l}</td>`).join('')}</tr>` : '';
  return kopf('Spielende', Spiel.beschreibung(sp)) + `<div class="inhalt">
    <div class="sieger"><div class="pokal">🏆</div><h2>${esc(titel)}</h2></div>
    <table class="tab"><thead><tr><th></th>${sp.spieler.map(p => `<th>${esc(p.name)}</th>`).join('')}</tr></thead><tbody>${legsZeile}${zeilen}</tbody></table>
    <button class="knopf prim breit" data-a="revanche">🔁 Revanche</button>
    <div class="kacheln" style="margin-top:10px">
      <button class="knopf" data-a="rueck">↶ Letzten Wurf zurück</button>
      <button class="knopf" data-a="zu" data-v="neu">Neues Spiel</button>
    </div>
    <button class="knopf breit" data-a="heim">Zur Startseite</button>
  </div>`;
};

// ---------- Spieler ----------
ANSICHTEN.spielerListe = () => kopf('Spieler') + `<div class="inhalt">
  <div class="zeile"><input id="neuerName" placeholder="Name" maxlength="24"><button class="knopf prim" data-a="spielerNeu">Anlegen</button></div>
  <h2>Alle Spieler</h2>
  <div class="liste">${S.spieler.length ? S.spieler.map(p => {
    const n = S.spiele.filter(g => g.spieler.some(x => x.id === p.id)).length;
    return `<div class="eintrag"><div class="txt"><b>${esc(p.name)}</b><small>${n} Spiele</small></div>
      <button class="knopf" data-a="umbenennen" data-v="${p.id}">✏️</button><button class="knopf" data-a="loeschen" data-v="${p.id}">🗑️</button></div>`;
  }).join('') : '<div class="leer">Noch keine Spieler</div>'}</div></div>`;

// ---------- Statistik ----------
let statSpieler = null;
function verlaufSvg(punkte) {
  if (punkte.length < 2) return '';
  const w = 300, h = 70, pad = 8;
  const werte = punkte.slice(-30).map(p => p.wert);
  const min = Math.min(...werte), max = Math.max(...werte), sp = max - min || 1;
  const pts = werte.map((v, i) => `${(pad + i * (w - 2 * pad) / (werte.length - 1)).toFixed(1)},${(h - pad - (v - min) / sp * (h - 2 * pad)).toFixed(1)}`).join(' ');
  return `<svg class="verlauf" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="#1fa35b" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg><div class="legende">Verlauf der letzten ${werte.length} Spiele (${min} – ${max})</div>`;
}
const wert = (zahl, txt) => `<div class="wert"><b>${zahl}</b><small>${txt}</small></div>`;

ANSICHTEN.statistik = () => {
  if (!S.spieler.length) return kopf('Statistik') + '<div class="inhalt"><div class="leer">Lege zuerst Spieler an und spiele ein paar Runden.</div></div>';
  if (!statSpieler || !S.spieler.some(p => p.id === statSpieler)) statSpieler = S.spieler[0].id;
  const s = Statistik.fuerSpieler(S.spiele, statSpieler);
  const x = s.x01, c = s.cricket, a = s.atc, b = s.bobs27;
  let html = `<div class="chips">${S.spieler.map(p => `<button class="chip ${p.id === statSpieler ? 'an' : ''}" data-a="statWahl" data-v="${p.id}">${esc(p.name)}</button>`).join('')}</div>`;
  html += `<h2>Gesamt</h2><div class="werte">${wert(s.spiele, 'Spiele')}${wert(s.siege, 'Siege (Mehrspieler)')}</div>`;
  if (x.spiele) {
    html += `<h2>X01</h2><div class="werte">${wert(x.schnitt.toFixed(1), '3-Dart-Schnitt')}${wert(x.first9.toFixed(1), 'First 9')}${wert(x.quote + ' %', 'Checkout-Quote')}
      ${wert(x.hoechsterCheckout || '–', 'Höchster Checkout')}${wert(x.besteLeg || '–', 'Bestes Leg (Darts)')}${wert(x.hoechste, 'Höchste Aufnahme')}
      ${wert(x.n180, '180er')}${wert(x.n140, '140+')}${wert(x.n100, '100+')}${wert(x.spiele, 'Spiele')}${wert(x.siege, 'Gewonnen')}${wert(x.darts, 'Darts')}</div>${verlaufSvg(x.verlauf)}`;
  }
  if (c.spiele) html += `<h2>Cricket</h2><div class="werte">${wert(c.mpr.toFixed(1), 'Marks pro Runde')}${wert(c.besteAufnahme, 'Beste Aufnahme')}${wert(c.spiele, 'Spiele')}${wert(c.siege, 'Gewonnen')}</div>${verlaufSvg(c.verlauf)}`;
  if (a.spiele) html += `<h2>Around the Clock</h2><div class="werte">${wert(a.besteDarts || '–', 'Beste (Darts)')}${wert(a.quote + ' %', 'Trefferquote')}${wert(a.spiele, 'Runden')}</div>`;
  if (b.spiele) html += `<h2>Bob's 27</h2><div class="werte">${wert(b.beste, 'Bestwert')}${wert(b.schnitt, 'Schnitt')}${wert(b.spiele, 'Spiele')}</div>${verlaufSvg(b.verlauf)}`;
  const anzahl = Object.keys(s.treffer).filter(k => k !== '–').reduce((n, k) => n + s.treffer[k], 0);
  if (anzahl) {
    const top = Object.entries(s.treffer).filter(([k]) => k !== '–').sort((p, q) => q[1] - p[1]).slice(0, 6);
    html += `<h2>Wohin deine Darts gehen</h2>${Board.svg(s.treffer)}<div class="legende">Heatmap aus ${anzahl} Treffern · daneben: ${s.treffer['–'] || 0}</div>
      <div class="werte" style="margin-top:10px">${top.map(([k, n]) => wert(k, n + '× · ' + Math.round(n / anzahl * 100) + ' %')).join('')}</div>`;
  }
  const meine = S.spiele.filter(g => g.spieler.some(p => p.id === statSpieler)).sort((p, q) => q.start - p.start).slice(0, 25);
  html += `<h2>Letzte Spiele</h2><div class="liste">${meine.length ? meine.map(g => {
    const i = g.spieler.findIndex(p => p.id === statSpieler);
    const kz = Statistik.imSpiel(g.modus, g.stats[i])[0];
    const gegner = g.spieler.filter(p => p.id !== statSpieler).map(p => p.name).join(', ');
    const sieg = g.sieger === statSpieler && g.spieler.length > 1 ? ' 🏆' : '';
    return `<div class="eintrag"><div class="txt"><b>${esc(Spiel.MODI[g.modus].name === 'X01' ? String(g.optionen.start) : Spiel.MODI[g.modus].name)}${sieg}</b><small>${datum(g.start)}${gegner ? ' · gegen ' + esc(gegner) : ''} · ${kz[0]} ${kz[1]}</small></div><button class="knopf" data-a="spielLoeschen" data-v="${g.id}">🗑️</button></div>`;
  }).join('') : '<div class="leer">Noch keine Spiele</div>'}</div>`;
  return kopf('Statistik') + `<div class="inhalt">${html}</div>`;
};

// ---------- Einstellungen ----------
ANSICHTEN.einstellungen = () => {
  const e = S.einst;
  const stimmen = Sprache.stimmen();
  const sch = (k, titel, text) => `<label class="schalter"><div>${titel}${text ? `<small>${text}</small>` : ''}</div><input type="checkbox" data-e="${k}" ${e[k] ? 'checked' : ''}></label>`;
  return kopf('Einstellungen') + `<div class="inhalt">
    <h2>Sprachausgabe (Caller)</h2>
    ${sch('ton', 'Ansagen', 'Punkte, Rest und Checkout-Wege vorlesen')}
    ${feld('Rest ansagen', seg('rest', [['finish', 'Nur im Finish-Bereich'], ['immer', 'Immer'], ['nie', 'Nie']], e.rest).replace(/data-a="opt"/g, 'data-a="einst"'))}
    ${sch('weg', 'Checkout-Weg ansagen', 'z. B. „Triple 20, Doppel 20“')}
    ${feld('Tempo: <span id="tempoWert">' + e.tempo.toFixed(1) + '</span>', `<input type="range" min="0.7" max="1.4" step="0.1" value="${e.tempo}" data-e="tempo">`)}
    ${stimmen.length > 1 ? feld('Stimme', `<select data-e="stimme"><option value="">Automatisch</option>${stimmen.map(n => `<option ${n === e.stimme ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`) : ''}
    <button class="knopf" data-a="testAnsage">▶ Probe hören</button>
    <h2>Spracheingabe</h2>
    ${Sprache.kannHoeren() ? sch('mikro', 'Mikrofon-Taste im Spiel', 'Antippen und sagen: „Triple zwanzig, zwanzig, fünf“, „Bull“, „daneben“, „zurück“, „weiter“') : '<p class="leise" style="color:var(--leise)">Dieser Browser unterstützt keine Spracheingabe. Auf Android in der App oder in Chrome, auf dem iPhone in Safari (iOS 14.5+).</p>'}
    <h2>Bildschirm</h2>
    ${sch('wach', 'Bildschirm anlassen', 'Während eines Spiels nicht ausschalten')}
    <h2>Daten</h2>
    <p style="color:var(--leise);margin:0 2px 10px">Alles wird nur auf diesem Gerät gespeichert. Mit der Sicherung kannst du Spieler und Statistik auf ein anderes Gerät übertragen.</p>
    <div class="kacheln"><button class="knopf" data-a="export">⬆️ Sicherung erstellen</button><button class="knopf" data-a="import">⬇️ Sicherung laden</button></div>
    <button class="knopf rot breit" data-a="allesLoeschen">Alle Daten löschen</button>
    <p style="color:var(--leise);text-align:center;font-size:.8rem;margin-top:24px">Dart-Coach · Version 0.6 · Kamera im Spiel (Beta)</p>
  </div>`;
};

async function exportieren() {
  const daten = JSON.stringify({ app: 'dart-coach', version: 1, spieler: S.spieler, spiele: S.spiele });
  const A = window.AndroidSpeech;
  await modal(`<p>Sicherung (${S.spieler.length} Spieler, ${S.spiele.length} Spiele). Kopiere den Text oder teile ihn, z. B. per Mail an dich selbst.</p><textarea readonly>${esc(daten)}</textarea>`, [
    { t: 'Kopieren', klick: m => { const ta = m.querySelector('textarea'); ta.select(); try { document.execCommand('copy'); toast('Kopiert'); } catch (e) { toast('Bitte manuell kopieren'); } } },
    { t: 'Teilen', klick: () => {
      if (A && A.share) { A.share(daten); return; }
      if (navigator.share) { navigator.share({ title: 'Dart-Coach Sicherung', text: daten }).catch(() => {}); return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([daten], { type: 'application/json' }));
      a.download = 'dart-coach-sicherung.json'; a.click();
    } },
    { t: 'Fertig', art: 'prim' }
  ]);
}

async function importieren() {
  const r = await modal('<p>Füge hier den Text einer Sicherung ein. Vorhandene Spieler und Spiele bleiben erhalten, neue kommen dazu.</p><textarea placeholder="{&quot;app&quot;:&quot;dart-coach&quot; …}"></textarea>', [{ t: 'Abbrechen' }, { t: 'Laden', art: 'prim' }]);
  if (r.knopf !== 1 || !r.wert) return;
  try {
    const d = JSON.parse(r.wert);
    if (d.app !== 'dart-coach' || !Array.isArray(d.spieler) || !Array.isArray(d.spiele)) throw new Error('falsches Format');
    let np = 0, ng = 0;
    for (const p of d.spieler) if (p && p.id && p.name && !S.spieler.some(x => x.id === p.id)) { S.spieler.push({ id: String(p.id), name: String(p.name).slice(0, 24) }); np++; }
    for (const g of d.spiele) if (g && g.id && Spiel.MODI[g.modus] && Array.isArray(g.stats) && !S.spiele.some(x => x.id === g.id)) { S.spiele.push(g); ng++; }
    sichern('spieler'); sichern('spiele');
    toast(`${np} Spieler und ${ng} Spiele übernommen`);
    render();
  } catch (e) { toast('Das ist keine gültige Sicherung'); }
}

// ---------- Aktionen ----------
const AKTION = {
  zurueck: () => zurueck(),
  zu: v => zeige(v),
  heim: () => { if (S.laufend && Spiel.zustand(S.laufend).fertig) { S.laufend = null; sichern('laufend'); } stapel.length = 0; zeige('start', true); },
  fortsetzen: () => { letzteAufnahme = null; stapel.length = 0; stapel.push('start'); ansicht = 'spiel'; render(); sperreHolen(); },
  modus: v => { S.setup.modus = v; sichern('setup'); render(); },
  opt: (v, el) => {
    const k = el.dataset.k;
    S.setup.opt[S.setup.modus][k] = v === 'true' ? true : v === 'false' ? false : /^\d+$/.test(v) ? Number(v) : v;
    sichern('setup'); render();
  },
  waehle: v => {
    const a = S.setup.auswahl;
    const k = a.indexOf(v);
    if (k >= 0) a.splice(k, 1); else a.push(v);
    sichern('setup'); render();
  },
  spielerNeu: () => {
    const inp = document.getElementById('neuerName');
    const p = spielerAnlegen(inp.value);
    if (p && ansicht === 'neu') { S.setup.auswahl.push(p.id); sichern('setup'); }
    if (p) render();
  },
  mischen: () => {
    const a = S.setup.auswahl.filter(id => S.spieler.some(p => p.id === id));
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    S.setup.auswahl = a; sichern('setup'); render();
  },
  starten: () => {
    const liste = S.setup.auswahl.map(id => S.spieler.find(p => p.id === id)).filter(Boolean);
    if (!liste.length) return;
    if (S.laufend && !Spiel.zustand(S.laufend).fertig && S.laufend.darts.length) {
      frage('Das laufende Spiel wird dabei beendet (ohne Statistik). Trotzdem starten?', 'Starten').then(ok => { if (ok) starten(S.setup.modus, S.setup.opt[S.setup.modus], liste); });
      return;
    }
    starten(S.setup.modus, S.setup.opt[S.setup.modus], liste);
  },
  dart: (v, el) => {
    const s = Number(v);
    const m = el.dataset.m !== undefined ? Number(el.dataset.m) : mult;
    wirf(Dart.neu(s, s === 0 ? 0 : m), 'touch');
  },
  mult: v => { mult = mult === Number(v) ? 1 : Number(v); render(); },
  pad: () => { vollesPad = !vollesPad; mult = 1; render(); },
  tastatur: () => { padOffen = !padOffen; mult = 1; render(); },
  rueck: () => rueckgaengig(),
  weiter: () => aufnahmeBeenden(),
  mikro: () => mikro(),
  ton: () => { S.einst.ton = !S.einst.ton; sichern('einst'); if (!S.einst.ton) Sprache.stopp(); render(); },
  menue: () => spielMenue(),
  revanche: () => {
    const sp = S.laufend;
    // Wer zuletzt angefangen hat, wirft jetzt als Letzter
    const liste = sp.spieler.slice(1).concat(sp.spieler.slice(0, 1));
    starten(sp.modus, sp.optionen, liste);
  },
  umbenennen: async v => {
    const p = S.spieler.find(x => x.id === v);
    const n = await eingabe('Neuer Name für ' + p.name, p.name);
    if (!n) return;
    if (S.spieler.some(x => x.id !== v && x.name.toLowerCase() === n.toLowerCase())) { toast('Den Namen gibt es schon'); return; }
    p.name = n; sichern('spieler'); render();
  },
  loeschen: async v => {
    const p = S.spieler.find(x => x.id === v);
    if (!await frage(`${p.name} löschen? Gespeicherte Spiele bleiben in der Statistik der anderen Spieler.`, 'Löschen')) return;
    S.spieler = S.spieler.filter(x => x.id !== v); sichern('spieler');
    S.setup.auswahl = S.setup.auswahl.filter(x => x !== v); sichern('setup');
    render();
  },
  statWahl: v => { statSpieler = v; render(); },
  spielLoeschen: async v => {
    if (!await frage('Dieses Spiel aus der Statistik löschen?', 'Löschen')) return;
    S.spiele = S.spiele.filter(g => g.id !== v); sichern('spiele'); render();
  },
  einst: (v, el) => { S.einst[el.dataset.k] = v; sichern('einst'); render(); },
  testAnsage: () => Sprache.sprich('Einhundertachtzig! Anna, du brauchst 121. Triple 20, Triple 11, Doppel 14.'),
  export: () => exportieren(),
  import: () => importieren(),
  allesLoeschen: async () => {
    if (!await frage('Wirklich alle Spieler, Spiele und Einstellungen löschen?', 'Alles löschen')) return;
    Object.keys(localStorage).filter(k => k.startsWith(KEY)).forEach(k => localStorage.removeItem(k));
    location.reload();
  }
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const f = AKTION[el.dataset.a];
  if (f) f(el.dataset.v, el);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'neuerName') AKTION.spielerNeu();
});
document.addEventListener('change', e => {
  const k = e.target.dataset.e;
  if (!k) return;
  const v = e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' ? Number(e.target.value) : e.target.value;
  S.einst[k] = v; sichern('einst');
  Sprache.einstellen(S.einst);
  if (k === 'tempo') Sprache.sprich('Einhundertvierzig!');
});
document.addEventListener('input', e => {
  if (e.target.dataset.e === 'tempo') document.getElementById('tempoWert').textContent = Number(e.target.value).toFixed(1);
});
// Schnittstelle für Erweiterungen (Kamera-Test)
window.DCApp = { ANSICHTEN, AKTION, VERLASSEN, NACH_RENDER, HAKEN, zeige, render, toast, flash, modal, frage, esc, kopf, S, wirf, kameraWurf, ersetzeDart, kameraLeer, ansicht: () => ansicht };

// Zurück-Geste im Browser
window.addEventListener('popstate', () => { if (zurueck()) history.pushState(null, ''); });
history.pushState(null, '');

// Erst zeichnen, wenn alle Skripte (auch kamera.js) geladen sind
document.addEventListener('DOMContentLoaded', render);
})();
