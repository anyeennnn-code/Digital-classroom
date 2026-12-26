/* ===== Video, bài mẫu trong giao diện mới (docs/giao-dien/SPEC-GIAO-DIEN-MOI.md mục 8.6) =====
   Màn hình đầu: ba thẻ bài giảng (hình vẽ thẳng từ chính bài giảng) và thư viện video. Mở bài: khung hình lớn bên trái, bước – lời giảng – nút điều khiển bên phải.
   Biểu mẫu thêm, sửa video (#vaBox) giữ nguyên, đặt trong hộp thoại. Cờ giao diện mới tắt: không làm gì. */
if(window.GD&&GD.on&&window.VIDEO_BAI) (function(){
const V=$('#v-video'), H=V.querySelector('.vhead'), PL=V.querySelector('.player'), D=(k,c)=>{ const e=document.createElement(k); e.className=c; return e; }, PLAY='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>';
const HINH=[2,4,3]; /* bước lấy làm hình thẻ của từng bài */
V.classList.add('vd-dm');
const X=D('button','gm-x'); X.type='button'; X.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg><span>Thoát</span>'; H.append(X);
/* thẻ bài giảng */
const G=D('div','vd-ds'); G.innerHTML='<h2>Bài giảng hình động <small>'+VIDEO_BAI.ds.length+' bài giảng</small></h2><div class="gc-g">'+VIDEO_BAI.ds.map((b,i)=>'<button type="button" class="gc-cd" data-vl="'+i+'"><span class="gc-im vd-im"><canvas aria-hidden="true"></canvas><i class="vd-pl">'+PLAY+'</i></span><strong>'+esc(b.t)+'</strong><span class="gc-tg"><i class="vd-mon">'+esc(b.g)+'</i><em>'+b.n+' bước</em><em>khoảng '+b.s+' giây</em></span></button>').join('')+'</div>'; V.querySelector('.grid2').before(G);
const hinh=()=>G.querySelectorAll('canvas').forEach((c,i)=>{ const n=VIDEO_BAI.ds[i].n; VIDEO_BAI.hinh(c,i,Math.min(HINH[i]==null?n-1:HINH[i],n-1)); });
/* trong bài giảng */
const R=D('div','vd-ph'), NU=$('#lsPlay').parentNode; PL.append(R); R.append(PL.querySelector('.row'),$('#lsStep'),$('#lsBar'),$('#lsCap'),NU);
let bai=-1;
function ve(){ const o=bai>=0; V.classList.toggle('vd-bai',o); X.hidden=!o; const b=o&&VIDEO_BAI.ds[bai]; GD.head('video',o?b.t:'Video, bài mẫu',o?'Bài giảng hình động · '+b.g:'Bài giảng hình động và thư viện video của giáo viên',!o); }
function mo(i){ bai=i; ve(); VIDEO_BAI.mo(i); scrollTo(0,0); requestAnimationFrame(()=>{ VIDEO_BAI.mo(i); $('#lsPlay').focus({preventScroll:true}); }); }
function thoat(){ const i=bai; VIDEO_BAI.dung(); bai=-1; ve(); scrollTo(0,0); const b=G.querySelector('[data-vl="'+i+'"]'); if(b) b.focus({preventScroll:true}); }
G.addEventListener('click',e=>{ const b=e.target.closest('[data-vl]'); if(b) mo(+b.dataset.vl); }); X.addEventListener('click',thoat);
/* hộp thêm, sửa video */
const BX=$('#vaBox'), HP=D('dialog','gd-hop vd-hop'), T=D('button','btn pri vd-them'); HP.setAttribute('aria-labelledby','vdHopT'); HP.innerHTML='<header><h2 id="vdHopT"></h2><button type="button" class="btn vd-dong">Đóng</button></header>'; V.append(HP); HP.append(BX);
T.type='button'; T.textContent='Thêm video'; const LS=$('#vdF').parentNode; LS.classList.add('vd-dau'); $('#vdF').before(T);
const ten=()=>{ $('#vdHopT').textContent=$('#vaSum').textContent; }, quyen=()=>{ T.hidden=BX.hidden; };
new MutationObserver(ten).observe($('#vaSum'),{childList:true,characterData:true,subtree:true}); new MutationObserver(quyen).observe(BX,{attributes:true,attributeFilter:['hidden']}); ten(); quyen();
T.addEventListener('click',()=>{ $('#vaMsg').textContent=''; BX.open=true; });
BX.addEventListener('toggle',()=>{ if(BX.open&&!HP.open){ HP.showModal(); $('#vaT').focus(); } else if(!BX.open&&HP.open) HP.close(); });
HP.querySelector('.vd-dong').addEventListener('click',()=>HP.close()); HP.addEventListener('close',()=>{ BX.open=false; if(!$('#vaCancel').hidden) $('#vaCancel').click(); if(!T.hidden) T.focus({preventScroll:true}); });
$('#vaCancel').addEventListener('click',()=>{ if(HP.open) HP.close(); });
new MutationObserver(()=>{ const m=$('#vaMsg'); if(HP.open&&m.classList.contains('good')&&m.textContent){ HP.close(); toast(m.textContent); } }).observe($('#vaMsg'),{childList:true,characterData:true,subtree:true});
GX.auto('#v-video');
GD.onToi(()=>{ if(!V.hidden) hinh(); });
const s0=ONSHOW.video; ONSHOW.video=()=>{ s0(); ve(); hinh(); }; ve();
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>{ if(!V.hidden) hinh(); });
})();
