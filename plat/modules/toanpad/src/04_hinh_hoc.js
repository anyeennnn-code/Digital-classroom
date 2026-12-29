/* ================= HÌNH HỌC ================= */
/* Hình học động tự viết: mỗi đối tượng lưu kiểu, các đối tượng cha và tham số; kéo điểm thì cả hình tính lại. */
(function(){
const TAU=2*Math.PI, hyp=Math.hypot, DEG=180/Math.PI;
const S={objs:[],seq:1,tool:'move',sel:[],cur:null,undo:[],redo:[],snap:false,names:true,hover:null,anim:{},trails:{},step:null,opt:{rot:'60',dil:'2',rpoly:'5',circr:'3',seglen:'4',txt:'Ghi chú'},grp:'pt'};
let P=null, byId={}, raf=0, uiT=0;
const O=id=>byId[id];
const CLS={pt:'P',on:'P',mid:'P',int:'P',ctr:'P',tc:'P',foot:'P',rpv:'P',seg:'L',line:'L',ray:'L',vec:'L',perp:'L',para:'L',pbis:'L',abis:'L',tan:'L',lineq:'L',circ:'C',circr:'C',comp:'C',circ3:'C',incirc:'C',circeq:'C',semi:'A',arc:'A',sector:'A',poly:'G',ell:'K',hyp:'K',par:'K',coneq:'K',ang:'M',dist:'M',area:'M',slope:'M',locus:'X',txt:'T',num:'N'};
/* thanh trượt số: tên thanh trượt dùng được trong lệnh (Circle(A, a), Rotate(B, 30a, A), B = (a, 2)); o.ex = {trường: biểu thức}, o.dep = id thanh trượt */
let PENDX=[], ENV=null, CURG=null; const EXC=new Map();
function varsOf(a,acc){ acc=acc||new Set(); if(!a||typeof a!=='object') return acc; if(a.t==='v') acc.add(a.n); Object.keys(a).forEach(k=>{ const v=a[k]; if(v&&typeof v==='object'){ if(Array.isArray(v)) v.forEach(x=>varsOf(x,acc)); else varsOf(v,acc); } }); return acc; }
function senv(){ const e={}; S.objs.forEach(o=>{ if(o.t==='num') e[o.n]=o.d.v; }); return e; }
function evx(src){ const t=String(src).replace(',','.').replace(/°/g,'').trim(); if(!t) return null; let a; try{ a=parse(t); }catch(e){ return null; } const vs=[...varsOf(a)]; if(!vs.length) return null; const sl=vs.map(n=>S.objs.find(o=>o.t==='num'&&o.n===n)); if(sl.some(x=>!x)) return null; let v; try{ v=toF(ev(a,senv())); }catch(e){ return null; } return isFinite(v)?{v:v,ex:t,dep:sl.map(o=>o.id)}:null; }
function evEx(t,env){ let a=EXC.get(t); if(!a){ try{ a=parse(t); }catch(e){ return NaN; } EXC.set(t,a); } try{ return toF(ev(a,env)); }catch(e){ return NaN; } }
const DYNF={circr:['r'],tf:['a','r']};
function bindPend(from){ if(!PENDX.length) return; S.objs.forEach(o=>{ if(o.id<from||!DYNF[o.t]) return; DYNF[o.t].forEach(f=>{ if(typeof o.d[f]!=='number') return; const x=PENDX.find(q=>q.v===o.d[f]); if(!x) return; o.ex=o.ex||{}; o.ex[f]=x.ex; o.dep=[...new Set((o.dep||[]).concat(x.dep))]; }); }); PENDX=[]; }

/* ----- tính toán hình học ----- */
const L2=(x1,y1,x2,y2,k)=>({x1:x1,y1:y1,x2:x2,y2:y2,k:k||'line'});
const norm=a=>{ a%=TAU; return a<0?a+TAU:a; };
function quadFit(F){ const f0=F(0,0), a1=F(1,0), a2=F(-1,0), c1=F(0,1), c2=F(0,-1), A=(a1+a2)/2-f0, D=(a1-a2)/2, C=(c1+c2)/2-f0, E=(c1-c2)/2; return [A,F(1,1)-A-C-D-E-f0,C,D,E,f0]; }
const qv=(q,x,y)=>q[0]*x*x+q[1]*x*y+q[2]*y*y+q[3]*x+q[4]*y+q[5];
const qg=(q,x,y)=>[2*q[0]*x+q[1]*y+q[3],q[1]*x+2*q[2]*y+q[4]];
const circQ=v=>[1,0,1,-2*v.cx,-2*v.cy,v.cx*v.cx+v.cy*v.cy-v.r*v.r];
const inArc=(v,a)=>norm(a-v.a0)<=v.a1-v.a0+1e-9;
function tOn(l,x,y){ const dx=l.x2-l.x1, dy=l.y2-l.y1, n=dx*dx+dy*dy; return n?((x-l.x1)*dx+(y-l.y1)*dy)/n:0; }
function clampT(l,t){ return l.k==='seg'||l.k==='vec'?Math.max(0,Math.min(1,t)):l.k==='ray'?Math.max(0,t):t; }
function dLine(l,x,y){ const t=clampT(l,tOn(l,x,y)); return hyp(x-l.x1-t*(l.x2-l.x1),y-l.y1-t*(l.y2-l.y1)); }
function inDom(o,p){ if(!p) return false; const v=o.val; if(o.c==='L'){ const t=tOn(v,p.x,p.y); return Math.abs(clampT(v,t)-t)<1e-7; } if(o.c==='A') return inArc(v,Math.atan2(p.y-v.cy,p.x-v.cx)); return true; }
function iLL(a,b){ const d1x=a.x2-a.x1, d1y=a.y2-a.y1, d2x=b.x2-b.x1, d2y=b.y2-b.y1, den=d1x*d2y-d1y*d2x; if(Math.abs(den)<1e-12*(hyp(d1x,d1y)*hyp(d2x,d2y)+1e-300)) return [null]; const t=((b.x1-a.x1)*d2y-(b.y1-a.y1)*d2x)/den; return [{x:a.x1+t*d1x,y:a.y1+t*d1y}]; }
function iLC(l,c){ const dx=l.x2-l.x1, dy=l.y2-l.y1, n=hyp(dx,dy); if(!n) return [null,null]; const ux=dx/n, uy=dy/n, s=(c.cx-l.x1)*ux+(c.cy-l.y1)*uy, fx=l.x1+s*ux, fy=l.y1+s*uy; let h2=c.r*c.r-((c.cx-fx)*(c.cx-fx)+(c.cy-fy)*(c.cy-fy)); if(h2<-1e-9*(c.r*c.r+1)) return [null,null]; if(h2<1e-12*(c.r*c.r+1)) return [{x:fx,y:fy},null]; const h=Math.sqrt(h2); return [{x:fx-h*ux,y:fy-h*uy},{x:fx+h*ux,y:fy+h*uy}]; }
function iLQ(l,q){ const dx=l.x2-l.x1, dy=l.y2-l.y1, g=t=>qv(q,l.x1+t*dx,l.y1+t*dy), g0=g(0), g1=g(1), g2=g(-1), a=(g1+g2)/2-g0, b=(g1-g2)/2, sc=Math.abs(a)+Math.abs(b)+Math.abs(g0); const at=t=>({x:l.x1+t*dx,y:l.y1+t*dy});
  if(Math.abs(a)<1e-11*sc){ return Math.abs(b)<1e-11*sc?[null,null]:[at(-g0/b),null]; } let D=b*b-4*a*g0; if(D<-1e-10*sc*sc) return [null,null]; if(D<1e-12*sc*sc) return [at(-b/(2*a)),null]; D=Math.sqrt(D); const t1=(-b-D)/(2*a), t2=(-b+D)/(2*a); return t1<t2?[at(t1),at(t2)]:[at(t2),at(t1)]; }
function iCC(a,b){ const dx=b.cx-a.cx, dy=b.cy-a.cy, d=hyp(dx,dy); if(d<1e-12) return [null,null]; const x=(d*d+a.r*a.r-b.r*b.r)/(2*d); let h2=a.r*a.r-x*x; if(h2<-1e-9*(a.r*a.r+1)) return [null,null]; const mx=a.cx+x*dx/d, my=a.cy+x*dy/d; if(h2<1e-12*(a.r*a.r+1)) return [{x:mx,y:my},null]; const h=Math.sqrt(h2); return [{x:mx+h*dy/d,y:my-h*dx/d},{x:mx-h*dy/d,y:my+h*dx/d}]; }
function iCQ(c,q){ const f=a=>qv(q,c.cx+c.r*Math.cos(a),c.cy+c.r*Math.sin(a)), N=720, r=[]; let pa=0, pf=f(0);
  for(let i=1;i<=N&&r.length<4;i++){ const a=i*TAU/N, fa=f(a); if(pf===0){ r.push(pa); } else if(pf*fa<0){ let lo=pa, hi=a, fl=pf; for(let k=0;k<50;k++){ const m=(lo+hi)/2, fm=f(m); if(fl*fm<=0) hi=m; else { lo=m; fl=fm; } } r.push((lo+hi)/2); } pa=a; pf=fa; }
  const out=r.map(a=>({x:c.cx+c.r*Math.cos(a),y:c.cy+c.r*Math.sin(a)})); while(out.length<4) out.push(null); return out; }
function inter(a,b){
  if(!a.val||!b.val) return [];
  if(a.c==='G'||b.c==='G'){ const g=a.c==='G'?a:b, o=a.c==='G'?b:a; if(o.c==='G') return []; const pts=g.val.pts, n=o.c==='L'?1:2; let r=[]; pts.forEach((p,i)=>{ const q=pts[(i+1)%pts.length], s=inter({c:'L',val:L2(p[0],p[1],q[0],q[1],'seg')},o); while(s.length<n) s.push(null); r=r.concat(s.slice(0,n)); }); return r; }
  let r; const ca=a.c==='A'?'C':a.c, cb=b.c==='A'?'C':b.c, k=ca+cb;
  if(k==='LL') r=iLL(a.val,b.val); else if(k==='LC') r=iLC(a.val,b.val); else if(k==='CL') r=iLC(b.val,a.val); else if(k==='CC') r=iCC(a.val,b.val);
  else if(k==='LK') r=iLQ(a.val,b.val.q); else if(k==='KL') r=iLQ(b.val,a.val.q); else if(k==='CK') r=iCQ(a.val,b.val.q); else if(k==='KC') r=iCQ(b.val,a.val.q); else return [];
  return r.map(p=>p&&inDom(a,p)&&inDom(b,p)?p:null);
}
function circum(A,B,C){ const D=2*(A.x*(B.y-C.y)+B.x*(C.y-A.y)+C.x*(A.y-B.y)); if(Math.abs(D)<1e-12) return null; const a=A.x*A.x+A.y*A.y, b=B.x*B.x+B.y*B.y, c=C.x*C.x+C.y*C.y; return {x:(a*(B.y-C.y)+b*(C.y-A.y)+c*(A.y-B.y))/D,y:(a*(C.x-B.x)+b*(A.x-C.x)+c*(B.x-A.x))/D}; }
function incen(A,B,C){ const a=hyp(B.x-C.x,B.y-C.y), b=hyp(C.x-A.x,C.y-A.y), c=hyp(A.x-B.x,A.y-B.y), s=a+b+c; if(!s) return null; const S2=Math.abs((B.x-A.x)*(C.y-A.y)-(C.x-A.x)*(B.y-A.y)); return {x:(a*A.x+b*B.x+c*C.x)/s,y:(a*A.y+b*B.y+c*C.y)/s,r:S2/s}; }
const pArea=p=>{ let s=0; p.forEach((a,i)=>{ const b=p[(i+1)%p.length]; s+=a[0]*b[1]-b[0]*a[1]; }); return Math.abs(s)/2; };
const pPerim=p=>p.reduce((s,a,i)=>{ const b=p[(i+1)%p.length]; return s+hyp(a[0]-b[0],a[1]-b[1]); },0);
const pCen=p=>[p.reduce((s,a)=>s+a[0],0)/p.length,p.reduce((s,a)=>s+a[1],0)/p.length];
function inPoly(p,x,y){ let c=false; for(let i=0,j=p.length-1;i<p.length;j=i++){ if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0]) c=!c; } return c; }
function conicOf(F,sh){ return {q:quadFit(F),sh:sh}; }
function focal(F1,F2,Pt,hy){ const cx=(F1.x+F2.x)/2, cy=(F1.y+F2.y)/2, c=hyp(F2.x-F1.x,F2.y-F1.y)/2, d1=hyp(Pt.x-F1.x,Pt.y-F1.y), d2=hyp(Pt.x-F2.x,Pt.y-F2.y), a=hy?Math.abs(d1-d2)/2:(d1+d2)/2, th=Math.atan2(F2.y-F1.y,F2.x-F1.x);
  const b2=hy?c*c-a*a:a*a-c*c; if(!(a>1e-9)||!(b2>1e-12)) return null; return conShape({t:hy?'hyp':'ell',cx:cx,cy:cy,a:a,b:Math.sqrt(b2),th:th}); }
function conShape(sh){ const co=Math.cos(sh.th), si=Math.sin(sh.th);
  if(sh.t==='par') return conicOf((x,y)=>{ const u=(x-sh.vx)*co+(y-sh.vy)*si, w=-(x-sh.vx)*si+(y-sh.vy)*co; return w*w-4*sh.f*u; },sh);
  const s=sh.t==='hyp'?-1:1; return conicOf((x,y)=>{ const u=(x-sh.cx)*co+(y-sh.cy)*si, w=-(x-sh.cx)*si+(y-sh.cy)*co; return u*u/(sh.a*sh.a)+s*w*w/(sh.b*sh.b)-1; },sh); }
function classify(q){ const A=q[0],B=q[1],C=q[2],D=q[3],E=q[4],F=q[5], th=.5*Math.atan2(B,A-C), c=Math.cos(th), s=Math.sin(th), A2=A*c*c+B*c*s+C*s*s, C2=A*s*s-B*c*s+C*c*c, D2=D*c+E*s, E2=-D*s+E*c, m=Math.max(Math.abs(A2),Math.abs(C2)), z=v=>Math.abs(v)<1e-10*m, G=(u,w)=>[u*c-w*s,u*s+w*c];
  if(!z(A2)&&!z(C2)){ const u0=-D2/(2*A2), w0=-E2/(2*C2), F2=F-A2*u0*u0-C2*w0*w0; if(Math.abs(F2)<1e-12*(Math.abs(F)+m)) return null; const a2=-F2/A2, b2=-F2/C2, p=G(u0,w0); if(a2>0&&b2>0) return a2>=b2?{t:'ell',cx:p[0],cy:p[1],a:Math.sqrt(a2),b:Math.sqrt(b2),th:th}:{t:'ell',cx:p[0],cy:p[1],a:Math.sqrt(b2),b:Math.sqrt(a2),th:th+Math.PI/2}; if(a2>0) return {t:'hyp',cx:p[0],cy:p[1],a:Math.sqrt(a2),b:Math.sqrt(-b2),th:th}; if(b2>0) return {t:'hyp',cx:p[0],cy:p[1],a:Math.sqrt(b2),b:Math.sqrt(-a2),th:th+Math.PI/2}; return null; }
  if(z(C2)&&!z(A2)&&Math.abs(E2)>1e-12){ const u0=-D2/(2*A2), w0=-(F-D2*D2/(4*A2))/E2, k=-E2/A2, p=G(u0,w0); return {t:'par',vx:p[0],vy:p[1],f:Math.abs(k)/4,th:th+(k>0?Math.PI/2:-Math.PI/2)}; }
  if(z(A2)&&!z(C2)&&Math.abs(D2)>1e-12){ const w0=-E2/(2*C2), u0=-(F-E2*E2/(4*C2))/D2, k=-D2/C2, p=G(u0,w0); return {t:'par',vx:p[0],vy:p[1],f:Math.abs(k)/4,th:th+(k>0?0:Math.PI)}; }
  return null; }
/* phép biến hình: f là ảnh, g là tạo ảnh, s là tỉ số, flip là có đổi chiều hay không */
function tfOf(o,vals){ const k=o.d.k, r=vals[1];
  if(k==='refl'){ const dx=r.x2-r.x1, dy=r.y2-r.y1, n=dx*dx+dy*dy; if(!n) return null; const f=(x,y)=>{ const t=((x-r.x1)*dx+(y-r.y1)*dy)/n; return [2*(r.x1+t*dx)-x,2*(r.y1+t*dy)-y]; }; return {f:f,g:f,s:1,flip:true}; }
  if(k==='reflp'){ const f=(x,y)=>[2*r.x-x,2*r.y-y]; return {f:f,g:f,s:1}; }
  if(k==='rot'){ const a=o.d.a/DEG, R=t=>(x,y)=>{ const c=Math.cos(t), s=Math.sin(t), X=x-r.x, Y=y-r.y; return [r.x+X*c-Y*s,r.y+X*s+Y*c]; }; return {f:R(a),g:R(-a),s:1}; }
  if(k==='trans'){ const dx=vals.length>2?vals[2].x-r.x:r.x2-r.x1, dy=vals.length>2?vals[2].y-r.y:r.y2-r.y1; return {f:(x,y)=>[x+dx,y+dy],g:(x,y)=>[x-dx,y-dy],s:1}; }
  if(k==='dil'){ const q=o.d.r; if(!q) return null; return {f:(x,y)=>[r.x+q*(x-r.x),r.y+q*(y-r.y)],g:(x,y)=>[r.x+(x-r.x)/q,r.y+(y-r.y)/q],s:Math.abs(q)}; }
  return null; }
function mapVal(c,v,T){ const f=T.f;
  if(c==='P'){ const p=f(v.x,v.y); return {x:p[0],y:p[1]}; }
  if(c==='L'){ const a=f(v.x1,v.y1), b=f(v.x2,v.y2); return L2(a[0],a[1],b[0],b[1],v.k); }
  if(c==='C'){ const p=f(v.cx,v.cy); return {cx:p[0],cy:p[1],r:v.r*T.s}; }
  if(c==='A'){ const p=f(v.cx,v.cy), e=a=>f(v.cx+v.r*Math.cos(a),v.cy+v.r*Math.sin(a)), q=e(T.flip?v.a1:v.a0), a0=Math.atan2(q[1]-p[1],q[0]-p[0]); return {cx:p[0],cy:p[1],r:v.r*T.s,a0:a0,a1:a0+(v.a1-v.a0),sec:v.sec}; }
  if(c==='G') return {pts:v.pts.map(p=>f(p[0],p[1]))};
  if(c==='K'){ const sh=v.sh; if(sh&&sh.t!=='gen'){ const ox=sh.t==='par'?sh.vx:sh.cx, oy=sh.t==='par'?sh.vy:sh.cy, p=f(ox,oy), e=f(ox+Math.cos(sh.th),oy+Math.sin(sh.th)), th=Math.atan2(e[1]-p[1],e[0]-p[0]); return conShape(sh.t==='par'?{t:'par',vx:p[0],vy:p[1],f:sh.f*T.s,th:th}:{t:sh.t,cx:p[0],cy:p[1],a:sh.a*T.s,b:sh.b*T.s,th:th}); } return conicOf((x,y)=>{ const p=T.g(x,y); return qv(v.q,p[0],p[1]); },{t:'gen'}); }
  return null; }
const CALC={
  pt:o=>({x:o.d.x,y:o.d.y}),
  on:(o,vs,ps)=>{ const v=vs[0], d=o.d; switch(ps[0].c){
    case 'L': { const t=clampT(v,d.t); return {x:v.x1+t*(v.x2-v.x1),y:v.y1+t*(v.y2-v.y1)}; }
    case 'C': return {x:v.cx+v.r*Math.cos(d.t),y:v.cy+v.r*Math.sin(d.t)};
    case 'A': { const a=v.a0+Math.max(0,Math.min(1,d.t))*(v.a1-v.a0); return {x:v.cx+v.r*Math.cos(a),y:v.cy+v.r*Math.sin(a)}; }
    case 'G': { const n=v.pts.length, t=((d.t%1)+1)%1*n, i=Math.min(n-1,Math.floor(t)), s=t-i, a=v.pts[i], b=v.pts[(i+1)%n]; return {x:a[0]+s*(b[0]-a[0]),y:a[1]+s*(b[1]-a[1])}; }
    case 'K': { let x=d.x, y=d.y; for(let i=0;i<14;i++){ const g=qg(v.q,x,y), n=g[0]*g[0]+g[1]*g[1]; if(!n) break; const f=qv(v.q,x,y); x-=f*g[0]/n; y-=f*g[1]/n; } if(isFinite(x)&&isFinite(y)){ d.x=x; d.y=y; } return {x:x,y:y}; } }
    return null; },
  mid:(o,vs)=>vs.length===1?{x:(vs[0].x1+vs[0].x2)/2,y:(vs[0].y1+vs[0].y2)/2}:{x:(vs[0].x+vs[1].x)/2,y:(vs[0].y+vs[1].y)/2},
  int:(o,vs,ps)=>inter(ps[0],ps[1])[o.d.k]||null,
  ctr:(o,vs,ps)=>ps[0].c==='K'?(vs[0].sh&&vs[0].sh.t!=='par'&&vs[0].sh.t!=='gen'?{x:vs[0].sh.cx,y:vs[0].sh.cy}:null):{x:vs[0].cx,y:vs[0].cy},
  tc:(o,vs)=>{ const A=vs[0],B=vs[1],C=vs[2],k=o.d.k; if(k==='cent') return {x:(A.x+B.x+C.x)/3,y:(A.y+B.y+C.y)/3}; if(k==='inc') return incen(A,B,C); const c=circum(A,B,C); if(!c) return null; return k==='circ'?c:{x:A.x+B.x+C.x-2*c.x,y:A.y+B.y+C.y-2*c.y}; },
  foot:(o,vs)=>{ const p=vs[0], l=vs[1], t=tOn(l,p.x,p.y); return {x:l.x1+t*(l.x2-l.x1),y:l.y1+t*(l.y2-l.y1)}; },
  rpv:(o,vs)=>{ const A=vs[0],B=vs[1],n=o.d.n,d=hyp(B.x-A.x,B.y-A.y); if(!d) return null; const h=d/2/Math.tan(Math.PI/n), cx=(A.x+B.x)/2-(B.y-A.y)/d*h, cy=(A.y+B.y)/2+(B.x-A.x)/d*h, a=o.d.i*TAU/n, c=Math.cos(a), s=Math.sin(a); return {x:cx+(A.x-cx)*c-(A.y-cy)*s,y:cy+(A.x-cx)*s+(A.y-cy)*c}; },
  seg:(o,vs)=>L2(vs[0].x,vs[0].y,vs[1].x,vs[1].y,'seg'), line:(o,vs)=>L2(vs[0].x,vs[0].y,vs[1].x,vs[1].y,'line'), ray:(o,vs)=>L2(vs[0].x,vs[0].y,vs[1].x,vs[1].y,'ray'), vec:(o,vs)=>L2(vs[0].x,vs[0].y,vs[1].x,vs[1].y,'vec'),
  perp:(o,vs)=>{ const p=vs[0], l=vs[1], dx=l.x2-l.x1, dy=l.y2-l.y1, n=hyp(dx,dy); return n?L2(p.x,p.y,p.x-dy/n,p.y+dx/n):null; },
  para:(o,vs)=>{ const p=vs[0], l=vs[1], dx=l.x2-l.x1, dy=l.y2-l.y1, n=hyp(dx,dy); return n?L2(p.x,p.y,p.x+dx/n,p.y+dy/n):null; },
  pbis:(o,vs)=>{ let a,b; if(vs.length===1){ a={x:vs[0].x1,y:vs[0].y1}; b={x:vs[0].x2,y:vs[0].y2}; } else { a=vs[0]; b=vs[1]; } const dx=b.x-a.x, dy=b.y-a.y, n=hyp(dx,dy), mx=(a.x+b.x)/2, my=(a.y+b.y)/2; return n?L2(mx,my,mx-dy/n,my+dx/n):null; },
  abis:(o,vs)=>{ const A=vs[0],B=vs[1],C=vs[2], n1=hyp(A.x-B.x,A.y-B.y), n2=hyp(C.x-B.x,C.y-B.y); if(!n1||!n2) return null; let ux=(A.x-B.x)/n1+(C.x-B.x)/n2, uy=(A.y-B.y)/n1+(C.y-B.y)/n2; const n=hyp(ux,uy); if(n<1e-9){ ux=-(A.y-B.y)/n1; uy=(A.x-B.x)/n1; } else { ux/=n; uy/=n; } return L2(B.x,B.y,B.x+ux,B.y+uy,'ray'); },
  tan:(o,vs,ps)=>{ const p=vs[0], q=ps[1].c==='K'?vs[1].q:circQ(vs[1]), a=2*q[0]*p.x+q[1]*p.y+q[3], b=q[1]*p.x+2*q[2]*p.y+q[4], c=q[3]*p.x+q[4]*p.y+2*q[5], n=hyp(a,b); if(!n) return null;
    const g=qg(q,p.x,p.y), on=Math.abs(qv(q,p.x,p.y))<=1e-7*(hyp(g[0],g[1])+1e-12)*(1+hyp(p.x,p.y)); if(on) return o.d.k?null:L2(p.x,p.y,p.x-b/n,p.y+a/n);
    const x0=-a*c/(n*n), y0=-b*c/(n*n), t=iLQ(L2(x0,y0,x0-b/n,y0+a/n),q)[o.d.k]; if(!t||(ps[1].c==='A'&&!inArc(vs[1],Math.atan2(t.y-vs[1].cy,t.x-vs[1].cx)))) return null; const r=L2(p.x,p.y,t.x,t.y); r.tx=t.x; r.ty=t.y; return r; },
  lineq:o=>{ const a=o.d.a, b=o.d.b, c=o.d.c, n=a*a+b*b; if(!n) return null; const x=-a*c/n, y=-b*c/n, m=Math.sqrt(n); return L2(x,y,x+b/m,y-a/m); },
  circ:(o,vs)=>({cx:vs[0].x,cy:vs[0].y,r:hyp(vs[1].x-vs[0].x,vs[1].y-vs[0].y)}),
  circr:(o,vs)=>o.d.r>0?{cx:vs[0].x,cy:vs[0].y,r:o.d.r}:null,
  comp:(o,vs)=>({cx:vs[2].x,cy:vs[2].y,r:hyp(vs[1].x-vs[0].x,vs[1].y-vs[0].y)}),
  circ3:(o,vs)=>{ const c=circum(vs[0],vs[1],vs[2]); return c?{cx:c.x,cy:c.y,r:hyp(vs[0].x-c.x,vs[0].y-c.y)}:null; },
  incirc:(o,vs)=>{ const c=incen(vs[0],vs[1],vs[2]); return c&&c.r>1e-12?{cx:c.x,cy:c.y,r:c.r}:null; },
  circeq:o=>({cx:o.d.cx,cy:o.d.cy,r:o.d.r}),
  semi:(o,vs)=>{ const A=vs[0],B=vs[1],cx=(A.x+B.x)/2,cy=(A.y+B.y)/2,r=hyp(A.x-B.x,A.y-B.y)/2; if(!r) return null; const a0=Math.atan2(B.y-cy,B.x-cx); return {cx:cx,cy:cy,r:r,a0:a0,a1:a0+Math.PI}; },
  arc:(o,vs)=>{ const C=vs[0],A=vs[1],B=vs[2],r=hyp(A.x-C.x,A.y-C.y); if(!r) return null; const a0=Math.atan2(A.y-C.y,A.x-C.x), sw=norm(Math.atan2(B.y-C.y,B.x-C.x)-a0)||TAU; return {cx:C.x,cy:C.y,r:r,a0:a0,a1:a0+sw}; },
  sector:(o,vs)=>{ const v=CALC.arc(o,vs); if(v) v.sec=true; return v; },
  poly:(o,vs)=>({pts:vs.map(p=>[p.x,p.y])}),
  ell:(o,vs)=>focal(vs[0],vs[1],vs[2],false), hyp:(o,vs)=>focal(vs[0],vs[1],vs[2],true),
  par:(o,vs)=>{ const F=vs[0], l=vs[1], t=tOn(l,F.x,F.y), hx=l.x1+t*(l.x2-l.x1), hy=l.y1+t*(l.y2-l.y1), d=hyp(F.x-hx,F.y-hy); if(d<1e-9) return null; return conShape({t:'par',vx:(F.x+hx)/2,vy:(F.y+hy)/2,f:d/2,th:Math.atan2(F.y-hy,F.x-hx)}); },
  coneq:o=>{ const sh=classify(o.d.q); return sh?conShape(sh):{q:o.d.q,sh:{t:'gen'}}; },
  tf:(o,vs,ps)=>{ const T=tfOf(o,vs); return T?mapVal(ps[0].c,vs[0],T):null; },
  ang:(o,vs)=>{ const A=vs[0],B=vs[1],C=vs[2]; if(!hyp(A.x-B.x,A.y-B.y)||!hyp(C.x-B.x,C.y-B.y)) return null; const a0=Math.atan2(A.y-B.y,A.x-B.x); let sw=norm(Math.atan2(C.y-B.y,C.x-B.x)-a0); if(sw>Math.PI) sw-=TAU; return {x:B.x,y:B.y,a0:a0,sw:sw,num:Math.abs(sw)*DEG}; },
  dist:(o,vs,ps)=>{ if(vs.length===1) return {num:hyp(vs[0].x2-vs[0].x1,vs[0].y2-vs[0].y1),lx:(vs[0].x1+vs[0].x2)/2,ly:(vs[0].y1+vs[0].y2)/2}; const p=vs[0]; if(ps[1].c==='P') return {num:hyp(vs[1].x-p.x,vs[1].y-p.y),lx:(p.x+vs[1].x)/2,ly:(p.y+vs[1].y)/2}; const l=vs[1], t=tOn(l,p.x,p.y), fx=l.x1+t*(l.x2-l.x1), fy=l.y1+t*(l.y2-l.y1); return {num:hyp(p.x-fx,p.y-fy),lx:(p.x+fx)/2,ly:(p.y+fy)/2,foot:[p.x,p.y,fx,fy]}; },
  area:(o,vs,ps)=>{ const v=vs[0], c=ps[0].c; if(c==='G'){ const m=pCen(v.pts); return {num:pArea(v.pts),lx:m[0],ly:m[1]}; } if(c==='C') return {num:Math.PI*v.r*v.r,lx:v.cx,ly:v.cy-v.r/2}; if(c==='A') return v.sec?{num:(v.a1-v.a0)/2*v.r*v.r,lx:v.cx+v.r/2*Math.cos((v.a0+v.a1)/2),ly:v.cy+v.r/2*Math.sin((v.a0+v.a1)/2)}:null; if(c==='K'&&v.sh.t==='ell') return {num:Math.PI*v.sh.a*v.sh.b,lx:v.sh.cx,ly:v.sh.cy}; return null; },
  slope:(o,vs)=>{ const l=vs[0], dx=l.x2-l.x1; return {num:Math.abs(dx)<1e-12?NaN:(l.y2-l.y1)/dx,lx:(l.x1+l.x2)/2,ly:(l.y1+l.y2)/2}; },
  locus:()=>({pts:[]}),
  num:o=>({num:o.d.v}),
  txt:o=>({lx:o.d.x,ly:o.d.y})
};
function calcOne(o){ if(o.ex){ const env=ENV||senv(); Object.keys(o.ex).forEach(f=>{ const v=evEx(o.ex[f],env); if(isFinite(v)) o.d[f]=v; }); } const ps=o.p.map(id=>byId[id]); if(ps.some(x=>!x||!x.val)){ o.val=null; return; } let v=null; try{ v=CALC[o.t](o,ps.map(x=>x.val),ps)||null; }catch(e){ v=null; } if(v&&o.c==='P'&&!(isFinite(v.x)&&isFinite(v.y))) v=null; o.val=v; }
function pass(){ ENV=senv(); try{ for(const o of S.objs) calcOne(o); } finally{ ENV=null; } }
function drvRange(o){ const par=O(o.p[0]); if(!par||!par.val) return null; const v=par.val;
  if(par.c==='C') return [0,TAU,true]; if(par.c==='A'||par.c==='G') return [0,1,par.c==='G'];
  if(par.c==='L'){ if(v.k==='seg'||v.k==='vec') return [0,1,false]; const w=P?P.v:{x0:-8,x1:8,y0:-6,y1:6}, ts=[[w.x0,w.y0],[w.x1,w.y0],[w.x0,w.y1],[w.x1,w.y1]].map(c=>tOn(v,c[0],c[1])), lo=Math.min.apply(null,ts), hi=Math.max.apply(null,ts), m=(hi-lo)*.5; return [v.k==='ray'?Math.max(0,lo-m):lo-m,hi+m,false]; }
  return null; }
function recalc(){
  byId={}; S.objs.forEach(o=>{ byId[o.id]=o; }); pass();
  S.objs.filter(o=>o.t==='locus').forEach(o=>{ const q=O(o.p[0]), d=O(o.p[1]); if(!q||!d||d.t!=='on'){ o.val=null; return; } const rg=drvRange(d); if(!rg){ o.val=null; return; }
    const keep=d.d.t, N=240, pts=[], from=S.objs.indexOf(d); for(let i=0;i<=N;i++){ d.d.t=rg[0]+(rg[1]-rg[0])*i/N; for(let j=from;j<S.objs.length;j++) if(S.objs[j].t!=='locus') calcOne(S.objs[j]); pts.push(q.val?[q.val.x,q.val.y]:null); }
    d.d.t=keep; for(let j=from;j<S.objs.length;j++) if(S.objs[j].t!=='locus') calcOne(S.objs[j]); o.val={pts:pts}; });
  S.objs.forEach(o=>{ if(o.tr&&o.val&&o.c==='P'){ const t=S.trails[o.id]||(S.trails[o.id]=[]), l=t[t.length-1]; if(!l||hyp(l[0]-o.val.x,l[1]-o.val.y)>1e-6){ t.push([o.val.x,o.val.y]); if(t.length>3000) t.shift(); } } });
}

/* ----- tên và mô tả ----- */
const SUBD='₀₁₂₃₄₅₆₇₈₉';
const un=s=>String(s).replace(/'''/g,'‴').replace(/''/g,'″').replace(/'/g,'′').replace(/\d/g,d=>SUBD[+d]);
function nm(o){ if(!o) return '?'; if(['seg','line','ray','vec'].indexOf(o.t)>=0||(o.t==='poly')) return o.p.map(id=>un((O(id)||{}).n||'?')).join(''); return un(o.n); }
function ref(o){ if(!o) return '?'; if(o.c==='C'||o.c==='A'){ const c=cenName(o); return '('+(c||un(o.n))+')'; } return nm(o); }
function cenName(o){ if(['circ','circr'].indexOf(o.t)>=0) return un(O(o.p[0]).n); if(o.t==='comp') return un(O(o.p[2]).n); if(o.t==='arc'||o.t==='sector') return un(O(o.p[0]).n); const c=S.objs.find(x=>x.t==='ctr'&&x.p[0]===o.id)||(o.t==='circ3'?S.objs.find(x=>x.t==='tc'&&x.d.k==='circ'&&x.p.join()===o.p.join()):null)||(o.t==='incirc'?S.objs.find(x=>x.t==='tc'&&x.d.k==='inc'&&x.p.join()===o.p.join()):null); return c?un(c.n):''; }
const it=s=>'<i>'+esc(s)+'</i>', f2=v=>fmt(v,2), hat=s=>'<span class="hat">'+esc(s)+'</span>';
function sgn(v,first){ const a=Math.abs(v); return (v<0?(first?'−':' − '):(first?'':' + '))+fmt(a,2); }
function eqLine(l){ const dx=l.x2-l.x1, dy=l.y2-l.y1; if(Math.abs(dx)<1e-9*(Math.abs(dy)+1e-300)) return it('x')+' = '+f2(l.x1); const k=+(dy/dx).toFixed(2), m=+(l.y1-dy/dx*l.x1).toFixed(2); let s=it('y')+' = '; if(k===0) return s+f2(m); s+=(k===1?'':k===-1?'−':f2(k))+it('x'); return s+(m?sgn(m,false):''); }
function eqGen(l){ let a=l.y2-l.y1, b=l.x1-l.x2, c=-(a*l.x1+b*l.y1); const n=hyp(a,b)||1; a/=n; b/=n; c/=n; if(a<-1e-9||(Math.abs(a)<1e-9&&b<0)){ a=-a; b=-b; c=-c; } const m=Math.max(Math.abs(a),Math.abs(b)), k=Math.abs(a)>1e-9&&Math.abs(b)>1e-9?Math.min(Math.abs(a),Math.abs(b)):m; a/=k; b/=k; c/=k; const t=(v,x,first)=>{ const r=+v.toFixed(2); if(!r) return ''; const A=Math.abs(r); return (r<0?(first?'−':' − '):(first?'':' + '))+(A===1?'':fmt(A,2))+it(x); }; const s1=t(a,'x',true), s2=t(b,'y',!s1), r=+c.toFixed(2); return s1+s2+(r?sgn(r,false):'')+' = 0'; }
function eqCirc(v){ const t=(x,c)=>{ const r=+c.toFixed(2); return r?'('+it(x)+sgn(-r,false)+')²':it(x)+'²'; }; return t('x',v.cx)+' + '+t('y',v.cy)+' = '+f2(v.r*v.r); }
const TFN={refl:'phép đối xứng trục',reflp:'phép đối xứng tâm',rot:'phép quay',trans:'phép tịnh tiến',dil:'phép vị tự'}, TCN={cent:'trọng tâm',ortho:'trực tâm',circ:'tâm đường tròn ngoại tiếp',inc:'tâm đường tròn nội tiếp'};
function tfText(o){ const k=o.d.k, r=O(o.p[1]); return TFN[k]+(k==='refl'?' '+it(nm(r)):k==='reflp'?' '+it(nm(r)):k==='rot'?' tâm '+it(nm(r))+', góc '+fmt(o.d.a,1)+'°':k==='trans'?(o.p.length>2?' theo <span class="vecn">'+esc(nm(r)+nm(O(o.p[2])))+'</span>':' theo <span class="vecn">'+esc(nm(r))+'</span>'):' tâm '+it(nm(r))+', tỉ số '+it('k')+' = '+f2(o.d.r)); }
const note=s=>' <span class="hint">'+s+'</span>';
function desc(o){ const v=o.val, n=it(nm(o)), ps=o.p.map(O); if(!v&&o.t!=='txt') return n+note('không xác định');
  switch(o.c){
    case 'P': { const base=n+'('+f2(v.x)+' ; '+f2(v.y)+')'; const t=o.t;
      return base+(t==='on'?note('thuộc '+esc(ref(ps[0]))):t==='mid'?note('trung điểm của '+esc(ps.length===1?nm(ps[0]):nm(ps[0])+nm(ps[1]))):t==='int'?note('giao điểm của '+esc(ref(ps[0]))+' và '+esc(ref(ps[1]))):t==='ctr'?note('tâm của '+esc(ref(ps[0]))):t==='tc'?note(TCN[o.d.k]+' △'+esc(ps.map(nm).join(''))):t==='foot'?note('hình chiếu của '+esc(nm(ps[0]))+' trên '+esc(nm(ps[1]))):t==='tf'?note('ảnh của '+esc(nm(ps[0]))+' qua '+tfText(o)):t==='rpv'?note('đỉnh đa giác đều'):''); }
    case 'L': { const t=o.t, len=hyp(v.x2-v.x1,v.y2-v.y1);
      if(v.k==='seg') return n+' = '+f2(len)+(t==='tf'?note('ảnh của '+esc(nm(ps[0]))+' qua '+tfText(o)):'');
      if(v.k==='vec') return '<span class="vecn">'+esc(nm(o))+'</span> = ('+f2(v.x2-v.x1)+' ; '+f2(v.y2-v.y1)+')'+note('độ dài '+f2(len));
      if(t==='ray') return 'Tia '+n; if(t==='abis') return n+note('phân giác của '+hat(ps.map(nm).join('')));
      const eq=': '+eqLine(v); return (t==='line'?'Đường thẳng '+n+eq:n+eq)+(t==='perp'?note('vuông góc với '+esc(nm(ps[1]))+' tại/qua '+esc(nm(ps[0]))):t==='para'?note('song song với '+esc(nm(ps[1]))+', qua '+esc(nm(ps[0]))):t==='pbis'?note('trung trực của '+esc(ps.length===1?nm(ps[0]):nm(ps[0])+nm(ps[1]))):t==='tan'?note('tiếp tuyến của '+esc(ref(ps[1]))+' qua '+esc(nm(ps[0]))):t==='tf'?note('ảnh của '+esc(nm(ps[0]))+' qua '+tfText(o)):''); }
    case 'C': { const c=cenName(o); return 'Đường tròn ('+it(c||un(o.n))+')'+': '+it('r')+' = '+f2(v.r)+(o.t==='circ3'?note('ngoại tiếp △'+esc(ps.map(nm).join(''))):o.t==='incirc'?note('nội tiếp △'+esc(ps.map(nm).join(''))):o.t==='tf'?note('ảnh của '+esc(ref(ps[0]))+' qua '+tfText(o)):''); }
    case 'A': { const sw=(v.a1-v.a0); return (o.t==='semi'?'Nửa đường tròn đường kính '+it(nm(ps[0])+nm(ps[1])):(v.sec?'Hình quạt':'Cung tròn')+' tâm '+it(cenName(o)||'?')+': '+f2(sw*DEG)+'°')+note(v.sec?it('S')+' = '+f2(sw/2*v.r*v.r):'độ dài '+f2(sw*v.r)); }
    case 'G': { const k=v.pts.length; return (k===3?'Tam giác ':k===4?'Tứ giác ':'Đa giác ')+n+note(it('P')+' = '+f2(pPerim(v.pts))+' ; '+it('S')+' = '+f2(pArea(v.pts))); }
    case 'K': { const sh=v.sh, nmK=it(un(o.n)); if(sh.t==='ell') return 'Elip '+nmK+note(it('a')+' = '+f2(sh.a)+' ; '+it('b')+' = '+f2(sh.b)+' ; 2'+it('c')+' = '+f2(2*Math.sqrt(Math.max(0,sh.a*sh.a-sh.b*sh.b)))); if(sh.t==='hyp') return 'Hypebol '+nmK+note(it('a')+' = '+f2(sh.a)+' ; '+it('b')+' = '+f2(sh.b)+' ; 2'+it('c')+' = '+f2(2*hyp(sh.a,sh.b))); if(sh.t==='par') return 'Parabol '+nmK+note('tham số tiêu '+it('p')+' = '+f2(2*sh.f)); return 'Đường bậc hai '+nmK+(o.d.src?note(esc(o.d.src)):''); }
    case 'M': { if(o.t==='ang') return hat(ps.map(nm).join(''))+' = '+fmt(v.num,1)+'°'; if(o.t==='dist') return (ps.length===1?it(nm(ps[0])):ps[1].c==='P'?it(nm(ps[0])+nm(ps[1])):it('d')+'('+it(nm(ps[0]))+', '+it(nm(ps[1]))+')')+' = '+f2(v.num); if(o.t==='area') return it('S')+'<sub>'+esc(ref(ps[0]))+'</sub> = '+f2(v.num); return 'Hệ số góc của '+it(nm(ps[0]))+': '+it('k')+' = '+(isFinite(v.num)?f2(v.num):'không xác định'); }
    case 'X': return 'Quỹ tích của '+it(nm(ps[0]))+' khi '+it(nm(ps[1]))+' thay đổi';
    case 'T': return 'Ghi chú: '+esc(o.d.s);
    case 'N': return it(o.n)+' = '+fmt(v.num,3)+note('thanh trượt từ '+fmt(o.d.min,3)+' đến '+fmt(o.d.max,3));
  } return n; }
function mText(o){ const v=o.val, ps=o.p.map(O); if(o.t==='ang') return fmt(v.num,1)+'°'; if(o.t==='dist') return (ps.length===1?nm(ps[0]):ps[1].c==='P'?nm(ps[0])+nm(ps[1]):'d('+nm(ps[0])+', '+nm(ps[1])+')')+' = '+f2(v.num); if(o.t==='area') return 'S = '+f2(v.num); return 'k = '+(isFinite(v.num)?f2(v.num):'—'); }

/* ----- tạo, xóa, hoàn tác ----- */
function autoName(o){ const used=new Set(S.objs.map(x=>x.n)); if(o.c==='P'){ if(o.t==='tf'){ let b=(O(o.p[0])||{n:'A'}).n.replace(/'+$/,''); for(let i=0;i<3;i++){ b+="'"; if(!used.has(b)) return b; } } for(let k=0;;k++) for(let i=0;i<26;i++){ const n=String.fromCharCode(65+i)+(k||''); if(!used.has(n)) return n; } }
  if(o.c==='N'){ for(const n of 'abcdkmnpqrstuvw') if(!used.has(n)) return n; }
  const pre={L:'d',C:'c',A:'c',G:'p',K:'k',M:'m',X:'q',T:'t',N:'a'}[o.c]; for(let k=1;;k++) if(!used.has(pre+k)) return pre+k; }
function add(t,p,d,ex){ p=p||[]; d=d||{}; const c=t==='tf'?O(p[0]).c:CLS[t];
  if(t!=='pt'&&t!=='on'&&t!=='txt'){ const js=JSON.stringify(d), same=S.objs.find(o=>o.t===t&&o.p.join()===p.join()&&JSON.stringify(o.d)===js); if(same){ same.hid=false; return same; } }
  const o=Object.assign({id:S.seq++,t:t,c:c,p:p,d:d},ex||{}); if(CURG!==null&&o.g===undefined) o.g=CURG; if(!o.n) o.n=autoName(o); if(o.col===undefined) o.col=c==='P'?(t==='pt'?0:t==='on'?5:-1):c==='G'?0:c==='K'?3:c==='M'?2:c==='X'?1:(t==='tf'?1:-1);
  S.objs.push(o); byId[o.id]=o; calcOne(o); return o; }
function removeObj(id){ const dead=new Set([id]); let ch=true; while(ch){ ch=false; S.objs.forEach(o=>{ if(!dead.has(o.id)&&(o.p.some(q=>dead.has(q))||(o.dep||[]).some(q=>dead.has(q)))){ dead.add(o.id); ch=true; } }); } S.objs=S.objs.filter(o=>!dead.has(o.id)); dead.forEach(i=>{ delete S.anim[i]; delete S.trails[i]; }); if(dead.has(S.cur)) S.cur=null; S.sel=S.sel.filter(i=>!dead.has(i)); return dead.size; }
const ser=()=>JSON.stringify({o:S.objs,s:S.seq},(k,v)=>k==='val'?undefined:v);
function snap(){ const j=ser(); if(S.undo[S.undo.length-1]!==j){ S.undo.push(j); if(S.undo.length>100) S.undo.shift(); S.redo=[]; } }
function load(j){ const d=JSON.parse(j); S.objs=d.o; S.seq=d.s; S.sel=[]; S.cur=null; S.trails={}; S.anim={}; recalc(); refresh(); }
function undo(){ const cur=ser(); let j=S.undo.pop(); while(j===cur&&S.undo.length) j=S.undo.pop(); if(j===undefined||j===cur) return; S.redo.push(cur); load(j); }
function redo(){ if(!S.redo.length) return; S.undo.push(ser()); load(S.redo.pop()); }
function save(){ try{ localStorage.setItem('toanpad.geo',ser()); }catch(e){} }

/* ----- vẽ ----- */
const colOf=o=>o.col>=0?GCOL[o.col%GCOL.length]:cssv('--ink');
const FNT='"Noto Serif",Cambria,"Times New Roman",serif';
function txt(ctx,s,X,Y,color,size,italic){ ctx.font=(italic?'italic ':'')+(size||13)+'px '+FNT; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.lineWidth=4; ctx.lineJoin='round'; ctx.strokeStyle=cssv('--paper'); ctx.strokeText(s,X,Y); ctx.fillStyle=color; ctx.fillText(s,X,Y); }
function lineEnds(l){ const dx=l.x2-l.x1, dy=l.y2-l.y1, n=hyp(dx,dy); if(!n) return null; if(l.k==='seg'||l.k==='vec') return [l.x1,l.y1,l.x2,l.y2]; const w=P.v, cx=(w.x0+w.x1)/2, cy=(w.y0+w.y1)/2, R=hyp(w.x1-w.x0,w.y1-w.y0), t=((cx-l.x1)*dx+(cy-l.y1)*dy)/n/n, fx=l.x1+t*dx, fy=l.y1+t*dy; if(hyp(fx-cx,fy-cy)>R) return null; const ux=dx/n*R, uy=dy/n*R; return [fx-ux,fy-uy,fx+ux,fy+uy]; }
function path(ctx,o){ const v=o.val, X=P.X, Y=P.Y, sc=P.W/(P.v.x1-P.v.x0); ctx.beginPath();
  if(o.c==='L'){ let e=lineEnds(v); if(!e) return false; if(v.k==='ray'){ const far=hyp(v.x1-(P.v.x0+P.v.x1)/2,v.y1-(P.v.y0+P.v.y1)/2)+hyp(P.v.x1-P.v.x0,P.v.y1-P.v.y0), n=hyp(v.x2-v.x1,v.y2-v.y1); e=[v.x1,v.y1,v.x1+(v.x2-v.x1)/n*far,v.y1+(v.y2-v.y1)/n*far]; } ctx.moveTo(X(e[0]),Y(e[1])); ctx.lineTo(X(e[2]),Y(e[3])); return true; }
  if(o.c==='C'){ if(v.r*sc>1e5) return false; ctx.arc(X(v.cx),Y(v.cy),v.r*sc,0,TAU); return true; }
  if(o.c==='A'){ if(v.r*sc>1e5) return false; if(v.sec) ctx.moveTo(X(v.cx),Y(v.cy)); ctx.arc(X(v.cx),Y(v.cy),v.r*sc,-v.a0,-v.a1,true); if(v.sec) ctx.closePath(); return true; }
  if(o.c==='G'){ v.pts.forEach((p,i)=>{ if(i) ctx.lineTo(X(p[0]),Y(p[1])); else ctx.moveTo(X(p[0]),Y(p[1])); }); ctx.closePath(); return true; }
  if(o.c==='K'){ const sh=v.sh, co=Math.cos(sh.th||0), si=Math.sin(sh.th||0), R=hyp(P.v.x1-P.v.x0,P.v.y1-P.v.y0)*1.5;
    if(sh.t==='ell'){ ctx.ellipse(X(sh.cx),Y(sh.cy),sh.a*sc,sh.b*sc,-sh.th,0,TAU); return true; }
    if(sh.t==='hyp'){ const far=R+hyp(sh.cx-(P.v.x0+P.v.x1)/2,sh.cy-(P.v.y0+P.v.y1)/2), T=Math.asinh(far/sh.b)+.2; [1,-1].forEach(s=>{ for(let i=0;i<=160;i++){ const t=-T+2*T*i/160, u=s*sh.a*Math.cosh(t), w=sh.b*Math.sinh(t), x=X(sh.cx+u*co-w*si), y=Y(sh.cy+u*si+w*co); if(i) ctx.lineTo(x,y); else ctx.moveTo(x,y); } }); return true; }
    if(sh.t==='par'){ const far=R+hyp(sh.vx-(P.v.x0+P.v.x1)/2,sh.vy-(P.v.y0+P.v.y1)/2), T=Math.sqrt(4*sh.f*far)+far*.05; for(let i=0;i<=200;i++){ const w=-T+2*T*i/200, u=w*w/(4*sh.f), x=X(sh.vx+u*co-w*si), y=Y(sh.vy+u*si+w*co); if(i) ctx.lineTo(x,y); else ctx.moveTo(x,y); } return true; }
    return 'gen'; }
  return false; }
function stroke(ctx,o,color,w,dash){ const r=path(ctx,o); if(!r) return; if(r==='gen'){ gContour(ctx,P,(x,y)=>qv(o.val.q,x,y),color,w,!!dash); return; } ctx.strokeStyle=color; ctx.lineWidth=w; ctx.setLineDash(dash?[7,5]:[]); ctx.lineJoin='round'; ctx.lineCap='round'; ctx.stroke(); ctx.setLineDash([]); }
function render(ctx){
  const X=P.X, Y=P.Y, acc=cssv('--accent'), ink=cssv('--ink'), hot=new Set(S.sel); if(S.cur!=null) hot.add(S.cur);
  const lim=stepLim(); if(S.step!=null){ const lo=stepLim(S.step-1); S.objs.forEach((o,i)=>{ if(i>lo&&i<=lim) hot.add(o.id); }); }
  const vis=S.objs.filter((o,i)=>o.val&&!o.hid&&i<=lim), by=c=>vis.filter(o=>c.indexOf(o.c)>=0);
  by('G').concat(by('A').filter(o=>o.val.sec)).forEach(o=>{ if(o.fill===false) return; path(ctx,o); ctx.globalAlpha=.13; ctx.fillStyle=colOf(o); ctx.fill(); ctx.globalAlpha=1; });
  Object.keys(S.trails).forEach(id=>{ const o=O(+id), t=S.trails[id]; if(!o||o.hid||S.objs.indexOf(o)>lim) return; ctx.fillStyle=colOf(o); ctx.globalAlpha=.55; t.forEach(p=>{ ctx.beginPath(); ctx.arc(X(p[0]),Y(p[1]),1.6,0,TAU); ctx.fill(); }); ctx.globalAlpha=1; });
  by('X').forEach(o=>{ ctx.beginPath(); let pen=false, px=0, py=0; const lim=Math.max(P.W,P.H)*.6; o.val.pts.forEach(p=>{ if(!p){ pen=false; return; } const x=X(p[0]), y=Y(p[1]); if(!isFinite(x)||!isFinite(y)||Math.abs(x)>1e5||Math.abs(y)>1e5){ pen=false; return; } if(pen&&hyp(x-px,y-py)<lim) ctx.lineTo(x,y); else ctx.moveTo(x,y); pen=true; px=x; py=y; }); if(hot.has(o.id)){ ctx.strokeStyle=acc; ctx.globalAlpha=.28; ctx.lineWidth=8; ctx.stroke(); ctx.globalAlpha=1; } ctx.strokeStyle=colOf(o); ctx.lineWidth=o.w||2; ctx.setLineDash(o.dash?[7,5]:[]); ctx.stroke(); ctx.setLineDash([]); });
  by('KCAGL').forEach(o=>{ const w=o.w||(o.c==='G'?1.8:2); if(hot.has(o.id)&&path(ctx,o)!=='gen'){ ctx.strokeStyle=acc; ctx.globalAlpha=.28; ctx.lineWidth=w+7; ctx.lineCap='round'; ctx.stroke(); ctx.globalAlpha=1; }
    stroke(ctx,o,hot.has(o.id)&&o.c==='K'&&o.val.sh.t==='gen'?acc:colOf(o),w,o.dash);
    if(o.c==='L'){ const v=o.val, x1=X(v.x1), y1=Y(v.y1), x2=X(v.x2), y2=Y(v.y2), n=hyp(x2-x1,y2-y1); if(!n) return; const ux=(x2-x1)/n, uy=(y2-y1)/n; ctx.strokeStyle=ctx.fillStyle=colOf(o); ctx.lineWidth=w;
      if(v.k==='vec'){ ctx.beginPath(); ctx.moveTo(x2,y2); ctx.lineTo(x2-11*ux+4.5*uy,y2-11*uy-4.5*ux); ctx.lineTo(x2-11*ux-4.5*uy,y2-11*uy+4.5*ux); ctx.closePath(); ctx.fill(); }
      if(o.tick&&(v.k==='seg')){ const mx=(x1+x2)/2, my=(y1+y2)/2; ctx.lineWidth=1.5; ctx.beginPath(); for(let i=0;i<o.tick;i++){ const s=(i-(o.tick-1)/2)*4.5; ctx.moveTo(mx+s*ux-6*uy,my+s*uy+6*ux); ctx.lineTo(mx+s*ux+6*uy,my+s*uy-6*ux); } ctx.stroke(); }
      const auto=['perp','para','pbis','abis','tan','lineq'].indexOf(o.t)>=0||(o.t==='tf'&&v.k!=='seg'); if(S.names&&(o.lab===true||(o.lab===undefined&&auto))){ let bx=x1, by2=y1; if(bx<20||bx>P.W-20||by2<20||by2>P.H-20){ const e=lineEnds(v); if(e){ bx=(X(e[0])+X(e[2]))/2; by2=(Y(e[1])+Y(e[3]))/2; } } txt(ctx,nm(o),bx+70*ux+11*uy,by2+70*uy-11*ux,colOf(o),13,true); }
      if(o.sv&&v.k==='seg') txt(ctx,f2(hyp(v.x2-v.x1,v.y2-v.y1)),(x1+x2)/2-13*uy,(y1+y2)/2+13*ux,colOf(o),12); }
    else if(S.names&&o.lab===true){ const v=o.val; if(o.c==='C'||o.c==='A') txt(ctx,ref(o),X(v.cx+v.r*.7071)+14,Y(v.cy+v.r*.7071)-10,colOf(o),13,true); else if(o.c==='G'){ const m=pCen(v.pts); txt(ctx,nm(o),X(m[0]),Y(m[1]),colOf(o),13,true); } } });
  by('M').forEach(o=>{ const v=o.val, col=colOf(o), sel=hot.has(o.id);
    if(o.t==='ang'){ const bx=X(v.x), by2=Y(v.y), R=22, a1=v.a0+v.sw; ctx.strokeStyle=col; ctx.lineWidth=sel?2.4:1.5;
      if(Math.abs(v.num-90)<.05){ const s=12, ux=Math.cos(v.a0), uy=-Math.sin(v.a0), wx=Math.cos(a1), wy=-Math.sin(a1); ctx.beginPath(); ctx.moveTo(bx+ux*s,by2+uy*s); ctx.lineTo(bx+(ux+wx)*s,by2+(uy+wy)*s); ctx.lineTo(bx+wx*s,by2+wy*s); ctx.stroke(); }
      else { ctx.beginPath(); ctx.moveTo(bx,by2); ctx.arc(bx,by2,R,-v.a0,-a1,v.sw>0); ctx.closePath(); ctx.globalAlpha=.16; ctx.fillStyle=col; ctx.fill(); ctx.globalAlpha=1; for(let i=0;i<(o.tick||1);i++){ ctx.beginPath(); ctx.arc(bx,by2,R-i*4,-v.a0,-a1,v.sw>0); ctx.stroke(); } }
      if(o.lab!==false){ const m=v.a0+v.sw/2; txt(ctx,mText(o),bx+(R+17)*Math.cos(m),by2-(R+17)*Math.sin(m),col,12); } return; }
    if(v.foot){ ctx.strokeStyle=col; ctx.lineWidth=1.3; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(X(v.foot[0]),Y(v.foot[1])); ctx.lineTo(X(v.foot[2]),Y(v.foot[3])); ctx.stroke(); ctx.setLineDash([]); }
    else if(o.t==='dist'&&o.p.length===2){ const a=O(o.p[0]).val, b=O(o.p[1]).val; ctx.strokeStyle=col; ctx.lineWidth=1.2; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(X(a.x),Y(a.y)); ctx.lineTo(X(b.x),Y(b.y)); ctx.stroke(); ctx.setLineDash([]); }
    txt(ctx,mText(o),X(v.lx),Y(v.ly)-(o.t==='area'?0:13),sel?acc:col,13); });
  by('T').forEach(o=>txt(ctx,o.d.s,X(o.val.lx),Y(o.val.ly),hot.has(o.id)?acc:colOf(o),14));
  /* xem trước khi đang dựng */
  if(S.sel.length&&S.hover&&S.tool!=='move'){ const l=O(S.sel[S.sel.length-1]); if(l&&l.c==='P'&&l.val){ ctx.strokeStyle=acc; ctx.lineWidth=1.3; ctx.setLineDash([5,5]); ctx.beginPath(); if(S.tool==='poly'){ S.sel.forEach((id,i)=>{ const q=O(id).val; if(i) ctx.lineTo(X(q.x),Y(q.y)); else ctx.moveTo(X(q.x),Y(q.y)); }); } else ctx.moveTo(X(l.val.x),Y(l.val.y)); ctx.lineTo(S.hover[0],S.hover[1]); if(S.tool==='circ'&&S.sel.length===1){ ctx.moveTo(X(l.val.x)+hyp(S.hover[0]-X(l.val.x),S.hover[1]-Y(l.val.y)),Y(l.val.y)); ctx.arc(X(l.val.x),Y(l.val.y),hyp(S.hover[0]-X(l.val.x),S.hover[1]-Y(l.val.y)),0,TAU); } ctx.stroke(); ctx.setLineDash([]); } }
  P.segs=[]; by('LGCA').forEach(o=>{ const v=o.val; if(o.c==='L'){ const e=lineEnds(v); if(e) P.segs.push([X(e[0]),Y(e[1]),X(e[2]),Y(e[3])]); } else { const Q=o.c==='G'?v.pts:Array.from({length:40},(_,i)=>[v.cx+v.r*Math.cos(i*TAU/40),v.cy+v.r*Math.sin(i*TAU/40)]); Q.forEach((q,i)=>{ const z=Q[(i+1)%Q.length]; P.segs.push([X(q[0]),Y(q[1]),X(z[0]),Y(z[1])]); }); } });
  by('P').forEach(o=>{ const v=o.val, x=X(v.x), y=Y(v.y); if(x<-30||x>P.W+30||y<-30||y>P.H+30) return; if(hot.has(o.id)){ ctx.beginPath(); ctx.arc(x,y,10,0,TAU); ctx.fillStyle=acc; ctx.globalAlpha=.25; ctx.fill(); ctx.globalAlpha=1; }
    const free=o.t==='pt'||o.t==='on'; gDot(ctx,P,v.x,v.y,colOf(o),S.names&&o.lab!==false?nm(o)+(o.sv?'('+f2(v.x)+' ; '+f2(v.y)+')':''):'',false,free?4.5:3.6); });
}

/* ----- bấm trúng đối tượng ----- */
function dPix(o,px,py){ const v=o.val, x=P.ux(px), y=P.uy(py), sc=P.W/(P.v.x1-P.v.x0);
  switch(o.c){
    case 'P': return {d:hyp(P.X(v.x)-px,P.Y(v.y)-py)};
    case 'L': return {d:dLine(v,x,y)*sc};
    case 'C': return {d:Math.abs(hyp(x-v.cx,y-v.cy)-v.r)*sc};
    case 'A': { const a=Math.atan2(y-v.cy,x-v.cx), e=t=>hyp(x-v.cx-v.r*Math.cos(t),y-v.cy-v.r*Math.sin(t)); let d=inArc(v,a)?Math.abs(hyp(x-v.cx,y-v.cy)-v.r):Math.min(e(v.a0),e(v.a1)); if(v.sec) d=Math.min(d,dLine(L2(v.cx,v.cy,v.cx+v.r*Math.cos(v.a0),v.cy+v.r*Math.sin(v.a0),'seg'),x,y),dLine(L2(v.cx,v.cy,v.cx+v.r*Math.cos(v.a1),v.cy+v.r*Math.sin(v.a1),'seg'),x,y)); return {d:d*sc}; }
    case 'G': { let best=1e18, e=-1; v.pts.forEach((p,i)=>{ const q=v.pts[(i+1)%v.pts.length], d=dLine(L2(p[0],p[1],q[0],q[1],'seg'),x,y); if(d<best){ best=d; e=i; } }); if(best*sc>9&&inPoly(v.pts,x,y)) return {d:60,inside:true}; return {d:best*sc,edge:e}; }
    case 'K': { const g=qg(v.q,x,y), n=hyp(g[0],g[1]); return {d:n?Math.abs(qv(v.q,x,y))/n*sc:1e9}; }
    case 'M': { if(o.t==='ang'){ const m=v.a0+v.sw/2; return {d:hyp(P.X(v.x)+24*Math.cos(m)-px,P.Y(v.y)-24*Math.sin(m)-py)-10}; } return {d:hyp(P.X(v.lx)-px,P.Y(v.ly)-(o.t==='area'?0:13)-py)-14}; }
    case 'T': return {d:hyp(P.X(v.lx)-px,P.Y(v.ly)-py)-14};
    case 'X': { let b=1e18; v.pts.forEach(p=>{ if(p) b=Math.min(b,hyp(P.X(p[0])-px,P.Y(p[1])-py)); }); return {d:b}; }
  } return null; }
function hits(px,py){ const r=[], lim=stepLim(); for(let i=0;i<S.objs.length&&i<=lim;i++){ const o=S.objs[i]; if(o.hid||!o.val||o.c==='N') continue; const h=dPix(o,px,py); if(!h) continue; if(h.inside){ r.push({o:o,d:60,inside:true}); continue; } if(h.d<=(o.c==='P'?14:9)) r.push({o:o,d:h.d-(o.c==='P'?30:o.c==='G'?-1:0),edge:h.edge}); } return r.sort((a,b)=>a.d-b.d); }
function setOn(o,x,y){ const par=O(o.p[0]), v=par.val; if(!v) return;
  if(par.c==='L') o.d.t=tOn(v,x,y); else if(par.c==='C') o.d.t=Math.atan2(y-v.cy,x-v.cx);
  else if(par.c==='A'){ const sw=v.a1-v.a0, f=norm(Math.atan2(y-v.cy,x-v.cx)-v.a0)/sw; o.d.t=f<=1?f:(f>(1+TAU/sw)/2?0:1); }
  else if(par.c==='G'){ let best=1e18; v.pts.forEach((p,i)=>{ const q=v.pts[(i+1)%v.pts.length], l=L2(p[0],p[1],q[0],q[1],'seg'), d=dLine(l,x,y); if(d<best){ best=d; o.d.t=(i+clampT(l,tOn(l,x,y)))/v.pts.length; } }); }
  else { o.d.x=x; o.d.y=y; } }
function snapXY(x,y){ if(!S.snap||!P) return [x,y]; const s=niceStep((P.v.x1-P.v.x0)/Math.max(3,P.W/80)); return [Math.round(x/s)*s+0,Math.round(y/s)*s+0]; }
function ptAt(px,py,hs){ const x=P.ux(px), y=P.uy(py), cv=hs.filter(h=>!h.inside&&'LCAKG'.indexOf(h.o.c)>=0);
  for(let i=0;i<cv.length&&i<3;i++) for(let j=i+1;j<cv.length&&j<4;j++){ const sl=inter(cv[i].o,cv[j].o); let bk=-1, bd=16; sl.forEach((p,k)=>{ if(!p) return; const d=hyp(P.X(p.x)-px,P.Y(p.y)-py); if(d<bd){ bd=d; bk=k; } }); if(bk>=0) return add('int',[cv[i].o.id,cv[j].o.id],{k:bk}); }
  if(cv.length){ const o=add('on',[cv[0].o.id],{t:0,x:x,y:y}); setOn(o,x,y); calcOne(o); return o; }
  const q=snapXY(x,y); return add('pt',[],{x:q[0],y:q[1]}); }
function edgeSeg(g,e){ const n=g.p.length; return add('seg',[g.p[e],g.p[(e+1)%n]],{}); }

/* ----- công cụ ----- */
const pl=ids=>O(ids[0]).c==='P'&&!(O(ids[1]).c==='P')?ids:[ids[1],ids[0]];
const num=k=>{ const t=String(S.opt[k]).replace(',','.').replace('°',''), x=evx(t); if(x){ PENDX.push(x); return x.v; } return val(t); };
function mkTf(k,src,refs,d){
  /* ảnh của cả hình mang cùng số dấu phẩy: A′B′C′; đã có B′ thì cả hình là A″B″C″ */
  const base=src.p.map(i=>(O(i)||{n:'A'}).n.replace(/'+$/,'')), used=new Set(S.objs.map(x=>x.n)); let mk=''; for(const q of ["'","''","'''"]) if(base.every((b,i)=>!used.has(b+q)&&base.indexOf(b)===i)){ mk=q; break; }
  const one=(id,i)=>add('tf',[id].concat(refs),Object.assign({k:k},d),mk?{n:base[i]+mk}:null).id;
  if(src.t==='poly') return add('poly',src.p.map(one),{},{col:1}); if(['seg','line','ray','vec'].indexOf(src.t)>=0) return add(src.t,src.p.map(one),{},{col:1}); return add('tf',[src.id].concat(refs),Object.assign({k:k},d)); }
function triIds(ids){ if(ids.length===3) return ids; const g=O(ids[0]); return g.p.length===3?g.p.slice():null; }
const MK={
  int:ids=>{ const a=O(ids[0]), b=O(ids[1]), sl=inter(a,b), r=[]; sl.forEach((p,k)=>{ if(p) r.push(add('int',ids,{k:k})); }); return r.length?r:'Hai đối tượng này không cắt nhau (hoặc chưa hỗ trợ tìm giao điểm của hai đường conic).'; },
  mid:ids=>add('mid',ids,{}), ctr:ids=>{ const o=add('ctr',ids,{}); if(!o.val){ removeObj(o.id); return 'Đường này không có tâm.'; } return o; },
  foot:ids=>add('foot',pl(ids),{}), seg:ids=>add('seg',ids,{}), line:ids=>add('line',ids,{}), ray:ids=>add('ray',ids,{}), vec:ids=>add('vec',ids,{}),
  seglen:(ids,r)=>{ if(r===undefined) r=num('seglen'); if(!(r>0)) return 'Độ dài phải là số dương.'; const c=add('circr',ids,{r:r},{hid:true}), b=add('on',[c.id],{t:0}); return add('seg',[ids[0],b.id],{}); },
  perp:ids=>add('perp',pl(ids),{}), para:ids=>add('para',pl(ids),{}), pbis:ids=>add('pbis',ids,{}), abis:ids=>add('abis',ids,{}),
  tan:ids=>{ const q=pl(ids), a=add('tan',q,{k:0}), b=add('tan',q,{k:1}); const r=[a,b].filter(o=>{ if(o.val) return true; removeObj(o.id); return false; }); return r.length?r:'Không có tiếp tuyến: điểm nằm phía trong đường cong.'; },
  poly:ids=>ids.length>=3?add('poly',ids,{}):'Đa giác cần ít nhất 3 đỉnh.',
  rpoly:(ids,n)=>{ if(n===undefined) n=num('rpoly'); n=Math.round(n); if(!(n>=3&&n<=24)) return 'Số cạnh phải từ 3 đến 24.'; const vs=ids.slice(); for(let i=2;i<n;i++) vs.push(add('rpv',ids,{n:n,i:i}).id); return add('poly',vs,{}); },
  circ:ids=>add('circ',ids,{}), circr:(ids,r)=>{ if(r===undefined) r=num('circr'); return r>0?add('circr',ids,{r:r}):'Bán kính phải là số dương.'; }, circ3:ids=>add('circ3',ids,{}), comp:ids=>add('comp',ids,{}),
  semi:ids=>add('semi',ids,{}), arc:ids=>add('arc',ids,{}), sector:ids=>add('sector',ids,{},{col:4}),
  incirc:ids=>{ const t=triIds(ids); return t?add('incirc',t,{}):'Hãy chọn một tam giác.'; },
  ell:ids=>add('ell',ids,{}), hyp:ids=>add('hyp',ids,{}), par:ids=>{ const o=add('par',pl(ids),{}); if(!o.val){ removeObj(o.id); return 'Tiêu điểm không được nằm trên đường chuẩn.'; } return o; },
  cent:ids=>{ const t=triIds(ids); return t?add('tc',t,{k:'cent'}):'Hãy chọn một tam giác.'; }, ortho:ids=>{ const t=triIds(ids); return t?add('tc',t,{k:'ortho'}):'Hãy chọn một tam giác.'; },
  circc:ids=>{ const t=triIds(ids); return t?add('tc',t,{k:'circ'}):'Hãy chọn một tam giác.'; }, inc:ids=>{ const t=triIds(ids); return t?add('tc',t,{k:'inc'}):'Hãy chọn một tam giác.'; },
  refl:ids=>mkTf('refl',O(ids[0]),[ids[1]],{}), reflp:ids=>mkTf('reflp',O(ids[0]),[ids[1]],{}),
  rot:(ids,a)=>{ if(a===undefined) a=num('rot'); return isFinite(a)?mkTf('rot',O(ids[0]),[ids[1]],{a:a}):'Góc quay chưa hợp lệ.'; },
  trans:ids=>mkTf('trans',O(ids[0]),ids.slice(1),{}),
  dil:(ids,r)=>{ if(r===undefined) r=num('dil'); return isFinite(r)&&r!==0?mkTf('dil',O(ids[0]),[ids[1]],{r:r}):'Tỉ số vị tự phải khác 0.'; },
  mang:ids=>add('ang',ids,{}), mdist:ids=>add('dist',ids.length===2?(O(ids[0]).c==='P'?ids:[ids[1],ids[0]]):ids,{}),
  marea:ids=>{ const o=add('area',ids,{}); if(!o.val){ removeObj(o.id); return 'Chỉ tính diện tích cho đa giác, hình tròn, hình quạt và elip.'; } return o; },
  mslope:ids=>add('slope',ids,{}),
  locus:ids=>{ const d=O(ids[1]); if(d.t!=='on'||!drvRange(d)) return 'Điểm thứ hai phải là điểm chạy trên một đường thẳng, đoạn thẳng, đường tròn, cung hoặc đa giác.'; if(ids[0]===ids[1]) return 'Hãy chọn hai điểm khác nhau.'; return add('locus',ids,{}); }
};
const TOOLS={
  move:{n:'Di chuyển',h:'Kéo điểm hoặc hình để thay đổi. Bấm một đối tượng để xem số đo và sửa thuộc tính.',ic:'F M6 3l12 9-5.5 1L9.5 19z'},
  del:{n:'Xóa',h:'Bấm vào đối tượng cần xóa. Những đối tượng dựng từ nó cũng bị xóa theo.',ic:'d M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 10.5v6M14 10.5v6'},
  pt:{g:'pt',n:'Điểm',sig:['P'],h:'Bấm lên bảng vẽ để đặt điểm. Bấm lên một đường để đặt điểm chạy trên đường đó; bấm chỗ hai đường cắt nhau để lấy giao điểm.',ic:'P 12 12'},
  int:{g:'pt',n:'Giao điểm',sig:['OO'],h:'Bấm lần lượt hai đường (đường thẳng, đoạn thẳng, đường tròn, cung, conic, cạnh đa giác).',ic:'l 4 6 20 18;l 4 18 20 6;P 12 12'},
  mid:{g:'pt',n:'Trung điểm',sig:['PP','S'],h:'Bấm hai điểm, hoặc bấm một đoạn thẳng.',ic:'l 4 18 20 6;p 4 18;p 20 6;P 12 12'},
  foot:{g:'pt',n:'Hình chiếu vuông góc',sig:['PL','LP'],h:'Bấm một điểm và một đường thẳng để lấy chân đường vuông góc.',ic:'l 3 19 21 19;L 12 5 12 19;p 12 5;P 12 19'},
  ctr:{g:'pt',n:'Tâm',sig:['Q'],h:'Bấm một đường tròn, cung tròn, elip hoặc hypebol.',ic:'c 12 12 8;P 12 12'},
  cent:{g:'pt',n:'Trọng tâm',sig:['PPP','G'],h:'Bấm ba đỉnh, hoặc bấm vào một tam giác đã vẽ.',ic:'d M3 20h18L9 4z;l 9 4 12 20;l 3 20 15 12;P 11 14.7'},
  ortho:{g:'pt',n:'Trực tâm',sig:['PPP','G'],h:'Bấm ba đỉnh, hoặc bấm vào một tam giác đã vẽ.',ic:'d M3 20h18L9 4z;l 9 4 9 20;l 3 20 15.2 10.8;P 9 15.5'},
  circc:{g:'pt',n:'Tâm ngoại tiếp',sig:['PPP','G'],h:'Bấm ba đỉnh, hoặc bấm vào một tam giác đã vẽ.',ic:'c 12 12 9;d M4.2 16.5h15.6L9 3.5z;P 12 12'},
  inc:{g:'pt',n:'Tâm nội tiếp',sig:['PPP','G'],h:'Bấm ba đỉnh, hoặc bấm vào một tam giác đã vẽ.',ic:'d M3 20h18L12 3z;c 12 14.6 5.4;P 12 14.6'},
  seg:{g:'ln',n:'Đoạn thẳng',sig:['PP'],h:'Bấm hai đầu mút.',ic:'l 5 18 19 6;p 5 18;p 19 6'},
  seglen:{g:'ln',n:'Đoạn có độ dài cho trước',sig:['P'],opt:'Độ dài',h:'Nhập độ dài rồi bấm điểm đầu. Đầu còn lại xoay được quanh điểm đầu.',ic:'l 4 11 20 11;p 4 11;p 20 11;d M4 16v4M20 16v4M4 18h16'},
  line:{g:'ln',n:'Đường thẳng',sig:['PP'],h:'Bấm hai điểm mà đường thẳng đi qua.',ic:'l 2 20 22 4;p 8 15.2;p 16 8.8'},
  ray:{g:'ln',n:'Tia',sig:['PP'],h:'Bấm gốc của tia, rồi một điểm tia đi qua.',ic:'l 5 18 22 4.4;p 5 18;p 14 10.8'},
  vec:{g:'ln',n:'Vectơ',sig:['PP'],h:'Bấm điểm đầu, rồi điểm cuối.',ic:'l 5 18 19 6;d M19 6l-6.5 1.6M19 6l-1.6 6.5;p 5 18'},
  perp:{g:'cs',n:'Đường vuông góc',sig:['PL','LP'],h:'Bấm một điểm và một đường thẳng (hoặc đoạn, tia, cạnh đa giác).',ic:'l 3 18 21 18;L 12 3 12 18;d M12 14h4v4;p 12 6'},
  para:{g:'cs',n:'Đường song song',sig:['PL','LP'],h:'Bấm một điểm và một đường thẳng.',ic:'l 3 14 17 4;L 7 20 21 10;p 14 15'},
  pbis:{g:'cs',n:'Đường trung trực',sig:['PP','S'],h:'Bấm hai điểm, hoặc bấm một đoạn thẳng.',ic:'l 4 16 20 16;p 4 16;p 20 16;L 12 4 12 22'},
  abis:{g:'cs',n:'Tia phân giác',sig:['PPP'],h:'Bấm ba điểm A, B, C để dựng tia phân giác của góc ABC (đỉnh là điểm thứ hai).',ic:'l 4 19 21 19;l 4 19 16 4;L 4 19 21 10'},
  tan:{g:'cs',n:'Tiếp tuyến',sig:['PQ','QP'],h:'Bấm một điểm và một đường tròn hoặc đường conic.',ic:'c 10 15 6;L 2 9 22 9;p 10 9'},
  locus:{g:'cs',n:'Quỹ tích',sig:['PP'],h:'Bấm điểm cần tìm quỹ tích, rồi bấm điểm chạy trên một đường mà nó phụ thuộc.',ic:'D M3 17c4-12 8 6 18-8;p 3 17;P 21 9'},
  poly:{g:'pg',n:'Đa giác',sig:['P'],multi:true,h:'Bấm lần lượt các đỉnh; bấm lại đỉnh đầu tiên (hoặc nút Hoàn tất) để khép kín.',ic:'d M5 18L8 6l10 2 2 9z;p 5 18;p 8 6;p 18 8;p 20 17'},
  rpoly:{g:'pg',n:'Đa giác đều',sig:['PP'],opt:'Số cạnh',h:'Nhập số cạnh rồi bấm hai đỉnh kề nhau.',ic:'d M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z;p 4.2 16.5;p 12 21'},
  circ:{g:'cr',n:'Đường tròn (tâm, điểm)',sig:['PP'],h:'Bấm tâm, rồi một điểm trên đường tròn.',ic:'c 12 12 8;p 12 12;p 18.9 8'},
  circr:{g:'cr',n:'Đường tròn (tâm, bán kính)',sig:['P'],opt:'Bán kính',h:'Nhập bán kính rồi bấm tâm.',ic:'c 12 12 8;p 12 12;l 12 12 20 12'},
  circ3:{g:'cr',n:'Đường tròn qua 3 điểm',sig:['PPP'],h:'Bấm ba điểm không thẳng hàng.',ic:'c 12 12 8;p 5.1 8;p 18.9 8;p 12 20'},
  incirc:{g:'cr',n:'Đường tròn nội tiếp',sig:['PPP','G'],h:'Bấm ba đỉnh, hoặc bấm vào một tam giác đã vẽ.',ic:'d M3 20h18L12 3z;C 12 14.6 5.4'},
  comp:{g:'cr',n:'Compa',sig:['PPP'],h:'Bấm hai điểm để lấy bán kính, rồi bấm tâm.',ic:'c 15 14 6;l 3 5 9 5;p 3 5;p 9 5;p 15 14'},
  semi:{g:'cr',n:'Nửa đường tròn',sig:['PP'],h:'Bấm hai đầu của đường kính.',ic:'d M4 16a8 8 0 0 1 16 0;p 4 16;p 20 16'},
  arc:{g:'cr',n:'Cung tròn',sig:['PPP'],h:'Bấm tâm, điểm đầu cung, rồi một điểm chỉ hướng điểm cuối (ngược chiều kim đồng hồ).',ic:'d M19 14a8 8 0 0 0-13.7-5.6;p 11 14;p 19 14;p 5.3 8.4'},
  sector:{g:'cr',n:'Hình quạt',sig:['PPP'],h:'Bấm tâm, điểm đầu cung, rồi một điểm chỉ hướng điểm cuối.',ic:'F M11 16h8a8 8 0 0 0-13.7-5.6z;p 11 16'},
  ell:{g:'cn',n:'Elip',sig:['PPP'],h:'Bấm hai tiêu điểm, rồi một điểm trên elip.',ic:'e 12 12 9 5.5;p 7 12;p 17 12'},
  hyp:{g:'cn',n:'Hypebol',sig:['PPP'],h:'Bấm hai tiêu điểm, rồi một điểm trên hypebol.',ic:'d M5 3q7 9 0 18M19 3q-7 9 0 18;p 4 12;p 20 12'},
  par:{g:'cn',n:'Parabol',sig:['PL','LP'],h:'Bấm tiêu điểm và đường chuẩn.',ic:'d M4 3Q12 31 20 3;l 3 21 21 21;p 12 13'},
  refl:{g:'tf',n:'Đối xứng trục',sig:['XL'],h:'Bấm hình cần lấy đối xứng, rồi bấm trục đối xứng.',ic:'D M12 2v20;d M9 7L3 17h6z;L 15 7 21 17;L 21 17 15 17;L 15 17 15 7'},
  reflp:{g:'tf',n:'Đối xứng tâm',sig:['XP'],h:'Bấm hình cần lấy đối xứng, rồi bấm tâm đối xứng.',ic:'D M5 17L19 7;p 5 17;P 19 7;p 12 12'},
  rot:{g:'tf',n:'Phép quay',sig:['XP'],opt:'Góc quay (°)',h:'Nhập góc (dương là ngược chiều kim đồng hồ), bấm hình cần quay, rồi bấm tâm quay.',ic:'d M19 17a9 9 0 0 0-9-11;d M10 6l3.2-2.6M10 6l3.2 2.6;p 10 17'},
  trans:{g:'tf',n:'Phép tịnh tiến',sig:['XV','XPP'],h:'Bấm hình cần tịnh tiến, rồi bấm một vectơ (hoặc hai điểm xác định vectơ).',ic:'d M3 13h5v5H3z;L 16 6 21 6;L 21 6 21 11;L 21 11 16 11;L 16 11 16 6;D M9 13l6-3'},
  dil:{g:'tf',n:'Phép vị tự',sig:['XP'],opt:'Tỉ số k',h:'Nhập tỉ số, bấm hình, rồi bấm tâm vị tự.',ic:'d M3 20h8L3 11z;L 3 20 20 20;L 20 20 3 2;p 3 20'},
  mang:{g:'ms',n:'Góc',sig:['PPP'],h:'Bấm ba điểm A, B, C để đo góc ABC (đỉnh là điểm thứ hai).',ic:'l 4 19 21 19;l 4 19 16 4;d M12 19a8 8 0 0 0-3.1-6.3'},
  mdist:{g:'ms',n:'Độ dài, khoảng cách',sig:['PP','PL','LP'],h:'Bấm hai điểm, hoặc một điểm và một đường thẳng.',ic:'l 4 10 20 10;p 4 10;p 20 10;d M4 15v5M20 15v5M4 17.5h16'},
  marea:{g:'ms',n:'Diện tích',sig:['G','Q'],h:'Bấm vào một đa giác, hình tròn, hình quạt hoặc elip.',ic:'F M4 19h16L9 5z'},
  mslope:{g:'ms',n:'Hệ số góc',sig:['L'],h:'Bấm một đường thẳng, đoạn thẳng hoặc tia.',ic:'l 3 20 21 6;d M9 15.3h8V9.1'},
  txt:{g:'ms',n:'Ghi chú',opt:'Nội dung',h:'Nhập nội dung rồi bấm vào chỗ cần đặt ghi chú.',ic:'d M6 6h12M12 6v13M9 19h6'}
};
const GROUPS=[['pt','Điểm'],['ln','Đường'],['cs','Dựng hình'],['pg','Đa giác'],['cr','Đường tròn'],['cn','Conic'],['tf','Biến hình'],['ms','Đo đạc']];
function icon(s){ const a='stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"', b='stroke="var(--accent)" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">'+s.split(';').map(t=>{ const k=t[0], r=t.slice(2), q=r.split(' ');
    return k==='l'?'<line x1="'+q[0]+'" y1="'+q[1]+'" x2="'+q[2]+'" y2="'+q[3]+'" '+a+'/>':k==='L'?'<line x1="'+q[0]+'" y1="'+q[1]+'" x2="'+q[2]+'" y2="'+q[3]+'" '+b+'/>':k==='c'?'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+q[2]+'" '+a+'/>':k==='C'?'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+q[2]+'" '+b+'/>':k==='e'?'<ellipse cx="'+q[0]+'" cy="'+q[1]+'" rx="'+q[2]+'" ry="'+q[3]+'" '+a+'/>':k==='p'?'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="2" fill="currentColor"/>':k==='P'?'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="2.6" fill="var(--accent)"/>':k==='d'?'<path d="'+r+'" '+a+'/>':k==='D'?'<path d="'+r+'" '+a+' stroke-dasharray="3 3"/>':'<path d="'+r+'" '+a+' fill="var(--accent-soft)"/>'; }).join('')+'</svg>'; }
function fits(ch,o){ const c=o.c, k=o.val&&o.val.k; return ch==='P'?c==='P':ch==='L'?c==='L':ch==='S'?c==='L'&&k==='seg':ch==='V'?c==='L'&&k==='vec':ch==='C'?c==='C'||c==='A':ch==='Q'?c==='C'||c==='A'||c==='K':ch==='G'?c==='G':ch==='K'?c==='K':ch==='O'?'LCAKG'.indexOf(c)>=0:ch==='X'?'PLCAGK'.indexOf(c)>=0:false; }
const sigOK=(s,ids)=>ids.every((id,i)=>i<s.length&&fits(s[i],O(id)));
function hint(s,bad){ const el=$('#geoHint'); el.textContent=s; el.style.color=bad?'var(--bad,#c0392b)':''; }
function setTool(t){ S.tool=t; S.sel=[]; S.hover=null; if(t!=='move') S.cur=null; const T=TOOLS[t]; if(T.g) S.grp=T.g; renderTools(); hint(T.h); refresh(); }
function finish(){ const T=TOOLS[S.tool], ids=S.sel.slice(); S.sel=[]; let r; const from=S.seq; CURG=from; stepOff(); try{ r=MK[S.tool](ids); bindPend(from); }catch(e){ console.error(e); r='Không dựng được với các đối tượng đã chọn.'; } finally{ CURG=null; PENDX=[]; }
  if(typeof r==='string') hint(r,true); else { hint('Đã dựng xong. '+T.h); } recalc(); refresh(); }
function tap(px,py){
  const hs=hits(px,py), T=TOOLS[S.tool];
  if(S.tool==='move'){ const h=hs[0]; S.cur=h?h.o.id:null; refresh(); return; }
  if(S.tool==='del'){ const h=hs[0]; if(!h){ hint('Chưa bấm trúng đối tượng nào. Hãy bấm sát vào điểm hoặc đường cần xóa.',true); return; } snap(); const n=removeObj(h.o.id); recalc(); refresh(); hint('Đã xóa '+n+' đối tượng. Bấm đối tượng khác để xóa tiếp.'); return; }
  snap(); stepOff();
  if(S.tool==='txt'){ const s=String(S.opt.txt||'').trim(); if(!s){ hint('Hãy nhập nội dung ghi chú trước.',true); return; } add('txt',[],{x:P.ux(px),y:P.uy(py),s:s}); recalc(); refresh(); return; }
  const i=S.sel.length, sigs=T.multi?['P']:T.sig.filter(s=>s.length>i&&sigOK(s,S.sel)), N=new Set(sigs.map(s=>T.multi?'P':s[i])); let o=null;
  if(N.has('P')||N.has('X')){ const h=hs.find(h=>h.o.c==='P'); if(h) o=h.o; }
  if(!o) for(const h of hs){ if(h.o.c==='P') continue; for(const ch of N){ if(ch==='P') continue; if(fits(ch,h.o)){ o=h.o; break; } if((ch==='L'||ch==='S')&&h.o.c==='G'&&h.edge!=null){ o=edgeSeg(h.o,h.edge); break; } } if(o) break; }
  if(!o&&S.tool==='marea'){ const x=P.ux(px), y=P.uy(py); const ar=q=>q.c==='C'?q.val.r*q.val.r*Math.PI:q.c==='A'?(q.val.a1-q.val.a0)/2*q.val.r*q.val.r:Math.PI*q.val.sh.a*q.val.sh.b; o=S.objs.filter(q=>{ const v=q.val; if(!v||q.hid) return false; if(q.c==='C') return hyp(x-v.cx,y-v.cy)<v.r; if(q.c==='A') return v.sec&&hyp(x-v.cx,y-v.cy)<v.r&&inArc(v,Math.atan2(y-v.cy,x-v.cx)); return q.c==='K'&&v.sh.t==='ell'&&qv(v.q,x,y)*qv(v.q,v.sh.cx,v.sh.cy)>0; }).sort((p,q)=>ar(p)-ar(q))[0]||null; }
  if(!o&&(N.has('P')||N.has('X'))) o=ptAt(px,py,hs);
  if(!o){ hint('Chưa bấm trúng đối tượng phù hợp. '+T.h,true); return; }
  if(T.multi&&S.sel.length>=3&&o.id===S.sel[0]){ finish(); return; }
  if(S.sel.indexOf(o.id)>=0){ hint('Đối tượng này đã được chọn. '+T.h); return; }
  S.sel.push(o.id);
  if(T.multi){ hint('Đã chọn '+S.sel.length+' đỉnh. Bấm lại đỉnh đầu tiên hoặc nút Hoàn tất để khép kín.'); recalc(); refresh(); return; }
  if(S.tool==='pt'){ S.sel=[]; recalc(); refresh(); return; }
  const done=T.sig.some(s=>s.length===S.sel.length&&sigOK(s,S.sel)), more=T.sig.some(s=>s.length>S.sel.length&&sigOK(s,S.sel));
  if(done){ finish(); return; }
  if(!more){ S.sel=[]; hint('Các đối tượng vừa chọn không phù hợp. '+T.h,true); recalc(); refresh(); return; }
  hint('Đã chọn '+S.sel.length+' đối tượng. '+T.h); recalc(); refresh(); }
function freeAnc(o,acc,seen){ acc=acc||[]; seen=seen||new Set(); if(seen.has(o.id)) return acc; seen.add(o.id); if(o.t==='pt'){ if(!o.lock) acc.push(o); return acc; } o.p.forEach(id=>{ const q=O(id); if(q) freeAnc(q,acc,seen); }); return acc; }
function moved(){ recalc(); P.draw(); uiSoon(); deChg(); }
function dragTest(px,py){ if(S.tool!=='move') return null; const h=hits(px,py)[0]; if(!h) return null; const o=h.o; if(S.cur!==o.id){ S.cur=o.id; refresh(); }
  if(o.t==='pt'){ if(o.lock) return {move(){}}; snap(); return {move(x,y){ const q=snapXY(x,y); o.d.x=q[0]; o.d.y=q[1]; moved(); }}; }
  if(o.t==='on'){ snap(); return {move(x,y){ setOn(o,x,y); moved(); }}; }
  if(o.t==='txt'){ snap(); return {move(x,y){ o.d.x=x; o.d.y=y; moved(); }}; }
  if(o.c==='P'||o.c==='M') return {move(){}};
  const fr=freeAnc(o); if(!fr.length) return null; snap(); let lx=P.ux(px), ly=P.uy(py); return {move(x,y){ const dx=x-lx, dy=y-ly; lx=x; ly=y; fr.forEach(p=>{ p.d.x+=dx; p.d.y+=dy; }); moved(); }}; }

/* ----- giao diện ----- */
function renderTools(){ $('#geoGroups').innerHTML=GROUPS.map(g=>'<button type="button" role="tab" data-gg="'+g[0]+'" aria-selected="'+(S.grp===g[0])+'">'+g[1]+'</button>').join('');
  $('#geoTools').innerHTML=Object.keys(TOOLS).filter(k=>TOOLS[k].g===S.grp).map(k=>'<button type="button" class="btn gtl" data-gt="'+k+'" aria-pressed="'+(S.tool===k)+'">'+icon(TOOLS[k].ic)+'<span>'+TOOLS[k].n+'</span></button>').join('');
  $$('#geoBar [data-gt]').forEach(b=>b.setAttribute('aria-pressed',String(S.tool===b.dataset.gt)));
  const T=TOOLS[S.tool], ob=$('#geoOpt'); ob.hidden=!T.opt; if(T.opt){ ob.innerHTML='<label class="lab" for="geoOptIn">'+T.opt+'</label><input type="text" id="geoOptIn" class="'+(S.tool==='txt'?'grow':'num')+'" value="'+esc(S.opt[S.tool])+'"'+(S.tool==='txt'?'':' inputmode="decimal"')+'>'; $('#geoOptIn').addEventListener('input',e=>{ S.opt[S.tool]=e.target.value; }); } }
/* ----- thanh trượt ----- */
const SVGP='<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg>', SVGS='<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M4 3h3v10H4zM9 3h3v10H9z" fill="currentColor"/></svg>';
const dec=st=>Math.max(0,Math.min(6,-Math.floor(Math.log10(st||1)+1e-9)));
function renderSliders(){ const box=$('#geoSliders'); if(!box) return; const L=S.objs.filter(o=>o.t==='num'); if(document.activeElement&&box.contains(document.activeElement)&&document.activeElement.type!=='range'&&box.children.length===L.length) return;
  box.innerHTML=L.length?L.map(o=>{ const d=o.d, on=!!S.anim[o.id]; return '<div class="slrow" data-sl="'+o.id+'"><div class="prow"><span class="nm"><i>'+esc(o.n)+'</i></span><input type="range" data-slr min="'+d.min+'" max="'+d.max+'" step="'+d.step+'" value="'+d.v+'" aria-label="Thanh trượt '+esc(o.n)+'"><input type="text" inputmode="decimal" data-slv class="num pv" value="'+fmt(d.v,dec(d.step))+'" aria-label="Giá trị '+esc(o.n)+'"><button type="button" class="btn key" data-slp aria-pressed="'+on+'" title="'+(on?'Dừng':'Chạy tự động')+'" aria-label="'+(on?'Dừng':'Chạy tự động')+'">'+(on?SVGS:SVGP)+'</button></div><div class="prow"><span class="rng">Từ <input type="text" inputmode="decimal" data-slk="min" value="'+fmt(d.min,6)+'"></span><span class="rng">đến <input type="text" inputmode="decimal" data-slk="max" value="'+fmt(d.max,6)+'"></span><span class="rng">bước <input type="text" inputmode="decimal" data-slk="step" value="'+fmt(d.step,6)+'"></span><button type="button" class="link" data-sldel>Xóa</button></div></div>'; }).join(''):'<p class="hint" style="margin:0">Chưa có thanh trượt. Bấm Thêm thanh trượt, hoặc gõ lệnh <code>a = 2</code>; sau đó dùng tên trong lệnh, ví dụ <code>Circle(A, a)</code>, <code>Rotate(B, 30a, A)</code>, <code>M = (a, 1)</code>.</p>'; }
function slVals(){ $$('#geoSliders [data-sl]').forEach(r=>{ const o=O(+r.dataset.sl); if(!o) return; const g=r.querySelector('[data-slr]'), n=r.querySelector('[data-slv]'); if(document.activeElement!==g) g.value=o.d.v; if(document.activeElement!==n) n.value=fmt(o.d.v,dec(o.d.step)); }); }
function slSet(o,v){ const d=o.d; if(!isFinite(v)) return; d.v=Math.max(d.min,Math.min(d.max,v)); moved(); slVals(); }
/* ----- xem lại từng bước dựng ----- */
function steps(){ const r=[], at=new Map(); S.objs.forEach((o,i)=>{ if(o.aux) return; const k=o.g!==undefined?'g'+o.g:'o'+o.id; let st=at.get(k); if(!st){ st={last:i,main:null}; at.set(k,st); r.push(st); } st.last=i; if(!st.main&&!o.hid) st.main=o; }); return r.filter(x=>x.main); }
function stepLim(k){ if(k===undefined) k=S.step; if(k==null) return Infinity; const L=steps(); if(k<=0) return -1; return (L[Math.min(k,L.length)-1]||{last:Infinity}).last; }
function stepOff(){ if(S.step!=null){ S.step=null; stepPlay(false); } }
let stepT=0;
function stepPlay(on){ clearInterval(stepT); stepT=0; const b=$('#geoStPlay'); if(on){ const n=steps().length; if(S.step==null||S.step>=n) S.step=0; stepT=setInterval(()=>{ const N=steps().length; if(S.step>=N){ stepPlay(false); return; } S.step++; P.draw(); renderSteps(); },1100); S.step++; P.draw(); } if(b){ b.innerHTML=(on?SVGS:SVGP)+'<span>'+(on?'Dừng':'Phát')+'</span>'; b.setAttribute('aria-pressed',String(!!on)); } renderSteps(); }
function goStep(k){ const n=steps().length; S.step=Math.max(0,Math.min(n,k)); S.sel=[]; P.draw(); renderSteps(); }
function renderSteps(){ const L=steps(), on=S.step!=null, tg=$('#geoStOn'), ctl=$('#geoStCtl'), tx=$('#geoStTxt'), pr=$('#geoProto'); if(!tg) return;
  tg.setAttribute('aria-pressed',String(on)); ctl.hidden=!on;
  if(on){ const k=S.step, m=k>0&&L[k-1]?L[k-1].main:null; tx.innerHTML='Bước '+k+'/'+L.length+(m?': '+desc(m):k===0?': trang trống':''); $('#geoStPrev').disabled=k<=0; $('#geoStFirst').disabled=k<=0; $('#geoStNext').disabled=k>=L.length; $('#geoStLast').disabled=k>=L.length; }
  if(pr){ pr.innerHTML=L.length?L.map((s,i)=>'<li'+(on&&S.step===i+1?' class="on"':'')+'><button type="button" data-step="'+(i+1)+'">'+desc(s.main)+'</button></li>').join(''):'<li class="hint">Chưa có bước dựng nào.</li>'; } }
function uiSoon(){ if(uiT) return; uiT=setTimeout(()=>{ uiT=0; renderList(); renderInfo(); },60); }
const deChg=()=>{ if(window.TPDE) TPDE.changed('geo'); };
function refresh(){ if(P) P.draw(); deChg(); renderList(); renderProps(); renderSliders(); renderSteps(); $('#geoDone').hidden=!(TOOLS[S.tool].multi&&S.sel.length>=3); $('#geoUndo').disabled=!S.undo.length; $('#geoRedo').disabled=!S.redo.length; $('#geoTrClr').hidden=!Object.keys(S.trails).some(k=>S.trails[k].length>1); clearTimeout(refresh.t); refresh.t=setTimeout(save,400); }
const ORD='NPLCAGKMXT', CAP={N:'Thanh trượt',P:'Điểm',L:'Đường thẳng, đoạn thẳng, tia, vectơ',C:'Đường tròn',A:'Cung tròn',G:'Đa giác',K:'Đường conic',M:'Số đo',X:'Quỹ tích',T:'Ghi chú'};
function renderList(){ const box=$('#geoList'); if(!S.objs.length){ box.innerHTML='<span class="hint">Chưa có đối tượng nào. Chọn một công cụ rồi bấm lên bảng vẽ, hoặc gõ lệnh ở trên.</span>'; $('#geoCnt').textContent=''; return; }
  let h=''; ORD.split('').forEach(c=>{ const L=S.objs.filter(o=>o.c===c&&!o.aux); if(!L.length) return; h+='<div class="ttl">'+CAP[c]+'</div>'; L.forEach(o=>{ h+='<div class="gobj'+(o.id===S.cur?' on':'')+(o.hid?' off':'')+'" data-id="'+o.id+'"><button type="button" class="dotb" data-eye="'+o.id+'" title="'+(o.hid?'Hiện':'Ẩn')+'" aria-label="'+(o.hid?'Hiện':'Ẩn')+' đối tượng" style="border-radius:50%;background:'+(o.hid?'transparent':colOf(o))+';box-shadow:inset 0 0 0 1.6px '+colOf(o)+'"></button><span class="t">'+desc(o)+'</span><button type="button" class="x" data-del="'+o.id+'" aria-label="Xóa" title="Xóa">×</button></div>'; }); });
  box.innerHTML=h; $('#geoCnt').textContent='('+S.objs.filter(o=>!o.aux).length+')'; }
function tfGroup(o){ const key=x=>x.t==='tf'?x.d.k+'|'+x.p.slice(1).join()+'|'+(x.d.a!==undefined?x.d.a:x.d.r):null; let k=key(o), base=o; if(!k&&o.p.length){ const ps=o.p.map(O); if(ps.every(q=>q&&key(q)&&key(q)===key(ps[0]))){ k=key(ps[0]); base=ps[0]; } } if(!k||(base.d.k!=='rot'&&base.d.k!=='dil')) return null; return {k:base.d.k,v:base.d.k==='rot'?base.d.a:base.d.r,list:S.objs.filter(x=>key(x)===k)}; }
function infoHTML(o){ const v=o.val; if(!v) return ''; const L=[];
  if(o.c==='G'){ const p=v.pts, n=p.length, nn=o.p.map(id=>nm(O(id))), side=i=>hyp(p[i][0]-p[(i+1)%n][0],p[i][1]-p[(i+1)%n][1]); L.push(p.map((q,i)=>it(nn[i]+nn[(i+1)%n])+' = '+f2(side(i))).join(' ;  '));
    const angs=p.map((q,i)=>{ const a=p[(i+n-1)%n], b=p[(i+1)%n], u=[a[0]-q[0],a[1]-q[1]], w=[b[0]-q[0],b[1]-q[1]], d=hyp(u[0],u[1])*hyp(w[0],w[1]); return d?Math.acos(Math.max(-1,Math.min(1,(u[0]*w[0]+u[1]*w[1])/d)))*DEG:NaN; }); if(n<=6) L.push(p.map((q,i)=>hat(nn[(i+n-1)%n]+nn[i]+nn[(i+1)%n])+' = '+fmt(angs[i],1)+'°').join(' ;  '));
    const Sg=pArea(p), Pg=pPerim(p); L.push('Chu vi '+it('P')+' = '+f2(Pg)+' ;  diện tích '+it('S')+' = '+f2(Sg)); if(n===3&&Sg>1e-9) L.push('Bán kính ngoại tiếp '+it('R')+' = '+f2(side(0)*side(1)*side(2)/(4*Sg))+' ;  nội tiếp '+it('r')+' = '+f2(2*Sg/Pg)); }
  else if(o.c==='C'){ L.push('Chu vi '+it('C')+' = '+f2(TAU*v.r)+' ;  diện tích '+it('S')+' = '+f2(Math.PI*v.r*v.r)); L.push('Phương trình: '+eqCirc(v)); }
  else if(o.c==='A'){ const sw=v.a1-v.a0; L.push('Bán kính '+it('r')+' = '+f2(v.r)+' ;  số đo cung '+f2(sw*DEG)+'° ;  độ dài cung '+f2(sw*v.r)); if(v.sec) L.push('Diện tích hình quạt '+it('S')+' = '+f2(sw/2*v.r*v.r)); }
  else if(o.c==='L'){ const len=hyp(v.x2-v.x1,v.y2-v.y1); if(v.k==='seg'||v.k==='vec') L.push('Độ dài: '+f2(len)); L.push('Phương trình: '+eqLine(v)+'  ⇔  '+eqGen(v)); const dx=v.x2-v.x1; if(Math.abs(dx)>1e-12) L.push('Hệ số góc '+it('k')+' = '+f2((v.y2-v.y1)/dx)); if(v.tx!==undefined) L.push('Tiếp điểm: ('+f2(v.tx)+' ; '+f2(v.ty)+')'); }
  else if(o.c==='K'){ const sh=v.sh; if(sh.t==='ell'||sh.t==='hyp'){ const c=sh.t==='ell'?Math.sqrt(Math.max(0,sh.a*sh.a-sh.b*sh.b)):hyp(sh.a,sh.b); L.push('Tâm ('+f2(sh.cx)+' ; '+f2(sh.cy)+') ;  '+it('a')+' = '+f2(sh.a)+' ;  '+it('b')+' = '+f2(sh.b)+' ;  '+it('c')+' = '+f2(c)); L.push('Tâm sai '+it('e')+' = '+f2(c/sh.a)+(sh.t==='ell'?' ;  diện tích '+it('S')+' = '+f2(Math.PI*sh.a*sh.b):'')); } else if(sh.t==='par') L.push('Đỉnh ('+f2(sh.vx)+' ; '+f2(sh.vy)+') ;  tham số tiêu '+it('p')+' = '+f2(2*sh.f)); }
  else if(o.c==='X') L.push('Kéo điểm '+it(nm(O(o.p[1])))+' để thấy '+it(nm(O(o.p[0])))+' chạy trên đường quỹ tích.');
  return L.map(s=>'<span>'+s+'</span>').join(''); }
function renderInfo(){ const o=O(S.cur), el=$('#geoInfo'); if(el&&o){ el.innerHTML='<span><b>'+desc(o)+'</b></span>'+infoHTML(o); const fx=$('#gpX'), fy=$('#gpY'); if(fx&&document.activeElement!==fx&&o.t==='pt'){ fx.value=+o.d.x.toFixed(3); fy.value=+o.d.y.toFixed(3); } } }
function renderProps(){ const box=$('#geoPropBox'), o=O(S.cur); box.hidden=!o; if(!o) return; let h='<div class="res" id="geoInfo"></div>';
  h+='<div class="row"><label class="lab" for="gpName">Tên</label><input type="text" id="gpName" class="num" value="'+esc(o.n)+'" autocomplete="off" spellcheck="false">'+(o.c==='T'?'<input type="text" id="gpTxt" class="grow" value="'+esc(o.d.s)+'">':'')+'</div>';
  if(o.t==='pt') h+='<div class="row"><label class="lab" for="gpX"><i>x</i></label><input type="number" step="any" id="gpX" class="num"><label class="lab" for="gpY"><i>y</i></label><input type="number" step="any" id="gpY" class="num"></div>';
  if(o.t==='seg'&&O(o.p[1])&&O(o.p[1]).t==='pt') h+='<div class="row"><label class="lab" for="gpLen">Đặt độ dài</label><input type="number" step="any" min="0" id="gpLen" class="num" value="'+(o.val?+hyp(o.val.x2-o.val.x1,o.val.y2-o.val.y1).toFixed(3):'')+'"></div>';
  if(o.t==='circr') h+='<div class="row"><label class="lab" for="gpR">Bán kính</label><input type="number" step="any" min="0" id="gpR" class="num" value="'+o.d.r+'"></div>';
  const tg=tfGroup(o); if(tg) h+='<div class="prow"><label class="lab" for="gpTf">'+(tg.k==='rot'?'Góc quay (°)':'Tỉ số <i>k</i>')+'</label><input type="range" id="gpTfR" min="'+(tg.k==='rot'?-180:-3)+'" max="'+(tg.k==='rot'?180:3)+'" step="'+(tg.k==='rot'?1:.05)+'" value="'+tg.v+'" aria-label="Thanh trượt"><input type="number" step="any" id="gpTf" class="num pv" value="'+tg.v+'"></div>';
  h+='<div class="row" id="gpCols" role="group" aria-label="Màu">'+[-1].concat(GCOL.map((c,i)=>i)).map(i=>'<button type="button" class="dotb sw'+(o.col===i?' on':'')+'" data-col="'+i+'" aria-label="Màu '+(i+2)+'" style="background:'+(i<0?'var(--ink)':GCOL[i])+'"></button>').join('')+'</div>';
  const ck=(k,l,on)=>'<label><input type="checkbox" data-pk="'+k+'"'+(on?' checked':'')+'> '+l+'</label>'; let c='';
  if(o.c!=='T'&&o.c!=='X'&&o.t!=='dist'&&o.t!=='area'&&o.t!=='slope') c+=ck('lab',o.t==='ang'?'Hiện số đo':'Hiện tên',o.c==='P'||o.t==='ang'?o.lab!==false:o.lab===true||(o.lab===undefined&&['perp','para','pbis','abis','tan','lineq'].indexOf(o.t)>=0));
  if(o.c==='P') c+=ck('sv','Hiện tọa độ',o.sv)+ck('tr','Để lại vết',o.tr); if(o.t==='pt') c+=ck('lock','Khóa vị trí',o.lock);
  if(o.c==='L'&&o.val&&o.val.k==='seg') c+=ck('sv','Hiện độ dài',o.sv);
  if('LCAKGX'.indexOf(o.c)>=0) c+=ck('dash','Nét đứt',o.dash); if(o.c==='G'||(o.c==='A'&&o.val&&o.val.sec)) c+=ck('fill','Tô nền',o.fill!==false);
  if(o.t==='on'&&drvRange(o)) c+=ck('anim','Tự chạy',!!S.anim[o.id]);
  h+='<div class="chk gopt">'+c+'</div>';
  if((o.c==='L'&&o.val&&o.val.k==='seg')||o.t==='ang') h+='<div class="row"><span class="lab">'+(o.t==='ang'?'Số cung đánh dấu':'Dấu đoạn bằng nhau')+'</span><div class="seg" id="gpTick">'+(o.t==='ang'?[1,2,3]:[0,1,2,3]).map(i=>'<button type="button" data-tick="'+i+'" aria-selected="'+((o.tick||(o.t==='ang'?1:0))===i)+'">'+(i||'Không')+'</button>').join('')+'</div></div>';
  h+='<div class="row"><button type="button" class="btn" id="gpHide">'+(o.hid?'Hiện lại':'Ẩn')+'</button><button type="button" class="btn" id="gpDel">Xóa</button></div><p class="hint" id="gpMsg"></p>';
  $('#geoProps').innerHTML=h; renderInfo();
  const on=(s,ev,f)=>{ const el=$(s); if(el) el.addEventListener(ev,f); };
  on('#gpName','change',e=>{ const n=e.target.value.trim(); if(n===o.n) return; if(!/^[A-Za-z][A-Za-z0-9_']*$/.test(n)||n==='x'||n==='y'){ $('#gpMsg').textContent='Tên gồm chữ cái, chữ số, dấu nháy và bắt đầu bằng chữ cái.'; e.target.value=o.n; return; } if(S.objs.some(x=>x.n===n)){ $('#gpMsg').textContent='Tên “'+n+'” đã được dùng.'; e.target.value=o.n; return; } snap(); if(o.c==='N'){ const re=new RegExp('(^|[^A-Za-z0-9_\'])'+o.n.replace(/[^A-Za-z0-9_]/g,'')+'(?![A-Za-z0-9_\'])','g'); S.objs.forEach(x=>{ if(x.ex) Object.keys(x.ex).forEach(f=>{ x.ex[f]=x.ex[f].replace(re,(m0,a)=>a+n); }); }); } o.n=n; refresh(); });
  on('#gpTxt','change',e=>{ snap(); o.d.s=e.target.value; refresh(); });
  const xy=()=>{ const x=parseFloat($('#gpX').value), y=parseFloat($('#gpY').value); if(isFinite(x)&&isFinite(y)){ snap(); o.d.x=x; o.d.y=y; recalc(); P.draw(); renderList(); renderInfo(); deChg(); } }; on('#gpX','change',xy); on('#gpY','change',xy);
  on('#gpLen','change',e=>{ const L=parseFloat(e.target.value), a=O(o.p[0]).val, b=O(o.p[1]), d=hyp(b.d.x-a.x,b.d.y-a.y); if(!(L>0)||!a) return; snap(); const ux=d?(b.d.x-a.x)/d:1, uy=d?(b.d.y-a.y)/d:0; b.d.x=a.x+L*ux; b.d.y=a.y+L*uy; recalc(); P.draw(); renderList(); renderInfo(); deChg(); });
  on('#gpR','change',e=>{ const r=parseFloat(e.target.value); if(!(r>0)) return; snap(); o.d.r=r; recalc(); P.draw(); renderList(); renderInfo(); deChg(); });
  if(tg){ let first=true; const setv=(v,src)=>{ if(!isFinite(v)||(tg.k==='dil'&&v===0)) return; if(first){ snap(); first=false; } tg.list.forEach(x=>{ if(tg.k==='rot') x.d.a=v; else x.d.r=v; }); if(src!=='r') $('#gpTfR').value=v; if(src!=='n') $('#gpTf').value=v; recalc(); P.draw(); renderList(); renderInfo(); deChg(); }; on('#gpTfR','input',e=>setv(parseFloat(e.target.value),'r')); on('#gpTf','change',e=>setv(parseFloat(e.target.value),'n')); }
  $$('#gpCols [data-col]').forEach(b=>b.addEventListener('click',()=>{ snap(); o.col=+b.dataset.col; refresh(); }));
  $$('#geoProps [data-pk]').forEach(b=>b.addEventListener('change',()=>{ const k=b.dataset.pk; if(k==='anim'){ if(b.checked){ S.anim[o.id]={dir:1}; if(!raf) raf=requestAnimationFrame(tick); } else delete S.anim[o.id]; return; } snap(); o[k]=b.checked; if(k==='tr'&&!b.checked) delete S.trails[o.id]; recalc(); refresh(); }));
  $$('#gpTick [data-tick]').forEach(b=>b.addEventListener('click',()=>{ snap(); o.tick=+b.dataset.tick; refresh(); }));
  on('#gpHide','click',()=>{ snap(); o.hid=!o.hid; refresh(); }); on('#gpDel','click',()=>{ snap(); removeObj(o.id); recalc(); refresh(); });
}
function tick(){ const ids=Object.keys(S.anim); if(!ids.length||$('#pane-geo').hidden){ raf=0; S.anim=$('#pane-geo').hidden?{}:S.anim; return; }
  ids.forEach(id=>{ const o=O(+id), st=S.anim[id]; if(o&&o.t==='num'){ const d=o.d, sp=(d.max-d.min)/300*(st.sp||1); d.v+=st.dir*sp; if(d.v>d.max){ d.v=d.max; st.dir=-1; } if(d.v<d.min){ d.v=d.min; st.dir=1; } return; } const rg=o&&o.t==='on'?drvRange(o):null; if(!rg){ delete S.anim[id]; return; } const sp=(rg[1]-rg[0])/420; if(rg[2]) o.d.t=o.d.t+sp; else { o.d.t+=st.dir*sp*1.4; if(o.d.t>rg[1]){ o.d.t=rg[1]; st.dir=-1; } if(o.d.t<rg[0]){ o.d.t=rg[0]; st.dir=1; } } });
  recalc(); P.draw(); uiSoon(); slVals(); raf=requestAnimationFrame(tick); }
function fit(){ let x0=1e18,x1=-1e18,y0=1e18,y1=-1e18; const ex=(x,y)=>{ if(!isFinite(x)||!isFinite(y)) return; x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y); };
  S.objs.forEach(o=>{ const v=o.val; if(!v||o.hid) return; if(o.c==='P') ex(v.x,v.y); else if(o.c==='C'||o.c==='A'){ ex(v.cx-v.r,v.cy-v.r); ex(v.cx+v.r,v.cy+v.r); } else if(o.c==='K'&&v.sh.t==='ell'){ const m=Math.max(v.sh.a,v.sh.b); ex(v.sh.cx-m,v.sh.cy-m); ex(v.sh.cx+m,v.sh.cy+m); } else if(o.c==='X') v.pts.forEach(p=>{ if(p&&Math.abs(p[0])<1e4&&Math.abs(p[1])<1e4) ex(p[0],p[1]); }); });
  if(x0>x1){ P.setView(-8,8,-6,6); P.square(); P.draw(); return; } const cx=(x0+x1)/2, cy=(y0+y1)/2, ar=P.H/P.W; let w=Math.max((x1-x0)*1.25,(y1-y0)*1.25/ar,2); P.setView(cx-w/2,cx+w/2,cy-w*ar/2,cy+w*ar/2); }

/* ----- nhập bằng lệnh ----- */
const NAMEOK=n=>/^[A-Za-z][A-Za-z0-9_']*$/.test(n)&&n!=='x'&&n!=='y';
const byName=n=>S.objs.find(o=>o.n===n);
/* tách đối số: có dấu “;” thì chỉ tách theo “;” và dấu phẩy giữa hai chữ số là dấu thập phân (D = (1,5; 2,5)); không có thì tách theo “,” như trước */
const splitArgs=splitArgs3;
function argOf(s){ const o=byName(s); if(o&&o.c!=='N') return o; const xs=evx(s); if(xs){ PENDX.push(xs); return {num:xs.v}; } if(o) return {num:o.d.v}; const pts=S.objs.filter(x=>x.c==='P').sort((a,b)=>b.n.length-a.n.length); let rest=s; const got=[]; while(rest&&got.length<=8){ const p=pts.find(q=>rest.indexOf(q.n)===0); if(!p) break; got.push(p); rest=rest.slice(p.n.length); }
  if(!rest&&got.length===2&&got[0]===got[1]) throw new Error('Cần các điểm khác nhau: các điểm đã chọn trùng nhau.'); if(!rest&&got.length===2){ const ex=S.objs.find(x=>x.c==='L'&&x.p.length===2&&['seg','line','ray','vec'].indexOf(x.t)>=0&&((x.p[0]===got[0].id&&x.p[1]===got[1].id)||(x.t!=='ray'&&x.t!=='vec'&&x.p[0]===got[1].id&&x.p[1]===got[0].id))); return ex||add('seg',[got[0].id,got[1].id],{}); }
  if(!rest&&got.length>=3){ const ids=got.map(g=>g.id), ex=S.objs.find(x=>x.t==='poly'&&x.p.length===ids.length&&ids.every(i=>x.p.indexOf(i)>=0)); return ex||add('poly',ids,{}); }
  const v=val(s.replace(/°/g,'')); if(isFinite(v)) return {num:v}; throw new Error('Không hiểu “'+s+'”. Hãy dùng tên đối tượng đã có hoặc một số.'); }
const ids=a=>a.map(o=>o.id);
const GC=[
  ['Point','Point(đường) hoặc Point(x, y)','Điểm chạy trên một đường; hoặc điểm theo tọa độ','Point(c1)',[['NN',a=>add('pt',[],{x:a[0].num,y:a[1].num})],['O',a=>{ const v=a[0].val, o=add('on',[a[0].id],{t:.3,x:0,y:0}); if(a[0].c==='K'&&v.sh.t!=='gen'){ const sh=v.sh; o.d.x=sh.t==='par'?sh.vx:sh.cx+sh.a*Math.cos(sh.th); o.d.y=sh.t==='par'?sh.vy:sh.cy+sh.a*Math.sin(sh.th); } return o; }]]],
  ['Midpoint','Midpoint(A, B)','Trung điểm của hai điểm hoặc của đoạn thẳng','Midpoint(A, B)',[['PP',a=>MK.mid(ids(a))],['S',a=>MK.mid(ids(a))]]],
  ['Intersect','Intersect(đường 1, đường 2)','Giao điểm của hai đường','Intersect(d1, c1)',[['OO',a=>MK.int(ids(a))]]],
  ['Foot','Foot(A, d)','Hình chiếu vuông góc của điểm trên đường thẳng','Foot(A, BC)',[['PL',a=>MK.foot(ids(a))]]],
  ['Center','Center(đường tròn)','Tâm của đường tròn, elip, hypebol','Center(c1)',[['Q',a=>MK.ctr(ids(a))]]],
  ['Centroid','Centroid(A, B, C)','Trọng tâm tam giác','Centroid(A, B, C)',[['PPP',a=>MK.cent(ids(a))],['G',a=>MK.cent(ids(a))]]],
  ['Orthocenter','Orthocenter(A, B, C)','Trực tâm tam giác','Orthocenter(A, B, C)',[['PPP',a=>MK.ortho(ids(a))],['G',a=>MK.ortho(ids(a))]]],
  ['Circumcenter','Circumcenter(A, B, C)','Tâm đường tròn ngoại tiếp tam giác','Circumcenter(A, B, C)',[['PPP',a=>MK.circc(ids(a))],['G',a=>MK.circc(ids(a))]]],
  ['Incenter','Incenter(A, B, C)','Tâm đường tròn nội tiếp tam giác','Incenter(A, B, C)',[['PPP',a=>MK.inc(ids(a))],['G',a=>MK.inc(ids(a))]]],
  ['Segment','Segment(A, B) hoặc Segment(A, độ dài)','Đoạn thẳng','Segment(A, B)',[['PP',a=>MK.seg(ids(a))],['PN',a=>MK.seglen([a[0].id],a[1].num)]]],
  ['Line','Line(A, B) hoặc Line(A, d)','Đường thẳng qua hai điểm, hoặc qua A và song song với d','Line(A, B)',[['PP',a=>MK.line(ids(a))],['PL',a=>MK.para(ids(a))]]],
  ['Ray','Ray(A, B)','Tia gốc A đi qua B','Ray(A, B)',[['PP',a=>MK.ray(ids(a))]]],
  ['Vector','Vector(A, B)','Vectơ AB','Vector(A, B)',[['PP',a=>MK.vec(ids(a))]]],
  ['Perpendicular','Perpendicular(A, d)','Đường thẳng qua A vuông góc với d','Perpendicular(A, BC)',[['PL',a=>MK.perp(ids(a))]]],
  ['Parallel','Parallel(A, d)','Đường thẳng qua A song song với d','Parallel(A, BC)',[['PL',a=>MK.para(ids(a))]]],
  ['PerpendicularBisector','PerpendicularBisector(A, B)','Đường trung trực','PerpendicularBisector(A, B)',[['PP',a=>MK.pbis(ids(a))],['S',a=>MK.pbis(ids(a))]]],
  ['AngleBisector','AngleBisector(A, B, C)','Tia phân giác của góc ABC','AngleBisector(A, B, C)',[['PPP',a=>MK.abis(ids(a))]]],
  ['Tangent','Tangent(A, đường tròn)','Tiếp tuyến qua A của đường tròn hoặc conic','Tangent(A, c1)',[['PQ',a=>MK.tan(ids(a))]]],
  ['Polygon','Polygon(A, B, C, …) hoặc Polygon(A, B, n)','Đa giác qua các đỉnh, hoặc đa giác đều n cạnh dựng trên AB','Polygon(A, B, C)',[['PPN',a=>MK.rpoly([a[0].id,a[1].id],a[2].num)],['P+',a=>MK.poly(ids(a))]]],
  ['Circle','Circle(O, A), Circle(O, r) hoặc Circle(A, B, C)','Đường tròn theo tâm và điểm, tâm và bán kính, hoặc qua ba điểm','Circle(A, 3)',[['PP',a=>MK.circ(ids(a))],['PN',a=>MK.circr([a[0].id],a[1].num)],['PPP',a=>MK.circ3(ids(a))]]],
  ['Incircle','Incircle(A, B, C)','Đường tròn nội tiếp tam giác','Incircle(A, B, C)',[['PPP',a=>MK.incirc(ids(a))],['G',a=>MK.incirc(ids(a))]]],
  ['Compass','Compass(A, B, O)','Đường tròn tâm O, bán kính bằng AB','Compass(A, B, C)',[['PPP',a=>MK.comp(ids(a))]]],
  ['Semicircle','Semicircle(A, B)','Nửa đường tròn đường kính AB','Semicircle(A, B)',[['PP',a=>MK.semi(ids(a))]]],
  ['Arc','Arc(O, A, B)','Cung tròn tâm O từ A, ngược chiều kim đồng hồ đến hướng OB','Arc(A, B, C)',[['PPP',a=>MK.arc(ids(a))]]],
  ['Sector','Sector(O, A, B)','Hình quạt tâm O','Sector(A, B, C)',[['PPP',a=>MK.sector(ids(a))]]],
  ['Ellipse','Ellipse(F1, F2, M)','Elip có hai tiêu điểm F1, F2 và đi qua M','Ellipse(A, B, C)',[['PPP',a=>MK.ell(ids(a))]]],
  ['Hyperbola','Hyperbola(F1, F2, M)','Hypebol có hai tiêu điểm F1, F2 và đi qua M','Hyperbola(A, B, C)',[['PPP',a=>MK.hyp(ids(a))]]],
  ['Parabola','Parabola(F, d)','Parabol có tiêu điểm F và đường chuẩn d','Parabola(A, BC)',[['PL',a=>MK.par(ids(a))]]],
  ['Reflect','Reflect(hình, d) hoặc Reflect(hình, O)','Đối xứng qua đường thẳng d hoặc qua điểm O','Reflect(A, BC)',[['XL',a=>MK.refl(ids(a))],['XP',a=>MK.reflp(ids(a))]]],
  ['Rotate','Rotate(hình, góc, O)','Quay quanh O một góc tính bằng độ, ngược chiều kim đồng hồ','Rotate(A, 90, B)',[['XNP',a=>MK.rot([a[0].id,a[2].id],a[1].num)]]],
  ['Translate','Translate(hình, vectơ) hoặc Translate(hình, A, B)','Tịnh tiến theo vectơ','Translate(C, A, B)',[['XV',a=>MK.trans(ids(a))],['XPP',a=>MK.trans(ids(a))]]],
  ['Dilate','Dilate(hình, k, O)','Vị tự tâm O tỉ số k','Dilate(A, 2, B)',[['XNP',a=>MK.dil([a[0].id,a[2].id],a[1].num)]]],
  ['Angle','Angle(A, B, C)','Số đo góc ABC','Angle(A, B, C)',[['PPP',a=>MK.mang(ids(a))]]],
  ['Distance','Distance(A, B) hoặc Distance(A, d)','Khoảng cách giữa hai điểm, hoặc từ điểm đến đường thẳng','Distance(A, BC)',[['PP',a=>MK.mdist(ids(a))],['PL',a=>MK.mdist(ids(a))]]],
  ['Area','Area(hình)','Diện tích đa giác, hình tròn, hình quạt, elip','Area(ABC)',[['G',a=>MK.marea(ids(a))],['Q',a=>MK.marea(ids(a))]]],
  ['Slope','Slope(d)','Hệ số góc của đường thẳng','Slope(AB)',[['L',a=>MK.mslope(ids(a))]]],
  ['Locus','Locus(M, P)','Quỹ tích của M khi điểm P chạy trên một đường','Locus(M, P)',[['PP',a=>MK.locus(ids(a))]]],
  ['Slider','Slider(min, max) hoặc Slider(min, max, bước)','Thanh trượt số; tên thanh trượt dùng được trong lệnh khác, kéo để hình thay đổi','a = Slider(0, 5)',[['NN',a=>mkSlider(a[0].num,a[1].num)],['NNN',a=>mkSlider(a[0].num,a[1].num,a[2].num)]]],
  ['Delete','Delete(tên)','Xóa một đối tượng','Delete(A)',[['X',a=>{ removeObj(a[0].id); return []; }],['M',a=>{ removeObj(a[0].id); return []; }]]]
];
/* tên lệnh tiếng Việt (không dấu hoặc có dấu) như ở Hình không gian */
const GVN={Diem:'Point',TrungDiem:'Midpoint',GiaoDiem:'Intersect',HinhChieu:'Foot',Tam:'Center',TrongTam:'Centroid',TrucTam:'Orthocenter',TamNgoaiTiep:'Circumcenter',TamNoiTiep:'Incenter',DoanThang:'Segment',DuongThang:'Line',Tia:'Ray',Vecto:'Vector',DuongVuongGoc:'Perpendicular',DuongSongSong:'Parallel',DuongTrungTruc:'PerpendicularBisector',TrungTruc:'PerpendicularBisector',PhanGiac:'AngleBisector',TiepTuyen:'Tangent',DaGiac:'Polygon',DuongTron:'Circle',DuongTronNoiTiep:'Incircle',Compa:'Compass',NuaDuongTron:'Semicircle',CungTron:'Arc',HinhQuat:'Sector',Elip:'Ellipse',Hypebol:'Hyperbola',Parabol:'Parabola',DoiXung:'Reflect',Quay:'Rotate',TinhTien:'Translate',ViTu:'Dilate',Goc:'Angle',KhoangCach:'Distance',DienTich:'Area',HeSoGoc:'Slope',QuyTich:'Locus',ThanhTruot:'Slider',Xoa:'Delete'};
const gfind=w=>{ const k=unacc(w).toLowerCase(), v=Object.keys(GVN).find(x=>x.toLowerCase()===k), t=(v?GVN[v]:k).toLowerCase(); return GC.find(c=>c[0].toLowerCase()===t); };
/* hình suy biến: các đỉnh phải là những điểm khác nhau (khác cả vị trí với những điểm cố định) */
const GDIST=new Set(['Midpoint','Segment','Line','Ray','Vector','PerpendicularBisector','AngleBisector','Polygon','Circle','Incircle','Semicircle','Arc','Sector','Ellipse','Hyperbola','Angle','Centroid','Orthocenter','Circumcenter','Incenter']);
function gdistinct(C,a){ if(!GDIST.has(C[0])) return; const p=a.filter(x=>x.c==='P'); if(p.some((x,i)=>p.indexOf(x)!==i||p.slice(0,i).some(y=>x.t==='pt'&&y.t==='pt'&&x.d.x===y.d.x&&x.d.y===y.d.y))) throw new Error('Cần các điểm khác nhau: các điểm đã chọn trùng nhau.'); }
function fitsArg(ch,a){ if(ch==='N') return a.num!==undefined; if(a.num!==undefined) return false; if(ch==='M') return true; return fits(ch,a); }
function sigArgs(sig,a){ if(sig==='P+') return a.length>=3&&a.every(x=>fitsArg('P',x)); return sig.length===a.length&&a.every((x,i)=>fitsArg(sig[i],x)); }
function mkSlider(lo,hi,st,v){ if(!(hi>lo)) return 'Giá trị lớn nhất phải lớn hơn giá trị nhỏ nhất.'; st=st>0?st:niceStep((hi-lo)/100); if(v===undefined) v=Math.min(hi,Math.max(lo,1)); return add('num',[],{v:v,min:lo,max:hi,step:st}); }
function runGeo(src){ let s=src.trim(), name=null, m; if(!s) return null;
  if((m=s.match(/^([A-Za-z][A-Za-z0-9_']*)\s*:\s*(.+)$/))&&NAMEOK(m[1])){ name=m[1]; s=m[2].trim(); }
  else if((m=s.match(/^([A-Za-z][A-Za-z0-9_']*)\s*=\s*(.+)$/))&&NAMEOK(m[1])&&!/=/.test(m[2])){ name=m[1]; s=m[2].trim(); }
  if(name&&byName(name)) throw new Error('Tên “'+name+'” đã được dùng. Hãy chọn tên khác hoặc xóa đối tượng cũ.');
  let res;
  if(name&&!/[xy]/.test(s)&&isFinite(val(s))&&!evx(s)){ const v=val(s), lo=Math.min(-5,Math.floor(v)), hi=Math.max(5,Math.ceil(v)); res=mkSlider(lo,hi,(hi-lo)>20?niceStep((hi-lo)/100):.1,v); }
  else if((m=s.match(/^([A-Za-zÀ-ỹ]+)\s*\((.*)\)$/))&&gfind(m[1])){ const C=gfind(m[1]), a=splitArgs(m[2]).map(argOf), v=C[4].find(x=>sigArgs(x[0],a)); if(!v) throw new Error('Cú pháp: '+C[1]); gdistinct(C,a); res=v[1](a); }
  else if((m=s.match(/^([A-Z][A-Za-z0-9_']*)?\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)$/))&&!/=/.test(s)){ const a=splitArgs(m[2]); const ex=[evx(a[0]||''),evx(a[1]||'')], x=ex[0]?ex[0].v:val(a[0]||''), y=ex[1]?ex[1].v:val(a[1]||''); if(m[1]&&m[1].length>2&&!(isFinite(x)&&isFinite(y))) throw new Error('Không có lệnh “'+m[1]+'”. Gõ vài chữ cái đầu để xem gợi ý.'); if(a.length!==2) throw new Error('Điểm cần hai tọa độ, ví dụ A = (1; 2) hoặc A = (1,5; 2,5).'); if(!isFinite(x)||!isFinite(y)) throw new Error('Tọa độ chưa hợp lệ.'); if(m[1]){ if(name||byName(m[1])) throw new Error('Tên “'+m[1]+'” đã được dùng.'); name=m[1]; } res=add('pt',[],{x:x,y:y}); if(ex[0]||ex[1]){ res.ex={}; res.dep=[]; ['x','y'].forEach((f,i)=>{ if(ex[i]){ res.ex[f]=ex[i].ex; res.dep=res.dep.concat(ex[i].dep); } }); res.lock=true; } }
  else if(/=/.test(s)&&!/[<>]/.test(s)){ const k=s.indexOf('='), lhs=s.slice(0,k), rhs=s.slice(k+1); let F; try{ const fa=compileF(parse(lhs),['x','y']), fb=compileF(parse(rhs),['x','y']); F=(x,y)=>{ const v=fa([x,y])-fb([x,y]); return typeof v==='number'?v:NaN; }; }catch(e){ throw new Error('Không đọc được phương trình.'); }
    const q=quadFit(F); if(!q.every(isFinite)) throw new Error('Không đọc được phương trình.'); for(const p of [[.37,1.91],[-2.3,.77],[3.1,-1.4],[-1.7,-2.9]]){ const a=F(p[0],p[1]), b=qv(q,p[0],p[1]); if(!(Math.abs(a-b)<=1e-7*(1+Math.abs(a)))) throw new Error('Chỉ nhận phương trình bậc nhất hoặc bậc hai theo x, y (đường thẳng, đường tròn, conic).'); }
    const z=v=>Math.abs(v)<1e-10; if(z(q[0])&&z(q[1])&&z(q[2])){ if(z(q[3])&&z(q[4])) throw new Error('Phương trình không chứa x, y.'); res=add('lineq',[],{a:q[3],b:q[4],c:q[5]}); }
    else if(z(q[1])&&z(q[0]-q[2])){ const cx=-q[3]/(2*q[0]), cy=-q[4]/(2*q[0]), r2=cx*cx+cy*cy-q[5]/q[0]; if(!(r2>0)) throw new Error('Phương trình này không phải đường tròn (vế phải không dương).'); res=add('circeq',[],{cx:cx,cy:cy,r:Math.sqrt(r2)}); }
    else res=add('coneq',[],{q:q,src:s}); }
  else throw new Error('Không hiểu lệnh. Ví dụ: A = (1, 2), Segment(A, B), Circle(A, 3), y = 2x + 1.');
  if(typeof res==='string') throw new Error(res);
  const main=Array.isArray(res)?res[0]:res; if(name&&main){ if(Array.isArray(res)&&res.length>1) res.forEach((o,i)=>{ o.n=name+(i?i+1:''); }); else main.n=name; }
  return res; }
function geoSuggest(){ const inp=$('#geoCmd'), s=inp.value, m=s.match(/(?:^|[=:]\s*)([A-Za-zÀ-ỹ]+)$/), box=$('#geoSug'), full=s.match(/(?:^|[=:]\s*)([A-Za-zÀ-ỹ]+)\s*\(/);
  if(full){ const C=gfind(full[1]); box.innerHTML=''; if(C) gmsg(C[1]+' — '+C[2]); return; }
  if(!m||m[1].length<1){ box.innerHTML=''; return; } const q=unacc(m[1]).toLowerCase(), en=GC.filter(c=>c[0].toLowerCase().indexOf(q)===0).map(c=>[c,c[0]]), vi=Object.keys(GVN).filter(k=>k.toLowerCase().indexOf(q)===0).map(k=>[gfind(k),k]), L=en.concat(vi.filter(x=>!en.some(y=>y[0]===x[0])),GC.filter(c=>c[0].toLowerCase().indexOf(q)>0).map(c=>[c,c[0]])).slice(0,8);
  box.innerHTML=L.map(x=>{ const c=x[0]; return '<button type="button" data-gc="'+x[1]+'" title="'+esc(c[2])+'">'+esc(c[1].split(c[0]+'(').join(x[1]+'('))+'</button>'; }).join(''); }
function gmsg(s,bad){ const el=$('#geoMsg'); el.textContent=s||''; el.style.color=bad?'var(--bad,#c0392b)':''; }
function geoRun(){ const inp=$('#geoCmd'), s=inp.value.trim(); if(!s) return; snap(); stepOff(); const from=S.seq; CURG=from; PENDX=[]; try{ const r=runGeo(s); bindPend(from); CURG=null; recalc(); const main=Array.isArray(r)?r[0]:r; if(main&&main.id!==undefined&&S.tool==='move') S.cur=main.id; refresh(); inp.value=''; $('#geoSug').innerHTML=''; const row=main&&main.id!==undefined?$('#geoList [data-id="'+main.id+'"] .t'):null; gmsg(row?'Đã dựng: '+row.textContent:'Đã thực hiện.'); }catch(e){ CURG=null; PENDX=[]; recalc(); refresh(); gmsg(e.message,true); } }

/* ----- hình mẫu ----- */
const SAMPLES={
  euler:()=>{ const A=add('pt',[],{x:-4,y:-2.5}), B=add('pt',[],{x:4.5,y:-2.5}), C=add('pt',[],{x:1,y:3.5}), t=[A.id,B.id,C.id]; add('poly',t,{}); add('circ3',t,{},{dash:true,col:7});
    const G=add('tc',t,{k:'cent'},{n:'G',col:2}), H=add('tc',t,{k:'ortho'},{n:'H',col:1}), Oc=add('tc',t,{k:'circ'},{n:'O',col:3}); add('line',[Oc.id,H.id],{},{col:4,dash:true});
    const M=add('mid',[B.id,C.id],{},{n:'M'}); add('seg',[A.id,M.id],{},{col:2}); const K=add('foot',[A.id,add('seg',[B.id,C.id],{},{hid:true,aux:true}).id],{},{n:'K'}); add('seg',[A.id,K.id],{},{col:1}); add('ang',[A.id,K.id,B.id],{},{col:1,lab:false}); },
  tangent:()=>{ const Oc=add('pt',[],{x:-1,y:0},{n:'O'}), c=add('circr',[Oc.id],{r:3}), M=add('pt',[],{x:6,y:1.5},{n:'M'}), t=MK.tan([M.id,c.id]); const T=t.map((l,i)=>add('int',[l.id,c.id],{k:0},{n:i?'B':'A'})); T.forEach(p=>{ add('seg',[Oc.id,p.id],{},{col:7}); add('ang',[Oc.id,p.id,M.id],{},{lab:false}); }); add('seg',[Oc.id,M.id],{},{dash:true,col:7}); add('dist',[M.id,T[0].id],{}); },
  transform:()=>{ const A=add('pt',[],{x:-5,y:0}), B=add('pt',[],{x:-2,y:0}), C=add('pt',[],{x:-4,y:3}), p=add('poly',[A.id,B.id,C.id],{}), D=add('pt',[],{x:0,y:-4}), E=add('pt',[],{x:0.6,y:5}), d=add('line',[D.id,E.id],{},{col:7}); MK.refl([p.id,d.id]); const I=add('pt',[],{x:1.5,y:-1.5},{n:'I'}); const r=MK.rot([p.id,I.id],-120); r.col=3; r.p.forEach(id=>{ O(id).col=3; }); },
  locus:()=>{ const Oc=add('pt',[],{x:-2,y:0},{n:'O'}), c=add('circr',[Oc.id],{r:3}), A=add('pt',[],{x:5,y:0}), Pm=add('on',[c.id],{t:1.1},{n:'P'}), s=add('seg',[A.id,Pm.id],{}), M=add('mid',[A.id,Pm.id],{},{n:'M',col:1}); add('locus',[M.id,Pm.id],{}); s.tick=0; S.anim[Pm.id]={dir:1}; }
};
function loadSample(k){ snap(); S.objs=[]; S.seq=1; S.sel=[]; S.cur=null; S.anim={}; S.trails={}; byId={}; SAMPLES[k](); recalc(); if(P&&P.W) fit(); refresh(); if(Object.keys(S.anim).length&&!raf) raf=requestAnimationFrame(tick); }

/* ----- gắn sự kiện ----- */
$('#geoGroups').addEventListener('click',e=>{ const b=e.target.closest('[data-gg]'); if(!b) return; S.grp=b.dataset.gg; renderTools(); });
$('#geoTools').addEventListener('click',e=>{ const b=e.target.closest('[data-gt]'); if(b) setTool(b.dataset.gt); });
$$('#geoBar [data-gt]').forEach(b=>b.addEventListener('click',()=>setTool(b.dataset.gt)));
$('#geoDone').addEventListener('click',()=>{ if(S.sel.length>=3) finish(); $('#geoDone').hidden=true; });
$('#geoUndo').addEventListener('click',undo); $('#geoRedo').addEventListener('click',redo);
$('#geoIn').addEventListener('click',()=>P.zoom(1/1.3)); $('#geoOut').addEventListener('click',()=>P.zoom(1.3)); $('#geoFit').addEventListener('click',fit);
$('#geoSample').addEventListener('change',e=>{ if(e.target.value){ loadSample(e.target.value); setTool('move'); } e.target.value=''; });
$('#geoClear').addEventListener('click',()=>{ snap(); S.objs=[]; S.seq=1; S.sel=[]; S.cur=null; S.anim={}; S.trails={}; recalc(); refresh(); if(S.tool==='move'||S.tool==='del') setTool('pt'); });
$('#geoTrClr').addEventListener('click',()=>{ S.trails={}; refresh(); });
[['geo_grid','grid'],['geo_axes','axes']].forEach(a=>$('#'+a[0]).addEventListener('change',e=>{ P[a[1]]=e.target.checked; if(a[1]==='axes') P.nums=e.target.checked; P.draw(); deChg(); }));
$('#geo_snap').addEventListener('change',e=>{ S.snap=e.target.checked; }); $('#geo_names').addEventListener('change',e=>{ S.names=e.target.checked; P.draw(); deChg(); });
$('#geoList').addEventListener('click',e=>{ const d=e.target.closest('[data-del]'), y=e.target.closest('[data-eye]'), r=e.target.closest('[data-id]');
  if(d){ snap(); removeObj(+d.dataset.del); recalc(); refresh(); return; } if(y){ const o=O(+y.dataset.eye); snap(); o.hid=!o.hid; refresh(); return; } if(r){ S.cur=+r.dataset.id; if(S.tool!=='move') setTool('move'); else refresh(); } });
$('#geoAddSl').addEventListener('click',()=>{ snap(); stepOff(); const o=mkSlider(-5,5,.1,1); recalc(); refresh(); gmsg('Đã thêm thanh trượt '+o.n+'. Dùng tên '+o.n+' trong lệnh, ví dụ Circle(A, '+o.n+').'); });
let slFirst=true;
$('#geoSliders').addEventListener('pointerdown',()=>{ slFirst=true; });
$('#geoSliders').addEventListener('input',e=>{ const r=e.target.closest('[data-sl]'); if(!r) return; const o=O(+r.dataset.sl); if(!o) return;
  if(e.target.matches('[data-slr]')){ if(slFirst){ snap(); slFirst=false; } slSet(o,parseFloat(e.target.value)); } });
$('#geoSliders').addEventListener('change',e=>{ const r=e.target.closest('[data-sl]'); if(!r) return; const o=O(+r.dataset.sl); if(!o) return; const v=parseFloat(String(e.target.value).replace(',','.').replace('−','-'));
  if(e.target.matches('[data-slv]')){ snap(); if(v>o.d.max) o.d.max=v; if(v<o.d.min) o.d.min=v; slSet(o,v); renderSliders(); return; }
  const k=e.target.dataset.slk; if(!k||!isFinite(v)) return; const d=Object.assign({},o.d); d[k]=v; if(!(d.max>d.min)||!(d.step>0)){ gmsg('Cần giá trị nhỏ nhất < lớn nhất và bước > 0.',true); renderSliders(); return; } snap(); o.d[k]=v; o.d.v=Math.max(o.d.min,Math.min(o.d.max,o.d.v)); moved(); renderSliders(); });
$('#geoSliders').addEventListener('click',e=>{ const r=e.target.closest('[data-sl]'); if(!r) return; const id=+r.dataset.sl;
  if(e.target.closest('[data-slp]')){ if(S.anim[id]) delete S.anim[id]; else { S.anim[id]={dir:1}; if(!raf) raf=requestAnimationFrame(tick); } renderSliders(); return; }
  if(e.target.closest('[data-sldel]')){ snap(); removeObj(id); recalc(); refresh(); } });
$('#geoStOn').addEventListener('click',()=>{ if(S.step==null){ S.step=steps().length; } else { stepPlay(false); S.step=null; } P.draw(); renderSteps(); });
$('#geoStFirst').addEventListener('click',()=>{ stepPlay(false); goStep(0); }); $('#geoStPrev').addEventListener('click',()=>{ stepPlay(false); goStep(S.step-1); });
$('#geoStNext').addEventListener('click',()=>{ stepPlay(false); goStep(S.step+1); }); $('#geoStLast').addEventListener('click',()=>{ stepPlay(false); goStep(steps().length); });
$('#geoStPlay').addEventListener('click',()=>stepPlay(!stepT));
$('#geoProto').addEventListener('click',e=>{ const b=e.target.closest('[data-step]'); if(!b) return; stepPlay(false); goStep(+b.dataset.step); });
$('#geoCmd').addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); geoRun(); } });
$('#geoCmd').addEventListener('input',()=>{ gmsg(''); geoSuggest(); });
$('#geoGo').addEventListener('click',geoRun);
$('#geoSug').addEventListener('click',e=>{ const b=e.target.closest('[data-gc]'); if(!b) return; const inp=$('#geoCmd'); inp.value=inp.value.replace(/[A-Za-z]+$/,'')+b.dataset.gc+'('; inp.focus(); geoSuggest(); });
$('#geoHelp').innerHTML='<span><b>Điểm:</b> <code>A = (1, 2)</code> hoặc <code>A(1; 2)</code></span><span><b>Phương trình:</b> <code>y = 2x + 1</code>, <code>x^2 + y^2 = 9</code>, <code>x^2/9 + y^2/4 = 1</code></span><span><b>Đặt tên:</b> <code>M = Midpoint(A, B)</code>, <code>d: y = x - 1</code></span><span><b>Thanh trượt:</b> <code>a = 2</code> hoặc <code>a = Slider(0, 5, 0.5)</code>, rồi dùng tên trong lệnh: <code>Circle(A, a)</code>, <code>Rotate(B, 30a, A)</code>, <code>M = (a, 1)</code>; trong ô số của công cụ cũng gõ được <code>a</code></span><span><b>Gọi đối tượng:</b> đoạn <code>AB</code>, tam giác <code>ABC</code>, hoặc tên như <code>d1</code>, <code>c1</code></span>'+GC.map(c=>'<span><code>'+esc(c[1])+'</code><br><span class="hint">'+esc(c[2])+'</span></span>').join('');
INIT.geo=function(){
  P=makePlot($('#geoCv')); P.v={x0:-8,x1:8,y0:-6,y1:6}; P.axes=false; P.nums=false; P.grid=true;
  P.render=render; P.dragTest=dragTest; P.onTap=tap; P.onView=deChg;
  P.onHover=(x,y)=>{ if(S.tool==='move'||!S.sel.length){ if(S.hover){ S.hover=null; } return; } S.hover=x===null?null:[x,y]; P.draw(); };
  renderTools(); hint(TOOLS.move.h);
  let ok=false; try{ const j=localStorage.getItem('toanpad.geo'); if(j){ const d=JSON.parse(j); if(d&&Array.isArray(d.o)&&d.o.length){ S.objs=d.o; S.seq=d.s; ok=true; } } }catch(e){ ok=false; }
  if(ok){ try{ recalc(); }catch(e){ ok=false; S.objs=[]; S.seq=1; } }
  if(!ok){ SAMPLES.euler(); recalc(); S.undo=[]; }
  P.draw(); if(P.W) fit(); refresh();
};
/* Soạn đề (13_de.js): trạng thái hình Hình học để kéo vào đề, “Mở lại để sửa” (phiên bản 123).
   set() lưu một bước hoàn tác trước khi thay hình đang có, bấm Hoàn tác là lấy lại hình cũ. */
window.TPGEO={
  get(){ return { data:JSON.parse(ser()), view:P&&P.v?{ x0:P.v.x0, x1:P.v.x1, y0:P.v.y0, y1:P.v.y1 }:null, opts:{ grid:!!(P&&P.grid), axes:!!(P&&P.axes), names:S.names } }; },
  set(st){ const d=st&&st.data; if(!d||!Array.isArray(d.o)) throw new Error('Trạng thái hình học không hợp lệ.');
    if(!P) throw new Error('Thẻ Hình học chưa mở.');
    const prev=ser(); snap(); stepPlay(false); S.step=null;
    try{ load(JSON.stringify({ o:d.o, s:d.s||1 })); }catch(e){ load(prev); S.undo.pop(); throw new Error('Không dựng lại được hình học.'); }
    const o=st.opts||{}; if(P){ if('grid' in o){ P.grid=!!o.grid; const g=$('#geo_grid'); if(g) g.checked=P.grid; } if('axes' in o){ P.axes=P.nums=!!o.axes; const a=$('#geo_axes'); if(a) a.checked=P.axes; } }
    if('names' in o){ S.names=!!o.names; const n=$('#geo_names'); if(n) n.checked=S.names; }
    const v=st.view; if(P&&v&&[v.x0,v.x1,v.y0,v.y1].every(isFinite)&&v.x1>v.x0&&v.y1>v.y0){ P.v={ x0:v.x0, x1:v.x1, y0:v.y0, y1:v.y1 }; if(P.W) P.square(); }
    refresh(); return true; }
};
})();

