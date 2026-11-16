const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const SP = '/tmp/claude-0/-home-user/1149f6c2-e9c0-5b2c-bd62-1b3c089a3ae2/scratchpad', OUT = SP + '/guide/img', D = '/home/user/digital-classroom/plat/dist';
const MJ = SP + '/mj/x/package/es5/tex-svg-full.js', JSX = SP + '/jsx/x/package/distrib/jsxgraphcore.js';
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
let base = '';
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(D, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  let body = fs.readFileSync(f); if (u === '/emu/fx580vnx/index.html') body = body.toString().replace(/name="bitex-export-origins" content="[^"]*"/, `name="bitex-export-origins" content="${base.slice(0, -1)}"`);
  r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(body); });
const info = {};
(async () => {
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); base = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch();
  const open = async (hash, vp = { width: 1440, height: 900 }) => { const ctx = await b.newContext({ viewport: vp, deviceScaleFactor: 1.5 }); const p = await ctx.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
    await p.route('**/*', (r) => { const u = r.request().url();
      if (u.startsWith(base) || /^(data|blob):/.test(u)) return r.continue();
      if (/mathjax/i.test(u)) return r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(MJ) });
      if (/jsxgraph/i.test(u)) return r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(JSX) });
      return r.abort(); });
    await p.goto(base + 'index.html#' + hash); await p.waitForTimeout(1800); return p; };
  const shot = (p, name, clip) => p.screenshot({ path: OUT + '/' + name + '.jpg', type: 'jpeg', quality: 82, ...(clip ? { clip } : {}) });
  const tp = async (p, sel = '#tpFrame') => { for (let i = 0; i < 40; i++) { const h = await p.$(sel); const f = h && await h.contentFrame(); if (f && await f.$('#t-graph').catch(() => null)) return f; await p.waitForTimeout(200); } return null; };

  // NoteMath
  let p = await open('notemath');
  info.nmGroups = await p.evaluate(() => [...document.querySelectorAll('#v-notemath [data-group], #v-notemath .nm-group-label, #v-notemath .tb-label')].map((e) => e.textContent.trim()).filter(Boolean).slice(0, 40));
  info.nmButtons = await p.evaluate(() => [...document.querySelectorAll('#v-notemath [data-id]')].map((e) => e.dataset.id + '=' + (e.title || e.getAttribute('aria-label') || e.textContent.trim())).slice(0, 120));
  await p.click('[data-id="notebook.sample"]').catch(() => {}); await p.waitForTimeout(4000);
  await shot(p, '02-notemath');
  await p.click('[data-id="formula.dock-toan"]').catch(() => {}); await p.waitForTimeout(2500);
  await shot(p, '03-notemath-dock');
  await p.context().close();

  // Soạn đề
  p = await open('soan-de'); await p.waitForSelector('#dePages .de-page');
  const sample = fs.readFileSync('/home/user/digital-classroom/plat/tests/fixtures/de-mau-2025.txt', 'utf8');
  await p.click('.de-p .de-f'); await p.evaluate((t) => { const el = document.querySelector('.de-p .de-f'); el.focus(); const dt = new DataTransfer(); dt.setData('text/plain', t); el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); }, sample); await p.waitForTimeout(3500);
  info.deButtons = await p.evaluate(() => [...document.querySelectorAll('#v-soan-de button')].filter((b) => b.offsetParent).map((b) => (b.textContent.trim() || b.title)).filter(Boolean).slice(0, 60));
  await shot(p, '04-soande');
  await p.context().close();

  // Thí nghiệm ảo
  p = await open('thi-nghiem');
  info.tnBench = await p.evaluate(() => [...document.querySelectorAll('#bdBench button, #bdBench [role=tab]')].map((e) => e.textContent.trim()));
  info.tnLeft = await p.evaluate(() => [...document.querySelectorAll('#v-thi-nghiem .seg button')].map((e) => e.textContent.trim()));
  const ti = await p.evaluate(() => BENCH.def('ly').templates.findIndex((t) => /khúc xạ|Ohm|định luật Ôm/i.test(t[0])));
  await p.evaluate((i) => BENCH.loadTpl(Math.max(0, i)), ti); await p.waitForTimeout(1200);
  await shot(p, '05-thinghiem');
  await p.context().close();

  // STEM
  p = await open('stem');
  info.stemTabs = await p.evaluate(() => [...document.querySelectorAll('#stemTab button')].map((e) => e.textContent.trim()));
  await p.waitForTimeout(500); await shot(p, '06-stem');
  await p.evaluate(() => { const b = [...document.querySelectorAll('#stemTab button')].find((x) => /Dự án/.test(x.textContent)); b && b.click(); }); await p.waitForTimeout(800);
  await shot(p, '07-stem-duan');
  await p.context().close();

  // ToánPad
  p = await open('toan'); let f = await tp(p);
  info.tpTabs = await f.evaluate(() => [...document.querySelectorAll('.tabs .tab')].map((e) => e.textContent.trim()));
  await f.evaluate(() => document.querySelector('.tab[data-tab=graph]').click()); await p.waitForTimeout(1500);
  await shot(p, '08-toanpad-dothi');
  await f.evaluate(() => document.querySelector('.tab[data-tab=solid]').click()); await p.waitForTimeout(800);
  await f.evaluate(() => { const s = document.querySelector('#solidKind, #solidSel, select'); }); await p.waitForTimeout(500);
  await shot(p, '09-toanpad-khonggian');
  await p.context().close();

  // Giả lập máy tính + Cách sửa lỗi
  p = await open('may-tinh'); let ef = null;
  for (let i = 0; i < 60 && !ef; i++) { ef = p.frame({ url: /emu\/fx580vnx\/index\.html/ }); if (ef && !(await ef.$('.key[data-digit="7"]').catch(() => null))) ef = null; await p.waitForTimeout(150); }
  await ef.evaluate(() => { engine.inputDigit('3'); engine.inputNegative(); engine.inputDigit('5'); }); await ef.$eval('.key[data-action="equals"]', (e) => e.click()); await p.waitForTimeout(200);
  await p.click('#emuFixBtn'); await p.waitForTimeout(800);
  await shot(p, '10-maytinh');
  await p.context().close();

  // Video
  p = await open('bai-mau'); await shot(p, '11-video'); info.videoHash = await p.evaluate(() => location.hash);
  await p.context().close();
  // AI
  p = await open('ai'); await p.evaluate(() => { const b = [...document.querySelectorAll('#v-ai button')].find((x) => /Nạp bài làm mẫu/.test(x.textContent)); b && b.click(); }); await p.waitForTimeout(600);
  await shot(p, '12-ai'); info.aiHash = await p.evaluate(() => location.hash);
  await p.context().close();
  // Phiếu
  p = await open('phieu'); await shot(p, '13-phieu'); info.sheetHash = await p.evaluate(() => location.hash);
  info.sheetList = await p.evaluate(() => [...document.querySelectorAll('#v-phieu .simbar button, .simbar button')].map((e) => e.textContent.trim()).slice(0, 20));
  await p.context().close();

  // Điện thoại
  p = await open('notemath', { width: 400, height: 820 }); await p.click('#menuBtn').catch(() => {}); await p.waitForTimeout(500);
  await shot(p, '14-dienthoai');
  info.nav = await p.evaluate(() => [...document.querySelectorAll('nav#side a[data-v]')].map((a) => a.dataset.v + '=' + a.textContent.trim()));
  await p.context().close();
  await b.close(); srv.close(); fs.writeFileSync(SP + '/guide/info.json', JSON.stringify(info, null, 1)); console.log('done');
})().catch((e) => { console.error(e); process.exit(1); });
