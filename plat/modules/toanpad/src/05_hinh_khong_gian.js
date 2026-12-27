/* ================= HÌNH KHÔNG GIAN =================
   Khối ban đầu (đa diện, nón, trụ, cầu), điểm – đường – mặt vẽ thêm, lệnh nhập kiểu GeoGebra 3D (tên tiếng Việt hoặc tiếng Anh),
   giao điểm, hình chiếu, thiết diện, khoảng cách, góc, thể tích (kèm dạng căn đúng), nét đứt cho phần bị khối che,
   danh sách đối tượng (chọn, ẩn, xóa, sửa tọa độ), hoàn tác, góc nhìn chuẩn, phóng to, tự xoay; lưu trong trình duyệt. */
const NSEG=48, PRIME='′';
function ngon(n,R,z,t0){ return Array.from({length:n},(_,i)=>{ const t=t0+2*Math.PI*i/n; return [R*Math.cos(t),R*Math.sin(t),z]; }); }
function prismOf(base,h){ const n=base.length, V=base.concat(base.map(p=>[p[0],p[1],p[2]+h])), F=[base.map((_,i)=>i),base.map((_,i)=>n+i)]; for(let i=0;i<n;i++){ const j=(i+1)%n; F.push([i,j,n+j,n+i]); } return {V:V,F:F}; }
function pyrOf(base,apex){ const n=base.length, V=base.concat([apex]), F=[base.map((_,i)=>i)]; for(let i=0;i<n;i++) F.push([i,(i+1)%n,n]); return {V:V,F:F}; }
const LET='ABCDEFGH', nm1=n=>LET.slice(0,n).split(''), nm2=n=>nm1(n).concat(nm1(n).map(c=>c+PRIME));
const named=(k,m)=>{ const a=new Array(k).fill(null); Object.keys(m).forEach(i=>{ a[+i]=m[i]; }); return a; };
const PI_=Math.PI;
/* biểu tượng công cụ, tách đối số lệnh (giống thẻ Hình học, tệp đó tự đóng gói riêng) */
function icon3(s){ const a='stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"', b='stroke="var(--accent)" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">'+s.split(';').map(t=>{ const k=t[0], r=t.slice(2), q=r.split(' ');
    return k==='l'?'<line x1="'+q[0]+'" y1="'+q[1]+'" x2="'+q[2]+'" y2="'+q[3]+'" '+a+'/>':k==='L'?'<line x1="'+q[0]+'" y1="'+q[1]+'" x2="'+q[2]+'" y2="'+q[3]+'" '+b+'/>':k==='c'?'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+q[2]+'" '+a+'/>':k==='C'?'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+q[2]+'" '+b+'/>':k==='e'?'<ellipse cx="'+q[0]+'" cy="'+q[1]+'" rx="'+q[2]+'" ry="'+q[3]+'" '+a+'/>':k==='p'?'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="2" fill="currentColor"/>':k==='P'?'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="2.6" fill="var(--accent)"/>':k==='d'?'<path d="'+r+'" '+a+'/>':k==='D'?'<path d="'+r+'" '+a+' stroke-dasharray="3 3"/>':'<path d="'+r+'" '+a+' fill="var(--accent-soft)"/>'; }).join('')+'</svg>'; }
/* có dấu “;” ở ngoài ngoặc thì chỉ tách theo “;”, dấu phẩy giữa hai chữ số là dấu thập phân: MatCau(A; 2,5); không có thì tách theo “,” */
function splitArgs3(s){ let r=[], d=0, cur='', semi=false; for(const ch of s){ if(ch==='('||ch==='[') d++; if(ch===')'||ch===']') d--; if(ch===';'&&d===0) semi=true; } d=0;
  for(const ch of s){ if(ch==='('||ch==='[') d++; if(ch===')'||ch===']') d--; if(ch===(semi?';':',')&&d===0){ r.push(cur.trim()); cur=''; } else cur+=ch; }
  r.push(cur.trim()); if(semi) r=r.map(t=>t.replace(/(\d),(?=\d)/g,'$1.')); return r.filter(Boolean); }
const SOL={
  box:{t:'Hình hộp chữ nhật ABCD.A′B′C′D′',dims:[['a','AB',4],['b','AD',3],['c','AA′',2.5]],names:nm2(4),
    build:d=>({V:[[0,0,0],[d.a,0,0],[d.a,d.b,0],[0,d.b,0],[0,0,d.c],[d.a,0,d.c],[d.a,d.b,d.c],[0,d.b,d.c]],F:[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]})},
  cube:{t:'Hình lập phương ABCD.A′B′C′D′',dims:[['a','Cạnh',4]],names:nm2(4),build:d=>SOL.box.build({a:d.a,b:d.a,c:d.a})},
  pyr:{t:'Chóp tứ giác đều S.ABCD',dims:[['a','Cạnh đáy',4],['h','Chiều cao',4]],names:['A','B','C','D','S'],
    build:d=>({V:[[-d.a/2,-d.a/2,0],[d.a/2,-d.a/2,0],[d.a/2,d.a/2,0],[-d.a/2,d.a/2,0],[0,0,d.h]],F:[[0,1,2,3],[0,1,4],[1,2,4],[2,3,4],[3,0,4]]})},
  pyr3:{t:'Chóp tam giác đều S.ABC',dims:[['a','Cạnh đáy',4],['h','Chiều cao',4]],names:['A','B','C','S'],
    build:d=>pyrOf([[0,0,0],[d.a,0,0],[d.a/2,d.a*Math.sqrt(3)/2,0]],[d.a/2,d.a*Math.sqrt(3)/6,d.h])},
  pyrSA4:{t:'Chóp S.ABCD, đáy hình chữ nhật, SA ⊥ (ABCD)',dims:[['a','AB',4],['b','AD',3],['h','SA',4]],names:['A','B','C','D','S'],
    build:d=>pyrOf([[0,0,0],[d.a,0,0],[d.a,d.b,0],[0,d.b,0]],[0,0,d.h])},
  pyrSA3:{t:'Chóp S.ABC, đáy tam giác vuông tại B, SA ⊥ (ABC)',dims:[['a','AB',3],['b','BC',4],['h','SA',4]],names:['A','B','C','S'],
    build:d=>pyrOf([[0,0,0],[d.a,0,0],[d.a,d.b,0]],[0,0,d.h])},
  prism:{t:'Lăng trụ tam giác đều ABC.A′B′C′',dims:[['a','Cạnh đáy',4],['h','Chiều cao',4]],names:nm2(3),
    build:d=>{const k=d.a*Math.sqrt(3)/2;return {V:[[0,0,0],[d.a,0,0],[d.a/2,k,0],[0,0,d.h],[d.a,0,d.h],[d.a/2,k,d.h]],F:[[0,1,2],[3,4,5],[0,1,4,3],[1,2,5,4],[2,0,3,5]]};}},
  prism6:{t:'Lăng trụ lục giác đều ABCDEF.A′B′C′D′E′F′',dims:[['a','Cạnh đáy',2.5],['h','Chiều cao',4]],names:nm2(6),build:d=>prismOf(ngon(6,d.a,0,0),d.h)},
  tet:{t:'Tứ diện đều ABCD',dims:[['a','Cạnh',4]],names:['A','B','C','D'],
    build:d=>({V:[[0,0,0],[d.a,0,0],[d.a/2,d.a*Math.sqrt(3)/2,0],[d.a/2,d.a*Math.sqrt(3)/6,d.a*Math.sqrt(2/3)]],F:[[0,1,2],[0,1,3],[1,2,3],[2,0,3]]})},
  oct:{t:'Bát diện đều',dims:[['a','Cạnh',3]],names:['A','B','C','D','E','F'],
    build:d=>{ const r=d.a/Math.sqrt(2); return {V:[[r,0,r],[0,r,r],[-r,0,r],[0,-r,r],[0,0,2*r],[0,0,0]],F:[[0,1,4],[1,2,4],[2,3,4],[3,0,4],[1,0,5],[2,1,5],[3,2,5],[0,3,5]]}; }},
  frustum:{t:'Chóp cụt tứ giác đều ABCD.A′B′C′D′',dims:[['a','Cạnh đáy lớn',4],['b','Cạnh đáy nhỏ',2],['h','Chiều cao',3]],names:nm2(4),
    build:d=>{ const sq=(s,z)=>[[-s/2,-s/2,z],[s/2,-s/2,z],[s/2,s/2,z],[-s/2,s/2,z]], m=prismOf(sq(d.a,0),0); m.V=sq(d.a,0).concat(sq(d.b,d.h)); return m; },
    exact:d=>{ const S1=d.a*d.a, S2=d.b*d.b; return {V:d.h/3*(S1+S2+Math.sqrt(S1*S2))}; }},
  cone:{t:'Hình nón',dims:[['r','Bán kính đáy',2.5],['h','Chiều cao',4]],names:named(NSEG+2,{0:'A',[NSEG]:'O',[NSEG+1]:'S'}),round:true,
    build:d=>{ const rim=ngon(NSEG,d.r,0,0), V=rim.concat([[0,0,0],[0,0,d.h]]), F=[rim.map((_,i)=>i)], S=[]; for(let i=0;i<NSEG;i++){ S.push(F.length); F.push([i,(i+1)%NSEG,NSEG+1]); } return {V:V,F:F,S:S}; },
    exact:d=>{ const l=Math.hypot(d.r,d.h); return {V:PI_*d.r*d.r*d.h/3,Sxq:PI_*d.r*l,Stp:PI_*d.r*l+PI_*d.r*d.r,l:l}; }},
  cyl:{t:'Hình trụ',dims:[['r','Bán kính đáy',2],['h','Chiều cao',4]],names:named(2*NSEG+2,{0:'A',[NSEG]:'A′',[2*NSEG]:'O',[2*NSEG+1]:'O′'}),round:true,
    build:d=>{ const m=prismOf(ngon(NSEG,d.r,0,0),d.h); m.S=m.F.map((_,i)=>i).slice(2); m.V=m.V.concat([[0,0,0],[0,0,d.h]]); return m; },
    exact:d=>({V:PI_*d.r*d.r*d.h,Sxq:2*PI_*d.r*d.h,Stp:2*PI_*d.r*d.h+2*PI_*d.r*d.r})},
  sph:{t:'Mặt cầu, khối cầu',dims:[['r','Bán kính',3]],names:['O','A'],round:true,sphere:true,
    build:d=>({V:[[0,0,0],[d.r,0,0]],F:[]}),exact:d=>({V:4/3*PI_*d.r*d.r*d.r,S:4*PI_*d.r*d.r})},
  free:{t:'Tự vẽ từ đầu (chỉ có trục tọa độ)',dims:[],names:[],build:()=>({V:[],F:[]})}
};
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len:a=>Math.hypot(a[0],a[1],a[2])};
const add3=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], mul3=(a,t)=>[a[0]*t,a[1]*t,a[2]*t], lerp3=(a,b,t)=>add3(a,mul3(V3.sub(b,a),t)), dist3=(a,b)=>V3.len(V3.sub(a,b));
const nrmOf=(p,q,r)=>V3.cross(V3.sub(q,p),V3.sub(r,p));
const YAW0=-2.0, PITCH0=0.3;
let so={kind:'box',d:{},yaw:YAW0,pitch:PITCH0,sel:[],m:null,tool:'sel',grp:'pt',up:[],us:[],uf:[],ms:[],hide:{},pick:null,uid:0,c:[0,0,0],k:40,zoom:1,undo:[],redo:[],res:'',paint:{},lab:15,fsz:{},pcol:0,num:[]};
const nid=p=>p+(++so.uid);
const c3=p=>'('+fmt(p[0],2)+' ; '+fmt(p[1],2)+' ; '+fmt(p[2],2)+')';
function areaVec(V,f){ let s=[0,0,0]; for(let i=0;i<f.length;i++){ const c=V3.cross(V[f[i]],V[f[(i+1)%f.length]]); s[0]+=c[0]/2;s[1]+=c[1]/2;s[2]+=c[2]/2; } return s; }
const polyArea=ps=>V3.len(areaVec(ps,ps.map((_,i)=>i)));

/* ----- dạng đúng: p√r/q (căn bậc hai), dùng cho độ dài, diện tích, thể tích, giá trị lượng giác ----- */
const SQF=[1,2,3,5,6,7,10,11,13,14,15,17,19,21,22,23,26,29,30,31,33,34,35,37,38,39,41,42,43,46,47,51,53,55,57,58,59,61,62,65,66,67,69,70,71,73,74,77,78,79,82,83,85,86,87,89,91,93,94,95,97,101,102,103,105];
function exactForm(v){ if(!isFinite(v)) return ''; const sg=v<0?'−':'', a=Math.abs(v); if(a<1e-12) return '0';
  for(let q=1;q<=36;q++) for(const r of SQF){ const p=a*q/Math.sqrt(r), pr=Math.round(p); if(pr>=1&&pr<=5000&&Math.abs(p-pr)<1e-9*Math.max(1,p)){ const num=(pr===1&&r>1?'':String(pr))+(r>1?'√'+r:''); return sg+(q===1?num:num+'/'+q); } }
  return ''; }
/* bỏ dấu “=” đứng trước “≈” khi không có dạng đúng: S = ≈ 56,682 → S ≈ 56,682 */
const noEq3=s=>typeof s==='string'?s.replace(/= (<b>)?≈ /g,'$1≈ '):s;
function fe(v,d){ v=+v.toPrecision(13); const e=exactForm(v), n=fmt(v,d==null?3:d); return e&&e!==n?e+' ≈ '+n:n; }
function fePi(v){ const e=exactForm(v/PI_); if(!e){ const p=isFinite(v)?piForm(v):null; return (p?plainA(p).replace(/\^2(?!\d)/g,'²').replace(/\^3(?!\d)/g,'³')+' ':'')+'≈ '+fmt(v,3); } const k=e.indexOf('/'), t=e==='1'?'π':k<0?e+'π':(e.slice(0,k)==='1'?'π':e.slice(0,k)+'π')+e.slice(k); return t+' ≈ '+fmt(v,3); }
function deg(v){ const r=Math.round(v); return Math.abs(v-r)<1e-6?r+'°':fmt(v,2)+'°'; }

/* ----- mô hình khối ban đầu ----- */
function solidModel(){
  const def=SOL[so.kind], m=def.build(so.d), V=m.V, n=V.length, smooth=new Set(m.S||[]);
  const c=def.sphere?V[0]:n?[0,1,2].map(k=>V.reduce((a,v)=>a+v[k],0)/n):[0,0,0];
  let vol=0,area=0;
  const F=m.F.map(f=>{ const g=f.slice(); const av=areaVec(V,g); const t=V3.dot(av,V3.sub(V[g[0]],c)); if(t<0) g.reverse(); vol+=Math.abs(t)/3; area+=V3.len(av); return g; });
  const E=new Map(); F.forEach((f,fi)=>{ for(let i=0;i<f.length;i++){ const a=f[i],b=f[(i+1)%f.length],k=Math.min(a,b)+'-'+Math.max(a,b); if(!E.has(k)) E.set(k,{a:a,b:b,f:[]}); E.get(k).f.push(fi); } });
  const EL=Array.from(E.values()); EL.forEach(e=>{ e.smooth=e.f.length===2&&e.f.every(i=>smooth.has(i)); });
  so.m={V:V,F:F,E:EL,c:c,vol:vol,area:area,names:def.names,smooth:smooth,sphere:def.sphere?{c:V[0],r:so.d.r}:null,round:!!def.round};
}

/* ----- điểm: đỉnh của khối + điểm vẽ thêm (tọa độ, trung điểm, trọng tâm, điểm chia, giao điểm, hình chiếu) ----- */
function linePlane(a,b,p,q,r){ const n=nrmOf(p,q,r), u=V3.sub(b,a), den=V3.dot(n,u); if(V3.len(n)<1e-12||Math.abs(den)<1e-10*V3.len(n)*V3.len(u)) return null; return add3(a,mul3(u,V3.dot(n,V3.sub(p,a))/den)); }
function closestLL(a,b,c,d){ const u=V3.sub(b,a), v=V3.sub(d,c), w=V3.sub(a,c), A=V3.dot(u,u), B=V3.dot(u,v), C=V3.dot(v,v), D=V3.dot(u,w), E=V3.dot(v,w), den=A*C-B*B; if(den<1e-10*A*C) return null; const s=(B*E-C*D)/den, t=(A*E-B*D)/den; return [add3(a,mul3(u,s)),add3(c,mul3(v,t))]; }
function lineLine(a,b,c,d){ const r=closestLL(a,b,c,d); if(!r||dist3(r[0],r[1])>1e-6*(1+V3.len(r[0]))) return null; return r[0]; }
function footPlane(a,p,q,r){ const n=nrmOf(p,q,r), nn=V3.dot(n,n); if(nn<1e-18) return null; return V3.sub(a,mul3(n,V3.dot(n,V3.sub(a,p))/nn)); }
function footLine(a,p,q){ const u=V3.sub(q,p), uu=V3.dot(u,u); if(uu<1e-18) return null; return add3(p,mul3(u,V3.dot(V3.sub(a,p),u)/uu)); }
const depsOf=u=>u.ids||(u.a?[u.a,u.b]:[]);
function ptOf(u,M){
  if(u.t==='xyz') return u.p;
  if(u.t==='gx') return gxPoint(u,M);
  const ps=depsOf(u).map(i=>M[i]&&M[i].p); if(!ps.length||ps.some(p=>!p)) return null;
  if(u.t==='mid') return lerp3(ps[0],ps[1],.5);
  if(u.t==='div') return lerp3(ps[0],ps[1],u.k);
  if(u.t==='cen') return [0,1,2].map(k=>ps.reduce((s,p)=>s+p[k],0)/ps.length);
  if(u.t==='int') return ps.length===5?linePlane(ps[0],ps[1],ps[2],ps[3],ps[4]):lineLine(ps[0],ps[1],ps[2],ps[3]);
  if(u.t==='proj') return ps.length===4?footPlane(ps[0],ps[1],ps[2],ps[3]):footLine(ps[0],ps[1],ps[2]);
  return null;
}
function solidPts(){
  const m=so.m, out=[], map={};
  m.V.forEach((v,i)=>{ if(!m.names[i]) return; const o={id:'v'+i,name:m.names[i],p:v,user:false}; out.push(o); map[o.id]=o; });
  so.up.forEach(u=>{ const p=ptOf(u,map); if(!p||!p.every(isFinite)) return; const o={id:u.id,name:u.name,p:p,user:true,u:u}; out.push(o); map[o.id]=o; });
  out.map=map; return out;
}
function usedNames(){ return new Set(so.m.names.filter(Boolean).concat(so.up.map(u=>u.name)).map(s=>s.toUpperCase())); }
function solidName(){
  const used=usedNames();
  const pool=(so.kind==='free'?'ABCDEFGHIJKLMNPQRSTUV':'MNPQIJKEFGHRTUVLXYZ').split('');
  for(let r=0;r<5;r++) for(const ch of pool){ const nm=ch+(r?'₁₂₃₄'[r-1]:''); if(!used.has(nm.toUpperCase())) return nm; }
  return 'P'+so.uid;
}

/* ----- phép chiếu, nét khuất ----- */
function rot(p){
  const c=so.c, x=p[0]-c[0], y=p[1]-c[1], z=p[2]-c[2], cy=Math.cos(so.yaw), sy=Math.sin(so.yaw), cp=Math.cos(so.pitch), sp=Math.sin(so.pitch);
  const x1=x*cy-y*sy, y1=x*sy+y*cy;
  return [x1, y1*cp-z*sp, y1*sp+z*cp];
}
function inPoly2(P,x,y){ let ins=false; for(let i=0,j=P.length-1;i<P.length;j=i++){ const a=P[i],b=P[j]; if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])) ins=!ins; } return ins; }
/* hàm cho biết một điểm có bị khối ban đầu che hay không (khối lồi: nằm sau một mặt nhìn thấy) */
function makeOcc(m){
  if(!$('#solidHidden').checked) return ()=>false;
  if(m.sphere){ const c=rot(m.sphere.c), R=m.sphere.r; return p=>{ const r=rot(p), dx=r[0]-c[0], dz=r[2]-c[2], d2=dx*dx+dz*dz; if(d2>=R*R*(1-1e-9)) return false; return r[1]>c[1]-Math.sqrt(R*R-d2)+1e-6*R; }; }
  if(!m.F.length) return ()=>false;
  const R=m.V.map(rot), fs=[], tol=1e-6*Math.max(1,...m.V.map(v=>V3.len(v)));
  m.F.forEach(f=>{ const n=V3.cross(V3.sub(R[f[1]],R[f[0]]),V3.sub(R[f[2]],R[f[0]])); if(n[1]<-1e-9) fs.push({n:n,o:R[f[0]],poly:f.map(i=>[R[i][0],R[i][2]])}); });
  return p=>{ const r=rot(p); for(const F of fs){ if(!inPoly2(F.poly,r[0],r[2])) continue; const yf=F.o[1]-(F.n[0]*(r[0]-F.o[0])+F.n[2]*(r[2]-F.o[2]))/F.n[1]; if(r[1]>yf+tol*10) return true; } return false; };
}
/* R1 (docs/ve-3d/SPEC.md): khối tự dựng (hình chóp 'pyr', lăng trụ 'PR3') cũng che khuất. Xét mọi mặt của khối (tách tam giác theo hình quạt),
   không lọc mặt quay ra trước nên đáy lõm, đáy không phẳng vẫn đúng; khối suy biến (thể tích ≈ 0) không che. Trả null khi không có khối nào. */
function userOcc3(M){
  if(!$('#solidHidden').checked) return null;
  const list=[];
  so.uf.forEach(f=>{ if(so.hide[f.id]||(f.type!=='pyr'&&f.type!=='PR3')) return; const ps=f.ids.map(i=>M[i]&&M[i].p); if(ps.length<4||ps.some(p=>!p)) return;
    const F=[]; // mặt, mỗi mặt một vòng đỉnh theo cùng chiều (để tính thể tích có dấu)
    if(f.type==='pyr'){ const S=ps[0], B=ps.slice(1), n=B.length; F.push(B); for(let i=0;i<n;i++) F.push([S,B[(i+1)%n],B[i]]); }
    else { const n=f.nb, B=ps.slice(0,n), T=ps.slice(n); if(T.length!==n) return; F.push(B, T.slice().reverse()); for(let i=0;i<n;i++){ const j=(i+1)%n; F.push([B[j],B[i],T[i],T[j]]); } }
    const tris=[]; F.forEach(P=>{ for(let i=1;i+1<P.length;i++) tris.push([P[0],P[i],P[i+1]]); });
    let vol=0, sc=1; ps.forEach(p=>{ sc=Math.max(sc,V3.len(p)); });
    tris.forEach(t=>{ vol+=V3.dot(t[0],V3.cross(t[1],t[2])); });
    if(Math.abs(vol/6)<1e-9*sc*sc*sc) return;
    const R=tris.map(t=>t.map(rot)), xs=[], zs=[]; R.forEach(t=>t.forEach(q=>{ xs.push(q[0]); zs.push(q[2]); }));
    list.push({R:R, x0:Math.min(...xs), x1:Math.max(...xs), z0:Math.min(...zs), z1:Math.max(...zs), tol:1e-5*sc});
  });
  if(!list.length) return null;
  return p=>{ const q=rot(p);
    for(const o of list){ if(q[0]<o.x0||q[0]>o.x1||q[2]<o.z0||q[2]>o.z1) continue;
      for(const t of o.R){ const a=t[0], b=t[1], c=t[2], den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]); if(Math.abs(den)<1e-12) continue;
        const w1=((b[2]-c[2])*(q[0]-c[0])+(c[0]-b[0])*(q[2]-c[2]))/den, w2=((c[2]-a[2])*(q[0]-c[0])+(a[0]-c[0])*(q[2]-c[2]))/den, w3=1-w1-w2;
        if(w1<=1e-9||w2<=1e-9||w3<=1e-9) continue;
        if(w1*a[1]+w2*b[1]+w3*c[1]<q[1]-o.tol) return true; } }
    return false; };
}
/* hai mức chất lượng (phiên bản 117, R3 của docs/ve-3d/SPEC.md): đang kéo xoay, kéo điểm hoặc tự xoay thì lưới mặt cong, đường cong
   thưa một nửa mỗi chiều (q3); 120 ms không thao tác thì vẽ lại đủ mật độ; trước khi xuất hình (svgClone) luôn vẽ lại đủ mật độ (solidFull3) */
let DR3=0, DRT3=0;
const q3=n=>DR3?Math.max(2,Math.ceil(n/2)):n;
function draft3(){ DR3=1; clearTimeout(DRT3); DRT3=setTimeout(()=>{ DRT3=0; if(DR3){ DR3=0; solidDraw(); } },120); }
function solidFull3(){ if(!DR3) return false; clearTimeout(DRT3); DRT3=0; DR3=0; solidDraw(); return true; }
/* trục tọa độ thứ k từ lo đến hi (phiên bản 132): phần bị khối che là nét đứt; chỗ trùng cạnh khuất của khối thì không vẽ trục để cạnh hiện đúng nét đứt */
function axPart3(X,k,lo,hi,neg){ const e=[0,0,0]; e[k]=1; const m=so.m, R=m.V.map(rot), on=v=>v.every((x,i)=>i===k||Math.abs(x)<1e-9), skip=[];
  if(X.showH&&!m.round) m.E.forEach(g=>{ const a=m.V[g.a], b=m.V[g.b]; if(!on(a)||!on(b)) return; if(g.f.some(i=>{ const f=m.F[i]; return V3.cross(V3.sub(R[f[1]],R[f[0]]),V3.sub(R[f[2]],R[f[0]]))[1]<-1e-9; })) return; skip.push([Math.min(a[k],b[k]),Math.max(a[k],b[k])]); });
  let t=Math.min(0,lo), h=''; const put=(a,b)=>{ if(b-a<1e-9) return; if(a<-1e-9&&b>1e-9){ put(a,0); put(0,b); return; } const p=mul3(e,a), q=mul3(e,b), A=X.pr(p), B=X.pr(q); segParts(p,q,X.cut,Math.hypot(B[0]-A[0],B[1]-A[1])).forEach(s=>{ if(s.h&&!X.showH) return; const u=X.pr(s.a), w=X.pr(s.b); h+='<polyline class="'+(neg&&b<=1e-9?'axn':'axl'+(s.h?' h':''))+'" points="'+X.f1(u[0])+','+X.f1(u[1])+' '+X.f1(w[0])+','+X.f1(w[1])+'"/>'; }); };
  skip.sort((a,b)=>a[0]-b[0]).forEach(s=>{ put(t,s[0]); t=Math.max(t,s[1]); }); put(t,hi); return h; }
/* chia đoạn ab thành phần thấy / khuất (phiên bản 117, R2 của docs/ve-3d/SPEC.md): số khúc theo độ dài hình chiếu len (px, 4 px một khúc,
   28 – 200 khúc), giữa hai khúc khác trạng thái thì chia đôi 10 lần để đặt đúng chỗ chuyển */
function segParts(a,b,occ,len){ const n=len>0?Math.min(200,Math.max(28,Math.ceil(len/4))):28, H=t=>!!occ(lerp3(a,b,t)), st=[], out=[];
  for(let i=0;i<n;i++) st.push(H((i+.5)/n));
  let t0=0;
  for(let i=1;i<n;i++){ if(st[i]===st[i-1]) continue;
    let lo=(i-.5)/n, hi=(i+.5)/n; for(let k=0;k<10;k++){ const m=(lo+hi)/2; if(H(m)===st[i-1]) lo=m; else hi=m; }
    const t=(lo+hi)/2; out.push({t0:t0,t1:t,h:st[i-1]}); t0=t; }
  out.push({t0:t0,t1:1,h:st[n-1]});
  return out.map(c=>({a:lerp3(a,b,c.t0),b:lerp3(a,b,c.t1),h:c.h})); }
function planePatch(ps){
  const u0=V3.sub(ps[1],ps[0]), n=V3.cross(u0,V3.sub(ps[2],ps[0])); if(V3.len(n)<1e-9) return null;
  const nu=V3.len(u0), u=[u0[0]/nu,u0[1]/nu,u0[2]/nu], v0=V3.cross(n,u), nv=V3.len(v0), v=[v0[0]/nv,v0[1]/nv,v0[2]/nv];
  const g=[0,1,2].map(k=>(ps[0][k]+ps[1][k]+ps[2][k])/3), r=Math.max.apply(null,ps.map(q=>V3.len(V3.sub(q,g))))*1.5+0.6;
  return [[1,1],[-1,1],[-1,-1],[1,-1]].map(c=>[0,1,2].map(k=>g[k]+c[0]*r*u[k]+c[1]*r*v[k]));
}
/* thiết diện của khối ban đầu với mặt phẳng qua 3 điểm: đa giác (đa diện), đường tròn (mặt cầu) */
function sectionOf(ps){
  const m=so.m, n=nrmOf(ps[0],ps[1],ps[2]), nl=V3.len(n); if(nl<1e-9) return null;
  const u=mul3(n,1/nl), d0=V3.dot(u,ps[0]);
  if(m.sphere){ const dc=V3.dot(u,m.sphere.c)-d0, R=m.sphere.r; if(Math.abs(dc)>=R) return null; const c=V3.sub(m.sphere.c,mul3(u,dc)), r=Math.sqrt(R*R-dc*dc);
    let e1=V3.cross(u,[1,0,0]); if(V3.len(e1)<.1) e1=V3.cross(u,[0,1,0]); e1=mul3(e1,1/V3.len(e1)); const e2=V3.cross(u,e1);
    return {circle:{c:c,r:r},pts:Array.from({length:72},(_,i)=>{ const t=2*PI_*i/72; return add3(c,add3(mul3(e1,r*Math.cos(t)),mul3(e2,r*Math.sin(t)))); })}; }
  if(!m.F.length) return null;
  const sd=m.V.map(v=>V3.dot(u,v)-d0), tol=1e-9*Math.max(1,...m.V.map(V3.len)), P=[];
  const push=p=>{ if(!P.some(q=>dist3(p,q)<1e-7)) P.push(p); };
  m.V.forEach((v,i)=>{ if(Math.abs(sd[i])<=tol) push(v); });
  m.E.forEach(e=>{ const a=sd[e.a], b=sd[e.b]; if((a>tol&&b<-tol)||(a<-tol&&b>tol)) push(lerp3(m.V[e.a],m.V[e.b],a/(a-b))); });
  if(P.length<3) return null;
  const g=[0,1,2].map(k=>P.reduce((s,p)=>s+p[k],0)/P.length); let e1=V3.sub(P[0],g); e1=mul3(e1,1/(V3.len(e1)||1)); const e2=V3.cross(u,e1);
  P.sort((p,q)=>{ const a=V3.sub(p,g), b=V3.sub(q,g); return Math.atan2(V3.dot(a,e2),V3.dot(a,e1))-Math.atan2(V3.dot(b,e2),V3.dot(b,e1)); });
  return {pts:P};
}
function sphOf(f,M){ const c=M[f.ids[0]]; if(!c) return null; const r=f.ids.length>1?(M[f.ids[1]]?dist3(c.p,M[f.ids[1]].p):NaN):f.r; return isFinite(r)&&r>0?{c:c.p,r:r}:null; }

/* ----- số đo: khoảng cách, góc, thể tích, diện tích (đối số: 1 điểm, 2 điểm = đường thẳng, ≥ 3 điểm = mặt phẳng) ----- */
function geomOf(ids,M){ if(ids.length===1&&!M[ids[0]]) return objG(ids[0],M); const ps=ids.map(i=>M[i]&&M[i].p); if(!ps.length||ps.some(p=>!p)) return null; return ps.length===1?{k:0,p:ps[0],ps:ps}:ps.length===2?{k:1,a:ps[0],b:ps[1],u:V3.sub(ps[1],ps[0]),ps:ps}:{k:2,a:ps[0],n:nrmOf(ps[0],ps[1],ps[2]),ps:ps}; }
const parl=(a,b)=>V3.len(V3.cross(a,b))<1e-9*V3.len(a)*V3.len(b);
function measureOf(o,M){
  let A=geomOf(o.A,M), B=o.B?geomOf(o.B,M):null; if(!A||(o.B&&!B)) return null;
  const xr=measureExt3(o,A,B); if(xr!==undefined) return xr;
  if(o.t==='dist'){ if(A.k>B.k){ const t=A; A=B; B=t; }
    const toPl=(p,F)=>{ const f=footPlane(p,F.ps[0],F.ps[1],F.ps[2]); return {v:dist3(p,f),show:[[p,f]]}; };
    if(A.k===0&&B.k===0) return {v:dist3(A.p,B.p),show:[[A.p,B.p]]};
    if(A.k===0&&B.k===1){ const f=footLine(A.p,B.a,B.b); return {v:dist3(A.p,f),show:[[A.p,f]],ext:[[B.a,B.b]]}; }
    if(A.k===0) return toPl(A.p,B);
    if(A.k===1&&B.k===1){ if(parl(A.u,B.u)){ const f=footLine(A.a,B.a,B.b); return {v:dist3(A.a,f),show:[[A.a,f]],note:'hai đường thẳng song song'}; } const r=closestLL(A.a,A.b,B.a,B.b); const v=dist3(r[0],r[1]); return {v:v,show:[[r[0],r[1]]],ext:[[A.a,A.b],[B.a,B.b]],note:v<1e-9?'hai đường thẳng cắt nhau':'đoạn vuông góc chung'}; }
    if(A.k===1){ if(Math.abs(V3.dot(A.u,B.n))<1e-9*V3.len(A.u)*V3.len(B.n)){ const r=toPl(A.a,B); r.note='đường thẳng song song với mặt phẳng'; return r; } return {v:0,show:[],note:'đường thẳng cắt mặt phẳng'}; }
    if(parl(A.n,B.n)){ const r=toPl(B.ps[0],A); r.note='hai mặt phẳng song song'; return r; } return {v:0,show:[],note:'hai mặt phẳng cắt nhau'}; }
  if(o.t==='angle'){
    if(!B){ const p=A.ps, a=V3.sub(p[0],p[1]), c=V3.sub(p[2],p[1]); const cs=V3.dot(a,c)/(V3.len(a)*V3.len(c)); return {v:Math.acos(Math.max(-1,Math.min(1,cs)))*180/PI_,trig:['cos',cs],show:[[p[1],p[0]],[p[1],p[2]]]}; }
    if(A.k>B.k){ const t=A; A=B; B=t; }
    const ac=x=>Math.acos(Math.max(-1,Math.min(1,x)))*180/PI_;
    if(A.k===1&&B.k===1){ const cs=Math.abs(V3.dot(A.u,B.u))/(V3.len(A.u)*V3.len(B.u)); return {v:ac(cs),trig:['cos',cs],show:[]}; }
    if(A.k===1){ const sn=Math.abs(V3.dot(A.u,B.n))/(V3.len(A.u)*V3.len(B.n)); const f=footPlane(A.b,B.ps[0],B.ps[1],B.ps[2]), g=linePlane(A.a,A.b,B.ps[0],B.ps[1],B.ps[2]); return {v:Math.asin(Math.max(-1,Math.min(1,sn)))*180/PI_,trig:['sin',sn],show:g&&f?[[A.b,f],[g,f]]:[]}; }
    const cs=Math.abs(V3.dot(A.n,B.n))/(V3.len(A.n)*V3.len(B.n)); return {v:ac(cs),trig:['cos',cs],show:[]}; }
  if(o.t==='vol'){ const ps=A.ps, base=ps.slice(1), av=areaVec(base,base.map((_,i)=>i)), S=V3.len(av); const h=S?Math.abs(V3.dot(av,V3.sub(ps[0],base[0])))/S:0; const f=footPlane(ps[0],base[0],base[1],base[2]); return {v:S*h/3,S:S,h:h,show:f?[[ps[0],f]]:[]}; }
  if(o.t==='area') return {v:polyArea(A.ps),show:[]};
  return null;
}
function trigNote(dg){ const a=dg*PI_/180, c=Math.cos(a), sn=Math.sin(a), L=[['cos',c],['sin',sn]]; if(Math.abs(c)>1e-9) L.push(['tan',sn/c]);
  const ok=L.map(x=>[x[0],exactForm(x[1])]).filter(x=>x[1]).sort((p,q)=>p[1].length-q[1].length); return ok.length?' <span class="hint">('+ok[0][0]+' = '+ok[0][1]+')</span>':''; }
const MKIND={0:'điểm',1:'đường thẳng',2:'mặt phẳng'};
function argName(ids,M){ if(ids.length===1&&!M[ids[0]]) return objName3(ids[0]); const s=ids.map(i=>M[i]?esc(M[i].name):'?').join(''); return ids.length>=3?'('+s+')':s; }
function mText3(o,M,r){
  if(!r) return 'Số đo không xác định';
  if(o.t==='dist') return '<i>d</i>('+argName(o.A,M)+', '+argName(o.B,M)+') = <b>'+fe(r.v)+'</b>'+(r.note?' <span class="hint">('+r.note+')</span>':'');
  if(o.t==='angle'){ const tr=Math.abs(Math.round(r.v)-r.v)>1e-6?trigNote(r.v):'';
    return (o.B?'Góc ('+argName(o.A,M)+', '+argName(o.B,M)+')':'Góc '+o.A.map(i=>M[i]?esc(M[i].name):'?').join(''))+' = <b>'+deg(r.v)+'</b>'+tr; }
  if(o.t==='vol') return '<i>V</i><sub>'+esc(M[o.A[0]].name)+'.'+o.A.slice(1).map(i=>esc(M[i].name)).join('')+'</sub> = <b>'+fe(r.v)+'</b> <span class="hint">(<i>S</i><sub>đáy</sub> = '+fe(r.S)+', <i>h</i> = '+fe(r.h)+')</span>';
  return '<i>S</i><sub>'+o.A.map(i=>esc(M[i].name)).join('')+'</sub> = <b>'+fe(r.v)+'</b>';
}

/* giao diện mới: 15_giao_dien_moi.js đặt chỗ tên điểm (labPlace3) và Khối tô bóng (shade3) */
let labPlace3=null, shade3=null;
/* ----- vẽ ----- */
function solidDraw(){
  const m=so.m; if(!m) return;
  const pts=solidPts(), M=pts.map, axes=$('#solidAxes').checked, showH=$('#solidHidden').checked, fill=$('#solidFill').checked, labels=$('#solidLabels').checked, grid=$('#solidGrid').checked, f1=v=>v.toFixed(1);
  let hiC=[1,1,1], loC=[0,0,0];
  pts.forEach(o=>{ for(let k=0;k<3;k++){ hiC[k]=Math.max(hiC[k],o.p[k]); loC[k]=Math.min(loC[k],o.p[k]); } });
  m.V.forEach(v=>{ for(let k=0;k<3;k++){ hiC[k]=Math.max(hiC[k],v[k]); loC[k]=Math.min(loC[k],v[k]); } });
  if(m.sphere) for(let k=0;k<3;k++){ hiC[k]=Math.max(hiC[k],m.sphere.c[k]+m.sphere.r); loC[k]=Math.min(loC[k],m.sphere.c[k]-m.sphere.r); }
  const hasBox=meshBox3(hiC,loC);
  const L=Math.max(3,Math.ceil(Math.max(hiC[0],hiC[1],hiC[2])+1)), LA=GDM?[0,1,2].map(k=>Math.max(3,Math.ceil(hiC[k]+0.5))):[L,L,L], ex=[0,1,2].map(k=>{ const e=[0,0,0]; e[k]=1; return e; });
  so.c=m.V.length?m.c:pts.length||hasBox?[0,1,2].map(k=>(hiC[k]+loC[k])/2):[L/4,L/4,L/4];
  let rad=1; pts.forEach(o=>{ rad=Math.max(rad,dist3(o.p,so.c)); }); m.V.forEach(v=>{ rad=Math.max(rad,dist3(v,so.c)); });
  if(m.sphere) rad=Math.max(rad,dist3(m.sphere.c,so.c)+m.sphere.r);
  so.uf.forEach(f=>{ if(f.type==='sph'){ const s=sphOf(f,M); if(s) rad=Math.max(rad,dist3(s.c,so.c)+s.r); } else { const e=extentExt3(f,M); if(e) rad=Math.max(rad,e); } });
  if(axes){ ex.forEach((e,k)=>{ rad=Math.max(rad,dist3(mul3(e,LA[k]+0.5),so.c),dist3(mul3(e,Math.floor(loC[k])),so.c)); }); rad=Math.max(rad,V3.len(so.c)); }
  /* cỡ hình: vừa khung với mọi góc xoay quanh trục đứng (chỉ phụ thuộc góc nghiêng) */
  if(!GDM){ so.k=190/rad*so.zoom; so.oy=225; } else { let RX=0.5, RU=0.3, RD=0.3; { const cp=Math.abs(Math.cos(so.pitch)), sp=Math.abs(Math.sin(so.pitch)), ex2=(p,r)=>{ const h=Math.hypot(p[0]-so.c[0],p[1]-so.c[1]); RX=Math.max(RX,h+(r||0)); const dz=(p[2]-so.c[2])*Math.cos(so.pitch); RU=Math.max(RU,dz+h*sp+(r||0)); RD=Math.max(RD,-dz+h*sp+(r||0)); };
    pts.forEach(o=>ex2(o.p)); m.V.forEach(v=>ex2(v)); if(m.sphere) ex2(m.sphere.c,m.sphere.r); if(axes) ex.forEach((e,k)=>ex2(mul3(e,LA[k]+0.4)));
    so.uf.forEach(f=>{ if(f.type==='SF3'&&!so.hide[f.id]){ const fn=sfFn3(f.e), L=Math.max(2.5,Math.min(8,rad*0.6)); /* cùng miền với lưới của mặt z = f(x, y); phần cao quá 1,5L không xét */ if(fn) for(let i=-4;i<=4;i++) for(let j=-4;j<=4;j++){ const x=L*i/4, y=L*j/4, z=fn(x,y); if(isFinite(z)) ex2([x,y,Math.max(-1.5*L,Math.min(1.5*L,z))]); } return; }
      const s=f.type==='sph'?sphOf(f,M):null, e=s?dist3(s.c,so.c)+s.r:extentExt3(f,M); if(e){ RX=Math.max(RX,e); RU=Math.max(RU,e); RD=Math.max(RD,e); } }); }
  const RY=(RU+RD)/2; so.k=Math.min(2.3*190/rad,Math.max(190/rad,Math.min(258/RX,190/RY)))*so.zoom; if(so.kz) so.k=so.kz; else so.oy=222+(RU-RD)/2*so.k/so.zoom*Math.min(1,so.zoom); /* đang kéo điểm: giữ nguyên tỉ lệ */ } so.rad=rad;
  const pr=p=>{ const r=rot(p); return [300+r[0]*so.k,so.oy-r[2]*so.k]; };
  const seg=(a,b,c,ex)=>'<line class="'+c+'" x1="'+f1(a[0])+'" y1="'+f1(a[1])+'" x2="'+f1(b[0])+'" y2="'+f1(b[1])+'"'+(ex||'')+'/>';
  const poly=(P,c,ex)=>'<polygon class="'+c+'" points="'+P.map(q=>f1(q[0])+','+f1(q[1])).join(' ')+'"'+(ex||'')+'/>';
  const MS3=meshList3(M,rad), MSL=Object.keys(MS3).map(k=>MS3[k]), zb=MSL.length?zbuf3(MSL):null, occ0=makeOcc(m), uo=userOcc3(M), occ=zb||uo?(p=>occ0(p)||(zb?zb(p):false)||(uo?uo(p):false)):occ0;
  const segO=(a,b,cls,oc)=>{ const A=pr(a), B=pr(b); return segParts(a,b,oc,Math.hypot(B[0]-A[0],B[1]-A[1])).map(s=>s.h&&!showH?'':seg(pr(s.a),pr(s.b),cls+(s.h?' h':''))).join(''); };
  const seg3=(a,b,cls)=>segO(a,b,cls,occ);
  /* phiên bản 118: khối tròn có sẵn (cầu, trụ, nón) coi như trong suốt với cạnh của hình chóp, lăng trụ tự dựng – hình nội tiếp giữ nét khuất
     của chính nó; đoạn, đường, đa giác nằm trong khối tròn vẫn nét đứt (seg3) */
  const occS=m.round?(zb||uo?(p=>(zb?zb(p):false)||(uo?uo(p):false)):(()=>false)):occ, seg3s=(a,b,cls)=>segO(a,b,cls,occS);
  const lineExt=(a,b)=>{ const u=V3.sub(b,a), w=V3.sub(a,so.c), A=V3.dot(u,u), Bq=2*V3.dot(u,w), R=rad*1.12, C=V3.dot(w,w)-R*R, D=Bq*Bq-4*A*C; if(A<1e-18) return [a,b]; if(D<=0) return [lerp3(a,b,-1),lerp3(a,b,2)]; const s=Math.sqrt(D); return [lerp3(a,b,(-Bq-s)/(2*A)),lerp3(a,b,(-Bq+s)/(2*A))]; };
  const hid=id=>!!so.hide[id];
  let h='', hits='', pk='';
  // lưới, trục
  if(grid){ const lo=Math.min(0,Math.floor(loC[0])), lo2=Math.min(0,Math.floor(loC[1])); for(let t=lo;t<=L;t++) h+=seg(pr([t,lo2,0]),pr([t,L,0]),'grd'); for(let t=lo2;t<=L;t++) h+=seg(pr([lo,t,0]),pr([L,t,0]),'grd'); }
  if(axes){
    const O=pr([0,0,0]), X0={pr:pr,cut:occ,f1:f1,showH:showH};
    ex.forEach((e,k)=>{
      const tip=pr(mul3(e,LA[k])), lo=Math.floor(loC[k]);
      if(!zb&&!uo){ if(GDM&&showH) h+=axPart3(X0,k,lo,LA[k],true);
      else { if(lo<0) h+=seg(pr(mul3(e,lo)),O,'axn');
      h+=seg(O,tip,'axl'); } }
      const dx=tip[0]-O[0], dy=tip[1]-O[1], d=Math.hypot(dx,dy);
      if(d>8){ const ux=dx/d, uy=dy/d; h+='<path class="axt" d="M'+f1(tip[0])+' '+f1(tip[1])+' L'+f1(tip[0]-ux*11-uy*4)+' '+f1(tip[1]-uy*11+ux*4)+' L'+f1(tip[0]-ux*11+uy*4)+' '+f1(tip[1]-uy*11-ux*4)+' Z"/>';
        h+='<text class="axx" x="'+f1(tip[0]+ux*14)+'" y="'+f1(tip[1]+uy*14+5)+'" text-anchor="middle">'+'xyz'[k]+'</text>'; }
      if(L<=16) for(let t=1;t<LA[k];t++){ const q=pr(mul3(e,t)); h+='<circle class="axt" cx="'+f1(q[0])+'" cy="'+f1(q[1])+'" r="1.8"/>'; }
    });
    if(!pts.some(o=>V3.len(o.p)<1e-9)) h+='<text class="axx" x="'+f1(O[0]-10)+'" y="'+f1(O[1]+16)+'" text-anchor="middle">O</text>';
  }
  const shade=!!shade3&&!so.noShade&&$('#solidShade')&&$('#solidShade').checked; if(shade) h+=shade3(m,M,pr,f1);
  // khối ban đầu
  const P={}; pts.forEach(o=>{ P[o.id]=pr(o.p); });
  const R=m.V.map(rot), VP=m.V.map(pr);
  const vis=m.F.map(f=>{ const nrm=V3.cross(V3.sub(R[f[1]],R[f[0]]),V3.sub(R[f[2]],R[f[0]])); return nrm[1]<-1e-9; });
  if(m.sphere){ const c=pr(m.sphere.c), r=m.sphere.r*so.k, eq=Array.from({length:73},(_,i)=>{ const t=2*PI_*i/72; return add3(m.sphere.c,[m.sphere.r*Math.cos(t),m.sphere.r*Math.sin(t),0]); }), cd=rot(m.sphere.c)[1];
    if(fill&&!shade) h+='<circle class="face" cx="'+f1(c[0])+'" cy="'+f1(c[1])+'" r="'+f1(r)+'"/>';
    for(let i=0;i<72;i++){ const front=rot(lerp3(eq[i],eq[i+1],.5))[1]<=cd; if(front||showH) h+=seg(pr(eq[i]),pr(eq[i+1]),front?'e':'eh'); }
    h+='<circle class="e" cx="'+f1(c[0])+'" cy="'+f1(c[1])+'" r="'+f1(r)+'" style="fill:none"/>'; }
  if(showH) m.E.forEach(e=>{ if(!e.smooth&&!e.f.some(i=>vis[i])) h+=seg(VP[e.a],VP[e.b],'eh'); });
  if(fill&&!shade&&m.F.length){ if(m.round){ const hull=hull2(VP); if(hull.length>2) h+=poly(hull,'face'); } else m.F.forEach((f,i)=>{ if(vis[i]) h+=poly(f.map(v=>VP[v]),'face'); }); }
  // F-D1: mặt được tô (mặt khuất nhạt hơn); khi dùng công cụ Tô mặt thì mặt nào cũng bấm được
  if(!m.round) m.F.forEach((f,i)=>{ const key='b:'+f.join(','), c=so.paint[key]; if(c!=null) h+=poly(f.map(v=>VP[v]),'paintf',' style="fill:'+PAINT3[c%PAINT3.length]+';fill-opacity:'+(vis[i]?0.35:0.18)+'"'); });
  const fHits=so.tool==='paint'&&!m.round?m.F.map((f,i)=>({i:i,f:f,v:vis[i]})).sort((a,b)=>a.v-b.v).map(o=>poly(o.f.map(v=>VP[v]),'fhit',' data-pf="b:'+o.f.join(',')+'"')).join(''):'';
  const eHits=(so.tool==='mid'||so.tool==='div')?m.E.filter(e=>!e.smooth&&m.names[e.a]&&m.names[e.b]).map(e=>seg(VP[e.a],VP[e.b],'ohit',' data-e="v'+e.a+',v'+e.b+'"')).join(''):'';
  // mặt vẽ thêm
  const X3={pr:pr,seg:seg,seg3:seg3,seg3s:seg3s,poly:poly,lineExt:lineExt,f1:f1,showH:showH,M:M,rad:rad,cut:occ,mesh:MS3,fill:fill};
  so.uf.forEach(f=>{ if(hid(f.id)) return; const xd=drawExt3(f,X3); if(xd){ h+=xd.h; hits+=xd.hits; if(so.pick===f.id) pk+=xd.pk; return; } const ok=f.ids.every(i=>M[i]); if(!ok) return; const ps=f.ids.map(i=>M[i].p);
    if(f.type==='plane'){ const q=planePatch(ps); if(q){ const Q=q.map(pr); h+=poly(Q,'uplane'); hits+=poly(Q,'fhit',' data-o="'+f.id+'"'); if(so.pick===f.id) pk+=poly(Q,'uplane pk'); } }
    else if(f.type==='sph'){ const s=sphOf(f,M); if(!s) return; const c=pr(s.c), r=s.r*so.k, cd=rot(s.c)[1], eq=Array.from({length:73},(_,i)=>{ const t=2*PI_*i/72; return add3(s.c,[s.r*Math.cos(t),s.r*Math.sin(t),0]); });
      h+='<circle class="ush" cx="'+f1(c[0])+'" cy="'+f1(c[1])+'" r="'+f1(r)+'"/>'; for(let i=0;i<72;i++){ const fr=rot(lerp3(eq[i],eq[i+1],.5))[1]<=cd; if(fr||showH) h+=seg(pr(eq[i]),pr(eq[i+1]),'ush2'+(fr?'':' h')); }
      hits+='<circle class="ohit" data-o="'+f.id+'" cx="'+f1(c[0])+'" cy="'+f1(c[1])+'" r="'+f1(r)+'"/>'; if(so.pick===f.id) pk+='<circle class="ush pk" cx="'+f1(c[0])+'" cy="'+f1(c[1])+'" r="'+f1(r)+'"/>'; }
    else if(f.type==='sec'){ const S=sectionOf(ps); if(!S) return; const Q=S.pts.map(pr); h+=poly(Q,'usec'); S.pts.forEach((p,i)=>{ h+=seg3(p,S.pts[(i+1)%S.pts.length],'usc'); }); hits+=poly(Q,'fhit',' data-o="'+f.id+'"'); if(so.pick===f.id) pk+=poly(Q,'usec pk'); }
    else if(f.type==='pyr'){ const base=ps.slice(1), Q=base.map(pr); h+=poly(Q,'uface'); base.forEach((p,i)=>{ h+=seg3s(p,base[(i+1)%base.length],'usf'); h+=seg3s(ps[0],p,'us'); }); hits+=poly(Q,'fhit',' data-o="'+f.id+'"'); base.forEach(p=>{ hits+=seg(pr(ps[0]),pr(p),'ohit',' data-o="'+f.id+'"'); }); if(so.pick===f.id){ pk+=poly(Q,'uface pk'); base.forEach(p=>{ pk+=seg(pr(ps[0]),pr(p),'us pk'); }); } }
    else { const Q=ps.map(pr); h+=poly(Q,'uface'); ps.forEach((p,i)=>{ h+=seg3(p,ps[(i+1)%ps.length],'usf'); }); hits+=poly(Q,'fhit',' data-o="'+f.id+'"'); if(so.pick===f.id) pk+=poly(Q,'uface pk'); }
  });
  if((zb||uo)&&axes) h+=axesOver3(X3,LA,loC);
  /* Q1 (phiên bản 118): cạnh thấy được của khối có sẵn bị khối tự dựng đứng trước che thì phần đó nét đứt; không có khối tự dựng thì vẽ như cũ */
  const eSeg=e=>uo?segParts(m.V[e.a],m.V[e.b],uo,Math.hypot(VP[e.b][0]-VP[e.a][0],VP[e.b][1]-VP[e.a][1])).map(s=>s.h&&!showH?'':seg(pr(s.a),pr(s.b),s.h?'eh':'e')).join(''):seg(VP[e.a],VP[e.b],'e');
  m.E.forEach(e=>{ if(e.smooth){ if(vis[e.f[0]]!==vis[e.f[1]]) h+=eSeg(e); } else if(e.f.some(i=>vis[i])) h+=eSeg(e); });
  // đoạn, đường thẳng vẽ thêm
  so.us.forEach(u=>{ if(hid(u.id)||!M[u.a]||!M[u.b]) return; const a=M[u.a].p, b=M[u.b].p;
    if(u.k==='line'){ const e2=lineExt(a,b); h+=seg3(e2[0],e2[1],'usl'); hits+=seg(pr(e2[0]),pr(e2[1]),'ohit',' data-o="'+u.id+'"'); if(so.pick===u.id) pk+=seg(pr(e2[0]),pr(e2[1]),'usl pk'); }
    else { h+=seg3(a,b,'us'); hits+=seg(P[u.a],P[u.b],'ohit',' data-o="'+u.id+'"'); if(so.pick===u.id) pk+=seg(P[u.a],P[u.b],'us pk'); } });
  // số đo đang chọn: vẽ đoạn vuông góc, đường kéo dài
  so.ms.forEach(o=>{ if(hid(o.id)||so.pick!==o.id) return; const r=measureOf(o,M); if(!r) return; (r.ext||[]).forEach(q=>{ const e2=lineExt(q[0],q[1]); h+=seg(pr(e2[0]),pr(e2[1]),'axn'); }); r.show.forEach(q=>{ h+=seg(pr(q[0]),pr(q[1]),'dl'); }); });
  if(so.sel.length>=2&&so.tool!=='sel'){ for(let i=0;i+1<so.sel.length;i++) if(P[so.sel[i]]&&P[so.sel[i+1]]) h+=seg(P[so.sel[i]],P[so.sel[i+1]],'dl'); }
  // F-D1: mặt, thiết diện tự dựng được tô
  so.uf.forEach(f=>{ const c=so.paint[f.id]; if(c==null||hid(f.id)) return; const Q=facePoly3(f,M); if(Q&&Q.length>2) h+=poly(Q.map(pr),'paintf',' style="fill:'+PAINT3[c%PAINT3.length]+';fill-opacity:.35"'); });
  h+=pk;
  const C2=pr(so.c), LP=labels&&labPlace3?labPlace3(h,pts.filter(o=>!hid(o.id)),P,C2):{};
  pts.forEach(o=>{ if(hid(o.id)) return;
    const p=P[o.id], dx=p[0]-C2[0], dy=p[1]-C2[1], d=Math.hypot(dx,dy), lp=LP[o.id], ox=lp?lp[0]:d>1?dx/d*17:12, oy=lp?lp[1]:d>1?dy/d*17:-12;
    h+='<circle class="v'+(o.user?' up':'')+(so.sel.indexOf(o.id)>=0||so.pick===o.id?' sel':'')+'" cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="4.5"/>';
    const fz=so.fsz[o.id]||so.lab||15; if(labels) h+='<text'+(o.user?' class="upt"':'')+' x="'+f1(p[0]+ox)+'" y="'+f1(p[1]+oy+fz/3)+'" text-anchor="middle"'+(fz!==15?' style="font-size:'+fz+'px"':'')+'>'+esc(o.name)+'</text>';
  });
  h+=fHits+hits+eHits;
  pts.forEach(o=>{ if(hid(o.id)) return; const p=P[o.id]; h+='<circle class="hit" data-i="'+o.id+'" cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="15"/>'; });
  if(!pts.length&&!m.V.length&&!so.uf.length) h+='<text x="300" y="420" text-anchor="middle" style="font-weight:400">Thêm điểm theo tọa độ hoặc gõ lệnh, ví dụ A = (1; 2; 3).</text>';
  $('#solidSvg').innerHTML=h;
}
/* ---- F-D1, F-D2, F-D3 ---- */
const PAINT3=['#F6C34A','#5DB7F0','#7ED08A','#F08C8C','#B79CF0','#F5A65B'];
function facePoly3(f,M){ const ok=(f.ids||[]).every(i=>M[i]); if(!ok) return null; const ps=f.ids.map(i=>M[i].p);
  if(f.type==='sec'){ const S=sectionOf(ps); return S?S.pts:null; } if(f.type==='plane'){ const q=planePatch(ps); return q||null; } if(f.type==='pyr') return ps.slice(1); if(f.type==='sph') return null; return ps; }
/** tên mặt kiểu SGK: đỉnh S (nếu có) hoặc chữ cái nhỏ nhất đứng đầu, đi theo chiều tới chữ cái nhỏ hơn: (SAB), (ABCD) */
function nameCyc3(ns){ const n=ns.length; if(n<3) return ns.join(''); let s0=ns.indexOf('S'); if(s0<0){ s0=0; ns.forEach((x,i)=>{ if(x<ns[s0]) s0=i; }); }
  const nx=ns[(s0+1)%n], pv=ns[(s0-1+n)%n], dir=nx<=pv?1:-1; let out=''; for(let k=0;k<n;k++) out+=ns[(s0+dir*k+n*n)%n]; return out; }
function faceName3(key,M){ if(key.indexOf('b:')===0) return '('+nameCyc3(key.slice(2).split(',').map(i=>so.m.names[+i]||'?'))+')'; const f=so.uf.find(x=>x.id===key); if(!f) return key; const nm=nameCyc3((f.ids||[]).map(i=>M[i]?M[i].name:'?')); return (f.type==='sec'?'Thiết diện ':'')+'('+nm+')'; }
function paintToggle3(key){ solidSnap(); if(so.paint[key]===so.pcol) delete so.paint[key]; else so.paint[key]=so.pcol; refresh3(); paintPanel3(); }
function divK3(){ const el=$('#solidK'); const v=el?String(el.value).trim().replace(/(\d),(\d)/g,'$1.$2'):'1/2'; if(!v) return null; try{ const k=/^-?\d+(\.\d+)?\s*\/\s*-?\d+(\.\d+)?$/.test(v)?v.split('/').reduce((a,b)=>+a/+b):+v; return isFinite(k)?k:null; }catch(e){ return null; } }
/** Bảng của công cụ Tô mặt và Điểm chia (hiện dưới các nút công cụ) */
function paintPanel3(){ let box=$('#solidPaint'); if(!box){ box=document.createElement('div'); box.id='solidPaint'; box.className='group'; const t=$('#solidTools'); t.parentNode.insertBefore(box,t.nextSibling); }
  if(!box.dataset.wired){ box.dataset.wired='1'; // khung có thể do bố cục gọn (14) tạo sẵn: luôn gắn trình nghe một lần
    box.addEventListener('click',e=>{ const c=e.target.closest('[data-pc]'), f=e.target.closest('[data-pfl]'); if(c){ so.pcol=+c.dataset.pc; paintPanel3(); } if(f) paintToggle3(f.dataset.pfl); }); }
  if(so.tool==='div'){ box.hidden=false; if(!$('#solidK')) box.innerHTML='<label class="lab" for="solidK">Tỉ số k = AM / AB</label><input id="solidK" type="text" class="num" value="1/3" style="width:90px">'; return; }
  if(so.tool!=='paint'){ box.hidden=true; box.innerHTML=''; return; } box.hidden=false; const M=solidPts().map, keys=(so.m&&!so.m.round?so.m.F.map(f=>'b:'+f.join(',')):[]).concat(so.uf.filter(f=>f.type!=='sph'&&f.type!=='plane'||f.type==='plane').map(f=>f.id));
  box.innerHTML='<div class="row" role="group" aria-label="Màu tô">'+PAINT3.map((c,i)=>'<button type="button" class="btn" data-pc="'+i+'" aria-pressed="'+(so.pcol===i)+'" title="Màu '+(i+1)+'" style="min-width:30px;background:'+c+';border-color:'+(so.pcol===i?'var(--ink)':c)+'">&nbsp;</button>').join('')+'</div>'+
    '<div class="fsec">Các mặt</div><div class="row" style="flex-wrap:wrap;gap:4px">'+keys.map(k=>'<button type="button" class="btn" data-pfl="'+esc(k)+'" aria-pressed="'+(so.paint[k]!=null)+'"'+(so.paint[k]!=null?' style="background:'+PAINT3[so.paint[k]%PAINT3.length]+'"':'')+'>'+esc(faceName3(k,M))+'</button>').join('')+'</div>'; }
function hull2(P){ const p=P.map(q=>q.slice()).sort((a,b)=>a[0]-b[0]||a[1]-b[1]); if(p.length<3) return p; const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]); const lo=[], up=[];
  p.forEach(q=>{ while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0) lo.pop(); lo.push(q); }); for(let i=p.length-1;i>=0;i--){ const q=p[i]; while(up.length>=2&&cr(up[up.length-2],up[up.length-1],q)<=0) up.pop(); up.push(q); }
  return lo.slice(0,-1).concat(up.slice(0,-1)); }

/* ----- mô tả đối tượng (danh sách, đối tượng đang chọn) ----- */
function eqStr(n,d){
  const nz=n.map(Math.abs).filter(v=>v>1e-9); if(!nz.length) return 'không xác định';
  const A=n.concat([d]), g=A.every(v=>Number.isInteger(v))?A.reduce((p,q)=>gcdI(p,q),0):0, m=g||Math.min.apply(null,nz); let c=n.map(v=>v/m).concat([d/m]); /* hệ số nguyên thì giữ nguyên tối giản */ if(c.find(v=>Math.abs(v)>1e-9)<0) c=c.map(v=>-v);
  let s=''; ['x','y','z',''].forEach((t,i)=>{ const v=+c[i].toFixed(3); if(!v) return; const a=Math.abs(v), body=(t&&a===1?'':fmt(a,3))+t; s+=s?(v<0?' − ':' + ')+body:(v<0?'−':'')+body; });
  return s.replace(/([xyz])/g,'<i>$1</i>')+' = 0';
}
const PTNOTE={mid:'trung điểm',cen:'trọng tâm',div:'điểm chia',int:'giao điểm',proj:'hình chiếu'};
function ptNote(u,M){ const ids=depsOf(u), nm=i=>M[i]?esc(M[i].name):'?', j=a=>a.map(nm).join('');
  if(u.t==='mid') return 'trung điểm '+j(ids);
  if(u.t==='cen') return 'trọng tâm '+(ids.length===3?'tam giác ':ids.length===4?'tứ diện ':'')+j(ids);
  if(u.t==='div') return 'trên '+j(ids)+', <i>k</i> = '+(exactForm(u.k)||fmt(u.k,3));
  if(u.t==='int') return 'giao của '+j(ids.slice(0,2))+' và '+(ids.length===5?'('+j(ids.slice(2))+')':j(ids.slice(2)));
  if(u.t==='proj') return 'hình chiếu của '+nm(ids[0])+' trên '+(ids.length===4?'('+j(ids.slice(1))+')':j(ids.slice(1)));
  return ''; }
function objDesc(id,M){ return noEq3(objDesc0(id,M)); }
function objDesc0(id,M){
  const o=M[id];
  if(o) return 'Điểm <b>'+esc(o.name)+'</b>'+c3(o.p)+(o.u&&o.u.t!=='xyz'?' <span class="hint">'+ptNote(o.u,M)+'</span>':'');
  const u=so.us.find(x=>x.id===id); if(u){ if(!M[u.a]||!M[u.b]) return null; const nm=esc(M[u.a].name)+esc(M[u.b].name); const d=V3.sub(M[u.b].p,M[u.a].p);
    return u.k==='line'?'Đường thẳng <b>'+nm+'</b> <span class="hint">vectơ chỉ phương '+c3(d)+'</span>':'Đoạn <b>'+nm+'</b> = '+fe(V3.len(d)); }
  const f=so.uf.find(x=>x.id===id); if(f){ if(EXT3[f.type]) return descExt3(f,M); if(!f.ids.every(i=>M[i])) return null; const ps=f.ids.map(i=>M[i].p), j=f.ids.map(i=>esc(M[i].name)).join('');
    if(f.type==='plane'){ const n=nrmOf(ps[0],ps[1],ps[2]); return 'Mặt phẳng <b>('+j+')</b>: '+planeEq3(n,ps[0]); }
    if(f.type==='pyr'){ const base=ps.slice(1), av=areaVec(base,base.map((_,i)=>i)), S=V3.len(av), hg=S?Math.abs(V3.dot(av,V3.sub(ps[0],base[0])))/S:0; return 'Hình chóp <b>'+esc(M[f.ids[0]].name)+'.'+f.ids.slice(1).map(i=>esc(M[i].name)).join('')+'</b>: <i>V</i> = '+fe(S*hg/3)+' ;  <i>S</i><sub>đáy</sub> = '+fe(S)+' ;  <i>h</i> = '+fe(hg); }
    if(f.type==='sph'){ const s=sphOf(f,M); if(!s) return null; const c=s.c, sg=v=>v<0?' + '+fmt(-v,2):' − '+fmt(v,2), t=(x,v)=>Math.abs(v)<1e-9?'<i>'+x+'</i>²':'(<i>'+x+'</i>'+sg(v)+')²';
      return 'Mặt cầu tâm <b>'+esc(M[f.ids[0]].name)+'</b>, <i>R</i> = '+fe(s.r)+': '+t('x',c[0])+' + '+t('y',c[1])+' + '+t('z',c[2])+' = '+fe(s.r*s.r); }
    if(f.type==='sec'){ const S=sectionOf(ps); if(!S) return 'Mặt phẳng <b>('+j+')</b> không cắt khối ban đầu'; if(S.circle) return 'Thiết diện với <b>('+j+')</b>: đường tròn bán kính '+fe(S.circle.r)+', diện tích '+fePi(PI_*S.circle.r*S.circle.r);
      const n=S.pts.length, kind=n===3?'tam giác':n===4?'tứ giác':n===5?'ngũ giác':n===6?'lục giác':'đa giác '+n+' cạnh'; return 'Thiết diện với <b>('+j+')</b>: '+kind+', diện tích '+fe(polyArea(S.pts)); }
    let per=0; ps.forEach((q,i)=>{ per+=dist3(q,ps[(i+1)%ps.length]); }); return (ps.length===3?'Tam giác':ps.length===4?'Tứ giác':'Đa giác')+' <b>'+j+'</b>: diện tích = '+fe(polyArea(ps))+' ;  chu vi = '+fe(per); }
  const ms=so.ms.find(x=>x.id===id); if(ms) return mText3(ms,M,measureOf(ms,M));
  return null;
}
const eyeSvg=on=>'<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z"/>'+(on?'<circle cx="10" cy="10" r="2.4"/>':'<path d="M4 16L16 4"/>')+'</svg>';
/* diện tích toàn phần hình nón: πrl + πr² = (r² + rl)π, viết gọn khi cùng mẫu: (25 + 5√89)π/4 */
function conStp3(r,l){ const a=exactForm(r*r), b=exactForm(r*l), v=PI_*r*(l+r); if(!a||!b||b.indexOf('√')<0) return fePi(v); const s=x=>x.split('/'), [p,q]=s(a), [u,w]=s(b); return (q===w?'('+p+' + '+u+')π'+(q?'/'+q:''):'('+a+' + '+b+')π')+' ≈ '+fmt(v,3); }
function solidRes(){ return noEq3(solidRes0()); }
function solidRes0(){
  const m=so.m, def=SOL[so.kind], d=so.d, ex=def.exact?def.exact(d):null;
  if(m.sphere) return '<span>Thể tích khối cầu <i>V</i> = <sup>4</sup>⁄<sub>3</sub>π<i>R</i>³ = <b>'+fePi(ex.V)+'</b></span><span>Diện tích mặt cầu <i>S</i> = 4π<i>R</i>² = <b>'+fePi(ex.S)+'</b></span>';
  if(so.kind==='cone') return '<span>Đường sinh <i>l</i> = '+fe(ex.l)+' ;  thể tích <i>V</i> = <sup>1</sup>⁄<sub>3</sub>π<i>r</i>²<i>h</i> = <b>'+fePi(ex.V)+'</b></span><span><i>S</i><sub>xq</sub> = π<i>rl</i> = '+fePi(ex.Sxq)+' ;  <i>S</i><sub>tp</sub> = '+conStp3(d.r,ex.l)+'</span>';
  if(so.kind==='cyl') return '<span>Thể tích <i>V</i> = π<i>r</i>²<i>h</i> = <b>'+fePi(ex.V)+'</b></span><span><i>S</i><sub>xq</sub> = 2π<i>rh</i> = '+fePi(ex.Sxq)+' ;  <i>S</i><sub>tp</sub> = '+fePi(ex.Stp)+'</span>';
  if(!m.V.length) return '<span class="hint">Chưa có khối nào. Thêm điểm theo tọa độ hoặc gõ lệnh, rồi dùng công cụ để nối đoạn, dựng mặt phẳng, hình chóp.</span>';
  return '<span>Thể tích <i>V</i> = <b>'+fe(ex?ex.V:m.vol)+'</b> ;  diện tích toàn phần <i>S</i><sub>tp</sub> = <b>'+fe(m.area)+'</b></span><span>Số đỉnh: '+m.V.length+' ;  số cạnh: '+m.E.length+' ;  số mặt: '+m.F.length+'</span>';
}
function solidInfo(){
  const pts=solidPts(), M=pts.map;
  $('#solidRes').innerHTML=solidRes();
  renderTools3();
  const T=ST[so.tool]; $('#solidHint').textContent=T.h;
  const s=so.sel.filter(i=>M[i]), d=$('#solidDist');
  if(so.tool!=='sel'&&s.length) d.innerHTML='<span>Đã chọn: <b>'+s.map(i=>esc(M[i].name)).join(', ')+'</b>. '+(T.k?'Còn '+(T.k-s.length)+' điểm nữa.':'Bấm tiếp các điểm khác, xong thì bấm Hoàn tất.')+'</span>';
  else d.innerHTML=noEq3(so.res||'');
  $('#solidDone').hidden=!(T.multi&&s.length>=T.multi);
  // danh sách
  const box=$('#solidList'); let h='', n=0;
  const row=(id,color,text,del)=>{ n++; return '<div class="gobj'+(so.pick===id?' on':'')+(so.hide[id]?' off':'')+'" data-o="'+id+'"><span class="dot" style="background:'+color+'"></span><span class="t">'+text+'</span><button class="eyeb" data-eye="'+id+'" aria-label="'+(so.hide[id]?'Hiện':'Ẩn')+'" title="'+(so.hide[id]?'Hiện':'Ẩn')+'">'+eyeSvg(!so.hide[id])+'</button>'+(del?'<button class="x" data-del="'+id+'" aria-label="Xóa" title="Xóa">×</button>':'')+'</div>'; };
  const sec=(t,rows)=>{ if(rows) h+='<div class="ttl">'+t+'</div>'+rows; };
  if(window.TPUI&&!window.TPUI.expand){ // bố cục gọn (14_bo_cuc.js): sổ dựng hình Giả thiết / Dựng thêm / Số đo
    const r=u=>{ const t=objDesc(u.id,M); return t?row(u.id,u.col,t,true):''; };
    sec('Giả thiết',pts.filter(o=>!o.user).map(o=>row(o.id,'var(--ink)',objDesc(o.id,M),false)).join(''));
    sec('Dựng thêm',pts.filter(o=>o.user).map(o=>row(o.id,COL[1],objDesc(o.id,M),true)).join('')+so.us.map(u=>r({id:u.id,col:COL[1]})).join('')+so.uf.map(f=>r({id:f.id,col:LINE3.has(f.type)?COL[1]:f.type==='plane'||f.type==='sph'?COL[3]:f.type==='sec'?'var(--warn)':COL[2]})).join(''));
  } else {
  sec('Điểm',pts.slice().map(o=>row(o.id,o.user?COL[1]:'var(--ink)',objDesc(o.id,M),o.user)).join(''));
  sec('Đoạn thẳng, đường thẳng, vectơ',so.us.map(u=>{ const t=objDesc(u.id,M); return t?row(u.id,COL[1],t,true):''; }).join('')+so.uf.filter(f=>LINE3.has(f.type)).map(f=>{ const t=objDesc(f.id,M); return t?row(f.id,COL[1],t,true):''; }).join(''));
  sec('Mặt, khối',so.uf.filter(f=>!LINE3.has(f.type)).map(f=>{ const t=objDesc(f.id,M); return t?row(f.id,f.type==='plane'||f.type==='sph'?COL[3]:f.type==='sec'?'var(--warn)':COL[2],t,true):''; }).join(''));
  }
  sec('Số đo',so.ms.map(o=>{ const t=objDesc(o.id,M); return t?row(o.id,'var(--accent)',t,true):''; }).join(''));
  box.innerHTML=h||'<span class="hint">Chưa có đối tượng nào.</span>';
  $('#solidCnt').textContent=n?'('+n+')':'';
  // đối tượng đang chọn
  const pb=$('#solidPropBox'), pp=$('#solidProps'), cur=so.pick, txt=cur?objDesc(cur,M):null;
  if(!txt){ so.pick=null; pb.hidden=true; }
  else { pb.hidden=false; const o=M[cur], u=o&&o.u; let x='<div class="res"><span>'+txt+'</span></div>';
    if(u&&u.t==='xyz') x+='<div class="prow"><span class="nm">Tên</span><input type="text" id="spN" class="num" value="'+esc(u.name)+'" aria-label="Tên điểm"></div><div class="prow"><span class="nm">x</span><input type="text" id="spX" class="num" value="'+u.p[0]+'" inputmode="decimal"><span class="nm">y</span><input type="text" id="spY" class="num" value="'+u.p[1]+'" inputmode="decimal"><span class="nm">z</span><input type="text" id="spZ" class="num" value="'+u.p[2]+'" inputmode="decimal"><button class="btn" id="spSet">Cập nhật</button></div>';
    if(o&&o.p&&!(u&&u.t==='xyz')&&o.user) x+='<div class="prow"><span class="nm">Tên</span><input type="text" id="spN2" class="num" value="'+esc(o.name)+'" aria-label="Tên điểm"></div>';
    if(o&&o.p) x+='<div class="prow"><span class="nm">Cỡ tên</span><input type="number" id="spFs" class="num" min="12" max="32" step="1" value="'+(so.fsz[cur]||so.lab||15)+'" aria-label="Cỡ tên của điểm này (px)"><span class="hint">px (12 – 32)</span></div>';
    const user=!o||o.user;
    x+='<div class="row"><button class="btn" data-eye="'+cur+'">'+(so.hide[cur]?'Hiện':'Ẩn')+'</button>'+(user?'<button class="btn" data-del="'+cur+'">Xóa</button>':'')+'</div>';
    pp.innerHTML=x; }
  $('#solidUndo').disabled=!so.undo.length; $('#solidRedo').disabled=!so.redo.length;
}
function solidDel(id){
  const flat=x=>Array.isArray(x)?x.reduce((r,y)=>r.concat(flat(y)),[]):x==null?[]:[x];
  const refs=o=>flat([o.ids||[],o.args||[],o.a!=null&&o.b!=null?[o.a,o.b]:[],o.A||[],o.B||[]]);
  const gone=new Set([id]); let ch=true;
  while(ch){ ch=false; [so.up,so.us,so.uf,so.ms].forEach(L=>L.forEach(o=>{ if(!gone.has(o.id)&&refs(o).some(i=>gone.has(i))){ gone.add(o.id); ch=true; } })); }
  so.up=so.up.filter(o=>!gone.has(o.id)); so.us=so.us.filter(o=>!gone.has(o.id)); so.uf=so.uf.filter(o=>!gone.has(o.id)); so.ms=so.ms.filter(o=>!gone.has(o.id));
  so.sel=so.sel.filter(i=>!gone.has(i)); if(gone.has(so.pick)) so.pick=null;
}

/* ----- công cụ (bấm điểm trên hình) ----- */
const ST={
  sel:{n:'Chọn',h:'Bấm một điểm, đoạn, mặt để chọn và xem số đo. Kéo trên hình để xoay.'},
  mid:{g:'pt',n:'Trung điểm',k:2,h:'Bấm một cạnh, hoặc bấm hai điểm, để dựng trung điểm.',ic:'l 4 18 20 6;p 4 18;p 20 6;P 12 12'},
  div:{g:'pt',n:'Điểm chia theo tỉ số',k:2,h:'Nhập tỉ số k ở ô bên dưới (ví dụ 2/3), rồi bấm hai điểm A, B (hoặc một cạnh): dựng điểm M với AM = k·AB.',ic:'l 4 18 20 6;p 4 18;p 20 6;P 14.7 9.9'},
  cen:{g:'pt',n:'Trọng tâm',multi:2,h:'Bấm các đỉnh (tam giác: 3 điểm, tứ diện: 4 điểm), rồi bấm Hoàn tất.',ic:'d M3 20h18L9 4z;P 10 14.7'},
  int:{g:'pt',n:'Giao của đường thẳng và mặt phẳng',k:5,h:'Bấm hai điểm của đường thẳng, rồi ba điểm của mặt phẳng.',ic:'F M2 16l6-5h14l-6 5z;l 12 3 12 21;P 12 13.5'},
  proj:{g:'pt',n:'Hình chiếu lên mặt phẳng',k:4,h:'Bấm điểm cần chiếu, rồi ba điểm của mặt phẳng.',ic:'F M2 18l6-5h14l-6 5z;L 12 4 12 15.5;p 12 4;P 12 15.5'},
  projl:{g:'pt',n:'Hình chiếu lên đường thẳng',k:3,h:'Bấm điểm cần chiếu, rồi hai điểm của đường thẳng.',ic:'l 3 18 21 18;L 12 5 12 18;p 12 5;P 12 18'},
  seg:{g:'ln',n:'Đoạn thẳng',k:2,h:'Bấm lần lượt hai điểm để nối. Gõ lệnh DoanThang(A, B, C) để nối thành đường gấp khúc.',ic:'l 5 18 19 6;p 5 18;p 19 6'},
  line:{g:'ln',n:'Đường thẳng',k:2,h:'Bấm hai điểm mà đường thẳng đi qua.',ic:'l 2 20 22 4;p 8 15.2;p 16 8.8'},
  poly:{g:'fc',n:'Đa giác',multi:3,h:'Bấm lần lượt các đỉnh theo thứ tự, rồi bấm Hoàn tất hoặc bấm lại đỉnh đầu tiên.',ic:'d M5 18L8 6l10 2 2 9z;p 5 18;p 8 6;p 18 8;p 20 17'},
  plane:{g:'fc',n:'Mặt phẳng',k:3,h:'Bấm ba điểm không thẳng hàng để dựng mặt phẳng đi qua chúng.',ic:'F M2 16l6-6h14l-6 6z;p 8 13;p 14 11;p 17 14'},
  pyr:{g:'fc',n:'Hình chóp',multi:4,h:'Bấm đỉnh chóp trước, sau đó bấm lần lượt các đỉnh đáy, rồi bấm Hoàn tất.',ic:'F M12 3L3 17l7 3 11-4z;d M12 3l-2 17M12 3l9 13'},
  sec:{g:'fc',n:'Thiết diện',k:3,h:'Bấm ba điểm xác định mặt phẳng cắt: trang vẽ thiết diện của khối ban đầu với mặt phẳng đó.',ic:'d M4 8h12v12H4z;d M4 8l4-4h12l-4 4M16 20l4-4V4;F M4 15l12-5 4-4-12 5z'},
  paint:{g:'fc',n:'Tô mặt',h:'Chọn màu, rồi bấm vào một mặt hoặc thiết diện để tô; bấm lại để bỏ tô. Mặt bị khuất chọn trong danh sách bên dưới.',ic:'F M4 18l4-12h12l-4 12z;d M4 18l4-12h12l-4 12z'},
  sph:{g:'fc',n:'Mặt cầu',k:2,h:'Bấm tâm, rồi một điểm nằm trên mặt cầu.',ic:'c 12 12 8;D M4 12a8 3 0 0 0 16 0;p 12 12'},
  measure:{g:'ms',n:'Khoảng cách hai điểm',k:2,h:'Bấm hai điểm để đo khoảng cách giữa chúng.',ic:'l 4 10 20 10;p 4 10;p 20 10;d M4 15v5M20 15v5M4 17.5h16'},
  dpl:{g:'ms',n:'Từ điểm đến mặt phẳng',k:4,h:'Bấm điểm, rồi ba điểm của mặt phẳng.',ic:'F M2 18l6-5h14l-6 5z;L 12 4 12 15.5;p 12 4'},
  dll:{g:'ms',n:'Giữa hai đường thẳng',k:4,h:'Bấm hai điểm của đường thẳng thứ nhất, rồi hai điểm của đường thẳng thứ hai.',ic:'l 3 6 21 6;l 3 18 21 13;L 12 6 12 15.5'},
  ang:{g:'ms',n:'Góc ABC',k:3,h:'Bấm ba điểm A, B, C để đo góc ABC (đỉnh là điểm thứ hai).',ic:'l 4 19 21 19;l 4 19 16 4;d M12 19a8 8 0 0 0-3.1-6.3'},
  alp:{g:'ms',n:'Góc đường thẳng, mặt phẳng',k:5,h:'Bấm hai điểm của đường thẳng, rồi ba điểm của mặt phẳng.',ic:'F M2 18l6-5h14l-6 5z;l 5 16 18 4;d M12 16.3a5 5 0 0 0-1.6-3.6'},
  app:{g:'ms',n:'Góc giữa hai mặt phẳng',k:6,h:'Bấm ba điểm của mặt phẳng thứ nhất, rồi ba điểm của mặt phẳng thứ hai.',ic:'F M2 19l6-5h14l-6 5z;F M8 14L10 3h12l-2 11z'},
  vol:{g:'ms',n:'Thể tích khối chóp',multi:4,h:'Bấm đỉnh chóp, rồi các đỉnh đáy, rồi bấm Hoàn tất.',ic:'F M12 3L3 17l7 3 11-4z;d M12 3l-2 17M12 3l9 13'}
};
const GROUPS3=[['pt','Điểm'],['ln','Đường'],['fc','Mặt, khối'],['ms','Đo đạc']];
function renderTools3(){
  $('#solidGroups').innerHTML=GROUPS3.map(g=>'<button type="button" role="tab" data-sg="'+g[0]+'" aria-selected="'+(so.grp===g[0])+'">'+g[1]+'</button>').join('');
  $('#solidTools').innerHTML=Object.keys(ST).filter(k=>ST[k].g===so.grp).map(k=>'<button type="button" class="btn gtl" data-st="'+k+'" aria-pressed="'+(so.tool===k)+'">'+icon3(ST[k].ic)+'<span>'+ST[k].n+'</span></button>').join('');
  $$('#solidBar [data-st]').forEach(b=>b.setAttribute('aria-pressed',String(so.tool===b.dataset.st)));
}
function addMeasure(t,A,B){ const o={id:nid('m'),t:t,A:A}; if(B) o.B=B; const M=solidPts().map, r=measureOf(o,M); if(!r) return 'Không đo được với các điểm đã chọn.'; so.ms.push(o); so.pick=o.id; so.res='<span>'+mText3(o,M,r)+'</span>'; return ''; }
function addPoint(t,ids,extra,name){ const u=Object.assign({id:nid('u'),name:name||solidName(),t:t,ids:ids},extra||{}); const M=solidPts().map; if(!ptOf(u,M)){ return t==='int'?'Không có giao điểm (song song hoặc không cắt nhau).':'Không dựng được điểm với các điểm đã chọn.'; } so.up.push(u); so.pick=u.id; so.res='<span>Đã dựng điểm <b>'+esc(u.name)+'</b>'+c3(ptOf(u,M))+'.</span>'; return ''; }
const noCol=ps=>V3.len(nrmOf(ps[0],ps[1],ps[2]))>1e-9;
function solidApply(tool,ids,name){
  const xa=applyExt3(tool,ids,name); if(xa!==undefined) return xa;
  const u=ids.filter((x,i)=>ids.indexOf(x)===i), M=solidPts().map, P_=a=>a.map(i=>M[i].p);
  if(u.some(i=>!M[i])) return 'Có điểm chưa xác định.';
  so.res='';
  if(tool==='measure'){ if(u.length!==2) return 'Cần đúng hai điểm khác nhau.'; return addMeasure('dist',[u[0]],[u[1]]); }
  if(tool==='seg'){ if(u.length<2) return 'Cần ít nhất hai điểm khác nhau.'; for(let i=0;i+1<ids.length;i++){ const a=ids[i],b=ids[i+1]; if(a!==b&&!so.us.some(x=>x.k!=='line'&&((x.a===a&&x.b===b)||(x.a===b&&x.b===a)))){ const s={id:nid('g'),a:a,b:b}; so.us.push(s); so.pick=s.id; } } return ''; }
  if(tool==='line'){ if(u.length!==2) return 'Cần đúng hai điểm khác nhau.'; const s={id:nid('g'),a:u[0],b:u[1],k:'line'}; so.us.push(s); so.pick=s.id; return ''; }
  if(tool==='mid'){ if(u.length!==2) return 'Cần đúng hai điểm khác nhau.'; return addPoint('mid',u,null,name); }
  if(tool==='div'){ if(u.length!==2) return 'Cần đúng hai điểm khác nhau.'; const k=divK3(); if(k===null) return 'Tỉ số k chưa hợp lệ: nhập một số hoặc phân số, ví dụ 2/3.'; return addPoint('div',u,{k:k},name); }
  if(tool==='cen'){ if(u.length<2) return 'Cần ít nhất hai điểm.'; return addPoint('cen',u,null,name); }
  if(tool==='int'){ if(u.length!==5&&u.length!==4) return 'Cần hai điểm của đường thẳng và ba điểm của mặt phẳng (hoặc hai điểm của đường thẳng thứ hai).'; if(u.length===5&&!noCol(P_(u.slice(2)))) return 'Ba điểm của mặt phẳng thẳng hàng.'; return addPoint('int',u,null,name); }
  if(tool==='proj'||tool==='projl'){ if(u.length!==4&&u.length!==3) return 'Cần một điểm và ba điểm của mặt phẳng (hoặc hai điểm của đường thẳng).'; if(u.length===4&&!noCol(P_(u.slice(1)))) return 'Ba điểm của mặt phẳng thẳng hàng.'; return addPoint('proj',u,null,name); }
  if(tool==='poly'){ if(u.length<3) return 'Cần ít nhất ba điểm khác nhau.'; const f={id:nid('f'),type:'poly',ids:u}; so.uf.push(f); so.pick=f.id; return ''; }
  if(tool==='plane'||tool==='sec'){ if(u.length<3) return 'Mặt phẳng cần ba điểm.'; const q=u.slice(0,3); if(u.length>3&&noCol(P_(q))){ const n=nrmOf(...P_(q)); if(u.slice(3).some(i=>Math.abs(V3.dot(n,V3.sub(M[i].p,M[q[0]].p)))>1e-6*V3.len(n))) return 'Mặt phẳng chỉ cần ba điểm; các điểm đã nhập không cùng nằm trên một mặt phẳng.'; } if(!noCol(P_(q))) return 'Ba điểm thẳng hàng nên không xác định được mặt phẳng.'; if(tool==='sec'&&!sectionOf(P_(q))) return so.m.V.length?'Mặt phẳng này không cắt khối ban đầu.':'Cần có khối ban đầu để lấy thiết diện.'; const f={id:nid('f'),type:tool,ids:q}; so.uf.push(f); so.pick=f.id; return ''; }
  if(tool==='pyr'){ if(u.length<4) return 'Hình chóp cần một đỉnh và ít nhất ba điểm đáy.'; const f={id:nid('f'),type:'pyr',ids:u}; so.uf.push(f); so.pick=f.id; return ''; }
  if(tool==='sph'){ if(u.length!==2) return 'Cần tâm và một điểm trên mặt cầu.'; const f={id:nid('f'),type:'sph',ids:u}; so.uf.push(f); so.pick=f.id; return ''; }
  if(tool==='dpl'){ if(u.length!==4) return 'Cần một điểm và ba điểm của mặt phẳng.'; if(!noCol(P_(u.slice(1)))) return 'Ba điểm của mặt phẳng thẳng hàng.'; return addMeasure('dist',[u[0]],u.slice(1)); }
  if(tool==='dll'){ if(u.length!==4) return 'Cần hai điểm cho mỗi đường thẳng.'; return addMeasure('dist',u.slice(0,2),u.slice(2)); }
  if(tool==='ang'){ if(u.length!==3) return 'Cần ba điểm khác nhau.'; return addMeasure('angle',u); }
  if(tool==='alp'){ if(u.length!==5) return 'Cần hai điểm của đường thẳng và ba điểm của mặt phẳng.'; if(!noCol(P_(u.slice(2)))) return 'Ba điểm của mặt phẳng thẳng hàng.'; return addMeasure('angle',u.slice(0,2),u.slice(2)); }
  if(tool==='app'){ if(ids.length!==6) return 'Cần ba điểm cho mỗi mặt phẳng.'; if(!noCol(P_(ids.slice(0,3)))||!noCol(P_(ids.slice(3)))) return 'Ba điểm của một mặt phẳng thẳng hàng.'; return addMeasure('angle',ids.slice(0,3),ids.slice(3)); }
  if(tool==='vol'){ if(u.length<4) return 'Cần đỉnh chóp và ít nhất ba đỉnh đáy.'; return addMeasure('vol',u); }
  return '';
}
function solidMsg(e){ const el=$('#solidErr'); el.textContent=e||''; el.hidden=!e; }
function solidFinish(){ const n=so.undo.length; solidSnap(); const e=solidApply(so.tool,so.sel.slice()); if(e) so.undo.length=n; so.sel=[]; solidMsg(e); }
function solidPick(id){
  const t=so.tool, s=so.sel, T=ST[t]; solidMsg('');
  if(t==='sel'){ so.pick=so.pick===id?null:id; return; }
  if(t==='poly'&&s.length>=3&&id===s[0]){ solidFinish(); return; }
  if(t==='pyr'&&s.length>=4&&id===s[1]){ solidFinish(); return; }
  const k=s.indexOf(id); if(k>=0&&t!=='app'){ s.splice(k,1); return; }
  so.sel.push(id);
  if(T.k&&so.sel.length===T.k) solidFinish();
}
function solidParse(txt){
  const list=solidPts().slice(); list.sort((a,b)=>b.name.length-a.name.length);
  const t=txt.toUpperCase().replace(/['’`]/g,'′').replace(/[\s,;.\-()]/g,''), ids=[]; let pos=0;
  if(!t) return {err:'Hãy gõ tên các điểm, ví dụ ABC.'};
  while(pos<t.length){ const o=list.find(x=>t.startsWith(x.name.toUpperCase(),pos)); if(!o) return {err:'Không có điểm nào tên "'+t[pos]+'". Hãy thêm điểm đó trước.'}; ids.push(o.id); pos+=o.name.length; }
  return {ids:ids};
}

/* ----- lệnh kiểu GeoGebra (tên tiếng Việt không dấu hoặc tiếng Anh) ----- */
const unacc=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D');
function argOf3(s){ const raw=s.trim(), inner=raw.replace(/^\((.*)\)$/,'$1'); const ob=objByName3(raw,inner); if(ob) return {ids:[ob],o:ob,raw:raw}; const r=solidParse(inner); if(!r.err) return {ids:r.ids,raw:raw}; const v=val(inner.replace(/(\d),(\d)/g,'$1.$2')); if(isFinite(v)) return {num:v,raw:raw}; throw new Error(r.err); }
const flat3=a=>a.reduce((s,x)=>x.ids?s.concat(x.ids):s,[]);
const kOf=x=>x.o?objKind3(x.o):x.ids?(x.ids.length===1?0:x.ids.length===2?1:2):-1;
const SC=[
  [['TrungDiem','Midpoint'],'TrungDiem(A, B)','Trung điểm của đoạn AB.',(a,n)=>solidApply('mid',flat3(a),n)],
  [['TrongTam','Centroid'],'TrongTam(A, B, C)','Trọng tâm tam giác (3 điểm) hoặc tứ diện (4 điểm).',(a,n)=>solidApply('cen',flat3(a),n)],
  [['DiemChia','Divide'],'DiemChia(A, B, k)','Điểm M trên đường thẳng AB với AM = k·AB (vectơ), ví dụ k = 1/3.',(a,n)=>{ const k=a.find(x=>x.num!=null), p=flat3(a); if(!k||p.length!==2) throw new Error('Cú pháp: DiemChia(A, B, k).'); return addPoint('div',p,{k:k.num},n); }],
  [['GiaoDiem','Intersect'],'GiaoDiem(AB, (MNP))','Giao điểm của đường thẳng AB với mặt phẳng (MNP), hoặc của hai đường thẳng AB, CD.',(a,n)=>{ if(a.length!==2) throw new Error('Cú pháp: GiaoDiem(AB, (MNP)) hoặc GiaoDiem(AB, CD).'); let [x,y]=a; if(kOf(x)===2&&kOf(y)===1){ const t=x; x=y; y=t; } if(kOf(x)!==1||kOf(y)<1) throw new Error('Đối số thứ nhất là đường thẳng (hai điểm), thứ hai là mặt phẳng (ba điểm) hoặc đường thẳng.'); return solidApply('int',x.ids.concat(y.ids.slice(0,3)),n); }],
  [['HinhChieu','Projection','Foot'],'HinhChieu(S, (ABC))','Hình chiếu vuông góc của điểm lên mặt phẳng (hoặc lên đường thẳng AB).',(a,n)=>{ if(a.length!==2||kOf(a[0])!==0||kOf(a[1])<1) throw new Error('Cú pháp: HinhChieu(S, (ABC)) hoặc HinhChieu(S, AB).'); return solidApply('proj',a[0].ids.concat(a[1].ids.slice(0,3)),n); }],
  [['Diem','Point'],'Diem(x, y, z)','Điểm theo tọa độ; viết gọn A = (1; 2; 3).',null],
  [['DoanThang','Segment'],'DoanThang(A, B)','Đoạn thẳng; nhiều điểm thì nối thành đường gấp khúc.',a=>solidApply('seg',flat3(a))],
  [['DuongThang','Line'],'DuongThang(A, B)','Đường thẳng qua hai điểm.',a=>solidApply('line',flat3(a))],
  [['MatPhang','Plane'],'MatPhang(A, B, C)','Mặt phẳng qua ba điểm, kèm phương trình.',a=>solidApply('plane',flat3(a))],
  [['DaGiac','Polygon'],'DaGiac(A, B, C, D)','Tam giác, tứ giác, đa giác: diện tích, chu vi.',a=>solidApply('poly',flat3(a))],
  [['HinhChop','Pyramid'],'HinhChop(S, ABCD)','Hình chóp: thể tích, diện tích đáy, chiều cao.',a=>solidApply('pyr',flat3(a))],
  [['MatCau','Sphere'],'MatCau(I, R)','Mặt cầu tâm I, bán kính R (số) hoặc đi qua điểm A: MatCau(I, A).',a=>{ const c=a[0]; if(!c||kOf(c)!==0||!a[1]) throw new Error('Cú pháp: MatCau(I, 3) hoặc MatCau(I, A).'); if(a[1].num!=null){ if(!(a[1].num>0)) throw new Error('Bán kính phải dương.'); const f={id:nid('f'),type:'sph',ids:c.ids,r:a[1].num}; so.uf.push(f); so.pick=f.id; return ''; } return solidApply('sph',c.ids.concat(a[1].ids)); }],
  [['ThietDien','Section'],'ThietDien(M, N, P)','Thiết diện của khối ban đầu với mặt phẳng (MNP).',a=>solidApply('sec',flat3(a))],
  [['KhoangCach','Distance'],'KhoangCach(S, (ABC))','Khoảng cách giữa điểm, đường thẳng (AB), mặt phẳng ((ABC)): mọi cặp.',a=>{ if(a.length!==2||kOf(a[0])<0||kOf(a[1])<0) throw new Error('Cú pháp: KhoangCach(X, Y), X, Y là điểm, đường thẳng AB hoặc mặt phẳng (ABC).'); return addMeasure('dist',a[0].ids,a[1].ids); }],
  [['Goc','Angle'],'Goc(SC, (ABCD))','Góc giữa hai đường thẳng, đường thẳng và mặt phẳng, hai mặt phẳng; Goc(A, B, C) là góc ABC.',a=>{ if(a.length===3&&a.every(x=>kOf(x)===0)) return solidApply('ang',flat3(a)); if(a.length===1&&kOf(a[0])===2&&a[0].ids.length===3) return solidApply('ang',a[0].ids); if(a.length!==2||kOf(a[0])<1||kOf(a[1])<1) throw new Error('Cú pháp: Goc(AB, CD), Goc(SC, (ABCD)), Goc((SBC), (ABC)) hoặc Goc(A, B, C).'); return addMeasure('angle',a[0].ids,a[1].ids); }],
  [['TheTich','Volume'],'TheTich(S, ABCD)','Thể tích khối chóp (đỉnh, các đỉnh đáy); tứ diện: TheTich(A, B, C, D).',a=>solidApply('vol',flat3(a))],
  [['DienTich','Area'],'DienTich(A, B, C)','Diện tích tam giác, đa giác.',a=>{ const p=flat3(a); if(p.length<3) throw new Error('Cần ít nhất ba điểm.'); return addMeasure('area',p); }]
];
/* lệnh nhận một số và số đối số nhiều nhất của lệnh đó */
const NUMCMD3={MatCau:4,DiemChia:3,HinhTru:3,HinhNon:3,Quay:3,LangTru:2};
const findCmd=w=>{ const k=unacc(w).toLowerCase(); return SC.find(c=>c[0].some(x=>x.toLowerCase()===k)); };
function coordsOf(body){ const parts=body.indexOf(';')>=0?body.split(';'):splitArgs3(body); if(parts.length!==3) return null; const v=parts.map(t=>val(String(t).trim().replace(/(\d),(\d)/g,'$1.$2'))); return v.every(isFinite)&&v.every(x=>Math.abs(x)<=1000)?v:null; }
function cleanName(n){ if(!n) return ''; n=n.trim().replace(/['’`]/g,PRIME); if(!/^[A-Za-z][0-9₀-₉′]*$/.test(n)) throw new Error('Tên điểm là một chữ cái, có thể kèm số hoặc dấu phẩy trên, ví dụ M, A1, A′.'); n=n[0].toUpperCase()+n.slice(1); if(usedNames().has(n.toUpperCase())) throw new Error('Tên “'+n+'” đã được dùng.'); return n; }
function runSolid(s){
  s=s.trim(); so.msg=''; let name='', m;
  if(tryEq3(s)) return;
  if((m=s.match(/^\(?([A-Za-zα-ωΔ][A-Za-z0-9₀-₉'′’]{0,3})\)?\s*=\s*(.+)$/))&&/^[A-Za-zÀ-ỹ]+\s*\(/.test(m[2].trim())&&findCmd(m[2].trim().match(/^[A-Za-zÀ-ỹ]+/)[0])){ name=m[1]; s=m[2].trim(); }
  else if((m=s.match(/^([A-Za-z][0-9₀-₉'′’]*)\s*=\s*(.+)$/))){ name=m[1]; s=m[2].trim(); }
  if((m=s.match(/^([A-Za-z][0-9₀-₉'′’]*)?\s*\(([^()]*)\)$/))&&(!m[1]||!findCmd(m[1]))){ const p=coordsOf(m[2]); if(!p) throw new Error('Điểm cần ba tọa độ, ví dụ A = (1; 2; 3).'); const n=cleanName(name||m[1])||solidName(); so.up.push({id:nid('u'),name:n,t:'xyz',p:p}); so.pick='u'+so.uid; so.res='<span>Đã thêm điểm <b>'+esc(n)+'</b>'+c3(p)+'.</span>'; return; }
  if(!(m=s.match(/^([A-Za-zÀ-ỹ]+)\s*\((.*)\)$/))) throw new Error('Không hiểu lệnh. Ví dụ: A = (1; 2; 3), TrungDiem(A, B), KhoangCach(S, (ABC)).');
  const C=findCmd(m[1]); if(!C) throw new Error('Không có lệnh “'+m[1]+'”. Gõ vài chữ cái đầu để xem gợi ý.');
  if(!C[3]){ const p=coordsOf(m[2]); if(!p) throw new Error('Cú pháp: Diem(x, y, z).'); const n=cleanName(name)||solidName(); so.up.push({id:nid('u'),name:n,t:'xyz',p:p}); so.pick='u'+so.uid; so.res='<span>Đã thêm điểm <b>'+esc(n)+'</b>'+c3(p)+'.</span>'; return; }
  if(C.raw){ const e=C[3](m[2],name); if(e) throw new Error(e); return; }
  const args=splitArgs3(m[2]).map(argOf3), key=C[0][0];
  /* số đứng trong danh sách điểm, hoặc thừa đối số, là lỗi: báo cú pháp chứ không bỏ qua */
  if(!NUMCMD3[key]&&args.some(x=>x.num!=null)||NUMCMD3[key]&&(args.length>NUMCMD3[key]||args.filter(x=>x.num!=null).length>1)) throw new Error('Cú pháp: '+C[1]+'. Viết số thập phân thì ngăn các đối số bằng dấu chấm phẩy, ví dụ MatCau(A; 2,5).');
  const e=C[3](args,OBJCMD3.indexOf(C[0][0])>=0?objNameOk3(name):cleanName(name)); if(e) throw new Error(e);
}
function solidSuggest(){ const inp=$('#solidCmd'), s=inp.value, box=$('#solidSug'), full=s.match(/(?:^|=\s*)([A-Za-z]+)\s*\(/), mm=s.match(/(?:^|=\s*)([A-Za-z]+)$/);
  if(full){ const C=findCmd(full[1]); box.innerHTML=''; if(C) smsg(C[1]+' — '+C[2]); return; }
  if(!mm){ box.innerHTML=''; return; } const q=mm[1].toLowerCase(), L=SC.filter(c=>c[0].some(x=>x.toLowerCase().indexOf(q)===0)).slice(0,8);
  box.innerHTML=L.map(c=>{ const k=c[0].find(x=>x.toLowerCase().indexOf(q)===0); return '<button type="button" data-sc="'+k+'" title="'+esc(c[2])+'">'+esc(c[1].replace(/^[A-Za-z]+/,k))+'</button>'; }).join(''); }
function smsg(s,bad){ const el=$('#solidMsg'); el.textContent=s||''; el.style.color=bad?'var(--bad,#c0392b)':''; }
function solidRun(){ const inp=$('#solidCmd'), s=inp.value.trim(); if(!s) return; const n0=so.undo.length; solidSnap(); try{ runSolid(s); inp.value=''; $('#solidSug').innerHTML=''; const M=solidPts().map, t=so.pick?objDesc(so.pick,M):''; smsg(so.msg?so.msg:t?'Đã dựng: '+t.replace(/<[^>]+>/g,''):'Đã thực hiện.'); refresh3(); }catch(e){ so.undo.length=n0; smsg(e.message,true); } }

/* ----- trạng thái: hoàn tác, lưu ----- */
const SKEY='toanpad.solid';
const ser3=()=>JSON.stringify({kind:so.kind,d:so.d,up:so.up,us:so.us,uf:so.uf,ms:so.ms,uid:so.uid,hide:so.hide,paint:so.paint,lab:so.lab,fsz:so.fsz,num:so.num||[]});
function solidSnap(){ const j=ser3(); if(so.undo[so.undo.length-1]!==j){ so.undo.push(j); if(so.undo.length>100) so.undo.shift(); so.redo=[]; } }
function solidLoad(j){ const d=JSON.parse(j); if(!d||!SOL[d.kind]) return false; so.kind=d.kind; so.d=d.d||{}; so.up=d.up||[]; so.us=d.us||[]; so.uf=d.uf||[]; so.ms=d.ms||[]; so.uid=d.uid||0; so.hide=d.hide||{}; so.paint=d.paint||{}; so.lab=d.lab>=12&&d.lab<=32?d.lab:15; so.fsz=d.fsz||{}; so.num=Array.isArray(d.num)?d.num:[]; so.sel=[]; if(so.pick&&!JSON.stringify(d).includes('"'+so.pick+'"')) so.pick=null;
  so.us.forEach(u=>{ if(!u.id) u.id=nid('g'); }); so.uf.forEach(f=>{ if(!f.id) f.id=nid('f'); }); renderDims(); solidModel(); return true; }
const save3=()=>{ clearTimeout(refresh3.t); refresh3.t=0; try{ localStorage.setItem(SKEY,ser3()); }catch(e){} };
function refresh3(){ solidInfo(); solidDraw(); netDraw3(); if(window.TPDE) TPDE.changed('solid'); if(typeof solidLab3==='function') solidLab3(); clearTimeout(refresh3.t); refresh3.t=setTimeout(save3,400); }
window.addEventListener('pagehide',()=>{ if(refresh3.t) save3(); });
const dimVal3=s=>{ const t=String(s).trim().replace(',','.'); return t?(/^[+-]?[\d.]+$/.test(t)?+t:val(t)):NaN; };
function dimErr3(){ const bad=$$('#solidDims [aria-invalid="true"]'); let p=$('#solidDimErr'); if(!p){ p=document.createElement('p'); p.id='solidDimErr'; p.className='hint'; p.setAttribute('role','alert'); p.style.color='var(--bad,#c0392b)'; p.style.gridColumn='1 / -1'; } $('#solidDims').appendChild(p); p.hidden=!bad.length; p.textContent=bad.length?'Kích thước phải là số dương (không quá 1 000 000). Hình đang giữ kích thước hợp lệ gần nhất.':''; }
function renderDims(){
  const sel=$('#solidKind'); if(!sel.options.length) sel.innerHTML=Object.keys(SOL).map(k=>'<option value="'+k+'">'+esc(SOL[k].t)+'</option>').join(''); sel.value=so.kind;
  const box=$('#solidDims'); box.innerHTML='';
  SOL[so.kind].dims.forEach(dm=>{
    if(!(so.d[dm[0]]>0)) so.d[dm[0]]=dm[2];
    const l=document.createElement('label'); l.className='lab'; l.htmlFor='sd_'+dm[0]; l.textContent=dm[1]+' =';
    const i=document.createElement('input'); i.type=GDM?'text':'number'; if(GDM) i.inputMode='decimal'; i.className='num'; i.id='sd_'+dm[0]; i.value=GDM?String(so.d[dm[0]]).replace('.',','):so.d[dm[0]]; i.min='0.1'; i.step='0.5';
    i.addEventListener('focus',solidSnap);
    i.addEventListener('input',()=>{ const v=dimVal3(i.value), ok=v>0&&v<=1e6; i.setAttribute('aria-invalid',String(!ok)); dimErr3(); if(ok){ so.d[dm[0]]=v; solidModel(); refresh3(); } });
    box.appendChild(l); box.appendChild(i);
  });
}
function solidSet(kind){
  so.kind=kind; so.sel=[]; so.d={}; so.up=[]; so.us=[]; so.uf=[]; so.ms=[]; so.hide={}; so.paint={}; so.fsz={}; so.pick=null; so.res='';
  renderDims(); solidModel(); refresh3();
}

/* ----- sự kiện ----- */
(function(){
  const svg=$('#solidSvg'); let drag=null;
  svg.addEventListener('pointerdown',e=>{ const t=e.target&&e.target.dataset?e.target.dataset:{}; drag={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,hit:t.i,obj:t.o,pf:t.pf,ed:t.e};
    const u=t.i&&so.tool==='sel'?so.up.find(q=>q.id===t.i&&q.t==='xyz'):null; if(u){ drag.mv=u; drag.p0=u.p.slice(); drag.snap=ser3(); }
    try{ svg.setPointerCapture(e.pointerId); }catch(_){} });
  svg.addEventListener('pointermove',e=>{ if(!drag) return; so.kz=GDM&&drag.moving?so.k:0;
    if(drag.mv){ if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<=4&&!drag.moving) return; drag.moving=true; draft3(); const r=svg.getBoundingClientRect(), sc=GDM?Math.max(600/r.width,450/r.height):600/r.width; drag.mv.p=dragPoint3(drag.p0,(e.clientX-drag.x0)*sc,(e.clientY-drag.y0)*sc,e.shiftKey); $('#solidDist').innerHTML='<span>Điểm <b>'+esc(drag.mv.name)+'</b>'+c3(drag.mv.p)+'</span>'; solidDraw(); netDraw3(); return; }
    so.yaw+=(e.clientX-drag.x)*0.01; so.pitch=Math.max(-PI_/2,Math.min(PI_/2,so.pitch+(e.clientY-drag.y)*0.01)); drag.x=e.clientX; drag.y=e.clientY; $('#solidView').value='std'; draft3(); solidDraw(); });
  svg.addEventListener('pointercancel',()=>{ so.kz=0; }); svg.addEventListener('pointerup',e=>{ so.kz=0; if(!drag) return; if(drag.moving){ const sn=drag.snap; drag=null; if(so.undo[so.undo.length-1]!==sn){ so.undo.push(sn); so.redo=[]; } refresh3(); return; } const moved=Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)>6, hit=drag.hit, obj=drag.obj, pf=drag.pf, ed=drag.ed; drag=null;
    if(moved) return;
    if(so.tool==='paint'&&(pf||obj!==undefined)){ paintToggle3(pf||obj); return; }
    if((so.tool==='mid'||so.tool==='div')&&ed&&hit===undefined){ so.sel=ed.split(','); solidFinish(); refresh3(); return; }
    if(hit!==undefined){ solidPick(hit); solidInfo(); solidDraw(); return; }
    if(obj!==undefined){ so.pick=so.pick===obj?null:obj; solidInfo(); solidDraw(); return; }
    if(so.tool==='sel'&&so.pick){ so.pick=null; solidInfo(); solidDraw(); } });
  svg.addEventListener('pointercancel',()=>{ drag=null; });
  svg.addEventListener('wheel',e=>{ e.preventDefault(); so.zoom=Math.max(0.3,Math.min(5,so.zoom*(e.deltaY<0?1.12:1/1.12))); solidDraw(); },{passive:false});
  svg.addEventListener('keydown',e=>{ if((e.key==='Delete'||e.key==='Backspace')&&so.pick&&(so.up.some(u=>u.id===so.pick)||!/^v\d/.test(so.pick))){ e.preventDefault(); solidSnap(); solidDel(so.pick); refresh3(); } else if(e.key==='Escape'){ so.sel=[]; so.pick=null; solidInfo(); solidDraw(); } });
})();
$('#solidKind').addEventListener('change',e=>{ solidSnap(); solidSet(e.target.value); });
$('#solidGroups').addEventListener('click',e=>{ const b=e.target.closest('[data-sg]'); if(!b) return; so.grp=b.dataset.sg; renderTools3(); });
function setTool3(t){ so.tool=t; so.sel=[]; if(ST[t].g) so.grp=ST[t].g; solidMsg(''); solidInfo(); solidDraw(); paintPanel3(); }
$('#solidTools').addEventListener('click',e=>{ const b=e.target.closest('[data-st]'); if(b) setTool3(b.dataset.st); });
$$('#solidBar [data-st]').forEach(b=>b.addEventListener('click',()=>setTool3(b.dataset.st)));
['#solidHidden','#solidFill','#solidAxes','#solidLabels','#solidGrid'].forEach(s=>$(s).addEventListener('change',()=>{ solidDraw(); if(window.TPDE) TPDE.changed('solid'); }));
$('#solidDone').addEventListener('click',()=>{ solidFinish(); refresh3(); });
$('#solidUndo').addEventListener('click',()=>{ if(!so.undo.length) return; so.redo.push(ser3()); solidLoad(so.undo.pop()); refresh3(); });
$('#solidRedo').addEventListener('click',()=>{ if(!so.redo.length) return; so.undo.push(ser3()); solidLoad(so.redo.pop()); refresh3(); });
$('#solidIn').addEventListener('click',()=>{ so.zoom=Math.min(5,so.zoom*1.25); solidDraw(); });
$('#solidOut').addEventListener('click',()=>{ so.zoom=Math.max(0.3,so.zoom/1.25); solidDraw(); });
const VIEWS3={std:[YAW0,PITCH0],top:[0,PI_/2],front:[0,0],side:[-PI_/2,0]};
$('#solidView').addEventListener('change',e=>{ const v=VIEWS3[e.target.value]; so.yaw=v[0]; so.pitch=v[1]; so.zoom=1; solidDraw(); });
/* tự xoay: vòng requestAnimationFrame chỉ chạy khi ô Tự xoay được chọn và thẻ đang mở (R3.3); bật lại hoặc mở lại thẻ thì chạy tiếp */
(function spin(){ let on=false; const ok=()=>$('#solidSpin').checked&&!$('#pane-solid').hidden;
  const go=()=>{ if(!ok()){ on=false; return; } so.yaw+=0.012; draft3(); solidDraw(); requestAnimationFrame(go); };
  const start=()=>{ if(!on&&ok()){ on=true; requestAnimationFrame(go); } };
  $('#solidSpin').addEventListener('change',start);
  new MutationObserver(start).observe($('#pane-solid'),{attributes:true,attributeFilter:['hidden']}); })();
$('#solidList').addEventListener('click',e=>{ const ey=e.target.closest('[data-eye]'), dl=e.target.closest('[data-del]'), r=e.target.closest('[data-o]');
  if(ey){ solidSnap(); const id=ey.dataset.eye; if(so.hide[id]) delete so.hide[id]; else so.hide[id]=true; refresh3(); return; }
  if(dl){ solidSnap(); solidDel(dl.dataset.del); refresh3(); return; }
  if(r){ so.pick=so.pick===r.dataset.o?null:r.dataset.o; solidInfo(); solidDraw(); } });
$('#solidProps').addEventListener('click',e=>{ const ey=e.target.closest('[data-eye]'), dl=e.target.closest('[data-del]');
  if(ey){ solidSnap(); const id=ey.dataset.eye; if(so.hide[id]) delete so.hide[id]; else so.hide[id]=true; refresh3(); return; }
  if(dl){ solidSnap(); solidDel(dl.dataset.del); refresh3(); return; }
  if(e.target.id==='spSet'){ const u=so.up.find(x=>x.id===so.pick); if(!u) return; const p=['#spX','#spY','#spZ'].map(s=>val($(s).value.replace(/(\d),(\d)/g,'$1.$2'))); if(!p.every(isFinite)){ solidMsg('Tọa độ chưa hợp lệ.'); return; }
    const n0=so.undo.length; solidSnap(); let nn=$('#spN').value.trim(); try{ if(nn&&nn!==u.name){ const old=u.name; u.name='\u0000'; try{ nn=cleanName(nn); }finally{ u.name=old; } u.name=nn; } }catch(er){ so.undo.length=n0; solidMsg(er.message); return; } u.p=p; solidMsg(''); refresh3(); } });
$('#solidProps').addEventListener('change',e=>{ const id=so.pick; if(!id) return;
  if(e.target.id==='spFs'){ const v=Math.round(+e.target.value); if(!(v>=12&&v<=32)) return; solidSnap(); if(v===(so.lab||15)) delete so.fsz[id]; else so.fsz[id]=v; refresh3(); }
  if(e.target.id==='spN2'){ const u=so.up.find(x=>x.id===id); if(!u) return; let nn=e.target.value.trim(); if(!nn||nn===u.name) return; const n0=so.undo.length; solidSnap(); try{ const old=u.name; u.name='\u0000'; try{ nn=cleanName(nn); }finally{ u.name=old; } u.name=nn; solidMsg(''); refresh3(); }catch(er){ so.undo.length=n0; solidMsg(er.message); } } });
(function(){ const r=$('#solidLab'), v=$('#solidLabV'); if(!r) return; const show=()=>{ v.textContent=(so.lab||15)+' px'; r.value=so.lab||15; }; show();
  r.addEventListener('pointerdown',solidSnap); r.addEventListener('keydown',solidSnap); r.addEventListener('input',()=>{ so.lab=+r.value; v.textContent=so.lab+' px'; refresh3(); }); solidLab3.show=show; })();
function solidLab3(){ if(solidLab3.show) solidLab3.show(); }
$('#solidClear').addEventListener('click',()=>{ solidSnap(); so.up=[]; so.us=[]; so.uf=[]; so.ms=[]; so.hide={}; so.paint={}; so.fsz={}; so.sel=[]; so.pick=null; so.res=''; refresh3(); });
$('#spAdd').addEventListener('click',()=>{
  const p=['#spx','#spy','#spz'].map(s=>val($(s).value.replace(/(\d),(\d)/g,'$1.$2'))), er=$('#spErr');
  if(!p.every(v=>isFinite(v)&&Math.abs(v)<=1000)){ er.textContent='Nhập đủ ba tọa độ x, y, z bằng số.'; er.hidden=false; return; }
  er.hidden=true; solidSnap(); const u={id:nid('u'),name:solidName(),t:'xyz',p:p}; so.up.push(u); so.pick=u.id; refresh3();
});
$('#solidCmdGo').addEventListener('click',solidRun);
$('#solidCmd').addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); solidRun(); } });
$('#solidCmd').addEventListener('input',()=>{ smsg(''); solidSuggest(); });
$('#solidSug').addEventListener('click',e=>{ const b=e.target.closest('[data-sc]'); if(!b) return; const inp=$('#solidCmd'); inp.value=inp.value.replace(/[A-Za-z]+$/,'')+b.dataset.sc+'('; inp.focus(); solidSuggest(); });
$('#solidHelp').innerHTML='<span><b>Điểm:</b> <code>A = (1; 2; 3)</code> hoặc <code>A(1, 2, 3)</code>; tọa độ có thể là <code>sqrt(2)</code>, <code>3/2</code></span><span><b>Gọi đối tượng:</b> điểm <code>S</code>, đường thẳng <code>AB</code>, mặt phẳng <code>(ABC)</code>; đỉnh có dấu phẩy trên gõ <code>A\'</code></span><span><b>Đặt tên:</b> <code>I = TrungDiem(A, C)</code>, <code>H = HinhChieu(S, (ABC))</code></span>'+SC.map(c=>'<span><code>'+esc(c[1])+'</code>'+(c[0][1]?' <span class="hint">('+esc(c[0][1])+')</span>':'')+'<br><span class="hint">'+esc(c[2])+'</span></span>').join('');
INIT.solid=function(){
  let ok=false; try{ const j=localStorage.getItem(SKEY); if(j) ok=solidLoad(j); }catch(e){ ok=false; }
  if(!ok){
    so.kind='box'; so.d={}; renderDims(); solidModel();
    so.up.push({id:'u'+(++so.uid),name:'M',t:'mid',ids:['v5','v6']},{id:'u'+(++so.uid),name:'N',t:'mid',ids:['v6','v7']});
    so.us.push({id:nid('g'),a:'v0',b:'v6'}); so.uf.push({id:nid('f'),type:'poly',ids:['v2','u1','u2']});
  }
  so.tool='sel'; refresh3();
};
