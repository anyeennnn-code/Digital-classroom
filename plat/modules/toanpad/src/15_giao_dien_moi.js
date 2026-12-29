/* ================= GIAO DIỆN MỚI CỦA TOÁNPAD (docs/giao-dien/SPEC-GIAO-DIEN-MOI.md mục 8.5) =================
   Ghép sau 14_bo_cuc.js, trước 09_khoi_dong.js; chỉ chạy khi GDM (toanpad.html#gdm). Tắt cờ thì tệp này không làm gì:
   labPlace3, shade3 (khai báo ở 05) vẫn là null, netDraw3 (05b) là bản cũ. */
if(GDM){
/* ----- chỗ đặt tên điểm: thử nhiều hướng quanh điểm, tránh cạnh, trục, điểm và tên khác; đang kéo thì giữ chỗ cũ ----- */
let LAP3={};
labPlace3=function(h,pts,P,C2){ const seg=[], bx=[]; let m, re=/<line class="([^"]*)" x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"/g; while((m=re.exec(h))){ if(/hit|grd|umsh|ugl/.test(m[1])) continue; seg.push([+m[2],+m[3],+m[4],+m[5],/eh| h/.test(m[1])?2.2:4]); if(seg.length>900) break; }
  re=/<text class="(?:axx|upt)" x="([-\d.]+)" y="([-\d.]+)"/g; while((m=re.exec(h))) bx.push([+m[1]-8,+m[2]-13,+m[1]+8,+m[2]+4]);
  const cut=(s,b)=>{ let t0=0,t1=1; const dx=s[2]-s[0], dy=s[3]-s[1]; for(const [p,q] of [[-dx,s[0]-b[0]],[dx,b[2]-s[0]],[-dy,s[1]-b[1]],[dy,b[3]-s[1]]]){ if(p===0){ if(q<0) return false; } else { const r=q/p; if(p<0){ if(r>t1) return false; if(r>t0) t0=r; } else { if(r<t0) return false; if(r<t1) t1=r; } } } return true; };
  const out={}; pts.forEach(o=>{ const p=P[o.id], fz=so.fsz[o.id]||so.lab||15, w=Math.max(fz*0.72,fz*0.62*String(o.name).length), dx=p[0]-C2[0], dy=p[1]-C2[1], a0=Math.hypot(dx,dy)>1?Math.atan2(dy,dx):-0.8, near=seg.filter(s=>Math.min(s[0],s[2])<p[0]+60&&Math.max(s[0],s[2])>p[0]-60&&Math.min(s[1],s[3])<p[1]+60&&Math.max(s[1],s[3])>p[1]-60); let best=null;
    const old=DR3?LAP3[o.id]:null; for(let k=old?-1:0;k<16;k++) for(const q of [0,1]){ if(k<0&&q) continue; const n=(k+1)>>1, a=a0+(k%2?1:-1)*n*PI_/8, r=[15,21][q]+w*0.22*Math.abs(Math.cos(a)), ox=k<0?old[0]:Math.cos(a)*r, oy=k<0?old[1]:Math.sin(a)*r, x=p[0]+ox, y=p[1]+oy, b=[x-w/2-1,y-fz*0.42,x+w/2+1,y+fz*0.42]; let s=k<0?Math.abs(Math.atan2(Math.sin(Math.atan2(oy,ox)-a0),Math.cos(Math.atan2(oy,ox)-a0)))/PI_*8*0.55-1.6:n*0.55+q*0.6;
      near.forEach(e=>{ if(cut(e,b)) s+=e[4]; }); bx.forEach(c=>{ if(b[0]<c[2]&&c[0]<b[2]&&b[1]<c[3]&&c[1]<b[3]) s+=9; }); pts.forEach(z=>{ if(z!==o){ const g=P[z.id]; if(g[0]>b[0]-5&&g[0]<b[2]+5&&g[1]>b[1]-5&&g[1]<b[3]+5) s+=7; } }); if(b[0]<3||b[2]>597||b[1]<3||b[3]>447) s+=12; if(!best||s<best.s-1e-9) best={s:s,o:[ox,oy],b:b}; }
    out[o.id]=best.o; bx.push(best.b); }); return LAP3=out; };
/* ----- Khối tô bóng (trình chiếu): mặt khối sáng tối theo hướng sáng, có bóng trên mặt nền; mặt của mọi khối sắp chung từ xa đến gần ----- */
const SHC='#7DB2E6';
shade3=function(m,M,pr,f1){ const Lx=-0.42, Ly=-0.66, Lz=0.62, hx=SHC.slice(1).match(/../g).map(v=>parseInt(v,16)), mix=k=>'rgb('+hx.map(v=>Math.round(k<=1?v*k:v+(255-v)*Math.min(1,(k-1)*1.7))).join(',')+')', IT=[], GD=[]; let z0=Infinity; const hullP=[];
  const solid=(faces,ctr,smooth)=>{ const c=rot(ctr); faces.forEach(F=>{ const R=F.map(rot), n=[0,0,0]; for(let i=0;i<R.length;i++){ const a=R[i], b=R[(i+1)%R.length]; n[0]+=(a[1]-b[1])*(a[2]+b[2]); n[1]+=(a[2]-b[2])*(a[0]+b[0]); n[2]+=(a[0]-b[0])*(a[1]+b[1]); } const l=Math.hypot(n[0],n[1],n[2]); if(l<1e-9) return; const g=[0,1,2].map(k=>R.reduce((s,q)=>s+q[k],0)/R.length); let s=1; if((g[0]-c[0])*n[0]+(g[1]-c[1])*n[1]+(g[2]-c[2])*n[2]<0) s=-1; const N=n.map(v=>v*s/l); F.forEach(p=>{ z0=Math.min(z0,p[2]); hullP.push(p); }); if(N[1]>=-1e-9) return; const d=Math.max(0,N[0]*Lx+N[1]*Ly+N[2]*Lz); IT.push({z:g[1],p:F.map(pr),k:0.66+0.62*d,s:smooth&&F.length===4||smooth===2}); }); };
  const ball=(c,r)=>{ const q=pr(c); z0=Math.min(z0,c[2]-r); for(let i=0;i<24;i++) hullP.push([c[0]+r*Math.cos(i*PI_/12),c[1]+r*Math.sin(i*PI_/12),c[2]-r]); IT.push({z:rot(c)[1],b:[q[0],q[1],r*so.k]}); };
  const ctrOf=P=>[0,1,2].map(k=>P.reduce((s,p)=>s+p[k],0)/P.length), lat=(A,B)=>A.slice(0,-1).map((p,i)=>B?[p,A[i+1],B[i+1],B[i]]:null);
  if(m.F.length) solid(m.F.map(f=>f.map(v=>m.V[v])),ctrOf(m.V),!!m.round); if(m.sphere) ball(m.sphere.c,m.sphere.r);
  so.uf.forEach(f=>{ if(so.hide[f.id]) return; const g=f.type==='S3'||f.type==='CY3'||f.type==='CO3'?objG(f.id,M):null;
    if(f.type==='sph'||f.type==='S3'){ const s=f.type==='sph'?(f.ids.every(i=>M[i])?sphOf(f,M):null):g; if(s) ball(s.c,s.r); }
    else if(g){ const w=V3.sub(g.b,g.a), A=circPts3(g.a,g.r,w), B=f.type==='CY3'?circPts3(g.b,g.r,w):null, c=lerp3(g.a,g.b,f.type==='CY3'?0.5:0.25); solid(B?lat(A,B):A.slice(0,-1).map((p,i)=>[p,A[i+1],g.b]),c,2); solid([A.slice(0,-1)].concat(B?[B.slice(0,-1)]:[]),c); }
    else if((f.type==='pyr'||f.type==='PR3')&&f.ids.every(i=>M[i])){ const ps=f.ids.map(i=>M[i].p), c=ctrOf(ps); if(f.type==='pyr'){ const b=ps.slice(1); solid(b.map((p,i)=>[ps[0],p,b[(i+1)%b.length]]).concat([b]),c); } else { const nb=f.nb, B=ps.slice(0,nb), T=ps.slice(nb); solid(B.map((p,i)=>[p,B[(i+1)%nb],T[(i+1)%nb],T[i]]).concat([B,T]),c); } } });
  if(!IT.length) return ''; IT.sort((a,b)=>b.z-a.z); let h='<defs><filter id="shB" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="7"/></filter><radialGradient id="shS" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#F4FAFF"/><stop offset=".28" stop-color="'+mix(1.22)+'"/><stop offset=".72" stop-color="'+mix(0.86)+'"/><stop offset="1" stop-color="'+mix(0.55)+'"/></radialGradient>';
  IT.forEach((q,i)=>{ if(q.b||q.s) return; const ys=q.p.map(v=>v[1]), xs=q.p.map(v=>v[0]); h+='<linearGradient id="shF'+i+'" gradientUnits="userSpaceOnUse" x1="'+f1(Math.min(...xs))+'" y1="'+f1(Math.min(...ys))+'" x2="'+f1(Math.max(...xs))+'" y2="'+f1(Math.max(...ys))+'"><stop offset="0" stop-color="'+mix(q.k*1.08)+'"/><stop offset="1" stop-color="'+mix(q.k*0.9)+'"/></linearGradient>'; }); h+='</defs>';
  if(Math.sin(so.pitch)>0.05||so.pitch>0){ const H2=hull2(hullP.map(p=>{ const t=(p[2]-z0)*0.35; return pr([p[0]+t*0.5,p[1]+t*0.5,z0]); })); if(H2.length>2) h+='<polygon class="shd" points="'+H2.map(q=>f1(q[0])+','+f1(q[1]+5)).join(' ')+'" style="fill:#0B2440;fill-opacity:.24;stroke:none" filter="url(#shB)"/>'; }
  IT.forEach((q,i)=>{ if(q.b) h+='<circle cx="'+f1(q.b[0])+'" cy="'+f1(q.b[1])+'" r="'+f1(q.b[2])+'" style="fill:url(#shS);fill-opacity:.93;stroke:none"/>'; else { const c=q.s?mix(q.k):'url(#shF'+i+')'; h+='<polygon points="'+q.p.map(v=>f1(v[0])+','+f1(v[1])).join(' ')+'" style="fill:'+c+';fill-opacity:'+(q.s?1:.93)+';stroke:'+(q.s?c:'none')+';stroke-width:.8;stroke-linejoin:round"/>'; } }); return h; };
/* ----- Hình khai triển: mỗi mặt một màu, có tên mặt, độ dài cạnh; nét liền là đường cắt, nét đứt là nếp gấp (thay netDraw3 của 05b) ----- */
netDraw3=function(){
  const box=$('#solidNetBox'), on=$('#solidNetChk')&&$('#solidNetChk').checked, info=$('#solidNetInfo'), dl=box&&box.nextElementSibling&&box.nextElementSibling.classList.contains('dlrow')?box.nextElementSibling:null;
  if(!box) return; box.hidden=!on; if(dl) dl.hidden=!on; info.hidden=!on; if(!on) return;
  const m=so.m, def=SOL[so.kind], svg=$('#solidNet'), RB=svg.getBoundingClientRect(), W=RB.width>80?Math.round(Math.max(380,Math.min(640,RB.width*0.95))):640, H=RB.width>80?Math.round(W*Math.max(0.6,Math.min(1.35,RB.height/RB.width))):460; let polys=[], labels=[], area=0, note='';
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  if(m.sphere){ svg.innerHTML='<rect class="cbg" x="0" y="0" width="'+W+'" height="'+H+'"/>'+cText(W/2,H/2,'Mặt cầu không khai triển được thành hình phẳng.','cl'); info.textContent=''; return; }
  if(!m.V.length){ svg.innerHTML='<rect class="cbg" x="0" y="0" width="'+W+'" height="'+H+'"/>'+cText(W/2,H/2,'Chưa có khối ban đầu để khai triển.','cl'); info.textContent=''; return; }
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
    const cnt={}; F.forEach(f=>{ const t=f.length===3?'tam giác':f.length===4?'tứ giác':f.length===6?'lục giác':'đa giác'; cnt[t]=(cnt[t]||0)+1; }); note='Nét liền là đường cắt, nét đứt là nếp gấp. Gồm '+F.length+' mặt: '+Object.entries(cnt).map(e=>e[1]+' '+e[0]).join(', ')+'.'; }
  // khung hình
  const all=[]; polys.forEach(p=>{ if(p.p) p.p.forEach(q=>all.push(q)); else { all.push([p.c[0]-p.r,p.c[1]-p.r],[p.c[0]+p.r,p.c[1]+p.r]); } });
  const x0=Math.min(...all.map(q=>q[0])), x1=Math.max(...all.map(q=>q[0])), y0=Math.min(...all.map(q=>q[1])), y1=Math.max(...all.map(q=>q[1])), W0=1, sc=Math.min((W-(so.kind==='cyl'?130:90))/(x1-x0||1),(H-104)/(y1-y0||1)), ox=(W-(x1-x0)*sc)/2-x0*sc, oy=(H-30-(y1-y0)*sc)/2+y1*sc+34;
  const T=q=>[ox+q[0]*sc,oy-q[1]*sc], ln=(c,a,b)=>'<line class="'+c+'" x1="'+cf1(a[0])+'" y1="'+cf1(a[1])+'" x2="'+cf1(b[0])+'" y2="'+cf1(b[1])+'"/>'; let h='<rect class="cbg" x="0" y="0" width="'+W+'" height="'+H+'"/>'+cText(W/2,26,def.t,'ct');
  const NC=['#D3E6F8','#FBE3C4','#D6EEDD','#F8D9DF','#E3DDF6','#FFF0BF','#CFEDEF','#EAE2D6'], dk=document.documentElement.classList.contains('gdm-d'), ink3=dk?' style="fill:#0E2238"':'';
  polys.forEach((p,i)=>{ const f=p.b||p.c?'#A9CDEE':NC[(i+1)%NC.length]; if(p.p) h+='<polygon class="'+(p.b?'nfb':'nf')+'" style="fill:'+f+'" points="'+p.p.map(T).map(q=>cf1(q[0])+','+cf1(q[1])).join(' ')+'"/>'; else { const c=T(p.c); h+='<circle class="nfb ncut" style="fill:'+f+'" cx="'+cf1(c[0])+'" cy="'+cf1(c[1])+'" r="'+cf1(p.r*sc)+'"/>'; } });
  /* cạnh: nằm trong hai mặt là nếp gấp (nét đứt), còn lại là đường cắt (nét liền) */
  const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<3, ED=[]; if(!(so.kind==='cone')) polys.forEach(p=>{ if(!p.p) return; const Q=p.p.map(T); Q.forEach((a,i)=>{ const b=Q[(i+1)%Q.length], e=ED.find(z=>(near(z.a,a)&&near(z.b,b))||(near(z.a,b)&&near(z.b,a))); if(e) e.n++; else ED.push({a:a,b:b,n:1,c:Q.reduce((s,q)=>[s[0]+q[0]/Q.length,s[1]+q[1]/Q.length],[0,0]),L:Math.hypot(p.p[i][0]-p.p[(i+1)%Q.length][0],p.p[i][1]-p.p[(i+1)%Q.length][1])}); }); });
  if(so.kind==='cone'){ const Q=polys[0].p.map(T); h+='<polygon class="ncut" points="'+Q.map(q=>cf1(q[0])+','+cf1(q[1])).join(' ')+'"/>'; }
  ED.sort((a,b)=>b.n-a.n).forEach(e=>{ h+=ln(e.n>1?'nfold':'ncut',e.a,e.b); });
  const out=(a,b,c,d)=>{ const mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2, l=Math.hypot(b[0]-a[0],b[1]-a[1])||1; let nx=(b[1]-a[1])/l, ny=-(b[0]-a[0])/l; if((mx-c[0])*nx+(my-c[1])*ny<0){ nx=-nx; ny=-ny; } return [mx+nx*d,my+ny*d+5]; }, tx=(c,q,s,st)=>'<text class="'+c+'" text-anchor="middle" x="'+cf1(q[0])+'" y="'+cf1(q[1])+'"'+(st||'')+'>'+esc(s)+'</text>';
  if(so.kind!=='cyl'&&so.kind!=='cone'){ const df=[]; ED.filter(e=>e.n===1).sort((a,b)=>b.b[1]+b.a[1]-a.b[1]-a.a[1]).forEach(e=>{ if(df.some(v=>Math.abs(v-e.L)<1e-6)||df.length>5) return; df.push(e.L); h+=tx('nd',out(e.a,e.b,e.c,18),fmt(e.L,2)); }); }
  else if(so.kind==='cyl'){ const Q=polys[0].p.map(T), c=[(Q[0][0]+Q[2][0])/2,(Q[0][1]+Q[2][1])/2]; h+=tx('nd',[(Q[0][0]*5+Q[1][0])/6,Q[2][1]-9],'2πr = '+fmt(2*PI_*so.d.r,2)); h+=tx('nd',out(Q[1],Q[2],c,26),'h = '+fmt(so.d.h,2)); const k=T(polys[1].c), e=[k[0]+polys[1].r*sc,k[1]]; h+=ln('nfold',k,e)+tx('nd',[(k[0]+e[0])/2,k[1]-7],'r = '+fmt(so.d.r,2)); }
  else { const Q=polys[0].p.map(T), c=T(polys[1].c), e=[c[0]+polys[1].r*sc,c[1]]; h+=tx('nd',out(Q[0],Q[1],Q[25],30),'l = '+fmt(Math.hypot(so.d.r,so.d.h),2))+ln('nfold',c,e)+tx('nd',[(c[0]+e[0])/2,c[1]-7],'r = '+fmt(so.d.r,2)); }
  /* tên mặt ở giữa, tên đỉnh phía ngoài */
  if(so.kind!=='cyl'&&so.kind!=='cone') { let k=0; m.F.forEach(f=>{ const p=polys[k++]; if(!p||!p.p) return; const Q=p.p.map(T), c=Q.reduce((s,q)=>[s[0]+q[0]/Q.length,s[1]+q[1]/Q.length],[0,0]), n=(()=>{ const a=f.map(v=>m.names[v]||''); if(a.some(z=>!z)) return ''; const i=a.indexOf(a.slice().sort()[0]), L=a.length, A=a.map((_,k)=>a[(i+k)%L]), B=a.map((_,k)=>a[(i-k+L)%L]); return ((A[1].length-B[1].length||(A[1]<B[1]?-1:1))<0?A:B).join(''); })(), w=Math.max(...Q.map(q=>q[0]))-Math.min(...Q.map(q=>q[0])); if(n&&w>n.length*9+18) h+=tx('nk',[c[0],c[1]+5],n,ink3); }); }
  const seen=[]; labels.forEach(l=>{ const q=T(l.p); if(seen.some(s=>Math.hypot(s[0]-q[0],s[1]-q[1])<4)) return; seen.push(q); let vx=0, vy=0; polys.forEach(p=>{ if(!p.p) return; const Q=p.p.map(T), i=Q.findIndex(z=>near(z,q)); if(i<0) return; [Q[(i+1)%Q.length],Q[(i+Q.length-1)%Q.length]].forEach(z=>{ const d=Math.hypot(z[0]-q[0],z[1]-q[1])||1; vx-=(z[0]-q[0])/d; vy-=(z[1]-q[1])/d; }); }); const d=Math.hypot(vx,vy); if(d<0.3){ vx=0.7; vy=-0.7; } else { vx/=d; vy/=d; } h+='<circle cx="'+cf1(q[0])+'" cy="'+cf1(q[1])+'" r="2.6" style="fill:var(--ink)"/>'+tx('nl',[q[0]+vx*15,q[1]+vy*15+6],l.t); });
  svg.innerHTML=h; info.innerHTML=noEq3('Diện tích hình khai triển (diện tích toàn phần) = <b>'+(so.kind==='cone'?conStp3(so.d.r,Math.hypot(so.d.r,so.d.h)):so.kind==='cyl'?fePi(area):fe(area))+'</b>. ')+esc(note);
};
if(typeof ResizeObserver!=='undefined'){ let w0=0; new ResizeObserver(e=>{ const w=Math.round(e[0].contentRect.width); if(w>80&&Math.abs(w-w0)>4){ w0=w; requestAnimationFrame(netDraw3); } }).observe($('#solidNetBox')); }
(function(){ const $1=s=>document.querySelector(s), R=document.documentElement;
  /* ----- chữ trên trang ----- */
  const put=(el,vi)=>{ if(el) el.textContent=vi; };
  put([...document.querySelectorAll('#pane-cas .hint')].find(e=>/số thập phân gõ bằng dấu chấm/.test(e.textContent)),'Số thập phân gõ 2,5 hoặc 2.5. Ngăn các đối số bằng dấu chấm phẩy: log(8; 2). Danh sách viết [1; 2; 3], vectơ hoặc điểm viết (1; 2), ma trận viết [[1; 2]; [3; 4]].');
  put($1('footer'),'Hãy kiểm tra lại các kết quả quan trọng trước khi sử dụng.');
  [['#geoCmd','Ví dụ: Circle(A, 3)'],['#solidCmd','M = (1; 2; 3)']].forEach(([q,p])=>{ const i=$1(q); if(i){ i.title=i.placeholder; i.placeholder=p; } });
  const ch=$1('#solidBar [data-st=sel]'); if(ch){ ch.title='Chọn đối tượng: bấm một điểm, đoạn hoặc mặt trên hình để đổi tên, đổi cỡ chữ, ẩn hoặc xóa. Kéo trên hình để xoay.';
    ch.innerHTML='<svg class="chi" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M5 3l14 8-6 2-3 6z"/></svg><span>Chọn, xoay</span>'; }
  /* màn hẹp nút chỉ còn biểu tượng: vẫn có tên cho trình đọc màn hình và khi rê chuột */
  document.querySelectorAll('.tpbar .tpb').forEach(b=>{ const l=b.querySelector('.tpl'); if(!l) return; if(!b.title) b.title=l.textContent; if(!b.getAttribute('aria-label')) b.setAttribute('aria-label',l.textContent); });
  /* ----- Khối tô bóng: thêm vào Hiển thị, mặc định tắt ----- */
  { const g=$1('#solidGrid').closest('label'), l=document.createElement('label'); l.innerHTML='<input type="checkbox" id="solidShade"> Khối tô bóng (trình chiếu)'; g.after(l); l.firstChild.addEventListener('change',()=>{ solidDraw(); if(window.TPDE) TPDE.changed('solid'); }); }
  /* ----- thanh trượt: tô phần đã chọn, đúng cả khi mã tự đổi giá trị (chạy tham số) ----- */
  { const V=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value'), fill=el=>{ const a=+el.min||0, z=el.max===''?100:+el.max; el.style.setProperty('--f',(z>a?(V.get.call(el)-a)/(z-a)*100:0)+'%'); };
    const see=r=>{ if(r.nodeType!==1) return; const L=[...r.querySelectorAll('input[type=range]')]; if(r.matches('input[type=range]')) L.push(r); L.forEach(el=>{ if(!el.__f){ el.__f=1; Object.defineProperty(el,'value',{ configurable:true, get(){ return V.get.call(el); }, set(v){ V.set.call(el,v); fill(el); } }); } fill(el); }); };
    see(document.body); document.addEventListener('input',e=>{ if(e.target.type==='range') fill(e.target); },true);
    new MutationObserver(M=>M.forEach(m=>{ if(m.type==='attributes'){ if(m.target.type==='range') fill(m.target); } else m.addedNodes.forEach(see); })).observe(document.body,{ childList:true, subtree:true, attributes:true, attributeFilter:['min','max'] }); }
  /* ----- nút Gửi sang NoteMath ở khung hẹp chỉ còn biểu tượng; đang báo kết quả thì hiện chữ ----- */
  setTimeout(()=>{ const b=$1('#tpSendNM'); if(b){ b.setAttribute('aria-label',b.textContent); new MutationObserver(()=>b.classList.toggle('bao',!/^(Gửi sang NoteMath|Send to NoteMath)$/.test(b.textContent))).observe(b,{childList:true,characterData:true,subtree:true}); } },0);
  if(TPUI.expand) return;
  /* ----- cụm nút hoàn tác, thu phóng, góc nhìn nằm ở góc hình: thanh công cụ còn một hàng ----- */
  const float=(sheet,ids,cls)=>{ if(!sheet) return; sheet.style.position='relative'; const b=document.createElement('div'); b.className='tpfloat'+(cls?' '+cls:''); b.setAttribute('role','group'); b.setAttribute('aria-label','Xem hình'); ids.forEach(q=>{ const n=$1(q); if(n) b.appendChild(n); }); sheet.appendChild(b); };
  float($1('#geoCv').closest('.sheet'),['#geoUndo','#geoRedo','#geoIn','#geoOut','#geoFit']);
  const S3=$1('#solidSvg').closest('.sheet'); float(S3,['#solidUndo','#solidRedo','#solidIn','#solidOut'],'col'); float(S3,['#solidView'],'lft');
  float($1('#gCv').closest('.sheet'),['[data-gz=in]','[data-gz=out]']);
  /* ----- hình khối bên trái, hình khai triển bên phải ----- */
  { const nb=$1('#solidNetBox'), dl=nb.nextElementSibling, w=document.createElement('div'), a=document.createElement('div'), b=document.createElement('div'), hd=document.createElement('div'); w.className='solidpair'; b.className='net'; S3.before(w); w.append(a,b); a.append(S3); hd.className='neth'; hd.innerHTML='<h2>Hình khai triển</h2>'; b.append(hd,nb,$1('#solidNetInfo'));
    const upd=()=>w.classList.toggle('mo',!nb.hidden); upd(); new MutationObserver(upd).observe(nb,{attributes:true,attributeFilter:['hidden']}); }
  /* ----- thanh công cụ không đủ chỗ (màn hẹp, tiếng Anh dài hơn, khung cạnh NoteMath): nút nhóm thành biểu tượng có chữ nhỏ bên dưới, phần thừa cuộn trong thanh ----- */
  if(window.TPUI&&!TPUI.expand) document.querySelectorAll('.tpbar:not(.tpleft)').forEach(b=>{ let w=0,t=0; const fit=()=>{ if(!b.clientWidth) return; b.classList.remove('gon'); if(b.scrollWidth>b.clientWidth+1) b.classList.add('gon'); };
    new ResizeObserver(()=>{ const n=b.clientWidth; if(n===w) return; w=n; fit(); }).observe(b); new MutationObserver(()=>{ clearTimeout(t); t=setTimeout(fit,60); }).observe(b,{subtree:true,characterData:true,childList:true}); });
  /* ----- Tài chính: kết quả, biểu đồ, bảng ở cột phải ----- */
  const F=$1('#pane-fin>.group'); if(F){ const c=document.createElement('div'); c.className='panel tpfin'; c.innerHTML='<h2>Kết quả</h2>'; c.append($1('#finErr'),$1('#finOut')); F.insertBefore(c,F.firstChild); }
})();
}
