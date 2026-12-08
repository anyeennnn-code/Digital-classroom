// Góp ý (module gopy): hàm thuần GOPY_LOGIC – kiểm tra phiếu, bỏ mục cuối trống, không trùng phân hệ, thân yêu cầu, lùi thời gian gửi bù,
// giữ 50 phiếu, lịch lời mời góp ý chủ động. Chạy trong plat: node --test tests/t_gopy.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../modules/gopy/logic.js', import.meta.url), 'utf8'), ctx);
const G = ctx.window.GOPY_LOGIC;
const ok = (view, o = {}) => Object.assign({ view, stars: 4, type: 'loi', text: '' }, o);
const J = (x) => JSON.parse(JSON.stringify(x)); // giá trị tạo trong ngữ cảnh vm: chép sang để so sánh sâu
const fields = (r) => J(r.errors).map((e) => e.f + (e.i != null ? e.i : '')).sort();

test('danh sách 10 phân hệ, không có Phiếu học tập; phân hệ lạ thành Chung / Khác', () => {
  assert.equal(G.VIEWS.length, 10); assert.ok(!G.VIEWS.includes('phieu')); assert.equal(G.MAX_ITEMS, 10);
  assert.equal(G.viewOf('thi-nghiem'), 'thi-nghiem'); assert.equal(G.viewOf('phieu'), 'khac'); assert.equal(G.viewOf(''), 'khac'); });
test('uuid: dạng UUID v4, khác nhau; lùi về getRandomValues khi không có randomUUID', () => {
  const re = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  const a = G.uuid(), b = G.uuid(); assert.match(a, re); assert.notEqual(a, b);
  const c = G.uuid({ getRandomValues: (u) => { for (let i = 0; i < u.length; i++) u[i] = i * 17; return u; } }); assert.match(c, re); });
test('validate: phiếu hợp lệ; thiếu đối tượng, khối, sao, loại báo đúng trường', () => {
  assert.ok(G.validate('hs', '8', [ok('toan')]).ok);
  assert.deepEqual(fields(G.validate('', '', [{ view: 'toan', stars: 0, type: '', text: 'x' }])), ['grade', 'role', 'stars0', 'type0']);
  assert.deepEqual(fields(G.validate('gv', '13', [ok('toan', { stars: 6 })])), ['grade', 'stars0']);
  assert.deepEqual(fields(G.validate('gv', 'thcs', [ok('phieu')])), ['view0']);
  assert.deepEqual(fields(G.validate('gv', 'thpt', [ok('toan', { text: 'a'.repeat(1001) })])), ['text0']);
  assert.ok(G.validate('gv', 'thpt', [ok('toan', { text: '  ' + 'a'.repeat(1000) + '  ' })]).ok); });
test('khối theo đối tượng: giáo viên chỉ THCS / THPT, học sinh lớp 6–12 / Khác; chọn chéo bị báo', () => {
  assert.deepEqual(J(G.gradesOf('gv')), ['thcs', 'thpt']); assert.deepEqual(J(G.gradesOf('hs')), ['6', '7', '8', '9', '10', '11', '12', 'khac']);
  assert.ok(G.validate('gv', 'thcs', [ok('toan')]).ok); assert.ok(G.validate('gv', 'thpt', [ok('toan')]).ok);
  assert.deepEqual(fields(G.validate('gv', '8', [ok('toan')])), ['grade']); assert.deepEqual(fields(G.validate('gv', 'khac', [ok('toan')])), ['grade']);
  assert.deepEqual(fields(G.validate('hs', 'thpt', [ok('toan')])), ['grade']);
  assert.deepEqual(fields(G.validate('', 'thcs', [ok('toan')])), ['role']); });
test('queueOnly: chỉ giữ phiếu đang chờ (dọn lịch sử đã gửi / không hợp lệ của bản trước)', () => {
  const L = [{ state: 'sent', items: [] }, { state: 'queued', items: [{}] }, { state: 'rejected', items: [] }, null, { state: 'queued' }];
  assert.equal(G.queueOnly(L).length, 1); assert.deepEqual(J(G.queueOnly('x')), []); });
test('validate: phân hệ trùng trong một phiếu bị báo ở mục sau', () => {
  assert.deepEqual(fields(G.validate('hs', '9', [ok('toan'), ok('stem'), ok('toan')])), ['view2']); });
test('prepare: bỏ mục cuối hoàn toàn trống (không xét ô Phân hệ), giữ ít nhất 1 mục', () => {
  const L = [ok('toan'), ok('stem'), { view: 'video', stars: 0, type: '', text: ' ' }, { view: '', stars: 0, type: '', text: '' }];
  assert.equal(G.prepare(L).length, 2); assert.equal(G.validate('hs', '7', L).items.length, 2); assert.ok(G.validate('hs', '7', L).ok);
  assert.equal(G.prepare([{ view: 'toan', stars: 0, type: '', text: '' }]).length, 1);
  assert.equal(G.prepare([ok('toan'), { view: '', stars: 0, type: '', text: '' }, ok('stem')]).length, 3); });
test('freeze + body: mã phiếu, mã mục cố định; chữ cắt khoảng trắng, NFC; đúng hợp đồng API', () => {
  let n = 0; const id = () => 'id-' + (++n);
  const b = G.freeze({ uuid: id, role: 'hs', grade: 8, lang: 'en', app_version: '116', now: 5, items: [ok('thi-nghiem', { text: '  Kéo dây lệch́  ' }), ok('toan', { type: 'khen' })] });
  assert.equal(b.batch_id, 'id-1'); assert.deepEqual(J(b.items.map((x) => x.id)), ['id-2', 'id-3']); assert.equal(b.state, 'queued'); assert.equal(b.grade, '8');
  assert.equal(b.items[0].body, 'Kéo dây lệch́'.normalize('NFC'));
  const q = G.body(b, 'dev-1', '');
  assert.deepEqual(Object.keys(q).sort(), ['app_version', 'batch_id', 'device', 'grade', 'items', 'lang', 'role', 'website']);
  assert.deepEqual(J(q.items[1]), { id: 'id-3', view: 'toan', stars: 4, type: 'khen', body: '' }); assert.equal(q.lang, 'en'); assert.equal(q.device, 'dev-1'); });
test('canTry: lùi min(2^tries, 60) phút; 429 chờ tới until; Gửi lại ngay bỏ qua lùi nhưng không bỏ qua until', () => {
  const b = { state: 'queued', tries: 0, lastTry: 0, until: 0 }; assert.ok(G.canTry(b, 1000));
  b.tries = 2; b.lastTry = 0; assert.ok(!G.canTry(b, 3 * 60000)); assert.ok(G.canTry(b, 4 * 60000)); assert.ok(G.canTry(b, 60000, true));
  b.tries = 10; assert.equal(G.backoffMs(10), 3600000);
  b.until = 10000; assert.ok(!G.canTry(b, 9000, true)); assert.ok(!G.canTry({ state: 'sent' }, 1e12, true)); });
test('capBatches: giữ 50 phiếu, bỏ phiếu đã gửi cũ nhất trước, không bỏ phiếu đang chờ; đếm mục đang chờ', () => {
  const L = []; for (let i = 0; i < 55; i++) L.push({ at: i, state: i < 3 ? 'queued' : 'sent', items: [{}, {}] });
  const C = G.capBatches(L); assert.equal(C.length, 50); assert.equal(C.filter((b) => b.state === 'queued').length, 3); assert.equal(C[3].at, 8);
  assert.equal(G.pendingItems(C), 6); });
test('lời mời: lần mở 3; mỗi lần hiện coi như Để sau → 6, 9 rồi thôi; done / never không mời', () => {
  let ask = null; const shown = [];
  for (let o = 1; o <= 15; o++) if (G.inviteDue(ask, o)) { shown.push(o); ask = G.inviteAfterShow(ask, o); }
  assert.deepEqual(shown, [3, 6, 9]);
  assert.ok(!G.inviteDue('done', 3)); assert.ok(!G.inviteDue('never', 30)); assert.ok(G.inviteDue(null, 4)); });
