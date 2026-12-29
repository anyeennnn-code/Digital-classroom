/* ===== DANH_MUC: ba màn hình của phân hệ thí nghiệm trong giao diện mới (docs/giao-dien/SPEC-GIAO-DIEN-MOI.md mục 6.1) =====
   1. Danh mục bài (lưới thẻ có bộ lọc, dùng THE) · 2. Bài dựng sẵn, khóa lắp ráp (KHO) · 3. Tự lắp: chọn môn, chủ đề rồi mở kho.
   Phân hệ gọi DANH_MUC.gan({v phân hệ, ten tên phân hệ, mon:{môn:[nhãn, màu]}, khtn:[nhãn, màu] của lựa chọn môn KHTN, anh tệp ảnh thẻ, khoa}) sau khi đã khai báo ONSHOW / ONHIDE của mình.
   Tên bài, yêu cầu cần đạt, lớp đọc từ mẫu của môn và yc.js; tệp ảnh gọi DANH_MUC.anh(phân hệ, {'môn|tên bài': dữ liệu ảnh}), chỉ nạp khi mở danh mục.
   Các khối mượn của bàn (thẻ YCCĐ, thanh Quy trình, nút Kịch bản, Báo cáo, Kết thúc) trả về chỗ cũ khi rời phân hệ vì Thí nghiệm STEM dùng chung bàn. */
if(window.KHO) window.DANH_MUC=(function(){
const $q=(e,q)=>e.querySelector(q), C=LabCore, U=LabShell, ANH={}, en=()=>I18N.lang()==='en';
const ic=d=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const nut=(k,t,s,c)=>'<button type="button" class="'+(c||'btn')+'" data-dm="'+k+'">'+(s?ic(s):'')+'<span>'+t+'</span></button>';
let G=null; /* phân hệ đã gắn */
/* ---- khối dùng chung đặt trong bàn: thanh chọn môn – chủ đề, lời báo bàn trống, nút Làm lại ---- */
const W=$('#bdWrap'), PK=document.createElement('div'), EM=document.createElement('div'), RE=document.createElement('button');
PK.id='dmPk'; PK.hidden=true; $('#bdSteps').after(PK);
EM.id='dmEmpty'; EM.innerHTML='<b>Bàn thí nghiệm đang trống</b><span>Chọn môn và chủ đề ở phía trên để lấy thiết bị.</span>'; EM.hidden=true; $('#bdCv').after(EM);
RE.type='button'; RE.className='btn sm'; RE.id='dmRedo'; RE.hidden=true; $('#bdClear').before(RE);
function gan(o){
const V=$('#v-'+o.v), H=$q(V,'.vhead'), M=o.mon, OR=Object.keys(M).filter(m=>C.def(m)); if(!OR.length) return null; /* môn lỗi hết: để bàn tự báo */
V.classList.add('dm'); KHO.bat(o.v,{khoa:o.khoa}); $('#bdSubj').hidden=true;
const BAN=(m,mon)=>(C.def(m).benches||[]).filter(b=>I.some(x=>x.f.t===m+'.'+b[0]&&(!mon||x.f.m.includes(mon)))), /* bàn không còn bài (đã chuyển hẳn sang Mô phỏng) thì không hiện */ tenBan=(m,b)=>((C.def(m).benches||[]).find(x=>x[0]===b)||[0,''])[1];
/* ---- đầu phân hệ ---- */
const TL=document.createElement('div'); TL.className='gc-tools'; TL.innerHTML=nut('ve','Về bàn thí nghiệm')+nut('tu','Tự lắp thí nghiệm')+nut('them','Lắp thêm thiết bị','<path d="M12 5v14M5 12h14"/>'); H.appendChild(TL);
H.insertAdjacentHTML('beforeend',nut('thoat','Thoát','<path d="M14 4h5v16h-5M4 12h11M11 8l4 4-4 4"/>','gm-x')); /* Thoát đứng riêng để luôn ở góc phải */
const B=k=>$q(H,'[data-dm='+k+']'), keu=GD.GL.bind(TL);
/* ---- danh sách bài ---- */
/* từ khóa thêm cho ô tìm: tên thường gọi không có trong câu yêu cầu cần đạt nguyên văn */
const TIM={'Xác định hàm lượng Fe²⁺ bằng thuốc tím':'chuẩn độ'};
const I=[]; OR.forEach(m=>(C.def(m).templates||[]).forEach(t=>{ const y=C.ycOf(m,t[0])||{}, lop=String(y.c||'').split(';').map(x=>x.split(' – ')[0].trim()).filter(Boolean).sort((a,b)=>(+(a.match(/\d+/)||[99])[0])-(+(b.match(/\d+/)||[99])[0])).join(', '), g=[...new Set((lop.match(/\d+/g)||[]).map(Number))].sort((a,b)=>a-b);
  if(C.isMP(m,{k:'tpl',n:t[0]})) return;
  /* môn để lọc: bài lớp 6 – 9 thuộc môn KHTN, lớp 10 – 12 thuộc Vật lí, Hóa học, Sinh học; bài giữ chung thuộc cả hai, mỗi nơi chỉ hiện lớp và câu của môn đó */
  const K=o.khtn?g.filter(v=>v<=9):[], P=g.filter(v=>!K.includes(v)), lp=S=>S.m==='khtn'?K:S.m?P:g, x={m:m,n:t[0],cu:C.tenGoc(t[0])+' '+(TIM[t[0]]||''),y:y,f:{m:(K.length?['khtn']:[]).concat(P.length||!K.length?[m]:[]),g:g,t:m+'.'+(t[2]||'')}};
  x.lop=S=>S.g?+S.g:lp(S)[0]; x.hop=S=>!S.g||lp(S).includes(+S.g);
  x.nhan=S=>{ const L=S.g?[+S.g]:lp(S), k=L.some(v=>K.includes(v)), p=L.some(v=>P.includes(v))||!L.length; return (k?[o.khtn]:[]).concat(p?[M[m]]:[],[[lop.split(', ').filter(s=>!L.length||L.includes(+(s.match(/\d+/)||[0])[0])).join(', ')]]); };
  x.tags=x.nhan({}); x.the=S=>({y:x.yl[x.lop(S)],tags:x.nhan(S)}); I.push(x); }));
/* thẻ bài chỉ có ba dòng: bỏ phần ghi lớp ở cuối câu và lời mở đầu “Thảo luận để thiết kế phương án…, thực hiện phương án,” chung của nhiều bài; khung trong bài vẫn ghi đủ nguyên văn */
const DAU=/^Thảo luận để thiết kế phương án.{0,40}?thực hiện phương án, (.)/, gon=t=>t.replace(/\s*\((?:KHTN \d+|(?:Vật lí|Hóa học|Sinh học) \d+|Chuyên đề [\d.]+)\)\.?$/,'');
/* câu của đúng lớp đang lọc (chưa lọc thì theo nhóm lớp chứa thẻ); lớp không có câu riêng thì dùng câu đầu */
const LOPC=/\((?:KHTN|Vật lí|Hóa học|Sinh học|Chuyên đề) (\d+)(?:\.\d+)?\)\.?$/, cau=(x,g)=>{ const Y=(x.y.y||[]).filter(Boolean); return Y.find(t=>(LOPC.exec(t)||[])[1]===String(g))||Y[0]||x.y.m||''; };
function gonCau(x,g){ let t=gon(cau(x,g)); if(en()) return ['',I18N.t(t).replace(/^Discuss, design or choose a plan and carry it out to (.)/,(m,c)=>c.toUpperCase())]; return U.tachYC(t.replace(DAU,(m,c)=>c.toUpperCase())); }
function chu(){ I.forEach(x=>{ x.yl={}; x.f.g.forEach(g=>{ x.yl[g]=gonCau(x,g); }); const p=x.yl[x.f.g[0]]||gonCau(x); x.yb=p[0]; x.yc=p[1]; }); } chu();
/* môn của một bài đã lưu: theo bài gốc, bài tự lắp thì theo bàn */
const bai=(m,n)=>I.find(x=>x.m===m&&x.n===n), cuaBai=it=>{ const d=it.d||{}, x=bai(it.subj,C.tenMoi(it.subj,((d.x||{})['tpl_'+(d.bench||'')])||'')); return x?x.f.m:[it.subj]; };
const L=THE.luoi({id:o.v,host:$(o.host),items:I,unit:'bài',ql:'Tìm bài',qp:o.vd,
  fl:[{k:'m',l:'Môn',all:'Tất cả các môn',opts:()=>(I.some(x=>x.f.m.includes('khtn'))?[{v:'khtn',l:o.khtn[0],c:o.khtn[1]}]:[]).concat(OR.map(m=>({v:m,l:M[m][0],c:M[m][1]}))),on:S=>{ if(S.m&&S.t&&!I.some(x=>x.f.t===S.t&&x.f.m.includes(S.m))) S.t=''; }},
      {k:'g',l:'Lớp',all:'Tất cả các lớp',opts:()=>[6,7,8,9,10,11,12].map(g=>({v:g,l:'Lớp '+g}))},
      {k:'t',l:'Chủ đề',all:'Tất cả chủ đề',hide:true,opts:S=>[].concat(...(M[S.m]?[S.m]:OR).map(m=>(M[S.m]?[]:[{h:M[m][0]}]).concat(BAN(m,S.m).map(b=>({v:m+'.'+b[0],l:b[1]})))))}],
  groups:S=>(S.g?[+S.g]:[6,7,8,9,10,11,12]).map(g=>['Lớp '+g,x=>S.g?true:x.lop(S)===g]),
  extra:S=>{ const sv=C.savedList().map((it,i)=>[it,i]).filter(x=>M[x[0].subj]&&(!S.m||cuaBai(x[0]).includes(S.m))); return S.g||S.t||!sv.length?'':'<h2>Bài đã lưu trên máy này <small>'+sv.length+' bài</small></h2><div class="gc-sv">'+sv.map(x=>'<button type="button" class="gc-s" data-s="'+x[1]+'"><i style="background:'+M[x[0].subj][1]+'">'+M[x[0].subj][0]+'</i><b data-noi18n>'+esc(x[0].n)+'</b></button>').join('')+'</div>'; },
  open:x=>moTen(x.m,x.n)});
L.el.hidden=true;
L.el.addEventListener('click',e=>{ const s=e.target.closest('[data-s]'), it=s&&C.loadSaved(+s.dataset.s); if(!it) return; KHO.none=false; mon(it.subj); $('#bdName').value=it.n; trai(dau()); chon(false); });
let coAnh=false; function napAnh(){ if(coAnh||!o.anh) return; coAnh=true; const s=document.createElement('script'); s.src=o.anh; s.onerror=()=>{ coAnh=false; s.remove(); }; document.head.append(s); }
/* ---- mở bài, tự lắp ---- */
let dang=true, tm='', tb='', seen={}, tab=null, shown=false; /* dang: đang ở danh mục */
function mon(k){ store.set('bench.subj',k); U.exitSim(); U.open(k); }
function moTen(m,n){ KHO.none=false; store.set('bench.subj',m); if(U.openTpl(m,'tpl',n)){ trai(dau()); chon(false); return true; } return false; }
function moBai(){ KHO.none=false; dang=false; tab=null; if(shown) setTimeout(()=>{ if(shown&&!dang&&V.classList.contains('dm-chon')){ trai(dau()); chon(false); } },0); }
function toi(m,b){ KHO.none=false; tm=m; tb=b; mon(m); U.gotoBench(b); if(!seen[m+'.'+b]){ C.clearBench(); seen[m+'.'+b]=1; } KHO.setLock(false,true); C.save(); U.refresh(); trai('cat'); chon(false); }
function tuLap(m,b){ seen={}; if(m&&b){ toi(m,b); return; } tm=tb=''; KHO.none=true; U.exitSim(); const s=C.S(); s.sel=null; s.selW=null; trai('cat'); chon(false); }
const buoc=()=>{ const d=window.LABFLOW&&LABFLOW.def(C.S()); return !!(d&&d.steps&&d.steps.length); }, chua=()=>{ const s=C.S(); return s.items.some(x=>x.bench===s.bench&&C.T(x.t).accepts); }, dau=()=>buoc()?'flow':chua()?'hc':'cat';
const co=()=>{ const s=C.S(); return !!s&&(!!C.title()||s.items.some(x=>x.bench===s.bench)); };
function thanh(){ PK.innerHTML='<label class="dm-pf" for="dmMon"><span>Môn</span><select id="dmMon"><option value="">Chọn môn</option>'+OR.map(m=>'<option value="'+m+'"'+(m===tm?' selected':'')+' data-c="'+M[m][1]+'">'+M[m][0]+'</option>').join('')+'</select></label><label class="dm-pf t" for="dmChuDe"><span>Chủ đề</span><select id="dmChuDe"'+(tm?'':' disabled')+'><option value="">'+(tm?'Chọn chủ đề':'Chọn môn trước')+'</option>'+(tm?BAN(tm).map(b=>'<option value="'+b[0]+'"'+(b[0]===tb?' selected':'')+'>'+esc(b[1])+'</option>').join(''):'')+'</select></label><p>'+(KHO.none?'Chọn xong thì kho thiết bị mở ở cột trái.':'Đổi chủ đề thì bàn của chủ đề cũ vẫn được giữ trong lần tự lắp này.')+'</p>'; }
PK.addEventListener('change',e=>{ if(e.target.id==='dmMon'){ tm=e.target.value; tb=''; const k=tm?BAN(tm):[]; if(k.length===1) tb=k[0][0]; } else if(e.target.id==='dmChuDe') tb=e.target.value; else return; if(tm&&tb) toi(tm,tb); else { KHO.none=true; dong(); } });
/* ---- đổi giữa danh mục và bàn ---- */
function chon(v){ dang=v; V.classList.toggle('dm-chon',v); L.el.hidden=!v; if(v) KHO.none=false; dong(); if(v){ napAnh(); L.draw(); V.scrollTop=0; if(!V.classList.contains('dm3')) scrollTo(0,0); } keu(true); if(!v) requestAnimationFrame(()=>{ C.change(true); [...W.children].forEach(x=>x.scrollTop=0); }); }
const HP=$q($('#bdMain'),'.bhelp'), HP0=HP.innerHTML;
/* nút và khung theo ba chế độ: bài dựng sẵn (khóa) · đang lắp thêm · tự lắp */
function dong(){ const s=C.S(), no=!dang&&KHO.none, lk=!dang&&!no&&KHO.lock(), tu=!dang&&(no||KHO.self()), tp=s&&s.x['tpl_'+s.bench], goc=!dang&&!no&&tp&&C.title()===tp;
  V.classList.toggle('dm-khoa',lk); V.classList.toggle('dm-trong',no); EM.hidden=!no; B('ve').hidden=!dang||!co(); B('tu').hidden=!dang; B('thoat').hidden=dang; B('them').hidden=!lk||C.isDone(); PK.hidden=!tu;
  if(tu&&!no){ tm=C.cur; tb=s.bench; } const k=[tu,no,tm,tb]+''; if(tu&&PK.dataset.k!==k){ PK.dataset.k=k; thanh(); }
  RE.hidden=!goc||!I.some(x=>x.m===C.cur&&x.n===tp); /* bài gốc đã bỏ khỏi danh mục thì không có gì để mở lại */ if(!RE.dataset.sure) RE.textContent=lk?'Làm lại từ đầu':'Về bài gốc'; if(HP.dataset.k!==String(lk)){ HP.dataset.k=String(lk); HP.innerHTML=lk?'<span>Bấm vào thiết bị để chỉnh thông số ở cột phải.</span><span>Thiết bị đã nối dây thì đứng yên.</span>':HP0; }
  if(window.BENCH_STEPS) BENCH_STEPS.render(); tieuDe(); }
/* tên màn hình viết hoa; tên bài giữ nguyên vì có công thức, đơn vị (pH, mL, NaOH) */
function tieuDe(){ const s=C.S(), t=C.title(); if(dang||!s) GD.head(o.v,o.chon,o.ten+' · '+I.length+' bài',true); else if(KHO.none) GD.head(o.v,'Thí nghiệm tự lắp',o.ten,true);
  else GD.head(o.v,t||'Thí nghiệm tự lắp',[o.ten,((bai(C.cur,t)||{f:{m:[C.cur]}}).f.m.map(m=>(m==='khtn'?o.khtn:M[m]||[''])[0])).join(' · '),tenBan(C.cur,s.bench),KHO.lock()?'Bài dựng sẵn':t?'Đang lắp thêm':''].filter(Boolean).join(' · '),!t); }
C.on('change',()=>{ if(!shown) return; muon(); if(!dang) dong(); });
RE.addEventListener('click',()=>{ if(!shown) return; if(RE.dataset.sure!=='1'){ RE.dataset.sure='1'; RE.textContent='Bấm lần nữa để xóa số liệu'; setTimeout(()=>{ RE.dataset.sure=''; if(shown) dong(); },2500); return; } RE.dataset.sure=''; const s=C.S(); moTen(C.cur,s.x['tpl_'+s.bench]); });
H.addEventListener('click',e=>{ const b=e.target.closest('[data-dm]'); if(!b) return; const k=b.dataset.dm; if(k==='thoat') chon(true); else if(k==='ve'){ trai(buoc()?'flow':'cat'); chon(false); } else if(k==='tu') tuLap();
  else { KHO.setLock(false); C.save(); U.refresh(); trai('cat'); dong(); keu(true); toast('Đã mở phần lắp ráp: thêm, xóa thiết bị và nối dây được. Số liệu đã ghi vẫn giữ.'); } });
/* ---- cột trái: Thiết bị · Hóa chất · Quy trình ---- */
const LB=$('#bdLeft'), CB=$q(W,'.bcatbox'); let cu=null;
function cot(on){ if(on){ [['hc','Hóa chất'],['flow','Quy trình']].forEach(x=>{ let b=$q(LB,'[data-k='+x[0]+']'); if(!b){ b=document.createElement('button'); b.type='button'; b.setAttribute('role','tab'); b.dataset.k=x[0]; b.textContent=x[1]; LB.appendChild(b); } b.hidden=false; }); if(!cu) cu=store.get('bench.left','lib'); } else ['hc','flow'].forEach(k=>{ const b=$q(LB,'[data-k='+k+']'); if(b) b.hidden=true; }); $q(LB,'[data-k=lib]').hidden=on; }
function trai(k){ if(KHO.none) k='cat'; tab=k; cot(true); CB.classList.toggle('flow',k==='flow'); V.classList.toggle('dm-qt',buoc()); if(k!=='flow'){ KHO.kind=k==='hc'?'hc':'eq'; U.setLeft('cat'); $('#bdQ').placeholder=k==='hc'?'Tìm hóa chất…':'Tìm thiết bị…'; } $$('button',LB).forEach(x=>x.setAttribute('aria-selected',String(x.dataset.k===k))); CB.scrollTop=0; }
LB.addEventListener('click',e=>{ const b=e.target.closest('[data-k]'); if(!b||!shown) return; e.stopPropagation(); trai(b.dataset.k); },true);
/* ---- mượn / trả các khối của bàn ---- */
const cho={}, NM=['bdDone'];
function muon(){ NM.forEach(id=>{ const e=$('#'+id); if(!e||e.parentNode===TL) return; cho[id]=e.parentNode; TL.appendChild(e); }); const y=$('#bdYC'), f=$('#bdFlow'); if(y&&!cho.yc){ cho.yc=document.createComment('bdYC'); y.before(cho.yc); PK.after(y); } if(f&&f.parentNode!==CB){ cho.flow=f.parentNode; CB.appendChild(f); } }
function tra(){ NM.forEach(id=>{ const e=$('#'+id); if(e&&cho[id]) cho[id].insertBefore(e,id==='bdDone'?$('#bdName'):null); delete cho[id]; }); if(cho.yc){ cho.yc.replaceWith($('#bdYC')); delete cho.yc; } if(cho.flow){ cho.flow.appendChild($('#bdFlow')); delete cho.flow; }
  CB.classList.remove('flow'); cot(false); GX.undo(W); PK.hidden=RE.hidden=EM.hidden=true; HP.innerHTML=HP0; HP.dataset.k=''; if(cu){ const k=cu; cu=null; store.set('bench.left',k); setTimeout(()=>{ if(!shown) U.setLeft(k==='lib'?'lib':'cat'); },0); } }
$('#bdProps').addEventListener('click',e=>{ const h=e.target.closest('.hint'); if(shown&&h) h.classList.toggle('mo'); });
GX.auto('#v-'+o.v+' #bdWrap'); GX.auto('.lrep');
/* TP14: phím Tab không ra ngoài hộp thoại đang mở */
document.addEventListener('keydown',e=>{ if(e.key!=='Tab'||e.defaultPrevented) return; const d=[...document.querySelectorAll('.lrep-scrim')].pop(); if(!d) return; const F=[...d.querySelectorAll('button,input,select,textarea,summary,a[href],[tabindex="0"]')].filter(x=>!x.disabled&&x.tabIndex>=0&&x.offsetParent), i=F.indexOf(document.activeElement); if(!F.length) return; if(i<0||(e.shiftKey?i===0:i===F.length-1)){ e.preventDefault(); F[e.shiftKey?F.length-1:0].focus(); } });
/* ba cột khi vùng làm việc đủ rộng (kể cả khi khung máy tính CASIO mở), hai cột khi hẹp hơn */
const co3=()=>{ const w=V.clientWidth; if(!w) return; V.classList.toggle('dm3',w>=1090&&innerHeight>=640); V.classList.toggle('dm2',w>=740&&w<1090); }; new ResizeObserver(co3).observe(V); addEventListener('resize',co3);
I18N.on(()=>{ chu(); if(shown){ U.updTitle(); if(dang) L.draw(); } });
return { v:o.v, items:I, moBai:moBai, mo:moTen, chon:chon, tuLap:tuLap, trai:trai, draw:L.draw, S:L.S, get dang(){ return dang; }, anh:A=>{ I.forEach(x=>{ x.im=A[x.m+'|'+x.n]||''; }); if(dang&&shown) L.draw(); },
  hien(){ shown=true; co3(); muon(); if(!tab) tab=dau(); if(!dang) trai(tab); else cot(true); chon(dang); }, an(){ shown=false; tra(); } };
}
U.hook('catalog',KHO.render);
/* gắn khi mở phân hệ lần đầu, lúc các môn đã khai báo xong; bài mở từ phân hệ khác trước đó thì vào thẳng bàn */
let cho1=null, som=false;
function dangKi(o){ cho1=o; const s0=ONSHOW[o.v], h0=ONHIDE[o.v]; KHO.bat(o.v,{khoa:o.khoa}); $('#v-'+o.v).classList.add('dm','dm-chon');
  ONSHOW[o.v]=()=>{ if(s0) s0(); if(!G){ G=gan(o); if(G){ if(som) G.moBai(); if(ANH[o.v]) G.anh(ANH[o.v]); } else $('#v-'+o.v).classList.remove('dm','dm-chon'); } if(G) G.hien(); };
  ONHIDE[o.v]=()=>{ if(h0) h0(); if(G) G.an(); }; }
return { gan:dangKi, get g(){ return G; }, moBai:()=>{ if(G) G.moBai(); else som=true; }, anh:(v,A)=>{ ANH[v]=A; if(v==='stem'){ if(window.STEM_DM) STEM_DM.anh(A); } else if(G&&G.v===v) G.anh(A); } };
})();
