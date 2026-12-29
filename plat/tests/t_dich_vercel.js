// Bản web Vercel (dich_web.py, docs/trien-khai-web/KE-HOACH.md): cấu hình, dải thông báo, origin của bản giả lập BITEX,
// quyền riêng tư, thư viện Video đọc từ Supabase (máy chủ giả, chỉ xem), Góp ý gửi tới /api/feedback, English, 400 px.
// Chạy trong plat: python3 build.py && VERCEL_PROJECT_PRODUCTION_URL=thu.vercel.app python3 dich_web.py && node tests/t_dich_vercel.js
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const http = require('http');
const results = []; const check = (n, ok, d = '') => { results.push(ok); console.log(`${ok ? '✔' : '✘'} ${n}${d && !ok ? ' — ' + d : ''}`); };
const D = path.resolve('dist_vercel'); const CFG = JSON.parse(fs.readFileSync('dich/vercel.json', 'utf8'));
const VER = JSON.parse(fs.readFileSync('dich/congty.json', 'utf8')).version + '-web'; // một nguồn số phiên bản cho cả hai bản
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/json' };
(async () => {
  // tệp
  const kem = JSON.parse(fs.readFileSync(path.join(D, 'kem.json'), 'utf8'));
  check('Đủ tệp: index.html, toanpad.html, rieng-tu.html và mọi tệp trong kem.json', ['index.html', 'toanpad.html', 'rieng-tu.html', ...kem].every((f) => fs.existsSync(path.join(D, f))));
  check('Bộ vẽ công thức tự lưu trữ có trong bản web (mathjax/tex-svg-full.js)', fs.existsSync(path.join(D, 'mathjax', 'tex-svg-full.js')));
  check('Bộ đọc PDF tự lưu trữ có trong bản web (pdfjs/pdf.min.mjs, worker)', fs.existsSync(path.join(D, 'pdfjs', 'pdf.min.mjs')) && fs.existsSync(path.join(D, 'pdfjs', 'pdf.worker.min.mjs')) && kem.includes('pdfjs/pdf.min.mjs'));
  // phiên bản 137: địa chỉ bản giả lập đổi theo nội dung, để trình duyệt không dùng lại tệp emu/ đã giữ (24 giờ) của bản trước
  const emuDir = (m) => fs.readdirSync(path.join(D, 'emu')).filter((x) => new RegExp('^' + m + '-[0-9a-f]{10}$').test(x));
  const trang = fs.readFileSync(path.join(D, 'index.html'), 'utf8');
  check('Mỗi bản giả lập nằm ở một thư mục theo mã nội dung và trang trỏ đúng thư mục đó', fs.readdirSync(path.join(D, 'emu')).length === 2
    && ['fx580vnx', 'fx880plus'].every((m) => emuDir(m).length === 1 && trang.includes(`src:'emu/${emuDir(m)[0]}/index.html'`)), fs.readdirSync(path.join(D, 'emu')).join());
  const ma = (m) => { const h = require('crypto').createHash('sha256'); JSON.parse(fs.readFileSync('dist/kem.json', 'utf8')).filter((r) => r.startsWith(`emu/${m}/`)).sort().forEach((r) => { h.update(r + '\0'); h.update(fs.readFileSync('dist/' + r)); h.update('\0'); }); return h.digest('hex').slice(0, 10); };
  check('Mã thư mục là mã băm của mọi tệp bản giả lập (đổi một tệp là đổi địa chỉ)', ['fx580vnx', 'fx880plus'].every((m) => emuDir(m)[0] === m + '-' + ma(m)));
  const metas = ['fx580vnx', 'fx880plus'].map((m) => (fs.readFileSync(path.join(D, 'emu', emuDir(m)[0], 'index.html'), 'utf8').match(/bitex-export-origins"\s+content="([^"]*)"/) || [])[1]);
  check('Bản giả lập BITEX mở cổng cho origin bản web (cả hai model)', metas.every((m) => m === 'https://thu.vercel.app'), JSON.stringify(metas));
  check('Bản claude.ai (dist/) giữ origin claude.ai', /claudeusercontent\.com/.test(fs.readFileSync('dist/emu/fx580vnx/index.html', 'utf8')));
  const vj = JSON.parse(fs.readFileSync('../vercel.json', 'utf8'));
  check('vercel.json: không framework, dựng bằng Python, /api/feedback chuyển tới hàm Supabase, frame-ancestors',
    vj.framework === null && /python3 build\.py && python3 dich_web\.py/.test(vj.buildCommand) && vj.outputDirectory === 'plat/dist_vercel'
    && vj.rewrites.some((r) => r.source === '/api/feedback' && /\.supabase\.co\/functions\/v1\/feedback$/.test(r.destination))
    && JSON.stringify(vj.headers).includes("frame-ancestors 'self'"));
  check('Cấu hình không chứa khóa bí mật', !/sb_secret_[A-Za-z0-9_]{8}|eyJhbGciOi/.test(fs.readFileSync('dich/vercel.json', 'utf8') + fs.readFileSync(path.join(D, 'index.html'), 'utf8')));

  const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(D, u);
    if (!f.startsWith(D) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise((o) => srv.listen(0, '127.0.0.1', o)); const BASE = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch(); const errs = [];
  const sb = { mode: 'ok', reqs: [], rows: [
    { id: 'a1', title: 'Định luật Ohm', subject: 'Vật lý', grade: '11', descr: 'Thí nghiệm đo U, I', url: 'https://www.youtube.com/watch?v=abc', created_at: '2026-12-09T03:00:00Z' },
    { id: 'a2', title: 'Hàm số bậc hai', subject: 'Toán', grade: '10', descr: '', url: 'https://youtu.be/xyz', created_at: '2026-12-08T03:00:00Z' },
    { id: 'a3', title: 'Liên kết lạ', subject: 'Toán', grade: '', descr: '', url: 'javascript:alert(1)', created_at: '2026-12-07T03:00:00Z' }] };
  const fb = { reqs: [] };
  const open = async (o = {}) => {
    const ctx = await b.newContext({ viewport: o.vp || { width: 1440, height: 900 } }); const p = await ctx.newPage(); p.on('pageerror', (e) => errs.push(e.message));
    await p.route('**/*', (r) => { const u = r.request().url();
      if (u.startsWith(CFG.video.url + '/rest/v1/videos')) { sb.reqs.push({ u, h: r.request().headers() });
        if (sb.mode === 'down') return r.abort('connectionrefused');
        return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(sb.rows) }); }
      if (u.startsWith(BASE + 'api/feedback')) { fb.reqs.push(JSON.parse(r.request().postData() || 'null'));
        const j = fb.reqs[fb.reqs.length - 1]; return r.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ ok: true, batch_id: j.batch_id, count: j.items.length }) }); }
      return /^(data|blob):|^http:\/\/127\.0\.0\.1/.test(u) ? r.continue() : r.abort(); });
    await p.addInitScript((l) => { if (!sessionStorage.getItem('t.init')) { localStorage.clear(); if (l) localStorage.setItem('phs.lang', JSON.stringify(l));
      localStorage.setItem('phs.tour.seen', JSON.stringify({ notemath: 1, 'soan-de': 1, 'mo-phong': 1, 'phan-tu': 1, 'thi-nghiem': 1, stem: 1, toan: 1, video: 1, 'may-tinh': 1 })); sessionStorage.setItem('t.init', '1'); } }, o.lang || null);
    await p.goto(BASE + '#' + (o.hash || 'notemath')); await p.waitForTimeout(o.wait || 1500); return p; };

  let p = await open();
  const c = await p.evaluate(() => ({ t: window.PHS_CONFIG && PHS_CONFIG.target, fb: PHS_CONFIG.feedback, framed: window.PHS_FRAMED, n: document.getElementById('webNotice') && document.getElementById('webNotice').textContent, title: document.title }));
  check('Trang chạy với PHS_CONFIG của bản web, không bị coi là nhúng trái phép', c.t === 'vercel' && c.framed === false && c.title === 'BITEX EduHub' && c.fb.enabled === true, JSON.stringify(c));
  check('Không còn dải “Bản web thử nghiệm” (bỏ ngày 26/12/2026)', !c.n && !/Bản web thử nghiệm:/.test(await p.evaluate(() => document.body.innerText)));

  // Video
  await p.goto(BASE + '#video'); await p.waitForTimeout(1200);
  let v = await p.evaluate(() => ({ cards: Array.from(document.querySelectorAll('#vdList .vcard b')).map((x) => x.textContent), hrefs: Array.from(document.querySelectorAll('#vdList a.vthumb')).map((a) => a.getAttribute('href')),
    box: document.getElementById('vaBox').hidden, edit: document.querySelectorAll('[data-vedit],[data-vdel]').length, mode: document.getElementById('vdMode').textContent }));
  check('Thư viện Video đọc từ Supabase: 2 video, mới nhất trước, bỏ liên kết không phải https', JSON.stringify(v.cards) === JSON.stringify(['Định luật Ohm', 'Hàm số bậc hai']) && v.hrefs.every((h) => h.startsWith('https://')), JSON.stringify(v));
  check('Chỉ xem: không có ô Thêm video, nút Sửa / Xóa, dòng chế độ ngoại tuyến', v.box && v.edit === 0 && v.mode === '', JSON.stringify(v));
  const rq = sb.reqs[sb.reqs.length - 1] || { h: {} };
  check('Gọi REST bằng khóa publishable ở tiêu đề apikey, không gửi Authorization', rq.h.apikey === CFG.video.key && !rq.h.authorization && /order=created_at\.desc/.test(rq.u), JSON.stringify(rq.h));
  await p.selectOption('#vdF', 'Toán'); v = await p.$$eval('#vdList .vcard b', (a) => a.map((x) => x.textContent));
  check('Lọc theo môn', JSON.stringify(v) === JSON.stringify(['Hàm số bậc hai']), JSON.stringify(v));
  sb.mode = 'down'; const p2 = await open({ hash: 'video' });
  check('Supabase không trả lời → báo chưa tải được, không lỗi', (await p2.$eval('#vdMode', (x) => x.textContent)) === 'Chưa tải được thư viện video. Thử lại sau.');
  sb.mode = 'ok'; await p2.close();

  // Góp ý
  await p.goto(BASE + '#thi-nghiem'); await p.waitForTimeout(800); await p.click('#fbBtn'); await p.waitForTimeout(200);
  await p.click('[data-role="gv"]'); await p.selectOption('#fbGrade', 'thpt');
  await p.click('.fb-item.open [data-star="5"]'); await p.click('.fb-item.open [data-type="khen"]'); await p.click('#fbSend'); await p.waitForTimeout(500);
  const f = fb.reqs[0] || {};
  check('Góp ý gửi tới /api/feedback cùng nguồn, app_version của bản web', fb.reqs.length === 1 && f.role === 'gv' && f.grade === 'thpt' && f.app_version === VER && f.items[0].stars === 5, JSON.stringify(f));

  // Quyền riêng tư, giả lập máy tính
  const pr = await (await b.newPage()).goto(BASE + 'rieng-tu.html'); check('Trang quyền riêng tư mở được', pr.status() === 200);
  await p.goto(BASE + '#may-tinh'); await p.waitForTimeout(3000);
  check('Giả lập máy tính nạp được bản giả lập', await p.evaluate(() => { const f = document.querySelector('#emuFrame'); return !!(f && f.contentDocument && f.contentDocument.querySelector('#keypad')); }));

  // English, 400 px
  const pe = await open({ lang: 'en', vp: { width: 400, height: 800 }, hash: 'video' });
  const e = await pe.evaluate(() => ({ n: !!document.getElementById('webNotice'), sw: document.documentElement.scrollWidth, cards: document.querySelectorAll('#vdList .vcard').length }));
  check('English: không có dải thông báo; 400 px không cuộn ngang', !e.n && e.sw <= 400 && e.cards === 2, JSON.stringify(e));
  check('Không lỗi JavaScript', errs.length === 0, errs.join(' | '));
  await b.close(); srv.close();
  const n = results.filter(Boolean).length; console.log(`\n${n}/${results.length} kiểm tra đạt`); process.exit(n === results.length ? 0 : 1);
})();
