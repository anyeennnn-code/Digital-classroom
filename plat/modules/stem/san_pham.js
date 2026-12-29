/* ===== Thí nghiệm STEM: vẽ lại sản phẩm học sinh tự thiết kế và máy gia công (giai đoạn 5, đợt 5 – phần 2) =====
   Hình của nhóm này thay đổi theo kết quả mô phỏng (nhiệt độ, công suất, số kẹp, độ đục…), nên giữ nguyên hàm draw cũ và vẽ thêm
   hai lớp: lớp nền phía sau (đế, giá, trụ, ray quang học, tấm mica gá chi tiết) và lớp chi tiết phía trước (vân vật liệu của vách,
   mặt kính, nắp chai, cổ bình, nút dừng khẩn cấp, buồng che chắn). Vật liệu theo Thông tư 86/2026 (Phụ lục 2 mục 16): xốp kĩ thuật,
   gỗ công nghiệp mỏng, mica mỏng, foam; máy gia công có cơ cấu che chắn và nút dừng khẩn cấp; máy cắt laser buồng kín, không gia công PVC
   (Phụ lục 2 mục 12–14, Phụ lục 3 mục 15–18). Khối màu đặc trong b_stem.js có chuyển sắc, vệt sáng (hàm rr). */
(function(){
if(!window.ART||!window.STEMX) return;
const T=STEMX.T, A=ART, PI=Math.PI, D2R=PI/180;
const wrap=(k,pre,post)=>{ const t=T[k]; if(!t||t.__sp) return; const old=t.draw; t.__sp=1; t.draw=function(c,o,s){ if(pre){ c.save(); pre(c,o,s); c.restore(); } old.call(this,c,o,s); if(post){ c.save(); post(c,o,s); c.restore(); } }; };
const rrp=(c,x,y,w,h,r)=>A.rr(c,x,y,w,h,r);
/* hạt giả ngẫu nhiên cố định (vân vật liệu không nhấp nháy giữa các khung hình) */
const rnd=seed=>()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
/* vân vật liệu trong vùng đã clip */
function tex(c,kind,x,y,w,h){ const r=rnd(7+Math.round(w*3+h));
  if(kind==='foam'){ c.fillStyle='rgba(120,120,110,.18)'; for(let i=0;i<w*h/90;i++){ c.beginPath(); c.arc(x+r()*w,y+r()*h,0.6+r()*1.1,0,7); c.fill(); } }
  else if(kind==='carton'){ c.strokeStyle='rgba(90,60,25,.22)'; c.lineWidth=1; for(let xx=x+2;xx<x+w;xx+=4){ c.beginPath(); c.moveTo(xx,y); c.lineTo(xx,y+h); c.stroke(); } }
  else if(kind==='wood'){ c.strokeStyle='rgba(80,45,15,.25)'; c.lineWidth=0.9; for(let yy=y+3;yy<y+h;yy+=4+r()*3){ c.beginPath(); c.moveTo(x,yy); for(let xx=x;xx<=x+w;xx+=12) c.lineTo(xx,yy+Math.sin(xx*0.08+yy)*1.4); c.stroke(); } }
  else if(kind==='felt'){ c.strokeStyle='rgba(255,255,255,.14)'; c.lineWidth=0.8; for(let i=-h;i<w;i+=5){ c.beginPath(); c.moveTo(x+i,y); c.lineTo(x+i+h,y+h); c.stroke(); c.beginPath(); c.moveTo(x+i+h,y); c.lineTo(x+i,y+h); c.stroke(); } }
  else if(kind==='rubber'){ c.fillStyle='rgba(255,255,255,.07)'; for(let i=0;i<w*h/70;i++){ c.fillRect(x+r()*w,y+r()*h,1.2,1.2); } }
  else if(kind==='metal'||kind==='plastic'){ const g=c.createLinearGradient(x,y,x+w,y+h); g.addColorStop(0,'rgba(255,255,255,.35)'); g.addColorStop(0.45,'rgba(255,255,255,0)'); g.addColorStop(0.55,'rgba(255,255,255,.12)'); g.addColorStop(1,'rgba(0,0,0,.12)'); c.fillStyle=g; c.fillRect(x,y,w,h); } }
STEMX.tex=tex;
/* vách hộp: chỉ phần giữa khung ngoài và lòng trong */
function wall(c,ox,oy,ow,oh,dd,kind){ c.save(); c.beginPath(); c.rect(ox,oy,ow,oh); c.rect(ox+dd,oy+dd,ow-2*dd,oh-2*dd); c.clip('evenodd'); tex(c,kind,ox,oy,ow,oh); c.restore();
  c.strokeStyle='rgba(0,0,0,.25)'; c.lineWidth=0.8; [[ox,oy,ox+dd,oy+dd],[ox+ow,oy,ox+ow-dd,oy+dd],[ox,oy+oh,ox+dd,oy+oh-dd],[ox+ow,oy+oh,ox+ow-dd,oy+oh-dd]].forEach(l=>{ c.beginPath(); c.moveTo(l[0],l[1]); c.lineTo(l[2],l[3]); c.stroke(); }); }
const glassStreak=(c,x,y,w,h)=>{ const g=c.createLinearGradient(x,y,x+w,y); g.addColorStop(0,'rgba(255,255,255,0)'); g.addColorStop(0.5,'rgba(255,255,255,.45)'); g.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle=g; rrp(c,x,y,w,h,w/2); c.fill(); };
const estop=(c,x,y)=>{ c.fillStyle='#F2C230'; c.beginPath(); c.arc(x,y,9,0,7); c.fill(); c.strokeStyle='#7A5A10'; c.lineWidth=0.8; c.stroke(); const g=c.createRadialGradient(x-2,y-2,1,x,y,6.5); g.addColorStop(0,'#FF7A6E'); g.addColorStop(1,'#B3261E'); c.fillStyle=g; c.beginPath(); c.arc(x,y,6.5,0,7); c.fill(); };
const screws=(c,x,y,w,h)=>{ [[x+6,y+6],[x+w-6,y+6],[x+6,y+h-6],[x+w-6,y+h-6]].forEach(p=>{ const g=c.createRadialGradient(p[0]-1,p[1]-1,0.5,p[0],p[1],3); g.addColorStop(0,'#F2F4F6'); g.addColorStop(1,'#7D858F'); c.fillStyle=g; c.beginPath(); c.arc(p[0],p[1],3,0,7); c.fill(); c.strokeStyle='#5A6068'; c.lineWidth=0.7; c.beginPath(); c.moveTo(p[0]-2,p[1]); c.lineTo(p[0]+2,p[1]); c.stroke(); }); };
/* tấm mica gá chi tiết cơ khí (TT86 PL2 mục 15: thanh định hình, ke góc, ốc vít tạo khung theo mô-đun) */
const plate=(c,w,h)=>{ c.fillStyle='rgba(205,228,245,.22)'; c.strokeStyle='rgba(90,130,170,.55)'; c.lineWidth=1.2; rrp(c,-w/2+3,-h/2+3,w-6,h-6,6); c.fill(); c.stroke(); screws(c,-w/2+3,-h/2+3,w-6,h-6); };
const MATK={xop:'foam',carton:'carton',go:'wood',mdf:'wood',ni:'felt',nhua:'plastic',nhom:'metal',caosu:'rubber'};

/* hộp giữ nhiệt: vân vật liệu vách, nắp, que nhiệt kế */
wrap('tbox',null,function(c,o){ const dd=Math.max(4,o.p.d*0.6), k=o.p.col==='den'||o.p.col==='bac'?'plastic':(MATK[o.p.mat]||'plastic'); wall(c,-70,-55,140,115,dd,k);
  if(o.p.lid){ c.save(); rrp(c,-76,-66,152,12,4); c.clip(); tex(c,k,-76,-66,152,12); c.restore(); }
  if(!o.icon){ A.metal(c,46,o.p.lid?-74:-60,4,52,true); c.fillStyle='#2B2F35'; A.rr(c,43,o.p.lid?-82:-68,10,10,2); c.fill(); } });
/* hộp cách âm */
wrap('sbox',null,function(c,o){ wall(c,-70,-60,140,120,Math.max(4,o.p.d*1.2),MATK[o.p.mat]||'plastic'); });
/* tủ ấp trứng: vân vách, ô kính quan sát */
wrap('incub',null,function(c,o){ wall(c,-90,-70,180,140,16,o.p.ins==='carton'?'carton':'foam'); c.save(); c.globalAlpha=0.55; glassStreak(c,-60,-50,18,100); c.restore(); c.strokeStyle='rgba(120,140,160,.55)'; c.lineWidth=1.2; A.rr(c,-74,-54,148,108,6); c.stroke(); });
/* tấm pin mặt trời: khung nhôm, mặt kính, giá đỡ */
wrap('solar',function(c){ A.metal(c,-58,78,56,7,false); c.fillStyle='#5B6A82'; c.fillRect(-33,40,6,40); },function(c,o){ c.translate(-30,40); c.rotate(-o.p.beta*D2R); const g=c.createLinearGradient(-70,-12,70,0); g.addColorStop(0,'rgba(255,255,255,.28)'); g.addColorStop(0.4,'rgba(255,255,255,0)'); g.addColorStop(1,'rgba(255,255,255,.12)'); c.fillStyle=g; c.fillRect(-70,-12,140,12); c.strokeStyle='#C9CED6'; c.lineWidth=1.6; c.strokeRect(-70,-12,140,12); });
/* tua-bin gió: trụ thon, đế bê tông, vỏ máy phát */
wrap('wind',function(c){ c.fillStyle='#9AA3AD'; A.rr(c,-28,92,56,10,2); c.fill(); const g=c.createLinearGradient(-6,0,6,0); g.addColorStop(0,'#B5BCC4'); g.addColorStop(0.5,'#EEF1F4'); g.addColorStop(1,'#8C949E'); c.fillStyle=g; c.beginPath(); c.moveTo(-6,95); c.lineTo(-3,-28); c.lineTo(3,-28); c.lineTo(6,95); c.closePath(); c.fill(); c.fillStyle='#D9DEE4'; A.rr(c,-3,-37,26,14,6); c.fill(); c.strokeStyle='#8C949E'; c.lineWidth=0.8; c.stroke(); },null);
/* cần cẩu nam châm điện: giá gỗ, đầu đinh, dây dẫn */
wrap('emag',function(c){ c.fillStyle='#B98A57'; A.rr(c,-62,84,124,10,2); c.fill(); tex(c,'wood',-62,84,124,10); c.fillStyle='#8A6E4B'; c.fillRect(44,-74,8,160); c.fillRect(-4,-74,56,7); },function(c){ c.fillStyle='#9AA3AD'; c.beginPath(); c.ellipse(0,-62,13,4,0,0,7); c.fill(); c.strokeStyle='#C0392B'; c.lineWidth=1.6; c.beginPath(); c.moveTo(14,-48); c.quadraticCurveTo(30,-40,44,-30); c.stroke(); c.strokeStyle='#2B2F35'; c.beginPath(); c.moveTo(14,24); c.quadraticCurveTo(30,20,44,10); c.stroke(); });
/* bộ lọc nước: chai nhựa cắt đáy úp ngược, cổ chai, vệt sáng */
wrap('wfilter',null,function(c){ c.fillStyle='rgba(205,228,245,.55)'; c.strokeStyle='rgba(60,90,120,.8)'; c.lineWidth=1.2; c.beginPath(); c.moveTo(-40,80); c.quadraticCurveTo(-40,88,-10,90); c.lineTo(10,90); c.quadraticCurveTo(40,88,40,80); c.stroke(); c.fillStyle='#2F6FE4'; A.rr(c,-9,86,18,6,2); c.fill(); glassStreak(c,-34,-88,8,160); c.strokeStyle='rgba(60,90,120,.35)'; c.lineWidth=1; c.beginPath(); c.moveTo(-40,-95); c.lineTo(40,-95); c.stroke(); });
/* bình sinh học kín: vệt sáng thủy tinh, ren nắp */
wrap('chamber',null,function(c){ glassStreak(c,-46,-46,9,112); c.strokeStyle='rgba(60,90,120,.5)'; c.lineWidth=1; for(let i=0;i<3;i++){ c.beginPath(); c.moveTo(-40,-64+i*4); c.lineTo(40,-62+i*4); c.stroke(); } });
/* máng nghiêng: thước đo góc ở chân máng */
wrap('ramp',null,function(c,o){ const ang=Math.min(o.p.ang*1.6,30)*D2R; c.translate(-130,30); c.strokeStyle='rgba(90,100,115,.8)'; c.lineWidth=1; c.beginPath(); c.arc(0,0,34,0,ang); c.stroke(); for(let a=0;a<=30;a+=5){ const r=a%10?31:28; c.beginPath(); c.moveTo(Math.cos(a*D2R*1)*r,Math.sin(a*D2R)*r); c.lineTo(Math.cos(a*D2R)*34,Math.sin(a*D2R)*34); c.stroke(); } });
/* cân lò xo: giá treo, móc */
wrap('spring',function(c){ c.fillStyle='#6D757F'; c.fillRect(-52,-105,5,212); A.metal(c,-62,104,40,7,false); },function(c){ c.strokeStyle='#5A6068'; c.lineWidth=1.6; c.beginPath(); c.arc(0,-99,3,0,PI*2); c.stroke(); });
/* bảng mạch cắm: hai đường nguồn đỏ / xanh, rãnh giữa */
const rails=(c,w,h)=>{ [[-h/2+5,'#D9482B'],[-h/2+9,'#2F6FE4'],[h/2-9,'#D9482B'],[h/2-5,'#2F6FE4']].forEach(r=>{ c.strokeStyle=r[1]; c.globalAlpha=0.7; c.lineWidth=1.2; c.beginPath(); c.moveTo(-w/2+8,r[0]); c.lineTo(w/2-8,r[0]); c.stroke(); }); c.globalAlpha=1; };
['ledc','ecirc'].forEach(k=>wrap(k,null,c=>rails(c,220,120))); wrap('rcnet',null,c=>rails(c,170,90));
/* kính hiển vi kiểm tra vật liệu: vòng thị kính kim loại, tối dần ở mép */
wrap('scope',null,function(c){ const g=c.createRadialGradient(0,0,80,0,0,110); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,.25)'); c.fillStyle=g; c.beginPath(); c.arc(0,0,108,0,7); c.fill(); const m=c.createLinearGradient(-118,-118,118,118); m.addColorStop(0,'#E6EAEE'); m.addColorStop(0.5,'#8C949E'); m.addColorStop(1,'#D0D5DB'); c.strokeStyle=m; c.lineWidth=5; c.beginPath(); c.arc(0,0,116,0,7); c.stroke(); });
/* kính lúp / máy quang phổ: ray quang học có chân đế */
wrap('lens',function(c){ A.metal(c,-148,24,296,6,false); [-140,140].forEach(x=>{ c.fillStyle='#5A6068'; c.fillRect(x-3,30,6,12); }); },null);
wrap('grating',function(c){ A.metal(c,-168,30,330,6,false); [-160,154].forEach(x=>{ c.fillStyle='#5A6068'; c.fillRect(x-3,36,6,12); }); },null);
/* chi tiết cơ khí gá trên tấm mica có ốc vít */
['gear','pulley','lscrew','winch'].forEach(k=>wrap(k,function(c){ plate(c,T[k].w,T[k].h); },null));
/* thước cặp: thép không gỉ (vệt sáng kim loại trên thân và mỏ) */
wrap('caliper',null,function(c){ const sheen=(x,y,w,h)=>{ const g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,'rgba(255,255,255,.55)'); g.addColorStop(0.5,'rgba(255,255,255,0)'); g.addColorStop(1,'rgba(0,0,0,.18)'); c.fillStyle=g; c.fillRect(x,y,w,h); }; sheen(-110,-20,220,14); sheen(-110,-20,12,60); sheen(-20,-20,12,60); c.fillStyle='#7D858F'; c.beginPath(); c.arc(-14,46,5,0,7); c.fill(); });
/* máy in 3D: buồng che chắn, nút dừng khẩn cấp */
wrap('print3d',null,function(c){ c.fillStyle='rgba(190,215,240,.10)'; c.fillRect(-87,-73,174,135); glassStreak(c,52,-70,10,128); estop(c,76,74); });
/* máy cắt laser: buồng kín có khóa liên động, nút dừng, nhãn không gia công PVC */
wrap('laser',null,function(c,o){ glassStreak(c,50,-54,10,98); estop(c,92,-58); c.fillStyle='#F2C230'; A.rr(c,-98,54,84,12,2); c.fill(); txt(c,I18N.t('Không gia công PVC'),-56,60.5,{s:6.5,w:700,c:'#3A2A00'}); c.fillStyle='#3FD16B'; c.beginPath(); c.arc(70,-58,3,0,7); c.fill(); });
/* máy CNC: cửa che chắn, nút dừng */
wrap('cnc',null,function(c){ c.fillStyle='rgba(190,215,240,.10)'; c.fillRect(-97,-77,194,154); glassStreak(c,56,-74,10,148); estop(c,86,66); });
/* máy khoan bàn: tấm che mũi khoan, nút dừng */
wrap('drill',null,function(c){ c.fillStyle='rgba(190,215,240,.30)'; c.strokeStyle='rgba(90,130,170,.7)'; c.lineWidth=1; A.rr(c,-18,-40,36,32,5); c.fill(); c.stroke(); estop(c,42,-75); });
const txt=(c,t,x,y,o)=>{ o=o||{}; c.save(); c.fillStyle=o.c||'#20242A'; c.font=(o.w||600)+' '+(o.s||9)+'px '+css(o.f||'--f-body'); c.textAlign='center'; c.textBaseline='middle'; c.fillText(t,x,y); c.restore(); };

/* ---------- 8 hình còn lại: vẽ mới hoàn toàn (giữ hình học, trạng thái mô phỏng) ---------- */
const X=STEMX, vnf=(v,d)=>vn(v,d);
const re=(k,f)=>{ if(T[k]){ T[k].draw=f; T[k].__sp=1; } };
/* bánh xe chủ động trên mặt dốc */
re('wheel',function(c,o,s){ const R=o.p.D*0.4+8, sl=Math.sin(o.p.slope*D2R)*30, y0=R+8;
  c.save(); c.beginPath(); c.moveTo(-70,y0+sl); c.lineTo(70,y0-sl); c.lineTo(70,y0-sl+10); c.lineTo(-70,y0+sl+10); c.closePath(); c.fillStyle='#B98A57'; c.fill(); c.clip(); tex(c,'wood',-70,y0-40,140,80); c.restore();
  c.strokeStyle='#7A5A2E'; c.lineWidth=1.2; c.beginPath(); c.moveTo(-70,y0+sl); c.lineTo(70,y0-sl); c.stroke();
  c.save(); c.rotate(X.angOf(s,o)); const g=c.createRadialGradient(-R*0.3,-R*0.3,R*0.2,0,0,R); g.addColorStop(0,'#4A4E54'); g.addColorStop(1,'#16181B'); c.fillStyle=g; c.beginPath(); c.arc(0,0,R,0,7); c.fill();
  c.fillStyle='#2E3238'; for(let i=0;i<18;i++){ const a=i/18*2*PI; c.save(); c.rotate(a); c.fillRect(R-3,-1.6,3,3.2); c.restore(); }
  const m=c.createLinearGradient(-R*0.6,-R*0.6,R*0.6,R*0.6); m.addColorStop(0,'#F7D774'); m.addColorStop(1,'#C9961F'); c.fillStyle=m; c.beginPath(); c.arc(0,0,R*0.6,0,7); c.fill();
  c.strokeStyle='#8A6512'; c.lineWidth=2.4; for(let i=0;i<5;i++){ c.beginPath(); c.moveTo(Math.cos(i*2*PI/5)*R*0.18,Math.sin(i*2*PI/5)*R*0.18); c.lineTo(R*0.56*Math.cos(i*2*PI/5),R*0.56*Math.sin(i*2*PI/5)); c.stroke(); }
  A.metal(c,-R*0.18,-R*0.18,R*0.36,R*0.36,true); c.fillStyle='#2B2F35'; c.beginPath(); c.arc(0,0,R*0.07+1,0,7); c.fill(); c.restore();
  const r=s&&s.x.mech_ck&&s.x.mech_ck[o.id]; if(!o.icon&&r&&r.v!=null) txt(c,vnf(r.v,2)+' m/s',0,-R-9,{s:11,w:700,c:css('--ink')}); });
/* dầm, cầu chịu tải */
re('beam',function(c,o){ const r=X.beamOp(o), L=280, defl=Math.max(0,Math.min(60,r.d/(o.p.L/1000)*L*3)), lw=Math.max(4,Math.min(16,(o.p.mat==='nhom'?20:o.p.h*o.p.n)/2)), dd=o.p.kind==='dd';
  const MC={que:'#D8B27A',thong:'#C9965A',mdf:'#A97C50',mica:'#BFD8EC',nhom:'#AEB6BF',xop:'#F1F0EA'}[o.p.mat]||'#B98A57';
  if(dd){ [-L/2,L/2].forEach(x=>{ const g=c.createLinearGradient(x-12,0,x+12,0); g.addColorStop(0,'#6D757F'); g.addColorStop(0.5,'#C9CED6'); g.addColorStop(1,'#5A6068'); c.fillStyle=g; c.beginPath(); c.moveTo(x,10); c.lineTo(x-13,32); c.lineTo(x+13,32); c.closePath(); c.fill(); }); c.fillStyle='#8C949E'; c.fillRect(-L/2-30,32,L+60,5); c.strokeStyle='rgba(60,60,60,.45)'; c.lineWidth=1; for(let x=-L/2-30;x<L/2+30;x+=8){ c.beginPath(); c.moveTo(x,37); c.lineTo(x-6,44); c.stroke(); } }
  else { c.fillStyle='#B8BEC6'; c.fillRect(-L/2-22,-46,22,92); c.strokeStyle='rgba(80,80,80,.45)'; c.lineWidth=1; for(let y=-46;y<46;y+=10){ c.beginPath(); c.moveTo(-L/2-22,y); c.lineTo(-L/2,y); c.stroke(); for(let x=-L/2-22+((y/10)%2?5:0);x<-L/2;x+=11){ c.beginPath(); c.moveTo(x,y); c.lineTo(x,y+10); c.stroke(); } } }
  const pts=[]; for(let i=0;i<=40;i++){ const u=i/40; pts.push([-L/2+u*L, dd?defl*Math.sin(PI*u):defl*u*u*(3-u)/2]); }
  c.lineCap='butt'; c.lineJoin='round'; c.strokeStyle=r.fail?'#B3261E':MC; c.lineWidth=lw; c.beginPath(); pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.stroke();
  c.strokeStyle='rgba(255,255,255,.45)'; c.lineWidth=1; c.beginPath(); pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]-lw/2+1):c.moveTo(p[0],p[1]-lw/2+1)); c.stroke();
  c.strokeStyle='rgba(0,0,0,.28)'; c.beginPath(); pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]+lw/2-1):c.moveTo(p[0],p[1]+lw/2-1)); c.stroke();
  if(r.fail){ const p=dd?pts[20]:pts[1]; c.strokeStyle='#1B1B1B'; c.lineWidth=1.4; c.beginPath(); c.moveTo(p[0]-3,p[1]-lw/2); c.lineTo(p[0]+2,p[1]); c.lineTo(p[0]-2,p[1]+lw/2); c.stroke(); }
  if(o.p.load>0){ const lx=dd?0:L/2, ly=defl-lw/2; c.strokeStyle='#5A6068'; c.lineWidth=1.4; c.beginPath(); c.moveTo(lx,ly); c.lineTo(lx,ly-6); c.stroke(); const g=c.createLinearGradient(lx-16,0,lx+16,0); g.addColorStop(0,'#5A6068'); g.addColorStop(0.45,'#C9CED6'); g.addColorStop(1,'#4A5058'); c.fillStyle=g; c.beginPath(); c.moveTo(lx-12,ly-32); c.lineTo(lx+12,ly-32); c.lineTo(lx+16,ly-6); c.lineTo(lx-16,ly-6); c.closePath(); c.fill(); txt(c,vnf(o.p.load,1)+' kg',lx,ly-18,{s:8.5,w:700,c:'#14181D'}); }
  if(!o.icon) txt(c,I18N.t('võng')+' '+vnf(r.d*1000,1)+' mm · '+I18N.t('an toàn')+' ×'+vnf(r.SF,1),0,64,{s:11,w:600,c:r.fail?'#B3261E':css('--ink')}); });
/* hộp dụng cụ cầm tay (TT86 PL2 mục 11: cưa, búa, kìm, cờ lê, tua vít…) */
re('handtool',function(c){ c.fillStyle='#E8B32A'; A.rr(c,-46,-44,10,36,2); c.fill(); c.fillStyle='#C0392B'; A.rr(c,-49,-50,16,10,2); c.fill();
  A.metal(c,-26,-50,8,36,true); c.fillStyle='#2F6FE4'; A.rr(c,-27,-22,10,14,2); c.fill();
  c.save(); c.translate(18,-36); c.rotate(-0.5); A.metal(c,-4,-14,8,26,true); c.strokeStyle='#8C949E'; c.lineWidth=3; c.beginPath(); c.arc(0,-16,6,0.4,PI*2-0.4); c.stroke(); c.restore();
  c.save(); c.translate(48,-34); c.rotate(0.35); c.fillStyle='#2B2F35'; A.rr(c,-14,-5,28,10,3); c.fill(); A.metal(c,-6,-18,12,14,true); c.restore();
  const g=c.createLinearGradient(0,-30,0,40); g.addColorStop(0,'#E9553F'); g.addColorStop(1,'#A8311F'); c.fillStyle=g; A.rr(c,-80,-30,160,70,8); c.fill(); c.strokeStyle='#7A2214'; c.lineWidth=1.2; c.stroke();
  c.fillStyle='rgba(0,0,0,.18)'; c.fillRect(-80,-12,160,3); [-52,52].forEach(x=>{ A.metal(c,x-8,-16,16,10,false); }); c.fillStyle='#2B2F35'; A.rr(c,-26,-40,52,10,5); c.fill(); });
/* bảng kê vật tư, chi phí: kẹp tài liệu */
re('bom',function(c){ c.fillStyle='#B98A57'; A.rr(c,-66,-58,132,118,6); c.fill(); tex(c,'wood',-66,-58,132,118); c.fillStyle='#FFFFFF'; A.rr(c,-58,-46,116,100,2); c.fill(); c.strokeStyle='rgba(0,0,0,.15)'; c.stroke();
  A.metal(c,-22,-62,44,16,false); c.fillStyle='#6D757F'; A.rr(c,-8,-66,16,6,2); c.fill();
  c.strokeStyle='rgba(60,80,110,.35)'; c.lineWidth=0.8; for(let i=0;i<7;i++){ c.beginPath(); c.moveTo(-52,-34+i*11); c.lineTo(52,-34+i*11); c.stroke(); } c.beginPath(); c.moveTo(18,-34); c.lineTo(18,32); c.stroke();
  c.fillStyle='#8C949E'; for(let i=0;i<6;i++){ c.fillRect(-48,-30+i*11,(i%3?40:52),3); c.fillRect(24,-30+i*11,22,3); }
  c.fillStyle='#2B2F35'; c.fillRect(-48,38,36,4); c.fillStyle='#1E9E6A'; c.fillRect(24,37,24,5); txt(c,'₫',40,24,{s:18,w:700,c:'#1E9E6A'}); });
/* tay gắp hai khâu (servo) */
re('arm',function(c,o,s){ const st=s&&s.x.arm_rb&&s.x.arm_rb[o.id]||{a1:-PI/3,a2:PI/2}, L1=o.p.L1*X.PX*1.2, L2=o.p.L2*X.PX*1.2, x1=L1*Math.cos(st.a1), y1=L1*Math.sin(st.a1), x2=x1+L2*Math.cos(st.a1+st.a2), y2=y1+L2*Math.sin(st.a1+st.a2);
  c.fillStyle='#2F3B4C'; A.rr(c,-34,40,68,10,3); c.fill(); const sv=c.createLinearGradient(0,18,0,44); sv.addColorStop(0,'#3F7FE8'); sv.addColorStop(1,'#1F4FA8'); c.fillStyle=sv; A.rr(c,-22,14,44,28,4); c.fill(); c.fillStyle='rgba(255,255,255,.75)'; c.font='700 6px '+css('--f-body'); c.textAlign='center'; c.fillText('SERVO',0,34);
  const link=(ax,ay,bx,by,w)=>{ const L=Math.hypot(bx-ax,by-ay), a=Math.atan2(by-ay,bx-ax); c.save(); c.translate(ax,ay); c.rotate(a); const g=c.createLinearGradient(0,-w/2,0,w/2); g.addColorStop(0,'#E6EAEE'); g.addColorStop(0.5,'#AEB6BF'); g.addColorStop(1,'#7D858F'); c.fillStyle=g; A.rr(c,-w/2,-w/2,L+w,w,w/2); c.fill(); c.strokeStyle='#5A6068'; c.lineWidth=0.8; c.stroke(); c.fillStyle='#4A5058'; for(let t=w;t<L-2;t+=9){ c.beginPath(); c.arc(t,0,1.4,0,7); c.fill(); } c.restore(); };
  link(0,20,x1,20+y1,10); link(x1,20+y1,x2,20+y2,8);
  [[0,20,7],[x1,20+y1,6]].forEach(p=>{ c.fillStyle='#F4F6F8'; c.beginPath(); c.arc(p[0],p[1],p[2],0,7); c.fill(); c.strokeStyle='#5A6068'; c.lineWidth=1; c.stroke(); c.fillStyle='#2B2F35'; c.beginPath(); c.arc(p[0],p[1],1.8,0,7); c.fill(); });
  const a=st.a1+st.a2; c.save(); c.translate(x2,20+y2); c.rotate(a); c.fillStyle='#2B2F35'; A.rr(c,-3,-9,8,18,2); c.fill(); c.strokeStyle='#2B2F35'; c.lineWidth=3; c.lineCap='round'; c.beginPath(); c.moveTo(4,-8); c.lineTo(12,-6); c.moveTo(4,8); c.lineTo(12,6); c.stroke(); c.lineCap='butt'; c.restore(); });
/* sa bàn đường đi: tấm bạt có vân, băng keo đen, vạch xuất phát ô cờ */
re('track',function(c,o){ c.fillStyle=o.icon?'#EEE':'#EDEAE0'; c.fillRect(-450,-250,900,500); if(!o.icon){ c.save(); c.beginPath(); c.rect(-450,-250,900,500); c.clip(); c.strokeStyle='rgba(120,110,90,.10)'; c.lineWidth=1; for(let x=-450;x<450;x+=6){ c.beginPath(); c.moveTo(x,-250); c.lineTo(x,250); c.stroke(); } c.restore(); c.strokeStyle='rgba(120,110,90,.35)'; c.strokeRect(-449,-249,898,498); }
  const P=X.trackPath({x:0,y:0,p:o.p}); c.lineJoin='round'; c.strokeStyle='#14161A'; c.lineWidth=o.icon?24:7; c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.closePath(); c.stroke();
  if(!o.icon){ c.strokeStyle='rgba(255,255,255,.18)'; c.lineWidth=1.2; c.stroke(); const p=P[0]; for(let i=0;i<8;i++){ c.fillStyle=i%2?'#14161A':'#FFFFFF'; c.fillRect(p[0]-4+(Math.floor(i/4))*4,p[1]-16+(i%4)*8,4,8); } txt(c,I18N.t('Xuất phát'),p[0],p[1]-24,{s:10,w:700,c:'#1E9E6A'}); } });
/* màn hình phần mềm: cửa sổ trình duyệt */
const win=(c,w,h,title)=>{ c.fillStyle='#FFFFFF'; A.rr(c,-w/2,-h/2,w,h,8); c.fill(); c.strokeStyle='#8C949E'; c.lineWidth=1.2; c.stroke(); c.fillStyle='#E9EDF2'; A.rr(c,-w/2,-h/2,w,16,8); c.fill(); c.fillRect(-w/2,-h/2+8,w,8); ['#FF5F57','#FEBC2E','#28C840'].forEach((col,i)=>{ c.fillStyle=col; c.beginPath(); c.arc(-w/2+10+i*9,-h/2+8,2.8,0,7); c.fill(); }); txt(c,title,10,-h/2+8,{s:7,w:600,c:'#4A5562'}); };
/* màn hình chỉ hiện số của lần chạy hiện tại, chưa chạy thì hiện “--” (L18); hình thu nhỏ trong kho không ghi số */
const nho=(L,n)=>{ const k=Math.max(1,Math.ceil(L.length/n)); return L.filter((x,i)=>i%k===0); };
re('dash',function(c,o,s){ win(c,180,120,I18N.t('Bảng điều khiển IoT')); const D=o.icon||!s?{k:[['--','°C',''],['--','%',''],['--','ppm','']],ser:[]}:X.dashData(s), m=D.k.length;
  D.k.forEach((g,i)=>{ const x=(i-(m-1)/2)*52; c.fillStyle='#F3F6FA'; A.rr(c,x-24,-40,48,36,4); c.fill(); c.strokeStyle='#D4DBE4'; c.lineWidth=0.8; c.stroke(); txt(c,g[0],x,-25,{s:11,w:700,c:'#1F4FA8'}); txt(c,I18N.t(g[1]),x,-12,{s:7,c:'#4A5562'}); });
  if(!m) txt(c,I18N.t('Chưa nối cảm biến'),0,-22,{s:9,c:'#4A5562'});
  c.strokeStyle='#9AA4B0'; c.lineWidth=0.8; c.beginPath(); c.moveTo(-64,2); c.lineTo(-64,42); c.lineTo(80,42); c.stroke(); txt(c,I18N.t('Thời gian (giờ)'),8,51,{s:7,c:'#4A5562'});
  if(m&&!o.icon){ c.save(); c.translate(-76,22); c.rotate(-Math.PI/2); txt(c,I18N.t(D.k[0][2])+' ('+D.k[0][1]+')',0,0,{s:D.k[0][2].length>14?4.6:6,c:'#4A5562'}); c.restore(); }
  const L=nho(D.ser,60); if(L.length>1){ const xs=L.map(p=>p[0]), ys=L.map(p=>p[1]), x0=xs[0], x1=xs[xs.length-1], y0=Math.min(...ys), y1=Math.max(...ys); c.strokeStyle='#2F6FE4'; c.lineWidth=1.6; c.beginPath(); L.forEach((p,i)=>{ const x=-62+(p[0]-x0)/((x1-x0)||1)*138, y=39-(p[1]-y0)/((y1-y0)||1)*32; i?c.lineTo(x,y):c.moveTo(x,y); }); c.stroke(); } });
re('aiplat',function(c,o,s){ win(c,170,120,I18N.t('Phân tích dữ liệu')); const D=o.icon||!s?null:X.apData(s,o);
  c.strokeStyle='#4A5562'; c.lineWidth=1; c.beginPath(); c.moveTo(-62,-36); c.lineTo(-62,42); c.lineTo(74,42); c.stroke(); c.strokeStyle='#E3E8EE'; for(let i=1;i<4;i++){ c.beginPath(); c.moveTo(-62,42-i*19); c.lineTo(74,42-i*19); c.stroke(); }
  if(!D) return; txt(c,I18N.t(D.xl),6,52,{s:7,c:'#4A5562'}); c.save(); c.translate(-74,4); c.rotate(-Math.PI/2); txt(c,I18N.t(D.yl),0,0,{s:7,c:'#4A5562'}); c.restore();
  if(!D.n){ txt(c,'--',6,4,{s:14,w:700,c:'#4A5562'}); return; }
  const x0=Math.min(...D.X), x1=Math.max(...D.X), y0=Math.min(...D.Y), y1=Math.max(...D.Y), px=x=>-58+(x-x0)/((x1-x0)||1)*128, py=y=>38-(y-y0)/((y1-y0)||1)*70;
  c.fillStyle='#2F6FE4'; nho(D.X.map((x,i)=>[x,D.Y[i]]),80).forEach(p=>{ c.beginPath(); c.arc(px(p[0]),py(p[1]),1.7,0,7); c.fill(); });
  const r=X.corr(D.X,D.Y); if(isFinite(r.r)){ c.save(); c.beginPath(); c.rect(-62,-36,136,78); c.clip(); c.strokeStyle='#D9482B'; c.lineWidth=1.6; c.beginPath(); c.moveTo(px(x0),py(r.a*x0+r.b)); c.lineTo(px(x1),py(r.a*x1+r.b)); c.stroke(); c.restore(); txt(c,'r = '+vn(r.r,2),50,-30,{s:7,w:700,c:'#B5341A'}); } });

/* dòng thông số theo TT86 (chỉ định hướng chủng loại, tính năng; không quy định số đo) */
const SPEC={tbox:'Vật liệu vách: xốp kĩ thuật, bìa, gỗ mỏng, vải nỉ, nhựa, nhôm',sbox:'Vật liệu vách: xốp, bìa, MDF, nhựa, cao su; lớp tiêu âm',incub:'Đèn sưởi, cảm biến nhiệt, điều khiển tự động',wfilter:'Chai nhựa tái chế; bông, than hoạt tính, cát, sỏi',print3d:'Đùn nhựa nhiệt dẻo; có che chắn bộ phận sinh nhiệt',laser:'Buồng kín, khóa liên động, nút dừng khẩn cấp; không gia công PVC',cnc:'Buồng che kín, khóa liên động, nút dừng khẩn cấp, hút bụi',drill:'Điều chỉnh tốc độ; che chắn, cữ chặn, nút dừng khẩn cấp',gear:'Chi tiết truyền động gá trên tấm mica',pulley:'Chi tiết truyền động gá trên tấm mica',lscrew:'Chi tiết truyền động gá trên tấm mica',winch:'Chi tiết truyền động gá trên tấm mica'};
Object.keys(SPEC).forEach(k=>{ if(T[k]&&!T[k].spec) T[k].spec=SPEC[k]; });
})();
