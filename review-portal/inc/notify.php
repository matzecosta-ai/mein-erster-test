<?php
// E-Mail-Benachrichtigung bei neuen Kommentaren von Kunden.
// Kommentare werden gesammelt: Eine Mail geht raus, wenn seit dem letzten neuen Kommentar
// die eingestellte Wartezeit vergangen ist (spätestens nach 30 Minuten seit dem ersten).
// Ausgelöst wird das bei jedem Seitenaufruf bzw. beim automatischen Nachladen im Player,
// es braucht also keinen Cronjob.
declare(strict_types=1);

function notify_enabled(): bool
{
    return setting('notify_enabled') === '1' && filter_var(setting('notify_email'), FILTER_VALIDATE_EMAIL);
}

function notify_delay_minutes(): int
{
    return max(0, (int)setting('notify_delay', '5'));
}

/** Schickt fällige Sammel-Mails. Gibt die Zahl der verschickten Mails zurück. */
function flush_notifications(): int
{
    if (!notify_enabled()) {
        return 0;
    }
    $delay = notify_delay_minutes();
    $sent = 0;
    // Kommentare in Projekten mit abgeschalteter Benachrichtigung oder vom Team nie verschicken
    q('UPDATE comments SET notified = 1 WHERE notified = 0 AND (is_admin = 1 OR version_id IN
        (SELECT v.id FROM versions v JOIN projects p ON p.id = v.project_id WHERE p.notify = 0))');

    $rows = q('SELECT v.project_id, MIN(c.created_at) AS first, MAX(c.created_at) AS last
        FROM comments c JOIN versions v ON v.id = c.version_id
        WHERE c.notified = 0 GROUP BY v.project_id')->fetchAll();
    $now = time();
    foreach ($rows as $r) {
        $first = strtotime($r['first'] . ' UTC');
        $last = strtotime($r['last'] . ' UTC');
        $due = $delay === 0 || $now - $last >= $delay * 60 || $now - $first >= 30 * 60;
        if ($due && send_project_digest((int)$r['project_id'])) {
            $sent++;
        }
    }
    return $sent;
}

function send_project_digest(int $projectId): bool
{
    // Kommentare zuerst für diesen Durchlauf reservieren, damit parallele Aufrufe nichts doppelt schicken
    $claim = random_int(1000, 2000000000);
    q('UPDATE comments SET notified = ? WHERE notified = 0 AND version_id IN (SELECT id FROM versions WHERE project_id = ?)', [$claim, $projectId]);
    $comments = q('SELECT c.*, v.label, v.fps, v.start_frame, v.id AS vid FROM comments c JOIN versions v ON v.id = c.version_id
        WHERE c.notified = ? ORDER BY v.id, c.frame, c.id', [$claim])->fetchAll();
    if (!$comments) {
        return false;
    }
    $project = q('SELECT * FROM projects WHERE id = ?', [$projectId])->fetch();
    $link = rtrim(base_url(), '/') . '/review.php?t=' . $project['token'];

    $n = count($comments);
    $authors = implode(', ', array_unique(array_column($comments, 'author')));
    $subject = sprintf('%s: %d neue%s Kommentar%s von %s', $project['name'], $n, $n === 1 ? 'r' : '', $n === 1 ? '' : 'e', $authors);

    $lines = [];
    $lines[] = 'Neue Kommentare im Projekt „' . $project['name'] . '“' . ($project['client'] ? ' (' . $project['client'] . ')' : '') . ':';
    $lines[] = '';
    $lastVersion = null;
    foreach ($comments as $c) {
        if ($c['vid'] !== $lastVersion) {
            $lines[] = '── Version ' . $c['label'] . ' ──';
            $lastVersion = $c['vid'];
        }
        $tc = frames_to_tc((int)$c['start_frame'] + (int)$c['frame'], (float)$c['fps']);
        $what = $c['parent_id'] ? 'Antwort' : 'Kommentar';
        $lines[] = $tc . '  ' . $c['author'] . ' (' . $what . ($c['drawing'] ? ', mit Zeichnung' : '') . ')';
        foreach (preg_split('/\R/', trim($c['body'])) as $l) {
            $lines[] = '    ' . $l;
        }
        $lines[] = '    → ' . $link . '&v=' . $c['vid'] . '&c=' . ($c['parent_id'] ?: $c['id']);
        $lines[] = '';
    }
    $lines[] = '--';
    $lines[] = 'Diese Mail kommt vom Review-Portal „' . cfg('site_name') . '“.';
    $lines[] = 'Benachrichtigungen ändern oder abschalten: ' . rtrim(base_url(), '/') . '/admin/settings.php';
    $lines[] = 'Nur für dieses Projekt abschalten: ' . rtrim(base_url(), '/') . '/admin/project.php?id=' . $projectId;

    $ok = send_mail(setting('notify_email'), $subject, implode("\n", $lines));
    // bei Fehler wieder freigeben, damit es beim nächsten Mal erneut versucht wird
    q('UPDATE comments SET notified = ? WHERE notified = ?', [$ok ? 1 : 0, $claim]);
    if (!$ok) {
        set_setting('notify_last_error', gmdate('Y-m-d H:i') . ' UTC: Mail an ' . setting('notify_email') . ' konnte nicht versendet werden.');
    }
    return $ok;
}

function send_mail(string $to, string $subject, string $body): bool
{
    $from = setting('notify_from');
    if (!filter_var($from, FILTER_VALIDATE_EMAIL)) {
        $host = preg_replace('/^www\./', '', parse_url(base_url(), PHP_URL_HOST) ?: 'localhost');
        $from = 'review@' . $host;
    }
    $name = mb_encode_mimeheader(cfg('site_name') ?: 'Review', 'UTF-8', 'Q');
    $headers = [
        'From: ' . $name . ' <' . $from . '>',
        'Reply-To: ' . $from,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'Content-Transfer-Encoding: 8bit',
        'X-Mailer: Review-Portal',
    ];
    $subject = mb_encode_mimeheader($subject, 'UTF-8', 'Q');
    // -f setzt den Envelope-Absender; Strato verlangt eine Adresse der eigenen Domain
    return @mail($to, $subject, $body, implode("\r\n", $headers), '-f' . $from);
}

/** Prüft nach dem Ausliefern der Seite, ob Sammel-Mails fällig sind (bremst die Seite nicht aus). */
function schedule_notifications(): void
{
    static $done = false;
    if ($done) {
        return;
    }
    $done = true;
    register_shutdown_function(function () {
        if (function_exists('fastcgi_finish_request')) {
            @fastcgi_finish_request();
        }
        try {
            flush_notifications();
        } catch (Throwable $e) {
            error_log('Review-Portal Benachrichtigung: ' . $e->getMessage());
        }
    });
}
