/* Trang chủ: giới thiệu, các phân hệ xếp theo nhóm. Bản mẫu để duyệt. */
(function(){
const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const V=$('#v-trang-chu'), A=window.TC_ANH, icOf=v=>{ const s=$('#side a[data-v="'+v+'"] svg'); return s?s.outerHTML:''; };
const nTN=GDC_L.length, nMP=MOPHONG.items.length, PL=STEMFLOW.PL, nST=Object.keys(PL).length, nPT=PT_LIB.items.length;
/* ---- mặt sau của thẻ: mục đích, tính năng nổi bật ---- */
const INF={
notemath:['Trình bày bài giảng và ghi chép như trên bảng, dùng được bút cảm ứng.',['Viết tay, tự kẻ thẳng, tự thành hình','Công thức, bảng, sơ đồ tư duy','Nhận hình từ ToánPad, Thí nghiệm ảo','Nhập PDF, xuất PNG và PDF']],
'soan-de':['Soạn đề kiểm tra đúng cấu trúc và in được ngay.',['Tự nhận câu hỏi, phương án khi gõ hoặc dán','Kéo hình từ NoteMath, ToánPad vào đề','Kiểm tra câu thiếu đáp án','Bản giáo viên và bản học sinh']],
video:['Xem cách trình bày một bài theo từng bước và lưu video bài giảng.',['Bài giảng hình động có lời giải từng bước','Dừng, xem lại từng bước','Thư viện video theo liên kết hoặc tệp']],
toan:['Tính toán, vẽ đồ thị và dựng hình cho môn Toán.',['Đồ thị, hình học phẳng, trục số, dãy số','Hình không gian, Oxyz, khối tròn xoay','Thống kê, hồi quy, toán tài chính','Gửi hình sang NoteMath, Soạn đề']],
'may-tinh':['Hướng dẫn và luyện bấm máy tính CASIO ngay trên màn hình.',['Hai model fx-580VN X và fx-880BTG PLUS','Chỉ nguyên nhân lỗi và phím cần bấm','Gửi bảng, phương trình sang ToánPad']],
'thi-nghiem':['Lắp dụng cụ, đo và xử lí số liệu trước hoặc thay cho buổi thực hành.',['Dụng cụ có giới hạn đo và sai số','Sổ thí nghiệm, đồ thị, báo cáo','Cảnh báo khi thao tác không an toàn','Tự lắp bài mới trên bàn trống']],
stem:['Thiết kế sản phẩm, chạy thử và cải tiến theo tiêu chí Đạt, Chưa đạt.',['Đề tài riêng cho THCS và THPT','Thiết bị theo Thông tư 86/2026','Bản vẽ kĩ thuật của sản phẩm','Kế hoạch bài dạy tải về Word']],
'mo-phong':['Quan sát và giải thích hiện tượng khó thấy trong lớp học.',['Đổi tham số, thấy ngay hình và đồ thị','Chế độ dự đoán trước khi xem','Ghi, quét và sao chép bảng số liệu','Từng mức lớp có cách giải thích riêng']],
'phan-tu':['Nhìn và dựng cấu trúc phân tử trong không gian ba chiều.',['Đo độ dài liên kết, góc liên kết','Dựng phân tử, tự kiểm tra hóa trị','Hình học VSEPR, lai hóa, cis – trans','Tinh thể NaCl, kim loại, phức chất']]};
/* ---- nhóm phân hệ ---- */
const G=[['Giảng dạy','Chuẩn bị bài, trình bày bảng và ra đề.',[['notemath','NoteMath','Viết bảng, công thức, sơ đồ tư duy.','Lưu thành sổ, xuất PDF'],['soan-de','Soạn đề','Gõ đề có công thức, hình và bảng.','Tải PDF, Word'],['video','Video, bài mẫu','Bài giảng vẽ từng bước và thư viện video.','Xem lại từng bước']]],
['Tính toán','Từ phép tính đến đồ thị, hình không gian.',[['toan','ToánPad','Đồ thị, hình học, Oxyz, thống kê, tài chính.','8 thẻ công cụ'],['may-tinh','Giả lập máy tính','Bấm phím như máy CASIO cầm tay.','fx-580VN X, fx-880BTG PLUS']]],
['Thí nghiệm','Lắp dụng cụ, đo, ghi số liệu và xử lí.',[['thi-nghiem','Thí nghiệm ảo','Vật lí, Hóa học, Sinh học trên bàn có dụng cụ đo.',nTN+' bài'],['stem','Thí nghiệm STEM','Thiết kế, chạy thử và cải tiến sản phẩm.',nST+' đề tài']]],
['Mô phỏng','Đổi tham số để thấy hiện tượng thay đổi.',[['mo-phong','Mô phỏng','Toán, Vật lí, Hóa học, Sinh học kèm đồ thị.',nMP+' mục'],['phan-tu','Cấu trúc phân tử','Xoay, dựng phân tử 3D, xem VSEPR và tinh thể.',nPT+' phân tử']]]];
const IC=['<path d="M3 4h18v12H3zM12 16v5M8 21h8M7 8h6M7 11.5h9"/>','<path d="M5 4h14M5 4l7 8-7 8h14"/>','<path d="M9 3h6M10 3v6l-5.5 9.5A1.6 1.6 0 0 0 5.9 21h12.2a1.6 1.6 0 0 0 1.4-2.5L14 9V3M7.5 15h9"/>','<circle cx="12" cy="12" r="1.8" fill="currentColor"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)"/>'].map(x=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+x+'</svg>');
/* tên nhóm: từng chữ cái hiện lần lượt */
const CH=t=>{ let n=0; return t.split(' ').map(w=>'<span class="w">'+[...w].map(c=>'<span class="c" style="--n:'+(n++)+'">'+c+'</span>').join('')+'</span>').join(' '); };
$('#tcB').innerHTML=G.map((g,i)=>'<section class="tc-b" id="tcG'+i+'" tabindex="-1" aria-labelledby="tcH'+i+'"><header><i>'+IC[i]+'</i><h2 id="tcH'+i+'" aria-label="'+g[0]+'"><span aria-hidden="true">'+CH(g[0])+'</span></h2><p>'+g[1]+'</p></header><div class="tc-l">'+g[2].map((m,j)=>'<div class="tc-k" style="--i:'+j+'"><div class="tc-3"><div class="tc-m"><a class="tc-c" href="#'+m[0]+'" data-m="'+m[0]+'"><img src="'+A[m[0]]+'" data-d="trang-chu/'+m[0]+'.webp" width="560" height="350" alt=""><div><b>'+m[1]+'</b><span>'+m[2]+'</span><em>'+m[3]+'</em></div></a><button type="button" class="tc-i" aria-label="Thông tin về '+m[1]+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.01"/></svg>Thông tin</button></div><div class="tc-x" inert><h3>'+m[1]+'</h3><h4>Mục đích</h4><p>'+INF[m[0]][0]+'</p><h4>Tính năng nổi bật</h4><ul>'+INF[m[0]][1].map(x=>'<li>'+x+'</li>').join('')+'</ul><div class="tc-o"><a href="#'+m[0]+'">Mở phân hệ</a><button type="button">Quay lại</button></div></div></div></div>').join('')+'</div></section>').join('');
/* ---- hình mở đầu: dụng cụ thật của các phân hệ ---- */
$('#tcS').innerHTML='<svg class="pl" viewBox="0 0 600 350" preserveAspectRatio="none" aria-hidden="true"><path d="M0 250C70 250 90 60 170 60S270 300 350 300 440 90 510 90 580 170 600 190" fill="none" stroke="#1C74C8" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>'
+'<a class="k4" href="#thi-nghiem" data-q="kính hiển vi" aria-label="Thí nghiệm Sinh học"><img src="'+A.o_scope+'" alt=""><span>Sinh học</span></a>'
+'<a class="k3" href="#phan-tu" aria-label="Cấu trúc phân tử"><canvas id="tcM"></canvas><span>Phân tử 3D</span></a>'
+'<a class="k2" href="#thi-nghiem" aria-label="Thí nghiệm ảo, chuẩn độ"><img class="b" src="'+A.o_burette+'" alt=""><img class="f" src="'+A.o_tflask+'" alt=""><span>Chuẩn độ</span></a>'
+'<a class="k1" href="#may-tinh" aria-label="Giả lập máy tính fx-580VN X"><img src="'+A.calc+'" alt=""><span>fx-580VN X</span></a>';
let M=null; 
function mol(on){ if(!M&&on){ M=PT_VIEW.create($('#tcM'),{}); M.setMol(PT_MODEL.fromLib(PT_LIB.data('benzene'))); } if(M){ M.setSpin(on&&!calm()); if(on) M.redraw(); } }
/* ---- mở bài ---- */
const go=(h,f)=>{ location.hash=h; setTimeout(()=>{ try{ f(); }catch(e){ PHS.err('trangchu',e,'mở '+h); } },260); };
$('#tcS .k2').addEventListener('click',e=>{ e.preventDefault(); go('thi-nghiem',()=>GDC.open(GDC_L.find(x=>/^Chuẩn độ dung dịch NaOH/.test(x[1]))[1])); });
$('#tcS .k4').addEventListener('click',e=>{ e.preventDefault(); go('thi-nghiem',()=>{ GDC.set({m:'sinh'}); GDC.pick(true); }); });
/* ---- điểm nổi bật ---- */
$('#tcW').innerHTML=[['thi-nghiem','Đo ở Thí nghiệm ảo','Dụng cụ có giới hạn đo, độ chia nhỏ nhất và sai số.'],['may-tinh','Tính trên máy CASIO','Học sinh tự nhập số liệu. Trang chỉ phím và kiểm tra lại.'],['toan','Vẽ ở ToánPad','Bảng số liệu thành các điểm và đường hồi quy.'],['notemath','Ghi vào NoteMath','Hình đưa vào sổ, mở lại được để sửa tiếp.']].map(x=>'<li><i>'+icOf(x[0])+'</i><b>'+x[1]+'</b><span>'+x[2]+'</span></li>').join('');
$('#tcP').innerHTML=[['Ghi rõ yêu cầu cần đạt','Bài thí nghiệm, đề tài STEM và mục mô phỏng đều nêu mục tiêu và yêu cầu cần đạt theo chương trình.'],['Học sinh tự tìm kết quả','Trong bài thí nghiệm, đáp án và giá trị tham khảo chỉ hiện sau khi bấm Kết thúc.'],['Dùng ngay, không cần tài khoản','Sổ và đề lưu trên thiết bị đang dùng, chuyển sang máy khác bằng tệp.'],['Hợp với lớp học của bạn','Có tiếng Việt và tiếng Anh, giao diện sáng và tối, dùng được trên máy tính và điện thoại.']].map(x=>'<div><dt>'+x[0]+'</dt><dd>'+x[1]+'</dd></div>').join('');

/* ---- thanh phân hệ xếp theo nhóm ---- */
const S=$('#side'); S.querySelectorAll('.grp').forEach(x=>x.remove()); const h=document.createElement('a'); h.href='#trang-chu'; h.dataset.v='trang-chu'; h.innerHTML='<span class="ic">'+$('.brand svg').outerHTML+'</span>Trang chủ'; S.append(h);
G.forEach(g=>{ const d=document.createElement('div'); d.className='grp'; d.textContent=g[0]; S.append(d); g[2].forEach(m=>{ const a=S.querySelector('a[data-v="'+m[0]+'"]'); if(a) S.append(a); }); }); { const p=S.querySelector('a[data-v="phieu"]'); if(p) S.append(p); }
$('.brand').href='#trang-chu';
/* ---- thanh ngang: nhóm phân hệ; bấm thì cuộn tới vùng của nhóm, viên màu chạy theo khi cuộn ---- */
const N=document.createElement('nav'); N.className='tc-n'; N.id='tcN'; N.setAttribute('aria-label','Nhóm phân hệ');
N.innerHTML=[['Trang chủ',$('.brand svg').outerHTML]].concat(G.map((g,i)=>[g[0],IC[i]])).map((x,i)=>'<button type="button" data-g="'+(i-1)+'" aria-label="'+x[0]+'">'+x[1]+x[0]+'</button>').join(''); $('.rbar').after(N);
const BT=[...N.querySelectorAll('button')], Z=[...V.querySelectorAll('.tc-b')], homeN=GDC.GL.bind(N,'button[aria-current]'); let act=-2, hold=0;
function mark(i,now){ if(i===act) return; act=i; BT.forEach(b=>{ if(+b.dataset.g===i) b.setAttribute('aria-current','true'); else b.removeAttribute('aria-current'); }); homeN(now); const b=BT[i+1]; N.scrollTo({left:b.offsetLeft-(N.clientWidth-b.offsetWidth)/2,behavior:calm()?'auto':'smooth'}); }
function spy(){ if(curView!=='trang-chu'||Date.now()<hold) return; let k=-1; const y=innerHeight*.42; Z.forEach((z,i)=>{ if(z.getBoundingClientRect().top<y) k=i; }); mark(k); }
const play=z=>{ z.classList.remove('ch'); void z.offsetWidth; z.classList.add('ch'); };
N.addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; const i=+b.dataset.g; hold=Date.now()+900; mark(i); const how={behavior:calm()?'auto':'smooth',block:'start'}; if(i<0) scrollTo({top:0,behavior:how.behavior}); else { const z=Z[i]; z.scrollIntoView(how); z.focus({preventScroll:true}); play(z); z.classList.remove('toi'); void z.offsetWidth; z.classList.add('toi'); } setTimeout(spy,950); });
addEventListener('scroll',spy,{passive:true}); addEventListener('resize',()=>{ if(curView==='trang-chu') homeN(true); });
/* ảnh động chỉ tải và chạy khi thẻ ở trong màn hình; giảm chuyển động thì giữ ảnh tĩnh */
const IO=new IntersectionObserver(L=>L.forEach(x=>{ const t=x.target; if(t.tagName==='IMG'){ if(x.isIntersecting&&!calm()){ if(t.src.startsWith('data:')&&!t.w){ t.w=1; const n=new Image(); n.onload=()=>{ t.w=0; if(t.in) t.src=n.src; }; n.onerror=()=>{}; n.src=t.dataset.d; } } else if(!t.src.startsWith('data:')) t.src=A[t.closest('a').dataset.m]; t.in=x.isIntersecting; } else if(x.isIntersecting&&!t.classList.contains('ch')) t.classList.add('ch'); }),{threshold:.12});
/* thẻ 3D: rê chuột thì nghiêng, bấm Thông tin thì lật */
const turn=(k,on)=>{ k.classList.toggle('lat',on); k.style.removeProperty('--rx'); k.style.removeProperty('--ry'); k.querySelector('.tc-m').inert=on; k.querySelector('.tc-x').inert=!on; (on?k.querySelector('.tc-o button'):k.querySelector('.tc-i')).focus({preventScroll:true}); };
V.querySelectorAll('.tc-k').forEach(k=>{ k.querySelector('.tc-i').onclick=()=>{ V.querySelectorAll('.tc-k.lat').forEach(x=>{ if(x!==k) turn(x,false); }); turn(k,true); }; k.querySelector('.tc-o button').onclick=()=>turn(k,false); k.addEventListener('keydown',e=>{ if(e.key==='Escape'&&k.classList.contains('lat')){ e.preventDefault(); turn(k,false); } });
  k.addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse'||calm()||k.classList.contains('lat')) return; const b=k.getBoundingClientRect(); k.style.setProperty('--ry',((e.clientX-b.left)/b.width-.5)*16+'deg'); k.style.setProperty('--rx',(.5-(e.clientY-b.top)/b.height)*12+'deg'); }); k.addEventListener('pointerleave',()=>{ k.style.removeProperty('--rx'); k.style.removeProperty('--ry'); }); });
Z.forEach(z=>IO.observe(z)); V.querySelectorAll('.tc-c img').forEach(i=>IO.observe(i));
ONSHOW['trang-chu']=()=>{ if(window.CALC_SIDE&&CALC_SIDE.isOpen) CALC_SIDE.close(); GDC.skin(); document.body.classList.add('tc'); act=-2; mark(-1,true); setTimeout(()=>homeN(true),80); try{ mol(true); }catch(e){ PHS.err('trangchu',e,'phân tử'); } }; ONHIDE['trang-chu']=()=>{ mol(false); document.body.classList.remove('gdc','tc'); };
/* Trang chủ trên thanh phân hệ đứng yên đúng chỗ ban đầu */
{ const D=$('#side'); D.style.setProperty('--tt',parseFloat(getComputedStyle(D).paddingTop)+'px'); D.addEventListener('scroll',()=>D.classList.toggle('cuon',D.scrollTop>1),{passive:true}); addEventListener('resize',()=>D.style.setProperty('--tt',parseFloat(getComputedStyle(D).paddingTop)+'px')); }
/* Cài đặt: chọn xong ngôn ngữ hoặc giao diện thì tự đóng (chờ 0,25 s để thấy mục vừa chọn); trên điện thoại đóng cả menu */
['#langSeg','#themeSeg'].forEach(q=>$(q).addEventListener('click',e=>{ if(!e.target.closest('button')) return; setTimeout(()=>{ const m=$('#rail').classList.contains('open'); SHELL.settings(false); SHELL.menu(false); (m?$('#menuBtn'):$('#setBtn')).focus({preventScroll:true}); },250); }));
if(curView==='trang-chu') ONSHOW['trang-chu'](); else if(!location.hash||curView==='trang-chu') location.hash='#trang-chu';
$$('#side a').forEach(a=>{ if(a.dataset.v===curView) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
})();
