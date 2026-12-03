<?php
declare(strict_types=1);

const SCHEMA_VERSION = 2;

function create_schema(PDO $pdo, string $driver): void
{
    $pk = $driver === 'mysql' ? 'INT AUTO_INCREMENT PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT';
    $text = $driver === 'mysql' ? 'MEDIUMTEXT' : 'TEXT';
    $suffix = $driver === 'mysql' ? ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4' : '';

    $pdo->exec("CREATE TABLE IF NOT EXISTS projects (
        id $pk,
        name VARCHAR(200) NOT NULL,
        client VARCHAR(200) NOT NULL DEFAULT '',
        token VARCHAR(64) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NULL,
        allow_download INT NOT NULL DEFAULT 1,
        archived INT NOT NULL DEFAULT 0,
        created_at VARCHAR(19) NOT NULL
    )$suffix");

    $pdo->exec("CREATE TABLE IF NOT EXISTS versions (
        id $pk,
        project_id INT NOT NULL,
        label VARCHAR(50) NOT NULL,
        note VARCHAR(500) NOT NULL DEFAULT '',
        video_file VARCHAR(255) NOT NULL,
        original_name VARCHAR(255) NOT NULL DEFAULT '',
        file_size BIGINT NULL,
        download_file VARCHAR(255) NULL,
        download_name VARCHAR(255) NULL,
        download_url VARCHAR(1000) NULL,
        fps VARCHAR(10) NOT NULL DEFAULT '25',
        start_frame INT NOT NULL DEFAULT 0,
        created_at VARCHAR(19) NOT NULL,
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    )$suffix");

    $pdo->exec("CREATE TABLE IF NOT EXISTS comments (
        id $pk,
        version_id INT NOT NULL,
        parent_id INT NULL,
        author VARCHAR(100) NOT NULL,
        body $text NOT NULL,
        frame INT NOT NULL DEFAULT 0,
        drawing $text NULL,
        resolved INT NOT NULL DEFAULT 0,
        is_admin INT NOT NULL DEFAULT 0,
        created_at VARCHAR(19) NOT NULL,
        FOREIGN KEY (version_id) REFERENCES versions(id) ON DELETE CASCADE
    )$suffix");

    migrate_schema($pdo, $driver);
}

/** Bringt eine bestehende Datenbank auf den aktuellen Stand (wird automatisch ausgeführt). */
function migrate_schema(PDO $pdo, string $driver): void
{
    $pdo->exec("CREATE TABLE IF NOT EXISTS settings (
        k VARCHAR(50) NOT NULL PRIMARY KEY,
        v VARCHAR(1000) NOT NULL DEFAULT ''
    )" . ($driver === 'mysql' ? ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4' : ''));

    $hasColumn = function (string $table, string $col) use ($pdo): bool {
        try {
            $pdo->query("SELECT $col FROM $table LIMIT 1");
            return true;
        } catch (PDOException $e) {
            return false;
        }
    };
    if (!$hasColumn('projects', 'notify')) {
        $pdo->exec('ALTER TABLE projects ADD COLUMN notify INT NOT NULL DEFAULT 1');
    }
    if (!$hasColumn('comments', 'notified')) {
        $pdo->exec('ALTER TABLE comments ADD COLUMN notified INT NOT NULL DEFAULT 0');
        // vorhandene Kommentare nicht nachträglich per Mail verschicken
        $pdo->exec('UPDATE comments SET notified = 1');
    }
    $st = $pdo->prepare($driver === 'mysql'
        ? 'REPLACE INTO settings (k, v) VALUES (?, ?)'
        : 'INSERT OR REPLACE INTO settings (k, v) VALUES (?, ?)');
    $st->execute(['schema_version', (string)SCHEMA_VERSION]);
}
