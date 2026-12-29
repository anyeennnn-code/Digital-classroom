// Chạy một kiểm thử có sẵn khi công tắc tách bài theo lớp tắt (91 bài):  TACH=0 node -r ./tests/_tach.js tests/t_….js ; không có TACH=0 thì ép bật (mặc định của trang đã bật)
const { chromium } = require('playwright'), launch = chromium.launch.bind(chromium), T = require('./_tn.js'), TACH = process.env.TACH === '0' ? T.KHONG_TACH : T.TACH;
chromium.launch = async (o) => { const b = await launch(o), nc = b.newContext.bind(b), np = b.newPage.bind(b);
  b.newContext = async (x) => { const c = await nc(x); await c.addInitScript(TACH); return c; };
  b.newPage = async (x) => { const p = await np(x); await p.addInitScript(TACH); return p; }; return b; };
