/* thao tác bằng chuột thật; in ĐẠT / LỖI */
require('./sv.js')(async page=>{const S=__dirname+'/';let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'  dat':'  LOI',n,v?'':JSON.stringify(x))};
const A=async()=>{const p=await page(1366,768);const E=f=>p.evaluate(f);
ok('man dau la danh muc',await p.isVisible('.gc-cd'));
await E(()=>GDC.open('Mạch nối tiếp: đo I và U'));await p.waitForTimeout(300);
ok('khong con danh sach bai trong bai',!await p.isVisible('#bdLib')&&!await p.isVisible('#bdLeft [data-k=lib]'));
const st=()=>E(()=>({n:BENCH.S().items.filter(o=>o.bench===BENCH.S().bench).length,w:BENCH.S().wires.filter(o=>o.bench===BENCH.S().bench).length,sel:BENCH.S().sel,lock:KHO.lock()}));
const drag=async(x0,y0,x1,y1)=>{await p.mouse.move(x0,y0);await p.mouse.down();await p.mouse.move((x0+x1)/2,(y0+y1)/2,{steps:3});await p.mouse.move(x1,y1,{steps:3});await p.mouse.up();await p.waitForTimeout(120)};
const cat=async t=>{const b=await p.locator('#bdCat .bitem[data-t='+t+']').boundingBox();return[b.x+b.width/2,b.y+30]};const cvp=async(x,y)=>{const c=await p.locator('#bdCv').boundingBox();return[c.x+x/1000*c.width,c.y+y/600*c.height]};
let a=await st();await drag(...await cat('resistor'),...await cvp(200,480));let b=await st();ok('khoa: keo tha khong them',b.n===a.n&&b.lock,b);
await p.mouse.click(...await cat('switch'));b=await st();ok('khoa: bam the thi chon thiet bi',b.sel&&b.n===a.n,b);
ok('khong co nut xoa',!await p.isVisible('#bdProps [data-act=del]'));await p.keyboard.press('Delete');b=await st();ok('khoa: phim Delete khong xoa',b.n===a.n,b);
const T=await E(()=>{const s=BENCH.S(),L=s.items.filter(o=>o.bench===s.bench);return[LabCore.terms(L[1])[0],LabCore.terms(L[5])[0]]});await drag(...await cvp(...T[0]),...await cvp(...T[1]));b=await st();ok('khoa: khong noi day',b.w===a.w,b);ok('khong bao su co oan',!await p.isVisible('.lf-alarm'));
// dieu khien
await E(()=>{const s=BENCH.S();s.sel=s.items.find(o=>o.t==='voltmeter'&&o.bench===s.bench).id;BENCH.change()});await p.waitForTimeout(150);
const v0=await E(()=>JSON.stringify(LabCore.byId(BENCH.S().sel).p));const G=p.locator('#bdProps .gx-g,#bdProps .gx-s').first();const seg=await G.evaluate(e=>e.className);
if(/gx-g/.test(seg))await p.click('#bdProps .gx-g [aria-checked=false]');else{await G.click();ok('danh sach mo',await p.isVisible('.gx-pop'));await p.screenshot({path:S+'g1.png'});await p.click('.gx-pop [aria-selected=false]')}
ok('doi thang do',v0!==await E(()=>JSON.stringify(LabCore.byId(BENCH.S().sel).p)));
await E(()=>{const s=BENCH.S();s.sel=s.items.find(o=>o.t==='dcsrc'&&o.bench===s.bench).id;BENCH.change()});await p.waitForTimeout(150);
const u=()=>E(()=>document.querySelector('#bdProps output').textContent);const u0=await u();await p.click('#bdProps .gx-b >> nth=1');const u1=await u();ok('nut + tang mot buoc',u0!==u1,[u0,u1]);
const R=await p.locator('#bdProps input[type=range]').boundingBox();await p.mouse.click(R.x+R.width*.8,R.y+R.height/2);ok('thanh truot',await u()!==u1);await p.waitForTimeout(200);await p.screenshot({path:S+'g2.png'});
// lat mat sau ben phai
await p.click('#bdProps [data-gi]');await p.waitForTimeout(700);ok('lat mat sau',/Mục đích/.test(await p.textContent('#bdProps'))&&/Thông số/.test(await p.textContent('#bdProps')));await p.screenshot({path:S+'g3.png'});await p.click('#bdProps [data-gb]');await p.waitForTimeout(700);ok('quay lai',await p.isVisible('#bdProps .gp-s'));
const g=await p.locator('.gp-s').boundingBox();const t0=await E(()=>document.querySelector('.gp .g3').style.cssText);await drag(g.x+30,g.y+40,g.x+100,g.y+20);ok('keo xoay hinh',t0!==await E(()=>document.querySelector('.gp .g3').style.cssText));
// lap them
await p.click('#gcMore');await p.waitForTimeout(200);ok('mo lap them',!(await st()).lock&&!await p.isVisible('#gcMore'));await drag(...await cat('battery'),...await cvp(150,300));b=await st();ok('them duoc thiet bi',b.n===a.n+1,b);ok('xoa duoc',await p.isVisible('#bdProps [data-act=del]'));await p.click('#bdProps [data-act=del]');ok('da xoa',(await st()).n===a.n);
await E(()=>{const s=BENCH.S();s.selW=s.wires.find(w=>w.bench===s.bench).id;s.sel=null;BENCH.change()});await p.keyboard.press('Delete');ok('xoa day duoc',(await st()).w===a.w-1);
await p.click('#gcRedo');await p.click('#gcRedo');await p.waitForTimeout(300);b=await st();ok('ve bai goc',b.lock&&b.n===a.n&&b.w===a.w,b);
// thoat, tu lap
await p.click('#gcExit');ok('thoat ve danh muc',await p.isVisible('.gc-cd'));const ex=await E(()=>innerWidth);
await p.click('#gcSelf');await p.waitForTimeout(200);ok('tu lap: ban trong ngay',await p.isVisible('#gcEmpty')&&await p.isVisible('#gcPk')&&!await p.isVisible('.gc-cd'));
const xb=await p.locator('#gcExit').boundingBox();const hb=await p.locator('#v-thi-nghiem .vhead').boundingBox();ok('nut Thoat sat goc phai',hb.x+hb.width-xb.x-xb.width<24);
const pick=async(id,t)=>{await p.click('#'+id+' + .gx-s');await p.click('.gx-pop .gc-op:has-text("'+t+'")');await p.waitForTimeout(250)};
await pick('gcPm','Hóa học');ok('chua chon chu de thi van trong',await p.isVisible('#gcEmpty'));await pick('gcPb','Phản ứng vô cơ');b=await st();ok('mo kho hoa hoc, ban trong',b.n===0&&await p.isVisible('#bdCat .bitem'),b);
ok('module Thiet bi khong lan hoa chat',await E(()=>[...document.querySelectorAll('#bdCat .bitem')].every(x=>LabCore.T(x.dataset.t).kind!=='subst')));
await p.mouse.click(...await cat('tube'));await p.click('#bdLeft [data-k=hc]');ok('module Hoa chat',await E(()=>{const L=[...document.querySelectorAll('#bdCat .bitem')];return L.length===54&&L.every(x=>LabCore.T(x.dataset.t).kind==='subst')}));
await p.mouse.click(...await cat('HCl'));ok('cho hoa chat vao ong',await E(()=>Object.keys(BENCH.S().items.find(o=>o.t==='tube'&&o.bench==='pu').c).some(k=>k==='HCl'||/H/.test(k))));
await pick('gcPm','Vật lí');await pick('gcPb','Thấu kính');await p.click('#bdLeft [data-k=hc]');ok('bao Khong co hoa chat',/^Không có hóa chất$/.test((await p.textContent('#bdCat')).trim()));
await pick('gcPm','Hóa học');await pick('gcPb','Phản ứng vô cơ');ok('quay lai chu de cu van con ong nghiem',(await st()).n===1);
await p.reload();await p.waitForTimeout(1500);await p.click('#gcBack');await p.waitForTimeout(300);ok('tai lai: van la tu lap, con thiet bi',(await st()).n===1&&await p.isVisible('#gcPk'));
// STEM
await E(()=>{location.hash='#stem'});await p.waitForTimeout(900);ok('STEM: tab cu, o chon cu',await E(()=>!document.querySelector('.gx-s,.gx-g,.gk')&&!document.querySelector('#bdLeft [data-k=lib]').hidden&&document.querySelector('#bdLeft [data-k=hc]').hidden&&!KHO.lock())&&!await p.isVisible('#gcPk')&&!await p.isVisible('#gcRedo'));await p.screenshot({path:S+'g4.png'});
await E(()=>LabShell.setLeft('cat'));const k0=await st();await E(()=>{const t=document.querySelector('#bdCat .bitem').dataset.t;LabCore.drop(t,null,null,true)});ok('STEM: van them thiet bi duoc',(await st()).n===k0.n+1);
const lk=await E(async()=>{for(const l of BENCH.def('stem').templates){LabShell.openTpl('stem','tpl',l[0]);await new Promise(k=>setTimeout(k,30));if([...document.querySelectorAll('#stemLinks button')].some(x=>/Thí nghiệm ảo/.test(x.textContent)))break}const b=[...document.querySelectorAll('#stemLinks button')].find(x=>/Thí nghiệm ảo/.test(x.textContent));if(b)b.click();return !!b});ok('co lien ket STEM',lk);if(lk){await p.waitForTimeout(900);ok('STEM sang bai Thi nghiem ao: bi khoa, mo thang bai',await E(()=>curView==='thi-nghiem'&&KHO.lock()&&!GDC.picking))}
ok('so loi trong',await E(()=>['labcore','gdc','duyet','ly','hoa','sinh','stem'].every(m=>!PHS.errors(m).length)));await p.close()};
const B=async()=>{const p=await page(1366,768);const r=await p.evaluate(async()=>{const E=[];for(const x of GDC_L){GDC.open(x[1]);await new Promise(k=>setTimeout(k,15));if(!KHO.lock())E.push('khong khoa '+x[1]);if(document.documentElement.scrollWidth>innerWidth)E.push('tran '+x[1]);const s=BENCH.S();for(const o of s.items.filter(o=>o.bench===s.bench)){s.sel=o.id;BENCH.change(true);await 0;if(!document.querySelector('.gp'))E.push('thieu dau '+x[1]+o.t);const c=document.querySelector('#bdProps');if(c.scrollWidth>c.clientWidth+1)E.push('tran khung '+x[1]+' '+o.t);if(c.querySelector('select:not([data-gx])'))E.push('chua doi '+o.t)}if([...document.querySelectorAll('#bdOut select')].some(q=>!q.dataset.gx))E.push('bdOut '+x[1])}
let n=0,miss=[];for(const m of ['ly','hoa','sinh'])for(const b in GDC_T[m]){GDC.self(m,b);for(const k of ['cat','hc']){GDC.left(k);document.querySelectorAll('#bdCat .bitem').forEach(q=>{n++;if(k==='cat'&&!(GDC_MD[m]||{})[q.dataset.t])miss.push(q.dataset.t)})}}return{E:[...new Set(E)],n,miss}});ok('131 bai khoa, dieu khien doi het, khong tran',!r.E.length,r.E.slice(0,12));ok('moi thiet bi co muc dich',!r.miss.length,r.miss);console.log('  so the:',r.n);await p.close()};
const M=async()=>{const m=await page(390,844);await m.evaluate(()=>GDC.self());await m.waitForTimeout(300);await m.screenshot({path:S+'m1.png'});await m.evaluate(()=>DUYET.run(9));await m.waitForTimeout(700);ok('dien thoai khong tran',await m.evaluate(()=>document.documentElement.scrollWidth)===390);await m.evaluate(()=>document.querySelector('#bdProps').scrollIntoView({block:'center'}));await m.waitForTimeout(300);await m.screenshot({path:S+'m2.png'});await m.evaluate(()=>DUYET.run(4));await m.waitForTimeout(900);await m.evaluate(()=>document.querySelector('.bcatbox').scrollIntoView({block:'center'}));await m.waitForTimeout(300);await m.screenshot({path:S+'m3.png'});await m.close()};
await Promise.all([A,B,M].map(f=>f().catch(e=>{bad++;console.log('  LOI',e.message.slice(0,300))})));console.log('so loi:',bad)});
