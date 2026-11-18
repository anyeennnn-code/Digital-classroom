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
    if(f.type==='SF3'){ const fn=sfFn3(f.e); if(!fn) return; const L=Math.max(2.5,Math.min(8,rad*0.6)), zc=3*L, N=26;
      out[f.id]=[meshOf3((x,y)=>{ const z=fn(x,y); return isFinite(z)&&Math.abs(z)<=zc?[x,y,z]:null; },-L,L,N,-L,L,N)]; }
    else if(f.type==='RV3'){ const g=rvMesh3(f); if(g) out[f.id]=g; } });
  return out; }
/* bộ đệm độ sâu; trả hàm p => true nếu điểm p bị mặt cong che */
function zbuf3(list){ const W=300,H=225, Z=new Float32Array(W*H).fill(Infinity); let any=false;
  const tri=(a,b,c)=>{ const den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]); if(Math.abs(den)<1e-9) return;
    const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))), x1=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0]))), y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))), y1=Math.min(H-1,Math.ceil(Math.max(a[1],b[1],c[1])));
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const px=x+.5, py=y+.5, w1=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/den, w2=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/den, w3=1-w1-w2;
      if(w1<-.05||w2<-.05||w3<-.05) continue; const z=w1*a[2]+w2*b[2]+w3*c[2], k=y*W+x; if(z<Z[k]){ Z[k]=z; any=true; } } };
  [].concat(...list.map(x=>Array.isArray(x)?x:[x])).forEach(ms=>{ const S=ms.P.map(r=>r.map(p=>{ if(!p) return null; const q=rot(p); return [(300+q[0]*so.k)/2,(225-q[2]*so.k)/2,q[1]]; }));
    for(let i=0;i<ms.nu;i++) for(let j=0;j<ms.nv;j++){ const a=S[i][j], b=S[i+1][j], c=S[i+1][j+1], d=S[i][j+1]; if(a&&b&&c) tri(a,b,c); if(a&&c&&d) tri(a,c,d); } });
  if(!any) return null;
  const eps=0.035*(so.rad||1);
  return p=>{ const q=rot(p), x=Math.floor((300+q[0]*so.k)/2), y=Math.floor((225-q[2]*so.k)/2); if(x<0||y<0||x>=W||y>=H) return false; return q[1]>Z[y*W+x]+eps; }; }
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
      const gk=ms.flat?0:Math.max(2,Math.round(Math.max(nu,nv)/8)), gl=[]; if(gk){ if(i%gk===0) gl.push([S[i][j],S[i][j+1]]); if((i+1)===nu&&nu%gk===0) gl.push([S[nu][j],S[nu][j+1]]); if(j%gk===0) gl.push([S[i][j],S[i+1][j]]); }
      Q.push({q:[S[i][j],S[i+1][j],S[i+1][j+1],S[i][j+1]],gl:gl,base:base,dep:dep,k:Math.abs(V3.dot(nn,Lt)),hid:hf,flat:!!ms.flat}); }
    // biên của lưới (bỏ cạnh khép kín) và đường viền ngoài
    const same=(p,q)=>p&&q&&dist3(p,q)<1e-7, closedU=P[0].every((p,j)=>same(p,P[nu][j])), closedV=P.every(r=>same(r[0],r[nv]));
    if(!closedU&&!ms.noU) [0,nu].forEach(i=>{ if(!P[i].every(p=>p&&same(p,P[i][0]))) edges.push(curve3(P[i],'umsh',X)); });
    if(!closedV&&!ms.noV) [0,nv].forEach(j=>{ const col=P.map(r=>r[j]); if(!col.every(p=>p&&same(p,col[0]))) edges.push(curve3(col,'umsh',X)); });
    if(ms.flat) return;
    const sil=(a,b)=>{ if(!a||!b||(X.cut(lerp3(a,b,.5))&&X.cut(a)&&X.cut(b))) return; const p=X.pr(a), q=X.pr(b); edges.push('<line class="umsh" x1="'+X.f1(p[0])+'" y1="'+X.f1(p[1])+'" x2="'+X.f1(q[0])+'" y2="'+X.f1(q[1])+'"/>'); };
    const sd=(i,j)=>{ if(closedU) i=(i+nu)%nu; if(closedV) j=(j+nv)%nv; return side[i+','+j]; };
    for(let i=0;i<nu;i++) for(let j=closedV?0:1;j<nv;j++){ const s1=sd(i,j-1), s2=sd(i,j); if(s1&&s2&&s1!==s2) sil(P[i][j],P[i+1][j]); }
    for(let i=closedU?0:1;i<nu;i++) for(let j=0;j<nv;j++){ const s1=sd(i-1,j), s2=sd(i,j); if(s1&&s2&&s1!==s2) sil(P[i][j],P[i][j+1]); } });
  Q.sort((p,q)=>q.dep-p.dep);
  Q.forEach(o=>{ const k=0.5+0.5*o.k, b=o.base, col=rgb3(b.map(v=>v*k+(255-v)*0.18*(1-k))), edge=rgb3(b.map(v=>v*0.55)), op=o.flat?0.72:0.62;
    const fo=fill?(op-0.3*o.hid):0;
    out.h+='<polygon class="umesh" points="'+o.q.map(q=>X.f1(q[0])+','+X.f1(q[1])).join(' ')+'" style="fill:'+col+';fill-opacity:'+fo.toFixed(2)+';stroke:'+(fill?col:edge)+';stroke-opacity:'+(fill?fo*0.35:0.3).toFixed(2)+'"/>';
    if(o.gl.length) out.h+='<path class="ugl" d="'+o.gl.map(e=>'M'+X.f1(e[0][0])+' '+X.f1(e[0][1])+'L'+X.f1(e[1][0])+' '+X.f1(e[1][1])).join('')+'" style="stroke:'+edge+';stroke-opacity:'+(0.42-0.25*o.hid).toFixed(2)+'"/>'; });
  out.h+=edges.join('');
  const hull=hull2(all);
  if(hull.length>2) out.hits=X.poly(hull,'fhit',' data-o="'+f.id+'"');
  return out; }
/* vẽ lại trục tọa độ sau mặt cong: phần trước mặt nét liền, phần sau mặt nét đứt */
function axesOver3(X,L,loC){ let h=''; for(let k=0;k<3;k++){ const e=[0,0,0]; e[k]=1; const lo=Math.min(0,Math.floor(loC[k])), pts=[];
    for(let i=0;i<=80;i++) pts.push(mul3(e,lo+(L-lo)*i/80)); h+=curve3(pts,'axl',X); } return h; }

/* ================= Bước 2 (phiên bản 69): KHỐI TRÒN XOAY (RV3) =================
   Miền phẳng trong mặt Oxy giới hạn bởi y = f(x), y = g(x), x = a, x = b quay quanh trục ax = {t, c}:
   t 'y' – đường thẳng y = c (song song Ox; trục Ox là c = 0), t 'x' – đường thẳng x = c (song song Oy; trục Oy là c = 0); góc ang độ (≤ 360).
   g bỏ trống: quay quanh đường y = c thì g = c (miền sát trục); quay quanh x = c thì g = 0 (miền dưới đồ thị, tính theo phương pháp vỏ trụ).
   Đối tượng: {type:'RV3', n, f, g, lo, hi, loS, hiS, ax:{t,c}, ang, col}. Vẽ: mặt do từng cạnh của biên miền quay tạo ra, mặt cắt khi ang < 360,
   đồ thị y = f(x) (và g) trong mặt Oxy, trục quay (nét gạch chấm). Thể tích: tích phân số (Simpson), viết dạng kπ khi được. */
MESHT3.RV3=1; EXT3.RV3=1; NM3.RV3=['K'];
const RVCUT='#F2A65A';
function fx3(e){ if(e==null||String(e).trim()==='') return null; try{ const c=compileF(parse(String(e).replace(/−/g,'-'),{keep:['x']}),['x']); return x=>{ const v=Number(c([x])); return isFinite(v)?v:NaN; }; }catch(er){ return null; } }
function rvProf3(f){ const F=fx3(f.f); if(!F) return null; const t=f.ax.t, c=f.ax.c, G0=f.g!=null&&String(f.g).trim()!==''?fx3(f.g):null; if(f.g&&!G0) return null;
  const G=G0||(t==='y'?(()=>c):(()=>0)); return {F:F,G:G,t:t,c:c,lo:f.lo,hi:f.hi,ang:Math.max(1,Math.min(360,f.ang||360))}; }
function rvT3(P,x,y,th){ const ct=Math.cos(th), st=Math.sin(th); return P.t==='y'?[x,P.c+(y-P.c)*ct,(y-P.c)*st]:[P.c+(x-P.c)*ct,y,(x-P.c)*st]; }
const rvR3=(P,x,y)=>Math.abs(P.t==='y'?y-P.c:x-P.c);
function rvMesh3(f){ const P=rvProf3(f); if(!P) return null; const N=32, nv=Math.max(6,Math.round(40*P.ang/360)), A=P.ang*PI_/180, xs=Array.from({length:N+1},(_,i)=>P.lo+(P.hi-P.lo)*i/N);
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
function rvVol3(f){ const P=rvProf3(f); if(!P) return null; const n=2000, h=(P.hi-P.lo)/n; let s=0, cross=false;
  for(let i=0;i<=n;i++){ const x=P.lo+h*i, w=i===0||i===n?1:i%2?4:2, F=P.F(x), G=P.G(x); if(!isFinite(F)||!isFinite(G)) return null; let v;
    if(P.t==='y'){ const a=F-P.c, b=G-P.c; v=a*b>=0?PI_*Math.abs(a*a-b*b):PI_*Math.max(a*a,b*b); if(a*b<0) cross=true; }
    else v=2*PI_*Math.abs(x-P.c)*Math.abs(F-G);
    s+=w*v; }
  const straddle=P.t==='x'&&(P.lo-P.c)*(P.hi-P.c)<0; return {v:s*h/3*P.ang/360,cross:cross,straddle:straddle}; }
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
function rvArgs3(raw){ const parts=raw.indexOf(';')>=0?raw.split(';').map(s=>s.trim().replace(/(\d),(\d)/g,'$1.$2')):splitArgs3(raw); const pos=[]; let ax={t:'y',c:0}, ang=360;
  parts.forEach(s=>{ const t=s.trim(); let m;
    if(/^(truc\s*=\s*|axis\s*=\s*)?O[xX]$/.test(t)){ ax={t:'y',c:0}; return; }
    if(/^(truc\s*=\s*|axis\s*=\s*)?O[yY]$/.test(t)){ ax={t:'x',c:0}; return; }
    if((m=t.match(/^(?:truc\s*=\s*|axis\s*=\s*)?([xy])\s*=\s*(.+)$/))){ const v=val(m[2]); need3(isFinite(v),'Trục quay chưa hợp lệ: '+t+'.'); ax={t:m[1],c:v}; return; }
    if((m=t.match(/^(?:goc|góc|angle)\s*=\s*(.+?)\s*°?$/i))||(m=t.match(/^(.+?)\s*°$/))){ const v=val(m[1]); need3(isFinite(v)&&v>0&&v<=360,'Góc quay từ 0° đến 360°.'); ang=v; return; }
    pos.push(t); });
  need3(pos.length===3||pos.length===4,'Cú pháp: TronXoay(f, a, b) hoặc TronXoay(f, g, a, b); thêm Oy, y = k, x = k, 270°.');
  const f=pos[0], g=pos.length===4?pos[1]:null, aS=pos[pos.length-2], bS=pos[pos.length-1], a=val(aS), b=val(bS);
  need3(fx3(f),'Không đọc được hàm số y = '+f+' (biến là x).'); need3(!g||fx3(g),'Không đọc được hàm số y = '+g+' (biến là x).');
  need3(isFinite(a)&&isFinite(b)&&Math.abs(a-b)>1e-9,'Hai cận a, b phải là hai số khác nhau.'); need3(Math.abs(b-a)<=200,'Đoạn [a; b] quá dài.');
  const lo=Math.min(a,b), hi=Math.max(a,b);
  return {f:f,g:g,lo:lo,hi:hi,loS:a<b?aS:bS,hiS:a<b?bS:aS,ax:ax,ang:ang}; }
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
