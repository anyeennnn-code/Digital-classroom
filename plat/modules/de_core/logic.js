/* ===== Soạn đề – hàm thuần trên ExamDoc (đặc tả docs/soan-de/DAC-TA.md, mục 2) =====
   Không dùng DOM: chạy được cả trên trang lẫn trong node (tests/t_soande.mjs). Mở ra window.DE_LOGIC.
   Số thứ tự câu KHÔNG lưu, luôn tính ra từ thứ tự khối (numberQuestions). */
(function(G){
const L=G.DE_LOGIC=G.DE_LOGIC||{};
const FORMAT='phs-exam', VERSION=1, QTYPES=['mc','tf','sa','essay'];
let seq=0;
const uid=p=>(p||'x')+'_'+Date.now().toString(36)+(seq++).toString(36)+Math.random().toString(36).slice(2,6);
const clone=o=>JSON.parse(JSON.stringify(o));
const txt=s=>s?[{t:'text',s:String(s),b:false,i:false,u:false}]:[];
/** Chữ thuần của Inline[]: công thức thành mã $…$, xuống dòng mềm thành "\n". */
function plain(inl,mathMark){ return (inl||[]).map(x=>x.t==='text'?x.s:x.t==='math'?(mathMark!=null?mathMark:(x.display?'$$'+x.tex+'$$':'$'+x.tex+'$')):x.t==='br'?'\n':'').join(''); }
/** Độ dài theo "vị trí con trỏ": chữ tính từng ký tự, công thức và xuống dòng mỗi cái tính 1. */
const ilen=inl=>(inl||[]).reduce((n,x)=>n+(x.t==='text'?x.s.length:1),0);
/** Cắt Inline[] tại vị trí n (theo cách tính của ilen) → [trái, phải]. */
function splitInl(inl,n){ const a=[],b=[]; let k=0; (inl||[]).forEach(x=>{ const len=x.t==='text'?x.s.length:1;
  if(k+len<=n) a.push(clone(x)); else if(k>=n) b.push(clone(x)); else { a.push(Object.assign(clone(x),{s:x.s.slice(0,n-k)})); b.push(Object.assign(clone(x),{s:x.s.slice(n-k)})); } k+=len; });
  return [norm(a),norm(b)]; }
/** Gộp các mẩu chữ liền nhau cùng định dạng, bỏ mẩu rỗng. */
function norm(inl){ const out=[]; (inl||[]).forEach(x=>{ if(x.t==='text'){ if(!x.s) return; const p=out[out.length-1]; if(p&&p.t==='text'&&!!p.b===!!x.b&&!!p.i===!!x.i&&!!p.u===!!x.u){ p.s+=x.s; return; } out.push({t:'text',s:x.s,b:!!x.b,i:!!x.i,u:!!x.u}); } else out.push(clone(x)); }); return out; }
/** Bỏ khoảng trắng đầu. */
function ltrim(inl){ inl=norm(inl); while(inl.length&&inl[0].t==='text'){ const s=inl[0].s.replace(/^\s+/,''); if(s){ inl[0].s=s; break; } inl.shift(); } return inl; }
function rtrim(inl){ inl=norm(inl); while(inl.length){ const x=inl[inl.length-1]; if(x.t==='br'){ inl.pop(); continue; } if(x.t!=='text') break; const s=x.s.replace(/\s+$/,''); if(s){ x.s=s; break; } inl.pop(); } return inl; }
const trim=inl=>rtrim(ltrim(inl));

function newDoc(title){ const now=Date.now();
  return { format:FORMAT, version:VERSION, id:uid('ex'), title:title||'Đề kiểm tra',
    header:{ left:['SỞ GIÁO DỤC VÀ ĐÀO TẠO','TRƯỜNG THPT'], right:['ĐỀ KIỂM TRA','Môn: Toán','Thời gian làm bài: 90 phút'], code:'' },
    page:{ size:'A4', margin_mm:[20,20,20,20], fontSize_pt:12 }, numbering:{ restartEachPart:true, label:'Câu' },
    blocks:[{ id:uid('b'), kind:'paragraph', align:'left', content:[] }], assets:{}, meta:{ created:now, updated:now, owner:'', subject:'Toán', grade:12 } }; }
function para(content,align){ return { id:uid('b'), kind:'paragraph', align:align||'left', content:norm(content||[]) }; }
function part(content){ return { id:uid('b'), kind:'part', content:norm(content||[]) }; }
function blankOptions(n){ const r=[]; for(let i=0;i<(n||4);i++) r.push({ id:uid('o'), content:[], correct:null }); return r; }
function question(qtype,stem,opts){ const q={ id:uid('q'), kind:'question', qtype:qtype||'essay', stem:norm(stem||[]), figures:[], tables:[], options:[], optionLayout:'auto', answer:'', solution:[], points:null };
  if(q.qtype==='mc'||q.qtype==='tf'){ q.options=blankOptions(4); (opts||[]).slice(0,4).forEach((c,i)=>{ q.options[i].content=norm(c); }); }
  if(q.qtype==='essay') delete q.answer; return q; }
/** Đổi loại câu, giữ nội dung phương án nếu chuyển giữa mc và tf. */
function setQtype(q,t){ if(QTYPES.indexOf(t)<0) return q; q.qtype=t;
  if(t==='mc'||t==='tf'){ const old=q.options||[]; q.options=blankOptions(4).map((o,i)=>old[i]?Object.assign(o,{id:old[i].id,content:old[i].content,correct:null}):o); }
  else q.options=[];
  if(t==='sa'){ if(typeof q.answer!=='string') q.answer=''; } else if(t==='essay') delete q.answer; else q.answer=q.answer||'';
  return q; }

/** F-A1: số thứ tự câu tính ra. Trả về Map id → k. */
function numberQuestions(blocks,numbering){ const m=new Map(); let k=0; const restart=!numbering||numbering.restartEachPart!==false;
  (blocks||[]).forEach(b=>{ if(b.kind==='part'&&restart) k=0; else if(b.kind==='question'){ k++; m.set(b.id,k); } }); return m; }
/** F-A2: chọn số cột cho 4 phương án theo bề rộng thật. */
function chooseLayout(widths,W,gap){ if(gap==null) gap=12; const mx=Math.max.apply(null,(widths||[]).concat([0]));
  if(mx<=W/4-gap) return 4; if(mx<=W/2-gap) return 2; return 1; }

/** Quy tắc bất biến mục 2.3. Trả về danh sách lỗi (rỗng = hợp lệ). */
function validate(doc){ const err=[], ids=new Set(), seen=id=>{ if(!id) err.push('Thiếu id'); else if(ids.has(id)) err.push('Trùng id '+id); else ids.add(id); };
  if(!doc||doc.format!==FORMAT) err.push('Không phải tệp đề phs-exam');
  const used=new Set();
  const walkFig=f=>{ if(!f) return; seen(f.id); if(f.assetId){ used.add(f.assetId); if(!doc.assets||!doc.assets[f.assetId]) err.push('Thiếu ảnh '+f.assetId); } };
  const walkTbl=t=>{ if(!t){ err.push('Thiếu bảng'); return; } seen(t.id); const rows=t.rows||[]; if(!rows.length) err.push(t.id+': bảng không có hàng');
    const n=(rows[0]||[]).length; if(!n) err.push(t.id+': bảng không có cột'); rows.forEach(r=>{ if(!Array.isArray(r)||r.length!==n) err.push(t.id+': các hàng không cùng số ô'); });
    if(!Array.isArray(t.align)||t.align.length!==n) err.push(t.id+': căn lề không khớp số cột'); };
  const walk=(blocks,inSol)=>(blocks||[]).forEach(b=>{ seen(b.id);
    if(b.kind==='question'){ if(inSol) err.push('Câu hỏi nằm trong lời giải');
      if(QTYPES.indexOf(b.qtype)<0) err.push('Loại câu không hợp lệ '+b.id);
      (b.options||[]).forEach(o=>seen(o.id)); (b.figures||[]).forEach(walkFig); (b.tables||[]).forEach(walkTbl);
      if(b.qtype==='mc'){ if((b.options||[]).length!==4) err.push(b.id+': trắc nghiệm phải có 4 phương án'); if((b.options||[]).filter(o=>o.correct===true).length>1) err.push(b.id+': nhiều hơn 1 phương án đúng'); }
      if(b.qtype==='tf'){ if((b.options||[]).length!==4) err.push(b.id+': đúng/sai phải có 4 ý'); (b.options||[]).forEach(o=>{ if([true,false,null].indexOf(o.correct)<0) err.push(b.id+': ý đúng/sai không hợp lệ'); }); }
      if(b.qtype==='sa'){ if((b.options||[]).length) err.push(b.id+': trả lời ngắn không có phương án'); if(typeof b.answer!=='string') err.push(b.id+': đáp số phải là chuỗi'); }
      if(b.qtype==='essay'){ if((b.options||[]).length) err.push(b.id+': tự luận không có phương án'); if(b.answer!==undefined) err.push(b.id+': tự luận không có đáp số'); }
      walk(b.solution,true); }
    else if(b.kind==='figure') walkFig(b.figure);
    else if(b.kind==='table') walkTbl(b.table); });
  if(doc&&doc.header) {} walk(doc&&doc.blocks,false);
  return err; }
/** Bỏ ảnh không còn ai dùng (quy tắc 6, chạy khi lưu). */
function gcAssets(doc){ const used=new Set(); const walk=bs=>(bs||[]).forEach(b=>{ (b.figures||[]).forEach(f=>used.add(f.assetId)); if(b.figure) used.add(b.figure.assetId); walk(b.solution); }); walk(doc.blocks);
  Object.keys(doc.assets||{}).forEach(k=>{ if(!used.has(k)) delete doc.assets[k]; }); return doc; }
/** Nâng cấp đề bản cũ lên VERSION (hiện chỉ có bản 1: bổ sung trường thiếu). */
function upgrade(doc){ doc=clone(doc||{}); if(doc.format!==FORMAT) throw new Error('Tệp không phải đề BITEX EduHub');
  const d=newDoc(); ['header','page','numbering','meta'].forEach(k=>{ doc[k]=Object.assign({},d[k],doc[k]||{}); });
  doc.assets=doc.assets||{}; doc.blocks=Array.isArray(doc.blocks)&&doc.blocks.length?doc.blocks:d.blocks; doc.title=doc.title||d.title; doc.id=doc.id||d.id;
  const fix=bs=>(bs||[]).forEach(b=>{ if(b.kind==='table') b.table=fixTable(b.table); if(b.kind==='question'){ b.figures=b.figures||[]; b.tables=(b.tables||[]).map(fixTable); b.solution=b.solution||[]; b.optionLayout=b.optionLayout==null?'auto':b.optionLayout; if(!b.options) b.options=[]; if(b.qtype==='sa'&&typeof b.answer!=='string') b.answer=''; fix(b.solution); } if(b.content) b.content=norm(b.content); if(b.stem) b.stem=norm(b.stem); });
  fix(doc.blocks); doc.version=VERSION; return doc; }
/** Bảng đọc từ tệp: đủ ô mỗi hàng, căn lề đủ cột, nội dung chuẩn hóa. */
function fixTable(t){ t=t||{}; let rows=Array.isArray(t.rows)&&t.rows.length?t.rows:[[{content:[]}]]; const n=Math.max(1,...rows.map(r=>Array.isArray(r)?r.length:0));
  rows=rows.map(r=>{ r=Array.isArray(r)?r:[]; const o=[]; for(let i=0;i<n;i++) o.push({content:norm((r[i]&&r[i].content)||[])}); return o; });
  const al=[]; for(let i=0;i<n;i++) al.push(ALIGNS.indexOf((t.align||[])[i])>=0?t.align[i]:'center');
  return { id:t.id||uid('tb'), rows:rows, header:t.header!==false, align:al, border:t.border!==false }; }
/** F-A8: bản học sinh – bản sao không còn đáp án, đáp số, lời giải, ghi chú giáo viên. Không đụng đề gốc. */
function studentCopy(doc){ const d=clone(doc); const walk=bs=>(bs||[]).forEach(b=>{ if(b.kind==='question'){ (b.options||[]).forEach(o=>{ o.correct=null; }); if(b.answer!==undefined) b.answer=''; b.solution=[]; delete b.note; } delete b.teacherNote; });
  walk(d.blocks); delete d.teacherNote; return gcAssets(d); }
/** F-A3: bảng "Kiểm tra đề". Trả về [{id, k, msg}] theo thứ tự câu. */
function checkExam(doc){ const num=numberQuestions(doc.blocks,doc.numbering), out=[]; let partNo=0;
  doc.blocks.forEach(b=>{ if(b.kind==='part') partNo++; if(b.kind!=='question') return; const k=num.get(b.id), at={id:b.id,k:k,part:partNo};
    const empty=c=>!plain(c).trim();
    if(b.qtype==='mc'){ if(!(b.options||[]).some(o=>o.correct===true)) out.push(Object.assign({msg:'chưa chọn đáp án',code:'noans'},at)); const e=(b.options||[]).map((o,i)=>empty(o.content)?'ABCD'[i]:null).filter(Boolean); if(e.length) out.push(Object.assign({msg:'phương án '+e.join(', ')+' còn trống',code:'emptyopt'},at)); }
    if(b.qtype==='tf'){ const e=(b.options||[]).map((o,i)=>empty(o.content)?'abcd'[i]:null).filter(Boolean); if(e.length) out.push(Object.assign({msg:'ý '+e.join(', ')+' còn thiếu',code:'emptyopt'},at)); const n=(b.options||[]).filter(o=>o.correct===null).length; if(n) out.push(Object.assign({msg:'còn '+n+' ý chưa chọn Đúng/Sai',code:'noans'},at)); }
    if(b.qtype==='sa'&&!String(b.answer||'').trim()) out.push(Object.assign({msg:'chưa có đáp số',code:'noans'},at));
    if(empty(b.stem)) out.push(Object.assign({msg:'đề bài còn trống',code:'emptystem'},at)); });
  return out; }
/** Đáp số trả lời ngắn quá 4 ký tự (tính cả dấu − và dấu ,) theo phiếu trả lời 2025. */
const answerTooLong=a=>String(a||'').replace(/\s/g,'').length>4;
/** Tên tệp không dấu. */
const slug=s=>String(s||'de').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-+|-+$/g,'')||'de';

/* ---------- Giai đoạn B: hình trong đề (F-B2 … F-B5) ---------- */
/** Bề rộng mặc định (tỉ lệ vùng chữ): ảnh vẽ gấp 2 nên kích thước thật là natural.w/2; không vượt vùng chữ, tối thiểu 0,25. */
function defaultWidth(natural,W){ const w=natural&&natural.w>0&&W>0?natural.w/2/W:0.5; return Math.round(Math.max(0.25,Math.min(1,w))*100)/100; }
const clampWidth=w=>Math.round(Math.max(0.1,Math.min(1,+w||0.5))*100)/100;
/** Tạo Figure từ FigurePayload (mục F-B2). Ảnh vào doc.assets qua insertFigure. */
function figureFrom(payload,W){ const src=payload&&payload.source||{app:'notemath',link:'live',ref:{}};
  return { id:uid('fg'), assetId:null, svg:payload&&payload.svg||null, natural:{w:+(payload&&payload.natural&&payload.natural.w)||0,h:+(payload&&payload.natural&&payload.natural.h)||0},
    width:defaultWidth(payload&&payload.natural,W), align:'center', source:{app:src.app||'notemath',link:src.link==='snapshot'?'snapshot':'live',ref:clone(src.ref||{})}, caption:null }; }
/**
 * F-B2: thả hình ở điểm `pt` → chỗ chèn. Hàm thuần, toạ độ cùng hệ với `layout` (toạ độ màn hình của trình soạn).
 * layout = { pages:[{left,top,right,bottom}], questions:[{qid,top,bottom,stemBottom,sol:{top,bottom}|null}], gaps:[{at,y}] }
 *   questions: khung của từng câu (theo màn hình); gaps: khe giữa các khối ngoài câu, `at` là chỉ số chèn trong doc.blocks.
 * Trả về { where:'q', qid } (dưới đề bài) | { where:'sol', qid } (lời giải) | { where:'block', at } | null (ngoài trang: hủy).
 */
function resolveDrop(layout,pt){ if(!layout||!pt) return null;
  const inPage=(layout.pages||[]).some(p=>pt.x>=p.left&&pt.x<=p.right&&pt.y>=p.top&&pt.y<=p.bottom); if(!inPage) return null;
  const q=(layout.questions||[]).find(r=>pt.y>=r.top&&pt.y<=r.bottom);
  if(q){ if(q.sol&&pt.y>=q.sol.top&&pt.y<=q.sol.bottom) return {where:'sol',qid:q.qid}; return {where:'q',qid:q.qid}; }
  let best=null; (layout.gaps||[]).forEach(g=>{ const d=Math.abs(pt.y-g.y); if(!best||d<best.d) best={d:d,at:g.at}; });
  return best?{where:'block',at:best.at}:null; }
/** Chèn hình (fig, ảnh dataURL) vào doc tại target. Trả về fig.id. Dùng trong DE.commit. */
function insertFigure(doc,target,fig,png){ const f=clone(fig); if(!f.id) f.id=uid('fg'); if(png){ const a=uid('as'); doc.assets=doc.assets||{}; doc.assets[a]=png; f.assetId=a; }
  if(target.where==='q'){ const q=doc.blocks.find(b=>b.id===target.qid); if(!q||q.kind!=='question') throw new Error('Không thấy câu '+target.qid); q.figures=q.figures||[]; q.figures.push(f); }
  else if(target.where==='sol'){ const q=doc.blocks.find(b=>b.id===target.qid); if(!q||q.kind!=='question') throw new Error('Không thấy câu '+target.qid); q.solution=q.solution||[]; q.solution.push({id:uid('b'),kind:'figure',figure:f}); }
  else { const at=Math.max(0,Math.min(doc.blocks.length,target.at|0)); doc.blocks.splice(at,0,{id:uid('b'),kind:'figure',figure:f}); }
  return f.id; }
/** Tìm hình theo id ở mọi chỗ: { fig, holder, list, index, kind:'q'|'sol'|'block' } hoặc null. */
function findFigure(doc,id){ let r=null; (doc.blocks||[]).forEach((b,i)=>{ if(r) return;
  if(b.kind==='figure'&&b.figure&&b.figure.id===id) r={fig:b.figure,holder:b,list:doc.blocks,index:i,kind:'block'};
  if(b.kind==='question'){ (b.figures||[]).forEach((f,j)=>{ if(!r&&f.id===id) r={fig:f,holder:b,list:b.figures,index:j,kind:'q'}; });
    (b.solution||[]).forEach((s,j)=>{ if(!r&&s.kind==='figure'&&s.figure&&s.figure.id===id) r={fig:s.figure,holder:b,list:b.solution,index:j,kind:'sol'}; }); } }); return r; }
/** Gỡ hình khỏi đề (ảnh dọn khi lưu). Trả về Figure đã gỡ. */
function removeFigure(doc,id){ const r=findFigure(doc,id); if(!r) return null; r.list.splice(r.index,1); return r.fig; }
/** Mọi hình của đề (để cập nhật hình liên kết). */
function allFigures(doc){ const out=[]; (doc.blocks||[]).forEach(b=>{ if(b.kind==='figure'&&b.figure) out.push(b.figure); if(b.kind==='question'){ (b.figures||[]).forEach(f=>out.push(f)); (b.solution||[]).forEach(s=>{ if(s.kind==='figure'&&s.figure) out.push(s.figure); }); } }); return out; }

/* ---------- Bảng số liệu (F-T1 … F-T4) ---------- */
const ALIGNS=['left','center','right'], TMAXR=30, TMAXC=12;
const cell=c=>({content:norm(c||[])});
/** Bảng mới r hàng × c cột (giới hạn 1…30 × 1…12), hàng đầu là tiêu đề, cột căn giữa, kẻ viền. */
function newTable(r,c){ r=Math.max(1,Math.min(TMAXR,r|0||3)); c=Math.max(1,Math.min(TMAXC,c|0||4)); const rows=[];
  for(let i=0;i<r;i++){ const row=[]; for(let j=0;j<c;j++) row.push(cell()); rows.push(row); }
  const al=[]; for(let j=0;j<c;j++) al.push('center'); return { id:uid('tb'), rows:rows, header:true, align:al, border:true }; }
/** Chữ chép từ Excel / Word (Tab ngăn ô, xuống dòng ngăn hàng; ô Excel có ngoặc kép "…" giữ được Tab, xuống dòng). Trả về mảng hàng các chuỗi. */
function parseTSV(text){ const s=String(text||'').replace(/\r\n?/g,'\n'), rows=[]; let row=[], cur='', i=0, start=true;
  while(i<s.length){ const ch=s[i];
    if(start&&ch==='"'){ let j=i+1, v=''; for(;;){ const k=s.indexOf('"',j); if(k<0){ v=null; break; } v+=s.slice(j,k); if(s[k+1]==='"'){ v+='"'; j=k+2; continue; } j=k+1; break; }
      if(v!==null&&(j>=s.length||s[j]==='\t'||s[j]==='\n')){ cur=v; i=j; start=false; continue; } }
    if(ch==='\t'){ row.push(cur); cur=''; start=true; i++; continue; }
    if(ch==='\n'){ row.push(cur); rows.push(row); row=[]; cur=''; start=true; i++; continue; }
    cur+=ch; start=false; i++; }
  if(cur!==''||row.length) { row.push(cur); rows.push(row); }
  while(rows.length&&rows[rows.length-1].every(x=>!x.trim())) rows.pop(); return rows; }
/** Có phải vùng ô (≥ 2 hàng, hàng nào cũng có Tab) không. */
function isTSV(text){ const raw=String(text||'').replace(/\r\n?/g,'\n').replace(/\n+$/,''); if(raw.indexOf('\t')<0||raw.indexOf('\n')<0) return false;
  const rows=parseTSV(raw); return rows.length>=2&&rows.every(r=>r.length>=2); }
const cellInl=s=>norm(L.parseInline?L.parseInline(String(s).replace(/[\n\t]+/g,' ').trim()):[{t:'text',s:String(s).trim()}]);
/** Vùng ô → Table (null nếu không phải vùng ô). Dòng thiếu ô được bù ô trống. */
function tableFromTSV(text){ if(!isTSV(text)) return null; const rows=parseTSV(text).slice(0,TMAXR), n=Math.min(TMAXC,Math.max(...rows.map(r=>r.length)));
  const t=newTable(rows.length,n); rows.forEach((r,i)=>{ for(let j=0;j<n;j++) t.rows[i][j]=cell(cellInl(r[j]||'')); }); return t; }
/** Điền vùng ô vào bảng từ ô (r, c), thiếu hàng / cột thì thêm. Trả về {r, c} ô cuối được điền. */
function fillTable(t,r,c,grid){ const R=r+grid.length, C=c+Math.max(...grid.map(g=>g.length));
  while(t.rows.length<Math.min(R,TMAXR)) addRow(t,t.rows.length); while(t.rows[0].length<Math.min(C,TMAXC)) addCol(t,t.rows[0].length);
  let last={r:r,c:c}; grid.forEach((g,i)=>g.forEach((v,j)=>{ const rr=r+i, cc=c+j; if(rr<t.rows.length&&cc<t.rows[0].length){ t.rows[rr][cc]=cell(cellInl(v)); last={r:rr,c:cc}; } })); return last; }
function addRow(t,at){ const row=[]; for(let j=0;j<t.rows[0].length;j++) row.push(cell()); t.rows.splice(Math.max(0,Math.min(t.rows.length,at)),0,row); return t; }
function addCol(t,at){ at=Math.max(0,Math.min(t.rows[0].length,at)); t.rows.forEach(r=>r.splice(at,0,cell())); t.align.splice(at,0,'center'); return t; }
function delRow(t,i){ if(t.rows.length<2) return false; t.rows.splice(i,1); return true; }
function delCol(t,j){ if(t.rows[0].length<2) return false; t.rows.forEach(r=>r.splice(j,1)); t.align.splice(j,1); return true; }
/** Tìm bảng theo id: { table, holder, list, index, kind:'block'|'q' } hoặc null. */
function findTable(doc,id){ let r=null; (doc.blocks||[]).forEach((b,i)=>{ if(r) return;
  if(b.kind==='table'&&b.table&&b.table.id===id) r={table:b.table,holder:b,list:doc.blocks,index:i,kind:'block'};
  if(b.kind==='question') (b.tables||[]).forEach((t,j)=>{ if(!r&&t.id===id) r={table:t,holder:b,list:b.tables,index:j,kind:'q'}; }); }); return r; }
/** Gỡ bảng khỏi đề; khối bảng giữa đề thì bỏ cả khối. */
function removeTable(doc,id){ const r=findTable(doc,id); if(!r) return null; r.list.splice(r.index,1); return r.table; }
/** Mọi bảng của đề. */
function allTables(doc){ const out=[]; (doc.blocks||[]).forEach(b=>{ if(b.kind==='table'&&b.table) out.push(b.table); if(b.kind==='question') (b.tables||[]).forEach(t=>out.push(t)); }); return out; }
/** Chèn bảng theo chỗ con trỏ (F-T1). sel = {blockId} | null. Trả về {table, blockId (khối chứa bảng)}. */
function insertTable(doc,sel,t){ const B=sel&&sel.blockId?doc.blocks.find(b=>b.id===sel.blockId):null;
  if(B&&B.kind==='question'){ B.tables=B.tables||[]; B.tables.push(t); return {table:t,blockId:B.id}; }
  const blk={id:uid('b'),kind:'table',table:t}; let at;
  if(B){ at=doc.blocks.indexOf(B); if(B.kind==='paragraph'&&!plain(B.content).trim()) doc.blocks.splice(at,0,blk); else doc.blocks.splice(++at,0,blk); }
  else { at=doc.blocks.length; doc.blocks.push(blk); }
  const k=doc.blocks.indexOf(blk), nx=doc.blocks[k+1]; if(!nx||nx.kind!=='paragraph') doc.blocks.splice(k+1,0,para([]));
  return {table:t,blockId:blk.id}; }
Object.assign(L,{ ALIGNS:ALIGNS, TMAXR:TMAXR, TMAXC:TMAXC, newTable:newTable, parseTSV:parseTSV, isTSV:isTSV, tableFromTSV:tableFromTSV, fillTable:fillTable, addRow:addRow, addCol:addCol, delRow:delRow, delCol:delCol,
  findTable:findTable, removeTable:removeTable, allTables:allTables, insertTable:insertTable, fixTable:fixTable });

Object.assign(L,{ defaultWidth:defaultWidth, clampWidth:clampWidth, figureFrom:figureFrom, resolveDrop:resolveDrop, insertFigure:insertFigure, findFigure:findFigure, removeFigure:removeFigure, allFigures:allFigures });
Object.assign(L,{ FORMAT:FORMAT, VERSION:VERSION, QTYPES:QTYPES, uid:uid, clone:clone, txt:txt, plain:plain, ilen:ilen, splitInl:splitInl, norm:norm, ltrim:ltrim, rtrim:rtrim, trim:trim,
  newDoc:newDoc, para:para, part:part, question:question, blankOptions:blankOptions, setQtype:setQtype, numberQuestions:numberQuestions, chooseLayout:chooseLayout,
  validate:validate, gcAssets:gcAssets, upgrade:upgrade, studentCopy:studentCopy, checkExam:checkExam, answerTooLong:answerTooLong, slug:slug });
})(typeof window!=='undefined'?window:globalThis);
