/* ===== Khung máy tính bên phải (phiên bản 111, docs/lien-ket/SPEC.md F5) =====
   Mô phỏng, Thí nghiệm ảo mở nhiệm vụ máy tính khi màn rộng từ 1280 px CSS: bản giả lập riêng (iframe #calcSideFrame, cùng origin) hiện ở cột phải,
   bảng số liệu và nút Kiểm tra nằm ngay trong phân hệ gọi. Không chuyển #v-may-tinh (chuyển iframe là nạp lại máy).
   Bề rộng theo máy, không chia tỉ lệ: bản giả lập bị giới hạn theo chiều cao (fx-580VN X 375 : 760, fx-880BTG PLUS 506 : 1059),
   nên w = clamp(340, 0,49 × chiều cao khung + 24, 460) — khoảng 350 px ở màn 1366×768, 440 px ở màn 1920×1080. */
(function(){
const MIN_W=1280, HEAD=96, T=s=>window.I18N?I18N.t(s):s;
let box=null, fr=null, open_=false;
const M=()=>window.EMU_MODELS||[];
function build(){ if(box) return box; const sh=document.querySelector('.shell'); if(!sh) return null;
  box=document.createElement('aside'); box.id='calcSide'; box.setAttribute('aria-label',T('Giả lập máy tính'));
  box.innerHTML='<div class="cs-h"><span class="cs-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M8 6h8v3H8zM8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01"/></svg></span>'
    +'<b class="cs-t">'+T('Giả lập máy tính')+'</b><select id="calcSideModel" aria-label="'+T('Chọn model máy tính')+'"></select>'
    +'<button type="button" class="cs-b" id="calcSideFull" title="'+T('Mở toàn trang')+'">'+T('Toàn trang')+'</button><button type="button" class="cs-b" id="calcSideClose" title="'+T('Đóng')+'" aria-label="'+T('Đóng')+'">✕</button></div>'
    +'<div class="cs-bar"><button type="button" class="btn sm" id="calcSideKeys">'+T('Chỉ phím')+'</button><button type="button" class="btn sm pri" id="calcSideCheck">'+T('Kiểm tra số liệu')+'</button></div>'
    +'<iframe id="calcSideFrame" title="'+T('Giả lập máy tính')+'" allow="clipboard-write"></iframe>';
  sh.appendChild(box); fr=box.querySelector('#calcSideFrame');
  const sel=box.querySelector('#calcSideModel'); sel.innerHTML=M().map(m=>'<option value="'+esc(m.k)+'">'+esc(m.n)+'</option>').join('');
  sel.onchange=()=>{ if(window.CALC_EMU) CALC_EMU.select(sel.value); load(true); if(window.CALC_TASKUI) CALC_TASKUI.render(); };
  if(window.GX) GX.auto('#calcSide .cs-h');
  box.querySelector('#calcSideClose').onclick=()=>{ if(window.CALC_TASKUI) CALC_TASKUI.close(); else close(); };
  box.querySelector('#calcSideFull').onclick=()=>{ if(window.CALC_TASKUI) CALC_TASKUI.toPage(); };
  box.querySelector('#calcSideKeys').onclick=()=>{ if(window.CALC_TASKUI) CALC_TASKUI.keys(); };
  box.querySelector('#calcSideCheck').onclick=()=>{ if(window.CALC_TASKUI) CALC_TASKUI.check(); };
  return box; }
function model(){ const k=window.CALC_EMU&&CALC_EMU.current(); return M().find(m=>m.k===k)||M()[0]; }
function load(force){ const m=model(); if(!m||!fr) return; const sel=box.querySelector('#calcSideModel'); if(sel){ sel.value=m.k; if(window.GX) GX.mark(sel); }
  if(!force&&fr.dataset.k===m.k&&fr.getAttribute('src')) return; fr.dataset.k=m.k; fr.title=m.n; fr.src=m.src; }
function width(){ const h=Math.max(300,innerHeight-HEAD); return Math.max(340,Math.min(460,Math.round(0.49*h)+24)); }
function usable(){ return innerWidth>=MIN_W&&!!document.querySelector('.shell')&&M().length>0; }
function visible(){ const c=window.CALC_TASKUI&&CALC_TASKUI.cur; return !!(open_&&c&&c.where==='side'&&typeof curView!=='undefined'&&curView===c.from); }
function apply(){ const on=visible(); document.body.classList.toggle('calc-side',on); if(box) box.hidden=!on; if(on) document.body.style.setProperty('--cside',width()+'px'); }
function open(){ if(!usable()) return false; build(); open_=true; load(); apply(); return true; }
/* đóng khung; nhiệm vụ do task.js giữ hoặc xóa */
function close(){ open_=false; if(fr){ fr.removeAttribute('src'); delete fr.dataset.k; } apply(); }
window.addEventListener('hashchange',()=>setTimeout(apply,0));
/* màn hẹp lại dưới 1280 px thì đóng khung, nhiệm vụ vẫn giữ where:'side' (có nút Mở máy tính); màn rộng lại thì mở lại khung cho nhiệm vụ đó */
window.addEventListener('resize',()=>{ const c=window.CALC_TASKUI&&CALC_TASKUI.cur;
  if(!open_){ if(c&&c.where==='side'&&usable()){ open(); CALC_TASKUI.render(); } return; }
  if(!usable()){ close(); if(window.CALC_TASKUI) CALC_TASKUI.render(); return; } apply(); });
window.CALC_SIDE={ open:open, close:close, usable:usable, apply:apply, width:width, get isOpen(){ return open_; }, frame:()=>fr };
})();
