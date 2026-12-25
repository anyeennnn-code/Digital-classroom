/* ===== Giao diện C cho phân hệ Thí nghiệm ảo =====
   Chỉ sắp lại khung: danh mục bài dạng lưới có bộ lọc, đầu phân hệ, chỗ đặt các nút có sẵn. Mọi thao tác thí nghiệm vẫn do labcore, ly, hoa, sinh xử lí.
   Các khối mượn của labcore (#bdYC, nút Kịch bản, Báo cáo, Kết thúc) trả về chỗ cũ khi rời phân hệ vì Thí nghiệm STEM dùng chung bàn. */
(function(){
const V=$('#v-thi-nghiem'), H=V.querySelector('.vhead'), W=$('#bdWrap'), L=window.GDC_L, T=window.GDC_T;
const MN={ly:'Vật lí',hoa:'Hóa học',sinh:'Sinh học'}, MC={ly:'#C2410C',hoa:'#7E22CE',sinh:'#15803D'}, OR=['ly','hoa','sinh'];
const ic=(d,w)=>'<svg width="'+(w||20)+'" height="'+(w||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const TG='<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12h0" stroke-width="3.5"/>', DN='<path d="M6 9l6 6 6-6"/>';
const en=()=>I18N.lang()==='en';
const bare=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
/* ---- viên kính trượt giữa các nút ---- */
const GL={ calm:()=>matchMedia('(prefers-reduced-motion: reduce)').matches,
  to(box,el,now){ const p=box.querySelector(':scope>.gl'); if(!p) return; box.querySelectorAll('[data-on]').forEach(x=>x.removeAttribute('data-on')); if(!el){ p.style.opacity=0; return; }
    const s=p.style, dy=Math.abs(el.offsetTop-p.offsetTop), far=dy+Math.abs(el.offsetLeft-p.offsetLeft), up=dy>4; s.transition=now||s.opacity!=='1'?'opacity .2s':'';
    s.left=el.offsetLeft+'px'; s.top=el.offsetTop+'px'; s.width=el.offsetWidth+'px'; s.height=el.offsetHeight+'px'; s.opacity=1; el.setAttribute('data-on',''); box.setAttribute('data-g','');
    if(!now&&far>4&&p.animate&&!GL.calm()) p.animate([{scale:'1 1'},{scale:up?'.84 1.2':'1.2 .84',offset:.4},{scale:up?'1.05 .96':'.96 1.05',offset:.75},{scale:'1 1'}],{duration:460,easing:'ease-out'}); },
  bind(box,cur){ const g=document.createElement('i'); g.className='gl'; box.prepend(g); const home=now=>GL.to(box,cur?box.querySelector(cur):null,now);
    box.addEventListener('mouseover',e=>{ const b=e.target.closest('a,button'); if(b&&!b.disabled&&box.contains(b)) GL.to(box,b); }); box.addEventListener('mouseleave',()=>home()); return home; } };
/* ---- đầu phân hệ ---- */
const tx=H.querySelector('div'); tx.className='gc-tt'; const h1=tx.querySelector('h1'), sub=tx.querySelector('p'); $('#bdSubj').hidden=true; $('#bdBench').hidden=true;
const tools=document.createElement('div'); tools.className='gc-tools'; tools.innerHTML='<button type="button" class="btn" id="gcBack">Về bàn thí nghiệm</button><button type="button" class="btn" id="gcSelf">Tự lắp thí nghiệm</button><button type="button" class="btn" id="gcMore">'+ic('<path d="M12 5v14M5 12h14"/>',18)+'<span>Lắp thêm thiết bị</span></button><button type="button" class="btn" id="gcExit">'+ic('<path d="M14 4h5v16h-5M4 12h11M11 8l4 4-4 4"/>',18)+'<span>Thoát</span></button>'; H.appendChild(tools); H.appendChild(tools.querySelector('#gcExit')); /* Thoát đứng riêng để luôn ở góc phải, kể cả khi hàng nút xuống dòng */
const homeTools=GL.bind(tools);
/* ---- danh mục ---- */
const C=document.createElement('div'); C.id='gcCat'; C.hidden=true;
C.innerHTML='<div class="gc-fil" id="gcFil"><label class="gc-f gc-q"><span>Tìm bài</span><input type="search" id="gcQ" placeholder="Ví dụ: chuẩn độ, thấu kính" autocomplete="off"></label>'+[['m','Môn'],['g','Lớp'],['t','Chủ đề']].map(x=>'<div class="gc-f" data-dd="'+x[0]+'"><span id="gcl-'+x[0]+'">'+x[1]+'</span><button type="button" class="gc-sel" aria-haspopup="listbox" aria-expanded="false" aria-labelledby="gcl-'+x[0]+' gcv-'+x[0]+'"><span id="gcv-'+x[0]+'"></span>'+ic(DN,34)+'</button><div class="gc-lst" role="listbox" aria-labelledby="gcl-'+x[0]+'" hidden></div></div>').join('')+'<button type="button" class="btn" id="gcClr">Xóa bộ lọc</button></div><p id="gcSum" aria-live="polite"></p><div id="gcGrid"></div>';
$('#tnaHost').before(C);
const S=Object.assign({m:'',g:0,t:''},store.get('gdc.loc',{})); let q='';
const hit=(x,m,g,t)=>(!m||x[0]===m)&&(!g||x[2].includes(g))&&(!t||x[0]+'.'+x[5]===t)&&(!q||bare(x[1]+' '+x[7]+' '+x[8]+' '+x[10]).includes(q)), cnt=(m,g,t)=>L.filter(x=>hit(x,m,g,t)).length;
function opts(k){ if(k==='m') return ['',...OR].map(v=>({v:v,l:v?MN[v]:'Tất cả các môn',n:cnt(v,S.g,''),c:MC[v]})); if(k==='g') return [0,6,7,8,9,10,11,12].map(v=>({v:v,l:v?'Lớp '+v:'Tất cả các lớp',n:cnt(S.m,v,S.t)}));
  const o=[{v:'',l:'Tất cả chủ đề',n:cnt(S.m,S.g,'')}]; (S.m?[S.m]:OR).forEach(m=>{ const R=Object.keys(T[m]).map(b=>({v:m+'.'+b,l:T[m][b],n:cnt(m,S.g,m+'.'+b)})).filter(x=>x.n); if(R.length&&!S.m) o.push({h:MN[m]}); o.push(...R); }); return o; }
const lab={m:()=>S.m?MN[S.m]:'Tất cả các môn',g:()=>S.g?'Lớp '+S.g:'Tất cả các lớp',t:()=>S.t?T[S.t.split('.')[0]][S.t.split('.')[1]]:'Tất cả chủ đề'};
function shut(){ $$('.gc-f[data-dd]',C).forEach(d=>{ d.querySelector('.gc-lst').hidden=true; d.querySelector('.gc-sel').setAttribute('aria-expanded','false'); }); }
function drop(d){ const k=d.dataset.dd, l=d.querySelector('.gc-lst'), was=!l.hidden; shut(); if(was) return; l.innerHTML=opts(k).map(o=>o.h?'<div class="gc-gh">'+esc(o.h)+'</div>':'<button type="button" role="option" class="gc-op" data-v="'+esc(o.v)+'" aria-selected="'+(String(o.v)===String(S[k]))+'"'+(o.v&&!o.n?' disabled':'')+'>'+(o.c?'<i style="background:'+o.c+'"></i>':'')+'<span>'+esc(o.l)+'</span><small>'+o.n+'</small></button>').join(''); l.hidden=false; d.querySelector('.gc-sel').setAttribute('aria-expanded','true'); }
function card(x,i){ return '<button type="button" class="gc-cd" data-i="'+i+'"><span class="gc-im"><img src="'+x[4]+'" alt="" loading="lazy"></span><strong>'+esc(x[1])+'</strong><span class="gc-yk"><span class="gc-yh">'+ic(TG,17)+'<span>Yêu cầu cần đạt</span></span><span class="gc-yt">'+(en()?esc(I18N.t((x[7]+' '+x[8]).trim())):'<b>'+esc(x[7])+'</b> '+esc(x[8]))+'</span></span><span class="gc-tg"><i style="background:'+MC[x[0]]+'">'+MN[x[0]]+'</i><em>'+esc(x[3])+'</em></span></button>'; }
function grid(){ ['m','g','t'].forEach(k=>{ const d=C.querySelector('[data-dd='+k+']'); d.querySelector('#gcv-'+k).textContent=lab[k](); d.querySelector('.gc-sel').classList.toggle('on',!!S[k]); }); const F=L.filter(x=>hit(x,S.m,S.g,S.t)); $('#gcClr').disabled=!S.m&&!S.g&&!S.t&&!q;
  $('#gcSum').textContent=F.length?F.length+(en()?' matching experiments':' bài phù hợp'):'Không có bài phù hợp. Hãy xóa bớt bộ lọc hoặc đổi từ khóa.';
  const sv=LabCore.savedList(); let h=sv.length&&!S.g&&!S.t&&!q?'<h2>Bài đã lưu trên máy này <small>'+sv.length+' bài</small></h2><div class="gc-sv">'+sv.map((it,i)=>S.m&&it.subj!==S.m||!MN[it.subj]?'':'<button type="button" class="gc-s" data-s="'+i+'"><i style="background:'+MC[it.subj]+'">'+MN[it.subj]+'</i><b>'+esc(it.n)+'</b></button>').join('')+'</div>':'';
  (S.g?[S.g]:[6,7,8,9,10,11,12]).forEach(g=>{ const G=S.g?F:F.filter(x=>x[2][0]===g); if(G.length) h+='<h2>Lớp '+g+' <small>'+G.length+(en()?' experiments':' bài')+'</small></h2><div class="gc-g">'+G.map(x=>card(x,L.indexOf(x))).join('')+'</div>'; });
  $('#gcGrid').innerHTML=h; store.set('gdc.loc',S); }
C.addEventListener('click',e=>{ const o=e.target.closest('.gc-op'); if(o){ const k=o.closest('[data-dd]').dataset.dd; S[k]=k==='g'?+o.dataset.v:o.dataset.v; if(k==='m') S.t=''; if(k==='t'&&S.t) S.m=S.t.split('.')[0]; const d=o.closest('[data-dd]'); shut(); grid(); d.querySelector('.gc-sel').focus(); return; }
  const b=e.target.closest('.gc-sel'); if(b){ drop(b.closest('[data-dd]')); return; }
  const c=e.target.closest('[data-i]'); if(c){ openL(+c.dataset.i); return; } const s=e.target.closest('[data-s]'); if(s){ const it=LabCore.loadSaved(+s.dataset.s); if(it){ KHO.none=false; subj(it.subj); $('#bdName').value=it.n; left('cat'); pick(false); } } });
C.addEventListener('keydown',e=>{ const d=e.target.closest('[data-dd]'); if(!d) return; if(e.key==='Escape'){ shut(); d.querySelector('.gc-sel').focus(); return; } if(e.key!=='ArrowDown'&&e.key!=='ArrowUp') return; e.preventDefault(); if(d.querySelector('.gc-lst').hidden) drop(d); const O=$$('.gc-op:not(:disabled)',d), i=O.indexOf(document.activeElement), n=i<0?Math.max(0,O.findIndex(o=>o.getAttribute('aria-selected')==='true')):(i+(e.key==='ArrowDown'?1:O.length-1))%O.length; if(O[n]) O[n].focus(); });
document.addEventListener('click',e=>{ if(!e.target.closest('.gc-f')) shut(); });
$('#gcQ').addEventListener('input',e=>{ q=bare(e.target.value.trim()); grid(); });
$('#gcClr').addEventListener('click',()=>{ S.m=''; S.g=0; S.t=''; q=''; $('#gcQ').value=''; grid(); });
/* ---- tự lắp: vào thẳng bàn trống, chọn môn và chủ đề trên thanh #gcPk ---- */
const PK=document.createElement('div'); PK.id='gcPk'; PK.hidden=true; $('#bdSteps').after(PK); let pm='', pb='', seen={};
const EM=document.createElement('div'); EM.id='gcEmpty'; EM.innerHTML='<b>Bàn thí nghiệm đang trống</b><span>Chọn môn và chủ đề ở phía trên để lấy thiết bị.</span>'; $('#bdCv').after(EM);
function bar(){ PK.innerHTML='<label class="gc-pf" for="gcPm"><span>Môn</span><select id="gcPm"><option value="">Chọn môn</option>'+OR.map(m=>'<option value="'+m+'"'+(m===pm?' selected':'')+' data-c="'+MC[m]+'">'+MN[m]+'</option>').join('')+'</select></label><label class="gc-pf t" for="gcPb"><span>Chủ đề</span><select id="gcPb"'+(pm?'':' disabled')+'><option value="">'+(pm?'Chọn chủ đề':'Chọn môn trước')+'</option>'+(pm?Object.keys(T[pm]).map(b=>'<option value="'+b+'"'+(b===pb?' selected':'')+'>'+esc(T[pm][b])+'</option>').join(''):'')+'</select></label><p>'+(KHO.none?'Chọn xong thì kho thiết bị mở ở cột trái.':'Đổi chủ đề thì bàn của chủ đề cũ vẫn được giữ trong lần tự lắp này.')+'</p>'; }
PK.addEventListener('change',e=>{ if(e.target.id==='gcPm'){ pm=e.target.value; pb=''; const k=pm?Object.keys(T[pm]):[]; if(k.length===1) pb=k[0]; } else if(e.target.id==='gcPb') pb=e.target.value; else return; if(pm&&pb) go(pm,pb); else { KHO.none=true; sync(); } });
function go(m,b){ KHO.none=false; pm=m; pb=b; subj(m); LabShell.gotoBench(b); if(!seen[m+'.'+b]){ LabCore.clearBench(); seen[m+'.'+b]=1; } KHO.setLock(false,true); LabCore.save(); LabShell.refresh(); left('cat'); pick(false); }
function self(m,b){ seen={}; if(m&&b){ go(m,b); return; } pm=''; pb=''; KHO.none=true; LabShell.exitSim(); const s=LabCore.S(); s.sel=null; s.selW=null; left('cat'); pick(false); }
function subj(k){ store.set('bench.subj',k); LabShell.exitSim(); LabShell.open(k); }
function openL(i){ const x=L[i]; store.set('bench.subj',x[0]); KHO.none=false; if(LabShell.openTpl(x[0],'tpl',x[1])){ home1(); pick(false); } }
const uses=()=>{ const s=LabCore.S(); return s.items.some(o=>o.bench===s.bench&&LabCore.T(o.t).accepts); }, home1=()=>left(steps()?'flow':uses()?'hc':'cat');
/* ---- đổi giữa danh mục và bàn ---- */
let picking=true;
function pick(v){ picking=v; V.classList.toggle('gcpick',v); C.hidden=!v; if(v) KHO.none=false; sync(); if(v){ grid(); V.scrollTop=0; } head(); homeTools(true); if(!v) requestAnimationFrame(()=>{ BENCH.change(true); $$('.gc3 .bwrap>*').forEach(x=>x.scrollTop=0); }); }
/* nút và khung theo ba chế độ: bài dựng sẵn (khóa lắp ráp) · đang lắp thêm · tự lắp */
const HP=$('#bdMain .bhelp'), HP0=HP.innerHTML, redo=document.createElement('button'); redo.type='button'; redo.className='btn sm'; redo.id='gcRedo'; $('#bdClear').before(redo);
function sync(){ const v=picking, s=LabCore.S(), no=KHO.none, lk=!v&&!no&&KHO.lock(), sf=!v&&(no||KHO.self()), tp=s&&s.x['tpl_'+s.bench], ok=tp&&LabCore.title()===tp; V.classList.toggle('gclock',lk); V.classList.toggle('gcnone',!v&&no); V.classList.toggle('gcself',sf);
  $('#gcBack').hidden=!v||!has(); $('#gcSelf').hidden=!v; $('#gcExit').hidden=v; $('#gcMore').hidden=!lk||LabCore.isDone(); PK.hidden=!sf; if(sf&&!no){ pm=LabCore.cur; pb=s.bench; } const k=[sf,no,pm,pb]+''; if(sf&&PK.dataset.k!==k){ PK.dataset.k=k; bar(); }
  redo.hidden=!ok||no; redo.textContent=lk?'Làm lại từ đầu':'Về bài gốc'; $('#bdClear').hidden=lk; const h=lk?'<span>Bấm vào thiết bị để chỉnh thông số ở cột phải.</span><span>Thiết bị đã nối dây thì đứng yên.</span>':HP0; if(HP.dataset.k!==String(lk)){ HP.dataset.k=String(lk); HP.innerHTML=h; } if(CB.dataset.lk!==String(lk)){ CB.dataset.lk=String(lk); } if(window.BENCH_STEPS) BENCH_STEPS.render(); }
LabCore.on('change',()=>{ if(curView==='thi-nghiem'&&tools.contains($('#bdDone'))) $('#gcMore').hidden=picking||KHO.none||!KHO.lock()||LabCore.isDone(); });
redo.onclick=()=>{ if(redo.dataset.sure!=='1'){ redo.dataset.sure='1'; redo.textContent='Bấm lần nữa để xóa số liệu'; setTimeout(()=>{ redo.dataset.sure=''; sync(); },2500); return; } redo.dataset.sure=''; const s=LabCore.S(); LabShell.openTpl(LabCore.cur,'tpl',s.x['tpl_'+s.bench]); home1(); pick(false); };
$('#gcMore').onclick=()=>{ KHO.setLock(false); LabCore.save(); LabShell.refresh(); left('cat'); head(); sync(); homeTools(true); toast(I18N.t('Đã mở phần lắp ráp: thêm, xóa thiết bị và nối dây được. Số liệu đã ghi vẫn giữ.')); };
const has=()=>{ const s=LabCore.S(); return !!s&&(!!LabCore.title()||s.items.some(o=>o.bench===s.bench)); };
function head(){ /* tên màn hình viết hoa; tên bài giữ nguyên vì có công thức, đơn vị (pH, mL, NaOH) */ h1.classList.toggle('hoa',picking||KHO.none||!LabCore.title()); const s=LabCore.S(), d=LabCore.cur&&LabCore.def(LabCore.cur); if(!picking&&KHO.none){ h1.textContent='Thí nghiệm tự lắp'; sub.textContent='Thí nghiệm ảo'; return; } if(picking||!s){ h1.textContent='Chọn bài thí nghiệm'; sub.textContent='Thí nghiệm ảo · '+L.length+' bài'; return; }
  const b=d.benches&&d.benches.find(x=>x[0]===s.bench); h1.textContent=LabCore.title()||'Thí nghiệm tự lắp'; sub.textContent='Thí nghiệm ảo · '+(MN[LabCore.cur]||'')+(b?' · '+b[1]:'')+(KHO.lock()?' · Bài dựng sẵn':LabCore.title()?' · Đang lắp thêm':''); }
new MutationObserver(()=>{ if(curView==='thi-nghiem') head(); }).observe($('#bdMain .bcur'),{subtree:true,childList:true,characterData:true});
$('#gcExit').onclick=()=>pick(true); $('#gcBack').onclick=()=>{ left('cat'); pick(false); }; $('#gcSelf').onclick=()=>self();
/* ---- cột trái: Thiết bị · Hóa chất · Quy trình ---- */
const LB=$('#bdLeft'), CB=W.querySelector('.bcatbox'); let old=null;
const tab=(k,t)=>{ let b=LB.querySelector('[data-k='+k+']'); if(!b){ b=document.createElement('button'); b.type='button'; b.setAttribute('role','tab'); b.dataset.k=k; b.textContent=t; b.setAttribute('aria-selected','false'); LB.appendChild(b); } b.hidden=false; };
function tabs(on){ if(on){ tab('hc','Hóa chất'); tab('flow','Quy trình'); if(!old) old=store.get('bench.left','lib'); } else ['hc','flow'].forEach(k=>{ const b=LB.querySelector('[data-k='+k+']'); if(b) b.hidden=true; }); LB.querySelector('[data-k=lib]').hidden=on; }
let now='cat'; function left(k){ if(KHO.none) k='cat'; now=k; tabs(true); CB.classList.toggle('flow',k==='flow'); if(k!=='flow'){ KHO.kind=k==='hc'?'hc':'eq'; LabShell.setLeft('cat'); $('#bdQ').placeholder=k==='hc'?'Tìm hóa chất…':'Tìm thiết bị…'; } $$('button',LB).forEach(x=>x.setAttribute('aria-selected',String(x.dataset.k===k))); CB.scrollTop=0; }
LB.addEventListener('click',e=>{ const b=e.target.closest('[data-k]'); if(!b||curView!=='thi-nghiem') return; e.stopPropagation(); left(b.dataset.k); },true);
LabShell.hook('catalog',KHO.render);
const steps=()=>{ const d=window.LABFLOW&&LABFLOW.def(LabCore.S()); return !!(d&&d.steps&&d.steps.length); };
/* ---- mượn / trả các khối của labcore ---- */
const hold={};
function lend(){ ['bdScen','bdReport','bdDone'].forEach(id=>{ const e=$('#'+id); if(!e||e.parentNode===tools) return; hold[id]=hold[id]||e.parentNode; tools.appendChild(e); }); const y=$('#bdYC'); if(y&&!hold.bdYC){ hold.bdYC=document.createComment('bdYC'); y.before(hold.bdYC); } if(y) $('#bdSteps').after(y); const f=$('#bdFlow'); if(f&&f.parentNode!==CB) CB.appendChild(f); tabs(true); if(!now||KHO.kind) left(now); GX.run(W); }
function back(){ ['bdScen','bdReport','bdDone'].forEach(id=>{ const e=$('#'+id); if(e&&hold[id]) hold[id].insertBefore(e,id==='bdDone'?$('#bdName'):null); }); if(hold.bdYC) hold.bdYC.after($('#bdYC')); const f=$('#bdFlow'); if(f) $('#bdMain').appendChild(f); CB.classList.remove('flow'); tabs(false); GX.undo(W); PK.hidden=true; redo.hidden=true; $('#bdClear').hidden=false; HP.innerHTML=HP0; HP.dataset.k=''; if(old){ const k=old; old=null; setTimeout(()=>{ if(curView!=='thi-nghiem') LabShell.setLeft(k==='lib'?'lib':'cat'); },0); } }
$('#bdProps').addEventListener('click',e=>{ const h=e.target.closest('.hint'); if(h) h.classList.toggle('mo'); });
const dark=()=>{ const t=THEME.get(); return t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches); };
function skin(){ document.body.classList.toggle('gdc',curView==='thi-nghiem'||curView==='trang-chu'); document.body.classList.toggle('gdc-d',dark()); }
const s0=ONSHOW['thi-nghiem'], h0=ONHIDE['thi-nghiem'];
ONSHOW['thi-nghiem']=()=>{ s0&&s0(); skin(); lend(); setTimeout(lend,400); pick(picking); setTimeout(()=>homeSide(true),60); };
ONHIDE['thi-nghiem']=()=>{ h0&&h0(); back(); document.body.classList.remove('gdc'); };
THEME.on(()=>setTimeout(()=>{ skin(); if(curView==='thi-nghiem') BENCH.change(true); },0)); matchMedia('(prefers-color-scheme: dark)').addEventListener('change',skin);
/* bố cục 3 cột cố định khi vùng làm việc đủ rộng (kể cả khi khung máy tính CASIO mở) */
new ResizeObserver(()=>{ const w=V.clientWidth; V.classList.toggle('gc3',w>=1090&&innerHeight>=640); V.classList.toggle('gc2',w>=740&&w<1090); }).observe(V);
const homeSide=GL.bind($('#side'),'a[aria-current]'); addEventListener('hashchange',()=>setTimeout(()=>homeSide(),40)); addEventListener('resize',()=>homeSide(true));
if(curView==='thi-nghiem') ONSHOW['thi-nghiem']();
I18N.add({'Thiết bị đã nối dây thì đứng yên.':'Wired equipment stays in place.','Chọn môn, chủ đề':'Choose subject, topic','Lắp và đo':'Build and measure','Tự lắp thí nghiệm':'Build your own','Lắp thêm thiết bị':'Add equipment','Thoát':'Exit','Chọn môn':'Choose a subject','Chọn chủ đề':'Choose a topic','Chọn môn trước':'Choose a subject first','Môn':'Subject','Hóa chất':'Chemicals','Không có hóa chất':'No chemicals','Không có thiết bị':'No equipment','Thiết bị trong bài':'Equipment in this lesson','Thông tin':'Info','Mục đích':'Purpose','Thông số kỹ thuật':'Specifications','Cách dùng':'How to use','Đặc điểm':'Description','Đặt lên bàn':'Place on bench','Chọn trên bàn':'Select on bench','Cho vào dụng cụ':'Add to vessel','Làm lại từ đầu':'Restart','Về bài gốc':'Back to the lesson','Chọn bài thí nghiệm':'Choose an experiment','Tìm bài':'Search','Ví dụ: chuẩn độ, thấu kính':'E.g. titration, lens','Lớp':'Grade','Chủ đề':'Topic','Tất cả các môn':'All subjects','Tất cả các lớp':'All grades','Tất cả chủ đề':'All topics','Xóa bộ lọc':'Clear filters','Bài đã lưu trên máy này':'Saved on this device','Quy trình':'Procedure'});
I18N.addP([[/^Thí nghiệm ảo · (\d+) bài$/,'Virtual lab · $1 experiments'],[/^Lớp (\d+)$/,'Grade $1']]);
I18N.on(()=>{ if(curView==='thi-nghiem'){ LabShell.updTitle(); if(picking) grid(); } });
window.GDC={list:L,GL:GL,skin:skin,homeSide:now=>homeSide(now),left:left,sync:sync,onBench:()=>{ KHO.none=false; if(curView==='thi-nghiem'){ home1(); pick(false); } else { picking=false; now=steps()?'flow':uses()?'hc':'cat'; } },get picking(){ return picking; },pick:pick,self:self,open:n=>{ const i=L.findIndex(x=>x[1]===n); openL(i); return i; },set:o=>{ Object.assign(S,{m:'',g:0,t:''},o); q=''; $('#gcQ').value=''; grid(); }};
})();
