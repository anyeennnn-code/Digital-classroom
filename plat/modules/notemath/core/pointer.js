NM.def('core/pointer', function (__req, __exp) {
/** Hình công cụ hiện ngay tại chỗ vẽ: con trỏ chuột là cây bút, cục tẩy…; bút cảm ứng, ngón tay thì hình đi theo điểm chạm. Mũi của hình đúng điểm viết. */
const PEN_ART = {
      ball: '<path d="M-.9-1.4L-3.4-9.5h6.8L.9-1.4z" fill="#C9D3DC"/><path d="M-1-1.6L-.7.2H.7L1-1.6z" fill="var(--c)"/><rect x="-3.8" y="-31" width="7.6" height="21.6" rx="1.4" fill="#F4F8FB"/><rect x="-1" y="-30" width="2" height="19" fill="var(--c)"/><rect x="-3.8" y="-16" width="7.6" height="5.6" fill="#5B6E80"/><rect x="-3.8" y="-36" width="7.6" height="7" rx="1.6" fill="var(--c)"/><path d="M4.6-35v11" stroke="var(--c)" stroke-width="1.7"/>',
      felt: '<path d="M-2 .2L-2.6-5h5.2L2 .2Q0 1.4-2 .2z" fill="var(--c)"/><path d="M-2.8-5L-5-11.500H5L2.8-5z" fill="#46586A"/><rect x="-5.400" y="-33" width="10.800" height="21.500" rx="1.500" fill="#F4F8FB"/><rect x="-5.400" y="-26" width="10.800" height="9" fill="var(--c)"/><rect x="-5.400" y="-37" width="10.800" height="6" rx="2" fill="var(--c)"/>',
      fountain: '<path d="M0 .4L-4.200-8.500-2.800-13h5.600L4.200-8.500z" fill="#E3B23C"/><path d="M0 .4L-1.200-2.400H1.200z" fill="var(--c)"/><path d="M0-1.500V-8" stroke="#6B4A00" stroke-width=".9"/><circle cx="0" cy="-8.600" r="1.100" fill="#6B4A00"/><rect x="-3.600" y="-18.500" width="7.200" height="6" fill="#33414F"/><rect x="-4.800" y="-37" width="9.600" height="19" rx="3" fill="var(--c)"/><rect x="-4.800" y="-20" width="9.600" height="2.200" fill="#E3B23C"/><path d="M-2.400-35v13" stroke="#fff" stroke-opacity=".45" stroke-width="1.300"/>',
      pencil: '<path d="M0 .4L-4.400-9.500h8.800z" fill="#EBCB9B"/><path d="M0 .4L-1.700-3.500h3.400z" fill="var(--c)"/><path d="M-4.400-9.500q1.500-2 2.900 0 1.500-2 3 0 1.400-2 2.900 0V-31h-8.800z" fill="#F2B51D"/><path d="M-1.500-10V-31h3V-10z" fill="#FFD25A"/><rect x="-4.400" y="-34" width="8.800" height="3.500" fill="#B7C3CD"/><rect x="-4.400" y="-38" width="8.800" height="4.400" rx="1.600" fill="#E98B9A"/>',
      brush: '<path d="M0 1.500C-1.200-2-4.400-4.500-3.500-10.500h7C4.400-4.500 1.200-2 0 1.500z" fill="var(--c)"/><path d="M-1.200-3.500l-.6-6M1-4l.5-5.500" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/><path d="M-3.500-10.500L-3-17h6l.500 6.500z" fill="#C9D3DC"/><path d="M-3-17C-4.200-25-1.600-32-1.300-38h2.600C1.600-32 4.200-25 3-17z" fill="#A8622B"/><path d="M-1.300-19c-.6-6 .5-10 .7-15" stroke="#fff" stroke-opacity=".35"/>',
    };
const ICO = {
  text: 'M5 7V4h14v3M12 4v16M9 20h6', line: 'M5 19L19 5M10 5h9v9', fill: 'M5 9l7-6 7 6-7 7zM19 13c1 2 2 3 2 4a2 2 0 0 1-4 0c0-1 1-2 2-4', table: 'M4 4h16v16H4zM4 10h16M4 15h16M10 4v16', space: 'M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4M3 12h5M16 12h5',
  mindmap: 'M9 9.500h6v5H9zM2.500 4h5v4h-5zM16.500 4h5v4h-5zM2.500 16h5v4h-5zM16.500 16h5v4h-5zM7.500 6L10 9.500M16.500 6L14 9.500M7.500 18L10 14.500M16.500 18L14 14.500', formula: 'M18 7V4H6l6 8-6 8h12v-3', sticker: 'M12 3l2.600 5.600 6 .7-4.500 4.100 1.200 6-5.300-3-5.300 3 1.200-6L3.400 9.300l6-.7z',
};
const col = (c) => (/^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#1d2b53');
const wrap = (inner, c) => `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">${inner.replace(/var\(--c\)/g, col(c))}</svg>`;
const halo = (g) => `<g stroke-linejoin="round" stroke-linecap="round">${g}</g>`;
const penG = (type, extra = '') => halo(`<g transform="translate(4 44) rotate(42) scale(1.12)"><path d="M0-1L-5-11V-37.500H5V-11z" fill="#fff" stroke="#fff" stroke-width="3.500"/><path d="M0-1L-4.600-10.500V-37H4.600V-10.500z" fill="#fff" stroke="#3E5265" stroke-width="1.200"/>${PEN_ART[type] || PEN_ART.ball}</g>${extra}`);
const badge = (d) => halo(`<path d="M12 3v18M3 12h18" stroke="#fff" stroke-width="4" fill="none"/><path d="M12 3v18M3 12h18" stroke="#0B3F74" stroke-width="1.600" fill="none"/><circle cx="33" cy="33" r="13" fill="#0B5CA8" stroke="#fff" stroke-width="2"/><g transform="translate(24.600 24.600) scale(.7)"><path d="${d}" fill="none" stroke="#fff" stroke-width="2.300"/></g>`);
/** → { svg, x, y, key } hoặc null (dùng con trỏ sẵn có). */
function toolArt(id, tip = {}) {
  const k = String(id).split('.')[1], c = col(tip.c);
  let g = null, x = 4, y = 44;
  if (k === 'pen') g = penG(tip.k);
  else if (k === 'dashed') g = penG('ball', '<path d="M22 44h4M31 44h4M40 44h4" stroke="var(--c)" stroke-width="2.600"/>');
  else if (k === 'draft') g = penG('pencil');
  else if (k === 'highlighter') g = penG('felt', '<path d="M5 45h22" stroke="var(--c)" stroke-width="5" stroke-opacity=".55"/>');
  else if (k === 'laser') g = halo('<g transform="translate(7 41) rotate(45)"><rect x="-5" y="-40" width="10" height="33" rx="3.500" fill="#33414F" stroke="#fff" stroke-width="2"/><rect x="-3.500" y="-9" width="7" height="4" fill="#C9D3DC"/><circle cx="0" cy="-26" r="2.600" fill="#E5484D"/></g><circle cx="4" cy="44" r="3" fill="#E5484D"/>');
  else if (k === 'eraser') g = halo('<g transform="translate(6 38) rotate(40)"><path d="M-1 0h13q2 0 2-2v-30q0-2-2-2H-1q-2 0-2 2V-2q0 2 2 2z" fill="#fff" stroke="#fff" stroke-width="3"/><path d="M-3-13h17v11q0 2-2 2H-1q-2 0-2-2z" fill="#F2A3B0" stroke="#7A4350" stroke-width="1.200"/><path d="M-3-13V-32q0-2 2-2h13q2 0 2 2v19z" fill="#2F7FD0" stroke="#16426F" stroke-width="1.200"/><path d="M-3-20h17" stroke="#fff" stroke-width="2.400"/></g>');
  else if (ICO[k]) { g = badge(ICO[k]); x = 12; y = 12; }
  return g ? { svg: wrap(g, c), x, y, key: `${k}|${tip.k || ''}|${c}` } : null;
}
Object.assign(__exp, { PEN_ART, toolArt });
});
