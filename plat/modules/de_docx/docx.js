/* ===== Soạn đề – nút Tải Word (F-C1…F-C3) =====
   Công thức: LaTeX → MathML (MathJax.tex2mml) → OMML (DE_OMML.mathmlToOmml). Công thức không chuyển được thì xuất ảnh PNG
   (MathJax.tex2svg) và báo "n công thức xuất dạng ảnh: Câu …". Số cột phương án lấy từ trang in (DE.layout.build, chế độ print)
   để giống bản PDF. Tệp ghép bằng DE_ZIP (không cần thư viện ngoài). DE.docx.exportDocx(variant, withSol, {noSave}) cho kiểm thử. */
(function(){
const t=s=>I18N.t(s), root=$('#v-soan-de');
const MIME='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
/** công thức → ảnh PNG (gấp 2 lần) và cỡ theo pt, dùng khi OMML không chuyển được */
function texPng(tex,display,fs){ return new Promise(res=>{ try{ const box=MathJax.tex2svg(tex,{display:display}), svg=box.querySelector('svg'); if(!svg) return res(null);
      const ex=fs*0.45, wEx=parseFloat(svg.getAttribute('width'))||4, hEx=parseFloat(svg.getAttribute('height'))||2, wPt=wEx*ex, hPt=hEx*ex, S=2*96/72;
      svg.setAttribute('width',Math.ceil(wPt*S)); svg.setAttribute('height',Math.ceil(hPt*S)); svg.setAttribute('color','#000');
      const im=new Image(); im.onload=()=>{ const c=document.createElement('canvas'); c.width=Math.ceil(wPt*S); c.height=Math.ceil(hPt*S); c.getContext('2d').drawImage(im,0,0,c.width,c.height); res({png:c.toDataURL('image/png'),wPt:wPt,hPt:hPt}); };
      im.onerror=()=>res(null); im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg)); }
    catch(e){ res(null); } }); }
/** Chuyển trước mọi công thức của đề: Map khóa → {omml}|{png,wPt,hPt}|null */
async function prepMath(d){ const list=DE_DOCX.collectMath(d), map=new Map(), fs=(d.page&&d.page.fontSize_pt)||12;
  if(DE.math&&DE.math.load) await Promise.race([DE.math.load().catch(()=>null),new Promise(r=>setTimeout(r,8000))]);
  const MJ=window.MathJax&&window.MathJax.tex2mml?window.MathJax:null;
  for(const x of list){ const k=(x.display?'D':'I')+x.tex; let v=null;
    if(MJ){ try{ const o=DE_OMML.mathmlToOmml(MJ.tex2mml(x.tex,{display:x.display})); if(o) v={omml:o}; }catch(e){}
      if(!v&&MJ.tex2svg) v=await texPng(x.tex,x.display,fs); }
    map.set(k,v); }
  return map; }
/** Số cột phương án của từng câu trắc nghiệm, đo trên trang in như bản PDF */
async function measureCols(d){ const host=document.createElement('div'); host.style.cssText='position:fixed;left:-20000px;top:0;width:'+DE.layout.PW+'px'; host.setAttribute('aria-hidden','true'); host.setAttribute('data-noi18n',''); document.body.appendChild(host);
  try{ await DE.layout.build(d,{mode:'print',answers:false,solutions:false},host); const out={}; host.querySelectorAll('.de-q[data-b]').forEach(q=>{ const g=q.querySelector('.de-opts'); if(g&&g.dataset.cols) out[q.dataset.b]=+g.dataset.cols; }); return out; }
  finally{ host.remove(); } }
async function exportDocx(variant,withSol,opts){ opts=opts||{}; const d=DE.doc();
  const map=await prepMath(d), cols=await measureCols(d);
  const r=DE_DOCX.build(d,{variant:variant,withSol:withSol,cols:cols,math:(tex,disp)=>map.get((disp?'D':'I')+tex)||null});
  const bytes=DE_ZIP.make(r.files), blob=new Blob([bytes],{type:MIME});
  const where=[]; r.report.forEach(x=>{ if(where.indexOf(x.where)<0) where.push(x.where); });
  const msg=r.report.length?r.report.length+' '+t('công thức xuất dạng ảnh')+': '+where.join(', '):'';
  if(!opts.noSave) await DE.saveBlob(blob,r.name);
  return {blob:blob,bytes:bytes,name:r.name,report:r.report,message:msg,images:r.images,files:r.files}; }
function dialog(){ const m=document.createElement('div'); m.className='de-modal'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-label',t('Tải Word'));
  m.innerHTML='<div><h3>'+esc(t('Tải Word'))+'</h3><label><input type="radio" name="deWv" value="gv" checked> '+esc(t('Bản giáo viên (có đáp án)'))+'</label><label><input type="radio" name="deWv" value="hs"> '+esc(t('Bản học sinh (tự bỏ đáp án, lời giải)'))+'</label><label><input type="checkbox" id="deWsol"> '+esc(t('Kèm lời giải (bản giáo viên)'))+'</label><p class="hint" id="deWmsg">'+esc(t('Tệp .docx mở bằng Word 2016 trở lên hoặc LibreOffice. Công thức là công thức của Word, sửa được bằng công cụ Phương trình. Bản giáo viên có bảng đáp án ở cuối.'))+'</p><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-a="x">'+esc(t('Hủy'))+'</button><button type="button" class="btn pri" data-a="go">'+esc(t('Tải Word'))+'</button></div></div>';
  root.appendChild(m); const close=()=>m.remove(); m.addEventListener('click',async e=>{ if(e.target===m) return close(); const a=e.target.closest('[data-a]'); if(!a) return; if(a.dataset.a==='x') return close();
    const v=m.querySelector('input[name=deWv]:checked').value, sol=m.querySelector('#deWsol').checked; a.disabled=true; const msg=m.querySelector('#deWmsg'); msg.textContent=t('Đang dựng tệp Word…');
    try{ const r=await exportDocx(v,sol); toast(t('Đã tạo')+' '+r.name+'.'+(r.message?' '+r.message+'.':''));
      if(r.message){ msg.textContent=r.message+'.'; a.disabled=false; a.textContent=t('Tải lại'); } else close(); }
    catch(er){ PHS.err('de_docx',er,'xuất Word'); msg.textContent=t('Không tạo được tệp Word: ')+er.message; a.disabled=false; } });
  m.addEventListener('keydown',e=>{ if(e.key==='Escape') close(); }); setTimeout(()=>{ const b=m.querySelector('[data-a=go]'); b&&b.focus(); },0); }
DE.docx={exportDocx:exportDocx,prepMath:prepMath,measureCols:measureCols};
DE.registerExporter('docx',{label:'Tải Word',run:dialog});
})();
