/* Cấu trúc phân tử – hình học phân tử trong chế độ Xem (ghép sau build.js). Trước phiên bản 133 là chế độ VSEPR riêng; An Yênnn duyệt gộp
   vào Xem ngày 27/12/2026 (phương án A). PHANTU.setMode('vsepr'), nguồn mode:'vsepr' của Mô phỏng và trạng thái đã lưu vẫn dùng được: thành Xem, nút Hình học.
   Nút #ptTool (nhớ ở phantu.tool): Hình học (mặc định) – bấm nguyên tử xem AXₙEₘ, hình học electron, hình học phân tử, lai hóa, góc (PT_GEOM.vseprInfo),
   bấm liên kết xem loại, σ / π, nhóm thế, đổi cis ↔ trans; mở phân tử thì chọn sẵn nguyên tử trung tâm. Đo – chọn 2, 3, 4 nguyên tử (ui.js lo).
   Nút Liên kết σ / π (#ptSP, phantu.sp, chỉ ở Xem): vạch σ xanh nét liền, π cam nét đứt, chú giải và số σ, π ở khung thông tin.
   Nút Nhãn cis/trans (#ptCT): bật mặc định ở Xem (phantu.ctVs), tắt ở Dựng (phantu.ctXem); đổi cis ↔ trans là một bước hoàn tác qua PHANTU.build.apply. */
(function(){
if(!window.PHANTU||!PHANTU.addMode) return;
const M=window.PT_MODEL, G=window.PT_GEOM;
const T=(s,o)=>window.I18N?I18N.t(s,o):s;
const V0={x:null,ext:null,tool:store.get('phantu.tool','hinh')==='do'?'do':'hinh',sp:store.get('phantu.sp',false)===true,ctVs:store.get('phantu.ctVs',true)!==false,ctXem:store.get('phantu.ctXem',false)===true};
const sub=t=>String(t).replace(/\d+/g,n=>M.sub(n));

function paintBar(){ const on=!!V0.x, tl=$('#ptTool'), sp=$('#ptSP');
  if(tl){ tl.hidden=!on; if(on) seg(tl,[['hinh','Hình học'],['do','Đo']],V0.tool,k=>setTool(k)); }
  if(sp){ sp.hidden=!on; sp.setAttribute('aria-pressed',String(V0.sp));
    if(!sp.dataset.wired){ sp.dataset.wired='1'; sp.addEventListener('click',()=>{ V0.sp=!V0.sp; store.set('phantu.sp',V0.sp); applySP(); }); } } }
function applySP(){ const x=V0.x; if(!x) return; x.V.sigmaPi=V0.sp; paintBar(); x.V.redraw(); x.info(); }
/* đổi việc khi bấm nguyên tử: Hình học hoặc Đo */
function setTool(k){ V0.tool=k==='do'?'do':'hinh'; store.set('phantu.tool',V0.tool); const x=V0.x; if(!x) return; x.V.selBond=-1; if(V0.tool==='do') x.V.sel=[]; else pickCentral(x,true); paintBar(); x.V.redraw(); x.info(); x.bar(); }
function pickCentral(x,keep){ const V=x.V, m=x.S.mol; if(!m) return; if(keep) V.sel=V.sel.filter(i=>i<m.atoms.length).slice(0,1); if(V.sel.length||V.selBond>=0) return; const c=centralOf(m); if(c>=0) V.sel=[c]; }
const spLegend=m=>{ if(!V0.sp) return ''; const r=G.sigmaPi(m); return '<p class="pt-sp-leg" id="ptSPLeg"><span><i class="s"></i>σ</span><span><i class="p"></i>π</span><span id="ptSPCount"><b>'+r.sigma+'</b> σ · <b>'+r.pi+'</b> π</span></p>'; };

/* ---------- nhãn cis / trans (mọi chế độ) ---------- */
const ctOn=()=>PHANTU.mode!=='dung'?V0.ctVs:V0.ctXem;
function ctButton(){ const bt=$('#ptCT'); if(!bt) return null;
  if(!bt.dataset.wired){ bt.dataset.wired='1'; bt.hidden=false;
    bt.addEventListener('click',()=>{ if(PHANTU.mode!=='dung'){ V0.ctVs=!V0.ctVs; store.set('phantu.ctVs',V0.ctVs); } else { V0.ctXem=!V0.ctXem; store.set('phantu.ctXem',V0.ctXem); } tags(); }); }
  return bt; }
function tags(){ const bt=ctButton(), V=PHANTU.view, m=PHANTU.mol&&PHANTU.mol(); if(bt) bt.setAttribute('aria-pressed',String(ctOn())); if(!V||(PHANTU.modeOwns&&PHANTU.modeOwns('tags'))) return;
  V.tags=ctOn()&&m?G.ctLabels(m).map(r=>({k:r.k,t:r.type,c:r.type==='cis'?'#5F3DC4':'#0B7285'})):[];
  const nt=noteOf(); if(nt&&PHANTU.mode!=='dung') V.tags.push({k:nt.bond,t:nt.tag,c:'#A61E4D',o:26}); V.redraw(); }
/* liên kết cho nhận được chỉ ra bằng nhãn (ion ammonium – L15) */
const noteOf=()=>{ const L=window.PT_LIB, k=PHANTU.state&&PHANTU.state.k; return L&&L.note&&k&&L.note[k]||null; };
PHANTU.onChange(e=>{ if(e.reason==='opening') return; tags();
  if(!V0.x||e.reason!=='open'||V0.tool!=='hinh') return; pickCentral(V0.x); V0.x.V.redraw(); V0.x.info(); });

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
  const lg=spLegend(m), DO='Bấm 2 nguyên tử để đo độ dài, 3 nguyên tử để đo góc, 4 nguyên tử để đo góc nhị diện.';
  if(V0.tool==='do') return lg+(V.sel.length===1?'<p class="hint">'+esc(T(DO))+'</p>':'');
  return lg+geo(x); }
function geo(x){ const S=x.S, V=x.V, m=S.mol;
  if(V.selBond>=0&&V.selBond<m.bonds.length&&!V.sel.length) return bondInfo(x,V.selBond);
  const s=V.sel.filter(i=>i<m.atoms.length);
  if(s.length!==1) return '<div class="pt-sel pt-vs"><h4>'+esc(T('Hình học phân tử'))+'</h4><p class="hint">'+esc(T('Bấm một nguyên tử để xem kiểu VSEPR, hình học và lai hóa; bấm một liên kết để xem loại liên kết, đồng phân cis / trans.'))+'</p></div>';
  const i=s[0], a=m.atoms[i], r=G.vseprInfo(m,i), lab=a.el+(i+1);
  let h='<div class="pt-sel pt-vs"><h4>'+esc(T('Nguyên tử đang chọn'))+': '+esc(lab)+'</h4>', e1='<dt>'+esc(T('Nguyên tố'))+'</dt><dd>'+esc(M.elLabel(a.el,window.I18N&&I18N.lang?I18N.lang():'vi'))+', Z = '+PT_DATA.get(a.el).Z+'</dd>';
  if(!r||!r.central){ const why=r&&r.why==='tm'?T('Nguyên tử kim loại chuyển tiếp: mô hình VSEPR không áp dụng (xem phần Phức chất).'):T('Nguyên tử này chỉ có một liên kết nên không phải nguyên tử trung tâm. Hãy bấm nguyên tử ở giữa.');
    return h+'<dl class="pt-dl">'+e1+'<dt>'+esc(T('Số liên kết'))+'</dt><dd>'+M.nb(m,i).length+'</dd></dl><p class="hint">'+esc(why)+'</p></div>'; }
  h+='<dl class="pt-dl">'+e1+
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

function click(x,hit){ const V=x.V; if(V0.tool==='do') return false;   // ui.js chọn 1 – 4 nguyên tử để đo
  if(hit.atom>=0){ V.sel=[hit.atom]; V.selBond=-1; }
  else if(hit.bond>=0){ V.sel=[]; V.selBond=hit.bond; }
  else { V.sel=[]; V.selBond=-1; }
  V.redraw(); x.info(); return true; }

PHANTU.extendMode('xem',{
  enter(x){ V0.x=x; V0.ext=x; if(V0.tool==='do'){ x.V.sel=[]; x.V.selBond=-1; } else pickCentral(x,true); x.V.sigmaPi=V0.sp; paintBar(); x.V.redraw(); },
  leave(x){ x.V.sigmaPi=false; x.V.selBond=-1; V0.x=null; paintBar(); x.V.redraw(); },
  click:click,
  atomInfo:false,
  tip:()=>V0.tool==='do'?'Bấm 2 nguyên tử để đo độ dài, 3 nguyên tử để đo góc, 4 nguyên tử để đo góc nhị diện.':'',
  hint:()=>V0.tool==='do'?'':'Kéo để xoay · lăn chuột hoặc chụm hai ngón để phóng to · Shift + kéo hoặc kéo hai ngón để dời · bấm nguyên tử hoặc liên kết để xem thông tin · Esc bỏ chọn.',
  info:x=>info(x)
});
PHANTU.vsepr={get tool(){ return V0.tool; },setTool:setTool,centralOf:centralOf,flip:flip,get sp(){ return V0.sp; },setSP(v){ V0.sp=!!v; store.set('phantu.sp',V0.sp); applySP(); },get ct(){ return ctOn(); }};
})();
