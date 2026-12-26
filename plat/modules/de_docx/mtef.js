/* ===== Soạn đề – công thức MathML → MathType (F-C5) =====
   Hàm thuần, không dùng DOM (chạy được trong node: tests/t_soande_mt.mjs). Mở ra window.DE_MTEF:
   - mathmlToMtef(mathml, {pt, display}) → Uint8Array (MTEF bản 5, định dạng lưu công thức của MathType) hoặc null khi gặp cấu trúc
     chưa hỗ trợ (bên gọi giữ công thức ở dạng Equation của Word).
   - oleObject(mtef) → Uint8Array: tệp nhúng OLE "Equation.DSMT4" (kho OLE Compound File gồm các luồng Equation Native, CompObj, Ole, ObjInfo).
   Cách ghi đối chiếu với tài liệu MTEF 5 của Design Science và tệp do MathType 6 tạo (bộ mẫu của gem mathtype, giấy phép MIT). Mã phông Symbol, MT Extra
   chỉ dùng vị trí đã đối chiếu được; kí tự ngoài bảng thì trả null chứ không đoán. */
(function(G){
const M=G.DE_MTEF=G.DE_MTEF||{};
const px=s=>G.DE_OMML.parseXml(s);
class Unsupported extends Error{}
const els=n=>(n.kids||[]).filter(k=>k.tag);
const text=n=>n.text!=null?n.text:(n.kids||[]).map(text).join('');

/* ---------- bảng kí tự ---------- */
/* kiểu chữ (typeface) của MathType */
const TX=1, FN=2, VR=3, GL=4, GU=5, SY=6, VE=7, NU=8, MX=11, EX=22, SP=24;
/* phông Symbol: mã Unicode → vị trí */
const SYM={};
('∀22 ∃24 ∋27 ∗2a +2b −2d <3c =3d >3e ≅40 ∴5c ⊥5e ∼7e ′a2 ≤a3 ∞a5 ↔ab ←ac ↑ad →ae ↓af °b0 ±b1 ″b2 ≥b3 ×b4 ∝b5 ∂b6 ÷b8 ≠b9 ≡ba ≈bb ⊗c4 ⊕c5 ∅c6 ⊃c9 ⊇ca ⊄cb ⊂cc ⊆cd ∈ce ∉cf ∠d0 ∇d1 ⋅d7 ¬d8 ∧d9 ∨da '+
 '⇔db ⇐dc ⇑dd ⇒de ⇓df ◊e0 ∑e5 ∏d5 ∫f2').split(' ').forEach(x=>{ SYM[[...x][0]]=parseInt([...x].slice(1).join(''),16); });
const GRL={}; 'α61 β62 χ63 δ64 ε65 ϕ66 γ67 η68 ι69 φ6a κ6b λ6c μ6d ν6e ο6f π70 θ71 ρ72 σ73 τ74 υ75 ϖ76 ω77 ξ78 ψ79 ζ7a ϑ4a ς56'.split(' ').forEach(x=>{ GRL[x[0]]=parseInt(x.slice(1),16); });
const GRU={}; 'Α41 Β42 Χ43 Δ44 Ε45 Φ46 Γ47 Η48 Ι49 Κ4b Λ4c Μ4d Ν4e Ο4f Π50 Θ51 Ρ52 Σ53 Τ54 Υ55 Ω57 Ξ58 Ψ59 Ζ5a'.split(' ').forEach(x=>{ GRU[x[0]]=parseInt(x.slice(1),16); });
/* phông MT Extra */
const MTX={}; '∩49 ∪55 …4b ⋯4c ⋮4d ⋰4e ⋱4f ∥50 ∵51 ∡52 ∢53 △56 □57 ▱59 ≪3d ≫3f ≃3b ↗5a ↘5d ↙5b ↖5e ↦61 ↕62 ⇕63 ○64 ⊙65 ℏ68 ℓ6c ∓6d ∘6f ≺70 ≻66 ⇄80 ⇌83 ⇀86 ↽87 ℝa1 ℤa2 ℂa3 ℚa4 ℕa5'.split(' ').forEach(x=>{ MTX[x[0]]=parseInt(x.slice(1),16); });
/* các cách viết khác của cùng một kí hiệu */
const SAME={'-':'−','*':'∗','·':'⋅','∙':'⋅','⟂':'⊥','⟶':'→','⟵':'←','⟷':'↔','⟹':'⇒','⟸':'⇐','⟺':'⇔','⩽':'≤','⩾':'≥','≦':'≤','≧':'≥','∣':'|','∖':'\\','∆':'Δ','Ω':'Ω','µ':'μ','ϵ':'ε','∶':':','⋃':'∪','⋂':'∩','⋀':'∧','⋁':'∨','▵':'△','⋄':'◊','♢':'◊','∼':'∼','~':'∼','′':'′','ˊ':'′'};
const DS={R:'ℝ',Z:'ℤ',C:'ℂ',Q:'ℚ',N:'ℕ'};
const PUNCT="()[]{}.,;:!?|/\\'%&#@$\"";

/* ---------- ghi bản ghi ---------- */
const ch=(face,c,pos,opt)=>{ const u=c.charCodeAt(0), o=(opt||0)|(pos!=null?4:0); return [2,o,face+128,u&255,u>>8].concat(pos!=null?[pos]:[]); };
const NUL=[1,1];
/** trạng thái ghi: b – byte, sz – cỡ chữ đang đặt (0 đủ cỡ, 1 chỉ số, 2 chỉ số của chỉ số, 's' kí hiệu lớn) */
function W(){ this.b=[]; this.sz=0; }
W.prototype={ put(a){ for(let i=0;i<a.length;i++) this.b.push(a[i]); return this; },
  size(l){ if(this.sz!==l){ this.b.push(l==='s'?13:l==='s1'?14:[10,11,12][l]); this.sz=l; } return this; },
  line(l,fn){ this.size(l); this.put([1,0]); fn(); this.put([0]); return this; },
  tmpl(l,sel,vari,fn){ this.size(l); this.put([3,0,sel,vari,0]); fn(); this.put([0]); return this; } };
const sub=l=>Math.min(2,l+1);

/* ---------- đọc MathML ---------- */
const BOC={mstyle:1,mpadded:1,mrow:1,semantics:1,TeXAtom:1};
function core(n){ while(n&&n.tag&&BOC[n.tag]&&els(n).length===1) n=els(n)[0]; return n; }
/** con có nghĩa của một nút: bỏ phần ẩn (mphantom), trải phẳng lớp bọc */
function flat(list){ const out=[]; list.forEach(n=>{ if(!n.tag){ if(n.text&&n.text.trim()) out.push(n); return; }
  if(n.tag==='mphantom'||n.tag==='annotation'||n.tag==='annotation-xml'||n.tag==='none'||n.tag==='mprescripts') return;
  if((n.tag==='mstyle'||n.tag==='mpadded'||n.tag==='semantics')||(n.tag==='mrow'&&!fence(n)&&!G.DE_OMML.reversible(n))) { flat(els(n)).forEach(x=>out.push(x)); return; } out.push(n); }); return out; }
/** khung có ngoặc hai đầu */
function fence(n){ if(n.tag!=='mrow') return null; const k=els(n); if(k.length<2) return null; const mo=(x,c)=>{ const y=core(x); return y&&y.tag==='mo'&&(x.at['data-mjx-texclass']===c||y.at['data-mjx-texclass']===c)?text(y).trim():null; };
  const a=mo(k[0],'OPEN'), b=mo(k[k.length-1],'CLOSE'); if(a==null||b==null) return null; return {beg:a,end:b,inner:k.slice(1,-1)}; }
const moCh=n=>{ const c=core(n); return c&&c.tag==='mo'?text(c).trim():null; };
const NARY='∫∬∭∮∑∏∐⋃⋂', FUNCS=/^(lim|max|min|sup|inf|lim sup|lim inf)$/, REL='=<>≤≥≠≈≡∼≃≅∝∈∉⊂⊃⊆⊇→⇒⇔⟹⟺,;';
const naryOf=n=>{ const s=moCh(n); return s&&s.length===1&&NARY.indexOf(s)>=0?s:null; };
const isRel=n=>{ const s=moCh(n); return !!s&&REL.indexOf(s)>=0; };
const SCR=/^(msub|msup|msubsup|munder|mover|munderover)$/;

function conv(w,mathNode){
  /** một kí tự toán học */
  function sym(c,l,o){ o=o||{}; c=SAME[c]||c; w.size(l);
    if(SYM[c]!=null) return w.put(ch(SY,c,SYM[c],o.opt)); if(GRL[c]!=null) return w.put(ch(GL,c,GRL[c],o.opt)); if(GRU[c]!=null) return w.put(ch(GU,c,GRU[c],o.opt)); if(MTX[c]!=null) return w.put(ch(MX,c,MTX[c],o.opt));
    if(/[0-9]/.test(c)) return w.put(ch(NU,c,null,o.opt)); if(PUNCT.indexOf(c)>=0) return w.put(ch(FN,c,null,o.opt));
    if(/[A-Za-z]/.test(c)) return w.put(ch(o.face||VR,c,null,o.opt));
    if(c.length===1&&/[\u00A0-\u024F\u1E00-\u1EFF\u2013\u2014\u2018\u2019\u201C\u201D\u2026\u0300-\u036F]/.test(c)) return w.put(ch(TX,c,null,o.opt));
    throw new Unsupported('kí tự '+c); }
  function txt(s,l){ w.size(l); [...s].forEach(c=>{ if(/\s/.test(c)) w.put(ch(TX,'\u00A0')); else if(/[!-~]/.test(c)||(c.length===1&&/[\u00A0-\u024F\u1E00-\u1EFF\u2010-\u203A\u0300-\u036F]/.test(c))) w.put(ch(TX,c)); else sym(c,l); }); }
  function mi(n,l,opt){ const s=[...text(n).trim()], v=n.at.mathvariant; if(!s.length) return;
    if(v==='double-struck'){ if(s.length===1&&DS[s[0]]) return sym(DS[s[0]],l,{opt:opt}); throw new Unsupported('double-struck'); }
    if(v&&v!=='normal'&&v!=='bold'&&v!=='italic'&&v!=='bold-italic') throw new Unsupported('mathvariant '+v);
    const face=v==='bold'||v==='bold-italic'?VE:v==='normal'||s.length>1?FN:VR;
    s.forEach((c,i)=>{ if(/\s/.test(c)){ w.size(l).put(ch(SP,'\uEF02')); return; } sym(c,l,{face:face,opt:(opt||0)|(s.length>1&&i===0&&!opt?2:0)}); }); }
  function space(n,l){ const m=/^(-?[\d.]+)em$/.exec(String(n.at.width||'')); if(!m) return; const v=+m[1]; if(v<=0.05) return; w.size(l);
    if(v<0.25) w.put(ch(SP,'\uEF02')); else if(v<0.45) w.put(ch(SP,'\uEF04')); else if(v<0.8) w.put(ch(SP,'\uEF04')).put(ch(SP,'\uEF04')); else for(let i=0;i<Math.min(4,Math.round(v));i++) w.put(ch(SP,'\uEF05')); }
  /** hàng phần tử: ∫, ∑ nhận phần đứng sau (tới dấu quan hệ) làm biểu thức của nó, như công cụ Equation */
  function row(list,l){ list=flat(list); for(let i=0;i<list.length;i++){ const n=list[i]; const nc=naryOf(n)||(SCR.test(n.tag||'')&&naryOf(els(n)[0]));
      if(nc){ let j=i+1; while(j<list.length&&!isRel(list[j])) j++; nary(n,list.slice(i+1,j),l); i=j-1; continue; } node(n,l); } }
  const slot=(k,l)=>w.line(l,()=>row([].concat(k),l));
  function nary(n,body,l){ let c=naryOf(n), lo=null, up=null, und=false; if(!c){ const k=els(n); c=naryOf(k[0]); und=/^(munder|mover|munderover)$/.test(n.tag); if(n.tag==='msub'||n.tag==='munder') lo=k[1]; else if(n.tag==='msup'||n.tag==='mover') up=k[1]; else { lo=k[1]; up=k[2]; } }
    const INTG={'∫':1,'∬':2,'∭':3,'∮':5}; let sel, v=(lo?0x10:0)|(up?0x20:0); if(INTG[c]){ sel=15; v|=INTG[c]|(und?0x40:0); } else { sel={'∑':16,'∏':17,'∐':18,'⋃':19,'⋂':20}[c]; v|=und||(!lo&&!up)?0x40:0; }
    w.tmpl(l,sel,v,()=>{ slot(body,l); const s=sub(l); if(lo) slot(lo,s); else w.size(s).put(NUL); if(up) slot(up,s); else w.put(NUL); w.size(l?'s1':'s');
      if(c==='∮') w.put(ch(MX,'\uEE11',0xd1)); if(INTG[c]) for(let i=0;i<(INTG[c]&3);i++) w.put(ch(SY,'∫',0xf2)); else if(c==='∐') w.put(ch(MX,'∐',0x43)); else if(c==='⋃') w.put(ch(MX,'∪',0x55)); else if(c==='⋂') w.put(ch(MX,'∩',0x49)); else w.put(ch(SY,c,SYM[c])); }); }
  function script(lo,up,l){ const s=sub(l), sel=lo&&up?29:lo?27:28; w.tmpl(l,sel,0,()=>{ if(lo) slot(lo,s); else w.size(s).put(NUL); if(up) slot(up,s); else w.put(NUL); }); }
  /** một chữ cái đứng riêng thì dấu phẩy trên, dấu chấm trên đặt thẳng vào chữ (EMBELL) như MathType */
  const one=n=>{ const f=flat([n]); return f.length===1&&f[0].tag==='mi'&&[...text(f[0]).trim()].length===1&&!/double|script|frak/.test(f[0].at.mathvariant||'')?f[0]:null; };
  function embell(n,l,codes){ mi(n,l,1); codes.forEach(c=>w.put([6,0,c])); w.put([0]); }
  const PRIME={'′':[5],'″':[6],'‴':[18],"'":[5]};
  function sup(b,u,l){ const f=flat([u]), p=f.length===1&&f[0].tag==='mo'?PRIME[text(f[0]).trim()]:null, o=p&&one(b); if(o) return embell(o,l,p); node(b,l); if(f.length===1&&f[0].tag==='mo'&&text(f[0]).trim()==='∘') return sym('°',l); script(null,u,l); }
  const LF={'(':[1,'('],'{':[2,'{'],'[':[3,'['],'|':[4,'\uEC07'],'∣':[4,'\uEC07'],'‖':[5,'\uEC09'],'∥':[5,'\uEC09'],'⟨':[0,'\u2329'],'⌊':[6,'\uF8F0'],'⌈':[7,'\uF8EE']};
  const RT={')':[1,')'],'}':[2,'}'],']':[3,']'],'|':[4,'\uEC08'],'∣':[4,'\uEC08'],'‖':[5,'\uEC0A'],'∥':[5,'\uEC0A'],'⟩':[0,'\u232A'],'⌋':[6,'\uF8FB'],'⌉':[7,'\uF8F9']};
  const INTV={'[)':0x12,'(]':0x30,'[[':0x22,']]':0x33,'][':0x23};
  function fenced(f,l){ const a=f.beg, b=f.end, x=k=>w.put(ch(EX,k)), body=()=>w.line(l,()=>{ const one1=f.inner.length===1?core(f.inner[0]):null; if(one1&&one1.tag==='mtable') table(one1,l,a==='{'&&!b); else if(one1&&one1.tag==='mfrac'&&/^0/.test(one1.at.linethickness||'')) binom(one1,l); else row(f.inner,l); });
    if(!a&&!b) return row(f.inner,l);
    if(INTV[a+b]!=null) return w.tmpl(l,9,INTV[a+b],()=>{ body(); x(a); x(b); });
    if(a&&!LF[a]||b&&!RT[b]) throw new Unsupported('ngoặc '+a+b);
    if(a&&b&&LF[a][0]===RT[b][0]) return w.tmpl(l,LF[a][0],3,()=>{ body(); x(LF[a][1]); x(RT[b][1]); });
    if(a&&!b) return w.tmpl(l,LF[a][0],1,()=>{ body(); x(LF[a][1]); });
    if(b&&!a) return w.tmpl(l,RT[b][0],2,()=>{ body(); x(RT[b][1]); });
    w.tmpl(l,LF[a][0],1,()=>{ w.line(l,()=>fenced({beg:'',end:b,inner:f.inner},l)); x(LF[a][1]); }); }
  function binom(n,l){ const k=els(n); w.size(l).put([4,0,2,1]); k.forEach(x=>slot(x,l)); w.put([0]); }
  function table(t,l,cases){ const rows=els(t).filter(r=>r.tag==='mtr'||r.tag==='mlabeledtr').map(r=>els(r).filter(c=>c.tag==='mtd')), nc=Math.max(1,...rows.map(r=>r.length)), al=String(t.at.columnalign||'center').trim().split(/\s+/);
    if(!rows.length) return; const gop=nc>1&&al[0]==='right'&&/^0em/.test(t.at.columnspacing||'');
    if(gop||(nc===1&&(cases||al[0]!=='center'))){ w.size(l).put([4,0,gop?4:al[0]==='right'?3:1,1]); rows.forEach(r=>w.line(l,()=>row([].concat(...r.map(els)),l))); w.put([0]); return; }
    if(rows.length>30||nc>30) throw new Unsupported('bảng lớn');
    /* đường kẻ: 2 bit cho mỗi khe, gồm hai mép ngoài */
    const bits=(n,s)=>{ const a=String(s||'').trim().split(/\s+/).filter(Boolean), v=[0]; for(let i=0;i<n-1;i++){ const x=a.length?a[Math.min(i,a.length-1)]:'none'; v.push(x==='solid'?1:x==='dashed'?2:0); } v.push(0); const o=[]; for(let i=0;i<v.length;i+=4) o.push(v.slice(i,i+4).reduce((m,x,j)=>m|x<<(2*j),0)); return o; };
    w.size(l).put([5,0,1,al[0]==='left'?1:al[0]==='right'?3:2,1,rows.length,nc]).put(bits(rows.length,t.at.rowlines)).put(bits(nc,t.at.columnlines));
    rows.forEach(r=>{ for(let j=0;j<nc;j++) if(r[j]) slot(els(r[j]),l); else w.size(l).put([1,0,0]); }); w.put([0]); }
  const ARR={'→':0x20,'⟶':0x20,'←':0x10,'⟵':0x10};
  function arrow(c,lo,up,l){ const s=sub(l); w.tmpl(l,14,ARR[c]|(up?4:0)|(lo?8:0),()=>{ if(up) slot(up,s); else w.size(s).put(NUL); if(lo) slot(lo,s); else w.put(NUL); w.size(l).put(ch(EX,SAME[c]||c)); }); }
  function limit(base,lo,up,l){ const s=sub(l); w.tmpl(l,23,(lo?0x10:0)|(up?0x20:0),()=>{ slot(base,l); if(lo) slot(lo,s); else w.size(s).put(NUL); if(up) slot(up,s); else w.put(NUL); }); }
  function over(n,l){ const [b,a]=els(n), s=moCh(a), ar=moCh(b); if(ar&&ARR[ar]) return arrow(ar,null,a,l);
    const t=(sel,v,c)=>w.tmpl(l,sel,v,()=>{ slot(b,l); if(c) w.put(ch(EX,c)); });
    if(s==='→'||s==='⃗'||s==='⟶') return t(31,2,'\u20D7'); if(s==='←') return t(31,1,'\u20D6'); if(s==='↔') return t(31,3,'\u20E1');
    if(s==='^'||s==='ˆ'||s==='̂') return t(33,0,'\u0302'); if(s==='~'||s==='˜'||s==='̃') return t(32,0,'\u0303'); if(s==='⌢'||s==='⏜') return t(34,0,'\u2322');
    if(s!=null&&'―¯‾_–—̅'.indexOf(s)>=0&&s) return t(13,0,null);
    const o=one(b); if(o&&(s==='˙'||s==='.'||s==='̇')) return embell(o,l,[2]); if(o&&(s==='¨'||s==='̈')) return embell(o,l,[3]);
    if(a.at&&(a.at.accent==='true'||(core(a).at||{}).accent==='true')) throw new Unsupported('dấu '+s);
    if(s==='⏞') throw new Unsupported('ngoặc ngang'); limit(b,null,a,l); }
  function under(n,l){ const [b,u]=els(n), s=moCh(u), ar=moCh(b); if(ar&&ARR[ar]) return arrow(ar,u,null,l);
    if(s!=null&&s&&'―¯_̲'.indexOf(s)>=0) return w.tmpl(l,12,0,()=>slot(b,l)); if(s==='⏟') throw new Unsupported('ngoặc ngang'); limit(b,u,null,l); }
  function node(n,l){ if(n.text!=null) return txt(n.text,l); const k=els(n), need=c=>{ if(k.length!==c) throw new Unsupported(n.tag); };
    if(n.tag==='mrow'&&G.DE_OMML.reversible(n)) return sym('⇌',l);
    switch(n.tag){
      case 'math': case 'mstyle': case 'mpadded': case 'mtd': case 'semantics': return row(k,l);
      case 'mrow': { const f=fence(n); return f?fenced(f,l):row(k,l); }
      case 'mi': return mi(n,l);
      case 'mn': return [...text(n).trim()].forEach(c=>sym(c,l));
      case 'mo': { const s=text(n).trim(); if(!s||/^[\u2061-\u2064]$/.test(s)) return; if(PRIME[s]) return [...(s==='″'?'′′':s==='‴'?'′′′':'′')].forEach(c=>sym(c,l)); if([...s].length>1) return [...s].forEach((c,i)=>sym(c,l,{face:FN,opt:i?0:2})); return sym(s,l,{face:FN}); }
      case 'mtext': case 'ms': return txt(text(n),l);
      case 'mspace': return space(n,l);
      case 'mfrac': need(2); if(/^0/.test(n.at.linethickness||'')) return binom(n,l); return w.tmpl(l,11,n.at.bevelled==='true'?2:0,()=>{ slot(k[0],l); slot(k[1],l); });
      case 'msqrt': return w.tmpl(l,10,0,()=>{ slot(k,l); w.size(sub(l)).put(NUL); });
      case 'mroot': need(2); return w.tmpl(l,10,1,()=>{ slot(k[0],l); slot(k[1],sub(l)); });
      case 'msup': need(2); return sup(k[0],k[1],l);
      case 'msub': need(2); node(k[0],l); return script(k[1],null,l);
      case 'msubsup': need(3); node(k[0],l); return script(k[1],k[2],l);
      case 'mover': need(2); return over(n,l);
      case 'munder': need(2); return under(n,l);
      case 'munderover': { need(3); const ar=moCh(k[0]); return ar&&ARR[ar]?arrow(ar,k[1],k[2],l):limit(k[0],k[1],k[2],l); }
      case 'mtable': return table(n,l,false);
      case 'mphantom': case 'annotation': case 'annotation-xml': case 'none': return;
      case 'menclose': { const t=(n.at.notation||'').trim(); if(t==='box') return w.tmpl(l,37,0x1e,()=>slot(k,l)); if(t==='updiagonalstrike') return w.tmpl(l,36,2,()=>slot(k,l)); if(t==='downdiagonalstrike') return w.tmpl(l,36,4,()=>slot(k,l)); throw new Unsupported('menclose '+t); }
      default: throw new Unsupported(n.tag); } }
  w.put([1,0]); row(els(mathNode),0); w.put([0,0]); }

/* ---------- phần đầu MTEF: phông, cỡ chữ (giống tệp MathType trên Windows tạo) ---------- */
const hex=s=>{ const a=[]; for(let i=0;i<s.length;i+=2) a.push(parseInt(s.substr(i,2),16)); return a; }, asc=s=>[...s].map(c=>c.charCodeAt(0)).concat(0);
function header(pt,display){ const p=String(Math.max(10,Math.min(72,Math.round(pt||12))));
  return [5,1,0,6,9].concat(asc('DSMT6'),[display?0:1],[0x13],asc('WinAllBasicCodePages'),[0x11,5],asc('Times New Roman'),[0x11,3],asc('Symbol'),[0x11,5],asc('Courier New'),[0x11,4],asc('MT Extra'),
    /* EQN_PREFS: cỡ đầy đủ (điểm), chỉ số 58 %, chỉ số của chỉ số 42 %, kí hiệu lớn 150 %…; khoảng cách; 12 kiểu chữ */
    [0x12,0,8],hex('2'+p[0]+p[1]+'f'),hex('458f442f4150f4100f475f4150f21f1e4150f4150f4100f445f425f48f425f4100f4100f435f4100f48f45f42a5f48f48f4100f4100f40f48f417f48f4100f412a5f445f45f45f45f45f410f'),
    hex('0c0100010001020202020002000101010003000100040000')); }
function mathmlToMtef(mathml,o){ o=o||{}; try{ const m=els(px(String(mathml||''))).find(x=>x.tag==='math'); if(!m||JSON.stringify(m).indexOf('"merror"')>=0) return null; const w=new W(); w.put([10]); conv(w,m); return Uint8Array.from(header(o.pt,o.display).concat(w.b)); }
  catch(e){ if(e instanceof Unsupported||/XML/.test(e.message)) return null; throw e; } }

/* ---------- kho OLE (Compound File Binary, bản 3, cung 512 byte) ---------- */
function compound(streams,clsid){ const SS=512, MS=64, END=0xFFFFFFFE, FREE=0xFFFFFFFF, FATS=0xFFFFFFFD; const secs=[], fat=[];
  const chain=data=>{ const n=Math.ceil(data.length/SS), st=secs.length; if(!n) return END; for(let i=0;i<n;i++){ const s=new Uint8Array(SS); s.set(data.subarray(i*SS,(i+1)*SS)); secs.push(s); fat.push(i===n-1?END:st+i+1); } return st; };
  /* luồng nhỏ hơn 4096 byte nằm trong kho nhỏ (mini stream) */
  const mini=[], mfat=[]; const place=streams.map(s=>{ if(s.data.length>=4096) return {s:s,start:chain(s.data)}; const n=Math.max(1,Math.ceil(s.data.length/MS)), st=mfat.length; for(let i=0;i<n;i++){ const b=new Uint8Array(MS); b.set(s.data.subarray(i*MS,(i+1)*MS)); mini.push(b); mfat.push(i===n-1?END:st+i+1); } return {s:s,start:st}; });
  const join=a=>{ const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0)); let p=0; a.forEach(x=>{ o.set(x,p); p+=x.length; }); return o; };
  const u32s=(a,pad)=>{ const n=Math.ceil(a.length*4/SS)*SS||0, o=new Uint8Array(n), dv=new DataView(o.buffer); for(let i=0;i<n/4;i++) dv.setUint32(i*4,i<a.length?a[i]:pad,true); return o; };
  const miniData=join(mini), miniStart=mini.length?chain(miniData):END, mfStart=mfat.length?chain(u32s(mfat,FREE)):END, mfN=Math.ceil(mfat.length*4/SS);
  /* thư mục: cây đỏ đen cân bằng, sắp theo độ dài tên rồi theo chữ */
  const ord=place.map((p,i)=>i).sort((a,b)=>{ const x=place[a].s.name, y=place[b].s.name; return x.length-y.length||(x.toUpperCase()<y.toUpperCase()?-1:1); });
  const ent=place.map(p=>({name:p.s.name,type:2,l:FREE,r:FREE,c:FREE,col:1,start:p.start,size:p.s.data.length}));
  const H=Math.floor(Math.log2(ord.length+1)); const tree=(a,b,d)=>{ if(a>b) return FREE; const m=(a+b)>>1, e=ent[ord[m]]; e.l=tree(a,m-1,d+1); e.r=tree(m+1,b,d+1); e.col=d>=H?0:1; return ord[m]+1; };
  const rootE={name:'Root Entry',type:5,l:FREE,r:FREE,c:tree(0,ord.length-1,0),col:1,start:miniStart,size:miniData.length,clsid:clsid};
  const all=[rootE].concat(ent); while(all.length%4) all.push(null); const dir=new Uint8Array(all.length*128), dv=new DataView(dir.buffer);
  all.forEach((e,i)=>{ const o=i*128; if(!e){ [68,72,76].forEach(k=>dv.setUint32(o+k,FREE,true)); return; } [...e.name].forEach((c,j)=>dv.setUint16(o+j*2,c.charCodeAt(0),true)); dv.setUint16(o+64,(e.name.length+1)*2,true); dir[o+66]=e.type; dir[o+67]=e.col; dv.setUint32(o+68,e.l,true); dv.setUint32(o+72,e.r,true); dv.setUint32(o+76,e.c,true); if(e.clsid) dir.set(e.clsid,o+80); dv.setUint32(o+116,e.start,true); dv.setUint32(o+120,e.size,true); });
  const dirStart=chain(dir); let nf=1; while(nf*128<secs.length+nf) nf++; const fatStart=secs.length; for(let i=0;i<nf;i++) fat.push(FATS); const fatB=u32s(fat,FREE);
  const h=new Uint8Array(SS), hv=new DataView(h.buffer); h.set([0xD0,0xCF,0x11,0xE0,0xA1,0xB1,0x1A,0xE1]); hv.setUint16(24,0x3E,true); hv.setUint16(26,3,true); hv.setUint16(28,0xFFFE,true); hv.setUint16(30,9,true); hv.setUint16(32,6,true); hv.setUint32(44,nf,true); hv.setUint32(48,dirStart,true); hv.setUint32(56,4096,true); hv.setUint32(60,mfStart,true); hv.setUint32(64,mfN,true); hv.setUint32(68,END,true); for(let i=0;i<109;i++) hv.setUint32(76+i*4,i<nf?fatStart+i:FREE,true);
  return join([h].concat(secs,[fatB])); }
const CLSID=[0x03,0xCE,0x02,0,0,0,0,0,0xC0,0,0,0,0,0,0,0x46]; /* {0002CE03-0000-0000-C000-000000000046}: Equation.DSMT4 */
function oleObject(mtef){ const eq=new Uint8Array(28+mtef.length), dv=new DataView(eq.buffer); dv.setUint16(0,28,true); dv.setUint32(2,0x20000,true); dv.setUint16(6,0xC1C6,true); dv.setUint32(8,mtef.length,true); eq.set(mtef,28);
  const S=(n,h)=>({name:n,data:Uint8Array.from(hex(h))});
  return compound([S('\u0001Ole','0100000208000000000000000000000000000000'),S('\u0001CompObj','0100feff030a0000ffffffff03ce020000000000c000000000000046160000004d6174685479706520362e30204571756174696f6e000c0000004d61746854797065204546000f0000004571756174696f6e2e44534d543400f439b271000000000000000000000000'),S('\u0003ObjInfo','000003000100'),{name:'Equation Native',data:eq}],CLSID); }
Object.assign(M,{ mathmlToMtef:mathmlToMtef, oleObject:oleObject, compound:compound });
})(typeof window!=='undefined'?window:globalThis);
