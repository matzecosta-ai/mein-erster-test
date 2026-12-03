<?php
// Nur zum Testen auf dem eigenen Rechner mit dem eingebauten PHP-Server:
//   php -S localhost:8000 dev-router.php
// Ersetzt, was auf dem Server Apache erledigt: Sprünge im Video (Range-Anfragen)
// und das Sperren interner Ordner. Auf dem Webspace wird diese Datei nicht benutzt.
$path = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/');

if (preg_match('#^/(data|inc|media/incoming)(/|$)|^/(config(\.sample)?\.php|dev-router\.php)$|/\.#', $path)) {
    http_response_code(403);
    exit('Gesperrt');
}

if (preg_match('#^/media/([A-Za-z0-9._-]+)$#', $path, $m)) {
    $file = __DIR__ . '/media/' . $m[1];
    if (!is_file($file)) {
        http_response_code(404);
        exit;
    }
    $types = ['mp4' => 'video/mp4', 'm4v' => 'video/mp4', 'mov' => 'video/quicktime', 'webm' => 'video/webm'];
    $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
    $size = filesize($file);
    $start = 0;
    $end = $size - 1;
    header('Content-Type: ' . ($types[$ext] ?? 'application/octet-stream'));
    header('Accept-Ranges: bytes');
    if (preg_match('/bytes=(\d*)-(\d*)/', $_SERVER['HTTP_RANGE'] ?? '', $r)) {
        if ($r[1] === '') {
            $start = max(0, $size - (int)$r[2]);
        } else {
            $start = (int)$r[1];
            if ($r[2] !== '') {
                $end = min((int)$r[2], $size - 1);
            }
        }
        if ($start > $end) {
            http_response_code(416);
            header("Content-Range: bytes */$size");
            exit;
        }
        http_response_code(206);
        header("Content-Range: bytes $start-$end/$size");
    }
    header('Content-Length: ' . ($end - $start + 1));
    $h = fopen($file, 'rb');
    fseek($h, $start);
    $left = $end - $start + 1;
    while ($left > 0 && !feof($h) && !connection_aborted()) {
        $chunk = fread($h, (int)min(1048576, $left));
        echo $chunk;
        $left -= strlen($chunk);
        flush();
    }
    exit;
}

return false; // alles andere normal ausliefern bzw. PHP ausführen
