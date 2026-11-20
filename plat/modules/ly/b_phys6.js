/* ===== Vật lý: bàn Khối lượng riêng – chất lỏng (khối lượng riêng, lực đẩy Archimedes, áp suất chất lỏng), mẫu định luật Hooke (dùng giá lò xo của bàn Cơ học)
   và bàn Âm thanh – dao động kí (đo tần số, chu kì; độ cao, độ to của âm). Bổ sung theo Chương trình GDPT 2018 (KHTN 6–9, Vật lí 10, 11). ===== */
(function(){
const P=window.PHYS, D=P.D, T=P.T, H=P.H; const g0=9.8;
D.benches.push(['luu','Khối lượng riêng, chất lỏng'],['am','Âm thanh, dao động kí']);
const its=(s,b,t)=>s.items.filter(o=>o.bench===b&&(!t||o.t===t));
const jit=(v,r)=>v*(1+(Math.random()-0.5)*2*r);
const MAT=[['al','Nhôm',2700],['fe','Sắt',7800],['cu','Đồng',8900],['st','Đá',2600],['pl','Nhựa PVC',1400]];
const LIQ=[[1000,'Nước (1000 kg/m³)'],[800,'Dầu ăn (800 kg/m³)'],[1100,'Nước muối (1100 kg/m³)'],[13600,'Thủy ngân (13 600 kg/m³)']];
const matOf=k=>MAT.find(m=>m[0]===k)||MAT[0];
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
   const V1=50, V2=V1+(o.p.inCyl?o.p.V:0), sc=2; c.strokeStyle=css('--ink'); c.fillStyle='rgba(255,255,255,.35)'; c.fillRect(60,-110,70,214); c.strokeRect(60,-110,70,214); c.fillStyle='rgba(90,160,230,.45)'; c.fillRect(61,104-V2*sc,68,V2*sc);
   c.fillStyle=css('--ink'); c.font='8px '+css('--f-body'); c.textAlign='left'; for(let v=0;v<=100;v+=5){ const y=104-v*sc; c.beginPath(); c.moveTo(60,y); c.lineTo(v%10?66:72,y); c.stroke(); if(v%10===0&&!o.icon) c.fillText(String(v),134,y+3); } if(!o.icon) c.fillText('mL',134,-118);
   const col={al:'#BFC5CC',fe:'#6B6F75',cu:'#B5652E',st:'#9A8F80',pl:'#E6E2D6'}[o.p.mat], sz=8+o.p.V*0.5; c.fillStyle=col; c.strokeStyle='rgba(0,0,0,.35)';
   if(o.p.inCyl){ c.fillRect(95-sz/2,104-sz-2,sz,sz); c.strokeRect(95-sz/2,104-sz-2,sz,sz); } else if(o.p.on){ c.fillRect(-125-sz/2,66-sz,sz,sz); c.strokeRect(-125-sz/2,66-sz,sz,sz); } else { c.fillRect(-20-sz/2,104-sz,sz,sz); c.strokeRect(-20-sz/2,104-sz,sz,sz); } }},
 /* ---------- Lực đẩy Archimedes ---------- */
 arch:{n:'Lực kế, vật nặng và cốc chất lỏng',kind:'equip',w:300,h:460,d:'Treo vật vào lực kế rồi hạ dần vào cốc chất lỏng. Số chỉ lực kế giảm: lực đẩy Archimedes F_A = P − F bằng trọng lượng phần chất lỏng bị vật chiếm chỗ.',p:{mat:'al',V:100,liq:1000,dep:0},
  props:[{k:'mat',l:'Vật',type:'select',o:MAT.slice(0,3).map(m=>[m[0],m[1]])},{k:'V',l:'Thể tích vật',type:'select',num:true,o:[[50,'50 cm³'],[100,'100 cm³']]},{k:'liq',l:'Chất lỏng',type:'select',num:true,o:LIQ.slice(0,3)},{k:'dep',l:'Phần vật chìm',type:'range',min:0,max:100,step:5,u:'%',dec:0}],
  draw(c,o){ const r=archR(o), hb=o.p.V===50?40:60, top=-210, sY=top+150, bodyTop=sY+30, liqTop=40, rise=r.Vs/o.p.V*14;
   c.fillStyle='#4A586A'; c.fillRect(-120,top-10,180,8); c.fillRect(-120,top-10,8,430);
   c.fillStyle='#E8EEF6'; c.strokeStyle=css('--ink'); c.lineWidth=1.2; c.fillRect(-14,top,28,120); c.strokeRect(-14,top,28,120); c.fillStyle='#C0392B'; c.fillRect(-12,top+10+Math.min(100,r.F*12),24,3);
   c.fillStyle=css('--ink'); c.font='600 12px '+css('--f-mono'); c.textAlign='center'; if(!o.icon) c.fillText(vn(r.F,2)+' N',0,top-14);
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
   c.fillStyle='#10202A'; c.fillRect(20,top-70,120,34); c.fillStyle='#7CFC9A'; c.font='600 13px '+css('--f-mono'); c.textAlign='center'; if(!o.icon) c.fillText(vn(pressP(o)/1000,2)+' kPa',80,top-48); }},
 /* ---------- Dao động kí ---------- */
 oscope:{n:'Dao động kí, micro và nguồn âm',kind:'equip',w:460,h:330,d:'Micro biến dao động âm thành tín hiệu điện hiển thị trên màn dao động kí (10 × 8 ô). Đếm số ô ứng với một chu kì rồi nhân với hệ số thời gian (ms/ô) để tính chu kì T và tần số f = 1/T.',p:{src:'tf440',f:440,A:2,tb:0.5,vd:1},
  props:[{k:'src',l:'Nguồn âm',type:'select',o:[['tf256','Âm thoa 256 Hz'],['tf440','Âm thoa 440 Hz'],['tf512','Âm thoa 512 Hz'],['gen','Loa nối máy phát tần số']]},{k:'f',l:'Tần số máy phát',type:'range',min:100,max:2000,step:10,u:'Hz',dec:0},{k:'A',l:'Độ to (biên độ)',type:'range',min:0.5,max:3.5,step:0.5,u:'ô',dec:1},
   {k:'tb',l:'Thời gian',type:'select',num:true,o:[[0.2,'0,2 ms/ô'],[0.5,'0,5 ms/ô'],[1,'1 ms/ô'],[2,'2 ms/ô']]}],
  draw(c,o,s){ const W=270, Hh=216, x0=-220, y0=-120, gx=W/10, gy=Hh/8, f=oscF(o), ph=(s&&s.x.oph_am)||0;
   c.fillStyle='#2A3341'; c.fillRect(x0-14,y0-14,W+28+92,Hh+28); c.fillStyle='#0E1A14'; c.fillRect(x0,y0,W,Hh);
   c.strokeStyle='rgba(124,252,154,.18)'; c.lineWidth=1; for(let i=0;i<=10;i++){ c.beginPath(); c.moveTo(x0+i*gx,y0); c.lineTo(x0+i*gx,y0+Hh); c.stroke(); } for(let j=0;j<=8;j++){ c.beginPath(); c.moveTo(x0,y0+j*gy); c.lineTo(x0+W,y0+j*gy); c.stroke(); }
   if(!o.icon){ c.strokeStyle='#7CFC9A'; c.lineWidth=2; c.beginPath(); for(let i=0;i<=W;i++){ const t=i/gx*o.p.tb/1000, y=y0+Hh/2-o.p.A*gy*Math.sin(2*Math.PI*f*t+ph); i?c.lineTo(x0+i,y):c.moveTo(x0+i,y); } c.stroke();
    c.fillStyle='#9FB3C8'; c.font='10px '+css('--f-mono'); c.textAlign='left'; c.fillText(vn(o.p.tb,1)+' ms/ô',x0+W+16,y0+20); c.fillText('1 V/ô',x0+W+16,y0+36); }
   c.fillStyle='#4A586A'; c.beginPath(); c.arc(x0+W+52,y0+110,15,0,7); c.fill(); c.beginPath(); c.arc(x0+W+52,y0+165,9,0,7); c.fill();
   c.fillStyle='#5B6A82'; c.fillRect(170,60,12,40); c.beginPath(); c.arc(176,54,10,0,7); c.fill(); c.strokeStyle='#5B6A82'; c.lineWidth=2; c.beginPath(); c.moveTo(176,100); c.quadraticCurveTo(176,130,130,120); c.stroke(); if(o.p.src.startsWith('tf')){ c.strokeStyle='#8E99A6'; c.lineWidth=5; c.beginPath(); c.moveTo(200,110); c.lineTo(200,30); c.moveTo(218,110); c.lineTo(218,30); c.stroke(); c.fillStyle='#8E99A6'; c.fillRect(203,105,12,28); } else { c.fillStyle='#3A4556'; c.fillRect(188,30,40,56); c.fillStyle='#22272F'; c.beginPath(); c.arc(208,58,14,0,7); c.fill(); } }}
});
function densM(o){ return matOf(o.p.mat)[2]*o.p.V*1e-3; }
function archR(o){ const rho=matOf(o.p.mat)[2], V=o.p.V*1e-6, Pw=rho*V*g0, Vs=o.p.V*o.p.dep/100, FA=o.p.liq*Vs*1e-6*g0; return {P:Pw,FA:FA,F:Math.max(0,Pw-FA),Vs:Vs}; }
function pressP(o){ return 101325+o.p.liq*g0*o.p.h/100; }
function oscF(o){ return o.p.src==='gen'?o.p.f:+o.p.src.slice(2); }

/* ---------- bảng điều khiển ---------- */
const BAL={range:[0,500],unit:'g',div:0.1,dec:1,noise:0.04,overrange:'OL',name:'Cân điện tử'}, CYL={range:[0,100],unit:'mL',div:1,dec:0,noise:0.3,overrange:'pin',name:'Bình chia độ'};
const dnCfg=s=>({cols:[{k:'m',l:'m',u:'g',dec:1,err:0.05},{k:'V1',l:'V₁',u:'mL',dec:0,err:0.5},{k:'V2',l:'V₂',u:'mL',dec:0,err:0.5}],level:window.MEAS?MEAS.level('ly',s.x.title_luu):'k79',x:'m',y:'V2',example:'m/(V2-V1)',
  hint:'Mỗi lần đo: đặt vật lên cân, rồi thả vật vào bình chia độ; bấm Ghi lần đo để chép số chỉ cân và bình chia độ vào sổ. Thêm cột tính để tự tính khối lượng riêng.'});
function dnRead(s,o,what){ if(!window.MEAS) return what==='m'?{v:densM(o),text:vn(densM(o),1)+' g'}:{v:what==='V1'?50:50+o.p.V,text:''}; return what==='m'?MEAS.read(BAL,densM(o),{s:s,key:'bal',kind:'balance'}):MEAS.read(CYL,what==='V1'?50:50+o.p.V,{s:s,key:'cyl'+what,kind:'cylinder'}); }
function luuPanel(s,el){ let h='';
 its(s,'luu','dens').forEach(o=>{ s._dn=o; const m=densM(o), rho=matOf(o.p.mat)[2];
  h+='<h3>Đo khối lượng riêng</h3><div class="row"><button class="btn sm" id="dnW">Đặt vật lên cân</button><button class="btn sm" id="dnC">Thả vật vào bình chia độ</button><button class="btn sm" id="dnR">Lấy vật ra</button></div>'
   +'<div class="kv"><div><span>Số chỉ cân</span><b>'+(o.p.on?dnRead(s,o,'m').text:'0,0 g')+'</b></div><div><span>Mực nước ban đầu V₁ (bình chia độ)</span><b>'+dnRead(s,o,'V1').text+'</b></div><div><span>Mực nước khi thả vật V₂</span><b>'+(o.p.inCyl?dnRead(s,o,'V2').text:'—')+'</b></div></div><div class="row"><button class="btn sm pri" id="dnRec">Ghi lần đo</button></div>'+(window.NOTEBOOK?NOTEBOOK.html(s,'dn_luu',dnCfg(s)):'');
  h+='<p class="hint">Khối lượng riêng ρ = m/V, với thể tích vật V = V₂ − V₁ (1 mL = 1 cm³).</p>';
  if(BENCH.done(s)) h+='<p class="msg">Bảng tra: '+matOf(o.p.mat)[1].toLowerCase()+' có khối lượng riêng '+vn(rho,0)+' kg/m³ = '+vn(rho/1000,2)+' g/cm³.</p>'; });
 its(s,'luu','arch').forEach(o=>{ s._ar=o; const r=archR(o), rows=s.x.rows_ar_luu||[];
  h+='<h3>Lực đẩy Archimedes</h3><div class="kv"><div><span>Trọng lượng vật trong không khí P</span><b>'+vn(r.P,2)+' N</b></div><div><span>Số chỉ lực kế F</span><b>'+vn(r.F,2)+' N</b></div><div><span>Lực đẩy F_A = P − F</span><b>'+vn(r.FA,2)+' N</b></div><div><span>Thể tích phần chìm V</span><b>'+vn(r.Vs,0)+' cm³</b></div><div><span>Trọng lượng chất lỏng bị chiếm chỗ d·V</span><b>'+vn(o.p.liq*g0*r.Vs*1e-6,2)+' N</b></div></div>'
   +'<div class="row"><button class="btn sm" id="arRec">Ghi số đo</button><button class="btn sm" id="arClr">Xóa bảng</button></div>';
  if(rows.length) h+=tbl(['Chất lỏng','V chìm (cm³)','F_A đo (N)','d·V (N)'],rows.map(q=>[liqName(q[0]),vn(q[1],0),vn(q[2],2),vn(q[0]*g0*q[1]*1e-6,2)]))+'<canvas class="chart" id="arCh" style="height:150px" aria-label="Lực đẩy theo thể tích phần chìm"></canvas>';
  h+='<p class="msg '+(o.p.dep>0?'good':'')+'">'+(o.p.dep>0?'Lực đẩy Archimedes F_A = d·V: tỉ lệ với thể tích phần vật chìm và trọng lượng riêng của chất lỏng, không phụ thuộc chất làm vật.':'Hạ dần vật vào chất lỏng (thanh Phần vật chìm) và quan sát số chỉ lực kế.')+'</p>';
  if(o.p.dep===100) h+='<p class="hint">Vật chìm hoàn toàn: khối lượng riêng của vật ρ = P/F_A × ρ_lỏng = '+vn(r.P/r.FA*o.p.liq,0)+' kg/m³ (cách đo khối lượng riêng bằng lực kế).</p>'; });
 its(s,'luu','press').forEach(o=>{ s._pr=o; const p=pressP(o), rows=s.x.rows_pr_luu||[];
  h+='<h3>Áp suất chất lỏng</h3><div class="kv"><div><span>Áp suất tại đầu đo p</span><b>'+vn(p/1000,2)+' kPa</b></div><div><span>Áp suất khí quyển p₀</span><b>101,33 kPa</b></div><div><span>Áp suất do chất lỏng Δp = p − p₀ = ρgh</span><b>'+vn((p-101325)/1000,2)+' kPa</b></div></div>'
   +'<div class="row"><button class="btn sm" id="prRec">Ghi số đo</button><button class="btn sm" id="prClr">Xóa bảng</button></div>';
  if(rows.length) h+=tbl(['Chất lỏng','h (cm)','Δp đo (kPa)','ρgh (kPa)'],rows.map(q=>[liqName(q[0]),vn(q[1],0),vn(q[2]/1000,2),vn(q[0]*g0*q[1]/100/1000,2)]))+'<canvas class="chart" id="prCh" style="height:150px" aria-label="Áp suất theo độ sâu"></canvas>';
  h+='<p class="msg good">Áp suất chất lỏng tăng tuyến tính theo độ sâu và tỉ lệ với khối lượng riêng của chất lỏng: Δp = ρgh. Các điểm cùng độ sâu trong cùng chất lỏng có áp suất bằng nhau.</p>'; });
 if(!h) h='<h3>Khối lượng riêng, chất lỏng</h3><p class="hint">Mở mẫu gợi ý: khối lượng riêng, lực đẩy Archimedes, áp suất chất lỏng.</p>';
 el.innerHTML=h;
 const on=(id,fn)=>{ const b=el.querySelector('#'+id); if(b) b.onclick=fn; };
 on('dnW',()=>{ const o=s._dn; o.p.inCyl=false; o.p.on=true; s.x.dnseen_luu=Object.assign(s.x.dnseen_luu||{},{m:dnRead(s,o,'m').v}); BENCH.change(); });
 on('dnC',()=>{ const o=s._dn; o.p.on=false; o.p.inCyl=true; s.x.dnseen_luu=Object.assign(s.x.dnseen_luu||{},{V2:dnRead(s,o,'V2').v}); BENCH.change(); });
 on('dnRec',()=>{ const o=s._dn, z=s.x.dnseen_luu||{}; if(z.m==null||z.V2==null){ toast('Cân vật và thả vật vào bình chia độ trước khi ghi.'); return; } if(window.NOTEBOOK) NOTEBOOK.add(s,'dn_luu',{m:z.m,V1:dnRead(s,o,'V1').v,V2:z.V2}); delete s.x.dnseen_luu; o.p.on=false; o.p.inCyl=false; BENCH.change(); });
 if(s._dn&&window.NOTEBOOK) NOTEBOOK.bind(el,s,'dn_luu',dnCfg(s));
 on('dnR',()=>{ const o=s._dn; o.p.on=false; o.p.inCyl=false; BENCH.change(); });
 on('arRec',()=>{ const o=s._ar, r=archR(o); rec(s,'rows_ar_luu',[o.p.liq,r.Vs,jit(r.FA,0.02)]); }); on('arClr',()=>{ s.x.rows_ar_luu=[]; BENCH.change(); });
 on('prRec',()=>{ const o=s._pr; rec(s,'rows_pr_luu',[o.p.liq,o.p.h,jit(pressP(o)-101325,0.015)]); }); on('prClr',()=>{ s.x.rows_pr_luu=[]; BENCH.change(); });
 const ch=(id,o)=>{ const cv=el.querySelector('#'+id); if(cv) drawChart(cv,o); };
 const R2=s.x.rows_ar_luu||[]; if(R2.length) ch('arCh',{x0:0,x1:110,y0:0,series:[{pts:R2.map(q=>[q[1],q[2]]),type:'dot',color:css('--c1'),r:5}],xlab:'V chìm (cm³)',ylab:'F_A (N)'});
 const R3=s.x.rows_pr_luu||[]; if(R3.length) ch('prCh',{x0:0,x1:42,y0:0,series:[{pts:R3.map(q=>[q[1],q[2]/1000]),type:'dot',color:css('--c1'),r:5}],xlab:'h (cm)',ylab:'Δp (kPa)'}); }
H.luu={tip:'Chỉnh thông số ở khung Thuộc tính (vật, phần vật chìm, độ sâu đầu đo…), rồi bấm Ghi số đo ở khung bên phải.',panel(s,el){ luuPanel(s,el); }};

function amPanel(s,el){ let h='';
 its(s,'am','oscope').forEach(o=>{ s._os=o; const f=oscF(o), Tms=1000/f, nd=Tms/o.p.tb, rows=s.x.rows_os_am||[];
  h+='<h3>Đo tần số âm bằng dao động kí</h3><div class="kv"><div><span>Số ô ứng với một chu kì</span><b>'+(nd>10?'> 10 ô (tăng ms/ô)':nd<0.6?'quá nhỏ (giảm ms/ô)':vn(nd,1)+' ô')+'</b></div><div><span>Chu kì T = số ô × '+vn(o.p.tb,1)+' ms</span><b>'+vn(Tms,2)+' ms</b></div><div><span>Tần số f = 1/T</span><b>'+vn(f,0)+' Hz</b></div><div><span>Biên độ tín hiệu</span><b>'+vn(o.p.A,1)+' ô</b></div></div>'
   +'<div class="row"><button class="btn sm" id="osRec">Ghi số đo</button><button class="btn sm" id="osClr">Xóa bảng</button></div>';
  if(rows.length) h+=tbl(['Nguồn âm','Số ô / chu kì','ms/ô','T (ms)','f đo (Hz)'],rows.map(q=>[q[0],vn(q[1],1),vn(q[2],1),vn(q[1]*q[2],2),vn(1000/(q[1]*q[2]),0)]));
  h+='<p class="msg good">Âm càng cao thì tần số càng lớn (chu kì trên màn càng ngắn); âm càng to thì biên độ dao động càng lớn. Âm thoa phát âm có tần số xác định, ghi trên âm thoa.</p><p class="hint">Bấm Dừng ở thanh trên để giữ hình trên màn khi đếm số ô.</p>'; });
 if(!h) h='<h3>Âm thanh, dao động kí</h3><p class="hint">Mở mẫu “Đo tần số âm bằng dao động kí”.</p>';
 el.innerHTML=h;
 const b=el.querySelector('#osRec'); if(b) b.onclick=()=>{ const o=s._os, f=oscF(o), nm=o.p.src==='gen'?'Máy phát '+vn(o.p.f,0)+' Hz':'Âm thoa '+o.p.src.slice(2)+' Hz'; rec(s,'rows_os_am',[nm,Math.round((1000/f)/o.p.tb*10)/10,o.p.tb]); };
 const c2=el.querySelector('#osClr'); if(c2) c2.onclick=()=>{ s.x.rows_os_am=[]; BENCH.change(); }; }
H.am={tip:'Chọn nguồn âm, chỉnh độ to và hệ số thời gian (ms/ô); đếm số ô của một chu kì trên màn.',
 panel(s,el){ amPanel(s,el); },
 tick(s,dt){ if(!its(s,'am','oscope').length) return false; s.x.oph_am=((s.x.oph_am||0)+dt*2.2)%(2*Math.PI); return true; }};

D.cats=D.cats.concat([{n:'Khối lượng riêng, chất lỏng',bench:'luu',items:['dens','arch','press']},{n:'Âm thanh',bench:'am',items:['oscope']}]);
const A=(s,t,x,y,p)=>BENCH.addItem(s,t,x,y,p);
D.templates=D.templates.concat([
 ['Định luật Hooke: đo độ cứng lò xo',s=>{ s.bench='co'; A(s,'hooke',520,300,{k:40,n:2}); },'co'],
 ['Đo khối lượng riêng bằng cân và bình chia độ',s=>{ s.bench='luu'; A(s,'dens',500,320,{mat:'al',V:20}); },'luu'],
 ['Lực đẩy Archimedes',s=>{ s.bench='luu'; A(s,'arch',500,300,{mat:'al',V:100,liq:1000,dep:0}); },'luu'],
 ['Áp suất chất lỏng theo độ sâu',s=>{ s.bench='luu'; A(s,'press',500,320,{liq:1000,h:10}); },'luu'],
 ['Đo tần số âm bằng dao động kí',s=>{ s.bench='am'; A(s,'oscope',500,300,{src:'tf440',A:2,tb:0.5}); },'am']]);
})();
