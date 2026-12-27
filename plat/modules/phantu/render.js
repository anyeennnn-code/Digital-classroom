/* Cấu trúc phân tử – bộ vẽ Canvas2D (không WebGL, không thư viện ngoài).
   Quả cầu tô bóng bằng gradient tỏa tròn, liên kết là nét dày có vệt sáng, vẽ từ xa tới gần (thuật toán họa sĩ) – cùng kĩ thuật với
   thiết bị “Mô hình phân tử 3D” của Thí nghiệm ảo (hoa/b_chem2.js) nhưng viết riêng, không gọi chéo module. */
(function(){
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

function create(cv,cb){
  cb=cb||{};
  const V={mol:null,R:DEF(),zoom:1,pan:[0,0],style:'bs',labels:'none',lp:false,sel:[],halo:{},extras:[],spin:false,b:{c:[0,0,0],r:1},
    editDrag:false,drag:null,selBond:-1,sigmaPi:false,tags:[],acol:{},aal:{},noQ:false,proj:[],dpr:1,W:10,H:10,bondColor:null};
  const ctx=cv.getContext('2d');
  let raf=0;
  V.redraw=()=>{ if(raf) return; raf=requestAnimationFrame(()=>{ raf=0; try{ draw(ctx,null); }catch(e){ if(window.PHS) PHS.err('phantu',e,'draw'); } }); };
  V.setMol=(m,keep)=>{ V.mol=m; V.selBond=-1; V.b=G.bounds(m); if(!keep){ V.R=DEF(); V.zoom=1; V.pan=[0,0]; } V.sel=V.sel.filter(i=>m&&i<m.atoms.length); V.redraw(); };
  V.refit=()=>{ if(V.mol) V.b=G.bounds(V.mol); V.redraw(); };
  V.reset=()=>{ V.R=(V.home||DEF()).map(r=>r.slice()); V.zoom=1; V.pan=[0,0]; V.redraw(); };
  V.rotate=(dx,dy)=>{ V.R=mm(mm(ry(dx),rx(dy)),V.R); V.redraw(); };
  V.view=()=>({R:V.R.map(r=>r.map(v=>Math.round(v*1e4)/1e4)),zoom:V.zoom});
  V.setView=o=>{ if(o&&Array.isArray(o.R)&&o.R.length===3) V.R=o.R.map(r=>r.slice(0,3).map(Number)); if(o&&o.zoom) V.zoom=+o.zoom||1; V.redraw(); };
  function size(){ const r=cv.getBoundingClientRect(), dpr=Math.min(2,window.devicePixelRatio||1); const w=Math.max(10,Math.round(r.width*dpr)), h=Math.max(10,Math.round(r.height*dpr));
    if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; } V.dpr=dpr; V.W=w; V.H=h; }
  const scaleOf=(W,H)=>Math.min(W,H)*0.46/V.b.r*V.zoom;
  function project(p,W,H,s,dpr){ const q=sub(p,V.b.c), x=dot(V.R[0],q), y=dot(V.R[1],q), z=dot(V.R[2],q), k=1/(1-z/(V.b.r*7)); return [W/2+V.pan[0]*dpr+x*s*k,H/2+V.pan[1]*dpr-y*s*k,z,k]; }
  /* điểm màn hình (px CSS) → tọa độ mô hình, nằm trên mặt phẳng qua tâm vuông góc hướng nhìn */
  V.unproject=(px,py,zv)=>{ const s=scaleOf(V.W,V.H), dpr=V.dpr; const x=(px*dpr-V.W/2-V.pan[0]*dpr)/s, y=-(py*dpr-V.H/2-V.pan[1]*dpr)/s, z=zv||0;
    return add(V.b.c,[V.R[0][0]*x+V.R[1][0]*y+V.R[2][0]*z,V.R[0][1]*x+V.R[1][1]*y+V.R[2][1]*z,V.R[0][2]*x+V.R[1][2]*y+V.R[2][2]*z]); };
  const tok=n=>{ try{ return getComputedStyle(cv).getPropertyValue(n).trim(); }catch(e){ return ''; } };

  /* vẽ; out = {ctx, W, H, dpr, transparent} khi xuất ảnh */
  function draw(c,out){
    if(!out) size();
    const W=out?out.W:V.W, H=out?out.H:V.H, dpr=out?out.dpr:V.dpr, m=V.mol;
    c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,W,H);
    if(!out||!out.transparent){ c.fillStyle=out&&out.bg?out.bg:(tok('--surface')||'#fff'); c.fillRect(0,0,W,H); }
    if(!m||!m.atoms.length){ V.proj=[]; if(!out){ c.fillStyle=tok('--muted')||'#888'; c.font=(14*dpr)+'px "Plus Jakarta Sans",system-ui,sans-serif'; c.textAlign='center'; c.fillText(cb.empty?cb.empty():'',W/2,H/2); } return; }
    const s=scaleOf(W,H), st=V.style, accent=tok('--accent')||'#0B7285', ink=tok('--ink')||'#1B2A3D', sf=tok('--surface')||'#fff', dark=/^#/.test(sf)&&sf.length>=7&&lum(sf)<0.2;
    const PJ=m.atoms.map(a=>project([a.x,a.y,a.z],W,H,s,dpr));
    const RA=m.atoms.map((a,i)=>radius(a,st)*s*PJ[i][3]);
    if(!out) V.proj=PJ.map((p,i)=>[p[0]/dpr,p[1]/dpr,p[2],RA[i]/dpr]);
    const L=[];
    // liên kết: hai nửa, mỗi nửa màu nguyên tử của nó
    if(st!=='sf') m.bonds.forEach((b,k)=>{ const A=m.atoms[b.a], B=m.atoms[b.b], pa=PJ[b.a], pb=PJ[b.b];
      const o=b.d?1:b.o;   // mọi kiểu đều vẽ đủ vạch của liên kết bội (L21)
      // hướng tách các vạch của liên kết bội: nằm trong mặt phẳng của liên kết và một nguyên tử bên cạnh
      let off=[0,0];
      if(o>1){ const nb=M.nb(m,b.a).find(x=>x.j!==b.b)||M.nb(m,b.b).find(x=>x.j!==b.a); const ax=sub([B.x,B.y,B.z],[A.x,A.y,A.z]);
        let w=null; if(nb){ const C=m.atoms[nb.j]; const n=cross(ax,sub([C.x,C.y,C.z],[A.x,A.y,A.z])); if(len(n)>1e-6) w=unit(cross(n,ax)); }
        let sx, sy; if(w){ sx=dot(V.R[0],w); sy=-dot(V.R[1],w); } if(!w||Math.hypot(sx,sy)<0.25){ const dx=pb[0]-pa[0], dy=pb[1]-pa[1], l=Math.hypot(dx,dy)||1; sx=-dy/l; sy=dx/l; }
        const l=Math.hypot(sx,sy)||1; off=[sx/l,sy/l]; }
      const mid=[(pa[0]+pb[0])/2,(pa[1]+pb[1])/2,(pa[2]+pb[2])/2];
      [[b.a,pa],[b.b,pb]].forEach(([i,p])=>{ L.push({t:'b',z:Math.min(p[2],mid[2])-0.02,i:i,k:k,p:p,q:mid,o:o,off:off,d:b.d,el:m.atoms[i].el}); }); });
    m.atoms.forEach((a,i)=>L.push({t:'a',z:PJ[i][2],i:i}));
    // cặp electron không liên kết
    if(V.lp&&st!=='sf') m.atoms.forEach((a,i)=>{ const dirs=G.lonePairDirs(m,i); dirs.forEach(dv=>{ const r0=radius(a,st), c0=add([a.x,a.y,a.z],mul(dv,r0+0.38)); const p=project(c0,W,H,s,dpr), pc=PJ[i];
      L.push({t:'lp',z:p[2],p:p,pc:pc}); }); });
    (V.extras||[]).forEach(e=>{ const p=project(e.a,W,H,s,dpr), q=project(e.b,W,H,s,dpr); L.push({t:'l',z:Math.min(p[2],q[2])-0.5,p:p,q:q,e:e}); });
    L.sort((x,y)=>x.z-y.z);
    const br=BR[st]*s;
    L.forEach(it=>{
      if(it.t==='b'){ const col=D.get(it.el).c, n=it.o, wv=Math.max(1.5*dpr,br*2*it.p[3]*(n>1?(st==='stick'?0.32:0.62):1)), gap=wv*(n>1?1.15:0);   // kiểu que + σ / π: vạch nhỏ lại để các vạch không đè nhau
        if(!out&&V.selBond===it.k){ c.lineCap='round'; c.strokeStyle=accent; c.globalAlpha=0.55; c.lineWidth=gap*(n-1)+wv+7*dpr; c.beginPath(); c.moveTo(it.p[0],it.p[1]); c.lineTo(it.q[0],it.q[1]); c.stroke(); c.globalAlpha=1; }
        // tô σ / π (Việc 14): vạch σ màu xanh nét liền, vạch π màu cam nét đứt; liên kết ba thì vạch giữa là σ
        const sIdx=n===3?1:0, SIG=dark?'#74C0FC':'#1C7ED6', PI=dark?'#FFA94D':'#E8590C';
        for(let k=0;k<n;k++){ const sh=(k-(n-1)/2)*gap; const x1=it.p[0]+it.off[0]*sh, y1=it.p[1]+it.off[1]*sh, x2=it.q[0]+it.off[0]*sh, y2=it.q[1]+it.off[1]*sh;
          const sp=V.sigmaPi?(k===sIdx||it.d?SIG:PI):null;
          const pw=sp===PI?Math.max(1.5*dpr,wv*0.55):wv;   // vạch π mảnh hơn, đoạn nét đứt dài gấp ba bề rộng để không thành ô vuông
          c.lineCap=sp===PI?'butt':'round'; c.strokeStyle=sp||mix(col,'k',0.28); c.lineWidth=pw; if(sp===PI) c.setLineDash([Math.max(4*dpr,pw*3),Math.max(3*dpr,pw*1.6)]); else if(it.d){ c.setLineDash([wv*1.2,wv*0.9]); } c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke();
          if(sp!==PI){ c.strokeStyle=sp?mix(sp,'w',0.45):mix(col,'w',0.35); c.lineWidth=wv*0.38; c.beginPath(); c.moveTo(x1-wv*0.12,y1-wv*0.16); c.lineTo(x2-wv*0.12,y2-wv*0.16); c.stroke(); }
          c.setLineDash([]); } }
      else if(it.t==='a'){ const a=m.atoms[it.i], e=D.get(a.el), p=PJ[it.i], r=Math.max(2*dpr,RA[it.i]);
        // màu và độ mờ riêng từng nguyên tử (tinh thể: tô theo vị trí trong ô, làm mờ ion không liên quan)
        const ec=(V.acol&&V.acol[it.i])||e.c, al=V.aal&&V.aal[it.i]!=null?V.aal[it.i]:1; if(al<1) c.globalAlpha=al;
        const g=c.createRadialGradient(p[0]-r*0.35,p[1]-r*0.38,r*0.08,p[0],p[1],r);
        g.addColorStop(0,mix(ec,'w',0.75)); g.addColorStop(0.45,ec); g.addColorStop(1,mix(ec,'k',0.42));
        c.fillStyle=g; c.beginPath(); c.arc(p[0],p[1],r,0,Math.PI*2); c.fill();
        c.lineWidth=0.8*dpr; c.strokeStyle='rgba(0,0,0,.28)'; c.stroke();
        const halo=!out&&V.halo[it.i]; if(halo){ c.lineWidth=3*dpr; c.strokeStyle=halo; c.beginPath(); c.arc(p[0],p[1],r+3*dpr,0,Math.PI*2); c.stroke(); }
        if(!out&&V.sel.indexOf(it.i)>=0){ c.lineWidth=2.5*dpr; c.strokeStyle=accent; c.beginPath(); c.arc(p[0],p[1],r+4*dpr,0,Math.PI*2); c.stroke(); }
        if(V.labels!=='none'){ const sm=r<9*dpr, tx=V.labels==='idx'?(a.el+(it.i+1)):a.el+(a.q?(Math.abs(a.q)>1?Math.abs(a.q):'')+(a.q>0?'+':'−'):'');
          c.font='600 '+Math.max(9*dpr,Math.min(16*dpr,r*0.75))+'px "Plus Jakarta Sans",system-ui,sans-serif'; c.textAlign='center'; c.textBaseline='middle';
          c.fillStyle=sm?ink:lum(ec)>0.35?'#10162E':'#FFFFFF'; if(sm) c.font='600 '+13*dpr+'px "Plus Jakarta Sans",system-ui,sans-serif'; c.fillText(tx,p[0]+(sm?r+6*dpr:0),p[1]+(sm?-r-6*dpr:0.5*dpr)); }
        // điện tích hình thức: vòng nhỏ ở góc trên phải (nhãn nguyên tố đã ghi điện tích thì thôi)
        if(a.q&&V.labels!=='el'&&!V.noQ){ const t=(Math.abs(a.q)>1?Math.abs(a.q):'')+(a.q>0?'+':'−'), rb=Math.max(7*dpr,Math.min(11*dpr,r*0.42)), bx=p[0]+r*0.72, by=p[1]-r*0.72;
          c.fillStyle=a.q>0?'#C92A2A':'#1864AB'; c.beginPath(); c.arc(bx,by,rb,0,Math.PI*2); c.fill(); c.lineWidth=1.2*dpr; c.strokeStyle='#FFFFFF'; c.stroke();
          c.font='700 '+Math.round(rb*(t.length>1?1.05:1.35))+'px "Plus Jakarta Sans",system-ui,sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillStyle='#FFFFFF'; c.fillText(t,bx,by+0.5*dpr); }
        c.globalAlpha=1; }
      else if(it.t==='lp'){ const dx=it.p[0]-it.pc[0], dy=it.p[1]-it.pc[1], l=Math.hypot(dx,dy), ang=Math.atan2(dy,dx), rr=0.34*s*it.p[3];
        c.fillStyle=dark?'rgba(170,130,255,.34)':'rgba(140,90,230,.30)'; c.strokeStyle=dark?'rgba(190,160,255,.85)':'rgba(120,70,210,.55)'; c.lineWidth=1*dpr; c.beginPath();
        c.ellipse(it.p[0],it.p[1],Math.max(rr*0.45,rr*(0.45+0.55*Math.min(1,l/(rr*1.6)))),rr*0.5,ang,0,Math.PI*2); c.fill(); c.stroke();
        const px=-Math.sin(ang), py=Math.cos(ang); c.fillStyle=dark?'#E2D6FF':'rgba(90,50,180,.9)'; [-1,1].forEach(sg=>{ c.beginPath(); c.arc(it.p[0]+px*rr*0.2*sg,it.p[1]+py*rr*0.2*sg,Math.max(1.5*dpr,rr*0.09),0,Math.PI*2); c.fill(); }); }
      else if(it.t==='l'){ const e=it.e; c.strokeStyle=e.c||tok('--muted')||'#888'; c.lineWidth=(e.w||1.2)*dpr; c.setLineDash(e.dash?[5*dpr,4*dpr]:[]); c.beginPath(); c.moveTo(it.p[0],it.p[1]); c.lineTo(it.q[0],it.q[1]); c.stroke(); c.setLineDash([]); }
    });
    // nhãn trên liên kết (Việc 15: cis / trans), đặt lệch khỏi trung điểm liên kết để không che liên kết
    // nhãn đặt ở nguyên tử (tg.a, vd. cis / trans của phức chất – đợt 4): ngay trên quả cầu
    (V.tags||[]).forEach(tg=>{ let x, y;
      if(tg.a!=null){ const p=PJ[tg.a]; if(!p) return; x=p[0]; y=p[1]-Math.max(2*dpr,RA[tg.a])-14*dpr; }
      else { const b=m.bonds[tg.k]; if(!b) return; const p=PJ[b.a], q=PJ[b.b]; if(!p||!q) return;
      const mx=(p[0]+q[0])/2, my=(p[1]+q[1])/2, dx=q[0]-p[0], dy=q[1]-p[1], l=Math.hypot(dx,dy)||1, nx=-dy/l, ny=dx/l, sg=ny>0?-1:1, off=(tg.o||30)*dpr;
      x=mx+nx*off*sg; y=my+ny*off*sg; } c.font='700 '+(14*dpr)+'px "Plus Jakarta Sans",system-ui,sans-serif'; const w=c.measureText(tg.t).width+16*dpr, h=23*dpr;
      c.fillStyle=tg.c||accent; c.beginPath(); if(c.roundRect) c.roundRect(x-w/2,y-h/2,w,h,11*dpr); else c.rect(x-w/2,y-h/2,w,h); c.fill();
      c.fillStyle='#FFFFFF'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(tg.t,x,y+0.5*dpr); });
    // số đo của các nguyên tử đang chọn
    if(!out&&V.sel.length>=2&&V.sel.length<=4){ const pts=V.sel.map(i=>PJ[i]); c.strokeStyle=accent; c.lineWidth=1.6*dpr; c.setLineDash([6*dpr,4*dpr]); c.beginPath(); pts.forEach((p,k)=>k?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.stroke(); c.setLineDash([]);
      const t=cb.measureText?cb.measureText():''; if(t){ const mx=pts.reduce((s,p)=>s+p[0],0)/pts.length, my=pts.reduce((s,p)=>s+p[1],0)/pts.length;
        c.font='600 '+(13*dpr)+'px "Plus Jakarta Sans",system-ui,sans-serif'; const w=c.measureText(t).width+12*dpr; c.fillStyle=accent; c.beginPath(); if(c.roundRect) c.roundRect(mx-w/2,my-28*dpr,w,22*dpr,6*dpr); else c.rect(mx-w/2,my-28*dpr,w,22*dpr); c.fill();
        c.fillStyle=tok('--accent-ink')||'#fff'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(t,mx,my-17*dpr); } }
    if(!out&&V.drag&&V.drag.on){ const p=PJ[V.drag.from]; c.strokeStyle=accent; c.lineWidth=2*dpr; c.setLineDash([4*dpr,3*dpr]); c.beginPath(); c.moveTo(p[0],p[1]); c.lineTo(V.drag.x*dpr,V.drag.y*dpr); c.stroke(); c.setLineDash([]); }
    void ink;
  }
  V.draw=()=>draw(ctx,null);
  /* ảnh xuất: canvas mới, cỡ hiển thị × k */
  V.toCanvas=(k,transparent,bg)=>{ const r=cv.getBoundingClientRect(), w=Math.max(200,Math.round((r.width||600)*(k||2))), h=Math.max(150,Math.round((r.height||450)*(k||2)));
    const o=document.createElement('canvas'); o.width=w; o.height=h;
    draw(o.getContext('2d'),{W:w,H:h,dpr:k||2,transparent:!!transparent,bg:bg}); return o; };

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
window.PT_VIEW={create:create,radius:radius};
})();
