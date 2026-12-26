// Chạy một kiểm thử cũ trên giao diện mới:  node -r ./tests/_moi.js tests/t_….js
// Mọi trang mở bằng Playwright có PHS_FLAGS.giao_dien_moi bật; toanpad.html mở thẳng thì có lớp gdm như khi nhúng với #gdm.
process.env.MOI = '1';
// NoteMath: công cụ chia bốn thẻ; ở đây hiện mọi nút để kiểm chức năng từng nút (việc chia thẻ kiểm ở t_notemath_moi.js).
const NM = /t_(notemath|pdfjs)/.test(process.argv[1] || '') && '.tb-group.nm-an{display:flex!important}.tb-btn.nm-an:not([hidden]){display:inline-flex!important}.tb-group.nm-an[hidden]{display:none!important}'.replace(/(^|\})(\.)/g, '$1html.gdm body #v-notemath $2');
const { chromium } = require('playwright'), launch = chromium.launch.bind(chromium);
const init = (nm) => { window.PHS_FLAGS = Object.assign({ giao_dien_moi: true }, window.PHS_FLAGS || {});
  if (nm) document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = nm; document.head.append(s); });
  if (!/toanpad\.html$/.test(location.pathname)) return;
  const g = () => document.documentElement && (document.documentElement.classList.add('gdm'), true); if (!g()) new MutationObserver((m, o) => { if (g()) o.disconnect(); }).observe(document, { childList: true }); };
chromium.launch = async (o) => { const b = await launch(o), nc = b.newContext.bind(b), np = b.newPage.bind(b);
  b.newContext = async (x) => { const c = await nc(x); await c.addInitScript(init, NM); return c; };
  b.newPage = async (x) => { const p = await np(x); await p.addInitScript(init, NM); return p; }; return b; };
