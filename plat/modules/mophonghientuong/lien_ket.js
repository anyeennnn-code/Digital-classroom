/* ===== Mô phỏng → ToánPad, Giả lập máy tính (phiên bản 110, docs/lien-ket/SPEC.md F3, F7) =====
   Gắn vào mô phỏng đã đăng ký (MPS2.REG) các trường của hợp đồng:
   - data:{x, y, reg, fn?(p) → biểu thức ToánPad theo x, ask, creg?} — mục Lý / Hóa / Sinh có bảng các lần ghi: khung tự dựng tin nhắn ToánPad
     (thống kê hai biến + đường mô hình) và nhiệm vụ máy tính (thống kê, kiểu hồi quy theo tên của máy); creg:false thì không có nút máy tính;
   - toanpad(p, recs, lv) → [tin nhắn] | {need:n} | null, casio(p, recs, lv) → nhiệm vụ | {need:n} | null — mục Toán.
   Khóa hồi quy ToánPad (REGS của 08_thong_ke.js): lin, quad, log, exp, abexp, pow, inv. Biểu thức ToánPad viết dấu nhân, dấu chấm thập phân. */
(function(){
if(!window.MPS2) return;
const R=MPS2.REG, set=(id,o)=>{ if(R[id]) Object.assign(R[id],o); };
const n=v=>String(+(+v).toPrecision(12));                 /* số trong biểu thức ToánPad */
const sg=v=>(v<0?'-':'+')+n(Math.abs(v));                 /* hạng tử kèm dấu */
function poly(cs){ /* cs: hệ số từ bậc cao xuống bậc 0 */ const d=cs.length-1; let s='';
  cs.forEach((c,i)=>{ const k=d-i; if(!c) return; const t=k===0?n(Math.abs(c)):(Math.abs(c)===1?'':n(Math.abs(c))+'*')+(k===1?'x':'x^'+k); s+=(s?(c<0?'-':'+'):(c<0?'-':''))+t; }); return s||'0'; }
/* chữ cho học sinh gõ vào máy (dấu phẩy thập phân, dấu trừ “−”) */
const vt=v=>String(+(+v).toPrecision(10)).replace('.',',').replace('-','−');
function polyT(cs){ const d=cs.length-1; let s=''; cs.forEach((c,i)=>{ const k=d-i; if(!c) return; const t=k===0?vt(Math.abs(c)):(Math.abs(c)===1?'':vt(Math.abs(c)))+(k===1?'X':k===2?'X²':'X³'); s+=(s?(c<0?' − ':' + '):(c<0?'−':''))+t; }); return s||'0'; }
const NEED=3;

/* ---- Lý / Hóa / Sinh: bảng các lần ghi → thống kê hai biến ---- */
set('ly.nhiet.khi-ap-suat',{data:{x:'V',y:'p',reg:'inv',fn:p=>{ return null; }, ask:'Giữ nguyên nhiệt độ và lượng khí khi ghi. Hệ số b của y = a + b/x xấp xỉ đại lượng nào của khối khí, và vì sao a gần bằng 0?'}});
set('ly.dien.dinh-luat-ohm',{data:{x:'U',y:'I',reg:'lin',fn:p=>null, ask:'Hệ số b của y = a + bx bằng nghịch đảo của đại lượng nào của dây dẫn? Từ b, tính điện trở của dây.'}});
set('ly.song.con-lac-don',{data:{x:'l',y:'T',reg:'pow',fn:p=>'2*pi*sqrt(x/'+n(p.g||9.81)+')', ask:'Số mũ b của y = a·x^b gần bằng bao nhiêu? Điều đó cho biết chu kì phụ thuộc chiều dài dây như thế nào?'}});
set('ly.song.song-dung',{data:{x:'f',y:'lam',reg:'inv',fn:p=>p.v?n(p.v)+'/x':null, ask:'Hệ số b của y = a + b/x có ý nghĩa vật lí gì đối với sóng trên dây?'}});
set('ly.song.giao-thoa-young',{data:{x:'D',y:'i',reg:'lin',fn:p=>null, ask:'Hệ số b của y = a + bx bằng tỉ số nào giữa bước sóng và khoảng cách hai khe?'}});
set('ly.truong.tu-truong-dong-thang',{data:{x:'r',y:'B',reg:'inv',fn:p=>null, ask:'Cảm ứng từ thay đổi thế nào khi khoảng cách tới dây tăng gấp đôi? Hệ số b phụ thuộc vào đại lượng nào của dòng điện?'}});
set('ly.truong.electron-tu-truong',{data:{x:'B',y:'r',reg:'inv',fn:p=>null, ask:'Bán kính quỹ đạo thay đổi thế nào khi cảm ứng từ tăng gấp đôi?'}});
set('ly.co.toc-do-phanh',{data:{x:'v0',y:'d',reg:'quad',fn:p=>null, ask:'Hệ số b (bậc nhất) gắn với quãng đường phản ứng, hệ số c (bậc hai) gắn với quãng đường phanh. Khi tốc độ tăng gấp đôi, phần nào tăng nhanh hơn?'}});
set('ly.hn.phan-ra',{data:{x:'t',y:'N',reg:'exp',pos:true,fn:p=>null, ask:'Từ hệ số b của y = a·e^(bx), tính chu kì bán rã T = ln 2 / |b| và so với chu kì bán rã đã đặt.'}});
set('hoa.dh.dien-phan',{data:{x:'t',y:'mCu',reg:'lin',fn:p=>null, ask:'Khối lượng Cu tăng đều theo thời gian. Hệ số b của y = a + bx phụ thuộc vào cường độ dòng điện như thế nào (định luật Faraday)?'}});
set('hoa.ts.toc-do-phan-ung',{data:{x:'T',y:'v0',reg:'exp',pos:true,fn:p=>null, ask:'Từ hệ số b của y = a·e^(bx), tốc độ phản ứng tăng bao nhiêu lần khi nhiệt độ tăng 10 °C (e^(10b))? So với hệ số nhiệt độ Van’t Hoff.'}});
set('sinh.tdc.quang-hop',{data:{x:'I',y:'Pn',reg:null,creg:false,fn:p=>null}});
set('sinh.vs.sinh-truong-vi-khuan',{data:{x:'t',y:'lgN',reg:'lin',fn:p=>null, ask:'Ở pha lũy thừa, lg N tăng đều theo thời gian. Từ hệ số b, tính thời gian thế hệ g = lg 2 / b.'}});

/* ---- Toán: hàm số sang ToánPad (đồ thị), sang máy tính (bảng giá trị) ---- */
const G=e=>({toanpad:'graph',expr:e});
set('toan.ds.ham-bac-hai',{ toanpad:p=>[G(poly([p.a,p.b,p.c]))],
  casio:p=>({kind:'table',title:'Hàm số bậc hai',f:polyT([p.a,p.b,p.c]),fn:x=>p.a*x*x+p.b*x+p.c,start:-4,end:4,step:1,ask:'Trong bảng, giá trị của f(x) đổi chiều tăng – giảm ở đâu? So với hoành độ đỉnh −b/(2a).'}) });
set('toan.ds.cuc-tri-bac-ba',{ toanpad:p=>[G(poly([p.a,p.b,p.c,p.d])),G(poly([3*p.a,2*p.b,p.c]))],
  casio:p=>({kind:'table',title:'Cực trị của hàm số bậc ba',f:polyT([p.a,p.b,p.c,p.d]),fn:x=>((p.a*x+p.b)*x+p.c)*x+p.d,start:-3,end:3,step:0.5,ask:'Giữa hai giá trị x nào thì f(x) đổi từ tăng sang giảm hoặc ngược lại? Đó là gần điểm cực trị nào?'}) });
set('toan.ds.mu-logarit',{ toanpad:p=>p.a>0&&p.a!==1?[G(n(p.a)+'^x'),G('log('+n(p.a)+',x) | 0<x<20')]:null,
  casio:p=>p.a>0&&p.a!==1?{kind:'table',title:'Hàm số mũ',f:vt(p.a)+'^X',fn:x=>Math.pow(p.a,x),start:-3,end:3,step:1,ask:'Khi x tăng thêm 1, giá trị của hàm số được nhân với số nào?'}:null });
set('toan.ds.duong-tron-luong-giac',{ toanpad:()=>[G('sin(x)'),G('cos(x)')] });
const FNS={sq:['x^2',x=>x*x,x=>2*x],cu:['x^3-2*x',x=>x*x*x-2*x,x=>3*x*x-2],sn:['sin(x)',Math.sin,Math.cos],ex:['exp(x)',Math.exp,Math.exp],sr:['sqrt(x)',x=>Math.sqrt(x),x=>0.5/Math.sqrt(x)]};
set('toan.ds.cat-tuyen-tiep-tuyen',{ toanpad:p=>{ const F=FNS[p.f]; if(!F) return null; const y0=F[1](p.x0), k=F[2](p.x0); if(!isFinite(y0)||!isFinite(k)) return [G(F[0])];
  return [G(F[0]),G(n(k)+'*(x'+sg(-p.x0)+')'+sg(y0))]; } });
const RFN={sq:'x^2',lin:'x+1',sn:'sin(x)',sr:'sqrt(x)'};
set('toan.ds.tong-riemann',{ toanpad:p=>RFN[p.f]?[G(RFN[p.f]+' | '+n(p.a)+'<x<'+n(p.b))]:null });
set('toan.ds.cap-so-nhan',{ toanpad:p=>{ const pts=[]; for(let k=1;k<=p.n;k++) pts.push([k,p.u1*Math.pow(p.q,k-1)]); return [{toanpad:'graphData',funcs:[],points:[pts]}]; } });
set('toan.tc.hop-khong-nap',{ toanpad:p=>[G('x*('+n(p.a)+'-2*x)^2 | 0<x<'+n(p.a/2))],
  casio:p=>({kind:'table',title:'Hộp không nắp',f:'X('+vt(p.a)+' − 2X)²',fn:x=>x*Math.pow(p.a-2*x,2),start:0,end:p.a/2,step:p.a/12,ask:'Trong bảng, x nào cho thể tích lớn nhất? So với x = a/6.'}) });
set('toan.tc.lai-don-lai-kep',{ toanpad:p=>{ const r=p.r/100, m=p.m==='nam'?1:p.m==='quy'?4:12;
    return [G(n(p.P)+'*(1+'+n(r)+'*x) | 0<x<'+n(p.n)),G(n(p.P)+'*(1+'+n(r/m)+')^('+m+'*x) | 0<x<'+n(p.n))]; },
  casio:p=>{ const r=p.r/100, m=p.m==='nam'?1:p.m==='quy'?4:12; return {kind:'table',title:'Lãi kép',f:vt(p.P)+'(1 + '+vt(r/m)+')^('+m+'X)',fn:x=>p.P*Math.pow(1+r/m,m*x),start:0,end:p.n,step:1,ask:'Sau mỗi năm, số tiền được nhân với số nào? Vì sao khoảng cách giữa lãi kép và lãi đơn ngày càng lớn?'}; } });
set('toan.tc.tra-gop',{ toanpad:p=>{ const r=p.r/100/12; if(!r) return null; return [G(n(p.P)+'*'+n(r)+'*(1+'+n(r)+')^(12*x)/((1+'+n(r)+')^(12*x)-1) | 1<x<30')]; } });
set('toan.tc.quy-hoach-tuyen-tinh',{ toanpad:()=>[G('2*x+y<=10'),G('x+3*y<=15'),G('x>=0'),G('y>=0')] });
set('toan.tc.khau-phan',{ toanpad:()=>[G('2*x+y>=8'),G('x+2*y>=6'),G('x>=0'),G('y>=0')] });
['toan.hh.lang-tru-chop','toan.hh.tru-non-cau'].forEach(id=>set(id,{ toanpad:()=>[{toanpad:'tab',tab:'solid'}] }));
const nums=s=>String(s).split(/[;\s]+/).map(x=>x.replace(',','.').replace('−','-')).filter(x=>x!=='').map(Number);
set('toan.tk.ngoai-le',{ toanpad:p=>{ const a=nums(p.s); return a.length&&a.every(isFinite)?[{toanpad:'stat',kind:'one',rows:a.map(v=>[v,0,1])}]:null; },
  casio:p=>{ const a=nums(p.s); return a.length>=4&&a.every(isFinite)?{kind:'stat',title:'Giá trị ngoại lệ',cols:['x'],rows:a.map(v=>[v]),reg:'1var',ask:'So số trung bình và độ lệch chuẩn khi có và khi bỏ giá trị khác thường. Giá trị ngoại lệ ảnh hưởng tới số đặc trưng nào nhiều hơn?'}:null; } });
})();
