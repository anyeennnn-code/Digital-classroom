/* ===== Nhiệm vụ máy tính (phiên bản 111, docs/lien-ket/SPEC.md F4): học sinh tự nhập số liệu từ Mô phỏng / Thí nghiệm ảo vào bản giả lập,
   trang chỉ phím (lệnh highlight của cổng BITEX) rồi đọc lại máy (lệnh export) để kiểm tra. Trang không ghi gì vào máy.
   Phần đầu (window.CALC_TASK) là hàm thuần, chạy được trong Node: chuẩn hóa nhiệm vụ, hồi quy theo đúng dạng của máy, so số liệu, so hệ số, dãy phím.
   Nhiệm vụ: { kind:'stat', title, cols:[nhãn x, nhãn y?], rows:[[x,y?]…], reg:'1var'|'linear'|'quad'|'log'|'exp-e'|'exp-ab'|'power'|'inverse', ask }
             { kind:'table', title, f:'chữ hiện cho học sinh', fn:x→giá trị, start, end, step, ask }
   Tên phím theo fx-580VN X; bản fx-880BTG PLUS tự đổi tên trong bridge.js (KEYMAP), riêng bước vào chế độ dùng phím HOME của máy đó. */
(function(root){
const REGS={ '1var':{l:'1-Variable',page:0,key:'1',two:false,coef:['xbar','sx']}, linear:{l:'y=a+bx',page:0,key:'2',two:true,coef:['a','b','r']},
  quad:{l:'y=a+bx+cx²',page:0,key:'3',two:true,coef:['a','b','c']}, log:{l:'y=a+b·ln(x)',page:0,key:'4',two:true,coef:['a','b','r']},
  'exp-e':{l:'y=a·e^(bx)',page:1,key:'1',two:true,coef:['a','b','r']}, 'exp-ab':{l:'y=a·b^x',page:1,key:'2',two:true,coef:['a','b','r']},
  power:{l:'y=a·x^b',page:1,key:'3',two:true,coef:['a','b','r']}, inverse:{l:'y=a+b/x',page:1,key:'4',two:true,coef:['a','b','r']} };
const MAXR={one:160,two:80};
const fin=v=>typeof v==='number'&&isFinite(v);

/* chuẩn hóa: bỏ dòng không phải số, cắt theo sức chứa của máy (hai biến 80 dòng, một biến 160 dòng) */
function norm(t){ if(!t||typeof t!=='object') return null;
  if(t.kind==='table'){ if(!fin(t.start)||!fin(t.end)||!fin(t.step)||t.step<=0||typeof t.fn!=='function') return null; return Object.assign({},t); }
  const R=REGS[t.reg]; if(t.kind!=='stat'||!R) return null;
  let rows=(t.rows||[]).map(r=>R.two?[+r[0],+r[1]]:[+r[0]]).filter(r=>r.every(fin)); const cap=R.two?MAXR.two:MAXR.one, trimmed=rows.length>cap; if(trimmed) rows=rows.slice(0,cap);
  return Object.assign({},t,{rows:rows,trimmed:trimmed,two:R.two}); }

/* ---- hồi quy theo đúng dạng hiện trên máy ---- */
function lin(X,Y){ const n=X.length; let sx=0,sy=0,sxx=0,sxy=0,syy=0; for(let i=0;i<n;i++){ sx+=X[i]; sy+=Y[i]; sxx+=X[i]*X[i]; sxy+=X[i]*Y[i]; syy+=Y[i]*Y[i]; }
  const dx=n*sxx-sx*sx, dy=n*syy-sy*sy; if(n<2||Math.abs(dx)<1e-300) return null; const b=(n*sxy-sx*sy)/dx, a=(sy-b*sx)/n, r=dy>0?(n*sxy-sx*sy)/Math.sqrt(dx*dy):1; return {a:a,b:b,r:r}; }
function solve3(M,v){ const A=M.map((r,i)=>r.concat([v[i]])); for(let c=0;c<3;c++){ let p=c; for(let r=c+1;r<3;r++) if(Math.abs(A[r][c])>Math.abs(A[p][c])) p=r; [A[c],A[p]]=[A[p],A[c]]; if(Math.abs(A[c][c])<1e-300) return null;
    for(let r=0;r<3;r++) if(r!==c){ const f=A[r][c]/A[c][c]; for(let k=c;k<4;k++) A[r][k]-=f*A[c][k]; } } return [A[0][3]/A[0][0],A[1][3]/A[1][1],A[2][3]/A[2][2]]; }
function regress(rows,reg){ const X=rows.map(r=>r[0]), Y=rows.map(r=>r[1]), n=rows.length; if(!n) return null;
  if(reg==='1var'){ const m=X.reduce((a,b)=>a+b,0)/n, v=X.reduce((a,b)=>a+(b-m)*(b-m),0)/n; return {xbar:m, sx:Math.sqrt(v), n:n}; }
  if(reg==='linear') return lin(X,Y);
  if(reg==='log'){ if(X.some(x=>x<=0)) return null; return lin(X.map(Math.log),Y); }
  if(reg==='inverse'){ if(X.some(x=>x===0)) return null; return lin(X.map(x=>1/x),Y); }
  if(reg==='exp-e'||reg==='exp-ab'||reg==='power'){ if(Y.some(y=>y<=0)||(reg==='power'&&X.some(x=>x<=0))) return null;
    const q=lin(reg==='power'?X.map(Math.log):X,Y.map(Math.log)); if(!q) return null;
    if(reg==='exp-e') return {a:Math.exp(q.a),b:q.b,r:q.r}; if(reg==='exp-ab') return {a:Math.exp(q.a),b:Math.exp(q.b),r:q.r}; return {a:Math.exp(q.a),b:q.b,r:q.r}; }
  if(reg==='quad'){ if(n<3) return null; const S=k=>X.reduce((a,x)=>a+Math.pow(x,k),0), T=k=>X.reduce((a,x,i)=>a+Math.pow(x,k)*Y[i],0);
    const s=solve3([[n,S(1),S(2)],[S(1),S(2),S(3)],[S(2),S(3),S(4)]],[T(0),T(1),T(2)]); return s?{a:s[0],b:s[1],c:s[2]}:null; }
  return null; }

/* ---- so số liệu đọc từ máy (data của lệnh export) với nhiệm vụ ---- */
const close=(a,b)=>fin(a)&&fin(b)&&(Math.abs(a-b)<=1e-9||Math.abs(a-b)<=1e-6*Math.max(Math.abs(a),Math.abs(b)));
function compare(t,data){ t=norm(t); if(!t) return {ok:false,why:'format'}; if(!data||typeof data!=='object'||data.v!==1) return {ok:false,why:'format'};
  const is880=/880/.test(String(data.model||''));
  if(t.kind==='table'){ if(data.mode!=='table') return {ok:false,why:'mode',want:'table',got:data.mode||null};
    if(!close(+data.start,t.start)||!close(+data.end,t.end)||!close(+data.step,t.step)) return {ok:false,why:'range',got:{start:data.start,end:data.end,step:data.step}};
    const rows=(data.rows||[]).map((r,i)=>{ const want=t.fn(+r.x); return {i:i,x:r.x,got:r.f,want:want,ok:close(+r.f,want)}; });
    if(!rows.length) return {ok:false,why:'empty',rows:rows}; return {ok:rows.every(r=>r.ok),why:rows.every(r=>r.ok)?null:'rows',rows:rows}; }
  if(data.mode!=='statistics') return {ok:false,why:'mode',want:'statistics',got:data.mode||null};
  const R=REGS[t.reg];
  if(!!data.twoVar!==R.two) return {ok:false,why:'type',want:t.reg,got:data.type||null};
  if(!is880&&data.type!==t.reg) return {ok:false,why:'type',want:t.reg,got:data.type||null};   /* fx-880BTG PLUS chọn kiểu hồi quy lúc tính, chỉ xét 1 biến / 2 biến */
  const got=(data.rows||[]).filter(r=>r&&(fin(+r.x)||fin(+r.y)));
  if(data.frequency&&got.some(r=>+r.f!==1)) return {ok:false,why:'freq'};
  const rows=t.rows.map((w,i)=>{ const g=got[i]; if(!g) return {i:i,ok:false,miss:true,want:w,got:null}; const gv=R.two?[+g.x,+g.y]:[+g.x]; return {i:i,ok:w.every((v,j)=>close(gv[j],v)),want:w,got:gv}; });
  const missing=Math.max(0,t.rows.length-got.length), extra=Math.max(0,got.length-t.rows.length), ok=rows.every(r=>r.ok)&&!extra;
  return {ok:ok, why:ok?null:(missing&&rows.filter(r=>!r.ok).length===missing?'missing':extra&&rows.every(r=>r.ok)?'extra':'rows'), rows:rows, missing:missing, extra:extra}; }

/* ---- so hệ số học sinh đọc trên máy (gõ dấu phẩy hay dấu chấm đều được) với hệ số tính lại; đúng tới 3 chữ số có nghĩa ---- */
/* nhận cả cách viết học sinh đọc trên màn hình máy: 2,22×10^-16, 2.22x10-16, 2,22×10⁻¹⁶; còn kí tự thừa thì không đoán */
const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';
const num=s=>{ if(typeof s==='number') return s; let v=String(s==null?'':s).replace(/\s/g,'').replace(/[−–]/g,'-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g,m=>'^'+m.replace(/⁻/g,'-').replace(/⁺/g,'+').replace(/[^-+]/g,c=>SUP.indexOf(c))).replace(',','.');
  v=v.replace(/^([-+]?)10\^/,'$11×10^').replace(/[×xX*·]10(?:\^\(?|(?=[-+]\d))([-+]?\d+)\)?$/,'e$1'); return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(v)?+v:NaN; };
function checkCoef(t,inp){ t=norm(t); if(!t||t.kind!=='stat') return null; const want=regress(t.rows,t.reg); if(!want) return null;
  const keys=REGS[t.reg].coef, scale=Math.max.apply(null,keys.map(k=>Math.abs(want[k]||0)).concat([1e-12])), out={ok:true,items:[]};
  keys.forEach(k=>{ const g=num((inp||{})[k]), w=want[k], ok=fin(g)&&Math.abs(g-w)<=Math.max(0.005*Math.abs(w),1e-6*scale); out.items.push({k:k,got:g,want:w,ok:ok,empty:!fin(g)}); if(!ok) out.ok=false; }); return out; }

/* ---- dãy phím: số → phím; nhiệm vụ → các bước {text, keys} ---- */
function numKeys(v){ if(!fin(v)) return []; let s=String(+(+v).toPrecision(10)); const out=[]; let m=s, e=null;
  const k=s.search(/e/i); if(k>=0){ m=s.slice(0,k); e=s.slice(k+1); }
  if(m[0]==='-'){ out.push('negative'); m=m.slice(1); }
  for(const ch of m) out.push(ch==='.'?'dot':ch);
  if(e!=null){ out.push('times10'); if(e[0]==='-'){ out.push('negative'); e=e.slice(1); } else if(e[0]==='+') e=e.slice(1); for(const ch of e) out.push(ch); }
  return out; }
/* biểu thức ghi trong nhiệm vụ bảng giá trị (chữ số, X, + − ( ) ² ³ ^) → dãy phím, giống nhau ở hai máy; kí tự lạ thì trả null (không tô phím) */
function exprKeys(f){ const s=String(f||'').replace(/\s/g,''), out=[]; let i=0;
  const D={',':'dot','.':'dot','+':'add','(':'open-paren',')':'close-paren'};
  function one(){ const c=s[i++]; if(/[0-9]/.test(c)) out.push(c); else if(c==='X'||c==='x') out.push('input-x'); else if(D[c]) out.push(D[c]);
    else if(c==='−'||c==='-') out.push(i===1||s[i-2]==='('||s[i-2]==='^'?'negative':'subtract'); else if(c==='²') out.push('square'); else if(c==='³') out.push('power','3','cursor-right');
    else if(c==='^'){ out.push('power'); if(s[i]==='('){ i++; let k=1; while(i<s.length&&k){ if(s[i]==='(') k++; else if(s[i]===')'&&!--k){ i++; break; } if(!one()) return false; } if(k) return false; } else { if(/[−-]/.test(s[i])) { i++; out.push('negative'); } if(/[Xx]/.test(s[i]||'')) one(); else while(/[0-9]/.test(s[i]||'')) one(); } out.push('cursor-right'); }
    else return false; return true; }
  while(i<s.length) if(!one()) return null;
  return out; }
const SHOW=v=>String(+(+v).toPrecision(10)).replace('.',',').replace(/e\+?(-?)(\d+)/i,'×10^$1$2').replace(/-/g,'−');
function keySteps(t,model){ t=norm(t); if(!t) return []; const is880=/880/.test(String(model||'')), S=[], eq=is880?'EXE':'=';
  /* lời hướng dẫn là khóa dịch có chỗ trống {…}; vars điền số liệu */
  if(t.kind==='table'){ S.push({text:is880?'Bấm HOME rồi 5 (Bảng giá trị).':'Bấm MENU rồi 8 (Bảng giá trị).', keys:is880?['menu','5']:['menu','8']});
    /* dãy phím của f(x) phải có đủ: bỏ qua bước này thì các số của Bắt đầu, Kết thúc rơi vào ô f(x). Không đổi được f(x) ra phím thì dừng tô ở đây. */
    const fk=exprKeys(t.f), rg=[].concat(numKeys(t.start),['equals'],numKeys(t.end),['equals'],numKeys(t.step),['equals']), v={a:SHOW(t.start),b:SHOW(t.end),s:SHOW(t.step),eq:eq};
    if(is880){ S.push({text:'Bấm TOOLS, 2 (Xđịnh f(x)/g(x)), rồi 1; bấm AC để xóa hàm số cũ, nhập f(x) = {f} rồi bấm {eq}.', vars:{f:t.f,eq:eq}, keys:fk?['optn','2','1','clear'].concat(fk,['equals']):['optn','2','1','clear']});
      S.push({text:'Bấm TOOLS, 1 (Phạm vi bảng); nhập Bđầu = {a}, Kthúc = {b}, Bước = {s}, mỗi số bấm {eq}, rồi bấm {eq} lần nữa để lập bảng.', vars:v, keys:fk?['optn','1'].concat(rg,['equals']):[]});
      return S; }
    S.push({text:'Bấm AC để xóa hàm số cũ, nhập f(x) = {f} rồi bấm {eq}; máy hỏi g(x) thì bấm {eq} để bỏ qua.', vars:{f:t.f,eq:eq}, keys:fk?['clear'].concat(fk,['equals','equals']):['clear']});
    S.push({text:'Nhập Bắt đầu = {a}, Kết thúc = {b}, Bước = {s}, mỗi số bấm {eq}, rồi bấm {eq} lần nữa để lập bảng.', vars:v, keys:fk?rg.concat(['equals']):[]});
    return S; }
  const R=REGS[t.reg], n=t.rows.length;
  if(is880) S.push({text:R.two?(t.reg==='linear'?'Bấm HOME, 2 (Thống kê), rồi 2 (Tính tkê 2-biến).':'Bấm HOME, 2 (Thống kê), rồi 2 (Tính tkê 2-biến). Kiểu hồi quy {t} chọn lúc xem kết quả.'):'Bấm HOME, 2 (Thống kê), rồi 1 (Tính tkê 1-biến).', vars:{t:R.l}, keys:['menu','2',R.two?'2':'1']});
  else S.push({text:R.page?'Bấm MENU, 6 (Thống kê), bấm ▼ sang trang 2 rồi {k} để chọn kiểu {t}.':'Bấm MENU, 6 (Thống kê), rồi {k} để chọn kiểu {t}.', vars:{k:R.key,t:R.l}, keys:['menu','6'].concat(R.page?['cursor-down']:[],[R.key])});
  const col=j=>{ const K=[]; t.rows.forEach(r=>{ K.push.apply(K,numKeys(r[j])); K.push('equals'); }); return K; };
  S.push({text:'Nhập cột {c}: gõ từng số rồi bấm {eq} ({n} số).', vars:{c:t.cols&&t.cols[0]?t.cols[0]:'x',eq:eq,n:n}, keys:col(0)});
  if(R.two){ const up=[]; for(let i=0;i<n;i++) up.push('cursor-up');
    S.push({text:'Bấm ▶ rồi bấm ▲ {n} lần để lên ô đầu của cột y.', vars:{n:n}, keys:['cursor-right'].concat(up)});
    S.push({text:'Nhập cột {c}: gõ từng số rồi bấm {eq} ({n} số).', vars:{c:t.cols&&t.cols[1]?t.cols[1]:'y',eq:eq,n:n}, keys:col(1)}); }
  S.push({text:is880?(R.two?'Bấm Kiểm tra số liệu. Số liệu khớp thì đưa con trỏ tới ô trống cuối bảng, bấm EXE, chọn Kết quả Hồi quy, chọn {t}, rồi gõ các số đọc được vào ô.':'Bấm Kiểm tra số liệu. Số liệu khớp thì đưa con trỏ tới ô trống cuối bảng, bấm EXE, chọn Kết quả 1-biến, rồi gõ các số đọc được vào ô.'):'Bấm Kiểm tra số liệu. Số liệu khớp thì tính trên máy (OPTN → Tính toán hồi quy hoặc Tính toán 1-biến) và gõ các số đọc được vào ô.', vars:{t:R.l}, keys:[]});
  return S; }
function allKeys(t,model){ return keySteps(t,model).reduce((a,s)=>a.concat(s.keys||[]),[]); }

root.CALC_TASK={REGS:REGS, norm:norm, regress:regress, compare:compare, checkCoef:checkCoef, numKeys:numKeys, exprKeys:exprKeys, keySteps:keySteps, allKeys:allKeys, show:SHOW, num:num};
})(typeof window!=='undefined'?window:globalThis);

/* ===== Giao diện nhiệm vụ (chỉ chạy trong trang) =====
   CALC_EMU.task(nhiệm vụ, {from, label, host}) chọn đường:
   - màn ≥ 1280 px CSS và có khung bên phải (side.js): máy hiện ở khung bên phải, bảng nhiệm vụ nằm trong host của phân hệ gọi;
   - còn lại: chuyển sang Giả lập máy tính (#may-tinh), bảng nhiệm vụ ở #emuTask, có nút Quay lại. */
(function(){ if(typeof document==='undefined') return;
const CT=window.CALC_TASK, T=(s,v)=>window.I18N?I18N.t(s,v):s;
const COEF_L={a:'a',b:'b',c:'c',r:'r',xbar:'x̄',sx:'σx'};
let CUR=null;   /* {task, from, label, host, where:'side'|'page', res, coef, show} */

function frame(){ return CUR&&CUR.where==='side'?document.getElementById('calcSideFrame'):document.getElementById('emuFrame'); }
function model(){ const f=frame(); return f&&f.dataset.k||(window.CALC_EMU&&CALC_EMU.current())||''; }
function el(){ return CUR?(CUR.where==='side'?CUR.host:document.getElementById('emuTask')):null; }

function head(t){ return t.kind==='stat'?[T('#')].concat(t.cols.slice(0,t.two?2:1).map(T)):[T('x'),T('f(x)')]; }
function render(){ const box=el(); if(!box||!CUR) return; const t=CUR.task, r=CUR.res, st=CT.keySteps(t,model());
  box.hidden=false; box.classList.add('ct-box'); wrapCls(CUR.where==='page');
  let h='<div class="ct-h"><h3>'+esc(T('Xử lí trên máy tính'))+': '+esc(T(t.title||''))+'</h3><button type="button" class="btn sm" data-ct="close">'+esc(T('Đóng nhiệm vụ'))+'</button></div>';
  if(t.kind==='stat') h+='<p class="ct-sub">'+esc(T('Nhập {n} dòng vào chế độ Thống kê, kiểu {t}.',{n:t.rows.length,t:CT.REGS[t.reg].l}))+(t.trimmed?' '+esc(T('Máy chỉ chứa được {m} dòng nên chỉ lấy {m} dòng đầu.',{m:t.rows.length})):'')+'</p>';
  else h+='<p class="ct-sub">'+esc(T('Lập bảng giá trị của f(x) = {f} trên máy.',{f:t.f}))+'</p>';
  h+='<ol class="ct-steps">'+st.map(s=>'<li>'+esc(T(s.text,s.vars))+'</li>').join('')+'</ol>';
  if(t.kind==='stat'){ const hd=head(t); h+='<div class="tbl"><table class="t ct-tbl"><thead><tr>'+hd.map(x=>'<th>'+esc(x)+'</th>').join('')+'<th>'+esc(T('Máy'))+'</th></tr></thead><tbody>'
      +t.rows.map((row,i)=>{ const rr=r&&r.rows?r.rows[i]:null; const cls=rr?(rr.ok?'ok':'bad'):'';
        return '<tr class="'+cls+'"><td>'+(i+1)+'</td>'+row.map(v=>'<td>'+esc(CT.show(v))+'</td>').join('')+'<td class="ct-st">'+(rr?(rr.ok?'✓':'✗ '+esc(rr.got?T('máy')+': '+rr.got.map(CT.show).join('; '):T('chưa có'))):'')+'</td></tr>'; }).join('')+'</tbody></table></div>'; }
  h+='<div class="ct-bar"><button type="button" class="btn sm" data-ct="keys">'+esc(T('Chỉ phím'))+'</button><button type="button" class="btn sm pri" data-ct="check">'+esc(T('Kiểm tra số liệu'))+'</button>'
    +(CUR.where==='side'&&!sideOn()?'<button type="button" class="btn sm go" data-ct="page">'+esc(T('Mở máy tính'))+'</button>':'')+'</div>';
  if(r) h+='<p class="msg '+(r.ok?'good':'bad')+' ct-msg">'+esc(msgOf(r))+'</p>';
  if(r&&r.ok&&t.kind==='stat'){ const keys=CT.REGS[t.reg].coef, c=CUR.coef;
    h+='<div class="ct-coef"><p>'+esc(T('Tính trên máy rồi gõ các số đọc được (đủ 3 chữ số có nghĩa):'))+'</p>'+keys.map(k=>'<label>'+esc(COEF_L[k])+' = <input type="text" inputmode="decimal" data-cf="'+k+'" value="'+esc(c&&c.inp&&c.inp[k]||'')+'"></label>').join('')
      +'<button type="button" class="btn sm pri" data-ct="coef">'+esc(T('Kiểm tra hệ số'))+'</button></div>';
    if(c&&c.res) h+='<p class="msg '+(c.res.ok?'good':'bad')+'">'+esc(c.res.ok?T('Các hệ số đúng.'):T('Chưa đúng: {k}. Xem lại kiểu hồi quy và số đọc trên máy.',{k:c.res.items.filter(x=>!x.ok).map(x=>COEF_L[x.k]).join(', ')}))+'</p>'
      +(c.res.ok&&t.ask?'<p class="ct-ask"><b>'+esc(T('Câu hỏi'))+':</b> '+esc(T(t.ask))+'</p>':''); }
  if(r&&r.ok&&t.kind==='table'&&t.ask) h+='<p class="ct-ask"><b>'+esc(T('Câu hỏi'))+':</b> '+esc(T(t.ask))+'</p>';
  box.innerHTML=h; }
function wrapCls(on){ const w=document.querySelector('#v-may-tinh .emuwrap'); if(w) w.classList.toggle('has-task',!!on); }
function msgOf(r){ if(r.ok) return T(CUR.task.kind==='stat'?'Số liệu trên máy khớp với bảng.':'Bảng giá trị trên máy đúng.');
  const w=r.why; if(w==='port') return T('Chưa đọc được số liệu từ bản giả lập: cổng xuất dữ liệu của BITEX chưa mở cho địa chỉ của trang này.')+' '+T('Địa chỉ trang')+': '+location.origin;
  if(w==='mode') return T(r.want==='table'?'Máy chưa ở chế độ Bảng giá trị.':'Máy chưa ở chế độ Thống kê.');
  if(w==='type') return T('Máy đang ở kiểu thống kê khác. Cần chọn kiểu {t}.',{t:CT.REGS[r.want]?CT.REGS[r.want].l:r.want});
  if(w==='freq') return T('Cột tần số đang bật và có giá trị khác 1. Hãy tắt Tần số trong SETUP hoặc đặt tần số mỗi dòng bằng 1.');
  if(w==='range') return T('Bắt đầu, Kết thúc, Bước trên máy chưa đúng.');
  if(w==='empty') return T('Máy chưa có bảng giá trị: nhập f(x), Bắt đầu, Kết thúc, Bước rồi bấm =.');
  if(w==='missing') return T('Máy còn thiếu {n} dòng.',{n:r.missing});
  if(w==='extra') return T('Máy có thêm {n} dòng không có trong bảng.',{n:r.extra});
  if(w==='rows'){ const bad=r.rows.filter(x=>!x.ok).map(x=>x.i+1); return T('Các dòng chưa khớp: {d}.',{d:bad.join(', ')})+(r.extra?' '+T('Máy có thêm {n} dòng không có trong bảng.',{n:r.extra}):''); }
  return T('Bản giả lập trả số liệu ở định dạng chưa đọc được.'); }

async function check(){ if(!CUR||!window.CALC_EMU) return; const me=CUR, d=await CALC_EMU.ask(frame());
  if(CUR!==me) return;   /* trong lúc chờ cổng trả lời, nhiệm vụ đã đóng hoặc bị thay bằng nhiệm vụ khác */
  CUR.res=!d?{ok:false,why:'port'}:!d.ok?{ok:false,why:'format'}:CT.compare(CUR.task,d.data); CUR.coef=null; render(); }
function keys(){ if(!CUR||!window.CALC_EMU) return; CALC_EMU.hl(CT.allKeys(CUR.task,model()),frame()); toast(T('Các phím được tô sáng lần lượt trên máy: bấm đúng phím đang sáng thì phím kế tiếp sáng lên.')); }
function coef(){ const box=el(); if(!box) return; const inp={}; box.querySelectorAll('[data-cf]').forEach(i=>{ inp[i.dataset.cf]=i.value; }); CUR.coef={inp:inp,res:CT.checkCoef(CUR.task,inp)}; render(); }
function closeTask(){ if(!CUR) return; const box=el(); if(window.CALC_EMU) try{ CALC_EMU.hl([],frame()); }catch(e){}
  if(box){ box.innerHTML=''; box.hidden=true; } wrapCls(false); const was=CUR.where; CUR=null; if(was==='side'&&window.CALC_SIDE) CALC_SIDE.close(); }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-ct]'); if(!b||!CUR||!el()||!el().contains(b)) return;
  const k=b.dataset.ct; if(k==='close') closeTask(); else if(k==='check') check(); else if(k==='keys') keys(); else if(k==='coef') coef(); else if(k==='page') toPage(); });
document.addEventListener('keydown',e=>{ if(e.key==='Enter'&&e.target&&e.target.dataset&&e.target.dataset.cf&&CUR){ e.preventDefault(); coef(); } });
const sideOn=()=>!!(window.CALC_SIDE&&CALC_SIDE.usable());

function toPage(){ if(!CUR) return; const box=el(); if(box&&CUR.where==='side'){ box.innerHTML=''; box.hidden=true; } if(window.CALC_SIDE) CALC_SIDE.close(true);
  CUR.where='page'; PHS.back.set(CUR.back||CUR.from,CUR.label); location.hash='may-tinh'; setTimeout(render,60); }
/* khung máy vừa mở làm bố cục phân hệ đổi (máy chậm thì đổi nhiều lần): cuộn tới bảng nhiệm vụ, dưới thanh tiêu đề dính, và căn lại
   tới khi vị trí đứng yên 0,5 giây; người học tự cuộn, bấm, gõ phím thì thôi ngay; tối đa 4 giây */
function reveal(){ const me=CUR, t0=performance.now(), EV=['wheel','touchstart','pointerdown','keydown']; let last='', since=t0, off=false;
  const stop=()=>{ off=true; EV.forEach(e=>removeEventListener(e,stop,true)); }; setTimeout(()=>{ if(!off) EV.forEach(e=>addEventListener(e,stop,{capture:true,passive:true})); },0);
  (function step(){ const box=el(), now=performance.now(); if(off||CUR!==me||!box||now-t0>4000) return stop();
    if(box.offsetParent){ const v=box.closest('.view'), h=v&&v.querySelector('.vhead'), c=h&&getComputedStyle(h), m=(c&&c.position==='sticky'?h.offsetHeight+(parseFloat(c.top)||0):0)+12, k=Math.round(box.getBoundingClientRect().top+scrollY)+'|'+m+'|'+innerWidth;
      if(k!==last){ last=k; since=now; box.style.scrollMarginTop=m+'px'; box.scrollIntoView({block:'start',behavior:'instant'}); } else if(now-since>500) return stop(); }
    setTimeout(step,60); })(); }
/* mở nhiệm vụ */
function task(t,o){ o=o||{}; const nt=CT.norm(t); if(!nt){ toast(T('Chưa có số liệu để đưa sang máy tính.')); return false; }
  if(CUR){ closeTask(); toast(T('Nhiệm vụ máy tính trước đã được thay bằng nhiệm vụ mới.')); }
  CUR={task:nt, from:o.from||'', back:o.back||'', label:o.label||nt.title||'', host:o.host||null, where:'page', res:null, coef:null};
  if(o.host&&sideOn()){ CUR.where='side'; CALC_SIDE.open(); render(); reveal(); return true; }
  PHS.back.set(CUR.back||CUR.from,CUR.label); location.hash='may-tinh'; setTimeout(render,60); return true; }
/* rời phân hệ gọi khi đang ở khung bên phải: giữ nhiệm vụ; khung bên phải tự ẩn / hiện theo phân hệ (side.js) */
window.CALC_TASKUI={ task:task, close:closeTask, check:check, keys:keys, render:render, get cur(){ return CUR; }, toPage:toPage };
})();
