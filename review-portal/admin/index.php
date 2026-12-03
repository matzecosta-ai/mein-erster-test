<?php
declare(strict_types=1);
require __DIR__ . '/../inc/bootstrap.php';
require __DIR__ . '/../inc/admin_layout.php';
require __DIR__ . '/../inc/notify.php';

$error = null;

// --- Login ---
if (!is_admin()) {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        csrf_check();
        // einfache Bremse gegen Durchprobieren
        $_SESSION['login_tries'] = ($_SESSION['login_tries'] ?? 0) + 1;
        if ($_SESSION['login_tries'] > 5) {
            sleep(2);
        }
        if (password_verify((string)($_POST['password'] ?? ''), (string)cfg('admin_password_hash'))) {
            session_regenerate_id(true);
            $_SESSION['admin'] = true;
            $_SESSION['login_tries'] = 0;
            redirect('index.php');
        }
        $error = 'Falsches Passwort.';
    }
    admin_header('Anmelden');
    ?>
    <div class="card narrow">
        <h1>Anmelden</h1>
        <?php if ($error): ?><p class="bad"><?= h($error) ?></p><?php endif; ?>
        <form method="post">
            <?= csrf_field() ?>
            <label>Admin-Passwort<input type="password" name="password" autofocus required></label>
            <button class="btn">Anmelden</button>
        </form>
    </div>
    <?php
    admin_footer();
    exit;
}

schedule_notifications();

// --- Aktionen ---
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $action = $_POST['action'] ?? '';
    if ($action === 'create') {
        $name = trim((string)($_POST['name'] ?? ''));
        if ($name !== '') {
            $pw = (string)($_POST['password'] ?? '');
            q('INSERT INTO projects (name, client, token, password_hash, allow_download, created_at) VALUES (?,?,?,?,?,?)', [
                mb_substr($name, 0, 200),
                mb_substr(trim((string)($_POST['client'] ?? '')), 0, 200),
                random_token(16),
                $pw !== '' ? password_hash($pw, PASSWORD_DEFAULT) : null,
                1,
                now(),
            ]);
            redirect('project.php?id=' . db()->lastInsertId());
        }
    } elseif ($action === 'archive') {
        q('UPDATE projects SET archived = 1 - archived WHERE id = ?', [(int)$_POST['id']]);
        redirect('index.php' . (!empty($_POST['show_archived']) ? '?archived=1' : ''));
    }
}

$showArchived = !empty($_GET['archived']);
$projects = q("SELECT p.*,
        (SELECT COUNT(*) FROM versions v WHERE v.project_id = p.id) AS version_count,
        (SELECT COUNT(*) FROM comments c JOIN versions v ON v.id = c.version_id
            WHERE v.project_id = p.id AND c.resolved = 0 AND c.parent_id IS NULL AND c.is_admin = 0) AS open_count
    FROM projects p WHERE p.archived = ? ORDER BY p.id DESC", [$showArchived ? 1 : 0])->fetchAll();

admin_header('Projekte');
if ($m = flash()): ?><p class="ok"><?= h($m) ?></p><?php endif; ?>

<div class="grid-2">
<section class="card">
    <h2><?= $showArchived ? 'Archivierte Projekte' : 'Projekte' ?></h2>
    <p class="muted"><a href="?archived=<?= $showArchived ? 0 : 1 ?>"><?= $showArchived ? '← aktive Projekte' : 'Archiv anzeigen' ?></a></p>
    <?php if (!$projects): ?>
        <p class="muted">Noch keine Projekte.</p>
    <?php else: ?>
    <table class="list">
        <thead><tr><th>Projekt</th><th>Kunde</th><th>Versionen</th><th>Offene Kommentare</th><th></th></tr></thead>
        <tbody>
        <?php foreach ($projects as $p): ?>
            <tr>
                <td><a href="project.php?id=<?= (int)$p['id'] ?>"><strong><?= h($p['name']) ?></strong></a>
                    <?php if ($p['password_hash']): ?><span class="tag">🔒 Passwort</span><?php endif; ?>
                    <?php if (!$p['notify']): ?><span class="tag" title="Keine E-Mail bei neuen Kommentaren">🔕 keine Mail</span><?php endif; ?></td>
                <td><?= h($p['client']) ?></td>
                <td><?= (int)$p['version_count'] ?></td>
                <td><?php if ($p['open_count']): ?><span class="badge"><?= (int)$p['open_count'] ?></span><?php else: ?>–<?php endif; ?></td>
                <td class="right">
                    <form method="post" class="inline"><?= csrf_field() ?>
                        <input type="hidden" name="action" value="archive">
                        <input type="hidden" name="id" value="<?= (int)$p['id'] ?>">
                        <?php if ($showArchived): ?><input type="hidden" name="show_archived" value="1"><?php endif; ?>
                        <button class="link"><?= $showArchived ? 'Wiederherstellen' : 'Archivieren' ?></button>
                    </form>
                </td>
            </tr>
        <?php endforeach; ?>
        </tbody>
    </table>
    <?php endif; ?>
</section>

<section class="card">
    <h2>Neues Projekt</h2>
    <form method="post">
        <?= csrf_field() ?>
        <input type="hidden" name="action" value="create">
        <label>Projektname<input name="name" required maxlength="200" placeholder="z. B. Imagefilm 2027"></label>
        <label>Kunde<input name="client" maxlength="200" placeholder="z. B. Firma Muster GmbH"></label>
        <label>Passwort für den Kunden (optional)<input name="password" type="text" autocomplete="off" placeholder="leer = nur geheimer Link"></label>
        <button class="btn">Projekt anlegen</button>
    </form>
</section>
</div>
<?php
admin_footer();
