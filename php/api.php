<?php
session_start();
header('Content-Type: application/json; charset=utf-8');

define('DB_DSN', 'mysql:host=localhost;dbname=mall;charset=utf8');
define('DB_USER', 'root');
define('DB_PASS', ''); // поставь свой пароль, если он есть

try {
    $pdo = new PDO(DB_DSN, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => 'DB connection error']);
    exit;
}

$action = $_GET['action'] ?? '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
} else {
    $data = $_GET;
}

/* -----------------
   Special ADMIN login (email = "admin")
   Password default: admin123 (change below if needed)
   ----------------- */
if ($action === 'login' && (($data['email'] ?? '') === 'admin')) {
    $pass = $data['password'] ?? '';
    $ADMIN_PASS = 'admin123'; // change if you want

    if ($pass !== $ADMIN_PASS) {
        echo json_encode(['success' => false, 'message' => 'Wrong admin password']);
        exit;
    }

    // mark admin session as user_id = 0
    $_SESSION['user_id'] = 0;

    echo json_encode([
        'success' => true,
        'user' => ['id' => 0, 'name' => 'Administrator', 'email' => 'admin'],
        'subscriptions' => []
    ]);
    exit;
}

/* -----------------
   REGISTER
   ----------------- */
if ($action === 'register') {
    $name = trim($data['name'] ?? '');
    $email = trim($data['email'] ?? '');
    $pass = $data['password'] ?? '';

    if (!$name || !$email || !$pass) {
        echo json_encode(['success' => false, 'message' => 'Fill all fields']);
        exit;
    }

    $st = $pdo->prepare("SELECT id FROM users WHERE email = ?");
    $st->execute([$email]);
    if ($st->fetch()) {
        echo json_encode(['success' => false, 'message' => 'Email exists']);
        exit;
    }

    $hash = password_hash($pass, PASSWORD_DEFAULT);
    $st = $pdo->prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)");
    $st->execute([$name, $email, $hash]);

    $_SESSION['user_id'] = $pdo->lastInsertId();

    echo json_encode(['success' => true]);
    exit;
}

/* -----------------
   LOGIN normal
   ----------------- */
if ($action === 'login') {
    $email = trim($data['email'] ?? '');
    $pass = $data['password'] ?? '';

    $st = $pdo->prepare("SELECT * FROM users WHERE email = ? LIMIT 1");
    $st->execute([$email]);
    $user = $st->fetch();

    if (!$user || !password_verify($pass, $user['password'])) {
        echo json_encode(['success' => false, 'message' => 'Wrong email or password']);
        exit;
    }

    $_SESSION['user_id'] = $user['id'];

    echo json_encode(['success' => true]);
    exit;
}

/* -----------------
   PROFILE
   ----------------- */
if ($action === 'profile') {
    if (!isset($_SESSION['user_id'])) {
        echo json_encode(['success' => false]);
        exit;
    }

    $uid = intval($_SESSION['user_id']);

    if ($uid === 0) {
        // admin
        echo json_encode([
            'success' => true,
            'user' => ['id' => 0, 'name' => 'Administrator', 'email' => 'admin'],
            'subscriptions' => []
        ]);
        exit;
    }

    $stmt = $pdo->prepare("SELECT id, name, email FROM users WHERE id = ? LIMIT 1");
    $stmt->execute([$uid]);
    $user = $stmt->fetch();

    $st2 = $pdo->prepare("SELECT store, category FROM subscriptions WHERE user_id = ?");
    $st2->execute([$uid]);
    $subs = $st2->fetchAll();

    echo json_encode(['success' => true, 'user' => $user, 'subscriptions' => $subs]);
    exit;
}

/* -----------------
   LOGOUT
   ----------------- */
if ($action === 'logout') {
    session_destroy();
    echo json_encode(['success' => true]);
    exit;
}

echo json_encode(['success' => false, 'message' => 'Unknown action']);
