/* ===== Thí nghiệm STEM: Mục đích thí nghiệm, Thử thay đổi, So sánh hai lần thử, Về thông số ban đầu (đợt 2, docs/stem/KE-HOACH.md) =====
   Nội dung ở thu.js (STEM_THU). Hai thẻ nằm trong #bdSide, trên khung thuộc tính; chỉ hiện khi đang mở một thí nghiệm dựng sẵn của STEM.
   Kết quả lấy bằng cách vẽ khung kết quả của bàn vào một khối tạm rồi đọc bảng .kv và câu .msg, nên đề tài nào cũng so sánh được mà không phải khai báo riêng.
   window.STEM_SO cho kiểm thử: ap(i), goc(), chup(), truoc, nay. */
if(window.STEM_THU&&window.STEMX) window.STEM_SO=(function(){
const C=LabCore, U=LabShell, TPL=STEMX.TPL, T=STEMX.T, t=x=>I18N.t(x), sao=o=>JSON.parse(JSON.stringify(o));
const CHAY=/^(robot|mcu|aicam|caliper|incub)$/; /* phải bấm chạy, đo hoặc ghi mới có kết quả */
Object.keys(STEM_THU).forEach(n=>{ const y=C.ycOf('stem',n); if(y){ y.m=STEM_THU[n].m; y.mk='Mục đích thí nghiệm'; } });
const ten=()=>{ const s=C.S(); return C.cur==='stem'&&s?s.x['tpl_'+s.bench]||null:null; };
const tren=s=>s.items.filter(o=>o.bench===s.bench);
/* thiết bị của bài gốc ghép với thiết bị đang có trên bàn, theo loại và thứ tự; thiếu thiết bị thì trả null */
function mau(n){ const x=TPL.find(a=>a[0]===n), g={items:[],wires:[],x:{},subj:'stem',bench:x[2]}; x[1](g); return g; }
function ghep(g,s){ const D={}, cho={}; tren(s).forEach(o=>(D[o.t]=D[o.t]||[]).push(o)); const L=g.items.map(o=>{ const h=(D[o.t]||[]).shift(); if(h) cho[o.id]=h.id; return [o,h]; }); return L.every(x=>x[1])?{L:L,cho:cho}:null; }
const doiId=(v,cho)=>{ let j=JSON.stringify(v); Object.keys(cho).forEach(k=>{ j=j.split('"'+k+'"').join('"'+cho[k]+'"'); }); return JSON.parse(j); };
function doi(g,d){ let dau=null; Object.keys(d||{}).forEach(k=>{ const [ty,i]=k.split('#'), o=g.items.filter(x=>x.t===ty)[+(i||0)], p=d[k]; if(!dau) dau=o;
  Object.keys(p).forEach(q=>{ if(q==='luat'){ const r=o.p.rules[p.luat[0]]; Object.keys(p.luat[1]).forEach(f=>{ if(p.luat[1][f]==null) delete r[f]; else r[f]=f==='a'||f==='s'?g.items.find(x=>x.t===p.luat[1][f]).id:p.luat[1][f]; }); } else if(q==='them'){ const a=p.them, id=y=>g.items.find(x=>x.t===y).id; o.p.rules.push({s:id(a[0]),op:a[1],v:a[2],h:a[3],a:id(a[4])}); } else o.p[q]=p[q]; }); }); return dau; }
/* đặt thông số: bài gốc cộng thay đổi của gợi ý; thiếu thiết bị thì mở lại bài gốc trước */
let tuDat=false;
function dat(d){ if(!ten()) return; tuDat=true; try{ if(window.STEM_HT) STEM_HT.nhom(()=>dat1(d)); else dat1(d); } finally{ tuDat=false; daChon=C.S().sel; } } /* cả thao tác là một bước hoàn tác */
function dat1(d){ const n=ten(); chup(); let s=C.S(), g=mau(n), m=ghep(g,s); if(!m){ giu=true; U.openTpl('stem','tpl',n); giu=false; s=C.S(); m=ghep(g,s); }
  const dau=doi(g,d); m.L.forEach(x=>{ x[1].p=doiId(sao(x[0].p),m.cho); }); s.sel=dau?m.cho[dau.id]:s.sel; s.selW=null; if(window.STEMFLOW&&STEMFLOW.mark) STEMFLOW.mark('design'); C.change(); chup(); }
/* chữ kí thông số để biết đang ở gợi ý nào và khi nào là một lần thử mới; thiết bị thêm vào cũng được tính */
const ki=(L,cho)=>JSON.stringify(L.map(o=>[o.t,o.p]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0));
function kiGoc(d){ const n=ten(), s=C.S(), g=mau(n), m=ghep(g,s); if(!m) return ''; doi(g,d); return ki(g.items.map(o=>({t:o.t,p:doiId(sao(o.p),m.cho)}))); }
/* thông số dạng [nhãn, giá trị] để lập bảng */
function ts(s){ const R=[]; tren(s).forEach(o=>{ (T[o.t].props||[]).forEach(q=>{ if(q.show&&!q.show(o)) return; const v=o.p[q.k], h=q.o&&q.o.find(x=>String(x[0])===String(v)); R.push([q.l,h?h[1]:q.type==='bool'?(v?'có':'không'):vn(+v,q.dec==null?2:q.dec)+(q.u?' '+q.u:'')]); });
  (o.p.rules||[]).forEach((r,i)=>{ const N=id=>{ const x=C.byId(id); return x?T[x.t].n:'—'; }; R.push(['Luật '+(i+1),N(r.s)+' '+r.op+' '+String(r.v).replace('.',',')+(r.h&&+r.h?' (trễ '+String(r.h).replace('.',',')+')':'')+(r.s2?' và '+N(r.s2)+' '+r.op2+' '+r.v2:'')+' → '+N(r.a)]); }); });
  return dem(R); }
const dem=R=>{ const D={}; return R.map(r=>{ D[r[0]]=(D[r[0]]||0)+1; return [r[0]+(D[r[0]]>1?' ('+D[r[0]]+')':''),r[1]]; }); };
function doc(){ const s=C.S(), b=document.createElement('div'); C.run('panel',s,b,false); const kq=[]; let M=[...b.querySelectorAll('.msg.good,.msg.bad,.msg.dk')]; const C2=M.filter(m=>/^(Đạt|Chưa đạt|Chưa đúng)/.test(m.textContent)); if(C2.length) M=C2; /* câu nêu nguyên nhân không tính là một kết luận riêng */
  b.querySelectorAll('.bmr').forEach(x=>x.remove()); /* bảng so sánh chỉ lấy phần chính, không lấy Phần mở rộng */
  b.querySelectorAll('.kv>div').forEach(d=>{ const a=d.querySelector('span'), v=d.querySelector('b'); if(a&&v&&v.textContent.length<60) kq.push([a.textContent.trim(),v.textContent.trim()]); });
  const kl=M.map(m=>{ const x=m.textContent, nc=m.classList.contains('good')?'Đạt':m.classList.contains('dk')?'Chưa đúng điều kiện':'Chưa đạt', tr=m.previousElementSibling; return [tr&&/Yêu cầu nâng cao/.test(tr.textContent)?'Yêu cầu nâng cao':'Kết luận',nc,x]; });
  const can=tren(s).some(o=>CHAY.test(o.t)), cu=!!b.querySelector('.msg.warn:not(.dk)'); return {ki:ki(tren(s)),ts:ts(s),kq:dem(kq),kl:dem(kl).map((x,i)=>[x[0],x[1],kl[i][2]]),xong:!can||(M.length>0&&!cu)}; }
let truoc=null, nay=null, cho=false, bai=null, giu=false, hen=0, muon=0;
function chup(){ clearTimeout(hen); hen=0; muon=0; const n=ten(), s=C.S(); if(!n||!STEM_THU[n]) return ve(); if(n!==bai){ bai=n; truoc=nay=null; }
  const m=doc(); cho=!m.xong; if(m.xong){ if(nay&&nay.ki!==m.ki) truoc=nay; nay=m; } ve(m.ki); }
/* mở bài (kể cả mở lại chính bài đó) hoặc mở bài đã lưu thì so sánh lại từ đầu */
['applyTpl','loadSaved'].forEach(k=>{ const f=C[k]; C[k]=function(){ if(!giu) bai=null; return f.apply(C,arguments); }; });
/* đợi khoảng 0,5 giây không đổi nữa rồi mới tính là một lần thử (kéo thanh trượt chỉ là một lần) */
function hoan(){ if(!hien()) return ve(); const g=Date.now(); if(!muon) muon=g; clearTimeout(hen); hen=setTimeout(chup,g-muon>1500?0:450); }
/* ---- giao diện ---- */
const W=document.createElement('div'); W.id='stThu'; W.className='stthu'; W.hidden=true; W.innerHTML='<div class="card" id="stGoi"></div><div class="card" id="stSo"></div><div class="card stat" id="stAT" hidden></div>'; $('#bdSide').prepend(W);
const G=W.firstChild, B=G.nextSibling, AT=W.lastChild, N=document.createElement('button'); N.type='button'; N.className='btn sm'; N.id='stGoc'; N.hidden=true; N.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5v5h5M4.6 10a8 8 0 1 1-.6 4"/></svg><span>Về thông số ban đầu</span>'; $('#bdName').before(N);
const hien=()=>C.cur==='stem'&&!!ten()&&!!STEM_THU[ten()]&&!!$('#bdWrap').closest('#v-stem');
let kG='', kB='', kA=null;
/* thứ tự cột phải (An Yênnn duyệt 29/12/2026): đang chọn một thiết bị thì khung thông số đứng trên các thẻ này, bỏ chọn thì về dưới.
   Bấm Thử, Về thông số ban đầu cũng tự chọn thiết bị (tuDat) nhưng giữ nguyên thứ tự, để thẻ vừa bấm và bảng so sánh không chạy khỏi chỗ đang xem */
const PR=$('#bdProps'), SB=$('#bdSide'); let tren1=false, daChon=null;
function xep(){ if(tuDat) return; const s=C.S(), h=hien(), c=h&&s.sel||null, len=c?(c!==daChon||tren1):false, doiChon=c!==daChon; daChon=c;
  if(len!==tren1){ tren1=len; if(len) W.before(PR); else $('#bdOut').before(PR); } if(len&&doiChon) SB.scrollTop=0; }
C.on('change',xep); $('#bdCv').addEventListener('pointerdown',()=>setTimeout(()=>{ if(hien()&&C.S().sel===daChon&&!tren1) daChon=null; /* thiết bị do nút Thử chọn sẵn, nay học sinh tự bấm vào */ xep(); },0));
/* ô An toàn khi làm thật: nội dung cố định theo bài, chỉ vẽ lại khi đổi bài */
function anToan(){ const n=ten(), a=(window.STEM_AN_TOAN||{})[n]; if(kA===n) return; kA=n; AT.hidden=!a; AT.innerHTML=a?'<h3>An toàn khi làm thật</h3>'+(a[0]==='gv'?'<p><b class="stgv">Giáo viên làm hoặc giám sát</b></p>':'')+'<p class="hint">'+esc(a[1])+'</p>':''; }
function ve(k){ const h=hien(); if(!h) xep(); W.hidden=N.hidden=!h; if(!h){ kG=kB=''; kA=null; return; } anToan(); const E=STEM_THU[ten()]; k=k||ki(tren(C.S())); N.disabled=k===kiGoc();
  const g='<h3>Thử thay đổi</h3><p class="hint">Mỗi gợi ý tính từ thông số ban đầu. Hãy đoán trước rồi xem kết quả.</p>'+E.t.map((x,i)=>{ const on=k===kiGoc(x[1]); return '<div class="stg'+(on?' on':'')+'"><span>'+esc(x[0])+'</span><button type="button" class="btn sm'+(on?' pri':'')+'" data-thu="'+i+'" aria-pressed="'+on+'">'+(on?'Đang thử':'Thử')+'</button></div>'; }).join('');
  if(g!==kG){ const f=G.contains(document.activeElement)&&document.activeElement.dataset.thu; kG=g; G.innerHTML=g; if(f!=null&&f!==false){ const b=G.querySelector('[data-thu="'+f+'"]'); if(b) b.focus({preventScroll:true}); } }
  let b='<h3>So sánh hai lần thử</h3>'; const chay='<p class="hint">Bấm nút chạy, đo hoặc ghi ở khung kết quả bên dưới để có kết quả lần này.</p>';
  if(!truoc&&!(cho&&nay)) b+=cho?chay:'<p class="hint">Bấm Thử hoặc chỉnh một thông số: kết quả trước và sau hiện ở đây.</p>';
  else { const a=cho?nay:truoc, c=cho?null:nay, m=cho?{ts:ts(C.S()),kq:[],kl:[]}:nay, H=(x,y,cl)=>{ const A=new Map(x), Z=new Map(y), K=[...A.keys()].concat([...Z.keys()].filter(q=>!A.has(q))); return K.filter(q=>cl||A.get(q)!==Z.get(q)).map(q=>[q,A.get(q)||'—',Z.get(q)||'—']); };
    const dg=(r,cl)=>'<tr class="'+cl+'"><th scope="row">'+esc(r[0])+'</th><td>'+esc(r[1])+'</td><td>'+(cho&&cl!=='ts'?'…':esc(r[2]))+'</td></tr>';
    const kl=H(a.kl.map(x=>[x[0],x[1]]),cho?[]:m.kl.map(x=>[x[0],x[1]]),1).map(r=>'<tr class="kl"><th scope="row">'+esc(r[0])+'</th>'+[r[1],cho?'…':r[2]].map(v=>'<td'+(v==='Đạt'?' class="ok"':v==='Chưa đạt'?' class="no"':'')+'>'+v+'</td>').join('')+'</tr>').join('');
    const kq=H(a.kq,m.kq,cho), P=H(a.ts,m.ts);
    b+='<div class="tbl"><table class="t"><thead><tr><th></th><th scope="col">Lần trước</th><th scope="col">Lần này</th></tr></thead><tbody>'+P.map(r=>dg(r,'ts')).join('')+kq.map(r=>dg(r,'')).join('')+kl+'</tbody></table></div>'+(cho?chay:!kq.length?'<p class="hint">Các kết quả đo được không đổi.</p>':''); }
  if(b!==kB){ kB=b; B.innerHTML=b; } }
G.addEventListener('click',e=>{ const b=e.target.closest('[data-thu]'); if(b) dat(STEM_THU[ten()].t[+b.dataset.thu][1]); });
N.addEventListener('click',()=>{ dat(null); toast('Đã đưa mọi thông số về ban đầu.'); });
C.on('change',hoan); ['input','change'].forEach(k=>$('#bdProps').addEventListener(k,hoan)); new MutationObserver(hoan).observe($('#bdOut'),{childList:true,subtree:true,characterData:true});
addEventListener('hashchange',()=>setTimeout(ve,80)); new MutationObserver(()=>ve()).observe($('#labHome'),{childList:true});
return {ap:i=>dat(STEM_THU[ten()].t[i][1]),goc:()=>dat(null),chup:chup,doc:doc,get truoc(){ return truoc; },get nay(){ return nay; },get cho(){ return cho; }};
})();
