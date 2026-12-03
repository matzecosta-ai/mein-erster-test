<?php
declare(strict_types=1);

/** Projekt zum geheimen Link laden (oder null). */
function project_by_token(string $token): ?array
{
    if (!preg_match('/^[a-f0-9]{32}$/', $token)) {
        return null;
    }
    $p = q('SELECT * FROM projects WHERE token = ? AND archived = 0', [$token])->fetch();
    return $p ?: null;
}

function project_unlocked(array $p): bool
{
    return is_admin() || !$p['password_hash'] || !empty($_SESSION['unlocked'][$p['id']]);
}

function project_versions(int $projectId): array
{
    return q('SELECT v.*,
            (SELECT COUNT(*) FROM comments c WHERE c.version_id = v.id AND c.parent_id IS NULL) AS comment_count
        FROM versions v WHERE v.project_id = ? ORDER BY v.id ASC', [$projectId])->fetchAll();
}

function version_public(array $v, array $project): array
{
    $download = null;
    if ($project['allow_download']) {
        if ($v['download_url']) {
            $download = ['url' => $v['download_url'], 'name' => '', 'external' => true];
        } elseif ($v['download_file']) {
            $download = ['url' => media_url($v['download_file']), 'name' => $v['download_name'] ?: $v['original_name'], 'external' => false];
        }
    }
    return [
        'id' => (int)$v['id'],
        'label' => $v['label'],
        'note' => $v['note'],
        'fps' => $v['fps'],
        'startFrame' => (int)$v['start_frame'],
        'video' => media_url($v['video_file']),
        'download' => $download,
        'created' => substr($v['created_at'], 0, 10),
        'commentCount' => (int)($v['comment_count'] ?? 0),
    ];
}

function comment_public(array $c): array
{
    return [
        'id' => (int)$c['id'],
        'parent' => $c['parent_id'] !== null ? (int)$c['parent_id'] : null,
        'author' => $c['author'],
        'body' => $c['body'],
        'frame' => (int)$c['frame'],
        'drawing' => $c['drawing'] ? json_decode($c['drawing'], true) : null,
        'resolved' => (bool)$c['resolved'],
        'admin' => (bool)$c['is_admin'],
        'created' => str_replace(' ', 'T', $c['created_at']) . 'Z',
        'mine' => in_array((int)$c['id'], $_SESSION['mine'] ?? [], true),
    ];
}
