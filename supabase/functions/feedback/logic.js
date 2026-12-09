// Góp ý – phần thuần của hàm feedback (chạy được trong Deno và Node: tests/t_gopy_may_chu.mjs).
// Theo docs/gop-y/SPEC-QUAN-TRI-MAY-CHU.md mục 4.1, 7. Không lưu IP, không lưu User-Agent gốc.

export const MAX_BYTES = 24 * 1024;
export const VIEWS = ['notemath','soan-de','mo-phong','phan-tu','thi-nghiem','stem','toan','video','may-tinh','khac'];
export const TYPES = ['loi','de-xuat','noi-dung','khen'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VER = /^[0-9A-Za-z._-]{0,40}$/;
const HS = ['6','7','8','9','10','11','12','khac'], GV = ['thcs','thpt'];

// Nội dung nhận xét: chuẩn hóa NFC, bỏ ký tự điều khiển (giữ xuống dòng), cắt khoảng trắng hai đầu.
export function cleanBody(s) {
  return String(s ?? '').normalize('NFC').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '').trim();
}

// Kiểm thân yêu cầu (đã qua bẫy website). Trả {ok:true, value} hoặc {ok:false, fields:[…]}.
export function validate(b) {
  const f = [];
  if (!b || typeof b !== 'object' || Array.isArray(b)) return { ok: false, fields: ['body'] };
  if (!UUID.test(String(b.batch_id ?? ''))) f.push('batch_id');
  if (!UUID.test(String(b.device ?? ''))) f.push('device');
  if (!['gv','hs'].includes(b.role)) f.push('role');
  const grades = b.role === 'gv' ? GV : b.role === 'hs' ? HS : [];
  if (!grades.includes(String(b.grade))) f.push('grade');
  if (!['vi','en'].includes(b.lang)) f.push('lang');
  const ver = b.app_version == null ? '' : b.app_version;
  if (typeof ver !== 'string' || !VER.test(ver)) f.push('app_version');
  const items = Array.isArray(b.items) ? b.items : null;
  if (!items || items.length < 1 || items.length > 10) f.push('items');
  const out = [], ids = new Set([String(b.batch_id).toLowerCase()]), views = new Set();
  (items || []).forEach((it, i) => {
    const k = 'items[' + i + ']';
    if (!it || typeof it !== 'object') { f.push(k); return; }
    const id = String(it.id ?? '');
    if (!UUID.test(id) || ids.has(id.toLowerCase())) f.push(k + '.id'); else ids.add(id.toLowerCase());
    if (!VIEWS.includes(it.view) || views.has(it.view)) f.push(k + '.view'); else views.add(it.view);
    if (!Number.isInteger(it.stars) || it.stars < 1 || it.stars > 5) f.push(k + '.stars');
    if (!TYPES.includes(it.type)) f.push(k + '.type');
    const body = cleanBody(it.body);
    if (it.body != null && typeof it.body !== 'string') f.push(k + '.body');
    else if ([...body].length > 1000) f.push(k + '.body');
    out.push({ id, view: it.view, stars: it.stars, type: it.type, body });
  });
  if (f.length) return { ok: false, fields: f };
  return { ok: true, value: { batch_id: b.batch_id, role: b.role, grade: String(b.grade), lang: b.lang, app_version: ver, items: out } };
}

// Nhóm thô của trình duyệt (không lưu chuỗi User-Agent gốc).
export function uaGroup(ua) {
  ua = String(ua || '');
  const mob = /Mobi|Android|iPhone|iPad|iPod/i.test(ua) ? 'mobile' : 'desktop';
  const br = /Edg\//.test(ua) ? 'edge' : /OPR\/|Opera/.test(ua) ? 'opera' : /Firefox\//.test(ua) ? 'firefox'
    : /CriOS|Chrome\//.test(ua) ? 'chrome' : /Safari\//.test(ua) ? 'safari' : '';
  return br ? br + '-' + mob : 'khac';
}

// Origin được phép: danh sách chính xác hoặc mẫu "https://ten-*.vercel.app" (bản xem trước của cùng dự án).
export function originOk(origin, allow) {
  if (!origin) return true;                       // không có Origin (không phải trình duyệt): để giới hạn tần suất lo
  return allow.some(a => {
    if (!a.includes('*')) return a === origin;
    const re = new RegExp('^' + a.split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[a-z0-9-]+') + '$');
    return re.test(origin);
  });
}

// IP người dùng: phần tử đầu của X-Forwarded-For (Vercel ghi đè tiêu đề này, không để người dùng tự đặt).
export function clientIp(xff) {
  const ip = String(xff || '').split(',')[0].trim();
  return /^[0-9a-fA-F:.]{3,45}$/.test(ip) ? ip : null;
}

// Ngày theo giờ Việt Nam (UTC+7, không có giờ mùa hè).
export function vnDay(now = Date.now()) { return new Date(now + 7 * 3600e3).toISOString().slice(0, 10); }

async function hmac(key, msg) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg));
  return [...new Uint8Array(s)].map(x => x.toString(16).padStart(2, '0')).join('');
}

// Khóa giới hạn tần suất: SALT_NGAY = HMAC(secret, ngày VN); thiết bị = băm(SALT + IP + device), IP = băm(SALT + IP).
// Sang ngày mới khóa đổi → không theo dõi được một máy qua nhiều ngày.
export async function rateKeys(secret, ip, device, now) {
  const salt = await hmac(secret, 'gop-y:' + vnDay(now));
  return {
    dev: 'd:' + (await hmac(salt, (ip || '') + '|' + String(device).toLowerCase())).slice(0, 40),
    ip: ip ? 'i:' + (await hmac(salt, ip)).slice(0, 40) : null,
  };
}
