/* ===== Hóa học: vẽ lại buret và máy đo pH (giai đoạn 5, đợt 1 – dụng cụ đo dùng chung) =====
   Buret 25 mL trên giá (TT39 – Hóa học, bộ dụng cụ thí nghiệm phân tích thể tích: vạch 0 – 25 mL, độ chia 0,05 mL, khóa Teflon): thanh giá, đế kim loại, kẹp; ống thủy tinh có vạch mỗi 0,5 mL (vạch dài mỗi 1 mL, số mỗi 5 mL; vạch 0,05 mL chỉ hiện ở ô Cận cảnh), mặt khum lõm, khóa nhựa PTFE, giọt rơi khi mở khóa.
   Ô Cận cảnh: vạch buret ngang tầm mắt, đáy mặt khum đúng bằng số chỉ buret (MEAS, đọc tới 0,05 mL).
   Máy đo pH cầm tay: thân nhựa, màn LCD 7 đoạn hiện số chỉ MEAS (0,01), đầu đo thủy tinh. Thông số điển hình, xem docs/thi-nghiem/THONG-SO-THIET-BI.md. */
(function(){
if(!window.ART||!window.CHEM||!CHEM.tit) return;
const T=CHEM.T, A=ART, X=CHEM.tit, PI=Math.PI;
if(T.burette){ T.burette.spec='Buret 25 mL, độ chia 0,05 mL; vạch dài mỗi 1 mL';
  T.burette.draw=function(c,o,s){ const q=(s&&s.x.ti_td)||{V:0}, k=11.6, top=-180, colr=o.p.tit==='KMnO4'?'rgba(142,44,154,.78)':'rgba(170,205,235,.75)';
   A.metal(c,-44,198,88,12); A.metal(c,-38,-202,6,402,true); A.metal(c,-36,-152,34,6); c.fillStyle='#3A3F45'; A.rr(c,-10,-156,20,14,3); c.fill(); /* kẹp buret */
   const lv=top+Math.min(25,q.V)*k;
   A.glass(c,()=>{ A.rr(c,-8,-192,16,304,4); },[-8,-192,16,304]);
   c.save(); A.rr(c,-7,-191,14,302,3); c.clip(); c.fillStyle=colr; c.fillRect(-7,lv,14,112-lv); c.strokeStyle=o.p.tit==='KMnO4'?'#5E1B66':'rgba(40,80,120,.9)'; c.lineWidth=1.2; c.beginPath(); c.moveTo(-7,lv-2.5); c.quadraticCurveTo(0,lv+2.5,7,lv-2.5); c.stroke(); c.restore();
   c.strokeStyle='#22262B'; for(let i=0;i<=50;i++){ const y=top+i*k/2; c.lineWidth=i%2?0.5:0.9; c.beginPath(); c.moveTo(-8,y); c.lineTo(i%2?-4:1,y); c.stroke(); if(i%10===0&&!o.icon){ c.fillStyle='#22262B'; c.font='500 7px '+css('--f-body'); c.textAlign='left'; c.textBaseline='middle'; c.fillText(String(i/2),11,y); } }
   c.fillStyle='rgba(205,228,245,.5)'; c.fillRect(-3,112,6,6); c.fillStyle='#E9E3D2'; A.rr(c,-11,116,22,9,2); c.fill(); c.strokeStyle='#8A8270'; c.lineWidth=0.8; c.stroke(); c.fillStyle='#E9E3D2'; c.fillRect(q.auto?-1.5:-14,118,q.auto?3:28,4); /* khóa: ngang là đóng, dọc là mở */
   c.fillStyle='rgba(205,228,245,.6)'; c.beginPath(); c.moveTo(-3,125); c.lineTo(3,125); c.lineTo(1,142); c.lineTo(-1,142); c.fill();
   if(q.auto&&s){ c.fillStyle=o.p.tit==='KMnO4'?'#8E2C9A':'#7FB3E0'; c.beginPath(); c.arc(0,148+((s.time*80)%14),2.4,0,7); c.fill(); } };
  T.burette.zoom={kind:'vscale',value(s,o){ const st=X.state(s); if(!st) return null; const r=X.bur(s,st); return {v:r.v==null?0:r.v,lo:0,hi:25,div:0.05,unit:'mL',maj:20,mid:10,ldec:0,dir:1,fill:o.p.tit==='KMnO4'?'rgba(142,44,154,.75)':'rgba(140,190,235,.7)',span:9,par:1}; }}; }
if(T.tflask) T.tflask.spec='Mẫu lấy bằng pipet 10 mL, độ chia 0,1 mL (TT39 sửa bởi TT26/2023)';
if(T.phmeter){ T.phmeter.spec='pH 0,00 – 14,00, độ phân giải 0,01';
  T.phmeter.draw=function(c,o,s){ A.casing(c,-28,-72,56,82,8,'dark'); let v='--.--'; if(s&&!o.icon&&window.MEAS){ const t=X.near(s,o); if(t&&t.p!=null) v=A.lcdText(X.ph(s,t.p).text); }
   A.lcd(c,-23,-64,46,22,v,{digits:4}); c.fillStyle='#AEB9C8'; c.font='600 9px '+css('--f-body'); c.textAlign='center'; c.fillText('pH',0,-30); [-12,0,12].forEach(x=>{ c.fillStyle='#525B67'; c.beginPath(); c.arc(x,-14,4,0,7); c.fill(); });
   c.strokeStyle='#5B6A82'; c.lineWidth=3; c.beginPath(); c.moveTo(0,10); c.lineTo(0,58); c.stroke(); A.glass(c,()=>{ A.rr(c,-4,56,8,16,4); },[-4,56,8,16]); }; }
})();
