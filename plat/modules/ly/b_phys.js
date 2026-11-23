/* ===== Bàn Vật lý: mạch điện một chiều và quang học thấu kính ===== */
(function(){
const PI=Math.PI;
function lbl(c,o,t,x,y,opt){ opt=opt||{}; c.save(); c.translate(x,y); c.rotate(-o.rot*PI/180); c.font=(opt.w||500)+' '+(opt.s||14)+'px '+(opt.f||css('--f-body')); c.fillStyle=opt.col||css('--ink'); c.textAlign='center'; c.textBaseline='middle'; if(opt.bg){ const w=c.measureText(t).width+10; c.fillStyle=opt.bg; c.fillRect(-w/2,-11,w,22); c.fillStyle=opt.col||css('--ink'); } c.fillText(t,0,0); c.restore(); }
function leads(c,w,inner){ c.strokeStyle=css('--ink'); c.lineWidth=2.5; c.beginPath(); c.moveTo(-w/2,0); c.lineTo(-inner,0); c.moveTo(inner,0); c.lineTo(w/2,0); c.stroke(); }
const fI=I=>{ const a=Math.abs(I); return a<1e-6?'0 A':a<1?vn(I*1000,a<0.01?2:1)+' mA':vn(I,3)+' A'; };
const fU=U=>vn(U,Math.abs(U)<1?3:2)+' V';
const R_=o=>{ const s=BENCH.S(), r=s&&s.x['res_'+o.bench]; return r&&r.el?r.el[o.id]:null; };
/* ---- ampe kế, vôn kế là dụng cụ đo thật (giai đoạn 3): thang đo, độ chia nhỏ nhất, nhiễu mỗi lần đọc (MEAS), kim chạm đầu thang khi vượt GHĐ,
   vượt quá 2 lần GHĐ thì đứt cầu chì đồng hồ (Hỏng – bấm Thay cầu chì đồng hồ); mắc ngược cực thì kim lệch về dưới số 0 (đọc 0). ---- */
/* thông số theo TT38/2021 (KHTN, thiết bị dùng chung mục 22, 23): ampe kế một chiều thang 1 A và 3 A, cấp chính xác 2,5; vôn kế thang 6 V và 12 V, ĐCNN 0,1 V.
   Thang 1 A hiện số, độ phân giải 1 mA (giáo viên chọn 22/11/2026, theo cảm biến dòng điện ±1 A – 1 mA của TT38 mục 15, TT39 Vật lí mục 15 sửa bởi TT26/2023); thang 3 A dùng kim, ĐCNN 0,1 A.
   Thang 6 mA, 60 mA: theo thang mA của đồng hồ đo điện đa năng (TT38 mục 7, TT39 Vật lí mục 6), dùng cho điốt, LED, điện trở nhiệt. Chi tiết: docs/thi-nghiem/THONG-SO-THIET-BI.md */
const AMR={'1':{range:[0,1],unit:'A',div:0.001,dec:3,k:1,digital:true,l:'0 – 1 A (hiện số, độ phân giải 1 mA)'},'3':{range:[0,3],unit:'A',div:0.1,dec:1,k:1,l:'0 – 3 A (ĐCNN 0,1 A)'},'0.06':{range:[0,60],unit:'mA',div:2,dec:0,k:1000,l:'0 – 60 mA (ĐCNN 2 mA)'},'0.006':{range:[0,6],unit:'mA',div:0.2,dec:1,k:1000,l:'0 – 6 mA (ĐCNN 0,2 mA)'}};
const VMR={'6':{range:[0,6],unit:'V',div:0.1,dec:1,k:1,l:'0 – 6 V (ĐCNN 0,1 V)'},'12':{range:[0,12],unit:'V',div:0.1,dec:1,k:1,l:'0 – 12 V (ĐCNN 0,1 V)'}};
/* đồng hồ đo điện đa năng hiện số (TT38 KHTN I.7, TT39 Vật lí I.6: hiện 4 chữ số; một chiều đến 10 A với thang µA, mA, A; điện áp đến 600 V với thang mV, V) – 6000 số đếm.
   Khóa thang đo: chữ đầu là chức năng (V đo hiệu điện thế, A đo cường độ dòng điện). Số chỉ có dấu: mắc ngược cực thì hiện số âm. */
const MMR={'V0.6':{range:[-600,600],unit:'mV',div:0.1,dec:1,k:1000,l:'V⎓ 600 mV (0,1 mV)'},'V6':{range:[-6,6],unit:'V',div:0.001,dec:3,k:1,l:'V⎓ 6 V (0,001 V)'},'V60':{range:[-60,60],unit:'V',div:0.01,dec:2,k:1,l:'V⎓ 60 V (0,01 V)'},'V600':{range:[-600,600],unit:'V',div:0.1,dec:1,k:1,l:'V⎓ 600 V (0,1 V)'},
 'A0.0006':{range:[-600,600],unit:'µA',div:0.1,dec:1,k:1e6,l:'A⎓ 600 µA (0,1 µA)'},'A0.06':{range:[-60,60],unit:'mA',div:0.01,dec:2,k:1000,l:'A⎓ 60 mA (0,01 mA)'},'A0.6':{range:[-600,600],unit:'mA',div:0.1,dec:1,k:1000,l:'A⎓ 600 mA (0,1 mA)'},'A10':{range:[-10,10],unit:'A',div:0.01,dec:2,k:1,l:'A⎓ 10 A (0,01 A)'}};
/* cảm biến điện thế ±6 V – 0,01 V và cảm biến dòng điện ±1 A – 1 mA (TT39 Vật lí I.15, I.16 do TT26/2023 bổ sung; TT38 I.14, I.15) */
const SENS={vsens:{range:[-6,6],unit:'V',div:0.01,dec:2,k:1,l:'±6 V (0,01 V)'},isens:{range:[-1,1],unit:'A',div:0.001,dec:3,k:1,l:'±1 A (0,001 A)'}};
const isA=o=>!!o&&(o.t==='ammeter'||o.t==='isens'||(o.t==='multimeter'&&String(o.p.rng||'').charAt(0)==='A'));
const isV=o=>!!o&&(o.t==='voltmeter'||o.t==='vsens'||(o.t==='multimeter'&&String(o.p.rng||'V').charAt(0)!=='A'));
const isMeter=o=>isA(o)||isV(o);
function meterSpec(o){ if(o.t==='multimeter'){ const r=MMR[o.p.rng]||MMR.V6; return Object.assign({overrange:r.unit==='A'||r.unit==='mA'||r.unit==='µA'?'damage':'OL',display:'digital',digital:true,name:'Đồng hồ đo điện đa năng',noise:r.div*0.6},r); }
  if(SENS[o.t]) return Object.assign({overrange:'OL',display:'digital',digital:true,name:o.t==='vsens'?'Cảm biến điện thế':'Cảm biến dòng điện',noise:SENS[o.t].div*0.5},SENS[o.t]);
  const am=o.t==='ammeter', m=am?AMR:VMR, r=m[o.p.rng]||m[({'0.6':'1','3':'6','15':'12'})[o.p.rng]]||m[am?'1':'12']; return Object.assign({overrange:'damage',display:r.digital?'digital':'needle',name:am?'Ampe kế':'Vôn kế',noise:r.div*0.35},r); }
/* số chỉ của dụng cụ cho đại lượng thật val (A hoặc V); peek: chỉ xem, không phải một lần ghi */
function meterRead(s,o,val){ const sp=meterSpec(o); if(!window.MEAS) return {v:val,text:isA(o)?fI(val):fU(val)}; const key=o.t+'#'+(s&&s.items?s.items.filter(x=>x.bench===o.bench&&x.t===o.t).indexOf(o):0); /* khóa ổn định (không theo id ngẫu nhiên) để mở lại bài ra đúng chuỗi số cũ */
  const r=MEAS.read(sp,val==null?null:val*sp.k,{s:s,key:key,kind:o.t,o:o}); r.si=r.v==null?null:r.v/sp.k; return r; }
function meterFace(c,o,ch){ const r=R_(o), s=BENCH.S(); leads(c,100,26); c.fillStyle=css('--surface'); c.strokeStyle=css('--ink'); c.lineWidth=2.2; c.beginPath(); c.arc(0,0,26,0,7); c.fill(); c.stroke();
  const rd=!o.icon&&r?meterRead(s,o,isA(o)?r.I:r.U):null, sp=meterSpec(o), fr=rd&&rd.v!=null?Math.max(0,Math.min(1,(rd.v-sp.range[0])/(sp.range[1]-sp.range[0]))):0;
  c.save(); c.rotate(-o.rot*PI/180); c.strokeStyle=css('--muted'); c.lineWidth=1; c.beginPath(); c.arc(0,4,19,PI*1.15,PI*1.85); c.stroke(); for(let i=0;i<=10;i++){ const a=PI*1.15+i/10*PI*0.7; c.beginPath(); c.moveTo(Math.cos(a)*19,4+Math.sin(a)*19); c.lineTo(Math.cos(a)*(i%5?16:14),4+Math.sin(a)*(i%5?16:14)); c.stroke(); }
  if(!o.icon){ const a=PI*1.15+fr*PI*0.7; c.strokeStyle=rd&&rd.damaged?css('--bad'):'#C0392B'; c.lineWidth=1.6; c.beginPath(); c.moveTo(0,4); c.lineTo(Math.cos(a)*18,4+Math.sin(a)*18); c.stroke(); } c.restore();
  lbl(c,o,ch,0,10,{s:15,w:700,f:css('--f-math')}); lbl(c,o,'+',-36,-14,{s:14,col:'#C0392B'}); lbl(c,o,'−',36,-14,{s:14});
  if(!o.icon) lbl(c,o,rd?rd.text:'—',0,40,{s:13,w:600,f:css('--f-mono'),bg:'#1E2A1C',col:rd&&(rd.over||rd.damaged)?'#FF8A80':'#9EF29A'}); }

const T={
 battery:{n:'Pin 1,5 V',kind:'equip',w:110,h:44,rot:true,d:'Pin khô, suất điện động 1,5 V, điện trở trong 0,5 Ω. Cực âm bên trái, cực dương bên phải.',p:{E:1.5,r:0.5},props:[{k:'r',l:'Điện trở trong',type:'range',min:0,max:5,step:0.1,u:'Ω',dec:1}],terms:()=>[[-55,0],[55,0]],
  draw(c,o){ leads(c,110,38); const g=c.createLinearGradient(0,-16,0,16); g.addColorStop(0,'#5B6B80'); g.addColorStop(.5,'#8696AA'); g.addColorStop(1,'#4A586A'); c.fillStyle=g; c.fillRect(-38,-16,72,32); c.fillStyle='#C9A227'; c.fillRect(34,-8,6,16); c.strokeStyle='#2A3341'; c.lineWidth=1.2; c.strokeRect(-38,-16,72,32); lbl(c,o,vn(o.p.E,1)+' V',-2,0,{col:'#fff',w:600,s:13}); lbl(c,o,'−',-48,-14,{s:15}); lbl(c,o,'+',48,-14,{s:15}); }},
 battery9:{n:'Pin 9 V',kind:'equip',w:110,h:50,rot:true,d:'Pin vuông 9 V, điện trở trong 1,5 Ω.',p:{E:9,r:1.5},props:[{k:'r',l:'Điện trở trong',type:'range',min:0,max:5,step:0.1,u:'Ω',dec:1}],terms:()=>[[-55,0],[55,0]],
  draw(c,o){ leads(c,110,34); c.fillStyle='#2F3B4C'; c.fillRect(-34,-20,68,40); c.fillStyle='#C9A227'; c.fillRect(-34,-20,68,9); c.strokeStyle='#1B2430'; c.strokeRect(-34,-20,68,40); lbl(c,o,'9 V',0,4,{col:'#fff',w:600,s:14}); lbl(c,o,'−',-46,-14,{s:15}); lbl(c,o,'+',46,-14,{s:15}); }},
 dcsrc:{n:'Nguồn một chiều',kind:'equip',w:130,h:80,rot:true,d:'Nguồn điện một chiều (biến áp nguồn) điều chỉnh được từ 0 đến 24 V, dòng tối đa 3 A. Cực âm bên trái, cực dương bên phải.',p:{E:6,r:0.2},props:[{k:'E',l:'Hiệu điện thế',type:'range',min:0,max:24,step:0.5,u:'V',dec:1}],terms:()=>[[-65,22],[65,22]],
  draw(c,o){ c.fillStyle='#E6EAF0'; c.strokeStyle='#4A586A'; c.lineWidth=1.5; c.beginPath(); c.roundRect?c.roundRect(-55,-38,110,76,8):c.rect(-55,-38,110,76); c.fill(); c.stroke(); c.fillStyle='#1E2A1C'; c.fillRect(-40,-28,80,26); lbl(c,o,vn(o.p.E,1)+' V',0,-15,{col:'#9EF29A',f:css('--f-mono'),s:15,w:600}); c.strokeStyle=css('--ink'); c.lineWidth=2.5; c.beginPath(); c.moveTo(-65,22); c.lineTo(-40,22); c.moveTo(40,22); c.lineTo(65,22); c.stroke(); c.fillStyle='#2A2A2A'; c.beginPath(); c.arc(-30,22,7,0,7); c.fill(); c.fillStyle='#C0392B'; c.beginPath(); c.arc(30,22,7,0,7); c.fill(); lbl(c,o,'−',-30,5,{s:13,col:'#333'}); lbl(c,o,'+',30,5,{s:13,col:'#C0392B'}); }},
 resistor:{n:'Điện trở',kind:'equip',w:110,h:34,rot:true,d:'Điện trở có giá trị chọn được.',p:{R:10},props:[{k:'R',l:'Điện trở R',type:'select',num:true,o:[[1,'1 Ω'],[2,'2 Ω'],[5,'5 Ω'],[10,'10 Ω'],[20,'20 Ω'],[47,'47 Ω'],[100,'100 Ω'],[220,'220 Ω'],[470,'470 Ω'],[1000,'1 kΩ']]}],terms:()=>[[-55,0],[55,0]],
  draw(c,o){ leads(c,110,30); c.fillStyle=css('--surface'); c.strokeStyle=css('--ink'); c.lineWidth=2.2; c.fillRect(-30,-11,60,22); c.strokeRect(-30,-11,60,22); lbl(c,o,(o.p.R>=1000?vn(o.p.R/1000,1)+' kΩ':o.p.R+' Ω'),0,-24,{s:13}); }},
 rheo:{n:'Biến trở con chạy',kind:'equip',w:120,h:50,rot:true,d:'Biến trở có giá trị lớn nhất chọn được; kéo thanh trượt để đổi điện trở đang dùng.',p:{Rmax:50,pos:0.5},props:[{k:'Rmax',l:'Giá trị lớn nhất',type:'select',num:true,o:[[20,'20 Ω'],[50,'50 Ω'],[100,'100 Ω'],[500,'500 Ω']]},{k:'pos',l:'Vị trí con chạy',type:'range',min:0.02,max:1,step:0.01,dec:2}],terms:()=>[[-60,0],[60,0]],
  draw(c,o){ leads(c,120,34); c.fillStyle=css('--surface'); c.strokeStyle=css('--ink'); c.lineWidth=2.2; c.fillRect(-34,-11,68,22); c.strokeRect(-34,-11,68,22); c.beginPath(); c.moveTo(-26,20); c.lineTo(26,-20); c.stroke(); c.beginPath(); c.moveTo(26,-20); c.lineTo(15,-18); c.lineTo(22,-11); c.closePath(); c.fillStyle=css('--ink'); c.fill(); lbl(c,o,vn(o.p.Rmax*o.p.pos,1)+' Ω',0,-30,{s:13}); }},
 bulb:{n:'Bóng đèn 6 V – 3 W',kind:'equip',w:100,h:70,rot:true,d:'Bóng đèn sợi đốt. Đèn sáng bình thường khi hiệu điện thế bằng hiệu điện thế định mức.',p:{Ud:6,Pd:3},props:[{k:'Ud',l:'Hiệu điện thế định mức',type:'select',num:true,o:[[3,'3 V'],[6,'6 V'],[12,'12 V']]},{k:'Pd',l:'Công suất định mức',type:'select',num:true,o:[[1,'1 W'],[3,'3 W'],[6,'6 W']]}],terms:()=>[[-50,0],[50,0]],
  draw(c,o){ const r=R_(o), b=r&&!o.icon?Math.min(1.6,r.P/o.p.Pd):0; leads(c,100,22); if(b>0.02){ const g=c.createRadialGradient(0,0,4,0,0,22+40*Math.min(1,b)); g.addColorStop(0,'rgba(255,220,90,'+Math.min(.95,.35+b*.6)+')'); g.addColorStop(1,'rgba(255,200,60,0)'); c.fillStyle=g; c.beginPath(); c.arc(0,0,70,0,7); c.fill(); }
   c.fillStyle=b>0.02?'rgba(255,240,170,'+Math.min(1,.3+b)+')':css('--surface'); c.strokeStyle=css('--ink'); c.lineWidth=2.2; c.beginPath(); c.arc(0,0,22,0,7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-15,-15); c.lineTo(15,15); c.moveTo(15,-15); c.lineTo(-15,15); c.stroke(); lbl(c,o,o.p.Ud+' V – '+o.p.Pd+' W',0,-32,{s:12}); if(r&&r.burn) lbl(c,o,'Đứt dây tóc',0,34,{s:12,col:css('--bad'),w:600}); }},
 led:{n:'Đèn LED',kind:'equip',w:100,h:56,rot:true,d:'Điốt phát quang: chỉ cho dòng điện đi từ cực dương (anốt, bên trái) sang cực âm. Cần điện trở bảo vệ, dòng tối đa khoảng 30 mA.',p:{col:'red'},props:[{k:'col',l:'Màu',type:'select',o:[['red','Đỏ (1,8 V)'],['green','Xanh lục (2,2 V)'],['blue','Xanh lam (3,0 V)']]}],terms:()=>[[-50,0],[50,0]],
  draw(c,o){ const r=R_(o), col={red:'#FF3B2F',green:'#2ECC52',blue:'#3D7BFF'}[o.p.col], b=r&&!o.icon&&!r.burn?Math.min(1,r.I/0.02):0; leads(c,100,16);
   if(b>0.02){ const g=c.createRadialGradient(0,0,2,0,0,46); g.addColorStop(0,col); g.addColorStop(1,'rgba(255,255,255,0)'); c.globalAlpha=Math.min(1,.25+b); c.fillStyle=g; c.beginPath(); c.arc(0,0,46,0,7); c.fill(); c.globalAlpha=1; }
   c.fillStyle=b>0.02?col:css('--surface'); c.strokeStyle=css('--ink'); c.lineWidth=2.2; c.beginPath(); c.moveTo(-16,-16); c.lineTo(14,0); c.lineTo(-16,16); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(14,-16); c.lineTo(14,16); c.stroke();
   c.lineWidth=1.5; [[0,-20],[9,-24]].forEach(p=>{ c.beginPath(); c.moveTo(p[0],p[1]); c.lineTo(p[0]+10,p[1]-10); c.stroke(); }); if(r&&r.burn) lbl(c,o,'Hỏng',0,30,{s:12,col:css('--bad'),w:600}); }},
 switch:{n:'Công tắc',kind:'equip',w:100,h:44,rot:true,d:'Bấm vào công tắc trên bàn để đóng hoặc mở.',p:{on:false},props:[{k:'on',l:'Đóng mạch',type:'bool'}],terms:()=>[[-50,0],[50,0]],
  draw(c,o){ leads(c,100,24); c.fillStyle=css('--ink'); c.beginPath(); c.arc(-24,0,4,0,7); c.arc(24,0,4,0,7); c.fill(); c.strokeStyle=o.p.on?css('--good'):css('--bad'); c.lineWidth=3; c.beginPath(); c.moveTo(-24,0); if(o.p.on) c.lineTo(24,0); else c.lineTo(18,-22); c.stroke(); lbl(c,o,o.p.on?'Đóng':'Mở',0,-26,{s:12,col:o.p.on?css('--good'):css('--bad'),w:600}); }},
 fuse:{n:'Cầu chì',kind:'equip',w:100,h:34,rot:true,d:'Tự ngắt mạch khi cường độ dòng điện vượt giá trị định mức.',p:{Imax:0.5,blown:false},props:[{k:'Imax',l:'Dòng định mức',type:'select',num:true,o:[[0.1,'0,1 A'],[0.5,'0,5 A'],[1,'1 A'],[2,'2 A']]}],terms:()=>[[-50,0],[50,0]],
  draw(c,o){ leads(c,100,28); c.fillStyle='rgba(200,220,240,.5)'; c.strokeStyle=css('--ink'); c.lineWidth=1.8; c.fillRect(-28,-10,56,20); c.strokeRect(-28,-10,56,20); c.strokeStyle=o.p.blown?css('--bad'):'#B07A2A'; c.lineWidth=2; c.beginPath(); if(o.p.blown){ c.moveTo(-28,0); c.lineTo(-6,2); c.moveTo(6,-2); c.lineTo(28,0); } else { c.moveTo(-28,0); c.lineTo(28,0); } c.stroke(); lbl(c,o,o.p.blown?'Đã đứt – bấm Thay cầu chì':vn(o.p.Imax,1)+' A',0,-22,{s:12,col:o.p.blown?css('--bad'):css('--ink')}); }},
 ammeter:{n:'Ampe kế',kind:'equip',w:100,h:76,rot:true,d:'Đo cường độ dòng điện. Mắc nối tiếp; dòng điện đi vào chốt (+) bên trái. Điện trở rất nhỏ. Chọn thang đo lớn hơn giá trị cần đo; vượt quá 2 lần giới hạn đo thì đứt cầu chì đồng hồ.',p:{rng:'1'},props:[{k:'rng',l:'Thang đo',type:'select',o:Object.keys(AMR).map(k=>[k,AMR[k].l])}],terms:()=>[[-50,0],[50,0]],
  draw(c,o){ meterFace(c,o,'A'); }},
 voltmeter:{n:'Vôn kế',kind:'equip',w:100,h:76,rot:true,d:'Đo hiệu điện thế. Mắc song song với đoạn mạch cần đo; chốt (+) nối với điểm có điện thế cao hơn. Điện trở rất lớn. Chọn thang đo lớn hơn giá trị cần đo.',p:{rng:'12'},props:[{k:'rng',l:'Thang đo',type:'select',o:Object.keys(VMR).map(k=>[k,VMR[k].l])}],terms:()=>[[-50,0],[50,0]],
  draw(c,o){ meterFace(c,o,'V'); }},
 /* quang học */
 obj:{n:'Vật sáng AB',kind:'equip',w:40,h:120,axis:true,d:'Vật sáng hình mũi tên đặt vuông góc với trục chính, A nằm trên trục chính.',p:{h:3},props:[{k:'h',l:'Chiều cao AB',type:'range',min:1,max:5,step:0.5,u:'cm',dec:1}],
  draw(c,o){ const h=o.p.h*10*2; c.strokeStyle='#E67E22'; c.fillStyle='#E67E22'; c.lineWidth=3; c.beginPath(); c.moveTo(0,0); c.lineTo(0,-h); c.stroke(); c.beginPath(); c.moveTo(0,-h-4); c.lineTo(-7,-h+10); c.lineTo(7,-h+10); c.closePath(); c.fill(); if(!o.icon){ lbl(c,o,'A',-10,12,{s:14,f:css('--f-math')}); lbl(c,o,'B',-12,-h,{s:14,f:css('--f-math')}); } }},
 lensC:{n:'Thấu kính hội tụ',kind:'equip',w:40,h:200,axis:true,d:'Thấu kính rìa mỏng; tiêu cự chọn được.',p:{f:10},props:[{k:'f',l:'Tiêu cự f',type:'range',min:4,max:25,step:1,u:'cm',dec:0}],
  draw(c,o){ c.fillStyle='rgba(120,180,240,.25)'; c.strokeStyle='#2F6FE4'; c.lineWidth=2; c.beginPath(); c.moveTo(0,-90); c.quadraticCurveTo(16,0,0,90); c.quadraticCurveTo(-16,0,0,-90); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-8,-82); c.lineTo(0,-94); c.lineTo(8,-82); c.moveTo(-8,82); c.lineTo(0,94); c.lineTo(8,82); c.stroke(); if(!o.icon) lbl(c,o,'f = '+o.p.f+' cm',0,-108,{s:13}); }},
 lensD:{n:'Thấu kính phân kì',kind:'equip',w:40,h:200,axis:true,d:'Thấu kính rìa dày; luôn cho ảnh ảo, cùng chiều, nhỏ hơn vật.',p:{f:10},props:[{k:'f',l:'Tiêu cự |f|',type:'range',min:4,max:25,step:1,u:'cm',dec:0}],
  draw(c,o){ c.fillStyle='rgba(120,180,240,.25)'; c.strokeStyle='#2F6FE4'; c.lineWidth=2; c.beginPath(); c.moveTo(-10,-90); c.lineTo(10,-90); c.quadraticCurveTo(2,0,10,90); c.lineTo(-10,90); c.quadraticCurveTo(-2,0,-10,-90); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-8,-100); c.lineTo(0,-88); c.lineTo(8,-100); c.moveTo(-8,100); c.lineTo(0,88); c.lineTo(8,100); c.stroke(); if(!o.icon) lbl(c,o,'f = −'+o.p.f+' cm',0,-112,{s:13}); }},
 screen:{n:'Màn ảnh',kind:'equip',w:30,h:220,axis:true,d:'Màn hứng ảnh. Ảnh thật hiện rõ nét khi màn đặt đúng vị trí ảnh.',p:{},
  draw(c,o){ c.fillStyle='#F2F2EE'; c.strokeStyle='#7A8696'; c.lineWidth=1.5; c.fillRect(-6,-100,12,200); c.strokeRect(-6,-100,12,200); c.fillStyle='#7A8696'; c.fillRect(-14,96,28,8); }}
};
const AX=300; /* trục chính của bàn quang học */
/* ---------- quang học ---------- */
const thCfg=s=>({cols:[{k:'d',l:'d',u:'cm',dec:1,err:0.05},{k:'d2',l:'d′',u:'cm',dec:1,err:0.3}],level:window.MEAS?MEAS.level('ly',s.x.title_quang):'thpt',repeat:false,x:'d',y:'d2',example:'d*d2/(d+d2)',
  hint:'Mỗi lần: đặt thấu kính ở vị trí khác, dịch màn tới khi ảnh rõ nét rồi ghi. Thêm cột tính f = d*d2/(d+d2) để tìm tiêu cự.'});
function optics(s){ const it=s.items.filter(o=>o.bench==='quang'), obj=it.find(o=>o.t==='obj'), lenses=it.filter(o=>o.t==='lensC'||o.t==='lensD').sort((a,b)=>a.x-b.x), scr=it.find(o=>o.t==='screen'); const out={steps:[],img:null,obj:obj,scr:scr};
  if(!obj){ s.x.opt=out; return; } let xo=obj.x, h=obj.p.h*20, real=true;
  lenses.filter(l=>l.x>obj.x+2).forEach(l=>{ const f=(l.t==='lensC'?1:-1)*l.p.f*10, d=l.x-xo; if(Math.abs(d-f)<0.5){ out.steps.push({l:l,d:d,f:f,inf:true}); xo=NaN; return; } if(!isFinite(xo)) return; const d2=d*f/(d-f), k=-d2/d; out.steps.push({l:l,d:d,f:f,d2:d2,k:k,xo:xo,h:h}); xo=l.x+d2; h=h*k; real=d2>0; });
  if(out.steps.length&&isFinite(xo)){ const last=out.steps[out.steps.length-1]; out.img={x:xo,h:h,real:last.d2>0,k:h/(obj.p.h*20)}; }
  if(out.img&&scr){ out.sharp=out.img.real&&scr.x>out.steps[out.steps.length-1].l.x&&Math.abs(scr.x-out.img.x)<6; }
  s.x.opt=out; }
function drawOptics(c,s){ const o=s.x.opt; if(!o||!o.obj) return; const Y=AX;
  o.steps.forEach((st,i)=>{ const l=st.l; c.fillStyle='#2F6FE4'; [[l.x-st.f,'F'],[l.x+st.f,"F′"]].forEach(q=>{ c.beginPath(); c.arc(q[0],Y,4,0,7); c.fill(); c.font='italic 14px '+css('--f-math'); c.textAlign='center'; c.fillText(q[1],q[0],Y+20); }); });
  const st0=o.steps[0]; if(!st0) return; c.lineWidth=1.6;
  o.steps.forEach((st,i)=>{ if(st.inf) return; const l=st.l, bx=st.xo, by=Y-st.h, ix=l.x+st.d2, iy=Y-st.h*st.k, col=i?'#9A4BD6':'#E67E22', far=st.d2>0?ix+(ix-l.x)*0.25+40:l.x+400;
    c.strokeStyle=col; c.globalAlpha=.9; const real=st.d2>0, ext=(x0,y0,dx,dy)=>{ const t=dx>0?(Math.max(far,x0+60)-x0)/dx:0; return [x0+dx*t,y0+dy*t]; };
    /* tia tới song song trục chính, tia ló đi qua (hoặc có đường kéo dài đi qua) ảnh B′ */ c.beginPath(); c.moveTo(bx,by); c.lineTo(l.x,by); let q=real?ext(l.x,by,ix-l.x,iy-by):ext(l.x,by,l.x-ix,by-iy); c.lineTo(q[0],q[1]); c.stroke();
    /* tia qua quang tâm truyền thẳng */ c.beginPath(); c.moveTo(bx,by); q=ext(l.x,Y,l.x-bx,Y-by); c.lineTo(l.x,Y); c.lineTo(q[0],q[1]); c.stroke();
    if(st.d2<0){ c.setLineDash([5,5]); c.globalAlpha=.6; c.beginPath(); c.moveTo(l.x,by); c.lineTo(ix,iy); c.moveTo(l.x,Y); c.lineTo(ix,iy); c.stroke(); c.setLineDash([]); }
    c.globalAlpha=1;
    /* ảnh */ c.strokeStyle=col; c.fillStyle=col; c.lineWidth=2.5; c.setLineDash(st.d2>0?[]:[6,4]); c.beginPath(); c.moveTo(ix,Y); c.lineTo(ix,iy); c.stroke(); c.setLineDash([]); const dir=iy<Y?-1:1; c.beginPath(); c.moveTo(ix,iy); c.lineTo(ix-6,iy-dir*10); c.lineTo(ix+6,iy-dir*10); c.closePath(); c.fill();
    c.font='italic 14px '+css('--f-math'); c.textAlign='left'; c.fillText(i?'B″':'B′',ix+8,iy); c.lineWidth=1.6; });
  if(o.scr&&o.img){ const sx=o.scr.x; if(o.sharp){ c.fillStyle='rgba(230,126,34,.85)'; c.fillRect(sx-4,Math.min(Y,Y-o.img.h),8,Math.abs(o.img.h)); } else if(o.img.real&&sx>o.steps[o.steps.length-1].l.x){ const blur=Math.min(80,Math.abs(sx-o.img.x)*0.4+8); const g=c.createRadialGradient(sx,Y-o.img.h/2,1,sx,Y-o.img.h/2,blur); g.addColorStop(0,'rgba(230,126,34,.35)'); g.addColorStop(1,'rgba(230,126,34,0)'); c.fillStyle=g; c.fillRect(sx-8,Y-o.img.h/2-blur,16,blur*2); } } }
/* ---------- đăng ký bàn ---------- */
const D={n:'Vật lý',benches:[['dien','Mạch điện'],['quang','Quang học']],T:T,
 cats:[{n:'Nguồn điện',bench:'dien',items:['battery','battery9','dcsrc']},{n:'Linh kiện',bench:'dien',items:['resistor','rheo','bulb','led']},{n:'Dụng cụ đo',bench:'dien',items:['ammeter','voltmeter']},{n:'Đóng ngắt và bảo vệ',bench:'dien',items:['switch','fuse']},
       {n:'Nguồn sáng',bench:'quang',items:['obj']},{n:'Thấu kính',bench:'quang',items:['lensC','lensD']},{n:'Màn chắn',bench:'quang',items:['screen']}],
 tip:'Nối dây: kéo từ một chấm tròn (cực) tới cực của thiết bị khác. Bấm vào công tắc để đóng hoặc mở.',
 added(s,o){ if(s.bench==='quang') o.y=AX; },
 sim(s){ if(s.bench==='quang') optics(s); },
 tap(s,o){ if(o.t==='switch'){ o.p.on=!o.p.on; BENCH.note('Công tắc '+(o.p.on?'đóng':'mở')+'.'); return true; } return false; },
 actions(o){ return isMeter(o)&&o.p.damaged?[['mfix','Thay cầu chì đồng hồ']]:o.t==='fuse'&&o.p.blown?[['fix','Thay cầu chì']]:(o.t==='bulb'||o.t==='led')&&o.p.burn?[['fix','Thay bóng mới']]:o.t==='switch'?[['tog',o.p.on?'Mở công tắc':'Đóng công tắc']]:[]; },
 act(s,o,a){ if(a==='mfix'){ o.p.damaged=false; BENCH.note('Đã thay cầu chì của '+lc(T[o.t].n)+'.'); } if(a==='fix'){ o.p.blown=false; o.p.burn=false; } if(a==='tog') o.p.on=!o.p.on; },
 bg(c,s){ if(s.bench==='dien'){ c.fillStyle=css('--line'); c.globalAlpha=.6; for(let x=25;x<1000;x+=25) for(let y=25;y<600;y+=25){ c.fillRect(x-1,y-1,2,2); } c.globalAlpha=1; return; }
   c.strokeStyle=css('--muted'); c.lineWidth=1.2; c.beginPath(); c.moveTo(0,AX); c.lineTo(1000,AX); c.stroke(); c.fillStyle=css('--muted'); c.font='11px '+css('--f-body'); c.textAlign='center'; for(let x=0;x<=1000;x+=10){ c.fillRect(x,AX+(x%100?2:0),1,x%100?4:8); if(x%100===0) c.fillText((x/10)+' cm',x+(x===0?16:x===1000?-18:0),AX+22); } },
 over(c,s){ if(s.bench==='quang') drawOptics(c,s); },
 panel(s,el,light){ if(s.bench==='quang'){ const o=s.x.opt||{}; let h='<h3>Kết quả tạo ảnh</h3>'; if(!o.obj) h+='<p class="hint">Đặt một vật sáng AB và ít nhất một thấu kính lên trục chính.</p>'; else if(!o.steps||!o.steps.length) h+='<p class="hint">Đặt thấu kính ở bên phải vật sáng.</p>';
     else { o.steps.forEach((st,i)=>{ h+='<div class="kv"><div><span>'+(st.l.t==='lensC'?'Thấu kính hội tụ':'Thấu kính phân kì')+(o.steps.length>1?' '+(i+1):'')+': khoảng cách vật d</span><b>'+vn(st.d/10,1)+' cm</b></div>'+(st.inf?'<div><span>Ảnh</span><b>ở vô cực (d = f)</b></div>':BENCH.done(s)?'<div><span>Đáp án: khoảng cách ảnh d′</span><b>'+vn(st.d2/10,1)+' cm</b></div><div><span>Số phóng đại k</span><b>'+vn(st.k,2)+'</b></div>':'')+'</div>'; });
       if(o.img){ const k=o.img.k; h+='<p><b>Ảnh cuối cùng:</b> ảnh '+(o.img.real?'thật':'ảo')+', '+(k<0?'ngược chiều':'cùng chiều')+' với vật, '+(Math.abs(k)>1.02?'lớn hơn':Math.abs(k)<0.98?'nhỏ hơn':'bằng')+' vật'+(o.sharp&&window.MEAS?'; chiều cao ảnh trên màn (thước milimét) '+MEAS.r(s,'ruler',Math.abs(o.img.h)/20,'imgh').text:'')+'.</p>'; }
       if(o.scr) h+='<p class="msg '+(o.sharp?'good':'')+'">'+(o.sharp?'Ảnh hiện rõ nét trên màn. Màn ở vị trí '+vn(o.scr.x/10,1)+' cm trên thước.':o.img&&o.img.real?'Ảnh trên màn còn mờ: dịch màn tới khi ảnh rõ nét nhất.'+(BENCH.done(s)?' Đáp án: ảnh rõ nét ở vị trí '+vn(o.img.x/10,1)+' cm trên thước.':''):'Ảnh ảo không hứng được trên màn.')+'</p>';
       h+='<p class="hint">Công thức thấu kính: 1/f = 1/d + 1/d′; k = −d′/d. Đọc d, d′ trên thước của giá quang học.</p>';
       if(o.steps.length===1&&o.scr&&window.NOTEBOOK){ h+='<div class="row"><button class="btn sm pri" id="thRec"'+(o.sharp?'':' disabled')+'>Ghi d, d′ khi ảnh rõ nét</button></div>'+NOTEBOOK.html(s,'th_quang',thCfg(s)); } }
     el.innerHTML=h; const tb=el.querySelector('#thRec'); if(tb) tb.onclick=()=>{ const q=s.x.opt; if(!q||!q.sharp) return; const l=q.steps[0].l; NOTEBOOK.add(s,'th_quang',{d:Math.round((l.x-q.obj.x))/10,d2:Math.round((q.scr.x-l.x))/10}); BENCH.change(); }; if(el.querySelector('.nb')&&window.NOTEBOOK) NOTEBOOK.bind(el,s,'th_quang',thCfg(s)); return; }
   const r=s.x.res||{el:{}}, items=s.items.filter(o=>o.bench==='dien'&&r.el[o.id]&&o.t!=='switch');
   let h='<h3>Số liệu mạch điện</h3>'; const src=s.items.some(o=>o.bench==='dien'&&/battery|dcsrc/.test(o.t));
   if(!src) h+='<p class="hint">Mạch chưa có nguồn điện.</p>';
   (r.warn||[]).filter((w,i,a)=>a.indexOf(w)===i).forEach(w=>{ h+='<p class="msg bad">'+esc(w)+'</p>'; });
   const op=s.items.filter(o=>o.bench==='dien'&&r.el[o.id]&&r.el[o.id].open); if(op.length) h+='<p class="hint">Còn '+op.length+' thiết bị chưa nối đủ hai cực: '+op.map(o=>T[o.t].n).slice(0,3).join(', ')+'.</p>';
   h+=meterTable(s,'dien',r);
   const bl=s.items.filter(o=>o.bench==='dien'&&o.t==='bulb'&&r.el[o.id]); bl.forEach(o=>{ const P=r.el[o.id].P; h+='<p class="hint">Đèn '+o.p.Ud+' V – '+o.p.Pd+' W: '+(o.p.burn?'đã hỏng.':P<o.p.Pd*0.05?'không sáng.':P<o.p.Pd*0.8?'sáng yếu hơn bình thường ('+Math.round(P/o.p.Pd*100)+' % công suất định mức).':P<=o.p.Pd*1.2?'sáng bình thường.':'sáng quá mức, dễ hỏng.')+'</p>'; });
   if(s.log.length) h+='<h3>Nhật kí</h3><ul class="blog">'+s.log.slice(0,8).map(l=>'<li class="'+l.cls+'">'+esc(l.m)+'</li>').join('')+'</ul>';
   el.innerHTML=h; },
 templates:[
  ['Mạch nối tiếp: đo I và U',s=>{ s.bench='dien'; const A=BENCH.addItem, src=A(s,'dcsrc',480,500), sw=A(s,'switch',220,130,{on:true}), am=A(s,'ammeter',450,130), r1=A(s,'resistor',680,130,{R:20}), r2=A(s,'resistor',860,320,{R:10}), vm=A(s,'voltmeter',680,270); am.rot=180; vm.rot=180; r2.rot=90;
    const W=BENCH.wire; W(s,src,1,r2,1); W(s,r2,0,r1,1); W(s,r1,0,am,0); W(s,am,1,sw,1); W(s,sw,0,src,0); W(s,vm,0,r1,1); W(s,vm,1,r1,0); },'dien'],
  ['Hai bóng đèn mắc song song',s=>{ s.bench='dien'; const A=BENCH.addItem, src=A(s,'dcsrc',220,480), am=A(s,'ammeter',220,200), b1=A(s,'bulb',560,170), b2=A(s,'bulb',560,330), sw=A(s,'switch',560,480,{on:true}); am.rot=90;
    const W=BENCH.wire; W(s,src,1,sw,0); W(s,sw,1,b1,1); W(s,sw,1,b2,1); W(s,b1,0,am,0); W(s,b2,0,am,0); W(s,am,1,src,0); },'dien'],
  ['Biến trở điều chỉnh độ sáng đèn',s=>{ s.bench='dien'; const A=BENCH.addItem, src=A(s,'dcsrc',500,480,{E:9}), rh=A(s,'rheo',320,160,{Rmax:20,pos:0.3}), b=A(s,'bulb',680,160), vm=A(s,'voltmeter',680,320); vm.rot=180;
    const W=BENCH.wire; W(s,src,1,b,1); W(s,b,0,rh,1); W(s,rh,0,src,0); W(s,vm,0,b,1); W(s,vm,1,b,0); },'dien'],
  ['Đèn LED và điện trở bảo vệ',s=>{ s.bench='dien'; const A=BENCH.addItem, src=A(s,'battery9',260,450), r=A(s,'resistor',300,180,{R:470}), l=A(s,'led',560,180), am=A(s,'ammeter',760,300); am.rot=90;
    const W=BENCH.wire; W(s,src,1,r,0); W(s,r,1,l,0); W(s,l,1,am,0); W(s,am,1,src,0); },'dien'],
  ['Thấu kính hội tụ tạo ảnh thật',s=>{ s.bench='quang'; const A=BENCH.addItem; A(s,'obj',120,AX,{h:3}); A(s,'lensC',420,AX,{f:10}); A(s,'screen',760,AX); },'quang'],
  ['Thấu kính phân kì tạo ảnh ảo',s=>{ s.bench='quang'; const A=BENCH.addItem; A(s,'obj',250,AX,{h:4}); A(s,'lensD',500,AX,{f:12}); },'quang']]
};
BENCH.reg('ly',D);
/* số chỉ của các dụng cụ đo trên bàn (không có dụng cụ thì không có số); cảnh báo vượt thang đo, hỏng */
function meterTable(s,bench,res,valFn){ const M=s.items.filter(o=>o.bench===bench&&isMeter(o)); if(!M.length) return '<p class="hint">Chưa có ampe kế, vôn kế trên bàn nên chưa đọc được số đo. Kéo dụng cụ đo từ tab Thiết bị và mắc vào mạch.</p>';
  let h='<div class="tbl"><table class="t"><thead><tr><th>Dụng cụ</th><th>Thang đo</th><th>Số chỉ</th></tr></thead><tbody>'; M.forEach((o,i)=>{ const e=res.el[o.id], sp=meterSpec(o), rd=e?meterRead(s,o,valFn?valFn(o,e):(isA(o)?e.I:e.U)):null;
    h+='<tr><td>'+esc(T[o.t].n)+(M.filter(x=>x.t===o.t).length>1?' '+(M.filter(x=>x.t===o.t).indexOf(o)+1):'')+'</td><td>'+esc(sp.l)+'</td><td>'+(rd?esc(rd.text):'chưa nối')+'</td></tr>';
    if(rd&&rd.damaged) h+='<tr><td colspan="3" class="msg bad">'+esc(T[o.t].n)+' bị đứt cầu chì vì vượt quá 2 lần giới hạn đo. Chọn thang đo lớn hơn rồi bấm Thay cầu chì đồng hồ.</td></tr>';
    else if(rd&&rd.over&&rd.text==='OL') h+='<tr><td colspan="3" class="msg bad">Màn '+lc(T[o.t].n)+' báo OL: giá trị cần đo lớn hơn giới hạn đo. Chọn thang đo lớn hơn.</td></tr>';
    else if(rd&&rd.over) h+='<tr><td colspan="3" class="msg bad">Kim '+lc(T[o.t].n)+' chạm đầu thang: giá trị cần đo lớn hơn giới hạn đo. Chọn thang đo lớn hơn.</td></tr>'; });
  return h+'</tbody></table></div>'; }
window.PHYS={T:T,D:D,AX:AX,lbl:lbl,leads:leads,fI:fI,fU:fU,H:{},meterRead:meterRead,meterSpec:meterSpec,meterTable:meterTable,res:R_,AMR:AMR,VMR:VMR,MMR:MMR,SENS:SENS,isA:isA,isV:isV,isMeter:isMeter};
})();
