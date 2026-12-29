/* ===== Thí nghiệm ảo, Xưởng STEM → NoteMath: chụp bàn thí nghiệm (hoặc mô phỏng hoàn chỉnh) kèm số liệu vào trang NoteMath =====
   Chỉ hiện nút khi trang có phân hệ NoteMath. Hình chèn vào có "nguồn" (môn, tên bài) để bấm "Mở lại ở Thí nghiệm ảo" trong NoteMath. */
(function(){
function capture(){
  const sim=!$('#bdSim').hidden;
  const vis=el=>{ const r=el.getBoundingClientRect(); return r.width>80&&r.height>60; };
  const cv=sim?Array.from($('#simHost').querySelectorAll('canvas')).filter(vis).sort((a,b)=>b.width*b.height-a.width*a.height)[0]:$('#bdCv');
  if(!cv){ toast(I18N.t('Chưa có hình để chụp.')); return; }
  const title=(sim?$('#bdSimTitle'):$('#bdTitle')).textContent.trim();
  const cur=document.querySelector('#bdSubj [aria-selected="true"]');
  const subj=curView==='stem'?'stem':curView==='mo-phong'?BENCH.cur:(cur&&cur.dataset.k)||'';
  const s0=BENCH.S(), tpl=s0&&s0.x['tpl_'+s0.bench]; /* bài STEM lưu dưới tên riêng: nhớ cả tên bài gốc */
  const app=curView==='mo-phong'?'mophong':'lab';
  // vẽ lên nền trắng để hình rõ trên trang sổ ở cả giao diện tối
  const c=document.createElement('canvas'); c.width=cv.width; c.height=cv.height; const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,c.width,c.height); g.drawImage(cv,0,0);
  const box=sim?$('#simHost'):$('#bdOut');
  const lines=(box?box.innerText:'').split('\n').map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean).slice(0,10);
  const r=cv.getBoundingClientRect(), kb=subj==='stem'&&window.STEM_KB?STEM_KB.chu():[]; /* bài tự lắp: mục đích, điều muốn kiểm tra */
  window.NOTEMATH.insertImage(c.toDataURL('image/png'),{ w:r.width, h:r.height, source:{ app:app, subj:subj, title:title, sim:sim||undefined, tpl:subj==='stem'&&tpl&&tpl!==title?tpl:undefined }, caption:[title].concat(kb,lines).join('\n') });
}
function wire(){ if(!window.NOTEMATH) return; document.querySelectorAll('[data-tonm]').forEach(b=>{ b.hidden=false; b.addEventListener('click',PHS.guard('labcore',capture,'chụp vào NoteMath')); }); }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',wire); else setTimeout(wire);
})();
