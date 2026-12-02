NM.def('core/files', function (__req, __exp) {
/** Tiện ích file dùng chung (tải xuống, chọn file, đọc file). */
/** Tên file an toàn cho mọi trình duyệt/hệ điều hành: bỏ dấu tiếng Việt, bỏ ký tự cấm. */
function asciiFileName(name) {
  return String(name)
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .replace(/[–—]/g, '-').replace(/[^\x20-\x7e]/g, '').replace(/[\\/:*?"<>|]+/g, '_')
    .replace(/\s+/g, ' ').trim() || 'file';
}

function downloadBlob(blob, filename) {
  // Trên claude.ai trang không được tự tải tệp xuống: nhờ khả năng "downloads" của trang (người xem bấm đồng ý để lưu).
  // Tệp sổ (.nmath, .nrn) được lưu thêm đuôi .json vì claude.ai chỉ cho lưu một số loại tệp; mở lại vẫn được.
  if (globalThis.claude && typeof globalThis.claude.use === 'function') {
    let name = asciiFileName(filename);
    if (/\.(nrn|nmath)$/i.test(name)) name += '.json';
    const say = (m) => (typeof toast === 'function' ? toast(m) : console.warn(m));
    return globalThis.claude.use('downloads').then((d) => {
      if (!d) { say('Trang đang mở ở nơi không cho lưu tệp. Hãy mở BITEX EduHub trên claude.ai hoặc bằng máy chủ riêng.'); return; }
      return d.save({ filename: name, data: blob }).catch((e) => {
        if (e && e.code === 'declined') return;
        say(e && e.code === 'rate_limited' ? 'Đang có một hộp thoại lưu tệp, hãy thử lại sau giây lát.' : 'Không lưu được tệp: ' + ((e && e.message) || e));
      });
    });
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = asciiFileName(filename);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function pickFiles({ accept = '', multiple = false } = {}) {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.multiple = multiple;
    input.style.display = 'none';
    input.addEventListener('change', () => { resolve([...input.files]); input.remove(); });
    input.addEventListener('cancel', () => { resolve([]); input.remove(); });
    document.body.append(input);
    input.click();
  });
}

const readAsText = (file) => file.text();

function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Không đọc được ảnh'));
    img.src = src;
  });
}
Object.assign(__exp, { asciiFileName, downloadBlob, pickFiles, readAsText, readAsDataURL, loadImage });
});
