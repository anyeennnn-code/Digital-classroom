/* ===== Giả lập máy tính khoa học, dùng lõi tính toán của ToánPad ===== */
(function(){
const T=window.TPCore;
const C={tok:[],cur:0,shift:false,sto:false,res:null,resStr:'',dec:false,done:false,err:'',deg:true,hist:store.get('calc.hist',[]),mode:'comp',target:null};
T.setDeg(true);
['A','B','C','D','M','Ans'].forEach(k=>{ if(!(k in T.defs.v)) T.defs.v[k]=T.ev(T.parse('0'),{}); });
/* nhãn hiển thị của từng mảnh nhập */
const DISP={'*':'×','/':'÷','-':'−','sqrt(':'√(','root(':'∛(','pi':'π','asin(':'sin⁻¹(','acos(':'cos⁻¹(','atan(':'tan⁻¹(','*10^(':'×10^(','^(-1)':'⁻¹','^2':'²','^3':'³','.':',','nCr(':'C(','nPr(':'A(','/100':'%','abs(':'|x|(','gcd(':'ƯCLN(','lcm(':'BCNN(','Ans':'Ans','log(':'log(','e^(':'e^(','10^(':'10^('};
/* bàn phím: [nhãn, mảnh chèn, nhãn SHIFT, mảnh SHIFT, kiểu] */
const KF=[
 [['SHIFT','#shift'],['◀','#left'],['▶','#right'],['S⇔D','#sd'],['DRG','#drg'],['STO','#sto']],
 [['x⁻¹','^(-1)','x!','!'],['√','sqrt(','∛','root('],['x²','^2','x³','^3'],['xʸ','^('],['log','log(','10ˣ','10^('],['ln','ln(','eˣ','e^(']],
 [['(−)','-'],['sin','sin(','sin⁻¹','asin('],['cos','cos(','cos⁻¹','acos('],['tan','tan(','tan⁻¹','atan('],['(','('],[')',')']],
 [['π','pi'],['e','e'],['nCr','nCr(','nPr','nPr('],[';',','],['A','A','B','B'],['C','C','D','D']],
 [['x','x'],['M+','#mplus','M−','#mminus'],['%','/100'],['|x|','abs('],['ƯCLN','gcd(','BCNN','lcm('],['Ran#','#ran']],
];
const KN=[[['7','7'],['8','8'],['9','9'],['DEL','#del','INS','#del'],['AC','#ac']],[['4','4'],['5','5'],['6','6'],['×','*'],['÷','/']],[['1','1'],['2','2'],['3','3'],['+','+'],['−','-']],[['0','0'],[',','.'],['×10ˣ','*10^('],['Ans','Ans','M','M'],['=','#eq']]];
function keyHTML(k,cls){ return '<button type="button" class="ck '+(cls||'')+'" data-in="'+esc(k[1])+'"'+(k[3]?' data-sin="'+esc(k[3])+'"':'')+' aria-label="'+esc(k[0])+'">'+(k[2]?'<small>'+esc(k[2])+'</small>':'<small>&nbsp;</small>')+'<span>'+esc(k[0])+'</span></button>'; }
$('#ckF').innerHTML=KF.map(r=>r.map(k=>keyHTML(k,k[1]==='#shift'?'shift':'fn')).join('')).join('');
$('#ckN').innerHTML=KN.map(r=>r.map(k=>keyHTML(k,k[1]==='#ac'||k[1]==='#del'?'warn':k[1]==='#eq'?'eq':/^[0-9.]$/.test(k[1])?'num':'op')).join('')).join('');
const expr=()=>C.tok.join('');
function show(){ const d=C.tok.map(t=>DISP[t]||t); let s=''; d.forEach((t,i)=>{ if(i===C.cur&&!C.done) s+='<i class="cur"></i>'; s+=esc(t); }); if(C.cur>=d.length&&!C.done) s+='<i class="cur"></i>';
  $('#lcdIn').innerHTML=s||'<i class="cur"></i>';
  let nat=''; if(C.tok.length){ try{ nat=T.MATH(T.mml(T.parse(expr()))); }catch(e){ nat=''; } } $('#lcdNat').innerHTML=nat;
  $('#lcdOut').innerHTML=C.err?'<span class="lerr">'+esc(C.err)+'</span>':C.res===null?'':(C.dec?T.MATH(T.mlFloat(T.toF(C.res))):C.resStr);
  $('#lcdS').hidden=!C.shift; $('#lcdSto').hidden=!C.sto; $('#lcdD').textContent=C.deg?'D':'R'; $('#lcdM').hidden=!(T.toF(T.defs.v.M)!==0); $('#lcdMode').textContent={comp:'Tính toán',table:'Bảng giá trị',stat:'Thống kê',eqn:'Phương trình'}[C.mode];
  $('#lcdSD').hidden=C.res===null||C.err!==''; }
function vars(){ $('#cVars').innerHTML=['Ans','A','B','C','D','M'].map(k=>{ let h; try{ h=T.MATH(T.mml(T.valAST(T.defs.v[k]))); }catch(e){ h='—'; } return '<div><span>'+k+'</span><b>'+h+'</b></div>'; }).join(''); }
function hist(){ $('#cHist').innerHTML=C.hist.length?C.hist.slice().reverse().map((h,i)=>'<li><button type="button" class="hrow" data-h="'+(C.hist.length-1-i)+'" title="Dùng lại phép tính"><span class="hin">'+esc(h.d)+'</span><span class="hout">'+h.r+'</span></button><button type="button" class="btn sm" data-htp="'+(C.hist.length-1-i)+'" title="Mở phép tính này trong ToánPad">ToánPad</button></li>').join(''):'<li class="hint">Các phép tính sẽ hiện ở đây sau khi bấm =.</li>'; }
function insert(t){ if(C.mode!=='comp'&&C.target){ const el=C.target, txt=t.replace('pi','π')==='π'?'pi':t, a=el.selectionStart==null?el.value.length:el.selectionStart, b=el.selectionEnd==null?a:el.selectionEnd; el.value=el.value.slice(0,a)+txt+el.value.slice(b); el.selectionStart=el.selectionEnd=a+txt.length; el.focus(); el.dispatchEvent(new Event('input',{bubbles:true})); return; }
  if(C.sto){ if(/^[ABCDM]$/.test(t)){ T.defs.v[t]=C.res!==null?C.res:T.defs.v.Ans; toast('Đã lưu vào '+t+'.'); vars(); } C.sto=false; show(); return; }
  if(C.done){ C.done=false; if(/^[+*\/^!]|^\^/.test(t)||t==='^2'||t==='^3'||t==='^(-1)'){ C.tok=['Ans']; C.cur=1; } else { C.tok=[]; C.cur=0; } C.err=''; }
  C.tok.splice(C.cur,0,t); C.cur++; show(); }
function evaluate(){ if(!C.tok.length) return; const src=expr(); try{ const v=T.ev(T.parse(src),{}); C.res=v; C.err=''; let h; try{ h=T.MATH(T.mml(T.valAST(v))); }catch(e){ h=T.MATH(T.mlFloat(T.toF(v))); } C.resStr=h; C.dec=false; T.defs.v.Ans=v; C.done=true;
    C.hist.push({src:src,d:C.tok.map(t=>DISP[t]||t).join(''),r:h}); if(C.hist.length>40) C.hist.shift(); store.set('calc.hist',C.hist); hist(); vars(); }
  catch(e){ C.err=(e&&e.message)||'Lỗi cú pháp'; C.res=null; } show(); }
function press(k,sk){ const t=C.shift&&sk?sk:k; const wasShift=C.shift; if(k!=='#shift') C.shift=false;
  switch(t){
    case '#shift': C.shift=!wasShift; break;
    case '#left': if(C.done){ C.done=false; C.cur=C.tok.length; } else C.cur=Math.max(0,C.cur-1); break;
    case '#right': if(C.done){ C.done=false; C.cur=0; } else C.cur=Math.min(C.tok.length,C.cur+1); break;
    case '#del': if(C.done){ C.done=false; C.cur=C.tok.length; } if(C.cur>0){ C.tok.splice(C.cur-1,1); C.cur--; } C.err=''; break;
    case '#ac': C.tok=[]; C.cur=0; C.res=null; C.err=''; C.done=false; C.sto=false; break;
    case '#eq': if(C.mode==='comp') evaluate(); else runMode(); return;
    case '#sd': if(C.res!==null) C.dec=!C.dec; break;
    case '#drg': C.deg=!C.deg; T.setDeg(C.deg); toast(C.deg?'Đơn vị góc: độ':'Đơn vị góc: radian'); if(C.mode!=='comp') runMode(); break;
    case '#sto': C.sto=true; break;
    case '#ran': insert(String(Math.round(Math.random()*1000)/1000)); return;
    case '#mplus': case '#mminus': { if(C.mode==='comp'&&!C.done&&C.tok.length) evaluate(); const v=C.res!==null?C.res:T.defs.v.Ans; try{ T.defs.v.M=T.ev(T.parse('M'+(t==='#mplus'?'+':'-')+'('+T.toF(v)+')'),{}); toast('M = '+vn(T.toF(T.defs.v.M),6)); }catch(e){} vars(); break; }
    default: insert(t); return; }
  show(); }
$('#calcBody').addEventListener('click',e=>{ const b=e.target.closest('.ck'); if(!b) return; press(b.dataset.in,b.dataset.sin); });
/* Máy tính mở ở khung bên cạnh NoteMath: nhận phím khi con trỏ đang ở trong khung đó */
const calcDocked=()=>{ const dk=document.getElementById('nmDock'); return curView==='notemath'&&!!dk&&!dk.hidden&&!!dk.querySelector('#v-may-tinh')&&dk.contains(document.activeElement); };
document.addEventListener('keydown',e=>{ if((curView!=='may-tinh'&&!calcDocked())||C.mode==='bitex'||e.ctrlKey||e.metaKey||e.altKey) return; const tg=e.target; if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'||tg.tagName==='SELECT')) return;
  const m={Enter:'#eq','=':'#eq',Backspace:'#del',Escape:'#ac',ArrowLeft:'#left',ArrowRight:'#right','*':'*','/':'/','+':'+','-':'-','(':'(',')':')','^':'^','.':'.',',':'.','!':'!'};
  let k=m[e.key]; if(!k&&/^[0-9]$/.test(e.key)) k=e.key; if(!k&&/^[ABCDx]$/.test(e.key)) k=e.key; if(!k) return; e.preventDefault(); if(C.mode!=='comp'&&k!=='#eq') return; press(k); });

/* ----- các chế độ khác ----- */
const parseV=s=>T.ev(T.parse(String(s).replace(/,/g,'.').replace(/π/g,'pi').replace(/−/g,'-')),{});
function runMode(){ try{ if(C.mode==='table') table(); if(C.mode==='stat') stat(); if(C.mode==='eqn') eqn(); if(C.mode==='solve') solveRun('calc'); }catch(e){ $('#cOut').innerHTML='<p class="msg bad">'+esc(e.message||String(e))+'</p>'; } }
function fn(src){ const f=T.compileF(T.parse(String(src).replace(/,/g,'.').replace(/π/g,'pi')),['x']); return x=>{ const v=f([x]); return typeof v==='number'?v:T.toF(v); }; }
function table(){ const fs=$('#tbF').value.trim(), gs=$('#tbG').value.trim(); if(!fs) throw new Error('Nhập hàm f(x).'); const f=fn(fs), g=gs?fn(gs):null, a=T.toF(parseV($('#tbA').value)), b=T.toF(parseV($('#tbB').value)), h=T.toF(parseV($('#tbH').value));
  if(!(h>0)) throw new Error('Bước nhảy phải dương.'); if(!(b>=a)) throw new Error('Giá trị cuối phải lớn hơn hoặc bằng giá trị đầu.'); const n=Math.floor((b-a)/h+1e-9)+1; if(n>60) throw new Error('Bảng có tối đa 60 dòng; hãy tăng bước nhảy.');
  let r=''; for(let i=0;i<n;i++){ const x=+(a+i*h).toPrecision(12); r+='<tr><td>'+(i+1)+'</td><td>'+vn(x,6)+'</td><td>'+vn(f(x),6)+'</td>'+(g?'<td>'+vn(g(x),6)+'</td>':'')+'</tr>'; }
  $('#cOut').innerHTML='<div class="tbl" style="max-height:340px;overflow:auto"><table class="t"><thead><tr><th>#</th><th>x</th><th>f(x)</th>'+(g?'<th>g(x)</th>':'')+'</tr></thead><tbody>'+r+'</tbody></table></div>'; }
function nums(s){ return String(s).split(/[\s;\n]+/).filter(Boolean).map(t=>T.toF(parseV(t))); }
function stat(){ const sk=$('#stK').value; if(sk==='grp') return statGrp(); if(sk==='reg') return statReg(); const xs=nums($('#stX').value), fsrc=$('#stF').value.trim(), fr=fsrc?nums(fsrc):xs.map(()=>1); if(!xs.length) throw new Error('Nhập ít nhất một số liệu.'); if(fr.length!==xs.length) throw new Error('Số tần số ('+fr.length+') phải bằng số giá trị ('+xs.length+').');
  const all=[]; xs.forEach((x,i)=>{ for(let k=0;k<fr[i];k++) all.push(x); }); all.sort((a,b)=>a-b); const n=all.length, sum=all.reduce((a,b)=>a+b,0), m=sum/n, ss=all.reduce((a,x)=>a+(x-m)*(x-m),0);
  const med=arr=>{ const k=arr.length; return k%2?arr[(k-1)/2]:(arr[k/2-1]+arr[k/2])/2; }, lo=all.slice(0,Math.floor(n/2)), hi=all.slice(Math.ceil(n/2));
  const cnt={}; all.forEach(x=>{ cnt[x]=(cnt[x]||0)+1; }); const mx=Math.max(...Object.values(cnt)), mode=Object.keys(cnt).filter(k=>cnt[k]===mx).map(Number);
  const R=[['n','Cỡ mẫu',n],['x̄','Số trung bình',m],['Σx','Tổng',sum],['Σx²','Tổng bình phương',all.reduce((a,x)=>a+x*x,0)],['s²','Phương sai',ss/n],['s','Độ lệch chuẩn',Math.sqrt(ss/n)],['Mₑ','Trung vị',med(all)],['Q₁','Tứ phân vị thứ nhất',n>1?med(lo):all[0]],['Q₃','Tứ phân vị thứ ba',n>1?med(hi):all[0]],['min','Nhỏ nhất',all[0]],['max','Lớn nhất',all[n-1]],['Mₒ','Mốt',mode.slice(0,4).map(v=>vn(v,4)).join(' ; ')]];
  $('#cOut').innerHTML='<div class="kv">'+R.map(r=>'<div><span>'+r[1]+'</span><b>'+r[0]+' = '+(typeof r[2]==='number'?vn(r[2],4):r[2])+'</b></div>').join('')+'</div><p class="hint">Phương sai và độ lệch chuẩn tính theo cách của SGK Toán 10 (chia cho n).</p>'; C.statData=all; }
/* ----- bổ sung từ NoteMath: CALC, SOLVE, ghép nhóm, hồi quy, nghiệm phức bậc 3 – 4 (logic ở logic2.js) ----- */
const L=window.CALC_LOGIC;
function rows(s){ return String(s).split(/\n+/).map(r=>r.trim()).filter(Boolean).map(r=>nums(r)); }
function statGrp(){ const cl=rows($('#stG').value).map((r,i)=>{ if(r.length<3) throw new Error('Dòng '+(i+1)+' cần đủ 3 số: a b tần số.'); if(!(r[1]>r[0])) throw new Error('Dòng '+(i+1)+': đầu mút phải lớn hơn đầu mút trái.'); return {a:r[0],b:r[1],f:r[2]}; });
  const g=L.statsGrouped(cl), R=[['n','Cỡ mẫu',g.n],['x̄','Số trung bình',g.mean],['s²','Phương sai',g.varP],['s','Độ lệch chuẩn',g.stdP],['Mₑ','Trung vị',g.median],['Q₁','Tứ phân vị thứ nhất',g.q1],['Q₃','Tứ phân vị thứ ba',g.q3],['Mₒ','Mốt',g.mode]];
  $('#cOut').innerHTML='<div class="kv">'+R.map(r=>'<div><span>'+r[1]+'</span><b>'+r[0]+' = '+vn(r[2],4)+'</b></div>').join('')+'</div><p class="hint">Tính theo SGK Toán 11 (mẫu ghép nhóm): giá trị đại diện là trung điểm nhóm; trung vị, tứ phân vị, mốt tính bằng nội suy trong nhóm. Nhóm chứa mốt: ['+vn(cl[g.modeClass].a,4)+' ; '+vn(cl[g.modeClass].b,4)+').</p>'; }
function statReg(){ const xs=nums($('#stRX').value), ys=nums($('#stRY').value), r=L.linearRegression(xs,ys);
  const sg=r.b<0?' − ':' + ';
  $('#cOut').innerHTML='<p class="eqr"><i>y</i> = '+vn(r.a,4)+'<i>x</i>'+sg+vn(Math.abs(r.b),4)+'</p><div class="kv"><div><span>Hệ số góc</span><b>a = '+vn(r.a,6)+'</b></div><div><span>Hệ số tự do</span><b>b = '+vn(r.b,6)+'</b></div><div><span>Hệ số tương quan</span><b>r = '+vn(r.r,4)+'</b></div><div><span>Hệ số xác định</span><b>r² = '+vn(r.r2,4)+'</b></div><div><span>Số cặp</span><b>n = '+r.n+'</b></div></div><p class="hint">|r| càng gần 1 thì các điểm càng gần đường thẳng hồi quy.</p>'; C.reg=r; }
function sideFn(src){ const s=String(src).replace(/==/g,'='), k=s.indexOf('='); if(k<0) return fn(s); const a=fn(s.slice(0,k)), b=fn(s.slice(k+1)); return x=>a(x)-b(x); }
function solveRun(kind){ const src=$('#svE').value.trim(); if(!src) throw new Error('Nhập biểu thức hoặc phương trình.'); const out=$('#cOut');
  if(kind==='calc'){ const f=fn(src.split('=')[0]), x=T.toF(parseV($('#svX').value||'0')), v=f(x); if(!isFinite(v)) throw new Error('Biểu thức không xác định tại x = '+vn(x,6)+'.'); out.innerHTML='<p class="eqr">CALC: với <i>x</i> = '+vn(x,6)+' thì '+esc(src.split('=')[0].trim())+' = <b>'+vn(v,8)+'</b></p>'; C.last={src:src.split('=')[0].trim()+' (x = '+vn(x,6)+')',text:vn(v,8)}; return; }
  const f=sideFn(src), g=T.toF(parseV($('#svG').value||'0')), r=L.solve(f,g);
  out.innerHTML='<p class="eqr">SOLVE: <i>x</i> = <b>'+vn(r.x,10)+'</b></p><p class="hint">Vế trái − vế phải tại nghiệm: '+vn(r.residual,3)+'. Phương trình có thể còn nghiệm khác: đổi giá trị đoán để tìm tiếp. Đơn vị góc đang dùng: '+(C.deg?'độ':'radian')+' (phím DRG để đổi).</p>'; C.last={src:src,text:'x = '+vn(r.x,10)}; }
$('#svCalc').addEventListener('click',()=>{ try{ solveRun('calc'); }catch(e){ $('#cOut').innerHTML='<p class="msg bad">'+esc(e.message)+'</p>'; } });
$('#svSolve').addEventListener('click',()=>{ try{ solveRun('solve'); }catch(e){ $('#cOut').innerHTML='<p class="msg bad">'+esc(e.message)+'</p>'; } });
$('#stK').addEventListener('change',()=>{ const k=$('#stK').value; $('#stOne').hidden=k!=='one'; $('#stGrp').hidden=k!=='grp'; $('#stReg').hidden=k!=='reg'; runMode(); });
$$('#stG,#stRX,#stRY').forEach(el=>el.addEventListener('change',runMode));
/* chèn kết quả vào NoteMath (nếu có phân hệ NoteMath) */
/* MathML của kết quả → chữ một dòng (11/6, √3, 2^5) để chèn vào trang sổ */
function mathText(n){ if(n.nodeType===3) return n.textContent; const k=(n.localName||'').toLowerCase(), c=Array.from(n.childNodes).filter(x=>x.nodeType===1||x.textContent.trim()), t=c.map(mathText), g=x=>/^[\w.,√π]+$/.test(x)?x:'('+x+')';
  if(k==='mfrac') return g(t[0])+'/'+g(t[1]); if(k==='msqrt') return '√'+g(t.join('')); if(k==='mroot') return g(t[1])+'√'+g(t[0]);
  if(k==='msup') return g(t[0])+'^'+g(t[1]); if(k==='msub') return t[0]+'_'+t[1]; return t.join(''); }
function kvText(el){ const d=el.cloneNode(true); d.querySelectorAll('.kv>div').forEach(x=>{ const b=x.querySelector('b'); x.textContent=b?b.textContent:x.textContent; x.style.display='block'; });
  d.querySelectorAll('math').forEach(m=>{ m.replaceWith(document.createTextNode(mathText(m))); }); return d; }
function resultText(){ if(C.mode==='comp'){ const i=$('#lcdIn').innerText.trim(), m=$('#lcdOut math'), o=(m?mathText(m):$('#lcdOut').innerText).replace(/\s+/g,' ').trim(); return o?(i?i+' = ':'')+o:''; }
  if(C.mode==='solve'&&C.last) return C.last.src+'  →  '+C.last.text;
  const d=kvText($('#cOut')); d.querySelectorAll('.kv>div,p,div.eqr').forEach(x=>x.append(document.createTextNode('\n'))); d.querySelectorAll('p.hint').forEach(x=>{ if(!/Tập nghiệm|Nghiệm phức|Δ/.test(x.textContent)) x.remove(); });
  return d.textContent.split('\n').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,12).join('; ').slice(0,400); }
function toNM(){ const t=resultText(); if(!t){ toast('Chưa có kết quả để chèn.'); return; } window.NOTEMATH.insertText(t); }
if(window.NOTEMATH){ $$('#v-may-tinh [data-nm]').forEach(b=>{ b.hidden=false; b.addEventListener('click',toNM); }); }
function eqn(){ const k=$('#eqK').value, val=id=>parseV($('#'+id).value||'0'), ML=v=>T.MATH(T.mml(T.valAST(v))), out=$('#cOut');
  if(k==='p2'||k==='p3'||k==='p4'){ const cs=(k==='p2'?['ea','eb','ec']:k==='p3'?['ea','eb','ec','ed']:['ea','eb','ec','ed','ee']).map(val); if(T.toF(cs[0])===0) throw new Error('Hệ số a phải khác 0.'); const r=T.polyRoots(cs.slice().reverse()); const deg=cs.length-1;
    let h=r.roots.length?r.roots.map((q,i)=>'<div class="eqr">'+T.MATH('<msub><mi>x</mi><mn>'+(i+1)+'</mn></msub><mo>=</mo>'+T.mml(q.ast))+(q.exact?'':' <span class="hint">(gần đúng)</span>')+'</div>').join(''):'<p>Phương trình vô nghiệm trong ℝ.</p>';
    if(deg===2){ const a=T.toF(cs[0]), b=T.toF(cs[1]), c=T.toF(cs[2]), D=b*b-4*a*c; h='<p class="hint">Δ = '+vn(D,6)+'</p>'+h; if(D<0) h+='<p class="hint">Nghiệm phức: x = '+vn(-b/(2*a),4)+' ± '+vn(Math.sqrt(-D)/(2*Math.abs(a)),4)+'i</p>'; }
    if(r.roots.length) h+='<p class="hint">Tập nghiệm: S = {'+r.roots.map(q=>vn(q.f,6)).join(' ; ')+'}</p>';
    if(deg>2){ const cz=L.polyRoots(cs.map(T.toF)).filter(z=>Math.abs(z.im)>1e-9); if(cz.length){ const ci=z=>{ const im=Math.abs(z.im), ims=(Math.abs(im-1)<1e-9?'':vn(im,4))+'i'; return z.re===0?(z.im<0?'−':'')+ims:vn(z.re,4)+(z.im<0?' − ':' + ')+ims; }; cz.sort((a,b)=>a.re-b.re||Math.abs(a.im)-Math.abs(b.im)||b.im-a.im); h+='<p class="hint">Nghiệm phức: '+cz.map(ci).join(' ; ')+'</p>'; } }
    out.innerHTML=h; C.eqPoly=cs; return; }
  const n=k==='s2'?2:3, A=[], B=[]; for(let i=0;i<n;i++){ A.push([]); for(let j=0;j<n;j++) A[i].push($('#m'+i+j).value||'0'); B.push($('#m'+i+n).value||'0'); }
  const fix=s=>'('+String(s).replace(/,/g,'.').replace(/−/g,'-')+')', det=M=>'det(['+M.map(r=>'['+r.map(fix).join(',')+']').join(',')+'])', D=T.ev(T.parse(det(A)),{});
  if(T.toF(D)===0){ out.innerHTML='<p>Định thức của hệ bằng 0: hệ vô nghiệm hoặc có vô số nghiệm.</p>'; return; }
  const names=['x','y','z']; out.innerHTML=names.slice(0,n).map((v,j)=>{ const Aj=A.map((r,i)=>r.map((c,jj)=>jj===j?B[i]:c)), x=T.ev(T.parse(det(Aj)+'/'+det(A)),{}); return '<div class="eqr">'+T.MATH('<mi>'+v+'</mi><mo>=</mo>'+T.mml(T.valAST(x)))+'</div>'; }).join('')+'<p class="hint">Giải bằng định thức (quy tắc Cramer), D = '+vn(T.toF(D),6)+'.</p>'; }
function eqForm(){ const k=$('#eqK').value, box=$('#eqIn'); const inp=(id,ph,v)=>'<input type="text" class="num cin" id="'+id+'" value="'+(v||'')+'" placeholder="'+ph+'" aria-label="Hệ số '+ph+'">';
  if(k==='p2') box.innerHTML='<div class="row">'+inp('ea','a','2')+'<i>x</i>² +'+inp('eb','b','-5')+'<i>x</i> +'+inp('ec','c','2')+'= 0</div>';
  else if(k==='p4') box.innerHTML='<div class="row">'+inp('ea','a','1')+'<i>x</i>⁴ +'+inp('eb','b','0')+'<i>x</i>³ +'+inp('ec','c','-5')+'<i>x</i>² +'+inp('ed','d','0')+'<i>x</i> +'+inp('ee','e','4')+'= 0</div>';
  else if(k==='p3') box.innerHTML='<div class="row">'+inp('ea','a','1')+'<i>x</i>³ +'+inp('eb','b','0')+'<i>x</i>² +'+inp('ec','c','-7')+'<i>x</i> +'+inp('ed','d','6')+'= 0</div>';
  else { const n=k==='s2'?2:3, v=n===2?[['1','1','5'],['2','-1','1']]:[['1','1','1','6'],['2','-1','1','3'],['1','2','-1','2']]; let h=''; for(let i=0;i<n;i++){ h+='<div class="row">'; for(let j=0;j<n;j++) h+=inp('m'+i+j,['a','b','c'][j]+(i+1),v[i][j])+'<i>'+['x','y','z'][j]+'</i>'+(j<n-1?' +':''); h+=' ='+inp('m'+i+n,'d'+(i+1),v[i][n])+'</div>'; } box.innerHTML=h; }
  $('#cOut').innerHTML=''; }
const PANEL={comp:'pComp',solve:'pSolve',table:'pTable',stat:'pStat',eqn:'pEqn'};
/* Bitex: phần mềm giả lập máy tính ở trang riêng. Trên claude.ai (có window.claude) trang không được nhúng trang web khác nên chỉ mở thẻ mới;
   khi mở dist/ bằng máy chủ riêng thì nhúng thẳng trong khung (nếu trang Bitex cho phép). */
const BITEX='https://bitex-calculator-beta.netlify.app/', bxEmbed=!window.claude;
function bitex(on){ $('#bxBox').hidden=!on; $('.calcwrap').hidden=on;
  if(on&&bxEmbed){ const f=$('#bxFrame'); if(!f.getAttribute('src')) f.src=BITEX; f.hidden=false; $('#bxNote').textContent='Phần mềm giả lập máy tính Bitex chạy ngay trong khung dưới đây. Nếu khung trống, bấm Mở Bitex trong thẻ mới.'; } }
seg($('#cMode'),[['comp','Tính toán'],['solve','CALC, SOLVE'],['table','Bảng giá trị'],['stat','Thống kê'],['eqn','Phương trình'],['bitex','Máy tính Bitex']],'comp',k=>{ bitex(k==='bitex'); if(k==='bitex'){ C.mode='bitex'; return; } C.mode=k; Object.keys(PANEL).forEach(m=>{ $('#'+PANEL[m]).hidden=m!==k; }); $('#cOutBox').hidden=k==='comp'; C.target=null; if(k==='eqn'&&!$('#eqIn').children.length) eqForm(); if(k!=='comp') runMode(); show(); });
$('#v-may-tinh').addEventListener('focusin',e=>{ if(e.target.matches('#pTable input, #pStat textarea, #eqIn input, #pSolve input')) C.target=e.target; });
$('#eqK').addEventListener('change',()=>{ eqForm(); runMode(); });
$$('#pTable input,#pStat textarea').forEach(el=>el.addEventListener('change',runMode));
$('#v-may-tinh').addEventListener('change',e=>{ if(e.target.matches('#eqIn input')) runMode(); });
$('#cRun').addEventListener('click',runMode);
$('#tbTP').addEventListener('click',()=>{ const f=$('#tbF').value.trim(); if(!f){ toast('Nhập hàm f(x) trước.'); return; } toToanPad({toanpad:'graph',expr:f.replace(/,/g,'.')}); const g=$('#tbG').value.trim(); if(g) setTimeout(()=>toToanPad({toanpad:'graph',expr:g.replace(/,/g,'.')}),600); });
$('#stTP').addEventListener('click',()=>{ try{ stat(); toToanPad({toanpad:'cas',cmd:'mean({'+C.statData.join(',')+'})'}); }catch(e){ toast(e.message); } });
$('#eqTP').addEventListener('click',()=>{ const k=$('#eqK').value; if(k!=='p2'&&k!=='p3'&&k!=='p4'){ toast('Chỉ vẽ được với phương trình bậc hai, bậc ba, bậc bốn.'); return; } const cs=(k==='p2'?['ea','eb','ec']:k==='p3'?['ea','eb','ec','ed']:['ea','eb','ec','ed','ee']).map(id=>'('+($('#'+id).value||'0').replace(/,/g,'.')+')'), d=cs.length-1; toToanPad({toanpad:'graph',expr:cs.map((c,i)=>c+(d-i>1?'*x^'+(d-i):d-i===1?'*x':'')).join('+')}); });
$('#cHist').addEventListener('click',e=>{ const b=e.target.closest('[data-h]'), t=e.target.closest('[data-htp]');
  if(t){ toToanPad({toanpad:'cas',cmd:C.hist[+t.dataset.htp].src}); return; }
  if(b){ const h=C.hist[+b.dataset.h]; if(C.mode!=='comp') $('#cMode [data-k="comp"]').click(); C.tok=T.parse?tokenize(h.src):[h.src]; C.cur=C.tok.length; C.done=false; C.res=null; C.err=''; show(); } });
$('#cHClr').addEventListener('click',()=>{ C.hist=[]; store.set('calc.hist',[]); hist(); });
$('#cSendTP').addEventListener('click',()=>{ if(!C.tok.length){ toast('Chưa có phép tính để gửi.'); return; } toToanPad({toanpad:'cas',cmd:expr()}); });
function tokenize(s){ const keys=Object.keys(DISP).concat(['sin(','cos(','tan(','ln(','nCr(','nPr(']).sort((a,b)=>b.length-a.length), out=[]; let i=0; while(i<s.length){ const k=keys.find(k=>s.startsWith(k,i)); if(k){ out.push(k); i+=k.length; } else out.push(s[i++]); } return out; }
ONSHOW['may-tinh']=()=>{ show(); vars(); hist(); };
/* phép tính mẫu để máy không trống khi mở lần đầu */
if(!C.hist.length){ C.tok=tokenize('1/3+3/4*2'); C.cur=C.tok.length; }
})();
