// Hàm nhận góp ý của bản web BITEX EduHub: POST /api/feedback (Vercel chuyển tiếp tới đây).
// Hợp đồng: docs/gop-y/SPEC-QUAN-TRI-MAY-CHU.md mục 4.1; kế hoạch: docs/trien-khai-web/KE-HOACH.md mục 4.
// verify_jwt = false (người gửi không đăng nhập). Khóa bí mật lấy từ biến mặc định của Supabase, không ghi vào mã.
import { MAX_BYTES, validate, uaGroup, originOk, filterOrigins, clientIp, rateKeys } from './logic.js';

const URL_ = Deno.env.get('SUPABASE_URL')!;
const SECRET = (() => {
  try { const k = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') || '{}'); if (k.default) return { key: k.default, jwt: false }; } catch (_) { /* dùng khóa cũ */ }
  return { key: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '', jwt: true };
})();
// Bí mật để băm khóa giới hạn tần suất: RATE_SECRET nếu có, không thì suy từ khóa bí mật của dự án.
const RATE_SECRET = Deno.env.get('RATE_SECRET') || ('rate:' + SECRET.key);
// G3.1: mặc định chỉ bản chính thức và bản xem trước của nhóm Vercel "an-yen" (thu hẹp mẫu "*").
const { good: ALLOW, bad: ALLOW_BAD } = filterOrigins(
  (Deno.env.get('ALLOWED_ORIGINS') || 'https://bitexeduhub.vercel.app,https://bitexeduhub-*-an-yen.vercel.app')
    .split(',').map(s => s.trim()).filter(Boolean));
if (ALLOW_BAD.length) console.error(JSON.stringify({ ev: 'origin_pattern_bad', bad: ALLOW_BAD }));  // G3.2
const num = (k: string, d: number) => { const v = parseInt(Deno.env.get(k) || '', 10); return Number.isFinite(v) && v >= 0 ? v : d; };
// G2.2: số proxy đáng tin ghi NỐI IP vào cuối X-Forwarded-For. Mặc định 0 (giả định Supabase ghi đè);
// sau bước khảo sát G2.1 chốt giá trị, đặt qua biến môi trường XFF_TRUST nếu khác 0.
const XFF_TRUST = num('XFF_TRUST', 0);

const json = (status: number, body: unknown, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra } });

Deno.serve(async (req: Request) => {
  const rid = crypto.randomUUID().slice(0, 8);
  try {
    if (req.method !== 'POST') return json(405, { error: 'method' }, { Allow: 'POST' });
    if (!(req.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) return json(415, { error: 'content_type' });
    const len = parseInt(req.headers.get('content-length') || '0', 10);
    if (len > MAX_BYTES) return json(413, { error: 'too_large' });
    const raw = await req.text();
    if (new TextEncoder().encode(raw).length > MAX_BYTES) return json(413, { error: 'too_large' });
    let body: any;
    try { body = JSON.parse(raw); } catch (_) { return json(400, { error: 'bad_request' }); }
    if (!originOk(req.headers.get('origin'), ALLOW)) return json(403, { error: 'forbidden' });

    const n = Array.isArray(body?.items) ? body.items.length : 0;
    if (body && typeof body === 'object' && body.website) {        // bẫy máy gửi rác: trả như thành công, không ghi
      console.log(JSON.stringify({ rid, ev: 'honeypot' }));
      return json(201, { ok: true, batch_id: String(body.batch_id || ''), count: n });
    }
    const v = validate(body);
    if (!v.ok) return json(400, { error: 'invalid', fields: v.fields });

    const ip = clientIp(req.headers.get('x-forwarded-for'), XFF_TRUST);
    const keys = await rateKeys(RATE_SECRET, ip, body.device, Date.now());
    const headers: Record<string, string> = { 'Content-Type': 'application/json', apikey: SECRET.key };
    if (SECRET.jwt) headers.Authorization = 'Bearer ' + SECRET.key;
    const r = await fetch(URL_ + '/rest/v1/rpc/feedback_submit', {
      method: 'POST', headers,
      body: JSON.stringify({ p: v.value, p_dev: keys.dev, p_ip: keys.ip, p_ua: uaGroup(req.headers.get('user-agent')),
        gap_dev: num('RATE_DEVICE_GAP_S', 30), day_dev: num('RATE_DEVICE_DAY', 20), gap_ip: num('RATE_IP_GAP_S', 1), day_ip: num('RATE_IP_DAY', 600),
        day_all: num('RATE_GLOBAL_DAY', 1000), day_items: num('RATE_GLOBAL_ITEMS', 3000), burst_n: num('RATE_GLOBAL_MIN', 60) }),
    });
    if (!r.ok) { console.error(JSON.stringify({ rid, ev: 'db', status: r.status, msg: (await r.text()).slice(0, 300) })); return json(500, { error: 'server', rid }); }
    const out = await r.json();
    if (out.warn) console.log(JSON.stringify({ rid, ev: out.warn }));   // G1.14: global_80 / global_full, không kèm IP, mã máy, nội dung
    if (out.status === 'rate') {
      console.log(JSON.stringify({ rid, ev: 'rate', scope: out.scope }));
      return json(429, { error: 'rate_limited', scope: out.scope, retry_after: out.retry_after }, { 'Retry-After': String(out.retry_after) });
    }
    console.log(JSON.stringify({ rid, ev: out.status, count: out.count, ip: !!ip }));
    return json(201, { ok: true, batch_id: v.value.batch_id, count: out.count });
  } catch (e) {
    console.error(JSON.stringify({ rid, ev: 'error', msg: String(e).slice(0, 300) }));
    return json(500, { error: 'server', rid });
  }
});
