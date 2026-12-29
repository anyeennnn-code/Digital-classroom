/* ===== Phân hệ Mô phỏng (#mo-phong) =====
   Danh mục ở catalog.js (window.MP_CAT); mọi mục chạy trên khung MPS2 (shell.js). Từ phiên bản 109 không còn mở bàn thí nghiệm cũ:
   bài đã lưu kiểu cũ (bố trí thiết bị trên bàn, store 'mophong.saved' không có v2) được chuyển một lần sang dạng {v2, id, cfg} (convertOld).
   Lõi bàn thí nghiệm (BENCH, module labcore) là tùy chọn: có thì báo cho Thí nghiệm ảo bỏ các mục đã chuyển và lấy yêu cầu cần đạt của mẫu cũ.
   Không gọi db, không có chức năng giáo viên. Nút sang ToánPad, Giả lập máy tính (lien_ket.js, shell.js) chỉ có khi PHS_FLAGS.mophong_toanpad / mophong_casio bật. */
(function(){
const CAT=window.MP_CAT, ITEMS=CAT.items;
const SUBJ=[['khtn','KHTN'],['ly','Vật lí'],['hoa','Hóa học'],['sinh','Sinh học'],['toan','Toán']], SCI=['ly','hoa','sinh'];
const SN={khtn:'KHTN',ly:'Vật lí',hoa:'Hóa học',sinh:'Sinh học',toan:'Toán'};

/* tách bài theo lớp (tach_lop.js): KHTN là môn riêng; mon0 là môn trước khi có KHTN – bài đã lưu, hình chụp NoteMath và Thí nghiệm ảo dùng môn này */
const KH=!!CAT.groups.khtn, mon0=it=>it.s0||it.s;

/* ---- đăng ký với khung bàn: Thí nghiệm ảo thôi hiện các mục này, môn Toán chuyển hẳn sang ---- */
const MPS={toan:'*'}; ITEMS.forEach(it=>{ const s=mon0(it); if(s==='toan'||it.t==='new') return; const m=MPS[s]=MPS[s]||{tpl:[],sim:[]}; (it.t==='sim'?m.sim:m.tpl).push(it.n); });
/* BENCH là const của module labcore: lỗi khi nạp thì tên vẫn tồn tại nhưng chưa khởi tạo, nên đọc trong try */
const BK=(()=>{ try{ return BENCH; }catch(e){ return null; } })(), HASB=!!BK;
if(HASB) BK.mp(MPS);

/* ---- chuyển dữ liệu cũ một lần: bàn đang mở và bài đã lưu thuộc mục đã chuyển → khóa của Mô phỏng ---- */
function mv(a,b){ try{ const v=localStorage.getItem('phs.'+a); if(v==null) return; if(localStorage.getItem('phs.'+b)==null) localStorage.setItem('phs.'+b,v); localStorage.removeItem('phs.'+a); }catch(e){} }
function migrateSaves(){ if(store.get('mophong.migrated',0)||!HASB) return null; const rep={moved:0,missing:0};
  try{
    ['ly','hoa','sinh','toan'].forEach(k=>{ const sv=store.get('bench.'+k,null), t=sv&&sv.x&&sv.x['title_'+(sv.bench||'')];
      if(sv&&(k==='toan'||(t&&BK.isMP(k,{k:'tpl',n:t})))) mv('bench.'+k,'bench.mp.'+k);
      const sk=store.get('bench.simk.'+k,null); if(sk&&BK.isMP(k,{k:'sim',id:sk})) mv('bench.simk.'+k,'bench.mp.simk.'+k); });
    if(store.get('bench.subj',null)==='toan') store.set('bench.subj','ly');
    const all=store.get('bench.saved',[]); if(Array.isArray(all)){ const keepL=[], moveL=[]; all.forEach(it=>(it&&it.subj==='toan'?moveL:keepL).push(it));
      if(moveL.length){ const T=(BK.def('toan')||{}).T||{}; moveL.forEach(it=>{ rep.missing+=((it.d&&it.d.items)||[]).filter(o=>!o||!T[o.t]).length; });
        store.set('mophong.saved',moveL.concat(store.get('mophong.saved',[])).slice(0,40)); store.set('bench.saved',keepL); rep.moved=moveL.length; } }
  }catch(e){ PHS.err('mophonghientuong',e,'chuyển dữ liệu cũ'); }
  store.set('mophong.migrated',1); return rep; }
const MIG=migrateSaves();

/* ---- bài đã lưu kiểu cũ (bàn thí nghiệm) → dạng mới của khung MPS2, chạy một lần (cờ mophong.v2conv) ----
   Tìm mục theo tên mẫu đã mở trên bàn (x['title_<bàn>'] hoặc x['tpl_<bàn>']); không thấy thì lấy mục đầu tiên của nhóm cùng tên bàn, rồi của môn.
   Thông số: tham số của mục mới trùng tên với thông số của một thiết bị trên bàn cũ (trong khoảng min…max) thì lấy giá trị đó, còn lại để mặc định. */
function oldTitle(d){ const x=(d&&d.x)||{}, b=d&&d.bench||''; return x['tpl_'+b]||x['title_'+b]||x.tpl_||x.title_||null; }
function convertOne(sv){ const d=sv.d||{}, t=oldTitle(d), subj=sv.subj;
  const has=it=>!!(window.MPS2&&MPS2.has(it.id));
  const it=(t&&ITEMS.find(x=>mon0(x)===subj&&x.n===t&&has(x)))||ITEMS.find(x=>mon0(x)===subj&&x.n===sv.n&&has(x))||ITEMS.find(x=>x.s===subj&&x.g===d.bench&&has(x))||ITEMS.find(x=>mon0(x)===subj&&has(x));
  if(!it) return null; const sim=MPS2.REG[it.id], P={};
  (d.items||[]).forEach(o=>{ const op=(o&&o.p)||{}; (sim.params||[]).forEach(pr=>{ const v=op[pr.k]; if(P[pr.k]==null&&typeof v==='number'&&isFinite(v)&&(pr.min==null||v>=pr.min)&&(pr.max==null||v<=pr.max)) P[pr.k]=v; }); });
  return {v2:1, id:it.id, subj:mon0(it), n:sv.n, at:sv.at||Date.now(), cfg:Object.keys(P).length?{p:P}:null, conv:{from:t||null, exact:!!(t&&it.n===t)}}; }
function convertOld(){ if(store.get('mophong.v2conv',0)) return null; const rep={n:0,exact:0,lost:0};
  try{ const L=store.get('mophong.saved',[]); if(Array.isArray(L)){ const out=[];
      L.forEach(sv=>{ if(!sv) return; if(sv.v2){ out.push(sv); return; } const c=convertOne(sv); if(c){ out.push(c); rep.n++; if(c.conv.exact) rep.exact++; } else rep.lost++; });
      if(rep.n||rep.lost) store.set('mophong.saved',out); }
    /* bàn đang mở của chế độ Mô phỏng cũ: không còn dùng */
    ['ly','hoa','sinh','toan'].forEach(k=>{ try{ localStorage.removeItem('phs.bench.mp.'+k); localStorage.removeItem('phs.bench.mp.simk.'+k); }catch(e){} });
  }catch(e){ PHS.err('mophonghientuong',e,'chuyển bài đã lưu kiểu cũ'); }
  store.set('mophong.v2conv',1); return rep; }
const CONV=convertOld();

/* ---- nhãn lớp: lấy ở yêu cầu cần đạt của bài (phần trước “ – ”), mục đã sửa nhãn theo chương trình thì dùng nhãn trong danh mục ---- */
function ycOf(it){ const c=window.MP_YC&&MP_YC[it.id]; /* câu nguyên văn của chương trình, tệp riêng yc_ct.js; yc.js của các môn dùng chung với Thí nghiệm ảo nên không sửa ở đó */
  if(c) return {c:c.c, k:c.k, gan:c.gan, y:c.k.map(x=>(x[0]?x[0]+': ':'')+x[1])};
  if(it.t==='new') return it.yc||null; return it.t==='sim'?(window.LAB_YC||{})[it.n]:HASB?BK.ycOf(it.s,it.n):null; }
function lop(it){ if(it.lop) return it.lop; const y=ycOf(it); return y&&y.c?String(y.c).split(' – ')[0]:SN[it.s]; }
function grades(it){ return (lop(it).match(/\b(1[0-2]|[6-9])\b/g)||[]).map(Number); }
function nameOf(it){ if(it.ten) return it.ten; if(it.t!=='sim') return it.n; const x=window.LAB&&window.LAB.SIMS.find(z=>z.k===it.n); return x?x.n:it.n; }
function tenCu(it){ if(it.cu) return it.cu; const x=it.t==='sim'&&window.LAB&&window.LAB.SIMS.find(z=>z.k===it.n); return x?x.n:it.n; } /* tên trước khi đổi: hình chụp cũ, tìm kiếm */
function avail(it){ return !!(window.MPS2&&MPS2.has(it.id)); }
function inF(it,f){ return f==='khtn'&&!KH?SCI.indexOf(it.s)>=0&&grades(it).some(g=>g<=9):it.s===f; }
const F=()=>{ const f=store.get('mophong.subj','ly'); return SUBJ.some(x=>x[0]===f)?f:'ly'; };

/* bài ứng với một mã và cấu hình đã lưu (đặc tả tách lớp mục 7): bài lưu trước khi tách ở mức lớp dưới thì mở bài của lớp đó, còn lại mở bài giữ mã cũ;
   mã của bài lớp dưới (đuôi -k6, -l8…) mà tính năng tách đang tắt thì mở bài gốc */
function dung(id,cfg){ const it=ITEMS.find(x=>x.id===id&&avail(x)), lv=cfg&&cfg.lv; if(it) return it.goc===id&&lv&&ITEMS.find(x=>x.goc===id&&x.lvk===lv)||it; const m=/^(.+)-[klhs]\d+$/.exec(id||''); return m&&ITEMS.find(x=>x.id===m[1]&&avail(x))||null; }

/* ---- cột trái: danh mục theo môn đang chọn, nhóm theo chủ đề (KHTN nhóm theo môn), bài đã lưu ở đầu ---- */
function render(box,q,info){ const f=F(), T=I18N.t;
  const match=it=>!q||tenCu(it).toLowerCase().indexOf(q)>=0||nameOf(it).toLowerCase().indexOf(q)>=0||T(nameOf(it)).toLowerCase().indexOf(q)>=0||lop(it).toLowerCase().indexOf(q)>=0;
  const L=ITEMS.filter(it=>inF(it,f)&&avail(it)&&match(it));
  const V2=it=>!!(window.MPS2&&MPS2.has(it.id)); const act=it=>info.v2?info.v2===it.id:(info.cur===it.s&&(it.t==='sim'?info.simK===it.n:!info.simK&&info.title===it.n));
  const btn=it=>{ const y=ycOf(it); return '<button type="button" class="litem k-sim" data-lk="mp" data-s="'+it.s+'" data-t="'+it.t+'" data-n="'+esc(it.n)+'" data-id="'+it.id+'"'+(V2(it)?' data-v2="1"':'')+' aria-current="'+act(it)+'"'+(y&&y.m?' title="'+esc(y.m)+'"':'')+'>'+esc(nameOf(it))
    +'<small>'+esc(lop(it))+'</small><span class="mpbadges">'+(it.fit==='mo_rong'?'<span class="mpb ext">'+esc(T('Mở rộng'))+'</span>':'')+'</span></button>'; };
  const saved=store.get('mophong.saved',[]).map((it,i)=>({it:it,i:i})).filter(x=>x.it&&(f==='khtn'&&!KH?SCI.indexOf(x.it.subj)>=0:((dung(x.it.id,x.it.cfg)||{}).s||x.it.subj)===f)&&(!q||String(x.it.n).toLowerCase().indexOf(q)>=0));
  let h='';
  if(saved.length) h+='<details class="lgrp" open><summary>'+esc(T('Mô phỏng đã lưu'))+'<span>'+saved.length+'</span></summary><div class="llist">'+saved.map(x=>'<button type="button" class="litem k-saved" data-lk="saved" data-li="'+x.i+'" data-v2="1" aria-current="false">'+esc(x.it.n)+'<small>'+esc(T('Đã lưu'))+' · '+esc(T(SN[x.it.subj]||''))+'</small></button>').join('')+'</div></details>';
  const groups=f==='khtn'&&!KH?SCI.map(k=>[k,SN[k],it=>it.s===k]):(CAT.groups[f]||[]).map(g=>[g[0],g[1],it=>it.g===g[0]]);
  groups.forEach(g=>{ const M=L.filter(g[2]); if(!M.length) return; const cur=M.some(act); h+='<details class="lgrp'+(cur?' cur':'')+'" open><summary>'+esc(g[1])+'<span>'+M.length+'</span></summary><div class="llist">'+M.map(btn).join('')+'</div></details>'; });
  if(!L.length&&!saved.length) h+='<p class="lnote">'+esc(T('Không tìm thấy mô phỏng nào khớp.'))+'</p>';
  if(f==='khtn'&&!KH) h+='<p class="lnote">'+esc(T('Lớp 6–9 của Vật lí, Hóa học, Sinh học.'))+'</p>';
  box.innerHTML=h; if(info.cur) store.set('mophong.cur',info.cur); }

/* ---- mở một mục: chọn môn phù hợp, gắn bàn nếu chưa gắn ---- */
function first(f){ return ITEMS.find(it=>inF(it,f)&&avail(it)); }
function markSeg(){ const f=F(); Array.from(document.querySelectorAll('#mpSubj button')).forEach(b=>b.setAttribute('aria-selected',String(b.dataset.k===f))); }
function openItem(it,cfg){ if(!it) return false; if(!inF(it,F())){ store.set('mophong.subj',it.s); markSeg(); } return !!(window.MPS2&&MPS2.has(it.id)&&MPS2.open(it,cfg)); }
function setF(f){ store.set('mophong.subj',f); if(window.MPS2&&MPS2.cur){ const it=ITEMS.find(x=>x.id===MPS2.cur); if(it&&inF(it,f)){ const b=$('#mp2Lib'); if(b) render(b,'',{v2:it.id}); return; } } if(!openItem(first(f))) none(); }
function none(){ $('#mpHost').innerHTML='<p class="msg bad" role="alert">'+esc(I18N.t('Không tìm thấy mô phỏng nào khớp.'))+'</p>'; }
/* báo một lần số bài đã lưu kiểu cũ vừa được chuyển */
let baoRoi=false;
function baoChuyen(){ if(baoRoi) return; baoRoi=true; if(CONV&&(CONV.n||CONV.lost)) setTimeout(()=>toast(I18N.t('Đã chuyển {n} mô phỏng đã lưu kiểu cũ sang dạng mới.',{n:CONV.n})+(CONV.n>CONV.exact?' '+I18N.t('{m} bài không còn mục cùng tên nên được gắn với mục gần nhất cùng chủ đề.',{m:CONV.n-CONV.exact}):'')+(CONV.lost?' '+I18N.t('{k} bài không chuyển được.',{k:CONV.lost}):'')),400); }
/* ---- L08: mỗi mục có địa chỉ riêng #mo-phong/<id>. choMo: mục đang chờ mở khi chuyển từ phân hệ khác sang (kèm cấu hình);
   không có thì đọc id ở địa chỉ, tải lại trang thì lấy cả bảng số liệu đang làm (sessionStorage 'phs.mp.nhap') ---- */
let cho=null;
const idDC=()=>{ const h=decodeURIComponent((location.hash||'').slice(1)).split('/'); return h[0]==='mo-phong'&&h[1]||''; };
function nhap(id){ try{ const v=JSON.parse(sessionStorage.getItem('phs.mp.nhap')||'null'); sessionStorage.removeItem('phs.mp.nhap'); return v&&v.id===id?v.cfg:undefined; }catch(e){ return undefined; } }
function ghiNhap(){ const c=window.MPS2&&MPS2.cur; if(!c) return; try{ sessionStorage.setItem('phs.mp.nhap',JSON.stringify({id:c,cfg:MPS2.cfg()})); }catch(e){} }
addEventListener('pagehide',ghiNhap); document.addEventListener('visibilitychange',()=>{ if(document.hidden) ghiNhap(); });
let lanDau=true;
function choMo(){ const p=cho, l=lanDau; cho=null; lanDau=false; if(p) return p; const id=idDC(); if(!id) return null; const it=dung(id); if(!it){ toast(I18N.t('Không tìm thấy mô phỏng của liên kết này.')); return null; } return {it:it,cfg:l?nhap(id):undefined}; }
function toi(it,cfg){ if(curView==='mo-phong') return openItem(it,cfg); cho={it:it,cfg:cfg}; location.hash='mo-phong/'+it.id; return true; }
let wired=false;
function show(){ const f=F(), c=choMo(); if(c&&wired){ if(c.cfg||!window.MPS2||MPS2.cur!==c.it.id) openItem(c.it,c.cfg); else MPS2.resume(); return; }
  if(!wired){ wired=true; seg($('#mpSubj'),SUBJ,f,setF);
    baoChuyen(); if(c){ openItem(c.it,c.cfg); return; } }
  if(window.MPS2){ if(MPS2.cur&&$('#mp2')){ MPS2.resume(); return; } const lt=store.get('mophong.last',null), it2=lt&&ITEMS.find(x=>x.id===lt.id); if(it2&&MPS2.has(it2.id)&&inF(it2,f)){ MPS2.open(it2); return; } }
  if(!openItem(first(f))) none(); }
ONSHOW['mo-phong']=()=>{ show(); };
ONHIDE['mo-phong']=()=>{ if(window.MPS2) MPS2.pause(); };
/* ---- bấm mục, bài đã lưu ở danh mục của khung mới ---- */
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('#v-mo-phong .litem'); if(!b) return; e.preventDefault(); e.stopImmediatePropagation();
  if(b.dataset.lk==='saved'){ const sv=store.get('mophong.saved',[])[+b.dataset.li]; const it=sv&&sv.v2&&dung(sv.id,sv.cfg); if(it) openItem(it,sv.cfg||undefined); return; }
  const it=ITEMS.find(x=>x.id===b.dataset.id); if(it) openItem(it); },true);

/* ---- bí danh: hình chụp NoteMath cũ (Thí nghiệm ảo) và mới (Mô phỏng) mở lại đúng mục ---- */
function find(src){ if(src&&src.id){ const hit=dung(src.id,src.cfg); if(hit) return hit; } if(!src||!src.title) return null; const ti=String(src.title).trim();
  const hit=ITEMS.find(it=>(!src.subj||src.subj===mon0(it))&&(it.t==='sim'?!!src.sim||src.app==='mophong':!src.sim)&&[it.n,nameOf(it),I18N.t(nameOf(it))].concat(it.cu?[]:[tenCu(it)],it.aliases||[]).indexOf(ti)>=0); return hit?dung(hit.id,src.cfg):null; }
function reopen(src){ const it=find(src); if(!it) return false; toi(it,src.cfg); return true; }
window.MOPHONG={ycOf:ycOf, items:ITEMS, find:find, reopen:reopen, dung:dung, open:id=>{ const it=dung(id); if(!it) return false; toi(it); return true; }, choMo:choMo, idDC:idDC, lop:lop, grades:grades, migrateSaves:migrateSaves, convertOld:convertOld, convertOne:convertOne, renderLib:render, title:nameOf, tenCu:tenCu, openItem:openItem, baoChuyen:baoChuyen};
})();
