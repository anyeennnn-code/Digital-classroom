// Giả lập máy tính: “Cách sửa lỗi thao tác” (calc/fix.js, EMU_FIX.explain) với dữ liệu lỗi THẬT từ engine của bản giả lập
// (modules/calc/emu/fx580vnx, cổng xuất dữ liệu có data.error). Chạy: node --test tests/t_calc_fix.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const emu = path.resolve('modules/calc/emu/fx580vnx');
const files = [...fs.readFileSync(path.join(emu, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map((m) => m[1])
  .filter((f) => !['ui.js', 'feedback.js', 'keypad.js', 'keyboard.js', 'app.js', 'bridge.js'].includes(f.replace(/\?.*$/, '')));
const ectx = vm.createContext({ console });
for (const f of files) vm.runInContext(fs.readFileSync(path.join(emu, f.replace(/\?.*$/, '')), 'utf8'), ectx, { filename: f });
const engine = () => vm.runInContext('createEngine()', ectx);
const fctx = { window: {} }; vm.createContext(fctx);
vm.runInContext(fs.readFileSync(path.resolve('modules/calc/fix.js'), 'utf8'), fctx);
const { explain, findMath } = fctx.window.EMU_FIX;
const J = (o) => JSON.parse(JSON.stringify(o));
const run = (keys, setup) => { const e = engine(); if (setup) setup(e); keys(e); e.equals(); return J(explain(e.exportData())); };
const coef = (e, vals) => { for (const v of vals) { const s = String(v); if (s[0] === '-') e.inputNegative(); for (const ch of s.replace('-', '')) ch === '.' ? e.inputDot() : e.inputDigit(ch); e.equals(); } };
const all = (r) => [r.title, ...r.cause, ...r.steps.map((s) => s.text)].join(' ');

test('Không có lỗi: noerror; dữ liệu sai: format', () => {
  assert.equal(run((e) => { e.inputDigit('2'); }).why, 'noerror');
  assert.equal(explain({ v: 2 }).why, 'format');
});
test('Syntax ERROR – dấu (−) sau số: chỉ rõ chỗ, tô ◀ ▶ DEL − =', () => {
  const r = run((e) => { e.inputDigit('3'); e.inputNegative(); e.inputDigit('5'); });
  assert.equal(r.title, 'Dấu (−) đặt sai chỗ'); assert.match(all(r), /sau số 3/); assert.match(all(r), /phím − \(trừ\)/);
  assert.deepEqual(r.keys, ['cursor-left', 'cursor-right', 'delete', 'subtract', 'equals']);
});
test('Syntax ERROR – thiếu số sau dấu ở cuối: ◀ DEL =', () => {
  const r = run((e) => { e.inputDigit('3'); e.inputOperator('+'); });
  assert.equal(r.title, 'Thiếu số sau dấu phép tính'); assert.deepEqual(r.keys, ['cursor-left', 'delete', 'equals']);
});
test('Syntax ERROR – ô trống, dấu đầu biểu thức, hai dấu liền nhau, hàm rỗng', () => {
  let r = run((e) => { e.inputFraction(); e.inputDigit('1'); });
  assert.equal(r.title, 'Còn ô nhập để trống'); assert.match(all(r), /mẫu số của phân số/);
  r = run((e) => { e.inputOperator('×'); e.inputDigit('3'); }); assert.equal(r.title, 'Thiếu số trước dấu phép tính');
  r = run((e) => { e.inputDigit('3'); e.inputOperator('×'); e.inputOperator('÷'); e.inputDigit('2'); }); assert.equal(r.title, 'Hai dấu phép tính đứng liền nhau'); assert.match(all(r), /“×÷”/);
  r = run((e) => { e.inputFunction('sin('); e.inputCloseParen(); }); assert.equal(r.title, 'Hàm chưa có giá trị bên trong'); assert.match(all(r), /hàm sin/);
  r = run((e) => { e.inputLogN(); e.moveCursor('right'); e.inputDigit('8'); }); assert.match(all(r), /cơ số của logarit cơ số bất kì/);
});
test('Math ERROR – tìm đúng phép tính gây lỗi', () => {
  let r = run((e) => { e.inputDigit('5'); e.inputOperator('÷'); e.inputDigit('0'); });
  assert.equal(r.title, 'Chia cho 0'); assert.match(all(r), /mẫu số “0”/);
  r = run((e) => { e.inputDigit('2'); e.inputOperator('+'); e.inputFunction('ln('); e.inputNegative(); e.inputDigit('2'); e.inputCloseParen(); });
  assert.equal(r.title, 'Logarit của số không dương'); assert.match(all(r), /ln\(−2\)/);
  r = run((e) => { e.inputSqrt(); e.inputNegative(); e.inputDigit('4'); }); assert.equal(r.title, 'Căn bậc hai của số âm'); assert.match(all(r), /−4 < 0/);
  r = run((e) => { e.inputFunction('tan('); e.inputDigit('9'); e.inputDigit('0'); e.inputCloseParen(); });
  assert.equal(r.title, 'tan của góc 90° + k·180°'); assert.match(all(r), /độ \(D\)/);
  r = run((e) => { e.inputFunction('sin⁻¹('); e.inputDigit('2'); }); assert.equal(r.title, 'Giá trị ngoài miền của sin⁻¹, cos⁻¹');
  r = run((e) => { e.inputLogN(); e.inputDigit('1'); e.moveCursor('right'); e.inputDigit('8'); }); assert.equal(r.title, 'Cơ số logarit không hợp lệ');
  r = run((e) => { e.inputDigit('1'); e.inputDigit('0'); e.inputPower(); e.inputDigit('2'); e.inputDigit('0'); e.inputDigit('0'); }); assert.equal(r.title, 'Kết quả quá lớn');
  r = run((e) => { e.inputDigit('0'); e.inputPower(); e.inputNegative(); e.inputDigit('1'); }); assert.equal(r.title, '0 mũ số âm');
  assert.deepEqual(r.keys, ['cursor-left']); assert.equal(r.hand, true); // phiên bản 135 (L06): bước sửa do người học tự làm nên không tô = nữa
});
test('Math ERROR – không đọc được biểu thức (Ans): gợi ý theo biến nhớ', () => {
  const r = run((e) => { e.inputAns(); e.inputOperator('÷'); e.inputDigit('0'); });
  assert.equal(r.title, 'Phép tính vượt miền xác định'); assert.match(all(r), /Ans hoặc biến nhớ/);
});
test('Mode có màn hình riêng: phương trình hệ số a = 0, bảng quá nhiều dòng', () => {
  let r = run((e) => coef(e, [0, 1, 2]), (e) => { e.setCalcMode('equation'); e.setEquationType('poly2'); });
  assert.equal(r.title, 'Hệ số bậc cao nhất bằng 0'); assert.equal(r.keys[0], 'clear');
  r = run((e) => coef(e, [1, 100, 1]), (e) => { e.setCalcMode('table'); e.inputXVariable(); e.equals(); e.equals(); });
  assert.equal(r.error, 'Range ERROR'); assert.match(all(r), /cần 100 dòng/); assert.match(all(r), /45 dòng/);
});
test('findMath: đơn vị radian, số âm mũ phân số lẻ, biểu thức đúng', () => {
  assert.equal(findMath('tan(pi/2)', 'rad').kind, 'tan90');
  assert.equal(findMath('(-8)^(1/3)', 'deg'), null);
  assert.equal(findMath('(-8)^(0.5)', 'deg').kind, 'negPow');
  assert.equal(findMath('sqrt(-1)', 'deg', true), null, 'mode Số phức không báo căn số âm');
  assert.equal(findMath('1+2*3', 'deg'), null);
});

// ----- fx-880BTG PLUS: dữ liệu lỗi THẬT từ calculator.exportData() của bản 880 (modules/calc/emu/fx880plus) -----
const e880 = path.resolve('modules/calc/emu/fx880plus');
const src880 = [...fs.readFileSync(path.join(e880, 'index.html'), 'utf8').matchAll(/<script defer src="([^"]+)"/g)].map((m) => m[1])
  .filter((f) => !['core/touch.js', 'lcd.js', 'app.js', 'bridge.js'].includes(f)).map((f) => fs.readFileSync(path.join(e880, f), 'utf8')).join('\n');
const { createCalculator880 } = vm.runInNewContext(src880 + '\n({createCalculator880});', { atob, btoa });
const run880 = (...keys) => { const c = createCalculator880(); keys.forEach(c.press); return { c, r: J(explain(J(c.exportData()))) }; };
test('fx-880BTG PLUS – dấu (−) sau số: lời theo phím 880 (EXE, →), tô EXE → DEL − EXE; làm theo thì ra −2', () => {
  const { c, r } = run880('1', '3', 'shift', 'subtract', '5', 'exe');
  assert.equal(r.title, 'Dấu (−) đặt sai chỗ');
  assert.deepEqual(r.keys, ['equals', 'cursor-right', 'delete', 'subtract', 'equals']);
  assert.doesNotMatch(all(r), /[◀▶▲▼]|[Bb]ấm =/); assert.match(all(r), /EXE/); assert.match(all(r), /→/);
  ['exe', 'right', 'delete', 'subtract', 'exe'].forEach(c.press);
  assert.equal(c.exportData().value, -2);
});
test('fx-880BTG PLUS – Math ERROR, bảng quá nhiều dòng: EXE / Quay lại, Phạm vi bảng trong TOOLS', () => {
  const { r } = run880('1', '8', 'divide', '0', 'exe');
  assert.equal(r.title, 'Chia cho 0'); assert.match(all(r), /Bấm EXE \(hoặc Quay lại\)/); assert.equal(r.keys[0], 'equals');
  const t = J(explain({ v: 1, mode: 'table', model: 'fx-880BTG PLUS', app: 'table', start: 1, end: 100, step: 1, error: { message: 'Range ERROR' } }));
  assert.match(all(t), /TOOLS, chọn Phạm vi bảng/); assert.match(all(t), /45 dòng/); assert.deepEqual(t.keys, ['clear', 'optn']);
  const s = J(explain({ v: 1, mode: 'calculate', model: 'fx-880BTG PLUS', app: 'calculate', error: { message: 'Variable ERROR', text: '2+3', tree: [{ c: '2' }] } }));
  assert.match(all(s), /VARIABLE/); assert.match(all(s), /Solver/); assert.doesNotMatch(all(s), /ALPHA|SHIFT, SOLVE/);
});
test('fx-580VN X giữ nguyên lời hướng dẫn cũ (◀, bấm =)', () => {
  const r = run((e) => { e.inputDigit('8'); e.inputOperator('÷'); e.inputDigit('0'); });
  assert.match(all(r), /◀/); assert.match(all(r), /bấm =/);
});
