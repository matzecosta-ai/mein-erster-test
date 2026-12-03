<?php
// JSON-Schnittstelle für Kommentare im Review-Player
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';
require __DIR__ . '/inc/access.php';
require __DIR__ . '/inc/notify.php';

$project = project_by_token((string)($_GET['t'] ?? $_POST['t'] ?? ''));
if (!$project) {
    json_out(['error' => 'Projekt nicht gefunden.'], 404);
}
if (!project_unlocked($project)) {
    json_out(['error' => 'Passwort erforderlich.'], 403);
}

function version_of_project(array $project, int $vid): array
{
    $v = q('SELECT * FROM versions WHERE id = ? AND project_id = ?', [$vid, $project['id']])->fetch();
    if (!$v) {
        json_out(['error' => 'Version nicht gefunden.'], 404);
    }
    return $v;
}

function comment_of_project(array $project, int $cid): array
{
    $c = q('SELECT c.* FROM comments c JOIN versions v ON v.id = c.version_id WHERE c.id = ? AND v.project_id = ?', [$cid, $project['id']])->fetch();
    if (!$c) {
        json_out(['error' => 'Kommentar nicht gefunden.'], 404);
    }
    return $c;
}

/** Zeichnung prüfen: Liste von Formen mit Koordinaten 0..1 */
function clean_drawing($raw): ?string
{
    if ($raw === null || $raw === '' || $raw === '[]') {
        return null;
    }
    $shapes = is_string($raw) ? json_decode($raw, true) : $raw;
    if (!is_array($shapes)) {
        return null;
    }
    $out = [];
    foreach (array_slice($shapes, 0, 50) as $s) {
        if (!is_array($s) || !in_array($s['t'] ?? '', ['pen', 'rect', 'arrow'], true)) {
            continue;
        }
        $color = is_string($s['c'] ?? null) && preg_match('/^#[0-9a-fA-F]{6}$/', $s['c']) ? $s['c'] : '#ff3b30';
        $pts = [];
        foreach (array_slice((array)($s['p'] ?? []), 0, 2000) as $p) {
            if (is_array($p) && count($p) === 2 && is_numeric($p[0]) && is_numeric($p[1])) {
                $pts[] = [round(max(0, min(1, (float)$p[0])), 4), round(max(0, min(1, (float)$p[1])), 4)];
            }
        }
        if (count($pts) >= ($s['t'] === 'pen' ? 1 : 2)) {
            $out[] = ['t' => $s['t'], 'c' => $color, 'p' => $s['t'] === 'pen' ? $pts : array_slice($pts, 0, 2)];
        }
    }
    return $out ? json_encode($out) : null;
}

$action = (string)($_GET['action'] ?? $_POST['action'] ?? '');
// fällige Sammel-Mails nach der Antwort verschicken (der Player fragt alle 20 s nach)
schedule_notifications();

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'comments') {
    $v = version_of_project($project, (int)($_GET['version'] ?? 0));
    $rows = q('SELECT * FROM comments WHERE version_id = ? ORDER BY frame, id', [$v['id']])->fetchAll();
    json_out(['comments' => array_map('comment_public', $rows)]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_out(['error' => 'Unbekannte Aktion.'], 400);
}
csrf_check();

switch ($action) {
    case 'add':
        $v = version_of_project($project, (int)($_POST['version'] ?? 0));
        $author = trim(preg_replace('/\s+/u', ' ', (string)($_POST['author'] ?? '')) ?? '');
        $body = trim((string)($_POST['body'] ?? ''));
        $drawing = clean_drawing($_POST['drawing'] ?? null);
        if ($author === '') {
            json_out(['error' => 'Bitte deinen Namen angeben.'], 400);
        }
        if ($body === '' && !$drawing) {
            json_out(['error' => 'Der Kommentar ist leer.'], 400);
        }
        $parent = null;
        $frame = max(0, (int)($_POST['frame'] ?? 0));
        if (!empty($_POST['parent'])) {
            $pc = comment_of_project($project, (int)$_POST['parent']);
            if ((int)$pc['version_id'] !== (int)$v['id']) {
                json_out(['error' => 'Antwort passt nicht zur Version.'], 400);
            }
            $parent = (int)($pc['parent_id'] ?: $pc['id']);
            $frame = (int)$pc['frame'];
            $drawing = null;
        }
        // einfache Bremse gegen Spam: max. 30 Kommentare pro Minute und Sitzung
        $_SESSION['rate'] = array_values(array_filter($_SESSION['rate'] ?? [], fn($t) => $t > time() - 60));
        if (count($_SESSION['rate']) >= 30) {
            json_out(['error' => 'Zu viele Kommentare in kurzer Zeit. Bitte kurz warten.'], 429);
        }
        $_SESSION['rate'][] = time();

        q('INSERT INTO comments (version_id, parent_id, author, body, frame, drawing, resolved, is_admin, created_at) VALUES (?,?,?,?,?,?,0,?,?)', [
            $v['id'], $parent, mb_substr($author, 0, 100), mb_substr($body, 0, 5000), $frame, $drawing, is_admin() ? 1 : 0, now(),
        ]);
        $id = (int)db()->lastInsertId();
        $_SESSION['mine'][] = $id;
        json_out(['comment' => comment_public(q('SELECT * FROM comments WHERE id = ?', [$id])->fetch())]);

    case 'resolve':
        $c = comment_of_project($project, (int)($_POST['id'] ?? 0));
        q('UPDATE comments SET resolved = ? WHERE id = ?', [!empty($_POST['resolved']) ? 1 : 0, $c['id']]);
        json_out(['ok' => true]);

    case 'edit':
        $c = comment_of_project($project, (int)($_POST['id'] ?? 0));
        if (!is_admin() && !in_array((int)$c['id'], $_SESSION['mine'] ?? [], true)) {
            json_out(['error' => 'Nur eigene Kommentare können bearbeitet werden.'], 403);
        }
        $body = trim((string)($_POST['body'] ?? ''));
        if ($body === '' && !$c['drawing']) {
            json_out(['error' => 'Der Kommentar ist leer.'], 400);
        }
        q('UPDATE comments SET body = ? WHERE id = ?', [mb_substr($body, 0, 5000), $c['id']]);
        json_out(['comment' => comment_public(q('SELECT * FROM comments WHERE id = ?', [$c['id']])->fetch())]);

    case 'delete':
        $c = comment_of_project($project, (int)($_POST['id'] ?? 0));
        if (!is_admin() && !in_array((int)$c['id'], $_SESSION['mine'] ?? [], true)) {
            json_out(['error' => 'Nur eigene Kommentare können gelöscht werden.'], 403);
        }
        q('DELETE FROM comments WHERE parent_id = ?', [$c['id']]);
        q('DELETE FROM comments WHERE id = ?', [$c['id']]);
        json_out(['ok' => true]);
}

json_out(['error' => 'Unbekannte Aktion.'], 400);
