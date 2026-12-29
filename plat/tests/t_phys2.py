import asyncio,os,sys
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
ACT={
 'cổng quang điện':[("#coGo",4500)],
 'Newton':[("#coGo",4500),("#coRec",300)],
 'Va chạm':[("#coGo",4000)],
 'rơi tự do':[("#frGo",3500)],
 'Con lắc':[("[data-oscgo]",2500)],
 'ống cộng hưởng':[("#tbRec",200)],
 'nhiệt dung riêng của nước':[("#nhOn",300),("#nhRec",3000),("#nhRec",300)],
 'nóng chảy':[("#nhOn",300),("#nhRec",4000),("#nhRec",300)],
 'hóa hơi':[("#nhOn",300),("[data-k='100']",3000),("#nhRec",3000),("#nhRec",300)],
 'kim loại':[("#nhBlk",300),("[data-k='100']",4000)],
 'Boyle':[("#gsRec",200)],
 'Planck':[("#pcRec",200),("#pcSw",300)],
 'chu kì bán rã':[("#gmGo",11000)],
 'đâm xuyên':[("#gmGo",11000)],
 'Mô hình phân rã':[("#dcGo",5000)],
 'cuộn dây':[("",3000)],
}
async def main():
    open(D+'/w_cu.html','w',encoding='utf-8').write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><script>window.PHS_FLAGS={giao_dien_moi:false};</script>'+open(D+'/index.html',encoding='utf-8').read()+'</body></html>')
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1440,'height':950})
        errs=[]; pg.on('pageerror',lambda e:errs.append('PE:'+str(e))); pg.on('console',lambda m: errs.append('C:'+m.text[:300]) if m.type=='error' and 'net::' not in m.text else None)
        await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
        await pg.goto('file://'+D+'/w_cu.html'); await pg.wait_for_timeout(500)
        await pg.evaluate("location.hash='thi-nghiem'"); await pg.wait_for_timeout(200)
        await pg.click('#bdSubj [data-k=ly]'); await pg.wait_for_timeout(300)
        only=sys.argv[1] if len(sys.argv)>1 else ''
        opts=await pg.evaluate("(()=>{ const d=PHYS.D; return d.templates.map((t,i)=>[i,t[0],(d.benches.find(b=>b[0]===t[2])||[0,''])[1]]); })()")
        print('GROUPS',sorted(set(g for _,_,g in opts)))
        for v,t,g in opts:
            if only and only not in g: continue
            await pg.evaluate(f'BENCH.loadTpl({v})'); await pg.wait_for_timeout(600)
            for k,acts in ACT.items():
                if k in t:
                    for sel,w in acts:
                        if sel:
                            try: await pg.click('#bdOut '+sel if not sel.startswith('[data-k') else '#bdOut '+sel,timeout=2000)
                            except Exception as e: print('   !click',sel,str(e)[:80])
                        await pg.wait_for_timeout(w)
            print(f'== [{g}] {t}'); print('   ',(await pg.inner_text('#bdOut')).replace('\n',' | ')[:900])
            await pg.screenshot(path=f'q_{v}.png')
        print('ERR',errs[:10]); await b.close()
asyncio.run(main())
