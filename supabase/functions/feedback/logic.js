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

// G3.2: mẫu Origin hợp lệ. Origin chính xác luôn hợp lệ; mẫu có "*" phải có phần đầu (trước mỗi "*"
// không kết thúc bằng "/" hay ".", tức "*" nằm trong một nhãn, không mở đầu host và không là cả một nhãn)
// và có phần đuôi cố định sau "*" cuối. Vì vậy "https://*.vercel.app" bị loại (khớp mọi dự án Vercel).
export function validOriginPattern(a) {
  if (typeof a !== 'string' || !a) return false;
  if (!a.includes('*')) return true;
  const parts = a.split('*');
  if (parts[parts.length - 1] === '') return false;          // không có phần đuôi cố định sau "*" cuối
  for (let i = 1; i < parts.length; i++) {
    const c = parts[i - 1].slice(-1);
    if (c === '' || c === '/' || c === '.') return false;     // "*" mở đầu host hoặc là cả một nhãn
  }
  return true;
}

// Lọc danh sách Origin lúc khởi động hàm (G3.2): bỏ mẫu không hợp lệ, trả cả phần bị bỏ để ghi nhật kí.
export function filterOrigins(list) {
  const good = [], bad = [];
  for (const a of (list || [])) (validOriginPattern(a) ? good : bad).push(a);
  return { good, bad };
}

// Origin được phép: danh sách chính xác hoặc mẫu "https://ten-*-nhom.vercel.app" (bản xem trước của cùng dự án).
// Danh sách truyền vào phải đã qua filterOrigins (mẫu không hợp lệ đã bị loại).
export function originOk(origin, allow) {
  if (!origin) return true;                       // không có Origin (không phải trình duyệt): để giới hạn tần suất lo
  return allow.some(a => {
    if (!a.includes('*')) return a === origin;
    const re = new RegExp('^' + a.split('*').map(s => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('[a-z0-9-]+') + '$');
    return re.test(origin);
  });
}

// Mở rộng địa chỉ IPv6 thành 8 nhóm 4 chữ số hex (xử lý "::"); null nếu không hợp lệ.
function expandV6(ip) {
  // phần IPv4 ở đuôi (a:b::c:1.2.3.4) → hai nhóm hex
  let s = ip;
  const mv4 = s.match(/(\d{1,3}(?:\.\d{1,3}){3})$/);
  if (mv4) {
    const o = mv4[1].split('.').map(Number);
    if (o.some(x => x > 255)) return null;
    const hex = ((o[0] << 8 | o[1]) >>> 0).toString(16).padStart(4, '0') + ':'
              + ((o[2] << 8 | o[3]) >>> 0).toString(16).padStart(4, '0');
    s = s.slice(0, mv4.index) + hex;
  }
  const dbl = s.split('::');
  if (dbl.length > 2) return null;
  const head = dbl[0] ? dbl[0].split(':') : [];
  const tail = dbl.length === 2 ? (dbl[1] ? dbl[1].split(':') : []) : null;
  let groups;
  if (tail === null) { groups = head; if (groups.length !== 8) return null; }
  else { const miss = 8 - head.length - tail.length; if (miss < 0) return null; groups = head.concat(Array(miss).fill('0'), tail); }
  const out = [];
  for (const g of groups) { if (!/^[0-9a-f]{1,4}$/.test(g)) return null; out.push(g.padStart(4, '0')); }
  return out.length === 8 ? out : null;
}

// Chuẩn hóa địa chỉ để băm (G2.4, G2.5): bỏ ngoặc / cổng; IPv4 ánh xạ trong IPv6 → IPv4;
// IPv6 gom theo /64 (giữ 4 nhóm đầu, viết đủ 4 chữ số). null nếu không nhận ra địa chỉ.
export function normIp(ip) {
  ip = String(ip || '').trim().toLowerCase();
  if (!ip) return null;
  const br = ip.match(/^\[([0-9a-f:.]+)\](?::\d+)?$/);                       // [::1]:443
  if (br) ip = br[1];
  const m46 = ip.match(/^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/);                // ::ffff:1.2.3.4 → IPv4 (G2.5)
  if (m46) ip = m46[1];
  const m4p = ip.match(/^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/);                   // 1.2.3.4:567
  if (m4p) ip = m4p[1];
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(ip))                                  // IPv4 giữ nguyên
    return ip.split('.').every(o => +o >= 0 && +o <= 255) ? ip : null;
  if (ip.includes(':') && /^[0-9a-f:.]+$/.test(ip)) {                        // IPv6 → /64
    const g = expandV6(ip);
    return g ? g.slice(0, 4).join(':') : null;
  }
  return null;
}

// Chọn IP theo tiêu đề (G2.2). Khảo sát G2.1 ngày 23/12/2026, gửi kèm X-Forwarded-For giả:
//   – gọi thẳng Supabase: tiêu đề giả bị thay hẳn; phần tử đầu X-Forwarded-For = cf-connecting-ip = IP thật người gọi;
//   – qua trang web: cf-connecting-ip là IP máy chủ Vercel (Amazon), IP người dùng ở x-vercel-forwarded-for.
// conn: IP nối tới Supabase, người gọi không giả được → dùng cho hạn mức theo IP.
// user: IP người dùng, chỉ dùng để băm khóa thiết bị (người gọi thẳng tự đặt được x-vercel-forwarded-for, nhưng
//   họ cũng tự đổi được mã thiết bị nên không lợi thêm; hạn mức theo conn và hạn mức chung vẫn chặn).
// proxy: lượt có tiêu đề của Vercel → conn là máy chủ dùng chung cho nhiều người, không áp khoảng cách giữa hai lượt.
export function clientIp(xff) { return normIp(String(xff || '').split(',')[0]); }
export function pickIps(get) {
  const conn = normIp(get('cf-connecting-ip')) || clientIp(get('x-forwarded-for'));
  const via = clientIp(get('x-vercel-forwarded-for'));
  return { conn, user: via || conn, proxy: !!via };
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
// ip: IP nối tới Supabase (conn); userIp: IP người dùng (pickIps), không truyền thì dùng ip.
export async function rateKeys(secret, ip, device, now, userIp = ip) {
  const salt = await hmac(secret, 'gop-y:' + vnDay(now));
  return {
    dev: 'd:' + (await hmac(salt, (userIp || '') + '|' + String(device).toLowerCase())).slice(0, 40),
    ip: ip ? 'i:' + (await hmac(salt, ip)).slice(0, 40) : null,
  };
}
