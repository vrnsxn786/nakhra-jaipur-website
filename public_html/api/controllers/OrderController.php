<?php
declare(strict_types=1);

class OrderController {
    public function __construct(private PDO $pdo) {}

    public function index(): void {
        requireAdminAuth($this->pdo);
        $orders = $this->pdo->query('SELECT * FROM orders ORDER BY created_at DESC')->fetchAll();

        $itemStmt = $this->pdo->prepare('SELECT * FROM order_items WHERE order_id = :oid');
        foreach ($orders as &$order) {
            $itemStmt->execute(['oid' => $order['id']]);
            $order['items'] = $itemStmt->fetchAll();
            $order['total'] = (float)$order['total'];
            $order['subtotal'] = (float)$order['subtotal'];
            $order['discount'] = (float)$order['discount'];
        }
        jsonResponse($orders);
    }

    public function store(): void {
        $data = getJsonBody();
        $items = $data['items'] ?? [];

        if (empty($data['customer_name']) || empty($data['customer_phone']) || empty($items)) {
            jsonResponse(['error' => 'Customer details and cart items are required'], 422);
        }

        try {
            $this->pdo->beginTransaction();

            $orderId = 'NJ-' . date('Ymd') . '-' . random_int(1000, 9999);
            $subtotal = 0.0;
            $verifiedItems = [];

            $prodStmt = $this->pdo->prepare('SELECT id, name, price, stock FROM products WHERE id = :id FOR UPDATE');
            $stockStmt = $this->pdo->prepare('UPDATE products SET stock = stock - :qty WHERE id = :id');

            foreach ($items as $item) {
                $qty = max(1, (int)($item['quantity'] ?? 1));
                $prodStmt->execute(['id' => $item['product_id']]);
                $prod = $prodStmt->fetch();

                if (!$prod) {
                    throw new RuntimeException("Product {$item['product_id']} not found");
                }
                if ($prod['stock'] < $qty) {
                    throw new RuntimeException("Insufficient stock for {$prod['name']}");
                }

                $lineTotal = (float)$prod['price'] * $qty;
                $subtotal += $lineTotal;

                $verifiedItems[] = [
                    'product_id'   => $prod['id'],
                    'product_name' => $prod['name'],
                    'size'         => $item['size'] ?? 'Free Size',
                    'quantity'     => $qty,
                    'unit_price'   => (float)$prod['price'],
                ];

                $stockStmt->execute(['qty' => $qty, 'id' => $prod['id']]);
            }

            // Apply Promo Code if valid
            $discount = 0.0;
            $promoCode = strtoupper(trim($data['promo_code'] ?? ''));
            if ($promoCode !== '') {
                $pStmt = $this->pdo->prepare('SELECT * FROM promotions WHERE code = :c AND is_active = 1 LIMIT 1');
                $pStmt->execute(['c' => $promoCode]);
                $promo = $pStmt->fetch();
                if ($promo && $subtotal >= (float)$promo['min_order_amount']) {
                    $discount = $promo['discount_type'] === 'percentage'
                        ? round($subtotal * ((float)$promo['discount_value'] / 100), 2)
                        : (float)$promo['discount_value'];
                }
            }

            $total = max(0, $subtotal - $discount);

            $orderStmt = $this->pdo->prepare(
                'INSERT INTO orders (id, customer_name, customer_email, customer_phone, shipping_address, city, pincode, payment_method, subtotal, discount, total, promo_code)
                 VALUES (:id, :name, :email, :phone, :addr, :city, :pin, :pay, :sub, :disc, :tot, :promo)'
            );
            $orderStmt->execute([
                'id'    => $orderId,
                'name'  => trim($data['customer_name']),
                'email' => trim($data['customer_email'] ?? ''),
                'phone' => trim($data['customer_phone']),
                'addr'  => trim($data['shipping_address'] ?? ''),
                'city'  => trim($data['city'] ?? ''),
                'pin'   => trim($data['pincode'] ?? ''),
                'pay'   => $data['payment_method'] ?? 'COD',
                'sub'   => $subtotal,
                'disc'  => $discount,
                'tot'   => $total,
                'promo' => $promoCode ?: null,
            ]);

            $oiStmt = $this->pdo->prepare(
                'INSERT INTO order_items (order_id, product_id, product_name, size, quantity, unit_price)
                 VALUES (:oid, :pid, :pname, :size, :qty, :price)'
            );
            foreach ($verifiedItems as $vi) {
                $oiStmt->execute([
                    'oid'   => $orderId,
                    'pid'   => $vi['product_id'],
                    'pname' => $vi['product_name'],
                    'size'  => $vi['size'],
                    'qty'   => $vi['quantity'],
                    'price' => $vi['unit_price'],
                ]);
            }

            $this->pdo->commit();
            jsonResponse(['message' => 'Order placed successfully', 'order_id' => $orderId, 'total' => $total], 201);

        } catch (Throwable $e) {
            if ($this->pdo->inTransaction()) $this->pdo->rollBack();
            jsonResponse(['error' => $e->getMessage()], 400);
        }
    }

    public function updateStatus(string $id): void {
        requireAdminAuth($this->pdo);
        $data = getJsonBody();
        $allowed = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
        $status = $data['status'] ?? '';

        if (!in_array($status, $allowed, true)) {
            jsonResponse(['error' => 'Invalid order status'], 422);
        }

        $stmt = $this->pdo->prepare('UPDATE orders SET status = :s WHERE id = :id');
        $stmt->execute(['s' => $status, 'id' => $id]);
        jsonResponse(['message' => 'Order status updated']);
    }
}
