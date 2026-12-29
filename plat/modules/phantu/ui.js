/* Cấu trúc phân tử – giao diện phân hệ (#phan-tu). Đợt 1: thư viện theo bài, xem 3D, kiểu que – bi / đặc / que, nhãn,
   cặp electron không liên kết, đo độ dài – góc – góc nhị diện, tải PNG, lưu / mở tệp, chụp vào NoteMath (mở lại đúng chỗ). */
(function(){
const D=window.PT_DATA, M=window.PT_MODEL, G=window.PT_GEOM, LIB=window.PT_LIB;
const T=(s,o)=>window.I18N?I18N.t(s,o):s;
const S={k:null,name:'',file:null,fml:null,mol:null,style:'bs',labels:'none',lp:true,lpB:false,spin:false,q:'',topic:null,mode:'xem'};
let V=null, ready=false;

const saved=store.get('phantu.last',null);
if(saved&&typeof saved==='object'){ ['style','labels','topic','mode'].concat(saved.v>=2?['lp','lpB']:[]).forEach(x=>{ if(saved[x]!=null) S[x]=saved[x]; }); if(S.mode==='vsepr') S.mode='xem'; }
/* cặp electron: Xem và Dựng nhớ riêng (phiên bản 133: Xem mặc định hiện, Dựng mặc định tắt) */
const lpKey=()=>S.mode==='dung'?'lpB':'lp';
const val=(f)=>typeof f==='function'?f(EXT):f;

/* ---------- chế độ: Xem có sẵn; tệp khác (build.js…) đăng kí thêm bằng PHANTU.addMode ---------- */
const MODES=[{id:'xem',n:'Xem',h:{}}];
const modeOf=id=>MODES.find(x=>x.id===id);
function addMode(id,n,h){ if(modeOf(id)) return false; MODES.push({id:id,n:n,h:h||{}}); if(ready) modeBar(); return true; }
/* gắn thêm móc cho chế độ có sẵn (vsepr.js gắn phần hình học vào Xem – phiên bản 133) */
function extendMode(id,h){ const m=modeOf(id); if(!m) return false; Object.assign(m.h,h); return true; }
function modeBar(){ const el=$('#ptMode'); if(!el) return; el.hidden=MODES.length<2; seg(el,MODES.map(x=>[x.id,x.n]),S.mode,k=>setMode(k));
  // đang ở chế độ riêng (Tinh thể – phức chất): các chế độ khác mờ đi, bấm vào thì trở về phân tử
  const cur=modeOf(S.mode), ex=!!(cur&&cur.h.exclusive);
  el.querySelectorAll('button').forEach(b=>{ const off=ex&&b.dataset.k!==S.mode; b.classList.toggle('pt-mdim',off); if(off) b.title=T('Chế độ này dành cho phân tử'); else b.removeAttribute('title'); }); }
function hook(md,name){ const f=md&&md.h[name]; if(!f) return; try{ f(EXT); }catch(e){ if(window.PHS) PHS.err('phantu',e,'chế độ '+md.id+' – '+name); } }
/* đổi chế độ: giữ phân tử, góc nhìn, lịch sử; chế độ không có thì không đổi */
function setMode(id){ if(id==='vsepr'){ id='xem'; if(PHANTU.vsepr) PHANTU.vsepr.setTool('hinh'); }   // chế độ VSEPR cũ nay là Xem, nút Hình học
  const md=modeOf(id); if(!md) return false; if(!ready){ S.mode=id; return true; }
  const old=modeOf(S.mode); if(old&&old.id!==id) hook(old,'leave');
  S.mode=id; const v=$('#v-phan-tu'); if(v) v.dataset.mode=id; modeBar(); if(!old||old.id!==id) hook(md,'enter'); if(!md.h.exclusive) V.lp=S[lpKey()]; renderLib(); info(); bar(); persist(); emit('mode'); return true; }
/* bộ mở cho tệp / nguồn NoteMath có trường riêng (vd. crystal, complex – đợt 4): fn(o) trả true nếu đã mở */
const OPENERS=[];
function addOpener(fn){ OPENERS.push(fn); }
function openSpecial(o){ for(const f of OPENERS){ if(f(o)) return true; } return false; }
/* thông báo phân tử đổi: PHANTU.onChange(fn) – fn({mol, reason}); trả hàm hủy đăng kí */
const LIS=[];
function onChange(fn){ LIS.push(fn); return ()=>{ const i=LIS.indexOf(fn); if(i>=0) LIS.splice(i,1); }; }
function emit(reason){ LIS.slice().forEach(fn=>{ try{ fn({mol:S.mol,reason:reason,x:EXT}); }catch(e){ if(window.PHS) PHS.err('phantu',e,'onChange'); } }); }

/* ---------- tải tệp: claude.ai dùng khả năng downloads, nơi khác tải bình thường ---------- */
const GR={'α':'alpha','β':'beta','γ':'gamma','σ':'sigma','π':'pi','⁺':'+','⁻':'-','–':'-','−':'-','↔':'-'};
const flat=s=>String(s).replace(/[₀-₉]/g,c=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).replace(/[⁰¹²³⁴-⁹]/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).replace(/[αβγσπ⁺⁻–−↔]/g,c=>GR[c]);   // CO₂ → CO2, α → alpha
const ascii=s=>flat(s).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^\x20-\x7e]/g,'').replace(/[\\/:*?"<>|]+/g,'_').replace(/\s+/g,'-').trim()||'phan-tu';
function saveFile(blob,name){ name=ascii(name);
  cap('downloads').then(dl=>{
    if(dl) return dl.save({filename:name,data:blob}).then(()=>toast(T('Đã tạo')+' '+name)).catch(er=>{ if(!er||er.code!=='declined') toast(er&&er.code==='rate_limited'?T('Đang có một hộp thoại lưu tệp, hãy thử lại sau giây lát.'):T('Không lưu được tệp: ')+((er&&er.message)||er)); });
    const u=URL.createObjectURL(blob), a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); }); }

/* ---------- ảnh nhỏ: vẽ dần từng phân tử, nhớ theo mã ---------- */
const TH={c:{},q:[],on:false,html(k,f,o){ if(!PT_VIEW.thumb) return ''; if(!TH.c[k]&&!TH.q.some(x=>x[0]===k)) TH.q.push([k,f,o]); if(!TH.on&&TH.q.length){ TH.on=true; setTimeout(TH.run,30); } return '<img class="pt-th" alt="" data-th="'+esc(k)+'"'+(TH.c[k]?' src="'+TH.c[k]+'"':'')+'>'; },
  run(){ const t=performance.now(); while(TH.q.length&&performance.now()-t<14){ const x=TH.q.shift(); try{ TH.c[x[0]]=PT_VIEW.thumb(x[1](),128,100,x[2]); document.querySelectorAll('#ptLib img[data-th="'+CSS.escape(x[0])+'"]').forEach(e=>{ e.src=TH.c[x[0]]; }); }catch(e){ if(window.PHS) PHS.err('phantu',e,'ảnh nhỏ '+x[0]); } } if(TH.q.length) setTimeout(TH.run,16); else TH.on=false; } };
window.PT_TH=TH;
/* ---------- thư viện ---------- */
/* chủ đề đang chọn; đang tìm thì tìm trong mọi chủ đề */
const topicOk=()=>LIB.groups.some(g=>g.id===S.topic);
function topics(){ const el=$('#ptTopics'); if(!el) return; if(!topicOk()) S.topic=LIB.groups[0].id;
  seg(el,LIB.groups.map(g=>[g.id,g.n]),S.topic,k=>{ S.topic=k; S.q=''; const sr=$('#ptSearch'); if(sr) sr.value=''; renderLib(); persist(); const l=$('#ptLib'); if(l) l.scrollTop=0; }); }
/* so khi tìm: bỏ dấu tiếng Việt, chỉ số dưới thành số thường, không phân biệt chữ hoa */
const norm=s=>flat(s).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/\s+/g,' ').trim();
const hay={}; const hayOf=it=>{ const k=it.k+'|'+(window.I18N&&I18N.lang?I18N.lang():''); return hay[k]||(hay[k]=norm([it.n,T(it.n),formulaOf(it.k),LIB.key&&LIB.key[it.k]||''].join(' | '))); };
function libHtml(){ const q=norm(S.q);
  return LIB.groups.filter(g=>q||g.id===S.topic).map(g=>{ const its=LIB.items.filter(it=>it.g===g.id&&(!q||hayOf(it).indexOf(q)>=0));
    if(!its.length) return '';
    return '<div class="pt-grp"><h3>'+esc(g.n)+' <small>'+esc(g.lop)+'</small></h3>'+its.map(it=>'<button type="button" class="pt-item" data-k="'+esc(it.k)+'"'+(it.k===S.k&&S.mode!=='dung'?' aria-current="true"':'')+'>'+TH.html(it.k,()=>M.fromLib(LIB.data(it.k)))+'<span>'+esc(it.n)+'</span><small>'+esc(formulaOf(it.k))+(it.ext?' · <i>'+esc(T('Mở rộng'))+'</i>':'')+'</small></button>').join('')+'</div>'; }).join('')||'<p class="hint">'+esc(T('Không tìm thấy phân tử phù hợp.'))+'</p>'; }
const fcache={}; function formulaOf(k){ if(fcache[k]) return fcache[k]; if(LIB.form[k]) return fcache[k]=LIB.form[k]; const d=LIB.data(k); return fcache[k]=d?M.formula(M.fromLib(d)).text:''; }
function renderLib(){ const md=modeOf(S.mode), own=!!(md&&md.h.lib); topics();
  const tp=$('#ptTopics'), sr=$('#ptSearch'); if(tp) tp.hidden=own; if(sr) sr.hidden=own;
  const el=$('#ptLib'); if(!el) return; let h=null; if(own){ try{ h=md.h.lib(EXT); }catch(e){ if(window.PHS) PHS.err('phantu',e,'chế độ '+md.id+' – lib'); } } el.innerHTML=h!=null?h:libHtml(); el.classList.toggle('pt-co-nhom',own||!!S.q.trim()); }

/* ---------- mở phân tử ---------- */
function openKey(k,view){ const d=LIB.data(k), it=LIB.byKey[k]; if(!d||!it) return false; if(S.mol) emit('opening');
  S.k=k; S.file=null; S.fml=null; S.name=it.n; S.topic=it.g; S.mol=M.fromLib(d); V.sel=[]; V.setMol(S.mol); if(view) V.setView(view); renderLib(); info(); persist(); emit('open'); return true; }
/* phân tử tự dựng chưa đặt tên thì tên hiển thị là công thức (Hill); tên cũ “Phân tử tự dựng” (đợt 1) cũng coi là chưa đặt */
const AUTO='Phân tử tự dựng';
const autoName=()=>!S.k&&(!S.name||S.name===AUTO||S.name===T(AUTO));
const dispName=()=>S.k?T(S.name):(autoName()?(S.mol&&S.mol.atoms.length?M.formulaParts(S.mol).text:T(AUTO)):S.name);
const fileName=()=>{ const md=modeOf(S.mode); if(md&&md.h.fileName) return md.h.fileName(EXT);
  return S.k?S.name:(autoName()?(S.mol&&S.mol.atoms.length?M.formulaParts(S.mol).plain:'phan-tu'):S.name); };
/* fml: công thức viết riêng (phức chất mở trong Dựng), giữ tới khi sửa cấu trúc */
function openMol(m,name,view,fml){ if(S.mol) emit('opening'); S.fml=fml?String(fml).slice(0,60):null; S.k=null; S.file=true; S.name=name&&name!==AUTO?name:null; S.mol=m; V.sel=[]; V.setMol(m); if(view) V.setView(view); renderLib(); info(); persist(); emit('open'); }
const mfile=x=>M.toFile(S.mol,Object.assign({name:autoName()?null:S.name},S.fml?{fml:S.fml}:null,x));
function persist(){ const o={v:2,style:S.style,labels:S.labels,lp:S.lp,lpB:S.lpB,topic:S.topic,mode:S.mode,view:V?V.view():null}, mv=modeOf(S.mode); if(mv&&mv.h.molView) o.view=mv.h.molView();
  if(S.k) o.k=S.k; else if(S.mol) { o.file=mfile(); }
  // trạng thái riêng của chế độ (vd. mẫu tinh thể, số ô, Đếm ion) – giữ cả khi đang ở chế độ khác
  MODES.forEach(md=>{ if(!md.h.persist) return; try{ const v=md.h.persist(EXT); if(v!=null) o[md.id]=v; }catch(e){} });
  store.set('phantu.last',o); }

/* ---------- số đo ---------- */
function measure(){ const s=V?V.sel:[], m=S.mol; if(!m) return null;
  if(s.length===2) return {k:'d',v:G.dist(m,s[0],s[1]),t:vn(G.dist(m,s[0],s[1]),3)+' Å'};
  if(s.length===3) return {k:'a',v:G.angle(m,s[0],s[1],s[2]),t:vn(G.angle(m,s[0],s[1],s[2]),1)+'°'};
  if(s.length===4) return {k:'t',v:G.dihedral(m,s[0],s[1],s[2],s[3]),t:vn(G.dihedral(m,s[0],s[1],s[2],s[3]),1)+'°'};
  return null; }
const lab=(i)=>{ const a=S.mol.atoms[i]; return a.el+(i+1); };

/* ---------- khung thông tin ---------- */
function info(){ const el=$('#ptInfo'); if(!el) return; const m=S.mol;
  const mx=modeOf(S.mode); if(mx&&mx.h.infoAll){ try{ el.innerHTML=mx.h.infoAll(EXT)||''; }catch(er){ if(window.PHS) PHS.err('phantu',er,'chế độ '+mx.id+' – infoAll'); } return; }
  if(!m){ el.innerHTML='<p class="hint">'+esc(T('Chọn một phân tử trong thư viện.'))+'</p>'; return; }
  const f=M.formulaParts(m), nP=M.parts(m).length, it=S.k?LIB.byKey[S.k]:null, g=it?LIB.group(it.g):null, q=M.charge(m);
  let h='<h3 class="pt-name">'+esc(dispName())+'</h3>'+(S.k||!m.atoms.length?'':'<p class="pt-sub">'+esc(T(AUTO))+'</p>')+(!m.atoms.length?'':'<dl class="pt-dl">'+
    '<dt>'+esc(T('Công thức phân tử'))+'</dt><dd class="pt-f">'+esc(S.fml||(S.k&&LIB.form[S.k]?LIB.form[S.k]:f.text))+'</dd>'+
    (nP>1?'<dt>'+esc(T('Số phần rời nhau'))+'</dt><dd>'+nP+'</dd>':'<dt>'+esc(T('Khối lượng mol'))+'</dt><dd>'+vn(M.mass(m),2)+' g/mol</dd>')+
    '<dt>'+esc(T('Số nguyên tử'))+'</dt><dd>'+m.atoms.length+'</dd>'+
    (q?'<dt>'+esc(T('Điện tích'))+'</dt><dd>'+(q>0?'+':'−')+Math.abs(q)+'</dd>':'')+'</dl>');
  const s=V.sel.filter(i=>i>=0&&i<m.atoms.length);   // vùng chọn cũ có thể trỏ tới nguyên tử vừa bị xóa
  const mdi=modeOf(S.mode);
  if(s.length===1&&!(mdi&&mdi.h.atomInfo===false)){ const i=s[0], a=m.atoms[i], e=D.get(a.el), d=G.domains(m,i), sh=G.shape(d.X,d.E), hy=G.hyb(d), ra=G.refFor(m,i);
    h+='<div class="pt-sel"><h4>'+esc(T('Nguyên tử đang chọn'))+': '+esc(lab(i))+'</h4><dl class="pt-dl">'+
      '<dt>'+esc(T('Nguyên tố'))+'</dt><dd>'+esc(M.elLabel(a.el,window.I18N&&I18N.lang?I18N.lang():'vi'))+', Z = '+e.Z+'</dd>'+
      '<dt>'+esc(T('Số liên kết'))+'</dt><dd>'+d.X+'</dd>'+
      (!d.tm&&a.el!=='H'?'<dt>'+esc(T('Cặp electron không liên kết'))+'</dt><dd>'+d.E+'</dd>':'')+
      (d.X>=2&&!d.tm?'<dt>'+esc(T('Kiểu VSEPR'))+'</dt><dd>'+esc(d.axe.replace(/\d+/g,n=>M.sub(n)))+'</dd>'+
        (sh?'<dt>'+esc(T('Hình học quanh nguyên tử'))+'</dt><dd>'+esc(T(sh))+'</dd>':'')+
        (hy?'<dt>'+esc(T('Lai hóa'))+'</dt><dd>'+esc(hy)+'</dd>':'')+
        (ra?'<dt>'+esc(T('Góc liên kết tham khảo'))+'</dt><dd>'+esc(ra.t?T(ra.t):vn(ra.v,1)+'°')+'</dd>':''):'')+
      '</dl></div>'; }
  const ms=measure();
  if(ms){ const nm={d:'Độ dài liên kết / khoảng cách',a:'Góc',t:'Góc nhị diện'}[ms.k];
    h+='<div class="pt-sel"><h4>'+esc(T(nm))+'</h4><p class="pt-meas"><b>'+esc(s.map(lab).join(ms.k==='d'?' – ':'–'))+'</b> = '+esc(ms.t)+'</p></div>'; }
  const nt=S.k&&LIB.note&&LIB.note[S.k]; if(nt) h+='<p class="pt-note">'+esc(T(nt.t))+'</p>';
  const tip=mdi&&mdi.h.tip!==undefined?val(mdi.h.tip):'Bấm một nguyên tử để xem kiểu VSEPR, lai hóa; bấm thêm 1, 2, 3 nguyên tử để đo độ dài, góc, góc nhị diện.';
  if(!s.length&&tip) h+='<p class="hint">'+esc(T(tip))+'</p>';
  // phần riêng của chế độ (vd. kết quả Kiểm tra cấu trúc của chế độ Dựng)
  const md=modeOf(S.mode); if(md&&md.h.info){ try{ h+=md.h.info(EXT)||''; }catch(er){ if(window.PHS) PHS.err('phantu',er,'chế độ '+md.id+' – info'); } }
  if(g) h+='<div class="pt-yc"><h4>'+esc(T('Yêu cầu cần đạt'))+' · '+esc(T(g.lop))+'</h4><ul>'+g.yc.map(y=>'<li>'+esc(y)+'</li>').join('')+'</ul>'+(it&&it.ext?'<p class="hint">'+esc(T('Mục mở rộng, ngoài yêu cầu cần đạt.'))+'</p>':'')+'</div>';
  el.innerHTML=h; }

/* ---------- thanh công cụ ---------- */
function bar(){ seg($('#ptStyle'),[['bs','Que – bi'],['sf','Đặc'],['stick','Que']],S.style,k=>{ S.style=k; V.style=k; V.redraw(); bar(); persist(); });
  seg($('#ptLabels'),[['none','Không nhãn'],['el','Nguyên tố'],['idx','Số thứ tự']],S.labels,k=>{ S.labels=k; V.labels=k; V.redraw(); persist(); });
  const lp=$('#ptLP'); lp.setAttribute('aria-pressed',String(S[lpKey()]&&S.mode!=='tinhthe')); const sp=$('#ptSpin'); sp.setAttribute('aria-pressed',String(S.spin));
  // kiểu Đặc: quả cầu che hết cặp electron và liên kết nên hai nút này mờ đi, có dòng nhắc (L12)
  const sf=S.style==='sf', why=T('Kiểu Đặc che cặp electron và liên kết. Chọn Que – bi để xem.'); lp.disabled=sf||S.mode==='tinhthe'; const s2=$('#ptSP'); if(s2) s2.disabled=sf;
  [lp,s2].forEach(b=>{ if(!b) return; if(sf) b.title=why; else b.removeAttribute('title'); });
  const hi=$('#v-phan-tu .pt-hint'), md=modeOf(S.mode); if(hi) hi.innerHTML=esc(T(md&&val(md.h.hint)||HINT))+(sf&&S.mode!=='tinhthe'?' <b>'+esc(why)+'</b>':''); }
const HINT='Kéo để xoay · lăn chuột hoặc chụm hai ngón để phóng to · Shift + kéo hoặc kéo hai ngón để dời · bấm nguyên tử để chọn (2, 3, 4 nguyên tử: độ dài, góc, góc nhị diện) · Esc bỏ chọn.';

function pngAsk(){ const box=$('#ptPngAsk'); box.hidden=!box.hidden; }
/* hộp chọn nền đóng khi bấm ra ngoài hoặc nhấn Esc (L24) */
document.addEventListener('pointerdown',e=>{ const b=$('#ptPngAsk'); if(b&&!b.hidden&&!e.target.closest('#ptPngAsk,#ptPng')) b.hidden=true; },true);
document.addEventListener('keydown',e=>{ const b=$('#ptPngAsk'); if(e.key==='Escape'&&b&&!b.hidden){ b.hidden=true; $('#ptPng').focus(); e.stopPropagation(); e.preventDefault(); } },true);
function exportPng(transparent){ $('#ptPngAsk').hidden=true; if(!S.mol) return;
  const c=V.toCanvas(2,transparent,'#FFFFFF'); c.toBlob(b=>{ if(b) saveFile(b,fileName()+'.png'); },'image/png'); }
function saveJson(){ const md=modeOf(S.mode);
  if(md&&md.h.saveFile){ let o=null; try{ o=md.h.saveFile(EXT); }catch(e){ if(window.PHS) PHS.err('phantu',e,'chế độ '+md.id+' – saveFile'); }
    if(o){ saveFile(new Blob([JSON.stringify(o)],{type:'application/json'}),fileName()+'.phantu.json'); return; } }
  if(!S.mol) return; const o=mfile({lib:S.k||null,view:V.view()});
  saveFile(new Blob([JSON.stringify(o)],{type:'application/json'}),fileName()+'.phantu.json'); }
const BADF='tệp bị hỏng hoặc không phải tệp phân tử.';
function openJson(f){ if(!f) return; const r=new FileReader(); r.onerror=()=>toast(T('Không mở được tệp: ')+T(BADF)); r.onload=()=>{ try{ const o=JSON.parse(String(r.result).replace(/^\uFEFF/,''));
    if(openSpecial(o)){ toast(T('Đã mở')+' '+(o.name||f.name)); return; }
    const m=M.fromFile(o); setMode('xem');
    if(o.lib&&LIB.byKey[o.lib]&&JSON.stringify(M.toFile(M.fromLib(LIB.data(o.lib))).mol)===JSON.stringify(M.toFile(m).mol)) openKey(o.lib,o.view); else openMol(m,o.name,o.view,o.fml); toast(T('Đã mở')+' '+(o.name||f.name)); }
  catch(e){ const t=e&&e.message||''; toast(T('Không mở được tệp: ')+T(BADF)+(e&&e.name==='Error'&&/[à-ỹ]/i.test(t)?' '+t.split(': ').map((s,i)=>i?s:T(s)).join(': ').replace(/\.?$/,'.'):'')); } }; r.readAsText(f); }
function toNoteMath(){ if(!window.NOTEMATH){ toast(T('Phân hệ NoteMath đang tạm dừng nên chưa chụp vào được.')); return; }
  const md=modeOf(S.mode);
  if(md&&md.h.nmSource){ let r=null; try{ r=md.h.nmSource(EXT); }catch(e){ if(window.PHS) PHS.err('phantu',e,'chế độ '+md.id+' – nmSource'); }
    if(r){ const c=V.toCanvas(2,true); r.src=Object.assign({app:'phantu',view:V.view(),style:S.style,labels:S.labels,lp:V.lp},r.src);
      window.NOTEMATH.insertImage(c.toDataURL('image/png'),{w:c.width/2,h:c.height/2,source:r.src,caption:r.caption}); return; } }
  if(!S.mol) return;
  const c=V.toCanvas(2,true), f={text:S.fml||M.formulaParts(S.mol).text};
  const src={app:'phantu',title:autoName()?null:S.name,view:V.view(),style:S.style,labels:S.labels,lp:V.lp};
  if(S.k) src.k=S.k; else src.file=mfile();
  window.NOTEMATH.insertImage(c.toDataURL('image/png'),{w:c.width/2,h:c.height/2,source:src,caption:(dispName()===f.text?f.text:dispName()+' ('+f.text+')')}); }

/* ---------- mở lại từ NoteMath ---------- */
function open(src){ location.hash='phan-tu'; const go=()=>{ if(!ready) init(); if(!src) return true;
    if(src.style){ S.style=src.style; V.style=src.style; } if(src.labels){ S.labels=src.labels; V.labels=src.labels; } if(src.k&&S.mode==='dung') setMode('xem'); if(src.lp!=null){ S[lpKey()]=!!src.lp; V.lp=S[lpKey()]; }
    bar(); let ok=false;
    try{ if(openSpecial(src)) return true; }catch(e){ toast(T('Không tìm thấy phân tử để mở lại.')); return false; }   // tinh thể, phức chất (đợt 4)
    if(src.k&&LIB.byKey[src.k]) ok=openKey(src.k,src.view);
    else if(src.file){ try{ openMol(M.fromFile(src.file),src.title||src.file.name,src.view,src.file.fml); ok=true; }catch(e){ ok=false; } }
    if(ok&&src.mode) setMode(src.mode);   // vd. Mô phỏng mở với mode 'vsepr' → Xem, nút Hình học
    if(!ok) toast(T('Không tìm thấy phân tử để mở lại.')); return ok; };
  return go(); }

function init(){ if(ready) return; ready=true;
  V=PT_VIEW.create($('#ptCv'),{
    empty:()=>{ const md=modeOf(S.mode); return T(md&&md.h.empty!=null?md.h.empty:'Chọn một phân tử trong thư viện.'); },
    measureText:()=>{ const ms=measure(); return ms?ms.t:''; },
    click:(hit,p,e)=>{ const md=modeOf(S.mode); if(md&&md.h.click){ let done=false; try{ done=md.h.click(EXT,hit,p,e); }catch(er){ if(window.PHS) PHS.err('phantu',er,'chế độ '+md.id+' – click'); } if(done) return; }
      if(hit.atom>=0){ const i=V.sel.indexOf(hit.atom); if(i>=0) V.sel.splice(i,1); else { if(V.sel.length>=4) V.sel=[]; V.sel.push(hit.atom); } }
      else V.sel=[]; V.redraw(); info(); },
    bondDrag:(from,to,p)=>{ const md=modeOf(S.mode); if(md&&md.h.bondDrag){ try{ md.h.bondDrag(EXT,from,to,p); }catch(er){ if(window.PHS) PHS.err('phantu',er,'chế độ '+md.id+' – bondDrag'); } } },
    rotated:()=>{ clearTimeout(init._t); init._t=setTimeout(persist,600); }
  });
  V.style=S.style; V.labels=S.labels; V.lp=S[lpKey()];
  const want=modeOf(S.mode)?S.mode:'xem'; S.mode=null;   // mở phân tử xong mới vào chế độ, để chế độ Dựng không nhận nhầm phân tử đang xem
  bar(); renderLib(); if(window.HSX) HSX.add('#ptTopics');
  $('#ptLib').addEventListener('click',e=>{ const b=e.target.closest('.pt-item'); if(!b) return; const md=modeOf(S.mode); if(md&&md.h.pick) md.h.pick(EXT,b.dataset.k); else openKey(b.dataset.k); });
  $('#ptSearch').addEventListener('input',e=>{ S.q=e.target.value; renderLib(); });
  $('#ptLP').addEventListener('click',()=>{ const k=lpKey(); S[k]=!S[k]; V.lp=S[k]; bar(); V.redraw(); persist(); });
  $('#ptSpin').addEventListener('click',()=>{ S.spin=!S.spin; V.setSpin(S.spin); bar(); });
  $('#ptReset').addEventListener('click',()=>{ V.reset(); persist(); });
  $('#ptClear').addEventListener('click',()=>{ V.sel=[]; V.redraw(); info(); });
  $('#ptPng').addEventListener('click',pngAsk);
  $('#ptPngBg').addEventListener('click',()=>exportPng(false));
  $('#ptPngNo').addEventListener('click',()=>exportPng(true));
  $('#ptSave').addEventListener('click',saveJson);
  $('#ptOpen').addEventListener('click',()=>$('#ptFile').click());
  $('#ptFile').addEventListener('change',e=>{ openJson(e.target.files[0]); e.target.value=''; });
  $('#ptNM').addEventListener('click',toNoteMath);
  document.addEventListener('keydown',e=>{ if(location.hash!=='#phan-tu') return; if(e.key==='Escape'&&V.sel.length){ V.sel=[]; V.redraw(); info(); } });
  if(window.THEME&&THEME.on) THEME.on(()=>V.redraw());
  if(window.I18N&&I18N.on) I18N.on(()=>{ renderLib(); info(); bar(); V.redraw(); });
  // mở lại phân tử lần trước
  const last=store.get('phantu.last',null); let ok=false;
  if(last&&last.k&&LIB.byKey[last.k]) ok=openKey(last.k,last.view);
  else if(last&&last.file){ try{ openMol(M.fromFile(last.file),last.file.name,last.view,last.file.fml); ok=true; }catch(e){} }
  const xk=last&&last.dung&&last.dung.xk; if(!ok) openKey(xk&&LIB.byKey[xk]?xk:'CH4');
  // chế độ lần trước (chế độ đó không còn thì về Xem)
  setMode(want);
}
ONSHOW['phan-tu']=()=>{ init(); V.redraw(); if(S.spin) V.setSpin(true); };
ONHIDE['phan-tu']=()=>{ if(V) V.setSpin(false); };
/* cho các tệp chế độ (build.js…): trạng thái, bộ vẽ và các hàm cập nhật giao diện */
const EXT={get S(){ return S; },get V(){ return V; },info:info,persist:persist,emit:emit,renderLib:renderLib,T:T,saveFile:saveFile,openMol:openMol,bar:bar};
window.PHANTU={open:open,setMode:setMode,addMode:addMode,extendMode:extendMode,onChange:onChange,addOpener:addOpener,get mode(){ return S.mode; },
  /* chế độ riêng (không phải phân tử, vd. đang xem tinh thể): các chế độ khác mờ đi */ get exclusive(){ const md=modeOf(S.mode); return !!(md&&md.h.exclusive); },
  /* chế độ hiện tại tự lo phần name (vd. 'undo': phím hoàn tác, 'tags': nhãn trên hình) – tệp khác không can thiệp */ modeOwns(name){ const md=modeOf(S.mode); return !!(md&&md.h.owns&&md.h.owns.indexOf(name)>=0); },get modes(){ return MODES.map(x=>x.id); },
  get state(){ return {k:S.k,name:S.mol?dispName():S.name,auto:autoName(),topic:S.topic,style:S.style,labels:S.labels,lp:S[lpKey()],mode:S.mode,fml:S.fml,sel:V?V.sel.slice():[],n:S.mol?S.mol.atoms.length:0}; },
  get view(){ return V; }, openKey:k=>{ init(); return openKey(k); }, measure:measure,
  /* cho kiểm thử: phân tử hiện tại */ mol:()=>S.mol};
})();
