'use strict';
// [GE] K56 N7 (C89, C90, C93, An Yênnn 23/12/2026; ĐT A.25, FE 6.29): thanh trạng thái theo ảnh máy.
// 17 biểu tượng có ảnh (√▸ D i ◀ ▼ ▲ từ đợt A–L; S A M STO R G FIX SCI E ∠ Disp từ đợt M) vẽ theo điểm ảnh ở lcd-font.css (khối N7, sinh bởi
// tools/glyph-k56/dung_thanh_trang_thai.py); tệp này chỉ bật, tắt chúng sau mỗi lần màn đổi. Luật hiện/ẩn đo ở ĐT A.25:
//   1. Thống kê, Phân phối, Ma trận, Vectơ: không có √▸.
//   2. Base-N: không có √▸ và đơn vị góc (D, R, G).
//   3. Màn nghiệm nhiều trang (kết quả kind 'root'): ▼ khi còn nghiệm sau, ▲ khi có nghiệm trước.
//   4. Kết quả Thống kê (OPTN tính toán, hồi quy), chọn cỡ Ma trận, Vectơ, menu con có ◀: chỉ hiện ◀.
//   5. Hằng số: chỉ ◀ (khi ở menu con), không ▼▲.
//   6. R, G đứng chỗ riêng, không thay chỗ D (M5, M6); đầu thanh √▸ chỉ ở MathI (M12a–M12c).
//   7. Màn RECALL: thanh trống (M4_SHIFT_RECALL).
// Trạng thái đọc từ các ô cũ của ui.js (vẫn ghi nhưng bị ẩn ở lcd-font.css).
(function () {
  if (typeof document === 'undefined' || typeof MutationObserver !== 'function' || typeof engine === 'undefined') return;
  const wrap = document.getElementById('screen-wrap');
  if (!wrap || typeof wrap.querySelector !== 'function' || typeof getComputedStyle !== 'function') return;
  const badges = wrap.querySelector('.screen-badges');
  const io = document.getElementById('io-badge');
  const angle = document.getElementById('angle-unit-badge');
  const complex = document.getElementById('complex-badge');
  const scroll = document.getElementById('scroll-badge');
  const o = (id) => document.getElementById(id);
  const cu = { shift: o('shift-badge'), alpha: o('alpha-badge'), memory: o('memory-badge'), sto: o('store-badge'),
    fmt: o('number-format-badge'), eng: o('engineer-badge'), disp: o('disp-badge') };
  if (!badges || !io || !angle || !complex || !scroll || Object.values(cu).some((el) => !el)) return;
  const KHONG_MATH = ['base-n', 'matrix', 'vector', 'statistics', 'distribution'];
  const box = document.createElement('div');
  box.className = 'n7-tt';
  box.setAttribute('aria-hidden', 'true');
  const icon = {};
  ['shift', 'alpha', 'memory', 'sto', 'mathio', 'deg', 'rad', 'grad', 'fix', 'sci', 'eng', 'complex', 'polar',
    'back', 'down', 'up', 'disp'].forEach((ma) => {
    const el = document.createElement('span');
    el.className = 'n7-' + ma;
    el.hidden = true;
    box.appendChild(el);
    icon[ma] = el;
  });
  wrap.appendChild(box);
  wrap.setAttribute('data-n7', '');

  const datCo = (ten, bat) => {
    if (bat && !wrap.hasAttribute(ten)) wrap.setAttribute(ten, '');
    if (!bat && wrap.hasAttribute(ten)) wrap.removeAttribute(ten);
  };
  const hien = (ma, bat) => { if (icon[ma].hidden === bat) icon[ma].hidden = !bat; };

  function capNhat() {
    let st = {};
    try { st = engine.getState() || {}; } catch (e) { return; }
    const cm = typeof engine.getCalcMode === 'function' ? engine.getCalcMode() : '';
    const overlay = [...wrap.querySelectorAll('.overlay')].find((el) => !el.hidden && getComputedStyle(el).display !== 'none');
    const back = overlay ? overlay.dataset.scroll === '◀'
      : (cm === 'statistics' && (st.screen === 'stats' || st.screen === 'regression'))
        || ((cm === 'matrix' || cm === 'vector') && st.screen === 'dimension');
    datCo('data-n7-back', back);
    // 7. Màn RECALL (bảng biến, [SHIFT][STO]): thanh trống (ảnh M4_SHIFT_RECALL).
    const recall = !!overlay && overlay.id === 'recall-overlay';
    const thanh = !back && !recall && getComputedStyle(badges).visibility !== 'hidden';
    let mui = '';
    if (back) mui = '◀';
    else if (overlay) mui = overlay.id === 'mode-overlay' ? (overlay.dataset.scroll || '') : '';
    else if (thanh) {
      mui = scroll.textContent || '';
      const r = st.result;
      if (r && r.kind === 'root' && r.count > 1) {
        if (r.index < r.count - 1) mui += '▼';
        if (r.index > 0) mui += '▲';
      }
    }
    hien('mathio', thanh && io.textContent !== '' && !KHONG_MATH.includes(cm));
    const goc = thanh && cm !== 'base-n' ? angle.dataset.unit : '';
    hien('deg', goc === 'D');
    hien('rad', goc === 'R');
    hien('grad', goc === 'G');
    hien('shift', thanh && cu.shift.textContent === 'S');
    hien('alpha', thanh && cu.alpha.textContent === 'A');
    hien('memory', thanh && cu.memory.textContent === 'M');
    hien('sto', thanh && !cu.sto.hidden);
    hien('fix', thanh && cu.fmt.textContent === 'FIX');
    hien('sci', thanh && cu.fmt.textContent === 'SCI');
    hien('eng', thanh && cu.eng.textContent === 'E');
    hien('complex', thanh && complex.textContent === 'i');
    hien('polar', thanh && complex.textContent === '∠');
    hien('disp', thanh && !cu.disp.hidden);
    hien('back', mui.includes('◀'));
    hien('down', mui.includes('▼'));
    hien('up', mui.includes('▲'));
  }

  let cho = false;
  new MutationObserver(() => {
    if (cho) return;
    cho = true;
    Promise.resolve().then(() => { cho = false; capNhat(); });
  }).observe(wrap, { childList: true, subtree: true, characterData: true, attributes: true,
    attributeFilter: ['hidden', 'data-scroll', 'data-unit', 'class', 'style'] });
  capNhat();
})();
