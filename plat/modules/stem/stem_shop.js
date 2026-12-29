/* ===== Phân hệ STEM: gắn bàn thí nghiệm, chọn cấp học. Danh mục thiết bị TT86, Dự án mẫu bỏ từ phiên bản 140 (mã ở _luu_tru/stem_tt86_du_an) ===== */
(function(){
const LV=()=>store.get('stem.lv','thcs');
function setLv(k){ store.set('stem.lv',k); $$('#stemLv button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.k===k))); }
window.STEMTAB={ lv:setLv };
let bound=false;
ONSHOW.stem=()=>{ if(!bound){ bound=true; seg($('#stemLv'),[['thcs','THCS'],['thpt','THPT']],LV(),k=>{ store.set('stem.lv',k); BENCH.refresh(); }); } BENCH.mount($('#stemShop'),'stem'); };
ONHIDE.stem=()=>BENCH.stop();
})();
