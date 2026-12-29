/* ===== Mô phỏng trong giao diện mới (docs/giao-dien/SPEC-GIAO-DIEN-MOI.md mục 8.3) =====
   Màn hình đầu là danh mục mô phỏng (THE): lọc theo môn, lớp, chủ đề; mục đã lưu trên máy ở đầu. Trong mục: tên và ba màn Quan sát – Giải thích – Vận dụng ở thanh tiêu đề,
   nút lưu, chụp ở bên phải, Thoát về danh mục; sân khấu tự cao vừa màn hình để nút Chạy luôn thấy được.
   Khung 9 vùng (shell.js) giữ nguyên, chỉ chuyển chỗ nút có sẵn. Ảnh thẻ: anh-mo-phong/anh.js, sinh bằng tools/gen_the_bai.js mo-phong.
   Cờ giao diện mới tắt hoặc thiếu module giao_dien: không làm gì. window.MP_DM cho kiểm thử. */
if(window.GD&&GD.on&&window.THE&&window.MOPHONG&&window.MPS2) window.MP_DM=(function(){
const M=MOPHONG, V=$('#v-mo-phong'), H=V.querySelector('.vhead'), host=$('#mpHost'), GR=MP_CAT.groups;
const MN=Object.assign(GR.khtn?{khtn:'KHTN'}:{},{ly:'Vật lí',hoa:'Hóa học',sinh:'Sinh học',toan:'Toán'}), MC={khtn:'#8A5A00',ly:'#C2410C',hoa:'#7E22CE',sinh:'#15803D',toan:'#BE185D'}, OR=Object.keys(MN);
const nhom=it=>(GR[it.s].find(g=>g[0]===it.g)||[0,''])[1]; let dang=true, shown=false;
V.classList.add('mp-dm','mp-chon'); $('#mpSubj').hidden=true;
/* ---- thanh tiêu đề ---- */
const MID=document.createElement('div'), TL=document.createElement('div'); MID.className='gm-mid'; TL.className='gc-tools'; H.append(MID,TL);
H.insertAdjacentHTML('beforeend','<button type="button" class="btn gm-x" hidden><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h5v16h-5M4 12h11M11 8l4 4-4 4"/></svg><span>Thoát</span></button>');
const X=H.querySelector('.gm-x'), keu=GD.GL.bind(TL); 
/* L11: màn hẹp thì các nút Lưu, Chụp, mở phân hệ khác nằm trong menu ⋯ */
const MN2=document.createElement('div'), MO=document.createElement('button'); MN2.className='mp-menu'; MO.type='button'; MO.className='btn mp-more'; MO.textContent='⋯'; MO.setAttribute('aria-label','Lưu, chụp'); MO.setAttribute('aria-expanded','false'); TL.append(MO,MN2);
const menu=v=>{ TL.classList.toggle('mo',v); MO.setAttribute('aria-expanded',String(v)); }; MO.onclick=e=>{ e.stopPropagation(); menu(!TL.classList.contains('mo')); };
document.addEventListener('click',()=>menu(false)); TL.addEventListener('keydown',e=>{ if(e.key==='Escape'&&TL.classList.contains('mo')){ menu(false); MO.focus(); } });
/* L08: vào mục thì ghi địa chỉ #mo-phong/<id> vào lịch sử trình duyệt; Quay lại của trình duyệt, Thoát, bấm Mô phỏng ở thanh phân hệ đều về danh mục */
const lich=(f,st,h)=>{ try{ history[f](st,'',h); }catch(e){} };
function diaChi(thay){ if(typeof curView==='undefined'||curView!=='mo-phong'||!MPS2.cur) return; const h='#mo-phong/'+MPS2.cur; if(location.hash===h) return; if(thay||M.idDC()) lich('replaceState',history.state,h); else lich('pushState',{mp:1},h); }
X.onclick=()=>{ const lui=history.state&&history.state.mp; chon(true); if(lui) history.back(); else lich('replaceState',null,'#mo-phong'); };
addEventListener('hashchange',()=>{ if(!shown||curView!=='mo-phong') return; const id=M.idDC(); if(!id){ if(!dang) chon(true); return; } if(id===MPS2.cur){ if(dang) chon(false); return; } const it=M.dung(id); if(it) M.openItem(it); });
/* ---- danh mục ---- */
/* L09: từ khóa thêm cho ô tìm kiếm (từ đồng nghĩa, cách gọi cũ, cách gọi đời thường); mọi mục có thêm “lớp n” */
const KW={'ly.dien.dinh-luat-ohm':'định luật ôm om điện trở cường độ hiệu điện thế nicrom','ly.nhiet.dan-nhiet':'truyền nhiệt dẫn nhiệt','ly.nhiet.doi-luu':'truyền nhiệt đối lưu','ly.nhiet.buc-xa':'truyền nhiệt bức xạ nhà kính biến đổi khí hậu','ly.nhiet.khi-ap-suat':'khí lí tưởng Boyle Charles nhiệt độ áp suất thể tích','ly.nhiet.chuyen-the':'nóng chảy sôi bay hơi đông đặc nước đá','ly.nhiet.brown':'nhiệt học phân tử',
 'ly.song.con-lac-don':'dao động điều hòa chu kì','ly.song.song-am':'âm thanh siêu âm hạ âm tần số','ly.song.giao-thoa-young':'khe I-âng ánh sáng vân','ly.song.song-dung':'dao động dây đàn bụng nút','ly.song.giao-thoa-song-nuoc':'giao thoa cực đại cực tiểu',
 'ly.truong.cam-ung-dien-tu':'máy phát điện dòng điện cảm ứng','ly.truong.electron-trong-tu':'electron điện trường','ly.truong.electron-tu-truong':'electron lực Lorentz Lo-ren-xơ','ly.truong.tu-pho':'đường sức từ nam châm','ly.truong.duong-suc-dien':'điện trường Coulomb Cu-lông','ly.truong.tu-truong-dong-thang':'cảm ứng từ quy tắc nắm tay phải',
 'ly.co.nem-xien':'chuyển động ném parabol','ly.co.nang-luong':'cơ năng bảo toàn','ly.co.toc-do-phanh':'vận tốc an toàn giao thông quãng đường phanh','ly.hn.phan-ra':'chu kì bán rã hạt nhân phóng xạ','ly.tv.trang-nhat-nguyet-thuc':'mặt trăng mặt trời thiên văn',
 'hoa.nt.cau-hinh-electron':'nguyên tử orbital lớp vỏ','hoa.nt.vsepr':'hình học phân tử lai hóa','hoa.nt.tinh-the-nacl':'muối ăn ion mạng tinh thể','hoa.nt.bang-tuan-hoan':'bán kính độ âm điện ion hóa nguyên tố','hoa.nt.lien-ket':'liên kết hóa học ion cộng hóa trị','hoa.ts.can-bang-no2':'cân bằng hóa học Le Chatelier','hoa.ts.toc-do-phan-ung':'xúc tác nồng độ','hoa.td.chuan-do-ph':'chuẩn độ pH axit bazơ acid base','hoa.td.acid-base-dien-li':'pH axit bazơ điện li quỳ','hoa.cc.can-bang-phuong-trinh':'cân bằng phản ứng hóa học hệ số','hoa.dh.pin-galvani':'pin điện hóa điện cực','hoa.dh.dien-phan':'mạ điện Faraday','hoa.dh.an-mon':'gỉ sắt',
 'sinh.dt.tai-ban-dna':'ADN nhân đôi DNA','sinh.dt.phien-ma-dich-ma':'ADN ARN DNA RNA mRNA protein gen đột biến','sinh.dt.bo-nst':'nhiễm sắc thể Down đột biến','sinh.dt.morgan':'gene hoán vị gen','sinh.dt.lien-ket-gioi-tinh':'NST X Y mù màu nhiễm sắc thể','sinh.dt.lai-mendel':'Menđen quy luật phân li gen','sinh.dt.pha-he':'di truyền người','sinh.dt.hardy-weinberg':'quần thể tần số allele alen',
 'sinh.tb.nguyen-phan':'phân bào nhiễm sắc thể NST tế bào','sinh.tb.giam-phan':'phân bào nhiễm sắc thể NST giao tử','sinh.tb.tham-thau':'co nguyên sinh ưu trương','sinh.tdc.quang-hop':'CO2 lục lạp ánh sáng','sinh.tdc.trao-doi-nuoc':'thoát hơi nước khí khổng','sinh.md.dap-ung-mien-dich':'vắc xin vacxin kháng thể','sinh.bt.don-vi-than':'nephron tiểu đường','sinh.vs.sinh-truong-vi-khuan':'vi sinh vật','sinh.st.buom-bach-duong':'tiến hóa','sinh.st.thap-sinh-thai':'chuỗi thức ăn hệ sinh thái','sinh.st.tang-truong-quan-the':'sinh thái logistic',
 'toan.ds.ham-bac-hai':'parabol đỉnh','toan.ds.cat-tuyen-tiep-tuyen':'đạo hàm tiếp tuyến','toan.ds.tong-riemann':'tích phân diện tích hình thang cong','toan.ds.mu-logarit':'hàm mũ log','toan.ds.cap-so-nhan':'dãy số giới hạn','toan.hh.lang-tru-chop':'hình hộp hình chóp thể tích hình khối','toan.hh.tru-non-cau':'thể tích mặt cầu khối tròn xoay','toan.hh.giai-tam-giac':'định lý cosin sin','toan.hh.giac-ke-cay':'tỉ số lượng giác tan','toan.hh.giac-ke-toa-nha':'tỉ số lượng giác','toan.hh.conic':'ba đường conic elíp hyperbol','toan.hh.phep-quay-vi-tu':'phép biến hình đồng dạng','toan.tk.ghep-nhom':'tần số trung vị mốt','toan.tk.bieu-do-hop':'tứ phân vị','toan.tc.lai-don-lai-kep':'ngân hàng tiết kiệm lãi suất','toan.tc.tra-gop':'vay ngân hàng lãi suất'};
const tk=it=>M.grades(it).map(g=>'lớp '+g).join(' ')+' '+MN[it.s]+' '+nhom(it)+' '+(KW[it.goc||it.id]||'')+(it.ten||it.cu?' '+M.tenCu(it):'');
const I=M.items.map(it=>{ const y=M.ycOf(it)||{}; return {it:it,kw:tk(it),n:M.title(it),yb:y.c||M.lop(it),k:y.k,gan:y.gan,y:(y.y||[]).filter(Boolean).concat(!(y.y||[]).some(Boolean)&&y.m?[y.m]:[]),tags:[[MN[it.s],MC[it.s]],[M.lop(it)]].concat(it.fit==='mo_rong'?[['Mở rộng']]:[]),f:{m:it.s,g:M.grades(it),t:it.s+'.'+it.g}}; });
const chu=()=>I.forEach(x=>{ x.yc=(x.gan?I18N.t('Bài mở rộng. Nội dung gần nhất trong chương trình:')+' ':'')+(x.k?x.k.map(k=>(k[0]?I18N.t(k[0])+': ':'')+I18N.t(k[1])):x.y.map(s=>I18N.t(s))).join(' ').replace(/v\u0305(ₓ\u0305)?²\u0305/g,(m,a)=>'⟨v'+(a?'ₓ':'')+'²⟩'); }); chu();
const mon=S=>S.m?[S.m]:OR, luu=()=>store.get('mophong.saved',[]).map((s,i)=>[s,i,s&&s.v2&&M.dung(s.id,s.cfg)]).filter(x=>x[2]);
/* bộ lọc nhớ từ lần trước có thể trỏ tới môn, chủ đề không còn bài nào */
{ const z=store.get('gd.loc.mo-phong',null); if(z&&(z.m&&!MN[z.m]||z.t&&!I.some(x=>x.f.t===z.t))){ if(!MN[z.m]) z.m=''; z.t=''; store.set('gd.loc.mo-phong',z); } }
const ngay=t=>t?new Date(t).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
const L=THE.luoi({id:'mo-phong',host:host,items:I,unit:'mô phỏng',ql:'Tìm mô phỏng',qp:'Ví dụ: con lắc, nguyên phân',
  fl:[{k:'m',l:'Môn',all:'Tất cả các môn',opts:()=>OR.map(k=>({v:k,l:MN[k],c:MC[k]})),on:S=>{ if(S.t&&S.m&&S.t.split('.')[0]!==S.m) S.t=''; }},
      {k:'g',l:'Lớp',all:'Tất cả các lớp',opts:()=>[6,7,8,9,10,11,12].map(g=>({v:g,l:'Lớp '+g}))},
      {k:'t',l:'Chủ đề',all:'Tất cả chủ đề',hide:1,opts:S=>[].concat(...mon(S).map(m=>(S.m?[]:[{h:MN[m]}]).concat(GR[m].map(g=>({v:m+'.'+g[0],l:g[1]})))))}],
  groups:S=>[].concat(...mon(S).map(m=>GR[m].map(g=>[(S.m?'':I18N.t(MN[m])+' · ')+I18N.t(g[1]),x=>x.f.t===m+'.'+g[0]]))),
  extra:S=>{ const sv=luu().filter(x=>!S.m||x[2].s===S.m); return S.g||S.t||!sv.length?'':'<h2>Mô phỏng đã lưu trên máy này <small>'+sv.length+' mục</small></h2><div class="gc-sv">'+sv.map(x=>'<div class="mp-sv"><button type="button" class="gc-s" data-sv="'+x[1]+'"><i style="background:'+MC[x[2].s]+'">'+MN[x[2].s]+'</i><span><b data-noi18n>'+esc(x[0].n)+'</b><small data-noi18n>'+esc([ngay(x[0].at),GR.khtn?M.lop(x[2]):'',MPS2.tomTat(x[2].id,x[0].cfg,3)].filter(Boolean).join(' · '))+'</small></span></button><button type="button" class="btn" data-svn="'+x[1]+'">Đổi tên</button><button type="button" class="btn" data-svx="'+x[1]+'">Xóa</button></div>').join('')+'</div>'; },
  open:x=>M.openItem(x.it)});
/* L07: đổi tên, xóa bài đã lưu */
L.el.addEventListener('click',e=>{ const b=e.target.closest('[data-svn],[data-svx]'); if(!b) return; const T=I18N.t, doi=b.dataset.svn!=null, i=+(doi?b.dataset.svn:b.dataset.svx), A=store.get('mophong.saved',[]), s=A[i]; if(!s) return;
  const lam=f=>{ const B=store.get('mophong.saved',[]), j=B.findIndex(x=>x&&x.id===s.id&&x.at===s.at&&x.n===s.n); if(j>=0){ f(B,j); store.set('mophong.saved',B); } L.draw(); };
  if(doi) MPS2.hoi({t:'Đổi tên bài đã lưu',v:s.n,ok:'Đổi tên',f:v=>lam((B,j)=>{ B[j].n=v; })}); else MPS2.hoi({t:'Xóa bài đã lưu?',p:s.n+(s.at?' · '+ngay(s.at):''),ok:'Xóa',f:()=>lam((B,j)=>B.splice(j,1))}); });
L.el.addEventListener('click',e=>{ const b=e.target.closest('[data-sv]'), s=b&&store.get('mophong.saved',[])[+b.dataset.sv], it=s&&M.dung(s.id,s.cfg); if(it) M.openItem(it,s.cfg||undefined); });
let coAnh=false; const napAnh=()=>{ if(coAnh) return; coAnh=true; const s=document.createElement('script'); s.src='anh-mo-phong/anh.js'; s.onerror=()=>{ coAnh=false; s.remove(); }; document.head.append(s); };
/* ---- đổi giữa danh mục và mục đang mở ---- */
let cuon=0;
function chon(v){ if(v&&!dang) MPS2.pause(); if(!v&&dang) cuon=scrollY; const doi=v!==dang; dang=v; V.classList.toggle('mp-chon',v); L.el.hidden=!v; host.hidden=v; X.hidden=v; MID.hidden=TL.hidden=v; if(!v) keu(true);
  if(v){ napAnh(); L.draw(); GD.head('mo-phong','Mô phỏng',I.length+' mô phỏng '+OR.map(k=>MN[k]).join(', '),true); if(doi&&shown) scrollTo(0,cuon); } else { ten(); if(shown){ scrollTo(0,0); MPS2.resume(); } vua(); } }
function ten(){ const it=M.items.find(x=>x.id===MPS2.cur); if(!it) return; const T=I18N.t, l=M.lop(it); GD.head('mo-phong',T(M.title(it)),['Mô phỏng',MN[it.s],nhom(it)].concat(l===MN[it.s]?[]:[l],it.fit==='mo_rong'?['Mở rộng']:[]).map(x=>T(x)).join(' · '),false); }
const o0=MPS2.open; MPS2.open=function(it,cfg){ menu(false); MN2.innerHTML=''; MID.textContent=''; /* shell.js tìm nút theo id trong cả trang nên phải bỏ nút của mục trước */
  const r=o0(it,cfg); if(!r) return r; MID.append($('#mp2Scr')); ['mp2Link','mp2Save','mp2NM'].forEach(id=>{ const b=$('#'+id); if(b) MN2.append(b); }); $('#mp2Reps').insertAdjacentHTML('afterbegin','<span class="mp-hien">Hiển thị</span>'); new MutationObserver(vua).observe($('#mpZ3'),{childList:true}); hang(); chon(false); diaChi(); return r; };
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
ONSHOW['mo-phong']=()=>{ shown=true; chu(); M.baoChuyen(); const c=M.choMo(); if(c&&(c.cfg||c.it.id!==MPS2.cur)){ M.openItem(c.it,c.cfg); return; } chon(c?false:dang||!MPS2.cur); if(!dang) diaChi(true); else if(M.idDC()) lich('replaceState',null,'#mo-phong'); };
ONHIDE['mo-phong']=()=>{ shown=false; MPS2.pause(); };
I18N.on(()=>{ chu(); if(!shown) return; if(dang) L.draw(); else { MPS2.resume(); ten(); } });
return { items:I, S:L.S, draw:L.draw, chon:chon, vua:vua, get dang(){ return dang; }, anh:A=>{ I.forEach(x=>{ x.im=(x.it.goc&&A[x.it.id+'@tach'])||A[x.it.id]||A[x.it.goc]||''; }); if(dang&&shown) L.draw(); } };
})();
