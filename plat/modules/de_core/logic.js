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
function question(qtype,stem,opts){ const q={ id:uid('q'), kind:'question', qtype:qtype||'essay', stem:norm(stem||[]), figures:[], options:[], optionLayout:'auto', answer:'', solution:[], points:null };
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
  const walk=(blocks,inSol)=>(blocks||[]).forEach(b=>{ seen(b.id);
    if(b.kind==='question'){ if(inSol) err.push('Câu hỏi nằm trong lời giải');
      if(QTYPES.indexOf(b.qtype)<0) err.push('Loại câu không hợp lệ '+b.id);
      (b.options||[]).forEach(o=>seen(o.id)); (b.figures||[]).forEach(walkFig);
      if(b.qtype==='mc'){ if((b.options||[]).length!==4) err.push(b.id+': trắc nghiệm phải có 4 phương án'); if((b.options||[]).filter(o=>o.correct===true).length>1) err.push(b.id+': nhiều hơn 1 phương án đúng'); }
      if(b.qtype==='tf'){ if((b.options||[]).length!==4) err.push(b.id+': đúng/sai phải có 4 ý'); (b.options||[]).forEach(o=>{ if([true,false,null].indexOf(o.correct)<0) err.push(b.id+': ý đúng/sai không hợp lệ'); }); }
      if(b.qtype==='sa'){ if((b.options||[]).length) err.push(b.id+': trả lời ngắn không có phương án'); if(typeof b.answer!=='string') err.push(b.id+': đáp số phải là chuỗi'); }
      if(b.qtype==='essay'){ if((b.options||[]).length) err.push(b.id+': tự luận không có phương án'); if(b.answer!==undefined) err.push(b.id+': tự luận không có đáp số'); }
      walk(b.solution,true); }
    else if(b.kind==='figure') walkFig(b.figure); });
  if(doc&&doc.header) {} walk(doc&&doc.blocks,false);
  return err; }
/** Bỏ ảnh không còn ai dùng (quy tắc 6, chạy khi lưu). */
function gcAssets(doc){ const used=new Set(); const walk=bs=>(bs||[]).forEach(b=>{ (b.figures||[]).forEach(f=>used.add(f.assetId)); if(b.figure) used.add(b.figure.assetId); walk(b.solution); }); walk(doc.blocks);
  Object.keys(doc.assets||{}).forEach(k=>{ if(!used.has(k)) delete doc.assets[k]; }); return doc; }
/** Nâng cấp đề bản cũ lên VERSION (hiện chỉ có bản 1: bổ sung trường thiếu). */
function upgrade(doc){ doc=clone(doc||{}); if(doc.format!==FORMAT) throw new Error('Tệp không phải đề Phòng Học Số');
  const d=newDoc(); ['header','page','numbering','meta'].forEach(k=>{ doc[k]=Object.assign({},d[k],doc[k]||{}); });
  doc.assets=doc.assets||{}; doc.blocks=Array.isArray(doc.blocks)&&doc.blocks.length?doc.blocks:d.blocks; doc.title=doc.title||d.title; doc.id=doc.id||d.id;
  const fix=bs=>(bs||[]).forEach(b=>{ if(b.kind==='question'){ b.figures=b.figures||[]; b.solution=b.solution||[]; b.optionLayout=b.optionLayout==null?'auto':b.optionLayout; if(!b.options) b.options=[]; if(b.qtype==='sa'&&typeof b.answer!=='string') b.answer=''; fix(b.solution); } if(b.content) b.content=norm(b.content); if(b.stem) b.stem=norm(b.stem); });
  fix(doc.blocks); doc.version=VERSION; return doc; }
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

Object.assign(L,{ FORMAT:FORMAT, VERSION:VERSION, QTYPES:QTYPES, uid:uid, clone:clone, txt:txt, plain:plain, ilen:ilen, splitInl:splitInl, norm:norm, ltrim:ltrim, rtrim:rtrim, trim:trim,
  newDoc:newDoc, para:para, part:part, question:question, blankOptions:blankOptions, setQtype:setQtype, numberQuestions:numberQuestions, chooseLayout:chooseLayout,
  validate:validate, gcAssets:gcAssets, upgrade:upgrade, studentCopy:studentCopy, checkExam:checkExam, answerTooLong:answerTooLong, slug:slug });
})(typeof window!=='undefined'?window:globalThis);
