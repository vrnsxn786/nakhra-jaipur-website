<?php
declare(strict_types=1);

class PromotionController {
    public function __construct(private PDO $pdo) {}

    public function index(): void {
        $stmt = $this->pdo->query('SELECT * FROM promotions ORDER BY created_at DESC');
        jsonResponse($stmt->fetchAll());
    }

    public function validateCode(): void {
        $data = getJsonBody();
        $code = strtoupper(trim($data['code'] ?? ''));
        $subtotal = (float)($data['subtotal'] ?? 0);

        $stmt = $this->pdo->prepare('SELECT * FROM promotions WHERE code = :c AND is_active = 1 LIMIT 1');
        $stmt->execute(['c' => $code]);
        $promo = $stmt->fetch();

        if (!$promo) {
            jsonResponse(['valid' => false, 'error' => 'Invalid or expired coupon code'], 404);
        }
        if ($subtotal < (float)$promo['min_order_amount']) {
            jsonResponse(['valid' => false, 'error' => "Minimum order of ₹{$promo['min_order_amount']} required"], 422);
        }

        $discount = $promo['discount_type'] === 'percentage'
            ? round($subtotal * ((float)$promo['discount_value'] / 100), 2)
            : (float)$promo['discount_value'];

        jsonResponse([
            'valid'          => true,
            'code'           => $promo['code'],
            'discount'       => $discount,
            'discount_type'  => $promo['discount_type'],
            'discount_value' => (float)$promo['discount_value'],
        ]);
    }

    public function store(): void {
        requireAdminAuth($this->pdo);
        $data = getJsonBody();
        $code = strtoupper(trim($data['code'] ?? ''));

        if ($code === '' || !isset($data['discount_value'])) {
            jsonResponse(['error' => 'Code and discount_value are required'], 422);
        }

        $stmt = $this->pdo->prepare(
            'INSERT INTO promotions (code, discount_type, discount_value, min_order_amount, is_active)
             VALUES (:c, :t, :v, :m, :a)'
        );
        $stmt->execute([
            'c' => $code,
            't' => $data['discount_type'] ?? 'percentage',
            'v' => (float)$data['discount_value'],
            'm' => (float)($data['min_order_amount'] ?? 0),
            'a' => isset($data['is_active']) ? ($data['is_active'] ? 1 : 0) : 1,
        ]);

        jsonResponse(['message' => 'Promotion created', 'id' => $this->pdo->lastInsertId()], 201);
    }

    public function destroy(string $id): void {
        requireAdminAuth($this->pdo);
        $stmt = $this->pdo->prepare('DELETE FROM promotions WHERE id = :id');
        $stmt->execute(['id' => $id]);
        jsonResponse(['message' => 'Promotion deleted']);
    }
}
