<?php
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';
require __DIR__ . '/inc/schema.php';

$configFile = __DIR__ . '/config.php';
$installed = is_file($configFile) && cfg('admin_password_hash');
$errors = [];
$done = false;

$checks = [
    'PHP 8.0 oder neuer' => version_compare(PHP_VERSION, '8.0.0', '>='),
    'PDO SQLite verfügbar' => in_array('sqlite', PDO::getAvailableDrivers(), true),
    'mbstring verfügbar' => function_exists('mb_substr'),
    'PDO MySQL verfügbar (nur nötig, wenn du MySQL statt SQLite wählst)' => in_array('mysql', PDO::getAvailableDrivers(), true) ?: null,
    'Ordner "data" beschreibbar' => is_writable(__DIR__ . '/data'),
    'Ordner "media" beschreibbar' => is_writable(__DIR__ . '/media'),
    'Programmordner beschreibbar (für config.php)' => is_writable(__DIR__) || is_file($configFile),
];

if (!$installed && $_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $pw = (string)($_POST['password'] ?? '');
    $driver = ($_POST['driver'] ?? 'sqlite') === 'mysql' ? 'mysql' : 'sqlite';
    if (strlen($pw) < 8) {
        $errors[] = 'Das Admin-Passwort muss mindestens 8 Zeichen lang sein.';
    }
    if ($pw !== ($_POST['password2'] ?? '')) {
        $errors[] = 'Die Passwörter stimmen nicht überein.';
    }
    $conf = require __DIR__ . '/config.sample.php';
    $conf['site_name'] = trim((string)($_POST['site_name'] ?? '')) ?: 'Review';
    $conf['db_driver'] = $driver;
    if ($driver === 'mysql') {
        foreach (['mysql_host', 'mysql_db', 'mysql_user', 'mysql_pass'] as $k) {
            $conf[$k] = (string)($_POST[$k] ?? '');
        }
    }
    if (!$errors) {
        try {
            if ($driver === 'mysql') {
                $pdo = new PDO('mysql:host=' . $conf['mysql_host'] . ';dbname=' . $conf['mysql_db'] . ';charset=utf8mb4',
                    $conf['mysql_user'], $conf['mysql_pass']);
            } else {
                $pdo = new PDO('sqlite:' . $conf['sqlite_path']);
            }
            $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            create_schema($pdo, $driver);
        } catch (Throwable $e) {
            $errors[] = 'Datenbankfehler: ' . $e->getMessage();
        }
    }
    if (!$errors) {
        $conf['admin_password_hash'] = password_hash($pw, PASSWORD_DEFAULT);
        $php = "<?php\n// Automatisch erzeugt von install.php\nreturn " . var_export($conf, true) . ";\n";
        // Pfade relativ zum Programmordner speichern, damit ein Umzug funktioniert
        $php = str_replace("'" . __DIR__ . "/", "__DIR__ . '/", $php);
        if (file_put_contents($configFile, $php) === false) {
            $errors[] = 'config.php konnte nicht geschrieben werden. Bitte Schreibrechte prüfen.';
        } else {
            $done = true;
        }
    }
}
?><!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Installation – Review-Portal</title>
<link rel="stylesheet" href="assets/admin.css">
</head>
<body class="center-page">
<div class="card narrow">
<h1>Review-Portal einrichten</h1>
<?php if ($installed): ?>
    <p>Das Portal ist bereits eingerichtet. <a href="admin/">Zum Admin-Bereich</a></p>
    <p class="muted">Zum Neu-Einrichten <code>config.php</code> per FTP löschen.</p>
<?php elseif ($done): ?>
    <p class="ok">Fertig! Das Portal ist eingerichtet.</p>
    <p><a class="btn" href="admin/">Zum Admin-Bereich</a></p>
<?php else: ?>
    <table class="checks">
        <?php foreach ($checks as $label => $ok): ?>
            <tr><td><?= h($label) ?></td><td class="<?= $ok ? 'ok' : ($ok === null ? 'muted' : 'bad') ?>"><?= $ok ? '✔' : ($ok === null ? '–' : '✘') ?></td></tr>
        <?php endforeach; ?>
    </table>
    <?php foreach ($errors as $e): ?><p class="bad"><?= h($e) ?></p><?php endforeach; ?>
    <form method="post">
        <?= csrf_field() ?>
        <label>Name des Portals<input name="site_name" value="<?= h($_POST['site_name'] ?? 'Review') ?>"></label>
        <label>Admin-Passwort (mind. 8 Zeichen)<input type="password" name="password" required minlength="8"></label>
        <label>Passwort wiederholen<input type="password" name="password2" required minlength="8"></label>
        <label>Datenbank
            <select name="driver" id="driver">
                <option value="sqlite">SQLite (empfohlen, keine Einrichtung nötig)</option>
                <option value="mysql" <?= ($_POST['driver'] ?? '') === 'mysql' ? 'selected' : '' ?>>MySQL (Strato-Datenbank)</option>
            </select>
        </label>
        <fieldset id="mysql" hidden>
            <label>Host<input name="mysql_host" value="<?= h($_POST['mysql_host'] ?? 'rdbms.strato.de') ?>"></label>
            <label>Datenbankname<input name="mysql_db" value="<?= h($_POST['mysql_db'] ?? '') ?>"></label>
            <label>Benutzer<input name="mysql_user" value="<?= h($_POST['mysql_user'] ?? '') ?>"></label>
            <label>Passwort<input type="password" name="mysql_pass"></label>
        </fieldset>
        <button class="btn" type="submit">Einrichten</button>
    </form>
    <script>
        const d = document.getElementById('driver'), m = document.getElementById('mysql');
        const upd = () => m.hidden = d.value !== 'mysql';
        d.addEventListener('change', upd); upd();
    </script>
<?php endif; ?>
</div>
</body>
</html>
