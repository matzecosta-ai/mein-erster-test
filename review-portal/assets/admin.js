// Upload in Stücken + Formularlogik für "Neue Version"
(function () {
  const form = document.getElementById('versionform');
  if (!form) return;
  const cfg = window.UPLOAD;
  const submit = document.getElementById('submitversion');
  let busy = 0;

  const fmt = (b) => {
    const u = ['B', 'KB', 'MB', 'GB']; let i = 0;
    while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
    return b.toFixed(i ? 1 : 0).replace('.', ',') + ' ' + u[i];
  };
  const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => x.toString(16).padStart(2, '0')).join('');

  async function post(data) {
    const fd = new FormData();
    for (const [k, v] of Object.entries(data)) fd.append(k, v);
    fd.append('csrf', cfg.csrf);
    for (let attempt = 0; ; attempt++) {
      try {
        const r = await fetch('upload.php', { method: 'POST', body: fd, credentials: 'same-origin' });
        const j = await r.json().catch(() => ({ error: 'Serverantwort ' + r.status }));
        if (r.ok || r.status === 409) return j;
        throw new Error(j.error || 'Fehler ' + r.status);
      } catch (e) {
        if (attempt >= 4) throw e;
        await new Promise((res) => setTimeout(res, 1000 * (attempt + 1)));
      }
    }
  }

  async function upload(file, bar, label) {
    const id = rid();
    let offset = 0;
    const t0 = Date.now();
    while (offset < file.size) {
      const chunk = file.slice(offset, offset + cfg.chunk);
      const j = await post({ upload_id: id, offset, total: file.size, name: file.name, chunk });
      if (j.error && j.have === undefined) throw new Error(j.error);
      if (j.done) return j.name;
      offset = j.have;
      const pct = (offset / file.size) * 100;
      const speed = offset / Math.max(1, (Date.now() - t0) / 1000);
      const rest = (file.size - offset) / Math.max(1, speed);
      bar.style.width = pct + '%';
      label.textContent = `${pct.toFixed(1)} % · ${fmt(offset)} von ${fmt(file.size)} · noch ca. ${Math.ceil(rest / 60)} min`;
    }
    throw new Error('Upload unvollständig');
  }

  form.querySelectorAll('.uploader').forEach((box) => {
    const input = box.querySelector('input[type=file]');
    const prog = box.querySelector('.progress');
    const bar = prog.querySelector('div');
    const label = prog.querySelector('span');
    const select = form.querySelector(`select[name="${box.dataset.target}"]`);
    input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file) return;
      prog.hidden = false;
      input.disabled = true;
      busy++; submit.disabled = true;
      try {
        const name = await upload(file, bar, label);
        bar.style.width = '100%';
        label.textContent = `✔ ${name} hochgeladen (${fmt(file.size)})`;
        // in beide Auswahllisten eintragen und hier auswählen
        form.querySelectorAll('.incoming-select').forEach((s) => {
          const o = new Option(`${name} (${fmt(file.size)})`, name);
          s.add(o);
        });
        select.value = name;
      } catch (e) {
        label.textContent = '✘ ' + e.message;
        prog.classList.add('error');
        input.disabled = false;
      } finally {
        busy--; submit.disabled = busy > 0;
      }
    });
  });

  // Download-Optionen ein-/ausblenden
  const modes = form.querySelectorAll('input[name=download_mode]');
  const upd = () => {
    const m = form.querySelector('input[name=download_mode]:checked').value;
    form.querySelector('.dl-file').hidden = m !== 'file';
    form.querySelector('.dl-url').hidden = m !== 'url';
  };
  modes.forEach((r) => r.addEventListener('change', upd));
  upd();

  window.addEventListener('beforeunload', (e) => { if (busy) { e.preventDefault(); e.returnValue = ''; } });
  form.addEventListener('submit', (e) => {
    if (busy) { e.preventDefault(); alert('Bitte warten, bis der Upload fertig ist.'); return; }
    submit.disabled = true; submit.textContent = 'Wird angelegt …';
  });
})();
