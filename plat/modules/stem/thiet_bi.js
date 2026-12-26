/* ===== Thí nghiệm STEM: vẽ lại thiết bị phần cứng theo quy chuẩn “Phòng thực hành” (giai đoạn 5, đợt 5) =====
   Chỉ thay hàm draw (giữ tên, kích thước, cực nối, thông số, cách mô phỏng); thêm dòng thông số spec cho kho dụng cụ.
   Nhóm vẽ lại: bộ thu nhận dữ liệu, 10 cảm biến của bộ thu nhận, biến áp nguồn, máy phát tín hiệu, dao động kí, động cơ,
   bo mạch vi điều khiển Wi-Fi, 8 mô-đun cảm biến IoT, 5 cơ cấu chấp hành qua rơ-le, xe robot, camera AI, vật cản, vật cần gắp.
   Sản phẩm học sinh tự thiết kế (hộp giữ nhiệt, pin mặt trời, tua-bin, cần cẩu, bình sinh học…) vẽ theo trạng thái mô phỏng nên giữ nguyên. */
(function(){
if(!window.ART||!window.STEMX||!STEMX.readSensor) return;
const X=window.STEMX, T=X.T, A=ART, PI=Math.PI;
const txt=(c,t,x,y,o)=>{ o=o||{}; c.save(); c.fillStyle=o.c||'#20242A'; c.font=(o.w||600)+' '+(o.s||9)+'px '+css(o.f||'--f-body'); c.textAlign=o.a||'center'; c.textBaseline='middle'; c.fillText(t,x,y); c.restore(); };
const hx=(h,p)=>{ const n=parseInt(h.slice(1),16), f=v=>Math.max(0,Math.min(255,v+p)); return 'rgb('+f(n>>16)+','+f((n>>8)&255)+','+f(n&255)+')'; };
/* khối nhựa màu có chuyển sắc trên – dưới, viền tối */
const body=(c,x,y,w,h,r,col)=>{ const g=c.createLinearGradient(0,y,0,y+h); g.addColorStop(0,hx(col,34)); g.addColorStop(1,hx(col,-22)); c.fillStyle=g; A.rr(c,x,y,w,h,r); c.fill(); c.strokeStyle=hx(col,-60); c.lineWidth=1; c.stroke(); c.save(); c.globalAlpha=0.35; c.strokeStyle='#fff'; c.beginPath(); c.moveTo(x+r,y+1.2); c.lineTo(x+w-r,y+1.2); c.stroke(); c.restore(); };
/* bảng mạch in: nền, viền, lỗ bắt vít */
const pcb=(c,x,y,w,h,col)=>{ body(c,x,y,w,h,4,col); c.fillStyle='rgba(255,255,255,.75)'; [[x+5,y+5],[x+w-5,y+5],[x+5,y+h-5],[x+w-5,y+h-5]].forEach(p=>{ c.beginPath(); c.arc(p[0],p[1],1.8,0,7); c.fill(); }); };
const pins=(c,x,y,n,dx,vertical)=>{ for(let i=0;i<n;i++){ const px=vertical?x:x+i*dx, py=vertical?y+i*dx:y; c.fillStyle='#1C1C1C'; c.fillRect(px-2.4,py-2.4,4.8,4.8); c.fillStyle='#E3C46A'; c.fillRect(px-1,py-1,2,2); } };
const knob=(c,x,y,r,a)=>{ const g=c.createRadialGradient(x-r*0.35,y-r*0.35,1,x,y,r); g.addColorStop(0,'#6A727C'); g.addColorStop(1,'#1E2329'); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); c.strokeStyle='#F4F6F8'; c.lineWidth=2; c.lineCap='round'; c.beginPath(); c.moveTo(x+Math.cos(a)*r*0.3,y+Math.sin(a)*r*0.3); c.lineTo(x+Math.cos(a)*r*0.85,y+Math.sin(a)*r*0.85); c.stroke(); c.lineCap='butt'; };
const bnc=(c,x,y)=>{ A.metal(c,x-7,y-7,14,14,true); c.fillStyle='#14181D'; c.beginPath(); c.arc(x,y,4,0,7); c.fill(); c.fillStyle='#D8B24A'; c.beginPath(); c.arc(x,y,1.4,0,7); c.fill(); };
const led=(c,x,y,on,col)=>{ c.fillStyle=on?col:'#4A4F55'; c.beginPath(); c.arc(x,y,2.6,0,7); c.fill(); if(on){ c.save(); c.globalAlpha=0.35; c.fillStyle=col; c.beginPath(); c.arc(x,y,6,0,7); c.fill(); c.restore(); } };
const spec=(k,t)=>{ if(T[k]&&!T[k].spec) T[k].spec=t; };
const re=(k,f)=>{ if(T[k]){ T[k].draw=f; T[k].ownShadow=false; } };

/* ---------- bộ thu nhận dữ liệu ---------- */
re('logger',function(c,o,s){ const r=s&&s.x.run_kp;
  A.casing(c,-95,-60,190,112,12,'dark');
  c.fillStyle='#0B0F14'; A.rr(c,-84,-50,124,74,5); c.fill(); const g=c.createLinearGradient(0,-46,0,20); g.addColorStop(0,'#123A3F'); g.addColorStop(1,'#0B2427'); c.fillStyle=g; A.rr(c,-80,-46,116,66,3); c.fill();
  txt(c,r&&r.on?'● '+I18N.t('Đang ghi'):I18N.t('Bộ thu nhận dữ liệu'),-22,-34,{s:9,w:700,c:r&&r.on?'#FF6B5B':'#9EF2C9'});
  if(r&&!o.icon) txt(c,'t = '+vn(r.real||0,1)+' s',-22,-16,{s:12,w:700,c:'#E8FFF6',f:'--f-mono'});
  c.strokeStyle='rgba(158,242,201,.35)'; c.lineWidth=1; c.beginPath(); for(let i=0;i<=40;i++){ const x=-74+i*2.6, y=6-Math.sin(i/5+(r&&r.real?r.real:0))*6; i?c.lineTo(x,y):c.moveTo(x,y); } c.stroke();
  [['▶','#2E9E5B',-36],['■','#C0392B',-12],['≡','#5B6A82',12]].forEach(b=>{ c.fillStyle=b[1]; c.beginPath(); c.arc(66,b[2],8,0,7); c.fill(); txt(c,b[0],66,b[2]+0.5,{s:8,w:700,c:'#fff'}); });
  [-66,-22,22,66].forEach((x,i)=>{ c.fillStyle='#0D1015'; c.beginPath(); c.arc(x,52,7,0,7); c.fill(); c.strokeStyle='#8C949E'; c.lineWidth=1.6; c.stroke(); c.fillStyle='#C9CED6'; [[-2.5,-1],[2.5,-1],[0,2.5]].forEach(p=>{ c.beginPath(); c.arc(x+p[0],52+p[1],0.9,0,7); c.fill(); }); txt(c,String(i+1),x,38,{s:8,w:700,c:'#C9D3E3'}); }); });
spec('logger','4 cổng cảm biến, màn hình màu, lưu và xuất số liệu');

/* ---------- cảm biến của bộ thu nhận dữ liệu ---------- */
const SCOL={T:'#C9432A',L:'#C77700',S:'#7A4BD6',V:'#2F6FE4',I:'#2F6FE4',pH:'#1E9E6A',EC:'#0E8FA3',CO2:'#5B6A82',O2:'#3E7AB8',D:'#3B4A60'};
const SSPEC={T:'−20 – 110 °C, độ phân giải 0,1 °C',L:'0 – 65 000 lux',S:'30 – 130 dB',V:'±12 V, độ phân giải 0,01 V',I:'±1 A, độ phân giải 1 mA',pH:'pH 0 – 14, độ phân giải 0,01',EC:'0 – 20 000 µS/cm',CO2:'0 – 10 000 ppm',O2:'0 – 25 %',D:'0,15 – 4 m (siêu âm)'};
Object.keys(SCOL).forEach(q=>{ const k='s'+(q==='pH'?'PH':q); if(!T[k]) return; spec(k,SSPEC[q]);
  re(k,function(c,o,s){ const col=SCOL[q], v=s&&!o.icon?X.readSensor(s,o):null, dec=X.Q[q]?X.Q[q][2]:1;
    c.strokeStyle='#2B2F35'; c.lineWidth=3.2; c.beginPath(); c.moveTo(0,-35); c.lineTo(0,-28); c.stroke(); c.fillStyle='#2B2F35'; A.rr(c,-6,-31,12,6,2); c.fill();
    /* đầu đo */
    if(q==='T'){ A.metal(c,-2.6,8,5.2,24,true); c.fillStyle='#8C949E'; c.beginPath(); c.arc(0,32,2.6,0,PI); c.fill(); }
    else if(q==='pH'){ c.save(); c.fillStyle='rgba(205,228,245,.45)'; c.strokeStyle='rgba(60,90,120,.9)'; c.lineWidth=1.2; A.rr(c,-4.5,8,9,20,2); c.fill(); c.stroke(); c.beginPath(); c.arc(0,30,5.5,0,7); c.fill(); c.stroke(); c.restore(); }
    else if(q==='EC'){ [-6,6].forEach(x=>A.metal(c,x-1.6,8,3.2,22,true)); }
    else if(q==='D'){ [-11,11].forEach(x=>{ A.metal(c,x-8,10,16,16,true); c.fillStyle='#1A1A1A'; c.beginPath(); c.arc(x,18,5.5,0,7); c.fill(); c.strokeStyle='#666'; c.lineWidth=0.6; for(let r=2;r<5;r+=1.5){ c.beginPath(); c.arc(x,18,r,0,7); c.stroke(); } }); }
    else if(q==='L'){ c.fillStyle='rgba(255,255,255,.95)'; c.strokeStyle='#8C949E'; c.lineWidth=1; c.beginPath(); c.arc(0,10,9,0,PI); c.fill(); c.stroke(); }
    else if(q==='S'){ c.fillStyle='#22262B'; c.beginPath(); c.arc(0,15,8,0,7); c.fill(); c.strokeStyle='#5A6068'; c.lineWidth=0.7; for(let i=-6;i<=6;i+=3){ c.beginPath(); c.moveTo(i,9); c.lineTo(i,21); c.stroke(); } }
    else if(q==='V'||q==='I'){ c.strokeStyle='#B03A2E'; c.lineWidth=2.2; c.beginPath(); c.moveTo(-8,8); c.quadraticCurveTo(-12,20,-9,30); c.stroke(); c.strokeStyle='#2B2F35'; c.beginPath(); c.moveTo(8,8); c.quadraticCurveTo(12,20,9,30); c.stroke(); A.post(c,-9,31,'red'); A.post(c,9,31,'black'); }
    else { c.fillStyle='#3A4048'; A.rr(c,-14,8,28,12,3); c.fill(); c.strokeStyle='#8C949E'; c.lineWidth=1; for(let i=-10;i<=10;i+=4){ c.beginPath(); c.moveTo(i,10); c.lineTo(i,18); c.stroke(); } }
    body(c,-25,-26,50,36,7,col);
    A.lcd(c,-20,-21,40,15,v==null?'----':A.lcdText(vn(v,dec)),{digits:4,bg:'#B7C7AE'});
    txt(c,X.Q[q]?(X.Q[q][1]||q):q,0,3,{s:8,w:700,c:'#fff'}); });
});

/* ---------- biến áp nguồn ---------- */
re('psu',function(c,o){ A.casing(c,-60,-42,120,76,9,'grey');
  A.lcd(c,-50,-32,62,24,vn(o.p.V,1).replace(',','.'),{digits:4,unit:'V',bg:'#A9C3A0'}); knob(c,36,-20,12,-PI*0.75+(o.p.V/12)*PI*1.5); txt(c,I18N.t('Điều chỉnh'),36,0,{s:7,c:'#4A5562'});
  led(c,-44,10,o.p.V>0,'#3FD16B'); txt(c,'0 – 12 V',-14,11,{s:7,c:'#4A5562'});
  txt(c,'+',-30,26,{s:12,w:700,c:'#C0392B'}); txt(c,'−',30,26,{s:12,w:700,c:'#20242A'}); A.post(c,-30,42,'red'); A.post(c,30,42,'black'); });
spec('psu','Một chiều 0 – 12 V, chỉ thị điện áp ra, tự ngắt bảo vệ quá dòng');

/* ---------- máy phát tín hiệu ---------- */
re('siggen',function(c,o){ A.casing(c,-85,-50,170,100,9,'grey'); const f=o.p.f||1000, kHz=f>=1000;
  A.lcd(c,-74,-40,100,26,String(kHz?+(f/1000).toFixed(f%1000?2:0):f),{digits:5,unit:kHz?'kHz':'Hz',bg:'#A9C3A0'});
  c.fillStyle='#0B1A10'; A.rr(c,-74,-8,100,30,4); c.fill(); c.strokeStyle='#9EF29A'; c.lineWidth=1.4; c.beginPath();
  for(let i=0;i<=48;i++){ const x=-70+i*1.9, ph=i/48*4*PI, y=o.p.w==='sin'?Math.sin(ph):o.p.w==='sq'?(Math.sin(ph)>=0?1:-1):(2/PI)*Math.asin(Math.sin(ph)); const yy=7-y*10; i?c.lineTo(x,yy):c.moveTo(x,yy); } c.stroke();
  knob(c,42,-20,12,-PI*0.75+Math.min(1,Math.log10(Math.max(10,f))/5)*PI*1.5); txt(c,I18N.t('Tần số'),42,0,{s:7,c:'#4A5562'});
  [['sin','∿'],['sq','⊓⊔'],['tri','⋀⋁']].forEach((w,i)=>{ const on=(o.p.w||'sin')===w[0], x=-60+i*30; c.fillStyle=on?'#2F6FE4':'#E3E7EC'; A.rr(c,x-12,30,24,13,3); c.fill(); c.strokeStyle='#8C949E'; c.lineWidth=0.8; c.stroke(); txt(c,w[1],x,37,{s:8,w:700,c:on?'#fff':'#3A4048'}); });
  bnc(c,72,0); txt(c,'OUT',72,-14,{s:7,w:700,c:'#3A4048'}); });
spec('siggen','Sin, vuông, tam giác; 1 Hz – 100 kHz');

/* ---------- dao động kí hai kênh ---------- */
re('osc',function(c,o,s){ A.casing(c,-120,-85,240,168,10,'dark');
  c.fillStyle='#07090C'; A.rr(c,-108,-74,216,128,5); c.fill(); c.fillStyle='#0B1A10'; A.rr(c,-104,-70,208,120,3); c.fill();
  c.strokeStyle='rgba(120,200,140,.18)'; c.lineWidth=1; for(let i=1;i<8;i++){ c.beginPath(); c.moveTo(-104+i*26,-70); c.lineTo(-104+i*26,50); c.stroke(); } for(let i=1;i<6;i++){ c.beginPath(); c.moveTo(-104,-70+i*20); c.lineTo(104,-70+i*20); c.stroke(); }
  c.strokeStyle='rgba(120,200,140,.4)'; c.beginPath(); c.moveTo(0,-70); c.lineTo(0,50); c.moveTo(-104,-10); c.lineTo(104,-10); c.stroke();
  if(s&&!o.icon){ const W=X.oscWaves(s,o); W.forEach((w,i)=>{ if(!w) return; c.strokeStyle=i?'#5AC8FA':'#F9D84A'; c.lineWidth=1.8; c.beginPath(); X.oscScr(w,o).forEach((q,j)=>{ const x=-104+q[0]*208, y=-10-q[1]/W.scale*55; j?c.lineTo(x,y):c.moveTo(x,y); }); c.stroke(); }); c.fillStyle='rgba(7,12,9,.72)'; A.rr(c,-103,32,78,17,3); c.fill(); txt(c,I18N.t(X.tbT(X.tbOf(o))),-64,41,{s:13,w:700,c:'#9EF29A',f:'--f-mono'}); }
  [-100,-20,20,100].forEach((x,i)=>knob(c,x,66,6,-PI/2+i*0.6));
  bnc(c,-60,72); bnc(c,60,72); txt(c,'CH1',-38,72,{s:8,w:700,c:'#F9D84A'}); txt(c,'CH2',82,72,{s:8,w:700,c:'#5AC8FA'}); });
spec('osc','Hai kênh, màn hình 8 × 6 ô, thang thời gian 5 µs – 20 ms mỗi ô');

/* ---------- động cơ và nguồn pin ---------- */
re('motor',function(c,o,s){
  [-56,-28].forEach(x=>{ A.metal(c,x-12,36,26,10,false); c.fillStyle='#2A6FDB'; c.fillRect(x-12,36,18,10); }); c.strokeStyle='#5A4A3A'; c.lineWidth=1; c.strokeRect(-70,34,56,14); txt(c,'2 × 1,5 V',-42,54,{s:7,c:'#5B6470'});
  A.metal(c,-70,-28,82,56,false); c.strokeStyle='rgba(0,0,0,.25)'; c.lineWidth=1; for(let x=-62;x<8;x+=10){ c.beginPath(); c.moveTo(x,-28); c.lineTo(x,28); c.stroke(); } c.strokeStyle='#5A6068'; c.strokeRect(-70,-28,82,56);
  c.fillStyle='#C9CED6'; A.rr(c,-76,-10,8,20,2); c.fill(); c.fillStyle='#B03A2E'; c.fillRect(-78,-14,4,4); c.fillStyle='#2B2F35'; c.fillRect(-78,10,4,4);
  body(c,12,-18,38,36,4,'#E8B32A');
  A.metal(c,50,-3,24,6,false); c.save(); c.translate(62,0); c.rotate(X.angOf(s,o)); c.fillStyle='#2F3B4C'; c.fillRect(-2,-11,4,22); c.fillStyle='#E8B32A'; c.fillRect(-2,-11,4,5); c.restore();
  if(!o.icon){ const r=s&&s.x.mech_ck&&s.x.mech_ck[o.id]; txt(c,r?(r.stall?I18N.t('Kẹt'):vn(r.n,0)+' v/ph'):'',-29,0,{s:11,w:700,f:'--f-mono',c:r&&r.stall?'#B3261E':'#14181D'}); } });
spec('motor','Động cơ một chiều có hộp số, 3 – 6 V');

/* ---------- bo mạch vi điều khiển Wi-Fi ---------- */
re('mcu',function(c,o,s){ pcb(c,-100,-55,200,110,'#1F5E3B');
  for(let i=0;i<19;i++){ pins(c,-90+i*10,-47,1,0); pins(c,-90+i*10,47,1,0); }
  [-75,-25,25,75].forEach(x=>{ [-55,55].forEach(y=>{ c.fillStyle='#14181D'; A.rr(c,x-8,y-6,16,12,2); c.fill(); c.fillStyle='#E3C46A'; c.fillRect(x-2,y-2,4,4); }); });
  A.metal(c,-42,-30,64,46,false); c.strokeStyle='#6D757F'; c.lineWidth=1; c.strokeRect(-42,-30,64,46); txt(c,'Wi-Fi MCU',-10,-8,{s:9,w:700,c:'#3A4048'});
  c.strokeStyle='#E3C46A'; c.lineWidth=1.6; c.beginPath(); c.moveTo(24,-26); for(let i=0;i<5;i++){ c.lineTo(30+i*6,-26); c.lineTo(30+i*6,-12); c.lineTo(33+i*6,-12); c.lineTo(33+i*6,-26); } c.stroke();
  A.metal(c,-100,-9,14,18,false); led(c,64,10,true,'#FF4D4D'); led(c,76,10,!!(s&&s.x.env_iot),'#4DA3FF');
  const e=s&&s.x.env_iot; if(e&&!o.icon) txt(c,I18N.t('Ngày')+' '+(Math.floor(e.h/24)+1)+' · '+X.hm(e.h%24),0,30,{s:10,w:600,c:'#E8F3EC',f:'--f-mono'}); });
spec('mcu','Vi điều khiển có Wi-Fi, 8 chân vào/ra');

/* ---------- mô-đun cảm biến IoT ---------- */
Object.keys(X.IS).forEach(k=>{ const v=X.IS[k], kind=v[1]; if(!T[k]) return;
  re(k,function(c,o,s){ pcb(c,-32,-24,64,42,kind==='soil'?'#2E5E8A':'#1F4F8A'); pins(c,-6,22,3,6);
    if(kind==='temp'){ c.fillStyle='#F2F4F6'; A.rr(c,-13,-20,26,30,3); c.fill(); c.strokeStyle='#9AA3AD'; c.stroke(); c.fillStyle='#C9CED6'; for(let y=-16;y<6;y+=5) for(let x=-9;x<10;x+=5) c.fillRect(x,y,3,3); }
    else if(kind==='soil'){ c.fillStyle='#D8B24A'; [-12,6].forEach(x=>{ c.fillRect(x,-22,6,34); }); c.fillStyle='#1F4F8A'; c.fillRect(-6,-22,12,22); }
    else if(kind==='light'){ c.fillStyle='#E9D7A8'; c.beginPath(); c.arc(0,-4,9,0,7); c.fill(); c.strokeStyle='#B5402E'; c.lineWidth=1.2; c.beginPath(); c.moveTo(-6,-8); for(let i=0;i<6;i++) c.lineTo(-6+i*2.4,(i%2?-1:-7)); c.stroke(); }
    else if(kind==='pir'){ const g=c.createRadialGradient(-4,-10,1,0,-4,15); g.addColorStop(0,'#FFFFFF'); g.addColorStop(1,'#D3D7DC'); c.fillStyle=g; c.beginPath(); c.arc(0,-4,14,0,7); c.fill(); c.strokeStyle='rgba(120,130,140,.5)'; c.lineWidth=0.7; for(let i=-1;i<=1;i++){ c.beginPath(); c.moveTo(-14,-4+i*6); c.lineTo(14,-4+i*6); c.stroke(); c.beginPath(); c.moveTo(i*6,-18); c.lineTo(i*6,10); c.stroke(); } }
    else if(kind==='gas'){ A.metal(c,-13,-17,26,26,true); c.fillStyle='#2B2F35'; c.beginPath(); c.arc(0,-4,9,0,7); c.fill(); c.strokeStyle='#8C949E'; c.lineWidth=0.6; for(let i=-8;i<=8;i+=2.5){ c.beginPath(); c.moveTo(i,-12); c.lineTo(i,4); c.stroke(); } }
    else if(kind==='co2'){ A.metal(c,-20,-19,40,24,false); txt(c,'NDIR',0,-7,{s:7,w:700,c:'#3A4048'}); }
    else if(kind==='pm'){ c.fillStyle='#22262B'; A.rr(c,-20,-20,40,28,3); c.fill(); c.strokeStyle='#5A6068'; c.lineWidth=1; c.beginPath(); c.arc(8,-6,8,0,7); c.stroke(); for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(8,-6); c.lineTo(8+Math.cos(i*PI/2)*7,-6+Math.sin(i*PI/2)*7); c.stroke(); } }
    else { c.fillStyle='#D8B24A'; for(let i=0;i<5;i++){ c.fillRect(-20,-20+i*6,36,1.6); } c.fillRect(16,-20,1.6,26); c.fillRect(-20,-17,1.6,24); }
    led(c,24,-16,true,'#FF4D4D');
    if(s&&!o.icon){ const e=s.x.env_iot, val=e&&e.cur?e.cur[kind]:null; if(val!=null) txt(c,kind==='pir'||kind==='rain'?I18N.t(val?'Có':'Không'):vn(val,kind==='temp'?1:0)+(v[2]?' '+v[2]:''),0,-33,{s:10,w:700,f:'--f-mono',c:css('--ink')}); } });
});
spec('iTH','Nhiệt độ 0 – 50 °C, độ ẩm 20 – 90 %'); spec('iSoil','Độ ẩm đất 0 – 100 %'); spec('iLight','0 – 10 000 lux'); spec('iPIR','Phát hiện chuyển động đến 7 m'); spec('iGas','Khí gas, khói (mức cảnh báo)'); spec('iCO2','400 – 5 000 ppm'); spec('iPM','Bụi mịn PM2,5: 0 – 500 µg/m³'); spec('iRain','Có / không có mưa');

/* ---------- cơ cấu chấp hành qua rơ-le ---------- */
Object.keys(X.IA).forEach(k=>{ if(!T[k]) return;
  re(k,function(c,o,s){ const onv=!!(s&&s.x.env_iot&&s.x.env_iot.act&&s.x.env_iot.act[o.id]), t=s?s.time||0:0;
    pcb(c,-16,-32,32,14,'#1F4F8A'); c.fillStyle='#2F6FE4'; A.rr(c,-9,-30,13,10,1.5); c.fill(); led(c,10,-25,onv,'#FF4D4D');
    if(k==='fan'){ c.fillStyle='#2B2F35'; A.rr(c,-24,-16,48,46,5); c.fill(); c.fillStyle='#14181D'; c.beginPath(); c.arc(0,7,20,0,7); c.fill(); c.save(); c.translate(0,7); c.rotate(onv?t*12:0); c.fillStyle='#C9CED6'; for(let i=0;i<5;i++){ c.rotate(2*PI/5); c.beginPath(); c.ellipse(0,-10,4.5,9,0.4,0,7); c.fill(); } c.fillStyle='#5A6068'; c.beginPath(); c.arc(0,0,4,0,7); c.fill(); c.restore(); }
    else if(k==='lamp'){ if(onv){ const g=c.createRadialGradient(0,4,2,0,4,30); g.addColorStop(0,'rgba(255,230,120,.75)'); g.addColorStop(1,'rgba(255,230,120,0)'); c.fillStyle=g; c.beginPath(); c.arc(0,4,30,0,7); c.fill(); } c.fillStyle=onv?'#FFF2B0':'rgba(225,232,238,.9)'; c.strokeStyle='#8C949E'; c.lineWidth=1; c.beginPath(); c.arc(0,4,13,0,7); c.fill(); c.stroke(); A.metal(c,-6,16,12,12,true); }
    else if(k==='pump'){ c.fillStyle='#22262B'; A.rr(c,-14,-14,28,40,6); c.fill(); A.metal(c,14,-8,10,6,false); c.fillStyle='#3A4048'; for(let y=12;y<24;y+=4) c.fillRect(-10,y,20,2); if(onv){ c.fillStyle='#5FA8E0'; [0,1,2].forEach(i=>{ c.beginPath(); c.arc(28,-5+((t*40+i*7)%22),2.4,0,7); c.fill(); }); } }
    else if(k==='buzzer'){ c.fillStyle='#1B1D20'; c.beginPath(); c.arc(0,6,16,0,7); c.fill(); c.fillStyle='#3A3E44'; c.beginPath(); c.arc(0,6,4,0,7); c.fill(); if(onv){ c.strokeStyle='#D9482B'; c.lineWidth=1.6; [21,26].forEach(r=>{ c.beginPath(); c.arc(0,6,r,-0.6,0.6); c.stroke(); c.beginPath(); c.arc(0,6,r,PI-0.6,PI+0.6); c.stroke(); }); } }
    else { body(c,-22,-6,36,22,3,'#2F6FE4'); c.save(); c.translate(6,5); c.rotate(onv?-PI/2:0); c.fillStyle='#F4F6F8'; A.rr(c,-3,-3,26,6,3); c.fill(); c.strokeStyle='#8C949E'; c.lineWidth=0.8; c.stroke(); c.restore(); c.fillStyle='#F4F6F8'; c.beginPath(); c.arc(6,5,4,0,7); c.fill(); txt(c,I18N.t(onv?'Mở':'Đóng'),-4,26,{s:8,w:700,c:css('--ink')}); } });
});
spec('pump','Bơm chìm 3 – 6 V, 80 – 120 L/giờ'); spec('fan','Quạt 12 V, 80 mm'); spec('lamp','Đèn LED 5 W'); spec('buzzer','Còi 5 V, khoảng 85 dB'); spec('door','Servo góc quay 0 – 180°');

/* ---------- xe robot dò đường ---------- */
re('robot',function(c,o,s){ const st=s&&s.x.rb_rb&&s.x.rb_rb.id===o.id?s.x.rb_rb:null, th=st?st.th:(o.p.th0||0); c.save(); c.rotate(th);
  [-1,1].forEach(sg=>{ c.fillStyle='#16181B'; A.rr(c,-16,sg*23-4,22,8,2); c.fill(); c.strokeStyle='#3A3E44'; c.lineWidth=0.8; for(let x=-14;x<6;x+=3){ c.beginPath(); c.moveTo(x,sg*23-4); c.lineTo(x,sg*23+4); c.stroke(); } });
  c.fillStyle='rgba(150,190,235,.55)'; c.strokeStyle='#3E6FA8'; c.lineWidth=1.2; A.rr(c,-24,-19,48,38,7); c.fill(); c.stroke();
  c.fillStyle='#2A6FDB'; A.rr(c,-20,-12,10,24,2); c.fill(); pcb(c,-8,-10,20,20,'#1F5E3B'); c.fillStyle='#14181D'; c.fillRect(-2,-4,8,8);
  pcb(c,19,-15,10,30,'#C99A1E'); (X.SENS[o.p.ns]||[]).forEach((y,i)=>{ const on=st&&st.sb&&st.sb[i]; c.fillStyle=on?'#FF3B30':'#333'; c.beginPath(); c.arc(28,-y*X.PX*0.9,2.4,0,7); c.fill(); });
  if(o.p.us){ [-7,7].forEach(y=>{ A.metal(c,12,y-4.5,6,9,true); }); }
  c.fillStyle='#9AA3AD'; c.beginPath(); c.arc(-20,0,3,0,7); c.fill(); c.restore(); });

/* ---------- camera AI nhận dạng ---------- */
re('aicam',function(c,o){ pcb(c,-50,-45,100,88,'#22324A');
  c.fillStyle='#0E1116'; c.beginPath(); c.arc(0,-6,30,0,7); c.fill(); { const mg=c.createRadialGradient(-8,-14,2,0,-6,25); mg.addColorStop(0,'#E6EAEE'); mg.addColorStop(0.6,'#9AA3AD'); mg.addColorStop(1,'#5A6068'); c.fillStyle=mg; c.beginPath(); c.arc(0,-6,25,0,7); c.fill(); } c.fillStyle='#14181D'; c.beginPath(); c.arc(0,-6,20,0,7); c.fill();
  const g=c.createRadialGradient(-6,-12,1,0,-6,15); g.addColorStop(0,'#7FB3E8'); g.addColorStop(0.5,'#2A4F8A'); g.addColorStop(1,'#0B1426'); c.fillStyle=g; c.beginPath(); c.arc(0,-6,14,0,7); c.fill();
  c.fillStyle='rgba(255,255,255,.8)'; c.beginPath(); c.arc(-5,-11,3.5,0,7); c.fill(); c.beginPath(); c.arc(4,-1,1.4,0,7); c.fill();
  c.fillStyle='#14181D'; A.rr(c,24,-40,22,16,2); c.fill(); txt(c,'AI',35,-32,{s:8,w:700,c:'#9EF2C9'}); led(c,-38,-34,true,'#4DFF88');
  pins(c,-12,38,5,6); });
spec('aicam','Camera có bộ xử lí nhận dạng ảnh');

/* ---------- vật cản, vật cần gắp ---------- */
re('obst',function(c){ c.save(); A.rr(c,-22,-22,44,44,4); c.fillStyle='#F2C230'; c.fill(); c.clip(); c.fillStyle='#1B1D20'; for(let i=-60;i<60;i+=14){ c.beginPath(); c.moveTo(i,-22); c.lineTo(i+7,-22); c.lineTo(i+51,22); c.lineTo(i+44,22); c.closePath(); c.fill(); } c.restore(); c.strokeStyle='#5A4A10'; c.lineWidth=1.2; A.rr(c,-22,-22,44,44,4); c.stroke(); });
re('tgt',function(c){ c.fillStyle='#E7C98F'; c.beginPath(); c.moveTo(-12,-8); c.lineTo(-6,-13); c.lineTo(13,-13); c.lineTo(8,-8); c.closePath(); c.fill(); c.fillStyle='#B8874A'; c.beginPath(); c.moveTo(8,-8); c.lineTo(13,-13); c.lineTo(13,7); c.lineTo(8,12); c.closePath(); c.fill(); c.fillStyle='#D2A86A'; c.fillRect(-12,-8,20,20); c.strokeStyle='#7A5A2E'; c.lineWidth=1; c.strokeRect(-12,-8,20,20); });
})();
