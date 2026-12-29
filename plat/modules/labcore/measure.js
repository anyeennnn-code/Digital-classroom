/* ===== Lõi đo lường của Thí nghiệm ảo (giai đoạn 3 kế hoạch tách hai phân hệ) – window.MEAS =====
   Nguyên tắc: không có dụng cụ thì không có số. Mọi số đo đi qua một dụng cụ có giới hạn đo (GHĐ), độ chia nhỏ nhất (ĐCNN),
   sai số dụng cụ, nhiễu ngẫu nhiên mỗi lần đọc và (tùy bài) một nguồn sai số hệ thống ẩn.

   Dụng cụ: { range:[min,max], unit, div (ĐCNN), dec (số chữ số khi hiện), display:'needle'|'scale'|'digital',
              err (sai số dụng cụ, mặc định div/2), noise (độ lệch chuẩn của nhiễu, mặc định 0,3·div),
              overrange:'pin' (kim chạm đầu thang) | 'OL' (màn số báo OL) | 'damage' (vượt quá 2 lần GHĐ thì hỏng, ví dụ đứt cầu chì đồng hồ) }
   Nhiễu tất định: seed = hash(mã máy cục bộ + tên bài + khóa dụng cụ + số thứ tự lần đọc). Mã máy sinh một lần, lưu ở store 'lab.device'.
   Lần đọc thứ n của bàn lưu ở s.x['rn_<bàn>'] nên mở lại bài (hoặc tải lại trang) cho đúng chuỗi số cũ.
   Chế độ “Làm quen dụng cụ” (s.x['quiet_<bàn>']): tắt nhiễu ngẫu nhiên, giữ làm tròn theo ĐCNN và GHĐ. */
(function(){
function hash(str){ let h=2166136261>>>0; for(let i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
function mulberry(a){ return function(){ a|=0; a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function device(){ let d=store.get('lab.device',null); if(!d){ d=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4); store.set('lab.device',d); } return d; }
const rng=key=>mulberry(hash(device()+'|'+key));
/* phân phối chuẩn (Box–Muller) từ bộ sinh tất định */
function gauss(r){ const u=Math.max(1e-12,r()), v=r(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
function benchKey(s){ return s&&s.bench!=null?String(s.bench):''; }
function title(s){ const b=benchKey(s); return (s&&s.x&&s.x['title_'+b])||(s&&s.x&&s.x['title_'])||'tự lắp'; }
/* tên dùng để gieo số ngẫu nhiên: bài đã đổi tên vẫn gieo theo tên gốc nên số đo của bài đã lưu không đổi */
const gieo=s=>window.LabCore?LabCore.tenGoc(title(s)):title(s);
function counter(s){ return (s&&s.x&&s.x['rn_'+benchKey(s)])||0; }
function quiet(s){ return !!(s&&s.x&&s.x['quiet_'+benchKey(s)]); }
/* nguồn sai số hệ thống ẩn: mỗi bài 0 hoặc 1 nguồn. Có nguồn hay không quyết định theo mã máy + tên bài (40 % không có);
   nếu có, dụng cụ được đọc đầu tiên trong bài mang nguồn đó: kim / vạch số 0 lệch 1 ĐCNN. Lưu ở s.x['sys_<bàn>'] để mở lại vẫn như cũ. */
function sysOffset(s,kind,inst){ if(!s||!s.x) return 0; const k='sys_'+benchKey(s); let c=s.x[k];
  if(c===undefined){ const r=rng('sys|'+gieo(s)); c=s.x[k]=r()<0.4?'':null; }
  if(c==='') return 0;
  if(c===null){ const r=rng('sys|'+gieo(s)+'|'+kind); c=s.x[k]={kind:kind,off:r()<0.5?-1:1,name:inst.name||''}; }
  return c.kind===kind?c.off*inst.div:0; }
function sysInfo(s){ const c=s&&s.x&&s.x['sys_'+benchKey(s)]; if(!c) return I18N.t('Bài này không có nguồn sai số hệ thống ẩn.'); return I18N.t('Nguồn sai số hệ thống ẩn')+': '+I18N.t(c.name||c.kind)+' '+I18N.t(c.off>0?'chỉ lớn hơn giá trị thật':'chỉ nhỏ hơn giá trị thật')+' '+Math.abs(c.off)+' '+I18N.t('độ chia nhỏ nhất (lệch vạch số 0)')+'.'; }
function round(v,div){ const k=Math.round(v/div); return +(k*div).toFixed(Math.max(0,-Math.floor(Math.log10(div))+1)); }
/* số chỉ giữ đủ chữ số theo ĐCNN (0,50 A chứ không phải 0,5 A) */
const fx=(v,d)=>{ let t=(Object.is(+v.toFixed(d),-0)?0:v).toFixed(d); if(/^-0(\.0*)?$/.test(t)) t=t.slice(1); return t.replace('.',',').replace('-','−'); };
function decOf(inst){ if(inst.dec!=null) return inst.dec; return Math.max(0,-Math.floor(Math.log10(inst.div)+1e-9)); }
/* đọc dụng cụ: trả về {v, text, over, damaged, inst}. peek=true: xem số đang hiện (cùng nhiễu với lần ghi kế tiếp), không tăng bộ đếm */
function read(inst,val,ctx){ ctx=ctx||{}; const s=ctx.s, key=ctx.key||inst.unit||'m';
  if(ctx.o&&ctx.o.p&&ctx.o.p.damaged) return {v:null,text:I18N.t('Hỏng'),damaged:true,inst:inst};
  if(val==null||!isFinite(val)) return {v:null,text:'—',inst:inst};
  const lo=inst.range[0], hi=inst.range[1], err=inst.err!=null?inst.err:inst.div/2, sd=inst.noise!=null?inst.noise:0.3*inst.div;
  let v=val+sysOffset(s,ctx.kind||key,inst);
  if(!quiet(s)){ const r=rng('n|'+gieo(s)+'|'+key+'|'+counter(s)); v+=gauss(r)*sd; }
  let over=false;
  if(v<lo&&val>=lo-3*inst.div) v=lo; /* giá trị thật ở sát số 0, nhiễu / lệch số 0 đẩy xuống dưới thang: dụng cụ chỉ 0 chứ không báo vượt thang */
  if(v>hi||v<lo){ over=true; const ov=inst.overrange||'pin';
    if(ov==='damage'&&Math.abs(val)>2*Math.max(Math.abs(hi),Math.abs(lo))){ if(ctx.o&&ctx.o.p) ctx.o.p.damaged=true; return {v:null,text:I18N.t('Hỏng'),damaged:true,over:true,inst:inst}; }
    if(ov==='OL'||inst.digital) return {v:null,text:'OL',over:true,inst:inst}; /* dụng cụ hiện số không có kim chạm đầu thang: màn báo OL */
    v=v>hi?hi:lo; }
  v=round(v,inst.div); if(Object.is(v,-0)) v=0;
  return {v:v,text:fx(v,decOf(inst))+(inst.unit?(inst.unit==='°'?'':' ')+inst.unit:''),over:over,err:err,inst:inst}; }
/* ghi một lần đọc: tăng bộ đếm lần đọc của bàn (lần ghi sau có nhiễu khác) */
function tick(s){ if(!s||!s.x) return; const k='rn_'+benchKey(s); s.x[k]=(s.x[k]||0)+1; }
/* mức trình bày theo cấp học (CT GDPT 2018): KHTN 6 chỉ đọc đúng, không tính sai số; KHTN 7–9 đo lặp, lấy trung bình;
   Vật lí 10–12 trung bình ± Δ; Hóa học, Sinh học nói “độ lặp lại” chứ không dùng chữ “sai số”. Lấy lớp từ phần đầu mục yêu cầu cần đạt. */
function level(subj,ttl){ const y=typeof BENCH!=='undefined'&&BENCH.ycOf?BENCH.ycOf(subj,ttl):null, c=y&&y.c?String(y.c).split(' – ')[0]:'';
  const g=(c.match(/\b(1[0-2]|[6-9])\b/g)||[]).map(Number), min=g.length?Math.min(...g):0;
  if(subj==='hoa'||subj==='sinh') return 'lap';
  if(/KHTN/.test(c)&&min===6&&g.every(x=>x===6)) return 'k6';
  if(/KHTN/.test(c)||(min&&min<=9)) return 'k79';
  return 'thpt'; }
/* thống kê một cột số đo: trung bình, Δ (sai số tuyệt đối trung bình + sai số dụng cụ), độ lặp lại (max − min) */
function stats(vals,err){ const a=vals.filter(v=>typeof v==='number'&&isFinite(v)); if(!a.length) return null; const n=a.length, m=a.reduce((x,y)=>x+y,0)/n;
  const dr=a.reduce((x,y)=>x+Math.abs(y-m),0)/n; return {n:n,mean:m,dRand:dr,delta:dr+(err||0),spread:Math.max(...a)-Math.min(...a)}; }
/* thư viện dụng cụ chuẩn dùng chung (giai đoạn 3, đợt 2). Mỗi bài có thể ghi đè bằng tham số thứ năm của MEAS.r */
/* Dụng cụ chuẩn. Thông số đối chiếu với TT38/2021 (KHTN THCS) và TT39/2021 (Vật lí, Hóa học THPT) – bảng ở docs/thi-nghiem/THONG-SO-THIET-BI.md */
const LIB={
  timer:{range:[0,99.999],unit:'s',div:0.001,dec:3,noise:0.0004,overrange:'OL',display:'digital',name:'Đồng hồ đo thời gian hiện số'},
  vsensor:{range:[-5,5],unit:'m/s',div:0.001,dec:3,noise:0.002,overrange:'pin',display:'digital',name:'Cảm biến chuyển động'},
  ruler:{range:[0,100],unit:'cm',div:0.1,dec:1,noise:0.04,overrange:'pin',display:'scale',name:'Thước có vạch chia milimét'},
  meter:{range:[0,2],unit:'m',div:0.001,dec:3,noise:0.0004,overrange:'pin',display:'scale',name:'Thước mét'},
  thermo:{range:[-20,110],unit:'°C',div:0.1,dec:1,noise:0.05,overrange:'pin',display:'digital',name:'Nhiệt kế điện tử'},
  joule:{range:[0,99999],unit:'J',div:1,dec:0,noise:0.6,overrange:'OL',display:'digital',name:'Jun kế'},
  bal:{range:[0,240],unit:'g',div:0.1,dec:1,noise:0.04,overrange:'OL',display:'digital',name:'Cân điện tử'},
  balmg:{range:[0,240],unit:'g',div:0.01,dec:2,noise:0.004,overrange:'OL',display:'digital',name:'Cân điện tử (0,01 g)'},
  pgauge:{range:[0,250],unit:'kPa',div:0.5,dec:1,noise:0.15,overrange:'pin',display:'needle',name:'Áp kế'},
  syringe:{range:[0,60],unit:'cm³',div:0.5,dec:1,noise:0.1,overrange:'pin',display:'scale',name:'Xi lanh có vạch chia'},
  protractor:{range:[-90,90],unit:'°',div:1,dec:0,noise:0.3,overrange:'pin',display:'scale',name:'Thước đo góc'},
  force:{range:[0,5],unit:'N',div:0.1,dec:1,noise:0.03,overrange:'pin',display:'scale',name:'Lực kế'},
  mN:{range:[0,50],unit:'mN',div:0.1,dec:1,noise:0.04,overrange:'pin',display:'digital',name:'Lực kế điện tử'},
  amp:{range:[0,5],unit:'A',div:0.1,dec:1,noise:0.03,overrange:'pin',display:'needle',name:'Ampe kế'},
  mV:{range:[-500,500],unit:'mV',div:0.1,dec:1,noise:0.05,overrange:'pin',display:'digital',name:'Milivôn kế'},
  manom:{range:[-10,10],unit:'kPa',div:0.01,dec:2,noise:0.004,overrange:'pin',display:'digital',name:'Cảm biến áp suất'}
};
/* đọc nhanh bằng dụng cụ chuẩn: MEAS.r(s, 'timer', giá trị thật, khóa, {ghi đè}) */
function rd(s,kind,val,key,over){ const sp=Object.assign({},LIB[kind],over||{}); if(kind==='timer'&&!over&&val>9.9995){ sp.div=0.01; sp.dec=2; } /* đồng hồ đo thời gian hiện số: thang 9,999 s (0,001 s) tự chuyển sang thang 99,99 s */ return read(sp,val,{s:s,key:kind+'|'+(key||''),kind:kind}); }
window.MEAS={ LIB:LIB, r:rd, sysInfo:sysInfo, device:device, rng:rng, hash:hash, read:read, tick:tick, quiet:quiet, level:level, stats:stats, round:round, dec:decOf,
  setQuiet:(s,v)=>{ if(s&&s.x){ if(v) s.x['quiet_'+benchKey(s)]=1; else delete s.x['quiet_'+benchKey(s)]; } } };
})();
