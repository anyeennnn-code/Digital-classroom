/* ================= BỐ CỤC GỌN CHO MỌI THẺ (phiên bản 74, giáo viên duyệt bản mẫu 18/11/2026) =================
   Ghép trước 09_khoi_dong.js (cùng phạm vi). Không viết lại giao diện: chỉ CHUYỂN CHỖ các khối HTML có sẵn (giữ nguyên id và
   trình nghe sự kiện) vào bốn kiểu chứa dùng chung (TPUI):
   - menu(): nút trên thanh công cụ của vùng hình, bấm thì xổ xuống một khung nổi (position:fixed, không bị cắt khi thanh cuộn ngang);
     bấm ra ngoài hoặc Esc thì đóng. Nút bánh răng “Hiển thị” là một menu canh phải.
   - dialog(): hộp thoại giữa màn hình (Danh mục lệnh, Hình mẫu).
   - sheet(): trang thay chỗ cột trái, có nút quay lại (Khối tròn xoay, Khối theo thiết diện).
   - hint overlay: dải hướng dẫn công cụ nằm ở đáy hình vẽ (Hình học, Hình không gian), chỉ hiện khi đang dùng công cụ.
   Cột trái chỉ giữ ô lệnh / ô nhập và danh sách đối tượng. Hình không gian: danh sách chia Giả thiết / Dựng thêm / Số đo (05),
   đối tượng đang chọn mở rộng ngay dưới dòng của nó.
   Kiểm thử cũ thao tác trên bố cục cũ: đặt localStorage 'toanpad.ui.expand' = '1' trước khi nạp trang thì giữ bố cục cũ
   (không chuyển chỗ gì); kiểm thử bố cục mới ở tests/t_toanpad_ui.js. */
const TPUI=(function(){
  let expand=false; try{ expand=localStorage.getItem('toanpad.ui.expand')==='1'; }catch(e){}
  const sv=(d,w)=>'<svg viewBox="0 0 20 20" width="'+(w||17)+'" height="'+(w||17)+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
  const IC={
    car:'<svg class="tpcar" viewBox="0 0 10 10" width="9" height="9" aria-hidden="true"><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
    cog:sv('<circle cx="10" cy="10" r="2.6"/><path d="M10 2v2.5M10 15.5V18M4.3 4.3l1.8 1.8M13.9 13.9l1.8 1.8M2 10h2.5M15.5 10H18M4.3 15.7l1.8-1.8M13.9 6.1l1.8-1.8"/>'),
    pt:sv('<circle cx="10" cy="10" r="2.6" fill="currentColor"/><circle cx="10" cy="10" r="6.5" opacity=".4"/>'),
    ln:sv('<path d="M3 16L17 4"/><circle cx="6" cy="13.4" r="1.5" fill="currentColor"/><circle cx="14" cy="6.6" r="1.5" fill="currentColor"/>'),
    pl:sv('<path d="M3 13l5-8 9 2-5 8z" fill="currentColor" fill-opacity=".15"/>'),
    tf:sv('<path d="M4 14l4-8 4 8z"/><path d="M12 14l4-8" stroke-dasharray="2 2"/>'),
    ms:sv('<path d="M3 15h14M3 15V5M7 15v-2M11 15v-2M15 15v-2"/>'),
    fc:sv('<path d="M4 15l3-10h10l-3 10z" fill="currentColor" fill-opacity=".25"/>'),
    sol:sv('<ellipse cx="10" cy="5" rx="6" ry="2"/><path d="M4 5v9c0 1.1 2.7 2 6 2s6-.9 6-2V5"/>'),
    lib:sv('<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="11" y="3" width="6" height="6" rx="1.5"/><rect x="3" y="11" width="6" height="6" rx="1.5"/><rect x="11" y="11" width="6" height="6" rx="1.5"/>'),
    an:sv('<path d="M3 16c3-9 5-11 7-6s4 3 7-6"/><path d="M3 17h14" opacity=".5"/>'),
    st:sv('<path d="M4 15h3v-3h3V9h3V6h3"/>'),
    book:sv('<path d="M4 4h5a2 2 0 0 1 2 2v10a2 2 0 0 0-2-2H4z M16 4h-5a2 2 0 0 0-2 2"/><path d="M16 4v10h-5"/>'),
    def:sv('<path d="M5 6h10M5 10h10M5 14h6"/>'),
    kb:sv('<rect x="2.5" y="5" width="15" height="10" rx="2"/><path d="M5.5 8h1M9.5 8h1M13.5 8h1M6 12h8"/>'),
    ex:sv('<path d="M6 4h8M6 10h8M6 16h5"/><circle cx="3" cy="4" r=".8" fill="currentColor"/><circle cx="3" cy="10" r=".8" fill="currentColor"/><circle cx="3" cy="16" r=".8" fill="currentColor"/>'),
    chart:sv('<path d="M4 16V9M8 16V5M12 16v-6M16 16V7"/>'),
    list:sv('<path d="M7 5h10M7 10h10M7 15h10M3 5h.5M3 10h.5M3 15h.5"/>'),
    back:'<svg viewBox="0 0 14 14" width="13" height="13" aria-hidden="true"><path d="M9 2L4 7l5 5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'
  };
  const T=s=>s; // chữ được bộ dịch DOM (11) đổi khi chọn English
  let cur=null, curDlg=null;
  function place(m){ const r=m.btn.getBoundingClientRect(), dd=m.dd, W=dd.offsetWidth||300; let x=m.right?r.right-W:r.left; const VW=document.documentElement.clientWidth||innerWidth; x=Math.max(8,Math.min(VW-W-8,x));
    dd.style.left=Math.round(x)+'px'; dd.style.top=Math.round(r.bottom+6)+'px'; dd.style.maxHeight=Math.max(160,innerHeight-r.bottom-18)+'px'; }
  function close(){ if(!cur) return; const m=cur; cur=null; m.dd.hidden=true; m.btn.setAttribute('aria-expanded','false'); m.btn.classList.remove('open'); if(m.onClose) m.onClose(m); }
  function open(m){ if(cur&&cur!==m) close(); if(m.onOpen) m.onOpen(m); m.dd.hidden=false; m.btn.setAttribute('aria-expanded','true'); m.btn.classList.add('open'); cur=m; place(m); }
  document.addEventListener('pointerdown',e=>{ if(cur&&!cur.dd.contains(e.target)&&!cur.btn.contains(e.target)) close(); },true);
  document.addEventListener('keydown',e=>{ if(e.key!=='Escape') return; if(cur){ const b=cur.btn; close(); b.focus(); } else if(curDlg) curDlg.close(); });
  addEventListener('resize',()=>{ if(cur) place(cur); });
  document.addEventListener('scroll',e=>{ if(cur&&!cur.dd.contains(e.target)) place(cur); },true);
  document.addEventListener('click',e=>{ if(e.target.closest('.tabs')) close(); },true);
  function btn(o){ const b=document.createElement('button'); b.type='button'; b.className='tpb'+(o.cls?' '+o.cls:'')+(o.label?'':' tpbi');
    b.innerHTML=(o.icon?IC[o.icon]||o.icon:'')+(o.label?'<span class="tpl">'+T(o.label)+'</span>':'')+(o.caret===false?'':IC.car);
    if(o.title){ b.title=T(o.title); if(!o.label) b.setAttribute('aria-label',T(o.title)); } if(o.id) b.id=o.id; return b; }
  /* menu(thanh, {label, icon, title, nodes, right, wide, cls, before, dd, onOpen, onClose, id}) */
  function menu(host,o){ const b=btn(o); b.setAttribute('aria-haspopup','dialog'); b.setAttribute('aria-expanded','false');
    let dd=o.dd; if(!dd){ dd=document.createElement('div'); dd.className='tpdd'+(o.wide?' wide':''); dd.hidden=true; dd.setAttribute('role','dialog'); dd.setAttribute('aria-label',T(o.label||o.title||''));
      (o.nodes||[]).forEach(n=>{ if(n) dd.appendChild(n); }); (o.root||document.body).appendChild(dd); }
    if(o.before) host.insertBefore(b,o.before); else host.appendChild(b);
    const m={btn:b,dd:dd,right:!!o.right,onOpen:o.onOpen,onClose:o.onClose};
    b.addEventListener('click',()=>{ if(cur===m) close(); else open(m); }); return m; }
  /* dialog({title, nodes, root}) */
  function dialog(o){ const sc=document.createElement('div'); sc.className='tpscrim'; sc.hidden=true;
    sc.innerHTML='<div class="tpdlg'+(o.wide?' wide':'')+'" role="dialog" aria-modal="true"><header><h2>'+T(o.title)+'</h2><button type="button" class="tpx" title="Đóng" aria-label="Đóng">×</button></header><div class="tpdb"></div></div>';
    const body=sc.querySelector('.tpdb'); (o.nodes||[]).forEach(n=>{ if(n) body.appendChild(n); }); (o.root||document.body).appendChild(sc);
    const d={el:sc,body:body,open(){ close(); sc.hidden=false; curDlg=d; const f=body.querySelector('input,select,button'); if(f) setTimeout(()=>f.focus(),0); },close(){ sc.hidden=true; if(curDlg===d) curDlg=null; }};
    sc.addEventListener('click',e=>{ if(e.target===sc||e.target.closest('.tpx')) d.close(); }); return d; }
  /* sheet(cột trái, {title, nodes, back}) */
  function sheet(panel,o){ const sh=document.createElement('div'); sh.className='tpsheet'; sh.hidden=true;
    sh.innerHTML='<button type="button" class="tpback">'+IC.back+'<span>'+T(o.back||'Quay lại')+'</span></button><h2 class="tpsh">'+T(o.title)+'</h2>';
    (o.nodes||[]).forEach(n=>{ if(n) sh.appendChild(n); }); panel.appendChild(sh); let saved=[];
    const s={el:sh,open(){ close(); saved=[...panel.children].filter(c=>c!==sh).map(c=>[c,c.hidden]); saved.forEach(([c])=>{ c.hidden=true; }); sh.hidden=false; panel.scrollTop=0; const t=panel.getBoundingClientRect().top; if(t<70) scrollTo(0,Math.max(0,t+scrollY-70)); },
      close(){ sh.hidden=true; saved.forEach(([c,h])=>{ c.hidden=h; }); saved=[]; }, get isOpen(){ return !sh.hidden; }};
    sh.querySelector('.tpback').addEventListener('click',()=>s.close()); return s; }
  /* thanh công cụ của vùng hình: dùng thanh có sẵn (.gbar) hoặc tạo mới ở đầu cột phải */
  function bar(stage,existing){ let b=existing; if(!b){ b=document.createElement('div'); b.className='gbar tpbar'; stage.insertBefore(b,stage.firstChild); } b.classList.add('tpbar');
    let lead=b.querySelector(':scope>.tplead'); if(!lead){ lead=document.createElement('div'); lead.className='tplead'; b.insertBefore(lead,b.firstChild); } return {bar:b,lead:lead}; }
  const grp=(h,root)=>{ const e=[...(root||document).querySelectorAll('h2')].filter(x=>x.closest('.pane')).find(x=>x.textContent.trim().indexOf(h)===0); return e?e.closest('.group'):null; };
  const hideH2=g=>{ if(g){ const h=g.querySelector(':scope>h2'); if(h) h.classList.add('tpvh'); } return g; };
  /* dải hướng dẫn công cụ ở đáy hình vẽ */
  function hintOverlay(sheetEl,nodes,isIdle){ if(!sheetEl) return null; sheetEl.classList.add('tpstage'); const ov=document.createElement('div'); ov.className='tphint'; ov.setAttribute('aria-live','polite');
    nodes.forEach(n=>{ if(n) ov.appendChild(n); }); sheetEl.parentNode.insertBefore(ov,sheetEl); // dải nằm giữa thanh công cụ và hình, không che hình
    let last=''; const upd=()=>{ const was=ov.hidden; ov.hidden=isIdle(); const t=ov.textContent; if(!ov.hidden&&(was||t!==last)){ ov.classList.remove('flash'); void ov.offsetWidth; ov.classList.add('flash'); } last=t; }; upd(); new MutationObserver(upd).observe(sheetEl.closest('.pane')||document.body,{subtree:true,attributes:true,attributeFilter:['aria-pressed','aria-selected']});
    return {el:ov,update:upd}; }
  return {expand:expand,IC:IC,menu:menu,dialog:dialog,sheet:sheet,bar:bar,grp:grp,hideH2:hideH2,close:close,hintOverlay:hintOverlay,get open(){ return cur; }};
})();
window.TPUI=TPUI;

/* ---------------- áp bố cục cho từng thẻ ---------------- */
(function(){ if(TPUI.expand) return; document.documentElement.classList.add('tpui');
  let CUR=null; const G=h=>TPUI.grp(h,CUR); const P=id=>(CUR=document.getElementById('pane-'+id)), cols=p=>[...p.children], safe=(n,f)=>{ try{ f(); }catch(e){ console.warn('TPUI '+n,e); } };
  const toolsMenu=(B,groupsEl,GR,key,toolsEl,idle)=>{ /* nút nhóm công cụ trên thanh; một khung xổ xuống chứa các công cụ của nhóm vừa bấm */
    const dd=document.createElement('div'); dd.className='tpdd tptools'; dd.hidden=true; dd.setAttribute('role','dialog'); dd.appendChild(toolsEl); document.body.appendChild(dd);
    const ICK={pt:'pt',ln:'ln',fc:'pl',tf:'tf',ms:'ms',cs:'ln',pg:'pl',cr:'pt',cn:'pl'};
    if(!GR){ // nhiều nhóm (Hình học): một nút Công cụ, trong khung có hàng nhóm và các công cụ
      dd.insertBefore(groupsEl,toolsEl); const m=TPUI.menu(B.lead,{label:'Công cụ',icon:'ln',dd:dd});
      dd.addEventListener('click',e=>{ if(e.target.closest('button[data-st],button[data-gt]')) setTimeout(()=>{ TPUI.close(); mk(); },0); });
      const mk=()=>{ const sel=groupsEl.querySelector('[aria-selected=true]'); m.btn.classList.toggle('on',!idle()); m.btn.querySelector('.tpl').textContent=idle()?'Công cụ':(sel?sel.textContent:'Công cụ'); };
      new MutationObserver(mk).observe(B.bar.closest('.pane'),{subtree:true,attributes:true,attributeFilter:['aria-pressed']}); mk(); return [m]; }
    const btns=GR.map(g=>{ const k=g[0]; const m=TPUI.menu(B.lead,{label:g[1],icon:ICK[k]||'pt',dd:dd,onOpen:()=>{ const o=groupsEl.querySelector('[data-'+key+'="'+k+'"]'); if(o) o.click(); }}); m.btn.dataset.tpg=k; return m; });
    dd.addEventListener('click',e=>{ if(e.target.closest('button[data-st],button[data-gt]')) setTimeout(()=>{ TPUI.close(); mark(); },0); });
    const mark=()=>{ const sel=groupsEl.querySelector('[aria-selected=true]'), k=sel&&sel.dataset[key], busy=!idle(); btns.forEach(m=>m.btn.classList.toggle('on',busy&&m.btn.dataset.tpg===k)); };
    new MutationObserver(mark).observe(B.bar.closest('.pane'),{subtree:true,attributes:true,attributeFilter:['aria-pressed','aria-selected']}); mark(); groupsEl.classList.add('tpgone'); return btns; };

  /* ===== Tính toán ===== */
  safe('cas',()=>{ const p=P('cas'), [L,R]=cols(p); const B=TPUI.bar(R,null);
    const cat=TPUI.hideH2(G('Danh mục lệnh')), defs=TPUI.hideH2(G('Đã định nghĩa')), ang=G('Đơn vị góc'), keys=document.getElementById('keys');
    const dlg=TPUI.dialog({title:'Danh mục lệnh',nodes:[cat],wide:true});
    const b1=document.createElement('button'); b1.type='button'; b1.className='tpb'; b1.innerHTML=TPUI.IC.book+'<span class="tpl">Danh mục lệnh</span>'; b1.addEventListener('click',()=>dlg.open()); B.lead.appendChild(b1);
    TPUI.menu(B.lead,{label:'Đã định nghĩa',icon:'def',nodes:[defs]});
    const ci=document.getElementById('casIn'); if(keys&&ci){ const row=ci.closest('.row'); row.parentNode.insertBefore(keys,row.nextSibling); keys.classList.add('tpkeys'); }
    TPUI.menu(B.bar,{label:'Cài đặt',title:'Cài đặt: đơn vị góc',icon:'cog',nodes:[ang],right:true,caret:false,cls:'tpgear'});
  });
  /* ===== Đồ thị ===== */
  safe('graph',()=>{ const p=P('graph'), [L,R]=cols(p); const B=TPUI.bar(R,R.querySelector('.gbar'));
    if(!GDM) TPUI.menu(B.lead,{label:'Phân tích đồ thị',icon:'an',nodes:[TPUI.hideH2(G('Phân tích đồ thị'))],wide:true});
    else { /* trang thay cột trái: đồ thị không bị che khi phân tích (phiên bản 132) */
      const sh=TPUI.sheet(L,{title:'Phân tích đồ thị',back:'Danh sách hàm số',nodes:[TPUI.hideH2(G('Phân tích đồ thị'))]}), b=document.createElement('button'); b.type='button'; b.className='tpb'; b.innerHTML=TPUI.IC.an+'<span class="tpl">Phân tích đồ thị</span>'; b.setAttribute('aria-expanded','false'); B.lead.appendChild(b);
      const mk=()=>{ b.classList.toggle('on',sh.isOpen); b.setAttribute('aria-expanded',String(sh.isOpen)); }; new MutationObserver(mk).observe(sh.el,{attributes:true,attributeFilter:['hidden']});
      b.addEventListener('click',()=>{ if(sh.isOpen) sh.close(); else { sh.open(); if(sh.el.getBoundingClientRect().top>innerHeight*0.7) sh.el.scrollIntoView({block:'start'}); } }); }
    TPUI.menu(B.bar,{label:'Hiển thị',title:'Hiển thị',icon:'cog',nodes:[G('Hiển thị')],right:true,caret:false,cls:'tpgear'});
  });
  /* ===== Hình học ===== */
  safe('geo',()=>{ const p=P('geo'), [L,R]=cols(p); const B=TPUI.bar(R,document.getElementById('geoBar'));
    const tools=G('Công cụ'), cmd=G('Nhập bằng lệnh');
    const idle=()=>{ const m=document.querySelector('#geoBar [data-gt=move]'); return !!(m&&m.getAttribute('aria-pressed')==='true'); };
    toolsMenu(B,document.getElementById('geoGroups'),null,'gg',document.getElementById('geoTools'),idle);
    const hintRow=document.getElementById('geoHint').parentNode; TPUI.hintOverlay(R.querySelector('.sheet'),[document.getElementById('geoOpt'),hintRow],idle);
    tools.hidden=true; L.appendChild(tools); L.insertBefore(cmd,L.firstChild);
    TPUI.menu(B.lead,{label:'Các bước dựng',icon:'list',nodes:[TPUI.hideH2(G('Các bước dựng'))],wide:true});
    TPUI.menu(B.bar,{label:'Hiển thị',title:'Hiển thị',icon:'cog',nodes:[G('Hiển thị')],right:true,caret:false,cls:'tpgear'});
  });
  /* ===== Hình không gian ===== */
  safe('solid',()=>{ const p=P('solid'), [L,R]=cols(p); const B=TPUI.bar(R,document.getElementById('solidBar'));
    const tools=G('Công cụ'), cmd=G('Nhập bằng lệnh'), init=G('Hình ban đầu'), addPt=G('Thêm điểm theo tọa độ'), disp=G('Hiển thị'), list=G('Danh sách đối tượng');
    const rv=document.getElementById('rvBox'), cs=document.getElementById('csBox'), tpl=document.getElementById('tplBox'), nb=document.getElementById('numBox');
    const idle=()=>{ const m=document.querySelector('#solidBar [data-st=sel]'); return !!(m&&m.getAttribute('aria-pressed')==='true'); };
    // khung Tô mặt / tỉ số k của công cụ: đặt sẵn ở cột trái (paintPanel3 dùng lại phần tử có sẵn)
    let pb=document.getElementById('solidPaint'); if(!pb){ pb=document.createElement('div'); pb.id='solidPaint'; pb.className='group'; pb.hidden=true; }
    toolsMenu(B,document.getElementById('solidGroups'),GROUPS3,'sg',document.getElementById('solidTools'),idle);
    const hintRow=document.getElementById('solidHint').parentNode; TPUI.hintOverlay(R.querySelector('.sheet'),[hintRow,pb],idle); pb.classList.add('tppaint');
    const dist=document.getElementById('solidDist'), err=document.getElementById('solidErr'); const st=R.querySelector('.sheet'); const res=document.createElement('div'); res.className='tpres'; res.appendChild(dist); res.appendChild(err); st.appendChild(res);
    const resUpd=()=>{ res.hidden=!dist.textContent.trim()&&err.hidden; }; new MutationObserver(resUpd).observe(dist,{childList:true,subtree:true,characterData:true}); new MutationObserver(resUpd).observe(err,{attributes:true}); resUpd();
    tools.hidden=true;
    // cột trái: ô lệnh, giả thiết (hình ban đầu), thanh trượt, thêm điểm theo tọa độ (thu gọn), sổ dựng hình
    const det=document.createElement('details'); det.className='group tpdet'; det.innerHTML='<summary>Thêm điểm theo tọa độ</summary>'; TPUI.hideH2(addPt); det.appendChild(addPt);
    [cmd,init,nb,det,list,tools].forEach(n=>{ if(n) L.appendChild(n); }); const sh2=init.querySelector('h2'); if(sh2) sh2.textContent='Giả thiết';
    // hình mẫu: hộp thoại (mở sẵn danh sách)
    const dt=document.getElementById('tplDD'); if(dt){ dt.open=true; dt.classList.add('tpflat'); }
    const dlg=TPUI.dialog({title:'Hình mẫu mặt cong',nodes:[tpl]}); tpl.addEventListener('click',e=>{ if(e.target.closest('[data-tpl3]')) setTimeout(()=>dlg.close(),0); });
    // trang dựng khối thay cột trái
    const sRv=TPUI.sheet(L,{title:'Khối tròn xoay',back:'Sổ dựng hình',nodes:[TPUI.hideH2(rv)]}), sCs=TPUI.sheet(L,{title:'Khối theo thiết diện',back:'Sổ dựng hình',nodes:[TPUI.hideH2(cs)]});
    const fill=c=>{ const i=document.getElementById('solidCmd'); i.value=c; i.focus(); i.setSelectionRange(c.length,c.length); i.dispatchEvent(new Event('input',{bubbles:true})); };
    const items=[['Khối tròn xoay','Quay miền phẳng quanh một trục',()=>sRv.open()],['Khối theo thiết diện','Biết diện tích thiết diện S(x)',()=>sCs.open()],
      ['Cắt khối bằng mặt phẳng','Trụ, nón, cầu: khối nêm, chỏm cầu',()=>fill('CatKhoi(tru(2, 4), z = x)')],['Giao hai hình trụ','x² + y² ≤ r², x² + z² ≤ r²',()=>fill('GiaoHaiTru(2)')],
      ['Mặt cong z = f(x, y)','Gõ hàm hai biến',()=>fill('z = 0.25(x^2 + y^2)')],['Mặt tham số','BeMat(x(u,v), y(u,v), z(u,v), u, a, b, v, c, d)',()=>fill('BeMat(u, sqrt(u) cos(v), sqrt(u) sin(v), u, 0, 4, v, 0, 2pi)')],
      ['Đường cong tham số','DuongCong(x(t), y(t), z(t), t, a, b)',()=>fill('DuongCong(cos(t), sin(t), t/4, t, 0, 4pi)')],['Thanh trượt số','Dùng tên thanh trượt trong lệnh khối',()=>{ document.getElementById('numAdd').click(); }]];
    const box=document.createElement('div'); box.className='tpitems'; box.innerHTML=items.map((it,i)=>'<button type="button" class="tpit" data-tpi="'+i+'"><b>'+it[0]+'</b><small>'+it[1]+'</small></button>').join('');
    box.addEventListener('click',e=>{ const b=e.target.closest('[data-tpi]'); if(!b) return; TPUI.close(); items[+b.dataset.tpi][2](); });
    TPUI.menu(B.lead,{label:'Khối, mặt cong',icon:'sol',nodes:[box]});
    const bl=document.createElement('button'); bl.type='button'; bl.className='tpb tplib'; bl.innerHTML=TPUI.IC.lib+'<span class="tpl">Hình mẫu</span>'; bl.addEventListener('click',()=>dlg.open()); B.bar.insertBefore(bl,B.lead.nextSibling);
    TPUI.menu(B.bar,{label:'Hiển thị',title:'Hiển thị',icon:'cog',nodes:[disp],right:true,caret:false,cls:'tpgear'});
    // thanh trượt: chỉ hiện khi có
    const nbUpd=()=>{ nb.hidden=!(so.num&&so.num.length); }; nbUpd(); new MutationObserver(nbUpd).observe(document.getElementById('numList'),{childList:true});
    // đối tượng đang chọn mở rộng ngay dưới dòng của nó trong sổ dựng hình
    const prop=document.getElementById('solidPropBox'), home=document.createComment('solidPropBox'); L.appendChild(prop); prop.parentNode.insertBefore(home,prop); prop.classList.add('tpinline'); TPUI.hideH2(prop);
    const lst=document.getElementById('solidList');
    const old=solidInfo; solidInfo=function(){ if(prop.parentNode!==home.parentNode) home.parentNode.insertBefore(prop,home.nextSibling); old.apply(this,arguments); const r=lst.querySelector('.gobj.on'); if(r&&!prop.hidden) r.parentNode.insertBefore(prop,r.nextSibling); };

  });
  /* ===== Trục số ===== */
  safe('nl',()=>{ const p=P('nl'), [L,R]=cols(p); const head=R.querySelector('.row'); const B=TPUI.bar(R,null); if(head) R.insertBefore(B.bar,head.nextSibling);
    const zb=head&&head.querySelector('.row'); if(zb){ [...zb.children].forEach(c=>B.bar.appendChild(c)); zb.remove(); }
    TPUI.menu(B.bar,{label:'Cấu hình',title:'Cấu hình trục số',icon:'cog',nodes:[G('Cấu hình trục số')],right:true,caret:false,cls:'tpgear'});
  });
  /* ===== Dãy số ===== */
  safe('seq',()=>{ const p=P('seq'), [L,R]=cols(p); const B=TPUI.bar(R,null);
    TPUI.menu(B.lead,{label:'Ví dụ',icon:'ex',nodes:[TPUI.hideH2(G('Ví dụ'))]});
    const tbl=G('Bảng số hạng'); tbl.classList.add('panel','tpcard'); R.appendChild(tbl);
    TPUI.menu(B.bar,{label:'Hiển thị',title:'Đồ thị: trục, lưới, khoảng hiển thị',icon:'cog',nodes:[G('Đồ thị')],right:true,caret:false,cls:'tpgear'});
  });
  /* ===== Thống kê (một biến): chọn loại biểu đồ trên khung biểu đồ ===== */
  safe('stat',()=>{ const v=document.querySelector('#pane-stat .stv[data-v="one"]'); if(!v) return; const [L,R]=[...v.children]; const B=TPUI.bar(R,null); const h=R.querySelector('h2'); if(h) R.insertBefore(B.bar,h.nextSibling);
    const sel=document.getElementById('st1Chart'), w=document.createElement('div'); w.className='group'; const hh=[...L.querySelectorAll('h2')].find(x=>x.textContent.trim()==='Biểu đồ');
    [sel.parentNode,document.getElementById('st1Hist'),document.getElementById('st1OutRow')].forEach(n=>{ if(n) w.appendChild(n); }); if(hh) hh.remove();
    const m=TPUI.menu(B.lead,{label:'Loại biểu đồ',icon:'chart',nodes:[w]}); const lab=()=>{ const t=m.btn.querySelector('.tpl'); t.textContent=sel.options[sel.selectedIndex].text; }; sel.addEventListener('change',lab); lab();
  });
  /* ===== Tài chính ===== */
  safe('fin',()=>{ const p=P('fin'), [L,R]=cols(p);
    const lg=G('Loại tính toán'), title=document.getElementById('finTitle'); const top=document.createElement('div'); top.className='tpbar tpleft'; L.insertBefore(top,L.firstChild);
    const m=TPUI.menu(top,{label:'Loại tính toán',icon:'list',nodes:[TPUI.hideH2(lg)],wide:true}); m.btn.classList.add('tpwide');
    const lab=()=>{ m.btn.querySelector('.tpl').textContent=title.textContent||'Loại tính toán'; }; new MutationObserver(lab).observe(title,{childList:true,characterData:true,subtree:true}); lab();
    document.getElementById('finList').addEventListener('click',e=>{ if(e.target.closest('[data-fin]')) setTimeout(()=>TPUI.close(),0); });
    const set=document.getElementById('finSetBox'); set.open=true; set.classList.add('tpflat');
    TPUI.menu(top,{label:'Cài đặt',title:'Cài đặt tài chính',icon:'cog',nodes:[set],right:true,caret:false,cls:'tpgear'}); title.classList.add('tpvh');
  });
})();

/* Hướng dẫn lần đầu (module tour của trang chính) hỏi vị trí các vùng bên trong ToánPad: {toanpad:'rects', id, sels:[…], scroll?}
   → trả {tprects:id, rects:[[x, y, w, h] | null]} theo tọa độ trong khung. Chỉ trả vị trí, không đọc nội dung. */
addEventListener('message',e=>{ if(!fromHost(e)) return; const d=e.data; if(!d||d.toanpad!=='rects'||!Array.isArray(d.sels)||!e.source) return;
  const vis=el=>{ const r=el.getBoundingClientRect(); return r.width>4&&r.height>4&&!el.closest('[hidden]'); };
  const pick=sel=>{ try{ return [...document.querySelectorAll(sel)].find(vis)||null; }catch(err){ return null; } };
  if(d.scroll){ const el=pick(d.scroll); if(el) try{ el.scrollIntoView({block:'nearest',inline:'nearest'}); }catch(err){} }
  const rects=d.sels.map(sel=>{ const el=pick(sel); if(!el) return null; const r=el.getBoundingClientRect(); return [r.left,r.top,r.width,r.height]; });
  try{ e.source.postMessage({tprects:d.id,rects:rects},'*'); }catch(err){} });
