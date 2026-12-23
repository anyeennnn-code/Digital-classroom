// Hàm góp ý của bản web (supabase/functions/feedback/logic.js): kiểm phiếu, nhóm trình duyệt, Origin, IP, khóa tần suất.
import test from 'node:test'; import assert from 'node:assert/strict';
import { validate, cleanBody, uaGroup, originOk, clientIp, vnDay, rateKeys } from '../../supabase/functions/feedback/logic.js';
const U = n => '00000000-0000-4000-8000-' + String(n).padStart(12, '0');
const ok = () => ({ batch_id: U(1), device: U(2), role: 'hs', grade: '8', lang: 'vi', app_version: '121-web', website: '',
  items: [{ id: U(3), view: 'thi-nghiem', stars: 4, type: 'loi', body: '  Kéo dây\r\nbị lệch\u0007 ' }, { id: U(4), view: 'toan', stars: 5, type: 'khen', body: '' }] });

test('phiếu hợp lệ: chuẩn hóa nội dung', () => {
  const r = validate(ok()); assert.equal(r.ok, true);
  assert.equal(r.value.items[0].body, 'Kéo dây\nbị lệch'); assert.equal(r.value.items.length, 2);
  assert.equal(cleanBody('é'), 'é');
});
test('giáo viên chọn cấp, học sinh chọn lớp', () => {
  assert.equal(validate({ ...ok(), role: 'gv', grade: 'thpt' }).ok, true);
  assert.deepEqual(validate({ ...ok(), role: 'gv', grade: '8' }).fields, ['grade']);
  assert.deepEqual(validate({ ...ok(), role: 'hs', grade: 'thcs' }).fields, ['grade']);
});
test('từng trường sai đều được nêu', () => {
  const b = ok(); b.items[1].stars = 6; b.items[0].view = 'abc'; b.lang = 'fr'; b.app_version = 'x y';
  assert.deepEqual(validate(b).fields, ['lang', 'app_version', 'items[0].view', 'items[1].stars']);
  const c = ok(); c.items[1].view = 'thi-nghiem'; c.items[1].id = U(3);
  assert.deepEqual(validate(c).fields, ['items[1].id', 'items[1].view']);
  const d = ok(); d.items[0].id = U(1); assert.deepEqual(validate(d).fields, ['items[0].id']);
  assert.deepEqual(validate({ ...ok(), items: [] }).fields, ['items']);
  assert.deepEqual(validate(null).fields, ['body']);
  const e = ok(); e.items[0].body = 'a'.repeat(1001); assert.deepEqual(validate(e).fields, ['items[0].body']);
  const g = ok(); g.items[0].body = ' ' + 'ă'.repeat(1000) + ' '; assert.equal(validate(g).ok, true);
});
test('nhóm trình duyệt', () => {
  assert.equal(uaGroup('Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/131 Safari/537.36'), 'chrome-desktop');
  assert.equal(uaGroup('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit Version/17 Mobile Safari/604.1'), 'safari-mobile');
  assert.equal(uaGroup('Mozilla/5.0 Edg/131'), 'edge-desktop'); assert.equal(uaGroup(''), 'khac');
});
test('Origin', () => {
  const A = ['https://bitexeduhub.vercel.app', 'https://bitexeduhub-*.vercel.app'];
  assert.equal(originOk('https://bitexeduhub.vercel.app', A), true);
  assert.equal(originOk('https://bitexeduhub-git-main-an-yen.vercel.app', A), true);
  assert.equal(originOk('https://evil.vercel.app', A), false);
  assert.equal(originOk('https://bitexeduhub.vercel.app.evil.com', A), false);
  assert.equal(originOk('https://bitexeduhub-x.vercel.app.evil.com', A), false);
  assert.equal(originOk(null, A), true);
});
test('IP và ngày Việt Nam', () => {
  assert.equal(clientIp('203.0.113.5, 76.76.21.1'), '203.0.113.5');          // IPv4 giữ nguyên, phần tử đầu
  assert.equal(clientIp('2001:db8::1'), '2001:0db8:0000:0000');              // IPv6 gom theo /64 (G2.4)
  assert.equal(clientIp('<script>'), null); assert.equal(clientIp(''), null);
  assert.equal(vnDay(Date.UTC(2026, 11, 9, 16, 59)), '2026-12-09'); assert.equal(vnDay(Date.UTC(2026, 11, 9, 17, 0)), '2026-12-10');
});
test('khóa tần suất đổi theo ngày, không chứa IP / mã máy', async () => {
  const t = Date.UTC(2026, 11, 9, 3), a = await rateKeys('s', '203.0.113.5', U(2), t), b = await rateKeys('s', '203.0.113.5', U(2), t + 864e5);
  assert.match(a.dev, /^d:[0-9a-f]{40}$/); assert.match(a.ip, /^i:[0-9a-f]{40}$/);
  assert.notEqual(a.dev, b.dev); assert.notEqual(a.ip, b.ip);
  assert.deepEqual(a, await rateKeys('s', '203.0.113.5', U(2), t));
  assert.equal((await rateKeys('s', null, U(2), t)).ip, null);
  // qua Vercel: khóa thiết bị theo IP người dùng, không đổi khi máy chủ Vercel đổi
  const v1 = await rateKeys('s', '18.0.0.1', U(2), t, '203.0.113.5'), v2 = await rateKeys('s', '18.0.0.2', U(2), t, '203.0.113.5');
  assert.equal(v1.dev, v2.dev); assert.notEqual(v1.ip, v2.ip);
});
