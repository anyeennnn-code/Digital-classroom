// Quét giao diện tiếng Anh: mở mọi phân hệ, mọi mục Mô phỏng, mọi bài Thí nghiệm ảo, STEM (THCS, THPT), các chế độ Cấu trúc phân tử,
// các thẻ ToánPad; gom chữ còn dấu tiếng Việt (chữ, placeholder, title, aria-label, alt) – trừ ô người dùng nhập, khung bản giả lập BITEX.
// Chạy trong plat: node tests/t_en_quet.js [tệp kết quả .json]  (in số câu còn tiếng Việt theo phân hệ; mã thoát 0)
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
const OUT = process.argv[2] || 'dist/en_con_sot.json';
const URL = 'file://' + path.resolve('dist/index.html');
const COLLECT = () => { const VI = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i, out = {};
  const bad = (e) => { for (; e && e !== document.documentElement; e = e.parentElement) { if (e.nodeType !== 1) continue; const t = e.tagName; if (t === 'SCRIPT' || t === 'STYLE' || t === 'TEXTAREA' || t === 'CODE' || e.isContentEditable || e.id === 'emuFrame' || e.id === 'calcSideFrame' || e.hasAttribute('data-noen')) return true; } return false; };
  const ctx = (e) => { const v = e.closest && e.closest('[id^="v-"]'); return (v ? v.id.slice(2) : '') + ' ' + (e.id ? '#' + e.id : e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : e.tagName); };
  const put = (s, e) => { s = s.replace(/\s+/g, ' ').trim(); if (!s || !VI.test(s) || s.length > 400) return; if (!out[s]) out[s] = ctx(e); };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) { if (n.nodeType === 3) { if (!bad(n.parentElement)) put(n.nodeValue, n.parentElement); }
    else if (!bad(n)) { ['placeholder', 'title', 'aria-label', 'alt'].forEach((a) => { if (n.hasAttribute(a)) put(n.getAttribute(a), n); }); if (n.tagName === 'OPTION') put(n.textContent, n.parentElement); } }
  return out; };
(async () => {
  const b = await chromium.launch(); const ALL = {}; const errs = [];
  const p = await b.newPage({ viewport: { width: 1440, height: 950 } }); p.on('pageerror', (e) => errs.push((String(e)+' @ '+(e.stack||'').split('\n').slice(1,3).join(' ')).slice(0, 400)));
  await p.addInitScript(() => { try { localStorage.setItem('phs.lang', '"en"'); window.__I18N_MISS = new Set(); localStorage.setItem('phs.tour.seen', JSON.stringify({ all: 1 })); } catch (e) {} });
  await p.route('**/*', (r) => (/^(file|data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await p.goto(URL + '#notemath'); await p.waitForTimeout(1500);
  await p.evaluate(() => { window.__I18N_MISS = new Set(); window.__I18N_LEFT = new Set(); I18N.set('vi'); I18N.set('en'); }); // bỏ các câu tra lúc module chưa nạp xong bản dịch
  const grab = async (tag) => { await p.waitForTimeout(80); const o = await p.evaluate(COLLECT); for (const k in o) if (!ALL[k]) ALL[k] = tag + ' | ' + o[k];
    for (const f of p.frames()) { if (f === p.mainFrame() || /emu\//.test(f.url())) continue; try { const q = await f.evaluate(COLLECT); for (const k in q) if (!ALL[k]) ALL[k] = tag + ' | khung ' + path.basename(f.url()) + ' ' + q[k]; } catch (e) {} } };
  const go = async (h, t) => { await p.evaluate((h) => { location.hash = '#' + h; }, h); await p.waitForTimeout(t || 700); };
  for (const v of ['notemath', 'soan-de', 'video', 'may-tinh']) { await go(v, 1200); await grab(v); }
  // ToánPad: mọi thẻ
  await go('toan', 2500); const tf = p.frames().find((f) => /toanpad/.test(f.url()));
  if (tf) { const tabs = await tf.evaluate(() => [...document.querySelectorAll('.tab[data-tab]')].map((x) => x.dataset.tab));
    for (const t of tabs) { await tf.evaluate((t) => document.querySelector('.tab[data-tab="' + t + '"]').click(), t); await p.waitForTimeout(600); await grab('toan/' + t); } }
  // Mô phỏng: mọi mục, cả 3 màn và các mức lớp
  await go('mo-phong', 1200); await grab('mo-phong');
  const nmp = await p.evaluate(() => MOPHONG.items.length);
  for (let i = 0; i < nmp; i++) { await p.evaluate(async (i) => { const w = (t) => new Promise((o) => setTimeout(o, t)); MOPHONG.openItem(MOPHONG.items[i]); await w(60);
      document.querySelectorAll('#mp2Reps input[type=checkbox]').forEach((x) => { if (!x.checked) x.click(); }); const rb = document.querySelector('#mpRun'); if (rb && rb.offsetParent) { rb.click(); await w(250); rb.click(); }
      const rec = document.querySelector('#mpRec'); if (rec && rec.offsetParent) for (let k = 0; k < 3; k++) { rec.click(); await w(20); } }, i);
    await grab('mo-phong/' + i);
    const lvs = await p.evaluate(() => { const s = document.querySelector('#mp2Lv'); return s ? [...s.options].map((o) => o.value) : []; });
    for (const lv of lvs) { await p.evaluate((lv) => { const s = document.querySelector('#mp2Lv'); s.value = lv; s.dispatchEvent(new Event('change', { bubbles: true })); }, lv); await grab('mo-phong/' + i + '/' + lv); }
    for (const sc of ['exp', 'app']) { const ok = await p.evaluate((sc) => { const b = document.querySelector('[data-screen="' + sc + '"]'); if (b && b.offsetParent) { b.click(); return true; } return false; }, sc); if (ok) await grab('mo-phong/' + i + '/' + sc); } }
  // Cấu trúc phân tử: các chế độ
  await go('phan-tu', 1500); for (const m of await p.evaluate(() => [...document.querySelectorAll('#ptMode [data-k]')].map((b) => b.dataset.k))) { await p.evaluate((m) => document.querySelector('#ptMode [data-k="' + m + '"]').click(), m); await p.waitForTimeout(400); await grab('phan-tu/' + m); }
  // Thí nghiệm ảo: mọi bài mẫu, bấm các nút thao tác trong khung kết quả và thuộc tính
  await go('thi-nghiem', 1500); await grab('thi-nghiem');
  const clickAll = async () => p.evaluate(async () => { const w = (t) => new Promise((o) => setTimeout(o, t)); const bs = [...document.querySelectorAll('#bdProps button,#bdOut button')].filter((b) => b.offsetParent && !/Xóa|Clear|Delete|Kết thúc|Finish|Lưu|Save|Tải|Download|NoteMath|ToánPad|MathPad|CASIO/i.test(b.textContent)).slice(0, 6); for (const b of bs) { try { b.click(); } catch (e) {} await w(60); } });
  for (const sj of await p.evaluate(() => [...document.querySelectorAll('#bdSubj [data-k]')].map((x) => x.dataset.k))) {
    await p.evaluate((sj) => document.querySelector('#bdSubj [data-k="' + sj + '"]').click(), sj); await p.waitForTimeout(300);
    for (const bk of await p.evaluate(() => [...document.querySelectorAll('#bdBench button')].map((x) => x.dataset.k))) {
      await p.evaluate((bk) => document.querySelector('#bdBench [data-k="' + bk + '"]').click(), bk); await p.waitForTimeout(150);
      await p.evaluate(() => { const c = document.querySelector('#bdLeft [data-k=cat]'); if (c) c.click(); }); await grab('tn/' + sj + '/' + bk + '/kho');
      await p.evaluate(() => { const c = document.querySelector('#bdLeft [data-k=lib]'); if (c) c.click(); });
      for (const li of await p.evaluate(() => [...document.querySelectorAll('#bdLib .lgrp.cur [data-lk=tpl]')].map((x) => x.dataset.li))) {
        await p.evaluate((li) => document.querySelector('#bdLib [data-lk=tpl][data-li="' + li + '"]').click(), li); await p.waitForTimeout(150);
        await p.evaluate(() => { const s = BENCH.S(); const o = s.items.find((x) => x.bench === s.bench && x.p && Object.keys(x.p).length); if (o) { s.sel = o.id; BENCH.change(); } });
        await clickAll(); await grab('tn/' + sj + '/' + bk + '/' + li);
        await p.evaluate(() => { const d = document.querySelector('#bdDone'); if (d && d.offsetParent) d.click(); }); await grab('tn/' + sj + '/' + bk + '/' + li + '/xong');
        await p.evaluate(() => { const d = document.querySelector('#bdDone'); if (d && d.offsetParent) d.click(); }); } } }
  // STEM: hai cấp, các thẻ
  for (const lv of ['thcs', 'thpt']) { await p.evaluate((lv) => { store.set('stem.lv', lv); }, lv); await go('stem', 1200);
    for (const tb of await p.evaluate(() => [...document.querySelectorAll('#stemTab [data-k]')].map((x) => x.dataset.k))) { await p.evaluate((tb) => document.querySelector('#stemTab [data-k="' + tb + '"]').click(), tb); await p.waitForTimeout(500); await grab('stem/' + lv + '/' + tb);
      if (tb === 'proj') for (const k of await p.evaluate(() => [...document.querySelectorAll('#v-stem .simb')].map((_, i) => i))) { await p.evaluate((k) => document.querySelectorAll('#v-stem .simb')[k].click(), k); await p.waitForTimeout(300); await grab('stem/' + lv + '/proj/' + k); } }
    await p.evaluate(() => { const t = document.querySelector('#stemTab [data-k="shop"]'); if (t) t.click(); }); await p.waitForTimeout(400);
    const T = await p.evaluate(() => BENCH.def('stem').templates.length);
    for (let i = 0; i < T; i++) { const ok = await p.evaluate((i) => { const T = BENCH.def('stem').templates; try { BENCH.loadTpl(i); return true; } catch (e) { return false; } }, i); if (!ok) continue; await p.waitForTimeout(150); await clickAll(); await grab('stem/' + lv + '/tpl' + i); } }
  const VI = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
  const MISS = (await p.evaluate(() => [...(window.__I18N_MISS || [])].filter((s) => { const a = window.__I18N_MISS; window.__I18N_MISS = null; const ok = !I18N.has(s); window.__I18N_MISS = a; return ok; }))).filter((s) => VI.test(s));
  fs.writeFileSync(OUT.replace(/\.json$/, '') + '_thieu.json', JSON.stringify(MISS, null, 1)); console.log('Câu gốc chưa có bản dịch (đã tách phần):', MISS.length);
  const LEFT = await p.evaluate(() => { const a = window.__I18N_MISS; window.__I18N_MISS = null; const VI = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i; const r = [...window.__I18N_LEFT].filter((k) => { const v = I18N.t(k); return VI.test(v); }); window.__I18N_MISS = a; return r; });
  fs.writeFileSync(OUT.replace(/\.json$/, '') + '_nguyen.json', JSON.stringify(LEFT, null, 1)); console.log('Câu nguyên văn trên trang còn tiếng Việt:', LEFT.length);
  fs.writeFileSync(OUT, JSON.stringify(ALL, null, 1));
  const by = {}; for (const k in ALL) { const v = ALL[k].split(/[ /|]/)[0]; by[v] = (by[v] || 0) + 1; }
  console.log('Chữ còn tiếng Việt khi chọn English:', Object.keys(ALL).length, JSON.stringify(by)); console.log('Lỗi trang:', errs.slice(0, 5));
  await b.close();
})();
