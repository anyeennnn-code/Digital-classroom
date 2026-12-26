/* ===== Soạn đề – bộ nhận dạng chữ gõ/dán (F-A1, F-A2, F-A4: gõ nhanh $…$) =====
   Hàm thuần, thêm vào window.DE_LOGIC: detectQuestionStart, detectPartStart, detectOptionStart, detectAnswerLine,
   splitOptionLine, parseInline, mathify, parsePasted.
   Khi dán (từ phiên bản 130) mỗi dòng là chuỗi hoặc Inline[] (đọc từ HTML của Word, xem html.js) hoặc {table}; mọi phép nhận dạng chạy trên
   chữ thuần của dòng, công thức tính là một kí tự U+FFFC nên vị trí cắt dùng được cho cả hai kiểu. */
(function(G){
const L=G.DE_LOGIC, OBJ='\uFFFC';
const RE_Q=/^\s*câu\s*\d*\s*[.:]\s/i, RE_Q2=/^\s*câu\s*\d+\s*((?:\([^()]{1,40}\)|\[[^\[\]]{1,40}\])?)\s*[.:)]\s/i, RE_P=/^\s*phần\s+([IVX]+|\d+)\s*[.:]\s/i;
const RE_ANS=/^\s*(đáp án|đáp số|trả lời)\s*[:.]\s*(.*)$/i, RE_SOL=/^\s*(lời giải|hướng dẫn giải|hướng dẫn|giải)\s*[:.]\s*(.*)$/i;
/* các cách ghi thường gặp trong đề chép từ nơi khác – chỉ dùng khi dán */
const RE_QD=/^\s*(?:câu(?:\s+hỏi)?|bài(?:\s+tập)?)\s*\d+\s*((?:(?:\([^()]{1,40}\)|\[[^\[\]]{1,40}\])\s*)*)([.:)]|[-–—](?=\s))?\s*/i;
const RE_PD=/^\s*phần\s+([IVX]+|\d+|[A-D])(?![\p{L}\d])\s*([.:)]|[-–—])?\s*/iu, RE_PM=/^\s*([IVX]+|[A-D])\s*[.):–—-]\s*(?:phần\s+)?(?:câu\s+hỏi\s+|câu\s+)?(?:trắc nghiệm|tự luận|trả lời ngắn|đúng)/iu;
const RE_CHON=/^\s*(?:chọn(?:\s+đáp\s+án|\s+phương\s+án)?|đáp\s+án(?:\s+đúng)?(?:\s+là)?)\s*:?\s*([A-D])\s*\.?\s*$/i, RE_SOLD=/^\s*(?:lời giải(?:\s+chi tiết)?|hướng dẫn giải|hướng dẫn|giải)\s*$/i;
const hoa=c=>!!c&&c.toUpperCase()===c&&c.toLowerCase()!==c;
/** "Câu 7. Tìm…" → { matched:true, rest:'Tìm…', cut, keep }. Chỉ nhận ở đầu đoạn; "…như câu trên" không khớp.
   "Câu 7 (NB). Tìm…" cũng nhận, keep = "(NB) " là phần cần giữ ở đầu đề bài. */
function detectQuestionStart(text){ const s=String(text||''); let m=s.match(RE_Q), keep=''; if(!m){ m=s.match(RE_Q2); if(m&&m[1]) keep=m[1]+' '; } return m?{matched:true,rest:keep+s.slice(m[0].length),cut:m[0].length,keep:keep}:{matched:false,rest:s,cut:0,keep:''}; }
/** Đầu câu trong đoạn chữ dán: thêm "Câu 1 (0,5 điểm): …", "Câu 4) …", "Câu 8.Tám", "Bài 3. …", "Câu 5" đứng riêng. "Câu 1 và câu 2 …" không phải đầu câu. */
function questionStartPaste(s){ const q=detectQuestionStart(s+' '); if(q.matched) return {cut:Math.min(q.cut,s.length),keep:q.keep}; const m=s.match(RE_QD); if(!m) return null; const nx=s.charAt(m[0].length), keep=m[1].trim();
  if(m[2]){ if(m[2]==='.'&&/\d/.test(nx)&&!/\s$/.test(m[0])) return null; } else if(nx&&!(keep&&(hoa(nx)||nx===OBJ||/\d/.test(nx)))) return null;
  return {cut:m[0].length,keep:keep?keep+' ':''}; }
function detectPartStart(text){ const m=String(text||'').match(RE_P); return m?{matched:true,label:m[1],cut:0}:{matched:false}; }
function partStartPaste(s){ if(detectPartStart(s+' ').matched) return true; let m=s.match(RE_PD); if(m&&(/^\d+$/.test(m[1])||m[1]===m[1].toUpperCase())){ const nx=s.charAt(m[0].length); return !!m[2]||!nx||hoa(nx)||nx==='('; }
  m=s.match(RE_PM); if(!m||m[1]!==m[1].toUpperCase()) return false; return /[A-D]/.test(m[1])?s===s.toUpperCase():true; }
/** Loại câu mà tiêu đề phần cho biết: 'tf' | 'essay' | 'sa' | 'mc' | null. */
function partKind(text){ const s=String(text||'').toLowerCase(); return /đúng\s*(?:[-–—\/,]|hay|hoặc)?\s*sai/.test(s)?'tf':/tự luận/.test(s)?'essay':/trả lời ngắn/.test(s)?'sa':/trắc nghiệm|nhiều phương án|nhiều lựa chọn/.test(s)?'mc':null; }
/** Dòng bắt đầu phương án: "A. …" (mc) hoặc "a) …" (tf). Có thể có dấu * trước chữ cái để đánh dấu đáp án đúng. */
function detectOptionStart(text){ let m=String(text||'').match(/^\s*(\*?)([A-D])\s*[.)]\s/); if(m) return {kind:'mc',letter:m[2],star:!!m[1],cut:m[0].length};
  m=String(text||'').match(/^\s*(\*?)([a-d])\s*\)\s/); if(m) return {kind:'tf',letter:m[2],star:!!m[1],cut:m[0].length}; return null; }
function detectAnswerLine(text){ const m=String(text||'').match(RE_ANS); return m?{rest:m[2],cut:String(text).length-m[2].length}:null; }
function marksOf(s,kind){ const re=kind==='tf'?/(^|\s)(\*?)([a-d])\s*\)\s/g:/(^|\s)(\*?)([A-D])\s*[.)]\s/g, marks=[]; let m;
  while((m=re.exec(s))){ marks.push({at:m.index+m[1].length,end:m.index+m[0].length,letter:m[3],star:!!m[2]}); re.lastIndex=m.index+m[0].length-1; } return marks; }
/** Tách một dòng có nhiều phương án: "A. 1 B. 2 C. 3 D. 4" → [['A','1'],['B','2'],…]. Chỉ tách khi các chữ cái đi đúng thứ tự từ chữ đầu. */
function splitOptionLine(line,kind){ const s=String(line||''), letters=kind==='tf'?'abcd':'ABCD', marks=marksOf(s,kind);
  if(!marks.length) return null; const first=letters.indexOf(marks[0].letter); if(first<0||s.slice(0,marks[0].at).trim()) return null;
  const pick=[marks[0]]; for(let i=1;i<marks.length;i++){ if(letters.indexOf(marks[i].letter)===letters.indexOf(pick[pick.length-1].letter)+1) pick.push(marks[i]); }
  return pick.map((p,i)=>{ const to=i+1<pick.length?pick[i+1].at:s.length; return {letter:p.letter,star:p.star,from:p.end,to:to,text:s.slice(p.end,to).trim()}; }); }
/** Đề bài và đủ bốn phương án viết liền một dòng: trả về vị trí chữ "A." (−1 nếu không phải). Cần bốn nhãn cuối dòng đúng thứ tự A B C D và cả bốn đều có nội dung,
   để "cho bốn điểm A, B, C, D." không bị nhận nhầm. */
function optionsAfterStem(s){ const m=marksOf(s,'mc'), k=m.length-4; if(k<0||m.slice(k).map(x=>x.letter).join('')!=='ABCD'||!s.slice(0,m[k].at).trim()) return -1;
  for(let i=k;i<m.length;i++) if(!s.slice(m[i].end,i+1<m.length?m[i+1].at:s.length).trim()) return -1; return m[k].at; }
/** Chữ có $…$ / $$…$$ → Inline[]. Dấu $ đứng ngay sau một dấu $ còn lẻ là đang gõ dở $$…$$: chờ đủ dấu đóng. */
function parseInline(s){ const out=[], re=/\$\$([^$]+)\$\$|\$([^$\n]+)\$/g; let i=0,m; s=String(s||'');
  while((m=re.exec(s))){ if(!m[1]&&m.index-1>=i&&s[m.index-1]==='$'){ re.lastIndex=m.index+m[0].length-1; continue; }
    if(m.index>i) out.push({t:'text',s:s.slice(i,m.index)}); out.push({t:'math',tex:(m[1]||m[2]).trim(),display:!!m[1]}); i=m.index+m[0].length; }
  if(i<s.length) out.push({t:'text',s:s.slice(i)}); return L.norm(out); }
/** F-A4 gõ nhanh: trong Inline[] đã có, đổi đoạn $…$ (đã gõ đủ dấu đóng) thành công thức. Trả về {inl, changed, caretAfter}. */
function mathify(inl){ let changed=false, caretAfter=-1, pos=0; const out=[];
  (inl||[]).forEach(x=>{ if(x.t!=='text'||x.s.indexOf('$')<0){ out.push(x); pos+=x.t==='text'?x.s.length:1; return; }
    const parts=parseInline(x.s); if(parts.length===1&&parts[0].t==='text'){ out.push(x); pos+=x.s.length; return; }
    parts.forEach(p=>{ if(p.t==='text'){ out.push(Object.assign({},x,{s:p.s})); pos+=p.s.length; } else { changed=true; out.push(p); pos+=1; caretAfter=pos; } }); });
  return {inl:L.norm(out),changed:changed,caretAfter:caretAfter}; }
/** Một dòng dán → Inline[] đã đổi $…$ thành công thức, bỏ khoảng trắng cuối. */
const lineInl=l=>L.rtrim(Array.isArray(l)?mathify(l.map(x=>x.t==='text'?Object.assign({},x,{s:x.s.replace(/\t/g,' ')}):x)).inl:parseInline(String(l).replace(/\t/g,' ')));
const toLines=x=>Array.isArray(x)?x:String(x||'').replace(/\r\n?/g,'\n').split('\n');
const cutInl=(c,a,b)=>L.splitInl(b==null?c:L.splitInl(c,b)[0],a)[1];
/**
 * Dán chữ nhiều dòng (Word, Zalo…) → Block[] (F-A1).
 * opts.part: loại câu của phần đang dán vào ('tf' | 'essay'…); opts.into = {q, mode:'stem'|'opt', last}: dán tiếp vào câu q (đã sao chép), dòng đầu nối liền chữ đang có.
 * Khối đầu tiên trả về khi có into luôn là câu q.
 */
function parsePasted(text,opts){ opts=opts||{}; const out=[]; let q=null, mode='stem', optKind=null, sawAns=false, pk=opts.part||null, glue=false;
  const letters=k=>k==='tf'?'abcd':'ABCD', start=(x,m)=>{ q=x; q._opts=[]; q._ans=null; mode=m||'stem'; optKind=null; sawAns=false; out.push(q); };
  const finish=()=>{ if(!q) return; const op=q._opts; let kind=optKind;
    /* "a) … b) …" chỉ là câu Đúng – Sai khi đủ bốn ý, hoặc nằm trong phần Đúng – Sai, hoặc có đáp án Đ/S; còn lại là các ý nhỏ của câu tự luận */
    const ds=q._ans!=null?q._ans.replace(/[a-d]\s*[).:]/gi,'').replace(/đúng/gi,'Đ').replace(/sai/gi,'S').replace(/[\s,;.–-]/g,'').toUpperCase():'', coDS=/^[ĐDSTF]{4}$/.test(ds);
    if(kind==='tf'&&!q._tf){ const du=[0,1,2,3].every(i=>op[i]), nhieu=du&&/(^|\n)\s*e\s*\)\s/.test(L.plain(op[3].content)); if(!coDS&&pk!=='tf'&&(pk==='essay'||!du||nhieu)){ kind=null;
        op.forEach((o,i)=>{ if(o) q.stem=q.stem.concat(q.stem.length?[{t:'br'}]:[],[{t:'text',s:'abcd'[i]+') '}],L.ltrim(o.content)); }); } }
    if(kind){ L.setQtype(q,kind); q.options.forEach((o,i)=>{ const x=op[i]; if(!x) return; o.content=L.trim(x.content); o.correct=kind==='tf'?(x.val!=null?x.val:x.star?true:null):x.star?true:null; });
      if(q._ans!=null){ if(kind==='mc'){ const k='ABCD'.indexOf(q._ans.replace(/[^A-Da-d]/g,'').toUpperCase().charAt(0)); if(k>=0) q.options.forEach((o,i)=>{ o.correct=i===k; }); }
        else if(coDS) q.options.forEach((o,i)=>{ o.correct=ds[i]==='Đ'||ds[i]==='T'||ds[i]==='D'; }); }
      if(kind==='mc'&&q.options.filter(o=>o.correct===true).length!==1) q.options.forEach(o=>{ o.correct=null; }); }
    else if(sawAns){ L.setQtype(q,'sa'); q.answer=(q._ans||'').trim(); }
    else if(!q._seed) L.setQtype(q,'essay');
    q.stem=q._seed?L.norm(q.stem):L.trim(q.stem); q.solution=q.solution.filter(p=>p.kind==='figure'||L.plain(p.content).trim()); ['_opts','_ans','_last','_seed','_tf'].forEach(k=>delete q[k]); q=null; };
  const addStem=c=>{ q.stem=q.stem.concat(glue||!q.stem.length?[]:[{t:'br'}],c); glue=false; };
  const addOpts=(c,s,kind)=>{ const ps=splitOptionLine(s+' ',kind); optKind=kind; ps.forEach(p=>{ q._opts[letters(kind).indexOf(p.letter)]={content:L.trim(cutInl(c,p.from,Math.min(p.to,s.length))),star:p.star}; }); mode='opt'; q._last=ps[ps.length-1].letter; };
  if(opts.into){ const I=opts.into; start(I.q,I.mode); q._seed=true; glue=true; if(q.qtype==='mc'||q.qtype==='tf'){ if((q.options||[]).some(o=>L.ilen(o.content))||I.mode==='opt'){ optKind=q.qtype; q._tf=q.qtype==='tf'; q._opts=q.options.map(o=>({content:o.content,star:o.correct===true,val:o.correct})); } } if(I.mode==='opt') q._last=I.last; }
  toLines(text).forEach(raw=>{
    if(raw&&raw.table){ glue=false; if(!q) out.push({id:L.uid('b'),kind:'table',table:raw.table}); else if(mode==='sol') raw.table.rows.forEach(r=>q.solution.push(L.para(r.reduce((a,c,i)=>a.concat(i?L.txt(' | '):[],c.content),[])))); else { q.tables=q.tables||[]; q.tables.push(raw.table); } return; }
    const c=lineInl(raw), s=L.plain(c,OBJ); if(!s.trim()) return;
    if(partStartPaste(s)){ finish(); pk=partKind(s); out.push(L.part(L.ltrim(c))); return; }
    const qs=questionStartPaste(s); if(qs){ finish(); glue=false; const rest=L.txt(qs.keep).concat(cutInl(c,qs.cut)); start(L.question('essay',[])); stemLine(rest); return; }
    if(!q){ out.push(L.para(c)); return; }
    const sol=s.match(RE_SOL); if((sol||RE_SOLD.test(s))&&mode!=='sol'){ mode='sol'; glue=false; if(sol&&sol[2].trim()) q.solution.push(L.para(cutInl(c,s.length-sol[2].length))); return; }
    const ch=s.match(RE_CHON), chon=ch&&ch[1]===ch[1].toUpperCase()&&optKind==='mc'?ch[1]:null;
    if(mode==='sol'){ if(chon&&q._ans==null) q._ans=chon; q.solution.push(L.para(c)); return; }
    if(chon){ q._ans=chon; mode='ans'; glue=false; return; }
    const an=detectAnswerLine(s); if(an){ sawAns=true; q._ans=L.plain(cutInl(c,an.cut)).replace(/^\$(.*)\$$/,'$1'); mode='ans'; glue=false; return; }
    const os=detectOptionStart(s+' ');
    if(os&&(optKind===null||optKind===os.kind)){ addOpts(c,s,os.kind); glue=false; return; }
    if(mode==='opt'){ const o=q._opts[letters(optKind).indexOf(q._last)]; if(o) o.content=o.content.concat(glue?[]:[{t:'br'}],c); glue=false; return; }
    stemLine(c); });
  function stemLine(c){ const s=L.plain(c,OBJ), at=optKind===null?optionsAfterStem(s+' '):-1; if(at<0) return addStem(c); addStem(L.rtrim(cutInl(c,0,at))); addOpts(cutInl(c,at),s.slice(at),'mc'); }
  finish(); return out; }
/** Đoạn dán bắt đầu bằng phương án, đáp án hoặc lời giải (để ghép vào câu ngay trước). */
function startsInQuestion(text){ const l=toLines(text).find(x=>x&&(x.table||L.plain(lineInl(x)).trim())); if(!l||l.table) return false; const s=L.plain(lineInl(l),OBJ); return !!(detectOptionStart(s+' ')||detectAnswerLine(s)||RE_SOL.test(s)||RE_SOLD.test(s)||RE_CHON.test(s)); }
/** Dòng có cấu trúc đề (đầu câu, đầu phần, hoặc đủ bốn phương án liền sau đề bài) – để biết có phải nhận dạng khi dán một dòng. */
function hasStructure(line){ const s=L.plain(lineInl(line),OBJ); return !!questionStartPaste(s)||partStartPaste(s)||optionsAfterStem(s+' ')>=0; }
Object.assign(L,{ detectQuestionStart:detectQuestionStart, detectPartStart:detectPartStart, detectOptionStart:detectOptionStart, detectAnswerLine:detectAnswerLine, partKind:partKind,
  splitOptionLine:splitOptionLine, parseInline:parseInline, mathify:mathify, lineInl:lineInl, parsePasted:parsePasted, startsInQuestion:startsInQuestion, hasStructure:hasStructure });
})(typeof window!=='undefined'?window:globalThis);
