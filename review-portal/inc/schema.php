<?php
declare(strict_types=1);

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
}
