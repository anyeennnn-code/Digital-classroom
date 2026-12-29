/* ===== Thí nghiệm STEM: khai báo bài tự lắp, biết bài đã lưu hay chưa (docs/stem/SPEC-TU-LAP.md mục 5.1, 5.2, 5.5) =====
   Tên, mục đích, điều muốn kiểm tra lưu ở s.x['kb_<bàn>'] = {t, m, k}, đi cùng bài đã lưu. s.x['luu_<bàn>'] là dấu của bài ở lần lưu, mở gần nhất.
   Chữ người dùng ghi luôn qua esc() và nằm trong vùng data-noi18n. window.STEM_KB: hoi(o) hộp Thí nghiệm mới · dat(bàn, v) · lay(bàn) · sua() · chu() dòng chú thích cho NoteMath · chuaLuu(bàn). */
if(window.DANH_MUC&&window.STEMX) window.STEM_KB=(function(){
const C=LabCore, U=LabShell, t=(x,v)=>I18N.t(x,v), CAP={thcs:'THCS',thpt:'THPT'}, DAI={t:80,m:300,k:300}, BN=()=>C.def('stem').benches;
const cat=(x,n)=>String(x||'').replace(/\s+/g,' ').trim().slice(0,n);
const lay=b=>{ const s=C.ST.stem; return s&&s.x['kb_'+b]||null; };
/* o: {c, b} chọn sẵn; {sua:true, v} sửa khai báo đang có. Trả về {c, b, v} hoặc null; bấm Bỏ qua thì v = null */
async function hoi(o){ const v=o.v||{}, op=(L,x,d)=>'<option value="">'+esc(t(d))+'</option>'+L.map(a=>'<option value="'+a[0]+'"'+(a[0]===x?' selected':'')+'>'+esc(t(a[1]))+'</option>').join('');
  const o1=(k,l,vd)=>'<label>'+esc(t(l))+(k==='t'?'<input type="text" data-k="t"':'<textarea rows="2" data-k="'+k+'"')+' maxlength="'+DAI[k]+'" placeholder="'+esc(t('Ví dụ: {x}',{x:t(vd)}))+'"'+(k==='t'?' value="'+esc(v.t||'')+'">':'>'+esc(v[k]||'')+'</textarea>')+'</label>';
  const h='<div class="stkb" data-noi18n>'+(o.sua?'':'<div class="stkb-2"><label>'+esc(t('Cấp học'))+'<select data-k="c">'+op(Object.keys(CAP).map(k=>[k,CAP[k]]),o.c,'Chọn cấp học')+'</select></label><label>'+esc(t('Nhóm hoạt động'))+'<select data-k="b">'+op(BN(),o.b,'Chọn nhóm hoạt động')+'</select></label></div>')
    +o1('t','Tên thí nghiệm','Vật liệu nào giữ nóng lâu hơn?')+o1('m','Mục đích','So sánh khả năng cách nhiệt của xốp và vải nỉ.')+o1('k','Điều muốn kiểm tra','Cùng độ dày, vách xốp giữ nhiệt tốt hơn vách nỉ.')+(o.sua?'':'<p class="hint">'+esc(t('Ba ô chữ không bắt buộc, sửa lại được trong khi lắp.'))+'</p>')+'</div>';
  const doc=(d,k)=>{ const g=n=>{ const e=d.querySelector('[data-k='+n+']'); return e?e.value:''; }; return {c:g('c'),b:g('b'),v:k==='bo'?null:{t:cat(g('t'),DAI.t),m:cat(g('m'),DAI.m),k:cat(g('k'),DAI.k)}}; };
  const r=await LUU_BAI.hop(t(o.sua?'Mục đích của bài đang lắp':'Thí nghiệm mới'),h,o.sua?[['ok',t('Xong'),'pri']]:[['ok',t('Bắt đầu lắp'),'pri'],['bo',t('Bỏ qua, vào bàn trống')]],doc,
    {chat:true,dau:o.sua?'[data-k=t]':'select:has(option[value=""]:checked)',sau:d=>{ if(o.sua) return; const f=()=>{ const x=doc(d); d.querySelectorAll('[data-lb=ok],[data-lb=bo]').forEach(b=>{ b.disabled=!(x.c&&x.b); }); }; d.addEventListener('change',f); f(); }});
  return r?r[1]:null; }
function dat(b,v){ const s=C.S(); if(v&&(v.t||v.m||v.k)) s.x['kb_'+b]=v; else delete s.x['kb_'+b]; if(v&&v.t) s.x['title_'+b]=v.t; else if(v) delete s.x['title_'+b]; if(s.bench===b) $('#bdName').value=s.x['title_'+b]||''; C.save(); U.library(); U.updTitle(); C.change(true); }
const sua=PHS.guard('stem',async()=>{ const s=C.S(), b=s.bench, v=lay(b)||{}; const r=await hoi({sua:true,v:{t:v.t||s.x['title_'+b]||'',m:v.m,k:v.k}}); if(r) dat(b,r.v); },'sửa mục đích');
/* ---- khung mục đích phía trên bàn: cùng chỗ với khung của bài dựng sẵn ---- */
let mo=false;
const dong=(l,x)=>x?'<div class="byc-m"><span class="byc-k">'+esc(t(l))+'</span><span class="stkb-t">'+esc(x)+'</span></div>':'';
U.hook('yc',(el,goc)=>{ const s=C.S(), v=C.cur==='stem'&&!goc&&el.closest('#v-stem')?lay(s.bench):null, co=!!(v&&(v.m||v.k)); el.classList.toggle('stkb-y',co); $('#v-stem').classList.toggle('stkb-r',co); if(co) el.dataset.noi18n=''; else delete el.dataset.noi18n; if(!co) return false;
  el.classList.remove('byc-nv','byc-st'); el.hidden=false; el.classList.toggle('mo',mo); el.innerHTML='<div>'+dong('Mục đích thí nghiệm',v.m)+dong('Điều muốn kiểm tra',v.k)+'</div><div class="stkb-n"><button type="button" class="btn sm" data-kb="het" hidden></button><button type="button" class="btn sm" data-kb="sua">'+esc(t('Sửa'))+'</button></div>'; requestAnimationFrame(()=>gon(el)); return true; });
function gon(el){ const b=el.querySelector('[data-kb=het]'); if(!b) return; const dai=mo||[...el.querySelectorAll('.stkb-t')].some(x=>x.scrollHeight>x.clientHeight+2); b.hidden=!dai; b.textContent=t(mo?'Thu gọn':'Xem hết'); b.setAttribute('aria-expanded',String(mo)); }
new ResizeObserver(()=>{ const y=$('#bdYC'); if(y&&y.classList.contains('stkb-y')) gon(y); }).observe($('#bdYC'));
document.addEventListener('click',e=>{ const b=e.target.closest('#v-stem [data-kb]'); if(!b) return; if(b.dataset.kb==='het'){ mo=!mo; $('#bdYC').classList.toggle('mo',mo); gon($('#bdYC')); } else sua(); });
I18N.on(()=>{ if(C.cur==='stem'&&$('#bdYC').closest('#v-stem')) U.updTitle(); });
const chu=()=>{ const s=C.S(), v=C.cur==='stem'&&s&&!s.x['tpl_'+s.bench]?lay(s.bench):null; return v?[['Mục đích',v.m],['Điều muốn kiểm tra',v.k]].filter(a=>a[1]).map(a=>t(a[0])+': '+a[1]):[]; };
/* ---- bài tự lắp đã đổi từ lần lưu, mở gần nhất chưa ---- */
function dau(s,b){ const v=s.x['kb_'+b]||{}, j=JSON.stringify([s.items.filter(o=>o.bench===b).map(o=>[o.t,Math.round(o.x),Math.round(o.y),o.rot,o.p]),s.wires.filter(w=>w.bench===b).map(w=>[w.a,w.b]),v.m||'',v.k||'']); let h=5381; for(let i=0;i<j.length;i++) h=(h*33^j.charCodeAt(i))>>>0; return j.length+'.'+h.toString(36); }
const chuaLuu=b=>{ const s=C.ST.stem; return !!s&&!s.x['tpl_'+b]&&s.items.some(o=>o.bench===b)&&s.x['luu_'+b]!==dau(s,b); };
const danhDau=()=>{ const s=C.S(); s.x['luu_'+s.bench]=dau(s,s.bench); C.save(); };
{ const f=C.saveAs; C.saveAs=function(nm){ const s=C.S(), v=C.cur==='stem'&&s.x['kb_'+s.bench]; if(v) v.t=nm; const r=f.apply(C,arguments); if(r===true&&C.cur==='stem') danhDau(); return r; }; }
{ const f=C.loadSaved; C.loadSaved=function(){ const r=f.apply(C,arguments); if(r&&r.subj==='stem'){ const s=C.ST.stem; s.x['luu_'+s.bench]=dau(s,s.bench); } return r; }; }
return { hoi:hoi, dat:dat, lay:lay, sua:sua, chu:chu, chuaLuu:chuaLuu };
})();
