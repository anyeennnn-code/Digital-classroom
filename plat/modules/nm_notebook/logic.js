NM.def('modules/notebook/logic', function (__req, __exp) {
const { DOC_FORMATS } = __req('core/store');

/** Logic thuần của module Sổ & trang (không phụ thuộc DOM → test được bằng Node). */

const PAPER_TYPES = [
  { value: 'blank', label: 'Giấy trắng' },
  { value: 'grid', label: 'Kẻ ô vuông' },
  { value: 'lines', label: 'Kẻ dòng' },
  { value: 'dots', label: 'Chấm' },
  { value: 'oly', label: 'Ô ly (vở học sinh)' },
  { value: 'mm', label: 'Giấy kẻ li (mm)' },
];

const PAPER_COLORS = [
  { value: '#cfdbe9', label: 'Xanh nhạt' },
  { value: '#d6d6d6', label: 'Xám' },
  { value: '#f2c6cf', label: 'Hồng' },
  { value: '#cfe8d4', label: 'Xanh lá nhạt' },
];

function serializeDoc(doc) {
  return JSON.stringify({ ...doc, savedWith: 'NoteMath – BITEX EduHub' });
}

function parseDoc(text) {
  let d;
  try { d = JSON.parse(text); } catch { throw new Error('File bị hỏng hoặc không đúng định dạng'); }
  if (!DOC_FORMATS.includes(d?.format)) throw new Error('Đây không phải file sổ NoteMath (.nmath)');
  if (!Array.isArray(d.pages) || !d.pages.length) throw new Error('File sổ không có trang nào');
  return d;
}

function safeFileName(name) {
  return (String(name || '').replace(/[\\/:*?"<>|]+/g, '_').trim().slice(0, 80)) || 'so';
}

/** Đổi chỗ trang i theo hướng dir (-1 lên, +1 xuống). Trả về chỉ số mới hoặc -1 nếu không đổi được. */
function movePage(pages, i, dir) {
  const j = i + dir;
  if (i < 0 || i >= pages.length || j < 0 || j >= pages.length) return -1;
  [pages[i], pages[j]] = [pages[j], pages[i]];
  return j;
}

function drawPaper(g, paper, W, H) {
  const type = paper?.type || 'blank';
  if (type === 'blank') return;
  const color = paper?.color || '#cfdbe9';
  g.save();
  g.strokeStyle = color;
  g.fillStyle = color;
  g.lineWidth = 1;
  const vlines = (step, from = step) => {
    g.beginPath();
    for (let x = from; x < W; x += step) { g.moveTo(x, 0); g.lineTo(x, H); }
    g.stroke();
  };
  const hlines = (step, from = step) => {
    g.beginPath();
    for (let y = from; y < H; y += step) { g.moveTo(0, y); g.lineTo(W, y); }
    g.stroke();
  };
  const margin = (x) => {
    g.save(); g.strokeStyle = '#e8a0a0'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); g.restore();
  };
  switch (type) {
    case 'grid': vlines(25); hlines(25); break;
    case 'lines': hlines(36, 90); margin(80); break;
    case 'dots':
      for (let y = 25; y < H; y += 25) for (let x = 25; x < W; x += 25) g.fillRect(x - 1.3, y - 1.3, 2.6, 2.6);
      break;
    case 'oly':
      g.globalAlpha = 0.5; hlines(10);
      g.globalAlpha = 1; g.lineWidth = 1.3; hlines(40); vlines(40);
      margin(80);
      break;
    case 'mm':
      g.globalAlpha = 0.45; vlines(10); hlines(10);
      g.globalAlpha = 1; g.lineWidth = 1.4; vlines(50); hlines(50);
      break;
    default: break;
  }
  g.restore();
}
Object.assign(__exp, { PAPER_TYPES, PAPER_COLORS, serializeDoc, parseDoc, safeFileName, movePage, drawPaper });
});
