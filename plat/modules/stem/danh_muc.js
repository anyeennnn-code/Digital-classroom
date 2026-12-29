/* ===== Thí nghiệm STEM trong giao diện mới (docs/giao-dien/SPEC-GIAO-DIEN-MOI.md mục 7) =====
   Mở ra là danh mục 52 thí nghiệm dựng sẵn (THE), bấm thẻ thì vào bàn; nút Tự lắp thí nghiệm mở bàn trống. Danh mục TT86, Dự án mẫu bỏ từ phiên bản 142.
   Khác Thí nghiệm ảo: không khóa lắp ráp – mở bài là thêm, bớt thiết bị được ngay; muốn về bài gốc thì Thoát rồi mở lại từ danh mục.
   Bàn, kho thẻ lật (KHO), thanh chọn #dmPk, lời báo #dmEmpty dùng chung với Thí nghiệm ảo (labcore/danh_muc.js); khối nào mượn thì trả lại khi rời phân hệ.
   Cờ giao diện mới tắt: không làm gì. Ảnh thẻ: anh-stem/anh.js, sinh bằng tools/gen_the_bai.js stem. window.STEM_DM cho stem_shop.js, stem.js và kiểm thử. */
if(window.DANH_MUC&&window.STEMX&&window.STEMTAB) window.STEM_DM=(function(){
const C=LabCore, U=LabShell, V=$('#v-stem'), H=V.querySelector('.vhead'), W=$('#bdWrap'), PK=$('#dmPk'), EM=$('#dmEmpty'), HP=$('#bdMain .bhelp'), CB=W.querySelector('.bcatbox'), D=C.def('stem'), en=()=>I18N.lang()==='en';
const CAP={thcs:'THCS',thpt:'THPT'}, LOAI=k=>STEMFLOW.LBL[k][0], MON=['KHTN','Vật lí','Hóa học','Sinh học','Toán','Công nghệ','Tin học'];
const lv=()=>store.get('stem.lv','thcs'), nhom=b=>(D.benches.find(x=>x[0]===b)||[0,''])[1];
V.classList.add('dm','dm-chon'); KHO.bat('stem',{trong:'Chọn cấp học và nhóm hoạt động ở phía trên để mở kho thiết bị.'});
/* ---- đầu phân hệ ---- */
const TL=document.createElement('div'), ic=d=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
$('#stemLv').hidden=true; TL.className='gc-tools'; TL.innerHTML='<button type="button" class="btn" data-st="ve"><span>Về bàn thiết kế</span></button><button type="button" class="btn" data-st="tu"><span>Tự lắp thí nghiệm</span></button>'; H.append(TL);
H.insertAdjacentHTML('beforeend','<button type="button" class="btn gm-x" data-st="thoat">'+ic('<path d="M14 4h5v16h-5M4 12h11M11 8l4 4-4 4"/>')+'<span>Thoát</span></button>');
const B=k=>H.querySelector('[data-st='+k+']'), keu=GD.GL.bind(TL);
/* ---- danh mục 52 đề tài: lấy thẳng từ mẫu của xưởng, mục tiêu và dòng chương trình từ yc.js, loại bài từ phan_loai.js ---- */
const I=STEMX.TPL.map(t=>{ const y=C.ycOf('stem',t[0])||{}, l=(STEMFLOW.PL[t[0]]||['sp'])[0], km=(y.k||[]).map(a=>[MON.find(m=>a[0].startsWith(m)),a[2]]), mon=km.map(a=>a[0]); return {n:t[0],y:y,yh:'Mục đích',f:{c:t[3],b:t[2],l:l,m:mon},tags:km.concat([[LOAI(l)],[CAP[t[3]]]])}; });
const chu=()=>I.forEach(x=>{ x.yc=I18N.t(x.y.m||''); }); chu();
const L=THE.luoi({id:'stem',host:$('#stemShop'),items:I,unit:'thí nghiệm',ql:'Tìm thí nghiệm',qp:'Ví dụ: cầu, robot, cảm biến',
  fl:[{k:'c',l:'Cấp học',all:'THCS và THPT',opts:()=>Object.keys(CAP).map(k=>({v:k,l:CAP[k]}))},
      {k:'b',l:'Nhóm hoạt động',all:'Tất cả các nhóm',opts:()=>D.benches.map(b=>({v:b[0],l:b[1]}))},
      {k:'l',l:'Loại bài',all:'Tất cả các loại',opts:()=>['sp','do','nl'].map(k=>({v:k,l:LOAI(k)}))}],
  groups:()=>D.benches.map(b=>[b[1],x=>x.f.b===b[0]]),
  extra:S=>{ const sv=C.savedList().map((it,i)=>[it,i]).filter(x=>x[0].subj==='stem'); return S.c||S.b||S.l?'':LUU_BAI.the(sv,()=>['STEM','var(--accent)']); },
  open:x=>{ nho('[data-i="'+I.indexOf(x)+'"]'); mo(x.n); }});
L.el.hidden=true; LUU_BAI.on(()=>{ if(shown&&dang) L.draw(); });
L.el.addEventListener('click',e=>{ const s=e.target.closest('[data-s]'), i=s&&+s.dataset.s; if(!s||!C.savedList()[i]) return; nho('[data-s="'+i+'"]'); moLuu(i); });
function moLuu(i){ const it=C.loadSaved(i); if(!it) return; KHO.none=false; const x=C.S(), g=x.x['tpl_'+x.bench]; if(g) STEMFLOW.cap(g); U.exitSim(); U.open('stem'); $('#bdName').value=it.n; if(shown) chon(false); }
let coAnh=false; const napAnh=()=>{ if(coAnh) return; coAnh=true; const s=document.createElement('script'); s.src='anh-stem/anh.js'; s.onerror=()=>{ coAnh=false; s.remove(); }; document.head.append(s); };
/* L36: thoát bài thì về đúng chỗ đang xem trong danh mục, bàn phím đứng ở thẻ vừa mở */
let cuon=null; const nho=q=>{ const c=L.el.querySelector(q); cuon=[V.scrollTop,scrollY,q,c?c.getBoundingClientRect().top:null]; };
const ve=()=>{ if(!cuon){ len(); return; } const [a,b,q,y]=cuon, c=L.el.querySelector(q); cuon=null; const d3=V.classList.contains('dm3'); V.scrollTop=a; if(!d3) scrollTo(0,b); if(!c) return; c.focus({preventScroll:true});
  /* chiều cao các hàng thẻ ngoài màn hình là ước lượng nên phải canh lại theo chính thẻ đó trong vài khung hình */
  let n=0; const canh=()=>{ if(!dang||!shown||!c.isConnected) return; const e=c.getBoundingClientRect().top-y; if(y!=null&&Math.abs(e)>1) (d3?V:window).scrollBy(0,e); if(n++<8) requestAnimationFrame(canh); }; canh(); };
/* ---- mở bài, tự lắp ---- */
let dang=true, shown=false, cap='', ban='', seen={}, tu=false;
function mo(n){ KHO.none=false; tu=false; STEMFLOW.cap(n); if(!U.openTpl('stem','tpl',n)) return false; if(shown) chon(false); return true; }
function toi(b){ KHO.none=false; ban=b; U.gotoBench(b); if(!seen[b]){ C.clearBench(); seen[b]=1; } C.save(); U.refresh(); chon(false); }
function tuLam(k,b){ seen={}; tu=true; if(k&&b){ cap=k; STEMTAB.lv(k); toi(b); return; } cap=ban=''; KHO.none=true; const s=C.S(); s.sel=null; s.selW=null; chon(false); }
function thanh(){ PK.innerHTML='<label class="dm-pf" for="stCap"><span>Cấp</span><select id="stCap"><option value="">Chọn cấp học</option>'+Object.keys(CAP).map(k=>'<option value="'+k+'"'+(k===cap?' selected':'')+'>'+CAP[k]+'</option>').join('')+'</select></label><label class="dm-pf t" for="stNhom"><span>Nhóm</span><select id="stNhom"'+(cap?'':' disabled')+'><option value="">'+(cap?'Chọn nhóm hoạt động':'Chọn cấp học trước')+'</option>'+(cap?D.benches.map(b=>'<option value="'+b[0]+'"'+(b[0]===ban?' selected':'')+'>'+esc(b[1])+'</option>').join(''):'')+'</select></label><p>'+(KHO.none?'Chọn xong thì kho thiết bị mở ra.':'Đổi nhóm thì bàn của nhóm cũ vẫn được giữ trong lần tự lắp này.')+'</p>'; }
PK.addEventListener('change',e=>{ const id=e.target.id; if(id==='stCap'){ cap=e.target.value; if(cap) STEMTAB.lv(cap); else ban=''; } else if(id==='stNhom') ban=e.target.value; else return; if(cap&&ban) toi(ban); else { KHO.none=true; U.catalog(); dong(); } });
/* ---- đổi giữa danh mục và bàn ---- */
const coBai=()=>{ const s=C.S(); return !!s&&C.cur==='stem'&&(!!C.title()||s.items.some(o=>o.bench===s.bench)); };
function chon(v){ dang=v; if(v) KHO.none=false; dong(); if(v){ napAnh(); L.draw(); ve(); } keu(true); if(!v){ U.setLeft('cat'); requestAnimationFrame(()=>{ C.change(true); [...W.children].forEach(x=>x.scrollTop=0); }); } }
const len=()=>{ V.scrollTop=0; if(!V.classList.contains('dm3')) scrollTo(0,0); };
function dong(){ const b=!dang, no=b&&KHO.none, tl=b&&(no||tu||!C.title()); V.classList.toggle('dm-chon',!b); V.classList.toggle('dm-trong',no); L.el.hidden=!dang; EM.hidden=!no; if(no) EM.innerHTML='<b>Bàn thiết kế đang trống</b><span>Chọn cấp học và nhóm hoạt động ở phía trên để lấy thiết bị.</span>';
  B('ve').hidden=!dang||!coBai(); B('tu').hidden=no||(b&&tl); B('thoat').hidden=!b; PK.hidden=!tl;
  if(tl&&!no){ cap=lv(); ban=C.S().bench; } const k='stem'+[no,cap,ban]; if(tl&&PK.dataset.k!==k){ PK.dataset.k=k; thanh(); } if(window.BENCH_STEPS) BENCH_STEPS.render(); tieuDe(); }
function tieuDe(){ const n='Thí nghiệm STEM'; if(dang) GD.head('stem',n,I.length+' thí nghiệm dựng sẵn',true);
  else if(KHO.none) GD.head('stem','Tự lắp thí nghiệm',n,true); else { const t=C.title(); GD.head('stem',t||'Tự lắp thí nghiệm',[n,CAP[lv()],nhom(C.S().bench)].join(' · '),!t); } }
H.addEventListener('click',e=>{ const b=e.target.closest('[data-st]'), k=b&&b.dataset.st; if(!k) return; if(k==='thoat') chon(true); else { if(dang) nho('.gc-cd'); if(k==='ve') chon(false); else tuLam(); } });
C.on('change',()=>{ if(shown&&!dang&&C.cur==='stem') dong(); });
/* bài mở từ phân hệ khác (NoteMath, Trang chủ) thì vào thẳng bàn */
const a0=C.applyTpl; C.applyTpl=i=>{ const r=a0(i); if(C.cur==='stem'){ KHO.none=false; tu=false; if(dang){ dang=false; setTimeout(()=>{ if(shown&&!dang&&V.classList.contains('dm-chon')) chon(false); },0); } } return r; };
/* ---- mượn / trả các khối của bàn ---- */
let cho=null, HP0='', EM0=EM.innerHTML, cu=null;
function muon(){ const y=$('#bdYC'), k=$('#stemLinks'); if(!cho){ cho=document.createComment('bdYC'); y.before(cho); PK.after(y); HP0=HP.innerHTML; HP.innerHTML='<span>Kéo thiết bị từ kho vào bàn, hoặc bấm tên thiết bị.</span><span>Kéo từ cực này sang cực kia để nối dây.</span><span>Phím Delete để xóa, R để xoay.</span>'; cu=store.get('bench.left','lib'); $('#bdLeft').hidden=true; } if(k&&k.parentNode!==$('#bdSide')) $('#bdSide').append(k); }
function tra(){ if(!cho) return; const y=$('#bdYC'), k=$('#stemLinks'); cho.replaceWith(y); if(k) y.after(k); cho=null; HP.innerHTML=HP0; HP.dataset.k=''; $('#bdLeft').hidden=false; PK.hidden=EM.hidden=true; PK.dataset.k=''; EM.innerHTML=EM0; KHO.none=false; GX.undo(W); store.set('bench.left',cu); }
const co3=()=>{ const w=V.clientWidth; if(!w) return; V.classList.toggle('dm3',w>=1090&&innerHeight>=640); V.classList.toggle('dm2',w>=740&&w<1090); }; new ResizeObserver(co3).observe(V); addEventListener('resize',co3);
GX.auto('#v-stem #bdWrap');
const s0=ONSHOW.stem, h0=ONHIDE.stem;
ONSHOW.stem=()=>{ shown=true; co3(); s0(); muon(); KHO.kind='eq'; chon(dang); setTimeout(()=>{ if(shown) U.setLeft('cat'); },0); };
ONHIDE.stem=()=>{ shown=false; h0(); tra(); };
I18N.on(()=>{ chu(); if(shown&&dang) L.draw(); });
return { items:I, mo:mo, moLuu:moLuu, chon:chon, tuLam:tuLam, draw:L.draw, S:L.S, get dang(){ return dang; },
  anh:A=>{ I.forEach(x=>{ x.im=A['stem|'+x.n]||''; }); if(shown&&dang) L.draw(); } };
})();
