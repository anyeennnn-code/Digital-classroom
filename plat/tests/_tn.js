/* Trợ giúp cho t_danhmuc.js, t_khoa.js, t_tulap.js: máy chủ http cho dist/, trang giao diện mới (dựng bằng build.py --moi trước) */
const {chromium}=require('playwright'), http=require('http'), fs=require('fs'), path=require('path'), D=path.resolve(__dirname,'../dist');
const TY={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webp':'image/webp','.css':'text/css','.svg':'image/svg+xml','.mjs':'text/javascript','.png':'image/png'};
exports.chay=async nhom=>{ let dat=0,loi=0; const ok=(v,n,x)=>{ if(v) dat++; else loi++; console.log('  '+(v?'✔':'✘')+' '+n+(v||x===undefined?'':' '+JSON.stringify(x))); };
  const sv=http.createServer((q,r)=>{ const f=path.join(D,decodeURIComponent(q.url.split(/[?#]/)[0])); fs.readFile(f,(e,b)=>{ r.writeHead(e?404:200,{'content-type':TY[path.extname(f)]||'application/octet-stream'}); r.end(e?'':b); }); }).listen(0); const U='http://127.0.0.1:'+sv.address().port;
  const b=await chromium.launch(), ERR=[];
  const page=async(w=1366,h=768,o={})=>{ const p=await b.newPage({viewport:{width:w,height:h},colorScheme:o.toi?'dark':'light'}); p.on('pageerror',e=>ERR.push(e.message)); await p.route(/^https:/,r=>r.abort()); if(o.tach!==undefined) await p.addInitScript(o.tach?exports.TACH:exports.KHONG_TACH); if(o.ls) await p.addInitScript(l=>{ if(!sessionStorage.getItem('__ls')){ sessionStorage.setItem('__ls','1'); Object.keys(l).forEach(k=>localStorage.setItem('phs.'+k,JSON.stringify(l[k]))); } },o.ls); if(o.lang) await p.addInitScript(l=>localStorage.setItem('phs.lang',JSON.stringify(l)),o.lang); await p.goto(U+'/w_moi.html'+(o.hash||'#thi-nghiem')); await p.waitForFunction(()=>window.DANH_MUC&&(DANH_MUC.g||curView!=='thi-nghiem')); await p.waitForTimeout(400); return p; };
  const loc=process.argv.slice(2);
  /* tối đa CPU nhóm cùng lúc: mở hết một lượt thì trang vẽ chậm, mục có thời gian chờ cố định hỏng oan */
  const viec=Object.keys(nhom).filter(k=>!loc.length||loc.includes(k)), tho=async()=>{ for(let k;k=viec.shift();) try{ await nhom[k]({ok,page,ERR}); }catch(e){ ok(false,k+': '+e.message.slice(0,300)); } };
  await Promise.all(Array.from({length:Math.max(2,Math.min(6,require('os').cpus().length))},tho));
  ok(!ERR.length,'không có lỗi trang',ERR.slice(0,5)); await b.close(); sv.close(); console.log(dat+'/'+(dat+loi)); process.exit(loi?1:0); };
/* thao tác chuột thật trên bàn */
exports.ban=p=>{ const E=(f,a)=>p.evaluate(f,a); return { E,
  st:()=>E(()=>{ const s=BENCH.S(); return {n:s.items.filter(o=>o.bench===s.bench).length,w:s.wires.filter(o=>o.bench===s.bench).length,sel:s.sel,khoa:KHO.lock()}; }),
  keo:async(a,c)=>{ await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move((a[0]+c[0])/2,(a[1]+c[1])/2,{steps:3}); await p.mouse.move(...c,{steps:3}); await p.mouse.up(); await p.waitForTimeout(100); },
  the:async t=>{ const l=p.locator('#bdCat .bitem[data-t='+t+']').first(); await l.scrollIntoViewIfNeeded(); const r=await l.boundingBox(); return [r.x+r.width/2,r.y+30]; },
  cv:async(x,y)=>{ const r=await p.locator('#bdCv').boundingBox(); return [r.x+x/1000*r.width,r.y+y/600*r.height]; } }; };
/* bật, tắt cờ mophong_tach_lop dù trang tự đặt lại PHS_FLAGS: page(w,h,{tach:1}), {tach:0}; không ghi thì theo mặc định của trang (bật) */
exports.TACH=()=>{ let v={}; Object.defineProperty(window,'PHS_FLAGS',{configurable:true,get:()=>v,set:x=>{ v=Object.assign(x||{},{mophong_tach_lop:true}); }}); window.PHS_FLAGS={}; };
exports.KHONG_TACH=()=>{ let v={}; Object.defineProperty(window,'PHS_FLAGS',{configurable:true,get:()=>v,set:x=>{ v=Object.assign(x||{},{mophong_tach_lop:false}); }}); window.PHS_FLAGS={}; };
