/* ===== Chia một môn thành nhiều bàn: định tuyến các hàm của bàn theo s.bench ===== */
function BENCHIFY(subj,first,firstName){
  const D=BENCH.def(subj), H={}, orig={}; D.H=H; D.benches=[[first,firstName]];
  (D.cats||[]).forEach(c=>{ if(!c.bench) c.bench=first; }); (D.templates||[]).forEach(t=>{ if(!t[2]) t[2]=first; });
  const W=(m,ai)=>{ const old=D[m]; orig[m]=old; D[m]=function(){ const s=arguments[ai], h=s&&H[s.bench]; if(h&&h[m]) return h[m].apply(h,arguments); if(old&&(!s||s.bench===first||!h||!h.own)) return old.apply(D,arguments); return m==='tick'?false:undefined; }; };
  ['sim','panel','tick','tap','act','added','moved','placed','dbl','drop'].forEach(m=>W(m,0)); ['bg','over'].forEach(m=>W(m,1));
  const oa=D.actions; orig.actions=oa; D.actions=function(o,s){ const h=H[o.bench]; if(h&&h.actions) return h.actions(o,s); if(h&&h.own) return []; return oa?oa(o,s):[]; };
  const nt=D.noTarget; D.noTarget=function(t){ const s=BENCH.S(), h=s&&H[s.bench]; if(h&&h.noTarget) return h.noTarget(t); return nt?nt(t):'Hãy thả vào một dụng cụ chứa trên bàn.'; };
  const base=D.tip; Object.defineProperty(D,'tip',{get(){ const s=BENCH.S(), h=s&&H[s.bench]; return (h&&h.tip)||base; },configurable:true});
  const oi=D.init; orig.init=oi; D.init=function(s){ s.items.forEach(o=>{ if(!o.bench) o.bench=first; }); (s.wires||[]).forEach(w=>{ if(!w.bench) w.bench=first; }); if(!D.benches.some(b=>b[0]===s.bench)) s.bench=first; if(oi) oi.call(D,s); Object.keys(H).forEach(k=>{ if(H[k].init) H[k].init(s); }); };
  D.clearBench=(s,b)=>{ const keys=D.benches.map(x=>x[0]); Object.keys(s.x).forEach(k=>{ const m=k.match(/_([a-z]+)$/); if(b===first?!(m&&m[1]!==first&&keys.indexOf(m[1])>=0):k.endsWith('_'+b)) delete s.x[k]; }); if(H[b]&&H[b].clear) H[b].clear(s); };
  return {D:D,H:H,orig:orig}; }
