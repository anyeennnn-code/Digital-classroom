function loadTpl(i){ const tpl=DEF[cur].templates[+i]; let s;
  if(tpl[2]){ s=S(); s.items=s.items.filter(o=>o.bench!==tpl[2]); s.wires=s.wires.filter(w=>w.bench!==tpl[2]); s.bench=tpl[2]; s.sel=null; s.selW=null; s.log=[]; if(DEF[cur].clearBench) DEF[cur].clearBench(s,tpl[2]); }
  else { s=fresh(cur); ST[cur]=s; }
  tpl[1](s); s.x['title_'+(tpl[2]||'')]=tpl[0]; if(DEF[cur].init) DEF[cur].init(s); exitSim(); open(cur); toast('Đã mở “'+tpl[0]+'”.'); }
/* ---- thư viện "Bài thí nghiệm": mẫu lắp trên bàn + mô phỏng hoàn chỉnh + bài đã lưu ---- */
const SIMB={pend:'song',proj:'co'};
let simK=null, leftTab=store.get('bench.left','lib');
function libEntries(){ const d=DEF[cur], E=[]; (d.templates||[]).forEach((t,i)=>E.push({k:'tpl',i:i,n:t[0],g:t[2]||'',sub:'Lắp trên bàn'}));
  ((window.LAB&&LAB.SIMS)||[]).filter(x=>x.s===cur).forEach(x=>E.push({k:'sim',id:x.k,n:x.n,g:d.benches?(SIMB[x.k]||d.benches[0][0]):'__sim',sub:'Mô phỏng hoàn chỉnh',d:x.d}));
  return E; }
function library(){ const box=$('#bdLib'); if(!box||!cur) return; const d=DEF[cur], s=S(), q=leftTab==='lib'?($('#bdQ').value||'').trim().toLowerCase():'', E=libEntries().filter(e=>!q||e.n.toLowerCase().indexOf(q)>=0||(e.d||'').toLowerCase().indexOf(q)>=0);
  const curTitle=s.x['title_'+(d.benches?s.bench:'')];
  const item=e=>{ const act=e.k==='sim'?simK===e.id:(!simK&&e.n===curTitle&&(!d.benches||e.k==='saved'||e.g===s.bench)); return '<button type="button" class="litem k-'+(e.k==='sim'?'sim':e.k==='saved'?'saved':'bench')+'" data-lk="'+e.k+'" data-li="'+(e.k==='sim'?e.id:e.i)+'" aria-current="'+act+'"'+(e.d?' title="'+esc(e.d)+'"':'')+'>'+esc(e.n)+'<small>'+esc(e.sub)+'</small></button>'; };
  const groups=d.benches?d.benches.map(b=>[b[0],b[1]]):[['','Lắp trên bàn thí nghiệm'],['__sim','Mô phỏng hoàn chỉnh']];
  const saved=store.get('bench.saved',[]).map((it,i)=>({k:'saved',i:i,n:it.n,subj:it.subj,sub:'Đã lưu'+(d.benches&&it.d&&it.d.bench?' · '+((d.benches.find(b=>b[0]===it.d.bench)||[0,''])[1]):'')})).filter(e=>e.subj===cur&&(!q||e.n.toLowerCase().indexOf(q)>=0));
  let h=''; if(saved.length) h+='<details class="lgrp" open><summary>Thí nghiệm đã lưu<span>'+saved.length+'</span></summary><div class="llist">'+saved.map(item).join('')+'</div></details>';
  groups.forEach(g=>{ const L=E.filter(e=>e.g===g[0]); if(!L.length) return; const isCur=d.benches?g[0]===s.bench:false, op=q?true:d.benches?isCur:true; h+='<details class="lgrp'+(isCur?' cur':'')+'"'+(op?' open':'')+'><summary>'+esc(g[1])+'<span>'+L.length+'</span></summary><div class="llist">'+L.map(item).join('')+'</div></details>'; });
  if(!E.length&&!saved.length) h+='<p class="lnote">Không tìm thấy bài nào khớp.</p>';
  h+='<p class="lnote">Muốn tự lắp thí nghiệm? Mở tab <button type="button" data-golib="cat">Thiết bị</button> rồi kéo thiết bị vào bàn.</p>';
  box.innerHTML=h; }
function setLeft(k){ leftTab=k; store.set('bench.left',k); $$('#bdLeft button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.k===k))); $('#bdLib').hidden=k!=='lib'; $('#bdCat').hidden=k!=='cat'; $('#bdQ').placeholder=k==='lib'?'Tìm bài thí nghiệm…':'Tìm thiết bị, hóa chất…'; $('#bdQ').value=''; if(k==='cat'){ exitSim(); catalog(); } else library(); }
function enterSim(k){ const sim=LAB.SIMS.find(x=>x.k===k); if(!sim) return; simK=k; store.set('bench.simk.'+cur,k); if(lp) lp.stop(); $('#bdMain').hidden=true; $('#bdSide').hidden=true; $('#bdSim').hidden=false; $('#bdSimTitle').textContent=sim.n; $('#bdSimDesc').textContent=sim.d; LAB.show(k,$('#simHost')); library(); }
function exitSim(){ if(!simK) return; simK=null; store.set('bench.simk.'+cur,null); LAB.hide(); $('#bdMain').hidden=false; $('#bdSide').hidden=false; $('#bdSim').hidden=true; if(lp) lp.start(); requestAnimationFrame(()=>draw()); library(); }
function updTitle(){ const s=S(), d=DEF[cur]; if(!s) return; const t=s.x['title_'+(d.benches?s.bench:'')]; $('#bdTitle').textContent=t||'Thí nghiệm tự lắp'; $('#bdKind').textContent=d.benches?'Bàn '+lc((d.benches.find(b=>b[0]===s.bench)||[0,''])[1]):'Bàn thí nghiệm'; }
function bindTop(){
  seg($('#bdLeft'),[['lib','Bài thí nghiệm'],['cat','Thiết bị']],leftTab,setLeft);
  $('#bdLib').addEventListener('click',e=>{ const g=e.target.closest('[data-golib]'); if(g){ setLeft(g.dataset.golib); return; } const b=e.target.closest('[data-lk]'); if(!b) return; const k=b.dataset.lk, i=b.dataset.li;
    if(k==='tpl') loadTpl(i); else if(k==='sim') enterSim(i); else { const it=store.get('bench.saved',[])[+i]; if(!it) return; const s=fresh(it.subj); Object.assign(s,JSON.parse(JSON.stringify(it.d))); ST[it.subj]=s; s.x['title_'+(DEF[it.subj].benches?s.bench:'')]=it.n; if(DEF[it.subj].init) DEF[it.subj].init(s); exitSim(); open(it.subj); $('#bdName').value=it.n; } });
  $('#bdBack').addEventListener('click',exitSim);
  $('#bdQ').addEventListener('input',()=>{ if(leftTab==='lib') library(); });
