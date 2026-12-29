/* ===== Vật lý: bàn Khối lượng riêng – chất lỏng (khối lượng riêng, lực đẩy Archimedes, áp suất chất lỏng), mẫu định luật Hooke (dùng giá lò xo của bàn Cơ học)
   và bàn Âm thanh – dao động kí (đo tần số, chu kì; độ cao, độ to của âm). Bổ sung theo Chương trình GDPT 2018 (KHTN 6–9, Vật lí 10, 11). ===== */
(function(){
const P=window.PHYS, D=P.D, T=P.T, H=P.H; const g0=9.8;
D.benches.push(['luu','Khối lượng riêng, chất lỏng'],['am','Âm thanh, dao động kí']);
const its=(s,b,t)=>s.items.filter(o=>o.bench===b&&(!t||o.t===t));
const MAT=[['al','Nhôm',2700],['fe','Sắt',7800],['cu','Đồng',8900],['st','Đá',2600],['pl','Nhựa PVC',1400]];
const LIQ=[[1000,'Nước (1000 kg/m³)'],[800,'Dầu ăn (800 kg/m³)'],[1100,'Nước muối (1100 kg/m³)'],[13600,'Thủy ngân (13 600 kg/m³)']];
const matOf=k=>MAT.find(m=>m[0]===k)||MAT[0]; P.matOf=matOf; /* dùng cho đáp án tự chấm (ly/an_toan.js) */
const liqName=r=>((LIQ.find(l=>l[0]===r)||[0,''])[1]).replace(/ \(.*\)$/,'');
const liqCol=r=>r>=13000?'rgba(170,175,185,.9)':r>=1050?'rgba(120,180,225,.55)':r<=850?'rgba(232,196,90,.55)':'rgba(90,160,230,.45)';
function rec(s,key,row){ (s.x[key]=s.x[key]||[]).push(row); BENCH.change(); }
function tbl(head,rows){ return '<div class="tbl"><table class="t"><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'; }
/* hồi quy qua gốc tọa độ y = kx */

Object.assign(T,{
 /* ---------- Khối lượng riêng: cân và bình chia độ ---------- */
 dens:{n:'Cân điện tử, bình chia độ và vật rắn',kind:'equip',w:420,h:300,d:'Cân khối lượng vật, thả vật chìm trong bình chia độ có sẵn 50 mL nước để đo thể tích, rồi tính khối lượng riêng ρ = m/V.',p:{mat:'al',V:20,on:false,inCyl:false},
  props:[{k:'mat',l:'Vật',type:'select',o:MAT.map(m=>[m[0],m[1]])},{k:'V',l:'Cỡ vật',type:'select',num:true,o:[[12,'Nhỏ'],[20,'Vừa'],[32,'Lớn']]}],
  draw(c,o,s){ const m=densM(o); c.fillStyle='#D8DEE6'; c.strokeStyle=css('--ink'); c.lineWidth=1.2; c.fillRect(-200,80,150,24); c.strokeRect(-200,80,150,24); c.fillStyle='#BFC7D1'; c.fillRect(-180,66,110,14);
   c.fillStyle='#10202A'; c.fillRect(-170,86,90,14); c.fillStyle='#7CFC9A'; c.font='600 11px '+css('--f-mono'); c.textAlign='right'; if(!o.icon) c.fillText(o.p.on&&!o.p.inCyl?(s&&typeof dnRead==='function'?dnRead(s,o,'m').text:vn(m,1)+' g'):'0,0 g',-84,97);
   const V1=50, V2=V1+(o.p.inCyl?o.p.V:0), sc=0.84; c.strokeStyle=css('--ink'); c.fillStyle='rgba(255,255,255,.35)'; c.fillRect(60,-110,70,214); c.strokeRect(60,-110,70,214); c.fillStyle='rgba(90,160,230,.45)'; c.fillRect(61,104-V2*sc,68,V2*sc);
   c.fillStyle=css('--ink'); c.font='8px '+css('--f-body'); c.textAlign='left'; for(let v=0;v<=250;v+=10){ const y=104-v*sc; c.beginPath(); c.moveTo(60,y); c.lineTo(v%50?66:72,y); c.stroke(); if(v%50===0&&!o.icon) c.fillText(String(v),134,y+3); } if(!o.icon) c.fillText('mL',134,-118);
   const col={al:'#BFC5CC',fe:'#6B6F75',cu:'#B5652E',st:'#9A8F80',pl:'#E6E2D6'}[o.p.mat], sz=8+o.p.V*0.5; c.fillStyle=col; c.strokeStyle='rgba(0,0,0,.35)';
   if(o.p.inCyl){ c.fillRect(95-sz/2,104-sz-2,sz,sz); c.strokeRect(95-sz/2,104-sz-2,sz,sz); } else if(o.p.on){ c.fillRect(-125-sz/2,66-sz,sz,sz); c.strokeRect(-125-sz/2,66-sz,sz,sz); } else { c.fillRect(-20-sz/2,104-sz,sz,sz); c.strokeRect(-20-sz/2,104-sz,sz,sz); } }},
 /* ---------- Lực đẩy Archimedes ---------- */
 arch:{n:'Lực kế, vật nặng và cốc chất lỏng',kind:'equip',w:300,h:460,d:'Treo vật vào lực kế rồi hạ dần vào cốc chất lỏng. Số chỉ lực kế giảm: lực đẩy Archimedes F_A = P − F bằng trọng lượng phần chất lỏng bị vật chiếm chỗ.',p:{mat:'al',V:100,liq:1000,dep:0},
  props:[{k:'mat',l:'Vật',type:'select',o:MAT.slice(0,3).map(m=>[m[0],m[1]])},{k:'V',l:'Thể tích vật',type:'select',num:true,o:[[50,'50 cm³'],[100,'100 cm³']],show:o=>o.p.mat==='al'},{k:'V',l:'Thể tích vật (sắt, đồng)',type:'select',num:true,o:[[50,'50 cm³']],show:o=>o.p.mat!=='al'},{k:'liq',l:'Chất lỏng',type:'select',num:true,o:LIQ.slice(0,3)},{k:'dep',l:'Phần vật chìm',type:'range',min:0,max:100,step:5,u:'%',dec:0}],
  draw(c,o){ const r=archR(o), hb=o.p.V===50?40:60, top=-210, sY=top+150, bodyTop=sY+30, liqTop=40, rise=r.Vs/o.p.V*14;
   c.fillStyle='#4A586A'; c.fillRect(-120,top-10,180,8); c.fillRect(-120,top-10,8,430);
   c.fillStyle='#E8EEF6'; c.strokeStyle=css('--ink'); c.lineWidth=1.2; c.fillRect(-14,top,28,120); c.strokeRect(-14,top,28,120); c.fillStyle='#C0392B'; c.fillRect(-12,top+10+Math.min(100,r.F*12),24,3);
   c.fillStyle=css('--ink'); c.font='600 12px '+css('--f-mono'); c.textAlign='center'; if(!o.icon) c.fillText((RD6[o.id+'F']||vn(r.F,2)+' N'),0,top-14);
   const by=Math.max(bodyTop,liqTop-rise-hb+hb*o.p.dep/100);
   c.strokeStyle=css('--ink'); c.beginPath(); c.moveTo(0,top+120); c.lineTo(0,by); c.stroke();
   c.fillStyle='rgba(255,255,255,.3)'; c.fillRect(-70,liqTop-60,140,200); c.fillStyle=liqCol(o.p.liq); c.fillRect(-69,liqTop-rise,138,140+rise); c.strokeStyle=css('--ink'); c.strokeRect(-70,liqTop-60,140,200);
   const col={al:'#BFC5CC',fe:'#6B6F75',cu:'#B5652E'}[o.p.mat]; c.fillStyle=col; c.fillRect(-22,by,44,hb); c.strokeStyle='rgba(0,0,0,.4)'; c.strokeRect(-22,by,44,hb);
   if(!o.icon){ c.fillStyle=css('--muted'); c.font='11px '+css('--f-body'); c.textAlign='left'; c.fillText(liqName(o.p.liq),76,liqTop+20); } }},
 /* ---------- Áp suất chất lỏng ---------- */
 press:{n:'Bình chất lỏng và cảm biến áp suất',kind:'equip',w:340,h:420,d:'Đầu đo của cảm biến áp suất đặt ở độ sâu h dưới mặt chất lỏng. Áp suất tại điểm đó p = p₀ + ρgh (p₀ là áp suất khí quyển).',p:{liq:1000,h:10},
  props:[{k:'liq',l:'Chất lỏng',type:'select',num:true,o:LIQ},{k:'h',l:'Độ sâu h',type:'range',min:0,max:40,step:1,u:'cm',dec:0}],
  draw(c,o){ const top=-170, H0=360, sc=8; c.fillStyle='rgba(255,255,255,.3)'; c.fillRect(-90,top,180,H0); c.fillStyle=liqCol(o.p.liq); c.fillRect(-89,top+20,178,H0-21); c.strokeStyle=css('--ink'); c.lineWidth=1.4; c.strokeRect(-90,top,180,H0);
   c.fillStyle=css('--ink'); c.font='8px '+css('--f-body'); c.textAlign='right'; for(let h=0;h<=40;h+=5){ const y=top+20+h*sc; c.beginPath(); c.moveTo(-90,y); c.lineTo(-82,y); c.stroke(); if(!o.icon) c.fillText(String(h),-94,y+3); } if(!o.icon) c.fillText('cm',-94,top+10);
   const y=top+20+o.p.h*sc; c.strokeStyle='#2B3A4A'; c.lineWidth=3; c.beginPath(); c.moveTo(40,top-30); c.lineTo(40,y); c.stroke(); c.fillStyle='#C0392B'; c.beginPath(); c.arc(40,y,7,0,7); c.fill();
   c.fillStyle='#10202A'; c.fillRect(20,top-70,120,34); c.fillStyle='#7CFC9A'; c.font='600 13px '+css('--f-mono'); c.textAlign='center'; if(!o.icon) c.fillText((RD6[o.id+'p']||vn(pressP(o)/1000,2)+' kPa'),80,top-48); }},
 /* ---------- Dao động kí ---------- */
 oscope:{n:'Dao động kí, micro và nguồn âm',kind:'equip',w:460,h:330,d:'Micro biến dao động âm thành tín hiệu điện hiển thị trên màn dao động kí (10 × 8 ô). Đếm số ô ứng với một chu kì rồi nhân với hệ số thời gian (ms/ô) để tính chu kì T và tần số f = 1/T.',dLop:'Micro biến dao động âm thành tín hiệu điện hiển thị trên màn dao động kí (10 × 8 ô). Mỗi ô ngang ứng với 1 ms.',p:{src:'tf440',f:440,A:2,tb:0.5,vd:1},
  props:[{k:'src',l:'Nguồn âm',show:o=>!o.p.lop,type:'select',o:[['tf256','Âm thoa 256 Hz'],['tf440','Âm thoa 440 Hz'],['tf512','Âm thoa 512 Hz'],['gen','Loa nối máy phát tần số']]},{k:'src',l:'Nguồn âm',lop:true,show:o=>!!o.p.lop,type:'select',o:[['tf256','Âm thoa 256 Hz'],['tf440','Âm thoa 440 Hz'],['tf512','Âm thoa 512 Hz']]},{k:'f',l:'Tần số máy phát',show:o=>!o.p.lop,type:'range',min:100,max:1000,step:10,u:'Hz',dec:0},{k:'A',l:'Độ to (biên độ)',type:'range',min:0.5,max:3.5,step:0.5,u:'ô',dec:1},
   {k:'tb',l:'Thời gian',show:o=>!o.p.lop,type:'select',num:true,o:[[0.2,'0,2 ms/ô'],[0.5,'0,5 ms/ô'],[1,'1 ms/ô'],[2,'2 ms/ô']]}],
  draw(c,o,s){ const W=270, Hh=216, x0=-220, y0=-120, gx=W/10, gy=Hh/8, f=oscF(o), ph=(s&&s.x.oph_am)||0;
   c.fillStyle='#2A3341'; c.fillRect(x0-14,y0-14,W+28+92,Hh+28); c.fillStyle='#0E1A14'; c.fillRect(x0,y0,W,Hh);
   c.strokeStyle='rgba(124,252,154,.18)'; c.lineWidth=1; for(let i=0;i<=10;i++){ c.beginPath(); c.moveTo(x0+i*gx,y0); c.lineTo(x0+i*gx,y0+Hh); c.stroke(); } for(let j=0;j<=8;j++){ c.beginPath(); c.moveTo(x0,y0+j*gy); c.lineTo(x0+W,y0+j*gy); c.stroke(); }
   if(!o.icon){ c.strokeStyle='#7CFC9A'; c.lineWidth=2; c.beginPath(); for(let i=0;i<=W;i++){ const t=i/gx*o.p.tb/1000, y=y0+Hh/2-o.p.A*gy*Math.sin(2*Math.PI*f*t+ph); i?c.lineTo(x0+i,y):c.moveTo(x0+i,y); } c.stroke();
    c.fillStyle='#9FB3C8'; c.font='10px '+css('--f-mono'); c.textAlign='left'; c.fillText(vn(o.p.tb,1)+' ms/ô',x0+W+16,y0+20); c.fillText('1 V/ô',x0+W+16,y0+36); }
   c.fillStyle='#4A586A'; c.beginPath(); c.arc(x0+W+52,y0+110,15,0,7); c.fill(); c.beginPath(); c.arc(x0+W+52,y0+165,9,0,7); c.fill();
   c.fillStyle='#5B6A82'; c.fillRect(170,60,12,40); c.beginPath(); c.arc(176,54,10,0,7); c.fill(); c.strokeStyle='#5B6A82'; c.lineWidth=2; c.beginPath(); c.moveTo(176,100); c.quadraticCurveTo(176,130,130,120); c.stroke(); if(o.p.src.startsWith('tf')){ c.strokeStyle='#8E99A6'; c.lineWidth=5; c.beginPath(); c.moveTo(200,110); c.lineTo(200,30); c.moveTo(218,110); c.lineTo(218,30); c.stroke(); c.fillStyle='#8E99A6'; c.fillRect(203,105,12,28); } else { c.fillStyle='#3A4556'; c.fillRect(188,30,40,56); c.fillStyle='#22272F'; c.beginPath(); c.arc(208,58,14,0,7); c.fill(); } }}
});
function densM(o){ return matOf(o.p.mat)[2]*o.p.V*1e-3; }
/* số chỉ dụng cụ cuối cùng (lực kế, cảm biến áp suất) để hình vẽ hiện đúng số trên bảng */
const RD6={};
const arIdx=(s,o)=>its(s,'luu','arch').indexOf(o), prIdx=(s,o)=>its(s,'luu','press').indexOf(o);
const arRead=(s,o,k)=>{ const r=archR(o), q=MEAS.r(s,'force',k==='P'?r.P:r.F,'ar'+arIdx(s,o)+k); if(k==='F') RD6[o.id+'F']=q.text; return q; };
const prRead=(s,o)=>{ const q=MEAS.r(s,'manom',pressP(o)/1000,'pr'+prIdx(s,o),{range:[90,150]}); RD6[o.id+'p']=q.text; return q; };
const arCfg=s=>({cols:[{k:'liq',l:'ρ chất lỏng',u:'kg/m³',dec:0},{k:'V',l:'V chìm',u:'cm³',dec:0},{k:'P',l:'P (ngoài không khí)',u:'N',dec:2,err:0.025},{k:'F',l:'F (lực kế khi chìm)',u:'N',dec:2,err:0.025}],level:window.MEAS?MEAS.level('ly',s.x.title_luu):'k79',repeat:false,x:'V',y:'P',example:'P-F',
  hint:'Thêm cột tính lực đẩy FA = P - F, vẽ FA theo V chìm rồi khớp đường thẳng; so sánh với trọng lượng chất lỏng bị chiếm chỗ d·V = liq*9.8*V/1000000 (N).'});
const prCfg=s=>({cols:[{k:'liq',l:'ρ chất lỏng',u:'kg/m³',dec:0},{k:'h',l:'h',u:'cm',dec:0},{k:'p',l:'p',u:'kPa',dec:2,err:0.005}],level:window.MEAS?MEAS.level('ly',s.x.title_luu):'k79',repeat:false,x:'h',y:'p',example:'p-101.33',
  hint:'Áp suất khí quyển p₀ = 101,33 kPa. Thêm cột tính Δp = p - 101.33, vẽ Δp theo h rồi khớp đường thẳng; so sánh độ dốc với ρg.'});
function archR(o){ const rho=matOf(o.p.mat)[2], V=o.p.V*1e-6, Pw=rho*V*g0, Vs=o.p.V*o.p.dep/100, FA=o.p.liq*Vs*1e-6*g0; return {P:Pw,FA:FA,F:Math.max(0,Pw-FA),Vs:Vs}; }
function pressP(o){ return 101325+o.p.liq*g0*o.p.h/100; }
function oscF(o){ return o.p.src==='gen'?o.p.f:+o.p.src.slice(2); }

/* ---------- bảng điều khiển ---------- */
const BAL={range:[0,240],unit:'g',div:0.1,dec:1,noise:0.04,overrange:'OL',name:'Cân điện tử'}, CYL={range:[0,250],unit:'mL',div:2,dec:0,noise:0.5,overrange:'pin',name:'Bình chia độ'};
const dnCfg=s=>({cols:[{k:'m',l:'m',u:'g',dec:1,err:0.05},{k:'V1',l:'V₁',u:'mL',dec:0,err:0.5},{k:'V2',l:'V₂',u:'mL',dec:0,err:0.5}],level:window.MEAS?MEAS.level('ly',s.x.title_luu):'k79',x:'m',y:'V2',example:'m/(V2-V1)',
  hint:'Mỗi lần đo: đặt vật lên cân, rồi thả vật vào bình chia độ; bấm Ghi lần đo để chép số chỉ cân và bình chia độ vào sổ. Thêm cột tính để tự tính khối lượng riêng.'});
function dnRead(s,o,what){ if(!window.MEAS) return what==='m'?{v:densM(o),text:vn(densM(o),1)+' g'}:{v:what==='V1'?50:50+o.p.V,text:''}; return what==='m'?MEAS.read(BAL,densM(o),{s:s,key:'bal',kind:'balance'}):MEAS.read(CYL,what==='V1'?50:50+o.p.V,{s:s,key:'cyl'+what,kind:'cylinder'}); }
function luuPanel(s,el){ let h=''; s._ar=s._pr=s._dn=null;
 its(s,'luu','dens').forEach(o=>{ s._dn=o; const m=densM(o), rho=matOf(o.p.mat)[2];
  h+='<h3>Đo khối lượng riêng</h3><div class="row"><button class="btn sm" id="dnW">Đặt vật lên cân</button><button class="btn sm" id="dnC">Thả vật vào bình chia độ</button><button class="btn sm" id="dnR">Lấy vật ra</button></div>'
   +'<div class="kv"><div><span>Số chỉ cân</span><b>'+(o.p.on?dnRead(s,o,'m').text:'0,0 g')+'</b></div><div><span>Mực nước ban đầu V₁ (bình chia độ)</span><b>'+dnRead(s,o,'V1').text+'</b></div><div><span>Mực nước khi thả vật V₂</span><b>'+(o.p.inCyl?dnRead(s,o,'V2').text:'—')+'</b></div></div><div class="row"><button class="btn sm pri" id="dnRec">Ghi lần đo</button></div>'+(window.NOTEBOOK?NOTEBOOK.html(s,'dn_luu',dnCfg(s)):'');
  h+='<p class="hint">Khối lượng riêng ρ = m/V, với thể tích vật V = V₂ − V₁ (1 mL = 1 cm³).</p>';
  if(BENCH.done(s)) h+='<p class="msg">Bảng tra: '+matOf(o.p.mat)[1].toLowerCase()+' có khối lượng riêng '+vn(rho,0)+' kg/m³ = '+vn(rho/1000,2)+' g/cm³.</p>'; });
 its(s,'luu','arch').forEach(o=>{ s._ar=o; const r=archR(o), done=BENCH.done(s);
  const old=s.x.rows_ar_luu; if(old&&old.length&&window.NOTEBOOK){ const d=NOTEBOOK.state(s,'ar_luu'); if(!d.rows.length) old.forEach(q=>d.rows.push({liq:q[0],V:q[1],P:null,F:null})); delete s.x.rows_ar_luu; }
  h+='<h3>Lực đẩy Archimedes</h3><div class="kv"><div><span>Số chỉ lực kế khi vật ở ngoài không khí P</span><b>'+arRead(s,o,'P').text+'</b></div><div><span>Số chỉ lực kế lúc này F</span><b>'+arRead(s,o,'F').text+'</b></div><div><span>Thể tích phần chìm V (vạch bình tràn)</span><b>'+vn(r.Vs,0)+' cm³</b></div><div><span>Khối lượng riêng chất lỏng</span><b>'+o.p.liq+' kg/m³</b></div></div>'
   +'<div class="row"><button class="btn sm pri" id="arRec">Ghi lần đo</button></div>';
  if(window.NOTEBOOK) h+=NOTEBOOK.html(s,'ar_luu',arCfg(s));
  h+='<p class="hint">'+(o.p.dep>0?'Tự tính lực đẩy F_A = P − F từ hai số chỉ lực kế, so sánh với trọng lượng phần chất lỏng bị vật chiếm chỗ d·V.':'Hạ dần vật vào chất lỏng (thanh Phần vật chìm) và quan sát số chỉ lực kế.')+'</p>';
  if(done) h+='<p class="msg">Đáp án: F_A = '+vn(r.FA,3)+' N = d·V'+(o.p.dep===100?'; khối lượng riêng của vật ρ = P/F_A × ρ_lỏng = '+vn(r.P/r.FA*o.p.liq,0)+' kg/m³':'')+'. Lực đẩy Archimedes tỉ lệ với thể tích phần vật chìm và trọng lượng riêng của chất lỏng, không phụ thuộc chất làm vật.</p>'; });
 its(s,'luu','press').forEach(o=>{ s._pr=o; const p=pressP(o);
  const old=s.x.rows_pr_luu; if(old&&old.length&&window.NOTEBOOK){ const d=NOTEBOOK.state(s,'pr_luu'); if(!d.rows.length) old.forEach(q=>d.rows.push({liq:q[0],h:q[1],p:null})); delete s.x.rows_pr_luu; }
  h+='<h3>Áp suất chất lỏng</h3><div class="kv"><div><span>Số chỉ cảm biến áp suất p</span><b>'+prRead(s,o).text+'</b></div><div><span>Độ sâu đầu đo h (thước trên bình)</span><b>'+o.p.h+' cm</b></div><div><span>Khối lượng riêng chất lỏng</span><b>'+o.p.liq+' kg/m³</b></div></div>'
   +'<div class="row"><button class="btn sm pri" id="prRec">Ghi lần đo</button></div>';
  if(window.NOTEBOOK) h+=NOTEBOOK.html(s,'pr_luu',prCfg(s));
  h+=BENCH.done(s)?'<p class="msg">Đáp án: Δp = ρgh = '+vn((p-101325)/1000,2)+' kPa. Áp suất chất lỏng tăng tuyến tính theo độ sâu và tỉ lệ với khối lượng riêng của chất lỏng; các điểm cùng độ sâu trong cùng chất lỏng có áp suất bằng nhau.</p>':'<p class="hint">Đổi độ sâu, chất lỏng; ghi số chỉ cảm biến ở mỗi lần rồi tự tính áp suất do chất lỏng gây ra Δp = p − p₀.</p>'; });
 if(!h) h='<h3>Khối lượng riêng, chất lỏng</h3><p class="hint">Mở mẫu gợi ý: khối lượng riêng, lực đẩy Archimedes, áp suất chất lỏng.</p>';
 el.innerHTML=h;
 const on=(id,fn)=>{ const b=el.querySelector('#'+id); if(b) b.onclick=fn; };
 on('dnW',()=>{ const o=s._dn; o.p.inCyl=false; o.p.on=true; s.x.dnseen_luu=Object.assign(s.x.dnseen_luu||{},{m:dnRead(s,o,'m').v}); BENCH.change(); });
 on('dnC',()=>{ const o=s._dn; o.p.on=false; o.p.inCyl=true; s.x.dnseen_luu=Object.assign(s.x.dnseen_luu||{},{V2:dnRead(s,o,'V2').v}); BENCH.change(); });
 on('dnRec',()=>{ const o=s._dn, z=s.x.dnseen_luu||{}; if(z.m==null||z.V2==null){ toast('Cân vật và thả vật vào bình chia độ trước khi ghi.'); return; } if(window.NOTEBOOK) NOTEBOOK.add(s,'dn_luu',{m:z.m,V1:dnRead(s,o,'V1').v,V2:z.V2}); delete s.x.dnseen_luu; o.p.on=false; o.p.inCyl=false; BENCH.change(); });
 if(s._dn&&window.NOTEBOOK) NOTEBOOK.bind(el,s,'dn_luu',dnCfg(s));
 on('dnR',()=>{ const o=s._dn; o.p.on=false; o.p.inCyl=false; BENCH.change(); });
 on('arRec',()=>{ const o=s._ar; NOTEBOOK.add(s,'ar_luu',{liq:o.p.liq,V:archR(o).Vs,P:arRead(s,o,'P').v,F:arRead(s,o,'F').v}); BENCH.change(); });
 on('prRec',()=>{ const o=s._pr; NOTEBOOK.add(s,'pr_luu',{liq:o.p.liq,h:o.p.h,p:prRead(s,o).v}); BENCH.change(); });
 if(window.NOTEBOOK){ if(s._ar) NOTEBOOK.bind(el,s,'ar_luu',arCfg(s)); if(s._pr) NOTEBOOK.bind(el,s,'pr_luu',prCfg(s)); }
 const ch=(id,o)=>{ const cv=el.querySelector('#'+id); if(cv) drawChart(cv,o); };
 }
H.luu={tip:'Chỉnh thông số ở khung Thuộc tính (vật, phần vật chìm, độ sâu đầu đo…), rồi bấm Ghi số đo ở khung bên phải.',panel(s,el){ luuPanel(s,el); }};

/* dao động kí (giai đoạn 3, đợt 2): đọc số ô tới 0,2 ô; chu kì, tần số học sinh tự tính, đáp số hiện sau khi kết thúc */
const OSD={range:[0,10],unit:'ô',div:0.2,dec:1,noise:0.06,overrange:'pin',name:'Dao động kí'};
const osRead=(s,o)=>MEAS.read(OSD,1000/oscF(o)/o.p.tb,{s:s,key:'osc'+its(s,'am','oscope').indexOf(o),kind:'osc'});
/* bài lớp 7: cố định 1 ms/ô, có cột biên độ và tần số ghi trên âm thoa */
const osLop=s=>its(s,'am','oscope').some(o=>o.p.lop);
const osCfg=s=>osLop(s)?{cols:[{k:'f0',l:'Âm thoa',u:'Hz',dec:0},{k:'A',l:'Biên độ',u:'ô',dec:1},{k:'n',l:'Số ô / dao động',u:'ô',dec:1,err:0.1}],level:'k79',repeat:false,x:'f0',y:'n',example:'1000/n',
  hint:'Mỗi ô ngang ứng với 1 ms nên số ô của một dao động là thời gian một dao động tính bằng ms. Tần số f (Hz) = 1000 : thời gian một dao động (ms).'}:({cols:[{k:'n',l:'Số ô / chu kì',u:'ô',dec:1,err:0.1},{k:'tb',l:'Hệ số thời gian',u:'ms/ô',dec:1}],level:window.MEAS?MEAS.level('ly',s.x.title_am):'k79',repeat:false,x:'tb',y:'n',example:'n*tb',
  hint:'Thêm cột chu kì T (ms) = n*tb và tần số f (Hz) = 1000/(n*tb); so sánh với tần số ghi trên âm thoa.'});
function amPanel(s,el){ let h=''; s._os=null;
 its(s,'am','oscope').forEach(o=>{ s._os=o; const f=oscF(o), nd=1000/f/o.p.tb, rd=osRead(s,o);
  const old=s.x.rows_os_am; if(old&&old.length&&window.NOTEBOOK){ const d=NOTEBOOK.state(s,'os_am'); if(!d.rows.length) old.forEach(q=>d.rows.push({n:q[1],tb:q[2]})); delete s.x.rows_os_am; }
  h+=o.p.lop?'<h3>Hình sóng âm trên màn dao động kí</h3><div class="kv"><div><span>Tần số ghi trên âm thoa</span><b>'+o.p.src.slice(2)+' Hz</b></div><div><span>Biên độ</span><b>'+vn(o.p.A,1)+' ô</b></div><div><span>Số ô của một dao động (đọc trên màn)</span><b>'+rd.text+'</b></div><div><span>Mỗi ô ngang ứng với</span><b>'+vn(o.p.tb,0)+' ms</b></div></div>'
   :'<h3>Đo tần số âm bằng dao động kí</h3><div class="kv"><div><span>Nguồn âm</span><b>'+(o.p.src==='gen'?'Máy phát âm tần':'Âm thoa '+o.p.src.slice(2)+' Hz')+'</b></div><div><span>Số ô ứng với một chu kì (đọc trên màn)</span><b>'+(nd>10?'> 10 ô (tăng ms/ô)':nd<0.6?'quá nhỏ (giảm ms/ô)':rd.text)+'</b></div><div><span>Hệ số thời gian</span><b>'+vn(o.p.tb,1)+' ms/ô</b></div><div><span>Biên độ tín hiệu</span><b>'+vn(o.p.A,1)+' ô</b></div></div>';
  h+='<div class="row"><button class="btn sm pri" id="osRec"'+(nd>10||nd<0.6?' disabled':'')+'>Ghi lần đo</button></div>';
  if(window.NOTEBOOK) h+=NOTEBOOK.html(s,'os_am',osCfg(s));
  h+=(BENCH.done(s)?'<p class="msg">Đáp án: T = '+vn(1000/f,2)+' ms, f = '+vn(f,0)+' Hz.</p>'+(o.p.lop?'<p class="msg">Âm càng cao thì tần số càng lớn; âm càng to thì biên độ dao động càng lớn.</p>':''):'')+'<p class="hint">Bấm Dừng ở thanh trên để giữ hình trên màn khi đếm số ô.</p>'; });
 if(!h) h='<h3>Âm thanh, dao động kí</h3><p class="hint">Mở mẫu “Đo tần số âm bằng dao động kí”.</p>';
 el.innerHTML=h;
 const b=el.querySelector('#osRec'); if(b) b.onclick=()=>{ const o=s._os; NOTEBOOK.add(s,'os_am',o.p.lop?{f0:oscF(o),A:o.p.A,n:osRead(s,o).v}:{n:osRead(s,o).v,tb:o.p.tb}); BENCH.change(); };
 if(s._os&&window.NOTEBOOK) NOTEBOOK.bind(el,s,'os_am',osCfg(s)); }
H.am={tip:'Chọn nguồn âm, chỉnh độ to và hệ số thời gian (ms/ô); đếm số ô của một chu kì trên màn.',
 panel(s,el,light){ if(light) return; amPanel(s,el); }, /* vẽ lại ở mỗi khung hình thì không bấm được nút trong khung */
 tick(s,dt){ if(!its(s,'am','oscope').length) return false; s.x.oph_am=((s.x.oph_am||0)+dt*2.2)%(2*Math.PI); return true; }};

D.cats=D.cats.concat([{n:'Khối lượng riêng, chất lỏng',bench:'luu',items:['dens','arch','press']},{n:'Âm thanh',bench:'am',items:['oscope']}]);
const A=(s,t,x,y,p)=>BENCH.addItem(s,t,x,y,p);
D.templates=D.templates.concat([
 ['Độ giãn của lò xo và khối lượng vật treo',s=>{ s.bench='co'; A(s,'hooke',520,300,{k:40,n:0,lop:6}); },'co'],
 ['Định luật Hooke: đo độ cứng lò xo',s=>{ s.bench='co'; A(s,'hooke',520,300,{k:40,n:2}); },'co'],
 ['Đo khối lượng riêng bằng cân và bình chia độ',s=>{ s.bench='luu'; A(s,'dens',500,320,{mat:'al',V:20}); },'luu'],
 ['Lực đẩy Archimedes',s=>{ s.bench='luu'; A(s,'arch',500,300,{mat:'al',V:100,liq:1000,dep:0}); },'luu'],
 ['Áp suất chất lỏng theo độ sâu',s=>{ s.bench='luu'; A(s,'press',500,320,{liq:1000,h:10}); },'luu'],
 ['Độ cao, độ to của âm trên màn dao động kí',s=>{ s.bench='am'; A(s,'oscope',500,300,{src:'tf440',A:2,tb:1,lop:7}); },'am'],
 ['Đo tần số âm bằng dao động kí',s=>{ s.bench='am'; A(s,'oscope',500,300,{src:'tf440',A:2,tb:0.5}); },'am']]);
/* ----- vẽ sát thực tế (V3) ----- */
if(window.V3){ const V=V3, A=ART, tx=V.txt, dz=(k,f)=>{ T[k].draw=f; T[k].ownShadow=true; }, MT={al:'zinc',fe:'iron',cu:'copper'};
const cube=(c,x,y,z,m)=>{ const col={al:['#EEF2F5','#AEB7C0','#7C8791'],fe:['#A3AAB1','#6B737B','#454C53'],cu:['#F0B08A','#C4703E','#8A4520'],st:['#CFC5B6','#9A8F80','#6C6255'],pl:['#FFFFFF','#E6E2D6','#BDB8A8']}[m]||['#eee','#bbb','#888'], d=z*.32; c.fillStyle=col[1]; c.fillRect(x-z/2,y-z,z,z); c.fillStyle=col[0]; c.beginPath(); c.moveTo(x-z/2,y-z); c.lineTo(x-z/2+d,y-z-d); c.lineTo(x+z/2+d,y-z-d); c.lineTo(x+z/2,y-z); c.fill(); c.fillStyle=col[2]; c.beginPath(); c.moveTo(x+z/2,y-z); c.lineTo(x+z/2+d,y-z-d); c.lineTo(x+z/2+d,y-d); c.lineTo(x+z/2,y); c.fill(); };
dz('dens',(c,o,s)=>{ const m=densM(o), Y=o.icon?104:118, V2=50+(o.p.inCyl?o.p.V:0), k=.84, z=10+o.p.V*.55; V.ground(c,-120,Y+4,96); V.box(c,-206,Y-34,172,36,8,V.lin(c,0,Y-34,0,Y+2,[[0,'#F6F8FA'],[1,'#AEB8C2']])); c.strokeStyle='rgba(30,45,60,.45)'; c.lineWidth=1.2; c.stroke(); A.lcd(c,-194,Y-27,96,22,!o.icon&&o.p.on&&!o.p.inCyl?A.lcdText(s?dnRead(s,o,'m').text:vn(m,1)):'0,0',{digits:5,unit:'g'}); [-78,-56].forEach(x=>V.ball(c,x,Y-16,6,'blue')); V.barV(c,-120,Y-44,30,12,'steel',1); V.el(c,-120,Y-46,66,9); c.fillStyle=V.lin(c,-186,0,-54,0,V.S4('steel')); c.fill(); c.strokeStyle='#59636E'; c.lineWidth=1.2; c.stroke();
  V.ground(c,95,Y+4,56); V.box(c,46,Y-8,98,13,5,V.lin(c,0,Y-8,0,Y+5,[[0,'#DCE9F4'],[1,'#8FA9C0']])); V.cyl(c,{x:95,t:Y-222,b:Y-4,a:35,r:4,lip:true,liq:'rgba(96,170,226,.5)',lv:Y-6-V2*k,in:c=>{ if(o.p.inCyl) cube(c,92,Y-6,z,o.p.mat); }}); for(let v=0;v<=250;v+=10){ const y=Y-6-v*k; c.fillStyle='#1F3347'; c.fillRect(v%50?121:114,y,v%50?8:15,v%50?.9:1.5); if(v%50===0&&!o.icon&&v) tx(c,String(v),140,y,{s:11,a:'left'}); } if(!o.icon) tx(c,'mL',140,Y-228,{s:11,a:'left'}); if(!o.p.inCyl){ if(o.p.on) cube(c,-124,Y-46,z,o.p.mat); else { V.ground(c,0,Y+4,z); cube(c,-2,Y+3,z,o.p.mat); } } });
dz('arch',(c,o)=>{ const r=archR(o), hb=o.p.V===50?40:60, top=-210, liqTop=40, rise=r.Vs/o.p.V*14, by=Math.max(top+180,liqTop-rise-hb+hb*o.p.dep/100), b=o.icon?200:Math.max(200,212); V.ground(c,0,b,120); V.stand(c,-116,top-26,b-8,-140,130,10); V.arm(c,-116,6,top-12,9); V.barV(c,0,top-10,6,12,'steel',1);
  V.box(c,-17,top,34,120,5,V.lin(c,-17,0,17,0,V.S4('white'))); V.box(c,-10,top+7,20,106,2,'#FFFDF2'); c.fillStyle='#22303C'; for(let i=0;i<=50;i++) c.fillRect(-10,top+10+i*2,i%10?i%5?5:7:10,i%10?.6:1.3); if(!o.icon) for(let i=0;i<=5;i++) tx(c,String(i),5,top+10+i*20,{s:8.5,c:'#22303C'}); V.box(c,-13,top+8.3+Math.min(100,r.F*20),26,3.4,1,'#C0342A'); c.strokeStyle='#59636E'; c.lineWidth=2; c.beginPath(); c.moveTo(0,top+120); c.lineTo(0,top+126); c.arc(0,top+130,4,-PI/2,PI*.9); c.stroke(); V.line(c,[[0,top+134],[0,by]],V.dk()?'#C9D2DA':'#3A444E',1.4); if(!o.icon) tx(c,RD6[o.id+'F']||vn(r.F,2)+' N',28,top+20,{s:15,a:'left'});
  const Bk=c=>V.barV(c,0,by,46,hb,MT[o.p.mat]||'zinc',3); V.cyl(c,{t:liqTop-62,b:b-14,a:74,lip:true,r:12,liq:liqCol(o.p.liq),lv:liqTop-rise,in:Bk}); if(by<liqTop-62){ c.save(); c.beginPath(); c.rect(-60,-400,120,400+liqTop-62); c.clip(); Bk(c); c.restore(); } if(!o.icon) tx(c,liqName(o.p.liq),86,liqTop+36,{s:13.5,a:'left'}); });
const PI=Math.PI;
dz('press',(c,o)=>{ const top=-170, k=8, y=top+20+o.p.h*k; V.ground(c,0,196,110); V.cyl(c,{t:top,b:192,a:92,r:12,k:.1,liq:liqCol(o.p.liq),lv:top+20,in:c=>{ V.barV(c,40,top-30,6,y-top+30,'steel',2); V.barV(c,40,y-7,18,14,'black',3); V.ball(c,40,y+9,8,'red'); }}); V.barV(c,40,top-36,6,40,'steel',2); for(let h=0;h<=40;h++){ const Y=top+20+h*k; c.fillStyle='#1F3347'; c.fillRect(-90,Y,h%5?5:11,h%5?.8:1.5); if(h%5===0&&!o.icon) tx(c,String(h),-100,Y,{s:12,a:'right'}); } if(!o.icon){ tx(c,'cm',-100,top-2,{s:12,a:'right'}); c.strokeStyle='#C0342A'; c.setLineDash([5,4]); c.lineWidth=1.4; c.beginPath(); c.moveTo(-78,y); c.lineTo(30,y); c.stroke(); c.setLineDash([]); } A.casing(c,8,top-84,146,50,8,'blue'); A.lcd(c,16,top-76,130,34,A.lcdText(RD6[o.id+'p']||vn(pressP(o)/1000,2)),{digits:6,unit:'kPa'}); });
dz('oscope',(c,o,s)=>{ const W=270, H0=216, x0=-220, y0=-120, gx=W/10, g=H0/8, f=oscF(o), ph=(s&&s.x.oph_am)||0, B=132; V.ground(c,-36,B+4,220); A.casing(c,x0-16,y0-16,W+128,H0+36,12,'grey'); [-190,120].forEach(x=>V.box(c,x-18,B-14,36,14,3,'#2A3138')); V.box(c,x0-4,y0-4,W+8,H0+8,6,'#1A2126'); V.box(c,x0,y0,W,H0,3,'#08120E'); c.strokeStyle='rgba(124,252,170,.2)'; c.lineWidth=1; c.beginPath(); for(let i=0;i<=10;i++){ c.moveTo(x0+i*gx,y0); c.lineTo(x0+i*gx,y0+H0); } for(let j=0;j<=8;j++){ c.moveTo(x0,y0+j*g); c.lineTo(x0+W,y0+j*g); } c.stroke(); c.strokeStyle='rgba(124,252,170,.5)'; c.beginPath(); c.moveTo(x0,y0+H0/2); c.lineTo(x0+W,y0+H0/2); c.moveTo(x0+W/2,y0); c.lineTo(x0+W/2,y0+H0); c.stroke();
  [[5,'rgba(110,255,160,.25)'],[2.2,'#86FFB0']].forEach(q=>{ c.strokeStyle=q[1]; c.lineWidth=q[0]; c.beginPath(); for(let i=0;i<=W;i++){ const t=i/gx*o.p.tb/1000, y=y0+H0/2-o.p.A*g*Math.sin(2*PI*f*t+ph); i?c.lineTo(x0+i,y):c.moveTo(x0+i,y); } c.stroke(); }); c.fillStyle=V.lin(c,x0,y0,x0+W*.6,y0+H0,[[0,'rgba(255,255,255,.14)'],[.5,'rgba(255,255,255,0)']]); c.fillRect(x0,y0,W,H0); const X=x0+W+58; if(!o.icon){ tx(c,vn(o.p.tb,1)+' ms/ô',X,y0+6,{s:13,c:'#22384F'}); tx(c,'1 V/ô',X,y0+66,{s:13,c:'#22384F'}); } [[y0+34,17],[y0+94,17],[y0+140,11]].forEach((q,i)=>{ V.ball(c,X,q[0],q[1],'black'); V.line(c,[[X,q[0]],[X+q[1]*.6,q[0]-q[1]*.6]],'#fff',2.2); }); [-26,0,26].forEach((d,i)=>V.box(c,X+d-9,y0+164,18,11,3,i?'#7C8894':'#2E8B4A')); V.ball(c,X-20,y0+200,8,'brass'); V.ball(c,X+20,y0+200,8,'brass');
  V.cable(c,[X+20,y0+200],[200,B-4],'#2A3138',34); V.ground(c,202,B+4,26); V.barV(c,202,60,6,B-66,'steel',2); V.box(c,184,B-8,36,10,4,V.lin(c,0,B-8,0,B+2,V.S4('iron'))); V.barV(c,202,36,17,30,'black',5); V.ball(c,202,28,14,'steel'); c.strokeStyle='rgba(40,50,60,.55)'; c.lineWidth=.9; for(let i=-9;i<=9;i+=4.5){ c.beginPath(); c.moveTo(202+i,17); c.lineTo(202+i,39); c.moveTo(191,28+i); c.lineTo(213,28+i); c.stroke(); } const S=258; V.ground(c,S,B+4,34); if(o.p.src.indexOf('tf')===0){ V.wood(c,S-30,B-30,60,30,4); V.barV(c,S,B-48,7,20,'steel',2); c.strokeStyle='#7C8894'; c.lineWidth=7; c.beginPath(); c.arc(S,B-60,12,0,PI); c.stroke(); [-12,12].forEach(x=>V.barV(c,S+x,B-150,7,92,'steel',2)); } else { V.box(c,S-28,B-104,56,104,6,V.lin(c,S-28,0,S+28,0,[[0,'#6A5A4C'],[.4,'#3A322C'],[1,'#1E1A17']])); [[B-78,12],[B-34,21]].forEach(q=>{ V.ball(c,S,q[0],q[1],'black'); c.strokeStyle='#9AA6B2'; c.lineWidth=1.5; V.el(c,S,q[0],q[1],q[1]); c.stroke(); V.ball(c,S,q[0],q[1]*.36,'steel'); }); } }); }
})();
