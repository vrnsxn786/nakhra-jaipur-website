<?php
declare(strict_types=1);

class AuthController {
    public function __construct(private PDO $pdo) {}

    public function login(): void {
        $data = getJsonBody();
        $username = trim($data['username'] ?? '');
        $password = $data['password'] ?? '';

        $stmt = $this->pdo->prepare('SELECT id, username, password_hash FROM admins WHERE username = :u LIMIT 1');
        $stmt->execute(['u' => $username]);
        $admin = $stmt->fetch();

        if (!$admin || !password_verify($password, $admin['password_hash'])) {
            jsonResponse(['error' => 'Invalid credentials'], 401);
        }

        $token = bin2hex(random_bytes(32));
        $upd = $this->pdo->prepare('UPDATE admins SET api_token = :t WHERE id = :id');
        $upd->execute(['t' => $token, 'id' => $admin['id']]);

        jsonResponse([
            'token' => $token,
            'user'  => ['id' => $admin['id'], 'username' => $admin['username']]
        ]);
    }
}
