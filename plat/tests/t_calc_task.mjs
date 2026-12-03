// Nhiệm vụ máy tính (calc/task.js, phiên bản 111): hàm thuần CALC_TASK – chuẩn hóa, hồi quy theo dạng của máy, so số liệu đọc từ cổng export,
// so hệ số học sinh gõ, dãy phím. Dữ liệu `data` theo đúng định dạng cổng của BITEX (fx-580VN X, fx-880BTG PLUS). Chạy: node --test tests/t_calc_task.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../modules/calc/task.js', import.meta.url), 'utf8'), ctx);
const C = ctx.window.CALC_TASK;
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), `${a} ≉ ${b}`);
const T2 = (rows, reg = 'linear') => ({ kind: 'stat', title: 'x', cols: ['U (V)', 'I (A)'], rows, reg });
const D = (rows, o = {}) => Object.assign({ v: 1, mode: 'statistics', angleUnit: 'deg', type: 'linear', label: 'y=a+bx', twoVar: true, frequency: false, rows: rows.map(([x, y]) => ({ x, y, f: 1 })) }, o);

test('regress: y = a + bx khớp đúng, r = 1', () => { const q = C.regress([[1, 5], [2, 7], [3, 9]], 'linear'); near(q.a, 3); near(q.b, 2); near(q.r, 1); });
test('regress: các dạng mũ, lũy thừa, nghịch đảo, log, bậc hai khôi phục đúng hệ số', () => {
  const xs = [1, 2, 3, 4, 5];
  let q = C.regress(xs.map((x) => [x, 2 * Math.exp(0.3 * x)]), 'exp-e'); near(q.a, 2, 1e-9); near(q.b, 0.3, 1e-9);
  q = C.regress(xs.map((x) => [x, 3 * Math.pow(1.5, x)]), 'exp-ab'); near(q.a, 3, 1e-9); near(q.b, 1.5, 1e-9);
  q = C.regress(xs.map((x) => [x, 2 * Math.pow(x, 0.5)]), 'power'); near(q.a, 2, 1e-9); near(q.b, 0.5, 1e-9);
  q = C.regress(xs.map((x) => [x, 1 + 6 / x]), 'inverse'); near(q.a, 1, 1e-9); near(q.b, 6, 1e-9);
  q = C.regress(xs.map((x) => [x, 4 - 2 * Math.log(x)]), 'log'); near(q.a, 4, 1e-9); near(q.b, -2, 1e-9);
  q = C.regress(xs.map((x) => [x, 1 - 2 * x + 0.5 * x * x]), 'quad'); near(q.a, 1, 1e-8); near(q.b, -2, 1e-8); near(q.c, 0.5, 1e-8);
  q = C.regress([[2], [4], [4], [4], [5], [5], [7], [9]], '1var'); near(q.xbar, 5); near(q.sx, 2);
  assert.equal(C.regress([[0, 1], [1, 2]], 'log'), null); });
test('regress linear trùng NOTEBOOK.fit của sổ thí nghiệm', () => {
  const nb = { window: {} }; vm.createContext(nb); nb.I18N = { t: (s) => s }; nb.window.I18N = nb.I18N;
  vm.runInContext('var window=this.window;' + fs.readFileSync(new URL('../modules/labcore/notebook.js', import.meta.url), 'utf8'), nb);
  const pts = [[0.05, 0.012], [0.1, 0.025], [0.15, 0.036], [0.2, 0.049]], a = nb.window.NOTEBOOK.fit(pts), b = C.regress(pts, 'linear');
  near(a.a, b.a); near(a.b, b.b); near(a.r, b.r); });

test('compare: khớp hết, sai một dòng (đúng chỉ số), thiếu, thừa', () => {
  const t = T2([[2, 0.5], [4, 1], [6, 1.5]]);
  assert.equal(C.compare(t, D([[2, 0.5], [4, 1], [6, 1.5]])).ok, true);
  let r = C.compare(t, D([[2, 0.5], [4, 1.1], [6, 1.5]])); assert.equal(r.ok, false); assert.equal(r.why, 'rows'); assert.deepEqual([...r.rows.map((x) => x.ok)], [true, false, true]);
  r = C.compare(t, D([[2, 0.5], [4, 1]])); assert.equal(r.why, 'missing'); assert.equal(r.missing, 1);
  r = C.compare(t, D([[2, 0.5], [4, 1], [6, 1.5], [8, 2]])); assert.equal(r.why, 'extra'); assert.equal(r.extra, 1); });
test('compare: sai chế độ, sai kiểu (fx-580VN X xét đúng kiểu; fx-880BTG PLUS chỉ xét 1 biến / 2 biến), tần số khác 1', () => {
  const t = T2([[1, 2], [2, 4], [3, 6]], 'inverse');
  assert.equal(C.compare(t, D([[1, 2], [2, 4], [3, 6]], { mode: 'calculate' })).why, 'mode');
  assert.equal(C.compare(t, D([[1, 2], [2, 4], [3, 6]])).why, 'type');
  assert.equal(C.compare(t, D([[1, 2], [2, 4], [3, 6]], { model: 'fx-880BTG PLUS', app: 'statistics' })).ok, true);
  assert.equal(C.compare(T2([[1], [2]], '1var'), D([[1, 0], [2, 0]], { model: 'fx-880BTG PLUS' })).why, 'type');
  const d = D([[1, 2], [2, 4], [3, 6]], { type: 'inverse', frequency: true }); d.rows[1].f = 2; assert.equal(C.compare(t, d).why, 'freq');
  assert.equal(C.compare(t, null).why, 'format'); });
test('compare: số làm tròn theo bảng so với sai số tương đối 1e-6; bảng giá trị theo hàm', () => {
  assert.equal(C.compare(T2([[0.1, 1e-7], [0.2, 2e-7], [0.3, 3e-7]]), D([[0.1, 1.0000001e-7], [0.2, 2e-7], [0.3, 3e-7]])).ok, true);
  const tb = { kind: 'table', f: 'X²', fn: (x) => x * x, start: -1, end: 1, step: 1 };
  const td = { v: 1, mode: 'table', f: 'x^2', start: -1, end: 1, step: 1, rows: [{ x: -1, f: 1 }, { x: 0, f: 0 }, { x: 1, f: 1 }] };
  assert.equal(C.compare(tb, td).ok, true);
  assert.equal(C.compare(tb, Object.assign({}, td, { step: 0.5 })).why, 'range');
  assert.equal(C.compare(tb, Object.assign({}, td, { rows: [{ x: -1, f: 1 }, { x: 0, f: 2 }, { x: 1, f: 1 }] })).why, 'rows'); });

test('checkCoef: dấu phẩy, dấu “−”, đúng tới 3 chữ số có nghĩa, sai ở chữ số thứ 3', () => {
  const t = T2([[1, 5], [2, 7], [3, 9.5]]); const w = C.regress(t.rows, 'linear');
  let r = C.checkCoef(t, { a: String(+w.a.toFixed(3)).replace('.', ','), b: String(+w.b.toFixed(3)), r: String(+w.r.toFixed(4)) }); assert.equal(r.ok, true);
  r = C.checkCoef(t, { a: (w.a * 1.03).toFixed(3), b: w.b, r: w.r }); assert.equal(r.ok, false); assert.deepEqual([...r.items.filter((x) => !x.ok).map((x) => x.k)], ['a']);
  r = C.checkCoef(T2([[1, -1], [2, -3], [3, -5]]), { a: '1', b: '−2', r: '−1' }); assert.equal(r.ok, true); });

test('norm: bỏ dòng không phải số, cắt 80 dòng (hai biến) / 160 dòng (một biến)', () => {
  const rows = Array.from({ length: 100 }, (_, i) => [i, 2 * i]); rows.splice(3, 0, [NaN, 1]);
  const n = C.norm(T2(rows)); assert.equal(n.rows.length, 80); assert.equal(n.trimmed, true); assert.deepEqual([...n.rows[3]], [3, 6]);
  assert.equal(C.norm({ kind: 'stat', reg: '1var', rows: Array.from({ length: 200 }, (_, i) => [i]) }).rows.length, 160);
  assert.equal(C.norm({ kind: 'stat', reg: 'abc', rows: [[1, 2]] }), null); });

test('numKeys, keySteps: số âm, thập phân, mũ; vào chế độ theo model; ▶ ▲ n lần sang cột y', () => {
  assert.deepEqual([...C.numKeys(-2.5e-7)], ['negative', '2', 'dot', '5', 'times10', 'negative', '7']);
  assert.deepEqual([...C.numKeys(12.25)], ['1', '2', 'dot', '2', '5']);
  const t = T2([[1, 2], [3, 4]], 'inverse');
  assert.deepEqual([...C.allKeys(t, 'fx580vnx')], ['menu', '6', 'cursor-down', '4', '1', 'equals', '3', 'equals', 'cursor-right', 'cursor-up', 'cursor-up', '2', 'equals', '4', 'equals']);
  assert.deepEqual([...C.allKeys(t, 'fx-880BTG PLUS').slice(0, 3)], ['menu', '2', '2']);
  const st = C.keySteps(t, 'fx-880BTG PLUS'); assert.ok(st.every((s) => !/[=]\s*\(/.test(s.text))); assert.ok(st.some((s) => s.vars && s.vars.eq === 'EXE'));
  assert.deepEqual([...C.allKeys({ kind: 'stat', reg: '1var', cols: ['x'], rows: [[3], [5]] }, 'fx580vnx')], ['menu', '6', '1', '3', 'equals', '5', 'equals']); });

test('show: số âm có số mũ âm viết ×10^−n, dấu trừ “−” ở mọi chỗ', () => {
  assert.equal(C.show(-1.5e-7), '−1,5×10^−7');
  assert.equal(C.show(1.5e-7), '1,5×10^−7');
  assert.equal(C.show(-2.5e21), '−2,5×10^21');
  assert.equal(C.show(-0.25), '−0,25');
  assert.equal(C.show(12), '12'); });
