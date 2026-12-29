/* ===== Thí nghiệm STEM: Kiểm tra trước khi chạy (docs/stem/SPEC-TU-LAP.md mục 5.3 và Phụ lục) =====
   Chỉ nói còn thiếu gì, không chỉ nối vào cực nào, không chặn nút chạy. 52 bài dựng sẵn khi mới mở phải không có cảnh báo nào.
   window.STEM_KT.xet(s) → {R:[[mã, câu]], co:[tên thiết bị đang có]}; không chạm DOM. Thêm quy tắc thì thêm cả dòng ở Phụ lục, bản dịch ở en.js và ca thử. */
if(window.DANH_MUC&&window.STEMX) window.STEM_KT=(function(){
const C=LabCore, T=STEMX.T, t=(x,v)=>I18N.t(x,v);
function xet(s){ const b=s.bench, A=s.items.filter(o=>o.bench===b), W=s.wires.filter(w=>w.bench===b), R=[], co=k=>A.filter(o=>o.t===k), id=i=>A.find(o=>o.id===i), ten=o=>t(T[o.t].n);
  const bao=(k,m,o,o2)=>{ const c=t(m,{t:o&&o.t&&(/^\{t\}/.test(m)?ten(o):lc(ten(o))),u:o2&&lc(ten(o2)),n:o==null||o.t?'':o}); if(!R.some(r=>r[1]===c)) R.push([k,c]); };
  /* các đầu dây của một thiết bị: [cực của nó, thiết bị kia, cực kia] */
  const ke=o=>W.filter(w=>w.a[0]===o.id||w.b[0]===o.id).map(w=>w.a[0]===o.id?[w.a[1],id(w.b[0]),w.b[1]]:[w.b[1],id(w.a[0]),w.a[1]]).filter(e=>e[1]);
  const chung=o=>{ const D={}; return ke(o).some(e=>(D[e[0]]=(D[e[0]]||0)+1)>1); };
  W.forEach(w=>{ if(w.a[0]===w.b[0]&&id(w.a[0])) bao('C1','Hai cực của cùng một thiết bị đang nối với nhau: {t}.',id(w.a[0])); });
  if(b==='kp'){ const S=A.filter(o=>T[o.t].q), L=co('logger');
    if(S.length&&!L.length) bao('K1','Có cảm biến nhưng chưa có bộ thu nhận dữ liệu.'); if(L.length&&!S.length) bao('K2','Có bộ thu nhận dữ liệu nhưng chưa có cảm biến.');
    if(L.length) S.forEach(o=>{ if(!ke(o).some(e=>e[1].t==='logger')) bao('K3','{t} chưa nối với bộ thu nhận dữ liệu.',o); });
    S.forEach(o=>{ const g=STEMX.sensTarget(s,o); if(!g) bao('K4','{t} ở xa sản phẩm nên chỉ đo môi trường xung quanh.',o); else if(T[g.t].read(g,s,T[o.t].q,STEMX.stOf(s,g))==null) bao('K5','{t} không đo được đại lượng nào của {u}.',o,g); });
    if(L.some(chung)) bao('K6','Có hai cảm biến dùng chung một cổng của bộ thu.');
    co('emag').forEach(o=>{ const c=ke(o).filter(e=>e[1].t==='psu'); if(!co('psu').length) bao('K7','Nam châm điện chưa có nguồn điện.'); else if(new Set(c.map(e=>e[0])).size<2||new Set(c.map(e=>e[2])).size<2) bao('K8','Mạch nam châm điện chưa kín: cần đủ hai dây nối với nguồn.'); });
    co('psu').forEach(o=>{ if(!co('emag').length) bao('K9','Biến áp nguồn chưa cấp điện cho thiết bị nào.'); if(+o.p.V===0) bao('K10','Biến áp nguồn đang đặt 0 V.'); });
    co('osc').forEach(o=>{ const X=STEMX.oscWaves(s,o); if(!X[0]&&!X[1]) bao('K11','Dao động kí chưa nhận được tín hiệu nào.'); else [0,1].forEach(k=>{ if(!X[k]&&ke(o).some(e=>e[0]===k)) bao('K12','Kênh CH{n} của dao động kí đã nối dây nhưng không có tín hiệu.',k+1); }); });
    if((co('siggen').length||co('rcnet').length)&&!co('osc').length) bao('K13','Chưa có dao động kí để xem tín hiệu.'); if(co('osc').length&&!co('siggen').length) bao('K14','Chưa có máy phát tín hiệu.'); }
  if(b==='ck'){ const tai=/^(wheel|winch|lscrew)$/, M=co('motor'), X=A.filter(o=>tai.test(o.t)||/^(gear|pulley)$/.test(o.t)), qua=new Set(); let nguoc=false;
    if(X.length&&!M.length) bao('M1','Chưa có động cơ.');
    /* đi từ trục động cơ (cực 0) qua từng bộ truyền: vào ở cực 0, ra ở cực 1 */
    M.forEach(m=>{ let c=m, k=0, l=null, sai=false; for(let g=0;g<10&&!l;g++){ const e=ke(c).find(e=>e[0]===k); if(!e) break; if(e[2]!==0||e[1].t==='motor'){ sai=true; break; } c=e[1]; if(qua.has(c.id)) break; qua.add(c.id); if(tai.test(c.t)) l=c; k=1; } if(sai) nguoc=true; else if(!l) bao('M2','Động cơ chưa truyền chuyển động tới bánh xe, tời hoặc vít me.'); });
    if(nguoc) bao('M3','Có bộ phận nối ngược chiều truyền động (trục ra nối với trục ra).'); else if(M.length) X.filter(o=>!qua.has(o.id)).forEach(o=>bao('M4','{t} chưa nối vào bộ truyền động.',o)); }
  if(b==='rb'){ const r=co('robot'), n=k=>co(k).length;
    if(r.length&&!n('track')) bao('R1','Có xe robot nhưng chưa có sa bàn đường đi.'); if(n('track')&&!r.length) bao('R2','Có sa bàn nhưng chưa có xe robot.'); if(n('obst')&&!r.length&&!n('track')) bao('R3','Có vật cản nhưng chưa có xe robot, sa bàn.');
    if(n('obst')&&r.some(o=>!o.p.us)) bao('R4','Có vật cản nhưng xe robot chưa bật cảm biến siêu âm.'); if(n('arm')&&!n('tgt')) bao('R5','Có tay gắp nhưng chưa có vật cần gắp.'); if(n('tgt')&&!n('arm')) bao('R6','Có vật cần gắp nhưng chưa có tay gắp.'); }
  if(b==='iot'){ const m=co('mcu'), S=A.filter(o=>T[o.t].isS), D=A.filter(o=>T[o.t].isA), noi=o=>ke(o).some(e=>e[1].t==='mcu');
    if((S.length||D.length||co('dash').length)&&!m.length) bao('I1','Chưa có bo mạch điều khiển.');
    if(m.length){ if(!S.length) bao('I2','Chưa có cảm biến.'); if(!D.length) bao('I3','Chưa có thiết bị được điều khiển (máy bơm, quạt, đèn, còi, cửa).'); S.concat(D).filter(o=>!noi(o)).forEach(o=>bao('I4','{t} chưa nối với bo mạch.',o));
      if(m.some(chung)) bao('I5','Có hai thiết bị dùng chung một chân của bo mạch.');
      m.forEach(x=>{ const L=x.p.rules||[]; if(!L.length&&S.some(noi)&&D.some(noi)) bao('I6','Chưa có luật điều khiển “Nếu … thì …”.'); L.forEach((r,i)=>{ if([r.s,r.a].concat(r.s2?[r.s2]:[]).some(q=>!id(q)||!noi(id(q)))) bao('I7','Luật {n} dùng thiết bị không còn nối với bo mạch.',i+1); }); }); } }
  return {R:R,co:[...new Set(A.map(ten))]}; }
/* ---- thẻ ở đầu cột phải ---- */
const E=document.createElement('div'), N=4; E.className='card'; E.id='stKT'; E.hidden=true; E.dataset.noi18n=''; E.setAttribute('role','status'); $('#bdSide').prepend(E);
let cu='', het=false, ban=''; const tai=()=>C.cur==='stem'&&!!$('#bdWrap').closest('#v-stem');
const li=(c,d,x)=>'<li class="'+c+'"><i aria-hidden="true">'+d+'</i><span>'+esc(x)+'</span></li>';
function ve(){ const s=C.S(); if(!tai()||!s){ E.hidden=true; return; } if(ban!==s.bench){ ban=s.bench; het=false; }
  let r; try{ r=xet(s); }catch(e){ PHS.err('stem',e,'kiểm tra trước khi chạy'); E.hidden=true; return; }
  const goc=!!s.x['tpl_'+s.bench]; E.hidden=!r.co.length||(goc&&!r.R.length); const th=$('#stThu'); if(E.hidden){ if(th&&E.nextElementSibling===th) th.after(E); cu=''; E.innerHTML=''; return; } if(E.previousElementSibling) $('#bdSide').prepend(E); /* đang có cảnh báo thì đứng đầu cột */ /* bài dựng sẵn không thiếu gì thì không chiếm chỗ */
  const D=r.co.map((x,i)=>i?lc(x):x), ds=D.slice(0,N).join(', ')+(D.length>N?' '+t('và {n} loại thiết bị khác',{n:D.length-N}):''), du=r.R.length-N;
  const h='<h3>'+esc(t('Kiểm tra trước khi chạy'))+'</h3><ul>'+li('ok','✓',t('Đã có: {x}.',{x:lc(ds)}))+(r.R.length?(het?r.R:r.R.slice(0,N)).map(x=>li('th','!',x[1])).join(''):li('ok','✓',t('Chưa thấy thiếu dây, nguồn hay cảm biến.')))+'</ul>'+(du>0?'<button type="button" class="btn sm" data-keep aria-expanded="'+het+'">'+esc(het?t('Thu gọn'):t('Xem thêm {n} cảnh báo',{n:du}))+'</button>':'');
  if(h!==cu){ cu=h; E.innerHTML=h; } }
E.addEventListener('click',e=>{ if(e.target.closest('button')){ het=!het; ve(); E.querySelector('button').focus({preventScroll:true}); } });
C.on('change',ve); let hen=0; $('#bdProps').addEventListener('input',()=>{ clearTimeout(hen); hen=setTimeout(ve,120); }); I18N.on(ve); new MutationObserver(ve).observe($('#labHome'),{childList:true});
return { xet:xet, ve:ve };
})();
