/* ===== Hóa học: luật an toàn có hậu quả (giai đoạn 4, mục 4.2) và quy trình bài chuẩn độ (mục 4.1, 4.4) =====
   Luật chạy trên sự kiện của bàn (LABFLOW.pre) trước khi thao tác có hiệu lực:
   rót nước vào axit đặc; thả natri vào ống nghiệm có nước; lấy hóa chất nguy hiểm khi chưa đeo kính bảo hộ;
   đun ống nghiệm đậy kín; đun ống nghiệm hướng miệng ống về phía người. Mỗi vi phạm có hậu quả trên bàn và một câu giải thích.
   Căn cứ quy định an toàn phòng thực hành: CT KHTN (tr. 23), CT Hóa học (tr. 10). */
(function(){
if(!window.LABFLOW||!window.CHEM) return;
const D=BENCH.def('hoa'), T=D.T, C=window.CHEM, H=D.H||{};
const HAZ=['HCl','H2SO4','HNO3','HNO3d','H2SO4d','NaOH','KOH','Na','AgNO3','KMnO4','CaO'];
const splash=(o,k)=>{ if(!o||!o.c) return; Object.keys(o.c).forEach(x=>{ if(typeof o.c[x]==='number') o.c[x]*=k; }); };
/* ống nghiệm: thêm nút cao su và hướng miệng ống (để có thao tác đúng / sai khi đun) */
['tube','flask'].forEach(k=>{ const tp=T[k]; if(!tp) return; tp.p=Object.assign({cork:false},tp.p||{}); if(k==='tube') tp.p.aim='out';
  tp.props=(tp.props||[]).concat([{k:'cork',l:'Đậy nút cao su',type:'bool'}]).concat(k==='tube'?[{k:'aim',l:'Hướng miệng ống nghiệm',type:'select',o:[['out','Về phía không có người'],['me','Về phía bạn ngồi cạnh']]}]:[]);
  const d0=tp.draw; tp.draw=function(c,o,s){ d0.call(this,c,o,s); const h=tp.h, w=tp.w;
    if(o.p&&o.p.cork&&!o.p.broken){ const cw=k==='tube'?w-10:30; c.fillStyle='#7A4A2A'; c.strokeStyle=css('--ink'); c.lineWidth=1.2; c.beginPath(); c.moveTo(-cw/2-2,-h/2-12); c.lineTo(cw/2+2,-h/2-12); c.lineTo(cw/2-2,-h/2+8); c.lineTo(-cw/2+2,-h/2+8); c.closePath(); c.fill(); c.stroke(); }
    if(o.p&&o.p.aim==='me'&&!o.icon){ c.fillStyle=css('--bad'); c.font='600 11px '+css('--f-body'); c.textAlign='center'; c.fillText('↙ '+I18N.t('miệng ống hướng về người'),0,-h/2-18); }
    if(o.p&&o.p.broken){ c.strokeStyle=css('--bad'); c.lineWidth=2; c.beginPath(); c.moveTo(-w/2+6,-h/6); c.lineTo(-4,-h/10); c.lineTo(6,-h/5); c.lineTo(w/2-6,-h/8); c.moveTo(-4,-h/10); c.lineTo(-8,h/12); c.stroke(); if(!o.icon){ c.fillStyle=css('--bad'); c.font='600 12px '+css('--f-body'); c.textAlign='center'; c.fillText(I18N.t('Đã vỡ'),0,h/2+16); } } }; });
LABFLOW.rules('hoa',[
 {id:'brk',test:(s,ev)=>{ if(ev.k==='drop'&&ev.target&&ev.target.p&&ev.target.p.broken){ ev.stop=true; toast(I18N.t('Dụng cụ này đã vỡ. Bỏ nó khỏi bàn và lấy dụng cụ khác.')); } return false; }},
 {id:'acidwater',l:'Rót nước vào acid đặc',test:(s,ev)=>ev.k==='drop'&&ev.t==='water'&&ev.target&&ev.target.c&&(ev.target.c.H2SO4d||0)>0,
  m:'Bạn rót nước vào sulfuric acid đặc. Dung dịch sôi bùng lên và bắn ra ngoài.',why:'Nước nhẹ hơn acid đặc nên nổi trên mặt, nhiệt tỏa ra tức thì làm nước sôi và bắn acid ra. Pha loãng đúng cách: rót từ từ acid đặc vào nước, vừa rót vừa khuấy.',
  fx:(s,ev)=>{ ev.stop=true; splash(ev.target,0.5); const fx=s.x.fx||(s.x.fx={}); (fx[ev.target.id]=fx[ev.target.id]||{}).hot=3; }},
 {id:'alkali',l:'Thả kim loại kiềm vào ống nghiệm có nước',test:(s,ev)=>ev.k==='drop'&&ev.t==='Na'&&ev.target&&ev.target.t==='tube'&&(ev.target.c.__vol||0)>0.01,
  m:'Bạn thả mẩu natri vào ống nghiệm có nước. Hỗn hợp nóng phụt mạnh ra miệng ống.',why:'Natri phản ứng mãnh liệt với nước, tỏa nhiều nhiệt và sinh khí hydrogen; trong ống nghiệm hẹp, hỗn hợp nóng bị đẩy ra ngoài. Chỉ thả mẩu natri nhỏ bằng hạt đậu xanh vào cốc hoặc chậu nước rộng, đứng xa và đeo kính bảo hộ.',
  fx:(s,ev)=>{ ev.stop=true; splash(ev.target,0.3); }},
 {id:'ppe',l:'Lấy hóa chất nguy hiểm khi chưa đeo kính bảo hộ',test:(s,ev,c)=>((ev.k==='drop'&&HAZ.indexOf(ev.t)>=0)||(ev.k==='act'&&(ev.a==='rinse'||ev.a==='fill')))&&!c.ppe(),
  m:'Bạn lấy hóa chất nguy hiểm khi chưa đeo kính bảo hộ. Một giọt dung dịch bắn lên mặt bạn.',why:'Acid, kiềm, kim loại kiềm bắn vào mắt gây bỏng giác mạc. Bấm nút “Chưa đeo kính bảo hộ” ở thanh Quy trình để đeo kính trước khi lấy hóa chất.'},
 {id:'closed',l:'Đun ống nghiệm đậy kín',key:ev=>ev.o?ev.o.id:'',test:(s,ev)=>ev.k==='heat'&&ev.o.p&&ev.o.p.cork,
  m:'Bạn đun ống nghiệm đang đậy kín nút cao su. Áp suất khí tăng làm ống nghiệm vỡ.',why:'Khi đun, hơi và khí sinh ra không thoát được, áp suất trong ống tăng nhanh. Không bao giờ đun dụng cụ đậy kín; muốn dẫn khí thì dùng nút có ống dẫn khí.',
  fx:(s,ev)=>{ const o=ev.o; o.p.broken=true; o.p.cork=false; Object.keys(o.c||{}).forEach(k=>delete o.c[k]); }},
 {id:'aim',l:'Đun ống nghiệm hướng miệng ống về phía người',key:ev=>ev.o?ev.o.id:'',test:(s,ev)=>ev.k==='heat'&&ev.o.t==='tube'&&ev.o.p&&ev.o.p.aim==='me'&&!ev.o.p.cork&&(ev.o.c.__vol||0)>0.01,
  m:'Bạn đun ống nghiệm mà miệng ống hướng về phía bạn ngồi cạnh. Chất lỏng sôi đột ngột phụt ra ngoài.',why:'Chất lỏng trong ống nghiệm hẹp dễ sôi bùng. Luôn hướng miệng ống nghiệm về phía không có người, kẹp ống nghiệm ở 1/3 từ miệng ống, hơ nóng đều rồi mới đun tập trung.',
  fx:(s,ev)=>{ splash(ev.o,0.5); }}
]);
/* đun nóng không qua thao tác thả hóa chất: kiểm tra sau mỗi nhịp mô phỏng */
const t0=D.tick; D.tick=function(s,dt){ const r=t0?t0.apply(this,arguments):false; if(LABFLOW.active(s)) s.items.forEach(o=>{ if(o.bench===s.bench&&(o.t==='tube'||o.t==='flask')&&!(o.p&&o.p.broken)&&C.heated(s,o)&&o.p&&(o.p.cork||o.p.aim==='me')){ const ev={k:'heat',o:o}; if(LABFLOW.pre(s,ev)) BENCH.change(true); } }); return r; };
/* ---- bài chuẩn độ: tráng buret, nạp và đuổi bọt khí là hai thao tác có hệ quả trong số liệu (hệ quả nằm ở titState của b_chem2.js) ---- */
if(H.td){ const a0=H.td.actions, x0=H.td.act;
  H.td.actions=function(o,s){ const a=a0?a0.apply(this,arguments)||[]:[]; return o.t==='burette'?a.concat([['rinse','Tráng burette bằng dung dịch chuẩn'],['fill','Nạp dung dịch, đuổi bọt khí, chỉnh vạch 0']]):a; };
  H.td.act=function(s,o,a){ if(o.t==='burette'&&(a==='rinse'||a==='fill')){ const bu=s.x.bu_td||(s.x.bu_td={});
      if(a==='rinse'){ bu.rinse=true; bu.fill=false; s.x.ti_td={V:0,pts:[],auto:false}; BENCH.note(I18N.t('Đã tráng burette: rót một ít dung dịch chuẩn vào burette, nghiêng và xoay cho thấm ướt đều thành burette rồi xả bỏ qua khóa.')); }
      else { bu.fill=true; s.x.ti_td={V:0,pts:[],auto:false}; BENCH.note(I18N.t('Đã nạp dung dịch chuẩn vào burette, mở khóa cho chảy nhanh để đuổi hết bọt khí ở đầu burette, chỉnh mặt khum về vạch 0.')+(bu.rinse?'':' '+I18N.t('Burette chưa được tráng bằng dung dịch chuẩn.')),bu.rinse?'':'bad'); }
      return true; }
    return x0?x0.apply(this,arguments):undefined; }; }
const TIT='Chuẩn độ dung dịch NaOH bằng dung dịch HCl';
LABFLOW.flow('hoa',{[TIT]:{ppe:true,steps:[
  {id:'ppe',l:'Đeo kính bảo hộ',check:(s,j,c)=>c.ppe()},
  {id:'rinse',l:'Tráng burette bằng dung dịch HCl',after:['ppe'],check:(s,j,c)=>c.ev('act',e=>e.a==='rinse')},
  {id:'fill',l:'Nạp HCl vào burette, đuổi bọt khí, chỉnh về vạch 0',after:['rinse'],check:(s,j,c)=>c.ev('act',e=>e.a==='fill'),why:'Nạp trước khi tráng thì nước còn đọng trong burette làm loãng dung dịch HCl.'},
  {id:'drip',l:'Nhỏ từ từ HCl xuống bình tam giác, lắc đều',after:['fill'],check:s=>!!(s.x.ti_td&&s.x.ti_td.V>0)},
  {id:'end',l:'Dừng khi dung dịch vừa mất màu hồng, ghi số chỉ burette',after:['drip'],check:(s,j,c)=>c.rows('ti_td')>=1},
  {id:'rep',l:'Làm lại để có ít nhất 3 lần chuẩn độ',after:['end'],check:(s,j,c)=>c.rows('ti_td')>=3},
  {id:'ans',l:'Tính nồng độ NaOH và nhập vào ô Kết quả',after:['rep'],check:(s,j,c)=>c.ans()}],
 answer:{l:'Nồng độ dung dịch NaOH',u:'M',dec:4,val:s=>s.x.hid_td,tol:()=>0.02}}});
})();
