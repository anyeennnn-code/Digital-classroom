// Bảo mật (phiên bản 121): chống XSS và clickjacking – thử tấn công chính trang.
// 1. Hàm esc thoát đủ & < > " '.
// 2. Công thức không tạo được liên kết / thuộc tính chạy mã: \href{javascript:…}, \class, \style, \cssId, \bbox[url(…)] ở Soạn đề và ô xem trước công thức NoteMath
//    (gói html của TeX đã gỡ + bước gỡ liên kết, on…, url(…) sau khi vẽ); công thức thường vẫn vẽ đúng. Cần MathJax: có mạng (cdnjs) hoặc MATHJAX_FILE=<tex-svg-full.js của mathjax@3.2.2>.
// 3. Tệp người khác gửi có mọi chuỗi bị thay bằng mã độc (đề .phsde, sổ .nmath, bài thí nghiệm đã lưu có kịch bản, tệp phân tử): mở xong, tải lại trang – không mã nào chạy, không phần tử nguy hiểm.
// 4. Trang lạ (khác địa chỉ) nhúng index.html, toanpad.html: trang ẩn nội dung, chỉ hiện liên kết mở thẻ mới; trang chính nhúng ToánPad vẫn bình thường.
// 5. ToánPad chỉ nhận lệnh từ trang đã nhúng nó: cửa sổ khác gửi lệnh thì bỏ qua.
// Chạy trong thư mục plat sau khi dựng: node tests/t_baomat.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const results = []; let skipped = 0;
const check = (name, pass, detail = '') => { results.push(pass); console.log(`${pass ? '✔' : '✘'} ${name}${detail && !pass ? ' — ' + detail : ''}`); };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.ttf': 'font/ttf' };
const root = path.resolve('dist');
const serve = () => http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const MJ = process.env.MATHJAX_FILE && fs.existsSync(process.env.MATHJAX_FILE) ? process.env.MATHJAX_FILE : null;
const PAY = `XSS"'><img src=x onerror=__x('img')><svg onload=__x('svg')></svg><a href="javascript:__x('href')">L</a><script>__x('script')</script>' onfocus='__x(\`attr\`)' autofocus x='`;
const TEX = `\\href{javascript:__x('texhref')}{XSS} \\class{x" onmouseover="__x('texclass')}{a} \\style{background:url(javascript:__x('texstyle'))}{b} \\bbox[background:url(javascript:__x('bbox'))]{c}`;
/* từng công thức tấn công riêng (không dùng __ vì TeX báo lỗi chỉ số dưới kép và chỉ hiện chữ) */
const TEXS = ["\\href{javascript:alert(1)}{XSS}", '\\class{x" onmouseover="alert(1)}{a}', '\\style{background:url(javascript:alert(1))}{b}', '\\bbox[background:url(javascript:alert(1))]{c}', '\\cssId{x}{d}'];
const SKIP = new Set(['format', 'kind', 'type', 't', 'k', 'tool', 'app', 'subj', 'bench', 'id', 'v', 'version', 'mode', 'geom', 'el', 'pageId', 'docId', 'assetId', 'shape', 'align', 'variant', 'layout', 'status', 'numbering', 'ref', 'size', 'orientation', 'pen', 'style', 'font', 'color', 'fill', 'stroke', 'dash', 'lc', 'bg']);
function mutate(o, n = { i: 0 }) { if (Array.isArray(o)) return o.map((x) => mutate(x, n));
  if (o && typeof o === 'object') { const r = {}; for (const k of Object.keys(o)) { const v = o[k];
      if (typeof v === 'string' && !SKIP.has(k)) r[k] = /^(tex|latex|formula)$/i.test(k) ? TEX : /^(src|url|href|link)$/i.test(k) ? ((n.i++ % 2) ? `javascript:__x('src')` : `x" onerror="__x('srcattr')`) : /^data:/.test(v) ? v : PAY;
      else r[k] = mutate(v, n); } return r; }
  return o; }
/* phần tử nguy hiểm: thuộc tính on… gọi __x, href / src javascript:, script chứa __x, style url(javascript:) – cả trong khung cùng nguồn */
const SCAN = () => { const hits = []; const walk = (doc, where) => { doc.querySelectorAll('*').forEach((el) => {
      for (const a of el.attributes) { const n = a.name.toLowerCase(), v = a.value || '';
        if (n.startsWith('on') && /__x\(/.test(v)) hits.push(where + ' ' + el.tagName + '[' + n + ']');
        if (/^(href|src|xlink:href|action|formaction|data)$/.test(n) && /^\s*javascript:/i.test(v)) hits.push(where + ' ' + el.tagName + '[' + n + ']'); }
      if (el.tagName === 'SCRIPT' && /__x\(/.test(el.textContent)) hits.push(where + ' SCRIPT');
      if (/url\(\s*['"]?javascript:/i.test(el.getAttribute('style') || '')) hits.push(where + ' ' + el.tagName + '[style]'); });
    doc.querySelectorAll('iframe').forEach((f, i) => { try { if (f.contentDocument) walk(f.contentDocument, where + '>iframe#' + (f.id || i)); } catch (e) {} }); };
  walk(document, 'top'); return [...new Set(hits)]; };

(async () => {
  const s1 = serve(), s2 = http.createServer();
  await new Promise((ok) => s1.listen(0, '127.0.0.1', ok)); const base = `http://127.0.0.1:${s1.address().port}/`;
  s2.on('request', (q, r) => { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); r.end(`<!doctype html><h1>Trang lạ</h1><iframe id="app" src="${base}index.html" width="700" height="400"></iframe><iframe id="tp" src="${base}toanpad.html" width="700" height="400"></iframe>`); });
  await new Promise((ok) => s2.listen(0, 'localhost', ok)); const evil = `http://localhost:${s2.address().port}/`;
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'baomat-'));
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  if (MJ) await ctx.route(/cdnjs\.cloudflare\.com\/ajax\/libs\/mathjax\/3\.2\.2\/es5\/tex-svg-full\.js/, (r) => r.fulfill({ path: MJ, contentType: 'text/javascript' }));
  await ctx.addInitScript(() => { window.__xssRun = []; window.__x = (k) => { try { (window.top.__xssRun || window.__xssRun).push(k); } catch (e) { window.__xssRun.push(k); } };
    try { localStorage.setItem('phs.tour.seen', JSON.stringify({ notemath: 1, 'soan-de': 1, 'mo-phong': 1, 'phan-tu': 1, 'thi-nghiem': 1, stem: 1, toan: 1, video: 1, 'may-tinh': 1 })); localStorage.setItem('phs.fb.seen', 'true'); } catch (e) {} });
  const p = await ctx.newPage(); const perr = []; p.on('pageerror', (e) => perr.push(String(e).slice(0, 160))); p.on('dialog', (d) => d.dismiss().catch(() => {}));
  const go = async (h) => { await p.evaluate((h) => { location.hash = h; }, h); await p.waitForTimeout(1300); };
  await p.goto(base + 'index.html#notemath'); await p.waitForTimeout(2500);

  // 1. esc
  check('esc thoát đủ & < > " \' (thuộc tính nháy đơn cũng an toàn)', await p.evaluate(() => esc(`&<>"'`) === '&amp;&lt;&gt;&quot;&#39;'));

  // 2. công thức
  const mjOK = await p.evaluate(() => DE.math.load().then(() => true).catch(() => false));
  if (!mjOK) { skipped++; console.log('  (chưa chạy phần công thức: không tải được MathJax – đặt MATHJAX_FILE)'); }
  else {
    const r = await p.evaluate(async ([TEX, TEXS]) => { const out = {};
      /* từng lệnh một; nguy hiểm = thẻ a, thuộc tính on…, href / xlink:href, style có url( (chữ LaTeX hiện thành chữ thường thì không tính) */
      const danger = (root) => [root, ...root.querySelectorAll('*')].some((x) => x.tagName.toLowerCase() === 'a' || [...x.attributes].some((at) => /^on/i.test(at.name) || /^(xlink:)?href$/i.test(at.name) || (at.name === 'style' && /url\(/i.test(at.value))));
      out.de = {}; for (const t of TEXS) { const el = document.createElement('span'); el.dataset.tex = t; document.body.appendChild(el); await DE.math.render(el); out.de[t.slice(0, 8)] = { svg: !!el.querySelector('svg'), bad: danger(el) }; el.remove(); }
      const raw = window.MathJax.tex2svg(TEX, { display: false }).querySelector('svg'); out.lop1 = { a: raw.querySelectorAll('a').length, js: /javascript:/.test(raw.outerHTML.replace(/<[^>]*data-c[^>]*>/g, '')) };
      out.clean = (() => { const s = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" onload="x()"><a href="javascript:x()"><g style="fill:url(javascript:x())" onclick="x()"><text>t</text></g></a><foreignObject><b>x</b></foreignObject></svg>', 'image/svg+xml').documentElement;
        const c = DE.math.cleanSvg(document.importNode(s, true)); return { a: c.querySelectorAll('a').length, on: /on(load|click)=/.test(c.outerHTML), url: /url\(/.test(c.outerHTML), fo: c.querySelectorAll('foreignObject').length, text: c.textContent.includes('t') }; })();
      const ok = {}; for (const [k, t] of Object.entries({ phanso: '\\frac{-b\\pm\\sqrt{\\Delta}}{2a}', mau: '\\color{red}{x^2}', hoa: '\\ce{2H2 + O2 -> 2H2O}', mt: '\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}', vec: '\\overrightarrow{AB}' })) { const s = window.MathJax.tex2svg(t, { display: false }).querySelector('svg'); ok[k] = !!s && !s.querySelector('[data-mjx-error]') && s.querySelectorAll('use,path,text').length > 0; }
      out.ok = ok; return out; }, [TEX, TEXS]);
    check('Soạn đề: công thức \\href / \\class / \\style / \\bbox vẽ ra hình nhưng không có liên kết, thuộc tính chạy mã, url(…)', Object.values(r.de).every((x) => x.svg && !x.bad), JSON.stringify(r.de));
    check('Lớp 1 (gói html của TeX đã gỡ): MathJax tự nó không vẽ ra liên kết', r.lop1.a === 0, JSON.stringify(r.lop1));
    check('Lớp 2 (cleanSvg): gỡ liên kết, on…, url(…), foreignObject, giữ chữ', r.clean.a === 0 && !r.clean.on && !r.clean.url && r.clean.fo === 0 && r.clean.text, JSON.stringify(r.clean));
    check('Công thức thường vẫn vẽ đúng (phân số, màu, \\ce, ma trận, vectơ)', Object.values(r.ok).every(Boolean), JSON.stringify(r.ok));
    // NoteMath: ô xem trước công thức
    await go('notemath'); await p.keyboard.press('Escape');
    await p.evaluate(() => { const b = document.querySelector('[data-id="formula.formula"]'); if (b) b.click(); }); await p.waitForTimeout(600);
    const cv = await p.$('#nm-canvas'); if (cv) { const bb = await cv.boundingBox(); await p.mouse.click(bb.x + 220, bb.y + 220); await p.waitForTimeout(800); }
    const ta = await p.$('textarea.fx-tex');
    if (!ta) check('NoteMath: mở được ô soạn công thức', false);
    else { await ta.fill(TEXS[0]); await ta.dispatchEvent('input'); await p.waitForTimeout(2500);
      const pv = await p.evaluate(() => { const box = document.querySelector('.fx-compose'); const l = box && box.querySelector('a'); return { a: !!l, svg: !!(box && box.querySelector('svg')) }; });
      const lk = await p.$('.fx-compose svg'); if (lk) await lk.click({ force: true }); await p.waitForTimeout(400);
      check('NoteMath: ô xem trước công thức \\href không có liên kết, bấm vào không chạy mã', pv.svg && !pv.a && (await p.evaluate(() => window.__xssRun.length)) === 0, JSON.stringify(pv)); }
  }

  // 3. tệp do người khác gửi
  const before = await p.evaluate(() => window.__xssRun.length);
  await go('notemath');
  const sample = await p.evaluate(() => JSON.parse(JSON.stringify(NM.req('modules/notebook/mau').buildSample())));
  const nm = mutate(sample); nm.format = sample.format;
  const nOpen = await p.evaluate((txt) => { const d = NM.req('modules/notebook/logic').parseDoc(txt); window.NOTEMATH.app.registry.commands.execute('openDoc', d); return d.pages.length; }, JSON.stringify(nm)).catch((e) => 'lỗi ' + e.message);
  await p.waitForTimeout(1500);
  await go('soan-de');
  const fx = fs.readFileSync(path.resolve('tests/fixtures/de-mau-2025.txt'), 'utf8');
  const doc = await p.evaluate((txt) => { const d = DE_LOGIC.newDoc('Mẫu'); d.blocks = DE_LOGIC.parsePasted(txt); return JSON.parse(JSON.stringify(d)); }, fx);
  const de = mutate(doc); de.format = doc.format; const q1 = de.blocks.find((x) => x.kind === 'question'); if (q1 && Array.isArray(q1.stem)) q1.stem.push({ t: 'math', tex: TEX, display: false });
  fs.writeFileSync(path.join(tmp, 'de.phsde'), JSON.stringify(de)); await p.setInputFiles('#deFile', path.join(tmp, 'de.phsde')); await p.waitForTimeout(3000);
  await go('thi-nghiem'); await p.evaluate(() => { const b = document.querySelector('#bdSubj [data-k="hoa"]'); if (b) b.click(); }); await p.waitForTimeout(1200);
  /* nút Kịch bản đã bỏ (27/12/2026) nên không còn đường mở tệp .json; bài đã lưu trên máy vẫn có thể mang kịch bản cũ, khung Quy trình phải thoát mọi chuỗi của nó */
  const kbOpen = await p.evaluate((PAY) => { const D = BENCH.def('hoa'); BENCH.loadTpl(D.templates.findIndex((t) => t[2] === 'td')); const s = BENCH.S(); s.x.kb_td = { app: 'phs-kich-ban-thi-nghiem', v: 1, subj: 'hoa', bench: 'td', n: PAY, tpl: PAY, allow: [], ppe: true, steps: [PAY, PAY], check: [PAY], gates: [{ after: 0, q: PAY, o: [PAY, PAY], a: 0 }], ans: { l: PAY, u: PAY, val: 1, tol: 2 } }; s.x.title_td = PAY; BENCH.change(); BENCH.save(); const f = document.getElementById('bdFlow'), b = f && f.querySelector('[data-lfs="0"]'); if (b) b.click(); return !!f && f.querySelectorAll('.lf-steps li').length === 2; }, PAY); await p.waitForTimeout(600);
  await go('phan-tu');
  fs.writeFileSync(path.join(tmp, 'a.phantu.json'), JSON.stringify({ v: 1, kind: 'phantu', name: PAY, lib: null, mol: { atoms: [['C', 0, 0, 0, 0], ['O', 1.2, 0, 0, 0]], bonds: [[0, 1, 2, 0]] } }));
  fs.writeFileSync(path.join(tmp, 'b.phantu.json'), JSON.stringify({ v: 1, kind: 'phantu', name: PAY, complex: { geom: PAY, center: PAY, ligands: [PAY] }, crystal: { type: PAY, n: 1 } }));
  await p.setInputFiles('#ptFile', path.join(tmp, 'a.phantu.json')); await p.waitForTimeout(1200); await p.setInputFiles('#ptFile', path.join(tmp, 'b.phantu.json')); await p.waitForTimeout(1200);
  let hits = await p.evaluate(SCAN), ran = await p.evaluate((n) => window.__xssRun.slice(n), before);
  check('Mở tệp độc (sổ .nmath ' + nOpen + ' trang, đề .phsde, bài thí nghiệm đã lưu có kịch bản' + (kbOpen ? '' : ' – không mở được') + ', 2 tệp phân tử): không mã nào chạy, không phần tử nguy hiểm', kbOpen && typeof nOpen === 'number' && !ran.length && !hits.length, JSON.stringify({ ran, hits }));
  await p.reload(); await p.waitForTimeout(2500); hits = [];
  for (const v of ['notemath', 'soan-de', 'thi-nghiem', 'phan-tu', 'mo-phong', 'toan', 'video']) { await go(v); hits.push(...(await p.evaluate(SCAN)).map((h) => v + ': ' + h)); }
  ran = await p.evaluate(() => window.__xssRun.slice());
  check('Tải lại trang, mở lại các phân hệ: không có XSS lưu trữ', !ran.length && !hits.length, JSON.stringify({ ran, hits }));

  // 4. clickjacking
  const e = await ctx.newPage(); await e.goto(evil); await e.waitForTimeout(3500);
  const fr = async (id) => { const f = await (await e.$('#' + id)).contentFrame(); return f.evaluate(() => ({ framed: window.PHS_FRAMED === true, txt: document.body.innerText.trim().slice(0, 200), shown: [...document.body.children].filter((x) => x.id !== 'phsFramed' && getComputedStyle(x).display !== 'none' && x.offsetHeight > 0).length, link: !!document.querySelector('#phsFramed a[target=_blank]') })); };
  const fa = await fr('app'), ft = await fr('tp');
  check('Trang lạ nhúng index.html: ẩn hết nội dung, chỉ hiện dòng báo và liên kết mở thẻ mới', fa.framed && fa.shown === 0 && fa.link && /không được phép/.test(fa.txt), JSON.stringify(fa));
  check('Trang lạ nhúng toanpad.html: ẩn hết nội dung, chỉ hiện dòng báo', ft.framed && ft.shown === 0 && ft.link, JSON.stringify(ft));
  await e.close();
  await go('toan'); await p.waitForTimeout(1500);
  const own = await p.evaluate(() => { const f = document.getElementById('tpFrame'); const w = f && f.contentWindow; return w ? { framed: w.PHS_FRAMED, tabs: w.document.querySelectorAll('.tabs button, .tabs [role=tab]').length } : null; });
  check('Trang chính (cùng địa chỉ) nhúng ToánPad bình thường', own && own.framed === false && own.tabs > 0, JSON.stringify(own));
  check('Trang không bị nhúng: PHS_FRAMED = false', (await p.evaluate(() => window.PHS_FRAMED)) === false);

  // 5. ToánPad chỉ nhận lệnh từ trang đã nhúng nó
  const tp = await p.evaluate(async () => { const w = window.open('toanpad.html#do-thi', '_blank'); await new Promise((r) => setTimeout(r, 3000)); const has = (s) => w.document.body.innerHTML.includes(s);
    w.postMessage({ toanpad: 'graph', expr: 'x^7+3' }, '*'); await new Promise((r) => setTimeout(r, 1000)); const ngoai = has('x^7+3');
    w.eval("window.postMessage({ toanpad: 'graph', expr: 'x^5+2' }, '*')"); await new Promise((r) => setTimeout(r, 1000)); const chinh = has('x^5+2'); w.close(); return { ngoai, chinh }; });
  check('ToánPad mở riêng: bỏ qua lệnh từ cửa sổ khác, vẫn nhận lệnh của chính nó', !tp.ngoai && tp.chinh, JSON.stringify(tp));
  await go('toan'); await p.evaluate(() => document.getElementById('tpFrame').contentWindow.postMessage({ toanpad: 'graph', expr: 'x^3+4' }, '*')); await p.waitForTimeout(1200);
  check('ToánPad trong trang chính vẫn nhận lệnh từ trang chính', await p.evaluate(() => document.getElementById('tpFrame').contentDocument.body.innerHTML.includes('x^3+4')));

  check('Không có lỗi trang', !perr.length, perr.join(' | '));
  await b.close(); s1.close(); s2.close();
  const ok = results.filter(Boolean).length; console.log(`\n${ok}/${results.length} kiểm tra đạt` + (skipped ? ` (${skipped} phần chưa chạy được)` : ''));
  process.exit(ok === results.length ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
