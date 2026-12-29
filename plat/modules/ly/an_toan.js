/* ===== Vật lý: luật an toàn điện (giai đoạn 4, mục 4.2) và quy trình, đáp án tự chấm của một số bài đo (mục 4.1, 4.4) =====
   Chạm dây hở khi có điện: kéo, nối, tháo dây dẫn hay thiết bị của mạch đang có dòng điện chạy qua nguồn.
   Căn cứ: CT KHTN (tr. 59 – an toàn điện), CT Vật lí (tr. 10 – an toàn trong phòng thực hành). */
(function(){
if(!window.LABFLOW) return;
const P=window.PHYS;
/* mạch có điện: nguồn đang cho dòng điện lớn hơn 1 mA chạy qua */
function live(s){ const b=s.bench, r=(b==='xc'||b==='dien')?(s.x['res_'+b]||s.x.res):null; if(!r||!r.el) return false;
  return s.items.some(o=>o.bench===b&&/battery|dcsrc|acsrc/.test(o.t)&&r.el[o.id]&&Math.abs(r.el[o.id].I||0)>1e-3); }
LABFLOW.rules('ly',[
 {id:'live',l:'Chạm vào dây dẫn khi mạch đang có điện',test:(s,ev)=>(ev.k==='touch'||ev.k==='del'||ev.k==='delwire')&&(s.bench==='dien'||s.bench==='xc')&&live(s),
  m:'Bạn chạm vào dây dẫn, linh kiện của mạch đang có điện.',why:'Dòng điện qua người gây điện giật, bỏng; ở mạch xoay chiều 220 V có thể gây chết người. Ngắt công tắc hoặc tháo nguồn trước khi lắp, sửa hay tháo mạch.'}
]);
const rowsOf=(s,k)=>window.NOTEBOOK?NOTEBOOK.state(s,k).rows:[];
LABFLOW.flow('ly',{
 'Đo gia tốc rơi tự do':{steps:[
  {id:'set',l:'Đặt khoảng cách h từ điểm thả bi đến cổng quang điện 2 (thông số {Cổng 2 cách điểm thả})',check:(s,j,c)=>c.ev('prop',e=>e.key==='h2')||c.ev('btn',e=>e.id==='frGo')},
  {id:'go',l:'Thả bi, đọc thời gian trên đồng hồ đo thời gian',after:['set'],check:(s,j,c)=>c.ev('btn',e=>e.id==='frGo')},
  {id:'rec',l:'Ghi h, t (đến cổng 2) vào sổ ở ít nhất 5 giá trị h khác nhau',after:['go'],check:s=>new Set(rowsOf(s,'co_fr').map(r=>r.h)).size>=5},
  {id:'ans',l:'Vẽ h theo t², khớp đường thẳng, tính g và nhập kết quả',after:['rec'],check:(s,j,c)=>c.ans()}],
  answer:{l:'Gia tốc rơi tự do g',u:'m/s²',dec:2,val:()=>9.8,tol:()=>0.03}},
 'Đo khối lượng riêng bằng cân và bình chia độ':{steps:[
  {id:'w',l:'Cân vật, đọc khối lượng m',check:(s,j,c)=>c.ev('btn',e=>e.id==='dnW')},
  {id:'v',l:'Đọc mực nước V₁, thả vật vào bình chia độ, đọc V₂',after:['w'],check:(s,j,c)=>c.ev('btn',e=>e.id==='dnC')},
  {id:'rec',l:'Ghi m, V₁, V₂ vào sổ; làm lại ít nhất 3 lần',after:['v'],check:(s,j,c)=>c.rows('dn_luu')>=3},
  {id:'ans',l:'Tính khối lượng riêng và nhập kết quả',after:['rec'],check:(s,j,c)=>c.ans()}],
  answer:{l:'Khối lượng riêng của vật',u:'g/cm³',dec:2,val:s=>{ const o=s.items.find(x=>x.bench===s.bench&&x.t==='dens'); return o&&P.matOf?P.matOf(o.p.mat)[2]/1000:NaN; },tol:()=>0.05}}
});
})();
