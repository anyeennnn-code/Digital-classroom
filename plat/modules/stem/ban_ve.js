/* ===== Giai đoạn 7: bản vẽ kĩ thuật của sản phẩm tự chế tạo (window.BLUEPRINT) =====
   Nút “Bản vẽ kĩ thuật” ở khung thuộc tính (builder.js thêm khi T[k].blueprint) mở hộp thoại có bản vẽ trên nền giấy trắng:
   khung bản vẽ, khung tên, các hình chiếu hoặc hình cắt, đường kích thước ghi bằng mm, tỉ lệ chuẩn (10 : 1 … 1 : 10).
   Quy ước theo TCVN 8:2002 (nét liền đậm cho đường bao thấy, nét liền mảnh cho đường kích thước và đường gióng, nét đứt cho
   đường bao khuất, nét chấm gạch mảnh cho đường tâm, đường trục), TCVN 5705:1993 (ghi kích thước), phương pháp chiếu góc thứ nhất
   (hình chiếu bằng đặt dưới hình chiếu đứng, hình chiếu cạnh đặt bên phải). Chỉ ghi kích thước suy ra được từ thông số của sản phẩm;
   kích thước mô hình không quy định thì ghi rõ trong phần Yêu cầu kĩ thuật, không tự đặt số. Bản vẽ đổi theo thông số đang đặt.
   Có bản vẽ: dầm chịu lực, cân lò xo, bộ lọc nước, chi tiết in 3D, tay gắp hai khâu, bộ truyền đai, tua-bin gió. */
(function(){
if(typeof STEMX==='undefined'||!STEMX.T) return;
const T=STEMX.T, PI=Math.PI, t=s=>(window.I18N?I18N.t(s):s), W=1000, H=660, PPM=3.3; /* PPM: điểm ảnh mỗi mm giấy (A4 ngang 297 mm ≈ 980 điểm ảnh) */
const RAT=[[10,1],[5,1],[2,1],[1,1],[1,2],[1,5],[1,10],[1,20]];
const num=(v,d)=>vn(v,d==null?(Math.abs(v-Math.round(v))<1e-9?0:1):d);
/* tỉ lệ chuẩn lớn nhất để vật kích thước wmm × hmm (mm) lọt vùng wpx × hpx */
function fit(wmm,hmm,wpx,hpx){ for(const r of RAT){ const k=PPM*r[0]/r[1]; if(wmm*k<=wpx&&hmm*k<=hpx) return {k:k,s:r[0]+' : '+r[1]}; } const r=RAT[RAT.length-1]; return {k:PPM*r[0]/r[1],s:r[0]+' : '+r[1]}; }

/* ---- nét vẽ ---- */
function G(c){
  const ink='#111', font=w=>(w||500)+' 13px '+css('--f-body');
  const set=k=>{ c.strokeStyle=ink; c.setLineDash([]); c.lineWidth=k==='thick'?2:0.9; if(k==='hidden') c.setLineDash([7,4]); if(k==='center') c.setLineDash([16,3,2,3]); };
  const g={c:c,ink:ink,
    line(x1,y1,x2,y2,k){ set(k||'thick'); c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke(); c.setLineDash([]); },
    poly(P,k,close){ set(k||'thick'); c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); if(close) c.closePath(); c.stroke(); c.setLineDash([]); },
    rect(x,y,w,h,k){ set(k||'thick'); c.strokeRect(x,y,w,h); c.setLineDash([]); },
    circle(x,y,r,k){ set(k||'thick'); c.beginPath(); c.arc(x,y,r,0,2*PI); c.stroke(); c.setLineDash([]); },
    arc(x,y,r,a0,a1,k){ set(k||'thick'); c.beginPath(); c.arc(x,y,r,a0,a1); c.stroke(); c.setLineDash([]); },
    text(s,x,y,o){ o=o||{}; c.save(); c.translate(x,y); if(o.rot) c.rotate(o.rot); c.fillStyle=ink; c.font=(o.w||500)+' '+(o.s||13)+'px '+css('--f-body'); c.textAlign=o.a||'center'; c.textBaseline=o.b||'alphabetic'; c.fillText(s,0,0); c.restore(); },
    arrow(x,y,ang){ c.fillStyle=ink; c.beginPath(); c.moveTo(x,y); c.lineTo(x-10*Math.cos(ang)+3*Math.sin(ang),y-10*Math.sin(ang)-3*Math.cos(ang)); c.lineTo(x-10*Math.cos(ang)-3*Math.sin(ang),y-10*Math.sin(ang)+3*Math.cos(ang)); c.closePath(); c.fill(); },
    /* kích thước thẳng giữa hai điểm a, b; off: khoảng cách đường kích thước tới vật theo pháp tuyến (dấu chọn phía) */
    dim(ax,ay,bx,by,off,s){ const L=Math.hypot(bx-ax,by-ay)||1, ux=(bx-ax)/L, uy=(by-ay)/L, nx=-uy, ny=ux, sg=off<0?-1:1;
      const p1=[ax+nx*off,ay+ny*off], p2=[bx+nx*off,by+ny*off];
      g.line(ax+nx*2*sg,ay+ny*2*sg,p1[0]+nx*4*sg,p1[1]+ny*4*sg,'thin'); g.line(bx+nx*2*sg,by+ny*2*sg,p2[0]+nx*4*sg,p2[1]+ny*4*sg,'thin');
      const ang=Math.atan2(uy,ux), inside=L>=28; g.line(p1[0]-(inside?0:ux*16),p1[1]-(inside?0:uy*16),p2[0]+(inside?0:ux*16),p2[1]+(inside?0:uy*16),'thin');
      if(inside){ g.arrow(p1[0],p1[1],ang+PI); g.arrow(p2[0],p2[1],ang); } else { g.arrow(p1[0],p1[1],ang); g.arrow(p2[0],p2[1],ang+PI); }
      let ra=ang; if(ra>PI/2+1e-6) ra-=PI; if(ra<=-PI/2+1e-6) ra+=PI; const tx=-Math.sin(ra), ty=Math.cos(ra); /* chữ số đặt phía trên (hoặc bên trái) đường kích thước */
      g.text(s,(p1[0]+p2[0])/2-tx*4,(p1[1]+p2[1])/2-ty*4,{rot:ra,b:'bottom'}); },
    /* kích thước đường kính qua tâm theo góc ang */
    dia(x,y,r,ang,s){ const ux=Math.cos(ang), uy=Math.sin(ang); g.line(x-ux*r,y-uy*r,x+ux*(r+26),y+uy*(r+26),'thin'); g.arrow(x-ux*r,y-uy*r,ang+PI); g.arrow(x+ux*r,y+uy*r,ang); g.text(s,x+ux*(r+30),y+uy*(r+30)+4,{a:ux>=0?'left':'right'}); },
    rad(x,y,r,ang,s){ const ux=Math.cos(ang), uy=Math.sin(ang); g.line(x,y,x+ux*r,y+uy*r,'thin'); g.arrow(x+ux*r,y+uy*r,ang); g.text(s,x+ux*r*0.74-uy*12,y+uy*r*0.74+ux*12+4,{}); },
    /* kích thước góc: cung bán kính r từ a0 tới a1 (rad, chiều kim đồng hồ trên màn hình) */
    ang(x,y,r,a0,a1,s){ g.arc(x,y,r,a0,a1,'thin'); g.arrow(x+r*Math.cos(a0),y+r*Math.sin(a0),a0-PI/2); g.arrow(x+r*Math.cos(a1),y+r*Math.sin(a1),a1+PI/2); const am=(a0+a1)/2; g.text(s,x+(r+16)*Math.cos(am),y+(r+16)*Math.sin(am)+4,{}); },
    center(x1,y1,x2,y2){ g.line(x1,y1,x2,y2,'center'); },
    /* gạch mặt cắt 45° trong miền path (hàm vẽ đường bao) */
    hatch(path,step,dir){ c.save(); c.beginPath(); path(c); c.clip(); set('thin'); const d=dir||1; c.beginPath(); for(let k=-W;k<W+H;k+=step||7){ c.moveTo(k,0); c.lineTo(k+d*H,H); } c.stroke(); c.restore(); },
    label(s,x,y,tx,ty){ g.line(x,y,tx,ty,'thin'); c.fillStyle=ink; c.beginPath(); c.arc(x,y,1.8,0,2*PI); c.fill(); g.line(tx,ty,tx+(tx>=x?1:-1)*(c.measureText(s).width+12),ty,'thin'); g.text(s,tx+(tx>=x?6:-6),ty-3,{a:tx>=x?'left':'right'}); }
  };
  return g;
}

/* ---- khung bản vẽ và khung tên ---- */
function frame(g,o,info){ g.rect(30,12,W-42,H-24,'thick'); g.rect(6,6,W-12,H-12,'thin');
  const c=g.c, hdr=store.get('stem.khbd.hdr',{})||{}, x=W-12-460, y=H-12-96, rh=24;
  /* chữ co lại cho vừa ô của khung tên */
  const cell=(s,x0,y0,w,o)=>{ o=o||{}; let sz=o.s||12.5; c.font=(o.w||500)+' '+sz+'px '+css('--f-body'); while(sz>8&&c.measureText(s).width>w-12){ sz-=0.5; c.font=(o.w||500)+' '+sz+'px '+css('--f-body'); } g.text(s,o.a==='center'?x0+w/2:x0+6,y0+rh-7,{a:o.a||'left',s:sz,w:o.w}); };
  g.rect(x,y,460,rh*4,'thick'); for(let i=1;i<4;i++) g.line(x,y+i*rh,x+460,y+i*rh,'thin');
  g.line(x+300,y,x+300,y+rh*4,'thin'); g.line(x+170,y+rh*2,x+170,y+rh*3,'thin');
  cell(info.title,x,y,300,{w:700,s:14,a:'center'}); cell(t('Tỉ lệ')+' '+info.scale,x+300,y,160,{a:'center',s:13});
  cell(t('Vật liệu')+': '+info.mat,x,y+rh,300); cell(t('Đơn vị')+': mm',x+300,y+rh,160);
  cell(t('Người vẽ')+': ……………………',x,y+rh*2,170); cell(t('Lớp')+': ……………',x+170,y+rh*2,130); cell(t('Số lượng')+': 1',x+300,y+rh*2,160);
  cell(hdr.truong?hdr.truong:t('Trường')+': ……………………………',x,y+rh*3,300); cell(t('Kiểm tra')+': ……………',x+300,y+rh*3,160);
  /* yêu cầu kĩ thuật: xuống dòng trong bề rộng còn lại bên trái khung tên */
  const L=info.notes||[]; if(!L.length) return; const mw=x-52; let yy=H-12-84; g.text(t('Yêu cầu kĩ thuật')+':',40,yy,{a:'left',w:700,s:12}); yy+=15; c.font='500 11.5px '+css('--f-body');
  L.forEach((s0,i)=>{ const ws=((i+1)+'. '+s0).split(' '); let line=''; ws.forEach(wd=>{ const tt=line?line+' '+wd:wd; if(c.measureText(tt).width>mw&&line){ if(yy<H-16) g.text(line,40,yy,{a:'left',s:11.5}); yy+=14; line='   '+wd; } else line=tt; }); if(line&&yy<H-16) g.text(line,40,yy,{a:'left',s:11.5}); yy+=14; }); }
const AREA={x:44,y:26,w:W-44-24,h:H-26-110};

/* ---- từng sản phẩm: trả về {title, mat, scale, notes} và vẽ vào AREA ---- */
const OPT=(k,key,v)=>{ const pr=(T[k].props||[]).find(p=>p.k===key), op=pr&&pr.o&&pr.o.find(x=>x[0]===v); return op?op[1]:String(v); };
const D={};
D.beam=(g,o)=>{ const p=o.p, al=p.mat==='nhom', B=al?20:p.b, Hh=al?20:p.h*p.n, L=p.L, A=AREA;
  const f=fit(L,Hh,A.w*0.6,A.h*0.5), k=f.k, x0=A.x+40, ym=A.y+A.h*0.42, w=L*k, h=Math.max(2,Hh*k), y0=ym-h/2;
  g.text(t('Hình chiếu đứng'),x0+w/2,A.y+22,{w:700});
  g.rect(x0,y0,w,h,'thick'); if(!al&&p.n>1&&h>=p.n*3) for(let i=1;i<p.n;i++) g.line(x0,y0+i*h/p.n,x0+w,y0+i*h/p.n,'thin');
  if(p.kind==='dd'){ [[x0+6,y0+h],[x0+w-6,y0+h]].forEach(q=>{ g.poly([[q[0],q[1]],[q[0]-10,q[1]+16],[q[0]+10,q[1]+16]],'thin',true); g.line(q[0]-16,q[1]+16,q[0]+16,q[1]+16,'thin'); }); }
  else { g.line(x0,y0-30,x0,y0+h+30,'thin'); g.hatch(cc=>cc.rect(x0-14,y0-30,14,h+60),6); }
  g.dim(x0,y0+h,x0+w,y0+h,p.kind==='dd'?62:52,num(L)); g.dim(x0+w,y0,x0+w,y0+h,-26,num(Hh));
  /* vết cắt A – A ở giữa nhịp */
  const xc=x0+w/2; g.line(xc,y0-22,xc,y0-8,'thick'); g.line(xc,y0+h+8,xc,y0+h+22,'thick'); g.arrow(xc-14,y0-15,PI); g.arrow(xc-14,y0+h+15,PI); g.text('A',xc-22,y0-20,{w:700}); g.text('A',xc-22,y0+h+30,{w:700});
  /* mặt cắt A – A theo tỉ lệ riêng */
  const fs=fit(B,Hh,A.w*0.16,A.h*0.4), ks=fs.k, sx=A.x+A.w*0.78, sy=A.y+A.h*0.42, bw=B*ks, bh=Hh*ks;
  g.text('A – A ('+fs.s+')',sx,sy-bh/2-30,{w:700});
  const R=cc=>cc.rect(sx-bw/2,sy-bh/2,bw,bh);
  if(al){ g.rect(sx-bw/2,sy-bh/2,bw,bh,'thick'); g.rect(sx-bw/2+2*ks,sy-bh/2+2*ks,bw-4*ks,bh-4*ks,'hidden'); }
  else { g.hatch(R,6); g.rect(sx-bw/2,sy-bh/2,bw,bh,'thick'); if(p.n>1) for(let i=1;i<p.n;i++) g.line(sx-bw/2,sy-bh/2+i*bh/p.n,sx+bw/2,sy-bh/2+i*bh/p.n,'thick'); }
  g.dim(sx-bw/2,sy+bh/2,sx+bw/2,sy+bh/2,24,num(B)); g.dim(sx-bw/2,sy-bh/2,sx-bw/2,sy+bh/2,26,num(Hh));
  const notes=[t('Vật liệu')+': '+t(OPT('beam','mat',p.mat))+(al?'':(p.n>1?'; '+p.n+' '+t('lớp dày')+' '+num(p.h)+' mm '+t('dán chồng'):'')),t('Cách đỡ')+': '+t(OPT('beam','kind',p.kind)),t('Tải thử')+': '+num(p.load,1)+' kg'];
  if(al) notes.push(t('Thanh nhôm định hình 20 × 20 mm; bề dày thành theo catalog của nhà sản xuất (nét đứt chỉ là minh họa).'));
  return {mat:t(OPT('beam','mat',p.mat)),scale:f.s,notes:notes}; };
D.spring=(g,o)=>{ const p=o.p, Dm=p.D, d=p.d, n=p.n, Do=Dm+d, Lc=(n+1)*d, A=AREA;
  const f=fit(Lc+2*Do,Do,A.w*0.55,A.h*0.4), k=f.k, w=Lc*k, hh=Do*k, x0=A.x+A.w*0.38-w/2, ym=A.y+A.h*0.42, top=ym-hh/2, bot=ym+hh/2, dk=Math.max(1,d*k);
  g.text(t('Hình chiếu đứng (vẽ quy ước)'),A.x+A.w*0.38,A.y+22,{w:700}); g.center(x0-Do*k-20,ym,x0+w+Do*k+20,ym);
  /* vẽ quy ước lò xo: vẽ đủ vài vòng hai đầu, đoạn giữa chỉ vẽ đường bao */
  const show=Math.min(n,3), pitch=w/(n+1);
  for(let i=0;i<=n;i++){ if(i>=show&&i<=n-show) continue; const xa=x0+i*pitch; g.line(xa,top,xa+pitch,bot,'thick'); }
  if(n>2*show){ g.line(x0+show*pitch,top,x0+(n-show+1)*pitch,top,'thin'); g.line(x0+show*pitch,bot,x0+(n-show+1)*pitch,bot,'thin'); g.line(x0+(show+1)*pitch,ym,x0+(n-show)*pitch,ym,'center'); }
  g.arc(x0-hh/2,ym,hh/2,-PI/2,PI/2,'thick'); g.arc(x0-hh/2,ym,hh/2,PI/2,PI*1.5,'thick'); g.arc(x0+w+hh/2,ym,hh/2,-PI/2,PI/2,'thick'); g.arc(x0+w+hh/2,ym,hh/2,PI/2,PI*1.5,'thick');
  g.dim(x0,bot,x0+w,bot,40,num((n+1)*d,1)); g.dim(x0+w+hh+6,top,x0+w+hh+6,bot,-28,'Ø'+num(Do,1));
  /* tiết diện dây */
  const fd=fit(d,d,A.w*0.1,A.h*0.18), cx=A.x+A.w*0.86, cy=A.y+A.h*0.42, rd=d*fd.k/2;
  g.text(t('Tiết diện dây')+' ('+fd.s+')',cx,cy-rd-40,{w:700}); g.hatch(cc=>{ cc.arc(cx,cy,rd,0,2*PI); },5); g.circle(cx,cy,rd,'thick'); g.center(cx-rd-12,cy,cx+rd+12,cy); g.center(cx,cy-rd-12,cx,cy+rd+12); g.dia(cx,cy,rd,PI/4,'Ø'+num(d,1));
  return {mat:t('Dây thép lò xo')+' Ø'+num(d,1),scale:f.s,notes:[t('Lò xo kéo, các vòng quấn sít nhau; hai đầu uốn thành móc tròn.'),t('Số vòng làm việc')+' n = '+n+'; '+t('đường kính trung bình')+' D = '+num(Dm,1)+' mm.',t('Chiều dài phần quấn')+' = (n + 1)·d = '+num(Lc,1)+' mm ('+t('chưa kể móc')+').']}; };
D.wfilter=(g,o)=>{ const p=o.p, A=AREA, Ls=[['bong',p.bong?30:0,'Bông lọc'],['than',p.than*10,'Than hoạt tính'],['cat',p.cat*10,'Cát mịn'],['voi',p.voi*10,'Đá vôi nghiền'],['soi',p.soi*10,'Sỏi']].filter(l=>l[1]>0);
  const tot=Ls.reduce((a,l)=>a+l[1],0)||10, Wb=80, f=fit(Wb,tot+20,A.w*0.35,A.h*0.72), k=f.k, w=Wb*k, x0=A.x+A.w*0.34-w/2, y0=A.y+64+20*k;
  g.text(t('Hình cắt dọc thân bình lọc'),x0+w/2,A.y+22,{w:700});
  let y=y0; const marks=[];
  Ls.forEach(l=>{ const h=l[1]*k, ya=y, R=cc=>cc.rect(x0,ya,w,h); const c=g.c; c.save(); c.beginPath(); R(c); c.clip(); c.fillStyle=g.ink; c.strokeStyle=g.ink; c.lineWidth=0.8;
    if(l[0]==='than') { g.hatch(R,5,1); g.hatch(R,5,-1); }
    else if(l[0]==='cat') { const r=MPKR(7); for(let i=0;i<w*h/40;i++){ c.fillRect(x0+r()*w,ya+r()*h,1.4,1.4); } }
    else if(l[0]==='soi') { const r=MPKR(3); for(let i=0;i<w*h/220;i++){ c.beginPath(); c.arc(x0+r()*w,ya+r()*h,2+r()*3,0,2*PI); c.stroke(); } }
    else if(l[0]==='voi') { const r=MPKR(5); for(let i=0;i<w*h/180;i++){ const qx=x0+r()*w, qy=ya+r()*h; c.beginPath(); c.moveTo(qx,qy-3); c.lineTo(qx+3,qy+2); c.lineTo(qx-3,qy+2); c.closePath(); c.stroke(); } }
    else { for(let yy=ya+5;yy<ya+h;yy+=7) for(let xx=x0+4;xx<x0+w;xx+=12){ c.beginPath(); c.arc(xx,yy,3,0,PI); c.stroke(); } }
    c.restore(); g.line(x0,ya+h,x0+w,ya+h,'thin'); marks.push([ya,h,l]); y+=h; });
  g.line(x0,y0-20*k,x0,y,'thick'); g.line(x0+w,y0-20*k,x0+w,y,'thick'); g.poly([[x0,y],[x0+w*0.35,y+14],[x0+w*0.35,y+26],[x0+w*0.65,y+26],[x0+w*0.65,y+14],[x0+w,y]],'thick');
  g.text(t('Nước chảy vào'),x0+w/2,y0-20*k-8,{s:12}); g.arrow(x0+w/2,y0-6,PI/2); g.text(t('Nước sau lọc'),x0+w/2,y+44,{s:12});
  marks.forEach((m,i)=>{ g.dim(x0,m[0],x0,m[0]+m[1],34,num(m[2][1])); g.label(t(m[2][2]),x0+w*0.7,m[0]+m[1]/2,x0+w+40,m[0]+m[1]/2); });
  if(marks.length>1) g.dim(x0,y0,x0,y,74,num(tot));
  return {mat:t('Chai nhựa, vật liệu lọc'),scale:f.s,notes:[t('Nước đi từ trên xuống, qua các lớp theo thứ tự trên hình.'),t('Bề dày lớp bông lấy 30 mm như hình trên bàn; các lớp khác theo thông số đang đặt.'),t('Hình cắt vẽ quy ước: bề rộng thân bình không theo tỉ lệ, chọn theo chai dùng thật.'),t('Rửa sạch cát, sỏi trước khi cho vào bình.')]}; };
D.print3d=(g,o)=>{ const p=o.p, A=AREA, sh=p.shape, X=p.X, Y=/tru|banhrang/.test(sh)?p.X:p.Y, Z=p.Z;
  const gd=sh==='giado', f=fit(gd?X+Y:X,Z+Y,A.w*0.55-60,A.h-150), k=f.k, w=X*k, hz=Z*k, hy=Y*k, x0=A.x+A.w*0.36-w/2, y0=A.y+40;
  g.text(t('Hình chiếu đứng'),x0+w/2,y0-12,{w:700}); const yt=y0+hz+76; g.text(t('Hình chiếu bằng'),x0+w/2,yt-12,{w:700});
  const th=4*k;
  if(sh==='khoi'||sh==='vo'){ g.rect(x0,y0,w,hz); g.rect(x0,yt,w,hy);
    if(sh==='vo'){ const t2=2*k; g.line(x0+t2,y0+hz,x0+t2,y0+t2,'hidden'); g.line(x0+w-t2,y0+hz,x0+w-t2,y0+t2,'hidden'); g.line(x0+t2,y0+t2,x0+w-t2,y0+t2,'hidden'); g.rect(x0+t2,yt+t2,w-2*t2,hy-2*t2,'hidden'); } }
  else if(sh==='tru'||sh==='banhrang'){ g.rect(x0,y0,w,hz); g.center(x0+w/2,y0-10,x0+w/2,y0+hz+10); const cy=yt+hy/2; g.circle(x0+w/2,cy,w/2); g.center(x0-10,cy,x0+w+10,cy); g.center(x0+w/2,cy-w/2-10,x0+w/2,cy+w/2+10);
    if(sh==='banhrang'){ g.circle(x0+w/2,cy,w/2*0.82,'center'); } }
  else { /* giá đỡ chữ L: tấm đế X × Y và tấm tựa X × Z, dày 4 mm */
    g.rect(x0,y0,w,hz); g.line(x0,y0+hz-th,x0+w,y0+hz-th,'thin'); g.rect(x0,yt,w,hy); g.line(x0,yt+th,x0+w,yt+th,'thin');
    const sx=x0+w+60; g.text(t('Hình chiếu cạnh'),sx+hy/2,y0-12,{w:700}); g.poly([[sx,y0],[sx+th,y0],[sx+th,y0+hz-th],[sx+hy,y0+hz-th],[sx+hy,y0+hz],[sx,y0+hz]],'thick',true);
    g.dim(sx,y0+hz,sx+hy,y0+hz,26,num(Y)); g.dim(sx+hy,y0+hz-th,sx+hy,y0+hz,-22,'4'); }
  g.dim(x0,y0+hz,x0+w,y0+hz,26,(/tru|banhrang/.test(sh)?'Ø':'')+num(X)); g.dim(x0,y0,x0,y0+hz,26,num(Z));
  if(!/tru|banhrang/.test(sh)) g.dim(x0+w,yt,x0+w,yt+hy,-26,num(Y));
  if(sh==='vo') g.dim(x0,yt+hy,x0+2*k,yt+hy,22,'2');
  const notes=[t('In bằng')+' '+t(OPT('print3d','mat',p.mat))+', '+t('lớp in')+' '+num(p.lh,2)+' mm, '+t('điền đầy')+' '+p.inf+' %, '+p.wall+' '+t('đường viền thành.'),t('Kiểm tra khổ in của máy trước khi in: 220 × 220 × 250 mm.')];
  if(sh==='banhrang') notes.push(t('Ø X là đường kính đỉnh răng; biên dạng răng lấy từ phần mềm thiết kế (vòng chấm gạch chỉ đường chia minh họa).'));
  if(gd) notes.push(t('Mô hình ước tính nhựa còn tính thêm một tấm gân đỡ X × 0,8Z dày 4 mm; vị trí gân do nhóm tự thiết kế.'));
  return {mat:t(OPT('print3d','mat',p.mat)),scale:f.s,notes:notes}; };
D.arm=(g,o)=>{ const p=o.p, L1=p.L1*10, L2=p.L2*10, A=AREA, R=L1+L2, f=fit(2*R,R,A.w*0.62,A.h*0.72), k=f.k, bx=A.x+A.w*0.38, by=A.y+56+R*k;
  g.text(t('Sơ đồ động (tư thế vẽ: khâu 1 nghiêng 60°, khâu 2 gập 50°)'),bx,A.y+20,{w:700});
  g.arc(bx,by,R*k,-PI,0,'hidden'); g.text(t('Tầm với tối đa')+' R = L₁ + L₂ = '+num(R),bx+R*k*0.72+8,by-R*k*0.72,{a:'left',s:12});
  g.hatch(cc=>cc.rect(bx-30,by+8,60,12),6); g.line(bx-30,by+8,bx+30,by+8,'thick'); g.poly([[bx,by],[bx-12,by+8],[bx+12,by+8]],'thick',true);
  const a1=-PI/3, a2=a1+50*PI/180, j=[bx+L1*k*Math.cos(a1),by+L1*k*Math.sin(a1)], e=[j[0]+L2*k*Math.cos(a2),j[1]+L2*k*Math.sin(a2)];
  g.line(bx,by,j[0],j[1],'thick'); g.line(j[0],j[1],e[0],e[1],'thick'); [[bx,by],j].forEach(q=>{ g.c.fillStyle='#fff'; g.c.beginPath(); g.c.arc(q[0],q[1],6,0,2*PI); g.c.fill(); g.circle(q[0],q[1],6,'thick'); });
  const ux=Math.cos(a2), uy=Math.sin(a2); g.line(e[0],e[1],e[0]+ux*12-uy*10,e[1]+uy*12+ux*10,'thick'); g.line(e[0],e[1],e[0]+ux*12+uy*10,e[1]+uy*12-ux*10,'thick');
  g.dim(bx,by,j[0],j[1],-24,'L₁ = '+num(L1)); g.dim(j[0],j[1],e[0],e[1],-24,'L₂ = '+num(L2));
  return {mat:t('Thanh nhôm, servo'),scale:f.s,notes:[t('Khớp vai')+': '+t(OPT('arm','sv',p.sv))+'.',t('Khối lượng vật gắp thiết kế')+': '+p.m+' g.',t('Kích thước khâu tính giữa hai tâm khớp quay.')]}; };
D.pulley=(g,o)=>{ const p=o.p, d1=p.d1, d2=p.d2, A=AREA, gap=Math.max(d1,d2)*0.6+20, a=d1/2+d2/2+gap, f=fit(a+d1/2+d2/2,Math.max(d1,d2),A.w*0.6,A.h*0.6), k=f.k;
  const cy=A.y+A.h*0.45, x1=A.x+A.w*0.38-a*k/2, x2=x1+a*k, r1=d1*k/2, r2=d2*k/2;
  g.text(t('Hình chiếu đứng (vẽ quy ước bộ truyền đai dẹt)'),(x1+x2)/2,A.y+20,{w:700});
  [[x1,r1],[x2,r2]].forEach(q=>{ g.circle(q[0],cy,q[1]); g.center(q[0]-q[1]-12,cy,q[0]+q[1]+12,cy); g.center(q[0],cy-q[1]-12,q[0],cy+q[1]+12); g.circle(q[0],cy,Math.max(2,q[1]*0.18),'thick'); });
  const ph=Math.asin((r2-r1)/(x2-x1)); [1,-1].forEach(sg=>{ const nx=-Math.sin(ph)*sg, ny=Math.cos(ph)*sg; g.line(x1-nx*r1*1,cy-ny*r1,x2-nx*r2,cy-ny*r2,'thick'); });
  g.dia(x1,cy,r1,-3*PI/4,'Ø'+num(d1)); g.dia(x2,cy,r2,-PI/4,'Ø'+num(d2)); g.text(t('Bánh dẫn'),x1,cy+r1+30,{s:12}); g.text(t('Bánh bị dẫn'),x2,cy+r2+30,{s:12});
  return {mat:t('Nhựa hoặc gỗ, dây đai cao su'),scale:f.s,notes:[t('Tỉ số truyền')+' i = d₂/d₁ = '+num(d2/d1,2)+'.',t('Khoảng cách hai trục chọn theo khung máy; hình vẽ chỉ minh họa, không ghi kích thước.'),t('Hai trục song song; dây đai căng vừa, không trượt.')]}; };
D.wind=(g,o)=>{ const p=o.p, r=p.r*10, nb=+p.nb, A=AREA, f=fit(2*r,2*r,A.w*0.48,A.h*0.78), k=f.k, cx=A.x+A.w*0.33, cy=A.y+A.h*0.5, R=r*k, hub=Math.max(6,R*0.08);
  g.text(t('Hình chiếu đứng'),cx,A.y+18,{w:700}); g.center(cx-R-14,cy,cx+R+14,cy); g.center(cx,cy-R-14,cx,cy+R+14);
  for(let i=0;i<nb;i++){ const a=-PI/2+i*2*PI/nb, ux=Math.cos(a), uy=Math.sin(a), vx=-uy, vy=ux, wr=R*0.11, wt=R*0.06;
    g.poly([[cx+ux*hub+vx*wt,cy+uy*hub+vy*wt],[cx+ux*R*0.35+vx*wr,cy+uy*R*0.35+vy*wr],[cx+ux*R+vx*wt*0.6,cy+uy*R+vy*wt*0.6],[cx+ux*R-vx*wt*0.6,cy+uy*R-vy*wt*0.6],[cx+ux*hub-vx*wt,cy+uy*hub-vy*wt]],'thick',true); }
  g.circle(cx,cy,hub,'thick'); g.arc(cx,cy,R,0,2*PI,'center');
  g.rad(cx,cy,R,PI/2-PI/nb+(nb%2?0:PI/nb),'R'+num(r)); if(nb>1) g.ang(cx,cy,R*0.55,-PI/2,-PI/2+2*PI/nb,num(360/nb)+'°');
  /* tiết diện cánh và góc đặt cánh */
  const sx=A.x+A.w*0.8, sy=A.y+A.h*0.5, bl=220, pa=p.pitch*PI/180;
  g.text(t('Tiết diện cánh (không theo tỉ lệ)'),sx,sy-110,{w:700}); g.line(sx-125,sy,sx+125,sy,'center'); g.text(t('mặt phẳng quay'),sx-120,sy-6,{a:'left',s:11.5});
  g.poly([[sx-bl/2*Math.cos(pa),sy+bl/2*Math.sin(pa)],[sx+bl/2*Math.cos(pa),sy-bl/2*Math.sin(pa)]],'thick'); if(p.pitch>0) g.ang(sx,sy,80,-pa,0,num(p.pitch)+'°');
  return {mat:t('Cánh nhựa, máy phát mini'),scale:f.s,notes:[t('Số cánh')+': '+nb+', '+t('chia đều')+' '+num(360/nb)+'°.',t('Bán kính quét tính từ tâm trục tới đầu cánh.'),t('Góc đặt cánh đo giữa dây cung cánh và mặt phẳng quay.'),t('Hình dạng cánh vẽ minh họa; bề rộng cánh do nhóm chọn.')]}; };
function MPKR(sd){ return window.MPK&&MPK.rng?MPK.rng(sd):(()=>{ let s=sd; return ()=>{ s=(s*16807)%2147483647; return s/2147483647; }; })(); }

/* ---- vẽ, hộp thoại, tải, chụp vào NoteMath ---- */
function render(cv,o){ const dpr=Math.min(2,window.devicePixelRatio||1); cv.width=W*dpr; cv.height=H*dpr; const c=cv.getContext('2d'); c.setTransform(dpr,0,0,dpr,0,0);
  c.fillStyle='#fff'; c.fillRect(0,0,W,H); const g=G(c); let info;
  c.save(); try{ info=D[o.t](g,o); } finally { c.restore(); }
  info.title=t(T[o.t].n); frame(g,o,info); return info; }
function draw(o){ const cv=document.createElement('canvas'); const info=render(cv,o); return {cv:cv,info:info}; }
let dlg=null;
function close(){ if(dlg){ dlg.remove(); dlg=null; } }
function save(cv,name){ cv.toBlob(blob=>{ const fb=()=>{ const u=URL.createObjectURL(blob), a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); toast(t('Đã tạo')+' '+name); };
  cap('downloads').then(dl=>{ if(dl) return dl.save({filename:name,data:blob}).then(()=>toast(t('Đã tạo')+' '+name)).catch(er=>{ if(!er||er.code!=='declined') toast(t('Không lưu được tệp: ')+((er&&er.message)||er)); }); fb(); }).catch(fb); },'image/png'); }
function open(o){ if(!o||!D[o.t]) return; close(); const r=draw(o), e=esc;
  dlg=document.createElement('div'); dlg.className='lrep-scrim'; dlg.innerHTML='<div class="lrep bpdlg" role="dialog" aria-modal="true" aria-labelledby="bpT"><div class="lrep-h"><b id="bpT">'+e(t('Bản vẽ kĩ thuật'))+': '+e(t(T[o.t].n))+'</b><button class="btn sm" data-x>'+e(t('Đóng'))+'</button></div>'
   +'<div class="bpwrap"></div><p class="hint" style="margin:0">'+e(t('Kích thước ghi bằng mm, tính từ thông số đang đặt. Đổi thông số rồi mở lại để có bản vẽ mới. Học sinh ghi tên, lớp vào khung tên khi in.'))+'</p>'
   +'<div class="row lrep-b"><button class="btn pri" data-dl>'+e(t('Tải bản vẽ (PNG)'))+'</button>'+(window.NOTEMATH&&NOTEMATH.insertImage?'<button class="btn go" data-nm>'+e(t('Chụp vào NoteMath'))+'</button>':'')+'</div></div>';
  r.cv.className='bpcv'; r.cv.setAttribute('aria-label',t('Bản vẽ kĩ thuật')+': '+t(T[o.t].n)); dlg.querySelector('.bpwrap').appendChild(r.cv); document.body.appendChild(dlg);
  const slug=String(T[o.t].n).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase();
  dlg.addEventListener('click',ev=>{ if(ev.target===dlg||ev.target.closest('[data-x]')) close(); else if(ev.target.closest('[data-dl]')) save(r.cv,'ban-ve-'+slug+'.png');
    else if(ev.target.closest('[data-nm]')){ try{ NOTEMATH.insertImage(r.cv.toDataURL('image/png'),{w:640,h:Math.round(640*H/W),source:{app:'stem',title:T[o.t].n}}); toast(t('Đã chụp vào NoteMath.')); }catch(er){ PHS.err('stem',er,'chụp bản vẽ'); } } });
  dlg.addEventListener('keydown',ev=>{ if(ev.key==='Escape') close(); }); dlg.querySelector('[data-x]').focus(); }
Object.keys(D).forEach(k=>{ if(T[k]) T[k].blueprint=true; });
window.BLUEPRINT={open:open, close:close, draw:draw, has:k=>!!D[k], fit:fit};
})();
