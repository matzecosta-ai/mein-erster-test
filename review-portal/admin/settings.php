<?php
declare(strict_types=1);
require __DIR__ . '/../inc/bootstrap.php';
require __DIR__ . '/../inc/admin_layout.php';
require __DIR__ . '/../inc/notify.php';
require_admin();

$delays = ['0' => 'sofort (jeder Kommentar einzeln)', '5' => 'nach 5 Minuten Ruhe (empfohlen)', '15' => 'nach 15 Minuten Ruhe', '30' => 'nach 30 Minuten Ruhe'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_check();
    $email = trim((string)($_POST['notify_email'] ?? ''));
    $from = trim((string)($_POST['notify_from'] ?? ''));
    $enabled = !empty($_POST['notify_enabled']);
    $errors = [];
    if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Die Empfänger-Adresse ist ungültig.';
    }
    if ($from !== '' && !filter_var($from, FILTER_VALIDATE_EMAIL)) {
        $errors[] = 'Die Absender-Adresse ist ungültig.';
    }
    if ($enabled && $email === '') {
        $errors[] = 'Für Benachrichtigungen bitte eine Empfänger-Adresse eintragen.';
    }
    if ($errors) {
        flash('Fehler: ' . implode(' ', $errors));
    } else {
        $wasEnabled = setting('notify_enabled') === '1';
        set_setting('notify_email', $email);
        set_setting('notify_from', $from);
        set_setting('notify_delay', array_key_exists((string)($_POST['notify_delay'] ?? ''), $delays) ? (string)$_POST['notify_delay'] : '5');
        set_setting('notify_enabled', $enabled ? '1' : '0');
        if ($enabled && !$wasEnabled) {
            // beim Einschalten nicht alle alten Kommentare nachschicken
            q('UPDATE comments SET notified = 1 WHERE notified = 0');
        }
        set_setting('notify_last_error', '');
        if (($_POST['action'] ?? '') === 'test') {
            $ok = send_mail($email ?: '', 'Test vom Review-Portal', "Hallo,\n\ndiese Test-Mail zeigt, dass die Benachrichtigungen funktionieren.\n\n--\n" . cfg('site_name'));
            flash($ok ? 'Einstellungen gespeichert und Test-Mail an ' . $email . ' verschickt. Bitte auch im Spam-Ordner nachsehen.'
                : 'Fehler: Einstellungen gespeichert, aber die Test-Mail konnte nicht verschickt werden. Bitte Absender-Adresse prüfen.');
        } else {
            flash('Einstellungen gespeichert.');
        }
    }
    redirect('settings.php');
}

$host = preg_replace('/^www\./', '', parse_url(base_url(), PHP_URL_HOST) ?: 'deinefirma.de');
$off = (int)q('SELECT COUNT(*) FROM projects WHERE notify = 0 AND archived = 0')->fetchColumn();

admin_header('Einstellungen');
if ($m = flash()): ?><p class="<?= str_starts_with($m, 'Fehler') ? 'bad' : 'ok' ?>"><?= h($m) ?></p><?php endif; ?>
<?php if ($err = setting('notify_last_error')): ?><p class="bad">Letzter Versandfehler: <?= h($err) ?></p><?php endif; ?>

<section class="card">
    <h2>E-Mail bei neuen Kommentaren</h2>
    <form method="post">
        <?= csrf_field() ?>
        <label class="check"><input type="checkbox" name="notify_enabled" value="1" <?= setting('notify_enabled') === '1' ? 'checked' : '' ?>> Benachrichtigungen per E-Mail einschalten</label>
        <div class="row-form">
            <label>Empfänger (deine Adresse)<input type="email" name="notify_email" value="<?= h(setting('notify_email')) ?>" placeholder="du@<?= h($host) ?>"></label>
            <label>Absender<input type="email" name="notify_from" value="<?= h(setting('notify_from')) ?>" placeholder="review@<?= h($host) ?>"></label>
            <label>Wann schicken?
                <select name="notify_delay">
                    <?php foreach ($delays as $k => $label): ?><option value="<?= h($k) ?>" <?= setting('notify_delay', '5') === (string)$k ? 'selected' : '' ?>><?= h($label) ?></option><?php endforeach; ?>
                </select>
            </label>
        </div>
        <p class="muted small">
            Kommentare werden gesammelt: Schreibt ein Kunde mehrere Kommentare hintereinander, kommt <strong>eine</strong> Mail mit allen,
            sobald er die eingestellte Zeit lang nichts mehr geschrieben hat (spätestens nach 30 Minuten).
            Deine eigenen Kommentare als Admin lösen keine Mail aus.<br>
            Der <strong>Absender</strong> muss eine Adresse deiner Strato-Domain sein (z. B. review@<?= h($host) ?>), sonst nimmt Strato die Mail nicht an
            oder sie landet im Spam. Das Postfach muss dafür nicht existieren, besser ist es aber.
        </p>
        <p class="muted small">Einzelne Projekte abwählen: im jeweiligen Projekt unter „Projekt-Einstellungen“.
            <?php if ($off): ?>Derzeit <?= $off ?> aktive<?= $off === 1 ? 's Projekt' : ' Projekte' ?> ohne Benachrichtigung.<?php endif; ?></p>
        <button class="btn" name="action" value="save">Speichern</button>
        <button class="btn secondary" name="action" value="test">Speichern und Test-Mail schicken</button>
    </form>
</section>
<?php
admin_footer();
