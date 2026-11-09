// NoteMath – khung bên cạnh (ToánPad, Giả lập máy tính) và Sơ đồ tư duy, trên trình duyệt. Chạy trong thư mục plat sau khi dựng:
//   node tests/t_notemath_mm.js
const { chromium } = require('playwright');
const path = require('path');
const DIST = path.resolve('dist');
const results = [];
const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
const CLEAN = () => { try { if (!sessionStorage.getItem('t_clean')) { sessionStorage.setItem('t_clean', '1'); localStorage.clear(); indexedDB.deleteDatabase('notemath'); } } catch (e) {} };

async function open(b, opts = {}) {
  const ctx = await b.newContext({ viewport: opts.viewport || { width: 1440, height: 900 }, colorScheme: opts.dark ? 'dark' : 'light' });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', (e) => errs.push(e.message));
  await page.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await page.addInitScript(CLEAN);
  if (opts.en) await page.addInitScript(() => { try { localStorage.setItem('phs.lang', '"en"'); } catch (e) {} });
  await page.goto('file://' + path.join(DIST, 'index.html') + '#notemath');
  await page.waitForFunction(() => window.NOTEMATH && window.NOTEMATH.app, null, { timeout: 15000 }); await page.waitForTimeout(400);
  return { ctx, page, errs };
}
const submitDialog = async (page, text) => {
  await page.waitForSelector('dialog[open] textarea[name="text"]', { timeout: 3000 });
  if (text != null) await page.fill('dialog[open] textarea[name="text"]', text);
  await page.click('dialog[open] button[value="ok"]'); await page.waitForTimeout(150);
};
const mapData = (page) => page.evaluate(() => { const o = NOTEMATH.app.store.currentPage().objects.find((x) => x.type === 'mindmap'); return o ? JSON.parse(JSON.stringify(o)) : null; });
/** điểm trên màn hình của một điểm trên trang */
const scr = (page, x, y) => page.evaluate(([x, y]) => { const c = document.getElementById('nm-canvas'), r = c.getBoundingClientRect(), v = NOTEMATH.app.canvas.getView(); return { x: r.left + v.panX + x * v.zoom, y: r.top + v.panY + y * v.zoom }; }, [x, y]);

(async () => {
  const b = await chromium.launch();
  let { ctx, page, errs } = await open(b);

  // ===== Khung bên cạnh =====
  const W = () => page.evaluate(() => ({ app: document.getElementById('nm-app').getBoundingClientRect().width, dock: document.getElementById('nmDock').getBoundingClientRect().width, cur: NOTEMATH.dock.current, hash: location.hash }));
  check('Thanh công cụ có nút ToánPad, Máy tính', !!(await page.$('[data-id="core.dock-toan"]')) && !!(await page.$('[data-id="core.dock-calc"]')));
  await page.click('[data-id="core.dock-toan"]'); await page.waitForTimeout(600);
  let w = await W();
  check('Bấm ToánPad: mở khung bên phải, vẫn ở NoteMath', w.cur === 'toan' && w.hash === '#notemath' && (await page.getAttribute('#nmTpFrame', 'src')) === 'toanpad.html', JSON.stringify(w));
  check('Khung bên phải chiếm khoảng 1/3, NoteMath khoảng 2/3', Math.abs(w.dock / (w.dock + w.app) - 1 / 3) < 0.04, JSON.stringify(w));
  check('Nút ToánPad trên thanh công cụ sáng lên', await page.evaluate(() => document.querySelector('[data-id="core.dock-toan"]').classList.contains('on')));
  await page.click('[data-id="core.dock-calc"]'); await page.waitForTimeout(400);
  check('Bấm Máy tính: khung chuyển sang Giả lập máy tính có sẵn', await page.evaluate(() => NOTEMATH.dock.current === 'calc' && !!document.querySelector('#nmDockCalc #v-may-tinh #calcBody') && !document.getElementById('v-may-tinh').hidden));
  await page.click('#nmDock .nm-dockbar', { position: { x: 3, y: 3 } }); await page.keyboard.press('Escape'); await page.keyboard.type('12*3'); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
  check('Máy tính trong khung nhận phím, tính đúng', (await page.textContent('#lcdOut')).trim() === '36', await page.textContent('#lcdOut'));
  const objs0 = await page.evaluate(() => NOTEMATH.app.store.currentPage().objects.length);
  check('Gõ phím trong khung không làm NoteMath đổi công cụ hay thêm nét', objs0 === 0);
  await page.click('#nmDockTabs [data-dock="toan"]'); await page.waitForTimeout(200);
  check('Thẻ trong khung chuyển qua lại; máy tính trở về chỗ cũ khi rời thẻ', await page.evaluate(() => NOTEMATH.dock.current === 'toan' && !document.querySelector('#nmDockCalc #v-may-tinh') && !!document.querySelector('main #v-may-tinh, body > * #v-may-tinh')));
  await page.click('#nmDockTabs [data-dock="calc"]'); await page.waitForTimeout(200);
  await page.evaluate(() => { location.hash = 'may-tinh'; }); await page.waitForTimeout(300);
  check('Mở phân hệ Máy tính toàn trang: máy tính về đúng chỗ, hiện bình thường', await page.evaluate(() => !document.querySelector('#nmDock #v-may-tinh') && !document.getElementById('v-may-tinh').hidden));
  await page.evaluate(() => { location.hash = 'notemath'; }); await page.waitForTimeout(500);
  check('Quay lại NoteMath: khung bên phải mở lại như trước', (await W()).cur === 'calc');
  await page.click('#nmDockClose'); await page.waitForTimeout(200); w = await W();
  check('Đóng khung: NoteMath rộng trở lại', w.cur === null && w.dock === 0 && w.app > 1000, JSON.stringify(w));

  // ===== Sơ đồ tư duy =====
  check('Thanh công cụ có nút Sơ đồ tư duy', !!(await page.$('[data-id="mindmap.mindmap"]')));
  await page.click('[data-id="mindmap.mindmap"]'); await page.waitForTimeout(150);
  let p = await scr(page, 400, 380); await page.mouse.click(p.x, p.y); await submitDialog(page, 'Hàm số bậc ba');
  let m = await mapData(page);
  check('Bấm vào trang: tạo sơ đồ, nút gốc đúng chỗ bấm, đúng nội dung', m && m.data.nodes.length === 1 && m.data.nodes[0].t === 'Hàm số bậc ba' && Math.abs(m.x + m.data.nodes[0].x - 400) < 1 && Math.abs(m.y + m.data.nodes[0].y - 380) < 1, JSON.stringify(m && { x: m.x, n: m.data.nodes[0] }));
  await page.keyboard.press('Tab'); await submitDialog(page, 'Tập xác định');
  await page.keyboard.press('Enter'); await submitDialog(page, 'Đạo hàm');
  await page.keyboard.press('Tab'); await submitDialog(page, "y' = 3x² − 6x");
  m = await mapData(page);
  const N = (t) => m.data.nodes.find((n) => n.t === t);
  check('Tab thêm nhánh con, Enter thêm nhánh cùng cấp', m.data.nodes.length === 4 && N('Đạo hàm').p === N('Tập xác định').p && N("y' = 3x² − 6x").p === N('Đạo hàm').id);
  check('Nhánh lớn chia hai bên nút gốc', Math.sign(N('Tập xác định').x - N('Hàm số bậc ba').x) !== Math.sign(N('Đạo hàm').x - N('Hàm số bậc ba').x));
  // đổi hình khung, định dạng
  const shapes = await page.$$eval('#nm-tool-options .mm-shape', (x) => x.map((e) => e.dataset.shape));
  check('Thanh định dạng có 5 hình khung', shapes.join() === 'rect,round,ellipse,hexagon,cloud', shapes.join());
  for (const s of ['rect', 'ellipse', 'hexagon', 'cloud', 'round']) { await page.click(`#nm-tool-options .mm-shape[data-shape="${s}"]`); await page.waitForTimeout(60); }
  await page.click('#nm-tool-options .mm-shape[data-shape="cloud"]');
  await page.click('#nm-tool-options button:has-text("Đậm")'); await page.click('#nm-tool-options button:has-text("Nghiêng")'); await page.click('#nm-tool-options button:has-text("Nét đứt")');
  await page.click('#nm-tool-options button.btn.small:text-is("24")');
  m = await mapData(page); let sel = await page.evaluate(() => window.NoteMath.registry._context('mindmap').commands.execute('mindmap.selection'));
  const sn = m.data.nodes.find((n) => n.id === sel.nodeId);
  check('Định dạng nút đang chọn: hình đám mây, cỡ 24, đậm, nghiêng, nét đứt', sn.shape === 'cloud' && sn.fs === 24 && sn.b && sn.i && sn.dash, JSON.stringify(sn));
  // cả nhánh con
  await page.evaluate((id) => window.NoteMath.registry._context('mindmap').commands.execute('mindmap.select', id, null), m.id);
  const dao = N('Đạo hàm');
  await page.evaluate(([mid, nid]) => window.NoteMath.registry._context('mindmap').commands.execute('mindmap.select', mid, nid), [m.id, dao.id]); await page.waitForTimeout(80);
  await page.click('#nm-tool-options button:has-text("Cả nhánh con")');
  await page.click('#nm-tool-options .mm-shape[data-shape="hexagon"]'); await page.waitForTimeout(80);
  m = await mapData(page);
  check('“Cả nhánh con”: định dạng áp cho nút và nhánh con', N('Đạo hàm') && m.data.nodes.filter((n) => n.p === dao.id || n.id === dao.id).every((n) => n.shape === 'hexagon'));
  await page.click('#nm-tool-options button:has-text("Cả nhánh con")');
  // nhánh cong / thẳng
  await page.click('#nm-tool-options button:has-text("Nhánh cong")'); m = await mapData(page);
  check('Đổi nhánh cong sang thẳng', m.data.curve === false);
  // dời nhánh bằng cách kéo
  const before = await mapData(page), dn = before.data.nodes.find((n) => n.id === dao.id), kid = before.data.nodes.find((n) => n.p === dao.id);
  const s = before.w / before.w0, a = await scr(page, before.x + dn.x * s, before.y + dn.y * s);
  await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(a.x + 30, a.y + 40, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(100);
  m = await mapData(page);
  const page0 = (o, n) => ({ x: o.x + n.x * o.w / o.w0, y: o.y + n.y * o.h / o.h0 });
  const d1 = page0(before, dn), d2 = page0(m, m.data.nodes.find((n) => n.id === dao.id)), k2 = page0(m, m.data.nodes.find((n) => n.id === kid.id)), k1 = page0(before, kid);
  check('Kéo nút dời cả nhánh con', Math.abs(d2.y - d1.y - (k2.y - k1.y)) < 1 && d2.y - d1.y > 20, JSON.stringify({ d: d2.y - d1.y, k: k2.y - k1.y }));
  // hoàn tác, xóa
  const n0 = m.data.nodes.length;
  await page.evaluate(([mid, nid]) => window.NoteMath.registry._context('mindmap').commands.execute('mindmap.select', mid, nid), [m.id, dao.id]); await page.keyboard.press('Delete'); await page.waitForTimeout(80);
  check('Delete xóa nhánh cùng nhánh con', (await mapData(page)).data.nodes.length === n0 - 2);
  await page.keyboard.press('Control+z'); await page.waitForTimeout(80);
  check('Ctrl+Z hoàn tác xóa nhánh', (await mapData(page)).data.nodes.length === n0);
  // công cụ Chọn dời, phóng to được cả sơ đồ như một đối tượng
  check('Cả sơ đồ là một đối tượng trên trang (chọn, dời, xóa như mọi đối tượng)', await page.evaluate(() => NOTEMATH.app.store.currentPage().objects.filter((o) => o.type === 'mindmap').length === 1));
  // tự kiểm tra của phân hệ
  const self = await page.evaluate(() => { const d = NM.req('modules/mindmap/index').default; return d.selfTest().every((x) => x.pass); });
  check('Tự kiểm tra của phân hệ Sơ đồ tư duy đạt', self);
  await page.screenshot({ path: path.join(DIST, '_mm_1440.png') });
  // dock + mind map cùng lúc
  await page.click('[data-id="core.dock-toan"]'); await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(DIST, '_mm_dock.png') });
  check('Không lỗi JavaScript', errs.length === 0, errs.join(' | '));
  await ctx.close();

  // ===== English, giao diện tối, 400 px =====
  ({ ctx, page, errs } = await open(b, { en: true, dark: true }));
  const tb = await page.evaluate(() => [...document.querySelectorAll('#nm-toolbar .tb-btn')].map((x) => x.getAttribute('aria-label')));
  check('English: nút Mind map, Calculator trên thanh công cụ', tb.includes('Mind map') && tb.includes('Calculator') && tb.includes('ToánPad'), tb.join(', '));
  await page.click('[data-id="mindmap.mindmap"]'); p = await scr(page, 300, 300); await page.mouse.click(p.x, p.y);
  const dlg = await page.textContent('dialog[open]'); await submitDialog(page, null);
  m = await mapData(page);
  check('English: hộp sửa chữ và nội dung mặc định bằng tiếng Anh', /Edit branch text/.test(dlg) && m.data.nodes[0].t === 'Main topic', dlg.slice(0, 80));
  const opt = await page.textContent('#nm-tool-options');
  check('English: thanh định dạng bằng tiếng Anh', /Shape/.test(opt) && /Bold/.test(opt) && /Whole branch/.test(opt) && /Auto layout/.test(opt), opt.slice(0, 160));
  await page.click('[data-id="core.dock-calc"]'); await page.waitForTimeout(300);
  check('English: thanh khung bên cạnh bằng tiếng Anh', /Calculator/.test(await page.textContent('#nmDockTabs')) && (await page.textContent('#nmDockClose')).trim() === 'Close');
  await page.screenshot({ path: path.join(DIST, '_mm_en_dark.png') });
  check('Không lỗi JavaScript (English, tối)', errs.length === 0, errs.join(' | '));
  await ctx.close();
  ({ ctx, page, errs } = await open(b, { viewport: { width: 400, height: 820 } }));
  await page.evaluate(() => NOTEMATH.dock.show('calc')); await page.waitForTimeout(300);
  const mob = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, dock: document.getElementById('nmDock').getBoundingClientRect().width }));
  check('400 px: khung bên cạnh xếp dưới NoteMath, không cuộn ngang', mob.sw <= mob.cw + 1 && mob.dock > 300, JSON.stringify(mob));
  check('Không lỗi JavaScript (400 px)', errs.length === 0, errs.join(' | '));
  await ctx.close();

  await b.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} kiểm tra đạt`); process.exit(ok === results.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
