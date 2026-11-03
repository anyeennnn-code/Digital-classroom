/* ================= ĐỒ THỊ ================= */
let allReg=null;
let gB=null, funcs=[{expr:'x^3-3x+1'},{expr:'x+1'}], marks=[];
const SUBS='₁₂₃₄₅₆', MAXF=6;
const an={fi:0,tab:'pts',show:{zero:true,yint:true,ext:true,infl:false,inter:true},x0:1,yq:0,a:0,b:2,g:-1,tan:true,norm:false,asym:true,shade:true,tA:-3,tB:3,tS:1};
function board(id,bb,extra){
  return JXG.JSXGraph.initBoard(id,Object.assign({boundingbox:bb,axis:true,showCopyright:false,showNavigation:true,
    pan:{enabled:true,needShift:false,needTwoFingers:false},zoom:{wheel:true,needShift:false,pinch:true},
    defaultAxes:{x:{strokeColor:AX,ticks:{strokeColor:AX}},y:{strokeColor:AX,ticks:{strokeColor:AX}}}},extra||{}));
}
function dropCurve(f){ if(!f) return; if(gB){ [f.curve].concat(f.objs||[]).forEach(o=>{ if(o){ try{ gB.removeObject(o); }catch(e){} } }); } f.curve=null; f.objs=[]; }
const RELRE=/(<=|>=|≤|≥|<|>)/;
function parseIneq(expr){
  const t=parse(String(expr)); if(t.t!=='r'||!/^(<|>|<=|>=)$/.test(t.op)) throw new Error(t.t==='r'&&t.op==='and'?'Mỗi dòng chỉ nhập một bất phương trình':'Bất phương trình chưa đủ hai vế');
  const g=inlineDefs(Nb('-',t.l,t.r)), vars=Array.from(freeVars(g)); if(!vars.every(v=>v==='x'||v==='y')) throw new Error('Chỉ dùng biến x và y');
  const F0=compileF(g,['x','y']), F=(x,y)=>{ const v=F0([x,y]); return typeof v==='number'&&isFinite(v)?v:NaN; }, less=t.op[0]==='<', strict=t.op.length===1;
  return {F:F,less:less,strict:strict,hasY:vars.indexOf('y')>=0,test:(x,y)=>{ const v=F(x,y); return isFinite(v)&&(less?(strict?v<0:v<=0):(strict?v>0:v>=0)); }};
}
function boundaryFn(q){
  if(!q.hasY) return null;
  const ok=[-1.3,0.7,2.1].every(x=>{ const a=q.F(x,0), b=q.F(x,1), c=q.F(x,2); return isFinite(a)&&isFinite(b)&&isFinite(c)&&Math.abs(c-2*b+a)<1e-9&&Math.abs(b-a)>1e-12; });
  return ok?(x=>{ const a=q.F(x,0), B=q.F(x,1)-a; return B?-a/B:NaN; }):null;
}
function regionPath(test,bb,nx,ny){
  const x0=bb[0], y1=bb[1], x1=bb[2], y0=bb[3], X=[], Y=[], dx=(x1-x0)/nx, dy=(y1-y0)/ny;
  const edge=(xm,yt,yf)=>{ let lo=yt, hi=yf; for(let k=0;k<18;k++){ const m=(lo+hi)/2; if(test(xm,m)) lo=m; else hi=m; } return lo; };
  for(let i=0;i<nx;i++){
    const xa=x0+i*dx, xb=xa+dx, xm=xa+dx/2; let st=null, prev=false;
    for(let k=0;k<=ny;k++){
      const y=y0+k*dy, t=test(xm,y);
      if(t&&!prev) st=k?edge(xm,y,y-dy):y0;
      if((!t||k===ny)&&st!==null&&(prev||t)){ const en=t?y1:edge(xm,y-dy,y); X.push(xa,xb,xb,xa,xa,NaN); Y.push(st,st,en,en,st,NaN); st=null; }
      prev=t;
    }
  }
  return [X,Y];
}
function hatchPath(test,bb,dir,nLines,steps){
  const x0=bb[0], y1=bb[1], x1=bb[2], y0=bb[3], W=x1-x0, H=y1-y0, k=4/3, X=[], Y=[];
  const at=(c,u)=>{ const v=dir>0?c+k*u:c+k*(1-u); return [x0+u*W,y0+v*H,v]; };
  const bad=(c,u)=>{ const q=at(c,u); return q[2]>=0&&q[2]<=1&&!test(q[0],q[1]); };
  const edge=(c,ut,uf)=>{ let lo=ut, hi=uf; for(let n=0;n<16;n++){ const m=(lo+hi)/2; if(bad(c,m)) lo=m; else hi=m; } return lo; };
  for(let L=0;L<=nLines;L++){
    const c=-k+(1+k)*L/nLines; let st=null, prev=false;
    for(let n=0;n<=steps;n++){
      const u=n/steps, t=bad(c,u);
      if(t&&!prev) st=n?edge(c,u,u-1/steps):0;
      if((!t||n===steps)&&st!==null&&(prev||t)){ const en=t?1:edge(c,u-1/steps,u), a=at(c,st), b=at(c,en); X.push(a[0],b[0],NaN); Y.push(a[1],b[1],NaN); st=null; }
      prev=t;
    }
  }
  return [X,Y];
}
function addHatch(test,color,dir){
  const c=gB.create('curve',[[0],[0]],{strokeColor:color,strokeWidth:1.2,strokeOpacity:.75,fillColor:'none',highlight:false,fixed:true});
  c.updateDataArray=function(){ const r=hatchPath(test,gB.getBoundingBox(),dir,34,150); this.dataX=r[0]; this.dataY=r[1]; };
  return c;
}

function addFunc(expr){
  if(funcs.length>=MAXF) dropCurve(funcs.pop());
  funcs.push({expr:expr}); an.fi=funcs.length-1; renderF(); redraw();
}
function renderF(){
  const box=$('#flist'); box.innerHTML='';
  funcs.forEach((f,i)=>{
    const r=document.createElement('div'); r.className='group';
    r.innerHTML='<div class="frow"><span class="dot" style="background:'+COL[i%4]+'"></span><span class="nm"></span><input type="text" class="grow" id="fin'+i+'" autocomplete="off" spellcheck="false" aria-label="Hàm số '+(i+1)+'"><button class="x" aria-label="Xóa dòng '+(i+1)+'">×</button></div><span class="err" hidden></span><span class="hint" hidden></span>';
    const inp=r.querySelector('input'); inp.value=f.expr;
    inp.addEventListener('change',()=>{ f.expr=inp.value; redraw(); });
    inp.addEventListener('keydown',e=>{ if(e.key==='Enter'){ f.expr=inp.value; redraw(); } });
    r.querySelector('.x').addEventListener('click',()=>{ dropCurve(f); funcs.splice(i,1); if(an.fi>=funcs.length) an.fi=0; renderF(); redraw(); });
    f.errEl=r.querySelector('.err'); f.noteEl=r.querySelector('.hint'); f.nmEl=r.querySelector('.nm');
    box.appendChild(r);
  });
  $('#fAdd').hidden=$('#qAdd').hidden=funcs.length>=MAXF;
}
function clearMarks(){ marks.forEach(o=>{ try{ gB.removeObject(o); }catch(e){} }); marks.length=0; }
function mk(o){ marks.push(o); return o; }
function redraw(){
  if(gB) clearMarks();
  if(gB&&allReg){ try{ gB.removeObject(allReg); }catch(e){} } allReg=null;
  let qn=0;
  funcs.forEach((f,i)=>{
    dropCurve(f); f.fn=null; f.q=null; if(f.errEl) f.errEl.hidden=true; if(f.noteEl) f.noteEl.hidden=true;
    let ex=String(f.expr).trim(); const isRel=RELRE.test(ex);
    if(f.nmEl) f.nmEl.innerHTML=isRel?'<i>('+(i+1)+')</i>':'<i>f</i>'+SUBS[i]+'(<i>x</i>) =';
    try{
      if(isRel){
        const q=parseIneq(ex); f.q=q; let note='';
        if(!q.hasY){ try{ const r=solveIneq(ex), it={pts:r.pts,ivs:r.ivs}; note='Tập nghiệm: S = '+(setStr(it)||'{'+r.pts.map(z=>fmt(z.x,3)).join(' ; ')+'}')+'. Trên đồ thị, phần gạch chéo là miền không phải nghiệm.'; }catch(_){ note='Trên đồ thị, phần gạch chéo là miền không phải nghiệm.'; } }
        const bf=boundaryFn(q);
        if(q.hasY) note='Phần gạch chéo là miền không phải nghiệm; phần để trắng là miền nghiệm. '+(bf?'Đường biên '+(q.strict?'nét đứt (không lấy biên).':'nét liền (lấy cả biên).'):'');
        if(f.noteEl){ f.noteEl.textContent=note; f.noteEl.hidden=!note; }
        if(gB){ f.objs.push(addHatch(q.test,COL[i%4],(qn++%2)?-1:1)); if(bf) f.objs.push(gB.create('functiongraph',[bf],{strokeColor:COL[i%4],strokeWidth:2,dash:q.strict?2:0,highlight:false})); }
      }else{
        ex=ex.replace(/^y\s*=\s*/i,'');
        f.fn=compile(ex); if(gB) f.curve=gB.create('functiongraph',[f.fn],{strokeColor:COL[i%4],strokeWidth:2.5,highlight:false});
      }
    }catch(e){ if(f.errEl){ f.errEl.textContent=e.user||/biến x|Chưa nhập|hai vế|một bất|x và y/.test(e.message)?e.message:'Không đọc được biểu thức'; f.errEl.hidden=false; } }
  });
  const qs=funcs.filter(f=>f.q);
  $('#qNote').hidden=qs.length<2;
  if(gB){ try{ gB.update(); }catch(e){} }
  anSel(); anShell(); anRun();
}
/* ----- Giải tích số ----- */
function nd1(f,x){ const h=1e-4*Math.max(1,Math.abs(x)); return (f(x+h)-f(x-h))/(2*h); }
function nd2(f,x){ const h=1e-3*Math.max(1,Math.abs(x)); return (f(x+h)-2*f(x)+f(x-h))/(h*h); }
function uniq(arr,eps){ const o=[]; arr.slice().sort((p,q)=>p-q).forEach(v=>{ if(!o.length||Math.abs(v-o[o.length-1])>eps) o.push(v); }); return o; }
function simpson(g,a,b){ const n=2000,h=(b-a)/n; let t=g(a)+g(b); for(let i=1;i<n;i++) t+=g(a+i*h)*(i%2?4:2); return t*h/3; }
function study(f,a,b){
  const n=1200, eps=(b-a)*1e-6, xs=[], ys=[], fin=v=>typeof v==='number'&&isFinite(v);
  for(let i=0;i<=n;i++){ const x=a+(b-a)*i/n; xs.push(x); ys.push(f(x)); }
  const edge=(xf,xn)=>{ let lo=xf,hi=xn; for(let k=0;k<50;k++){ const m=(lo+hi)/2; if(fin(f(m))) lo=m; else hi=m; } return lo; };
  const dom=[], edges=[]; let st=null;
  for(let i=0;i<=n;i++){
    if(fin(ys[i])){ if(st===null){ st=i?edge(xs[i],xs[i-1]):a; if(i) edges.push(st); } }
    else if(st!==null){ const e=edge(xs[i-1],xs[i]); edges.push(e); dom.push([st,e]); st=null; }
  }
  if(st!==null) dom.push([st,b]);
  const va=[], jumps=[];
  for(let i=1;i<=n;i++){ const p=ys[i-1], q=ys[i];
    if(fin(p)&&fin(q)&&p*q<0){ let lo=xs[i-1],hi=xs[i],fl=p; for(let k=0;k<60;k++){ const m=(lo+hi)/2,fm=f(m); if(!fin(fm)){ lo=hi=m; break; } if(fl*fm<=0) hi=m; else { lo=m; fl=fm; } }
      const r=(lo+hi)/2, v=f(r);
      if(!(fin(v)&&Math.abs(v)<1e-6)){ const big=Math.max(Math.abs(f(r-1e-7))||0,Math.abs(f(r+1e-7))||0); if(!fin(v)||big>1e4) va.push(r); else jumps.push(r); } } }
  for(let i=1;i<n;i++){ const y=Math.abs(ys[i]);
    if(fin(y)&&y>50&&fin(ys[i-1])&&fin(ys[i+1])&&y>=Math.abs(ys[i-1])&&y>=Math.abs(ys[i+1])){
      let lo=xs[i-1],hi=xs[i+1]; for(let k=0;k<80;k++){ const m1=lo+(hi-lo)/3,m2=hi-(hi-lo)/3,v1=Math.abs(f(m1)),v2=Math.abs(f(m2)); if(!fin(v1)){ lo=hi=m1; break; } if(!fin(v2)){ lo=hi=m2; break; } if(v1<v2) lo=m1; else hi=m2; }
      const r=(lo+hi)/2, v=Math.abs(f(r)); if(!fin(v)||v>1e8) va.push(r); } }
  edges.forEach(e=>{ if(e-a<eps||b-e<eps) return; const dir=fin(f(e-1e-3))?-1:1, v=[1e-3,1e-6,1e-9].map(t=>Math.abs(f(e+dir*t))); if(v.every(fin)&&v[2]>v[1]&&v[1]>v[0]&&v[2]>15) va.push(e); });
  const vaU=uniq(va,(b-a)*1e-4), nearVA=x=>vaU.some(v=>Math.abs(v-x)<(b-a)*1e-4);
  const inner=uniq(edges.filter(e=>e-a>eps&&b-e>eps&&!nearVA(e)),(b-a)*1e-4);
  const zeros=roots(f,a,b).filter(x=>!nearVA(x));
  const d=x=>nd1(f,x), dl=(b-a)*1e-3, ext=[], infl=[];
  roots(d,a,b,1e-5).forEach(x=>{ const l=d(x-dl), r=d(x+dl), y=f(x); if(!fin(l)||!fin(r)||!fin(y)||nearVA(x)) return; if(l>0&&r<0) ext.push({x:x,y:y,k:'max'}); else if(l<0&&r>0) ext.push({x:x,y:y,k:'min'}); });
  roots(x=>nd2(f,x),a,b,1e-3).forEach(x=>{ const l=nd2(f,x-10*dl), r=nd2(f,x+10*dl), y=f(x); if(fin(l)&&fin(r)&&fin(y)&&l*r<0&&Math.abs(l)>1e-6&&Math.abs(r)>1e-6&&!nearVA(x)) infl.push({x:x,y:y}); });
  const pieces=(pts,g,thr)=>{ const cut=uniq([a,b].concat(inner,vaU,jumps,pts),eps*10), out=[]; for(let i=1;i<cut.length;i++){ const p=cut[i-1],q=cut[i],m=(p+q)/2; if(!fin(f(m))) continue; const v=g(m); out.push({lo:p,hi:q,s:!fin(v)||Math.abs(v)<thr?0:Math.sign(v)}); } return out; };
  const mono=pieces(ext.map(e=>e.x),d,1e-9), conv=pieces(infl.map(e=>e.x),x=>nd2(f,x),1e-6);
  const oa=[];
  [1,-1].forEach(sg=>{ const X1=sg*1e5, X2=sg*1e6, v=[f(X1),f(2*X1),f(X2),f(2*X2)]; if(!v.every(fin)) return;
    const m1=(v[1]-v[0])/X1, m2=(v[3]-v[2])/X2; if(Math.abs(m1-m2)>1e-6*(1+Math.abs(m2))) return;
    const m=Math.abs(m2)<1e-9?0:Math.round(m2*1e6)/1e6, c1=v[0]-m*X1, c2=v[2]-m*X2; if(Math.abs(c1-c2)>1e-3*(1+Math.abs(c2))) return;
    const c=Math.round(c2*1e4)/1e4; if([0.37,1.91,-2.3].every(t=>{ const w=f(t); return fin(w)&&Math.abs(w-(m*t+c))<1e-7; })) return;
    const w20=f(sg*20); if(fin(w20)&&Math.abs(w20-(m*sg*20+c))<1e-12) return;
    oa.push({sg:sg,m:m,c:c===0?0:c}); });
  let hi=null, lo=null;
  if(!vaU.length){ xs.forEach((x,i)=>{ const y=ys[i]; if(!fin(y)) return; if(!hi||y>hi.y) hi={x:x,y:y}; if(!lo||y<lo.y) lo={x:x,y:y}; }); ext.forEach(e=>{ if(hi&&e.y>hi.y) hi={x:e.x,y:e.y}; if(lo&&e.y<lo.y) lo={x:e.x,y:e.y}; }); }
  return {a:a,b:b,dom:dom,inner:inner,va:vaU,jumps:jumps,zeros:zeros,ext:ext,infl:infl,mono:mono,conv:conv,oa:oa,hi:hi,lo:lo};
}
/* ----- Hiển thị ----- */
const P2=(x,y)=>'('+fmt(x,3)+' ; '+fmt(y,3)+')';
const IV=(p,q)=>'('+fmt(p,3)+' ; '+fmt(q,3)+')';
function lin(k,c){ k=+k.toFixed(4); c=+c.toFixed(4); if(k===0) return '<i>y</i> = '+fmt(c,4); return '<i>y</i> = '+(k===1?'':k===-1?'−':fmt(k,4))+'<i>x</i>'+(c===0?'':(c<0?' − '+fmt(-c,4):' + '+fmt(c,4))); }
function viewX(){ if(gB){ try{ const bb=gB.getBoundingBox(); return [bb[0],bb[2]]; }catch(e){} } return [-6,6]; }
function curF(){ const f=funcs[an.fi]; return f&&f.fn?f:null; }
function anSel(){
  const sel=$('#anF'); if(!funcs[an.fi]||!funcs[an.fi].fn){ const k=funcs.findIndex(f=>f.fn); an.fi=k<0?0:k; }
  sel.innerHTML=funcs.map((f,i)=>f.fn?'<option value="'+i+'"'+(i===an.fi?' selected':'')+'>f'+SUBS[i]+'(x) = '+esc(f.expr)+'</option>':'').join('');
}
function anShell(){
  $$('#anTabs button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.at===an.tab)));
  const c=$('#anCtl'), cb=(id,key,lab,obj)=>'<label><input type="checkbox" id="'+id+'"'+((obj||an)[key]?' checked':'')+'> '+lab+'</label>';
  const view='<div class="row"><span class="hint">Tìm trong vùng đang xem của đồ thị.</span><button class="btn" id="anRef">Cập nhật theo vùng xem</button></div>';
  let h='';
  if(an.tab==='pts') h='<div class="chk">'+cb('ck_zero','zero','Giao với trục hoành',an.show)+cb('ck_yint','yint','Giao với trục tung',an.show)+cb('ck_ext','ext','Cực trị',an.show)+cb('ck_infl','infl','Điểm uốn',an.show)+cb('ck_inter','inter','Giao với đồ thị khác',an.show)+'</div>'+view;
  if(an.tab==='var') h='<div class="chk">'+cb('ck_asym','asym','Vẽ các đường tiệm cận')+'</div>'+view;
  if(an.tab==='at') h='<div class="row"><label class="lab" for="anX0"><i>x</i>₀ =</label><input type="number" id="anX0" class="num" step="any" value="'+an.x0+'"><span class="hint">hoặc kéo điểm T trên đồ thị</span></div><div class="chk">'+cb('ck_tan','tan','Tiếp tuyến')+cb('ck_norm','norm','Pháp tuyến')+'</div><div class="row"><label class="lab" for="anYq">Tìm <i>x</i> để <i>f</i>(<i>x</i>) =</label><input type="number" id="anYq" class="num" step="any" value="'+an.yq+'"></div>';
  if(an.tab==='int') h='<div class="row"><label class="lab" for="anA">Từ <i>a</i> =</label><input type="number" id="anA" class="num" step="any" value="'+an.a+'"><label class="lab" for="anB">đến <i>b</i> =</label><input type="number" id="anB" class="num" step="any" value="'+an.b+'"></div><div class="row"><label class="lab" for="anG">Giới hạn bởi đồ thị và</label><select id="anG"><option value="-1">trục hoành</option>'+funcs.map((f,i)=>f.fn&&i!==an.fi?'<option value="'+i+'"'+(i===an.g?' selected':'')+'>đồ thị f'+SUBS[i]+'</option>':'').join('')+'</select></div><div class="chk">'+cb('ck_shade','shade','Tô miền trên đồ thị')+'</div>';
  if(an.tab==='tbl') h='<div class="row"><label class="lab" for="tbA"><i>x</i> từ</label><input type="number" id="tbA" class="num" step="any" value="'+an.tA+'"><label class="lab" for="tbB">đến</label><input type="number" id="tbB" class="num" step="any" value="'+an.tB+'"><label class="lab" for="tbS">bước</label><input type="number" id="tbS" class="num" min="0.01" step="0.5" value="'+an.tS+'"></div>';
  c.innerHTML=h;
  const on=(id,ev,fn)=>{ const el=$('#'+id); if(el) el.addEventListener(ev,fn); };
  ['zero','yint','ext','infl','inter'].forEach(k=>on('ck_'+k,'change',e=>{ an.show[k]=e.target.checked; anRun(); }));
  ['asym','tan','norm','shade'].forEach(k=>on('ck_'+k,'change',e=>{ an[k]=e.target.checked; anRun(); }));
  on('anRef','click',anRun);
  const numIn=(id,key)=>on(id,'input',e=>{ const v=parseFloat(e.target.value); if(isFinite(v)){ an[key]=v; anRun(); } });
  numIn('anX0','x0'); numIn('anYq','yq'); numIn('anA','a'); numIn('anB','b'); numIn('tbA','tA'); numIn('tbB','tB'); numIn('tbS','tS');
  on('anG','change',e=>{ an.g=+e.target.value; anRun(); });
}
function pt(x,y,c,lab){ if(gB){ try{ mk(gB.create('point',[x,y],{fixed:true,size:3,color:c,name:lab===undefined?P2(x,y):lab,highlight:false})); }catch(e){} } }
function atText(f,x0){
  const y=f.fn(x0), k=nd1(f.fn,x0), k2=nd2(f.fn,x0), nm='<i>f</i>'+SUBS[an.fi], L=[];
  if(!isFinite(y)) return '<span>Hàm số không xác định tại <i>x</i>₀ = '+fmt(x0,3)+'.</span>';
  L.push('<span>'+nm+'('+fmt(x0,3)+') = <b>'+fmt(y,4)+'</b></span>','<span>'+nm+'′('+fmt(x0,3)+') = <b>'+fmt(k,4)+'</b> ;  '+nm+'″('+fmt(x0,3)+') = '+fmt(k2,3)+'</span>');
  if(isFinite(k)){ L.push('<span>Tiếp tuyến: '+lin(k,y-k*x0)+'</span>'); L.push('<span>Pháp tuyến: '+(Math.abs(k)<1e-9?'<i>x</i> = '+fmt(x0,4):lin(-1/k,y+x0/k))+'</span>'); }
  return L.join('');
}
function anRun(){
  if(gB) clearMarks();
  const out=$('#anOut'), f=curF(); if(!out) return;
  if(an.tab==='tbl'){ out.innerHTML=tableHTML(); return; }
  if(!f){ out.innerHTML='<span class="hint">Chưa có hàm số hợp lệ để phân tích.</span>'; return; }
  const vx=viewX(), a=vx[0], b=vx[1], fn=f.fn, col=COL[an.fi%4], nm='<i>f</i>'+SUBS[an.fi], L=[], none='<span class="hint">không có trong vùng đang xem</span>';
  const T=t=>L.push('<span class="ttl">'+t+'</span>');
  if(an.tab==='pts'){
    const st=study(fn,a,b);
    if(an.show.zero){ T('Giao với trục hoành'); L.push(st.zeros.length?'<span>'+st.zeros.map(x=>'<i>x</i> = '+fmt(x,4)).join(' ;  ')+'</span>':none); st.zeros.forEach(x=>pt(x,0,col)); }
    if(an.show.yint){ T('Giao với trục tung'); const y0=fn(0); L.push(isFinite(y0)?'<span>'+P2(0,y0)+'</span>':'<span class="hint">hàm số không xác định tại x = 0</span>'); if(isFinite(y0)) pt(0,y0,col); }
    if(an.show.ext){ T('Cực trị'); L.push(st.ext.length?st.ext.map(e=>'<span>'+(e.k==='max'?'Cực đại':'Cực tiểu')+' tại <i>x</i> = '+fmt(e.x,3)+', giá trị '+fmt(e.y,3)+'</span>').join(''):none); st.ext.forEach(e=>pt(e.x,e.y,col)); }
    if(an.show.infl){ T('Điểm uốn'); L.push(st.infl.length?'<span>'+st.infl.map(e=>P2(e.x,e.y)).join(' ;  ')+'</span>':none); st.infl.forEach(e=>pt(e.x,e.y,'#5B6A82')); }
    if(an.show.inter){ const others=funcs.map((g,i)=>({g:g,i:i})).filter(o=>o.g.fn&&o.i!==an.fi);
      others.forEach(o=>{ T('Giao với đồ thị f'+SUBS[o.i]); const r=roots(x=>fn(x)-o.g.fn(x),a,b); L.push(r.length?'<span>'+r.map(x=>P2(x,fn(x))).join(' ;  ')+'</span>':none); r.forEach(x=>pt(x,fn(x),'#5B6A82')); });
      if(!others.length){ T('Giao với đồ thị khác'); L.push('<span class="hint">cần thêm ít nhất một hàm số nữa</span>'); } }
    if(!L.length) L.push('<span class="hint">Chọn ít nhất một loại điểm.</span>');
  }
  if(an.tab==='var'){
    const st=study(fn,a,b), U=arr=>arr.join(' ∪ ');
    T('Tập xác định trong vùng xem'); const dparts=[]; st.dom.forEach(d=>{ let lo=d[0]; st.va.filter(v=>v>d[0]+1e-9&&v<d[1]-1e-9).forEach(v=>{ dparts.push(IV(lo,v)); lo=v; }); dparts.push(IV(lo,d[1])); });
    L.push(st.dom.length?'<span>'+U(dparts)+'</span>':'<span>Hàm số không xác định trong vùng này.</span>');
    const up=st.mono.filter(m=>m.s>0), dn=st.mono.filter(m=>m.s<0);
    T('Sự biến thiên'); L.push('<span>Đồng biến trên: '+(up.length?up.map(m=>IV(m.lo,m.hi)).join(' ; '):'không có')+'</span>','<span>Nghịch biến trên: '+(dn.length?dn.map(m=>IV(m.lo,m.hi)).join(' ; '):'không có')+'</span>');
    T('Cực trị'); L.push(st.ext.length?st.ext.map(e=>'<span>'+(e.k==='max'?'Cực đại':'Cực tiểu')+' tại <i>x</i> = '+fmt(e.x,3)+', '+(e.k==='max'?'<i>y</i><sub>CĐ</sub>':'<i>y</i><sub>CT</sub>')+' = '+fmt(e.y,3)+'</span>').join(''):'<span>Không có cực trị trong vùng xem.</span>');
    st.ext.forEach(e=>pt(e.x,e.y,col));
    T('Tiệm cận'); const hz=st.oa.filter(o=>o.m===0), ob=st.oa.filter(o=>o.m!==0), side=o=>'khi <i>x</i> → '+(o.sg>0?'+∞':'−∞'), al=[];
    if(st.va.length) al.push('<span>Tiệm cận đứng: '+st.va.map(x=>'<i>x</i> = '+fmt(x,3)).join(' ;  ')+'</span>');
    const grp=arr=>{ const seen=[]; arr.forEach(o=>{ const k=seen.find(q=>q.m===o.m&&q.c===o.c); if(k) k.both=true; else seen.push({m:o.m,c:o.c,sg:o.sg}); }); return seen; };
    grp(hz).forEach(o=>al.push('<span>Tiệm cận ngang: '+lin(0,o.c)+' '+(o.both?'khi <i>x</i> → ±∞':side(o))+'</span>'));
    grp(ob).forEach(o=>al.push('<span>Tiệm cận xiên: '+lin(o.m,o.c)+' '+(o.both?'khi <i>x</i> → ±∞':side(o))+'</span>'));
    L.push(al.length?al.join(''):'<span>Không phát hiện tiệm cận.</span>');
    if(an.asym&&gB){ try{ st.va.forEach(x=>mk(gB.create('line',[[x,0],[x,1]],{strokeColor:'#B4541A',dash:2,strokeWidth:1.5,fixed:true,highlight:false}))); grp(st.oa).forEach(o=>mk(gB.create('functiongraph',[t=>o.m*t+o.c],{strokeColor:'#B4541A',dash:2,strokeWidth:1.5,highlight:false}))); }catch(e){} }
    const cu=st.conv.filter(m=>m.s>0), cd=st.conv.filter(m=>m.s<0);
    T('Đạo hàm cấp hai và điểm uốn'); L.push('<span>'+nm+'″ &gt; 0 trên: '+(cu.length?cu.map(m=>IV(m.lo,m.hi)).join(' ; '):'không có')+'</span>','<span>'+nm+'″ &lt; 0 trên: '+(cd.length?cd.map(m=>IV(m.lo,m.hi)).join(' ; '):'không có')+'</span>','<span>Điểm uốn: '+(st.infl.length?st.infl.map(e=>P2(e.x,e.y)).join(' ;  '):'không có')+'</span>');
    if(st.hi&&st.lo){ T('Giá trị lớn nhất, nhỏ nhất trên đoạn ['+fmt(a,2)+' ; '+fmt(b,2)+']'); L.push('<span>Lớn nhất ≈ '+fmt(st.hi.y,3)+' tại <i>x</i> = '+fmt(st.hi.x,3)+' ;  nhỏ nhất ≈ '+fmt(st.lo.y,3)+' tại <i>x</i> = '+fmt(st.lo.x,3)+'</span>'); }
    T('Bảng biến thiên trên vùng xem'); L.push(bbt(fn,st));
  }
  if(an.tab==='at'){
    const x0=an.x0; L.push('<div class="res" id="atOut">'+atText(f,x0)+'</div>');
    const ry=roots(x=>fn(x)-an.yq,a,b); T('Nghiệm của f(x) = '+fmt(an.yq,3)+' trong vùng xem'); L.push(ry.length?'<span>'+ry.map(x=>'<i>x</i> = '+fmt(x,4)).join(' ;  ')+'</span>':none); ry.forEach(x=>pt(x,an.yq,'#5B6A82'));
    if(gB&&f.curve&&isFinite(fn(x0))){ try{
      const G=mk(gB.create('glider',[x0,fn(x0),f.curve],{name:'T',size:4,color:col}));
      const K=()=>nd1(fn,G.X());
      if(an.tan) marks.unshift(gB.create('line',[()=>G.Y()-K()*G.X(),()=>K(),()=>-1],{strokeColor:col,dash:2,strokeWidth:1.5,fixed:true,highlight:false}));
      if(an.norm) marks.unshift(gB.create('line',[()=>-(G.X()+K()*G.Y()),()=>1,()=>K()],{strokeColor:'#5B6A82',dash:3,strokeWidth:1.5,fixed:true,highlight:false}));
      G.on('drag',()=>{ an.x0=+G.X().toFixed(3); const i=$('#anX0'); if(i) i.value=an.x0; const o=$('#atOut'); if(o) o.innerHTML=atText(f,G.X()); });
    }catch(e){ console.error(e); } }
  }
  if(an.tab==='int'){
    const A=Math.min(an.a,an.b), B=Math.max(an.a,an.b), g=an.g>=0&&funcs[an.g]&&funcs[an.g].fn&&an.g!==an.fi?funcs[an.g].fn:null, gf=g||(()=>0);
    if(!(B>A)) L.push('<span class="hint">Cần a khác b.</span>');
    else{
      const I=simpson(fn,A,B), S=simpson(x=>Math.abs(fn(x)-gf(x)),A,B);
      if(!isFinite(I)||!isFinite(S)) L.push('<span>Hàm số không xác định hoặc không bị chặn trên đoạn ['+fmt(A,3)+' ; '+fmt(B,3)+'] nên không tính được.</span>');
      else{
        T('Tích phân'); L.push('<span>∫ '+nm+'(<i>x</i>) d<i>x</i> từ '+fmt(A,3)+' đến '+fmt(B,3)+' ≈ <b>'+fmt(I,5)+'</b></span>');
        T('Diện tích hình phẳng'); L.push('<span>Giới hạn bởi đồ thị '+nm+', '+(g?'đồ thị <i>f</i>'+SUBS[an.g]:'trục hoành')+' và hai đường thẳng <i>x</i> = '+fmt(A,3)+', <i>x</i> = '+fmt(B,3)+':</span><span><i>S</i> ≈ <b>'+fmt(S,5)+'</b></span>');
        T('Thể tích khối tròn xoay quanh trục hoành'); const V=Math.PI*simpson(x=>g?Math.abs(fn(x)*fn(x)-g(x)*g(x)):fn(x)*fn(x),A,B); L.push('<span><i>V</i> ≈ <b>'+fmt(V,5)+'</b>'+(g?' (miền giữa hai đồ thị, khi hai đồ thị cùng phía so với trục hoành)':'')+'</span>');
        T('Độ dài cung đồ thị'); const len=simpson(x=>Math.sqrt(1+Math.pow(nd1(fn,x),2)),A,B); L.push('<span><i>l</i> ≈ '+fmt(len,5)+'</span>');
        if(an.shade&&gB){ try{ const N=160, X=[], Y=[]; for(let i=0;i<=N;i++){ const x=A+(B-A)*i/N; X.push(x); Y.push(fn(x)); } for(let i=N;i>=0;i--){ const x=A+(B-A)*i/N; X.push(x); Y.push(gf(x)); }
          mk(gB.create('curve',[X,Y],{strokeWidth:0,fillColor:col,fillOpacity:.22,highlight:false,fixed:true})); }catch(e){ console.error(e); } }
      }
    }
  }
  out.innerHTML=L.join('');
}
function bbt(fn,st){
  const a=st.a,b=st.b, tol=(b-a)*1e-4, near=(arr,x)=>arr.some(v=>Math.abs(v-x)<tol);
  const xs=uniq([a,b].concat(st.ext.map(e=>e.x),st.va,st.inner,st.jumps),tol), d=x=>nd1(fn,x);
  if(xs.length>14) return '<span class="hint">Hàm số đổi chiều quá nhiều lần trong vùng xem. Hãy phóng to để xem bảng biến thiên.</span>';
  let r1='<tr><th>x</th>', r2='<tr><th>f′(x)</th>', r3='<tr><th>f(x)</th>';
  xs.forEach((x,i)=>{
    const isVA=near(st.va,x), isE=st.ext.some(e=>Math.abs(e.x-x)<tol), isB=near(st.inner,x)||near(st.jumps,x), y=fn(x);
    r1+='<td>'+fmt(x,2)+'</td>'; r2+='<td>'+(isVA||isB?'‖':isE?'0':'')+'</td>';
    if(isVA){ const l=fn(x-tol*.01), r=fn(x+tol*.01), s=v=>isFinite(v)?(v>0?'+∞':'−∞'):''; r3+='<td>'+s(l)+' ‖ '+s(r)+'</td>'; }
    else r3+='<td>'+(isFinite(y)?fmt(y,2):'')+'</td>';
    if(i<xs.length-1){ const m=(x+xs[i+1])/2, ok=isFinite(fn(m)), sg=ok?d(m):NaN, z=Math.abs(sg)<1e-9;
      r1+='<td></td>'; r2+='<td'+(ok?'':' class="na"')+'>'+(ok?(z?'0':sg>0?'+':'−'):'')+'</td>'; r3+='<td class="'+(ok?'ar':'na')+'">'+(ok?(z?'→':sg>0?'↗':'↘'):'')+'</td>'; }
  });
  return '<div class="tbl"><table class="bbt"><tbody>'+r1+'</tr>'+r2+'</tr>'+r3+'</tr></tbody></table></div>';
}
function tableHTML(){
  const a=an.tA, b=an.tB, st=Math.abs(an.tS), ok=funcs.map((f,i)=>({f:f,i:i})).filter(o=>o.f.fn);
  if(!(isFinite(a)&&isFinite(b)&&st>0&&b>=a)||!ok.length) return '<span class="hint">Nhập khoảng và bước hợp lệ.</span>';
  const n=Math.min(Math.floor((b-a)/st+1e-9),60);
  let h='<div class="tbl"><table><thead><tr><th><i>x</i></th>'+ok.map(o=>'<th style="color:'+COL[o.i%4]+'"><i>f</i>'+SUBS[o.i]+'(<i>x</i>)</th>').join('')+'</tr></thead><tbody>';
  for(let i=0;i<=n;i++){ const x=a+i*st; h+='<tr><td>'+fmt(x,4)+'</td>'+ok.map(o=>'<td>'+fmt(o.f.fn(x),4)+'</td>').join('')+'</tr>'; }
  return h+'</tbody></table></div>';
}
$('#qAdd').addEventListener('click',()=>{ if(funcs.length<MAXF){ const n=funcs.filter(f=>RELRE.test(String(f.expr))).length; funcs.push({expr:['y > x^2-3','x+y <= 3','x^2+y^2 < 16','x >= -1'][n%4]}); renderF(); redraw(); } });
$('#fAdd').addEventListener('click',()=>{ if(funcs.length<MAXF){ funcs.push({expr:['(x^2-3x+3)/(x-1)','sin(x)','ln(x)','x^2/4','2x-1'][funcs.filter(f=>!RELRE.test(String(f.expr))).length-1]||'x'}); renderF(); redraw(); } });
$$('#anTabs button').forEach(b=>b.addEventListener('click',()=>{ an.tab=b.dataset.at; anShell(); anRun(); }));
$('#anF').addEventListener('change',e=>{ an.fi=+e.target.value; an.g=-1; anShell(); anRun(); });
renderF();
INIT.graph=function(){
  try{ gB=board('gBoard',[-6,6,6,-5],{}); }catch(e){ console.error(e); }
  if(gB){ try{ let tm=null; gB.on('boundingbox',()=>{ if(an.tab!=='pts'&&an.tab!=='var') return; clearTimeout(tm); tm=setTimeout(anRun,250); }); }catch(e){} }
  redraw();
};

