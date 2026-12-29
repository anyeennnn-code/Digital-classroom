// Thí nghiệm STEM bằng tiếng Anh: gom mọi câu còn tiếng Việt ở 52 bài, mọi gợi ý, sau khi chạy (docs/stem/SPEC-MON-LOP-MO-RONG.md mục 4.5, L19).
// Cần python3 build.py --moi. node tests/t_stem_en.js [--liet: in hết câu còn thiếu] [--bai=3,5]
const { chromium } = require('playwright'), path = require('path');
const A = process.argv.slice(2), LIET = A.includes('--liet'), BAI = (A.find((x) => x.startsWith('--bai=')) || '').slice(6).split(',').filter(Boolean).map(Number), N = 4;
async function phan(b, k) { const p = await b.newPage({ viewport: { width: 1440, height: 1000 } }), loi = []; p.on('pageerror', (e) => loi.push(e.message)); await p.route(/^https:/, (r) => r.abort());
  await p.goto('file://' + path.resolve(__dirname, '../dist') + '/w_moi.html#stem'); await p.waitForFunction(() => window.STEM_DM && window.STEM_SO); await p.waitForTimeout(800);
  const out = await p.evaluate(async ([k, N, BAI]) => { const R = {}, D = BENCH.def('stem'); window.__I18N_LEFT = new Set(); I18N.set('en'); window.__I18N_LEFT.clear(); const nghi = () => new Promise((r) => setTimeout(r, 0));
    const gom = async (n) => { await nghi(); [document.querySelector('#v-stem'), document.querySelector('.toast,#toast')].forEach((e) => e && I18N.apply(e)); window.__I18N_LEFT.forEach((x) => { R[x] = R[x] || n; }); window.__I18N_LEFT.clear(); };
    const mo = () => document.querySelectorAll('#v-stem details').forEach((d) => { d.open = true; });
    const chay = async (n) => { const s = BENCH.S(), el = document.querySelector('#bdOut'), it = (t) => s.items.find((o) => o.t === t && o.bench === s.bench);
      if (it('robot')) { el.querySelector('#rbGo').click(); for (let i = 0; i < 14000 && s.x.rb_rb.on; i++) D.tick(s, 1 / 60); }
      if (it('mcu')) { el.querySelector('#ioGo').click(); for (let i = 0; i < 40000 && s.x.env_iot.on; i++) D.tick(s, 1 / 60); }
      if (it('aicam')) el.querySelector('[data-ai]').click(); if (it('caliper')) el.querySelector('[data-cal]').click(); if (it('arm')) { const g = el.querySelector('button'); if (g) g.click(); for (let i = 0; i < 200; i++) D.tick(s, 1 / 60); }
      if (el.querySelector('#kpGo')) { el.querySelector('#kpGo').click(); for (let i = 0; i < 600; i++) D.tick(s, 1 / 60); s.x.run_kp.on = false; }
      BENCH.change(true); await nghi(); STEM_SO.chup(); mo(); await gom(n); for (const o of s.items) { s.sel = o.id; BENCH.change(true); await gom(n); } };
    if (k === 0) await gom('danh mục'); 
    for (let i = 0; i < STEM_DM.items.length; i++) { if (i % N !== k || (BAI.length && !BAI.includes(i + 1))) continue; const x = STEM_DM.items[i], E = STEM_THU[x.n]; STEM_DM.mo(x.n); await new Promise((r) => setTimeout(r, 60)); await chay('bài ' + (i + 1));
      for (let j = 0; j < E.t.length; j++) { STEM_DM.mo(x.n); STEM_SO.ap(j); await chay('bài ' + (i + 1) + ' gợi ý ' + (j + 1)); } }
    return R; }, [k, N, BAI]); await p.close(); return { out, loi }; }
(async () => { const b = await chromium.launch(), P = await Promise.all([...Array(N).keys()].map((k) => phan(b, k))); await b.close(); const R = Object.assign({}, ...P.map((x) => x.out)), loi = P.flatMap((x) => x.loi), K = Object.keys(R);
  if (LIET) K.forEach((x) => console.log(R[x] + '\t' + x)); else K.slice(0, 12).forEach((x) => console.log('✘ ' + R[x] + ': ' + x.slice(0, 160))); loi.slice(0, 3).forEach((x) => console.log('✘ lỗi trang ' + x));
  console.log(K.length || loi.length ? K.length + ' câu còn tiếng Việt' : 'Đủ tiếng Anh'); process.exit(K.length || loi.length ? 1 : 0); })();
