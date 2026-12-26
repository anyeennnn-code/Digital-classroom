/* Chụp ảnh thẻ bài cho danh mục của giao diện mới (docs/giao-dien/SPEC-GIAO-DIEN-MOI.md mục 9.4): mở từng bài mẫu, cắt sát thiết bị theo khung 16:9, nền trắng.
   Chạy sau `python3 build.py --moi`:  node tools/gen_the_bai.js [thi-nghiem|stem]
   Kết quả: modules/thinghiem/anh-thi-nghiem/anh.js, modules/stem/anh-stem/anh.js – một tệp cho cả phân hệ, chỉ nạp khi mở danh mục. Thêm bài hoặc đổi hình vẽ thì chạy lại (t_danhmuc.js báo bài thiếu ảnh). */
const {chromium}=require('playwright'), fs=require('fs'), path=require('path'), P=path.resolve(__dirname,'..');
const VIEC={'thi-nghiem':{mon:['ly','hoa','sinh'],ra:'modules/thinghiem/anh-thi-nghiem/anh.js'},
  'stem':{mon:['stem'],ra:'modules/stem/anh-stem/anh.js'}};
(async()=>{ const b=await chromium.launch(); for(const v of process.argv.slice(2).length?process.argv.slice(2):Object.keys(VIEC)){ const O={}, K=VIEC[v];
  await Promise.all(K.mon.map(async m=>{ const p=await b.newPage({viewport:{width:1600,height:950}}); await p.route(/^https?:/,r=>r.abort()); await p.goto('file://'+P+'/dist/w_moi.html#'+v); await p.waitForFunction(v=>{ const g=v==='stem'?window.STEM_DM:window.DANH_MUC&&DANH_MUC.g; if(!g) return false; window.MO=v==='stem'?(m,n)=>g.mo(n):g.mo; window.DS=g.items; return true; },v);
    const L=await p.evaluate(m=>{ ART.benchTop=()=>{}; return DS.filter(x=>m==='stem'||x.m===m).map(x=>x.n); },m);
    for(const n of L) O[m+'|'+n]=await p.evaluate(async([m,n])=>{ MO(m,n); LabCore.S().sel=null; await new Promise(k=>setTimeout(k,330)); LabView.draw(); const c=document.querySelector('#bdCv'), s=LabCore.S(), f=c.width/1000; let a=1e9,b=1e9,x=-1e9,y=-1e9;
      s.items.filter(o=>o.bench===s.bench).forEach(o=>{ const q=LabCore.bbox(o); a=Math.min(a,q.x0); b=Math.min(b,q.y0); x=Math.max(x,q.x1); y=Math.max(y,q.y1+10); }); a-=24; b-=26; x+=24; y+=20; a=Math.max(0,a); b=Math.max(0,b); x=Math.min(1000,x); y=Math.min(600,y);
      let w=x-a,h=y-b; if(w<360){ a-=(360-w)/2; w=360; } if(w/h<16/9){ const d=h*16/9-w; a-=d/2; w+=d; } else { const d=w*9/16-h; b-=d/2; h+=d; }
      const k=document.createElement('canvas'); k.width=560; k.height=315; const g=k.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,560,315); g.imageSmoothingQuality='high'; g.drawImage(c,a*f,b*f,w*f,h*f,0,0,560,315); return k.toDataURL('image/webp',.74); },[m,n]); await p.close(); }));
  const T=[].concat(...K.mon.map(m=>Object.keys(O).filter(k=>k.startsWith(m+'|')))); fs.writeFileSync(path.join(P,K.ra),'/* Ảnh thẻ bài, sinh bằng tools/gen_the_bai.js – không sửa tay */\nDANH_MUC.anh('+JSON.stringify(v)+',{\n'+T.map(k=>JSON.stringify(k)+':'+JSON.stringify(O[k])).join(',\n')+'\n});\n'); console.log(v+': '+T.length+' ảnh, '+Math.round(fs.statSync(path.join(P,K.ra)).size/1024)+' KB'); }
  await b.close(); })().catch(e=>{ console.error(e.message); process.exit(1); });
