/* ===== Sinh học: bổ sung theo Chương trình GDPT 2018 – Quan sát khí khổng (Sinh học 11 – Trao đổi nước và khoáng; KHTN 7 – Trao đổi nước ở thực vật) =====
   Nối vào môn 'sinh' đã chia bàn (không gọi lại BENCHIFY). Khóa trạng thái s.x có hậu tố _<bàn>. */
(function(){
const PI=Math.PI, D=BENCH.def('sinh'), H=D.H, T=D.T;
D.benches.push(['kk','Khí khổng']);
const its=(s,b,t)=>s.items.filter(o=>o.bench===b&&(!t||o.t===t));
const kv=L=>'<div class="kv">'+L.map(x=>'<div><span>'+x[0]+'</span><b>'+x[1]+'</b></div>').join('')+'</div>';
const verdict=(ok,t,why)=>'<p class="msg '+(ok?'good':'bad')+'"><b>'+(ok?'Đạt':'Chưa đạt')+':</b> '+t+'</p>'+(why?'<p class="hint">'+why+'</p>':'');
/* mật độ khí khổng (khí khổng/mm²) mặt trên, mặt dưới */
const LEAF={thai:['Thài lài tía',14,120],lua:['Lúa',150,190],sung:['Hoa súng (lá nổi trên mặt nước)',380,0],ngo:['Ngô',60,100]};
const COND={light:['Chiếu sáng, đủ nước',1],dark:['Để trong tối 2 giờ',0],salt:['Nhỏ dung dịch NaCl 5 % (ưu trương)',0]};
const OBJ={10:[10,1.6],40:[40,0.5]};     // vật kính: [độ phóng đại, đường kính vi trường (mm)]
const area=ob=>PI*Math.pow(OBJ[ob][1]/2,2);
function rnd(seed){ let x=seed>>>0||1; return ()=>{ x^=x<<13; x>>>=0; x^=x>>17; x^=x<<5; x>>>=0; return x/4294967296; }; }
function seedOf(o){ let h=7; for(const ch of o.p.leaf+o.p.side) h=(h*31+ch.charCodeAt(0))>>>0; return h; }
/* số khí khổng trong vi trường (cố định cho mỗi lá, mặt) */
function count(o){ const L=LEAF[o.p.leaf], d=o.p.side==='up'?L[1]:L[2], r=rnd(seedOf(o)+o.p.obj); return Math.max(0,Math.round(d*area(o.p.obj)*(0.92+0.16*r()))); }
const openness=o=>COND[o.p.cond][1];
Object.assign(T,{
 stoma:{n:'Kính hiển vi và tiêu bản biểu bì lá',kind:'equip',w:440,h:440,d:'Bóc lớp biểu bì mặt trên hoặc mặt dưới của lá, đặt trên lam kính với giọt nước, đậy lá kính và quan sát. Đếm khí khổng trong vi trường để tính mật độ khí khổng.',p:{leaf:'thai',side:'down',cond:'light',obj:40},
  props:[{k:'leaf',l:'Loại lá',type:'select',o:Object.keys(LEAF).map(k=>[k,LEAF[k][0]])},{k:'side',l:'Biểu bì',type:'select',o:[['down','Mặt dưới'],['up','Mặt trên']]},{k:'cond',l:'Điều kiện',type:'select',o:Object.keys(COND).map(k=>[k,COND[k][0]])},{k:'obj',l:'Vật kính',type:'select',num:true,o:[[10,'10× (vi trường 1,6 mm)'],[40,'40× (vi trường 0,5 mm)']]}],
  draw(c,o){ const R=200, n=count(o), op=openness(o), r=rnd(seedOf(o)*3+o.p.obj), sc=o.p.obj===40?1:0.32, tint=o.p.leaf==='thai'?'rgba(160,70,160,.18)':'rgba(120,170,110,.16)';
   c.save(); c.beginPath(); c.arc(0,0,R,0,7); c.clip(); c.fillStyle='#F3F6EE'; c.fillRect(-R,-R,2*R,2*R);
   /* tế bào biểu bì: lưới đa giác uốn lượn */
   c.strokeStyle='rgba(90,110,80,.45)'; c.lineWidth=1.1*Math.max(0.6,sc); const cell=46*sc;
   for(let y=-R;y<R;y+=cell) for(let x=-R;x<R;x+=cell){ const j=()=>(r()-0.5)*cell*0.35; c.fillStyle=tint; c.beginPath(); c.moveTo(x+j(),y+j()); c.quadraticCurveTo(x+cell/2+j(),y-cell*0.1+j(),x+cell+j(),y+j()); c.quadraticCurveTo(x+cell*1.1+j(),y+cell/2+j(),x+cell+j(),y+cell+j()); c.quadraticCurveTo(x+cell/2+j(),y+cell*1.1+j(),x+j(),y+cell+j()); c.closePath(); c.fill(); c.stroke(); }
   /* khí khổng: hai tế bào hạt đậu, khe ở giữa */
   const r2=rnd(seedOf(o)+11); for(let i=0;i<n;i++){ let px,py; do{ px=(r2()*2-1)*R; py=(r2()*2-1)*R; }while(px*px+py*py>R*R*0.96);
    const a=r2()*PI, L=20*sc+2, w=8*sc+1.5; c.save(); c.translate(px,py); c.rotate(a);
    c.fillStyle='#7FB069'; c.strokeStyle='#3F6B2F'; c.lineWidth=1; const gap=op?w*0.55:0.6;
    [1,-1].forEach(sd=>{ c.beginPath(); c.ellipse(0,sd*(gap/2+w/2),L,w/2+0.5,0,0,7); c.fill(); c.stroke(); });
    if(sc>0.5){ c.fillStyle='#2F5A23'; for(let k=0;k<6;k++){ c.beginPath(); c.arc((k-2.5)*L/3.5,(k%2?1:-1)*(gap/2+w/2),1.4,0,7); c.fill(); } }
    if(op){ c.fillStyle='#2B3A2A'; c.beginPath(); c.ellipse(0,0,L*0.6,gap/2,0,0,7); c.fill(); } c.restore(); }
   c.restore(); c.strokeStyle='#2A3341'; c.lineWidth=10; c.beginPath(); c.arc(0,0,R+5,0,7); c.stroke();
   if(!o.icon){ c.fillStyle=css('--muted'); c.font='12px '+css('--f-body'); c.textAlign='center'; c.fillText(LEAF[o.p.leaf][0]+' · '+(o.p.side==='up'?'mặt trên':'mặt dưới')+' · '+o.p.obj+'×',0,R+28); } }}
});
/* nhận xét ở khung kết quả bài Đo cường độ thoát hơi nước: đúng điều kiện, loại lá và mặt lá đang chọn */
window.STOMATA=o=>{ const t=x=>I18N.t(x), L=LEAF[o.p.leaf], up=o.p.side==='up', a=up?L[1]:L[2], b=up?L[2]:L[1];
  return '<h3>'+esc(t('Khí khổng')+' – '+t(L[0])+', '+t(up?'mặt trên':'mặt dưới'))+'</h3><p class="hint">'+esc(t(COND[o.p.cond][0]))+': '+esc(t({light:'tế bào hạt đậu trương nước, thành mỏng phía ngoài giãn nhiều hơn nên khí khổng mở.',dark:'tế bào hạt đậu mất nước nên khí khổng đóng, cây thoát hơi nước ít.',salt:'dung dịch ưu trương làm tế bào hạt đậu mất nước nên khí khổng đóng.'}[o.p.cond]))+' '+esc(t(a===0?'Mặt lá này không có khí khổng.':a>b?'Mặt lá này có nhiều khí khổng hơn mặt kia.':'Mặt lá này có ít khí khổng hơn mặt kia.'))+'</p>'; };
H.kk={own:true,tip:'Đổi loại lá, mặt biểu bì, điều kiện và vật kính ở khung Thuộc tính; đếm khí khổng rồi bấm Ghi số đo.',
 panel(s,el,light){ if(light) return; const L=its(s,'kk','stoma'); if(!L.length){ el.innerHTML='<h3>Khí khổng</h3><p class="hint">Mở mẫu “Quan sát khí khổng”.</p>'; return; }
  const o=L[0], n=count(o), A=area(o.p.obj), rows=s.x.rows_kk||[];
  let h='<h3>Quan sát khí khổng</h3>'+kv([['Số khí khổng trong vi trường',n+(o.p.obj===10?' (nên dùng vật kính 40× để đếm)':'')],['Diện tích vi trường',vn(A,3)+' mm²'],['Mật độ khí khổng',vn(n/A,0)+' khí khổng/mm²'],['Trạng thái khí khổng',openness(o)?'Mở (khe rộng)':'Đóng (khe khép lại)']])
   +'<div class="row"><button class="btn sm" id="kkRec">Ghi số đo</button><button class="btn sm" id="kkClr">Xóa bảng</button></div>';
  if(rows.length) h+='<div class="tbl"><table class="t"><thead><tr><th>Lá</th><th>Biểu bì</th><th>Điều kiện</th><th>Số khí khổng / vi trường</th><th>Mật độ (/mm²)</th><th>Trạng thái</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(LEAF[r[0]][0])+'</td><td>'+(r[1]==='up'?'Mặt trên':'Mặt dưới')+'</td><td>'+esc(COND[r[2]][0])+'</td><td>'+r[3]+'</td><td>'+vn(r[4],0)+'</td><td>'+(r[5]?'Đang mở':'Đang đóng')+'</td></tr>').join('')+'</tbody></table></div>';
  const sides=new Set(rows.map(r=>r[0]+r[1])), both=Object.keys(LEAF).some(k=>sides.has(k+'up')&&sides.has(k+'down')), cond=new Set(rows.map(r=>r[2])).size>=2;
  if(both&&cond) h+=verdict(true,'đã so sánh mật độ khí khổng hai mặt lá và trạng thái khí khổng ở các điều kiện khác nhau.','Ở đa số cây hai lá mầm (thài lài tía), khí khổng tập trung nhiều ở mặt dưới lá, giúp giảm mất nước do ánh nắng trực tiếp; lá nổi trên mặt nước (hoa súng) chỉ có khí khổng ở mặt trên; cây một lá mầm mọc thẳng (lúa, ngô) có khí khổng ở cả hai mặt. Khi chiếu sáng và đủ nước, tế bào hạt đậu trương nước làm khí khổng mở; trong tối hoặc khi tế bào mất nước (dung dịch ưu trương), khí khổng đóng, hạn chế thoát hơi nước.');
  else h+='<p class="hint">Ghi số đo cả mặt trên và mặt dưới của cùng một loại lá, và ít nhất hai điều kiện (sáng, tối hoặc NaCl) để rút ra kết luận.</p>';
  el.innerHTML=h;
  const b=el.querySelector('#kkRec'); if(b) b.onclick=()=>{ (s.x.rows_kk=s.x.rows_kk||[]).push([o.p.leaf,o.p.side,o.p.cond,n,n/A,openness(o)]); BENCH.change(); };
  const c2=el.querySelector('#kkClr'); if(c2) c2.onclick=()=>{ s.x.rows_kk=[]; BENCH.change(); }; }};
D.cats.push({n:'Khí khổng',bench:'kk',items:['stoma']});
D.templates.push(['Quan sát khí khổng',s=>{ s.bench='kk'; BENCH.addItem(s,'stoma',500,300,{leaf:'thai',side:'down',cond:'light',obj:40}); },'kk']);
/* ----- vẽ sát thực tế (V3) ----- */
if(window.V3){ const V=V3, f0=T.stoma.draw; T.stoma.ownShadow=true; T.stoma.draw=function(c,o,s){ const ic=o.icon; /* vi trường chỉ phụ thuộc thông số: vẽ một lần */ ART.cache(c,'stoma|'+seedOf(o)+JSON.stringify(o.p),470,480,c=>{ c.save(); c.shadowColor='rgba(20,40,65,.35)'; c.shadowBlur=16; c.shadowOffsetY=8; V.el(c,0,0,212,212); c.fillStyle='#2A3138'; c.fill(); c.restore(); f0.call(this,c,Object.assign({},o,{icon:true}),s); if(V.eye) V.eye(c,199); }); if(!ic) V.txt(c,I18N.t(LEAF[o.p.leaf][0])+' · '+I18N.t(o.p.side==='up'?'mặt trên':'mặt dưới')+' · '+o.p.obj+'×',0,232,{s:15}); }; }
})();
