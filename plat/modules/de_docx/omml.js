/* ===== Soạn đề – công thức MathML → OMML (công thức gốc của Word), F-C2 =====
   Hàm thuần, không dùng DOM (chạy được trong node: tests/t_soande_c.mjs). Mở ra window.DE_OMML:
   - parseXml(chuỗi) → cây {tag, at:{…}, kids:[…]} | {text}
   - mathmlToOmml(mathml) → '<m:oMath>…</m:oMath>' hoặc null khi gặp cấu trúc chưa hỗ trợ (bên gọi xuất ảnh, báo cáo).
   Đầu vào là MathML do MathJax.tex2mml sinh ra cho tập lệnh của F-A4. */
(function(G){
const O=G.DE_OMML=G.DE_OMML||{};
const ENT={lt:'<',gt:'>',amp:'&',quot:'"',apos:"'",nbsp:' '};
const dec=s=>s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi,(m,e)=>e[0]==='#'?String.fromCodePoint(e[1]==='x'||e[1]==='X'?parseInt(e.slice(2),16):parseInt(e.slice(1),10)):(ENT[e]!=null?ENT[e]:m));
/** Bộ đọc XML tối giản (đủ cho MathML của MathJax): thẻ, thuộc tính, chữ, thẻ tự đóng, bỏ chú thích và khai báo. */
function parseXml(src){ const root={tag:'#root',at:{},kids:[]}, st=[root]; const re=/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<(\/?)([A-Za-z_][\w:.-]*)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g; let m;
  while((m=re.exec(src))){ const top=st[st.length-1];
    if(m[1]!=null){ top.kids.push({text:m[1]}); continue; }
    if(m[6]!=null){ if(/\S/.test(m[6])) top.kids.push({text:dec(m[6])}); continue; }
    if(!m[3]) continue;
    const tag=m[3].replace(/^\w+:/,'');
    if(m[2]){ if(st.length>1&&st[st.length-1].tag===tag) st.pop(); else throw new Error('XML lệch thẻ </'+tag+'>'); continue; }
    const at={}; (m[4]||'').replace(/([\w:.-]+)\s*=\s*("([^"]*)"|'([^']*)')/g,(x,k,v,a,b)=>{ at[k]=dec(a!=null?a:b); return ''; });
    const n={tag:tag,at:at,kids:[]}; top.kids.push(n); if(!m[5]) st.push(n); }
  if(st.length!==1) throw new Error('XML chưa đóng thẻ <'+st[st.length-1].tag+'>'); return root; }
O.parseXml=parseXml;

class Unsupported extends Error{}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const MATHFONT='<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/></w:rPr>';
const t=s=>'<m:t'+(/^\s|\s$/.test(s)?' xml:space="preserve"':'')+'>'+esc(s)+'</m:t>';
/** một đoạn chạy công thức; sty: p (đứng), b (đậm), bi, i; scr: double-struck, script, fraktur; nor: chữ thường (mtext) */
function run(s,o){ o=o||{}; if(s==='') return ''; let pr='';
  if(o.nor) pr+='<m:nor/>'; if(o.scr) pr+='<m:scr m:val="'+o.scr+'"/>'; if(o.sty) pr+='<m:sty m:val="'+o.sty+'"/>';
  return '<m:r>'+(pr?'<m:rPr>'+pr+'</m:rPr>':'')+(o.nor?'<w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/></w:rPr>':MATHFONT)+t(s)+'</m:r>'; }
const els=n=>(n.kids||[]).filter(k=>k.tag);
const text=n=>n.text!=null?n.text:(n.kids||[]).map(text).join('');
const isMo=(n,s)=>n&&n.tag==='mo'&&(s==null||text(n).trim()===s);
const NARY='∫∬∭∮∯∰∑∏∐⋃⋂⋁⋀⨁⨂', INT='∫∬∭∮∯∰';
const FUNCS=/^(lim|max|min|sup|inf|limsup|liminf)$/;
const REL='=<>≤≥≠≈≡∼≃≅∝∈∉⊂⊃⊆⊇→⇒⇔⟹⟺,;';
/** mũi tên thuận nghịch của \\ce{… <=> …}: MathJax ghép từ hai nửa mũi tên ⇀ ↽ chồng lên nhau, coi là một kí hiệu ⇌ */
const vis=n=>n.text!=null?n.text:n.tag==='mphantom'?'':(n.kids||[]).map(vis).join('');
function reversible(n){ if(!n||n.tag!=='mrow') return false; const s=vis(n).replace(/[\s\u00A0\u2061-\u2064]/g,''); return s.indexOf('↽')>=0&&s.indexOf('⇀')>=0&&/^[↽⇀−\-]+$/.test(s); }
O.reversible=reversible;
/** bỏ lớp bọc không mang nghĩa (mstyle, mpadded, mrow có một con, TeXAtom) để nhận ra phần gốc là ∫, lim… */
function core(n){ while(n&&n.tag&&(n.tag==='mstyle'||n.tag==='mpadded'||n.tag==='mrow'||n.tag==='semantics')&&els(n).length===1) n=els(n)[0]; return n; }
const naryChr=n=>{ const c=core(n); if(c&&c.tag==='mo'){ const s=text(c).trim(); if(s.length===1&&NARY.indexOf(s)>=0) return s; } return null; };
const funcName=n=>{ const c=core(n); if(c&&(c.tag==='mo'||c.tag==='mi')){ const s=text(c).trim(); if(FUNCS.test(s)) return s; } return null; };
const isRel=n=>{ const c=core(n); return c&&c.tag==='mo'&&REL.indexOf(text(c).trim())>=0&&text(c).trim()!==''; };
const isFA=n=>isMo(n,'⁡');
const wrap=(tag,inner)=>'<m:'+tag+'>'+inner+'</m:'+tag+'>';
const E=inner=>wrap('e',inner);
/** Một dãy phần tử (hàng): xử lý ∫/∑ (nuốt phần tử sau tới dấu quan hệ), lim (nuốt một phần tử), hàm số với U+2061. */
function row(list){ let out=''; for(let i=0;i<list.length;i++){ const n=list[i];
    if(isFA(n)) continue;
    const nc=naryChr(n)||(n.tag&&/^(msub|msup|msubsup|munder|mover|munderover)$/.test(n.tag)&&naryChr(els(n)[0]));
    if(nc){ let j=i+1; while(j<list.length&&!isRel(list[j])) j++; out+=nary(n,list.slice(i+1,j)); i=j-1; continue; }
    if(n.tag==='munder'&&funcName(els(n)[0])){ const nx=[]; let j=i+1; while(j<list.length&&isFA(list[j])) j++; if(j<list.length&&!isRel(list[j])){ nx.push(list[j]); i=j; } out+=limFunc(n,nx); continue; }
    if(i+1<list.length&&isFA(list[i+1])){ let j=i+2; const nx=[]; if(j<list.length){ nx.push(list[j]); i=j; } else i=i+1; out+=wrap('func',wrap('fName',node(n,{fname:true}))+E(row(nx))); continue; }
    out+=node(n); }
  return out; }
function nary(n,body){ let chr, sub=null, sup=null, und=false;
  const k=els(n);
  if(naryChr(n)) chr=naryChr(n);
  else { chr=naryChr(k[0]); if(n.tag==='msub'||n.tag==='munder'){ sub=k[1]; und=n.tag==='munder'; } else if(n.tag==='msup'||n.tag==='mover'){ sup=k[1]; und=n.tag==='mover'; } else { sub=k[1]; sup=k[2]; und=n.tag==='munderover'; } }
  const loc=INT.indexOf(chr)>=0&&!und?'subSup':'undOvr';
  let pr='<m:chr m:val="'+chr+'"/><m:limLoc m:val="'+loc+'"/>'+(sub?'':'<m:subHide m:val="1"/>')+(sup?'':'<m:supHide m:val="1"/>');
  return '<m:nary><m:naryPr>'+pr+'</m:naryPr>'+wrap('sub',sub?node(sub):'')+wrap('sup',sup?node(sup):'')+E(row(body))+'</m:nary>'; }
function limFunc(n,body){ const k=els(n); return wrap('func',wrap('fName',wrap('limLow',E(run(funcName(k[0]),{sty:'p'}))+wrap('lim',node(k[1]))))+E(row(body))); }
/** mi: một chữ cái in nghiêng (mặc định của OMML), tên hàm nhiều chữ cái đứng; mathvariant */
function mi(n,fname){ const s=text(n), v=n.at.mathvariant; const o={};
  if(v==='normal') o.sty='p'; else if(v==='bold') o.sty='b'; else if(v==='bold-italic') o.sty='bi'; else if(v==='italic') o.sty='i';
  else if(v==='double-struck'){ o.scr='double-struck'; o.sty='p'; } else if(v==='script'){ o.scr='script'; o.sty='p'; } else if(v==='fraktur'){ o.scr='fraktur'; o.sty='p'; }
  else if(v) throw new Unsupported('mathvariant '+v);
  else if([...s].length>1||fname) o.sty='p';
  return run(s,o); }
function space(n){ const w=String(n.at.width||''); const m=/^(-?[\d.]+)em$/.exec(w); if(!m) return run(' '); const v=+m[1];
  if(v<=0) return ''; if(v<0.2) return run(' '); if(v<0.3) return run(' '); if(v<0.6) return run(' '); if(v<1.5) return run(' '); return run('  '); }
/** khung có ngoặc hai đầu: mrow( mo OPEN … mo CLOSE ) */
function fenced(n){ const k=els(n); if(k.length<2) return null; const a=k[0], b=k[k.length-1];
  const open=x=>x.tag==='mo'&&(x.at['data-mjx-texclass']==='OPEN'||x.at.fence==='true'&&x!==b), close=x=>x.tag==='mo'&&(x.at['data-mjx-texclass']==='CLOSE'||x.at.fence==='true');
  if(!(open(a)&&close(b))) return null; return {beg:text(a).trim(),end:text(b).trim(),inner:k.slice(1,-1)}; }
function dPr(beg,end){ return '<m:dPr><m:begChr m:val="'+esc(beg)+'"/><m:endChr m:val="'+esc(end)+'"/></m:dPr>'; }
function table(tb,mode){ const rows=els(tb).filter(r=>r.tag==='mtr'||r.tag==='mlabeledtr');
  if(mode==='eqArr') return wrap('eqArr',rows.map(r=>E(els(r).filter(c=>c.tag==='mtd').map(c=>row(els(c))).join(run(' ')))).join(''));
  const nc=Math.max(1,...rows.map(r=>els(r).filter(c=>c.tag==='mtd').length));
  return '<m:m><m:mPr><m:mcs><m:mc><m:mcPr><m:count m:val="'+nc+'"/><m:mcJc m:val="center"/></m:mcPr></m:mc></m:mcs></m:mPr>'+rows.map(r=>{ const c=els(r).filter(x=>x.tag==='mtd'); while(c.length<nc) c.push({tag:'mtd',at:{},kids:[]}); return wrap('mr',c.map(x=>E(row(els(x)))).join('')); }).join('')+'</m:m>'; }
function over(n){ const [base,acc]=els(n); const c=core(acc), s=c&&c.tag==='mo'?text(c).trim():null;
  if(s==='→'||s==='⃗'){ const single=core(base)&&core(base).tag==='mi'&&[...text(core(base))].length===1;
    if(c.at.stretchy==='false'||single) return '<m:acc><m:accPr><m:chr m:val="⃗"/></m:accPr>'+E(node(base))+'</m:acc>';
    return '<m:groupChr><m:groupChrPr><m:chr m:val="→"/><m:pos m:val="top"/><m:vertJc m:val="bot"/></m:groupChrPr>'+E(node(base))+'</m:groupChr>'; }
  if(s==='←') return '<m:groupChr><m:groupChrPr><m:chr m:val="←"/><m:pos m:val="top"/><m:vertJc m:val="bot"/></m:groupChrPr>'+E(node(base))+'</m:groupChr>';
  if(s==='^'||s==='ˆ'||s==='̂') return '<m:acc><m:accPr><m:chr m:val="̂"/></m:accPr>'+E(node(base))+'</m:acc>';
  if(s==='~'||s==='˜'||s==='̃') return '<m:acc><m:accPr><m:chr m:val="̃"/></m:accPr>'+E(node(base))+'</m:acc>';
  if(s==='˙'||s==='.'||s==='̇') return '<m:acc><m:accPr><m:chr m:val="̇"/></m:accPr>'+E(node(base))+'</m:acc>';
  if(s==='¨'||s==='̈') return '<m:acc><m:accPr><m:chr m:val="̈"/></m:accPr>'+E(node(base))+'</m:acc>';
  if(s==='―'||s==='¯'||s==='‾'||s==='_'||s==='–'||s==='—'||s==='̅') return '<m:bar><m:barPr><m:pos m:val="top"/></m:barPr>'+E(node(base))+'</m:bar>';
  return '<m:limUpp>'+E(node(base))+wrap('lim',node(acc))+'</m:limUpp>'; }
function under(n){ const [base,u]=els(n); const c=core(u), s=c&&c.tag==='mo'?text(c).trim():null;
  if(s==='_'||s==='―'||s==='¯'||s==='̲') return '<m:bar><m:barPr><m:pos m:val="bot"/></m:barPr>'+E(node(base))+'</m:bar>';
  if(funcName(base)) return limFunc(n,[]);
  return '<m:limLow>'+E(node(base))+wrap('lim',node(u))+'</m:limLow>'; }
function node(n,o){ o=o||{}; if(n.text!=null) return run(n.text); if(reversible(n)) return run('⇌');
  const k=els(n);
  switch(n.tag){
    case 'math': case 'mrow': case 'mstyle': case 'mpadded': case 'mtd': {
      if(n.tag==='mrow'){ const f=fenced(n); if(f){ const one=f.inner.length===1?core(f.inner[0]):null;
        if(one&&one.tag==='mtable'){ if(f.beg==='{'&&f.end==='') return '<m:d>'+dPr('{','')+E(table(one,'eqArr'))+'</m:d>'; return '<m:d>'+dPr(f.beg,f.end)+E(table(one,'m'))+'</m:d>'; }
        return '<m:d>'+dPr(f.beg,f.end)+E(row(f.inner))+'</m:d>'; } }
      if(o.fname&&k.length===1) return node(k[0],o);
      return row(k); }
    case 'semantics': return k.length?node(k[0]):'';
    case 'annotation': case 'annotation-xml': case 'mphantom': case 'none': case 'mprescripts': return '';
    case 'mi': return mi(n,o.fname);
    case 'mn': return run(text(n));
    case 'mo': { const s=text(n); if(s==='⁡'||s==='⁢'||s==='⁣') return ''; return run(s); }
    case 'mtext': case 'ms': return run(text(n),{nor:true});
    case 'mspace': return space(n);
    case 'mfrac': { if(k.length!==2) throw new Unsupported('mfrac'); const lin=n.at.linethickness; const pr=lin==='0'||lin==='0px'||lin==='0em'?'<m:fPr><m:type m:val="noBar"/></m:fPr>':''; return '<m:f>'+pr+wrap('num',node(k[0]))+wrap('den',node(k[1]))+'</m:f>'; }
    case 'msqrt': return '<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/>'+E(row(k))+'</m:rad>';
    case 'mroot': if(k.length!==2) throw new Unsupported('mroot'); return '<m:rad>'+wrap('deg',node(k[1]))+E(node(k[0]))+'</m:rad>';
    case 'msup': if(k.length!==2) throw new Unsupported('msup'); return '<m:sSup>'+E(node(k[0],o))+wrap('sup',node(k[1]))+'</m:sSup>';
    case 'msub': if(k.length!==2) throw new Unsupported('msub'); return '<m:sSub>'+E(node(k[0],o))+wrap('sub',node(k[1]))+'</m:sSub>';
    case 'msubsup': if(k.length!==3) throw new Unsupported('msubsup'); return '<m:sSubSup>'+E(node(k[0],o))+wrap('sub',node(k[1]))+wrap('sup',node(k[2]))+'</m:sSubSup>';
    case 'mover': if(k.length!==2) throw new Unsupported('mover'); return over(n);
    case 'munder': if(k.length!==2) throw new Unsupported('munder'); return under(n);
    case 'munderover': if(k.length!==3) throw new Unsupported('munderover'); return '<m:limUpp>'+E('<m:limLow>'+E(node(k[0]))+wrap('lim',node(k[1]))+'</m:limLow>')+wrap('lim',node(k[2]))+'</m:limUpp>';
    case 'mtable': return table(n,'m');
    case 'mfenced': { const beg=n.at.open!=null?n.at.open:'(', end=n.at.close!=null?n.at.close:')'; return '<m:d>'+dPr(beg,end)+k.map(x=>E(node(x))).join('')+'</m:d>'; }
    case 'menclose': if((n.at.notation||'box')==='box') return '<m:borderBox>'+E(row(k))+'</m:borderBox>'; throw new Unsupported('menclose '+n.at.notation);
    default: throw new Unsupported(n.tag); } }
/** MathML (chuỗi) → '<m:oMath>…</m:oMath>'; null nếu có cấu trúc chưa hỗ trợ hoặc MathML hỏng. */
function mathmlToOmml(mathml){ try{ const r=parseXml(String(mathml||'')), m=els(r).find(x=>x.tag==='math'); if(!m) return null;
    if(els(m).some(x=>x.tag==='merror')||JSON.stringify(m).indexOf('"merror"')>=0) return null;
    const body=node(m); return '<m:oMath>'+body+'</m:oMath>'; }
  catch(e){ return null; } }
O.mathmlToOmml=mathmlToOmml;
/** Các thẻ m:* được dùng (để kiểm thử lược đồ). */
O.TAGS=['oMath','oMathPara','r','rPr','t','nor','scr','sty','f','fPr','type','num','den','rad','radPr','degHide','deg','e','sSup','sSub','sSubSup','sup','sub','nary','naryPr','chr','limLoc','subHide','supHide','func','fName','limLow','limUpp','lim','acc','accPr','groupChr','groupChrPr','pos','vertJc','bar','barPr','d','dPr','begChr','endChr','eqArr','m','mPr','mcs','mc','mcPr','count','mcJc','mr','borderBox'];
})(typeof window!=='undefined'?window:globalThis);
