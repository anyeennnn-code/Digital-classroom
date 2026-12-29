/* ================= ĐỒ THỊ ================= */
const SUBS='₁₂₃₄₅₆₇₈', MAXF=8, GCOL=['#1A63D6','#D2492F','#14946A','#7448CC','#BF7608','#0B879B','#B8336F','#56667D'];
let funcs=[{expr:'x^3-3x+1'},{expr:'x+1'}], marks=[], pl=null, pins=[], spts=[], gHit=null, gpSig='';
const gpar={}, gset={grid:true,axes:true,nums:true,pi:false,trace:true,spec:true,ineq:'sgk'};
const an={fi:0,tab:'pts',show:{zero:true,yint:true,ext:true,infl:false,inter:true},x0:1,yq:0,a:0,b:2,g:-1,tan:true,norm:false,asym:true,shade:true,rs:'none',rn:8,tA:-3,tB:3,tS:1,tf:{d1:false,d2:false,inv:false,absf:false,fabs:false,neg:false,mir:false}};
const cssv=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function board(id,bb,extra){
  return JXG.JSXGraph.initBoard(id,Object.assign({boundingbox:bb,axis:true,showCopyright:false,showNavigation:true,
    pan:{enabled:true,needShift:false,needTwoFingers:false},zoom:{wheel:true,needShift:false,pinch:true},
    defaultAxes:{x:{strokeColor:AX,ticks:{strokeColor:AX}},y:{strokeColor:AX,ticks:{strokeColor:AX}}}},extra||{}));
}
function nd1(f,x){ const h=1e-4*Math.max(1,Math.abs(x)); return (f(x+h)-f(x-h))/(2*h); }
function nd2(f,x){ const h=1e-3*Math.max(1,Math.abs(x)); return (f(x+h)-2*f(x)+f(x-h))/(h*h); }
function uniq(arr,eps){ const o=[]; arr.slice().sort((p,q)=>p-q).forEach(v=>{ if(!o.length||Math.abs(v-o[o.length-1])>eps) o.push(v); }); return o; }
function simpson(g,a,b){ const n=2000,h=(b-a)/n; let t=g(a)+g(b); for(let i=1;i<n;i++) t+=g(a+i*h)*(i%2?4:2); return t*h/3; }
/* điểm gãy của đồ thị (đạo hàm trái khác đạo hàm phải, hoặc vô hạn) trong lưới xs, ys (phiên bản 132): |x| tại 0, |x² − 1| tại ±1 */
function cornersOf(f,xs,ys,b){ const n=xs.length-1, h=xs[1]-xs[0], S=[], out=[]; for(let i=1;i<=n;i++) S.push((ys[i]-ys[i-1])/h);
  const J=S.map((s,i)=>i?Math.abs(s-S[i-1]):0);
  for(let i=1;i<n;i++){ const q=J[i]; if(!isFinite(q)||q<1e-7) continue; const nb=[J[i-3],J[i-2],J[i+2],J[i+3]].filter(v=>v!==undefined&&isFinite(v)); if(nb.length<2||q<3*Math.max(...nb)+1e-7) continue;
    let lo=xs[i-1], hi=xs[i+1]; for(let k=0;k<12&&hi-lo>1e-7*Math.max(1,Math.abs(lo));k++){ const w=(hi-lo)/8, Y=[]; for(let j=0;j<=8;j++) Y.push(f(lo+w*j)); let m=1, mv=-1; for(let j=1;j<8;j++){ const v=Math.abs(Y[j-1]-2*Y[j]+Y[j+1]); if(v>mv){ mv=v; m=j; } } const c=lo+w*m; lo=c-w; hi=c+w; }
    let c=(lo+hi)/2; const r=+c.toFixed(5); if(Math.abs(r-c)<2e-6) c=r===0?0:r; if(out.some(v=>Math.abs(v-c)<h/2)) continue;
    const y=f(c), sd=(s,t)=>(f(c+s*t)-y)/(s*t), L=sd(-1,1e-5), R=sd(1,1e-5), L2=sd(-1,1e-7), R2=sd(1,1e-7); if(![y,L,R,L2,R2].every(isFinite)) continue;
    const jump=Math.abs(L-R)>1e-3*(1+Math.min(Math.abs(L),Math.abs(R)))&&Math.abs(L2-R2)>0.5*Math.abs(L-R), steep=Math.abs(L2)>4*Math.abs(L)&&Math.abs(R2)>4*Math.abs(R)&&Math.abs(L2)>10; if(jump||steep) out.push(c); }
  return out; }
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
  /* mút của tập xác định nằm trong khoảng xét: hàm xác định tại mút thì mút thuộc tập xác định (√(4 − x²): [−2; 2]) */
  const ends=edges.filter(e=>!nearVA(e)).map(e=>{ const r=+e.toFixed(9), s=Math.abs(r-e)<1e-9*Math.max(1,Math.abs(e)), x=s?(r===0?0:r):e, y=f(x), v=Math.abs(f(e)); return {x:x,y:y,c:fin(y)&&v<1e12}; });
  const corners=cornersOf(f,xs,ys,b).filter(x=>!nearVA(x));
  const zeros=roots(f,a,b).filter(x=>!nearVA(x)); ends.forEach(e=>{ if(e.c&&Math.abs(e.y)<1e-7&&!zeros.some(z=>Math.abs(z-e.x)<1e-6)) zeros.push(e.x); }); zeros.sort((p,q)=>p-q);
  const d=x=>nd1(f,x), dl=(b-a)*1e-3, ext=[], infl=[], cor=x=>corners.find(c=>Math.abs(c-x)<11*dl);
  roots(d,a,b,1e-5).forEach(x=>{ const l=d(x-dl), r=d(x+dl), y=f(x); if(!fin(l)||!fin(r)||!fin(y)||nearVA(x)) return; const c=corners.find(v=>Math.abs(v-x)<2e-3*Math.max(1,Math.abs(x))), p=c===undefined?x:c, z=c===undefined?y:f(c), o=c!==undefined; if(l>0&&r<0) ext.push({x:p,y:z,k:'max',cor:o}); else if(l<0&&r>0) ext.push({x:p,y:z,k:'min',cor:o}); });
  roots(x=>nd2(f,x),a,b,1e-3).forEach(x=>{ const l=nd2(f,x-10*dl), r=nd2(f,x+10*dl), y=f(x); if(fin(l)&&fin(r)&&fin(y)&&l*r<0&&Math.abs(l)>1e-6&&Math.abs(r)>1e-6&&!nearVA(x)&&cor(x)===undefined) infl.push({x:x,y:y}); });
  const pieces=(pts,g,thr)=>{ const cut=uniq([a,b].concat(inner,vaU,jumps,pts),eps*10), out=[]; for(let i=1;i<cut.length;i++){ const p=cut[i-1],q=cut[i],m=(p+q)/2; if(!fin(f(m))) continue; const v=g(m); out.push({lo:p,hi:q,s:!fin(v)||Math.abs(v)<thr?0:Math.sign(v)}); } return out; };
  const mono=pieces(ext.map(e=>e.x),d,1e-9), conv=pieces(infl.map(e=>e.x).concat(corners),x=>nd2(f,x),1e-6);
  const oa=[];
  [1,-1].forEach(sg=>{ const X1=sg*1e5, X2=sg*1e6, v=[f(X1),f(2*X1),f(X2),f(2*X2)]; if(!v.every(fin)) return;
    const m1=(v[1]-v[0])/X1, m2=(v[3]-v[2])/X2; if(Math.abs(m1-m2)>1e-6*(1+Math.abs(m2))) return;
    const m=Math.abs(m2)<1e-9?0:Math.round(m2*1e6)/1e6, c1=v[0]-m*X1, c2=v[2]-m*X2; if(Math.abs(c1-c2)>1e-3*(1+Math.abs(c2))) return;
    const c=Math.round(c2*1e4)/1e4; if([0.37,1.91,-2.3].every(t=>{ const w=f(t); return fin(w)&&Math.abs(w-(m*t+c))<1e-7; })) return;
    const w20=f(sg*20); if(fin(w20)&&Math.abs(w20-(m*sg*20+c))<1e-12) return;
    oa.push({sg:sg,m:m,c:c===0?0:c}); });
  let hi=null, lo=null;
  if(!vaU.length){ xs.forEach((x,i)=>{ const y=ys[i]; if(!fin(y)) return; if(!hi||y>hi.y) hi={x:x,y:y}; if(!lo||y<lo.y) lo={x:x,y:y}; }); ext.forEach(e=>{ if(hi&&e.y>hi.y) hi={x:e.x,y:e.y}; if(lo&&e.y<lo.y) lo={x:e.x,y:e.y}; }); ends.forEach(e=>{ if(!e.c||!hi) return; if(e.y>hi.y) hi={x:e.x,y:e.y}; if(e.y<lo.y) lo={x:e.x,y:e.y}; }); }
  return {a:a,b:b,dom:dom,inner:inner,va:vaU,jumps:jumps,zeros:zeros,ext:ext,infl:infl,mono:mono,conv:conv,oa:oa,hi:hi,lo:lo,ends:ends,corners:corners};
}
function lin(k,c){ k=+k.toFixed(4); c=+c.toFixed(4); if(k===0) return '<i>y</i> = '+fmt(c,4); return '<i>y</i> = '+(k===1?'':k===-1?'−':fmt(k,4))+'<i>x</i>'+(c===0?'':(c<0?' − '+fmt(-c,4):' + '+fmt(c,4))); }
function bbt(fn,st){
  const a=st.a,b=st.b, tol=(b-a)*1e-4, near=(arr,x)=>arr.some(v=>Math.abs(v-x)<tol);
  const xs=uniq([a,b].concat(st.ext.map(e=>e.x),st.va,st.inner,st.jumps,(st.corners||[]).length<=6?st.corners:[]),tol), d=x=>nd1(fn,x);
  if(xs.length>14) return '<span class="hint">Hàm số đổi chiều quá nhiều lần trong vùng xem. Hãy phóng to để xem bảng biến thiên.</span>';
  let r1='<tr><th>x</th>', r2='<tr><th>f′(x)</th>', r3='<tr><th>f(x)</th>';
  xs.forEach((x,i)=>{
    const isVA=near(st.va,x), isE=st.ext.some(e=>Math.abs(e.x-x)<tol), isB=near(st.inner,x)||near(st.jumps,x), en=(st.ends||[]).find(e=>e.c&&Math.abs(e.x-x)<tol), isC=near(st.corners||[],x), y=en?en.y:fn(x);
    r1+='<td>'+fmt(x,2)+'</td>'; r2+='<td>'+(isVA||isB||isC?'‖':isE?'0':'')+'</td>';
    if(isVA){ const l=fn(x-tol*.01), r=fn(x+tol*.01), s=v=>isFinite(v)?(v>0?'+∞':'−∞'):''; r3+='<td>'+s(l)+' ‖ '+s(r)+'</td>'; }
    else r3+='<td>'+(isFinite(y)?fmt(y,2):'')+'</td>';
    if(i<xs.length-1){ const m=(x+xs[i+1])/2, ok=isFinite(fn(m)), sg=ok?d(m):NaN, z=Math.abs(sg)<1e-9;
      r1+='<td></td>'; r2+='<td'+(ok?'':' class="na"')+'>'+(ok?(z?'0':sg>0?'+':'−'):'')+'</td>'; r3+='<td class="'+(ok?'ar':'na')+'">'+(ok?(z?'→':sg>0?'↗':'↘'):'')+'</td>'; }
  });
  return '<div class="tbl"><table class="bbt"><tbody>'+r1+'</tr>'+r2+'</tr>'+r3+'</tr></tbody></table></div>';
}
function boundaryFn(q){
  if(!q.hasY) return null;
  const ok=[-1.3,0.7,2.1].every(x=>{ const a=q.F(x,0), b=q.F(x,1), c=q.F(x,2); return isFinite(a)&&isFinite(b)&&isFinite(c)&&Math.abs(c-2*b+a)<1e-9&&Math.abs(b-a)>1e-12; });
  return ok?(x=>{ const a=q.F(x,0), B=q.F(x,1)-a; return B?-a/B:NaN; }):null;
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
const P2=(x,y)=>'('+fmt(x,3)+' ; '+fmt(y,3)+')';
const IV=(p,q)=>'('+fmt(p,3)+' ; '+fmt(q,3)+')';
/* ----- bảng vẽ tự viết (canvas) ----- */
function niceStep(raw){ const p=Math.pow(10,Math.floor(Math.log10(raw))), m=raw/p; return (m<=1?1:m<=2?2:m<=5?5:10)*p; }
function piStep(raw){ const c=[1/12,1/6,1/4,1/2,1,2,4,8,16,32,64,128,256]; for(const k of c) if(k*Math.PI>=raw) return k*Math.PI; return niceStep(raw); }
function piLabel(v){ const q=qfromFloat(v/Math.PI,48); if(!q) return fmt(v,2); if(q.n===0n) return '0'; const n=q.n<0n?-q.n:q.n; return (q.n<0n?'−':'')+(n===1n?'':n)+'π'+(q.d===1n?'':'/'+q.d); }
function makePlot(cv){
  const P={v:{x0:-6,x1:6,y0:-4.5,y1:4.5},W:0,H:0,grid:true,axes:true,nums:true,piX:false,render:null,onView:null,onTap:null,onHover:null,dragTest:null,ready:false}, ctx=cv.getContext('2d');
  P.X=x=>(x-P.v.x0)/(P.v.x1-P.v.x0)*P.W; P.Y=y=>P.H-(y-P.v.y0)/(P.v.y1-P.v.y0)*P.H; P.ux=px=>P.v.x0+px/P.W*(P.v.x1-P.v.x0); P.uy=py=>P.v.y0+(P.H-py)/P.H*(P.v.y1-P.v.y0);
  function size(){ const r=cv.getBoundingClientRect(), d=window.devicePixelRatio||1; if(r.width<2||r.height<2) return false; const w=Math.round(r.width*d), h=Math.round(r.height*d); if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; } if(GDM&&P.ready&&P.W&&Math.abs(r.height/r.width-P.H/P.W)>0.004){ const cy=(P.v.y0+P.v.y1)/2, h2=(P.v.y1-P.v.y0)/2*(r.height/r.width)/(P.H/P.W); P.v.y0=cy-h2; P.v.y1=cy+h2; } P.W=r.width; P.H=r.height; ctx.setTransform(d,0,0,d,0,0); return true; }
  let vt=null; const fire=()=>{ if(!P.onView) return; clearTimeout(vt); vt=setTimeout(P.onView,220); };
  P.square=()=>{ if(!P.W) return; const cy=(P.v.y0+P.v.y1)/2, h=(P.v.x1-P.v.x0)*P.H/P.W/2; P.v.y0=cy-h; P.v.y1=cy+h; };
  P.setView=(x0,x1,y0,y1)=>{ if(!(x1>x0&&y1>y0)||![x0,x1,y0,y1].every(isFinite)) return; P.v={x0:x0,x1:x1,y0:y0,y1:y1}; P.draw(); fire(); };
  P.zoom=(f,px,py)=>{ const v=P.v, cx=px===undefined?(v.x0+v.x1)/2:P.ux(px), cy=py===undefined?(v.y0+v.y1)/2:P.uy(py), w=(v.x1-v.x0)*f; if(w<1e-6||w>1e8) return; P.v={x0:cx-(cx-v.x0)*f,x1:cx+(v.x1-cx)*f,y0:cy-(cy-v.y0)*f,y1:cy+(v.y1-cy)*f}; P.draw(); fire(); };
  P.draw=()=>{
    if(!size()) return; if(!P.ready){ P.ready=true; P.square(); }
    const W=P.W, H=P.H, v=P.v, ink=cssv('--ink'), mut=cssv('--muted'), ln=cssv('--line');
    ctx.setLineDash([]); ctx.globalAlpha=1; ctx.fillStyle=cssv('--paper'); ctx.fillRect(0,0,W,H);
    const sx=P.piX?piStep((v.x1-v.x0)/Math.max(3,W/90)):niceStep((v.x1-v.x0)/Math.max(3,W/80)), sy=niceStep((v.y1-v.y0)/Math.max(3,H/60));
    const kx0=Math.ceil(v.x0/sx), kx1=Math.floor(v.x1/sx), ky0=Math.ceil(v.y0/sy), ky1=Math.floor(v.y1/sy);
    if(P.grid){ ctx.strokeStyle=ln; ctx.lineWidth=1; ctx.globalAlpha=.75; ctx.beginPath(); for(let k=kx0;k<=kx1;k++){ const x=Math.round(P.X(k*sx))+.5; ctx.moveTo(x,0); ctx.lineTo(x,H); } for(let k=ky0;k<=ky1;k++){ const y=Math.round(P.Y(k*sy))+.5; ctx.moveTo(0,y); ctx.lineTo(W,y); } ctx.stroke(); ctx.globalAlpha=1; }
    const oy=P.Y(0), ox=P.X(0), fnt='"Noto Serif",Cambria,"Times New Roman",serif';
    if(P.axes){ ctx.strokeStyle=ink; ctx.fillStyle=ink; ctx.lineWidth=1.3; ctx.beginPath();
      if(oy>=0&&oy<=H){ const y=Math.round(oy)+.5; ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.moveTo(W-9,y-4); ctx.lineTo(W-1,y); ctx.lineTo(W-9,y+4); }
      if(ox>=0&&ox<=W){ const x=Math.round(ox)+.5; ctx.moveTo(x,H); ctx.lineTo(x,0); ctx.moveTo(x-4,9); ctx.lineTo(x,1); ctx.lineTo(x+4,9); }
      ctx.stroke(); ctx.font='italic 15px '+fnt; ctx.textAlign='right'; ctx.textBaseline='bottom';
      if(oy>=0&&oy<=H) ctx.fillText('x',W-6,Math.max(16,oy-6)); ctx.textAlign='left'; ctx.textBaseline='top'; if(ox>=0&&ox<=W) ctx.fillText('y',Math.min(W-14,ox+8),3); }
    if(P.nums){ ctx.fillStyle=mut; ctx.font='12px '+fnt; ctx.textAlign='center'; ctx.textBaseline='top'; const ly=Math.min(Math.max(oy+5,3),H-16);
      for(let k=kx0;k<=kx1;k++){ if(k===0) continue; const x=P.X(k*sx); if(x<14||x>W-16) continue; ctx.fillText(P.piX?piLabel(k*sx):fmt(+(k*sx).toPrecision(12),6),x,ly); }
      ctx.textAlign='right'; ctx.textBaseline='middle'; const lx=Math.min(Math.max(ox-6,30),W-4);
      for(let k=ky0;k<=ky1;k++){ if(k===0) continue; const y=P.Y(k*sy); if(y<14||y>H-10) continue; ctx.fillText(fmt(+(k*sy).toPrecision(12),6),lx,y); }
      if(P.axes&&ox>=12&&ox<=W&&oy>=0&&oy<=H-14){ ctx.font='italic 13px '+fnt; ctx.textAlign='right'; ctx.textBaseline='top'; ctx.fillText('O',ox-5,oy+4); } }
    if(P.render){ ctx.save(); try{ P.render(ctx,P); }catch(e){ console.error(e); } ctx.restore(); }
  };
  /* tương tác: kéo để di chuyển, lăn chuột hoặc chụm hai ngón để thu phóng */
  const pts=new Map(); let drag=null, pinch=0, moved=0, down=null;
  const pos=e=>{ const r=cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; };
  cv.addEventListener('pointerdown',e=>{ const q=pos(e); pts.set(e.pointerId,q); try{ cv.setPointerCapture(e.pointerId); }catch(_){} moved=0; down=q;
    if(pts.size===1){ const h=P.dragTest?P.dragTest(q[0],q[1]):null; drag=h?{obj:h}:{pan:true,x:q[0],y:q[1]}; } else if(pts.size===2){ const a=Array.from(pts.values()); pinch=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]); drag=null; } });
  cv.addEventListener('pointermove',e=>{ const q=pos(e);
    if(!pts.has(e.pointerId)){ if(P.onHover&&e.pointerType==='mouse') P.onHover(q[0],q[1]); return; }
    const old=pts.get(e.pointerId); pts.set(e.pointerId,q); moved+=Math.abs(q[0]-old[0])+Math.abs(q[1]-old[1]);
    if(pts.size===2){ const a=Array.from(pts.values()), d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]); if(pinch>0&&d>0){ P.zoom(pinch/d,(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2); } pinch=d; return; }
    if(!drag) return;
    if(drag.obj){ drag.obj.move(P.ux(q[0]),P.uy(q[1])); return; }
    const dx=(q[0]-drag.x)/P.W*(P.v.x1-P.v.x0), dy=(q[1]-drag.y)/P.H*(P.v.y1-P.v.y0); P.v={x0:P.v.x0-dx,x1:P.v.x1-dx,y0:P.v.y0+dy,y1:P.v.y1+dy}; drag.x=q[0]; drag.y=q[1]; P.draw(); fire(); });
  const up=e=>{ if(!pts.has(e.pointerId)) return; const q=pts.get(e.pointerId); pts.delete(e.pointerId); if(pts.size<2) pinch=0; if(pts.size===0){ if(moved<6&&P.onTap&&!(drag&&drag.obj)) P.onTap(q[0],q[1]); drag=null; } };
  cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',e=>{ pts.delete(e.pointerId); drag=null; pinch=0; });
  cv.addEventListener('pointerleave',()=>{ if(P.onHover) P.onHover(null,null); });
  cv.addEventListener('wheel',e=>{ e.preventDefault(); const q=pos(e); P.zoom(e.deltaY>0?1.15:1/1.15,q[0],q[1]); },{passive:false});
  if(GDM){ const d0=P.draw; P.draw=()=>{ P.labs=[]; try{ d0(); }finally{ gLabFlush(ctx,P); } }; }
  if(typeof ResizeObserver!=='undefined') new ResizeObserver(()=>P.draw()).observe(cv); else window.addEventListener('resize',()=>P.draw());
  return P;
}
/* ----- nét vẽ ----- */
function gStrokeFn(ctx,P,f,color,w,dash){
  ctx.strokeStyle=color; ctx.lineWidth=w; ctx.setLineDash(dash||[]); ctx.lineJoin='round'; ctx.beginPath();
  const W=P.W, H=P.H, dx=(P.v.x1-P.v.x0)/W, span=P.v.y1-P.v.y0; let pen=false, pY=0, py=0;
  for(let i=0;i<=W;i++){ const x=P.v.x0+i*dx, y=f(x); if(!(typeof y==='number'&&isFinite(y))){ pen=false; continue; } const Y=P.Y(y);
    if(pen&&Math.abs(Y-pY)>H*0.5){ const ym=f(x-dx/2), Ym=P.Y(ym); if(!isFinite(ym)||(Ym-pY)*(Y-Ym)<0||(y*py<0&&Math.abs(y)+Math.abs(py)>200*span)) pen=false; }
    const Yc=Y<-H?-H:Y>2*H?2*H:Y; if(pen) ctx.lineTo(i,Yc); else ctx.moveTo(i,Yc); pen=true; pY=Y; py=y; }
  ctx.stroke(); ctx.setLineDash([]);
}
function gStrokeParam(ctx,P,fx,fy,t0,t1,color,w,dash,cond){
  ctx.strokeStyle=color; ctx.lineWidth=w; ctx.setLineDash(dash||[]); ctx.lineJoin='round'; ctx.beginPath(); const N=2000, lim=Math.max(P.W,P.H)*1.5; let pen=false, pX=0, pY=0;
  for(let k=0;k<=N;k++){ const t=t0+(t1-t0)*k/N; if(cond&&!cond(0,0,t)){ pen=false; continue; } const x=fx(t), y=fy(t); if(!isFinite(x)||!isFinite(y)){ pen=false; continue; } let X=P.X(x), Y=P.Y(y); if(pen&&Math.hypot(X-pX,Y-pY)>lim) pen=false;
    X=Math.max(-2*P.W,Math.min(3*P.W,X)); Y=Math.max(-2*P.H,Math.min(3*P.H,Y)); if(pen) ctx.lineTo(X,Y); else ctx.moveTo(X,Y); pen=true; pX=X; pY=Y; }
  ctx.stroke(); ctx.setLineDash([]);
}
function gContour(ctx,P,F,color,w,dashed,cond){
  const v=P.v, nx=Math.min(260,Math.max(120,Math.round(P.W/3))), ny=Math.min(200,Math.max(90,Math.round(P.H/3))), dx=(v.x1-v.x0)/nx, dy=(v.y1-v.y0)/ny; let prev=new Float64Array(nx+1), cur=new Float64Array(nx+1);
  ctx.strokeStyle=color; ctx.lineWidth=w; ctx.lineCap='round'; ctx.beginPath();
  for(let i=0;i<=nx;i++) prev[i]=F(v.x0+i*dx,v.y0,0);
  for(let j=1;j<=ny;j++){ const y1=v.y0+j*dy, y0=y1-dy; for(let i=0;i<=nx;i++) cur[i]=F(v.x0+i*dx,y1,0);
    for(let i=0;i<nx;i++){ const a=prev[i], b=prev[i+1], c=cur[i+1], d=cur[i]; if(!(isFinite(a)&&isFinite(b)&&isFinite(c)&&isFinite(d))) continue; if(Math.max(Math.abs(a),Math.abs(b),Math.abs(c),Math.abs(d))>1e7) continue;
      if(dashed&&((i>>2)+(j>>2))%2) continue; const x0=v.x0+i*dx, x1=x0+dx, p=[];
      if((a<0)!==(b<0)) p.push(x0+dx*a/(a-b),y0); if((b<0)!==(c<0)) p.push(x1,y0+dy*b/(b-c)); if((d<0)!==(c<0)) p.push(x0+dx*d/(d-c),y1); if((a<0)!==(d<0)) p.push(x0,y0+dy*a/(a-d));
      if(cond&&p.length>=4&&!cond((p[0]+p[2])/2,(p[1]+p[3])/2,0)) continue;
      if(p.length>=4){ ctx.moveTo(P.X(p[0]),P.Y(p[1])); ctx.lineTo(P.X(p[2]),P.Y(p[3])); } if(p.length===8){ ctx.moveTo(P.X(p[4]),P.Y(p[5])); ctx.lineTo(P.X(p[6]),P.Y(p[7])); } }
    const t=prev; prev=cur; cur=t; }
  ctx.stroke();
}
const GLF='13px "STIX Two Text","Noto Serif",Cambria,serif';
function gLabel(ctx,P,X,Y,text,color){ if(!text) return; if(!GDM){ ctx.font='13px "Noto Serif",Cambria,serif'; const w=ctx.measureText(text).width; let x=X+8, y=Y-9; if(x+w>P.W-4) x=X-8-w; if(y<12) y=Y+16; ctx.textAlign='left'; ctx.textBaseline='alphabetic'; ctx.lineWidth=4; ctx.lineJoin='round'; ctx.strokeStyle=cssv('--paper'); ctx.strokeText(text,x,y); ctx.fillStyle=color||cssv('--ink'); ctx.fillText(text,x,y); return; } ctx.font=GLF; const w=ctx.measureText(text).width; if(P.labs){ P.labs.push({X:X,Y:Y,t:text,w:w,c:color||cssv('--ink')}); return; } gLabPut(ctx,X+8,Y-9,text,color); }
function gLabPut(ctx,x,y,text,color){ ctx.font=GLF; ctx.textAlign='left'; ctx.textBaseline='alphabetic'; ctx.lineWidth=4; ctx.lineJoin='round'; ctx.strokeStyle=cssv('--paper'); ctx.strokeText(text,x,y); ctx.fillStyle=color||cssv('--ink'); ctx.fillText(text,x,y); }
function segBox(s,b){ let t0=0,t1=1; const dx=s[2]-s[0], dy=s[3]-s[1]; for(const [p,q] of [[-dx,s[0]-b[0]],[dx,b[2]-s[0]],[-dy,s[1]-b[1]],[dy,b[3]-s[1]]]){ if(p===0){ if(q<0) return false; } else { const r=q/p; if(p<0){ if(r>t1) return false; if(r>t0) t0=r; } else { if(r<t0) return false; if(r<t1) t1=r; } } } return true; }
/* chọn chỗ trống quanh từng điểm: tránh nhãn khác, điểm khác, đường cong và trục */
function gLabFlush(ctx,P){ const L=P.labs; P.labs=null; if(!L||!L.length) return; const box=[], fs=P.curves?P.curves():[], ov=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3], ox=P.X(0), oy=P.Y(0);
  L.sort((a,b)=>a.X-b.X); L.forEach(o=>{ let best=null; const w=o.w, C=[[8,-9],[-8-w,-9],[8,18],[-8-w,18],[-w/2,-13],[-w/2,24],[8,-24],[-8-w,-24],[8,34],[-8-w,34],[-w/2,-29],[-w/2,40],[11,4],[-11-w,4]], SG=P.segs||[];
    C.forEach((c,k)=>{ const x=o.X+c[0], y=o.Y+c[1], b=[x-2,y-12,x+w+2,y+4]; let s=k*0.7; if(b[0]<2||b[2]>P.W-2||b[1]<2||b[3]>P.H-2) s+=40; box.forEach(q=>{ if(ov(b,q)) s+=30; }); L.forEach(q=>{ if(q!==o&&q.X>b[0]-4&&q.X<b[2]+4&&q.Y>b[1]-4&&q.Y<b[3]+4) s+=14; });
      if(P.axes&&((oy>b[1]&&oy<b[3])||(ox>b[0]&&ox<b[2]))) s+=3; let hit=0; fs.forEach(f=>{ for(let i=0;i<=6;i++){ const Y=P.Y(f(P.ux(x+w*i/6))); if(Y>b[1]&&Y<b[3]) hit++; } }); s+=Math.min(9,hit*2.2); SG.forEach(e=>{ if(segBox(e,b)) s+=3; }); if(!best||s<best.s) best={s:s,x:x,y:y,b:b}; });
    box.push(best.b); gLabPut(ctx,best.x,best.y,o.t,o.c); }); }
function gDot(ctx,P,x,y,color,label,hollow,r){ const X=P.X(x), Y=P.Y(y); if(X<-20||X>P.W+20||Y<-20||Y>P.H+20) return; ctx.beginPath(); ctx.arc(X,Y,r||4,0,7); ctx.fillStyle=hollow?cssv('--paper'):color; ctx.fill(); ctx.lineWidth=hollow?1.6:1.5; ctx.strokeStyle=hollow?color:cssv('--paper'); ctx.stroke(); gLabel(ctx,P,X,Y,label,cssv('--ink')); }
/* ----- phân loại và biên dịch từng dòng ----- */
const GV=['x','y','t','theta'], POPT={calls:['f1','f2','f3','f4','f5','f6','f7','f8','df1','df2','df3','df4','df5','df6','df7','df8']};
function gFn(ast){
  const inl=inlineDefs(ast); (function chk(a){ if(a.t==='c'){ if(/^d?f[1-8]$/.test(a.n)&&!defs.f[a.n]) throw uerr('Hàm '+a.n.replace(/^d/,'')+(a.n[0]==='d'?'′':'')+' phải được nhập ở một dòng phía trên và có đạo hàm tính được.'); a.a.forEach(chk); } else if(a.t==='b'||a.t==='r'){ chk(a.l); chk(a.r); } else if(a.t==='neg') chk(a.e); else if(a.t==='l') a.a.forEach(chk); })(inl);
  const ps=Array.from(freeVars(inl)).filter(n=>GV.indexOf(n)<0); ps.forEach(n=>{ if(!gpar[n]) gpar[n]={v:1,min:-5,max:5,step:0.1}; gpar[n].used=true; });
  const f=compileF(inl,GV.concat(ps)), A=new Array(4+ps.length).fill(0);
  return (x,y,t)=>{ A[0]=x; A[1]=y; A[2]=t; A[3]=t; for(let i=0;i<ps.length;i++) A[4+i]=gpar[ps[i]].v; const r=f(A); return typeof r==='number'&&isFinite(r)?r:NaN; };
}
function gCond(ast){
  if(ast.t!=='r') throw uerr('Điều kiện phải có dạng như x > 0 hoặc -1 < x < 2.');
  if(ast.op==='and'){ const a=gCond(ast.l), b=gCond(ast.r); return (x,y,t)=>a(x,y,t)&&b(x,y,t); }
  const l=gFn(ast.l), r=gFn(ast.r), op=ast.op; return (x,y,t)=>{ const p=l(x,y,t), q=r(x,y,t); return op==='<'?p<q:op==='>'?p>q:op==='<='?p<=q:op==='>='?p>=q:op==='='?Math.abs(p-q)<1e-9:p!==q; };
}
function gDiff(a){ /* thay diff(f, x[, n]) bằng đạo hàm đã tính */
  switch(a.t){ case 'neg': return Ng(gDiff(a.e)); case 'b': return Nb(a.op,gDiff(a.l),gDiff(a.r)); case 'r': return Nr(a.op,gDiff(a.l),gDiff(a.r)); case 'l': { const r=Nl(a.a.map(gDiff)); if(a.vec) r.vec=true; return r; }
    case 'c': { const ar=a.a.map(gDiff); if(a.n==='diff'&&ar.length){ const v=ar[1]&&ar[1].t==='v'?ar[1].n:'x', n=ar[2]?Number(toI(ev(ar[2],{}))):1; return derive(inlineDefs(ar[0]),v,n); } return Nc(a.n,ar); } }
  return a;
}
function gFamily(a){ /* họ đồ thị: {1, 2, 3}x^2 */
  let list=null; (function find(u){ if(list) return; if(u.t==='l'&&!u.vec){ list=u; return; } if(u.t==='b'||u.t==='r'){ find(u.l); find(u.r); } else if(u.t==='neg') find(u.e); else if(u.t==='c') u.a.forEach(find); })(a);
  if(!list) return [a]; if(!list.a.length||list.a.length>8) throw uerr('Họ đồ thị cần từ 1 đến 8 giá trị trong ngoặc nhọn.');
  const rep=(u,k)=>u===list?list.a[k]:u.t==='b'?Nb(u.op,rep(u.l,k),rep(u.r,k)):u.t==='neg'?Ng(rep(u.e,k)):u.t==='c'?Nc(u.n,u.a.map(z=>rep(z,k))):u;
  return list.a.map((_,k)=>rep(a,k));
}
function conicInfo(ast){ /* nhận dạng đường tròn và ba đường conic dạng chính tắc (không có số hạng xy) */
  let p=null; try{ p=polyOf(inlineDefs(Nb('-',ast.l,ast.r))); }catch(e){ return null; } if(!p||pdeg(p)!==2) return null; const vs=pvars(p); if(vs.some(v=>v!=='x'&&v!=='y')) return null;
  const co=k=>(p.get(k)||{c:Q0}).c, A=co('x^2'), C=co('y^2'), B=co('x*y'), D=co('x'), E=co('y'), F=co(''); if(B.n!==0n) return null;
  const M=q=>MATH(mml(valAST(q))), pt=(nm,x,y)=>MATH(mrow(mi(nm),mpar(mml(valAST(x))+mo(';')+mml(valAST(y))))), out={pts:[],lines:[],fns:[]}, two=qm(2), four=qm(4);
  const mark=(x,y,l)=>out.pts.push({x:toF(x),y:toF(y),l:l});
  if(A.n!==0n&&C.n!==0n){ const h=qneg(qdiv(D,qmul(two,A))), k=qneg(qdiv(E,qmul(two,C))), G=qsub(qadd(qmul(A,qmul(h,h)),qmul(C,qmul(k,k))),F); if(G.n===0n) return null; const a2=qdiv(G,A), b2=qdiv(G,C);
    if(qcmp(A,C)===0){ if(a2.n<0n) return {html:'Phương trình không có điểm nào thỏa mãn.',pts:[],lines:[],fns:[]}; mark(h,k,'I'); out.html='Đường tròn tâm '+pt('I',h,k)+', bán kính '+MATH(mrow(mi('R'),mo('='),mml(valAST(sqrtV(a2)))))+'.'; return out; }
    if(a2.n>0n&&b2.n>0n){ const horiz=qcmp(a2,b2)>0, big=horiz?a2:b2, small=horiz?b2:a2, c2=qsub(big,small), c=sqrtV(c2), cf=toF(c); mark(h,k,'I');
      if(horiz){ mark(toF(h)-cf,k,'F₁'); mark(toF(h)+cf,k,'F₂'); } else { mark(h,toF(k)-cf,'F₁'); mark(h,toF(k)+cf,'F₂'); }
      out.html='Elip tâm '+pt('I',h,k)+', bán trục lớn '+MATH(mrow(mi('a'),mo('='),mml(valAST(sqrtV(big)))))+', bán trục bé '+MATH(mrow(mi('b'),mo('='),mml(valAST(sqrtV(small)))))+', tiêu cự '+MATH(mrow(mn('2'),mi('c'),mo('='),mml(valAST(cleanF(2*cf)))))+', trục lớn '+(horiz?'nằm ngang.':'thẳng đứng.'); return out; }
    if(a2.n*b2.n<0n){ const horiz=a2.n>0n, ta=horiz?a2:b2, tb=qabs(horiz?b2:a2), cf=Math.sqrt(toF(ta)+toF(tb)), hf=toF(h), kf=toF(k), sl=horiz?Math.sqrt(toF(tb)/toF(ta)):Math.sqrt(toF(ta)/toF(tb)); mark(h,k,'I');
      if(horiz){ mark(hf-cf,kf,'F₁'); mark(hf+cf,kf,'F₂'); } else { mark(hf,kf-cf,'F₁'); mark(hf,kf+cf,'F₂'); }
      out.fns.push(x=>kf+sl*(x-hf),x=>kf-sl*(x-hf));
      out.html='Hypebol tâm '+pt('I',h,k)+', '+MATH(mrow(mi('a'),mo('='),mml(valAST(sqrtV(ta)))))+', '+MATH(mrow(mi('b'),mo('='),mml(valAST(sqrtV(tb)))))+', tiêu cự '+MATH(mrow(mn('2'),mi('c'),mo('='),mml(valAST(cleanF(2*cf)))))+'; hai tiệm cận vẽ nét đứt.'; return out; }
    return null; }
  if(C.n!==0n&&A.n===0n&&D.n!==0n){ const k=qneg(qdiv(E,qmul(two,C))), h=qdiv(qsub(qmul(C,qmul(k,k)),F),D), tp=qneg(qdiv(D,C)), half=qdiv(tp,four); mark(h,k,'S'); mark(qadd(h,half),k,'F'); out.lines.push({x:toF(qsub(h,half))});
    out.html='Parabol đỉnh '+pt('S',h,k)+', tiêu điểm '+pt('F',qadd(h,half),k)+', đường chuẩn '+MATH(mrow(mi('x'),mo('='),mml(valAST(qsub(h,half)))))+', tham số tiêu '+MATH(mrow(mi('p'),mo('='),mml(valAST(qabs(qdiv(tp,two))))))+'.'; return out; }
  if(A.n!==0n&&C.n===0n&&E.n!==0n){ const h=qneg(qdiv(D,qmul(two,A))), k=qdiv(qsub(qmul(A,qmul(h,h)),F),E), tp=qneg(qdiv(E,A)), half=qdiv(tp,four), yd=toF(qsub(k,half)); mark(h,k,'S'); mark(h,qadd(k,half),'F'); out.fns.push(()=>yd);
    out.html='Parabol đỉnh '+pt('S',h,k)+', tiêu điểm '+pt('F',h,qadd(k,half))+', đường chuẩn '+MATH(mrow(mi('y'),mo('='),mml(valAST(qsub(k,half)))))+'.'; return out; }
  return null;
}
function gClassify(f,i){
  let s=String(f.expr).trim(), m; if(!s) throw uerr('Chưa nhập biểu thức.');
  { const c=s.match(/(^|[^a-zA-Z])(integral|integrate|lim|limAbove|limBelow|solve|sum|product|factor|expand|simplify|extremum|asymptote|tangentLine|normalLine|fMin|fMax|inflection|arcLen)\s*\(/); if(c) throw uerr('Thẻ Đồ thị không vẽ được lệnh '+c[2]+'(…). Hãy tính ở thẻ Tính toán rồi nhập kết quả vào đây.'); }
  s=s.replace(/θ/g,'theta').replace(/\b(f[1-8])\s*'\s*\(/g,'d$1(');
  let condSrc=null;
  if((m=s.match(/^(.*\S)\s*\{([^{}]*[<>][^{}]*)\}\s*$/))){ s=m[1]; condSrc=m[2]; }
  else if((m=s.match(/^(.*[^|\s])\s*\|\s*([^|]*[<>][^|]*)$/))&&(m[1].split('|').length-1)%2===0&&/^\s*[-\w(.]/.test(m[2])){ s=m[1]; condSrc=m[2]; }
  const condAst=condSrc?parse(condSrc,POPT):null; f.cond=condAst?gCond(condAst):null;
  const tRange=()=>{ let t0=0, t1=angDeg?360:2*Math.PI; if(condAst&&condAst.t==='r'&&condAst.op==='and'){ try{ t0=toF(ev(condAst.l.l,{})); t1=toF(ev(condAst.r.r,{})); f.cond=null; }catch(e){} } return [t0,t1]; };
  let name=null; if((m=s.match(/^([A-Z][0-9]?)\s*=\s*(\(.*\))$/))){ name=m[1]; s=m[2]; }
  if((m=s.match(/^[A-Za-z][0-9]?\s*\(\s*x\s*\)\s*=(.+)$/))&&!/^(sin|cos|tan|cot|ln|log)/i.test(s)) s=m[1].trim();
  if((m=s.match(/^r\s*=\s*(.+)$/))){ const a=gDiff(parse(m[1],POPT)), fv=freeVars(inlineDefs(a)); if(!fv.has('x')&&!fv.has('y')){ const r=gFn(a), tr=tRange(); f.kind='polar'; f.par={fx:t=>r(0,0,t)*Math.cos(rad(t)),fy:t=>r(0,0,t)*Math.sin(rad(t)),t0:tr[0],t1:tr[1]}; f.note='Đường cong trong tọa độ cực, góc chạy từ '+fmt(tr[0],2)+' đến '+fmt(tr[1],2)+'. Thêm {0 < t < 4pi} để đổi khoảng.'; return; } }
  const ast=gDiff(parse(s,POPT));
  { let fac=false; mapA(ast,a=>{ if(a.t==='c'&&/^(fact|factorial|nCr|nPr)$/.test(a.n)&&Array.from(freeVars(a)).some(n=>n==='x'||n==='y')) fac=true; return null; }); if(fac) throw uerr('Giai thừa chỉ xác định với số tự nhiên nên không có đường đồ thị. Hãy dùng thẻ Dãy số để vẽ các điểm rời.'); }
  const setFn=a=>{ const fam=gFamily(a), fs=fam.map(u=>{ const g=gFn(u); return x=>g(x,0,0); }), c=f.cond; f.kind='fn'; f.ast0=fam[0]; f.fam=c?fs.map(g=>(x=>c(x,0,0)?g(x):NaN)):fs; f.fn=f.fam[0]; if(fam.length>1) f.note='Họ gồm '+fam.length+' đồ thị; phần phân tích dùng đồ thị đầu tiên.'; };
  if(ast.t==='l'){
    if(ast.vec&&ast.a.length===2){ const fv=freeVars(inlineDefs(ast));
      if(fv.has('t')||fv.has('theta')){ const gx=gFn(ast.a[0]), gy=gFn(ast.a[1]), tr=tRange(); f.kind='param'; f.par={fx:t=>gx(0,0,t),fy:t=>gy(0,0,t),t0:tr[0],t1:tr[1]}; f.note='Đường cong tham số, t chạy từ '+fmt(tr[0],2)+' đến '+fmt(tr[1],2)+'. Thêm {0 < t < 10} để đổi khoảng.'; return; }
      const gx=gFn(ast.a[0]), gy=gFn(ast.a[1]); f.kind='pt'; f.pts=[{fx:()=>gx(0,0,0),fy:()=>gy(0,0,0),name:name||''}]; return; }
    if(ast.a.length&&ast.a.every(q=>q.t==='l'&&q.a.length===2)){ f.kind='pt'; f.pts=ast.a.map(q=>{ const gx=gFn(q.a[0]), gy=gFn(q.a[1]); return {fx:()=>gx(0,0,0),fy:()=>gy(0,0,0),name:''}; }); return; }
    throw uerr('Danh sách này không vẽ được. Điểm viết (1, 2); họ đồ thị viết {1, 2, 3}x^2.');
  }
  if(ast.t==='r'){
    if(ast.op==='and'){ const o1=ast.l.op, o2=ast.r.op; if(!/^(<|<=)$/.test(o1)||!/^(<|<=)$/.test(o2)) throw uerr('Bất phương trình kép viết theo chiều tăng, ví dụ -1 < x < 2.');
      const g1=gFn(Nb('-',ast.l.l,ast.l.r)), g2=gFn(Nb('-',ast.r.l,ast.r.r)), s1=o1==='<', s2=o2==='<', c=f.cond; f.kind='ineq'; f.strict=s1||s2; f.F=(x,y,t)=>Math.max(g1(x,y,t),g2(x,y,t));
      f.test=(x,y)=>{ if(c&&!c(x,y,0)) return false; const u=g1(x,y,0), w=g2(x,y,0); return isFinite(u)&&isFinite(w)&&(s1?u<0:u<=0)&&(s2?w<0:w<=0); }; f.bf=null; f.note='Miền nằm giữa hai đường biên.'; return; }
    const inl=inlineDefs(Nb('-',ast.l,ast.r)), fv=freeVars(inl);
    if(/^(<|>|<=|>=)$/.test(ast.op)){ const F=gFn(Nb('-',ast.l,ast.r)), less=ast.op[0]==='<', strict=ast.op.length===1, hasY=fv.has('y'), c=f.cond; f.kind='ineq'; f.F=F; f.strict=strict;
      f.test=(x,y)=>{ if(c&&!c(x,y,0)) return false; const v=F(x,y,0); return isFinite(v)&&(less?(strict?v<0:v<=0):(strict?v>0:v>=0)); }; f.bf=boundaryFn({F:(x,y)=>F(x,y,0),hasY:hasY});
      let note=''; if(!hasY&&!Array.from(fv).some(n=>n!=='x')){ try{ const r=ineqSet([ast],'x'); note='Tập nghiệm: '+MATH(mrow(mi('S'),mo('='),setML(r)))+'. '; }catch(e){} }
      f.note=note+'Đường biên '+(strict?'nét đứt (không lấy biên).':'nét liền (lấy cả biên).'); return; }
    if(ast.op!=='=') throw uerr('Dấu này không vẽ được.');
    if(ast.l.t==='v'&&ast.l.n==='y'&&!freeVars(inlineDefs(ast.r)).has('y')){ setFn(ast.r); return; }
    const F=gFn(Nb('-',ast.l,ast.r)); f.kind='imp'; f.F=F; const ci=conicInfo(ast); if(ci){ f.conic=ci; f.note=ci.html; } return;
  }
  if(freeVars(inlineDefs(ast)).has('y')) throw uerr('Biểu thức có cả x và y: hãy viết thành phương trình, ví dụ x^2+y^2=25.');
  setFn(ast);
}
function addFunc(expr){ if(funcs.length>=MAXF) funcs.pop(); funcs.push({expr:expr}); an.fi=funcs.length-1; renderF(); redraw(); }
function renderF(){
  const box=$('#flist'); box.innerHTML='';
  funcs.forEach((f,i)=>{
    if(f.ci===undefined) f.ci=GCOL.findIndex((c,k)=>!funcs.some(g=>g!==f&&g.ci===k)); if(f.ci<0) f.ci=i%8; if(f.vis===undefined) f.vis=true;
    const r=document.createElement('div'); r.className='group';
    r.innerHTML='<div class="frow"><button class="dot dotb" style="background:'+GCOL[f.ci]+'" title="Đổi màu" aria-label="Đổi màu dòng '+(i+1)+'"></button><span class="nm"></span><input type="text" class="grow" id="fin'+i+'" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Biểu thức '+(i+1)+'"><label class="eye" title="Hiện hoặc ẩn"><input type="checkbox"'+(f.vis?' checked':'')+' aria-label="Hiện dòng '+(i+1)+'"></label><button class="x" aria-label="Xóa dòng '+(i+1)+'">×</button></div><span class="err" hidden></span><span class="hint fnote" hidden></span>';
    const inp=r.querySelector('input[type=text]'); inp.value=f.expr; inp.placeholder=f.want==='ineq'?'Nhập bất phương trình, ví dụ y > x^2-3':'Nhập hàm số, ví dụ x^2-2x';
    inp.addEventListener('change',()=>{ f.expr=inp.value; redraw(); });
    inp.addEventListener('keydown',e=>{ if(e.key==='Enter'){ f.expr=inp.value; redraw(); } });
    r.querySelector('.dotb').addEventListener('click',e=>{ f.ci=(f.ci+1)%8; e.target.style.background=GCOL[f.ci]; redraw(); });
    r.querySelector('.eye input').addEventListener('change',e=>{ f.vis=e.target.checked; redraw(); });
    r.querySelector('.x').addEventListener('click',()=>{ funcs.splice(i,1); if(an.fi>=funcs.length) an.fi=0; renderF(); redraw(); });
    f.errEl=r.querySelector('.err'); f.noteEl=r.querySelector('.fnote'); f.nmEl=r.querySelector('.nm'); box.appendChild(r);
  });
  const full=funcs.length>=MAXF; ['#fAdd','#qAdd','#gTpl'].forEach(s=>{ const el=$(s); el.disabled=full; el.setAttribute('aria-disabled',String(full)); });
  let tip=$('#fMax'); if(!tip){ tip=document.createElement('p'); tip.id='fMax'; tip.className='hint'; $('#fAdd').closest('.row').insertAdjacentElement('afterend',tip); } tip.hidden=!full; tip.textContent=full?'Đã đủ '+MAXF+' dòng (tối đa '+MAXF+'). Xóa bớt một dòng để thêm dòng mới.':'';
}
/* x, y, t, theta luôn là biến của đồ thị, kể cả khi thẻ Tính toán đang gán x := 5 */
function redraw(){ freeKeep={x:1,y:1,t:1,theta:1}; try{ redraw0(); }finally{ freeKeep=null; } }
function redraw0(){ if(window.TPDE) TPDE.changed('graph');
  Object.keys(defs.f).forEach(k=>{ if(defs.f[k].auto) delete defs.f[k]; }); Object.keys(gpar).forEach(k=>{ gpar[k].used=false; });
  funcs.forEach((f,i)=>{
    f.kind=null; f.fn=null; f.fam=null; f.F=null; f.test=null; f.par=null; f.pts=null; f.conic=null; f.note=''; f.cond=null; f.bf=null; let err='';
    const blank=!String(f.expr).trim();
    try{ if(!blank) gClassify(f,i); if(f.kind==='fn'){ const body=inlineDefs(f.ast0); defs.f['f'+(i+1)]={params:['x'],body:body,auto:true}; try{ defs.f['df'+(i+1)]={params:['x'],body:derive(body,'x',1),auto:true}; }catch(e){} } }
    catch(e){ f.kind=null; err=e&&(e.user||e.free)?(e.free?'Biến '+e.free+' chưa có giá trị.':e.message):'Không đọc được biểu thức.'; if(!(e&&(e.user||e.free))) console.error(e); }
    if(f.nmEl) f.nmEl.innerHTML=f.kind==='fn'||(blank&&f.want!=='ineq')?'<i>f</i>'+SUBS[i]+'(<i>x</i>) =':'<i>('+(i+1)+')</i>';
    if(f.errEl){ f.errEl.textContent=err; f.errEl.hidden=!err; } if(f.noteEl){ f.noteEl.innerHTML=f.note||''; f.noteEl.hidden=!f.note; }
  });
  Object.keys(gpar).forEach(k=>{ if(!gpar[k].used){ if(gpar[k].timer) clearInterval(gpar[k].timer); delete gpar[k]; } });
  renderParams(); anSel(); anShell(); gRefresh();
}
function gRefresh(){ gSpecial(); anRun(); if(pl){ pl.curves=()=>funcs.filter(f=>f.kind==='fn'&&f.vis!==false&&f.fn).map(f=>f.fn); pl.draw(); } }
/* ----- tham số trượt ----- */
function renderParams(){
  const names=Object.keys(gpar).sort(), sig=names.join(','), box=$('#gpBox'); box.hidden=!names.length; if(sig===gpSig) return; gpSig=sig; const list=$('#gpList'); list.innerHTML='';
  names.forEach(n=>{ const p=gpar[n], r=document.createElement('div'); r.className='prow';
    r.innerHTML='<span class="nm"><i>'+esc(n)+'</i> =</span><input type="number" class="num pv" step="any" value="'+p.v+'" aria-label="Giá trị '+esc(n)+'"><input type="range" class="grow" min="'+p.min+'" max="'+p.max+'" step="'+p.step+'" value="'+p.v+'" aria-label="Thanh trượt '+esc(n)+'"><button class="btn key play" aria-label="Tự chạy '+esc(n)+'">▶</button><span class="rng"><input type="number" class="num" step="any" value="'+p.min+'" aria-label="Nhỏ nhất"><span>đến</span><input type="number" class="num" step="any" value="'+p.max+'" aria-label="Lớn nhất"></span>';
    const pv=r.querySelector('.pv'), rg=r.querySelector('input[type=range]'), play=r.querySelector('.play'), lim=r.querySelectorAll('.rng input'); let at=null;
    const set=(v,src)=>{ p.v=v; if(src!==pv) pv.value=+v.toFixed(4); if(src!==rg) rg.value=v; if(pl) pl.draw(); clearTimeout(at); at=setTimeout(()=>{ gSpecial(); anRun(); if(pl) pl.draw(); },180); };
    rg.addEventListener('input',()=>set(parseFloat(rg.value),rg)); pv.addEventListener('input',()=>{ const v=parseFloat(pv.value); if(isFinite(v)) set(v,pv); });
    lim[0].addEventListener('change',()=>{ const v=parseFloat(lim[0].value); if(isFinite(v)&&v<p.max){ p.min=v; rg.min=v; } }); lim[1].addEventListener('change',()=>{ const v=parseFloat(lim[1].value); if(isFinite(v)&&v>p.min){ p.max=v; rg.max=v; } });
    play.addEventListener('click',()=>{ if(p.timer){ clearInterval(p.timer); p.timer=null; play.textContent='▶'; return; } play.textContent='■'; let dir=1; p.timer=setInterval(()=>{ let v=p.v+dir*(p.max-p.min)/120; if(v>=p.max){ v=p.max; dir=-1; } if(v<=p.min){ v=p.min; dir=1; } set(v,null); },50); });
    list.appendChild(r); });
}
/* ----- điểm đặc biệt tự động, dò đồ thị, ghim điểm ----- */
function viewX(){ return pl?[pl.v.x0,pl.v.x1]:[-6,6]; }
function gSpecial(){
  spts=[]; if(!gset.spec) return; const vx=viewX(), fs=funcs.filter(f=>f.kind==='fn'&&f.vis&&f.fn);
  fs.forEach(f=>{ try{ const st=study(f.fn,vx[0],vx[1]); st.zeros.forEach(x=>spts.push({x:x,y:0,k:'Giao với trục hoành'})); st.ext.forEach(e=>spts.push({x:e.x,y:e.y,k:e.k==='max'?'Cực đại':'Cực tiểu'})); const y0=f.fn(0); if(isFinite(y0)&&vx[0]<=0&&vx[1]>=0) spts.push({x:0,y:y0,k:'Giao với trục tung'}); }catch(e){} });
  for(let p=0;p<fs.length;p++) for(let q=p+1;q<fs.length;q++){ try{ roots(x=>fs[p].fn(x)-fs[q].fn(x),vx[0],vx[1]).forEach(x=>spts.push({x:x,y:fs[p].fn(x),k:'Giao điểm'})); }catch(e){} }
  if(spts.length>80) spts.length=80;
}
function gHover(px,py){
  const rd=$('#gRead'); gHit=null;
  if(px!==null&&gset.trace&&pl){ let best=null;
    spts.concat(pins).forEach(s=>{ const d=Math.hypot(pl.X(s.x)-px,pl.Y(s.y)-py); if(d<10&&(!best||d<best.d)) best={d:d,x:s.x,y:s.y,k:s.k||'Điểm đã ghim',snap:true}; });
    if(!best){ const x=pl.ux(px); funcs.forEach((f,i)=>{ if(f.kind!=='fn'||!f.vis) return; (f.fam||[f.fn]).forEach(g=>{ const y=g(x); if(!isFinite(y)) return; const d=Math.abs(pl.Y(y)-py); if(d<36&&(!best||d<best.d)) best={d:d,x:x,y:y,k:'f'+SUBS[i],c:GCOL[f.ci]}; }); }); }
    gHit=best; }
  if(rd) rd.textContent=gHit?gHit.k+':  ('+fmt(gHit.x,4)+' ; '+fmt(gHit.y,4)+')'+(gHit.snap?'':'   (bấm để ghim điểm này)'):(px!==null&&pl?'Con trỏ:  ('+fmt(pl.ux(px),3)+' ; '+fmt(pl.uy(py),3)+')':'Kéo để di chuyển, lăn chuột hoặc chụm hai ngón để thu phóng.');
  if(pl) pl.draw();
}
function gTap(px,py){
  const k=pins.findIndex(s=>Math.hypot(pl.X(s.x)-px,pl.Y(s.y)-py)<10); if(k>=0){ pins.splice(k,1); gHover(px,py); return; }
  if(!gset.trace) return; gHover(px,py); if(gHit){ pins.push({x:gHit.x,y:gHit.y}); if(pins.length>30) pins.shift(); $('#gPinClr').hidden=false; pl.draw(); }
}
/* ----- vẽ toàn bộ ----- */
function gRender(ctx,P){
  const bb=[P.v.x0,P.v.y1,P.v.x1,P.v.y0], qs=funcs.filter(f=>f.kind==='ineq'&&f.vis);
  const segs=(r,color,w,alpha)=>{ ctx.strokeStyle=color; ctx.lineWidth=w; ctx.globalAlpha=alpha; ctx.beginPath(); for(let i=0;i<r[0].length;i+=3){ ctx.moveTo(P.X(r[0][i]),P.Y(r[1][i])); ctx.lineTo(P.X(r[0][i+1]),P.Y(r[1][i+1])); } ctx.stroke(); ctx.globalAlpha=1; };
  const fillT=(test,color,alpha)=>{ const r=regionPath(test,bb,Math.round(P.W/4),Math.round(P.H/5)); ctx.fillStyle=color; ctx.globalAlpha=alpha; ctx.beginPath(); for(let i=0;i<r[0].length;i+=6){ const x0=P.X(r[0][i]), x1=P.X(r[0][i+1]), y0=P.Y(r[1][i]), y1=P.Y(r[1][i+2]); ctx.rect(x0,y1,x1-x0+0.6,y0-y1); } ctx.fill(); ctx.globalAlpha=1; };
  if(gset.ineq==='sgk') qs.forEach((f,k)=>segs(hatchPath(f.test,bb,k%2?-1:1,Math.round(P.W/22),170),GCOL[f.ci],1.1,.8));
  else if(qs.length){ if(gset.ineq==='union'||qs.length===1) fillT((x,y)=>qs.some(f=>f.test(x,y)),qs.length===1?GCOL[qs[0].ci]:cssv('--accent'),.22); else { qs.forEach(f=>fillT(f.test,GCOL[f.ci],.1)); fillT((x,y)=>qs.every(f=>f.test(x,y)),cssv('--ink'),.3); } }
  /* miền tô và hình chữ nhật của phần phân tích */
  marks.forEach(m=>{
    if(m.t==='fill'){ ctx.fillStyle=m.c; ctx.globalAlpha=.22; ctx.beginPath(); const N=200; for(let i=0;i<=N;i++){ const x=m.a+(m.b-m.a)*i/N, y=m.f(x); if(i) ctx.lineTo(P.X(x),P.Y(y)); else ctx.moveTo(P.X(x),P.Y(y)); } for(let i=N;i>=0;i--){ const x=m.a+(m.b-m.a)*i/N; ctx.lineTo(P.X(x),P.Y(m.g(x))); } ctx.closePath(); ctx.fill(); ctx.globalAlpha=1; }
    if(m.t==='rs'){ ctx.fillStyle=m.c; ctx.strokeStyle=m.c; ctx.lineWidth=1; m.cells.forEach(c=>{ ctx.beginPath(); ctx.moveTo(P.X(c.x0),P.Y(0)); ctx.lineTo(P.X(c.x0),P.Y(c.y0)); ctx.lineTo(P.X(c.x1),P.Y(c.y1)); ctx.lineTo(P.X(c.x1),P.Y(0)); ctx.closePath(); ctx.globalAlpha=.2; ctx.fill(); ctx.globalAlpha=.9; ctx.stroke(); }); ctx.globalAlpha=1; }
  });
  funcs.forEach(f=>{ if(!f.vis||!f.kind) return; const col=GCOL[f.ci];
    if(f.kind==='ineq'){ if(f.bf) gStrokeFn(ctx,P,f.cond?(x=>{ const y=f.bf(x); return f.cond(x,y,0)?y:NaN; }):f.bf,col,2,f.strict?[7,5]:null); else gContour(ctx,P,f.F,col,2,f.strict,f.cond); }
    if(f.kind==='imp'){ gContour(ctx,P,f.F,col,2.4,false,f.cond); if(f.conic){ f.conic.fns.forEach(g=>gStrokeFn(ctx,P,g,cssv('--muted'),1.2,[6,5])); f.conic.lines.forEach(l=>{ ctx.strokeStyle=cssv('--muted'); ctx.lineWidth=1.2; ctx.setLineDash([6,5]); ctx.beginPath(); ctx.moveTo(P.X(l.x),0); ctx.lineTo(P.X(l.x),P.H); ctx.stroke(); ctx.setLineDash([]); }); f.conic.pts.forEach(p=>gDot(ctx,P,p.x,p.y,col,p.l,false,3.5)); } }
    if(f.kind==='fn') f.fam.forEach((g,k)=>gStrokeFn(ctx,P,g,col,2.4,k?[2,0]:null));
    if(f.kind==='param'||f.kind==='polar') gStrokeParam(ctx,P,f.par.fx,f.par.fy,f.par.t0,f.par.t1,col,2.4,null,f.cond);
    if(f.kind==='pt') f.pts.forEach(p=>{ const x=p.fx(), y=p.fy(); if(isFinite(x)&&isFinite(y)) gDot(ctx,P,x,y,col,(p.name?p.name+' ':'')+'('+fmt(x,2)+' ; '+fmt(y,2)+')',false,4.5); });
  });
  marks.forEach(m=>{
    if(m.t==='fn') gStrokeFn(ctx,P,m.f,m.c,m.w||1.6,m.dash===false?null:[7,5]);
    if(m.t==='par') gStrokeParam(ctx,P,m.fx,m.fy,m.t0,m.t1,m.c,1.6,[7,5]);
    if(m.t==='vl'){ ctx.strokeStyle=m.c; ctx.lineWidth=1.5; ctx.setLineDash([7,5]); ctx.beginPath(); ctx.moveTo(P.X(m.x),0); ctx.lineTo(P.X(m.x),P.H); ctx.stroke(); ctx.setLineDash([]); }
  });
  if(gset.spec) spts.forEach(s=>gDot(ctx,P,s.x,s.y,cssv('--muted'),'',true,3.2));
  marks.forEach(m=>{ if(m.t==='pt') gDot(ctx,P,m.x,m.y,m.c,m.lab,false,4); });
  const T=marks.find(m=>m.t==='T'); if(T){ const f=funcs[an.fi]; if(f&&f.fn){ const x0=an.x0, y0=f.fn(x0), k=cornerAt(f.fn,x0)?NaN:nd1(f.fn,x0); if(isFinite(y0)){ if(an.tan&&isFinite(k)) gStrokeFn(ctx,P,x=>y0+k*(x-x0),GCOL[f.ci],1.6,[7,5]);
      if(an.norm&&isFinite(k)){ if(Math.abs(k)<1e-6){ ctx.strokeStyle=cssv('--muted'); ctx.lineWidth=1.6; ctx.setLineDash([3,4]); ctx.beginPath(); ctx.moveTo(P.X(x0),0); ctx.lineTo(P.X(x0),P.H); ctx.stroke(); ctx.setLineDash([]); } else gStrokeFn(ctx,P,x=>y0-(x-x0)/k,cssv('--muted'),1.6,[3,4]); }
      gDot(ctx,P,x0,y0,GCOL[f.ci],'T',false,6); } } }
  pins.forEach(s=>gDot(ctx,P,s.x,s.y,cssv('--ink'),'('+fmt(s.x,2)+' ; '+fmt(s.y,2)+')',false,3.5));
  if(gHit&&gset.trace){ const X=P.X(gHit.x), Y=P.Y(gHit.y); ctx.strokeStyle=cssv('--muted'); ctx.lineWidth=1; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(X,Y); ctx.lineTo(X,P.Y(0)); ctx.moveTo(X,Y); ctx.lineTo(P.X(0),Y); ctx.stroke(); ctx.setLineDash([]); gDot(ctx,P,gHit.x,gHit.y,gHit.c||cssv('--ink'),'('+fmt(gHit.x,3)+' ; '+fmt(gHit.y,3)+')',!!gHit.snap,5); }
}
/* ----- phân tích ----- */
function curF(){ const f=funcs[an.fi]; return f&&f.kind==='fn'&&f.fn?f:null; }
function anSel(){
  const sel=$('#anF'); if(!curF()){ const k=funcs.findIndex(f=>f.kind==='fn'&&f.fn); an.fi=k<0?0:k; }
  sel.innerHTML=funcs.map((f,i)=>f.kind==='fn'&&f.fn?'<option value="'+i+'"'+(i===an.fi?' selected':'')+'>f'+SUBS[i]+'(x) = '+esc(f.expr)+'</option>':'').join('');
}
function anShell(){
  $$('#anTabs button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.at===an.tab)));
  const c=$('#anCtl'), cb=(id,key,lab,obj)=>'<label><input type="checkbox" id="'+id+'"'+((obj||an)[key]?' checked':'')+'> '+lab+'</label>';
  const view='<p class="hint">Tìm trong vùng đang xem; kết quả tự cập nhật khi bạn di chuyển hoặc thu phóng đồ thị.</p>';
  let h='';
  if(an.tab==='pts') h='<div class="chk">'+cb('ck_zero','zero','Giao với trục hoành',an.show)+cb('ck_yint','yint','Giao với trục tung',an.show)+cb('ck_ext','ext','Cực trị',an.show)+cb('ck_infl','infl','Điểm uốn',an.show)+cb('ck_inter','inter','Giao với đồ thị khác',an.show)+'</div>'+view;
  if(an.tab==='var') h='<div class="chk">'+cb('ck_asym','asym','Vẽ các đường tiệm cận')+'</div>'+view;
  if(an.tab==='at') h='<div class="row"><label class="lab" for="anX0"><i>x</i>₀ =</label><input '+nfA(an.x0)+' id="anX0" class="num"><span class="hint">hoặc kéo điểm T trên đồ thị</span></div><div class="chk">'+cb('ck_tan','tan','Tiếp tuyến')+cb('ck_norm','norm','Pháp tuyến')+'</div><div class="row"><label class="lab" for="anYq">Tìm <i>x</i> để <i>f</i>(<i>x</i>) =</label><input '+nfA(an.yq)+' id="anYq" class="num"></div>';
  if(an.tab==='int') h='<div class="row"><label class="lab" for="anA">Từ <i>a</i> =</label><input '+nfA(an.a)+' id="anA" class="num"><label class="lab" for="anB">đến <i>b</i> =</label><input '+nfA(an.b)+' id="anB" class="num"></div><div class="row"><label class="lab" for="anG">Giới hạn bởi đồ thị và</label><select id="anG"><option value="-1">trục hoành</option>'+funcs.map((f,i)=>f.kind==='fn'&&f.fn&&i!==an.fi?'<option value="'+i+'"'+(i===an.g?' selected':'')+'>đồ thị f'+SUBS[i]+'</option>':'').join('')+'</select></div><div class="chk">'+cb('ck_shade','shade','Tô miền trên đồ thị')+'</div><div class="row"><label class="lab" for="anRs">Tổng tích phân:</label><select id="anRs">'+[['none','không vẽ'],['left','hình chữ nhật, mút trái'],['right','hình chữ nhật, mút phải'],['mid','hình chữ nhật, điểm giữa'],['trap','hình thang']].map(o=>'<option value="'+o[0]+'"'+(an.rs===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select><label class="lab" for="anRn"><i>n</i> =</label><input type="number" id="anRn" class="num" min="1" max="200" step="1" value="'+an.rn+'"></div>';
  if(an.tab==='tf') h='<div class="chk">'+cb('tf_d1','d1','Đạo hàm <i>f</i>′(<i>x</i>)',an.tf)+cb('tf_d2','d2','Đạo hàm cấp hai <i>f</i>″(<i>x</i>)',an.tf)+cb('tf_inv','inv','Đối xứng qua <i>y</i> = <i>x</i> (hàm ngược)',an.tf)+cb('tf_absf','absf','|<i>f</i>(<i>x</i>)|',an.tf)+cb('tf_fabs','fabs','<i>f</i>(|<i>x</i>|)',an.tf)+cb('tf_neg','neg','−<i>f</i>(<i>x</i>)',an.tf)+cb('tf_mir','mir','<i>f</i>(−<i>x</i>)',an.tf)+'</div><p class="hint">Các đồ thị được chọn vẽ bằng nét đứt để so sánh với đồ thị gốc.</p>';
  if(an.tab==='tbl') h='<div class="row"><label class="lab" for="tbA"><i>x</i> từ</label><input '+nfA(an.tA)+' id="tbA" class="num"><label class="lab" for="tbB">đến</label><input '+nfA(an.tB)+' id="tbB" class="num"><label class="lab" for="tbS">bước</label><input '+nfA(an.tS)+' id="tbS" class="num" min="0.01"></div>';
  c.innerHTML=h;
  const on=(id,evn,fn)=>{ const el=$('#'+id); if(el) el.addEventListener(evn,fn); }, run=()=>{ anRun(); if(pl) pl.draw(); };
  ['zero','yint','ext','infl','inter'].forEach(k=>on('ck_'+k,'change',e=>{ an.show[k]=e.target.checked; run(); }));
  ['asym','tan','norm','shade'].forEach(k=>on('ck_'+k,'change',e=>{ an[k]=e.target.checked; run(); }));
  Object.keys(an.tf).forEach(k=>on('tf_'+k,'change',e=>{ an.tf[k]=e.target.checked; run(); }));
  const numIn=(id,key)=>on(id,'input',e=>{ const v=rdA(e.target.value), ok=isFinite(v); e.target.setAttribute('aria-invalid',String(!ok)); if(ok){ an[key]=v; run(); } });
  numIn('anX0','x0'); numIn('anYq','yq'); numIn('anA','a'); numIn('anB','b'); numIn('tbA','tA'); numIn('tbB','tB'); numIn('tbS','tS'); numIn('anRn','rn');
  on('anG','change',e=>{ an.g=+e.target.value; run(); }); on('anRs','change',e=>{ an.rs=e.target.value; run(); });
}
function exactD(f,n){ const k0=freeKeep; freeKeep={x:1,y:1,t:1,theta:1}; try{ return derive(inlineDefs(f.ast0),'x',n); }catch(e){ return null; }finally{ freeKeep=k0; } }
/* ô số của phần phân tích: giao diện mới viết và nhận dấu phẩy thập phân, nhận cả pi/2 */
const nfA=v=>GDM?'type="text" inputmode="decimal" value="'+String(v).replace('.',',')+'"':'type="number" step="any" value="'+v+'"';
const rdA=s=>dimVal3(String(s).replace('−','-'));
const cornerAt=(g,x)=>{ const n=20, h=2e-3*Math.max(1,Math.abs(x)), xs=Array.from({length:n+1},(_,i)=>x+(i-n/2)*h); return cornersOf(g,xs,xs.map(g)).some(c=>Math.abs(c-x)<1e-6*Math.max(1,Math.abs(x))); };
function atText(f,x0){
  const y=f.fn(x0), cr=cornerAt(f.fn,x0), k=cr?NaN:nd1(f.fn,x0), k2=cr?NaN:nd2(f.fn,x0), nm='<i>f</i>'+SUBS[an.fi], L=[];
  if(!isFinite(y)) return '<span>Hàm số không xác định tại <i>x</i>₀ = '+fmt(x0,3)+'.</span>';
  if(cr) return '<span>'+nm+'('+fmt(x0,3)+') = <b>'+fmt(y,4)+'</b></span><span>Hàm số không có đạo hàm tại <i>x</i>₀ = '+fmt(x0,3)+' (đạo hàm trái khác đạo hàm phải).</span>';
  L.push('<span>'+nm+'('+fmt(x0,3)+') = <b>'+fmt(y,4)+'</b></span>','<span>'+nm+'′('+fmt(x0,3)+') = <b>'+fmt(k,4)+'</b> ;  '+nm+'″('+fmt(x0,3)+') = '+fmt(k2,3)+'</span>');
  if(isFinite(k)){ L.push('<span>Tiếp tuyến: '+lin(k,y-k*x0)+'</span>'); L.push('<span>Pháp tuyến: '+(Math.abs(k)<1e-6?'<i>x</i> = '+fmt(x0,4):lin(-1/k,y+x0/k))+'</span>'); }
  return L.join('');
}
function tableHTML(){
  const a=an.tA, b=an.tB, st=Math.abs(an.tS), ok=funcs.map((f,i)=>({f:f,i:i})).filter(o=>o.f.kind==='fn'&&o.f.fn);
  if(!(isFinite(a)&&isFinite(b)&&st>0&&b>=a)||!ok.length) return '<span class="hint">Nhập khoảng và bước hợp lệ.</span>';
  const n=Math.min(Math.floor((b-a)/st+1e-9),80);
  let h='<div class="tbl"><table><thead><tr><th><i>x</i></th>'+ok.map(o=>'<th style="color:'+GCOL[o.f.ci]+'"><i>f</i>'+SUBS[o.i]+'(<i>x</i>)</th>').join('')+'</tr></thead><tbody>';
  for(let i=0;i<=n;i++){ const x=a+i*st; h+='<tr><td>'+fmt(x,4)+'</td>'+ok.map(o=>'<td>'+fmt(o.f.fn(x),4)+'</td>').join('')+'</tr>'; }
  return h+'</tbody></table></div>';
}
function anRun(){
  marks=[]; const out=$('#anOut'), f=curF(); if(!out) return;
  if(an.tab==='tbl'){ out.innerHTML=tableHTML(); return; }
  if(!f){ out.innerHTML='<span class="hint">Chưa có hàm số nào dạng y = f(x) để phân tích.</span>'; return; }
  const vx=viewX(), a=vx[0], b=vx[1], fn=f.fn, col=GCOL[f.ci], nm='<i>f</i>'+SUBS[an.fi], L=[], none='<span class="hint">không có trong vùng đang xem</span>';
  const T=t=>L.push('<span class="ttl">'+t+'</span>'), pt=(x,y,c,lab)=>marks.push({t:'pt',x:x,y:y,c:c,lab:lab===undefined?P2(x,y):lab}), grey='#5B6A82';
  if(an.tab==='pts'){
    const st=study(fn,a,b);
    if(an.show.zero){ T('Giao với trục hoành'); L.push(st.zeros.length?'<span>'+st.zeros.map(x=>'<i>x</i> = '+fmt(x,4)).join(' ;  ')+'</span>':none); st.zeros.forEach(x=>pt(x,0,col)); }
    if(an.show.yint){ T('Giao với trục tung'); const y0=fn(0); L.push(isFinite(y0)?'<span>'+P2(0,y0)+'</span>':'<span class="hint">hàm số không xác định tại x = 0</span>'); if(isFinite(y0)) pt(0,y0,col); }
    if(an.show.ext){ T('Cực trị'); L.push(st.ext.length?st.ext.map(e=>'<span>'+(e.k==='max'?'Cực đại':'Cực tiểu')+' tại <i>x</i> = '+fmt(e.x,3)+', giá trị '+fmt(e.y,3)+'</span>').join(''):none); st.ext.forEach(e=>pt(e.x,e.y,col)); }
    if(an.show.infl){ T('Điểm uốn'); L.push(st.infl.length?'<span>'+st.infl.map(e=>P2(e.x,e.y)).join(' ;  ')+'</span>':none); st.infl.forEach(e=>pt(e.x,e.y,grey)); }
    if(an.show.inter){ const others=funcs.map((g,i)=>({g:g,i:i})).filter(o=>o.g.kind==='fn'&&o.g.fn&&o.i!==an.fi);
      others.forEach(o=>{ T('Giao với đồ thị f'+SUBS[o.i]); const r=roots(x=>fn(x)-o.g.fn(x),a,b); L.push(r.length?'<span>'+r.map(x=>P2(x,fn(x))).join(' ;  ')+'</span>':none); r.forEach(x=>pt(x,fn(x),grey)); });
      if(!others.length){ T('Giao với đồ thị khác'); L.push('<span class="hint">cần thêm ít nhất một hàm số nữa</span>'); } }
    if(!L.length) L.push('<span class="hint">Chọn ít nhất một loại điểm.</span>');
  }
  if(an.tab==='var'){
    const st=study(fn,a,b), U=arr=>arr.join(' ∪ '), d1=exactD(f,1);
    if(d1){ T('Đạo hàm'); L.push('<span>'+MATH(mrow(msup(msub(mi('f'),mn(an.fi+1)),mo('′')),AF,mpar(mi('x')),mo('='),mml(d1)))+'</span>'); }
    const cE=x=>(st.ends||[]).some(e=>e.c&&Math.abs(e.x-x)<1e-6), IVC=(p,q)=>(cE(p)?'[':'(')+fmt(p,3)+' ; '+fmt(q,3)+(cE(q)?']':')'); const dparts=[]; st.dom.forEach(d=>{ let lo=d[0]; st.va.filter(v=>v>d[0]+1e-9&&v<d[1]-1e-9).forEach(v=>{ dparts.push(IVC(lo,v)); lo=v; }); dparts.push(IVC(lo,d[1])); });
    T('Tập xác định trong vùng xem'); L.push(st.dom.length?'<span>'+U(dparts)+'</span>':'<span>Hàm số không xác định trong vùng này.</span>');
    const par=[0.37,1.21,2.9].map(x=>[fn(x),fn(-x)]).filter(p=>isFinite(p[0])&&isFinite(p[1])); if(par.length>=2){ const ev2=par.every(p=>Math.abs(p[0]-p[1])<1e-9*(1+Math.abs(p[0]))), od=par.every(p=>Math.abs(p[0]+p[1])<1e-9*(1+Math.abs(p[0]))); T('Tính chẵn lẻ'); L.push('<span>'+(ev2?'Hàm số chẵn: đồ thị đối xứng qua trục tung.':od?'Hàm số lẻ: đồ thị đối xứng qua gốc tọa độ.':'Hàm số không chẵn, không lẻ.')+'</span>'); }
    const up=st.mono.filter(m=>m.s>0), dn=st.mono.filter(m=>m.s<0);
    T('Sự biến thiên'); L.push('<span>Đồng biến trên: '+(up.length?up.map(m=>IV(m.lo,m.hi)).join(' ; '):'không có')+'</span>','<span>Nghịch biến trên: '+(dn.length?dn.map(m=>IV(m.lo,m.hi)).join(' ; '):'không có')+'</span>');
    T('Cực trị'); L.push(st.ext.length?st.ext.map(e=>'<span>'+(e.k==='max'?'Cực đại':'Cực tiểu')+' tại <i>x</i> = '+fmt(e.x,3)+', '+(e.k==='max'?'<i>y</i><sub>CĐ</sub>':'<i>y</i><sub>CT</sub>')+' = '+fmt(e.y,3)+'</span>').join(''):'<span>Không có cực trị trong vùng xem.</span>');
    if((st.corners||[]).length&&st.corners.length<=6) L.push('<span>'+st.corners.map(x=>nm+'′('+fmt(x,3)+')').join(', ')+' không tồn tại (đồ thị bị gãy hoặc có tiếp tuyến thẳng đứng).</span>');
    st.ext.forEach(e=>pt(e.x,e.y,col));
    T('Tiệm cận'); const hz=st.oa.filter(o=>o.m===0), ob=st.oa.filter(o=>o.m!==0), side=o=>'khi <i>x</i> → '+(o.sg>0?'+∞':'−∞'), al=[];
    if(st.va.length) al.push('<span>Tiệm cận đứng: '+st.va.map(x=>'<i>x</i> = '+fmt(x,3)).join(' ;  ')+'</span>');
    const grp=arr=>{ const seen=[]; arr.forEach(o=>{ const k=seen.find(q=>q.m===o.m&&q.c===o.c); if(k) k.both=true; else seen.push({m:o.m,c:o.c,sg:o.sg}); }); return seen; };
    grp(hz).forEach(o=>al.push('<span>Tiệm cận ngang: '+lin(0,o.c)+' '+(o.both?'khi <i>x</i> → ±∞':side(o))+'</span>'));
    grp(ob).forEach(o=>al.push('<span>Tiệm cận xiên: '+lin(o.m,o.c)+' '+(o.both?'khi <i>x</i> → ±∞':side(o))+'</span>'));
    L.push(al.length?al.join(''):'<span>Không phát hiện tiệm cận.</span>');
    if(an.asym){ st.va.forEach(x=>marks.push({t:'vl',x:x,c:'#B4541A'})); grp(st.oa).forEach(o=>marks.push({t:'fn',f:t=>o.m*t+o.c,c:'#B4541A'})); }
    const cu=st.conv.filter(m=>m.s>0), cd=st.conv.filter(m=>m.s<0);
    T('Đạo hàm cấp hai và điểm uốn'); L.push('<span>'+nm+'″ &gt; 0 trên: '+(cu.length?cu.map(m=>IV(m.lo,m.hi)).join(' ; '):'không có')+'</span>','<span>'+nm+'″ &lt; 0 trên: '+(cd.length?cd.map(m=>IV(m.lo,m.hi)).join(' ; '):'không có')+'</span>','<span>Điểm uốn: '+(st.infl.length?st.infl.map(e=>P2(e.x,e.y)).join(' ;  '):'không có')+'</span>');
    if(st.hi&&st.lo){ const dm=(st.ends||[]).length&&st.dom.length===1?IVC(st.dom[0][0],st.dom[0][1]):''; T(dm?'Giá trị lớn nhất, nhỏ nhất trên '+dm:'Giá trị lớn nhất, nhỏ nhất trên đoạn ['+fmt(a,2)+' ; '+fmt(b,2)+']'); L.push('<span>Lớn nhất ≈ '+fmt(st.hi.y,3)+' tại <i>x</i> = '+fmt(st.hi.x,3)+' ;  nhỏ nhất ≈ '+fmt(st.lo.y,3)+' tại <i>x</i> = '+fmt(st.lo.x,3)+'</span>'); }
    T('Bảng biến thiên trên vùng xem'); L.push(bbt(fn,st));
  }
  if(an.tab==='at'){
    L.push('<div class="res" id="atOut">'+atText(f,an.x0)+'</div>'); marks.push({t:'T'});
    const ry=roots(x=>fn(x)-an.yq,a,b); T('Nghiệm của f(x) = '+fmt(an.yq,3)+' trong vùng xem'); L.push(ry.length?'<span>'+ry.map(x=>'<i>x</i> = '+fmt(x,4)).join(' ;  ')+'</span>':none); ry.forEach(x=>pt(x,an.yq,grey));
  }
  if(an.tab==='int'){
    const A=Math.min(an.a,an.b), B=Math.max(an.a,an.b), gE=an.g>=0&&funcs[an.g]&&funcs[an.g].kind==='fn'&&an.g!==an.fi?funcs[an.g]:null, g=gE?gE.fn:null, gf=g||(()=>0);
    if(!(B>A)) L.push('<span class="hint">Cần a khác b.</span>');
    else{
      /* chia tại điểm gián đoạn, mút của tập xác định, chỗ hai đồ thị cắt nhau; đoạn chứa điểm mà hàm tiến ra vô cực làm tích phân phân kì thì không tính */
      const s1=study(fn,A,B), s2=g?study(g,A,B):null, full=s=>s.dom.reduce((t,d)=>t+d[1]-d[0],0)>(B-A)*(1-1e-6), gp=gapsNum(fn,A,B).concat(g?gapsNum(g,A,B):[],s1.corners), zr=roots(x=>fn(x)-gf(x),A,B), okD=full(s1)&&(!s2||full(s2));
      const I=okD?quadA(fn,A,B,gp):NaN, S=okD?quadA(x=>Math.abs(fn(x)-gf(x)),A,B,gp.concat(zr)):NaN, na='<span>Không tính được: tích phân không hội tụ trên đoạn này.</span>';
      if(!isFinite(I)||!isFinite(S)) L.push('<span>Hàm số không xác định hoặc không bị chặn trên đoạn ['+fmt(A,3)+' ; '+fmt(B,3)+'] nên không tính được.</span>');
      else{
        T('Tích phân'); L.push('<span>'+MATH(mrow('<msubsup><mo>∫</mo>'+mrow(mlFloat(A))+mrow(mlFloat(B))+'</msubsup>',msub(mi('f'),mn(an.fi+1)),AF,mpar(mi('x')),THIN,mi('d'),mi('x'),mo('≈'),mlFloat(Number(I.toPrecision(7)))))+'</span>');
        T('Diện tích hình phẳng'); L.push('<span>Giới hạn bởi đồ thị '+nm+', '+(g?'đồ thị <i>f</i>'+SUBS[an.g]:'trục hoành')+' và hai đường thẳng <i>x</i> = '+fmt(A,3)+', <i>x</i> = '+fmt(B,3)+':</span><span><i>S</i> ≈ <b>'+fmt(S,5)+'</b></span>');
        T('Thể tích khối tròn xoay quanh trục hoành'); const V=Math.PI*quadA(x=>g?Math.abs(fn(x)*fn(x)-g(x)*g(x)):fn(x)*fn(x),A,B,gp.concat(zr,g?roots(x=>fn(x)+g(x),A,B):[])); L.push(!isFinite(V)?na:'<span><i>V</i> ≈ <b>'+fmt(V,5)+'</b>'+(g?' (miền giữa hai đồ thị, khi hai đồ thị cùng phía so với trục hoành)':'')+'</span>');
        T('Độ dài cung đồ thị'); const dA=exactD(f,1); let dF=null; try{ dF=dA&&!f.cond?gFn(dA):null; }catch(e){} const dx=x=>{ const k=dF?dF(x,0,0):NaN; return isFinite(k)?k:nd1(fn,x); }, len=quadA(x=>Math.sqrt(1+Math.pow(dx(x),2)),A,B,gp); L.push(!isFinite(len)?na:'<span><i>l</i> ≈ '+fmt(len,5)+'</span>');
        if(an.shade) marks.push({t:'fill',f:fn,g:gf,a:A,b:B,c:col});
        if(an.rs!=='none'){ const n=Math.max(1,Math.min(200,Math.round(an.rn)||8)), h=(B-A)/n, cells=[]; let sum=0;
          for(let i=0;i<n;i++){ const x0=A+i*h, x1=x0+h; let y0, y1; if(an.rs==='left') y0=y1=fn(x0); else if(an.rs==='right') y0=y1=fn(x1); else if(an.rs==='mid') y0=y1=fn((x0+x1)/2); else { y0=fn(x0); y1=fn(x1); } sum+=(y0+y1)/2*h; cells.push({x0:x0,x1:x1,y0:y0,y1:y1}); }
          marks.push({t:'rs',cells:cells,c:grey}); T('Tổng tích phân với n = '+n); L.push('<span>Tổng ≈ <b>'+fmt(sum,5)+'</b> ;  sai khác so với tích phân: '+fmt(sum-I,5)+'</span>'); }
      }
    }
  }
  if(an.tab==='tf'){
    const t=an.tf, d1=exactD(f,1), d2=exactD(f,2), fk=msub(mi('f'),mn(an.fi+1)), xx=mpar(mi('x'));
    if(t.d1){ marks.push({t:'fn',f:x=>nd1(fn,x),c:GCOL[(f.ci+1)%8]}); L.push('<span>'+(d1?MATH(mrow(msup(fk,mo('′')),AF,xx,mo('='),mml(d1))):'Đạo hàm vẽ bằng phương pháp số.')+'</span>'); }
    if(t.d2){ marks.push({t:'fn',f:x=>nd2(fn,x),c:GCOL[(f.ci+2)%8]}); L.push('<span>'+(d2?MATH(mrow(msup(fk,mo('″')),AF,xx,mo('='),mml(d2))):'Đạo hàm cấp hai vẽ bằng phương pháp số.')+'</span>'); }
    if(t.inv){ marks.push({t:'par',fx:u=>fn(u),fy:u=>u,t0:a-(b-a),t1:b+(b-a),c:GCOL[(f.ci+3)%8]}); marks.push({t:'fn',f:x=>x,c:grey,w:1}); L.push('<span>Đồ thị đối xứng với đồ thị '+nm+' qua đường thẳng <i>y</i> = <i>x</i>. Đây là đồ thị hàm ngược khi '+nm+' đơn điệu.</span>'); }
    if(t.absf){ marks.push({t:'fn',f:x=>Math.abs(fn(x)),c:GCOL[(f.ci+4)%8]}); L.push('<span><i>y</i> = |'+nm+'(<i>x</i>)|: giữ phần phía trên trục hoành, lấy đối xứng phần phía dưới qua trục hoành.</span>'); }
    if(t.fabs){ marks.push({t:'fn',f:x=>fn(Math.abs(x)),c:GCOL[(f.ci+5)%8]}); L.push('<span><i>y</i> = '+nm+'(|<i>x</i>|): giữ phần bên phải trục tung, lấy đối xứng phần đó qua trục tung.</span>'); }
    if(t.neg){ marks.push({t:'fn',f:x=>-fn(x),c:GCOL[(f.ci+6)%8]}); L.push('<span><i>y</i> = −'+nm+'(<i>x</i>): đối xứng qua trục hoành.</span>'); }
    if(t.mir){ marks.push({t:'fn',f:x=>fn(-x),c:GCOL[(f.ci+7)%8]}); L.push('<span><i>y</i> = '+nm+'(−<i>x</i>): đối xứng qua trục tung.</span>'); }
    if(!L.length) L.push('<span class="hint">Chọn đồ thị cần vẽ thêm. Để tịnh tiến, thêm một dòng mới như f'+(an.fi+1)+'(x-2)+1.</span>');
  }
  out.innerHTML=L.join('');
}
/* ----- thanh công cụ và sự kiện ----- */
function gSyncView(){ if(!pl) return; const v=pl.v, r=x=>+x.toPrecision(5); [['vx0',v.x0],['vx1',v.x1],['vy0',v.y0],['vy1',v.y1]].forEach(p=>{ const el=$('#'+p[0]); if(el&&document.activeElement!==el){ if(GDM&&el.type==='number'){ el.type='text'; el.inputMode='decimal'; } el.value=GDM?String(r(p[1])).replace('.',','):r(p[1]); } }); }
function gAuto(){ if(!pl) return; const fs=funcs.filter(f=>f.kind==='fn'&&f.vis&&f.fn), v=pl.v, ys=[]; fs.forEach(f=>{ for(let i=0;i<=400;i++){ const y=f.fn(v.x0+(v.x1-v.x0)*i/400); if(isFinite(y)) ys.push(y); } }); if(ys.length<5) return; ys.sort((p,q)=>p-q);
  let lo=ys[Math.floor(ys.length*0.03)], hi=ys[Math.ceil(ys.length*0.97)-1]; if(hi-lo<1e-9){ lo-=1; hi+=1; } const pad=(hi-lo)*0.12; pl.setView(v.x0,v.x1,Math.min(lo-pad,0-pad*0.3),Math.max(hi+pad,0+pad*0.3)); }
/* bấm nút khi con trỏ còn ở ô nhập: giữ con trỏ (không để ô nhập tự cập nhật làm nút dời chỗ trước khi nhả chuột), rồi nhận chữ đang gõ */
['#fAdd','#qAdd'].forEach(s=>$(s).addEventListener('mousedown',e=>e.preventDefault()));
const gSyncF=()=>funcs.forEach((f,i)=>{ const el=$('#fin'+i); if(el) f.expr=el.value; });
const gNew=want=>{ if(funcs.length>=MAXF) return; gSyncF(); funcs.push({expr:'',want:want}); renderF(); redraw(); const el=$('#fin'+(funcs.length-1)); if(el) el.focus(); };
$('#fAdd').addEventListener('click',()=>gNew('fn'));
$('#qAdd').addEventListener('click',()=>gNew('ineq'));
$('#gTpl').addEventListener('change',e=>{ const v=e.target.value; e.target.value=''; if(v&&funcs.length<MAXF){ gSyncF(); funcs.push({expr:v}); renderF(); redraw(); } });
$$('#anTabs button').forEach(b=>b.addEventListener('click',()=>{ an.tab=b.dataset.at; anShell(); anRun(); if(pl) pl.draw(); }));
$('#anF').addEventListener('change',e=>{ an.fi=+e.target.value; an.g=-1; anShell(); anRun(); if(pl) pl.draw(); });
$$('[data-gz]').forEach(b=>b.addEventListener('click',()=>{ if(!pl) return; const k=b.dataset.gz;
  if(k==='in') pl.zoom(1/1.4); else if(k==='out') pl.zoom(1.4); else if(k==='home'){ pl.v={x0:-6,x1:6,y0:-1,y1:1}; pl.square(); pl.piX=gset.pi=false; $('#gs_pi').checked=false; pl.setView(pl.v.x0,pl.v.x1,pl.v.y0,pl.v.y1); }
  else if(k==='auto') gAuto(); else if(k==='sq'){ pl.square(); pl.setView(pl.v.x0,pl.v.x1,pl.v.y0,pl.v.y1); }
  else if(k==='trig'){ const u=angDeg?360:2*Math.PI; pl.piX=gset.pi=!angDeg; $('#gs_pi').checked=!angDeg; pl.setView(-u*1.05,u*1.05,-2.5,2.5); } }));
[['grid','grid'],['axes','axes'],['nums','nums'],['pi','piX']].forEach(p=>$('#gs_'+p[0]).addEventListener('change',e=>{ gset[p[0]]=e.target.checked; if(pl){ pl[p[1]]=e.target.checked; pl.draw(); } }));
$('#gs_trace').addEventListener('change',e=>{ gset.trace=e.target.checked; gHit=null; if(pl) pl.draw(); });
$('#gs_spec').addEventListener('change',e=>{ gset.spec=e.target.checked; gSpecial(); if(pl) pl.draw(); });
$('#gs_ineq').addEventListener('change',e=>{ gset.ineq=e.target.value; if(pl) pl.draw(); });
$('#gPinClr').addEventListener('click',()=>{ pins=[]; $('#gPinClr').hidden=true; if(pl) pl.draw(); });
['vx0','vx1','vy0','vy1'].forEach(id=>$('#'+id).addEventListener('change',()=>{ if(!pl) return; const z=['vx0','vx1','vy0','vy1'].map(k=>rdA($('#'+k).value)); let er=$('#gvErr'); if(!er){ er=document.createElement('p'); er.id='gvErr'; er.className='err'; er.setAttribute('role','alert'); $('#vx0').closest('.row').insertAdjacentElement('afterend',er); }
  const msg=!z.every(isFinite)?'Không đọc được số ở ô khoảng hiển thị.':!(z[0]<z[1])?'Khoảng x: số đầu phải nhỏ hơn số sau.':!(z[2]<z[3])?'Khoảng y: số đầu phải nhỏ hơn số sau.':''; er.textContent=msg; er.hidden=!msg; if(!msg) pl.setView(z[0],z[1],z[2],z[3]); }));
renderF();
INIT.graph=function(){
  pl=makePlot($('#gCv')); pl.render=gRender; pl.onHover=gHover; pl.onTap=gTap;
  pl.onView=()=>{ gSyncView(); gSpecial(); if(an.tab==='pts'||an.tab==='var'||an.tab==='at'||an.tab==='tf') anRun(); pl.draw(); };
  pl.dragTest=(px,py)=>{ if(an.tab!=='at') return null; const f=curF(); if(!f) return null; const y0=f.fn(an.x0); if(!isFinite(y0)||Math.hypot(pl.X(an.x0)-px,pl.Y(y0)-py)>16) return null;
    return {move:ux=>{ an.x0=+ux.toFixed(3); const i=$('#anX0'); if(i) i.value=GDM?String(an.x0).replace('.',','):an.x0; const o=$('#atOut'); if(o) o.innerHTML=atText(f,an.x0); pl.draw(); }}; };
  redraw(); pl.draw(); gSyncView(); gSpecial(); pl.draw();
};

/* ----- nhận số liệu từ Giả lập máy tính (BITEX EduHub, lệnh {toanpad:'graphData'}): thêm hàm f, g và các điểm của bảng giá trị, đặt khung nhìn vừa các điểm ----- */
function numTxt(v){ const s=String(+(+v).toPrecision(12)); if(!/e/i.test(s)) return s; const p=s.toLowerCase().split('e'); return '('+p[0]+'*10^('+p[1]+'))'; }
function graphImport(d){
  const lists=(d.points||[]).map(L=>(L||[]).filter(p=>p&&isFinite(p[0])&&isFinite(p[1])&&p[0]!==null&&p[1]!==null)).filter(L=>L.length);
  /* danh sách còn đúng hai hàm mẫu lúc mở ToánPad thì bỏ đi để hình chỉ có số liệu vừa gửi; hàm người dùng đã nhập thì giữ */
  if(funcs.length===2&&funcs[0].expr==='x^3-3x+1'&&funcs[1].expr==='x+1'){ funcs.length=0; an.fi=0; }
  /* thiếu chỗ (tối đa MAXF dòng) thì bỏ các dòng cũ nhất trước, để lần gửi mới có đủ đường và điểm (addFunc khi đầy lại bỏ dòng mới nhất) */
  const fs0=(d.funcs||[]).filter(Boolean), need=Math.min(MAXF,fs0.length+lists.length); while(funcs.length&&funcs.length+need>MAXF) funcs.shift(); an.fi=0;
  fs0.forEach(e=>addFunc(String(e)));
  lists.forEach(L=>addFunc('['+L.map(p=>'['+numTxt(p[0])+','+numTxt(p[1])+']').join(',')+']'));
  const all=[].concat.apply([],lists); if(!all.length) return;
  let x0=Math.min.apply(null,all.map(p=>+p[0])), x1=Math.max.apply(null,all.map(p=>+p[0])), y0=Math.min.apply(null,all.map(p=>+p[1])), y1=Math.max.apply(null,all.map(p=>+p[1]));
  if(x1-x0<1e-9){ x0-=1; x1+=1; } if(y1-y0<1e-9){ y0-=1; y1+=1; }
  const mx=(x1-x0)*0.15, my=(y1-y0)*0.15; x0=Math.min(x0-mx,0); x1=Math.max(x1+mx,0); y0=Math.min(y0-my,0); y1=Math.max(y1+my,0);
  const go=()=>{ if(pl&&pl.setView) pl.setView(x0,x1,y0,y1); }; go(); setTimeout(go,60); }
