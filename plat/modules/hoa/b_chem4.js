/* ===== Hóa học: bổ sung theo Chương trình GDPT 2018 – Pha chế dung dịch theo nồng độ (KHTN 8) và Tính chất của vật liệu polymer (Hóa học 12) =====
   Nối vào môn 'hoa' đã chia bàn ở b_chem2.js (không gọi lại BENCHIFY). Khóa trạng thái s.x có hậu tố _<bàn>. */
(function(){
const D=BENCH.def('hoa'), H=D.H, T=D.T;
D.benches.push(['ddc','Dung dịch, nồng độ'],['pl','Polymer, vật liệu']);
const its=(s,b,t)=>s.items.filter(o=>o.bench===b&&(!t||o.t===t));
const num=v=>{ const x=parseFloat(String(v).replace(/\s/g,'').replace(',','.')); return isFinite(x)?x:NaN; };
const kv=L=>'<div class="kv">'+L.map(x=>'<div><span>'+x[0]+'</span><b>'+x[1]+'</b></div>').join('')+'</div>';
const verdict=(ok,t,why)=>'<p class="msg '+(ok?'good':'bad')+'"><b>'+(ok?'Đạt':'Chưa đạt')+':</b> '+t+'</p>'+(why?'<p class="hint">'+why+'</p>':'');

/* ================= PHA CHẾ DUNG DỊCH ================= */
/* nhiệm vụ: k loại ('pct' theo khối lượng dung dịch, 'cm' theo thể tích, 'dil' pha loãng), chất tan, M, đích */
const TASK={
 nacl10:{n:'Pha 100 g dung dịch NaCl 10 %',k:'pct',f:'NaCl',M:58.5,mdd:100,C:10,col:'rgba(220,230,240,.55)'},
 nacl09:{n:'Pha 200 g nước muối sinh lí NaCl 0,9 %',k:'pct',f:'NaCl',M:58.5,mdd:200,C:0.9,col:'rgba(220,230,240,.55)'},
 cuso4:{n:'Pha 100 mL dung dịch CuSO₄ 0,1 M (từ CuSO₄·5H₂O)',k:'cm',f:'CuSO₄·5H₂O',M:250,V:100,C:0.1,col:'rgba(61,139,217,.55)'},
 sug:{n:'Pha 100 mL dung dịch đường saccharose 0,2 M',k:'cm',f:'C₁₂H₂₂O₁₁',M:342,V:100,C:0.2,col:'rgba(240,236,220,.6)'},
 dil:{n:'Pha loãng: từ dung dịch NaCl 1 M pha 100 mL dung dịch NaCl 0,2 M',k:'dil',f:'NaCl 1 M',C0:1,V:100,C:0.2,col:'rgba(220,230,240,.55)'}
};
const need=t=>t.k==='pct'?t.mdd*t.C/100:t.k==='cm'?t.C*t.V/1000*t.M:t.C*t.V/t.C0;   // g chất tan, hoặc mL dung dịch đặc
const unit=t=>t.k==='dil'?'mL':'g';
function made(t,q){ if(!q||!(q.sol>0)) return null;
  if(t.k==='pct') return q.water>0?q.sol/(q.sol+q.water)*100:null;
  if(t.k==='cm') return q.vol>0?q.sol/t.M/(q.vol/1000):null;
  return q.vol>0?t.C0*q.sol/q.vol:null; }
/* nhiệm vụ saccharose đổi từ 250 mL sang 100 mL (M12): bài lưu đang làm dở theo 250 mL thì làm lại từ đầu */
D.fix=s=>{ const m=s.x&&s.x.mix_ddc; if(m) for(const k in m) if(m[k]&&(m[k].vol===250||Math.abs((m[k].calc||0)-17.1)<0.35&&(s.items.find(o=>o.id===k)||{p:{}}).p.task==='sug')) m[k]={}; };
Object.assign(T,{
 prep:{n:'Cân điện tử, cốc, bình định mức và chất tan',kind:'equip',w:420,h:320,d:'Tính lượng chất tan cần dùng, cân (hoặc đong dung dịch đặc), cho vào cốc hay bình định mức rồi thêm nước cất đến khối lượng hoặc vạch cần pha.',p:{task:'nacl10'},
  props:[{k:'task',l:'Nhiệm vụ pha chế',type:'select',o:Object.keys(TASK).map(k=>[k,TASK[k].n])}],
  draw(c,o,s){ const t=TASK[o.p.task], q=(s&&s.x.mix_ddc||{})[o.id]||{}, isV=t.k!=='pct';
   c.fillStyle='#D8DEE6'; c.strokeStyle=css('--ink'); c.lineWidth=1.2; c.fillRect(-200,90,150,24); c.strokeRect(-200,90,150,24); c.fillStyle='#BFC7D1'; c.fillRect(-180,76,110,14);
   c.fillStyle='#10202A'; c.fillRect(-170,96,90,14); c.fillStyle='#7CFC9A'; c.font='600 11px '+css('--f-mono'); c.textAlign='right'; if(!o.icon) c.fillText((q.weigh!=null?vn(q.weigh,2):'0,00')+(t.k==='dil'?' mL':' g'),-84,107);
   if(isV){ c.fillStyle='rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(60,100); c.lineTo(140,100); c.lineTo(140,30); c.quadraticCurveTo(140,0,108,-8); c.lineTo(108,-120); c.lineTo(92,-120); c.lineTo(92,-8); c.quadraticCurveTo(60,0,60,30); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle='#C0392B'; c.beginPath(); c.moveTo(90,-80); c.lineTo(110,-80); c.stroke(); const fr=Math.min(1.1,(q.vol||0)/t.V); if(fr>0){ c.fillStyle=t.col; const yTop=fr<0.86?100-130*fr:-8-(fr-0.86)/0.14*72; c.save(); c.beginPath(); c.rect(55,yTop,90,102-yTop); c.clip(); c.beginPath(); c.moveTo(61,99); c.lineTo(139,99); c.lineTo(139,30); c.quadraticCurveTo(139,1,107,-7); c.lineTo(107,-119); c.lineTo(93,-119); c.lineTo(93,-7); c.quadraticCurveTo(61,1,61,30); c.closePath(); c.fill(); c.restore(); } if(!o.icon){ c.fillStyle=css('--muted'); c.font='10px '+css('--f-body'); c.textAlign='left'; c.fillText(t.V+' mL',114,-84); } }
   else { c.fillStyle='rgba(255,255,255,.35)'; c.fillRect(60,-40,90,140); c.strokeRect(60,-40,90,140); const m=(q.sol||0)+(q.water||0), fr=Math.min(1,m/(t.mdd*1.2)); if(fr>0){ c.fillStyle=t.col; c.fillRect(61,99-138*fr,88,138*fr); } }
   c.fillStyle=t.k==='cm'&&t.M===250?'#3D8BD9':'#F4F2EA'; c.strokeStyle='rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(-20,96,30,10,0,0,7); c.fill(); c.stroke(); if(!o.icon){ c.fillStyle=css('--muted'); c.font='10px '+css('--f-body'); c.textAlign='center'; c.fillText(t.f,-20,128); } }}
});
H.ddc={own:true,tip:'Chọn nhiệm vụ pha chế ở khung Thuộc tính; tính, cân và thêm nước ở khung bên phải.',
 panel(s,el,light){ if(light) return; const L=its(s,'ddc','prep'); if(!L.length){ el.innerHTML='<h3>Dung dịch, nồng độ</h3><p class="hint">Mở mẫu “Pha chế dung dịch theo nồng độ”.</p>'; return; }
  const o=L[0], t=TASK[o.p.task], m=(s.x.mix_ddc=s.x.mix_ddc||{}), q=m[o.id]||(m[o.id]={}), u=unit(t), nd=need(t), res=made(t,q);
  let h='<h3>'+esc(t.n)+'</h3><ol class="steps" style="list-style:decimal;padding-left:20px">'
   +'<li>Tính lượng '+(t.k==='dil'?'dung dịch NaCl 1 M cần lấy (V₁ = C₂·V₂ / C₁)':'chất tan cần dùng ('+(t.k==='pct'?'m = m_dd · C% / 100':'m = C_M · V · M, M = '+t.M+' g/mol')+')')+': <input type="text" inputmode="decimal" id="ddCalc" style="width:90px" value="'+(q.calc!=null?String(q.calc).replace('.',','):'')+'" aria-label="Kết quả tính"> '+u+' <button class="btn sm" id="ddChk">Kiểm tra</button>'+(q.calc!=null?' <b class="'+(Math.abs(q.calc-nd)/nd<0.02?'good':'bad')+'">'+(Math.abs(q.calc-nd)/nd<0.02?'Đúng':'Chưa đúng')+'</b>':'')+'</li>'
   +'<li>'+(t.k==='dil'?'Đong':'Cân')+' <input type="text" inputmode="decimal" id="ddW" style="width:90px" value="'+(q.weigh!=null?String(q.weigh).replace('.',','):'')+'" aria-label="Lượng cân"> '+u+' <button class="btn sm" id="ddPut">'+(t.k==='dil'?'Đong và cho vào bình định mức':'Cân và cho vào '+(t.k==='pct'?'cốc':'bình định mức'))+'</button></li>'
   +'<li>'+(t.k==='pct'?'Thêm nước cất (khối lượng nước, g): <input type="text" inputmode="decimal" id="ddWa" style="width:90px" aria-label="Khối lượng nước"> <button class="btn sm" id="ddAdd">Thêm nước, khuấy tan</button>':'Thêm nước cất đến vạch '+t.V+' mL, lắc đều: <button class="btn sm" id="ddFill">Thêm nước đến vạch</button>')+'</li></ol>'
   +'<div class="row"><button class="btn sm" id="ddRe">Làm lại</button></div>';
  h+=kv([[t.k==='dil'?'Số chỉ ống đong':'Số chỉ cân',q.weigh!=null?vn(q.weigh,t.k==='dil'?0:2)+' '+u:'—'],[t.k==='pct'?'Khối lượng dung dịch':'Thể tích dung dịch',t.k==='pct'?(q.sol!=null&&q.water?vn(q.sol+q.water,1)+' g':'—'):(q.vol?vn(q.vol,0)+' mL':'—')],['Nồng độ thu được',res!=null?(t.k==='pct'?vn(res,2)+' %':vn(res,3)+' M'):'—'],['Nồng độ cần pha',t.k==='pct'?vn(t.C,1)+' %':vn(t.C,2)+' M']]);
  if(res!=null){ const ok=Math.abs(res-t.C)/t.C<=0.03; h+=verdict(ok,ok?'dung dịch đúng nồng độ cần pha (sai lệch không quá 3 %).':'nồng độ thu được lệch '+vn(Math.abs(res-t.C)/t.C*100,1)+' % so với yêu cầu.',
   t.k==='pct'?'C% = m_ct / m_dd × 100 %, trong đó m_dd = m_ct + m_nước. Cần '+vn(nd,2)+' g chất tan và '+vn(t.mdd-nd,1)+' g nước.':t.k==='cm'?'C_M = n / V (V tính bằng lít). Cần '+vn(nd,2)+' g '+t.f+'; cho vào bình định mức, thêm nước đến vạch chứ không đong sẵn '+t.V+' mL nước.':'Khi pha loãng, số mol chất tan không đổi: C₁V₁ = C₂V₂. Cần '+vn(nd,0)+' mL dung dịch 1 M, thêm nước đến vạch '+t.V+' mL.'); }
  el.innerHTML=h;
  const on=(id,f)=>{ const b=el.querySelector('#'+id); if(b) b.onclick=f; };
  on('ddChk',()=>{ q.calc=num(el.querySelector('#ddCalc').value); BENCH.change(); });
  on('ddPut',()=>{ const v=num(el.querySelector('#ddW').value); if(!(v>0)) { toast(I18N.t('Nhập lượng cần cân (lớn hơn 0).')); return; }
    /* giai đoạn 3: cân (ĐCNN 0,01 g, GHĐ 240 g – TT38 mục 52) hoặc ống đong 100 mL (ĐCNN 1 mL – TT38 mục 42, TT39 Hóa học III.1.1) – lượng thật lấy được lệch nhẹ so với lượng định lấy; màn cân hiện số chỉ của dụng cụ */
    const dil=t.k==='dil', sp=dil?{range:[0,100],unit:'mL',div:1,dec:0,noise:0.3,name:'Ống đong 100 mL'}:{range:[0,240],unit:'g',div:0.01,dec:2,noise:0.004,name:'Cân điện tử'};
    let real=v; if(window.MEAS){ const r=MEAS.rng('lay|'+(s.x.title_ddc||'')+'|'+((s.x.rn_ddc||0))); real=Math.max(0,v+(r()-0.5)*2*(dil?0.15:0.01)); const rd=MEAS.read(sp,real,{s:s,key:dil?'ong':'can',kind:dil?'cylinder':'balance'}); q.weigh=rd.v; MEAS.tick(s); } else q.weigh=v;
    q.sol=real; q.vol=0; q.water=0; BENCH.change(); });
  on('ddAdd',()=>{ const v=num(el.querySelector('#ddWa').value); if(!(v>0)||q.sol==null){ toast(I18N.t('Cân chất tan trước, rồi nhập khối lượng nước.')); return; } q.water=v; BENCH.change(); });
  on('ddFill',()=>{ if(q.sol==null){ toast(I18N.t('Cân hoặc đong chất tan trước khi thêm nước.')); return; } q.vol=t.V; BENCH.change(); });
  on('ddRe',()=>{ m[o.id]={}; BENCH.change(); }); }};

/* ================= VẬT LIỆU POLYMER ================= */
const MATS={
 pe:['Màng PE (túi ni lông)','#E8F0F6','Nhựa nhiệt dẻo'], pvc:['Ống nhựa PVC','#D8DEE6','Nhựa nhiệt dẻo'], ps:['Nhựa PS (hộp xốp)','#FAFAF5','Nhựa nhiệt dẻo'],
 pf:['Nhựa phenol formaldehyde (vỏ ổ cắm điện)','#4A3426','Nhựa nhiệt rắn'], rub:['Cao su lưu hóa (dây chun)','#C9A270','Vật liệu đàn hồi'],
 silk:['Tơ tằm','#F4EBD6','Tơ thiên nhiên (protein)'], cot:['Sợi bông','#FFFFFF','Tơ thiên nhiên (cellulose)'], nyl:['Tơ nilon-6,6','#EEF2F4','Tơ tổng hợp (poliamit)']
};
const TESTS=[['heat','Hơ nóng'],['burn','Đốt'],['acet','Ngâm acetone'],['naoh','Đun với dung dịch NaOH'],['pull','Kéo giãn']];
const OBS={
 pe:{heat:'Mềm ra, chảy dẻo; để nguội lại rắn: nhựa nhiệt dẻo.',burn:'Cháy, chảy thành giọt, mùi giống nến (parafin).',acet:'Không tan.',naoh:'Không thay đổi: bền với kiềm.',pull:'Giãn ra rồi đứt, không co lại.'},
 pvc:{heat:'Mềm ra, uốn được; nguội lại rắn: nhựa nhiệt dẻo.',burn:'Khó cháy, khói đen, mùi xốc (có khí HCl), ngọn lửa viền xanh lục.',acet:'Phồng nhẹ, hầu như không tan.',naoh:'Hầu như không thay đổi.',pull:'Cứng, không giãn.'},
 ps:{heat:'Co lại, mềm và chảy: nhựa nhiệt dẻo.',burn:'Cháy, nhiều muội đen, mùi thơm hắc.',acet:'Tan, co rút nhanh (polistiren tan trong acetone).',naoh:'Không thay đổi.',pull:'Giòn, gãy vụn.'},
 pf:{heat:'Không mềm, không chảy; nung mạnh thì cháy thành than: nhựa nhiệt rắn.',burn:'Khó cháy, cháy thành than, mùi phenol.',acet:'Không tan.',naoh:'Không thay đổi rõ.',pull:'Rất cứng, không giãn.'},
 rub:{heat:'Mềm hơn nhưng không chảy (cao su lưu hóa có cầu nối –S–S–).',burn:'Cháy, khói đen, mùi khét của lưu huỳnh.',acet:'Phồng lên, không tan.',naoh:'Không thay đổi.',pull:'Giãn dài rồi co lại gần như ban đầu: tính đàn hồi.'},
 silk:{heat:'Không chảy, sợi co lại.',burn:'Cháy chậm, mùi khét như tóc cháy, tro vón cục dễ bóp vụn (protein).',acet:'Không tan.',naoh:'Bị thủy phân, sợi yếu và tan dần (liên kết peptide kém bền trong kiềm).',pull:'Bền, giãn ít.'},
 cot:{heat:'Không chảy; nóng quá thì hóa vàng, cháy sém.',burn:'Cháy nhanh, mùi giấy cháy, tro mịn màu xám (cellulose).',acet:'Không tan.',naoh:'Hầu như không thay đổi.',pull:'Bền, gần như không giãn.'},
 nyl:{heat:'Co lại và chảy thành giọt: polymer nhiệt dẻo.',burn:'Cháy chảy thành giọt nóng, mùi cần tây; giọt nguội cứng.',acet:'Không tan.',naoh:'Đun lâu bị thủy phân một phần (liên kết amit).',pull:'Bền, giãn nhiều.'}
};
Object.assign(T,{
 poly:{n:'Mẫu vật liệu polymer và dụng cụ thử',kind:'equip',w:360,h:260,d:'Mẫu vật liệu, đèn cồn, kẹp, cốc acetone, cốc dung dịch NaOH. Chọn mẫu rồi bấm thử nghiệm ở khung bên phải; ghi hiện tượng để phân loại vật liệu.',p:{mat:'pe'},
  props:[{k:'mat',l:'Mẫu vật liệu',type:'select',o:Object.keys(MATS).map(k=>[k,MATS[k][0]])}],
  draw(c,o,s){ const M=MATS[o.p.mat], last=((s&&s.x.last_pl)||{})[o.id]; c.fillStyle=M[1]; c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=1.2;
   if(o.p.mat==='silk'||o.p.mat==='cot'||o.p.mat==='nyl'){ c.strokeStyle=M[1]==='#FFFFFF'?'#BFC7D1':'#B9AE8E'; c.lineWidth=2; for(let i=0;i<6;i++){ c.beginPath(); c.moveTo(-140,-40+i*6); c.bezierCurveTo(-100,-60+i*6,-60,-20+i*6,-20,-40+i*6); c.stroke(); } }
   else if(o.p.mat==='rub'){ c.lineWidth=7; c.strokeStyle=M[1]; c.beginPath(); c.ellipse(-80,-35,last==='pull'?70:42,22,0,0,7); c.stroke(); }
   else { c.fillRect(-140,-60,120,40); c.strokeRect(-140,-60,120,40); }
   c.fillStyle='#BFC7D1'; c.fillRect(30,40,40,50); c.fillStyle='rgba(120,180,225,.4)'; c.fillRect(31,60,38,29); c.fillStyle='#D9D4C7'; c.fillRect(90,40,40,50); c.fillStyle='rgba(240,236,220,.6)'; c.fillRect(91,60,38,29);
   c.fillStyle='#6B7280'; c.fillRect(-120,40,40,46); c.fillStyle='#E9A23B'; c.beginPath(); c.moveTo(-100,40); c.quadraticCurveTo(-112,22,-100,4); c.quadraticCurveTo(-88,22,-100,40); c.fill();
   if(!o.icon){ c.fillStyle=css('--muted'); c.font='10px '+css('--f-body'); c.textAlign='center'; c.fillText('đèn cồn',-100,104); c.fillText('acetone',50,104); c.fillText('NaOH',110,104); c.fillText(M[0],-80,-72); } }}
});
H.pl={own:true,tip:'Chọn mẫu vật liệu ở khung Thuộc tính; bấm từng thử nghiệm ở khung bên phải và ghi hiện tượng vào bảng.',
 panel(s,el,light){ if(light) return; const L=its(s,'pl','poly'); if(!L.length){ el.innerHTML='<h3>Polymer, vật liệu</h3><p class="hint">Mở mẫu “Tính chất của vật liệu polymer”.</p>'; return; }
  const o=L[0], R=(s.x.res_pl=s.x.res_pl||{}), done=Object.keys(R);
  let h='<h3>Thử nghiệm: '+esc(MATS[o.p.mat][0])+'</h3><div class="row">'+TESTS.map(t=>'<button class="btn sm" data-pt="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>';
  const cur=R[o.p.mat]||{}, lastT=((s.x.last_pl||{})[o.id]); if(lastT&&cur[lastT]) h+='<p class="msg">'+esc(cur[lastT])+'</p>';
  if(done.length) h+='<div class="tbl"><table class="t"><thead><tr><th>Mẫu</th>'+TESTS.map(t=>'<th>'+t[1]+'</th>').join('')+'</tr></thead><tbody>'+done.map(k=>'<tr><td>'+esc(MATS[k][0])+'</td>'+TESTS.map(t=>'<td>'+(R[k][t[0]]?esc(R[k][t[0]]):'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  const full=done.filter(k=>TESTS.every(t=>R[k][t[0]]));
  if(full.length>=3){ const groups={}; full.forEach(k=>{ (groups[MATS[k][2]]=groups[MATS[k][2]]||[]).push(MATS[k][0]); });
   h+=verdict(true,'đã đủ dữ liệu để phân loại '+full.length+' mẫu vật liệu.','<b>Phân loại:</b> '+Object.keys(groups).map(g=>g+': '+groups[g].join(', ')).join('; ')+'. Nhựa nhiệt dẻo mềm, chảy khi đun và rắn lại khi nguội (tái chế được); nhựa nhiệt rắn không nóng chảy; tơ protein cháy có mùi khét như tóc, kém bền trong kiềm; cao su có tính đàn hồi nhờ cấu trúc mạng lưới sau lưu hóa.'); }
  else h+='<p class="hint">Làm đủ 5 thử nghiệm với ít nhất 3 mẫu vật liệu để so sánh và phân loại (nhựa nhiệt dẻo, nhựa nhiệt rắn, tơ thiên nhiên, tơ tổng hợp, vật liệu đàn hồi). Thao tác đốt mẫu làm trong tủ hút hoặc nơi thoáng khí.</p>';
  el.innerHTML=h;
  el.querySelectorAll('[data-pt]').forEach(b=>b.onclick=()=>{ const k=o.p.mat, t=b.dataset.pt; (R[k]=R[k]||{})[t]=OBS[k][t]; (s.x.last_pl=s.x.last_pl||{})[o.id]=t; BENCH.change(); }); }};

D.cats.push({n:'Pha chế dung dịch',bench:'ddc',items:['prep']},{n:'Vật liệu polymer',bench:'pl',items:['poly']});
const A=(s,t,x,y,p)=>BENCH.addItem(s,t,x,y,p);
D.templates.push(
 ['Pha chế dung dịch theo nồng độ',s=>{ s.bench='ddc'; A(s,'prep',500,320,{task:'nacl10'}); },'ddc'],
 ['Tính chất của vật liệu polymer',s=>{ s.bench='pl'; A(s,'poly',500,320,{mat:'pe'}); },'pl']
);
/* ----- vẽ sát thực tế (V3) ----- */
if(window.V3){ const V=V3, A=ART;
T.prep.w=440; T.prep.h=340; T.prep.ownShadow=true; T.prep.draw=function(c,o,s){ const t=TASK[o.p.task], q=(s&&s.x.mix_ddc||{})[o.id]||{}, dil=t.k==='dil', pct=t.k==='pct', col=t.k==='cm'&&t.M===250?'#2F80D0':'#FBFAF6'; V.ground(c,-124,138,96); V.ground(c,110,136,64);
  if(dil){ /* ống đong */ V.cyl(c,{x:-124,t:-60,b:122,a:22,r:3,liq:q.weigh?t.col:null,lv:116-Math.min(150,(q.weigh||0)*2.4),lip:true}); V.box(c,-160,120,72,13,5,V.lin(c,0,120,0,133,[[0,'#DCE9F4'],[1,'#8FA9C0']])); c.strokeStyle='#22384F'; for(let i=0;i<=20;i++){ c.lineWidth=i%5?.7:1.4; c.beginPath(); c.moveTo(-103,110-i*7); c.lineTo(i%5?-109:-114,110-i*7); c.stroke(); } if(!o.icon) V.meter(c,-196,60,64,30,q.weigh!=null?vn(q.weigh,1):'0,0','mL'); }
  else { V.box(c,-212,96,176,38,9,V.lin(c,0,96,0,134,[[0,'#F3F5F7'],[1,'#AEB8C2']])); c.strokeStyle='rgba(30,45,60,.5)'; c.lineWidth=1.2; c.stroke(); A.lcd(c,-198,104,104,24,q.weigh!=null?vn(q.weigh,2):'0,00',{digits:6,unit:'g'}); [-78,-60].forEach(x=>V.ball(c,x,116,6,'blue')); V.barV(c,-124,82,30,16,'steel',2); c.fillStyle=V.lin(c,-196,0,-52,0,V.S4('steel')); V.el(c,-124,82,72,9); c.fill(); c.strokeStyle='#59636E'; c.lineWidth=1.2; c.stroke(); V.el(c,-124,74,46,8); c.fillStyle='#F5F7F9'; c.fill(); c.strokeStyle='#8795A3'; c.stroke(); const m=q.weigh||0; if(m>0||o.icon){ c.fillStyle=col; c.beginPath(); c.moveTo(-158,75); c.quadraticCurveTo(-134,60-Math.min(18,m*1.4),-124,60-Math.min(18,m*1.4)); c.quadraticCurveTo(-114,60-Math.min(18,m*1.4),-90,75); c.quadraticCurveTo(-124,82,-158,75); c.fill(); for(let i=0;i<60;i++){ const u=((i*.618)%1)*2-1; c.fillStyle=i%2?'rgba(0,0,0,.13)':'rgba(255,255,255,.7)'; V.el(c,-124+u*28,76-((i*.37)%1)*(12+Math.min(12,m))*(1-u*u),1.3,1.1); c.fill(); } } }
  if(!pct){ const fr=Math.min(1.1,(q.vol||0)/t.V); V.round(c,{x:110,y:82,R:52,m:10,t:-128,liq:fr>0?t.col:null,lv:fr<.86?132-98*(fr/.86):34-(fr-.86)/.14*104}); V.box(c,78,126,64,9,4,'rgba(150,180,205,.65)'); c.strokeStyle='#C0342A'; c.lineWidth=1.8; c.beginPath(); c.ellipse(110,-70,10.5,2.6,0,0,Math.PI); c.stroke(); V.stopper(c,110,-146,24,20,'white'); if(!o.icon){ V.txt(c,'vạch mức',130,-70,{s:11.5,a:'left'}); V.txt(c,t.V+' mL',110,90,{s:15,c:'#22384F'}); } }
  else { const m=(q.sol||0)+(q.water||0), fr=Math.min(1,m/(t.mdd*1.2)); V.cyl(c,{x:110,t:-22,b:136,a:60,lip:true,liq:fr>0?t.col:null,lv:130-128*fr}); c.save(); c.translate(128,-60); c.rotate(.16); V.barV(c,0,0,5,170,'white',2); c.restore(); c.strokeStyle='#22384F'; for(let i=1;i<6;i++){ c.lineWidth=1.2; c.beginPath(); c.moveTo(118,130-i*21); c.lineTo(134,130-i*21); c.stroke(); } }
  if(!o.icon) V.txt(c,t.f,-124,dil?148:152,{s:13}); };
T.poly.w=460; T.poly.h=300; T.poly.ownShadow=true; T.poly.draw=function(c,o,s){ const M=MATS[o.p.mat], k=o.p.mat, last=((s&&s.x.last_pl)||{})[o.id], t=(s&&s.time)||0; c.save(); c.translate(-52,112); V.ground(c,-60,24,100); /* tấm gạch men đặt mẫu */ c.fillStyle=V.lin(c,0,-30,0,20,[[0,'#FFFFFF'],[1,'#DCE4EB']]); c.beginPath(); c.moveTo(-142,-30); c.lineTo(22,-30); c.lineTo(38,14); c.lineTo(-158,14); c.closePath(); c.fill(); c.strokeStyle='#9FB0C0'; c.lineWidth=1.2; c.stroke(); V.box(c,-158,14,196,9,2,'#B9C6D2'); c.save(); c.translate(-60,-12);
  if(k==='silk'||k==='cot'||k==='nyl'){ for(let i=0;i<46;i++){ const a=i*.61; c.strokeStyle=k==='silk'?(i%2?'#F4E7B8':'#CDB87A'):k==='cot'?(i%2?'#FFFFFF':'#D3D7DB'):(i%2?'#F8FBFF':'#AFC3D8'); c.lineWidth=k==='cot'?2.4:1.3; c.beginPath(); c.moveTo(-62+Math.sin(a)*8,(i%12)*1.7-10); c.bezierCurveTo(-26,-18+Math.sin(a*2)*10,26,16+Math.cos(a)*9,62+Math.cos(a)*8,(i%11)*1.8-10); c.stroke(); } }
  else if(k==='rub'){ const w=last==='pull'?82:50; c.strokeStyle='rgba(30,14,6,.9)'; c.lineWidth=12; V.el(c,0,0,w,14); c.stroke(); c.strokeStyle=M[1]; c.lineWidth=9; c.stroke(); c.strokeStyle='rgba(255,255,255,.35)'; c.lineWidth=2; V.el(c,-1,-2,w,14); c.stroke(); }
  else { c.beginPath(); c.moveTo(-66,-14); c.lineTo(58,-14); c.lineTo(72,14); c.lineTo(-80,14); c.closePath(); c.fillStyle=M[1]; c.fill(); c.fillStyle=V.lin(c,-70,-14,60,14,[[0,'rgba(255,255,255,.75)'],[.3,'rgba(255,255,255,.05)'],[.55,'rgba(255,255,255,.45)'],[.7,'rgba(255,255,255,0)'],[1,'rgba(0,0,0,.18)']]); c.fill(); c.strokeStyle='rgba(30,50,70,.55)'; c.lineWidth=1.2; c.stroke(); if(k==='pf'||k==='ps'||k==='pvc'){ c.fillStyle='rgba(20,30,40,.35)'; c.fillRect(-80,14,152,4); } }
  c.restore(); c.restore(); V.ground(c,48,136,38); V.lamp(c,48,134,1.1,true,t); [[122,'rgba(196,220,240,.5)','acetone'],[194,'rgba(236,232,214,.6)','NaOH']].forEach(q=>{ V.ground(c,q[0],132,28); V.cyl(c,{x:q[0],t:66,b:134,a:29,lip:true,liq:q[1],lv:92}); if(!o.icon) V.txt(c,q[2],q[0],152,{s:12.5}); }); if(!o.icon){ V.txt(c,'đèn cồn',48,152,{s:12.5}); V.txt(c,M[0],-112,62,{s:14}); } };
}
})();
