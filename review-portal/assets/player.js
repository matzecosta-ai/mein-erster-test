// Review-Player: frame-genaues Spulen, Timeline-Marker, Kommentare mit Zeichnungen, Versionen
(function () {
  'use strict';
  const R = window.REVIEW;
  const $ = (id) => document.getElementById(id);

  const video = $('video'), stage = $('stage'), canvas = $('overlay'), ctx = canvas.getContext('2d');
  const timeline = $('timeline'), playedEl = $('played'), bufferedEl = $('buffered'), playhead = $('playhead');
  const markersEl = $('markers'), hoverTc = $('hoverTc'), tcEl = $('tc'), tcDur = $('tcDur');
  const listEl = $('comments'), composer = $('composer'), textEl = $('commentText'), nameEl = $('authorName');
  const composerTc = $('composerTc'), stageMsg = $('stageMsg');

  // ---------- Zustand ----------
  let version = null;          // aktuelle Version
  let fps = 25, nominal = 25;  // exakte und gerundete Framerate
  let totalFrames = 0;
  let comments = [];
  let filter = 'all';
  let selectedId = null;
  let showFrameNumber = false;
  let pendingFrame = null;     // Ziel-Frame während eines laufenden Sprungs
  let mediaTime = 0;           // Zeit des angezeigten Frames (genauer als currentTime)
  let tool = null, color = '#ff3b30';
  let draft = [];              // Zeichnung für den nächsten Kommentar
  let drawingNow = null;
  let lastJson = '';

  const FPS = { '23.976': 24000 / 1001, '29.97': 30000 / 1001, '59.94': 60000 / 1001 };
  const pad = (n) => String(n).padStart(2, '0');

  function tc(frame) {
    const f = Math.max(0, frame) + (version ? version.startFrame : 0);
    const s = Math.floor(f / nominal);
    return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}:${pad(f % nominal)}`;
  }
  const label = (frame) => (showFrameNumber ? `Frame ${frame}` : tc(frame));

  function frameNow() {
    if (pendingFrame !== null) return pendingFrame;
    const t = video.paused ? video.currentTime : mediaTime || video.currentTime;
    return Math.min(Math.max(totalFrames - 1, 0), Math.floor(t * fps + 1e-3));
  }

  function seekFrame(n) {
    if (!totalFrames) return;
    n = Math.max(0, Math.min(totalFrames - 1, Math.round(n)));
    pendingFrame = n;
    // Mitte des Frames ansteuern, damit Rundungsfehler nicht im Nachbar-Frame landen
    video.currentTime = Math.min((n + 0.5) / fps, Math.max(0, video.duration - 0.001));
    mediaTime = n / fps;
    render();
  }

  function step(delta) {
    if (!video.paused) video.pause();
    seekFrame(frameNow() + delta);
  }

  // ---------- Anzeige ----------
  function render() {
    const f = frameNow();
    tcEl.textContent = label(f);
    composerTc.textContent = label(f);
    const pct = totalFrames > 1 ? (f / (totalFrames - 1)) * 100 : 0;
    playedEl.style.width = pct + '%';
    playhead.style.left = pct + '%';
    $('btnPlay').textContent = video.paused ? '▶' : '❚❚';
    drawOverlay();
  }

  function loop() {
    render();
    if (!video.paused) requestAnimationFrame(loop);
  }

  if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
    const onFrame = (_now, meta) => {
      mediaTime = meta.mediaTime;
      if (pendingFrame === null) render();
      video.requestVideoFrameCallback(onFrame);
    };
    video.requestVideoFrameCallback(onFrame);
  }

  video.addEventListener('play', () => { pendingFrame = null; loop(); });
  video.addEventListener('pause', () => { mediaTime = video.currentTime; render(); });
  video.addEventListener('seeked', () => { pendingFrame = null; if (video.paused) mediaTime = video.currentTime; render(); });
  video.addEventListener('timeupdate', () => { if (video.paused) render(); });
  video.addEventListener('progress', updateBuffered);
  video.addEventListener('loadedmetadata', () => {
    totalFrames = Math.max(1, Math.round(video.duration * fps));
    tcDur.textContent = tc(totalFrames - 1);
    stageMsg.hidden = true;
    resizeCanvas();
    renderMarkers();
    if (restoreFrame !== null) { seekFrame(Math.min(restoreFrame, totalFrames - 1)); restoreFrame = null; }
    else render();
    if (pendingSelect) { const id = pendingSelect; pendingSelect = null; select(id, true); }
  });
  video.addEventListener('waiting', () => stage.classList.add('loading'));
  video.addEventListener('canplay', () => stage.classList.remove('loading'));
  video.addEventListener('error', () => {
    stageMsg.hidden = false;
    stageMsg.textContent = 'Das Video kann in diesem Browser nicht abgespielt werden. Bitte MP4 (H.264) verwenden.';
  });
  video.addEventListener('click', () => { if (!tool) togglePlay(); });

  function updateBuffered() {
    if (!video.duration || !video.buffered.length) return;
    let end = 0;
    for (let i = 0; i < video.buffered.length; i++) {
      if (video.buffered.start(i) <= video.currentTime + 0.5) end = Math.max(end, video.buffered.end(i));
    }
    bufferedEl.style.width = (end / video.duration) * 100 + '%';
  }

  function togglePlay() {
    if (video.paused) {
      if (frameNow() >= totalFrames - 1) seekFrame(0);
      video.play().catch(() => {});
    } else video.pause();
  }

  // ---------- Timeline ----------
  function frameFromEvent(e) {
    const r = timeline.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    return Math.round(x * (totalFrames - 1));
  }
  let scrubbing = false, wasPlaying = false;
  timeline.addEventListener('pointerdown', (e) => {
    if (e.target.classList.contains('marker')) return;
    scrubbing = true; wasPlaying = !video.paused;
    video.pause();
    timeline.setPointerCapture(e.pointerId);
    seekFrame(frameFromEvent(e));
  });
  timeline.addEventListener('pointermove', (e) => {
    const f = frameFromEvent(e);
    hoverTc.hidden = false;
    hoverTc.textContent = label(f);
    hoverTc.style.left = (f / Math.max(1, totalFrames - 1)) * 100 + '%';
    if (scrubbing) seekFrame(f);
  });
  timeline.addEventListener('pointerleave', () => { hoverTc.hidden = true; });
  const endScrub = () => { if (scrubbing) { scrubbing = false; if (wasPlaying) video.play(); } };
  timeline.addEventListener('pointerup', endScrub);
  timeline.addEventListener('pointercancel', endScrub);

  function renderMarkers() {
    markersEl.innerHTML = '';
    if (!totalFrames) return;
    for (const c of comments) {
      if (c.parent) continue;
      const m = document.createElement('button');
      m.type = 'button';
      m.className = 'marker' + (c.resolved ? ' done' : '') + (c.id === selectedId ? ' active' : '');
      m.style.left = (c.frame / Math.max(1, totalFrames - 1)) * 100 + '%';
      m.title = `${tc(c.frame)} – ${c.author}: ${c.body.slice(0, 80)}`;
      m.addEventListener('click', (e) => { e.stopPropagation(); select(c.id, true); });
      markersEl.appendChild(m);
    }
  }

  // ---------- Zeichnen ----------
  function contentRect() {
    // Bereich, in dem das Bild tatsächlich zu sehen ist (object-fit: contain)
    const W = canvas.width, H = canvas.height;
    const vw = video.videoWidth || 16, vh = video.videoHeight || 9;
    const s = Math.min(W / vw, H / vh);
    const w = vw * s, h = vh * s;
    return { x: (W - w) / 2, y: (H - h) / 2, w, h };
  }

  function resizeCanvas() {
    const r = stage.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    drawOverlay();
  }
  new ResizeObserver(resizeCanvas).observe(stage);

  function drawShapes(shapes, alpha) {
    const cr = contentRect();
    const P = (p) => [cr.x + p[0] * cr.w, cr.y + p[1] * cr.h];
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineWidth = Math.max(2, cr.w / 300);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const s of shapes) {
      ctx.strokeStyle = s.c;
      ctx.fillStyle = s.c;
      ctx.beginPath();
      if (s.t === 'pen') {
        const [x0, y0] = P(s.p[0]);
        ctx.moveTo(x0, y0);
        if (s.p.length === 1) ctx.lineTo(x0 + 0.1, y0);
        for (const p of s.p.slice(1)) ctx.lineTo(...P(p));
        ctx.stroke();
      } else if (s.t === 'rect' && s.p.length === 2) {
        const [a, b] = [P(s.p[0]), P(s.p[1])];
        ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
      } else if (s.t === 'arrow' && s.p.length === 2) {
        const [a, b] = [P(s.p[0]), P(s.p[1])];
        ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), len = ctx.lineWidth * 5;
        ctx.beginPath();
        ctx.moveTo(b[0], b[1]);
        ctx.lineTo(b[0] - len * Math.cos(ang - 0.45), b[1] - len * Math.sin(ang - 0.45));
        ctx.lineTo(b[0] - len * Math.cos(ang + 0.45), b[1] - len * Math.sin(ang + 0.45));
        ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawOverlay() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const paused = video.paused || pendingFrame !== null;
    if (paused) {
      const f = frameNow();
      for (const c of comments) {
        if (c.drawing && !c.parent && c.frame === f && (selectedId === null || selectedId === c.id)) {
          drawShapes(c.drawing, 0.95);
        }
      }
    }
    drawShapes(draft, 1);
    if (drawingNow) drawShapes([drawingNow], 1);
  }

  function canvasPoint(e) {
    const r = canvas.getBoundingClientRect();
    const dpr = canvas.width / r.width;
    const cr = contentRect();
    const x = ((e.clientX - r.left) * dpr - cr.x) / cr.w;
    const y = ((e.clientY - r.top) * dpr - cr.y) / cr.h;
    return [Math.max(0, Math.min(1, +x.toFixed(4))), Math.max(0, Math.min(1, +y.toFixed(4)))];
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (!tool) return;
    video.pause();
    canvas.setPointerCapture(e.pointerId);
    const p = canvasPoint(e);
    drawingNow = { t: tool, c: color, p: tool === 'pen' ? [p] : [p, p] };
    selectedId = null;
    renderList();
    drawOverlay();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drawingNow) return;
    const p = canvasPoint(e);
    if (drawingNow.t === 'pen') drawingNow.p.push(p); else drawingNow.p[1] = p;
    drawOverlay();
  });
  const endDraw = () => {
    if (!drawingNow) return;
    draft.push(drawingNow);
    drawingNow = null;
    drawOverlay();
    textEl.focus();
  };
  canvas.addEventListener('pointerup', endDraw);
  canvas.addEventListener('pointercancel', endDraw);

  document.querySelectorAll('#drawTools [data-tool]').forEach((b) => b.addEventListener('click', () => {
    tool = tool === b.dataset.tool ? null : b.dataset.tool;
    document.querySelectorAll('#drawTools [data-tool]').forEach((x) => x.classList.toggle('active', x.dataset.tool === tool));
    stage.classList.toggle('drawing', !!tool);
    if (tool) video.pause();
  }));
  document.querySelectorAll('#drawTools .color').forEach((b) => b.addEventListener('click', () => {
    color = b.dataset.color;
    document.querySelectorAll('#drawTools .color').forEach((x) => x.classList.toggle('active', x === b));
  }));
  $('drawUndo').addEventListener('click', () => { draft.pop(); drawOverlay(); });
  $('drawClear').addEventListener('click', () => { draft = []; drawOverlay(); });

  // ---------- Kommentare ----------
  async function api(action, data) {
    const fd = new FormData();
    fd.append('t', R.token); fd.append('csrf', R.csrf); fd.append('action', action);
    for (const [k, v] of Object.entries(data || {})) fd.append(k, v);
    const r = await fetch('api.php', { method: 'POST', body: fd, credentials: 'same-origin' });
    const j = await r.json().catch(() => ({ error: 'Serverfehler ' + r.status }));
    if (!r.ok || j.error) throw new Error(j.error || 'Fehler');
    return j;
  }

  async function loadComments(silent) {
    if (!version) return;
    const vid = version.id;
    try {
      const r = await fetch(`api.php?action=comments&t=${R.token}&version=${vid}`, { credentials: 'same-origin', cache: 'no-store' });
      const j = await r.json();
      if (!version || vid !== version.id || !j.comments) return;
      const json = JSON.stringify(j.comments);
      if (json === lastJson) return;
      // beim stillen Nachladen nicht stören, während jemand antwortet oder bearbeitet
      if (silent && listEl.querySelector('.reply-form, .edit-form')) return;
      lastJson = json;
      comments = j.comments;
      renderList(); renderMarkers(); drawOverlay();
    } catch (e) { if (!silent) console.error(e); }
  }

  function fmtDate(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }) + ', ' +
      d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  }

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function renderComment(c, isReply) {
    const li = el('li', 'comment' + (isReply ? ' reply' : '') + (c.resolved ? ' done' : '') + (c.id === selectedId ? ' selected' : ''));
    li.dataset.id = c.id;
    const head = el('div', 'c-head');
    if (!isReply) {
      const chip = el('button', 'chip', label(c.frame));
      chip.type = 'button';
      chip.title = 'Zu dieser Stelle springen';
      chip.addEventListener('click', (e) => { e.stopPropagation(); select(c.id, true); });
      head.appendChild(chip);
    }
    head.appendChild(el('strong', 'author', c.author));
    if (c.admin) head.appendChild(el('span', 'tag', 'Team'));
    if (c.drawing) head.appendChild(el('span', 'tag draw', '✎ Zeichnung'));
    head.appendChild(el('span', 'muted small date', fmtDate(c.created)));
    li.appendChild(head);
    if (c.body) li.appendChild(el('p', 'body', c.body));

    const actions = el('div', 'c-actions');
    if (!isReply) {
      const lab = el('label', 'resolve');
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = c.resolved;
      cb.addEventListener('click', (e) => e.stopPropagation());
      cb.addEventListener('change', async () => {
        try { await api('resolve', { id: c.id, resolved: cb.checked ? 1 : 0 }); c.resolved = cb.checked; renderList(); renderMarkers(); }
        catch (err) { alert(err.message); cb.checked = !cb.checked; }
      });
      lab.append(cb, document.createTextNode(' erledigt'));
      actions.appendChild(lab);
      actions.appendChild(button('Antworten', () => openReply(li, c)));
    }
    if (c.mine || R.admin) {
      actions.appendChild(button('Bearbeiten', () => openEdit(li, c)));
      actions.appendChild(button('Löschen', async () => {
        if (!confirm('Kommentar wirklich löschen?')) return;
        try { await api('delete', { id: c.id }); lastJson = ''; await loadComments(); } catch (err) { alert(err.message); }
      }));
    }
    li.appendChild(actions);
    if (!isReply) li.addEventListener('click', () => select(c.id, true));
    return li;
  }

  function button(text, fn) {
    const b = el('button', 'link', text);
    b.type = 'button';
    b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
    return b;
  }

  function inlineForm(cls, value, placeholder, submitLabel, onSubmit) {
    const f = el('form', cls);
    const ta = el('textarea');
    ta.rows = 2; ta.maxLength = 5000; ta.value = value; ta.placeholder = placeholder;
    const row = el('div', 'row');
    const cancel = el('button', 'link', 'Abbrechen'); cancel.type = 'button';
    const ok = el('button', 'btn small', submitLabel);
    row.append(cancel, ok);
    f.append(ta, row);
    f.addEventListener('click', (e) => e.stopPropagation());
    cancel.addEventListener('click', () => f.remove());
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) f.requestSubmit(); });
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      ok.disabled = true;
      try { await onSubmit(ta.value.trim()); f.remove(); lastJson = ''; await loadComments(); }
      catch (err) { alert(err.message); ok.disabled = false; }
    });
    setTimeout(() => ta.focus(), 0);
    return f;
  }

  function openReply(li, c) {
    if (li.querySelector('.reply-form')) return;
    if (!ensureName()) return;
    li.appendChild(inlineForm('reply-form', '', 'Antwort schreiben …', 'Antworten', (body) => {
      if (!body) throw new Error('Die Antwort ist leer.');
      return api('add', { version: version.id, parent: c.id, author: nameEl.value.trim(), body });
    }));
  }

  function openEdit(li, c) {
    if (li.querySelector('.edit-form')) return;
    li.appendChild(inlineForm('edit-form', c.body, '', 'Speichern', (body) => api('edit', { id: c.id, body })));
  }

  function renderList() {
    listEl.innerHTML = '';
    const tops = comments.filter((c) => !c.parent);
    const open = tops.filter((c) => !c.resolved).length;
    $('countInfo').textContent = tops.length ? `(${open} offen / ${tops.length})` : '';
    const shown = tops.filter((c) => filter === 'all' || (filter === 'open' ? !c.resolved : c.resolved));
    if (!shown.length) {
      listEl.appendChild(el('li', 'empty-list', tops.length ? 'Keine Kommentare in dieser Ansicht.' :
        'Noch keine Kommentare. Spule zur gewünschten Stelle, schreibe unten deinen Kommentar – optional mit Zeichnung im Bild.'));
    }
    for (const c of shown) {
      const li = renderComment(c, false);
      const replies = comments.filter((r) => r.parent === c.id);
      if (replies.length) {
        const ol = el('ol', 'replies');
        replies.forEach((r) => ol.appendChild(renderComment(r, true)));
        li.insertBefore(ol, li.querySelector('.c-actions'));
      }
      listEl.appendChild(li);
    }
  }

  function select(id, seek) {
    const c = comments.find((x) => x.id === id);
    if (!c) return;
    selectedId = id;
    draft = [];
    if (seek) { video.pause(); seekFrame(c.frame); }
    renderList(); renderMarkers(); drawOverlay();
    const li = listEl.querySelector(`[data-id="${id}"]`);
    if (li) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function selectNeighbour(dir) {
    const tops = comments.filter((c) => !c.parent && (filter === 'all' || (filter === 'open' ? !c.resolved : c.resolved)));
    if (!tops.length) return;
    const f = frameNow();
    const idx = tops.findIndex((c) => c.id === selectedId);
    let target;
    if (idx >= 0 && tops[idx].frame === f) target = tops[idx + dir];
    else if (dir > 0) target = tops.find((c) => c.frame > f);
    else target = [...tops].reverse().find((c) => c.frame < f);
    if (target) select(target.id, true);
  }

  $('filters').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    filter = b.dataset.filter;
    $('filters').querySelectorAll('button').forEach((x) => x.classList.toggle('active', x === b));
    renderList();
  });

  // ---------- Neuer Kommentar ----------
  nameEl.value = localStorage.getItem('review_name') || '';
  nameEl.addEventListener('change', () => localStorage.setItem('review_name', nameEl.value.trim()));
  function ensureName() {
    if (nameEl.value.trim()) return true;
    nameEl.focus();
    nameEl.classList.add('need');
    setTimeout(() => nameEl.classList.remove('need'), 1500);
    return false;
  }

  textEl.addEventListener('focus', () => video.pause());
  textEl.addEventListener('input', () => { if (!video.paused) video.pause(); selectedId = null; });
  textEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) composer.requestSubmit(); });

  composer.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = textEl.value.trim();
    if (!body && !draft.length) { textEl.focus(); return; }
    if (!ensureName()) return;
    localStorage.setItem('review_name', nameEl.value.trim());
    const btn = $('sendBtn');
    btn.disabled = true;
    try {
      const frame = frameNow();
      const j = await api('add', {
        version: version.id, frame, author: nameEl.value.trim(), body,
        drawing: draft.length ? JSON.stringify(draft) : '',
      });
      textEl.value = ''; draft = [];
      tool = null; stage.classList.remove('drawing');
      document.querySelectorAll('#drawTools [data-tool]').forEach((x) => x.classList.remove('active'));
      lastJson = '';
      await loadComments();
      select(j.comment.id, false);
    } catch (err) { alert(err.message); }
    finally { btn.disabled = false; }
  });

  // ---------- Versionen ----------
  const versionSelect = $('versionSelect');
  const downloadBtn = $('downloadBtn');
  let restoreFrame = null, pendingSelect = R.comment || null;

  R.versions.slice().reverse().forEach((v) => {
    const o = new Option(`${v.label} · ${v.created.split('-').reverse().join('.')}${v.commentCount ? ` · ${v.commentCount} 💬` : ''}`, v.id);
    versionSelect.add(o);
  });
  versionSelect.addEventListener('change', () => loadVersion(+versionSelect.value, true));

  function loadVersion(id, keepPosition) {
    const v = R.versions.find((x) => x.id === id) || R.versions[R.versions.length - 1];
    const keep = keepPosition && totalFrames ? frameNow() : null;
    version = v;
    fps = FPS[v.fps] || parseFloat(v.fps) || 25;
    nominal = Math.round(fps);
    $('fpsInfo').textContent = v.fps + ' fps';
    versionSelect.value = v.id;
    comments = []; lastJson = ''; selectedId = null; draft = []; totalFrames = 0;
    renderList(); renderMarkers();
    restoreFrame = keep;
    pendingFrame = null; mediaTime = 0;
    video.src = v.video;
    video.load();

    const note = $('versionNote');
    note.hidden = !v.note;
    note.textContent = v.note ? `${v.label}: ${v.note}` : '';
    const latest = R.versions[R.versions.length - 1];
    if (latest && v.id !== latest.id) {
      note.hidden = false;
      note.textContent = `Hinweis: Du siehst eine ältere Version (${v.label}). Die neueste ist ${latest.label}.` + (v.note ? ` – ${v.note}` : '');
      note.classList.add('old');
    } else note.classList.remove('old');

    if (v.download) {
      downloadBtn.hidden = false;
      downloadBtn.href = v.download.url;
      if (v.download.external) { downloadBtn.target = '_blank'; downloadBtn.rel = 'noopener'; downloadBtn.removeAttribute('download'); }
      else { downloadBtn.removeAttribute('target'); downloadBtn.setAttribute('download', v.download.name); }
    } else downloadBtn.hidden = true;

    const url = new URL(location.href);
    url.searchParams.set('v', v.id);
    url.searchParams.delete('c');
    history.replaceState(null, '', url);
    loadComments();
  }

  // ---------- Bedienelemente ----------
  $('btnPlay').addEventListener('click', togglePlay);
  $('btnBack1').addEventListener('click', () => step(-1));
  $('btnFwd1').addEventListener('click', () => step(1));
  $('btnBack10').addEventListener('click', () => step(-10));
  $('btnFwd10').addEventListener('click', () => step(10));
  $('btnStart').addEventListener('click', () => { video.pause(); seekFrame(0); });
  $('btnEnd').addEventListener('click', () => { video.pause(); seekFrame(totalFrames - 1); });
  $('speed').addEventListener('change', (e) => { video.playbackRate = +e.target.value; });
  $('btnLoop').addEventListener('click', (e) => { video.loop = !video.loop; e.currentTarget.classList.toggle('active', video.loop); });
  const volume = $('volume');
  volume.value = localStorage.getItem('review_volume') || 1;
  video.volume = +volume.value;
  volume.addEventListener('input', () => { video.volume = +volume.value; video.muted = false; localStorage.setItem('review_volume', volume.value); updMute(); });
  const updMute = () => { $('btnMute').textContent = video.muted || video.volume === 0 ? '🔇' : '🔊'; };
  $('btnMute').addEventListener('click', () => { video.muted = !video.muted; updMute(); });
  tcEl.addEventListener('click', () => { showFrameNumber = !showFrameNumber; render(); renderList(); });
  const playerCol = document.querySelector('.player-col');
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else (playerCol.requestFullscreen || playerCol.webkitRequestFullscreen || (() => video.webkitEnterFullscreen && video.webkitEnterFullscreen())).call(playerCol);
  };
  $('btnFull').addEventListener('click', toggleFull);
  $('btnHelp').addEventListener('click', () => $('help').showModal());

  document.addEventListener('keydown', (e) => {
    const t = e.target;
    if (t.matches('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) {
      if (e.key === 'Escape' && t.matches('textarea, input')) t.blur();
      return;
    }
    if ($('help').open) return;
    const k = e.key;
    let handled = true;
    if (k === ' ' || k === 'k' || k === 'K') togglePlay();
    else if (k === 'ArrowLeft' || k === ',') step(e.shiftKey ? -10 : -1);
    else if (k === 'ArrowRight' || k === '.') step(e.shiftKey ? 10 : 1);
    else if (k === 'j' || k === 'J') step(-nominal);
    else if (k === 'l' || k === 'L') step(nominal);
    else if (k === 'Home') { video.pause(); seekFrame(0); }
    else if (k === 'End') { video.pause(); seekFrame(totalFrames - 1); }
    else if (k === 'ArrowUp') selectNeighbour(-1);
    else if (k === 'ArrowDown') selectNeighbour(1);
    else if (k === 'f' || k === 'F') toggleFull();
    else if (k === 'm' || k === 'M') { video.muted = !video.muted; updMute(); }
    else if (k === 'c' || k === 'C') { video.pause(); textEl.focus(); }
    else if (k === '?') $('help').showModal();
    else if (k === 'Escape') { selectedId = null; draft = []; renderList(); renderMarkers(); drawOverlay(); }
    else handled = false;
    if (handled) e.preventDefault();
  });

  // Neue Kommentare anderer Personen regelmäßig nachladen
  setInterval(() => { if (!document.hidden) loadComments(true); }, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loadComments(true); });

  loadVersion(R.current, false);
})();
