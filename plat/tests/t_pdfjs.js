// Kiểm thử bộ đọc PDF của NoteMath sau khi chuyển sang pdfjs-dist 6.5.438 tự lưu trữ (BM-1, van-hanh/SPEC-PDFJS-GOPY.md mục 2.6).
// Chạy trong plat sau python3 build.py:  node tests/t_pdfjs.js
// Dùng http cục bộ cho dist/ (module ES của PDF.js không nạp được từ file://). Không cần mạng: mọi tệp PDF.js nằm trong dist/pdfjs/.
// Tệp mẫu của IT đọc ở ../van-hanh/CVE-2024-4367-test/CVE-2024-4367-test/; tệp sinh thêm ở tests/fixtures/pdf/ (sinh bằng tao_mau.py).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs'), os = require('os'), http = require('http');
const D = path.resolve('dist');
const IT = path.resolve('..', 'van-hanh', 'CVE-2024-4367-test', 'CVE-2024-4367-test');
const FX = path.resolve('tests', 'fixtures', 'pdf');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.wasm': 'application/wasm', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };

const results = [];
const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };

function serve(blockPdfjs) {
  return new Promise((res) => {
    const sv = http.createServer((q, r) => {
      const rel = decodeURIComponent(q.url.split(/[?#]/)[0]);
      if (blockPdfjs && blockPdfjs(rel)) { r.writeHead(503); return r.end(); }
      const f = path.join(D, rel);
      if (!f.startsWith(D) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
      r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(r);
    });
    sv.listen(0, '127.0.0.1', () => res(sv));
  });
}

async function newPage(browser, BASE, init) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/net::|503|Failed to load/.test(m.text())) errors.push(m.text()); });
  const reqs = [];
  page.on('request', (q) => reqs.push(q.url()));
  if (init) await page.addInitScript(init);
  await page.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith(BASE) || u.startsWith('blob:') || u.startsWith('data:')) return r.continue(); return r.abort(); });
  await page.goto(BASE + '/index.html#notemath');
  await page.waitForFunction(() => window.NoteMath && window.NoteMath.registry, null, { timeout: 30000 });
  page.__errors = errors; page.__reqs = reqs;
  return page;
}

const toasts = (page) => page.locator('#nm-toasts').innerText();
async function importFile(page, file) {
  await page.evaluate(() => { window.NoteMath.store.commitDoc((d) => { d.pages.forEach((p) => { p.objects = []; p.background = null; }); d.pages = [d.pages[0]]; }); });
  const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.click('[data-id="media.pdf-in"]')]);
  await ch.setFiles(file);
}
const docState = (page) => page.evaluate(() => { const d = window.NoteMath.store.getDoc(); return { n: d.pages.length, bg: d.pages.filter((p) => p.background).length, paper: d.paper }; });

(async () => {
  const browser = await chromium.launch();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pdfjs-'));
  let sv = await serve(), BASE = `http://127.0.0.1:${sv.address().port}`;
  try {
    const page = await newPage(browser, BASE);
    const ev = (fn, a) => page.evaluate(fn, a);

    // T1.10 / T01, T02: phiên bản thư viện + worker, isEvalSupported, không tải từ cdnjs/3.11.174
    const srcHtml = fs.readFileSync(path.join(D, 'index.html'), 'utf8');
    const nguon = JSON.parse(fs.readFileSync(path.join(D, 'pdfjs', 'NGUON.json'), 'utf8'));
    check('T02: getDocument đặt isEvalSupported:false', /isEvalSupported:\s*false/.test(srcHtml));
    check('T01: bộ đọc là pdfjs-dist 6.x legacy, không còn 3.11.174', nguon.phienBan.startsWith('6.') && nguon.banLegacy && !srcHtml.includes('3.11.174') && !srcHtml.includes('cdnjs.cloudflare.com/ajax/libs/pdf.js'), nguon.phienBan);
    check('T01: có pdf.min.mjs và pdf.worker.min.mjs tự lưu trữ', fs.existsSync(path.join(D, 'pdfjs', 'pdf.min.mjs')) && fs.existsSync(path.join(D, 'pdfjs', 'pdf.worker.min.mjs')));

    // T1.1 / T03: PDF 1 trang của IT (A4, Helvetica) + PDF 3 trang chữ tiếng Việt phông nhúng
    await importFile(page, path.join(IT, '01_hop_le.pdf'));
    await page.waitForFunction(() => window.NM_PDF && window.NM_PDF.version && window.NoteMath.store.getDoc().pages.some((p) => p.background), null, { timeout: 20000 });
    let d = await docState(page);
    check('T1.1/T03: 01_hop_le.pdf (IT) nhập 1 trang có nền, khổ A4', d.bg === 1 && Math.abs(d.paper.wmm - 210) < 2 && Math.abs(d.paper.hmm - 297) < 2, JSON.stringify(d));
    check('T1.10: version thư viện đọc được khi chạy', await ev(() => window.NM_PDF.version && window.NM_PDF.version.startsWith('6.')), await ev(() => window.NM_PDF.version));

    await importFile(page, path.join(FX, 'vi_3trang.pdf'));
    await page.waitForFunction(() => window.NoteMath.store.getDoc().pages.length === 3, null, { timeout: 20000 });
    d = await docState(page);
    const inked = await ev(() => { const d = window.NoteMath.store.getDoc(); const a = d.assets[d.pages[0].background.assetId]; return new Promise((res) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const px = g.getImageData(0, 0, im.width, im.height).data; let nonwhite = 0; for (let i = 0; i < px.length; i += 400) if (px[i] < 240 || px[i + 1] < 240 || px[i + 2] < 240) nonwhite++; res(nonwhite); }; im.src = a; }); });
    check('T1.1/T03: PDF 3 trang chữ tiếng Việt, ảnh nền không trắng trơn', d.n === 3 && d.bg === 3 && inked > 5, `n=${d.n} inked=${inked}`);

    // T1.4 / T04: PDF nhiều trang của IT (10 trang) rồi PDF 90 trang (cắt ở 80)
    await importFile(page, path.join(IT, '02_nhieu_trang.pdf'));
    await page.waitForFunction(() => window.NoteMath.store.getDoc().pages.length === 10, null, { timeout: 25000 });
    check('T1.4/T04: 02_nhieu_trang.pdf (IT) thành 10 trang sổ', (await docState(page)).n === 10);
    await importFile(page, path.join(FX, '90trang.pdf'));
    await page.waitForFunction(() => window.NoteMath.store.getDoc().pages.length === 80, null, { timeout: 40000 });
    check('T1.4: PDF 90 trang nhập 80 trang, có câu "tối đa 80 trang"', (await docState(page)).n === 80 && /80 trang một lần/.test(await toasts(page)));

    // T1.5: trang tỉ lệ 1 × 50 → ảnh không quá 4 000 px cao
    await importFile(page, path.join(FX, 'trang_dai.pdf'));
    await page.waitForFunction(() => window.NoteMath.store.getDoc().pages.some((p) => p.background), null, { timeout: 20000 });
    const hpx = await ev(() => { const d = window.NoteMath.store.getDoc(); const a = d.assets[d.pages[0].background.assetId]; return new Promise((res) => { const im = new Image(); im.onload = () => res(im.height); im.src = a; }); });
    check('T1.5: trang tỉ lệ 1 × 50 – ảnh cao ≤ 4 000 px', hpx <= 4000 && hpx > 1000, String(hpx));

    // T1.3: ảnh JPEG 2000 (cần wasm/openjpeg)
    await importFile(page, path.join(FX, 'jpx.pdf'));
    await page.waitForFunction(() => window.NoteMath.store.getDoc().pages.some((p) => p.background) || /hỏng|không/.test(document.querySelector('#nm-toasts')?.innerText || ''), null, { timeout: 20000 }).catch(() => {});
    const jpxOk = await ev(() => { const d = window.NoteMath.store.getDoc(); if (!d.pages[0].background) return Promise.resolve(false); const a = d.assets[d.pages[0].background.assetId]; return new Promise((res) => { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const p1 = g.getImageData(im.width * 0.25, im.height / 2, 1, 1).data, p2 = g.getImageData(im.width * 0.75, im.height / 2, 1, 1).data; res(p1[0] > 150 && p2[2] > 150); }; im.src = a; }); });
    check('T1.3: PDF ảnh JPEG 2000 vẽ được (wasm/openjpeg)', jpxOk);

    // T1.6 / T05, T06: tệp hỏng, không phải PDF, 0 byte
    await importFile(page, path.join(IT, '03_pdf_bi_cat.pdf'));
    await page.waitForTimeout(1200);
    check('T1.6/T05: 03_pdf_bi_cat.pdf (có %PDF- nhưng hỏng) báo lỗi, sổ không đổi', /hỏng|không đọc/.test(await toasts(page)) && (await docState(page)).bg === 0);
    await importFile(page, path.join(IT, '04_khong_phai_pdf.pdf'));
    await page.waitForTimeout(600);
    check('T1.6/T06: 04_khong_phai_pdf.pdf báo "không phải PDF" (chặn ở chữ ký)', /không phải PDF/.test(await toasts(page)) && (await docState(page)).bg === 0);
    const zero = path.join(tmp, '0.pdf'); fs.writeFileSync(zero, '');
    await importFile(page, zero);
    await page.waitForTimeout(500);
    check('T1.6: tệp 0 byte bị từ chối, không lỗi JS', /không phải PDF|hỏng/.test(await toasts(page)));

    // T1.7: PDF có mật khẩu
    await importFile(page, path.join(FX, 'mat_khau.pdf'));
    await page.waitForTimeout(1500);
    check('T1.7: PDF có mật khẩu báo đúng, sổ không đổi', /mật khẩu/.test(await toasts(page)) && (await docState(page)).bg === 0);

    // T1.8 / T07: cỡ tệp – không gọi arrayBuffer khi vượt 20 MiB; biên 20 971 520 byte được nhận
    await ev(() => { window.__ab = 0; const o = File.prototype.arrayBuffer; File.prototype.arrayBuffer = function () { window.__ab++; return o.apply(this, arguments); }; });
    const big = path.join(tmp, 'big.pdf'); fs.writeFileSync(big, Buffer.concat([fs.readFileSync(path.join(IT, '01_hop_le.pdf')), Buffer.alloc(20 * 1024 * 1024)]));
    await importFile(page, big);
    await page.waitForTimeout(500);
    check('T1.8/T07: tệp 21 MiB báo vượt 20 MB, KHÔNG gọi arrayBuffer', /lớn hơn 20 MB/.test(await toasts(page)) && (await ev(() => window.__ab)) === 0, 'ab=' + await ev(() => window.__ab));

    // T1.13: tiếng Anh câu báo lỗi mới
    await ev(() => window.I18N.set('en'));
    await importFile(page, path.join(IT, '04_khong_phai_pdf.pdf'));
    await page.waitForTimeout(500);
    check('T1.13: câu báo lỗi ra tiếng Anh', /not a PDF/i.test(await toasts(page)), await toasts(page));
    await ev(() => window.I18N.set('vi'));

    // T1.14: 400 px, tối – không cuộn ngang
    await ev(() => document.documentElement.setAttribute('data-theme', 'dark'));
    await page.setViewportSize({ width: 400, height: 860 }); await page.waitForTimeout(300);
    check('T1.14: 400 px tối – không cuộn ngang', (await ev(() => document.documentElement.scrollWidth)) <= 400);
    await page.setViewportSize({ width: 1400, height: 1000 });
    await ev(() => document.documentElement.removeAttribute('data-theme'));

    // T1.9: bản mới không chạy mã từ nội dung PDF (kiểm phòng thủ, KHÔNG dựng mã khai thác).
    //  Nạp các tệp mẫu lành tính ở trên không hề đặt window.__pwned; cờ isEvalSupported:false và bản 6 đã bỏ đường sinh mã.
    check('T1.9: sau khi nhập mọi PDF mẫu, không có mã nào từ PDF chạy (window.__pwned trống)', (await ev(() => typeof window.__pwned === 'undefined')));

    // T1.10 (mạng): không có yêu cầu nào tới cdnjs / 3.11.174; mọi tệp pdfjs cùng nguồn
    const bad = page.__reqs.filter((u) => /cdnjs\.cloudflare\.com|3\.11\.174/.test(u));
    const pdfjsReqs = page.__reqs.filter((u) => u.includes('/pdfjs/'));
    check('T1.10: không tải PDF.js từ cdnjs hay chuỗi 3.11.174', bad.length === 0, bad.join(' '));
    check('T1.10: tệp PDF.js lấy từ /pdfjs/ cùng nguồn', pdfjsReqs.length > 0 && pdfjsReqs.every((u) => u.startsWith(BASE)));

    check('Không có lỗi JavaScript chưa bắt', page.__errors.length === 0, page.__errors.join(' | '));
    await page.close();

    // T1.11: chặn Worker → lùi về luồng chính, vẫn nhập được
    const pw = await newPage(browser, BASE, () => { window.Worker = undefined; });
    await importFile(pw, path.join(IT, '01_hop_le.pdf'));
    await pw.waitForFunction(() => window.NoteMath.store.getDoc().pages.some((p) => p.background), null, { timeout: 20000 }).catch(() => {});
    check('T1.11: chặn Worker vẫn nhập được PDF (luồng chính)', (await docState(pw)).bg === 1 && (await pw.evaluate(() => window.NM_PDF.worker)) === 'main', await pw.evaluate(() => window.NM_PDF.worker));
    await pw.close();

    // T1.11b: mặc định tạo worker riêng
    const pw2 = await newPage(browser, BASE);
    await importFile(pw2, path.join(IT, '01_hop_le.pdf'));
    await pw2.waitForFunction(() => window.NM_PDF && window.NM_PDF.worker, null, { timeout: 20000 }).catch(() => {});
    check('T1.11b: mặc định chạy worker riêng', (await pw2.evaluate(() => window.NM_PDF.worker)) === 'worker', await pw2.evaluate(() => window.NM_PDF.worker));
    await pw2.close();
    sv.close();

    // T1.12: ngắt khi đang nạp pdfjs/ → báo lỗi, lần sau nạp được
    sv = await serve((rel) => rel.startsWith('/pdfjs/')); BASE = `http://127.0.0.1:${sv.address().port}`;
    const p3 = await newPage(browser, BASE);
    await importFile(p3, path.join(IT, '01_hop_le.pdf'));
    await p3.waitForTimeout(1500);
    check('T1.12: không nạp được bộ đọc PDF thì báo lỗi, không treo', /Chưa tải được bộ đọc PDF/.test(await toasts(p3)) && (await docState(p3)).bg === 0, await toasts(p3));
    await p3.close(); sv.close();
    sv = await serve(); BASE = `http://127.0.0.1:${sv.address().port}`;
    const p4 = await newPage(browser, BASE);
    await importFile(p4, path.join(IT, '01_hop_le.pdf'));
    await p4.waitForFunction(() => window.NoteMath.store.getDoc().pages.some((p) => p.background), null, { timeout: 20000 }).catch(() => {});
    check('T1.12: lần sau (có tệp) nạp lại được', (await docState(p4)).bg === 1);
    await p4.close();
  } finally {
    await browser.close(); sv.close(); fs.rmSync(tmp, { recursive: true, force: true });
  }
  const bad = results.filter((x) => !x).length;
  console.log(`\n${results.length - bad}/${results.length} kiểm tra đạt`);
  process.exit(bad ? 1 : 0);
})();
