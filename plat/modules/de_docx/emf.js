/* ===== Soạn đề – ảnh xem trước của công thức MathType: SVG của MathJax → EMF (ảnh vectơ của Windows) =====
   Hàm thuần (node: tests/t_soande_mt.mjs). DE_EMF.fromSvg(svg, {pt}) → {emf: Uint8Array, wPt, hPt, downPt} hoặc null khi hình có thành phần
   chưa hỗ trợ (bên gọi dùng ảnh PNG). downPt: phần công thức nằm dưới chân chữ, để đặt công thức thẳng dòng.
   Đường cong được chia thành đoạn thẳng nhỏ (EMR_POLYPOLYGON16) nên Word, LibreOffice, WPS đều vẽ giống nhau. */
(function(G){
const D=G.DE_EMF=G.DE_EMF||{};
const els=n=>(n.kids||[]).filter(k=>k.tag), mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
class Bo extends Error{}
function trans(s){ let m=[1,0,0,1,0,0]; const re=/(\w+)\s*\(([^)]*)\)/g; let x; while((x=re.exec(s||''))){ const a=x[2].trim().split(/[\s,]+/).map(Number); let n;
    if(x[1]==='translate') n=[1,0,0,1,a[0],a[1]||0]; else if(x[1]==='scale') n=[a[0],0,0,a.length>1?a[1]:a[0],0,0]; else if(x[1]==='matrix') n=a; else if(x[1]==='rotate'){ const r=a[0]*Math.PI/180, c=Math.cos(r), i=Math.sin(r); n=[c,i,-i,c,0,0]; if(a.length>1) n=mul(mul([1,0,0,1,a[1],a[2]],n),[1,0,0,1,-a[1],-a[2]]); } else throw new Bo(x[1]); m=mul(m,n); } return m; }
/** đường path (M L H V C S Q T Z, cả chữ thường) → các đa giác */
function path(d){ const tk=String(d||'').match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi)||[], out=[]; let i=0, c='', x=0, y=0, sx=0, sy=0, px=0, py=0, cur=null; const num=()=>parseFloat(tk[i++]);
  const go=(a,b)=>{ if(!cur){ cur=[[x,y]]; out.push(cur); } cur.push([a,b]); x=a; y=b; };
  const cub=(a,b,e,f,g,h)=>{ const x0=x,y0=y, n=Math.max(3,Math.min(10,Math.ceil(Math.sqrt(Math.hypot(a-x0,b-y0)+Math.hypot(e-a,f-b)+Math.hypot(g-e,h-f))/5))); for(let k=1;k<=n;k++){ const t=k/n,u=1-t; go(u*u*u*x0+3*u*u*t*a+3*u*t*t*e+t*t*t*g,u*u*u*y0+3*u*u*t*b+3*u*t*t*f+t*t*t*h); } };
  while(i<tk.length){ if(/[A-Za-z]/.test(tk[i])&&!/^e$/i.test(tk[i])) c=tk[i++]; const r=c===c.toLowerCase()&&c!=='z', ox=r?x:0, oy=r?y:0; switch(c.toUpperCase()){
      case 'M': x=ox+num(); y=oy+num(); sx=x; sy=y; cur=[[x,y]]; out.push(cur); c=r?'l':'L'; px=x; py=y; break;
      case 'L': go(ox+num(),oy+num()); px=x; py=y; break; case 'H': go(ox+num(),y); px=x; py=y; break; case 'V': go(x,oy+num()); px=x; py=y; break;
      case 'C': { const a=[0,1,2,3,4,5].map(k=>(k%2?oy:ox)+num()); cub(...a); px=a[2]; py=a[3]; break; }
      case 'S': { const a=[0,1,2,3].map(k=>(k%2?oy:ox)+num()), qx=2*x-px, qy=2*y-py; cub(qx,qy,...a); px=a[0]; py=a[1]; break; }
      case 'Q': case 'T': { const T=c.toUpperCase()==='T', qx=T?2*x-px:ox+num(), qy=T?2*y-py:oy+num(), ex=ox+num(), ey=oy+num(); cub(x+(qx-x)*2/3,y+(qy-y)*2/3,ex+(qx-ex)*2/3,ey+(qy-ey)*2/3,ex,ey); px=qx; py=qy; break; }
      case 'Z': x=sx; y=sy; cur=null; px=x; py=y; if(i<tk.length&&!/[A-Za-z]/.test(tk[i])) throw new Bo('path'); break;
      default: throw new Bo('path '+c); } }
  return out.filter(p=>p.length>2); }
function shapes(svg){ const root=els(G.DE_OMML.parseXml(svg)).find(x=>x.tag==='svg'); if(!root) throw new Bo('svg'); const vb=(root.at.viewBox||'').trim().split(/[\s,]+/).map(Number); if(vb.length!==4||!(vb[2]>0)) throw new Bo('viewBox'); const polys=[], texts=[]; const N=(v,z)=>v==null?z||0:parseFloat(v);
  const map=(m,ps)=>ps.map(p=>p.map(q=>[m[0]*q[0]+m[2]*q[1]+m[4],m[1]*q[0]+m[3]*q[1]+m[5]]));
  const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  (function walk(n,m){ els(n).forEach(k=>{ const a=k.at, mm=a.transform?mul(m,trans(a.transform)):m; if(a.visibility==='hidden'||a.display==='none') return;
    switch(k.tag){
      case 'g': return walk(k,mm);
      case 'path': { const p=path(a.d); if(p.length) polys.push(map(mm,p)); return; }
      case 'rect': { const x=N(a.x),y=N(a.y),w=N(a.width),h=N(a.height); if(a.fill==='none'){ const s=N(a['stroke-width'],70)/2; if(!(w>0&&h>0)) return; polys.push(map(mm,[rect(x-s,y-s,w+2*s,2*s),rect(x-s,y+h-s,w+2*s,2*s),rect(x-s,y+s,2*s,h-2*s),rect(x+w-s,y+s,2*s,h-2*s)])); return; } if(w>0&&h>0) polys.push(map(mm,[rect(x,y,w,h)])); return; }
      case 'line': { const x1=N(a.x1),y1=N(a.y1),x2=N(a.x2),y2=N(a.y2),s=N(a['stroke-width'],70)/2,l=Math.hypot(x2-x1,y2-y1)||1,u=(y2-y1)/l*s,v=(x2-x1)/l*s; polys.push(map(mm,[[[x1+u,y1-v],[x2+u,y2-v],[x2-u,y2+v],[x1-u,y1+v]]])); return; }
      case 'svg': { const v=(a.viewBox||'').trim().split(/[\s,]+/).map(Number), w=N(a.width),h=N(a.height); if(v.length!==4||!(v[2]>0&&v[3]>0)) throw new Bo('svg lồng'); /* nét kéo dài (căn, mũi tên): phần ngoài khung bị cắt */
        const m2=mul(mul(mm,[1,0,0,1,N(a.x),N(a.y)]),[w/v[2],0,0,h/v[3],-v[0]*w/v[2],-v[1]*h/v[3]]), at=polys.length; walk(k,m2); const c=map(m2,[rect(...v)])[0], X=c.map(q=>q[0]), Y=c.map(q=>q[1]), bx=[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]; for(let i=at;i<polys.length;i++) polys[i]=polys[i].map(p=>clip(p,bx)).filter(p=>p.length>2); return; }
      case 'text': texts.push({s:(k.kids||[]).map(x=>x.text||'').join(''),x:mm[4]+mm[0]*N(a.x),y:mm[5]+mm[3]*N(a.y),size:parseFloat(a['font-size']||'884')*Math.abs(mm[3]),b:/bold/.test((a['data-variant']||'')+(a['font-weight']||'')),i:/italic/.test((a['data-variant']||'')+(a['font-style']||''))}); return;
      case 'title': case 'desc': case 'defs': case 'style': return;
      default: throw new Bo(k.tag); } }); })(root,[1,0,0,1,0,0]);
  return {root:root,vb:vb,polys:polys.filter(p=>p.length),texts:texts}; }
/** cắt đa giác theo khung chữ nhật (Sutherland – Hodgman) */
function clip(p,b){ [[0,b[0],1],[1,b[1],1],[0,b[2],-1],[1,b[3],-1]].forEach(([ax,lim,s])=>{ const o=[]; for(let i=0;i<p.length;i++){ const a=p[i], c=p[(i+1)%p.length], ia=(a[ax]-lim)*s>=-1e-6, ic=(c[ax]-lim)*s>=-1e-6; if(ia) o.push(a); if(ia!==ic){ const t=(lim-a[ax])/(c[ax]-a[ax]); o.push([a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t]); } } p=o; }); return p; }
function fromSvg(svg,o){ o=o||{}; let S; try{ S=shapes(svg); }catch(e){ if(e instanceof Bo||/XML/.test(e.message)) return null; throw e; }
  /* 1000 đơn vị của MathJax = 1 em; cỡ chữ của công thức bằng cỡ chữ của đề */
  const pt=o.pt||12, em=pt/1000, vb=S.vb, wPt=vb[2]*em, hPt=vb[3]*em, down=Math.max(0,(vb[1]+vb[3])*em), k=Math.min(4,30000/Math.max(vb[2],vb[3])), X=v=>Math.round((v-vb[0])*k), Y=v=>Math.round((v-vb[1])*k), W=Math.max(1,Math.round(vb[2]*k)), H=Math.max(1,Math.round(vb[3]*k));
  const recs=[]; const rec=(t,n,fn)=>{ n=(n+3)&~3; const b=new Uint8Array(8+n), d=new DataView(b.buffer); d.setUint32(0,t,true); d.setUint32(4,8+n,true); fn&&fn(d,b); recs.push(b); };
  const u32=(t,...v)=>rec(t,v.length*4,d=>v.forEach((x,i)=>d.setInt32(8+i*4,x|0,true)));
  u32(17,8); u32(9,W,H); u32(10,0,0); u32(11,W,H); u32(12,0,0); u32(18,1); u32(22,24); /* MM_ANISOTROPIC, cửa sổ, nền trong suốt, canh theo chân chữ */
  rec(39,16,d=>{ d.setUint32(8,1,true); d.setUint32(12,0,true); d.setUint32(16,0,true); }); u32(37,1); u32(37,0x80000008|0); u32(19,2);
  S.polys.forEach(P=>{ P=P.map(p=>p.map(q=>[X(q[0]),Y(q[1])])); const n=P.reduce((a,p)=>a+p.length,0); if(!n) return; const x=[].concat(...P.map(p=>p.map(q=>q[0]))), y=[].concat(...P.map(p=>p.map(q=>q[1])));
    rec(91,16+8+P.length*4+n*4,d=>{ d.setInt32(8,Math.min(...x),true); d.setInt32(12,Math.min(...y),true); d.setInt32(16,Math.max(...x),true); d.setInt32(20,Math.max(...y),true); d.setUint32(24,P.length,true); d.setUint32(28,n,true); let p=32; P.forEach(q=>{ d.setUint32(p,q.length,true); p+=4; }); P.forEach(q=>q.forEach(v=>{ d.setInt16(p,v[0],true); d.setInt16(p+2,v[1],true); p+=4; })); }); });
  let hd=2; S.texts.forEach(t=>{ const id=hd++, face='Times New Roman'; rec(82,4+92+232,d=>{ d.setUint32(8,id,true); d.setInt32(12,-Math.round(t.size*k),true); d.setInt32(28,t.b?700:400,true); d.setUint8(32,t.i?1:0); d.setUint8(35,1); [...face].forEach((c,i)=>d.setUint16(40+i*2,c.charCodeAt(0),true)); }); u32(37,id);
    const s=t.s, n=s.length, x=X(t.x), y=Y(t.y); rec(84,16+8+8+40+((n*2+3)&~3)+n*4,d=>{ d.setInt32(8,0,true); d.setInt32(12,0,true); d.setInt32(16,W,true); d.setInt32(20,H,true); d.setUint32(24,2,true); d.setFloat32(28,1,true); d.setFloat32(32,1,true); d.setInt32(36,x,true); d.setInt32(40,y,true); d.setUint32(44,n,true); d.setUint32(48,76,true); d.setUint32(52,0,true); const od=76+((n*2+3)&~3); d.setUint32(72,od,true); for(let i=0;i<n;i++){ d.setUint16(76+i*2,s.charCodeAt(i),true); d.setInt32(od+i*4,Math.round(t.size*k*0.5),true); } }); u32(37,0x8000000D|0); u32(40,id); });
  u32(37,0x80000004|0); u32(40,1); rec(14,12,d=>{ d.setUint32(8,0,true); d.setUint32(12,16,true); d.setUint32(16,20,true); });
  /* phần đầu: khung theo 0,01 mm; thiết bị tham chiếu W × H điểm ứng với đúng cỡ ảnh */
  const mmW=wPt*25.4/72, mmH=hPt*25.4/72, h=new Uint8Array(108), d=new DataView(h.buffer), body=recs.reduce((a,b)=>a+b.length,0); d.setUint32(0,1,true); d.setUint32(4,108,true); d.setInt32(16,W,true); d.setInt32(20,H,true); d.setInt32(32,Math.round(mmW*100),true); d.setInt32(36,Math.round(mmH*100),true); d.setUint32(40,0x464D4520,true); d.setUint32(44,0x10000,true); d.setUint32(48,108+body,true); d.setUint32(52,recs.length+1,true); d.setUint16(56,hd,true);
  /* cỡ thiết bị: giữ tỉ lệ điểm / mm bằng cách phóng cả hai lên cùng số lần (mm phải là số nguyên) */
  const f=1000/Math.max(mmW,mmH,1); d.setInt32(72,Math.round(W*f),true); d.setInt32(76,Math.round(H*f),true); d.setInt32(80,Math.max(1,Math.round(mmW*f)),true); d.setInt32(84,Math.max(1,Math.round(mmH*f)),true); d.setInt32(100,Math.round(mmW*f*1000),true); d.setInt32(104,Math.round(mmH*f*1000),true);
  const out=new Uint8Array(108+body); out.set(h); let p=108; recs.forEach(b=>{ out.set(b,p); p+=b.length; }); return {emf:out,wPt:wPt,hPt:hPt,downPt:down}; }
Object.assign(D,{fromSvg:fromSvg});
})(typeof window!=='undefined'?window:globalThis);
