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
        await pg.click('#labTabs [data-lt=tu]'); await pg.wait_for_timeout(500)
        subj=sys.argv[1] if len(sys.argv)>1 else 'ly,hoa,sinh,toan'
        for sj in subj.split(','):
            await pg.click(f'#bdSubj [data-k={sj}]'); await pg.wait_for_timeout(300)
            n=await pg.locator('#bdTpl option').count()
            for i in range(n-1):
                await pg.select_option('#bdTpl',str(i)); await pg.wait_for_timeout(500)
                name=await pg.evaluate(f"document.querySelector('#bdTpl').options[{i+1}].text")
                print(f'== {sj} [{name}]'); print('   ',(await pg.inner_text('#bdOut')).replace('\n',' | ')[:420])
                await pg.screenshot(path=f'b_{sj}_{i}.png',full_page=False)
        print('ERR',errs[:10]); await b.close()
asyncio.run(main())
