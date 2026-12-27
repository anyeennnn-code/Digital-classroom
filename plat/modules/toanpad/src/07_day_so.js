/* ----- biểu đồ SVG dùng chung (Dãy số, Thống kê, Tài chính): khung, lưới, trục, số trên trục, nhãn ----- */
const CCOL=['#1A63D6','#D2492F','#14946A','#7448CC','#BF7608','#0B879B','#B8336F','#56667D'];
const cf1=v=>(+v).toFixed(1);
function cNice(lo,hi,n){ if(!(hi>lo)){ const c=isFinite(lo)?lo:0; lo=c-1; hi=c+1; } const raw=(hi-lo)/Math.max(1,n), p=Math.pow(10,Math.floor(Math.log10(raw))), st=[1,2,2.5,5,10].map(m=>m*p).find(x=>x>=raw*0.999)||raw; const t=[]; for(let k=Math.ceil(lo/st-1e-9);k*st<=hi+st*1e-9&&t.length<60;k++) t.push(+(k*st).toPrecision(12)); return {st:st,t:t}; }
function cNum(v){ const a=Math.abs(v); return a!==0&&(a>=1e7||a<1e-4)?v.toExponential(2).replace('.',',').replace('-','−'):fmt(v,4); }
const cLine=(x1,y1,x2,y2,c,ex)=>'<line class="'+c+'" x1="'+cf1(x1)+'" y1="'+cf1(y1)+'" x2="'+cf1(x2)+'" y2="'+cf1(y2)+'"'+(ex||'')+'/>';
const cText=(x,y,s,c,anchor,ex)=>'<text'+(c?' class="'+c+'"':'')+' x="'+cf1(x)+'" y="'+cf1(y)+'" text-anchor="'+(anchor||'middle')+'"'+(ex||'')+'>'+esc(s)+'</text>';
function chartFrame(o){
  const W=o.W||640, H=o.H||400, L=o.L!=null?o.L:58, R=o.R!=null?o.R:18, T=o.T!=null?o.T:(o.title?36:16), B=o.B!=null?o.B:(o.xlab&&o.labs!==false?52:34);
  const x0=o.x0, x1=o.x1, y0=o.y0, y1=o.y1, X=v=>L+(v-x0)/(x1-x0)*(W-L-R), Y=v=>H-B-(v-y0)/(y1-y0)*(H-T-B);
  let h='<rect class="cbg" x="0" y="0" width="'+W+'" height="'+H+'"/>';
  if(o.title) h+=cText(W/2,22,o.title,'ct');
  const xt=o.xt||cNice(x0,x1,Math.max(3,Math.round((W-L-R)/80))).t.map(v=>[v,cNum(v)]), yt=o.yt||cNice(y0,y1,Math.max(3,Math.round((H-T-B)/55))).t.map(v=>[v,cNum(v)]);
  const inX=v=>v>=x0-1e-9&&v<=x1+1e-9, inY=v=>v>=y0-1e-9&&v<=y1+1e-9;
  if(o.grid!==false){ xt.forEach(t=>{ if(inX(t[0])) h+=cLine(X(t[0]),T,X(t[0]),H-B,'cg'); }); yt.forEach(t=>{ if(inY(t[0])) h+=cLine(L,Y(t[0]),W-R,Y(t[0]),'cg'); }); }
  if(o.axes!==false){ const ay=o.yAxisLeft||!(x0<=0&&x1>=0)?L:X(0), ax=y0<=0&&y1>=0?Y(0):H-B; h+=cLine(L,ax,W-R,ax,'ca')+cLine(ay,T,ay,H-B,'ca'); }
  if(o.nums!==false){ xt.forEach(t=>{ if(inX(t[0])) h+=cText(X(t[0]),H-B+16,t[1]); }); yt.forEach(t=>{ if(inY(t[0])) h+=cText(L-6,Y(t[0])+4,t[1],'','end'); }); }
  if(o.labs!==false){ if(o.xlab) h+=cText(L+(W-L-R)/2,H-10,o.xlab,'cl'); if(o.ylab) h+='<text class="cl" x="14" y="'+cf1(T+(H-T-B)/2)+'" text-anchor="middle" transform="rotate(-90 14 '+cf1(T+(H-T-B)/2)+')">'+esc(o.ylab)+'</text>'; }
  return {X:X,Y:Y,h:h,L:L,R:R,T:T,B:B,W:W,H:H};
}
function cRange(vals,pad0){ const f=vals.filter(isFinite); if(!f.length) return [0,1]; let lo=Math.min.apply(null,f), hi=Math.max.apply(null,f); if(pad0){ lo=Math.min(lo,0); hi=Math.max(hi,0); } const p=(hi-lo)*0.08||Math.max(1,Math.abs(hi)*0.1); return [lo-(lo===0&&pad0?0:p),hi+p]; }

/* ================= DÃY SỐ =================
   Tối đa ba dãy a, b, c: công thức tường minh, truy hồi cấp một (aₙ₊₁ theo aₙ, n; cho a₀ hoặc a₁), cấp hai (aₙ₊₂ theo aₙ₊₁, aₙ, n);
   bảng n từ … đến … với cột tổng, hiệu, thương; đồ thị nối điểm hoặc chấm điểm, vẽ số hạng hoặc tổng. */
const SQT=[['exp','Tường minh: aₙ theo n'],['r1a0','Truy hồi aₙ₊₁ theo aₙ, cho a₀'],['r1a1','Truy hồi aₙ₊₁ theo aₙ, cho a₁'],['r2a0','Truy hồi aₙ₊₂ theo aₙ₊₁, aₙ, cho a₀, a₁'],['r2a1','Truy hồi aₙ₊₂ theo aₙ₊₁, aₙ, cho a₁, a₂']];
const sqSub=s=>String(s).replace(/[₀-₉ₙ₊]/g,c=>'<sub>'+({'ₙ':'n','₊':'+'}[c]||String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)))+'</sub>').replace(/<\/sub><sub>/g,'');
let sq={list:[{nm:'a',t:'r1a0',e:'0.5an+1',i:['1','1'],on:true,st:'connect'}]};
const sqLhs=q=>'<i>'+q.nm+'</i>('+(q.t==='exp'?'<i>n</i>':q.t[1]==='1'?'<i>n</i> + 1':'<i>n</i> + 2')+') =';
const sqInits=q=>q.t==='exp'?[]:q.t==='r1a0'?['0']:q.t==='r1a1'?['1']:q.t==='r2a0'?['0','1']:['1','2'];
function sqCards(){
  const box=$('#sqList'); box.innerHTML='';
  sq.list.forEach((q,k)=>{
    const c=document.createElement('div'); c.className='sqcard';
    c.innerHTML='<div class="hd"><input type="checkbox" data-f="on" aria-label="Hiện dãy '+q.nm+'"'+(q.on?' checked':'')+'><span class="dot" style="background:'+CCOL[SQN.indexOf(q.nm)]+'"></span><b>'+q.nm+'<sub>n</sub></b>'
      +'<select data-f="t" aria-label="Kiểu dãy '+q.nm+'">'+SQT.map(t=>'<option value="'+t[0]+'"'+(t[0]===q.t?' selected':'')+'>'+esc(t[1].replace(/a(?=[ₙ₀₁₂])/g,q.nm))+'</option>').join('')+'</select>'
      +'<select data-f="st" aria-label="Kiểu vẽ dãy '+q.nm+'"><option value="connect"'+(q.st==='connect'?' selected':'')+'>Nối điểm</option><option value="plot"'+(q.st==='plot'?' selected':'')+'>Chấm điểm</option></select>'
      +(k?'<button class="x" data-f="up" aria-label="Đưa lên trên" title="Đưa lên trên">▲</button>':'')+(sq.list.length>1?'<button class="x" data-f="del" aria-label="Xóa dãy '+q.nm+'" title="Xóa dãy">×</button>':'')+'</div>'
      +'<div class="frow"><span class="nm">'+sqLhs(q)+'</span><input type="text" data-f="e" class="grow" value="'+esc(q.e)+'" autocomplete="off" spellcheck="false" aria-label="Công thức dãy '+q.nm+'"></div>'
      +(sqInits(q).length?'<div class="row">'+sqInits(q).map((s,j)=>'<label class="lab"><i>'+q.nm+'</i><sub>'+s+'</sub> =</label><input type="text" data-f="i'+j+'" class="num" value="'+esc(q.i[j]||'1')+'" inputmode="decimal" aria-label="'+q.nm+s+'">').join('')+'</div>':'');
    c.addEventListener('change',e=>{ const f=e.target.dataset.f; if(!f) return; if(f==='on') q.on=e.target.checked; else if(f==='t'){ q.t=e.target.value; sqCards(); } else if(f==='st') q.st=e.target.value; else if(f==='e') q.e=e.target.value; else if(f[0]==='i') q.i[+f[1]]=e.target.value; seqCalc(); });
    c.addEventListener('input',e=>{ const f=e.target.dataset.f; if(f==='e'){ q.e=e.target.value; clearTimeout(sq.t); sq.t=setTimeout(seqCalc,350); } else if(f&&f[0]==='i'){ q.i[+f[1]]=e.target.value; clearTimeout(sq.t); sq.t=setTimeout(seqCalc,350); } });
    c.addEventListener('click',e=>{ const f=e.target.dataset.f; if(f==='del'){ sq.list.splice(k,1); sqCards(); seqCalc(); } else if(f==='up'){ const t=sq.list[k-1]; sq.list[k-1]=q; sq.list[k]=t; sqCards(); seqCalc(); } });
    c.querySelector('[data-f=e]').addEventListener('keydown',e=>{ if(e.key==='Enter') seqCalc(); });
    box.appendChild(c);
  });
  $('#sqAdd').disabled=sq.list.length>=3;
}
const SQN=['a','b','c'];
function sqTerms(q,N){
  const nm=q.nm, an=nm+'n', an1=nm+'n1', e=String(q.e).trim(); if(!e) throw new Error('Dãy '+nm+': chưa nhập công thức.');
  const ast=parse(e,{keep:[an,an1,'n','u']}), fv=Array.from(freeVars(ast));
  const ok=q.t==='exp'?['n']:q.t[1]==='1'?['n',an,'u']:['n',an,an1];
  const bad=fv.filter(v=>ok.indexOf(v)<0); if(bad.length) throw new Error('Dãy '+nm+': không dùng được “'+bad[0]+'”. '+(q.t==='exp'?'Công thức tường minh chỉ dùng n.':q.t[1]==='1'?'Dùng n và '+an+'.':'Dùng n, '+an+' và '+an1+'.'));
  const f0=compileF(ast,['n',an,an1,'u']), f=(n,x,y)=>{ const v=Number(f0([n,x,y,x])); return isFinite(v)?v:NaN; }, out={};
  if(q.t==='exp'){ for(let n=0;n<=N;n++) out[n]=f(n,0,0); return {out:out,s0:0}; }
  const s0=q.t.slice(-1)==='0'?0:1, v=[val(q.i[0]),val(q.i[1])];
  if(!isFinite(v[0])||(q.t[1]==='2'&&!isFinite(v[1]))) throw new Error('Dãy '+nm+': chưa nhập số hạng đầu.');
  out[s0]=v[0];
  if(q.t[1]==='1') for(let n=s0;n<N;n++) out[n+1]=f(n,out[n],0);
  else { out[s0+1]=v[1]; for(let n=s0;n+2<=N;n++) out[n+2]=f(n,out[n],out[n+1]); }
  return {out:out,s0:s0};
}
/* giới hạn của dãy khi n → +∞, chỉ kết luận khi có căn cứ: aₙ₊₁ = a·aₙ + b với |a| < 1 thì b/(1 − a); dãy tường minh so hai dãy con chẵn, lẻ */
function sqLimit(q,s0,v0){ const an=q.nm+'n'; try{ const ast=parse(String(q.e),{keep:[an,q.nm+'n1','n','u']});
    if(q.t==='exp'){ const f0=compileF(ast,['n']), f=n=>{ const y=Number(f0([n])); return y===y?y:NaN; }, T=[10,20,40,80,160,320,640,1280], A=limSeq(T.map(f)), B=limSeq(T.map(t=>f(t+1)));
      if(A.inf&&B.inf===A.inf) return {inf:A.inf}; if(A.v!==undefined&&B.v!==undefined&&Math.abs(A.v-B.v)<1e-6*Math.max(1,Math.abs(A.v))) return {v:A.v}; return null; }
    if(q.t[1]==='1'&&!hasVar(ast,'n')){ const l=linOf(substAST(ast,{u:Nv(an)}),an), a=l?numOf(l.a):NaN, b=l?numOf(l.b):NaN; if(!isFinite(a)||!isFinite(b)) return null;
      if(Math.abs(a)<1) return {v:b/(1-a)}; const c=a===1?NaN:b/(1-a); if(a===1) return b===0?{v:v0}:{inf:b>0?1:-1}; if(Math.abs(v0-c)<1e-12*Math.max(1,Math.abs(c))) return {v:v0}; return a>1?{inf:v0>c?1:-1}:{none:true}; }
  }catch(e){} return null; }
const sqLimT=v=>{ const w=Math.abs(v)<1e-9?0:v, k=qfromFloat(w,1000); return k&&Math.abs(qnum(k)-w)<1e-9*Math.max(1,Math.abs(w))?(k.d===1n||k.d===2n||k.d===4n||k.d===5n||k.d===10n?fmt(w,4):plainA(Nn(k))+' ≈ '+fmt(w,4)):'≈ '+fmt(w,4); };
function sqKindOf(q,vals,ns,sums){
  const v=vals.filter(isFinite); if(v.length<2) return '<span><b>'+q.nm+'</b>: chưa đủ số hạng để nhận dạng.</span>';
  const df=[], rt=[]; for(let i=1;i<vals.length;i++){ df.push(vals[i]-vals[i-1]); rt.push(vals[i-1]!==0?vals[i]/vals[i-1]:NaN); }
  const same=a=>a.length&&a.every(x=>isFinite(x)&&Math.abs(x-a[0])<=1e-9*Math.max(1,Math.abs(a[0])));
  const L=[], nm='<i>'+q.nm+'</i>';
  if(!vals.every(isFinite)) L.push('có số hạng không xác định');
  if(same(df)) L.push('<b>cấp số cộng</b>, công sai <i>d</i> = '+fmt(df[0],5));
  if(same(rt)) L.push('<b>cấp số nhân</b>, công bội <i>q</i> = '+fmt(rt[0],5));
  if(q.t[1]==='2'&&String(q.e).replace(/\s/g,'').match(new RegExp('^('+q.nm+'n1\\+'+q.nm+'n|'+q.nm+'n\\+'+q.nm+'n1)$'))) L.push('<b>dãy kiểu Fibonacci</b> (mỗi số hạng bằng tổng hai số hạng đứng trước)');
  const inc=df.every(d=>d>0), dec=df.every(d=>d<0); L.push(inc?'dãy tăng':dec?'dãy giảm':'dãy không đơn điệu');
  L.push('các số hạng đang xét nằm trong ['+fmt(Math.min.apply(null,v),4)+' ; '+fmt(Math.max.apply(null,v),4)+']');
  const n=vals.length, d1=Math.abs(vals[n-1]-vals[n-2]), d2=n>2?Math.abs(vals[n-2]-vals[n-3]):Infinity;
  const lm=vals.every(isFinite)?sqLimit(q,ns[0],vals[0]):null;
  if(lm&&lm.v!==undefined) L.push('khi <i>n</i> → +∞, dãy dần tới '+sqLimT(lm.v)); else if(lm&&lm.inf) L.push('khi <i>n</i> → +∞, dãy dần tới '+(lm.inf>0?'+∞, không bị chặn trên':'−∞, không bị chặn dưới')); else if(lm&&lm.none) L.push('dãy không có giới hạn');
  else if(n>=6&&isFinite(d1)&&d1<1e-3*(1+Math.abs(vals[n-1]))&&d1<=d2) L.push('có vẻ dần tới ≈ '+fmt(vals[n-1],4)+' (theo các số hạng đang xét)');
  return '<span><b>'+nm+'</b> (<i>n</i> = '+ns[0]+' … '+ns[ns.length-1]+'): '+L.join(' ; ')+' ;  tổng các số hạng = '+fmt(sums[sums.length-1],5)+'</span>';
}
function seqCalc(){
  const err=$('#sqErr'); err.hidden=true;
  const w0=String($('#sqN0').value).trim(), w1=String($('#sqN1').value).trim();
  let n0=Math.max(0,Math.min(500,parseInt($('#sqN0').value,10)||0)), n1=Math.max(0,Math.min(500,parseInt($('#sqN1').value,10)||0)); if(n1<n0){ const t=n0; n0=n1; n1=t; } if(n1-n0>300) n1=n0+300;
  { let p=$('#sqLim'); if(!p){ p=document.createElement('p'); p.id='sqLim'; p.className='hint'; p.setAttribute('role','status'); p.style.color='var(--warn)'; $('#sqN0').closest('.row').insertAdjacentElement('afterend',p); }
    const off=w0!==''&&w1!==''&&(+w0!==n0||+w1!==n1); if(off) $('#sqN0').value=n0, $('#sqN1').value=n1; { p.hidden=!off; p.textContent=off?'Bảng hiện n từ '+n0+' đến '+n1+': n là số tự nhiên từ 0 đến 500, mỗi lần hiện nhiều nhất 301 số hạng.':''; } }
  const dig=+$('#sqDig').value||4, wantS=$('#sqSum').checked, wantD=$('#sqDf').checked, wantQ=$('#sqQt').checked;
  const R=[];
  for(const q of sq.list){ try{ const r=sqTerms(q,n1), ns=[], vals=[], sums=[]; let S=0; for(let n=Math.max(n0,r.s0);n<=n1;n++){ ns.push(n); const v=r.out[n]; vals.push(v); S+=v; sums.push(S); } R.push({q:q,ns:ns,vals:vals,sums:sums,out:r.out}); }
    catch(e){ err.textContent=/Dãy/.test(e.message)?e.message:'Dãy '+q.nm+': không đọc được công thức.'; err.hidden=false; R.push({q:q,ns:[],vals:[],sums:[],out:{},bad:true}); } }
  const on=R.filter(r=>r.q.on&&!r.bad);
  // bảng
  let h='<table><thead><tr><th><i>n</i></th>';
  on.forEach(r=>{ const m=r.q.nm; h+='<th><i>'+m+'</i>(<i>n</i>)</th>'+(wantS?'<th>Σ<i>'+m+'</i></th>':'')+(wantD?'<th><i>'+m+'</i>(<i>n</i>) − <i>'+m+'</i>(<i>n</i>−1)</th>':'')+(wantQ?'<th><i>'+m+'</i>(<i>n</i>) : <i>'+m+'</i>(<i>n</i>−1)</th>':''); });
  h+='</tr></thead><tbody>';
  for(let n=n0;n<=n1;n++){ h+='<tr><td>'+n+'</td>'; on.forEach(r=>{ const i=r.ns.indexOf(n), v=i>=0?r.vals[i]:NaN, p=i>0?r.vals[i-1]:NaN;
      h+='<td>'+(i>=0?fmt(v,dig):'')+'</td>'+(wantS?'<td>'+(i>=0?fmt(r.sums[i],dig):'')+'</td>':'')+(wantD?'<td>'+(i>0?fmt(v-p,dig):'')+'</td>':'')+(wantQ?'<td>'+(i>0&&p!==0?fmt(v/p,dig):'')+'</td>':''); }); h+='</tr>'; }
  $('#sqTbl').innerHTML=on.length?h+'</tbody></table>':'<span class="hint">Chưa có dãy nào được hiện.</span>';
  $('#sqKind').innerHTML=on.map(r=>sqKindOf(r.q,r.vals,r.ns,r.sums)).join('')||'<span class="hint">Chưa có dãy nào.</span>';
  sq.R=on; sqDraw();
}
function sqNum(s){ return val(String(s).replace(/(\d),(\d)/g,'$1.$2')); }
function sqDraw(){
  const on=sq.R||[], what=$('#sqWhat').value, ys=[], xs=[];
  on.forEach(r=>{ (what==='s'?r.sums:r.vals).forEach((v,i)=>{ ys.push(v); xs.push(r.ns[i]); }); });
  let x0,x1,y0,y1;
  if($('#sqAuto').checked||!isFinite(sqNum($('#sqX0').value))){ x0=(xs.length?Math.min.apply(null,xs):0)-0.5; x1=(xs.length?Math.max.apply(null,xs):10)+0.5; const yr=cRange(ys,true); y0=yr[0]; y1=yr[1]; ['#sqX0','#sqX1','#sqY0','#sqY1'].forEach((s,i)=>{ $(s).value=+[x0,x1,y0,y1][i].toPrecision(4); }); }
  else { x0=sqNum($('#sqX0').value); x1=sqNum($('#sqX1').value); y0=sqNum($('#sqY0').value); y1=sqNum($('#sqY1').value); if(!(x1>x0)||!(y1>y0)){ x0=-0.5; x1=10.5; y0=-1; y1=10; } }
  $('#sqRange').hidden=$('#sqAuto').checked;
  const F=chartFrame({W:640,H:420,x0:x0,x1:x1,y0:y0,y1:y1,grid:$('#sqGrid').checked,axes:$('#sqAxes').checked,nums:$('#sqNums').checked,labs:$('#sqLabs').checked,xlab:'n',ylab:what==='s'?'Tổng các số hạng':'Số hạng'});
  let h=F.h; const cl=(x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1;
  on.forEach(r=>{ const c=CCOL[SQN.indexOf(r.q.nm)], V=what==='s'?r.sums:r.vals;
    if(r.q.st==='connect') for(let i=1;i<V.length;i++) if(isFinite(V[i])&&isFinite(V[i-1])&&cl(r.ns[i],V[i])&&cl(r.ns[i-1],V[i-1])) h+=cLine(F.X(r.ns[i-1]),F.Y(V[i-1]),F.X(r.ns[i]),F.Y(V[i]),'','  stroke="'+c+'" stroke-width="1.8"');
    V.forEach((v,i)=>{ if(isFinite(v)&&cl(r.ns[i],v)) h+='<circle cx="'+cf1(F.X(r.ns[i]))+'" cy="'+cf1(F.Y(v))+'" r="3.6" fill="'+c+'"/>'; }); });
  on.forEach((r,k)=>{ const c=CCOL[SQN.indexOf(r.q.nm)], x=F.W-F.R-110, y=F.T+14+k*18; h+='<circle cx="'+x+'" cy="'+(y-4)+'" r="4" fill="'+c+'"/>'+cText(x+10,y,(what==='s'?'Σ ':'')+r.q.nm+'(n)','cl','start'); });
  $('#sqSvg').innerHTML=h;
}
const SQEX=[['Truy hồi tuyến tính cấp một',[{t:'r1a0',e:'0.5an+1',i:['1']}]],['Cấp số cộng',[{t:'exp',e:'3n-1'}]],['Cấp số nhân',[{t:'r1a1',e:'2an',i:['3']}]],['Fibonacci',[{t:'r2a1',e:'an1+an',i:['1','1']}]],['aₙ = 1/n',[{t:'exp',e:'1/n'}]],['Đan dấu',[{t:'exp',e:'(-1)^n*n'}]],['So sánh hai dãy',[{t:'r1a0',e:'2an',i:['2']},{t:'r1a0',e:'n+3bn',i:['2']}]]];
SQEX.forEach(x=>{
  const b=document.createElement('button'); b.className='btn key'; b.textContent=x[0];
  b.addEventListener('click',()=>{ sq.list=x[1].map((q,k)=>({nm:SQN[k],t:q.t,e:q.e,i:(q.i||['1']).concat(['1']).slice(0,2),on:true,st:'connect'})); if(x[1].some(q=>q.t.slice(-1)==='0')&&+$('#sqN0').value>0) $('#sqN0').value=0; else if(x[1].every(q=>q.t.slice(-1)!=='0')&&+$('#sqN0').value===0) $('#sqN0').value=1; sqCards(); seqCalc(); });
  $('#sqEx').appendChild(b);
});
$('#sqAdd').addEventListener('click',()=>{ if(sq.list.length>=3) return; const nm=SQN.find(n=>!sq.list.some(q=>q.nm===n)); sq.list.push({nm:nm,t:'exp',e:'n^2',i:['1','1'],on:true,st:'connect'}); sqCards(); seqCalc(); });
['#sqN0','#sqN1','#sqDig','#sqSum','#sqDf','#sqQt'].forEach(s=>$(s).addEventListener('change',seqCalc));
['#sqWhat','#sqAxes','#sqNums','#sqGrid','#sqLabs','#sqAuto','#sqX0','#sqX1','#sqY0','#sqY1'].forEach(s=>$(s).addEventListener('change',sqDraw));
['#sqN0','#sqN1'].forEach(s=>$(s).addEventListener('input',()=>{ clearTimeout(sq.t); sq.t=setTimeout(()=>{ if(document.activeElement===$(s)&&!/^\d+$/.test($(s).value)) return; seqCalc(); },600); }));
INIT.seq=function(){ $('#sqN0').value=0; $('#sqN1').value=10; sqCards(); seqCalc(); };
