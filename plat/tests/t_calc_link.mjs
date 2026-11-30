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

// Phương trình: dữ liệu theo docs/may-tinh/CONG-XUAT-DU-LIEU.md (mục Phương trình, bản vá emulator580-xuat-phuong-trinh.patch)
const EQ = (o) => ({ v: 1, mode: 'equation', angleUnit: 'deg', message: null, solutions: [], extrema: [], solved: true, ...o });
test('plan phương trình bậc 2: đồ thị y = đa thức, nghiệm trên Ox, đỉnh parabol', () => {
  const p = J(plan(EQ({ type: 'poly2', group: 'poly', degree: 2, coefficients: [1, -3, 2],
    solutions: [{ label: 'x₁', re: 2, im: 0 }, { label: 'x₂', re: 1, im: 0 }], extrema: [{ kind: 'min', x: 1.5, y: -0.25 }] })));
  assert.equal(p.ok, true); assert.equal(p.tab, 'graph'); assert.equal(p.note, '');
  assert.deepEqual(p.msgs, [{ toanpad: 'graphData', funcs: ['x^2-3x+2'], points: [[[2, 0], [1, 0]], [[1.5, -0.25]]] }]);
});
test('plan đa thức: hệ số thập phân, âm, bằng 0; nghiệm phức không vẽ; chưa giải thì chỉ có đường', () => {
  let p = J(plan(EQ({ type: 'poly3', group: 'poly', degree: 3, coefficients: [-1, 0, 0.5, -2],
    solutions: [{ label: 'x₁', re: -1.5, im: 0 }, { label: 'x₂', re: 0.2, im: 0.9 }, { label: 'x₃', re: 0.2, im: -0.9 }] })));
  assert.deepEqual(p.msgs[0].funcs, ['-x^3+0.5x-2']); assert.deepEqual(p.msgs[0].points, [[[-1.5, 0]]]);
  p = J(plan(EQ({ type: 'poly4', group: 'poly', degree: 4, coefficients: [2, 0, -1, 0, 0.1], solved: false })));
  assert.deepEqual(p.msgs[0], { toanpad: 'graphData', funcs: ['2x^4-x^2+0.1'], points: [] }); assert.equal(p.note, 'unsolved');
  assert.equal(plan(EQ({ type: 'poly2', group: 'poly', degree: 2, coefficients: [0, 0, 0], solved: false })).why, 'empty');
});
test('plan hệ 2 ẩn: hai đường thẳng (cả đường thẳng đứng) và giao điểm; vô nghiệm thì không có điểm', () => {
  let p = J(plan(EQ({ type: 'simul2', group: 'simul', unknowns: 2, coefficients: [[1, 1, 3], [2, 0, 1]],
    solutions: [{ label: 'x', re: 0.5, im: 0 }, { label: 'y', re: 2.5, im: 0 }] })));
  assert.deepEqual(p.msgs, [{ toanpad: 'graphData', funcs: ['x+y=3', '2x=1'], points: [[[0.5, 2.5]]] }]);
  p = J(plan(EQ({ type: 'simul2', group: 'simul', unknowns: 2, coefficients: [[1, 1, 1], [2, 2, 3]], message: 'No Solution' })));
  assert.deepEqual(p.msgs[0].points, []); assert.equal(p.note, 'msg');
});
test('plan hệ 3 ẩn: ba mặt phẳng và giao điểm trong Hình không gian; hệ 4 ẩn không vẽ', () => {
  const p = J(plan(EQ({ type: 'simul3', group: 'simul', unknowns: 3, coefficients: [[1, 1, 1, 6], [1, -1, 0, -1], [0, 2, -1, 1]],
    solutions: [{ label: 'x', re: 1, im: 0 }, { label: 'y', re: 2, im: 0 }, { label: 'z', re: 3, im: 0 }] })));
  assert.equal(p.tab, 'solid');
  assert.deepEqual(p.msgs, [{ toanpad: 'solid', fresh: true, cmds: ['(P): x+y+z = 6', '(Q): x-y = -1', '(R): 2y-z = 1', 'I = (1; 2; 3)'] }]);
  assert.equal(plan({ v: 1, mode: 'equation', angleUnit: 'deg', unsupported: true }).why, 'eqport', 'bản giả lập chưa có bản vá');
  assert.equal(plan(EQ({ type: 'simul4', group: 'simul', unknowns: 4, coefficients: [] })).why, 'dim');
  assert.equal(J(plan(EQ({ type: 'simul3', group: 'simul', unknowns: 3, coefficients: [[0.1 + 0.2, 0, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0]] }))).msgs[0].cmds[0], '(P): 0.3x = 1');
});

test('plan bất phương trình: đường y = đa thức, miền nghiệm và đầu mút; chưa chọn kiểu thì trống', () => {
  const IN = (o) => ({ v: 1, mode: 'inequality', angleUnit: 'deg', solved: true, result: null, ...o });
  let p = J(plan(IN({ type: 'poly2-gt', degree: 2, relation: 'gt', symbol: '>', coefficients: [1, -3, 2],
    result: { kind: 'set', segments: [{ low: null, high: 1, includeLow: false, includeHigh: false }, { low: 2, high: null, includeLow: false, includeHigh: false }] } })));
  assert.deepEqual(p.msgs, [{ toanpad: 'graphData', funcs: ['x^2-3x+2', 'x^2-3x+2>0'], points: [[[1, 0], [2, 0]]] }]);
  p = J(plan(IN({ type: 'poly3-le', degree: 3, relation: 'le', coefficients: [1, 0, -1, 0], solved: false })));
  assert.deepEqual(p.msgs[0].funcs, ['x^3-x', 'x^3-x<=0']); assert.equal(p.note, 'unsolved');
  p = J(plan(IN({ type: 'poly2-ge', degree: 2, relation: 'ge', coefficients: [1, -2, 1], result: { kind: 'set', segments: [{ low: 1, high: 1, includeLow: true, includeHigh: true }] } })));
  assert.deepEqual(p.msgs[0].points, [[[1, 0]]]);
  assert.equal(plan(IN({ type: null, coefficients: [], solved: false })).why, 'empty');
  assert.equal(plan({ v: 1, mode: 'inequality', unsupported: true }).why, 'eqport');
});
test('plan fx-880BTG PLUS: màn hình chọn ứng dụng → home; ứng dụng chưa có cổng → mode; ứng dụng có cổng như 580', () => {
  assert.deepEqual(J(plan({ v: 1, mode: 'calculate', model: 'fx-880BTG PLUS', app: null, unsupported: true, expr: '1+2', value: 3 })), { ok: false, why: 'home', mode: null });
  assert.equal(plan({ v: 1, mode: 'calculate', model: 'fx-880BTG PLUS', app: 'spreadsheet', unsupported: true }).why, 'mode');
  assert.equal(plan({ v: 1, mode: 'calculate', model: 'fx-880BTG PLUS', app: 'calculate', expr: '1+2', text: '1+2', value: 3 }).ok, true);
});
