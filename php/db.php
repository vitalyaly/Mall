<?php
define('DB_DSN', 'mysql:host=localhost;dbname=mall;charset=utf8');
define('DB_USER', 'root');
define('DB_PASS', ''); // если есть пароль — впиши

try {
    $pdo = new PDO(DB_DSN, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);
} catch (Exception $e) {
    die(json_encode(['success' => false, 'message' => 'DB error']));
}
