// Thí nghiệm STEM: kết quả và kết luận Đạt / Chưa đạt của 52 bài và mọi gợi ý “Thử thay đổi” so với mốc tests/fixtures/stem-moc.json.
// Cần python3 build.py --moi. node tests/t_stem_moc.js [--kl: chỉ so kết luận] [--ghi: ghi lại mốc khi cố ý đổi] [--bai=3,5,19]; GOC=thư mục dist khác
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2), GHI = A.includes('--ghi'), KL = A.includes('--kl'), BAI = (A.find((x) => x.startsWith('--bai=')) || '').slice(6).split(',').filter(Boolean).map(Number);
const DIST = path.resolve(process.env.GOC || path.join(__dirname, '../dist')), F = path.join(__dirname, 'fixtures/stem-moc.json'), N = 4;
async function phan(b, k) { const p = await b.newPage({ viewport: { width: 1440, height: 1000 } }), loi = []; p.on('pageerror', (e) => loi.push(e.message)); await p.route(/^https:/, (r) => r.abort());
  await p.goto('file://' + DIST + '/w_moi.html#stem'); await p.waitForFunction(() => window.STEM_DM && window.STEM_SO); await p.waitForTimeout(1000);
  const out = await p.evaluate(async ([k, N, BAI]) => { const out = [], D = BENCH.def('stem'); const ng = Math.random; /* số ngẫu nhiên cố định chỉ khi chạy: mã thiết bị cũng lấy từ Math.random, cố định thì trùng mã */
    const chay = () => { let g = 1; Math.random = () => { g = (g * 16807) % 2147483647; return g / 2147483647; }; const s = BENCH.S(), el = document.querySelector('#bdOut'), it = (t) => s.items.find((o) => o.t === t && o.bench === s.bench);
      if (it('robot')) { el.querySelector('#rbGo').click(); for (let i = 0; i < 14000 && s.x.rb_rb.on; i++) D.tick(s, 1 / 60); }
      if (it('mcu')) { el.querySelector('#ioGo').click(); for (let i = 0; i < 40000 && s.x.env_iot.on; i++) D.tick(s, 1 / 60); }
      if (it('aicam')) el.querySelector('[data-ai]').click(); if (it('caliper')) el.querySelector('[data-cal]').click();
      if (it('incub')) { el.querySelector('#kpGo').click(); for (let i = 0; i < 600; i++) D.tick(s, 1 / 60); s.x.run_kp.on = false; } BENCH.change(true); STEM_SO.chup(); Math.random = ng; const n = STEM_SO.nay; return n ? { kq: n.kq, kl: n.kl.map((x) => [x[0], x[1]]), cau: n.kl.map((x) => x[2]) } : null; };
    for (let i = 0; i < STEM_DM.items.length; i++) { if (i % N !== k || (BAI.length && !BAI.includes(i + 1))) continue; const x = STEM_DM.items[i], E = STEM_THU[x.n]; STEM_DM.mo(x.n); out.push([i + 1, x.n, '', chay()]);
      for (let j = 0; j < E.t.length; j++) { STEM_DM.mo(x.n); STEM_SO.ap(j); out.push([i + 1, x.n, E.t[j][0], chay()]); } await new Promise((r) => setTimeout(r, 0)); }
    return out; }, [k, N, BAI]); await p.close(); return { out, loi }; }
(async () => { const b = await chromium.launch(), P = await Promise.all([...Array(N).keys()].map((k) => phan(b, k))); await b.close();
  let nay = P.flatMap((x) => x.out).sort((a, c) => a[0] - c[0]), loi = P.flatMap((x) => x.loi); if (loi.length) console.log('✘ lỗi trang', loi.slice(0, 3));
  if (GHI) { if (BAI.length) nay = JSON.parse(fs.readFileSync(F, 'utf8')).filter((x) => !BAI.includes(x[0])).concat(nay).sort((x, y) => x[0] - y[0]); /* kèm --bai thì chỉ thay các bài đó, giữ bài khác */
    fs.writeFileSync(F, '[\n' + nay.map((x) => JSON.stringify(x)).join(',\n') + '\n]\n'); console.log('đã ghi', nay.length); process.exit(loi.length ? 1 : 0); }
  const M = new Map(JSON.parse(fs.readFileSync(F)).filter((x) => !BAI.length || BAI.includes(x[0])).map((x) => [x[0] + '|' + x[2], x])); let khac = 0;
  const so = (nh, a, c) => { if (JSON.stringify(a) !== JSON.stringify(c)) { khac++; const d = (L) => (L || []).map((x) => x.join(': ')); console.log('✘ ' + nh + '\n    trước: ' + d(a).filter((x) => !d(c).includes(x)).join('; ') + '\n    nay:   ' + d(c).filter((x) => !d(a).includes(x)).join('; ')); } };
  for (const x of nay) { const k = x[0] + '|' + x[2], m = M.get(k), nh = 'Bài ' + x[0] + ' ' + (x[2] || '(gốc)'); if (!m) { khac++; console.log('✘ mới: ' + nh); continue; } M.delete(k); so(nh + ' – kết luận', m[3] && m[3].kl, x[3] && x[3].kl); if (!KL) so(nh + ' – số liệu', m[3] && m[3].kq, x[3] && x[3].kq); }
  for (const k of M.keys()) { khac++; console.log('✘ mất: ' + k); }
  console.log((khac || loi.length ? khac + ' chỗ khác mốc' : 'Giống mốc') + ` (${nay.length} lượt)`); process.exit(khac || loi.length ? 1 : 0); })();
