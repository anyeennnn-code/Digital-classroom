/* Cấu trúc phân tử – chế độ Tinh thể – phức chất (đợt 4, phiên bản 107). Đăng kí với ui.js qua PHANTU.addMode (ghép sau vsepr.js).
   Việc 21: cột trái là danh sách mẫu (thay thư viện phân tử); ô mạng NaCl vẽ bằng quả cầu ion (Na⁺ nhỏ, Cl⁻ lớn theo bán kính ion), không có liên kết,
   cạnh ô mạng nét mảnh; nhân ô 1×1×1 / 2×2×2 / 3×3×3; kiểu Đặc = bán kính ion thật, Que – bi = cầu nhỏ để nhìn xuyên; nhãn Nguyên tố ghi điện tích.
   Đang xem tinh thể thì các chế độ dành cho phân tử mờ đi; bấm vào thì trở về phân tử đang mở trước đó (phân tử không bị đổi).
   Việc 22: bấm một ion → tô 6 ion trái dấu gần nhất, nối nét đứt, “Số phối trí: 6”; công tắc Đếm ion tô ion của ô gốc theo vị trí (đỉnh, cạnh,
   tâm mặt, tâm ô) và hiện bảng đếm 4 Na⁺ + 4 Cl⁻.
   Lưu tệp và Gửi sang NoteMath cho tinh thể làm ở Việc 26; phức chất ở Việc 23–25 (docs/phan-tu/tasks/todo.md). */
(function(){
if(!window.PHANTU||!PHANTU.addMode||!window.PT_CRYSTAL) return;
const C=window.PT_CRYSTAL, T=(s,o)=>window.I18N?I18N.t(s,o):s;
/* mẫu: chỉ mẫu có sẵn, không cho tạo ô mạng tùy ý (spec: “theo mô hình có sẵn”) */
const TPL=[{g:'ion',k:'nacl',n:'Tinh thể NaCl',f:'NaCl'}];
const GRP=[{id:'ion',n:'Tinh thể ion',lop:'Hóa học 10'}];
const YC=['Lắp được mô hình phân tử, tinh thể NaCl (theo mô hình có sẵn).'];   // TT32/2018, dòng 191
/* màu tô theo vị trí trong ô gốc (Đếm ion) */
const SC={corner:'#E8590C',edge:'#2B8A3E',face:'#1C7ED6',body:'#AE3EC9'};
const SN={corner:'Đỉnh ô',edge:'Trung điểm cạnh',face:'Tâm mặt',body:'Tâm ô'};
const FR={corner:'1/8',edge:'1/4',face:'1/2',body:'1'};
const ION={Na:'Na⁺',Cl:'Cl⁻'};

const last=store.get('phantu.last',null), sv=last&&last.tinhthe;
const X={x:null,k:'nacl',n:2,count:false,sel:-1,cell:null};
if(sv&&typeof sv==='object'){ if(TPL.some(t=>t.k===sv.k)) X.k=sv.k; if([1,2,3].indexOf(+sv.n)>=0) X.n=+sv.n; X.count=!!sv.count; }
const bar=()=>$('#ptCryBar');
const tpl=()=>TPL.find(t=>t.k===X.k)||TPL[0];

/* ---------- dựng và tô ---------- */
/* góc nhìn xiên mặc định cho tinh thể: nhìn chéo ba trục để các hàng ion không chồng lên nhau (R = Rx(a)·Ry(b)) */
function viewR(){ const a=0.42, b=-0.62, ca=Math.cos(a), sa=Math.sin(a), cb=Math.cos(b), sb=Math.sin(b);
  return [[cb,0,sb],[sa*sb,ca,-sa*cb],[-ca*sb,sa,ca*cb]]; }
function build(keepView){ X.cell=C.nacl(X.n); X.sel=-1; const V=X.x.V; V.sel=[]; V.setMol(C.toMol(X.cell),keepView); if(!keepView) V.setView({R:viewR(),zoom:1}); paint(); }
function paint(){ const V=X.x.V, cell=X.cell; if(!cell) return; const acc=getComputedStyle($('#ptCv')).getPropertyValue('--accent').trim()||'#C92A6B';
  const mut=getComputedStyle($('#ptCv')).getPropertyValue('--muted').trim()||'#888';
  V.acol={}; V.aal={}; V.halo={}; V.noQ=true; V.lp=false;
  V.extras=C.edges(cell).map(e=>({a:e.a,b:e.b,c:X.count&&e.ref?acc:mut,w:X.count&&e.ref?2.4:1}));
  if(X.sel>=0&&X.sel<cell.ions.length){ const nb=C.neighbors(cell,X.sel), keep=new Set([X.sel].concat(nb.map(v=>v.j)));
    cell.ions.forEach((o,i)=>{ if(!keep.has(i)) V.aal[i]=0.16; });
    nb.forEach(v=>{ V.halo[v.j]=acc; const p=cell.ions[X.sel], q=cell.ions[v.j]; V.extras.push({a:[p.x,p.y,p.z],b:[q.x,q.y,q.z],c:acc,w:2,dash:true}); });
    V.sel=[X.sel]; }
  else { V.sel=[]; if(X.count) cell.ions.forEach((o,i)=>{ if(o.site) V.acol[i]=SC[o.site]; else V.aal[i]=0.14; }); }
  V.redraw(); }

/* ---------- cột trái: danh sách mẫu ---------- */
function lib(){ return GRP.map(g=>'<div class="pt-grp"><h3>'+esc(T(g.n))+' <small>'+esc(T(g.lop))+'</small></h3>'+
  TPL.filter(t=>t.g===g.id).map(t=>'<button type="button" class="pt-item pt-tpl" data-ck="'+t.k+'"'+(t.k===X.k?' aria-current="true"':'')+'><span>'+esc(T(t.n))+'</span><small>'+esc(t.f)+' · '+esc(T('ô mạng lập phương'))+'</small></button>').join('')+'</div>').join(''); }

/* ---------- thanh công cụ của chế độ ---------- */
function paintBar(){ const b=bar(); if(!b) return;
  if(!b.dataset.built){ b.dataset.built='1';
    b.innerHTML='<div class="pt-bops"><span class="pt-blab">'+esc(T('Số ô mạng'))+'</span><div class="seg" id="ptCryN" aria-label="'+esc(T('Số ô mạng'))+'"></div>'+
      '<button type="button" class="btn sm" id="ptCount" aria-pressed="false">'+esc(T('Đếm ion'))+'</button></div>'+
      '<p class="pt-bhint">'+esc(T('Bấm một ion để xem các ion trái dấu bao quanh. Bật Đếm ion để đếm số ion thuộc một ô mạng theo vị trí.'))+'</p>';
    b.addEventListener('click',e=>{ if(e.target.closest('#ptCount')){ X.count=!X.count; if(X.count) X.sel=-1; paint(); paintBar(); X.x.info(); X.x.persist(); } }); }
  seg($('#ptCryN'),[['1','1×1×1'],['2','2×2×2'],['3','3×3×3']],String(X.n),k=>{ X.n=+k; build(true); paintBar(); X.x.info(); X.x.persist(); });
  const c=$('#ptCount'); if(c) c.setAttribute('aria-pressed',String(X.count)); }

/* ---------- khung thông tin ---------- */
function infoAll(){ const cell=X.cell; if(!cell) return ''; const t=tpl(), cnt=C.countCell(cell);
  const nNa=cell.ions.filter(o=>o.el==='Na').length, nCl=cell.ions.length-nNa;
  let h='<h3 class="pt-name">'+esc(T(t.n))+'</h3><p class="pt-sub">'+esc(T('Tinh thể ion'))+' · '+X.n+'×'+X.n+'×'+X.n+' '+esc(T('ô mạng'))+'</p>'+
    '<dl class="pt-dl pt-cdl">'+
    '<dt>'+esc(T('Công thức'))+'</dt><dd class="pt-f">'+esc(C.formula(cell))+'</dd>'+
    '<dt>'+esc(T('Kiểu mạng'))+'</dt><dd>'+esc(T('Lập phương tâm diện'))+'</dd>'+
    '<dt>'+esc(T('Hằng số mạng'))+'</dt><dd>a = '+vn(cell.a,2)+' Å</dd>'+
    '<dt>'+esc(T('Khoảng cách Na⁺ – Cl⁻'))+'</dt><dd>'+vn(cell.a/2,2)+' Å (a/2)</dd>'+
    '<dt>'+esc(T('Số phối trí'))+'</dt><dd>6</dd>'+
    '<dt>'+esc(T('Số ion đang vẽ'))+'</dt><dd>'+cell.ions.length+' ('+nNa+' Na⁺, '+nCl+' Cl⁻)</dd></dl>'+
    '<p class="hint">'+esc(T('Ion Cl⁻ xếp theo mạng lập phương tâm diện; ion Na⁺ nằm ở trung điểm các cạnh và tâm ô, cũng tạo thành mạng lập phương tâm diện.'))+'</p>';
  // ion đang chọn
  if(X.sel>=0&&X.sel<cell.ions.length){ const o=cell.ions[X.sel], nb=C.neighbors(cell,X.sel), op=o.el==='Na'?'Cl':'Na';
    h+='<div class="pt-sel pt-cry"><h4>'+esc(T('Ion đang chọn'))+': '+esc(ION[o.el])+'</h4><dl class="pt-dl pt-cdl">'+
      '<dt>'+esc(T('Ion trái dấu gần nhất'))+'</dt><dd>'+nb.length+' '+esc(ION[op])+'</dd>'+
      (nb.length?'<dt>'+esc(T('Khoảng cách'))+'</dt><dd>'+vn(nb[0].d,2)+' Å</dd>':'')+
      '<dt>'+esc(T('Số phối trí'))+'</dt><dd><b>6</b></dd></dl>';
    if(nb.length<6) h+='<p class="hint">'+esc(T('Ion này nằm ở mặt ngoài của khối mô hình nên chỉ thấy {n} ion trái dấu. Trong tinh thể, mỗi ion đều được 6 ion trái dấu bao quanh; hãy bấm một ion ở giữa khối hoặc nhân lên 2×2×2, 3×3×3.',{n:nb.length}))+'</p>';
    else h+='<p class="hint">'+esc(T('Mỗi ion {a} được 6 ion {b} bao quanh ở trên, dưới, trước, sau, trái, phải (hình bát diện).',{a:ION[o.el],b:ION[op]}))+'</p>';
    h+='</div>'; }
  // bảng đếm ion
  if(X.count){ let rows='', tot={};
    ['corner','edge','face','body'].forEach(site=>['Cl','Na'].forEach(el=>{ const c=cnt[el]&&cnt[el][site]; if(!c) return; const v=c*C.W[site];
      tot[el]=(tot[el]||0)+v;
      rows+='<tr><td><i class="pt-sw" style="background:'+SC[site]+'"></i>'+esc(T(SN[site]))+'</td><td>'+esc(ION[el])+'</td><td>'+c+' × '+FR[site]+'</td><td><b>'+vn(v,0)+'</b></td></tr>'; }));
    h+='<div class="pt-sel pt-cnt"><h4>'+esc(T('Đếm ion trong một ô mạng'))+'</h4><table class="t"><thead><tr><th>'+esc(T('Vị trí'))+'</th><th>'+esc(T('Ion'))+'</th><th>'+esc(T('Số ion × phần thuộc ô'))+'</th><th>'+esc(T('Số ion'))+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="pt-ctres">'+esc(T('Mỗi ô mạng có {na} Na⁺ và {cl} Cl⁻: tỉ lệ 1 : 1, công thức NaCl.',{na:vn(tot.Na||0,0),cl:vn(tot.Cl||0,0)}))+'</p>'+
      '<p class="hint">'+esc(T('Ion ở đỉnh thuộc chung 8 ô, ở trung điểm cạnh thuộc 4 ô, ở tâm mặt thuộc 2 ô, ở tâm ô chỉ thuộc ô đó.'))+'</p></div>'; }
  if(X.sel<0&&!X.count) h+='<p class="hint">'+esc(T('Trong tinh thể NaCl không có phân tử NaCl riêng lẻ: mỗi ion bị các ion trái dấu bao quanh và hút nhau bằng lực hút tĩnh điện (liên kết ion).'))+'</p>';
  h+='<div class="pt-yc"><h4>'+esc(T('Yêu cầu cần đạt'))+' · '+esc(T('Hóa học 10'))+'</h4><ul>'+YC.map(y=>'<li>'+esc(y)+'</li>').join('')+'</ul></div>';
  return h; }

/* ---------- thao tác ---------- */
function click(x,hit){ if(hit.atom>=0){ X.sel=X.sel===hit.atom?-1:hit.atom; } else X.sel=-1; paint(); x.info(); return true; }
document.addEventListener('click',e=>{ if(PHANTU.mode!=='tinhthe'||!X.x) return;
  const t=e.target.closest('#ptLib .pt-tpl'); if(t){ X.k=t.dataset.ck; build(false); X.x.renderLib(); X.x.info(); X.x.persist(); return; }
  if(e.target.closest('#ptClear')){ X.sel=-1; paint(); X.x.info(); } });
document.addEventListener('keydown',e=>{ if(location.hash!=='#phan-tu'||PHANTU.mode!=='tinhthe'||!X.x) return; if(e.key==='Escape'&&X.sel>=0){ X.sel=-1; paint(); X.x.info(); } });
/* mở một phân tử (thư viện cũ, NoteMath, Mô phỏng) khi đang xem tinh thể: trở về chế độ Xem để thấy phân tử đó */
/* (chỉ khi chế độ đã vào thật: lúc khởi động, ui.js mở lại phân tử trước rồi mới vào lại chế độ đã lưu) */
PHANTU.onChange(e=>{ if(e.reason==='open'&&PHANTU.mode==='tinhthe'&&X.x) PHANTU.setMode('xem'); });
if(window.THEME&&THEME.on) THEME.on(()=>{ if(PHANTU.mode==='tinhthe'&&X.x) paint(); });

const LOCK=['#ptSave','#ptNM','#ptLP'];
PHANTU.addMode('tinhthe','Tinh thể – phức chất',{
  exclusive:true,
  enter(x){ X.x=x; const b=bar(); if(b) b.hidden=false; paintBar();
    LOCK.forEach(s=>{ const el=$(s); if(el){ el.disabled=true; el.title=T('Chưa dùng được với tinh thể.'); } });
    build(false); },
  leave(x){ const b=bar(); if(b) b.hidden=true; const V=x.V; V.acol={}; V.aal={}; V.halo={}; V.extras=[]; V.noQ=false; V.sel=[]; V.lp=x.S.lp;
    LOCK.forEach(s=>{ const el=$(s); if(el){ el.disabled=false; el.removeAttribute('title'); } });
    X.x=null; X.cell=null; V.setMol(x.S.mol); },
  click:click,
  atomInfo:false,
  lib:()=>lib(),
  infoAll:()=>infoAll(),
  fileName:()=>'NaCl-'+X.n+'x'+X.n+'x'+X.n,
  persist:()=>({k:X.k,n:X.n,count:X.count})
});
/* cho kiểm thử */
PHANTU.crystal={get state(){ return {k:X.k,n:X.n,count:X.count,sel:X.sel,ions:X.cell?X.cell.ions.length:0}; },get cell(){ return X.cell; },
  select(i){ if(!X.x) return false; X.sel=i; paint(); X.x.info(); return true; },setN(n){ if(!X.x) return false; X.n=n; build(true); paintBar(); X.x.info(); X.x.persist(); return true; }};
})();
