/* ===== Soạn đề – nút Tải Word (F-C1…F-C3) =====
   Công thức: LaTeX → MathML (MathJax.tex2mml) → OMML (DE_OMML.mathmlToOmml). Công thức không chuyển được thì xuất ảnh PNG
   (MathJax.tex2svg) và báo "n công thức xuất dạng ảnh: Câu …". F-C5: chọn MathType thì mỗi công thức là đối tượng MathType nhấn đúp để sửa (mtef.js, emf.js). Số cột phương án lấy từ trang in (DE.layout.build, chế độ print)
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
/** Chuyển trước mọi công thức của đề: Map khóa → {omml} | {ole, emf…} | {png,wPt,hPt} | null (chưa có MathJax).
   kind 'mathtype': công thức thành đối tượng MathType; công thức MathType chưa hỗ trợ thì giữ dạng Equation (keep). */
async function prepMath(d,kind){ const list=DE_DOCX.collectMath(d), map=new Map(), fs=(d.page&&d.page.fontSize_pt)||12;
  if(list.length&&DE.math&&DE.math.load) await Promise.race([DE.math.load().catch(()=>null),new Promise(r=>setTimeout(r,8000))]);
  const MJ=window.MathJax&&window.MathJax.tex2mml?window.MathJax:null;
  for(const x of list){ const k=(x.display?'D':'I')+x.tex; let v=null;
    if(MJ){ let mml=''; try{ mml=MJ.tex2mml(x.tex,{display:x.display}); }catch(e){}
      if(kind==='mathtype'&&mml&&window.DE_MTEF) v=await mathType(MJ,x,mml,fs);
      if(!v&&mml){ const o=DE_OMML.mathmlToOmml(mml); if(o) v={omml:o,keep:kind==='mathtype'}; }
      if(!v&&MJ.tex2svg) v=await texPng(x.tex,x.display,fs); }
    map.set(k,v); }
  return map; }
/** Một công thức MathType: dữ liệu để sửa (MTEF trong tệp nhúng OLE) và ảnh xem trước vectơ; không vẽ được ảnh vectơ thì dùng PNG. */
async function mathType(MJ,x,mml,fs){ try{ const mt=DE_MTEF.mathmlToMtef(mml,{pt:fs,display:x.display}); if(!mt) return null;
    const svg=(await MJ.tex2svgPromise(x.tex,{display:x.display})).querySelector('svg'); let pv=null; if(svg){ svg.setAttribute('xmlns','http://www.w3.org/2000/svg'); pv=DE_EMF.fromSvg(new XMLSerializer().serializeToString(svg),{pt:fs}); }
    if(!pv){ const p=await texPng(x.tex,x.display,fs); if(!p) return null; const va=svg?parseFloat((/vertical-align:\s*(-?[\d.]+)ex/.exec(svg.getAttribute('style')||'')||[])[1]||0):0; pv=Object.assign(p,{downPt:-va*fs*0.45}); }
    return Object.assign({ole:DE_MTEF.oleObject(mt)},pv); }catch(e){ PHS.err('de_docx',e,'công thức MathType'); return null; } }
/** Số cột phương án của từng câu trắc nghiệm, đo trên trang in như bản PDF */
async function measureCols(d){ const host=document.createElement('div'); host.style.cssText='position:fixed;left:-20000px;top:0;width:'+DE.layout.PW+'px'; host.setAttribute('aria-hidden','true'); host.setAttribute('data-noi18n',''); document.body.appendChild(host);
  try{ await DE.layout.build(d,{mode:'print',answers:false,solutions:false},host); const out={}; host.querySelectorAll('.de-q[data-b]').forEach(q=>{ const g=q.querySelector('.de-opts'); if(g&&g.dataset.cols) out[q.dataset.b]=+g.dataset.cols; }); return out; }
  finally{ host.remove(); } }
async function exportDocx(variant,withSol,opts){ opts=opts||{}; const d=DE.doc(), kind=opts.math==='mathtype'?'mathtype':'omml';
  const map=await prepMath(d,kind), cols=await measureCols(d);
  const r=DE_DOCX.build(d,{variant:variant,withSol:withSol,cols:cols,math:(tex,disp)=>map.get((disp?'D':'I')+tex)||null});
  const bytes=DE_ZIP.make(r.files), blob=new Blob([bytes],{type:MIME}), msg=DE_DOCX.summary(r.report,x=>I18N.lang()==='en'?x.replace(/^Câu (\d+)/,'Question $1').replace('(lời giải)','(solution)').replace(/^(công thức .*|Đoạn văn|Phần|Bảng|Đầu đề)$/,m=>t(m)):x);
  if(!opts.noSave) await DE.saveBlob(blob,r.name);
  return {blob:blob,bytes:bytes,name:r.name,report:r.report,message:msg,images:r.images,mathtype:r.mathtype,files:r.files}; }
const CHU={ omml:'Công thức là công thức của Word: nhấp vào để sửa bằng công cụ Phương trình (Word 2016 trở lên, LibreOffice).', mathtype:'Nhấn đúp vào công thức để sửa bằng MathType (6 trở lên). Máy không có MathType thì chọn Equation của Word; trang nhớ lựa chọn này.' };
function dialog(){ const m=document.createElement('div'), kind=store.get('soande.wordmath','mathtype')==='omml'?'omml':'mathtype'; m.className='de-modal'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-label',t('Tải Word'));
  m.innerHTML='<div><h3>'+esc(t('Tải Word'))+'</h3><label><input type="radio" name="deWv" value="gv" checked> '+esc(t('Bản giáo viên (có đáp án)'))+'</label><label><input type="radio" name="deWv" value="hs"> '+esc(t('Bản học sinh (tự bỏ đáp án, lời giải)'))+'</label><label><input type="checkbox" id="deWsol"> '+esc(t('Kèm lời giải (bản giáo viên)'))+'</label>'+
    '<fieldset><legend>'+esc(t('Công thức'))+'</legend><label><input type="radio" name="deWm" value="mathtype"'+(kind==='mathtype'?' checked':'')+'> MathType</label><label><input type="radio" name="deWm" value="omml"'+(kind==='omml'?' checked':'')+'> '+esc(t('Equation của Word (máy không có MathType)'))+'</label><p class="hint" id="deWk" style="margin:0"></p></fieldset>'+
    '<p class="hint" id="deWmsg" role="status">'+esc(t('Bản giáo viên có bảng đáp án ở cuối.'))+'</p><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-a="x">'+esc(t('Hủy'))+'</button><button type="button" class="btn" data-a="any" hidden>'+esc(t('Vẫn tải'))+'</button><button type="button" class="btn pri" data-a="go">'+esc(t('Tải Word'))+'</button></div></div>';
  root.appendChild(m); const close=DE.modal(m), kd=()=>m.querySelector('input[name=deWm]:checked').value, go=m.querySelector('[data-a=go]'), any=m.querySelector('[data-a=any]'), msg=m.querySelector('#deWmsg');
  const note=()=>{ m.querySelector('#deWk').textContent=t(CHU[kd()]); }; note(); m.addEventListener('change',e=>{ if(e.target.name==='deWm'){ store.set('soande.wordmath',kd()); note(); } });
  m.addEventListener('click',async e=>{ if(e.target===m) return close(); const a=e.target.closest('[data-a]'); if(!a) return; if(a.dataset.a==='x') return close();
    const v=m.querySelector('input[name=deWv]:checked').value, sol=m.querySelector('#deWsol').checked; go.disabled=any.disabled=true; msg.textContent=t('Đang dựng tệp Word…');
    try{ /* chưa tải được bộ vẽ công thức: không lặng lẽ xuất mã LaTeX, hỏi trước */
      if(a.dataset.a==='go'&&!(await DE.mathReady())){ msg.textContent=t(DE.MATH_CHUA); any.hidden=false; go.textContent=t('Thử lại'); go.disabled=any.disabled=false; return; }
      const r=await exportDocx(v,sol,{math:kd()}); toast(t('Đã tạo')+' '+r.name+'.'+(r.message?' '+r.message+'.':''));
      if(r.message){ msg.textContent=r.message+'.'; go.textContent=t('Tải lại'); } else close(); }
    catch(er){ PHS.err('de_docx',er,'xuất Word'); msg.textContent=t('Không tạo được tệp Word: ')+er.message; } go.disabled=any.disabled=false; });
  setTimeout(()=>go.focus(),0); }
DE.docx={exportDocx:exportDocx,prepMath:prepMath,measureCols:measureCols};
DE.registerExporter('docx',{label:'Tải Word',run:dialog});
})();
