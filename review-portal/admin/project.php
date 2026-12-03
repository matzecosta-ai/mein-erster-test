<?php
declare(strict_types=1);
require __DIR__ . '/../inc/bootstrap.php';
require __DIR__ . '/../inc/admin_layout.php';
require __DIR__ . '/../inc/notify.php';
require_admin();
schedule_notifications();

$id = (int)($_GET['id'] ?? $_POST['id'] ?? 0);
$project = q('SELECT * FROM projects WHERE id = ?', [$id])->fetch();
if (!$project) {
    http_response_code(404);
    exit('Projekt nicht gefunden.');
}
$self = 'project.php?id=' . $id;

function tc_to_frames(string $tc, string $fps): int
{
    $tc = trim($tc);
    if ($tc === '') {
        return 0;
    }
    if (!preg_match('/^(\d{1,2})[:;.](\d{2})[:;.](\d{2})[:;.](\d{2})$/', $tc, $m)) {
        throw new InvalidArgumentException('Start-Timecode bitte als HH:MM:SS:FF angeben.');
    }
    $n = (int)round((float)$fps);
    return (((int)$m[1] * 60 + (int)$m[2]) * 60 + (int)$m[3]) * $n + (int)$m[4];
}

function valid_fps(string $fps): string
{
    return in_array($fps, allowed_fps(), true) ? $fps : '25';
}

function valid_url(string $url): ?string
{
    $url = trim($url);
    if ($url === '') {
        return null;
    }
    if (!preg_match('#^https?://#i', $url) || !filter_var($url, FILTER_VALIDATE_URL)) {
        throw new InvalidArgumentException('Der Download-Link muss mit http:// oder https:// beginnen.');
    }
    return $url;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $action = $_POST['action'] ?? '';
    try {
        switch ($action) {
            case 'settings':
                q('UPDATE projects SET name = ?, client = ?, allow_download = ?, notify = ? WHERE id = ?', [
                    mb_substr(trim((string)$_POST['name']) ?: $project['name'], 0, 200),
                    mb_substr(trim((string)($_POST['client'] ?? '')), 0, 200),
                    !empty($_POST['allow_download']) ? 1 : 0,
                    !empty($_POST['notify']) ? 1 : 0,
                    $id,
                ]);
                if (!empty($_POST['remove_password'])) {
                    q('UPDATE projects SET password_hash = NULL WHERE id = ?', [$id]);
                } elseif (($pw = (string)($_POST['password'] ?? '')) !== '') {
                    q('UPDATE projects SET password_hash = ? WHERE id = ?', [password_hash($pw, PASSWORD_DEFAULT), $id]);
                }
                flash('Einstellungen gespeichert.');
                break;

            case 'new_link':
                q('UPDATE projects SET token = ? WHERE id = ?', [random_token(16), $id]);
                flash('Neuer Link erzeugt. Der alte Link funktioniert nicht mehr.');
                break;

            case 'add_version':
                $video = (string)($_POST['video'] ?? '');
                if ($video === '') {
                    throw new InvalidArgumentException('Bitte eine Videodatei hochladen oder auswählen.');
                }
                $ext = strtolower(pathinfo($video, PATHINFO_EXTENSION));
                if (!in_array($ext, ['mp4', 'm4v', 'mov', 'webm'], true)) {
                    throw new InvalidArgumentException('Die Abspiel-Datei muss MP4 (H.264) sein (auch .m4v, .mov oder .webm möglich).');
                }
                $fps = valid_fps((string)($_POST['fps'] ?? '25'));
                $startFrame = tc_to_frames((string)($_POST['start_tc'] ?? ''), $fps);
                $dlMode = (string)($_POST['download_mode'] ?? 'same');
                $dlUrl = $dlMode === 'url' ? valid_url((string)($_POST['download_url'] ?? '')) : null;
                if ($dlMode === 'url' && !$dlUrl) {
                    throw new InvalidArgumentException('Bitte einen Download-Link angeben.');
                }
                $dlIncoming = $dlMode === 'file' ? (string)($_POST['download_file'] ?? '') : '';
                if ($dlMode === 'file' && $dlIncoming === '') {
                    throw new InvalidArgumentException('Bitte eine Download-Datei hochladen oder auswählen.');
                }
                if ($dlIncoming !== '' && safe_filename($dlIncoming) === safe_filename($video)) {
                    throw new InvalidArgumentException('Download-Datei und Abspiel-Datei sind identisch – dann „Abspiel-Datei“ als Download wählen.');
                }

                $v = import_incoming($video);
                $dl = $dlIncoming !== '' ? import_incoming($dlIncoming) : null;
                $count = (int)q('SELECT COUNT(*) FROM versions WHERE project_id = ?', [$id])->fetchColumn();
                $label = trim((string)($_POST['label'] ?? '')) ?: 'v' . ($count + 1);
                q('INSERT INTO versions (project_id, label, note, video_file, original_name, file_size, download_file, download_name, download_url, fps, start_frame, created_at)
                   VALUES (?,?,?,?,?,?,?,?,?,?,?,?)', [
                    $id,
                    mb_substr($label, 0, 50),
                    mb_substr(trim((string)($_POST['note'] ?? '')), 0, 500),
                    $v['file'], $v['original'], $v['size'],
                    $dlMode === 'same' ? $v['file'] : ($dl['file'] ?? null),
                    $dlMode === 'same' ? $v['original'] : ($dl['original'] ?? null),
                    $dlUrl,
                    $fps,
                    $startFrame,
                    now(),
                ]);
                flash('Version „' . $label . '“ angelegt.');
                break;

            case 'edit_version':
                $vid = (int)$_POST['version_id'];
                $fps = valid_fps((string)($_POST['fps'] ?? '25'));
                q('UPDATE versions SET label = ?, note = ?, fps = ?, start_frame = ?, download_url = ? WHERE id = ? AND project_id = ?', [
                    mb_substr(trim((string)$_POST['label']) ?: 'v', 0, 50),
                    mb_substr(trim((string)($_POST['note'] ?? '')), 0, 500),
                    $fps,
                    tc_to_frames((string)($_POST['start_tc'] ?? ''), $fps),
                    valid_url((string)($_POST['download_url'] ?? '')),
                    $vid, $id,
                ]);
                flash('Version gespeichert.');
                break;

            case 'delete_version':
                $ver = q('SELECT * FROM versions WHERE id = ? AND project_id = ?', [(int)$_POST['version_id'], $id])->fetch();
                if ($ver) {
                    q('DELETE FROM comments WHERE version_id = ?', [$ver['id']]);
                    q('DELETE FROM versions WHERE id = ?', [$ver['id']]);
                    delete_media($ver['video_file']);
                    if ($ver['download_file'] !== $ver['video_file']) {
                        delete_media($ver['download_file']);
                    }
                    flash('Version gelöscht.');
                }
                break;

            case 'delete_project':
                if (($_POST['confirm'] ?? '') !== $project['name']) {
                    throw new InvalidArgumentException('Zum Löschen bitte den Projektnamen exakt eintippen.');
                }
                foreach (q('SELECT * FROM versions WHERE project_id = ?', [$id])->fetchAll() as $ver) {
                    q('DELETE FROM comments WHERE version_id = ?', [$ver['id']]);
                    delete_media($ver['video_file']);
                    if ($ver['download_file'] !== $ver['video_file']) {
                        delete_media($ver['download_file']);
                    }
                }
                q('DELETE FROM versions WHERE project_id = ?', [$id]);
                q('DELETE FROM projects WHERE id = ?', [$id]);
                flash('Projekt „' . $project['name'] . '“ gelöscht.');
                redirect('index.php');
        }
    } catch (InvalidArgumentException | RuntimeException $e) {
        flash('Fehler: ' . $e->getMessage());
    }
    redirect($self);
}

$versions = q('SELECT v.*,
        (SELECT COUNT(*) FROM comments c WHERE c.version_id = v.id AND c.parent_id IS NULL) AS comment_count,
        (SELECT COUNT(*) FROM comments c WHERE c.version_id = v.id AND c.parent_id IS NULL AND c.resolved = 0) AS open_count
    FROM versions v WHERE v.project_id = ? ORDER BY v.id DESC', [$id])->fetchAll();
$incoming = incoming_files();
$link = review_link($project);

admin_header($project['name']);
if ($m = flash()): ?><p class="<?= str_starts_with($m, 'Fehler') ? 'bad' : 'ok' ?>"><?= h($m) ?></p><?php endif; ?>

<p class="muted"><a href="index.php">← Alle Projekte</a></p>
<h1><?= h($project['name']) ?> <?php if ($project['client']): ?><small class="muted">· <?= h($project['client']) ?></small><?php endif; ?></h1>

<section class="card">
    <h2>Link für den Kunden</h2>
    <div class="linkbox">
        <input id="reviewlink" readonly value="<?= h($link) ?>">
        <button class="btn" type="button" onclick="navigator.clipboard.writeText(document.getElementById('reviewlink').value);this.textContent='Kopiert ✔'">Kopieren</button>
        <a class="btn secondary" href="<?= h($link) ?>" target="_blank">Öffnen</a>
    </div>
    <p class="muted"><?= $project['password_hash'] ? '🔒 Der Link ist zusätzlich mit einem Passwort geschützt.' : 'Ohne Passwort – wer den Link hat, kann das Projekt sehen.' ?></p>
</section>

<section class="card">
    <h2>Versionen</h2>
    <?php if (!$versions): ?><p class="muted">Noch keine Version. Lade unten die erste hoch.</p><?php endif; ?>
    <?php foreach ($versions as $v): ?>
        <div class="version">
            <div class="version-head">
                <strong class="vlabel"><?= h($v['label']) ?></strong>
                <span><?= h($v['original_name']) ?> · <?= h(format_bytes((int)$v['file_size'])) ?> · <?= h($v['fps']) ?> fps
                    <?php if ($v['start_frame']): ?>· Start <?= h(frames_to_tc((int)$v['start_frame'], (float)$v['fps'])) ?><?php endif; ?></span>
                <span class="muted"><?= h(date('d.m.Y', strtotime($v['created_at'] . ' UTC'))) ?></span>
                <span><?= (int)$v['comment_count'] ?> Kommentare<?php if ($v['open_count']): ?>, <span class="badge"><?= (int)$v['open_count'] ?> offen</span><?php endif; ?></span>
                <span class="right">
                    <a href="<?= h($link) ?>&amp;v=<?= (int)$v['id'] ?>" target="_blank">Ansehen</a> ·
                    <a href="export.php?version=<?= (int)$v['id'] ?>">CSV</a> ·
                    <a href="export.php?version=<?= (int)$v['id'] ?>&amp;format=edl">EDL (Resolve)</a> ·
                    <a href="export.php?version=<?= (int)$v['id'] ?>&amp;format=avid">Avid-Marker</a>
                </span>
            </div>
            <?php if ($v['note']): ?><p class="muted"><?= h($v['note']) ?></p><?php endif; ?>
            <p class="muted small">Download:
                <?php if ($v['download_url']): ?>externer Link (<?= h(parse_url($v['download_url'], PHP_URL_HOST)) ?>)
                <?php elseif ($v['download_file']): ?><?= h($v['download_name']) ?>
                <?php else: ?>keiner<?php endif; ?></p>
            <details>
                <summary>Bearbeiten / Löschen</summary>
                <form method="post" class="row-form">
                    <?= csrf_field() ?>
                    <input type="hidden" name="action" value="edit_version">
                    <input type="hidden" name="version_id" value="<?= (int)$v['id'] ?>">
                    <label>Bezeichnung<input name="label" value="<?= h($v['label']) ?>" maxlength="50"></label>
                    <label>Framerate<select name="fps"><?php foreach (allowed_fps() as $f): ?><option <?= $f === $v['fps'] ? 'selected' : '' ?>><?= $f ?></option><?php endforeach; ?></select></label>
                    <label>Start-Timecode<input name="start_tc" value="<?= h(frames_to_tc((int)$v['start_frame'], (float)$v['fps'])) ?>" pattern="\d{1,2}[:;.]\d{2}[:;.]\d{2}[:;.]\d{2}"></label>
                    <label class="wide">Notiz für den Kunden<input name="note" value="<?= h($v['note']) ?>" maxlength="500"></label>
                    <label class="wide">Externer Download-Link (z. B. HiDrive-Freigabe, überschreibt Datei)<input name="download_url" value="<?= h($v['download_url']) ?>" placeholder="https://my.hidrive.com/lnk/…"></label>
                    <button class="btn">Speichern</button>
                </form>
                <form method="post" onsubmit="return confirm('Version <?= h($v['label']) ?> mit allen Kommentaren und Dateien löschen?')">
                    <?= csrf_field() ?>
                    <input type="hidden" name="action" value="delete_version">
                    <input type="hidden" name="version_id" value="<?= (int)$v['id'] ?>">
                    <button class="btn danger">Version löschen</button>
                </form>
            </details>
        </div>
    <?php endforeach; ?>
</section>

<section class="card">
    <h2>Neue Version hochladen</h2>
    <form method="post" id="versionform">
        <?= csrf_field() ?>
        <input type="hidden" name="action" value="add_version">
        <div class="row-form">
            <label>Bezeichnung<input name="label" placeholder="v<?= count($versions) + 1 ?>" maxlength="50"></label>
            <label>Framerate<select name="fps"><?php foreach (allowed_fps() as $f): ?><option <?= $f === '25' ? 'selected' : '' ?>><?= $f ?></option><?php endforeach; ?></select></label>
            <label>Start-Timecode<input name="start_tc" value="00:00:00:00" pattern="\d{1,2}[:;.]\d{2}[:;.]\d{2}[:;.]\d{2}"></label>
            <label class="wide">Notiz für den Kunden (optional)<input name="note" maxlength="500" placeholder="z. B. Farbkorrektur angepasst, Musik getauscht"></label>
        </div>

        <fieldset>
            <legend>Abspiel-Datei (MP4 H.264)</legend>
            <div class="uploader" data-target="video">
                <input type="file" accept="video/mp4,video/quicktime,video/webm,.mp4,.m4v,.mov,.webm">
                <div class="progress" hidden><div></div><span></span></div>
            </div>
            <label>… oder per FTP in <code>media/incoming</code> hochgeladene Datei wählen
                <select name="video" class="incoming-select">
                    <option value="">– bitte wählen –</option>
                    <?php foreach ($incoming as $name => $size): ?><option value="<?= h($name) ?>"><?= h($name) ?> (<?= h(format_bytes($size)) ?>)</option><?php endforeach; ?>
                </select>
            </label>
        </fieldset>

        <fieldset>
            <legend>Download für den Kunden</legend>
            <label class="radio"><input type="radio" name="download_mode" value="same" checked> Die Abspiel-Datei</label>
            <label class="radio"><input type="radio" name="download_mode" value="file"> Eine andere Datei (z. B. Master in voller Qualität)</label>
            <div class="dl-file" hidden>
                <div class="uploader" data-target="download_file">
                    <input type="file">
                    <div class="progress" hidden><div></div><span></span></div>
                </div>
                <label>… oder aus <code>media/incoming</code>
                    <select name="download_file" class="incoming-select">
                        <option value="">– bitte wählen –</option>
                        <?php foreach ($incoming as $name => $size): ?><option value="<?= h($name) ?>"><?= h($name) ?> (<?= h(format_bytes($size)) ?>)</option><?php endforeach; ?>
                    </select>
                </label>
            </div>
            <label class="radio"><input type="radio" name="download_mode" value="url"> Externer Link (z. B. HiDrive-Freigabelink)</label>
            <div class="dl-url" hidden>
                <input name="download_url" placeholder="https://my.hidrive.com/lnk/…">
            </div>
            <label class="radio"><input type="radio" name="download_mode" value="none"> Kein Download</label>
        </fieldset>
        <button class="btn" id="submitversion">Version anlegen</button>
    </form>
</section>

<section class="card">
    <h2>Projekt-Einstellungen</h2>
    <form method="post" class="row-form">
        <?= csrf_field() ?>
        <input type="hidden" name="action" value="settings">
        <label>Projektname<input name="name" value="<?= h($project['name']) ?>" required maxlength="200"></label>
        <label>Kunde<input name="client" value="<?= h($project['client']) ?>" maxlength="200"></label>
        <label><?= $project['password_hash'] ? 'Neues Passwort setzen' : 'Passwort setzen (optional)' ?><input name="password" autocomplete="off" placeholder="leer lassen = unverändert"></label>
        <?php if ($project['password_hash']): ?><label class="check"><input type="checkbox" name="remove_password" value="1"> Passwort entfernen</label><?php endif; ?>
        <label class="check"><input type="checkbox" name="allow_download" value="1" <?= $project['allow_download'] ? 'checked' : '' ?>> Kunde darf Dateien herunterladen</label>
        <label class="check"><input type="checkbox" name="notify" value="1" <?= $project['notify'] ? 'checked' : '' ?>> E-Mail an mich bei neuen Kommentaren
            <?php if (!notify_enabled()): ?><span class="muted small">(global noch aus – <a href="settings.php">Einstellungen</a>)</span><?php endif; ?></label>
        <button class="btn">Speichern</button>
    </form>
    <hr>
    <form method="post" onsubmit="return confirm('Neuen Link erzeugen? Der bisherige Link funktioniert danach nicht mehr.')" class="inline">
        <?= csrf_field() ?><input type="hidden" name="action" value="new_link">
        <button class="btn secondary">Neuen geheimen Link erzeugen</button>
    </form>
    <details class="danger-zone">
        <summary>Projekt löschen</summary>
        <form method="post">
            <?= csrf_field() ?><input type="hidden" name="action" value="delete_project">
            <label>Zum Bestätigen Projektnamen eintippen: <strong><?= h($project['name']) ?></strong><input name="confirm" autocomplete="off"></label>
            <button class="btn danger">Projekt endgültig löschen</button>
        </form>
    </details>
</section>

<script>window.UPLOAD = { chunk: <?= upload_chunk_limit() ?>, csrf: <?= json_encode(csrf_token()) ?> };</script>
<script src="../assets/admin.js"></script>
<?php
admin_footer();
