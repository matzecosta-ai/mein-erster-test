<?php
// Kopiere diese Datei nach "config.php" und passe die Werte an.
// config.php wird von install.php automatisch angelegt, wenn sie fehlt.

return [
    // Name, der oben im Portal angezeigt wird
    'site_name' => 'Review',

    // Datenbank: 'sqlite' (einfach, keine Einrichtung nötig) oder 'mysql'
    'db_driver' => 'sqlite',

    // Nur für SQLite: Pfad zur Datenbankdatei (Ordner muss beschreibbar sein)
    'sqlite_path' => __DIR__ . '/data/review.sqlite',

    // Nur für MySQL (Werte aus dem Strato-Kundenlogin > Datenbanken)
    'mysql_host' => 'rdbms.strato.de',
    'mysql_db'   => 'DBxxxxxxx',
    'mysql_user' => 'Uxxxxxxx',
    'mysql_pass' => '',

    // Admin-Passwort als Hash. Wird von install.php gesetzt.
    'admin_password_hash' => '',

    // Ordner für Videos (muss im Webspace liegen und beschreibbar sein)
    'media_dir' => __DIR__ . '/media',
    'media_url' => 'media',
];
