import _pwk
import asyncio,os,sys
from playwright.async_api import async_playwright
D=os.path.abspath('dist'); lv=sys.argv[1] if len(sys.argv)>1 else 'thcs'; only=sys.argv[2] if len(sys.argv)>2 else ''
ACT={'kpGo':2500,'ioGo':6000,'rbGo':int(os.environ.get('RBW','6000')),'cuGo':0}
async def main():
    async with async_playwright() as p:
        b=await _pwk.launch(p); pg=await b.new_page(viewport={'width':1440,'height':950})
        errs=[]; pg.on('pageerror',lambda e:errs.append('PE:'+str(e))); pg.on('console',lambda m: errs.append('C:'+m.text[:300]) if m.type=='error' and 'net::' not in m.text else None)
        await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
        await pg.goto('file://'+D+'/w_cu.html'); await pg.wait_for_timeout(400)
        await pg.evaluate(f"localStorage.setItem('phs.stem.lv',JSON.stringify('{lv}'));localStorage.setItem('phs.stem.tab',JSON.stringify('shop'))")
        await pg.evaluate("location.hash='stem'"); await pg.wait_for_timeout(500)
        names=await pg.evaluate("BENCH.def('stem').templates.map((t,i)=>[i,t[0],t[2]])")
        print(len(names),'templates')
        for i,n,g in names:
            if only and only not in n and only!=g: continue
            await pg.evaluate(f'BENCH.loadTpl({i})'); await pg.wait_for_timeout(300)
            for bid,w in ACT.items():
                el=await pg.query_selector('#bdOut #'+bid)
                if el: await el.click(); await pg.wait_for_timeout(w)
            for sel in ['[data-cal]','[data-ai]','[data-arm]']:
                el=await pg.query_selector('#bdOut '+sel)
                if el: await el.click(); await pg.wait_for_timeout(1800)
            t=(await pg.inner_text('#bdOut')).replace('\n',' | ')
            print('==',g,n); print('   ',t[:600])
            el=await pg.query_selector('#bdCv'); await el.screenshot(path=f'st_{lv}_{i}.png')
        print('ERR',errs[:10]); await b.close()
asyncio.run(main())
