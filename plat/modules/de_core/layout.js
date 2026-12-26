/* ===== Soạn đề – vẽ đề thành các trang A4 (dùng chung cho trình soạn và bản xuất PDF: F-A5, F-A7) =====
   DE.layout.build(doc, opts, host) → Promise<page[]>. opts.mode = 'edit' | 'print'; opts.answers: hiện đáp án (bản GV);
   opts.solutions: in lời giải. Cùng một hàm chia trang nên bản PDF giống hệt màn hình soạn.
   Chữ trong trang dùng phông hệ thống (Times New Roman…) để bản chụp PDF (SVG foreignObject) dàn chữ y như trên màn hình. */
(function(){
const L=window.DE_LOGIC, MM=96/25.4, PW=Math.round(210*MM), PH=Math.round(297*MM), GAP=12;
const FONT='"Times New Roman", Tinos, "Liberation Serif", "Nimbus Roman", "Noto Serif", serif';
/* CSS của trang đề: chỉ màu giấy và mực (giấy luôn trắng như trang Word ở cả giao diện sáng lẫn tối). */
const PAGE_CSS=`
.de-page{position:relative;box-sizing:border-box;width:${PW}px;height:${PH}px;background:#fff;color:#111;font-family:${FONT};line-height:1.42;overflow:hidden}
.de-page.tall{height:auto;min-height:${PH}px}
.de-page *{box-sizing:border-box}
.de-body{position:absolute;overflow:hidden}
.de-page.tall .de-body{position:relative;overflow:visible}
.de-foot{position:absolute;left:0;right:0;text-align:center;font-size:10pt;color:#444}
.de-blk{margin:0 0 6px;break-inside:avoid}
.de-hdr{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:14px;text-align:center}
.de-hdr .de-hl{font-weight:700}
.de-hdr .de-hr .de-hf{font-weight:700}
.de-hf,.de-pc,.de-stem,.de-oc,.de-tc,.de-sc,.de-sol{white-space:pre-wrap}
.de-do .de-oc{white-space:pre}
.de-body>.de-sp{float:left;clear:left;width:100%}
.de-body>.de-sp.o{width:0}
.de-hdr .de-code{margin-top:4px;font-weight:400}
.de-hdr .de-code b{border:1px solid #111;padding:1px 8px}
.de-title{text-align:center;font-weight:700;font-size:1.15em;margin:0 0 10px}
.de-part{font-weight:700;margin-top:8px}
.de-q{margin-bottom:8px}
.de-qs{display:block}
.de-lbl{font-weight:700;white-space:nowrap}
.de-opts{display:grid;column-gap:${GAP}px;row-gap:2px;margin:3px 0 0}
.de-opts.c4{grid-template-columns:repeat(4,minmax(0,1fr))}
.de-opts.c2{grid-template-columns:repeat(2,minmax(0,1fr))}
.de-opts.c1{grid-template-columns:minmax(0,1fr)}
.de-opt{min-width:0;display:flex;align-items:baseline}
.de-oc{display:block;flex:1 1 auto;min-width:2ch}
.de-ol{flex:none;font-weight:700;display:inline-block;min-width:1.6em;text-align:left;border-radius:999px}
.de-ol.ok{box-shadow:0 0 0 2px var(--de-good,#1D8456);color:var(--de-good,#1D8456);text-align:center;min-width:1.5em;margin-right:4px}
.de-tfv{font-weight:700;color:var(--de-good,#1D8456);margin-left:6px}
.de-ans{margin-top:3px}
.de-sol{margin-top:4px;padding-left:10px;border-left:2px solid #999}
.de-sol .de-sl{font-weight:700;font-style:italic}
.m{display:inline-block;vertical-align:middle}
.m svg{vertical-align:baseline}
.m.disp{display:block;text-align:center;margin:4px 0}
.m-raw{font-family:"Courier New",monospace;font-size:.9em;color:#333;background:#f3f3f3;padding:0 3px;border-radius:3px}
.m-err{outline:1.5px solid var(--de-bad,#BE3F2B);font-family:"Courier New",monospace;font-size:.9em;padding:0 3px;color:var(--de-bad,#BE3F2B)}
.de-fig{margin:4px 0}
.de-fig{line-height:0}
.de-fig img{display:block;max-width:100%}
.de-tw{margin:4px 0;position:relative}
.de-tbl{border-collapse:collapse;margin:0 auto;max-width:100%;line-height:1.3}
.de-tbl td,.de-tbl th{border:1px solid #111;color:#111;background:transparent;padding:2px 6px;min-width:2.4em;vertical-align:middle;font-weight:400}
.de-tbl th{font-weight:700}
.de-tbl.nob td,.de-tbl.nob th{border-color:transparent}
.de-figlost{position:absolute;left:4px;bottom:4px;line-height:1.3;font:11px system-ui,sans-serif;background:#FFF4D6;color:#7a5200;border:1px solid #e0c070;border-radius:4px;padding:1px 5px}
`;
function css(){ if(!document.getElementById('de-page-css')){ const s=document.createElement('style'); s.id='de-page-css'; s.textContent=PAGE_CSS; document.head.appendChild(s); } }
const h=(tag,cls,attrs)=>{ const e=document.createElement(tag); if(cls) e.className=cls; if(attrs) Object.keys(attrs).forEach(k=>{ if(attrs[k]!=null) e.setAttribute(k,attrs[k]); }); return e; };
/** Inline[] → các nút DOM. Công thức là <span class="m" data-tex> không sửa được bằng con trỏ. */
function inl(arr,el,pending){ (arr||[]).forEach(x=>{
  if(x.t==='br') el.appendChild(document.createElement('br'));
  else if(x.t==='math'){ const s=h('span','m'+(x.display?' disp':''),{contenteditable:'false','data-tex':x.tex,'data-d':x.display?'1':null}); el.appendChild(s); pending.push(s); }
  else if(x.t==='text'){ let n=document.createTextNode(x.s); ['u','i','b'].forEach(k=>{ if(x[k]){ const w=document.createElement(k); w.appendChild(n); n=w; } }); el.appendChild(n); } }); return el; }
function field(edit,kind,cls,f,b,content,pending,ph){ const e=h(kind,cls+(edit?' de-f':''),edit?{contenteditable:'true','data-b':b,'data-f':f,'data-ph':ph||null,spellcheck:'false'}:null); inl(content,e,pending); return e; }
const LBL_MC='ABCD', LBL_TF='abcd';
/** Vẽ khối đầu đề và các khối thành phần tử; chưa chia trang. */
function render(doc,opts,pending){ const edit=opts.mode==='edit', num=L.numberQuestions(doc.blocks,doc.numbering), out=[];
  const H=doc.header||{left:[],right:[]}, hd=h('div','de-blk de-hdr',{'data-b':'_header'});
  const side=(k,cls)=>{ const lines=[]; (H[k]||[]).forEach((s,i)=>{ if(i) lines.push({t:'br'}); lines.push({t:'text',s:s}); }); const c=h('div',cls); c.appendChild(field(edit,'div','de-hf',  'h:'+k,'_header',lines,pending,edit?I18N.t('Dòng đầu đề'):null)); return c; };
  hd.appendChild(side('left','de-hl')); const r=side('right','de-hr');
  if(edit){ const c=h('div','de-code'); c.appendChild(document.createTextNode(I18N.t('Mã đề')+': ')); const i=h('input','de-codein',{type:'text','data-b':'_header','data-f':'code',value:H.code||'',size:'5','aria-label':I18N.t('Mã đề')}); c.appendChild(i); r.appendChild(c); }
  else if(H.code){ const c=h('div','de-code'); c.innerHTML='Mã đề: <b></b>'; c.querySelector('b').textContent=H.code; r.appendChild(c); }
  hd.appendChild(r); out.push(hd);
  doc.blocks.forEach(b=>{
    if(b.kind==='paragraph'||b.kind==='part'){ const e=h('div','de-blk '+(b.kind==='part'?'de-part':'de-p'),{'data-b':b.id}); e.style.textAlign=b.align||'left';
      e.appendChild(field(edit,'div','de-pc','para',b.id,b.content,pending,edit&&b.kind==='paragraph'?I18N.t('Gõ “Câu 1.” để bắt đầu một câu hỏi, “PHẦN I.” để mở phần mới, $…$ để gõ công thức'):null)); out.push(e); return; }
    if(b.kind==='figure'){ const e=h('div','de-blk de-fig',{'data-b':b.id}); fig(e,b.figure,doc,edit); out.push(e); return; }
    if(b.kind==='table'){ const e=table(b.table,b.id,edit,pending); e.className+=' de-blk'; e.setAttribute('data-b',b.id); out.push(e); return; }
    if(b.kind!=='question') return;
    const q=h('div','de-blk de-q',{'data-b':b.id,'data-qt':b.qtype}); const k=num.get(b.id);
    const qs=h('div','de-qs'); const lb=h('span','de-lbl',edit?{contenteditable:'false'}:null); lb.textContent=(doc.numbering.label||'Câu')+' '+k+'. '; qs.appendChild(lb);
    qs.appendChild(field(edit,'span','de-stem','stem',b.id,b.stem,pending,edit?I18N.t('Đề bài'):null)); q.appendChild(qs);
    if(edit) q.appendChild(qbar(b));
    (b.tables||[]).forEach(t=>q.appendChild(table(t,b.id,edit,pending)));
    (b.figures||[]).forEach(f=>{ const e=h('div','de-fig'); fig(e,f,doc,edit); q.appendChild(e); });
    if(b.qtype==='mc'||b.qtype==='tf'){ const tf=b.qtype==='tf', lay=tf?1:(b.optionLayout==='auto'?4:+b.optionLayout||4);
      const g=h('div','de-opts c'+lay,{'data-layout':tf?'1':String(b.optionLayout)});
      b.options.forEach((o,i)=>{ const c=h('div','de-opt',{'data-i':String(i)}); const ol=h('span','de-ol'+((edit||opts.answers)&&!tf&&o.correct===true?' ok':''),edit?{contenteditable:'false','data-ol':String(i),role:'button',tabindex:'0','aria-pressed':String(o.correct===true),title:tf?null:I18N.t('Bấm để chọn đáp án đúng')}:null);
        ol.textContent=tf?LBL_TF[i]+') ':LBL_MC[i]+'. '; c.appendChild(ol);
        c.appendChild(field(edit,'span','de-oc','opt:'+i,b.id,o.content,pending,edit?(tf?I18N.t('Ý'):I18N.t('Phương án'))+' '+(tf?LBL_TF[i]:LBL_MC[i]):null));
        if(tf&&edit){ const t=h('button','de-tf',{type:'button','data-tf':String(i),contenteditable:'false','aria-label':I18N.t('Đúng hay sai')}); t.textContent=o.correct===true?'Đ':o.correct===false?'S':'—'; t.dataset.v=String(o.correct); c.appendChild(t); }
        else if(tf&&opts.answers&&o.correct!=null){ const t=h('span','de-tfv'); t.textContent='('+(o.correct?'Đ':'S')+')'; c.appendChild(t); }
        g.appendChild(c); }); q.appendChild(g); }
    if(b.qtype==='sa'){ if(edit){ const a=h('div','de-ans'); a.appendChild(document.createTextNode(I18N.t('Đáp án')+': ')); const i=h('input','de-ansin',{type:'text','data-b':b.id,'data-f':'answer',value:b.answer||'',size:'8','aria-label':I18N.t('Đáp án')}); a.appendChild(i); const w=h('span','de-warn'); a.appendChild(w); q.appendChild(a); }
      else if(opts.answers&&b.answer){ const a=h('div','de-ans'); a.innerHTML='<b>Đáp án:</b> '; a.appendChild(document.createTextNode(b.answer)); q.appendChild(a); } }
    const solP=(b.solution||[]).filter(p=>p.kind!=='figure'), solF=(b.solution||[]).filter(p=>p.kind==='figure'&&p.figure);
    const solTxt=solP.reduce((acc,p,i)=>acc.concat(i?[{t:'br'}]:[],p.content||[]),[]);
    const solFigs=s=>solF.forEach(p=>{ const e=h('div','de-fig de-solfig'); fig(e,p.figure,doc,edit); s.appendChild(e); });
    if(edit&&(solTxt.length||solF.length||(opts.openSol&&opts.openSol.has(b.id)))){ const s=h('div','de-sol'); const sl=h('span','de-sl',{contenteditable:'false'}); sl.textContent=I18N.t('Lời giải')+'. '; s.appendChild(sl); s.appendChild(field(true,'span','de-sc','sol',b.id,solTxt,pending,I18N.t('Lời giải'))); solFigs(s); q.appendChild(s); }
    else if(!edit&&opts.solutions&&(solTxt.length||solF.length)){ const s=h('div','de-sol'); s.innerHTML='<span class="de-sl">Lời giải. </span>'; inl(solTxt,s,pending); solFigs(s); q.appendChild(s); }
    out.push(q); });
  return out; }
const QACT=[['up','Chuyển câu lên','M10 16V4M5 9l5-5 5 5'],['down','Chuyển câu xuống','M10 4v12M5 11l5 5 5-5'],['add','Chèn câu bên dưới','M10 4v12M4 10h12'],['dup','Nhân bản câu','M7 7h9v9H7zM13 7V4H4v9h3'],['del','Xóa câu','M4 6h12M8 6V4h4v2M6 6l1 10h6l1-10']];
function qbar(b){ const bar=h('div','de-qbar',{contenteditable:'false','data-b':b.id});
  const sel=h('select','de-qt',{'data-qt-sel':b.id,'aria-label':I18N.t('Loại câu')}); [['mc','Trắc nghiệm'],['tf','Đúng – Sai'],['sa','Trả lời ngắn'],['essay','Tự luận']].forEach(x=>{ const o=h('option',null,{value:x[0]}); o.textContent=I18N.t(x[1]); if(b.qtype===x[0]) o.selected=true; sel.appendChild(o); }); bar.appendChild(sel);
  if(b.qtype==='mc'){ const sg=h('span','de-lay',{role:'group','aria-label':I18N.t('Xếp phương án')}); [['auto','Tự động'],['4','1 dòng'],['2','2 dòng'],['1','4 dòng']].forEach(x=>{ const bt=h('button',null,{type:'button','data-lay':x[0],'aria-pressed':String(String(b.optionLayout)===x[0])}); bt.textContent=I18N.t(x[1]); sg.appendChild(bt); }); bar.appendChild(sg); }
  const s=h('button','de-solbtn',{type:'button','data-sol':b.id}); s.textContent=I18N.t('Lời giải'); bar.appendChild(s);
  const g=h('span','de-qa',{role:'group','aria-label':I18N.t('Sắp xếp câu')}); QACT.forEach(x=>{ const bt=h('button',x[0]==='del'?'del':null,{type:'button','data-qa':x[0],title:I18N.t(x[1]),'aria-label':I18N.t(x[1])}); bt.innerHTML='<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+x[2]+'"/></svg>'; g.appendChild(bt); }); bar.appendChild(g);
  return bar; }
/** Bảng số liệu (F-T1 … F-T4): mỗi ô là một ô sửa data-f = "tc:<id bảng>:<hàng>:<cột>"; data-b là khối chứa bảng (câu hoặc khối bảng). */
const TBAR=[['rowAbove','+ Hàng trên','Thêm hàng phía trên'],['rowBelow','+ Hàng dưới','Thêm hàng phía dưới'],['colLeft','+ Cột trái','Thêm cột bên trái'],['colRight','+ Cột phải','Thêm cột bên phải'],
  ['delRow','− Hàng','Xóa hàng đang chọn'],['delCol','− Cột','Xóa cột đang chọn'],
  ['al:left','Trái','Căn trái cột đang chọn'],['al:center','Giữa','Căn giữa cột đang chọn'],['al:right','Phải','Căn phải cột đang chọn'],['header','Hàng tiêu đề','Hàng đầu là tiêu đề (chữ đậm)'],['border','Viền','Kẻ viền bảng'],['delTable','Xóa bảng này','Xóa cả bảng']];
function table(t,bid,edit,pending){ const w=h('div','de-tw',{'data-tbl':t.id}), tb=h('table','de-tbl'+(t.border===false?' nob':'')), body=h('tbody');
  (t.rows||[]).forEach((row,i)=>{ const tr=h('tr'); row.forEach((c,j)=>{ const th=h(t.header!==false&&i===0?'th':'td',null,{scope:t.header!==false&&i===0?'col':null}); th.style.textAlign=(t.align||[])[j]||'center';
      th.appendChild(field(edit,'div','de-tc','tc:'+t.id+':'+i+':'+j,bid,c.content,pending,null)); tr.appendChild(th); }); body.appendChild(tr); });
  tb.appendChild(body); w.appendChild(tb);
  if(edit){ const bar=h('div','de-tbar',{contenteditable:'false','data-tbl':t.id,role:'toolbar','aria-label':I18N.t('Bảng số liệu')});
    TBAR.forEach(x=>{ const al=x[0].indexOf('al:')===0, bt=h('button',null,{type:'button','data-tb':x[0],title:I18N.t(x[2]),'aria-label':al?I18N.t(x[2]):null}); if(al) bt.innerHTML='<svg viewBox="0 0 20 20" width="16" height="16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="'+({left:'M3 5h14M3 9h9M3 13h14M3 17h9',center:'M3 5h14M5.5 9h9M3 13h14M5.5 17h9',right:'M3 5h14M8 9h9M3 13h14M8 17h9'})[x[0].slice(3)]+'"/></svg>'; else bt.textContent=I18N.t(x[1]);
      if(x[0]==='header') bt.setAttribute('aria-pressed',String(t.header!==false)); if(x[0]==='border') bt.setAttribute('aria-pressed',String(t.border!==false)); if(x[0]==='delTable') bt.className='del'; bar.appendChild(bt); });
    w.appendChild(bar); }
  return w; }
/** Hình: ảnh rộng width × vùng chữ, căn theo align. Màn hình soạn: có data-fig để chọn (de_figure), nhãn khi mất liên kết. */
function fig(el,f,doc,edit){ if(!f) return; const src=(doc.assets||{})[f.assetId]; el.style.textAlign=f.align||'center'; el.dataset.fig=f.id; if(!src) return;
  const box=h('span','de-figbox'); box.style.cssText='display:inline-block;position:relative;max-width:100%;width:'+Math.round((f.width||0.5)*100)+'%';
  const im=h('img',null,{src:src,alt:edit?I18N.t('Hình'):'',draggable:'false'}); im.style.width='100%'; box.appendChild(im);
  if(edit&&f.source&&f.source.lost){ const t=h('span','de-figlost'); t.textContent=I18N.t('Hình không còn liên kết'); box.appendChild(t); }
  el.appendChild(box); }
/** Bề rộng tự nhiên (không xuống dòng) của từng phương án, đo trong cùng trang để cùng phông. */
function optWidths(g){ const body=g.closest('.de-body')||g.parentNode, ms=h('div','de-do'); ms.style.cssText='position:absolute;left:0;top:0;visibility:hidden;white-space:nowrap;pointer-events:none'; body.appendChild(ms);
  const w=[...g.children].map(c=>{ const k=c.cloneNode(true); k.style.display='inline-block'; k.querySelectorAll('.de-tf').forEach(x=>x.remove()); ms.appendChild(k); const r=k.getBoundingClientRect().width; k.remove(); return r; });
  const W=g.getBoundingClientRect().width; ms.remove(); return {w:w,W:W}; }
/** F-A2: đặt số cột cho câu trắc nghiệm theo optionLayout (Tự động thì đo). */
function layoutOptions(root){ resetFit(root); (root.querySelectorAll?root:document).querySelectorAll('.de-opts').forEach(g=>{ const lay=g.dataset.layout; let n;
  if(lay==='auto'){ const m=optWidths(g); n=m.W?L.chooseLayout(m.w,m.W,GAP):4; } else n=+lay||1; g.className='de-opts c'+n; g.dataset.cols=String(n); }); fitMath(root); }
/* Công thức rộng hơn vùng chữ (trang, cột phương án, bảng) thì thu nhỏ vừa vùng đó; tỉ lệ ghi ở data-hep để Kiểm tra đề báo. */
function resetFit(root){ root.querySelectorAll('.m[data-hep]').forEach(m=>{ delete m.dataset.hep; const s=m.querySelector('svg'); if(s){ s.style.width=''; s.style.height=''; const v=m.dataset.va; if(v!=null) s.style.verticalAlign=v; } }); }
function scaleMath(m,r){ const s=m.querySelector('svg'); if(!s) return; const w=s.getAttribute('width')||'', hh=s.getAttribute('height')||'', k=x=>(parseFloat(x)*r).toFixed(3)+(x.replace(/[-\d.]+/,'')||'px'); if(m.dataset.va==null) m.dataset.va=s.style.verticalAlign; s.style.width=k(w); s.style.height=k(hh); if(/ex/.test(m.dataset.va)) s.style.verticalAlign=k(m.dataset.va); m.dataset.hep=r.toFixed(3); }
function fitMath(root){ root.querySelectorAll('.m').forEach(m=>{ if(m.closest('.de-tbl')) return; const s=m.querySelector('svg'); if(!s) return; let box=m.parentNode; while(box&&!/^(block|grid|table-cell|inline-block)$/.test(getComputedStyle(box).display)) box=box.parentNode; if(!box||!box.getBoundingClientRect) return;
    const oc=m.closest('.de-opt'), br=(oc||box).getBoundingClientRect(), W=br.width-(oc?[...oc.children].filter(x=>!x.contains(m)).reduce((a,x)=>a+x.getBoundingClientRect().width,0)+4:0)-(parseFloat(getComputedStyle(box).paddingLeft)||0)-(box.classList.contains('de-qs')?box.firstChild.getBoundingClientRect().width+5:0), w=s.getBoundingClientRect().width; if(W>20&&w>W+0.5) scaleMath(m,W/w); });
  root.querySelectorAll('.de-tbl').forEach(tb=>{ const W=tb.parentNode.getBoundingClientRect().width; for(let i=0,r=1;i<3;i++){ const w=tb.getBoundingClientRect().width; if(!(W>20&&w>W+1)) break; r*=Math.max(0.3,W/w*0.98); tb.querySelectorAll('.m').forEach(m=>scaleMath(m,r)); } }); }
/** Chia các khối vào trang A4; không cắt giữa đề bài và phương án (khối câu đi nguyên).
   Khối cao hơn một trang (đoạn văn, đề bài, lời giải dài) chảy qua nhiều tờ: phần tử .de-page cao n tờ (data-to = n), hai cột phần tử nổi (.de-sp) chiếm chỗ lề
   dưới – lề trên giữa hai tờ nên dòng chữ tự nhảy qua. Bảng, hình, nhóm phương án tự nó đã cao hơn một trang thì để trang dài ra (.tall) như trước.
   Tiêu đề phần không đứng một mình ở cuối trang: đi theo khối sau. opts.flow: chế độ Dòng chảy trên màn hẹp, một trang duy nhất rộng theo khung. */
function paginate(host,els,doc,opts){ const m=(doc.page&&doc.page.margin_mm)||[20,20,20,20], fs=(doc.page&&doc.page.fontSize_pt)||12, pages=[], flow=opts&&opts.flow, HB=PH-(m[0]+m[2])*MM;
  if(flow){ const p=h('div','de-page de-flow',{'data-noi18n':'','data-page':'1'}), b=h('div','de-body'); p.appendChild(b); els.forEach(e=>b.appendChild(e)); host.appendChild(p); return [p]; }
  const mk=()=>{ const p=h('div','de-page',{'data-noi18n':''}); p.style.fontSize=fs+'pt'; const b=h('div','de-body'); b.style.cssText=`left:${m[3]*MM}px;right:${m[1]*MM}px;top:${m[0]*MM}px;bottom:${m[2]*MM}px`; p.appendChild(b); host.appendChild(p); pages.push(p); return b; };
  let body=mk(); const over=b=>b.scrollHeight>b.clientHeight+1, sps=b=>b.querySelectorAll(':scope>.de-sp'), blks=b=>[...b.children].filter(x=>!x.classList.contains('de-sp')),
    dai=e=>[...e.querySelectorAll('.de-tbl,.de-figbox,.de-opts')].concat(e.matches('.de-tw,.de-fig')?[e]:[]).some(x=>x.offsetHeight>HB);
  const ghep=(b,n)=>{ const p=b.parentNode; sps(b).forEach(x=>x.remove()); p.dataset.to=String(n); p.style.height=n*PH+'px'; const f=document.createDocumentFragment(); for(let i=1;i<n;i++){ const a=h('div','de-sp o'), g=h('div','de-sp'); a.style.height=HB+'px'; g.style.height=(PH-HB)+'px'; f.appendChild(a); f.appendChild(g); } b.insertBefore(f,b.firstChild); };
  els.forEach(e=>{ body.appendChild(e); if(!over(body)) return; const pg=body.parentNode, tr=blks(body);
    if(tr.length>1){ body.removeChild(e); const cu=body, di=[]; let k=tr.length-2; while(k>0&&tr[k].classList.contains('de-part')) di.unshift(tr[k--]); body=mk(); di.forEach(x=>body.appendChild(x)); body.appendChild(e); if(!over(body)) return;
      if(!dai(e)){ /* không vừa cả trang mới: chảy tiếp từ chỗ đang đứng */ pages.pop(); body.parentNode.remove(); body=cu; di.forEach(x=>body.appendChild(x)); body.appendChild(e); } }
    if(dai(e)){ body.parentNode.classList.add('tall'); body=null; }
    else for(let n=(+body.parentNode.dataset.to||1)+1;n<60;n++){ ghep(body,n); if(!over(body)) break; }
    if(!body) body=mk(); });
  if(pages.length>1&&!blks(body).length){ pages.pop(); body.parentNode.remove(); }
  const tong=pages.reduce((a,p)=>a+(+p.dataset.to||1),0); let so=0;
  pages.forEach((p,i)=>{ const n=+p.dataset.to||1; p.dataset.page=String(so+1); for(let k=0;k<n;k++){ so++; const f=h('div','de-foot'); if(n>1) f.style.top=((k+1)*PH-(m[2]*MM/2-8)-20)+'px'; else f.style.bottom=(m[2]*MM/2-8)+'px'; f.textContent=tong>1?'Trang '+so+'/'+tong:''; p.appendChild(f); } });
  return pages; }
/** Vẽ xong công thức (MathJax nếu có) rồi đo cột phương án, rồi chia trang. */
/** Bản đồng bộ cho trình soạn: công thức đã có trong bộ nhớ đệm vẽ ngay, còn lại vẽ sau (trả về các promise trong .pending). */
function buildSync(doc,opts,host){ css(); host.innerHTML=''; const pending=[], els=render(doc,opts,pending), later=[];
  pending.forEach(s=>{ if(!(DE.math.renderSync&&DE.math.renderSync(s))) later.push(s); });
  const tb=measureBox(doc,host,opts); els.forEach(e=>tb.appendChild(e)); const wait=later.map(s=>DE.math.render(s).catch(()=>{}));
  layoutOptions(tb); tb.parentNode.remove(); const pages=paginate(host,els,doc,opts); pages.pending=wait; return pages; }
function measureBox(doc,host,opts){ if(opts&&opts.flow){ const p=h('div','de-page de-flow',{'data-noi18n':''}), b=h('div','de-body'); p.appendChild(b); host.appendChild(p); return b; } const m=(doc.page&&doc.page.margin_mm)||[20,20,20,20], tmp=h('div','de-page',{'data-noi18n':''}); tmp.style.cssText='position:absolute;left:-99999px;top:0;height:auto;font-size:'+((doc.page&&doc.page.fontSize_pt)||12)+'pt';
  const tb=h('div','de-body'); tb.style.cssText='position:relative;width:'+(PW-(m[1]+m[3])*MM)+'px'; tmp.appendChild(tb); host.appendChild(tmp); return tb; }
async function build(doc,opts,host){ css(); host.innerHTML=''; const pending=[], els=render(doc,opts,pending);
  const tmp=h('div','de-page',{'data-noi18n':''}); tmp.style.cssText='position:absolute;left:-99999px;top:0;height:auto;font-size:'+((doc.page&&doc.page.fontSize_pt)||12)+'pt'; const tb=h('div','de-body'); tb.style.cssText='position:relative;width:'+(PW-((doc.page.margin_mm||[20,20,20,20])[1]+(doc.page.margin_mm||[20,20,20,20])[3])*MM)+'px';
  tmp.appendChild(tb); host.appendChild(tmp); els.forEach(e=>tb.appendChild(e));
  await Promise.all(pending.map(s=>DE.math.render(s).catch(()=>{})));
  layoutOptions(tb); tmp.remove(); return paginate(host,els,doc); }
window.DE.layout={ PAGE_CSS:PAGE_CSS, PW:PW, PH:PH, MM:MM, render:render, paginate:paginate, build:build, buildSync:buildSync, layoutOptions:layoutOptions, resetFit:resetFit, css:css, inl:inl, table:table };
})();
