/* ===== Giai đoạn 7: phân loại bài STEM, liên kết sang Thí nghiệm ảo / Mô phỏng, thanh 4 bước =====
   Mỗi bài mẫu (tên đúng như TPL trong b_stem.js) có một nhãn chính:
     sp – Sản phẩm: làm ra vật hoặc hệ thống rồi đánh giá theo tiêu chí sản phẩm (ở lại STEM);
     do – Đo đạc: hoạt động chính là đo, hiệu chuẩn, kiểm tra số liệu (có bài luyện đo tương ứng ở Thí nghiệm ảo);
     nl – Nguyên lí: sản phẩm chạy nhờ một nguyên lí khoa học cần hiểu trước (có mục giải thích ở Mô phỏng).
   Cả 52 bài đều giữ tiêu chí Đạt / Chưa đạt của STEM; nhãn chỉ cho biết trọng tâm và nút liên kết nào nên dùng.
   Liên kết (không bắt buộc, độc lập với nhãn): tna = [môn, tên bài mẫu ở Thí nghiệm ảo], mp = id mục Mô phỏng.
   Nút liên kết chỉ hiện khi phân hệ đích có trên trang (STEM vẫn chạy khi tắt Thí nghiệm ảo hoặc Mô phỏng).
   Thanh 4 bước (STEMFLOW.stage, steps.js đọc): Chọn đề tài → Thiết kế → Chế tạo và chạy thử → Đánh giá, cải tiến. */
(function(){
const LBL={sp:['Sản phẩm','Làm ra vật hoặc hệ thống rồi đánh giá theo tiêu chí sản phẩm.'],
  do:['Đo đạc','Trọng tâm là đo, hiệu chuẩn và kiểm tra số liệu; luyện thao tác đo ở Thí nghiệm ảo.'],
  nl:['Nguyên lí','Sản phẩm chạy nhờ một nguyên lí khoa học; xem giải thích ở Mô phỏng trước khi thiết kế.']};
const HOOKE=['ly','Định luật Hooke: đo độ cứng lò xo'], NGHIENG=['ly','Phân tích lực trên mặt phẳng nghiêng'],
  PHEN=['hoa','Xử lí nước đục bằng phèn chua'], MOMEN=['ly','Quy tắc moment lực (đòn bẩy cân bằng)'], CAMUNG=['ly','Cảm ứng điện từ: nam châm và cuộn dây'];
const PL={
 'Hộp giữ nhiệt cho cơm trưa':['sp',{mp:'ly.nhiet.dan-nhiet'}],
 'Pin mặt trời chạy quạt mini':['sp',{}],
 'Tua-bin gió mini thắp đèn':['nl',{mp:'ly.truong.cam-ung-dien-tu',mpc:'k9',tna:CAMUNG}],
 'Cần cẩu nam châm điện':['nl',{mp:'ly.truong.tu-pho'}],
 'Hộp cách âm cho máy bơm bể cá':['sp',{mp:'ly.song.song-am',mpc:'k7'}],
 'Bộ lọc nước sinh hoạt':['sp',{tna:PHEN}],
 'Bình sinh thái kín':['sp',{mp:'sinh.st.be-thuy-sinh'}],
 'Xe tự chế lăn trên máng nghiêng':['sp',{mp:'ly.co.nang-luong',mpc:'k9',tna:NGHIENG}],
 'Cân lò xo tự chế':['do',{tna:HOOKE}],
 'Đèn LED cho mô hình ngôi nhà':['sp',{mp:'ly.dien.dinh-luat-ohm',mpc:'k9'}],
 'Chọn vải làm khẩu trang':['do',{}],
 'Máy chiếu ảnh từ điện thoại':['nl',{tna:['ly','Thấu kính hội tụ tạo ảnh thật']}],
 'Kiểm tra dung sai chi tiết in 3D':['do',{tna:['ly','Đo chiều dài bằng thước']}],
 'Máy quang phổ mini từ đĩa CD':['nl',{mp:'ly.song.giao-thoa-young',tna:['ly','Tán sắc ánh sáng trắng qua lăng kính']}],
 'Mạch phân tần cho loa hai đường tiếng':['nl',{mp:'ly.song.song-am',tna:['ly','Mạch RLC nối tiếp, cộng hưởng']}],
 'Tủ ấp trứng điều khiển tự động':['sp',{}],
 'Xe mô hình leo dốc':['sp',{tna:NGHIENG}],
 'Tời nâng hàng mini':['sp',{mp:'ly.co.nang-luong',mpc:'k9',tna:MOMEN}],
 'Cầu que kem chịu tải':['sp',{tna:['ly','Hợp lực song song (treo bằng hai lực kế)']}],
 'In 3D giá đỡ điện thoại':['sp',{}],
 'Cắt laser vỏ hộp gỗ':['sp',{}],
 'Khoan lỗ lắp động cơ trên tấm mica':['sp',{}],
 'Bàn trượt vít me cho máy vẽ':['sp',{}],
 'Phay CNC biển tên lớp học':['sp',{}],
 'Đèn báo LED dùng pin 9 V':['sp',{mp:'ly.dien.dinh-luat-ohm'}],
 'Bảng kê chi phí sản phẩm':['sp',{}],
 'Robot dò line hai mắt (bật – tắt)':['sp',{}],
 'Robot dò line ba mắt (tỉ lệ P)':['sp',{}],
 'Robot dừng trước vật cản':['sp',{}],
 'Robot dò line PID tốc độ cao':['sp',{}],
 'Tay gắp hai khâu':['sp',{}],
 'Vườn rau tưới tự động':['sp',{mp:'sinh.tdc.trao-doi-nuoc',mpc:'k7'}],
 'Nhà thông minh: đèn tự bật, báo khí gas':['sp',{}],
 'Phòng học: thông gió theo CO₂':['sp',{mp:'ly.nhiet.doi-luu'}],
 'Trạm quan trắc không khí':['do',{}],
 'Phân loại rác bằng camera AI':['sp',{}],
 'Camera AI tại biên trên băng chuyền':['sp',{}],
 'Phân tích dữ liệu vườn rau':['do',{mp:'sinh.tdc.trao-doi-nuoc'}],
 'Hộp giữ nhiệt: hệ số truyền nhiệt, giữ ấm 5 giờ':['sp',{mp:'ly.nhiet.dan-nhiet',tna:['ly','Đo nhiệt dung riêng của nước']}],
 'Pin mặt trời: góc nghiêng tối ưu, sạc pin dự phòng':['sp',{}],
 'Tua-bin gió: tối ưu hệ số công suất Cp':['nl',{mp:'ly.truong.cam-ung-dien-tu',tna:CAMUNG}],
 'Nam châm điện: từ trường ống dây, công suất tỏa nhiệt':['nl',{mp:'ly.truong.tu-pho',tna:['ly','Đo cảm ứng từ bằng cân dòng điện']}],
 'Hộp cách âm: định luật khối lượng, giảm 35 dB':['nl',{mp:'ly.song.song-am'}],
 'Bộ lọc nước nhiễm phèn: độ trong và lưu lượng':['sp',{tna:PHEN}],
 'Máng nghiêng: gia tốc và hệ số cản lăn':['do',{mp:'ly.co.nang-luong',tna:['ly','Đo tốc độ và gia tốc bằng cổng quang điện']}],
 'Lực kế lò xo 1 kg theo định luật Hooke':['do',{tna:HOOKE}],
 'Xe leo dốc 20°: chọn tỉ số truyền và công suất':['sp',{tna:NGHIENG}],
 'Tời nâng 2 kg: công suất và hiệu suất':['sp',{mp:'ly.co.nang-luong'}],
 'Dầm gỗ chịu tải: ứng suất, độ võng, khối lượng':['sp',{tna:MOMEN}],
 'In 3D bánh răng chịu lực: độ bền và thời gian in':['sp',{}],
 'Khoan nhôm, thép: chọn tốc độ cắt':['sp',{}],
 'Cắt laser mộng ghép mica: bù bề rộng đường cắt':['sp',{}]
};
const t=s=>(window.I18N?I18N.t(s):s);
const onStem=()=>!!document.querySelector('#v-stem #bdWrap');
/* đích liên kết có trên trang không: bài mẫu ở Thí nghiệm ảo cần phân hệ #v-thi-nghiem và môn đã đăng kí; mục Mô phỏng cần MOPHONG có id đó */
function tnaOk(l){ return !!(l&&document.getElementById('v-thi-nghiem')&&BENCH.def(l[0])&&(BENCH.def(l[0]).templates||[]).some(x=>x[0]===l[1])&&!(BENCH.isMP&&BENCH.isMP(l[0],l[1]))); }
function mpItem(id){ return id&&window.MOPHONG&&MOPHONG.items?MOPHONG.items.find(x=>x.id===id)||null:null; }
/* L39: phân hệ đích có nút “Quay lại: tên bài”, bấm thì về bàn STEM với thông số đang chỉnh */
const nhoVe=v=>{ if(curView==='stem') PHS.back.set('stem',LabCore.title()||'Thí nghiệm STEM',[v]); };
/* đề tài THCS ở bài Mô phỏng tách theo lớp: mpc là đuôi mã của bài KHTN; chưa tách (cờ mophong_tach_lop tắt) thì mở bài gốc */
const mpId=L=>L.mpc&&mpItem(L.mp+'-'+L.mpc)?L.mp+'-'+L.mpc:L.mp;
function goTNA(l){ nhoVe('thi-nghiem'); store.set('bench.subj',l[0]); location.hash='thi-nghiem';
  setTimeout(()=>{ try{ const b=document.querySelector('#bdSubj [data-k="'+l[0]+'"]'); if(BENCH.cur!==l[0]&&b) b.click(); BENCH.openMP(l[0],'tpl',l[1]); }catch(e){ PHS.err('stem',e,'mở bài Thí nghiệm ảo'); } },180); }
function goMP(id){ const it=mpItem(id); if(!it) return; nhoVe('mo-phong'); try{ MOPHONG.open(id); }catch(e){ PHS.err('stem',e,'mở mục Mô phỏng'); } }

/* ---- nhãn trong thư viện bài ---- */
BENCH.hook('libDecor',(box,cur)=>{ if(cur!=='stem') return; const T=BENCH.def('stem').templates;
  box.querySelectorAll('.litem[data-lk="tpl"]').forEach(b=>{ const tp=T[+b.dataset.li], e=tp&&PL[tp[0]]; if(!e||b.querySelector('.stpl')) return;
    b.insertAdjacentHTML('beforeend','<span class="stpl stpl-'+e[0]+'" title="'+esc(t(LBL[e[0]][1]))+'">'+esc(t(LBL[e[0]][0]))+'</span>'); }); });

/* ---- dải phân loại và nút liên kết dưới tiêu đề bài ---- */
function bar(){ let el=$('#stemLinks'); if(!el){ const yc=$('#bdYC'); if(!yc) return null; el=document.createElement('div'); el.id='stemLinks'; el.className='stlinks'; el.hidden=true; yc.insertAdjacentElement('afterend',el); } return el; }
BENCH.hook('title',(cur,title)=>{ const el=bar(); if(!el) return; const s=BENCH.S(), e=cur==='stem'&&s?PL[s.x['tpl_'+s.bench]]:null; if(!e||!onStem()){ el.hidden=true; el.innerHTML=''; return; }
  const L=e[1], mid=mpId(L), it=mpItem(mid), ok=tnaOk(L.tna);
  let h='<span class="stpl stpl-'+e[0]+'">'+esc(t(LBL[e[0]][0]))+'</span><span class="stdesc">'+esc(t(LBL[e[0]][1]))+'</span>';
  if(it) h+='<button type="button" class="btn sm go" data-stmp="'+esc(mid)+'">'+esc(t('Nguyên lí → Mô phỏng'))+': '+esc(t(it.n))+'</button>';
  if(ok) h+='<button type="button" class="btn sm go" data-sttna>'+esc(t('Đo thử → Thí nghiệm ảo'))+': '+esc(t(L.tna[1]))+'</button>';
  el.innerHTML=h; el.hidden=false;
  const m=el.querySelector('[data-stmp]'); if(m) m.onclick=PHS.guard('stem',()=>goMP(mid));
  const n=el.querySelector('[data-sttna]'); if(n) n.onclick=PHS.guard('stem',()=>goTNA(L.tna)); });

/* ---- thanh 4 bước ----
   Thiết kế: đã mở đề tài (chưa chạy thử). Chế tạo và chạy thử: đã bấm nút thao tác trên bàn (Chạy, Bắt đầu, Thả, Đặt tải…);
   không tính hoạt cảnh tự chạy khi mở bài (động cơ, quạt quay); sản phẩm không có nút chạy thì lần chỉnh thông số đầu tiên sau khi mở được tính là chạy thử (kết quả tính ngay).
   Đánh giá, cải tiến: đã chạy thử và khung kết quả có kết luận Đạt / Chưa đạt. Trạng thái lưu theo bàn và tên bài: s.x['st4_<bàn>']. */
function rec(){ const s=BENCH.S(); if(!s||BENCH.cur!=='stem') return null; const title=s.x['title_'+s.bench]||null, k='st4_'+s.bench; let r=s.x[k];
  if(!r||r.t!==title){ r=s.x[k]={t:title,run:false,design:false}; } return r; }
const hasStart=()=>[...document.querySelectorAll('#bdProps button,#bdOut button')].some(b=>b.offsetParent&&!b.closest('[data-keep],.nb,.gx-b,.gx-g,.gx-s')&&!/^(Xóa|Xoay|Delete|Rotate|Đọc)/.test(b.textContent.trim()));
function mark(kind){ if(!onStem()) return; const r=rec(); if(!r) return; if(kind==='btn') r.run=true; else { r.design=true; if(!hasStart()) r.run=true; } if(window.BENCH_STEPS) BENCH_STEPS.render(); }
document.addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('#v-stem #bdProps button,#v-stem #bdOut button'); if(!b||b.closest('[data-keep],.nb,.gx-b,.gx-g,.gx-s')||b.dataset.act==='zoom'||b.dataset.act==='del'||b.dataset.act==='rot') return; mark('btn'); },true);
document.addEventListener('change',e=>{ if(e.target.closest&&e.target.closest('#v-stem #bdProps')) mark('design'); },true);
function stage(){ const s=BENCH.S(); if(!s||BENCH.cur!=='stem') return 1; const r=rec(); if(!r||!r.t) return s.items.some(o=>o.bench===s.bench)?2:1;
  if(!r.run) return 2; const o=$('#bdOut'), out=o?(o.innerText||o.textContent||''):''; return /(^|[\s(:.])(Đạt|Chưa đạt|Pass|Not yet)([\s.:,)]|$)/.test(out)?4:3; }
/* bài mẫu thuộc một cấp: đổi cấp đang chọn theo bài trước khi mở (mở lại từ NoteMath, danh mục đề tài) */
function cap(n){ const e=STEMX.TPL.find(x=>x[0]===n); if(!e||!e[3]||e[3]===store.get('stem.lv','thcs')) return; if(window.STEMTAB) STEMTAB.lv(e[3]); else store.set('stem.lv',e[3]); }
window.STEMFLOW={stage:stage, mark:mark, cap:cap, PL:PL, LBL:LBL, tnaOk:tnaOk, mpItem:mpItem};
})();
