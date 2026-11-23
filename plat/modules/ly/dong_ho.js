/* ===== Vật lý: đồng hồ đo điện đa năng, cảm biến điện thế, cảm biến dòng điện (giai đoạn 5 – phần còn lại của đợt 1) =====
   Đồng hồ đo điện đa năng hiện số (TT38 KHTN I.7, TT39 Vật lí I.6): màn LCD 4 chữ số có dấu, núm xoay chọn chức năng và thang đo
   (V⎓ 600 mV, 6 V, 60 V, 600 V; A⎓ 600 µA, 60 mA, 600 mA, 10 A), ba lỗ cắm A – VΩ – COM. Vặn núm sang A thì dây đỏ chuyển sang lỗ A
   (cực nối thứ nhất dời chỗ) và đồng hồ có điện trở rất nhỏ như ampe kế; sang V thì dây đỏ ở lỗ VΩ, điện trở 10 MΩ như vôn kế.
   Mắc đồng hồ ở chức năng đo dòng song song với nguồn thì dòng lớn làm đứt cầu chì (vượt 2 lần giới hạn đo), có nút Thay cầu chì đồng hồ.
   Cảm biến điện thế ±6 V – 0,01 V và cảm biến dòng điện ±1 A – 1 mA (TT39 Vật lí I.15, I.16 do TT26/2023 bổ sung): hộp cảm biến có hai dây,
   số đo hiện trên màn của bộ thu nhận số liệu gắn kèm. Thông số, bộ nhận biết isA / isV / isMeter ở b_phys.js; điện trở trong bộ giải mạch ở b_phys2.js. */
(function(){
if(!window.ART||!window.PHYS||!PHYS.MMR) return;
const P=window.PHYS, T=P.T, A=ART, PI=Math.PI, D=BENCH.def('ly');
const txt=(c,t,x,y,o)=>{ o=o||{}; c.save(); c.fillStyle=o.c||'#20242A'; c.font=(o.w||600)+' '+(o.s||9)+'px '+(o.f||css('--f-body')); c.textAlign=o.a||'center'; c.textBaseline='middle'; c.fillText(t,x,y); c.restore(); };
const upright=(c,o,fn)=>{ fn(); }; /* chữ quay cùng thiết bị: dụng cụ cao, quay riêng phần trong thì lệch lỗ cắm */
const MK=Object.keys(P.MMR);
const reading=(s,o)=>{ const r=P.res(o); if(!r||o.icon) return null; const v=o.bench==='xc'&&P.meterVal?P.meterVal(o,r):(P.isA(o)?r.I:r.U); return P.meterRead(s,o,v); };

/* ---------- đồng hồ đo điện đa năng ---------- */
const KNOB=[['V0.6',-150,'600m'],['V6',-125,'6'],['V60',-100,'60'],['V600',-75,'600'],['A0.0006',75,'600µ'],['A0.06',100,'60m'],['A0.6',125,'600m'],['A10',150,'10']];
T.multimeter={n:'Đồng hồ đo điện đa năng hiện số',kind:'equip',w:116,h:170,rot:true,ownShadow:false,
  d:'Vặn núm chọn chức năng và thang đo. Đo hiệu điện thế: núm ở V, dây đỏ ở lỗ VΩ, mắc song song. Đo cường độ dòng điện: núm ở A, dây đỏ chuyển sang lỗ A, mắc nối tiếp. Số âm nghĩa là mắc ngược cực. Chọn thang lớn trước rồi giảm dần; màn báo OL là quá thang đo.',
  spec:'Hiện 4 chữ số; V⎓ 600 mV – 600 V; A⎓ 600 µA – 10 A',
  p:{rng:'V6',mode:'ac'},props:[{k:'rng',l:'Núm xoay (chức năng, thang đo)',type:'select',o:MK.map(k=>[k,P.MMR[k].l])},{k:'mode',l:'Chế độ đo',type:'select',o:[['ac','Xoay chiều (hiệu dụng)'],['dc','Một chiều (trung bình)']],show:o=>o.bench==='xc'}],
  terms:o=>[[o&&o.p&&String(o.p.rng).charAt(0)==='A'?-34:0,62],[34,62]],
  draw(c,o,s){ const am=P.isA(o), rd=s?reading(s,o):null, ac=o.bench==='xc'&&o.p.mode!=='dc';
    c.fillStyle='#E8A317'; A.rr(c,-58,-85,116,170,14); c.fill(); c.strokeStyle='#A86F05'; c.lineWidth=1; c.stroke(); /* vỏ cao su */
    A.casing(c,-50,-78,100,156,9,'dark');
    upright(c,o,()=>{
      A.lcd(c,-42,-70,84,30,rd?(rd.damaged?'----':A.lcdText(rd.text)):'0.000',{digits:5,bg:'#B7C7AE'});
      if(!o.icon){ txt(c,(P.MMR[o.p.rng]||P.MMR.V6).unit+(ac?' ~':' ⎓'),30,-33,{c:'#C9D3DD',s:7}); if(rd&&rd.damaged) txt(c,I18N.t('Đứt cầu chì'),0,-33,{c:'#FF8A80',s:8}); }
      /* núm xoay và vạch chức năng */
      c.save(); c.translate(0,8); c.strokeStyle='#6B7480'; c.lineWidth=0.8; c.beginPath(); c.arc(0,0,30,0,7); c.stroke();
      KNOB.forEach(k=>{ const a=(k[1]-90)*PI/180, on=k[0]===o.p.rng; c.fillStyle=on?'#FFD54F':'#AEB9C8'; c.font=(on?700:500)+' 6px '+css('--f-body'); c.textAlign='center'; c.textBaseline='middle'; c.fillText(k[2],Math.cos(a)*38,Math.sin(a)*38); });
      txt(c,ac?'V~':'V⎓',-33,-30,{c:'#E6ECF2',s:7}); txt(c,ac?'A~':'A⎓',33,-30,{c:'#E6ECF2',s:7}); txt(c,'OFF',0,-41,{c:'#7E8894',s:6});
      const ka=((KNOB.find(k=>k[0]===o.p.rng)||KNOB[1])[1]-90)*PI/180; const g=c.createRadialGradient(-6,-6,2,0,0,22); g.addColorStop(0,'#5A626C'); g.addColorStop(1,'#1E2329'); c.fillStyle=g; c.beginPath(); c.arc(0,0,21,0,7); c.fill();
      c.strokeStyle='#F4F6F8'; c.lineWidth=3; c.lineCap='round'; c.beginPath(); c.moveTo(Math.cos(ka)*6,Math.sin(ka)*6); c.lineTo(Math.cos(ka)*19,Math.sin(ka)*19); c.stroke(); c.restore();
      /* ba lỗ cắm */
      [[-34,'A','red',am],[0,'VΩ','red',!am],[34,'COM','black',true]].forEach(j=>{ c.fillStyle='#14181D'; c.beginPath(); c.arc(j[0],62,6.5,0,7); c.fill(); c.strokeStyle=j[2]==='red'?'#C0392B':'#5A5A5A'; c.lineWidth=2; c.stroke(); if(j[3]) A.post(c,j[0],62,j[2]); txt(c,j[1],j[0],50,{c:'#C9D3DD',s:6}); });
    }); }};

/* ---------- cảm biến điện thế, cảm biến dòng điện ---------- */
const sensor=(k)=>function(c,o,s){ const rd=s?reading(s,o):null, sp=P.SENS[k];
  A.casing(c,-46,-30,92,52,7,'blue');
  upright(c,o,()=>{ A.lcd(c,-38,-24,76,22,rd?A.lcdText(rd.text):(k==='vsens'?'0.00':'0.000'),{digits:5,bg:'#B7C7AE'}); txt(c,I18N.t(k==='vsens'?'Cảm biến điện thế':'Cảm biến dòng điện'),0,3,{c:'#E6ECF2',s:6.5,w:500}); txt(c,sp.l,0,13,{c:'#C9D3DD',s:6,w:500});
    A.post(c,-36,14,'red'); A.post(c,36,14,'black'); }); };
T.vsens={n:'Cảm biến điện thế',kind:'equip',w:104,h:60,rot:true,ownShadow:false,spec:'Thang đo ±6 V, độ phân giải 0,01 V',d:'Mắc song song với đoạn mạch cần đo như vôn kế; số đo có dấu hiện trên màn của bộ thu nhận số liệu. Dùng trong bài đo suất điện động và điện trở trong của pin.',p:{},terms:()=>[[-36,14],[36,14]],draw:sensor('vsens')};
T.isens={n:'Cảm biến dòng điện',kind:'equip',w:104,h:60,rot:true,ownShadow:false,spec:'Thang đo ±1 A, độ phân giải 1 mA',d:'Mắc nối tiếp trong mạch như ampe kế; số đo có dấu hiện trên màn của bộ thu nhận số liệu. Dòng vượt quá 1 A thì màn báo OL.',p:{},terms:()=>[[-36,14],[36,14]],draw:sensor('isens')};

/* bài mẫu: đo suất điện động và điện trở trong bằng cảm biến (TT39 Vật lí I.15, I.16 theo TT26 – bộ thí nghiệm đo E, r dùng cảm biến) */
(function(){ const W=BENCH.wire, A=(s,t,x,y,p)=>BENCH.addItem(s,t,x,y,p), TP=D.templates, NAME='Đo suất điện động và điện trở trong của pin bằng cảm biến';
  if(TP.some(t=>t[0]===NAME)) return;
  const tpl=[NAME,s=>{ s.bench='dien'; const b=A(s,'battery',260,470,{r:1.5}), rh=A(s,'rheo',520,150,{Rmax:20,pos:0.5}), is=A(s,'isens',780,300), vs=A(s,'vsens',260,300), sw=A(s,'switch',560,470,{on:true}); is.rot=90;
    W(s,b,1,sw,0); W(s,sw,1,is,0); W(s,is,1,rh,1); W(s,rh,0,b,0); W(s,vs,0,b,1); W(s,vs,1,b,0); },'dien'];
  const i=TP.findIndex(t=>t[0]==='Đo suất điện động và điện trở trong của pin'); TP.splice(i<0?TP.length:i+1,0,tpl); })();
(D.cats||[]).forEach(c=>{ if(c.n==='Dụng cụ đo'&&c.bench==='dien') c.items.push('multimeter','vsens','isens'); if(c.n==='Dụng cụ đo'&&c.bench==='xc') c.items.push('multimeter'); });
})();
