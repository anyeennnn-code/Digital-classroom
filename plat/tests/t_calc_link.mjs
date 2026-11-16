// Giả lập máy tính → ToánPad: hàm thuần chuyển dữ liệu (calc/link.js). Chạy: node --test tests/t_calc_link.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('../modules/calc/link.js', import.meta.url), 'utf8'), ctx);
const { plan, toTP } = ctx.window.EMU_LINK;
const J = (o) => JSON.parse(JSON.stringify(o));

test('toTP: phân số, căn, log, lũy thừa giữ nguyên cú pháp ToánPad', () => {
  assert.equal(toTP('((1)/(2))+sqrt(x)', 'rad'), '((1)/(2))+sqrt(x)');
  assert.equal(toTP('logb(2,x)+log10(x)+ln(x)', 'rad'), 'log(2,x)+log(x)+ln(x)');
  assert.equal(toTP('x^(2)-2*x+1', 'deg'), 'x^(2)-2x+1'); // làm gọn: 2*x → 2x
  assert.equal(toTP('root(x,3)+cbrt(8)', 'rad'), 'root(x,3)+cbrt(8)');
});
test('toTP: lượng giác ở chế độ độ đổi về radian, cả lồng nhau và hàm ngược', () => {
  assert.equal(toTP('sin(x)', 'deg'), 'sin((pi/180)*(x))');
  assert.equal(toTP('2*cos(x+30)', 'deg'), '2*cos((pi/180)*(x+30))');
  assert.equal(toTP('asin(x)', 'deg'), '(1/(pi/180))*asin(x)'); // bỏ cặp ngoặc bọc cả biểu thức
  assert.equal(toTP('sin(cos(x))', 'deg'), 'sin((pi/180)*(cos((pi/180)*(x))))');
  assert.equal(toTP('tan(x)', 'grad'), 'tan((pi/200)*(x))');
  assert.equal(toTP('sin(x)', 'rad'), 'sin(x)');
  assert.equal(toTP('sinh(x)', 'deg'), 'sinh(x)', 'hyperbolic không đổi theo đơn vị góc');
});
test('toTP: không chuyển được thì null', () => {
  assert.equal(toTP(null, 'deg'), null);
  assert.equal(toTP('asinh(x)', 'rad'), null);
  assert.equal(toTP('x²', 'rad'), null);
});
test('plan: Tính toán → ô lệnh ToánPad; biểu thức null thì gửi giá trị', () => {
  assert.deepEqual(J(plan({ v: 1, mode: 'calculate', angleUnit: 'deg', expr: '((1)/(2))+sin(30)', value: 1 })),
    { ok: true, tab: 'cas', msgs: [{ toanpad: 'cas', cmd: '((1)/(2))+sin((pi/180)*(30))' }], note: '' });
  const p = J(plan({ v: 1, mode: 'calculate', angleUnit: 'deg', expr: null, text: 'Ans×2', value: 8 }));
  assert.equal(p.msgs[0].cmd, '8'); assert.equal(p.note, 'expr');
});
test('plan: Bảng giá trị → vẽ đường f(x) và các điểm (bỏ ô lỗi)', () => {
  const p = J(plan({ v: 1, mode: 'table', angleUnit: 'deg', f: 'x^(2)-1', fText: 'x^(2)-1', g: null, gText: '',
    rows: [{ x: 1, f: 0, g: null }, { x: 2, f: 3, g: null }, { x: 3, f: null, g: null }] }));
  assert.equal(p.ok, true); assert.equal(p.tab, 'graph');
  assert.deepEqual(p.msgs, [{ toanpad: 'graphData', funcs: ['x^(2)-1'], points: [[[1, 0], [2, 3]]] }]);
  const q = J(plan({ v: 1, mode: 'table', angleUnit: 'rad', f: 'x', g: 'x^(3)', fText: 'x', gText: 'x^(3)', rows: [{ x: 1, f: 1, g: 1 }, { x: 2, f: 2, g: 8 }] }));
  assert.deepEqual(q.msgs[0].funcs, ['x', 'x^(3)']); assert.equal(q.msgs[0].points.length, 2);
  const r = J(plan({ v: 1, mode: 'table', angleUnit: 'rad', f: null, fText: 'Σ(x,x=1,3)', rows: [{ x: 1, f: 6 }] }));
  assert.deepEqual(r.msgs[0].funcs, []); assert.equal(r.note, 'expr', 'chỉ gửi điểm, báo biểu thức chưa chuyển được');
});
test('plan: Thống kê một biến, hai biến (dạng hồi quy), tần số', () => {
  const one = J(plan({ v: 1, mode: 'statistics', type: '1var', twoVar: false, frequency: true, rows: [{ x: 5, y: 0, f: 2 }, { x: 7, y: 0, f: 3 }] }));
  assert.deepEqual(one.msgs, [{ toanpad: 'stat', kind: 'one', rows: [[5, 0, 2], [7, 0, 3]], reg: null }]);
  const two = J(plan({ v: 1, mode: 'statistics', type: 'exp-ab', twoVar: true, frequency: false, rows: [{ x: 1, y: 3, f: 9 }, { x: 2, y: 5, f: 1 }] }));
  assert.deepEqual(two.msgs[0].rows, [[1, 3, 1], [2, 5, 1]], 'Freq tắt thì tần số 1'); assert.equal(two.msgs[0].reg, 'abexp'); assert.equal(two.tab, 'stat');
  for (const [k, v] of [['linear', 'lin'], ['quad', 'quad'], ['log', 'log'], ['exp-e', 'exp'], ['power', 'pow'], ['inverse', 'inv']])
    assert.equal(plan({ v: 1, mode: 'statistics', type: k, twoVar: true, rows: [{ x: 1, y: 1, f: 1 }] }).msgs[0].reg, v);
});
test('plan: trống, sai định dạng, mode chưa hỗ trợ', () => {
  assert.equal(plan({ v: 1, mode: 'statistics', type: '1var', rows: [] }).why, 'empty');
  assert.equal(plan({ v: 2, mode: 'table' }).why, 'format');
  assert.equal(plan(null).why, 'format');
  assert.deepEqual(J(plan({ v: 1, mode: 'matrix', unsupported: true })), { ok: false, why: 'mode', mode: 'matrix' });
});
