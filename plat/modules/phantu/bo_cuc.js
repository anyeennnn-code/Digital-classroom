/* ===== Cấu trúc phân tử trong giao diện mới (docs/giao-dien/SPEC-GIAO-DIEN-MOI.md mục 8.4) =====
   Chỉ chuyển chỗ khối có sẵn, giữ id: bốn chế độ và nút tải, lưu, mở, gửi lên thanh tiêu đề; chủ đề thành ô chọn đầu cột trái; nút xem đặt dưới khung 3D;
   công cụ của chế độ đang mở (Dựng, VSEPR, Tinh thể) sang cột phải, trên khung thông tin. Cờ giao diện mới tắt: không làm gì. */
if(window.GD&&GD.on&&window.PHANTU) (function(){
const V=$('#v-phan-tu'), H=V.querySelector('.vhead'), D=(t,c)=>{ const e=document.createElement(t); e.className=c; return e; };
V.classList.add('pt-dm');
const MID=D('div','gm-mid'), TL=D('div','gc-tools'), OUT=V.querySelector('.pt-out'); MID.append($('#ptMode')); OUT.querySelectorAll('.btn').forEach(b=>b.classList.remove('sm')); TL.append(OUT); H.append(MID,TL);
/* chủ đề */
const TP=$('#ptTopics'), BX=D('label','pt-cd'); BX.innerHTML='<span>Chủ đề</span><select id="ptCd"></select>'; V.querySelector('.pt-lib').prepend(BX); const SE=BX.querySelector('select');
function chuDe(){ const B=[...TP.querySelectorAll('button')]; if(!B.length) return; const k=B.map(b=>b.dataset.k+b.textContent).join('|'); if(SE.dataset.s!==k){ SE.dataset.s=k; SE.innerHTML=B.map(b=>'<option value="'+b.dataset.k+'">'+esc(b.textContent)+'</option>').join(''); }
  const c=B.find(b=>b.getAttribute('aria-selected')==='true'); if(c) SE.value=c.dataset.k; const g=SE.nextElementSibling; if(g&&g.matches('.gx-s')) g.firstChild.textContent=c?c.textContent:''; BX.hidden=TP.hidden; }
SE.addEventListener('change',()=>{ const b=TP.querySelector('[data-k="'+SE.value+'"]'); if(b) b.click(); });
new MutationObserver(chuDe).observe(TP,{childList:true,subtree:true,attributes:true,characterData:true});
/* hàng nút dưới khung 3D, cột phải */
const VB=D('div','pt-bar pt-vb'); ['ptLP','ptCT','ptSpin','ptReset','ptClear'].forEach(i=>VB.append($('#'+i))); V.querySelector('.pt-stage').after(VB);
const RT=D('div','pt-rt'), IN=$('#ptInfo'); IN.before(RT); RT.append($('#ptBuildBar'),$('#ptVseprBar'),$('#ptCryBar'),IN);
/* dòng phụ của tiêu đề là tên phân tử đang mở */
function ten(){ const n=IN.querySelector('.pt-name'); GD.head('phan-tu',null,n?n.textContent:'Mô hình phân tử 3D',true); } new MutationObserver(ten).observe(IN,{childList:true,subtree:true,characterData:true});
new ResizeObserver(()=>{ const w=V.clientWidth; if(!w) return; V.classList.toggle('pt-3',w>=1120&&innerHeight>=600); V.classList.toggle('pt-1',w<760); xep(); }).observe(V);
GX.auto('#v-phan-tu .pt');
/* màn hẹp hơn ba cột: công cụ của chế độ nằm ngay dưới khung 3D; một cột: thư viện là nút mở, chọn xong thì đóng lại và hình ở ngay trên (L27) */
const TB=['ptBuildBar','ptVseprBar','ptCryBar'].map(i=>$('#'+i)), LB=D('button','pt-lbt'), LI=V.querySelector('.pt-lib'), SG=V.querySelector('.pt-stage'); LB.type='button'; LB.setAttribute('aria-expanded','false'); LB.textContent='Chọn phân tử'; LI.prepend(LB);
const mo=on=>{ V.classList.toggle('pt-lo',on); LB.setAttribute('aria-expanded',String(on)); }; LB.addEventListener('click',()=>mo(!V.classList.contains('pt-lo')));
LI.addEventListener('click',e=>{ if(!e.target.closest('.pt-item')||!V.classList.contains('pt-1')) return; mo(false); requestAnimationFrame(()=>{ const r=SG.getBoundingClientRect(); if(r.top<0||r.bottom>innerHeight) SG.scrollIntoView({block:'center'}); }); });
function xep(){ const o=V.classList.contains('pt-3')?RT:null; TB.forEach(b=>{ if(o){ if(b.parentNode!==RT) RT.insertBefore(b,IN); } else if(b.parentNode!==SG.parentNode) VB.before(b); }); }
const s0=ONSHOW['phan-tu']; ONSHOW['phan-tu']=()=>{ s0(); chuDe(); ten(); const c=V.querySelector('.pt-item[aria-current=true]'), l=V.querySelector('.pt-lib'); if(c&&V.classList.contains('pt-3')) l.scrollTop=Math.max(0,c.offsetTop-l.clientHeight/2); };
})();
