/* ===== NoteMath trong giao diện mới (docs/giao-dien/SPEC-GIAO-DIEN-MOI.md mục 8.1) =====
   Thanh công cụ vẫn do core/ui.js dựng, giữ nguyên nút và data-id; ở đây chỉ lọc nút theo bốn thẻ (Viết, Chèn, Trang và sổ, Tệp), ghi tên ngắn dưới biểu tượng,
   đưa Thư viện sổ, Lưu, ToánPad, Máy tính lên đầu trang. Công cụ chưa xếp thẻ nào tự vào thẻ Trang và sổ nên thêm phân hệ con mới không bị mất nút.
   Cờ giao diện mới tắt: không làm gì. */
if(window.GD&&GD.on) (function(){
const V=$('#v-notemath'); if(!V) return; const H=V.querySelector('.vhead'), TB=$('#nm-toolbar'), D=(t,c)=>{ const e=document.createElement(t); e.className=c; return e; };
V.classList.add('nm-dm');
const THE_=[['viet','Viết'],['chen','Chèn'],['trang','Trang và sổ'],['tep','Tệp']];
/* công cụ chính của từng thẻ (đúng thứ tự trong SPEC) */
const CO={ viet:['pen.*','shapes.text','shapes.line','shapes.fill','ruler.*'],
  chen:['shapes.text','shapes.table','shapes.line','mindmap.*','formula.formula','media.image','media.sticker','ruler.*'],
  trang:['notebook.new','notebook.pages','notebook.add-page','notebook.paper','notebook.sample','media.background','media.remove-bg','settings.*'],
  tep:['notebook.open','notebook.save-file','media.pdf-in','media.png','media.pdf','media.record'] };
/* nút luôn có, đặt ở cuối hàng */
const CHUNG={ viet:['edit.*','notebook.zoom*','notebook.fit','notebook.hand'], chen:['edit.*'], trang:['notebook.zoom*','notebook.fit'], tep:[] }, MOI_CHUNG=CHUNG.viet;
const DAU=['library.library','library.save','*.dock-toan','*.dock-calc']; /* đã có nút trên đầu trang */
const khop=(id,L)=>L.some(p=>p.startsWith('*')?id.endsWith(p.slice(1)):p.endsWith('*')?id.startsWith(p.slice(0,-1)):p===id);
const TEN={ 'pen.pen':['Bút','Pen'],'pen.highlighter':['Dạ quang','Marker'],'pen.dashed':['Nét đứt','Dashed'],'pen.draft':['Nháp','Draft'],'pen.laser':['Laser','Laser'],'pen.eraser':['Tẩy','Eraser'],'shapes.text':['Chữ','Text'],'shapes.line':['Đường kẻ','Line'],'shapes.fill':['Tô màu','Fill'],'shapes.table':['Bảng','Table'],'ruler.ruler':['Thước','Ruler'],
  'edit.select':['Chọn','Select'],'edit.space':['Chèn chỗ','Space'],'edit.undo':['Hoàn tác','Undo'],'edit.redo':['Làm lại','Redo'],'notebook.zoom-out':['Thu nhỏ','Zoom out'],'notebook.zoom':['Mức phóng','Zoom'],'notebook.zoom-in':['Phóng to','Zoom in'],'notebook.fit':['Vừa khổ','Fit'],'notebook.hand':['Kéo trang','Pan'],
  'mindmap.mindmap':['Sơ đồ tư duy','Mind map'],'formula.formula':['Công thức','Formula'],'media.image':['Ảnh','Image'],'media.sticker':['Sticker','Sticker'],'notebook.new':['Sổ mới','New'],'notebook.pages':['Trang','Pages'],'notebook.add-page':['Thêm trang','Add page'],'notebook.paper':['Chọn giấy','Paper'],'notebook.sample':['Sổ mẫu','Sample'],
  'media.background':['Nền trang','Backdrop'],'media.remove-bg':['Xóa nền','Clear backdrop'],'settings.settings':['Cài đặt','Settings'],'core.diagnostics':['Kiểm tra','Check'],'notebook.open':['Mở','Open'],'notebook.save-file':['Lưu tệp','Save file'],'media.pdf-in':['Nhập PDF','Import PDF'],'media.png':['Xuất PNG','Export PNG'],'media.pdf':['Xuất PDF','Export PDF'],'media.record':['Quay bài','Record'] };
const ten=id=>TEN[id]&&TEN[id][I18N.lang()==='en'?1:0]; /* tên ngắn có bản dịch riêng vì cùng chữ “Bảng”, “Chữ” ở phân hệ khác mang nghĩa khác */
let the=store.get('nm.the','viet'); if(!CO[the]) the='viet';
const thuoc=(id,k)=>khop(id,CO[k])||khop(id,CHUNG[k])||(k==='trang'&&!khop(id,DAU)&&!khop(id,MOI_CHUNG)&&!Object.values(CO).some(L=>khop(id,L)));
/* ---- lọc nút theo thẻ ---- */
let q=0; const hen=()=>{ if(!q) q=requestAnimationFrame(()=>{ q=0; loc(); }); };
function loc(){ TB.dataset.the=the; TB.querySelectorAll('.tb-group').forEach(g=>{ let n=0; g.querySelectorAll('.tb-btn').forEach(b=>{ const id=b.dataset.id||'', v=thuoc(id,the), s=ten(id)||b.getAttribute('aria-label')||''; if(b.dataset.s!==s) b.dataset.s=s; b.classList.toggle('nm-an',!v); if(v&&!b.hidden) n++; }); g.classList.toggle('nm-an',!n); }); }
/* ---- đầu trang ---- */
const MID=D('div','gm-mid'), S=D('div','seg'), TL=D('div','gc-tools gm-tools'); S.setAttribute('aria-label','Nhóm công cụ'); MID.append(S); H.append(MID,TL);
function chon(k){ if(k===the) return; the=k; store.set('nm.the',k); S.querySelectorAll('[data-k]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.k===k))); loc(); TB.scrollLeft=0; }
seg(S,THE_,the,chon);
const NUT=[]; [['Thư viện sổ','library.library'],['Lưu','library.save'],['ToánPad','.dock-toan'],['Máy tính','.dock-calc']].forEach(([l,id])=>{ const b=D('button','btn'), goc=()=>TB.querySelector('[data-id'+(id[0]==='.'?'$':'')+'="'+id+'"]'); b.type='button'; b.textContent=l; b.dataset.nut=id.replace(/^.*[.]/,''); b.onclick=()=>{ const g=goc(); if(g) g.click(); }; TL.append(b); NUT.push([b,goc,id[0]==='.']); });
function nut(){ NUT.forEach(([b,goc,bat])=>{ const g=goc(); b.hidden=!!TB.children.length&&(!g||g.hidden); if(bat) b.setAttribute('aria-pressed',String(!!g&&g.classList.contains('on'))); }); }
/* điện thoại: bốn nút nằm trong “⋯” */
const M=D('button','nm-more'); M.type='button'; M.title='Thêm'; M.setAttribute('aria-label','Thêm: thư viện, lưu, công cụ'); M.setAttribute('aria-expanded','false'); M.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>'; H.append(M);
const mo=o=>{ TL.classList.toggle('open',o); M.setAttribute('aria-expanded',String(o)); if(o){ const f=TL.querySelector('.btn:not([hidden])'); if(f) f.focus(); } };
M.onclick=e=>{ e.stopPropagation(); mo(!TL.classList.contains('open')); }; document.addEventListener('click',()=>{ if(TL.classList.contains('open')) mo(false); }); H.addEventListener('keydown',e=>{ if(e.key==='Escape'&&TL.classList.contains('open')){ mo(false); M.focus(); } });
/* ---- dòng phụ: tên sổ · Trang i / n ---- */
const ST=$('#nm-status-right'), dong=()=>{ const B=[...ST.querySelectorAll('button')].filter(b=>!b.hidden).map(b=>b.textContent), p=B.find(x=>/^(Trang|Page)\s*\d/.test(x)); if(B.length) GD.head('notemath',null,B[0]===p||!p?(B[0]||''):B[0]+' · '+p,true); };
new MutationObserver(dong).observe(ST,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden']});
new MutationObserver(m=>{ if(m.some(x=>x.type==='childList'?x.addedNodes.length&&!x.target.closest('.tb-btn'):true)){ hen(); nut(); } }).observe(TB,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','aria-label']});
/* phím tắt chọn công cụ ở thẻ khác thì chuyển sang thẻ có công cụ đó */
let nghe=false;
function noi(){ if(nghe) return; nghe=true; NOTEMATH.start().then(a=>{ if(!a) return; const kiem=id=>{ if(id&&!thuoc(id,the)){ const k=THE_.map(x=>x[0]).find(k=>khop(id,CO[k])||khop(id,CHUNG[k])); if(k) chon(k); } }; a.bus.on('tool:activated',e=>kiem(e.id),'core'); loc(); nut(); dong(); }); }
new ResizeObserver(()=>requestAnimationFrame(()=>{ const w=V.clientWidth; if(!w) return; V.classList.toggle('nm-hep',w<1080); V.classList.toggle('nm-nho',w<620); })).observe(V);
if(window.HSX||typeof HSX!=='undefined') HSX.add('#nm-toolbar,#nm-tool-options'); GX.auto('#v-notemath .panel-body'); GX.auto('.nr-dialog');
I18N.on(()=>{ loc(); dong(); });
const s0=ONSHOW.notemath; ONSHOW.notemath=()=>{ s0(); noi(); loc(); nut(); dong(); };
window.NM_THE={ get:()=>the, chon:chon, thuoc:thuoc, ds:THE_.map(x=>x[0]) };
loc(); nut();
})();
