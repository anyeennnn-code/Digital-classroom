/* ================= THỐNG KÊ =================
   Một biến (bảng tần số hoặc danh sách): số đặc trưng đầy đủ; biểu đồ cột, đoạn thẳng, tần suất ghép nhóm, hộp, quạt tròn, chấm.
   Hai biến: số đặc trưng, 12 dạng hồi quy (vẽ chồng nhiều đường), kéo điểm để đổi số liệu.
   Phân phối xác suất (mật độ, tích lũy, ngược), kiểm định giả thuyết, khoảng tin cậy. */
const num=t=>parseFloat(String(t).replace(',','.'));
const vn=v=>String(v).replace('.',',');
function median(s){ const n=s.length; return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):NaN; }
let mode1='table', mode2='table', rows1=[], rows2=[];
/* một số viết đúng dạng (dấu phẩy hoặc chấm thập phân); chữ, “7,8,6” là không đọc được và được nêu tên chứ không bỏ qua im lặng */
const numS=t=>{ const s=String(t).trim().replace(/[−–]/g,'-').replace(/,$/,''); return /^[+-]?(\d+([.,]\d*)?|[.,]\d+)(e[+-]?\d+)?$/i.test(s)?num(s):NaN; };
const toks=s=>String(s||'').split(/[\s;]+/).filter(Boolean), badToks=s=>toks(s).filter(t=>!isFinite(numS(t)));
const badMsg=L=>'Không đọc được: '+L.slice(0,6).join(' · ')+(L.length>6?' …':'')+'. Ngăn các số bằng dấu chấm phẩy hoặc dấu cách; dấu phẩy là dấu thập phân.';
function stBad(id,anchor,msg){ let p=$('#'+id); if(!p){ p=document.createElement('p'); p.id=id; p.className='err'; p.setAttribute('role','status'); const a=$(anchor); a.parentNode.insertBefore(p,a); } p.textContent=msg; p.hidden=!msg; }
function bad1(){ if(mode1==='list'){ const b=badToks($('#st1').value); return b.length?badMsg(b):''; }
  const L=[]; rows1.forEach((r,i)=>{ const a=String(r[0]).trim(), b=String(r[1]).trim(); if(!a) return; if(!isFinite(numS(a))) L.push('dòng '+(i+1)+': không đọc được “'+a+'”'); else if(b&&!/^\d+$/.test(b)) L.push('dòng '+(i+1)+': tần số phải là số tự nhiên'); }); return L.length?'Chưa tính '+L.slice(0,4).join('; ')+'.':''; }
function bad2(){ const L=[]; if(mode2==='list') $('#st2').value.split(/\n/).forEach((l,i)=>{ l=l.trim(); if(!l) return; const p=l.split(/\s*;\s*|\s+/).map(numS); if(p.length!==2||!p.every(isFinite)) L.push('dòng '+(i+1)+' “'+l.slice(0,20)+'”'); });
  else rows2.forEach((r,i)=>{ const a=r.map(t=>String(t).trim()); if(a.every(t=>!t)) return; if(!a.every(t=>isFinite(numS(t)))) L.push('dòng '+(i+1)); }); return L.length?'Chưa tính '+L.slice(0,4).join('; ')+': mỗi dòng cần hai số x; y.':''; }
function parse1(){ return toks($('#st1').value).map(numS).filter(isFinite); }
function parse2(){ return $('#st2').value.split(/\n+/).map(l=>l.trim().split(/\s*;\s*|\s+/).map(numS)).filter(p=>p.length>=2&&isFinite(p[0])&&isFinite(p[1])).map(p=>[p[0],p[1]]); }
function data1(){
  if(mode1==='list') return parse1();
  const xs=[]; rows1.forEach(r=>{ const x=numS(r[0]), k=/^\s*\d+\s*$/.test(r[1])?+r[1]:0; if(isFinite(x)&&k>0) for(let j=0;j<Math.min(k,5000);j++) xs.push(x); }); return xs;
}
function data2(){ return mode2==='list'?parse2():rows2.map(r=>[numS(r[0]),numS(r[1])]).filter(p=>isFinite(p[0])&&isFinite(p[1])); }
function editTable(sel,heads,rows,onchg){
  const t=$(sel);
  function draw(){
    t.innerHTML='<thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'<th></th></tr></thead><tbody>'+t._rows.map((r,i)=>'<tr>'+r.map((c,j)=>'<td><input type="text" inputmode="decimal" data-r="'+i+'" data-c="'+j+'" value="'+esc(c)+'" aria-label="'+heads[j]+', dòng '+(i+1)+'"></td>').join('')+'<td class="del"><button class="x" data-del="'+i+'" aria-label="Xóa dòng '+(i+1)+'">×</button></td></tr>').join('')+'</tbody>';
  }
  if(!t.dataset.bound){
    t.dataset.bound='1';
    t.addEventListener('input',e=>{ const d=e.target.dataset; if(d&&d.r!==undefined){ t._rows[+d.r][+d.c]=e.target.value; t._chg(); } });
    t.addEventListener('click',e=>{ const d=e.target.dataset; if(d&&d.del!==undefined){ t._rows.splice(+d.del,1); t._draw(); t._chg(); } });
  }
  t._rows=rows; t._chg=onchg; t._draw=draw; draw();
}
function setMode1(m){
  if(m==='table'){ const c=new Map(); parse1().sort((a,b)=>a-b).forEach(x=>c.set(x,(c.get(x)||0)+1)); rows1=Array.from(c).map(e=>[vn(e[0]),String(e[1])]); if(!rows1.length) rows1=[['','1']]; editTable('#st1Tbl',['Giá trị','Tần số'],rows1,stat1); }
  else if(mode1==='table') $('#st1').value=data1().map(vn).join(' ');
  mode1=m; $('#st1Box').hidden=m!=='table'; $('#st1').hidden=m!=='list';
  $$('[data-m1]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m1===m))); stat1();
}
function setMode2(m){
  if(m==='table'){ rows2=parse2().map(p=>[vn(p[0]),vn(p[1])]); if(!rows2.length) rows2=[['','']]; editTable('#st2Tbl',['x','y'],rows2,stat2); }
  else if(mode2==='table') $('#st2').value=data2().map(p=>vn(p[0])+'; '+vn(p[1])).join('\n');
  mode2=m; $('#st2Box').hidden=m!=='table'; $('#st2').hidden=m!=='list';
  $$('[data-m2]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m2===m))); stat2();
}

/* ----- một biến ----- */
function oneVar(xs){
  const n=xs.length, s=xs.slice().sort((a,b)=>a-b), sum=xs.reduce((a,b)=>a+b,0), sum2=xs.reduce((a,b)=>a+b*b,0), mean=sum/n, v=xs.reduce((a,b)=>a+(b-mean)*(b-mean),0)/n;
  const h=Math.floor(n/2), q1=n>1?median(s.slice(0,h)):s[0], q3=n>1?median(s.slice(n-h)):s[0], me=median(s), dq=q3-q1;
  const cnt=new Map(); s.forEach(x=>cnt.set(x,(cnt.get(x)||0)+1)); const mf=Math.max.apply(null,Array.from(cnt.values())), mo=Array.from(cnt).filter(e=>e[1]===mf).map(e=>e[0]), modes=mo.length>1&&mo.length===cnt.size?[]:mo; /* mọi giá trị cùng tần số: không có mốt */
  const lo=q1-1.5*dq, hi=q3+1.5*dq, outl=s.filter(x=>x<lo-1e-12||x>hi+1e-12);
  return {n:n,s:s,sum:sum,sum2:sum2,mean:mean,v:v,sd:Math.sqrt(v),sv:n>1?v*n/(n-1):NaN,ssd:n>1?Math.sqrt(v*n/(n-1)):NaN,min:s[0],max:s[n-1],q1:q1,me:me,q3:q3,dq:dq,cnt:cnt,modes:modes,mf:mf,outl:outl,lo:lo,hi:hi};
}
function stat1(){
  const xs=data1(), n=xs.length; stBad('st1Bad','#st1Out',bad1());
  if(!n){ $('#st1Out').innerHTML='<span class="hint">Chưa có số liệu.</span>'; $('#st1Svg').innerHTML=''; return; }
  const o=oneVar(xs), f3=v=>fmt(v,3);
  const items=[['Cỡ mẫu <i>n</i>',String(n)],['Số trung bình <i>x̄</i>',f3(o.mean)],['Tổng Σ<i>x</i>',fmt(o.sum,4)],['Tổng bình phương Σ<i>x</i>²',fmt(o.sum2,4)],
    ['Phương sai <i>s</i>² (chia <i>n</i>)',f3(o.v)],['Độ lệch chuẩn <i>s</i> = σ<sub><i>x</i></sub>',f3(o.sd)],['Phương sai hiệu chỉnh (chia <i>n</i> − 1)',f3(o.sv)],['Độ lệch chuẩn mẫu <i>s<sub>x</sub></i>',f3(o.ssd)],
    ['Giá trị nhỏ nhất',fmt(o.min,3)],['Tứ phân vị <i>Q</i><sub>1</sub>',f3(o.q1)],['Trung vị <i>M<sub>e</sub></i>',f3(o.me)],['Tứ phân vị <i>Q</i><sub>3</sub>',f3(o.q3)],['Giá trị lớn nhất',fmt(o.max,3)],
    ['Khoảng biến thiên <i>R</i>',fmt(o.max-o.min,3)],['Khoảng tứ phân vị <i>Δ<sub>Q</sub></i>',f3(o.dq)],['Mốt <i>M<sub>o</sub></i>',o.modes.length?o.modes.map(v=>fmt(v,3)).join(' ; '):'không có mốt'],['Số mốt',String(o.modes.length)],['Tần số của mốt',o.modes.length?String(o.mf):'—'],
    ['Giá trị ngoại lai',o.outl.length?o.outl.map(v=>fmt(v,3)).join(' ; '):'không có']];
  $('#st1Out').innerHTML=items.map(i=>'<div><span>'+i[0]+'</span><b>'+i[1]+'</b></div>').join('');
  st1Chart(o);
}
function st1Groups(o,rel){ const pct=v=>rel?v/o.n*100:v; if(o.cnt.size<=16) return Array.from(o.cnt).map(e=>[fmt(e[0],2),pct(e[1]),e[0]]);
  const k=8, w=(o.max-o.min)/k||1, g=[]; for(let i=0;i<k;i++) g.push(['['+fmt(o.min+i*w,1)+' ; '+fmt(o.min+(i+1)*w,1)+(i===k-1?']':')'),0,o.min+(i+0.5)*w]); o.s.forEach(x=>{ g[Math.min(k-1,Math.floor((x-o.min)/w))][1]+=rel?100/o.n:1; }); return g; }
function st1Chart(o){
  const kind=$('#st1Chart').value, rel=$('#st1Rel').value==='p', svg=$('#st1Svg'), W=640, H=400, ylab=rel?'Tần suất (%)':'Tần số';
  $('#st1Hist').hidden=kind!=='hist'; $('#st1OutRow').hidden=kind!=='box'; $('#st1Rel').hidden=kind==='box'||kind==='pie'||kind==='dot';
  let h='';
  if(kind==='bar'||kind==='line'){ const G=st1Groups(o,rel), mx=Math.max.apply(null,G.map(g=>g[1]))||1, n=G.length;
    const F=chartFrame({W:W,H:H,x0:0,x1:n,y0:0,y1:mx*1.15,xt:[],title:kind==='bar'?'Biểu đồ cột':'Biểu đồ đoạn thẳng',ylab:ylab,xlab:'Giá trị',yAxisLeft:true}); h=F.h;
    const bw=(F.X(1)-F.X(0)); G.forEach((g,i)=>{ const x=F.X(i+0.5), y=F.Y(g[1]);
      if(kind==='bar') h+='<rect x="'+cf1(x-bw*0.36)+'" y="'+cf1(y)+'" width="'+cf1(bw*0.72)+'" height="'+cf1(F.Y(0)-y)+'" fill="'+CCOL[0]+'" rx="2"/>';
      else { if(i) h+=cLine(F.X(i-0.5),F.Y(G[i-1][1]),x,y,'',' stroke="'+CCOL[0]+'" stroke-width="2"'); h+='<circle cx="'+cf1(x)+'" cy="'+cf1(y)+'" r="4" fill="'+CCOL[0]+'"/>'; }
      h+=cText(x,y-6,fmt(g[1],rel?1:0),'cv')+cText(x,F.H-F.B+16,g[0]); }); }
  else if(kind==='hist'){
    let hs=num($('#st1HS').value), hw=num($('#st1HW').value);
    if(!isFinite(hs)||!isFinite(hw)||hw<=0){ hw=cNice(0,(o.max-o.min)||1,6).st; hs=Math.floor(o.min/hw)*hw; $('#st1HS').value=vn(+hs.toPrecision(6)); $('#st1HW').value=vn(+hw.toPrecision(6)); }
    const k=Math.min(60,Math.max(1,Math.floor((o.max-hs)/hw)+1)), c=new Array(k).fill(0); o.s.forEach(x=>{ const i=Math.floor((x-hs)/hw+1e-9); if(i>=0&&i<k) c[i]+=rel?100/o.n:1; });
    const mx=Math.max.apply(null,c)||1, F=chartFrame({W:W,H:H,x0:hs,x1:hs+k*hw,y0:0,y1:mx*1.15,title:'Biểu đồ tần suất ghép nhóm',ylab:ylab,xlab:'Giá trị',yAxisLeft:true,xt:Array.from({length:k+1},(_,i)=>[hs+i*hw,cNum(+(hs+i*hw).toPrecision(8))])}); h=F.h;
    c.forEach((v,i)=>{ const x=F.X(hs+i*hw), x2=F.X(hs+(i+1)*hw), y=F.Y(v); h+='<rect x="'+cf1(x)+'" y="'+cf1(y)+'" width="'+cf1(x2-x)+'" height="'+cf1(F.Y(0)-y)+'" fill="'+CCOL[0]+'" fill-opacity=".75" stroke="'+CCOL[0]+'"/>'+(v?cText((x+x2)/2,y-6,fmt(v,rel?1:0),'cv'):''); }); }
  else if(kind==='box'){
    const mark=$('#st1Outl').checked, wl=mark?o.s.find(x=>x>=o.lo-1e-12):o.min, wh=mark?o.s.slice().reverse().find(x=>x<=o.hi+1e-12):o.max, pad=(o.max-o.min)*0.08||1;
    const F=chartFrame({W:W,H:260,x0:o.min-pad,x1:o.max+pad,y0:0,y1:1,yt:[],title:'Biểu đồ hộp',xlab:'Giá trị',grid:true,axes:false}); h=F.h; const yc=F.Y(0.5), bh=60, st=' stroke="'+CCOL[0]+'" stroke-width="2"';
    h+=cLine(F.X(wl),yc,F.X(o.q1),yc,'',st)+cLine(F.X(o.q3),yc,F.X(wh),yc,'',st)+cLine(F.X(wl),yc-18,F.X(wl),yc+18,'',st)+cLine(F.X(wh),yc-18,F.X(wh),yc+18,'',st);
    h+='<rect x="'+cf1(F.X(o.q1))+'" y="'+cf1(yc-bh/2)+'" width="'+cf1(F.X(o.q3)-F.X(o.q1))+'" height="'+bh+'" fill="'+CCOL[0]+'" fill-opacity=".15"'+st+'/>'+cLine(F.X(o.me),yc-bh/2,F.X(o.me),yc+bh/2,'',' stroke="'+CCOL[1]+'" stroke-width="2.5"');
    [[wl,'min'],[o.q1,'Q₁'],[o.me,'Mₑ'],[o.q3,'Q₃'],[wh,'max']].forEach((q,i)=>{ h+=cText(F.X(q[0]),yc-bh/2-(i%2?22:8),q[1]+' = '+fmt(q[0],2),'cv'); });
    if(mark) o.outl.forEach(x=>{ h+='<circle cx="'+cf1(F.X(x))+'" cy="'+cf1(yc)+'" r="4.5" fill="none" stroke="'+CCOL[1]+'" stroke-width="2"/>'; });
    svg.setAttribute('viewBox','0 0 640 260'); }
  else if(kind==='pie'){ const G=st1Groups(o,false), tot=G.reduce((a,g)=>a+g[1],0)||1, cx=220, cy=212, r=150; let a0=-Math.PI/2;
    h='<rect class="cbg" x="0" y="0" width="640" height="400"/>'+cText(320,24,'Biểu đồ hình quạt tròn','ct');
    G.forEach((g,i)=>{ const a1=a0+2*Math.PI*g[1]/tot, c=CCOL[i%8], lg=a1-a0>Math.PI?1:0, P=a=>[cx+r*Math.cos(a),cy+r*Math.sin(a)], p0=P(a0), p1=P(a1);
      h+=G.length===1?'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+c+'"/>':'<path d="M'+cx+' '+cy+' L'+cf1(p0[0])+' '+cf1(p0[1])+' A'+r+' '+r+' 0 '+lg+' 1 '+cf1(p1[0])+' '+cf1(p1[1])+' Z" fill="'+c+'" stroke="var(--paper)" stroke-width="1.5"/>';
      const m=(a0+a1)/2, pct=g[1]/tot*100; if(pct>=4) h+='<text x="'+cf1(cx+r*0.66*Math.cos(m))+'" y="'+cf1(cy+r*0.66*Math.sin(m)+4)+'" text-anchor="middle" style="fill:#fff;font-size:12px;font-weight:600">'+fmt(pct,1)+'%</text>';
      if(i<16){ const y=60+i*20; h+='<rect x="410" y="'+(y-10)+'" width="12" height="12" rx="2" fill="'+c+'"/>'+cText(430,y,g[0]+': '+g[1]+' ('+fmt(pct,1)+'%)','cl','start'); } a0=a1; }); svg.setAttribute('viewBox','0 0 640 400'); }
  else { const vals=Array.from(o.cnt.keys()), mx=o.mf, pad=(o.max-o.min)*0.06||1, F=chartFrame({W:W,H:H,x0:o.min-pad,x1:o.max+pad,y0:0,y1:mx+1,yt:[],title:'Biểu đồ chấm',xlab:'Giá trị',grid:false,yAxisLeft:true,xt:vals.length<=16?vals.map(v=>[v,fmt(v,2)]):null}); h=F.h;
    const dr=Math.max(2.5,Math.min(8,(F.Y(0)-F.Y(1))*0.38)); vals.forEach(v=>{ for(let j=0;j<o.cnt.get(v);j++) h+='<circle cx="'+cf1(F.X(v))+'" cy="'+cf1(F.Y(j+0.55))+'" r="'+cf1(dr)+'" fill="'+CCOL[0]+'"/>'; }); }
  if(kind!=='box'&&kind!=='pie') svg.setAttribute('viewBox','0 0 640 400');
  svg.innerHTML=h;
}

/* ----- hai biến, hồi quy ----- */
function lsq(A,y){ const m=A[0].length, M=[]; for(let i=0;i<m;i++){ M.push([]); for(let j=0;j<m;j++){ let s=0; A.forEach(r=>{ s+=r[i]*r[j]; }); M[i].push(s); } let s=0; A.forEach((r,k)=>{ s+=r[i]*y[k]; }); M[i].push(s); }
  for(let c=0;c<m;c++){ let p=c; for(let r=c+1;r<m;r++) if(Math.abs(M[r][c])>Math.abs(M[p][c])) p=r; if(Math.abs(M[p][c])<1e-14) return null; [M[c],M[p]]=[M[p],M[c]]; for(let r=0;r<m;r++) if(r!==c){ const f=M[r][c]/M[c][c]; for(let k=c;k<=m;k++) M[r][k]-=f*M[c][k]; } }
  return M.map((r,i)=>r[m]/r[i]); }
function pearson(X,Y){ const n=X.length, mx=X.reduce((a,b)=>a+b,0)/n, my=Y.reduce((a,b)=>a+b,0)/n; let sxx=0,syy=0,sxy=0; X.forEach((x,i)=>{ sxx+=(x-mx)*(x-mx); syy+=(Y[i]-my)*(Y[i]-my); sxy+=(x-mx)*(Y[i]-my); }); return {r:sxx&&syy?sxy/Math.sqrt(sxx*syy):NaN,a:sxx?sxy/sxx:NaN,b:sxx?my-sxy/sxx*mx:NaN}; }
const sgnT=(v,d)=>v<0?' − '+fmt(-v,d):' + '+fmt(v,d);
const REGS=[
  ['lin','Tuyến tính','y = ax + b',2],['med','Med-Med','y = ax + b',2],['quad','Bậc hai','y = ax² + bx + c',3],['cub','Bậc ba','y = ax³ + bx² + cx + d',4],['quart','Bậc bốn','y = ax⁴ + bx³ + cx² + dx + e',5],
  ['log','Logarit','y = a + b·ln x',2],['exp','Mũ','y = a·eᵇˣ',2],['abexp','Mũ dạng a·bˣ','y = a·bˣ',2],['inv','Nghịch đảo','y = a + b/x',2],['pow','Lũy thừa','y = a·xᵇ',2],['sin','Hình sin','y = a·sin(bx + c) + d',4],['logi','Logistic','y = c/(1 + a·e⁻ᵇˣ)',3]];
function fitReg(k,P){
  const X=P.map(p=>p[0]), Y=P.map(p=>p[1]), n=P.length, L='abcde';
  const poly=d=>{ if(n<=d) return 'Cần ít nhất '+(d+1)+' cặp số liệu.'; const c=lsq(X.map(x=>Array.from({length:d+1},(_,j)=>Math.pow(x,d-j))),Y); if(!c) return 'Không tính được với số liệu này.'; return {f:x=>c.reduce((s,a,j)=>s+a*Math.pow(x,d-j),0),coef:c.map((a,j)=>[L[j],a])}; };
  const lin=(XX,YY,tf)=>{ const p=pearson(XX,YY); if(!isFinite(p.a)) return 'Các giá trị x phải khác nhau.'; return Object.assign(tf(p.a,p.b),{r:p.r}); };
  if(k==='lin') return lin(X,Y,(a,b)=>({f:x=>a*x+b,coef:[['a',a],['b',b]]}));
  if(k==='med'){ if(n<3) return 'Cần ít nhất 3 cặp số liệu.'; const s=P.slice().sort((p,q)=>p[0]-q[0]), g=Math.floor(n/3), r=n%3, sz=r===1?[g,g+1,g]:r===2?[g+1,g,g+1]:[g,g,g], G=[s.slice(0,sz[0]),s.slice(sz[0],sz[0]+sz[1]),s.slice(sz[0]+sz[1])];
    const md=G.map(q=>[median(q.map(p=>p[0]).sort((a,b)=>a-b)),median(q.map(p=>p[1]).sort((a,b)=>a-b))]); if(md[2][0]===md[0][0]) return 'Các giá trị x phải khác nhau.'; const a=(md[2][1]-md[0][1])/(md[2][0]-md[0][0]), b=(md.reduce((t,m)=>t+m[1]-a*m[0],0))/3; return {f:x=>a*x+b,coef:[['a',a],['b',b]]}; }
  if(k==='quad') return poly(2); if(k==='cub') return poly(3); if(k==='quart') return poly(4);
  if(k==='log'){ if(X.some(x=>x<=0)) return 'Cần mọi x > 0.'; return lin(X.map(Math.log),Y,(b,a)=>({f:x=>a+b*Math.log(x),coef:[['a',a],['b',b]]})); }
  if(k==='exp'){ if(Y.some(y=>y<=0)) return 'Cần mọi y > 0.'; return lin(X,Y.map(Math.log),(b,la)=>({f:x=>Math.exp(la)*Math.exp(b*x),coef:[['a',Math.exp(la)],['b',b]]})); }
  if(k==='abexp'){ if(Y.some(y=>y<=0)) return 'Cần mọi y > 0.'; return lin(X,Y.map(Math.log),(lb,la)=>({f:x=>Math.exp(la)*Math.pow(Math.exp(lb),x),coef:[['a',Math.exp(la)],['b',Math.exp(lb)]]})); }
  if(k==='inv'){ if(X.some(x=>x===0)) return 'Cần mọi x ≠ 0.'; return lin(X.map(x=>1/x),Y,(b,a)=>({f:x=>a+b/x,coef:[['a',a],['b',b]]})); }
  if(k==='pow'){ if(X.some(x=>x<=0)||Y.some(y=>y<=0)) return 'Cần mọi x > 0 và y > 0.'; return lin(X.map(Math.log),Y.map(Math.log),(b,la)=>({f:x=>Math.exp(la)*Math.pow(x,b),coef:[['a',Math.exp(la)],['b',b]]})); }
  if(k==='sin'){ if(n<5) return 'Cần ít nhất 5 cặp số liệu.'; const xs=X.slice().sort((a,b)=>a-b), span=xs[n-1]-xs[0]; if(!(span>0)) return 'Các giá trị x phải khác nhau.';
    let dmin=Infinity; for(let i=1;i<n;i++) if(xs[i]-xs[i-1]>1e-12) dmin=Math.min(dmin,xs[i]-xs[i-1]);
    const fitB=b=>{ const c=lsq(X.map(x=>[Math.sin(b*x),Math.cos(b*x),1]),Y); if(!c) return {e:Infinity}; let e=0; X.forEach((x,i)=>{ const d=c[0]*Math.sin(b*x)+c[1]*Math.cos(b*x)+c[2]-Y[i]; e+=d*d; }); return {e:e,c:c,b:b}; };
    const b0=Math.PI/span/1.5, b1=Math.PI/dmin; let best={e:Infinity}; for(let i=0;i<=600;i++){ const b=b0*Math.pow(b1/b0,i/600), r=fitB(b); if(r.e<best.e) best=r; }
    if(!best.c) return 'Không tìm được đường hình sin phù hợp.'; let lo=best.b*0.97, hi=best.b*1.03; for(let it=0;it<60;it++){ const m1=lo+(hi-lo)/3, m2=hi-(hi-lo)/3; if(fitB(m1).e<fitB(m2).e) hi=m2; else lo=m1; } best=fitB((lo+hi)/2);
    const A=best.c[0], Bc=best.c[1], a=Math.hypot(A,Bc), c=Math.atan2(Bc,A), b=best.b, d=best.c[2]; return {f:x=>a*Math.sin(b*x+c)+d,coef:[['a',a],['b',b],['c',c],['d',d]]}; }
  if(k==='logi'){ if(n<4) return 'Cần ít nhất 4 cặp số liệu.'; if(Y.some(y=>y<=0)) return 'Cần mọi y > 0.'; const ym=Math.max.apply(null,Y);
    const fitC=c=>{ const p=pearson(X,Y.map(y=>Math.log(c/y-1))); if(!isFinite(p.a)) return {e:Infinity}; const a=Math.exp(p.b), b=-p.a; let e=0; X.forEach((x,i)=>{ const d=c/(1+a*Math.exp(-b*x))-Y[i]; e+=d*d; }); return {e:e,a:a,b:b,c:c}; };
    let best={e:Infinity}; for(let i=1;i<=400;i++){ const c=ym*(1+Math.pow(10,-4+i*5/400)), r=fitC(c); if(r.e<best.e) best=r; }
    if(!isFinite(best.e)) return 'Không tìm được đường logistic phù hợp.'; let lo=Math.max(ym*1.000001,best.c*0.9), hi=best.c*1.1; for(let it=0;it<80;it++){ const m1=lo+(hi-lo)/3, m2=hi-(hi-lo)/3; if(fitC(m1).e<fitC(m2).e) hi=m2; else lo=m1; } best=fitC((lo+hi)/2);
    return {f:x=>best.c/(1+best.a*Math.exp(-best.b*x)),coef:[['a',best.a],['b',best.b],['c',best.c]]}; }
  return 'Chưa có dạng hồi quy này.';
}
function regEq(k,cf){ const c={}; cf.forEach(p=>{ c[p[0]]=p[1]; }); const d=4, F=v=>fmt(v,d);
  if(k==='lin'||k==='med') return 'y = '+F(c.a)+'x'+sgnT(c.b,d);
  if(k==='quad') return 'y = '+F(c.a)+'x²'+sgnT(c.b,d)+'x'+sgnT(c.c,d);
  if(k==='cub') return 'y = '+F(c.a)+'x³'+sgnT(c.b,d)+'x²'+sgnT(c.c,d)+'x'+sgnT(c.d,d);
  if(k==='quart') return 'y = '+F(c.a)+'x⁴'+sgnT(c.b,d)+'x³'+sgnT(c.c,d)+'x²'+sgnT(c.d,d)+'x'+sgnT(c.e,d);
  if(k==='log') return 'y = '+F(c.a)+sgnT(c.b,d)+'·ln x';
  if(k==='exp') return 'y = '+F(c.a)+'·e^('+F(c.b)+'x)';
  if(k==='abexp') return 'y = '+F(c.a)+'·'+F(c.b)+'ˣ';
  if(k==='inv') return 'y = '+F(c.a)+sgnT(c.b,d)+'/x';
  if(k==='pow') return 'y = '+F(c.a)+'·x^'+F(c.b);
  if(k==='sin') return 'y = '+F(c.a)+'·sin('+F(c.b)+'x'+sgnT(c.c,d)+')'+sgnT(c.d,d);
  return 'y = '+F(c.c)+'/(1 + '+F(c.a)+'·e^(−'+F(c.b)+'x))'; }
let regSel=new Set(['lin']), st2Fix=null, reg=null;
function stat2(){
  const P=data2(), n=P.length, out=$('#st2Out'); reg=null; stBad('st2Bad','#st2Stats',bad2());
  if(n<2){ out.innerHTML='<span class="hint">Cần ít nhất hai cặp số liệu.</span>'; $('#st2Stats').innerHTML=''; $('#st2Svg').innerHTML=''; predict(); return; }
  const X=P.map(p=>p[0]), Y=P.map(p=>p[1]), ox=oneVar(X), oy=oneVar(Y), sxy=P.reduce((a,p)=>a+p[0]*p[1],0);
  $('#st2Stats').innerHTML=[['<i>n</i>',String(n)],['<i>x̄</i>',fmt(ox.mean,4)],['Σ<i>x</i>',fmt(ox.sum,4)],['Σ<i>x</i>²',fmt(ox.sum2,4)],['σ<sub><i>x</i></sub>',fmt(ox.sd,4)],['<i>s<sub>x</sub></i>',fmt(ox.ssd,4)],
    ['<i>ȳ</i>',fmt(oy.mean,4)],['Σ<i>y</i>',fmt(oy.sum,4)],['Σ<i>y</i>²',fmt(oy.sum2,4)],['σ<sub><i>y</i></sub>',fmt(oy.sd,4)],['<i>s<sub>y</sub></i>',fmt(oy.ssd,4)],['Σ<i>xy</i>',fmt(sxy,4)],
    ['min <i>x</i>',fmt(ox.min,3)],['max <i>x</i>',fmt(ox.max,3)],['min <i>y</i>',fmt(oy.min,3)],['max <i>y</i>',fmt(oy.max,3)]].map(i=>'<div><span>'+i[0]+'</span><b>'+i[1]+'</b></div>').join('');
  const sst=Y.reduce((a,y)=>a+(y-oy.mean)*(y-oy.mean),0), L=[], curves=[];
  REGS.forEach((R,ri)=>{ if(!regSel.has(R[0])) return; const r=fitReg(R[0],P), c=CCOL[(ri+1)%8];
    if(typeof r==='string'){ L.push('<span><b>'+R[1]+'</b>: '+r+'</span>'); return; }
    let sse=0; P.forEach(p=>{ const d=r.f(p[0])-p[1]; sse+=d*d; }); const r2=sst?1-sse/sst:NaN, mse=n>R[3]?sse/(n-R[3]):NaN;
    L.push('<span><span class="dot" style="display:inline-block;background:'+c+'"></span> <b>'+R[1]+'</b>: <b>'+regEq(R[0],r.coef)+'</b></span><span class="hint" style="margin-left:18px">'+r.coef.map(q=>q[0]+' = '+fmt(q[1],6)).join(' ;  ')+(r.r!=null?' ;  r = '+fmt(r.r,4):'')+' ;  r² = '+fmt(r.r!=null?r.r*r.r:r2,4)+' ;  MSe = '+fmt(mse,4)+'</span>');
    curves.push({f:r.f,c:c}); if(!reg) reg={f:r.f,name:R[1]}; });
  out.innerHTML=L.join('')||'<span class="hint">Chọn ít nhất một dạng hồi quy.</span>';
  // biểu đồ phân tán
  let x0,x1,y0,y1; if(st2Fix){ [x0,x1,y0,y1]=st2Fix; } else { const xr=cRange(X,false), yr=cRange(Y,false); [x0,x1,y0,y1]=[xr[0],xr[1],yr[0],yr[1]]; }
  const F=chartFrame({W:640,H:440,x0:x0,x1:x1,y0:y0,y1:y1,xlab:'x',ylab:'y',title:'Biểu đồ phân tán'}); let h=F.h; stat2.F=F;
  curves.forEach(cv=>{ let d='', pen=false; for(let i=0;i<=240;i++){ const x=x0+(x1-x0)*i/240, y=cv.f(x); if(!isFinite(y)||y<y0-(y1-y0)||y>y1+(y1-y0)){ pen=false; continue; } d+=(pen?' L':' M')+cf1(F.X(x))+' '+cf1(F.Y(Math.max(y0-(y1-y0)*0.05,Math.min(y1+(y1-y0)*0.05,y)))); pen=true; }
    h+='<path d="'+d.trim()+'" fill="none" stroke="'+cv.c+'" stroke-width="2"/>'; });
  P.forEach((p,i)=>{ h+='<circle class="dpt" data-i="'+i+'" cx="'+cf1(F.X(p[0]))+'" cy="'+cf1(F.Y(p[1]))+'" r="5.5" fill="'+CCOL[0]+'" stroke="var(--paper)" stroke-width="1.5"/>'; });
  h+='<clipPath id="st2c"><rect x="'+F.L+'" y="'+F.T+'" width="'+(F.W-F.L-F.R)+'" height="'+(F.H-F.T-F.B)+'"/></clipPath>';
  $('#st2Svg').innerHTML=h; $$('#st2Svg path').forEach(p=>p.setAttribute('clip-path','url(#st2c)'));
  predict();
}
function predict(){ const x=parseFloat($('#prX').value); $('#prY').innerHTML=(reg&&isFinite(x))?'<i>y</i> ≈ '+fmt(reg.f(x),3)+' <span class="hint">('+reg.name+')</span>':''; }
function regBoxes(){ $('#st2Reg').innerHTML=REGS.map((R,i)=>'<label title="'+esc(R[2])+'"><input type="checkbox" data-rg="'+R[0]+'"'+(regSel.has(R[0])?' checked':'')+'> <span class="dot" style="display:inline-block;background:'+CCOL[(i+1)%8]+'"></span> '+R[1]+'</label>').join(''); }
(function(){
  const svg=$('#st2Svg'); let d=null;
  svg.addEventListener('pointerdown',e=>{ const i=e.target.dataset&&e.target.dataset.i; if(i===undefined) return; d={i:+i}; st2Fix=[F0().x0,F0().x1,F0().y0,F0().y1]; try{ svg.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); });
  const F0=()=>{ const F=stat2.F; return {x0:inv(F,'x',F.L),x1:inv(F,'x',F.W-F.R),y0:inv(F,'y',F.H-F.B),y1:inv(F,'y',F.T)}; };
  const inv=(F,ax,p)=>{ const a=ax==='x'?[F.X(0),F.X(1)]:[F.Y(0),F.Y(1)]; return (p-a[0])/(a[1]-a[0]); };
  svg.addEventListener('pointermove',e=>{ if(!d) return; const r=svg.getBoundingClientRect(), k=640/r.width, px=(e.clientX-r.left)*k, py=(e.clientY-r.top)*k, F=stat2.F;
    const rd=v=>Math.round(v*100)/100, x=rd(inv(F,'x',px)), y=rd(inv(F,'y',py)), P=data2(), p=P[d.i]; if(!p) return;
    const nx=$('#st2LockX').checked?p[0]:x, ny=$('#st2LockY').checked?p[1]:y;
    if(mode2==='table'){ const rows=$('#st2Tbl')._rows, idx=rows.map((r,j)=>[j,num(r[0]),num(r[1])]).filter(q=>isFinite(q[1])&&isFinite(q[2]))[d.i]; if(idx){ rows[idx[0]]=[vn(nx),vn(ny)]; const ins=$$('#st2Tbl input'); if(ins[idx[0]*2]){ ins[idx[0]*2].value=vn(nx); ins[idx[0]*2+1].value=vn(ny); } } }
    else { P[d.i]=[nx,ny]; $('#st2').value=P.map(q=>vn(q[0])+'; '+vn(q[1])).join('\n'); }
    stat2(); });
  const end=()=>{ if(!d) return; d=null; st2Fix=null; stat2(); };
  svg.addEventListener('pointerup',end); svg.addEventListener('pointercancel',end);
})();

/* ----- hàm đặc biệt, phân phối xác suất ----- */
function lnG(x){ const c=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
  if(x<0.5) return Math.log(Math.PI/Math.abs(Math.sin(Math.PI*x)))-lnG(1-x); x-=1; let a=c[0]; const t=x+7.5; for(let i=1;i<9;i++) a+=c[i]/(x+i); return 0.5*Math.log(2*Math.PI)+(x+0.5)*Math.log(t)-t+Math.log(a); }
function gammp(a,x){ if(x<=0) return 0; const lf=-x+a*Math.log(x)-lnG(a);
  if(x<a+1){ let ap=a,sum=1/a,del=sum; for(let n=0;n<1000;n++){ ap++; del*=x/ap; sum+=del; if(Math.abs(del)<Math.abs(sum)*1e-16) break; } return Math.min(1,sum*Math.exp(lf)); }
  let b=x+1-a,c=1e300,d=1/b,h=d; for(let i=1;i<1000;i++){ const an=-i*(i-a); b+=2; d=an*d+b; if(Math.abs(d)<1e-300) d=1e-300; c=b+an/c; if(Math.abs(c)<1e-300) c=1e-300; d=1/d; const del=d*c; h*=del; if(Math.abs(del-1)<1e-16) break; } return Math.max(0,1-Math.exp(lf)*h); }
function betacf(a,b,x){ const F=1e-300; let qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap; if(Math.abs(d)<F) d=F; d=1/d; let h=d;
  for(let m=1;m<=1000;m++){ const m2=2*m; let aa=m*(b-m)*x/((qam+m2)*(a+m2)); d=1+aa*d; if(Math.abs(d)<F) d=F; c=1+aa/c; if(Math.abs(c)<F) c=F; d=1/d; h*=d*c; aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2)); d=1+aa*d; if(Math.abs(d)<F) d=F; c=1+aa/c; if(Math.abs(c)<F) c=F; d=1/d; const del=d*c; h*=del; if(Math.abs(del-1)<1e-16) break; } return h; }
function ibeta(a,b,x){ if(x<=0) return 0; if(x>=1) return 1; const bt=Math.exp(lnG(a+b)-lnG(a)-lnG(b)+a*Math.log(x)+b*Math.log(1-x)); return x<(a+1)/(a+b+2)?bt*betacf(a,b,x)/a:1-bt*betacf(b,a,1-x)/b; }
const PD={
  nPdf:(x,m,s)=>Math.exp(-0.5*((x-m)/s)*((x-m)/s))/(s*Math.sqrt(2*Math.PI)),
  nCdf:(x,m,s)=>{ const z=(x-m)/s; if(!isFinite(z)) return z>0?1:0; const p=gammp(0.5,z*z/2)/2; return z<0?0.5-p:0.5+p; },
  tPdf:(t,v)=>Math.exp(lnG((v+1)/2)-lnG(v/2))/Math.sqrt(v*Math.PI)*Math.pow(1+t*t/v,-(v+1)/2),
  tCdf:(t,v)=>{ if(!isFinite(t)) return t>0?1:0; const p=0.5*ibeta(v/2,0.5,v/(v+t*t)); return t>0?1-p:p; },
  cPdf:(x,k)=>x<=0?0:Math.exp((k/2-1)*Math.log(x)-x/2-(k/2)*Math.log(2)-lnG(k/2)),
  cCdf:(x,k)=>x<=0?0:!isFinite(x)?1:gammp(k/2,x/2),
  fPdf:(x,a,b)=>x<=0?0:Math.exp(0.5*(a*Math.log(a*x)+b*Math.log(b)-(a+b)*Math.log(a*x+b))-Math.log(x)-(lnG(a/2)+lnG(b/2)-lnG((a+b)/2))),
  fCdf:(x,a,b)=>x<=0?0:!isFinite(x)?1:ibeta(a/2,b/2,a*x/(a*x+b)),
  lnC:(n,k)=>lnG(n+1)-lnG(k+1)-lnG(n-k+1),
  bPmf:(x,n,p)=>{ if(x<0||x>n||x!==Math.floor(x)) return 0; if(p<=0) return x===0?1:0; if(p>=1) return x===n?1:0; return Math.exp(PD.lnC(n,x)+x*Math.log(p)+(n-x)*Math.log(1-p)); },
  pPmf:(x,l)=>x<0||x!==Math.floor(x)?0:Math.exp(-l+x*Math.log(l)-lnG(x+1)),
  gPmf:(x,p)=>x<1||x!==Math.floor(x)?0:p*Math.pow(1-p,x-1),
  hPmf:(x,n,M,N)=>{ if(x!==Math.floor(x)||x<Math.max(0,n+M-N)||x>Math.min(n,M)) return 0; return Math.exp(PD.lnC(M,x)+PD.lnC(N-M,n-x)-PD.lnC(N,n)); }
};
function invCont(cdf,p,lo,hi){ if(!(p>0&&p<1)) return NaN; let a=lo, b=hi; while(cdf(b)<p&&b<1e8) b=b*2+1; while(cdf(a)>p&&a>-1e8) a=a*2-1; for(let i=0;i<200;i++){ const m=(a+b)/2; if(cdf(m)<p) a=m; else b=m; } return (a+b)/2; }
const zCrit=c=>invCont(z=>PD.nCdf(z,0,1),1-(1-c)/2,-10,10);
const tCrit=(c,v)=>invCont(t=>PD.tCdf(t,v),1-(1-c)/2,-10,10);

/* ----- biểu mẫu chung: phân phối, kiểm định, khoảng tin cậy ----- */
const COND=[['ne','≠'],['lt','<'],['gt','>']];
const pOf=(cdf,stat,cond,sym)=>cond==='lt'?cdf(stat):cond==='gt'?1-cdf(stat):sym?2*Math.min(cdf(stat),1-cdf(stat)):2*Math.min(cdf(stat),1-cdf(stat));
function contPlot(pdf,x0,x1,shade){ return {pdf:pdf,x0:x0,x1:x1,shade:shade}; }
function discPlot(pmf,k0,k1,inS){ return {pmf:pmf,k0:k0,k1:k1,inS:inS}; }
function nRange(m,s){ return [m-4*s,m+4*s]; }
function tailShade(cond,stat,sym){ return cond==='lt'?[[-Infinity,stat]]:cond==='gt'?[[stat,Infinity]]:sym?[[-Infinity,-Math.abs(stat)],[Math.abs(stat),Infinity]]:null; }
function listOf(s){ return toks(s).map(numS).filter(isFinite); }
const DIST=[], TEST=[], CI=[];
const dd=(id,name,fields,run)=>DIST.push({id:id,name:name,fields:fields,run:run});
const F_=(k,l,d,t)=>({k:k,l:l,d:d,t:t});
// phân phối liên tục
const CONT=[['n','Chuẩn',[F_('m','Trung bình μ','0'),F_('s','Độ lệch chuẩn σ','1')],v=>[v=>v.m,v=>v.s],(x,v)=>PD.nPdf(x,v.m,v.s),(x,v)=>PD.nCdf(x,v.m,v.s),v=>nRange(v.m,v.s),v=>v.s>0],
  ['t','Student t',[F_('df','Bậc tự do df','10')],null,(x,v)=>PD.tPdf(x,v.df),(x,v)=>PD.tCdf(x,v.df),v=>[-Math.max(4.5,10/Math.sqrt(v.df)),Math.max(4.5,10/Math.sqrt(v.df))],v=>v.df>0],
  ['c','Khi bình phương χ²',[F_('df','Bậc tự do df','4')],null,(x,v)=>PD.cPdf(x,v.df),(x,v)=>PD.cCdf(x,v.df),v=>[0,v.df+5*Math.sqrt(2*v.df)+2],v=>v.df>0],
  ['f','Fisher F',[F_('a','Bậc tự do tử df₁','5'),F_('b','Bậc tự do mẫu df₂','10')],null,(x,v)=>PD.fPdf(x,v.a,v.b),(x,v)=>PD.fCdf(x,v.a,v.b),v=>[0,Math.max(4,invCont(x=>PD.fCdf(x,v.a,v.b),0.995,0,10))],v=>v.a>0&&v.b>0]];
CONT.forEach(C=>{ const [k,nm,par,,pdf,cdf,rg,ok]=C;
  dd(k+'pd',nm+': mật độ tại x',[F_('x','x',k==='c'||k==='f'?'2':'1')].concat(par),v=>{ if(!ok(v)) return 'Tham số chưa hợp lệ.'; const r=rg(v); return {rows:[['Mật độ f(x)',pdf(v.x,v)]],plot:contPlot(x=>pdf(x,v),Math.min(r[0],v.x),Math.max(r[1],v.x),null),mark:v.x}; });
  dd(k+'cd',nm+': xác suất trong khoảng',[F_('lo','Cận dưới (để trống: −∞)',k==='c'||k==='f'?'0':'-1','inf-'),F_('hi','Cận trên (để trống: +∞)','1','inf+')].concat(par),v=>{ if(!ok(v)) return 'Tham số chưa hợp lệ.'; if(!(v.lo<=v.hi)) return 'Cận dưới phải nhỏ hơn cận trên.'; const p=cdf(v.hi,v)-cdf(v.lo,v), r=rg(v); const rows=[['P(cận dưới ≤ X ≤ cận trên)',p]]; if(k==='n'){ if(isFinite(v.lo)) rows.push(['z cận dưới',(v.lo-v.m)/v.s]); if(isFinite(v.hi)) rows.push(['z cận trên',(v.hi-v.m)/v.s]); } return {rows:rows,plot:contPlot(x=>pdf(x,v),r[0],r[1],[[v.lo,v.hi]])}; });
  dd(k+'inv',nm+': tìm cận từ xác suất',[F_('p','Xác suất','0.95'),F_('tail','Phía',k==='n'?'left':'left','tail'+(k==='n'?'3':''))].concat(par),v=>{ if(!ok(v)) return 'Tham số chưa hợp lệ.'; if(!(v.p>0&&v.p<1)) return 'Xác suất phải nằm trong (0 ; 1).'; const r=rg(v), c=x=>cdf(x,v), lo=k==='c'||k==='f'?0:r[0]-10, hi=r[1]+10;
    if(v.tail==='left'){ const x=invCont(c,v.p,lo,hi); return {rows:[['Cận trên x: P(X ≤ x) = p',x]],plot:contPlot(t=>pdf(t,v),r[0],Math.max(r[1],x),[[-Infinity,x]])}; }
    if(v.tail==='right'){ const x=invCont(c,1-v.p,lo,hi); return {rows:[['Cận dưới x: P(X ≥ x) = p',x]],plot:contPlot(t=>pdf(t,v),r[0],Math.max(r[1],x),[[x,Infinity]])}; }
    const a=invCont(c,(1-v.p)/2,lo,hi), b=invCont(c,1-(1-v.p)/2,lo,hi); return {rows:[['Cận dưới',a],['Cận trên',b]],plot:contPlot(t=>pdf(t,v),r[0],r[1],[[a,b]])}; }); });
// phân phối rời rạc
const DISC=[['b','Nhị thức',[F_('n','Số phép thử n','10'),F_('p','Xác suất thành công p','0.5')],(x,v)=>PD.bPmf(x,v.n,v.p),v=>[0,v.n],v=>v.n>=0&&v.n===Math.floor(v.n)&&v.p>=0&&v.p<=1],
  ['p','Poisson',[F_('l','Trung bình λ','3')],(x,v)=>PD.pPmf(x,v.l),v=>[0,Math.ceil(v.l+6*Math.sqrt(v.l)+6)],v=>v.l>0],
  ['g','Hình học',[F_('p','Xác suất thành công p','0.3')],(x,v)=>PD.gPmf(x,v.p),v=>[1,Math.min(200,Math.ceil(Math.log(1e-4)/Math.log(1-Math.min(v.p,0.999999))+1))],v=>v.p>0&&v.p<=1],
  ['h','Siêu bội',[F_('n','Số phần tử lấy ra n','5'),F_('M','Số phần tử “thành công” M','8'),F_('N','Số phần tử tổng thể N','20')],(x,v)=>PD.hPmf(x,v.n,v.M,v.N),v=>[Math.max(0,v.n+v.M-v.N),Math.min(v.n,v.M)],v=>v.N>0&&v.M>=0&&v.M<=v.N&&v.n>=0&&v.n<=v.N&&[v.n,v.M,v.N].every(t=>t===Math.floor(t))]];
DISC.forEach(C=>{ const [k,nm,par,pmf,rg,ok]=C, cdf=(x,v)=>{ const r=rg(v); let s=0; for(let t=r[0];t<=Math.min(x,r[1]+2000);t++) s+=pmf(t,v); return Math.min(1,s); };
  const plot=(v,inS)=>{ const r=rg(v); return discPlot(x=>pmf(x,v),r[0],Math.min(r[1],r[0]+120),inS); };
  dd(k+'pd',nm+': P(X = x)',[F_('x','x',k==='g'?'2':'3')].concat(par),v=>{ if(!ok(v)) return 'Tham số chưa hợp lệ.'; return {rows:[['P(X = x)',pmf(v.x,v)]],plot:plot(v,t=>t===v.x)}; });
  dd(k+'cd',nm+': P(cận dưới ≤ X ≤ cận trên)',[F_('lo','Cận dưới (để trống: −∞)',k==='g'?'1':'0','inf-'),F_('hi','Cận trên (để trống: +∞)','4','inf+')].concat(par),v=>{ if(!ok(v)) return 'Tham số chưa hợp lệ.'; if(!(v.lo<=v.hi)) return 'Cận dưới phải nhỏ hơn hoặc bằng cận trên.'; const p=cdf(Math.floor(v.hi),v)-cdf(Math.ceil(v.lo)-1,v); return {rows:[['Xác suất',p]],plot:plot(v,t=>t>=v.lo&&t<=v.hi)}; });
  dd(k+'inv',nm+': số nhỏ nhất x để P(X ≤ x) ≥ q',[F_('q','Xác suất tích lũy q','0.9')].concat(par),v=>{ if(!ok(v)) return 'Tham số chưa hợp lệ.'; if(!(v.q>0&&v.q<=1)) return 'Xác suất phải nằm trong (0 ; 1].'; const r=rg(v); let s=0, x=r[0]; for(;x<=r[1]+5000;x++){ s+=pmf(x,v); if(s>=v.q-1e-12) break; } return {rows:[['x nhỏ nhất',x],['P(X ≤ x)',Math.min(1,s)]],plot:plot(v,t=>t<=x)}; }); });
// kiểm định
const tt=(id,name,fields,run)=>TEST.push({id:id,name:name,fields:fields,run:run});
const Nz=z=>PD.nCdf(z,0,1), zPlot=(z,cond)=>contPlot(x=>PD.nPdf(x,0,1),-4.2,4.2,tailShade(cond,z,true)), tPlot=(t,df,cond)=>{ const R=Math.max(4.5,Math.abs(t)+0.5); return contPlot(x=>PD.tPdf(x,df),-R,R,tailShade(cond,t,true)); };
const Fc=F_('cond','Giả thuyết đối H₁','ne','cond');
tt('z1','Z một mẫu (biết σ)',[Fc,F_('mu0','μ₀ (giả thuyết)','25'),F_('sig','σ (tổng thể)','3'),F_('m','Trung bình mẫu x̄','24.5'),F_('n','Cỡ mẫu n','48')],v=>{ const z=(v.m-v.mu0)/(v.sig/Math.sqrt(v.n)), p=pOf(Nz,z,v.cond,true); return {rows:[['z',z],['p',p],['x̄',v.m],['n',v.n]],p:p,plot:zPlot(z,v.cond),h1:'μ '+COND.find(c=>c[0]===v.cond)[1]+' '+fmt(v.mu0,4)}; });
tt('z2','Z hai mẫu (biết σ₁, σ₂)',[Fc,F_('s1','σ₁','2'),F_('s2','σ₂','2.5'),F_('m1','x̄₁','10.2'),F_('n1','n₁','40'),F_('m2','x̄₂','9.4'),F_('n2','n₂','45')],v=>{ const z=(v.m1-v.m2)/Math.sqrt(v.s1*v.s1/v.n1+v.s2*v.s2/v.n2), p=pOf(Nz,z,v.cond,true); return {rows:[['z',z],['p',p]],p:p,plot:zPlot(z,v.cond),h1:'μ₁ '+COND.find(c=>c[0]===v.cond)[1]+' μ₂'}; });
tt('p1','Z tỉ lệ một mẫu',[Fc,F_('p0','p₀ (giả thuyết)','0.5'),F_('x','Số lần “thành công” x','58'),F_('n','Cỡ mẫu n','100')],v=>{ const ph=v.x/v.n, z=(ph-v.p0)/Math.sqrt(v.p0*(1-v.p0)/v.n), p=pOf(Nz,z,v.cond,true); return {rows:[['z',z],['p',p],['p̂',ph]],p:p,plot:zPlot(z,v.cond),h1:'p '+COND.find(c=>c[0]===v.cond)[1]+' '+fmt(v.p0,4)}; });
tt('p2','Z tỉ lệ hai mẫu',[Fc,F_('x1','x₁','45'),F_('n1','n₁','100'),F_('x2','x₂','30'),F_('n2','n₂','90')],v=>{ const p1=v.x1/v.n1, p2=v.x2/v.n2, pp=(v.x1+v.x2)/(v.n1+v.n2), z=(p1-p2)/Math.sqrt(pp*(1-pp)*(1/v.n1+1/v.n2)), p=pOf(Nz,z,v.cond,true); return {rows:[['z',z],['p',p],['p̂₁',p1],['p̂₂',p2],['p̂ (gộp)',pp]],p:p,plot:zPlot(z,v.cond),h1:'p₁ '+COND.find(c=>c[0]===v.cond)[1]+' p₂'}; });
tt('t1','t một mẫu (chưa biết σ)',[Fc,F_('mu0','μ₀ (giả thuyết)','7'),F_('m','Trung bình mẫu x̄','7.4'),F_('s','Độ lệch chuẩn mẫu sₓ','1.2'),F_('n','Cỡ mẫu n','30')],v=>{ const df=v.n-1, t=(v.m-v.mu0)/(v.s/Math.sqrt(v.n)), p=pOf(x=>PD.tCdf(x,df),t,v.cond,true); return {rows:[['t',t],['p',p],['df',df]],p:p,plot:tPlot(t,df,v.cond),h1:'μ '+COND.find(c=>c[0]===v.cond)[1]+' '+fmt(v.mu0,4)}; });
const Fpool=F_('pool','Phương sai','yes','pool');
function t2(v){ let se, df; if(v.pool==='yes'){ df=v.n1+v.n2-2; const sp2=((v.n1-1)*v.s1*v.s1+(v.n2-1)*v.s2*v.s2)/df; se=Math.sqrt(sp2*(1/v.n1+1/v.n2)); } else { const a=v.s1*v.s1/v.n1, b=v.s2*v.s2/v.n2; se=Math.sqrt(a+b); df=(a+b)*(a+b)/(a*a/(v.n1-1)+b*b/(v.n2-1)); } return {se:se,df:df}; }
tt('t2','t hai mẫu',[Fc,Fpool,F_('m1','x̄₁','7.4'),F_('s1','s₁','1.2'),F_('n1','n₁','30'),F_('m2','x̄₂','6.8'),F_('s2','s₂','1.5'),F_('n2','n₂','32')],v=>{ const q=t2(v), t=(v.m1-v.m2)/q.se, p=pOf(x=>PD.tCdf(x,q.df),t,v.cond,true); return {rows:[['t',t],['p',p],['df',q.df]],p:p,plot:tPlot(t,q.df,v.cond),h1:'μ₁ '+COND.find(c=>c[0]===v.cond)[1]+' μ₂'}; });
tt('f2','F hai mẫu (so sánh phương sai)',[Fc,F_('s1','s₁','1.5'),F_('n1','n₁','25'),F_('s2','s₂','1.1'),F_('n2','n₂','30')],v=>{ const a=v.n1-1, b=v.n2-1, F=v.s1*v.s1/(v.s2*v.s2), c=x=>PD.fCdf(x,a,b), p=v.cond==='lt'?c(F):v.cond==='gt'?1-c(F):2*Math.min(c(F),1-c(F)); return {rows:[['F',F],['p',p],['df₁',a],['df₂',b]],p:p,plot:contPlot(x=>PD.fPdf(x,a,b),0,Math.max(4,F*1.4),v.cond==='lt'?[[0,F]]:[[F,Infinity]]),h1:'σ₁² '+COND.find(q=>q[0]===v.cond)[1]+' σ₂²'}; });
tt('lrt','t hồi quy tuyến tính (dùng số liệu hai biến)',[Fc],v=>{ const P=data2(), n=P.length; if(n<3) return 'Cần ít nhất 3 cặp số liệu ở phần Hai biến.'; const q=pearson(P.map(p=>p[0]),P.map(p=>p[1])), df=n-2, t=q.r*Math.sqrt(df/(1-q.r*q.r)), p=pOf(x=>PD.tCdf(x,df),t,v.cond,true); return {rows:[['t',t],['p',p],['df',df],['a (hệ số góc)',q.a],['b',q.b],['r',q.r],['r²',q.r*q.r]],p:p,plot:tPlot(t,df,v.cond),h1:'β '+COND.find(c=>c[0]===v.cond)[1]+' 0 (và ρ '+COND.find(c=>c[0]===v.cond)[1]+' 0)'}; });
tt('gof','χ² mức độ phù hợp',[F_('obs','Số liệu quan sát','20 30 25 25','list'),F_('exp','Số liệu kỳ vọng','25 25 25 25','list'),F_('df','Bậc tự do df (để trống: k − 1)','','opt')],v=>{ const O=listOf(v.obs), E=listOf(v.exp); if(O.length<2||O.length!==E.length) return 'Hai danh sách phải có cùng số phần tử (ít nhất 2).'; if(E.some(e=>e<=0)) return 'Số liệu kỳ vọng phải dương.'; const df=isFinite(v.df)&&v.df>0?v.df:O.length-1; let c=0; O.forEach((o,i)=>{ c+=(o-E[i])*(o-E[i])/E[i]; }); const p=1-PD.cCdf(c,df); return {rows:[['χ²',c],['p',p],['df',df]],p:p,plot:contPlot(x=>PD.cPdf(x,df),0,Math.max(df+5*Math.sqrt(2*df),c*1.2),[[c,Infinity]]),h1:'số liệu không phù hợp với phân phối kỳ vọng'}; });
tt('chi','χ² tính độc lập (bảng số liệu)',[F_('mat','Bảng số liệu (mỗi dòng một hàng)','20 30\n30 20','mat')],v=>{ const M=String(v.mat).trim().split(/\n+/).map(l=>listOf(l)).filter(r=>r.length); if(M.length<2||M.some(r=>r.length!==M[0].length)||M[0].length<2) return 'Cần bảng ít nhất 2 × 2, các hàng cùng số cột.'; const R=M.map(r=>r.reduce((a,b)=>a+b,0)), C=M[0].map((_,j)=>M.reduce((a,r)=>a+r[j],0)), N=R.reduce((a,b)=>a+b,0); let c=0; M.forEach((r,i)=>r.forEach((o,j)=>{ const e=R[i]*C[j]/N; c+=(o-e)*(o-e)/e; })); const df=(M.length-1)*(M[0].length-1), p=1-PD.cCdf(c,df); return {rows:[['χ²',c],['p',p],['df',df]],p:p,plot:contPlot(x=>PD.cPdf(x,df),0,Math.max(df+5*Math.sqrt(2*df),c*1.2),[[c,Infinity]]),h1:'hai biến không độc lập'}; });
tt('anova','ANOVA một yếu tố (mỗi dòng một nhóm)',[F_('grp','Các nhóm số liệu','7 8 6 9 7\n6 5 7 6 5\n8 9 9 7 8','mat')],v=>{ const G=String(v.grp).trim().split(/\n+/).map(l=>listOf(l)).filter(g=>g.length); if(G.length<2||G.some(g=>g.length<2)) return 'Cần ít nhất 2 nhóm, mỗi nhóm ít nhất 2 số liệu.'; const all=[].concat.apply([],G), N=all.length, m=all.reduce((a,b)=>a+b,0)/N, k=G.length; let ssb=0, ssw=0; G.forEach(g=>{ const mg=g.reduce((a,b)=>a+b,0)/g.length; ssb+=g.length*(mg-m)*(mg-m); g.forEach(x=>{ ssw+=(x-mg)*(x-mg); }); }); const a=k-1, b=N-k, F=(ssb/a)/(ssw/b), p=1-PD.fCdf(F,a,b);
  return {rows:[['F',F],['p',p],['df giữa các nhóm',a],['SS giữa các nhóm',ssb],['MS giữa các nhóm',ssb/a],['df trong nhóm',b],['SS trong nhóm',ssw],['MS trong nhóm',ssw/b]],p:p,plot:contPlot(x=>PD.fPdf(x,a,b),0,Math.max(5,F*1.3),[[F,Infinity]]),h1:'trung bình các nhóm không bằng nhau'}; });
tt('anova2','ANOVA hai yếu tố (mỗi dòng một mức A, các ô ngăn bằng |)',[F_('grp','Bảng số liệu: dòng = mức của yếu tố A, ô = mức của yếu tố B, trong ô là các lần lặp','5 6 7 | 8 9 7 | 6 5 6\n4 5 4 | 7 6 8 | 5 6 5\n6 7 8 | 9 9 10 | 7 8 6','mat')],v=>{
  const R=String(v.grp).trim().split(/\n+/).map(l=>l.split('|').map(c=>listOf(c))).filter(r=>r.length&&r.some(c=>c.length));
  const a=R.length, b=R[0]?R[0].length:0, n=b?R[0][0].length:0;
  if(a<2||b<2) return 'Cần ít nhất 2 mức cho mỗi yếu tố (2 dòng, mỗi dòng 2 ô ngăn bằng |).';
  if(R.some(r=>r.length!==b)) return 'Mọi dòng phải có cùng số ô (cùng số mức của yếu tố B).';
  if(!(n>=1)||R.some(r=>r.some(c=>c.length!==n))) return 'Mọi ô phải có cùng số lần lặp (thiết kế cân bằng).';
  const mean=xs=>xs.reduce((p,q)=>p+q,0)/xs.length, all=[].concat.apply([],R.map(r=>[].concat.apply([],r))), m=mean(all);
  const mi=R.map(r=>mean([].concat.apply([],r))), mj=R[0].map((_,j)=>mean([].concat.apply([],R.map(r=>r[j])))), mij=R.map(r=>r.map(mean));
  let ssa=0, ssb=0, ssab=0, sse=0; mi.forEach(x=>{ ssa+=b*n*(x-m)*(x-m); }); mj.forEach(x=>{ ssb+=a*n*(x-m)*(x-m); });
  R.forEach((r,i)=>r.forEach((c,j)=>{ const d=mij[i][j]-mi[i]-mj[j]+m; ssab+=n*d*d; c.forEach(x=>{ sse+=(x-mij[i][j])*(x-mij[i][j]); }); }));
  const dfa=a-1, dfb=b-1, dfab=(a-1)*(b-1), inter=n>1, dfe=inter?a*b*(n-1):dfab, msE=(inter?sse:ssab)/dfe;
  if(!(msE>0)) return 'Phương sai sai số bằng 0, không kiểm định được.';
  const Fa=ssa/dfa/msE, Fb=ssb/dfb/msE, pa=1-PD.fCdf(Fa,dfa,dfe), pb=1-PD.fCdf(Fb,dfb,dfe), rows=[['F (yếu tố A)',Fa],['p (yếu tố A)',pa],['F (yếu tố B)',Fb],['p (yếu tố B)',pb]];
  let pab=NaN; if(inter){ const Fab=ssab/dfab/msE; pab=1-PD.fCdf(Fab,dfab,dfe); rows.push(['F (tương tác A × B)',Fab],['p (tương tác A × B)',pab]); }
  rows.push(['df A',dfa],['SS A',ssa],['df B',dfb],['SS B',ssb]); if(inter) rows.push(['df A × B',dfab],['SS A × B',ssab]); rows.push(['df sai số',dfe],['SS sai số',inter?sse:ssab],['MS sai số',msE]);
  const ok=x=>x<0.05?'có ảnh hưởng':'chưa thấy ảnh hưởng', ps=x=>x<1e-4?'p < 0,0001':'p = '+fmt(x,4);
  return {rows:rows,note:'Mức ý nghĩa α = 0,05: yếu tố A '+ok(pa)+' ('+ps(pa)+'); yếu tố B '+ok(pb)+' ('+ps(pb)+')'+(inter?'; tương tác A × B '+ok(pab)+' ('+ps(pab)+').':'. Mỗi ô chỉ một số liệu nên không kiểm định được tương tác.'),
    plot:contPlot(x=>PD.fPdf(x,dfa,dfe),0,Math.max(5,Fa*1.3),[[Fa,Infinity]]),h1:'có yếu tố (A, B hoặc tương tác) làm trung bình thay đổi'}; });
// khoảng tin cậy
const cc=(id,name,fields,run)=>CI.push({id:id,name:name,fields:fields,run:run});
const Fcl=F_('cl','Độ tin cậy C (ví dụ 0,95)','0.95');
const ciOut=(est,me,crit,extra,plot)=>({rows:[['Cận dưới',est-me],['Cận trên',est+me],['Ước lượng điểm',est],['Sai số (nửa độ dài khoảng)',me],['Giá trị tới hạn',crit]].concat(extra||[]),ci:[est-me,est+me],plot:plot});
const ciZplot=(cl,z)=>contPlot(x=>PD.nPdf(x,0,1),-4.2,4.2,[[-z,z]]);
cc('z1','Z một mẫu (biết σ)',[Fcl,F_('sig','σ (tổng thể)','3'),F_('m','Trung bình mẫu x̄','24.5'),F_('n','Cỡ mẫu n','48')],v=>{ const z=zCrit(v.cl); return ciOut(v.m,z*v.sig/Math.sqrt(v.n),z,null,ciZplot(v.cl,z)); });
cc('z2','Z hai mẫu (biết σ₁, σ₂)',[Fcl,F_('s1','σ₁','2'),F_('s2','σ₂','2.5'),F_('m1','x̄₁','10.2'),F_('n1','n₁','40'),F_('m2','x̄₂','9.4'),F_('n2','n₂','45')],v=>{ const z=zCrit(v.cl); return ciOut(v.m1-v.m2,z*Math.sqrt(v.s1*v.s1/v.n1+v.s2*v.s2/v.n2),z,null,ciZplot(v.cl,z)); });
cc('p1','Z tỉ lệ một mẫu',[Fcl,F_('x','Số lần “thành công” x','58'),F_('n','Cỡ mẫu n','100')],v=>{ const z=zCrit(v.cl), p=v.x/v.n; return ciOut(p,z*Math.sqrt(p*(1-p)/v.n),z,null,ciZplot(v.cl,z)); });
cc('p2','Z tỉ lệ hai mẫu',[Fcl,F_('x1','x₁','45'),F_('n1','n₁','100'),F_('x2','x₂','30'),F_('n2','n₂','90')],v=>{ const z=zCrit(v.cl), a=v.x1/v.n1, b=v.x2/v.n2; return ciOut(a-b,z*Math.sqrt(a*(1-a)/v.n1+b*(1-b)/v.n2),z,null,ciZplot(v.cl,z)); });
cc('t1','t một mẫu (chưa biết σ)',[Fcl,F_('m','Trung bình mẫu x̄','7.4'),F_('s','Độ lệch chuẩn mẫu sₓ','1.2'),F_('n','Cỡ mẫu n','30')],v=>{ const df=v.n-1, t=tCrit(v.cl,df); return ciOut(v.m,t*v.s/Math.sqrt(v.n),t,[['df',df]],contPlot(x=>PD.tPdf(x,df),-4.5,4.5,[[-t,t]])); });
cc('t2','t hai mẫu',[Fcl,Fpool,F_('m1','x̄₁','7.4'),F_('s1','s₁','1.2'),F_('n1','n₁','30'),F_('m2','x̄₂','6.8'),F_('s2','s₂','1.5'),F_('n2','n₂','32')],v=>{ const q=t2(v), t=tCrit(v.cl,q.df); return ciOut(v.m1-v.m2,t*q.se,t,[['df',q.df]],contPlot(x=>PD.tPdf(x,q.df),-4.5,4.5,[[-t,t]])); });

function stPlot(svgSel,pl,mark){
  const svg=$(svgSel); if(!pl){ svg.innerHTML=''; return; }
  if(pl.pdf){ const N=240, xs=Array.from({length:N+1},(_,i)=>pl.x0+(pl.x1-pl.x0)*i/N), ys=xs.map(x=>{ const y=pl.pdf(x); return isFinite(y)?y:NaN; }), ym=Math.max.apply(null,ys.filter(isFinite))||1;
    const F=chartFrame({W:640,H:380,x0:pl.x0,x1:pl.x1,y0:0,y1:ym*1.12,yAxisLeft:true}); let h=F.h;
    (pl.shade||[]).forEach(s=>{ const a=Math.max(pl.x0,s[0]), b=Math.min(pl.x1,s[1]); if(!(b>a)) return; let d='M'+cf1(F.X(a))+' '+cf1(F.Y(0)); for(let i=0;i<=120;i++){ const x=a+(b-a)*i/120, y=pl.pdf(x); d+=' L'+cf1(F.X(x))+' '+cf1(F.Y(isFinite(y)?Math.min(y,ym*1.12):0)); } d+=' L'+cf1(F.X(b))+' '+cf1(F.Y(0))+' Z'; h+='<path d="'+d+'" fill="'+CCOL[0]+'" fill-opacity=".3"/>'; });
    let d=''; xs.forEach((x,i)=>{ if(isFinite(ys[i])) d+=(d?' L':'M')+cf1(F.X(x))+' '+cf1(F.Y(Math.min(ys[i],ym*1.12))); }); h+='<path d="'+d+'" fill="none" stroke="'+CCOL[0]+'" stroke-width="2"/>';
    if(mark!=null&&isFinite(mark)) h+=cLine(F.X(mark),F.Y(0),F.X(mark),F.Y(pl.pdf(mark)||0),'',' stroke="'+CCOL[1]+'" stroke-width="2" stroke-dasharray="4 3"');
    svg.innerHTML=h; return; }
  const ks=[]; for(let k=pl.k0;k<=pl.k1;k++) ks.push(k); const ps=ks.map(k=>pl.pmf(k)), pm=Math.max.apply(null,ps)||1;
  const F=chartFrame({W:640,H:380,x0:pl.k0-0.6,x1:pl.k1+0.6,y0:0,y1:pm*1.12,yAxisLeft:true,xt:ks.length<=30?ks.map(k=>[k,String(k)]):null}); let h=F.h; const bw=Math.max(1,(F.X(1)-F.X(0))*0.7);
  ks.forEach((k,i)=>{ const y=F.Y(ps[i]); h+='<rect x="'+cf1(F.X(k)-bw/2)+'" y="'+cf1(y)+'" width="'+cf1(bw)+'" height="'+cf1(F.Y(0)-y)+'" fill="'+(pl.inS(k)?CCOL[1]:CCOL[0])+'" fill-opacity="'+(pl.inS(k)?'.9':'.45')+'"/>'; });
  svg.innerHTML=h;
}
/* kiểm tra tham số của kiểm định, khoảng tin cậy trước khi tính (Phân phối đã tự kiểm tra) */
function stCheck(D,v){ const int=x=>x===Math.floor(x), has=k=>D.fields.some(f=>f.k===k), tk=/^(t1|t2|f2)$/.test(D.id);
  if(has('cl')){ if(v.cl>=50&&v.cl<100) v.cl/=100; if(!(v.cl>0&&v.cl<1)) return 'Độ tin cậy phải nằm giữa 0 và 1, ví dụ 0,95 (hoặc nhập 95 cho 95 %).'; }
  for(const k of ['n','n1','n2']) if(has(k)){ if(!(v[k]>=1&&int(v[k]))) return 'Cỡ mẫu phải là số nguyên dương.'; if(tk&&v[k]<2) return 'Cỡ mẫu phải từ 2 trở lên thì mới có phương sai mẫu.'; }
  for(const k of ['sig','s','s1','s2']) if(has(k)&&!(v[k]>0)) return 'Độ lệch chuẩn phải là số dương.';
  if(has('p0')&&!(v.p0>0&&v.p0<1)) return 'Tỉ lệ p₀ phải nằm giữa 0 và 1.';
  for(const [x,n] of [['x','n'],['x1','n1'],['x2','n2']]) if(has(x)&&!(v[x]>=0&&v[x]<=v[n]&&int(v[x]))) return 'Số lần “thành công” phải là số nguyên từ 0 đến cỡ mẫu.';
  for(const f of D.fields) if(f.t==='list'||f.t==='mat'){ const b=badToks(String(v[f.k]).replace(/\|/g,' ')); if(b.length) return badMsg(b); if((D.id==='gof'||D.id==='chi')&&toks(v[f.k]).some(t=>numS(t)<0)) return 'Tần số không được âm.'; }
  return ''; }
const stNum=(l,x)=>/^p( |$)/.test(l)&&x>=0&&x<1e-6?' &lt; <b>0,000001</b>':' = <b>'+(x===Infinity?'+∞':x===-Infinity?'−∞':fmt(+x.toPrecision(12),l==='df'&&x%1?3:6))+'</b>';
function stForm(box,defs,svgSel,kind){
  const B=$(box); B.innerHTML='<select class="stsel" aria-label="Chọn loại">'+defs.map(d=>'<option value="'+d.id+'">'+esc(d.name)+'</option>').join('')+'</select><div class="group stf"></div><div class="row stbtn"><button class="btn primary" data-go>Tính</button></div><div class="res sto"></div><span class="err ste" hidden></span>';
  const sel=B.querySelector('.stsel'), fb=B.querySelector('.stf'), ob=B.querySelector('.sto'), eb=B.querySelector('.ste'), bb=B.querySelector('.stbtn');
  const vals={};
  function fields(){ const D=defs.find(d=>d.id===sel.value); vals[D.id]=vals[D.id]||{};
    fb.innerHTML=D.fields.map(f=>{ const v=vals[D.id][f.k]!=null?vals[D.id][f.k]:f.d, id='stf_'+kind+'_'+f.k;
      let inp; if(f.t==='cond') inp='<select id="'+id+'" data-k="'+f.k+'">'+COND.map(c=>'<option value="'+c[0]+'"'+(c[0]===v?' selected':'')+'>'+c[1]+'  ('+['hai phía','một phía, bên trái','một phía, bên phải'][COND.indexOf(c)]+')</option>').join('')+'</select>';
      else if(f.t&&f.t.startsWith('tail')) inp='<select id="'+id+'" data-k="'+f.k+'"><option value="left"'+(v==='left'?' selected':'')+'>Bên trái: P(X ≤ x) = p</option><option value="right"'+(v==='right'?' selected':'')+'>Bên phải: P(X ≥ x) = p</option>'+(f.t==='tail3'?'<option value="center"'+(v==='center'?' selected':'')+'>Ở giữa, đối xứng quanh μ</option>':'')+'</select>';
      else if(f.t==='pool') inp='<select id="'+id+'" data-k="'+f.k+'"><option value="yes"'+(v==='yes'?' selected':'')+'>Gộp (coi hai phương sai bằng nhau)</option><option value="no"'+(v==='no'?' selected':'')+'>Không gộp (Welch)</option></select>';
      else if(f.t==='list'||f.t==='mat') inp='<textarea id="'+id+'" data-k="'+f.k+'" rows="'+(f.t==='mat'?4:2)+'">'+esc(v)+'</textarea>';
      else inp='<input type="text" id="'+id+'" data-k="'+f.k+'" value="'+esc(GDM?String(v).replace('.',','):v)+'" inputmode="decimal"'+(f.t==='inf-'?' placeholder="−∞"':f.t==='inf+'?' placeholder="+∞"':'')+'>';
      return '<div class="ffield" style="grid-template-columns:minmax(0,1fr) minmax(0,'+(f.t==='list'||f.t==='mat'||f.t==='cond'||f.t==='pool'||(f.t&&f.t.startsWith('tail'))?'260px':'150px')+')"><label for="'+id+'">'+esc(f.l)+'</label>'+inp+'</div>'; }).join('');
    const hasData=D.fields.some(f=>f.k==='n')&&D.fields.some(f=>f.k==='m')&&(kind==='test'||kind==='ci');
    bb.innerHTML='<button class="btn primary" data-go>Tính</button>'+(hasData?'<button class="btn" data-fill title="Điền n, x̄, sₓ từ mẫu số liệu một biến">Lấy n, x̄, sₓ từ số liệu một biến</button>':''); wait('Nhập đủ tham số rồi bấm Tính.'); }
  function wait(msg,st){ eb.hidden=true; ob.dataset.st=st||'init'; ob.innerHTML='<span class="hint">'+msg+'</span>'; stPlot(svgSel,null); }
  function go(){ const D=defs.find(d=>d.id===sel.value), v={}; let bad=null;
    D.fields.forEach(f=>{ const el=fb.querySelector('[data-k="'+f.k+'"]'), raw=el?el.value:f.d; vals[D.id][f.k]=raw;
      if(f.t==='cond'||f.t==='pool'||f.t==='list'||f.t==='mat'||(f.t&&f.t.startsWith('tail'))) v[f.k]=raw; else { const x=/^inf/.test(f.t||'')&&!String(raw).trim()?(f.t==='inf-'?-Infinity:Infinity):val(String(raw).replace(/−/g,'-').replace(/(\d),(\d)/g,'$1.$2')); if(!isFinite(x)&&!/^inf/.test(f.t||'')&&f.t!=='opt'||x!==x&&/^inf/.test(f.t||'')) bad=f.l; v[f.k]=x; } });
    eb.hidden=true; ob.innerHTML='';
    if(bad){ eb.textContent='Chưa nhập đúng: '+bad+'.'; eb.hidden=false; stPlot(svgSel,null); return; }
    let r; try{ r=(kind!=='dist'&&stCheck(D,v))||D.run(v); }catch(e){ r='Không tính được với các số đã nhập.'; }
    if(typeof r==='string'){ eb.textContent=r; eb.hidden=false; stPlot(svgSel,null); return; }
    let h=r.rows.map(q=>'<span>'+esc(q[0])+(typeof q[1]==='number'?stNum(q[0],q[1]):' = <b>'+esc(q[1])+'</b>')+'</span>').join('');
    if(r.h1) h='<span class="hint">Giả thuyết đối H₁: '+esc(r.h1)+'</span>'+h;
    if(r.note) h+='<span>'+esc(r.note)+'</span>';
    if(r.p!=null&&isFinite(r.p)) h+='<span>'+(r.p<0.05?'Với mức ý nghĩa α = 0,05: <b>bác bỏ H₀</b> (p &lt; 0,05).':'Với mức ý nghĩa α = 0,05: <b>chưa đủ cơ sở bác bỏ H₀</b> (p ≥ 0,05).')+'</span>';
    if(r.ci) h+='<span>Khoảng tin cậy: <b>('+fmt(r.ci[0],5)+' ; '+fmt(r.ci[1],5)+')</b></span>';
    ob.innerHTML=h; ob.dataset.st='done'; stPlot(svgSel,r.plot,r.mark); }
  sel.addEventListener('change',fields);
  const stale=()=>{ if(ob.dataset.st==='done'||!eb.hidden) wait('Tham số đã thay đổi, bấm Tính để tính lại.','stale'); };
  fb.addEventListener('input',stale); fb.addEventListener('change',stale);
  fb.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target.tagName==='INPUT'){ e.preventDefault(); go(); } });
  bb.addEventListener('click',e=>{ if(e.target.closest('[data-go]')) go(); if(e.target.closest('[data-fill]')){ const xs=data1(); if(xs.length<2){ eb.textContent='Phần Một biến chưa có đủ số liệu.'; eb.hidden=false; return; } const o=oneVar(xs); [['n',o.n],['m',o.mean],['s',o.ssd]].forEach(q=>{ const el=fb.querySelector('[data-k="'+q[0]+'"]'); if(el) el.value=GDM?vn(+q[1].toPrecision(8)):String(+q[1].toPrecision(8)); }); wait('Đã điền n, x̄, sₓ từ số liệu một biến. Bấm Tính để tính.'); } });
  fields();
}
function stShow(v){ $$('#stTabs [data-sv]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.sv===v))); $$('#pane-stat .stv').forEach(s=>{ s.hidden=s.dataset.v!==v; }); }
$('#st1').addEventListener('input',stat1); $('#st2').addEventListener('input',stat2); $('#prX').addEventListener('input',predict);
['#st1Chart','#st1Rel','#st1Outl'].forEach(s=>$(s).addEventListener('change',stat1));
['#st1HS','#st1HW'].forEach(s=>$(s).addEventListener('change',stat1));
$('#st1Chart').addEventListener('change',()=>{ if($('#st1Chart').value==='hist'){ $('#st1HS').value=''; $('#st1HW').value=''; stat1(); } });
$$('[data-m1]').forEach(b=>b.addEventListener('click',()=>setMode1(b.dataset.m1)));
$$('[data-m2]').forEach(b=>b.addEventListener('click',()=>setMode2(b.dataset.m2)));
$('#st1Add').addEventListener('click',()=>{ rows1.push(['','1']); $('#st1Tbl')._draw(); });
$('#st2Add').addEventListener('click',()=>{ rows2.push(['','']); $('#st2Tbl')._draw(); });
$('#st2Reg').addEventListener('change',e=>{ const k=e.target.dataset.rg; if(!k) return; if(e.target.checked) regSel.add(k); else regSel.delete(k); stat2(); });
$('#stTabs').addEventListener('click',e=>{ const b=e.target.closest('[data-sv]'); if(b) stShow(b.dataset.sv); });
INIT.stat=function(){ regBoxes(); setMode1('table'); setMode2('table'); stForm('#stdForm',DIST,'#stdSvg','dist'); stForm('#sttForm',TEST,'#sttSvg','test'); stForm('#stcForm',CI,'#stcSvg','ci'); };
/* ----- nhận số liệu từ Giả lập máy tính (BITEX EduHub, lệnh {toanpad:'stat'}): kind 'one' (x, tần số) hoặc 'two' (x, y, tần số) và dạng hồi quy ----- */
/* dòng ghi nguồn số liệu ở đầu cột nhập: lúc mới mở là “Số liệu ví dụ…”, nhận số liệu thì ghi nơi gửi (lưu cùng thẻ, 16_luu.js) */
let stSrc={one:'',two:''}; const ST_EG={one:(document.getElementById('st1Src')||{}).textContent,two:(document.getElementById('st2Src')||{}).textContent};
function stSource(k,src){ const e=document.getElementById(k==='two'?'st2Src':'st1Src'); if(!e) return; stSrc[k]=src; e.textContent=src?'Số liệu nhận từ '+src+'.':ST_EG[k]; }
function statImport(d){ stSource(d.kind==='two'?'two':'one',String(d.src||'phân hệ khác của trang').slice(0,60));
  const rep=r=>{ const k=Math.round(+r[2]); return isFinite(k)?Math.max(0,Math.min(5000,k)):1; };
  const rows=(d.rows||[]).filter(r=>r&&isFinite(r[0])&&r[0]!==null&&(d.kind!=='two'||(isFinite(r[1])&&r[1]!==null)));
  /* nhãn hai cột (Mô phỏng, Thí nghiệm ảo gửi {lab:{x,y}}): dòng chú thích trên bảng hai biến; nhập số liệu mới không có nhãn thì bỏ dòng cũ */
  if(d.kind==='two'){ let lb=document.getElementById('st2Lab'); const box=document.getElementById('st2Box');
    if(d.lab&&(d.lab.x||d.lab.y)&&box){ if(!lb){ lb=document.createElement('p'); lb.id='st2Lab'; lb.className='hint st-lab'; box.parentNode.insertBefore(lb,box); } lb.textContent='x: '+String(d.lab.x||'x')+' · y: '+String(d.lab.y||'y'); }
    else if(lb) lb.remove(); }
  if(d.kind==='two'){ const L=[]; rows.forEach(r=>{ for(let j=0;j<rep(r);j++) L.push(vn(r[0])+'; '+vn(r[1])); });
    $('#st2').value=L.join('\n'); mode2='list'; setMode2('table');
    if(d.reg&&REGS.some(R=>R[0]===d.reg)){ regSel=new Set([d.reg]); regBoxes(); stat2(); }
    stShow('two'); }
  else { const xs=[]; rows.forEach(r=>{ for(let j=0;j<rep(r);j++) xs.push(r[0]); });
    $('#st1').value=xs.map(vn).join(' '); mode1='list'; setMode1('table'); stShow('one'); } }
