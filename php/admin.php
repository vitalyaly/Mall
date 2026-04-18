<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

require_once "db.php";

/* только admin */
if (!isset($_SESSION['user_id']) || $_SESSION['user_id'] != 0) {
    echo json_encode(['success' => false, 'message' => 'Access denied']);
    exit;
}

$action = $_GET['action'] ?? 'get';
$table  = $_GET['table'] ?? '';

$allowed = ['users', 'subscriptions'];
if (!in_array($table, $allowed)) {
    echo json_encode(['success' => false, 'message' => 'Invalid table']);
    exit;
}

/* GET */
if ($action === 'get') {
    $rows = $pdo->query("SELECT * FROM `$table` ORDER BY id DESC")->fetchAll();
    echo json_encode($rows);
    exit;
}

/* DELETE */
if ($action === 'delete') {
    $id = intval($_GET['id']);
    $st = $pdo->prepare("DELETE FROM `$table` WHERE id = ?");
    $st->execute([$id]);
    echo json_encode(['success'=>true]);
    exit;
}

/* CREATE */
if ($action === 'create') {
    $body = json_decode(file_get_contents('php://input'), true);

    if ($table === 'users') {
        $hash = password_hash($body['password'], PASSWORD_DEFAULT);
        $st = $pdo->prepare("INSERT INTO users (name,email,password) VALUES (?,?,?)");
        $st->execute([$body['name'], $body['email'], $hash]);
    } else {
        $st = $pdo->prepare("INSERT INTO subscriptions (user_id,store,category) VALUES (?,?,?)");
        $st->execute([$body['user_id'], $body['store'], $body['category']]);
    }

    echo json_encode(['success'=>true]);
    exit;
}

/* UPDATE */
if ($action === 'update') {
    $b = json_decode(file_get_contents('php://input'), true);

    if ($table === 'users') {
        $st = $pdo->prepare("UPDATE users SET name=?, email=? WHERE id=?");
        $st->execute([$b['name'], $b['email'], $b['id']]);
    } else {
        $st = $pdo->prepare("UPDATE subscriptions SET user_id=?, store=?, category=? WHERE id=?");
        $st->execute([$b['user_id'], $b['store'], $b['category'], $b['id']]);
    }

    echo json_encode(['success'=>true]);
    exit;
}

echo json_encode(['success'=>false,'message'=>'Unknown action']);
