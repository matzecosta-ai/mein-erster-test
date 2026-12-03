<?php
// Export der Kommentare einer Version als CSV (Excel) oder als EDL mit Markern (Premiere / Resolve / Avid).
declare(strict_types=1);
require __DIR__ . '/../inc/bootstrap.php';
require __DIR__ . '/../inc/admin_layout.php';
require_admin();

$v = q('SELECT v.*, p.name AS project_name FROM versions v JOIN projects p ON p.id = v.project_id WHERE v.id = ?', [(int)($_GET['version'] ?? 0)])->fetch();
if (!$v) {
    http_response_code(404);
    exit('Version nicht gefunden.');
}
$comments = q('SELECT * FROM comments WHERE version_id = ? ORDER BY frame, id', [$v['id']])->fetchAll();
$fps = (float)$v['fps'];
$start = (int)$v['start_frame'];
$fileBase = safe_filename($v['project_name'] . ' ' . $v['label']);

if (($_GET['format'] ?? '') === 'avid') {
    // Avid Media Composer: Marker-Textdatei (Tools > Markers > rechte Maustaste > Import Markers)
    // Pro Zeile, mit Tabs getrennt: Name, Timecode, Spur, Farbe, Kommentar, Dauer
    // Media Composer erlaubt keine zwei Marker auf demselben Frame, daher werden sie zusammengefasst.
    $clean = fn(string $s): string => trim(preg_replace('/[\t\r\n]+/', ' ', $s) ?? '');
    $byFrame = [];
    $replies = [];
    foreach ($comments as $c) {
        if ($c['parent_id']) {
            $replies[(int)$c['parent_id']][] = $c;
        }
    }
    foreach ($comments as $c) {
        if ($c['parent_id']) {
            continue;
        }
        $text = $clean($c['body']) . ($c['drawing'] ? ' [Zeichnung]' : '');
        foreach ($replies[(int)$c['id']] ?? [] as $r) {
            $text .= ' // ' . $clean($r['author']) . ': ' . $clean($r['body']);
        }
        $f = (int)$c['frame'];
        $byFrame[$f]['authors'][] = $clean($c['author']);
        $byFrame[$f]['texts'][] = (count($byFrame[$f]['texts'] ?? []) ? $clean($c['author']) . ': ' : '') . $text;
        $byFrame[$f]['open'] = ($byFrame[$f]['open'] ?? false) || !$c['resolved'];
    }
    ksort($byFrame);
    header('Content-Type: text/plain; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $fileBase . ' Avid Marker.txt"');
    foreach ($byFrame as $f => $m) {
        $authors = array_unique($m['authors']);
        $texts = $m['texts'];
        if (count($texts) > 1) {
            $texts[0] = $authors[0] . ': ' . $texts[0];
        }
        echo implode("\t", [
            mb_substr(implode(', ', $authors), 0, 60),
            frames_to_tc($start + $f, $fps),
            'V1',
            $m['open'] ? 'red' : 'green',
            implode(' | ', $texts),
            '1',
        ]) . "\t\n";
    }
    exit;
}

if (($_GET['format'] ?? '') === 'edl') {
    header('Content-Type: text/plain; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $fileBase . '.edl"');
    $title = strtoupper(preg_replace('/[^A-Za-z0-9 _-]/', '', $v['project_name'] . ' ' . $v['label']));
    echo "TITLE: " . substr($title, 0, 60) . "\r\nFCM: NON-DROP FRAME\r\n\r\n";
    $n = 1;
    foreach ($comments as $c) {
        if ($c['parent_id']) {
            continue;
        }
        $in = frames_to_tc($start + (int)$c['frame'], $fps);
        $out = frames_to_tc($start + (int)$c['frame'] + 1, $fps);
        printf("%03d  001      V     C        %s %s %s %s\r\n", $n++, $in, $out, $in, $out);
        $text = preg_replace('/\s+/', ' ', $c['author'] . ': ' . $c['body']);
        $color = $c['resolved'] ? 'Green' : 'Red';
        echo " |C:ResolveColor{$color} |M:" . $text . " |D:1\r\n";
        echo "* " . $text . "\r\n\r\n";
    }
    exit;
}

header('Content-Type: text/csv; charset=utf-8');
header('Content-Disposition: attachment; filename="' . $fileBase . '.csv"');
$out = fopen('php://output', 'w');
fwrite($out, "\xEF\xBB\xBF"); // UTF-8 BOM, damit Excel Umlaute richtig anzeigt
fputcsv($out, ['Nr', 'Timecode', 'Frame', 'Name', 'Kommentar', 'Antwort auf', 'Status', 'Zeichnung', 'Datum (UTC)'], ';');
foreach ($comments as $c) {
    fputcsv($out, [
        $c['id'],
        frames_to_tc($start + (int)$c['frame'], $fps),
        $c['frame'],
        $c['author'] . ($c['is_admin'] ? ' (Admin)' : ''),
        $c['body'],
        $c['parent_id'] ? '#' . $c['parent_id'] : '',
        $c['parent_id'] ? '' : ($c['resolved'] ? 'erledigt' : 'offen'),
        $c['drawing'] ? 'ja' : '',
        $c['created_at'],
    ], ';');
}
fclose($out);
