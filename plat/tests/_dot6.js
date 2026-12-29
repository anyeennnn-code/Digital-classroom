// Dùng chung cho t_notemath_moi.js, t_soande_moi.js, t_video_moi.js: máy chủ http cho dist/, mở trang giao diện mới / cũ, chạy mục song song.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), D = path.resolve('dist');
const KIEU = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.mjs': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
module.exports = async (muc) => {
  const sv = http.createServer((q, r) => { const f = path.join(D, decodeURIComponent(q.url.split(/[?#]/)[0])); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': KIEU[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : b); }); });
  await new Promise((ok) => sv.listen(0, ok)); const U = 'http://127.0.0.1:' + sv.address().port, b = await chromium.launch(), chi = process.argv.slice(2); let tong = 0, dat = 0;
  const chay = async ([ten, fn]) => { const ra = [], loi = [], ds = [];
    const ck = (n, ok, d = '') => { tong++; if (ok) dat++; ra.push(`${ok ? '✔' : '✘'} ${n}${d !== '' && !ok ? ' — ' + (typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 500) : ''}`); };
    const mo = async (o = {}) => { const c = await b.newContext({ viewport: { width: o.w || 1366, height: o.h || 768 }, colorScheme: o.toi ? 'dark' : 'light', hasTouch: !!o.cham, acceptDownloads: true }); ds.push(c); c.setDefaultTimeout(8000); const p = await c.newPage(); p.on('pageerror', (e) => loi.push(e.message)); p.tai = []; p.on('request', (r) => p.tai.push(r.url()));
      await p.addInitScript((en) => { if (en) localStorage.setItem('phs.lang', '"en"'); }, !!o.en); if (o.init) await p.addInitScript(o.init); await p.route(/^https:/, (r) => r.abort()); await p.goto(U + (o.cu ? '/cu.html' : '/moi.html') + o.hash); await p.waitForTimeout(o.cho || 900); return p; };
    try { await fn(ck, mo); } catch (e) { ck('Chạy hết mục', false, e.message); }
    ck('Không lỗi JavaScript', !loi.length, loi.slice(0, 3).join(' | ')); for (const c of ds) await c.close(); console.log('== ' + ten + '\n' + ra.join('\n')); };
  const M = Object.entries(muc).filter(([k]) => !chi.length || chi.includes(k)); for (let i = 0; i < M.length; i += 4) await Promise.all(M.slice(i, i + 4).map(chay));
  await b.close(); sv.close(); console.log(`\n${dat}/${tong} đạt`); process.exit(dat === tong ? 0 : 1); };
/** Chữ còn tiếng Việt đang hiện trong vùng (giao diện English). */
module.exports.conViet = (p, q, bo = '') => p.evaluate(([q, bo]) => { const ra = [], V = /[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/i; document.querySelectorAll(q).forEach((g) => { const w = document.createTreeWalker(g, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const e = w.currentNode.parentElement; if (e.closest('style,script') || (bo && e.closest(bo)) || !e.getClientRects().length) continue; if (V.test(w.currentNode.data)) ra.push(w.currentNode.data.trim().slice(0, 60)); }
  g.querySelectorAll('[aria-label],[title],[placeholder],[data-s]').forEach((e) => { if (!e.getClientRects().length || (bo && e.closest(bo))) return; ['aria-label', 'title', 'placeholder', 'data-s'].forEach((a) => { const v = e.getAttribute(a); if (v && V.test(v)) ra.push(a + ': ' + v.slice(0, 60)); }); }); }); return [...new Set(ra)]; }, [q, bo]);
module.exports.tran = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
