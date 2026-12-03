<?php
declare(strict_types=1);

function admin_header(string $title): void
{
    ?><!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title><?= h($title) ?> – <?= h(cfg('site_name')) ?></title>
<link rel="stylesheet" href="../assets/admin.css">
</head>
<body>
<header class="topbar">
    <a class="brand" href="index.php"><?= h(cfg('site_name')) ?> <span>Admin</span></a>
    <?php if (is_admin()): ?>
    <nav><a href="index.php">Projekte</a><a href="settings.php">Einstellungen</a>
        <form method="post" action="logout.php" class="inline"><?= csrf_field() ?><button class="link">Abmelden</button></form>
    </nav>
    <?php endif; ?>
</header>
<main class="wrap">
<?php
}

function admin_footer(): void
{
    echo "</main>\n</body>\n</html>\n";
}

function flash(?string $msg = null): ?string
{
    if ($msg !== null) {
        $_SESSION['flash'] = $msg;
        return null;
    }
    $m = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return $m;
}

function redirect(string $url): void
{
    header('Location: ' . $url);
    exit;
}

function upload_chunk_limit(): int
{
    $toBytes = function (string $v): int {
        $v = trim($v);
        if ($v === '' || $v === '-1' || $v === '0') {
            return PHP_INT_MAX;
        }
        $n = (int)$v;
        switch (strtolower(substr($v, -1))) {
            case 'g': $n *= 1024;
            // no break
            case 'm': $n *= 1024;
            // no break
            case 'k': $n *= 1024;
        }
        return $n;
    };
    $limit = min($toBytes((string)ini_get('upload_max_filesize')), $toBytes((string)ini_get('post_max_size')));
    // etwas Luft für Formularfelder lassen, max. 8 MB pro Stück
    return (int)max(256 * 1024, min(8 * 1024 * 1024, $limit - 64 * 1024));
}

function incoming_dir(): string
{
    return rtrim(cfg('media_dir'), '/') . '/incoming';
}

function incoming_files(): array
{
    $out = [];
    foreach (glob(incoming_dir() . '/*') ?: [] as $f) {
        $b = basename($f);
        if (is_file($f) && $b[0] !== '.' && strtolower(pathinfo($b, PATHINFO_EXTENSION)) !== 'part') {
            $out[$b] = filesize($f);
        }
    }
    ksort($out, SORT_NATURAL | SORT_FLAG_CASE);
    return $out;
}

function safe_filename(string $name): string
{
    $name = basename(str_replace('\\', '/', $name));
    $name = preg_replace('/[^A-Za-z0-9._ -]+/', '_', $name) ?? 'datei';
    $name = trim($name, ' .');
    return $name === '' ? 'datei' : substr($name, 0, 180);
}

/** Verschiebt eine Datei aus media/incoming in den media-Ordner unter einem zufälligen Namen. */
function import_incoming(string $name): array
{
    $name = safe_filename($name);
    $src = incoming_dir() . '/' . $name;
    if (!is_file($src)) {
        throw new RuntimeException('Datei nicht gefunden: ' . $name);
    }
    $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));
    $ext = preg_match('/^[a-z0-9]{1,8}$/', $ext) ? $ext : 'bin';
    $target = random_token(16) . '.' . $ext;
    $size = filesize($src);
    if (!rename($src, media_path($target))) {
        throw new RuntimeException('Datei konnte nicht verschoben werden: ' . $name);
    }
    return ['file' => $target, 'original' => $name, 'size' => $size];
}

function delete_media(?string $file): void
{
    if ($file && preg_match('/^[a-f0-9]{32}\.[a-z0-9]{1,8}$/', $file) && is_file(media_path($file))) {
        @unlink(media_path($file));
    }
}
