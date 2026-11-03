/* ================= LÕI BIỂU THỨC (tự viết: phân tích, tính đúng, hiển thị) ================= */
function uerr(m){ const e=new Error(m); e.user=true; return e; }
const defs={v:{},f:{}};
let angDeg=false;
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
/* ---------- Tách từ ---------- */
function lex(src){
  let s=String(src).replace(/−|–/g,'-').replace(/×|·|⋅/g,'*').replace(/÷/g,'/').replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/≠/g,'!=').replace(/π/g,' pi ').replace(/∞/g,' inf ').replace(/√/g,' sqrt ').replace(/²/g,'^2').replace(/³/g,'^3').replace(/;/g,',').replace(/∫/g,' integral ').replace(/Σ/g,' sum ').replace(/Π/g,' product ');
  const out=[], re=/\s*(?:(\d+(?:\.\d+)?(?:[eE][-+]?\d+)?|\.\d+)|([A-Za-z_][A-Za-z0-9_]*)|(<=|>=|!=|:=|[-+*\/^!()\[\]{},=<>|]))/y; let m, pos=0;
  while(pos<s.length){ re.lastIndex=pos; m=re.exec(s); if(!m){ if(/^\s*$/.test(s.slice(pos))) break; throw uerr('Ký tự không hợp lệ: "'+s.slice(pos).trim()[0]+'"'); }
    pos=re.lastIndex; if(m[1]!==undefined) out.push({k:'num',v:m[1][0]==='.'?'0'+m[1]:m[1]}); else if(m[2]!==undefined) out.push({k:'id',v:m[2]}); else out.push({k:'op',v:m[3]}); }
  return out;
}
/* ---------- Phân tích cú pháp ---------- */
const FNAMES=new Set(); /* tên hàm và lệnh đã biết (viết thường), điền ở phần lệnh */
const CANON={};          /* bí danh viết thường -> tên chuẩn */
const GREEKN={alpha:1,beta:1,gamma:1,delta:1,theta:1,lambda:1,mu:1,sigma:1,phi:1,omega:1,pi:1,inf:1,infinity:1,oo:1};
function fnName(id){ if(defs.f[id]) return id; const k=id.toLowerCase(); if(CANON[k]) return CANON[k]; return FNAMES.has(k)?k:null; }
function parse(src,opt){
  opt=opt||{}; const tk=lex(src); let p=0;
  const peek=()=>tk[p], isOp=v=>tk[p]&&tk[p].k==='op'&&tk[p].v===v, eat=v=>{ if(isOp(v)){ p++; return true; } return false; };
  const need=v=>{ if(!eat(v)) throw uerr(p>=tk.length?'Biểu thức chưa hoàn chỉnh, còn thiếu "'+v+'".':'Sai cú pháp gần "'+tk[p].v+'".'); };
  function args(close){ const a=[]; if(eat(close)) return a; do{ a.push(rel()); }while(eat(',')); need(close); return a; }
  function rel(){ let l=add(); const t=peek(); if(t&&t.k==='op'&&/^(=|<|>|<=|>=|!=)$/.test(t.v)){ p++; const r=add(); l=Nr(t.v,l,r); const t2=peek(); if(t2&&t2.k==='op'&&/^(<|>|<=|>=)$/.test(t2.v)){ p++; l=Nr('and',l,Nr(t2.v,r,add())); } } return l; }
  function add(){ let l=mul(); for(;;){ if(eat('+')) l=Nb('+',l,mul()); else if(eat('-')) l=Nb('-',l,mul()); else return l; } }
  function startsPrimary(){ const t=peek(); return !!t&&(t.k==='num'||t.k==='id'||(t.k==='op'&&(t.v==='('||t.v==='['||t.v==='{'))); }
  function mul(){ let l=unary(); for(;;){ if(eat('*')) l=Nb('*',l,unary()); else if(eat('/')) l=Nb('/',l,unary()); else if(startsPrimary()) l=Nb('*',l,pow()); else return l; } }
  function unary(){ if(eat('-')) return Ng(unary()); if(eat('+')) return unary(); return pow(); }
  function pow(){ const b=post(); if(eat('^')){ const e=unary(); return Nb('^',b,e); } return b; }
  function post(){ let e=prim(); while(eat('!')) e=Nc('factorial',[e]); return e; }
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
    if(fn&&/^(sqrt|sin|cos|tan|cot|ln|log)$/.test(fn)&&startsPrimary()) return Nc(fn,[unaryArg()]);
    if(isOp('(')&&opt.calls&&opt.calls.indexOf(id)>=0){ p++; return Nc(id,args(')')); }
    if(!fn&&defs.v[id]===undefined){ const mm=id.match(/^(sqrt|sin|cos|tan|cot|ln|log)([A-Za-z0-9]+)$/i); if(mm){ let inner; try{ inner=parse(mm[2],opt); }catch(e){ inner=null; } if(inner) return Nc(mm[1].toLowerCase(),[inner]); } }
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
  return D2===1n?num:Nb('/',num,Ni(D2));
}
function surdOf(q){ if(q.n<=0n) return null; const sf=sqfree(q.n*q.d); if(!sf) return null; if(sf.m===1n) return qm(sf.k,q.d); return {ast:surdAST(Q0,qm(sf.k,q.d),sf.m),f:Math.sqrt(qnum(q))}; }
/* ---------- Tính giá trị (chính xác khi có thể) ---------- */
const FNI={}, LAZY={}, FNF={};
function ev(a,env){
  switch(a.t){
    case 'n': return a.q;
    case 'f': return a.v;
    case 'v': { if(env&&Object.prototype.hasOwnProperty.call(env,a.n)) return env[a.n]; if(defs.v[a.n]!==undefined) return defs.v[a.n]; if(a.n in CONSTV) return CONSTV[a.n]; const e=new Error('Biến '+a.n+' chưa có giá trị.'); e.free=a.n; throw e; }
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
    case 'v': if(!bound[a.n]&&defs.v[a.n]===undefined&&!(a.n in CONSTV)) out.add(a.n); break;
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
    case 'v': { const v=defs.v[a.n]; if(v!==undefined) return valAST(v); return a; }
  }
  return a;
}
/* ---------- Biên dịch nhanh sang hàm số thực ---------- */
function compileF(ast,vars){
  const idx={}; vars.forEach((v,i)=>{ idx[v]=i; });
  function c(a,loc){
    switch(a.t){
      case 'n': { const v=qnum(a.q); return ()=>v; }
      case 'f': { const v=a.v; return ()=>v; }
      case 'v': { if(loc&&loc[a.n]) return loc[a.n]; if(a.n in idx){ const i=idx[a.n]; return X=>X[i]; } if(defs.v[a.n]!==undefined){ const v=toF(defs.v[a.n]); return ()=>v; } if(a.n in CONSTV){ const v=CONSTV[a.n]; return ()=>v; } throw uerr('Biến "'+a.n+'" chưa có giá trị.'); }
      case 'neg': { const f=c(a.e,loc); return X=>-f(X); }
      case 'b': { const l=c(a.l,loc), r=c(a.r,loc);
        if(a.op==='+') return X=>l(X)+r(X); if(a.op==='-') return X=>l(X)-r(X); if(a.op==='*') return X=>l(X)*r(X); if(a.op==='/') return X=>l(X)/r(X);
        if(a.r.t==='n'&&!qint(a.r.q)&&a.r.q.d%2n===1n){ const pn=Number(a.r.q.n), qd=Number(a.r.q.d); return X=>{ const b=l(X); return b<0?Math.pow(-Math.pow(-b,1/qd),pn):Math.pow(b,pn/qd); }; }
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
    case 'v': { const v=defs.v[a.n]; if(v!==undefined) return isQ(v)?pconst(v):null; if(a.n in CONSTV) return null; return pvar(a.n); }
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
function realRootsNum(c){ c=utrim(c); const n=c.length-1; if(n<1) return []; const lead=Math.abs(qnum(c[n])); let B=0; for(let i=0;i<n;i++) B=Math.max(B,Math.abs(qnum(c[i]))/lead); B=1+B;
  const f=x=>uevalF(c,x), out=[], N=6000; let px=-B, py=f(px);
  for(let i=1;i<=N;i++){ const x=-B+2*B*i/N, y=f(x); if(py===0) out.push(px); else if(py*y<0){ let lo=px,hi=x,fl=py; for(let k=0;k<80;k++){ const m=(lo+hi)/2,fm=f(m); if(fl*fm<=0) hi=m; else { lo=m; fl=fm; } } out.push((lo+hi)/2); } px=x; py=y; }
  return out; }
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
  const rest=utrim(rr.rest), d=rest.length-1; let approx=false;
  if(d===2) quadRoots(rest[2],rest[1],rest[0]).roots.forEach(r=>{ r.exact=r.ast.t!=='f'; if(!r.exact) approx=true; out.push(r); });
  else if(d>2){ realRootsNum(rest).forEach(v=>{ out.push({ast:Nf(v),f:v,exact:false}); approx=true; }); }
  out.sort((a,b)=>a.f-b.f); return {roots:out,approx:approx,rest:rest};
}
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
    if(i){ h+=(num||prevP===2.6)?mo('·'):(prevNum&&x.t==='b'&&x.op==='^'&&(x.l.t==='n'||x.l.t==='f'))?mo('·'):IT; if(r[1]===2.6||(x.t==='c'&&/^(ln|log|sin|cos|tan|cot|asin|acos|atan)$/.test(x.n))) h+=THIN; }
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
        case 'asin': case 'acos': case 'atan': if(A.length===1) return applyF(mi('arc'+n.slice(1)),A[0]); break;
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
      const nm=(CMDLAB[n]||n); return [mrow(n.length===1?mi(n):'<mi mathvariant="normal">'+XE(nm)+'</mi>',AF,mpar(A.map(x=>ML(x)[0]).join(mo(',')))),4];
    }
  }
  return [mtext('?'),4];
}
const CMDLAB={};
const mml=a=>ML(a)[0];
const MATH=h=>'<math displaystyle="true">'+h+'</math>';
