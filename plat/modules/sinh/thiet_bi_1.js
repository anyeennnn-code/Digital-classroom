/* ===== Sinh học: vẽ lại thiết bị đợt 4 (giai đoạn 5 – kế hoạch mục 5.4) =====
   Kính hiển vi quang học (TT38 KHTN mục 55, TT39 Sinh học: độ phóng đại 40 – 1600 lần, vật kính 4×, 10×, 40×, 100×, thị kính 10×, 16×,
   núm chỉnh thô và chỉnh tinh đồng trục, bàn di mẫu, đèn chiếu sáng): chân đế, thân, ống kính nghiêng, mâm vật kính xoay (vật kính đang dùng
   sáng lên theo độ phóng đại), bàn kính có kẹp, tụ quang, đèn; núm sơ cấp và vi cấp xoay theo tiêu cự đang đặt.
   Lam kính có đầu mài mờ, mẫu vật, giọt thuốc nhuộm, lamen là tấm kính mỏng. Máy đo huyết áp điện tử: vỏ máy, màn LCD 7 đoạn
   (tâm thu / tâm trương / nhịp tim), vòng bít có ống dẫn khí. Bộ đo thoát hơi nước: ống mao dẫn có vạch mm, bọt khí, cành lá.
   Chỉ thay hàm draw và thêm dòng thông số; vị trí đặt lam kính trên bàn kính (mounted trong b_bio.js) giữ nguyên. */
(function(){
if(!window.ART) return;
const D=BENCH.def('sinh'); if(!D) return; const T=D.T, A=ART, PI=Math.PI;
const txt=(c,t,x,y,o)=>{ o=o||{}; c.save(); c.fillStyle=o.c||css('--muted'); c.font=(o.w||500)+' '+(o.s||11)+'px '+css('--f-body'); c.textAlign=o.a||'center'; c.textBaseline='middle'; c.fillText(t,x,y); c.restore(); };
const knob=(c,x,y,r,ang,col)=>{ const g=c.createRadialGradient(x-r*0.3,y-r*0.3,1,x,y,r); g.addColorStop(0,'#F1F3F5'); g.addColorStop(1,col||'#5C6672'); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=0.8; for(let i=0;i<10;i++){ const a=ang+i*PI/5; c.beginPath(); c.moveTo(x+Math.cos(a)*r*0.55,y+Math.sin(a)*r*0.55); c.lineTo(x+Math.cos(a)*r*0.95,y+Math.sin(a)*r*0.95); c.stroke(); } };

/* ---------- kính hiển vi ---------- */
if(T.scope){ T.scope.spec='Phóng đại 40 – 1600 lần; vật kính 4×, 10×, 40×, 100×; thị kính 10×, 16×';
  T.scope.draw=function(c,o){ const body='#E9ECEF', dark='#2F3742', mag=o.p.mag||100, fz=((o.p.focus||0)/100)*PI*4;
    c.fillStyle=body; A.rr(c,-62,88,124,20,5); c.fill(); c.strokeStyle='#9AA3AD'; c.lineWidth=1; c.stroke(); /* chân đế */
    c.fillStyle='#FFF6C8'; c.beginPath(); c.ellipse(-12,84,12,4,0,0,7); c.fill(); c.fillStyle='rgba(255,240,170,.35)'; c.beginPath(); c.ellipse(-12,80,18,7,0,0,7); c.fill(); /* đèn */
    c.fillStyle=dark; c.beginPath(); c.moveTo(34,92); c.quadraticCurveTo(66,24,34,-56); c.lineTo(16,-56); c.quadraticCurveTo(46,20,16,92); c.closePath(); c.fill(); /* thân */
    c.fillStyle='#3B4552'; A.rr(c,-28,46,32,12,3); c.fill(); c.fillStyle='#8F9AA7'; c.fillRect(-22,36,20,10); /* tụ quang */
    c.fillStyle='#262C34'; A.rr(c,-58,22,96,10,2); c.fill(); c.fillStyle='#4A5563'; c.fillRect(-58,20,96,3); /* bàn kính */
    c.strokeStyle='#B8C0C9'; c.lineWidth=2; c.beginPath(); c.moveTo(-50,21); c.lineTo(-30,17); c.moveTo(26,21); c.lineTo(6,17); c.stroke(); /* kẹp mẫu */
    knob(c,30,30,11,fz,'#4E5864'); knob(c,30,30,5.5,fz*4,'#7C8794'); /* núm sơ cấp (lớn) và vi cấp (nhỏ) đồng trục */
    c.save(); c.translate(-12,-6); c.fillStyle='#C4CBD3'; c.beginPath(); c.ellipse(0,0,20,7,0,0,7); c.fill(); /* mâm vật kính */
    [[4,-14,'#C0392B',4],[10,-4,'#E0B400',100],[40,6,'#1F7A3A',400],[100,14,'#E9ECEF',1000]].forEach(v=>{ const on=(v[0]*10===mag)||(mag===40&&v[0]===4); c.fillStyle=on?'#F1F3F5':'#A9B2BC'; c.fillRect(v[1]-3,2,6,on?16:11); c.fillStyle=v[2]; c.fillRect(v[1]-3,on?13:9,6,2); });
    c.restore();
    c.save(); c.translate(-12,-50); c.rotate(-0.35); c.fillStyle=dark; c.fillRect(-9,-56,18,58); c.fillStyle='#1A1F26'; A.rr(c,-11,-70,22,15,3); c.fill(); c.fillStyle='#8FA4B8'; c.beginPath(); c.ellipse(0,-70,8,3,0,0,7); c.fill(); c.restore(); /* ống kính, thị kính */
    if(!o.icon){ txt(c,mag+'×',-12,126,{s:12}); } }; }

/* ---------- lam kính, lamen ---------- */
if(T.slide){ T.slide.spec='Lam kính 25 × 75 mm, lamen 22 × 22 mm';
  T.slide.draw=function(c,o){ const k=o.c||{};
    A.glass(c,()=>{ A.rr(c,-55,-12,110,24,1.5); },[-55,-12,110,24]); c.fillStyle='rgba(235,238,240,.9)'; c.fillRect(-55,-12,24,24); c.strokeStyle='rgba(0,0,0,.12)'; c.lineWidth=0.5; for(let x=-54;x<-31;x+=2.5){ c.beginPath(); c.moveTo(x,-11); c.lineTo(x+3,11); c.stroke(); } /* đầu mài mờ */
    if(k.spec){ c.fillStyle={onion:'#E9E0C9',cheek:'#F3D8D0',leaf:'#4E9A3A',blood:'#B1302A',pond:'#9BB58A'}[k.spec]||'#ccc'; c.globalAlpha=.85; c.beginPath(); c.ellipse(4,0,13,6.5,0,0,7); c.fill(); c.globalAlpha=1; }
    if(k.mb){ c.fillStyle='rgba(40,90,200,.38)'; c.beginPath(); c.ellipse(4,0,17,8.5,0,0,7); c.fill(); }
    if(k.lugol){ c.fillStyle='rgba(180,110,30,.38)'; c.beginPath(); c.ellipse(4,0,17,8.5,0,0,7); c.fill(); }
    if(k.lamen){ c.fillStyle='rgba(215,235,250,.35)'; c.fillRect(-12,-11,32,22); c.strokeStyle='rgba(90,130,170,.85)'; c.lineWidth=0.9; c.strokeRect(-12,-11,32,22); c.strokeStyle='rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(-9,-8); c.lineTo(-2,-8); c.stroke(); } }; }

/* ---------- máy đo huyết áp điện tử ---------- */
if(T.bp){ T.bp.spec='Máy đo huyết áp điện tử bắp tay, hiển thị tâm thu, tâm trương, nhịp tim';
  T.bp.draw=function(c,o,s){ const r=(s&&s.x.bpl_dv)||null;
    A.casing(c,-82,-62,124,116,10,'cream'); c.fillStyle='#1E242C'; A.rr(c,-74,-54,108,72,5); c.fill();
    A.lcd(c,-70,-50,78,26,r?String(r[0]):'---',{digits:3}); A.lcd(c,-70,-21,54,18,r?String(r[1]):'--',{digits:3}); A.lcd(c,-12,-21,42,18,r?String(r[2]):'--',{digits:3}); if(!o.icon){ txt(c,'SYS',20,-37,{s:7,c:'#C9D3DD',w:700}); txt(c,'DIA',-43,4,{s:6,c:'#C9D3DD',w:700}); txt(c,'PUL',9,4,{s:6,c:'#C9D3DD',w:700}); }
    if(!o.icon) txt(c,'mmHg',-20,24,{s:8,c:'#5E6670'}); c.fillStyle='#2F6FE4'; c.beginPath(); c.arc(-20,40,9,0,7); c.fill(); if(!o.icon) txt(c,'START',-20,40,{s:5,c:'#fff',w:700});
    c.strokeStyle='#5E6A78'; c.lineWidth=3; c.beginPath(); c.moveTo(42,-10); c.bezierCurveTo(60,-10,58,30,76,30); c.stroke(); /* ống khí */
    c.fillStyle='#2D4F86'; A.rr(c,72,4,44,52,8); c.fill(); c.strokeStyle='#1C365F'; c.lineWidth=1; for(let y=10;y<52;y+=7){ c.beginPath(); c.moveTo(76,y); c.lineTo(112,y); c.stroke(); } /* vòng bít */ }; }

/* ---------- bộ đo thoát hơi nước (thế kế) ---------- */
if(T.potometer){ const d0=T.potometer.draw; T.potometer.spec='Ống mao dẫn có vạch chia 1 mm, cành cây cắm kín';
  T.potometer.draw=function(c,o,s){ const q=(s&&s.x.po_tv)||{x:0};
    c.strokeStyle='#3E7A2E'; c.lineWidth=3; c.beginPath(); c.moveTo(-80,40); c.lineTo(-80,-60); c.stroke(); [[-80,-60],[-60,-80],[-100,-85],[-75,-100]].forEach((p,i)=>{ c.fillStyle=o.p.vas?'#7FB06E':'#4FA03E'; c.beginPath(); c.ellipse(p[0]+(i%2?12:-12),p[1],18,8,i%2?0.5:-0.5,0,7); c.fill(); c.strokeStyle='rgba(30,70,20,.5)'; c.lineWidth=0.8; c.beginPath(); c.moveTo(p[0],p[1]); c.lineTo(p[0]+(i%2?28:-28),p[1]+(i%2?6:-6)*0.4); c.stroke(); });
    c.fillStyle='#7A4A2A'; A.rr(c,-90,34,20,10,2); c.fill(); /* nút cao su */
    A.glass(c,()=>{ A.rr(c,-88,40,16,40,2); },[-88,40,16,40]); c.fillStyle='rgba(150,190,230,.45)'; c.fillRect(-87,42,14,37);
    A.glass(c,()=>{ A.rr(c,-88,79,242,10,4); },[-88,79,242,10]); c.fillStyle='rgba(150,190,230,.45)'; c.fillRect(-86,81,238,6);
    const bx=-60+Math.min(200,(q.x||0)); c.fillStyle='rgba(255,255,255,.95)'; c.strokeStyle='rgba(60,100,140,.8)'; c.lineWidth=0.8; c.beginPath(); c.ellipse(bx,84,6,2.6,0,0,7); c.fill(); c.stroke();
    c.strokeStyle=css('--muted'); for(let i=0;i<=20;i++){ c.lineWidth=i%5?0.6:1; c.beginPath(); c.moveTo(-60+i*10,91); c.lineTo(-60+i*10,91+(i%5?3:6)); c.stroke(); }
    if(o.p.light){ const g=c.createRadialGradient(-150,-90,2,-150,-90,26); g.addColorStop(0,'rgba(255,230,120,.95)'); g.addColorStop(1,'rgba(255,200,60,0)'); c.fillStyle=g; c.beginPath(); c.arc(-150,-90,26,0,7); c.fill(); }
    if(o.p.wind&&!o.icon){ c.strokeStyle='rgba(120,150,180,.7)'; c.lineWidth=1.4; for(let i=0;i<3;i++){ c.beginPath(); c.moveTo(10,-80+i*10); c.quadraticCurveTo(40,-86+i*10,70,-80+i*10); c.stroke(); } txt(c,I18N.t('gió'),40,-50,{s:11}); }
    if(!o.icon) txt(c,I18N.t('Bọt khí')+': '+vn((q.x||0)/2,1)+' mm',40,115,{s:11}); }; }
})();
