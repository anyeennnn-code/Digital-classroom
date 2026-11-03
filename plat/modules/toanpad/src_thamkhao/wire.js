/* ----- danh mục, đơn vị góc, sự kiện ----- */
function renderCatalog(q){
  const box=$('#catalog'); box.innerHTML=''; q=(q||'').trim().toLowerCase();
  const rowsOf=list=>{ const c=document.createElement('div'); c.className='cat';
    list.forEach(r=>{ const d=document.createElement('div'); d.innerHTML='<code>'+esc(r.syn)+'</code><span class="d">'+esc(r.d)+'</span>';
      const b=document.createElement('button'); b.className='btn key'; b.textContent='Thử'; b.title=r.ex; b.addEventListener('click',()=>{ $('#casIn').value=r.ex; synHint(); runCmd(r.ex); });
      c.appendChild(d); c.appendChild(b); }); return c; };
  if(q){ const hits=REG.filter(r=>(r.name+' '+r.syn+' '+r.d+' '+r.al+' '+r.g).toLowerCase().indexOf(q)>=0); if(!hits.length){ box.innerHTML='<span class="hint">Không có lệnh nào khớp với "'+esc(q)+'".</span>'; return; } box.appendChild(rowsOf(hits)); return; }
  const groups=[]; REG.forEach(r=>{ let g=groups.find(z=>z.g===r.g); if(!g){ g={g:r.g,l:[]}; groups.push(g); } g.l.push(r); });
  groups.forEach((g,i)=>{ const det=document.createElement('details'); det.className='catg'; if(!i) det.open=true; const h=document.createElement('summary'); h.textContent=g.g+' ('+g.l.length+')'; det.appendChild(h); det.appendChild(rowsOf(g.l)); box.appendChild(det); });
}
$('#catN').textContent=String(new Set(REG.map(r=>r.name.toLowerCase())).size);
$('#catQ').addEventListener('input',e=>renderCatalog(e.target.value));
renderCatalog('');
$$('[data-ang]').forEach(b=>b.addEventListener('click',()=>{ angDeg=b.dataset.ang==='deg'; $$('[data-ang]').forEach(x=>x.setAttribute('aria-selected',String(x===b))); if(inited.graph){ try{ redraw(); }catch(e){} } }));
$('#casIn').addEventListener('input',()=>{ acUpdate(); synHint(); });
$('#casIn').addEventListener('click',()=>{ synHint(); });
$('#casIn').addEventListener('keyup',e=>{ if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key==='Home'||e.key==='End'){ acUpdate(); synHint(); } });
$('#casIn').addEventListener('keydown',e=>{
  const open=acDrop&&acItems.length>0;
  if(open&&(e.key==='ArrowDown'||e.key==='ArrowUp')){ e.preventDefault(); const n=acItems.length; acIdx=e.key==='ArrowDown'?(acIdx+1)%n:(acIdx<=0?n-1:acIdx-1); acPaint(); return; }
  if(open&&e.key==='Tab'){ e.preventDefault(); acPick(acIdx<0?0:acIdx); return; }
  if(open&&e.key==='Escape'){ acHide(); return; }
  if(e.key==='Enter'){ if(open&&acIdx>=0){ e.preventDefault(); acPick(acIdx); return; } acHide(); runCmd($('#casIn').value); }
});
$('#casIn').addEventListener('blur',()=>{ setTimeout(acHide,180); });
$('#casAc').addEventListener('pointerdown',e=>{ const b=e.target.closest?e.target.closest('button'):null; if(b){ e.preventDefault(); acPick(+b.dataset.k); } });
$('#casGo').addEventListener('click',()=>{ acHide(); runCmd($('#casIn').value); });
$('#casClear').addEventListener('click',()=>{ $('#hist').innerHTML=''; });
INIT.cas=function(){
  renderDefs(); synHint();
  runCmd('integral(x^2, x, 0, 3)');
  runCmd('diff(x^2*sin(x), x)');
  runCmd('factor(x^3-6x^2+11x-6)');
  runCmd('solve(2x^2+3x-4=0, x)');
};

