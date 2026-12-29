/* ================= TOÁN TÀI CHÍNH =================
   15 loại tính toán: lãi đơn, lãi kép (N, I%, PV, PMT, FV), dòng tiền (NPV, IRR, PBP, NFV), khấu trừ nợ, quy đổi lãi suất,
   giá vốn – giá bán – biên lợi nhuận, số ngày, khấu hao (SL, FP, SYD, DB), trái phiếu, hòa vốn, biên an toàn, đòn bẩy hoạt động,
   tài chính, tổng hợp, quy đổi số lượng. Cài đặt: năm 360/365 ngày, thanh toán đầu/cuối kỳ, kỳ trả lãi trái phiếu, cách tính hòa vốn. */
const FKEY='toanpad.fin';
let fset={days:365,pay:'end',odd:'off',bfreq:2,bmode:'term',bep:'amt'}, fcur='simple';
try{ Object.assign(fset,JSON.parse(localStorage.getItem(FKEY)||'{}').set||{}); }catch(e){}
const FSETS=[['days','Số ngày trong năm',[[365,'365 ngày'],[360,'360 ngày']]],['pay','Thời điểm thanh toán',[['end','Cuối kỳ'],['begin','Đầu kỳ']]],['odd','Kỳ lẻ (khi số kỳ N không nguyên)',[['off','Tắt'],['ci','Tính lãi kép cho kỳ lẻ'],['si','Tính lãi đơn cho kỳ lẻ']]],['bfreq','Trái phiếu: trả lãi',[[1,'Hằng năm'],[2,'Nửa năm một lần']]],['bmode','Trái phiếu: kỳ hạn tính theo',[['term','Số kỳ'],['date','Ngày mua, ngày đáo hạn']]],['bep','Hòa vốn: lợi nhuận mong muốn tính theo',[['amt','Số tiền lợi nhuận'],['rate','Tỉ lệ lợi nhuận trên doanh thu (%)']]]];
const fM=v=>typeof v==='number'&&isFinite(v)?new Intl.NumberFormat('vi-VN',{maximumFractionDigits:2}).format(Math.abs(v)<0.005?0:v).replace('-','−'):'—';
/* số trên trục: gọn (triệu, tỷ) */
const fAx=v=>{ const a=Math.abs(v); return a>=1e9?fM(+(v/1e9).toPrecision(4))+' tỷ':a>=1e6?fM(+(v/1e6).toPrecision(4))+' tr':fM(v); };
const fP=v=>typeof v==='number'&&isFinite(v)?new Intl.NumberFormat('vi-VN',{maximumFractionDigits:6}).format(v).replace('-','−'):'—';
/* đọc số kiểu Việt Nam (3.000.000 hoặc 2,5) hoặc kiểu quốc tế (2.5), hoặc biểu thức (1/12, 2^10) */
function fNum(s){ s=String(s==null?'':s).trim().replace(/\s/g,'').replace(/−/g,'-'); if(!s) return NaN; if(s.indexOf(',')>=0) s=s.replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.'); else if(/^-?\d{1,3}(\.\d{3})+$/.test(s)) s=s.replace(/\./g,''); return val(s); }
const FD=(k,l,d,o)=>Object.assign({k:k,l:l,d:d},o||{});
const tvmR=(I,P,C)=>Math.pow(1+I/100/C,C/P)-1;
/* kỳ lẻ (như ClassPad): N = n + f với f là phần lẻ; tắt thì dùng N như số thực; bật thì phần lẻ tính lãi trước (kép: PV·(1+i)^f, đơn: PV·(1+i·f)) rồi tính n kỳ nguyên */
function tvmParts(v){ const r=tvmR(v.I,v.PY,v.CY), N=v.N, f=N-Math.floor(N+1e-9), odd=fset.odd!=='off'&&f>1e-9; const n=odd?Math.floor(N+1e-9):N, pvf=!odd?1:fset.odd==='ci'?Math.pow(1+r,f):1+r*f; return {r:r,n:n,f:odd?f:0,pvf:pvf,g:Math.pow(1+r,n)}; }
function tvmF(v,S){ const q=tvmParts(v), r=q.r; if(Math.abs(r)<1e-12) return v.PV+v.PMT*v.N+v.FV; return v.PV*q.pvf*q.g+v.PMT*(1+r*S)*(q.g-1)/r+v.FV; }
function solveRoot(f,lo,hi){ let a=lo, fa=f(a); const N=400; for(let i=1;i<=N;i++){ const b=lo+(hi-lo)*i/N, fb=f(b); if(isFinite(fa)&&isFinite(fb)&&fa*fb<=0){ let x=a, y=b, fx=fa; for(let k=0;k<200;k++){ const m=(x+y)/2, fm=f(m); if(fx*fm<=0) y=m; else { x=m; fx=fm; } } return (x+y)/2; } a=b; fa=fb; } return NaN; }
function dParse(s){ const m=String(s).match(/^(\d{4})-(\d{2})-(\d{2})$/); return m?Date.UTC(+m[1],+m[2]-1,+m[3]):NaN; }
const dStr=t=>{ const d=new Date(t); return isFinite(t)?String(d.getUTCDate()).padStart(2,'0')+'/'+String(d.getUTCMonth()+1).padStart(2,'0')+'/'+d.getUTCFullYear():'—'; };
const dIso=t=>new Date(t).toISOString().slice(0,10);
function days360(a,b){ const A=new Date(a), B=new Date(b); let d1=A.getUTCDate(), d2=B.getUTCDate(); if(d1===31) d1=30; if(d2===31&&d1===30) d2=30; return (B.getUTCFullYear()-A.getUTCFullYear())*360+(B.getUTCMonth()-A.getUTCMonth())*30+(d2-d1); }
const dDiff=(a,b)=>fset.days===360?days360(a,b):Math.round((b-a)/864e5);
const addMonths=(t,m)=>{ const d=new Date(t); const y=d.getUTCFullYear(), mo=d.getUTCMonth()+m, day=d.getUTCDate(), last=new Date(Date.UTC(y,mo+1,0)).getUTCDate(); return Date.UTC(y,mo,Math.min(day,last)); };
function fChart(o){ // o:{xs, series:[{name,ys,type,color}], xlab, ylab, title}
  const all=[]; o.series.forEach(s=>s.ys.forEach(v=>all.push(v))); const yr=cRange(all,true), xs=o.xs, bar=o.series.some(s=>s.type==='bar');
  const F=chartFrame({W:640,H:340,x0:xs[0]-(bar?0.6:0),x1:xs[xs.length-1]+(bar?0.6:0),y0:yr[0],y1:yr[1],title:o.title,xlab:o.xlab,ylab:o.ylab,L:78,xt:xs.length<=24?xs.map(x=>[x,String(x)]):null,yt:cNice(yr[0],yr[1],5).t.map(v=>[v,fAx(v)])}); let h=F.h;
  const nb=o.series.filter(s=>s.type==='bar').length, bw=Math.max(1,(F.X(1)-F.X(0))*0.7/Math.max(1,nb)); let bi=0;
  o.series.forEach((s,si)=>{ const c=s.color||CCOL[si%8];
    if(s.type==='bar'){ s.ys.forEach((v,i)=>{ if(!isFinite(v)) return; const x=F.X(xs[i])-bw*nb/2+bi*bw, y0=F.Y(0), y=F.Y(v); h+='<rect x="'+cf1(x)+'" y="'+cf1(Math.min(y,y0))+'" width="'+cf1(bw)+'" height="'+cf1(Math.abs(y0-y))+'" fill="'+c+'" fill-opacity=".8"/>'; }); bi++; }
    else { let d=''; s.ys.forEach((v,i)=>{ if(isFinite(v)) d+=(d?' L':'M')+cf1(F.X(xs[i]))+' '+cf1(F.Y(v)); }); h+='<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="2.2"'+(s.dash?' stroke-dasharray="6 4"':'')+'/>'; if(xs.length<=40) s.ys.forEach((v,i)=>{ if(isFinite(v)) h+='<circle cx="'+cf1(F.X(xs[i]))+'" cy="'+cf1(F.Y(v))+'" r="2.8" fill="'+c+'"/>'; }); } });
  o.series.forEach((s,i)=>{ const x=F.L+12+i*150, y=F.T+12; h+='<rect x="'+x+'" y="'+(y-9)+'" width="12" height="10" rx="2" fill="'+(s.color||CCOL[i%8])+'"/>'+cText(x+17,y,s.name,'cl','start'); });
  return h;
}
const tbl=(heads,rows,hi)=>'<table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr'+(hi&&hi(i)?' style="background:var(--accent-soft)"':'')+'>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
function amortRows(PV,PMT,r,N,S){ const R=[]; let B=PV; for(let k=1;k<=N;k++){ const I=S&&k===1?0:B*r, P=PMT-I; B-=P; R.push({k:k,I:I,P:P,B:B}); } return R; }
const FIN=[
  {id:'simple',n:'Lãi đơn',desc:'Tiền lãi không nhập vào gốc: SI = số ngày ÷ (365 hoặc 360) × PV × i. Giá trị tương lai SFV = PV + SI.',uses:['days'],
    f:[FD('days','Số ngày gửi','730'),FD('I','Lãi suất năm I (%)','5'),FD('PV','Vốn gốc PV','3000')],
    run:v=>{ const si=v.days/fset.days*v.PV*v.I/100, xs=[], ys=[]; for(let k=0;k<=10;k++){ xs.push(Math.round(v.days*k/10)); ys.push(v.PV+si*k/10); }
      return {out:[['Tiền lãi SI',fM(si)],['Giá trị tương lai SFV = PV + SI',fM(v.PV+si)]],chart:{xs:xs,series:[{name:'Gốc + lãi',ys:ys}],xlab:'Số ngày',title:'Số tiền theo thời gian gửi'}}; }},
  {id:'tvm',n:'Lãi kép (giá trị theo thời gian)',desc:'Biết bốn trong năm đại lượng N, I%, PV, PMT, FV thì bấm Tính bên cạnh đại lượng còn lại. Tiền bỏ ra ghi số âm, tiền nhận về ghi số dương (gửi 100 triệu: PV = −100.000.000). P/Y: số kỳ trả mỗi năm; C/Y: số lần ghép lãi mỗi năm. Số kỳ N không nguyên: phần lẻ tính theo cài đặt Kỳ lẻ.',uses:['pay','odd'],
    f:[FD('N','Số kỳ N','60',{solve:1}),FD('I','Lãi suất năm I (%)','6',{solve:1}),FD('PV','Giá trị hiện tại PV','-100.000.000',{solve:1}),FD('PMT','Khoản trả mỗi kỳ PMT','0',{solve:1}),FD('FV','Giá trị tương lai FV','',{solve:1}),FD('PY','Số kỳ trả mỗi năm P/Y','12'),FD('CY','Số lần ghép lãi mỗi năm C/Y','12')],
    solve:(k,v)=>{ const S=fset.pay==='begin'?1:0, q=tvmParts(v), r=q.r, g=q.g, z=Math.abs(r)<1e-12, a=(1+r*S)*(g-1)/r;
      if(k==='FV') return z?-(v.PV+v.PMT*v.N):-(v.PV*q.pvf*g+v.PMT*a);
      if(k==='PV') return z?-(v.FV+v.PMT*v.N):-(v.FV+v.PMT*a)/(q.pvf*g);
      if(k==='PMT') return z?-(v.PV+v.FV)/v.N:-(v.PV*q.pvf*g+v.FV)/a;
      if(k==='N'){ if(z) return -(v.PV+v.FV)/v.PMT; const rr=tvmR(v.I,v.PY,v.CY), qq=(v.PMT*(1+rr*S)-v.FV*rr)/(v.PMT*(1+rr*S)+v.PV*rr); const n0=qq>0?Math.log(qq)/Math.log(1+rr):NaN; if(fset.odd==='off'||!isFinite(n0)) return n0; return solveRoot(N=>tvmF(Object.assign({},v,{N:N}),S),Math.max(0,n0-2),n0+2); }
      if(k==='I') return solveRoot(I=>tvmF(Object.assign({},v,{I:I}),S),-99,300); },
    run:v=>{ const S=fset.pay==='begin'?1:0, q=tvmParts(v), r=q.r, N=Math.min(600,q.f?q.n:Math.round(v.N)); if(!(N>0)) return {out:[]}; const xs=[0], ys=[v.PV], rows=[]; let B=v.PV;
      if(q.f){ const it=v.PV*(q.pvf-1); B=v.PV*q.pvf; rows.push(['Kỳ lẻ ('+fP(+q.f.toFixed(6))+')',fM(it),fM(B)]); xs.push(q.f); ys.push(B); }
      for(let k=1;k<=N;k++){ if(S) B+=v.PMT; const it=B*r; B+=it; if(!S) B+=v.PMT; xs.push(k+q.f); ys.push(B); if(k<=360) rows.push([k,fM(it),fM(B)]); }
      return {out:[['Số kỳ N',fP(v.N)],['Lãi suất năm I',fP(v.I)+' %'],['Giá trị hiện tại PV',fM(v.PV)],['Khoản trả mỗi kỳ PMT',fM(v.PMT)],['Giá trị tương lai FV',fM(v.FV)],['Lãi suất mỗi kỳ',fP(r*100)+' %']].concat(q.f?[['Kỳ lẻ',fP(+q.f.toFixed(6))+' kỳ, '+(fset.odd==='ci'?'tính lãi kép':'tính lãi đơn')]]:[]).concat([['Tổng tiền lãi',fM(Math.abs(v.FV+v.PV+v.PMT*v.N))]]),chart:{xs:xs,series:[{name:'Số dư',ys:ys}],xlab:'Kỳ',title:'Số dư sau mỗi kỳ'},table:tbl(['Kỳ','Tiền lãi trong kỳ','Số dư cuối kỳ'],rows)}; }},
  {id:'cash',n:'Dòng tiền (NPV, IRR)',desc:'Nhập các khoản thu (số dương), chi (số âm) theo thứ tự kỳ 0, 1, 2…, cách nhau bởi dấu cách hoặc xuống dòng. I%: lãi suất chiết khấu mỗi kỳ.',
    f:[FD('I','Lãi suất chiết khấu I (%)','10'),FD('CF','Dòng tiền CF₀, CF₁, …','-1000 300 400 500 300',{t:'list'})],
    run:v=>{ const C=String(v.CF).split(/[\s;]+/).filter(Boolean).map(fNum); if(C.length<2||C.some(x=>!isFinite(x))) return 'Cần ít nhất hai khoản dòng tiền bằng số.'; const i=v.I/100;
      const npvAt=r=>C.reduce((s,c,k)=>s+c/Math.pow(1+r,k),0), npv=npvAt(i), irr=solveRoot(r=>npvAt(r),-0.99,10), cum=[]; let s=0; C.forEach((c,k)=>{ s+=c/Math.pow(1+i,k); cum.push(s); });
      let pbp=NaN; for(let k=1;k<C.length;k++) if(cum[k-1]<0&&cum[k]>=0){ pbp=k-1+(-cum[k-1])/(cum[k]-cum[k-1]); break; }
      return {out:[['Giá trị hiện tại ròng NPV',fM(npv)],['Tỉ suất hoàn vốn nội bộ IRR',isFinite(irr)?fP(irr*100)+' %':'không tìm được'],['Thời gian hoàn vốn PBP (có chiết khấu)',isFinite(pbp)?fP(+pbp.toFixed(4))+' kỳ':'chưa hoàn vốn'],['Giá trị tương lai ròng NFV',fM(npv*Math.pow(1+i,C.length-1))]],
        chart:{xs:C.map((_,k)=>k),series:[{name:'Dòng tiền',ys:C,type:'bar'},{name:'NPV lũy kế',ys:cum,color:CCOL[1]}],xlab:'Kỳ',title:'Dòng tiền và NPV lũy kế'}}; }},
  {id:'amort',n:'Khấu trừ nợ (vay trả góp)',desc:'Vay PV, trả đều PMT mỗi kỳ (để trống PMT để tính từ N). Cho dư nợ sau kỳ PM2, phần lãi, phần gốc của kỳ PM1 và tổng lãi, tổng gốc từ kỳ PM1 đến PM2.',uses:['pay'],
    f:[FD('PM1','Kỳ đầu PM1','1'),FD('PM2','Kỳ cuối PM2','12'),FD('N','Tổng số kỳ N','60'),FD('I','Lãi suất năm I (%)','9'),FD('PV','Số tiền vay PV','500.000.000'),FD('PMT','Khoản trả mỗi kỳ PMT','',{solve:1}),FD('PY','Số kỳ trả mỗi năm P/Y','12'),FD('CY','Số lần ghép lãi mỗi năm C/Y','12')],
    solve:(k,v)=>{ const S=fset.pay==='begin'?1:0, r=tvmR(v.I,v.PY,v.CY), g=Math.pow(1+r,v.N); return Math.abs(r)<1e-12?v.PV/v.N:v.PV*g*r/((1+r*S)*(g-1)); },
    run:(v,F)=>{ if(!isFinite(v.PMT)) v.PMT=F.solve('PMT',v); const S=fset.pay==='begin'?1:0, r=tvmR(v.I,v.PY,v.CY), N=Math.min(600,Math.round(v.N)), a=Math.round(v.PM1), b=Math.round(v.PM2); if(!(N>0&&a>=1&&b>=a&&b<=N)) return 'Cần 1 ≤ PM1 ≤ PM2 ≤ N.';
      const R=amortRows(v.PV,v.PMT,r,N,S), sel=R.slice(a-1,b);
      return {set:{PMT:v.PMT},out:[['Khoản trả mỗi kỳ PMT',fM(v.PMT)],['Dư nợ sau kỳ PM2 (BAL)',fM(R[b-1].B)],['Tiền lãi của kỳ PM1 (INT)',fM(R[a-1].I)],['Tiền gốc của kỳ PM1 (PRN)',fM(R[a-1].P)],['Tổng lãi từ PM1 đến PM2 (ΣINT)',fM(sel.reduce((s,q)=>s+q.I,0))],['Tổng gốc từ PM1 đến PM2 (ΣPRN)',fM(sel.reduce((s,q)=>s+q.P,0))],['Tổng lãi cả khoản vay',fM(R.reduce((s,q)=>s+q.I,0))]],
        chart:{xs:[0].concat(R.map(q=>q.k)),series:[{name:'Dư nợ',ys:[v.PV].concat(R.map(q=>q.B))}],xlab:'Kỳ',title:'Dư nợ còn lại sau mỗi kỳ'},table:tbl(['Kỳ','Tiền lãi','Tiền gốc','Dư nợ'],R.map(q=>[q.k,fM(q.I),fM(q.P),fM(q.B)]),i=>i>=a-1&&i<b)}; }},
  {id:'conv',n:'Quy đổi lãi suất',desc:'Lãi suất danh nghĩa APR và lãi suất thực (hiệu dụng) EFF khi ghép lãi n lần mỗi năm: EFF = [(1 + APR/n)ⁿ − 1] × 100.',
    f:[FD('n','Số lần ghép lãi mỗi năm n','12'),FD('APR','Lãi suất danh nghĩa APR (%)','12',{solve:1}),FD('EFF','Lãi suất thực EFF (%)','',{solve:1})],
    solve:(k,v)=>k==='EFF'?(Math.pow(1+v.APR/100/v.n,v.n)-1)*100:v.n*(Math.pow(1+v.EFF/100,1/v.n)-1)*100,
    run:v=>({out:[['APR',fP(v.APR)+' %'],['EFF',fP(v.EFF)+' %']]})},
  {id:'csm',n:'Giá vốn, giá bán, biên lợi nhuận',desc:'Biết hai trong ba đại lượng thì tính đại lượng còn lại: biên lợi nhuận MRG = (1 − giá vốn/giá bán) × 100.',
    f:[FD('CST','Giá vốn CST','80',{solve:1}),FD('SEL','Giá bán SEL','100',{solve:1}),FD('MRG','Biên lợi nhuận MRG (%)','',{solve:1})],
    solve:(k,v)=>k==='MRG'?(1-v.CST/v.SEL)*100:k==='SEL'?v.CST/(1-v.MRG/100):v.SEL*(1-v.MRG/100),
    run:v=>({out:[['Lợi nhuận trên mỗi đơn vị',fM(v.SEL-v.CST)],['Biên lợi nhuận',fP(v.MRG)+' %']]})},
  {id:'days',n:'Tính số ngày',desc:'Số ngày giữa hai ngày, hoặc ngày cách một ngày cho trước một số ngày. Năm 360 ngày: mỗi tháng tính 30 ngày.',uses:['days'],
    f:[FD('d1','Ngày đầu d1','2026-01-15',{t:'date',solve:1}),FD('d2','Ngày cuối d2','2026-11-05',{t:'date',solve:1}),FD('Days','Số ngày','',{solve:1})],
    solve:(k,v)=>{ const a=dParse(v.d1), b=dParse(v.d2); if(k==='Days') return dDiff(a,b); if(k==='d2') return dIso(a+v.Days*864e5); return dIso(b-v.Days*864e5); },
    run:v=>{ const a=dParse(v.d1), b=dParse(v.d2); return {out:[['Từ',dStr(a)],['Đến',dStr(b)],['Số ngày',isFinite(a)&&isFinite(b)?String(dDiff(a,b)):'—'],['Số tuần (gần đúng)',isFinite(a)&&isFinite(b)?fP(dDiff(a,b)/7):'—']]}; }},
  {id:'dep',n:'Khấu hao tài sản',desc:'So sánh bốn phương pháp: đường thẳng SL, tỉ lệ cố định FP, tổng các chữ số của năm SYD, số dư giảm dần DB. YR1: số tháng khấu hao của năm đầu.',
    f:[FD('n','Thời gian sử dụng n (năm)','5'),FD('PV','Nguyên giá PV','100.000.000'),FD('FV','Giá trị thu hồi FV','10.000.000'),FD('fp','Tỉ lệ FP (%/năm)','30'),FD('db','Hệ số DB (%, ví dụ 200 là giảm dần kép)','200'),FD('j','Năm cần xem j','1'),FD('YR1','Số tháng của năm đầu YR1','12')],
    run:v=>{ const n=Math.round(v.n), y1=Math.max(1,Math.min(12,Math.round(v.YR1)))/12, base=v.PV-v.FV; if(!(n>=1&&n<=100)) return 'Thời gian sử dụng từ 1 đến 100 năm.'; const Y=n+(y1<1?1:0);
      const sl=[], fp=[], syd=[], db=[]; for(let j=1;j<=Y;j++) sl.push(base/n*(j===1?y1:j===Y&&y1<1?1-y1:1));
      const Z=n*(n+1)/2, full=j=>j>=1&&j<=n?(n-j+1)/Z*base:0; for(let j=1;j<=Y;j++) syd.push(y1<1?(j===1?full(1)*y1:full(j-1)*(1-y1)+full(j)*y1):full(j));
      const run=(rate)=>{ const out=[]; let R=v.PV; for(let j=1;j<=Y;j++){ let d=j===Y?R-v.FV:R*rate*(j===1?y1:1); d=Math.max(0,Math.min(d,R-v.FV)); out.push(d); R-=d; } return out; };
      fp.push(...run(v.fp/100)); db.push(...run(v.db/100/n));
      const rd=a=>{ let R=v.PV; return a.map(d=>R-=d); }, j=Math.max(1,Math.min(Y,Math.round(v.j))), R={SL:rd(sl),FP:rd(fp),SYD:rd(syd),DB:rd(db)};
      return {out:[['Năm j',String(j)],['SL: khấu hao năm j / giá trị còn lại',fM(sl[j-1])+' / '+fM(R.SL[j-1])],['FP: khấu hao năm j / giá trị còn lại',fM(fp[j-1])+' / '+fM(R.FP[j-1])],['SYD: khấu hao năm j / giá trị còn lại',fM(syd[j-1])+' / '+fM(R.SYD[j-1])],['DB: khấu hao năm j / giá trị còn lại',fM(db[j-1])+' / '+fM(R.DB[j-1])]],
        chart:{xs:Array.from({length:Y+1},(_,i)=>i),series:[['SL',R.SL],['FP',R.FP],['SYD',R.SYD],['DB',R.DB]].map((q,i)=>({name:q[0],ys:[v.PV].concat(q[1]),color:CCOL[i]})),xlab:'Năm',title:'Giá trị còn lại theo bốn phương pháp'},
        table:tbl(['Năm','SL','FP','SYD','DB'],sl.map((_,i)=>[i+1,fM(sl[i]),fM(fp[i]),fM(syd[i]),fM(db[i])]),i=>i===j-1)}; }},
  {id:'bond',n:'Trái phiếu',desc:'Giá mua PRC (trên 100 mệnh giá) hoặc lợi suất năm YLD của trái phiếu có lãi coupon. Theo ngày: có thêm lãi tích lũy INT và chi phí mua (giá + lãi tích lũy). Lợi suất tính bằng phương pháp lặp nên là giá trị gần đúng.',uses:['bfreq','bmode'],
    f:()=>[].concat(fset.bmode==='date'?[FD('d1','Ngày mua','2026-11-05',{t:'date'}),FD('d2','Ngày đáo hạn','2031-06-15',{t:'date'})]:[FD('n','Số kỳ trả lãi còn lại n','10')],[FD('RDV','Giá trị hoàn lại RDV','100'),FD('CPN','Lãi suất coupon năm CPN (%)','5'),FD('PRC','Giá PRC','',{solve:1}),FD('YLD','Lợi suất năm YLD (%)','4',{solve:1})]),
    solve:(k,v)=>{ const P=y=>bondPrice(v,y).prc; return k==='PRC'?P(v.YLD):solveRoot(y=>P(y)-v.PRC,-50,200); },
    run:v=>{ const q=bondPrice(v,v.YLD); if(!q) return 'Ngày chưa hợp lệ (ngày đáo hạn phải sau ngày mua).'; const out=[['Giá PRC',fM(q.prc)],['Lợi suất YLD',fP(v.YLD)+' %']]; if(q.int!=null) out.push(['Lãi tích lũy INT',fM(q.int)],['Chi phí mua (giá + lãi tích lũy)',fM(q.prc+q.int)],['Số kỳ trả lãi còn lại',String(q.N)]); return {out:out}; }},
  {id:'be',n:'Điểm hòa vốn',desc:'Số lượng cần bán QBE = (định phí + lợi nhuận) ÷ (giá bán đơn vị − biến phí đơn vị); doanh thu hòa vốn SBE = QBE × giá bán.',uses:['bep'],
    f:()=>[FD('PRC','Giá bán đơn vị PRC','50.000'),FD('VCU','Biến phí đơn vị VCU','30.000'),FD('FC','Định phí FC','20.000.000'),fset.bep==='rate'?FD('r','Tỉ lệ lợi nhuận trên doanh thu r (%)','0'):FD('PRF','Lợi nhuận mong muốn PRF','0')],
    run:v=>{ const q=fset.bep==='rate'?v.FC/(v.PRC*(1-v.r/100)-v.VCU):(v.FC+v.PRF)/(v.PRC-v.VCU); if(!(q>0)) return 'Giá bán phải lớn hơn biến phí đơn vị.'; const Q=Math.max(1,q*2), xs=Array.from({length:11},(_,i)=>Math.round(Q*i/10));
      return {out:[['Số lượng QBE',fP(q)],['Doanh thu SBE',fM(q*v.PRC)]],chart:{xs:xs,series:[{name:'Doanh thu',ys:xs.map(x=>x*v.PRC)},{name:'Tổng chi phí',ys:xs.map(x=>v.FC+x*v.VCU),color:CCOL[1]}],xlab:'Số lượng bán',title:'Doanh thu và chi phí'}}; }},
  {id:'mos',n:'Biên an toàn',desc:'Tỉ lệ doanh thu có thể giảm mà chưa lỗ: MOS = (doanh thu − doanh thu hòa vốn) ÷ doanh thu.',
    f:[FD('SAL','Doanh thu SAL','70.000.000'),FD('SBE','Doanh thu hòa vốn SBE','50.000.000')],
    run:v=>({out:[['Biên an toàn MOS',fP((v.SAL-v.SBE)/v.SAL*100)+' %']]})},
  {id:'dol',n:'Đòn bẩy hoạt động',desc:'DOL = (doanh thu − biến phí) ÷ (doanh thu − biến phí − định phí): lợi nhuận thay đổi bao nhiêu lần khi doanh thu thay đổi 1 lần.',
    f:[FD('SAL','Doanh thu SAL','70.000.000'),FD('VC','Tổng biến phí VC','42.000.000'),FD('FC','Định phí FC','20.000.000')],
    run:v=>({out:[['Đòn bẩy hoạt động DOL',fP((v.SAL-v.VC)/(v.SAL-v.VC-v.FC))]]})},
  {id:'dfl',n:'Đòn bẩy tài chính',desc:'DFL = EBIT ÷ (EBIT − lãi vay): ảnh hưởng của nợ vay lên lợi nhuận.',
    f:[FD('EBIT','Lợi nhuận trước lãi vay và thuế EBIT','8.000.000'),FD('INT','Lãi vay phải trả INT','2.000.000')],
    run:v=>({out:[['Đòn bẩy tài chính DFL',fP(v.EBIT/(v.EBIT-v.INT))]]})},
  {id:'dcl',n:'Đòn bẩy tổng hợp',desc:'DCL = (doanh thu − biến phí) ÷ (doanh thu − biến phí − định phí − lãi vay).',
    f:[FD('SAL','Doanh thu SAL','70.000.000'),FD('VC','Tổng biến phí VC','42.000.000'),FD('FC','Định phí FC','20.000.000'),FD('INT','Lãi vay INT','2.000.000')],
    run:v=>({out:[['Đòn bẩy tổng hợp DCL',fP((v.SAL-v.VC)/(v.SAL-v.VC-v.FC-v.INT))]]})},
  {id:'qty',n:'Quy đổi số lượng',desc:'Biết hai trong ba đại lượng thì tính đại lượng còn lại. Bán hàng: doanh thu = giá bán × số lượng. Sản xuất: tổng biến phí = biến phí đơn vị × số lượng.',
    f:[FD('SAL','Doanh thu SAL','',{solve:1,sec:'Bán hàng'}),FD('PRC','Giá bán PRC','50.000',{solve:1}),FD('QTY','Số lượng bán QTY','1.400',{solve:1}),FD('VC','Tổng biến phí VC','',{solve:1,sec:'Sản xuất'}),FD('VCU','Biến phí đơn vị VCU','30.000',{solve:1}),FD('QTY2','Số lượng sản xuất QTY','1.400',{solve:1})],
    solve:(k,v)=>({SAL:v.PRC*v.QTY,PRC:v.SAL/v.QTY,QTY:v.SAL/v.PRC,VC:v.VCU*v.QTY2,VCU:v.VC/v.QTY2,QTY2:v.VC/v.VCU})[k],
    run:v=>({out:[['Doanh thu',fM(v.SAL)],['Tổng biến phí',fM(v.VC)]]})}
];
function bondPrice(v,Y){ const m=fset.bfreq, c=v.RDV*v.CPN/100/m, y=Y/100/m;
  if(fset.bmode!=='date'){ const n=Math.round(v.n); if(!(n>=1)) return null; let p=0; for(let k=1;k<=n;k++) p+=c/Math.pow(1+y,k); p+=v.RDV/Math.pow(1+y,n); return {prc:p,int:null,N:n}; }
  const a=dParse(v.d1), b=dParse(v.d2); if(!(isFinite(a)&&isFinite(b)&&b>a)) return null; let nx=b, N=0; while(addMonths(nx,-12/m)>a&&N<2000){ nx=addMonths(nx,-12/m); N++; } N++; const prev=addMonths(nx,-12/m), E=dDiff(prev,nx), A=dDiff(prev,a), DSC=E-A;
  let dirty=0; for(let k=1;k<=N;k++) dirty+=c/Math.pow(1+y,k-1+DSC/E); dirty+=v.RDV/Math.pow(1+y,N-1+DSC/E); const int=c*A/E; return {prc:dirty-int,int:int,N:N}; }
function finSave(){ try{ localStorage.setItem(FKEY,JSON.stringify({set:fset,cur:fcur,vals:finVals})); }catch(e){} }
let finVals={}; try{ finVals=JSON.parse(localStorage.getItem(FKEY)||'{}').vals||{}; fcur=JSON.parse(localStorage.getItem(FKEY)||'{}').cur||'simple'; }catch(e){}
const finDef=()=>FIN.find(d=>d.id===fcur)||FIN[0];
const finFields=D=>typeof D.f==='function'?D.f():D.f;
function finRead(D){ const v={}, raw={}; finFields(D).forEach(f=>{ const el=$('#ff_'+f.k), s=el?el.value:f.d; raw[f.k]=s; v[f.k]=f.t==='date'||f.t==='list'?s:fNum(s); }); finVals[D.id]=raw; return v; }
function finShow(){
  const D=finDef(); $$('#finList button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fin===D.id)));
  $('#finTitle').textContent=D.n; $('#finDesc').textContent=D.desc+(D.uses?' Dùng cài đặt: '+D.uses.map(u=>FSETS.find(s=>s[0]===u)[1].toLowerCase()+' ('+FSETS.find(s=>s[0]===u)[2].find(o=>String(o[0])===String(fset[u]))[1].toLowerCase()+')').join('; ')+'.':'');
  const saved=finVals[D.id]||{};
  $('#finForm').innerHTML=finFields(D).map(f=>{ const v=saved[f.k]!=null?saved[f.k]:f.d, inp=f.t==='list'?'<textarea id="ff_'+f.k+'" rows="3">'+esc(v)+'</textarea>':'<input type="'+(f.t==='date'?'date':'text')+'" id="ff_'+f.k+'" value="'+esc(v)+'"'+(f.t==='date'?'':' inputmode="decimal"')+' autocomplete="off">';
    return (f.sec?'<div class="fsec">'+esc(f.sec)+'</div>':'')+'<div class="ffield"><label for="ff_'+f.k+'">'+esc(f.l)+'</label>'+inp+(f.solve?'<button class="btn" data-solve="'+f.k+'" title="Tính '+esc(f.l)+' từ các ô còn lại">Tính</button>':'<span></span>')+'</div>'; }).join('')
    +'<div class="row"><button class="btn primary" id="finGo">Tính</button></div>';
  finWait(GDM?'Nhập số liệu ở cột bên trái rồi bấm Tính. Kết quả, biểu đồ và bảng hiện ở đây.':'Nhập đủ số liệu rồi bấm Tính (hoặc bấm Tính bên cạnh ô cần tìm).');
}
/* chờ bấm Tính: xóa kết quả, biểu đồ, bảng cũ */
function finWait(msg,st){ $('#finErr').hidden=true; const o=$('#finOut'); o.dataset.st=st||'init'; o.innerHTML='<span class="hint">'+msg+'</span>'; $('#finChartBox').hidden=true; const dl=$('#finChartBox').nextElementSibling; if(dl&&dl.classList.contains('dlrow')) dl.hidden=true; $('#finTbl').innerHTML=''; $('#finNoChart').hidden=false; }
/* khoảng giá trị hợp lệ của từng ô: [loại, ô, điều kiện, câu báo]; chỉ xét ô đã có số */
const FRULE=[
  ['simple','days',x=>x>=0,'Số ngày gửi không được âm.'],
  ['tvm,amort','N',x=>x>0,'Số kỳ N phải là số dương.'],['tvm,amort','PY',x=>x>0,'Số kỳ trả mỗi năm P/Y phải là số dương.'],['tvm,amort','CY',x=>x>0,'Số lần ghép lãi mỗi năm C/Y phải là số dương.'],
  ['simple,tvm,cash,amort','I',x=>x>-100,'Lãi suất phải lớn hơn −100 %.'],
  ['conv','n',x=>x>0,'Số lần ghép lãi mỗi năm n phải là số dương.'],['conv','APR',x=>x>-100,'Lãi suất danh nghĩa APR phải lớn hơn −100 %.'],['conv','EFF',x=>x>-100,'Lãi suất thực EFF phải lớn hơn −100 %.'],
  ['csm','CST',x=>x>=0,'Giá vốn không được âm.'],['csm','SEL',x=>x>0,'Giá bán phải là số dương.'],['csm','MRG',x=>x<100,'Biên lợi nhuận phải nhỏ hơn 100 %.'],
  ['dep','n',x=>x>=1&&x<=100,'Thời gian sử dụng từ 1 đến 100 năm.'],['dep','YR1',x=>x>=1&&x<=12,'Số tháng của năm đầu YR1 từ 1 đến 12.'],
  ['dep','j',(x,v)=>{ const Y=Math.round(v.n)+(v.YR1<12?1:0); return !(Y>=1)||x>=1&&x<=Y&&x===Math.floor(x); },v=>'Năm cần xem j phải là số nguyên từ 1 đến '+(Math.round(v.n)+(v.YR1<12?1:0))+'.'],
  ['bond','n',x=>x>=1,'Số kỳ trả lãi còn lại phải từ 1 trở lên.'],['be','PRC',x=>x>0,'Giá bán phải là số dương.'],['mos','SAL',x=>x>0,'Doanh thu phải là số dương.'],
  ['dol','FC',(x,v)=>Math.abs(v.SAL-v.VC-x)>1e-9,'DOL không xác định vì doanh thu − biến phí − định phí = 0.'],
  ['dfl','INT',(x,v)=>Math.abs(v.EBIT-x)>1e-9,'DFL không xác định vì EBIT = INT.'],
  ['dcl','INT',(x,v)=>Math.abs(v.SAL-v.VC-v.FC-x)>1e-9,'DCL không xác định vì doanh thu − biến phí − định phí − lãi vay = 0.']];
function finCheck(D,v,skip){ const F=finFields(D), raw=finVals[D.id]||{};
  F.forEach(f=>{ if(f.t==='list'||f.t==='date'||f.k===skip) return; const s=String(raw[f.k]==null?'':raw[f.k]).trim(); if(s&&!isFinite(v[f.k])) throw new Error('Không đọc được số ở ô “'+f.l+'”: '+s+'.'); });
  FRULE.forEach(r=>{ if(r[0].split(',').indexOf(D.id)<0||r[1]===skip||!isFinite(v[r[1]])) return; if(!r[2](v[r[1]],v)) throw new Error(typeof r[3]==='function'?r[3](v):r[3]); }); }
function finRun(solveK){
  const D=finDef(), err=$('#finErr'); err.hidden=true; let v=finRead(D);
  const F={solve:(k,vv)=>D.solve(k,vv)};
  try{ finCheck(D,v,solveK);
    if(solveK){ const x=D.solve(solveK,v); if(x==null||(typeof x==='number'&&!isFinite(x))||(typeof x==='string'&&x.indexOf('NaN')>=0)) throw new Error('Không tính được '+finFields(D).find(f=>f.k===solveK).l+' với các số đã nhập.'); const el=$('#ff_'+solveK); el.value=typeof x==='number'?fP(+x.toPrecision(12)):x; v=finRead(D); }
    else if(D.solve){ finFields(D).filter(f=>f.solve&&(f.t==='date'?!isFinite(dParse(v[f.k])):!isFinite(v[f.k]))).forEach(f=>{ let x; try{ x=D.solve(f.k,v); }catch(e){ x=NaN; } if(typeof x==='number'?isFinite(x):x&&x.indexOf('NaN')<0){ $('#ff_'+f.k).value=typeof x==='number'?fP(+x.toPrecision(12)):x; v=finRead(D); } }); }
    const need=finFields(D).filter(f=>f.t!=='list'&&f.t!=='date'&&!isFinite(v[f.k])&&!(D.id==='amort'&&f.k==='PMT'));
    if(need.length) throw new Error('Còn thiếu: '+need.map(f=>f.l).join(', ')+'.');
    finCheck(D,v); const r=D.run(v,F); if(typeof r==='string') throw new Error(r);
    if(r.set) Object.keys(r.set).forEach(k=>{ const el=$('#ff_'+k); if(el&&!el.value.trim()) el.value=fP(+r.set[k].toPrecision(12)); });
    $('#finOut').innerHTML=(r.out||[]).map(q=>GDM?'<span class="finq"><i>'+esc(q[0])+':</i> <b>'+esc(q[1])+'</b></span>':'<span>'+esc(q[0])+': <b>'+esc(q[1])+'</b></span>').join(''); $('#finOut').dataset.st='done';
    if(r.chart&&r.chart.xs[0]===r.chart.xs[r.chart.xs.length-1]) r.chart=null; /* chỉ một mốc thời gian (0 ngày): không có đồ thị */
    $('#finChartBox').hidden=!r.chart; if(r.chart) $('#finSvg').innerHTML=fChart(r.chart); $('#finTbl').innerHTML=r.table||''; $('#finNoChart').hidden=!!(r.chart||r.table);
    $('#finChartBox').nextElementSibling&&$('#finChartBox').nextElementSibling.classList.contains('dlrow')&&($('#finChartBox').nextElementSibling.hidden=!r.chart);
  }catch(e){ err.textContent=e.message; err.hidden=false; $('#finOut').innerHTML=''; $('#finChartBox').hidden=true; $('#finTbl').innerHTML=''; }
  finRead(D); finSave();
}
$('#finList').innerHTML=FIN.map((d,i)=>'<button type="button" data-fin="'+d.id+'">'+(i+1)+'. '+esc(d.n)+'</button>').join('');
$('#finList').addEventListener('click',e=>{ const b=e.target.closest('[data-fin]'); if(!b) return; fcur=b.dataset.fin; finShow(); });
$('#finSet').innerHTML=FSETS.map(s=>'<div class="ffield" style="grid-template-columns:minmax(0,1fr) minmax(0,190px)"><label for="fs_'+s[0]+'">'+esc(s[1])+'</label><select id="fs_'+s[0]+'" data-fs="'+s[0]+'">'+s[2].map(o=>'<option value="'+o[0]+'"'+(String(o[0])===String(fset[s[0]])?' selected':'')+'>'+esc(o[1])+'</option>').join('')+'</select></div>').join('');
$('#finSet').addEventListener('change',e=>{ const k=e.target.dataset.fs; if(!k) return; fset[k]=/^\d+$/.test(e.target.value)?+e.target.value:e.target.value; finSave(); finShow(); });
$('#finForm').addEventListener('click',e=>{ const b=e.target.closest('[data-solve]'); if(b){ finRun(b.dataset.solve); return; } if(e.target.id==='finGo') finRun(); });
$('#finForm').addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.tagName==='INPUT'){ e.preventDefault(); finRun(); } });
const finStale=()=>{ if($('#finOut').dataset.st==='done'||!$('#finErr').hidden) finWait('Số liệu đã thay đổi, bấm Tính để tính lại.','stale'); finRead(finDef()); finSave(); };
$('#finForm').addEventListener('input',finStale); $('#finForm').addEventListener('change',finStale);
INIT.fin=function(){ finShow(); };
