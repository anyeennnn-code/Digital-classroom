/* ===== Bài đã lưu: lưu, ghi đè, đổi tên, xóa (docs/stem/SPEC-MON-LOP-MO-RONG.md mục 4.6, L20) =====
   Dùng chung cho Thí nghiệm ảo, Thí nghiệm STEM, cả hai giao diện. Dữ liệu do LabCore giữ (store 'bench.saved', tối đa LabCore.MAXS bài cho mọi môn).
   window.LUU_BAI: luu() lưu bàn đang mở theo tên ở ô #bdName · hop(…) hộp hỏi dùng chung · the(danh sách [[bài, số thứ tự]], nhãn) HTML các thẻ ở danh mục · nut(i, tên) hai nút Đổi tên, Xóa ·
   on(hàm) báo khi danh sách đổi. */
window.LUU_BAI=(function(){
const C=LabCore, t=(x,v)=>I18N.t(x,v), ln=[], ngay=x=>x&&x>1e11?new Date(x).toLocaleDateString(I18N.lang()==='en'?'en-GB':'vi-VN'):'';
const svg=d=>'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const BUT=svg('<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>'), THUNG=svg('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/>');
const doi=()=>ln.forEach(f=>{ try{ f(); }catch(e){ PHS.err('labcore',e,'cập nhật danh sách bài đã lưu'); } });
const HONG='Trình duyệt không ghi được dữ liệu nên bài chưa được lưu. Hãy xóa bớt bài đã lưu rồi thử lại.';
/* hộp hỏi: nut = [[khóa, chữ, chính?]]; bấm Esc, bấm ra ngoài hoặc Hủy thì trả về null; trước khi trả về gọi lay(hộp, khóa) để đọc ô nhập.
   o = {huy: chữ của nút trả về null, chat: bấm ra ngoài không đóng, dau: bộ chọn ô nhận bàn phím đầu tiên, sau(hộp): chạy khi hộp vừa hiện} */
function hop(tieu,than,nut,lay,o){ o=o||{}; return new Promise(xong=>{ const cu=document.activeElement, d=document.createElement('div'); d.className='lrep-scrim';
  d.innerHTML='<div class="lrep lb-hop" role="dialog" aria-modal="true" aria-labelledby="lbT"><b id="lbT" class="lb-t">'+esc(tieu)+'</b><div>'+than+'</div><div class="row lrep-b">'+nut.map(n=>'<button type="button" class="btn'+(n[2]?' '+n[2]:'')+'" data-lb="'+n[0]+'">'+esc(n[1])+'</button>').join('')+'<button type="button" class="btn" data-lb="">'+esc(t(o.huy||'Hủy'))+'</button></div></div>';
  const het=k=>{ const v=k?lay?lay(d,k):true:null; if(k&&v==null) return; document.removeEventListener('keydown',phim,true); d.remove(); if(cu&&cu.isConnected) cu.focus({preventScroll:true}); xong(k?[k,v]:null); };
  const phim=e=>{ if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); het(''); } else if(e.key==='Enter'&&e.target.matches('.lb-hop input[type=text]')){ e.preventDefault(); d.querySelector('[data-lb]').click(); } };
  d.addEventListener('click',e=>{ const b=e.target.closest('[data-lb]'); if(b) het(b.dataset.lb); else if(e.target===d&&!o.chat) het(''); }); document.addEventListener('keydown',phim,true);
  document.body.append(d); if(o.sau) o.sau(d); const f=(o.dau&&d.querySelector(o.dau))||d.querySelector('input[type=text]')||d.querySelector('input:checked')||d.querySelector('[data-lb=""]'); f.focus(); if(f.type==='text') f.select(); }); }
const trung=(nm,subj,tru)=>C.savedList().findIndex((x,i)=>i!==tru&&x.subj===subj&&x.n===nm);
const tenMoi=(nm,subj)=>{ let k=2; while(trung(nm+' ('+k+')',subj)>=0) k++; return nm+' ('+k+')'; };
const MON=k=>{ const x=C.def(k); return k==='stem'?'STEM':x&&x.n||(C.subjects().find(a=>a[0]===k)||[])[1]||k; };
/* đủ bài: chọn một bài để xóa, xong mới lưu */
async function chonXoa(nm){ const L=C.savedList();
  const r=await hop(t('Đã đủ {n} bài lưu trên máy này',{n:C.MAXS}),'<p>'+esc(t('Bài mới chưa được lưu. Chọn một bài cần xóa để lấy chỗ:'))+'</p><div class="lb-ds">'+L.map((x,i)=>'<label><input type="radio" name="lbx" value="'+i+'"><span data-noi18n>'+esc(x.n)+'</span><small>'+esc(t(MON(x.subj)))+(ngay(x.at)?' · '+ngay(x.at):'')+'</small></label>').join('')+'</div>',
    [['x',t('Xóa bài đã chọn và lưu bài mới'),'bad']],d=>{ const c=d.querySelector('input:checked'); if(!c) toast(t('Chọn một bài cần xóa.')); return c?+c.value:null; });
  return r?r[1]:null; }
async function luu(){ const o=$('#bdName'); let nm=o.value.trim(), de=null; if(!nm){ toast(t('Đặt tên cho thí nghiệm trước khi lưu.')); o.focus(); return false; }
  const i=trung(nm,C.cur); if(i>=0){ const x=C.savedList()[i], moi=tenMoi(nm,C.cur);
    const r=await hop(t('Đã có bài lưu tên “{t}”',{t:nm}),'<p>'+(ngay(x.at)?esc(t('Bài cũ lưu ngày {d}.',{d:ngay(x.at)}))+' ':'')+esc(t('Ghi đè thì nội dung bài cũ mất.'))+'</p>',[['moi',t('Lưu thành “{t}”',{t:moi}),'pri'],['de',t('Ghi đè bài cũ')]]); if(!r) return false; if(r[0]==='de') de=i; else nm=moi; }
  let k=C.saveAs(nm,de); if(k==='day'){ const j=await chonXoa(nm); if(j==null) return false; k=C.saveAs(nm,j); }
  if(k!==true){ toast(t(HONG)); return false; } o.value=nm; doi(); toast(t('Đã lưu “{t}”.',{t:nm})); return true; }
async function doiTen(i){ const x=C.savedList()[i]; if(!x) return; const r=await hop(t('Đổi tên bài đã lưu'),'<input type="text" maxlength="80" aria-label="'+esc(t('Tên mới'))+'" value="'+esc(x.n)+'">',[['ok',t('Đổi tên'),'pri']],d=>{ const v=d.querySelector('input').value.trim();
    if(!v){ toast(t('Tên bài không được để trống.')); return null; } if(trung(v,x.subj,i)>=0){ toast(t('Đã có bài lưu tên “{t}”. Hãy chọn tên khác.',{t:v})); return null; } return v; });
  if(!r||r[1]===x.n) return; if(!C.renSaved(i,r[1])){ toast(t(HONG)); return; } doi(); toast(t('Đã đổi tên thành “{t}”.',{t:r[1]})); dung(i,'sren'); }
async function xoa(i){ const x=C.savedList()[i]; if(!x) return; const r=await hop(t('Xóa bài “{t}”?',{t:x.n}),'<p>'+esc(t('Bài đã xóa không lấy lại được.'))+'</p>',[['x',t('Xóa'),'bad']]); if(!r) return;
  if(C.delSaved(i)){ doi(); toast(t('Đã xóa “{t}”.',{t:x.n})); dung(Math.min(i,C.savedList().length-1),'sdel'); } }
const dung=(i,k)=>{ const b=[...document.querySelectorAll('[data-'+k+']')].filter(x=>x.offsetParent), c=b.find(x=>x.dataset[k]===String(i))||b[0]; if(c) c.focus({preventScroll:true}); };
document.addEventListener('click',e=>{ const b=e.target.closest('[data-sren],[data-sdel]'); if(!b) return; e.stopPropagation(); PHS.guard('labcore',b.dataset.sren!=null?doiTen:xoa,'bài đã lưu')(+(b.dataset.sren!=null?b.dataset.sren:b.dataset.sdel)); });
const nut=(i,n)=>'<button type="button" class="lb-n" data-sren="'+i+'" title="'+esc(t('Đổi tên'))+'" aria-label="'+esc(t('Đổi tên')+': '+n)+'">'+BUT+'</button><button type="button" class="lb-n x" data-sdel="'+i+'" title="'+esc(t('Xóa'))+'" aria-label="'+esc(t('Xóa')+': '+n)+'">'+THUNG+'</button>';
const the=(sv,nhan)=>!sv.length?'':'<h2>Bài đã lưu trên máy này <small>'+sv.length+' bài</small></h2><div class="gc-sv">'+sv.map(x=>{ const m=nhan(x[0]); return '<span class="lb-the"><button type="button" class="gc-s" data-s="'+x[1]+'"><i style="background:'+m[1]+'">'+m[0]+'</i><b data-noi18n>'+esc(x[0].n)+'</b>'+(ngay(x[0].at)?'<small data-noi18n>'+ngay(x[0].at)+'</small>':'')+'</button>'+nut(x[1],x[0].n)+'</span>'; }).join('')+'</div>';
return { luu:luu, hop:hop, the:the, nut:nut, ngay:ngay, on:f=>ln.push(f) };
})();
