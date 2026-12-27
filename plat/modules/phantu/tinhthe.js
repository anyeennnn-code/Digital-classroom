/* Cấu trúc phân tử – chế độ Tinh thể – phức chất (đợt 4, phiên bản 107). Đăng kí với ui.js qua PHANTU.addMode (ghép sau vsepr.js).
   Việc 21: cột trái là danh sách mẫu (thay thư viện phân tử); ô mạng NaCl vẽ bằng quả cầu ion (Na⁺ nhỏ, Cl⁻ lớn theo bán kính ion), không có liên kết,
   cạnh ô mạng nét mảnh; nhân ô 1×1×1 / 2×2×2 / 3×3×3; kiểu Đặc = bán kính ion thật, Que – bi = cầu nhỏ để nhìn xuyên; nhãn Nguyên tố ghi điện tích.
   Đang xem tinh thể thì các chế độ dành cho phân tử mờ đi; bấm vào thì trở về phân tử đang mở trước đó (phân tử không bị đổi).
   Việc 22: bấm một ion → tô 6 ion trái dấu gần nhất, nối nét đứt, “Số phối trí: 6”; công tắc Đếm ion tô ion của ô gốc theo vị trí (đỉnh, cạnh,
   tâm mặt, tâm ô) và hiện bảng đếm 4 Na⁺ + 4 Cl⁻.
   Việc 24: mẫu phức chất (PT_CRYSTAL.CX_TPL) vẽ như phân tử, liên kết cho – nhận nét đứt; cột phải: nguyên tử trung tâm, số oxi hóa, phối tử, nguyên tử cho,
   số phối trí, hình học, công thức, điện tích; bấm một phối tử → chọn H₂O / NH₃ / Cl⁻ / OH⁻ để thay, mỗi lần thay là một bước hoàn tác (Ctrl+Z, Ctrl+Y).
   Chuyển sang Xem / Dựng / VSEPR thì trở về phân tử đang mở trước đó, không đổi (phiên bản 132, L05); muốn sửa phức như một phân tử thì bấm Mở phức này trong Dựng.
   Việc 25: nhãn cis / trans ở nguyên tử trung tâm cho MA₂B₂ vuông phẳng, MA₄B₂ bát diện, nét đứt nối hai phối tử B; nút Đổi cis ↔ trans (một bước hoàn tác);
   dạng khác báo không có đồng phân cis/trans và lí do.
   Lưu tệp và Chụp vào NoteMath cho tinh thể, phức chất làm ở Việc 26 (docs/phan-tu/tasks/todo.md). */
(function(){
if(!window.PHANTU||!PHANTU.addMode||!window.PT_CRYSTAL) return;
const C=window.PT_CRYSTAL, M=window.PT_MODEL, D=window.PT_DATA, T=(s,o)=>window.I18N?I18N.t(s,o):s;
/* mẫu: chỉ mẫu có sẵn, không cho tạo ô mạng tùy ý (spec: “theo mô hình có sẵn”) */
const TPL=[{g:'ion',k:'nacl',kind:'crystal'}].concat(Object.keys(C.CX_TPL).map(k=>({g:'cx',k:k,kind:'complex'})),
  ['bcc','fcc','hcp'].map(k=>({g:'kl',k:k,kind:'crystal',metal:k})));
/* tinh thể kim loại: mẫu tham khảo, mở rộng (Việc 27) – TT32 dòng 311 không nêu kiểu mạng */
const GRP=[{id:'ion',n:'Tinh thể ion',lop:'Hóa học 10'},{id:'cx',n:'Phức chất',lop:'Hóa học 12'},{id:'kl',n:'Tinh thể kim loại',lop:'Mở rộng — TT32 không nêu kiểu mạng'}];
/* NaCl: TT32/2018, dòng 190–191 (giáo viên xác nhận câu chữ 30/11/2026) */
const YC_NACL=['Nêu được cấu tạo tinh thể NaCl.','Lắp được mô hình phân tử, tinh thể NaCl (theo mô hình có sẵn).'];
/* phức chất: Hóa học 12, câu chữ nguyên văn giáo viên gửi 30/11/2026 (chỉ đổi chỉ số, điện tích thành kí tự dưới / trên dòng) */
const YC_CX=['Nêu được nguyên tử trung tâm; phối tử; liên kết cho nhận giữa nguyên tử trung tâm và phối tử trong phức chất.',
  'Nêu được một số dạng hình học của phức chất (tứ diện, vuông phẳng, bát diện).',
  'Trình bày được một số dấu hiệu của phản ứng tạo phức chất trong dung dịch (đổi màu, kết tủa, hoà tan...).',
  'Trình bày được sự hình thành phức chất aqua của ion kim loại chuyển tiếp và H₂O trong dung dịch nước.',
  'Mô tả được phản ứng thay thế phối tử của phức chất bởi một số phối tử đơn giản trong dung dịch nước.',
  'Thực hiện được một số thí nghiệm tạo phức chất của một ion kim loại chuyển tiếp trong dung dịch với một số phối tử đơn giản khác nhau (ví dụ: sự tạo phức của dung dịch Cu(II) với NH₃, OH⁻, Cl⁻,...).',
  'Nêu được một số ứng dụng của phức chất.'];
/* màu tô theo vị trí trong ô gốc (Đếm ion) */
const SC={corner:'#E8590C',edge:'#FFD43B',face:'#1C7ED6',body:'#AE3EC9'};
const SN={corner:'Đỉnh ô',edge:'Trung điểm cạnh',face:'Tâm mặt',body:'Tâm ô'};
const SNH={corner:'Đỉnh lăng trụ',face:'Tâm mặt đáy',body:'Bên trong ô'};   // ô lục phương
const FR={corner:'1/8',edge:'1/4',face:'1/2',body:'1'};
const ION={Na:'Na⁺',Cl:'Cl⁻'};
const frac=w=>({0.125:'1/8',0.25:'1/4',0.5:'1/2',1:'1'})[w]||(Math.abs(w-1/6)<1e-9?'1/6':String(w));
const LKEYS=['H2O','NH3','Cl','OH'];
const qTxt=q=>q?(q>0?'+':'−')+Math.abs(q):'0';   // cùng cách ghi với dòng Điện tích của phân tử (ui.js): +1, +2, −2
const supQ=q=>q?(Math.abs(q)>1?String(Math.abs(q)).split('').map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join(''):'')+(q>0?'⁺':'⁻'):'';
const plain=s=>String(s).replace(/[₀-₉]/g,c=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).replace(/⁺/g,'+').replace(/⁻/g,'-');

const last=store.get('phantu.last',null), sv=last&&last.tinhthe;
const X={x:null,k:'nacl',n:2,count:false,sel:-1,cell:null,cx:null,map:null,lig:-1,hist:new M.History(100),opening:false,back:null};
const tpl=()=>TPL.find(t=>t.k===X.k)||TPL[0];
const kind=()=>tpl().kind;
if(sv&&typeof sv==='object'){ if(TPL.some(t=>t.k===sv.k)) X.k=sv.k; if([1,2,3].indexOf(+sv.n)>=0) X.n=+sv.n; X.count=!!sv.count;
  if(kind()==='complex'){ try{ const c=sv.cx; X.cx=C.complex(c.geom,c.center,c.ligands); }catch(e){ X.cx=null; } } }
const bar=()=>$('#ptCryBar');
const cvTok=n=>{ const cv=$('#ptCv'); return cv?getComputedStyle(cv).getPropertyValue(n).trim():''; };

/* góc nhìn xiên mặc định cho tinh thể: nhìn chéo ba trục để các hàng ion không chồng lên nhau (R = Rx(a)·Ry(b)) */
function viewR(){ const a=0.42, b=-0.62, ca=Math.cos(a), sa=Math.sin(a), cb=Math.cos(b), sb=Math.sin(b);
  return [[cb,0,sb],[sa*sb,ca,-sa*cb],[-ca*sb,sa,ca*cb]]; }

/* ================= tinh thể ================= */
function buildCrystal(keepView){ const mt=tpl().metal; X.cell=mt?C.metal(mt):C.nacl(X.n); X.sel=-1; const V=X.x.V; V.home=viewR(); V.sel=[]; V.tags=[]; V.setMol(C.toMol(X.cell),keepView); if(!keepView) V.setView({R:viewR(),zoom:1}); paint(); }
function paintCrystal(){ const V=X.x.V, cell=X.cell; if(!cell) return; const acc=cvTok('--accent')||'#C92A6B', mut=cvTok('--muted')||'#888';
  V.acol={}; V.aal={}; V.halo={}; V.noQ=true; V.lp=false; V.tags=[];
  V.extras=C.edges(cell).map(e=>({a:e.a,b:e.b,c:X.count&&e.ref?acc:mut,w:X.count&&e.ref?2.4:1}));
  if(X.sel>=0&&X.sel<cell.ions.length){ const nb=C.neighbors(cell,X.sel), keep=new Set([X.sel].concat(nb.map(v=>v.j)));
    cell.ions.forEach((o,i)=>{ if(!keep.has(i)) V.aal[i]=0.16; });
    nb.forEach(v=>{ V.halo[v.j]=acc; const p=cell.ions[X.sel], q=cell.ions[v.j]; V.extras.push({a:[p.x,p.y,p.z],b:[q.x,q.y,q.z],c:acc,w:2,dash:true}); });
    V.sel=[X.sel]; }
  else { V.sel=[]; if(X.count) cell.ions.forEach((o,i)=>{ if(o.site) V.acol[i]=SC[o.site]; else V.aal[i]=0.14; }); }
  V.redraw(); }
/* tinh thể kim loại (mở rộng) */
function infoMetal(){ const cell=X.cell, cnt=C.countCell(cell)[cell.el], el=cell.el, e=D.get(el);
  let h='<h3 class="pt-name">'+esc(T(C.METAL[cell.type].n))+' ('+esc(el)+')</h3><p class="pt-sub">'+esc(T('Tinh thể kim loại'))+' · <span class="pt-ext">'+esc(T('Mở rộng — TT32 không nêu kiểu mạng'))+'</span></p>'+
    '<dl class="pt-dl pt-cdl">'+
    '<dt>'+esc(T('Kim loại tạo mạng'))+'</dt><dd>'+esc(el)+' ('+esc(T(e.n))+')</dd>'+
    '<dt>'+esc(T('Kiểu mạng'))+'</dt><dd>'+esc(T(C.METAL[cell.type].n))+'</dd>'+
    '<dt>'+esc(T('Hằng số mạng'))+'</dt><dd>a = '+vn(cell.a,2)+' Å'+(cell.c?', c = '+vn(cell.c,2)+' Å':'')+'</dd>'+
    '<dt>'+esc(T('Số nguyên tử trong một ô'))+'</dt><dd>'+cell.per+'</dd>'+
    '<dt>'+esc(T('Số phối trí'))+'</dt><dd>'+cell.cn+'</dd>'+
    '<dt>'+esc(T('Độ đặc khít'))+'</dt><dd>'+cell.pf+' %</dd></dl>'+
    '<p class="hint">'+esc(T('Ion kim loại ở các nút mạng, các electron hóa trị chuyển động tự do giữa chúng (liên kết kim loại).'))+'</p>';
  if(X.sel>=0&&X.sel<cell.ions.length){ const nb=C.neighbors(cell,X.sel);
    h+='<div class="pt-sel pt-cry"><h4>'+esc(T('Nguyên tử đang chọn'))+': '+esc(el)+'</h4><dl class="pt-dl pt-cdl">'+
      '<dt>'+esc(T('Nguyên tử gần nhất thấy trong ô'))+'</dt><dd>'+nb.length+'</dd>'+(nb.length?'<dt>'+esc(T('Khoảng cách'))+'</dt><dd>'+vn(nb[0].d,2)+' Å</dd>':'')+
      '<dt>'+esc(T('Số phối trí'))+'</dt><dd><b>'+cell.cn+'</b></dd></dl>'+
      (nb.length<cell.cn?'<p class="hint">'+esc(T('Mô hình chỉ vẽ một ô mạng nên thấy {n} nguyên tử gần nhất; trong tinh thể mỗi nguyên tử có {cn} nguyên tử gần nhất.',{n:nb.length,cn:cell.cn}))+'</p>':'')+'</div>'; }
  if(X.count){ let rows=''; ['corner','face','edge','body'].forEach(site=>{ const c=cnt&&cnt[site]; if(!c) return; const o=cell.ions.find(x=>x.site===site), v=c*o.w;
      rows+='<tr><td><i class="pt-sw" style="background:'+SC[site]+'"></i>'+esc(T(cell.type==='hcp'?SNH[site]:SN[site]))+'</td><td>'+c+' × '+frac(o.w)+'</td><td><b>'+vn(v,0)+'</b></td></tr>'; });
    h+='<div class="pt-sel pt-cnt"><h4>'+esc(T('Đếm nguyên tử trong một ô mạng'))+'</h4><table class="t"><thead><tr><th>'+esc(T('Vị trí'))+'</th><th>'+esc(T('Số nguyên tử × phần thuộc ô'))+'</th><th>'+esc(T('Số nguyên tử'))+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="pt-ctres">'+esc(T('Mỗi ô mạng có {n} nguyên tử {el}.',{n:vn(cnt.total,0),el:el}))+'</p></div>'; }
  return h; }
function infoCrystal(){ const cell=X.cell; if(!cell) return ''; if(cell.metal) return infoMetal(); const cnt=C.countCell(cell);
  const nNa=cell.ions.filter(o=>o.el==='Na').length, nCl=cell.ions.length-nNa;
  let h='<h3 class="pt-name">'+esc(T('Tinh thể NaCl'))+'</h3><p class="pt-sub">'+esc(T('Tinh thể ion'))+' · '+X.n+'×'+X.n+'×'+X.n+' '+esc(T('ô mạng'))+'</p>'+
    '<dl class="pt-dl pt-cdl">'+
    '<dt>'+esc(T('Công thức'))+'</dt><dd class="pt-f">'+esc(C.formula(cell))+'</dd>'+
    '<dt>'+esc(T('Kiểu mạng'))+'</dt><dd>'+esc(T('Lập phương tâm diện'))+'</dd>'+
    '<dt>'+esc(T('Hằng số mạng'))+'</dt><dd>a = '+vn(cell.a,2)+' Å</dd>'+
    '<dt>'+esc(T('Khoảng cách Na⁺ – Cl⁻'))+'</dt><dd>'+vn(cell.a/2,2)+' Å (a/2)</dd>'+
    '<dt>'+esc(T('Số phối trí'))+'</dt><dd>6</dd>'+
    '<dt>'+esc(T('Số ion đang vẽ'))+'</dt><dd>'+cell.ions.length+' ('+nNa+' Na⁺, '+nCl+' Cl⁻)</dd></dl>'+
    '<p class="hint">'+esc(T('Ion Cl⁻ xếp theo mạng lập phương tâm diện; ion Na⁺ nằm ở trung điểm các cạnh và tâm ô, cũng tạo thành mạng lập phương tâm diện.'))+'</p>';
  if(X.sel>=0&&X.sel<cell.ions.length){ const o=cell.ions[X.sel], nb=C.neighbors(cell,X.sel), op=o.el==='Na'?'Cl':'Na';
    h+='<div class="pt-sel pt-cry"><h4>'+esc(T('Ion đang chọn'))+': '+esc(ION[o.el])+'</h4><dl class="pt-dl pt-cdl">'+
      '<dt>'+esc(T('Ion trái dấu gần nhất'))+'</dt><dd>'+nb.length+' '+esc(ION[op])+'</dd>'+
      (nb.length?'<dt>'+esc(T('Khoảng cách'))+'</dt><dd>'+vn(nb[0].d,2)+' Å</dd>':'')+
      '<dt>'+esc(T('Số phối trí'))+'</dt><dd><b>6</b></dd></dl>';
    if(nb.length<6) h+='<p class="hint">'+esc(T('Ion này nằm ở mặt ngoài của khối mô hình nên chỉ thấy {n} ion trái dấu. Trong tinh thể, mỗi ion đều được 6 ion trái dấu bao quanh; hãy bấm một ion ở giữa khối hoặc nhân lên 2×2×2, 3×3×3.',{n:nb.length}))+'</p>';
    else h+='<p class="hint">'+esc(T('Mỗi ion {a} được 6 ion {b} bao quanh ở trên, dưới, trước, sau, trái, phải (hình bát diện).',{a:ION[o.el],b:ION[op]}))+'</p>';
    h+='</div>'; }
  if(X.count){ let rows='', tot={};
    ['corner','edge','face','body'].forEach(site=>['Cl','Na'].forEach(el=>{ const c=cnt[el]&&cnt[el][site]; if(!c) return; const v=c*C.W[site];
      tot[el]=(tot[el]||0)+v;
      rows+='<tr><td><i class="pt-sw" style="background:'+SC[site]+'"></i>'+esc(T(SN[site]))+'</td><td>'+esc(ION[el])+'</td><td>'+c+' × '+FR[site]+'</td><td><b>'+vn(v,0)+'</b></td></tr>'; }));
    h+='<div class="pt-sel pt-cnt"><h4>'+esc(T('Đếm ion trong một ô mạng'))+'</h4><table class="t"><thead><tr><th>'+esc(T('Vị trí'))+'</th><th>'+esc(T('Ion'))+'</th><th>'+esc(T('Số ion × phần thuộc ô'))+'</th><th>'+esc(T('Số ion'))+'</th></tr></thead><tbody>'+rows+'</tbody></table>'+
      '<p class="pt-ctres">'+esc(T('Mỗi ô mạng có {na} Na⁺ và {cl} Cl⁻: tỉ lệ 1 : 1, công thức NaCl.',{na:vn(tot.Na||0,0),cl:vn(tot.Cl||0,0)}))+'</p>'+
      '<p class="hint">'+esc(T('Ion ở đỉnh thuộc chung 8 ô, ở trung điểm cạnh thuộc 4 ô, ở tâm mặt thuộc 2 ô, ở tâm ô chỉ thuộc ô đó.'))+'</p></div>'; }
  if(X.sel<0&&!X.count) h+='<p class="hint">'+esc(T('Trong tinh thể NaCl không có phân tử NaCl riêng lẻ: mỗi ion bị các ion trái dấu bao quanh và hút nhau bằng lực hút tĩnh điện (liên kết ion).'))+'</p>';
  h+='<div class="pt-yc"><h4>'+esc(T('Yêu cầu cần đạt'))+' · '+esc(T('Hóa học 10'))+'</h4><ul>'+YC_NACL.map(y=>'<li>'+esc(y)+'</li>').join('')+'</ul></div>';
  return h; }

/* ================= phức chất ================= */
function cxTpl(k){ const t=C.CX_TPL[k]; return C.cxClone(t.cx); }
function buildCx(keepView){ if(!X.cx) X.cx=cxTpl(X.k); const r=C.cxMol(X.cx), V=X.x.V; V.home=null; X.map=r.map; V.sel=[]; V.setMol(r.mol,keepView); paint(); }
/* chỉ số nguyên tử cho (nguyên tử đầu tiên) của phối tử ở vị trí pos */
const donorOf=pos=>X.map?X.map.indexOf(pos):-1;
function paintCx(){ const V=X.x.V; if(!X.cx) return; const acc=cvTok('--accent')||'#C92A6B';
  V.acol={}; V.aal={}; V.halo={}; V.noQ=false; V.lp=false; V.extras=[]; V.tags=[]; V.sel=[];
  const iso=C.isomer(X.cx), m=V.mol;
  if(iso.type){ V.tags=[{a:0,t:iso.type,c:iso.type==='cis'?'#5F3DC4':'#0B7285'}];
    const a=m.atoms[donorOf(iso.pos[0])], b=m.atoms[donorOf(iso.pos[1])]; if(a&&b) V.extras.push({a:[a.x,a.y,a.z],b:[b.x,b.y,b.z],c:iso.type==='cis'?'#5F3DC4':'#0B7285',w:2,dash:true}); }
  if(X.lig>=0){ X.map.forEach((p,i)=>{ if(p===X.lig) V.halo[i]=acc; }); V.sel=[donorOf(X.lig)]; }
  V.redraw(); }
function ligCount(cx){ const c={}; cx.ligands.forEach(l=>{ c[l]=(c[l]||0)+1; }); return c; }
function infoCx(){ const cx=X.cx; if(!cx) return ''; const g=C.GEO[cx.geom], e=D.get(cx.center.el), q=C.charge(cx), c=ligCount(cx), iso=C.isomer(cx);
  const ligs=C.LORD.filter(l=>c[l]).map(l=>c[l]+' '+C.LIG[l].n).join(', ');
  const donors=[...new Set(C.LORD.filter(l=>c[l]).map(l=>C.LIG[l].donor))].join(', ');
  let h='<h3 class="pt-name pt-f">'+esc(C.cxFormula(cx))+'</h3><p class="pt-sub">'+esc(T('Phức chất'))+' · '+esc(T(g.n))+'</p>'+
    '<dl class="pt-dl pt-cdl">'+
    '<dt>'+esc(T('Nguyên tử trung tâm'))+'</dt><dd>'+esc(cx.center.el+supQ(cx.center.ox))+' ('+esc(T(e.n))+')</dd>'+
    '<dt>'+esc(T('Số oxi hóa'))+'</dt><dd>+'+cx.center.ox+'</dd>'+
    '<dt>'+esc(T('Phối tử'))+'</dt><dd>'+esc(ligs)+'</dd>'+
    '<dt>'+esc(T('Nguyên tử cho'))+'</dt><dd>'+esc(donors)+'</dd>'+
    '<dt>'+esc(T('Số phối trí'))+'</dt><dd><b>'+cx.ligands.length+'</b></dd>'+
    '<dt>'+esc(T('Hình học'))+'</dt><dd>'+esc(T(g.n))+'</dd>'+
    '<dt>'+esc(T('Công thức'))+'</dt><dd class="pt-f">'+esc(C.cxFormula(cx))+'</dd>'+
    '<dt>'+esc(T('Điện tích'))+'</dt><dd>'+esc(qTxt(q))+(q?'':' ('+T('phức trung hòa')+')')+'</dd></dl>'+
    '<p class="hint">'+esc(T('Nét đứt là liên kết cho nhận: nguyên tử cho của phối tử góp cặp electron không liên kết cho nguyên tử trung tâm.'))+'</p>';
  // phối tử đang chọn: thay bằng phối tử khác
  if(X.lig>=0&&X.lig<cx.ligands.length){ const l=cx.ligands[X.lig], L=C.LIG[l];
    h+='<div class="pt-sel pt-lg"><h4>'+esc(T('Phối tử đang chọn'))+': '+esc(L.n)+' · '+esc(T('vị trí'))+' '+(X.lig+1)+'</h4>'+
      '<p class="hint">'+esc(T('Nguyên tử cho: {d}. Thay bằng:',{d:L.donor}))+'</p><div class="pt-bops">'+
      LKEYS.map(k=>'<button type="button" class="btn sm pt-lig" data-l="'+k+'" aria-pressed="'+(k===l)+'">'+esc(C.LIG[k].n)+'</button>').join('')+'</div></div>'; }
  // đồng phân cis / trans
  h+='<div class="pt-sel pt-ct pt-cxiso"><h4>'+esc(T('Đồng phân cis / trans'))+'</h4>';
  if(iso.type){ const B=C.LIG[iso.B].n;
    h+='<p class="pt-ctres">'+esc(T(iso.type==='cis'?'Đồng phân cis: hai phối tử {b} ở cạnh nhau (góc 90°).':'Đồng phân trans: hai phối tử {b} ở hai phía đối diện (góc 180°).',{b:B}))+'</p>'+
      '<p class="hint">'+esc(T('Dạng {f}: chỉ hai phối tử {b} khác các phối tử còn lại.',{f:iso.form,b:B}))+'</p>'+
      '<div class="pt-bops"><button type="button" class="btn sm" id="ptCxFlip">'+esc(T('Đổi cis ↔ trans'))+'</button></div>'; }
  else { const why={tet:'Phức tứ diện: mọi vị trí phối tử đều kề nhau nên không có cis, trans.',same:'Chỉ có một loại phối tử.',form:'Chỉ xét dạng MA₂B₂ vuông phẳng và MA₄B₂ bát diện.'}[iso.why];
    h+='<p class="pt-ctres no">'+esc(T('Phức này không có đồng phân cis/trans.'))+'</p><p class="hint">'+esc(T(why))+'</p>'; }
  h+='</div>';
  if(X.lig<0) h+='<p class="hint">'+esc(T('Bấm một phối tử trên hình để thay bằng H₂O, NH₃, Cl⁻ hoặc OH⁻.'))+'</p>';
  h+='<div class="pt-yc"><h4>'+esc(T('Yêu cầu cần đạt'))+' · '+esc(T('Hóa học 12'))+'</h4><ul>'+YC_CX.map(y=>'<li>'+esc(T(y))+'</li>').join('')+'</ul></div>';
  return h; }
/* một bước sửa phức (thay phối tử, đổi cis/trans): lưu lịch sử để hoàn tác */
function change(nx){ if(!nx) return false; X.hist.push(X.cx); X.cx=nx; buildCx(true); X.x.info(); X.x.persist(); paintBar(); return true; }
function undo(redo){ const cur=X.cx, o=redo?X.hist.redo(cur):X.hist.undo(cur); if(!o) return false; X.cx=o; if(X.lig>=o.ligands.length) X.lig=-1; buildCx(true); X.x.info(); X.x.persist(); paintBar(); return true; }

/* ================= chung ================= */
const paint=()=>kind()==='crystal'?paintCrystal():paintCx();
function build(keepView){ X.lig=-1; X.sel=-1; if(kind()==='crystal'){ X.cx=null; X.map=null; buildCrystal(keepView); } else { X.cell=null; buildCx(keepView); } }

const cxThumb=k=>{ const c=C.CX_TPL[k].cx, r=C.cxMol(C.complex(c.geom,c.center,c.ligands)); return r.atoms?r:r.mol||r.m; };
function lib(){ return GRP.map(g=>'<div class="pt-grp"><h3>'+esc(T(g.n))+' <small>'+esc(T(g.lop))+'</small></h3>'+
  TPL.filter(t=>t.g===g.id).map(t=>{ let a, b;
    if(t.metal){ const m0=C.METAL[t.metal]; a=T(m0.n); b=m0.el+' · '+T('số phối trí')+' '+m0.cn; }
    else if(t.kind==='crystal'){ a=T('Tinh thể NaCl'); b='NaCl · '+T('ô mạng lập phương'); }
    else { const cx=C.CX_TPL[t.k].cx; a=C.cxFormula(cx); b=T(C.GEO[cx.geom].n)+' · '+T('số phối trí')+' '+cx.ligands.length; }
    return '<button type="button" class="pt-item pt-tpl" data-ck="'+t.k+'"'+(t.k===X.k?' aria-current="true"':'')+'>'+(window.PT_TH?PT_TH.html('ck-'+t.k,()=>t.kind==='crystal'?C.toMol(t.metal?C.metal(t.metal):C.nacl(1)):cxThumb(t.k),t.kind==='crystal'?{R:viewR(),zoom:1.05}:null):'')+'<span>'+esc(a)+'</span><small>'+esc(b)+'</small></button>'; }).join('')+'</div>').join(''); }

function paintBar(){ const b=bar(); if(!b) return;
  if(!b.dataset.wired){ b.dataset.wired='1';
    b.addEventListener('click',e=>{ if(!X.x) return;
      if(e.target.closest('#ptCount')){ X.count=!X.count; if(X.count) X.sel=-1; paint(); paintBar(); X.x.info(); X.x.persist(); const t=X.count&&document.querySelector('#ptInfo .pt-cnt'); if(t) t.scrollIntoView({block:'nearest'}); }
      else if(e.target.closest('#ptCxEdit')) toBuild(); else if(e.target.closest('#ptCxUndo')) undo(false); else if(e.target.closest('#ptCxRedo')) undo(true); }); }
  if(kind()==='crystal'&&tpl().metal){
    b.innerHTML='<div class="pt-bops"><button type="button" class="btn sm" id="ptCount" aria-pressed="'+X.count+'">'+esc(T('Đếm nguyên tử'))+'</button></div>'+
      '<p class="pt-bhint">'+esc(T('Bấm một nguyên tử để xem các nguyên tử gần nhất. Bật Đếm nguyên tử để đếm số nguyên tử thuộc một ô mạng.'))+'</p>'; }
  else if(kind()==='crystal'){
    b.innerHTML='<div class="pt-bops"><span class="pt-blab">'+esc(T('Số ô mạng'))+'</span><div class="seg" id="ptCryN" aria-label="'+esc(T('Số ô mạng'))+'"></div>'+
      '<button type="button" class="btn sm" id="ptCount" aria-pressed="'+X.count+'">'+esc(T('Đếm ion'))+'</button></div>'+
      '<p class="pt-bhint">'+esc(T('Bấm một ion để xem các ion trái dấu bao quanh. Bật Đếm ion để đếm số ion thuộc một ô mạng theo vị trí.'))+'</p>';
    seg($('#ptCryN'),[['1','1×1×1'],['2','2×2×2'],['3','3×3×3']],String(X.n),k=>{ X.n=+k; buildCrystal(true); paintBar(); X.x.info(); X.x.persist(); }); }
  else b.innerHTML='<div class="pt-bops"><button type="button" class="btn sm" id="ptCxUndo"'+(X.hist.u.length?'':' disabled')+'>'+esc(T('Hoàn tác'))+'</button>'+
      '<button type="button" class="btn sm" id="ptCxRedo"'+(X.hist.r.length?'':' disabled')+'>'+esc(T('Làm lại bước'))+'</button>'+
      '<button type="button" class="btn sm" id="ptCxEdit">'+esc(T('Mở phức này trong Dựng'))+'</button></div>'+
      '<p class="pt-bhint">'+esc(T('Bấm một phối tử để thay phối tử. Nét đứt là liên kết cho nhận.'))+'</p>'; }

/* ---------- thao tác ---------- */
function click(x,hit){
  if(kind()==='crystal'){ if(hit.atom>=0){ X.sel=X.sel===hit.atom?-1:hit.atom; } else X.sel=-1; }
  else { const p=hit.atom>=0&&X.map?X.map[hit.atom]:-1; X.lig=p>=0&&p!==X.lig?p:-1; }
  paint(); x.info(); return true; }
function pickTpl(k){ X.k=k; X.hist.clear(); if(kind()==='complex') X.cx=cxTpl(k); build(false); paintBar(); X.x.renderLib(); X.x.info(); X.x.persist(); refreshModeBar(); }
/* chế độ phân tử mờ đi chỉ khi đang xem tinh thể: vẽ lại thanh chế độ khi đổi giữa tinh thể và phức */
function refreshModeBar(){ const el=$('#ptMode'); if(!el) return; const ex=true;
  el.querySelectorAll('button').forEach(b=>{ const off=ex&&b.dataset.k!=='tinhthe'; b.classList.toggle('pt-mdim',off); if(off) b.title=T('Chế độ này dành cho phân tử'); else b.removeAttribute('title'); }); }
document.addEventListener('click',e=>{ if(PHANTU.mode!=='tinhthe'||!X.x) return;
  const t=e.target.closest('#ptLib .pt-tpl'); if(t){ pickTpl(t.dataset.ck); return; }
  const l=e.target.closest('#ptInfo .pt-lig'); if(l&&X.lig>=0){ if(X.cx.ligands[X.lig]!==l.dataset.l) change(C.replaceLigand(X.cx,X.lig,l.dataset.l)); return; }
  if(e.target.closest('#ptCxFlip')){ change(C.flipIsomer(X.cx)); return; }
  if(e.target.closest('#ptClear')){ X.sel=-1; X.lig=-1; paint(); X.x.info(); } });
document.addEventListener('keydown',e=>{ if(location.hash!=='#phan-tu'||PHANTU.mode!=='tinhthe'||!X.x) return;
  const tg=e.target, typing=tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'||tg.isContentEditable); if(typing) return;
  if(e.key==='Escape'&&(X.sel>=0||X.lig>=0)){ X.sel=-1; X.lig=-1; paint(); X.x.info(); return; }
  const k=(e.key||'').toLowerCase(), mod=(e.ctrlKey||e.metaKey)&&!e.altKey;
  if(mod&&(k==='z'||k==='y')&&kind()==='complex'){ if(undo(k==='y'||e.shiftKey)) e.preventDefault(); } });
/* mở một phân tử (thư viện cũ, NoteMath, Mô phỏng) khi đang ở chế độ này: trở về chế độ Xem để thấy phân tử đó
   (chỉ khi chế độ đã vào thật: lúc khởi động, ui.js mở lại phân tử trước rồi mới vào lại chế độ đã lưu) */
PHANTU.onChange(e=>{ if(e.reason==='open'&&PHANTU.mode==='tinhthe'&&X.x){ X.opening=true; try{ PHANTU.setMode('xem'); }finally{ X.opening=false; } } });
if(window.THEME&&THEME.on) THEME.on(()=>{ if(PHANTU.mode==='tinhthe'&&X.x) paint(); });

/* mở phức đang xem thành một phân tử ở chế độ Dựng; giữ công thức phức tới khi sửa cấu trúc (L32), phân tử tự dựng trước đó vẫn lấy lại được bằng Hoàn tác */
function toBuild(){ const x=X.x; if(!x||!X.cx) return false; const r=C.cxMol(X.cx), f=C.cxFormula(X.cx); x.openMol(M.clone(r.mol),f,null,f); PHANTU.setMode('dung'); return true; }

/* ---------- tệp, NoteMath, mở lại (Việc 26) ---------- */
function crystalState(){ const mt=tpl().metal; return {type:mt||'nacl',n:mt?1:X.n,count:X.count}; }
function crystalTitle(){ const mt=tpl().metal; return mt?T(C.METAL[mt].n)+' ('+C.METAL[mt].el+')':T('Tinh thể NaCl'); }
function saveFile(x){ const view=x.V.view();
  if(kind()==='crystal') return C.crystalFile(crystalState(),{name:crystalTitle(),view:view});
  return C.complexFile(X.cx,{view:view}); }
function nmSource(x){ if(kind()==='crystal'){ const st=crystalState();
    return {src:{crystal:st,title:crystalTitle()},caption:crystalTitle()+(st.type==='nacl'?' · '+st.n+'×'+st.n+'×'+st.n+' '+T('ô mạng'):'')}; }
  const f=C.cxFormula(X.cx); return {src:{complex:C.cxClone(X.cx),file:C.complexFile(X.cx),title:f},caption:f}; }
/* mở {crystal} | {complex} (tệp hoặc nguồn NoteMath); dữ liệu sai thì ném lỗi để nơi gọi báo */
function load(o){ if(!o||!(o.crystal||o.complex)) return false; const r=C.readSpecial(Object.assign({},o,{kind:'phantu'}));
  if(r.crystal){ const t=r.crystal.type; X.k=t==='nacl'?'nacl':t; X.n=r.crystal.n; X.count=r.crystal.count; X.cx=null; }
  else { const cx=r.complex, m=Object.keys(C.CX_TPL).find(k=>{ const t=C.CX_TPL[k].cx; return t.geom===cx.geom&&t.center.el===cx.center.el; })||Object.keys(C.CX_TPL)[0]; X.k=m; X.cx=cx; }
  X.hist.clear(); X.lig=-1; X.sel=-1;
  if(PHANTU.mode!=='tinhthe') PHANTU.setMode('tinhthe');
  else { build(false); paintBar(); X.x.renderLib(); X.x.info(); refreshModeBar(); }
  if(o.view&&X.x) X.x.V.setView(o.view);
  if(X.x) X.x.persist(); return true; }
PHANTU.addOpener(load);
const LOCK=['#ptLP'];
PHANTU.addMode('tinhthe','Tinh thể – phức chất',{
  exclusive:true,
  hint:'Kéo để xoay · lăn chuột hoặc chụm hai ngón để phóng to · Shift + kéo hoặc kéo hai ngón để dời · bấm ion, nguyên tử hoặc phối tử để xem thông tin · Esc bỏ chọn.',
  molView:()=>X.back,
  owns:['undo','tags'],
  enter(x){ X.x=x; X.back=x.V.view(); const b=bar(); if(b) b.hidden=false; paintBar();
    LOCK.forEach(s=>{ const el=$(s); if(el){ el.disabled=true; } });
    build(false); paintBar(); },
  leave(x){ const b=bar(); if(b) b.hidden=true; const V=x.V; V.acol={}; V.aal={}; V.halo={}; V.extras=[]; V.noQ=false; V.sel=[]; V.tags=[]; V.home=null; V.lp=x.S.lp;
    LOCK.forEach(s=>{ const el=$(s); if(el){ el.disabled=false; el.removeAttribute('title'); } });
    X.x=null; X.cell=null; X.lig=-1;
    // trả lại phân tử của người dùng cùng góc nhìn cũ; vừa mở phân tử khác thì giữ góc nhìn vừa đặt
    if(X.opening) V.setMol(x.S.mol,true); else { V.setMol(x.S.mol); if(X.back) V.setView(X.back); } X.back=null; },
  click:click,
  atomInfo:false,
  lib:()=>lib(),
  infoAll:()=>kind()==='crystal'?infoCrystal():infoCx(),
  fileName:()=>kind()==='crystal'?(tpl().metal?C.METAL[tpl().metal].el+'-'+tpl().metal:'NaCl-'+X.n+'x'+X.n+'x'+X.n):plain(C.cxFormula(X.cx||cxTpl(X.k))),
  saveFile:x=>saveFile(x),
  nmSource:x=>nmSource(x),
  persist:()=>{ const o={k:X.k,n:X.n,count:X.count}; if(kind()==='complex'&&X.cx) o.cx=C.cxClone(X.cx); return o; }
});
/* cho kiểm thử */
PHANTU.crystal={get state(){ return {k:X.k,kind:kind(),n:X.n,count:X.count,sel:X.sel,ions:X.cell?X.cell.ions.length:0,lig:X.lig,
    formula:X.cx?C.cxFormula(X.cx):(X.cell?C.formula(X.cell):''),iso:X.cx?C.isomer(X.cx).type:null,undo:X.hist.u.length,redo:X.hist.r.length}; },
  get cell(){ return X.cell; }, get cx(){ return X.cx?C.cxClone(X.cx):null; }, get map(){ return X.map?X.map.slice():null; },
  select(i){ if(!X.x) return false; X.sel=i; paint(); X.x.info(); return true; },setN(n){ if(!X.x) return false; X.n=n; buildCrystal(true); paintBar(); X.x.info(); X.x.persist(); return true; },
  open(k){ if(!X.x) return false; pickTpl(k); return true; },toBuild:toBuild, load:load};
})();
