/* ================= ToánPad ↔ Soạn đề (docs/soan-de/DAC-TA.md, F-B3, F-B5, F-D4) =================
   Trạng thái hình (scene) để dựng lại đúng hình: thẻ, biểu thức đồ thị + khung nhìn, hình học phẳng (đối tượng, khung nhìn – phiên bản 123), hình khối + kích thước + điểm, đoạn,
   mặt, thiết diện, số đo, mặt tô, cỡ tên điểm, góc xoay, tùy chọn hiển thị. Có trường version.
   Trang cha (BITEX EduHub) gửi: {toanpad:'getScene', reqId} → trả {de:'scene', reqId, state}; {toanpad:'setScene', state, figureId};
   {toanpad:'deMode', on} (bật / tắt tay nắm "⤴ Kéo vào đề" và nút "Gửi vào đề"); {toanpad:'deLink', figureId} (hình vừa vào đề, liên kết).
   ToánPad gửi: {de:'insert', payload}, {de:'drag-start', payload}, {de:'drag-move', x, y}, {de:'drag-end', x, y}, {de:'drag-cancel'},
   {de:'scene-changed', figureId, payload}. Toạ độ x, y là toạ độ trong khung ToánPad; trang cha cộng vị trí khung. */
const TPDE=(function(){
  const SV=1, inFrame=window.parent!==window; let linked=null, on=false, chT=0;
  const post=m=>{ if(inFrame) try{ window.parent.postMessage(m,'*'); }catch(e){} };
  const curTab=()=>{ const p=$$('.pane').find(x=>!x.hidden); return p?p.id.replace('pane-',''):null; };
  const OPT3=['solidAxes','solidGrid','solidHidden','solidFill','solidLabels'].concat(GDM?['solidShade']:[]);
  function getScene(){ const tab=curTab(), st={ version:SV, tab:tab };
    if(inited.graph) st.graph={ funcs:funcs.map(f=>({ expr:f.expr, ci:f.ci, vis:f.vis!==false, want:f.want||null })), view:pl&&pl.v?{ x0:pl.v.x0, x1:pl.v.x1, y0:pl.v.y0, y1:pl.v.y1 }:null };
    if(inited.geo&&window.TPGEO) st.geo=TPGEO.get();
    if(inited.solid) st.solid={ data:JSON.parse(ser3()), yaw:so.yaw, pitch:so.pitch, zoom:so.zoom, opts:OPT3.reduce((o,k)=>{ const el=$('#'+k); o[k]=!!(el&&el.checked); return o; },{}) };
    return st; }
  function setScene(st){ if(!st||typeof st!=='object') throw new Error('Trạng thái hình không hợp lệ.'); if(st.version>SV) throw new Error('Trạng thái hình của phiên bản ToánPad mới hơn.');
    const tab=st.tab||(st.solid?'solid':st.geo?'geo':'graph');
    if(st.graph){ show('graph'); funcs.length=0; (st.graph.funcs||[]).forEach(f=>funcs.push({ expr:String(f.expr||''), ci:f.ci, vis:f.vis!==false, want:f.want||undefined })); an.fi=0; renderF(); redraw();
      const v=st.graph.view; if(v&&pl&&pl.setView) pl.setView(v.x0,v.x1,v.y0,v.y1); }
    if(st.geo&&tab==='geo'){ show('geo'); if(!window.TPGEO) throw new Error('Chưa có thẻ Hình học.'); TPGEO.set(st.geo); }
    if(st.solid){ show('solid'); if(!solidLoad(JSON.stringify(st.solid.data||{}))) throw new Error('Không dựng lại được hình khối.');
      if(isFinite(st.solid.yaw)) so.yaw=st.solid.yaw; if(isFinite(st.solid.pitch)) so.pitch=st.solid.pitch; if(isFinite(st.solid.zoom)) so.zoom=st.solid.zoom;
      Object.keys(st.solid.opts||{}).forEach(k=>{ const el=$('#'+k); if(el&&OPT3.indexOf(k)>=0) el.checked=!!st.solid.opts[k]; }); so.sel=[]; so.pick=null; refresh3(); }
    show(tab); return true; }
  /** Ảnh nền trong suốt của hình đang xem + trạng thái (FigurePayload, mục F-B2) */
  function payload(){ if(!window.TPSnapshot) return Promise.reject(new Error('Chưa sẵn sàng.'));
    const flat=curTab()==='solid'&&$('#solidShade')&&$('#solidShade').checked; if(flat){ so.noShade=true; solidDraw(); } let sn; try{ sn=window.TPSnapshot(false); }finally{ if(flat){ so.noShade=false; solidDraw(); } }
    return sn.then(r=>new Promise(res=>{ const im=new Image(); im.onload=()=>res({ png:r.dataURL, svg:null, natural:{ w:im.naturalWidth, h:im.naturalHeight },
      source:{ app:'toanpad', link:'live', ref:{ tab:curTab(), state:getScene() } } }); im.onerror=()=>res({ png:r.dataURL, svg:null, natural:{ w:Math.round(r.w*2), h:Math.round(r.h*2) }, source:{ app:'toanpad', link:'live', ref:{ tab:curTab(), state:getScene() } } }); im.src=r.dataURL; })); }
  /** hình đang liên kết với đề: sau mỗi lần đổi hình (gộp trong 300 ms) gửi ảnh mới */
  function changed(){ if(!linked||!inFrame) return; clearTimeout(chT); const id=linked; chT=setTimeout(()=>{ if(linked!==id) return; payload().then(p=>post({ de:'scene-changed', figureId:id, payload:p })).catch(()=>{}); },300); }
  /* ---- tay nắm "⤴ Kéo vào đề", nút "Gửi vào đề" ở góc khung vẽ của thẻ Đồ thị, Hình học và Hình không gian ---- */
  const BARS=[['#gCv','graph'],['#geoCv','geo'],['#solidSvg','solid']];
  function bars(){ BARS.forEach(([sel])=>{ const el=$(sel); if(!el) return; const host=el.closest('.sheet')||el.parentNode; let b=host.querySelector('.tp-debar');
    if(!b){ host.style.position=host.style.position||'relative'; b=document.createElement('div'); b.className='tp-debar';
      b.innerHTML='<button type="button" class="btn tp-dedrag" title="Giữ và kéo hình này thả vào đề">⤴ Kéo vào đề</button><button type="button" class="btn tp-deins" title="Chèn hình này dưới đề bài của câu đang có con trỏ">Gửi vào đề</button>';
      b.style.cssText='position:absolute;right:8px;top:8px;display:flex;gap:6px;z-index:5'; host.appendChild(b); wireBar(b); }
    b.hidden=!on; }); }
  function wireBar(b){ const drag=b.querySelector('.tp-dedrag'), ins=b.querySelector('.tp-deins');
    drag.style.touchAction='none'; drag.style.cursor='grab';
    ins.addEventListener('click',()=>{ ins.disabled=true; payload().then(p=>{ post({ de:'insert', payload:p }); ins.textContent='Đã gửi'; setTimeout(()=>{ ins.textContent='Gửi vào đề'; ins.disabled=false; },1200); }).catch(e=>{ ins.textContent=e.message; setTimeout(()=>{ ins.textContent='Gửi vào đề'; ins.disabled=false; },2000); }); });
    let st=null;
    drag.addEventListener('pointerdown',e=>{ e.preventDefault(); try{ drag.setPointerCapture(e.pointerId); }catch(_){} const s={ id:e.pointerId, x:e.clientX, y:e.clientY, started:false, done:false }; st=s;
      payload().then(p=>{ if(st!==s) return; post({ de:'drag-start', payload:p }); s.started=true; post({ de:'drag-move', x:s.x, y:s.y }); if(s.done) post({ de:'drag-end', x:s.x, y:s.y }); if(s.done) st=null; }).catch(()=>{ if(st===s) st=null; }); });
    drag.addEventListener('pointermove',e=>{ if(!st||e.pointerId!==st.id) return; st.x=e.clientX; st.y=e.clientY; if(st.started) post({ de:'drag-move', x:e.clientX, y:e.clientY }); });
    const end=e=>{ if(!st||e.pointerId!==st.id) return; st.x=e.clientX; st.y=e.clientY; st.done=true; if(st.started){ post({ de:'drag-end', x:e.clientX, y:e.clientY }); st=null; } };
    drag.addEventListener('pointerup',end);
    drag.addEventListener('pointercancel',e=>{ if(!st||e.pointerId!==st.id) return; if(st.started) post({ de:'drag-cancel' }); st=null; }); }
  window.addEventListener('message',e=>{ if(!fromHost(e)) return; const d=e.data; if(!d||typeof d!=='object'||!d.toanpad) return;
    try{
      if(d.toanpad==='getScene') post({ de:'scene', reqId:d.reqId, state:getScene() });
      else if(d.toanpad==='setScene'){ setScene(d.state); linked=d.figureId||null; post({ de:'scene-set', reqId:d.reqId, ok:true }); }
      else if(d.toanpad==='deMode'){ on=!!d.on; bars(); }
      else if(d.toanpad==='deLink'){ linked=d.figureId||null; } }
    catch(er){ console.error(er); if(d.toanpad==='setScene') post({ de:'scene-set', reqId:d.reqId, ok:false, error:er.message }); } });
  return { getScene:getScene, setScene:setScene, payload:payload, changed:changed, get linked(){ return linked; } };
})();
window.TPDE=TPDE;
