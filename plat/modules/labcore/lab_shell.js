/* ===== LabShell – lớp khung của bàn thí nghiệm (phiên bản 109): cột trái (Bài thí nghiệm / Thiết bị), khung thuộc tính, khung kết quả,
   thanh tiêu đề (Lưu, Xóa bàn, Kết thúc, Dừng), thẻ Mục tiêu – YCCĐ, mô phỏng hoàn chỉnh, vòng chạy tick, gắn bàn vào phân hệ (Thí nghiệm ảo, STEM).
   Đọc / đổi trạng thái qua LabCore, vẽ qua LabView. ---- */
const LabShell=(function(){
const C=LabCore, V=LabView, HOOK={};
let lp=null, simK=null, leftTab=store.get('bench.left','lib'), started=false, lastRun=0, stopT=0;
/* ---- khóa khi bài đã kết thúc ---- */
function lockUI(){ const d=C.isDone(); ['#bdProps','#bdOut'].forEach(sel=>{ const el=$(sel); if(!el) return; el.classList.toggle('bdlocked',d); if(d) el.querySelectorAll('button,input,select,textarea').forEach(x=>{ if(!x.closest('[data-keep]')) x.disabled=true; }); });
  const b=$('#bdDone'); if(b){ b.hidden=!C.canFinish(); const want=d?'Mở khóa để làm tiếp':'Kết thúc và xem đáp án'; if(b.dataset.vi!==want){ b.dataset.vi=want; b.textContent=want; } b.classList.toggle('pri',!d); b.setAttribute('aria-pressed',String(d)); }
  const n=$('#bdDoneNote'); if(n) n.hidden=!d; }
/* ---- kho dụng cụ ---- */
function catalog(){ const s=C.S(), d=C.def(C.cur), box=$('#bdCat'), q=($('#bdQ').value||'').trim().toLowerCase(); if(HOOK.catalog&&HOOK.catalog(box)) return; box.innerHTML='';
  d.cats.filter(ct=>!ct.bench||ct.bench===s.bench).forEach(ct=>{ const items=ct.items.filter(t=>(!window.LABFLOW||LABFLOW.allowed(s,t))&&(!q||C.T(t).n.toLowerCase().indexOf(q)>=0||(C.T(t).d||'').toLowerCase().indexOf(q)>=0)); if(!items.length) return;
    const g=document.createElement('details'); g.className='bcat'; g.open=!store.get('bench.closed.'+C.cur+'.'+ct.n,false); g.addEventListener('toggle',()=>store.set('bench.closed.'+C.cur+'.'+ct.n,!g.open));
    g.innerHTML='<summary>'+esc(ct.n)+'<span>'+items.length+'</span></summary>'; const list=document.createElement('div'); list.className='bitems';
    items.forEach(t=>{ const tp=C.T(t), b=document.createElement('button'); b.type='button'; b.className='bitem'+(tp.kind==='subst'?' subst':''); b.dataset.t=t; b.title=(tp.d||tp.n)+(tp.kind==='subst'?' (thả vào dụng cụ chứa)':''); b.appendChild(V.icon(t)); const sp=document.createElement('span'); sp.textContent=tp.n; b.appendChild(sp); if(tp.spec){ const sm=document.createElement('small'); sm.className='bspec'; sm.textContent=tp.spec; b.appendChild(sm); b.title+=' – '+tp.spec; } /* một dòng thông số GHĐ / ĐCNN */ list.appendChild(b); });
    g.appendChild(list); box.appendChild(g); }); }
function bindCatalog(){ const box=$('#bdCat'); let pd=null, ghost=null;
  box.addEventListener('pointerdown',e=>{ const b=e.target.closest('.bitem'); if(!b) return; pd={t:b.dataset.t,x:e.clientX,y:e.clientY,b:b}; });
  window.addEventListener('pointermove',e=>{ if(!pd) return; if(!ghost&&Math.hypot(e.clientX-pd.x,e.clientY-pd.y)>8){ ghost=document.createElement('div'); ghost.className='bghost'; ghost.appendChild(V.icon(pd.t)); const sp=document.createElement('span'); sp.textContent=C.T(pd.t).n; ghost.appendChild(sp); document.body.appendChild(ghost); }
    if(ghost){ e.preventDefault(); ghost.style.left=e.clientX+'px'; ghost.style.top=e.clientY+'px'; ghost.classList.toggle('ok',V.inside(e.clientX,e.clientY)); } },{passive:false});
  window.addEventListener('pointerup',e=>{ if(!pd) return; const t=pd.t; if(ghost){ ghost.remove(); ghost=null; if(V.inside(e.clientX,e.clientY)){ const p=V.lpos(e); C.drop(t,p[0],p[1],false); } }
    else if(Math.hypot(e.clientX-pd.x,e.clientY-pd.y)<=8) C.drop(t,null,null,true); pd=null; });
  box.addEventListener('keydown',e=>{ const b=e.target.closest('.bitem'); if(b&&(e.key==='Enter'||e.key===' ')){ e.preventDefault(); C.drop(b.dataset.t,null,null,true); } });
  $('#bdQ').addEventListener('input',catalog); }
/* ---- mục Phần mở rộng: đóng sẵn, nhớ trạng thái mở theo khóa khi khung được vẽ lại; mo = mở sẵn lần đầu ---- */
const MO={}; document.addEventListener('toggle',e=>{ const k=e.target.dataset&&e.target.dataset.mr; if(k&&e.target.isConnected) MO[k]=e.target.open; },true);
const moRong=(k,h,mo)=>'<details class="bmr" data-mr="'+esc(k)+'"'+((MO[k]==null?mo:MO[k])?' open':'')+'><summary>'+esc(I18N.t('Phần mở rộng'))+'</summary>'+h+'</details>';
/* ---- khung thuộc tính của thiết bị đang chọn ---- */
let saveT=0;
function props(){ const s=C.S(), box=$('#bdProps'), o=C.byId(s.sel);
  if(s.selW){ box.innerHTML='<h3>Dây nối</h3><p class="hint">Dây dẫn lý tưởng, điện trở bằng 0.</p><div class="row"><button class="btn sm" data-act="del">Xóa dây</button></div>'; return; }
  if(!o){ box.innerHTML='<h3>Thiết bị đang chọn</h3><p class="hint">Bấm vào một thiết bị trên bàn để xem và chỉnh thông số. '+(C.def(C.cur).tip||'')+'</p>'; return; }
  const tp=C.T(o.t); let h='<h3>'+esc(tp.n)+'</h3>'+(tp.d?'<p class="hint">'+esc(o.p.lop&&tp.dLop||tp.d)+'</p>':'');
  let hm='', doi=false; const goc=h; h=''; /* pr.mr(o): thông số nằm trong Phần mở rộng, mở sẵn khi khác giá trị gốc (bài đã lưu) */
  (tp.props||[]).forEach(pr=>{ if(pr.show&&!pr.show(o)) return; const v=o.p[pr.k], id='bp_'+pr.k, h0=h;
    if(pr.type==='range') h+='<div class="ctl"><label for="'+id+'">'+esc(pr.l)+'</label><input type="range" id="'+id+'" data-pk="'+pr.k+'" min="'+pr.min+'" max="'+pr.max+'" step="'+pr.step+'" value="'+v+'"><output>'+vn(+v,pr.dec==null?2:pr.dec)+(pr.u?' '+pr.u:'')+'</output></div>';
    else if(pr.type==='select') h+='<div class="row"><label class="lab" for="'+id+'">'+esc(pr.l)+'</label><select id="'+id+'" data-pk="'+pr.k+'">'+pr.o.map(x=>'<option value="'+esc(x[0])+'"'+(String(x[0])===String(v)?' selected':'')+'>'+esc(x[1])+'</option>').join('')+'</select></div>';
    else if(pr.type==='bool') h+='<label class="row lab" style="gap:6px"><input type="checkbox" id="'+id+'" data-pk="'+pr.k+'"'+(v?' checked':'')+'> '+esc(pr.l)+'</label>';
    if(pr.mr&&pr.mr(o)){ hm+=h.slice(h0.length); h=h0; if(String(v)!==String(tp.p[pr.k])) doi=true; } });
  h=goc+h+(hm?moRong('p.'+o.id,hm,doi):'');
  const acts=(tp.zoom&&window.LABZOOM?[['zoom','Đọc (cận cảnh)']]:[]).concat(tp.blueprint&&window.BLUEPRINT?[['plan','Bản vẽ kĩ thuật']]:[]).concat(C.run('actions',o,s)||[]).concat(tp.rot?[['rot','Xoay 90°']]:[]).concat([['del','Xóa khỏi bàn']]);
  h+='<div class="row">'+acts.map(a=>'<button class="btn sm'+(a[0]==='zoom'?' pri':'')+'" data-act="'+a[0]+'"'+(a[0]==='zoom'||a[0]==='plan'?' data-keep':'')+'>'+esc(a[1])+'</button>').join('')+'</div>'; box.innerHTML=h;
  $$('[data-pk]',box).forEach(el=>el.addEventListener(el.type==='range'?'input':'change',()=>{ const pr=tp.props.find(x=>x.k===el.dataset.pk), v=el.type==='checkbox'?el.checked:el.type==='range'?+el.value:(isFinite(+el.value)&&pr.num?+el.value:el.value);
    const ov=pr.o&&pr.o.find(x=>String(x[0])===String(v)), vs=el.type==='checkbox'?I18N.t(el.checked?'bật':'tắt'):ov?I18N.t(ov[1]):vn(+v,pr.dec==null?2:pr.dec)+(pr.u?' '+pr.u:'');
    C.setProp(o,pr,v,vs); if(el.type==='range') el.nextElementSibling.textContent=vn(+el.value,pr.dec==null?2:pr.dec)+(pr.u?' '+pr.u:'');
    if(el.type!=='range') C.change(); else { C.run('sim',s); V.draw(); panel(true); clearTimeout(saveT); saveT=setTimeout(C.save,300); } })); }
function bindProps(){ $('#bdProps').addEventListener('click',e=>{ const b=e.target.closest('[data-act]'); if(b&&b.dataset.act==='zoom'){ const o=C.byId(C.S().sel); if(o&&window.LABZOOM) LABZOOM.open(o); return; } if(b&&b.dataset.act==='plan'){ const o=C.byId(C.S().sel); if(o&&window.BLUEPRINT) BLUEPRINT.open(o); return; } /* đọc dụng cụ vẫn được khi bài đã kết thúc */
  if(!b||C.locked()) return; const o=C.byId(C.S().sel), a=b.dataset.act; if(a==='del'){ C.del(); return; } if(a==='rot'&&o){ C.rotate(o); return; } C.act(o,a,b.textContent.trim()); }); }
function panel(light){ const s=C.S(), el=$('#bdOut'); C.run('panel',s,el,light); if(!light) lockUI(); }
/* vẽ lại cả khung sau mỗi lần trạng thái đổi */
function render(){ props(); panel(); V.draw(); if(window.LABFLOW) try{ LABFLOW.render(); }catch(e){ PHS.err('labcore',e,'thanh Quy trình'); } }
C.on('change',render); C.on('toast',m=>toast(m)); C.on('sound',()=>{ if(window.ART) ART.click(); });
/* ---- chọn môn, mẫu ---- */
function open(k){ C.select(k); const d=C.def(k), s=C.S(), BL=C.benchList(); $('#bdBench').hidden=!d.benches; if(d.benches) seg($('#bdBench'),BL,s.bench,b=>{ C.setBench(b); exitSim(); catalog(); library(); updTitle(); C.change(); });
  library(); updTitle(); $('#bdOut').innerHTML=''; catalog(); C.change(true); }
function loadTpl(i){ const tpl=C.applyTpl(i); exitSim(); open(C.cur); toast(I18N.lang()==='en'?'Opened “'+I18N.t(tpl[0])+'”.':'Đã mở “'+tpl[0]+'”.'); toMain('#bdMain'); }
function toMain(sel){ try{ if(matchMedia('(max-width:760px)').matches) $(sel).scrollIntoView({behavior:'smooth',block:'start'}); }catch(e){} }
/* ---- thư viện "Bài thí nghiệm": mẫu lắp trên bàn + mô phỏng hoàn chỉnh + bài đã lưu ---- */
function library(){ const box=$('#bdLib'); if(!box||!C.cur) return; const d=C.def(C.cur), s=C.S(), q=leftTab==='lib'?($('#bdQ').value||'').trim().toLowerCase():'', E=C.libEntries().filter(e=>!q||e.n.toLowerCase().indexOf(q)>=0||(e.d||'').toLowerCase().indexOf(q)>=0);
  const curTitle=C.title();
  const item=e=>{ const act=e.k==='sim'?simK===e.id:(!simK&&e.n===curTitle&&(!d.benches||e.k==='saved'||e.g===s.bench)); return '<button type="button" class="litem k-'+(e.k==='sim'?'sim':e.k==='saved'?'saved':'bench')+'" data-lk="'+e.k+'" data-li="'+(e.k==='sim'?e.id:e.i)+'" aria-current="'+act+'"'+(e.d?' title="'+esc(e.d)+'"':'')+'>'+esc(e.n)+'<small>'+esc(e.sub)+'</small></button>'; };
  const groups=d.benches?d.benches.map(b=>[b[0],b[1]]):[['','Lắp trên bàn thí nghiệm'],['__sim','Mô phỏng hoàn chỉnh']];
  const saved=C.savedList().map((it,i)=>({k:'saved',i:i,n:it.n,subj:it.subj,sub:'Đã lưu'+(LUU_BAI.ngay(it.at)?' '+LUU_BAI.ngay(it.at):'')+(d.benches&&it.d&&it.d.bench?' · '+((d.benches.find(b=>b[0]===it.d.bench)||[0,''])[1]):'')})).filter(e=>e.subj===C.cur&&(!q||e.n.toLowerCase().indexOf(q)>=0));
  let h=''; if(saved.length) h+='<details class="lgrp" open><summary>Thí nghiệm đã lưu<span>'+saved.length+'</span></summary><div class="llist">'+saved.map(e=>'<div class="lb-li">'+item(e)+LUU_BAI.nut(e.i,e.n)+'</div>').join('')+'</div></details>';
  groups.forEach(g=>{ const L=E.filter(e=>e.g===g[0]); if(!L.length) return; const isCur=d.benches?g[0]===s.bench:false, op=q?true:d.benches?isCur:true; h+='<details class="lgrp'+(isCur?' cur':'')+'"'+(op?' open':'')+'><summary>'+esc(g[1])+'<span>'+L.length+'</span></summary><div class="llist">'+L.map(item).join('')+'</div></details>'; });
  if(!E.length&&!saved.length) h+='<p class="lnote">Không tìm thấy bài nào khớp.</p>';
  h+='<p class="lnote">Muốn tự lắp thí nghiệm? Mở tab <button type="button" data-golib="cat">Thiết bị</button> rồi kéo thiết bị vào bàn.</p>';
  box.innerHTML=h; if(HOOK.libDecor) try{ HOOK.libDecor(box,C.cur); }catch(e){ PHS.err('labcore',e,'trang trí thư viện'); } }
function setLeft(k){ leftTab=k; store.set('bench.left',k); $$('#bdLeft button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.k===k))); $('#bdLib').hidden=k!=='lib'; $('#bdCat').hidden=k!=='cat'; $('#bdQ').placeholder=k==='lib'?'Tìm bài thí nghiệm…':C.cur==='hoa'?'Tìm thiết bị, hóa chất…':'Tìm thiết bị…'; $('#bdQ').value=''; if(k==='cat'){ exitSim(); catalog(); } else library(); }
/* mô phỏng hoàn chỉnh thuộc module mophong (window.LAB); thiếu module đó thì thư viện chỉ còn bài lắp trên bàn */
function enterSim(k){ const sim=window.LAB&&window.LAB.SIMS.find(x=>x.k===k); if(!sim) return; simK=k; store.set('bench.simk.'+C.cur,k); if(lp) lp.stop(); $('#bdMain').hidden=true; $('#bdSide').hidden=true; $('#bdSim').hidden=false; $('#bdSimTitle').textContent=sim.n; $('#bdSimDesc').textContent=sim.d; ycShow($('#bdSimYC'),(window.LAB_YC||{})[k]); LAB.show(k,$('#simHost')); library(); toMain('#bdSim'); }
function exitSim(){ if(!simK) return; simK=null; store.set('bench.simk.'+C.cur,null); if(window.LAB) window.LAB.hide(); $('#bdMain').hidden=false; $('#bdSide').hidden=false; $('#bdSim').hidden=true; if(lp) lp.start(); requestAnimationFrame(()=>V.draw()); library(); }
/* ---- Mục tiêu và yêu cầu cần đạt (Chương trình GDPT 2018) của bài đang mở: môn khai báo bằng BENCH.yc(môn, {tên bài: {m, c, y}}) ---- */
/* tách cụm động từ của câu yêu cầu cần đạt (“Thực hiện thí nghiệm, đo được”) để in đậm trong giao diện mới */
function tachYC(x){ const m=/^(.{2,60}?\sđược(?: rằng)?:?)(?=\s)/.exec(x)||/^(Thực (?:hiện|hành)(?: thí nghiệm)?|Vận dụng)(?=\s)/.exec(x); return m?[m[1],x.slice(m[1].length).trim()]:['',x]; }
const verb=x=>{ const m=window.GD&&GD.on&&I18N.lang()!=='en'?tachYC(x):['',x]; return (m[0]?'<b>'+esc(m[0])+'</b> ':'')+esc(m[1]); };
/* Thí nghiệm ảo, giao diện mới: dòng đầu là Mục tiêu in đậm, dưới là yêu cầu cần đạt nguyên văn trong ngoặc kép như khung của Mô phỏng; “(KHTN 8)” ở cuối câu thành nhãn lớp đứng đầu câu */
const LOP=/\s*\((KHTN \d+|(?:Vật lí|Hóa học|Sinh học) \d+|Chuyên đề [\d.]+)\)\.?$/;
function ycNV(el,e,op){ const T=I18N.t, li=x=>{ const m=LOP.exec(x), t=String(T(m?x.slice(0,m.index):x)).replace(/([^.])\.$/,'$1').replace(/“/g,'‘').replace(/”/g,'’'); return '<li>'+(m?'<b>'+esc(T(m[1]))+'</b> ':'')+'“'+esc(t)+'”.</li>'; };
  el.hidden=false; el.classList.remove('byc-st'); el.classList.add('byc-nv'); el.innerHTML='<p class="byc-q" data-noi18n>'+esc(T('Mục tiêu'))+': '+esc(T(e.m))+'</p>'
   +'<details class="byc-d" data-noi18n'+(op?' open':'')+'><summary><b>'+esc(T('Yêu cầu cần đạt'))+'</b> · '+esc(T(e.c))+'</summary><ul>'+(e.y||[]).filter(Boolean).map(li).join('')+'</ul></details>';
  el.querySelector('details').addEventListener('toggle',ev=>store.set('bench.ycopen',ev.target.open)); }
function ycShow(el,e){ if(!el) return; if(!e){ el.hidden=true; el.innerHTML=''; return; } const op=e.k?store.get('stem.ycopen',true):store.get('bench.ycopen',true);
  if(window.GD&&GD.on&&C.cur!=='stem'&&el.id==='bdYC'){ ycNV(el,e,op); return; }
  el.classList.remove('byc-nv');
  /* e.k: các môn, kiến thức được dùng; e.x: ý mở rộng; e.yn: câu yêu cầu cần đạt tách sẵn nguồn, chủ đề (Thí nghiệm STEM). Bài không có các trường này thì khung như cũ.
     Khung STEM theo mẫu của Mô phỏng: tiêu đề kèm “môn lớp – chủ đề”, mỗi câu trong ngoặc kép; bài có nhiều nguồn thì ghi nguồn đầu câu. Mỗi phần một thẻ span để dịch riêng */
  const N=e.yn, sp=x=>'<span>'+esc(x)+'</span>', ng=N&&N.filter((a,i)=>N.findIndex(b=>b.s===a.s&&b.d===a.d)===i), nhieu=N&&new Set(N.map(a=>a.s)).size>1; el.classList.toggle('byc-st',!!N);
  const dau=N?'<b class="byc-k">'+esc(I18N.t('Yêu cầu cần đạt'))+'</b> <span class="byc-c">· '+ng.map(a=>sp(a.s)+' – '+sp(a.d)).join('; ')+'</span>':'<span class="byc-k">'+esc(I18N.t('Yêu cầu cần đạt'))+'</span><span class="byc-c">'+esc(e.c)+' · '+esc(I18N.t('Chương trình GDPT 2018'))+'</span>';
  const cau=N?N.map(a=>'<li>'+(nhieu?sp(a.s)+': ':'')+'“'+sp(a.c.replace(/\.$/,''))+'”.</li>'):(e.y||[]).filter(Boolean).map(x=>'<li>'+verb(x)+'</li>');
  el.hidden=false; el.innerHTML='<div class="byc-m"><span class="byc-k">'+esc(I18N.t(e.mk||'Mục tiêu'))+'</span><span>'+esc(e.m)+'</span></div>'
   +(e.k?'<div class="byc-kt"><span class="byc-k">'+esc(I18N.t('Kiến thức'))+'</span><div>'+e.k.map(a=>'<span class="byc-mon"><i style="background:'+a[2]+'">'+esc(a[0])+'</i> <span>'+esc(a[1])+'</span></span>').join('')+'</div></div>':'')
   +'<details class="byc-d"'+(op?' open':'')+'><summary>'+dau+'</summary><ul>'+cau.join('')+'</ul>'+(e.x?'<p class="byc-x"><span class="byc-k">'+esc(I18N.t('Mở rộng'))+'</span> <span>'+esc(e.x)+'</span> <em>'+esc(I18N.t('Phần này không bắt buộc.'))+'</em></p>':'')+'</details>';
  const d=el.querySelector('details'); if(!e.k){ d.addEventListener('toggle',ev=>store.set('bench.ycopen',ev.target.open)); return; }
  /* khung STEM có nhiều nội dung: người dùng chưa chọn mở hay thu gọn thì chỉ mở khi cả khung và bàn vừa một màn hình, bàn bắt đầu ở nửa trên (phía trên khung là phần đầu trang: ít nhất 140 px, iPad cầm dọc cao hơn) */
  d.firstChild.addEventListener('click',()=>store.set('stem.ycopen',!d.open));
  let n=0; const vua=()=>{ if(!d.isConnected) return; const c=$('#bdCv').getBoundingClientRect(), t=el.getBoundingClientRect().top, y=Math.max(140,t+scrollY)-t; if(!c.height){ if(n++<120) requestAnimationFrame(vua); return; } d.open=c.bottom+y<=innerHeight&&c.top+y<=innerHeight/2; };
  if(store.get('stem.ycopen',null)==null) requestAnimationFrame(vua); }
/* ---- Dừng / Tiếp tục: hiện khi bàn đang có quá trình chạy theo thời gian; bàn nào đã có nút Dừng riêng thì không hiện thêm ---- */
const START_RE=/^(Bắt đầu|Thả|Chạy|Mở khóa nhỏ liên tục|Bật|Quét|Đếm trong|Trộn và bắt đầu|Theo dõi|Cấy|Kéo ra|Nhúng vào dung môi|Mô phỏng|Huấn luyện|Ủ ở|Start|Release|Run|Turn on|Sweep|Count for|Mix and start|Follow|Incubate)/;
function ownStop(){ return [...document.querySelectorAll('#bdProps button,#bdOut button')].some(b=>b.offsetParent&&/^(Dừng|Stop)/.test(b.textContent.trim())); }
function stopUI(){ const now=performance.now(); if(now-stopT<200) return; stopT=now; const b=$('#bdStop'); if(!b) return;
  const show=C.halted||(now-lastRun<700&&!ownStop()); b.hidden=!show; if(!show) return;
  const want=C.halted?I18N.t('Tiếp tục'):I18N.t('Dừng'); if(b.textContent!==want) b.textContent=want; b.classList.toggle('pri',C.halted); b.setAttribute('aria-pressed',String(C.halted)); $('#bdHalted').hidden=!C.halted; }
function setHalt(v){ C.halt(v); stopT=0; stopUI(); if(!C.halted) lastRun=performance.now(); }
function updTitle(){ const s=C.S(), d=C.def(C.cur); if(!s) return; const t=C.title(); $('#bdTitle').textContent=t||'Thí nghiệm tự lắp'; const n=d.giuBan?s.x['tpl_'+s.bench]:t; /* STEM: theo bài gốc, không theo tên người dùng đặt */ if(!HOOK.yc||!HOOK.yc($('#bdYC'),n)) ycShow($('#bdYC'),n&&C.ycOf(C.cur,n)); if(HOOK.title) try{ HOOK.title(C.cur,t||null); }catch(e){ PHS.err('labcore',e,'tiêu đề bài'); } $('#bdKind').textContent=d.benches?'Bàn '+lc((d.benches.find(b=>b[0]===s.bench)||[0,''])[1]):'Bàn thí nghiệm'; }
function bindTop(){
  seg($('#bdLeft'),[['lib','Bài thí nghiệm'],['cat','Thiết bị']],leftTab,setLeft);
  $('#bdLib').addEventListener('click',e=>{ const g=e.target.closest('[data-golib]'); if(g){ setLeft(g.dataset.golib); return; } const b=e.target.closest('[data-lk]'); if(!b) return; const k=b.dataset.lk, i=b.dataset.li;
    if(k==='tpl') loadTpl(i); else if(k==='sim') enterSim(i); else { const it=C.loadSaved(i); if(!it) return; exitSim(); open(it.subj); $('#bdName').value=it.n; } });
  $('#bdBack').addEventListener('click',exitSim);
  $('#bdStop').addEventListener('click',()=>setHalt(!C.halted));
  $('#bdDone').addEventListener('click',()=>C.setDone(!C.isDone()));
  ['#bdProps','#bdOut'].forEach(sel=>$(sel).addEventListener('click',e=>{ const b=e.target.closest('button'); if(C.halted&&b&&START_RE.test(b.textContent.trim())) setHalt(false);
    if(b&&sel==='#bdOut'&&!b.disabled&&!b.closest('.nb,[data-keep]')) C.FL(C.S(),{k:'btn',id:b.id||'',l:b.textContent.trim().slice(0,80)}); /* nhật kí: nút thao tác trong khung kết quả */ },true));
  $('#bdQ').addEventListener('input',()=>{ if(leftTab==='lib') library(); });
  $('#bdClear').addEventListener('click',e=>{ const b=e.currentTarget; if(b.dataset.sure!=='1'){ b.dataset.sure='1'; b.textContent='Bấm lần nữa để xóa'; setTimeout(()=>{ b.dataset.sure=''; b.textContent='Xóa bàn'; },2500); return; } b.dataset.sure=''; b.textContent='Xóa bàn'; C.clearBench(); library(); updTitle(); });
  $('#bdSave').addEventListener('click',PHS.guard('labcore',()=>LUU_BAI.luu(),'lưu bài')); LUU_BAI.on(()=>{ library(); updTitle(); });
  document.addEventListener('keydown',e=>{ if((curView!=='thi-nghiem'&&curView!=='stem')||!C.cur||$('#bdWrap').hidden) return; const tg=e.target; if(tg&&/INPUT|TEXTAREA|SELECT/.test(tg.tagName)) return; if(e.key==='Delete'||e.key==='Backspace'){ e.preventDefault(); C.del(); } if(e.key==='r'||e.key==='R'){ const o=C.byId(C.S().sel); if(o&&C.T(o.t).rot) C.rotate(o); } });
}
/* không còn môn nào (các module môn lỗi): chỉ báo ở Thí nghiệm ảo, giữ nguyên giao diện bàn để STEM vẫn gắn vào được */
function noSubj(){ const w=$('#bdWrap'); w.hidden=true; $('#bdBench').hidden=true; if(!$('#bdNone')) w.insertAdjacentHTML('beforebegin','<p class="msg bad" id="bdNone" role="alert">Các bàn thí nghiệm Vật lý, Hóa học, Sinh học, Toán đang gặp lỗi và tạm thời không dùng được. Thí nghiệm STEM và các phân hệ khác vẫn hoạt động bình thường.</p>'); }
function start(){ const none=!C.subjects().length;
  if(!started){ started=true; V.bind($('#bdCv'),{select:()=>{ props(); panel(); V.draw(); },light:()=>panel(true)}); bindCatalog(); bindProps(); bindTop();
    lp=loop(dt=>{ const r=C.tick(dt); if(r==='skip') return; if(r==='ran'){ lastRun=performance.now(); V.draw(); panel(true); } stopUI(); },'labcore');
    if(!none){ const SUBJ=C.subjects(); if(!SUBJ.some(x=>x[0]===store.get('bench.subj','ly'))) store.set('bench.subj',SUBJ[0][0]); if($('#bdSubj')) seg($('#bdSubj'),SUBJ,store.get('bench.subj','ly'),k=>{ store.set('bench.subj',k); exitSim(); open(k); });
      open(store.get('bench.subj','ly')); setLeft(leftTab); const sk=store.get('bench.simk.'+C.cur,null); if(sk&&window.LAB&&C.keep({k:'sim',id:sk})){ enterSim(sk); return; } } }
  else if(C.cur) C.change(true); /* khung kết quả có thể đã dựng lúc phân hệ ẩn: dựng lại theo kích thước thật */
  if(none&&curView==='thi-nghiem'){ noSubj(); return; }
  if(simK&&window.LAB){ window.LAB.show(simK,$('#simHost')); } else lp.start(); }
function stop(){ if(lp) lp.stop(); }
/* chỗ gắn mặc định khi không phân hệ nào giữ bàn: Thí nghiệm ảo (#tnaHost) nếu có, không thì ô ẩn #labHome của lõi */
const home=()=>$('#tnaHost')||$('#labHome');
function mount(host,k){ const b=$('#bdBench'), w=$('#bdWrap'); if(b.parentNode!==host){ host.appendChild(b); host.appendChild(w); } w.hidden=false; if(!started) start(); if(simK){ const kp=simK, kc=C.cur; exitSim(); store.set('bench.simk.'+kc,kp); } if(C.cur!==k) open(k); else { catalog(); library(); updTitle(); C.change(true); } lp.start(); requestAnimationFrame(()=>V.draw()); }
function unmount(){ const h=home(); if(!h) return; const b=$('#bdBench'), w=$('#bdWrap'); if(b.parentNode!==h){ h.appendChild(b); h.appendChild(w); }
  if(C.cur==='stem'){ const L=C.subjects(), j=store.get('bench.subj','ly'), k=L.some(x=>x[0]===j)?j:L.length?L[0][0]:null; if(k) open(k); } }
/* mở một bài theo môn, loại ('tpl' mẫu trên bàn | 'sim' mô phỏng hoàn chỉnh) và tên mẫu hoặc khóa LAB (STEM dùng để mở bài ở Thí nghiệm ảo) */
function openTpl(k,t,n){ if(!C.def(k)) return false; if(t==='sim'){ if(!window.LAB||!window.LAB.SIMS.some(x=>x.k===n)) return false; if(C.cur!==k){ exitSim(); open(k); } enterSim(n); return true; }
  n=C.tenMoi(k,n); const i=(C.def(k).templates||[]).findIndex(x=>x[0]===n); if(i<0) return false; if(C.cur!==k){ exitSim(); open(k); } loadTpl(i); return true; }
function refresh(){ if(!C.cur) return; catalog(); library(); updTitle(); C.change(true); }
function gotoBench(b){ if(!C.S()) return; C.setBench(b); open(C.cur); }
if(window.HSX) HSX.add('#bdBench');
return { moRong:moRong, start:start, stop:stop, mount:mount, unmount:unmount, open:open, openTpl:openTpl, loadTpl:loadTpl, refresh:refresh, gotoBench:gotoBench, library:library, catalog:catalog,
  setLeft:setLeft, enterSim:enterSim, exitSim:exitSim, simK:()=>simK, setHalt:setHalt, updTitle:updTitle, render:render, tachYC:tachYC, hook:(n,f)=>{ HOOK[n]=f; } };
})();
window.LabShell=LabShell;
