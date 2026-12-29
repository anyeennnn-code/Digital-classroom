/* ===== Mô phỏng viết mới – khung chung (giai đoạn 6 của kế hoạch tách hai phân hệ; đặc tả “Mô tả phân hệ Mô phỏng”, mục 5) =====
   window.MPS2: đăng ký mô phỏng (reg), mở một mục trong #mpHost (open), đóng (close).
   Màn mô phỏng 9 vùng: 1 câu hỏi hiện tượng + YCCĐ · 2 sân khấu (vĩ mô | vi mô / biểu diễn thứ hai) · 3 thanh thời gian · 4 bảng điều khiển
   · 5 số đo, đồ thị, bảng · 6 thẻ mô hình · 7 câu giải thích, cảnh báo quan niệm sai · 8 Nhận định – Bằng chứng – Lập luận · 9 giả thiết, tem tỉ lệ.
   Ba màn Quan sát → Giải thích → Vận dụng (mục không có apply thì chỉ hai màn đầu); hai chế độ Khám phá tự do / Dự đoán trước; mức lớp; bốn cấp biểu diễn (vĩ mô, vi mô, kí hiệu, đồ thị);
   ba kiểu thời gian (cont liên tục, stage theo giai đoạn có tên, gen theo thế hệ / số lần lặp).
   Không gọi db, không có thành phần giáo viên; khi PHS_FLAGS.mophong_casio / mophong_toanpad tắt không có nút, khung, lời gọi nào sang hai phân hệ đó.
   Một quy tắc làm tròn: mọi số hiện ra (bảng, thẻ, câu giải thích) đi qua fq(sim, khóa, giá trị) theo q[khóa].dec.

   Hợp đồng một mô phỏng (reg):
   { id (trùng id trong MP_CAT), q: câu hỏi hiện tượng, yc:{c, y:[…]}, levels:[{k,l,thcs}], time:'cont'|'stage'|'gen', stages?:[tên…],
     params:[{k,l,u,min,max,step,def,dec} | {k,l,opts:[[giá trị,nhãn]],def}], q:{khóa:{l,u,dec}} (gọi là qty),
     model:{init(p,seed), step(st,p,dt), derived(st,p) → {valid, why, …số}, done?(st,p)}, tscale (giây mô hình mỗi giây thực ở ×1), batch? (gen),
     views:{macro(c,W,H,st,p,d,ctx), second(c,W,H,st,p,d,ctx), secondName}, card(p,d,lv) → html, graph(st,p,recs,lv) → tham số drawChart,
     rec:{cols:[khóa…], row?(st,p,d)}, sweep?:{k, vals:[…], l}, explain(st,p,d,lv,ctx) → [{t, warn?, ext? (nhãn Mở rộng)}], poe:[{q, opts:[[k,nhãn]], ans, why, mis, khi?(p)}],
     q2(p): câu hỏi khác cho lựa chọn này (không có thì dùng q), rec.bo: khóa tham số chia bảng (đổi giá trị thì hiện bảng riêng), qty[k].hide(p): ô không dùng ở lựa chọn này, params[].cu: giá trị cho bài đã lưu khi chưa có thông số,
     apply:{t, table?:{cols:[…], rows:[[…]]}, q, opts:[[k,nhãn]], ans, why}, limits:[…], scale?(p) → chuỗi, casio?, toanpad?,
     tpKhi?(p): chỉ có nút Xem đồ thị khi đúng, link?:{l, ok?() → phân hệ đích có trên trang, when(p) → có hiện nút không (theo tham số; đổi tham số thì cập nhật), go(p)} – nút xanh lá mở sang phân hệ khác (vd. Cấu trúc phân tử) } */
(function(){
const REG={}, T=(s,v)=>I18N.t(s,v);
const FL=()=>window.PHS_FLAGS||{};
let S=null, host=null, raf=0, last=0, ro=null;

/* ---- định dạng số: một quy tắc cho mọi vùng ----
   num: như vn của trang, thêm hai điều chỉ dùng trong Mô phỏng (L13, L15): từ 10 000 trở lên tách nhóm ba chữ số bằng dấu cách hẹp,
   dấu thập phân theo ngôn ngữ (tiếng Anh: dấu chấm). Các tệp sims_*, kit, ve_mp, lien_ket lấy hàm này qua MPS2.vn. */
const HEP='\u202f', EN=()=>I18N.lang()==='en';
function num(v,d){ const s=vn(v,d), m=/^(−?)(\d+)(?:,(\d+))?$/.exec(s); if(!m) return s; return m[1]+(m[2].length>4?m[2].replace(/\B(?=(\d{3})+$)/g,HEP):m[2])+(m[3]?(EN()?'.':',')+m[3]:''); }
/* các ô số trong một cột viết cùng số chữ số thập phân; ô chữ, ô “—” giữ nguyên */
const LASO=/^(−?)(\d[\d\u202f ]*?)(?:[.,](\d+))?$/;
function deu(rows){ const R=rows.map(r=>r.map(String)), n=Math.max(0,...R.map(r=>r.length));
  for(let j=0;j<n;j++){ const M=R.map(r=>LASO.exec(r[j]||'')), mx=Math.max(0,...M.map(m=>m&&m[3]?m[3].length:0)); if(mx) M.forEach((m,i)=>{ if(m) R[i][j]=m[1]+m[2]+(EN()?'.':',')+(m[3]||'').padEnd(mx,'0'); }); }
  return R; }
function fq(sim,k,v){ const q=(sim.qty||{})[k]||{}; if(typeof v==='string') return T(v); if(v==null||!isFinite(v)) return '—'; return num(v,q.dec!=null?q.dec:2)+(q.u?(q.u==='°'?'°':' '+T(q.u)):''); }
function fnum(sim,k,v){ const q=(sim.qty||{})[k]||{}; if(typeof v==='string') return T(v); return v==null||!isFinite(v)?'—':num(v,q.dec!=null?q.dec:2); }
const ql=(sim,k)=>{ const q=(sim.qty||{})[k]||(sim.params||[]).find(x=>x.k===k)||{}; /* cột là thông số thì lấy tên ở bảng điều khiển */ return T(q.l||k)+(q.u?' ('+T(q.u)+')':''); };

function reg(sim){ REG[sim.id]=sim; }
/* bài con cho một lớp (tach_lop.js): lấy mọi thứ của bài gốc g, trường nào có trong o thì thay (null: bỏ). o.bo: thông số khóa; o.params: sửa thông số có sẵn; o.them: thông số mới */
function con(g,o){ const P=g.params.map(x=>o.bo&&o.bo[x.k]!=null?Object.assign({},x,{def:o.bo[x.k],khoa:true}):Object.assign({},x,o.params&&o.params[x.k])); (o.them||[]).forEach(x=>{ const i=x.sau?P.findIndex(y=>y.k===x.sau):-1; P.splice(i<0?P.length:i+1,0,x); }); /* sau: đặt ngay sau thông số nào */
  const s=Object.assign({},g,o,{params:P,goc0:g,views:Object.assign({},g.views,o.views),model:Object.assign({},g.model,o.model),qty:Object.assign({},g.qty,o.qty)}); delete s.yc; reg(s); return s; }
const has=id=>!!REG[id];

/* ---- trạng thái mặc định khi mở ---- */
function fresh(sim,cfg){ cfg=cfg||{}; const p={}; sim.params.forEach(x=>{ p[x.k]=x.khoa?x.def:cfg.p&&cfg.p[x.k]!=null?cfg.p[x.k]:cfg.p&&x.cu!=null?x.cu:x.def; if(x.doc) p[x.k]=x.doc(p[x.k]); }); /* x.cu: giá trị của bài lưu trước khi có thông số này */
  const seed=cfg.seed||((Date.now()%100000)+1), lv=sim.levels.some(l=>l.k===cfg.lv)?cfg.lv:sim.levels[sim.levels.length-1].k;
  const rep=Object.assign({macro:true,second:false,sym:false,graph:true},sim.rep0,cfg.rep); if(!sim.views.second){ rep.second=false; rep.macro=true; } /* bài lớp dưới có thể không có hình thứ hai */
  return { sim:sim, p:p, seed:seed, st:sim.model.init(p,seed), recs:(cfg.recs||[]).filter(r=>!sim.goc0||!sim.rec||sim.rec.cols.some(k=>r[k]!=null)) /* bài tách theo lớp đổi cột bảng ghi: bỏ hàng cũ không còn cột nào */, kept:[], screen:cfg.screen==='app'&&!sim.apply?'obs':cfg.screen||'obs', mode:cfg.mode||'free',
    pred:null, revealed:false, ran:false, lv:lv, rep:rep, run:false, speed:1, ans:null }; }
const LV=()=>S.sim.levels.find(l=>l.k===S.lv)||S.sim.levels[0];

/* ---- dựng khung ---- */
function prep(sim,it){ if(!sim.yc){ const y=window.MOPHONG&&MOPHONG.ycOf?MOPHONG.ycOf(it):null; sim.yc=y?{c:y.c||'',y:(y.y||[]).filter(Boolean),k:y.k,gan:y.gan}:{c:'',y:[]}; }
  if(!sim.levels) sim.levels=[{k:'L',l:window.MOPHONG?MOPHONG.lop(it):''}];
  if(!sim.rec) sim.rec={cols:sim.show||[]}; if(!sim.qty) sim.qty={}; if(!sim.time) sim.time='none'; if(!sim.limits) sim.limits=[]; if(!sim.explain) sim.explain=()=>[]; }
function open(it,cfg){ const sim=REG[it.id]; if(!sim) return false; host=$('#mpHost'); if(!host) return false; prep(sim,it);
  stop(); if(S&&window.CALC_TASKUI&&CALC_TASKUI.cur&&CALC_TASKUI.cur.from==='mo-phong') CALC_TASKUI.close(); S=fresh(sim,cfg); S.it=it; store.set('mophong.last',{id:it.id}); store.set('mophong.cur',it.s);
  host.innerHTML=layout(); wire(); renderAll(); return true; }
function close(){ stop(); if(ro){ ro.disconnect(); ro=null; } if(S&&host&&host.querySelector('.mp2')) host.innerHTML=''; S=null; }
function stop(){ if(raf) cancelAnimationFrame(raf); raf=0; if(S) S.run=false; }

function layout(){ const sim=S.sim, it=S.it;
  const scr=[['obs','Quan sát'],['exp','Giải thích']].concat(sim.apply?[['app','Vận dụng']]:[]), /* L03: mục chưa có tình huống vận dụng thì không có nút */
    md=[['free','Khám phá tự do'],['pred','Dự đoán trước']];
  const reps=[['macro','Hiện tượng (vĩ mô)']].concat(sim.views.second?[['second',sim.views.secondName||'Vi mô']]:[],sim.card?[['sym','Kí hiệu']]:[],sim.graph?[['graph','Đồ thị']]:[]);
  return '<div class="mp2" id="mp2">'
  +'<aside class="mp2-lib"><input type="search" id="mp2Q" placeholder="'+esc(T('Tìm mô phỏng…'))+'" aria-label="'+esc(T('Tìm mô phỏng…'))+'"><div id="mp2Lib"></div></aside>'
  +'<div class="mp2-main">'
   +'<div class="mp2-head"><h2 id="mp2Title">'+esc(T(window.MOPHONG?MOPHONG.title(it):it.n))+'</h2><span class="mpbadges">'+(it.fit==='mo_rong'?'<span class="mpb ext">'+esc(T('Mở rộng'))+'</span>':'')+'</span>'
    +'<span class="mp2-sp"></span><button type="button" class="btn" id="mp2Save">'+esc(T('Lưu cấu hình'))+'</button>'
    +(sim.link&&(sim.link.ok?sim.link.ok():sim.link.when(S.p))?'<button type="button" class="btn go" id="mp2Link"'+(sim.link.when(S.p)?'':' hidden')+'>'+esc(T(sim.link.l))+'</button>':'')   // mở sang phân hệ khác (vd. Cấu trúc phân tử), chỉ khi phân hệ đó có trên trang
    +(window.NOTEMATH?'<button type="button" class="btn go" id="mp2NM">'+esc(T('Chụp vào NoteMath'))+'</button>':'')
    +'</div>'
   +'<div class="mp2-bar">'
    +'<div class="seg mp2-scr" id="mp2Scr" aria-label="'+esc(T('Màn'))+'">'+scr.map((x,i)=>'<button type="button" data-k="'+x[0]+'" aria-selected="false"><b>'+(i+1)+'</b> '+esc(T(x[1]))+'</button>').join('')+'</div>'
    +'<div class="seg" id="mp2Mode" aria-label="'+esc(T('Chế độ'))+'">'+md.map(x=>'<button type="button" data-k="'+x[0]+'" aria-selected="false">'+esc(T(x[1]))+'</button>').join('')+'</div>'
    +(sim.levels.length>1?'<label class="mp2-lv">'+esc(T('Mức'))+' <select id="mp2Lv">'+sim.levels.map(l=>'<option value="'+l.k+'">'+esc(T(l.l))+'</option>').join('')+'</select></label>':'<span class="mp2-lv1">'+esc(T(sim.levels[0].l))+'</span>')
    +'<div class="mp2-reps" id="mp2Reps" role="group" aria-label="'+esc(T('Cấp biểu diễn'))+'">'+reps.map(x=>'<button type="button" class="chipb" data-k="'+x[0]+'" aria-pressed="false">'+esc(T(x[1]))+'</button>').join('')+'</div>'
   +'</div>'
   +'<div class="mp2-grid">'
    +'<section class="z z1" id="mpZ1"></section>'
    +'<section class="z z2" id="mpZ2"><div class="mp2-stage"><div class="mp2-cv mp2-macro"><canvas id="mpCvA" aria-label="'+esc(T('Sân khấu vĩ mô'))+'"></canvas></div><div class="mp2-cv mp2-second"><span class="mp2-lens">'+esc(T(sim.views.secondName||'Vi mô'))+'</span><canvas id="mpCvB"></canvas></div></div><div class="mp2-scale" id="mpScale"></div></section>'
    +'<section class="z z3" id="mpZ3"></section>'
    +'<section class="z z4" id="mpZ4"></section>'
    +'<section class="z z5" id="mpZ5"><div id="mpZ5c"></div><div id="mpTask" hidden></div></section>'
    +'<section class="z z6" id="mpZ6"></section>'
    +'<section class="z z7" id="mpZ7" aria-live="polite"></section>'
    +'<section class="z z9" id="mpZ9"></section>'
   +'</div></div></div>'; }

/* ---- gắn sự kiện ---- */
function wire(){ const R=$('#mp2');
  const q=$('#mp2Q'); q.oninput=()=>lib(); lib();
  $$('#mp2Scr button').forEach(b=>b.onclick=()=>{ setScreen(b.dataset.k); });
  $$('#mp2Mode button').forEach(b=>b.onclick=()=>setMode(b.dataset.k));
  const lv=$('#mp2Lv'); if(lv){ lv.value=S.lv; lv.onchange=()=>{ S.lv=lv.value; renderAll(); }; }
  $$('#mp2Reps button').forEach(b=>b.onclick=()=>{ const k=b.dataset.k; S.rep[k]=!S.rep[k]; if(!S.rep.macro&&!S.rep.second) S.rep.macro=true; renderAll(); });
  $('#mp2Save').onclick=PHS.guard('mophonghientuong',save,'lưu cấu hình');
  const lk=$('#mp2Link'); if(lk) lk.onclick=PHS.guard('mophonghientuong',()=>S.sim.link.go(S.p),'mở sang phân hệ khác');
  const nm=$('#mp2NM'); if(nm) nm.onclick=PHS.guard('mophonghientuong',toNM,'chụp vào NoteMath');
  ro=new ResizeObserver(()=>{ draw(); const g=$('#mpGraph'); if(g&&g.clientWidth&&g.clientWidth!==gw) graph(); }); [$('#mpCvA'),$('#mpCvB'),$('#mpZ5c')].forEach(c=>ro.observe(c.id==='mpZ5c'?c:c.parentNode)); }
/* L04: sang Dự đoán trước thì cất các lần ghi cũ để học sinh khảo sát lại từ đầu; về Khám phá tự do thì trả lại */
function setMode(k){ if(!S||k===S.mode) return; stop();
  if(k==='pred'){ S.kept=S.recs; S.recs=[]; if(S.kept.length) toast(T('Đã cất {n} lần ghi. Trở về Khám phá tự do để xem lại.',{n:S.kept.length})); }
  else { S.recs=S.kept.concat(S.recs); S.kept=[]; }
  S.mode=k; S.pred=null; S.revealed=false; S.ran=false; renderAll(); }
function setScreen(k){ if(k==='app'&&!S.sim.apply) k='obs'; S.screen=k; if(k==='exp'){ S.rep.second=!!S.sim.views.second; S.rep.sym=true; } if(k==='obs'){ S.rep.sym=false; } renderAll(); }

/* ---- cột danh mục: dùng chung cách vẽ của mp.js ---- */
function lib(){ const box=$('#mp2Lib'); if(!box||!window.MOPHONG) return; MOPHONG.renderLib(box,($('#mp2Q').value||'').trim().toLowerCase(),{v2:S&&S.it.id}); }

/* L01, L05: thay nội dung một vùng mà giữ nguyên các phần tử cùng loại, nên nút đang bấm và tiêu điểm bàn phím không mất khi mô phỏng chạy */
function patch(el,h){ if(el.__h===h) return; el.__h=h; const t=document.createElement('template'); t.innerHTML=h; dong(el,t.content); }
const khac=(a,b)=>a.nodeType!==b.nodeType||a.nodeName!==b.nodeName||(a.nodeType===1&&(a.id!==b.id||a.dataset.k!==b.dataset.k));
function dong(a,b){ const A=[...a.childNodes], B=[...b.childNodes];
  B.forEach((n,i)=>{ const o=A[i]; if(!o){ a.appendChild(n); return; } if(khac(o,n)){ a.replaceChild(n,o); return; }
    if(o.nodeType!==1){ if(o.nodeValue!==n.nodeValue) o.nodeValue=n.nodeValue; return; }
    if(o.nodeName==='CANVAS') return; /* cỡ và nét vẽ do drawChart đặt */
    [...o.attributes].forEach(x=>{ if(!n.hasAttribute(x.name)) o.removeAttribute(x.name); }); [...n.attributes].forEach(x=>{ if(o.getAttribute(x.name)!==x.value) o.setAttribute(x.name,x.value); });
    if(o.nodeName==='INPUT') o.checked=n.hasAttribute('checked');
    dong(o,n); });
  A.slice(B.length).forEach(o=>o.remove()); }

/* bảng ghi theo lựa chọn đang mở (rec.bo), cột không dùng thì bỏ */
const BO=()=>{ const k=S.sim.rec.bo; return k&&S.sim.params.find(x=>x.k===k); };
const thuoc=r=>{ const b=BO(); return !b||String(r.$b!=null?r.$b:b.cu)===String(S.p[b.k]); };
const RC=()=>S.recs.filter(thuoc);
const cot=(sim,L)=>L.filter(k=>{ const q=sim.qty[k]; return !(q&&q.hide&&q.hide(S.p)); });
const PO=sim=>{ const L=sim.poe||[]; return L.find(x=>x.khi&&x.khi(S.p))||L.find(x=>!x.khi)||L[0]; };

/* ---- vẽ lại mọi vùng ---- */
function D(){ try{ return S.sim.model.derived(S.st,S.p)||{valid:false}; }catch(e){ PHS.err('mophonghientuong',e,'derived '+S.sim.id); return {valid:false,why:'Mô hình gặp lỗi.'}; } }
function renderAll(){ if(!S) return; const sim=S.sim, R=$('#mp2'); if(!R) return;
  $$('#mp2Scr button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.k===S.screen)));
  $$('#mp2Mode button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.k===S.mode)));
  $$('#mp2Reps button').forEach(b=>{ b.setAttribute('aria-pressed',String(!!S.rep[b.dataset.k])); if(b.dataset.k==='graph') b.hidden=!!LV().thcs; }); /* L12: mức định tính không có đồ thị */
  R.dataset.screen=S.screen; R.dataset.second=S.rep.second?'1':'0'; R.dataset.macro=S.rep.macro?'1':'0'; R.dataset.thcs=LV().thcs?'1':'0'; if(sim.goc0&&LV().thcs) R.dataset.dt='1'; if(sim.goc0) R.dataset.lop='1';
  z1(); z3(); z4(); z5(); z6(); z7(); z9(); draw(); }
function locked(){ return S.mode==='pred'&&!S.pred; }

/* chữ có gạch ngang trên (trung bình của bình phương tốc độ): dấu ghép U+0305 đổi thành gạch CSS */
const gach=h=>h.replace(/(?:[^<>&\u0305]\u0305)+/g,m=>'<span style="text-decoration:overline">'+m.replace(/\u0305/g,'')+'</span>');
function z1(){ const sim=S.sim, el=$('#mpZ1');
  if(S.screen==='app'&&sim.apply){ const a=sim.apply; el.innerHTML='<p class="mp2-q">'+esc(T('Vận dụng'))+': '+esc(T(a.t))+'</p>'; return; }
  /* L16: mỗi ý một dòng, câu trong chương trình đã có ngoặc kép thì không bọc thêm; L11: bấm tiêu đề để thu gọn, màn hẹp mở bài thì thu gọn sẵn */
  const y1=y=>{ const t=T(y); return /[“”]/.test(t)||/^[^:]{2,20}: /.test(t)?t:'“'+t.replace(/\.$/,'')+'”.'; };
  const km=sim.yc.k&&sim.levels.length>1?sim.yc.k.filter(k=>k[0]===LV().l).map(k=>['',k[1]]):[]; /* bài có ô Mức: chỉ hiện câu của lớp đang chọn */
  const yk=sim.yc.k&&(km.length?km:sim.yc.k).map(k=>'<li>'+(k[0]?'<b>'+esc(T(k[0]))+'</b> ':'')+'“'+gach(esc(T(k[1]).replace(/([^.])\.$/,'$1')))+'”.</li>').join('');
  const c=sim.yc.c?T(km.length?LV().l+' – '+sim.yc.c.split(' – ').pop():sim.yc.c).replace(/ \(([^()]+)\)$/,(m,a)=>' · '+a.charAt(0).toUpperCase()+a.slice(1)):'';
  el.innerHTML='<p class="mp2-q">'+esc(T(sim.q2&&sim.q2(S.p)||sim.q))+'</p>'+(sim.yc.y.length?'<details class="mp2-yc"'+(YCM()?' open':'')+'><summary><b>'+esc(T('Yêu cầu cần đạt'))+'</b>'+(c?' · '+esc(c):'')+'</summary>'+(sim.yc.gan?'<p class="hint">'+esc(T('Bài mở rộng. Nội dung gần nhất trong chương trình:'))+'</p>':'')+'<ul>'+(yk||sim.yc.y.map(y=>'<li>'+gach(esc(y1(y)))+'</li>').join(''))+'</ul></details>':'');
  const dt=$('details',el); if(dt) dt.addEventListener('toggle',()=>{ if(S) S.yc=dt.open; }); }
const YCM=()=>S.yc!=null?S.yc:innerWidth>900;

function z3(){ const sim=S.sim, el=$('#mpZ3'), lk=locked(), dis=lk?' disabled':''; el.hidden=sim.time==='none'; if(el.hidden){ patch(el,''); return; }
  const tl=sim.time==='gen'?T('Lần {n}',{n:S.st.n||0}):sim.time==='stage'?esc(T((sim.stages||[])[S.st.stage|0]||'')):'t = '+num(S.st.t||0,sim.tunit?1:2)+' '+(sim.tunit?T(sim.tunit):'s');
  const sp=[[0.25,'×¼'],[1,'×1'],[2,'×2']];
  patch(el,'<div class="mp2-time"><button type="button" class="btn pri" id="mpRun"'+dis+'>'+esc(T(S.run?'Dừng':'Chạy'))+'</button><button type="button" class="btn" id="mpStep"'+dis+'>'+esc(T(sim.time==='gen'?'Thêm một lượt':sim.time==='stage'?'Giai đoạn tiếp':'Bước'))+'</button><button type="button" class="btn" id="mpReset">'+esc(T('Đặt lại'))+'</button>'
   +'<div class="seg mp2-sp" id="mpSpeed">'+sp.map(x=>'<button type="button" data-k="'+x[0]+'" aria-selected="'+(S.speed===x[0])+'">'+x[1]+'</button>').join('')+'</div>'
   +'<span class="mp2-clock" id="mpClock">'+tl+'</span><span class="mp2-stamp" id="mpStamp">'+esc(stamp())+'</span></div>'
   +(sim.time==='stage'?'<ol class="mp2-stages" id="mpStages">'+(sim.stages||[]).map((x,i)=>'<li'+(i===(S.st.stage|0)?' aria-current="step"':i<(S.st.stage|0)?' class="done"':'')+'>'+esc(T(x))+'</li>').join('')+'</ol>':''));
  $('#mpRun').onclick=()=>{ if(S.run) stop(); else { if(sim.model.done&&sim.model.done(S.st,S.p)) reset(); S.run=true; S.ran=true; last=0; raf=requestAnimationFrame(tick); } z3(); z7(); };
  $('#mpStep').onclick=()=>{ if(sim.time==='stage'){ nextStage(); return; } stepOnce(sim.time==='gen'?1:(sim.stepDt||0.05)); };
  $('#mpReset').onclick=()=>{ reset(); renderAll(); };
  $$('#mpSpeed button').forEach(b=>b.onclick=()=>{ S.speed=+b.dataset.k; z3(); }); }
function stamp(){ const sim=S.sim; if(sim.dongho) return T(sim.dongho); if(sim.time==='stage') return T('Giai đoạn {i}/{n}',{i:Math.min((S.st.stage|0)+1,(sim.stages||[]).length),n:(sim.stages||[]).length}); if(sim.time==='gen') return T('Mỗi lượt: {n} lần',{n:batch()}); const k=(sim.tscale||1)*S.speed; if(sim.tunit) return T('1 giây ứng với {n} {u}',{n:num(k,k<1?2:k<10?1:0),u:T(sim.tunit)}); if(Math.abs(k-1)<1e-9) return T('Thời gian như thực tế'); return k<1?T('Chậm {n} lần so với thực tế',{n:num(1/k,k<0.1?0:1)}):T('Nhanh {n} lần so với thực tế',{n:num(k,k>10?0:1)}); }
/* theo giai đoạn: chạy mô hình tới khi sang giai đoạn kế tiếp (hoặc kết thúc) */
function nextStage(){ const sim=S.sim, st=S.st, s0=st.stage|0; stop(); S.ran=true; let n=0; while((st.stage|0)===s0&&!(sim.model.done&&sim.model.done(st,S.p))&&n<100000){ sim.model.step(st,S.p,0.01); n++; } after(); }
function batch(){ return S.p.batch||S.sim.batch||1; }
function reset(){ stop(); S.st=S.sim.model.init(S.p,S.seed); }
function stepOnce(dt){ const sim=S.sim; S.ran=true; if(sim.time==='gen'){ for(let i=0;i<batch();i++) sim.model.step(S.st,S.p,1); } else { const n=Math.max(1,Math.ceil(dt/0.01)); for(let i=0;i<n;i++) sim.model.step(S.st,S.p,dt/n); } after(); }
function tick(t){ if(!S||!S.run) return; const dt=last?Math.min(0.05,(t-last)/1000):0; last=t; const sim=S.sim;
  if(sim.time==='gen'){ S.acc=(S.acc||0)+dt*S.speed*(sim.rate||6); while(S.acc>=1){ S.acc-=1; for(let i=0;i<batch();i++) sim.model.step(S.st,S.p,1); } }
  else { const sdt=dt*S.speed*(sim.tscale||1), n=Math.max(1,Math.ceil(sdt/0.004)); for(let i=0;i<n;i++) sim.model.step(S.st,S.p,sdt/n); }
  if(sim.model.done&&sim.model.done(S.st,S.p)){ S.run=false; after(); z3(); return; }
  after(true); raf=requestAnimationFrame(tick); }
let lt=0;
function after(light){ draw(); const now=performance.now(); if(light&&now-lt<200&&!(S.sim.time==='stage'&&(S.st.stage|0)!==S.lastStage)){ const c=$('#mpClock'); if(c) c.textContent=clock(); return; } S.lastStage=S.st.stage|0; lt=now; z3(); z5(); z6(); z7(); }
function clock(){ const sim=S.sim; return sim.time==='gen'?T('Lần {n}',{n:S.st.n||0}):sim.time==='stage'?T((sim.stages||[])[S.st.stage|0]||''):'t = '+num(S.st.t||0,sim.tunit?1:2)+' '+(sim.tunit?T(sim.tunit):'s'); }

function z4(){ const sim=S.sim, el=$('#mpZ4'), lk=locked(); let h='<h3>'+esc(T('Bảng điều khiển'))+'</h3>';
  if(S.mode==='pred'){ const po=PO(sim);
    if(po){ h+='<div class="mp2-pred"><p><b>'+esc(T('Dự đoán trước'))+':</b> '+esc(T(po.q))+'</p>'+po.opts.map(o=>'<label class="mp2-opt"><input type="radio" name="mpPred" value="'+o[0]+'"'+(S.pred===o[0]?' checked':'')+(S.pred?' disabled':'')+'> '+esc(T(o[1]))+'</label>').join('')
      +(S.pred?'':'<p class="hint">'+esc(T('Chọn một dự đoán để mở khóa bảng điều khiển.'))+'</p>')+'</div>'; } }
  h+='<div class="mp2-params'+(lk?' lock':'')+'">'+sim.params.filter(x=>!x.khoa&&(!x.hide||!x.hide(S.p))).map(x=>{ const v=S.p[x.k];
    if(x.text) return '<label class="mp2-par"><span>'+esc(T(x.l))+'</span><input type="text" data-k="'+x.k+'" value="'+esc(String(v))+'"'+(lk?' disabled':'')+' inputmode="decimal">'+(x.hint?'<small>'+esc(T(x.hint))+'</small>':'')+'</label>';
    if(x.opts) return '<label class="mp2-par"><span>'+esc(T(x.l))+'</span><select data-k="'+x.k+'"'+(lk?' disabled':'')+'>'+x.opts.map(o=>'<option value="'+o[0]+'"'+(String(o[0])===String(v)?' selected':'')+'>'+esc(T(o[1]))+'</option>').join('')+'</select></label>';
    return '<label class="mp2-par"><span>'+esc(T(x.l))+' <b data-v="'+x.k+'">'+num(v,x.dec||0)+(x.u?(x.u==='°'?'°':' '+T(x.u)):'')+'</b></span><input type="range" data-k="'+x.k+'" min="'+x.min+'" max="'+x.max+'" step="'+x.step+'" value="'+v+'"'+(lk?' disabled':'')+'><small>'+num(x.min,x.dec||0)+' · '+esc(T('mặc định'))+' '+num(x.def,x.dec||0)+' · '+num(x.max,x.dec||0)+'</small></label>'; }).join('')+'</div>';
  const cu=el.contains(document.activeElement)?$$('.mp2-par',el).indexOf(document.activeElement.closest('.mp2-par')):-1;
  el.innerHTML=h;
  if(cu>=0) setTimeout(()=>{ const q=$$('.mp2-par',el)[cu], f=q&&$$('button,select,input',q).find(z=>z.offsetParent&&!z.disabled); if(f&&(document.activeElement===document.body||!document.activeElement)) f.focus({preventScroll:true}); },60); /* chọn xong một mục thì tiêu điểm vẫn ở ô đó */
  const lkb=$('#mp2Link'); if(lkb&&sim.link) lkb.hidden=!sim.link.when(S.p); /* nút mở sang phân hệ khác theo tham số đang chọn (vd. chỉ NaCl) */
  $$('input[name=mpPred]',el).forEach(r=>r.onchange=()=>{ S.pred=r.value; S.ran=false; renderAll(); });
  $$('.mp2-params [data-k]',el).forEach(inp=>{ const x=sim.params.find(z=>z.k===inp.dataset.k);
    const set=()=>{ const bo=sim.rec.bo===x.k; if(bo&&S.pred){ S.pred=null; S.revealed=false; } S.p[x.k]=x.text?inp.value:x.opts?(isNaN(+inp.value)?inp.value:+inp.value):+inp.value; const b=$('[data-v="'+x.k+'"]',el); if(b) b.textContent=num(S.p[x.k],x.dec||0)+(x.u?(x.u==='°'?'°':' '+T(x.u)):''); if(sim.keepState&&!x.reset){ sim.keepState(S.st,S.p,x.k); } else reset(); S.ran=true; after(); z3(); if(bo&&sim.q2) z1(); };
    if(x.text){ inp.onchange=set; return; } inp.oninput=set; inp.onchange=()=>{ set(); if(x.opts) z4(); }; }); }

function z5(){ const sim=S.sim, el=$('#mpZ5c'), d=D(), lv=LV();
  if(S.screen==='app'&&sim.apply&&sim.apply.table){ const tb=sim.apply.table; const rw=deu(tb.rows.map(r=>r.map(x=>typeof x==='number'?num(x,6):x))); patch(el,'<h3>'+esc(T('Bảng số liệu của tình huống'))+'</h3>'+table(tb.cols.map(x=>T(x)),rw)+copyBtn()); wireCopy(el,[tb.cols.map(x=>T(x))].concat(rw)); return; }
  if(lv.thcs&&sim.goc0){ patch(el,''); return; } /* bài định tính: ẩn cả vùng (data-dt) */
  if(lv.thcs){ patch(el,'<p class="hint">'+esc(T('Ở mức này chỉ mô tả định tính: quan sát hiện tượng trên sân khấu và đọc câu giải thích. Chọn mức THPT để xem số liệu, công thức và đồ thị.'))+'</p>'); return; }
  let h='<h3>'+esc(T('Số đo, đồ thị, bảng'))+'</h3>';
  if(!d.valid){ patch(el,h+'<p class="msg bad">'+esc(T(d.why||'Trạng thái chưa hợp lệ nên chưa có kết quả.'))+'</p><p class="mp2-note">'+esc(T('Số liệu từ mô hình, không có sai số đo.'))+'</p>'); return; }
  h+='<div class="kv">'+cot(sim,sim.show||sim.rec.cols).map(k=>'<div><span>'+esc(T((sim.qty[k]||{}).l||k))+'</span><b>'+fq(sim,k,d[k]!=null?d[k]:S.p[k])+'</b></div>').join('')+'</div>';
  h+='<div class="mp2-rec"><button type="button" class="btn" id="mpRec"'+(locked()?' disabled':'')+'>'+esc(T('Ghi trạng thái'))+'</button>'+(sim.sweep?'<button type="button" class="btn" id="mpSweep"'+(locked()?' disabled':'')+'>'+esc(T(sim.sweep.l||'Quét tham số'))+'</button>':'')+'<button type="button" class="btn" id="mpClr"'+(RC().length?'':' disabled')+'>'+esc(T('Xóa bảng'))+'</button></div>';
  if(S.rep.graph&&sim.graph){ if(sim.graphExt) h+='<p class="mp2-gext"><span class="mpb ext">'+esc(T('Mở rộng'))+'</span> '+esc(T(sim.graphExt))+'</p>'; h+='<canvas class="mp2-graph" id="mpGraph" aria-label="'+esc(T('Đồ thị'))+'"></canvas>'; }
  const RS=RC(), cols=cot(sim,sim.rec.cols), head=['#'].concat(cols.map(k=>ql(sim,k))), rows=deu(RS.map((r,i)=>[i+1].concat(cols.map(k=>fnum(sim,k,r[k])))));
  /* phiên bản 111: nút Xem đồ thị (mở ToánPad), Xử lí số liệu (mở máy tính CASIO) nằm cạnh nút Sao chép bảng (giáo viên yêu cầu 01/12/2026);
     mục Toán vẽ hàm số không cần lần ghi nên vẫn có nút khi bảng còn trống */
  if(RS.length) h+=table(head,rows);
  const outBtns=(hasTP(sim)?'<button type="button" class="btn go" id="mp2TP">'+esc(T(sim.tpNut||'Xem đồ thị'))+'</button>':'')+(hasCS(sim)?'<button type="button" class="btn go" id="mp2CS">'+esc(T('Xử lí số liệu'))+'</button>':'');
  if(RS.length||outBtns) h+='<div class="mp2-out">'+(RS.length?copyBtn():'')+outBtns+'</div>';
  h+='<p class="mp2-note">'+esc(T('Số liệu từ mô hình, không có sai số đo.'))+'</p>';
  patch(el,h);
  const rb=$('#mpRec'); if(rb) rb.onclick=()=>{ record(); };
  const sw=$('#mpSweep'); if(sw) sw.onclick=()=>{ sweep(); };
  const cb=$('#mpClr'); if(cb) cb.onclick=()=>{ S.recs=S.recs.filter(r=>!thuoc(r)); S.revealed=false; renderAll(); };
  const tp=$('#mp2TP'); if(tp) tp.onclick=PHS.guard('mophonghientuong',toTP,'xem đồ thị');
  const cs=$('#mp2CS'); if(cs) cs.onclick=PHS.guard('mophonghientuong',toCS,'xử lí số liệu');
  wireCopy(el,[head].concat(rows));
  graph(); }
/* đồ thị ở vùng 5; gw: bề rộng lúc vẽ – vùng đổi bề rộng (khung máy tính mở, đổi cỡ cửa sổ) thì vẽ lại để không bị kéo méo */
let gw=0;
function graph(){ const sim=S&&S.sim, g=$('#mpGraph'); if(!g||!sim.graph||!S.rep.graph) return; gw=g.clientWidth; try{ const o=sim.graph(S.st,S.p,RC(),LV()); g.style.display=o?'':'none'; if(o) drawChart(g,Object.assign({vn:num},o)); }catch(e){ PHS.err('mophonghientuong',e,'đồ thị '+sim.id); } }
function table(head,rows){ return '<div class="tbl"><table class="t"><thead><tr>'+head.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(String(x))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'; }
const copyBtn=()=>'<button type="button" class="btn mp2-copy" data-keep>'+esc(T('Sao chép bảng'))+'</button>';
function wireCopy(el,rows){ const b=$('.mp2-copy',el); if(!b) return; b.onclick=()=>{ const s=rows.map(r=>r.map(x=>{ x=String(x); return LASO.test(x)?x.replace(/[\u202f ]/g,'').replace('−','-'):x; }).join('\t')).join('\n'); /* số dán vào Excel: không dấu cách nghìn, dấu trừ thường */ const ok=()=>toast(T('Đã sao chép bảng (cột cách nhau bằng tab).'));
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(ok,()=>fallback(s,ok)); else fallback(s,ok); }; }
function fallback(s,ok){ const ta=document.createElement('textarea'); ta.value=s; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); }catch(e){} ta.remove(); ok(); }
/* L06: bảng giữ tối đa 60 lần ghi; đủ thì ngừng ghi và báo, không tự bỏ hàng cũ */
const TOIDA=60;
const daDay=()=>toast(T('Bảng đã đủ {n} lần ghi. Sao chép bảng nếu cần giữ, rồi bấm Xóa bảng để ghi tiếp.',{n:TOIDA}));
/* L04: chữ kí của một trạng thái (tham số, thời gian, số đo): ghi hai lần cùng trạng thái chỉ tính một lần khi kiểm tra dự đoán */
function chuKi(sim,st,p,r){ return JSON.stringify([p,+(st.t||0).toFixed(2),st.n||0,st.stage|0,sim.rec.cols.map(k=>fnum(sim,k,r[k]))]); }
const khacNhau=()=>new Set(S.recs.map((r,i)=>r.$s||'#'+i)).size;
function hangGhi(sim,st,p,d){ const r=sim.rec.row?sim.rec.row(st,p,d):{}; sim.rec.cols.forEach(k=>{ if(r[k]==null) r[k]=d[k]!=null?d[k]:p[k]; }); r.$s=chuKi(sim,st,p,r); if(sim.rec.bo) r.$b=p[sim.rec.bo]; return r; }
function record(){ const sim=S.sim, d=D(); if(!d.valid){ toast(T(d.why||'Trạng thái chưa hợp lệ nên chưa có kết quả.')); return; }
  if(S.recs.length>=TOIDA){ daDay(); return; }
  const n=khacNhau(); S.recs.push(hangGhi(sim,S.st,S.p,d)); if(S.mode==='pred'&&!S.revealed&&khacNhau()===n) toast(T('Lần ghi này trùng một lần trước nên không được tính. Hãy đổi thông số hoặc chạy tiếp rồi ghi.')); renderAll(); }
function sweep(){ const sim=S.sim, sw=sim.sweep, keep=S.p[sw.k]; stop(); if(S.recs.length+sw.vals.length>TOIDA){ daDay(); return; }
  sw.vals.forEach(v=>{ S.p[sw.k]=v; const st=sim.model.init(S.p,S.seed), dn=sim.model.sweepDone||sim.model.done; let n=sim.time==='none'?1e9:0; while(!(dn&&dn(st,S.p))&&n<200000){ sim.model.step(st,S.p,sim.time==='gen'?1:0.002); n++; } const d=sim.model.derived(st,S.p); if(d&&d.valid) S.recs.push(hangGhi(sim,st,S.p,d)); });
  S.p[sw.k]=keep; S.st=sim.model.init(S.p,S.seed); renderAll(); }

function z6(){ const sim=S.sim, el=$('#mpZ6'), d=D(); el.hidden=!sim.card; patch(el,'<h3>'+esc(T('Thẻ mô hình'))+'</h3>'+(S.rep.sym||S.screen==='exp'?(sim.card?sim.card(S.p,d,LV(),ctx()):''):'<p class="hint">'+esc(T('Bật cấp biểu diễn Kí hiệu để xem phương trình của mô hình.'))+'</p>')); }

function ctx(){ return { f:(k,v)=>fq(S.sim,k,v), n:(k,v)=>fnum(S.sim,k,v), recs:RC(), lv:LV(), T:T }; }
function z7(){ const sim=S.sim, el=$('#mpZ7'), d=D(); let h='<h3>'+esc(T('Giải thích'))+'</h3>';
  el.setAttribute('aria-live',S.run?'off':'polite'); /* đang chạy thì trình đọc màn hình không đọc lặp */
  if(S.screen==='app'&&sim.apply){ const a=sim.apply; h+='<p><b>'+esc(T(a.q))+'</b></p>'+a.opts.map(o=>'<label class="mp2-opt"><input type="radio" name="mpApp" value="'+o[0]+'"'+(S.ans===o[0]?' checked':'')+'> '+esc(T(o[1]))+'</label>').join('');
    if(S.ans) h+=verdict(S.ans===a.ans,T(a.why),['Trả lời đúng','Trả lời chưa đúng']); patch(el,h); $$('input[name=mpApp]',el).forEach(r=>r.onchange=()=>{ S.ans=r.value; z7(); }); return; }
  if(!d.valid){ patch(el,h+'<p class="hint">'+esc(T(d.why||'Trạng thái chưa hợp lệ nên chưa có kết quả.'))+'</p>'); return; }
  let L=[]; try{ L=sim.explain(S.st,S.p,d,LV(),ctx())||[]; }catch(e){ PHS.err('mophonghientuong',e,'giải thích '+sim.id); }
  h+=L.map(x=>'<p class="'+(x.warn?'msg warn':'mp2-say')+'">'+(x.ext?'<span class="mpb ext">'+esc(T('Mở rộng'))+'</span> ':'')+esc(x.t)+'</p>').join('');
  if(S.mode==='pred'&&S.pred){ const po=PO(sim), need=po.need||3;
    /* L02: mức định tính không có bảng ghi nên chỉ cần chạy mô phỏng hoặc đổi thông số sau khi dự đoán */
    const dt=!!LV().thcs, du=dt?S.ran:khacNhau()>=need;
    if(!S.revealed){ h+='<p class="hint">'+esc(dt?T(sim.time==='none'?'Đổi thông số, quan sát hiện tượng rồi kiểm tra dự đoán.':'Chạy mô phỏng, quan sát hiện tượng rồi kiểm tra dự đoán.'):T('Chạy mô phỏng và ghi ít nhất {n} trạng thái khác nhau để kiểm tra dự đoán.',{n:need}))+'</p>'+(du?'<button type="button" class="btn pri" id="mpReveal">'+esc(T('Kiểm tra dự đoán'))+'</button>':''); }
    else { const ok=S.pred===po.ans; h+=verdict(ok,T(po.why),['Dự đoán đúng','Dự đoán chưa đúng'])+(!ok&&po.mis?'<p class="msg warn"><b>'+esc(T('Quan niệm sai thường gặp'))+':</b> '+esc(T(po.mis))+'</p>':''); } }
  patch(el,h); const rv=$('#mpReveal'); if(rv) rv.onclick=()=>{ S.revealed=true; z7(); }; }
const verdict=(ok,why,C)=>'<p class="msg '+(ok?'good':'bad')+'">'+esc(T(C[ok?0:1]))+'. '+esc(why)+'</p>';


function z9(){ const sim=S.sim, el=$('#mpZ9'); el.innerHTML='<h3>'+esc(T(sim.toan?'Giả thiết của bài':'Mô hình này bỏ qua'))+'</h3><ul>'+sim.limits.map(x=>'<li>'+esc(T(x))+'</li>').join('')+'</ul>';
  const sc=$('#mpScale'); if(sc) sc.textContent=sim.scale?sim.scale(S.p):''; }

/* ---- sân khấu ---- */
function bg(c,W,H){ c.fillStyle=css('--surface'); c.fillRect(0,0,W,H); c.strokeStyle=css('--line'); c.globalAlpha=0.5; c.lineWidth=1; for(let x=0;x<W;x+=24){ c.beginPath(); c.moveTo(x+.5,0); c.lineTo(x+.5,H); c.stroke(); } for(let y=0;y<H;y+=24){ c.beginPath(); c.moveTo(0,y+.5); c.lineTo(W,y+.5); c.stroke(); } c.globalAlpha=1; }
function draw(){ if(!S) return; const sim=S.sim, d=D(); const A=$('#mpCvA'), B=$('#mpCvB'); if(!A) return;
  const one=(cv,fn)=>{ if(!cv||!cv.offsetParent) return; const f=fitCanvas(cv), c=f.c; bg(c,f.W,f.H); try{ fn(c,f.W,f.H,S.st,S.p,d,{lv:LV(),f:(k,v)=>fq(sim,k,v),sym:S.rep.sym,dark:window.ART?ART.dark():false}); }catch(e){ PHS.err('mophonghientuong',e,'vẽ '+sim.id); } };
  if(S.rep.macro) one(A,sim.views.macro); if(S.rep.second) one(B,sim.views.second); }

/* ---- lưu, chụp vào NoteMath ---- */
function cfgNow(){ return {p:Object.assign({},S.p), seed:S.seed, recs:S.kept.concat(S.recs), lv:S.lv, rep:Object.assign({},S.rep), screen:S.screen, mode:'free'}; }
/* L07: hộp hỏi nhỏ dùng cho đặt tên, đổi tên, xóa bài đã lưu. o: {t tiêu đề, p lời dẫn, v giá trị ban đầu (không có: chỉ hỏi), ok chữ nút, f(giá trị)} */
function hoi(o){ const d=document.createElement('dialog'); d.className='mp-dlg'; d.setAttribute('aria-labelledby','mpDlgT');
  d.innerHTML='<form method="dialog"><h3 id="mpDlgT">'+esc(T(o.t))+'</h3>'+(o.p?'<p data-noi18n>'+esc(o.p)+'</p>':'')+(o.v!=null?'<label>'+esc(T('Tên bài'))+'<input type="text" maxlength="80" autocomplete="off"></label>':'')
   +'<div class="mp-dlg-r"><button type="button" class="btn" data-huy>'+esc(T('Hủy'))+'</button><button type="submit" class="btn pri">'+esc(T(o.ok))+'</button></div></form>';
  const truoc=document.activeElement, i=$('input',d); if(i) i.value=o.v; $('[data-huy]',d).onclick=()=>d.close();
  $('form',d).onsubmit=e=>{ e.preventDefault(); const v=i?i.value.trim():''; if(i&&!v){ i.focus(); return; } d.close(); o.f(v); };
  d.addEventListener('close',()=>{ d.remove(); if(truoc&&truoc.isConnected) truoc.focus({preventScroll:true}); }); document.body.append(d); d.showModal(); if(i) i.select(); return d; }
const daLuu=()=>{ const L=store.get('mophong.saved',[]); return Array.isArray(L)?L:[]; }, LUU=40;
function tenMoi(){ const t=T(window.MOPHONG?MOPHONG.title(S.it):S.it.n), co=new Set(daLuu().map(x=>x&&x.n)); let n=t, i=2; while(co.has(n)) n=t+' '+i++; return n; }
/* thông số chính của một cấu hình, viết gọn để nhận ra bài đã lưu */
function tomTat(id,cfg,max){ const sim=REG[id], p=cfg&&cfg.p; if(!sim||!p) return ''; return sim.params.filter(x=>!x.khoa&&p[x.k]!=null&&(!x.hide||!x.hide(p))).slice(0,max||3).map(x=>{ const o=x.opts&&x.opts.find(q=>String(q[0])===String(p[x.k])); return T(x.l)+': '+(o?T(o[1]):x.text?p[x.k]:num(+p[x.k],x.dec||0)+(x.u?(x.u==='°'?'°':' '+T(x.u)):'')); }).join(' · '); }
function luu(ten){ const L=daLuu(); if(L.length>=LUU) return false; L.unshift({v2:1, id:S.it.id, subj:S.it.s0||S.it.s, n:ten, cfg:cfgNow(), at:Date.now()}); store.set('mophong.saved',L); toast(T('Đã lưu cấu hình vào Mô phỏng đã lưu.')); lib(); return true; }
function save(){ if(daLuu().length>=LUU){ toast(T('Đã đủ {n} mô phỏng đã lưu. Hãy xóa bớt ở danh mục rồi lưu lại.',{n:LUU})); return; }
  hoi({t:'Lưu cấu hình',p:tomTat(S.it.id,cfgNow(),4),v:tenMoi(),ok:'Lưu',f:luu}); }
function toNM(){ if(!window.NOTEMATH){ toast(T('Chưa có hình để chụp.')); return; } const A=$('#mpCvA'), B=$('#mpCvB'), it=S.it, sim=S.sim;
  const cvs=[A,B].filter(cv=>cv&&cv.offsetParent&&cv.width>20); if(!cvs.length){ toast(T('Chưa có hình để chụp.')); return; }
  const W=cvs.reduce((a,c)=>a+c.width,0)+(cvs.length-1)*12, H=Math.max.apply(null,cvs.map(c=>c.height)); const c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,W,H); let x=0; cvs.forEach(cv=>{ g.drawImage(cv,x,0); x+=cv.width+12; });
  const d=D(), title=T(window.MOPHONG?MOPHONG.title(it):it.n), lines=[title];
  if(d.valid) lines.push(cot(sim,sim.show||sim.rec.cols).map(k=>T((sim.qty[k]||{}).l||k)+': '+fq(sim,k,d[k]!=null?d[k]:S.p[k])).join('; '));
  if(RC().length){ const cs=cot(sim,sim.rec.cols); lines.push(cs.map(k=>ql(sim,k)).join(' | ')); RC().slice(-6).forEach(r=>lines.push(cs.map(k=>fnum(sim,k,r[k])).join(' | '))); }
  const dpr=window.devicePixelRatio||1; window.NOTEMATH.insertImage(c.toDataURL('image/png'),{w:W/dpr,h:H/dpr,source:{app:'mophong',subj:it.s0||it.s,title:it.n,id:it.id,cfg:cfgNow()},caption:lines.join('\n')}); toast(T('Đã chụp vào NoteMath.')); }

/* ---- phiên bản 111: sang ToánPad, Giả lập máy tính (docs/lien-ket/SPEC.md F3, F7; trường data, toanpad, casio gắn ở lien_ket.js) ---- */
const TPREG={lin:'linear',inv:'inverse',pow:'power',exp:'exp-e',abexp:'exp-ab',quad:'quad',log:'log'};
/* phiên bản 112: data.lv – chỉ có nút ở các mức lớp này; reg, creg nhận cả hàm (p) theo tham số đang chọn */
const dv=(v)=>typeof v==='function'?v(S.p):v;
function lvOk(sim){ const a=sim.data; return !a||!a.lv||a.lv.indexOf(LV().k)>=0; }
function hasTP(sim){ return !!((!sim.tpKhi||sim.tpKhi(S.p))&&FL().mophong_toanpad&&window.TOANPAD&&(sim.toanpad||(sim.data&&sim.data.x&&lvOk(sim)))); }
function hasCS(sim){ return !!(FL().mophong_casio&&window.CALC_EMU&&(sim.casio||(sim.data&&sim.data.x&&lvOk(sim)&&dv(sim.data.creg)!==false&&dv(sim.data.reg)))); }
function lab(sim,k){ const q=(sim.qty||{})[k], pr=(sim.params||[]).find(x=>x.k===k), l=q&&q.l||pr&&pr.l||k, u=q?q.u:pr&&pr.u; return T(l)+(u?' ('+T(u)+')':''); }
function decOf(sim,k){ const q=(sim.qty||{})[k], pr=(sim.params||[]).find(x=>x.k===k); return q&&q.dec!=null?q.dec:pr&&pr.dec!=null?pr.dec:2; }
function pairs(sim,round){ const a=sim.data; return RC().map(r=>[r[a.x],r[a.y]]).filter(r=>r[0]!=null&&r[1]!=null&&isFinite(r[0])&&isFinite(r[1])&&(!a.pos||r[1]>0))
  .map(r=>round?[+(+r[0]).toFixed(decOf(sim,a.x)),+(+r[1]).toFixed(decOf(sim,a.y))]:r); }
function tpMsgs(){ const sim=S.sim; if(sim.toanpad) return sim.toanpad(S.p,RC(),LV());
  const a=sim.data, P=pairs(sim,false); if(P.length<NEEDN) return {need:NEEDN};
  const m=[], fn=a.fn&&a.fn(S.p); m.push({toanpad:'graphData',funcs:fn?[fn]:[],points:[P]});
  m.push({toanpad:'stat',kind:'two',rows:P.map(r=>[r[0],r[1],1]),reg:dv(a.reg)||undefined,lab:{x:lab(sim,a.x),y:lab(sim,a.y)},src:'phân hệ Mô phỏng'}); return m; }
function csTask(){ const sim=S.sim, title=T(window.MOPHONG?MOPHONG.title(S.it):S.it.n); if(sim.casio){ const t=sim.casio(S.p,RC(),LV()); if(t&&!t.need) t.title=t.title?T(t.title):title; return t; }
  const a=sim.data, P=pairs(sim,true); if(P.length<NEEDN) return {need:NEEDN};
  return {kind:'stat',title:title,cols:[lab(sim,a.x),lab(sim,a.y)],rows:P,reg:dv(a.creg)||TPREG[dv(a.reg)]||'linear',ask:dv(a.ask)?T(dv(a.ask)):''}; }
const NEEDN=3;
function toTP(){ const m=tpMsgs(), title=T(window.MOPHONG?MOPHONG.title(S.it):S.it.n);
  if(m&&m.need){ toast(T('Cần ít nhất {n} lần ghi.',{n:m.need})); return; } if(!m||!m.length){ toast(T('Chưa có số liệu để gửi.')); return; }
  PHS.back.set(HASH(),title); m.forEach(x=>toToanPad(x)); }
const HASH=()=>'mo-phong/'+S.it.id; /* L08: địa chỉ riêng của từng mục */
function toCS(){ const t=csTask(); if(!t){ toast(T('Chưa có số liệu để đưa sang máy tính.')); return; } if(t.need){ toast(T('Cần ít nhất {n} lần ghi.',{n:t.need})); return; }
  CALC_EMU.task(t,{from:'mo-phong',back:HASH(),label:t.title,host:$('#mpTask')}); }

/* phím cách: Chạy / Dừng khi không đứng ở ô nhập hay nút nào */
document.addEventListener('keydown',e=>{ if(e.key!==' '||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||!S||S.sim.time==='none') return; const z=$('#mpZ3'), b=$('#mpRun'), t=e.target;
  if(!b||b.disabled||!z||!z.offsetParent||document.querySelector('dialog[open]')||(t&&t.closest&&t.closest('input,textarea,select,button,a,summary,iframe,[contenteditable],[role=slider],[role=listbox],[role=dialog]'))) return; e.preventDefault(); b.click(); });

window.MPS2={reg:reg, con:con, vn:num, cfg:()=>S?cfgNow():null, luu:t=>S?luu(t||tenMoi()):false, hoi:hoi, tomTat:tomTat, setMode:setMode, has:has, open:open, close:close, get cur(){ return S?S.it.id:null; }, get state(){ return S; }, REG:REG, fq:fq,
  /* cho kiểm thử: chạy mô hình không cần giao diện */
  run(id,p,until,seed){ const sim=REG[id]; const pp={}; sim.params.forEach(x=>pp[x.k]=!x.khoa&&p&&p[x.k]!=null?p[x.k]:x.def); const st=sim.model.init(pp,seed||1); let n=0; const lim=sim.time==='none'?0:(until||200000); while(n<lim&&!(sim.model.done&&sim.model.done(st,pp))){ sim.model.step(st,pp,sim.time==='gen'?1:0.001); n++; } return {st:st,d:sim.model.derived(st,pp),p:pp}; },
  tpMsgs:()=>S?tpMsgs():null, csTask:()=>S?csTask():null,
  record:()=>record(), sweep:()=>sweep(), setScreen:setScreen, pause:()=>stop(), resume:()=>{ if(S){ lib(); renderAll(); } }};
})();
