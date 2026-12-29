/* ================= HÌNH KHÔNG GIAN – TỌA ĐỘ Oxyz VÀ DỰNG HÌNH MỞ RỘNG =================
   Nối vào 05_hinh_khong_gian.js. Đối tượng mới nằm trong so.uf (type F3 mặt phẳng, L3 đường thẳng, S3 mặt cầu, C3 đường tròn,
   V3 vectơ, CY3 hình trụ, CO3 hình nón, SF3 mặt z = f(x, y), PR3 lăng trụ dựng từ đa giác) và điểm dựng so.up (t:'gx').
   Đối số (args) của mỗi đối tượng là: id điểm, id đối tượng, hoặc mảng id điểm (2 điểm = đường thẳng, 3 điểm = mặt phẳng).
   Nhập phương trình: (P): x + 2y − z + 3 = 0 ; d: x = 1 + t, y = 2 − t, z = 3t ; d: (x−1)/2 = (y+1)/1 = (z−3)/(−1) ;
   (S): (x−1)^2 + (y−2)^2 + z^2 = 9 ; u = (1; 2; 3) (tên viết thường là vectơ) ; z = x^2 + y^2. */
const EXT3={F3:1,L3:1,S3:1,C3:1,V3:1,CY3:1,CO3:1,SF3:1,PR3:1,SEC3:1}, LINE3=new Set(['L3','V3']);
const unit3=v=>{ const l=V3.len(v); return l>1e-15?mul3(v,1/l):[0,0,0]; };
const basis3=n=>{ const e1=unit3(V3.cross(n,Math.abs(n[0])<0.9?[1,0,0]:[0,1,0])); return [e1,unit3(V3.cross(n,e1))]; };
const tiny3=v=>V3.len(v)<1e-10;
function frac3(v){ if(!isFinite(v)) return '—'; if(Math.abs(v-Math.round(v))<1e-9) return fmt(Math.round(v),0); for(let q=2;q<=12;q++){ const p=v*q; if(Math.abs(p-Math.round(p))<1e-9){ const n=Math.round(p); return (n<0?'−':'')+Math.abs(n)+'/'+q; } } return fmt(v,3); }
const vec3s=v=>'('+v.map(frac3).join(' ; ')+')';
/* đưa vectơ (hoặc bộ hệ số) về số nguyên nhỏ nhất nếu được */
function intVec3(v){ let den=1; for(const x of v){ let ok=false; for(let q=1;q<=60;q++){ if(Math.abs(x*q-Math.round(x*q))<1e-9){ den=den*q/gcdI(den,q); ok=true; break; } } if(!ok) return null; } const w=v.map(x=>Math.round(x*den)); const g=w.reduce((a,b)=>gcdI(a,b),0)||1; return w.map(x=>x/g); }
function niceDir3(u){ const m=Math.max(...u.map(Math.abs)); if(!m) return u; const w=intVec3(u.map(x=>x/m))||intVec3(u); let r=w||u.map(x=>x/m); if(r.find(x=>Math.abs(x)>1e-12)<0) r=r.map(x=>-x); return r; }
const planeEq3=(n,a)=>{ const d=-V3.dot(n,a), c=intVec3(n.concat([d]))||(()=>{ const m=Math.max(...n.map(Math.abs)), v=n.concat([d]).map(x=>x/m); /* tọa độ hữu tỉ: hệ số nguyên tối giản nhỏ nhất */
  for(let k=1;k<=5000;k++) if(v.every(x=>Math.abs(x*k-Math.round(x*k))<1e-8*k)) return v.map(x=>Math.round(x*k)); return v; })(); return eqStr(c.slice(0,3),c[3]); };
function lineEq3(a,u){ const w=niceDir3(u), sg=(x,y)=>Math.abs(y)<1e-12?'':(y<0?' − ':(Math.abs(x)<1e-12?'':' + '))+(Math.abs(Math.abs(y)-1)<1e-12?'':frac3(Math.abs(y)))+'<i>t</i>';
  const par=['x','y','z'].map((c,i)=>'<i>'+c+'</i> = '+(Math.abs(a[i])<1e-12&&Math.abs(w[i])>1e-12?(w[i]<0?'−':'')+(Math.abs(Math.abs(w[i])-1)<1e-12?'':frac3(Math.abs(w[i])))+'<i>t</i>':frac3(a[i])+sg(a[i],w[i]))).join(', ');
  const can=w.every(x=>Math.abs(x)>1e-12)?' ; chính tắc: '+['x','y','z'].map((c,i)=>(Math.abs(a[i])<1e-12?'<i>'+c+'</i>':'(<i>'+c+'</i> '+(a[i]<0?'+ ':'− ')+frac3(Math.abs(a[i]))+')')+'/'+(w[i]<0?'('+frac3(w[i])+')':frac3(w[i]))).join(' = '):'';
  return par+can; }
function sphEq3(c,r){ const sg=v=>v<0?' + '+frac3(-v):' − '+frac3(v), t=(x,v)=>Math.abs(v)<1e-12?'<i>'+x+'</i>²':'(<i>'+x+'</i>'+sg(v)+')²'; return t('x',c[0])+' + '+t('y',c[1])+' + '+t('z',c[2])+' = '+(exactForm(r*r)||frac3(r*r)); }

/* ----- tên đối tượng: mặt phẳng (P), đường thẳng d, mặt cầu (S), vectơ u ----- */
const NM3={F3:['P','Q','R','α','β','γ'],L3:['d','Δ','m'],S3:['S','T'],C3:['ω','ω1','ω2'],V3:['u','v','w','a','b'],CY3:['Tr'],CO3:['No'],SF3:['σ'],PR3:['L']};
function objName3New(t){ const used=new Set(so.uf.map(f=>f.n).filter(Boolean)), base=NM3[t]||['O']; for(let r=0;r<20;r++) for(const b of base){ const n=b+(r?String(r):''); if(!used.has(n)) return n; } return t+so.uid; }
function objName3(id){ const f=so.uf.find(x=>x.id===id); if(!f) { const u=so.us.find(x=>x.id===id); if(u){ const M=solidPts().map; return M[u.a]&&M[u.b]?esc(M[u.a].name)+esc(M[u.b].name):'?'; } return '?'; }
  if(f.n){ const n=esc(f.n); return f.type==='F3'||f.type==='S3'||f.type==='C3'?'('+n+')':f.type==='V3'?'<span class="vecn">'+n+'</span>':n; }
  const M=solidPts().map; return f.ids?'('+f.ids.map(i=>M[i]?esc(M[i].name):'?').join('')+')':'?'; }
function objByName3(raw,inner){ const clean=x=>String(x).trim().replace(/['’`]/g,'′'), r=clean(raw), i=clean(inner), paren=/^\(.*\)$/.test(String(raw).trim());
  const ptNames=new Set(solidPts().slice().map(o=>o.name)); // tên điểm (phân biệt hoa thường: điểm luôn viết hoa)
  if(paren){ const f=so.uf.find(x=>x.n&&x.n===i); if(f) return f.id; }
  const f=so.uf.find(x=>x.n&&x.n===r); if(f&&!ptNames.has(r)) return f.id; return null; }
function objKind3(id){ const g=objG(id,solidPts().map); return g?Math.min(g.k,2):-1; }

/* ----- hình học: G(spec) cho id điểm, id đối tượng hoặc mảng id điểm ----- */
function GG3(spec,M){ if(Array.isArray(spec)) return spec.length===1?GG3(spec[0],M):geomOf(spec,M); if(M[spec]) return {k:0,p:M[spec].p,ps:[M[spec].p]}; return objG(spec,M); }
const LG3=(a,u,vec)=>tiny3(u)?null:{k:1,a:a,b:add3(a,u),u:u,ps:[a,add3(a,u)],vec:!!vec};
const FG3=(a,n)=>{ if(tiny3(n)) return null; const e=basis3(n); return {k:2,a:a,n:n,ps:[a,add3(a,e[0]),add3(a,e[1])]}; };
let objDepth3=0;
function objG(id,M){
  const us=so.us.find(x=>x.id===id); if(us){ if(!M[us.a]||!M[us.b]) return null; return LG3(M[us.a].p,V3.sub(M[us.b].p,M[us.a].p)); }
  const f=so.uf.find(x=>x.id===id); if(!f||objDepth3>30) return null; objDepth3++; try{
  if(f.type==='plane'||f.type==='sec'){ const ps=(f.ids||[]).map(i=>M[i]&&M[i].p); if(ps.length<3||ps.some(p=>!p)) return null; return FG3(ps[0],nrmOf(ps[0],ps[1],ps[2])); }
  if(f.type==='sph'){ const s=sphOf(f,M); return s?{k:3,c:s.c,r:s.r}:null; }
  if(!EXT3[f.type]) return null;
  const A=(f.args||[]).map(x=>GG3(x,M)); if(A.some(x=>!x)) return null;
  const P=i=>A[i]&&A[i].k===0?A[i].p:null;
  if(f.type==='F3'){
    if(f.how==='eq'){ const n=f.nv, a=mul3(n,-f.d/V3.dot(n,n)); return FG3(a,n); }
    if(f.how==='par') return P(0)&&A[1].k===2?FG3(P(0),A[1].n):null;
    if(f.how==='perp') return P(0)&&A[1].k===1?FG3(P(0),A[1].u):null;
    if(f.how==='bis') return P(0)&&P(1)?FG3(lerp3(P(0),P(1),.5),V3.sub(P(1),P(0))):null;
    if(f.how==='ptL') return P(0)&&A[1].k===1?FG3(P(0),V3.cross(V3.sub(P(0),A[1].a),A[1].u)):null;
    if(f.how==='LL'){ if(A[0].k!==1||A[1].k!==1) return null; let n=V3.cross(A[0].u,A[1].u); if(tiny3(n)) n=V3.cross(A[0].u,V3.sub(A[1].a,A[0].a)); return FG3(A[0].a,n); }
    if(f.how==='tan') return A[0].k===3&&P(1)?FG3(P(1),V3.sub(P(1),A[0].c)):null;
    return null; }
  if(f.type==='L3'){
    if(f.how==='eq') return LG3(f.p,f.u);
    if(f.how==='perp') return P(0)&&A[1].k===2?LG3(P(0),A[1].n):null;
    if(f.how==='perpL'){ if(!P(0)||A[1].k!==1) return null; const h=footLine(P(0),A[1].a,A[1].b); return LG3(P(0),V3.sub(h,P(0))); }
    if(f.how==='par') return P(0)&&A[1].k===1?LG3(P(0),A[1].u):null;
    if(f.how==='pp'){ if(A[0].k!==2||A[1].k!==2) return null; const n1=A[0].n, n2=A[1].n, u=V3.cross(n1,n2); if(tiny3(u)) return null; const h1=V3.dot(n1,A[0].a), h2=V3.dot(n2,A[1].a), p=mul3(add3(mul3(V3.cross(n2,u),h1),mul3(V3.cross(u,n1),h2)),1/V3.dot(u,u)); return LG3(p,u); }
    return null; }
  if(f.type==='V3'){
    if(f.how==='eq') return LG3([0,0,0],f.v,true);
    if(f.how==='ab') return P(0)&&P(1)?LG3(P(0),V3.sub(P(1),P(0)),true):null;
    if(f.how==='cross') return A[0].k>=1&&A[1].k>=1?LG3([0,0,0],V3.cross(A[0].u||A[0].n,A[1].u||A[1].n),true):null;
    if(f.how==='nrm') return A[0].k===2?LG3(A[0].a,A[0].n,true):null;
    return null; }
  if(f.type==='S3'){
    if(f.how==='eq') return {k:3,c:f.c,r:f.r};
    if(f.how==='diam') return P(0)&&P(1)?{k:3,c:lerp3(P(0),P(1),.5),r:dist3(P(0),P(1))/2}:null;
    if(f.how==='tanP') return P(0)&&A[1].k===2?{k:3,c:P(0),r:Math.abs(V3.dot(A[1].n,V3.sub(P(0),A[1].a)))/V3.len(A[1].n)}:null;
    if(f.how==='4p'){ const p=[0,1,2,3].map(P); if(p.some(x=>!x)) return null; const R=[1,2,3].map(i=>mul3(V3.sub(p[i],p[0]),2)), b=[1,2,3].map(i=>V3.dot(p[i],p[i])-V3.dot(p[0],p[0])), c=solve33(R,b); return c?{k:3,c:c,r:dist3(c,p[0])}:null; }
    return null; }
  if(f.type==='C3'){
    if(f.how==='3p'){ const p=[0,1,2].map(P); if(p.some(x=>!x)) return null; const a=V3.sub(p[1],p[0]), b=V3.sub(p[2],p[0]), w=V3.cross(a,b), ww=V3.dot(w,w); if(ww<1e-14) return null; const c=add3(p[0],mul3(V3.cross(V3.sub(mul3(b,V3.dot(a,a)),mul3(a,V3.dot(b,b))),w),1/(2*ww))); return {k:4,c:c,r:dist3(c,p[0]),n:w}; }
    if(f.how==='sp'){ const S=A[0], F=A[1]; if(!S||!F||S.k!==3||F.k!==2) return null; const nn=unit3(F.n), h=V3.dot(nn,V3.sub(S.c,F.a)); if(Math.abs(h)>S.r+1e-12) return null; return {k:4,c:V3.sub(S.c,mul3(nn,h)),r:Math.sqrt(Math.max(0,S.r*S.r-h*h)),n:F.n}; }
    return null; }
  if(f.type==='CY3'||f.type==='CO3') return P(0)&&P(1)?{k:5,a:P(0),b:P(1),r:f.r}:null;
  return null; } finally{ objDepth3--; } }
function solve33(A,b){ const d=V3.dot(A[0],V3.cross(A[1],A[2])); if(Math.abs(d)<1e-14) return null; const c=(i,col)=>A.map((r,j)=>j===i?col:r); const cols=[0,1,2].map(k=>A.map(r=>r[k]));
  const det=M3=>M3[0][0]*(M3[1][1]*M3[2][2]-M3[1][2]*M3[2][1])-M3[0][1]*(M3[1][0]*M3[2][2]-M3[1][2]*M3[2][0])+M3[0][2]*(M3[1][0]*M3[2][1]-M3[1][1]*M3[2][0]);
  const D=det(A); return [0,1,2].map(k=>det(A.map((r,i)=>r.map((x,j)=>j===k?b[i]:x)))/D); }
/* ----- điểm dựng từ đối tượng: giao điểm, hình chiếu, đối xứng, tịnh tiến, quay, tâm ----- */
function lineSph3(L,S){ const d=V3.sub(L.a,S.c), A=V3.dot(L.u,L.u), B=2*V3.dot(L.u,d), C=V3.dot(d,d)-S.r*S.r, D=B*B-4*A*C; if(D<-1e-12) return []; const q=Math.sqrt(Math.max(0,D)); return D<1e-12?[add3(L.a,mul3(L.u,-B/(2*A)))]:[add3(L.a,mul3(L.u,(-B-q)/(2*A))),add3(L.a,mul3(L.u,(-B+q)/(2*A)))]; }
function projOn3(p,X){ if(X.k===0) return X.p; if(X.k===1) return footLine(p,X.a,X.b); if(X.k===2) return V3.sub(p,mul3(X.n,V3.dot(X.n,V3.sub(p,X.a))/V3.dot(X.n,X.n))); if(X.k===3) return add3(X.c,mul3(unit3(V3.sub(p,X.c)),X.r)); return null; }
function gxPoint(u,M){
  const A=(u.args||[]).map(x=>GG3(x,M)); if(!A.length||A.some(x=>!x)) return null;
  if(u.how==='int'){ let [X,Y]=A; if(X.k>Y.k){ const t=X; X=Y; Y=t; }
    if(X.k===1&&Y.k===2){ const den=V3.dot(Y.n,X.u); if(Math.abs(den)<1e-12*V3.len(Y.n)*V3.len(X.u)) return null; return add3(X.a,mul3(X.u,V3.dot(Y.n,V3.sub(Y.a,X.a))/den)); }
    if(X.k===1&&Y.k===1) return lineLine(X.a,X.b,Y.a,Y.b);
    if(X.k===1&&Y.k===3){ const r=lineSph3(X,Y); return r[u.k||0]||null; }
    return null; }
  if(u.how==='proj') return A[0].k===0?projOn3(A[0].p,A[1]):null;
  if(u.how==='refl'){ if(A[0].k!==0) return null; const h=projOn3(A[0].p,A[1]); return h?V3.sub(mul3(h,2),A[0].p):null; }
  if(u.how==='tr'){ if(A[0].k!==0) return null; if(A.length===3&&A[1].k===0&&A[2].k===0) return add3(A[0].p,V3.sub(A[2].p,A[1].p)); return A[1].k===1?add3(A[0].p,A[1].u):null; }
  if(u.how==='trn'){ if(A[0].k!==0||A[1].k!==2) return null; return add3(A[0].p,mul3(unit3(A[1].n),u.k)); }
  if(u.how==='rot'){ if(A[0].k!==0||A[1].k!==1) return null; const k=unit3(A[1].u), v=V3.sub(A[0].p,A[1].a), th=u.ang*PI_/180, c=Math.cos(th), s=Math.sin(th);
    return add3(A[1].a,add3(add3(mul3(v,c),mul3(V3.cross(k,v),s)),mul3(k,V3.dot(k,v)*(1-c)))); }
  if(u.how==='cen') return A[0].k===3||A[0].k===4?A[0].c:null;
  return null;
}
const GXNOTE={int:'giao điểm',proj:'hình chiếu',refl:'ảnh qua phép đối xứng',tr:'ảnh qua phép tịnh tiến',trn:'đỉnh lăng trụ',rot:'ảnh qua phép quay',cen:'tâm'};
function gxNote3(u,M){ const nm=s=>Array.isArray(s)?(s.length>=3?'(':'')+s.map(i=>M[i]?esc(M[i].name):'?').join('')+(s.length>=3?')':''):M[s]?esc(M[s].name):objName3(s), a=u.args||[];
  if(u.how==='int') return 'giao của '+nm(a[0])+' và '+nm(a[1]); if(u.how==='proj') return 'hình chiếu của '+nm(a[0])+' trên '+nm(a[1]); if(u.how==='refl') return 'đối xứng của '+nm(a[0])+' qua '+nm(a[1]);
  if(u.how==='tr') return 'ảnh của '+nm(a[0])+' qua phép tịnh tiến '+(a.length===3?'theo <span class="vecn">'+nm(a[1])+nm(a[2])+'</span>':'theo '+nm(a[1])); if(u.how==='rot') return 'ảnh của '+nm(a[0])+' qua phép quay quanh '+nm(a[1])+' góc '+fmt(u.ang,2)+'°';
  if(u.how==='trn') return 'đỉnh của lăng trụ'; if(u.how==='cen') return 'tâm của '+nm(a[0]); return ''; }

/* ----- đo: khoảng cách tới mặt cầu, góc giữa hai vectơ, tích vô hướng, vị trí tương đối ----- */
function measureExt3(o,A,B){
  if(o.t==='dot'){ const u=A.u||A.n, v=B.u||B.n; return u&&v?{v:V3.dot(u,v),show:[]}:null; }
  if(o.t==='rel') return {v:0,show:[],txt:relText3(A,B)};
  if(o.t==='dist'&&(A.k>=3||B.k>=3)){ let X=A, Y=B; if(X.k>Y.k){ const t=X; X=Y; Y=t; } if(Y.k!==3) return null;
    if(X.k===3){ const d=dist3(X.c,Y.c); return {v:Math.max(0,d-X.r-Y.r),show:[],note:d<X.r+Y.r?'hai mặt cầu cắt nhau hoặc lồng nhau':''}; }
    const h=projOn3(Y.c,X), d=dist3(h,Y.c); if(X.k===0) return {v:Math.abs(d-Y.r),show:[[X.p,add3(Y.c,mul3(unit3(V3.sub(X.p,Y.c)),Y.r))]],note:d<Y.r?'điểm nằm trong mặt cầu':d>Y.r?'điểm nằm ngoài mặt cầu':'điểm nằm trên mặt cầu'};
    return {v:Math.max(0,d-Y.r),show:[[Y.c,h]],note:'khoảng cách từ tâm là '+fe(d)+(d<Y.r-1e-9?' < R: cắt mặt cầu':Math.abs(d-Y.r)<1e-9?' = R: tiếp xúc':' > R: không cắt')}; }
  if(o.t==='angle'&&A.vec&&B&&B.vec){ const cs=V3.dot(A.u,B.u)/(V3.len(A.u)*V3.len(B.u)); return {v:Math.acos(Math.max(-1,Math.min(1,cs)))*180/PI_,trig:['cos',cs],show:[]}; }
  return undefined;
}
function relText3(A,B){ let X=A, Y=B; if(X.k>Y.k){ const t=X; X=Y; Y=t; } const par=(a,b)=>V3.len(V3.cross(a,b))<1e-9*V3.len(a)*V3.len(b), on=(p,F)=>Math.abs(V3.dot(F.n,V3.sub(p,F.a)))<1e-9*V3.len(F.n)*(1+V3.len(p));
  if(X.k===0&&Y.k===1) return dist3(X.p,footLine(X.p,Y.a,Y.b))<1e-9?'điểm thuộc đường thẳng':'điểm không thuộc đường thẳng';
  if(X.k===0&&Y.k===2) return on(X.p,Y)?'điểm thuộc mặt phẳng':'điểm không thuộc mặt phẳng';
  if(X.k===0&&Y.k===3){ const d=dist3(X.p,Y.c); return Math.abs(d-Y.r)<1e-9?'điểm nằm trên mặt cầu':d<Y.r?'điểm nằm trong mặt cầu':'điểm nằm ngoài mặt cầu'; }
  if(X.k===1&&Y.k===1){ if(par(X.u,Y.u)) return dist3(X.a,footLine(X.a,Y.a,Y.b))<1e-9?'hai đường thẳng trùng nhau':'hai đường thẳng song song'; const r=closestLL(X.a,X.b,Y.a,Y.b), d=dist3(r[0],r[1]), perp=Math.abs(V3.dot(X.u,Y.u))<1e-9*V3.len(X.u)*V3.len(Y.u); return (d<1e-9?'hai đường thẳng cắt nhau':'hai đường thẳng chéo nhau')+(perp?' và vuông góc':''); }
  if(X.k===1&&Y.k===2){ const s=V3.dot(X.u,Y.n); if(Math.abs(s)<1e-9*V3.len(X.u)*V3.len(Y.n)) return on(X.a,Y)?'đường thẳng nằm trong mặt phẳng':'đường thẳng song song với mặt phẳng'; return par(X.u,Y.n)?'đường thẳng vuông góc với mặt phẳng':'đường thẳng cắt mặt phẳng'; }
  if(X.k===2&&Y.k===2){ if(par(X.n,Y.n)) return on(X.a,Y)?'hai mặt phẳng trùng nhau':'hai mặt phẳng song song'; return Math.abs(V3.dot(X.n,Y.n))<1e-9*V3.len(X.n)*V3.len(Y.n)?'hai mặt phẳng vuông góc':'hai mặt phẳng cắt nhau'; }
  if(Y.k===3&&(X.k===1||X.k===2)){ const h=projOn3(Y.c,X), d=dist3(h,Y.c), what=X.k===1?'đường thẳng':'mặt phẳng'; if(Math.abs(d-Y.r)<1e-9) return what+' tiếp xúc với mặt cầu tại '+vec3s(h); if(d>Y.r) return what+' không cắt mặt cầu'; return X.k===2?'mặt phẳng cắt mặt cầu theo đường tròn tâm '+vec3s(h)+', bán kính '+fe(Math.sqrt(Y.r*Y.r-d*d)):'đường thẳng cắt mặt cầu tại hai điểm'; }
  if(X.k===3&&Y.k===3){ const d=dist3(X.c,Y.c); return d>X.r+Y.r+1e-9?'hai mặt cầu ở ngoài nhau':Math.abs(d-X.r-Y.r)<1e-9?'hai mặt cầu tiếp xúc ngoài':d<Math.abs(X.r-Y.r)-1e-9?'mặt cầu này nằm trong mặt cầu kia':Math.abs(d-Math.abs(X.r-Y.r))<1e-9?'hai mặt cầu tiếp xúc trong':'hai mặt cầu cắt nhau'; }
  return 'chưa xét được vị trí tương đối của hai đối tượng này'; }

/* ----- vẽ ----- */
function extentExt3(f,M){ const g=objG(f.id,M); if(!g) return 0; if(g.k===3) return dist3(g.c,so.c)+g.r; if(g.k===4) return dist3(g.c,so.c)+g.r; if(g.k===5) return Math.max(dist3(g.a,so.c),dist3(g.b,so.c))+g.r; if(f.type==='V3'&&f.how==='eq') return V3.len(g.b)+0.5; return 0; }
function circPts3(c,r,n,N){ const e=basis3(n); return Array.from({length:(N||72)+1},(_,i)=>{ const t=2*PI_*i/(N||72); return add3(c,add3(mul3(e[0],r*Math.cos(t)),mul3(e[1],r*Math.sin(t)))); }); }
function drawExt3(f,X){
  if(!EXT3[f.type]) return null; const M=X.M, pr=X.pr, seg=X.seg, f1=X.f1, out={h:'',hits:'',pk:''}, g=f.type==='SF3'||f.type==='PR3'?null:objG(f.id,M);
  const ln=(pts,cls)=>{ for(let i=0;i+1<pts.length;i++) out.h+=X.seg3(pts[i],pts[i+1],cls); }, hitL=(a,b)=>{ out.hits+=seg(pr(a),pr(b),'ohit',' data-o="'+f.id+'"'); };
  if(f.type==='F3'){ if(!g) return out; const ctr=projOn3(so.c,g), e=basis3(g.n), s=X.rad*0.85, Q=[[1,1],[-1,1],[-1,-1],[1,-1]].map(c=>pr(add3(ctr,add3(mul3(e[0],c[0]*s),mul3(e[1],c[1]*s)))));
    out.h=X.poly(Q,'uplane'); out.hits=X.poly(Q,'fhit',' data-o="'+f.id+'"'); out.pk=X.poly(Q,'uplane pk'); const c=pr(Q.reduce((a,q)=>[a[0]+q[0]/4,a[1]+q[1]/4],[0,0])); if(f.n) out.h+='<text class="upt" x="'+f1(Q[0][0]-14)+'" y="'+f1(Q[0][1]+4)+'">('+esc(f.n)+')</text>'; return out; }
  if(f.type==='L3'){ if(!g) return out; const e=X.lineExt(g.a,g.b); out.h=X.seg3(e[0],e[1],'usl'); hitL(e[0],e[1]); out.pk=seg(pr(e[0]),pr(e[1]),'usl pk'); if(f.n){ const q=pr(lerp3(e[0],e[1],0.88)); out.h+='<text class="upt" x="'+f1(q[0]+8)+'" y="'+f1(q[1]-6)+'">'+esc(f.n)+'</text>'; } return out; }
  if(f.type==='V3'){ if(!g) return out; const a=pr(g.a), b=pr(g.b), dx=b[0]-a[0], dy=b[1]-a[1], d=Math.hypot(dx,dy)||1, ux=dx/d, uy=dy/d;
    out.h=seg(a,b,'usv')+'<path class="usvh" d="M'+f1(b[0])+' '+f1(b[1])+' L'+f1(b[0]-ux*12-uy*5)+' '+f1(b[1]-uy*12+ux*5)+' L'+f1(b[0]-ux*12+uy*5)+' '+f1(b[1]-uy*12-ux*5)+' Z"/>'; if(f.n) out.h+='<text class="upt" x="'+f1((a[0]+b[0])/2-uy*14)+'" y="'+f1((a[1]+b[1])/2+ux*14)+'">'+esc(f.n)+'</text>';
    out.hits=seg(a,b,'ohit',' data-o="'+f.id+'"'); out.pk=seg(a,b,'usv pk'); return out; }
  if(f.type==='S3'){ if(!g) return out; const c=pr(g.c), r=g.r*so.k, cd=rot(g.c)[1], eq=circPts3(g.c,g.r,[0,0,1]);
    out.h='<circle class="ush" cx="'+f1(c[0])+'" cy="'+f1(c[1])+'" r="'+f1(r)+'"/>'; for(let i=0;i<72;i++){ const fr=rot(lerp3(eq[i],eq[i+1],.5))[1]<=cd; if(fr||X.showH) out.h+=seg(pr(eq[i]),pr(eq[i+1]),'ush2'+(fr?'':' h')); }
    out.hits='<circle class="ohit" data-o="'+f.id+'" cx="'+f1(c[0])+'" cy="'+f1(c[1])+'" r="'+f1(r)+'"/>'; out.pk='<circle class="ush pk" cx="'+f1(c[0])+'" cy="'+f1(c[1])+'" r="'+f1(r)+'"/>'; return out; }
  if(f.type==='C3'){ if(!g) return out; const P=circPts3(g.c,g.r,g.n); ln(P,'usc2'); for(let i=0;i<72;i+=6) hitL(P[i],P[i+6]); out.pk=P.slice(0,-1).map((p,i)=>seg(pr(p),pr(P[i+1]),'usc2 pk')).join(''); return out; }
  if(f.type==='CY3'||f.type==='CO3'){ if(!g) return out; const w=V3.sub(g.b,g.a), cone=f.type==='CO3', viewer=(()=>{ const v=[0,0,0]; // hướng về phía người nhìn trong tọa độ thế giới
      const cy=Math.cos(so.yaw), sy=Math.sin(so.yaw), cp=Math.cos(so.pitch), sp=Math.sin(so.pitch); return [sy*cp,cy*cp,-sp].map(x=>-x); })();
    const caps=cone?[[g.a,mul3(w,-1)]]:[[g.a,mul3(w,-1)],[g.b,w]], out2=[];
    caps.forEach(cp=>{ const P=circPts3(cp[0],g.r,w); const capVis=V3.dot(cp[1],viewer)>0;
      for(let i=0;i<72;i++){ const m=lerp3(P[i],P[i+1],.5), radial=V3.sub(m,cp[0]); let vis=capVis||V3.dot(radial,viewer)>0; if(cone){ const sl=add3(unit3(radial),mul3(unit3(w),-g.r/V3.len(w)));  vis=capVis||V3.dot(sl,viewer)>0; } if(vis||X.showH) out.h+=seg(pr(P[i]),pr(P[i+1]),'ucy'+(vis?'':' h')); }
      out2.push(P); });
    // đường sinh ở biên (silhouette)
    const P=out2[0], top=cone?null:out2[1], sv=unit3(V3.cross(w,viewer));
    if(cone){ const ap=pr(g.b); let best=[0,0], am=[Infinity,-Infinity]; const ang=P.map(q=>{ const s=pr(q); return Math.atan2(s[1]-ap[1],s[0]-ap[0]); }), a0=ang[0]; ang.forEach((t,i)=>{ let d=t-a0; while(d>PI_) d-=2*PI_; while(d<-PI_) d+=2*PI_; if(d<am[0]){ am[0]=d; best[0]=i; } if(d>am[1]){ am[1]=d; best[1]=i; } }); best.forEach(i=>{ out.h+=seg(ap,pr(P[i]),'ucy'); }); }
    else [1,-1].forEach(s=>{ const o=mul3(sv,s*g.r); out.h+=seg(pr(add3(g.a,o)),pr(add3(g.b,o)),'ucy'); });
    const hull=hull2(P.map(pr).concat(top?top.map(pr):[pr(g.b)])); out.h=X.poly(hull,'ucyf')+out.h; out.hits=X.poly(hull,'fhit',' data-o="'+f.id+'"'); out.pk=X.poly(hull,'ucyf pk'); return out; }
  if(f.type==='SF3'){ const ms=X.mesh&&X.mesh[f.id]; return ms?meshDraw3(ms,X,f):out; }
  if(f.type==='SEC3'){ const P=secPts3(f,M); if(!P) return out; const Q=P.map(pr); out.h=X.poly(Q,'usec'); P.forEach((p,i)=>{ out.h+=X.seg3(p,P[(i+1)%P.length],'usc'); }); out.hits=X.poly(Q,'fhit',' data-o="'+f.id+'"'); out.pk=X.poly(Q,'usec pk'); return out; }
  if(f.type==='PR3'){ const ps=f.ids.map(i=>M[i]&&M[i].p); if(ps.some(p=>!p)) return out; const nb=f.nb, B=ps.slice(0,nb), T=ps.slice(nb);
    out.h=X.poly(B.map(pr),'uface')+X.poly(T.map(pr),'uface'); const S3s=X.seg3s||X.seg3; B.forEach((p,i)=>{ const j=(i+1)%nb; out.h+=S3s(p,B[j],'usf')+S3s(T[i],T[j],'usf')+S3s(p,T[i],'us'); hitL(p,T[i]); });
    out.hits+=X.poly(B.map(pr),'fhit',' data-o="'+f.id+'"'); out.pk=X.poly(B.map(pr),'uface pk')+X.poly(T.map(pr),'uface pk'); return out; }
  return out;
}
function sfFn3(e){ try{ const f=compileF(parse(String(e),{keep:['x','y']}),['x','y']); return (x,y)=>{ const v=Number(f([x,y])); return isFinite(v)?v:NaN; }; }catch(er){ return null; } }

/* ----- mô tả ----- */
function descExt3(f,M){
  const g=f.type==='SF3'||f.type==='PR3'?null:objG(f.id,M), nm='<b>'+objName3(f.id)+'</b>', how=f.args?howNote3(f,M):'';
  if(f.type==='SEC3'){ const P=secPts3(f,M), nmP=objName3(f.args[0])||'', sol=f.sol?so.uf.find(x=>x.id===f.sol):null, solN=sol?sol.ids.map(i=>M[i]?esc(M[i].name):'?').join(''):'khối ban đầu'; if(!P) return 'Thiết diện của '+solN+' với '+nmP+' <span class="hint">mặt phẳng không cắt khối</span>'; if(P.circle) return 'Thiết diện với '+nmP+': đường tròn bán kính '+fe(P.circle.r);
    const k=P.length; return 'Thiết diện của '+solN+' với '+nmP+': '+(k===3?'tam giác':k===4?'tứ giác':k===5?'ngũ giác':k===6?'lục giác':'đa giác '+k+' cạnh')+', diện tích '+fe(polyArea(P)); }
  if(f.type==='SF3') return 'Mặt cong '+(f.n?nm+': ':'')+'<i>z</i> = '+esc(f.e);
  if(f.type==='PR3'){ const ps=f.ids.map(i=>M[i]&&M[i].p); if(ps.some(p=>!p)) return null; const B=ps.slice(0,f.nb), av=areaVec(B,B.map((_,i)=>i)), S=V3.len(av), h=S?Math.abs(V3.dot(av,V3.sub(ps[f.nb],B[0])))/S:0, nmv=f.ids.map(i=>esc(M[i].name));
    return 'Lăng trụ <b>'+nmv.slice(0,f.nb).join('')+'.'+nmv.slice(f.nb).join('')+'</b>: <i>V</i> = '+fe(S*h)+' ;  <i>S</i><sub>đáy</sub> = '+fe(S)+' ;  <i>h</i> = '+fe(h); }
  if(!g) return (f.type==='F3'?'Mặt phẳng ':f.type==='L3'?'Đường thẳng ':f.type==='S3'?'Mặt cầu ':f.type==='C3'?'Đường tròn ':f.type==='V3'?'Vectơ ':'Đối tượng ')+nm+' <span class="hint">không xác định'+(how?' ('+how+')':'')+'</span>';
  const H=how?' <span class="hint">'+how+'</span>':'';
  if(f.type==='F3') return 'Mặt phẳng '+nm+': '+planeEq3(g.n,g.a)+' <span class="hint">vectơ pháp tuyến '+vec3s(niceDir3(g.n))+(how?' ; '+how:'')+'</span>';
  if(f.type==='L3') return 'Đường thẳng '+nm+': '+lineEq3(g.a,g.u)+' <span class="hint">vectơ chỉ phương '+vec3s(niceDir3(g.u))+(how?' ; '+how:'')+'</span>';
  if(f.type==='V3') return 'Vectơ '+nm+' = '+vec3s(g.u)+' ;  |'+objName3(f.id)+'| = '+fe(V3.len(g.u))+H;
  if(f.type==='S3') return 'Mặt cầu '+nm+' tâm '+vec3s(g.c)+', <i>R</i> = '+fe(g.r)+': '+sphEq3(g.c,g.r)+H;
  if(f.type==='C3') return 'Đường tròn '+nm+' tâm '+vec3s(g.c)+', bán kính '+fe(g.r)+' ;  chu vi '+fePi(2*PI_*g.r)+H;
  if(f.type==='CY3'){ const h=dist3(g.a,g.b); return 'Hình trụ trục '+howPts3(f,M)+', <i>r</i> = '+fe(g.r)+', <i>h</i> = '+fe(h)+': <i>V</i> = '+fePi(PI_*g.r*g.r*h)+' ;  <i>S</i><sub>xq</sub> = '+fePi(2*PI_*g.r*h); }
  if(f.type==='CO3'){ const h=dist3(g.a,g.b), l=Math.hypot(h,g.r); return 'Hình nón đỉnh '+esc(M[f.args[1]].name)+', đáy tâm '+esc(M[f.args[0]].name)+', <i>r</i> = '+fe(g.r)+', <i>h</i> = '+fe(h)+': <i>l</i> = '+fe(l)+' ;  <i>V</i> = '+fePi(PI_*g.r*g.r*h/3)+' ;  <i>S</i><sub>xq</sub> = '+fePi(PI_*g.r*l); }
  return nm;
}
const howPts3=(f,M)=>(f.args||[]).map(a=>M[a]?esc(M[a].name):'?').join('');
function howNote3(f,M){ const nm=s=>Array.isArray(s)?(s.length>=3?'(':'')+s.map(i=>M[i]?esc(M[i].name):'?').join('')+(s.length>=3?')':''):M[s]?esc(M[s].name):objName3(s), a=f.args||[];
  const H={'F3par':'qua '+nm(a[0])+', song song với '+nm(a[1]),'F3perp':'qua '+nm(a[0])+', vuông góc với '+nm(a[1]),'F3bis':'mặt phẳng trung trực của '+nm(a[0])+nm(a[1]),'F3ptL':'chứa '+nm(a[0])+' và '+nm(a[1]),'F3LL':'chứa '+nm(a[0])+' và '+nm(a[1]),'F3tan':'tiếp diện của '+nm(a[0])+' tại '+nm(a[1]),
    'L3perp':'qua '+nm(a[0])+', vuông góc với '+nm(a[1]),'L3perpL':'qua '+nm(a[0])+', vuông góc và cắt '+nm(a[1]),'L3par':'qua '+nm(a[0])+', song song với '+nm(a[1]),'L3pp':'giao tuyến của '+nm(a[0])+' và '+nm(a[1]),
    'V3ab':'vectơ '+nm(a[0])+nm(a[1]),'V3cross':'tích có hướng ['+nm(a[0])+', '+nm(a[1])+']','V3nrm':'vectơ pháp tuyến của '+nm(a[0]),'S3diam':'đường kính '+nm(a[0])+nm(a[1]),'S3tanP':'tâm '+nm(a[0])+', tiếp xúc '+nm(a[1]),'S3_4p':'qua 4 điểm '+a.map(nm).join(', '),'C3sp':'giao của '+nm(a[0])+' và '+nm(a[1]),'C3_3p':'qua 3 điểm '+a.map(nm).join(', ')};
  return H[f.type+(f.how==='4p'?'_4p':f.how==='3p'?'_3p':f.how)]||''; }

/* ----- tạo đối tượng ----- */
function addObj3(type,how,args,extra,name){ const f=Object.assign({id:nid('f'),type:type,how:how,args:args,n:name||objName3New(type)},extra||{}); so.uf.push(f); const M=solidPts().map;
  if(type!=='SF3'&&type!=='PR3'&&type!=='SEC3'&&!objG(f.id,M)){ so.uf.pop(); return type==='L3'&&how==='pp'?'Hai mặt phẳng song song (hoặc trùng nhau) nên không có giao tuyến.':type==='C3'&&how==='sp'?'Mặt phẳng không cắt mặt cầu.':'Không dựng được với các đối tượng đã chọn.'; }
  if(type==='SEC3'&&!secPts3(f,M)){ so.uf.pop(); return 'Mặt phẳng không cắt khối.'; }
  so.pick=f.id; so.res='<span>'+(descExt3(f,M)||'')+'</span>'; return ''; }
function addGx3(how,args,extra,name){ const u=Object.assign({id:nid('u'),name:name||solidName(),t:'gx',how:how,args:args},extra||{}); const M=solidPts().map; const p=gxPoint(u,M);
  if(!p) return how==='int'?'Không có giao điểm.':'Không dựng được điểm.'; u.ids=flatIds3(args); so.up.push(u); so.pick=u.id; so.res='<span>Đã dựng điểm <b>'+esc(u.name)+'</b>'+c3(p)+'.</span>'; return ''; }
function secPts3(f,M){ const F=GG3(f.args[0],M); if(!F||F.k!==2) return null; if(f.sol){ const sol=so.uf.find(x=>x.id===f.sol), S=sol&&solidOf3(sol); if(!S) return null; const V=S.ids.map(i=>M[i]&&M[i].p); if(V.some(p=>!p)) return null; return sectionSolid3(F,V,S.E); } const r=sectionOf(F.ps); if(!r) return null; if(r.circle){ const P=r.pts; P.circle=r.circle; return P; } return r.pts; }
const flatIds3=a=>Array.isArray(a)?a.reduce((r,x)=>r.concat(flatIds3(x)),[]):[a];
const spec3=x=>x.o?x.o:x.ids.length===1?x.ids[0]:x.ids.slice(0,x.ids.length>=3?3:2);
const kind3=x=>{ const g=GG3(spec3(x),solidPts().map); return g?g.k:-1; };
/* ảnh của một danh sách điểm qua phép biến hình; giữ cả đa giác nếu các điểm là đỉnh một đa giác đã có */
function xformPts3(ptIds,how,ref,extra){ const M=solidPts().map, made=[];
  for(const p of ptIds){ const base=M[p].name, prime=base+'′', nm=usedNames().has(prime.toUpperCase())?solidName():prime; const e=addGx3(how,[p].concat(ref),extra,nm); if(e) return e; made.push(so.up[so.up.length-1].id); }
  const poly=so.uf.find(f=>f.type==='poly'&&f.ids.length===ptIds.length&&ptIds.every(i=>f.ids.indexOf(i)>=0)); if(poly&&made.length>=3) so.uf.push({id:nid('f'),type:'poly',ids:poly.ids.map(i=>made[ptIds.indexOf(i)])});
  so.res='<span>Đã dựng '+made.length+' điểm ảnh.</span>'; return ''; }
function prism3(baseIds,topSpec){ const M=solidPts().map; if(baseIds.length<3) return 'Lăng trụ cần đáy có ít nhất ba đỉnh.'; const top=[];
  for(let i=0;i<baseIds.length;i++){ const p=baseIds[i], prime=M[p].name+'′', nm=usedNames().has(prime.toUpperCase())?solidName():prime;
    if(topSpec.k!=null){ const e=addGx3('trn',[p,baseIds.slice(0,3)],{k:topSpec.k},nm); if(e) return e; top.push(so.up[so.up.length-1].id); }
    else if(i===0) top.push(topSpec.id); else { const e=addGx3('tr',[p,baseIds[0],topSpec.id],null,nm); if(e) return e; top.push(so.up[so.up.length-1].id); } }
  const f={id:nid('f'),type:'PR3',ids:baseIds.concat(top),nb:baseIds.length,n:objName3New('PR3')}; so.uf.push(f); so.pick=f.id; so.res='<span>'+descExt3(f,solidPts().map)+'</span>'; return ''; }
/* thiết diện của một khối tự dựng (hình chóp, lăng trụ) với mặt phẳng */
function sectionSolid3(F,V,E){ const u=unit3(F.n), d0=V3.dot(u,F.a), sd=V.map(v=>V3.dot(u,v)-d0), P=[], push=p=>{ if(!P.some(q=>dist3(p,q)<1e-7)) P.push(p); };
  V.forEach((v,i)=>{ if(Math.abs(sd[i])<1e-9) push(v); }); E.forEach(e=>{ const a=sd[e[0]], b=sd[e[1]]; if((a>1e-9&&b<-1e-9)||(a<-1e-9&&b>1e-9)) push(lerp3(V[e[0]],V[e[1]],a/(a-b))); });
  if(P.length<3) return null; const g=[0,1,2].map(k=>P.reduce((s,p)=>s+p[k],0)/P.length), e1=unit3(V3.sub(P[0],g)), e2=V3.cross(u,e1);
  P.sort((p,q)=>{ const a=V3.sub(p,g), b=V3.sub(q,g); return Math.atan2(V3.dot(a,e2),V3.dot(a,e1))-Math.atan2(V3.dot(b,e2),V3.dot(b,e1)); }); return P; }
function solidOf3(f){ if(f.type==='pyr'){ const n=f.ids.length-1, E=[]; for(let i=0;i<n;i++){ E.push([1+i,1+(i+1)%n]); E.push([0,1+i]); } return {ids:f.ids,E:E}; }
  if(f.type==='PR3'){ const n=f.nb, E=[]; for(let i=0;i<n;i++){ const j=(i+1)%n; E.push([i,j],[n+i,n+j],[i,n+i]); } return {ids:f.ids,E:E}; } return null; }

/* ----- công cụ bấm điểm ----- */
Object.assign(ST,{
  perpPl:{g:'ln',n:'Đường vuông góc với mặt phẳng',k:4,h:'Bấm điểm mà đường thẳng đi qua, rồi ba điểm của mặt phẳng.',ic:'F M2 18l6-5h14l-6 5z;L 12 3 12 21;p 12 6'},
  parLn:{g:'ln',n:'Đường song song',k:3,h:'Bấm điểm mà đường thẳng đi qua, rồi hai điểm của đường thẳng cho trước.',ic:'l 3 14 17 4;L 7 20 21 10;p 14 15'},
  vec:{g:'ln',n:'Vectơ',k:2,h:'Bấm điểm đầu, rồi điểm cuối.',ic:'l 5 18 19 6;d M19 6l-6.5 1.6M19 6l-1.6 6.5;p 5 18'},
  ppL:{g:'ln',n:'Giao tuyến hai mặt phẳng',k:6,h:'Bấm ba điểm của mặt phẳng thứ nhất, rồi ba điểm của mặt phẳng thứ hai.',ic:'F M2 19l6-5h14l-6 5z;F M8 14L10 3h12l-2 11z;L 4 17 20 15'},
  parPl:{g:'fc',n:'Mặt phẳng song song',k:4,h:'Bấm điểm mà mặt phẳng đi qua, rồi ba điểm của mặt phẳng cho trước.',ic:'F M2 20l6-4h14l-6 4z;F M2 10l6-4h14l-6 4z;p 9 8'},
  perpLn:{g:'fc',n:'Mặt phẳng vuông góc với đường thẳng',k:3,h:'Bấm điểm mà mặt phẳng đi qua, rồi hai điểm của đường thẳng.',ic:'F M2 16l6-5h14l-6 5z;L 12 2 12 22;p 12 13'},
  bisP:{g:'fc',n:'Mặt phẳng trung trực',k:2,h:'Bấm hai đầu mút của đoạn thẳng.',ic:'l 3 12 21 12;p 3 12;p 21 12;F M9 4l6 0v16l-6 0z'},
  sph4:{g:'fc',n:'Mặt cầu qua 4 điểm',k:4,h:'Bấm bốn điểm không đồng phẳng.',ic:'c 12 12 8;p 6 8;p 18 9;p 9 18;p 15 15'},
  circ3:{g:'fc',n:'Đường tròn qua 3 điểm',k:3,h:'Bấm ba điểm không thẳng hàng.',ic:'c 12 12 8;p 5.1 8;p 18.9 8;p 12 20'},
  prism:{g:'fc',n:'Lăng trụ từ đa giác',multi:4,h:'Bấm lần lượt các đỉnh đáy, điểm cuối cùng là đỉnh trên tương ứng với đỉnh đáy đầu tiên, rồi bấm Hoàn tất.',ic:'d M4 9h11v11H4z;d M4 9l5-5h11l-5 5M15 20l5-5V4'},
  reflO:{g:'tf',n:'Đối xứng qua điểm',k:2,h:'Bấm điểm cần lấy đối xứng, rồi tâm đối xứng.',ic:'D M5 17L19 7;p 5 17;P 19 7;p 12 12'},
  reflL:{g:'tf',n:'Đối xứng qua đường thẳng',k:3,h:'Bấm điểm cần lấy đối xứng, rồi hai điểm của trục.',ic:'D M12 2v20;p 6 12;P 18 12'},
  reflP:{g:'tf',n:'Đối xứng qua mặt phẳng',k:4,h:'Bấm điểm cần lấy đối xứng, rồi ba điểm của mặt phẳng.',ic:'F M2 14l6-5h14l-6 5z;p 12 4;P 12 20'},
  trV:{g:'tf',n:'Tịnh tiến theo vectơ',k:3,h:'Bấm điểm cần tịnh tiến, rồi điểm đầu và điểm cuối của vectơ.',ic:'L 16 6 21 6;L 21 6 21 11;p 5 15;P 13 15;D M5 15l8 0'}
});
GROUPS3.splice(3,0,['tf','Biến hình']);
function applyExt3(tool,ids,name){
  const M=solidPts().map; if(!ST[tool]||!ST[tool].ic||['perpPl','parLn','vec','ppL','parPl','perpLn','bisP','sph4','circ3','prism','reflO','reflL','reflP','trV'].indexOf(tool)<0) return undefined;
  if(ids.some(i=>!M[i])) return 'Có điểm chưa xác định.'; so.res='';
  const q=(i,j)=>ids.slice(i,j);
  if(tool==='perpPl') return noCol(q(1,4).map(i=>M[i].p))?addObj3('L3','perp',[ids[0],q(1,4)]):'Ba điểm của mặt phẳng thẳng hàng.';
  if(tool==='parLn') return addObj3('L3','par',[ids[0],q(1,3)]);
  if(tool==='vec') return addObj3('V3','ab',[ids[0],ids[1]]);
  if(tool==='ppL') return addObj3('L3','pp',[q(0,3),q(3,6)]);
  if(tool==='parPl') return noCol(q(1,4).map(i=>M[i].p))?addObj3('F3','par',[ids[0],q(1,4)]):'Ba điểm của mặt phẳng thẳng hàng.';
  if(tool==='perpLn') return addObj3('F3','perp',[ids[0],q(1,3)]);
  if(tool==='bisP') return addObj3('F3','bis',[ids[0],ids[1]]);
  if(tool==='sph4') return addObj3('S3','4p',ids.slice(0,4));
  if(tool==='circ3') return addObj3('C3','3p',ids.slice(0,3));
  if(tool==='prism'){ const u=ids.filter((x,i)=>ids.indexOf(x)===i); return u.length<4?'Cần ít nhất ba đỉnh đáy và một đỉnh trên.':prism3(u.slice(0,-1),{id:u[u.length-1]}); }
  if(tool==='reflO') return xformPts3([ids[0]],'refl',[ids[1]]);
  if(tool==='reflL') return xformPts3([ids[0]],'refl',[q(1,3)]);
  if(tool==='reflP') return xformPts3([ids[0]],'refl',[q(1,4)]);
  if(tool==='trV') return xformPts3([ids[0]],'tr',[ids[1],ids[2]]);
}

/* ----- nhập phương trình, vectơ ----- */
function f3Of(expr,vars){ return compileF(parse(String(expr),{keep:vars}),vars); }
function quadOf3(F){ const f=(x,y,z)=>Number(F([x,y,z])), f0=f(0,0,0), c={};
  c.xx=(f(1,0,0)+f(-1,0,0)-2*f0)/2; c.yy=(f(0,1,0)+f(0,-1,0)-2*f0)/2; c.zz=(f(0,0,1)+f(0,0,-1)-2*f0)/2;
  c.x=(f(1,0,0)-f(-1,0,0))/2; c.y=(f(0,1,0)-f(0,-1,0))/2; c.z=(f(0,0,1)-f(0,0,-1))/2;
  c.xy=f(1,1,0)-f(1,0,0)-f(0,1,0)+f0; c.xz=f(1,0,1)-f(1,0,0)-f(0,0,1)+f0; c.yz=f(0,1,1)-f(0,1,0)-f(0,0,1)+f0; c.k=f0;
  const q=(x,y,z)=>c.xx*x*x+c.yy*y*y+c.zz*z*z+c.xy*x*y+c.xz*x*z+c.yz*y*z+c.x*x+c.y*y+c.z*z+c.k;
  for(const p of [[.37,1.9,-.6],[-2.3,.7,1.4],[3.1,-1.4,.2],[-1.7,-2.9,2.6]]){ const a=f(...p), b=q(...p); if(!(Math.abs(a-b)<=1e-7*(1+Math.abs(a)))) return null; } return c; }
function tryEq3(s){
  let m, name='', body=s.trim();
  // vectơ: tên viết thường = (a; b; c)
  if((m=body.match(/^([a-z][0-9₀-₉]*)\s*=\s*\(([^()]*)\)$/))&&!findCmd(m[1])){ const v=coordsOf(m[2]); if(!v) throw new Error('Vectơ cần ba tọa độ, ví dụ u = (1; 2; 3).'); const n=m[1]; if(so.uf.some(f=>f.n===n)) throw new Error('Tên “'+n+'” đã được dùng.'); const e=addObj3('V3','eq',[],{v:v},n); if(e) throw new Error(e); return true; }
  if((m=body.match(/^\(?\s*([A-Za-zα-ωΔ][A-Za-z0-9₀-₉′']{0,3})\s*\)?\s*:\s*(.+)$/))&&!/^[xyz]$/.test(m[1])){ name=m[1].replace(/'/g,'′'); body=m[2].trim(); }
  if(name&&so.uf.some(f=>f.n===name)) throw new Error('Tên “'+name+'” đã được dùng.');
  // mặt z = f(x, y)
  if((m=body.match(/^z\s*=\s*(.+)$/))&&!/[=]/.test(m[1])&&(()=>{ try{ const g=f3Of(m[1].replace(/−/g,'-'),['x','y']), c=quadOf3(v=>v[2]-Number(g([v[0],v[1]]))); return !c||Math.abs(c.xx)+Math.abs(c.yy)+Math.abs(c.xy)+Math.abs(c.xz)+Math.abs(c.yz)>1e-10; }catch(e){ return true; } })()){ const fn=sfFn3(m[1]); if(!fn||!isFinite(fn(0.37,0.61))&&!isFinite(fn(1,1))) throw new Error('Không đọc được hàm z = f(x, y).'); const e=addObj3('SF3','eq',[],{e:m[1].trim()},name||undefined); if(e) throw new Error(e); return true; }
  // đường thẳng tham số dạng vectơ: (x; y; z) = (1; 2; 3) + t(1; 0; −1)
  if((m=body.match(/^\(\s*x\s*[;,]\s*y\s*[;,]\s*z\s*\)\s*=\s*\(([^()]*)\)\s*\+\s*t\s*\*?\s*\(([^()]*)\)$/i))){ const p=coordsOf(m[1]), u=coordsOf(m[2]); if(!p||!u||tiny3(u)) throw new Error('Cú pháp: (x; y; z) = (1; 2; 3) + t(1; 0; −1).'); const e=addObj3('L3','eq',[],{p:p,u:u},name||undefined); if(e) throw new Error(e); return true; }
  // đường thẳng tham số: x = 1 + t, y = 2 − t, z = 3t
  if(/^x\s*=/.test(body)&&/[,;]\s*y\s*=/.test(body)&&/[,;]\s*z\s*=/.test(body)){ const parts=body.split(/[,;]\s*(?=[xyz]\s*=)/).map(t=>t.split('=')[1]); if(parts.length!==3) throw new Error('Cú pháp: x = 1 + t, y = 2 − t, z = 3t.');
    const fs=parts.map(t=>f3Of(t.replace(/−/g,'-'),['t'])), p=fs.map(f=>Number(f([0]))), u=fs.map((f,i)=>Number(f([1]))-p[i]); if(fs.some((f,i)=>Math.abs(Number(f([2.5]))-(p[i]+2.5*u[i]))>1e-9)) throw new Error('Phương trình tham số phải bậc nhất theo t.'); if(tiny3(u)) throw new Error('Vectơ chỉ phương bằng 0.');
    const e=addObj3('L3','eq',[],{p:p,u:u},name||undefined); if(e) throw new Error(e); return true; }
  const eqs=body.split('=');
  // đường thẳng chính tắc: (x−1)/2 = (y+1)/1 = (z−3)/(−1)
  if(eqs.length===3&&/x/.test(eqs[0])&&/y/.test(eqs[1])&&/z/.test(eqs[2])){ const p=[], u=[]; ['x','y','z'].forEach((v,i)=>{ const g=f3Of(eqs[i].replace(/−/g,'-'),[v]), g0=Number(g([0])), g1=Number(g([1])); const ui=1/(g1-g0); u.push(ui); p.push(-g0*ui); if(Math.abs(Number(g([3]))-(g0+3*(g1-g0)))>1e-9) throw new Error('Phương trình chính tắc chưa đúng dạng.'); });
    if(!u.every(isFinite)) throw new Error('Phương trình chính tắc chưa đúng dạng.'); const e=addObj3('L3','eq',[],{p:p,u:u},name||undefined); if(e) throw new Error(e); return true; }
  if(eqs.length!==2||!/[xyz]/.test(body)||(body.match(/[A-Za-z]{2,}\s*\(/g)||[]).some(w=>findCmd(w.replace(/\s*\($/,'')))) return false;
  let F; try{ const a=f3Of(eqs[0].replace(/−/g,'-'),['x','y','z']), b=f3Of(eqs[1].replace(/−/g,'-'),['x','y','z']); F=v=>Number(a(v))-Number(b(v)); }catch(er){ return false; }
  const c=quadOf3(F); if(!c) throw new Error('Chỉ nhận phương trình mặt phẳng (bậc nhất) hoặc mặt cầu.');
  const z=v=>Math.abs(v)<1e-10;
  if(z(c.xx)&&z(c.yy)&&z(c.zz)&&z(c.xy)&&z(c.xz)&&z(c.yz)){ if(z(c.x)&&z(c.y)&&z(c.z)) throw new Error('Phương trình không chứa x, y, z.'); const e=addObj3('F3','eq',[],{nv:[c.x,c.y,c.z],d:c.k},name||undefined); if(e) throw new Error(e); return true; }
  if(z(c.xy)&&z(c.xz)&&z(c.yz)&&Math.abs(c.xx-c.yy)<1e-10&&Math.abs(c.xx-c.zz)<1e-10){ const A=c.xx, ctr=[-c.x/(2*A),-c.y/(2*A),-c.z/(2*A)], r2=V3.dot(ctr,ctr)-c.k/A; if(!(r2>0)) throw new Error('Phương trình này không phải mặt cầu (bán kính bình phương không dương).'); const e=addObj3('S3','eq',[],{c:ctr,r:Math.sqrt(r2)},name||undefined); if(e) throw new Error(e); return true; }
  throw new Error('Chỉ nhận phương trình mặt phẳng hoặc mặt cầu (các hệ số x², y², z² bằng nhau, không có tích xy, yz, zx).');
}

/* ----- lệnh mới và lệnh mở rộng ----- */
const isPt3=x=>x.ids&&!x.o&&x.ids.length===1;
const ptList3=x=>x.ids&&!x.o?x.ids:null;
const need3=(ok,msg)=>{ if(!ok) throw new Error(msg); };
const SC3=[
  [['DuongVuongGoc','PerpendicularLine'],'DuongVuongGoc(A, (P))','Đường thẳng qua A vuông góc với mặt phẳng (P); DuongVuongGoc(A, d): qua A, vuông góc và cắt d.',(a,n)=>{ need3(a.length===2&&isPt3(a[0]),'Cú pháp: DuongVuongGoc(A, (P)) hoặc DuongVuongGoc(A, d).'); const k=kind3(a[1]); need3(k===1||k===2,'Đối số thứ hai là mặt phẳng hoặc đường thẳng.'); return addObj3('L3',k===2?'perp':'perpL',[a[0].ids[0],spec3(a[1])],null,n); }],
  [['DuongSongSong','ParallelLine'],'DuongSongSong(A, d)','Đường thẳng qua A song song với đường thẳng d (hoặc cùng phương với vectơ u).',(a,n)=>{ need3(a.length===2&&isPt3(a[0])&&kind3(a[1])===1,'Cú pháp: DuongSongSong(A, d).'); return addObj3('L3','par',[a[0].ids[0],spec3(a[1])],null,n); }],
  [['MatPhangVuongGoc','PerpendicularPlane'],'MatPhangVuongGoc(A, d)','Mặt phẳng qua A vuông góc với đường thẳng d (hoặc nhận vectơ u làm vectơ pháp tuyến).',(a,n)=>{ need3(a.length===2&&isPt3(a[0])&&kind3(a[1])===1,'Cú pháp: MatPhangVuongGoc(A, d) hoặc MatPhangVuongGoc(A, u).'); return addObj3('F3','perp',[a[0].ids[0],spec3(a[1])],null,n); }],
  [['MatPhangSongSong','ParallelPlane'],'MatPhangSongSong(A, (P))','Mặt phẳng qua A song song với mặt phẳng (P).',(a,n)=>{ need3(a.length===2&&isPt3(a[0])&&kind3(a[1])===2,'Cú pháp: MatPhangSongSong(A, (P)).'); return addObj3('F3','par',[a[0].ids[0],spec3(a[1])],null,n); }],
  [['MatPhangTrungTruc','PlaneBisector'],'MatPhangTrungTruc(A, B)','Mặt phẳng trung trực của đoạn AB.',(a,n)=>{ const p=flat3(a); need3(p.length===2,'Cú pháp: MatPhangTrungTruc(A, B).'); return addObj3('F3','bis',p,null,n); }],
  [['TiepDien','TangentPlane'],'TiepDien((S), A)','Tiếp diện của mặt cầu (S) tại điểm A nằm trên mặt cầu.',(a,n)=>{ const S=a.length===2?a[0].o:null, g=S?GG3(S,solidPts().map):null; need3(g&&g.k===3&&isPt3(a[1]),'Cú pháp: TiepDien((S), A).'); return addObj3('F3','tan',[S,a[1].ids[0]],null,n); }],
  [['GiaoTuyen','IntersectPath'],'GiaoTuyen((P), (Q))','Giao tuyến của hai mặt phẳng; GiaoTuyen((S), (P)): đường tròn giao của mặt cầu và mặt phẳng.',(a,n)=>{ need3(a.length===2,'Cú pháp: GiaoTuyen((P), (Q)) hoặc GiaoTuyen((S), (P)).'); const M=solidPts().map, g=a.map(x=>GG3(spec3(x),M)); need3(g.every(Boolean),'Đối tượng chưa xác định.');
    if(g[0].k===2&&g[1].k===2) return addObj3('L3','pp',[spec3(a[0]),spec3(a[1])],null,n); const s=g[0].k===3?0:g[1].k===3?1:-1; need3(s>=0&&g[1-s].k===2,'Cần hai mặt phẳng, hoặc một mặt cầu và một mặt phẳng.'); return addObj3('C3','sp',[spec3(a[s]),spec3(a[1-s])],null,n); }],
  [['DoiXung','Reflect'],'DoiXung(A, (P))','Ảnh của điểm (hoặc nhiều điểm ABC…) qua phép đối xứng tâm O, đối xứng trục d, đối xứng qua mặt phẳng (P).',(a,n)=>{ need3(a.length===2&&ptList3(a[0]),'Cú pháp: DoiXung(A, O), DoiXung(A, d), DoiXung(ABC, (P)).'); const k=kind3(a[1]); need3(k>=0&&k<=2,'Đối số thứ hai là điểm, đường thẳng hoặc mặt phẳng.'); if(a[0].ids.length===1&&n){ return addGx3('refl',[a[0].ids[0],spec3(a[1])],null,n); } return xformPts3(a[0].ids,'refl',[spec3(a[1])]); }],
  [['TinhTien','Translate'],'TinhTien(A, u)','Ảnh của điểm (hoặc ABC…) qua phép tịnh tiến theo vectơ u, hoặc theo vectơ AB: TinhTien(M, A, B).',(a,n)=>{ need3(a.length>=2&&ptList3(a[0]),'Cú pháp: TinhTien(A, u) hoặc TinhTien(M, A, B).'); const ref=a.length===3?[a[1].ids[0],a[2].ids[0]]:[spec3(a[1])]; if(a.length===2) need3(kind3(a[1])===1,'Đối số thứ hai là vectơ (hoặc đường thẳng có hướng).'); if(a[0].ids.length===1&&n) return addGx3('tr',[a[0].ids[0]].concat(ref),null,n); return xformPts3(a[0].ids,'tr',ref); }],
  [['Quay','Rotate'],'Quay(A, d, 90)','Ảnh của điểm (hoặc ABC…) qua phép quay quanh đường thẳng d một góc (độ), theo quy tắc bàn tay phải với hướng của d.',(a,n)=>{ need3(a.length===3&&ptList3(a[0])&&kind3(a[1])===1&&a[2].num!=null,'Cú pháp: Quay(A, d, góc).'); if(a[0].ids.length===1&&n) return addGx3('rot',[a[0].ids[0],spec3(a[1])],{ang:a[2].num},n); return xformPts3(a[0].ids,'rot',[spec3(a[1])],{ang:a[2].num}); }],
  [['Vecto','Vector'],'Vecto(A, B)','Vectơ AB (vẽ mũi tên); vectơ theo tọa độ gõ u = (1; 2; 3).',(a,n)=>{ const p=flat3(a); need3(p.length===2,'Cú pháp: Vecto(A, B).'); return addObj3('V3','ab',p,null,n&&n.toLowerCase()); }],
  [['TichCoHuong','Cross'],'TichCoHuong(u, v)','Tích có hướng của hai vectơ (hoặc hai đường thẳng theo vectơ chỉ phương).',(a,n)=>{ need3(a.length===2&&a.every(x=>kind3(x)>=1),'Cú pháp: TichCoHuong(u, v).'); return addObj3('V3','cross',[spec3(a[0]),spec3(a[1])],null,n&&n.toLowerCase()); }],
  [['TichVoHuong','Dot'],'TichVoHuong(u, v)','Tích vô hướng của hai vectơ.',a=>{ need3(a.length===2&&a.every(x=>kind3(x)>=1),'Cú pháp: TichVoHuong(u, v).'); return addMeasure('dot',[spec3(a[0])].flat(),[spec3(a[1])].flat()); }],
  [['VectoPhapTuyen','NormalVector'],'VectoPhapTuyen((P))','Vectơ pháp tuyến của mặt phẳng.',(a,n)=>{ need3(a.length===1&&kind3(a[0])===2,'Cú pháp: VectoPhapTuyen((P)).'); return addObj3('V3','nrm',[spec3(a[0])],null,n&&n.toLowerCase()); }],
  [['MatCauDuongKinh','SphereDiameter'],'MatCauDuongKinh(A, B)','Mặt cầu đường kính AB.',(a,n)=>{ const p=flat3(a); need3(p.length===2,'Cú pháp: MatCauDuongKinh(A, B).'); return addObj3('S3','diam',p,null,n); }],
  [['DuongTron','Circle'],'DuongTron(A, B, C)','Đường tròn qua ba điểm; DuongTron((S), (P)): giao của mặt cầu và mặt phẳng.',(a,n)=>{ if(a.length===2) return SC3.find(c=>c[0][0]==='GiaoTuyen')[3](a,n); const p=flat3(a); need3(p.length===3,'Cú pháp: DuongTron(A, B, C).'); return addObj3('C3','3p',p,null,n); }],
  [['HinhTru','Cylinder'],'HinhTru(A, B, r)','Hình trụ có trục AB (tâm hai đáy) và bán kính đáy r.',(a,n)=>{ need3(a.length===3&&isPt3(a[0])&&isPt3(a[1])&&a[2].num>0,'Cú pháp: HinhTru(A, B, r).'); return addObj3('CY3','ab',[a[0].ids[0],a[1].ids[0]],{r:a[2].num},n); }],
  [['HinhNon','Cone'],'HinhNon(A, B, r)','Hình nón có tâm đáy A, đỉnh B, bán kính đáy r.',(a,n)=>{ need3(a.length===3&&isPt3(a[0])&&isPt3(a[1])&&a[2].num>0,'Cú pháp: HinhNon(A, B, r).'); return addObj3('CO3','ab',[a[0].ids[0],a[1].ids[0]],{r:a[2].num},n); }],
  [['LangTru','Prism'],'LangTru(ABC, A′)','Lăng trụ có đáy ABC… và đỉnh trên A′ (ứng với A); LangTru(ABC, h): lăng trụ đứng chiều cao h.',a=>{ need3(a.length===2&&ptList3(a[0])&&a[0].ids.length>=3,'Cú pháp: LangTru(ABC, A′) hoặc LangTru(ABC, h).'); if(a[1].num!=null) return prism3(a[0].ids,{k:a[1].num}); need3(isPt3(a[1]),'Đối số thứ hai là đỉnh trên hoặc chiều cao.'); return prism3(a[0].ids,{id:a[1].ids[0]}); }],
  [['ViTriTuongDoi','Relation'],'ViTriTuongDoi(d, (P))','Vị trí tương đối của hai đối tượng: điểm, đường thẳng, mặt phẳng, mặt cầu.',a=>{ need3(a.length===2,'Cú pháp: ViTriTuongDoi(X, Y).'); return addMeasure('rel',[spec3(a[0])].flat(),[spec3(a[1])].flat()); }],
  [['Tam','Center'],'Tam((S))','Tâm của mặt cầu hoặc đường tròn.',(a,n)=>{ need3(a.length===1&&a[0].o,'Cú pháp: Tam((S)).'); return addGx3('cen',[a[0].o],null,n); }],
  [['KhaiTrien','Net'],'KhaiTrien()','Bật, tắt hình khai triển của khối ban đầu.',()=>{ const c=$('#solidNetChk'); c.checked=!c.checked; netDraw3(); so.pick=null; so.msg=c.checked?'Đã bật hình khai triển.':'Đã tắt hình khai triển.'; return ''; }]
];
const OBJCMD3=['DuongVuongGoc','DuongSongSong','MatPhangVuongGoc','MatPhangSongSong','MatPhangTrungTruc','TiepDien','GiaoTuyen','Vecto','TichCoHuong','VectoPhapTuyen','MatCauDuongKinh','DuongTron','HinhTru','HinhNon','MatPhang','DuongThang','MatCau','ThietDien'];
SC3.forEach(c=>SC.push(c));
function objNameOk3(n){ if(!n) return ''; n=String(n).trim().replace(/['’`]/g,'′'); if(!/^[A-Za-zα-ωΔ][A-Za-z0-9₀-₉′]{0,3}$/.test(n)) throw new Error('Tên đối tượng là một chữ cái (có thể kèm số), ví dụ (P), d, u.'); if(so.uf.some(f=>f.n===n)) throw new Error('Tên “'+n+'” đã được dùng.'); return n; }
/* số đo mới: tích vô hướng, vị trí tương đối; chú thích điểm dựng từ đối tượng */
const mText3Old=mText3; mText3=function(o,M,r){ if(o.t==='dot') return r?'Tích vô hướng '+argName(o.A,M)+' · '+argName(o.B,M)+' = <b>'+fe(r.v)+'</b>':'Số đo không xác định'; if(o.t==='rel') return r?'Vị trí tương đối của '+argName(o.A,M)+' và '+argName(o.B,M)+': <b>'+esc(r.txt)+'</b>':'Số đo không xác định'; return mText3Old(o,M,r); };
const ptNoteOld=ptNote; ptNote=function(u,M){ return u.t==='gx'?gxNote3(u,M):ptNoteOld(u,M); };
/* mở rộng các lệnh cũ để nhận đối tượng theo tên */
(function(){
  const C=k=>SC.find(c=>c[0][0]===k);
  const gd=C('GiaoDiem'), old=gd[3]; gd[2]='Giao điểm của đường thẳng với mặt phẳng, của hai đường thẳng, hoặc của đường thẳng với mặt cầu (hai điểm): GiaoDiem(d, (P)), GiaoDiem(AB, (S)).';
  gd[3]=(a,n)=>{ if(a.length===2&&(a[0].o||a[1].o)){ const g=a.map(x=>kind3(x)), M=solidPts().map; const sp=a.map(spec3); const k3=a.map(x=>GG3(spec3(x),M)); const si=k3.findIndex(x=>x&&x.k===3);
      if(si>=0){ const L=k3[1-si]; need3(L&&L.k===1,'Giao với mặt cầu: đối số còn lại là đường thẳng.'); const pts=lineSph3(L,k3[si]); need3(pts.length,'Đường thẳng không cắt mặt cầu.'); for(let i=0;i<pts.length;i++){ const e=addGx3('int',[sp[1-si],sp[si]],{k:i},i===0?n:''); if(e) return e; } so.res='<span>Đã dựng '+pts.length+' giao điểm.</span>'; return ''; }
      need3(g.every(k=>k>=1),'Giao điểm cần đường thẳng và mặt phẳng (hoặc hai đường thẳng).'); return addGx3('int',sp,null,n); } return old(a,n); };
  const hc=C('HinhChieu'), oldh=hc[3]; hc[3]=(a,n)=>{ if(a.length===2&&a[1].o){ need3(isPt3(a[0]),'Cú pháp: HinhChieu(A, (P)).'); return addGx3('proj',[a[0].ids[0],a[1].o],null,n); } return oldh(a,n); };
  const mp=C('MatPhang'), oldm=mp[3]; mp[2]='Mặt phẳng qua ba điểm; MatPhang(A, d): chứa điểm và đường thẳng; MatPhang(d, d′): chứa hai đường thẳng; nhập phương trình: (P): x + 2y − z + 3 = 0.';
  mp[3]=(a,n)=>{ if(a.length===2&&(a[0].o||a[1].o||a.some(x=>x.ids&&x.ids.length===2))){ const k=a.map(kind3); if(k[0]===0&&k[1]===1) return addObj3('F3','ptL',[a[0].ids[0],spec3(a[1])],null,n); if(k[0]===1&&k[1]===0) return addObj3('F3','ptL',[a[1].ids[0],spec3(a[0])],null,n); if(k[0]===1&&k[1]===1) return addObj3('F3','LL',[spec3(a[0]),spec3(a[1])],null,n); }
    if(n&&!a.some(x=>x.o)){ const p=flat3(a); if(p.length===3) return addObj3('F3','LL',[[p[0],p[1]],[p[0],p[2]]],null,n); } return oldm(a); };
  const dt=C('DuongThang'), oldd=dt[3]; dt[2]='Đường thẳng qua hai điểm; DuongThang(A, u): qua A, vectơ chỉ phương u; nhập phương trình: d: x = 1 + t, y = 2 − t, z = 3t.';
  dt[3]=(a,n)=>{ if(a.length===2&&isPt3(a[0])&&a[1].o) return addObj3('L3','par',[a[0].ids[0],a[1].o],null,n); if(n){ const p=flat3(a); if(p.length===2) return addObj3('L3','par',[p[0],[p[0],p[1]]],null,n); } return oldd(a); };
  const mc=C('MatCau'), oldc=mc[3]; mc[1]='MatCau(I, R)'; mc[2]='Mặt cầu tâm I, bán kính R; MatCau(I, A): qua A; MatCau(I, (P)): tiếp xúc mặt phẳng; MatCau(A, B, C, D): qua bốn điểm; nhập phương trình (S): (x − 1)^2 + y^2 + z^2 = 9.';
  mc[3]=(a,n)=>{ const p=flat3(a); if(a.length===4||(a.length===1&&p.length===4)) return addObj3('S3','4p',p,null,n); if(a.length===2&&isPt3(a[0])&&a[1].o&&kind3(a[1])===2) return addObj3('S3','tanP',[a[0].ids[0],a[1].o],null,n); return oldc(a); };
  const td=C('ThietDien'), oldt=td[3]; td[1]='ThietDien(M, N, P)'; td[2]='Thiết diện của khối ban đầu với mặt phẳng (MNP) hoặc (P); ThietDien(MNP, S.ABCD): thiết diện của hình chóp, lăng trụ tự dựng.';
  td[3]=(a,n)=>{ const M=solidPts().map; let plane=null, solid=null;
    if(a.length===2){ const ids=a[1].ids, f=so.uf.find(x=>(x.type==='pyr'||x.type==='PR3')&&ids&&x.ids.length===ids.length&&ids.every(i=>x.ids.indexOf(i)>=0))||(a[1].o&&so.uf.find(x=>x.id===a[1].o&&x.type==='PR3')); if(f){ solid=f; plane=spec3(a[0]); } }
    if(a.length===1&&a[0].o){ plane=a[0].o; }
    if(!plane&&!solid) return oldt(a);
    const F=GG3(plane,M); need3(F&&F.k===2,'Cần một mặt phẳng.');
    if(solid) return addObj3('SEC3','sol',[plane],{sol:solid.id},n);
    need3(so.m.V.length,'Cần có khối ban đầu để lấy thiết diện.'); return addObj3('SEC3','base',[plane],null,n); };
  const ms=SC.find(c=>c[0][0]==='KhoangCach'); ms[2]='Khoảng cách giữa điểm, đường thẳng (AB hoặc d), mặt phẳng ((ABC) hoặc (P)), mặt cầu ((S)): mọi cặp.';
})();
function dragPoint3(p0,dx,dy,vert){ const k=so.k, cy=Math.cos(so.yaw), sy=Math.sin(so.yaw), cp=Math.cos(so.pitch), sp=Math.sin(so.pitch), step=$('#solidGrid').checked?0.5:0.1, rd=v=>Math.round(v/step)*step;
  if(vert||Math.abs(sp)<0.15){ const dz=-dy/(k*(Math.abs(cp)<0.05?0.05:cp)); return [p0[0],p0[1],+rd(p0[2]+dz).toFixed(6)]; }
  const x1=dx/k, y1=-dy/(k*sp), wx=x1*cy+y1*sy, wy=-x1*sy+y1*cy; return [+rd(p0[0]+wx).toFixed(6),+rd(p0[1]+wy).toFixed(6),p0[2]]; }

/* ----- hình khai triển của khối ban đầu ----- */
function netDraw3(){
  const box=$('#solidNetBox'), on=$('#solidNetChk')&&$('#solidNetChk').checked, info=$('#solidNetInfo'), dl=box&&box.nextElementSibling&&box.nextElementSibling.classList.contains('dlrow')?box.nextElementSibling:null;
  if(!box) return; box.hidden=!on; if(dl) dl.hidden=!on; info.hidden=!on; if(!on) return;
  const m=so.m, def=SOL[so.kind], W=640, H=460, svg=$('#solidNet'); let polys=[], labels=[], area=0, note='';
  if(m.sphere){ svg.innerHTML='<rect class="cbg" x="0" y="0" width="640" height="460"/>'+cText(320,230,'Mặt cầu không khai triển được thành hình phẳng.','cl'); info.textContent=''; return; }
  if(!m.V.length){ svg.innerHTML='<rect class="cbg" x="0" y="0" width="640" height="460"/>'+cText(320,230,'Chưa có khối ban đầu để khai triển.','cl'); info.textContent=''; return; }
  if(so.kind==='cyl'||so.kind==='cone'){ const r=so.d.r, h=so.d.h;
    if(so.kind==='cyl'){ const w=2*PI_*r; polys.push({p:[[0,r],[w,r],[w,r+h],[0,r+h]],b:false}); polys.push({c:[w/2,0],r:r},{c:[w/2,2*r+h],r:r}); area=w*h+2*PI_*r*r; note='Hình chữ nhật 2π'+'r × h = '+fmt(w,3)+' × '+fmt(h,3)+' và hai hình tròn bán kính '+fmt(r,3)+'.'; }
    else { const l=Math.hypot(r,h), th=2*PI_*r/l, P=[[0,0]]; for(let i=0;i<=48;i++){ const t=-th/2+th*i/48-PI_/2; P.push([l*Math.cos(t),-l*Math.sin(t)]); } polys.push({p:P,b:false}); polys.push({c:[0,l+r],r:r}); area=PI_*r*l+PI_*r*r; note='Hình quạt bán kính l = '+fmt(l,3)+', góc ở tâm '+fmt(th*180/PI_,2)+'° và hình tròn bán kính '+fmt(r,3)+'.'; } }
  else {
    const F=m.F, V=m.V, pos=new Array(F.length).fill(null), nz=F.map(f=>unit3(V3.cross(V3.sub(V[f[1]],V[f[0]]),V3.sub(V[f[2]],V[f[0]])))[2]), root=nz.indexOf(Math.min(...nz));
    const place0=f=>{ const o=V[f[0]], e1=unit3(V3.sub(V[f[1]],o)), n=unit3(V3.cross(V3.sub(V[f[1]],o),V3.sub(V[f[2]],o))), e2=V3.cross(n,e1); const r={}; f.forEach(v=>{ const d=V3.sub(V[v],o); r[v]=[V3.dot(d,e1),V3.dot(d,e2)]; }); return r; };
    pos[root]=place0(F[root]); const q=[root];
    while(q.length){ const fi=q.shift(), f=F[fi], P0=pos[fi];
      m.E.forEach(e=>{ if(e.f.indexOf(fi)<0) return; const gi=e.f.find(x=>x!==fi); if(gi==null||pos[gi]) return; const g=F[gi], A=e.a, B=e.b, Pa=P0[A], Pb=P0[B];
        const t3=unit3(V3.sub(V[B],V[A])), ng=unit3(V3.cross(V3.sub(V[g[1]],V[g[0]]),V3.sub(V[g[2]],V[g[0]]))), w3=V3.cross(ng,t3), L=Math.hypot(Pb[0]-Pa[0],Pb[1]-Pa[1]), T=[(Pb[0]-Pa[0])/L,(Pb[1]-Pa[1])/L], Wp=[-T[1],T[0]];
        const cf=f.reduce((s,v)=>[s[0]+P0[v][0]/f.length,s[1]+P0[v][1]/f.length],[0,0]), side=(cf[0]-Pa[0])*Wp[0]+(cf[1]-Pa[1])*Wp[1];
        const cg=g.reduce((s,v)=>add3(s,mul3(V[v],1/g.length)),[0,0,0]), qg=V3.dot(V3.sub(cg,V[A]),w3), sg=(side>0)===(qg>0)?-1:1, r={};
        g.forEach(v=>{ const d=V3.sub(V[v],V[A]), s=V3.dot(d,t3), qq=V3.dot(d,w3)*sg; r[v]=[Pa[0]+s*T[0]+qq*Wp[0],Pa[1]+s*T[1]+qq*Wp[1]]; }); pos[gi]=r; q.push(gi); }); }
    F.forEach((f,i)=>{ if(!pos[i]) return; polys.push({p:f.map(v=>pos[i][v]),b:i===root}); f.forEach(v=>{ if(m.names[v]) labels.push({p:pos[i][v],t:m.names[v]}); }); area+=polyArea(f.map(v=>V[v])); });
    const cnt={}; F.forEach(f=>{ const t=f.length===3?'tam giác':f.length===4?'tứ giác':f.length===6?'lục giác':'đa giác'; cnt[t]=(cnt[t]||0)+1; }); note='Gồm '+F.length+' mặt: '+Object.entries(cnt).map(e=>e[1]+' '+e[0]).join(', ')+'.'; }
  // khung hình
  const all=[]; polys.forEach(p=>{ if(p.p) p.p.forEach(q=>all.push(q)); else { all.push([p.c[0]-p.r,p.c[1]-p.r],[p.c[0]+p.r,p.c[1]+p.r]); } });
  const x0=Math.min(...all.map(q=>q[0])), x1=Math.max(...all.map(q=>q[0])), y0=Math.min(...all.map(q=>q[1])), y1=Math.max(...all.map(q=>q[1])), sc=Math.min((W-60)/(x1-x0||1),(H-80)/(y1-y0||1)), ox=(W-(x1-x0)*sc)/2-x0*sc, oy=(H-20-(y1-y0)*sc)/2+y1*sc+10;
  const T=q=>[ox+q[0]*sc,oy-q[1]*sc]; let h='<rect class="cbg" x="0" y="0" width="640" height="460"/>'+cText(320,22,'Hình khai triển: '+def.t,'ct');
  polys.forEach(p=>{ if(p.p) h+='<polygon class="'+(p.b?'nfb':'nf')+'" points="'+p.p.map(T).map(q=>cf1(q[0])+','+cf1(q[1])).join(' ')+'"/>'; else { const c=T(p.c); h+='<circle class="nfb" cx="'+cf1(c[0])+'" cy="'+cf1(c[1])+'" r="'+cf1(p.r*sc)+'"/>'; } });
  const seen=[]; labels.forEach(l=>{ const q=T(l.p); if(seen.some(s=>Math.hypot(s[0]-q[0],s[1]-q[1])<4)) return; seen.push(q); h+='<text class="nl" x="'+cf1(q[0]+4)+'" y="'+cf1(q[1]-4)+'">'+esc(l.t)+'</text>'; });
  svg.innerHTML=h; info.innerHTML=noEq3('Diện tích hình khai triển (diện tích toàn phần) = <b>'+(so.kind==='cone'?conStp3(so.d.r,Math.hypot(so.d.r,so.d.h)):so.kind==='cyl'?fePi(area):fe(area))+'</b>. ')+esc(note);
}
$('#solidNetChk').addEventListener('change',()=>netDraw3());

/* danh sách lệnh (dựng lại sau khi thêm lệnh Oxyz) */
$('#solidHelp').innerHTML='<span><b>Điểm:</b> <code>A = (1; 2; 3)</code> hoặc <code>A(1, 2, 3)</code>; tọa độ có thể là <code>sqrt(2)</code>, <code>3/2</code></span><span><b>Gọi đối tượng:</b> điểm <code>S</code>, đường thẳng <code>AB</code>, mặt phẳng <code>(ABC)</code>; đỉnh có dấu phẩy trên gõ <code>A\'</code></span><span><b>Đặt tên:</b> <code>I = TrungDiem(A, C)</code>, <code>H = HinhChieu(S, (ABC))</code></span>'+'<span><b>Phương trình (tọa độ Oxyz):</b> mặt phẳng <code>(P): 2x − y + 2z − 5 = 0</code> ; đường thẳng <code>d: x = 1 + t, y = 2 − t, z = 3t</code> hoặc <code>d: (x−1)/2 = (y+1)/1 = (z−3)/(−1)</code> hoặc <code>d: (x; y; z) = (1; 2; 3) + t(1; 0; −1)</code> ; mặt cầu <code>(S): (x−1)^2 + (y−2)^2 + z^2 = 9</code> ; vectơ (tên viết thường) <code>u = (1; 2; −2)</code> ; mặt cong <code>z = x^2 + y^2</code></span><span><b>Gọi đối tượng theo tên:</b> mặt phẳng, mặt cầu viết trong ngoặc <code>(P)</code>, <code>(S)</code>; đường thẳng, vectơ viết tên <code>d</code>, <code>u</code>; đặt tên khi dựng: <code>(Q) = MatPhangSongSong(A, (P))</code>, <code>Δ = DuongVuongGoc(A, (P))</code></span>'+SC.map(c=>'<span><code>'+esc(c[1])+'</code>'+(c[0][1]?' <span class="hint">('+esc(c[0][1])+')</span>':'')+'<br><span class="hint">'+esc(c[2])+'</span></span>').join('');

/* ----- nhận lệnh từ phân hệ khác ({toanpad:'solid', kind, d} hoặc {toanpad:'solid', fresh, cmds}; vd. hệ 3 ẩn của Giả lập máy tính: ba mặt phẳng và giao điểm).
   fresh: bắt đầu hình trống (chỉ có trục tọa độ); hoàn tác được về hình trước. Lệnh lỗi thì bỏ qua lệnh đó và báo. ----- */
function solidImport(d){
  /* {toanpad:'solid', kind, d}: mở đúng mẫu khối với kích thước d (chỉ khóa có trong SOL[kind].dims, số dương); một bước hoàn tác (R5 của docs/ve-3d/SPEC.md) */
  if(d.kind){ const K=SOL[d.kind]; if(!K) return; solidSnap(); solidSet(d.kind); const v=d.d||{};
    K.dims.forEach(m=>{ const x=Number(v[m[0]]); if(isFinite(x)&&x>0) so.d[m[0]]=x; }); renderDims(); solidModel(); refresh3(); return; }
  const cmds=(d.cmds||[]).map(String).filter(Boolean); if(!cmds.length) return;
  solidSnap(); if(d.fresh) solidSet('free');
  const bad=[]; cmds.forEach(c=>{ try{ runSolid(c); }catch(e){ bad.push(c); } });
  refresh3(); smsg(bad.length?'Không dựng được: '+bad.join(' ; '):'Đã dựng '+cmds.length+' đối tượng.',!!bad.length); }
