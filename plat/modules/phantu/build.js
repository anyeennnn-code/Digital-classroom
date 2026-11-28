/* Cấu trúc phân tử – chế độ Dựng (đợt 2, phiên bản 103). Đăng kí chế độ với ui.js qua PHANTU.addMode;
   trạng thái và bộ vẽ lấy từ đối số x của các móc (x.S, x.V, x.info(), x.persist(), x.emit(), x.renderLib()).
   Việc 1: thanh chế độ Xem · Dựng. Việc 2: bảng nguyên tố nhanh, bấm chỗ trống thêm nguyên tử, bấm nguyên tử thay nguyên tố.
   Việc 3: kéo nguyên tử → nguyên tử tạo liên kết đơn, kéo nguyên tử → chỗ trống thêm nguyên tử nối vào (hướng VSEPR gần chỗ thả nhất),
   bấm liên kết đổi bậc 1 → 2 → 3 → 1; kéo bắt đầu ở chỗ trống vẫn xoay; chạm tay như chuột.
   Các việc sau (docs/phan-tu/tasks/todo.md): liên kết, xóa, điện tích, tự thêm H, hoàn tác, kiểm tra, làm đẹp, gắn nhóm. */
(function(){
if(!window.PHANTU||!PHANTU.addMode) return;
const D=window.PT_DATA, M=window.PT_MODEL, G=window.PT_GEOM;
const T=(s,o)=>window.I18N?I18N.t(s,o):s;
/* bảng nguyên tố nhanh (theo kế hoạch); nguyên tố khác chọn ở hộp Bảng tuần hoàn (Việc 11) */
const QUICK=['H','C','N','O','F','P','S','Cl','Br','I','B','Na'];
const el0=store.get('phantu.el','C');
const B={el:D.E[el0]?el0:'C', built:false};
const bar=()=>$('#ptBuildBar');

function paintBar(){ const b=bar(); if(!b) return;
  if(!B.built){ B.built=true;
    b.innerHTML='<span class="pt-blab">'+esc(T('Nguyên tố'))+'</span><div class="pt-els" id="ptEls" role="group" aria-label="'+esc(T('Nguyên tố'))+'">'+
      QUICK.map(s=>{ const e=D.get(s); return '<button type="button" class="pt-el" data-el="'+s+'" title="'+esc(e.n)+'" style="--elc:'+e.c+'">'+s+'</button>'; }).join('')+'</div>'+
      '<p class="pt-bhint">'+esc(T('Bấm chỗ trống để thêm nguyên tử; bấm một nguyên tử để đổi thành nguyên tố đang chọn.'))+' '+esc(T('Kéo từ nguyên tử sang nguyên tử để nối liên kết, kéo ra chỗ trống để thêm nguyên tử nối vào; bấm liên kết để đổi đơn → đôi → ba.'))+'</p>';
    b.addEventListener('click',e=>{ const k=e.target.closest('.pt-el'); if(k){ B.el=k.dataset.el; store.set('phantu.el',B.el); paintBar(); } }); }
  $$('.pt-el',b).forEach(k=>k.setAttribute('aria-pressed',String(k.dataset.el===B.el))); }

/* mọi thao tác sửa đi qua đây: phân tử thư viện bị sửa thì thành phân tử tự dựng (giữ góc nhìn) */
function edit(x,fn,reason){ const S=x.S, V=x.V; if(!S.mol){ S.mol=M.make(); V.mol=S.mol; }
  const r=fn(S.mol);
  if(S.k){ S.k=null; S.file=true; S.name=T('Phân tử tự dựng'); x.renderLib(); }
  V.mol=S.mol; V.redraw(); x.info(); x.persist(); x.emit(reason||'edit'); return r; }
/* giữ khung nhìn ổn định khi dựng: chỉ nới bán kính khi nguyên tử mới ra ngoài */
function keepInView(V,p){ const d=G.len(G.sub(p,V.b.c)); if(d>V.b.r*0.9) V.b={c:V.b.c,r:d/0.9}; }

function click(x,hit,p){ const S=x.S, V=x.V;
  if(hit.bond>=0&&hit.atom<0){ const k=hit.bond; edit(x,m=>M.cycleBond(m,k),'bond'); V.sel=[]; V.selBond=k; V.redraw(); x.info(); return true; }
  V.selBond=-1;
  if(hit.atom>=0){ const a=S.mol.atoms[hit.atom];
    if(a.el===B.el){ V.sel=[hit.atom]; V.redraw(); x.info(); return true; }
    edit(x,m=>{ m.atoms[hit.atom].el=B.el; },'element'); V.sel=[hit.atom]; V.redraw(); x.info(); return true; }
  const empty=!S.mol||!S.mol.atoms.length;
  if(empty) V.b={c:[0,0,0],r:4};
  const pos=empty?[0,0,0]:V.unproject(p[0],p[1]);
  const i=edit(x,m=>M.addAtom(m,B.el,pos),'add'); keepInView(V,pos); V.sel=[i]; V.redraw(); x.info(); return true; }

/* kéo từ nguyên tử from: thả lên nguyên tử khác → liên kết đơn (đã có thì thôi); thả ra chỗ trống → nguyên tử mới nối vào */
function bondDrag(x,from,to,p){ const S=x.S, V=x.V; if(!S.mol||from<0||from>=S.mol.atoms.length) return;
  if(to>=0){ if(to===from||M.bondIndex(S.mol,from,to)>=0) return;
    const k=edit(x,m=>M.setBond(m,from,to,1),'bond'); V.sel=[]; V.selBond=k; V.redraw(); return; }
  const a=S.mol.atoms[from], src=[a.x,a.y,a.z];
  // chỗ thả: điểm trên mặt phẳng nhìn qua nguyên tử nguồn; hướng ưu tiên từ nguồn tới đó
  const zv=G.dot(V.R[2],G.sub(src,V.b.c)), drop=V.unproject(p[0],p[1],zv), pref=G.sub(drop,src);
  const j=edit(x,m=>G.attach(m,from,B.el,1,G.len(pref)>1e-6?pref:null),'attach');
  const q=S.mol.atoms[j]; keepInView(V,[q.x,q.y,q.z]); V.selBond=-1; V.sel=[j]; V.redraw(); x.info(); }

PHANTU.addMode('dung','Dựng',{
  enter(x){ paintBar(); const b=bar(); if(b) b.hidden=false; x.V.editDrag=true; },
  leave(x){ const b=bar(); if(b) b.hidden=true; x.V.editDrag=false; x.V.selBond=-1; x.V.redraw(); },
  click:click,
  bondDrag:bondDrag
});
/* cho kiểm thử */
PHANTU.build={get el(){ return B.el; },setEl(s){ if(D.E[s]){ B.el=s; store.set('phantu.el',s); paintBar(); return true; } return false; },QUICK:QUICK};
})();
