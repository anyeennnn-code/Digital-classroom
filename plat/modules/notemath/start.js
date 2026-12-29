/* ===== NoteMath: khởi động khi mở phân hệ lần đầu, nối với các phân hệ khác của BITEX EduHub ===== */
(function(){
const IDS=['notebook','library','pen','shapes','mindmap','formula','ruler','edit','media','settings'];   // phân hệ con, theo thứ tự nhóm nút trên thanh công cụ
let app=null, starting=null;
/* ----- Khung bên cạnh: ToánPad, Giả lập máy tính mở bên phải NoteMath (1/3 màn hình), không rời trang NoteMath -----
   ToánPad: khung toanpad.html riêng (#nmTpFrame, data-toanpad để toanpad.js nhận "Gửi sang NoteMath", tải hình).
   Máy tính: chuyển nguyên phần #v-may-tinh vào khung, đóng hoặc rời NoteMath thì trả về chỗ cũ (dấu chỗ là một comment). */
const DOCK=(function(){
  let cur=null, home=null, want=store.get('nm.dock',null), wired=false;
  const D=()=>document.getElementById('nmDock'), T=()=>document.getElementById('nmTpFrame'), C=()=>document.getElementById('nmDockCalc');
  const post=(m)=>{ const f=T(); if(f&&f.contentWindow&&f.getAttribute('src')) try{ f.contentWindow.postMessage(m,'*'); }catch(e){} };
  const themeNow=()=>window.THEME?THEME.get():(document.documentElement.getAttribute('data-theme')||'system');
  function tpLoad(){ const f=T(); if(!f||f.getAttribute('src')) return;
    f.addEventListener('load',()=>{ post({ toanpad:'lang', lang:window.I18N?I18N.lang():'vi' }); post({ toanpad:'theme', theme:themeNow() }); });
    f.setAttribute('src',TPSRC); }
  function calcIn(){ const s=document.getElementById('v-may-tinh'); if(!s) return false;
    if(s.parentNode!==C()){ if(!home){ home=document.createComment('v-may-tinh'); s.parentNode.insertBefore(home,s); } C().appendChild(s); }
    s.hidden=false; if(ONSHOW['may-tinh']) try{ ONSHOW['may-tinh'](); }catch(e){ PHS.err('calc',e,'mở bên cạnh NoteMath'); } return true; }
  function calcOut(){ const s=document.getElementById('v-may-tinh'); if(s&&home&&s.parentNode===C()){ home.parentNode.insertBefore(s,home); s.hidden=curView!=='may-tinh'; } }
  function pressed(){ ['toan','calc'].forEach(k=>{ const b=document.querySelector('#v-notemath [data-id$=".dock-'+k+'"]'); if(b){ b.classList.toggle('on',cur===k); b.setAttribute('aria-pressed',String(cur===k)); } });
    const ti=document.getElementById('nmDockTitle'); if(ti){ ti.textContent=cur?I18N.t(cur==='toan'?'ToánPad':'Giả lập máy tính'):'';
      // phiên bản 78: ô biểu tượng màu của phân hệ (chép từ thanh phân hệ), màu đầu khung theo data-k
      const ic=cur&&document.querySelector('#side a[data-v="'+(cur==='toan'?'toan':'may-tinh')+'"] .ic svg'); if(ic){ const sp=document.createElement('span'); sp.className='nm-dic'; sp.setAttribute('aria-hidden','true'); sp.appendChild(ic.cloneNode(true)); ti.prepend(sp); } }
    const dk=D(); if(dk){ if(cur) dk.dataset.k=cur; else delete dk.dataset.k; } }
  function fit(){ if(app) requestAnimationFrame(()=>{ try{ app.canvas.resize(); app.canvas.invalidate(); }catch(e){} }); }
  function wire(){ if(wired) return; wired=true; const d=D();
    document.getElementById('nmDockClose').addEventListener('click',()=>close());
    document.getElementById('nmDockFull').addEventListener('click',()=>{ const k=cur; close(); location.hash=k==='toan'?'toan':'may-tinh'; });
    d.addEventListener('pointerdown',e=>{ if(!d.contains(document.activeElement)&&!e.target.closest('input,textarea,select,button,a,iframe')) d.focus({ preventScroll:true }); });
    if(window.I18N&&I18N.on) I18N.on(l=>post({ toanpad:'lang', lang:l }));
    new MutationObserver(()=>post({ toanpad:'theme', theme:themeNow() })).observe(document.documentElement,{ attributes:true, attributeFilter:['data-theme'] }); }
  function show(k){ const d=D(); if(!d) return false; wire();
    if(k==='calc'&&!document.getElementById('v-may-tinh')){ toast(I18N.t('Chưa có phân hệ Giả lập máy tính.')); return false; }
    cur=k; store.set('nm.dock',k); d.hidden=false; T().hidden=k!=='toan'; C().hidden=k!=='calc';
    if(k==='toan'){ tpLoad(); calcOut(); } else calcIn();
    pressed(); fit(); return true; }
  function close(keep){ calcOut(); cur=null; if(!keep) store.set('nm.dock',null); const d=D(); if(d) d.hidden=true; pressed(); fit(); }
  return { show, close, toggle:(k)=>cur===k?close():show(k), get current(){ return cur; },
    /** rời NoteMath: trả Máy tính về chỗ cũ nhưng nhớ để mở lại khi quay về */
    park(){ want=cur; if(cur) close(true); },
    resume(){ const k=want||store.get('nm.dock',null); want=null; if(k&&!cur) show(k); } };
})();
function start(){
  if(starting) return starting;
  const root=$('#v-notemath');
  starting=NM.req('core/app').startApp(root,{ moduleIds:IDS, isVisible:()=>curView==='notemath' }).then(a=>{ app=a; link(a); return a; })
    .catch(e=>{ PHS.err('notemath',e,'khởi động'); const p=document.createElement('p'); p.className='msg bad nm-msg'; p.setAttribute('role','alert'); p.textContent='NoteMath chưa khởi động được: '+(e&&e.message||e); root.insertBefore(p,$('#nm-app')); return null; });
  return starting; }
function link(a){
  // lỗi trong phân hệ con ghi cả vào sổ lỗi chung (PHS.status() trong Console)
  a.bus.on('module:error',ev=>{ if(ev&&ev.id) PHS.err('nm_'+ev.id,ev.message||ev.error||'lỗi',ev.where||''); },'core');
  // Máy tính không có trong NoteMath: dùng phân hệ Giả lập máy tính (ở đó có nút “Chèn vào NoteMath”).
  // ngôn ngữ dùng chung với cả trang
  if(window.I18N){ const L=window.I18N; if(a.settings.get('language')!==L.lang()) a.settings.set('language',L.lang());
    a.bus.on('settings:changed',({key})=>{ const v=a.settings.get('language'); if((key==='language'||key==='*')&&v&&v!==L.lang()) L.set(v); },'core');
    L.on(v=>{ if(a.settings.get('language')!==v) a.settings.set('language',v); });
    // nhãn tĩnh trong view.html nằm trong vùng data-noi18n: đổi theo ngôn ngữ ở đây (phiên bản 115)
    const lab=()=>{ [['nm-toolbar','Thanh công cụ NoteMath'],['nm-canvas','Trang sổ']].forEach(([id,s])=>{ const e=document.getElementById(id); if(e) e.setAttribute('aria-label',L.t(s)); });
      document.querySelectorAll('#nm-app .icon-btn').forEach(b=>{ const o=b.dataset.vi||b.title; if(o==='Đóng'||o==='Close'){ b.dataset.vi='Đóng'; b.title=L.t('Đóng'); } }); };
    lab(); L.on(lab); }

  // ----- Giai đoạn 6: liên kết thay cho làm lại -----
  const coreUI=a.ui.forModule('core',a.registry.helpersFor('core'));
  a.i18n.add({ en:{ 'Không tìm thấy bài thí nghiệm "{t}"':'Experiment "{t}" not found' } });
  // NoteMath → ToánPad, Giả lập máy tính mở ở khung bên phải (1/3 màn hình)
  a.i18n.add({ en:{ 'Máy tính':'Calculator', 'Mở ToánPad ở khung bên phải, vẫn viết tiếp trong NoteMath':'Open MathPad in a panel on the right and keep writing in NoteMath', 'ToánPad':'MathPad',
    'Mở Giả lập máy tính ở khung bên phải, vẫn viết tiếp trong NoteMath':'Open the calculator in a panel on the right and keep writing in NoteMath' } });
  // nút đặt trong nhóm Công thức (phân hệ formula); phân hệ đó không chạy thì để ở nhóm Hệ thống
  const fxOn=(()=>{ try{ return !!(a.registry.isActive&&a.registry.isActive('formula')); }catch(e){ return false; } })();
  const dockUI=fxOn?a.ui.forModule('formula',a.registry.helpersFor('formula')):coreUI;
  dockUI.addButton({ id:'dock-toan', icon:'📈', label:'ToánPad', title:'Mở ToánPad ở khung bên phải, vẫn viết tiếp trong NoteMath', onClick:()=>DOCK.toggle('toan') });
  // bản dựng không có phân hệ Giả lập máy tính (build.py --bo calc) thì không thêm nút
  if(document.getElementById('v-may-tinh')) dockUI.addButton({ id:'dock-calc', icon:'🧮', label:'Máy tính', title:'Mở Giả lập máy tính ở khung bên phải, vẫn viết tiếp trong NoteMath', onClick:()=>DOCK.toggle('calc') });
  DOCK.resume();
  // bài STEM: tìm theo tên bài dựng sẵn, rồi bài đã lưu cùng tên, rồi bài gốc của bài đã lưu
  const moSTEM=src=>{ const ten=n=>n&&BENCH.tenMoi?BENCH.tenMoi('stem',n):n, co=n=>n&&window.STEMX&&STEMX.TPL.some(x=>x[0]===n), hoi=(b,f)=>{ if(window.STEM_DM&&STEM_DM.giuBai) STEM_DM.giuBai(b,'mo').then(ok=>{ if(ok) f(); }).catch(e=>PHS.err('notemath',e,'mở bài STEM')); else f(); }, mo=n=>hoi((STEMX.TPL.find(x=>x[0]===n)||[])[2],()=>{ if(window.STEMFLOW) STEMFLOW.cap(n); LabShell.openTpl('stem','tpl',n); });
    const n=ten(src.title), g=ten(src.tpl), i=LabCore.savedList().findIndex(x=>x.subj==='stem'&&x.n===src.title);
    if(co(n)) mo(n); else if(i>=0&&window.STEM_DM) hoi(LabCore.savedList()[i].d.bench,()=>STEM_DM.moLuu(i)); else if(co(g)) mo(g); else if(src.title) toast(a.i18n.t('Không tìm thấy bài thí nghiệm "{t}"',{ t:src.title })); };
  // "Mở lại ở nơi tạo": hình chụp từ ToánPad, bàn thí nghiệm… (nút trên thanh chọn của phân hệ Chỉnh sửa)
  a.bus.on('content:open-source',({ source })=>{
    if(!source) return;
    if(source.app==='toanpad'&&window.TOANPAD){
      window.TOANPAD.send({ toanpad:'tab', tab:source.tab||'cas' });
      (source.exprs||[]).forEach((x,i)=>setTimeout(()=>window.TOANPAD.send({ toanpad:'graph', expr:x }),200*(i+1)));
    } else if(source.app==='phantu'&&window.PHANTU){   // Cấu trúc phân tử
      window.PHANTU.open(source);
    } else if((source.app==='mophong'||source.app==='lab')&&window.MOPHONG&&window.MOPHONG.find(source)){
      // bài đã chuyển sang phân hệ Mô phỏng (cả hình chụp cũ từ Thí nghiệm ảo): tra bảng bí danh rồi mở ở Mô phỏng
      window.MOPHONG.reopen(source);
    } else if(source.app==='lab'&&typeof BENCH!=='undefined'){   // BENCH khai báo bằng const ở mức trang (module thinghiem), không nằm trên window
      location.hash=source.subj==='stem'?'stem':'thi-nghiem';
      setTimeout(()=>{ try{ const b=$('#bdSubj [data-k="'+source.subj+'"]'); if(b&&b.getAttribute('aria-selected')!=='true') b.click();
        if(source.subj==='stem'){ moSTEM(source); return; } /* bài THPT mở được khi đang chọn THCS và ngược lại */
        const d=BENCH.def(source.subj), i=d?d.templates.findIndex(t=>t[0]===(BENCH.tenMoi?BENCH.tenMoi(source.subj,source.title):source.title)):-1;
        if(source.sim&&window.LAB){ const k=(window.LAB.SIMS.find(x=>x.n===source.title)||{}).k; if(k) BENCH.enterSim(k); } else if(i>=0) BENCH.loadTpl(i); else if(source.title) toast(a.i18n.t('Không tìm thấy bài thí nghiệm "{t}"',{ t:source.title })); }catch(e){ PHS.err('notemath',e,'mở lại bàn thí nghiệm'); } },350);
    }
  },'core');
}
ONSHOW.notemath=()=>{ start().then(a=>{ if(a){ if(app===a) DOCK.resume(); a.canvas.resize(); a.canvas.invalidate(); } }); };
ONHIDE.notemath=()=>DOCK.park();
window.NOTEMATH={
  start:start,
  /** khung bên cạnh: dock.show('toan'|'calc'), dock.close(), dock.current */
  dock:DOCK,
  get app(){ return app; },
  /* chèn một dòng chữ vào trang đang mở (Máy tính dùng) */
  insertText(text){ location.hash='notemath'; return start().then(a=>{ if(a) a.bus.emit('content:insert-text',{ text:String(text) },'core'); return !!a; }); },
  /* chèn một hình (dataURL) vào trang đang mở; opt: { w, h (cỡ gốc, điểm ảnh), source (để "Mở lại ở nơi tạo"), caption (chữ đặt dưới hình) } */
  insertImage(dataURL,opt){ location.hash='notemath'; return start().then(a=>{ if(a) a.bus.emit('content:insert-image',Object.assign({ src:String(dataURL) },opt||{}),'core'); return !!a; }); },
  /* Hình cho phân hệ Soạn đề (F-B2, F-B5): ref = { docId, pageId, objectIds } */
  figure:{
    /** vùng đang chọn ở công cụ Chọn: { ref, rect (toạ độ màn hình của khung chọn) } hoặc null */
    selection(){ if(!app) return null; let ids=[]; try{ ids=app.registry.commands.execute('edit.selection')||[]; }catch(e){ return null; }
      const doc=app.store.getDoc(), pg=app.store.currentPage(), objs=pg.objects.filter(o=>ids.indexOf(o.id)>=0); if(!objs.length) return null;
      const b=bbox(objs), v=app.canvas.getView(), r=document.getElementById('nm-canvas').getBoundingClientRect();
      return { ref:{ docId:doc.id, pageId:pg.id, objectIds:objs.map(o=>o.id) }, rect:{ left:r.left+v.panX+b.x*v.zoom, top:r.top+v.panY+b.y*v.zoom, width:b.w*v.zoom, height:b.h*v.zoom } }; },
    /** 'ok' | 'missing' (sổ đang mở nhưng đối tượng gốc đã xóa) | 'closed' (sổ gốc không mở) */
    status(ref){ if(!app||!ref) return 'closed'; const doc=app.store.getDoc(); if(doc.id!==ref.docId) return 'closed';
      const pg=doc.pages.find(p=>p.id===ref.pageId), have=pg?pg.objects.filter(o=>(ref.objectIds||[]).indexOf(o.id)>=0):[]; return have.length?'ok':'missing'; },
    /** vẽ các đối tượng ra ảnh PNG nền trong suốt, gấp 2 lần, viền đệm 12 px. null nếu không còn đối tượng nào. */
    render(ref,scale){ if(!app||!ref) return null; scale=scale||2; const doc=app.store.getDoc(); if(doc.id!==ref.docId) return null;
      const pi=doc.pages.findIndex(p=>p.id===ref.pageId); if(pi<0) return null; const page=doc.pages[pi], objs=page.objects.filter(o=>(ref.objectIds||[]).indexOf(o.id)>=0); if(!objs.length) return null;
      const PAD=12, b=bbox(objs), c=document.createElement('canvas'); c.width=Math.max(1,Math.round((b.w+2*PAD)*scale)); c.height=Math.max(1,Math.round((b.h+2*PAD)*scale));
      const g=c.getContext('2d'); g.scale(scale,scale); g.translate(PAD-b.x,PAD-b.y); const env={ doc, page, pageIndex:pi, view:app.canvas.getView(), exporting:true, W:b.w, H:b.h };
      objs.forEach(o=>app.renderers.drawObject(g,o,env)); return { png:c.toDataURL('image/png'), natural:{ w:c.width, h:c.height } }; },
    /** gọi fn() mỗi khi sổ thay đổi (Soạn đề tự lọc theo đối tượng). Trả về hàm hủy. */
    onChange(fn){ let off=null, dead=false; start().then(a=>{ if(!a||dead) return; off=a.bus.on('doc:changed',()=>{ try{ fn(); }catch(e){ PHS.err('notemath',e,'báo đổi hình'); } },'core'); }); return ()=>{ dead=true; if(typeof off==='function') off(); }; },
    onSelection(fn){ return start().then(a=>{ if(a) a.bus.on('selection:changed',p=>{ try{ fn(p); }catch(e){} },'core'); }); },
    /** mở lại đúng trang và chọn sẵn các đối tượng của hình. false nếu sổ gốc không mở. */
    reveal(ref){ return start().then(a=>{ if(!a||!ref) return false; const doc=a.store.getDoc(); if(doc.id!==ref.docId) return false; const pi=doc.pages.findIndex(p=>p.id===ref.pageId); if(pi<0) return false;
      a.store.setUI({ currentPage:pi },'core'); try{ a.tools.activate('edit.select'); }catch(e){} try{ a.registry.commands.execute('edit.select',ref.objectIds||[]); }catch(e){}
      const objs=doc.pages[pi].objects.filter(o=>(ref.objectIds||[]).indexOf(o.id)>=0); if(objs.length){ try{ a.canvas.reveal(bbox(objs)); }catch(e){} } a.canvas.invalidate(); return true; }); }
  }
};
function bbox(objs){ let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity; objs.forEach(o=>{ x0=Math.min(x0,o.x,o.x+o.w); y0=Math.min(y0,o.y,o.y+o.h); x1=Math.max(x1,o.x,o.x+o.w); y1=Math.max(y1,o.y,o.y+o.h); }); return { x:x0, y:y0, w:Math.max(1,x1-x0), h:Math.max(1,y1-y0) }; }
})();
