/* ===== Phiếu học tập: 3 phần theo cấu trúc đề thi mới, chấm tự động, gửi kết quả cho giáo viên ===== */
(function(){
/* mc: [đề, [4 phương án], chỉ số đúng, giải thích]; tf: [đề dẫn, [[ý, đúng/sai], ×4], giải thích]; sa: [đề, đáp số, giải thích] */
const BUILTIN=[
 {id:'t10-hs2',t:'Hàm số bậc hai và đồ thị',g:'Toán 10',min:20,
  mc:[['Tọa độ đỉnh của parabol y = x² − 4x + 3 là',['(2 ; −1)','(−2 ; 15)','(2 ; 1)','(4 ; 3)'],0,'Hoành độ đỉnh x = −b/(2a) = 2, tung độ y = 4 − 8 + 3 = −1.'],
      ['Trục đối xứng của parabol y = −2x² + 8x − 1 là đường thẳng',['x = 2','x = −2','x = 4','x = 1'],0,'x = −b/(2a) = −8/(−4) = 2.'],
      ['Hàm số y = x² − 4x + 3 đồng biến trên khoảng',['(−∞ ; 2)','(2 ; +∞)','(−∞ ; 3)','(1 ; 3)'],1,'a = 1 > 0 nên hàm số nghịch biến trên (−∞ ; 2) và đồng biến trên (2 ; +∞).'],
      ['Parabol y = x² − 4x + 3 cắt trục hoành tại các điểm có hoành độ',['1 và 3','−1 và −3','2 và −1','0 và 4'],0,'x² − 4x + 3 = 0 ⇔ x = 1 hoặc x = 3.']],
  tf:[['Cho hàm số y = x² − 2x − 3.',[['Đồ thị cắt trục tung tại điểm (0 ; −3).',true],['Giá trị nhỏ nhất của hàm số là −3.',false],['Hàm số nghịch biến trên khoảng (−∞ ; 1).',true],['y > 0 khi −1 < x < 3.',false]],'Đỉnh (1 ; −4) nên giá trị nhỏ nhất là −4. Hai nghiệm −1 và 3, a > 0 nên y < 0 khi −1 < x < 3.'],
      ['Parabol y = ax² + bx + c đi qua A(0 ; 1), B(1 ; 0), C(2 ; 1).',[['c = 1.',true],['a + b = −1.',true],['a = −1.',false],['Đỉnh của parabol là điểm (1 ; 0).',true]],'Từ A: c = 1. Từ B: a + b + 1 = 0. Từ C: 4a + 2b + 1 = 1. Giải được a = 1, b = −2; đỉnh (1 ; 0).']],
  sa:[['Giá trị lớn nhất của hàm số y = −x² + 6x − 5 bằng bao nhiêu?',4,'Đỉnh tại x = 3, y = −9 + 18 − 5 = 4.'],
      ['Độ cao của quả bóng là h(t) = −5t² + 20t + 1 (m). Độ cao lớn nhất của quả bóng là bao nhiêu mét?',21,'Đỉnh tại t = 2 s, h = −20 + 40 + 1 = 21 m.']]},
 {id:'t11-xs',t:'Xác suất của biến cố',g:'Toán 11',min:20,
  mc:[['Gieo một con xúc xắc cân đối. Xác suất xuất hiện mặt có số chấm chẵn là',['1/2','1/3','1/6','2/3'],0,'Có 3 mặt chẵn trên 6 mặt: 3/6 = 1/2.'],
      ['Gieo hai đồng xu cân đối. Xác suất cả hai đồng xu đều ngửa là',['1/4','1/2','3/4','1/3'],0,'Không gian mẫu có 4 kết quả, chỉ 1 kết quả NN.'],
      ['Hộp có 4 bi đỏ và 6 bi xanh. Lấy ngẫu nhiên 2 bi. Xác suất lấy được 2 bi đỏ là',['2/15','4/25','1/5','2/5'],0,'C(4, 2)/C(10, 2) = 6/45 = 2/15.'],
      ['A và B là hai biến cố xung khắc, P(A) = 0,3 và P(B) = 0,4. Khi đó P(A ∪ B) bằng',['0,7','0,12','0,58','0,1'],0,'Hai biến cố xung khắc: P(A ∪ B) = P(A) + P(B) = 0,7.']],
  tf:[['Gieo hai con xúc xắc cân đối.',[['Không gian mẫu có 36 phần tử.',true],['Xác suất tổng số chấm bằng 7 là 1/6.',true],['Xác suất hai mặt có số chấm giống nhau là 1/3.',false],['Xác suất tổng số chấm lớn hơn 10 là 1/12.',true]],'Tổng bằng 7 có 6 kết quả; hai mặt giống nhau có 6 kết quả (xác suất 1/6); tổng lớn hơn 10 có 3 kết quả.'],
      ['A và B là hai biến cố độc lập, P(A) = 0,5 và P(B) = 0,4.',[['P(AB) = 0,2.',true],['P(A ∪ B) = 0,9.',false],['Xác suất của biến cố đối của A bằng 0,5.',true],['Xác suất cả A và B đều không xảy ra bằng 0,3.',true]],'P(A ∪ B) = 0,5 + 0,4 − 0,2 = 0,7. Cả hai không xảy ra: 0,5 · 0,6 = 0,3.']],
  sa:[['Lớp có 20 bạn nam và 15 bạn nữ. Chọn ngẫu nhiên một bạn. Xác suất chọn được bạn nữ là bao nhiêu? (làm tròn đến hàng phần trăm)',0.43,'15/35 ≈ 0,43.'],
      ['Có bao nhiêu cách xếp 5 bạn thành một hàng ngang?',120,'5! = 120.']]},
 {id:'t12-dh',t:'Đạo hàm và khảo sát hàm số',g:'Toán 12',min:25,
  mc:[['Đạo hàm của hàm số y = x³ − 3x² + 2 là',['3x² − 6x','3x² − 6x + 2','x² − 6x','3x² − 3x'],0,'(x³)′ = 3x², (3x²)′ = 6x, đạo hàm của hằng số bằng 0.'],
      ['Hàm số y = x³ − 3x + 1 đạt cực đại tại',['x = −1','x = 1','x = 3','x = 0'],0,'y′ = 3x² − 3 đổi dấu từ dương sang âm khi qua x = −1.'],
      ['Hàm số y = −x³ + 3x² nghịch biến trên khoảng',['(0 ; 2)','(2 ; +∞)','(−∞ ; 2)','(−1 ; 3)'],1,'y′ = −3x(x − 2) < 0 khi x < 0 hoặc x > 2.'],
      ['Giá trị lớn nhất của hàm số y = x³ − 3x + 1 trên đoạn [0 ; 2] là',['3','1','−1','8'],0,'f(0) = 1, f(1) = −1, f(2) = 3.']],
  tf:[['Cho hàm số y = x⁴ − 2x² + 1.',[['y′ = 4x³ − 4x.',true],['Hàm số có ba điểm cực trị.',true],['Giá trị cực đại của hàm số bằng 0.',false],['Hàm số đồng biến trên khoảng (1 ; +∞).',true]],'y′ = 0 ⇔ x = 0 hoặc x = ±1. Cực đại tại x = 0 với giá trị 1; cực tiểu tại x = ±1 với giá trị 0.'],
      ['Cho hàm số f(x) = (2x + 1)/(x − 1).',[['Tập xác định của hàm số là ℝ ∖ {1}.',true],['f′(x) = −3/(x − 1)².',true],['Hàm số đồng biến trên từng khoảng xác định.',false],['Đồ thị có tiệm cận ngang y = 2.',true]],'f′(x) < 0 nên hàm số nghịch biến trên từng khoảng xác định.']],
  sa:[['Tổng giá trị cực đại và giá trị cực tiểu của hàm số y = x³ − 3x + 1 bằng bao nhiêu?',2,'Giá trị cực đại 3, giá trị cực tiểu −1.'],
      ['Hệ số góc của tiếp tuyến với đồ thị y = x³ − 3x + 1 tại điểm có hoành độ x = 2 bằng bao nhiêu?',9,'y′(2) = 3 · 4 − 3 = 9.']]},
 {id:'l10-nem',t:'Chuyển động ném',g:'Vật lý 10',min:20,note:'Lấy g = 10 m/s², bỏ qua sức cản không khí.',
  mc:[['Một vật được ném ngang từ độ cao 20 m. Thời gian vật rơi tới đất là',['2 s','4 s','1 s','√2 s'],0,'t = √(2h/g) = √(40/10) = 2 s.'],
      ['Vật được ném ngang với v₀ = 15 m/s từ độ cao 20 m. Tầm xa của vật là',['30 m','15 m','20 m','45 m'],0,'L = v₀t = 15 · 2 = 30 m.'],
      ['Ném xiên một vật từ mặt đất với tốc độ ban đầu không đổi. Góc ném cho tầm xa lớn nhất là',['45°','30°','60°','90°'],0,'L = v₀² sin 2α / g lớn nhất khi sin 2α = 1.'],
      ['Trong chuyển động ném ngang, thành phần vận tốc theo phương ngang',['không đổi','tăng đều','giảm đều','bằng 0'],0,'Theo phương ngang không có lực tác dụng nên vật chuyển động thẳng đều.']],
  tf:[['Một vật được ném xiên từ mặt đất với v₀ = 20 m/s, góc ném α = 30°.',[['Thành phần vận tốc theo phương ngang là 10√3 m/s.',true],['Thời gian bay là 2 s.',true],['Độ cao cực đại là 10 m.',false],['Tầm xa xấp xỉ 34,6 m.',true]],'vₓ = 20cos 30° = 10√3 m/s; v_y = 10 m/s; t = 2v_y/g = 2 s; H = v_y²/(2g) = 5 m; L = 10√3 · 2 ≈ 34,6 m.'],
      ['Cùng lúc ở cùng độ cao, vật A được thả rơi tự do, vật B được ném ngang.',[['Hai vật chạm đất cùng lúc.',true],['Vật B chạm đất với tốc độ lớn hơn vật A.',true],['Quỹ đạo của vật B là một đường thẳng.',false],['Gia tốc của hai vật bằng nhau.',true]],'Theo phương thẳng đứng hai vật chuyển động như nhau; quỹ đạo của vật B là một nhánh parabol.']],
  sa:[['Một vật được ném ngang từ độ cao 45 m với v₀ = 10 m/s. Tầm xa của vật là bao nhiêu mét?',30,'t = √(2 · 45/10) = 3 s; L = 10 · 3 = 30 m.'],
      ['Ném xiên một vật từ mặt đất với v₀ = 10 m/s, α = 45°. Tầm xa của vật là bao nhiêu mét?',10,'L = v₀² sin 90°/g = 100/10 = 10 m.']]}];
const LOCAL=()=>{ const l=store.get('sheet.local',[]); return Array.isArray(l)?l:[]; };
const S={sheets:BUILTIN.concat(LOCAL()),cur:null,ans:{},done:false,t0:0,db:null,user:null,uid:null,canEdit:false,sample:null,timer:0};
const L4='ABCD', LT='abcd';
/* Phiếu từ Soạn đề có thêm trường rich ở cuối mỗi câu (công thức, hình). Phiếu cũ không có rich thì in chữ như trước. */
const RICH=(sec,q)=>{ const r=q[sec==='mc'?4:3]; return r&&typeof r==='object'&&!Array.isArray(r)?r:null; };
const SAFE=u=>/^(data:image\/(png|jpeg|gif|webp);base64,|\/_blob\/|https:\/\/|blob:)/.test(String(u||''));
function RT(inl){ return (inl||[]).map(x=>{ if(!x) return ''; if(x.t==='br') return '<br>'; if(x.t==='math') return '<span class="m sh-m'+(x.display?' disp':'')+'" data-tex="'+esc(x.tex)+'"'+(x.display?' data-d="1"':'')+'>'+esc(x.tex)+'</span>';
  if(x.t!=='text') return ''; let h=esc(x.s); if(x.u) h='<u>'+h+'</u>'; if(x.i) h='<i>'+h+'</i>'; if(x.b) h='<b>'+h+'</b>'; return h; }).join(''); }
function FG(figs){ return (figs||[]).filter(f=>f&&SAFE(f.url)).map(f=>'<div class="shfig" style="text-align:'+(f.align==='left'||f.align==='right'?f.align:'center')+'"><img src="'+esc(f.url)+'" alt="Hình" style="width:'+Math.round(Math.max(0.1,Math.min(1,+f.width||0.5))*100)+'%"></div>').join(''); }
/* đề bài: chữ trong <p>, hình ngay sau đoạn đó */
const STEM=(sec,q)=>{ const r=RICH(sec,q); return r?RT(r.stem):esc(q[0]); };
const FIGS=(sec,q)=>{ const r=RICH(sec,q); return r?FG(r.figures):''; };
/** công thức trên phiếu: dùng bộ vẽ của Soạn đề (MathJax) nếu có, không có thì giữ mã LaTeX */
function typeset(root){ const ms=$$('.sh-m',root); if(!ms.length||!(window.DE&&DE.math&&DE.math.render)) return; const go=()=>ms.forEach(m=>{ try{ DE.math.render(m); }catch(e){} });
  if(DE.math.load) DE.math.load().then(go,()=>{}); else go(); }
const teacher=()=>S.canEdit||!S.db;
function srcBtn(sh){ return sh.src&&sh.src.app==='soande'&&sh.src.docId?'<button type="button" class="btn sm" data-srcdoc="'+esc(sh.src.docId)+'"'+(teacher()?'':' hidden')+'>Mở đề gốc</button>':''; }
async function openSrc(id){ store.set('soande.last',{id:id}); if(window.DE&&DE.openId){ const d=await DE.openId(id); if(!d){ toast('Đề gốc không có trên máy này (đề lưu trên máy của người soạn).'); return; } } location.hash='#soan-de'; }
function sheetHTML(sh){ let h='<div class="card shhead"><div class="row" style="justify-content:space-between;align-items:flex-start"><div><span class="tag">'+esc(sh.g||'')+'</span> '+srcBtn(sh)+'<h2 style="margin-top:6px">'+esc(sh.t)+'</h2><p class="hint">Thời gian gợi ý '+sh.min+' phút · '+sh.mc.length+' câu trắc nghiệm, '+sh.tf.length+' câu đúng/sai, '+sh.sa.length+' câu trả lời ngắn'+(sh.ai?' · Phiếu do AI soạn, giáo viên nên đọc lại':'')+'</p>'+(sh.note?'<p class="hint">'+esc(sh.note)+'</p>':'')+'</div><div class="row"><label class="lab" for="shName">Họ và tên</label><input type="text" id="shName" value="'+esc(store.get('sheet.name',''))+'" autocomplete="name"><span class="tag warm" id="shTime">00:00</span></div></div></div>';
  h+='<div class="card"><h3>Phần I. Câu trắc nghiệm nhiều phương án lựa chọn</h3><p class="hint">Mỗi câu chọn một phương án.</p>'+sh.mc.map((q,i)=>'<div class="q" data-q="mc'+i+'"><p><b>Câu '+(i+1)+'.</b> '+STEM('mc',q)+'</p>'+FIGS('mc',q)+'<div class="opts">'+q[1].map((o,j)=>{ const r=RICH('mc',q); return '<label class="opt"><input type="radio" name="mc'+i+'" value="'+j+'"><b>'+L4[j]+'.</b> <span>'+(r&&r.options?RT(r.options[j]):esc(o))+'</span></label>'; }).join('')+'</div><div class="fb"></div></div>').join('')+'</div>';
  h+='<div class="card"><h3>Phần II. Câu trắc nghiệm đúng sai</h3><p class="hint">Mỗi ý a), b), c), d) chọn Đúng hoặc Sai.</p>'+sh.tf.map((q,i)=>'<div class="q" data-q="tf'+i+'"><p><b>Câu '+(i+1)+'.</b> '+STEM('tf',q)+'</p>'+FIGS('tf',q)+'<table class="t tf"><tbody>'+q[1].map((it,j)=>'<tr><td>'+LT[j]+') '+(RICH('tf',q)&&RICH('tf',q).items?RT(RICH('tf',q).items[j]):esc(it[0]))+'</td><td><label><input type="radio" name="tf'+i+'_'+j+'" value="1"> Đúng</label></td><td><label><input type="radio" name="tf'+i+'_'+j+'" value="0"> Sai</label></td></tr>').join('')+'</tbody></table><div class="fb"></div></div>').join('')+'</div>';
  h+='<div class="card"><h3>Phần III. Câu trắc nghiệm trả lời ngắn</h3><p class="hint">Ghi đáp số; số thập phân dùng dấu phẩy.</p>'+sh.sa.map((q,i)=>'<div class="q" data-q="sa'+i+'"><p><b>Câu '+(i+1)+'.</b> '+STEM('sa',q)+'</p>'+FIGS('sa',q)+'<div class="row"><label class="lab" for="sa'+i+'">Đáp số</label><input type="text" inputmode="decimal" id="sa'+i+'" name="sa'+i+'" class="num"></div><div class="fb"></div></div>').join('')+'</div>';
  h+='<div class="card"><div class="row"><button class="btn pri" id="shSubmit">Nộp bài</button><button class="btn" id="shReset">Làm lại</button><span class="msg" id="shMsg" aria-live="polite"></span></div><div id="shScore"></div></div>'; return h; }
function open(id){ const sh=S.sheets.find(x=>x.id===id); if(!sh) return; S.cur=sh; S.done=false; S.t0=0; clearInterval(S.timer); $('#shBody').innerHTML=sheetHTML(sh); typeset($('#shBody')); $$('#shPick [data-sh]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sh===id)));
  const draft=store.get('sheet.draft.'+id,{}); Object.keys(draft).forEach(n=>{ const v=draft[n]; const r=$('#shBody [name="'+n+'"][value="'+v+'"]'); if(r) r.checked=true; else { const t=$('#shBody input[name="'+n+'"][type=text]'); if(t) t.value=v; } });
  $('#shBody').oninput=e=>{ if(S.done) return; if(!S.t0){ S.t0=Date.now(); S.timer=setInterval(tick,1000); } if(e.target.id==='shName'){ store.set('sheet.name',e.target.value); return; } const d=collect(); store.set('sheet.draft.'+id,d); };
  $('#shSubmit').addEventListener('click',submit); $('#shReset').addEventListener('click',()=>{ store.set('sheet.draft.'+id,{}); open(id); }); }
function tick(){ const s=Math.floor((Date.now()-S.t0)/1000); $('#shTime').textContent=String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'); }
function collect(){ const d={}; $$('#shBody input[type=radio]:checked').forEach(r=>{ d[r.name]=r.value; }); $$('#shBody .q input[type=text]').forEach(t=>{ if(t.value.trim()) d[t.name]=t.value.trim(); }); return d; }
function grade(sh,d){ let raw=0, max=0; const res={mc:[],tf:[],sa:[]};
  sh.mc.forEach((q,i)=>{ const ok=d['mc'+i]!==undefined&&+d['mc'+i]===q[2]; res.mc.push(ok); max+=0.25; if(ok) raw+=0.25; });
  sh.tf.forEach((q,i)=>{ let n=0; q[1].forEach((it,j)=>{ const v=d['tf'+i+'_'+j]; if(v!==undefined&&(v==='1')===it[1]) n++; }); res.tf.push(n); max+=1; raw+=[0,0.1,0.25,0.5,1][n]; });
  sh.sa.forEach((q,i)=>{ const v=numIn(d['sa'+i]||''); const ok=isFinite(v)&&Math.abs(v-q[1])<=Math.max(0.005,Math.abs(q[1])*1e-9); res.sa.push(ok); max+=0.5; if(ok) raw+=0.5; });
  return {res:res,raw:raw,max:max,score:Math.round(raw/max*100)/10}; }
async function submit(){ const sh=S.cur, d=collect(), unans=sh.mc.filter((q,i)=>d['mc'+i]===undefined).length+sh.tf.reduce((a,q,i)=>a+q[1].filter((it,j)=>d['tf'+i+'_'+j]===undefined).length,0)+sh.sa.filter((q,i)=>!d['sa'+i]).length;
  const btn=$('#shSubmit'); if(unans&&btn.dataset.sure!=='1'){ btn.dataset.sure='1'; btn.textContent='Vẫn nộp bài'; $('#shMsg').textContent='Còn '+unans+' ô chưa trả lời. Bấm lần nữa để nộp.'; return; }
  S.done=true; clearInterval(S.timer); const g=grade(sh,d); btn.disabled=true; btn.textContent='Đã nộp'; $('#shMsg').textContent='';
  $$('#shBody input').forEach(i=>{ if(i.id!=='shName') i.disabled=true; });
  sh.mc.forEach((q,i)=>{ const box=$('[data-q="mc'+i+'"]'), ok=g.res.mc[i]; $$('.opt',box).forEach((l,j)=>{ if(j===q[2]) l.classList.add('right'); else if(+d['mc'+i]===j) l.classList.add('wrong'); }); fb(box,ok,'Đáp án '+L4[q[2]]+'. '+q[3],q[0]+' Các phương án: '+q[1].map((o,j)=>L4[j]+'. '+o).join('; '),d['mc'+i]!==undefined?'Em chọn '+L4[+d['mc'+i]]+'. '+q[1][+d['mc'+i]]:'Em chưa chọn.',solHTML('mc',q,'Đáp án '+L4[q[2]]+'. ')); });
  sh.tf.forEach((q,i)=>{ const box=$('[data-q="tf'+i+'"]'); $$('tr',box).forEach((tr,j)=>{ const v=d['tf'+i+'_'+j]; tr.classList.add(v===undefined?'miss':((v==='1')===q[1][j][1]?'right':'wrong')); tr.cells[0].insertAdjacentHTML('beforeend',' <span class="tag '+(q[1][j][1]?'good':'bad')+'">'+(q[1][j][1]?'Đúng':'Sai')+'</span>'); });
    fb(box,g.res.tf[i]===4,'Đúng '+g.res.tf[i]+'/4 ý. '+q[2],q[0]+' '+q[1].map((it,j)=>LT[j]+') '+it[0]).join(' '),'Em chọn: '+q[1].map((it,j)=>{ const v=d['tf'+i+'_'+j]; return LT[j]+') '+(v===undefined?'bỏ trống':v==='1'?'Đúng':'Sai'); }).join(', '),solHTML('tf',q,'Đúng '+g.res.tf[i]+'/4 ý. ')); });
  sh.sa.forEach((q,i)=>{ const box=$('[data-q="sa'+i+'"]'); fb(box,g.res.sa[i],'Đáp số '+vn(q[1],4)+'. '+q[2],q[0],'Đáp số của em: '+(d['sa'+i]||'bỏ trống'),solHTML('sa',q,'Đáp số '+vn(q[1],4)+'. ')); });
  const wrong=g.res.mc.filter(x=>!x).length+g.res.tf.filter(x=>x<4).length+g.res.sa.filter(x=>!x).length;
  $('#shScore').innerHTML='<div class="score"><b>'+vn(g.score,1)+'</b><span>/ 10 điểm</span></div><p class="hint">Phần I: '+g.res.mc.filter(Boolean).length+'/'+sh.mc.length+' câu đúng · Phần II: '+g.res.tf.reduce((a,b)=>a+b,0)+'/'+(sh.tf.length*4)+' ý đúng · Phần III: '+g.res.sa.filter(Boolean).length+'/'+sh.sa.length+' câu đúng. Cách tính điểm theo cấu trúc đề thi từ năm 2025, quy về thang 10.'+(wrong?' Các câu chưa đúng có nút hỏi AI giải thích.':'')+'</p><p class="hint" id="shSent"></p>';
  store.set('sheet.draft.'+sh.id,{});
  if(S.db&&S.uid){ try{ const ref=S.db.collection('submissions').doc(S.uid); const snap=await ref.get(); const prev=snap.exists?(snap.data().results||{}):{}; prev[sh.id]={score:g.score,at:Date.now(),title:sh.t,secs:S.t0?Math.round((Date.now()-S.t0)/1000):0}; await ref.set({name:($('#shName').value||'').trim()||'Chưa ghi tên',results:prev,at:Date.now()}); $('#shSent').textContent='Đã gửi điểm cho giáo viên.'; }catch(e){ $('#shSent').textContent='Chưa gửi được điểm cho giáo viên; điểm vẫn hiện ở đây.'; } } }
function solHTML(sec,q,lead){ const r=RICH(sec,q); if(!r||!((r.sol&&r.sol.length)||(r.solFigures&&r.solFigures.length))) return null; return esc(lead)+RT(r.sol)+FG(r.solFigures); }
function fb(box,ok,text,qtext,mine,html){ const f=$('.fb',box); box.classList.add(ok?'ok':'no'); f.innerHTML='<span class="tag '+(ok?'good':'bad')+'">'+(ok?'Đúng':'Chưa đúng')+'</span> <span class="fbt">'+(html!=null?html:esc(text))+'</span>'+(ok?'':' <button class="btn sm" data-why>Hỏi AI vì sao sai</button>'); typeset(f); const w=$('[data-why]',f); if(w) w.addEventListener('click',()=>window.AI&&window.AI.explain(qtext,mine+'\n(Lời giải đúng theo phiếu: '+text+')')); }
function pick(){ $('#shPick').innerHTML=S.sheets.map(sh=>'<button type="button" class="simb" data-sh="'+esc(sh.id)+'" aria-pressed="'+(S.cur&&S.cur.id===sh.id)+'"><b>'+esc(sh.t)+'</b><span>'+esc(sh.g)+' · '+(sh.mc.length+sh.tf.length+sh.sa.length)+' câu · '+sh.min+' phút'+(sh.ai?' · do AI soạn':'')+'</span></button>').join(''); }
$('#v-phieu').addEventListener('click',e=>{ const b=e.target.closest('[data-srcdoc]'); if(b) openSrc(b.dataset.srcdoc); });
$('#shPick').addEventListener('click',e=>{ const b=e.target.closest('[data-sh]'); if(b){ store.set('sheet.cur',b.dataset.sh); open(b.dataset.sh); } });
/* ----- giáo viên: kết quả lớp và soạn phiếu bằng AI ----- */
function classView(){ if(!S.db) return; const tb=$('#shClass'); let tm=setTimeout(()=>{ tb.innerHTML='<tr><td class="hint">Chưa tải được kết quả.</td></tr>'; },10000);
  S.db.collection('submissions').onSnapshot(s=>{ clearTimeout(tm); const rows=[]; s.docs.forEach(d=>{ const v=d.data()||{}; Object.keys(v.results||{}).forEach(k=>{ const r=v.results[k]; rows.push([v.name||'Chưa ghi tên',r.title||k,r.score,r.at,r.secs,k]); }); }); rows.sort((a,b)=>b[3]-a[3]);
    tb.innerHTML=rows.length?'<thead><tr><th>Học sinh</th><th>Phiếu</th><th>Điểm</th><th>Thời gian làm</th><th>Nộp lúc</th><th></th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td><b>'+vn(r[2],1)+'</b></td><td>'+(r[4]?Math.floor(r[4]/60)+' phút '+r[4]%60+' giây':'—')+'</td><td>'+new Date(r[3]).toLocaleString('vi-VN')+'</td><td>'+(()=>{ const sh=S.sheets.find(x=>x.id===r[5]); return sh?srcBtn(sh):''; })()+'</td></tr>').join('')+'</tbody>':'<tbody><tr><td class="hint">Chưa có học sinh nộp bài. Khi học sinh mở trang này qua đường liên kết chia sẻ và nộp phiếu, điểm sẽ hiện ở đây.</td></tr></tbody>'; },()=>{ clearTimeout(tm); tb.innerHTML='<tbody><tr><td class="hint">Không đọc được kết quả.</td></tr></tbody>'; }); }
async function aiMake(){ const topic=$('#gnT').value.trim(), g=$('#gnG').value, msg=$('#gnMsg'); if(!topic){ msg.className='msg bad'; msg.textContent='Nhập chủ đề.'; return; } if(!S.sample){ msg.className='msg bad'; msg.textContent='AI chỉ chạy khi trang mở trên claude.ai.'; return; }
  $('#gnGo').disabled=true; msg.className='msg'; msg.textContent='AI đang soạn phiếu…';
  const prompt='Soạn một phiếu học tập '+g+' về chủ đề: "'+topic+'" theo chương trình GDPT 2018 và cấu trúc đề thi tốt nghiệp THPT từ năm 2025. Viết tiếng Việt, ký hiệu theo SGK Việt Nam (dấu phẩy thập phân, không dùng LaTeX, dùng ký tự Unicode như ², √, π, ≤). Mọi đáp án phải chính xác; tự kiểm tra lại từng câu.\n'
   +'Gồm 4 câu trắc nghiệm 4 phương án, 2 câu đúng/sai (mỗi câu 4 ý), 2 câu trả lời ngắn có đáp số là một số.\nChỉ trả về JSON theo mẫu: {"t":"tên phiếu","min":20,"mc":[["đề",["A","B","C","D"],chỉ_số_đúng_0_đến_3,"giải thích ngắn"]],"tf":[["đề dẫn",[["ý a",true],["ý b",false],["ý c",true],["ý d",false]],"giải thích"]],"sa":[["đề",đáp_số_dạng_số,"giải thích"]]}';
  try{ const r=await S.sample.json(prompt,{modelTier:'complex'}); if(!r||!Array.isArray(r.mc)||!Array.isArray(r.tf)||!Array.isArray(r.sa)) throw {message:'AI trả về phiếu không đúng định dạng.'};
    const sh={id:'ai-'+Date.now(),t:String(r.t||topic),g:g,min:+r.min||20,mc:r.mc.filter(q=>Array.isArray(q[1])&&q[1].length===4),tf:r.tf.filter(q=>Array.isArray(q[1])&&q[1].length===4),sa:r.sa.filter(q=>isFinite(+q[1])).map(q=>[q[0],+q[1],q[2]]),ai:true};
    if(S.db) await S.db.collection('sheets').doc(sh.id).set(Object.assign({at:Date.now()},JSON.parse(JSON.stringify(sh)))); else { S.sheets.push(sh); pick(); }
    msg.className='msg good'; msg.textContent='Đã thêm phiếu “'+sh.t+'”'+(S.db?' cho cả lớp.':' trên máy này.'); $('#gnT').value=''; setTimeout(()=>open(sh.id),400);
  }catch(e){ msg.className='msg bad'; msg.textContent='Chưa soạn được: '+(e&&e.message?e.message:'lỗi không rõ'); }
  $('#gnGo').disabled=false; }
$('#gnGo').addEventListener('click',aiMake);
/* Soạn đề (de_publish) thêm phiếu khi không có quyền db (mở ngoài claude.ai): lưu trên máy này */
window.SHEET={ add:sh=>{ const l=LOCAL().filter(x=>x.id!==sh.id); l.push(sh); store.set('sheet.local',l); if(!S.db){ S.sheets=BUILTIN.concat(l); pick(); if(S.cur&&S.cur.id===sh.id) open(sh.id); } },
  open:id=>open(id), list:()=>S.sheets.slice() };
let init=false;
ONSHOW.phieu=async()=>{ if(!S.cur){ pick(); open(store.get('sheet.cur',BUILTIN[0].id)); if(!S.cur) open(BUILTIN[0].id); } if(init) return; init=true;
  const [db,user,sample]=await Promise.all([cap('db'),cap('user'),cap('sample')]); S.db=db; S.user=user; S.sample=sample;
  if(user){ try{ S.uid=await user.id(); S.canEdit=await user.canEdit(); }catch(e){} }
  $('#shTeach').hidden=!(S.canEdit||!db); $$('#v-phieu [data-srcdoc]').forEach(b=>{ b.hidden=!teacher(); }); $('#gnBox').hidden=false; $('#shClassBox').hidden=!(db&&S.canEdit);
  if(db){ db.collection('sheets').orderBy('at','desc').onSnapshot(s=>{ const extra=s.docs.map(d=>Object.assign({},d.data(),{id:d.id})); S.sheets=BUILTIN.concat(extra); pick(); },()=>{}); if(S.canEdit) classView(); } };
})();
