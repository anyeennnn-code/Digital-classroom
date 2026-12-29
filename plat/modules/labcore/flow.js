/* ===== Quy trình, an toàn, tự chấm của Thí nghiệm ảo (giai đoạn 4 kế hoạch tách hai phân hệ) – window.LABFLOW =====
   Không dùng máy chủ: mọi thứ lưu trong trạng thái bàn (s.x, theo bàn nên khóa có hậu tố _<bàn>).
   - Nhật kí thao tác s.x['jr_<bàn>']: mỗi lần đặt / bỏ thiết bị, cho hóa chất, nối dây, chỉnh thông số, bấm nút thao tác, ghi số đo, đeo kính, kết thúc.
   - Đồ thị bước: môn khai báo BENCH.flow(môn, {tên bài: {steps:[{id, l, after:[id], check(s, nhật kí, cx)}], answer, ppe}}).
     Bước xong lần đầu thì ghi số thứ tự thao tác vào s.x['fs_<bàn>']; xong khi bước đứng trước (after) chưa xong là “sai thứ tự”.
     Hệ quả của việc làm sai thứ tự nằm ở chính mô hình của môn (ví dụ buret chưa tráng thì nồng độ dung dịch chuẩn giảm).
   - Luật an toàn: LABFLOW.rules(môn, [{id, l, test(s, sự kiện, cx), m, why, fx(s, sự kiện), key(sự kiện)}]) chạy trước khi thao tác có hiệu lực.
     Vi phạm sinh hậu quả mô phỏng (fx), một câu giải thích và được ghi vào bảng kiểm s.x['vi_<bàn>'].
   - Tự chấm: answer {l, u, dec, val(s), tol(s)} – học sinh nhập kết quả; chỉ sau khi Kết thúc mới so với ẩn số theo dung sai (mục 4.4).
   - Thanh Quy trình ở dưới bàn: hai chế độ “Làm theo hướng dẫn” và “Tự thiết kế phương án” (mục 4.1). Chế độ trình diễn (mục 4.7). */
(function(){
const R={flow:{},rules:{}}, t=x=>I18N.t(x);
const bk=s=>{ const d=s&&BENCH.def(s.subj); return d&&d.benches?String(s.bench):''; };
const K=(s,k)=>k+'_'+bk(s);
/* nhãn trong { }: tên nút, thông số, hóa chất trên trang, dịch theo ngôn ngữ đang chọn */
const L=x=>t(x).replace(/\{([^}]*)\}/g,(m,a)=>'“'+t(a)+'”');
/* LABFLOW.quyTrinh(môn, chữ): cách thực hiện và kết quả cần ghi nhận của từng bài, viết kèm tiếng Anh.
     # Tên bài
     - bước || English || điều kiện tự đánh dấu (bỏ trống: học sinh tự đánh dấu)
     = kết quả cần ghi nhận (đại lượng, đơn vị, đọc ở đâu; không nêu đáp án) || English
   Điều kiện: b:id nút · l:nhãn nút · a:thao tác thiết bị · p:thiết bị.thông số · d:hóa chất · m:thiết bị (dời chỗ) – thêm *n là đủ n lần; r>=n số dòng của sổ vừa ghi ·
   w nối dây · lit đèn cồn đang cháy · V đã nhỏ dung dịch từ burette · ppe đeo kính. Ngăn bằng & (và), dấu phẩy (hoặc). Bài đã có quy trình riêng thì chỉ thêm dòng “=”. */
const TK='(?=(?:[blapdm]:|r>=|w$|w&|lit|V$|V&|ppe))';
function rowsNow(s){ const j=J(s); for(let i=j.length-1;i>=0;i--) if(j[i].k==='rec') return window.NOTEBOOK?NOTEBOOK.state(s,j[i].key).rows.length:0; return 0; }
function mot(q){ let m=/^r>=(\d+)$/.exec(q); if(m) return s=>rowsNow(s)>=+m[1]; if(q==='ppe') return s=>ppe(s); if(q==='w') return s=>J(s).some(e=>e.k==='wire');
  if(q==='lit') return s=>s.items.some(o=>o.bench===s.bench&&o.t==='lamp'&&o.p.lit); if(q==='V') return s=>!!(s.x.ti_td&&s.x.ti_td.V>0);
  m=/^([blapdm]):(.+?)(?:\*(\d+))?$/.exec(q); if(!m) throw new Error('điều kiện bước “'+q+'”'); const v=m[2], n=+m[3]||1, d=v.split('.');
  const f={b:e=>e.k==='btn'&&e.id===v,l:e=>e.k==='btn'&&(e.l.indexOf(v)===0||e.l.indexOf(t(v))===0),a:e=>e.k==='act'&&e.a===v,p:e=>e.k==='prop'&&e.t===d[0]&&(!d[1]||e.key===d[1]),d:e=>e.k==='drop'&&e.t===v,m:e=>e.k==='move'&&e.t===v}[m[1]];
  return s=>J(s).filter(f).length>=n; }
function dk(q){ const A=q.split(new RegExp(','+TK)).map(x=>x.split(new RegExp('&'+TK)).map(mot)); return s=>A.some(B=>B.every(f=>f(s))); }
function quyTrinh(m,txt){ const F=R.flow[m]||(R.flow[m]={}), E={}; let c=null;
  txt.split('\n').forEach(l=>{ const k=l[0], x=l.slice(2).split('||').map(y=>y.trim()); if(k==='#'){ const n=x[0], cu=F[n]; c=F[n]=cu||{steps:[]}; c.kq=[]; c.rieng=!!cu; return; } if(k!=='-'&&k!=='=') return; E[x[0]]=x[1];
    if(k==='=') c.kq.push(x[0]); else if(!c.rieng) c.steps.push(Object.assign({id:'q'+c.steps.length,l:x[0],dk:x[2]||''},x[2]?{check:dk(x[2])}:{manual:true})); });
  if(window.I18N) I18N.add(E); }
function active(s){ return !!s&&BENCH.mode==='tna'&&s.subj!=='stem'&&BENCH.cur===s.subj; }
function key(s){ return s.x[K(s,'tpl')]||s.x[K(s,'title')]||''; }
function J(s){ const k=K(s,'jr'); return s.x[k]||(s.x[k]=[]); }
function V(s){ const k=K(s,'vi'); return s.x[k]||(s.x[k]=[]); }
function FS(s){ const k=K(s,'fs'); return s.x[k]||(s.x[k]={}); }
function ppe(s){ return !!s.x[K(s,'ppe')]; }
function nm(s,tp){ const d=BENCH.def(s.subj), T=d&&d.T[tp]; return T?t(T.n):tp; }
function scen(s){ return s.x[K(s,'kb')]||null; }
/* bài có kịch bản của giáo viên: bước tự đánh dấu, câu hỏi chặn mốc, đáp án do giáo viên đặt */
function scenDef(sc){ return { scen:true, ppe:!!sc.ppe, steps:(sc.steps||[]).map((l,i)=>({id:'k'+i,l:l,manual:true,after:i?['k'+(i-1)]:[]})), answer:sc.ans&&sc.ans.l?{l:sc.ans.l,u:sc.ans.u||'',dec:4,val:s=>sc.ans.hid?+(s.x[sc.ans.hid]):+sc.ans.val,tol:()=>(+sc.ans.tol||5)/100}:null, check:sc.check||[], gates:sc.gates||[] }; }
function def(s){ const sc=scen(s); if(sc) return scenDef(sc); return (R.flow[s.subj]||{})[key(s)]||null; }
/* công cụ cho hàm check của bước */
function cx(s){ const j=J(s); return { s:s, j:j, ppe:()=>ppe(s), done:()=>BENCH.done(s),
  has:tp=>s.items.some(o=>o.bench===s.bench&&o.t===tp), one:tp=>s.items.find(o=>o.bench===s.bench&&o.t===tp),
  ev:(k,f)=>j.some(e=>e.k===k&&(!f||f(e))), rows:k=>window.NOTEBOOK?NOTEBOOK.state(s,k).rows.length:0,
  ans:()=>{ const v=String(s.x[K(s,'ans')]||'').trim(); return v!==''&&isFinite(+v.replace(',','.').replace('−','-')); } }; }
function evalSteps(s){ const d=def(s); if(!d||!d.steps) return; const st=FS(s), j=J(s); if(!j.length) return; /* chưa có thao tác nào của học sinh: trạng thái do bài dựng sẵn không tính là bước đã làm */
  const n=j[j.length-1].n, c=cx(s);
  d.steps.forEach(p=>{ if(st[p.id]||p.manual) return; let ok=false; try{ ok=!!(p.check&&p.check(s,j,c)); }catch(e){ PHS.err('labcore',e,'bước “'+p.l+'”'); }
    if(!ok) return; st[p.id]={n:n}; const miss=(p.after||[]).filter(a=>!st[a]); if(miss.length){ st[p.id].order=miss;
      const ml=miss.map(a=>(d.steps.find(q=>q.id===a)||{}).l).filter(Boolean);
      vio(s,{id:'order_'+p.id,kind:'order',l:p.l,m:t('Làm sai thứ tự')+': “'+L(p.l)+'” '+t('trước khi')+' “'+ml.map(L).join('”, “')+'”.',why:p.why||''}); } }); }
function log(s,ev){ if(!active(s)) return; const j=J(s), L=j[j.length-1]; ev.n=(L?L.n:0)+1;
  if(ev.k==='prop'&&L&&L.k==='prop'&&L.id===ev.id&&L.key===ev.key){ L.v=ev.v; L.m=ev.m; } else { j.push(ev); if(j.length>400) j.shift(); }
  evalSteps(s); }
/* câu mô tả thao tác cho nhật kí và mục Các bước của báo cáo */
function say(s,ev){ const N=tp=>lc(nm(s,tp));
  switch(ev.k){ case 'add': return t('Đặt')+' '+N(ev.t)+' '+t('lên bàn'); case 'del': return t('Bỏ')+' '+N(ev.t)+' '+t('khỏi bàn');
   case 'drop': return t('Cho')+' '+N(ev.t)+' '+t('vào')+' '+N(ev.tt); case 'move': return t('Dời')+' '+N(ev.t); case 'wire': return t('Nối dây dẫn'); case 'delwire': return t('Tháo một dây dẫn');
   case 'prop': return t('Chỉnh')+' '+lc(t(ev.l||ev.key))+' '+t('của')+' '+N(ev.t)+': '+ev.vs; case 'act': return t(ev.l||ev.a);
   case 'rec': return t('Ghi một lần đo vào sổ thí nghiệm'); case 'btn': return t('Bấm')+' “'+t(ev.l)+'”'; case 'ppe': return t(ev.v?'Đeo kính bảo hộ':'Tháo kính bảo hộ');
   case 'step': return t('Tự đánh dấu đã làm')+': '+L(ev.l); case 'read': return t(ev.l||'Đọc dụng cụ'); case 'done': return t('Kết thúc bài và xem đáp án'); default: return ev.m||ev.k; } }
function vio(s,v){ const L=V(s); if(L.some(x=>x.id===v.id)) return false; v.n=(J(s).slice(-1)[0]||{n:0}).n; L.push(v); BENCH.note((v.kind==='order'?'':t('Sự cố an toàn')+': ')+v.m+(v.why?' '+v.why:''),'bad'); if(v.kind!=='order') alarm(v); return true; }
/* trước khi thao tác có hiệu lực: chạy luật an toàn của môn. Trả về câu cảnh báo (nếu có) */
function pre(s,ev){ if(!active(s)) return ''; const rs=R.rules[s.subj]||[], c=cx(s); let out='';
  rs.forEach(r=>{ let hit=false; try{ hit=!!r.test(s,ev,c); }catch(e){ PHS.err(s.subj,e,'luật an toàn '+r.id); } if(!hit) return;
    const id=r.key?r.id+':'+r.key(ev):r.id; /* mỗi luật ghi một lần mỗi bài (hoặc mỗi dụng cụ, nếu luật có key) */ if(vio(s,{id:id,kind:'safety',l:r.l,m:r.m,why:r.why})){ try{ if(r.fx) r.fx(s,ev,c); }catch(e){ PHS.err(s.subj,e,'hậu quả '+r.id); } } out=r.m; });
  return out; }
/* câu hỏi chặn mốc: bước sau mốc chưa làm được khi chưa trả lời đúng */
function gate(s){ const d=def(s); if(!d||!d.gates||!d.gates.length) return null; const st=FS(s), ok=s.x[K(s,'gt')]||{};
  for(let i=0;i<d.gates.length;i++){ const g=d.gates[i]; if(ok[i]) continue; if(+g.after<0||st['k'+g.after]) return Object.assign({i:i},g); } return null; }
function blocked(s){ if(!active(s)) return false; const g=gate(s); if(!g) return false; toast(t('Trả lời câu hỏi ở thanh Quy trình trước khi làm tiếp.')); return true; }
function allowed(s,tp){ const sc=active(s)&&scen(s); if(!sc||!sc.allow||!sc.allow.length) return true; return sc.allow.indexOf(tp)>=0; }
/* tự chấm sau khi kết thúc */
function grade(s){ const d=def(s); if(!d||!d.answer) return null; const a=d.answer, raw=String(s.x[K(s,'ans')]||'').trim().replace(',','.').replace('−','-'); if(raw===''||!isFinite(+raw)) return {none:true,a:a};
  const v=+raw, val=+a.val(s), tol=+a.tol(s); if(!isFinite(val)) return null; const dev=Math.abs(v-val)/Math.abs(val||1); return {v:v,val:val,tol:tol,dev:dev,ok:dev<=tol,a:a}; }
function gradeText(g){ if(!g) return ''; const a=g.a, dec=a.dec==null?3:a.dec; if(g.none) return t('Bạn chưa nhập kết quả nên chưa tự chấm được.');
  return t('Kết quả của bạn')+' '+vn(g.v,dec)+(a.u?' '+a.u:'')+'; '+t('giá trị đúng')+' '+vn(g.val,dec)+(a.u?' '+a.u:'')+'; '+t('lệch')+' '+vn(g.dev*100,1)+' % ('+t('dung sai')+' '+vn(g.tol*100,1)+' %). '+t(g.ok?'Đạt: kết quả nằm trong dung sai của dụng cụ và nhiễu đo.':'Chưa đạt: kết quả lệch quá dung sai. Xem lại các bước, cách đọc dụng cụ và phép tính.'); }
/* bảng kiểm: bước (tự động), vi phạm an toàn, mục giáo viên thêm */
function checklist(s){ const d=def(s), st=FS(s), rows=[]; if(d&&d.steps) d.steps.forEach(p=>{ const x=st[p.id]; rows.push({l:p.l,state:!x?'miss':x.order?'order':'ok'}); });
  V(s).filter(v=>v.kind==='safety').forEach(v=>rows.push({l:t('An toàn')+': '+t(v.l||v.m),state:'vio'}));
  /* giai đoạn 5, mục 5.3: ở KHTN 6–7 (mức k6, k79), cách đặt mắt khi đọc ở ô Cận cảnh được tính vào bảng kiểm */
  { const rd=J(s).filter(e=>e.k==='read'), lv=window.MEAS?MEAS.level(s.subj,key(s)):''; if(rd.length&&(lv==='k6'||lv==='k79')) rows.push({l:'Đặt mắt ngang vạch, nhìn vuông góc khi đọc dụng cụ',state:rd.every(e=>e.ok)?'ok':'tech'}); } if(d&&d.check) d.check.forEach(l=>rows.push({l:l,state:'self'})); return rows; }
/* ---------- giao diện: thanh Quy trình, chuông sự cố ---------- */
let host=null, alarmEl=null, aT=0;
function alarm(v){ const m=$('#bdMain'); if(!m) return; if(!alarmEl){ alarmEl=document.createElement('div'); alarmEl.className='lf-alarm'; alarmEl.setAttribute('role','alert'); alarmEl.addEventListener('click',()=>{ alarmEl.hidden=true; }); m.appendChild(alarmEl); }
  alarmEl.innerHTML='<b>'+esc(t('Sự cố an toàn'))+'</b><span>'+esc(t(v.m))+'</span>'+(v.why?'<small>'+esc(t(v.why))+'</small>':''); alarmEl.hidden=false; clearTimeout(aT); aT=setTimeout(()=>{ alarmEl.hidden=true; },7000); }
function ensure(){ if(host) return host; const cv=$('#bdCv'); if(!cv) return null; host=document.createElement('div'); host.className='lflow'; host.id='bdFlow'; host.setAttribute('aria-label',t('Quy trình'));
  const help=$('#bdMain .bhelp'); (help||cv).insertAdjacentElement('afterend',host);
  host.addEventListener('click',onClick); host.addEventListener('input',onInput); return host; }
function onClick(e){ const s=BENCH.S(); if(!s) return; const b=e.target.closest('button'); if(!b) return;
  if(b.dataset.lf==='ppe'){ if(BENCH.done(s)) return; const v=!ppe(s); if(v) s.x[K(s,'ppe')]=1; else delete s.x[K(s,'ppe')]; log(s,{k:'ppe',v:v}); BENCH.change(); return; }
  if(b.dataset.lfm){ s.x[K(s,'fm')]=b.dataset.lfm; BENCH.change(true); return; }
  if(b.dataset.lfs!=null){ if(BENCH.done(s)) return; const d=def(s), p=d&&d.steps[+b.dataset.lfs]; if(!p||!p.manual) return; const st=FS(s); if(st[p.id]) return;
    const g=gate(s); if(g&&+b.dataset.lfs>+g.after){ toast(t('Trả lời câu hỏi ở thanh Quy trình trước khi làm tiếp.')); return; }
    log(s,{k:'step',l:p.l}); const n=J(s).slice(-1)[0].n; st[p.id]={n:n,manual:true}; const miss=(p.after||[]).filter(a=>!st[a]); if(miss.length){ st[p.id].order=miss; vio(s,{id:'order_'+p.id,kind:'order',l:p.l,m:t('Làm sai thứ tự')+': “'+L(p.l)+'” '+t('trước khi')+' “'+miss.map(a=>L((d.steps.find(q=>q.id===a)||{}).l||'')).join('”, “')+'”.'}); }
    BENCH.change(); return; }
  if(b.dataset.lfg!=null){ const g=gate(s); if(!g) return; if(+b.dataset.lfg===+g.a){ const ok=s.x[K(s,'gt')]||(s.x[K(s,'gt')]={}); ok[g.i]=1; BENCH.note(t('Trả lời đúng câu hỏi')+': '+g.q,'good'); BENCH.change(); } else { toast(t('Chưa đúng. Đọc lại bước vừa làm rồi chọn lại.')); } return; } }
let iT=0; function onInput(e){ const s=BENCH.S(); if(!s) return; const el=e.target; if(el.id==='lfAns') s.x[K(s,'ans')]=el.value; else if(el.id==='lfPlan') s.x[K(s,'pa')]=el.value; else return; clearTimeout(iT); iT=setTimeout(()=>{ BENCH.save(); evalSteps(s); },500); }
function render(){ const s=BENCH.S(), h=ensure(); if(!h) return; const show=active(s)&&!!key(s)||(active(s)&&s.items.some(o=>o.bench===s.bench));
  h.hidden=!show; if(!show){ h.innerHTML=''; return; } evalSteps(s); /* bước có thể xong do thao tác không ghi nhật kí (ví dụ nhỏ buret) */
  const d=def(s), done=BENCH.done(s), st=FS(s), mode=s.x[K(s,'fm')]||'guide', vis=V(s), g=gate(s), dis=done?' disabled':'';
  let o='<div class="lf-head"><b>'+esc(t('Quy trình'))+'</b>'+(d&&d.scen?'<span class="tag">'+esc(t('Kịch bản của giáo viên'))+': '+esc(scen(s).n||'')+'</span>':'')+
    '<div class="seg lf-mode" role="group" aria-label="'+esc(t('Chế độ'))+'"><button class="btn sm" data-lfm="guide" aria-pressed="'+(mode==='guide')+'">'+esc(t('Làm theo hướng dẫn'))+'</button><button class="btn sm" data-lfm="design" aria-pressed="'+(mode==='design')+'">'+esc(t('Tự thiết kế phương án'))+'</button></div>'+
    '<button class="btn sm lf-ppe" data-lf="ppe" aria-pressed="'+ppe(s)+'"'+dis+'>'+esc(t(ppe(s)?'Đã đeo kính bảo hộ':'Chưa đeo kính bảo hộ'))+'</button></div>';
  if(mode==='design') o+='<label class="lf-plan"><span>'+esc(t('Phương án của bạn (mỗi dòng một bước)'))+'</span><textarea id="lfPlan" rows="3"'+dis+'>'+esc(s.x[K(s,'pa')]||'')+'</textarea></label><p class="hint lf-note">'+esc(t('Chọn Làm theo hướng dẫn để xem lại các bước của bài. Các vi phạm an toàn vẫn được ghi lại.'))+'</p>';
  else if(d&&d.steps&&d.steps.length){ const nowI=d.steps.findIndex(p=>!st[p.id]);
    o+=(d.scen?'':'<h4 class="lf-h">'+esc(t('Cách thực hiện'))+'</h4>')+'<ol class="lf-steps">'+d.steps.map((p,i)=>{ const x=st[p.id], cls=x?(x.order?'bad':'ok'):i===nowI?'now':'', rq=!x&&/r>=(\d+)/.exec(p.dk||''), so=rq&&+rq[1]>1?Math.min(rowsNow(s),+rq[1])+'/'+rq[1]:''; return '<li class="'+cls+'">'+(p.manual&&!x&&!done?'<button class="lf-tick" data-lfs="'+i+'" title="'+esc(t('Đánh dấu đã làm bước này'))+'">'+(i+1)+'</button>':'<i>'+(x?(x.order?'!':'✓'):i+1)+'</i>')+'<span>'+esc(L(p.l))+(so?' <b class="lf-n">'+so+'</b>':'')+'</span></li>'; }).join('')+'</ol>'; }
  else o+='<p class="hint lf-note">'+esc(t('Bài tự lắp không có sẵn các bước. Chọn Tự thiết kế phương án để viết các bước của bạn. Các vi phạm an toàn vẫn được ghi lại.'))+'</p>';
  if(g&&!done) o+='<div class="lf-gate"><b>'+esc(t('Câu hỏi'))+'</b><p>'+esc(g.q)+'</p><div class="row">'+(g.o||[]).map((x,i)=>'<button class="btn sm" data-lfg="'+i+'">'+esc(x)+'</button>').join('')+'</div></div>';
  if(d&&d.kq&&d.kq.length) o+='<div class="lf-kq"><h4 class="lf-h">'+esc(t('Kết quả cần ghi nhận'))+'</h4><ul>'+d.kq.map(x=>'<li>'+esc(L(x))+'</li>').join('')+'</ul></div>';
  if(d&&d.answer){ const a=d.answer; o+='<div class="lf-ans"><label for="lfAns">'+esc(t('Kết quả của bạn'))+': '+esc(t(a.l))+'</label><input id="lfAns" inputmode="decimal" autocomplete="off" value="'+esc(String(s.x[K(s,'ans')]||''))+'"'+dis+'><span>'+esc(a.u||'')+'</span></div>';
    if(done){ const gr=grade(s); if(gr) o+='<p class="msg '+(gr.none?'':gr.ok?'good':'bad')+'">'+esc(gradeText(gr))+'</p>'; } else o+='<p class="hint lf-note">'+esc(t('Kết quả được so với ẩn số của máy này sau khi bấm Kết thúc và xem đáp án.'))+'</p>'; }
  if(vis.length) o+='<ul class="lf-vio">'+vis.map(v=>'<li>'+esc(v.kind==='order'?v.m:t('Sự cố an toàn')+': '+t(v.m))+(v.why?' <small>'+esc(t(v.why))+'</small>':'')+'</li>').join('')+'</ul>';
  if(done&&window.MEAS) o+='<p class="hint lf-note">'+esc(MEAS.sysInfo(s))+'</p>';
  const ae=document.activeElement, fid=ae&&h.contains(ae)?ae.id:'', pos=fid&&ae.selectionStart;
  h.innerHTML=o; if(fid){ const f=h.querySelector('#'+fid); if(f){ f.focus(); try{ f.setSelectionRange(pos,pos); }catch(e){} } } }
window.LABFLOW={ quyTrinh:quyTrinh, nhan:L, ds:m=>R.flow[m]||{}, flow:(k,m)=>{ R.flow[k]=Object.assign(R.flow[k]||{},m); }, rules:(k,a)=>{ R.rules[k]=(R.rules[k]||[]).concat(a); }, def:def, pre:pre, ev:log, say:say, blocked:blocked, allowed:allowed, render:render,
  journal:J, violations:V, steps:FS, checklist:checklist, grade:grade, gradeText:gradeText, ppe:ppe, key:K, active:active, scen:scen, evalSteps:evalSteps,
  setPpe:(s,v)=>{ if(v) s.x[K(s,'ppe')]=1; else delete s.x[K(s,'ppe')]; log(s,{k:'ppe',v:!!v}); } };
})();
