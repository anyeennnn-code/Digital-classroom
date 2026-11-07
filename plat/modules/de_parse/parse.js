/* ===== Soạn đề – bộ nhận dạng chữ gõ/dán (F-A1, F-A2, F-A4: gõ nhanh $…$) =====
   Hàm thuần, thêm vào window.DE_LOGIC: detectQuestionStart, detectPartStart, detectOptionStart, detectAnswerLine,
   splitOptionLine, parseInline, mathify, parsePasted. */
(function(G){
const L=G.DE_LOGIC;
const RE_Q=/^\s*câu\s*\d*\s*[.:]\s/i, RE_P=/^\s*phần\s+([IVX]+|\d+)\s*[.:]\s/i;
const RE_ANS=/^\s*(đáp án|đáp số|trả lời)\s*[:.]\s*(.*)$/i, RE_SOL=/^\s*(lời giải|hướng dẫn giải|hướng dẫn|giải)\s*[:.]\s*(.*)$/i;
/** "Câu 7. Tìm…" → { matched:true, rest:'Tìm…' }. Chỉ nhận ở đầu đoạn; "…như câu trên" không khớp. */
function detectQuestionStart(text){ const m=String(text||'').match(RE_Q); return m?{matched:true,rest:String(text).slice(m[0].length),cut:m[0].length}:{matched:false,rest:String(text||''),cut:0}; }
function detectPartStart(text){ const m=String(text||'').match(RE_P); return m?{matched:true,label:m[1],cut:0}:{matched:false}; }
/** Dòng bắt đầu phương án: "A. …" (mc) hoặc "a) …" (tf). Có thể có dấu * trước chữ cái để đánh dấu đáp án đúng. */
function detectOptionStart(text){ let m=String(text||'').match(/^\s*(\*?)([A-D])\s*[.)]\s/); if(m) return {kind:'mc',letter:m[2],star:!!m[1],cut:m[0].length};
  m=String(text||'').match(/^\s*(\*?)([a-d])\s*\)\s/); if(m) return {kind:'tf',letter:m[2],star:!!m[1],cut:m[0].length}; return null; }
function detectAnswerLine(text){ const m=String(text||'').match(RE_ANS); return m?{rest:m[2],cut:String(text).length-m[2].length}:null; }
/** Tách một dòng có nhiều phương án: "A. 1 B. 2 C. 3 D. 4" → [['A','1'],['B','2'],…]. Chỉ tách khi các chữ cái đi đúng thứ tự từ chữ đầu. */
function splitOptionLine(line,kind){ const s=String(line||''), letters=kind==='tf'?'abcd':'ABCD';
  const re=kind==='tf'?/(^|\s)(\*?)([a-d])\s*\)\s/g:/(^|\s)(\*?)([A-D])\s*[.)]\s/g; const marks=[]; let m;
  while((m=re.exec(s))){ marks.push({at:m.index+m[1].length,end:m.index+m[0].length,letter:m[3],star:!!m[2]}); re.lastIndex=m.index+m[0].length-1; }
  if(!marks.length) return null; const first=letters.indexOf(marks[0].letter); if(first<0||s.slice(0,marks[0].at).trim()) return null;
  const pick=[marks[0]]; for(let i=1;i<marks.length;i++){ if(letters.indexOf(marks[i].letter)===letters.indexOf(pick[pick.length-1].letter)+1) pick.push(marks[i]); }
  return pick.map((p,i)=>{ const to=i+1<pick.length?pick[i+1].at:s.length; return {letter:p.letter,star:p.star,from:p.end,to:to,text:s.slice(p.end,to).trim()}; }); }
/** Chữ có $…$ / $$…$$ → Inline[]. */
function parseInline(s){ const out=[], re=/\$\$([^$]+)\$\$|\$([^$\n]+)\$/g; let i=0,m; s=String(s||'');
  while((m=re.exec(s))){ if(m.index>i) out.push({t:'text',s:s.slice(i,m.index)}); out.push({t:'math',tex:(m[1]||m[2]).trim(),display:!!m[1]}); i=m.index+m[0].length; }
  if(i<s.length) out.push({t:'text',s:s.slice(i)}); return L.norm(out); }
/** F-A4 gõ nhanh: trong Inline[] đã có, đổi đoạn $…$ (đã gõ đủ dấu đóng) thành công thức. Trả về {inl, changed, caretAfter}. */
function mathify(inl){ let changed=false, caretAfter=-1, pos=0; const out=[];
  (inl||[]).forEach(x=>{ if(x.t!=='text'||x.s.indexOf('$')<0){ out.push(x); pos+=x.t==='text'?x.s.length:1; return; }
    const parts=parseInline(x.s); if(parts.length===1&&parts[0].t==='text'){ out.push(x); pos+=x.s.length; return; }
    parts.forEach(p=>{ if(p.t==='text'){ out.push(Object.assign({},x,{s:p.s})); pos+=p.s.length; } else { changed=true; out.push(p); pos+=1; caretAfter=pos; } }); });
  return {inl:L.norm(out),changed:changed,caretAfter:caretAfter}; }
const lineInl=s=>parseInline(s);
/** Dán chữ nhiều dòng (Word, Zalo…) → Block[] (F-A1). */
function parsePasted(text){ const lines=String(text||'').replace(/\r\n?/g,'\n').split('\n'), out=[]; let q=null, mode='stem', sawAns=false, optKind=null;
  const finish=()=>{ if(!q) return; const opts=q._opts||[];
    if(optKind==='mc'||optKind==='tf'){ L.setQtype(q,optKind); opts.slice(0,4).forEach((o,i)=>{ q.options[i].content=L.trim(o.content); if(o.star) q.options[i].correct=true; });
      if(optKind==='tf') q.options.forEach(o=>{ if(o.correct!==true) o.correct=o.correct===false?false:null; });
      if(q._ans!=null){ const a=q._ans.trim();
        if(optKind==='mc'){ const k='ABCD'.indexOf(a.replace(/[^A-Da-d]/g,'').toUpperCase().charAt(0)); if(k>=0) q.options.forEach((o,i)=>{ o.correct=i===k; }); }
        else { const ds=a.replace(/[a-d]\s*\)/gi,'').replace(/[^ĐSđsTFtf]/g,'').toUpperCase().split(''); if(ds.length===4) q.options.forEach((o,i)=>{ o.correct=ds[i]==='Đ'||ds[i]==='T'; }); } }
      if(optKind==='mc'&&q.options.filter(o=>o.correct===true).length>1) q.options.forEach(o=>{ o.correct=null; });
      if(optKind==='mc'&&!q.options.some(o=>o.correct===true)) q.options.forEach(o=>{ o.correct=null; }); }
    else if(sawAns){ L.setQtype(q,'sa'); q.answer=(q._ans||'').trim(); }
    else L.setQtype(q,'essay');
    q.stem=L.trim(q.stem); q.solution=q.solution.filter(p=>L.plain(p.content).trim()); delete q._opts; delete q._ans; q=null; };
  lines.forEach(raw=>{ const line=raw.replace(/\s+$/,''); if(!line.trim()){ return; }
    if(detectPartStart(line+' ').matched&&RE_P.test(line+' ')){ finish(); out.push(L.part(lineInl(line.trim()))); return; }
    const qs=detectQuestionStart(line+(/\s$/.test(line)?'':' ')); if(qs.matched){ finish(); q=L.question('essay',lineInl(qs.rest)); q._opts=[]; mode='stem'; sawAns=false; optKind=null; out.push(q); return; }
    if(!q){ out.push(L.para(lineInl(line))); return; }
    const sol=line.match(RE_SOL); if(sol&&mode!=='sol'){ mode='sol'; if(sol[2].trim()) q.solution.push(L.para(lineInl(sol[2]))); return; }
    if(mode==='sol'){ q.solution.push(L.para(lineInl(line))); return; }
    const an=detectAnswerLine(line); if(an){ sawAns=true; q._ans=an.rest; mode='ans'; return; }
    const os=detectOptionStart(line+' ');
    if(os&&(optKind===null||optKind===os.kind)){ const parts=splitOptionLine(line,os.kind)||[{letter:os.letter,star:os.star,text:line.slice(os.cut)}]; optKind=os.kind;
      parts.forEach(p=>{ const idx=(os.kind==='tf'?'abcd':'ABCD').indexOf(p.letter); q._opts[idx]={content:lineInl(p.text),star:p.star}; }); mode='opt'; q._last=parts[parts.length-1].letter; return; }
    if(mode==='opt'){ const idx=(optKind==='tf'?'abcd':'ABCD').indexOf(q._last); const o=q._opts[idx]; if(o) o.content=o.content.concat([{t:'br'}],lineInl(line)); return; }
    q.stem=q.stem.concat(q.stem.length?[{t:'br'}]:[],lineInl(line)); });
  finish(); out.forEach(b=>{ delete b._last; }); return out; }
Object.assign(L,{ detectQuestionStart:detectQuestionStart, detectPartStart:detectPartStart, detectOptionStart:detectOptionStart, detectAnswerLine:detectAnswerLine,
  splitOptionLine:splitOptionLine, parseInline:parseInline, mathify:mathify, parsePasted:parsePasted });
})(typeof window!=='undefined'?window:globalThis);
