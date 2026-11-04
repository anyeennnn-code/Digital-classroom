NM.def('modules/media/logic', function (__req, __exp) {
/** Logic thuần của module Ảnh & xuất file: tạo file PDF, tính kích thước (test được bằng Node). */

const STICKERS = ['⭐', '✅', '❌', '❓', '❗', '💡', '⚠️', '📌', '👍', '👏', '🎯', '🔥', '❤️', '😀', '🤔', '📝', '🔍', '⏰', '🏆', '✏️', '📐', '🧪', '⚗️', '🌍'];

/** Thu nhỏ (w,h) để vừa trong (maxW,maxH), giữ tỉ lệ, không phóng to. */
function fitInside(w, h, maxW, maxH) {
  const s = Math.min(1, maxW / w, maxH / h);
  return { w: w * s, h: h * s, scale: s };
}

function dataURLToBytes(dataURL) {
  const b64 = String(dataURL).split(',')[1] || '';
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/**
 * Tạo file PDF từ danh sách ảnh JPEG (mỗi ảnh một trang, vừa khổ A4).
 * pages: [{ jpeg: Uint8Array, width: px, height: px }]
 */
function buildPdf(pages, { pageWidth = 595.28, pageHeight = 841.89 } = {}) {
  const enc = new TextEncoder();
  const chunks = [];
  let length = 0;
  const offsets = [];
  const push = (data) => {
    const bytes = typeof data === 'string' ? enc.encode(data) : data;
    chunks.push(bytes);
    length += bytes.length;
  };
  const obj = (n, body) => { offsets[n] = length; push(`${n} 0 obj\n`); body(); push('\nendobj\n'); };

  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  const n = pages.length;
  // 1: Catalog, 2: Pages, rồi mỗi trang 3 object: Page, Image, Content
  const pageObj = (i) => 3 + i * 3;
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => push(`<< /Type /Pages /Kids [${pages.map((_, i) => `${pageObj(i)} 0 R`).join(' ')}] /Count ${n} >>`));
  pages.forEach((p, i) => {
    const po = pageObj(i), io = po + 1, co = po + 2;
    const s = Math.min(pageWidth / p.width, pageHeight / p.height);
    const w = p.width * s, h = p.height * s;
    const x = (pageWidth - w) / 2, y = (pageHeight - h) / 2;
    obj(po, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im${i} ${io} 0 R >> >> /Contents ${co} 0 R >>`));
    obj(io, () => {
      push(`<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`);
      push(p.jpeg);
      push('\nendstream');
    });
    const content = `q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im${i} Do Q`;
    obj(co, () => push(`<< /Length ${content.length} >>\nstream\n${content}\nendstream`));
  });
  const total = 3 + n * 3;
  const xref = length;
  let table = `xref\n0 ${total}\n0000000000 65535 f \n`;
  for (let k = 1; k < total; k++) table += `${String(offsets[k]).padStart(10, '0')} 00000 n \n`;
  push(table);
  push(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);

  const out = new Uint8Array(length);
  let pos = 0;
  for (const c of chunks) { out.set(c, pos); pos += c.length; }
  return out;
}
/** Đọc ô "Trang" kiểu 1-5, 8, 10-12 → mảng chỉ số trang (từ 0), bỏ số ngoài phạm vi, không trùng, theo thứ tự tăng. */
function parsePageRange(text, n) {
  const out = new Set();
  for (const part of String(text || '').split(/[,;\s]+/).filter(Boolean)) {
    const m = part.match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
    if (!m) throw new Error(`Không hiểu "${part}". Ví dụ đúng: 1-5, 8, 10-12`);
    let a = Number(m[1]), b = m[2] ? Number(m[2]) : a;
    if (a > b) [a, b] = [b, a];
    for (let k = a; k <= b; k++) if (k >= 1 && k <= n) out.add(k - 1);
  }
  return [...out].sort((x, y) => x - y);
}
Object.assign(__exp, { parsePageRange, STICKERS, fitInside, dataURLToBytes, buildPdf });
});
