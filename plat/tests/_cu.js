// Chạy một kiểm thử cũ trên giao diện cũ (từ phiên bản 128 giao diện mới bật mặc định):  node -r ./tests/_cu.js tests/t_….js
// Mọi trang mở bằng Playwright có PHS_FLAGS.giao_dien_moi tắt. Bỏ tệp này cùng lúc gỡ mã giao diện cũ (ROADMAP 7.7).
const { chromium } = require('playwright'), launch = chromium.launch.bind(chromium);
// Kiểm thử tự đặt window.PHS_FLAGS (tắt cờ khác) thì vẫn giữ giao diện cũ.
// Đặt biến TACH=1 thì bật thêm công tắc tách bài Mô phỏng theo lớp.
const TC = !!process.env.TACH;
const init = (tc) => { const dat = (x) => { if (x && x.giao_dien_moi === undefined) x.giao_dien_moi = false; if (x && tc) x.mophong_tach_lop = true; return x; }; let v = dat(window.PHS_FLAGS || {}); Object.defineProperty(window, 'PHS_FLAGS', { configurable: true, get: () => v, set: (x) => { v = dat(x); } }); };
chromium.launch = async (o) => { const b = await launch(o), nc = b.newContext.bind(b), np = b.newPage.bind(b);
  b.newContext = async (x) => { const c = await nc(x); await c.addInitScript(init, TC); return c; };
  b.newPage = async (x) => { const p = await np(x); await p.addInitScript(init, TC); return p; }; return b; };
