import asyncio,os
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
JS=r"""
async (steps)=>{ const out=[]; const s=BENCH.S(), d=BENCH.def('hoa');
 for(const st of steps){ if(st[0]==='tpl'){ const i=d.templates.findIndex(t=>t[0].indexOf(st[1])>=0); BENCH.loadTpl(i); continue; }
   const S=BENCH.S(); if(st[0]==='drop'){ const o=S.items.filter(x=>x.bench===S.bench&&d.T[x.t].accepts)[st[1]]; const m=d.drop(S,st[2],o); if(m) BENCH.note(m); BENCH.change(); }
   if(st[0]==='lamp'){ S.items.filter(x=>x.t==='lamp'&&x.bench===S.bench).forEach(l=>{ l.p.lit=true; }); const tb=S.items.find(x=>x.bench===S.bench&&x.t==='tube'); const l=S.items.find(x=>x.t==='lamp'&&x.bench===S.bench); if(tb&&l){ tb.x=l.x; tb.y=l.y-35-85-20; } BENCH.change(); }
   if(st[0]==='wait') await new Promise(r=>setTimeout(r,st[1]));
   if(st[0]==='click'){ const b=document.querySelector('#bdOut '+st[1]); if(b) b.click(); else out.push('noclick '+st[1]); }
   if(st[0]==='log'){ out.push(S.log.slice(0,st[1]||3).map(l=>l.m.split('|')[0]).join(' / ')); }
   if(st[0]==='out'){ out.push(document.querySelector('#bdOut').innerText.replace(/\n/g,' | ').slice(0,st[1]||300)); } }
 return out; }
"""
TESTS=[
 [['tpl','oxi hóa của các halogen'],['drop',0,'Cl2w'],['drop',1,'Cl2w'],['drop',2,'Br2w'],['log',3]],
 [['tpl','Phân biệt ion'],['drop',0,'AgNO3'],['drop',1,'AgNO3'],['drop',2,'AgNO3'],['drop',3,'AgNO3'],['log',4]],
 [['tpl','Phức chất'],['drop',0,'NH3'],['log',1],['drop',0,'NH3'],['drop',0,'NH3'],['log',1],['drop',1,'KSCN'],['log',1]],
 [['tpl','háo nước'],['drop',0,'H2SO4d'],['log',2]],
 [['tpl','Kim loại kiềm'],['drop',0,'Li'],['drop',1,'Na'],['drop',2,'Kk'],['log',3]],
 [['tpl','Lưu huỳnh tác dụng'],['lamp'],['wait',1500],['log',2]],
 [['tpl','phèn chua'],['drop',0,'alum'],['log',1]],
 [['tpl','Ethylene'],['drop',0,'C2H4'],['drop',1,'C2H4'],['drop',2,'Hex'],['drop',3,'C2H2'],['log',4]],
 [['tpl','Glycerol'],['drop',0,'Gly'],['drop',1,'EtOH'],['log',2]],
 [['tpl','tráng bạc'],['drop',0,'CH3CHO'],['lamp'],['wait',1500],['log',2]],
 [['tpl','iodoform'],['drop',0,'I2'],['drop',0,'I2'],['log',1]],
 [['tpl','ethyl acetate'],['drop',0,'H2SO4d'],['lamp'],['wait',1500],['log',2]],
 [['tpl','Phenol'],['drop',0,'Br2w'],['drop',1,'NaOH'],['log',2]],
 [['tpl','Xà phòng'],['lamp'],['wait',1500],['log',1]],
 [['tpl','Glucose và saccharose'],['drop',0,'Glu'],['drop',1,'Sac'],['log',2]],
 [['tpl','Protein'],['drop',0,'NaOH'],['drop',0,'CuSO4'],['drop',1,'HNO3d'],['drop',2,'HCl'],['log',4]],
 [['tpl','methylamine'],['drop',0,'FeCl3'],['drop',1,'Br2w'],['log',2]],
 [['tpl','Chuẩn độ dung dịch HCl'],['click','#tiAuto'],['wait',4000],['click','#tiAuto'],['out',260]],
 [['tpl','Fe²⁺'],['click','#tiAuto'],['wait',4000],['out',200]],
 [['tpl','Yếu tố ảnh hưởng'],['click','#rtGo'],['wait',6000],['out',200]],
 [['tpl','Nhiệt của phản ứng'],['click','#clGo'],['wait',9000],['out',300]],
 [['tpl','Điện phân'],['click','#elOn'],['wait',3000],['out',300]],
 [['tpl','Chưng cất'],['click','#dsOn'],['wait',9000],['out',260]],
]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1440,'height':950})
        errs=[]; pg.on('pageerror',lambda e:errs.append('PE:'+str(e)))
        await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
        await pg.goto('file://'+D+'/w_cu.html'); await pg.wait_for_timeout(400)
        await pg.evaluate("location.hash='thi-nghiem'"); await pg.wait_for_timeout(300)
        await pg.click('#bdSubj [data-k=hoa]'); await pg.wait_for_timeout(300)
        for t in TESTS:
            r=await pg.evaluate(JS,t); print('##',t[0][1]); [print('   ',x) for x in r]
        print('ERR',errs[:5]); await b.close()
asyncio.run(main())
