/* ===== Giao diện mới: khung trang (docs/giao-dien/SPEC-GIAO-DIEN-MOI.md mục 5) =====
   window.GD.on = cờ PHS_FLAGS.giao_dien_moi. Cờ tắt: GD chỉ còn {on:false}, trang giữ nguyên giao diện cũ.
   Cờ bật: xếp thanh phân hệ theo nhóm, viên kính trượt, dòng phụ ở đầu mỗi phân hệ, hộp Cài đặt tự đóng, lớp gdm-d khi đang hiện tối.
   Module khác chỉ dùng: GD.on, GD.toi(), GD.onToi(hàm), GD.GL (viên trượt), GD.NHOM (nhóm phân hệ), GD.head(phân hệ, tên, dòng phụ, viết hoa), GD.trangChu(). */
window.GD={on:!!PHS_FLAGS.giao_dien_moi};
if(GD.on) (function(){
const R=document.documentElement, mq=matchMedia('(prefers-color-scheme: dark)'), ln=[]; R.classList.add('gdm');
/* ---- sáng / tối: claude.ai có thể tự đặt data-theme nên đọc thuộc tính, không đọc lựa chọn đã lưu ---- */
const toi=()=>R.dataset.theme?R.dataset.theme==='dark':mq.matches;
let was=toi(); R.classList.toggle('gdm-d',was);
function sync(){ const d=toi(); if(d===was) return; was=d; R.classList.toggle('gdm-d',d); ln.forEach(f=>{ try{ f(d); }catch(e){ PHS.err('giao_dien',e,'đổi sáng / tối'); } }); }
mq.addEventListener('change',sync); new MutationObserver(sync).observe(R,{attributes:true,attributeFilter:['data-theme']});
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---- máy yếu: đang cuộn mà quá nửa số khung hình chậm hơn 38 ms (24 khung liền; chế độ tiết kiệm pin chạy 30 hình một giây, 33 ms, không tính là chậm) thì đổi kính sang nền đặc tới khi đóng thẻ (SPEC mục 13).
   Kiểm thử tự động không tự đổi, trừ khi sessionStorage 'gd.nhe.thu' = '1' ---- */
(function(){ const K='gd.nhe', ss=(k,v)=>{ try{ return v===undefined?sessionStorage.getItem(k):sessionStorage.setItem(k,v); }catch(e){ return null; } }, nhe=()=>R.classList.add('gdm-nhe');
  if(ss(K)==='1'){ nhe(); return; } if(navigator.webdriver&&ss('gd.nhe.thu')!=='1') return;
  let T=[], cuoi=0, chay=false, truoc=0; const dem=t=>{ if(performance.now()-cuoi>160||document.hidden){ chay=false; T=[]; return; } if(truoc) T.push(t-truoc); truoc=t; if(T.length>=24){ const X=T.slice().sort((a,b)=>a-b); T=[]; if(X[12]>38){ nhe(); ss(K,'1'); removeEventListener('scroll',nghe,true); return; } } requestAnimationFrame(dem); };
  const nghe=()=>{ cuoi=performance.now(); if(!chay){ chay=true; truoc=0; requestAnimationFrame(dem); } }; addEventListener('scroll',nghe,{passive:true,capture:true}); })();
/* ---- viên kính trượt giữa các nút: GL.bind(hộp, bộ chọn mục đang mở) trả về hàm đưa viên về mục đó ---- */
const GL={ calm:calm,
  to(box,el,now){ const p=box.querySelector(':scope>.gl'); if(!p) return; box.querySelectorAll('[data-on]').forEach(x=>x.removeAttribute('data-on')); if(!el||!el.offsetWidth){ p.style.opacity=0; return; }
    const s=p.style, dy=Math.abs(el.offsetTop-p.offsetTop), far=dy+Math.abs(el.offsetLeft-p.offsetLeft), up=dy>4; s.transition=now||s.opacity!=='1'?'opacity .2s':'';
    s.left=el.offsetLeft+'px'; s.top=el.offsetTop+'px'; s.width=el.offsetWidth+'px'; s.height=el.offsetHeight+'px'; s.opacity=1; el.setAttribute('data-on','');
    if(!now&&far>4&&p.animate&&!calm()) p.animate([{scale:'1 1'},{scale:up?'.84 1.2':'1.2 .84',offset:.4},{scale:up?'1.05 .96':'.96 1.05',offset:.75},{scale:'1 1'}],{duration:460,easing:'ease-out'}); },
  bind(box,cur){ const g=document.createElement('i'); g.className='gl'; g.setAttribute('aria-hidden','true'); box.prepend(g); const home=now=>GL.to(box,cur?box.querySelector(cur):null,now);
    box.addEventListener('mouseover',e=>{ const b=e.target.closest('a,button'); if(b&&!b.disabled&&box.contains(b)) GL.to(box,b); }); box.addEventListener('mouseleave',()=>home()); return home; } };
/* ---- nhóm phân hệ: thứ tự chung của thanh phân hệ và Trang chủ ---- */
const NHOM=[['Giảng dạy',['notemath','soan-de','video']],['Tính toán',['toan','may-tinh']],['Thí nghiệm',['thi-nghiem','stem']],['Mô phỏng',['mo-phong','phan-tu']]];
const S=$('#side'), dangMo=v=>{ const a=S.querySelector('a[data-v="'+v+'"]'); return !!a&&!a.hidden&&!!$('#v-'+v); };
S.querySelectorAll('.grp').forEach(x=>x.remove());
const con=[...S.querySelectorAll('a[data-v]')].map(a=>a.dataset.v);
NHOM.forEach(g=>{ const d=document.createElement('div'); d.className='grp'; d.textContent=g[0]; S.append(d); g[1].forEach(v=>{ const a=S.querySelector('a[data-v="'+v+'"]'); if(a){ S.append(a); con.splice(con.indexOf(v),1); } }); });
con.forEach(v=>S.append(S.querySelector('a[data-v="'+v+'"]')));
const home=GL.bind(S,'a[aria-current]'); addEventListener('hashchange',()=>setTimeout(home,40)); addEventListener('resize',()=>home(true)); if(window.ResizeObserver) new ResizeObserver(()=>home(true)).observe(S);
S.addEventListener('scroll',()=>S.classList.toggle('cuon',S.scrollTop>1),{passive:true});
/* ---- đầu phân hệ: tên viết hoa, một dòng phụ ngắn. Lời giới thiệu dài đã có ở Hướng dẫn ---- */
const PHU={'notemath':'Sổ ghi chép, bảng giảng','soan-de':'Đề kiểm tra','mo-phong':'Toán, Vật lí, Hóa học, Sinh học','phan-tu':'Mô hình phân tử 3D','thi-nghiem':'Vật lí, Hóa học, Sinh học','stem':'Đề tài THCS, THPT','toan':'Tính toán, đồ thị, hình học','video':'Bài giảng hình động, thư viện video','may-tinh':'Bản giả lập của BITEX'};
function head(v,ten,phu,hoa){ const h=$('#v-'+v+'>.vhead'), t=h&&h.querySelector('.gc-tt'); if(!t) return; const h1=t.querySelector('h1'), p=t.querySelector('p'); if(ten!=null) h1.textContent=ten; if(p&&phu!=null) p.textContent=phu; h1.classList.toggle('hoa',hoa!==false); }
const LOI={}; /* lời giới thiệu dài của phân hệ, chuyển vào bước đầu của Hướng dẫn (TP1) */
Object.keys(PHU).forEach(v=>{ const h=$('#v-'+v+'>.vhead'), t=h&&[...h.children].find(x=>x.querySelector('h1')); if(!t) return; t.classList.add('gc-tt'); h.classList.remove('labhead'); if(!t.querySelector('p')) t.append(document.createElement('p')); LOI[v]=t.querySelector('p').textContent.trim(); head(v,null,PHU[v]); });
/* ---- hộp Cài đặt: chọn xong thì tự đóng sau 0,25 giây; trên điện thoại đóng cả menu ---- */
const ver=$('#rpop .ver'); if(ver) ver.innerHTML='<span>BITEX EduHub – Kết nối tri thức, kiến tạo trải nghiệm học tập số.</span>';
['#langSeg','#themeSeg'].forEach(q=>{ const b=$(q); if(b) b.addEventListener('click',e=>{ if(!e.target.closest('button')) return; setTimeout(()=>{ const m=$('#rail').classList.contains('open'); SHELL.settings(false); SHELL.menu(false); (m?$('#menuBtn'):$('#setBtn')).focus({preventScroll:true}); },250); }); });
/* ---- nút Trang chủ đứng yên trên đầu thanh phân hệ; module trangchu gọi khi đã sẵn sàng (thiếu module đó thì không có nút) ---- */
function trangChu(){ if($('#tcHome')) return; const a=document.createElement('a'); a.id='tcHome'; a.href='#trang-chu'; a.dataset.v='trang-chu'; a.innerHTML='<span class="ic">'+$('.brand svg').outerHTML+'</span><span>Trang chủ</span>'; S.before(a);
  const b=$('.brand'); b.href='#trang-chu'; b.setAttribute('aria-label','BITEX EDU, về đầu Trang chủ'); b.innerHTML='<img class="tc-logo" alt="" width="540" height="113" src="trang-chu/logo.webp">'; b.addEventListener('click',()=>{ if(curView==='trang-chu') scrollTo({top:0,behavior:calm()?'auto':'smooth'}); }); }
Object.assign(GD,{ loi:LOI, toi:toi, onToi:f=>{ ln.push(f); }, GL:GL, NHOM:NHOM, coPhanHe:dangMo, head:head, homeSide:home, trangChu:trangChu });
})();
