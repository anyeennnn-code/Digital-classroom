/* ===== Soạn đề – xuất PDF (F-A7, F-A8) =====
   Dàn trang bằng đúng hàm của trình soạn (DE.layout.build, chế độ 'print'), chụp từng trang thành ảnh (SVG foreignObject → canvas,
   200 dpi) rồi ghép thành PDF A4. Bản học sinh luôn đi qua DE_LOGIC.studentCopy. Giai đoạn C (F-C4) sẽ nâng lên PDF chữ thật. */
(function(){
const L=window.DE_LOGIC, t=s=>I18N.t(s), root=$('#v-soan-de'), SCALE=2.1; // 794 px × 2,1 ≈ 1667 px trên 210 mm ≈ 201 dpi
/** Dựng các trang in cho một biến thể. variant: 'gv' | 'hs'. */
async function buildPages(variant,withSol,host){ let d=DE.doc(); if(variant==='hs') d=L.studentCopy(d);
  if(DE.math.load) await Promise.race([DE.math.load().catch(()=>null),new Promise(r=>setTimeout(r,8000))]);
  const pages=await DE.layout.build(d,{mode:'print',answers:variant==='gv',solutions:variant==='gv'&&!!withSol},host); return {doc:d,pages:pages}; }
function pageToCanvas(page){ const w=DE.layout.PW, h=Math.max(DE.layout.PH,page.offsetHeight);
  const x=new XMLSerializer().serializeToString(page.cloneNode(true));
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'"><foreignObject x="0" y="0" width="'+w+'" height="'+h+'"><div xmlns="http://www.w3.org/1999/xhtml" style="margin:0"><style>'+DE.layout.PAGE_CSS.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</style>'+x+'</div></foreignObject></svg>';
  return new Promise((res,rej)=>{ const im=new Image(); /* trang ghép n tờ A4 (đoạn văn dài): mỗi tờ một ảnh */
    im.onload=()=>{ const n=+page.dataset.to||1, out=[]; for(let i=0;i<n;i++){ const c=document.createElement('canvas'); c.width=Math.round(w*SCALE); c.height=Math.round(h/n*SCALE); const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(im,0,-i*c.height,c.width,c.height*n); out.push(c); } res(out); };
    im.onerror=()=>rej(new Error('Không vẽ được trang')); im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg); }); }
/** PDF tối giản: mỗi trang một ảnh JPEG khổ A4 (trang dài hơn A4 thì giữ tỉ lệ). */
function makePdf(imgs){ const enc=new TextEncoder(), parts=[], offs=[]; let len=0; const push=b=>{ const u=typeof b==='string'?enc.encode(b):b; parts.push(u); len+=u.length; };
  const obj=(n,body)=>{ offs[n]=len; push(n+' 0 obj\n'); body(); push('\nendobj\n'); };
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n'); const N=imgs.length, kids=[];
  imgs.forEach((im,i)=>kids.push((3+i*3)+' 0 R'));
  obj(1,()=>push('<< /Type /Catalog /Pages 2 0 R >>')); obj(2,()=>push('<< /Type /Pages /Count '+N+' /Kids ['+kids.join(' ')+'] >>'));
  imgs.forEach((im,i)=>{ const pn=3+i*3, cn=pn+1, xn=pn+2, W=595.28, H=+(841.89*im.h/im.w*(DE.layout.PW/DE.layout.PH)).toFixed(2)||841.89, Hp=Math.max(841.89,H);
    const cs='q '+W+' 0 0 '+Hp+' 0 0 cm /Im0 Do Q';
    obj(pn,()=>push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+Hp+'] /Resources << /XObject << /Im0 '+xn+' 0 R >> >> /Contents '+cn+' 0 R >>'));
    obj(cn,()=>{ push('<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream'); });
    obj(xn,()=>{ push('<< /Type /XObject /Subtype /Image /Width '+im.w+' /Height '+im.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+im.bytes.length+' >>\nstream\n'); push(im.bytes); push('\nendstream'); }); });
  const xref=len, total=3+N*3; push('xref\n0 '+total+'\n0000000000 65535 f \n'); for(let i=1;i<total;i++) push(String(offs[i]).padStart(10,'0')+' 00000 n \n');
  push('trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF'); return new Blob(parts,{type:'application/pdf'}); }
const b64bytes=u=>{ const s=atob(u.split(',')[1]), b=new Uint8Array(s.length); for(let i=0;i<s.length;i++) b[i]=s.charCodeAt(i); return b; };
/** Xuất PDF; trả về {blob, name, pages, html}. html là nội dung các trang (để kiểm thử bản HS không còn đáp án). */
async function exportPdf(variant,withSol,opts){ opts=opts||{}; const mode=opts.mode||store.get('soande.pdfmode','text'); const host=document.createElement('div'); host.style.cssText='position:fixed;left:-20000px;top:0;width:'+DE.layout.PW+'px'; host.setAttribute('aria-hidden','true'); host.setAttribute('data-noi18n',''); document.body.appendChild(host);
  try{ const r=await buildPages(variant,withSol,host); let blob=null, used='image', fallback='', stats=null, lost=null;
    /* F-C4: PDF chữ thật; không dựng được thì lùi về PDF ảnh (F-A7) */
    if(mode==='text'&&window.DE_TEXTPDF&&DE_TEXTPDF.make){ try{ const t=await DE_TEXTPDF.make(r.pages); blob=t.blob; stats=t.stats; used='text'; }catch(er){ if(er.lost) lost=er.lost; else PHS.err('de_pdf',er,'PDF chữ thật'); fallback=er.message||String(er); } }
    if(!blob){ const imgs=[]; for(const p of r.pages) for(const c of await pageToCanvas(p)){ const u=c.toDataURL('image/jpeg',0.9); imgs.push({w:c.width,h:c.height,bytes:b64bytes(u)}); } blob=makePdf(imgs); }
    const name=L.slug(r.doc.title)+'-'+(variant==='hs'?'HS':'GV')+'.pdf', html=r.pages.map(p=>p.outerHTML).join('');
    if(!opts.noSave) await DE.saveBlob(blob,name); return {blob:blob,name:name,pages:r.pages.reduce((a,p)=>a+(+p.dataset.to||1),0),html:html,mode:used,fallback:fallback,lost:lost,stats:stats}; }
  finally{ host.remove(); } }
function dialog(){ const m=document.createElement('div'); m.className='de-modal'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-label',t('Tải PDF'));
  m.innerHTML='<div><h3>'+esc(t('Tải PDF'))+'</h3><label><input type="radio" name="dePv" value="gv" checked> '+esc(t('Bản giáo viên (có đáp án)'))+'</label><label><input type="radio" name="dePv" value="hs"> '+esc(t('Bản học sinh (tự bỏ đáp án, lời giải)'))+'</label><label><input type="checkbox" id="dePsol"> '+esc(t('Kèm lời giải (bản giáo viên)'))+'</label><fieldset class="de-pmode"><legend>'+esc(t('Kiểu PDF'))+'</legend><label><input type="radio" name="dePm" value="text"'+(store.get('soande.pdfmode','text')==='text'?' checked':'')+'> '+esc(t('Chữ thật: chọn, tìm, chép được chữ; công thức sắc nét'))+'</label><label><input type="radio" name="dePm" value="image"'+(store.get('soande.pdfmode','text')==='image'?' checked':'')+'> '+esc(t('Ảnh chụp trang (như bản cũ)'))+'</label></fieldset><p class="hint" id="dePmsg" role="status">'+esc(t('PDF khổ A4, chia trang giống màn hình soạn.'))+'</p><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-a="x">'+esc(t('Hủy'))+'</button><button type="button" class="btn" data-a="any" hidden>'+esc(t('Vẫn tải'))+'</button><button type="button" class="btn pri" data-a="go">'+esc(t('Tải PDF'))+'</button></div></div>';
  root.appendChild(m); const close=DE.modal(m), go=m.querySelector('[data-a=go]'), any=m.querySelector('[data-a=any]'), msg=m.querySelector('#dePmsg'); m.addEventListener('click',async e=>{ if(e.target===m) return close(); const a=e.target.closest('[data-a]'); if(!a) return; if(a.dataset.a==='x') return close();
    const v=m.querySelector('input[name=dePv]:checked').value, sol=m.querySelector('#dePsol').checked, pm=m.querySelector('input[name=dePm]:checked').value; store.set('soande.pdfmode',pm); go.disabled=any.disabled=true; msg.textContent=t('Đang dựng PDF…');
    try{ /* chưa tải được bộ vẽ công thức: hỏi trước khi xuất mã LaTeX */
      if(a.dataset.a==='go'&&!(await DE.mathReady())){ msg.textContent=t(DE.MATH_CHUA); any.hidden=false; go.textContent=t('Thử lại'); go.disabled=any.disabled=false; return; }
      const r=await exportPdf(v,sol,{mode:pm}); toast(t('Đã tạo')+' '+r.name+' ('+r.pages+' '+t('trang')+').'+(r.fallback?' '+(r.lost?t('Phông nhúng chưa có kí tự')+' '+r.lost.join(' ')+' '+t('nên đã tạo PDF dạng ảnh, chữ vẫn đủ.'):t('Chưa dựng được PDF chữ thật nên đã tạo PDF dạng ảnh.')):'')); close(); }catch(er){ PHS.err('de_pdf',er,'xuất PDF'); msg.textContent=t('Không tạo được PDF: ')+er.message; go.disabled=any.disabled=false; } });
  setTimeout(()=>go.focus(),20); }
DE.pdf={ exportPdf:exportPdf, buildPages:buildPages };
DE.registerExporter('pdf',{label:'Tải PDF',run:dialog});
})();
