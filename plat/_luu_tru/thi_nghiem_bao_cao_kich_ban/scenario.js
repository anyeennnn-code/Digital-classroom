/* ===== Kịch bản thí nghiệm của giáo viên (giai đoạn 4, mục 4.6; chuyên đề Hóa học 10.3) – window.LABSCEN =====
   Căn cứ: CT Hóa học, tr. 20 – “Thực hiện được các thí nghiệm ảo theo nội dung được cho trước từ giáo viên. Phân tích và lí giải được kết quả thí nghiệm ảo.”
   Giáo viên chọn bàn, bài làm sẵn, dụng cụ và hóa chất được phép (kể cả dụng cụ thừa), đặt ẩn số, viết các bước, câu hỏi chặn mốc, bảng kiểm, đáp án tự chấm.
   Kịch bản lưu ở store 'tn.kb' (tối đa 20) và xuất / nhập bằng tệp .json; học sinh bấm “Mở kịch bản từ tệp”. Không dùng máy chủ. */
(function(){
const t=x=>I18N.t(x), APP='phs-kich-ban-thi-nghiem', SUBJ='hoa';
/* ẩn số mà mô hình của bàn đọc được: khóa trong s.x và nhãn */
const HID={td:{key:'hid_td',l:'Nồng độ dung dịch cần chuẩn độ (M)',min:0.02,max:0.3}};
function list(){ return store.get('tn.kb',[]); }
function saveList(a){ store.set('tn.kb',a.slice(0,20)); }
function valid(o){ return o&&o.app===APP&&o.subj===SUBJ&&typeof o.bench==='string'&&Array.isArray(o.steps); }
function clean(o){ const D=BENCH.def(SUBJ), bens=(D.benches||[]).map(b=>b[0]); const sc={app:APP,v:1,n:String(o.n||t('Kịch bản không tên')).slice(0,120),subj:SUBJ,bench:bens.indexOf(o.bench)>=0?o.bench:bens[0],tpl:String(o.tpl||''),
   allow:(o.allow||[]).filter(x=>D.T[x]),ppe:!!o.ppe,steps:(o.steps||[]).map(String).filter(Boolean).slice(0,30),check:(o.check||[]).map(String).filter(Boolean).slice(0,30),
   gates:(o.gates||[]).filter(g=>g&&g.q&&Array.isArray(g.o)&&g.o.length>=2).map(g=>({after:Math.max(-1,Math.round(+g.after||0)),q:String(g.q),o:g.o.map(String).slice(0,6),a:Math.max(0,Math.min(g.o.length-1,Math.round(+g.a||0)))})).slice(0,10)};
  const h=HID[sc.bench]; if(h&&o.hid!=null&&o.hid!==''&&isFinite(+o.hid)) sc.hid=Math.max(h.min,Math.min(h.max,+o.hid));
  if(o.ans&&o.ans.l) sc.ans={l:String(o.ans.l),u:String(o.ans.u||''),val:o.ans.val===''||o.ans.val==null?null:+o.ans.val,tol:+o.ans.tol||5,hid:o.ans.hid&&h?h.key:''};
  return sc; }
/* học sinh mở kịch bản: lắp bàn theo kịch bản, gắn bước, lọc danh mục, đặt ẩn số */
function apply(sc){ sc=clean(sc); const go=()=>{ const D=BENCH.def(SUBJ); let i=sc.tpl?D.templates.findIndex(x=>x[0]===sc.tpl&&(x[2]||'')===sc.bench):-1;
   if(i>=0) BENCH.loadTpl(i); else { const s=BENCH.S(); BENCH.gotoBench(sc.bench); s.items=s.items.filter(o=>o.bench!==sc.bench); s.wires=s.wires.filter(w=>w.bench!==sc.bench); s.log=[]; if(D.clearBench) D.clearBench(s,sc.bench); }
   const s=BENCH.S(), b=sc.bench; if(BENCH.done(s)) BENCH.setDone(false);
   ['jr','fs','vi','ppe','ans','pa','gt','rp','fm'].forEach(k=>delete s.x[k+'_'+b]);
   if(i<0&&window.KHO) KHO.setLock(false,true); s.x['title_'+b]=sc.n; s.x['kb_'+b]=sc; const h=HID[b]; if(h&&sc.hid!=null) s.x[h.key]=sc.hid;
   BENCH.refresh(); BENCH.save(); if(window.DANH_MUC&&DANH_MUC.g&&!DANH_MUC.g.dang) DANH_MUC.g.trai(sc.steps.length||LABFLOW.def(s)?'flow':'cat'); BENCH.note(t('Đã mở kịch bản')+' “'+sc.n+'”.','good'); toast(t('Đã mở kịch bản')+' “'+sc.n+'”.'); };
  const btn=document.querySelector('#bdSubj [data-k="'+SUBJ+'"]'); if(BENCH.cur!==SUBJ&&btn){ btn.click(); setTimeout(go,80); } else go(); }
function exportFile(sc){ const name='kich-ban-'+String(sc.n).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,50)+'.json', blob=new Blob([JSON.stringify(sc,null,1)],{type:'application/json'});
  window.__labScen={name:name,json:JSON.stringify(sc)};
  const fallback=()=>{ const u=URL.createObjectURL(blob), a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); toast(t('Đã tạo')+' '+name); };
  return cap('downloads').then(dl=>{ if(dl) return dl.save({filename:name,data:blob}).then(()=>toast(t('Đã tạo')+' '+name)).catch(er=>{ if(!er||er.code!=='declined') toast(t('Không lưu được tệp: ')+((er&&er.message)||er)); }); fallback(); }).catch(fallback); }
function readFile(f){ return f.text().then(txt=>{ let o; try{ o=JSON.parse(txt); }catch(e){ throw new Error(t('Tệp không phải JSON hợp lệ.')); } if(!valid(o)) throw new Error(t('Tệp này không phải kịch bản thí nghiệm của BITEX EduHub.')); return clean(o); }); }
/* ---------- hộp thoại ---------- */
let dlg=null;
function form(sc){ const D=BENCH.def(SUBJ), e=esc, b=sc.bench||(D.benches||[])[0][0], h=HID[b];
  const cats=(D.cats||[]).filter(c=>(c.bench||D.benches[0][0])===b), tpls=D.templates.filter(x=>(x[2]||'')===b);
  const g=sc.gates&&sc.gates.length?sc.gates:[{after:0,q:'',o:[],a:0}];
  return '<div class="lks-form" data-bench="'+e(b)+'">'+
   '<label>'+e(t('Tên kịch bản'))+'<input data-k="n" value="'+e(sc.n||'')+'"></label>'+
   '<label>'+e(t('Bàn'))+'<select data-k="bench">'+(D.benches||[]).map(x=>'<option value="'+e(x[0])+'"'+(x[0]===b?' selected':'')+'>'+e(t(x[1]))+'</option>').join('')+'</select></label>'+
   '<label>'+e(t('Bài làm sẵn trên bàn'))+'<select data-k="tpl"><option value="">'+e(t('Bàn trống'))+'</option>'+tpls.map(x=>'<option value="'+e(x[0])+'"'+(x[0]===sc.tpl?' selected':'')+'>'+e(t(x[0]))+'</option>').join('')+'</select></label>'+
   '<fieldset><legend>'+e(t('Dụng cụ và hóa chất được phép (không chọn = được dùng tất cả)'))+'</legend><div class="lks-allow">'+cats.map(c=>c.items.map(x=>'<label><input type="checkbox" data-allow="'+e(x)+'"'+((sc.allow||[]).indexOf(x)>=0?' checked':'')+'>'+e(t(D.T[x].n))+'</label>').join('')).join('')+'</div></fieldset>'+
   (h?'<label>'+e(t(h.l))+'<input data-k="hid" inputmode="decimal" value="'+e(sc.hid!=null?String(sc.hid):'')+'" placeholder="'+e(t('Để trống: mỗi máy một ẩn số riêng'))+'"></label>':'')+
   '<label class="lks-row"><input type="checkbox" class="gx-t" data-k="ppe"'+(sc.ppe?' checked':'')+'>'+e(t('Bắt buộc đeo kính bảo hộ'))+'</label>'+
   '<label>'+e(t('Các bước (mỗi dòng một bước)'))+'<textarea data-k="steps" rows="5">'+e((sc.steps||[]).join('\n'))+'</textarea></label>'+
   '<fieldset><legend>'+e(t('Câu hỏi chặn mốc'))+'</legend><div class="lks-gates">'+g.map((x,i)=>gateRow(x,i)).join('')+'</div><button class="btn sm" data-addgate>'+e(t('Thêm câu hỏi'))+'</button></fieldset>'+
   '<label>'+e(t('Bảng kiểm thêm (mỗi dòng một mục)'))+'<textarea data-k="check" rows="3">'+e((sc.check||[]).join('\n'))+'</textarea></label>'+
   '<fieldset><legend>'+e(t('Đáp án tự chấm'))+'</legend><div class="lks-ans"><label>'+e(t('Đại lượng'))+'<input data-a="l" value="'+e(sc.ans?sc.ans.l:'')+'"></label><label>'+e(t('Đơn vị'))+'<input data-a="u" value="'+e(sc.ans?sc.ans.u:'')+'"></label><label>'+e(t('Giá trị đúng'))+'<input data-a="val" inputmode="decimal" value="'+e(sc.ans&&sc.ans.val!=null?String(sc.ans.val):'')+'"></label><label>'+e(t('Dung sai (%)'))+'<input data-a="tol" inputmode="decimal" value="'+e(sc.ans?String(sc.ans.tol):'5')+'"></label>'+(h?'<label class="lks-row"><input type="checkbox" class="gx-t" data-a="hid"'+(sc.ans&&sc.ans.hid?' checked':'')+'>'+e(t('Lấy ẩn số làm giá trị đúng'))+'</label>':'')+'</div></fieldset>'+
   '<div class="row"><button class="btn pri" data-savesc>'+e(t('Lưu kịch bản'))+'</button><button class="btn" data-expsc>'+e(t('Tải tệp kịch bản (.json)'))+'</button><button class="btn go" data-trysc>'+e(t('Mở cho học sinh làm'))+'</button></div></div>'; }
function gateRow(g,i){ const e=esc; return '<div class="lks-gate"><label>'+e(t('Sau bước số'))+'<input data-g="after" inputmode="numeric" value="'+e(String((+g.after||0)+1))+'"></label><label>'+e(t('Câu hỏi'))+'<input data-g="q" value="'+e(g.q||'')+'"></label><label>'+e(t('Các lựa chọn (ngăn bằng dấu ;)'))+'<input data-g="o" value="'+e((g.o||[]).join('; '))+'"></label><label>'+e(t('Đáp án số'))+'<input data-g="a" inputmode="numeric" value="'+e(String((+g.a||0)+1))+'"></label></div>'; }
function read(root){ const v=k=>{ const el=root.querySelector('[data-k="'+k+'"]'); return el?(el.type==='checkbox'?el.checked:el.value):''; }, lines=x=>String(x).split('\n').map(y=>y.trim()).filter(Boolean);
  const ans={}; root.querySelectorAll('[data-a]').forEach(el=>{ ans[el.dataset.a]=el.type==='checkbox'?el.checked:el.value.replace(',','.'); });
  const gates=Array.from(root.querySelectorAll('.lks-gate')).map(r=>{ const q=k=>r.querySelector('[data-g="'+k+'"]').value; return {after:(+q('after')||1)-1,q:q('q').trim(),o:q('o').split(';').map(x=>x.trim()).filter(Boolean),a:(+q('a')||1)-1}; });
  return clean({app:APP,subj:SUBJ,n:v('n'),bench:v('bench'),tpl:v('tpl'),allow:Array.from(root.querySelectorAll('[data-allow]:checked')).map(x=>x.dataset.allow),ppe:v('ppe'),hid:String(v('hid')).replace(',','.'),steps:lines(v('steps')),check:lines(v('check')),gates:gates,ans:ans.l?ans:null}); }
function savedHtml(){ const a=list(), e=esc; if(!a.length) return '<p class="hint">'+e(t('Chưa có kịch bản nào được lưu trên máy này.'))+'</p>';
  return '<ul class="lks-list">'+a.map((sc,i)=>'<li><b>'+e(sc.n)+'</b><span>'+e(t((BENCH.def(SUBJ).benches.find(x=>x[0]===sc.bench)||['',sc.bench])[1]))+' · '+sc.steps.length+' '+e(t('bước'))+'</span><div class="row"><button class="btn sm go" data-run="'+i+'">'+e(t('Mở cho học sinh làm'))+'</button><button class="btn sm" data-edit="'+i+'">'+e(t('Sửa'))+'</button><button class="btn sm" data-exp="'+i+'">'+e(t('Tải tệp'))+'</button><button class="btn sm" data-del="'+i+'">'+e(t('Xóa'))+'</button></div></li>').join('')+'</ul>'; }
function open(){ close(); const e=esc; dlg=document.createElement('div'); dlg.className='lrep-scrim'; let edit=-1;
  dlg.innerHTML='<div class="lrep lks" tabindex="-1" style="outline:0" role="dialog" aria-modal="true" aria-labelledby="lksT"><div class="lrep-h"><b id="lksT">'+e(t('Kịch bản thí nghiệm'))+'</b><button class="btn sm" data-x>'+e(t('Đóng'))+'</button></div>'+
   '<section><h4>'+e(t('Học sinh: mở kịch bản giáo viên gửi'))+'</h4><label class="btn" style="cursor:pointer">'+e(t('Mở kịch bản từ tệp'))+'<input type="file" accept=".json,application/json" data-file hidden></label></section>'+
   '<section><h4>'+e(t('Giáo viên: kịch bản đã lưu trên máy này'))+'</h4><div class="lks-saved">'+savedHtml()+'</div></section>'+
   '<section><h4 class="lks-ft">'+e(t('Soạn kịch bản mới'))+'</h4><div class="lks-box">'+form({n:'',bench:'td',steps:[],ppe:true})+'</div><p class="hint">'+e(t('Kịch bản lưu trên trình duyệt này. Tải tệp .json rồi gửi cho học sinh bằng cách lớp đang dùng (Zalo, email…).'))+'</p></section></div>';
  document.body.appendChild(dlg); dlg.querySelector('.lks').focus({preventScroll:true}); const box=dlg.querySelector('.lks-box');
  const reform=sc=>{ box.innerHTML=form(sc); };
  dlg.addEventListener('change',ev=>{ const el=ev.target; if(el.matches('[data-file]')&&el.files[0]){ readFile(el.files[0]).then(sc=>{ close(); apply(sc); }).catch(er=>toast(er.message)); }
    if(el.matches('[data-k="bench"]')){ const sc=read(box.querySelector('.lks-form')); sc.bench=el.value; sc.tpl=''; sc.allow=[]; reform(sc); } });
  dlg.addEventListener('click',ev=>{ const b=ev.target.closest('button'); if(ev.target===dlg||(b&&b.matches('[data-x]'))){ close(); return; } if(!b) return; const all=list();
    if(b.matches('[data-addgate]')){ ev.preventDefault(); const gs=box.querySelector('.lks-gates'); gs.insertAdjacentHTML('beforeend',gateRow({after:0,q:'',o:[],a:0},gs.children.length)); return; }
    if(b.matches('[data-savesc],[data-expsc],[data-trysc]')){ const sc=read(box.querySelector('.lks-form')); if(!sc.steps.length){ toast(t('Viết ít nhất một bước cho kịch bản.')); return; }
      if(b.matches('[data-savesc]')){ if(edit>=0) all[edit]=sc; else all.unshift(sc); saveList(all); edit=-1; dlg.querySelector('.lks-saved').innerHTML=savedHtml(); toast(t('Đã lưu kịch bản')+' “'+sc.n+'”.'); }
      if(b.matches('[data-expsc]')) exportFile(sc); if(b.matches('[data-trysc]')){ close(); apply(sc); } return; }
    const i=+(b.dataset.run||b.dataset.edit||b.dataset.exp||b.dataset.del); if(!(i>=0&&all[i])) return;
    if(b.dataset.run!=null){ close(); apply(all[i]); } else if(b.dataset.edit!=null){ edit=i; reform(all[i]); dlg.querySelector('.lks-ft').scrollIntoView({block:'start'}); } else if(b.dataset.exp!=null) exportFile(all[i]); else if(b.dataset.del!=null){ all.splice(i,1); saveList(all); dlg.querySelector('.lks-saved').innerHTML=savedHtml(); } });
  dlg.addEventListener('keydown',ev=>{ if(ev.key==='Escape') close(); }); }
function close(){ if(dlg){ dlg.remove(); dlg=null; if(btn&&btn.isConnected) btn.focus({preventScroll:true}); } }
let btn=null;
function sync(){ if(!btn){ const ref=$('#bdName'); if(!ref) return; btn=document.createElement('button'); btn.className='btn sm'; btn.id='bdScen'; btn.type='button'; btn.textContent='Kịch bản'; btn.title='Soạn kịch bản cho học sinh hoặc mở kịch bản giáo viên gửi'; btn.addEventListener('click',PHS.guard('thinghiem',open,'kịch bản')); ref.insertAdjacentElement('beforebegin',btn); }
  const s=BENCH.S(); btn.hidden=!(s&&LABFLOW.active(s)&&s.subj===SUBJ); }
const r0=LABFLOW.render; LABFLOW.render=function(){ r0.apply(this,arguments); sync(); };
window.LABSCEN={ open:open, close:close, apply:apply, clean:clean, valid:valid, list:list, exportFile:exportFile, readFile:readFile, APP:APP };
})();
