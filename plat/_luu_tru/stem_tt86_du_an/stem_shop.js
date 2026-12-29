/* ===== Phân hệ STEM: tab Xưởng thiết kế, Danh mục thiết bị TT86, Dự án mẫu ===== */
(function(){
const TABS=[['shop','Xưởng thiết kế'],['cat','Danh mục thiết bị TT86'],['proj','Dự án mẫu']];
let tab=store.get('stem.tab','shop'); if(!TABS.some(t=>t[0]===tab)) tab='shop';
const LV=()=>store.get('stem.lv','thcs');
function simItems(lv,stt){ const T=STEMX.T; return Object.keys(T).filter(t=>T[t].tt&&T[t].tt[lv]&&T[t].tt[lv].indexOf(stt)>=0); }
function tags(note){ const t=[]; if(/tối thiểu/.test(note)) t.push(['min','Có trong Danh mục thiết bị dạy học tối thiểu']); if(/nhóm học sinh/.test(note)) t.push(['','Trang bị theo nhóm học sinh']); if(/Dùng chung/.test(note)) t.push(['','Dùng chung']); if(/tiêu hao/.test(note)) t.push(['','Vật tư tiêu hao']); if(/dữ liệu cá nhân/.test(note)) t.push(['','Bảo vệ dữ liệu cá nhân']); return t; }
function renderCat(){ if(window.STEM_DM){ STEM_DM.cat($('#stemCat')); return; } const lv=LV(), L=TT86[lv], box=$('#stemCat'), q=(box.dataset.q||'').toLowerCase();
  let h='<div class="ttdoc"><div class="card"><div class="stemtop"><div><h2 style="margin:0">Danh mục khung thiết bị giáo dục STEM cấp '+TT86.lv[lv]+'</h2><p class="ttnote">'+TT86.pl[lv]+' kèm theo '+TT86.so+'. Danh mục khung định hướng chủng loại, chức năng giáo dục, tính năng và yêu cầu kĩ thuật cơ bản; không quy định số lượng, nhãn hiệu, xuất xứ và không bắt buộc trang bị đồng thời toàn bộ.</p></div><div class="row"><input type="text" id="ttQ" placeholder="Tìm thiết bị…" aria-label="Tìm thiết bị" value="'+esc(box.dataset.q||'')+'" style="width:200px"><button class="btn sm" id="ttCopy">Sao chép bảng</button></div></div></div>';
  h+='<div class="ttsum">'+TT86.groups.map((g,i)=>{ const n=L.filter(d=>d[1]===g[0]).length; return '<button type="button" data-tg="'+g[0]+'"><b>'+n+'</b><span>'+(i+1)+'. '+esc(g[1])+'</span></button>'; }).join('')+'</div>';
  TT86.groups.forEach((g,gi)=>{ const ds=L.filter(d=>d[1]===g[0]&&(!q||(d[2]+' '+d[3]+' '+d[4]).toLowerCase().indexOf(q)>=0)); if(!ds.length) return;
   h+='<section class="ttgrp" id="tt-'+g[0]+'"><h2>'+(gi+1)+'. '+esc(g[1])+'</h2><div class="ttlist">'+ds.map(d=>{ const sims=simItems(lv,d[0]); return '<article class="ttdev"><h3><i>STT '+d[0]+'</i>'+esc(d[2])+'</h3><div class="tttags">'+tags(d[5]).map(t=>'<span class="'+t[0]+'">'+esc(t[1])+'</span>').join('')+'</div><p><b>Chức năng giáo dục:</b> '+esc(d[3])+'</p><details><summary>Tính năng và yêu cầu kĩ thuật cơ bản</summary><p>'+esc(d[4])+'</p></details><p class="ttnote">Ghi chú: '+esc(d[5])+'</p><div class="ttsim"><em>Mô phỏng trong Xưởng:</em>'+(sims.length?sims.slice(0,8).map(t=>'<span>'+esc(STEMX.T[t].n)+'</span>').join('')+(sims.length>8?'<span>+'+(sims.length-8)+'</span>':''):'<em>chưa có</em>')+'</div>'+(sims.length?'<div class="row"><button class="btn sm" data-tgo="'+g[0]+'">Mở bàn '+esc(lc(TT86.groups[gi][1].replace(/^Nhóm thiết bị /,'')))+'</button></div>':'')+'</article>'; }).join('')+'</div></section>'; });
  h+='</div>'; box.innerHTML=h;
  const qi=$('#ttQ',box); qi.addEventListener('input',()=>{ box.dataset.q=qi.value; const pos=qi.selectionStart; renderCat(); const n=$('#ttQ',box); n.focus(); try{ n.setSelectionRange(pos,pos); }catch(e){} });
  $$('[data-tg]',box).forEach(b=>b.onclick=()=>{ const el=$('#tt-'+b.dataset.tg); if(el) el.scrollIntoView({behavior:'smooth',block:'start'}); });
  $$('[data-tgo]',box).forEach(b=>b.onclick=()=>{ setTab('shop'); BENCH.gotoBench(b.dataset.tgo); BENCH.setLeft('cat'); });
  $('#ttCopy',box).onclick=copyTT; }
function copyTT(){ const lv=LV(), L=TT86[lv]; const rows=[['Nhóm','STT','Tên thiết bị','Chức năng giáo dục','Tính năng và yêu cầu kĩ thuật cơ bản','Ghi chú','Mô phỏng trong Xưởng']].concat(L.map(d=>[TT86.groups.find(g=>g[0]===d[1])[1],d[0],d[2],d[3],d[4],d[5],simItems(lv,d[0]).map(t=>STEMX.T[t].n).join('; ')])); const tsv=rows.map(r=>r.map(x=>String(x).replace(/\t|\n/g,' ')).join('\t')).join('\n');
   const done=()=>toast('Đã sao chép '+L.length+' thiết bị. Dán vào bảng tính hoặc văn bản.'); const fb=()=>{ const ta=document.createElement('textarea'); ta.value=tsv; ta.style.cssText='position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try{ document.execCommand('copy'); done(); }catch(e){ toast('Không sao chép được.'); } ta.remove(); };
   try{ navigator.clipboard.writeText(tsv).then(done,fb); }catch(e){ fb(); } }
function setTab(k){ tab=k; store.set('stem.tab',k); $$('#stemTab button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.k===k))); $('#stemShop').hidden=k!=='shop'; $('#stemCat').hidden=k!=='cat'; $('#stemProj').hidden=k!=='proj';
  if(k==='shop') BENCH.mount($('#stemShop'),'stem'); else BENCH.stop(); if(k==='cat') renderCat(); if(k==='proj'&&window.STEMPROJ) STEMPROJ.show(); if(window.STEM_DM) STEM_DM.muc(k); }
function setLv(k){ store.set('stem.lv',k); $$('#stemLv button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.k===k))); }
window.STEMTAB={ tags:tags, simItems:simItems, copy:copyTT, get tab(){ return tab; }, set:setTab, lv:setLv };
let bound=false;
function show(){ if(!bound){ bound=true; seg($('#stemTab'),TABS,tab,setTab); seg($('#stemLv'),[['thcs','THCS'],['thpt','THPT']],LV(),k=>{ store.set('stem.lv',k); if(tab==='shop') BENCH.refresh(); if(tab==='cat') renderCat(); }); } setTab(tab); }
ONSHOW.stem=show; ONHIDE.stem=()=>BENCH.stop();
})();
