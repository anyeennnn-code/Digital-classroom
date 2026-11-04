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
}
ONSHOW.notemath=()=>{ start().then(a=>{ if(a){ a.canvas.resize(); a.canvas.invalidate(); } }); };
window.NOTEMATH={
  start:start,
  get app(){ return app; },
  /* chèn một dòng chữ vào trang đang mở (Máy tính dùng) */
  insertText(text){ location.hash='notemath'; return start().then(a=>{ if(a) a.bus.emit('content:insert-text',{ text:String(text) },'core'); return !!a; }); }
};
})();
