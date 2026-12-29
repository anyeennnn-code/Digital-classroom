const fs=require('fs'); global.window={}; global.store={get:(k,d)=>d}; global.css=()=>''; global.lc=s=>s; global.vn=(v,d)=>String(+(+v).toFixed(d==null?2:d)).replace('.',','); global.$=()=>null; global.$$=()=>[];
let BENCH_DEF=null; global.BENCH={reg:(k,d)=>{BENCH_DEF=d;},S:()=>null,addItem:()=>({p:{}}),wire:()=>{}};
eval(fs.readFileSync(__dirname+'/../modules/stem/tt86.js','utf8')+';global.TT86=TT86;'); eval(fs.readFileSync(__dirname+'/../modules/stem/b_stem.js','utf8'));
const T=window.STEMX.T; let md='# Danh mục thiết bị giáo dục STEM theo Thông tư 86/2026/TT-BGDĐT và linh kiện mô phỏng trong Xưởng thiết kế\n\nNguồn: '+TT86.so+' (Phụ lục 2: cấp THCS; Phụ lục 3: cấp THPT). Cột cuối là các linh kiện ảo trong phân hệ Thí nghiệm STEM → Xưởng thiết kế của Phòng Học Số, dùng để chạy thử sản phẩm trước khi làm thật.\n';
for(const lv of ['thcs','thpt']){ md+='\n## Cấp '+TT86.lv[lv]+' ('+TT86.pl[lv]+', '+TT86[lv].length+' thiết bị)\n';
 TT86.groups.forEach((g,gi)=>{ md+='\n### '+(gi+1)+'. '+g[1]+'\n\n| STT | Tên thiết bị | Chức năng giáo dục | Ghi chú | Mô phỏng trong Xưởng |\n|---|---|---|---|---|\n';
  TT86[lv].filter(d=>d[1]===g[0]).forEach(d=>{ const sims=Object.keys(T).filter(t=>T[t].tt&&T[t].tt[lv]&&T[t].tt[lv].includes(d[0])).map(t=>T[t].n); md+='| '+d[0]+' | '+d[2]+' | '+d[3]+' | '+d[5]+' | '+(sims.join('; ')||'—')+' |\n'; }); }); }

fs.writeFileSync('tt86_danhmuc.md',md); console.log(md.length, md.split('\n').length);
