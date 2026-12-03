<?php
declare(strict_types=1);
require __DIR__ . '/inc/bootstrap.php';
require __DIR__ . '/inc/access.php';
require __DIR__ . '/inc/notify.php';

header('X-Robots-Tag: noindex, nofollow');

$project = project_by_token((string)($_GET['t'] ?? ''));
if (!$project) {
    http_response_code(404);
    ?><!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Nicht gefunden</title>
    <link rel="stylesheet" href="assets/admin.css"></head><body class="center-page"><div class="card narrow">
    <h1>Link ungültig</h1><p>Dieser Link existiert nicht (mehr). Bitte frag nach einem neuen Link.</p></div></body></html><?php
    exit;
}

$pwError = null;
if (!project_unlocked($project) && $_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $key = 'pwtries_' . $project['id'];
    $_SESSION[$key] = ($_SESSION[$key] ?? 0) + 1;
    if ($_SESSION[$key] > 5) {
        sleep(2);
    }
    if (password_verify((string)($_POST['password'] ?? ''), $project['password_hash'])) {
        session_regenerate_id(true);
        $_SESSION['unlocked'][$project['id']] = true;
        $keep = array_filter(['v' => (int)($_GET['v'] ?? 0), 'c' => (int)($_GET['c'] ?? 0)]);
        header('Location: review.php?' . http_build_query(['t' => $project['token']] + $keep));
        exit;
    }
    $pwError = 'Falsches Passwort.';
}

if (!project_unlocked($project)) {
    ?><!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title><?= h($project['name']) ?></title>
<link rel="stylesheet" href="assets/admin.css"></head>
<body class="center-page dark"><div class="card narrow">
    <h1><?= h($project['name']) ?></h1>
    <p class="muted">Dieses Projekt ist passwortgeschützt.</p>
    <?php if ($pwError): ?><p class="bad"><?= h($pwError) ?></p><?php endif; ?>
    <form method="post"><?= csrf_field() ?>
        <label>Passwort<input type="password" name="password" autofocus required></label>
        <button class="btn">Öffnen</button>
    </form>
</div></body></html><?php
    exit;
}

schedule_notifications();
$versions = project_versions((int)$project['id']);
$current = null;
$want = (int)($_GET['v'] ?? 0);
foreach ($versions as $v) {
    if ((int)$v['id'] === $want) {
        $current = $v;
    }
}
if (!$current && $versions) {
    $current = end($versions);
}

$data = [
    'token' => $project['token'],
    'csrf' => csrf_token(),
    'admin' => is_admin(),
    'versions' => array_map(fn($v) => version_public($v, $project), $versions),
    'current' => $current ? (int)$current['id'] : null,
    'comment' => (int)($_GET['c'] ?? 0),
];
?><!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title><?= h($project['name']) ?> – <?= h(cfg('site_name')) ?></title>
<link rel="stylesheet" href="assets/player.css">
</head>
<body>
<header class="bar">
    <div class="title">
        <span class="site"><?= h(cfg('site_name')) ?></span>
        <strong><?= h($project['name']) ?></strong>
        <?php if ($project['client']): ?><span class="client"><?= h($project['client']) ?></span><?php endif; ?>
    </div>
    <div class="bar-right">
        <?php if ($versions): ?>
        <label class="version-pick">Version
            <select id="versionSelect"></select>
        </label>
        <a id="downloadBtn" class="btn" hidden>⬇ Download</a>
        <?php endif; ?>
        <?php if (is_admin()): ?><a class="btn ghost" href="admin/project.php?id=<?= (int)$project['id'] ?>">Admin</a><?php endif; ?>
    </div>
</header>

<?php if (!$versions): ?>
    <main class="empty"><p>Für dieses Projekt wurde noch kein Film bereitgestellt.</p></main>
<?php else: ?>
<main class="layout">
    <section class="player-col">
        <div id="versionNote" class="version-note" hidden></div>
        <div class="stage" id="stage">
            <video id="video" preload="auto" playsinline></video>
            <canvas id="overlay"></canvas>
            <div class="stage-msg" id="stageMsg" hidden></div>
        </div>

        <div class="timeline" id="timeline" title="Klicken zum Springen">
            <div class="buffered" id="buffered"></div>
            <div class="played" id="played"></div>
            <div class="markers" id="markers"></div>
            <div class="playhead" id="playhead"></div>
            <div class="hover-tc" id="hoverTc" hidden></div>
        </div>

        <div class="controls">
            <div class="group">
                <button id="btnStart" title="Zum Anfang (Pos1)">⏮</button>
                <button id="btnBack10" title="10 Frames zurück (Shift + ←)">−10</button>
                <button id="btnBack1" title="1 Frame zurück (←)">−1</button>
                <button id="btnPlay" class="play" title="Abspielen / Pause (Leertaste)">▶</button>
                <button id="btnFwd1" title="1 Frame vor (→)">+1</button>
                <button id="btnFwd10" title="10 Frames vor (Shift + →)">+10</button>
                <button id="btnEnd" title="Zum Ende (Ende)">⏭</button>
            </div>
            <div class="group tc">
                <span id="tc" class="tc-main" title="Timecode – klicken, um Frame-Nummer anzuzeigen">00:00:00:00</span>
                <span class="muted">/</span>
                <span id="tcDur" class="muted">00:00:00:00</span>
                <span id="fpsInfo" class="fps"></span>
            </div>
            <div class="group">
                <select id="speed" title="Geschwindigkeit">
                    <option value="0.25">0,25×</option><option value="0.5">0,5×</option>
                    <option value="1" selected>1×</option><option value="1.5">1,5×</option><option value="2">2×</option>
                </select>
                <button id="btnLoop" title="Endlosschleife">🔁</button>
                <button id="btnMute" title="Ton an/aus (M)">🔊</button>
                <input id="volume" type="range" min="0" max="1" step="0.05" value="1" title="Lautstärke">
                <button id="btnFull" title="Vollbild (F)">⛶</button>
                <button id="btnHelp" title="Tastenkürzel (?)">?</button>
            </div>
        </div>

        <form class="composer" id="composer" autocomplete="off">
            <div class="composer-head">
                <span class="chip" id="composerTc">00:00:00:00</span>
                <div class="draw-tools" id="drawTools">
                    <button type="button" data-tool="pen" title="Freihand zeichnen">✎</button>
                    <button type="button" data-tool="arrow" title="Pfeil">➚</button>
                    <button type="button" data-tool="rect" title="Rechteck">▭</button>
                    <span class="colors">
                        <button type="button" class="color active" data-color="#ff3b30" style="--c:#ff3b30" title="Rot"></button>
                        <button type="button" class="color" data-color="#ffcc00" style="--c:#ffcc00" title="Gelb"></button>
                        <button type="button" class="color" data-color="#34c759" style="--c:#34c759" title="Grün"></button>
                        <button type="button" class="color" data-color="#0a84ff" style="--c:#0a84ff" title="Blau"></button>
                        <button type="button" class="color" data-color="#ffffff" style="--c:#ffffff" title="Weiß"></button>
                    </span>
                    <button type="button" id="drawUndo" title="Letzte Zeichnung rückgängig">↶</button>
                    <button type="button" id="drawClear" title="Zeichnung löschen">✕</button>
                </div>
            </div>
            <textarea id="commentText" rows="2" maxlength="5000" placeholder="Kommentar zu diesem Frame schreiben … (Video pausiert automatisch)"></textarea>
            <div class="composer-foot">
                <input id="authorName" maxlength="100" placeholder="Dein Name" required>
                <span class="muted small">Strg + Enter zum Senden</span>
                <button class="btn" id="sendBtn" type="submit">Kommentar senden</button>
            </div>
        </form>
    </section>

    <aside class="side">
        <div class="side-head">
            <h2>Kommentare <span id="countInfo" class="muted"></span></h2>
            <div class="filters" id="filters">
                <button data-filter="all" class="active">Alle</button>
                <button data-filter="open">Offen</button>
                <button data-filter="done">Erledigt</button>
            </div>
        </div>
        <ol class="comments" id="comments"></ol>
    </aside>
</main>

<dialog id="help">
    <h2>Tastenkürzel</h2>
    <table>
        <tr><td><kbd>Leertaste</kbd> / <kbd>K</kbd></td><td>Abspielen / Pause</td></tr>
        <tr><td><kbd>←</kbd> <kbd>→</kbd></td><td>1 Frame zurück / vor</td></tr>
        <tr><td><kbd>Shift</kbd> + <kbd>←</kbd> <kbd>→</kbd></td><td>10 Frames zurück / vor</td></tr>
        <tr><td><kbd>J</kbd> / <kbd>L</kbd></td><td>1 Sekunde zurück / vor</td></tr>
        <tr><td><kbd>Pos1</kbd> / <kbd>Ende</kbd></td><td>Anfang / Ende</td></tr>
        <tr><td><kbd>↑</kbd> / <kbd>↓</kbd></td><td>Vorheriger / nächster Kommentar</td></tr>
        <tr><td><kbd>C</kbd></td><td>Kommentar schreiben</td></tr>
        <tr><td><kbd>F</kbd></td><td>Vollbild</td></tr>
        <tr><td><kbd>M</kbd></td><td>Ton an / aus</td></tr>
        <tr><td><kbd>Strg</kbd> + <kbd>Enter</kbd></td><td>Kommentar senden</td></tr>
    </table>
    <form method="dialog"><button class="btn">Schließen</button></form>
</dialog>

<script>window.REVIEW = <?= json_encode($data, JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP) ?>;</script>
<script src="assets/player.js"></script>
<?php endif; ?>
</body>
</html>
