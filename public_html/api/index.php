<?php
declare(strict_types=1);

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/config/response.php';
require_once __DIR__ . '/controllers/AuthController.php';
require_once __DIR__ . '/controllers/ProductController.php';
require_once __DIR__ . '/controllers/OrderController.php';
require_once __DIR__ . '/controllers/PromotionController.php';

setCorsAndHeaders();

$pdo = Database::getConnection();
$method = $_SERVER['REQUEST_METHOD'];

// Extract route path relative to /api
$uriPath = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$basePos = strpos($uriPath, '/api');
$route = $basePos !== false ? substr($uriPath, $basePos + 4) : $uriPath;
$route = '/' . trim($route, '/');
$segments = array_values(array_filter(explode('/', $route)));

$resource = $segments[0] ?? '';
$id       = $segments[1] ?? null;

try {
    switch ($resource) {
        case '':
            jsonResponse(['status' => 'Nakhra Jaipur PHP API v1 running']);
            break;

        case 'auth':
            if ($id === 'login' && $method === 'POST') {
                (new AuthController($pdo))->login();
            }
            break;

        case 'products':
            $ctrl = new ProductController($pdo);
            if ($id === 'upload' && $method === 'POST') $ctrl->uploadImage();
            elseif ($method === 'GET' && !$id)          $ctrl->index();
            elseif ($method === 'GET' && $id)           $ctrl->show($id);
            elseif ($method === 'POST' && !$id)         $ctrl->store();
            elseif (($method === 'PUT' || $method === 'PATCH') && $id) $ctrl->update($id);
            elseif ($method === 'DELETE' && $id)        $ctrl->destroy($id);
            break;

        case 'orders':
            $ctrl = new OrderController($pdo);
            if ($method === 'GET' && !$id)              $ctrl->index();
            elseif ($method === 'POST' && !$id)         $ctrl->store();
            elseif (($method === 'PUT' || $method === 'PATCH') && $id) $ctrl->updateStatus($id);
            break;

        case 'promotions':
            $ctrl = new PromotionController($pdo);
            if ($id === 'validate' && $method === 'POST') $ctrl->validateCode();
            elseif ($method === 'GET' && !$id)            $ctrl->index();
            elseif ($method === 'POST' && !$id)           $ctrl->store();
            elseif ($method === 'DELETE' && $id)          $ctrl->destroy($id);
            break;
    }

    jsonResponse(['error' => 'Endpoint not found'], 404);
} catch (Throwable $e) {
    jsonResponse(['error' => 'Server error', 'details' => $e->getMessage()], 500);
}
