/* ===== Hướng dẫn lần đầu (module tour) =====
   Lần đầu mở một phân hệ thì hiện lần lượt các gợi ý ngắn, mỗi gợi ý chỉ vào một nút / vùng chính (khung sáng quanh vùng đó).
   Nút: Bỏ qua (tắt hướng dẫn của phân hệ này), Trước, Tiếp / Xong; phím Esc = Bỏ qua, ←/→ = Trước/Tiếp.
   Đã xem ghi ở store 'tour.seen' ({phân hệ: true}). Nút “Hướng dẫn nhanh” ở chân thanh phân hệ mở lại hướng dẫn của phân hệ đang mở.
   Vùng không có hoặc đang ẩn thì bỏ qua gợi ý đó. Trình duyệt tự động (kiểm thử, navigator.webdriver) không tự hiện,
   trừ khi localStorage 'phs.tour.test' = '1'. API: window.TOUR = {start(view), stop(), reset(), steps, active}. */
(function(){
const t=s=>(window.I18N?I18N.t(s):s);
const MOI=!!(window.PHS_FLAGS&&PHS_FLAGS.giao_dien_moi); /* giao diện mới: vài câu tả màu nút khác */
const STEPS={
  'notemath':[
    ['html.gdm #v-notemath .gm-mid .seg','Bốn thẻ công cụ','Viết, Chèn, Trang và sổ, Tệp: bấm thẻ nào thì hàng dưới hiện công cụ của thẻ đó.'],
    ['#nm-toolbar','Thanh công cụ','Chọn bút, chữ, đường kẻ, công thức, sơ đồ tư duy… theo từng nhóm.'],
    ['#nm-tool-options','Thanh tùy chọn','Đổi màu, cỡ nét, loại bút của công cụ đang chọn.'],
    ['#nm-stage','Trang giấy','Viết, vẽ trực tiếp bằng chuột, bút cảm ứng hoặc ngón tay; lăn chuột để cuộn, kéo hai ngón để phóng to.'],
    ['html.gdm #v-notemath [data-nut="dock-toan"],html:not(.gdm) [data-id="formula.dock-toan"],html:not(.gdm) [data-id="core.dock-toan"]','ToánPad, Máy tính bên cạnh','Mở ToánPad hoặc Giả lập máy tính ở khung bên phải mà vẫn viết tiếp trong sổ.']],
  'soan-de':[
    ['html.gdm #v-soan-de .de-teb','Tệp đề','Tạo đề mới, mở đề đã lưu trên máy, mở hoặc lưu tệp đề.'],
    ['html.gdm #v-soan-de .de-ct','Cấu trúc đề','Danh sách phần và câu, chấm xanh là câu đã có đáp án. Bấm một câu để tới câu đó.'],
    ['#deTitle','Tên đề','Đặt tên đề. Đề tự lưu trên máy sau mỗi lần gõ.'],
    ['#dePages','Trang đề','Gõ như trong Word: “Câu 1.” tự đánh số, “A. … B. … C. … D. …” tự thẳng cột, công thức viết trong $…$.'],
    ['#deCheck','Kiểm tra đề','Tìm câu thiếu đáp án, phương án trùng trước khi in hoặc phát.'],
    ['html.gdm #deExp .btn,html:not(.gdm) #deExp','Tải và phát đề','Tải PDF, Word bản giáo viên hoặc học sinh, hoặc phát cho học sinh làm trực tuyến.']],
  'mo-phong':[
    ['html.gdm #v-mo-phong .gc-fil','Tìm, lọc mô phỏng','Gõ tên hiện tượng, hoặc chọn môn, lớp, chủ đề. Lớp 6–9 gồm cả các mục KHTN.'],
    ['html.gdm #v-mo-phong .gc-cd','Danh mục mô phỏng','Mỗi thẻ là một hiện tượng kèm yêu cầu cần đạt: bấm thẻ để mở.'],
    ['html.gdm #v-mo-phong #mp2Scr','Ba bước học','Quan sát hiện tượng, xem giải thích rồi vận dụng vào tình huống mới.'],
    ['#mpSubj','Chọn môn','KHTN (lớp 6–9), Vật lí, Hóa học, Sinh học hoặc Toán.'],
    ['#v-mo-phong #mp2Lib || #v-mo-phong #bdLib','Danh sách mô phỏng','Mỗi mục là một hiện tượng: bấm để mở, đổi từng đại lượng rồi quan sát.'],
    ['#v-mo-phong #mpZ2 || #v-mo-phong #bdMain:not([hidden]) #bdCv || #v-mo-phong #simHost','Vùng mô phỏng','Hiện tượng diễn ra ở đây. Bấm Chạy hoặc phím cách để chạy, dừng.'],
    ['#v-mo-phong #mpZ4','Bảng điều khiển','Đổi từng đại lượng, mỗi lần một đại lượng, rồi xem hiện tượng thay đổi thế nào.'],
    ['#v-mo-phong #mpRec','Ghi trạng thái','Mỗi lần bấm thêm một hàng vào bảng. Có số liệu rồi thì vẽ đồ thị hoặc xử lí trên máy tính.'],
    ['#v-mo-phong #mp2Mode','Dự đoán trước','Chọn dự đoán, khảo sát rồi kiểm tra xem dự đoán có đúng không.']],
  'phan-tu':[
    ['html.gdm #v-phan-tu .pt-cd || #ptTopics','Chủ đề','Chọn chủ đề bài học: liên kết hóa học, VSEPR, đồng phân, hydrocarbon…'],
    ['#v-phan-tu .pt-lib','Thư viện theo bài','Phân tử xếp theo bài học của chương trình Hóa học 2018; bấm để mở.'],
    ['#ptCv','Mô hình 3D','Kéo để xoay, lăn chuột để phóng to; bấm nguyên tử để xem kiểu VSEPR, chọn Đo để đo độ dài và góc.'],
    ['#v-phan-tu .pt-bar','Kiểu mô hình, nhãn','Đổi que – bi / đặc / que, hiện nhãn, cặp electron không liên kết.']],
  'thi-nghiem':[
    ['#bdSubj','Chọn môn','Vật lý, Hóa học hoặc Sinh học.'],
    ['#bdBench','Chọn chủ đề','Mỗi chủ đề là một bàn thí nghiệm có thiết bị riêng.'],
    ['#bdLib','Thư viện bài','Bấm một bài để mở ngay; thẻ Thiết bị để tự lắp thí nghiệm.'],
    /* giao diện mới (labcore/danh_muc.js): danh mục, rồi bàn */
    ['.dm .gc-fil','Tìm bài','Lọc theo môn, lớp, chủ đề hoặc gõ tên bài.'],
    ['.dm .gc-cd','Bài dựng sẵn','Mỗi thẻ ghi yêu cầu cần đạt. Bấm thẻ để vào bài.'],
    ['[data-dm=tu]','Tự lắp thí nghiệm','Chọn môn, chủ đề rồi lấy thiết bị từ kho.'],
    ['.dm #bdLeft','Thiết bị, hóa chất, quy trình','Bấm Thông tin trên thẻ để xem mục đích và thông số.'],
    ['[data-dm=them]','Lắp thêm thiết bị','Bài dựng sẵn khóa phần lắp ráp. Bấm nút này để thêm thiết bị, nối lại dây.'],
    ['#bdNM','Ghi bài','Chụp bàn thí nghiệm và số liệu sang NoteMath.']],
  'stem':[
    ['#stemLv','Cấp học','Chọn THCS hoặc THPT: mỗi cấp có bộ bài riêng.'],
    ['#stemTab','Nội dung','Xưởng thiết kế, Danh mục thiết bị theo Thông tư 86, Dự án mẫu.'],
    ['#v-stem #bdLib','Bài mẫu','Chọn bài, chỉnh thông số rồi chạy thử; kết quả Đạt / Chưa đạt hiện bên dưới bàn.'],
    /* giao diện mới (stem/danh_muc.js) */
    ['#v-stem.dm .gc-fil','Tìm đề tài','Lọc theo cấp học, nhóm hoạt động, loại bài hoặc gõ tên đề tài.'],
    ['#v-stem.dm .gc-cd','Đề tài','Mỗi thẻ ghi mục tiêu. Bấm thẻ để vào bàn; thêm, bớt thiết bị được ngay.'],
    ['[data-st=tu]','Tự thiết kế','Chọn cấp học, nhóm hoạt động rồi lấy thiết bị từ kho.']],
  'toan':[ // '@#tpFrame|bộ chọn' = vùng bên trong khung ToánPad (cùng nguồn gốc với trang)
    ['@#tpFrame|.tabs || #tpFrame','Chọn thẻ',MOI?'8 thẻ: Tính toán, Đồ thị, Hình học, Hình không gian, Trục số, Dãy số, Thống kê, Tài chính. Thẻ đang mở có nền trắng.':'8 thẻ: Tính toán, Đồ thị, Hình học, Hình không gian, Trục số, Dãy số, Thống kê, Tài chính. Thẻ đang mở tô màu xanh.'],
    ['@#tpFrame|.pane:not([hidden]) > .panel','Nhập liệu','Gõ lệnh, nhập hàm số hoặc số liệu ở cột bên trái; kết quả và hình hiện bên phải.'],
    ['@#tpFrame|.pane:not([hidden]) .tpbar','Thanh công cụ trên hình','Các nút trên vùng kết quả hoặc hình vẽ: danh mục lệnh, nhóm công cụ (Điểm, Đường, Mặt, khối…), ví dụ. Bấm để mở danh sách. Ở Hình học, Hình không gian, dải xanh bên dưới nói bước tiếp theo.'],
    ['@#tpFrame|.pane:not([hidden]) .tpgear','Hiển thị, cài đặt','Nút bánh răng: trục, lưới, nét khuất, đơn vị góc và các tùy chọn khác của thẻ đang mở.'],
    ['@#tpFrame|.tp-send-nm','Gửi sang NoteMath',MOI?'Đưa hình đang xem vào trang NoteMath.':'Nút xanh lá đưa hình đang xem vào trang NoteMath.']],
  'video':[
    ['html.gdm #v-video .vd-ds,html:not(.gdm) #lsList','Bài giảng hình động','Chọn bài rồi bấm Phát; chỉnh tốc độ, xem từng bước.'],
    ['#vdList','Thư viện video','Video của lớp: bấm để xem, sửa hoặc xóa.'],
    ['html.gdm #v-video .vd-them,html:not(.gdm) #vaT','Thêm video','Dán liên kết hoặc tải tệp MP4, WebM (tối đa 20 MB).']],
  'may-tinh':[
    ['#emuModel','Model máy tính','Chọn model; bản giả lập do BITEX cung cấp.'],
    ['#emuFrame','Máy tính','Bấm phím bằng chuột hoặc gõ bàn phím như máy thật.'],
    ['#emuFixBtn','Cách sửa lỗi thao tác','Máy báo lỗi sau khi bấm =? Bấm nút này để xem nguyên nhân và các phím cần bấm lại.'],
    ['#emuSend','Gửi sang ToánPad','Gửi bảng giá trị, thống kê, phương trình sang ToánPad để vẽ đồ thị.']],
  'phieu':[
    ['#shPick','Chọn phiếu','Các phiếu học tập của lớp, cả phiếu phát từ Soạn đề.'],
    ['#shBody','Làm bài','Học sinh làm bài, nộp và xem kết quả ngay.'],
    ['#shTeach','Giáo viên','Xem kết quả của cả lớp.']]
};
const seen=()=>store.get('tour.seen',{})||{};
function markSeen(v){ const o=seen(); o[v]=true; store.set('tour.seen',o); }
// vùng bên trong khung ToánPad: '@#khung|bộ chọn'. Khung có thể khác nguồn gốc (mở bằng tệp) nên hỏi vị trí qua tin nhắn
// {toanpad:'rects'} (ToánPad trả lời ở 14_bo_cuc.js); vị trí lưu ở RECT[bộ chọn] theo tọa độ trong khung, cộng thêm vị trí của khung.
const RECT={}; let rq=0;
function ask(frameSel,sels,scroll){ const f=$(frameSel); if(!f||!f.contentWindow) return Promise.resolve(false);
  return new Promise(res=>{ const id='t'+(++rq); const done=ok=>{ removeEventListener('message',on); clearTimeout(tm); res(ok); };
    const on=e=>{ const d=e.data; if(!d||d.tprects!==id) return; sels.forEach((x,i)=>{ RECT[frameSel+'|'+x]=d.rects[i]; }); done(true); };
    addEventListener('message',on); const tm=setTimeout(()=>done(false),1200);
    try{ f.contentWindow.postMessage({toanpad:'rects',id:id,sels:sels,scroll:scroll||null},'*'); }catch(e){ done(false); } }); }
function virt(s){ const k=s.indexOf('|'), fs=s.slice(1,k), sel=s.slice(k+1); return {virt:true,frame:fs,sel:sel,key:fs+'|'+sel}; }
function rectOf(el){ if(!el.virt) return el.getBoundingClientRect(); const f=$(el.frame), r=RECT[el.key]; if(!f||!r) return null; const o=f.getBoundingClientRect();
  const left=o.left+f.clientLeft+r[0], top=o.top+f.clientTop+r[1]; return {left:left,top:top,width:r[2],height:r[3],right:left+r[2],bottom:top+r[3]}; }
function visible(el){ if(!el) return false; if(el.virt){ const f=$(el.frame); if(!f||!visible(f)) return false; const r=RECT[el.key]; return !!(r&&r[2]>4&&r[3]>4); }
  const r=el.getBoundingClientRect(); return r.width>4&&r.height>4&&!el.closest('[hidden]'); }
function alts(sel){ return sel.split(' || '); }  // phương án thay thế ngăn bằng ' || '
function find(sel){ return alts(sel).map(s=>s.trim()).map(s=>s[0]==='@'?virt(s):$(s)).find(visible)||null; }
function framed(list){ const by={}; list.forEach(st=>alts(st[0]).forEach(s=>{ s=s.trim(); if(s[0]==='@'){ const v=virt(s); (by[v.frame]=by[v.frame]||[]).push(v.sel); } })); return by; }
function refresh(list,scrollEl){ const by=framed(list); return Promise.all(Object.keys(by).map(fs=>ask(fs,by[fs],scrollEl&&scrollEl.virt&&scrollEl.frame===fs?scrollEl.sel:null))); }
let cur=null, box=null, ring=null;
function ui(){ if(box) return;
  ring=document.createElement('div'); ring.className='tour-ring'; ring.setAttribute('aria-hidden','true');
  box=document.createElement('div'); box.className='tour-box'; box.setAttribute('role','dialog'); box.setAttribute('aria-live','polite');
  box.innerHTML='<div class="tour-step"></div><b class="tour-h"></b><p class="tour-p"></p><div class="tour-row"><button type="button" class="btn sm tour-skip"></button><span class="tour-gap"></span><button type="button" class="btn sm tour-prev"></button><button type="button" class="btn sm pri tour-next"></button></div>';
  document.body.append(ring,box);
  box.querySelector('.tour-skip').onclick=()=>stop(true);
  box.querySelector('.tour-prev').onclick=()=>go(cur.i-1,-1);
  box.querySelector('.tour-next').onclick=()=>{ if(cur.i>=cur.list.length-1) stop(true); else go(cur.i+1,1); };
}
function place(){ if(!cur) return; const el=cur.el; if(!el||!visible(el)){ return; }
  const r=rectOf(el); if(!r) return; const vw=innerWidth, vh=innerHeight, pad=6;
  const top=Math.max(4,r.top-pad), left=Math.max(4,r.left-pad), w=Math.min(vw-8,r.width+pad*2), h=Math.min(vh-8-top,r.height+pad*2);
  Object.assign(ring.style,{top:top+'px',left:left+'px',width:w+'px',height:Math.max(20,h)+'px'});
  const bw=Math.min(340,vw-24); box.style.width=bw+'px';
  const bh=box.offsetHeight||150; let y=r.bottom+12;
  if(y+bh>vh-8) y=r.top-bh-12; if(y<8) y=Math.min(vh-bh-8,Math.max(8,r.top+12));
  let x=Math.min(Math.max(12,r.left),vw-bw-12);
  box.style.top=y+'px'; box.style.left=x+'px'; }
function go(i,dir){ if(!cur) return; const L=cur.list;
  while(i>=0&&i<L.length&&!find(L[i][0])) i+=dir||1;
  if(i<0||i>=L.length){ stop(true); return; }
  cur.i=i; cur.el=find(L[i][0]); const s=L[i];
  if(cur.el.virt) refresh(cur.list,cur.el).then(place); else try{ cur.el.scrollIntoView({block:'nearest',inline:'nearest'}); }catch(e){}
  box.querySelector('.tour-step').textContent=t('Hướng dẫn nhanh')+' · '+(i+1)+'/'+L.length;
  box.querySelector('.tour-h').textContent=t(s[1]); box.querySelector('.tour-p').textContent=t(s[2]);
  box.querySelector('.tour-skip').textContent=t('Bỏ qua');
  const pv=box.querySelector('.tour-prev'); pv.textContent=t('Trước'); pv.hidden=i===0;
  box.querySelector('.tour-next').textContent=t(i>=L.length-1?'Xong':'Tiếp');
  box.hidden=false; ring.hidden=false; requestAnimationFrame(place); setTimeout(place,250);
  box.querySelector('.tour-next').focus({preventScroll:true}); }
/* giao diện mới: thanh tiêu đề chỉ còn một dòng phụ ngắn nên lời giới thiệu phân hệ là bước đầu của hướng dẫn */
function stepsOf(v){ const moi=window.GD&&GD.on, L=STEPS[v]&&STEPS[v].filter(s=>moi||!/^html\.gdm [^,]*$/.test(s[0])), g=window.GD&&GD.on&&GD.loi&&GD.loi[v]; if(!L||!g) return L; const a=document.querySelector('#side a[data-v="'+v+'"]'); return [['#v-'+v+'>.vhead',a?a.textContent.trim():'Giới thiệu',g]].concat(L); }
function start(v,force,tries){ v=v||curView; const list=stepsOf(v); if(!list) return false;
  if(!force&&seen()[v]) return false;
  const by=framed(list); if(Object.keys(by).length&&!(tries<0)){ // hỏi vị trí các vùng trong khung trước (khung chưa nạp xong thì thử lại, tối đa ~8 giây)
    refresh(list).then(ok=>{ if(curView!==v) return; const any=ok.some(Boolean)&&Object.keys(RECT).some(k=>RECT[k]);
      if(!any&&(tries||0)<16){ setTimeout(()=>start(v,force,(tries||0)+1),500); return; } start(v,force,-1); }); return true; }
  if(!force&&seen()[v]) return false; stop(false); const thay=list.filter(st=>find(st[0])); if(!thay.length){ markSeen(v); return false; } /* L14: chỉ đếm các bước chỉ được vào một vùng đang hiện */
  ui(); cur={v:v,list:thay,i:0,el:null}; go(0,1); return !!cur; }
function stop(done){ if(cur&&done) markSeen(cur.v); cur=null; if(box){ box.hidden=true; ring.hidden=true; } }
function auto(){ if(navigator.webdriver){ try{ if(localStorage.getItem('phs.tour.test')!=='1') return; }catch(e){ return; } }
  const v=curView; setTimeout(()=>{ if(curView===v&&!cur) start(v,false); },700); }
addEventListener('hashchange',()=>{ if(cur&&cur.v!==curView) stop(false); auto(); });
addEventListener('resize',()=>{ place(); if(cur) refresh(cur.list).then(place); }); addEventListener('scroll',()=>place(),true);
document.addEventListener('keydown',e=>{ if(!cur) return; if(e.key==='Escape'){ e.stopPropagation(); stop(true); } else if(e.key==='ArrowRight'&&!/INPUT|TEXTAREA|SELECT/.test((e.target.tagName||''))) { box.querySelector('.tour-next').click(); } else if(e.key==='ArrowLeft'&&cur.i>0&&!/INPUT|TEXTAREA|SELECT/.test((e.target.tagName||''))) go(cur.i-1,-1); },true);
/* nút xem lại ở chân thanh phân hệ */
const foot=$('#rail .rfoot');
if(foot){ const b=document.createElement('button'); b.type='button'; b.className='btn sm tour-again'; b.id='tourAgain'; b.textContent='Hướng dẫn'; b.title='Xem lại hướng dẫn của phân hệ đang mở';
  b.onclick=()=>{ if(window.SHELL&&SHELL.menu) try{ SHELL.menu(false); }catch(e){} start(curView,true); }; foot.insertBefore(b,foot.querySelector('#setBtn')||foot.querySelector('.ver')); }
const st=document.createElement('style'); st.textContent=
 '.tour-ring{position:fixed;z-index:900;border-radius:10px;box-shadow:0 0 0 3px var(--accent),0 0 0 9999px rgba(10,24,48,.38);pointer-events:none;transition:all .18s ease}'
+'.tour-box{position:fixed;z-index:901;background:var(--surface);color:var(--ink);border:1px solid var(--line2);border-top:4px solid var(--accent);border-radius:10px;padding:12px 14px;box-shadow:var(--shadow-lg);display:flex;flex-direction:column;gap:6px;font-size:14px}'
+'.tour-step{font-size:11.5px;font-weight:600;color:var(--accent)}'
+'.tour-h{font-size:15.5px;color:var(--title,var(--ink))}.tour-p{color:var(--ink);line-height:1.5}'
+'.tour-row{display:flex;gap:6px;align-items:center;margin-top:4px}.tour-gap{flex:1}'
+'.tour-again{align-self:flex-start}'
+'@media (prefers-reduced-motion:reduce){.tour-ring{transition:none}}';
document.head.appendChild(st);
window.TOUR={ count:v=>{ const L=stepsOf(v)||[]; return refresh(L).then(()=>L.filter(st=>find(st[0])).length); }, start:start, stop:()=>stop(false), reset:()=>store.set('tour.seen',{}), steps:STEPS, get active(){ return cur?{view:cur.v,i:cur.i,n:cur.list.length}:null; } };
if(document.readyState==='complete') auto(); else addEventListener('load',auto);
})();
