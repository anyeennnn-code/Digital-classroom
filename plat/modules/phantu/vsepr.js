/* Cấu trúc phân tử – chế độ VSEPR (đợt 3, phiên bản 106). Đăng kí với ui.js qua PHANTU.addMode (ghép sau build.js).
   Việc 13: cặp electron không liên kết luôn hiện; bấm một nguyên tử: AXₙEₘ, hình học electron, hình học phân tử (tên giữ như bảng SHAPE –
   giáo viên chọn 28/11/2026), lai hóa, góc lí tưởng, góc tham khảo, góc đo trên mô hình (PT_GEOM.vseprInfo); dạng 5, 6 miền có nhãn
   Mở rộng; nguyên tử chỉ có một liên kết báo không phải nguyên tử trung tâm. Vào chế độ mà chưa chọn gì thì tự chọn nguyên tử trung tâm.
   Việc 14: công tắc Liên kết σ / π (chỉ ở chế độ VSEPR, nhớ ở phantu.sp): vạch σ xanh nét liền, vạch π cam nét đứt, chú giải và số σ, π.
   Việc 15: nhãn cis / trans trên C=C ngoài vòng (PT_GEOM.ctLabels) – nút #ptCT, bật mặc định ở VSEPR, tắt ở Xem và Dựng (giáo viên chọn
   28/11/2026; nhớ riêng phantu.ctVs, phantu.ctXem); bấm liên kết đôi ở chế độ VSEPR: nhóm thế a, b – c, d, kết luận hoặc lí do không có
   đồng phân hình học, nút Đổi cis ↔ trans (PT_GEOM.flipCisTrans, một bước hoàn tác qua PHANTU.build.apply).
   Các việc sau (docs/phan-tu/tasks/todo.md): bài tập (16–17), nút từ Mô phỏng (18). */
(function(){
if(!window.PHANTU||!PHANTU.addMode) return;
const M=window.PT_MODEL, G=window.PT_GEOM;
const T=(s,o)=>window.I18N?I18N.t(s,o):s;
const V0={x:null,ext:null,lp:null,built:false,sp:store.get('phantu.sp',false)===true,ctVs:store.get('phantu.ctVs',true)!==false,ctXem:store.get('phantu.ctXem',false)===true};
const bar=()=>$('#ptVseprBar');
const sub=t=>String(t).replace(/\d+/g,n=>M.sub(n));

function paintBar(){ const b=bar(); if(!b) return; const x=V0.x||V0.ext;
  if(!V0.built){ V0.built=true;
    b.innerHTML='<div class="pt-bops"><button type="button" class="btn sm" id="ptSP" aria-pressed="false">'+esc(T('Liên kết σ / π'))+'</button>'+
      '<span class="pt-sp-leg" id="ptSPLeg" hidden><span><i class="s"></i>σ</span><span><i class="p"></i>π</span><span id="ptSPCount"></span></span></div>'+
      '<p class="pt-bhint">'+esc(T('Bấm một nguyên tử để xem kiểu VSEPR (AXₙEₘ), hình học electron, hình học phân tử, lai hóa và góc liên kết. Ở chế độ này luôn hiện cặp electron không liên kết, trừ kiểu Đặc.'))+' '+
        esc(T('Bấm một liên kết đôi C=C để xem nhóm thế và đồng phân cis / trans.'))+'</p>';
    b.addEventListener('click',e=>{ if(e.target.closest('#ptSP')){ V0.sp=!V0.sp; store.set('phantu.sp',V0.sp); applySP(); } }); }
  const sp=$('#ptSP'); if(sp) sp.setAttribute('aria-pressed',String(V0.sp));
  const lg=$('#ptSPLeg'); if(lg) lg.hidden=!V0.sp;
  const ct=$('#ptSPCount'); if(ct&&x&&x.S.mol){ const r=G.sigmaPi(x.S.mol); ct.innerHTML='<b>'+r.sigma+'</b> σ · <b>'+r.pi+'</b> π'; } }
function applySP(){ const x=V0.x; if(!x) return; x.V.sigmaPi=V0.sp; paintBar(); x.V.redraw(); }

/* ---------- nhãn cis / trans (mọi chế độ) ---------- */
const ctOn=()=>PHANTU.mode==='vsepr'?V0.ctVs:V0.ctXem;
function ctButton(){ const bt=$('#ptCT'); if(!bt) return null;
  if(!bt.dataset.wired){ bt.dataset.wired='1'; bt.hidden=false;
    bt.addEventListener('click',()=>{ if(PHANTU.mode==='vsepr'){ V0.ctVs=!V0.ctVs; store.set('phantu.ctVs',V0.ctVs); } else { V0.ctXem=!V0.ctXem; store.set('phantu.ctXem',V0.ctXem); } tags(); }); }
  return bt; }
function tags(){ const bt=ctButton(), V=PHANTU.view, m=PHANTU.mol&&PHANTU.mol(); if(bt) bt.setAttribute('aria-pressed',String(ctOn())); if(!V||(PHANTU.modeOwns&&PHANTU.modeOwns('tags'))) return;
  V.tags=ctOn()&&m?G.ctLabels(m).map(r=>({k:r.k,t:r.type,c:r.type==='cis'?'#5F3DC4':'#0B7285'})):[];
  const nt=noteOf(); if(nt&&PHANTU.mode!=='dung') V.tags.push({k:nt.bond,t:nt.tag,c:'#A61E4D',o:26}); V.redraw(); }
/* liên kết cho nhận được chỉ ra bằng nhãn (ion ammonium – L15) */
const noteOf=()=>{ const L=window.PT_LIB, k=PHANTU.state&&PHANTU.state.k; return L&&L.note&&k&&L.note[k]||null; };
PHANTU.onChange(e=>{ if(e.reason==='opening') return; tags(); if(V0.x) paintBar();
  if(!V0.x||e.reason!=='open') return; const x=V0.x, m=x.S.mol; if(m&&!x.V.sel.length&&x.V.selBond<0){ const c=centralOf(m); if(c>=0){ x.V.sel=[c]; x.V.redraw(); x.info(); } } });

/* nguyên tử trung tâm mặc định: nhiều liên kết nhất (không phải H), bằng nhau thì nguyên tử đứng trước */
function centralOf(m){ let best=-1, bn=1; m.atoms.forEach((a,i)=>{ if(a.el==='H') return; const n=M.nb(m,i).length; if(n>bn){ bn=n; best=i; } }); return best; }

const deg=v=>vn(v,1)+'°';
function angText(o){ return o?(o.t?T(o.t):deg(o.v)):'–'; }
/* góc đo: gom các góc lệch nhau dưới 1,5° thành một nhóm (XeF₄: 90° · 180°; PCl₅: 90° · 120° · 180°); quá 3 nhóm thì ghi khoảng */
function measText(ms){ if(!ms||!ms.list||!ms.list.length) return '–'; const g=[];
  ms.list.slice().sort((a,b)=>a-b).forEach(v=>{ const l=g[g.length-1]; if(l&&v-l.v[l.v.length-1]<1.5) l.v.push(v); else g.push({v:[v]}); });
  if(g.length>3) return deg(ms.min)+' – '+deg(ms.max);
  return g.map(x=>deg(x.v.reduce((s,y)=>s+y,0)/x.v.length)).join(' · '); }

/* ---------- khung thông tin: liên kết đôi đang chọn (Việc 15) ---------- */
function bondInfo(x,k){ const m=x.S.mol, d=G.ctDetail(m,k); if(!d) return ''; const A=m.atoms[d.a], B=m.atoms[d.b], la=A.el+(d.a+1), lb=B.el+(d.b+1);
  const nt=noteOf(), kind=m.bonds[k].d||nt&&nt.bond===k?'Liên kết cho nhận':['','Liên kết đơn','Liên kết đôi','Liên kết ba'][d.o]||'';
  let h='<div class="pt-sel pt-vs pt-ct"><h4>'+esc(T('Liên kết đang chọn'))+': '+esc(la+(d.o===2?'=':d.o===3?'≡':'–')+lb)+'</h4>';
  const sp=G.sigmaPi({atoms:m.atoms,bonds:[m.bonds[k]]});
  h+='<dl class="pt-dl"><dt>'+esc(T('Loại liên kết'))+'</dt><dd>'+esc(T(kind))+'</dd><dt>σ / π</dt><dd>'+sp.sigma+' σ · '+sp.pi+' π</dd>';
  if(d.o!==2||!d.cc) return h+'</dl><p class="hint">'+esc(T('Đồng phân cis / trans chỉ xét ở liên kết đôi C=C.'))+'</p></div>';
  // liên kết trong vòng: nhóm thế đi vòng quanh vòng nên không liệt kê, chỉ nêu lí do
  if(d.ring) return h+'</dl><p class="pt-ctres no">'+esc(T('Liên kết đôi nằm trong vòng: không xét cis / trans, không đổi được.'))+'</p></div>';
  const grp=(s)=>s.map(g=>'−'+g.f+' <small>('+esc(m.atoms[g.j].el+(g.j+1))+')</small>').join(', ');
  h+='<dt>'+esc(T('Nhóm thế trên'))+' '+esc(la)+'</dt><dd>'+grp(d.sideA)+'</dd><dt>'+esc(T('Nhóm thế trên'))+' '+esc(lb)+'</dt><dd>'+grp(d.sideB)+'</dd></dl>';
  if(!d.ok){ let why;
    if(d.why==='same'){ const at=d.sameAt, side=at===d.a?d.sideA:d.sideB, lab=m.atoms[at].el+(at+1);
      why=T('Không có đồng phân hình học vì {a} có hai nhóm thế giống nhau ({g}). Điều kiện: mỗi nguyên tử C của liên kết đôi phải mang hai nhóm thế khác nhau (a ≠ b, c ≠ d).',{a:lab,g:side.map(g=>g.f).join(', ')}); }
    else why=T('Không có đồng phân hình học: một nguyên tử C của liên kết đôi chưa đủ hai nhóm thế.');
    return h+'<p class="pt-ctres no">'+esc(why)+'</p></div>'; }
  h+='<p class="pt-ctres">'+esc(T(d.type==='cis'?'Đồng phân cis: hai nhóm thế mạch chính ở cùng một phía của liên kết đôi.':'Đồng phân trans: hai nhóm thế mạch chính ở hai phía của liên kết đôi.'))+'</p>';
  if(PHANTU.build&&PHANTU.build.apply) h+='<div class="pt-bops"><button type="button" class="btn sm" id="ptFlip" data-k="'+k+'">'+esc(T('Đổi cis ↔ trans'))+'</button></div>';
  return h+'</div>'; }

function info(x){ const S=x.S, V=x.V, m=S.mol; if(!m||!m.atoms.length) return '';
  if(V.selBond>=0&&V.selBond<m.bonds.length&&!V.sel.length) return bondInfo(x,V.selBond);
  const s=V.sel.filter(i=>i<m.atoms.length);
  if(s.length!==1) return '<div class="pt-sel pt-vs"><h4>'+esc(T('Chế độ VSEPR'))+'</h4><p class="hint">'+esc(T('Bấm một nguyên tử để xem kiểu VSEPR, hình học và lai hóa.'))+'</p></div>';
  const i=s[0], a=m.atoms[i], r=G.vseprInfo(m,i), lab=a.el+(i+1);
  let h='<div class="pt-sel pt-vs"><h4>'+esc(T('Nguyên tử đang chọn'))+': '+esc(lab)+'</h4>';
  if(!r||!r.central){ const why=r&&r.why==='tm'?T('Nguyên tử kim loại chuyển tiếp: mô hình VSEPR không áp dụng (xem phần Phức chất).'):T('Nguyên tử này chỉ có một liên kết nên không phải nguyên tử trung tâm. Hãy bấm nguyên tử ở giữa.');
    return h+'<p class="hint">'+esc(why)+'</p></div>'; }
  h+='<dl class="pt-dl">'+
    '<dt>'+esc(T('Kiểu VSEPR'))+'</dt><dd><b>'+esc(sub(r.axe))+'</b>'+(r.ext?'<span class="ext">'+esc(T('Mở rộng'))+'</span>':'')+'</dd>'+
    '<dt>'+esc(T('Số liên kết'))+'</dt><dd>'+r.X+'</dd>'+
    '<dt>'+esc(T('Cặp electron không liên kết'))+'</dt><dd>'+r.E+'</dd>'+
    '<dt>'+esc(T('Hình học electron'))+'</dt><dd>'+esc(T(r.eGeom))+'</dd>'+
    '<dt>'+esc(T('Hình học phân tử'))+'</dt><dd><b>'+esc(T(r.shape))+'</b></dd>'+
    '<dt>'+esc(T('Lai hóa'))+'</dt><dd>'+esc(r.hyb||'–')+'</dd>'+
    '<dt>'+esc(T('Góc lí tưởng'))+'</dt><dd>'+esc(angText(r.ideal))+'</dd>'+
    (r.ref?'<dt>'+esc(T('Góc tham khảo'))+'</dt><dd>'+esc(angText(r.ref))+'</dd>':'')+
    '<dt>'+esc(T('Góc đo trên mô hình'))+'</dt><dd>'+esc(measText(r.measured))+'</dd></dl>';
  if(r.ext) h+='<p class="hint">'+esc(T('Dạng lai hóa sp³d, sp³d² ngoài yêu cầu của chuyên đề 10.1, chỉ để mở rộng.'))+'</p>';
  if(r.odd) h+='<p class="hint">'+esc(T('Nguyên tử có số electron lẻ: mô hình VSEPR chỉ cho kết quả gần đúng.'))+'</p>';
  return h+'</div>'; }

/* Đổi cis ↔ trans: một bước hoàn tác (qua chế độ Dựng); không có build.js thì đổi trực tiếp */
function flip(k){ const x=V0.x; if(!x||!x.S.mol) return false; let ok=false;
  const fn=m=>{ ok=G.flipCisTrans(m,k); };
  if(PHANTU.build&&PHANTU.build.apply) PHANTU.build.apply(x,fn,'flip'); else { fn(x.S.mol); x.V.redraw(); x.persist(); x.emit('flip'); }
  x.V.sel=[]; x.V.selBond=k; x.V.redraw(); x.info(); return ok; }
document.addEventListener('click',e=>{ const b=e.target.closest('#ptFlip'); if(b&&V0.x) flip(+b.dataset.k); });

function click(x,hit){ const V=x.V;
  if(hit.atom>=0){ V.sel=[hit.atom]; V.selBond=-1; }
  else if(hit.bond>=0){ V.sel=[]; V.selBond=hit.bond; }
  else { V.sel=[]; V.selBond=-1; }
  V.redraw(); x.info(); return true; }

PHANTU.addMode('vsepr','VSEPR',{
  enter(x){ V0.x=x; V0.ext=x; paintBar(); const b=bar(); if(b) b.hidden=false;
    // cặp electron không liên kết luôn hiện; nhớ lựa chọn cũ để trả lại khi rời chế độ
    V0.lp=x.V.lp; x.V.lp=true; const lp=$('#ptLP'); if(lp){ lp.setAttribute('aria-pressed','true'); }
    x.V.sigmaPi=V0.sp;
    const m=x.S.mol; if(m){ x.V.sel=x.V.sel.filter(i=>i<m.atoms.length).slice(0,1); if(!x.V.sel.length&&x.V.selBond<0){ const c=centralOf(m); if(c>=0) x.V.sel=[c]; } }
    x.V.redraw(); },
  leave(x){ const b=bar(); if(b) b.hidden=true; if(V0.lp!=null) x.V.lp=V0.lp; const lp=$('#ptLP'); if(lp){ lp.setAttribute('aria-pressed',String(!!x.V.lp)); }
    x.V.sigmaPi=false; V0.x=null; x.V.redraw(); },
  click:click,
  atomInfo:false,
  tip:'',
  hint:'Kéo để xoay · lăn chuột hoặc chụm hai ngón để phóng to · Shift + kéo hoặc kéo hai ngón để dời · bấm nguyên tử hoặc liên kết để xem thông tin · Esc bỏ chọn.',
  info:x=>info(x)
});
PHANTU.vsepr={centralOf:centralOf,flip:flip,get sp(){ return V0.sp; },setSP(v){ V0.sp=!!v; store.set('phantu.sp',V0.sp); applySP(); },get ct(){ return ctOn(); }};
})();
