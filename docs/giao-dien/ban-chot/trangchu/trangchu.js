/* Trang chủ: giới thiệu, tìm bài ở mọi phân hệ, các phân hệ xếp theo nhóm. Bản mẫu để duyệt. */
(function(){
const V=$('#v-trang-chu'), A=window.TC_ANH, icOf=v=>{ const s=$('#side a[data-v="'+v+'"] svg'); return s?s.outerHTML:''; };
const nTN=GDC_L.length, nMP=MOPHONG.items.length, PL=STEMFLOW.PL, nST=Object.keys(PL).length, nPT=PT_LIB.items.length;
/* ---- nhóm phân hệ ---- */
const G=[['Giảng dạy','Chuẩn bị bài, trình bày bảng và ra đề.',[['notemath','NoteMath','Viết bảng, công thức, sơ đồ tư duy.','Lưu thành sổ, xuất PDF'],['soan-de','Soạn đề','Gõ đề có công thức, hình và bảng.','Tải PDF, Word'],['video','Video, bài mẫu','Bài giảng vẽ từng bước và thư viện video.','Xem lại từng bước']]],
['Tính toán','Từ phép tính đến đồ thị, hình không gian.',[['toan','ToánPad','Đồ thị, hình học, Oxyz, thống kê, tài chính.','8 thẻ công cụ'],['may-tinh','Giả lập máy tính','Bấm phím như máy CASIO cầm tay.','fx-580VN X, fx-880BTG PLUS']]],
['Thí nghiệm','Lắp dụng cụ, đo, ghi số liệu và xử lí.',[['thi-nghiem','Thí nghiệm ảo','Vật lí, Hóa học, Sinh học trên bàn có dụng cụ đo.',nTN+' bài'],['stem','Thí nghiệm STEM','Thiết kế, chạy thử và cải tiến sản phẩm.',nST+' đề tài']]],
['Mô phỏng','Đổi tham số để thấy hiện tượng thay đổi.',[['mo-phong','Mô phỏng','Toán, Vật lí, Hóa học, Sinh học kèm đồ thị.',nMP+' mục'],['phan-tu','Cấu trúc phân tử','Xoay, dựng phân tử 3D, xem VSEPR và tinh thể.',nPT+' phân tử']]]];
$('#tcB').innerHTML=G.map(g=>'<section class="tc-b" data-n="'+g[2].length+'"><header><h2>'+g[0]+'</h2><p>'+g[1]+'</p></header><div class="tc-l">'+g[2].map(m=>'<a class="tc-c" href="#'+m[0]+'" data-m="'+m[0]+'"><img src="'+A[m[0]]+'" alt="" loading="lazy"><div><b>'+m[1]+'</b><span>'+m[2]+'</span><em>'+m[3]+'</em></div></a>').join('')+'</div></section>').join('');
/* ---- hình mở đầu: dụng cụ thật của các phân hệ ---- */
$('#tcS').innerHTML='<svg class="pl" viewBox="0 0 600 350" preserveAspectRatio="none" aria-hidden="true"><path d="M0 250C70 250 90 60 170 60S270 300 350 300 440 90 510 90 580 170 600 190" fill="none" stroke="#1C74C8" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>'
+'<a class="k4" href="#thi-nghiem" data-q="kính hiển vi" aria-label="Thí nghiệm Sinh học"><img src="'+A.o_scope+'" alt=""><span>Sinh học</span></a>'
+'<a class="k3" href="#phan-tu" aria-label="Cấu trúc phân tử"><canvas id="tcM"></canvas><span>Phân tử 3D</span></a>'
+'<a class="k2" href="#thi-nghiem" aria-label="Thí nghiệm ảo, chuẩn độ"><img class="b" src="'+A.o_burette+'" alt=""><img class="f" src="'+A.o_tflask+'" alt=""><span>Chuẩn độ</span></a>'
+'<a class="k1" href="#may-tinh" aria-label="Giả lập máy tính fx-580VN X"><img src="'+A.calc+'" alt=""><span>fx-580VN X</span></a>';
let M=null; const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function mol(on){ if(!M&&on){ M=PT_VIEW.create($('#tcM'),{}); M.setMol(PT_MODEL.fromLib(PT_LIB.data('benzene'))); } if(M){ M.setSpin(on&&!calm()); if(on) M.redraw(); } }
/* ---- mở bài ---- */
const go=(h,f,t)=>{ location.hash=h; setTimeout(()=>{ try{ f(); }catch(e){ PHS.err('trangchu',e,'mở '+h); } },t||260); };
const oTN=n=>go('thi-nghiem',()=>GDC.open(n));
const oST=n=>go('stem',()=>{ const has=()=>BENCH.def('stem').templates.some(x=>x[0]===n); if(!has()){ const b=$('#stemLv [data-k="'+(store.get('stem.lv','thcs')==='thcs'?'thpt':'thcs')+'"]'); if(b) b.click(); } setTimeout(()=>LabShell.openTpl('stem','tpl',n),120); },320);
const oMP=id=>go('mo-phong',()=>MOPHONG.openItem(MOPHONG.items.find(x=>x.id===id)));
const oPT=k=>go('phan-tu',()=>PHANTU.openKey(k));
const MON={ly:'Vật lí',hoa:'Hóa học',sinh:'Sinh học',toan:'Toán'}, nz=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
let D=null; function data(){ if(D) return D; D=[]; G.forEach(g=>g[2].forEach(m=>D.push([m[1],'Phân hệ',()=>{ location.hash=m[0]; },m[2]])));
  GDC_L.forEach(x=>D.push([x[1],'Thí nghiệm ảo · '+MON[x[0]],()=>oTN(x[1])])); MOPHONG.items.forEach(x=>D.push([MOPHONG.title(x),'Mô phỏng · '+MON[x.s],()=>oMP(x.id)]));
  Object.keys(PL).forEach(n=>D.push([n,'Thí nghiệm STEM',()=>oST(n)])); PT_LIB.items.forEach(x=>D.push([x.n,'Phân tử · '+x.k,()=>oPT(x.k)])); D.forEach(d=>{ d.t=nz(d[0]); d.k=d.t+' '+nz(d[1])+' '+nz(d[3]||''); }); return D; }
/* ---- ô tìm ---- */
const Q=$('#tcQ'), R=$('#tcR'); let H=[], cur=-1;
function find(q){ const w=nz(q).split(/\s+/).filter(Boolean), f=w.join(' '); if(!w.length) return []; return data().map((d,i)=>[d,w.every(x=>d.k.includes(x))?(d.t.startsWith(f)?0:d.t.includes(f)?1:w.every(x=>d.t.includes(x))?2:3):9,i]).filter(x=>x[1]<9).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0]); }
function show(){ const all=find(Q.value); H=all.slice(0,30); cur=H.length?0:-1; const on=!!Q.value.trim(); R.hidden=!on; Q.setAttribute('aria-expanded',on); R.innerHTML=H.length?H.map((d,i)=>'<button type="button" role="option" id="tcO'+i+'" data-i="'+i+'" tabindex="-1" aria-selected="'+(i===cur)+'"><span>'+esc(d[0])+'</span><small>'+esc(d[1])+'</small></button>').join(''):'<p>Không có bài nào khớp. Thử từ ngắn hơn, ví dụ “sóng”, “acid”.</p>'; mark(); }
function mark(){ R.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-selected',i===cur)); if(cur>=0){ Q.setAttribute('aria-activedescendant','tcO'+cur); const b=$('#tcO'+cur); if(b) b.scrollIntoView({block:'nearest'}); } else Q.removeAttribute('aria-activedescendant'); }
const shut=()=>{ R.hidden=true; Q.setAttribute('aria-expanded',false); }, run=i=>{ const d=H[i]; if(!d) return; Q.value=''; shut(); d[2](); };
Q.addEventListener('input',show); Q.addEventListener('focus',()=>{ if(Q.value.trim()) show(); }); Q.addEventListener('keydown',e=>{ if(e.key==='Escape'){ if(!R.hidden){ e.preventDefault(); shut(); } } else if(e.key==='Enter'){ e.preventDefault(); run(cur); } else if(H.length&&!R.hidden&&(e.key==='ArrowDown'||e.key==='ArrowUp')){ e.preventDefault(); cur=(cur+(e.key==='ArrowDown'?1:H.length-1))%H.length; mark(); } });
R.addEventListener('mousedown',e=>e.preventDefault()); R.addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) run(+b.dataset.i); }); document.addEventListener('pointerdown',e=>{ if(!e.target.closest('.tc-q')) shut(); });
[['Đo I và U trong mạch',()=>oTN('Mạch nối tiếp: đo I và U')],['Ném xiên',()=>oMP(MOPHONG.items.find(x=>/ném xiên/i.test(MOPHONG.title(x))).id)],['Phân tử benzene',()=>oPT('benzene')]].forEach(x=>{ const b=document.createElement('button'); b.type='button'; b.textContent=x[0]; b.onclick=x[1]; $('#tcG').append(b); });
$('#tcS .k2').addEventListener('click',e=>{ e.preventDefault(); oTN(GDC_L.find(x=>/^Chuẩn độ dung dịch NaOH/.test(x[1]))[1]); }); $('#tcS .k4').addEventListener('click',e=>{ e.preventDefault(); go('thi-nghiem',()=>{ GDC.set({m:'sinh'}); GDC.pick(true); }); });
/* ---- điểm nổi bật ---- */
$('#tcW').innerHTML=[['thi-nghiem','Đo ở Thí nghiệm ảo','Dụng cụ có giới hạn đo, độ chia nhỏ nhất và sai số.'],['may-tinh','Tính trên máy CASIO','Học sinh tự nhập số liệu. Trang chỉ phím và kiểm tra lại.'],['toan','Vẽ ở ToánPad','Bảng số liệu thành các điểm và đường hồi quy.'],['notemath','Ghi vào NoteMath','Hình đưa vào sổ, mở lại được để sửa tiếp.']].map(x=>'<li><i>'+icOf(x[0])+'</i><b>'+x[1]+'</b><span>'+x[2]+'</span></li>').join('');
$('#tcP').innerHTML=[['Ghi rõ yêu cầu cần đạt','Bài thí nghiệm, đề tài STEM và mục mô phỏng đều nêu mục tiêu và yêu cầu cần đạt theo chương trình.'],['Học sinh tự tìm kết quả','Trong bài thí nghiệm, đáp án và giá trị tham khảo chỉ hiện sau khi bấm Kết thúc.'],['Dùng ngay, không cần tài khoản','Sổ và đề lưu trên thiết bị đang dùng, chuyển sang máy khác bằng tệp.'],['Hợp với lớp học của bạn','Có tiếng Việt và tiếng Anh, giao diện sáng và tối, dùng được trên máy tính và điện thoại.']].map(x=>'<div><dt>'+x[0]+'</dt><dd>'+x[1]+'</dd></div>').join('');
$('#tcT').onclick=()=>$('#tourAgain').click(); $('#tcF').onclick=()=>{ const b=$('#fbBtn'); if(b) b.click(); }; addEventListener('load',()=>{ $('#tcF').hidden=!$('#fbBtn'); });
/* ---- thanh phân hệ xếp theo nhóm ---- */
const S=$('#side'); S.querySelectorAll('.grp').forEach(x=>x.remove()); const h=document.createElement('a'); h.href='#trang-chu'; h.dataset.v='trang-chu'; h.innerHTML='<span class="ic">'+$('.brand svg').outerHTML+'</span>Trang chủ'; S.append(h);
G.forEach(g=>{ const d=document.createElement('div'); d.className='grp'; d.textContent=g[0]; S.append(d); g[2].forEach(m=>{ const a=S.querySelector('a[data-v="'+m[0]+'"]'); if(a) S.append(a); }); }); { const p=S.querySelector('a[data-v="phieu"]'); if(p) S.append(p); }
$('.brand').href='#trang-chu';
ONSHOW['trang-chu']=()=>{ GDC.skin(); try{ mol(true); }catch(e){ PHS.err('trangchu',e,'phân tử'); } setTimeout(()=>GDC.homeSide(true),60); }; ONHIDE['trang-chu']=()=>{ shut(); mol(false); document.body.classList.remove('gdc'); };
window.TRANGCHU={find:find};
if(curView==='trang-chu') ONSHOW['trang-chu'](); else if(!location.hash||curView==='trang-chu') location.hash='#trang-chu';
$$('#side a').forEach(a=>{ if(a.dataset.v===curView) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
})();
