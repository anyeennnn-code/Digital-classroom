/* ===== Giả lập máy tính: “Cách sửa lỗi thao tác” =====
   Hàm thuần, không đụng DOM (kiểm thử bằng Node: tests/t_calc_fix.mjs). Đọc dữ liệu cổng xuất của bản giả lập
   (bridge.js; khi máy đang báo lỗi data.error = {message, source, text, expr, tree, at}, xem docs/may-tinh/CONG-XUAT-DU-LIEU.md)
   và trả lời giải thích:
     EMU_FIX.explain(data, {t, lcd}) → { ok:true, error:'Math ERROR', title, cause:[câu…], steps:[{text, keys:[…]}], keys:[…], hand }
                                     | { ok:false, why:'noerror' | 'format' }
     t: hàm dịch câu (I18N.t); lcd: ngôn ngữ đang hiện trên máy fx-880BTG PLUS ('vi' | 'en', mặc định 'vi') để gọi đúng tên lỗi, tên ô.
   keys là tên phím của bản giả lập (data-action / data-digit / data-shift-action) để tô sáng lần lượt (lệnh highlight).
   Chỉ tô những phím chắc chắn đúng thứ tự và DỪNG ở bước đầu tiên người học phải tự làm (đưa con trỏ, chọn số để sửa): các bước sau đó không có
   phím sáng, hand = true. Không tô = khi chưa sửa gì, vì bấm theo thì máy tính lại biểu thức cũ và báo lại đúng lỗi đó. */
(function(){
const fin=v=>typeof v==='number'&&isFinite(v);
/* số kiểu Việt Nam: tối đa 10 chữ số có nghĩa, dấu phẩy thập phân, dấu trừ “−” */
function num(v){ if(!fin(v)) return String(v); let t=String(+(+v).toPrecision(10)); if(/e/.test(t)){ const m=/^(-?[\d.]+)e([+-]\d+)$/.exec(t); t=m[1]+'×10^'+(+m[2]); } return t.replace('.',',').replace(/^-/,'−'); }
/* chuỗi trao đổi → cách viết trên máy */
function pretty(s){ return String(s).replace(/\blogb\(([^,()]+),/g,'log$1(').replace(/\blog10\(/g,'log(').replace(/\basin\(/g,'sin⁻¹(').replace(/\bacos\(/g,'cos⁻¹(').replace(/\batan\(/g,'tan⁻¹(')
  .replace(/\bsqrt\(/g,'√(').replace(/\bcbrt\(/g,'∛(').replace(/\bpi\b/g,'π').replace(/\*/g,'×').replace(/\//g,'÷').replace(/-/g,'−'); }
const UNIT={ deg:'độ (D)', rad:'radian (R)', grad:'grad (G)' };

/* ---------- Math ERROR: tính lại chuỗi trao đổi, tìm phép tính đầu tiên vượt miền xác định ---------- */
const FN=['sqrt','cbrt','root','abs','ln','log10','logb','sinh','cosh','tanh','asinh','acosh','atanh','asin','acos','atan','sin','cos','tan'];
function parse(src){
  let i=0; const s=src.replace(/\s+/g,'');
  const peek=()=>s[i], eat=c=>{ if(s[i]===c){ i++; return true; } return false; };
  function expr(){ let n=term(); for(;;){ const c=peek(); if(c==='+'||c==='-'){ const a=i; i++; n={op:c,a:n,b:term(),s0:n.s0,s1:i}; void a; } else return n; } }
  function term(){ let n=unary(); for(;;){ const c=peek(); if(c==='*'||c==='/'){ i++; const b=unary(); n={op:c,a:n,b,s0:n.s0,s1:i}; } else return n; } }
  function unary(){ const a=i; if(eat('-')){ const u=unary(); return {op:'neg',a:u,s0:a,s1:i}; } if(eat('+')) return unary(); return power(); }
  function power(){ const p=primary(); if(eat('^')){ const e=unary(); return {op:'^',a:p,b:e,s0:p.s0,s1:i}; } return p; }
  function primary(){ const a=i, m=/^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
    if(m){ i+=m[0].length; return {v:parseFloat(m[0]),s0:a,s1:i}; }
    if(s.startsWith('pi',i)&&!/[a-z(]/.test(s[i+2]||'')){ i+=2; return {v:Math.PI,s0:a,s1:i}; }
    for(const f of FN){ if(s.startsWith(f+'(',i)){ i+=f.length+1; const args=[expr()]; while(eat(',')) args.push(expr()); if(!eat(')')) throw new Error('parse'); return {fn:f,args,s0:a,s1:i}; } }
    if(s[i]==='e'&&!/[a-z(]/.test(s[i+1]||'')){ i++; return {v:Math.E,s0:a,s1:i}; }
    if(eat('(')){ const n=expr(); if(!eat(')')) throw new Error('parse'); return {...n,s0:a,s1:i}; }
    throw new Error('parse'); }
  const n=expr(); if(i!==s.length) throw new Error('parse'); return {n,s};
}
function findMath(src,unit,complex){
  let P; try{ P=parse(src); }catch(e){ return null; } const S=P.s, txt=n=>pretty(S.slice(n.s0,n.s1));
  const k=unit==='deg'?Math.PI/180:unit==='grad'?Math.PI/200:1, half=unit==='deg'?180:unit==='grad'?200:Math.PI;
  const bad=(kind,n,extra)=>{ const e=new Error(kind); e.info=Object.assign({kind,part:txt(n)},extra||{}); throw e; };
  const big=(v,n)=>{ if(!isFinite(v)||Math.abs(v)>=1e100) bad('overflow',n); return v; };
  function ev(n){
    if('v' in n) return n.v;
    if(n.op==='neg') return -ev(n.a);
    if(n.op){ const a=ev(n.a), b=ev(n.b);
      if(n.op==='+') return big(a+b,n); if(n.op==='-') return big(a-b,n); if(n.op==='*') return big(a*b,n);
      if(n.op==='/'){ if(b===0||Math.abs(b)<1e-300) bad('div0',n,{den:txt(n.b)}); return big(a/b,n); }
      if(n.op==='^'){ if(a===0&&b<=0) bad(b===0?'zero0':'zeroNeg',n); if(a<0&&!Number.isInteger(b)&&!complex){ const q=1/b; if(!(Number.isInteger(Math.round(q))&&Math.abs(q-Math.round(q))<1e-9&&Math.round(q)%2)) bad('negPow',n,{base:num(a),exp:num(b)}); return -Math.pow(-a,b); } return big(Math.pow(a,b),n); } }
    const x=n.args.map(ev), a=x[0], f=n.fn, arg=num(a);
    switch(f){
      case 'sqrt': if(a<0&&!complex) bad('sqrtNeg',n,{arg}); return Math.sqrt(Math.abs(a));
      case 'cbrt': return Math.cbrt(a);
      case 'root': { const r=x[1]; if(r===0) bad('rootZero',n); if(a<0&&Number.isInteger(r)&&r%2===0) bad('rootEven',n,{arg,idx:num(r)}); return a<0?-Math.pow(-a,1/r):Math.pow(a,1/r); }
      case 'abs': return Math.abs(a);
      case 'ln': case 'log10': if(a<=0) bad('logArg',n,{arg,fn:f==='ln'?'ln':'log'}); return f==='ln'?Math.log(a):Math.log10(a);
      case 'logb': { const B=a, X=x[1]; if(B<=0||B===1) bad('logBase',n,{base:num(B)}); if(X<=0) bad('logArg',n,{arg:num(X),fn:'log'+num(B)}); return Math.log(X)/Math.log(B); }
      case 'asin': case 'acos': if(Math.abs(a)>1) bad('arcRange',n,{arg,fn:f==='asin'?'sin⁻¹':'cos⁻¹'}); return (f==='asin'?Math.asin(a):Math.acos(a))/k;
      case 'atan': return Math.atan(a)/k;
      case 'acosh': if(a<1) bad('acosh',n,{arg}); return Math.acosh(a);
      case 'atanh': if(Math.abs(a)>=1) bad('atanh',n,{arg}); return Math.atanh(a);
      case 'sinh': return big(Math.sinh(a),n); case 'cosh': return big(Math.cosh(a),n); case 'tanh': return Math.tanh(a); case 'asinh': return Math.asinh(a);
      case 'sin': return Math.sin(a*k); case 'cos': return Math.cos(a*k);
      case 'tan': { const r=(a/half)-0.5; if(Math.abs(r-Math.round(r))<1e-10) bad('tan90',n,{arg}); return Math.tan(a*k); }
    }
    return NaN; }
  try{ const v=ev(P.n); if(!isFinite(v)||Math.abs(v)>=1e100) return {kind:'overflow',part:pretty(S)}; return null; }catch(e){ return e.info||null; }
}

/* ---------- Syntax ERROR: đọc cây biểu thức ---------- */
const SLOT={ frac:{num:'tử số',den:'mẫu số',_:'phân số'}, mixed:{int:'phần nguyên',num:'tử số',den:'mẫu số',_:'hỗn số'}, sqrt:{arg:'biểu thức dưới dấu căn',_:'căn bậc hai'},
  cbrt:{arg:'biểu thức dưới dấu căn',_:'căn bậc ba'}, nthroot:{idx:'chỉ số căn',arg:'biểu thức dưới dấu căn',_:'căn bậc n'}, abs:{arg:'biểu thức trong dấu giá trị tuyệt đối',_:'giá trị tuyệt đối'},
  sup:{exp:'số mũ',_:'lũy thừa'}, pow10:{exp:'số mũ của 10',_:'10 mũ'}, times10:{exp:'số mũ của ×10',_:'×10ˣ'}, epow:{exp:'số mũ của e',_:'e mũ'}, logn:{base:'cơ số',arg:'biểu thức lấy logarit',_:'logarit cơ số bất kì'},
  sum:{body:'biểu thức',lower:'cận dưới',upper:'cận trên',_:'tổng Σ'}, product:{body:'biểu thức',lower:'cận dưới',upper:'cận trên',_:'tích Π'}, integral:{body:'hàm số',lower:'cận dưới',upper:'cận trên',_:'tích phân'},
  derivative:{body:'hàm số',at:'giá trị x',_:'đạo hàm'} };
function emptySlot(tree){ for(const n of tree||[]){ if(n.t){ const L=SLOT[n.t]||{}; for(const k of Object.keys(n)){ if(k==='t'||!Array.isArray(n[k])) continue; if(!n[k].length) return {t:n.t,slot:k,tname:L._||n.t,sname:L[k]||'ô nhập'}; const d=emptySlot(n[k]); if(d) return d; } } } return null; }
const isOp=n=>n&&!n.t&&!n.neg&&['+','-','×','÷'].includes(n.c);
const opName={'+':'cộng (+)','-':'trừ (−)','×':'nhân (×)','÷':'chia (÷)'};
function seqIssue(list,top){
  /* bỏ qua mẫu nhập (coi như một toán hạng) */
  for(let i=0;i<list.length;i++){
    const n=list[i], prev=list[i-1], next=list[i+1];
    if(isOp(n)&&(n.c==='×'||n.c==='÷')&&(!prev||(!prev.t&&prev.c==='('))) return {kind:'opStart',op:n.c,last:false};
    if(isOp(n)&&isOp(next)&&(next.c==='×'||next.c==='÷')) return {kind:'opDouble',op:n.c+next.c};
    if(isOp(n)&&(!next||(!next.t&&next.c===')'))) return {kind:'opEnd',op:n.c,last:top&&i===list.length-1};
    if(!n.t&&n.c==='('&&next&&!next.t&&next.c===')'){ const name=list.slice(Math.max(0,i-4),i).filter(x=>!x.t).map(x=>x.c).join('').replace(/^.*?([A-Za-z⁻¹]+)$/,'$1'); return {kind:'emptyParen',fn:/[a-z]/.test(name)?name:''}; }
    if(!n.t&&n.c==='.'){ let j=i+1; while(list[j]&&!list[j].t&&/\d/.test(list[j].c)) j++; if(list[j]&&!list[j].t&&list[j].c==='.') return {kind:'twoDots'}; }
  }
  let depth=0; for(const n of list){ if(!n.t&&n.c==='(') depth++; else if(!n.t&&n.c===')'){ depth--; if(depth<0) return {kind:'extraClose'}; } }
  for(const n of list){ if(n.t){ for(const k of Object.keys(n)){ if(Array.isArray(n[k])){ const r=seqIssue(n[k],false); if(r) return r; } } } }
  return null; }
function nodeAt(tree,path){ let list=tree, n=null; for(let i=0;i<path.length;i++){ const p=path[i]; if(typeof p==='number'){ n=list[p]; } else { list=n&&n[p]||[]; } } return n; }
function prevOf(tree,path){ const idx=path[path.length-1], list=path.length===1?tree:(nodeAt(tree,path.slice(0,-2))||{})[path[path.length-2]]||[]; return list[idx-1]; }

/* ---------- câu trả lời ---------- */
const GOTO={ text:'Bấm ◀ (hoặc ▶) để quay lại biểu thức. Máy giữ nguyên biểu thức, không cần gõ lại.', keys:['cursor-left'] };
const EQ={ text:'Sửa xong, bấm = để tính lại.', keys:['equals'] };
const AC={ text:'Bấm AC để tắt thông báo lỗi và quay lại màn hình nhập (máy giữ các số đã nhập).', keys:['clear'] };
/* phím sáng tới bước tự làm đầu tiên thì dừng; part: trong bước có phím nhưng còn phần phải tự làm */
function lit(steps){ const keys=[]; let hand=false; const out=steps.map(s=>{ if(hand||!s.keys){ hand=true; return { text:s.text }; } keys.push(...s.keys); if(s.part) hand=true; return { text:s.text, keys:s.keys }; }); return { steps:out, keys, hand }; }
function done(error,title,cause,steps){ return Object.assign({ ok:true, error, title, cause, raw:steps }, lit(steps)); }

function syntax(E){
  const tree=E.tree||[], expr=E.text?'“'+E.text.replace(/-/g,'−')+'”':'biểu thức';
  if(Array.isArray(E.at)&&E.at.length){ const p=prevOf(tree,E.at), after=p&&!p.t?(/\d/.test(p.c)?'sau số '+p.c:p.c===')'?'sau dấu ngoặc đóng':'sau “'+p.c+'”'):'giữa biểu thức';
    return done(E.message,'Dấu (−) đặt sai chỗ',['Phím (−) là dấu âm của một số, chỉ đặt ở đầu số (ví dụ (−)5). Trong '+expr+' dấu (−) nằm '+after+', máy không hiểu là phép trừ.','Muốn trừ thì dùng phím − (trừ) ở hàng phím dưới; muốn nhân với số âm thì bấm × trước rồi mới bấm (−).'],
      [{text:'Bấm ◀: máy đưa con trỏ tới ngay trước dấu (−) đặt sai.',keys:['cursor-left']},{text:'Bấm ▶ để đưa con trỏ qua dấu (−).',keys:['cursor-right']},{text:'Bấm DEL để xóa dấu (−).',keys:['delete']},{text:'Bấm − (phím trừ) nếu muốn trừ (hoặc × rồi (−) nếu muốn nhân với số âm).',keys:['subtract']},EQ]); }
  const es=emptySlot(tree);
  if(es){ const nav=es.t==='frac'||es.t==='mixed'?'dùng ◀ ▶ ▲ ▼':'dùng ◀ ▶';
    return done(E.message,'Còn ô nhập để trống',['Trong '+expr+', '+es.sname+' của '+es.tname+' còn trống (ô hình vuông). Máy cần đủ số ở mọi ô của mẫu nhập mới tính được.'],
      [GOTO,{text:'Sau đó '+nav+' đưa con trỏ vào '+es.sname+' của '+es.tname+', nhập số còn thiếu (hoặc bấm DEL ở ngay sau mẫu để xóa cả mẫu nếu bấm nhầm).'},EQ]); }
  const q=seqIssue(tree,true);
  if(q){
    if(q.kind==='opEnd') return done(E.message,'Thiếu số sau dấu phép tính',['Biểu thức '+expr+' có dấu '+opName[q.op]+' mà sau đó chưa có số (hoặc ngay trước dấu ngoặc đóng).'],
      q.last?[GOTO,{text:'Bấm DEL để xóa dấu '+opName[q.op]+' thừa ở cuối (hoặc nhập tiếp số còn thiếu).',keys:['delete']},EQ]:[GOTO,{text:'Dùng ◀ ▶ đưa con trỏ tới ngay sau dấu '+opName[q.op]+', nhập số còn thiếu hoặc bấm DEL để xóa dấu đó.'},EQ]);
    if(q.kind==='opStart') return done(E.message,'Thiếu số trước dấu phép tính',['Dấu '+opName[q.op]+' trong '+expr+' đứng ở đầu biểu thức hoặc ngay sau dấu mở ngoặc nên không có số đứng trước để '+(q.op==='×'?'nhân':'chia')+'.'],
      [GOTO,{text:'Dùng ◀ ▶ đưa con trỏ tới ngay sau dấu '+opName[q.op]+', bấm DEL để xóa, hoặc nhập số còn thiếu đứng trước dấu.'},EQ]);
    if(q.kind==='opDouble') return done(E.message,'Hai dấu phép tính đứng liền nhau',['Trong '+expr+' có hai dấu phép tính liền nhau “'+q.op+'”, giữa chúng thiếu một số.','Số âm đứng sau dấu nhân, chia thì dùng phím (−), không dùng phím −.'],
      [GOTO,{text:'Dùng ◀ ▶ đưa con trỏ tới ngay sau dấu thừa, bấm DEL để xóa (hoặc nhập số còn thiếu ở giữa hai dấu).'},EQ]);
    if(q.kind==='emptyParen') return done(E.message,'Hàm chưa có giá trị bên trong',['Trong '+expr+(q.fn?' hàm '+q.fn:'')+' có cặp ngoặc “( )” rỗng, máy không biết tính với số nào.'],
      [GOTO,{text:'Dùng ◀ ▶ đưa con trỏ vào giữa cặp ngoặc, nhập số hoặc biểu thức.'},EQ]);
    if(q.kind==='twoDots') return done(E.message,'Một số có hai dấu thập phân',['Trong '+expr+' có số chứa hai dấu chấm thập phân (phím •). Mỗi số chỉ có một dấu thập phân.'],
      [GOTO,{text:'Dùng ◀ ▶ đưa con trỏ tới ngay sau dấu • thừa và bấm DEL để xóa.'},EQ]);
    if(q.kind==='extraClose') return done(E.message,'Thừa dấu ngoặc đóng',['Trong '+expr+' có dấu ngoặc đóng “)” mà không có dấu ngoặc mở tương ứng.','Máy tự đóng các ngoặc còn mở ở cuối biểu thức, nên không cần bấm ) ở cuối.'],
      [GOTO,{text:'Dùng ◀ ▶ đưa con trỏ tới ngay sau dấu “)” thừa và bấm DEL để xóa.'},EQ]); }
  return done(E.message,'Biểu thức viết sai cú pháp',['Máy không đọc được '+expr+'. Thường gặp: thiếu số trước hoặc sau dấu phép tính, dùng phím − thay cho (−) (hoặc ngược lại), ô nhập còn trống, hàm thiếu giá trị bên trong.'],
    [GOTO,{text:'Kiểm tra lần lượt từng phần của biểu thức bằng ◀ ▶, sửa chỗ sai (DEL để xóa, gõ để chèn).'},EQ]);
}
const MATH={
  div0:i=>['Phép chia cho 0: trong “'+i.part+'” mẫu số “'+i.den+'” có giá trị bằng 0. Không có phép chia cho 0.','Kiểm tra lại số đã nhập ở mẫu số (hoặc giá trị biến dùng ở mẫu số).'],
  sqrtNeg:i=>['Căn bậc hai của số âm: “'+i.part+'” có biểu thức dưới dấu căn bằng '+i.arg+' < 0. Trong tập số thực, căn bậc hai chỉ có nghĩa khi biểu thức dưới căn ≥ 0.','Nếu cần số phức, chọn mode Số phức (MENU → Complex).'],
  logArg:i=>['Logarit của số không dương: “'+i.part+'” có '+i.fn+'('+i.arg+') với '+i.arg+' ≤ 0. Logarit chỉ có nghĩa khi biểu thức lấy logarit > 0.'],
  logBase:i=>['Cơ số logarit không hợp lệ: “'+i.part+'” có cơ số '+i.base+'. Cơ số logarit phải lớn hơn 0 và khác 1.'],
  arcRange:i=>['Giá trị ngoài miền của hàm lượng giác ngược: '+i.fn+'('+i.arg+'). Hàm '+i.fn+' chỉ nhận giá trị từ −1 đến 1.','Có thể đã nhập số đo góc thay cho giá trị sin/cos, hoặc nhầm thứ tự phép tính.'],
  tan90:i=>['tan không xác định: “'+i.part+'” có góc '+i.arg+' ứng với 90° + k·180° (cos bằng 0).'],
  zero0:()=>['0 mũ 0 không xác định.'],
  zeroNeg:i=>['0 mũ số âm: “'+i.part+'” tương đương phép chia cho 0.'],
  negPow:i=>['Lũy thừa của số âm với số mũ không nguyên: ('+i.base+')^'+i.exp+' không có giá trị trong tập số thực.','Kiểm tra lại dấu (−): nhớ đặt số âm trong ngoặc khi cần, ví dụ (−2)² khác −2².'],
  rootEven:i=>['Căn bậc chẵn của số âm: “'+i.part+'” có biểu thức dưới căn bằng '+i.arg+' < 0.'],
  rootZero:i=>['Căn bậc 0 không xác định: chỉ số căn trong “'+i.part+'” bằng 0.'],
  acosh:i=>['cosh⁻¹ chỉ nhận giá trị ≥ 1, nhưng giá trị là '+i.arg+'.'], atanh:i=>['tanh⁻¹ chỉ nhận giá trị trong khoảng (−1 ; 1), nhưng giá trị là '+i.arg+'.'],
  overflow:i=>['Kết quả hoặc một bước tính trung gian quá lớn (từ 10¹⁰⁰ trở lên): “'+i.part+'”. Máy chỉ tính được số có giá trị tuyệt đối nhỏ hơn 10¹⁰⁰.','Có thể đã nhập thừa chữ số 0, sai số mũ hoặc dùng giai thừa quá lớn.']
};
/* số 0 ở mẫu nằm ngay cuối biểu thức (… ÷ 0 hoặc phân số có mẫu 0): số lần bấm DEL để xóa nó, không phải thì 0 */
function zeroEnd(tree){ const zero=L=>L.length&&L.every(n=>!n.t&&!n.neg&&(n.c==='0'||n.c==='.'))?L.length:0, last=tree[tree.length-1];
  if(last&&last.t==='frac') return zero(last.den||[]);
  let i=tree.length; while(i>0&&!tree[i-1].t&&/^[0-9.]$/.test(tree[i-1].c)) i--; const p=tree[i-1]; return p&&!p.t&&p.c==='÷'?zero(tree.slice(i)):0; }
/* ứng dụng Phân phối: cổng không cho biết đang ở loại nào, nên nêu điều kiện của từng loại */
function dist(E){ return done(E.message,'Tham số của phân phối chưa hợp lệ',['Phân phối chuẩn: độ lệch chuẩn σ phải lớn hơn 0; cận dưới không được lớn hơn cận trên.',
    'Tính ngược phân phối chuẩn: diện tích (xác suất) phải lớn hơn 0 và nhỏ hơn 1.','Phân phối nhị thức: N là số tự nhiên, p từ 0 đến 1. Phân phối Poisson: λ không âm.'],
  [AC,{text:'Dùng ▲ ▼ chọn ô có số chưa hợp lệ (ví dụ σ = 0), nhập lại số đúng.'},{text:'Bấm = để tính lại.'}]); }
function math(E,data){
  const expr=E.text?'“'+E.text.replace(/-/g,'−')+'”':'biểu thức';
  /* mode có màn hình riêng */
  if(!E.tree||!E.tree.length){
    if((data.mode==='equation'||data.mode==='inequality')&&Array.isArray(data.coefficients)&&data.coefficients[0]===0&&(data.group==='poly'||data.mode==='inequality'))
      return done(E.message,'Hệ số bậc cao nhất bằng 0',['Hệ số a (của x có số mũ cao nhất) đang bằng 0, nên đây không còn là '+(data.mode==='equation'?'phương trình':'bất phương trình')+' bậc '+(data.degree||'')+'.'],
        [AC,{text:'Nhập lại hệ số a khác 0, hoặc chọn lại kiểu có bậc thấp hơn (MENU, chọn lại mode).'},{text:'Bấm = qua các ô để giải lại.',keys:['equals']}]);
    if(data.mode==='equation') return done(E.message,'Không giải được với các hệ số đã nhập',['Máy báo Math ERROR khi giải '+(data.group==='simul'?'hệ phương trình':'phương trình')+'. Thường do hệ số nhập quá lớn hoặc có ô nhập biểu thức không tính được.'],[AC,{text:'Kiểm tra lại từng hệ số (◀ ▶ ▲ ▼ để chọn ô), nhập lại số đúng.'},{text:'Bấm = qua các ô để giải lại.',keys:['equals']}]);
    if(data.mode==='table') return done(E.message,'Bảng giá trị không tính được',['Máy báo Math ERROR khi lập bảng giá trị: giá trị Start, End hoặc Step nhập vào không tính được, hoặc vượt quá phạm vi máy.'],[AC,{text:'Bấm = để qua phần nhập f(x), kiểm tra Start, End, Step rồi bấm = lần nữa.',keys:['equals'],part:1}]);
    return done(E.message,'Phép tính vượt miền xác định',['Máy báo Math ERROR: có phép chia cho 0, giá trị ngoài miền xác định của hàm số, hoặc kết quả quá lớn (≥ 10¹⁰⁰).'],[AC,{text:'Kiểm tra lại số liệu đã nhập rồi tính lại.'}]); }
  const f=E.expr?findMath(E.expr,data.angleUnit,data.mode==='complex'):null;
  if(f&&MATH[f.kind]){
    const cause=MATH[f.kind](f); if(f.kind==='tan90'||f.kind==='arcRange') cause.push('Máy đang ở đơn vị góc '+(UNIT[data.angleUnit]||data.angleUnit)+'. Nếu góc trong bài tính theo đơn vị khác, đổi đơn vị trong SETUP (SHIFT, MENU).');
    return done(E.message,{div0:'Chia cho 0',sqrtNeg:'Căn bậc hai của số âm',logArg:'Logarit của số không dương',logBase:'Cơ số logarit không hợp lệ',arcRange:'Giá trị ngoài miền của sin⁻¹, cos⁻¹',tan90:'tan của góc 90° + k·180°',zero0:'0 mũ 0',zeroNeg:'0 mũ số âm',negPow:'Lũy thừa số âm với số mũ không nguyên',rootEven:'Căn bậc chẵn của số âm',rootZero:'Căn bậc 0',acosh:'Giá trị ngoài miền của cosh⁻¹',atanh:'Giá trị ngoài miền của tanh⁻¹',overflow:'Kết quả quá lớn'}[f.kind],
      cause,f.kind==='div0'&&zeroEnd(E.tree)?[GOTO,{text:'Bấm DEL để xóa số 0 ở mẫu số.',keys:Array(zeroEnd(E.tree)).fill('delete')},{text:'Nhập số khác 0 vào chỗ vừa xóa, rồi bấm = để tính lại.'}]:[GOTO,{text:'Dùng ◀ ▶ đưa con trỏ tới phần “'+f.part+'”, sửa số hoặc phép tính cho đúng miền xác định (DEL để xóa, gõ để chèn).'},EQ]); }
  const txt=E.text||'', c=[];
  if(/!/.test(txt)) c.push('Giai thừa n! chỉ tính được với n là số tự nhiên từ 0 đến 69.');
  if(/Ans|PreAns|[A-FMxyz]/.test(txt.replace(/[a-z]+\(/g,''))) c.push('Biểu thức có Ans hoặc biến nhớ (A, B, …, M, x, y): giá trị đang lưu trong đó có thể làm phép tính chia cho 0 hoặc vượt miền xác định. Kiểm tra giá trị biến (SHIFT, RCL).');
  if(/∫|d\/dx|Σ|Π/.test(txt)) c.push('Với tích phân, đạo hàm, tổng: hàm số phải xác định tại mọi giá trị x được dùng (trên cả đoạn lấy tích phân, tại điểm lấy đạo hàm).');
  if(E.source==='calc') c.push('Lỗi xảy ra khi thay giá trị biến bằng CALC: giá trị vừa nhập làm biểu thức không xác định (ví dụ mẫu số bằng 0).');
  c.push('Nguyên nhân thường gặp của Math ERROR: chia cho 0, căn bậc hai hoặc logarit của số âm, sin⁻¹ / cos⁻¹ của số lớn hơn 1, kết quả từ 10¹⁰⁰ trở lên.');
  return done(E.message,'Phép tính vượt miền xác định',['Máy không tính được '+expr+'.'].concat(c),[GOTO,{text:'Dùng ◀ ▶ tìm phần gây lỗi theo các gợi ý trên và sửa lại.'},EQ]);
}
function other(E,data){
  const m=E.message, expr=E.text?'“'+E.text.replace(/-/g,'−')+'”':'biểu thức', handler=!E.tree||!E.tree.length;
  const back=handler?AC:GOTO;
  if(m==='Stack ERROR') return done(m,'Biểu thức quá dài, quá nhiều phép tính chờ',['Biểu thức '+expr+' có quá nhiều phép tính phải chờ tính cùng lúc (nhiều ngoặc lồng nhau hoặc nhiều phép tính ưu tiên khác nhau). Máy chỉ giữ được 24 phép tính chờ.'],
    [back,{text:'Tách thành nhiều bước: tính một phần trước, bấm =, rồi dùng Ans cho phần tiếp theo.'}]);
  if(m==='Argument ERROR') return done(m,'Đối số của hàm không hợp lệ',['Một hàm trong '+expr+' nhận giá trị không phù hợp. Ví dụ: GCD, LCM chỉ nhận số nguyên (LCM không nhận số âm); RanInt#(a, b) cần a, b nguyên và a < b.'],
    [back,{text:'Dùng ◀ ▶ tới hàm đó, sửa giá trị bên trong cho đúng yêu cầu.'},handler?{text:'Tính lại.'}:EQ]);
  if(m==='Dimension ERROR') return done(m,'Kích thước ma trận, vectơ không phù hợp',['Phép tính với ma trận / vectơ cần kích thước phù hợp: cộng, trừ cần cùng kích thước; nhân A×B cần số cột của A bằng số hàng của B; định thức, ma trận nghịch đảo, A², A³ cần ma trận vuông; tích vô hướng, tích có hướng cần hai vectơ cùng số chiều (tích có hướng: 3 chiều).'],
    [back,{text:'Kiểm tra kích thước các ma trận / vectơ đã định nghĩa (OPTN, Định nghĩa ma trận) rồi sửa phép tính hoặc định nghĩa lại.'}]);
  if(m==='Cannot Solve') return done(m,'SOLVE không tìm được nghiệm',['Máy không tìm được nghiệm của '+expr+' bắt đầu từ giá trị đầu đã nhập: phương trình có thể vô nghiệm, hoặc nghiệm ở quá xa giá trị đầu.'],
    [{text:'Bấm AC để thoát.',keys:['clear']},{text:'Kiểm tra lại phương trình (dấu =, hệ số). Bấm SHIFT, SOLVE lần nữa và nhập giá trị đầu khác, gần nghiệm dự đoán (có thể xem đồ thị trong ToánPad để ước lượng).'}]);
  if(m==='Time Out') return done(m,'Tính quá lâu, không hội tụ',['Máy không tính xong '+expr+' trong giới hạn: thường gặp ở tích phân, đạo hàm của hàm có điểm gián đoạn, điểm gãy (ví dụ giá trị tuyệt đối) hoặc dao động mạnh trên khoảng đang xét.'],
    [back,{text:'Đổi cận tích phân để tránh điểm gián đoạn, hoặc tách thành nhiều đoạn nhỏ; với đạo hàm, chọn điểm khác điểm gãy.'}]);
  if(m==='Range ERROR'){ const st=data.step, cnt=fin(data.start)&&fin(data.end)&&fin(st)&&st?Math.floor(Math.abs((data.end-data.start)/st)+1e-9)+1:null, mx=data.g?30:45;
    return done(m,'Khoảng giá trị của bảng không hợp lệ',[st===0?'Bước nhảy Step đang bằng 0, máy không lập được bảng.':'Bảng có quá nhiều dòng'+(cnt?': từ Start = '+num(data.start)+' đến End = '+num(data.end)+' với Step = '+num(st)+' cần '+cnt+' dòng':'')+', trong khi máy chỉ lập tối đa '+mx+' dòng'+(data.g?' khi có cả f(x) và g(x)':'')+'.'],
      [AC,{text:'Bấm = để qua phần nhập hàm số, nhập lại Start, End, Step sao cho (End − Start) ÷ Step + 1 ≤ '+mx+(st===0?' và Step khác 0':'')+', rồi bấm = để lập bảng.',keys:['equals'],part:1}]); }
  if(m==='Variable ERROR') return done(m,'Phương trình không có biến để giải',['SOLVE cần phương trình có ít nhất một biến (x, y, A, B, …). Biểu thức '+expr+' không có biến nào.'],
    [{text:'Bấm AC để thoát.',keys:['clear']},{text:'Nhập lại phương trình có biến (bấm ALPHA rồi phím biến, hoặc phím x), rồi bấm SHIFT, SOLVE.'}]);
  return done(m,'Máy báo lỗi',['Máy báo '+m+' khi tính '+expr+'.'],[back,{text:'Kiểm tra lại thao tác và số liệu đã nhập.'}]);
}
/* ---------- fx-880BTG PLUS: cùng bộ máy tính toán và cùng tên phím trong highlight (bridge.js đổi sang phím 880),
   chỉ khác chữ trên phím và cách vào chức năng → đổi lời hướng dẫn cho đúng máy ---------- */
const P880=[[/◀/g,'←'],[/▶/g,'→'],[/▲/g,'↑'],[/▼/g,'↓'],[/([Bb]ấm) =/g,'$1 EXE'],[/phím •/g,'phím .'],
  [/MENU → Complex/g,'HOME → Số phức'],[/MENU, chọn lại mode/g,'HOME, chọn lại ứng dụng'],[/SETUP \(SHIFT, MENU\)/g,'SETTINGS'],
  [/\(SHIFT, RCL\)/g,'(VARIABLE)'],[/bấm ALPHA rồi phím biến, hoặc phím x/g,'bấm VARIABLE rồi chọn biến, hoặc phím x'],
  [/Bấm SHIFT, SOLVE lần nữa/g,'Chạy lại Solver (TOOLS trong ứng dụng Ptrình)'],[/rồi bấm SHIFT, SOLVE/g,'rồi chạy Solver (TOOLS trong ứng dụng Ptrình)'],
  [/OPTN, Định nghĩa ma trận/g,'TOOLS, Định nghĩa ma trận'],[/(mode Số phức)/g,'ứng dụng Số phức'],[/MENU\b/g,'HOME']];
/* cùng quy tắc cho câu đã dịch sang tiếng Anh */
const P880EN=[[/([Pp]ress) =/g,'$1 EXE'],[/the • key/g,'the . key'],[/MENU → Complex/g,'HOME → Complex'],[/MENU, choose the mode again/g,'HOME, choose the app again'],[/SETUP \(SHIFT, MENU\)/g,'SETTINGS'],
  [/press ALPHA then a variable key, or the x key/g,'press VARIABLE and choose a variable, or press the x key'],[/Press SHIFT, SOLVE again/g,'Run Solver again (TOOLS in the Equation app)'],[/then press SHIFT, SOLVE/g,'then run Solver (TOOLS in the Equation app)'],
  [/OPTN, Define Matrix/g,'TOOLS, Define Matrix']];
/* tên lỗi, tên ô đúng như chữ đang hiện trên máy 880 tiếng Việt (web/lcd-pixels.js, calculator.js của bản giả lập) */
const LCDVI=[[/Math ERROR/g,'Lỗi phép tính'],[/Syntax ERROR/g,'Lỗi cú pháp'],[/Stack ERROR/g,'Lỗi nhóm phtính'],[/Time Out/g,'Hết thời gian'],[/Memory ERROR/g,'Lỗi bộ nhớ'],[/Dimension ERROR/g,'Lỗi kích thước'],
  [/Range ERROR/g,'Lỗi phạm vi'],[/Argument ERROR/g,'Lỗi đối số'],[/Cannot Solve/g,'Không giải được'],[/\bStart\b/g,'Bđầu'],[/\bEnd\b/g,'Kthúc'],[/\bStep\b/g,'Bước']];
const sub=(L,s)=>L.reduce((a,[re,to])=>a.replace(re,to),String(s));
function adapt880(r,d,t,vi){
  const w=s=>{ const x=sub(P880,sub(P880EN,t(s))); return vi?sub(LCDVI,x):x; }, own=(s,keys,part)=>({ text:vi?sub(LCDVI,t(s)):t(s), keys, part });
  const steps=r.raw.map(st=>{
    /* Bảng giá trị của 880: khoảng Start, End, Step đặt trong TOOLS (Phạm vi bảng), không qua phần nhập hàm số */
    if(d.mode==='table'&&st.keys&&st.keys[0]==='equals'&&/Start|f\(x\)/.test(st.text))
      return own(r.error==='Range ERROR'?'Mở TOOLS, chọn Phạm vi bảng, nhập lại Start, End, Step sao cho số dòng không vượt giới hạn'+(d.g?' (30 dòng khi có cả f(x) và g(x))':' (45 dòng)')+(d.step===0?', Step khác 0':'')+', rồi bấm EXE để lập bảng.':'Mở TOOLS, chọn Phạm vi bảng, kiểm tra Start, End, Step rồi bấm EXE để lập bảng.',['optn'],1);
    /* 880 không dùng ← → để rời màn hình lỗi: EXE (hoặc Quay lại, OK, AC) tắt thông báo, đưa về biểu thức, con trỏ đặt ở chỗ lỗi */
    if(st===GOTO) return own('Bấm EXE (hoặc Quay lại) để tắt thông báo lỗi và quay lại biểu thức. Máy giữ nguyên biểu thức, không cần gõ lại.',['equals']);
    if(st.keys&&st.keys[0]==='cursor-left'&&/con trỏ tới ngay trước dấu \(−\)/.test(st.text)) return own('Bấm EXE (hoặc Quay lại): máy tắt thông báo lỗi và đưa con trỏ tới ngay trước dấu (−) đặt sai.',['equals']);
    return Object.assign({},st,{ text:w(st.text) }); });
  return Object.assign({ ok:true, error:vi?sub(LCDVI,r.error):r.error, title:w(r.title), cause:r.cause.map(w) }, lit(steps)); }
function explain(d,o){
  if(!d||typeof d!=='object'||d.v!==1) return { ok:false, why:'format' };
  const E=d.error; if(!E||!E.message) return { ok:false, why:'noerror' };
  const t=o&&o.t||(s=>s), m=E.message;
  const r=(d.app==='distribution'||d.mode==='distribution')&&/^(Math|Argument) ERROR$/.test(m)?dist(E):m==='Syntax ERROR'?syntax(E):m==='Math ERROR'?math(E,d):other(E,d);
  if(/880/.test(d.model||'')) return adapt880(r,d,t,!(o&&o.lcd==='en'));
  return Object.assign({ ok:true, error:r.error, title:t(r.title), cause:r.cause.map(x=>t(x)) }, lit(r.raw.map(st=>Object.assign({},st,{ text:t(st.text) })))); }
window.EMU_FIX={ explain:explain, findMath:findMath };
})();
