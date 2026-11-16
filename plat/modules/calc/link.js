/* ===== Giả lập máy tính → ToánPad: chuyển dữ liệu của cổng xuất (bridge.js của bản giả lập) thành lệnh ToánPad =====
   Hàm thuần, không đụng DOM (kiểm thử bằng Node: tests/t_calc_link.mjs). Đặc tả cổng xuất: docs/may-tinh/CONG-XUAT-DU-LIEU.md; tình trạng: docs/may-tinh/LIEN-KET-TOANPAD.md.
   plan(data) → { ok:true, msgs:[lệnh ToánPad…], tab, note } hoặc { ok:false, why:'format'|'empty'|'mode', mode }.
   Tính toán → {toanpad:'cas'}; Bảng giá trị → {toanpad:'graphData'} (đường f, g và các điểm); Thống kê → {toanpad:'stat'}. */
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
function plan(d){
  if(!d||typeof d!=='object'||d.v!==1) return { ok:false, why:'format' };
  if(d.mode==='calculate'){
    const cmd=toTP(d.expr,d.angleUnit);
    if(cmd) return { ok:true, tab:'cas', msgs:[{ toanpad:'cas', cmd:cmd }], note:'' };
    if(fin(d.value)) return { ok:true, tab:'cas', msgs:[{ toanpad:'cas', cmd:String(d.value) }], note:'expr' };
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
  return { ok:false, why:'mode', mode:d.mode }; }
window.EMU_LINK={ plan:plan, toTP:toTP };
})();
