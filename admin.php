<?php
session_start();
header('X-Content-Type-Options: nosniff');
require_once __DIR__ . '/db.php';
initializeDatabase();
$pdo = getDatabase();

function jsonResponse($payload, $status = 200) {
  http_response_code($status);
  header('Content-Type: application/json');
  echo json_encode($payload);
  exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_GET['action'] ?? '') === 'login') {
  $password = $_POST['password'] ?? '';
  $admin = $pdo->query("SELECT password_hash FROM portfolio_admin WHERE id = 1")->fetch();
  if ($admin && password_verify($password, $admin['password_hash'])) {
    $_SESSION['portfolio_admin'] = true;
    jsonResponse(['ok' => true]);
  }
  jsonResponse(['ok' => false, 'message' => 'Password salah'], 401);
}

if (($_GET['action'] ?? '') === 'logout') {
  $_SESSION = [];
  session_destroy();
  header('Location: admin.php');
  exit;
}

if (($_GET['action'] ?? '') === 'data') {
  if (!isset($_SESSION['portfolio_admin'])) jsonResponse(['ok' => false, 'message' => 'Unauthorized'], 401);
  $row = $pdo->query("SELECT content_json FROM portfolio_content WHERE id = 1")->fetch();
  jsonResponse(['ok' => true, 'data' => json_decode($row['content_json'], true)]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_GET['action'] ?? '') === 'migrate') {
  if (!isset($_SESSION['portfolio_admin'])) jsonResponse(['ok' => false, 'message' => 'Unauthorized'], 401);
  $json = file_get_contents(__DIR__ . '/data.json');
  $save = $pdo->prepare("UPDATE portfolio_content SET content_json = ? WHERE id = 1");
  $save->execute([$json]);
  jsonResponse(['ok' => true, 'message' => 'Data berhasil dipindahkan ke database']);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_GET['action'] ?? '') === 'save') {
  if (!isset($_SESSION['portfolio_admin'])) jsonResponse(['ok' => false, 'message' => 'Unauthorized'], 401);
  $input = json_decode(file_get_contents('php://input'), true);
  if (!is_array($input)) jsonResponse(['ok' => false, 'message' => 'Format data tidak valid'], 400);
  $json = json_encode($input, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  $save = $pdo->prepare("UPDATE portfolio_content SET content_json = ? WHERE id = 1");
  $save->execute([$json]);
  jsonResponse(['ok' => true]);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && ($_GET['action'] ?? '') === 'upload') {
  if (!isset($_SESSION['portfolio_admin'])) jsonResponse(['ok' => false, 'message' => 'Unauthorized'], 401);
  if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) jsonResponse(['ok' => false, 'message' => 'Upload gagal'], 400);
  $allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'];
  $type = mime_content_type($_FILES['image']['tmp_name']);
  if (!isset($allowed[$type])) jsonResponse(['ok' => false, 'message' => 'Format gambar tidak didukung'], 400);
  $ext = $allowed[$type];
  $name = 'upload-' . date('YmdHis') . '-' . bin2hex(random_bytes(4)) . '.' . $ext;
  $dir = __DIR__ . '/assets/images';
  if (!move_uploaded_file($_FILES['image']['tmp_name'], $dir . '/' . $name)) jsonResponse(['ok' => false, 'message' => 'Gagal menyimpan gambar'], 500);
  jsonResponse(['ok' => true, 'path' => 'assets/images/' . $name]);
}

$loggedIn = isset($_SESSION['portfolio_admin']);
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admin Portfolio</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">
  <link rel="stylesheet" href="admin.css?v=20261230b">
</head>
<body>
  <div id="loginView" class="login-view" <?= $loggedIn ? 'hidden' : '' ?>>
    <form id="loginForm" class="login-card">
      <a href="index.html" class="login-back"><i class="fa-solid fa-arrow-left"></i> Kembali ke website</a>
      <div class="login-brand"><i class="fa-solid fa-shield-halved"></i><span>Workspace</span></div>
      <h1>Kelola Portfolio</h1>
      <p>Masuk untuk memperbarui konten, foto, dan informasi portfolio.</p>
      <label for="password">Password Admin</label>
      <input type="password" id="password" name="password" placeholder="Masukkan password" required>
      <p id="loginError" class="error"></p>
      <button type="submit">Masuk</button>
    </form>
  </div>
  <main id="adminView" class="admin-shell" <?= $loggedIn ? '' : 'hidden' ?>>
    <aside class="sidebar">
      <div><strong>Adit</strong><span>Portfolio Admin</span></div>
      <nav id="adminNav">
        <button class="active" data-tab="profile"><i class="fa-solid fa-user"></i> Profil</button>
        <button data-tab="about"><i class="fa-solid fa-address-card"></i> Tentang</button>
        <button data-tab="skills"><i class="fa-solid fa-chart-bar"></i> Keahlian</button>
        <button data-tab="projects"><i class="fa-solid fa-briefcase"></i> Portofolio</button>
        <button data-tab="media"><i class="fa-solid fa-images"></i> Semua Foto</button>
        <button data-tab="education"><i class="fa-solid fa-graduation-cap"></i> Pendidikan</button>
        <button data-tab="contact"><i class="fa-solid fa-envelope"></i> Kontak</button>
        <button data-tab="ui"><i class="fa-solid fa-palette"></i> Tampilan</button>
      </nav>
      <a class="view-site" href="index.html" target="_blank"><i class="fa-solid fa-eye"></i> Lihat Website</a>
      <a class="logout" href="admin.php?action=logout"><i class="fa-solid fa-right-from-bracket"></i> Keluar</a>
    </aside>
    <section class="workspace">
      <header><div><p>Panel admin</p><h1 id="tabTitle">Profil</h1></div><button id="saveButton" class="save-button"><i class="fa-solid fa-floppy-disk"></i> Simpan Perubahan</button></header>
      <div id="status" class="status"></div>
      <form id="editor" class="editor"></form>
    </section>
  </main>
  <script src="admin.js?v=20261230b"></script>
</body>
</html>
