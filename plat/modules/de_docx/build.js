/* ===== Soạn đề – dựng tệp Word .docx từ ExamDoc (F-C1, F-C3) =====
   Hàm thuần (chạy được trong node: tests/t_soande_c.mjs). Mở ra window.DE_DOCX:
   DE_DOCX.build(doc, opts) → { files:[{name,data}], report:[{where, tex}], images:n }
   opts.variant 'gv' | 'hs'; opts.withSol: kèm lời giải (bản GV); opts.cols: {qid: 4|2|1} số cột phương án đo trên trang in
   (không có thì ước lượng); opts.math(tex, display) → {omml} | {ole, emf | png, wPt, hPt, downPt} (công thức MathType, F-C5) | {png, wPt, hPt} | null (công thức đã chuyển sẵn).
   Mỗi mục của report có kind: 'img' (xuất dạng ảnh) | 'tex' (chưa vẽ được, để mã LaTeX) | 'eq' (chọn MathType nhưng giữ dạng Equation).
   Nhãn "Câu k." và "A." là chữ đậm thường (không dùng đánh số tự động của Word); phương án là bảng không viền;
   hình là ảnh trong dòng rộng width × vùng chữ; khối đầu đề là bảng 2 cột không viền; bản GV có bảng đáp án ở cuối. */
(function(G){
const D=G.DE_DOCX=G.DE_DOCX||{};
const L=()=>G.DE_LOGIC;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'');
const NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"';
const TW_MM=1440/25.4, EMU_MM=36000, EMU_PT=12700, LBL_MC='ABCD', LBL_TF='abcd';
const XML='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
function b64(u){ const s=String(u).split(',')[1]||'', bin=typeof atob==='function'?atob(s):Buffer.from(s,'base64').toString('binary'), b=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) b[i]=bin.charCodeAt(i); return b; }
/** kích thước ảnh PNG / JPEG đọc từ byte đầu tệp */
function imgSize(b){ if(b[0]===0x89&&b[1]===0x50) return {w:(b[16]<<24|b[17]<<16|b[18]<<8|b[19])>>>0,h:(b[20]<<24|b[21]<<16|b[22]<<8|b[23])>>>0,ext:'png'};
  if(b[0]===0xFF&&b[1]===0xD8){ let p=2; while(p<b.length){ if(b[p]!==0xFF){ p++; continue; } const mk=b[p+1], len=b[p+2]<<8|b[p+3]; if(mk>=0xC0&&mk<=0xCF&&mk!==0xC4&&mk!==0xC8&&mk!==0xCC) return {h:b[p+5]<<8|b[p+6],w:b[p+7]<<8|b[p+8],ext:'jpeg'}; p+=2+len; } return {w:0,h:0,ext:'jpeg'}; }
  return null; }
D.imgSize=imgSize;

function build(doc,opts){ opts=opts||{}; const LG=L(); const variant=opts.variant==='hs'?'hs':'gv', withSol=variant==='gv'&&!!opts.withSol;
  const d=variant==='hs'?LG.studentCopy(doc):doc, page=d.page||{}, mm=page.margin_mm||[20,20,20,20], fs=page.fontSize_pt||12;
  const textMM=210-mm[1]-mm[3], textTw=Math.round(textMM*TW_MM), textEmu=Math.round(textMM*EMU_MM);
  const num=LG.numberQuestions(d.blocks,d.numbering), label=(d.numbering&&d.numbering.label)||'Câu';
  const media=[], embeds=[], report=[], rels=[]; let picId=0, shp=0, where='';
  const imgCache={};
  /* ---------- ảnh ---------- */
  function addImage(u){ if(imgCache[u]) return imgCache[u]; const bytes=b64(u), sz=imgSize(bytes); if(!sz) return null;
    const n=media.length+1, name='image'+n+'.'+(sz.ext==='jpeg'?'jpeg':'png'), rid='rIdImg'+n; media.push({name:'word/media/'+name,data:bytes}); rels.push('<Relationship Id="'+rid+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/'+name+'"/>');
    return imgCache[u]={rid:rid,w:sz.w,h:sz.h,name:name}; }
  function drawing(im,cx,cy,descr){ picId++; cx=Math.max(1,Math.round(cx)); cy=Math.max(1,Math.round(cy));
    return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="'+cx+'" cy="'+cy+'"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="'+picId+'" name="'+esc((descr||'Hình')+' '+picId)+'"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="'+picId+'" name="'+im.name+'"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="'+im.rid+'"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+cx+'" cy="'+cy+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>'; }
  /* ---------- công thức MathType: đối tượng nhúng OLE kèm ảnh xem trước, nhấn đúp để sửa ---------- */
  const oleCache={}; let nOle=0;
  function mathtype(x,res){ const k=(x.display?'D':'I')+x.tex; let c=oleCache[k];
    if(!c){ const n=++nOle; c=oleCache[k]={n:n}; embeds.push({name:'word/embeddings/oleObject'+n+'.bin',data:res.ole}); rels.push('<Relationship Id="rIdOle'+n+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/oleObject" Target="embeddings/oleObject'+n+'.bin"/>');
      if(res.emf){ embeds.push({name:'word/media/mt'+n+'.emf',data:res.emf}); rels.push('<Relationship Id="rIdMt'+n+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/mt'+n+'.emf"/>'); c.rid='rIdMt'+n; } else c.rid=(addImage(res.png)||{}).rid; }
    const id='_x0000_i'+(1025+shp), w=Math.max(1,res.wPt).toFixed(2), h=Math.max(1,res.hPt).toFixed(2), down=Math.round((res.downPt||0)*2); shp++;
    const type=shp===1?'<v:shapetype id="_x0000_t75" coordsize="21600,21600" o:spt="75" o:preferrelative="t" path="m@4@5l@4@11@9@11@9@5xe" filled="f" stroked="f"><v:stroke joinstyle="miter"/><v:formulas><v:f eqn="if lineDrawn pixelLineWidth 0"/><v:f eqn="sum @0 1 0"/><v:f eqn="sum 0 0 @1"/><v:f eqn="prod @2 1 2"/><v:f eqn="prod @3 21600 pixelWidth"/><v:f eqn="prod @3 21600 pixelHeight"/><v:f eqn="sum @0 0 1"/><v:f eqn="prod @6 1 2"/><v:f eqn="prod @7 21600 pixelWidth"/><v:f eqn="sum @8 21600 0"/><v:f eqn="prod @7 21600 pixelHeight"/><v:f eqn="sum @10 21600 0"/></v:formulas><v:path o:extrusionok="f" gradientshapeok="t" o:connecttype="rect"/><o:lock v:ext="edit" aspectratio="t"/></v:shapetype>':'';
    return '<w:r>'+(down?'<w:rPr><w:position w:val="-'+down+'"/></w:rPr>':'')+'<w:object w:dxaOrig="'+Math.round(res.wPt*20)+'" w:dyaOrig="'+Math.round(res.hPt*20)+'">'+type+'<v:shape id="'+id+'" type="#_x0000_t75" style="width:'+w+'pt;height:'+h+'pt" o:ole=""><v:imagedata r:id="'+c.rid+'" o:title=""/></v:shape><o:OLEObject Type="Embed" ProgID="Equation.DSMT4" ShapeID="'+id+'" DrawAspect="Content" ObjectID="_'+(1700000000+shp)+'" r:id="rIdOle'+c.n+'"/></w:object></w:r>'; }
  /* ---------- chữ ---------- */
  const rPr=o=>{ const s=(o.b?'<w:b/><w:bCs/>':'')+(o.i?'<w:i/><w:iCs/>':'')+(o.u?'<w:u w:val="single"/>':'')+(o.color?'<w:color w:val="'+o.color+'"/>':'')+(o.bdr?'<w:bdr w:val="single" w:sz="4" w:space="1" w:color="000000"/>':'')+(o.sz?'<w:sz w:val="'+o.sz+'"/><w:szCs w:val="'+o.sz+'"/>':''); return s?'<w:rPr>'+s+'</w:rPr>':''; };
  const r=(s,o)=>{ o=o||{}; if(s==null||s==='') return ''; return String(s).split('\n').map((part,i)=>(i?'<w:r>'+rPr(o)+'<w:br/></w:r>':'')+(part?'<w:r>'+rPr(o)+'<w:t xml:space="preserve">'+esc(part)+'</w:t></w:r>':'')).join(''); };
  function math(x){ const res=opts.math?opts.math(x.tex,!!x.display):null;
    if(res&&res.ole){ const m=mathtype(x,res); return x.display?DSP[0]+m+DSP[1]:m; }
    if(res&&res.omml&&res.keep) report.push({where:where,tex:x.tex,kind:'eq'});
    if(res&&res.omml) return x.display?'<m:oMathPara><m:oMathParaPr><m:jc m:val="center"/></m:oMathParaPr>'+res.omml+'</m:oMathPara>':res.omml;
    report.push({where:where,tex:x.tex,kind:res&&res.png?'img':'tex'});
    if(res&&res.png){ const im=addImage(res.png); if(im){ const wPt=res.wPt||im.w/2*0.75, hPt=res.hPt||im.h/2*0.75; return drawing(im,wPt*EMU_PT,hPt*EMU_PT,'Công thức'); } }
    return r(x.display?'$$'+x.tex+'$$':'$'+x.tex+'$',{i:true}); }
  const inl=(arr,base)=>(arr||[]).map(x=>x.t==='text'?r(x.s,Object.assign({},base||{},{b:x.b||(base&&base.b),i:x.i||(base&&base.i),u:x.u||(base&&base.u)})):x.t==='br'?'<w:r><w:br/></w:r>':x.t==='math'?math(x):'').join('');
  /* công thức MathType đứng riêng: tách thành đoạn riêng căn giữa */
  const DSP=['\u0001','\u0002'];
  const p=(body,o)=>{ if(body&&body.indexOf(DSP[0])>=0){ const a=body.split(/[\u0001\u0002]/); return a.map((s,i)=>i%2?p1(s,Object.assign({},o||{},{jc:'center',ind:0})):s.replace(/^<w:r><w:br\/><\/w:r>|<w:r><w:br\/><\/w:r>$/g,'')?p1(s.replace(/^<w:r><w:br\/><\/w:r>|<w:r><w:br\/><\/w:r>$/g,''),o):'').join(''); } return p1(body,o); };
  const p1=(body,o)=>{ o=o||{}; const pp=(o.keep?'<w:keepNext/>':'')+(o.before!=null||o.after!=null?'<w:spacing'+(o.before!=null?' w:before="'+o.before+'"':'')+(o.after!=null?' w:after="'+o.after+'"':'')+'/>':'')+(o.ind?'<w:ind w:left="'+o.ind+'"/>':'')+(o.jc&&o.jc!=='left'?'<w:jc w:val="'+(o.jc==='justify'?'both':o.jc)+'"/>':'');
    return '<w:p>'+(pp?'<w:pPr>'+pp+'</w:pPr>':'')+(body||'')+'</w:p>'; };
  /* ---------- bảng ---------- */
  const NOB='<w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>';
  const BOR='<w:tblBorders><w:top w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:left w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:bottom w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:right w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/></w:tblBorders>';
  function tbl(rows,widths,o){ o=o||{}; const tot=widths.reduce((a,b)=>a+b,0);
    return '<w:tbl><w:tblPr><w:tblW w:w="'+tot+'" w:type="dxa"/>'+(o.jc?'<w:jc w:val="'+o.jc+'"/>':'')+(o.border?BOR:NOB)+'<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="'+(o.border?80:0)+'" w:type="dxa"/><w:right w:w="'+(o.border?80:100)+'" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="0000" w:firstRow="0" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="1" w:noVBand="1"/></w:tblPr>'
      +'<w:tblGrid>'+widths.map(w=>'<w:gridCol w:w="'+w+'"/>').join('')+'</w:tblGrid>'
      +rows.map((cells,ri)=>'<w:tr><w:trPr><w:cantSplit/></w:trPr>'+cells.map((c,ci)=>'<w:tc><w:tcPr><w:tcW w:w="'+widths[ci]+'" w:type="dxa"/>'+(o.vc?'<w:vAlign w:val="center"/>':'')+'</w:tcPr>'+(c||p(''))+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>'; }
  const split=(n,k)=>{ const a=[], w=Math.floor(textTw/k); for(let i=0;i<k;i++) a.push(i===k-1?textTw-w*(k-1):w); return a; };
  /* ---------- bảng số liệu (F-T4): bề rộng cột ước theo chữ dài nhất, không vượt vùng chữ, bảng căn giữa ---------- */
  function dataTable(t){ const rows=t.rows||[]; if(!rows.length) return ''; const n=rows[0].length, chTw=fs*20*0.5, pad=240;
    const len=c=>(c.content||[]).reduce((a,x)=>a+(x.t==='text'?x.s.length:x.t==='math'?Math.max(2,x.tex.length*0.6):0),0);
    let ws=[]; for(let j=0;j<n;j++) ws.push(Math.max(Math.round(2.6*chTw),...rows.map(r=>Math.round(Math.min(40,len(r[j]||{}))*chTw)))+pad);
    const tot=ws.reduce((a,b)=>a+b,0); if(tot>textTw){ const k=textTw/tot; ws=ws.map(w=>Math.max(300,Math.floor(w*k))); }
    const bd=t.border===false?NOB:BOR, head=t.header!==false;
    return '<w:tbl><w:tblPr><w:tblW w:w="'+ws.reduce((a,b)=>a+b,0)+'" w:type="dxa"/><w:jc w:val="center"/>'+bd+'<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="0000" w:firstRow="0" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="1" w:noVBand="1"/></w:tblPr>'
      +'<w:tblGrid>'+ws.map(w=>'<w:gridCol w:w="'+w+'"/>').join('')+'</w:tblGrid>'
      +rows.map((r,i)=>'<w:tr><w:trPr><w:cantSplit/>'+(head&&i===0?'<w:tblHeader/>':'')+'</w:trPr>'+r.map((c,j)=>'<w:tc><w:tcPr><w:tcW w:w="'+ws[j]+'" w:type="dxa"/><w:vAlign w:val="center"/></w:tcPr>'+p(inl(c.content,head&&i===0?{b:true}:null),{jc:(t.align||[])[j]||'center',after:0,keep:i<rows.length-1})+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>'; }
  /* ---------- hình ---------- */
  function figure(f,keep){ const u=(d.assets||{})[f.assetId]; if(!u) return ''; const im=addImage(u); if(!im) return '';
    const W=Math.max(0.1,Math.min(1,f.width||0.5))*textEmu, nat=f.natural&&f.natural.w?f.natural:{w:im.w,h:im.h}, H=W*(nat.h||im.h)/(nat.w||im.w||1);
    return p(drawing(im,W,H,'Hình'),{jc:f.align||'center',keep:keep,before:40,after:40}); }
  /* ---------- số cột phương án ---------- */
  function cols(q){ if(opts.cols&&opts.cols[q.id]) return +opts.cols[q.id]; if(q.optionLayout&&q.optionLayout!=='auto') return +q.optionLayout||4;
    const pxPt=96/72, W=textMM*96/25.4, ch=fs*pxPt*0.5, lab=fs*pxPt*1.6, ws=(q.options||[]).map(o=>lab+(o.content||[]).reduce((n,x)=>n+(x.t==='text'?x.s.length*ch:x.t==='math'?x.tex.length*ch*0.7:0),0));
    return LG.chooseLayout(ws,W,12); }
  const out=[];
  /* ---------- khối đầu đề ---------- */
  const H=d.header||{left:[],right:[]};
  const side=(lines,extra)=>(lines||[]).map(s=>p(r(s,{b:true}),{jc:'center',after:0})).join('')+(extra||'');
  const code=H.code?p(r('Mã đề: ')+r(' '+H.code+' ',{b:true,bdr:true}),{jc:'center',before:60,after:0}):'';
  where='Đầu đề'; out.push(tbl([[side(H.left),side(H.right,code)]],split(textTw,2)),p('',{after:120}));
  /* ---------- các khối ---------- */
  const qs=[];
  d.blocks.forEach(b=>{
    if(b.kind==='paragraph'){ where='Đoạn văn'; out.push(p(inl(b.content),{jc:b.align||'left'})); return; }
    if(b.kind==='part'){ where='Phần'; out.push(p(inl(b.content,{b:true}),{before:120,keep:true})); return; }
    if(b.kind==='figure'){ if(b.figure) out.push(figure(b.figure,false)); return; }
    if(b.kind==='table'){ where='Bảng'; if(b.table) out.push(p('',{after:0,keep:true}),dataTable(b.table),p('',{after:60})); return; }
    if(b.kind!=='question') return;
    const k=num.get(b.id); where=label+' '+k; qs.push(b);
    const hasMore=(b.tables||[]).length||(b.figures||[]).length||(b.options||[]).length||(variant==='gv'&&b.qtype==='sa'&&b.answer);
    out.push(p(r(label+' '+k+'. ',{b:true})+inl(b.stem),{keep:!!hasMore,before:60}));
    (b.tables||[]).forEach(t=>{ out.push(dataTable(t)); out.push(p('',{after:0,keep:!!((b.figures||[]).length||(b.options||[]).length)})); });
    (b.figures||[]).forEach((f,i)=>out.push(figure(f,i<(b.figures.length-1)||(b.options||[]).length>0)));
    if(b.qtype==='mc'||b.qtype==='tf'){ const tf=b.qtype==='tf', n=tf?1:cols(b), rows=[];
      for(let i=0;i<4;i+=n){ const row=[]; for(let j=i;j<i+n&&j<4;j++){ const o=b.options[j]; if(!o){ row.push(p('')); continue; }
          const ok=variant==='gv'&&!tf&&o.correct===true;
          const lab=r(tf?LBL_TF[j]+') ':LBL_MC[j]+'. ',{b:true,u:ok,color:ok?'1D8456':null});
          const tv=tf&&variant==='gv'&&o.correct!=null?r(' ('+(o.correct?'Đ':'S')+')',{b:true,color:'1D8456'}):'';
          row.push(p(lab+inl(o.content)+tv,{after:0,keep:i+n<4})); }
        rows.push(row); }
      out.push(tbl(rows,split(textTw,n))); }
    if(b.qtype==='sa'&&variant==='gv'&&b.answer) out.push(p(r('Đáp án: ',{b:true})+r(b.answer)));
  });
  /* ---------- bản giáo viên: bảng đáp án, lời giải ---------- */
  if(variant==='gv'){ const segs=[]; let cur={title:'',qs:[]}; segs.push(cur);
    d.blocks.forEach(b=>{ if(b.kind==='part'){ const s=LG.plain(b.content,'').trim(), m=/^(PH[ẦA]N\s+[IVXLC\d]+)/i.exec(s); cur={title:m?m[1]:s.slice(0,60),qs:[]}; segs.push(cur); } else if(b.kind==='question') cur.qs.push(b); });
    const ansMC=q=>{ const i=(q.options||[]).findIndex(o=>o.correct===true); return i>=0?LBL_MC[i]:'—'; };
    const cell=(s,o)=>p(r(s,o),{jc:'center',after:0});
    const body=[];
    segs.filter(s=>s.qs.length).forEach(s=>{ if(s.title) body.push(p(r(s.title,{b:true}),{before:120,keep:true}));
      const grid=(list,fn)=>{ for(let i=0;i<list.length;i+=10){ const ch=list.slice(i,i+10), w0=Math.round(textTw*0.14), w=Math.floor((textTw-w0)/10), ws=[w0].concat(ch.map(()=>w));
          body.push(tbl([[cell(label,{b:true})].concat(ch.map(q=>cell(String(num.get(q.id)),{b:true}))),[cell('Đáp án',{b:true})].concat(ch.map(q=>cell(fn(q))))],ws,{border:true,vc:true}),p('',{after:60})); } };
      const mc=s.qs.filter(q=>q.qtype==='mc'), tf=s.qs.filter(q=>q.qtype==='tf'), sa=s.qs.filter(q=>q.qtype==='sa');
      if(mc.length) grid(mc,ansMC);
      if(tf.length){ const w0=Math.round(textTw*0.2), w=Math.floor((textTw-w0)/4), ws=[w0,w,w,w,w];
        body.push(tbl([[cell(label,{b:true})].concat([0,1,2,3].map(i=>cell(LBL_TF[i]+')',{b:true})))].concat(tf.map(q=>[cell(String(num.get(q.id)),{b:true})].concat([0,1,2,3].map(i=>{ const o=q.options[i]; return cell(o&&o.correct===true?'Đ':o&&o.correct===false?'S':'—'); })))),ws,{border:true,vc:true}),p('',{after:60})); }
      if(sa.length) grid(sa,q=>q.answer||'—'); });
    if(body.length){ out.push(p(r('BẢNG ĐÁP ÁN',{b:true}),{jc:'center',before:240,keep:true})); out.push.apply(out,body); }
    if(withSol){ const sol=[]; let pt='';
      d.blocks.forEach(b=>{ if(b.kind==='part'){ pt=LG.plain(b.content,'').trim(); const m=/^(PH[ẦA]N\s+[IVXLC\d]+)/i.exec(pt); pt=m?m[1]:pt.slice(0,60); return; }
        if(b.kind!=='question'||!(b.solution||[]).length) return; where=label+' '+num.get(b.id)+' (lời giải)';
        if(pt){ sol.push(p(r(pt,{b:true}),{before:120,keep:true})); pt=''; }
        const parts=b.solution.filter(x=>x.kind!=='figure'), figs=b.solution.filter(x=>x.kind==='figure'&&x.figure);
        parts.forEach((x,i)=>sol.push(p((i?'':r(label+' '+num.get(b.id)+'. ',{b:true}))+inl(x.content),{after:40})));
        if(!parts.length) sol.push(p(r(label+' '+num.get(b.id)+'. ',{b:true})));
        figs.forEach(x=>sol.push(figure(x.figure,false))); });
      if(sol.length){ out.push(p(r('LỜI GIẢI',{b:true}),{jc:'center',before:240,keep:true})); out.push.apply(out,sol); } } }
  /* ---------- các phần của tệp ---------- */
  const sect='<w:sectPr><w:footerReference w:type="default" r:id="rIdFtr"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="'+Math.round(mm[0]*TW_MM)+'" w:right="'+Math.round(mm[1]*TW_MM)+'" w:bottom="'+Math.round(mm[2]*TW_MM)+'" w:left="'+Math.round(mm[3]*TW_MM)+'" w:header="567" w:footer="510" w:gutter="0"/><w:cols w:space="708"/></w:sectPr>';
  const document=XML+'<w:document '+NS+'><w:body>'+out.join('')+sect+'</w:body></w:document>';
  const sz=Math.round(fs*2);
  const styles=XML+'<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="'+sz+'"/><w:szCs w:val="'+sz+'"/><w:lang w:val="vi-VN" w:eastAsia="en-US" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="40" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>'
    +'<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'
    +'<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:uiPriority w:val="99"/><w:semiHidden/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>'
    +'<w:style w:type="paragraph" w:styleId="Footer"><w:name w:val="footer"/><w:basedOn w:val="Normal"/><w:pPr><w:jc w:val="center"/><w:spacing w:after="0"/></w:pPr><w:rPr><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr></w:style></w:styles>';
  const settings=XML+'<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"><w:zoom w:percent="100"/><w:defaultTabStop w:val="720"/><w:characterSpacingControl w:val="doNotCompress"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat><m:mathPr><m:mathFont m:val="Cambria Math"/><m:brkBin m:val="before"/><m:brkBinSub m:val="--"/><m:smallFrac m:val="0"/><m:dispDef/><m:lMargin m:val="0"/><m:rMargin m:val="0"/><m:defJc m:val="centerGroup"/><m:wrapIndent m:val="1440"/><m:intLim m:val="subSup"/><m:naryLim m:val="undOvr"/></m:mathPr><w:themeFontLang w:val="vi-VN"/></w:settings>';
  const footer=XML+'<w:ftr '+NS+'><w:p><w:pPr><w:pStyle w:val="Footer"/></w:pPr><w:r><w:t xml:space="preserve">Trang </w:t></w:r><w:fldSimple w:instr=" PAGE "><w:r><w:t>1</w:t></w:r></w:fldSimple><w:r><w:t>/</w:t></w:r><w:fldSimple w:instr=" NUMPAGES "><w:r><w:t>1</w:t></w:r></w:fldSimple>'+(H.code?'<w:r><w:t xml:space="preserve"> – Mã đề '+esc(H.code)+'</w:t></w:r>':'')+'</w:p></w:ftr>';
  const docRels=XML+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdSty" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rIdSet" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/><Relationship Id="rIdFtr" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>'+rels.join('')+'</Relationships>';
  const now=new Date(opts.now||Date.now()).toISOString().replace(/\.\d+Z$/,'Z');
  const core=XML+'<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>'+esc(d.title||'')+'</dc:title><dc:subject>'+esc((d.meta&&d.meta.subject)||'')+'</dc:subject><dc:creator>BITEX EduHub</dc:creator><cp:keywords>'+(variant==='hs'?'Bản học sinh':'Bản giáo viên')+'</cp:keywords><dcterms:created xsi:type="dcterms:W3CDTF">'+now+'</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">'+now+'</dcterms:modified></cp:coreProperties>';
  const app=XML+'<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>BITEX EduHub – Soạn đề</Application></Properties>';
  const ct=XML+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/>'+(embeds.length?'<Default Extension="emf" ContentType="image/x-emf"/><Default Extension="bin" ContentType="application/vnd.openxmlformats-officedocument.oleObject"/>':'')
    +'<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>';
  const pkgRels=XML+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>';
  const files=[{name:'[Content_Types].xml',data:ct},{name:'_rels/.rels',data:pkgRels},{name:'word/document.xml',data:document},{name:'word/styles.xml',data:styles},{name:'word/settings.xml',data:settings},{name:'word/footer1.xml',data:footer},{name:'word/_rels/document.xml.rels',data:docRels},{name:'docProps/core.xml',data:core},{name:'docProps/app.xml',data:app}].concat(media,embeds);
  return {files:files,report:report,images:media.length,mathtype:shp,name:LG.slug(d.title)+'-'+(variant==='hs'?'HS':'GV')+'.docx'}; }
/** Mọi công thức trong đề (để chuyển trước một lần): [{tex, display}] không trùng. */
function collectMath(doc){ const seen=new Set(), out=[]; const walk=a=>(a||[]).forEach(x=>{ if(x.t==='math'){ const k=(x.display?'D':'I')+x.tex; if(!seen.has(k)){ seen.add(k); out.push({tex:x.tex,display:!!x.display}); } } });
  (doc.blocks||[]).forEach(b=>{ walk(b.content); walk(b.stem); (b.options||[]).forEach(o=>walk(o.content)); (b.solution||[]).forEach(s=>walk(s.content));
    (b.kind==='table'&&b.table?[b.table]:[]).concat(b.tables||[]).forEach(t=>(t.rows||[]).forEach(r=>r.forEach(c=>walk(c.content)))); }); return out; }
/** Tóm tắt báo cáo theo loại: "2 công thức xuất dạng ảnh: Câu 5, Câu 12" (rỗng nếu không có). tr: hàm dịch. */
const LOAI=[['tex','công thức chưa vẽ được nên để dạng mã LaTeX'],['img','công thức xuất dạng ảnh'],['eq','công thức MathType chưa hỗ trợ nên giữ dạng Equation của Word']];
function summary(report,tr){ tr=tr||(x=>x); return LOAI.map(([k,l])=>{ const a=(report||[]).filter(x=>(x.kind||'img')===k); if(!a.length) return ''; const w=[]; a.forEach(x=>{ const s=tr(x.where); if(w.indexOf(s)<0) w.push(s); }); return a.length+' '+tr(l)+': '+w.join(', '); }).filter(Boolean).join('. '); }
Object.assign(D,{build:build,collectMath:collectMath,summary:summary});
})(typeof window!=='undefined'?window:globalThis);
