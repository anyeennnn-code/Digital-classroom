/* ===== NoteMath: khởi động khi mở phân hệ lần đầu, nối với các phân hệ khác của Phòng Học Số ===== */
(function(){
const IDS=['notebook','library','pen','shapes','formula','ruler','edit','media','settings'];   // phân hệ con, theo thứ tự nhóm nút trên thanh công cụ
let app=null, starting=null;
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
    L.on(v=>{ if(a.settings.get('language')!==v) a.settings.set('language',v); }); }

  // ----- Giai đoạn 6: liên kết thay cho làm lại -----
  const coreUI=a.ui.forModule('core',a.registry.helpersFor('core'));
  a.i18n.add({ en:{ 'Gửi trang cho AI kiểm tra':'Send page to the AI tutor', 'Gửi trang đang mở (ảnh) sang AI hướng dẫn để kiểm tra bài làm viết tay':'Send the current page (as an image) to the AI tutor to check handwritten work',
    'Chưa có phân hệ AI hướng dẫn':'The AI tutor module is not available', 'Không tìm thấy bài thí nghiệm "{t}"':'Experiment "{t}" not found' } });
  // NoteMath → AI hướng dẫn: ảnh trang đang mở để AI kiểm tra bài viết tay
  coreUI.addButton({ id:'ai', icon:'🤖', label:'Gửi trang cho AI kiểm tra', title:'Gửi trang đang mở (ảnh) sang AI hướng dẫn để kiểm tra bài làm viết tay',
    onClick:()=>{ if(!window.AI||!window.AI.checkImage){ coreUI.toast(a.i18n.t('Chưa có phân hệ AI hướng dẫn'),'warn'); return; }
      a.canvas.renderPage(a.store.currentPageIndex(),1.3).toBlob(b=>{ if(b) window.AI.checkImage(b,{ de:'Bài làm viết tay trên trang NoteMath "'+a.store.getDoc().name+'" (xem ảnh).' }); },'image/png'); } });
  // "Mở lại ở nơi tạo": hình chụp từ ToánPad, bàn thí nghiệm… (nút trên thanh chọn của phân hệ Chỉnh sửa)
  a.bus.on('content:open-source',({ source })=>{
    if(!source) return;
    if(source.app==='toanpad'&&window.TOANPAD){
      window.TOANPAD.send({ toanpad:'tab', tab:source.tab||'cas' });
      (source.exprs||[]).forEach((x,i)=>setTimeout(()=>window.TOANPAD.send({ toanpad:'graph', expr:x }),200*(i+1)));
    } else if(source.app==='lab'&&typeof BENCH!=='undefined'){   // BENCH khai báo bằng const ở mức trang (module thinghiem), không nằm trên window
      location.hash=source.subj==='stem'?'stem':'thi-nghiem';
      setTimeout(()=>{ try{ const b=$('#bdSubj [data-k="'+source.subj+'"]'); if(b&&b.getAttribute('aria-selected')!=='true') b.click();
        const d=BENCH.def(source.subj), i=d?d.templates.findIndex(t=>t[0]===source.title):-1;
        if(source.sim&&window.LAB){ const k=(window.LAB.SIMS.find(x=>x.n===source.title)||{}).k; if(k) BENCH.enterSim(k); } else if(i>=0) BENCH.loadTpl(i); else if(source.title) toast(a.i18n.t('Không tìm thấy bài thí nghiệm "{t}"',{ t:source.title })); }catch(e){ PHS.err('notemath',e,'mở lại bàn thí nghiệm'); } },350);
    }
  },'core');
}
ONSHOW.notemath=()=>{ start().then(a=>{ if(a){ a.canvas.resize(); a.canvas.invalidate(); } }); };
window.NOTEMATH={
  start:start,
  get app(){ return app; },
  /* chèn một dòng chữ vào trang đang mở (Máy tính dùng) */
  insertText(text){ location.hash='notemath'; return start().then(a=>{ if(a) a.bus.emit('content:insert-text',{ text:String(text) },'core'); return !!a; }); },
  /* chèn một hình (dataURL) vào trang đang mở; opt: { w, h (cỡ gốc, điểm ảnh), source (để "Mở lại ở nơi tạo"), caption (chữ đặt dưới hình) } */
  insertImage(dataURL,opt){ location.hash='notemath'; return start().then(a=>{ if(a) a.bus.emit('content:insert-image',Object.assign({ src:String(dataURL) },opt||{}),'core'); return !!a; }); }
};
})();
