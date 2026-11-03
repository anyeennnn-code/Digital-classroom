import asyncio,os,sys
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
async def main():
    open(D+'/w.html','w',encoding='utf-8').write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+open(D+'/index.html',encoding='utf-8').read()+'</body></html>')
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1440,'height':950})
        errs=[]; pg.on('pageerror',lambda e:errs.append('PE:'+str(e))); pg.on('console',lambda m: errs.append('C:'+m.text[:300]) if m.type=='error' and 'net::' not in m.text else None)
        await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
        await pg.goto('file://'+D+'/w.html'); await pg.wait_for_timeout(500)
        await pg.click('#labTabs [data-lt=tu]'); await pg.wait_for_timeout(400)
        async def L(x,y):
            bb=await pg.locator('#bdCv').bounding_box(); return bb['x']+x/1000*bb['width'], bb['y']+y/600*bb['height']
        async def dragCat(t,x,y):
            el=pg.locator(f'#bdCat .bitem[data-t="{t}"]'); await el.scroll_into_view_if_needed(); bb=await el.bounding_box(); await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2); await pg.mouse.down()
            tx,ty=await L(x,y); await pg.mouse.move(tx,ty,steps=12); await pg.mouse.up(); await pg.wait_for_timeout(150)
        async def dragL(x0,y0,x1,y1):
            a=await L(x0,y0); c=await L(x1,y1); await pg.mouse.move(*a); await pg.mouse.down(); await pg.mouse.move(*c,steps=10); await pg.mouse.up(); await pg.wait_for_timeout(120)
        async def clickL(x,y):
            a=await L(x,y); await pg.mouse.click(*a); await pg.wait_for_timeout(150)
        # ---- Vật lý: lắp mạch từ đầu
        await pg.click('#bdSubj [data-k=ly]'); await pg.wait_for_timeout(200)
        await pg.click('#bdClear'); await pg.click('#bdClear'); await pg.wait_for_timeout(200)
        await dragCat('battery9',200,450); await dragCat('resistor',300,150); await dragCat('bulb',600,150); await dragCat('ammeter',800,300); await dragCat('switch',500,450)
        n=await pg.evaluate("BENCH.S().items.length"); print('items',n, await pg.evaluate("BENCH.S().items.map(o=>o.t+'@'+Math.round(o.x)+','+Math.round(o.y)).join(' ')"))
        T=await pg.evaluate("BENCH.S().items.map(o=>{const tp=BENCH.S(); return o.id})")
        terms=await pg.evaluate("""()=>{ const s=BENCH.S(); return s.items.map(o=>{ const D={battery9:[[-55,0],[55,0]],resistor:[[-55,0],[55,0]],bulb:[[-50,0],[50,0]],ammeter:[[-50,0],[50,0]],switch:[[-50,0],[50,0]]}[o.t]; return D.map(p=>[o.x+p[0],o.y+p[1]]); }); }""")
        bt,rs,bl,am,sw=terms
        await dragL(*bt[1],*rs[0]); await dragL(*rs[1],*bl[0]); await dragL(*bl[1],*am[0]); await dragL(*am[1],*sw[1]); await dragL(*sw[0],*bt[0])
        print('wires',await pg.evaluate("BENCH.S().wires.length")); print('OUT1',(await pg.inner_text('#bdOut')).replace('\n',' | ')[:300])
        await clickL(500,450); print('OUT2 after switch',(await pg.inner_text('#bdOut')).replace('\n',' | ')[:300])
        await clickL(300,150); await pg.select_option('#bp_R','20'); await pg.wait_for_timeout(200); print('OUT3 R=20',(await pg.inner_text('#bdOut')).replace('\n',' | ')[:300])
        await pg.screenshot(path='bi_ly.png')
        # ---- Hóa học
        await pg.click('#bdSubj [data-k=hoa]'); await pg.click('#bdClear'); await pg.click('#bdClear'); await pg.wait_for_timeout(200)
        await dragCat('tube',300,330); await dragCat('HCl',300,330); await dragCat('Zn',300,330); await pg.wait_for_timeout(300)
        print('CHEM log:',(await pg.inner_text('#bdOut')).replace('\n',' | ')[:400])
        await dragCat('splint',300,300); print('splint:',(await pg.inner_text('.blog li')))
        await dragCat('tube',500,330); await dragCat('CuSO4',500,330); await dragCat('NaOH',500,330); await dragCat('lamp',700,520); await pg.wait_for_timeout(200)
        await dragL(500,330,700,400); await pg.wait_for_timeout(2500); print('heat:',(await pg.inner_text('#bdOut')).replace('\n',' | ')[:500])
        await dragCat('HCl',100,100); print('noTarget toast:', await pg.inner_text('#toast'))
        await pg.screenshot(path='bi_hoa.png')
        # ---- Sinh học
        await pg.click('#bdSubj [data-k=sinh]'); await pg.select_option('#bdTpl','0'); await pg.wait_for_timeout(400)
        await dragCat('s10',290,325); await pg.wait_for_timeout(300); print('BIO:', await pg.inner_text('#bioMsg'))
        await pg.select_option('#bdTpl','2'); await pg.wait_for_timeout(300); await pg.click('#bioP10'); await pg.wait_for_timeout(200)
        print('BIO enz:',(await pg.inner_text('#bdOut')).replace('\n',' | ')[:400])
        for x in (200,500,800): await dragCat('lugol',x,420)
        print('BIO lugol:',(await pg.inner_text('#bdOut')).replace('\n',' | ')[:500])
        await pg.screenshot(path='bi_sinh.png')
        await pg.select_option('#bdTpl','4'); await pg.wait_for_timeout(300); await pg.click('#bioRec'); await dragL(380,380,200,380); await pg.click('#bioRec'); print('BIO photo:',(await pg.inner_text('#bdOut')).replace('\n',' | ')[:300])
        # ---- Toán
        await pg.click('#bdSubj [data-k=toan]'); await pg.select_option('#bdTpl','0'); await pg.wait_for_timeout(300)
        await pg.click('[data-run="10000"]'); await pg.wait_for_timeout(300); print('MATH:',(await pg.inner_text('#bdOut .kv')).replace('\n',' '))
        await pg.screenshot(path='bi_toan.png')
        await pg.set_viewport_size({'width':400,'height':860}); await pg.wait_for_timeout(300); print('mobile sw',await pg.evaluate('document.documentElement.scrollWidth')); await pg.screenshot(path='bi_m.png',full_page=True)
        print('ERR',errs[:10]); await b.close()
asyncio.run(main())
