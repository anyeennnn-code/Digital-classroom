// Trước khi bật mặc định công tắc tách bài Mô phỏng: thêm -r ./tests/_tach.js để ảnh có 132 bài.
// Chụp ảnh cho Hướng dẫn sử dụng (docs/huong-dan/img) trên giao diện mới. Cần: python3 build.py --moi
//   MATHJAX_FILE=…/tex-svg-full.js JSXGRAPH_FILE=…/jsxgraphcore.js node tools/chup_huong_dan.js [tên ảnh…]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const D = path.join(__dirname, '../dist'), OUT = path.join(__dirname, '../../docs/huong-dan/img'), chi = process.argv.slice(2);
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json' };
let U = ''; const w = (p, t) => p.waitForTimeout(t);
const ANH = {
  '01-trang-chu': ['trang-chu'],
  '02-notemath': ['notemath', async (p) => { await p.evaluate(() => document.querySelector('[data-id="notebook.sample"]').click()); await w(p, 6500); }],
  '03-notemath-canh': ['notemath', async (p) => { await p.evaluate(() => { document.querySelector('[data-id="notebook.sample"]').click(); }); await w(p, 2500); await p.evaluate(() => NOTEMATH.dock.show('calc')); await w(p, 2500); }],
  '04-soan-de': ['soan-de', async (p) => { await p.waitForSelector('#dePages .de-page'); await p.evaluate((t) => { const el = document.querySelector('.de-p .de-f'); el.focus(); const s = getSelection(); s.selectAllChildren(el); s.collapseToEnd(); const d = new DataTransfer(); d.setData('text/plain', t); el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, fs.readFileSync(path.join(__dirname, '../tests/fixtures/de-mau-2025.txt'), 'utf8')); await w(p, 2500); await p.evaluate(() => { document.activeElement.blur(); const g = document.querySelector('#dePages .de-page'); let e = g; while (e) { e.scrollTop = 0; e = e.parentElement; } }); await w(p, 500); }],
  '05-thi-nghiem': ['thi-nghiem', async (p) => { await w(p, 1200); }],
  '06-thi-nghiem-bai': ['thi-nghiem', async (p) => { await p.evaluate(() => DANH_MUC.g.mo('ly', 'Hai bóng đèn mắc song song')); await w(p, 5000); }],
  '07-tu-lap': ['thi-nghiem', async (p) => { await p.evaluate(() => [...document.querySelectorAll('#v-thi-nghiem button')].find((b) => /Tự lắp thí nghiệm/.test(b.textContent)).click()); const c = async (id, t) => { await p.click('#' + id + ' + .gx-s'); await p.click('.gx-pop .gc-op:has-text("' + t + '")'); await w(p, 300); }; await c('dmMon', 'Hóa học'); await c('dmChuDe', 'Phản ứng vô cơ'); await p.locator('#bdCat .bitem').nth(0).click(); await w(p, 300); await p.locator('#bdCat .gk .gk-i, #bdCat .gk button').last().hover(); await w(p, 3500); }],
  '08-stem': ['stem', async (p) => { await w(p, 1200); }],
  '09-stem-bai': ['stem', async (p) => { await p.evaluate(() => STEM_DM.mo(STEM_DM.items.find((x) => /tua-bin gió/i.test(x.n)).n)); await w(p, 5000); }],
  '10-mo-phong': ['mo-phong', async (p) => { await w(p, 1200); }],
  '11-mo-phong-muc': ['mo-phong', async (p) => { await p.evaluate(() => MOPHONG.open(MOPHONG.items.find((x) => /giao-thoa-song-nuoc/.test(x.id)).id)); await w(p, 1500); }],
  '12-phan-tu': ['phan-tu', async (p) => { await p.evaluate(() => PHANTU.openKey('ethanol')); await w(p, 900); }],
  '13-toanpad-do-thi': ['toan', async (p) => { await p.evaluate(() => toToanPad({ toanpad: 'graphData', funcs: ['x^3-3x+1'], points: [] })); await w(p, 1800); }],
  '14-toanpad-khong-gian': ['toan', async (p) => { const f = p.frames().find((x) => /toanpad/.test(x.url())); await f.click('.tabs [data-tab=solid]'); await w(p, 400); await f.selectOption('#solidKind', 'box'); await w(p, 300); await f.fill('#solidCmd', "DaGiac(A', B, D)"); await f.press('#solidCmd', 'Enter'); await w(p, 700); }],
  '15-may-tinh': ['may-tinh', async (p) => { let f; for (let i = 0; i < 60 && !f; i++) { f = p.frames().find((x) => /emu\/fx580/.test(x.url())); if (f && !(await f.$('.key[data-digit="7"]').catch(() => null))) f = null; await w(p, 150); } await f.evaluate(() => { engine.inputDigit('3'); engine.inputNegative(); engine.inputDigit('5'); }); await f.$eval('.key[data-action="equals"]', (e) => e.click()); await w(p, 300); await p.click('#emuFixBtn'); await w(p, 900); }],
  '16-video': ['video', async (p) => { await p.click('#v-video .gc-cd'); await w(p, 500); for (let i = 0; i < 4; i++) { await p.locator('#v-video button', { hasText: 'Bước sau' }).click(); await w(p, 250); } await w(p, 900); }],
  '17-dien-thoai': ['thi-nghiem', async (p) => { await p.click('#menuBtn'); await w(p, 600); }, { width: 390, height: 800 }],
};
const sv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split(/[?#]/)[0]); fs.readFile(path.join(D, u), (e, b) => { if (!e && /emu\/fx580vnx\/index\.html$/.test(u)) b = b.toString().replace(/name="bitex-export-origins" content="[^"]*"/, `name="bitex-export-origins" content="${U}"`); r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(u)] || 'application/octet-stream' }); r.end(e ? '' : b); }); });
sv.listen(0, '127.0.0.1', async () => { U = 'http://127.0.0.1:' + sv.address().port; fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch();
  const mot = async ([ten, [hash, lam, vp]]) => { const c = await b.newContext({ viewport: vp || { width: 1440, height: 900 }, deviceScaleFactor: 1.5 }), p = await c.newPage(); p.on('pageerror', (e) => console.log('LỖI', ten, e.message));
    await p.addInitScript(() => localStorage.setItem('phs.tour.seen', JSON.stringify(Object.fromEntries(['trang-chu', 'notemath', 'soan-de', 'mo-phong', 'phan-tu', 'thi-nghiem', 'stem', 'toan', 'video', 'may-tinh'].map((k) => [k, true])))));
    await p.route(/^https:/, (r) => { const u = r.request().url(), f = /mathjax/i.test(u) ? process.env.MATHJAX_FILE : /jsxgraph/i.test(u) && /\.js/.test(u) ? process.env.JSXGRAPH_FILE : ''; return f ? r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(f) }) : r.abort(); });
    try { await p.goto(U + '/moi.html#' + hash); await w(p, 1800); if (lam) await lam(p); await p.mouse.move(2, 2); await p.screenshot({ path: path.join(OUT, ten + '.jpg'), type: 'jpeg', quality: 82 }); console.log('✔', ten); } catch (e) { console.log('✘', ten, e.message.slice(0, 200)); } await c.close(); };
  const ds = Object.entries(ANH).filter(([k]) => !chi.length || chi.includes(k)); for (let i = 0; i < ds.length; i += 3) await Promise.all(ds.slice(i, i + 3).map(mot)); await b.close(); sv.close(); });
