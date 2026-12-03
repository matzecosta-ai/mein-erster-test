<?php
declare(strict_types=1);

define('APP_ROOT', dirname(__DIR__));

if (!is_file(APP_ROOT . '/config.php')) {
    if (basename($_SERVER['SCRIPT_NAME'] ?? '') !== 'install.php') {
        $prefix = basename(dirname($_SERVER['SCRIPT_NAME'] ?? '')) === 'admin' ? '../' : '';
        header('Location: ' . $prefix . 'install.php');
        exit;
    }
    $CONFIG = require APP_ROOT . '/config.sample.php';
} else {
    $CONFIG = require APP_ROOT . '/config.php';
}

ini_set('display_errors', '0');
error_reporting(E_ALL);

$secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
session_name('rvw');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => $secure,
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
header('X-Frame-Options: SAMEORIGIN');

function cfg(string $key)
{
    global $CONFIG;
    return $CONFIG[$key] ?? null;
}

function db(): PDO
{
    static $pdo = null;
    if ($pdo) {
        return $pdo;
    }
    if (cfg('db_driver') === 'mysql') {
        $dsn = 'mysql:host=' . cfg('mysql_host') . ';dbname=' . cfg('mysql_db') . ';charset=utf8mb4';
        $pdo = new PDO($dsn, cfg('mysql_user'), cfg('mysql_pass'));
    } else {
        $pdo = new PDO('sqlite:' . cfg('sqlite_path'));
        $pdo->exec('PRAGMA foreign_keys = ON');
        $pdo->exec('PRAGMA busy_timeout = 5000');
    }
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

    // Datenbank bei Bedarf automatisch aktualisieren (nach einem Update des Portals)
    require_once APP_ROOT . '/inc/schema.php';
    try {
        $ver = (int)$pdo->query("SELECT v FROM settings WHERE k = 'schema_version'")->fetchColumn();
    } catch (PDOException $e) {
        $ver = 0;
    }
    if ($ver < SCHEMA_VERSION) {
        migrate_schema($pdo, cfg('db_driver') === 'mysql' ? 'mysql' : 'sqlite');
    }
    return $pdo;
}

function &settings_cache(): array
{
    static $cache = null;
    if ($cache === null) {
        $cache = [];
        foreach (q('SELECT k, v FROM settings')->fetchAll() as $r) {
            $cache[$r['k']] = $r['v'];
        }
    }
    return $cache;
}

function setting(string $key, string $default = ''): string
{
    return settings_cache()[$key] ?? $default;
}

function set_setting(string $key, string $value): void
{
    q('DELETE FROM settings WHERE k = ?', [$key]);
    q('INSERT INTO settings (k, v) VALUES (?, ?)', [$key, $value]);
    $cache = &settings_cache();
    $cache[$key] = $value;
}

function q(string $sql, array $params = []): PDOStatement
{
    $st = db()->prepare($sql);
    $st->execute($params);
    return $st;
}

function h($s): string
{
    return htmlspecialchars((string)$s, ENT_QUOTES, 'UTF-8');
}

function now(): string
{
    return gmdate('Y-m-d H:i:s');
}

function random_token(int $bytes = 16): string
{
    return bin2hex(random_bytes($bytes));
}

function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = random_token();
    }
    return $_SESSION['csrf'];
}

function csrf_field(): string
{
    return '<input type="hidden" name="csrf" value="' . h(csrf_token()) . '">';
}

function csrf_check(): void
{
    $sent = $_POST['csrf'] ?? ($_SERVER['HTTP_X_CSRF'] ?? '');
    if (!is_string($sent) || !hash_equals(csrf_token(), $sent)) {
        http_response_code(403);
        exit('Ungültige Anfrage (CSRF). Bitte Seite neu laden.');
    }
}

function is_admin(): bool
{
    return !empty($_SESSION['admin']);
}

function require_admin(): void
{
    if (!is_admin()) {
        header('Location: index.php');
        exit;
    }
}

function base_url(): string
{
    $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
    $dir = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/')), '/');
    if (basename($dir) === 'admin') {
        $dir = rtrim(dirname($dir), '/');
    }
    return ($secure ? 'https' : 'http') . '://' . $host . $dir . '/';
}

function review_link(array $project): string
{
    return base_url() . 'review.php?t=' . $project['token'];
}

function media_path(string $file): string
{
    return rtrim(cfg('media_dir'), '/') . '/' . $file;
}

function media_url(string $file): string
{
    return rtrim(cfg('media_url'), '/') . '/' . rawurlencode($file);
}

function format_bytes(?int $b): string
{
    if (!$b) {
        return '';
    }
    $u = ['B', 'KB', 'MB', 'GB', 'TB'];
    $i = 0;
    $v = (float)$b;
    while ($v >= 1024 && $i < count($u) - 1) {
        $v /= 1024;
        $i++;
    }
    return number_format($v, $i ? 1 : 0, ',', '.') . ' ' . $u[$i];
}

function frames_to_tc(int $frame, float $fps): string
{
    $nominal = (int)round($fps);
    $f = $frame % $nominal;
    $totalSec = intdiv($frame, $nominal);
    return sprintf('%02d:%02d:%02d:%02d', intdiv($totalSec, 3600), intdiv($totalSec, 60) % 60, $totalSec % 60, $f);
}

function json_out($data, int $code = 200): void
{
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function allowed_fps(): array
{
    return ['23.976', '24', '25', '29.97', '30', '48', '50', '59.94', '60'];
}
