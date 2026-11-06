/* ===== Sinh học: bàn bổ sung (06/11/2026) – Tiêu hóa, Bài tiết, Miễn dịch, Nuôi cấy mô, PCR và điện di =====
   Nối vào môn 'sinh' đã chia bàn ở b_bio2.js (không gọi lại BENCHIFY vì sẽ xóa danh sách bàn). Khóa trạng thái s.x có hậu tố _<bàn>. */
(function(){
const PI=Math.PI, D=BENCH.def('sinh'), H=D.H, T=D.T;
D.benches.push(['th','Tiêu hóa'],['bt','Bài tiết'],['md','Miễn dịch'],['nc','Nuôi cấy mô'],['pcr','PCR, điện di']);
const its=(s,b,t)=>s.items.filter(o=>o.bench===b&&(!t||o.t===t)), one=(s,b,t)=>s.items.find(o=>o.bench===b&&o.t===t);
const txt=(c,t,x,y,o)=>{ o=o||{}; c.fillStyle=o.c||css('--ink'); c.font=(o.w||400)+' '+(o.s||12)+'px '+css(o.f||'--f-body'); c.textAlign=o.a||'center'; c.textBaseline=o.b||'alphabetic'; c.fillText(t,x,y); c.textBaseline='alphabetic'; };
const on=(el,id,f)=>{ const b=$('#'+id,el); if(b) b.onclick=f; };
const kv=L=>'<div class="kv">'+L.map(x=>'<div><span>'+x[0]+'</span><b>'+x[1]+'</b></div>').join('')+'</div>';
const big=(k,f)=>function(c,o,s){ c.save(); c.scale(k,k); try{ f.call(this,c,o,s); } finally{ c.restore(); } };
const verdict=(ok,t,why)=>'<p class="msg '+(ok?'good':'bad')+'"><b>'+(ok?'Đạt':'Chưa đạt')+':</b> '+t+'</p>'+(why?'<p class="hint">'+why+'</p>':'');
function tube(c,x,y,col,lab,extra){ c.fillStyle='rgba(190,215,240,.3)'; c.strokeStyle=css('--ink'); c.lineWidth=1.3; c.beginPath(); c.moveTo(x-11,y-60); c.lineTo(x-11,y+36); c.arc(x,y+36,11,PI,0,true); c.lineTo(x+11,y-60); c.stroke();
  if(col){ c.save(); c.beginPath(); c.rect(x-11,y-10,22,60); c.clip(); c.globalAlpha=.85; c.fillStyle=col; c.fillRect(x-11,y-10,22,60); c.globalAlpha=1; if(extra) extra(); c.restore(); } if(lab) txt(c,lab,x,y+64,{s:10,c:css('--muted')}); }

/* ================= TIÊU HÓA: enzyme amylase, pepsin, lipase ================= */
const ENZ={amy:['Amylase (nước bọt)','Hồ tinh bột','miệng'],pep:['Pepsin (dịch vị)','Lòng trắng trứng luộc','dạ dày'],lip:['Lipase (dịch tụy)','Dầu ăn trong sữa','ruột non']};
const CND={opt:['37 °C, pH thích hợp',1],boil:['Enzyme đã đun sôi',0],cold:['Để ở 0 °C',0.06],ph:['Sai pH (amylase + HCl; pepsin, lipase + NaOH)',0.05],water:['Thay enzyme bằng nước cất',0],nobile:['Không có muối mật (với lipase)',0.3]};
const dgRate=o=>{ let k=CND[o.p.cond][1]; if(o.p.cond==='nobile'&&o.p.enz!=='lip') k=1; return k; };
const dgLeft=(s,o)=>{ const q=(s.x.dg_th||{})[o.id]; const t=q?q.t:0; return Math.exp(-dgRate(o)*t/7); };
Object.assign(T,{
 digest:{n:'Ống nghiệm thí nghiệm enzyme tiêu hóa',kind:'equip',w:204,h:340,d:'Ống nghiệm chứa cơ chất và enzyme tiêu hóa. Chọn enzyme, điều kiện; đặt vào bể ổn nhiệt, sau đó thử bằng thuốc thử ở khung bên phải.',p:{enz:'amy',cond:'opt'},
  props:[{k:'enz',l:'Enzyme',type:'select',o:Object.keys(ENZ).map(k=>[k,ENZ[k][0]])},{k:'cond',l:'Điều kiện',type:'select',o:Object.keys(CND).map(k=>[k,CND[k][0]])}],
  draw:big(1.7,function(c,o,s){ const q=s&&s.x.dg_th&&s.x.dg_th[o.id], left=s?dgLeft(s,o):1, e=o.p.enz; let col=e==='amy'?'#E9E4D2':e==='pep'?'#F3F1EA':'#F6E8B8';
   if(q&&q.test==='iot') col=left>0.3?'#2B2D7A':'#C9892B'; if(q&&q.test==='ben') col=left<0.7?'#C0502A':'#3D8BD9'; if(q&&q.test==='phe') col=left>0.5?'#E58FB8':'#F6F1E4';
   tube(c,0,0,col,o.icon?'':ENZ[e][0].split(' ')[0],()=>{ if(e==='pep'){ const r=3+9*left; c.fillStyle='#FFFFFF'; c.strokeStyle='#C9C2B0'; c.lineWidth=1; c.fillRect(-r/2,30-r,r,r); c.strokeRect(-r/2,30-r,r,r); } if(e==='lip'&&left>0.2){ c.fillStyle='#E8C25A'; c.fillRect(-11,-10,22,6*left+2); } });
   if(!o.icon&&q) txt(c,vn(Math.round(q.t),0)+' phút',0,-70,{s:10,c:css('--muted')}); })}
});
H.th={own:true,tip:'Chọn từng ống để đổi enzyme, điều kiện; bấm Ủ ở bể ổn nhiệt rồi thử bằng thuốc thử ở khung bên phải.',
 tick(s,dt){ const r=s.x.run_th; if(!r||!r.on) return false; const add=dt*5; its(s,'th','digest').forEach(o=>{ const m=(s.x.dg_th=s.x.dg_th||{}), q=m[o.id]||(m[o.id]={t:0}); q.t=Math.min(30,q.t+add); }); r.t=Math.min(30,r.t+add); if(r.t>=30){ r.on=false; BENCH.change(true); } return true; },
 panel(s,el,light){ const L=its(s,'th','digest'); if(light) return; let h='';
  if(!L.length){ el.innerHTML='<h3>Tiêu hóa</h3><p class="hint">Đặt ống nghiệm thí nghiệm enzyme tiêu hóa lên bàn, hoặc mở một bài mẫu.</p>'; return; }
  const r=s.x.run_th; h+='<h3>Ủ và thử thuốc thử</h3><div class="row"><button class="btn pri sm" id="dgRun">'+(r&&r.on?'Đang ủ…':'Ủ ở bể ổn nhiệt 30 phút')+'</button><button class="btn sm" id="dgIot">Thử bằng iot</button><button class="btn sm" id="dgBen">Thử bằng Benedict</button><button class="btn sm" id="dgPhe">Thử phenolphtalein</button><button class="btn sm" id="dgClr">Làm lại</button></div>';
  h+='<div class="tbl"><table class="t"><thead><tr><th>Ống</th><th>Enzyme, cơ chất</th><th>Điều kiện</th><th>Thời gian</th><th>Cơ chất còn lại</th><th>Quan sát</th></tr></thead><tbody>'+L.map((o,i)=>{ const q=(s.x.dg_th||{})[o.id]||{t:0}, left=dgLeft(s,o), e=o.p.enz;
    let ob='—'; if(q.test==='iot') ob=e==='amy'?(left>0.3?'Xanh tím: còn tinh bột':'Vàng nâu: tinh bột đã bị phân giải'):'Không áp dụng'; else if(q.test==='ben') ob=e==='amy'?(left<0.7?'Đỏ gạch: có đường mantozơ':'Xanh lam: chưa có đường khử'):'Không áp dụng'; else if(q.test==='phe') ob=e==='lip'?(left>0.5?'Còn màu hồng: chưa tạo axit béo':'Mất màu hồng: tạo axit béo'):'Không áp dụng'; else if(e==='pep'&&q.t>0) ob=left<0.5?'Mẩu lòng trắng trứng tan gần hết, dịch trong':'Mẩu lòng trắng trứng hầu như còn nguyên';
    return '<tr><td>'+(i+1)+'</td><td>'+ENZ[e][0]+' + '+lc(ENZ[e][1])+'</td><td>'+CND[o.p.cond][0]+'</td><td>'+vn(Math.round(q.t),0)+' phút</td><td>'+vn(left*100,0)+' %</td><td>'+ob+'</td></tr>'; }).join('')+'</tbody></table></div>';
  const done=L.every(o=>((s.x.dg_th||{})[o.id]||{}).t>=30), opt=L.filter(o=>dgRate(o)>=0.99), ctl=L.filter(o=>dgRate(o)<0.99);
  if(done){ const ok=opt.length>0&&ctl.length>0&&opt.every(o=>dgLeft(s,o)<0.1)&&ctl.every(o=>dgLeft(s,o)>dgLeft(s,opt[0])+0.3);
    h+=verdict(ok,ok?'có ống thí nghiệm ở điều kiện thích hợp và ống đối chứng; kết quả cho thấy enzyme chỉ hoạt động mạnh ở nhiệt độ, pH thích hợp.':'cần ít nhất một ống ở điều kiện thích hợp (37 °C, pH đúng) và một ống đối chứng (đun sôi, sai pH, 0 °C hoặc nước cất) để so sánh.',
     'Enzyme là protein: đun sôi làm biến tính nên mất hoạt tính vĩnh viễn; ở 0 °C enzyme chỉ hoạt động rất yếu (hoạt động trở lại khi ấm lên); mỗi enzyme có pH tối ưu riêng: amylase nước bọt pH khoảng 7, pepsin pH khoảng 2, lipase pH khoảng 8. Muối mật nhũ tương hóa lipid thành giọt nhỏ, làm tăng diện tích tiếp xúc với lipase.'); }
  else h+='<p class="hint">Bấm Ủ để giữ các ống ở bể ổn nhiệt 30 phút (1 giây trên màn hình bằng 5 phút). Sau đó thử: iot nhận biết tinh bột, Benedict nhận biết đường khử, phenolphtalein cho biết dịch có còn kiềm (chưa tạo axit béo) hay không.</p>';
  el.innerHTML=h;
  on(el,'dgRun',()=>{ s.x.run_th={on:true,t:0}; s.x.dg_th={}; BENCH.change(true); });
  const test=k=>()=>{ const m=(s.x.dg_th=s.x.dg_th||{}); L.forEach(o=>{ const q=m[o.id]||(m[o.id]={t:0}); q.test=k; }); BENCH.change(); };
  on(el,'dgIot',test('iot')); on(el,'dgBen',test('ben')); on(el,'dgPhe',test('phe')); on(el,'dgClr',()=>{ s.x.dg_th={}; s.x.run_th=null; BENCH.change(); }); }};

/* ================= BÀI TIẾT: que thử nước tiểu, đơn vị thận ================= */
const URI={nor:['Người khỏe mạnh',{glu:0,pro:0,sg:1.018,ph:6,ery:0,leu:0,nit:0,ket:0,vol:1.5}],
 water:['Vừa uống nhiều nước',{glu:0,pro:0,sg:1.004,ph:6.5,ery:0,leu:0,nit:0,ket:0,vol:3}],
 dry:['Mất nước sau vận động ra nhiều mồ hôi',{glu:0,pro:0,sg:1.032,ph:5.5,ery:0,leu:0,nit:0,ket:1,vol:0.6}],
 dm:['Người bị đái tháo đường chưa điều trị',{glu:3,pro:0,sg:1.030,ph:5.5,ery:0,leu:0,nit:0,ket:2,vol:3}],
 gn:['Người bị viêm cầu thận',{glu:0,pro:3,sg:1.015,ph:6,ery:2,leu:1,nit:0,ket:0,vol:0.9}],
 uti:['Người bị nhiễm khuẩn đường tiết niệu',{glu:0,pro:1,sg:1.020,ph:7.5,ery:1,leu:3,nit:1,ket:0,vol:1.4}]};
const PAD=[['glu','Glucose'],['pro','Protein'],['ket','Thể xeton'],['ery','Hồng cầu'],['leu','Bạch cầu'],['nit','Nitrit'],['ph','pH'],['sg','Tỉ trọng']];
const lvl=v=>['Âm tính','Vết (±)','Dương tính (+)','Dương tính mạnh (++)'][Math.min(3,v)];
const ADH={low:['Thấp (uống nhiều nước)',0.2],nor:['Bình thường',1],high:['Cao (thiếu nước)',3]};
function nephron(o){ const g=o.p.glu, gfr=125, fl=g*gfr/100, ex=Math.max(0,g-180)*1.25*0.4; const adh=ADH[o.p.adh][1], vol=Math.max(0.4,Math.min(12,1.4/adh+ex*1440/1000/40)); return {gfr:gfr,fl:fl,ex:ex,re:fl-ex,vol:vol,urea:30*1.25*1440*0.5/(vol*10),uglu:ex*1440/1000/vol}; }
Object.assign(T,{
 urine:{n:'Que thử nước tiểu 10 thông số',kind:'equip',w:300,h:330,d:'Nhúng que thử vào cốc nước tiểu, đọc màu các ô sau 60 giây và so với bảng màu chuẩn.',p:{who:'nor'},props:[{k:'who',l:'Mẫu nước tiểu',type:'select',o:Object.keys(URI).map(k=>[k,URI[k][0]])}],
  draw:big(1.5,function(c,o,s){ const u=URI[o.p.who][1], rd=s&&s.x.ur_bt&&s.x.ur_bt[o.id]; c.fillStyle='rgba(190,215,240,.25)'; c.strokeStyle=css('--ink'); c.lineWidth=1.3; c.beginPath(); c.moveTo(-60,-30); c.lineTo(-52,80); c.lineTo(0,80); c.lineTo(8,-30); c.stroke();
   const yc=u.sg>1.028?'#D9A21B':u.sg<1.008?'#F6F0C8':'#EBCB55'; c.fillStyle=yc; c.globalAlpha=.75; c.beginPath(); c.moveTo(-58,0); c.lineTo(-52,78); c.lineTo(0,78); c.lineTo(6,0); c.fill(); c.globalAlpha=1;
   c.fillStyle='#FFFFFF'; c.strokeStyle='#B9C2CE'; c.fillRect(30,-90,16,180); c.strokeRect(30,-90,16,180); PAD.forEach((p,i)=>{ let col='#F2EED9'; if(rd){ const v=u[p[0]]; col=p[0]==='glu'?['#9FD6C7','#A9C97A','#9AA845','#7A6A2B'][v]:p[0]==='pro'?['#E8EB8F','#C9DD7E','#9CC98A','#5FA88F'][v]:p[0]==='ph'?(v>7?'#4E9A74':v<6?'#E59A3C':'#C2B84A'):p[0]==='sg'?(v>1.025?'#B6A23C':v<1.008?'#2F6F6A':'#7A8B40'):['#F2EED9','#E8C8C8','#D18BA4','#9B4A7A'][Math.min(3,v)]; } c.fillStyle=col; c.fillRect(32,-84+i*21,12,14); }); })},
 nephron:{n:'Mô hình đơn vị thận (nephron)',kind:'equip',w:450,h:360,d:'Mô hình lọc máu ở cầu thận, tái hấp thu ở ống thận. Đổi nồng độ glucose trong máu và mức hormone ADH để xem thành phần nước tiểu thay đổi.',p:{glu:100,adh:'nor'},
  props:[{k:'glu',l:'Glucose máu',type:'range',min:60,max:400,step:10,u:'mg/dL',dec:0},{k:'adh',l:'Hormone ADH',type:'select',o:Object.keys(ADH).map(k=>[k,ADH[k][0]])}],
  draw:big(1.5,function(c,o){ const n=nephron(o); c.strokeStyle='#B03A3A'; c.lineWidth=3; c.beginPath(); c.moveTo(-140,-80); c.lineTo(-90,-80); c.stroke(); c.fillStyle='#E07A7A'; c.beginPath(); c.arc(-80,-80,14,0,7); c.fill();
   c.strokeStyle='#6A85A8'; c.lineWidth=2; c.beginPath(); c.arc(-80,-80,22,0.6,2*PI-0.6); c.stroke(); c.strokeStyle='#E4B84A'; c.lineWidth=6; c.beginPath(); c.moveTo(-60,-70); c.bezierCurveTo(0,-110,20,-30,-10,-10); c.lineTo(-10,60); c.quadraticCurveTo(10,90,30,60); c.lineTo(30,-20); c.bezierCurveTo(60,-60,90,-20,90,10); c.lineTo(90,90); c.stroke();
   if(!o.icon){ txt(c,'Cầu thận',-80,-110,{s:10}); txt(c,'Quai Henle',10,104,{s:10}); txt(c,'Ống góp',90,108,{s:10}); txt(c,'Nước tiểu '+vn(n.vol,1)+' L/ngày',60,-100,{s:11,w:600}); if(n.ex>0) txt(c,'Có glucose trong nước tiểu',60,-84,{s:11,c:css('--bad')}); } })}
});
H.bt={own:true,tip:'Chọn que thử để đổi mẫu nước tiểu; chọn mô hình đơn vị thận để đổi glucose máu, hormone ADH.',
 panel(s,el,light){ if(light) return; const U=its(s,'bt','urine'), N=one(s,'bt','nephron'); let h='';
  if(U.length){ h+='<h3>Phân tích nước tiểu bằng que thử</h3><div class="row"><button class="btn pri sm" id="urGo">Nhúng que thử, đọc sau 60 giây</button></div>'; const m=s.x.ur_bt||{};
   if(U.some(o=>m[o.id])){ h+='<div class="tbl"><table class="t"><thead><tr><th>Thông số</th><th>Giá trị bình thường</th>'+U.map(o=>'<th>'+esc(URI[o.p.who][0])+'</th>').join('')+'</tr></thead><tbody>'+PAD.map(p=>'<tr><td>'+p[1]+'</td><td>'+(p[0]==='ph'?'4,5 – 8':p[0]==='sg'?'1,005 – 1,030':'Âm tính')+'</td>'+U.map(o=>{ const v=URI[o.p.who][1][p[0]], bad=p[0]==='ph'?(v>7.5||v<5):p[0]==='sg'?(v>1.030||v<1.005):v>0; return '<td'+(bad?' style="color:var(--bad);font-weight:600"':'')+'>'+(p[0]==='ph'?vn(v,1):p[0]==='sg'?v.toFixed(3).replace('.',','):lvl(v))+'</td>'; }).join('')+'</tr>').join('')+'</tbody></table></div>';
    const NOTE={nor:'các thông số trong giới hạn bình thường.',water:'nước tiểu loãng (tỉ trọng thấp) do thận thải bớt nước thừa: ADH giảm.',dry:'nước tiểu đặc (tỉ trọng cao), có vết thể xeton: cơ thể giữ nước, ADH tăng.',dm:'có glucose và thể xeton: glucose máu vượt ngưỡng thận (khoảng 180 mg/dL), ống thận không tái hấp thu hết.',gn:'có protein và hồng cầu: cầu thận bị tổn thương nên lọc cả phân tử lớn và tế bào máu.',uti:'có bạch cầu và nitrit, pH cao: dấu hiệu vi khuẩn trong đường tiết niệu.'};
    h+='<p class="hint">'+U.filter(o=>m[o.id]).map(o=>'<b>'+esc(URI[o.p.who][0])+':</b> '+NOTE[o.p.who]).join('<br>')+'</p><p class="hint">Que thử chỉ dùng để sàng lọc; chẩn đoán cần xét nghiệm và khám của bác sĩ.</p>'; } }
  if(N){ const n=nephron(N); h+='<h3>Lọc máu và tạo nước tiểu</h3>'+kv([['Lọc ở cầu thận (GFR)',n.gfr+' mL/phút'],['Glucose được lọc',vn(n.fl,0)+' mg/phút'],['Glucose tái hấp thu',vn(n.re,0)+' mg/phút'],['Glucose trong nước tiểu',vn(n.uglu,1)+' g/L'],['Thể tích nước tiểu',vn(n.vol,1)+' L/ngày']]);
   h+='<div class="tbl"><table class="t"><thead><tr><th>Chất</th><th>Huyết tương</th><th>Dịch lọc (nang Bowman)</th><th>Nước tiểu</th></tr></thead><tbody><tr><td>Protein</td><td>7 g/dL</td><td>gần 0</td><td>0</td></tr><tr><td>Glucose</td><td>'+N.p.glu+' mg/dL</td><td>'+N.p.glu+' mg/dL</td><td>'+(n.uglu>0?vn(n.uglu*100,0)+' mg/dL':'0')+'</td></tr><tr><td>Urê</td><td>30 mg/dL</td><td>30 mg/dL</td><td>khoảng '+vn(n.urea,0)+' mg/dL</td></tr></tbody></table></div>';
   h+='<p class="msg '+(n.ex===0?'good':'bad')+'">'+(n.ex===0?'Ống thận tái hấp thu hết glucose, nước tiểu không có glucose.':'Glucose máu '+N.p.glu+' mg/dL vượt ngưỡng thận nên có glucose trong nước tiểu; glucose kéo theo nước nên lượng nước tiểu tăng (tiểu nhiều).')+'</p><p class="hint">'+'Cầu thận lọc huyết tương trừ protein và tế bào máu; ống thận tái hấp thu glucose (khi glucose máu vượt ngưỡng thận khoảng 180 mg/dL thì không tái hấp thu hết), phần lớn nước và muối, khoảng một nửa urê, tiết thêm H⁺, K⁺. ADH tăng tái hấp thu nước ở ống góp: nhiều ADH thì nước tiểu ít và đặc.</p>'; }
  if(!h) h='<h3>Bài tiết</h3><p class="hint">Đặt que thử nước tiểu hoặc mô hình đơn vị thận lên bàn.</p>';
  el.innerHTML=h; on(el,'urGo',()=>{ const m=(s.x.ur_bt=s.x.ur_bt||{}); U.forEach(o=>{ m[o.id]=1; }); BENCH.change(); }); }};

/* ================= MIỄN DỊCH: nhóm máu, đáp ứng miễn dịch ================= */
const BLOOD=['O+','O−','A+','A−','B+','B−','AB+','AB−'];
const agg=(b,sr)=>sr==='A'?b.indexOf('A')>=0:sr==='B'?b.indexOf('B')>=0:b.indexOf('+')>=0;
function abCurve(o){ const pts=[], b=+o.p.boost, inf=o.p.inf==='yes'?90:null, vac=o.p.vac==='yes'; let peak1=0, peak2=0, sick=null;
  const g=(t,t0,lag,amp,tau)=>t<t0+lag?0:amp*(1-Math.exp(-(t-t0-lag)/3))*Math.exp(-(t-t0-lag)/tau);
  for(let t=0;t<=150;t++){ let y=0; if(vac){ y+=g(t,0,7,1,25); if(b>0) y+=g(t,b,2,8,60); } if(inf!==null){ const pre=pts.length?pts[inf]?pts[inf][1]:0:0; if(t>=inf) y+=g(t,inf,vac?2:7,vac?6:1.2,vac?60:25); }
    pts.push([t,y]); if(t<b||!b) peak1=Math.max(peak1,y); else peak2=Math.max(peak2,y); }
  if(inf!==null){ const at=pts[inf][1]; sick=at<0.3; } return {pts:pts,peak1:peak1,peak2:peak2,sick:sick,inf:inf}; }
Object.assign(T,{
 abo:{n:'Bộ thử nhóm máu (huyết thanh anti-A, anti-B, anti-D)',kind:'equip',w:405,h:216,d:'Nhỏ một giọt máu vào ba ô, thêm huyết thanh anti-A, anti-B, anti-D, trộn đều và quan sát hiện tượng ngưng kết.',p:{b:'A+'},props:[{k:'b',l:'Mẫu máu',type:'select',o:BLOOD.map(x=>[x,'Mẫu máu '+(BLOOD.indexOf(x)+1)])}],
  draw:big(1.35,function(c,o,s){ const done=s&&s.x.abo_md&&s.x.abo_md[o.id]; c.fillStyle='#F7F7F2'; c.strokeStyle=css('--ink'); c.lineWidth=1.3; c.fillRect(-140,-60,280,110); c.strokeRect(-140,-60,280,110);
   ['A','B','D'].forEach((sr,i)=>{ const x=-90+i*90; c.fillStyle='#FFFFFF'; c.beginPath(); c.arc(x,-5,30,0,7); c.fill(); c.stroke(); if(done){ const a=agg(o.p.b,sr); c.fillStyle='#C23B3B'; if(a){ for(let k=0;k<14;k++){ const an=k*2.4, r=6+((k*7)%14); c.beginPath(); c.arc(x+r*Math.cos(an),-5+r*Math.sin(an),3+(k%3),0,7); c.fill(); } } else { c.globalAlpha=.55; c.beginPath(); c.arc(x,-5,22,0,7); c.fill(); c.globalAlpha=1; } } if(!o.icon) txt(c,'anti-'+sr,x,42,{s:11,w:600}); }); })},
 immune:{n:'Mô phỏng đáp ứng miễn dịch (nồng độ kháng thể trong máu)',kind:'equip',w:450,h:300,d:'Theo dõi nồng độ kháng thể sau khi tiêm vaccine, tiêm nhắc và khi nhiễm mầm bệnh.',p:{vac:'yes',boost:28,inf:'yes'},
  props:[{k:'vac',l:'Tiêm vaccine ở ngày 0',type:'select',o:[['yes','Có'],['no','Không']]},{k:'boost',l:'Tiêm nhắc',type:'select',num:true,o:[[0,'Không tiêm nhắc'],[21,'Ngày 21'],[28,'Ngày 28'],[60,'Ngày 60']]},{k:'inf',l:'Nhiễm mầm bệnh ở ngày 90',type:'select',o:[['yes','Có'],['no','Không']]}],
  draw:big(1.5,function(c,o){ const r=abCurve(o); c.fillStyle='#0C1A10'; c.fillRect(-140,-80,280,150); c.strokeStyle='#9EF29A'; c.lineWidth=1.8; c.beginPath(); const mx=Math.max(1,...r.pts.map(p=>p[1])); r.pts.forEach((p,i)=>{ const x=-135+p[0]/150*270, y=60-p[1]/mx*130; i?c.lineTo(x,y):c.moveTo(x,y); }); c.stroke(); if(!o.icon) txt(c,'Kháng thể theo ngày',0,88,{s:11}); })}
});
H.md={own:true,tip:'Chọn bộ thử để đổi mẫu máu, bấm Trộn ở khung bên phải; chọn mô phỏng đáp ứng miễn dịch để đổi lịch tiêm.',
 panel(s,el,light){ if(light) return; const A=its(s,'md','abo'), I=one(s,'md','immune'); let h='';
  if(A.length){ const m=s.x.abo_md||{}; h+='<h3>Xác định nhóm máu</h3><div class="row"><button class="btn pri sm" id="aboGo">Nhỏ huyết thanh, trộn đều</button></div>';
   if(A.some(o=>m[o.id])) h+='<div class="tbl"><table class="t"><thead><tr><th>Mẫu</th><th>anti-A</th><th>anti-B</th><th>anti-D</th><th>Nhóm máu</th><th>Truyền được cho</th></tr></thead><tbody>'+A.filter(o=>m[o.id]).map(o=>{ const b=o.p.b, f=sr=>agg(b,sr)?'Ngưng kết':'Không', give=BLOOD.filter(r=>(b.indexOf('A')<0||r.indexOf('A')>=0)&&(b.indexOf('B')<0||r.indexOf('B')>=0)&&(b.indexOf('+')<0||r.indexOf('+')>=0)); return '<tr><td>Mẫu '+(BLOOD.indexOf(b)+1)+'</td><td>'+f('A')+'</td><td>'+f('B')+'</td><td>'+f('D')+'</td><td><b>'+b.replace('+',' Rh+').replace('−',' Rh−')+'</b></td><td>'+give.join(', ')+'</td></tr>'; }).join('')+'</tbody></table></div><p class="hint">Hồng cầu có kháng nguyên A thì ngưng kết với anti-A, có kháng nguyên B thì ngưng kết với anti-B, có kháng nguyên D thì là Rh+. Truyền máu theo nguyên tắc: máu người cho không có kháng nguyên mà huyết tương người nhận có kháng thể tương ứng; trên thực tế ưu tiên truyền cùng nhóm.</p>'; }
  if(I){ const r=abCurve(I); h+='<h3>Đáp ứng miễn dịch</h3><canvas class="chart" id="imCh" style="height:200px" aria-label="Nồng độ kháng thể theo ngày"></canvas>'+kv([['Đỉnh sau mũi 1',vn(r.peak1,2)+' đơn vị'],['Đỉnh sau tiêm nhắc',+I.p.boost?vn(r.peak2,2)+' đơn vị':'—']].concat(r.inf!==null?[['Kháng thể lúc nhiễm (ngày 90)',vn(r.pts[90][1],2)+' đơn vị']]:[]));
   if(r.inf!==null) h+=verdict(!r.sick,r.sick?'khi nhiễm mầm bệnh, lượng kháng thể còn thấp; cơ thể mất khoảng 7 ngày mới tạo đủ kháng thể nên dễ mắc bệnh.':'kháng thể và tế bào nhớ có sẵn nên cơ thể đáp ứng nhanh và mạnh, ngăn mầm bệnh trước khi phát bệnh.','Lần đầu gặp kháng nguyên (đáp ứng sơ cấp): sau 5–7 ngày mới có kháng thể, lượng ít. Lần sau (đáp ứng thứ cấp, nhờ tế bào B nhớ): kháng thể xuất hiện sau 1–3 ngày, nhiều hơn gấp nhiều lần và tồn tại lâu hơn. Đó là cơ sở của việc tiêm vaccine và tiêm nhắc.');
   else h+='<p class="hint">Chọn “Nhiễm mầm bệnh ở ngày 90: Có” để xem cơ thể đã tiêm vaccine và chưa tiêm phản ứng khác nhau thế nào.</p>'; }
  if(!h) h='<h3>Miễn dịch</h3><p class="hint">Đặt bộ thử nhóm máu hoặc mô phỏng đáp ứng miễn dịch lên bàn.</p>';
  el.innerHTML=h; on(el,'aboGo',()=>{ const m=(s.x.abo_md=s.x.abo_md||{}); A.forEach(o=>{ m[o.id]=1; }); BENCH.change(); });
  const cv=$('#imCh',el); if(cv&&I){ const r=abCurve(I); drawChart(cv,{x0:0,x1:150,y0:0,series:[{pts:r.pts,color:css('--c1')}],marks:[{x:0,y:0,t:I.p.vac==='yes'?'mũi 1':''}].concat(+I.p.boost&&I.p.vac==='yes'?[{x:+I.p.boost,y:r.pts[+I.p.boost][1],t:'tiêm nhắc'}]:[]).concat(r.inf!==null?[{x:90,y:r.pts[90][1],t:'nhiễm bệnh',color:css('--bad')}]:[]),xlab:'ngày',ylab:'kháng thể'}); } }};

/* ================= NUÔI CẤY MÔ THỰC VẬT ================= */
const HORM={none:['Không có hormone',0,0],aux:['Nhiều auxin, ít cytokinin',3,0.3],eq:['Auxin và cytokinin cân bằng',1,1],cyt:['Nhiều cytokinin, ít auxin',0.3,3]};
const EXPL={tob:'Lá thuốc lá',pot:'Đỉnh sinh trưởng khoai tây',orc:'Chồi ngủ hoa lan'};
function tcState(o,day){ const h=HORM[o.p.horm], d=day||0, cont=!o.p.ster&&d>=3; const grow=h[1]+h[2]>0?1:0.15; const callus=cont?0:Math.min(14,grow*(1-Math.exp(-d/12))*14);
  const shoots=cont||d<14?0:Math.round(Math.max(0,(h[2]-h[1]))*1.6*Math.min(1,(d-14)/20)+(o.p.horm==='eq'&&d>28?0:0)), roots=cont||d<12?0:Math.round(Math.max(0,(h[1]-h[2]))*2*Math.min(1,(d-12)/18));
  return {callus:callus,shoots:shoots,roots:roots,cont:cont,day:d}; }
Object.assign(T,{
 tissue:{n:'Bình nuôi cấy mô thực vật (môi trường MS)',kind:'equip',w:255,h:340,d:'Bình chứa môi trường thạch MS có đường, khoáng, vitamin và hormone thực vật. Chọn mẫu cấy, tỉ lệ hormone và có khử trùng hay không.',p:{ex:'tob',horm:'eq',ster:true},
  props:[{k:'ex',l:'Mẫu cấy',type:'select',o:Object.keys(EXPL).map(k=>[k,EXPL[k]])},{k:'horm',l:'Hormone',type:'select',o:Object.keys(HORM).map(k=>[k,HORM[k][0]])},{k:'ster',l:'Khử trùng mẫu, dụng cụ và làm trong tủ cấy vô trùng',type:'bool'}],
  draw:big(1.7,function(c,o,s){ const q=s&&s.x.tc_nc, st=tcState(o,q?q.day:0); c.strokeStyle=css('--ink'); c.lineWidth=1.3; c.fillStyle='rgba(190,215,240,.25)'; c.beginPath(); c.moveTo(-20,-80); c.lineTo(-20,-50); c.lineTo(-55,40); c.quadraticCurveTo(-58,60,-40,60); c.lineTo(40,60); c.quadraticCurveTo(58,60,55,40); c.lineTo(20,-50); c.lineTo(20,-80); c.stroke();
   c.fillStyle='#F3E9B5'; c.beginPath(); c.moveTo(-50,28); c.lineTo(50,28); c.lineTo(55,42); c.quadraticCurveTo(58,60,40,60); c.lineTo(-40,60); c.quadraticCurveTo(-58,60,-55,42); c.fill();
   if(st.cont){ c.fillStyle='#7A8A5A'; for(let k=0;k<9;k++){ c.beginPath(); c.arc(-40+k*10,26-(k%3)*6,6+(k%2)*3,0,7); c.fill(); } c.fillStyle='#D45A9A'; c.beginPath(); c.arc(10,20,7,0,7); c.fill(); return; }
   const r=3+st.callus; c.fillStyle='#E9E2B4'; c.strokeStyle='#B7A66A'; c.beginPath(); c.ellipse(0,28-r*0.4,r,r*0.6,0,0,7); c.fill(); c.stroke();
   c.strokeStyle='#3E8E41'; c.lineWidth=2.2; for(let i=0;i<st.shoots;i++){ const x=-r*0.6+i*(r*1.2/Math.max(1,st.shoots-1||1)); c.beginPath(); c.moveTo(x,24-r*0.6); c.lineTo(x+(i%2?4:-4),-10-i*3); c.stroke(); c.fillStyle='#4CAF50'; c.beginPath(); c.ellipse(x+(i%2?8:-8),-8-i*3,6,3,i%2?0.5:-0.5,0,7); c.fill(); }
   c.strokeStyle='#F4F1E6'; c.lineWidth=1.4; for(let i=0;i<st.roots;i++){ c.beginPath(); c.moveTo(-r*0.5+i*3,30); c.quadraticCurveTo(-r+i*6,48,-r*0.8+i*7,58); c.stroke(); }
   if(!o.icon&&q) txt(c,'Ngày '+Math.round(q.day),0,-90,{s:10,c:css('--muted')}); })}
});
H.nc={own:true,tip:'Chọn bình để đổi mẫu cấy, tỉ lệ hormone, khử trùng; bấm Bắt đầu nuôi cấy ở khung bên phải.',
 tick(s,dt){ const q=s.x.tc_nc; if(!q||!q.on) return false; q.day=Math.min(42,q.day+dt*3); if(q.day>=42){ q.on=false; BENCH.change(true); } return true; },
 panel(s,el,light){ const L=its(s,'nc','tissue'); if(light) return; if(!L.length){ el.innerHTML='<h3>Nuôi cấy mô</h3><p class="hint">Đặt bình nuôi cấy mô lên bàn, hoặc mở một bài mẫu.</p>'; return; }
  const q=s.x.tc_nc; let h='<h3>Nuôi cấy mô tế bào thực vật</h3><div class="row"><button class="btn pri sm" id="tcGo">'+(q&&q.on?'Đang nuôi cấy…':q?'Nuôi cấy lại từ đầu':'Bắt đầu nuôi cấy (42 ngày)')+'</button></div>';
  h+='<div class="tbl"><table class="t"><thead><tr><th>Bình</th><th>Mẫu cấy</th><th>Hormone</th><th>Vô trùng</th><th>Mô sẹo</th><th>Chồi</th><th>Rễ</th><th>Tình trạng</th></tr></thead><tbody>'+L.map((o,i)=>{ const st=tcState(o,q?q.day:0); return '<tr><td>'+(i+1)+'</td><td>'+EXPL[o.p.ex]+'</td><td>'+HORM[o.p.horm][0]+'</td><td>'+(o.p.ster?'Có':'Không')+'</td><td>'+(st.cont?'—':vn(st.callus*0.8,1)+' mm')+'</td><td>'+(st.cont?'—':st.shoots)+'</td><td>'+(st.cont?'—':st.roots)+'</td><td>'+(st.cont?'Nhiễm nấm, vi khuẩn: hỏng':!q?'Chưa cấy':st.shoots?'Tạo chồi':st.roots?'Tạo rễ':st.callus>3?'Tạo mô sẹo':'Mô phát triển chậm')+'</td></tr>'; }).join('')+'</tbody></table></div>';
  if(q&&q.day>=42){ const sh=L.some(o=>{ const st=tcState(o,42); return st.shoots>0; }), rt=L.some(o=>tcState(o,42).roots>0), cont=L.some(o=>tcState(o,42).cont);
   const ok=sh&&rt&&!cont; h+=verdict(ok,ok?'đã tạo được chồi và rễ, có thể chuyển sang ra cây con.':cont?'có bình bị nhiễm vì không vô trùng; mẫu cấy chết, phải cấy lại.':'cần có bình tạo chồi (nhiều cytokinin) và bình tạo rễ (nhiều auxin) để được cây hoàn chỉnh.','Tế bào thực vật có tính toàn năng: từ mô sẹo có thể tái sinh cây hoàn chỉnh. Tỉ lệ auxin/cytokinin quyết định hướng phát triển: nhiều auxin tạo rễ, nhiều cytokinin tạo chồi, cân bằng tạo mô sẹo (Skoog và Miller). Môi trường giàu đường nên rất dễ nhiễm nấm, vi khuẩn nếu không vô trùng. Ứng dụng: nhân giống nhanh khoai tây, hoa lan sạch bệnh.'); }
  else h+='<p class="hint">1 giây trên màn hình bằng 3 ngày nuôi cấy.</p>';
  el.innerHTML=h; on(el,'tcGo',()=>{ s.x.tc_nc={on:true,day:0}; BENCH.change(true); }); }};

/* ================= PCR VÀ ĐIỆN DI ================= */
const MIX={full:'Đủ thành phần',noP:'Thiếu mồi',noT:'Thiếu Taq polymerase',noN:'Thiếu dNTP',noD:'Không có DNA khuôn (đối chứng âm)'};
function pcrRun(o){ const n=+o.p.cyc, ta=+o.p.ta, ok=o.p.mix==='full'; let E=ta>=68?0.05:ta<=48?0.75:0.95, ns=ta<=48; if(!ok) E=0; const n0=o.p.mix==='noD'?0:1000; const pts=[]; let c=n0, cap=2e12;
  for(let i=0;i<=n;i++){ pts.push([i,c]); c=c+c*E*(1-c/cap); } return {pts:pts,final:pts[pts.length-1][1],E:E,ns:ns&&ok,n0:n0}; }
Object.assign(T,{
 pcr:{n:'Máy PCR (máy luân nhiệt)',kind:'equip',w:360,h:270,d:'Mỗi chu kì gồm biến tính 94 °C, gắn mồi 50–65 °C, kéo dài 72 °C; sau mỗi chu kì số bản sao đoạn DNA gần như gấp đôi.',p:{cyc:30,ta:58,mix:'full'},
  props:[{k:'cyc',l:'Số chu kì',type:'range',min:5,max:40,step:1,dec:0},{k:'ta',l:'Nhiệt độ gắn mồi',type:'range',min:40,max:72,step:1,u:'°C',dec:0},{k:'mix',l:'Hỗn hợp phản ứng',type:'select',o:Object.keys(MIX).map(k=>[k,MIX[k]])}],
  draw:big(1.5,function(c,o,s){ const q=s&&s.x.pcr_pcr; c.fillStyle='#DDE3EA'; c.strokeStyle=css('--ink'); c.lineWidth=1.4; c.fillRect(-110,-60,220,110); c.strokeRect(-110,-60,220,110); c.fillStyle='#0C1A10'; c.fillRect(-95,-48,120,60);
   const T0=q&&q.on?[94,+o.p.ta,72][Math.floor((q.t*3)%3)]:25; txt(c,vn(T0,0)+' °C',-35,-20,{c:'#9EF29A',s:16,w:700,f:'--f-mono'}); txt(c,q?'Chu kì '+Math.min(+o.p.cyc,Math.floor(q.cyc))+'/'+o.p.cyc:'Sẵn sàng',-35,4,{c:'#9EF29A',s:11,f:'--f-mono'});
   c.fillStyle='#8A96A6'; for(let i=0;i<4;i++) for(let j=0;j<3;j++){ c.beginPath(); c.arc(45+i*16,-35+j*18,6,0,7); c.fill(); } })},
 gel:{n:'Bể điện di gel agarose 1,5 %',kind:'equip',w:435,h:319,d:'Nạp sản phẩm PCR và thang DNA chuẩn vào giếng; DNA tích điện âm chạy về cực dương, đoạn ngắn chạy xa hơn. Nhuộm để thấy vạch dưới đèn UV.',p:{len:500},
  props:[{k:'len',l:'Kích thước đoạn cần nhân',type:'select',num:true,o:[[300,'300 bp'],[500,'500 bp'],[800,'800 bp']]}],
  draw:big(1.45,function(c,o,s){ const g=s&&s.x.gel_pcr, prog=g?Math.min(1,g.t/6):0, P=s?one(s,'pcr','pcr'):null; c.fillStyle='#1B2433'; c.fillRect(-140,-90,280,170); c.fillStyle='#2D3F5A'; c.fillRect(-120,-80,240,150);
   txt(c,'−',-130,-70,{c:'#E07A7A',s:14,w:700}); txt(c,'+',-130,70,{c:'#E07A7A',s:14,w:700}); const y=bp=>-60+prog*(130-Math.log10(bp)*40+0)*1.0, lanes=['Thang','Mẫu','Đối chứng'];
   lanes.forEach((l,i)=>{ const x=-70+i*70; c.fillStyle='#0E1622'; c.fillRect(x-14,-72,28,6); if(!o.icon) txt(c,l,x,-80,{s:9,c:'#C9D4E2'}); });
   if(!g) return; c.fillStyle='rgba(255,160,90,.9)'; [1000,800,600,500,400,300,200,100].forEach(bp=>{ c.globalAlpha=.75; c.fillRect(-84,-60+prog*(150-Math.log10(bp)*45),28,3); });
   const r=P?pcrRun(P):null; if(r&&r.final>1e9){ c.globalAlpha=Math.min(1,Math.log10(r.final)/12); c.fillRect(-14,-60+prog*(150-Math.log10(o.p.len)*45),28,4); if(r.ns){ c.globalAlpha=.5; c.fillRect(-14,-60+prog*(150-Math.log10(o.p.len*0.55)*45),28,3); c.fillRect(-14,-60+prog*(150-Math.log10(o.p.len*1.6)*45),28,3); } } c.globalAlpha=1; })}
});
H.pcr={own:true,tip:'Chọn máy PCR để đổi số chu kì, nhiệt độ gắn mồi, thành phần; chạy PCR rồi điện di kiểm tra sản phẩm.',
 tick(s,dt){ let ch=false; const q=s.x.pcr_pcr; if(q&&q.on){ const P=one(s,'pcr','pcr'); q.t+=dt; q.cyc+=dt*4; if(!P||q.cyc>=+P.p.cyc){ q.on=false; q.cyc=P?+P.p.cyc:0; BENCH.change(true); } ch=true; }
   const g=s.x.gel_pcr; if(g&&g.t<6){ g.t+=dt; if(g.t>=6) BENCH.change(true); ch=true; } return ch; },
 panel(s,el,light){ if(light) return; const P=one(s,'pcr','pcr'), G=one(s,'pcr','gel'); let h=''; const q=s.x.pcr_pcr;
  if(P){ const r=pcrRun(P), done=q&&!q.on; h+='<h3>Phản ứng PCR</h3><div class="row"><button class="btn pri sm" id="pcrGo">'+(q&&q.on?'Đang chạy…':'Chạy PCR')+'</button></div>';
   if(done){ h+=kv([['Số bản sao ban đầu',vn(r.n0,0)],['Hiệu suất mỗi chu kì',vn(r.E*100,0)+' %'],['Số bản sao sau '+P.p.cyc+' chu kì',r.final>0?r.final.toExponential(2).replace('.',',').replace('e+',' × 10^'):'0']]);
    h+='<canvas class="chart" id="pcrCh" style="height:180px" aria-label="Số bản sao theo chu kì"></canvas>';
    const ok=r.E>0.9&&r.final>1e9; h+=verdict(ok,ok?'đoạn DNA được nhân lên hàng tỉ bản sao.':P.p.mix!=='full'?MIX[P.p.mix].toLowerCase()+' nên không có sản phẩm PCR.':+P.p.ta>=68?'nhiệt độ gắn mồi quá cao, mồi không bám được vào mạch khuôn.':+P.p.ta<=48?'nhiệt độ gắn mồi quá thấp: mồi bám cả chỗ không đặc hiệu, có thêm sản phẩm lạ.':'số chu kì còn ít, chưa đủ sản phẩm để thấy trên gel.','Sau n chu kì, số bản sao gần bằng N₀ × 2ⁿ (khi hiệu suất 100 %); cuối phản ứng tăng chậm lại vì cạn dNTP, mồi. Cần đủ: DNA khuôn, cặp mồi, Taq polymerase chịu nhiệt, dNTP, dung dịch đệm có Mg²⁺.'); } }
  if(G){ const g=s.x.gel_pcr; h+='<h3>Điện di kiểm tra sản phẩm</h3><div class="row"><button class="btn sm" id="gelGo"'+(P&&q&&!q.on?'':' disabled')+'>Chạy điện di 30 phút</button></div>'+(P&&!(q&&!q.on)?'<p class="hint">Chạy PCR trước rồi mới điện di.</p>':'');
   if(g&&g.t>=6&&P){ const r=pcrRun(P); h+='<p class="hint">'+(r.final>1e9?'Giếng mẫu có vạch sáng ngang vạch '+G.p.len+' bp của thang chuẩn: đúng đoạn DNA cần nhân'+(r.ns?'; có thêm vạch mờ khác kích thước do mồi gắn không đặc hiệu.':'.'):'Giếng mẫu không có vạch: không có (hoặc quá ít) sản phẩm PCR.')+' Giếng đối chứng âm không có vạch chứng tỏ hóa chất không bị nhiễm DNA.</p>'; } }
  if(!h) h='<h3>PCR, điện di</h3><p class="hint">Đặt máy PCR và bể điện di lên bàn, hoặc mở một bài mẫu.</p>';
  el.innerHTML=h; on(el,'pcrGo',()=>{ s.x.pcr_pcr={on:true,t:0,cyc:0}; s.x.gel_pcr=null; BENCH.change(true); }); on(el,'gelGo',()=>{ s.x.gel_pcr={t:0}; BENCH.change(true); });
  const cv=$('#pcrCh',el); if(cv&&P){ const r=pcrRun(P); drawChart(cv,{x0:0,x1:+P.p.cyc,y0:0,y1:13,series:[{pts:r.pts.map(p=>[p[0],p[1]>0?Math.log10(p[1]):0]),color:css('--c1')}],xlab:'chu kì',ylab:'lg(số bản sao)'}); } }};

/* ---------- danh mục và mẫu ---------- */
D.cats.push({n:'Enzyme tiêu hóa',bench:'th',items:['digest']},{n:'Nước tiểu, thận',bench:'bt',items:['urine','nephron']},{n:'Nhóm máu, kháng thể',bench:'md',items:['abo','immune']},{n:'Nuôi cấy mô',bench:'nc',items:['tissue']},{n:'Công nghệ DNA',bench:'pcr',items:['pcr','gel']});
const A=(s,t,x,y,p)=>BENCH.addItem(s,t,x,y,p);
D.templates.push(
 ['Vai trò của enzyme amylase trong nước bọt',s=>{ s.bench='th'; [['opt'],['boil'],['ph'],['water']].forEach((c,i)=>A(s,'digest',200+i*200,300,{enz:'amy',cond:c[0]})); },'th'],
 ['Tiêu hóa protein bằng pepsin ở dạ dày',s=>{ s.bench='th'; [['opt'],['ph'],['boil']].forEach((c,i)=>A(s,'digest',280+i*220,300,{enz:'pep',cond:c[0]})); },'th'],
 ['Tiêu hóa lipid: vai trò của lipase và muối mật',s=>{ s.bench='th'; [['opt'],['nobile'],['water']].forEach((c,i)=>A(s,'digest',280+i*220,300,{enz:'lip',cond:c[0]})); },'th'],
 ['Phân tích nước tiểu bằng que thử',s=>{ s.bench='bt'; A(s,'urine',200,300,{who:'nor'}); A(s,'urine',500,300,{who:'dm'}); A(s,'urine',800,300,{who:'gn'}); },'bt'],
 ['Lọc máu và tái hấp thu ở đơn vị thận',s=>{ s.bench='bt'; A(s,'nephron',480,300,{glu:250,adh:'nor'}); },'bt'],
 ['Xác định nhóm máu ABO, Rh',s=>{ s.bench='md'; A(s,'abo',265,170,{b:'A+'}); A(s,'abo',735,170,{b:'O−'}); A(s,'abo',265,430,{b:'AB+'}); A(s,'abo',735,430,{b:'B+'}); },'md'],
 ['Đáp ứng miễn dịch, tiêm vaccine và tiêm nhắc',s=>{ s.bench='md'; A(s,'immune',480,300,{vac:'yes',boost:28,inf:'yes'}); },'md'],
 ['Nuôi cấy mô: tỉ lệ auxin/cytokinin',s=>{ s.bench='nc'; ['aux','eq','cyt','none'].forEach((k,i)=>A(s,'tissue',160+i*230,300,{ex:'tob',horm:k,ster:true})); },'nc'],
 ['Vô trùng trong nuôi cấy mô',s=>{ s.bench='nc'; A(s,'tissue',350,300,{ex:'pot',horm:'cyt',ster:true}); A(s,'tissue',650,300,{ex:'pot',horm:'cyt',ster:false}); },'nc'],
 ['Nhân bản DNA bằng PCR và điện di kiểm tra',s=>{ s.bench='pcr'; A(s,'pcr',300,300,{cyc:30,ta:58,mix:'full'}); A(s,'gel',700,300,{len:500}); },'pcr'],
 ['Ảnh hưởng của nhiệt độ gắn mồi trong PCR',s=>{ s.bench='pcr'; A(s,'pcr',300,300,{cyc:30,ta:45,mix:'full'}); A(s,'gel',700,300,{len:500}); },'pcr']);
})();
