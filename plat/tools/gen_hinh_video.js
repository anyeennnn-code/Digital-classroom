/* Hình thẻ “Video bài giảng” của Trang chủ (modules/trangchu/trang-chu/video.webp, video-toi.webp): chụp hai thẻ thật của Thư viện video, đặt trên nền xanh như các thẻ khác.
   Chạy trong plat sau python3 build.py --moi: node tools/gen_hinh_video.js. Hai video dưới đây chép từ bảng videos (29/12/2026). */
const THU_VIEN = `window.PHS_CONFIG={video:{backend:'supabase',url:'https://x.supabase.co',key:'k'}}; { const f0=window.fetch; window.fetch=(u,o)=>/rest\\/v1\\/videos/.test(String(u))?Promise.resolve({ok:true,json:async()=>[
 {id:1,title:'[CASIO fx-880BTG PLUS] Hướng dẫn tính Giá trị tuyệt đối và phần trăm',subject:'Toán',grade:'',descr:'',url:'https://youtu.be/JtJKfrOsgTI',created_at:'2026-12-10'},
 {id:2,title:'[ÔN THI HSG - THCS] TÍNH GIÁ GỐC CỦA MỘT SẢN PHẨM CÙNG CASIO fx 880BTG PLUS',subject:'Toán',grade:'Lớp 9',descr:'',url:'https://youtu.be/VgfhCN_zJZU',created_at:'2026-12-09'}]}):f0(u,o); }`;
module.exports = { THU_VIEN };
if (require.main === module) (async () => {
  const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), http = require('http'), { execFileSync } = require('child_process');
  const D = path.join(__dirname, '../dist'), RA = path.join(__dirname, '../modules/trangchu/trang-chu'), KIEU = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp' };
  const sv = http.createServer((q, r) => fs.readFile(path.join(D, decodeURIComponent(q.url.split('?')[0])), (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': KIEU[path.extname(q.url.split('?')[0])] || 'application/octet-stream' }); r.end(b); })).listen(0); await new Promise((o) => sv.once('listening', o));
  const b = await chromium.launch();
  for (const toi of [false, true]) { const p = await b.newPage({ viewport: { width: 960, height: 720 } }); await p.addInitScript(THU_VIEN); await p.addInitScript((t) => localStorage.setItem('phs.theme', JSON.stringify(t ? 'dark' : 'light')), toi);
    await p.route(/^https:/, (r) => r.abort()); await p.goto('http://127.0.0.1:' + sv.address().port + '/moi.html#video'); await p.waitForSelector('.vcard', { timeout: 15000 }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
    await p.evaluate((toi) => { const g = document.querySelector('#vdList'), k = document.createElement('div'), V = document.querySelector('#v-video'); k.style.cssText = 'position:fixed;inset:0;z-index:99999;display:grid;place-items:center;background:' + (toi ? 'linear-gradient(#12294a,#1b3d6b)' : 'linear-gradient(#d6e8fb,#bad7f6)'); V.append(k); k.append(g); g.style.cssText = 'width:590px;grid-template-columns:1fr 1fr;zoom:1.5'; document.querySelectorAll('#toast,.tour,.tour-box').forEach((e) => e.remove()); }, toi); await p.waitForTimeout(300);
    const f = path.join(D, 'hinh_video.png'); await p.screenshot({ path: f }); execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2],"WEBP",quality=84,method=6)', f, path.join(RA, 'video' + (toi ? '-toi' : '') + '.webp')]); fs.unlinkSync(f); await p.close(); }
  await b.close(); sv.close();
})();
