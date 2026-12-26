/* ===== Thanh 3 bước của bàn thí nghiệm (giao diện C, phiên bản 64) =====
   Đặt đầu .bwrap (#bdWrap) nên đi theo bàn khi bàn được gắn sang phân hệ STEM.
   Thí nghiệm ảo: Chọn bài → Đo và ghi số liệu → Kết luận; STEM (giai đoạn 7): Chọn đề tài → Thiết kế → Chế tạo và chạy thử → Đánh giá, cải tiến –
   bước STEM do window.STEMFLOW.stage() (stem/phan_loai.js) tính; không có module stem thì dùng cách suy ra 3 bước như cũ.
   Bước tự suy ra: chưa mở bài, bàn trống → bước 1; đã mở bài hoặc có thiết bị trên bàn → bước 2;
   khung kết quả (#bdOut) có kết luận “Đạt” / “Chưa đạt”, hoặc đã bấm Kết thúc và xem đáp án (BENCH.done()) → bước 3. Chỉ đọc DOM và BENCH.S(), không đổi trạng thái bàn. */
(function(){
const wrap=$('#bdWrap'); if(!wrap) return;
const bar=document.createElement('div'); bar.className='bsteps'; bar.id='bdSteps'; bar.setAttribute('aria-label','Tiến trình bài thí nghiệm');
wrap.insertBefore(bar,wrap.firstChild);
const LAB={ tu:['Chọn môn, chủ đề','Lắp và đo','Kết luận'], tn:['Chọn bài','Đo và ghi số liệu','Kết luận'], stem:['Chọn đề tài','Thiết kế','Chế tạo và chạy thử','Đánh giá, cải tiến'], stem3:['Chọn đề tài','Lắp và chạy thử','Đánh giá, cải tiến'] };
const t=s=>(window.I18N?I18N.t(s):s);
let last='';
function stage(){
  const title=($('#bdTitle')||{}).textContent||'', o=$('#bdOut'), out=o?(o.innerText||o.textContent||''):''; /* innerText giữ ranh giới khối (“2,3 m/s” rồi “Đạt:” ở hai dòng) */
  let items=0; try{ const s=typeof BENCH!=='undefined'&&BENCH.S&&BENCH.S(); items=s&&s.items?s.items.length:0; }catch(e){}
  const opened=(title&&title!=='Thí nghiệm tự lắp'&&title!==t('Thí nghiệm tự lắp'))||items>0;
  if(!opened) return 1;
  try{ if(typeof BENCH!=='undefined'&&BENCH.done&&BENCH.done()) return 3; }catch(e){} /* đã bấm Kết thúc và xem đáp án */
  return /(^|[\s(:.])(Đạt|Chưa đạt|Pass|Not yet)([\s.:,)]|$)/.test(out)?3:2;
}
function render(){
  let k=wrap.closest('#v-stem')?'stem':'tn', n; if(k==='stem'&&window.STEMFLOW){ try{ n=STEMFLOW.stage(); }catch(e){ n=stage(); k='stem3'; } } else { if(k==='stem') k='stem3'; n=stage(); } if(k==='stem'&&window.KHO&&KHO.none) n=1; if(k==='tn'&&window.KHO&&(KHO.none||KHO.self())){ k='tu'; n=KHO.none?1:Math.max(2,n); } const L=LAB[k], sig=k+n+(window.I18N&&I18N.lang?I18N.lang():'');
  if(sig===last) return; last=sig;
  bar.dataset.step=n;
  bar.innerHTML=L.map((s,i)=>{ const st=i+1<n||(n===L.length&&i===L.length-1)?'done':i+1===n?'now':'';
    return (i?'<span class="bs-line" aria-hidden="true"></span>':'')+'<span class="bs '+st+'"'+(st==='now'?' aria-current="step"':'')+'><i aria-hidden="true">'+(st==='done'?'✓':i+1)+'</i>'+esc(t(s))+'</span>'; }).join('');
}
let q=0; const sched=()=>{ if(q) return; q=requestAnimationFrame(()=>{ q=0; render(); }); };
new MutationObserver(sched).observe(wrap,{subtree:true,childList:true,characterData:true});
addEventListener('hashchange',()=>setTimeout(()=>{ last=''; sched(); },60));
if(window.I18N&&I18N.on) I18N.on(()=>{ last=''; sched(); });
render();
window.BENCH_STEPS={ stage:stage, render:()=>{ last=''; render(); } };
})();
