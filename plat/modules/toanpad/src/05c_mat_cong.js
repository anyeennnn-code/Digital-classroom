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
/* lưới của mọi mặt cong đang hiện: {id: ms} */
function meshList3(M,rad){ const out={};
  so.uf.forEach(f=>{ if(so.hide[f.id]) return;
    if(f.type==='SF3'){ const fn=sfFn3(f.e); if(!fn) return; const L=Math.max(2.5,Math.min(8,rad*0.6)), zc=3*L, N=26;
      out[f.id]=meshOf3((x,y)=>{ const z=fn(x,y); return isFinite(z)&&Math.abs(z)<=zc?[x,y,z]:null; },-L,L,N,-L,L,N); } });
  return out; }
/* bộ đệm độ sâu; trả hàm p => true nếu điểm p bị mặt cong che */
function zbuf3(list){ const W=300,H=225, Z=new Float32Array(W*H).fill(Infinity); let any=false;
  const tri=(a,b,c)=>{ const den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]); if(Math.abs(den)<1e-9) return;
    const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))), x1=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0]))), y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))), y1=Math.min(H-1,Math.ceil(Math.max(a[1],b[1],c[1])));
    for(let y=y0;y<=y1;y++) for(let x=x0;x<=x1;x++){ const px=x+.5, py=y+.5, w1=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/den, w2=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/den, w3=1-w1-w2;
      if(w1<-.05||w2<-.05||w3<-.05) continue; const z=w1*a[2]+w2*b[2]+w3*c[2], k=y*W+x; if(z<Z[k]){ Z[k]=z; any=true; } } };
  list.forEach(ms=>{ const S=ms.P.map(r=>r.map(p=>{ if(!p) return null; const q=rot(p); return [(300+q[0]*so.k)/2,(225-q[2]*so.k)/2,q[1]]; }));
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
/* vẽ một mặt cong; trả {h, hits, pk} như drawExt3 */
function meshDraw3(ms,X,f,opt){ opt=opt||{}; const out={h:'',hits:'',pk:''}, P=ms.P, nu=ms.nu, nv=ms.nv, base=hex3(MESHC[(f.col!=null?f.col:Math.max(0,so.uf.filter(x=>MESHT3[x.type]).indexOf(f)))%MESHC.length]), Lt=unit3([-0.45,-1,0.7]), fill=X.fill!==false;
  const R=P.map(r=>r.map(p=>p?rot(p):null)), S=P.map(r=>r.map(p=>p?X.pr(p):null)), Q=[], side={};
  for(let i=0;i<nu;i++) for(let j=0;j<nv;j++){ const a=R[i][j], b=R[i+1][j], c=R[i+1][j+1], d=R[i][j+1]; if(!a||!b||!c||!d) continue;
    const n=V3.cross(V3.sub(c,a),V3.sub(d,b)), l=V3.len(n); if(l<1e-12) continue; const nn=mul3(n,1/l), dep=(a[1]+b[1]+c[1]+d[1])/4;
    side[i+','+j]=nn[1]<0?1:-1; const ctr=lerp3(lerp3(P[i][j],P[i+1][j+1],.5),lerp3(P[i+1][j],P[i][j+1],.5),.5);
    const hf=[ctr,P[i][j],P[i+1][j],P[i+1][j+1],P[i][j+1]].reduce((t,q)=>t+(X.cut(q)?1:0),0)/5;
    Q.push({i:i,j:j,dep:dep,k:Math.abs(V3.dot(nn,Lt)),hid:hf}); }
  Q.sort((p,q)=>q.dep-p.dep);
  Q.forEach(o=>{ const i=o.i, j=o.j, k=0.5+0.5*o.k, col=rgb3(base.map(v=>v*k+(255-v)*0.18*(1-k))), edge=rgb3(base.map(v=>v*0.55));
    out.h+='<polygon class="umesh" points="'+[S[i][j],S[i+1][j],S[i+1][j+1],S[i][j+1]].map(q=>X.f1(q[0])+','+X.f1(q[1])).join(' ')+'" style="fill:'+col+';fill-opacity:'+(fill?(0.62-0.3*o.hid).toFixed(2):0)+';stroke:'+edge+';stroke-opacity:'+(0.38-0.2*o.hid).toFixed(2)+'"/>'; });
  // biên của lưới (bỏ cạnh khép kín) và đường viền ngoài
  const same=(p,q)=>p&&q&&dist3(p,q)<1e-7, closedU=P[0].every((p,j)=>same(p,P[nu][j])), closedV=P.every(r=>same(r[0],r[nv]));
  const ed='umsh'+(opt.edge?' '+opt.edge:'');
  if(!closedU&&!opt.noU) [0,nu].forEach(i=>{ if(!P[i].every(p=>p&&same(p,P[i][0]))) out.h+=curve3(P[i],ed,X); });
  if(!closedV&&!opt.noV) [0,nv].forEach(j=>{ const col=P.map(r=>r[j]); if(!col.every(p=>p&&same(p,col[0]))) out.h+=curve3(col,ed,X); });
  const sil=(a,b)=>{ if(!a||!b||(X.cut(lerp3(a,b,.5))&&X.cut(a)&&X.cut(b))) return; const p=X.pr(a), q=X.pr(b); out.h+='<line class="umsh" x1="'+X.f1(p[0])+'" y1="'+X.f1(p[1])+'" x2="'+X.f1(q[0])+'" y2="'+X.f1(q[1])+'"/>'; };
  const sd=(i,j)=>{ if(closedU) i=(i+nu)%nu; if(closedV) j=(j+nv)%nv; return side[i+','+j]; };
  for(let i=0;i<nu;i++) for(let j=closedV?0:1;j<(closedV?nv:nv);j++){ const s1=sd(i,j-1), s2=sd(i,j); if(s1&&s2&&s1!==s2) sil(P[i][j],P[i+1][j]); }
  for(let i=closedU?0:1;i<nu;i++) for(let j=0;j<nv;j++){ const s1=sd(i-1,j), s2=sd(i,j); if(s1&&s2&&s1!==s2) sil(P[i][j],P[i][j+1]); }
  const all=[]; S.forEach(r=>r.forEach(q=>{ if(q) all.push(q); })); const hull=hull2(all);
  if(hull.length>2){ out.hits=X.poly(hull,'fhit',' data-o="'+f.id+'"'); out.pk=X.poly(hull,'umsh pk',' style="fill:none"'); }
  return out; }
/* vẽ lại trục tọa độ sau mặt cong: phần trước mặt nét liền, phần sau mặt nét đứt */
function axesOver3(X,L,loC){ let h=''; for(let k=0;k<3;k++){ const e=[0,0,0]; e[k]=1; const lo=Math.min(0,Math.floor(loC[k])), pts=[];
    for(let i=0;i<=80;i++) pts.push(mul3(e,lo+(L-lo)*i/80)); h+=curve3(pts,'axl',X); } return h; }
