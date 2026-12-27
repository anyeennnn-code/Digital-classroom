/* ===== Mô phỏng trong giao diện mới (docs/giao-dien/SPEC-GIAO-DIEN-MOI.md mục 8.3) =====
   Màn hình đầu là danh mục 91 mô phỏng (THE): lọc theo môn, lớp, chủ đề; mục đã lưu trên máy ở đầu. Trong mục: tên và ba màn Quan sát – Giải thích – Vận dụng ở thanh tiêu đề,
   nút lưu, chụp ở bên phải, Thoát về danh mục; sân khấu tự cao vừa màn hình để nút Chạy luôn thấy được.
   Khung 9 vùng (shell.js) giữ nguyên, chỉ chuyển chỗ nút có sẵn. Ảnh thẻ: anh-mo-phong/anh.js, sinh bằng tools/gen_the_bai.js mo-phong.
   Cờ giao diện mới tắt hoặc thiếu module giao_dien: không làm gì. window.MP_DM cho kiểm thử. */
if(window.GD&&GD.on&&window.THE&&window.MOPHONG&&window.MPS2) window.MP_DM=(function(){
const M=MOPHONG, V=$('#v-mo-phong'), H=V.querySelector('.vhead'), host=$('#mpHost'), GR=MP_CAT.groups;
const MN={ly:'Vật lí',hoa:'Hóa học',sinh:'Sinh học',toan:'Toán'}, MC={ly:'#C2410C',hoa:'#7E22CE',sinh:'#15803D',toan:'#BE185D'}, OR=Object.keys(MN);
const nhom=it=>(GR[it.s].find(g=>g[0]===it.g)||[0,''])[1]; let dang=true, shown=false;
V.classList.add('mp-dm','mp-chon'); $('#mpSubj').hidden=true;
/* ---- thanh tiêu đề ---- */
const MID=document.createElement('div'), TL=document.createElement('div'); MID.className='gm-mid'; TL.className='gc-tools'; H.append(MID,TL);
H.insertAdjacentHTML('beforeend','<button type="button" class="btn gm-x" hidden><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h5v16h-5M4 12h11M11 8l4 4-4 4"/></svg><span>Thoát</span></button>');
const X=H.querySelector('.gm-x'), keu=GD.GL.bind(TL); X.onclick=()=>chon(true);
/* ---- danh mục ---- */
const I=M.items.map(it=>{ const y=M.ycOf(it)||{}; return {it:it,n:M.title(it),yb:y.c||M.lop(it),y:(y.y||[]).filter(Boolean).concat(!(y.y||[]).some(Boolean)&&y.m?[y.m]:[]),tags:[[MN[it.s],MC[it.s]],[M.lop(it)]].concat(it.fit==='mo_rong'?[['Mở rộng']]:[]),f:{m:it.s,g:M.grades(it),t:it.s+'.'+it.g}}; });
const chu=()=>I.forEach(x=>{ x.yc=x.y.map(s=>I18N.t(s)).join(' '); }); chu();
const mon=S=>S.m?[S.m]:OR, luu=()=>store.get('mophong.saved',[]).map((s,i)=>[s,i]).filter(x=>x[0]&&x[0].v2&&MN[x[0].subj]);
const L=THE.luoi({id:'mo-phong',host:host,items:I,unit:'mô phỏng',ql:'Tìm mô phỏng',qp:'Ví dụ: con lắc, nguyên phân',
  fl:[{k:'m',l:'Môn',all:'Tất cả các môn',opts:()=>OR.map(k=>({v:k,l:MN[k],c:MC[k]})),on:S=>{ if(S.t&&S.m&&S.t.split('.')[0]!==S.m) S.t=''; }},
      {k:'g',l:'Lớp',all:'Tất cả các lớp',opts:()=>[6,7,8,9,10,11,12].map(g=>({v:g,l:'Lớp '+g}))},
      {k:'t',l:'Chủ đề',all:'Tất cả chủ đề',hide:1,opts:S=>[].concat(...mon(S).map(m=>(S.m?[]:[{h:MN[m]}]).concat(GR[m].map(g=>({v:m+'.'+g[0],l:g[1]})))))}],
  groups:S=>[].concat(...mon(S).map(m=>GR[m].map(g=>[(S.m?'':I18N.t(MN[m])+' · ')+I18N.t(g[1]),x=>x.f.t===m+'.'+g[0]]))),
  extra:S=>{ const sv=luu().filter(x=>!S.m||x[0].subj===S.m); return S.g||S.t||!sv.length?'':'<h2>Mô phỏng đã lưu trên máy này <small>'+sv.length+' mục</small></h2><div class="gc-sv">'+sv.map(x=>'<button type="button" class="gc-s" data-sv="'+x[1]+'"><i style="background:'+MC[x[0].subj]+'">'+MN[x[0].subj]+'</i><b data-noi18n>'+esc(x[0].n)+'</b></button>').join('')+'</div>'; },
  open:x=>M.openItem(x.it)});
L.el.addEventListener('click',e=>{ const b=e.target.closest('[data-sv]'), s=b&&store.get('mophong.saved',[])[+b.dataset.sv], it=s&&M.items.find(x=>x.id===s.id); if(it) M.openItem(it,s.cfg||undefined); });
let coAnh=false; const napAnh=()=>{ if(coAnh) return; coAnh=true; const s=document.createElement('script'); s.src='anh-mo-phong/anh.js'; s.onerror=()=>{ coAnh=false; s.remove(); }; document.head.append(s); };
/* ---- đổi giữa danh mục và mục đang mở ---- */
let cuon=0;
function chon(v){ if(v&&!dang) MPS2.pause(); if(!v&&dang) cuon=scrollY; const doi=v!==dang; dang=v; V.classList.toggle('mp-chon',v); L.el.hidden=!v; host.hidden=v; X.hidden=v; MID.hidden=TL.hidden=v; if(!v) keu(true);
  if(v){ napAnh(); L.draw(); GD.head('mo-phong','Mô phỏng',I.length+' mô phỏng Vật lí, Hóa học, Sinh học, Toán',true); if(doi&&shown) scrollTo(0,cuon); } else { ten(); if(shown){ scrollTo(0,0); MPS2.resume(); } vua(); } }
function ten(){ const it=M.items.find(x=>x.id===MPS2.cur); if(!it) return; const T=I18N.t, l=M.lop(it); GD.head('mo-phong',T(M.title(it)),['Mô phỏng',MN[it.s],nhom(it)].concat(l===MN[it.s]?[]:[l],it.fit==='mo_rong'?['Mở rộng']:[]).map(x=>T(x)).join(' · '),false); }
const o0=MPS2.open; MPS2.open=function(it,cfg){ TL.querySelectorAll('.btn').forEach(b=>b.remove()); MID.textContent=''; /* shell.js tìm nút theo id trong cả trang nên phải bỏ nút của mục trước */
  const r=o0(it,cfg); if(!r) return r; MID.append($('#mp2Scr')); ['mp2Link','mp2Save','mp2NM'].forEach(id=>{ const b=$('#'+id); if(b) TL.append(b); }); $('#mp2Reps').insertAdjacentHTML('afterbegin','<span class="mp-hien">Hiển thị</span>'); new MutationObserver(vua).observe($('#mpZ3'),{childList:true}); hang(); chon(false); return r; };
/* mục có nút sang Cấu trúc phân tử: thanh tiêu đề hẹp thì các nút xuống hàng thứ hai để tên mục không bị ép */
function hang(){ V.classList.toggle('mp-2h',V.clientWidth<(TL.querySelector('#mp2Link')?1400:1060));  /* dưới 1060 px (khung máy tính đang mở) nút xuống hàng hai để tên bài còn chỗ */ }
/* ---- sân khấu cao vừa phần còn lại của màn hình (210 – 640 px) ---- */
let ft=0; function vua(){ cancelAnimationFrame(ft); ft=requestAnimationFrame(()=>{ const m=$('#mp2'), g=m&&m.querySelector('.mp2-grid'); if(!g) return; const A=[...m.querySelectorAll('.mp2-cv')].find(c=>c.offsetParent), z2=$('#mpZ2'), z3=$('#mpZ3');
  if(dang||!A||innerWidth<901||V.classList.contains('mp-1')){ ['--cv','--h2','--h3'].forEach(k=>g.style.removeProperty(k)); return; }
  const h=innerHeight-10-(z2.getBoundingClientRect().top+scrollY)-(z2.offsetHeight-A.offsetHeight)-z3.offsetHeight; g.style.setProperty('--cv',Math.max(210,Math.min(640,Math.floor(h)))+'px');
  /* hàng của sân khấu và thanh thời gian cao đúng bằng nội dung: bảng điều khiển dài hơn thì lấn xuống, không đẩy giãn hai khối này */
  g.style.setProperty('--h2',z2.offsetHeight+(z3.hidden?10:0)+'px'); g.style.setProperty('--h3',(z3.hidden?0:z3.offsetHeight+10)+'px'); }); }
const sau=()=>setTimeout(vua,0); host.addEventListener('click',sau); host.addEventListener('change',sau); MID.addEventListener('click',sau); addEventListener('resize',vua);
new ResizeObserver(()=>{ const w=V.clientWidth; if(!w) return; V.classList.toggle('mp-1',w<860); hang(); vua(); }).observe(V);
GX.auto('#mpHost');
ONSHOW['mo-phong']=()=>{ shown=true; chu(); M.baoChuyen(); chon(dang||!MPS2.cur); };
ONHIDE['mo-phong']=()=>{ shown=false; MPS2.pause(); };
I18N.on(()=>{ chu(); if(!shown) return; if(dang) L.draw(); else { MPS2.resume(); ten(); } });
return { items:I, S:L.S, draw:L.draw, chon:chon, vua:vua, get dang(){ return dang; }, anh:A=>{ I.forEach(x=>{ x.im=A[x.it.id]||''; }); if(dang&&shown) L.draw(); } };
})();
