import asyncio,os,sys
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
async def main():
    open(D+'/w.html','w',encoding='utf-8').write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+open(D+'/index.html',encoding='utf-8').read()+'</body></html>')
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1360,'height':900})
        errs=[]; pg.on('pageerror',lambda e:errs.append('PE:'+str(e))); pg.on('console',lambda m: errs.append('C:'+m.text[:200]) if m.type=='error' and 'net::' not in m.text else None)
        await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
        await pg.goto('file://'+D+'/w.html'); await pg.wait_for_timeout(600)
        steps=sys.argv[1] if len(sys.argv)>1 else 'home,lab'
        for st in steps.split(','):
            if st=='home':
                await pg.screenshot(path='s_home.png',full_page=True)
            if st=='lab':
                await pg.evaluate("location.hash='thi-nghiem'"); await pg.wait_for_timeout(400); await pg.click('#labTabs [data-lt=mau]'); await pg.wait_for_timeout(300)
                for s in ['ly','hoa','sinh','toan']:
                    await pg.click(f'#labSubj [data-k={s}]'); await pg.wait_for_timeout(300)
                    n=await pg.locator('#labSims [data-sim]').count()
                    for i in range(n):
                        await pg.locator('#labSims [data-sim]').nth(i).click(); await pg.wait_for_timeout(300)
                        k=await pg.locator('#labSims [data-sim]').nth(i).get_attribute('data-sim')
                        root=f'#labBody>[data-sb="{k}"]'
                        # actions
                        acts={'pend':['#pRun'],'proj':['#jGo'],'titr':['[data-dv="5"]','[data-dv="5"]','[data-dv="1"]'],'mend':['#mMode [data-k="2"]','[data-n="1000"]'],'prob':['[data-k="1000"]'],'pi':['[data-m="10000"]'],'pop':['#qMode [data-k="lv"]'],'bal':[]}
                        for a in acts.get(k,[]):
                            await pg.click(root+' '+a); await pg.wait_for_timeout(200)
                        if k in('pend','proj'): await pg.wait_for_timeout(2600)
                        if k=='pend': await pg.click(root+' #pRec')
                        await pg.screenshot(path=f's_lab_{k}.png',full_page=True)
                        if k=='bal':
                            for ex in await pg.locator(root+' [data-ex]').all():
                                await ex.click(); await pg.wait_for_timeout(80); t=(await pg.inner_text(root+' #bOut')).split('\n'); print('BAL',t[1][:90] if len(t)>1 else t)
                        if k=='mend': print('MEND',(await pg.inner_text(root+' #mRat')).replace('\n',' | '), (await pg.inner_text(root+' #mChi'))[:160])
                        if k=='titr': print('TITR',(await pg.inner_text(root+' .kv')).replace('\n',' '))
                        if k=='pend': print('PEND',(await pg.inner_text(root+' .kv')).replace('\n',' '), (await pg.inner_text(root+' #pTb')).replace('\n',' '))
                        if k=='pi': print('PI',(await pg.inner_text(root+' .kv')).replace('\n',' '))
            if st=='toan':
                await pg.evaluate("location.hash='thi-nghiem'"); await pg.click('#labSubj [data-k=ly]'); await pg.click('#labSims [data-sim=proj]'); await pg.wait_for_timeout(200)
                await pg.click('#labBody>[data-sb=proj] #jTP'); await pg.wait_for_timeout(2500)
                fr=pg.frame_locator('#tpFrame'); print('TP rows:',[await x.input_value() for x in await fr.locator('#flist input[type=text]').all()])
                await pg.screenshot(path='s_toan.png')
            if st.startswith('#'):
                await pg.evaluate(f"location.hash='{st[1:]}'"); await pg.wait_for_timeout(700); await pg.screenshot(path=f's_{st[1:]}.png',full_page=True)
        await pg.set_viewport_size({'width':400,'height':860}); await pg.wait_for_timeout(300); await pg.screenshot(path='s_mobile.png',full_page=False)
        sw=await pg.evaluate('document.documentElement.scrollWidth'); print('mobile scrollWidth',sw)
        print('ERR',errs[:10]); await b.close()
asyncio.run(main())
