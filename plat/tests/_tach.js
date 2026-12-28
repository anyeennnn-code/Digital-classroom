// Chạy một kiểm thử có sẵn khi công tắc tách bài theo lớp bật:  node -r ./tests/_tach.js tests/t_….js
const { chromium } = require('playwright'), launch = chromium.launch.bind(chromium), { TACH } = require('./_tn.js');
chromium.launch = async (o) => { const b = await launch(o), nc = b.newContext.bind(b), np = b.newPage.bind(b);
  b.newContext = async (x) => { const c = await nc(x); await c.addInitScript(TACH); return c; };
  b.newPage = async (x) => { const p = await np(x); await p.addInitScript(TACH); return p; }; return b; };
