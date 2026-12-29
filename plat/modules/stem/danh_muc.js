/* ===== Thí nghiệm STEM trong giao diện mới (docs/giao-dien/SPEC-GIAO-DIEN-MOI.md mục 7) =====
   Mở ra là danh mục 52 thí nghiệm dựng sẵn (THE), bấm thẻ thì vào bàn; nút Tự lắp thí nghiệm mở hộp khai báo (khai_bao.js) rồi vào bàn trống. Danh mục TT86, Dự án mẫu bỏ từ phiên bản 142.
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
  open:x=>hoiMo('[data-i="'+I.indexOf(x)+'"]',x.f.b,()=>mo(x.n)) });
L.el.hidden=true; LUU_BAI.on(()=>{ if(shown&&dang) L.draw(); });
L.el.addEventListener('click',e=>{ const s=e.target.closest('[data-s]'), i=s&&+s.dataset.s; if(!s||!C.savedList()[i]) return; hoiMo('[data-s="'+i+'"]',C.savedList()[i].d.bench,()=>moLuu(i)); });
const hoiMo=PHS.guard('stem',async(q,b,f)=>{ nho(q); if(await giuBai(b,'mo')) f(); },'mở bài');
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
/* bài tự lắp ở nhóm b chưa lưu: hỏi trước khi thay (SPEC-TU-LAP mục 5.5). kieu: 'moi' lắp bài mới, 'mo' mở bài khác. Trả về true nếu được thay bàn; false thì đưa về bài đang lắp */
async function giuBai(b,kieu){ if(!b||!STEM_KB.chuaLuu(b)) return true; const T=(x,v)=>I18N.t(x,v), s=C.S(), n=s.items.filter(o=>o.bench===b).length, ten=s.x['title_'+b], moi=kieu==='moi';
  const r=await LUU_BAI.hop(T('Bài đang lắp chưa được lưu'),'<p data-noi18n>'+esc(ten?T('Bàn “{b}” đang có {n} thiết bị của bài “{t}”.',{b:T(nhom(b)),n:n,t:ten}):T('Bàn “{b}” đang có {n} thiết bị của một bài tự lắp.',{b:T(nhom(b)),n:n}))+' '+esc(T(moi?'Lắp thí nghiệm mới thì bài này sẽ mất.':'Mở bài khác thì bài này sẽ mất.'))+'</p>',[['luu',T(moi?'Lưu rồi lắp bài mới':'Lưu rồi mở bài khác'),'pri'],['ko',T('Không lưu')]],null,{huy:'Tiếp tục bài đang lắp',chat:true,dau:'[data-lb=luu]'});
  if(r&&r[0]==='ko') return true; if(r){ C.setBench(b); $('#bdName').value=ten||T('Bài tự lắp'); if(await LUU_BAI.luu()) return true; }
  KHO.none=false; tu=true; seen[b]=1; U.gotoBench(b); $('#bdName').value=ten||''; if(shown) chon(false); return false; }
/* moi: luôn bắt đầu từ bàn trống; đổi nhóm bằng ô chọn thì giữ bài tự lắp chưa lưu của nhóm đó */
function toi(b,moi){ KHO.none=false; ban=b; U.gotoBench(b); if(moi||(!seen[b]&&!STEM_KB.chuaLuu(b))) C.clearBench(); seen[b]=1; $('#bdName').value=C.title()||''; C.save(); U.refresh(); chon(false); }
function tuLam(k,b){ seen={}; tu=true; if(k&&b){ cap=k; STEMTAB.lv(k); toi(b,true); return; } cap=ban=''; KHO.none=true; const s=C.S(); s.sel=null; s.selW=null; chon(false); }
const tuMoi=PHS.guard('stem',async()=>{ const r=await STEM_KB.hoi({c:L.S.c,b:L.S.b}); if(!r||!shown||!await giuBai(r.b,'moi')) return; if(dang) nho('.gc-cd'); tuLam(r.c,r.b); if(r.v) STEM_KB.dat(r.b,r.v); },'tự lắp thí nghiệm');
function thanh(){ const v=!KHO.none&&STEM_KB.lay(ban); PK.innerHTML='<label class="dm-pf" for="stCap"><span>Cấp</span><select id="stCap"><option value="">Chọn cấp học</option>'+Object.keys(CAP).map(k=>'<option value="'+k+'"'+(k===cap?' selected':'')+'>'+CAP[k]+'</option>').join('')+'</select></label><label class="dm-pf t" for="stNhom"><span>Nhóm</span><select id="stNhom"'+(cap?'':' disabled')+'><option value="">'+(cap?'Chọn nhóm hoạt động':'Chọn cấp học trước')+'</option>'+(cap?D.benches.map(b=>'<option value="'+b[0]+'"'+(b[0]===ban?' selected':'')+'>'+esc(b[1])+'</option>').join(''):'')+'</select></label><p>'+(KHO.none?'Chọn xong thì kho thiết bị mở ra.':'Đổi nhóm thì bàn của nhóm cũ vẫn được giữ trong lần tự lắp này.')+'</p>'+(KHO.none||(v&&(v.m||v.k))?'':'<button type="button" class="btn" data-kb="sua">Ghi mục đích</button>'); }
PK.addEventListener('change',e=>{ if(!KHO.none&&!goc()) seen[C.S().bench]=1; const id=e.target.id; if(id==='stCap'){ cap=e.target.value; if(cap) STEMTAB.lv(cap); else ban=''; } else if(id==='stNhom') ban=e.target.value; else return; if(cap&&ban) toi(ban); else { KHO.none=true; U.catalog(); dong(); } });
/* ---- đổi giữa danh mục và bàn ---- */
const goc=()=>{ const s=C.S(); return s&&s.x['tpl_'+s.bench]||''; };
const coBai=()=>{ const s=C.S(); return !!s&&C.cur==='stem'&&(!!C.title()||s.items.some(o=>o.bench===s.bench)); };
function chon(v){ dang=v; if(v) KHO.none=false; dong(); if(v){ napAnh(); L.draw(); ve(); } keu(true); if(!v){ U.setLeft('cat'); requestAnimationFrame(()=>{ C.change(true); [...W.children].forEach(x=>x.scrollTop=0); }); } }
const len=()=>{ V.scrollTop=0; if(!V.classList.contains('dm3')) scrollTo(0,0); };
function dong(){ const b=!dang, no=b&&KHO.none, tl=b&&(no||!goc()); V.classList.toggle('dm-chon',!b); V.classList.toggle('dm-trong',no); L.el.hidden=!dang; EM.hidden=!no; if(no) EM.innerHTML='<b>Bàn thiết kế đang trống</b><span>Chọn cấp học và nhóm hoạt động ở phía trên để lấy thiết bị.</span>';
  B('ve').hidden=!dang||!coBai(); B('tu').hidden=no||(b&&tl); B('thoat').hidden=!b; PK.hidden=!tl;
  if(tl&&!no){ cap=lv(); ban=C.S().bench; } const v=!no&&STEM_KB.lay(ban), k='stem'+[no,cap,ban,!!(v&&(v.m||v.k))]; if(tl&&PK.dataset.k!==k){ PK.dataset.k=k; thanh(); } if(window.BENCH_STEPS) BENCH_STEPS.render(); tieuDe(); }
function tieuDe(){ const n='Thí nghiệm STEM'; if(dang) GD.head('stem',n,I.length+' thí nghiệm dựng sẵn',true);
  else if(KHO.none) GD.head('stem','Tự lắp thí nghiệm',n,true); else { const t=C.title(); GD.head('stem',t||'Tự lắp thí nghiệm',[n,CAP[lv()],nhom(C.S().bench)].join(' · '),!t); } }
H.addEventListener('click',e=>{ const b=e.target.closest('[data-st]'), k=b&&b.dataset.st; if(!k) return; if(k==='thoat') chon(true); else if(k==='tu') tuMoi(); else { if(dang) nho('.gc-cd'); chon(false); } });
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
return { items:I, giuBai:giuBai, mo:mo, moLuu:moLuu, chon:chon, tuLam:tuLam, draw:L.draw, S:L.S, get dang(){ return dang; },
  anh:A=>{ I.forEach(x=>{ x.im=A['stem|'+x.n]||''; }); if(shown&&dang) L.draw(); } };
})();
