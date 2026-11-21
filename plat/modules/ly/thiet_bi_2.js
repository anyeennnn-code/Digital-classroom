/* ===== Vật lý: vẽ lại thiết bị đợt 2 (giai đoạn 5 – kế hoạch mục 5.4) =====
   Bóng đèn có đui, bầu thủy tinh và dây tóc (sáng theo công suất thật, đứt dây tóc khi quá công suất), biến trở con chạy
   (TT38 KHTN mục 21: loại 20 W – 2 A, dây điện trở Φ0,5 mm quấn trên lõi tròn dài 20 – 25 cm), công tắc cầu dao, hộp đèn laser
   (TT38 mục 24: điện áp 6 V một chiều, điểm sáng 1,2 – 1,5 mm), khối bán trụ thủy tinh, thước đo góc tròn (TT39 Vật lí mục 4:
   Φ180 mm, ĐCNN 1°; TT38 KHTN 7 mục 20: bản phẳng chia độ 0 – 180°), xi lanh kín (TT39 mục 18: vật liệu trong, thể tích ≤ 150 mL,
   có chia độ, pít-tông gắn trục có ren). Quy chuẩn hình ảnh: docs/thi-nghiem/QUY-CHUAN-HINH-ANH.md.
   Chỉ thay hàm draw và thêm dòng thông số; hình học (cực nối, kích thước, đường đi của tia sáng) giữ như cũ. */
(function(){
if(!window.ART||!window.PHYS) return;
const P=window.PHYS, T=P.T, A=ART, PI=Math.PI, D2R=PI/180;
const txt=(c,t,x,y,o)=>{ o=o||{}; c.save(); c.fillStyle=o.c||'#20242A'; c.font=(o.w||600)+' '+(o.s||9)+'px '+(o.f||css('--f-body')); c.textAlign=o.a||'center'; c.textBaseline='middle'; c.fillText(t,x,y); c.restore(); };
const upright=(c,o,fn)=>{ c.save(); c.rotate(-(o.rot||0)*PI/180); fn(); c.restore(); };
const lead=(c,x0,y0,x1,y1)=>{ c.save(); c.strokeStyle='#8A6A3A'; c.lineWidth=2.2; c.lineCap='round'; c.beginPath(); c.moveTo(x0,y0); c.lineTo(x1,y1); c.stroke(); c.restore(); };
const ink=()=>css('--ink');

/* ---- bóng đèn sợi đốt trên đế có đui ---- */
if(T.bulb){ T.bulb.spec='Bóng đèn sợi đốt trên đế có đui, định mức 3 – 12 V';
  T.bulb.draw=function(c,o){ const r=P.res(o), b=r&&!o.icon?Math.min(1.6,r.P/o.p.Pd):0, burn=r&&r.burn;
    lead(c,-50,0,-42,4); lead(c,50,0,42,4);
    A.casing(c,-46,-4,92,16,4,'dark'); A.post(c,-38,4,'red'); A.post(c,38,4,'black');
    A.metal(c,-9,-14,18,11); c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=0.6; for(let y=-12;y<-4;y+=2.2){ c.beginPath(); c.moveTo(-9,y); c.lineTo(9,y+1.2); c.stroke(); } /* đui xoáy */
    if(b>0.02){ const g=c.createRadialGradient(0,-28,2,0,-28,18+36*Math.min(1,b)); g.addColorStop(0,'rgba(255,226,120,'+Math.min(.9,.3+b*.6)+')'); g.addColorStop(1,'rgba(255,200,60,0)'); c.fillStyle=g; c.beginPath(); c.arc(0,-28,60,0,7); c.fill(); }
    A.glass(c,()=>{ c.beginPath(); c.moveTo(-6,-14); c.bezierCurveTo(-7,-20,-15,-22,-15,-30); c.arc(0,-30,15,PI,0); c.bezierCurveTo(15,-22,7,-20,6,-14); c.closePath(); },[-15,-45,30,31]);
    if(b>0.02){ c.fillStyle='rgba(255,236,170,'+Math.min(.7,.15+b*.45)+')'; c.beginPath(); c.arc(0,-30,13,0,7); c.fill(); }
    /* hai dây dẫn và dây tóc xoắn */
    c.strokeStyle='#7A7F86'; c.lineWidth=0.8; c.beginPath(); c.moveTo(-3,-14); c.lineTo(-5,-29); c.moveTo(3,-14); c.lineTo(5,-29); c.stroke();
    const fc=b>0.02?(b>0.6?'#FFF6C8':'#FFB347'):'#4A4A4A'; c.strokeStyle=fc; c.lineWidth=b>0.6?1.3:1; c.beginPath();
    for(let i=0;i<=24;i++){ const t=i/24, x=-5+10*t, y=-29-Math.sin(t*PI*6)*1.6; if(burn&&t>0.45&&t<0.58) { c.moveTo(x,y); continue; } if(i===0) c.moveTo(x,y); else c.lineTo(x,y); } c.stroke();
    if(!o.icon) P.lbl(c,o,o.p.Ud+' V – '+o.p.Pd+' W',0,24,{s:10});
    if(burn) P.lbl(c,o,I18N.t('Đứt dây tóc'),0,-52,{s:11,col:css('--bad'),w:600}); }; }

/* ---- biến trở con chạy: lõi sứ quấn dây, thanh dẫn và con chạy ---- */
if(T.rheo){ T.rheo.spec='Biến trở con chạy 20 W – 2 A, dây quấn lõi tròn dài 20 – 25 cm';
  T.rheo.draw=function(c,o){ const x0=-44, x1=44, sx=x0+(x1-x0)*Math.max(0,Math.min(1,o.p.pos));
    lead(c,-60,0,-52,6); lead(c,60,0,52,6);
    A.metal(c,-54,-22,6,30,true); A.metal(c,48,-22,6,30,true); /* hai giá đỡ */
    const g=c.createLinearGradient(0,-4,0,16); g.addColorStop(0,'#F4EFE2'); g.addColorStop(0.5,'#D8CFB8'); g.addColorStop(1,'#A89E86'); c.fillStyle=g; A.rr(c,x0-4,-4,x1-x0+8,20,9); c.fill();
    c.strokeStyle='#8C5A2B'; c.lineWidth=0.7; for(let x=x0;x<=x1;x+=2.2){ c.beginPath(); c.moveTo(x,-3.5); c.lineTo(x+1.1,15.5); c.stroke(); } /* dây điện trở quấn sát */
    A.metal(c,-50,-20,100,4); /* thanh dẫn */
    c.fillStyle='#2E3440'; A.rr(c,sx-7,-25,14,12,2); c.fill(); A.metal(c,sx-2,-13,4,10,true); c.fillStyle='#B3261E'; A.rr(c,sx-5,-31,10,7,2); c.fill(); /* con chạy và tay cầm */
    A.post(c,-51,6,'black'); A.post(c,51,6,'black');
    if(!o.icon) P.lbl(c,o,vn(o.p.Rmax*o.p.pos,1)+' Ω / '+o.p.Rmax+' Ω',0,26,{s:10}); }; }

/* ---- công tắc cầu dao một cực trên đế ---- */
if(T.switch){ T.switch.spec='Công tắc (cầu dao một cực) có chốt nối';
  T.switch.draw=function(c,o){ const on=!!o.p.on;
    lead(c,-50,0,-30,4); lead(c,50,0,30,4);
    A.casing(c,-40,-6,80,18,4,'cream'); A.post(c,-30,4,'red'); A.post(c,30,4,'black');
    A.metal(c,22,-10,4,12,true); A.metal(c,30,-10,4,12,true); /* ngàm kẹp */
    c.save(); c.translate(-26,-2); c.rotate(on?0:-0.62); const g=c.createLinearGradient(0,-2,0,2); g.addColorStop(0,'#F0C08A'); g.addColorStop(1,'#A86A2C'); c.fillStyle=g; c.fillRect(0,-2,56,4); c.fillStyle='#1E1E1E'; A.rr(c,52,-4,14,8,3); c.fill(); c.restore();
    c.fillStyle='#5B6470'; c.beginPath(); c.arc(-26,-2,3,0,7); c.fill();
    if(!o.icon) P.lbl(c,o,I18N.t(on?'Đóng':'Mở'),0,24,{s:10,col:on?css('--good'):css('--bad'),w:600}); }; }

/* ---- hộp đèn laser (quay theo hướng chiếu) ---- */
const WL={r:'#E3241B',g:'#2FB84A',v:'#7A3FD6',white:'#FFFFFF'};
if(T.laser){ T.laser.spec='Đèn laser 6 V một chiều, điểm sáng 1,2 – 1,5 mm';
  T.laser.draw=function(c,o){ c.save(); c.rotate((o.p.ang||0)*D2R);
    A.casing(c,-30,-13,52,26,4,'dark'); c.strokeStyle='rgba(255,255,255,.12)'; c.lineWidth=1; for(let x=-24;x<-6;x+=4){ c.beginPath(); c.moveTo(x,-10); c.lineTo(x,10); c.stroke(); } /* khe tản nhiệt */
    A.metal(c,22,-7,7,14); c.fillStyle=WL[o.p.col]||WL.r; c.beginPath(); c.arc(29,0,2.4,0,7); c.fill(); /* đầu phát, thấu kính */
    c.fillStyle='#F2C230'; c.beginPath(); c.moveTo(8,-11); c.lineTo(13.5,-2); c.lineTo(2.5,-2); c.closePath(); c.fill(); /* biển cảnh báo tia laser */
    c.fillStyle='#1E1E1E'; c.font='700 6px '+css('--f-body'); c.textAlign='center'; c.textBaseline='middle'; c.fillText('!',8,-4.6);
    c.fillStyle=o.icon?'#3A4250':'#5BD16A'; c.beginPath(); c.arc(-2,7,1.6,0,7); c.fill(); /* đèn báo nguồn */
    c.restore(); }; }

/* ---- khối bán trụ thủy tinh ---- */
if(T.half){ T.half.spec='Khối bán trụ thủy tinh hoặc nhựa trong, bán kính 10 cm';
  T.half.draw=function(c,o){ c.save(); c.rotate((o.p.ang||0)*D2R);
    A.glass(c,()=>{ c.beginPath(); c.moveTo(0,-100); c.arc(0,0,100,-PI/2,PI/2); c.closePath(); },[0,-100,100,200]);
    c.strokeStyle='rgba(60,90,120,.35)'; c.lineWidth=5; c.beginPath(); c.arc(0,0,97,-PI/2+0.03,PI/2-0.03); c.stroke(); /* mép dày */
    c.strokeStyle=ink(); c.lineWidth=1; c.beginPath(); c.moveTo(-5,0); c.lineTo(5,0); c.moveTo(0,-5); c.lineTo(0,5); c.stroke(); /* dấu tâm */
    c.restore(); }; }

/* ---- thước đo góc tròn: vạch 1°, vạch dài mỗi 10° ---- */
if(T.protr){ T.protr.spec='Thước đo góc tròn Φ180 mm, ĐCNN 1°';
  T.protr.ownShadow=false; T.protr.shadow=false;
  T.protr.draw=function(c,o){ c.save(); c.rotate((o.p.ang||0)*D2R);
    A.cache(c,'protr',250,250,g=>{ const dk=A.dark(), ln=dk?'rgba(225,232,240,.8)':'rgba(40,50,62,.75)'; g.fillStyle=dk?'rgba(255,255,255,.05)':'rgba(255,255,255,.35)'; g.beginPath(); g.arc(0,0,122,0,7); g.arc(0,0,86,0,7,true); g.fill();
      g.strokeStyle=ln; g.lineWidth=0.9; g.beginPath(); g.arc(0,0,120,0,7); g.stroke(); g.beginPath(); g.arc(0,0,88,0,7); g.stroke();
      for(let a=0;a<360;a++){ const big=a%10===0, mid=a%5===0, r0=big?104:mid?110:114; g.lineWidth=big?0.9:0.5; g.beginPath(); g.moveTo(r0*Math.cos(a*D2R),r0*Math.sin(a*D2R)); g.lineTo(120*Math.cos(a*D2R),120*Math.sin(a*D2R)); g.stroke(); }
      g.fillStyle=dk?'rgba(235,240,246,.92)':'rgba(30,36,44,.9)'; g.font='500 7.5px '+css('--f-body'); g.textAlign='center'; g.textBaseline='middle';
      for(let a=0;a<360;a+=10){ const v=a<=90?a:a<=180?180-a:a<=270?a-180:360-a; g.fillText(String(v),96*Math.cos(a*D2R),96*Math.sin(a*D2R)); }
      g.setLineDash([5,4]); g.lineWidth=0.8; g.beginPath(); g.moveTo(-120,0); g.lineTo(120,0); g.stroke(); g.setLineDash([]); });
    c.restore(); }; }

/* ---- xi lanh kín chứa khí: thân nhựa trong có vạch chia, pít-tông cao su, trục có ren ---- */
if(T.syringe&&P.nhiet){ const N=P.nhiet;
  T.syringe.spec='Xi lanh nhựa trong 60 cm³, vạch 1 cm³ (đọc tới 0,5 cm³)';
  T.syringe.draw=function(c,o,s){ const V=s&&!o.icon?N.gasV(s):o.p.V, x=-130+V*4;
    A.glass(c,()=>{ A.rr(c,-130,-24,262,48,4); },[-130,-24,262,48]);
    c.fillStyle='rgba(120,170,230,.18)'; c.fillRect(-129,-22,x+129,44); /* khối khí */
    c.fillStyle='#202428'; A.rr(c,x,-23,9,46,2); c.fill(); c.strokeStyle='rgba(255,255,255,.18)'; c.lineWidth=1; for(let k=0;k<3;k++){ c.beginPath(); c.moveTo(x+2+k*2.5,-21); c.lineTo(x+2+k*2.5,21); c.stroke(); } /* gioăng cao su */
    A.metal(c,x+9,-4,141-x,8); c.strokeStyle='rgba(0,0,0,.25)'; c.lineWidth=0.6; for(let xx=x+12;xx<148;xx+=3){ c.beginPath(); c.moveTo(xx,-4); c.lineTo(xx+1.5,4); c.stroke(); } /* trục có ren */
    A.casing(c,140,-20,10,40,2,'dark'); A.casing(c,-150,-7,20,14,3,'dark'); /* tay vặn, nút bịt đầu xi lanh */
    c.strokeStyle='#22262B'; c.fillStyle='#22262B'; c.font='500 8px '+css('--f-body'); c.textAlign='center'; c.textBaseline='bottom';
    for(let v=0;v<=60;v++){ const xx=-130+v*4, big=v%10===0, mid=v%5===0; c.lineWidth=big?0.9:0.5; c.beginPath(); c.moveTo(xx,-24); c.lineTo(xx,-24+(big?9:mid?6:4)); c.stroke(); if(big&&!o.icon) c.fillText(String(v),xx,-27); }
    if(!o.icon){ c.textAlign='left'; c.fillText('cm³',122,-27); } }; }
})();
