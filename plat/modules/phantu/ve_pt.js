/* Cấu trúc phân tử, giao diện mới (SPEC-GIAO-DIEN-MOI.md mục 3.4, 8.4): bộ vẽ cầu nhựa bóng, thanh kim loại, bóng đổ; thay PT_VIEW của render.js, cùng cách gọi.
   Màu nguyên tố cùng tông với Mô phỏng. Cờ giao diện mới tắt thì tệp này không làm gì. PT_VIEW.thumb vẽ ảnh nhỏ cho danh sách. */
if(window.GD&&GD.on) (function(){
const D=window.PT_DATA, G=window.PT_GEOM, M=window.PT_MODEL;
const {sub,add,mul,dot,unit,len,cross}=G;
/* ---------- màu ---------- */
function rgb(h){ h=h.replace('#',''); if(h.length===3) h=h.split('').map(c=>c+c).join(''); const n=parseInt(h,16); return [n>>16&255,n>>8&255,n&255]; }
function mix(h,t,k){ const a=rgb(h), b=t==='w'?[255,255,255]:t==='k'?[0,0,0]:rgb(t); return 'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*k)).join(',')+')'; }
const lum=h=>{ const c=rgb(h).map(v=>{ v/=255; return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4); }); return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]; };
/* ---------- ma trận quay (3 hàng) ---------- */
const I3=()=>[[1,0,0],[0,1,0],[0,0,1]];
const mm=(A,B)=>A.map(r=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]));
const rx=a=>[[1,0,0],[0,Math.cos(a),-Math.sin(a)],[0,Math.sin(a),Math.cos(a)]];
const ry=a=>[[Math.cos(a),0,Math.sin(a)],[0,1,0],[-Math.sin(a),0,Math.cos(a)]];
const DEF=()=>mm(rx(0.28),ry(-0.42));
/* bán kính quả cầu (Å) theo kiểu mô hình */
/* a.r: bán kính riêng (ion trong tinh thể, đợt 4): kiểu đặc vẽ đúng bán kính ion (các ion kề nhau chạm nhau), que – bi thu nhỏ để nhìn xuyên */
function radius(a,style){ const e=D.get(a.el); if(a.r) return style==='sf'?a.r:style==='stick'?a.r*0.3:a.r*0.45;
  if(style==='sf') return e.rv; if(style==='stick') return 0.16; return 0.2+0.26*e.rc; }
const BR={bs:0.085,stick:0.16,sf:0};

/* ---------- vật liệu (vẽ sát thực tế): quả cầu nhựa bóng tính sáng từng điểm ảnh, dùng lại theo màu ---------- */
const SZ=176, SP=new Map(), LK=(()=>{ const v=[-0.46,0.62,0.64], l=Math.hypot(...v); return v.map(q=>q/l); })(), HV=(()=>{ const v=[LK[0],LK[1],LK[2]+1], l=Math.hypot(...v); return v.map(q=>q/l); })();
const arr=h=>h[0]==='#'?rgb(h):(h.match(/[\d.]+/g)||[136,136,136]).slice(0,3).map(Number);
/* màu tại pháp tuyến n (y hướng lên) của nhựa màu C */
function lit(C,n,o){ const d=Math.max(0,n[0]*LK[0]+n[1]*LK[1]+n[2]*LK[2]), sky=0.5+0.5*n[1], h=Math.max(0,n[0]*HV[0]+n[1]*HV[1]+n[2]*HV[2]), rim=Math.pow(1-Math.max(0,n[2]),3), k=0.30+0.16*sky+0.72*d, sp=0.62*Math.pow(h,70)+0.16*Math.pow(h,14);
  for(let i=0;i<3;i++){ const b=C[i]*k+255*sp+[120,150,185][i]*rim*0.28*sky; o[i]=b>255?255:b; } return o; }
function ball(col,fog,bg){ const key=col+'|'+(fog||0)+'|'+(fog?bg:''); let s=SP.get(key); if(s) return s; if(SP.size>160) SP.clear();
  s=document.createElement('canvas'); s.width=s.height=SZ; const c=s.getContext('2d'), im=c.createImageData(SZ,SZ), D0=im.data, R=SZ/2-1, C=arr(col), F=fog?arr(bg):null, o=[0,0,0];
  for(let y=0;y<SZ;y++) for(let x=0;x<SZ;x++){ const X=(x+0.5-SZ/2)/R, Y=-(y+0.5-SZ/2)/R, q=Math.hypot(X,Y); if(q>1.02) continue; const e=q>0.999?0.999/q:1, nx=X*e, ny=Y*e; lit(C,[nx,ny,Math.sqrt(Math.max(0,1-nx*nx-ny*ny))],o); const i=(y*SZ+x)*4;
    for(let j=0;j<3;j++) D0[i+j]=F?o[j]+(F[j]-o[j])*fog:o[j]; D0[i+3]=255*Math.max(0,Math.min(1,(1-q)*R+0.5)); }
  c.putImageData(im,0,0); s.data=D0; SP.set(key,s); return s; }
let SHD=null; function shadowSpr(){ if(SHD) return SHD; SHD=document.createElement('canvas'); SHD.width=SHD.height=96; const c=SHD.getContext('2d'), g=c.createRadialGradient(48,48,4,48,48,48); g.addColorStop(0,'rgba(12,30,54,1)'); g.addColorStop(0.45,'rgba(12,30,54,.62)'); g.addColorStop(1,'rgba(12,30,54,0)'); c.fillStyle=g; c.fillRect(0,0,96,96); return SHD; }
/* ống tròn từ (x1,y1) bán kính r1 tới (x2,y2) bán kính r2; cap: bán trục của mặt đầu nhìn nghiêng (0 – 1) */
function tube(c,x1,y1,r1,x2,y2,r2,col,cap){ const dx=x2-x1, dy=y2-y1, l=Math.hypot(dx,dy), C=arr(col), S=(k,w)=>'rgb('+C.map(v=>Math.round(Math.min(255,v*k+255*w))).join(',')+')';
  let nx=l?-dy/l:0, ny=l?dx/l:-1; if(nx*-0.6+ny*-0.8<0){ nx=-nx; ny=-ny; } const f=nx*-0.6+ny*-0.8, hp=0.5-0.24*f, R=Math.max(r1,r2);
  const g=c.createLinearGradient(x1+nx*R,y1+ny*R,x1-nx*R,y1-ny*R); g.addColorStop(0,S(0.62,0)); g.addColorStop(Math.max(0.02,hp-0.17),S(0.98,0.05)); g.addColorStop(hp,S(1,0.52)); g.addColorStop(Math.min(0.9,hp+0.17),S(0.98,0.03)); g.addColorStop(0.86,S(0.5,0)); g.addColorStop(1,S(0.62,0.03));
  c.fillStyle=g; if(l>0.01){ c.beginPath(); c.moveTo(x1+nx*r1,y1+ny*r1); c.lineTo(x2+nx*r2,y2+ny*r2); c.lineTo(x2-nx*r2,y2-ny*r2); c.lineTo(x1-nx*r1,y1-ny*r1); c.closePath(); c.fill(); }
  const a=Math.atan2(dy,dx); [[x1,y1,r1],[x2,y2,r2]].forEach(q=>{ c.beginPath(); c.ellipse(q[0],q[1],Math.max(0.3,q[2]*(cap||0.35)),q[2],a,0,Math.PI*2); c.fill(); }); }
/* nhãn vẽ sẵn, dùng lại cho mô hình nhiều nguyên tử (tinh thể 3 × 3 × 3 có 343 ion) */
const NH=new Map(); function nhan(tx,fz,li,FN,dpr){ const k=[tx,fz,li,FN].join('|'); let g=NH.get(k); if(g) return g; if(NH.size>400) NH.clear(); g=document.createElement('canvas'); const c=g.getContext('2d'), f='700 '+fz+'px '+FN; c.font=f; g.width=Math.ceil(c.measureText(tx).width+8*dpr); g.height=Math.ceil(fz*1.5+4*dpr); c.font=f; c.textAlign='center'; c.textBaseline='middle'; c.lineJoin='round'; c.lineWidth=2.6*dpr; c.strokeStyle=li?'rgba(255,255,255,.55)':'rgba(8,20,36,.38)'; c.strokeText(tx,g.width/2,g.height/2); c.fillStyle=li?'#10202F':'#FFFFFF'; c.fillText(tx,g.width/2,g.height/2); NH.set(k,g); return g; }
const STEEL='#A9B4BF';

function create(cv,cb){
  cb=cb||{};
  const V={mol:null,R:DEF(),zoom:1,pan:[0,0],style:'bs',labels:'none',lp:false,sel:[],halo:{},extras:[],spin:false,b:{c:[0,0,0],r:1},
    editDrag:false,drag:null,selBond:-1,sigmaPi:false,tags:[],acol:{},aal:{},noQ:false,proj:[],dpr:1,W:10,H:10,bondColor:null};
  const ctx=cv.getContext('2d');
  let raf=0, t0=0;
  V.redraw=()=>{ if(raf) return; raf=requestAnimationFrame(()=>{ raf=0; /* vẽ liên tiếp (lăn chuột, dời hình): kiểu đặc giảm nét, dừng tay thì vẽ lại đủ nét */ const now=performance.now(); if(V.style==='sf'&&now-t0<120){ V.fast=true; clearTimeout(V.ft); V.ft=setTimeout(()=>{ V.fast=false; t0=0; V.redraw(); },130); } t0=now; try{ draw(ctx,null); }catch(e){ if(window.PHS) PHS.err('phantu',e,'draw'); } }); };
  V.setMol=(m,keep)=>{ V.mol=m; V.selBond=-1; V.b=G.bounds(m); if(!keep){ V.R=DEF(); V.zoom=1; V.pan=[0,0]; } V.sel=V.sel.filter(i=>m&&i<m.atoms.length); V.redraw(); };
  V.refit=()=>{ if(V.mol) V.b=G.bounds(V.mol); V.redraw(); };
  V.reset=()=>{ V.R=(V.home||DEF()).map(r=>r.slice()); V.zoom=1; V.pan=[0,0]; V.redraw(); };
  V.rotate=(dx,dy)=>{ V.R=mm(mm(ry(dx),rx(dy)),V.R); V.fast=true; clearTimeout(V.ft); V.ft=setTimeout(()=>{ V.fast=false; t0=0; V.redraw(); },130); V.redraw(); };
  V.view=()=>({R:V.R.map(r=>r.map(v=>Math.round(v*1e4)/1e4)),zoom:V.zoom});
  V.setView=o=>{ if(o&&Array.isArray(o.R)&&o.R.length===3) V.R=o.R.map(r=>r.slice(0,3).map(Number)); if(o&&o.zoom) V.zoom=+o.zoom||1; V.redraw(); };
  function size(){ const r=cv.getBoundingClientRect(), dpr=Math.min(2,window.devicePixelRatio||1); const w=Math.max(10,Math.round(r.width*dpr)), h=Math.max(10,Math.round(r.height*dpr));
    if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; } V.dpr=dpr; V.W=w; V.H=h; }
  const scaleOf=(W,H)=>Math.min(W,H)*0.46/(V.b.r+(V.style==='sf'?0.42:0))*V.zoom;
  function project(p,W,H,s,dpr){ const q=sub(p,V.b.c), x=dot(V.R[0],q), y=dot(V.R[1],q), z=dot(V.R[2],q), k=1/(1-z/(V.b.r*7)); return [W/2+V.pan[0]*dpr+x*s*k,H/2+V.pan[1]*dpr-y*s*k,z,k]; }
  /* điểm màn hình (px CSS) → tọa độ mô hình, nằm trên mặt phẳng qua tâm vuông góc hướng nhìn */
  V.unproject=(px,py,zv)=>{ const s=scaleOf(V.W,V.H), dpr=V.dpr; const x=(px*dpr-V.W/2-V.pan[0]*dpr)/s, y=-(py*dpr-V.H/2-V.pan[1]*dpr)/s, z=zv||0;
    return add(V.b.c,[V.R[0][0]*x+V.R[1][0]*y+V.R[2][0]*z,V.R[0][1]*x+V.R[1][1]*y+V.R[2][1]*z,V.R[0][2]*x+V.R[1][2]*y+V.R[2][2]*z]); };
  const tok=n=>{ try{ return getComputedStyle(cv).getPropertyValue(n).trim(); }catch(e){ return ''; } };

  /* nền phòng chụp: sáng ở giữa, tối dần ra mép */
  let BD=null; function backdrop(c,W,H,dark){ const k=W+'x'+H+dark; if(!BD||BD.k!==k){ BD=document.createElement('canvas'); BD.k=k; BD.width=W; BD.height=H; const b=BD.getContext('2d'), g=b.createRadialGradient(W/2,H*0.42,Math.min(W,H)*0.06,W/2,H*0.46,Math.max(W,H)*0.66); (dark?['#2A4966','#182B3E','#0F1B28']:['#FFFFFF','#E4EFF9','#B9D2E8']).forEach((v,i)=>g.addColorStop([0,0.55,1][i],v)); b.fillStyle=g; b.fillRect(0,0,W,H); } c.drawImage(BD,0,0); }
  /* kiểu đặc: tính độ sâu từng điểm ảnh nên hai quả cầu cắt nhau đúng đường tròn giao, chỗ giáp nhau tối dần */
  function zballs(c,W,H,PJ,RA,cols,fast,s){ let x0=W,y0=H,x1=0,y1=0; PJ.forEach((p,i)=>{ x0=Math.min(x0,p[0]-RA[i]); y0=Math.min(y0,p[1]-RA[i]); x1=Math.max(x1,p[0]+RA[i]); y1=Math.max(y1,p[1]+RA[i]); }); x0=Math.max(0,Math.floor(x0)-1); y0=Math.max(0,Math.floor(y0)-1); x1=Math.min(W,Math.ceil(x1)+1); y1=Math.min(H,Math.ceil(y1)+1); if(x1<=x0||y1<=y0) return;
    const q=Math.min(fast?0.5:1,Math.sqrt((fast?110000:700000)/((x1-x0)*(y1-y0)))), w=Math.max(1,Math.ceil((x1-x0)*q)), h=Math.max(1,Math.ceil((y1-y0)*q)), Z=new Float32Array(w*h).fill(-1e9), Z2=new Float32Array(w*h).fill(-1e9), im=new ImageData(w,h), d=im.data, half=SZ/2-1;
    PJ.forEach((p,i)=>{ const S=ball(cols[i]).data, r=RA[i]*q, cx=(p[0]-x0)*q, cy=(p[1]-y0)*q, cz=p[2]*s*q, a=Math.max(0,Math.floor(cx-r)), b=Math.min(w-1,Math.ceil(cx+r)), t=Math.max(0,Math.floor(cy-r)), u=Math.min(h-1,Math.ceil(cy+r));
      for(let y=t;y<=u;y++){ const Y=(y+0.5-cy)/r; for(let x=a;x<=b;x++){ const X=(x+0.5-cx)/r, m=X*X+Y*Y, k=y*w+x; if(m>1){ if(m<1+3/r&&!d[k*4+3]){ const al=1-(Math.sqrt(m)-1)*r-0.0; if(al>0&&Z[k]<-1e8){ const j=(Math.min(SZ-2,Math.max(1,(SZ/2+Y*half*0.98/Math.sqrt(m))|0))*SZ+Math.min(SZ-2,Math.max(1,(SZ/2+X*half*0.98/Math.sqrt(m))|0)))*4; d[k*4]=S[j]; d[k*4+1]=S[j+1]; d[k*4+2]=S[j+2]; d[k*4+3]=al*255; } } continue; }
        const z=cz+Math.sqrt(1-m)*r; if(z>Z[k]){ Z2[k]=Z[k]; Z[k]=z; const j=(((SZ/2+Y*half*0.985)|0)*SZ+((SZ/2+X*half*0.985)|0))*4; d[k*4]=S[j]; d[k*4+1]=S[j+1]; d[k*4+2]=S[j+2]; d[k*4+3]=255; } else if(z>Z2[k]) Z2[k]=z; } } });
    const g=s*q*0.13; for(let k=0;k<Z.length;k++) if(Z2[k]>-1e8){ const f=1-0.42*Math.exp(-(Z[k]-Z2[k])/g); d[k*4]*=f; d[k*4+1]*=f; d[k*4+2]*=f; }
    const o=document.createElement('canvas'); o.width=w; o.height=h; o.getContext('2d').putImageData(im,0,0); c.imageSmoothingQuality=fast?'low':'high'; c.drawImage(o,x0,y0,w/q,h/q); }

  /* vẽ; out = {ctx, W, H, dpr, transparent} khi xuất ảnh */
  function draw(c,out){
    if(!out) size();
    const W=out?out.W:V.W, H=out?out.H:V.H, dpr=out?out.dpr:V.dpr, m=V.mol, FN=(tok('--f-body')||'"Plus Jakarta Sans",system-ui,sans-serif');
    const accent=tok('--accent')||'#0B7285', sf=tok('--surface')||'#fff', dark=(!out||!out.bg)&&(document.documentElement.dataset.theme==='dark'||(/^#/.test(sf)&&sf.length>=7&&lum(sf)<0.2));
    c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,W,H);
    if(!out) backdrop(c,W,H,dark); else if(!out.transparent){ c.fillStyle=out.bg||sf; c.fillRect(0,0,W,H); }
    if(!m||!m.atoms.length){ V.proj=[]; if(!out){ c.fillStyle=tok('--muted')||'#888'; c.font=(15*dpr)+'px '+FN; c.textAlign='center'; c.fillText(cb.empty?cb.empty():'',W/2,H/2); } return; }
    const s=scaleOf(W,H), st=V.style, n0=m.atoms.length, fast=!out&&(V.spin||V.fast);
    const PJ=m.atoms.map(a=>project([a.x,a.y,a.z],W,H,s,dpr));
    const RA=m.atoms.map((a,i)=>radius(a,st)*s*PJ[i][3]);
    if(!out) V.proj=PJ.map((p,i)=>[p[0]/dpr,p[1]/dpr,p[2],RA[i]/dpr]);
    // bóng đổ xuống mặt nền
    if(!out||!out.transparent){ const S=shadowSpr(), fy=Math.min(H-10*dpr,H/2+V.b.r*s*0.98)+V.pan[1]*dpr, nh=Math.ceil(n0/70) /* tinh thể: chỉ vẽ bóng của một phần nguyên tử */, k0=Math.min(1,2.6/Math.sqrt(n0/nh))*(dark?0.55:0.34); PJ.forEach((p,i)=>{ if(i%nh) return; const hi=Math.max(0,Math.min(1,(fy-p[1])/(2.2*V.b.r*s))), r=(RA[i]*(1.25+hi*0.9)+4*dpr)*Math.sqrt(nh), al=(V.aal&&V.aal[i]!=null?V.aal[i]:1); c.globalAlpha=k0*(1-hi*0.55)*al; c.drawImage(S,p[0]-r,fy+p[2]*s*0.16-r*0.26,2*r,r*0.52); }); c.globalAlpha=1; }
    const nL=V.lp&&st!=='sf', L=[], LQ=[], RB=BR[st];
    // xa thì nhạt dần (chỉ khi nhiều nguyên tử)
    const fogOf=z=>n0<40||out&&out.transparent?0:Math.round(Math.max(0,Math.min(1,(0.35-z/V.b.r)/1.35))*4)/4*0.42, bgc=out&&out.bg?out.bg:dark?'#182B3E':'#E4EFF9';
    // liên kết: hai nửa; mỗi nửa bắt đầu ở mặt quả cầu, nửa hướng về người xem vẽ sau quả cầu của nó
    if(st!=='sf') m.bonds.forEach((b,k)=>{ const A=m.atoms[b.a], B=m.atoms[b.b], pa=PJ[b.a], pb=PJ[b.b], a3=[A.x,A.y,A.z], b3=[B.x,B.y,B.z], ax=sub(b3,a3), l3=len(ax)||1, u=mul(ax,1/l3);
      const o=b.d?1:b.o;   // mọi kiểu đều vẽ đủ vạch của liên kết bội (L21)
      let off=[0,0];
      if(o>1){ const nb=M.nb(m,b.a).find(x=>x.j!==b.b)||M.nb(m,b.b).find(x=>x.j!==b.a);
        let w=null; if(nb){ const C=m.atoms[nb.j], n=cross(ax,sub([C.x,C.y,C.z],a3)); if(len(n)>1e-6) w=unit(cross(n,ax)); }
        let sx, sy; if(w){ sx=dot(V.R[0],w); sy=-dot(V.R[1],w); } if(!w||Math.hypot(sx,sy)<0.25){ const dx=pb[0]-pa[0], dy=pb[1]-pa[1], l=Math.hypot(dx,dy)||1; sx=-dy/l; sy=dx/l; }
        const l=Math.hypot(sx,sy)||1; off=[sx/l,sy/l]; }
      const ra=radius(A,st), rb=radius(B,st), tm=st==='stick'?0.5:Math.max(0.2,Math.min(0.8,(l3+ra-rb)/2/l3)), mid=project(add(a3,mul(u,l3*tm)),W,H,s,dpr), toA=dot(V.R[2],u);
      [[b.a,pa,a3,u,ra,toA,A],[b.b,pb,b3,mul(u,-1),rb,-toA,B]].forEach(q=>{ const in3=st==='stick'?0:q[4]*(q[5]>0?0.95:0.6), P0=in3?project(add(q[2],mul(q[3],in3)),W,H,s,dpr):q[1]; L.push({t:'b',z:(q[1][2]+mid[2])/2+(q[5]>0?0.002:-0.002),i:q[0],k:k,p:P0,q:mid,o:o,off:off,d:b.d,el:q[6].el,cap:Math.max(0.12,Math.abs(q[5]))}); }); });
    if(st!=='sf'||(V.aal&&Object.keys(V.aal).length)||n0>90) m.atoms.forEach((a,i)=>L.push({t:'a',z:PJ[i][2],i:i}));
    // cặp electron không liên kết
    if(nL) m.atoms.forEach((a,i)=>{ const dirs=G.lonePairDirs(m,i); dirs.forEach(dv=>{ const c0=add([a.x,a.y,a.z],mul(dv,radius(a,st)+0.42)); const p=project(c0,W,H,s,dpr); L.push({t:'lp',z:p[2],p:p,pc:PJ[i],r:RA[i]}); }); });
    (V.extras||[]).forEach(e=>{ const p=project(e.a,W,H,s,dpr), q=project(e.b,W,H,s,dpr); L.push({t:'l',z:Math.min(p[2],q[2])-0.5,p:p,q:q,e:e}); });
    L.sort((x,y)=>x.z-y.z);
    const colOf=i=>{ const h=(V.acol&&V.acol[i])||D.get(m.atoms[i].el).c; return dark&&h[0]==='#'&&lum(h)<0.13?mix(h,'w',0.2):h; };
    if(st==='sf'&&!L.some(q=>q.t==='a')){ L.filter(q=>q.t==='l').forEach(one); zballs(c,W,H,PJ,RA,m.atoms.map((a,i)=>colOf(i)),fast,s); PJ.map((p,i)=>i).sort((x,y)=>PJ[x][2]-PJ[y][2]).forEach(i=>over(i,true)); }
    else L.forEach(one);
    LQ.forEach(i=>{ const p=PJ[i], r=RA[i]; if(!PJ.some((q,j)=>j!==i&&q[2]>p[2]&&Math.hypot(q[0]-p[0]-r*0.72,q[1]-p[1]+r*0.72)<RA[j]*0.9)) charge(i); });
    function one(it){
      if(it.t==='b'){ const n=it.o, w0=Math.max(0.9*dpr,RB*s*(n>1?(st==='stick'?0.42:0.62):1)), gap=w0*2*(n>1?1.32:0), r1=w0*it.p[3], r2=w0*it.q[3];
        if(!out&&V.selBond===it.k){ c.lineCap='round'; c.strokeStyle=accent; c.globalAlpha=0.5; c.lineWidth=gap*(n-1)+w0*2+8*dpr; c.beginPath(); c.moveTo(it.p[0],it.p[1]); c.lineTo(it.q[0],it.q[1]); c.stroke(); c.globalAlpha=1; }
        // tô σ / π (Việc 14): vạch σ màu xanh nét liền, vạch π màu cam nét đứt; liên kết ba thì vạch giữa là σ
        const sIdx=n===3?1:0, SIG=dark?'#4DA8F0':'#1C7ED6', PI=dark?'#FF9A3D':'#E8590C', base=st==='stick'?D.get(it.el).c:STEEL;
        for(let k=0;k<n;k++){ const sh=(k-(n-1)/2)*gap, ox=it.off[0]*sh, oy=it.off[1]*sh, x1=it.p[0]+ox, y1=it.p[1]+oy, x2=it.q[0]+ox, y2=it.q[1]+oy, sp=V.sigmaPi?(k===sIdx||it.d?SIG:PI):null, col=sp||base, f=sp===PI?0.72:1;
          if(sp===PI||it.d){ const l=Math.hypot(x2-x1,y2-y1), step=Math.max(5*dpr,w0*(sp===PI?3.6:3)), N=Math.max(1,Math.round(l/step)); for(let j=0;j<N;j++){ const a=(j+(sp===PI?0.18:0.14))/N, b=(j+(sp===PI?0.80:0.78))/N; tube(c,x1+(x2-x1)*a,y1+(y2-y1)*a,(r1+(r2-r1)*a)*f,x1+(x2-x1)*b,y1+(y2-y1)*b,(r1+(r2-r1)*b)*f,col,Math.max(0.3,it.cap)); } }
          else tube(c,x1,y1,r1,x2,y2,r2,col,it.cap); } }
      else if(it.t==='a'){ const p=PJ[it.i], r=Math.max(2*dpr,RA[it.i]), al=V.aal&&V.aal[it.i]!=null?V.aal[it.i]:1, R=r*SZ/(SZ-2); if(al<1) c.globalAlpha=al; c.drawImage(ball(colOf(it.i),al<1?0:fogOf(p[2]),bgc),p[0]-R,p[1]-R,2*R,2*R); over(it.i); c.globalAlpha=1; }
      else if(it.t==='lp'){ const dx=it.p[0]-it.pc[0], dy=it.p[1]-it.pc[1], l=Math.hypot(dx,dy), ang=Math.atan2(dy,dx), w=0.27*s*it.p[3], E=l+w*0.95;
        // thùy cặp electron: khối trong, phình ở đầu ngoài
        c.save(); c.translate(it.pc[0],it.pc[1]); c.rotate(ang); const cx=Math.max(0,E-w*1.1), g=c.createRadialGradient(cx,0,w*0.08,cx,0,w*1.75), rot=(x,y)=>[x*Math.cos(-ang)-y*Math.sin(-ang),x*Math.sin(-ang)+y*Math.cos(-ang)], hl=rot(-0.4*w,-0.5*w); void g;
        const gg=c.createRadialGradient(cx+hl[0],hl[1],w*0.05,cx,0,Math.max(w*1.5,E*0.75)); gg.addColorStop(0,dark?'rgba(236,226,255,.82)':'rgba(238,230,255,.88)'); gg.addColorStop(0.45,dark?'rgba(168,136,246,.60)':'rgba(164,134,240,.58)'); gg.addColorStop(1,dark?'rgba(108,78,214,.50)':'rgba(104,74,206,.52)'); c.fillStyle=gg; c.beginPath();
        if(E-it.r*0.72<w*2.05) c.ellipse(l-w*0.16*Math.min(1,l/(it.r||1)),0,w*(0.98+0.24*Math.min(1,l/(it.r||1))),w*0.98,0,0,Math.PI*2); else { const t=it.r*0.72, q=E-t; c.moveTo(t,0); c.bezierCurveTo(t+q*0.30,-w*0.55,t+q*0.42,-w*1.18,E-w*0.62,-w*0.98); c.bezierCurveTo(E+w*0.14,-w*0.80,E+w*0.14,w*0.80,E-w*0.62,w*0.98); c.bezierCurveTo(t+q*0.42,w*1.18,t+q*0.30,w*0.55,t,0); }
        c.fill(); c.lineWidth=1*dpr; c.strokeStyle=dark?'rgba(214,198,255,.65)':'rgba(98,66,196,.55)'; c.stroke(); c.restore();
        const px=-Math.sin(ang), py=Math.cos(ang), ex=l<it.r*0.75?0:Math.cos(ang)*w*0.05, ey=l<it.r*0.75?0:Math.sin(ang)*w*0.05, re=Math.max(2*dpr,w*0.22), S=ball(dark?'#9C7BF0':'#5B3CC4'); [-1,1].forEach(sg=>c.drawImage(S,it.p[0]+ex+px*w*0.42*sg-re,it.p[1]+ey+py*w*0.42*sg-re,2*re,2*re)); }
      else if(it.t==='l'){ const e=it.e, w=(e.w||1.2)*dpr; c.strokeStyle=e.c||tok('--muted')||'#888';
        if(e.dash||w>1.6*dpr){ c.lineWidth=w; c.setLineDash(e.dash?[5*dpr,4*dpr]:[]); c.beginPath(); c.moveTo(it.p[0],it.p[1]); c.lineTo(it.q[0],it.q[1]); c.stroke(); c.setLineDash([]); }
        else { [[2.6,dark?'#44566A':'#7E8F9F'],[1,dark?'#9FB4C8':'#DDE6EE']].forEach(q=>{ c.strokeStyle=q[1]; c.lineWidth=q[0]*dpr; c.beginPath(); c.moveTo(it.p[0],it.p[1]); c.lineTo(it.q[0],it.q[1]); c.stroke(); }); } }
    }
    // vòng chọn, nhãn nguyên tố, điện tích trên quả cầu i
    function over(i,sfm){ const a=m.atoms[i], p=PJ[i], r=Math.max(2*dpr,RA[i]), halo=!out&&V.halo[i], ring=(col,d,w)=>{ c.save(); c.shadowColor=col; c.shadowBlur=8*dpr; c.lineWidth=w*dpr; c.strokeStyle=col; c.beginPath(); c.arc(p[0],p[1],r+d*dpr,0,Math.PI*2); c.stroke(); c.restore(); };
      if(halo) ring(halo,3,3); if(!out&&V.sel.indexOf(i)>=0) ring(accent,4,2.8);
      // kiểu đặc: tâm bị quả cầu khác che thì không ghi nhãn
      // … trừ khi còn thấy một phần quả cầu (H của nước): nhãn dời ra phần nhìn thấy (L29)
      let ox=0, oy=0; if(sfm&&(V.labels!=='none'||a.q)){ const F=PJ.map((q,j)=>j).filter(j=>j!==i&&PJ[j][2]*s+RA[j]>p[2]*s+r), hid=(x,y)=>F.some(j=>Math.hypot(PJ[j][0]-x,PJ[j][1]-y)<RA[j]*0.9);
        if(hid(p[0],p[1])){ let ok=false; for(const k of [0.35,0.5,0.62,0.74]){ for(let t=0;t<16&&!ok;t++){ const an=t*Math.PI/8, x=Math.cos(an)*r*k, y=Math.sin(an)*r*k; if(!hid(p[0]+x,p[1]+y)){ let sx=0, sy=0, c0=0; for(let z=0;z<16;z++){ const b0=z*Math.PI/8, X=Math.cos(b0)*r*k, Y=Math.sin(b0)*r*k; if(!hid(p[0]+X,p[1]+Y)){ sx+=X; sy+=Y; c0++; } } const l=Math.hypot(sx,sy); if(l>1&&!hid(p[0]+sx/l*r*k,p[1]+sy/l*r*k)){ ox=sx/l*r*k; oy=sy/l*r*k; } else { ox=x; oy=y; } ok=true; } } if(ok) break; } if(!ok) return; } }
      if(V.labels!=='none'&&n0<=60&&r<9*dpr){ nhanBen(i); if(a.q&&V.labels!=='el'&&!V.noQ){ LQ.push(i); } return; }   // que nhỏ: nhãn đặt cạnh nguyên tử (L21)
      if(V.labels!=='none'&&r>5*dpr){ const tx=V.labels==='idx'?(a.el+(i+1)):a.el+(a.q?(Math.abs(a.q)>1?Math.abs(a.q):'')+(a.q>0?'+':'−'):''), li=lum('#'+arr(colOf(i)).map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''))>0.38;
        const fz=Math.max(10*dpr,Math.min(20*dpr,r*(ox||oy?0.5:0.78))); if(n0>60){ const g=nhan(tx,Math.round(fz),li,FN,dpr); c.drawImage(g,p[0]-g.width/2,p[1]+0.5*dpr-g.height/2); if(!(a.q&&V.labels!=='el'&&!V.noQ&&!sfm)) charge(i); else LQ.push(i); return; } c.font='700 '+fz+'px '+FN; c.textAlign='center'; c.textBaseline='middle'; c.lineJoin='round'; c.lineWidth=2.6*dpr; c.strokeStyle=li?'rgba(255,255,255,.55)':'rgba(8,20,36,.38)'; c.strokeText(tx,p[0]+ox,p[1]+oy+0.5*dpr); c.fillStyle=li?'#10202F':'#FFFFFF'; c.fillText(tx,p[0]+ox,p[1]+oy+0.5*dpr); }
      // điện tích hình thức: vòng nhỏ ở góc trên phải (nhãn nguyên tố đã ghi điện tích thì thôi)
      if(a.q&&V.labels!=='el'&&!V.noQ&&!sfm){ LQ.push(i); return; }
      charge(i); }
    function nhanBen(i){ const a=m.atoms[i], p=PJ[i], r=Math.max(2*dpr,RA[i]); let dx=0, dy=0; M.nb(m,i).forEach(x=>{ const q=PJ[x.j], l=Math.hypot(q[0]-p[0],q[1]-p[1])||1; dx-=(q[0]-p[0])/l; dy-=(q[1]-p[1])/l; }); let l=Math.hypot(dx,dy); if(l<0.25){ const q=M.nb(m,i)[0]; if(q){ dx=-(PJ[q.j][1]-p[1]); dy=PJ[q.j][0]-p[0]; if(dy>0){ dx=-dx; dy=-dy; } l=Math.hypot(dx,dy)||1; } else { dx=0; dy=-1; l=1; } }
      const tx=V.labels==='idx'?a.el+(i+1):a.el+(a.q?(Math.abs(a.q)>1?Math.abs(a.q):'')+(a.q>0?'+':'−'):''); c.font='700 '+13*dpr+'px '+FN; const w=c.measureText(tx).width/2, x=p[0]+dx/l*(r+4*dpr+w), y=p[1]+dy/l*(r+10*dpr); c.textAlign='center'; c.textBaseline='middle'; c.lineJoin='round'; c.lineWidth=3*dpr; c.strokeStyle=dark?'rgba(10,20,32,.8)':'rgba(255,255,255,.9)'; c.strokeText(tx,x,y); c.fillStyle=dark?'#EAF2FA':'#10202F'; c.fillText(tx,x,y); }
    function charge(i){ const a=m.atoms[i], p=PJ[i], r=Math.max(2*dpr,RA[i]);
      if(a.q&&V.labels!=='el'&&!V.noQ){ const t=(Math.abs(a.q)>1?Math.abs(a.q):'')+(a.q>0?'+':'−'), rb=Math.max(8*dpr,Math.min(13*dpr,r*0.44)), bx=p[0]+r*0.72, by=p[1]-r*0.72;
        c.fillStyle=a.q>0?'#C92A2A':'#1864AB'; c.beginPath(); c.arc(bx,by,rb,0,Math.PI*2); c.fill(); c.lineWidth=1.6*dpr; c.strokeStyle='#FFFFFF'; c.stroke();
        c.font='700 '+Math.round(rb*(t.length>1?1.05:1.35))+'px '+FN; c.textAlign='center'; c.textBaseline='middle'; c.fillStyle='#FFFFFF'; c.fillText(t,bx,by+0.5*dpr); } }
    // nhãn trên liên kết (Việc 15: cis / trans), đặt lệch khỏi trung điểm liên kết để không che liên kết
    // nhãn đặt ở nguyên tử (tg.a, vd. cis / trans của phức chất – đợt 4): ngay trên quả cầu
    (V.tags||[]).forEach(tg=>{ let x, y;
      if(tg.a!=null){ const p=PJ[tg.a]; if(!p) return; x=p[0]; y=p[1]-Math.max(2*dpr,RA[tg.a])-14*dpr; }
      else { const b=m.bonds[tg.k]; if(!b) return; const p=PJ[b.a], q=PJ[b.b]; if(!p||!q) return;
      const mx=(p[0]+q[0])/2, my=(p[1]+q[1])/2, dx=q[0]-p[0], dy=q[1]-p[1], l=Math.hypot(dx,dy)||1, nx=-dy/l, ny=dx/l, sg=ny>0?-1:1, off=(tg.o||30)*dpr;
      x=mx+nx*off*sg; y=my+ny*off*sg; } c.font='700 '+(14*dpr)+'px '+FN; const w=c.measureText(tg.t).width+16*dpr, h=23*dpr;
      c.fillStyle=tg.c||accent; c.beginPath(); if(c.roundRect) c.roundRect(x-w/2,y-h/2,w,h,11*dpr); else c.rect(x-w/2,y-h/2,w,h); c.fill();
      c.fillStyle='#FFFFFF'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(tg.t,x,y+0.5*dpr); });
    // số đo của các nguyên tử đang chọn
    if(!out&&V.sel.length>=2&&V.sel.length<=4){ const pts=V.sel.map(i=>PJ[i]); c.strokeStyle=accent; c.lineWidth=1.6*dpr; c.setLineDash([6*dpr,4*dpr]); c.beginPath(); pts.forEach((p,k)=>k?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.stroke(); c.setLineDash([]);
      const t=cb.measureText?cb.measureText():''; if(t){ const mx=pts.reduce((s,p)=>s+p[0],0)/pts.length, my=pts.reduce((s,p)=>s+p[1],0)/pts.length;
        c.font='600 '+(13*dpr)+'px '+FN; const w=c.measureText(t).width+12*dpr; c.fillStyle=accent; c.beginPath(); if(c.roundRect) c.roundRect(mx-w/2,my-28*dpr,w,22*dpr,6*dpr); else c.rect(mx-w/2,my-28*dpr,w,22*dpr); c.fill();
        c.fillStyle=tok('--accent-ink')||'#fff'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(t,mx,my-17*dpr); } }
    if(!out&&V.drag&&V.drag.on){ const p=PJ[V.drag.from]; c.strokeStyle=accent; c.lineWidth=2*dpr; c.setLineDash([4*dpr,3*dpr]); c.beginPath(); c.moveTo(p[0],p[1]); c.lineTo(V.drag.x*dpr,V.drag.y*dpr); c.stroke(); c.setLineDash([]); }
  }
  V.draw=()=>draw(ctx,null);
  /* ảnh xuất: canvas mới, cỡ hiển thị × k */
  V.toCanvas=(k,transparent,bg)=>{ const r=cv.getBoundingClientRect(), w=Math.max(200,Math.round((r.width||600)*(k||2))), h=Math.max(150,Math.round((r.height||450)*(k||2)));
    const o=document.createElement('canvas'); o.width=w; o.height=h;
    draw(o.getContext('2d'),{W:w,H:h,dpr:k||2,transparent:!!transparent,bg:bg}); return o; };

  V.thumb=(w,h)=>draw(ctx,{W:w,H:h,dpr:1,transparent:true});

  /* ---------- chọn: nguyên tử gần nhất phía trước, rồi liên kết ---------- */
  V.pick=(x,y)=>{ const m=V.mol; if(!m) return {atom:-1,bond:-1}; let best=-1, bz=-1e9;
    if(V.proj.length!==m.atoms.length){ try{ draw(ctx,null); }catch(e){} }   // phân tử vừa đổi mà chưa kịp vẽ lại
    V.proj.forEach((p,i)=>{ if(Math.hypot(p[0]-x,p[1]-y)<=Math.max(6,p[3]+2)&&p[2]>bz){ bz=p[2]; best=i; } });
    if(best>=0) return {atom:best,bond:-1};
    let bb=-1, bd=1e9; m.bonds.forEach((b,k)=>{ const p=V.proj[b.a], q=V.proj[b.b]; if(!p||!q) return; const dx=q[0]-p[0], dy=q[1]-p[1], l2=dx*dx+dy*dy||1, t=Math.max(0,Math.min(1,((x-p[0])*dx+(y-p[1])*dy)/l2));
      const d=Math.hypot(p[0]+dx*t-x,p[1]+dy*t-y); if(d<7&&d<bd){ bd=d; bb=k; } });
    return {atom:-1,bond:bb}; };

  /* ---------- thao tác: kéo xoay, chuột phải / Shift kéo dời, lăn / chụm phóng to ---------- */
  const ptr=new Map(); let down=null, pinch=0, mid=null;
  const moved=()=>{ if(cb.rotated) cb.rotated(); };   // góc nhìn, mức phóng to đổi: ui.js ghi nhớ
  const loc=e=>{ const r=cv.getBoundingClientRect(); return [e.clientX-r.left,e.clientY-r.top]; };
  cv.addEventListener('pointerdown',e=>{ cv.focus({preventScroll:true}); try{ cv.setPointerCapture(e.pointerId); }catch(er){} const p=loc(e); ptr.set(e.pointerId,p);
    if(ptr.size===2){ const [a,b]=[...ptr.values()]; pinch=Math.hypot(a[0]-b[0],a[1]-b[1]); mid=[(a[0]+b[0])/2,(a[1]+b[1])/2]; down=null; V.drag=null; V.redraw(); return; }
    const hit=V.pick(p[0],p[1]);
    down={x:p[0],y:p[1],lx:p[0],ly:p[1],moved:false,pan:e.button===2||e.shiftKey,main:e.button===0,hit:hit};
    if(V.editDrag&&hit.atom>=0&&e.button===0&&!e.shiftKey) V.drag={from:hit.atom,x:p[0],y:p[1],on:false}; });
  cv.addEventListener('pointermove',e=>{ const p=loc(e); if(ptr.has(e.pointerId)) ptr.set(e.pointerId,p);
    if(ptr.size===2&&pinch){ const [a,b]=[...ptr.values()], d=Math.hypot(a[0]-b[0],a[1]-b[1]), g=[(a[0]+b[0])/2,(a[1]+b[1])/2]; V.zoom=Math.max(0.3,Math.min(6,V.zoom*d/(pinch||1))); pinch=d; if(mid) V.pan=[V.pan[0]+g[0]-mid[0],V.pan[1]+g[1]-mid[1]]; mid=g; V.redraw(); moved(); return; }   // hai ngón: chụm để phóng to, kéo để dời
    if(!down){ if(cb.hover) cb.hover(V.pick(p[0],p[1])); return; }
    const dx=p[0]-down.lx, dy=p[1]-down.ly; if(Math.hypot(p[0]-down.x,p[1]-down.y)>4) down.moved=true; down.lx=p[0]; down.ly=p[1];
    if(V.drag){ if(down.moved){ V.drag.on=true; V.drag.x=p[0]; V.drag.y=p[1]; V.redraw(); } return; }
    if(!down.moved) return;
    if(down.pan){ V.pan=[V.pan[0]+dx,V.pan[1]+dy]; V.redraw(); } else { V.rotate(dx*0.0105,dy*0.0105); if(cb.rotated) cb.rotated(); } });
  const up=e=>{ ptr.delete(e.pointerId); if(ptr.size<2) pinch=0; if(!down) return; const p=loc(e), d=down; down=null;
    if(V.drag){ const dr=V.drag; V.drag=null; if(dr.on){ const h=V.pick(p[0],p[1]); if(cb.bondDrag) cb.bondDrag(dr.from,h.atom,p); V.redraw(); return; } }
    if(!d.moved&&d.main&&cb.click) cb.click(d.hit,p,e); };
  cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',e=>{ ptr.delete(e.pointerId); down=null; V.drag=null; pinch=0; });
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('wheel',e=>{ e.preventDefault(); V.zoom=Math.max(0.3,Math.min(6,V.zoom*Math.exp(-e.deltaY*0.0015))); V.redraw(); moved(); },{passive:false});
  cv.addEventListener('keydown',e=>{ const k=e.key, a=0.12;
    if(k==='ArrowLeft') V.rotate(-a,0); else if(k==='ArrowRight') V.rotate(a,0); else if(k==='ArrowUp') V.rotate(0,-a); else if(k==='ArrowDown') V.rotate(0,a);
    else if(k==='+'||k==='=') { V.zoom=Math.min(6,V.zoom*1.15); V.redraw(); } else if(k==='-'){ V.zoom=Math.max(0.3,V.zoom/1.15); V.redraw(); } else return; e.preventDefault(); moved(); });
  /* tự xoay */
  let spinRaf=0, last=0; const spinStep=t=>{ if(!V.spin){ spinRaf=0; return; } const dt=last?Math.min(0.05,(t-last)/1000):0; last=t; V.R=mm(ry(dt*0.6),V.R); try{ draw(ctx,null); }catch(e){ V.spin=false; } spinRaf=requestAnimationFrame(spinStep); };
  V.setSpin=on=>{ V.spin=!!on; if(V.spin&&!spinRaf){ last=0; spinRaf=requestAnimationFrame(spinStep); } };
  if(window.ResizeObserver) new ResizeObserver(()=>V.redraw()).observe(cv);
  return V;
}
/* ảnh nhỏ trong danh sách */
function thumb(m,w,h,o){ o=o||{}; const cv=document.createElement('canvas'); cv.width=w; cv.height=h; const V=create(cv,{}); V.setMol(m); if(o.R) V.R=o.R; if(o.style) V.style=o.style; V.noQ=true; const s0=Math.min(w,h)*0.46/V.b.r; let ex=1, ey=1; m.atoms.forEach(a=>{ const q=sub([a.x,a.y,a.z],V.b.c), r=radius(a,V.style); ex=Math.max(ex,(Math.abs(dot(V.R[0],q))+r)*s0); ey=Math.max(ey,(Math.abs(dot(V.R[1],q))+r)*s0); }); V.zoom=Math.min(2.6,w*0.47/ex,h*0.46/ey); V.thumb(w,h); return cv.toDataURL('image/webp',0.86); }
window.PT_VIEW={create:create,radius:radius,thumb:thumb};
})();
if(window.GD&&GD.on){ const M={'H': '#E6EBF0', 'Be': '#A9C437', 'B': '#E79A86', 'C': '#4B5662', 'N': '#2F62C9', 'O': '#D92D20', 'F': '#7CC04B', 'Na': '#8B6BD6', 'Mg': '#5E9E3A', 'Al': '#B7B0B4', 'Si': '#D9AE82', 'P': '#E8731C', 'S': '#E9BE1E', 'Cl': '#2F9E44', 'K': '#8B4FC2', 'Ca': '#59A83A', 'Fe': '#A9785F', 'Cu': '#C4793A', 'Br': '#9A2B22', 'Xe': '#3F8FA6'}; Object.keys(M).forEach(k=>{ const e=PT_DATA.get(k); if(e) e.c=M[k]; }); }
