// Soạn đề – kiểm thử đơn vị các hàm thuần (de_core/logic.js, de_parse/parse.js). Chạy trong plat:  node --test tests/t_soande.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const P = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
globalThis.window = globalThis;
require(P + '/modules/de_core/logic.js'); require(P + '/modules/de_parse/parse.js');
const L = globalThis.DE_LOGIC;
const SAMPLE = fs.readFileSync(P + '/tests/fixtures/de-mau-2025.txt', 'utf8');
const doc = (blocks) => Object.assign(L.newDoc(), { blocks });

test('F-A1.1 "Câu 1. Tìm giá trị lớn nhất" → khối câu, stem đúng', () => {
  const r = L.detectQuestionStart('Câu 1. Tìm giá trị lớn nhất');
  assert.equal(r.matched, true); assert.equal(r.rest, 'Tìm giá trị lớn nhất');
  assert.equal(L.detectQuestionStart('  câu   7 :  x').matched, true);
  assert.equal(L.detectQuestionStart('Câu. Tìm').matched, true);
  const [q] = L.parsePasted('Câu 1. Tìm giá trị lớn nhất');
  assert.equal(q.kind, 'question'); assert.equal(L.plain(q.stem), 'Tìm giá trị lớn nhất');
});
test('F-A1.6 chữ "câu" giữa đoạn không thành câu mới', () => {
  assert.equal(L.detectQuestionStart('Phát biểu như câu trên. Đúng').matched, false);
  assert.equal(L.detectQuestionStart('Câu hỏi này').matched, false);
  const bs = L.parsePasted('Câu 1. Như câu 2. trên thì sao\nTiếp tục');
  assert.equal(bs.filter((b) => b.kind === 'question').length, 1);
});
test('F-A1.2 xóa câu 2 trong ba câu → còn 1, 2', () => {
  const bs = L.parsePasted('Câu 1. a\nCâu 2. b\nCâu 3. c'); bs.splice(1, 1);
  assert.deepEqual([...L.numberQuestions(bs, { restartEachPart: true }).values()], [1, 2]);
});
test('F-A1.3 PHẦN I + 3 câu + PHẦN II + 2 câu → 1, 2, 3, 1, 2; liên tục khi restartEachPart = false', () => {
  const bs = L.parsePasted('PHẦN I. Trắc nghiệm\nCâu 1. a\nCâu 1. b\nCâu 9. c\nPhần 2: Tự luận\nCâu 1. d\nCâu 1. e');
  assert.equal(bs.filter((b) => b.kind === 'part').length, 2);
  assert.deepEqual([...L.numberQuestions(bs, { restartEachPart: true }).values()], [1, 2, 3, 1, 2]);
  assert.deepEqual([...L.numberQuestions(bs, { restartEachPart: false }).values()], [1, 2, 3, 4, 5]);
});
test('F-A1.4 dán đề mẫu 2025: đúng 22 câu và đúng loại câu', () => {
  const bs = L.parsePasted(SAMPLE), qs = bs.filter((b) => b.kind === 'question');
  assert.equal(qs.length, 22);
  assert.deepEqual(qs.map((q) => q.qtype).join(''), 'mc'.repeat(12) + 'tf'.repeat(4) + 'sa'.repeat(6));
  assert.equal(bs.filter((b) => b.kind === 'part').length, 3);
  assert.deepEqual(L.validate(doc(bs)), []);
  assert.equal(qs[1].options.findIndex((o) => o.correct), 1, 'Câu 2 đáp án B');
  assert.deepEqual(qs[12].options.map((o) => o.correct), [true, false, true, false]);
  assert.equal(qs[17].answer, '5,20');
});
test('F-A2 tách "A. 1 B. 2 C. 3 D. 4" thành 4 phương án; thứ tự sai thì không tách', () => {
  assert.deepEqual(L.splitOptionLine('A. 1 B. 2 C. 3 D. 4').map((x) => x.text), ['1', '2', '3', '4']);
  assert.deepEqual(L.splitOptionLine('a) x b) y', 'tf').map((x) => x.text), ['x', 'y'], 'tf');
  assert.equal(L.splitOptionLine('A. Hà Nội D. Huế').length, 1, 'thiếu B, C thì giữ nguyên');
  const [q] = L.parsePasted('Câu 1. Tính\nA. 1 B. 2 C. 3 D. 4');
  assert.equal(q.qtype, 'mc'); assert.deepEqual(q.options.map((o) => L.plain(o.content)), ['1', '2', '3', '4']);
});
test('F-A2.4 chooseLayout ở biên: đúng bằng W/4 − g → 4 cột, lớn hơn 1 px → 2 cột', () => {
  const W = 640, g = 12;
  assert.equal(L.chooseLayout([10, 20, W / 4 - g, 5], W, g), 4);
  assert.equal(L.chooseLayout([10, W / 4 - g + 1], W, g), 2);
  assert.equal(L.chooseLayout([W / 2 - g], W, g), 2);
  assert.equal(L.chooseLayout([W / 2 - g + 1], W, g), 1);
});
test('F-A3 / quy tắc 2–5: đổi loại câu giữ đúng bất biến', () => {
  const q = L.question('mc', L.txt('x'), [L.txt('1'), L.txt('2'), L.txt('3'), L.txt('4')]);
  q.options[0].correct = true; L.setQtype(q, 'tf');
  assert.equal(q.options.length, 4); assert.ok(q.options.every((o) => o.correct === null)); assert.equal(L.plain(q.options[2].content), '3');
  L.setQtype(q, 'sa'); assert.deepEqual(q.options, []); assert.equal(typeof q.answer, 'string');
  L.setQtype(q, 'essay'); assert.equal(q.answer, undefined);
  const bad = L.question('mc'); bad.options[0].correct = true; bad.options[1].correct = true;
  assert.ok(L.validate(doc([bad])).some((e) => /nhiều hơn 1/.test(e)));
});
test('Quy tắc 1, 6: trùng id, ảnh thiếu bị báo; ảnh thừa bị bỏ khi lưu', () => {
  const p = L.para(L.txt('a')); const d = doc([p, Object.assign({}, p)]);
  assert.ok(L.validate(d).some((e) => /Trùng id/.test(e)));
  const d2 = doc([{ id: 'f1', kind: 'figure', figure: { id: 'fg1', assetId: 'as_x' } }]);
  assert.ok(L.validate(d2).some((e) => /Thiếu ảnh/.test(e)));
  const d3 = doc([L.para([])]); d3.assets = { as_old: 'data:,' }; L.gcAssets(d3); assert.deepEqual(d3.assets, {});
});
test('F-A3.2 Kiểm tra đề: đề 22 câu, bỏ đáp án 3 câu → liệt kê đúng 3 câu', () => {
  const bs = L.parsePasted(SAMPLE), qs = bs.filter((b) => b.kind === 'question');
  qs[0].options.forEach((o) => { o.correct = null; }); qs[13].options[2].correct = null; qs[20].answer = '';
  const no = L.checkExam(doc(bs)).filter((x) => x.code === 'noans');
  assert.deepEqual(no.map((x) => x.id), [qs[0].id, qs[13].id, qs[20].id]);
  assert.deepEqual(no.map((x) => x.k), [1, 2, 5]);
});
test('F-A3 cảnh báo đáp số quá 4 ký tự (tính cả − và ,)', () => {
  assert.equal(L.answerTooLong('−2,5'), false); assert.equal(L.answerTooLong('5,20'), false); assert.equal(L.answerTooLong('−12,5'), true);
});
test('F-A4 gõ nhanh $…$ và $$…$$ thành công thức', () => {
  const r = L.mathify(L.txt('Tính $\\frac{1}{2}$ rồi'));
  assert.equal(r.changed, true); assert.equal(r.inl[1].t, 'math'); assert.equal(r.inl[1].tex, '\\frac{1}{2}'); assert.equal(r.caretAfter, 6);
  assert.equal(L.mathify(L.txt('giá $5')).changed, false, 'chưa có $ đóng');
  const d = L.parseInline('$$x^2$$'); assert.equal(d[0].display, true);
});
test('F-A8 studentCopy: không còn đáp án, đáp số, lời giải; đề gốc nguyên vẹn', () => {
  const bs = L.parsePasted(SAMPLE + '\nCâu 7. Tự luận\nLời giải: Bước 1 rất dài'); const d = doc(bs), before = JSON.stringify(d);
  const s = L.studentCopy(d), js = JSON.stringify(s);
  assert.equal(JSON.stringify(d), before);
  assert.ok(!/"correct":(true|false)/.test(js)); assert.ok(!/5,20|"answer":"[^"]/.test(js)); assert.ok(!/Bước 1 rất dài/.test(js));
  assert.equal(s.blocks.filter((b) => b.kind === 'question').length, 23);
});
test('splitInl, trim: cắt nội dung tại con trỏ (công thức tính 1 ký tự)', () => {
  const inl = [{ t: 'text', s: 'ab' }, { t: 'math', tex: 'x' }, { t: 'text', s: 'cd' }];
  const [a, b] = L.splitInl(inl, 3); assert.equal(L.plain(a), 'ab$x$'); assert.equal(L.plain(b), 'cd');
  assert.equal(L.ilen(inl), 5); assert.equal(L.plain(L.trim(L.txt('  x  '))), 'x');
});
test('upgrade: mở đề thiếu trường vẫn hợp lệ; tệp lạ báo lỗi', () => {
  const old = { format: 'phs-exam', version: 0, id: 'ex_old', blocks: [{ id: 'q1', kind: 'question', qtype: 'sa', stem: [] }] };
  const u = L.upgrade(old); assert.equal(u.version, L.VERSION); assert.equal(u.blocks[0].answer, ''); assert.deepEqual(L.validate(u), []);
  assert.throws(() => L.upgrade({ format: 'x' }));
});
test('slug: tên tệp không dấu', () => { assert.equal(L.slug('Đề kiểm tra giữa kì I – Toán 12'), 'De-kiem-tra-giua-ki-I-Toan-12'); });
