/* ===== Video bài giảng trong giao diện mới (docs/giao-dien/SPEC-GIAO-DIEN-MOI.md mục 8.6) =====
   Biểu mẫu thêm, sửa video (#vaBox) giữ nguyên, đặt trong hộp thoại. Cờ giao diện mới tắt: không làm gì. */
if(window.GD&&GD.on) (function(){
const V=$('#v-video'), D=(k,c)=>{ const e=document.createElement(k); e.className=c; return e; };
V.classList.add('vd-dm');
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
GD.head('video','Video bài giảng','Thư viện video của giáo viên',true);
})();
