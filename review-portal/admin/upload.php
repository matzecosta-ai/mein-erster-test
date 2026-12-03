<?php
// Nimmt große Dateien in Stücken entgegen (umgeht die Upload-Grenze des Webhostings).
// Fertige Dateien landen in media/incoming und werden beim Anlegen der Version übernommen.
declare(strict_types=1);
require __DIR__ . '/../inc/bootstrap.php';
require __DIR__ . '/../inc/admin_layout.php';

if (!is_admin()) {
    json_out(['error' => 'Nicht angemeldet.'], 403);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_out(['error' => 'POST erwartet.'], 405);
}
csrf_check();
@set_time_limit(300);

$id = (string)($_POST['upload_id'] ?? '');
$offset = (int)($_POST['offset'] ?? -1);
$total = (int)($_POST['total'] ?? 0);
$name = safe_filename((string)($_POST['name'] ?? ''));
if (!preg_match('/^[a-f0-9]{32}$/', $id) || $offset < 0 || $total <= 0) {
    json_out(['error' => 'Ungültige Angaben.'], 400);
}

$dir = incoming_dir();
if (!is_dir($dir) && !mkdir($dir, 0775, true)) {
    json_out(['error' => 'Ordner media/incoming fehlt.'], 500);
}
$part = $dir . '/.' . $id . '.part';
$have = is_file($part) ? filesize($part) : 0;

// Nur Status abfragen (zum Fortsetzen)
if (!isset($_FILES['chunk'])) {
    json_out(['have' => $have]);
}
if ($_FILES['chunk']['error'] !== UPLOAD_ERR_OK) {
    json_out(['error' => 'Upload-Fehler ' . $_FILES['chunk']['error'] . ' (Stück zu groß?)'], 400);
}
if ($offset !== $have) {
    json_out(['error' => 'Versatz passt nicht.', 'have' => $have], 409);
}

clearstatcache();
$free = @disk_free_space($dir);
$chunkSize = (int)$_FILES['chunk']['size'];
if ($free !== false && $free < $chunkSize) {
    json_out(['error' => 'Kein Speicherplatz mehr frei.'], 507);
}

$in = fopen($_FILES['chunk']['tmp_name'], 'rb');
$out = fopen($part, $offset === 0 ? 'wb' : 'ab');
if (!$in || !$out) {
    json_out(['error' => 'Datei konnte nicht geschrieben werden.'], 500);
}
stream_copy_to_stream($in, $out);
fclose($in);
fclose($out);
clearstatcache();
$have = filesize($part);

if ($have > $total) {
    @unlink($part);
    json_out(['error' => 'Datei größer als angekündigt.'], 400);
}
if ($have === $total) {
    // eindeutigen Namen finden
    $base = pathinfo($name, PATHINFO_FILENAME);
    $ext = pathinfo($name, PATHINFO_EXTENSION);
    $final = $name;
    for ($i = 2; file_exists($dir . '/' . $final); $i++) {
        $final = $base . '-' . $i . ($ext !== '' ? '.' . $ext : '');
    }
    rename($part, $dir . '/' . $final);
    json_out(['done' => true, 'name' => $final, 'size' => $have]);
}
json_out(['have' => $have]);
