/* ===== Sổ thí nghiệm dùng chung (giai đoạn 3) – window.NOTEBOOK =====
   Bảng số đo có cột “Lần đo”; các cột đo do dụng cụ ghi (MEAS); cột tính do học sinh tự gõ công thức theo tên cột (ví dụ U/I);
   đồ thị đồng bộ với bảng, học sinh tự chọn trục và vùng khớp đường thẳng; hệ thống không tính sẵn cột kết luận.
   Dòng tổng hợp theo cấp học (MEAS.level): KHTN 6 không có; KHTN 7–9 trung bình; Vật lí 10–12 trung bình ± Δ; Hóa học, Sinh học độ lặp lại.
   Nút Sao chép bảng (chữ cách nhau bằng tab). Phiên bản 111 (docs/lien-ket/SPEC.md F8): nút “Xem đồ thị” (cờ thinghiem_toanpad) và “Xử lí số liệu” (cờ thinghiem_casio)
   chỉ gửi số đo học sinh đã ghi theo trục đang chọn, không có đường lí thuyết; không có ở mức KHTN 6, cần ít nhất 2 lần đo.
   Dùng: NOTEBOOK.html(s, key, cfg) trong panel, NOTEBOOK.bind(el, s, key, cfg) sau khi gán innerHTML, NOTEBOOK.add(s, key, {cột: số}) khi ghi số đo.
   cfg = { cols:[{k:'U', l:'U', u:'V', dec:2, err:0.05}], level:'k6'|'k79'|'thpt'|'lap', x:'I', y:'U' (trục mặc định), hint, example, gon:true (bỏ cột tính, khớp đường thẳng),
           repeat:false khi mỗi lần đo ở một điều kiện khác (đường đặc trưng, đồ thị) – khi đó không có dòng trung bình }
   Dữ liệu: s.x['nb_'+key] = { rows:[{U:…, I:…}], calc:[{k, e}], ax:{x, y}, fit:{on, a, b} } */
(function(){
/* ---- bộ tính công thức an toàn: số (dấu phẩy hoặc chấm), tên cột, + − × / ^, ngoặc, sqrt ln log exp abs sin cos tan, pi ---- */
const D2R=Math.PI/180;
const FN={sind:x=>Math.sin(x*D2R),cosd:x=>Math.cos(x*D2R),tand:x=>Math.tan(x*D2R),sqrt:Math.sqrt,ln:Math.log,log:Math.log10,exp:Math.exp,abs:Math.abs,sin:Math.sin,cos:Math.cos,tan:Math.tan};
function tokens(src){ const t=[], re=/\s*(?:(\d+(?:[.,]\d+)?(?:e[+-]?\d+)?)|([A-Za-zÀ-ỹ_][A-Za-zÀ-ỹ_0-9]*)|(π)|([-+*/^()×·÷−]))/gy; let m, i=0; src=String(src).trim();
  while(i<src.length){ re.lastIndex=i; m=re.exec(src); if(!m||m.index!==i) throw new Error('char'); i=re.lastIndex;
    if(m[1]) t.push({n:+m[1].replace(',','.')}); else if(m[2]) t.push({id:m[2]}); else if(m[3]) t.push({id:'pi'}); else t.push({op:({'×':'*','·':'*','÷':'/','−':'-'})[m[4]]||m[4]}); } return t; }
function compile(src,names){ const t=tokens(src); let p=0; const peek=()=>t[p], eat=op=>{ if(t[p]&&t[p].op===op){ p++; return true; } return false; };
  function expr(){ let a=term(); for(;;){ if(eat('+')){ const b=term(), x=a; a=v=>x(v)+b(v); } else if(eat('-')){ const b=term(), x=a; a=v=>x(v)-b(v); } else return a; } }
  function term(){ let a=unary(); for(;;){ if(eat('*')){ const b=unary(), x=a; a=v=>x(v)*b(v); } else if(eat('/')){ const b=unary(), x=a; a=v=>x(v)/b(v); }
      else if(peek()&&(peek().n!=null||peek().id||peek().op==='(')){ const b=pow(), x=a; a=v=>x(v)*b(v); } else return a; } }
  /* lũy thừa tính trước dấu trừ đứng đầu: -x^2 = −(x²); số mũ được có dấu: 2^-1 = 0,5; ^ kết hợp phải: 2^3^2 = 2^9 */
  function unary(){ if(eat('-')){ const a=unary(); return v=>-a(v); } if(eat('+')) return unary(); return pow(); }
  function pow(){ const a=prim(); if(eat('^')){ const b=unary(); return v=>Math.pow(a(v),b(v)); } return a; }
  function prim(){ const k=t[p++]; if(!k) throw new Error('end'); if(k.n!=null) return ()=>k.n;
    if(k.op==='('){ const a=expr(); if(!eat(')')) throw new Error(')'); return a; }
    if(k.id){ const id=k.id; if(FN[id.toLowerCase()]){ if(!eat('(')) throw new Error('('); const a=expr(); if(!eat(')')) throw new Error(')'); const f=FN[id.toLowerCase()]; return v=>f(a(v)); }
      if(id.toLowerCase()==='pi') return ()=>Math.PI; if(names.indexOf(id)<0) throw new Error('name:'+id); return v=>v[id]; }
    throw new Error('tok'); }
  const f=expr(); if(p<t.length) throw new Error('extra'); return f; }
function evalExpr(src,vars){ return compile(src,Object.keys(vars))(vars); }
/* ---- dữ liệu ---- */
function st(s,key){ const k='nb_'+key; return s.x[k]||(s.x[k]={rows:[],calc:[],ax:null,fit:{on:false,a:1,b:0}}); }
function add(s,key,vals){ const d=st(s,key); d.rows.push(Object.assign({},vals)); if(window.MEAS) MEAS.tick(s); if(window.LABFLOW) LABFLOW.ev(s,{k:'rec',key:key}); }
function colsOf(d,cfg){ return cfg.cols.map(c=>({k:c.k,l:c.l||c.k,u:c.u||'',dec:c.dec==null?3:c.dec,err:c.err||0,meas:true})).concat(d.calc.map(c=>({k:c.k,l:c.k+' = '+c.e,u:'',dec:4,calc:c.e}))); }
function rowVals(d,cfg,r){ const v=Object.assign({},r); d.calc.forEach(c=>{ try{ const x=compile(c.e,Object.keys(v))(v); v[c.k]=isFinite(x)?x:null; }catch(e){ v[c.k]=null; } }); return v; }
const fmt=(x,dec)=>typeof x==='number'&&isFinite(x)?vn(x,dec):'—';
/* số trong một cột có cùng số chữ số thập phân để dấu phẩy thẳng hàng: cột đo theo độ chia của dụng cụ, cột tính theo giá trị dài nhất trong cột */
const fix=(x,n)=>{ const t=fmt(x,n); if(t==='—'||!(n>0)) return t; const i=t.indexOf(','), k=i<0?0:t.length-i-1; return (i<0?t+',':t)+'0'.repeat(Math.max(0,n-k)); };
const colDec=(V,c)=>c.calc?Math.max(0,...V.map(v=>{ const t=fmt(v[c.k],c.dec), i=t.indexOf(','); return i<0?0:t.length-i-1; })):c.dec;
function fit(pts){ const n=pts.length; if(n<2) return null; let sx=0,sy=0,sxx=0,sxy=0,syy=0; pts.forEach(([x,y])=>{ sx+=x; sy+=y; sxx+=x*x; sxy+=x*y; syy+=y*y; }); const den=n*sxx-sx*sx; if(Math.abs(den)<1e-18) return null;
  const b=(n*sxy-sx*sy)/den, a=(sy-b*sx)/n, rd=Math.sqrt(den*(n*syy-sy*sy)); return {a:a,b:b,r:rd>0?(n*sxy-sx*sy)/rd:1}; }
/* ---- phiên bản 111: sang ToánPad, Giả lập máy tính ---- */
const FLG=k=>!!(window.PHS_FLAGS&&PHS_FLAGS[k]);
function links(V,lv){ if(lv==='k6'||V.length<2) return ''; const T=I18N.t; let h='';
  if(FLG('thinghiem_toanpad')&&window.TOANPAD) h+='<span data-keep><button type="button" class="btn sm go" data-nb-tp>'+esc(T('Xem đồ thị'))+'</button></span>';
  if(FLG('thinghiem_casio')&&window.CALC_EMU) h+='<span data-keep><button type="button" class="btn sm go" data-nb-cs>'+esc(T('Xử lí số liệu'))+'</button></span>';
  return h; }
function axisData(d,cfg,round){ const C=colsOf(d,cfg), V=d.rows.map(r=>rowVals(d,cfg,r)), ax=d.ax||{x:cfg.x||C[0].k,y:cfg.y||(C[1]||C[0]).k}, cx=C.find(c=>c.k===ax.x)||C[0], cy=C.find(c=>c.k===ax.y)||C[1]||C[0];
  const r=(v,c)=>round?+(+v).toFixed(c.dec):v;
  const P=V.map(v=>[v[cx.k],v[cy.k]]).filter(p=>typeof p[0]==='number'&&typeof p[1]==='number'&&isFinite(p[0])&&isFinite(p[1])).map(p=>[r(p[0],cx),r(p[1],cy)]);
  const nm=c=>(c.calc?c.k:c.l)+(c.u?' ('+c.u+')':''); return {P:P,cx:cx,cy:cy,lx:nm(cx),ly:nm(cy),one:C.length<2}; }
function label(s){ const b=s&&s.bench, x=(s&&s.x)||{}; return x['title_'+b]||x['tpl_'+b]||I18N.t('Thí nghiệm ảo'); }
function taskHost(box){ let h=document.getElementById('nbTask'); const out=box.closest('#bdOut')||box.parentNode;
  if(!h){ h=document.createElement('div'); h.id='nbTask'; h.hidden=true; }
  if(h.previousElementSibling!==out&&out&&out.parentNode) out.parentNode.insertBefore(h,out.nextSibling); return h; }
/* kiểu hồi quy: mặc định đường thẳng; cfg.reg = {tp:'inv'|'pow'|'exp'…, cs:'inverse'|'power'|'exp-e'…, ask} dùng khi trục đang chọn trùng trục mặc định của sổ */
const RG={lin:'linear',inv:'inverse',pow:'power',exp:'exp-e',abexp:'exp-ab',quad:'quad',log:'log'};
function regOf(d,cfg){ const R=cfg.reg; if(!R) return null; const ax=d.ax; return !ax||(ax.x===(cfg.x||ax.x)&&ax.y===(cfg.y||ax.y))?R:null; }
/* nơi gửi, ToánPad ghi ở dòng nguồn số liệu của thẻ Thống kê */
const SRC=v=>v==='stem'?'phân hệ Thí nghiệm STEM':'phân hệ Thí nghiệm ảo';
function sendTP(s,A){ const T=I18N.t; if(A.P.length<2){ toast(T('Cần ít nhất 2 lần đo.')); return; }
  const from=typeof curView!=='undefined'&&curView?curView:'thi-nghiem'; PHS.back.set(from,A.title||label(s));
  if(A.one) toToanPad({toanpad:'stat',kind:'one',rows:A.P.map(p=>[p[0],0,1]),src:SRC(from)});
  else { toToanPad({toanpad:'graphData',funcs:[],points:[A.P]}); toToanPad({toanpad:'stat',kind:'two',rows:A.P.map(p=>[p[0],p[1],1]),reg:A.reg&&A.reg.tp||'lin',lab:{x:A.lx,y:A.ly},src:SRC(from)}); } }
function sendCS(box,s,A){ const T=I18N.t; if(A.P.length<2){ toast(T('Cần ít nhất 2 lần đo.')); return; }
  const from=typeof curView!=='undefined'&&curView?curView:'thi-nghiem', ttl=A.title||label(s), R=A.reg, cs=R&&(R.cs||RG[R.tp])||'linear';
  const t=A.one?{kind:'stat',title:ttl,cols:[A.lx],rows:A.P.map(p=>[p[0]]),reg:'1var'}
    :{kind:'stat',title:ttl,cols:[A.lx,A.ly],rows:A.P,reg:cs,ask:R&&R.ask?T(R.ask):T('Hệ số b của y = a + bx là độ dốc của đồ thị {y} theo {x}. Đại lượng nào của thí nghiệm được suy ra từ b?',{x:A.lx,y:A.ly})};
  CALC_EMU.task(t,{from:from,label:ttl,host:taskHost(box)}); }
function toTP(s,key,cfg){ const d=st(s,key), A=axisData(d,cfg,false); A.reg=regOf(d,cfg); sendTP(s,A); }
function toCS(box,s,key,cfg){ const d=st(s,key), A=axisData(d,cfg,true); A.reg=regOf(d,cfg); sendCS(box,s,A); }
/* bảng riêng của một bàn (không phải sổ): link.html(số dòng, mức) đặt nút; link.bind(box, s, get) – get(round) trả {P, lx, ly, one?, reg?, title?} */
const link={html:(n,lv)=>links({length:n},lv), bind(box,s,get){ if(!box) return;
  const tb=box.querySelector('[data-nb-tp]'); if(tb) tb.onclick=PHS.guard('labcore',()=>sendTP(s,get(false)),'xem đồ thị');
  const cb=box.querySelector('[data-nb-cs]'); if(cb) cb.onclick=PHS.guard('labcore',()=>sendCS(box,s,get(true)),'xử lí số liệu'); }};
/* ---- giao diện ---- */
function html(s,key,cfg){ const d=st(s,key), C=colsOf(d,cfg), V=d.rows.map(r=>rowVals(d,cfg,r)), lv=cfg.level||'k79', T=I18N.t;
  let h='<div class="nb" data-nb="'+esc(key)+'"><h3>'+esc(T('Sổ thí nghiệm'))+'</h3>';
  if(cfg.hint) h+='<p class="hint">'+esc(T(cfg.hint))+'</p>';
  h+='<div class="tbl"><table class="t nbt"><thead><tr><th>'+esc(T('Lần đo'))+'</th>'+C.map(c=>'<th>'+esc(c.l)+(c.u?' ('+esc(c.u)+')':'')+(c.calc?' <button type="button" class="nbx" data-nbdel="'+esc(c.k)+'" title="'+esc(T('Xóa cột tính'))+'">✕</button>':'')+'</th>').join('')+'</tr></thead><tbody>';
  const ND=C.map(c=>colDec(V,c));
  h+=V.length?V.map((v,i)=>'<tr><td>'+(i+1)+'</td>'+C.map((c,j)=>'<td class="so">'+fix(v[c.k],ND[j])+'</td>').join('')+'</tr>').join(''):'<tr><td colspan="'+(C.length+1)+'" class="hint">'+esc(T('Chưa có lần đo nào. Bấm Ghi số đo sau mỗi lần đọc dụng cụ.'))+'</td></tr>';
  if(V.length>=2&&lv!=='k6'&&cfg.repeat!==false){ const S=C.map(c=>window.MEAS?MEAS.stats(V.map(v=>v[c.k]),c.err):null);
    if(lv==='lap') h+='<tr class="nbsum"><td>'+esc(T('Độ lặp lại (lớn nhất − nhỏ nhất)'))+'</td>'+S.map((x,i)=>'<td class="so">'+(x?fix(x.spread,ND[i]):'—')+'</td>').join('')+'</tr>';
    h+='<tr class="nbsum"><td>'+esc(T('Trung bình'))+'</td>'+S.map((x,i)=>'<td class="so">'+(x?fix(x.mean,ND[i]):'—')+'</td>').join('')+'</tr>';
    if(lv==='thpt') h+='<tr class="nbsum"><td>Δ</td>'+S.map((x,i)=>'<td class="so">'+(x?fix(x.delta,C[i].dec+1):'—')+'</td>').join('')+'</tr>'; }
  h+='</tbody></table></div>';
  if(lv==='thpt'&&V.length>=2&&cfg.repeat!==false) h+='<p class="hint">'+esc(T('Δ = sai số ngẫu nhiên trung bình + sai số dụng cụ. Viết kết quả dạng x̄ ± Δ.'))+'</p>';
  if(lv==='k6') h+='<p class="hint">'+esc(T('Đọc đúng số chỉ của dụng cụ theo độ chia nhỏ nhất; lớp 6 không yêu cầu tính sai số.'))+'</p>';
  h+='<div class="row nbcalc"'+(cfg.gon?' style="display:none"':'')+'><input type="text" class="nbn" placeholder="'+esc(T('Tên cột'))+'" aria-label="'+esc(T('Tên cột tính'))+'" style="width:96px"><input type="text" class="nbe" placeholder="'+esc(T('Công thức, ví dụ'))+' '+esc(cfg.example||'')+'" aria-label="'+esc(T('Công thức của cột tính'))+'" style="flex:1;min-width:120px"><button type="button" class="btn sm" data-nb-add>'+esc(T('Thêm cột tính'))+'</button></div><p class="hint nbmsg" hidden></p>';
  h+='<div class="row"><button type="button" class="btn sm" data-nb-undo'+(V.length?'':' disabled')+'>'+esc(T('Xóa lần đo cuối'))+'</button><button type="button" class="btn sm" data-nb-clr'+(V.length?'':' disabled')+'>'+esc(T('Xóa bảng'))+'</button><span data-keep><button type="button" class="btn sm" data-nb-copy'+(V.length?'':' disabled')+'>'+esc(T('Sao chép bảng'))+'</button></span>'
    +links(V,lv)+'<label class="lab" style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" data-nb-quiet'+(window.MEAS&&MEAS.quiet(s)?' checked':'')+'> '+esc(T('Làm quen dụng cụ (tắt nhiễu)'))+'</label></div>';
  if(V.length>=2){ const opt=sel=>C.map(c=>'<option value="'+esc(c.k)+'"'+(c.k===sel?' selected':'')+'>'+esc(c.calc?c.k:c.l)+'</option>').join(''), ax=d.ax||{x:cfg.x||C[0].k,y:cfg.y||(C[1]||C[0]).k};
    h+='<div data-keep><div class="row nbax"><label class="lab">'+esc(T('Trục ngang'))+' <select data-nb-x>'+opt(ax.x)+'</select></label><label class="lab">'+esc(T('Trục đứng'))+' <select data-nb-y>'+opt(ax.y)+'</select></label></div>'
      +'<canvas class="chart" data-nb-ch style="height:190px" aria-label="'+esc(T('Đồ thị số đo'))+'"></canvas>'
      +'<div class="row nbfit"'+(cfg.gon?' style="display:none"':'')+'><label class="lab" style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" data-nb-fit'+(d.fit.on?' checked':'')+'> '+esc(T('Khớp đường thẳng từ lần'))+'</label><input type="number" data-nb-fa min="1" max="'+V.length+'" value="'+Math.min(d.fit.a||1,V.length)+'" style="width:56px"><span>'+esc(T('đến lần'))+'</span><input type="number" data-nb-fb min="1" max="'+V.length+'" value="'+Math.min(d.fit.b||V.length,V.length)+'" style="width:56px"></div><p class="hint nbfitres"></p></div>'; }
  if(window.MEAS&&typeof BENCH!=='undefined'&&BENCH.done&&BENCH.done(s)) h+='<p class="msg">'+esc(MEAS.sysInfo(s))+'</p>';
  return h+'</div>'; }
function bind(el,s,key,cfg){ const box=el.querySelector('.nb[data-nb="'+(window.CSS&&CSS.escape?CSS.escape(key):key)+'"]'); if(!box) return; const d=st(s,key), T=I18N.t;
  const redraw=()=>BENCH.change();
  const msg=t=>{ const m=box.querySelector('.nbmsg'); m.hidden=!t; m.textContent=t||''; };
  box.querySelector('[data-nb-add]').onclick=()=>{ const n=box.querySelector('.nbn').value.trim(), e=box.querySelector('.nbe').value.trim(); const C=colsOf(d,cfg);
    if(!/^[A-Za-zÀ-ỹ_][A-Za-zÀ-ỹ_0-9]*$/.test(n)){ msg(T('Tên cột chỉ gồm chữ và số, bắt đầu bằng chữ (ví dụ R, k1).')); return; }
    if(C.some(c=>c.k===n)||FN[n.toLowerCase()]||n.toLowerCase()==='pi'){ msg(T('Tên cột đã có, hãy chọn tên khác.')); return; }
    try{ compile(e,C.map(c=>c.k)); }catch(err){ const nm=/^name:(.*)/.exec(err.message); msg(nm?T('Công thức dùng tên chưa có trong bảng')+': '+nm[1]+'.':T('Công thức chưa đúng. Dùng tên cột, số, + − * / ^, ngoặc và sqrt, ln, log, sin, cos, tan (radian), sind, cosd, tand (độ).')); return; }
    d.calc.push({k:n,e:e}); redraw(); };
  box.querySelectorAll('[data-nbdel]').forEach(b=>b.onclick=()=>{ const k=b.dataset.nbdel; d.calc=d.calc.filter(c=>c.k!==k); if(d.ax&&(d.ax.x===k||d.ax.y===k)) d.ax=null; redraw(); });
  const un=box.querySelector('[data-nb-undo]'); if(un) un.onclick=()=>{ d.rows.pop(); redraw(); };
  const cl=box.querySelector('[data-nb-clr]'); if(cl) cl.onclick=()=>{ if(cl.dataset.sure!=='1'){ cl.dataset.sure='1'; cl.textContent=T('Bấm lần nữa để xóa'); setTimeout(()=>{ cl.dataset.sure=''; cl.textContent=T('Xóa bảng'); },2500); return; } d.rows=[]; redraw(); };
  const q=box.querySelector('[data-nb-quiet]'); if(q) q.onchange=()=>{ MEAS.setQuiet(s,q.checked); redraw(); };
  const cp=box.querySelector('[data-nb-copy]'); if(cp) cp.onclick=()=>{ const C=colsOf(d,cfg), V=d.rows.map(r=>rowVals(d,cfg,r)); const txt=[[T('Lần đo')].concat(C.map(c=>c.l+(c.u?' ('+c.u+')':'')))].concat(V.map((v,i)=>[i+1].concat(C.map(c=>typeof v[c.k]==='number'?String(+v[c.k].toFixed(6)).replace('.',','):'')))).map(r=>r.join('\t')).join('\n');
    const done=()=>toast(T('Đã sao chép bảng (dán vào Excel, Word hoặc NoteMath).'));
    const fb=()=>{ const ta=document.createElement('textarea'); ta.value=txt; ta.style.cssText='position:fixed;left:-9999px'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(e){ toast(T('Không sao chép được. Hãy chọn bảng rồi bấm Ctrl+C.')); } ta.remove(); };
    try{ navigator.clipboard.writeText(txt).then(done,fb); }catch(e){ fb(); } window.__nbCopied=txt; };
  const tb=box.querySelector('[data-nb-tp]'); if(tb) tb.onclick=PHS.guard('labcore',()=>toTP(s,key,cfg),'xem đồ thị');
  const cb2=box.querySelector('[data-nb-cs]'); if(cb2) cb2.onclick=PHS.guard('labcore',()=>toCS(box,s,key,cfg),'xử lí số liệu');
  const cv=box.querySelector('[data-nb-ch]'); if(!cv) return; const C=colsOf(d,cfg), V=d.rows.map(r=>rowVals(d,cfg,r));
  const xs=box.querySelector('[data-nb-x]'), ys=box.querySelector('[data-nb-y]'), fo=box.querySelector('[data-nb-fit]'), fa=box.querySelector('[data-nb-fa]'), fb2=box.querySelector('[data-nb-fb]');
  const upd=()=>{ d.ax={x:xs.value,y:ys.value}; d.fit={on:fo.checked,a:Math.max(1,+fa.value||1),b:Math.max(1,+fb2.value||V.length)}; draw(); };
  [xs,ys,fo,fa,fb2].forEach(e=>e.onchange=upd);
  function draw(){ const ax=d.ax||{x:xs.value,y:ys.value}, cx=C.find(c=>c.k===ax.x), cy=C.find(c=>c.k===ax.y), pts=V.map(v=>[v[ax.x],v[ax.y]]).filter(p=>typeof p[0]==='number'&&typeof p[1]==='number'&&isFinite(p[0])&&isFinite(p[1]));
    const ser=[{pts:pts,type:'dot',color:css('--c1'),r:4.5}], res=box.querySelector('.nbfitres'); res.textContent='';
    if(d.fit.on&&pts.length>=2){ const a=Math.min(d.fit.a,d.fit.b)-1, b=Math.max(d.fit.a,d.fit.b), sub=V.slice(a,b).map(v=>[v[ax.x],v[ax.y]]).filter(p=>typeof p[0]==='number'&&typeof p[1]==='number'), f=fit(sub);
      if(f){ const x0=Math.min(...sub.map(p=>p[0])), x1=Math.max(...sub.map(p=>p[0])); ser.unshift({pts:[[x0,f.a+f.b*x0],[x1,f.a+f.b*x1]],color:css('--c2'),w:1.6,dash:true});
        res.textContent=T('Đường thẳng khớp')+' ('+(I18N.lang()==='en'?'trials':'lần')+' '+(a+1)+'–'+b+'): '+(cy.calc?cy.k:cy.l)+' = '+vn(f.a,4)+' + '+vn(f.b,4)+'·'+(cx.calc?cx.k:cx.l)+'; r = '+vn(f.r,4)+'.'; }
      else res.textContent=T('Cần ít nhất hai điểm khác nhau trong vùng khớp.'); }
    const X=pts.map(p=>p[0]), Y=pts.map(p=>p[1]); if(!X.length){ return; } const pad=(lo,hi)=>{ const r=(hi-lo)||Math.abs(hi)||1; return [Math.min(0,lo-0.08*r),hi+0.12*r]; };
    const [x0,x1]=pad(Math.min(...X),Math.max(...X)), [y0,y1]=pad(Math.min(...Y),Math.max(...Y));
    drawChart(cv,{x0:x0,x1:x1,y0:y0,y1:y1,series:ser,xlab:(cx.calc?cx.k:cx.l)+(cx.u?' ('+cx.u+')':''),ylab:(cy.calc?cy.k:cy.l)+(cy.u?' ('+cy.u+')':'')}); }
  draw(); }
window.NOTEBOOK={link:link,axisData:(s,key,cfg,round)=>axisData(st(s,key),cfg,round),html:html,bind:bind,add:add,state:st,evalExpr:evalExpr,compile:compile,fit:fit,rows:(s,key,cfg)=>{ const d=st(s,key); return d.rows.map(r=>rowVals(d,cfg||{cols:[]},r)); }};
})();
