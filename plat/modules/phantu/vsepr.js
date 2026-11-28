/* Cấu trúc phân tử – chế độ VSEPR (đợt 3, phiên bản 104). Đăng kí với ui.js qua PHANTU.addMode (ghép sau build.js).
   Việc 13: cặp electron không liên kết luôn hiện; bấm một nguyên tử: AXₙEₘ, hình học electron, hình học phân tử (tên giữ như bảng SHAPE –
   giáo viên chọn 28/11/2026), lai hóa, góc lí tưởng, góc tham khảo, góc đo trên mô hình (PT_GEOM.vseprInfo); dạng 5, 6 miền có nhãn
   Mở rộng; nguyên tử chỉ có một liên kết báo không phải nguyên tử trung tâm. Vào chế độ mà chưa chọn gì thì tự chọn nguyên tử trung tâm.
   Các việc sau (docs/phan-tu/tasks/todo.md): tô σ / π (14), nhãn và đổi cis/trans (15), bài tập (16–17). */
(function(){
if(!window.PHANTU||!PHANTU.addMode) return;
const M=window.PT_MODEL, G=window.PT_GEOM;
const T=(s,o)=>window.I18N?I18N.t(s,o):s;
const V0={x:null,lp:null,built:false};
const bar=()=>$('#ptVseprBar');

function paintBar(){ const b=bar(); if(!b) return;
  if(!V0.built){ V0.built=true;
    b.innerHTML='<p class="pt-bhint">'+esc(T('Bấm một nguyên tử để xem kiểu VSEPR (AXₙEₘ), hình học electron, hình học phân tử, lai hóa và góc liên kết. Ở chế độ này luôn hiện cặp electron không liên kết.'))+'</p>'; } }

/* nguyên tử trung tâm mặc định: nhiều liên kết nhất (không phải H), bằng nhau thì nguyên tử đứng trước */
function centralOf(m){ let best=-1, bn=1; m.atoms.forEach((a,i)=>{ if(a.el==='H') return; const n=M.nb(m,i).length; if(n>bn){ bn=n; best=i; } }); return best; }

const deg=v=>vn(v,1)+'°';
function angText(o){ return o?(o.t?T(o.t):deg(o.v)):'–'; }
/* góc đo: gom các góc lệch nhau dưới 1,5° thành một nhóm (XeF₄: 90° · 180°; PCl₅: 90° · 120° · 180°); quá 3 nhóm thì ghi khoảng */
function measText(ms){ if(!ms||!ms.list||!ms.list.length) return '–'; const g=[];
  ms.list.slice().sort((a,b)=>a-b).forEach(v=>{ const l=g[g.length-1]; if(l&&v-l.v[l.v.length-1]<1.5) l.v.push(v); else g.push({v:[v]}); });
  if(g.length>3) return deg(ms.min)+' – '+deg(ms.max);
  return g.map(x=>deg(x.v.reduce((s,y)=>s+y,0)/x.v.length)).join(' · '); }

function info(x){ const S=x.S, V=x.V, m=S.mol; if(!m||!m.atoms.length) return '';
  const s=V.sel.filter(i=>i<m.atoms.length);
  if(s.length!==1) return '<div class="pt-sel pt-vs"><h4>'+esc(T('Chế độ VSEPR'))+'</h4><p class="hint">'+esc(T('Bấm một nguyên tử để xem kiểu VSEPR, hình học và lai hóa.'))+'</p></div>';
  const i=s[0], a=m.atoms[i], r=G.vseprInfo(m,i), lab=a.el+(i+1);
  let h='<div class="pt-sel pt-vs"><h4>'+esc(T('Nguyên tử đang chọn'))+': '+esc(lab)+'</h4>';
  if(!r||!r.central){ const why=r&&r.why==='tm'?T('Nguyên tử kim loại chuyển tiếp: mô hình VSEPR không áp dụng (xem phần Phức chất).'):T('Nguyên tử này chỉ có một liên kết nên không phải nguyên tử trung tâm. Hãy bấm nguyên tử ở giữa.');
    return h+'<p class="hint">'+esc(why)+'</p></div>'; }
  const sub=t=>t.replace(/\d+/g,n=>M.sub(n));
  h+='<dl class="pt-dl">'+
    '<dt>'+esc(T('Kiểu VSEPR'))+'</dt><dd><b>'+esc(sub(r.axe))+'</b>'+(r.ext?'<span class="ext">'+esc(T('Mở rộng'))+'</span>':'')+'</dd>'+
    '<dt>'+esc(T('Số liên kết'))+'</dt><dd>'+r.X+'</dd>'+
    '<dt>'+esc(T('Cặp electron không liên kết'))+'</dt><dd>'+r.E+'</dd>'+
    '<dt>'+esc(T('Hình học electron'))+'</dt><dd>'+esc(T(r.eGeom))+'</dd>'+
    '<dt>'+esc(T('Hình học phân tử'))+'</dt><dd><b>'+esc(T(r.shape))+'</b></dd>'+
    '<dt>'+esc(T('Lai hóa'))+'</dt><dd>'+esc(r.hyb||'–')+'</dd>'+
    '<dt>'+esc(T('Góc lí tưởng'))+'</dt><dd>'+esc(angText(r.ideal))+'</dd>'+
    '<dt>'+esc(T('Góc tham khảo'))+'</dt><dd>'+esc(angText(r.ref))+'</dd>'+
    '<dt>'+esc(T('Góc đo trên mô hình'))+'</dt><dd>'+esc(measText(r.measured))+'</dd></dl>';
  if(r.ext) h+='<p class="hint">'+esc(T('Dạng lai hóa sp³d, sp³d² ngoài yêu cầu của chuyên đề 10.1, chỉ để mở rộng.'))+'</p>';
  if(r.odd) h+='<p class="hint">'+esc(T('Nguyên tử có số electron lẻ: mô hình VSEPR chỉ cho kết quả gần đúng.'))+'</p>';
  return h+'</div>'; }

function click(x,hit){ const V=x.V; V.selBond=-1;
  if(hit.atom>=0) V.sel=[hit.atom]; else V.sel=[];
  V.redraw(); x.info(); return true; }

PHANTU.onChange(e=>{ if(!V0.x||e.reason!=='open') return; const x=V0.x, m=x.S.mol; if(m&&!x.V.sel.length){ const c=centralOf(m); if(c>=0){ x.V.sel=[c]; x.V.redraw(); x.info(); } } });
PHANTU.addMode('vsepr','VSEPR',{
  enter(x){ V0.x=x; paintBar(); const b=bar(); if(b) b.hidden=false;
    // cặp electron không liên kết luôn hiện; nhớ lựa chọn cũ để trả lại khi rời chế độ
    V0.lp=x.V.lp; x.V.lp=true; const lp=$('#ptLP'); if(lp){ lp.setAttribute('aria-pressed','true'); lp.disabled=true; }
    const m=x.S.mol; if(m){ x.V.sel=x.V.sel.filter(i=>i<m.atoms.length).slice(0,1); if(!x.V.sel.length){ const c=centralOf(m); if(c>=0) x.V.sel=[c]; } }
    x.V.redraw(); },
  leave(x){ const b=bar(); if(b) b.hidden=true; if(V0.lp!=null) x.V.lp=V0.lp; const lp=$('#ptLP'); if(lp){ lp.disabled=false; lp.setAttribute('aria-pressed',String(!!x.V.lp)); } V0.x=null; x.V.redraw(); },
  click:click,
  atomInfo:false,
  info:x=>info(x)
});
PHANTU.vsepr={centralOf:centralOf};
})();
