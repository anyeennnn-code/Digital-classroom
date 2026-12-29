/* ===== Giao diện mới: thanh lọc (TP3) và lưới thẻ (TP9) =====
   THE.luoi({id, host, items, fl, groups, open, unit, ql, qp, extra?}) dựng danh mục đặt trước host, trả về {el, draw, S}.
     items: [{kw? từ khóa thêm – có kw thì tìm theo từ: từ dưới 3 chữ khớp nguyên từ, không mục nào có thì khớp đầu từ; CO₂ viết CO2 cũng ra, n tên, im ảnh, yh nhãn khung vàng, yb động từ / môn, yc nội dung, tags:[[chữ, màu?]], f:{khóa lọc: giá trị | [giá trị]}}]
     fl:    [{k khóa, l nhãn, all chữ khi chưa lọc, opts:S=>[{v, l, c màu chấm} | {h tiêu đề nhóm}], on?:S=>…, hide? ẩn lựa chọn 0 kết quả}]
     groups:S=>[[tên nhóm, x=>thuộc nhóm]] · extra:S=>HTML đặt trước các nhóm (vd. bài đã lưu)
   Bộ lọc gần nhất nhớ ở store 'gd.loc.<id>'. */
if(GD.on) window.THE=(function(){
const svg=(d,w)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const DN=svg('<path d="M6 9l6 6 6-6"/>',34), TG=svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12h0" stroke-width="3.5"/>',17);
const bare=t=>String(t).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
function luoi(o){ const C=document.createElement('div'), S=Object.assign({},store.get('gd.loc.'+o.id,{})); let q=''; C.className='gm-cat'; o.fl.forEach(f=>{ if(S[f.k]==null) S[f.k]=''; });
  C.innerHTML='<div class="gc-fil"><label class="gc-f gc-q"><span>'+esc(o.ql)+'</span><input type="search" placeholder="'+esc(o.qp)+'" autocomplete="off"></label>'+o.fl.map(f=>'<div class="gc-f" data-dd="'+f.k+'"><span>'+f.l+'</span><button type="button" class="gc-sel" aria-haspopup="listbox" aria-expanded="false" aria-label="'+f.l+'"><span></span>'+DN+'</button><div class="gc-lst" role="listbox" aria-label="'+f.l+'" hidden></div></div>').join('')+'<button type="button" class="btn gm-clr">Xóa bộ lọc</button></div><p class="gm-sum" aria-live="polite"></p><div class="gm-grid"></div>';
  o.host.before(C); const F=C.querySelector('.gc-fil'), G=C.querySelector('.gm-grid'), Q=C.querySelector('input'), I=o.items; F.style.setProperty('--fn',o.fl.length);
  const is=(x,k,v)=>v===''||v==null||(Array.isArray(x.f[k])?x.f[k].map(String).includes(String(v)):String(x.f[k])===String(v)), hit=(x,z)=>o.fl.every(f=>is(x,f.k,z[f.k]))&&(!q||(x.kw!=null?tu(x):co(x)));
  /* “tua bin”, “tua-bin”, “tuabin” là một (L43): so cả khi bỏ gạch nối và khi coi gạch nối là dấu cách */
  const lien=s=>s.replace(/-/g,''), cach=s=>s.replace(/[-\s]+/g,' '), co=x=>{ const s=bare(I18N.t(x.n)+' '+x.n+' '+(x.cu||'')+' '+(x.yb||'')+' '+(x.yc||'')); return cach(s).includes(cach(q))||lien(s).includes(lien(q))||lien(s).includes(q.replace(/[-\s]+/g,'')); };
  /* tìm theo từ (L09): muc 0 cả cụm, từ ngắn khớp nguyên từ; 1 cả cụm, từ ngắn khớp đầu từ; 2 đủ các từ, không cần liền nhau. Mức trước không ra mục nào mới sang mức sau */
  const chu=x=>{ const s=bare(I18N.t(x.n)+' '+x.n+' '+(x.yb||'')+' '+(x.yc||'')+' '+x.kw); return ' '+(s+' '+(s.match(/[a-z0-9]+(?:-[a-z0-9]+)+/g)||[]).map(w=>w.replace(/-/g,'')).join(' ')).replace(/[^a-z0-9]+/g,' ')+' '; }; let muc=0;
  const mot=(s,w,g)=>new RegExp((/^[a-z]/.test(w)?'[ 0-9]':' ')+w+(g&&(w.length<3||/\d$/.test(w))?'(?![a-z0-9])':'')).test(s);
  const tu=x=>{ const s=chu(x), k=q.replace(/[^a-z0-9]+/g,' ').trim(); return !k||(muc<2?mot(s,k,!muc):k.split(' ').every(w=>mot(s,w,true))); };
  const doiQ=v=>{ q=v; muc=0; if(q&&I.length&&I[0].kw!=null) while(muc<2&&!I.some(tu)) muc++; };
  const thu=(f,v)=>{ const Z=Object.assign({},S,{[f.k]:v}); if(f.on) f.on(Z); return Z; }; /* số kết quả nếu chọn mục này */
  const opt=f=>[{v:'',l:f.all}].concat(f.opts(S)).map(a=>a.h?a:Object.assign({n:I.filter(x=>hit(x,thu(f,a.v))).length},a)).filter(a=>a.h||a.n||!f.hide||a.v==='').filter((a,i,L)=>!a.h||(L[i+1]&&!L[i+1].h));
  const shut=()=>$$('[data-dd]',F).forEach(d=>{ d.querySelector('.gc-lst').hidden=true; d.querySelector('.gc-sel').setAttribute('aria-expanded','false'); });
  const fl=k=>o.fl.find(f=>f.k===k);
  function drop(d){ const l=d.querySelector('.gc-lst'), was=!l.hidden, f=fl(d.dataset.dd); shut(); if(was) return; l.innerHTML=opt(f).map(a=>a.h?'<div class="gc-gh">'+esc(a.h)+'</div>':'<button type="button" role="option" class="gc-op" data-v="'+esc(a.v)+'" aria-selected="'+(String(a.v)===String(S[f.k]))+'"'+(a.v!==''&&!a.n?' disabled':'')+'>'+(a.c?'<i style="background:'+a.c+'"></i>':'')+'<span>'+esc(a.l)+'</span><small>'+a.n+'</small></button>').join(''); l.hidden=false; d.querySelector('.gc-sel').setAttribute('aria-expanded','true'); }
  const card=x=>'<button type="button" class="gc-cd" data-i="'+I.indexOf(x)+'"><span class="gc-im">'+(x.im?'<img src="'+x.im+'" alt="" loading="lazy">':'')+'</span><strong>'+esc(x.n)+'</strong>'+(x.yc?'<span class="gc-yk"><span class="gc-yh">'+TG+'<span>'+(x.yh||'Yêu cầu cần đạt')+'</span></span><span class="gc-yt">'+(x.yb?'<b>'+esc(x.yb)+'</b> ':'')+esc(x.yc)+'</span></span>':'')+'<span class="gc-tg">'+x.tags.map(t=>t[1]?'<i style="background:'+t[1]+'">'+esc(t[0])+'</i>':'<em>'+esc(t[0])+'</em>').join('')+'</span></button>';
  function draw(){ o.fl.forEach(f=>{ const b=F.querySelector('[data-dd='+f.k+'] .gc-sel'), a=f.opts(S).find(a=>!a.h&&String(a.v)===String(S[f.k])); b.firstChild.textContent=S[f.k]===''||!a?f.all:a.l; b.classList.toggle('on',S[f.k]!==''); });
    const L=I.filter(x=>hit(x,S)); C.querySelector('.gm-clr').disabled=!q&&o.fl.every(f=>S[f.k]===''); C.querySelector('.gm-sum').textContent=L.length?L.length+' '+o.unit+' phù hợp':'Không có mục phù hợp. Hãy xóa bớt bộ lọc hoặc đổi từ khóa.';
    let h=o.extra&&!q?o.extra(S):''; o.groups(S).forEach(g=>{ const M=L.filter(g[1]); if(M.length) h+='<h2>'+esc(g[0])+' <small>'+M.length+' '+o.unit+'</small></h2><div class="gc-g">'+M.map(card).join('')+'</div>'; }); G.innerHTML=h; store.set('gd.loc.'+o.id,S); }
  /* L35: đổi bộ lọc thì danh sách về đầu, hàng thẻ đầu không bị thanh lọc che */
  const dau=()=>{ const d=C.querySelector('.gm-sum').getBoundingClientRect().top-F.getBoundingClientRect().bottom; if(d>=0) return; let p=C.parentElement; while(p&&!(p.scrollHeight>p.clientHeight+1&&/auto|scroll/.test(getComputedStyle(p).overflowY))) p=p.parentElement; (p||window).scrollBy(0,d-8); };
  C.addEventListener('click',e=>{ const a=e.target.closest('.gc-op'); if(a){ const k=a.closest('[data-dd]').dataset.dd; S[k]=a.dataset.v; if(fl(k).on) fl(k).on(S); shut(); draw(); dau(); F.querySelector('[data-dd='+k+'] .gc-sel').focus({preventScroll:true}); return; } const b=e.target.closest('.gc-sel'); if(b){ drop(b.closest('[data-dd]')); return; } const c=e.target.closest('[data-i]'); if(c) o.open(I[+c.dataset.i]); });
  C.addEventListener('keydown',e=>{ const d=e.target.closest('[data-dd]'); if(!d) return; if(e.key==='Escape'){ shut(); d.querySelector('.gc-sel').focus(); return; } if(e.key!=='ArrowDown'&&e.key!=='ArrowUp') return; e.preventDefault(); if(d.querySelector('.gc-lst').hidden) drop(d); const O=$$('.gc-op:not(:disabled)',d), i=O.indexOf(document.activeElement); O[i<0?0:(i+(e.key==='ArrowDown'?1:O.length-1))%O.length].focus(); });
  document.addEventListener('click',e=>{ if(!e.target.closest('.gm-cat .gc-f')) shut(); }); Q.addEventListener('input',()=>{ doiQ(bare(Q.value.trim())); draw(); dau(); }); C.querySelector('.gm-clr').onclick=()=>{ o.fl.forEach(f=>{ S[f.k]=''; }); doiQ(''); Q.value=''; draw(); dau(); };
  return {el:C,draw:draw,S:S}; }
return {luoi:luoi, bare:bare};
})();
