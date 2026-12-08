<?php
declare(strict_types=1);

function setCorsAndHeaders(): void {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Content-Type: application/json; charset=utf-8');

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function jsonResponse(mixed $data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function getJsonBody(): array {
    $raw = file_get_contents('php://input');
    if (!$raw) return [];
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function requireAdminAuth(PDO $pdo): array {
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (!preg_match('/Bearer\s+(\S+)/', $header, $matches)) {
        jsonResponse(['error' => 'Unauthorized: Missing token'], 401);
    }

    $stmt = $pdo->prepare('SELECT id, username FROM admins WHERE api_token = :token LIMIT 1');
    $stmt->execute(['token' => $matches[1]]);
    $admin = $stmt->fetch();

    if (!$admin) {
        jsonResponse(['error' => 'Unauthorized: Invalid or expired token'], 401);
    }
    return $admin;
}
