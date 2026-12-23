// BM-2 / SEC-01: hạn mức góp ý toàn hệ thống (van-hanh/SPEC-PDFJS-GOPY.md mục 3.5, G1–G3).
// Kiểm thử hàm SQL feedback_submit mới (hạn mức chung, giao dịch, khóa dòng) và các hàm thuần
// normIp / pickIps / originOk / filterOrigins của logic.js.
//
// Cần PostgreSQL (máy dựng dùng bản 16; spec ghi 17 – mọi tính năng dùng ở đây có từ bản 14) và gói `pg`:
//   sudo -u postgres /usr/lib/postgresql/16/bin/initdb -D <data> -A trust -U postgres
//   pg_ctl -D <data> -o "-k <sock> -p 54329 -c max_connections=300 -c lock_timeout=5000" start
//   createdb bm2; psql -d bm2 -c "create role anon nologin" -c "create role authenticated nologin" -c "create role service_role nologin"
//   # áp migration 20261209000001 (bỏ 3 dòng pg_cron) rồi 20261222000001
//   npm install pg   (hoặc đặt NODE_PATH tới node_modules có pg)
// Kết nối lấy từ biến môi trường chuẩn của libpq (PGHOST, PGPORT, PGUSER, PGDATABASE) hoặc BM2_URL.
// Chạy:  PGHOST=<sock> PGPORT=54329 PGUSER=postgres PGDATABASE=bm2 node plat/tests/t_gopy_han_muc.mjs

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { normIp, pickIps, originOk, filterOrigins, validOriginPattern } from '../../supabase/functions/feedback/logic.js';

// ---- nạp pg (ngoài repo) ----
let Pool;
try {
  const require = createRequire(import.meta.url);
  ({ Pool } = require('pg'));
} catch (_) {
  try { ({ Pool } = await import('pg')); }
  catch (e) {
    console.error('Chưa có gói `pg`. Cài bằng `npm install pg` rồi chạy lại (xem đầu tệp).');
    process.exit(1);
  }
}

const pool = new Pool(process.env.BM2_URL ? { connectionString: process.env.BM2_URL, max: 260 } : { max: 260 });
try { await pool.query('select 1'); }
catch (e) { console.error('Không kết nối được PostgreSQL:', String(e.message || e), '\nXem hướng dẫn ở đầu tệp.'); process.exit(1); }

// ---- tiện ích ----
let seq = 0;
const U = () => { seq++; return '00000000-0000-4000-8000-' + String(seq).padStart(12, '0'); };
const VIEWS = ['notemath','soan-de','mo-phong','phan-tu','thi-nghiem','stem','toan','video','may-tinh','khac'];

function phieu({ items = 1, batch = U(), body = 'x' } = {}) {
  const its = [];
  for (let i = 0; i < items; i++) its.push({ id: U(), view: VIEWS[i % VIEWS.length], stars: 4, type: 'loi', body });
  return { batch_id: batch, role: 'hs', grade: '8', lang: 'vi', app_version: '', items: its };
}

// Gọi feedback_submit như Edge Function (RPC). Trả về jsonb kết quả.
async function submit(client, p, { dev = U(), ip = null, now = null,
  gap_dev = 30, day_dev = 20, gap_ip = 1, day_ip = 600, day_all = 1000, day_items = 3000, burst_n = 60 } = {}) {
  const sql = `select public.feedback_submit($1::jsonb,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,${now ? '$12::timestamptz' : 'now()'}) r`;
  const args = [JSON.stringify(p), dev, ip, 'chrome-desktop', gap_dev, day_dev, gap_ip, day_ip, day_all, day_items, burst_n];
  if (now) args.push(now);
  const res = await client.query(sql, args);
  return res.rows[0].r;
}
const q1 = async (sql, args = []) => (await pool.query(sql, args)).rows[0];
const reset = () => pool.query('truncate public.feedback; truncate public.feedback_rate;');
const rateCount = async (key) => { const r = await q1('select count, items from public.feedback_rate where key=$1 order by day desc limit 1', [key]); return r || { count: 0, items: 0 }; };

// Dùng kết nối riêng cho mỗi lượt để thật sự song song (mỗi giao dịch một backend).
async function submitOwn(p, opts) { const c = await pool.connect(); try { return await submit(c, p, opts); } finally { c.release(); } }

// ================== G1: hạn mức chung ==================

test('T2.1 — 200 lượt đồng thời, day_all=50: đúng 50 ok, 150 rate/global; bộ đếm thiết bị/IP lượt bị chặn = 0', async () => {
  await reset();
  const N = 200, day_all = 50;
  const jobs = Array.from({ length: N }, () => {
    const dev = U(), ip = '10.' + ((seq >> 8) & 255) + '.' + (seq & 255) + '.1';
    return submitOwn(phieu(), { dev, ip, day_all, burst_n: 100000, day_items: 100000 }).then(r => ({ r, dev, ip }));
  });
  const out = await Promise.all(jobs);
  const ok = out.filter(o => o.r.status === 'ok'), rl = out.filter(o => o.r.status === 'rate' && o.r.scope === 'global');
  assert.equal(ok.length, 50, 'số lượt ok');
  assert.equal(rl.length, 150, 'số lượt rate/global');
  const rows = await q1('select count(*)::int c from public.feedback'); assert.equal(rows.c, 50, 'số mục trong feedback');
  const ga = await rateCount('g:all'); assert.equal(ga.count, 50); assert.equal(ga.items, 50);
  // Bộ đếm thiết bị/IP (khóa thô, không phải g:*): mỗi lượt ok tăng dev +1 và ip +1; lượt bị chặn để 0.
  const sumNonG = await q1(`select coalesce(sum(count),0)::int s, count(*) filter (where count > 1)::int big
    from public.feedback_rate where key not like 'g:%'`);
  assert.equal(sumNonG.s, 100, 'tổng bộ đếm thiết bị + IP = 2 × số lượt thành công');
  assert.equal(sumNonG.big, 0, 'không khóa thiết bị/IP nào vượt 1 (lượt bị chặn không tăng)');
});

test('T2.2 — ngưỡng mục day_items=25, phiếu 10 mục: phiếu thứ 3 bị chặn, g:all.items giữ 20', async () => {
  await reset();
  const c = await pool.connect();
  try {
    const o1 = await submit(c, phieu({ items: 10 }), { day_items: 25, day_all: 1000, burst_n: 1000 });
    const o2 = await submit(c, phieu({ items: 10 }), { day_items: 25, day_all: 1000, burst_n: 1000 });
    const o3 = await submit(c, phieu({ items: 10 }), { day_items: 25, day_all: 1000, burst_n: 1000 });
    assert.equal(o1.status, 'ok'); assert.equal(o2.status, 'ok');
    assert.equal(o3.status, 'rate'); assert.equal(o3.scope, 'global');
    const ga = await rateCount('g:all'); assert.equal(ga.items, 20); assert.equal(ga.count, 2);
  } finally { c.release(); }
});

test('T2.3 — đợt theo phút burst_n=5, 8 lượt cùng phút: 5 ok, 3 rate/global, retry_after tới phút kế', async () => {
  await reset();
  const now = '2026-12-22T03:30:20Z';
  const res = [];
  for (let i = 0; i < 8; i++) res.push(await submitOwn(phieu(), { now, burst_n: 5, day_all: 1000, day_items: 10000 }));
  assert.equal(res.filter(r => r.status === 'ok').length, 5);
  const rl = res.filter(r => r.status === 'rate' && r.scope === 'global');
  assert.equal(rl.length, 3);
  assert.equal(rl[0].retry_after, 40); // 03:30:20 → 03:31:00 là 40 s
});

test('T2.4 — phục hồi theo phút: sang phút kế được nhận', async () => {
  await reset();
  for (let i = 0; i < 5; i++) await submitOwn(phieu(), { now: '2026-12-22T03:30:10Z', burst_n: 5, day_all: 1000, day_items: 10000 });
  const blocked = await submitOwn(phieu(), { now: '2026-12-22T03:30:50Z', burst_n: 5, day_all: 1000, day_items: 10000 });
  assert.equal(blocked.status, 'rate');
  const okNext = await submitOwn(phieu(), { now: '2026-12-22T03:31:05Z', burst_n: 5, day_all: 1000, day_items: 10000 });
  assert.equal(okNext.status, 'ok');
  const gm = await rateCount('g:min'); assert.equal(gm.count, 1); // phút mới đặt lại về 1
});

test('T2.5 — phục hồi theo ngày; retry_after khớp số giây tới 0 giờ VN (±1)', async () => {
  await reset();
  // chạm day_all=2 lúc 22/12 10:00 VN (03:00Z)
  await submitOwn(phieu(), { now: '2026-12-22T03:00:00Z', day_all: 2, burst_n: 1000, day_items: 10000 });
  await submitOwn(phieu(), { now: '2026-12-22T03:00:01Z', day_all: 2, burst_n: 1000, day_items: 10000 });
  const blocked = await submitOwn(phieu(), { now: '2026-12-22T03:00:02Z', day_all: 2, burst_n: 1000, day_items: 10000 });
  assert.equal(blocked.status, 'rate'); assert.equal(blocked.scope, 'global');
  // 22/12 10:00:02 VN → 0 giờ 23/12 VN là 13 giờ 59 phút 58 giây = 50398 s
  assert.ok(Math.abs(blocked.retry_after - 50398) <= 1, 'retry_after=' + blocked.retry_after);
  const okNext = await submitOwn(phieu(), { now: '2026-12-22T17:00:05Z', day_all: 2, burst_n: 1000, day_items: 10000 }); // 23/12 00:00:05 VN
  assert.equal(okNext.status, 'ok');
  const ga = await rateCount('g:all'); assert.equal(ga.count, 1); // ngày mới = 1
});

test('T2.6 — thiết bị/IP cũ vẫn đúng; bộ đếm chung không tăng khi bị chặn ở thiết bị', async () => {
  await reset();
  const c = await pool.connect();
  try {
    const dev = U(), ip = '203.0.113.9';
    const o1 = await submit(c, phieu(), { dev, ip, now: '2026-12-22T03:00:00Z' });
    assert.equal(o1.status, 'ok');
    // lượt 2 cùng thiết bị cách 10 giây → rate/device
    const o2 = await submit(c, phieu(), { dev, ip, now: '2026-12-22T03:00:10Z' });
    assert.equal(o2.status, 'rate'); assert.equal(o2.scope, 'device');
    const ga = await rateCount('g:all'); assert.equal(ga.count, 1); // chung không tăng vì bị chặn ở thiết bị
  } finally { c.release(); }
  // thiết bị thứ 21 trong ngày → rate/day
  await reset();
  const c2 = await pool.connect();
  try {
    const dev = U();
    for (let i = 0; i < 20; i++) {
      const t = `2026-12-22T0${3}:${String(i).padStart(2, '0')}:00Z`;
      const o = await submit(c2, phieu(), { dev, ip: null, now: t, gap_dev: 0 });
      assert.equal(o.status, 'ok', 'lượt ' + i);
    }
    const o21 = await submit(c2, phieu(), { dev, ip: null, now: '2026-12-22T03:40:00Z', gap_dev: 0 });
    assert.equal(o21.status, 'rate'); assert.equal(o21.scope, 'day');
  } finally { c2.release(); }
});

test('T2.7 — phiếu trùng batch_id gửi đồng thời 20 lần: đúng 1 ok, phần còn lại dup/rate/device; g:all.count=1', async () => {
  await reset();
  const batch = U(), dev = U();
  const jobs = Array.from({ length: 20 }, () => submitOwn(phieu({ batch }), { dev, ip: null, burst_n: 1000, day_all: 1000 }));
  const res = await Promise.all(jobs);
  const ok = res.filter(r => r.status === 'ok');
  assert.equal(ok.length, 1, 'đúng 1 ok');
  assert.ok(res.every(r => ['ok', 'dup', 'rate'].includes(r.status)));
  const rows = await q1('select count(*)::int c from public.feedback where batch_id=$1', [batch]);
  assert.equal(rows.c, 1, 'chỉ 1 mục trong feedback');
  const ga = await rateCount('g:all'); assert.equal(ga.count, 1);
});

test('T2.8 — phiếu ghi được 0 mục (id trùng phiếu cũ): trả dup, không bộ đếm nào tăng', async () => {
  await reset();
  const p1 = phieu({ items: 2 });
  const o1 = await submitOwn(p1, { burst_n: 1000 }); assert.equal(o1.status, 'ok');
  const before = await rateCount('g:all');
  // phiếu mới batch khác nhưng dùng lại id mục cũ → on conflict do nothing ghi 0 dòng
  const p2 = { ...phieu({ items: 2 }), items: p1.items.map(it => ({ ...it })) };
  const o2 = await submitOwn(p2, { burst_n: 1000 });
  assert.equal(o2.status, 'dup'); assert.equal(o2.count, 0);
  const after = await rateCount('g:all');
  assert.equal(after.count, before.count); assert.equal(after.items, before.items);
});

test('T2.14 — ranh giới đồng thời G−1: seed g:all.count=G−1, 20 lượt đồng thời → đúng 1 ok', async () => {
  await reset();
  const G = 30, vnDay = '2026-12-22';
  await pool.query(`insert into public.feedback_rate(key,day,last_at,count,items) values ('g:all',$1,'-infinity',$2,0)`, [vnDay, G - 1]);
  const now = '2026-12-22T03:00:00Z';
  const jobs = Array.from({ length: 20 }, () => submitOwn(phieu(), { now, day_all: G, burst_n: 1000, day_items: 100000 }));
  const res = await Promise.all(jobs);
  assert.equal(res.filter(r => r.status === 'ok').length, 1);
  assert.equal(res.filter(r => r.status === 'rate' && r.scope === 'global').length, 19);
  const ga = await rateCount('g:all'); assert.equal(ga.count, G);
  const rows = await q1('select count(*)::int c from public.feedback'); assert.equal(rows.c, 1);
});

test('T2.15 — lỗi khi ghi feedback sau bước kiểm hạn mức: giao dịch hủy, mọi bộ đếm giữ nguyên', async () => {
  await reset();
  // trigger thử chỉ trên PostgreSQL thử: raise exception khi body = '__loi__'
  await pool.query(`create or replace function public._t_fail() returns trigger language plpgsql as $$
    begin if new.body = '__loi__' then raise exception 'loi thu'; end if; return new; end $$;`);
  await pool.query(`drop trigger if exists _t_fail on public.feedback;
    create trigger _t_fail before insert on public.feedback for each row execute function public._t_fail();`);
  try {
    // một phiếu thành công trước để có bộ đếm
    await submitOwn(phieu(), { now: '2026-12-22T03:00:00Z', burst_n: 1000 });
    const before = await pool.query('select key, count, items from public.feedback_rate order by key');
    const rowsBefore = (await q1('select count(*)::int c from public.feedback')).c;
    let threw = false;
    try { await submitOwn(phieu({ body: '__loi__' }), { now: '2026-12-22T03:05:00Z', gap_dev: 0, burst_n: 1000 }); }
    catch (e) { threw = true; }
    assert.ok(threw, 'hàm phải báo lỗi');
    const after = await pool.query('select key, count, items from public.feedback_rate order by key');
    const rowsAfter = (await q1('select count(*)::int c from public.feedback')).c;
    assert.deepEqual(after.rows, before.rows, 'bộ đếm giữ nguyên');
    assert.equal(rowsAfter, rowsBefore, 'feedback giữ nguyên');
  } finally {
    await pool.query('drop trigger if exists _t_fail on public.feedback');
    await pool.query('drop function if exists public._t_fail()');
  }
});

test('T2.16 — tải sát ngưỡng: 2000 lượt / 20 kết nối, không khóa chéo, lock_timeout không bắn', async () => {
  await reset();
  const conns = 20, each = 100;
  const worker = async () => {
    const c = await pool.connect();
    try {
      await c.query('set lock_timeout = 1000');
      for (let i = 0; i < each; i++) await submit(c, phieu(), { day_all: 100000, day_items: 1000000, burst_n: 100000 });
    } finally { c.release(); }
  };
  const t0 = Date.now();
  await Promise.all(Array.from({ length: conns }, worker));
  const ms = Date.now() - t0;
  const rows = await q1('select count(*)::int c from public.feedback'); assert.equal(rows.c, conns * each);
  const ga = await rateCount('g:all'); assert.equal(ga.count, conns * each);
  console.log(`      T2.16: ${conns * each} lượt trong ${ms} ms (~${(ms / (conns * each)).toFixed(2)} ms/lượt)`);
});

test('T2.17 — cảnh báo 80% và đầy: hàm trả warn global_80 rồi global_full, mỗi loại một lần', async () => {
  await reset();
  const day_all = 5, now = '2026-12-22T03:00:00Z';
  const warns = [];
  for (let i = 0; i < 5; i++) { const r = await submitOwn(phieu(), { now, day_all, gap_dev: 0, burst_n: 1000, day_items: 10000 }); warns.push(r.warn || null); }
  // lượt thứ 4 đạt count=4 >= ceil(5*0.8)=4 → global_80 (một lần)
  assert.equal(warns.filter(w => w === 'global_80').length, 1, 'đúng một global_80');
  // lượt bị chặn đầu tiên → global_full (một lần)
  const b1 = await submitOwn(phieu(), { now, day_all, gap_dev: 0, burst_n: 1000, day_items: 10000 });
  assert.equal(b1.status, 'rate'); assert.equal(b1.warn, 'global_full');
  const b2 = await submitOwn(phieu(), { now, day_all, gap_dev: 0, burst_n: 1000, day_items: 10000 });
  assert.equal(b2.warn, null, 'global_full chỉ một lần/ngày');
});

test('T2.12 — quyền: anon/authenticated không gọi được hàm; hàm 8 tham số không còn', async () => {
  const c = await pool.connect();
  try {
    const old = await c.query(`select count(*)::int c from pg_proc where proname='feedback_submit' and pronargs=8`);
    assert.equal(old.rows[0].c, 0, 'hàm 8 tham số đã bị xóa');
    const neu = await c.query(`select count(*)::int c from pg_proc where proname='feedback_submit' and pronargs=12`);
    assert.equal(neu.rows[0].c, 1);
    // kiểm quyền execute: service_role có, anon/authenticated không
    for (const role of ['anon', 'authenticated']) {
      const r = await c.query(
        `select has_function_privilege($1, oid, 'execute') e from pg_proc where proname='feedback_submit' and pronargs=12`, [role]);
      assert.equal(r.rows[0].e, false, role + ' không được execute');
    }
    const sr = await c.query(
      `select has_function_privilege('service_role', oid, 'execute') e from pg_proc where proname='feedback_submit' and pronargs=12`);
    assert.equal(sr.rows[0].e, true, 'service_role được execute');
  } finally { c.release(); }
});

test('T2.13 — dọn dữ liệu: feedback_cleanup xóa g:all, g:min cũ hơn 2 ngày', async () => {
  await reset();
  await pool.query(`insert into public.feedback_rate(key,day,last_at,count) values
    ('g:all', current_date - 3, now(), 5), ('g:min', current_date - 3, now(), 2), ('g:all', current_date, now(), 1)`);
  await pool.query('select public.feedback_cleanup()');
  const left = await pool.query('select key, day from public.feedback_rate order by day');
  assert.equal(left.rows.length, 1, 'chỉ còn dòng của hôm nay');
  assert.equal(left.rows[0].key, 'g:all');
});

// ================== G2, G3: hàm thuần ==================

test('T2.10 — normIp / pickIps (G2.4, G2.5, G2.2)', () => {
  // IPv6 cùng /64 cho cùng khóa
  assert.equal(normIp('2001:db8:1:2:aaaa:bbbb:cccc:dddd'), normIp('2001:db8:1:2::1'));
  assert.equal(normIp('2001:db8:1:2::1'), '2001:0db8:0001:0002');
  // IPv4 ánh xạ trong IPv6 → IPv4
  assert.equal(normIp('::ffff:203.0.113.7'), '203.0.113.7');
  // IPv4 giữ nguyên; bỏ cổng; bỏ ngoặc IPv6
  assert.equal(normIp('203.0.113.7'), '203.0.113.7');
  assert.equal(normIp('203.0.113.7:51000'), '203.0.113.7');
  assert.equal(normIp('[2001:db8:1:2::1]:443'), '2001:0db8:0001:0002');
  // chuỗi rác → null
  assert.equal(normIp('<script>'), null);
  assert.equal(normIp('999.1.1.1'), null);
  assert.equal(normIp(''), null);
  // pickIps theo kết quả khảo sát G2.1
  const P = h => pickIps(k => h[k] ?? null);
  assert.deepEqual(P({ 'x-forwarded-for': '198.51.100.9, 10.0.0.1, 10.0.0.2', 'cf-connecting-ip': '198.51.100.9' }),
    { conn: '198.51.100.9', user: '198.51.100.9', proxy: false }, 'gọi thẳng');
  assert.deepEqual(P({ 'x-forwarded-for': '18.0.0.1, 10.0.0.1', 'cf-connecting-ip': '18.0.0.1', 'x-vercel-forwarded-for': '198.51.100.9' }),
    { conn: '18.0.0.1', user: '198.51.100.9', proxy: true }, 'qua Vercel');
  assert.equal(P({ 'x-forwarded-for': '198.51.100.9', 'x-vercel-forwarded-for': '1.2.3.4' }).conn, '198.51.100.9', 'giả tiêu đề Vercel không đổi được conn');
  assert.deepEqual(P({}), { conn: null, user: null, proxy: false });
});

test('T2.11 — originOk / filterOrigins (G3)', () => {
  const raw = ['https://bitexeduhub.vercel.app', 'https://bitexeduhub-*-an-yen.vercel.app', 'https://*.vercel.app'];
  const { good, bad } = filterOrigins(raw);
  assert.deepEqual(bad, ['https://*.vercel.app'], 'mẫu không có phần đầu bị loại');
  assert.equal(good.length, 2);
  assert.equal(originOk('https://bitexeduhub-git-main-an-yen.vercel.app', good), true);
  assert.equal(originOk('https://bitexeduhub.vercel.app', good), true);
  assert.equal(originOk('https://bitexeduhub-xyz.vercel.app', good), false, 'dự án khác bị từ chối');
  assert.equal(originOk('https://evil.vercel.app', good), false);
  assert.equal(originOk(null, good), true);
  // validOriginPattern trực tiếp
  assert.equal(validOriginPattern('https://*.vercel.app'), false);
  assert.equal(validOriginPattern('https://bitexeduhub-*-an-yen.vercel.app'), true);
  assert.equal(validOriginPattern('https://bitexeduhub-*'), false, 'thiếu phần đuôi cố định');
  assert.equal(validOriginPattern('https://bitexeduhub.vercel.app'), true);
});

test('nhiều người qua cùng máy chủ Vercel, cùng giây: gap_ip=0 nhận đủ, gap_ip=1 (gọi thẳng) chặn lượt sau', async () => {
  await reset(); const now = '2026-12-22T03:00:00Z';
  for (let i = 0; i < 40; i++) assert.equal((await submitOwn(phieu(), { ip: 'i:vercel', gap_ip: 0, now })).status, 'ok');
  assert.equal((await submitOwn(phieu(), { ip: 'i:thang', now })).status, 'ok');
  assert.equal((await submitOwn(phieu(), { ip: 'i:thang', now })).scope, 'ip');
});

test('F02 — nhiều thiết bị cùng IP tới ngưỡng ngày: lượt thứ day_ip+1 bị chặn, bộ đếm chung không tăng', async () => {
  await reset(); const now = '2026-12-22T03:00:00Z', o = { ip: 'i:chung', gap_ip: 0, day_ip: 10, now };
  for (let i = 0; i < 10; i++) assert.equal((await submitOwn(phieu(), o)).status, 'ok');
  const r = await submitOwn(phieu(), o);
  assert.equal(r.scope, 'ip'); assert.equal(r.retry_after, 14 * 3600); // 10:00 → 0 giờ VN
  assert.equal((await rateCount('g:all')).count, 10);
});

test.after(async () => { await pool.end(); });
