<?php
declare(strict_types=1);

class ProductController {
    public function __construct(private PDO $pdo) {}

    public function index(): void {
        $category = $_GET['category'] ?? null;
        $search   = $_GET['q'] ?? null;

        $sql = 'SELECT * FROM products WHERE 1=1';
        $params = [];

        if ($category && $category !== 'All') {
            $sql .= ' AND category = :category';
            $params['category'] = $category;
        }
        if ($search) {
            $sql .= ' AND (name LIKE :q OR description LIKE :q OR craft LIKE :q)';
            $params['q'] = '%' . $search . '%';
        }
        $sql .= ' ORDER BY created_at DESC';

        $stmt = $this->pdo->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();

        foreach ($rows as &$row) {
            $row['price'] = (float)$row['price'];
            $row['original_price'] = $row['original_price'] ? (float)$row['original_price'] : null;
            $row['stock'] = (int)$row['stock'];
            $row['is_featured'] = (bool)$row['is_featured'];
            $row['sizes'] = json_decode($row['sizes'] ?? '[]', true);
        }
        jsonResponse($rows);
    }

    public function show(string $id): void {
        $stmt = $this->pdo->prepare('SELECT * FROM products WHERE id = :id');
        $stmt->execute(['id' => $id]);
        $product = $stmt->fetch();

        if (!$product) {
            jsonResponse(['error' => 'Product not found'], 404);
        }
        $product['price'] = (float)$product['price'];
        $product['sizes'] = json_decode($product['sizes'] ?? '[]', true);
        jsonResponse($product);
    }

    public function store(): void {
        requireAdminAuth($this->pdo);
        $data = getJsonBody();

        if (empty($data['name']) || !isset($data['price'])) {
            jsonResponse(['error' => 'Product name and price are required'], 422);
        }

        $id = $data['id'] ?? ('jp-' . random_int(200, 9999));
        $stmt = $this->pdo->prepare(
            'INSERT INTO products (id, name, category, price, original_price, stock, fabric, craft, sizes, image, description, is_featured)
             VALUES (:id, :name, :category, :price, :orig, :stock, :fabric, :craft, :sizes, :image, :desc, :feat)'
        );
        $stmt->execute([
            'id'       => $id,
            'name'     => trim($data['name']),
            'category' => $data['category'] ?? 'General',
            'price'    => (float)$data['price'],
            'orig'     => isset($data['original_price']) ? (float)$data['original_price'] : null,
            'stock'    => (int)($data['stock'] ?? 10),
            'fabric'   => $data['fabric'] ?? 'Cotton',
            'craft'    => $data['craft'] ?? 'Handcrafted',
            'sizes'    => json_encode($data['sizes'] ?? ['S', 'M', 'L', 'XL']),
            'image'    => $data['image'] ?? 'assets/images/jp-101-sanganeri-anarkali.jpg',
            'desc'     => $data['description'] ?? '',
            'feat'     => !empty($data['is_featured']) ? 1 : 0,
        ]);

        jsonResponse(['message' => 'Product created', 'id' => $id], 201);
    }

    public function update(string $id): void {
        requireAdminAuth($this->pdo);
        $data = getJsonBody();

        $stmt = $this->pdo->prepare(
            'UPDATE products SET
                name = COALESCE(:name, name),
                category = COALESCE(:category, category),
                price = COALESCE(:price, price),
                original_price = COALESCE(:orig, original_price),
                stock = COALESCE(:stock, stock),
                fabric = COALESCE(:fabric, fabric),
                craft = COALESCE(:craft, craft),
                sizes = COALESCE(:sizes, sizes),
                image = COALESCE(:image, image),
                description = COALESCE(:desc, description),
                is_featured = COALESCE(:feat, is_featured)
             WHERE id = :id'
        );
        $stmt->execute([
            'id'       => $id,
            'name'     => $data['name'] ?? null,
            'category' => $data['category'] ?? null,
            'price'    => isset($data['price']) ? (float)$data['price'] : null,
            'orig'     => isset($data['original_price']) ? (float)$data['original_price'] : null,
            'stock'    => isset($data['stock']) ? (int)$data['stock'] : null,
            'fabric'   => $data['fabric'] ?? null,
            'craft'    => $data['craft'] ?? null,
            'sizes'    => isset($data['sizes']) ? json_encode($data['sizes']) : null,
            'image'    => $data['image'] ?? null,
            'desc'     => $data['description'] ?? null,
            'feat'     => isset($data['is_featured']) ? ($data['is_featured'] ? 1 : 0) : null,
        ]);

        jsonResponse(['message' => 'Product updated']);
    }

    public function destroy(string $id): void {
        requireAdminAuth($this->pdo);
        $stmt = $this->pdo->prepare('DELETE FROM products WHERE id = :id');
        $stmt->execute(['id' => $id]);

        if ($stmt->rowCount() === 0) {
            jsonResponse(['error' => 'Product not found'], 404);
        }
        jsonResponse(['message' => 'Product deleted']);
    }

    public function uploadImage(): void {
        requireAdminAuth($this->pdo);
        if (empty($_FILES['image']['tmp_name'])) {
            jsonResponse(['error' => 'No image file provided'], 422);
        }

        $allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
        $mime = mime_content_type($_FILES['image']['tmp_name']);
        if (!isset($allowed[$mime])) {
            jsonResponse(['error' => 'Invalid file type. Allowed: JPG, PNG, WEBP'], 422);
        }

        $filename = 'jp-' . time() . '-' . bin2hex(random_bytes(3)) . '.' . $allowed[$mime];
        $targetDir = dirname(__DIR__, 2) . '/storefront/assets/images/';
        if (!is_dir($targetDir)) mkdir($targetDir, 0755, true);

        if (!move_uploaded_file($_FILES['image']['tmp_name'], $targetDir . $filename)) {
            jsonResponse(['error' => 'Failed to save uploaded file'], 500);
        }

        jsonResponse(['image' => 'assets/images/' . $filename], 201);
    }
}
