/* ===== Giả lập máy tính → ToánPad: chuyển dữ liệu của cổng xuất (bridge.js của bản giả lập) thành lệnh ToánPad =====
   Hàm thuần, không đụng DOM (kiểm thử bằng Node: tests/t_calc_link.mjs). Đặc tả cổng xuất: docs/may-tinh/CONG-XUAT-DU-LIEU.md; tình trạng: docs/may-tinh/LIEN-KET-TOANPAD.md.
   plan(data) → { ok:true, msgs:[lệnh ToánPad…], tab, note } hoặc { ok:false, why:'format'|'empty'|'mode'|'home'|'error'|'solve', mode }.
   Tính toán → {toanpad:'cas'}; Bảng giá trị → {toanpad:'graphData'} (đường f, g và các điểm); Thống kê → {toanpad:'stat'};
   Phương trình: đa thức → {toanpad:'graphData'} (đồ thị y = đa thức, điểm nghiệm thực trên Ox, đỉnh / cực trị); hệ 2 ẩn → hai đường thẳng
   và giao điểm; hệ 3 ẩn → {toanpad:'solid'} (ba mặt phẳng và giao điểm trong Hình không gian); hệ 4 ẩn → why:'dim'.
   Bất phương trình: đồ thị y = đa thức, miền nghiệm (bất phương trình một ẩn, ToánPad tô dải và ghi tập nghiệm S), các đầu mút trên Ox. */
(function(){
/* tên hồi quy của máy → khóa REGS của ToánPad (08_thong_ke.js) */
const REG={ linear:'lin', quad:'quad', log:'log', 'exp-e':'exp', 'exp-ab':'abexp', power:'pow', inverse:'inv' };
const DEG={ deg:'pi/180', grad:'pi/200' };
/* vị trí ngoặc đóng khớp với ngoặc mở ở i */
function close(s,i){ let k=0; for(let j=i;j<s.length;j++){ if(s[j]==='(') k++; else if(s[j]===')'){ k--; if(!k) return j; } } return -1; }
/* chuỗi trao đổi (ASCII, xem đặc tả) → cú pháp ToánPad; đối số lượng giác theo đơn vị góc của máy đổi về radian. null nếu không chuyển được */
function toTP(expr,unit){
  if(expr==null) return null; let s=String(expr);
  if(/[^0-9A-Za-z.+\-*/^(),]/.test(s)) return null;
  if(/\b(asinh|acosh|atanh)\(/.test(s)) return null;                 // ToánPad chưa có hàm hyperbolic ngược
  s=s.replace(/\blogb\(/g,'log(').replace(/\blog10\(/g,'log(');      // ToánPad: log(b, x) cơ số b, log(x) cơ số 10
  const F=DEG[unit]; if(!F) return tidy(s);
  /* lượng giác thuận: sin(u) → sin((F)*(u)); lượng giác ngược: asin(u) → ((1/(F))*asin(u)) */
  let out='', i=0;
  while(i<s.length){
    const m=/^(a?)(sin|cos|tan)\(/.exec(s.slice(i)), prev=i?s[i-1]:'';
    if(m&&!/[A-Za-z]/.test(prev)){ const open=i+m[0].length-1, end=close(s,open); if(end<0) return null;
      const inner=toTP(s.slice(open+1,end),unit); if(inner===null) return null;
      out+=m[1]?'((1/('+F+'))*'+m[1]+m[2]+'('+inner+'))':m[2]+'(('+F+')*('+inner+'))'; i=end+1; continue; }
    out+=s[i]; i++; }
  return tidy(out); }
/** làm gọn cho dễ đọc trong ToánPad: bỏ cặp ngoặc bọc cả biểu thức ((2*x) → 2*x), số nhân x viết liền (2*x → 2x) */
function tidy(s){ while(s.length>1&&s[0]==='('&&close(s,0)===s.length-1) s=s.slice(1,-1); return s.replace(/(^|[^A-Za-z0-9_.])(\d+(?:\.\d+)?)\*x(?![A-Za-z0-9_(])/g,'$1$2x'); }
const fin=v=>typeof v==='number'&&isFinite(v);
/* số gọn: bỏ sai số dấu phẩy động (0.30000000000000004 → 0.3), không viết dạng 1e-7 */
function num(v){ const r=+(+v).toPrecision(12); if(Math.abs(r)<1e-12) return '0'; let t=String(r); if(/e/i.test(t)) t=r.toFixed(12).replace(/0+$/,'').replace(/\.$/,''); return t; }
/* tổng các hạng c·v (bỏ hạng 0, hệ số 1 viết liền): poly([1,-3,2],['x^2','x','']) → 'x^2-3x+2' */
function terms(cs,vs){ let out=''; cs.forEach((c,i)=>{ if(!fin(c)||Math.abs(c)<1e-12) return; const v=vs[i], neg=c<0, a=Math.abs(c), k=v&&Math.abs(a-1)<1e-12?'':num(a);
  out+=(neg?'-':out?'+':'')+k+(v&&k&&/^\d/.test(v)?'*':'')+v; }); return out; }
function equation(d){
  const C=Array.isArray(d.coefficients)?d.coefficients:[], sol=(Array.isArray(d.solutions)?d.solutions:[]).filter(r=>r&&fin(r.re));
  const note=!d.solved?'unsolved':d.message?'msg':'';
  if(d.group==='poly'){
    const n=C.length-1; if(n<1||!C.every(fin)) return { ok:false, why:'empty' };
    const f=terms(C,C.map((_,i)=>n-i>1?'x^'+(n-i):n-i===1?'x':'')); if(!f) return { ok:false, why:'empty' };
    const roots=sol.filter(r=>!fin(r.im)||Math.abs(r.im)<1e-9).map(r=>[r.re,0]);
    const ext=(Array.isArray(d.extrema)?d.extrema:[]).filter(e=>e&&fin(e.x)&&fin(e.y)).map(e=>[e.x,e.y]);
    return { ok:true, tab:'graph', msgs:[{ toanpad:'graphData', funcs:[f], points:[roots,ext].filter(L=>L.length) }], note:note }; }
  if(d.group==='simul'){
    const k=d.unknowns, V=['x','y','z'].slice(0,k);
    if(k===4) return { ok:false, why:'dim' };
    if(!(k===2||k===3)||C.length!==k||!C.every(r=>Array.isArray(r)&&r.length===k+1&&r.every(fin))) return { ok:false, why:'empty' };
    const eqs=C.map(r=>{ const l=terms(r.slice(0,k),V); return l?l+'='+num(r[k]):null; }).filter(Boolean); if(!eqs.length) return { ok:false, why:'empty' };
    const pt=!d.message&&sol.length===k?sol.map(r=>r.re):null;
    if(k===2) return { ok:true, tab:'graph', msgs:[{ toanpad:'graphData', funcs:eqs, points:pt?[[pt]]:[] }], note:note };
    const cmds=C.map((r,i)=>{ const l=terms(r.slice(0,3),V); return l?'('+'PQR'[i]+'): '+l+' = '+num(r[3]):null; }).filter(Boolean);
    if(pt) cmds.push('I = ('+pt.map(num).join('; ')+')');
    return { ok:true, tab:'solid', msgs:[{ toanpad:'solid', fresh:true, cmds:cmds }], note:note }; }
  return { ok:false, why:'empty' }; }
/* số đang hiện trên máy: 10 chữ số có nghĩa như LCD (đạo hàm, tích phân tính số còn đuôi 12.00000000000238), số rất lớn / rất nhỏ viết m*10^(n) */
function lcd(v){ const m=/^(-?[\d.]+)e([+-]\d+)$/.exec(String(+(+v).toPrecision(10))); return m?m[1]+'*10^('+(+m[2])+')':String(+(+v).toPrecision(10)); }
/* biểu thức vừa tính bằng CALC: cổng không cho chuỗi trao đổi (expr = null), chỉ có chữ hiện trên máy (text). Đọc lại khi chắc chắn, nghi ngờ thì null:
   phân số viết đứng (thành “/” không ngoặc), phép ÷ đứng trước phép nhân ngầm, Ans và kí hiệu lạ đều bỏ qua. */
function fromText(text,unit){ let s=String(text||'').replace(/\s/g,'').replace(/−/g,'-').replace(/·/g,'×');
  if(!s||/\/|Ans|d\/dx/.test(s)) return null;
  const T=[], re=/(sin|cos|tan|ln|log|√|∛)\(|(\d+\.?\d*|\.\d+)|([xyzA-FM])|(π)|([-+×÷^()²³])/y; let m;
  while(re.lastIndex<s.length){ m=re.exec(s); if(!m) return null; T.push(m[1]?{o:1,f:m[1]}:m[2]?{v:m[2]}:m[3]?{v:m[3]}:m[4]?{v:'pi'}:{p:m[5]}); if(re.lastIndex===s.length) break; }
  const FN={'√':'sqrt','∛':'cbrt'}; let out='', prev=null, div=false;
  for(const k of T){ const start=k.v||k.o||k.p==='(', end=prev&&(prev.v||prev.p===')'||prev.p==='²'||prev.p==='³');
    if(start&&end){ if(div) return null; out+='*'; }
    if(k.p==='÷') div=true; else if(/^[-+×]$/.test(k.p||'')) div=false;
    out+=k.v?k.v:k.o?(FN[k.f]||k.f)+'(':k.p==='×'?'*':k.p==='÷'?'/':k.p==='²'?'^2':k.p==='³'?'^3':k.p; prev=k; }
  let d=0; for(const c of out){ if(c==='(') d++; else if(c===')'&&--d<0) return null; }
  return /[-+*\/^(]$/.test(out)?null:toTP(out+')'.repeat(d),unit); }
const REL={ gt:'>', lt:'<', ge:'>=', le:'<=' };
function inequality(d){
  const C=Array.isArray(d.coefficients)?d.coefficients:[], n=C.length-1, op=REL[d.relation];
  if(!d.type||!op||n<1||!C.every(fin)) return { ok:false, why:'empty' };
  const f=terms(C,C.map((_,i)=>n-i>1?'x^'+(n-i):n-i===1?'x':'')); if(!f) return { ok:false, why:'empty' };
  const segs=d.result&&d.result.kind==='set'&&Array.isArray(d.result.segments)?d.result.segments:[], pts=[];
  segs.forEach(g=>{ [g.low,g.high].forEach(v=>{ if(fin(v)&&!pts.some(p=>Math.abs(p[0]-v)<1e-12)) pts.push([v,0]); }); });
  return { ok:true, tab:'graph', msgs:[{ toanpad:'graphData', funcs:[f, f+op+'0'], points:pts.length?[pts]:[] }], note:!d.solved?'unsolved':'' }; }
function plan(d){
  if(!d||typeof d!=='object'||d.v!==1) return { ok:false, why:'format' };
  if(d.error&&d.error.message) return { ok:false, why:'error', mode:d.mode };
  if(d.mode==='calculate'&&d.unsupported&&(!('app' in d)||d.app==='calculate')) return { ok:false, why:'solve', mode:d.mode };
  /* fx-880BTG PLUS ghi thêm app (null ở màn hình chọn ứng dụng); ứng dụng chưa có cổng thì unsupported, mode vẫn là mode của bộ máy tính toán */
  if('app' in d&&d.unsupported&&d.mode!=='equation'&&d.mode!=='inequality') return { ok:false, why:d.app?'mode':'home', mode:d.app };
  if(d.mode==='calculate'){
    const cmd=toTP(d.expr,d.angleUnit);
    if(cmd) return { ok:true, tab:'cas', msgs:[{ toanpad:'cas', cmd:cmd }], note:'' };
    if(fin(d.value)){ const v={ toanpad:'cas', cmd:lcd(d.value) }, e=fromText(d.text,d.angleUnit); return e?{ ok:true, tab:'cas', msgs:[{ toanpad:'cas', cmd:e },v], note:'calc' }:{ ok:true, tab:'cas', msgs:[v], note:'expr' }; }
    return { ok:false, why:'empty' }; }
  if(d.mode==='table'){
    const rows=Array.isArray(d.rows)?d.rows.filter(r=>r&&fin(r.x)):[];
    const pf=rows.filter(r=>fin(r.f)).map(r=>[r.x,r.f]), pg=rows.filter(r=>fin(r.g)).map(r=>[r.x,r.g]);
    const f=toTP(d.f,d.angleUnit), g=toTP(d.g,d.angleUnit), funcs=[f,g].filter(Boolean);
    if(!pf.length&&!pg.length&&!funcs.length) return { ok:false, why:'empty' };
    const lost=(d.f&&!f)||(d.g&&!g)||(d.fText&&!d.f)||(d.gText&&!d.g);
    return { ok:true, tab:'graph', msgs:[{ toanpad:'graphData', funcs:funcs, points:[pf,pg].filter(L=>L.length) }], note:lost?'expr':'' }; }
  if(d.mode==='statistics'){
    const two=!!d.twoVar, rows=(Array.isArray(d.rows)?d.rows:[]).filter(r=>r&&fin(r.x)&&(!two||fin(r.y)))
      .map(r=>[r.x,two?r.y:0,d.frequency&&fin(r.f)?r.f:1]);
    if(!rows.length) return { ok:false, why:'empty' };
    return { ok:true, tab:'stat', msgs:[{ toanpad:'stat', kind:two?'two':'one', rows:rows, reg:two?(REG[d.type]||'lin'):null }], note:'' }; }
  if(d.mode==='equation') return d.unsupported?{ ok:false, why:'eqport' }:equation(d);
  if(d.mode==='inequality') return d.unsupported?{ ok:false, why:'eqport' }:inequality(d);
  return { ok:false, why:'mode', mode:d.mode }; }
window.EMU_LINK={ plan:plan, toTP:toTP, fromText:fromText };
})();
