// Soạn đề – giai đoạn E, kiểm thử đơn vị hàm thuần (de_publish/logic.js): check, toNumber, examToSheet.
// Chạy trong plat: node --test tests/t_soande_e.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const P = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
globalThis.window = globalThis;
['de_core/logic.js', 'de_parse/parse.js', 'de_publish/logic.js'].forEach((f) => require(P + '/modules/' + f));
const L = globalThis.DE_LOGIC, E = globalThis.DE_PUBLISH;
const SAMPLE = fs.readFileSync(P + '/tests/fixtures/de-mau-2025.txt', 'utf8');
const sample = () => { const d = L.newDoc('Đề thi thử'); d.blocks = L.parsePasted(SAMPLE); return d; };

test('toNumber: dấu phẩy thập phân, dấu trừ “−”, chữ không phải số → NaN', () => {
  assert.equal(E.toNumber('5,20'), 5.2); assert.equal(E.toNumber('−1,5'), -1.5); assert.equal(E.toNumber(' 60 '), 60); assert.equal(E.toNumber('-0,25'), -0.25);
  assert.ok(Number.isNaN(E.toNumber('1/2'))); assert.ok(Number.isNaN(E.toNumber(''))); assert.ok(Number.isNaN(E.toNumber('2a')));
});

test('F-E1 examToSheet: đề mẫu 22 câu → 12 mc, 4 tf, 6 sa, đáp án đúng, phần chữ thuần cho phiếu cũ', () => {
  const d = sample(), sh = E.examToSheet(d, { now: 1 });
  assert.equal(sh.mc.length, 12); assert.equal(sh.tf.length, 4); assert.equal(sh.sa.length, 6);
  assert.equal(sh.id, 'de-' + d.id); assert.equal(sh.t, 'Đề thi thử'); assert.deepEqual(sh.src, { app: 'soande', docId: d.id, at: 1 });
  const q1 = sh.mc[0]; assert.equal(typeof q1[0], 'string'); assert.equal(q1[1].length, 4); assert.equal(q1[2], 0); assert.match(q1[0], /\$y = f\(x\)\$/);
  sh.tf.forEach((q) => { assert.equal(q[1].length, 4); q[1].forEach((it) => assert.equal(typeof it[1], 'boolean')); });
  sh.sa.forEach((q) => assert.ok(Number.isFinite(q[1]), String(q[1])));
  assert.ok(sh.sa.some((q) => q[1] === 5.2), 'đáp số 5,20 → 5.2');
  assert.equal(E.check(d).missing.length, 0);
});

test('F-E1 rich: công thức giữ dạng Inline[], phương án / ý có rich, giải thích lấy từ lời giải', () => {
  const d = sample(); const q = d.blocks.find((b) => b.kind === 'question'); q.solution = [L.para([{ t: 'text', s: 'Vì ' }, { t: 'math', tex: "f'(x) > 0", display: false }])];
  const sh = E.examToSheet(d), r = sh.mc[0][4];
  assert.ok(r.stem.some((x) => x.t === 'math' && x.tex === 'y = f(x)'));
  assert.equal(r.options.length, 4); assert.ok(r.options[0].some((x) => x.t === 'math'));
  assert.equal(sh.mc[0][3], "Vì $f'(x) > 0$"); assert.ok(r.sol.some((x) => x.t === 'math'));
  assert.equal(sh.tf[0][3].items.length, 4); assert.ok(sh.sa[0][3].stem.length > 0);
  assert.ok(JSON.stringify(sh).length < 240000);
});

test('F-E1 hình: dùng url đã tải lên; không có url thì bỏ hình (hoặc nhúng ảnh khi inline)', () => {
  const d = sample(); const q = d.blocks.filter((b) => b.kind === 'question')[6]; const f = L.figureFrom({ natural: { w: 4, h: 2 } }, 680); f.width = 0.5; f.align = 'right';
  const id = L.insertFigure(d, { where: 'q', qid: q.id }, f, 'data:image/png;base64,AAAA'); const aid = L.findFigure(d, id).fig.assetId;
  assert.deepEqual(E.neededAssets(d), [aid]);
  assert.deepEqual(E.examToSheet(d, { urls: { [aid]: '/_blob/x1' } }).mc[6][4].figures, [{ url: '/_blob/x1', width: 0.5, align: 'right' }]);
  assert.deepEqual(E.examToSheet(d).mc[6][4].figures, []);
  assert.equal(E.examToSheet(d, { inline: true }).mc[6][4].figures[0].url, 'data:image/png;base64,AAAA');
});

test('F-E1 câu tự luận không vào phiếu; thiếu đáp án ở câu được chấm thì check báo từng câu', () => {
  const d = sample(); d.blocks.push(L.question('essay', [{ t: 'text', s: 'Chứng minh rằng…' }]));
  const qs = d.blocks.filter((b) => b.kind === 'question');
  qs[0].options.forEach((o) => { o.correct = null; }); qs[12].options[2].correct = null; qs[16].answer = ''; qs[17].answer = 'abc';
  const c = E.check(d);
  assert.equal(c.essays, 1);
  assert.deepEqual(c.missing.map((x) => [x.partTitle, x.k, x.msg]), [['PHẦN I', 1, 'chưa chọn đáp án'], ['PHẦN II', 1, 'ý c chưa chọn Đúng/Sai'], ['PHẦN III', 1, 'chưa có đáp số'], ['PHẦN III', 2, 'đáp số “abc” không phải là số']]);
  const sh = E.examToSheet(d); assert.equal(sh.mc.length + sh.tf.length + sh.sa.length, 22);
});

test('minutesOf: lấy thời gian làm bài từ đầu đề', () => {
  const d = sample(); assert.equal(E.minutesOf(d), 90); d.header.right = ['ĐỀ KIỂM TRA']; assert.equal(E.minutesOf(d), 45);
});
