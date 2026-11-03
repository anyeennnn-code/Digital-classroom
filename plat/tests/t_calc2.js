// Kiểm thử phần bổ sung của Giả lập máy tính (chuyển từ NoteMath): node tests/t_calc2.js  (chạy trong plat, sau python3 build.py)
// 1) logic thuần trong modules/calc/logic2.js; 2) giao diện: CALC, SOLVE, bậc 4, ghép nhóm, hồi quy, chèn kết quả vào NoteMath.
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert/strict');
global.window = global; global.document = { querySelector: () => null, querySelectorAll: () => [] };
require('../dist/tpcore.js'); vm.runInThisContext(fs.readFileSync(path.join(__dirname, '../modules/calc/logic2.js'), 'utf8'));
const L = window.CALC_LOGIC, T = window.TPCore, close = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, a + ' ≉ ' + b);
const fn = (s) => { const f = T.compileF(T.parse(s), ['x']); return (x) => f([x]); };
let n = 0; const ok = (name, f) => { f(); n++; console.log('✔ ' + name); };
ok('SOLVE: x² = 2, cos x = x, x² + 1 = 0 vô nghiệm', () => {
  close(L.solve((x) => fn('x^2')(x) - 2, 1).x, Math.SQRT2);
  close(L.solve((x) => fn('cos(x)')(x) - x, 0).x, 0.7390851332151607);
  assert.throws(() => L.solve((x) => x * x + 1, 0), /Không tìm được nghiệm/);
});
ok('Nghiệm đa thức bậc 2, 3, 4 (cả phức)', () => {
  assert.deepEqual(L.polyRoots([1, -3, 2]).map((z) => z.re), [2, 1]);
  const c = L.polyRoots([1, 0, 1]); assert.deepEqual([c[0].im, c[1].im], [1, -1]);
  assert.deepEqual(L.polyRoots([1, -6, 11, -6]).map((z) => z.re).sort(), [1, 2, 3]);
  assert.deepEqual(L.polyRoots([1, 0, -5, 0, 4]).map((z) => z.re).sort((a, b) => a - b), [-2, -1, 1, 2]);
});
ok('Thống kê ghép nhóm và hồi quy tuyến tính', () => {
  const g = L.statsGrouped([{ a: 0, b: 10, f: 2 }, { a: 10, b: 20, f: 6 }, { a: 20, b: 30, f: 2 }]);
  assert.equal(g.mean, 15); assert.equal(g.median, 15); assert.equal(g.mode, 15);
  const r = L.linearRegression([1, 2, 3, 4], [3, 5, 7, 9]); close(r.a, 2); close(r.b, 1); close(r.r, 1);
});
(async () => {
  const { chromium } = require('playwright');
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1360, height: 900 } }); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('net::')) errs.push(m.text()); });
  await p.route('**/*', (r) => (r.request().url().startsWith('file') ? r.continue() : r.abort()));
  await p.goto('file://' + path.resolve('dist') + '/index.html#may-tinh'); await p.waitForTimeout(600);
  const out = () => p.innerText('#cOut');
  await p.click('#cMode [data-k=solve]'); await p.waitForTimeout(200);
  await p.click('#svCalc'); let t = await out(); assert.match(t, /= −1/, t); console.log('✔ CALC x³ − 2x − 5 tại x = 2:', t.replace(/\n/g, ' '));
  await p.click('#svSolve'); t = await out(); assert.match(t, /x = 2,09455148/, t); console.log('✔ SOLVE:', t.split('\n')[0]);
  await p.fill('#svE', 'cos(x) = x'); await p.fill('#svG', '0'); await p.click('#svSolve'); t = await out(); assert.match(t, /0,99984774/, t); assert.match(t, /Đơn vị góc đang dùng: độ/, t); console.log('✔ SOLVE cos x = x (đơn vị độ):', t.split('\n')[0]);
  await p.click('#cMode [data-k=eqn]'); await p.waitForTimeout(200); await p.selectOption('#eqK', 'p4'); await p.waitForTimeout(200);
  t = await out(); assert.match(t, /S = \{−2 ; −1 ; 1 ; 2\}/, t); console.log('✔ Bậc 4 x⁴ − 5x² + 4 = 0:', t.replace(/\n/g, ' ').slice(0, 120));
  await p.fill('#ec', '3'); await p.fill('#ee', '2'); await p.press('#ee', 'Tab'); await p.waitForTimeout(200);
  t = await out(); assert.match(t, /Nghiệm phức/, t); console.log('✔ Bậc 4 x⁴ + 3x² + 2 = 0:', t.replace(/\n/g, ' ').slice(0, 160));
  await p.click('#cMode [data-k=stat]'); await p.waitForTimeout(200); await p.selectOption('#stK', 'grp'); await p.waitForTimeout(200);
  t = await out(); assert.match(t, /Số trung bình/, t); console.log('✔ Ghép nhóm:', t.replace(/\n/g, ' ').slice(0, 200));
  await p.selectOption('#stK', 'reg'); await p.waitForTimeout(200); t = await out(); assert.match(t, /y = 2,0/, t); console.log('✔ Hồi quy:', t.split('\n')[0]);
  await p.click('#cNM'); await p.waitForTimeout(1500);
  const ins = await p.evaluate(() => ({ hash: location.hash, txt: window.NoteRenderer && NoteRenderer.store.currentPage().objects.filter((o) => o.type === 'text').map((o) => o.data.text) }));
  assert.equal(ins.hash, '#notemath'); assert.ok(ins.txt.some((x) => /y = 2,0/.test(x)), JSON.stringify(ins)); console.log('✔ Chèn kết quả hồi quy vào NoteMath:', ins.txt[ins.txt.length - 1].slice(0, 80));
  await p.evaluate(() => { location.hash = 'may-tinh'; }); await p.waitForTimeout(300); await p.click('#cMode [data-k=comp]'); await p.waitForTimeout(200);
  await p.click('#calcBody [data-in="#eq"]'); await p.click('#cNM2'); await p.waitForTimeout(800);
  const t2 = await p.evaluate(() => NoteRenderer.store.currentPage().objects.filter((o) => o.type === 'text').map((o) => o.data.text).pop());
  assert.match(t2, /11/, t2); console.log('✔ Chèn phép tính thường vào NoteMath:', t2.replace(/\n/g, ' '));
  await p.evaluate(() => { location.hash = 'may-tinh'; }); await p.setViewportSize({ width: 400, height: 860 }); await p.click('#cMode [data-k=solve]'); await p.waitForTimeout(300);
  const sw = await p.evaluate(() => document.documentElement.scrollWidth); assert.ok(sw <= 400, 'cuộn ngang ' + sw); console.log('✔ Rộng 400 px không cuộn ngang');
  assert.deepEqual(errs, []); console.log('✔ Không có lỗi JavaScript'); await b.close();
})().catch((e) => { console.error('✘', e.message); process.exit(1); });
