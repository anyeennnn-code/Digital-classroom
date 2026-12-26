/* ===== Soạn đề – công thức (F-A4) =====
   Vẽ bằng MathJax 3 (tex-svg-full.js, cùng bản và cùng cấu hình với NoteMath, dùng chung một lần tải: window.__phsMJ).
   Chưa tải được (không có mạng): hiện mã LaTeX dạng chữ đơn cách, tự vẽ lại khi MathJax sẵn sàng.
   Bảng ký hiệu lấy từ thư viện công thức của NoteMath (modules/formula/logic) nếu có, để chỉ có một bộ ký hiệu. */
(function(){
const MJ_URL=['mathjax/tex-svg-full.js','https://cdnjs.cloudflare.com/ajax/libs/mathjax/3.2.2/es5/tex-svg-full.js'] /* bản tự lưu trữ (mục kem của module) trước, cdnjs dự phòng */, t=s=>I18N.t(s), root=$('#v-soan-de');
function load(){ if(window.MathJax&&window.MathJax.tex2svgPromise) return Promise.resolve(window.MathJax);
  if(window.__phsMJ) return window.__phsMJ;
  window.__phsMJ=new Promise((res,rej)=>{ const tm=setTimeout(()=>{ window.__phsMJ=null; rej(new Error('quá thời gian tải')); },20000);
    /* an toàn: gỡ gói html của TeX (\\href, \\class, \\cssId, \\style) – công thức không tự đặt liên kết, lớp, mã, kiểu; cùng cấu hình với NoteMath (nm_formula) */
    window.MathJax={ tex:{ packages:{'[+]':['mhchem','ams','cancel','color'],'[-]':['html']} }, svg:{ fontCache:'none' },
      startup:{ typeset:false, ready(){ window.MathJax.startup.defaultReady(); window.MathJax.startup.promise.then(()=>{ clearTimeout(tm); res(window.MathJax); }); } } };
    const nap=i=>{ const sc=document.createElement('script'); sc.src=MJ_URL[i]; sc.async=true; sc.onerror=()=>{ sc.remove(); if(i+1<MJ_URL.length) return nap(i+1); clearTimeout(tm); window.__phsMJ=null; rej(new Error('không tải được MathJax')); }; document.head.appendChild(sc); }; nap(0); });
  return window.__phsMJ; }
const cache=new Map();
let announced=false;
function ready(){ return !!(window.MathJax&&window.MathJax.tex2svgPromise); }
/* lớp bảo vệ thứ hai: hình công thức không được chứa liên kết, thuộc tính sự kiện on…, url(…) trong kiểu (chống chạy mã từ công thức trong tệp đề người khác gửi) */
function cleanSvg(s){ s.querySelectorAll('a').forEach(a=>{ while(a.firstChild) a.parentNode.insertBefore(a.firstChild,a); a.remove(); });
  [s].concat(Array.from(s.querySelectorAll('*'))).forEach(el=>{ Array.from(el.attributes).forEach(at=>{ const n=at.name.toLowerCase(), v=at.value||'';
    if(n.startsWith('on')||n==='href'||n==='xlink:href'||n==='src'||(n==='style'&&/url\s*\(|expression|javascript:/i.test(v))) el.removeAttribute(at.name); }); });
  s.querySelectorAll('script,foreignObject,iframe,object,embed').forEach(x=>x.remove()); return s; }
async function render(el){ const tex=el.dataset.tex||'', disp=el.dataset.d==='1', key=(disp?'D|':'I|')+tex;
  el.classList.remove('m-raw','m-err');
  if(!ready()){ el.classList.add('m-raw'); el.textContent=tex; load().then(()=>{ if(!announced){ announced=true; DE.math.ready=true; DE.emit('math:ready',{}); } }).catch(()=>{}); return; }
  let svg=cache.get(key);
  if(!svg){ const node=await window.MathJax.tex2svgPromise(tex,{display:disp}), s=node.querySelector('svg'); const er=s&&s.querySelector('[data-mjx-error]');
    if(!s||er){ el.classList.add('m-err'); el.textContent=tex; el.title=er?er.getAttribute('data-mjx-error'):''; return; }
    cleanSvg(s); s.setAttribute('xmlns','http://www.w3.org/2000/svg'); s.removeAttribute('focusable'); svg=s.outerHTML; cache.set(key,svg); }
  el.innerHTML=svg; el.title=''; }
/** Vẽ ngay nếu công thức đã có trong bộ nhớ đệm (dùng khi trình soạn vẽ lại đồng bộ). */
function renderSync(el){ const tex=el.dataset.tex||'', disp=el.dataset.d==='1', svg=cache.get((disp?'D|':'I|')+tex); if(!svg) return false; el.classList.remove('m-raw','m-err'); el.innerHTML=svg; el.title=''; return true; }
Object.assign(DE.math,{ render:render, renderSync:renderSync, load:load, isReady:ready, cleanSvg:cleanSvg });
if(ready()) DE.math.ready=true;

/* ---------- khung sửa công thức ---------- */
let pop=null;
function closePop(save){ if(!pop) return; const p=pop; pop=null; document.removeEventListener('pointerdown',p.out,true); document.removeEventListener('keydown',p.esc,true); p.el.remove(); if(p.span) p.span.classList.remove('sel');
  if(save&&p.span){ const v=p.ta.value.trim(); if(v!==p.span.dataset.tex) DE.editor.updateMath(p.span,v); } }
function place(el,anchor){ const r=anchor.getBoundingClientRect(), w=Math.min(440,innerWidth-24); let x=Math.max(12,Math.min(innerWidth-w-12,r.left)), y=r.bottom+8; if(y+260>innerHeight) y=Math.max(12,r.top-268); el.style.left=x+'px'; el.style.top=y+'px'; }
function edit(span,caretAt){ closePop(true); span.classList.add('sel');
  const el=document.createElement('div'); el.className='de-pop'; el.setAttribute('role','dialog'); el.setAttribute('aria-label',t('Sửa công thức'));
  el.innerHTML='<label class="lab" for="deMathTa">'+esc(t('Công thức (LaTeX)'))+'</label><textarea id="deMathTa" class="de-mta" rows="3" spellcheck="false" style="font-family:var(--f-mono);font-size:13px;width:100%"></textarea><div class="de-mprev" aria-live="polite" style="min-height:44px;max-height:160px;overflow:auto;padding:8px;border:1px dashed var(--line2);border-radius:8px;background:#fff;color:#111;text-align:center"></div><div class="row" style="justify-content:space-between"><span class="hint">'+esc(t('Enter để lưu, Esc để hủy, Shift+Enter xuống dòng'))+'</span><span class="row"><button type="button" class="btn sm" data-a="del">'+esc(t('Xóa'))+'</button><button type="button" class="btn sm" data-a="cancel">'+esc(t('Hủy'))+'</button><button type="button" class="btn sm pri" data-a="ok">'+esc(t('Lưu'))+'</button></span></div>';
  root.appendChild(el); place(el,span); const ta=el.querySelector('textarea'), pv=el.querySelector('.de-mprev'); ta.value=span.dataset.tex||'';
  let tm=0; const preview=()=>{ clearTimeout(tm); tm=setTimeout(async()=>{ const s=document.createElement('span'); s.className='m'+(span.dataset.d==='1'?' disp':''); s.dataset.tex=ta.value.trim(); if(span.dataset.d==='1') s.dataset.d='1'; pv.innerHTML=''; pv.appendChild(s); if(s.dataset.tex) await render(s); if(s.classList.contains('m-err')){ const m=document.createElement('div'); m.className='msg bad de-merr'; m.style.cssText='margin-top:6px;font-size:12.5px;text-align:left'; m.textContent=t('Công thức chưa đúng: ')+(s.title||t('kiểm tra lại dấu ngoặc và tên lệnh')); pv.appendChild(m); } },120); };
  ta.addEventListener('input',preview); preview();
  ta.addEventListener('keydown',e=>{ if(e.key==='Enter'&&!e.shiftKey){ e.preventDefault(); closePop(true); } else if(e.key==='Escape'){ e.preventDefault(); closePop(false); } });
  el.addEventListener('click',e=>{ const a=e.target.closest('[data-a]'); if(!a) return; if(a.dataset.a==='ok') closePop(true); else if(a.dataset.a==='cancel') closePop(false); else { ta.value=''; closePop(true); } });
  const out=e=>{ if(!el.contains(e.target)&&!(palEl&&palEl.contains(e.target))) closePop(true); };
  const esc2=e=>{ if(e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); closePop(false); } }; document.addEventListener('keydown',esc2,true);
  pop={el:el,span:span,ta:ta,out:out,esc:esc2}; setTimeout(()=>document.addEventListener('pointerdown',out,true),0);
  ta.focus(); const c=caretAt!=null?caretAt:ta.value.length; ta.setSelectionRange(c,c); return el; }
DE.math.edit=edit; DE.math.closeEdit=closePop;

/* ---------- bảng ký hiệu ---------- */
const FALLBACK=[{id:'common',name:'Hay dùng',items:[['phân số','\\frac{¦}{}','a/b'],['căn bậc hai','\\sqrt{¦}','√'],['mũ','^{¦}','xⁿ'],['chỉ số','_{¦}','xₙ'],['tích phân','\\int_{a}^{b} ¦ \\,dx','∫'],['tổng','\\sum_{k=1}^{n} ¦','Σ'],['giới hạn','\\lim\\limits_{x \\to ¦}','lim'],['hệ','\\begin{cases} ¦ \\\\  \\end{cases}','{'],['vectơ','\\overrightarrow{¦}','AB→'],['góc','\\widehat{¦}','∠'],['nhỏ hơn hoặc bằng','\\le','≤'],['lớn hơn hoặc bằng','\\ge','≥'],['khác','\\ne','≠'],['thuộc','\\in','∈'],['vuông góc','\\perp','⊥'],['song song','\\parallel','∥'],['độ','^\\circ','°'],['pi','\\pi','π'],['vô cực','\\infty','∞'],['tam giác','\\triangle ','△']]}];
/** Tên nhóm, tên kí hiệu bằng tiếng Anh. Không đưa vào I18N vì các từ ngắn (“và”, “hợp”, “khác”…) sẽ bị dịch cả ở chỗ khác của trang. */
const KH_EN={'phân số':'fraction','căn bậc hai':'square root','căn bậc n':'nth root','mũ, lũy thừa':'power','mũ':'power','chỉ số dưới':'subscript','chỉ số':'subscript','pi':'pi','vô cực':'infinity','thuộc':'element of','nhỏ hơn hoặc bằng':'less or equal','lớn hơn hoặc bằng':'greater or equal','khác':'not equal','hệ phương trình':'system','hệ':'system','vectơ':'vector','góc':'angle','tích phân':'integral','tổng':'sum','giới hạn':'limit','logarit':'logarithm','tổ hợp':'combinations','chỉnh hợp':'permutations','độ':'degree','bằng':'equals','xấp xỉ':'approximately','đồng dạng':'similar','đồng dư, tương đương':'congruent','nhỏ hơn':'less than','lớn hơn':'greater than','song song':'parallel','vuông góc':'perpendicular','tỉ lệ':'proportional','tập con':'subset','tập con hoặc bằng':'subset or equal','không thuộc':'not an element','cộng trừ':'plus-minus','nhân':'times','nhân chấm':'dot product','chia':'divide','giá trị tuyệt đối':'absolute value','tổng sigma':'sigma sum','tích pi':'pi product','giao':'intersection','hợp':'union','tập rỗng':'empty set','giai thừa':'factorial','phần nguyên':'floor','gạch bỏ':'cancel','suy ra':'implies','tương đương khi và chỉ khi':'if and only if','mũi tên phải':'right arrow','mũi tên trái':'left arrow','mọi':'for all','tồn tại':'there exists','và':'and','hoặc':'or','phủ định':'not','mũi tên hai chiều cân bằng':'equilibrium arrows','delta hoa':'capital delta','omega hoa':'capital omega','đạo hàm':'derivative','đạo hàm phân số':'derivative dy/dx','đạo hàm riêng':'partial derivative','nguyên hàm':'antiderivative','tích phân cận':'definite integral','tích phân hai lớp':'double integral','giới hạn vô cực':'limit at infinity','dãy số':'sequence','giá trị thay cận':'evaluated between limits','e mũ':'e to the power','ln':'ln','tam giác':'triangle','độ dài đoạn':'segment length','cung':'arc','vectơ chữ thường':'lowercase vector','tích vô hướng':'scalar product','ma trận 2x2':'2 × 2 matrix','định thức':'determinant','ngoặc tròn co giãn':'stretchy parentheses','ngoặc vuông':'square brackets','ngoặc nhọn tập hợp':'set braces','hệ hoặc (ngoặc vuông)':'either–or system','chữ thường trong công thức':'plain text','khoảng cách':'space','trung bình':'mean','xác suất':'probability','số tự nhiên':'natural numbers','số nguyên':'integers','số hữu tỉ':'rational numbers','số thực':'real numbers','số phức':'complex numbers','khoảng':'open interval','đoạn':'closed interval','phương trình hóa học':'chemical equation','phản ứng thuận nghịch':'reversible reaction','đun nóng, nhiệt độ':'heating, temperature','xúc tác':'catalyst','kết tủa':'precipitate','khí bay lên':'gas released','ion':'ion','ví dụ: đốt metan':'example: burning methane','Hay dùng':'Common','Quan hệ':'Relations','Phép toán':'Operations','Mũi tên, logic':'Arrows, logic','Chữ Hy Lạp':'Greek letters','Giải tích':'Calculus','Hình học':'Geometry','Ma trận, ngoặc':'Matrices, brackets','Thống kê, tập hợp số':'Statistics, number sets','Hóa học':'Chemistry'};
const ten=s=>I18N.lang()==='en'&&KH_EN[s]||s;
function groups(){ try{ if(window.NM&&NM.has&&NM.has('modules/formula/logic')) return NM.req('modules/formula/logic').GROUPS; }catch(e){} return FALLBACK; }
let palEl=null, palGroup='common';
function insertSnippet(snip){ const at=snip.indexOf('¦'), tex=snip.replace('¦','');
  if(pop){ const ta=pop.ta, s=ta.selectionStart, e=ta.selectionEnd; ta.value=ta.value.slice(0,s)+tex+ta.value.slice(e); const c=s+(at>=0?at:tex.length); ta.focus(); ta.setSelectionRange(c,c); ta.dispatchEvent(new Event('input')); return; }
  const sp=DE.editor.insertMath(tex); if(sp) setTimeout(()=>{ const real=sp.isConnected?sp:null; const all=[...DE.editor.pages.querySelectorAll('.m')].filter(m=>m.dataset.tex===tex); const target=real||all[all.length-1]; if(target) edit(target,at>=0?at:tex.length); },60); }
function paintPal(){ const G=groups(); palEl.querySelector('.de-pg').innerHTML=G.map(g=>'<button type="button" class="chip small'+(g.id===palGroup?' on':'')+'" data-g="'+g.id+'" aria-pressed="'+(g.id===palGroup)+'">'+esc(ten(g.name))+'</button>').join('');
  const g=G.find(x=>x.id===palGroup)||G[0]; palEl.querySelector('.de-pi').innerHTML=g.items.map((it,i)=>'<button type="button" class="de-sym" data-i="'+i+'" title="'+esc(ten(it[0])+'  '+it[1].replace('¦',''))+'"><span style="font:16px var(--f-math)">'+esc(it[2])+'</span><small>'+esc(ten(it[0]))+'</small></button>').join(''); }
let palTra=null;
const palEsc=e=>{ if(e.key==='Escape'&&palEl&&!pop){ e.preventDefault(); e.stopPropagation(); const b=$('#deSigma'); togglePal(b); if(palTra&&palTra.isConnected) palTra.focus({preventScroll:true}); else if(b) b.focus(); } };
function togglePal(btn){ if(palEl){ palEl.remove(); palEl=null; btn.setAttribute('aria-pressed','false'); document.removeEventListener('keydown',palEsc,true); return; }
  palTra=document.activeElement; document.addEventListener('keydown',palEsc,true);
  palEl=document.createElement('div'); palEl.className='de-pop de-pal'; palEl.setAttribute('role','dialog'); palEl.setAttribute('aria-label',t('Bảng ký hiệu'));
  palEl.innerHTML='<div class="row" style="justify-content:space-between"><b>'+esc(t('Bảng ký hiệu'))+'</b><button type="button" class="btn sm" data-x>'+esc(t('Đóng'))+'</button></div><div class="de-pg" style="display:flex;flex-wrap:wrap;gap:4px"></div><div class="de-pi" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:4px;max-height:260px;overflow:auto"></div><p class="hint" style="margin:0">'+esc(t('Bấm một mẫu để chèn vào chỗ con trỏ. Gõ $…$ ngay trong đề cũng được.'))+'</p>';
  root.appendChild(palEl); const r=btn.getBoundingClientRect(); palEl.style.left=Math.max(12,Math.min(innerWidth-452,r.left))+'px'; palEl.style.top=(r.bottom+6)+'px'; paintPal(); btn.setAttribute('aria-pressed','true');
  palEl.addEventListener('mousedown',e=>{ if(e.target.closest('.de-sym,[data-g]')) e.preventDefault(); });
  palEl.addEventListener('click',e=>{ if(e.target.closest('[data-x]')) return togglePal(btn); const g=e.target.closest('[data-g]'); if(g){ palGroup=g.dataset.g; paintPal(); return; }
    const s=e.target.closest('.de-sym'); if(s){ const G=groups(), gr=G.find(x=>x.id===palGroup)||G[0]; insertSnippet(gr.items[+s.dataset.i][1]); } }); }
const tools=$('#deTools');
if(tools){ const b=document.createElement('button'); b.type='button'; b.className='btn ic'; b.id='deSigma'; b.title=t('Bảng ký hiệu công thức'); b.setAttribute('aria-label',t('Bảng ký hiệu công thức')); b.setAttribute('aria-pressed','false'); b.textContent='Σ';
  b.addEventListener('mousedown',e=>e.preventDefault()); b.addEventListener('click',()=>togglePal(b)); tools.appendChild(b);
  const st=document.createElement('style'); st.textContent='#v-soan-de .de-sym{display:flex;flex-direction:column;align-items:center;gap:1px;min-height:48px;padding:3px;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);cursor:pointer}#v-soan-de .de-sym:hover{border-color:var(--accent);background:var(--accent-soft)}#v-soan-de .de-sym small{font-size:10px;color:var(--muted);line-height:1.15;text-align:center;overflow:hidden;max-height:2.3em}#v-soan-de .de-pal .chip{font:500 12.5px var(--f-body);line-height:1.3;padding:4px 10px;border:1px solid var(--line2);border-radius:999px;background:var(--surface);color:var(--ink);cursor:pointer}#v-soan-de .de-pal .chip:hover{border-color:var(--accent)}#v-soan-de .de-pal .chip.on{background:var(--accent-soft);color:var(--accent);border-color:var(--accent)}'; document.head.appendChild(st); }
})();
