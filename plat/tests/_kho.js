// Đọc kho dụng cụ ở cả hai giao diện. Giao diện cũ: mở thẻ Thiết bị. Giao diện mới (MOI=1): mở khóa bài dựng sẵn, xem cả nhóm Thiết bị và Hóa chất, lật từng thẻ.
// Trả về { ds: [mã thiết bị], chu: 'chữ trên các thẻ, kể cả mặt sau', the: { mã: chữ } }
module.exports = async (p) => { if (!process.env.MOI) { await p.evaluate(() => BENCH.setLeft('cat')); await p.waitForTimeout(200); return p.evaluate(() => { const B = [...document.querySelectorAll('#bdCat .bitem')]; return { ds: B.map((b) => b.dataset.t), chu: B.map((b) => b.textContent).join(' | '), the: Object.fromEntries(B.map((b) => [b.dataset.t, b.textContent])) }; }); }
  await p.evaluate(() => { const b = document.querySelector('[data-dm=them]'); if (b && b.getClientRects().length) b.click(); BENCH.setLeft('cat'); }); const r = { ds: [], the: {} };
  for (const k of ['cat', 'hc']) { if (!(await p.evaluate((k) => { const b = document.querySelector('#bdLeft [data-k=' + k + ']'); if (!b) return false; b.click(); return true; }, k))) continue; await p.waitForTimeout(150);
    const ds = await p.evaluate(() => [...document.querySelectorAll('#bdCat .gk')].map((g) => g.dataset.t)); await p.evaluate(() => document.querySelectorAll('#bdCat .gk .gk-i').forEach((b) => b.click())); await p.waitForTimeout(650);
    const the = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#bdCat .gk')].map((g) => [g.dataset.t, g.textContent]))); r.ds.push(...ds); Object.assign(r.the, the); }
  r.chu = Object.values(r.the).join(' | '); return r; };
