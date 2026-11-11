/* ===== Soạn đề – bộ ghi ZIP tối giản (cho tệp .docx), không cần thư viện ngoài, chạy được khi không có mạng =====
   DE_ZIP.make([{name, data: Uint8Array | string}]) → Uint8Array. Kiểu lưu "stored" (không nén; ảnh PNG vốn đã nén),
   có CRC-32, tên tệp UTF-8. Hàm thuần, dùng được trong node (tests/t_soande_c.mjs). */
(function(G){
const Z=G.DE_ZIP=G.DE_ZIP||{};
let TABLE=null;
function crc32(b){ if(!TABLE){ TABLE=new Uint32Array(256); for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; TABLE[n]=c>>>0; } }
  let c=0xFFFFFFFF; for(let i=0;i<b.length;i++) c=TABLE[(c^b[i])&0xFF]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
const utf8=s=>new TextEncoder().encode(s);
function make(files,date){ const d=date||new Date(), time=(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1), day=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate();
  const local=[], central=[]; let off=0;
  const u16=(v,a,i)=>{ a[i]=v&255; a[i+1]=(v>>>8)&255; }, u32=(v,a,i)=>{ a[i]=v&255; a[i+1]=(v>>>8)&255; a[i+2]=(v>>>16)&255; a[i+3]=(v>>>24)&255; };
  files.forEach(f=>{ const name=utf8(f.name), data=typeof f.data==='string'?utf8(f.data):f.data, crc=crc32(data);
    const h=new Uint8Array(30+name.length); u32(0x04034b50,h,0); u16(20,h,4); u16(0x0800,h,6); u16(0,h,8); u16(time,h,10); u16(day,h,12); u32(crc,h,14); u32(data.length,h,18); u32(data.length,h,22); u16(name.length,h,26); u16(0,h,28); h.set(name,30);
    const c=new Uint8Array(46+name.length); u32(0x02014b50,c,0); u16(20,c,4); u16(20,c,6); u16(0x0800,c,8); u16(0,c,10); u16(time,c,12); u16(day,c,14); u32(crc,c,16); u32(data.length,c,20); u32(data.length,c,24); u16(name.length,c,28); u16(0,c,30); u16(0,c,32); u16(0,c,34); u16(0,c,36); u32(0,c,38); u32(off,c,42); c.set(name,46);
    local.push(h,data); central.push(c); off+=h.length+data.length; });
  const cs=central.reduce((n,c)=>n+c.length,0), e=new Uint8Array(22); u32(0x06054b50,e,0); u16(0,e,4); u16(0,e,6); u16(files.length,e,8); u16(files.length,e,10); u32(cs,e,12); u32(off,e,16); u16(0,e,20);
  const all=local.concat(central,[e]), out=new Uint8Array(all.reduce((n,a)=>n+a.length,0)); let p=0; all.forEach(a=>{ out.set(a,p); p+=a.length; }); return out; }
/** Đọc lại tệp ZIP kiểu stored (để kiểm thử): → {name: Uint8Array} */
function read(buf){ const b=buf instanceof Uint8Array?buf:new Uint8Array(buf), dv=new DataView(b.buffer,b.byteOffset,b.byteLength), out={}; let p=0;
  while(p+30<=b.length&&dv.getUint32(p,true)===0x04034b50){ const n=dv.getUint16(p+26,true), x=dv.getUint16(p+28,true), sz=dv.getUint32(p+18,true), name=new TextDecoder().decode(b.subarray(p+30,p+30+n)), st=p+30+n+x;
    out[name]=b.subarray(st,st+sz); if(crc32(out[name])!==dv.getUint32(p+14,true)) throw new Error('Sai CRC '+name); p=st+sz; }
  return out; }
Z.make=make; Z.read=read; Z.crc32=crc32;
})(typeof window!=='undefined'?window:globalThis);
