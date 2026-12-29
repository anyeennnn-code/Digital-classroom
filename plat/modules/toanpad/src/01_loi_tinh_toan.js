
(function(){
"use strict";
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const COL=['#2F6FE4','#D9482B','#1E9E6A','#9A4BD6'], AX='#7C8AA0';
/* tin nhắn chỉ nhận từ trang đã nhúng ToánPad (window.parent); mở riêng thì parent là chính nó – trang lạ không gửi lệnh được */
const fromHost=e=>!!e&&e.source===window.parent;
/* giao diện mới (toanpad.html#gdm, cờ PHS_FLAGS.giao_dien_moi): cách gõ số, cỡ hình, chỗ đặt tên điểm mới chỉ chạy khi GDM đúng; tắt cờ thì mọi thứ như cũ */
const GDM=typeof document!=='undefined'&&!!document.documentElement&&document.documentElement.classList.contains('gdm');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));   /* thoát cả nháy đơn: an toàn cả khi thuộc tính viết bằng nháy đơn */
function fmt(v,d){ if(typeof v!=='number'||!isFinite(v)) return '—'; let r=+v.toFixed(d==null?4:d); if(Object.is(r,-0)) r=0; return String(r).replace('.',',').replace('-','−'); }
const hasLib=n=>typeof window[n]!=='undefined';

/* ---------- Thẻ ---------- */
const INIT={}, inited={};
function show(id){
  $$('.tab').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.tab===id)));
  $$('.pane').forEach(p=>{p.hidden=p.id!=='pane-'+id});
  if(!inited[id]){ inited[id]=true; try{ INIT[id]&&INIT[id](); }catch(e){ console.error(e); } }
}
$$('.tab').forEach(b=>b.addEventListener('click',()=>show(b.dataset.tab)));

/* ---------- Tiện ích ---------- */
function prep(s){ return String(s).trim(); }
function pretty(t){ return String(t).replace(/>=/g,'≥').replace(/<=/g,'≤').replace(/\^2/g,'²').replace(/\^3/g,'³').replace(/\*/g,'·').replace(/-/g,'−'); }
function roots(g,a,b,tol){
  const n=1500,out=[]; let px=a,py=g(a);
  for(let i=1;i<=n;i++){
    const x=a+(b-a)*i/n, y=g(x);
    if(isFinite(py)&&isFinite(y)){
      if(py===0) out.push(px);
      else if(py*y<0){
        let lo=px,hi=x,fl=py,ok=true;
        for(let k=0;k<60;k++){ const m=(lo+hi)/2,fm=g(m); if(!isFinite(fm)){ok=false;break;} if(fl*fm<=0) hi=m; else {lo=m;fl=fm;} }
        const r=(lo+hi)/2; if(ok&&Math.abs(g(r))<(tol||1e-6)) out.push(r);
      }
    }
    px=x;py=y;
  }
  return out.length>40?[]:out;
}
/* ================= LÕI BIỂU THỨC (tự viết: phân tích, tính đúng, hiển thị) ================= */
function uerr(m){ const e=new Error(m); e.user=true; return e; }
const defs={v:{},f:{}};
let angDeg=false;
/* biến đang xét (ẩn của solve, biến của diff, integral, lim; x, y, t khi vẽ đồ thị): không thay bằng giá trị đã gán */
let freeKeep=null; const dval=n=>freeKeep&&freeKeep[n]?undefined:defs.v[n];
/* ---------- Phân số chính xác (BigInt) ---------- */
const babs=a=>a<0n?-a:a;
function bgcd(a,b){ a=babs(a); b=babs(b); while(b){ const t=a%b; a=b; b=t; } return a; }
function qm(n,d){ n=BigInt(n); d=d===undefined?1n:BigInt(d); if(d===0n) throw uerr('Phép chia cho 0.'); if(d<0n){ n=-n; d=-d; } const g=bgcd(n,d)||1n; return {n:n/g,d:d/g}; }
const isQ=v=>v!==null&&typeof v==='object'&&typeof v.n==='bigint';
const Q0=qm(0), Q1=qm(1), QM1=qm(-1);
const qadd=(a,b)=>qm(a.n*b.d+b.n*a.d,a.d*b.d), qsub=(a,b)=>qm(a.n*b.d-b.n*a.d,a.d*b.d), qmul=(a,b)=>qm(a.n*b.n,a.d*b.d);
const qdiv=(a,b)=>{ if(b.n===0n) throw uerr('Phép chia cho 0.'); return qm(a.n*b.d,a.d*b.n); };
const qneg=a=>({n:-a.n,d:a.d}), qsgn=a=>a.n>0n?1:a.n<0n?-1:0, qcmp=(a,b)=>qsgn(qsub(a,b)), qint=a=>a.d===1n, qabs=a=>({n:babs(a.n),d:a.d});
function qnum(a){ const s=a.n<0n?-1:1; let n=babs(a.n), d=a.d; const ln=n.toString().length, ld=d.toString().length;
  if(ln>290||ld>290){ const k=Math.max(ln,ld)-280, p=10n**BigInt(k); n/=p; d/=p; if(d===0n) return s*Infinity; } return s*Number(n)/Number(d); }
function qdec(str){ const se=str.split(/[eE]/); if(se.length===2){ const b=qdec(se[0]), k=BigInt(se[1]); if(babs(k)>400n) throw uerr('Số mũ quá lớn.'); return k>=0n?qmul(b,qm(10n**k)):qdiv(b,qm(10n**(-k))); } const m=str.split('.'); return m.length===1?qm(BigInt(str)):qm(BigInt(m[0]+m[1]),10n**BigInt(m[1].length)); }
function qpow(a,k){ if(k<0n){ if(a.n===0n) throw uerr('Phép chia cho 0.'); return qpow(qm(a.d,a.n),-k); } if(k>5000n||(a.n.toString().length+a.d.toString().length)*Number(k)>30000) throw uerr('Kết quả quá lớn để tính chính xác.'); return {n:a.n**k,d:a.d**k}; }
function iroot(n,k){ if(n<2n) return n; let lo=0n, hi=1n<<BigInt(Math.ceil(n.toString(2).length/Number(k))+1); while(lo<hi){ const m=(lo+hi+1n)>>1n; if(m**k<=n) lo=m; else hi=m-1n; } return lo; }
function qroot(a,k){ if(a.n<0n){ if(k%2n===0n) return null; const r=qroot(qneg(a),k); return r?qneg(r):null; } const rn=iroot(a.n,k), rd=iroot(a.d,k); return rn**k===a.n&&rd**k===a.d?{n:rn,d:rd}:null; }
function qfromFloat(x,maxD){ if(!isFinite(x)) return null; if(Number.isInteger(x)&&Math.abs(x)<1e15) return qm(BigInt(x));
  const s=x<0?-1:1; let v=Math.abs(x), h0=0,h1=1,k0=1,k1=0, t=v;
  for(let i=0;i<40;i++){ const a=Math.floor(t), h2=a*h1+h0, k2=a*k1+k0; if(k2>(maxD||1e6)) break; h0=h1;h1=h2;k0=k1;k1=k2; if(Math.abs(v-h1/k1)<1e-12*Math.max(1,v)) return qm(BigInt(s*h1),BigInt(k1)); const fr=t-a; if(fr<1e-13) break; t=1/fr; }
  return null; }
/* ---------- Nút cây ---------- */
const Nn=q=>({t:'n',q:q}), Ni=i=>({t:'n',q:qm(i)}), Nf=v=>({t:'f',v:v}), Nv=n=>({t:'v',n:n}), Nc=(n,a)=>({t:'c',n:n,a:a}), Nb=(op,l,r)=>({t:'b',op:op,l:l,r:r}), Ng=e=>({t:'neg',e:e}), Nl=a=>({t:'l',a:a}), Nr=(op,l,r)=>({t:'r',op:op,l:l,r:r});
const CONSTV={pi:Math.PI,e:Math.E,inf:Infinity};
/* ---------- Dấu phẩy thập phân ----------
   Chỉ ở giao diện mới. "2,5" là số thập phân khi: đứng ngoài mọi ngoặc; trong ngoặc có dấu ";" ngăn đối số; hoặc trong hàm chỉ có một đối số (sqrt(2,25)).
   Cũng là số thập phân: log(0,01) (cơ số 0 vô nghĩa), round(2,5), hàm tự đặt một biến f(0,5), vế của phương trình solve(1/x<0,01), phép tính trong ngoặc (0,5+1,5).
   Các trường hợp còn lại ([1,2,3], (1,2), max(1,5)) vẫn là dấu ngăn cách như trước; decAmb = true để nhắc người dùng. */
const DEC1=new Set('sqrt cbrt exp ln sin cos tan cot asin acos atan arcsin arccos arctan sinh cosh tanh abs approx tofrac floor ceil int frac todms factor simplify expand isprime sign lg tg cotg arctg arccot arccotg acot factorial'.split(' ')); let decAmb=false;
const decRel=/[<>=≤≥≠]/, DECSOLVE=/^(solve|zeros|nsolve|rewrite|exchange|getleft|getright)$/;
/* dấu phẩy sát hai chữ số ở vị trí i trong ngoặc s[a..b) của hàm fr.f: có phải dấu thập phân không */
function decOne(s,fr,a,b){ const body=s.slice(a,b), f=fr.f, tight=fr.c; if(/\d\.\d/.test(body)) return ()=>false;
  if(f==='log') return i=>/(^|[^\d.])0$/.test(s.slice(a,i)); if(f==='round') return ()=>true; if(fr.raw&&defs.f[fr.raw]&&defs.f[fr.raw].params.length===1) return ()=>true;
  if(DECSOLVE.test(f)) return i=>{ const l=s.slice(a,i).split(',').pop(), r=s.slice(i+1,b).split(',')[0]; return !(decRel.test(l)&&decRel.test(r)); };
  if(!f&&fr.par&&fr.n===tight.length&&/[\d)]\s*[-+*\/^×÷·−:]/.test(body)&&(tight.length>1||fr.op)) return ()=>true; return ()=>false; }
function decNorm(src){ const s=String(src); decAmb=false; if(s.indexOf(',')<0) return s; const out=s.split(''), st=[{f:'',c:[],semi:false,top:true}];
  const end=(fr,z)=>{ const tight=fr.c; if(!tight.length) return; const all=fr.top||fr.semi||DEC1.has(fr.f)||(fr.f==='invnormcdf'&&fr.n===1), one=all?null:decOne(s,fr,fr.a,z), yes=all?tight:tight.filter(one); if(yes.length<tight.length) decAmb=true; if(yes.length){ let last=-9; yes.forEach(i=>{ const run=/^\d+/.exec(s.slice(i+1))[0]; if(last===i) return; out[i]='.'; last=i+1+run.length; }); } };
  for(let i=0;i<s.length;i++){ const ch=s[i];
    if(ch==='('||ch==='['||ch==='{'){ const m=ch==='('?/([A-Za-z][A-Za-z0-9_]*)\s*$/.exec(s.slice(0,i)):null; st.push({f:m?m[1].toLowerCase():'',raw:m?m[1]:'',par:ch==='(',a:i+1,c:[],semi:false}); }
    else if(ch===')'||ch===']'||ch==='}'){ if(st.length>1) end(st.pop(),i); }
    else if(ch===';') st[st.length-1].semi=true;
    else if(ch===','&&(st[st.length-1].n=(st[st.length-1].n||0)+1)&&/\d/.test(s[i+1]||'')&&/(^|[^A-Za-z0-9_.])\d+$/.test(s.slice(0,i))) st[st.length-1].c.push(i); }
  while(st.length) end(st.pop(),s.length); return out.join(''); }
/* ---------- Tách từ ---------- */
function lex(src){
  let s=String(src).replace(/−|–/g,'-').replace(/×|·|⋅/g,'*').replace(/÷/g,'/').replace(/:(?!=)/g,'/').replace(/(^|[^\w.,])(\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?![\w])/g,(m,a,b)=>a+b.replace(/\D/g,'')).replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/≠/g,'!=').replace(/π/g,' pi ').replace(/∞/g,' inf ').replace(/√/g,' sqrt ').replace(/²/g,'^2').replace(/³/g,'^3').replace(/;/g,',').replace(/∫/g,' integral ').replace(/Σ/g,' sum ').replace(/Π/g,' product ');
  const out=[], re=/\s*(?:(\d+(?:\.\d+)?(?:[eE][-+]?\d+)?|\.\d+)|([A-Za-z_][A-Za-z0-9_]*)|(<=|>=|!=|:=|[-+*\/^!%()\[\]{},=<>|]))/y; let m, pos=0;
  while(pos<s.length){ re.lastIndex=pos; m=re.exec(s); if(!m){ if(/^\s*$/.test(s.slice(pos))) break; throw uerr('Ký tự không hợp lệ: "'+s.slice(pos).trim()[0]+'"'); }
    pos=re.lastIndex; if(m[1]!==undefined&&/^\.\d/.test(s.slice(pos))&&m[1].indexOf('.')>=0) throw uerr('Số "'+m[1].replace('.',',')+(/^\.\d+/.exec(s.slice(pos))[0]).replace('.',',')+'" có hai dấu thập phân. Số lớn viết liền hoặc cách nhóm ba chữ số, ví dụ 1000000 hoặc 1 000 000.'); if(m[1]!==undefined) out.push({k:'num',v:m[1][0]==='.'?'0'+m[1]:m[1]}); else if(m[2]!==undefined) out.push({k:'id',v:m[2]}); else out.push({k:'op',v:m[3]}); }
  return out;
}
/* ---------- Phân tích cú pháp ---------- */
const SGKF={C:['ncr',2],A:['npr',2],P:['factorial',1]}; /* kí hiệu tổ hợp, chỉnh hợp, hoán vị trong SGK: C(n; k), A(n; k), P(n) */
const FNAMES=new Set(); /* tên hàm và lệnh đã biết (viết thường), điền ở phần lệnh */
const CANON={};          /* bí danh viết thường -> tên chuẩn */
const GREEKN={alpha:1,beta:1,gamma:1,delta:1,theta:1,lambda:1,mu:1,sigma:1,phi:1,omega:1,pi:1,inf:1,infinity:1,oo:1};
function fnName(id){ if(defs.f[id]) return id; const k=id.toLowerCase(); if(CANON[k]) return CANON[k]; return FNAMES.has(k)?k:null; }
function parse(src,opt){
  opt=opt||{}; const tk=lex(opt.nerd||!GDM?src:decNorm(src)); let p=0;
  const peek=()=>tk[p], isOp=v=>tk[p]&&tk[p].k==='op'&&tk[p].v===v, eat=v=>{ if(isOp(v)){ p++; return true; } return false; };
  const need=v=>{ if(!eat(v)) throw uerr(p>=tk.length?'Biểu thức chưa hoàn chỉnh, còn thiếu "'+v+'".':'Sai cú pháp gần "'+tk[p].v+'".'); };
  function args(close){ const a=[]; if(eat(close)) return a; do{ a.push(rel()); }while(eat(',')); need(close); return a; }
  function rel(){ let l=add(); const t=peek(); if(t&&t.k==='op'&&/^(=|<|>|<=|>=|!=)$/.test(t.v)){ p++; const r=add(); l=Nr(t.v,l,r); const t2=peek(); if(t2&&t2.k==='op'&&/^(<|>|<=|>=)$/.test(t2.v)){ p++; l=Nr('and',l,Nr(t2.v,r,add())); } } return l; }
  function add(){ let l=mul(); for(;;){ if(eat('+')) l=Nb('+',l,mul()); else if(eat('-')) l=Nb('-',l,mul()); else return l; } }
  function startsPrimary(){ const t=peek(); return !!t&&(t.k==='num'||t.k==='id'||(t.k==='op'&&(t.v==='('||t.v==='['||t.v==='{'))); }
  function mul(){ let l=unary(); for(;;){ if(eat('*')) l=Nb('*',l,unary()); else if(eat('/')) l=Nb('/',l,unary()); else if(startsPrimary()) l=Nb('*',l,pow()); else return l; } }
  function unary(){ if(eat('-')) return Ng(unary()); if(eat('+')) return unary(); return pow(); }
  function pow(){ const b=post(); if(eat('^')){ const e=unary(); return Nb('^',b,e); } return b; }
  function post(){ let e=prim(); for(;;){ if(eat('!')) e=Nc('factorial',[e]); else if(eat('%')) e=Nb('/',e,Ni(100)); else return e; } }
  function prim(){
    const t=peek(); if(!t) throw uerr('Biểu thức chưa hoàn chỉnh.');
    if(t.k==='num'){ p++; const n=Nn(qdec(t.v)); if(t.v.indexOf('.')>=0&&!/[eE]/.test(t.v)) n.dec=t.v; return n; }
    if(t.k==='op'){
      if(t.v==='('){ p++; const a=args(')'); if(a.length===1) return a[0]; if(!a.length) throw uerr('Cặp ngoặc trống.'); const l=Nl(a); l.vec=true; return l; }
      if(t.v==='['||t.v==='{'){ p++; return Nl(args(t.v==='['?']':'}')); }
      if(t.v==='|'){ p++; const e=add(); need('|'); return Nc('abs',[e]); }
      throw uerr('Sai cú pháp gần "'+t.v+'".');
    }
    p++; let id=t.v;
    if(opt.nerd){ if(id==='Infinity') return Nv('inf'); if(isOp('(')){ p++; const a=args(')'); return Nc(id==='log'?'ln':id==='log10'?'log':id,a); } return Nv(id); }
    const lc=id.toLowerCase();
    if(lc==='infinity'||lc==='oo'||lc==='inf') return Nv('inf');
    const fn=fnName(id);
    if(fn&&isOp('(')){ p++; return Nc(fn,args(')')); }
    if(isOp('(')&&!opt.calls&&SGKF[id]&&defs.v[id]===undefined){ const p0=p; p++; const a=args(')'); if(a.length===SGKF[id][1]&&(id!=='P'||freeVars(a[0]).size===0||a[0].t==='v'&&a[0].n==='n')) return Nc(SGKF[id][0],a); p=p0; }
    if(fn&&/^(sqrt|sin|cos|tan|cot|ln|log)$/.test(fn)&&startsPrimary()) return Nc(fn,[unaryArg()]);
    if(isOp('(')&&opt.calls&&opt.calls.indexOf(id)>=0){ p++; return Nc(id,args(')')); }
    if(!fn&&defs.v[id]===undefined){ const mm=id.match(/^(sqrt|sin|cos|tan|cot|ln|log|lg)([A-Za-z0-9]+)$/i); if(mm){ let inner; try{ inner=parse(mm[2],opt); }catch(e){ inner=null; } if(inner) return Nc(mm[1].toLowerCase().replace(/^lg$/,'log'),[inner]); } }
    if(id.length===1||defs.v[id]!==undefined||GREEKN[lc]||/[0-9_]/.test(id)||(opt.keep&&opt.keep.indexOf(id)>=0)) return Nv(lc==='pi'?'pi':id);
    if(fn) throw uerr('Lệnh "'+id+'" cần có ngoặc đơn, ví dụ '+id+'(...).');
    /* nhiều chữ cái liền nhau: hiểu là tích các biến, ví dụ xy = x·y */
    let r=null; for(const ch of id){ const v=Nv(ch); r=r?Nb('*',r,v):v; } return r;
  }
  function unaryArg(){ const b=post(); if(eat('^')) return Nb('^',b,unary()); return b; }
  const e=rel(); if(p<tk.length) throw uerr('Sai cú pháp gần "'+tk[p].v+'".'); return e;
}
/* ---------- Giá trị ---------- */
const isL=Array.isArray, isS=v=>v!==null&&typeof v==='object'&&!isL(v)&&v.ast!==undefined;
function toF(v){ if(typeof v==='number') return v; if(isQ(v)) return qnum(v); if(isS(v)) return v.f; if(typeof v==='boolean') return v?1:0; throw uerr('Chỗ này cần một số, không phải danh sách.'); }
function toI(v){ if(isQ(v)&&qint(v)) return v.n; if(typeof v==='number'&&Number.isInteger(v)&&Math.abs(v)<1e15) return BigInt(v); throw uerr('Chỗ này cần một số nguyên.'); }
function toQ(v){ if(isQ(v)) return v; if(typeof v==='number'){ const q=qfromFloat(v,1e9); if(q) return q; } throw uerr('Chỗ này cần một số hữu tỉ.'); }
const isMat=v=>isL(v)&&v.length>0&&v.every(r=>isL(r)&&r.length>0&&r.length===v[0].length&&r.every(x=>!isL(x)));
function vadd(a,b,sub){
  if(isL(a)||isL(b)){ if(isL(a)&&isL(b)){ if(a.length!==b.length) throw uerr('Hai danh sách không cùng kích thước.'); const r=a.map((x,i)=>vadd(x,b[i],sub)); if(a.vec) r.vec=true; return r; } throw uerr('Không cộng được một số với một danh sách.'); }
  if(isQ(a)&&isQ(b)) return sub?qsub(a,b):qadd(a,b); return sub?toF(a)-toF(b):toF(a)+toF(b);
}
function vmul(a,b){
  if(isMat(a)&&isMat(b)){ if(a[0].length!==b.length) throw uerr('Kích thước hai ma trận không nhân được với nhau.'); return a.map(r=>b[0].map((_,j)=>r.reduce((s,x,k)=>vadd(s,vmul(x,b[k][j])),Q0))); }
  if(isMat(a)&&isL(b)){ if(a[0].length!==b.length) throw uerr('Kích thước ma trận và vectơ không khớp.'); const r=a.map(row=>row.reduce((s,x,k)=>vadd(s,vmul(x,b[k])),Q0)); r.vec=true; return r; }
  if(isL(a)&&isL(b)) throw uerr('Hai vectơ: dùng dot(u, v) cho tích vô hướng, cross(u, v) cho tích có hướng.');
  if(isL(a)){ const r=a.map(x=>vmul(x,b)); if(a.vec) r.vec=true; return r; } if(isL(b)){ const r=b.map(x=>vmul(a,x)); if(b.vec) r.vec=true; return r; }
  if(isQ(a)&&isQ(b)) return qmul(a,b); return toF(a)*toF(b);
}
function vdiv(a,b){ if(isL(b)) throw uerr('Không chia được cho một danh sách.'); if(isL(a)){ const r=a.map(x=>vdiv(x,b)); if(a.vec) r.vec=true; return r; }
  if(isQ(a)&&isQ(b)) return qdiv(a,b); const d=toF(b); if(d===0) throw uerr('Phép chia cho 0.'); return toF(a)/d; }
function vpow(a,b){
  if(isMat(a)){ const k=toI(b); if(a.length!==a[0].length) throw uerr('Chỉ nâng lũy thừa được ma trận vuông.'); let n=k, base=a; if(n<0n){ base=matInv(a); n=-n; } if(n>64n) throw uerr('Số mũ quá lớn.'); let r=a.map((row,i)=>row.map((_,j)=>i===j?Q1:Q0)); for(let i=0n;i<n;i++) r=vmul(r,base); return r; }
  if(isL(a)||isL(b)) throw uerr('Không nâng lũy thừa được danh sách.');
  if(isQ(a)&&isQ(b)){
    if(qint(b)){ try{ return qpow(a,b.n); }catch(e){ if(/chia cho 0/.test(e.message)) throw e; } }
    else if(b.d<=60n){ const r=qroot(a,b.d); if(r){ try{ return qpow(r,b.n); }catch(e){} } if(b.d===2n&&a.n>0n&&babs(b.n)===1n){ const sv=surdOf(a); if(sv) return b.n>0n?sv:{ast:Nb('/',Ni(1),sv.ast),f:1/sv.f}; } }
  }
  const x=toF(a), y=toF(b);
  if(x<0&&!Number.isInteger(y)){ if(isQ(b)&&b.d%2n===1n){ const r=-Math.pow(-x,1/Number(b.d)); return Math.pow(r,Number(b.n)); } return NaN; }
  return Math.pow(x,y);
}
/* căn bậc hai của số hữu tỉ dương không chính phương: k√m */
function sqfree(n){ let k=1n, m=1n, r=n; if(n>10n**16n) return null; for(let p=2n;p*p<=r;p+=(p===2n?1n:2n)){ let c=0; while(r%p===0n){ r/=p; c++; } k*=p**BigInt(c>>1); if(c&1) m*=p; if(p>2000000n) return null; } m*=r; return {k:k,m:m}; }
function surdAST(p,r,m){ /* p + r·√m với p, r hữu tỉ, m nguyên không chính phương */
  if(r.n===0n||m===1n) return Nn(m===1n?qadd(p,r):p);
  const D=p.d*r.d/bgcd(p.d,r.d), P=p.n*(D/p.d), R=r.n*(D/r.d), g=bgcd(bgcd(P,R),D)||1n, P2=P/g, R2=R/g, D2=D/g, rt=Nc('sqrt',[Ni(m)]);
  const aR=babs(R2), term=aR===1n?rt:Nb('*',Ni(aR),rt);
  let num=P2===0n?(R2<0n?Ng(term):term):(R2<0n?Nb('-',Ni(P2),term):Nb('+',Ni(P2),term));
  if(P2===0n&&R2<0n&&D2!==1n) return Ng(Nb('/',term,Ni(D2)));
  return D2===1n?num:Nb('/',num,Ni(D2));
}
function surdOf(q){ if(q.n<=0n) return null; const sf=sqfree(q.n*q.d); if(!sf) return null; if(sf.m===1n) return qm(sf.k,q.d); return {ast:surdAST(Q0,qm(sf.k,q.d),sf.m),f:Math.sqrt(qnum(q))}; }
/* ---------- Tính giá trị (chính xác khi có thể) ---------- */
const FNI={}, LAZY={}, FNF={};
function ev(a,env){
  switch(a.t){
    case 'n': return a.q;
    case 'f': return a.v;
    case 'v': { if(env&&Object.prototype.hasOwnProperty.call(env,a.n)) return env[a.n]; { const dv=dval(a.n); if(dv!==undefined) return dv; } if(a.n in CONSTV) return CONSTV[a.n]; const e=new Error('Biến '+a.n+' chưa có giá trị.'); e.free=a.n; throw e; }
    case 'neg': { const v=ev(a.e,env); return isL(v)?vmul(QM1,v):isQ(v)?qneg(v):-toF(v); }
    case 'b': { const l=ev(a.l,env), r=ev(a.r,env); return a.op==='+'?vadd(l,r):a.op==='-'?vadd(l,r,true):a.op==='*'?vmul(l,r):a.op==='/'?vdiv(l,r):vpow(l,r); }
    case 'c': {
      const d=defs.f[a.n];
      if(d){ if(a.a.length!==d.params.length) throw uerr('Hàm '+a.n+' cần '+d.params.length+' đối số.'); const e2=Object.assign({},env||{}); d.params.forEach((pn,i)=>{ e2[pn]=ev(a.a[i],env); }); return ev(d.body,e2); }
      if(LAZY[a.n]) return LAZY[a.n](a.a,env||{});
      const f=FNI[a.n]; if(!f) throw uerr('Không có hàm hoặc lệnh "'+a.n+'".'); return f(a.a.map(x=>ev(x,env)));
    }
    case 'l': { const r=a.a.map(x=>ev(x,env)); if(a.vec) r.vec=true; return r; }
    case 'r': { if(a.op==='and') return ev(a.l,env)&&ev(a.r,env); const l=ev(a.l,env), r=ev(a.r,env); let c; if(isQ(l)&&isQ(r)) c=qcmp(l,r); else { const x=toF(l), y=toF(r); c=Math.abs(x-y)<=1e-12*Math.max(1,Math.abs(x),Math.abs(y))?0:x<y?-1:1; }
      return a.op==='='?c===0:a.op==='!='?c!==0:a.op==='<'?c<0:a.op==='>'?c>0:a.op==='<='?c<=0:c>=0; }
  }
  throw uerr('Không tính được biểu thức này.');
}
/* biến tự do */
function freeVars(a,bound,out){
  out=out||new Set(); bound=bound||{};
  switch(a.t){
    case 'v': if(!bound[a.n]&&dval(a.n)===undefined&&!(a.n in CONSTV)) out.add(a.n); break;
    case 'neg': freeVars(a.e,bound,out); break;
    case 'b': case 'r': freeVars(a.l,bound,out); freeVars(a.r,bound,out); break;
    case 'l': a.a.forEach(x=>freeVars(x,bound,out)); break;
    case 'c': { const bv=BINDS[a.n]; if(bv!==undefined&&a.a[bv]&&a.a[bv].t==='v'){ const b2=Object.assign({},bound); b2[a.a[bv].n]=1; a.a.forEach((x,i)=>{ if(i!==bv) freeVars(x,i===0?b2:bound,out); }); } else a.a.forEach(x=>freeVars(x,bound,out));
      const d=defs.f[a.n]; if(d){ const b3={}; d.params.forEach(pn=>{ b3[pn]=1; }); freeVars(d.body,b3,out); } break; }
  }
  return out;
}
const BINDS={sum:1,product:1,seq:1,nint:1,nderiv:1,nsolve:1,fmin:1,fmax:1,subst:1};
const hasVar=(a,x)=>freeVars(a).has(x);
function substAST(a,map){
  switch(a.t){
    case 'v': return Object.prototype.hasOwnProperty.call(map,a.n)?map[a.n]:a;
    case 'neg': return Ng(substAST(a.e,map));
    case 'b': return Nb(a.op,substAST(a.l,map),substAST(a.r,map));
    case 'r': return Nr(a.op,substAST(a.l,map),substAST(a.r,map));
    case 'l': { const r=Nl(a.a.map(x=>substAST(x,map))); if(a.vec) r.vec=true; return r; }
    case 'c': return Nc(a.n,a.a.map(x=>substAST(x,map)));
  }
  return a;
}
/* thay các hàm tự định nghĩa bằng biểu thức của chúng */
function inlineDefs(a,depth){
  depth=depth||0; if(depth>12) throw uerr('Định nghĩa hàm lồng nhau quá sâu.');
  switch(a.t){
    case 'neg': return Ng(inlineDefs(a.e,depth));
    case 'b': return Nb(a.op,inlineDefs(a.l,depth),inlineDefs(a.r,depth));
    case 'r': return Nr(a.op,inlineDefs(a.l,depth),inlineDefs(a.r,depth));
    case 'l': { const r=Nl(a.a.map(x=>inlineDefs(x,depth))); if(a.vec) r.vec=true; return r; }
    case 'c': { const ar=a.a.map(x=>inlineDefs(x,depth)), d=defs.f[a.n]; if(d&&ar.length===d.params.length){ const m={}; d.params.forEach((pn,i)=>{ m[pn]=ar[i]; }); return inlineDefs(substAST(d.body,m),depth+1); } return Nc(a.n,ar); }
    case 'v': { const v=dval(a.n); if(v!==undefined) return valAST(v); return a; }
  }
  return a;
}
/* ---------- Biên dịch nhanh sang hàm số thực ---------- */
/* số mũ hữu tỉ viết bằng chữ số: 1/3, −2/3, 0,2 … (null nếu là biểu thức khác) */
function litQ(a){ if(a.t==='n') return a.q; if(a.t==='neg'){ const q=litQ(a.e); return q&&qneg(q); } if(a.t==='b'&&a.op==='/'){ const p=litQ(a.l), q=litQ(a.r); return p&&q&&q.n!==0n?qdiv(p,q):null; } return null; }
function compileF(ast,vars){
  const idx={}; vars.forEach((v,i)=>{ idx[v]=i; });
  function c(a,loc){
    switch(a.t){
      case 'n': { const v=qnum(a.q); return ()=>v; }
      case 'f': { const v=a.v; return ()=>v; }
      case 'v': { if(loc&&loc[a.n]) return loc[a.n]; if(a.n in idx){ const i=idx[a.n]; return X=>X[i]; } if(dval(a.n)!==undefined){ const v=toF(dval(a.n)); return ()=>v; } if(a.n in CONSTV){ const v=CONSTV[a.n]; return ()=>v; } throw uerr('Biến "'+a.n+'" chưa có giá trị.'); }
      case 'neg': { const f=c(a.e,loc); return X=>-f(X); }
      case 'b': { const l=c(a.l,loc), r=c(a.r,loc);
        if(a.op==='+') return X=>l(X)+r(X); if(a.op==='-') return X=>l(X)-r(X); if(a.op==='*') return X=>l(X)*r(X); if(a.op==='/') return X=>l(X)/r(X);
        const lq=litQ(a.r); if(lq&&!qint(lq)&&lq.d%2n===1n){ const pn=Number(lq.n), qd=Number(lq.d); /* căn bậc lẻ của số âm: (−8)^(1/3) = −2 */ return X=>{ const b=l(X); return b<0?Math.pow(-Math.pow(-b,1/qd),pn):Math.pow(b,pn/qd); }; }
        return X=>Math.pow(l(X),r(X)); }
      case 'c': { const d=defs.f[a.n];
        if(d){ if(a.a.length!==d.params.length) throw uerr('Hàm '+a.n+' cần '+d.params.length+' đối số.'); const ar=a.a.map(x=>c(x,loc)), l2={}; d.params.forEach((pn,i)=>{ l2[pn]=ar[i]; }); return c(d.body,l2); }
        const f=FNF[a.n];
        if(f){ const ar=a.a.map(x=>c(x,loc)); if(ar.length===1){ const g=ar[0]; return X=>f(g(X)); } if(ar.length===2){ const g=ar[0], h=ar[1]; return X=>f(g(X),h(X)); } return X=>f.apply(null,ar.map(g=>g(X))); }
        if(loc) throw uerr('Hàm "'+a.n+'" không dùng được bên trong hàm tự định nghĩa khi vẽ đồ thị.');
        return X=>{ const env={}; vars.forEach((v,i)=>{ env[v]=X[i]; }); try{ return toF(ev(a,env)); }catch(e){ return NaN; } }; }
    }
    throw uerr('Biểu thức này không phải là một hàm số.');
  }
  return c(ast,null);
}
function compile(expr){
  let s=String(expr).trim(); if(!s) throw new Error('Chưa nhập hàm số');
  const ast=parse(s), fv=freeVars(ast); fv.delete('x'); if(fv.size) throw new Error('Chỉ dùng biến x');
  const f=compileF(ast,['x']); return x=>{ const y=f([x]); return typeof y==='number'&&isFinite(y)?y:NaN; };
}
/* ---------- Đa thức nhiều biến hệ số hữu tỉ ---------- */
const pkey=e=>Object.keys(e).sort().map(k=>e[k]===1?k:k+'^'+e[k]).join('*');
function pconst(q){ const m=new Map(); if(q.n!==0n) m.set('',{c:q,e:{}}); return m; }
function pvar(n){ const m=new Map(), e={}; e[n]=1; m.set(n,{c:Q1,e:e}); return m; }
function padd(a,b,sub){ const m=new Map(a); b.forEach((t,k)=>{ const cur=m.get(k), c=cur?(sub?qsub(cur.c,t.c):qadd(cur.c,t.c)):(sub?qneg(t.c):t.c); if(c.n===0n) m.delete(k); else m.set(k,{c:c,e:t.e}); }); return m; }
function pmul(a,b){ if(a.size*b.size>40000) throw uerr('Đa thức quá lớn.'); const m=new Map(); a.forEach(ta=>{ b.forEach(tb=>{ const e=Object.assign({},ta.e); for(const k in tb.e) e[k]=(e[k]||0)+tb.e[k]; const key=pkey(e), c=qmul(ta.c,tb.c), cur=m.get(key), nc=cur?qadd(cur.c,c):c; if(nc.n===0n) m.delete(key); else m.set(key,{c:nc,e:e}); }); }); return m; }
function ppow(a,n){ if(n>120) throw uerr('Số mũ quá lớn để khai triển.'); let r=pconst(Q1); for(let i=0;i<n;i++) r=pmul(r,a); return r; }
function polyOf(a){
  switch(a.t){
    case 'n': return pconst(a.q);
    case 'v': { const v=dval(a.n); if(v!==undefined) return isQ(v)?pconst(v):null; if(a.n in CONSTV) return null; return pvar(a.n); }
    case 'neg': { const p=polyOf(a.e); return p&&padd(new Map(),p,true); }
    case 'b': { const l=polyOf(a.l); if(!l) return null;
      if(a.op==='^'){ let k; try{ k=ev(a.r,{}); }catch(e){ return null; } if(!isQ(k)||!qint(k)||k.n<0n||k.n>120n) return null; return ppow(l,Number(k.n)); }
      const r=polyOf(a.r); if(!r) return null;
      if(a.op==='+') return padd(l,r); if(a.op==='-') return padd(l,r,true); if(a.op==='*') return pmul(l,r);
      if(a.op==='/'){ if(r.size!==1||!r.has('')) return null; return pmul(l,pconst(qdiv(Q1,r.get('').c))); }
      return null; }
    case 'c': { if(defs.f[a.n]) return polyOf(inlineDefs(a)); try{ const v=ev(a,{}); return isQ(v)?pconst(v):null; }catch(e){ return null; } }
  }
  return null;
}
const pvars=p=>{ const s=new Set(); p.forEach(t=>{ for(const k in t.e) s.add(k); }); return Array.from(s).sort(); };
const pdeg=p=>{ let d=0; p.forEach(t=>{ let s=0; for(const k in t.e) s+=t.e[k]; if(s>d) d=s; }); return d; };
function puni(p,v){ const c=[]; let ok=true; p.forEach(t=>{ const ks=Object.keys(t.e); if(ks.length>1||(ks.length===1&&ks[0]!==v)) ok=false; else c[ks.length?t.e[v]:0]=t.c; }); if(!ok) return null; for(let i=0;i<c.length;i++) if(!c[i]) c[i]=Q0; return c.length?c:[Q0]; }
function polyAST(p,order){
  const terms=Array.from(p.values()); const tot=t=>{ let s=0; for(const k in t.e) s+=t.e[k]; return s; };
  const allv=pvars(p); terms.sort((a,b)=>{ const d=tot(b)-tot(a); if(d) return d; for(const k of allv){ const z=(b.e[k]||0)-(a.e[k]||0); if(z) return z; } return 0; });
  if(!terms.length) return Ni(0);
  let res=null;
  terms.forEach(t=>{ let mono=null; Object.keys(t.e).sort().forEach(k=>{ const f=t.e[k]===1?Nv(k):Nb('^',Nv(k),Ni(t.e[k])); mono=mono?Nb('*',mono,f):f; });
    const neg=t.c.n<0n, ac=qabs(t.c); let term=mono?withCoef(ac,mono):Nn(ac);
    res=res?Nb(neg?'-':'+',res,term):(neg?Ng(term):term); });
  return res;
}
const uniAST=(c,v)=>{ const m=new Map(); c.forEach((q,i)=>{ if(q.n!==0n){ const e={}; if(i) e[v]=i; m.set(pkey(e),{c:q,e:e}); } }); return polyAST(m); };
const utrim=c=>{ c=c.slice(); while(c.length>1&&c[c.length-1].n===0n) c.pop(); return c; };
function udivmod(a,b){ a=utrim(a); b=utrim(b); if(b.length===1&&b[0].n===0n) throw uerr('Phép chia cho đa thức 0.'); const q=[]; let r=a.slice(); const db=b.length-1, lb=b[db];
  for(let i=r.length-1-db;i>=0;i--){ const co=qdiv(r[i+db]||Q0,lb); q[i]=co; if(co.n!==0n) for(let j=0;j<=db;j++) r[i+j]=qsub(r[i+j],qmul(co,b[j])); }
  return {q:q.length?utrim(q):[Q0],r:utrim(r.slice(0,Math.max(db,1)))}; }
function ugcd(a,b){ a=utrim(a); b=utrim(b); while(!(b.length===1&&b[0].n===0n)){ const r=udivmod(a,b).r; a=b; b=r; } const l=a[a.length-1]; return a.map(x=>qdiv(x,l)); }
const ueval=(c,x)=>{ let r=Q0; for(let i=c.length-1;i>=0;i--) r=qadd(qmul(r,x),c[i]); return r; };
const uevalF=(c,x)=>{ let r=0; for(let i=c.length-1;i>=0;i--) r=r*x+qnum(c[i]); return r; };
const uderiv=c=>c.length<2?[Q0]:c.slice(1).map((q,i)=>qmul(q,qm(i+1)));
const uinteg=c=>[Q0].concat(c.map((q,i)=>qdiv(q,qm(i+1))));
function divisorsBig(n,limit){ n=babs(n); const out=[]; if(n===0n) return out; for(let d=1n;d*d<=n;d++){ if(n%d===0n){ out.push(d); if(d*d!==n) out.push(n/d); } if(out.length>(limit||4000)||d>3000000n) return null; } return out.sort((a,b)=>a<b?-1:1); }
function rationalRoots(c){ /* trả về {roots:[Q...] (kể cả bội), rest: hệ số còn lại} */
  c=utrim(c); const roots=[]; while(c.length>1&&c[0].n===0n){ roots.push(Q0); c=c.slice(1); }
  if(c.length<2) return {roots:roots,rest:c};
  let L=1n; c.forEach(q=>{ L=L*q.d/bgcd(L,q.d); }); const ic=c.map(q=>q.n*(L/q.d)); const a0=ic[0], an=ic[ic.length-1];
  if(babs(a0)>10n**13n||babs(an)>10n**13n) return {roots:roots,rest:c};
  const P=divisorsBig(a0,3000), D=divisorsBig(an,3000); if(!P||!D||P.length*D.length>40000) return {roots:roots,rest:c};
  const seen=new Set();
  for(const pp of P) for(const dd of D) for(const sg of [1n,-1n]){ const r=qm(sg*pp,dd), key=r.n+'/'+r.d; if(seen.has(key)) continue; seen.add(key);
    while(c.length>1&&ueval(c,r).n===0n){ roots.push(r); c=udivmod(c,[qneg(r),Q1]).q; } if(c.length<2) break; }
  return {roots:roots,rest:c};
}
/* nghiệm thực của đa thức không có nghiệm bội: chia trục số theo nghiệm của đạo hàm rồi chia đôi, không bỏ sót nghiệm sát nhau */
function realRootsNum(c){ c=utrim(c); const n=c.length-1; if(n<1) return []; const lead=Math.abs(qnum(c[n])); let B=0; for(let i=0;i<n;i++) B=Math.max(B,Math.abs(qnum(c[i]))/lead); B=1+B;
  const rec=(p,k)=>{ if(k===1) return [-p[0]/p[1]]; const f=x=>{ let r=0; for(let i=k;i>=0;i--) r=r*x+p[i]; return r; }, d=p.slice(1).map((q,i)=>q*(i+1)), cut=[-B].concat(rec(d,k-1).filter(x=>x>-B&&x<B),[B]), out=[];
    for(let i=1;i<cut.length;i++){ let lo=cut[i-1], hi=cut[i], fl=f(lo), fh=f(hi); if(fl===0){ out.push(lo); continue; } if(fl*fh>0||fh===0&&i<cut.length-1) continue; for(let j=0;j<200&&hi-lo>1e-16*Math.max(1,Math.abs(lo));j++){ const m=(lo+hi)/2; if(m===lo||m===hi) break; const fm=f(m); if(fm===0){ lo=hi=m; break; } if(fl*fm<0) hi=m; else { lo=m; fl=fm; } } out.push((lo+hi)/2); }
    return out; };
  return rec(c.map(q=>qnum(q)/lead),n); }
function quadRoots(a,b,c){ /* nghiệm thực của ax²+bx+c: mảng {ast,f} */
  const D=qsub(qmul(b,b),qmul(qm(4),qmul(a,c))), two=qmul(qm(2),a), p=qdiv(qneg(b),two);
  if(D.n<0n) return {D:D,roots:[]};
  if(D.n===0n) return {D:D,roots:[{ast:Nn(p),f:qnum(p),q:p}]};
  const sf=sqfree(D.n*D.d);
  if(!sf){ const s=Math.sqrt(qnum(D)), t=qnum(two), r=[(-qnum(b)-s)/t,(-qnum(b)+s)/t].sort((x,y)=>x-y); return {D:D,roots:r.map(v=>({ast:Nf(v),f:v}))}; }
  const k=qdiv(qm(sf.k,D.d),two);
  const r=[qneg(k),k].map(kk=>{ if(sf.m===1n){ const q=qadd(p,kk); return {ast:Nn(q),f:qnum(q),q:q}; } return {ast:surdAST(p,kk,sf.m),f:qnum(p)+qnum(kk)*Math.sqrt(Number(sf.m))}; });
  r.sort((x,y)=>x.f-y.f); return {D:D,roots:r};
}
/* nghiệm thực của đa thức một biến: chính xác khi có thể */
function polyRoots(c){
  const rr=rationalRoots(c), out=[], seen=new Set();
  rr.roots.forEach(q=>{ const k=q.n+'/'+q.d; if(!seen.has(k)){ seen.add(k); out.push({ast:Nn(q),f:qnum(q),q:q,exact:true}); } });
  let rest=utrim(rr.rest); if(rest.length>4){ const g=ugcd(rest,uderiv(rest)); if(g.length>1) rest=udivmod(rest,g).q; } /* bỏ bội: (x² − 3)² có cùng tập nghiệm với x² − 3 */
  const d=rest.length-1; let approx=false;
  if(d===2) quadRoots(rest[2],rest[1],rest[0]).roots.forEach(r=>{ r.exact=r.ast.t!=='f'; if(!r.exact) approx=true; out.push(r); });
  else if(d===4&&rest[1].n===0n&&rest[3].n===0n){ quadRoots(rest[4],rest[2],rest[0]).roots.forEach(t=>{ if(t.f<0) return; const s=sqrtSurd(t.ast); [Ng(s),s].forEach((z,i)=>{ const v=(i?1:-1)*Math.sqrt(t.f); out.push({ast:i?s:(srdAST(srdOf(z))||z),f:v,exact:t.ast.t!=='f'}); if(t.ast.t==='f') approx=true; }); }); }
  else if(d>2){ realRootsNum(rest).forEach(v=>{ out.push({ast:Nf(v),f:v,exact:false}); approx=true; }); }
  out.sort((a,b)=>a.f-b.f); return {roots:out,approx:approx,rest:rest};
}
/* ---------- Số dạng r₀ + r₁√m₁ + r₂√m₂ + … (trục căn thức ở mẫu) ---------- */
function srdMul(a,b){ if(a.size*b.size>64) return null; const m=new Map(); for(const [x,p] of a) for(const [y,q] of b){ const g=bgcd(x,y), k=x/g*(y/g), c=qmul(qmul(p,q),qm(g)), n=qadd(m.get(k)||Q0,c); if(n.n===0n) m.delete(k); else m.set(k,n); } return m; }
const srdAdd=(a,b,s)=>{ const m=new Map(a); b.forEach((q,k)=>{ const n=qadd(m.get(k)||Q0,s<0?qneg(q):q); if(n.n===0n) m.delete(k); else m.set(k,n); }); return m; };
function srdInv(d){ let num=new Map([[1n,Q1]]); if(!d.size) throw uerr('Phép chia cho 0.');
  for(let t=0;t<8;t++){ const k=Array.from(d.keys()).find(x=>x!==1n); if(k===undefined) break; let p=k; for(let i=2n;i*i<=k;i++) if(k%i===0n){ p=i; break; } const cj=new Map(); d.forEach((q,m)=>cj.set(m,m%p===0n?qneg(q):q)); num=srdMul(num,cj); d=srdMul(d,cj); if(!num||!d||!d.size) return null; }
  if(d.size!==1||!d.has(1n)) return null; const c=qdiv(Q1,d.get(1n)); return srdMul(num,new Map([[1n,c]])); }
function srdOf(a){ const K=q=>q.n===0n?new Map():new Map([[1n,q]]);
  switch(a.t){ case 'n': return K(a.q); case 'neg': { const e=srdOf(a.e); return e&&srdAdd(new Map(),e,-1); }
    case 'v': { const v=dval(a.n); return v===undefined?null:isQ(v)?K(v):isS(v)?srdOf(v.ast):null; }
    case 'b': { if(a.op==='^'){ let k=null; try{ k=ev(a.r,{}); }catch(e){} if(!isQ(k)) return null; const l=srdOf(a.l); if(!l) return null; if(k.d===2n&&l.size<=1&&(!l.size||l.has(1n))) return k.n===1n||k.n===-1n?srdOf(k.n>0n?Nc('sqrt',[Nn(l.get(1n)||Q0)]):Nb('/',Ni(1),Nc('sqrt',[Nn(l.get(1n)||Q0)]))):null; if(k.d!==1n||babs(k.n)>12n) return null; let r=K(Q1); for(let i=0n;i<babs(k.n);i++){ r=srdMul(r,l); if(!r) return null; } return k.n<0n?srdInv(r):r; }
      const l=srdOf(a.l), r=l&&srdOf(a.r); if(!r) return null; if(a.op==='+') return srdAdd(l,r,1); if(a.op==='-') return srdAdd(l,r,-1); if(a.op==='*') return srdMul(l,r); if(a.op==='/'){ const i=srdInv(r); return i&&srdMul(l,i); } return null; }
    case 'c': { if(LAZY[a.n]||defs.f[a.n]||a.a.some(x=>freeVars(x).size)) return null; if(a.n==='sqrt'&&a.a.length===1){ const u=srdOf(a.a[0]); if(!u) return null; if(u.size>1||(u.size&&!u.has(1n))){ const s=sqrtSurd(srdAST(u)); return s.t==='c'&&s.n==='sqrt'?null:srdOf(s); } } try{ const v=ev(a,{}); return isQ(v)?K(v):isS(v)&&v.ast.t!=='ml'&&v.ast.t!=='r'&&(v.ast.t!=='c'||jkey(v.ast)!==jkey(a)||a.n==='sqrt')?(v.ast.t==='c'&&v.ast.n==='sqrt'&&v.ast.a[0].t==='n'?new Map([[v.ast.a[0].q.n,Q1]]):srdOf(v.ast)):null; }catch(e){ return null; } } }
  return null; }
function srdAST(m){ if(!m) return null; if(!m.size) return Ni(0); let D=1n; const ks=Array.from(m.keys()).sort((a,b)=>a<b?-1:1); ks.forEach(k=>{ const d=m.get(k).d; D=D*d/bgcd(D,d); }); let num=null;
  ks.sort((a,b)=>(m.get(a).n<0n?1:0)-(m.get(b).n<0n?1:0)||(a<b?-1:1)); if(ks.every(k=>m.get(k).n<0n)&&D===1n&&ks.length>1){ let r=null; ks.forEach(k=>{ const t=srdAST(new Map([[k,qneg(m.get(k))]])); r=r?Nb('-',r,t):Ng(t); }); return r; } if(ks.every(k=>m.get(k).n<0n)){ const p=new Map(); m.forEach((q,k)=>p.set(k,qneg(q))); return Ng(srdAST(p)); }
  ks.forEach(k=>{ const q=m.get(k), c=babs(q.n*(D/q.d)), rt=k===1n?Ni(c):c===1n?Nc('sqrt',[Ni(k)]):Nb('*',Ni(c),Nc('sqrt',[Ni(k)])); num=num?Nb(q.n<0n?'-':'+',num,rt):rt; });
  return D===1n?num:Nb('/',num,Ni(D)); }
/* √(p + q√m) = √((p+s)/2) ± √((p−s)/2) khi p² − q²m = s² */
function sqrtSurd(ast){ const m=srdOf(ast), raw=Nc('sqrt',[ast]); if(!m) return raw; if(!m.size) return Ni(0); if(m.size===1&&m.has(1n)){ const v=m.get(1n); return v.n<0n?raw:valAST(sqrtV(v)); }
  const k=Array.from(m.keys()).find(x=>x!==1n); if(m.size===2&&m.has(1n)){ const p=m.get(1n), q=m.get(k), d=qsub(qmul(p,p),qmul(qmul(q,q),qm(k))), s=d.n>=0n?qroot(d,2n):null;
    if(s&&p.n>0n){ const A=srdOf(Nc('sqrt',[Nn(qdiv(qadd(p,s),qm(2)))])), B=srdOf(Nc('sqrt',[Nn(qdiv(qsub(p,s),qm(2)))])); if(A&&B) return srdAST(srdAdd(A,B,q.n<0n?-1:1)); } }
  return raw; }
/* tổng lôgarit cùng cơ số của các số dương: ln 2 + ln 3 = ln 6 */
function logSum(a){ const g=[]; let k0=Q0, n=0, ok=true;
  const col=(x,s)=>{ if(!ok) return; if(x.t==='b'&&(x.op==='+'||x.op==='-')){ col(x.l,s); col(x.r,x.op==='-'?-s:s); return; } const z=coefOf(x), c=s<0?qneg(z.c):z.c; if(!z.r){ k0=qadd(k0,c); return; } const r=z.r; let u=null, b=null; if(r.t==='c'&&!defs.f[r.n]){ if(r.n==='ln'&&r.a.length===1){ u=r.a[0]; b='e'; } else if((r.n==='log'||r.n==='log10')&&r.a.length===1){ u=r.a[0]; b=''; } else if(r.n==='log'&&r.a.length===2){ u=r.a[1]; b=r.a[0]; } }
    let q=null; try{ q=u&&ev(u,{}); }catch(e){} if(!isQ(q)||q.n<=0n||!qint(c)||babs(c.n)>40n){ ok=false; return; } n++; const key=typeof b==='string'?b:jkey(b), h=g.find(t=>t.k===key); if(h) h.v=qmul(h.v,qpow(q,c.n)); else g.push({k:key,b:b,v:qpow(q,c.n)}); };
  try{ col(a,1); }catch(e){ return null; } if(!ok||n<2) return null; let res=null; const put=(neg,t)=>{ res=res?Nb(neg?'-':'+',res,t):neg?Ng(t):t; };
  g.forEach(t=>{ if(t.v.n===t.v.d) return; const mk=v=>t.b==='e'?Nc('ln',[Nn(v)]):t.b===''?Nc('log',[Nn(v)]):Nc('log',[t.b,Nn(v)]), e=t.b==='e'?null:ev(mk(t.v),{}); if(isQ(e)){ k0=qadd(k0,e); return; } const inv=t.v.n===1n; put(inv,mk(inv?qdiv(Q1,t.v):t.v)); });
  if(k0.n!==0n||!res) put(k0.n<0n,Nn(qabs(k0))); return res; }
/* phân số do thư viện đổi từ số gần đúng (mẫu, tử quá lớn): không phải kết quả đúng */
const junkQ=a=>{ switch(a.t){ case 'n': return a.q.d>1000000n||babs(a.q.n)>10n**12n; case 'f': return true; case 'neg': return junkQ(a.e); case 'b': case 'r': return junkQ(a.l)||junkQ(a.r); case 'l': case 'c': return a.a.some(junkQ); } return false; };
/* ---------- Rút gọn cấu trúc ---------- */
const jkey=a=>JSON.stringify(a,(k,v)=>typeof v==='bigint'?v.toString()+'n':v);
const isNum=a=>a.t==='n', isZero=a=>a.t==='n'&&a.q.n===0n, isOne=a=>a.t==='n'&&a.q.n===1n&&a.q.d===1n;
function coefOf(x){ if(isNum(x)) return {c:x.q,r:null}; if(x.t==='neg'){ const z=coefOf(x.e); return {c:qneg(z.c),r:z.r}; } if(x.t==='b'&&x.op==='*'&&isNum(x.l)) return {c:x.l.q,r:x.r}; if(x.t==='b'&&x.op==='/'&&isNum(x.r)&&x.r.q.n!==0n){ const z=coefOf(x.l); return {c:qdiv(z.c,x.r.q),r:z.r}; } return {c:Q1,r:x}; }
function withCoef(ac,r){ const top=ac.n===1n?r:Nb('*',Ni(ac.n),r); return ac.d===1n?top:Nb('/',top,Ni(ac.d)); }
function simp(a){
  switch(a.t){
    case 'n': { if(a.dec){ return a; } return a; }
    case 'f': case 'v': return a;
    case 'neg': { const e=simp(a.e); if(isNum(e)) return Nn(qneg(e.q)); if(e.t==='neg') return e.e; if(e.t==='f') return Nf(-e.v); return Ng(e); }
    case 'l': { const r=Nl(a.a.map(simp)); if(a.vec) r.vec=true; return r; }
    case 'r': return Nr(a.op,simp(a.l),simp(a.r));
    case 'c': { const ar=a.a.map(simp), r=Nc(a.n,ar);
      if(ar.length&&ar.every(x=>freeVars(x).size===0)&&!LAZY[a.n]&&(FNI[a.n])){ try{ const v=ev(r,{}); if(isQ(v)) return Nn(v); if(isS(v)) return v.ast; if(typeof v==='number'){ const cv=cleanF(v); if(Number.isInteger(cv)&&Math.abs(cv)<1e9&&ar.every(x=>x.t!=='f')) return Ni(cv); } }catch(e){} }
      return r; }
    case 'b': {
      const l=simp(a.l), r=simp(a.r);
      if(a.op==='+'||a.op==='-'){
        const items=[]; let k0=Q0, kf=0, hasF=false;
        const col=(x,s)=>{ if(x.t==='b'&&(x.op==='+'||x.op==='-')){ col(x.l,s); col(x.r,x.op==='-'?-s:s); return; } if(x.t==='f'){ kf+=s*x.v; hasF=true; return; }
          const z=coefOf(x), c=s<0?qneg(z.c):z.c; if(!z.r){ k0=qadd(k0,c); return; } const key=jkey(z.r), h=items.find(q=>q.k===key); if(h) h.c=qadd(h.c,c); else items.push({k:key,c:c,r:z.r}); };
        col(l,1); col(r,a.op==='-'?-1:1);
        items.forEach(it=>{ const r0=it.r; if(it.c.n===0n||!(r0.t==='b'&&r0.op==='^'&&r0.l.t==='c'&&r0.l.n==='sin'&&isNum(r0.r)&&r0.r.q.n===2n&&r0.r.q.d===1n)) return; const ck=jkey(Nb('^',Nc('cos',r0.l.a),Ni(2))), h=items.find(z=>z.k===ck&&qcmp(z.c,it.c)===0); if(h){ k0=qadd(k0,it.c); it.c=Q0; h.c=Q0; } });
        if(!hasF&&items.every(it=>it.c.n===0n)) return Nn(k0);
        let res=null; const put=(neg,term)=>{ res=res?Nb(neg?'-':'+',res,term):(neg?Ng(term):term); };
        items.forEach(it=>{ if(it.c.n===0n) return; put(it.c.n<0n,withCoef(qabs(it.c),it.r)); });
        if(hasF){ const tot=cleanF(qnum(k0)+kf); if(tot!==0||!res) put(tot<0,Nf(Math.abs(tot))); }
        else if(k0.n!==0n||!res) put(k0.n<0n,Nn(qabs(k0)));
        return res; }
      if(a.op==='*'||a.op==='/'){
        const mg=[]; let co=Q1, sign=1, cf=1, hasF=false;
        const addF=(base,ex)=>{ const k=jkey(base), hit=mg.find(z=>z.k===k); if(hit) hit.e=qadd(hit.e,ex); else mg.push({k:k,b:base,e:ex}); };
        const push=(x,inv)=>{
          if(x.t==='b'&&x.op==='*'){ push(x.l,inv); push(x.r,inv); }
          else if(x.t==='b'&&x.op==='/'){ push(x.l,inv); push(x.r,!inv); }
          else if(x.t==='neg'){ sign=-sign; push(x.e,inv); }
          else if(isNum(x)){ if(inv){ if(x.q.n===0n) throw uerr('Phép chia cho 0.'); co=qdiv(co,x.q); } else co=qmul(co,x.q); }
          else if(x.t==='f'){ if(inv){ if(x.v===0) throw uerr('Phép chia cho 0.'); cf/=x.v; } else cf*=x.v; hasF=true; }
          else if(x.t==='b'&&x.op==='^'&&isNum(x.r)) addF(x.l,inv?qneg(x.r.q):x.r.q);
          else addF(x,inv?QM1:Q1);
        };
        push(l,false); push(r,a.op==='/');
        if(co.n===0n||(hasF&&cf===0)) return Ni(0);
        const nu=[], de=[];
        mg.forEach(z=>{ if(z.e.n===0n) return; const pos=z.e.n>0n, e=qabs(z.e), f=e.n===1n&&e.d===1n?z.b:simp(Nb('^',z.b,Nn(e))); if(isNum(f)){ co=pos?qmul(co,f.q):qdiv(co,f.q); return; } (pos?nu:de).push(f); });
        if(sign<0) co=qneg(co);
        const prod=list=>{ let r0=null; list.forEach(f=>{ r0=r0?Nb('*',r0,f):f; }); return r0; }, N=prod(nu), D=prod(de);
        if(hasF){ const val=cleanF(qnum(co)*cf), av=Math.abs(val), top=N?(av===1?N:Nb('*',Nf(av),N)):Nf(av), res=D?Nb('/',top,D):top; return val<0?Ng(res):res; }
        const neg=co.n<0n, cn=babs(co.n), cd=co.d;
        if(!D&&!N) return Nn(co);
        const top=N?(cn===1n?N:Nb('*',Ni(cn),N)):Ni(cn), bot=D?(cd===1n?D:Nb('*',Ni(cd),D)):(cd===1n?null:Ni(cd)), res=bot?Nb('/',top,bot):top;
        return neg?Ng(res):res; }
      if(a.op==='^'){
        if(isNum(l)&&isNum(r)){ try{ const v=vpow(l.q,r.q); if(isQ(v)) return Nn(v); if(isS(v)) return v.ast; }catch(e){ if(e.user&&/chia cho 0/.test(e.message)) throw e; } }
        if(isOne(r)) return l; if(isZero(r)) return Ni(1); if(isOne(l)) return Ni(1);
        if(l.t==='c'&&l.n==='sqrt'&&isNum(r)&&qint(r.q)&&r.q.n%2n===0n) return simp(Nb('^',l.a[0],Nn(qm(r.q.n/2n))));
        if(l.t==='b'&&l.op==='^'&&isNum(l.r)&&isNum(r)&&qint(r.q)) return simp(Nb('^',l.l,Nn(qmul(l.r.q,r.q))));
        return Nb('^',l,r); }
    }
  }
  return a;
}
/* dạng chuẩn: nếu là đa thức thì khai triển và sắp xếp, nếu không thì rút gọn cấu trúc */
function canon(a){ try{ const p=polyOf(a); if(p) return polyAST(p); }catch(e){ if(e.user&&!/quá lớn/.test(e.message)) throw e; } return simp(a); }
/* ---------- Đạo hàm ký hiệu ---------- */
function dAST(a,x){
  const D=u=>dAST(u,x), M=(l,r)=>Nb('*',l,r), has=u=>hasVar(u,x);
  switch(a.t){
    case 'n': case 'f': return Ni(0);
    case 'v': return Ni(a.n===x?1:0);
    case 'neg': return Ng(D(a.e));
    case 'b': {
      const u=a.l, w=a.r;
      if(a.op==='+'||a.op==='-') return Nb(a.op,D(u),D(w));
      if(a.op==='*'){ if(!has(u)) return M(u,D(w)); if(!has(w)) return M(D(u),w); return Nb('+',M(D(u),w),M(u,D(w))); }
      if(a.op==='/'){ if(!has(w)) return Nb('/',D(u),w); if(!has(u)) return Ng(Nb('/',M(u,D(w)),Nb('^',w,Ni(2)))); return Nb('/',Nb('-',M(D(u),w),M(u,D(w))),Nb('^',w,Ni(2))); }
      if(a.op==='^'){
        if(!has(w)){ if(!has(u)) return Ni(0); return M(M(w,Nb('^',u,Nb('-',w,Ni(1)))),D(u)); }
        if(!has(u)){ if(u.t==='v'&&u.n==='e') return M(a,D(w)); return M(M(a,Nc('ln',[u])),D(w)); }
        return M(a,Nb('+',M(D(w),Nc('ln',[u])),Nb('/',M(w,D(u)),u))); }
      break; }
    case 'c': {
      if(defs.f[a.n]) return D(inlineDefs(a));
      const u=a.a[0], du=u?D(u):null, sq=z=>Nb('^',z,Ni(2));
      switch(a.n){
        case 'sin': return M(Nc('cos',[u]),du);
        case 'cos': return Ng(M(Nc('sin',[u]),du));
        case 'tan': return Nb('/',du,sq(Nc('cos',[u])));
        case 'cot': return Ng(Nb('/',du,sq(Nc('sin',[u]))));
        case 'ln': return Nb('/',du,u);
        case 'log': if(a.a.length===2) return Nb('/',D(a.a[1]),M(a.a[1],Nc('ln',[a.a[0]]))); return Nb('/',du,M(u,Nc('ln',[Ni(10)])));
        case 'exp': return M(a,du);
        case 'sqrt': return Nb('/',du,M(Ni(2),a));
        case 'cbrt': return D(Nb('^',u,Nn(qm(1,3))));
        case 'abs': return Nb('/',M(u,du),a);
        case 'asin': return Nb('/',du,Nc('sqrt',[Nb('-',Ni(1),sq(u))]));
        case 'acos': return Ng(Nb('/',du,Nc('sqrt',[Nb('-',Ni(1),sq(u))])));
        case 'atan': return Nb('/',du,Nb('+',Ni(1),sq(u)));
        case 'acot': return Ng(Nb('/',du,Nb('+',Ni(1),sq(u))));
        case 'sinh': return M(Nc('cosh',[u]),du);
        case 'cosh': return M(Nc('sinh',[u]),du);
        case 'tanh': return Nb('/',du,sq(Nc('cosh',[u])));
      }
      if(!a.a.some(has)) return Ni(0);
      throw uerr('Chưa lấy được đạo hàm của hàm "'+a.n+'".');
    }
  }
  throw uerr('Chưa lấy được đạo hàm của biểu thức này.');
}
/* ---------- Chuyển sang cú pháp của thư viện ký hiệu ---------- */
function toNerd(a){
  switch(a.t){
    case 'n': return a.q.d===1n?(a.q.n<0n?'('+a.q.n+')':String(a.q.n)):'('+a.q.n+'/'+a.q.d+')';
    case 'f': return '('+a.v+')';
    case 'v': return a.n==='inf'?'Infinity':a.n;
    case 'neg': return '(-'+toNerd(a.e)+')';
    case 'b': return '('+toNerd(a.l)+a.op+toNerd(a.r)+')';
    case 'r': return toNerd(a.l)+(a.op==='<='||a.op==='>='||a.op==='='||a.op==='<'||a.op==='>'?a.op:'=')+toNerd(a.r);
    case 'l': return '['+a.a.map(toNerd).join(',')+']';
    case 'c': { const ar=a.a.map(toNerd);
      switch(a.n){ case 'ln': return 'log('+ar[0]+')'; case 'log': return ar.length===2?'(log('+ar[1]+')/log('+ar[0]+'))':'log10('+ar[0]+')'; case 'exp': return '(e^('+ar[0]+'))'; case 'cbrt': return '(('+ar[0]+')^(1/3))'; case 'root': return '(('+ar[0]+')^(1/('+ar[1]+')))';
        case 'ncr': return '(factorial('+ar[0]+')/(factorial('+ar[1]+')*factorial(('+ar[0]+')-('+ar[1]+'))))'; case 'npr': return '(factorial('+ar[0]+')/factorial(('+ar[0]+')-('+ar[1]+')))'; }
      return a.n+'('+ar.join(',')+')'; }
  }
  throw uerr('Không chuyển được biểu thức.');
}
const fromNerd=str=>parse(String(str),{nerd:true});
function nerdEval(cmd){ if(typeof nerdamer==='undefined') throw uerr('Phép biến đổi ký hiệu này cần thư viện tính toán nhưng thư viện chưa tải được. Hãy tải lại trang.'); return nerdamer(cmd).toString(); }
/* ---------- Giá trị -> cây để hiển thị ---------- */
function cleanF(v){ if(!isFinite(v)) return v; const r=Number(v.toPrecision(12)); return Math.abs(r)<1e-13?0:r; }
function valAST(v){
  if(isQ(v)) return Nn(v); if(isS(v)) return v.ast;
  if(typeof v==='number'){ const c=cleanF(v); if(Number.isInteger(c)&&Math.abs(c)<1e15) return Ni(c); return Nf(c); }
  if(typeof v==='boolean') return {t:'txt',s:v?'Đúng':'Sai'};
  if(isL(v)){ const r=Nl(v.map(valAST)); if(v.vec) r.vec=true; return r; }
  if(v&&v.t) return v;
  throw uerr('Không hiển thị được kết quả.');
}
/* ---------- Hiển thị MathML theo cách viết của sách giáo khoa ---------- */
const XE=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const mo=s=>'<mo>'+XE(s)+'</mo>', mi=s=>'<mi>'+XE(s)+'</mi>', mn=s=>'<mn>'+XE(s)+'</mn>', mtext=s=>'<mtext>'+XE(s)+'</mtext>', mrow=function(){ return '<mrow>'+Array.prototype.join.call(arguments,'')+'</mrow>'; };
const mpar=s=>mrow('<mo fence="true" form="prefix" lspace="0" rspace="0">(</mo>',s,'<mo fence="true" form="postfix" lspace="0" rspace="0">)</mo>'), mfrac=(a,b)=>'<mfrac>'+mrow(a)+mrow(b)+'</mfrac>', msup=(a,b)=>'<msup>'+mrow(a)+mrow(b)+'</msup>', msub=(a,b)=>'<msub>'+mrow(a)+mrow(b)+'</msub>';
const IT='<mo>&#x2062;</mo>', AF='<mo>&#x2061;</mo><mspace width="0.16em"/>', THIN='<mspace width="0.17em"/>';
const GREEK={alpha:'α',beta:'β',gamma:'γ',delta:'δ',theta:'θ',lambda:'λ',mu:'μ',sigma:'σ',phi:'φ',omega:'ω',pi:'π',inf:'∞'};
const REL={'=':'=','<':'<','>':'>','<=':'≤','>=':'≥','!=':'≠'};
function mlId(n){ if(GREEK[n]) return n==='inf'?mi('∞'):mi(GREEK[n]); const m=n.match(/^([A-Za-z]+?)_?(\d+)$/); if(m) return msub(mi(m[1]),mn(m[2])); return mi(n); }
function mlFloat(v){ if(v!==v) return mtext('không xác định'); if(v===Infinity) return mrow(mo('+'),mi('∞')); if(v===-Infinity) return mrow(mo('−'),mi('∞'));
  const a=Math.abs(v), neg=v<0; let body;
  if(a!==0&&(a>=1e15||a<1e-6)){ const ex=Math.floor(Math.log10(a)), man=Number((a/Math.pow(10,ex)).toPrecision(10)); body=mrow(mn(String(man).replace('.',',')),mo('·'),msup(mn('10'),ex<0?mrow(mo('−'),mn(-ex)):mn(ex))); }
  else body=mn(String(Number(a.toPrecision(10))).replace('.',','));
  return neg?mrow(mo('−'),body):body; }
function mlQ(q){ const n=babs(q.n).toString(), body=q.d===1n?mn(n):mfrac(mn(n),mn(q.d.toString())); return q.n<0n?mrow(mo('−'),body):body; }
function termParts(a){ /* dấu và danh sách thừa số */
  let s=1; const f=[]; const push=x=>{ if(x.t==='b'&&x.op==='*'){ push(x.l); push(x.r); } else if(x.t==='neg'){ s=-s; push(x.e); } else f.push(x); }; push(a);
  if(f.length&&f[0].t==='n'&&f[0].q.n<0n&&!f[0].dec){ s=-s; f[0]=Nn(qneg(f[0].q)); } else if(f.length&&f[0].t==='f'&&f[0].v<0){ s=-s; f[0]=Nf(-f[0].v); }
  if(f.length>1&&isOne(f[0])&&!f[0].dec) f.shift();
  return {s:s,f:f};
}
function mlFactors(f){
  if(!f.length) return [mn('1'),4]; if(f.length===1) return ML(f[0]);
  let h='', prevP=0, prevNum=false;
  f.forEach((x,i)=>{ const r=ML(x); let s=r[0]; const num=x.t==='n'||x.t==='f'; if(r[1]<2||x.t==='neg'||(num&&r[1]<2.8)) s=mpar(s);
    if(i){ h+=(num||prevP===2.6)?mo('·'):(prevNum&&x.t==='b'&&x.op==='^'&&(x.l.t==='n'||x.l.t==='f'))?mo('·'):IT; if(r[1]===2.6||(x.t==='c'&&/^(ln|log|sin|cos|tan|cot|asin|acos|atan|acot)$/.test(x.n))) h+=THIN; }
    h+=s; prevP=r[1]; prevNum=num; });
  return [mrow(h),2];
}
function mlSum(a){
  const ts=[]; const col=(x,s)=>{ if(x.t==='b'&&(x.op==='+'||x.op==='-')){ col(x.l,s); col(x.r,x.op==='-'?-s:s); } else if(x.t==='neg') col(x.e,-s); else ts.push({s:s,a:x}); }; col(a,1);
  let h='';
  ts.forEach((t,i)=>{ const tp=termParts(t.a), sg=t.s*tp.s, r=mlFactors(tp.f), body=r[1]<2?mpar(r[0]):r[0]; h+=i?mo(sg<0?'−':'+')+body:(sg<0?mo('−'):'')+body; });
  return mrow(h);
}
const TRIG={sin:1,cos:1,tan:1,cot:1};
function simpleArg(a){ if(a.t==='v') return true; if(a.t==='c'&&(a.n==='abs'||a.n==='sqrt')) return true; if(a.t==='n') return a.q.n>=0n&&(a.q.d===1n||!!a.dec); if(a.t==='b'&&a.op==='*') return (a.l.t==='n'&&a.l.q.n>0n&&a.l.q.d===1n||a.l.t==='v')&&a.r.t==='v'; if(a.t==='b'&&a.op==='^') return a.l.t==='v'&&a.r.t==='n'; return false; }
const applyF=(nameH,arg)=>simpleArg(arg)?[mrow(nameH,AF,ML(arg)[0]),2.6]:[mrow(nameH,AF,mpar(ML(arg)[0])),4];
function mlInt(f,x,lo,hi){ const body=ML(f), b=body[1]<2?mpar(body[0]):body[0], sign=lo!==undefined?'<msubsup><mo>∫</mo>'+mrow(lo)+mrow(hi)+'</msubsup>':mo('∫'); return mrow(sign,b,'<mspace width="0.17em"/>',mi('d'),mi(x)); }
function mlBig(sym,k,lo,hi,f){ const b=ML(f); return mrow('<munderover><mo>'+sym+'</mo>'+mrow(mi(k),mo('='),lo)+mrow(hi)+'</munderover>',b[1]<2?mpar(b[0]):b[0]); }
function mlLim(x,toH,f){ const b=ML(f); return mrow('<munder><mi>lim</mi>'+mrow(mi(x),mo('→'),toH)+'</munder>',AF,b[1]<2.5?mpar(b[0]):b[0]); }
function mlPrime(f,n){ const b=ML(f), base=b[1]<4?mpar(b[0]):b[0]; return n<=3?msup(base,mo(['′','″','‴'][n-1])):msup(base,mpar(mn(n))); }
function mlCases(rows,open){ return mrow('<mo fence="true" stretchy="true" lspace="0" rspace="0.1em">'+open+'</mo>','<mtable columnalign="left" displaystyle="true" rowspacing="0.5em">'+rows.map(r=>'<mtr><mtd>'+r+'</mtd></mtr>').join('')+'</mtable>'); }
function mlSet(o){ /* {ivs:[{lo,hi,loC,hiC}], pts:[]} với lo/hi là mã MathML hoặc null (vô cực) */
  const fo=(c,pre)=>'<mo fence="true" form="'+(pre?'prefix':'postfix')+'" lspace="0" rspace="0">'+c+'</mo>';
  const parts=o.ivs.map(v=>mrow(fo(v.lo!==null&&v.loC?'[':'(',true),v.lo===null?mrow(mo('−'),mi('∞')):v.lo,mo(';'),v.hi===null?mrow(mo('+'),mi('∞')):v.hi,fo(v.hi!==null&&v.hiC?']':')',false)));
  if(o.ivs.length===1&&o.ivs[0].lo===null&&o.ivs[0].hi===null&&!o.pts.length) return '<mi mathvariant="normal">ℝ</mi>';
  if(o.pts.length) parts.push(mrow(mo('{'),o.pts.join(mo(';')),mo('}')));
  return parts.length?parts.join(mo('∪')):mo('∅');
}
function ML(a){
  switch(a.t){
    case 'n': if(a.dec) return [mn(a.dec.replace('.',',')),4]; if(a.q.n<0n) return [mlQ(a.q),2.5]; return [mlQ(a.q),a.q.d===1n?4:2.8];
    case 'f': return [mlFloat(a.v),a.v<0?2.5:4];
    case 'v': return [mlId(a.n),4];
    case 'txt': return [mtext(a.s),4];
    case 'ml': return [a.h,a.p===undefined?4:a.p];
    case 'neg': { const r=ML(a.e); return [mrow(mo('−'),r[1]<2?mpar(r[0]):r[0]),2.5]; }
    case 'r': if(a.op==='and') return [mrow(ML(a.l.l)[0],mo(REL[a.l.op]),ML(a.l.r)[0],mo(REL[a.r.op]),ML(a.r.r)[0]),0]; return [mrow(ML(a.l)[0],mo(REL[a.op]||a.op),ML(a.r)[0]),0];
    case 'l': {
      if(a.a.length&&a.a.every(r=>r.t==='l'&&r.a.length===a.a[0].a.length&&r.a.length>0)) return [mrow('<mo fence="true" lspace="0" rspace="0">(</mo>','<mtable>'+a.a.map(r=>'<mtr>'+r.a.map(c=>'<mtd>'+ML(c)[0]+'</mtd>').join('')+'</mtr>').join('')+'</mtable>','<mo fence="true" lspace="0" rspace="0">)</mo>'),4];
      const inner=a.a.map(x=>ML(x)[0]).join(mo(';')); return [a.vec?mpar(inner):mrow(mo('{'),inner,mo('}')),4]; }
    case 'b': {
      if(a.op==='+'||a.op==='-') return [mlSum(a),1];
      if(a.op==='*'){ const tp=termParts(a), r=mlFactors(tp.f); return tp.s<0?[mrow(mo('−'),r[1]<2?mpar(r[0]):r[0]),2.5]:r; }
      if(a.op==='/') return [mfrac(ML(a.l)[0],ML(a.r)[0]),2.8];
      /* lũy thừa */
      const b=a.l, e=a.r;
      if(e.t==='n'&&!e.dec&&e.q.n===1n&&e.q.d===2n) return ['<msqrt>'+ML(b)[0]+'</msqrt>',4];
      if(e.t==='n'&&!e.dec&&e.q.n===1n&&e.q.d>2n&&e.q.d<10n) return ['<mroot>'+mrow(ML(b)[0])+mn(e.q.d.toString())+'</mroot>',4];
      if(b.t==='c'&&TRIG[b.n]&&b.a.length===1&&e.t==='n'&&qint(e.q)&&e.q.n>1n){ const r=applyF(msup(mi(b.n),mn(e.q.n.toString())),b.a[0]); return r; }
      const br=ML(b); return [msup(br[1]<3.5?mpar(br[0]):br[0],ML(e)[0]),3];
    }
    case 'c': {
      const A=a.a, n=a.n, h0=A[0]?ML(A[0])[0]:'';
      switch(n){
        case 'sqrt': return ['<msqrt>'+h0+'</msqrt>',4];
        case 'cbrt': return ['<mroot>'+mrow(h0)+mn('3')+'</mroot>',4];
        case 'root': case 'nthroot': if(A.length===2) return ['<mroot>'+mrow(h0)+mrow(ML(A[1])[0])+'</mroot>',4]; break;
        case 'abs': return [mrow('<mo fence="true" lspace="0" rspace="0">|</mo>',h0,'<mo fence="true" lspace="0" rspace="0">|</mo>'),4];
        case 'factorial': case 'fact': { const r=ML(A[0]); return [mrow(r[1]<4?mpar(r[0]):r[0],mo('!')),3.5]; }
        case 'exp': return [msup(mi('e'),h0),3];
        case 'ln': case 'sin': case 'cos': case 'tan': case 'cot': case 'sinh': case 'cosh': case 'tanh': if(A.length===1) return applyF(mi(n),A[0]); break;
        case 'asin': case 'acos': case 'atan': case 'acot': if(A.length===1) return applyF(mi('arc'+n.slice(1)),A[0]); break;
        case 'log': if(A.length===1) return applyF(mi('log'),A[0]); if(A.length===2) return applyF(msub(mi('log'),h0),A[1]); break;
        case 'log10': if(A.length===1) return applyF(mi('log'),A[0]); break;
        case 'ncr': if(A.length===2) return ['<msubsup><mi>C</mi>'+mrow(h0)+mrow(ML(A[1])[0])+'</msubsup>',4]; break;
        case 'npr': if(A.length===2) return ['<msubsup><mi>A</mi>'+mrow(h0)+mrow(ML(A[1])[0])+'</msubsup>',4]; break;
        case 'integrate': if(A.length===2&&A[1].t==='v') return [mlInt(A[0],A[1].n),1.5]; break;
        case 'defint': if(A.length===4&&A[3].t==='v') return [mlInt(A[0],A[3].n,ML(A[1])[0],ML(A[2])[0]),1.5]; break;
        case 'diff': if(A.length>=1) return [mlPrime(A[0],A[2]&&A[2].t==='n'?Number(A[2].q.n):1),3.5]; break;
        case 'limit': if(A.length===3&&A[1].t==='v') return [mlLim(A[1].n,ML(A[2])[0],A[0]),2.6]; break;
        case 'sum': case 'product': if(A.length===4&&A[1].t==='v') return [mlBig(n==='sum'?'∑':'∏',A[1].n,ML(A[2])[0],ML(A[3])[0],A[0]),1.5]; break;
      }
      const nm=(CMDLAB[n]||n); return [mrow(n.length===1?mi(n):'<mi mathvariant="normal">'+XE(nm)+'</mi>',AF,mpar(A.map(x=>ML(x)[0]).join(mo(';')))),4];
    }
  }
  return [mtext('?'),4];
}
const CMDLAB={};
const mml=a=>ML(a)[0];
const MATH=h=>'<math displaystyle="true">'+h+'</math>';
/* ================= HÀM VÀ LỆNH ================= */
const REG=[]; /* {g,name,syn,d,ex,al} */
function R(g,name,syn,d,ex,al){ REG.push({g:g,name:name,syn:syn,d:d,ex:ex,al:al||''}); const k=name.toLowerCase(); FNAMES.add(k); CMDLAB[k]=name; (al||'').split(',').forEach(a=>{ a=a.trim(); if(a){ CANON[a.toLowerCase()]=k; } }); }
const rad=x=>angDeg?x*Math.PI/180:x, unrad=x=>angDeg?x*180/Math.PI:x;
/* ----- số học BigInt ----- */
function modpow(b,e,m){ let r=1n; b%=m; if(b<0n) b+=m; while(e>0n){ if(e&1n) r=r*b%m; b=b*b%m; e>>=1n; } return r; }
function isPrimeB(n){ if(n<2n) return false; const sp=[2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n]; for(const p of sp){ if(n===p) return true; if(n%p===0n) return false; }
  let d=n-1n, s=0; while(d%2n===0n){ d/=2n; s++; }
  for(const a of sp){ let x=modpow(a,d,n); if(x===1n||x===n-1n) continue; let comp=true; for(let i=1;i<s;i++){ x=x*x%n; if(x===n-1n){ comp=false; break; } } if(comp) return false; } return true; }
function factorB(n){ const out=[]; n=babs(n); if(n<2n) return out; const add=(p,c)=>{ const h=out.find(z=>z[0]===p); if(h) h[1]+=c; else out.push([p,c]); };
  for(let p=2n;p*p<=n&&p<1000000n;p+=(p===2n?1n:2n)){ let c=0; while(n%p===0n){ n/=p; c++; } if(c) add(p,c); }
  const rec=m=>{ if(m===1n) return; if(isPrimeB(m)){ add(m,1); return; } let x=2n,y=2n,d=1n,c=1n; const f=v=>(v*v+c)%m; for(let it=0;it<200000&&d===1n;it++){ x=f(x); y=f(f(y)); d=bgcd(babs(x-y),m); if(d===m){ c++; x=2n; y=2n; d=1n; } }
    if(d===1n||d===m) throw uerr('Số quá lớn, chưa phân tích được.'); rec(d); rec(m/d); };
  rec(n); out.sort((a,b)=>a[0]<b[0]?-1:1); return out; }
function factAST(n){ const f=factorB(n); let r=null; f.forEach(z=>{ const t=z[1]===1?Ni(z[0]):Nb('^',Ni(z[0]),Ni(z[1])); r=r?Nb('*',r,t):t; }); return n<0n?Ng(r||Ni(1)):(r||Ni(n)); }
function factBig(n){ if(n<0n) throw uerr('Giai thừa chỉ tính cho số tự nhiên.'); if(n>3000n) throw uerr('Số quá lớn để tính giai thừa.'); let r=1n; for(let i=2n;i<=n;i++) r*=i; return r; }
function ncrB(n,k){ if(k<0n||k>n) return 0n; if(k>n-k) k=n-k; let r=1n; for(let i=1n;i<=k;i++) r=r*(n-k+i)/i; return r; }
/* ----- trợ giúp ----- */
const flat=a=>a.length===1&&isL(a[0])?a[0]:a;
const allQ=l=>l.every(isQ);
const qsum=l=>l.reduce((s,x)=>qadd(s,x),Q0);
const fsum=l=>l.reduce((s,x)=>s+toF(x),0);
const sortV=l=>l.slice().sort((a,b)=>toF(a)-toF(b));
function medianV(s){ const n=s.length; if(!n) throw uerr('Danh sách rỗng.'); return n%2?s[(n-1)/2]:vdiv(vadd(s[n/2-1],s[n/2]),qm(2)); }
function needList(v,min){ if(!isL(v)) throw uerr('Chỗ này cần một danh sách, ví dụ [1, 2, 3].'); if(v.length<(min||1)) throw uerr('Danh sách chưa đủ phần tử.'); return v; }
function varP(l,sample){ l=needList(l,sample?2:1); const n=l.length; if(allQ(l)){ const m=qdiv(qsum(l),qm(n)); return qdiv(l.reduce((s,x)=>{ const d=qsub(x,m); return qadd(s,qmul(d,d)); },Q0),qm(sample?n-1:n)); } const f=l.map(toF), m=f.reduce((a,b)=>a+b,0)/n; return f.reduce((s,x)=>s+(x-m)*(x-m),0)/(sample?n-1:n); }
const sqrtV=v=>{ if(isQ(v)){ if(v.n<0n) return NaN; const r=qroot(v,2n); if(r) return r; const s=surdOf(v); if(s) return s; } return Math.sqrt(toF(v)); };
function needMat(m){ if(!isMat(m)) throw uerr('Chỗ này cần một ma trận, ví dụ [[1, 2], [3, 4]].'); return m.map(r=>r.map(toQ)); }
function rrefQ(M,stopAtRef){ const A=M.map(r=>r.slice()), rows=A.length, cols=A[0].length; let rk=0, det=Q1; const piv=[];
  for(let c=0;c<cols&&rk<rows;c++){ let p=-1; for(let r=rk;r<rows;r++) if(A[r][c].n!==0n){ p=r; break; } if(p<0) continue; if(p!==rk){ const t=A[p]; A[p]=A[rk]; A[rk]=t; det=qneg(det); }
    const pv=A[rk][c]; det=qmul(det,pv); A[rk]=A[rk].map(x=>qdiv(x,pv));
    for(let r=0;r<rows;r++){ if(r===rk||(stopAtRef&&r<rk)) continue; const f=A[r][c]; if(f.n!==0n) A[r]=A[r].map((x,j)=>qsub(x,qmul(f,A[rk][j]))); }
    piv.push(c); rk++; }
  return {A:A,rank:rk,det:rk===rows&&rows===cols?det:Q0,piv:piv}; }
function matInv(m){ const M=needMat(m), n=M.length; if(n!==M[0].length) throw uerr('Chỉ ma trận vuông mới có nghịch đảo.'); const aug=M.map((r,i)=>r.concat(r.map((_,j)=>i===j?Q1:Q0))), res=rrefQ(aug); for(let i=0;i<n;i++) if(res.piv[i]!==i) throw uerr('Ma trận không khả nghịch (định thức bằng 0).'); return res.A.map(r=>r.slice(n)); }
const vecOf=v=>{ if(!isL(v)||!v.length||v.some(isL)) throw uerr('Chỗ này cần một vectơ hoặc điểm, ví dụ (1, 2, 3).'); return v; };
function dotV(u,w){ u=vecOf(u); w=vecOf(w); if(u.length!==w.length) throw uerr('Hai vectơ không cùng số chiều.'); return u.reduce((s,x,i)=>vadd(s,vmul(x,w[i])),Q0); }
const asVec=l=>{ l.vec=true; return l; };
const phi=z=>{ if(z<-9) return 0; if(z>9) return 1; const g=t=>Math.exp(-t*t/2)/Math.sqrt(2*Math.PI); return 0.5+(z>=0?1:-1)*simpson(g,0,Math.abs(z)); };
const invPhi=p=>{ if(!(p>0&&p<1)) throw uerr('Xác suất phải nằm giữa 0 và 1.'); let lo=-10,hi=10; for(let i=0;i<80;i++){ const m=(lo+hi)/2; if(phi(m)<p) lo=m; else hi=m; } return (lo+hi)/2; };
const chkP=(p,open)=>{ const v=toF(p); if(!(v>=0&&v<=1)||(open&&v===0)) throw uerr('Xác suất p phải từ 0 đến 1.'); }, chkPos=(v,t)=>{ if(!(toF(v)>0)) throw uerr(t+' phải là số dương.'); }, chkN=(n,t)=>{ if(toI(n)<0n) throw uerr(t+' phải là số tự nhiên.'); };
function binomPdf(k,n,p){ chkP(p); chkN(n,'Số phép thử n'); k=toI(k); n=toI(n); if(k<0n||k>n) return Q0; const c=qm(ncrB(n,k)); if(isQ(p)) return qmul(c,qmul(qpow(p,k),qpow(qsub(Q1,p),n-k))); const f=toF(p); return qnum(c)*Math.pow(f,Number(k))*Math.pow(1-f,Number(n-k)); }
function rangeSum(lo,hi,f){ let a=toI(lo), b=toI(hi), s=Q0; if(b-a>100000n) throw uerr('Khoảng quá rộng.'); for(let k=a;k<=b;k++) s=vadd(s,f(qm(k))); return s; }
const poisPdf=(k,lam)=>{ chkPos(lam,'Tham số λ'); k=Number(toI(k)); const l=toF(lam); if(k<0) return 0; let r=Math.exp(-l); for(let i=1;i<=k;i++) r*=l/i; return r; };
function hyperPdf(x,n,M,N){ x=toI(x); n=toI(n); M=toI(M); N=toI(N); if(n<0n||M<0n||N<1n||n>N||M>N) throw uerr('Phân phối siêu bội cần 0 ≤ n ≤ N và 0 ≤ M ≤ N.'); if(x<0n||x>n||x>M||n-x>N-M) return Q0; return qdiv(qm(ncrB(M,x)*ncrB(N-M,n-x)),qm(ncrB(N,n))); }
function fitPoly(xs,ys,deg){ xs=needList(xs,2).map(toQ); ys=needList(ys,2).map(toQ); if(xs.length!==ys.length) throw uerr('Hai danh sách phải cùng độ dài.'); const d=Number(toI(deg)); if(d<1||d>6||xs.length<=d) throw uerr('Bậc không phù hợp với số điểm dữ liệu.');
  const A=[]; for(let i=0;i<=d;i++){ const row=[]; for(let j=0;j<=d;j++) row.push(xs.reduce((s,x)=>qadd(s,qpow(x,BigInt(i+j))),Q0)); row.push(xs.reduce((s,x,k)=>qadd(s,qmul(qpow(x,BigInt(i)),ys[k])),Q0)); A.push(row); }
  const res=rrefQ(A); if(res.rank<=d) throw uerr('Dữ liệu không đủ để xác định đa thức.'); return res.A.map(r=>r[d+1]); }
function linFit(X,Y){ const n=X.length, mx=X.reduce((a,b)=>a+b,0)/n, my=Y.reduce((a,b)=>a+b,0)/n; let sxx=0,sxy=0; X.forEach((x,i)=>{ sxx+=(x-mx)*(x-mx); sxy+=(x-mx)*(Y[i]-my); }); if(!sxx) throw uerr('Các giá trị x phải khác nhau.'); const a=sxy/sxx; return [a,my-a*mx]; }
const eqAST=(l,r)=>Nr('=',l,r);
const symV=(ast,f)=>({ast:ast,f:f});
/* ----- hàm số thực (dùng cho đồ thị) ----- */
Object.assign(FNF,{
  sin:x=>Math.sin(rad(x)), cos:x=>Math.cos(rad(x)), tan:x=>Math.tan(rad(x)), cot:x=>1/Math.tan(rad(x)),
  asin:x=>unrad(Math.asin(x)), acos:x=>unrad(Math.acos(x)), atan:x=>unrad(Math.atan(x)), acot:x=>unrad(Math.PI/2-Math.atan(x)),
  sinh:Math.sinh, cosh:Math.cosh, tanh:Math.tanh, ln:Math.log, exp:Math.exp, sqrt:Math.sqrt, cbrt:Math.cbrt, abs:Math.abs,
  log:(a,b)=>b===undefined?Math.log10(a):Math.log(b)/Math.log(a), log10:Math.log10, log2:Math.log2,
  root:(x,n)=>x<0&&n%2===1?-Math.pow(-x,1/n):Math.pow(x,1/n),
  sign:Math.sign, floor:Math.floor, ceil:Math.ceil, round:(x,n)=>{ const p=Math.pow(10,n||0); return Math.round(x*p)/p; }, int:Math.trunc, frac:x=>x-Math.trunc(x),
  min:function(){ return Math.min.apply(null,arguments); }, max:function(){ return Math.max.apply(null,arguments); }, mod:(a,b)=>a-b*Math.floor(a/b),
  factorial:x=>{ if(x<0||!Number.isInteger(x)) return NaN; let r=1; for(let i=2;i<=x;i++) r*=i; return r; }
});
/* ----- hàm tính đúng ----- */
const f1=fn=>a=>{ if(a.length!==1) throw uerr('Hàm này nhận đúng một đối số.'); if(isL(a[0])) return a[0].map(x=>f1(fn)([x])); return fn(toF(a[0])); };
['sinh','cosh','tanh','ln','exp','cbrt','log10','log2'].forEach(k=>{ FNI[k]=f1(FNF[k]); });
/* giá trị lượng giác đặc biệt, tính đúng */
function exactTrig(name,x){
  const r=x/Math.PI, t=Math.round(r*12); if(Math.abs(r*12-t)>1e-9||Math.abs(t)>1e6||(t%2!==0&&t%3!==0)) return undefined;
  const sinK=kk=>{ kk=((kk%24)+24)%24; let sg=1; if(kk>12){ kk=24-kk; sg=-1; } if(kk>6) kk=12-kk; return [sg,kk]; };
  const sv=(sg,kk)=>{ if(kk===0) return Q0; if(kk===2) return qm(sg,2); if(kk===6) return qm(sg); const m=kk===3?2n:3n; return {ast:surdAST(Q0,qm(sg,2),m),f:sg*Math.sqrt(Number(m))/2}; };
  if(name==='sin'){ const z=sinK(t); return sv(z[0],z[1]); }
  if(name==='cos'){ const z=sinK(t+6); return sv(z[0],z[1]); }
  const k=((t%12)+12)%12, kk=name==='tan'?k:((6-k)%12+12)%12, r3=sg=>({ast:surdAST(Q0,qm(sg),3n),f:sg*Math.sqrt(3)}), r33=sg=>({ast:surdAST(Q0,qm(sg,3),3n),f:sg*Math.sqrt(3)/3});
  return kk===0?Q0:kk===2?r33(1):kk===3?Q1:kk===4?r3(1):kk===6?NaN:kk===8?r3(-1):kk===9?QM1:r33(-1);
}
function exactArc(name,v){
  const tab=[[0,0],[0.5,2],[Math.SQRT2/2,3],[Math.sqrt(3)/2,4],[1,6]]; let k=null;
  if(name==='atan'){ const tt=[[0,0],[Math.sqrt(3)/3,2],[1,3],[Math.sqrt(3),4]]; const h=tt.find(z=>Math.abs(Math.abs(v)-z[0])<1e-12); if(!h) return undefined; k=(v<0?-1:1)*h[1]; }
  else { const h=tab.find(z=>Math.abs(Math.abs(v)-z[0])<1e-12); if(!h) return undefined; k=(v<0?-1:1)*h[1]; if(name==='acos') k=6-k; }
  if(angDeg) return qm(k*15); if(k===0) return Q0; const q=qm(k,12), an=babs(q.n), top=an===1n?Nv('pi'):Nb('*',Ni(an),Nv('pi')), ast=q.d===1n?top:Nb('/',top,Ni(q.d));
  return {ast:q.n<0n?Ng(ast):ast,f:k*Math.PI/12};
}
['sin','cos','tan','cot'].forEach(k=>{ FNI[k]=a=>{ if(a.length!==1) throw uerr('Hàm này nhận đúng một đối số.'); if(isL(a[0])) return a[0].map(x=>FNI[k]([x])); const x=rad(toF(a[0])), e=exactTrig(k,x); return e!==undefined?e:FNF[k](toF(a[0])); }; });
['asin','acos','atan'].forEach(k=>{ FNI[k]=a=>{ if(a.length!==1) throw uerr('Hàm này nhận đúng một đối số.'); if(isL(a[0])) return a[0].map(x=>FNI[k]([x])); const e=exactArc(k,toF(a[0])); return e!==undefined?e:FNF[k](toF(a[0])); }; });
FNI.acot=a=>{ if(a.length!==1) throw uerr('Hàm này nhận đúng một đối số.'); const x=toF(a[0]), e=x===0?undefined:exactArc('atan',Math.abs(x)); if(x===0) return exactArc('acos',0); if(e===undefined) return FNF.acot(x); if(angDeg) return x>0?qsub(qm(90),e):qadd(qm(90),e); return exactArc('acos',Math.cos(Math.PI/2-Math.atan(x))); };
FNAMES.add('acot'); CANON.arccot=CANON.arccotg='acot'; CANON.lg='log'; CANON.arctg='atan'; CANON.tg='tan'; CANON.cotg='cot';
Object.assign(FNI,{
  sqrt:a=>isL(a[0])?a[0].map(sqrtV):sqrtV(a[0]),
  log:a=>{ if(a.length===2){ if(isQ(a[0])&&isQ(a[1])&&qint(a[0])&&a[0].n>1n&&a[1].n>0n){ let k=0n, v=a[1]; const b=a[0]; while(qcmp(v,Q1)>0&&k<400n){ v=qdiv(v,b); k++; } while(qcmp(v,Q1)<0&&k>-400n){ v=qmul(v,b); k--; } if(v.n===1n&&v.d===1n) return qm(k); } return Math.log(toF(a[1]))/Math.log(toF(a[0])); } if(isQ(a[0])&&a[0].n>0n){ let k=0n, v=a[0]; const b=qm(10); while(qcmp(v,Q1)>0&&k<400n){ v=qdiv(v,b); k++; } while(qcmp(v,Q1)<0&&k>-400n){ v=qmul(v,b); k--; } if(v.n===1n&&v.d===1n) return qm(k); } return Math.log10(toF(a[0])); },
  root:a=>{ if(isQ(a[0])&&isQ(a[1])&&qint(a[1])&&a[1].n>0n){ const r=qroot(a[0],a[1].n); if(r) return r; } return FNF.root(toF(a[0]),toF(a[1])); },
  abs:a=>isL(a[0])?a[0].map(x=>FNI.abs([x])):isQ(a[0])?qabs(a[0]):Math.abs(toF(a[0])),
  sign:a=>qm(Math.sign(toF(a[0]))),
  floor:a=>isQ(a[0])?qm(a[0].n>=0n||qint(a[0])?a[0].n/a[0].d:a[0].n/a[0].d-1n):Math.floor(toF(a[0])),
  ceil:a=>isQ(a[0])?qneg(FNI.floor([qneg(a[0])])):Math.ceil(toF(a[0])),
  int:a=>isQ(a[0])?qm(a[0].n/a[0].d):Math.trunc(toF(a[0])),
  frac:a=>isQ(a[0])?qsub(a[0],qm(a[0].n/a[0].d)):toF(a[0])-Math.trunc(toF(a[0])),
  round:a=>{ const n=a.length>1?Number(toI(a[1])):0; if(isL(a[0])) return a[0].map(x=>FNI.round([x,qm(n)])); if(isQ(a[0])&&n>=0&&n<=30){ const p=10n**BigInt(n), x=a[0], t=x.n*p*2n+x.d*(x.n<0n?-1n:1n), q=qm(t/(2n*x.d),p); return n===0?q:qnum(q); } return FNF.round(toF(a[0]),n); },
  sround:a=>{ const x=toF(a[0]), n=a.length>1?Number(toI(a[1])):10; return Number(x.toPrecision(Math.max(1,Math.min(15,n)))); },
  factorial:a=>qm(factBig(toI(a[0]))),
  ncr:a=>{ const n=toI(a[0]), k=toI(a[1]); if(n<0n||k<0n) throw uerr('Tổ hợp chỉ tính cho số tự nhiên.'); if(n>100000n) throw uerr('Số quá lớn.'); return qm(ncrB(n,k)); },
  npr:a=>{ const n=toI(a[0]), k=toI(a[1]); if(n<0n||k<0n||k>n) return Q0; if(n>3000n) throw uerr('Số quá lớn.'); let r=1n; for(let i=0n;i<k;i++) r*=n-i; return qm(r); },
  gcd:a=>{ const l=flat(a).map(toI); if(!l.length) throw uerr('Cần ít nhất một số.'); return qm(l.reduce((g,x)=>bgcd(g,x),0n)); },
  lcm:a=>{ const l=flat(a).map(toI); return qm(l.reduce((m,x)=>x===0n?0n:babs(m*x)/bgcd(m,x),1n)); },
  mod:a=>{ if(isQ(a[0])&&isQ(a[1])){ if(a[1].n===0n) throw uerr('Phép chia cho 0.'); const q=FNI.floor([qdiv(a[0],a[1])]); return qsub(a[0],qmul(q,a[1])); } return FNF.mod(toF(a[0]),toF(a[1])); },
  div:a=>FNI.floor([vdiv(a[0],a[1])]),
  modexp:a=>qm(modpow(toI(a[0]),toI(a[1]),toI(a[2]))),
  extendedgcd:a=>{ let x0=1n,y0=0n,x1=0n,y1=1n, r0=toI(a[0]), r1=toI(a[1]); while(r1!==0n){ const q=r0/r1; [r0,r1]=[r1,r0-q*r1]; [x0,x1]=[x1,x0-q*x1]; [y0,y1]=[y1,y0-q*y1]; } if(r0<0n){ r0=-r0; x0=-x0; y0=-y0; } return [qm(r0),qm(x0),qm(y0)]; },
  isprime:a=>isL(a[0])?a[0].map(x=>isPrimeB(toI(x))):isPrimeB(toI(a[0])),
  nextprime:a=>{ let n=toI(FNI.floor([a[0]]))+1n; if(n<2n) n=2n; while(!isPrimeB(n)) n++; return qm(n); },
  prevprime:a=>{ let n=toI(FNI.ceil([a[0]]))-1n; while(n>=2n&&!isPrimeB(n)) n--; if(n<2n) throw uerr('Không có số nguyên tố nào nhỏ hơn.'); return qm(n); },
  primefactors:a=>{ const n=toI(a[0]); if(babs(n)<2n) return qm(n); const r=symV(factAST(n),qnum(qm(n))); r.na=true; return r; },
  factors:a=>factorB(toI(a[0])).map(z=>[qm(z[0]),qm(z[1])]),
  divisors:a=>{ if(toI(a[0])===0n) throw uerr('Số 0 có vô số ước.'); const d=divisorsBig(toI(a[0]),20000); if(!d) throw uerr('Số có quá nhiều ước hoặc quá lớn.'); return d.map(x=>qm(x)); },
  divisorcount:a=>qm(factorB(toI(a[0])).reduce((s,z)=>s*(z[1]+1),1)),
  divisorssum:a=>{ const d=divisorsBig(toI(a[0]),20000); if(!d) throw uerr('Số quá lớn.'); return qm(d.reduce((s,x)=>s+x,0n)); },
  tofrac:a=>{ if(isL(a[0])) return a[0].map(x=>FNI.tofrac([x])); if(isQ(a[0])) return a[0]; const q=qfromFloat(toF(a[0]),1e7); if(!q) throw uerr('Không đổi được số này thành phân số đơn giản.'); return q; },
  propfrac:a=>{ const q=toQ(FNI.tofrac([a[0]])); if(qint(q)||babs(q.n)<q.d) return q; const ip=babs(q.n)/q.d, fr=qm(babs(q.n)%q.d,q.d); return symV({t:'ml',h:mrow(q.n<0n?mo('−'):'',mn(ip.toString()),mfrac(mn(fr.n.toString()),mn(fr.d.toString()))),p:2.5},qnum(q)); },
  todec:a=>toF(a[0]),
  todeg:a=>toF(a[0])*180/Math.PI, torad:a=>toF(a[0])*Math.PI/180,
  dms:a=>vadd(vadd(toQ(a[0]),qdiv(toQ(a[1]||Q0),qm(60))),qdiv(toQ(a[2]||Q0),qm(3600))),
  todms:a=>{ const x=toF(a[0]), s=x<0?-1:1; let t=Math.abs(x), d=Math.floor(t+1e-12); t=(t-d)*60; let m=Math.floor(t+1e-9); let sec=Number(((t-m)*60).toFixed(2)); if(sec>=60){ sec=0; m++; } if(m>=60){ m=0; d++; } return symV({t:'ml',h:mrow(s<0?mo('−'):'',mn(d),mo('°'),mn(m),mo('′'),mn(String(sec).replace('.',',')),mo('″'))},x); },
  min:a=>sortV(flat(a))[0], max:a=>{ const s=sortV(flat(a)); if(!s.length) throw uerr('Danh sách rỗng.'); return s[s.length-1]; },
  mean:a=>{ const l=needList(flat(a)); return allQ(l)?qdiv(qsum(l),qm(l.length)):fsum(l)/l.length; },
  median:a=>medianV(sortV(needList(flat(a)))),
  mode:a=>{ const l=needList(flat(a)), c=new Map(); l.forEach(x=>{ const k=String(toF(x)); c.set(k,(c.get(k)||{v:x,n:0})); c.get(k).n++; }); const mx=Math.max.apply(null,Array.from(c.values()).map(z=>z.n)); const r=Array.from(c.values()).filter(z=>z.n===mx).map(z=>z.v); if(r.length>1&&r.length===c.size) return []; /* mọi giá trị cùng tần số: không có mốt */ return r.length===1?r[0]:sortV(r); },
  variance:a=>varP(flat(a),false), svariance:a=>varP(flat(a),true),
  stdev:a=>sqrtV(varP(flat(a),false)), sstdev:a=>sqrtV(varP(flat(a),true)),
  range:a=>{ const s=sortV(needList(flat(a))); return vadd(s[s.length-1],s[0],true); },
  q1:a=>{ const s=sortV(needList(flat(a),2)); return medianV(s.slice(0,Math.floor(s.length/2))); },
  q3:a=>{ const s=sortV(needList(flat(a),2)); return medianV(s.slice(s.length-Math.floor(s.length/2))); },
  percentile:a=>{ const s=sortV(needList(a[0])), p=toF(a[1]); if(!(p>=0&&p<=100)) throw uerr('Phần trăm phải từ 0 đến 100.'); const pos=p/100*(s.length-1), i=Math.floor(pos), fr=pos-i; return i+1<s.length?toF(s[i])+(toF(s[i+1])-toF(s[i]))*fr:s[i]; },
  covariance:a=>{ const X=needList(a[0]).map(toF), Y=needList(a[1]).map(toF); if(X.length!==Y.length) throw uerr('Hai danh sách phải cùng độ dài.'); const n=X.length, mx=X.reduce((p,c)=>p+c,0)/n, my=Y.reduce((p,c)=>p+c,0)/n; return X.reduce((s,x,i)=>s+(x-mx)*(Y[i]-my),0)/n; },
  correlation:a=>{ const c=FNI.covariance(a); return c/Math.sqrt(toF(varP(a[0],false))*toF(varP(a[1],false))); },
  fitline:a=>{ const X=needList(a[0],2).map(toF), Y=needList(a[1],2).map(toF); if(X.length!==Y.length) throw uerr('Hai danh sách phải cùng độ dài.'); const r=linFit(X,Y); return symV(eqAST(Nv('y'),canon(Nb('+',Nb('*',valAST(r[0]),Nv('x')),valAST(r[1])))),r[0]); },
  fitpoly:a=>{ const c=fitPoly(a[0],a[1],a[2]); return symV(eqAST(Nv('y'),uniAST(c,'x')),qnum(c[c.length-1])); },
  fitexp:a=>{ const X=needList(a[0],2).map(toF), Y=needList(a[1],2).map(toF); if(Y.some(y=>y<=0)) throw uerr('Các giá trị y phải dương.'); const r=linFit(X,Y.map(Math.log)); return symV(eqAST(Nv('y'),Nb('*',valAST(Math.exp(r[1])),Nb('^',Nv('e'),Nb('*',valAST(r[0]),Nv('x'))))),r[0]); },
  fitlog:a=>{ const X=needList(a[0],2).map(toF), Y=needList(a[1],2).map(toF); if(X.some(x=>x<=0)) throw uerr('Các giá trị x phải dương.'); const r=linFit(X.map(Math.log),Y); return symV(eqAST(Nv('y'),simp(Nb('+',valAST(r[1]),Nb('*',valAST(r[0]),Nc('ln',[Nv('x')]))))),r[0]); },
  fitpow:a=>{ const X=needList(a[0],2).map(toF), Y=needList(a[1],2).map(toF); if(X.some(x=>x<=0)||Y.some(y=>y<=0)) throw uerr('Các giá trị x, y phải dương.'); const r=linFit(X.map(Math.log),Y.map(Math.log)); return symV(eqAST(Nv('y'),Nb('*',valAST(Math.exp(r[1])),Nb('^',Nv('x'),valAST(r[0])))),r[0]); },
  sort:a=>sortV(needList(flat(a))), sortd:a=>sortV(needList(flat(a))).reverse(), reverse:a=>needList(a[0]).slice().reverse(),
  dim:a=>{ const v=needList(a[0]); return isMat(v)?[qm(v.length),qm(v[0].length)]:qm(v.length); },
  cuml:a=>{ let s=Q0; return needList(a[0]).map(x=>{ s=vadd(s,x); return s; }); },
  deltalist:a=>{ const l=needList(a[0],2); return l.slice(1).map((x,i)=>vadd(x,l[i],true)); },
  percent:a=>{ const l=needList(a[0]), t=l.reduce((s,x)=>vadd(s,x),Q0); return l.map(x=>vmul(vdiv(x,t),qm(100))); },
  augment:a=>{ const x=needList(a[0]), y=needList(a[1]); if(isMat(x)&&isMat(y)){ if(x.length!==y.length) throw uerr('Hai ma trận phải cùng số hàng.'); return x.map((r,i)=>r.concat(y[i])); } return x.concat(y); },
  sublist:a=>{ const l=needList(a[0]), s=a[1]?Number(toI(a[1])):1, e=a[2]?Number(toI(a[2])):l.length; return l.slice(s-1,e); },
  first:a=>{ const l=needList(a[0]); return a[1]?l.slice(0,Number(toI(a[1]))):l[0]; },
  last:a=>{ const l=needList(a[0]); return a[1]?l.slice(-Number(toI(a[1]))):l[l.length-1]; },
  element:a=>{ let v=needList(a[0]); for(let i=1;i<a.length;i++){ const k=Number(toI(a[i])); if(!isL(v)||k<1||k>v.length) throw uerr('Chỉ số nằm ngoài danh sách.'); v=v[k-1]; } return v; },
  unique:a=>{ const seen=new Set(); return needList(a[0]).filter(x=>{ const k=String(toF(x)); if(seen.has(k)) return false; seen.add(k); return true; }); },
  rotate:a=>{ const l=needList(a[0]), n=l.length, k=((a[1]?Number(toI(a[1])):-1)%n+n)%n; return l.slice(n-k).concat(l.slice(0,n-k)); },
  fill:a=>{ const n=Number(toI(a[1])); if(n<1||n>1000) throw uerr('Số phần tử không hợp lệ.'); if(a[2]){ const c=Number(toI(a[2])); return Array.from({length:n},()=>Array.from({length:c},()=>a[0])); } return Array.from({length:n},()=>a[0]); },
  listtomat:a=>{ const ls=a.map(x=>needList(x)); if(ls.some(l=>l.length!==ls[0].length)) throw uerr('Các danh sách phải cùng độ dài.'); return ls[0].map((_,i)=>ls.map(l=>l[i])); },
  mattolist:a=>{ const m=needMat(a[0]), c=Number(toI(a[1])); if(c<1||c>m[0].length) throw uerr('Số cột không hợp lệ.'); return m.map(r=>r[c-1]); },
  polyeval:a=>{ const c=needList(a[0]).map(toQ).reverse(); if(a.length<2) return symV(uniAST(c,'x'),0); return isQ(a[1])?ueval(c,a[1]):uevalF(c,toF(a[1])); },
  rand:a=>Math.random(),
  randint:a=>{ const lo=toI(a[0]), hi=toI(a[1]); if(hi<lo) throw uerr('Cận trên phải không nhỏ hơn cận dưới.'); return qm(lo+BigInt(Math.floor(Math.random()*Number(hi-lo+1n)))); },
  randlist:a=>{ const n=Number(toI(a[0])); if(n<1||n>1000) throw uerr('Số phần tử không hợp lệ.'); return Array.from({length:n},()=>a.length>=3?FNI.randint([a[1],a[2]]):Math.random()); },
  randnorm:a=>{ const u=Math.random()||1e-12, v=Math.random(); return toF(a[0]||Q0)+toF(a[1]||Q1)*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); },
  shuffle:a=>{ const l=needList(a[0]).slice(); for(let i=l.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [l[i],l[j]]=[l[j],l[i]]; } return l; },
  randomelement:a=>{ const l=needList(a[0]); return l[Math.floor(Math.random()*l.length)]; },
  det:a=>{ const M=needMat(a[0]); if(M.length!==M[0].length) throw uerr('Định thức chỉ tính cho ma trận vuông.'); return rrefQ(M).det; },
  inv:a=>matInv(a[0]),
  trn:a=>{ const M=needList(a[0]); if(!isMat(M)) return M.map(x=>[x]); return M[0].map((_,j)=>M.map(r=>r[j])); },
  rref:a=>rrefQ(needMat(a[0])).A, ref:a=>rrefQ(needMat(a[0]),true).A, rank:a=>qm(rrefQ(needMat(a[0])).rank),
  ident:a=>{ const n=Number(toI(a[0])); if(n<1||n>12) throw uerr('Cỡ ma trận phải từ 1 đến 12.'); return Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?Q1:Q0)); },
  rowdim:a=>qm(needMat(a[0]).length), coldim:a=>qm(needMat(a[0])[0].length),
  diag:a=>{ const M=needMat(a[0]); return M.slice(0,Math.min(M.length,M[0].length)).map((r,i)=>r[i]); },
  trace:a=>{ const M=needMat(a[0]); return qsum(M.slice(0,Math.min(M.length,M[0].length)).map((r,i)=>r[i])); },
  submat:a=>{ const M=needMat(a[0]), r1=a[1]?Number(toI(a[1])):1, c1=a[2]?Number(toI(a[2])):1, r2=a[3]?Number(toI(a[3])):M.length, c2=a[4]?Number(toI(a[4])):M[0].length; const r=M.slice(r1-1,r2).map(x=>x.slice(c1-1,c2)); if(!r.length||!r[0].length) throw uerr('Vùng trích nằm ngoài ma trận.'); return r; },
  swap:a=>{ const M=needMat(a[0]), i=Number(toI(a[1]))-1, j=Number(toI(a[2]))-1; if(!M[i]||!M[j]) throw uerr('Số hàng không hợp lệ.'); const t=M[i]; M[i]=M[j]; M[j]=t; return M; },
  mrow:a=>{ const M=needMat(a[1]), i=Number(toI(a[2]))-1; if(!M[i]) throw uerr('Số hàng không hợp lệ.'); M[i]=M[i].map(x=>qmul(toQ(a[0]),x)); return M; },
  mrowadd:a=>{ const M=needMat(a[1]), i=Number(toI(a[2]))-1, j=Number(toI(a[3]))-1; if(!M[i]||!M[j]) throw uerr('Số hàng không hợp lệ.'); M[j]=M[j].map((x,k)=>qadd(x,qmul(toQ(a[0]),M[i][k]))); return M; },
  rowadd:a=>{ const M=needMat(a[0]), i=Number(toI(a[1]))-1, j=Number(toI(a[2]))-1; if(!M[i]||!M[j]) throw uerr('Số hàng không hợp lệ.'); M[j]=M[j].map((x,k)=>qadd(x,M[i][k])); return M; },
  dot:a=>dotV(a[0],a[1]),
  cross:a=>{ const u=vecOf(a[0]), w=vecOf(a[1]); if(u.length!==3||w.length!==3) throw uerr('Tích có hướng chỉ tính cho vectơ ba chiều.'); const m=(p,q)=>vmul(p,q), s=(p,q)=>vadd(p,q,true); return asVec([s(m(u[1],w[2]),m(u[2],w[1])),s(m(u[2],w[0]),m(u[0],w[2])),s(m(u[0],w[1]),m(u[1],w[0]))]); },
  norm:a=>{ const v=needList(a[0]); return sqrtV(isMat(v)?v.reduce((s,r)=>vadd(s,dotV(r,r)),Q0):dotV(v,v)); },
  unitv:a=>{ const v=vecOf(a[0]), n=toF(sqrtV(dotV(v,v))); if(!n) throw uerr('Vectơ không có vectơ đơn vị.'); const dd=dotV(v,v), r=isQ(dd)?qroot(dd,2n):null; return asVec(v.map(x=>r?vdiv(x,r):toF(x)/n)); },
  angle:a=>{ const u=vecOf(a[0]), w=vecOf(a[1]), d=Math.max(-1,Math.min(1,toF(dotV(u,w))/Math.sqrt(toF(dotV(u,u))*toF(dotV(w,w))))), e=exactArc('acos',d); return e!==undefined?e:unrad(Math.acos(d)); },
  perpvector:a=>{ const v=vecOf(a[0]); if(v.length!==2) throw uerr('Chỉ áp dụng cho vectơ hai chiều.'); return asVec([vmul(QM1,v[1]),v[0]]); },
  topol:a=>{ const v=vecOf(a[0]); if(v.length!==2) throw uerr('Cần vectơ hai chiều.'); return asVec([sqrtV(dotV(v,v)),unrad(Math.atan2(toF(v[1]),toF(v[0])))]); },
  torect:a=>{ const v=vecOf(a[0]); if(v.length!==2) throw uerr('Cần cặp (r, góc).'); const r=toF(v[0]), t=rad(toF(v[1])); return asVec([r*Math.cos(t),r*Math.sin(t)]); },
  distance:a=>{ const d=vadd(vecOf(a[0]),vecOf(a[1]),true); return sqrtV(dotV(d,d)); },
  midpoint:a=>asVec(vdiv(vadd(vecOf(a[0]),vecOf(a[1])),qm(2))),
  line:a=>{ const A=vecOf(a[0]).map(toQ), B=vecOf(a[1]).map(toQ); if(A.length!==2||B.length!==2) throw uerr('Cần hai điểm trong mặt phẳng, ví dụ line((1, 2), (3, 5)).'); let ca=qsub(B[1],A[1]), cb=qsub(A[0],B[0]), cc=qneg(qadd(qmul(ca,A[0]),qmul(cb,A[1]))); if(ca.n===0n&&cb.n===0n) throw uerr('Hai điểm trùng nhau.');
    const L=[ca,cb,cc].reduce((l,q)=>l*q.d/bgcd(l,q.d),1n); let ia=[ca,cb,cc].map(q=>q.n*(L/q.d)); const g=ia.reduce((x,y)=>bgcd(x,y),0n)||1n; ia=ia.map(x=>x/g); if(ia[0]<0n||(ia[0]===0n&&ia[1]<0n)) ia=ia.map(x=>-x);
    const m=new Map(); if(ia[0]) m.set('x',{c:qm(ia[0]),e:{x:1}}); if(ia[1]) m.set('y',{c:qm(ia[1]),e:{y:1}}); if(ia[2]) m.set('',{c:qm(ia[2]),e:{}}); return symV(eqAST(polyAST(m),Ni(0)),0); },
  normpdf:a=>{ if(a[1]) chkPos(a[1],'Độ lệch chuẩn σ'); const s=toF(a[1]||Q1), m=toF(a[2]||Q0), z=(toF(a[0])-m)/s; return Math.exp(-z*z/2)/(s*Math.sqrt(2*Math.PI)); },
  normcdf:a=>{ if(a[2]) chkPos(a[2],'Độ lệch chuẩn σ'); const s=toF(a[2]||Q1), m=toF(a[3]||Q0); return phi((toF(a[1])-m)/s)-phi((toF(a[0])-m)/s); },
  invnormcdf:a=>{ if(a[1]) chkPos(a[1],'Độ lệch chuẩn σ'); return toF(a[2]||Q0)+toF(a[1]||Q1)*invPhi(toF(a[0])); },
  normal:a=>{ chkPos(a[1],'Độ lệch chuẩn σ'); return phi((toF(a[2])-toF(a[0]))/toF(a[1])); },
  inversenormal:a=>{ chkPos(a[1],'Độ lệch chuẩn σ'); return toF(a[0])+toF(a[1])*invPhi(toF(a[2])); },
  binomialpdf:a=>binomPdf(a[0],a[1],a[2]),
  binomialcdf:a=>rangeSum(a[0],a[1],k=>binomPdf(k,a[2],a[3])),
  binomialdist:a=>a[3]===true||(a[3]!==undefined&&a[3]!==false&&toF(a[3])!==0)?rangeSum(Q0,a[2],k=>binomPdf(k,a[0],a[1])):binomPdf(a[2],a[0],a[1]),
  poissonpdf:a=>poisPdf(a[0],a[1]), poissoncdf:a=>rangeSum(a[0],a[1],k=>poisPdf(k,a[2])),
  poisson:a=>a[2]===true?rangeSum(Q0,a[1],k=>poisPdf(k,a[0])):poisPdf(a[1],a[0]),
  geopdf:a=>{ chkP(a[1],true); const k=toI(a[0]); if(k<1n) return Q0; return isQ(a[1])?qmul(a[1],qpow(qsub(Q1,a[1]),k-1n)):toF(a[1])*Math.pow(1-toF(a[1]),Number(k)-1); },
  geocdf:a=>rangeSum(a[0],a[1],k=>FNI.geopdf([k,a[2]])),
  hypergeopdf:a=>hyperPdf(a[0],a[1],a[2],a[3]), hypergeocdf:a=>rangeSum(a[0],a[1],k=>hyperPdf(k,a[2],a[3],a[4])),
  exponential:a=>{ chkPos(a[0],'Tham số λ'); const x=toF(a[1]); return x<0?0:1-Math.exp(-toF(a[0])*x); },
  judge:a=>!!a[0]
});
/* ----- hàm có biến chạy ----- */
function bindVar(a,i){ if(!a[i]||a[i].t!=='v') throw uerr('Đối số thứ '+(i+1)+' phải là tên biến.'); return a[i].n; }
function numFn(body,v,env){ const fv=freeVars(body); fv.delete(v); const names=[v], vals=[0]; fv.forEach(n=>{ if(!Object.prototype.hasOwnProperty.call(env,n)){ const e=new Error('Biến '+n+' chưa có giá trị.'); e.free=n; throw e; } names.push(n); vals.push(toF(env[n])); }); const f=compileF(body,names); return x=>{ vals[0]=x; const y=f(vals); return typeof y==='number'&&isFinite(y)?y:NaN; }; }
Object.assign(LAZY,{
  sum:(a,env)=>{ if(a.length!==4) return ev({t:'c',n:'sumlist',a:a},env); const k=bindVar(a,1), lo=toI(ev(a[2],env)), hi=toI(ev(a[3],env)); if(hi-lo>200000n) throw uerr('Số số hạng quá lớn.'); let s=Q0; const e2=Object.assign({},env); for(let i=lo;i<=hi;i++){ e2[k]=qm(i); s=vadd(s,ev(a[0],e2)); } return s; },
  product:(a,env)=>{ if(a.length!==4) return ev({t:'c',n:'prodlist',a:a},env); const k=bindVar(a,1), lo=toI(ev(a[2],env)), hi=toI(ev(a[3],env)); if(hi-lo>20000n) throw uerr('Số thừa số quá lớn.'); let s=Q1; const e2=Object.assign({},env); for(let i=lo;i<=hi;i++){ e2[k]=qm(i); s=vmul(s,ev(a[0],e2)); } return s; },
  seq:(a,env)=>{ if(a.length<4) throw uerr('Cú pháp: seq(biểu thức, biến, đầu, cuối[, bước])'); const k=bindVar(a,1), lo=ev(a[2],env), hi=ev(a[3],env), st=a[4]?ev(a[4],env):Q1; if(toF(st)<=0) throw uerr('Bước phải dương.'); const out=[], e2=Object.assign({},env); let x=lo; for(let n=0;toF(x)<=toF(hi)+1e-12;n++){ if(n>5000) throw uerr('Danh sách quá dài.'); e2[k]=x; out.push(ev(a[0],e2)); x=vadd(x,st); } return out; },
  nint:(a,env)=>{ if(a.length!==4) throw uerr('Cú pháp: nInt(f, biến, a, b)'); const f=numFn(a[0],bindVar(a,1),env), lo=toF(ev(a[2],env)), hi=toF(ev(a[3],env)), r=quadA(f,lo,hi,gapsIn(a[0],bindVar(a,1),lo,hi)); if(!isFinite(r)) throw uerr('Hàm số không xác định hoặc không bị chặn trên đoạn lấy tích phân.'); return cleanF(r); },
  nderiv:(a,env)=>{ if(a.length!==3) throw uerr('Cú pháp: nDeriv(f, biến, giá trị)'); const f=numFn(a[0],bindVar(a,1),env); return cleanF(Number(nd1(f,toF(ev(a[2],env))).toPrecision(8))); },
  nsolve:(a,env)=>{ const eq=a[0], g=eq.t==='r'?Nb('-',eq.l,eq.r):eq, v=a[1]?bindVar(a,1):'x', f=numFn(g,v,env);
    if(a[2]){ let x=toF(ev(a[2],env)); for(let i=0;i<80;i++){ const y=f(x), d=nd1(f,x); if(!isFinite(y)||!isFinite(d)||d===0) break; const nx=x-y/d; if(Math.abs(nx-x)<1e-13*Math.max(1,Math.abs(x))){ x=nx; break; } x=nx; } if(!(Math.abs(f(x))<1e-7)) throw uerr('Không hội tụ từ giá trị ban đầu này.'); return cleanF(x); }
    const r=roots(f,-50,50); if(!r.length) throw uerr('Không tìm thấy nghiệm trong đoạn [−50 ; 50].'); return r.length===1?cleanF(r[0]):r.map(cleanF); },
  fmin:(a,env)=>extremeNum(a,env,false), fmax:(a,env)=>extremeNum(a,env,true),
  subst:(a,env)=>{ if(a.length<3||a.length%2===0) throw uerr('Cú pháp: subst(biểu thức, biến, giá trị)'); const e2=Object.assign({},env); for(let i=1;i<a.length;i+=2) e2[bindVar(a,i)]=ev(a[i+1],env); return ev(a[0],e2); },
  approx:(a,env)=>{ const v=ev(a[0],env); const fz=x=>isL(x)?x.map(fz):cleanF(toF(x)); return fz(v); },
  piecewise:(a,env)=>{ for(let i=0;i+1<a.length;i+=2){ if(ev(a[i+1],env)===true) return ev(a[i],env); } if(a.length%2) return ev(a[a.length-1],env); return NaN; }
});
FNI.sumlist=a=>{ const l=needList(flat(a)); return l.reduce((s,x)=>vadd(s,x),Q0); };
FNI.prodlist=a=>{ const l=needList(flat(a)); return l.reduce((s,x)=>vmul(s,x),Q1); };
function extremeNum(a,env,isMax){ const v=a[1]?bindVar(a,1):'x', f=numFn(a[0],v,env), lo=a[2]?toF(ev(a[2],env)):-10, hi=a[3]?toF(ev(a[3],env)):10; if(!(hi>lo)) throw uerr('Khoảng tìm kiếm không hợp lệ.');
  const st=study(f,lo,hi), un=unbounded(f,lo,hi,st), p=(isMax?un>0:un<0)||un===2?null:isMax?st.hi:st.lo; if(!p) throw uerr('Hàm số không bị chặn trên khoảng này nên không có giá trị '+(isMax?'lớn nhất.':'nhỏ nhất.')); return asVec([cleanF(Number(p.x.toPrecision(9))),cleanF(Number(p.y.toPrecision(9)))]); }
['sumlist','prodlist'].forEach(k=>FNAMES.add(k));

/* ----- danh mục lệnh ----- */
const G1='Đại số', G2='Phương trình', G3='Giải tích', G4='Số học', G5='Hàm số sơ cấp', G6='Thống kê', G7='Xác suất', G8='Danh sách', G9='Ma trận', G10='Vectơ và tọa độ', G11='Định nghĩa';
R(G1,'simplify','simplify(biểu thức)','Rút gọn','simplify((x^2-1)/(x-1))','Simplify');
R(G1,'expand','expand(biểu thức)','Khai triển','expand((x+2)^3)','Expand');
R(G1,'factor','factor(biểu thức)','Phân tích thành nhân tử (với số nguyên: ra thừa số nguyên tố)','factor(x^3-6x^2+11x-6)','Factor,IFactor');
R(G1,'rFactor','rFactor(đa thức)','Phân tích đến nghiệm thực, kể cả nghiệm chứa căn','rFactor(x^2-2x-1)');
R(G1,'collect','collect(biểu thức)','Thu gọn và sắp xếp đa thức theo lũy thừa giảm dần','collect(3x+x^2-x+5)','Polynomial');
R(G1,'combine','combine(biểu thức)','Quy đồng mẫu thành một phân thức','combine(1/x+1/(x+1))','CommonDenominator');
R(G1,'partfrac','partfrac(phân thức)','Tách thành các phân thức đơn giản','partfrac(1/(x^2-1))','PartialFractions');
R(G1,'division','division(đa thức chia, đa thức bị chia)','Chia đa thức: thương và dư','division(x^3-2x+1, x-2)','Division');
R(G1,'completeSquare','completeSquare(tam thức)','Viết tam thức bậc hai dưới dạng bình phương','completeSquare(x^2-6x+2)','CompleteSquare');
R(G1,'coefficients','coefficients(đa thức)','Danh sách hệ số, từ bậc cao xuống thấp','coefficients(2x^3-x+5)','Coefficients');
R(G1,'degree','degree(đa thức)','Bậc của đa thức','degree(2x^3-x+5)','Degree');
R(G1,'numerator','numerator(phân thức)','Tử thức','numerator((x+1)/(x-2))','Numerator');
R(G1,'denominator','denominator(phân thức)','Mẫu thức','denominator((x+1)/(x-2))','Denominator');
R(G1,'subst','subst(biểu thức, biến, giá trị)','Thay giá trị vào biểu thức','subst(x^2+1, x, 3)','Substitute');
R(G1,'approx','approx(biểu thức)','Giá trị gần đúng dạng thập phân','approx(sqrt(2)+pi)','Numeric,todec');
R(G1,'toFrac','toFrac(số)','Đổi số thập phân thành phân số','toFrac(0.375)','Rationalize,FractionText');
R(G1,'propFrac','propFrac(phân số)','Đổi phân số thành hỗn số','propFrac(17/5)','MixedNumber');
R(G2,'solve','solve(phương trình, biến)','Giải phương trình (đa thức: nghiệm chính xác)','solve(2x^2+3x-4=0, x)','Solve,Solutions,SolveCubic,SolveQuartic');
R(G2,'solve','solve(pt1, pt2, ...)','Giải hệ phương trình','solve(x+y=5, x-y=1)');
R(G2,'solve','solve(bất phương trình)','Giải bất phương trình','solve(x^2-5x+6<=0)');
R(G2,'nSolve','nSolve(phương trình, biến[, giá trị đầu])','Giải gần đúng bằng phương pháp số','nSolve(cos(x)=x, x)','NSolve,NSolutions');
R(G2,'zeros','zeros(biểu thức)','Nghiệm của biểu thức (giao với trục hoành)','zeros(x^3-3x+1)','RootList,roots');
R(G2,'intersect','intersect(f, g)','Giao điểm của hai đồ thị','intersect(x^2, x+2)','Intersect');
R(G2,'getLeft','getLeft(phương trình)','Vế trái','getLeft(2x+1=5)','LeftSide');
R(G2,'getRight','getRight(phương trình)','Vế phải','getRight(2x+1=5)','RightSide');
R(G2,'rewrite','rewrite(phương trình)','Chuyển tất cả sang vế trái','rewrite(x^2=3x-2)');
R(G2,'exchange','exchange(phương trình)','Đổi chỗ hai vế','exchange(3=x+1)');
R(G3,'diff','diff(f, biến[, cấp])','Đạo hàm, đạo hàm cấp cao','diff(x^2*sin(x), x)','Derivative');
R(G3,'impDiff','impDiff(phương trình, x, y)','Đạo hàm của hàm ẩn y theo x','impDiff(x^2+y^2=25, x, y)','ImplicitDerivative');
R(G3,'integral','integral(f, biến)','Nguyên hàm','integral(3x^2+cos(x), x)','Integral,integrate,IntegralSymbolic');
R(G3,'integral','integral(f, biến, a, b)','Tích phân từ a đến b','integral(x^2, x, 0, 3)');
R(G3,'nInt','nInt(f, biến, a, b)','Tích phân tính bằng phương pháp số','nInt(e^(-x^2), x, 0, 1)','NIntegral');
R(G3,'integralBetween','integralBetween(f, g, a, b)','Tích phân của f − g từ a đến b','integralBetween(x+2, x^2, -1, 2)','IntegralBetween');
R(G3,'area','area(f, g, a, b)','Diện tích hình phẳng giữa hai đồ thị','area(x^2, x+2, -1, 2)');
R(G3,'lim','lim(f, biến, a)','Giới hạn khi biến tiến tới a (inf là vô cực)','lim(sin(x)/x, x, 0)','limit,Limit');
R(G3,'limAbove','limAbove(f, biến, a)','Giới hạn bên phải','limAbove(1/x, x, 0)','LimitAbove');
R(G3,'limBelow','limBelow(f, biến, a)','Giới hạn bên trái','limBelow(1/x, x, 0)','LimitBelow');
R(G3,'sum','sum(f, k, a, b)','Tổng với k chạy từ a đến b','sum(k^2, k, 1, 10)','Sum');
R(G3,'product','product(f, k, a, b)','Tích với k chạy từ a đến b','product(k, k, 1, 5)','Product,prod');
R(G3,'taylor','taylor(f, biến, bậc[, tâm])','Đa thức Taylor','taylor(e^x, x, 4)','TaylorPolynomial');
R(G3,'tanLine','tanLine(f, biến, x₀)','Phương trình tiếp tuyến tại x₀','tanLine(x^2, x, 1)','Tangent');
R(G3,'normal','normal(f, biến, x₀)','Phương trình pháp tuyến tại x₀','normal(x^2, x, 1)');
R(G3,'nDeriv','nDeriv(f, biến, giá trị)','Đạo hàm tại một điểm, tính bằng số','nDeriv(sin(x), x, 0)');
R(G3,'fMin','fMin(f, biến, a, b)','Điểm có giá trị nhỏ nhất trên đoạn [a ; b]','fMin(x^2-4x+1, x, 0, 5)');
R(G3,'fMax','fMax(f, biến, a, b)','Điểm có giá trị lớn nhất trên đoạn [a ; b]','fMax(-x^2+2x, x, -3, 3)');
R(G3,'extremum','extremum(f)','Các điểm cực trị','extremum(x^3-3x+1)','Extremum');
R(G3,'inflection','inflection(f)','Các điểm uốn','inflection(x^3-3x^2+2)','InflectionPoint');
R(G3,'asymptote','asymptote(f)','Các đường tiệm cận','asymptote((x^2-3x+3)/(x-1))','Asymptote');
R(G3,'arcLen','arcLen(f, biến, a, b)','Độ dài cung đồ thị','arcLen(x^2, x, 0, 1)');
R(G4,'nCr','nCr(n, k)','Số tổ hợp chập k của n','nCr(10, 3)','BinomialCoefficient');
R(G4,'nPr','nPr(n, k)','Số chỉnh hợp chập k của n','nPr(10, 3)');
R(G4,'factorial','n!','Giai thừa','5!','fact');
R(G4,'gcd','gcd(a, b, ...)','Ước chung lớn nhất','gcd(12, 18, 30)','GCD,iGcd');
R(G4,'lcm','lcm(a, b, ...)','Bội chung nhỏ nhất','lcm(4, 6, 10)','LCM,iLcm');
R(G4,'mod','mod(a, b)','Số dư của a chia b','mod(17, 5)','Mod,iMod');
R(G4,'div','div(a, b)','Thương nguyên của a chia b','div(17, 5)','Div');
R(G4,'isPrime','isPrime(n)','Kiểm tra số nguyên tố','isPrime(97)','IsPrime');
R(G4,'nextPrime','nextPrime(n)','Số nguyên tố kế tiếp sau n','nextPrime(100)','NextPrime');
R(G4,'prevPrime','prevPrime(n)','Số nguyên tố liền trước n','prevPrime(100)','PreviousPrime');
R(G4,'primeFactors','primeFactors(n)','Phân tích ra thừa số nguyên tố','primeFactors(360)','PrimeFactors');
R(G4,'divisors','divisors(n)','Danh sách các ước dương','divisors(36)','DivisorsList');
R(G4,'divisorCount','divisorCount(n)','Số ước dương','divisorCount(36)');
R(G4,'divisorsSum','divisorsSum(n)','Tổng các ước dương','divisorsSum(36)','DivisorsSum');
R(G4,'extendedGcd','extendedGcd(a, b)','Ước chung lớn nhất d và hai số x, y sao cho ax + by = d','extendedGcd(240, 46)','ExtendedGCD');
R(G4,'modExp','modExp(a, b, m)','Số dư của a^b chia m','modExp(2, 100, 7)','ModularExponent');
R(G4,'round','round(x[, số chữ số thập phân])','Làm tròn','round(3.14159, 2)','Round,fRound');
R(G4,'sRound','sRound(x, số chữ số có nghĩa)','Làm tròn theo chữ số có nghĩa','sRound(12345.678, 3)');
R(G4,'floor','floor(x)','Phần nguyên (làm tròn xuống)','floor(-2.5)','Floor,intg');
R(G4,'ceil','ceil(x)','Làm tròn lên','ceil(2.1)','Ceil,ceiling');
R(G4,'int','int(x)','Bỏ phần thập phân','int(-2.7)','iPart');
R(G4,'frac','frac(x)','Phần thập phân','frac(3.75)','fPart');
R(G4,'sign','sign(x)','Dấu của số: −1, 0 hoặc 1','sign(-5)','sgn,signum');
R(G4,'abs','abs(x)','Giá trị tuyệt đối','abs(-3.5)','Abs');
R(G4,'toDMS','toDMS(góc)','Đổi độ thập phân sang độ, phút, giây','toDMS(12.505)');
R(G4,'dms','dms(độ, phút, giây)','Đổi độ, phút, giây sang độ thập phân','dms(12, 30, 18)');
R(G4,'toDeg','toDeg(radian)','Đổi radian sang độ','toDeg(pi/3)');
R(G4,'toRad','toRad(độ)','Đổi độ sang radian','toRad(60)');
R(G4,'judge','judge(mệnh đề)','Kiểm tra đúng sai','judge(2^10>1000)');
R(G5,'piecewise','piecewise(giá trị 1, điều kiện 1, ..., giá trị còn lại)','Hàm cho bởi nhiều công thức','piecewise(1, 2>3, 5)');
R(G5,'sqrt','sqrt(x)','Căn bậc hai','sqrt(72)');
R(G5,'cbrt','cbrt(x)','Căn bậc ba','cbrt(27)');
R(G5,'root','root(x, n)','Căn bậc n của x','root(32, 5)','nthroot');
R(G5,'exp','exp(x)','Hàm mũ cơ số e','exp(1)');
R(G5,'ln','ln(x)','Lôgarit tự nhiên','ln(e^2)');
R(G5,'log','log(x)','Lôgarit thập phân','log(1000)','log10');
R(G5,'log','log(a, b)','Lôgarit cơ số a của b','log(2, 32)');
R(G5,'sin','sin(x)','Hàm sin','sin(pi/6)');
R(G5,'cos','cos(x)','Hàm côsin','cos(pi/3)');
R(G5,'tan','tan(x)','Hàm tang','tan(pi/4)','tg');
R(G5,'cot','cot(x)','Hàm côtang','cot(pi/4)','cotg');
R(G5,'asin','asin(x)','Hàm arcsin','asin(0.5)','arcsin');
R(G5,'acos','acos(x)','Hàm arccos','acos(0.5)','arccos');
R(G5,'atan','atan(x)','Hàm arctan','atan(1)','arctan');
R(G5,'sinh','sinh(x)','Hàm sin hypebolic','sinh(1)');
R(G5,'cosh','cosh(x)','Hàm côsin hypebolic','cosh(1)');
R(G5,'tanh','tanh(x)','Hàm tang hypebolic','tanh(1)');
R(G6,'mean','mean(danh sách)','Số trung bình','mean([7, 8, 6.5, 9, 5])','Mean');
R(G6,'median','median(danh sách)','Trung vị','median([7, 8, 6.5, 9, 5])','Median');
R(G6,'mode','mode(danh sách)','Mốt','mode([7, 8, 7, 9, 5])','Mode');
R(G6,'variance','variance(danh sách)','Phương sai (chia cho n, như sách giáo khoa)','variance([2, 4, 4, 4, 5, 5, 7, 9])','Variance');
R(G6,'stdev','stdev(danh sách)','Độ lệch chuẩn (chia cho n)','stdev([2, 4, 4, 4, 5, 5, 7, 9])','SD');
R(G6,'sVariance','sVariance(danh sách)','Phương sai mẫu hiệu chỉnh (chia cho n − 1)','sVariance([2, 4, 4, 4, 5, 5, 7, 9])','SampleVariance');
R(G6,'sStdev','sStdev(danh sách)','Độ lệch chuẩn mẫu hiệu chỉnh (chia cho n − 1)','sStdev([2, 4, 4, 4, 5, 5, 7, 9])','SampleSD,stdDev');
R(G6,'q1','q1(danh sách)','Tứ phân vị thứ nhất','q1([1, 3, 4, 6, 8, 9, 12])','Q1');
R(G6,'q3','q3(danh sách)','Tứ phân vị thứ ba','q3([1, 3, 4, 6, 8, 9, 12])','Q3');
R(G6,'percentile','percentile(danh sách, p)','Phân vị thứ p (p từ 0 đến 100)','percentile([1, 3, 4, 6, 8, 9, 12], 90)');
R(G6,'range','range(danh sách)','Khoảng biến thiên','range([7, 8, 6.5, 9, 5])');
R(G6,'covariance','covariance(danh sách x, danh sách y)','Hiệp phương sai','covariance([1,2,3,4], [2,4,5,8])','Covariance');
R(G6,'correlation','correlation(danh sách x, danh sách y)','Hệ số tương quan','correlation([1,2,3,4], [2,4,5,8])','CorrelationCoefficient');
R(G6,'fitLine','fitLine(danh sách x, danh sách y)','Đường hồi quy tuyến tính','fitLine([1,2,3,4], [2,4,5,8])','FitLine');
R(G6,'fitPoly','fitPoly(danh sách x, danh sách y, bậc)','Hồi quy đa thức','fitPoly([0,1,2,3], [1,2,5,10], 2)','FitPoly');
R(G6,'fitExp','fitExp(danh sách x, danh sách y)','Hồi quy mũ','fitExp([0,1,2,3], [1,2.7,7.4,20])','FitExp');
R(G6,'fitLog','fitLog(danh sách x, danh sách y)','Hồi quy lôgarit','fitLog([1,2,3,4], [0,0.7,1.1,1.4])','FitLog');
R(G6,'fitPow','fitPow(danh sách x, danh sách y)','Hồi quy lũy thừa','fitPow([1,2,3,4], [1,4,9,16])','FitPow');
R(G7,'binomialPDf','binomialPDf(k, n, p)','Xác suất đúng k lần thành công trong n phép thử','binomialPDf(3, 10, 1/2)');
R(G7,'binomialCDf','binomialCDf(từ, đến, n, p)','Xác suất số lần thành công nằm trong khoảng','binomialCDf(0, 3, 10, 1/2)');
R(G7,'binomialDist','binomialDist(n, p, k, tích lũy)','Phân phối nhị thức theo cú pháp GeoGebra (tích lũy: 1 hoặc 0)','binomialDist(10, 1/2, 3, 0)','BinomialDist');
R(G7,'normPDf','normPDf(x[, σ, μ])','Mật độ phân phối chuẩn','normPDf(0)');
R(G7,'normCDf','normCDf(từ, đến[, σ, μ])','Xác suất phân phối chuẩn nằm trong khoảng','normCDf(-1, 1)');
R(G7,'invNormCDf','invNormCDf(xác suất[, σ, μ])','Giá trị x có xác suất bên trái bằng số đã cho','invNormCDf(0.975)');
R(G7,'normal','normal(μ, σ, x)','Xác suất P(X ≤ x) của phân phối chuẩn (cú pháp GeoGebra)','normal(0, 1, 1.96)','Normal');
R(G7,'inverseNormal','inverseNormal(μ, σ, p)','Phân vị của phân phối chuẩn','inverseNormal(0, 1, 0.975)','InverseNormal');
R(G7,'poissonPDf','poissonPDf(k, λ)','Xác suất Poisson','poissonPDf(2, 3)');
R(G7,'poissonCDf','poissonCDf(từ, đến, λ)','Xác suất Poisson trong khoảng','poissonCDf(0, 2, 3)');
R(G7,'geoPDf','geoPDf(k, p)','Xác suất thành công lần đầu ở phép thử thứ k','geoPDf(3, 1/6)');
R(G7,'geoCDf','geoCDf(từ, đến, p)','Xác suất hình học trong khoảng','geoCDf(1, 3, 1/6)');
R(G7,'hypergeoPDf','hypergeoPDf(k, n, M, N)','Xác suất siêu bội: k phần tử tốt khi lấy n từ N (có M tốt)','hypergeoPDf(2, 5, 10, 30)');
R(G7,'hypergeoCDf','hypergeoCDf(từ, đến, n, M, N)','Xác suất siêu bội trong khoảng','hypergeoCDf(0, 2, 5, 10, 30)');
R(G7,'exponential','exponential(λ, x)','Xác suất P(X ≤ x) của phân phối mũ','exponential(2, 1)','Exponential');
R(G7,'randInt','randInt(a, b)','Số nguyên ngẫu nhiên từ a đến b','randInt(1, 6)','RandomBetween');
R(G7,'rand','rand()','Số ngẫu nhiên trong khoảng (0 ; 1)','rand()','RandomUniform,random');
R(G7,'randList','randList(n, a, b)','Danh sách n số nguyên ngẫu nhiên','randList(5, 1, 6)');
R(G7,'randNorm','randNorm(μ, σ)','Số ngẫu nhiên theo phân phối chuẩn','randNorm(0, 1)','RandomNormal');
R(G7,'shuffle','shuffle(danh sách)','Xáo trộn danh sách','shuffle([1, 2, 3, 4, 5])','Shuffle');
R(G7,'randomElement','randomElement(danh sách)','Chọn ngẫu nhiên một phần tử','randomElement([2, 3, 5, 7])','RandomElement');
R(G8,'seq','seq(biểu thức, biến, đầu, cuối[, bước])','Tạo danh sách theo công thức','seq(k^2, k, 1, 6)','Sequence');
R(G8,'sum','sum(danh sách)','Tổng các phần tử','sum([1, 2, 3, 4])');
R(G8,'product','product(danh sách)','Tích các phần tử','product([1, 2, 3, 4])');
R(G8,'min','min(danh sách)','Giá trị nhỏ nhất','min([7, 8, 6.5, 9, 5])','Min');
R(G8,'max','max(danh sách)','Giá trị lớn nhất','max([7, 8, 6.5, 9, 5])','Max');
R(G8,'sort','sort(danh sách)','Sắp xếp tăng dần','sort([7, 8, 6.5, 9, 5])','Sort,sortA');
R(G8,'sortD','sortD(danh sách)','Sắp xếp giảm dần','sortD([7, 8, 6.5, 9, 5])');
R(G8,'reverse','reverse(danh sách)','Đảo ngược thứ tự','reverse([1, 2, 3])','Reverse');
R(G8,'dim','dim(danh sách hoặc ma trận)','Số phần tử, hoặc số hàng và số cột','dim([1, 2, 3, 4])','Length,Dimension');
R(G8,'cuml','cuml(danh sách)','Tổng tích lũy','cuml([1, 2, 3, 4])');
R(G8,'deltaList','deltaList(danh sách)','Hiệu của các phần tử liền nhau','deltaList([1, 4, 9, 16])');
R(G8,'percent','percent(danh sách)','Tỉ lệ phần trăm của từng phần tử','percent([1, 2, 3, 4])');
R(G8,'augment','augment(danh sách 1, danh sách 2)','Nối hai danh sách (hoặc ghép hai ma trận)','augment([1, 2], [3, 4])','Join');
R(G8,'subList','subList(danh sách, đầu, cuối)','Trích một đoạn','subList([5, 6, 7, 8, 9], 2, 4)','Take');
R(G8,'first','first(danh sách[, n])','Phần tử đầu, hoặc n phần tử đầu','first([5, 6, 7, 8], 2)','First');
R(G8,'last','last(danh sách[, n])','Phần tử cuối, hoặc n phần tử cuối','last([5, 6, 7, 8], 2)','Last');
R(G8,'element','element(danh sách, vị trí)','Lấy phần tử theo vị trí','element([5, 6, 7, 8], 3)','Element');
R(G8,'unique','unique(danh sách)','Bỏ các phần tử trùng','unique([1, 2, 2, 3, 3, 3])','Unique');
R(G8,'rotate','rotate(danh sách[, số bước])','Xoay vòng các phần tử','rotate([1, 2, 3, 4], 1)');
R(G8,'fill','fill(giá trị, số phần tử)','Danh sách gồm một giá trị lặp lại','fill(0, 5)');
R(G8,'polyEval','polyEval(danh sách hệ số[, x])','Đa thức từ danh sách hệ số','polyEval([1, -3, 2])');
R(G9,'det','det(ma trận)','Định thức','det([[1, 2], [3, 4]])','Determinant');
R(G9,'inv','inv(ma trận)','Ma trận nghịch đảo','inv([[1, 2], [3, 4]])','Invert,inverse');
R(G9,'trn','trn(ma trận)','Ma trận chuyển vị','trn([[1, 2, 3], [4, 5, 6]])','Transpose');
R(G9,'rref','rref(ma trận)','Dạng bậc thang rút gọn','rref([[1, 2, 5], [3, 4, 6]])','ReducedRowEchelonForm');
R(G9,'ref','ref(ma trận)','Dạng bậc thang','ref([[1, 2, 5], [3, 4, 6]])');
R(G9,'rank','rank(ma trận)','Hạng của ma trận','rank([[1, 2], [2, 4]])','MatrixRank');
R(G9,'ident','ident(n)','Ma trận đơn vị cấp n','ident(3)','Identity');
R(G9,'diag','diag(ma trận)','Các phần tử trên đường chéo chính','diag([[1, 2], [3, 4]])');
R(G9,'trace','trace(ma trận)','Vết của ma trận','trace([[1, 2], [3, 4]])');
R(G9,'rowDim','rowDim(ma trận)','Số hàng','rowDim([[1, 2, 3], [4, 5, 6]])');
R(G9,'colDim','colDim(ma trận)','Số cột','colDim([[1, 2, 3], [4, 5, 6]])');
R(G9,'subMat','subMat(ma trận, hàng đầu, cột đầu, hàng cuối, cột cuối)','Trích ma trận con','subMat([[1,2,3],[4,5,6],[7,8,9]], 1, 1, 2, 2)');
R(G9,'swap','swap(ma trận, hàng i, hàng j)','Đổi chỗ hai hàng','swap([[1, 2], [3, 4]], 1, 2)');
R(G9,'mRow','mRow(k, ma trận, hàng i)','Nhân hàng i với k','mRow(2, [[1, 2], [3, 4]], 1)');
R(G9,'mRowAdd','mRowAdd(k, ma trận, hàng i, hàng j)','Cộng k lần hàng i vào hàng j','mRowAdd(-3, [[1, 2], [3, 4]], 1, 2)');
R(G9,'rowAdd','rowAdd(ma trận, hàng i, hàng j)','Cộng hàng i vào hàng j','rowAdd([[1, 2], [3, 4]], 1, 2)');
R(G9,'listToMat','listToMat(danh sách 1, danh sách 2, ...)','Ghép các danh sách thành các cột của ma trận','listToMat([1, 2], [3, 4])');
R(G9,'matToList','matToList(ma trận, cột)','Lấy một cột thành danh sách','matToList([[1, 2], [3, 4]], 2)');
R(G10,'dot','dot(u, v)','Tích vô hướng','dot((1, 2, 3), (4, -5, 6))','Dot,dotP');
R(G10,'cross','cross(u, v)','Tích có hướng','cross((1, 2, 3), (4, -5, 6))','Cross,crossP');
R(G10,'norm','norm(u)','Độ dài vectơ (hoặc chuẩn của ma trận)','norm((1, 2, 2))');
R(G10,'unitV','unitV(u)','Vectơ đơn vị cùng hướng','unitV((3, 4))','UnitVector');
R(G10,'angle','angle(u, v)','Góc giữa hai vectơ','angle((1, 0), (1, 1))','Angle');
R(G10,'perpVector','perpVector(u)','Vectơ vuông góc (trong mặt phẳng)','perpVector((3, 4))','PerpendicularVector');
R(G10,'distance','distance(A, B)','Khoảng cách giữa hai điểm','distance((1, 2), (4, 6))','Distance');
R(G10,'midpoint','midpoint(A, B)','Trung điểm','midpoint((1, 2), (4, 6))','Midpoint');
R(G10,'line','line(A, B)','Phương trình đường thẳng qua hai điểm','line((1, 2), (3, 5))','Line');
R(G10,'toPol','toPol((x, y))','Đổi sang tọa độ cực (r ; góc)','toPol((1, 1))','ToPolar');
R(G10,'toRect','toRect((r, góc))','Đổi tọa độ cực sang tọa độ vuông góc','toRect((2, pi/2))','ToPoint');
R(G11,'f(x):=','f(x) := biểu thức','Đặt tên hàm số, sau đó dùng f(2), diff(f(x), x)','f(x):=x^2+1');
R(G11,'a:=','a := giá trị','Gán giá trị cho một tên','a:=5');
['svariance:sVariance','sstdev:sStdev'].forEach(z=>{ const p=z.split(':'); CMDLAB[p[0]]=p[1]; });
CANON['sumlist']='sumlist'; CANON['prodlist']='prodlist';
