/* ===== Vật lý: vẽ lại dụng cụ đo dùng chung (giai đoạn 5, đợt 1 – kế hoạch mục 5.4) =====
   Theo quy chuẩn hình ảnh “Phòng thực hành” (thinghiem/art.js, docs/thi-nghiem/QUY-CHUAN-HINH-ANH.md): đồng hồ bảng có cung thang đo theo ĐCNN thật,
   gương chống thị sai, kim có quán tính, vít chỉnh không, chốt đỏ (+) / đen (−); máy đo hiện số có màn LCD 7 đoạn. Số trên mặt máy hiện số là số chỉ MEAS
   (cùng khóa với khung kết quả) nên hình và bảng khớp nhau. Thông số đã đối chiếu với TT38/2021 (THCS) và TT39/2021 (THPT) ngày 21/11/2026; bảng đối chiếu ở docs/thi-nghiem/THONG-SO-THIET-BI.md.
   Hình cũ vẫn nằm trong b_phys*.js; tệp này chỉ thay hàm draw, thêm zoom (ô Cận cảnh) và dòng thông số cho kho dụng cụ. */
(function(){
if(!window.ART) return;
const P=window.PHYS, T=P.T, A=ART, PI=Math.PI;
const txt=(c,t,x,y,o)=>{ o=o||{}; c.save(); c.fillStyle=o.c||'#20242A'; c.font=(o.w||600)+' '+(o.s||9)+'px '+(o.f||css('--f-body')); c.textAlign=o.a||'center'; c.textBaseline='middle'; c.fillText(t,x,y); c.restore(); };
const upright=(c,o,fn)=>{ c.save(); c.rotate(-(o.rot||0)*PI/180); fn(); c.restore(); }; /* chữ, số luôn đứng thẳng khi thiết bị xoay */
/* ---- ampe kế, vôn kế: đồng hồ bảng 100 × 80 mm ---- */
const LAB={'0.006':['0','2','4','6'],'0.06':['0','20','40','60'],'1':['0','0,2','0,4','0,6','0,8','1'],'3':['0','1','2','3'],'6':['0','1','2','3','4','5','6'],'12':['0','2','4','6','8','10','12']};
const TICKS=sp=>Math.round((sp.range[1]-sp.range[0])/sp.div); /* vạch theo đúng ĐCNN của thang */
const LKEY=(o)=>o.t==='ammeter'?(P.AMR[o.p.rng]?o.p.rng:'1'):(P.VMR[o.p.rng]?o.p.rng:'12');
function meterSpecOf(o){ return P.meterSpec(o); }
function meterDraw(c,o,s){ const sp=meterSpecOf(o), am=o.t==='ammeter', unit=sp.unit, rng=o.p.rng;
  A.casing(c,-46,-38,92,74,6,'dark');
  c.save(); c.strokeStyle='#5E6670'; c.lineWidth=3; c.beginPath(); c.moveTo(-50,22); c.lineTo(-42,22); c.moveTo(42,22); c.lineTo(50,22); c.stroke(); c.restore(); /* tai chốt nối */
  if(sp.digital){ upright(c,o,()=>{ const r=P.res(o), rd=!o.icon&&r?P.meterRead(s,o,am?r.I:r.U):null; c.fillStyle='#1E242C'; A.rr(c,-40,-33,80,36,4); c.fill();
      A.lcd(c,-36,-29,72,24,rd?(rd.damaged?'----':A.lcdText(rd.text)):'0.000',{digits:5,unit:unit}); txt(c,'DC',-30,8,{c:'#AEB9C8',s:6});
      A.post(c,-30,22,'red'); A.post(c,30,22,'black'); txt(c,'+',-30,11,{c:'#F2B8B5',s:8}); txt(c,'−',30,11,{c:'#D7DCE2',s:8});
      txt(c,I18N.t('Ampe kế'),0,14,{c:'#D7DCE2',s:6.5,w:500}); txt(c,'0 – 1 A · 1 mA',0,26,{c:'#D7DCE2',s:6,w:500});
      if(rd&&rd.damaged) txt(c,I18N.t('Đứt cầu chì'),0,46,{c:'#B3261E',s:9}); }); return; } /* thang 1 A hiện số */
  upright(c,o,()=>{ c.save(); c.translate(0,-15); A.cache(c,'dial|'+o.t+'|'+rng,78,40,g=>{ const n=TICKS(sp), lb=LAB[LKEY(o)]||['0',String(sp.range[1])], mj=n/(lb.length-1); A.dialFace(g,{w:76,h:38,cy:15,R:24,a0:-PI*0.8,a1:-PI*0.2,n:n,maj:mj,mid:mj/2,labels:lb,unit:unit,fs:6,ufs:9,sub:'DC'}); }); c.restore();
    const r=P.res(o), rd=!o.icon&&r?P.meterRead(s,o,am?r.I:r.U):null, fr=rd&&rd.v!=null?(rd.v-sp.range[0])/(sp.range[1]-sp.range[0]):rd&&rd.over?1.03:0;
    const f=A.needleFrac(o,Math.max(-0.02,Math.min(1.03,fr))), a=-PI*0.8+PI*0.6*f; A.needle(c,0,0,24,a,rd&&rd.damaged?'#B3261E':'#141414');
    A.post(c,-30,22,'red'); A.post(c,30,22,'black'); txt(c,'+',-30,11,{c:'#F2B8B5',s:8}); txt(c,'−',30,11,{c:'#D7DCE2',s:8});
    txt(c,I18N.t(am?'Ampe kế':'Vôn kế'),0,14,{c:'#D7DCE2',s:6.5,w:500}); txt(c,sp.l.replace(/\s*\(.*\)/,''),0,26,{c:'#D7DCE2',s:6,w:500});
    if(rd&&rd.damaged){ txt(c,I18N.t('Đứt cầu chì'),0,46,{c:'#B3261E',s:9}); } }); }
['ammeter','voltmeter'].forEach(k=>{ const tp=T[k]; if(!tp) return; tp.draw=meterDraw; tp.terms=()=>[[-50,22],[50,22]]; tp.ownShadow=false;
  tp.spec=k==='ammeter'?'Thang 1 A hiện số (1 mA), 3 A kim (ĐCNN 0,1 A); thêm 6 mA, 60 mA':'Thang 6 V / 12 V, ĐCNN 0,1 V (cấp chính xác 2,5)';
  tp.zoom={kind:'dial',value(s,o){ const sp=meterSpecOf(o); if(sp.digital) return null; const r=P.res(o), rd=r?P.meterRead(s,o,k==='ammeter'?r.I:r.U):null; return {v:rd&&rd.v!=null?rd.v:sp.range[0],lo:sp.range[0],hi:sp.range[1],div:sp.div,unit:sp.unit,labels:LAB[LKEY(o)],maj:TICKS(sp)/((LAB[LKEY(o)]||[0,0]).length-1),mid:TICKS(sp)/((LAB[LKEY(o)]||[0,0]).length-1)/2,par:0.9,text:rd?rd.text:'—'}; }}; });
/* ---- nguồn điện một chiều: vỏ máy, màn LCD, núm chỉnh, chốt đỏ / đen ---- */
if(T.dcsrc){ T.dcsrc.spec='Một chiều 0 – 24 V (3 A), bước 0,5 V'; T.dcsrc.draw=function(c,o){ A.casing(c,-56,-38,112,76,6,'grey');
  c.save(); c.strokeStyle='#5E6670'; c.lineWidth=3; c.beginPath(); c.moveTo(-65,22); c.lineTo(-38,22); c.moveTo(38,22); c.lineTo(65,22); c.stroke(); c.restore();
  upright(c,o,()=>{ A.lcd(c,-46,-31,58,22,vn(o.p.E,1).replace(',','.'),{digits:4,unit:'V',bg:'#A9C3A0'}); const g=c.createRadialGradient(28,-22,1,30,-20,11); g.addColorStop(0,'#F2F4F6'); g.addColorStop(1,'#6B737D'); c.fillStyle=g; c.beginPath(); c.arc(30,-20,10,0,7); c.fill(); c.strokeStyle='#3A3F45'; c.lineWidth=1; c.stroke();
   const a=-PI*0.75+Math.min(1,o.p.E/24)*PI*1.5; c.strokeStyle='#1B1B1B'; c.lineWidth=1.8; c.beginPath(); c.moveTo(30,-20); c.lineTo(30+Math.cos(a)*8,-20+Math.sin(a)*8); c.stroke();
   A.post(c,-30,22,'black'); A.post(c,30,22,'red'); txt(c,'−',-30,9,{s:10,c:'#20242A'}); txt(c,'+',30,9,{s:10,c:'#B3261E'}); txt(c,'DC 0–24 V',0,2,{s:6,w:500,c:'#4A5563'}); }); }; }
/* ---- cổng quang điện: chạc chữ U bằng nhựa đen, đèn phát hồng ngoại đỏ, dây cáp ---- */
if(T.gate){ T.gate.draw=function(c,o){ c.fillStyle='#22262C'; A.rr(c,-17,-40,8,62,2); c.fill(); A.rr(c,9,-40,8,62,2); c.fill(); A.rr(c,-17,-44,34,8,2); c.fill(); c.fillStyle='#E53935'; c.beginPath(); c.arc(-9,-22,2.2,0,7); c.fill(); c.fillStyle='rgba(229,57,53,.25)'; c.fillRect(-9,-23,18,2); c.strokeStyle='#3A3F45'; c.lineWidth=2; c.beginPath(); c.moveTo(0,-44); c.quadraticCurveTo(0,-56,14,-56); c.stroke(); };
  T.gate.spec='Cổng quang điện hồng ngoại, dây tín hiệu 1,5 – 2 m, phích 5 chân'; }
/* ---- đồng hồ đo thời gian hiện số: 3 màn LCD Δt₁, Δt₂, t₁₂ (số chỉ MEAS, ĐCNN 0,001 s) ---- */
if(T.timer){ T.timer.spec='Hai thang 9,999 s (ĐCNN 0,001 s) và 99,99 s'; T.timer.draw=function(c,o,s){ A.casing(c,-73,-38,146,76,6,'blue'); const r=s&&s.x.run_co, g=r?r.gates:[];
  const rv=(v,k)=>v==null||!window.MEAS||o.icon?'----':A.lcdText(MEAS.r(s,'timer',v,'gate'+k).text);
  [['Δt₁',g[0]?g[0].dt:null,'dt1'],['Δt₂',g[1]?g[1].dt:null,'dt2'],['t₁₂',g[0]&&g[1]?g[1].t-g[0].t:null,'t12']].forEach((q,i)=>{ const y=-31+i*22; txt(c,q[0],-56,y+9,{c:'#E3ECF5',s:9,w:600}); A.lcd(c,-42,y,88,18,rv(q[1],q[2]),{digits:5,bg:'#B7CBB0'}); txt(c,'s',54,y+9,{c:'#E3ECF5',s:9}); }); }; }
/* ---- nhiệt kế điện tử cầm tay, oát kế – jun kế, cân điện tử (bàn Nhiệt) ---- */
const N=P.nhiet;
if(T.thermo&&N){ T.thermo.spec='−20 °C đến 110 °C, độ phân giải 0,1 °C'; T.thermo.draw=function(c,o,s){ A.casing(c,-42,-28,84,46,6,'cream'); let tx='----';
  if(s&&!o.icon&&window.MEAS){ const q=s.x.cal_nhiet; if(N.one(s,'nhiet','calor')&&q) tx=A.lcdText(N.NHT(s).T(q.T).text); else if(N.one(s,'nhiet','syringe')) tx=A.lcdText(MEAS.r(s,'thermo',N.gasT(s)-273.15,'gT').text); }
  A.lcd(c,-35,-22,70,24,tx,{digits:4,unit:'°C'}); c.strokeStyle='#3A3F45'; c.lineWidth=2; c.beginPath(); c.moveTo(0,18); c.quadraticCurveTo(0,30,8,34); c.stroke(); A.metal(c,6,32,4,12,true); }; }
if(T.joule&&N){ T.joule.spec='Oát kế 0 – 25 V, 0 – 3 A, công suất 0,01 W; điện năng 1 J'; T.joule.draw=function(c,o,s){ A.casing(c,-54,-34,108,68,6,'grey'); const q=s&&s.x.cal_nhiet, h=s&&N.one(s,'nhiet','heater');
  A.lcd(c,-46,-28,92,22,String(q&&q.on&&h?h.p.P:0),{digits:4,unit:'W'}); A.lcd(c,-46,0,92,22,q&&window.MEAS&&!o.icon?A.lcdText(N.NHT(s).Q(q).text):'0',{digits:6,unit:'J'}); A.post(c,-40,28,'red'); A.post(c,40,28,'black'); }; }
if(T.scale&&N){ T.scale.spec='GHĐ 240 g, ĐCNN 0,1 g'; T.scale.draw=function(c,o,s){ A.casing(c,-58,-4,116,26,4,'grey'); A.metal(c,-50,-14,100,7); const q=s&&s.x.cal_nhiet, m=q?q.mw:0; /* cân lượng chất lỏng (GHĐ 240 g) */
  A.lcd(c,-30,0,60,18,s&&!o.icon&&window.MEAS?A.lcdText(MEAS.r(s,'bal',m*1000,'scale').text):'0.0',{digits:5,unit:'g'}); }; }
/* ---- áp kế kiểu Bourdon: vành kim loại, mặt số 0 – 400 kPa (ĐCNN 5 kPa trên mặt), kim có quán tính ---- */
const GL=['0','50','100','150','200','250'];
if(T.gauge&&N){ T.gauge.spec='0 – 250 kPa, vạch chia 5 kPa'; T.gauge.ownShadow=false; T.gauge.draw=function(c,o,s){ const p=s&&!o.icon&&N.one(s,'nhiet','syringe')&&window.MEAS?MEAS.r(s,'pgauge',N.gasP(s)/1000,'p').v:0;
  c.save(); const g=c.createLinearGradient(-36,-36,36,36); g.addColorStop(0,'#E8ECEF'); g.addColorStop(0.5,'#8E969F'); g.addColorStop(1,'#D1D6DB'); c.fillStyle=g; c.beginPath(); c.arc(0,0,37,0,7); c.fill(); c.restore();
  upright(c,o,()=>{ A.cache(c,'gauge',64,64,g2=>{ g2.fillStyle='#FBFAF4'; g2.beginPath(); g2.arc(0,0,31,0,7); g2.fill(); g2.strokeStyle='#22262B'; g2.lineWidth=0.8; g2.beginPath(); g2.arc(0,0,24,PI*0.75,PI*2.25); g2.stroke();
     for(let i=0;i<=50;i++){ const a=PI*0.75+i/50*PI*1.5, big=i%10===0, mid=i%5===0; g2.lineWidth=big?1:0.5; g2.beginPath(); g2.moveTo(Math.cos(a)*24,Math.sin(a)*24); g2.lineTo(Math.cos(a)*(big?29:mid?27.5:26),Math.sin(a)*(big?29:mid?27.5:26)); g2.stroke(); }
     g2.fillStyle='#22262B'; g2.font='500 5.5px '+css('--f-body'); g2.textAlign='center'; g2.textBaseline='middle'; GL.forEach((t,i)=>{ const a=PI*0.75+i/5*PI*1.5; g2.fillText(t,Math.cos(a)*18,Math.sin(a)*18); }); g2.font='700 7px '+css('--f-body'); g2.fillText('kPa',0,12); });
    const f=A.needleFrac(o,Math.min(1.02,p/250)), a=PI*0.75+f*PI*1.5; A.needle(c,0,0,24,a,'#B3261E'); });
  A.metal(c,-4,34,8,10,true); };
  T.gauge.zoom={kind:'dial',value(s,o){ const v=N.one(s,'nhiet','syringe')&&window.MEAS?MEAS.r(s,'pgauge',N.gasP(s)/1000,'p').v:0; return {v:v,lo:0,hi:250,div:5,unit:'kPa',labels:GL,maj:10,mid:5,par:1}; }}; }
/* ---- lực kế lò xo (bàn Tĩnh học): ống kim loại có vạch 0,1 N (TT39 Vật lí mục 11: lực kế 5 N, ĐCNN 0,1 N), con trỏ đỏ, móc ---- */
const L=P.lever;
if(T.sbal&&L){ T.sbal.spec='GHĐ 5 N, ĐCNN 0,1 N'; T.sbal.draw=function(c,o,s){ const lv=s&&L.one(s,'tinh','lever'); if(lv&&o.p.hole!=null&&!o.icon){ const q=L.holeW(s,lv,o.p.hole); c.strokeStyle='#3A3F45'; c.lineWidth=1.2; c.beginPath(); c.moveTo(0,48); c.lineTo(q[0]-o.x,q[1]-o.y); c.stroke(); }
  const F=o.p.F||0, v=window.MEAS&&s&&!o.icon?L.LK(s,F,'lv'+(L.solve(s)||{F:[]}).F.findIndex(f=>f.o===o)).v:F;
  A.metal(c,-12,-50,24,92,true); c.fillStyle='#F4F1E6'; c.fillRect(-7,-44,14,80); c.strokeStyle='#2A2E33'; c.lineWidth=0.5;
  for(let i=0;i<=100;i++){ const y=-40+i*0.72; if(i%2) continue; c.beginPath(); c.moveTo(-7,y); c.lineTo(i%20===0?0:i%10===0?-2:-4,y); c.stroke(); if(i%20===0&&!o.icon) txt(c,String(i/20),4,y,{s:5,w:600,a:'left'}); }
  c.fillStyle='#B3261E'; c.fillRect(-9,-40+Math.min(76,(v||0)*14.4)-1,18,2.2); A.metal(c,-2,42,4,8,true); c.strokeStyle='#3A3F45'; c.lineWidth=1.4; c.beginPath(); c.arc(0,52,3.5,PI*1.2,PI*2.9); c.stroke(); A.metal(c,-3,-58,6,8,true); };
  T.sbal.zoom={kind:'vscale',value(s,o){ const F=o.p.F||0, v=window.MEAS?L.LK(s,F,'lv'+(L.solve(s)||{F:[]}).F.findIndex(f=>f.o===o)).v:F; return {v:v||0,lo:0,hi:5,div:0.1,unit:'N',maj:10,mid:5,ldec:0,dir:1,pointer:true,span:9,par:0.9}; }}; }
/* ---- bàn Phòng thực hành: dụng cụ đo dùng màn LCD 7 đoạn, thêm ô Cận cảnh ---- */
const PT=window.PTN;
if(PT){ const thermZ={kind:'vscale',value(s,o){ if(o.p.tool==='dig') return null; const r=PT.read(s,o), sp=PT.spec(o); return {v:r.v==null?sp.range[0]:r.v,lo:sp.range[0],hi:sp.range[1],div:sp.div,unit:'°C',maj:sp.div<1?10:10,mid:5,ldec:0,dir:-1,fill:'rgba(212,42,42,.85)',edge:'#8E1B1B',span:8,par:0.8}; }};
  if(T.mtherm) T.mtherm.zoom=thermZ;
  if(T.mforce) T.mforce.zoom={kind:'vscale',value(s,o){ const r=PT.read(s,o), sp=PT.spec(o); return {v:r.v==null?0:r.v,lo:0,hi:sp.range[1],div:sp.div,unit:'N',maj:sp.div<0.05?50:10,mid:5,ldec:sp.div<0.05?1:0,dir:1,pointer:true,span:8,par:0.9}; }};
  ['mruler','mscale','mwatch','mtherm','mforce'].forEach(k=>{ if(T[k]) T[k].spec={mruler:'Thước kẻ 20 cm / 30 cm (ĐCNN 1 mm), thước dây 150 cm (1 cm)',mscale:'Cân điện tử 240 g (0,1 g), 2 kg (1 g); cân đồng hồ 5 kg (20 g)',mwatch:'Đồng hồ bấm giây ĐCNN 0,01 s',mtherm:'Nhiệt kế lỏng 0 – 100 °C (1 °C), y tế (0,1 °C), điện tử −20 – 110 °C (0,1 °C)',mforce:'Lực kế 1 N (0,02 N), 2,5 N (0,05 N), 5 N (0,1 N)'}[k]; }); }
/* ---- khối lượng riêng: cân và bình chia độ có ô Cận cảnh của bình chia độ ---- */
})();
