/* ===== Soạn đề – chuyển đề thành Phiếu học tập (F-E1), hàm thuần =====
   Không dùng DOM (chạy được trong node: tests/t_soande_e.mjs). Mở ra window.DE_PUBLISH:
   - check(doc) → { essays, missing:[{id, k, part, msg}] }: câu được chấm mà thiếu đáp án thì không cho phát.
   - toNumber('5,20') → 5.2 (dấu phẩy thập phân, dấu trừ “−”); NaN nếu không phải số.
   - examToSheet(doc, opts) → phiếu theo định dạng mục 2.4 của DAC-TA.md (mc, tf, sa), thêm trường tùy chọn ở cuối mỗi câu:
       mc: [đề, [4 phương án], chỉ số đúng, giải thích, rich]
       tf: [đề, [[ý, đúng/sai] ×4], giải thích, rich]
       sa: [đề, đáp số, giải thích, rich]
     rich = { stem: Inline[], options | items: Inline[][], figures: [{url, width, align}], sol: Inline[], solFigures: [...] }.
     Phiếu cũ không có rich vẫn hiển thị như trước. opts.urls: {assetId: url} (ảnh đã tải lên qua quyền assets;
     không có thì dùng ảnh nhúng trong đề khi opts.inline, còn lại bỏ hình). Câu tự luận không đưa vào phiếu. */
(function(G){
const P=G.DE_PUBLISH=G.DE_PUBLISH||{};
const L=()=>G.DE_LOGIC;
const keep=a=>(a||[]).filter(x=>x&&(x.t==='text'||x.t==='math'||x.t==='br')).map(x=>x.t==='text'?{t:'text',s:x.s,b:!!x.b,i:!!x.i,u:!!x.u}:x.t==='math'?{t:'math',tex:x.tex,display:!!x.display}:{t:'br'});
const plainT=a=>L().plain(a).replace(/\s+/g,' ').trim();
function toNumber(s){ s=String(s==null?'':s).trim().replace(/[−–]/g,'-').replace(/\s+/g,''); if(!/^[-+]?(\d+([.,]\d*)?|[.,]\d+)$/.test(s)) return NaN; return parseFloat(s.replace(',','.')); }
function check(doc){ const LG=L(), num=LG.numberQuestions(doc.blocks,doc.numbering), out={essays:0,missing:[],total:0}; let part=0, ptitle='';
  (doc.blocks||[]).forEach(b=>{ if(b.kind==='part'){ part++; const s=plainT(b.content), m=/^(PH[ẦA]N\s+[IVXLC\d]+)/i.exec(s); ptitle=m?m[1]:''; return; } if(b.kind!=='question') return;
    const at={id:b.id,k:num.get(b.id),part:part,partTitle:ptitle};
    if(b.qtype==='essay'){ out.essays++; return; } out.total++;
    if(b.qtype==='mc'&&!(b.options||[]).some(o=>o.correct===true)) out.missing.push(Object.assign({msg:'chưa chọn đáp án'},at));
    if(b.qtype==='tf'){ const e=(b.options||[]).map((o,i)=>o.correct===true||o.correct===false?null:'abcd'[i]).filter(Boolean); if(e.length) out.missing.push(Object.assign({msg:'ý '+e.join(', ')+' chưa chọn Đúng/Sai'},at)); }
    if(b.qtype==='sa'){ if(!String(b.answer||'').trim()) out.missing.push(Object.assign({msg:'chưa có đáp số'},at)); else if(!isFinite(toNumber(b.answer))) out.missing.push(Object.assign({msg:'đáp số “'+b.answer+'” không phải là số'},at)); } });
  return out; }
/** "Thời gian làm bài: 90 phút" trong đầu đề → 90 */
function minutesOf(doc){ const s=((doc.header&&doc.header.right)||[]).concat((doc.header&&doc.header.left)||[]).join(' '); const m=/(\d{1,3})\s*phút/i.exec(s); return m?+m[1]:45; }
function examToSheet(doc,opts){ opts=opts||{}; const LG=L(), urls=opts.urls||{};
  const figs=list=>(list||[]).map(f=>{ const u=urls[f.assetId]||(opts.inline?(doc.assets||{})[f.assetId]:null); return u?{url:u,width:Math.max(0.1,Math.min(1,f.width||0.5)),align:f.align||'center'}:null; }).filter(Boolean);
  const solOf=b=>{ const ps=(b.solution||[]).filter(x=>x.kind!=='figure'); return ps.reduce((a,p,i)=>a.concat(i?[{t:'br'}]:[],keep(p.content)),[]); };
  const solFigs=b=>figs((b.solution||[]).filter(x=>x.kind==='figure'&&x.figure).map(x=>x.figure));
  const sh={ id:opts.id||('de-'+doc.id), t:String(doc.title||'Đề kiểm tra'), g:opts.g||[(doc.meta&&doc.meta.subject)||'',(doc.meta&&doc.meta.grade)||''].join(' ').trim()||'Soạn đề', min:+opts.min||minutesOf(doc),
    mc:[], tf:[], sa:[], note:opts.note||'', src:{app:'soande',docId:doc.id,at:opts.now||Date.now()} };
  (doc.blocks||[]).forEach(b=>{ if(b.kind!=='question') return; const stem=keep(b.stem), sol=solOf(b), rich={stem:stem,figures:figs(b.figures),sol:sol,solFigures:solFigs(b)};
    if(b.qtype==='mc'){ const i=(b.options||[]).findIndex(o=>o.correct===true); rich.options=(b.options||[]).map(o=>keep(o.content)); sh.mc.push([plainT(stem),(b.options||[]).map(o=>plainT(o.content)),i,plainT(sol),rich]); }
    else if(b.qtype==='tf'){ rich.items=(b.options||[]).map(o=>keep(o.content)); sh.tf.push([plainT(stem),(b.options||[]).map(o=>[plainT(o.content),o.correct===true]),plainT(sol),rich]); }
    else if(b.qtype==='sa'){ sh.sa.push([plainT(stem),toNumber(b.answer),plainT(sol),rich]); } });
  return sh; }
/** Các ảnh cần tải lên cho phiếu: [assetId] không trùng (hình của câu được chấm và hình trong lời giải). */
function neededAssets(doc){ const out=[]; (doc.blocks||[]).forEach(b=>{ if(b.kind!=='question'||b.qtype==='essay') return; (b.figures||[]).concat((b.solution||[]).filter(x=>x.kind==='figure'&&x.figure).map(x=>x.figure)).forEach(f=>{ if(f.assetId&&(doc.assets||{})[f.assetId]&&out.indexOf(f.assetId)<0) out.push(f.assetId); }); }); return out; }
Object.assign(P,{check:check,toNumber:toNumber,examToSheet:examToSheet,minutesOf:minutesOf,neededAssets:neededAssets});
})(typeof window!=='undefined'?window:globalThis);
