// Parole-Quest: Oberfläche, Spielmechanik (XP, Level, Serien, Erfolge), Quiz, Sprech-Training und Prüfungs-Simulation.
(function () {
'use strict';
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const shuffle = (a, rnd = Math.random) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a, rnd = Math.random) => a[Math.floor(rnd() * a.length)];
const norm = s => String(s).toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘`´]/g, "'").replace(/\s+/g, ' ').trim();
const words = s => (String(s).trim().match(/[A-Za-zÀ-ÿœ0-9'’-]+/g) || []).length;
const mmss = sec => { const s = Math.max(0, Math.round(Math.abs(sec))); return `${sec < 0 ? '+' : ''}${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const SP = window.Sprache;

// ---------- Inhalte zusammenstellen ----------
const TH = Object.fromEntries(I.THEMEN.map(t => [t.id, t]));
const MATS = [
  ...I.TEXTE.map(t => Object.assign({ kind: 'texte' }, t)),
  ...I.GRAFIKEN.map(g => Object.assign({ kind: 'grafik' }, g)),
  ...I.ZITATE.map(z => Object.assign({ kind: 'zitat' }, z)),
];
const MAT = Object.fromEntries(MATS.map(m => [m.id, m]));
const QUESTIONS = MATS.flatMap(m => m.gespraech.map((g, i) => Object.assign({ key: m.id + '#' + i, mat: m.id, theme: m.theme }, g)));
const QUIZ_MATS = MATS.filter(m => m.qcm);

// ---------- Spielstand ----------
const KEY = 'parole-quest-v1';
const fresh = () => ({ xp: 0, correct: 0, answered: 0, bestCombo: 0, speakN: 0, speak3: 0, sims: [], blitzHigh: 0, dailyDone: 0, duelPerfect: 0, listened: 0, sansFaute: 0,
  done: {}, byTheme: {}, streak: { days: 0, last: '' }, daily: null, badges: [], set: { rate: 0.95, auto: true, showQ: true, gram: true } });
let S = fresh();
try { const raw = localStorage.getItem(KEY); if (raw) { const o = JSON.parse(raw); S = Object.assign(fresh(), o); S.set = Object.assign(fresh().set, o.set || {}); } } catch (e) { /* ohne Speicher weiter */ }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* egal */ } }
SP.setRate(S.set.rate);

const dstr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => dstr(new Date());
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dstr(d); };
function touchStreak() {
  if (S.streak.last === today()) return;
  S.streak.days = S.streak.last === yesterday() ? S.streak.days + 1 : 1; S.streak.last = today();
}

// ---------- Level ----------
const TITLES = [['🥐', 'Croissant-Neuling'], ['🗼', 'Touriste'], ['🎒', 'Lycéen·ne'], ['📚', 'Bon·ne élève'], ['☕', 'Habitué·e du café'], ['🗣️', 'Bavard·e'],
  ['🎭', 'Orateur·rice'], ['🖋️', 'Philosophe'], ['🏛️', 'Rhétoricien·ne'], ['🎓', 'Bachelier·ère'], ['🇫🇷', 'Francophone confirmé·e'], ['👑', 'Maître de la parole']];
function levelInfo(xp) {
  let lvl = 1, need = 80, rest = xp;
  while (rest >= need) { rest -= need; lvl++; need = 80 + (lvl - 1) * 40; }
  const t = TITLES[Math.min(lvl - 1, TITLES.length - 1)];
  return { lvl, rest, need, icon: t[0], title: t[1] };
}
function addXP(n, theme, pts) {
  const before = levelInfo(S.xp).lvl;
  S.xp += n; touchStreak();
  if (theme && TH[theme]) S.byTheme[theme] = (S.byTheme[theme] || 0) + (pts || 1);
  if (n > 0) xpFloat('+' + n + ' XP');
  const after = levelInfo(S.xp);
  if (after.lvl > before) { toast(`${after.icon} Level ${after.lvl}: ${after.title}!`); confetti(); }
  checkBadges(); save();
}

// ---------- Fortschritt ----------
const PROGRESS_UNITS = QUESTIONS.length + QUIZ_MATS.length;
function abiInfo() {
  const done = QUESTIONS.filter(q => (S.done[q.key] || 0) >= 1).length + QUIZ_MATS.filter(m => S.done['quiz:' + m.id]).length;
  return { done, total: PROGRESS_UNITS, pct: Math.round(100 * done / PROGRESS_UNITS) };
}
function stars(th) { const c = S.byTheme[th] || 0; return c >= 100 ? 3 : c >= 45 ? 2 : c >= 15 ? 1 : 0; }
const starHtml = k => `<span class="stars">${'★'.repeat(k)}<span class="off">${'★'.repeat(3 - k)}</span></span>`;
const starNext = k => k === 0 ? 15 : k === 1 ? 45 : 100;

// ---------- Erfolge ----------
const BADGES = [
  ['first', '🎯', 'Premier pas', 'Die erste Frage richtig', s => s.correct >= 1],
  ['c50', '🏅', 'Fleißig', '50 Fragen richtig', s => s.correct >= 50],
  ['c200', '💯', 'Unermüdlich', '200 Fragen richtig', s => s.correct >= 200],
  ['combo5', '🔥', 'En feu !', '5 richtig am Stück', s => s.bestCombo >= 5],
  ['combo12', '☄️', 'Inarrêtable', '12 richtig am Stück', s => s.bestCombo >= 12],
  ['speak1', '🎙️', 'Première parole', 'Die erste Antwort eingesprochen', s => s.speakN >= 1],
  ['speak20', '🗣️', 'Moulin à paroles', '20 Antworten im Sprech-Training', s => s.speakN >= 20],
  ['speak3', '⭐', 'Réponse parfaite', '5-mal 3 Sterne im Sprech-Training', s => s.speak3 >= 5],
  ['sim1', '🎤', 'Le grand jour', 'Eine Prüfungs-Simulation komplett', s => s.sims.length >= 1],
  ['sim3', '🏛️', 'Prêt·e pour le bac', '3 Prüfungs-Simulationen', s => s.sims.length >= 3],
  ['sim11', '🥇', 'Mention bien', 'Simulation mit mindestens 11 Punkten (Selbsteinschätzung)', s => s.sims.some(x => x.pts >= 11)],
  ['duel', '⚔️', 'Duelliste', 'Ein Dialog-Duell ohne Fehler', s => s.duelPerfect >= 1],
  ['blitz10', '⚡', 'Éclair', '10 Punkte in einer Blitzrunde', s => s.blitzHigh >= 10],
  ['blitz20', '🌩️', 'Vitesse lumière', '20 Punkte in einer Blitzrunde', s => s.blitzHigh >= 20],
  ['daily1', '🏆', 'Champion du jour', 'Eine Tages-Challenge geschafft', s => s.dailyDone >= 1],
  ['streak3', '📅', 'Régulier·ère', '3 Tage am Stück geübt', s => s.streak.days >= 3],
  ['streak7', '🗓️', 'Une semaine !', '7 Tage am Stück geübt', s => s.streak.days >= 7],
  ['clean', '✨', 'Sans faute', '3 ausführliche Antworten ohne hörbaren Grammatikfehler', s => (s.sansFaute || 0) >= 3],
  ['ear', '🎧', 'Bonne oreille', 'Einen Text als Hörtext gehört', s => s.listened >= 1],
  ['tour', '🧭', 'Tour de France', 'In jedem Kurshalbjahr einen Stern', s => I.THEMEN.every(t => stars(t.id) >= 1)],
  ['master', '🌟', 'Expert·e', 'Ein Kurshalbjahr mit 3 Sternen', s => I.THEMEN.some(t => stars(t.id) >= 3)],
  ['abi50', '📘', 'À mi-chemin', 'Abi-Fortschritt 50 %', s => abiInfo().pct >= 50],
  ['abi100', '🎓', 'Bac en poche', 'Alles durchgearbeitet', s => abiInfo().pct >= 100],
];
function checkBadges() {
  for (const b of BADGES) if (!S.badges.includes(b[0]) && b[4](S)) { S.badges.push(b[0]); toast(`${b[1]} Erfolg: ${b[2]}`); }
}

// ---------- Effekte ----------
function toast(msg) { const box = $('#toasts'); while (box.children.length >= 3) box.firstChild.remove(); const t = el('div', 'toast', msg); box.appendChild(t); setTimeout(() => t.remove(), 3100); }
function confetti() {
  const fx = $('#fx'), colors = ['#1e3a8a', '#ffffff', '#e11d48', '#2563eb', '#ffe066', '#fb7185'];
  const cx = window.innerWidth / 2, cy = window.innerHeight * 0.45;
  for (let i = 0; i < 30; i++) {
    const c = el('div', 'confetti'); const ang = Math.random() * Math.PI * 2, dist = 90 + Math.random() * 160;
    c.style.left = cx + 'px'; c.style.top = cy + 'px'; c.style.background = colors[i % colors.length]; c.style.boxShadow = '0 0 1px rgba(0,0,0,.3)';
    c.style.setProperty('--dx', Math.cos(ang) * dist + 'px'); c.style.setProperty('--dy', Math.sin(ang) * dist + 120 + 'px'); c.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
    fx.appendChild(c); setTimeout(() => c.remove(), 1400);
  }
}
function xpFloat(text) { const f = el('div', 'xpfloat', text); f.style.left = '50%'; f.style.top = '40%'; $('#fx').appendChild(f); setTimeout(() => f.remove(), 1300); }
function vibrate(ms) { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* egal */ } }

// ---------- Navigation ----------
let view = 'home', stack = [], timers = [], stopListen = null;
function stopAll() {
  SP.stop(); if (stopListen) { stopListen(); stopListen = null; }
  timers.forEach(clearInterval); timers = [];
}
function show(v) { for (const s of document.querySelectorAll('.view')) s.hidden = s.id !== 'v-' + v; view = v; window.scrollTo(0, 0); }
function go(fn, ...args) { stopAll(); stack.push([fn, args]); fn(...args); }
function goHome() { stopAll(); sim = null; stack = [[renderHome, []]]; renderHome(); }
let simAbortAt = 0;
window.appBack = function () { // auch vom Android-Zurück-Knopf
  if (view === 'sim' && sim && sim.phase !== 'setup' && sim.phase !== 'eval' && Date.now() - simAbortAt > 3000) {
    simAbortAt = Date.now(); toast('Nochmal ✕ / Zurück tippen, um die Simulation abzubrechen'); return true;
  }
  stopAll();
  if (stack.length <= 1) { if (view !== 'home') { goHome(); return true; } return false; }
  stack.pop(); const [fn, args] = stack[stack.length - 1]; fn(...args); return true;
};
document.addEventListener('click', e => {
  if (e.target.closest('[data-back]')) window.appBack();
  if (e.target.closest('[data-home]')) goHome();
  const say = e.target.closest('[data-say]');
  if (say) { e.preventDefault(); SP.speak(say.getAttribute('data-say')); }
});
const sayBtn = (text, label = '🔊') => SP.canSpeak() ? `<button class="say" data-say="${esc(text)}" aria-label="Vorlesen">${label}</button>` : '';

// ---------- Startseite ----------
function renderHome() {
  const L = levelInfo(S.xp);
  $('#avatar').textContent = L.icon; $('#lvl-title').textContent = L.title; $('#lvl').textContent = L.lvl;
  $('#xpfill').style.width = (100 * L.rest / L.need) + '%'; $('#xptext').textContent = `${L.rest} / ${L.need} XP bis Level ${L.lvl + 1} · gesamt ${S.xp} XP`;
  const alive = S.streak.last === today() || S.streak.last === yesterday();
  $('#streak-days').textContent = alive ? S.streak.days : 0;
  const ab = abiInfo();
  $('#abi-pct').textContent = ab.pct + ' %'; $('#abi-fill').style.width = ab.pct + '%';
  $('#abi-text').textContent = `${ab.done} von ${ab.total} Bausteinen geschafft (Textfragen und Gesprächsfragen)`;
  const last = S.sims[S.sims.length - 1];
  $('#sim-status').textContent = last ? `${S.sims.length}× simuliert · zuletzt ${last.pts} Punkte (Note ${note(last.pts)})` : 'Wie im echten Abi: 20 Min. Vorbereitung, 2 Prüfungsteile, Bewertung';
  const dd = S.daily && S.daily.date === today();
  $('#daily-status').textContent = dd ? '✅ Heute geschafft – morgen gibt\'s neue!' : '8 Fragen · +50 XP Bonus';
  $('#blitz-status').textContent = `90 Sekunden · Rekord: ${S.blitzHigh}`;
  const box = $('#themes'); box.innerHTML = '';
  for (const t of I.THEMEN) {
    const st = stars(t.id), pts = S.byTheme[t.id] || 0;
    const b = el('button', 'ch-card', `<div class="ch-ico">${t.icon}</div><div class="ch-body"><div class="ch-kh">${t.kh} · ${t.de}</div><div class="ch-name">${esc(t.fr)}</div>
      <div class="ch-bar"><div style="width:${Math.min(100, 100 * pts / starNext(st))}%"></div></div></div>${starHtml(st)}`);
    b.onclick = () => go(openTheme, t.id);
    box.appendChild(b);
  }
  $('#badge-count').textContent = `${S.badges.length}/${BADGES.length}`;
  $('#foot').innerHTML = 'Nach AV Prüfungen Berlin (Anlage 1c) und den Prüfungsschwerpunkten Französisch 2027/2028 (GK und LK). Alle Texte sind Übungstexte.<br><br>Weitere Abi-Apps: <a href="../../vektor-quest/web/">📐 Vektor-Quest</a> · <a href="../../analysis-quest/web/">📈 Kurven-Quest</a> · <a href="../../stochastik-quest/web/">🎲 Zufalls-Quest</a>';
  show('home');
}
$('#btn-sim').onclick = () => go(simSetup);
$('#btn-duel').onclick = () => go(startQuiz, duelRound(null));
$('#btn-speak').onclick = () => go(startSpeak, { title: '🗣️ Sprech-Training', questions: speakPick(null, 5), pool: null });
$('#btn-daily').onclick = () => go(startQuiz, dailyRound());
$('#btn-blitz').onclick = () => go(startQuiz, blitzRound());
$('#btn-phrasen').onclick = () => go(openPhrasen);
$('#btn-fehler').onclick = () => go(startQuiz, { title: '🕵️ Fehler-Jagd', items: shuffle(I.FEHLER).slice(0, 10).map(fehlerItem) });
$('#btn-methode').onclick = () => go(openVocab, 'methode');
if ($('#btn-check')) $('#btn-check').onclick = () => go(openCheck);
$('#btn-info').onclick = () => go(openInfo);
$('#btn-badges').onclick = () => go(openBadges);
$('#streak-btn').onclick = () => toast(`🔥 ${S.streak.days} Tag(e) am Stück geübt`);

// ---------- Kurshalbjahr ----------
function openTheme(id) {
  const t = TH[id];
  $('#th-title').textContent = `${t.icon} ${t.kh}`;
  const texts = MATS.filter(m => m.theme === id && m.kind !== 'zitat'), zits = MATS.filter(m => m.theme === id && m.kind === 'zitat');
  const qs = QUESTIONS.filter(q => q.theme === id), qDone = qs.filter(q => S.done[q.key]).length;
  const body = $('#th-body'); body.innerHTML = `
    <div class="card"><div class="tag-row"><span class="tag">${t.de}</span>${starHtml(stars(id))}</div>
      <h3 style="font-style:italic">${esc(t.fr)}</h3><p class="muted" style="margin:0 0 10px">${esc(t.desc)}</p>
      <div class="chips">${t.unterthemen.map(u => `<span class="chip">${esc(u)}</span>`).join('')}</div>
      <small class="muted">Die mündliche Prüfung darf auch andere im Kurshalbjahr behandelte Unterthemen aufgreifen.</small></div>
    <h2 class="sec">Trainieren</h2>
    <div class="tools">
      <button class="tool" id="th-duel"><span>💬</span><b>Dialog-Duell</b><small>Beste Antwort wählen</small></button>
      <button class="tool" id="th-speak"><span>🗣️</span><b>Sprech-Training</b><small>${qDone}/${qs.length} Fragen geübt</small></button>
      <button class="tool" id="th-vquiz"><span>🔤</span><b>Vokabel-Quiz</b><small>10 Wörter</small></button>
      <button class="tool" id="th-vlist"><span>📒</span><b>Wortschatz</b><small>${I.VOKABELN[id].length} Wörter mit 🔊</small></button>
    </div>
    <h2 class="sec">Prüfungsteil 1 · Texte & Statistiken</h2><div id="th-mats"></div>
    <h2 class="sec">Prüfungsteil 2 · Zitate & Thesen</h2><div id="th-zits"></div>`;
  const row = (m, box) => {
    const ico = m.kind === 'texte' ? '📰' : m.kind === 'grafik' ? '📊' : '💭';
    const title = m.kind === 'zitat' ? '« ' + m.zitat + ' »' : m.titre;
    const sub = m.kind === 'zitat' ? (m.auteur || 'Pointierte Aussage') : m.kind === 'grafik' ? 'Statistik' : m.art;
    const n = m.gespraech.filter((g, i) => S.done[m.id + '#' + i]).length;
    const qd = !m.qcm || S.done['quiz:' + m.id];
    const r = el('button', 'row-btn', `<span class="ri">${ico}</span><span class="rt"><b>${esc(title)}</b><small>${esc(sub)}</small></span><span class="rc">${qd && n === m.gespraech.length ? '✅' : n ? n + '/' + m.gespraech.length : ''}</span>`);
    r.onclick = () => go(openMat, m.id);
    box.appendChild(r);
  };
  texts.forEach(m => row(m, $('#th-mats'))); zits.forEach(m => row(m, $('#th-zits')));
  $('#th-duel').onclick = () => go(startQuiz, duelRound(id));
  $('#th-speak').onclick = () => go(startSpeak, { title: `🗣️ ${t.kh}`, questions: speakPick(id, 5), pool: id });
  $('#th-vquiz').onclick = () => go(startQuiz, { title: `🔤 Vokabeln · ${t.kh}`, items: shuffle(I.VOKABELN[id]).slice(0, 10).map(p => vocabItem(p, I.VOKABELN[id], id)) });
  $('#th-vlist').onclick = () => go(openVocab, id);
  show('theme');
}

// ---------- Material darstellen ----------
function docHtml(m, opts = {}) {
  if (m.kind === 'texte') {
    const paras = m.texte.split(/\n\s*\n/).map(p => `<p>${esc(p.trim())}</p>`).join('');
    const n = words(m.intro) + words(m.texte);
    return `<div class="doc${opts.blur ? ' blur' : ''}"><div class="tag-row"><span class="tag">${esc(m.art)}</span><small class="muted">${n} mots</small></div>
      <h3>${esc(m.titre)}</h3><div class="intro">${esc(m.intro)}</div>${paras}
      <div class="annot">${m.annot.map(a => `<div><b>${esc(a[0])}</b> – ${esc(a[1])}</div>`).join('')}</div></div>`;
  }
  if (m.kind === 'grafik') {
    const max = Math.max(...m.daten.map(d => d[1]));
    return `<div class="chart"><div class="tag-row"><span class="tag">Statistique</span></div><div class="ct">${esc(m.titre)}</div><div class="cs">${esc(m.untertitre)}</div>
      ${m.daten.map(d => `<div class="bar"><div class="bl"><span>${esc(d[0])}</span><b>${d[1]} ${esc(m.einheit)}</b></div><div class="bt"><div style="width:${100 * d[1] / max}%"></div></div></div>`).join('')}
      <div class="src">Quelle: ${esc(m.quelle)}</div></div>`;
  }
  return `<div class="quote">${esc(m.zitat)}<cite>${esc(m.auteur || 'Pointierte Aussage (Übungsthese)')}</cite></div>`;
}
const consignesOf = m => m.consignes || [m.consigne];
const erwOf = m => m.erwartung || [m.ideen];
const consHtml = m => `<ol class="consignes">${consignesOf(m).map(c => `<li>${esc(c)}</li>`).join('')}</ol>`;
const ttsOf = m => m.kind === 'texte' ? `${m.titre}. ${m.intro} ${m.texte}` : m.kind === 'zitat' ? m.zitat : `${m.titre}. ${m.untertitre}. ` + m.daten.map(d => `${d[0]} : ${d[1]} pour cent`).join('. ');

function openMat(id) {
  const m = MAT[id], t = TH[m.theme];
  $('#mat-title').textContent = m.kind === 'zitat' ? `💭 Zitat · ${t.kh}` : m.kind === 'grafik' ? `📊 Statistik · ${t.kh}` : `📰 Text · ${t.kh}`;
  const body = $('#mat-body');
  let blur = false;
  body.innerHTML = `<div class="card" id="mat-doc"></div>
    <div class="card"><h3>${m.kind === 'zitat' ? 'Arbeitsauftrag (Prüfungsteil 2)' : 'Arbeitsaufträge (Prüfungsteil 1)'}</h3>${consHtml(m)}
      <details class="box" style="margin:12px 0 0;box-shadow:none;background:var(--bg)"><summary>📋 Erwartungshorizont (erst selbst überlegen!)</summary>
      ${erwOf(m).map((e, i) => `${erwOf(m).length > 1 ? `<h4>Aufgabe ${i + 1}</h4>` : ''}<ul class="erw">${e.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</details></div>
    <div id="mat-actions"></div>`;
  const renderDoc = () => {
    $('#mat-doc').innerHTML = docHtml(m, { blur }) + (SP.canSpeak() ? `<div class="tts-row"><button class="pill" id="tts-read">🔊 Vorlesen</button>${m.kind === 'texte' ? `<button class="pill${blur ? ' on' : ''}" id="tts-hear">🎧 Hörtext-Modus</button>` : ''}<button class="pill" id="tts-stop">⏹</button></div>` : '');
    if (!SP.canSpeak()) return;
    $('#tts-read').onclick = () => SP.speak(ttsOf(m));
    $('#tts-stop').onclick = () => SP.stop();
    const h = $('#tts-hear'); if (h) h.onclick = () => { blur = !blur; renderDoc(); if (blur) { S.listened++; checkBadges(); save(); toast('🎧 Text verdeckt – hör genau zu!'); SP.speak(ttsOf(m)); } else SP.stop(); };
  };
  renderDoc();
  const acts = $('#mat-actions');
  if (m.qcm) {
    const b = el('button', 'big-btn', `✅ Verständnis-Check (${m.qcm.length + (m.vf ? m.vf.length : 0)} Fragen)${S.done['quiz:' + m.id] ? ' · erledigt' : ''}`);
    b.onclick = () => go(startQuiz, { title: '✅ Verständnis-Check', items: matQuizItems(m), onFinish: r => { if (r.correct >= Math.ceil(r.total * 0.6)) { S.done['quiz:' + m.id] = 1; save(); } } });
    acts.appendChild(b);
  }
  const v = el('button', 'big-btn red', `🎙️ Vortrag üben (wie in der Prüfung, ca. 5 Min.)`);
  v.onclick = () => go(openVortrag, m.id);
  acts.appendChild(v);
  const g = el('button', 'big-btn green', `💬 Prüfungsgespräch üben (${m.gespraech.length} Fragen)`);
  g.onclick = () => go(startSpeak, { title: '💬 Prüfungsgespräch', questions: m.gespraech.map((x, i) => Object.assign({ key: m.id + '#' + i, theme: m.theme }, x)) });
  acts.appendChild(g);
  show('mat');
}

// ---------- Vortrag üben (Selbstcheck am Erwartungshorizont) ----------
// ---------- Sprachcheck (Grammatik) ----------
const GR = window.Grammatik || null;
const gramOnline = () => S.set.gram !== false && navigator.onLine !== false;
function gramBox(id) {
  return GR ? `<div class="gcheck" id="${id}"><h4>✍️ Sprachcheck</h4><p class="muted gwait">Prüfe Grammatik …</p></div>` : '';
}
function gramSnippet(txt, f) {
  const a = Math.max(0, f.offset - 28), b = Math.min(txt.length, f.offset + f.length + 28);
  return (a > 0 ? '…' : '') + esc(txt.slice(a, f.offset)) + `<mark>${esc(txt.slice(f.offset, f.offset + f.length))}</mark>` + esc(txt.slice(f.offset + f.length, b)) + (b < txt.length ? '…' : '');
}
// Prüft txt und füllt die Box #id. Ergebnis (Promise): { hoerbar, stumm, stil, online } oder null
async function runGram(id, txt) {
  if (!GR || !txt.trim()) return null;
  const r = await GR.pruefen(txt, gramOnline());
  const box = document.getElementById(id);
  const hoer = r.fehler.filter(f => f.hoerbar && !f.stil), stumm = r.fehler.filter(f => !f.hoerbar && !f.stil), stil = r.fehler.filter(f => f.stil);
  const item = (f, cls) => `<li class="${cls}"><div class="gs">${gramSnippet(txt, f)}</div><div>${esc(f.msg)}${f.fix ? ` <span class="gfix">→ ${esc(f.fix)}</span>` : ''}${f.quelle === 'lt' ? ' <small class="muted">(LanguageTool)</small>' : ''}</div></li>`;
  const quelle = r.online ? 'App-Regeln + LanguageTool' : r.problem ? 'nur App-Regeln – LanguageTool war nicht erreichbar' : S.set.gram === false ? 'nur App-Regeln (Online-Prüfung ist ausgeschaltet)' : 'nur App-Regeln (offline)';
  if (box) box.innerHTML = `<h4>✍️ Sprachcheck</h4>
    ${hoer.length ? `<ul class="glist">${hoer.map(f => item(f, 'gbad')).join('')}</ul>` : `<p class="gok">✅ Keine Grammatikfehler gefunden${txt.split(/\s+/).length >= 25 ? ' – très bien !' : '.'}</p>`}
    ${stumm.length ? `<details><summary>✏️ ${stumm.length}× Schreibweise / Angleichung – in der mündlichen Prüfung oft nicht hörbar</summary><ul class="glist">${stumm.map(f => item(f, 'gsoft')).join('')}</ul></details>` : ''}
    ${stil.length ? `<details><summary>💡 ${stil.length}× Stil-Tipp</summary><ul class="glist">${stil.map(f => item(f, 'gsoft')).join('')}</ul></details>` : ''}
    <small class="muted">Geprüft mit: ${quelle}. Die Spracherkennung kann selbst Fehler einbauen oder korrigieren – Aussprache wird nicht bewertet. Kein Fund heißt nicht automatisch fehlerfrei.</small>`;
  return { hoerbar: hoer.length, stumm: stumm.length, stil: stil.length, online: r.online };
}
function openCheck() {
  $('#pg-title').textContent = '✍️ Satz-Check';
  $('#pg-body').innerHTML = `<div class="card"><p class="desc" style="margin-top:0">Sprich oder tippe einen oder mehrere Sätze auf Französisch – die App prüft typische Grammatikfehler${GR ? '' : ' (nicht verfügbar)'}.</p>${micBlock('ck')}
    <button class="big-btn" id="ck-go" style="margin-top:10px">Prüfen ✍️</button><div id="ck-res"></div></div>
    <p class="muted" style="font-size:.82rem">${S.set.gram !== false ? 'Online-Prüfung an: Der Text wird an LanguageTool (languagetool.org) geschickt. Ausschalten kannst du das unter 🎖️ Erfolge → Einstellungen.' : 'Online-Prüfung aus: Es prüfen nur die App-eigenen Regeln.'}</p>`;
  wireMic('ck');
  $('#ck-go').onclick = async () => {
    if (stopListen) { stopListen(); stopListen = null; }
    const txt = $('#ck-txt').value.trim();
    if (!txt) { toast('Erst etwas sprechen oder tippen 🙂'); return; }
    $('#ck-res').innerHTML = gramBox('ck-g');
    const r = await runGram('ck-g', txt);
    if (r && !r.hoerbar && txt.split(/\s+/).length >= 8) addXP(2);
  };
  show('page');
}

function micBlock(prefix) {
  const can = SP.canListen();
  return `<div class="mic-row">${can ? `<button class="mic" id="${prefix}-mic" aria-label="Aufnahme">🎤</button>` : ''}
    <div class="mic-hint" id="${prefix}-hint">${can ? 'Tippe aufs Mikrofon und sprich auf Französisch. Der Text erscheint unten (du kannst ihn korrigieren).' : 'Spracherkennung wird hier nicht unterstützt: sprich laut und tippe Stichworte – oder lass das Feld leer und hake danach selbst ab.'}</div></div>
    <textarea id="${prefix}-txt" placeholder="Deine Antwort (gesprochen oder getippt) …"></textarea><div class="interim" id="${prefix}-int"></div>`;
}
function wireMic(prefix, onChange) {
  const btn = $('#' + prefix + '-mic'), ta = $('#' + prefix + '-txt'), int = $('#' + prefix + '-int');
  if (onChange) ta.addEventListener('input', () => onChange(ta.value));
  if (!btn) return;
  let rec = false;
  const off = () => { rec = false; btn.classList.remove('rec'); btn.textContent = '🎤'; int.textContent = ''; };
  btn.onclick = () => {
    if (rec) { if (stopListen) stopListen(); stopListen = null; off(); return; }
    const base = ta.value.trim();
    rec = true; btn.classList.add('rec'); btn.textContent = '⏹';
    stopListen = SP.listen({
      onText(fin, interim) { ta.value = (base ? base + ' ' : '') + fin; int.textContent = interim || ''; if (onChange) onChange(ta.value); },
      onEnd() { off(); stopListen = null; },
      onError() { off(); toast('🎤 Kein Zugriff aufs Mikrofon – bitte in den Einstellungen erlauben.'); }
    });
    if (!stopListen) off();
  };
}
function startClock(elId, opts) {
  const t0 = Date.now();
  const tick = () => {
    const e = $('#' + elId); if (!e) return;
    const passed = (Date.now() - t0) / 1000;
    if (opts.countdown) {
      const left = opts.countdown - passed;
      e.textContent = mmss(left); e.classList.toggle('low', left < 60);
      if (left <= 0 && !opts._warned) { opts._warned = true; vibrate([200, 100, 200]); toast('⏰ Die Zeit ist um!'); if (opts.onEnd) opts.onEnd(); }
    } else {
      e.textContent = mmss(passed); if (opts.target) e.classList.toggle('low', passed > opts.target);
      if (opts.target && passed > opts.target && !opts._warned) { opts._warned = true; vibrate(150); toast(opts.msg || '⏰ Zeit, zum Ende zu kommen'); }
    }
  };
  tick(); timers.push(setInterval(tick, 500));
  return () => (Date.now() - t0) / 1000;
}

function openVortrag(id) {
  const m = MAT[id];
  $('#s-mode').textContent = '🎙️ Vortrag üben';
  $('#s-meta').innerHTML = '<span class="timer" id="vt-timer">0:00</span>';
  const erw = erwOf(m);
  $('#s-body').innerHTML = `<details class="box"><summary>📄 Material anzeigen</summary>${docHtml(m)}</details>
    <div class="card"><h3>Deine Aufgabe</h3>${consHtml(m)}
    <p class="muted" style="font-size:.88rem">Stelle deine Überlegungen zu ${consignesOf(m).length > 1 ? 'beiden Arbeitsaufträgen' : 'dem Arbeitsauftrag'} zusammenhängend vor – etwa die Hälfte der 10 Minuten eines Prüfungsteils. Struktur: Einleitung → Aufgabe 1 → Aufgabe 2 → kurzes Fazit.</p>
    ${micBlock('vt')}</div>
    <button class="big-btn" id="vt-done">Vortrag beenden → Selbstcheck</button>`;
  wireMic('vt');
  const elapsed = startClock('vt-timer', { target: 300, msg: '⏰ 5 Minuten – Zeit für das Fazit!' });
  $('#vt-done').onclick = () => {
    const secs = elapsed(); stopAll();
    const txt = $('#vt-txt').value.trim();
    const conn = txt ? connectorsIn(txt) : [];
    const all = erw.flat();
    $('#s-body').innerHTML = `<div class="card"><h3>Selbstcheck: Was hast du angesprochen?</h3>
      <div class="scorebox"><div><b>${mmss(secs)}</b><small>Redezeit</small></div><div><b>${txt ? words(txt) : '–'}</b><small>Wörter</small></div><div><b>${txt ? conn.length : '–'}</b><small>Konnektoren</small></div></div>
      ${erw.map((e, i) => `${erw.length > 1 ? `<h4>Aufgabe ${i + 1}</h4>` : ''}<ul class="ideas">${e.map((x, j) => `<li><label><input type="checkbox" data-erw="${i}-${j}"> <span>${esc(x)}</span></label></li>`).join('')}</ul>`).join('')}
      ${txt ? `<details class="box" style="box-shadow:none;background:var(--bg)"><summary>Dein Text</summary><p>${highlightConn(txt)}</p></details>${gramBox('vt-gram')}` : ''}
      <small class="muted">${secs < 150 ? '💡 Tipp: Dein Vortrag war recht kurz. In der Prüfung solltest du etwa 4–5 Minuten sprechen.' : secs > 390 ? '💡 Tipp: Etwas zu lang – nach ca. 5 Minuten beginnt das Gespräch.' : '👍 Gute Länge!'}</small></div>
      <button class="big-btn" id="vt-save">Fertig</button>`;
    if (txt) runGram('vt-gram', txt);
    $('#vt-save').onclick = () => {
      const k = document.querySelectorAll('[data-erw]:checked').length, r = k / all.length;
      const st = r >= 0.8 ? 3 : r >= 0.5 ? 2 : r > 0 ? 1 : 0;
      addXP(10 + st * 10, m.theme, 2 + st);
      toast(`${'⭐'.repeat(st) || '💪'} ${k} von ${all.length} Punkten des Erwartungshorizonts`);
      if (st === 3) confetti();
      window.appBack();
    };
  };
  show('speak');
}

// ---------- Quiz ----------
function mcItem(prompt, correct, wrongs, extra) {
  const opts = shuffle([correct, ...wrongs]);
  return Object.assign({ prompt, opts, ok: opts.indexOf(correct) }, extra || {});
}
function vocabItem(p, pool, theme) {
  const others = shuffle(pool.filter(x => x !== p)).slice(0, 3);
  if (Math.random() < 0.5) return mcItem(`Was bedeutet <span class="fr">« ${esc(p[0])} »</span>?`, esc(p[1]), others.map(o => esc(o[1])), { say: p[0], sayFirst: true, theme });
  return mcItem(`Wie heißt <b>„${esc(p[1])}“</b> auf Französisch?`, esc(p[0]), others.map(o => esc(o[0])), { say: p[0], theme });
}
function phraseItem(p, pool) {
  const others = shuffle(pool.filter(x => x[0] !== p[0])).slice(0, 3);
  return mcItem(`Wie sagt man: <b>„${esc(p[1])}“</b>?`, esc(p[0]), others.map(o => esc(o[0])), { say: p[0], tag: 'Redemittel' });
}
function fehlerItem(f) {
  const c = f.o[f.ok];
  return mcItem('Welcher Satz ist <b>korrekt</b>?', `<span class="fr">${esc(c)}</span>`, f.o.filter((x, i) => i !== f.ok).map(x => `<span class="fr">${esc(x)}</span>`), { expl: '📏 ' + esc(f.regel), say: c, tag: 'Fehler-Jagd' });
}
function duelItem(d) {
  const ans = shuffle(d.a);
  const isScene = d.q.startsWith('(');
  return { examiner: d.q, say: isScene ? '' : d.q, opts: ans.map(a => esc(a[0])), ok: ans.findIndex(a => a[1]), whys: ans.map(a => a[2]), theme: d.theme === 'allg' ? null : d.theme, tag: 'Dialog-Duell', sayAnswer: ans.find(a => a[1])[0] };
}
function matQuizItems(m) {
  const items = m.qcm.map(q => { const c = q.o[q.ok]; return mcItem(esc(q.q), esc(c), q.o.filter((x, i) => i !== q.ok).map(esc), { theme: m.theme, tag: 'Compréhension' }); });
  for (const v of m.vf || []) items.push({ prompt: `Vrai ou faux ? <span class="fr">${esc(v.s)}</span>`, opts: ['Vrai', 'Faux'], ok: v.ok ? 0 : 1, expl: '📌 ' + esc(v.expl), theme: m.theme, tag: 'Vrai ou faux', doc: m.id });
  return items.map(it => Object.assign({ doc: m.id }, it));
}
function allPhrases() { return I.PHRASEN.flatMap(k => k.liste); }
function duelRound(theme) {
  const pool = I.DIALOGE.filter(d => theme ? d.theme === theme || d.theme === 'allg' : true);
  const own = theme ? shuffle(pool.filter(d => d.theme === theme)).concat(shuffle(pool.filter(d => d.theme === 'allg')).slice(0, 2)) : shuffle(pool);
  return { title: '💬 Dialog-Duell', items: shuffle(own.slice(0, 6)).map(duelItem), duel: true, duelTheme: theme };
}
function seeded(seed) { let x = 0; for (const c of seed) x = (x * 31 + c.charCodeAt(0)) >>> 0; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
function dailyRound() {
  const rnd = seeded(today());
  const th = pick(I.THEMEN, rnd).id, voc = I.VOKABELN[th];
  const items = [
    ...shuffle(voc, rnd).slice(0, 2).map(p => vocabItem(p, voc, th)),
    ...shuffle(allPhrases(), rnd).slice(0, 2).map(p => phraseItem(p, allPhrases())),
    ...shuffle(I.FEHLER, rnd).slice(0, 2).map(fehlerItem),
    ...shuffle(I.DIALOGE, rnd).slice(0, 2).map(duelItem),
  ];
  const done = S.daily && S.daily.date === today();
  return { title: '🏆 Tages-Challenge', items, daily: !done, onFinish: r => { if (!done && r.correct >= 5) { S.daily = { date: today() }; S.dailyDone++; addXP(50); toast('🏆 Tages-Challenge geschafft: +50 XP'); } } };
}
function blitzRound() {
  const all = Object.keys(TH).flatMap(id => I.VOKABELN[id].map(p => [p, id]));
  const gen = () => { const r = Math.random(); if (r < 0.55) { const [p, id] = pick(all); return vocabItem(p, I.VOKABELN[id], id); } if (r < 0.8) return phraseItem(pick(allPhrases()), allPhrases()); return fehlerItem(pick(I.FEHLER)); };
  return { title: '⚡ Blitzrunde', blitz: 90, gen, items: [gen()] };
}

let Q = null;
function startQuiz(cfg) {
  Q = Object.assign({ i: 0, correct: 0, combo: 0, bestCombo: 0, results: [], xp: 0 }, cfg);
  $('#q-mode').textContent = Q.title;
  if (Q.blitz) {
    Q.end = Date.now() + Q.blitz * 1000;
    timers.push(setInterval(() => {
      const left = (Q.end - Date.now()) / 1000;
      $('#q-meta').innerHTML = `<span class="timer${left < 15 ? ' low' : ''}">${mmss(left)}</span> · ${Q.correct}`;
      if (left <= 0) { stopAll(); finishQuiz(); }
    }, 250));
  }
  show('quiz'); renderQ();
}
function renderQ() {
  const it = Q.items[Q.i], card = $('#q-card');
  if (!Q.blitz) {
    $('#q-meta').textContent = `${Q.i + 1}/${Q.items.length}`;
    $('#q-dots').innerHTML = Q.items.map((x, i) => `<span class="${i === Q.i ? 'cur' : Q.results[i] === true ? 'ok' : Q.results[i] === false ? 'bad' : ''}"></span>`).join('');
  } else $('#q-dots').innerHTML = '';
  $('#q-next').hidden = true;
  const tag = it.tag || (it.theme ? TH[it.theme].kh : 'Quiz');
  let head = `<div class="tag-row"><span class="tag">${esc(tag)}</span>${it.doc && !Q.blitz ? `<button class="pill" id="q-doc">📄 Text</button>` : ''}</div>`;
  if (it.examiner) head += `<div class="examiner"><div class="face">👩‍🏫</div><div class="bubble">${esc(it.examiner)}</div>${it.say ? sayBtn(it.say) : ''}</div><div class="prompt" style="font-size:.95rem">Welche Antwort ist die beste?</div>`;
  else head += `<div class="prompt">${it.prompt}</div>`;
  card.innerHTML = head + `<div class="choices">${it.opts.map((o, i) => `<button class="choice" data-i="${i}">${o}</button>`).join('')}</div><div id="q-fb"></div><div id="q-docbox"></div>`;
  const db = $('#q-doc'); if (db) db.onclick = () => { const b = $('#q-docbox'); b.innerHTML = b.innerHTML ? '' : `<div class="card" style="margin-top:12px;background:var(--bg)">${docHtml(MAT[it.doc])}</div>`; };
  card.querySelectorAll('.choice').forEach(b => b.onclick = () => answerQ(+b.dataset.i));
  if (it.examiner && it.say && S.set.auto) SP.speak(it.say);
  else if (it.sayFirst && S.set.auto && !Q.blitz) SP.speak(it.say);
}
function answerQ(i) {
  const it = Q.items[Q.i], ok = i === it.ok, card = $('#q-card');
  card.querySelectorAll('.choice').forEach((b, j) => {
    b.disabled = true;
    if (j === it.ok) b.classList.add('good'); else if (j === i) b.classList.add('wrong'); else b.classList.add('dim');
    if (it.whys && !Q.blitz) b.insertAdjacentHTML('beforeend', `<span class="why">${j === it.ok ? '✅ ' : '❌ '}${esc(it.whys[j])}</span>`);
  });
  Q.results[Q.i] = ok; S.answered++;
  if (ok) {
    Q.correct++; Q.combo++; S.correct++; Q.bestCombo = Math.max(Q.bestCombo, Q.combo); S.bestCombo = Math.max(S.bestCombo, Q.combo);
    const xp = Q.blitz ? 3 : 10 + (Q.combo >= 3 ? 5 : 0); Q.xp += xp; addXP(xp, it.theme, 1); vibrate(30);
  } else { Q.combo = 0; card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); vibrate([60, 40, 60]); save(); }
  if (Q.blitz) { const cur = Q; setTimeout(() => { if (Q !== cur || view !== 'quiz' || Date.now() > cur.end) return; Q.i++; Q.items.push(Q.gen()); renderQ(); }, ok ? 350 : 900); return; }
  const fb = $('#q-fb');
  fb.innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}">${ok ? pick(['Très bien ! ✨', 'Excellent ! 🎉', 'Parfait ! 👌', 'Bravo ! 🙌', 'C\'est ça ! 💪']) + (Q.combo >= 3 ? ` · 🔥 ${Q.combo}er-Serie` : '') : pick(['Pas tout à fait…', 'Presque ! 😅', 'Dommage !'])}</div>`
    + (it.expl ? `<div class="expl">${it.expl}</div>` : '')
    + (it.sayAnswer ? `<div class="tts-row"><button class="pill" data-say="${esc(it.sayAnswer)}">🔊 Beste Antwort anhören</button></div>` : '');
  if (it.say && !it.examiner && !it.sayFirst && S.set.auto) SP.speak(it.say);
  const nb = $('#q-next'); nb.hidden = false; nb.textContent = Q.i + 1 < Q.items.length ? 'Weiter ›' : 'Ergebnis ›';
  nb.onclick = () => { SP.stop(); if (Q.i + 1 < Q.items.length) { Q.i++; renderQ(); } else finishQuiz(); };
}
function finishQuiz() {
  const r = { correct: Q.correct, total: Q.blitz ? Q.i : Q.items.length };
  if (Q.blitz) { if (Q.correct > S.blitzHigh) { S.blitzHigh = Q.correct; toast('⚡ Neuer Rekord!'); } }
  if (Q.duel && r.correct === r.total) S.duelPerfect++;
  if (Q.onFinish) Q.onFinish(r);
  checkBadges(); save();
  const pct = r.total ? r.correct / r.total : 0;
  const cfg = Q;
  showResult({
    ico: Q.blitz ? '⚡' : pct === 1 ? '🏆' : pct >= 0.7 ? '🎉' : pct >= 0.4 ? '💪' : '📚',
    title: Q.blitz ? `${r.correct} Punkte!` : pct === 1 ? 'Parfait !' : pct >= 0.7 ? 'Très bien !' : pct >= 0.4 ? 'Pas mal !' : 'Courage !',
    text: Q.blitz ? `Rekord: ${S.blitzHigh}` : `${r.correct} von ${r.total} richtig`,
    stats: [[`+${Q.xp}`, 'XP'], [Q.bestCombo, 'beste Serie'], [Math.round(pct * 100) + ' %', 'Quote']],
    again: () => { const fresh = cfg.blitz ? blitzRound() : cfg.title.startsWith('🏆') ? dailyRound() : cfg.duel ? duelRound(cfg.duelTheme) : cfg; go(startQuiz, Object.assign({}, fresh, { i: 0, correct: 0, combo: 0, results: [], xp: 0 })); }
  });
  if (pct >= 0.8) confetti();
}
function showResult(o) {
  stopAll();
  $('#res-ico').textContent = o.ico; $('#res-title').textContent = o.title; $('#res-text').textContent = o.text;
  $('#res-stats').innerHTML = (o.stats || []).map(s => `<div><b>${s[0]}</b><small>${s[1]}</small></div>`).join('');
  $('#res-extra').innerHTML = o.extra || '';
  $('#res-again').hidden = !o.again; $('#res-again').onclick = o.again;
  show('result');
}

// ---------- Sprech-Training ----------
function connectorsIn(txt) { const t = ' ' + norm(txt).replace(/[^a-z0-9' ]/g, ' ') + ' '; return I.KONNEKTOREN.filter(k => t.includes(' ' + k + ' ')); }
function highlightConn(txt) {
  let h = esc(txt);
  const list = I.KONNEKTOREN.slice().sort((a, b) => b.length - a.length);
  // Markierung auf dem Originaltext: einfache, akzenttolerante Suche über Regex mit optionalen Akzenten
  const acc = { a: '[aàâä]', e: '[eéèêë]', i: '[iîï]', o: '[oôö]', u: '[uùûü]', c: '[cç]' };
  for (const k of list) {
    const re = new RegExp('(^|[^A-Za-zÀ-ÿ])(' + k.split('').map(ch => acc[ch] || (ch === "'" ? "['’]" : ch.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).join('') + ')(?=[^A-Za-zÀ-ÿ]|$)', 'gi');
    h = h.replace(re, (m0, pre, w) => pre + '\u0001' + w + '\u0002');
  }
  return h.replace(/\u0001/g, '<span class="hl">').replace(/\u0002/g, '</span>');
}
function analyse(q, txt) {
  const t = norm(txt);
  const hits = q.idees.map(id => id.kw.some(k => t.includes(norm(k))));
  const conn = connectorsIn(txt), w = words(txt);
  const ideaScore = hits.filter(Boolean).length / q.idees.length;
  const score = Math.round(ideaScore * 60 + Math.min(conn.length, 4) / 4 * 20 + Math.min(w, 60) / 60 * 20);
  const st = score >= 80 ? 3 : score >= 55 ? 2 : score >= 30 ? 1 : 0;
  return { hits, conn, w, score, st };
}
function speakPick(theme, n) {
  const pool = QUESTIONS.filter(q => !theme || q.theme === theme);
  // Ungeübte Fragen zuerst
  return shuffle(pool).sort((a, b) => (S.done[a.key] || 0) - (S.done[b.key] || 0)).slice(0, n);
}
let SPK = null;
function startSpeak(cfg) {
  SPK = Object.assign({ i: 0, xp: 0, stars: [] }, cfg);
  $('#s-mode').textContent = SPK.title;
  show('speak'); renderSpeak();
}
function renderSpeak() {
  stopAll();
  const q = SPK.questions[SPK.i];
  $('#s-meta').textContent = `${SPK.i + 1}/${SPK.questions.length}`;
  const m = MAT[q.mat || (q.key || '').split('#')[0]];
  $('#s-body').innerHTML = `<div class="card">
      <div class="tag-row"><span class="tag">${TH[q.theme].kh} · ${esc(TH[q.theme].fr)}</span>${m ? `<button class="pill" id="sp-ctx">📄 Material</button>` : ''}</div>
      <div id="sp-ctxbox"></div>
      <div class="examiner"><div class="face">👩‍🏫</div><div class="bubble">${esc(q.q)}<span class="de" id="sp-de" hidden>🇩🇪 ${esc(q.de)}</span></div>${sayBtn(q.q)}</div>
      <div class="tts-row" style="margin-top:0"><button class="pill" id="sp-help">🇩🇪 Übersetzung</button><button class="pill" id="sp-tips">💡 Worauf achten?</button></div>
      <div id="sp-tipbox"></div>
      ${micBlock('sp')}
    </div>
    <button class="big-btn" id="sp-eval">Antwort auswerten</button>
    <button class="ghost-btn" id="sp-skip">Überspringen ›</button>`;
  if (m) $('#sp-ctx').onclick = () => { const b = $('#sp-ctxbox'); b.innerHTML = b.innerHTML ? '' : `<div class="card" style="background:var(--bg)">${docHtml(m)}</div>`; };
  $('#sp-help').onclick = () => { $('#sp-de').hidden = !$('#sp-de').hidden; };
  $('#sp-tips').onclick = () => { const b = $('#sp-tipbox'); b.innerHTML = b.innerHTML ? '' : `<div class="expl">Gute Antworten (3–6 Sätze): eine klare Position, eine <b>Begründung</b>, ein <b>Beispiel</b> (aus dem Unterricht oder dem Alltag) und Konnektoren wie <i>d'abord, ensuite, cependant, par exemple, c'est pourquoi</i>. Es gibt ${q.idees.length} Kernideen, die die App erkennt.</div>`; };
  wireMic('sp');
  if (S.set.auto) SP.speak(q.q);
  $('#sp-skip').onclick = () => nextSpeak();
  $('#sp-eval').onclick = () => evalSpeak(q, $('#sp-txt').value.trim());
}
function evalSpeak(q, txt) {
  stopAll();
  const auto = !!txt;
  const a = auto ? analyse(q, txt) : null;
  const body = $('#s-body');
  body.innerHTML = `<div class="card">
    <div class="examiner"><div class="face">👩‍🏫</div><div class="bubble">${esc(q.q)}</div></div>
    ${auto ? `<div class="scorebox"><div><b>${'⭐'.repeat(a.st) || '–'}</b><small>Bewertung</small></div><div><b>${a.w}</b><small>Wörter</small></div><div><b>${a.conn.length}</b><small>Konnektoren</small></div>${GR ? '<div><b id="sp-nerr">…</b><small>Fehler</small></div>' : ''}</div>
      <h4>Kernideen</h4><ul class="ideas">${q.idees.map((id, i) => `<li><span class="ic">${a.hits[i] ? '✅' : '⬜'}</span><span>${esc(id.t)}</span></li>`).join('')}</ul>
      <h4>Deine Antwort</h4><p style="margin:4px 0">${highlightConn(txt)}</p>
      <small class="muted">${a.w < 25 ? '💡 Etwas ausführlicher! Im Prüfungsgespräch sollten Antworten mehrere Sätze lang sein. ' : ''}${a.conn.length < 2 ? '💡 Verbinde deine Gedanken mit Konnektoren (d\'abord, cependant, c\'est pourquoi …). ' : ''}Die Kernideen erkennt die App an Schlüsselwörtern.</small>${gramBox('sp-gram')}`
    : `<h4>Selbstcheck: Was hast du gesagt?</h4><ul class="ideas">${q.idees.map((id, i) => `<li><label><input type="checkbox" data-idea="${i}"> <span>${esc(id.t)}</span></label></li>`).join('')}</ul>`}
    <div class="model"><div class="mt"><span>💡 Musterantwort</span>${sayBtn(q.modele)}</div><p>${highlightConn(q.modele)}</p></div>
  </div>
  <button class="big-btn" id="sp-next">${SPK.i + 1 < SPK.questions.length ? 'Nächste Frage ›' : 'Fertig ›'}</button>
  <button class="ghost-btn" id="sp-retry">↺ Nochmal versuchen</button>`;
  let clean = false;
  if (auto) runGram('sp-gram', txt).then(r => { if (!r) return; const n = $('#sp-nerr'); if (n) n.textContent = r.hoerbar; clean = !r.hoerbar && a.w >= 25; if (clean && n) n.textContent = '0 ✨'; });
  $('#sp-retry').onclick = () => renderSpeak();
  $('#sp-next').onclick = () => {
    let st;
    if (auto) st = a.st;
    else { const r = document.querySelectorAll('[data-idea]:checked').length / q.idees.length; st = r >= 1 ? 3 : r >= 0.6 ? 2 : r > 0 ? 1 : 0; }
    const xp = 5 + st * 5 + (clean ? 5 : 0);
    if (clean) S.sansFaute = (S.sansFaute || 0) + 1;
    SPK.xp += xp; SPK.stars.push(st);
    S.speakN++; if (st === 3) S.speak3++;
    if (q.key) S.done[q.key] = Math.max(S.done[q.key] || 0, Math.max(st, 1));
    addXP(xp, q.theme, 1 + st);
    nextSpeak();
  };
}
function nextSpeak() {
  SP.stop();
  if (SPK.i + 1 < SPK.questions.length) { SPK.i++; renderSpeak(); return; }
  const n = SPK.stars.length, avg = n ? SPK.stars.reduce((a, b) => a + b, 0) / n : 0;
  const cfg = SPK;
  showResult({ ico: avg >= 2.5 ? '🌟' : avg >= 1.5 ? '🗣️' : '💪', title: avg >= 2.5 ? 'Magnifique !' : avg >= 1.5 ? 'Bien parlé !' : 'Continue comme ça !',
    text: `${n} Antworten gegeben`, stats: [[`+${SPK.xp}`, 'XP'], [avg.toFixed(1) + ' ⭐', 'Durchschnitt'], [S.speakN, 'Antworten gesamt']],
    again: () => go(startSpeak, Object.assign({}, cfg, { questions: cfg.pool === undefined ? cfg.questions : speakPick(cfg.pool, 5), i: 0, xp: 0, stars: [] })) });
  if (avg >= 2.5) confetti();
}

// ---------- Prüfungs-Simulation ----------
let sim = null;
const PHASES = ['prep', 'v1', 'g1', 'v2', 'g2', 'eval'];
const POINT_NAMES = ['ungenügend', 'mangelhaft', 'mangelhaft', 'mangelhaft', 'ausreichend', 'ausreichend', 'ausreichend', 'befriedigend', 'befriedigend', 'befriedigend', 'gut', 'gut', 'gut', 'sehr gut', 'sehr gut', 'sehr gut'];
function note(p) { return ['6', '5−', '5', '5+', '4−', '4', '4+', '3−', '3', '3+', '2−', '2', '2+', '1−', '1', '1+'][p]; }

function simSetup() {
  sim = { phase: 'setup', second: S.lastSecond || 'zufall', prep: 20 };
  $('#sim-meta').textContent = '';
  const render = () => {
    $('#sim-body').innerHTML = `<div class="phase"><div class="pt">Vorbereitung auf das 4. Prüfungsfach</div><h2>🎤 Deine Prüfung</h2><p>Zwei Aufgaben aus zwei Kurshalbjahren: dem 4. Kurshalbjahr und einem, das du wählst. Die Lehrkraft entscheidet, welches Thema zuerst kommt.</p></div>
      <div class="card">
        <h4 style="margin-top:0">Dein zweites Kurshalbjahr</h4>
        <div class="opt-group">${['q1', 'q2', 'q3'].map(id => `<button class="opt${sim.second === id ? ' on' : ''}" data-sec="${id}">${TH[id].icon} ${TH[id].kh.replace('. Kurshalbjahr', '. KHJ')}</button>`).join('')}<button class="opt${sim.second === 'zufall' ? ' on' : ''}" data-sec="zufall">🎲 Zufall</button></div>
        <small class="muted">+ immer: 💼 4. Kurshalbjahr (Le monde du travail)</small>
        <h4>Vorbereitungszeit</h4>
        <div class="opt-group">${[[20, '20 Min. (echt)'], [10, '10 Min.'], [5, '5 Min. (Turbo)']].map(([v, l]) => `<button class="opt${sim.prep === v ? ' on' : ''}" data-prep="${v}">${l}</button>`).join('')}</div>
        <label class="switch"><span>Prüferin liest die Fragen vor 🔊</span><input type="checkbox" id="o-auto" ${S.set.auto ? 'checked' : ''}></label>
        <label class="switch"><span>Fragen zusätzlich als Text zeigen</span><input type="checkbox" id="o-showq" ${S.set.showQ ? 'checked' : ''}></label>
      </div>
      <details class="box"><summary>ℹ️ So läuft die echte Prüfung ab</summary><div class="timeline">
        <div><b>20 Min.</b><span>Vorbereitung unter Aufsicht, mit ein- und zweisprachigem Wörterbuch</span></div>
        <div><b>~10 Min.</b><span><b>Teil 1:</b> unbekannter Text (max. 250 Wörter), Hörtext oder Grafik mit zwei Arbeitsaufträgen – erst Vortrag, nach etwa der Hälfte Gespräch</span></div>
        <div><b>~10 Min.</b><span><b>Teil 2:</b> Zitat oder pointierte Aussage mit einem Arbeitsauftrag – wieder Vortrag, dann Gespräch</span></div>
        <div><b>Note</b><span>je Teil 60 % Sprache + 40 % Inhalt, beide Teile zählen 50 %</span></div></div></details>
      <button class="big-btn red" id="sim-go">Los geht's – Aufgaben ziehen 🎲</button>`;
    document.querySelectorAll('[data-sec]').forEach(b => b.onclick = () => { sim.second = b.dataset.sec; render(); });
    document.querySelectorAll('[data-prep]').forEach(b => b.onclick = () => { sim.prep = +b.dataset.prep; render(); });
    $('#o-auto').onchange = e => { S.set.auto = e.target.checked; save(); };
    $('#o-showq').onchange = e => { S.set.showQ = e.target.checked; save(); };
    $('#sim-go').onclick = simDraw;
  };
  render(); show('sim');
}
function leastUsed(list) {
  const used = S.simUsed || {};
  const min = Math.min(...list.map(m => used[m.id] || 0));
  return pick(list.filter(m => (used[m.id] || 0) === min));
}
function simDraw() {
  S.lastSecond = sim.second;
  const second = sim.second === 'zufall' ? pick(['q1', 'q2', 'q3']) : sim.second;
  const [t1, t2] = Math.random() < 0.5 ? ['q4', second] : [second, 'q4'];
  const mat1 = leastUsed(MATS.filter(m => m.theme === t1 && m.kind !== 'zitat'));
  const mat2 = leastUsed(MATS.filter(m => m.theme === t2 && m.kind === 'zitat'));
  S.simUsed = S.simUsed || {}; S.simUsed[mat1.id] = (S.simUsed[mat1.id] || 0) + 1; S.simUsed[mat2.id] = (S.simUsed[mat2.id] || 0) + 1; save();
  Object.assign(sim, { t1, t2, mat1: mat1.id, mat2: mat2.id, notes: '', tx: { v1: '', v2: '' }, ans: { g1: [], g2: [] }, times: {}, gi: 0 });
  simPhase('prep');
}
function simSteps() { const k = PHASES.indexOf(sim.phase); return `<div class="steps">${PHASES.map((p, i) => `<span class="${i < k ? 'done' : i === k ? 'cur' : ''}"></span>`).join('')}</div>`; }
function simPhase(p) {
  stopAll(); sim.phase = p; sim.gi = 0;
  ({ prep: simPrep, v1: () => simVortrag(1), g1: () => simGespraech(1), v2: () => simVortrag(2), g2: () => simGespraech(2), eval: simEval })[p]();
  window.scrollTo(0, 0);
}
function aufgabeCard(n, m, open) {
  const t = TH[m.theme];
  return `<details class="box"${open ? ' open' : ''}><summary>Aufgabe ${n} · ${t.icon} ${t.kh}</summary>${docHtml(m)}<h4>${consignesOf(m).length > 1 ? 'Arbeitsaufträge' : 'Arbeitsauftrag'}</h4>${consHtml(m)}</details>`;
}
function simPrep() {
  const m1 = MAT[sim.mat1], m2 = MAT[sim.mat2];
  const voc = [...I.VOKABELN[sim.t1], ...I.VOKABELN[sim.t2], ...I.VOKABELN.methode].sort((a, b) => norm(a[0]).localeCompare(norm(b[0])));
  $('#sim-meta').innerHTML = '<span class="timer" id="sim-t">–</span>';
  $('#sim-body').innerHTML = simSteps() + `<div class="phase"><div class="pt">Vorbereitungszeit</div><div class="bigtimer" id="sim-big"></div><p>Lies beide Aufgaben, mach dir Stichpunkte. Notizen darfst du in der Prüfung benutzen – aber nicht ablesen!</p></div>
    ${aufgabeCard(1, m1, true)}${aufgabeCard(2, m2, true)}
    <div class="card"><h3>📝 Deine Notizen</h3><textarea class="notes" id="sim-notes" placeholder="Stichpunkte: Einleitung, Aufgabe 1, Aufgabe 2, Beispiele aus dem Unterricht …">${esc(sim.notes)}</textarea></div>
    <details class="box"><summary>📕 Wörterbuch (in der Prüfung erlaubt)</summary><div class="vocab-list">${voc.map(v => `<div><b>${esc(v[0])}</b> – ${esc(v[1])}</div>`).join('')}</div></details>
    <details class="box"><summary>🧰 Redemittel (nur im Training)</summary>${I.PHRASEN.map(k => `<h4>${k.ico} ${k.kat}</h4>` + k.liste.map(p => `<div><b>${esc(p[0])}</b> <small class="muted">– ${esc(p[1])}</small></div>`).join('')).join('')}</details>
    <button class="big-btn red" id="sim-next">Vorbereitung beenden → Prüfung beginnt</button>`;
  $('#sim-notes').oninput = e => { sim.notes = e.target.value; };
  const clock = { countdown: sim.prep * 60, onEnd: () => toast('⏰ Vorbereitungszeit vorbei – die Prüfung beginnt!') };
  const big = () => { const b = $('#sim-big'), t = $('#sim-t'); if (b && t) { b.textContent = t.textContent; b.classList.toggle('low', t.classList.contains('low')); } };
  startClock('sim-t', clock); timers.push(setInterval(big, 500)); big();
  $('#sim-next').onclick = () => simPhase('v1');
}
function notesBox() { return sim.notes.trim() ? `<details class="box"><summary>📝 Meine Notizen</summary><p style="white-space:pre-wrap;margin:0">${esc(sim.notes)}</p></details>` : ''; }
function simVortrag(part) {
  const m = MAT[part === 1 ? sim.mat1 : sim.mat2];
  $('#sim-meta').innerHTML = '<span class="timer" id="sim-t">0:00</span>';
  const opener = part === 1 ? 'Bonjour. Vous avez eu le temps de vous préparer. Nous commençons par la première partie. Vous pouvez commencer quand vous voulez.' : 'Merci. Passons maintenant à la deuxième partie. Je vous écoute.';
  $('#sim-body').innerHTML = simSteps() + `<div class="phase"><div class="pt">Teil ${part} · Vortrag</div><div class="bigtimer" id="sim-big">0:00</div><p>Stelle deine Überlegungen zusammenhängend vor (ca. 5 Min.).</p></div>
    <div class="card"><div class="examiner"><div class="face">👩‍🏫</div><div class="bubble">${esc(opener)}</div>${sayBtn(opener)}</div>${consHtml(m)}</div>
    ${aufgabeCard(part, m, false)}${notesBox()}
    <div class="card"><h3>🎙️ Dein Vortrag</h3>${micBlock('sv')}</div>
    <button class="big-btn" id="sim-next">Vortrag beenden → Prüfungsgespräch</button>`;
  $('#sv-txt').value = sim.tx['v' + part];
  wireMic('sv', v => { sim.tx['v' + part] = v; });
  const el2 = startClock('sim-t', { target: 300, msg: '⏰ Ca. 5 Minuten – die Prüferin würde jetzt ins Gespräch überleiten.' });
  timers.push(setInterval(() => { const b = $('#sim-big'), t = $('#sim-t'); if (b && t) { b.textContent = t.textContent; b.classList.toggle('low', t.classList.contains('low')); } }, 500));
  if (S.set.auto) SP.speak(opener);
  $('#sim-next').onclick = () => { sim.times['v' + part] = el2(); sim.tx['v' + part] = $('#sv-txt').value; simPhase('g' + part); };
}
function simGespraech(part) {
  const m = MAT[part === 1 ? sim.mat1 : sim.mat2], qs = m.gespraech, i = sim.gi, q = qs[i];
  $('#sim-meta').innerHTML = `<span class="timer" id="sim-t">0:00</span>`;
  const lead = i === 0 ? 'Merci. J\'ai maintenant quelques questions. ' : '';
  $('#sim-body').innerHTML = simSteps() + `<div class="phase"><div class="pt">Teil ${part} · Prüfungsgespräch · Frage ${i + 1}/${qs.length}</div><p>Antworte ausführlich, begründe, gib Beispiele. Nachfragen ist erlaubt.</p></div>
    <div class="card"><div class="examiner"><div class="face">👩‍🏫</div><div class="bubble" id="sg-bubble">${S.set.showQ ? esc(lead + q.q) : '<i>🔊 (Frage nur gehört)</i> <button class="pill" id="sg-show">Text zeigen</button>'}</div>${sayBtn(lead + q.q, '🔁')}</div>
    ${micBlock('sg')}</div>${aufgabeCard(part, m, false)}
    <button class="big-btn" id="sim-next">${i + 1 < qs.length ? 'Antwort fertig → nächste Frage' : part === 1 ? 'Teil 1 beendet → Teil 2' : 'Prüfung beenden → Auswertung'}</button>`;
  const sh = $('#sg-show'); if (sh) sh.onclick = () => { $('#sg-bubble').textContent = lead + q.q; };
  $('#sg-txt').value = sim.ans['g' + part][i] || '';
  wireMic('sg', v => { sim.ans['g' + part][i] = v; });
  startClock('sim-t', { target: 120, msg: '⏰ Gute Antworten sind ausführlich, aber nicht endlos – ca. 1–2 Min.' });
  if (S.set.auto) SP.speak(lead + q.q);
  $('#sim-next').onclick = () => {
    sim.ans['g' + part][i] = $('#sg-txt').value;
    if (i + 1 < qs.length) { stopAll(); sim.gi++; simGespraech(part); window.scrollTo(0, 0); }
    else simPhase(part === 1 ? 'v2' : 'eval');
  };
}
function simEval() {
  const parts = [1, 2].map(p => ({ p, m: MAT[p === 1 ? sim.mat1 : sim.mat2] }));
  sim.rate = sim.rate || { s1: 8, i1: 8, s2: 8, i2: 8 };
  $('#sim-meta').textContent = '';
  if (S.set.auto) SP.speak('Merci, l\'épreuve est terminée. Au revoir !');
  const partHtml = ({ p, m }) => {
    const erw = erwOf(m), tv = sim.tx['v' + p] || '';
    return `<div class="card"><div class="tag-row"><span class="tag">Teil ${p} · ${TH[m.theme].kh}</span><small class="muted">${sim.times['v' + p] ? 'Vortrag ' + mmss(sim.times['v' + p]) : ''}</small></div>
      <h3>${m.kind === 'zitat' ? '« ' + esc(m.zitat) + ' »' : esc(m.titre)}</h3>
      <h4>📋 Erwartungshorizont – was hast du angesprochen?</h4>
      ${erw.map(e => `<ul class="ideas">${e.map(x => `<li><label><input type="checkbox"> <span>${esc(x)}</span></label></li>`).join('')}</ul>`).join('')}
      ${tv.trim() ? `<details class="box" style="box-shadow:none;background:var(--bg)"><summary>Dein Vortrag (${words(tv)} Wörter, ${connectorsIn(tv).length} Konnektoren)</summary><p>${highlightConn(tv)}</p></details>` : ''}
      <h4>💬 Gespräch</h4>
      ${m.gespraech.map((q, i) => { const a = (sim.ans['g' + p][i] || '').trim(), r = a ? analyse(q, a) : null; return `<details class="box" style="box-shadow:none;background:var(--bg)"><summary>${r ? '⭐'.repeat(r.st) || '☆' : '❔'} ${esc(q.q)}</summary>
        ${r ? `<ul class="ideas">${q.idees.map((id, j) => `<li><span class="ic">${r.hits[j] ? '✅' : '⬜'}</span><span>${esc(id.t)}</span></li>`).join('')}</ul><p><b>Du:</b> ${highlightConn(a)}</p>` : `<ul class="ideas">${q.idees.map(id => `<li><span class="ic">•</span><span>${esc(id.t)}</span></li>`).join('')}</ul>`}
        <div class="model"><div class="mt"><span>💡 Musterantwort</span>${sayBtn(q.modele)}</div><p>${esc(q.modele)}</p></div></details>`; }).join('')}
      ${gramBox('sim-gram' + p)}
      ${slider('s' + p, 'Sprache (60 %)', 'Wortschatz & Grammatik (Bandbreite, Korrektheit) · Aussprache & Intonation · Flüssigkeit & Zusammenhang · Eigenständigkeit (wenig Einhilfen)')}
      ${slider('i' + p, 'Inhalt (40 %)', 'Aufgabenbezug · Fachwissen aus dem Unterricht · Reflexion · begründetes Urteil')}
      <div class="muted" style="font-size:.85rem" id="res-p${p}"></div></div>`;
  };
  $('#sim-body').innerHTML = simSteps() + `<div class="phase"><div class="pt">Auswertung</div><h2>Merci, c'est terminé ! 👏</h2><p>Hake ab, was du gesagt hast, vergleiche mit den Musterantworten und schätze dich dann ehrlich ein – so wie die Prüfungskommission.</p></div>
    ${parts.map(partHtml).join('')}
    <div class="grade" id="sim-grade"></div>
    <details class="box"><summary>ℹ️ Wie wird gerechnet?</summary><p style="margin:0;font-size:.9rem">Pro Prüfungsteil zählt die sprachliche Leistung 60 % und die inhaltliche 40 %. Beide Teile gehen mit je 50 % in die Gesamtnote ein. Ist Sprache oder Inhalt eines Teils ungenügend (0 Punkte), kann dieser Teil höchstens 3 Punkte bekommen (AV Prüfungen, Anlage 1c).</p></details>
    <button class="big-btn green" id="sim-save">Ergebnis speichern (+100 XP)</button>`;
  for (const { p, m } of parts) {
    const all = [sim.tx['v' + p] || ''].concat(m.gespraech.map((q, i) => sim.ans['g' + p][i] || '')).map(x => x.trim()).filter(Boolean).join('\n\n');
    if (all) runGram('sim-gram' + p, all).then(r => { const b = $('#sim-gram' + p); if (r && b) b.insertAdjacentHTML('beforeend', `<p class="muted" style="font-size:.82rem;margin:6px 0 0">👉 ${r.hoerbar} hörbare Fehler in ${all.split(/\s+/).length} Wörtern – nutze das für deine Einschätzung bei „Sprache“.</p>`); });
    else { const b = $('#sim-gram' + p); if (b) b.remove(); }
  }
  const upd = () => {
    const part = p => { const s = sim.rate['s' + p], i = sim.rate['i' + p]; let v = Math.round(0.6 * s + 0.4 * i); if (s === 0 || i === 0) v = Math.min(v, 3); return v; };
    const p1 = part(1), p2 = part(2), tot = Math.round((p1 + p2) / 2);
    $('#res-p1').textContent = `Teil 1: ${p1} Punkte`; $('#res-p2').textContent = `Teil 2: ${p2} Punkte`;
    $('#sim-grade').innerHTML = `<small>Geschätztes Ergebnis</small><b>${tot} Punkte</b><small>Note ${note(tot)} · ${POINT_NAMES[tot]}</small>`;
    sim.total = tot;
  };
  document.querySelectorAll('[data-rate]').forEach(inp => {
    inp.value = sim.rate[inp.dataset.rate];
    inp.oninput = () => { sim.rate[inp.dataset.rate] = +inp.value; $('#v-' + inp.dataset.rate).textContent = `${inp.value} P. · ${POINT_NAMES[+inp.value]}`; upd(); };
    inp.oninput();
  });
  $('#sim-save').onclick = () => {
    const pts = sim.total;
    S.sims.push({ date: today(), pts, t: [sim.t1, sim.t2] });
    for (const p of [1, 2]) { const m = MAT[p === 1 ? sim.mat1 : sim.mat2]; m.gespraech.forEach((q, i) => { const a = (sim.ans['g' + p][i] || '').trim(); if (a) { const k = m.id + '#' + i; S.done[k] = Math.max(S.done[k] || 0, Math.max(1, analyse(q, a).st)); } }); }
    addXP(100, sim.t1, 8); addXP(0, sim.t2, 8);
    confetti();
    const hist = S.sims.slice(-5).map(x => `<div class="phr"><span class="pf"><b>${x.pts} Punkte (Note ${note(x.pts)})</b><small>${x.date} · ${x.t.map(id => TH[id].kh).join(' + ')}</small></span></div>`).join('');
    sim = null;
    showResult({ ico: pts >= 13 ? '🥇' : pts >= 10 ? '🎉' : pts >= 5 ? '👍' : '💪', title: pts >= 13 ? 'Excellent !' : pts >= 10 ? 'Très bien !' : pts >= 5 ? 'C\'est passé !' : 'On continue !',
      text: `${pts} Punkte · Note ${note(pts)} (Selbsteinschätzung)`, stats: [['+100', 'XP'], [S.sims.length, 'Simulationen'], [Math.max(...S.sims.map(x => x.pts)), 'Bestwert']],
      extra: `<h2 class="sec">Letzte Simulationen</h2><div class="card">${hist}</div>`, again: () => { stack = [[renderHome, []]]; go(simSetup); } });
  };
}
function slider(id, label, help) {
  return `<div class="slider"><div class="sl"><span>${label}</span><span id="v-${id}"></span></div><input type="range" min="0" max="15" step="1" data-rate="${id}"><small>${help}</small></div>`;
}

// ---------- Listen & Infos ----------
function openPhrasen() {
  $('#pg-title').textContent = '🧰 Redemittel';
  $('#pg-body').innerHTML = `<button class="big-btn" id="ph-quiz">🎯 Redemittel-Quiz (10 Fragen)</button><p class="desc" style="margin-top:12px">Diese Wendungen helfen dir, in der Prüfung flüssig und strukturiert zu sprechen. Tippe auf 🔊 zum Anhören und Nachsprechen.</p>`
    + I.PHRASEN.map(k => `<h2 class="sec">${k.ico} ${k.kat}</h2><div class="card">${k.liste.map(p => `<div class="phr"><span class="pf"><b>${esc(p[0])}</b><small>${esc(p[1])}</small></span>${sayBtn(p[0])}</div>`).join('')}</div>`).join('');
  $('#ph-quiz').onclick = () => go(startQuiz, { title: '🧰 Redemittel-Quiz', items: shuffle(allPhrases()).slice(0, 10).map(p => phraseItem(p, allPhrases())) });
  show('page');
}
function openVocab(id) {
  const list = I.VOKABELN[id], t = TH[id];
  $('#pg-title').textContent = t ? `📒 Wortschatz · ${t.kh}` : '🔤 Methoden-Wörter';
  $('#pg-body').innerHTML = `<button class="big-btn" id="vo-quiz">🎯 Quiz (10 Wörter)</button><div class="card" style="margin-top:12px">${list.map(p => `<div class="phr"><span class="pf"><b>${esc(p[0])}</b><small>${esc(p[1])}</small></span>${sayBtn(p[0])}</div>`).join('')}</div>`;
  $('#vo-quiz').onclick = () => go(startQuiz, { title: t ? `🔤 Vokabeln · ${t.kh}` : '🔤 Methoden-Wörter', items: shuffle(list).slice(0, 10).map(p => vocabItem(p, list, t ? id : null)) });
  show('page');
}
function openInfo() {
  $('#pg-title').textContent = 'ℹ️ So läuft die Prüfung';
  $('#pg-body').innerHTML = `<div class="card info">
    <p>Französisch als <b>4. Prüfungsfach</b> (mündlich) im Berliner Abitur, gültig für Grund- und Leistungskurs. Grundlage: AV Prüfungen, Anlage 1c Nr. 3, und Fachbrief Moderne Fremdsprachen Nr. 14.</p>
    <h3>⏱️ Ablauf</h3>
    <div class="timeline">
      <div><b>20 Min.</b><span>Vorbereitung unter Aufsicht (in der Regel 20 Min.). Ein- und zweisprachiges Wörterbuch werden gestellt.</span></div>
      <div><b>Teil 1</b><span>Unbekanntes Material: Text (max. 250 Wörter inkl. Einleitung), Hör- oder Hörsehtext (3–5 Min.) oder visuelles Material (Bild, Cartoon, Statistik, Grafik). Dazu <b>zwei Arbeitsaufträge</b> – meist eine gelenkte Zusammenfassung und eine Stellungnahme.</span></div>
      <div><b>Teil 2</b><span>Kurze, pointierte Aussage oder Zitat mit <b>einem Arbeitsauftrag</b> zum zweiten Thema (manchmal auch visuelles Material).</span></div>
      <div><b>20 Min.</b><span>Prüfung insgesamt, ca. 10 Min. pro Teil. In jedem Teil: erst dein <b>Vortrag</b>, nach etwa der Hälfte <b>Prüfungsgespräch</b> – erläutern, vertiefen, in größere Zusammenhänge stellen.</span></div>
    </div>
    <h3>📚 Themen</h3>
    <p>Die beiden Aufgaben beziehen sich auf das <b>zuletzt belegte Kurshalbjahr</b> (4. KHJ) und ein <b>weiteres, selbst gewähltes</b>. Die Lehrkraft entscheidet, welches zuerst drankommt. Es gibt keine Wahlaufgaben. Die Aufgaben müssen sich nicht an die Schwerpunkte der schriftlichen Prüfung halten, sondern dürfen auch andere im Kurshalbjahr behandelte Unterthemen aufgreifen.</p>
    <ul>${I.THEMEN.map(t => `<li><b>${t.kh}</b> (${t.de}): <i>${esc(t.fr)}</i></li>`).join('')}</ul>
    <h3>🗣️ Sprache</h3><p>Die ganze Prüfung läuft auf <b>Französisch</b>, auch die Aufgabenstellung. Deutsch nur ausnahmsweise, um sprachliche Unklarheiten zu klären.</p>
    <h3>⚖️ Bewertung</h3>
    <ul><li><b>Sprachliche Leistung: 60 %</b>: Bandbreite und Korrektheit von Wortschatz und Grammatik, Aussprache und Intonation, Flüssigkeit und Kohärenz, Eigenständigkeit, Adressatenbezug. Berücksichtigt wird auch, ob Einhilfen nötig waren.</li>
    <li><b>Inhaltliche Leistung: 40 %</b>: Fachwissen und Methoden, Reflexions- und Urteilsfähigkeit.</li>
    <li>Beide Prüfungsteile zählen je <b>50 %</b>.</li>
    <li>Ist Sprache oder Inhalt in einem Teil ungenügend (0 Punkte), bekommt der Teil höchstens 3 Punkte.</li></ul>
    <h3>💡 Tipps</h3>
    <ul><li>Nutze die Vorbereitungszeit für <b>Stichpunkte</b>, nicht für ganze Sätze, und lies nicht ab.</li>
    <li>Gliedere deinen Vortrag hörbar: <i>D'abord… ensuite… enfin…</i></li>
    <li>Bringe <b>Wissen aus dem Unterricht</b> ein: Romane, Filme, Texte, Fakten.</li>
    <li>Im Gespräch: Nachfragen ist erlaubt (<i>Pourriez-vous répéter ?</i>). Einwände nicht abwehren, sondern nuanciert darauf eingehen.</li>
    <li>Wenn dir ein Wort fehlt, umschreibe es (<i>C'est quelque chose qui…</i>).</li></ul>
    <h3>🎓 5. Prüfungskomponente</h3><p>Ist Französisch Referenzfach der Präsentationsprüfung, findet sie auf Französisch statt, die schriftliche Ausarbeitung ebenfalls (AV Prüfungen, Anlage 1c Nr. 4.1).</p>
    <h3>🔗 Quellen</h3><div class="src-list">
      <a href="https://www.berlin.de/sen/bildung/schule/rechtsvorschriften/av-pruefungen.pdf" target="_blank" rel="noopener">AV Prüfungen (Anlage 1c Französisch, Nr. 3: Mündliche Prüfung) ↗</a>
      <a href="https://schulportal.berlin.de/get-data/2617bf4e-a9a3-b24f-a644-3d0b51b1b2d1/Fachbrief_MFS_14.pdf" target="_blank" rel="noopener">Fachbrief Moderne Fremdsprachen Nr. 14, Kap. 5: 4. Prüfungsfach ↗</a>
      <a href="https://www.berlin.de/sen/bildung/schule/pruefungen-und-abschluesse/abitur/ps_franzoesisch_2027_gk.pdf" target="_blank" rel="noopener">Prüfungsschwerpunkte Französisch 2027 (GK) ↗</a>
      <a href="https://www.berlin.de/sen/bildung/schule/pruefungen-und-abschluesse/abitur/ps_franzosisch_2028_gk.pdf" target="_blank" rel="noopener">Prüfungsschwerpunkte Französisch 2028 (GK) ↗</a>
    </div><p class="muted" style="font-size:.82rem">Im Zweifel gilt, was deine Schule und deine Lehrkraft sagen.</p></div>`;
  show('page');
}
function openBadges() {
  const st = abiInfo();
  $('#stats').innerHTML = `<div><b>${S.xp}</b><small>XP</small></div><div><b>${S.correct}</b><small>richtig</small></div><div><b>${S.speakN}</b><small>Antworten</small></div>
    <div><b>${S.sims.length}</b><small>Simulationen</small></div><div><b>${st.pct} %</b><small>Abi-Fortschritt</small></div><div><b>${S.bestCombo}</b><small>beste Serie</small></div>`;
  const rates = [[0.8, 'Langsam'], [0.95, 'Normal'], [1.1, 'Schnell']];
  $('#settings').innerHTML = `<div class="switch"><span>Sprechtempo der Prüferin</span></div><div class="opt-group" style="margin-top:0">${rates.map(([r, l]) => `<button class="opt${S.set.rate === r ? ' on' : ''}" data-rate-tts="${r}">${l}</button>`).join('')}<button class="opt" data-say="Bonjour ! Je suis votre examinatrice. Vous pouvez commencer quand vous voulez.">🔊 Test</button></div>
    <label class="switch"><span>Fragen automatisch vorlesen</span><input type="checkbox" id="st-auto" ${S.set.auto ? 'checked' : ''}></label>
    <label class="switch"><span>Fragen in der Simulation als Text zeigen</span><input type="checkbox" id="st-showq" ${S.set.showQ ? 'checked' : ''}></label>
    <label class="switch"><span>Grammatik online prüfen (LanguageTool)</span><input type="checkbox" id="st-gram" ${S.set.gram !== false ? 'checked' : ''}></label>
    <small class="muted">Beim Online-Check wird deine Antwort an die Server von LanguageTool (languagetool.org) geschickt. Ohne Online-Check prüfen nur die App-eigenen Regeln.</small><br>
    <small class="muted">${SP.canSpeak() ? '' : '🔇 Sprachausgabe wird auf diesem Gerät nicht unterstützt. '}${SP.canListen() ? '🎤 Spracherkennung verfügbar.' : '🎤 Spracherkennung hier nicht verfügbar – du kannst Antworten tippen oder selbst abhaken.'}</small>`;
  document.querySelectorAll('[data-rate-tts]').forEach(b => b.onclick = () => { S.set.rate = +b.dataset.rateTts; SP.setRate(S.set.rate); save(); openBadges(); SP.speak('Voici ma nouvelle vitesse.'); });
  $('#st-auto').onchange = e => { S.set.auto = e.target.checked; save(); };
  $('#st-showq').onchange = e => { S.set.showQ = e.target.checked; save(); };
  $('#st-gram').onchange = e => { S.set.gram = e.target.checked; save(); };
  $('#badge-grid').innerHTML = BADGES.map(b => `<div class="badge${S.badges.includes(b[0]) ? '' : ' locked'}"><div class="bi">${b[1]}</div><b>${b[2]}</b><small>${b[3]}</small></div>`).join('');
  let armed = false;
  const box = $('#reset-box'); box.innerHTML = '<button class="ghost-btn danger" id="btn-reset">Fortschritt zurücksetzen</button>';
  $('#btn-reset').onclick = () => {
    if (!armed) { armed = true; $('#btn-reset').textContent = '⚠️ Wirklich alles löschen? Nochmal tippen'; setTimeout(() => { armed = false; const b = $('#btn-reset'); if (b) b.textContent = 'Fortschritt zurücksetzen'; }, 4000); return; }
    const set = S.set; S = fresh(); S.set = set; save(); toast('Fortschritt zurückgesetzt'); goHome();
  };
  show('badges');
}

// ---------- Start ----------
goHome();
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
window.__app = { S: () => S, MATS, QUESTIONS, analyse, norm, connectorsIn };
})();
