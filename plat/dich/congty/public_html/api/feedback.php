<?php
// Nhận góp ý của BITEX EduHub, ghi vào MySQL (csdl/eduhub_mysql.sql). PHP 7.4 trở lên, cần pdo_mysql.
// Cùng hợp đồng với supabase/functions/feedback (docs/gop-y/SPEC-QUAN-TRI-MAY-CHU.md mục 4.1). Không lưu IP, không lưu User-Agent gốc.
// POST: nhận phiếu. GET: kiểm tra kết nối CSDL, không trả dữ liệu.
ini_set('display_errors', '0');

const MAX_BYTES = 24576;
const HAN_MUC = ['gap_dev' => 30, 'day_dev' => 20, 'gap_ip' => 1, 'day_ip' => 600, 'phut' => 60, 'ngay' => 1000, 'ngay_muc' => 3000];
const VIEWS = ['notemath', 'soan-de', 'mo-phong', 'phan-tu', 'thi-nghiem', 'stem', 'toan', 'video', 'may-tinh', 'khac'];
const TYPES = ['loi', 'de-xuat', 'noi-dung', 'khen'];
const LOP = ['hs' => ['6', '7', '8', '9', '10', '11', '12', 'khac'], 'gv' => ['thcs', 'thpt']];

function tra($ma, $noi_dung, $them = []) {
  http_response_code($ma);
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  foreach ($them as $k => $v) header($k . ': ' . $v);
  echo json_encode($noi_dung, JSON_UNESCAPED_UNICODE);
  exit;
}

function cau_hinh() {
  foreach ([dirname(__DIR__, 2) . '/eduhub-cau-hinh.php', __DIR__ . '/eduhub-cau-hinh.php'] as $f) {
    if (@is_file($f)) { $c = require $f; if (is_array($c) && !empty($c['csdl'])) return $c; }
  }
  return null;
}

function ket_noi($c) {
  $may = explode(':', $c['may_chu'] ?? 'localhost', 2);
  $dsn = 'mysql:host=' . $may[0] . (isset($may[1]) ? ';port=' . (int)$may[1] : '') . ';dbname=' . $c['csdl'] . ';charset=utf8mb4';
  return new PDO($dsn, $c['nguoi'], $c['mat_khau'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES => false,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, PDO::ATTR_TIMEOUT => 5]);
}

function la_uuid($s) { return is_string($s) && preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iD', $s) === 1; }

function sach($s) {
  if (class_exists('Normalizer')) { $n = Normalizer::normalize($s, Normalizer::FORM_C); if (is_string($n)) $s = $n; }
  $s = str_replace(["\r\n", "\r"], "\n", $s);
  $s = preg_replace('/[\x00-\x09\x0B-\x1F\x7F]/', '', $s);
  return preg_replace('/^[\s\p{Z}\x{FEFF}]+|[\s\p{Z}\x{FEFF}]+$/uD', '', $s);
}

function kiem($b) {   // [giá trị, danh sách trường sai]
  $sai = [];
  if (!is_array($b)) return [null, ['body']];
  if (!la_uuid($b['batch_id'] ?? null)) $sai[] = 'batch_id';
  if (!la_uuid($b['device'] ?? null)) $sai[] = 'device';
  $role = $b['role'] ?? null; $role_ok = is_string($role) && array_key_exists($role, LOP);
  if (!$role_ok) $sai[] = 'role';
  $g = $b['grade'] ?? null; $grade = is_string($g) || is_int($g) ? (string)$g : '';
  if (!in_array($grade, $role_ok ? LOP[$role] : [], true)) $sai[] = 'grade';
  if (!in_array($b['lang'] ?? null, ['vi', 'en'], true)) $sai[] = 'lang';
  $ver = $b['app_version'] ?? '';
  if (!is_string($ver) || !preg_match('/^[0-9A-Za-z._-]{0,40}$/D', $ver)) $sai[] = 'app_version';
  $items = $b['items'] ?? null;
  if (!is_array($items) || array_values($items) !== $items) $items = [];
  if (count($items) < 1 || count($items) > 10) $sai[] = 'items';
  $ids = [strtolower(is_string($b['batch_id'] ?? null) ? $b['batch_id'] : '') => 1]; $views = []; $ra = [];
  foreach ($items as $i => $it) {
    $k = "items[$i]";
    if (!is_array($it)) { $sai[] = $k; continue; }
    $id = $it['id'] ?? null;
    if (!la_uuid($id) || isset($ids[strtolower($id)])) $sai[] = "$k.id"; else $ids[strtolower($id)] = 1;
    $v = $it['view'] ?? null;
    if (!in_array($v, VIEWS, true) || isset($views[$v])) $sai[] = "$k.view"; else $views[$v] = 1;
    $s = $it['stars'] ?? null;
    if (!is_int($s) || $s < 1 || $s > 5) $sai[] = "$k.stars";
    $t = $it['type'] ?? null;
    if (!in_array($t, TYPES, true)) $sai[] = "$k.type";
    $bd = $it['body'] ?? ''; $nd = is_string($bd) ? sach($bd) : null;
    if (!is_string($nd) || preg_match_all('/./us', $nd) > 1000) $sai[] = "$k.body";
    $ra[] = ['id' => $id, 'view' => $v, 'stars' => $s, 'type' => $t, 'body' => $nd];
  }
  if ($sai) return [null, $sai];
  return [['batch_id' => strtolower($b['batch_id']), 'device' => strtolower($b['device']), 'role' => $role, 'grade' => $grade, 'lang' => $b['lang'], 'app_version' => $ver, 'items' => $ra], []];
}

function nhom_trinh_duyet($ua) {
  $noi = preg_match('/Mobi|Android|iPhone|iPad|iPod/i', $ua) ? 'mobile' : 'desktop';
  foreach (['edge' => '/Edg\//', 'opera' => '/OPR\/|Opera/', 'firefox' => '/Firefox\//', 'chrome' => '/CriOS|Chrome\//', 'safari' => '/Safari\//'] as $t => $m)
    if (preg_match($m, $ua)) return "$t-$noi";
  return 'khac';
}

function chuan_ip($ip) {   // IPv6 gom theo /64
  $b = @inet_pton(trim($ip));
  if ($b === false) return null;
  if (strlen($b) === 16 && substr($b, 0, 12) === str_repeat("\0", 10) . "\xff\xff") $b = substr($b, 12);
  return bin2hex(strlen($b) === 16 ? substr($b, 0, 8) : $b);
}

function dem($db, $khoa, $ngay) {   // khóa dòng bộ đếm rồi đọc
  $db->prepare('INSERT INTO gop_y_han_muc (khoa, ngay) VALUES (?, ?) ON DUPLICATE KEY UPDATE so = so')->execute([$khoa, $ngay]);
  $q = $db->prepare('SELECT luc, so, muc FROM gop_y_han_muc WHERE khoa = ? AND ngay = ? FOR UPDATE'); $q->execute([$khoa, $ngay]);
  return array_map('intval', $q->fetch());
}

function ghi($db, $v, $k_may, $k_ip, $ua) {   // chạy trong một giao dịch
  $h = HAN_MUC; $luc = time();
  $gio = new DateTime('@' . $luc); $gio->setTimezone(new DateTimeZone('Asia/Ho_Chi_Minh'));
  $ngay = $gio->format('Y-m-d'); $het_ngay = 86400 - ($luc + 25200) % 86400; $phut = intdiv($luc, 60);
  $chan = function ($pham_vi, $giay) { return ['status' => 'rate', 'scope' => $pham_vi, 'retry_after' => max(1, $giay)]; };

  // Khóa bộ đếm chung trước: các phiếu lần lượt đi qua, không khóa chéo nhau và không vượt hạn mức khi gửi cùng lúc.
  $chung = dem($db, 'g:all', $ngay);
  $q = $db->prepare('SELECT COUNT(*) FROM gop_y WHERE batch_id = ?'); $q->execute([$v['batch_id']]);
  if ($n = (int)$q->fetchColumn()) return ['status' => 'dup', 'count' => $n];   // gửi bù phiếu đã có: không tính lượt

  $may = dem($db, $k_may, $ngay);
  if ($may['so'] >= $h['day_dev']) return $chan('day', $het_ngay);
  if ($luc - $may['luc'] < $h['gap_dev']) return $chan('device', $h['gap_dev'] - ($luc - $may['luc']));
  if ($k_ip) {
    $ip = dem($db, $k_ip, $ngay);
    if ($ip['so'] >= $h['day_ip']) return $chan('ip', $het_ngay);
    if ($luc - $ip['luc'] < $h['gap_ip']) return $chan('ip', $h['gap_ip']);
  }
  $p = dem($db, 'g:min', $ngay); $trong_phut = $p['luc'] === $phut ? $p['so'] : 0;
  if ($trong_phut >= $h['phut']) return $chan('global', 60 - $luc % 60);
  if ($chung['so'] >= $h['ngay'] || $chung['muc'] + count($v['items']) > $h['ngay_muc']) return $chan('global', $het_ngay);

  $q = $db->prepare('INSERT IGNORE INTO gop_y (id, batch_id, created_at, role, grade, view, stars, type, body, lang, app_version, ua_group) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)');
  $n = 0;
  foreach ($v['items'] as $it) {
    $q->execute([strtolower($it['id']), $v['batch_id'], $gio->format('Y-m-d H:i:s'), $v['role'], $v['grade'], $it['view'], $it['stars'], $it['type'], $it['body'], $v['lang'], $v['app_version'], $ua]);
    $n += $q->rowCount();
  }
  if (!$n) return ['status' => 'dup', 'count' => 0];
  $q = $db->prepare('UPDATE gop_y_han_muc SET so = ?, muc = ?, luc = ? WHERE khoa = ? AND ngay = ?');
  $q->execute([$may['so'] + 1, 0, $luc, $k_may, $ngay]);
  if ($k_ip) $q->execute([$ip['so'] + 1, 0, $luc, $k_ip, $ngay]);
  $q->execute([$trong_phut + 1, 0, $phut, 'g:min', $ngay]);
  $q->execute([$chung['so'] + 1, $chung['muc'] + $n, $luc, 'g:all', $ngay]);

  if ($chung['so'] === 0) {   // phiếu đầu tiên trong ngày: dọn bộ đếm cũ và nhận xét quá 24 tháng (không cần cron)
    $db->prepare('DELETE FROM gop_y_han_muc WHERE ngay < DATE_SUB(?, INTERVAL 2 DAY)')->execute([$ngay]);
    $db->prepare("UPDATE gop_y SET body = '', admin_note = '' WHERE created_at < DATE_SUB(?, INTERVAL 24 MONTH) AND (body <> '' OR admin_note <> '')")->execute([$ngay]);
  }
  return ['status' => 'ok', 'count' => $n];
}

try {
  $cach = $_SERVER['REQUEST_METHOD'] ?? '';
  if ($cach === 'GET') {
    $c = cau_hinh(); if (!$c) tra(503, ['ok' => false, 'loi' => 'cau_hinh']);
    try { $db = ket_noi($c); } catch (Throwable $e) { tra(503, ['ok' => false, 'loi' => 'ket_noi']); }
    try { $db->query('SELECT id FROM gop_y LIMIT 1'); $db->query('SELECT khoa FROM gop_y_han_muc LIMIT 1'); } catch (Throwable $e) { tra(503, ['ok' => false, 'loi' => 'bang']); }
    tra(200, ['ok' => true]);
  }
  if ($cach !== 'POST') tra(405, ['error' => 'method'], ['Allow' => 'GET, POST']);
  if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) tra(415, ['error' => 'content_type']);
  $tho = file_get_contents('php://input', false, null, 0, MAX_BYTES + 1);
  if (strlen($tho) > MAX_BYTES) tra(413, ['error' => 'too_large']);
  $b = json_decode($tho, true, 16);
  if (json_last_error() !== JSON_ERROR_NONE) tra(400, ['error' => 'bad_request']);
  // Chỉ nhận từ chính trang này. Không có Origin = không phải trình duyệt, để hạn mức xử lí.
  $o = $_SERVER['HTTP_ORIGIN'] ?? '';
  if ($o !== '' && strcasecmp($o, 'https://' . ($_SERVER['HTTP_HOST'] ?? '')) !== 0) tra(403, ['error' => 'forbidden']);
  if (is_array($b) && !empty($b['website']))   // bẫy máy gửi rác: trả như thành công, không ghi
    tra(201, ['ok' => true, 'batch_id' => is_string($b['batch_id'] ?? null) ? $b['batch_id'] : '', 'count' => is_array($b['items'] ?? null) ? count($b['items']) : 0]);
  list($v, $sai) = kiem($b);
  if (!$v) tra(400, ['error' => 'invalid', 'fields' => $sai]);

  $c = cau_hinh(); if (!$c) throw new RuntimeException('chưa có eduhub-cau-hinh.php');
  $td = trim($c['tieu_de_ip'] ?? '');
  $ip = chuan_ip($td === '' ? ($_SERVER['REMOTE_ADDR'] ?? '') : explode(',', $_SERVER['HTTP_' . strtoupper(str_replace('-', '_', $td))] ?? '')[0]);
  // Khóa hạn mức băm với muối đổi mỗi ngày nên không theo dõi được một máy qua nhiều ngày.
  $muoi = hash_hmac('sha256', 'gop-y:' . gmdate('Y-m-d', time() + 25200), 'rate:' . $c['csdl'] . ':' . $c['mat_khau']);
  $k_may = 'd:' . substr(hash_hmac('sha256', $ip . '|' . $v['device'], $muoi), 0, 40);
  $k_ip = $ip ? 'i:' . substr(hash_hmac('sha256', $ip, $muoi), 0, 40) : null;

  $db = ket_noi($c);
  $db->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
  $db->beginTransaction();
  $r = ghi($db, $v, $k_may, $k_ip, nhom_trinh_duyet($_SERVER['HTTP_USER_AGENT'] ?? ''));
  $db->commit();
  if ($r['status'] === 'rate') tra(429, ['error' => 'rate_limited', 'scope' => $r['scope'], 'retry_after' => $r['retry_after']], ['Retry-After' => (string)$r['retry_after']]);
  tra(201, ['ok' => true, 'batch_id' => $v['batch_id'], 'count' => $r['count']]);
} catch (Throwable $e) {
  error_log('eduhub gop y: ' . get_class($e) . ' ' . $e->getMessage());   // giao dịch dở tự hủy khi ngắt kết nối
  tra(500, ['error' => 'server']);
}
