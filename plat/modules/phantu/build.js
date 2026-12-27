/* Cấu trúc phân tử – chế độ Dựng (đợt 2, phiên bản 103). Đăng kí chế độ với ui.js qua PHANTU.addMode;
   trạng thái và bộ vẽ lấy từ đối số x của các móc (x.S, x.V, x.info(), x.persist(), x.emit(), x.renderLib()).
   Việc 1: thanh chế độ Xem · Dựng. Việc 2: bảng nguyên tố nhanh, bấm chỗ trống thêm nguyên tử, bấm nguyên tử thay nguyên tố.
   Việc 3: kéo nguyên tử → nguyên tử tạo liên kết đơn, kéo nguyên tử → chỗ trống thêm nguyên tử nối vào (hướng VSEPR gần chỗ thả nhất),
   bấm liên kết đổi bậc 1 → 2 → 3 → 1; kéo bắt đầu ở chỗ trống vẫn xoay; chạm tay như chuột.
   Việc 4: Xóa (nút, phím Delete / Backspace) nguyên tử đang chọn kèm H của nó, hoặc liên kết đang chọn; điện tích hình thức −3…+3.
   Việc 5: công tắc “Tự thêm H” (mặc định bật, nhớ ở phantu.autoH): sau mỗi thao tác chỉ thêm / bỏ H trên nguyên tử nặng vừa đổi
   (PT_GEOM.fixHydrogens), tọa độ nguyên tử nặng giữ nguyên; xóa một H thì không tự thêm lại.
   Việc 6: hoàn tác / làm lại 100 bước (PT_MODEL.History: ảnh chụp phân tử + khóa thư viện, tên): nút và Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z
   (⌘ trên máy Mac) khi phân hệ đang hiện và không gõ trong ô nhập; mở phân tử khác thì phân tử tự dựng đang mở được đưa vào lịch sử
   nên Hoàn tác lấy lại được (phiên bản 133), đổi chế độ thì giữ.
   Việc 7: nút Kiểm tra cấu trúc – viền đỏ nguyên tử thiếu / thừa hóa trị, câu giải thích ở khung thông tin (PT_MODEL.checkMessages),
   không tự sửa; sửa phân tử thì bỏ kết quả cũ. Việc 8: nút Làm đẹp theo VSEPR (PT_GEOM.relax, một bước hoàn tác).
   Việc 9: gắn nhanh −CH₃, −OH, −NH₂, −COOH, −C₆H₅ vào nguyên tử đang chọn (PT_GEOM.attachGroup: thay một H nếu có).
   Việc 10: phân tử tự dựng – tên hiển thị là công thức (ui.js), nút Phân tử mới (hoàn tác được).
   Việc 11: hộp thoại Bảng tuần hoàn – chọn xong thành nguyên tố đang chọn; Esc đóng. Từ phiên bản 133: đủ 118 nguyên tố (bang_th.js) và khung thông tin
   (nguyên tử khối, nhóm, chu kì, cấu hình electron, độ âm điện, số oxi hóa…); nguyên tố chưa có bán kính cộng hóa trị chỉ xem.
   Phiên bản 133: công cụ Chọn (B.pick) để chọn nguyên tử, liên kết mà không sửa; viền đỏ ngay khi thừa hóa trị; Kiểm tra cấu trúc xét thêm chất có thật (PT_REAL). */
(function(){
if(!window.PHANTU||!PHANTU.addMode) return;
const D=window.PT_DATA, M=window.PT_MODEL, G=window.PT_GEOM;
const T=(s,o)=>window.I18N?I18N.t(s,o):s;
/* bảng nguyên tố nhanh (theo kế hoạch); nguyên tố khác chọn ở hộp Bảng tuần hoàn (Việc 11) */
const QUICK=['H','C','N','O','F','P','S','Cl','Br','I','B','Na'];
const QMIN=-3, QMAX=3;
const el0=store.get('phantu.el','C');
const B={el:D.E[el0]&&!D.E[el0].nb?el0:'C', pick:false, autoH:store.get('phantu.autoH',true)!==false, built:false, x:null, ext:null};
/* Phiên bản 133 (An Yênnn duyệt 27/12/2026): Dựng có khung riêng. B.own – phân tử đang hiện là bản đang dựng; B.draft – bản đang dựng cất lại khi Xem mở phân tử
   thư viện; B.stash – phân tử đang xem cất lại khi vào Dựng. Hai lịch sử: HB của bản đang dựng, HV của phân tử thư viện bị đổi cis ↔ trans ở Xem. */
const HB=new M.History(100), HV=new M.History(100), H=()=>B.own?HB:HV;
Object.assign(B,{own:false,draft:null,stash:null,was:null,boot:false,list:false});
{ const sv=store.get('phantu.last',null), d=sv&&sv.dung; if(d){ B.boot=!!d.own; if(d.d) try{ B.draft={o:{mol:M.fromFile(d.d.file),k:d.d.k||null,name:d.d.file.name||null,file:true,fml:d.d.fml||null},v:d.d.v||null}; }catch(e){} } }
const GRP=[['CH3','−CH₃'],['OH','−OH'],['NH2','−NH₂'],['COOH','−COOH'],['C6H5','−C₆H₅']];
const bar=()=>$('#ptBuildBar');
const SIGN=q=>q>0?'+'+q:q<0?'−'+(-q):'0';

function paintBar(){ const b=bar(); if(!b) return;
  if(!B.built){ B.built=true;
    b.innerHTML='<span class="pt-blab">'+esc(T('Nguyên tố'))+'</span><div class="pt-els" id="ptEls" role="group" aria-label="'+esc(T('Nguyên tố'))+'"><button type="button" class="btn sm" id="ptPick" aria-pressed="false" title="'+esc(T('Chọn nguyên tử hoặc liên kết mà không sửa cấu trúc'))+'">'+esc(T('Chọn'))+'</button>'+
      QUICK.map(s=>{ const e=D.get(s); return '<button type="button" class="pt-el" data-el="'+s+'" title="'+esc(M.elLabel(s))+'" style="--elc:'+e.c+'">'+s+'</button>'; }).join('')+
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
        '<p class="pt-gnote" id="ptGNote" hidden>'+esc(T('Nguyên tử đang chọn không còn chỗ để gắn thêm nhóm.'))+'</p>'+
      '</div>'+
      '<p class="pt-bhint">'+esc(T('Bấm chỗ trống để thêm nguyên tử; bấm một nguyên tử để đổi thành nguyên tố đang chọn.'))+' '+esc(T('Muốn chỉ chọn nguyên tử (để chỉnh điện tích, gắn nhóm, xóa) thì dùng nút Chọn.'))+' '+esc(T('Kéo từ nguyên tử sang nguyên tử để nối liên kết, kéo ra chỗ trống để thêm nguyên tử nối vào; bấm liên kết để đổi đơn → đôi → ba.'))+' '+esc(T('Phím Delete xóa nguyên tử hoặc liên kết đang chọn.'))+'</p>';
    b.addEventListener('click',e=>{ if(e.target.closest('#ptPTBtn')){ ptOpen(); return; } const k=e.target.closest('.pt-el'); if(k){ setEl(k.dataset.el); return; }
      const id=e.target.closest('button')&&e.target.closest('button').id; if(!B.x) return;
      if(id==='ptPick') setPick(!B.pick);
      else if(id==='ptAutoH'){ B.autoH=!B.autoH; store.set('phantu.autoH',B.autoH); paintBar(); }
      else if(id==='ptQm') setCharge(B.x,-1); else if(id==='ptQp') setCharge(B.x,1); else if(id==='ptDel') del(B.x); else if(id==='ptNew') newMol(B.x); else if(id==='ptCheck') runCheck(B.x); else if(id==='ptTidy') tidy(B.x); else if(e.target.closest('.pt-gb')) group(B.x,e.target.closest('.pt-gb').dataset.g); else if(id==='ptUndo') undo(B.x,false); else if(id==='ptRedo') undo(B.x,true); }); }
  const ex=$('#ptElX'); if(ex){ const inQ=QUICK.indexOf(B.el)>=0, e=D.get(B.el); ex.hidden=inQ; if(!inQ){ ex.dataset.el=B.el; ex.textContent=B.el; ex.title=M.elLabel(B.el); ex.style.setProperty('--elc',e.c); } }
  $$('.pt-el',b).forEach(k=>k.setAttribute('aria-pressed',String(!B.pick&&k.dataset.el===B.el)));
  const pk=$('#ptPick'); if(pk) pk.setAttribute('aria-pressed',String(B.pick));
  const ah=$('#ptAutoH'); if(ah) ah.setAttribute('aria-pressed',String(B.autoH));
  const x=B.x, at=x&&x.S.mol&&x.V.sel.length===1?x.S.mol.atoms[x.V.sel[0]]:null, one=at?x.V.sel[0]:-1, q=at?(at.q||0):0;
  const qv=$('#ptQv'); if(qv) qv.textContent=one>=0?SIGN(q):'–';
  const qm=$('#ptQm'), qp=$('#ptQp'); if(qm) qm.disabled=one<0||q<=QMIN; if(qp) qp.disabled=one<0||q>=QMAX;
  const n1=!!at&&G.hasRoom(x.S.mol,one); $$('.pt-gb',b).forEach(g=>{ g.disabled=!n1; }); const gn=$('#ptGNote'); if(gn) gn.hidden=!at||n1;
  const nw=$('#ptNew'); if(nw) nw.disabled=!(x&&x.S.mol&&x.S.mol.atoms.length);
  const mm=x&&x.S.mol, ck=$('#ptCheck'), td=$('#ptTidy'); if(ck) ck.disabled=!(mm&&mm.atoms.length); if(td) td.disabled=!(mm&&mm.atoms.length>1);
  const ud=$('#ptUndo'), rd=$('#ptRedo'); if(ud) ud.disabled=!HB.u.length; if(rd) rd.disabled=!HB.r.length; empty();
  const m=x&&x.S.mol, dl=$('#ptDel'); if(dl) dl.disabled=!(m&&(x.V.sel.some(i=>i<m.atoms.length)||(x.V.selBond>=0&&x.V.selBond<m.bonds.length))); }

/* mọi thao tác sửa đi qua đây: phân tử thư viện bị sửa thì thành phân tử tự dựng (giữ góc nhìn) */
const snap=S=>({mol:S.mol||M.make(),k:S.k,name:S.name,file:S.file,fml:S.fml||null});
/* nguyên tử thừa hóa trị: viền đỏ ngay, không đợi bấm Kiểm tra cấu trúc (L17); kết quả Kiểm tra cấu trúc đang hiện thì giữ viền của kết quả đó */
const overOf=m=>m?M.check(m).issues.filter(it=>it.kind==='thua'):[];
function live(x){ if(!x||!x.V||B.chk||!B.x) return; x.V.halo={}; overOf(x.S.mol).forEach(it=>{ x.V.halo[it.i]=BAD; }); }
function edit(x,fn,reason){ const S=x.S, V=x.V; if(!S.mol){ S.mol=M.make(); V.mol=S.mol; }
  H().push(snap(S)); clearCheck(x);
  const r=fn(S.mol);
  V.sel=V.sel.filter(i=>i<S.mol.atoms.length); if(V.selBond>=S.mol.bonds.length) V.selBond=-1;
  if(S.k||S.fml){ const lib=!!S.k; S.k=null; S.fml=null; S.file=true; S.name=null; if(lib) x.renderLib(); }   // tên hiển thị là công thức (ui.js)
  live(x);
  V.mol=S.mol; V.redraw(); x.info(); x.persist(); x.emit(reason||'edit'); paintBar(); return r; }
/* Tự thêm H trên các nguyên tử vừa đổi; trả bảng chỉ số cũ → mới (bỏ H làm dời chỉ số) */
function fixH(m,idx,toward){ if(!B.autoH) return null; return G.fixHydrogens(m,idx,{tidy:true,toward:toward}).map; }
const remap=(map,i)=>map?map[i]:i;
/* giữ khung nhìn ổn định khi dựng: chỉ nới bán kính khi nguyên tử mới ra ngoài */
function keepInView(V,p){ const d=G.len(G.sub(p,V.b.c)); if(d>V.b.r*0.9) V.b={c:V.b.c,r:d/0.9}; }
function keepAll(V,m){ m.atoms.forEach(a=>keepInView(V,[a.x,a.y,a.z])); }
const done=(x,sel,bond)=>{ x.V.sel=sel||[]; x.V.selBond=bond==null?-1:bond; x.V.redraw(); x.info(); paintBar(); };

function setPick(on){ B.pick=!!on; if(B.x) B.x.V.editDrag=!B.pick; paintBar(); return true; }
function click(x,hit,p){ const S=x.S, V=x.V;
  if(B.pick){ done(x,hit.atom>=0?[hit.atom]:[],hit.atom<0&&hit.bond>=0?hit.bond:null); return true; }   // công cụ Chọn: không sửa (L14)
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
    // hai mảnh rời nhau thì đẩy ra xa để H tự thêm không chồng lên nhau (L18)
    edit(x,m=>{ M.setBond(m,b.a,b.b,0); G.separate(m,b.a,b.b,3); const mp=fixH(m,[b.a,b.b]); G.separate(m,remap(mp,b.a),remap(mp,b.b),2.4); },'delete'); keepAll(V,S.mol); done(x,[]); return true; }
  const sel=V.sel.filter(i=>i<S.mol.atoms.length); if(!sel.length) return false;
  edit(x,m=>{ const ids=M.withH(m,sel), gone=new Set(ids);
    // nguyên tử nặng bên cạnh mất liên kết thì được thêm H lại; xóa chính H thì không thêm lại
    const nbh=[]; ids.forEach(i=>{ if(m.atoms[i].el==='H') return; M.nb(m,i).forEach(n=>{ if(!gone.has(n.j)&&m.atoms[n.j].el!=='H') nbh.push(n.j); }); });
    const mp=M.removeAtoms(m,ids), nb1=[...new Set(nbh.map(i=>mp[i]).filter(i=>i>=0))], m2=fixH(m,nb1); nb1.slice(1).forEach(i=>G.separate(m,remap(m2,nb1[0]),remap(m2,i),2.4)); },'delete');
  keepAll(V,S.mol); done(x,[]); return true; }

/* Việc 4: điện tích hình thức của nguyên tử đang chọn */
function setCharge(x,d){ const S=x.S, V=x.V; if(!S.mol||V.sel.length!==1) return false; let i=V.sel[0]; const a=S.mol.atoms[i]; if(!a) return false;
  const q=Math.max(QMIN,Math.min(QMAX,(a.q||0)+d)); if(q===(a.q||0)) return false;
  edit(x,m=>{ m.atoms[i].q=q; i=remap(fixH(m,[i]),i); },'charge'); keepAll(V,S.mol); done(x,[i]); return true; }

/* phím Delete / Backspace: chỉ khi đang mở phân hệ ở chế độ Dựng và không gõ trong ô nhập */
const typing=t=>t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
/* Việc 11: hộp thoại Bảng tuần hoàn */
let ptBox=null, ptBack=null;
const lang=()=>window.I18N&&I18N.lang?I18N.lang():'vi';
const KD={k:'Kim loại kiềm',kt:'Kim loại kiềm thổ',ct:'Kim loại chuyển tiếp',la:'Họ lanthanide',ac:'Họ actinide',kl:'Kim loại khác',ak:'Á kim',pk:'Phi kim khác',ha:'Halogen',kh:'Khí hiếm'};
const THE={r:'Rắn',l:'Lỏng',k:'Khí'};
function setEl(s){ if(!D.E[s]||D.E[s].nb) return false; B.el=s; store.set('phantu.el',s); setPick(false); return true; }
function ptOpen(){ const host=$('#v-phan-tu'); if(!host) return;
  if(!ptBox){ ptBox=document.createElement('div'); ptBox.className='pt-ptwrap'; ptBox.hidden=true; host.appendChild(ptBox);
    ptBox.addEventListener('click',e=>{ if(e.target===ptBox){ ptClose(); return; } if(e.target.closest('.pt-ptx')){ ptClose(); return; }
      const u=e.target.closest('.pt-use'); if(u){ if(setEl(u.dataset.el)) ptClose(); return; }
      const c=e.target.closest('.pt-pc'); if(!c) return; const s=c.dataset.el;
      // chuột: rê đã thấy thông tin nên bấm là chọn; chạm tay: lần đầu hiện thông tin, chạm lại hoặc bấm nút mới chọn
      if(D.E[s].nb||e.pointerType==='touch'&&ptBox.dataset.pin!==s){ ptBox.dataset.pin=s; ptName(s); return; } if(setEl(s)) ptClose(); });
    ptBox.addEventListener('mousemove',e=>{ const c=e.target.closest('.pt-pc'); if(c) ptName(c.dataset.el); });
    ptBox.addEventListener('focusin',e=>{ const c=e.target.closest('.pt-pc'); if(c) ptName(c.dataset.el); });
    ptBox.addEventListener('keydown',e=>{ if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); ptClose(); return; }
      // phím mũi tên: sang ô kề trong bảng
      const c=e.target.closest('.pt-pc'), d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]; if(!c||!d) return; e.preventDefault(); let [x,y]=D.pos(D.E[c.dataset.el].Z);
      for(let k=0;k<18;k++){ x+=d[0]; y+=d[1]; const n=D.LIST.find(q=>{ const p=D.pos(q.Z); return p&&p[0]===x&&p[1]===y; }); if(n){ ptBox.querySelector('.pt-pc[data-el="'+n.s+'"]').focus(); return; } } }); }
  let cells=''; ptBox.dataset.pin='';
  D.LIST.forEach(e=>{ const ps=D.pos(e.Z); if(!ps||!ps[0]) return;
    cells+='<button type="button" class="pt-pc kd-'+e.kd+(e.s===B.el?' on':'')+(e.nb?' nb':'')+'" data-el="'+e.s+'" style="grid-column:'+(ps[0]+1)+';grid-row:'+(ps[1]+1)+'" aria-label="'+esc(e.s+' – '+M.elLabel(e.s,lang())+', Z = '+e.Z)+'" aria-pressed="'+(e.s===B.el)+'"><small>'+e.Z+'</small><b>'+e.s+'</b></button>'; });
  let heads=''; const AB=['IA','IIA','IIIB','IVB','VB','VIB','VIIB','VIIIB','VIIIB','VIIIB','IB','IIB','IIIA','IVA','VA','VIA','VIIA','VIIIA']; for(let g=1;g<=18;g++) heads+='<span class="pt-ph" style="grid-column:'+(g+1)+';grid-row:1">'+g+'<br>'+AB[g-1]+'</span>';
  for(let p=1;p<=7;p++) heads+='<span class="pt-ph per" style="grid-column:1;grid-row:'+(p+1)+'">'+p+'</span>';
  heads+='<span class="pt-ph f" style="grid-row:10">'+esc(T('Họ lanthanide'))+'</span><span class="pt-ph f" style="grid-row:11">'+esc(T('Họ actinide'))+'</span>';
  const big=host.clientWidth>=900, inf='<div class="pt-pti'+(big?' in':'')+'" aria-live="polite"></div>';
  ptBox.innerHTML='<div class="pt-ptdlg" role="dialog" aria-modal="true" aria-label="'+esc(T('Bảng tuần hoàn các nguyên tố hóa học'))+'">'+
    '<div class="pt-pthead"><h3>'+esc(T('Bảng tuần hoàn các nguyên tố hóa học'))+'</h3><button type="button" class="btn sm pt-ptx pt-dong">'+esc(T('Đóng'))+'</button></div>'+
    '<p class="hint">'+esc(T('Rê chuột hoặc chạm vào một ô để xem thông tin; bấm ô để chọn nguyên tố đem dựng.'))+'</p>'+
    '<p class="pt-pthint">'+esc(T('Vuốt ngang để xem cả bảng.'))+'</p>'+(big?'':inf)+
    '<div class="pt-ptscroll"><div class="pt-ptgrid">'+heads+cells+(big?inf:'')+'</div></div>'+
    '<div class="pt-ptleg">'+Object.keys(KD).map(k=>'<span><i class="kd-'+k+'"></i>'+esc(T(KD[k]))+'</span>').join('')+'</div>'+
    '<p class="hint">'+esc(T('Nguyên tử khối trong ngoặc vuông là số khối của đồng vị bền nhất đã biết (nguyên tố phóng xạ). Ô mờ: chưa có số liệu bán kính nguyên tử nên chỉ xem thông tin, không dựng được.'))+'</p></div>';
  ptBox.hidden=false; ptName(B.el); const on=ptBox.querySelector('.pt-pc.on')||ptBox.querySelector('.pt-pc');
  // luôn mở ở cột 1 (màn hẹp bảng cuộn ngang trong hộp): đặt tiêu điểm mà không cuộn theo
  if(on) on.focus({preventScroll:true}); const sc=ptBox.querySelector('.pt-ptscroll'); if(sc) sc.scrollLeft=0; }
/* khung thông tin nguyên tố */
function ptName(s){ const el=ptBox&&ptBox.querySelector('.pt-pti'); if(!el||!D.E[s]) return; const e=D.get(s), num=v=>typeof v==='number'?vn(v,3).replace(/(,\d*?)0+$/,'$1').replace(/,$/,''):v;
  const cfg=esc(e.cfg||'').replace(/([spdf])(\d+)/g,'$1<sup>$2</sup>'), ox=(e.ox||[]).map(v=>(v>0?'+':'−')+Math.abs(v)).join(', '), kh=!e.col?'f':e.col<=2||e.s==='He'?'s':e.col>=13?'p':'d';
  const R=[['Số hiệu nguyên tử (Z)',e.Z],['Nguyên tử khối',esc(num(e.mt))],[lang()==='en'?'Group':'Nhóm',e.grp?e.grp+' ('+esc(T('cột'))+' '+e.col+')':esc(T(KD[e.kd]))],['Chu kì',e.per],['Cấu hình electron',cfg,1],['Khối nguyên tố',kh],['Độ âm điện (Pauling)',e.en?vn(e.en,2):'–'],['Số oxi hóa thường gặp',ox||'–',1],['Phân loại',esc(T({kl:'Kim loại',pk:'Phi kim',ha:'Phi kim, halogen'}[e.kd]||KD[e.kd]))],['Thể ở 25 °C',e.the?esc(T(THE[e.the])):'–']];
  el.innerHTML='<div class="pt-ptt kd-'+e.kd+'"><small>'+e.Z+'</small><b>'+e.s+'</b><span>'+esc(num(e.mt))+'</span></div><div class="pt-ptd"><p class="pt-ptname">'+esc(M.elLabel(s,lang()))+'</p><dl>'+R.map(r=>'<div'+(r[2]?' class="w2"':'')+'><dt>'+esc(T(r[0]))+'</dt><dd>'+r[1]+'</dd></div>').join('')+'</dl>'+
    (e.nb?'<p class="hint">'+esc(T('Chỉ xem thông tin, không dựng được.'))+'</p>':'<button type="button" class="btn sm pt-use" data-el="'+s+'">'+esc(T('Dựng với {s}',{s:s}))+'</button>')+'</div>'; }
function ptClose(){ if(!ptBox||ptBox.hidden) return; ptBox.hidden=true; const bt=$('#ptPTBtn'); if(bt) bt.focus(); }

/* Việc 10: Phân tử mới – xóa khung (hoàn tác được) */
function newMol(x){ const S=x.S, V=x.V; if(!S.mol||!S.mol.atoms.length) return false;
  edit(x,m=>{ M.removeAtoms(m,m.atoms.map((_,i)=>i)); S.k=null; S.file=true; S.name=null; S.fml=null; },'new'); V.b={c:[0,0,0],r:4}; x.renderLib(); done(x,[]); return true; }
/* Việc 7: Kiểm tra cấu trúc – chỉ báo, không sửa */
const BAD='#E03131';
function clearCheck(x){ const had=!!B.chk; B.chk=null; if(x&&x.V&&(had||Object.keys(x.V.halo||{}).length)){ x.V.halo={}; x.V.redraw(); } }
function runCheck(x){ const S=x.S, V=x.V; if(!S.mol||!S.mol.atoms.length) return null; const r=M.check(S.mol);
  // đủ hóa trị rồi mới xét chất đó có thật hay không
  const real=r.ok&&window.PT_REAL?PT_REAL.verdict(S.mol):null;
  B.chk={r:r,real:real}; V.halo={}; r.issues.forEach(it=>{ (it.parts?[]:[it.i]).forEach(i=>{ V.halo[i]=BAD; }); }); if(real&&real.k==='khong') (real.i||[]).forEach(i=>{ V.halo[i]='#F08C00'; });
  V.redraw(); x.info(); const el=document.querySelector('#ptInfo .pt-chk'); if(el) el.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}); return r; }
const RK={co:['ok','Có thật'],khong:['bad','Không bền hoặc không tồn tại'],chua:['unk','Chưa kết luận được']};
function realHtml(v){ const en=lang()==='en', p=Object.assign({},v.p); if(p.n&&typeof p.n==='object') p.n=en?p.n.en:p.n.vi;
  const k=RK[v.k]; return '<div class="pt-real '+k[0]+'"><h4>'+esc(T('Thực tế'))+': '+esc(T(k[1]))+'</h4><p data-noi18n>'+esc(T(v.t,p))+'</p>'+(v.k==='khong'&&v.i&&v.i.length?'<p class="hint">'+esc(T('Nguyên tử có viền cam là chỗ làm chất này không bền.'))+'</p>':'')+'</div>'; }
function chkInfo(x){ if(!x.S.mol) return '';
  if(!B.chk){ const ov=overOf(x.S.mol); return ov.length?'<div class="pt-chk bad pt-live" role="status"><h4>'+esc(T('Vượt hóa trị'))+'</h4><ul data-noi18n>'+M.checkMessages(x.S.mol,{ok:false,issues:ov},lang()).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></div>':''; }
  const ok=B.chk.r.ok;   // câu theo ngôn ngữ đang chọn
  return '<div class="pt-chk '+(ok?'ok':'bad')+'" role="status"><h4>'+esc(T(ok?'Đạt':'Chưa đạt'))+' · '+esc(T('Kiểm tra cấu trúc'))+'</h4><ul data-noi18n>'+M.checkMessages(x.S.mol,B.chk.r,lang()).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>'+
    (ok?'':'<p class="hint">'+esc(T('Nguyên tử có viền đỏ là chỗ cần sửa. Máy chỉ chỉ ra lỗi, không tự sửa.'))+' '+esc(T('Sửa xong, bấm Kiểm tra cấu trúc lần nữa để biết chất này có trong thực tế hay không.'))+'</p>')+(B.chk.real?realHtml(B.chk.real):'')+'</div>'; }
/* Việc 8: Làm đẹp theo VSEPR */
function tidy(x){ const S=x.S; if(!S.mol||S.mol.atoms.length<2) return false; const t0=performance.now();
  edit(x,m=>{ G.relax(m); },'tidy'); keepAll(x.V,S.mol); B.tidyMs=performance.now()-t0; done(x,x.V.sel.filter(i=>i<S.mol.atoms.length)); return true; }
/* Việc 9: gắn nhanh nhóm vào nguyên tử đang chọn */
function group(x,g){ const S=x.S, V=x.V; if(!S.mol||V.sel.length!==1) return false; let i=V.sel[0]; if(!S.mol.atoms[i]||!G.hasRoom(S.mol,i)) return false;
  edit(x,m=>{ const r=G.attachGroup(m,i,g); if(r) i=remap(fixH(m,[r.atom]),r.atom); },'group'); keepAll(V,S.mol); done(x,[i]); return true; }

/* Việc 6: hoàn tác / làm lại; trả false khi không còn bước */
function undo(x,redo){ if(!x) return false; const S=x.S, V=x.V; const h=H(), st=redo?h.r:h.u;
  if(!st.length||PHANTU.mode!=='dung'&&!JSON.parse(st[st.length-1]).mol.atoms.length) return false;   // ở Xem không lùi về khung trống
  const o=redo?h.redo(snap(S)):h.undo(snap(S)); clearCheck(x);
  S.mol=o.mol; S.k=o.k||null; S.name=o.name; S.file=o.file; S.fml=o.fml||null; V.mol=S.mol; live(x); keepAll(V,S.mol);
  x.renderLib(); x.persist(); x.emit(redo?'redo':'undo'); done(x,[]); return true; }
document.addEventListener('keydown',e=>{ if(location.hash!=='#phan-tu'||typing(e.target)||PHANTU.exclusive||PHANTU.modeOwns('undo')) return;   // đang xem tinh thể, phức chất: chế độ đó tự lo hoàn tác
  const k=(e.key||'').toLowerCase(), mod=(e.ctrlKey||e.metaKey)&&!e.altKey;
  if(mod&&(k==='z'||k==='y')){ const r=k==='y'||e.shiftKey; if(undo(B.x||B.ext,r)) e.preventDefault(); return; }
  if(!B.x||PHANTU.mode!=='dung') return;
  if((e.key==='Delete'||e.key==='Backspace')&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ if(del(B.x)) e.preventDefault(); } });

/* ---------- khung dựng riêng ---------- */
const keep=x=>({o:JSON.parse(JSON.stringify(snap(x.S))),v:x.V.view()}), full=d=>!!(d&&d.o.mol.atoms.length);
function show(x,d){ const S=x.S, V=x.V, o=d.o; S.mol=o.mol; S.k=o.k||null; S.name=o.name; S.file=o.file; S.fml=o.fml||null; V.sel=[]; V.setMol(S.mol); if(d.v) V.setView(d.v); if(!S.mol.atoms.length) V.b={c:[0,0,0],r:4}; }
const blank=()=>({o:{mol:M.make(),k:null,name:null,file:true,fml:null},v:null});
/* khung trống: lời nhắc và nút Thêm từ danh sách */
function empty(){ const e=$('#ptEmpty'); if(!e) return; const m=B.x&&B.x.S.mol; e.hidden=!B.x||!!(m&&m.atoms.length); if(e.hidden) return;
  e.querySelector('p').textContent=T(B.list?'Bấm một cấu trúc trong danh sách để đưa vào khung.':'Chọn nguyên tố rồi bấm vào khung để đặt nguyên tử đầu tiên, hoặc lấy một cấu trúc có sẵn.'); e.querySelector('button').hidden=B.list; }
/* danh sách có sẵn mở ở cột trái, chọn xong thì đóng */
function list(on){ const v=$('#v-phan-tu'), had=B.list; B.list=!!(on&&B.x); v.classList.toggle('pt-add',B.list); const b=$('#ptAdd'); b.setAttribute('aria-expanded',String(B.list)); empty();
  if(B.list){ const l=v.querySelector('.pt-lib'), r=l.getBoundingClientRect(); if(r.top<0||r.top>innerHeight*0.6) l.scrollIntoView({block:'start'}); $('#ptAddX').focus({preventScroll:true}); } else if(had&&B.x) b.focus({preventScroll:true}); return B.list; }
/* thêm cấu trúc có sẵn: khung trống thì đặt vào giữa, đang có cấu trúc thì đặt cạnh bên phải */
function add(x,k){ const S=x.S, V=x.V, it=PT_LIB.byKey[k]; if(!it) return false; list(false);
  if(!S.mol||!S.mol.atoms.length) PHANTU.openKey(k);
  else { const n=M.fromLib(PT_LIB.data(k)), R=V.R, P=a=>[a.x,a.y,a.z];
    edit(x,m=>{ const span=(as,u)=>{ const d=as.map(a=>G.dot(P(a),u)); return [Math.min(...d),Math.max(...d)]; }, off=[0,1,2].map(i=>{ const a=span(m.atoms,R[i]), b=span(n.atoms,R[i]); return i?(a[0]+a[1]-b[0]-b[1])/2:a[1]-b[0]+2.8; });
      const s=R.reduce((v,u,i)=>G.add(v,G.mul(u,off[i])),[0,0,0]), z=m.atoms.length;
      n.atoms.forEach(a=>m.atoms.push(Object.assign({},a,{x:a.x+s[0],y:a.y+s[1],z:a.z+s[2]}))); n.bonds.forEach(b=>m.bonds.push(Object.assign({},b,{a:b.a+z,b:b.b+z}))); },'add');
    V.b=G.bounds(S.mol); V.pan=[0,0]; done(x,[]); }
  toast(T('Đã thêm {n}. Bấm Hoàn tác để bỏ.',{n:T(it.n)})); return true; }
document.addEventListener('click',e=>{ if(!B.x) return; if(e.target.closest('#ptAdd')) list(!B.list); else if(e.target.closest('#ptAdd1')) list(true); else if(e.target.closest('#ptAddX')) list(false); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&B.list&&B.x&&location.hash==='#phan-tu'){ e.preventDefault(); list(false); } });

/* mở phân tử khác. Ở Xem mở phân tử thư viện: bản đang dựng được cất, vào Dựng là thấy lại. Mở tệp, phức chất hoặc đang ở Dựng: phân tử mới thành bản đang dựng, bản cũ vào lịch sử (L04) */
PHANTU.onChange(e=>{ const x=e.x;
  if(e.reason==='opening'){ B.ext=B.ext||x; B.was=B.own&&x.S.mol?keep(x):null; return; }
  if(e.reason==='open'){ clearCheck(B.x||B.ext); HV.clear(); const now=!!B.x, own=now||!x.S.k||B.boot; B.boot=false;
    if(own){ const old=B.was||B.draft; B.draft=null; if(old&&(now||full(old))){ HB.push(old.o); if(!now) toast(T('Phân tử tự dựng trước đó vẫn còn: vào chế độ Dựng bấm Hoàn tác, hoặc nhấn Ctrl+Z để lấy lại.')); } }
    else if(full(B.was)){ B.draft=B.was; toast(T('Phân tử đang dựng vẫn được giữ trong chế độ Dựng.')); }
    B.own=own; B.was=null; x.persist(); if(B.x) live(B.x); }
  if(B.x) paintBar(); });
PHANTU.addMode('dung','Dựng',{
  enter(x){ B.x=x; B.ext=x; if(!B.own){ B.stash=keep(x); show(x,B.draft||blank()); B.draft=null; B.own=true; HV.clear(); } const ad=$('#ptAdd'); if(ad) ad.hidden=false; paintBar(); const b=bar(); if(b) b.hidden=false; x.V.editDrag=!B.pick; live(x); },
  hint:'Kéo ở chỗ trống để xoay · lăn chuột hoặc chụm hai ngón để phóng to · Shift + kéo hoặc kéo hai ngón để dời · cách thêm, nối, xóa ghi ở phần công cụ dựng.',
  tip:'Bấm Chọn rồi bấm một nguyên tử để xem thông tin, chỉnh điện tích hoặc gắn nhóm.',
  empty:'',
  pick:(x,k)=>add(x,k),
  persist:x=>({own:B.own&&!!(x.S.mol&&x.S.mol.atoms.length),d:full(B.draft)?{file:M.toFile(B.draft.o.mol,{name:B.draft.o.name}),k:B.draft.o.k,fml:B.draft.o.fml,v:B.draft.v}:null,xk:B.stash&&B.stash.o.k||null}),
  info:x=>chkInfo(x),
  leave(x){ list(false); B.x=null; clearCheck(x); ptClose(); const ad=$('#ptAdd'); if(ad) ad.hidden=true; empty();
    // khung còn trống thì trở lại phân tử đang xem trước đó
    if(!x.S.mol||!x.S.mol.atoms.length){ const c=PT_LIB.byKey.CH4; show(x,B.stash||{o:{mol:M.fromLib(PT_LIB.data('CH4')),k:'CH4',name:c.n,file:null},v:null}); B.own=false; } const b=bar(); if(b) b.hidden=true; x.V.editDrag=false; x.V.selBond=-1; x.V.redraw(); B.x=null; },
  click:(x,h,p)=>{ const r=click(x,h,p); paintBar(); return r; },
  bondDrag:bondDrag
});
/* cho kiểm thử */
PHANTU.build={get el(){ return B.el; },get picking(){ return B.pick; },pick:v=>setPick(v),setEl:setEl,QUICK:QUICK,openTable:()=>ptOpen(),closeTable:()=>ptClose(),
  get autoH(){ return B.autoH; },setAutoH(v){ B.autoH=!!v; store.set('phantu.autoH',B.autoH); paintBar(); },apply:(x,fn,reason)=>{ B.ext=B.ext||x; return edit(x,fn,reason); },del:()=>B.x?del(B.x):false,newMol:()=>B.x?newMol(B.x):false,check:()=>B.x?runCheck(B.x):null,tidy:()=>B.x?tidy(B.x):false,group:g=>B.x?group(B.x,g):false,get tidyMs(){ return B.tidyMs; },get chk(){ return B.chk; },undo:()=>undo(B.x||B.ext,false),redo:()=>undo(B.x||B.ext,true),get steps(){ return [H().u.length,H().r.length]; },get own(){ return B.own; },get draft(){ return B.draft?B.draft.o:null; },add:k=>B.x?add(B.x,k):false,list:v=>list(v),charge:d=>B.x?setCharge(B.x,d):false};
})();
