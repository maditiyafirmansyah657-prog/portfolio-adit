<?php
$httpHost = strtolower($_SERVER['HTTP_HOST'] ?? '');
$isInfinityFree = strpos($httpHost, '42web.io') !== false ||
  strpos($httpHost, 'infinityfreeapp.com') !== false ||
  strpos($httpHost, 'infinityfree.io') !== false;
$dbConfig = $isInfinityFree ? [
  'host' => 'sql103.infinityfree.com',
  'port' => '3306',
  'name' => 'if0_43622564_portfolio_adit',
  'user' => 'if0_43622564',
  'pass' => '__MYSQL_PASSWORD__'
] : [
  'host' => '127.0.0.1',
  'port' => '3308',
  'name' => 'portfolio_adit',
  'user' => 'root',
  'pass' => ''
];

function getDatabase() {
  global $dbConfig;
  static $pdo = null;
  if ($pdo) return $pdo;
  $dsn = "mysql:host={$dbConfig['host']};port={$dbConfig['port']};dbname={$dbConfig['name']};charset=utf8mb4";
  $pdo = new PDO($dsn, $dbConfig['user'], $dbConfig['pass'], [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
  ]);
  return $pdo;
}

function initializeDatabase() {
  global $dbConfig;
  if ($dbConfig['host'] === '127.0.0.1') {
    $dsn = "mysql:host={$dbConfig['host']};port={$dbConfig['port']};charset=utf8mb4";
    $server = new PDO($dsn, $dbConfig['user'], $dbConfig['pass'], [
      PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
    ]);
    $server->exec("CREATE DATABASE IF NOT EXISTS `{$dbConfig['name']}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
  }

  $pdo = getDatabase();
  $pdo->exec("CREATE TABLE IF NOT EXISTS portfolio_content (
    id TINYINT UNSIGNED PRIMARY KEY,
    content_json LONGTEXT NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB");
  $pdo->exec("CREATE TABLE IF NOT EXISTS portfolio_admin (
    id TINYINT UNSIGNED PRIMARY KEY,
    username VARCHAR(80) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB");
  $pdo->exec("CREATE TABLE IF NOT EXISTS portfolio_media (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    label VARCHAR(160) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    media_key VARCHAR(255) NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY media_key_unique (media_key)
  ) ENGINE=InnoDB");

  $admin = $pdo->prepare("SELECT id FROM portfolio_admin WHERE id = 1");
  $admin->execute();
  if (!$admin->fetch()) {
    $insert = $pdo->prepare("INSERT INTO portfolio_admin (id, username, password_hash) VALUES (1, 'admin', ?)");
    $insert->execute([password_hash('admin123', PASSWORD_DEFAULT)]);
  }

  $row = $pdo->prepare("SELECT content_json FROM portfolio_content WHERE id = 1");
  $row->execute();
  if (!$row->fetch()) {
    $json = file_get_contents(__DIR__ . '/data.json');
    $insert = $pdo->prepare("INSERT INTO portfolio_content (id, content_json) VALUES (1, ?)");
    $insert->execute([$json]);
  }
}
