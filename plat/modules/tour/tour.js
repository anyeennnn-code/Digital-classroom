/* ===== Hướng dẫn lần đầu (module tour) =====
   Lần đầu mở một phân hệ thì hiện lần lượt các gợi ý ngắn, mỗi gợi ý chỉ vào một nút / vùng chính (khung sáng quanh vùng đó).
   Nút: Bỏ qua (tắt hướng dẫn của phân hệ này), Trước, Tiếp / Xong; phím Esc = Bỏ qua, ←/→ = Trước/Tiếp.
   Đã xem ghi ở store 'tour.seen' ({phân hệ: true}). Nút “Hướng dẫn nhanh” ở chân thanh phân hệ mở lại hướng dẫn của phân hệ đang mở.
   Vùng không có hoặc đang ẩn thì bỏ qua gợi ý đó. Trình duyệt tự động (kiểm thử, navigator.webdriver) không tự hiện,
   trừ khi localStorage 'phs.tour.test' = '1'. API: window.TOUR = {start(view), stop(), reset(), steps, active}. */
(function(){
const t=s=>(window.I18N?I18N.t(s):s);
const STEPS={
  'notemath':[
    ['#nm-toolbar','Thanh công cụ','Chọn bút, chữ, đường kẻ, công thức, sơ đồ tư duy… theo từng nhóm.'],
    ['#nm-tool-options','Thanh tùy chọn','Đổi màu, cỡ nét, loại bút của công cụ đang chọn.'],
    ['#nm-stage','Trang giấy','Viết, vẽ trực tiếp bằng chuột, bút cảm ứng hoặc ngón tay; lăn chuột để cuộn, kéo hai ngón để phóng to.'],
    ['[data-id="formula.dock-toan"],[data-id="core.dock-toan"]','ToánPad, Máy tính bên cạnh','Mở ToánPad hoặc Giả lập máy tính ở khung bên phải mà vẫn viết tiếp trong sổ.']],
  'soan-de':[
    ['#deTitle','Tên đề','Đặt tên đề. Đề tự lưu trên máy sau mỗi lần gõ.'],
    ['#dePages','Trang đề','Gõ như trong Word: “Câu 1.” tự đánh số, “A. … B. … C. … D. …” tự thẳng cột, công thức viết trong $…$.'],
    ['#deCheck','Kiểm tra đề','Tìm câu thiếu đáp án, phương án trùng trước khi in hoặc phát.'],
    ['#deExp','Tải và phát đề','Tải PDF, Word bản giáo viên hoặc học sinh, hoặc phát cho học sinh làm trực tuyến.']],
  'thi-nghiem':[
    ['#bdSubj','Chọn môn','Vật lý, Hóa học, Sinh học hoặc Toán.'],
    ['#bdBench','Chọn chủ đề','Mỗi chủ đề là một bàn thí nghiệm có thiết bị riêng.'],
    ['#bdLib','Thư viện bài','Bấm một bài để mở ngay; thẻ Thiết bị để tự lắp thí nghiệm.'],
    ['#bdNM','Ghi bài','Chụp bàn thí nghiệm và số liệu sang NoteMath.']],
  'stem':[
    ['#stemLv','Cấp học','Chọn THCS hoặc THPT: mỗi cấp có bộ bài riêng.'],
    ['#stemTab','Nội dung','Xưởng thiết kế, Danh mục thiết bị theo Thông tư 86, Dự án mẫu.'],
    ['#v-stem #bdLib','Bài mẫu','Chọn bài, chỉnh thông số rồi chạy thử; kết quả Đạt / Chưa đạt hiện bên dưới bàn.']],
  'toan':[
    ['#tpFrame','ToánPad','Hàng thẻ trên cùng: Tính toán, Đồ thị, Hình học, Hình không gian, Trục số, Dãy số, Thống kê, Tài chính.'],
    ['#tpFrame','Gửi sang NoteMath','Nút màu xanh lá ở cuối hàng thẻ đưa hình đang xem vào trang NoteMath.']],
  'video':[
    ['#lsList','Bài giảng hình động','Chọn bài rồi bấm Phát; chỉnh tốc độ, xem từng bước.'],
    ['#vdList','Thư viện video','Video của lớp: bấm để xem, sửa hoặc xóa.'],
    ['#vaT','Thêm video','Dán liên kết hoặc tải tệp MP4, WebM (tối đa 20 MB).']],
  'may-tinh':[
    ['#emuModel','Model máy tính','Chọn model; bản giả lập do BITEX cung cấp.'],
    ['#emuFrame','Máy tính','Bấm phím bằng chuột hoặc gõ bàn phím như máy thật.'],
    ['#emuFixBtn','Cách sửa lỗi thao tác','Máy báo lỗi sau khi bấm =? Bấm nút này để xem nguyên nhân và các phím cần bấm lại.'],
    ['#emuSend','Gửi sang ToánPad','Gửi bảng giá trị, thống kê, phương trình sang ToánPad để vẽ đồ thị.']],
  'ai':[
    ['#aiMode','Cách dùng AI','Kiểm tra lời giải của học sinh hoặc trò chuyện hỏi đáp.'],
    ['#aiDe','Đề bài','Gõ hoặc dán đề bài, rồi lời giải cần kiểm tra.'],
    ['#aiGo','Gửi','AI nhận xét từng bước và chỉ chỗ sai.']],
  'phieu':[
    ['#shPick','Chọn phiếu','Các phiếu học tập của lớp, cả phiếu phát từ Soạn đề.'],
    ['#shBody','Làm bài','Học sinh làm bài, nộp và xem kết quả ngay.'],
    ['#shTeach','Giáo viên','Tạo phiếu mới, xem kết quả của cả lớp.']]
};
const seen=()=>store.get('tour.seen',{})||{};
function markSeen(v){ const o=seen(); o[v]=true; store.set('tour.seen',o); }
function visible(el){ if(!el) return false; const r=el.getBoundingClientRect(); return r.width>4&&r.height>4&&!el.closest('[hidden]'); }
function find(sel){ return sel.split(',').map(s=>$(s.trim())).find(visible)||null; }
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
  const r=el.getBoundingClientRect(), vw=innerWidth, vh=innerHeight, pad=6;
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
  try{ cur.el.scrollIntoView({block:'nearest',inline:'nearest'}); }catch(e){}
  box.querySelector('.tour-step').textContent=t('Hướng dẫn nhanh')+' · '+(i+1)+'/'+L.length;
  box.querySelector('.tour-h').textContent=t(s[1]); box.querySelector('.tour-p').textContent=t(s[2]);
  box.querySelector('.tour-skip').textContent=t('Bỏ qua');
  const pv=box.querySelector('.tour-prev'); pv.textContent=t('Trước'); pv.hidden=i===0;
  box.querySelector('.tour-next').textContent=t(i>=L.length-1?'Xong':'Tiếp');
  box.hidden=false; ring.hidden=false; requestAnimationFrame(place); setTimeout(place,250);
  box.querySelector('.tour-next').focus({preventScroll:true}); }
function start(v,force){ v=v||curView; const list=STEPS[v]; if(!list) return false;
  if(!force&&seen()[v]) return false; stop(false); ui(); cur={v:v,list:list,i:0,el:null}; go(0,1); return !!cur; }
function stop(done){ if(cur&&done) markSeen(cur.v); cur=null; if(box){ box.hidden=true; ring.hidden=true; } }
function auto(){ if(navigator.webdriver){ try{ if(localStorage.getItem('phs.tour.test')!=='1') return; }catch(e){ return; } }
  const v=curView; setTimeout(()=>{ if(curView===v&&!cur) start(v,false); },700); }
addEventListener('hashchange',()=>{ if(cur&&cur.v!==curView) stop(false); auto(); });
addEventListener('resize',()=>place()); addEventListener('scroll',()=>place(),true);
document.addEventListener('keydown',e=>{ if(!cur) return; if(e.key==='Escape'){ e.stopPropagation(); stop(true); } else if(e.key==='ArrowRight'&&!/INPUT|TEXTAREA|SELECT/.test((e.target.tagName||''))) { box.querySelector('.tour-next').click(); } else if(e.key==='ArrowLeft'&&cur.i>0&&!/INPUT|TEXTAREA|SELECT/.test((e.target.tagName||''))) go(cur.i-1,-1); },true);
/* nút xem lại ở chân thanh phân hệ */
const foot=$('#rail .rfoot');
if(foot){ const b=document.createElement('button'); b.type='button'; b.className='btn sm tour-again'; b.id='tourAgain'; b.textContent='Hướng dẫn'; b.title='Xem lại hướng dẫn của phân hệ đang mở';
  b.onclick=()=>{ if(window.SHELL&&SHELL.menu) try{ SHELL.menu(false); }catch(e){} start(curView,true); }; foot.insertBefore(b,foot.querySelector('#setBtn')||foot.querySelector('.ver')); }
const st=document.createElement('style'); st.textContent=
 '.tour-ring{position:fixed;z-index:900;border-radius:10px;box-shadow:0 0 0 3px var(--accent),0 0 0 9999px rgba(10,24,48,.38);pointer-events:none;transition:all .18s ease}'
+'.tour-box{position:fixed;z-index:901;background:var(--surface);color:var(--ink);border:1px solid var(--line2);border-top:4px solid var(--accent);border-radius:10px;padding:12px 14px;box-shadow:var(--shadow-lg);display:flex;flex-direction:column;gap:6px;font-size:14px}'
+'.tour-step{font-size:11.5px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--accent)}'
+'.tour-h{font-size:15.5px;color:var(--title,var(--ink))}.tour-p{color:var(--ink);line-height:1.5}'
+'.tour-row{display:flex;gap:6px;align-items:center;margin-top:4px}.tour-gap{flex:1}'
+'.tour-again{align-self:flex-start}'
+'@media (prefers-reduced-motion:reduce){.tour-ring{transition:none}}';
document.head.appendChild(st);
window.TOUR={ start:start, stop:()=>stop(false), reset:()=>store.set('tour.seen',{}), steps:STEPS, get active(){ return cur?{view:cur.v,i:cur.i,n:cur.list.length}:null; } };
if(document.readyState==='complete') auto(); else addEventListener('load',auto);
})();
