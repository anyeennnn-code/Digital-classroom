/* Cấu trúc phân tử – chế độ Dựng (đợt 2, phiên bản 103). Đăng kí chế độ với ui.js qua PHANTU.addMode;
   trạng thái và bộ vẽ lấy từ đối số x của các móc (x.S, x.V, x.info(), x.persist(), x.emit(), x.renderLib()).
   Việc 1: thanh chế độ Xem · Dựng. Việc 2: bảng nguyên tố nhanh, bấm chỗ trống thêm nguyên tử, bấm nguyên tử thay nguyên tố.
   Việc 3: kéo nguyên tử → nguyên tử tạo liên kết đơn, kéo nguyên tử → chỗ trống thêm nguyên tử nối vào (hướng VSEPR gần chỗ thả nhất),
   bấm liên kết đổi bậc 1 → 2 → 3 → 1; kéo bắt đầu ở chỗ trống vẫn xoay; chạm tay như chuột.
   Việc 4: Xóa (nút, phím Delete / Backspace) nguyên tử đang chọn kèm H của nó, hoặc liên kết đang chọn; điện tích hình thức −3…+3.
   Việc 5: công tắc “Tự thêm H” (mặc định bật, nhớ ở phantu.autoH): sau mỗi thao tác chỉ thêm / bỏ H trên nguyên tử nặng vừa đổi
   (PT_GEOM.fixHydrogens), tọa độ nguyên tử nặng giữ nguyên; xóa một H thì không tự thêm lại.
   Việc 6: hoàn tác / làm lại 100 bước (PT_MODEL.History: ảnh chụp phân tử + khóa thư viện, tên): nút và Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z
   (⌘ trên máy Mac) khi phân hệ đang hiện và không gõ trong ô nhập; mở phân tử khác thì xóa lịch sử, đổi chế độ thì giữ.
   Việc 7: nút Kiểm tra cấu trúc – viền đỏ nguyên tử thiếu / thừa hóa trị, câu giải thích ở khung thông tin (PT_MODEL.checkMessages),
   không tự sửa; sửa phân tử thì bỏ kết quả cũ. Việc 8: nút Làm đẹp theo VSEPR (PT_GEOM.relax, một bước hoàn tác).
   Việc 9: gắn nhanh −CH₃, −OH, −NH₂, −COOH, −C₆H₅ vào nguyên tử đang chọn (PT_GEOM.attachGroup: thay một H nếu có).
   Việc 10: phân tử tự dựng – tên hiển thị là công thức (ui.js), nút Phân tử mới (hoàn tác được).
   Việc 11: hộp thoại Bảng tuần hoàn – 48 nguyên tố của PT_DATA theo vị trí (PT_DATA.pos), tên theo TT32; chọn xong thành nguyên tố đang chọn; Esc đóng. */
(function(){
if(!window.PHANTU||!PHANTU.addMode) return;
const D=window.PT_DATA, M=window.PT_MODEL, G=window.PT_GEOM;
const T=(s,o)=>window.I18N?I18N.t(s,o):s;
/* bảng nguyên tố nhanh (theo kế hoạch); nguyên tố khác chọn ở hộp Bảng tuần hoàn (Việc 11) */
const QUICK=['H','C','N','O','F','P','S','Cl','Br','I','B','Na'];
const QMIN=-3, QMAX=3;
const el0=store.get('phantu.el','C');
const B={el:D.E[el0]?el0:'C', autoH:store.get('phantu.autoH',true)!==false, built:false, x:null, ext:null};
const HIST=new M.History(100);
const GRP=[['CH3','−CH₃'],['OH','−OH'],['NH2','−NH₂'],['COOH','−COOH'],['C6H5','−C₆H₅']];
const bar=()=>$('#ptBuildBar');
const SIGN=q=>q>0?'+'+q:q<0?'−'+(-q):'0';

function paintBar(){ const b=bar(); if(!b) return;
  if(!B.built){ B.built=true;
    b.innerHTML='<span class="pt-blab">'+esc(T('Nguyên tố'))+'</span><div class="pt-els" id="ptEls" role="group" aria-label="'+esc(T('Nguyên tố'))+'">'+
      QUICK.map(s=>{ const e=D.get(s); return '<button type="button" class="pt-el" data-el="'+s+'" title="'+esc(e.n)+'" style="--elc:'+e.c+'">'+s+'</button>'; }).join('')+
        '<button type="button" class="pt-el" id="ptElX" hidden></button>'+
        '<button type="button" class="btn sm" id="ptPTBtn" aria-haspopup="dialog">'+esc(T('Bảng tuần hoàn'))+'</button></div>'+
      '<div class="pt-bops">'+
        '<button type="button" class="btn sm" id="ptAutoH" aria-pressed="true">'+esc(T('Tự thêm H'))+'</button>'+
        '<span class="pt-q" role="group" aria-label="'+esc(T('Điện tích hình thức'))+'"><span class="pt-blab">'+esc(T('Điện tích'))+'</span>'+
          '<button type="button" class="btn sm" id="ptQm" aria-label="'+esc(T('Giảm điện tích'))+'">−</button><output id="ptQv">0</output>'+
          '<button type="button" class="btn sm" id="ptQp" aria-label="'+esc(T('Tăng điện tích'))+'">+</button></span>'+
        '<button type="button" class="btn sm" id="ptNew">'+esc(T('Phân tử mới'))+'</button>'+
        '<button type="button" class="btn sm" id="ptDel">'+esc(T('Xóa'))+'</button>'+
        '<button type="button" class="btn sm" id="ptUndo" title="Ctrl+Z">'+esc(T('Hoàn tác'))+'</button>'+
        '<button type="button" class="btn sm" id="ptRedo" title="Ctrl+Y">'+esc(T('Làm lại bước'))+'</button>'+
      '</div>'+
      '<div class="pt-bops">'+
        '<button type="button" class="btn sm" id="ptCheck">'+esc(T('Kiểm tra cấu trúc'))+'</button>'+
        '<button type="button" class="btn sm" id="ptTidy">'+esc(T('Làm đẹp theo VSEPR'))+'</button>'+
        '<span class="pt-gq" role="group" aria-label="'+esc(T('Gắn nhóm'))+'"><span class="pt-blab">'+esc(T('Gắn nhóm'))+'</span>'+
          GRP.map(g=>'<button type="button" class="btn sm pt-gb" data-g="'+g[0]+'">'+g[1]+'</button>').join('')+'</span>'+
      '</div>'+
      '<p class="pt-bhint">'+esc(T('Bấm chỗ trống để thêm nguyên tử; bấm một nguyên tử để đổi thành nguyên tố đang chọn.'))+' '+esc(T('Kéo từ nguyên tử sang nguyên tử để nối liên kết, kéo ra chỗ trống để thêm nguyên tử nối vào; bấm liên kết để đổi đơn → đôi → ba.'))+' '+esc(T('Phím Delete xóa nguyên tử hoặc liên kết đang chọn.'))+'</p>';
    b.addEventListener('click',e=>{ if(e.target.closest('#ptPTBtn')){ ptOpen(); return; } const k=e.target.closest('.pt-el'); if(k){ B.el=k.dataset.el; store.set('phantu.el',B.el); paintBar(); return; }
      const id=e.target.closest('button')&&e.target.closest('button').id; if(!B.x) return;
      if(id==='ptAutoH'){ B.autoH=!B.autoH; store.set('phantu.autoH',B.autoH); paintBar(); }
      else if(id==='ptQm') setCharge(B.x,-1); else if(id==='ptQp') setCharge(B.x,1); else if(id==='ptDel') del(B.x); else if(id==='ptNew') newMol(B.x); else if(id==='ptCheck') runCheck(B.x); else if(id==='ptTidy') tidy(B.x); else if(e.target.closest('.pt-gb')) group(B.x,e.target.closest('.pt-gb').dataset.g); else if(id==='ptUndo') undo(B.x,false); else if(id==='ptRedo') undo(B.x,true); }); }
  const ex=$('#ptElX'); if(ex){ const inQ=QUICK.indexOf(B.el)>=0, e=D.get(B.el); ex.hidden=inQ; if(!inQ){ ex.dataset.el=B.el; ex.textContent=B.el; ex.title=e.n; ex.style.setProperty('--elc',e.c); } }
  $$('.pt-el',b).forEach(k=>k.setAttribute('aria-pressed',String(k.dataset.el===B.el)));
  const ah=$('#ptAutoH'); if(ah) ah.setAttribute('aria-pressed',String(B.autoH));
  const x=B.x, at=x&&x.S.mol&&x.V.sel.length===1?x.S.mol.atoms[x.V.sel[0]]:null, one=at?x.V.sel[0]:-1, q=at?(at.q||0):0;
  const qv=$('#ptQv'); if(qv) qv.textContent=one>=0?SIGN(q):'–';
  const qm=$('#ptQm'), qp=$('#ptQp'); if(qm) qm.disabled=one<0||q<=QMIN; if(qp) qp.disabled=one<0||q>=QMAX;
  const n1=!!at; $$('.pt-gb',b).forEach(g=>{ g.disabled=!n1; });
  const nw=$('#ptNew'); if(nw) nw.disabled=!(x&&x.S.mol&&x.S.mol.atoms.length);
  const mm=x&&x.S.mol, ck=$('#ptCheck'), td=$('#ptTidy'); if(ck) ck.disabled=!(mm&&mm.atoms.length); if(td) td.disabled=!(mm&&mm.atoms.length>1);
  const ud=$('#ptUndo'), rd=$('#ptRedo'); if(ud) ud.disabled=!HIST.u.length; if(rd) rd.disabled=!HIST.r.length;
  const m=x&&x.S.mol, dl=$('#ptDel'); if(dl) dl.disabled=!(m&&(x.V.sel.some(i=>i<m.atoms.length)||(x.V.selBond>=0&&x.V.selBond<m.bonds.length))); }

/* mọi thao tác sửa đi qua đây: phân tử thư viện bị sửa thì thành phân tử tự dựng (giữ góc nhìn) */
const snap=S=>({mol:S.mol||M.make(),k:S.k,name:S.name,file:S.file});
function edit(x,fn,reason){ const S=x.S, V=x.V; if(!S.mol){ S.mol=M.make(); V.mol=S.mol; }
  HIST.push(snap(S)); clearCheck(x);
  const r=fn(S.mol);
  V.sel=V.sel.filter(i=>i<S.mol.atoms.length); if(V.selBond>=S.mol.bonds.length) V.selBond=-1;
  if(S.k){ S.k=null; S.file=true; S.name=null; x.renderLib(); }   // tên hiển thị là công thức (ui.js)
  V.mol=S.mol; V.redraw(); x.info(); x.persist(); x.emit(reason||'edit'); paintBar(); return r; }
/* Tự thêm H trên các nguyên tử vừa đổi; trả bảng chỉ số cũ → mới (bỏ H làm dời chỉ số) */
function fixH(m,idx,toward){ if(!B.autoH) return null; return G.fixHydrogens(m,idx,{tidy:true,toward:toward}).map; }
const remap=(map,i)=>map?map[i]:i;
/* giữ khung nhìn ổn định khi dựng: chỉ nới bán kính khi nguyên tử mới ra ngoài */
function keepInView(V,p){ const d=G.len(G.sub(p,V.b.c)); if(d>V.b.r*0.9) V.b={c:V.b.c,r:d/0.9}; }
function keepAll(V,m){ m.atoms.forEach(a=>keepInView(V,[a.x,a.y,a.z])); }
const done=(x,sel,bond)=>{ x.V.sel=sel||[]; x.V.selBond=bond==null?-1:bond; x.V.redraw(); x.info(); paintBar(); };

function click(x,hit,p){ const S=x.S, V=x.V;
  if(hit.bond>=0&&hit.atom<0){ let k=hit.bond;
    edit(x,m=>{ const b=m.bonds[k]; M.cycleBond(m,k); const mp=fixH(m,[b.a,b.b]); if(mp) k=M.bondIndex(m,mp[b.a],mp[b.b]); },'bond');
    done(x,[],k); return true; }
  if(hit.atom>=0){ const a=S.mol.atoms[hit.atom];
    if(a.el===B.el){ done(x,[hit.atom]); return true; }
    let i=hit.atom; edit(x,m=>{ m.atoms[i].el=B.el; i=remap(fixH(m,[i]),i); },'element'); keepAll(V,S.mol); done(x,[i]); return true; }
  const empty=!S.mol||!S.mol.atoms.length;
  if(empty) V.b={c:[0,0,0],r:4};
  const pos=empty?[0,0,0]:V.unproject(p[0],p[1]);
  let i=-1; edit(x,m=>{ i=M.addAtom(m,B.el,pos); i=remap(fixH(m,[i]),i); },'add'); keepAll(V,S.mol); done(x,[i]); return true; }

/* kéo từ nguyên tử from: thả lên nguyên tử khác → liên kết đơn (đã có thì thôi); thả ra chỗ trống → nguyên tử mới nối vào */
function bondDrag(x,from,to,p){ const S=x.S, V=x.V; if(!S.mol||from<0||from>=S.mol.atoms.length) return;
  const P=i=>{ const a=S.mol.atoms[i]; return [a.x,a.y,a.z]; };
  if(to>=0){ if(to===from||M.bondIndex(S.mol,from,to)>=0) return;
    const tw={}; tw[from]=G.sub(P(to),P(from)); tw[to]=G.sub(P(from),P(to)); let k=-1;
    edit(x,m=>{ M.setBond(m,from,to,1); const mp=fixH(m,[from,to],tw); k=M.bondIndex(m,remap(mp,from),remap(mp,to)); },'bond'); done(x,[],k); return; }
  const src=P(from);
  // chỗ thả: điểm trên mặt phẳng nhìn qua nguyên tử nguồn; hướng ưu tiên từ nguồn tới đó
  const zv=G.dot(V.R[2],G.sub(src,V.b.c)), drop=V.unproject(p[0],p[1],zv), pref=G.sub(drop,src), hasPref=G.len(pref)>1e-6;
  let j=-1;
  edit(x,m=>{
    // Tự thêm H bật và nguyên tử nguồn có H: H gần chỗ thả nhất đổi thành nguyên tử mới (đúng chỗ, đúng góc)
    const hs=B.autoH?M.nb(m,from).filter(n=>m.atoms[n.j].el==='H'&&M.nb(m,n.j).length===1).map(n=>n.j):[];
    if(hs.length){ const u=hasPref?G.unit(pref):null; let h=hs[0], best=-2; if(u) hs.forEach(k=>{ const d=G.dot(G.unit(G.sub(P(k),src)),u); if(d>best){ best=d; h=k; } });
      const dir=G.unit(G.sub(P(h),src)), L=G.bondLen(m.atoms[from].el,B.el,1), q=G.add(src,G.mul(dir,L)); const a=m.atoms[h]; a.el=B.el; a.x=q[0]; a.y=q[1]; a.z=q[2]; a.q=0; j=h; }
    else j=G.attach(m,from,B.el,1,hasPref?pref:null);
    j=remap(fixH(m,[j,from]),j); },'attach');
  keepAll(V,S.mol); done(x,[j]); }

/* Việc 4: xóa nguyên tử đang chọn (kèm H của nó) hoặc liên kết đang chọn */
function del(x){ const S=x.S, V=x.V; if(!S.mol) return false;
  if(V.selBond>=0&&V.selBond<S.mol.bonds.length){ const b=S.mol.bonds[V.selBond];
    edit(x,m=>{ M.setBond(m,b.a,b.b,0); fixH(m,[b.a,b.b]); },'delete'); done(x,[]); return true; }
  const sel=V.sel.filter(i=>i<S.mol.atoms.length); if(!sel.length) return false;
  edit(x,m=>{ const ids=M.withH(m,sel), gone=new Set(ids);
    // nguyên tử nặng bên cạnh mất liên kết thì được thêm H lại; xóa chính H thì không thêm lại
    const nbh=[]; ids.forEach(i=>{ if(m.atoms[i].el==='H') return; M.nb(m,i).forEach(n=>{ if(!gone.has(n.j)&&m.atoms[n.j].el!=='H') nbh.push(n.j); }); });
    const mp=M.removeAtoms(m,ids); fixH(m,nbh.map(i=>mp[i]).filter(i=>i>=0)); },'delete');
  done(x,[]); return true; }

/* Việc 4: điện tích hình thức của nguyên tử đang chọn */
function setCharge(x,d){ const S=x.S, V=x.V; if(!S.mol||V.sel.length!==1) return false; let i=V.sel[0]; const a=S.mol.atoms[i]; if(!a) return false;
  const q=Math.max(QMIN,Math.min(QMAX,(a.q||0)+d)); if(q===(a.q||0)) return false;
  edit(x,m=>{ m.atoms[i].q=q; i=remap(fixH(m,[i]),i); },'charge'); keepAll(V,S.mol); done(x,[i]); return true; }

/* phím Delete / Backspace: chỉ khi đang mở phân hệ ở chế độ Dựng và không gõ trong ô nhập */
const typing=t=>t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
/* Việc 11: hộp thoại Bảng tuần hoàn */
let ptBox=null, ptBack=null;
function setEl(s){ if(!D.E[s]) return false; B.el=s; store.set('phantu.el',s); paintBar(); return true; }
function ptOpen(){ const host=$('#v-phan-tu'); if(!host) return; const lang=window.I18N&&I18N.lang?I18N.lang():'vi';
  if(!ptBox){ ptBox=document.createElement('div'); ptBox.className='pt-ptwrap'; ptBox.hidden=true; host.appendChild(ptBox);
    ptBox.addEventListener('click',e=>{ if(e.target===ptBox){ ptClose(); return; } if(e.target.closest('.pt-ptx')){ ptClose(); return; }
      const c=e.target.closest('.pt-pc'); if(c){ setEl(c.dataset.el); ptClose(); } });
    ptBox.addEventListener('mouseover',e=>{ const c=e.target.closest('.pt-pc'); if(c) ptName(c.dataset.el); });
    ptBox.addEventListener('focusin',e=>{ const c=e.target.closest('.pt-pc'); if(c) ptName(c.dataset.el); });
    ptBox.addEventListener('keydown',e=>{ if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); ptClose(); } }); }
  let cells='';
  D.LIST.forEach(e=>{ const ps=D.pos(e.Z); if(!ps||!ps[0]) return;
    cells+='<button type="button" class="pt-pc'+(e.s===B.el?' on':'')+'" data-el="'+e.s+'" style="grid-column:'+ps[0]+';grid-row:'+(ps[1]+1)+';--elc:'+e.c+'" aria-label="'+esc(e.s+' – '+M.elName(e.s,lang)+', Z = '+e.Z)+'" aria-pressed="'+(e.s===B.el)+'"><small>'+e.Z+'</small><b>'+e.s+'</b></button>'; });
  let heads=''; for(let g=1;g<=18;g++) heads+='<span class="pt-ph" style="grid-column:'+g+';grid-row:1">'+g+'</span>';
  ptBox.innerHTML='<div class="pt-ptdlg" role="dialog" aria-modal="true" aria-label="'+esc(T('Bảng tuần hoàn'))+'">'+
    '<div class="pt-pthead"><h3>'+esc(T('Bảng tuần hoàn'))+'</h3><button type="button" class="btn sm pt-ptx">'+esc(T('Đóng'))+'</button></div>'+
    '<p class="hint">'+esc(T('Chọn một nguyên tố để dựng. Bảng chỉ có các nguyên tố phân hệ có dữ liệu (chu kì 1–5 và một số nguyên tố chu kì 6).'))+'</p>'+
    '<p class="pt-pthint">'+esc(T('Vuốt ngang để xem cả bảng.'))+'</p>'+
    '<div class="pt-ptscroll"><div class="pt-ptgrid">'+heads+cells+'</div></div>'+
    '<p class="pt-ptname" aria-live="polite"></p></div>';
  ptBox.hidden=false; ptName(B.el); const on=ptBox.querySelector('.pt-pc.on')||ptBox.querySelector('.pt-pc');
  // luôn mở ở cột 1 (màn hẹp bảng cuộn ngang trong hộp): đặt tiêu điểm mà không cuộn theo
  if(on) on.focus({preventScroll:true}); const sc=ptBox.querySelector('.pt-ptscroll'); if(sc) sc.scrollLeft=0; }
function ptName(s){ const el=ptBox&&ptBox.querySelector('.pt-ptname'); if(!el||!D.E[s]) return; const e=D.get(s), lang=window.I18N&&I18N.lang?I18N.lang():'vi';
  el.textContent=s+' – '+M.elName(s,lang)+' · Z = '+e.Z+' · '+vn(e.m,3)+' g/mol'; }
function ptClose(){ if(!ptBox||ptBox.hidden) return; ptBox.hidden=true; const bt=$('#ptPTBtn'); if(bt) bt.focus(); }

/* Việc 10: Phân tử mới – xóa khung (hoàn tác được) */
function newMol(x){ const S=x.S, V=x.V; if(!S.mol||!S.mol.atoms.length) return false;
  edit(x,m=>{ M.removeAtoms(m,m.atoms.map((_,i)=>i)); S.k=null; S.file=true; S.name=null; },'new'); V.b={c:[0,0,0],r:4}; x.renderLib(); done(x,[]); return true; }
/* Việc 7: Kiểm tra cấu trúc – chỉ báo, không sửa */
const BAD='#E03131';
function clearCheck(x){ if(!B.chk) return; B.chk=null; if(x&&x.V){ x.V.halo={}; x.V.redraw(); } }
function runCheck(x){ const S=x.S, V=x.V; if(!S.mol||!S.mol.atoms.length) return null; const r=M.check(S.mol);
  B.chk={r:r}; V.halo={}; r.issues.forEach(it=>{ V.halo[it.i]=BAD; });
  V.redraw(); x.info(); return r; }
function chkInfo(x){ if(!B.chk||!x.S.mol) return ''; const ok=B.chk.r.ok, lang=window.I18N&&I18N.lang?I18N.lang():'vi';   // câu theo ngôn ngữ đang chọn
  return '<div class="pt-chk '+(ok?'ok':'bad')+'" role="status"><h4>'+esc(T(ok?'Đạt':'Chưa đạt'))+' · '+esc(T('Kiểm tra cấu trúc'))+'</h4><ul data-noi18n>'+M.checkMessages(x.S.mol,B.chk.r,lang).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>'+
    (ok?'':'<p class="hint">'+esc(T('Nguyên tử có viền đỏ là chỗ cần sửa. Máy chỉ chỉ ra lỗi, không tự sửa.'))+'</p>')+'</div>'; }
/* Việc 8: Làm đẹp theo VSEPR */
function tidy(x){ const S=x.S; if(!S.mol||S.mol.atoms.length<2) return false; const t0=performance.now();
  edit(x,m=>{ G.relax(m); },'tidy'); keepAll(x.V,S.mol); B.tidyMs=performance.now()-t0; done(x,x.V.sel.filter(i=>i<S.mol.atoms.length)); return true; }
/* Việc 9: gắn nhanh nhóm vào nguyên tử đang chọn */
function group(x,g){ const S=x.S, V=x.V; if(!S.mol||V.sel.length!==1) return false; let i=V.sel[0]; if(!S.mol.atoms[i]) return false;
  edit(x,m=>{ const r=G.attachGroup(m,i,g); if(r) i=remap(fixH(m,[r.atom]),r.atom); },'group'); keepAll(V,S.mol); done(x,[i]); return true; }

/* Việc 6: hoàn tác / làm lại; trả false khi không còn bước */
function undo(x,redo){ if(!x) return false; const S=x.S, V=x.V; const o=redo?HIST.redo(snap(S)):HIST.undo(snap(S)); if(!o) return false; clearCheck(x);
  S.mol=o.mol; S.k=o.k||null; S.name=o.name; S.file=o.file; V.mol=S.mol; keepAll(V,S.mol);
  x.renderLib(); x.persist(); x.emit(redo?'redo':'undo'); done(x,[]); return true; }
document.addEventListener('keydown',e=>{ if(location.hash!=='#phan-tu'||typing(e.target)||PHANTU.exclusive||PHANTU.modeOwns('undo')) return;   // đang xem tinh thể, phức chất: chế độ đó tự lo hoàn tác
  const k=(e.key||'').toLowerCase(), mod=(e.ctrlKey||e.metaKey)&&!e.altKey;
  if(mod&&(k==='z'||k==='y')){ const r=k==='y'||e.shiftKey; if(undo(B.x||B.ext,r)) e.preventDefault(); return; }
  if(!B.x||PHANTU.mode!=='dung') return;
  if((e.key==='Delete'||e.key==='Backspace')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ if(del(B.x)) e.preventDefault(); } });

PHANTU.onChange(e=>{ if(e.reason==='open'){ HIST.clear(); clearCheck(B.x||B.ext); } if(B.x) paintBar(); });
PHANTU.addMode('dung','Dựng',{
  enter(x){ B.x=x; B.ext=x; paintBar(); const b=bar(); if(b) b.hidden=false; x.V.editDrag=true; },
  info:x=>chkInfo(x),
  leave(x){ clearCheck(x); ptClose(); const b=bar(); if(b) b.hidden=true; x.V.editDrag=false; x.V.selBond=-1; x.V.redraw(); B.x=null; },
  click:(x,h,p)=>{ const r=click(x,h,p); paintBar(); return r; },
  bondDrag:bondDrag
});
/* cho kiểm thử */
PHANTU.build={get el(){ return B.el; },setEl:setEl,QUICK:QUICK,openTable:()=>ptOpen(),closeTable:()=>ptClose(),
  get autoH(){ return B.autoH; },setAutoH(v){ B.autoH=!!v; store.set('phantu.autoH',B.autoH); paintBar(); },apply:(x,fn,reason)=>{ B.ext=B.ext||x; return edit(x,fn,reason); },del:()=>B.x?del(B.x):false,newMol:()=>B.x?newMol(B.x):false,check:()=>B.x?runCheck(B.x):null,tidy:()=>B.x?tidy(B.x):false,group:g=>B.x?group(B.x,g):false,get tidyMs(){ return B.tidyMs; },get chk(){ return B.chk; },undo:()=>undo(B.x||B.ext,false),redo:()=>undo(B.x||B.ext,true),get steps(){ return [HIST.u.length,HIST.r.length]; },charge:d=>B.x?setCharge(B.x,d):false};
})();
