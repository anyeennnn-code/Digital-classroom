/* ===== Vật lý: bàn Phòng thực hành, dụng cụ đo (giai đoạn 4, mục 4.3 – bài “Phòng thực hành ảo”) =====
   Căn cứ CT KHTN 6 (tr. 23): quy định an toàn, kí hiệu cảnh báo trong phòng thực hành; các phép đo chiều dài, khối lượng, thời gian, nhiệt độ; đo lực bằng lực kế.
   Mỗi bài đo: ước lượng trước khi đo → chọn dụng cụ có GHĐ, ĐCNN phù hợp → thao tác đúng → đọc, ghi ít nhất 3 lần → nhập kết quả.
   Thao tác sai (vạch 0 lệch, mắt nhìn nghiêng, chưa chỉnh số 0, cầm lực kế nghiêng, nhấc nhiệt kế ra khỏi nước…) làm số chỉ lệch đúng như ở phòng thực hành thật.
   Giá trị thật của vật đo là ẩn số theo mã máy (MEAS.rng), chỉ hiện sau khi bấm Kết thúc và xem đáp án. ===== */
(function(){
const P=window.PHYS, D=P.D, T=P.T, H=P.H; const g0=9.8, ROOM=27;
D.benches.push(['ptn','Phòng thực hành, dụng cụ đo']);
const its=(s,t)=>s.items.filter(o=>o.bench==='ptn'&&(!t||o.t===t));
const t=x=>I18N.t(x);
const hid=(key,a,b,dec)=>{ const r=window.MEAS?MEAS.rng('ptn|'+key)():0.5; return +(a+(b-a)*r).toFixed(dec==null?1:dec); };
/* ---------------- kí hiệu cảnh báo, nội quy ---------------- */
const SIGNS=[['fire','Chất dễ cháy'],['toxic','Chất độc'],['corr','Chất ăn mòn'],['expl','Chất dễ nổ'],['elec','Nguy hiểm về điện'],['bio','Chất độc sinh học'],['nofire','Cấm lửa'],['eye','Phải đeo kính bảo hộ']];
const ORDER=[3,0,6,1,7,4,2,5]; /* thứ tự kí hiệu trên bảng (không theo thứ tự danh sách đáp án) */
const RULES=[['Chỉ làm thí nghiệm khi có sự hướng dẫn và giám sát của giáo viên.',1],['Được nếm hoặc ngửi trực tiếp hóa chất để nhận biết chất.',0],['Đeo kính bảo hộ, găng tay khi làm thí nghiệm với hóa chất.',1],['Có thể ăn uống trong phòng thực hành nếu cẩn thận.',0],
 ['Đổ hóa chất thừa trở lại lọ đựng ban đầu để tiết kiệm.',0],['Khi có sự cố (vỡ dụng cụ, đổ hóa chất, cháy), báo ngay cho giáo viên.',1],['Dùng tay ướt cắm, rút phích điện của thiết bị.',0],['Rửa tay sạch sau khi làm thí nghiệm, sắp xếp dụng cụ gọn gàng.',1]];
function diamond(c,x,y,r){ c.save(); c.translate(x,y); c.fillStyle='#fff'; c.strokeStyle='#D21F26'; c.lineWidth=r*0.14; c.beginPath(); c.moveTo(0,-r); c.lineTo(r,0); c.lineTo(0,r); c.lineTo(-r,0); c.closePath(); c.fill(); c.stroke(); c.restore(); }
function tri(c,x,y,r){ c.save(); c.translate(x,y); c.fillStyle='#F7C600'; c.strokeStyle='#111'; c.lineWidth=r*0.1; c.beginPath(); c.moveTo(0,-r); c.lineTo(r*0.95,r*0.7); c.lineTo(-r*0.95,r*0.7); c.closePath(); c.fill(); c.stroke(); c.restore(); }
function sign(c,k,x,y,r){ c.save(); const K='#111';
  if(['fire','toxic','corr','expl'].indexOf(k)>=0) diamond(c,x,y,r); else if(k==='elec'||k==='bio') tri(c,x,y,r);
  else if(k==='nofire'){ c.fillStyle='#fff'; c.strokeStyle='#D21F26'; c.lineWidth=r*0.16; c.beginPath(); c.arc(x,y,r*0.85,0,7); c.fill(); c.stroke(); }
  else { c.fillStyle='#1F5FB4'; c.beginPath(); c.arc(x,y,r*0.88,0,7); c.fill(); }
  c.translate(x,y); c.fillStyle=K; c.strokeStyle=K; c.lineWidth=r*0.07; const s=r/40;
  const flame=(col)=>{ c.fillStyle=col||K; c.beginPath(); c.moveTo(0,22*s); c.bezierCurveTo(-18*s,18*s,-16*s,-4*s,-4*s,-20*s); c.bezierCurveTo(-2*s,-8*s,6*s,-6*s,6*s,-16*s); c.bezierCurveTo(18*s,-2*s,16*s,18*s,0,22*s); c.fill(); };
  if(k==='fire'){ flame(); c.fillRect(-16*s,22*s,32*s,4*s); }
  else if(k==='nofire'){ flame('#333'); c.strokeStyle='#D21F26'; c.lineWidth=r*0.16; c.beginPath(); c.moveTo(-r*0.6,-r*0.6); c.lineTo(r*0.6,r*0.6); c.stroke(); }
  else if(k==='toxic'){ c.beginPath(); c.arc(0,-6*s,12*s,0,7); c.fill(); c.fillRect(-7*s,2*s,14*s,10*s); c.fillStyle='#fff'; c.beginPath(); c.arc(-5*s,-7*s,3.5*s,0,7); c.arc(5*s,-7*s,3.5*s,0,7); c.fill(); c.strokeStyle=K; c.lineWidth=4*s; c.beginPath(); c.moveTo(-18*s,14*s); c.lineTo(18*s,26*s); c.moveTo(18*s,14*s); c.lineTo(-18*s,26*s); c.stroke(); }
  else if(k==='corr'){ c.fillRect(-20*s,-18*s,10*s,16*s); c.fillRect(8*s,-18*s,10*s,16*s); c.beginPath(); c.arc(-15*s,4*s,2.5*s,0,7); c.arc(13*s,4*s,2.5*s,0,7); c.fill(); c.fillRect(-24*s,14*s,16*s,6*s); c.fillRect(4*s,12*s,22*s,8*s); }
  else if(k==='expl'){ c.beginPath(); for(let i=0;i<16;i++){ const a=i/16*Math.PI*2, rr=i%2?9*s:22*s; c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr+2*s); } c.closePath(); c.fill(); }
  else if(k==='elec'){ c.beginPath(); c.moveTo(4*s,-22*s); c.lineTo(-10*s,4*s); c.lineTo(0,4*s); c.lineTo(-6*s,24*s); c.lineTo(12*s,-4*s); c.lineTo(2*s,-4*s); c.closePath(); c.fill(); }
  else if(k==='bio'){ c.lineWidth=3.5*s; [0,1,2].forEach(i=>{ const a=-Math.PI/2+i*2*Math.PI/3; c.beginPath(); c.arc(Math.cos(a)*8*s,Math.sin(a)*8*s+4*s,9*s,0,7); c.stroke(); }); c.beginPath(); c.arc(0,4*s,4*s,0,7); c.stroke(); }
  else if(k==='eye'){ c.fillStyle='#fff'; c.strokeStyle='#fff'; c.lineWidth=3*s; c.beginPath(); c.ellipse(-11*s,0,9*s,7*s,0,0,7); c.ellipse(11*s,0,9*s,7*s,0,0,7); c.stroke(); c.beginPath(); c.moveTo(-2*s,0); c.lineTo(2*s,0); c.stroke(); c.beginPath(); c.moveTo(-20*s,-2*s); c.lineTo(-26*s,-6*s); c.moveTo(20*s,-2*s); c.lineTo(26*s,-6*s); c.stroke(); }
  c.restore(); }
Object.assign(T,{
 signs:{n:'Bảng kí hiệu cảnh báo',kind:'equip',w:620,h:300,d:'Tám kí hiệu thường gặp trong phòng thực hành. Chọn ý nghĩa của từng kí hiệu ở khung bên phải.',
  draw(c,o){ c.fillStyle=css('--surface'); c.strokeStyle=css('--line2'); c.lineWidth=2; c.fillRect(-310,-150,620,300); c.strokeRect(-310,-150,620,300);
   ORDER.forEach((k,i)=>{ const x=-232+(i%4)*155, y=i<4?-62:78; sign(c,SIGNS[k][0],x,y,o.icon?30:44); if(!o.icon){ c.fillStyle=css('--ink'); c.font='700 15px '+css('--f-body'); c.textAlign='center'; c.fillText(String(i+1),x,y+(i<4?62:62)); } }); }},
 rules:{n:'Bảng nội quy phòng thực hành',kind:'equip',w:360,h:300,d:'Tám câu về nội quy phòng thực hành. Chọn Đúng hoặc Sai cho từng câu ở khung bên phải.',
  draw(c,o){ c.fillStyle='#FFFDF4'; c.strokeStyle='#8A6D3B'; c.lineWidth=3; c.fillRect(-180,-150,360,300); c.strokeRect(-180,-150,360,300); c.fillStyle='#5B4320'; c.font='700 18px '+css('--f-body'); c.textAlign='center'; c.fillText(o.icon?'':I18N.t('NỘI QUY'),0,-118);
   c.strokeStyle='#B79C6A'; c.lineWidth=2; for(let i=0;i<8;i++){ const y=-92+i*30; c.beginPath(); c.moveTo(-150,y); c.lineTo(150-((i*37)%60),y); c.stroke(); c.fillStyle='#5B4320'; c.font='600 13px '+css('--f-body'); c.textAlign='right'; if(!o.icon) c.fillText(String(i+1)+'.',-158,y+4); } }}
});
/* ---------------- dụng cụ đo ---------------- */
const RU={r20:{n:'Thước kẻ 20 cm, ĐCNN 1 mm',G:20,d:0.1,dec:1},r30:{n:'Thước kẻ 30 cm, ĐCNN 1 mm',G:30,d:0.1,dec:1},tape:{n:'Thước dây 150 cm, ĐCNN 1 cm',G:150,d:1,dec:0}};
const RO={pencil:['Bút chì',14,18],leaf:['Chiếc lá',6,11],book:['Quyển sách giáo khoa',24,27],desk:['Mặt bàn học',100,130]};
const SC={e200:{n:'Cân điện tử 240 g, ĐCNN 0,1 g',G:240,d:0.1,dec:1,ov:'OL',dig:1},e2k:{n:'Cân điện tử 2 kg, ĐCNN 1 g',G:2000,d:1,dec:0,ov:'OL',dig:1},dial:{n:'Cân đồng hồ 5 kg, ĐCNN 20 g',G:5000,d:20,dec:0,ov:'pin'}};
const SO={apple:['Quả táo',150,220],case:['Hộp bút',80,140],cup:['Cốc nước',250,350],bag:['Túi gạo',900,1200]};
const WA={sw:{n:'Đồng hồ bấm giây, ĐCNN 0,01 s',d:0.01,dec:2},clock:{n:'Đồng hồ treo tường, ĐCNN 1 s',d:1,dec:0}};
const TH={lab:{n:'Nhiệt kế (lỏng) 0 °C đến 100 °C, ĐCNN 1 °C',lo:0,hi:100,d:1,dec:0},med:{n:'Nhiệt kế y tế 35 °C đến 42 °C, ĐCNN 0,1 °C',lo:35,hi:42,d:0.1,dec:1},dig:{n:'Nhiệt kế điện tử −20 °C đến 110 °C, ĐCNN 0,1 °C',lo:-20,hi:110,d:0.1,dec:1}};
const TW={ice:['Nước đá đang tan',0,0.6],cold:['Nước lạnh',12,20],warm:['Nước ấm',35,41],hot:['Nước nóng',62,80]};
const FK={f1:{n:'Lực kế 1 N, ĐCNN 0,02 N',G:1,d:0.02,dec:2},f25:{n:'Lực kế 2,5 N, ĐCNN 0,05 N',G:2.5,d:0.05,dec:2},f5:{n:'Lực kế 5 N, ĐCNN 0,1 N',G:5,d:0.1,dec:1}};
const FO={w1:['1 quả nặng 50 g',50,50],w3:['3 quả nặng 50 g',150,150],case:['Hộp bút',90,140],bag:['Túi cát',300,420]};
const opts=m=>Object.keys(m).map(k=>[k,m[k].n||m[k][0]]);
function truth(o){ const p=o.p; switch(o.t){
  case 'mruler': { const r=RO[p.obj]; return hid('L|'+p.obj,r[1],r[2],1); }
  case 'mscale': { const r=SO[p.obj]; return hid('m|'+p.obj,r[1],r[2],1); }
  case 'mwatch': return hid('pend',0.45,0.95,2); /* chiều dài con lắc (m) */
  case 'mtherm': { const r=TW[p.water]; return hid('T|'+p.water,r[1],r[2],1); }
  case 'mforce': { const r=FO[p.obj]; return +(hid('F|'+p.obj,r[1],r[2],0)/1000*g0).toFixed(3); } } return 0; }
/* thời gian của một dao động (con lắc đơn, dao động nhỏ) */
const period=o=>2*Math.PI*Math.sqrt(truth(o)/g0);
/* thông số dụng cụ đang dùng và giá trị mà dụng cụ “thấy” (đã gồm hệ quả của thao tác sai) */
function spec(o){ const p=o.p; switch(o.t){
  case 'mruler': { const r=RU[p.tool]; return {range:[0,r.G],unit:'cm',div:r.d,dec:r.dec,noise:r.d*0.35,overrange:'pin',name:t(r.n)}; }
  case 'mscale': { const r=SC[p.tool]; return {range:[0,r.G],unit:'g',div:r.d,dec:r.dec,noise:r.d*0.3,overrange:r.ov,name:t(r.n)}; }
  case 'mwatch': { const r=WA[p.tool]; return {range:[0,9999],unit:'s',div:r.d,dec:r.dec,noise:0,overrange:'pin',name:t(r.n)}; }
  case 'mtherm': { const r=TH[p.tool]; return {range:[r.lo,r.hi],unit:'°C',div:r.d,dec:r.dec,noise:r.d*0.3,overrange:'pin',name:t(r.n)}; }
  case 'mforce': { const r=FK[p.tool]; return {range:[0,r.G],unit:'N',div:r.d,dec:r.dec,noise:r.d*0.3,overrange:'pin',name:t(r.n)}; } } }
function seen(s,o){ const p=o.p, sp=spec(o), v=truth(o);
  switch(o.t){
   case 'mruler': return v+(p.zero==='off'?1:0)+(p.eye==='tilt'?2*sp.div:0);
   case 'mscale': return v+(p.zero==='off'?(p.tool==='dial'?2:3)*sp.div:0)-(p.place==='edge'&&p.tool==='dial'?sp.div:0);
   case 'mwatch': { const w=s.x.sw_ptn||{}; return w.t||0; }
   case 'mtherm': { const th=s.x.th_ptn||{}; if(th.t0==null||th.w!==p.water) return ROOM; /* chưa nhúng vào cốc đang đo: nhiệt kế chỉ nhiệt độ phòng */ const dt=(s.time||0)-th.t0, k=1-Math.exp(-Math.max(0,dt)/6), Tin=ROOM+(v-ROOM)*k;
     return p.place==='out'?ROOM+(Tin-ROOM)*0.55:p.place==='bottom'?Tin+(v>ROOM?-1.5:1.5):Tin; }
   case 'mforce': return v*(p.hold==='t'?0.94:1)+(p.zero==='off'?2*sp.div:0); } return v; }
function read(s,o){ if(o.t==='mtherm'&&o.p.tool==='med'&&truth(o)>44&&o.p.place!=='out'){ o.p.damaged=true; }
  if(o.t==='mforce'&&truth(o)>1.5*FK[o.p.tool].G){ o.p.damaged=true; }
  if(o.p.damaged) return {v:null,text:t('Hỏng'),damaged:true};
  return MEAS.read(spec(o),seen(s,o),{s:s,key:o.t+its(s,o.t).indexOf(o),kind:o.t,o:o}); }
/* dụng cụ phù hợp: GHĐ lớn hơn giá trị cần đo và ĐCNN nhỏ nhất trong các dụng cụ đủ GHĐ */
function fits(o){ const v=truth(o), M=o.t==='mruler'?RU:o.t==='mscale'?SC:o.t==='mforce'?FK:o.t==='mtherm'?TH:o.t==='mwatch'?WA:null; if(!M) return true;
  const hi=k=>M[k].G!=null?M[k].G:M[k].hi!=null?M[k].hi:Infinity, lo=k=>M[k].lo!=null?M[k].lo:-Infinity;
  const ok=Object.keys(M).filter(k=>hi(k)>=v&&lo(k)<=v); if(!ok.length) return false; const best=Math.min(...ok.map(k=>M[k].d)); return ok.indexOf(o.p.tool)>=0&&M[o.p.tool].d===best; }
/* thao tác đúng */
function right(o){ const p=o.p; switch(o.t){ case 'mruler': return p.zero==='ok'&&p.eye==='ok'; case 'mscale': return p.zero==='ok'&&p.place==='mid'; case 'mtherm': return p.place==='in'; case 'mforce': return p.zero==='ok'&&p.hold==='v'; case 'mwatch': return true; } return true; }
const RD={};
function lcd(c,x,y,w,h,txt){ if(window.ART){ ART.lcd(c,x,y,w,h,ART.lcdText(txt),{digits:5}); return; } /* giai đoạn 5: màn LCD 7 đoạn */ c.fillStyle='#1B2A20'; c.fillRect(x,y,w,h); c.fillStyle='#9CF5A8'; c.font='600 '+Math.round(h*0.62)+'px '+css('--f-mono'); c.textAlign='right'; c.fillText(txt,x+w-6,y+h*0.74); }
Object.assign(T,{
 mruler:{n:'Thước đo chiều dài và vật cần đo',kind:'equip',w:860,h:230,d:'Chọn vật, chọn thước, đặt vạch 0 và hướng nhìn ở khung Thuộc tính, rồi đọc số chỉ ở đầu kia của vật.',p:{obj:'pencil',tool:'tape',zero:'off',eye:'tilt'},
  props:[{k:'obj',l:'Vật cần đo',type:'select',o:opts(RO)},{k:'tool',l:'Dụng cụ',type:'select',o:opts(RU)},{k:'zero',l:'Cách đặt thước',type:'select',o:[['ok','Vạch 0 trùng một đầu vật'],['off','Đầu vật đặt ở vạch 1 cm']]},{k:'eye',l:'Cách đặt mắt',type:'select',o:[['ok','Mắt nhìn vuông góc với thước, ở ngang đầu vật'],['tilt','Mắt nhìn nghiêng']]}],
  draw(c,o,s){ const r=RU[o.p.tool], L=truth(o), W=780, k=W/r.G, x0=-W/2, st=o.p.zero==='off'?1:0, ox=x0+st*k, len=Math.min(L*k,W+40-st*k);
   c.fillStyle='#C99A55'; c.strokeStyle='#7A5A2A'; c.lineWidth=1.5; if(o.p.obj==='leaf'){ c.fillStyle='#4E9A3A'; c.beginPath(); c.ellipse(ox+len/2,-46,len/2,16,0,0,7); c.fill(); c.strokeStyle='#2F6B22'; c.beginPath(); c.moveTo(ox,-46); c.lineTo(ox+len,-46); c.stroke(); }
   else { const hh=o.p.obj==='desk'?30:o.p.obj==='book'?24:12; c.fillStyle=o.p.obj==='pencil'?'#F2C230':o.p.obj==='book'?'#3E7CB1':'#B98A55'; c.fillRect(ox,-46-hh/2,len,hh); c.strokeRect(ox,-46-hh/2,len,hh); if(o.p.obj==='pencil'){ c.fillStyle='#E9C9A0'; c.beginPath(); c.moveTo(ox+len,-52); c.lineTo(ox+len+14,-46); c.lineTo(ox+len,-40); c.fill(); } if(L*k>W+40-st*k&&!o.icon){ c.fillStyle=css('--bad'); c.font='600 13px '+css('--f-body'); c.textAlign='right'; c.fillText(I18N.t('vật dài hơn thước →'),W/2+30,-70); } }
   c.fillStyle=o.p.tool==='tape'?'#F4E08A':'#EDF3F8'; c.strokeStyle=css('--ink'); c.lineWidth=1.4; c.fillRect(x0-10,-24,W+20,46); c.strokeRect(x0-10,-24,W+20,46);
   c.fillStyle='#1B2433'; c.font='11px '+css('--f-body'); c.textAlign='center'; const step=r.d; const n=Math.round(r.G/step); const every=r.G>100?10:1;
   for(let i=0;i<=n;i++){ const v=i*step, x=x0+v*k, big=Math.abs(v-Math.round(v/every)*every)<1e-9, mid=!big&&Math.abs(v*2-Math.round(v*2))<1e-9&&r.d<1; if(k*step<2.5&&!big&&!mid) continue; c.fillRect(x-0.5,-24,1,big?16:mid?11:7); if(big&&!o.icon) c.fillText(String(Math.round(v)),x,8); }
   if(!o.icon){ c.fillStyle=css('--muted'); c.textAlign='left'; c.fillText('cm',x0+W+14,8); const ex=ox+len, tilt=o.p.eye==='tilt'; c.strokeStyle=css('--accent'); c.setLineDash([5,4]); c.lineWidth=1.3; c.beginPath(); c.moveTo(Math.min(ex,W/2+20),-24); c.lineTo(Math.min(ex,W/2+20)+(tilt?60:0),-100); c.stroke(); c.setLineDash([]);
     const ey=Math.min(ex,W/2+20)+(tilt?66:0); c.fillStyle='#fff'; c.strokeStyle=css('--ink'); c.beginPath(); c.ellipse(ey,-108,14,8,0,0,7); c.fill(); c.stroke(); c.fillStyle='#2D3A4E'; c.beginPath(); c.arc(ey,-108,4,0,7); c.fill(); } }},
 mscale:{n:'Cân và vật cần cân',kind:'equip',w:300,h:250,d:'Chọn vật và loại cân. Chỉnh cân về số 0 trước khi cân, đặt vật giữa đĩa cân.',p:{obj:'apple',tool:'dial',zero:'off',place:'mid'},
  props:[{k:'obj',l:'Vật cần cân',type:'select',o:opts(SO)},{k:'tool',l:'Dụng cụ',type:'select',o:opts(SC)},{k:'zero',l:'Trước khi cân',type:'select',o:[['ok','Đã chỉnh về số 0 (nút TARE hoặc núm chỉnh)'],['off','Chưa chỉnh về số 0']]},{k:'place',l:'Đặt vật',type:'select',o:[['mid','Giữa đĩa cân'],['edge','Lệch ra mép đĩa']]}],
  draw(c,o,s){ const dig=SC[o.p.tool].dig, ex=o.p.place==='edge'?50:0; c.fillStyle='#D9DEE5'; c.strokeStyle=css('--ink'); c.lineWidth=1.5;
   if(dig){ c.fillRect(-120,10,240,90); c.strokeRect(-120,10,240,90); c.fillStyle='#B8C0CB'; c.fillRect(-100,-6,200,16); c.strokeRect(-100,-6,200,16); lcd(c,-60,40,120,36,o.icon?'0.0':(RD[o.id]||'0').replace(/ g$/,'')); if(!o.icon){ c.fillStyle=css('--muted'); c.font='11px '+css('--f-body'); c.textAlign='left'; c.fillText('g',66,66); c.fillText('TARE',-110,92); } }
   else { c.fillRect(-90,-6,180,12); c.strokeRect(-90,-6,180,12); c.fillStyle='#E6EAF0'; c.beginPath(); c.arc(0,62,58,0,7); c.fill(); c.stroke(); for(let i=0;i<=25;i++){ const a=-Math.PI*0.75+i/25*Math.PI*1.5; c.beginPath(); c.moveTo(Math.cos(a)*48,62+Math.sin(a)*48); c.lineTo(Math.cos(a)*(i%5?44:40),62+Math.sin(a)*(i%5?44:40)); c.stroke(); }
     const v=parseFloat(String(RD[o.id]||'0').replace(/\s.*$/,'').replace(',','.'))||0, a=-Math.PI*0.75+Math.min(1,v/5000)*Math.PI*1.5; c.strokeStyle=css('--bad'); c.lineWidth=2.4; c.beginPath(); c.moveTo(0,62); c.lineTo(Math.cos(a)*42,62+Math.sin(a)*42); c.stroke(); }
   const ob=SO[o.p.obj]; c.fillStyle=o.p.obj==='apple'?'#C9372C':o.p.obj==='cup'?'rgba(140,190,230,.8)':o.p.obj==='bag'?'#E8DCC0':'#4A78B5'; c.strokeStyle=css('--ink'); c.lineWidth=1.2;
   if(o.p.obj==='apple'){ c.beginPath(); c.arc(ex,-30,24,0,7); c.fill(); c.stroke(); } else if(o.p.obj==='cup'){ c.fillRect(ex-22,-58,44,52); c.strokeRect(ex-22,-58,44,52); } else if(o.p.obj==='bag'){ c.beginPath(); c.moveTo(ex-40,-6); c.lineTo(ex-30,-72); c.lineTo(ex+30,-72); c.lineTo(ex+40,-6); c.closePath(); c.fill(); c.stroke(); } else { c.fillRect(ex-46,-28,92,22); c.strokeRect(ex-46,-28,92,22); } void ob; }},
 mwatch:{n:'Con lắc và đồng hồ bấm giây',kind:'equip',w:440,h:330,d:'Bấm Bắt đầu khi con lắc qua vị trí biên, đếm đủ số dao động rồi bấm Dừng. Một dao động là quả nặng đi từ biên này sang biên kia rồi trở lại.',p:{tool:'sw',n:10},
  props:[{k:'tool',l:'Dụng cụ',type:'select',o:opts(WA)},{k:'n',l:'Số dao động cần đo',type:'select',num:true,o:[[1,'1 dao động'],[10,'10 dao động'],[20,'20 dao động']]}],
  draw(c,o,s){ const L=truth(o), T0=period(o), th=0.32*Math.cos(2*Math.PI*((s&&s.time)||0)/T0), len=150+L*80, px=-110, py=-150;
   c.strokeStyle=css('--ink'); c.lineWidth=3; c.beginPath(); c.moveTo(px-70,py); c.lineTo(px+70,py); c.stroke(); c.lineWidth=1.4; const bx=px+Math.sin(th)*len, by=py+Math.cos(th)*len; c.beginPath(); c.moveTo(px,py); c.lineTo(bx,by); c.stroke(); c.fillStyle='#6B7480'; c.beginPath(); c.arc(bx,by,13,0,7); c.fill(); c.stroke();
   c.fillStyle='#2C3442'; c.beginPath(); c.arc(130,40,72,0,7); c.fill(); c.fillStyle='#E9EEF3'; c.beginPath(); c.arc(130,40,60,0,7); c.fill(); c.fillStyle='#2C3442'; c.fillRect(120,-40,20,12); const w=s&&s.x.sw_ptn||{}; lcd(c,80,26,100,30,o.icon?'0.00':vn(w.t||0,WA[o.p.tool].dec)); if(!o.icon&&w.on){ c.fillStyle=css('--bad'); c.beginPath(); c.arc(130,80,5,0,7); c.fill(); } }},
 mtherm:{n:'Nhiệt kế và cốc nước',kind:'equip',w:260,h:330,d:'Chọn cốc nước và nhiệt kế. Bấm Nhúng nhiệt kế, chờ cột chất lỏng đứng yên rồi đọc khi bầu nhiệt kế vẫn ngập trong nước.',p:{water:'warm',tool:'lab',place:'in'},
  props:[{k:'water',l:'Cốc nước',type:'select',o:Object.keys(TW).map(k=>[k,TW[k][0]])},{k:'tool',l:'Dụng cụ',type:'select',o:opts(TH)},{k:'place',l:'Khi đọc nhiệt kế',type:'select',o:[['in','Bầu nhiệt kế ngập trong nước, không chạm đáy cốc'],['out','Nhấc nhiệt kế ra khỏi nước để đọc'],['bottom','Bầu nhiệt kế chạm đáy cốc']]}],
  draw(c,o,s){ const v=truth(o); c.strokeStyle=css('--ink'); c.lineWidth=1.6; c.fillStyle=v<5?'rgba(200,225,245,.85)':v>50?'rgba(240,170,140,.6)':'rgba(170,205,235,.6)'; c.beginPath(); c.moveTo(-70,20); c.lineTo(-60,150); c.lineTo(60,150); c.lineTo(70,20); c.closePath(); c.fill(); c.stroke();
   if(v<1){ c.fillStyle='rgba(255,255,255,.9)'; [[-30,40],[10,52],[30,36]].forEach(q=>c.fillRect(q[0],q[1],22,18)); }
   if(o.p.tool==='dig'){ const yb=o.p.place==='out'?-40:o.p.place==='bottom'?146:110; c.fillStyle='#9AA3AD'; c.fillRect(-3,yb-150,6,150); c.fillStyle='#2F6FB4'; c.fillRect(-34,yb-200,68,50); lcd(c,-28,yb-192,56,26,o.icon?'0.0':(RD[o.id]||'').replace(/ °C$/,'')); return; }
   const yb=o.p.place==='out'?-30:o.p.place==='bottom'?140:110, top=yb-260, rg=TH[o.p.tool], rv=parseFloat(String(RD[o.id]||'').replace(',','.').replace('−','-')); const f=isFinite(rv)?(rv-rg.lo)/(rg.hi-rg.lo):0;
   c.fillStyle='#F4F7FA'; c.strokeStyle=css('--ink'); c.beginPath(); c.roundRect?c.roundRect(-8,top,16,yb-top,6):c.rect(-8,top,16,yb-top); c.fill(); c.stroke(); c.fillStyle='#D42A2A'; c.beginPath(); c.arc(0,yb,10,0,7); c.fill(); c.fillRect(-3,yb-8-(yb-top-30)*Math.max(0,Math.min(1,f)),6,(yb-top-30)*Math.max(0,Math.min(1,f))+8);
   if(!o.icon){ c.fillStyle=css('--ink'); c.font='9px '+css('--f-body'); c.textAlign='left'; const n=o.p.tool==='med'?7:12; for(let i=0;i<=n;i++){ const y=yb-22-(yb-top-30)*i/n; c.fillRect(8,y,5,1); c.fillText(vn(rg.lo+(rg.hi-rg.lo)*i/n,0),15,y+3); } } }},
 mforce:{n:'Lực kế lò xo và vật treo',kind:'equip',w:220,h:380,d:'Chọn lực kế và vật treo. Chỉnh kim về vạch 0 khi chưa treo vật, cầm lực kế thẳng đứng rồi đọc số chỉ.',p:{obj:'w3',tool:'f5',zero:'off',hold:'v'},
  props:[{k:'obj',l:'Vật treo',type:'select',o:Object.keys(FO).map(k=>[k,FO[k][0]])},{k:'tool',l:'Dụng cụ',type:'select',o:opts(FK)},{k:'zero',l:'Trước khi đo',type:'select',o:[['ok','Đã chỉnh kim về vạch 0'],['off','Chưa chỉnh kim về vạch 0']]},{k:'hold',l:'Cách cầm',type:'select',o:[['v','Cầm lực kế thẳng đứng'],['t','Cầm lực kế nghiêng']]}],
  draw(c,o,s){ c.save(); if(o.p.hold==='t') c.rotate(0.35); const fk=FK[o.p.tool], rv=parseFloat(String(RD[o.id]||'0').replace(',','.'))||0, f=Math.max(0,Math.min(1.05,rv/fk.G));
   c.fillStyle='#E7EBF0'; c.strokeStyle=css('--ink'); c.lineWidth=1.5; c.fillRect(-26,-180,52,240); c.strokeRect(-26,-180,52,240); c.fillRect(-4,-196,8,16);
   c.fillStyle=css('--ink'); c.font='9px '+css('--f-body'); c.textAlign='right'; const n=Math.round(fk.G/fk.d), every=fk.G===1?10:10; for(let i=0;i<=n;i++){ const y=-160+200*i/n; c.fillRect(-2,y,i%every===0?12:7,1); if(i%every===0&&!o.icon) c.fillText(vn(i*fk.d,fk.dec<2?0:1),-6,y+3); }
   const yp=-160+200*f; c.fillStyle=css('--bad'); c.fillRect(-14,yp-1.5,30,3); c.strokeStyle=css('--ink'); c.beginPath(); c.moveTo(0,60); c.lineTo(0,84); c.stroke(); c.beginPath(); c.arc(0,90,6,0,Math.PI); c.stroke();
   const ob=o.p.obj; c.fillStyle=ob==='bag'?'#D8C59A':ob==='case'?'#4A78B5':'#8A929C'; if(ob==='w1'||ob==='w3'){ const k=ob==='w1'?1:3; for(let i=0;i<k;i++) c.fillRect(-16,98+i*20,32,18); } else c.fillRect(-30,98,60,ob==='bag'?60:30);
   if(o.p.damaged&&!o.icon){ c.fillStyle=css('--bad'); c.font='600 12px '+css('--f-body'); c.textAlign='center'; c.fillText(I18N.t('Lò xo đã hỏng'),0,-206); } c.restore(); }}
});
/* ---------------- khung kết quả ---------------- */
const QTY={mruler:['Chiều dài','cm','L'],mscale:['Khối lượng','g','m'],mwatch:['Thời gian','s','t'],mtherm:['Nhiệt độ','°C','T'],mforce:['Lực','N','F']};
const nbKey=o=>'pt_'+o.t.slice(1);
const nbCfg=(s,o)=>{ const q=QTY[o.t], sp=spec(o); return {cols:[{k:'x',l:q[0],u:q[1],dec:sp.dec,err:sp.div/2}].concat(o.t==='mwatch'?[{k:'n',l:'Số dao động',u:'',dec:0}]:[]),level:'k6',repeat:true,x:'x',y:'x',example:o.t==='mwatch'?'x/n':'x',
  hint:o.t==='mwatch'?'Đo 3 lần. Thêm cột tính thời gian một dao động = x/n.':'Đo ít nhất 3 lần, mỗi lần đặt lại dụng cụ. Kết quả là giá trị trung bình của các lần đo.'}; };
function ptnPanel(s,el,light){ const M=its(s).filter(o=>QTY[o.t]);
 if(light){ M.forEach(o=>{ const e=el.querySelector('#rd_'+o.id); if(e){ const r=read(s,o); RD[o.id]=r.text; e.textContent=o.t==='mwatch'?vn((s.x.sw_ptn||{}).t||0,WA[o.p.tool].dec)+' s':r.text; } }); return; }
 let h=''; const done=BENCH.done(s);
 its(s,'signs').forEach(()=>{ const a=s.x.sg_ptn||{}; h+='<h3>'+esc(t('Kí hiệu cảnh báo'))+'</h3><div class="ptn-q">'+ORDER.map((k,i)=>'<label>'+(i+1)+'. <select data-sg="'+i+'"'+(done?' disabled':'')+'><option value="">—</option>'+SIGNS.map((x,j)=>'<option value="'+j+'"'+(String(a[i])===String(j)?' selected':'')+'>'+esc(t(x[1]))+'</option>').join('')+'</select>'+(done?' <b class="'+(+a[i]===k?'good':'bad')+'">'+esc(t(SIGNS[k][1]))+'</b>':'')+'</label>').join('')+'</div>';
   const n=ORDER.filter((k,i)=>+a[i]===k&&a[i]!==''&&a[i]!=null).length, all=ORDER.every((k,i)=>a[i]!=null&&a[i]!=='');
   h+='<p class="msg '+(all?(n===8?'good':'bad'):'')+'">'+(all?(n===8?t('Đạt: bạn nhận đúng cả 8 kí hiệu.'):t('Chưa đạt')+': '+n+'/8 '+t('kí hiệu đúng. Xem lại hình dạng, màu nền của kí hiệu: hình thoi viền đỏ là nguy hiểm do hóa chất, tam giác vàng là cảnh báo, hình tròn đỏ là cấm, hình tròn xanh là bắt buộc.')):t('Chọn ý nghĩa cho cả 8 kí hiệu.'))+'</p>'; });
 its(s,'rules').forEach(()=>{ const a=s.x.nq_ptn||{}; h+='<h3>'+esc(t('Nội quy phòng thực hành'))+'</h3><div class="ptn-q">'+RULES.map((r,i)=>'<label class="ptn-r"><span>'+(i+1)+'. '+esc(t(r[0]))+'</span><select data-nq="'+i+'"'+(done?' disabled':'')+'><option value="">—</option><option value="1"'+(a[i]==='1'?' selected':'')+'>'+esc(t('Đúng'))+'</option><option value="0"'+(a[i]==='0'?' selected':'')+'>'+esc(t('Sai'))+'</option></select>'+(done?' <b class="'+(+a[i]===r[1]?'good':'bad')+'">'+esc(t(r[1]?'Đúng':'Sai'))+'</b>':'')+'</label>').join('')+'</div>';
   const n=RULES.filter((r,i)=>a[i]!=null&&a[i]!==''&&+a[i]===r[1]).length, all=RULES.every((r,i)=>a[i]!=null&&a[i]!=='');
   h+='<p class="msg '+(all?(n===8?'good':'bad'):'')+'">'+(all?(n===8?t('Đạt: bạn nhận đúng cả 8 câu nội quy.'):t('Chưa đạt')+': '+n+'/8 '+t('câu đúng.')):t('Chọn Đúng hoặc Sai cho cả 8 câu.'))+'</p>'; });
 M.forEach(o=>{ const q=QTY[o.t], sp=spec(o), r=read(s,o), est=(s.x.est_ptn||{})[o.t]; RD[o.id]=r.text;
  const obj=o.t==='mruler'?RO[o.p.obj][0]:o.t==='mscale'?SO[o.p.obj][0]:o.t==='mtherm'?TW[o.p.water][0]:o.t==='mforce'?FO[o.p.obj][0]:t('Con lắc đơn');
  h+='<h3>'+esc(t('Đo')+' '+lc(t(q[0])))+'</h3><div class="kv"><div><span>'+esc(t('Vật cần đo'))+'</span><b>'+esc(t(obj))+'</b></div><div><span>'+esc(t('Dụng cụ'))+'</span><b style="font-size:15px">'+esc(sp.name)+'</b></div><div><span>'+esc(t(o.t==='mwatch'?'Số chỉ đồng hồ':'Số chỉ đọc được'))+'</span><b id="rd_'+o.id+'">'+(o.t==='mwatch'?vn((s.x.sw_ptn||{}).t||0,WA[o.p.tool].dec)+' s':esc(r.text))+'</b></div></div>';
  h+='<div class="row ptn-est"><label>'+esc(t('Ước lượng trước khi đo'))+' <input data-est="'+o.t+'" inputmode="decimal" value="'+esc(est==null?'':String(est))+'"'+(done?' disabled':'')+'> '+esc(q[1])+'</label></div>';
  if(o.t==='mwatch'){ const w=s.x.sw_ptn||{}; h+='<div class="row"><button class="btn sm pri" id="swGo">'+esc(t(w.on?'Dừng':'Bắt đầu'))+'</button><button class="btn sm" id="swZero"'+(w.on?' disabled':'')+'>'+esc(t('Đặt lại về 0'))+'</button><button class="btn sm" id="ptRec_'+o.id+'"'+(w.on||!w.t?' disabled':'')+'>'+esc(t('Ghi kết quả đo'))+'</button></div>'; }
  else if(o.t==='mtherm') h+='<div class="row"><button class="btn sm" id="thIn">'+esc(t('Nhúng nhiệt kế vào cốc'))+'</button><button class="btn sm pri" id="ptRec_'+o.id+'"'+(r.v==null?' disabled':'')+'>'+esc(t('Ghi kết quả đo'))+'</button></div>';
  else h+='<div class="row"><button class="btn sm pri" id="ptRec_'+o.id+'"'+(r.v==null?' disabled':'')+'>'+esc(t('Ghi kết quả đo'))+'</button></div>';
  if(r.over) h+='<p class="msg bad">'+esc(t('Giá trị cần đo vượt quá giới hạn đo của dụng cụ. Chọn dụng cụ có GHĐ lớn hơn.'))+'</p>';
  if(r.damaged) h+='<p class="msg bad">'+esc(t(o.t==='mtherm'?'Nhiệt kế y tế bị hỏng vì nhiệt độ của nước vượt quá giới hạn đo (42 °C). Nhiệt kế y tế chỉ dùng để đo nhiệt độ cơ thể.':'Lò xo của lực kế bị kéo quá giới hạn đàn hồi nên đã hỏng. Luôn ước lượng lực trước khi đo và chọn lực kế có GHĐ phù hợp.'))+'</p>';
  if(o.t==='mtherm'&&((s.x.th_ptn||{}).t0==null||(s.x.th_ptn||{}).w!==o.p.water)) h+='<p class="hint">'+esc(t('Bấm Nhúng nhiệt kế vào cốc để bắt đầu đo.'))+'</p>';
  if(window.NOTEBOOK) h+=NOTEBOOK.html(s,nbKey(o),nbCfg(s,o));
  if(done){ const v=truth(o); h+='<p class="msg">'+esc(t('Đáp án'))+': '+(o.t==='mwatch'?esc(t('thời gian một dao động'))+' '+vn(period(o),2)+' s ('+esc(t('con lắc dài'))+' '+vn(v*100,0)+' cm)':esc(t(q[0]).toLowerCase())+' '+t('thật')+' '+vn(v,o.t==='mforce'?2:1)+' '+q[1])+'. '+esc(t(fits(o)?'Dụng cụ phù hợp.':'Dụng cụ chưa phù hợp: cần GHĐ lớn hơn giá trị đo và ĐCNN nhỏ nhất có thể.'))+' '+esc(t(right(o)?'Thao tác đúng.':'Thao tác chưa đúng nên số chỉ bị lệch.'))+'</p>'; } });
 if(!h) h='<h3>'+esc(t('Phòng thực hành, dụng cụ đo'))+'</h3><p class="hint">'+esc(t('Mở một bài trong thư viện: kí hiệu cảnh báo và nội quy, đo chiều dài, khối lượng, thời gian, nhiệt độ, lực.'))+'</p>';
 el.innerHTML=h;
 el.querySelectorAll('[data-sg]').forEach(x=>x.onchange=()=>{ (s.x.sg_ptn=s.x.sg_ptn||{})[x.dataset.sg]=x.value; BENCH.jr(s,{k:'act',a:'sign',l:t('Chọn ý nghĩa kí hiệu')+' '+(+x.dataset.sg+1)}); BENCH.change(); });
 el.querySelectorAll('[data-nq]').forEach(x=>x.onchange=()=>{ (s.x.nq_ptn=s.x.nq_ptn||{})[x.dataset.nq]=x.value; BENCH.jr(s,{k:'act',a:'rule',l:t('Đánh giá câu nội quy')+' '+(+x.dataset.nq+1)}); BENCH.change(); });
 el.querySelectorAll('[data-est]').forEach(x=>x.onchange=()=>{ const v=+String(x.value).replace(',','.'); const e=s.x.est_ptn||(s.x.est_ptn={}); if(String(x.value).trim()===''||!isFinite(v)) delete e[x.dataset.est]; else { e[x.dataset.est]=v; BENCH.jr(s,{k:'act',a:'est',l:t('Ước lượng trước khi đo')+': '+vn(v,2)}); } BENCH.change(); });
 M.forEach(o=>{ const b=el.querySelector('#ptRec_'+o.id); if(b) b.onclick=()=>{ const r=read(s,o); if(r.v==null) return; const row={x:o.t==='mwatch'?MEAS.round((s.x.sw_ptn||{}).t||0,WA[o.p.tool].d):r.v}; if(o.t==='mwatch') row.n=o.p.n; NOTEBOOK.add(s,nbKey(o),row); BENCH.change(); };
   if(window.NOTEBOOK) NOTEBOOK.bind(el,s,nbKey(o),nbCfg(s,o)); });
 const go=el.querySelector('#swGo'); if(go) go.onclick=()=>{ const w=s.x.sw_ptn||(s.x.sw_ptn={t:0,on:false}); w.on=!w.on; BENCH.change(); };
 const z=el.querySelector('#swZero'); if(z) z.onclick=()=>{ s.x.sw_ptn={t:0,on:false}; BENCH.change(); };
 const ti=el.querySelector('#thIn'); if(ti) ti.onclick=()=>{ const o=its(s,'mtherm')[0]; s.x.th_ptn={t0:s.time||0,w:o?o.p.water:''}; BENCH.change(); }; }
H.ptn={tip:'Chọn vật, dụng cụ và cách thao tác ở khung Thuộc tính; ước lượng trước khi đo; đọc số chỉ rồi bấm Ghi kết quả đo.',
 panel(s,el,light){ ptnPanel(s,el,light); },
 tick(s,dt){ s.time=(s.time||0)+dt; let ch=false; if(its(s,'mwatch').length){ const w=s.x.sw_ptn; if(w&&w.on) w.t=(w.t||0)+dt; ch=true; } if(its(s,'mtherm').length&&s.x.th_ptn) ch=true; return ch; }};
D.cats=D.cats.concat([{n:'An toàn phòng thực hành',bench:'ptn',items:['signs','rules']},{n:'Dụng cụ đo',bench:'ptn',items:['mruler','mscale','mwatch','mtherm','mforce']}]);
const A=(s,tp,x,y,p)=>BENCH.addItem(s,tp,x,y,p);
const TPL=[['Kí hiệu cảnh báo và quy định an toàn trong phòng thực hành',s=>{ s.bench='ptn'; A(s,'signs',330,300); A(s,'rules',830,300); }],
 ['Đo chiều dài bằng thước',s=>{ s.bench='ptn'; A(s,'mruler',500,300); }],
 ['Đo khối lượng bằng cân',s=>{ s.bench='ptn'; A(s,'mscale',500,320); }],
 ['Đo thời gian bằng đồng hồ bấm giây',s=>{ s.bench='ptn'; A(s,'mwatch',500,320); }],
 ['Đo nhiệt độ bằng nhiệt kế',s=>{ s.bench='ptn'; A(s,'mtherm',500,330); }],
 ['Đo lực bằng lực kế lò xo',s=>{ s.bench='ptn'; A(s,'mforce',500,320); }]];
D.templates=D.templates.concat(TPL.map(x=>[x[0],x[1],'ptn']));
/* ---------------- quy trình và đáp án tự chấm ---------------- */
if(window.LABFLOW){
 const dev=(s,tp)=>its(s,tp)[0];
 const steps=tp=>[
  {id:'est',l:'Ước lượng giá trị cần đo',check:s=>(s.x.est_ptn||{})[tp]!=null},
  {id:'tool',l:'Chọn dụng cụ có GHĐ và ĐCNN phù hợp',after:['est'],check:s=>{ const o=dev(s,tp); return !!o&&fits(o)&&!o.p.damaged; },why:'Ước lượng trước giúp chọn được dụng cụ có GHĐ đủ lớn.'},
  {id:'set',l:tp==='mwatch'?'Bấm đồng hồ khi con lắc ở vị trí biên, đếm đủ số dao động':tp==='mtherm'?'Nhúng nhiệt kế, chờ cột chất lỏng đứng yên, đọc khi bầu nhiệt kế còn trong nước':'Thao tác đúng: chỉnh số 0, đặt dụng cụ và mắt đúng cách',after:['tool'],check:(s,j,c)=>{ const o=dev(s,tp); if(!o) return false; if(tp==='mwatch') return c.ev('btn',e=>e.id==='swGo'); if(tp==='mtherm') return c.ev('btn',e=>e.id==='thIn')&&right(o); return right(o); }},
  {id:'rec',l:'Đọc và ghi kết quả, đo ít nhất 3 lần',after:['set'],check:s=>{ const o=dev(s,tp); return !!o&&window.NOTEBOOK&&NOTEBOOK.state(s,nbKey(o)).rows.length>=3; }},
  {id:'ans',l:'Nhập kết quả đo (giá trị trung bình)',after:['rec'],check:(s,j,c)=>c.ans()}];
 const ans=(tp,l,u,dec,val,tol)=>({l:l,u:u,dec:dec,val:s=>{ const o=dev(s,tp); return o?val(o):NaN; },tol:s=>{ const o=dev(s,tp); return o?tol(o):0.05; }});
 const rel=o=>{ const sp=spec(o), v=Math.abs(truth(o))||1; return Math.max(0.01,1.6*sp.div/v); };
 LABFLOW.flow('ly',{
  'Kí hiệu cảnh báo và quy định an toàn trong phòng thực hành':{steps:[
    {id:'sg',l:'Chọn ý nghĩa cho cả 8 kí hiệu cảnh báo',check:s=>ORDER.every((k,i)=>(s.x.sg_ptn||{})[i]!=null&&(s.x.sg_ptn||{})[i]!=='')},
    {id:'nq',l:'Đánh giá Đúng / Sai cho cả 8 câu nội quy',check:s=>RULES.every((r,i)=>(s.x.nq_ptn||{})[i]!=null&&(s.x.nq_ptn||{})[i]!=='')},
    {id:'ppe',l:'Đeo kính bảo hộ trước khi vào làm thí nghiệm',check:(s,j,c)=>c.ppe()}]},
  'Đo chiều dài bằng thước':{steps:steps('mruler'),answer:ans('mruler','Chiều dài của vật','cm',1,o=>truth(o),rel)},
  'Đo khối lượng bằng cân':{steps:steps('mscale'),answer:ans('mscale','Khối lượng của vật','g',1,o=>truth(o),rel)},
  'Đo thời gian bằng đồng hồ bấm giây':{steps:steps('mwatch'),answer:ans('mwatch','Thời gian của một dao động','s',2,o=>period(o),()=>0.05)},
  'Đo nhiệt độ bằng nhiệt kế':{steps:steps('mtherm'),answer:ans('mtherm','Nhiệt độ của nước','°C',1,o=>truth(o),o=>Math.max(0.02,1.6*spec(o).div/Math.max(1,Math.abs(truth(o)))))},
  'Đo lực bằng lực kế lò xo':{steps:steps('mforce'),answer:ans('mforce','Độ lớn của lực','N',2,o=>truth(o),rel)}});
}
window.PTN={truth:truth,spec:spec,seen:seen,read:read,fits:fits,right:right,period:period,SIGNS:SIGNS,ORDER:ORDER,RULES:RULES};
})();
