/* ===== Phân hệ Mô phỏng (#mo-phong), giai đoạn 1 =====
   Danh mục ở catalog.js (window.MP_CAT). Các mục chạy bằng khung bàn cũ: BENCH.mount(#mpHost, môn, 'mp') chuyển bàn của Thí nghiệm ảo sang đây ở chế độ Mô phỏng
   (trạng thái bàn, bài đã lưu riêng: store 'bench.mp.<môn>', 'mophong.saved'); cột trái của bàn vẽ danh mục này qua BENCH.hook('lib').
   Không gọi db, không có chức năng giáo viên. Khi PHS_FLAGS.mophong_toanpad / mophong_casio tắt thì không có nút sang ToánPad, Giả lập máy tính. */
(function(){
const CAT=window.MP_CAT, ITEMS=CAT.items;
const SUBJ=[['khtn','KHTN'],['ly','Vật lí'],['hoa','Hóa học'],['sinh','Sinh học'],['toan','Toán']], SCI=['ly','hoa','sinh'];
const SN={ly:'Vật lí',hoa:'Hóa học',sinh:'Sinh học',toan:'Toán'};

/* ---- đăng ký với khung bàn: Thí nghiệm ảo thôi hiện các mục này, môn Toán chuyển hẳn sang ---- */
const MPS={toan:'*'}; ITEMS.forEach(it=>{ if(it.s==='toan'||it.t==='new') return; const m=MPS[it.s]=MPS[it.s]||{tpl:[],sim:[]}; (it.t==='sim'?m.sim:m.tpl).push(it.n); });
BENCH.mp(MPS);

/* ---- chuyển dữ liệu cũ một lần: bàn đang mở và bài đã lưu thuộc mục đã chuyển → khóa của Mô phỏng ---- */
function mv(a,b){ try{ const v=localStorage.getItem('phs.'+a); if(v==null) return; if(localStorage.getItem('phs.'+b)==null) localStorage.setItem('phs.'+b,v); localStorage.removeItem('phs.'+a); }catch(e){} }
function migrateSaves(){ if(store.get('mophong.migrated',0)) return null; const rep={moved:0,missing:0};
  try{
    ['ly','hoa','sinh','toan'].forEach(k=>{ const sv=store.get('bench.'+k,null), t=sv&&sv.x&&sv.x['title_'+(sv.bench||'')];
      if(sv&&(k==='toan'||(t&&BENCH.isMP(k,{k:'tpl',n:t})))) mv('bench.'+k,'bench.mp.'+k);
      const sk=store.get('bench.simk.'+k,null); if(sk&&BENCH.isMP(k,{k:'sim',id:sk})) mv('bench.simk.'+k,'bench.mp.simk.'+k); });
    if(store.get('bench.subj',null)==='toan') store.set('bench.subj','ly');
    const all=store.get('bench.saved',[]); if(Array.isArray(all)){ const keepL=[], moveL=[]; all.forEach(it=>(it&&it.subj==='toan'?moveL:keepL).push(it));
      if(moveL.length){ const T=(BENCH.def('toan')||{}).T||{}; moveL.forEach(it=>{ rep.missing+=((it.d&&it.d.items)||[]).filter(o=>!o||!T[o.t]).length; });
        store.set('mophong.saved',moveL.concat(store.get('mophong.saved',[])).slice(0,40)); store.set('bench.saved',keepL); rep.moved=moveL.length; } }
  }catch(e){ PHS.err('mophonghientuong',e,'chuyển dữ liệu cũ'); }
  store.set('mophong.migrated',1); return rep; }
const MIG=migrateSaves();

/* ---- nhãn lớp: lấy ở yêu cầu cần đạt của bài (phần trước “ – ”), mục đã sửa nhãn theo chương trình thì dùng nhãn trong danh mục ---- */
function ycOf(it){ if(it.t==='new') return it.yc||null; return it.t==='sim'?(window.LAB_YC||{})[it.n]:BENCH.ycOf(it.s,it.n); }
function lop(it){ if(it.lop) return it.lop; const y=ycOf(it); return y&&y.c?String(y.c).split(' – ')[0]:SN[it.s]; }
function grades(it){ return (lop(it).match(/\b(1[0-2]|[6-9])\b/g)||[]).map(Number); }
function nameOf(it){ if(it.t!=='sim') return it.n; const x=window.LAB&&window.LAB.SIMS.find(z=>z.k===it.n); return x?x.n:it.n; }
function avail(it){ if(it.t==='new') return !!(window.MPS2&&MPS2.has(it.id)); const d=BENCH.def(it.s); if(!d) return false; return it.t==='sim'?!!(window.LAB&&window.LAB.SIMS.some(x=>x.k===it.n)):(d.templates||[]).some(x=>x[0]===it.n); }
function inF(it,f){ return f==='khtn'?SCI.indexOf(it.s)>=0&&grades(it).some(g=>g<=9):it.s===f; }
const F=()=>{ const f=store.get('mophong.subj','ly'); return SUBJ.some(x=>x[0]===f)?f:'ly'; };

/* ---- cột trái: danh mục theo môn đang chọn, nhóm theo chủ đề (KHTN nhóm theo môn), bài đã lưu ở đầu ---- */
function render(box,q,info){ const f=F(), T=I18N.t;
  const match=it=>!q||nameOf(it).toLowerCase().indexOf(q)>=0||T(nameOf(it)).toLowerCase().indexOf(q)>=0||lop(it).toLowerCase().indexOf(q)>=0;
  const L=ITEMS.filter(it=>inF(it,f)&&avail(it)&&match(it));
  const V2=it=>!!(window.MPS2&&MPS2.has(it.id)); const act=it=>info.v2?info.v2===it.id:(info.cur===it.s&&(it.t==='sim'?info.simK===it.n:!info.simK&&info.title===it.n));
  const btn=it=>{ const y=ycOf(it); return '<button type="button" class="litem k-sim" data-lk="mp" data-s="'+it.s+'" data-t="'+it.t+'" data-n="'+esc(it.n)+'" data-id="'+it.id+'"'+(V2(it)?' data-v2="1"':'')+' aria-current="'+act(it)+'"'+(y&&y.m?' title="'+esc(y.m)+'"':'')+'>'+esc(nameOf(it))
    +'<small>'+esc(lop(it))+'</small><span class="mpbadges">'+(V2(it)?'':'<span class="mpb conv">'+esc(T('Đang chuyển đổi'))+'</span>')+(it.fit==='mo_rong'?'<span class="mpb ext">'+esc(T('Mở rộng'))+'</span>':'')+'</span></button>'; };
  const saved=store.get('mophong.saved',[]).map((it,i)=>({it:it,i:i})).filter(x=>x.it&&(f==='khtn'?SCI.indexOf(x.it.subj)>=0:x.it.subj===f)&&(!q||String(x.it.n).toLowerCase().indexOf(q)>=0));
  let h='';
  if(saved.length) h+='<details class="lgrp" open><summary>'+esc(T('Mô phỏng đã lưu'))+'<span>'+saved.length+'</span></summary><div class="llist">'+saved.map(x=>'<button type="button" class="litem k-saved" data-lk="saved" data-li="'+x.i+'"'+(x.it.v2?' data-v2="1"':'')+' aria-current="false">'+esc(x.it.n)+'<small>'+esc(T('Đã lưu'))+' · '+esc(T(SN[x.it.subj]||''))+'</small></button>').join('')+'</div></details>';
  const groups=f==='khtn'?SCI.map(k=>[k,SN[k],it=>it.s===k]):(CAT.groups[f]||[]).map(g=>[g[0],g[1],it=>it.g===g[0]]);
  groups.forEach(g=>{ const M=L.filter(g[2]); if(!M.length) return; const cur=M.some(act); h+='<details class="lgrp'+(cur?' cur':'')+'" open><summary>'+esc(g[1])+'<span>'+M.length+'</span></summary><div class="llist">'+M.map(btn).join('')+'</div></details>'; });
  if(!L.length&&!saved.length) h+='<p class="lnote">'+esc(T('Không tìm thấy mô phỏng nào khớp.'))+'</p>';
  if(f==='khtn') h+='<p class="lnote">'+esc(T('Lớp 6–9 của Vật lí, Hóa học, Sinh học.'))+'</p>';
  box.innerHTML=h; if(info.cur) store.set('mophong.cur',info.cur); }
BENCH.hook('lib',render);

/* ---- mở một mục: chọn môn phù hợp, gắn bàn nếu chưa gắn ---- */
function first(f){ return ITEMS.find(it=>inF(it,f)&&avail(it)); }
function markSeg(){ const f=F(); Array.from(document.querySelectorAll('#mpSubj button')).forEach(b=>b.setAttribute('aria-selected',String(b.dataset.k===f))); }
function openItem(it,cfg){ if(!it) return false; if(!inF(it,F())){ store.set('mophong.subj',it.s); markSeg(); } if(window.MPS2&&MPS2.has(it.id)) return MPS2.open(it,cfg); if(window.MPS2&&MPS2.cur) MPS2.close(); store.set('mophong.last',null); const host=$('#mpHost'); if(!$('#bdWrap',host)||BENCH.mode!=='mp') BENCH.mount(host,it.s,'mp'); return BENCH.openMP(it.s,it.t,it.n); }
function setF(f){ store.set('mophong.subj',f); if(window.MPS2&&MPS2.cur){ const it=ITEMS.find(x=>x.id===MPS2.cur); if(it&&inF(it,f)){ const b=$('#mp2Lib'); if(b) render(b,'',{v2:it.id}); return; } openItem(first(f)); return; } const c=BENCH.cur; if(BENCH.mode==='mp'&&(f==='khtn'?SCI.indexOf(c)>=0:c===f)){ BENCH.library(); return; } openItem(first(f)); }
let wired=false;
function show(){ const f=F();
  if(!wired){ wired=true; seg($('#mpSubj'),SUBJ,f,setF);
    if(MIG&&MIG.moved) setTimeout(()=>toast(I18N.t('Đã chuyển {n} bài đã lưu của bàn Toán sang phân hệ Mô phỏng.',{n:MIG.moved})+(MIG.missing?' '+I18N.t('Có {m} thiết bị không còn trong bàn mới; các thiết bị này không hiện khi mở bài.',{m:MIG.missing}):'')),400); }
  if(window.MPS2){ if(MPS2.cur&&$('#mp2')){ MPS2.resume(); return; } const lt=store.get('mophong.last',null), it2=lt&&ITEMS.find(x=>x.id===lt.id); if(it2&&MPS2.has(it2.id)&&inF(it2,f)){ MPS2.open(it2); return; } }
  { const fi=first(f); if(window.MPS2&&fi&&MPS2.has(fi.id)){ openItem(fi); return; } }
  const c=store.get('mophong.cur',null), k=c&&(f==='khtn'?SCI.indexOf(c)>=0:c===f)?c:(first(f)||{}).s;
  if(!k){ $('#mpHost').innerHTML='<p class="msg bad" role="alert">'+esc(I18N.t('Không tìm thấy mô phỏng nào khớp.'))+'</p>'; return; }
  BENCH.mount($('#mpHost'),k,'mp');
  const sk=store.get('bench.mp.simk.'+k,null), d=BENCH.def(k), s=BENCH.S(), t=s&&s.x['title_'+(d.benches?s.bench:'')];
  if(sk&&BENCH.isMP(k,{k:'sim',id:sk})) BENCH.enterSim(sk);
  else if(!t||!BENCH.isMP(k,{k:'tpl',n:t})){ const it=ITEMS.find(x=>x.s===k&&avail(x)&&inF(x,f)); if(it) BENCH.openMP(it.s,it.t,it.n); } }
ONSHOW['mo-phong']=()=>{ show(); };
ONHIDE['mo-phong']=()=>{ BENCH.stop(); if(window.LAB) window.LAB.hide(); if(window.MPS2) MPS2.pause(); };
/* ---- mục đã viết lại (MPS2) và mục đã lưu của khung mới: bấm ở danh mục của bàn cũ hoặc của khung mới đều mở khung mới ---- */
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('#v-mo-phong .litem'); if(!b) return; const inNew=!!b.closest('#mp2Lib');
  if(b.dataset.lk==='saved'){ const L=store.get('mophong.saved',[]), sv=L[+b.dataset.li]; if(sv&&sv.v2){ e.preventDefault(); e.stopImmediatePropagation(); const it=ITEMS.find(x=>x.id===sv.id); if(it) openItem(it,sv.cfg); return; } if(inNew){ e.preventDefault(); e.stopImmediatePropagation(); const s0=sv&&ITEMS.find(x=>x.s===sv.subj); if(window.MPS2) MPS2.close(); BENCH.mount($('#mpHost'),(sv&&sv.subj)||'ly','mp'); setTimeout(()=>{ const bb=document.querySelector('#v-mo-phong #bdLib [data-lk="saved"][data-li="'+b.dataset.li+'"]'); if(bb) bb.click(); },30); } return; }
  if(b.dataset.v2||inNew){ e.preventDefault(); e.stopImmediatePropagation(); const it=ITEMS.find(x=>x.id===b.dataset.id); if(it) openItem(it); } },true);

/* ---- bí danh: hình chụp NoteMath cũ (Thí nghiệm ảo) và mới (Mô phỏng) mở lại đúng mục ---- */
function find(src){ if(src&&src.id){ const hit=ITEMS.find(it=>it.id===src.id); if(hit) return hit; } if(!src||!src.title) return null; const ti=String(src.title).trim();
  return ITEMS.find(it=>(!src.subj||src.subj===it.s)&&(it.t==='sim'?!!src.sim||src.app==='mophong':!src.sim)&&[it.n,nameOf(it),I18N.t(nameOf(it))].concat(it.aliases||[]).indexOf(ti)>=0)||null; }
function reopen(src){ const it=find(src); if(!it) return false; const f=F(); if(!inF(it,f)) store.set('mophong.subj',it.s);
  location.hash='mo-phong'; setTimeout(()=>{ try{ if(curView!=='mo-phong') return; markSeg(); openItem(it,src.cfg); }catch(e){ PHS.err('mophonghientuong',e,'mở lại từ NoteMath'); } },350); return true; }
window.MOPHONG={ycOf:ycOf, items:ITEMS, find:find, reopen:reopen, open:id=>{ const it=ITEMS.find(x=>x.id===id); if(!it) return false; location.hash='mo-phong'; setTimeout(()=>openItem(it),200); return true; }, lop:lop, grades:grades, migrateSaves:migrateSaves, renderLib:render, title:nameOf, openItem:openItem};
})();
