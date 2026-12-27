/* ================= HÌNH KHÔNG GIAN – MẶT CONG TÔ BÓNG, NÉT KHUẤT (phiên bản 68) =================
   Nối sau 05b_oxyz.js (cùng phạm vi). Mặt cong là lưới tứ giác ms = {P:[[điểm 3D | null]], nu, nv} dựng bằng meshOf3.
   Vẽ (meshDraw3): các ô sắp xa trước, gần sau; tô màu đổ bóng theo hướng ánh sáng (hai mặt như nhau), ô bị phần mặt khác che
   nhạt hơn; viền lưới mảnh; biên và đường viền ngoài (silhouette) vẽ bằng nét đậm, phần biên bị che vẽ nét đứt.
   Nét khuất (zbuf3): bộ đệm độ sâu 300 × 225 ô dựng từ mọi mặt cong đang hiện; điểm nằm sau mặt gần nhất trên cùng ô là điểm khuất.
   solidDraw (05) ghép bộ đệm này vào hàm che khuất chung nên đoạn, đường, trục đi sau mặt cong cũng thành nét đứt.
   Thêm loại mặt cong mới: trả lưới trong meshList3, drawExt3 gọi meshDraw3 (xem nhánh SF3). */
const MESHT3={SF3:1}; /* loại đối tượng vẽ bằng lưới mặt cong (màu lần lượt theo MESHC) */
const MESHC=['#7B6CD9','#3E8ED0','#E08A2E','#3FA66B','#D94F70','#C9A227'];
function meshOf3(fn,u0,u1,nu,v0,v1,nv){ const P=[];
  for(let i=0;i<=nu;i++){ const row=[]; for(let j=0;j<=nv;j++){ let p=null; try{ p=fn(u0+(u1-u0)*i/nu,v0+(v1-v0)*j/nv); }catch(e){ p=null; } row.push(p&&p.length===3&&p.every(isFinite)?p:null); } P.push(row); }
  return {P:P,nu:nu,nv:nv}; }
/* lưới của mọi mặt cong đang hiện: {id: [ms, …]} (một đối tượng có thể gồm nhiều lưới, vd. khối tròn xoay: mặt xung quanh, đáy, mặt cắt) */
function meshList3(M,rad){ const out={};
  so.uf.forEach(f=>{ if(so.hide[f.id]) return;
    if(f.type==='SF3'){ const fn=sfFn3(f.e); if(!fn) return; const L=Math.max(2.5,Math.min(8,rad*0.6)), zc=3*L, N=q3(26);
      out[f.id]=[meshOf3((x,y)=>{ const z=fn(x,y); return isFinite(z)&&Math.abs(z)<=zc?[x,y,z]:null; },-L,L,N,-L,L,N)]; }
    else if(f.type==='RV3'){ const g=rvMesh3(f); if(g) out[f.id]=g; } });
  return out; }
/* bộ đệm độ sâu; trả hàm p => true nếu điểm p bị mặt cong che */
function zbuf3(list){ const W=300,H=225, Z=new Float32Array(W*H).fill(Infinity); let any=false;
  const tri=(a,b,c)=>{ const den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]); if(Math.abs(den)<1e-9) return;
    const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))), x1=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0]))), y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))), y1=Math.min(H-1,Math.ceil(Math.max(a[1],b[1],c[1])));
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const px=x+.5, py=y+.5, w1=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/den, w2=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/den, w3=1-w1-w2;
      if(w1<-.05||w2<-.05||w3<-.05) continue; const z=w1*a[2]+w2*b[2]+w3*c[2], k=y*W+x; if(z<Z[k]){ Z[k]=z; any=true; } } };
  [].concat(...list.map(x=>Array.isArray(x)?x:[x])).filter(ms=>!ms.ghost).forEach(ms=>{ const S=ms.P.map(r=>r.map(p=>{ if(!p) return null; const q=rot(p); return [(300+q[0]*so.k)/2,(so.oy-q[2]*so.k)/2,q[1]]; }));
    for(let i=0;i<ms.nu;i++) for(let j=0;j<ms.nv;j++){ const a=S[i][j], b=S[i+1][j], c=S[i+1][j+1], d=S[i][j+1]; if(a&&b&&c) tri(a,b,c); if(a&&c&&d) tri(a,c,d); } });
  if(!any) return null;
  const eps=0.035*(so.rad||1);
  return p=>{ const q=rot(p), x=Math.floor((300+q[0]*so.k)/2), y=Math.floor((so.oy-q[2]*so.k)/2); if(x<0||y<0||x>=W||y>=H) return false; return q[1]>Z[y*W+x]+eps; }; }
/* đường cong 3D (dãy điểm) thành các đoạn polyline; phần bị che có lớp h (nét đứt) hoặc bỏ nếu tắt nét khuất */
function curve3(pts,cls,X){ let out='', run=[], st=null;
  const flush=()=>{ if(run.length>1&&!(st&&!X.showH)) out+='<polyline class="'+cls+(st?' h':'')+'" points="'+run.map(q=>X.f1(q[0])+','+X.f1(q[1])).join(' ')+'"/>'; run=[]; };
  for(let i=0;i+1<pts.length;i++){ const a=pts[i], b=pts[i+1]; if(!a||!b){ flush(); st=null; continue; } const h=!!X.cut(lerp3(a,b,.5)); if(h!==st||!run.length){ flush(); run=[X.pr(a)]; st=h; } run.push(X.pr(b)); }
  flush(); return out; }
const hex3=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const rgb3=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
/* vẽ một mặt cong (hoặc nhóm lưới của cùng một đối tượng, ô của cả nhóm sắp chung theo độ sâu); trả {h, hits, pk} như drawExt3.
   Mỗi lưới có thể có: col (màu riêng, vd. mặt cắt), noU / noV (không vẽ biên theo hướng đó), flat (mặt phẳng: không tìm đường viền ngoài). */
function meshDraw3(G,X,f){ const out={h:'',hits:'',pk:''}, L0=Array.isArray(G)?G:[G], fill=X.fill!==false, Lt=unit3([-0.45,-1,0.7]);
  const base0=hex3(f.colHex||MESHC[(f.col!=null?f.col:Math.max(0,so.uf.filter(x=>MESHT3[x.type]).indexOf(f)))%MESHC.length]), Q=[], all=[], edges=[];
  L0.forEach((ms,mi)=>{ const P=ms.P, nu=ms.nu, nv=ms.nv, base=ms.col?hex3(ms.col):base0, R=P.map(r=>r.map(p=>p?rot(p):null)), S=P.map(r=>r.map(p=>p?X.pr(p):null)), side={};
    S.forEach(r=>r.forEach(q=>{ if(q) all.push(q); }));
    for(let i=0;i<nu;i++) for(let j=0;j<nv;j++){ const a=R[i][j], b=R[i+1][j], c=R[i+1][j+1], d=R[i][j+1]; if(!a||!b||!c||!d) continue;
      const n=V3.cross(V3.sub(c,a),V3.sub(d,b)), l=V3.len(n); if(l<1e-12) continue; const nn=mul3(n,1/l), dep=(a[1]+b[1]+c[1]+d[1])/4;
      side[i+','+j]=nn[1]<0?1:-1; const ctr=lerp3(lerp3(P[i][j],P[i+1][j+1],.5),lerp3(P[i+1][j],P[i][j+1],.5),.5);
      const hf=[ctr,P[i][j],P[i+1][j],P[i+1][j+1],P[i][j+1]].reduce((t,q)=>t+(X.cut(q)?1:0),0)/5;
      const gk=ms.flat||ms.ghost?0:Math.max(2,Math.round(Math.max(nu,nv)/8)), gl=[]; if(gk){ if(i%gk===0) gl.push([S[i][j],S[i][j+1]]); if((i+1)===nu&&nu%gk===0) gl.push([S[nu][j],S[nu][j+1]]); if(j%gk===0) gl.push([S[i][j],S[i+1][j]]); }
      Q.push({q:[S[i][j],S[i+1][j],S[i+1][j+1],S[i][j+1]],gl:gl,base:base,dep:dep,k:Math.abs(V3.dot(nn,Lt)),hid:ms.sec||ms.ghost?0:hf,flat:!!ms.flat,sec:!!ms.sec,ghost:!!ms.ghost}); }
    // biên của lưới (bỏ cạnh khép kín) và đường viền ngoài
    const same=(p,q)=>p&&q&&dist3(p,q)<1e-7, closedU=P[0].every((p,j)=>same(p,P[nu][j])), closedV=P.every(r=>same(r[0],r[nv]));
    const ec=ms.ghost?'umsh ugh':'umsh';
    if(!closedU&&!ms.noU) [0,nu].forEach(i=>{ if(!P[i].every(p=>p&&same(p,P[i][0]))) edges.push(curve3(P[i],ec,X)); });
    if(!closedV&&!ms.noV) [0,nv].forEach(j=>{ const col=P.map(r=>r[j]); if(!col.every(p=>p&&same(p,col[0]))) edges.push(curve3(col,ec,X)); });
    if(ms.flat) return;
    const sil=(a,b)=>{ if(!a||!b||(X.cut(lerp3(a,b,.5))&&X.cut(a)&&X.cut(b))) return; const p=X.pr(a), q=X.pr(b); edges.push('<line class="'+ec+'" x1="'+X.f1(p[0])+'" y1="'+X.f1(p[1])+'" x2="'+X.f1(q[0])+'" y2="'+X.f1(q[1])+'"/>'); };
    const sd=(i,j)=>{ if(closedU) i=(i+nu)%nu; if(closedV) j=(j+nv)%nv; return side[i+','+j]; };
    for(let i=0;i<nu;i++) for(let j=closedV?0:1;j<nv;j++){ const s1=sd(i,j-1), s2=sd(i,j); if(s1&&s2&&s1!==s2) sil(P[i][j],P[i+1][j]); }
    for(let i=closedU?0:1;i<nu;i++) for(let j=0;j<nv;j++){ const s1=sd(i-1,j), s2=sd(i,j); if(s1&&s2&&s1!==s2) sil(P[i][j],P[i][j+1]); } });
  Q.sort((p,q)=>q.dep-p.dep);
  Q.forEach(o=>{ const k=0.5+0.5*o.k, b=o.base, col=rgb3(b.map(v=>v*k+(255-v)*0.18*(1-k))), edge=rgb3(b.map(v=>v*0.55)), op=o.ghost?0.13:o.sec?0.88:o.flat?0.72:0.62;
    const fo=fill?(op-0.3*o.hid):0;
    out.h+='<polygon class="umesh" points="'+o.q.map(q=>X.f1(q[0])+','+X.f1(q[1])).join(' ')+'" style="fill:'+col+';fill-opacity:'+fo.toFixed(2)+';stroke:'+(fill?col:edge)+';stroke-opacity:'+(fill?fo*0.35:0.3).toFixed(2)+'"/>';
    if(o.gl.length) out.h+='<path class="ugl" d="'+o.gl.map(e=>'M'+X.f1(e[0][0])+' '+X.f1(e[0][1])+'L'+X.f1(e[1][0])+' '+X.f1(e[1][1])).join('')+'" style="stroke:'+edge+';stroke-opacity:'+(0.42-0.25*o.hid).toFixed(2)+'"/>'; });
  out.h+=edges.join('');
  const hull=hull2(all);
  if(hull.length>2) out.hits=X.poly(hull,'fhit',' data-o="'+f.id+'"');
  return out; }
/* vẽ lại trục tọa độ sau mặt cong: phần trước mặt nét liền, phần sau mặt nét đứt */
function axesOver3(X,L,loC){ let h=''; if(GDM&&X.showH){ for(let k=0;k<3;k++) h+=axPart3(X,k,Math.floor(loC[k]),L[k]); return h; } for(let k=0;k<3;k++){ const e=[0,0,0]; e[k]=1; const lo=Math.min(0,Math.floor(loC[k])), a=mul3(e,lo), b=mul3(e,L[k]), A=X.pr(a), B=X.pr(b);
    segParts(a,b,X.cut,Math.hypot(B[0]-A[0],B[1]-A[1])).forEach(s=>{ if(s.h&&!X.showH) return; const p=X.pr(s.a), q=X.pr(s.b); h+='<polyline class="axl'+(s.h?' h':'')+'" points="'+X.f1(p[0])+','+X.f1(p[1])+' '+X.f1(q[0])+','+X.f1(q[1])+'"/>'; }); } return h; }

/* ================= Bước 2 (phiên bản 69): KHỐI TRÒN XOAY (RV3) =================
   Miền phẳng trong mặt Oxy giới hạn bởi y = f(x), y = g(x), x = a, x = b quay quanh trục ax = {t, c}:
   t 'y' – đường thẳng y = c (song song Ox; trục Ox là c = 0), t 'x' – đường thẳng x = c (song song Oy; trục Oy là c = 0); góc ang độ (≤ 360).
   g bỏ trống: quay quanh đường y = c thì g = c (miền sát trục); quay quanh x = c thì g = 0 (miền dưới đồ thị, tính theo phương pháp vỏ trụ).
   Đối tượng: {type:'RV3', n, f, g, lo, hi, loS, hiS, ax:{t,c}, ang, col}. Vẽ: mặt do từng cạnh của biên miền quay tạo ra, mặt cắt khi ang < 360,
   đồ thị y = f(x) (và g) trong mặt Oxy, trục quay (nét gạch chấm). Thể tích: tích phân số (Simpson), viết dạng kπ khi được. */
MESHT3.RV3=1; EXT3.RV3=1; NM3.RV3=['K'];
const RVCUT='#F2A65A';
function fx3(e){ if(e==null||String(e).trim()==='') return null; try{ const c=compileF(parse(String(e).replace(/−/g,'-'),{keep:['x']}),['x']); return x=>{ const v=Number(c([x])); return isFinite(v)?v:NaN; }; }catch(er){ return null; } }
function rvProf3(f){ const F=fx3(subst3(f.f)); if(!F) return null; const t=f.ax.t, c=f.ax.cS!=null?val(subst3(f.ax.cS)):f.ax.c, G0=f.g!=null&&String(f.g).trim()!==''?fx3(subst3(f.g)):null; if(f.g&&!G0) return null; if(!isFinite(c)) return null;
  let lo=f.loS!=null?val(subst3(f.loS)):f.lo, hi=f.hiS!=null?val(subst3(f.hiS)):f.hi; if(!isFinite(lo)||!isFinite(hi)||Math.abs(hi-lo)<1e-9) return null; if(lo>hi){ const q=lo; lo=hi; hi=q; }
  const ang=f.angS!=null?val(subst3(f.angS)):f.ang; if(!isFinite(ang)) return null;
  const G=G0||(t==='y'?(()=>c):(()=>0)); return {F:F,G:G,t:t,c:c,lo:lo,hi:hi,ang:Math.max(0.5,Math.min(360,ang||360))}; }
function rvT3(P,x,y,th){ const ct=Math.cos(th), st=Math.sin(th); return P.t==='y'?[x,P.c+(y-P.c)*ct,(y-P.c)*st]:[P.c+(x-P.c)*ct,y,(x-P.c)*st]; }
const rvR3=(P,x,y)=>Math.abs(P.t==='y'?y-P.c:x-P.c);
function rvMesh3(f){ const P=rvProf3(f); if(!P) return null; const N=q3(32), nv=q3(Math.max(6,Math.round(40*P.ang/360))), A=P.ang*PI_/180, xs=Array.from({length:N+1},(_,i)=>P.lo+(P.hi-P.lo)*i/N);
  const top=xs.map(x=>[x,P.F(x)]), bot=xs.map(x=>[x,P.G(x)]); if(top.concat(bot).some(q=>!isFinite(q[1]))) return null;
  const segP=(p,q)=>Array.from({length:5},(_,i)=>[p[0]+(q[0]-p[0])*i/4,p[1]+(q[1]-p[1])*i/4]);
  const pieces=[top,segP(top[N],bot[N]),bot.slice().reverse(),segP(bot[0],top[0])].filter(pc=>{ let L=0; for(let i=1;i<pc.length;i++) L+=Math.hypot(pc[i][0]-pc[i-1][0],pc[i][1]-pc[i-1][1]); return L>1e-9&&pc.some(q=>rvR3(P,q[0],q[1])>1e-9); });
  const G=pieces.map(pc=>({P:pc.map(q=>Array.from({length:nv+1},(_,j)=>rvT3(P,q[0],q[1],A*j/nv))),nu:pc.length-1,nv:nv}));
  if(P.ang<360) [0,A].forEach(th=>{ G.push({P:xs.map((x,i)=>Array.from({length:5},(_,j)=>rvT3(P,x,bot[i][1]+(top[i][1]-bot[i][1])*j/4,th))),nu:N,nv:4,col:RVCUT,noU:true,noV:true,flat:true}); });
  return G; }
function rvBox3(f){ const P=rvProf3(f); if(!P) return null; let hi=[-Infinity,-Infinity,-Infinity], lo=[Infinity,Infinity,Infinity];
  for(let i=0;i<=40;i++){ const x=P.lo+(P.hi-P.lo)*i/40; [P.F(x),P.G(x)].forEach(y=>{ if(!isFinite(y)) return; const r=rvR3(P,x,y); const q=P.t==='y'?[[x,P.c-r,-r],[x,P.c+r,r]]:[[P.c-r,y,-r],[P.c+r,y,r]]; q.forEach(p=>{ for(let k=0;k<3;k++){ hi[k]=Math.max(hi[k],p[k]); lo[k]=Math.min(lo[k],p[k]); } }); }); }
  return isFinite(hi[0])?{hi:hi,lo:lo}:null; }
/* khung chung của mọi khối tròn xoay (solidDraw dùng để đặt trục, tâm nhìn) */
function meshBox3(hiC,loC){ let any=false; so.uf.forEach(f=>{ if(f.type!=='RV3'||so.hide[f.id]) return; const b=rvBox3(f); if(!b) return; any=true; for(let k=0;k<3;k++){ hiC[k]=Math.max(hiC[k],b.hi[k]); loC[k]=Math.min(loC[k],b.lo[k]); } }); return any; }
/* tích phân chính xác hơn Simpson khi đạo hàm vô hạn ở mút (√x): chia tại các chỗ đổi dấu của những hàm K rồi dùng quadA; lệch nhiều với giá trị Simpson v0 thì giữ v0 */
function volQ3(g,lo,hi,v0,K){ const cut=[], n=400; (K||[]).forEach(k=>{ let x0=lo, y0=k(lo); for(let i=1;i<=n;i++){ const x1=lo+(hi-lo)*i/n, y1=k(x1); if(y0*y1<0){ let a=x0, b=x1; for(let j=0;j<60;j++){ const m=(a+b)/2; if(k(m)*y0>0) a=m; else b=m; } cut.push((a+b)/2); } else if(y1===0&&i<n) cut.push(x1); x0=x1; y0=y1; } });
  let v=NaN; try{ v=quadA(g,lo,hi,cut); }catch(e){} return isFinite(v)&&Math.abs(v-v0)<=1e-3*(1+Math.abs(v0))?v:v0; }
function rvVol3(f){ const P=rvProf3(f); if(!P) return null; const n=2000, h=(P.hi-P.lo)/n; let s=0, cross=false;
  for(let i=0;i<=n;i++){ const x=P.lo+h*i, w=i===0||i===n?1:i%2?4:2, F=P.F(x), G=P.G(x); if(!isFinite(F)||!isFinite(G)) return null; let v;
    if(P.t==='y'){ const a=F-P.c, b=G-P.c; v=a*b>=0?PI_*Math.abs(a*a-b*b):PI_*Math.max(a*a,b*b); if(a*b<0) cross=true; }
    else v=2*PI_*Math.abs(x-P.c)*Math.abs(F-G);
    s+=w*v; }
  const straddle=P.t==='x'&&(P.lo-P.c)*(P.hi-P.c)<0; const a=x=>P.F(x)-P.c, b=x=>P.G(x)-P.c, g=P.t==='y'?x=>{ const p=a(x), q=b(x); return p*q>=0?PI_*Math.abs(p*p-q*q):PI_*Math.max(p*p,q*q); }:x=>2*PI_*Math.abs(x-P.c)*Math.abs(P.F(x)-P.G(x));
  return {v:volQ3(g,P.lo,P.hi,s*h/3,P.t==='y'?[a,b,x=>a(x)*a(x)-b(x)*b(x)]:[x=>x-P.c,x=>P.F(x)-P.G(x)])*P.ang/360,cross:cross,straddle:straddle}; }
const pe3=s=>esc(String(s).replace(/\s+/g,'')).replace(/sqrt/g,'√').replace(/\*/g,'·').replace(/\^2(?![0-9])/g,'²').replace(/\^3(?![0-9])/g,'³').replace(/pi/g,'π').replace(/-/g,'−').replace(/√\(([a-z0-9.π]+)\)/g,'√$1');
const rvAxName3=ax=>ax.t==='y'?(Math.abs(ax.c)<1e-12?'trục Ox':'đường thẳng y = '+frac3(ax.c)):(Math.abs(ax.c)<1e-12?'trục Oy':'đường thẳng x = '+frac3(ax.c));
function rvFormula3(f){ const P=rvProf3(f); if(!P) return ''; const lim='<sub>'+pe3(f.loS)+'</sub><sup>'+pe3(f.hiS)+'</sup>', k=P.ang<360?frac3(P.ang/360)+' · ':'', cS=Math.abs(P.c)<1e-12?'':(P.c<0?' + '+frac3(-P.c):' − '+frac3(P.c));
  const fS=pe3(f.f), gS=f.g?pe3(f.g):'';
  if(P.t==='y'){ if(!gS) return 'V = '+k+'π∫'+lim+' ('+fS+cS+')² dx'; return 'V = '+k+'π∫'+lim+' |('+fS+cS+')² − ('+gS+cS+')²| dx'; }
  const xc=Math.abs(P.c)<1e-12?'x':'x'+cS; return 'V = '+k+'2π∫'+lim+' |'+xc+'| · |'+fS+(gS?' − ('+gS+')':'')+'| dx'; }
function rvDesc3(f){ const nm='<b>'+esc(f.n||'K')+'</b>', V=rvVol3(f); if(!V) return 'Khối tròn xoay '+nm+' <span class="hint">hàm số không xác định trên đoạn đã cho</span>';
  const P=rvProf3(f), bd='<i>y</i> = '+pe3(f.f)+', <i>y</i> = '+(f.g?pe3(f.g):P.t==='y'?frac3(P.c):'0')+', <i>x</i> = '+pe3(f.loS)+', <i>x</i> = '+pe3(f.hiS);
  let t='Khối tròn xoay '+nm+': miền giới hạn bởi '+bd+' quay quanh '+rvAxName3(f.ax)+(P.ang<360?' một góc '+frac3(P.ang)+'°':'')+'; '+rvFormula3(f)+' = <b>'+fePi(V.v)+'</b>';
  if(V.straddle) t+=' <span class="hint">(miền nằm hai phía trục quay: hai phần chồng lên nhau, thể tích trên tính cả phần chồng)</span>';
  else if(V.cross) t+=' <span class="hint">(miền cắt trục quay: mỗi lát cắt lấy bán kính lớn hơn)</span>';
  return t; }
/* gắn vào các hàm chung của 05, 05b */
const descExt3Old=descExt3; descExt3=function(f,M){ return f.type==='RV3'?rvDesc3(f):descExt3Old(f,M); };
const extentExt3Old=extentExt3; extentExt3=function(f,M){ if(f.type!=='RV3') return extentExt3Old(f,M); const b=rvBox3(f); if(!b) return 0; let r=0; for(let i=0;i<8;i++) r=Math.max(r,dist3([i&1?b.hi[0]:b.lo[0],i&2?b.hi[1]:b.lo[1],i&4?b.hi[2]:b.lo[2]],so.c)); return r; };
const facePoly3Old=facePoly3; facePoly3=function(f,M){ return MESHT3[f.type]?null:facePoly3Old(f,M); };
const paintToggle3Old=paintToggle3; paintToggle3=function(key){ const f=so.uf.find(x=>x.id===key); if(!f||!MESHT3[f.type]) return paintToggle3Old(key);
  solidSnap(); if(so.paint[key]===so.pcol){ delete so.paint[key]; delete f.colHex; } else { so.paint[key]=so.pcol; f.colHex=PAINT3[so.pcol%PAINT3.length]; } refresh3(); paintPanel3(); };
const faceName3Old=faceName3; faceName3=function(key,M){ const f=so.uf.find(x=>x.id===key); return f&&MESHT3[f.type]?(f.type==='RV3'?'Khối ':'Mặt ')+(f.n||''):faceName3Old(key,M); };
const drawExt3Old=drawExt3; drawExt3=function(f,X){ if(f.type!=='RV3') return drawExt3Old(f,X); const G=X.mesh&&X.mesh[f.id], P=rvProf3(f); if(!G||!P) return {h:'',hits:'',pk:''};
  const out=meshDraw3(G,X,f), w=P.hi-P.lo, a0=P.lo-0.25*w, a1=P.hi+0.25*w, lim=Math.max(4,X.rad*2);
  const crv=(fn,cls)=>{ const pts=[]; for(let i=0;i<=120;i++){ const x=a0+(a1-a0)*i/120, y=fn(x); pts.push(isFinite(y)&&Math.abs(y)<=lim?[x,y,0]:null); } return curve3(pts,cls,X); };
  out.h+=crv(P.F,'ucurve'); if(f.g) out.h+=crv(P.G,'ucurve g2');
  const onAx=Math.abs(P.c)<1e-12&&$('#solidAxes').checked;
  if(!onAx){ const L=X.rad*1.1, pts=[]; for(let i=0;i<=60;i++){ const s=-L+2*L*i/60; pts.push(P.t==='y'?[s,P.c,0]:[P.c,s,0]); } out.h+=curve3(pts,'urvax',X); }
  return out; };
/* lệnh TronXoay(f, a, b), TronXoay(f, g, a, b); thêm tùy chọn trục (Ox, Oy, y = k, x = k) và góc (270°, goc = 270) */
function rvArgs3(raw){ const parts=args3raw(raw); const pos=[]; let ax={t:'y',c:0}, ang=360, angS=null;
  parts.forEach(s=>{ const t=s.trim(); let m;
    if(/^(truc\s*=\s*|axis\s*=\s*)?O[xX]$/.test(t)){ ax={t:'y',c:0}; return; }
    if(/^(truc\s*=\s*|axis\s*=\s*)?O[yY]$/.test(t)){ ax={t:'x',c:0}; return; }
    if((m=t.match(/^(?:truc\s*=\s*|axis\s*=\s*)?([xy])\s*=\s*(.+)$/))){ const v=val(subst3(m[2])); need3(isFinite(v),'Trục quay chưa hợp lệ: '+t+'.'); ax={t:m[1],c:v,cS:m[2].trim()}; return; }
    if((m=t.match(/^(?:goc|góc|angle)\s*=\s*(.+?)\s*°?$/i))||(m=t.match(/^(.+?)\s*°$/))){ const v=val(subst3(m[1])); need3(isFinite(v)&&v>0&&v<=360,'Góc quay từ 0° đến 360°.'); ang=v; angS=m[1].trim(); return; }
    pos.push(t); });
  need3(pos.length===3||pos.length===4,'Cú pháp: TronXoay(f, a, b) hoặc TronXoay(f, g, a, b); thêm Oy, y = k, x = k, 270°.');
  const f=pos[0], g=pos.length===4?pos[1]:null, aS=pos[pos.length-2], bS=pos[pos.length-1], a=val(subst3(aS)), b=val(subst3(bS));
  need3(fx3(subst3(f)),'Không đọc được hàm số y = '+f+' (biến là x).'); need3(!g||fx3(subst3(g)),'Không đọc được hàm số y = '+g+' (biến là x).');
  need3(isFinite(a)&&isFinite(b)&&Math.abs(a-b)>1e-9,'Hai cận a, b phải là hai số khác nhau.'); need3(Math.abs(b-a)<=200,'Đoạn [a; b] quá dài.');
  const lo=Math.min(a,b), hi=Math.max(a,b);
  const r={f:f,g:g,lo:lo,hi:hi,loS:a<b?aS:bS,hiS:a<b?bS:aS,ax:ax,ang:ang}; if(angS!=null&&!/^[0-9.]+$/.test(angS)) r.angS=angS; return r; }
/* tách đối số: có dấu chấm phẩy thì chỉ tách theo dấu chấm phẩy (số thập phân viết dấu phẩy được) */
function args3raw(raw){ return raw.indexOf(';')>=0?raw.split(';').map(s=>s.trim().replace(/(\d),(\d)/g,'$1.$2')).filter(Boolean):splitArgs3(raw); }
function rvAdd3(raw,n){ const o=rvArgs3(raw), f=Object.assign({id:nid('f'),type:'RV3',n:n||objName3New('RV3')},o);
  need3(rvMesh3(f),'Hàm số không xác định tại một số điểm trên đoạn ['+o.loS+'; '+o.hiS+'].');
  if(so.kind!=='free'&&!so.up.length&&!so.us.length&&!so.uf.length&&!so.ms.length){ so.kind='free'; so.d={}; renderDims(); solidModel(); }
  so.uf.push(f); so.pick=f.id; so.res='<span>'+rvDesc3(f)+'</span>';
  if(so.uf.filter(x=>x.type==='RV3').length===1){ if(o.ax.t==='y'){ so.yaw=-0.5; so.pitch=0.38; } else { so.yaw=-0.55; so.pitch=0.3; } so.zoom=1; }
  return ''; }
(function(){ const C=[['TronXoay','Revolve'],'TronXoay(f, a, b)','Khối tròn xoay: miền giới hạn bởi y = f(x), trục quay, x = a, x = b quay quanh Ox; TronXoay(f, g, a, b): miền giữa hai đồ thị; thêm Oy, y = k, x = k (trục quay), 270° (góc quay). Ví dụ TronXoay(sqrt(x), 0, 4).',(a,n)=>rvAdd3(a,n&&objNameOk3(n))];
  C.raw=true; SC.push(C); })();
/* ô nhập nhanh Khối tròn xoay */
(function(){ const box=$('#rvBox'); if(!box) return; const axSel=$('#rvAx'), kRow=$('#rvKRow');
  const sync=()=>{ kRow.hidden=!(axSel.value==='y'||axSel.value==='x'); }; axSel.addEventListener('change',sync); sync();
  $('#rvGo').addEventListener('click',()=>{ const f=$('#rvF').value.trim(), g=$('#rvG').value.trim(), a=$('#rvA').value.trim(), b=$('#rvB').value.trim(), k=$('#rvK').value.trim()||'0', ang=$('#rvAng').value.trim()||'360', ax=axSel.value;
    const parts=[f].concat(g?[g]:[],[a,b],[ax==='Ox'||ax==='Oy'?ax:ax+' = '+k],[+ang.replace(',','.')===360?'':'goc = '+ang]).filter(Boolean);
    $('#solidCmd').value='TronXoay('+parts.join('; ')+')'; solidRun(); const m=$('#solidMsg'); $('#rvMsg').textContent=m.textContent; $('#rvMsg').style.color=m.style.color; });
})();

/* ================= Bước 3 (phiên bản 70): THANH TRƯỢT SỐ, KHỐI THEO THIẾT DIỆN (CS3), NHÃN CHỮ (TX3) =================
   Thanh trượt so.num = [{n, v, min, max, step}]: tạo bằng a = 2 hoặc a = ThanhTruot(0, 5, 0.1); tên một chữ thường (trừ e, t, x, y, z), có thể kèm một chữ số.
   Tên thanh trượt dùng được trong hàm số, cận, trục, góc của TronXoay và KhoiThietDien (thay bằng giá trị lúc vẽ – subst3).
   Khối theo thiết diện: đáy trong mặt Oxy (miền giữa y = g(x) và y = f(x), x ∈ [a; b]; hình tròn tâm O bán kính R; elip tâm O bán trục p, q);
   thiết diện vuông góc với Ox dựng trên dây cung a(x) = f(x) − g(x), nằm phía z ≥ 0: hình vuông, tam giác đều, tam giác vuông cân (cạnh huyền hoặc
   cạnh góc vuông là dây cung), nửa hình tròn, hình chữ nhật cao k·a, viên phân parabol cao k·a. Thiết diện tại x = xs tô vàng (kéo bằng thanh #csX),
   chú thích A, B, M, S(x), V trên hình; V = ∫ S(x) dx (ẩn được: “V = ?”). Nhãn chữ: NhanChu("V = ?", x, y, z). */
MESHT3.CS3=1; EXT3.CS3=1; EXT3.TX3=1; NM3.CS3=['H']; NM3.TX3=['n'];
const CSBASE='#9CC8EE', CSSEC='#F2B33D';
/* ----- thanh trượt số ----- */
const NUMOK3=/^[a-df-su-w][0-9]?$/;
function subst3(s,skip){ s=String(s==null?'':s).replace(/π/g,'pi'); const L=so.num||[]; if(!L.length) return s; s=fnExpand3(s,L.filter(q=>q.fx));
  return s.replace(/[A-Za-z_][A-Za-z0-9_]*/g,w=>{ if(skip&&skip.indexOf(w)>=0) return w; const n=L.find(q=>!q.fx&&q.n===w); return n?'('+n.v+')':w; }); }
/* hàm tự đặt f(x) = …: thay f(biểu thức) bằng thân hàm (tối đa 6 lớp lồng nhau) */
function fnExpand3(s,F){ if(!F.length) return s; for(let k=0;k<6;k++){ let ch=false;
    F.forEach(fn=>{ const re=new RegExp('(^|[^A-Za-z0-9_])'+fn.n+'\\s*\\(','g'); let m, out='', last=0;
      while((m=re.exec(s))){ const st=m.index+m[1].length, open=re.lastIndex-1; let d=0, i=open; for(;i<s.length;i++){ if(s[i]==='(') d++; else if(s[i]===')'){ d--; if(!d) break; } } if(d) break;
        const arg=s.slice(open+1,i); out+=s.slice(last,st)+'('+fn.e.replace(new RegExp('\\b'+fn.a+'\\b','g'),'('+arg+')')+')'; last=i+1; re.lastIndex=i+1; ch=true; }
      s=out+s.slice(last); });
    if(!ch) break; } return s; }
function numAdd3(n,v,min,max,step){ need3(NUMOK3.test(n),'Tên thanh trượt là một chữ cái thường (trừ e, t, x, y, z), có thể kèm một chữ số, ví dụ a, b, k1.'); need3(!so.uf.some(f=>f.n===n),'Tên “'+n+'” đã được dùng.');
  need3([v,min,max].every(isFinite)&&min<max,'Thanh trượt cần min < max.'); step=step>0?step:+((max-min)/100).toPrecision(2); v=Math.max(min,Math.min(max,v));
  so.num=so.num||[]; const o=so.num.find(q=>q.n===n); if(o) Object.assign(o,{v:v,min:min,max:max,step:step}); else so.num.push({n:n,v:v,min:min,max:max,step:step});
  so.res='<span>Thanh trượt <b>'+esc(n)+'</b> = '+fmt(v,4)+' (từ '+fmt(min,4)+' đến '+fmt(max,4)+', bước '+fmt(step,4)+').</span>'; }
const tryEq3Old=tryEq3; tryEq3=function(s){ const m=String(s).trim().match(/^([a-z][0-9]?)\s*=\s*([^=]+)$/); if(m&&NUMOK3.test(m[1])&&!/[xyz;]/.test(m[2].replace(/sqrt|pi/g,''))){ const v=val(subst3(m[2].replace(/(\d),(\d)/g,'$1.$2'))); if(isFinite(v)){ numAdd3(m[1],v,Math.min(0,Math.floor(v)-5),Math.max(5,Math.ceil(v)+5),0.1); so.pick=null; return true; } } return tryEq3Old(s); };
let numAnim3=null;
function numPanel3(){ const box=$('#numBox'); if(!box) return; const L=so.num||[]; $('#numList').innerHTML=L.length?L.map(n=>n.fx?'<div class="row numrow" data-num="'+esc(n.n)+'"><span class="grow"><b>'+esc(n.n)+'('+esc(n.a)+')</b> = '+pe3(n.e)+'</span><button type="button" class="btn sm" data-ndel title="Xóa hàm số">Xóa</button></div>':'<div class="row numrow" data-num="'+esc(n.n)+'"><b class="numn">'+esc(n.n)+'</b><input type="range" min="'+n.min+'" max="'+n.max+'" step="'+n.step+'" value="'+n.v+'" aria-label="Thanh trượt '+esc(n.n)+'" class="grow"><span class="numv">'+fmt(n.v,3)+'</span><button type="button" class="btn sm" data-nplay aria-pressed="'+(numAnim3&&numAnim3.n===n.n)+'">'+(numAnim3&&numAnim3.n===n.n?'Dừng':'Chạy')+'</button><button type="button" class="btn sm" data-ndel title="Xóa thanh trượt">Xóa</button></div>').join(''):'<p class="hint">Chưa có thanh trượt. Gõ a = 2 hoặc a = ThanhTruot(0, 5, 0.1) vào ô lệnh rồi dùng a trong TronXoay, KhoiThietDien, BeMat; đặt hàm số: f(x) = sqrt(x).</p>'; }
(function(){ const box=$('#numBox'); if(!box) return; const list=$('#numList');
  const setV=(row,v)=>{ const n=(so.num||[]).find(q=>q.n===row.dataset.num); if(!n) return; n.v=+v; row.querySelector('.numv').textContent=fmt(n.v,3); solidDraw(); };
  list.addEventListener('pointerdown',e=>{ if(e.target.type==='range') solidSnap(); });
  list.addEventListener('input',e=>{ if(e.target.type!=='range') return; setV(e.target.closest('[data-num]'),e.target.value); });
  list.addEventListener('change',e=>{ if(e.target.type==='range') refresh3(); });
  list.addEventListener('click',e=>{ const row=e.target.closest('[data-num]'); if(!row) return; const nm=row.dataset.num;
    if(e.target.closest('[data-ndel]')){ solidSnap(); so.num=(so.num||[]).filter(q=>q.n!==nm); if(numAnim3&&numAnim3.n===nm) numAnim3=null; refresh3(); return; }
    if(e.target.closest('[data-nplay]')){ if(numAnim3&&numAnim3.n===nm){ numAnim3=null; refresh3(); return; } const n=so.num.find(q=>q.n===nm); numAnim3={n:nm,d:1}; numPanel3();
      const tick=()=>{ if(!numAnim3||numAnim3.n!==nm) return; const L=so.num.find(q=>q.n===nm); if(!L){ numAnim3=null; return; } let v=L.v+numAnim3.d*(L.max-L.min)/150; if(v>=L.max){ v=L.max; numAnim3.d=-1; } if(v<=L.min){ v=L.min; numAnim3.d=1; } L.v=v;
        const r=$('#numList [data-num="'+nm+'"]'); if(r){ r.querySelector('input').value=v; r.querySelector('.numv').textContent=fmt(v,3); } solidDraw(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); } });
  $('#numAdd').addEventListener('click',()=>{ const used=new Set((so.num||[]).map(q=>q.n)); const n='abcdfghkmnpqrs'.split('').find(c=>!used.has(c)&&!so.uf.some(f=>f.n===c))||'k1'; solidSnap(); numAdd3(n,1,0,5,0.1); refresh3(); });
})();
/* ----- khối theo thiết diện ----- */
const CSSH3={
  vuong:{t:'hình vuông',S:'<i>a</i>²(<i>x</i>)',f:a=>a*a,o:(y1,y2,s)=>[[y1,0],[y1,s],[y2,s],[y2,0]],cr:[1,2]},
  tamgiacdeu:{t:'tam giác đều',S:'(√3/4)·<i>a</i>²(<i>x</i>)',f:a=>Math.sqrt(3)/4*a*a,o:(y1,y2,s)=>[[y1,0],[(y1+y2)/2,s*Math.sqrt(3)/2],[y2,0]],cr:[1]},
  vuongcan_huyen:{t:'tam giác vuông cân có cạnh huyền là dây cung',S:'<i>a</i>²(<i>x</i>)/4',f:a=>a*a/4,o:(y1,y2,s)=>[[y1,0],[(y1+y2)/2,s/2],[y2,0]],cr:[1]},
  vuongcan_canh:{t:'tam giác vuông cân có một cạnh góc vuông là dây cung',S:'<i>a</i>²(<i>x</i>)/2',f:a=>a*a/2,o:(y1,y2,s)=>[[y1,0],[y1,s],[y2,0]],cr:[1]},
  nuatron:{t:'nửa hình tròn đường kính là dây cung',S:'π·<i>a</i>²(<i>x</i>)/8',f:a=>PI_*a*a/8,o:(y1,y2,s)=>Array.from({length:17},(_,i)=>{ const th=PI_*(1-i/16); return [(y1+y2)/2+s/2*Math.cos(th),s/2*Math.sin(th)]; }),cr:[]},
  chunhat:{t:'hình chữ nhật có chiều cao h = k·a',S:'K·<i>a</i>²(<i>x</i>)',f:(a,k)=>k*a*a,o:(y1,y2,s,k)=>[[y1,0],[y1,k*s],[y2,k*s],[y2,0]],cr:[1,2]},
  vienphan:{t:'viên phân parabol có chiều cao h = k·a',S:'(2/3)·<i>a</i>(<i>x</i>)·<i>h</i>(<i>x</i>) = K2·<i>a</i>²(<i>x</i>)',f:(a,k)=>2/3*k*a*a,o:(y1,y2,s,k)=>Array.from({length:17},(_,i)=>{ const u=i/16; return [y1+s*u,k*s*(1-(2*u-1)*(2*u-1))]; }),cr:[]}};
const CSAL3={square:'vuong',hinhvuong:'vuong',equilateral:'tamgiacdeu',deu:'tamgiacdeu',isosceles_hyp:'vuongcan_huyen',vuongcan:'vuongcan_huyen',isosceles_leg:'vuongcan_canh',semicircle:'nuatron',rectangle:'chunhat',parabola:'vienphan'};
function csProf3(f){ const B=f.base||{}; let G1,G2,lo,hi;
  if(B.t==='tron'){ const R=val(subst3(B.R)); if(!(R>0)) return null; G2=x=>Math.sqrt(Math.max(0,R*R-x*x)); G1=x=>-G2(x); lo=-R; hi=R; }
  else if(B.t==='elip'){ const p=val(subst3(B.p)), q=val(subst3(B.q)); if(!(p>0&&q>0)) return null; G2=x=>q*Math.sqrt(Math.max(0,1-x*x/(p*p))); G1=x=>-G2(x); lo=-p; hi=p; }
  else { const F=fx3(subst3(B.f)); if(!F) return null; const G=B.g?fx3(subst3(B.g)):(()=>0); if(!G) return null; G1=x=>Math.min(F(x),G(x)); G2=x=>Math.max(F(x),G(x)); lo=val(subst3(f.loS)); hi=val(subst3(f.hiS)); if(!isFinite(lo)||!isFinite(hi)||Math.abs(hi-lo)<1e-9) return null; if(lo>hi){ const t=lo; lo=hi; hi=t; } }
  const k=f.kS!=null?val(subst3(f.kS)):1, sh=CSSH3[f.sh]; if(!sh||!isFinite(k)||k<=0) return null;
  let xs=f.xsS!=null?val(subst3(f.xsS)):f.xs; if(!isFinite(xs)) xs=(lo+hi)/2; xs=Math.max(lo,Math.min(hi,xs));
  return {G1:G1,G2:G2,lo:lo,hi:hi,k:k,sh:sh,xs:xs,S:x=>{ const a=G2(x)-G1(x); return isFinite(a)?sh.f(Math.max(0,a),k):NaN; }}; }
function csSec3(P,x){ const y1=P.G1(x), y2=P.G2(x); if(!isFinite(y1)||!isFinite(y2)) return null; return P.sh.o(y1,y2,Math.max(0,y2-y1),P.k).map(q=>[x,q[0],q[1]]); }
function csMesh3(f){ const P=csProf3(f); if(!P) return null; const N=q3(36), xs=Array.from({length:N+1},(_,i)=>P.lo+(P.hi-P.lo)*i/N), rows=xs.map(x=>csSec3(P,x)); if(rows.some(r=>!r)) return null;
  const G=[{P:rows,nu:N,nv:rows[0].length-1,cols:P.sh.cr}];
  const cap=r=>({P:r.map(p=>[p,[p[0],p[1],0]]),nu:r.length-1,nv:1,noU:true,noV:true,flat:true});
  G.push(cap(rows[0]),cap(rows[N]));
  G.push({P:xs.map(x=>Array.from({length:5},(_,j)=>{ const y1=P.G1(x), y2=P.G2(x); return [x,y1+(y2-y1)*j/4,0]; })),nu:N,nv:4,col:CSBASE,noU:true,noV:true,flat:true});
  const sec=csSec3(P,P.xs); if(sec){ const m=cap(sec); m.col=CSSEC; m.sec=true; G.push(m); }
  return G; }
function csBox3(f){ const P=csProf3(f); if(!P) return null; let hi=[-Infinity,-Infinity,-Infinity], lo=[Infinity,Infinity,Infinity];
  for(let i=0;i<=40;i++){ const r=csSec3(P,P.lo+(P.hi-P.lo)*i/40); if(r) r.forEach(p=>{ for(let k=0;k<3;k++){ hi[k]=Math.max(hi[k],p[k]); lo[k]=Math.min(lo[k],p[k]); } }); }
  return isFinite(hi[0])?{hi:hi,lo:lo}:null; }
function csVol3(P){ const n=2000, h=(P.hi-P.lo)/n; let s=0; for(let i=0;i<=n;i++){ const v=P.S(P.lo+h*i); if(!isFinite(v)) return NaN; s+=(i===0||i===n?1:i%2?4:2)*v; } return volQ3(P.S,P.lo,P.hi,s*h/3,[]); }
const valPi3=v=>{ const e1=exactForm(v), e2=exactForm(v/PI_); return e2&&e2!=='0'&&(!e1||e2.length<e1.length)?fePi(v):fe(v); };
function csAx3(f){ const B=f.base||{}; return B.t==='tron'?'2√('+pe3(B.R)+'² − <i>x</i>²)':B.t==='elip'?'2·'+pe3(B.q)+'·√(1 − <i>x</i>²/'+pe3(B.p)+'²)':(B.g?pe3(B.f)+' − ('+pe3(B.g)+')':pe3(B.f)); }
function csSText3(f,P){ const w=v=>{ const t=frac3(v); return t.indexOf('/')>=0?'('+t+')':t; }; return P.sh.S.replace('K2',w(2/3*P.k)).replace('K',w(P.k)); }
function csDesc3(f){ const P=csProf3(f), nm='<b>'+esc(f.n||'H')+'</b>'; if(!P) return 'Khối '+nm+' <span class="hint">hàm số không xác định trên đoạn đã cho</span>'; const B=f.base||{};
  const bd=B.t==='tron'?'hình tròn tâm O bán kính '+pe3(B.R):B.t==='elip'?'elip tâm O, bán trục '+pe3(B.p)+' (theo Ox) và '+pe3(B.q):'miền giới hạn bởi <i>y</i> = '+pe3(B.f)+', <i>y</i> = '+(B.g?pe3(B.g):'0')+', <i>x</i> = '+pe3(f.loS)+', <i>x</i> = '+pe3(f.hiS);
  const V=csVol3(P), Sx=P.S(P.xs), ax=P.G2(P.xs)-P.G1(P.xs);
  return 'Khối '+nm+': đáy là '+bd+'; thiết diện vuông góc với Ox là '+P.sh.t.replace('k·a',frac3(P.k)+'·a')+' dựng trên dây cung <i>a</i>(<i>x</i>) = '+csAx3(f)+'; <i>S</i>(<i>x</i>) = '+csSText3(f,P)+
    '; tại <i>x</i> = '+fmt(P.xs,3)+': <i>a</i> = '+fe(ax)+', <i>S</i> = '+valPi3(Sx)+'; <i>V</i> = ∫<sub>'+fmt(P.lo,3)+'</sub><sup>'+fmt(P.hi,3)+'</sup> <i>S</i>(<i>x</i>) d<i>x</i> = <b>'+(f.hideV?'?':isFinite(V)?valPi3(V):'—')+'</b>'; }
function csArgs3(raw){ const parts=args3raw(raw); need3(parts.length>=2,'Cú pháp: KhoiThietDien(dạng, f, a, b), KhoiThietDien(dạng, f, g, a, b), KhoiThietDien(dạng, tron(R)), KhoiThietDien(dạng, elip(p, q)).');
  let key=parts[0].trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/\s+/g,'_'); key=CSAL3[key]||key;
  need3(CSSH3[key],'Dạng thiết diện: vuong, tamgiacdeu, vuongcan_huyen, vuongcan_canh, nuatron, chunhat, vienphan.');
  const o={sh:key,base:{t:'mien'}}, pos=[]; let m;
  parts.slice(1).forEach(s=>{ const t=s.trim();
    if((m=t.match(/^k\s*=\s*(.+)$/))){ o.kS=m[1].trim(); return; }
    if((m=t.match(/^x\s*=\s*(.+)$/))){ o.xsS=m[1].trim(); return; }
    if(/^(anv|an_v|v\s*=\s*\?|hidev)$/i.test(t.replace(/\s+/g,''))||/^v=\?$/i.test(t.replace(/\s+/g,''))){ o.hideV=true; return; }
    if((m=t.match(/^(?:tron|circle)\s*\((.+)\)$/i))){ o.base={t:'tron',R:m[1].trim()}; return; }
    if((m=t.match(/^(?:elip|ellipse)\s*\((.+)\)$/i))){ const q=splitArgs3(m[1]); need3(q.length===2,'Cú pháp: elip(p, q).'); o.base={t:'elip',p:q[0],q:q[1]}; return; }
    pos.push(t); });
  if(o.base.t==='mien'){ need3(pos.length===3||pos.length===4,'Đáy là miền: KhoiThietDien(dạng, f, a, b) hoặc KhoiThietDien(dạng, f, g, a, b).'); o.base.f=pos[0]; if(pos.length===4) o.base.g=pos[1]; o.loS=pos[pos.length-2]; o.hiS=pos[pos.length-1];
    need3(fx3(subst3(o.base.f)),'Không đọc được hàm số y = '+o.base.f+' (biến là x).'); need3(!o.base.g||fx3(subst3(o.base.g)),'Không đọc được hàm số y = '+o.base.g+' (biến là x).'); }
  else need3(!pos.length,'Đáy là hình tròn hoặc elip thì không cần thêm hàm số, cận.');
  if(o.kS==null&&(key==='vienphan')) o.kS='1/2'; if(o.xsS!=null&&/^[-0-9.,\/]+$/.test(o.xsS)){ o.xs=val(o.xsS.replace(',','.')); delete o.xsS; }
  return o; }
function csAdd3(raw,n){ const o=csArgs3(raw), f=Object.assign({id:nid('f'),type:'CS3',n:n||objName3New('CS3'),lab:true},o);
  const P=csProf3(f); need3(P,'Không dựng được khối: kiểm tra hàm số, cận, bán kính và k.'); need3(csMesh3(f),'Hàm số không xác định tại một số điểm trên đoạn đáy.');
  if(f.xs==null&&f.xsS==null) f.xs=+((P.lo+P.hi)/2).toFixed(4);
  if(so.kind!=='free'&&!so.up.length&&!so.us.length&&!so.uf.length&&!so.ms.length){ so.kind='free'; so.d={}; renderDims(); solidModel(); }
  so.uf.push(f); so.pick=f.id; so.res='<span>'+csDesc3(f)+'</span>';
  if(so.uf.filter(x=>MESHT3[x.type]).length===1){ so.yaw=-0.62; so.pitch=0.42; so.zoom=1; }
  return ''; }
/* ----- nhãn chữ ----- */
function txArgs3(raw){ const m=String(raw).match(/^\s*["“”']([^"“”']*)["“”']\s*[,;]\s*(.+)$/); need3(m,'Cú pháp: NhanChu("V = ?", x, y, z) hoặc NhanChu("S(x)", (1; 2; 3)).');
  let rest=m[2].trim(); rest=rest.replace(/^\((.*)\)$/,'$1'); const c=coordsOf(rest); need3(c,'Nhãn cần ba tọa độ x, y, z.'); return {s:m[1],p:c}; }
/* ----- gắn vào các hàm chung ----- */
const meshList3S2=meshList3; meshList3=function(M,rad){ const out=meshList3S2(M,rad); so.uf.forEach(f=>{ if(f.type==='CS3'&&!so.hide[f.id]){ const g=csMesh3(f); if(g) out[f.id]=g; } }); return out; };
const meshBox3S2=meshBox3; meshBox3=function(hiC,loC){ let any=meshBox3S2(hiC,loC); so.uf.forEach(f=>{ if(so.hide[f.id]) return; const b=f.type==='CS3'?csBox3(f):f.type==='TX3'?{hi:f.p,lo:f.p}:null; if(!b) return; any=true; for(let k=0;k<3;k++){ hiC[k]=Math.max(hiC[k],b.hi[k]); loC[k]=Math.min(loC[k],b.lo[k]); } }); return any; };
const descExt3S2=descExt3; descExt3=function(f,M){ return f.type==='CS3'?csDesc3(f):f.type==='TX3'?'Nhãn chữ <b>“'+esc(f.s)+'”</b> tại '+c3(f.p):descExt3S2(f,M); };
const extentExt3S2=extentExt3; extentExt3=function(f,M){ if(f.type==='TX3') return dist3(f.p,so.c)+0.5; if(f.type!=='CS3') return extentExt3S2(f,M); const b=csBox3(f); if(!b) return 0; let r=0; for(let i=0;i<8;i++) r=Math.max(r,dist3([i&1?b.hi[0]:b.lo[0],i&2?b.hi[1]:b.lo[1],i&4?b.hi[2]:b.lo[2]],so.c)); return r; };
const facePoly3S2=facePoly3; facePoly3=function(f,M){ return f.type==='TX3'?null:facePoly3S2(f,M); };
const faceName3S2=faceName3; faceName3=function(key,M){ const f=so.uf.find(x=>x.id===key); return f&&f.type==='TX3'?'Nhãn “'+f.s+'”':faceName3S2(key,M); };
const drawExt3S2=drawExt3; drawExt3=function(f,X){
  if(f.type==='TX3'){ const q=X.pr(f.p); return {h:'<text class="utx" x="'+X.f1(q[0])+'" y="'+X.f1(q[1])+'" text-anchor="middle">'+esc(f.s)+'</text>',hits:'<circle class="ohit" data-o="'+f.id+'" cx="'+X.f1(q[0])+'" cy="'+X.f1(q[1]-6)+'" r="14"/>',pk:'<circle class="usc pk" cx="'+X.f1(q[0])+'" cy="'+X.f1(q[1]-6)+'" r="14" style="fill:none"/>'}; }
  if(f.type!=='CS3') return drawExt3S2(f,X); const G=X.mesh&&X.mesh[f.id], P=csProf3(f); if(!G||!P) return {h:'',hits:'',pk:''};
  const out=meshDraw3(G,X,f), sec=csSec3(P,P.xs);
  if(sec){ if(X.fill!==false) out.h+=X.poly(sec.map(X.pr),'usecf',' style="fill:'+CSSEC+';fill-opacity:.45;stroke:none"'); out.h+=curve3(sec.concat([sec[0]]),'umsh usecl',X); }
  if(f.lab!==false){ const T=(p,t,dy,cls)=>{ const q=X.pr(p); return '<text class="'+(cls||'utx')+'" x="'+X.f1(q[0])+'" y="'+X.f1(q[1]+(dy||0))+'" text-anchor="middle">'+t+'</text>'; }, D=p=>{ const q=X.pr(p); return '<circle class="utxd" cx="'+X.f1(q[0])+'" cy="'+X.f1(q[1])+'" r="3.2"/>'; };
    const yA=(P.G1(P.lo)+P.G2(P.lo))/2, yB=(P.G1(P.hi)+P.G2(P.hi))/2, A=[P.lo,isFinite(yA)?yA:0,0], B=[P.hi,isFinite(yB)?yB:0,0], Mm=[P.xs,(P.G1(P.xs)+P.G2(P.xs))/2,0];
    out.h+=D(A)+T(A,'A',18)+D(B)+T(B,'B',18)+D(Mm)+T(Mm,'M',18);
    if(sec){ let top=sec[0]; sec.forEach(p=>{ if(p[2]>top[2]) top=p; }); out.h+=T(top,'<tspan font-style="italic">S</tspan>(<tspan font-style="italic">x</tspan>) = '+csSText3(f,P).replace(/<\/?i>/g,''),-12,'utx utxs'); }
    const all=[]; G.forEach(m=>m.P.forEach(r=>r.forEach(p=>{ if(p) all.push(X.pr(p)); }))); const yb=Math.max(...all.map(q=>q[1])), xc=(Math.min(...all.map(q=>q[0]))+Math.max(...all.map(q=>q[0])))/2;
    const V=csVol3(P); out.h+='<text class="utx utxv" x="'+X.f1(xc)+'" y="'+X.f1(yb+30)+'" text-anchor="middle"><tspan font-style="italic">V</tspan> = '+(f.hideV?'?':isFinite(V)?esc(valPi3(V).split(' ≈ ')[0]):'—')+'</text>'; }
  return out; };
/* meshDraw3: thêm cạnh gãy (cols) của lưới thiết diện đa giác */
const meshDraw3S2=meshDraw3; meshDraw3=function(G,X,f){ const out=meshDraw3S2(G,X,f); (Array.isArray(G)?G:[G]).forEach(ms=>{ (ms.cols||[]).forEach(j=>{ out.h+=curve3(ms.P.map(r=>r[j]),'umsh',X); }); }); return out; };
/* lệnh */
(function(){ const add=(names,syn,desc,fn)=>{ const C=[names,syn,desc,fn]; C.raw=true; SC.push(C); };
  add(['KhoiThietDien','CrossSectionSolid'],'KhoiThietDien(dạng, f, a, b)','Khối có đáy là miền giới hạn bởi y = f(x), y = 0 (hoặc y = g(x): KhoiThietDien(dạng, f, g, a, b)), x = a, x = b, hoặc hình tròn tron(R), elip elip(p, q); thiết diện vuông góc với Ox: vuong, tamgiacdeu, vuongcan_huyen, vuongcan_canh, nuatron, chunhat, vienphan (thêm k = … cho chunhat, vienphan); x = … vị trí thiết diện tô màu; V = ? để ẩn thể tích.',(a,n)=>csAdd3(a,n&&objNameOk3(n)));
  add(['NhanChu','Text'],'NhanChu("V = ?", x, y, z)','Nhãn chữ đặt tại điểm (x; y; z) trên hình, ví dụ NhanChu("V = ?", 2, 0, -1).',(a,n)=>{ const o=txArgs3(a), f=Object.assign({id:nid('f'),type:'TX3',n:n?objNameOk3(n):objName3New('TX3')},o); so.uf.push(f); so.pick=f.id; so.res='<span>Đã thêm nhãn “'+esc(o.s)+'”.</span>'; return ''; });
  add(['ThanhTruot','Slider'],'a = ThanhTruot(0, 5, 0.1)','Thanh trượt số (min, max, bước); tên dùng được trong TronXoay, KhoiThietDien. Gõ a = 2 cũng tạo thanh trượt.',(a,n)=>{ need3(n,'Đặt tên thanh trượt: a = ThanhTruot(0, 5, 0.1).'); const q=args3raw(a).map(s=>val(s)); need3(q.length>=2&&q.every(isFinite),'Cú pháp: a = ThanhTruot(min, max, bước).'); numAdd3(n,q[1],q[0],q[1],q[2]); so.pick=null; return ''; });
})();
/* ô nhập nhanh khối theo thiết diện và thanh kéo thiết diện */
function csCur3(){ const p=so.uf.find(f=>f.id===so.pick&&f.type==='CS3'); if(p) return p; const L=so.uf.filter(f=>f.type==='CS3'); return L[L.length-1]||null; }
function csSync3(){ const row=$('#csXRow'); if(!row) return; const f=csCur3(), P=f?csProf3(f):null; row.hidden=!P; if(!P) return; const r=$('#csX'); r.min=P.lo; r.max=P.hi; r.step=(P.hi-P.lo)/200; if(document.activeElement!==r) r.value=P.xs; $('#csXV').textContent=fmt(P.xs,3); $('#csXN').textContent=f.n||''; }
let csAnim3=null;
(function(){ const box=$('#csBox'); if(!box) return; const bt=$('#csBase'), sh=$('#csSh');
  const sync=()=>{ $('#csMien').hidden=bt.value!=='mien'; $('#csTron').hidden=bt.value!=='tron'; $('#csElip').hidden=bt.value!=='elip'; $('#csKRow').hidden=!(sh.value==='chunhat'||sh.value==='vienphan'); }; bt.addEventListener('change',sync); sh.addEventListener('change',sync); sync();
  $('#csGo').addEventListener('click',()=>{ const v=id=>$(id).value.trim(); let base;
    if(bt.value==='tron') base=['tron('+(v('#csR')||'3')+')']; else if(bt.value==='elip') base=['elip('+(v('#csP')||'3')+'; '+(v('#csQ')||'2')+')'];
    else base=[v('#csF')||'sqrt(x)'].concat(v('#csG')?[v('#csG')]:[],[v('#csA')||'0',v('#csB')||'4']);
    const parts=[sh.value].concat(base,(sh.value==='chunhat'||sh.value==='vienphan')&&v('#csK')?['k = '+v('#csK')]:[],$('#csHideV').checked?['V = ?']:[]);
    $('#solidCmd').value='KhoiThietDien('+parts.join('; ').replace('elip('+(v('#csP')||'3')+'; ','elip('+(v('#csP')||'3')+', ')+')'; solidRun(); const f=csCur3(); if(f&&!$('#csLab').checked){ f.lab=false; refresh3(); }
    const m=$('#solidMsg'); $('#csMsg').textContent=m.textContent; $('#csMsg').style.color=m.style.color; });
  const r=$('#csX'); r.addEventListener('pointerdown',()=>solidSnap()); r.addEventListener('keydown',()=>solidSnap());
  r.addEventListener('input',()=>{ const f=csCur3(); if(!f) return; delete f.xsS; f.xs=+r.value; $('#csXV').textContent=fmt(f.xs,3); solidDraw(); });
  r.addEventListener('change',()=>refresh3());
  $('#csPlay').addEventListener('click',()=>{ if(csAnim3){ csAnim3=null; $('#csPlay').textContent='Chạy'; $('#csPlay').setAttribute('aria-pressed','false'); refresh3(); return; } const f=csCur3(); if(!f) return; csAnim3={id:f.id,d:1}; $('#csPlay').textContent='Dừng'; $('#csPlay').setAttribute('aria-pressed','true');
    const tick=()=>{ if(!csAnim3) return; const g=so.uf.find(x=>x.id===csAnim3.id), P=g&&csProf3(g); if(!P){ csAnim3=null; return; } let x=P.xs+csAnim3.d*(P.hi-P.lo)/160; if(x>=P.hi){ x=P.hi; csAnim3.d=-1; } if(x<=P.lo){ x=P.lo; csAnim3.d=1; } delete g.xsS; g.xs=x; r.value=x; $('#csXV').textContent=fmt(x,3); solidDraw(); requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
  $('#csHideV').addEventListener('change',()=>{ const f=csCur3(); if(!f) return; solidSnap(); f.hideV=$('#csHideV').checked; refresh3(); });
  $('#csLab').addEventListener('change',()=>{ const f=csCur3(); if(!f) return; solidSnap(); f.lab=$('#csLab').checked; refresh3(); });
})();
const refresh3S2=refresh3; refresh3=function(){ refresh3S2(); numPanel3(); csSync3(); };
numPanel3(); csSync3();

/* ================= Bước 4 (phiên bản 71): CẮT TRỤ / NÓN / CẦU (KC3), GIAO HAI TRỤ, MẶT THAM SỐ (PS3), ĐƯỜNG CONG (CV3), HÀM TỰ ĐẶT =================
   KC3 {src:{o}|{t:'cyl'|'cone'|'sph', aS…}, pl:{spec}|{eq}, part:'nho'|'lon'|'ca'}: khối nguồn (hình trụ, hình nón, mặt cầu đã dựng, hoặc tru(r, h), non(r, h),
   cau(R) đặt tại O, trục Oz) bị mặt phẳng cắt; giữ phần nhỏ hơn (mặc định), phần lớn hơn, hoặc cả hai (phần kia vẽ mờ). Mỗi đường sinh (trụ, nón) hoặc
   vĩ tuyến (cầu, trục theo pháp tuyến mặt phẳng) bị cắt thành một đoạn nên lưới phần giữ lại là đúng; thiết diện tô vàng. Thể tích: trụ và cầu theo công
   thức đúng (trụ: tích phân từng phần của chiều dài đường sinh trên đáy; cầu: chỏm cầu), nón theo tích phân số.
   GiaoHaiTru(r): khối CS3 dạng vuongtam trên đáy tròn bán kính r (thiết diện vuông có tâm trên Ox), vẽ thêm hai hình trụ mờ.
   BeMat(x(u,v), y(u,v), z(u,v), u, a, b, v, c, d) như GeoGebra (Surface); DuongCong(x(t), y(t), z(t), t, a, b) (Curve); hàm tự đặt f(x) = … dùng trong mọi lệnh. */
MESHT3.KC3=1; MESHT3.PS3=1; EXT3.KC3=1; EXT3.PS3=1; EXT3.CV3=1; NM3.KC3=['W']; NM3.PS3=['c']; NM3.CV3=['k'];
CSSH3.vuongtam={t:'hình vuông có tâm nằm trên đáy',S:'<i>a</i>²(<i>x</i>)',f:a=>a*a,o:(y1,y2,s)=>[[y1,-s/2],[y1,s/2],[y2,s/2],[y2,-s/2],[y1,-s/2]],cr:[1,2,3]};
CSAL3.centered_square='vuongtam';
/* ----- hàm tự đặt ----- */
const tryEq3S4=tryEq3; tryEq3=function(s){ const m=String(s).trim().match(/^([a-df-su-w][0-9]?)\s*\(\s*([a-z])\s*\)\s*=\s*(.+)$/); if(m){ const e=m[3].trim();
    need3(!so.uf.some(f=>f.n===m[1])&&!(so.num||[]).some(q=>!q.fx&&q.n===m[1]),'Tên “'+m[1]+'” đã được dùng.');
    try{ compileF(parse(subst3(e).replace(/−/g,'-'),{keep:[m[2]]}),[m[2]]); }catch(er){ throw new Error('Không đọc được hàm số '+m[1]+'('+m[2]+') = '+e+'.'); }
    so.num=(so.num||[]).filter(q=>q.n!==m[1]); so.num.push({n:m[1],fx:true,a:m[2],e:e}); so.pick=null; so.res='<span>Hàm số <b>'+esc(m[1])+'('+esc(m[2])+')</b> = '+pe3(e)+'.</span>'; return true; }
  return tryEq3S4(s); };
/* ----- mặt tham số, đường cong ----- */
function fuv3(e,names){ try{ const c=compileF(parse(subst3(e,names).replace(/−/g,'-'),{keep:names}),names); return (...a)=>{ const v=Number(c(a)); return isFinite(v)?v:NaN; }; }catch(er){ return null; } }
function psMesh3(f){ const U=f.u, W=f.v, F=f.ex.map(e=>fuv3(e,[U.n,W.n])); if(F.some(x=>!x)) return null; const a=val(subst3(U.a)), b=val(subst3(U.b)), c=val(subst3(W.a)), d=val(subst3(W.b));
  if(![a,b,c,d].every(isFinite)||a===b||c===d) return null; const m=meshOf3((u,v)=>F.map(g=>g(u,v)),a,b,q3(30),c,d,q3(36)); return m.P.some(r=>r.some(Boolean))?[m]:null; }
function cvPts3(f){ const F=f.ex.map(e=>fuv3(e,[f.t.n])); if(F.some(x=>!x)) return null; const a=val(subst3(f.t.a)), b=val(subst3(f.t.b)); if(!isFinite(a)||!isFinite(b)||a===b) return null;
  const n=q3(240); return Array.from({length:n+1},(_,i)=>{ const t=a+(b-a)*i/n, p=F.map(g=>g(t)); return p.every(isFinite)?p:null; }); }
function ptsBox3(P){ let hi=[-Infinity,-Infinity,-Infinity], lo=[Infinity,Infinity,Infinity]; P.forEach(p=>{ if(p) for(let k=0;k<3;k++){ hi[k]=Math.max(hi[k],p[k]); lo[k]=Math.min(lo[k],p[k]); } }); return isFinite(hi[0])?{hi:hi,lo:lo}:null; }
function psArgs3(raw,nArgs){ const p=args3raw(raw); return p; }
/* ----- cắt trụ / nón / cầu ----- */
function kcSrc3(f){ const S=f.src; if(S.o){ const o=so.uf.find(x=>x.id===S.o); if(!o) return null; const g=objG(S.o,solidPts().map); if(!g) return null;
    if(o.type==='CY3') return {t:'cyl',a:g.a,b:g.b,r:g.r}; if(o.type==='CO3') return {t:'cone',a:g.a,b:g.b,r:g.r}; if(g.k===3) return {t:'sph',c:g.c,r:g.r}; return null; }
  const r=val(subst3(S.r)), h=S.h!=null?val(subst3(S.h)):NaN; if(!(r>0)) return null;
  if(S.t==='sph') return {t:'sph',c:[0,0,0],r:r}; if(!(h>0)) return null; return {t:S.t,a:[0,0,0],b:[0,0,h],r:r}; }
function kcPlane3(f){ const L=f.pl; if(L.eq){ const m=String(L.eq).split('='); if(m.length!==2) return null; const g=fuv3('('+m[0]+')-('+m[1]+')',['x','y','z']); if(!g) return null;
    const g0=g(0,0,0), n=[g(1,0,0)-g0,g(0,1,0)-g0,g(0,0,1)-g0], l=V3.len(n); if(!(l>1e-9)||!isFinite(g0)) return null; if(Math.abs(g(1.7,-2.3,0.9)-(g0+n[0]*1.7-n[1]*2.3+n[2]*0.9))>1e-6*(1+Math.abs(g0))) return null;
    return {n:mul3(n,1/l),d:-g0/l}; }
  const G=GG3(L.spec,solidPts().map); if(!G||G.k!==2) return null; const n=unit3(G.n); return {n:n,d:V3.dot(n,G.a)}; }
const segA3=(rho,h)=>{ if(h>=rho) return PI_*rho*rho; if(h<=-rho) return 0; return rho*rho*Math.acos(-h/rho)+h*Math.sqrt(rho*rho-h*h); };
/* thể tích phần sgn·(n·p − d) ≤ 0 của khối nguồn */
function kcVol3(S,Pl,sgn){ const n=mul3(Pl.n,sgn), d=Pl.d*sgn;
  if(S.t==='sph'){ const del=V3.dot(n,S.c)-d, R=S.r; if(del>=R) return 0; if(del<=-R) return 4/3*PI_*R*R*R; const h=R-del; return PI_*h*h*(3*R-h)/3; }
  const W=V3.sub(S.b,S.a), H=V3.len(W), w=mul3(W,1/H), nw=V3.dot(n,w), np=V3.sub(n,mul3(w,nw)), pl=V3.len(np), r=S.r;
  if(S.t==='cyl'){ const base=PI_*r*r*H;
    if(Math.abs(nw)<1e-12){ const h=(d-V3.dot(n,S.a))/(pl||1e-18); return pl<1e-12?(V3.dot(n,S.a)<=d?base:0):H*segA3(r,h); }
    const al=(d-V3.dot(n,S.a))/(H*nw), be=-pl/(H*nw); // t*(x) = al + be·x; giữ t ≤ t* nếu nw > 0
    const F0=x=>x*Math.sqrt(Math.max(0,r*r-x*x))+r*r*Math.asin(Math.max(-1,Math.min(1,x/r))), F1=x=>-2/3*Math.pow(Math.max(0,r*r-x*x),1.5);
    const cuts=[-r,r]; if(Math.abs(be)>1e-15){ [(0-al)/be,(1-al)/be].forEach(x=>{ if(x>-r&&x<r) cuts.push(x); }); } cuts.sort((p,q)=>p-q);
    let L=0; for(let i=0;i+1<cuts.length;i++){ const x0=cuts[i], x1=cuts[i+1], tm=al+be*(x0+x1)/2; if(tm>=1) L+=F0(x1)-F0(x0); else if(tm>0) L+=al*(F0(x1)-F0(x0))+be*(F1(x1)-F1(x0)); }
    const Vlow=H*L; return nw>0?Vlow:base-Vlow; }
  // nón: mặt phẳng vuông góc với trục thì tính đúng (khối nón cụt / nón nhỏ), còn lại tích phân số theo chiều cao
  if(pl<1e-12){ const ts=Math.max(0,Math.min(1,(d-V3.dot(n,S.a))/(nw*H))), low=PI_*r*r*H/3*(1-Math.pow(1-ts,3)); return nw>0?low:PI_*r*r*H/3-low; }
  const N=4000; let s=0; for(let i=0;i<=N;i++){ const t=i/N, rho=r*(1-t), c=d-V3.dot(n,S.a)-nw*H*t, A=pl<1e-12?(c>=0?PI_*rho*rho:0):segA3(rho,c/pl); s+=(i===0||i===N?1:i%2?4:2)*A; } return s*H/N/3; }
function kcFull3(S){ if(S.t==='sph') return 4/3*PI_*S.r**3; const H=dist3(S.a,S.b); return S.t==='cyl'?PI_*S.r*S.r*H:PI_*S.r*S.r*H/3; }
/* lưới phần giữ lại và các điểm nằm trên mặt phẳng (để dựng thiết diện) */
function kcPart3(S,Pl,sgn){ const n=mul3(Pl.n,sgn), d=Pl.d*sgn, G=[], on=[], NT=q3(24), NC=q3(48);
  const clip=(P0,P1)=>{ const s0=V3.dot(n,P0)-d, s1=V3.dot(n,P1)-d; if(s0<=0&&s1<=0) return [0,1]; if(s0>0&&s1>0) return null; const tc=s0/(s0-s1); return s0<=0?[0,tc]:[tc,1]; };
  if(S.t==='sph'){ const del=V3.dot(n,S.c)-d, R=S.r, B=basis3(n); if(del>=R) return {G:[],on:[]}; const ph0=del<=-R?0:Math.acos(Math.max(-1,Math.min(1,-del/R)));
    const pt=(ph,th)=>add3(S.c,add3(add3(mul3(B[0],R*Math.sin(ph)*Math.cos(th)),mul3(B[1],R*Math.sin(ph)*Math.sin(th))),mul3(n,R*Math.cos(ph))));
    G.push({P:Array.from({length:NT+1},(_,i)=>{ const ph=ph0+(PI_-ph0)*i/NT; return Array.from({length:NC+1},(_,j)=>pt(ph,2*PI_*j/NC)); }),nu:NT,nv:NC});
    if(ph0>0) for(let j=0;j<NC;j++) on.push(pt(ph0,2*PI_*j/NC)); return {G:G,on:on}; }
  const W=V3.sub(S.b,S.a), B=basis3(unit3(W)), dir=th=>add3(mul3(B[0],Math.cos(th)),mul3(B[1],Math.sin(th))), cone=S.t==='cone';
  // mặt xung quanh: đường sinh tại góc θ
  const lat=Array.from({length:NC+1},(_,j)=>{ const th=2*PI_*j/NC, P0=add3(S.a,mul3(dir(th),S.r)), P1=cone?S.b:add3(S.b,mul3(dir(th),S.r)), iv=clip(P0,P1); if(!iv) return null;
    if(iv[0]>1e-9) on.push(lerp3(P0,P1,iv[0])); if(iv[1]<1-1e-9) on.push(lerp3(P0,P1,iv[1])); return Array.from({length:NT+1},(_,i)=>lerp3(P0,P1,iv[0]+(iv[1]-iv[0])*i/NT)); });
  G.push({P:Array.from({length:NT+1},(_,i)=>lat.map(c=>c?c[i]:null)),nu:NT,nv:NC});
  // đáy (trụ: hai đáy): bán kính tại góc θ
  (cone?[S.a]:[S.a,S.b]).forEach(C=>{ const rad=Array.from({length:NC+1},(_,j)=>{ const P1=add3(C,mul3(dir(2*PI_*j/NC),S.r)), iv=clip(C,P1); if(!iv) return null;
      if(iv[0]>1e-9) on.push(lerp3(C,P1,iv[0])); if(iv[1]<1-1e-9) on.push(lerp3(C,P1,iv[1])); return Array.from({length:9},(_,i)=>lerp3(C,P1,iv[0]+(iv[1]-iv[0])*i/8)); });
    G.push({P:Array.from({length:9},(_,i)=>rad.map(c=>c?c[i]:null)),nu:8,nv:NC,noU:true,flat:true}); });
  return {G:G,on:on}; }
function kcSection3(on,Pl){ if(on.length<3) return null; const c=on.reduce((s,p)=>add3(s,mul3(p,1/on.length)),[0,0,0]), B=basis3(Pl.n), uniq=[];
  on.forEach(p=>{ if(!uniq.some(q=>dist3(p,q)<1e-7)) uniq.push(p); }); if(uniq.length<3) return null;
  uniq.sort((p,q)=>{ const a=V3.sub(p,c), b=V3.sub(q,c); return Math.atan2(V3.dot(a,B[1]),V3.dot(a,B[0]))-Math.atan2(V3.dot(b,B[1]),V3.dot(b,B[0])); }); return uniq; }
function kcInfo3(f){ const S=kcSrc3(f), Pl=kcPlane3(f); if(!S||!Pl) return null; const v1=kcVol3(S,Pl,1), full=kcFull3(S), v2=full-v1;
  const sgn=f.part==='lon'?(v1>=v2?1:-1):(v1<=v2?1:-1); return {S:S,Pl:Pl,sgn:sgn,V:sgn===1?v1:v2,full:full}; }
function kcMesh3(f){ const I=kcInfo3(f); if(!I) return null; const A=kcPart3(I.S,I.Pl,I.sgn), G=A.G.slice(), sec=kcSection3(A.on,I.Pl);
  if(f.part==='ca'){ const B=kcPart3(I.S,I.Pl,-I.sgn); B.G.forEach(m=>{ m.ghost=true; m.col='#9AA7BD'; G.push(m); }); }
  if(sec){ const c=sec.reduce((s,p)=>add3(s,mul3(p,1/sec.length)),[0,0,0]), ring=sec.concat([sec[0]]); G.push({P:ring.map(p=>[p,c]),nu:ring.length-1,nv:1,noU:true,noV:true,flat:true,sec:true,col:CSSEC}); }
  return G; }
function kcSecInfo3(I){ const S=I.S, n=I.Pl.n, d=I.Pl.d;
  if(S.t==='sph'){ const del=V3.dot(n,S.c)-d; if(Math.abs(del)>=S.r) return null; return {k:'hình tròn bán kính '+fe(Math.sqrt(S.r*S.r-del*del)),A:PI_*(S.r*S.r-del*del)}; }
  const W=V3.sub(S.b,S.a), H=V3.len(W), w=mul3(W,1/H), nw=V3.dot(n,w), np=V3.sub(n,mul3(w,nw)), pl=V3.len(np), r=S.r;
  if(S.t==='cyl'){ if(Math.abs(nw)<1e-12){ const h=Math.abs((d-V3.dot(n,S.a))/(pl||1)); if(h>=r) return null; return {k:'hình chữ nhật',A:2*Math.sqrt(r*r-h*h)*H}; }
    const al=(d-V3.dot(n,S.a))/(H*nw), be=-pl/(H*nw), F0=x=>x*Math.sqrt(Math.max(0,r*r-x*x))+r*r*Math.asin(Math.max(-1,Math.min(1,x/r)));
    const lo=Math.abs(be)<1e-15?(al>=0&&al<=1?-r:r):Math.max(-r,Math.min((0-al)/be,(1-al)/be)), hi=Math.abs(be)<1e-15?(al>=0&&al<=1?r:-r):Math.min(r,Math.max((0-al)/be,(1-al)/be));
    if(hi<=lo) return null; const A=(F0(hi)-F0(lo))/Math.abs(nw), full=lo<=-r+1e-12&&hi>=r-1e-12; return {k:pl<1e-12?'hình tròn':full?'elip':'một phần elip (giới hạn bởi cung elip và dây cung trên đáy)',A:A}; }
  if(pl<1e-12){ const ts=(d-V3.dot(n,S.a))/(nw*H); if(ts<=0||ts>=1) return null; const rho=r*(1-ts); return {k:'hình tròn bán kính '+fe(rho),A:PI_*rho*rho}; }
  const d0=DR3; DR3=0; const A=kcPart3(S,I.Pl,I.sgn); DR3=d0; /* số đo luôn tính trên lưới đủ mật độ */ const sec=kcSection3(A.on,I.Pl); if(!sec) return null; const area=polyArea(sec), lat=A.on.length, ang=Math.asin(Math.min(1,Math.abs(nw))), half=Math.atan(r/H);
  const base=sec.some(p=>Math.abs(V3.dot(V3.sub(p,S.a),w))<1e-7), kind=pl<1e-12?'hình tròn':base?'giới hạn bởi một cung '+(ang>PI_/2-half+1e-9?'elip':Math.abs(ang-(PI_/2-half))<1e-9?'parabol':'hypebol')+' và dây cung trên đáy':'elip';
  return {k:kind,A:area,approx:true}; }
function kcDesc3(f){ const I=kcInfo3(f), nm='<b>'+esc(f.n||'W')+'</b>'; if(!I) return 'Khối '+nm+' <span class="hint">khối nguồn hoặc mặt phẳng không xác định</span>';
  const srcN=f.src.o?objName3(f.src.o):f.src.t==='cyl'?'hình trụ bán kính '+pe3(f.src.r)+', chiều cao '+pe3(f.src.h)+' (trục Oz)':f.src.t==='cone'?'hình nón bán kính '+pe3(f.src.r)+', chiều cao '+pe3(f.src.h)+' (trục Oz)':'khối cầu tâm O bán kính '+pe3(f.src.r);
  const plN=f.pl.eq?'('+pe3(f.pl.eq)+')':objName3(Array.isArray(f.pl.spec)?null:f.pl.spec)||'mặt phẳng', si=kcSecInfo3(I), kind=I.S.t==='sph'?'khối cầu':I.S.t==='cyl'?'khối trụ':'khối nón';
  if(I.V<=1e-12) return 'Khối '+nm+': mặt phẳng '+plN+' không cắt '+kind+'.';
  return 'Khối '+nm+': '+(f.part==='ca'?'hai phần':'phần '+(f.part==='lon'?'lớn':'nhỏ')+' hơn')+' của '+(f.src.o?kind+' '+srcN:srcN)+' bị mặt phẳng '+plN+' cắt; '+(si?'thiết diện: '+si.k+(isFinite(si.A)?', <i>S</i> '+(si.approx?'≈ '+fmt(si.A,3):'= '+valPi3(si.A)):'')+'; ':'')+'<i>V</i> = <b>'+valPi3(I.V)+'</b> (cả khối '+valPi3(I.full)+')'; }
function kcArgs3(raw){ const p=args3raw(raw); need3(p.length>=2,'Cú pháp: CatKhoi(khối, mặt phẳng), ví dụ CatKhoi(tru(2, 4), z = x), CatKhoi(Tr, (P)), CatKhoi(cau(3), (P), phan = lon).');
  const o={part:'nho'}; let m; const src=p[0].trim();
  if((m=src.match(/^(tru|cylinder)\s*\((.+)\)$/i))){ const q=splitArgs3(m[2]); need3(q.length===2,'tru(r, h)'); o.src={t:'cyl',r:q[0],h:q[1]}; }
  else if((m=src.match(/^(non|cone)\s*\((.+)\)$/i))){ const q=splitArgs3(m[2]); need3(q.length===2,'non(r, h)'); o.src={t:'cone',r:q[0],h:q[1]}; }
  else if((m=src.match(/^(cau|sphere)\s*\((.+)\)$/i))){ o.src={t:'sph',r:m[2].trim()}; }
  else { const a=argOf3(src); need3(a.o,'Khối cần cắt là hình trụ, hình nón, mặt cầu đã dựng (gọi bằng tên) hoặc tru(r, h), non(r, h), cau(R).'); const t=(so.uf.find(x=>x.id===a.o)||{}).type; need3(t==='CY3'||t==='CO3'||t==='S3'||t==='sph','Chỉ cắt được hình trụ, hình nón, mặt cầu.'); o.src={o:a.o}; }
  const pl=p[1].trim(); if(/=/.test(pl)&&!/^\(?[A-Za-zα-ω]\)?\s*$/.test(pl)) o.pl={eq:pl.replace(/^\((.*)\)$/,'$1')}; else { const a=argOf3(pl); need3(kind3(a)===2,'Đối số thứ hai là mặt phẳng: (P), (ABC) hoặc phương trình như z = x.'); o.pl={spec:spec3(a)}; }
  p.slice(2).forEach(s=>{ const t=s.trim().toLowerCase().replace(/\s+/g,''); if(/^(phan|part)=(lon|large|larger)$/.test(t)) o.part='lon'; else if(/^(phan|part)=(nho|small|smaller)$/.test(t)) o.part='nho'; else if(/^(phan|part)=(ca|both)$/.test(t)) o.part='ca'; else need3(false,'Tùy chọn: phan = nho | lon | ca.'); });
  return o; }
/* ----- gắn vào các hàm chung ----- */
const meshList3S3=meshList3; meshList3=function(M,rad){ const out=meshList3S3(M,rad); so.uf.forEach(f=>{ if(so.hide[f.id]) return; const g=f.type==='KC3'?kcMesh3(f):f.type==='PS3'?psMesh3(f):null; if(g) out[f.id]=g; }); return out; };
const meshBox3S3=meshBox3; meshBox3=function(hiC,loC){ let any=meshBox3S3(hiC,loC); so.uf.forEach(f=>{ if(so.hide[f.id]) return; let b=null;
    if(f.type==='KC3'||f.type==='PS3'){ const G=f.type==='KC3'?kcMesh3(f):psMesh3(f); if(G) b=ptsBox3([].concat(...G.map(m=>[].concat(...m.P)))); } else if(f.type==='CV3'){ const P=cvPts3(f); if(P) b=ptsBox3(P); }
    if(!b) return; any=true; for(let k=0;k<3;k++){ hiC[k]=Math.max(hiC[k],b.hi[k]); loC[k]=Math.min(loC[k],b.lo[k]); } }); return any; };
const csMesh3S3=csMesh3; csMesh3=function(f){ const G=csMesh3S3(f); if(!G||!f.st) return G; const P=csProf3(f); if(!P) return G; const r=P.hi, L=1.35*r;
  G.push({P:Array.from({length:13},(_,i)=>Array.from({length:49},(_,j)=>{ const th=2*PI_*j/48; return [r*Math.cos(th),r*Math.sin(th),-L+2*L*i/12]; })),nu:12,nv:48,ghost:true,col:'#8FA3C4'});
  G.push({P:Array.from({length:13},(_,i)=>Array.from({length:49},(_,j)=>{ const th=2*PI_*j/48; return [r*Math.cos(th),-L+2*L*i/12,r*Math.sin(th)]; })),nu:12,nv:48,ghost:true,col:'#C49A8F'}); return G; };
const descExt3S3=descExt3; descExt3=function(f,M){
  if(f.type==='KC3') return kcDesc3(f);
  if(f.type==='PS3') return 'Mặt tham số <b>'+esc(f.n||'c')+'</b>: (<i>x</i>; <i>y</i>; <i>z</i>) = ('+f.ex.map(pe3).join('; ')+'), '+esc(f.u.n)+' ∈ ['+pe3(f.u.a)+'; '+pe3(f.u.b)+'], '+esc(f.v.n)+' ∈ ['+pe3(f.v.a)+'; '+pe3(f.v.b)+']'+(psMesh3(f)?'':' <span class="hint">chưa vẽ được: kiểm tra biểu thức, khoảng</span>');
  if(f.type==='CV3') return 'Đường cong <b>'+esc(f.n||'k')+'</b>: (<i>x</i>; <i>y</i>; <i>z</i>) = ('+f.ex.map(pe3).join('; ')+'), '+esc(f.t.n)+' ∈ ['+pe3(f.t.a)+'; '+pe3(f.t.b)+']';
  if(f.type==='CS3'&&f.st) return descExt3S3(f,M).replace(/^Khối (<b>[^<]*<\/b>): đáy là hình tròn tâm O bán kính ([^;]+); thiết diện vuông góc với Ox là hình vuông có tâm nằm trên đáy/,'Khối $1 là giao của hai hình trụ <i>x</i>² + <i>y</i>² ≤ R², <i>x</i>² + <i>z</i>² ≤ R² (R = $2); thiết diện vuông góc với Ox là hình vuông');
  return descExt3S3(f,M); };
const extentExt3S3=extentExt3; extentExt3=function(f,M){ if(f.type!=='KC3'&&f.type!=='PS3'&&f.type!=='CV3') return extentExt3S3(f,M); const hi=[-1e9,-1e9,-1e9], lo=[1e9,1e9,1e9]; if(!meshBox3S3) return 0;
  let b=null; if(f.type==='CV3'){ const P=cvPts3(f); b=P&&ptsBox3(P); } else { const G=f.type==='KC3'?kcMesh3(f):psMesh3(f); b=G&&ptsBox3([].concat(...G.map(m=>[].concat(...m.P)))); }
  if(!b) return 0; let r=0; for(let i=0;i<8;i++) r=Math.max(r,dist3([i&1?b.hi[0]:b.lo[0],i&2?b.hi[1]:b.lo[1],i&4?b.hi[2]:b.lo[2]],so.c)); return r; };
const facePoly3S3=facePoly3; facePoly3=function(f,M){ return f.type==='CV3'?null:facePoly3S3(f,M); };
const drawExt3S3=drawExt3; drawExt3=function(f,X){
  if(f.type==='CV3'){ const P=cvPts3(f); if(!P) return {h:'',hits:'',pk:''}; const S=P.filter(Boolean).map(X.pr); return {h:curve3(P,'ucurve',X),hits:S.length>1?'<polyline class="ohit" data-o="'+f.id+'" points="'+S.map(q=>X.f1(q[0])+','+X.f1(q[1])).join(' ')+'" style="fill:none;stroke-width:12"/>':'',pk:S.length>1?'<polyline class="usl pk" points="'+S.map(q=>X.f1(q[0])+','+X.f1(q[1])).join(' ')+'" style="fill:none"/>':''}; }
  if(f.type==='KC3'||f.type==='PS3'){ const G=X.mesh&&X.mesh[f.id]; if(!G) return {h:'',hits:'',pk:''}; const out=meshDraw3(G,X,f);
    if(f.type==='KC3'){ const sec=G.find(m=>m.sec); if(sec){ const ring=sec.P.map(r=>r[0]); out.h+=curve3(ring,'umsh usecl',X); if(X.fill!==false) out.h+=X.poly(ring.map(X.pr),'usecf',' style="fill:'+CSSEC+';fill-opacity:.45;stroke:none"'); } }
    return out; }
  return drawExt3S3(f,X); };
/* ----- lệnh ----- */
(function(){ const add=(names,syn,desc,fn)=>{ const C=[names,syn,desc,fn]; C.raw=true; SC.push(C); };
  add(['CatKhoi','CutSolid'],'CatKhoi(khối, mặt phẳng)','Cắt hình trụ, hình nón, mặt cầu bằng một mặt phẳng: CatKhoi(Tr, (P)), CatKhoi(tru(2, 4), z = x) (trụ đáy tại O, trục Oz), CatKhoi(non(2, 4), (P)), CatKhoi(cau(3), z = 1); giữ phần nhỏ hơn, thêm phan = lon hoặc phan = ca (cả hai phần, phần kia vẽ mờ). Thiết diện tô vàng, thể tích phần giữ lại.',
    (a,n)=>{ const o=kcArgs3(a), f=Object.assign({id:nid('f'),type:'KC3',n:n?objNameOk3(n):objName3New('KC3')},o); need3(kcInfo3(f),'Không xác định được khối hoặc mặt phẳng (phương trình mặt phẳng phải bậc nhất).'); if(o.src.o) so.hide[o.src.o]=true;
      if(so.kind!=='free'&&!so.up.length&&!so.us.length&&!so.uf.length&&!so.ms.length){ so.kind='free'; so.d={}; renderDims(); solidModel(); }
      so.uf.push(f); so.pick=f.id; so.res='<span>'+kcDesc3(f)+'</span>'; return ''; });
  add(['GiaoHaiTru','TwoCylinders'],'GiaoHaiTru(r)','Khối là giao của hai hình trụ bán kính r có trục Oz và Oy (x² + y² ≤ r², x² + z² ≤ r²): thiết diện vuông góc với Ox là hình vuông, V = 16r³/3; vẽ kèm hai hình trụ mờ.',
    (a,n)=>{ const q=args3raw(a); need3(q.length>=1&&val(subst3(q[0]))>0,'Cú pháp: GiaoHaiTru(r), r > 0.'); const e=csAdd3('vuongtam; tron('+q[0]+')'+(q.slice(1).length?'; '+q.slice(1).join('; '):''),n&&objNameOk3(n)); const f=so.uf[so.uf.length-1]; f.st=true; so.res='<span>'+descExt3(f)+'</span>'; return e; });
  add(['BeMat','BềMặt','Surface'],'BeMat(x(u,v), y(u,v), z(u,v), u, a, b, v, c, d)','Mặt tham số, ví dụ BeMat(u, sqrt(u) cos(v), sqrt(u) sin(v), u, 0, 4, v, 0, 2pi); dùng được hàm tự đặt f(x) = … và thanh trượt.',
    (a,n)=>{ const p=args3raw(a); need3(p.length===9,'Cú pháp: BeMat(x(u,v), y(u,v), z(u,v), u, a, b, v, c, d).'); const un=p[3].trim(), vn=p[6].trim(); need3(/^[a-z]$/.test(un)&&/^[a-z]$/.test(vn)&&un!==vn,'Tên hai tham số là hai chữ cái thường khác nhau, ví dụ u, v.');
      const f={id:nid('f'),type:'PS3',n:n?objNameOk3(n):objName3New('PS3'),ex:p.slice(0,3),u:{n:un,a:p[4],b:p[5]},v:{n:vn,a:p[7],b:p[8]}}; need3(psMesh3(f),'Không vẽ được mặt: kiểm tra biểu thức (biến '+un+', '+vn+') và khoảng.');
      if(so.kind!=='free'&&!so.up.length&&!so.us.length&&!so.uf.length&&!so.ms.length){ so.kind='free'; so.d={}; renderDims(); solidModel(); }
      so.uf.push(f); so.pick=f.id; so.res='<span>'+descExt3(f)+'</span>'; if(so.uf.filter(x=>MESHT3[x.type]).length===1){ so.yaw=-0.5; so.pitch=0.38; so.zoom=1; } return ''; });
  add(['DuongCong','ĐườngCong','Curve'],'DuongCong(x(t), y(t), z(t), t, a, b)','Đường cong tham số trong không gian, ví dụ DuongCong(t, sqrt(t), 0, t, 0, 4) (đồ thị y = √x trong mặt Oxy), DuongCong(cos(t), sin(t), t/4, t, 0, 4pi).',
    (a,n)=>{ const p=args3raw(a); need3(p.length===6,'Cú pháp: DuongCong(x(t), y(t), z(t), t, a, b).'); const tn=p[3].trim(); need3(/^[a-z]$/.test(tn),'Tên tham số là một chữ cái thường, ví dụ t.');
      const f={id:nid('f'),type:'CV3',n:n?objNameOk3(n):objName3New('CV3'),ex:p.slice(0,3),t:{n:tn,a:p[4],b:p[5]}}; const P=cvPts3(f); need3(P&&P.filter(Boolean).length>1,'Không vẽ được đường cong: kiểm tra biểu thức và khoảng.');
      so.uf.push(f); so.pick=f.id; so.res='<span>'+descExt3(f)+'</span>'; return ''; });
})();
/* nhóm Hình mẫu mặt cong: dựng trên hình trống (hoàn tác được về hình trước) */
(function(){ const box=$('#tplBox'); if(!box) return; box.addEventListener('click',e=>{ const b=e.target.closest('[data-tpl3]'); if(!b) return; let cmds=[]; try{ cmds=JSON.parse(b.dataset.tpl3); }catch(er){ return; }
  solidSnap(); solidSet('free'); so.num=[]; const bad=[]; cmds.forEach(c=>{ try{ runSolid(c); }catch(er){ bad.push(c+': '+er.message); } }); refresh3();
  const M=solidPts().map, t=so.pick?objDesc(so.pick,M):''; smsg(bad.length?'Không dựng được: '+bad.join(' ; '):'Đã dựng: '+String(t||'').replace(/<[^>]+>/g,''),!!bad.length); }); })();
