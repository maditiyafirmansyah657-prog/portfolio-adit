<?php
require_once __DIR__ . '/db.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
try {
  initializeDatabase();
  $pdo = getDatabase();
  $row = $pdo->query("SELECT content_json FROM portfolio_content WHERE id = 1")->fetch();
  $data = json_decode($row['content_json'], true);
  echo json_encode(['ok' => true, 'data' => $data], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
} catch (Throwable $error) {
  http_response_code(500);
  echo json_encode(['ok' => false, 'message' => 'Database portfolio tidak tersedia'], JSON_UNESCAPED_UNICODE);
}
