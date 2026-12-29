import asyncio,os,sys
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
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
        for v,t,g in opts:
            if only and only not in g: continue
            await pg.evaluate(f'BENCH.loadTpl({v})'); await pg.wait_for_timeout(700)
            print(f'== [{g}] {t}'); print('   ',(await pg.inner_text('#bdOut')).replace('\n',' | ')[:600])
            if 'pin' in t.lower() or 'I – U' in t:
                # đổi thông số và ghi số đo
                for k in range(4):
                    await pg.evaluate(f"""()=>{{ const s=BENCH.S(); s.items.forEach(o=>{{ if(o.t==='rheo') o.p.pos=0.15+{k}*0.25; if(o.t==='dcsrc') o.p.E=[0.5,2,4,6][{k}]; }}); BENCH.change(); }}""")
                    await pg.click('#msRec'); await pg.wait_for_timeout(120)
                print('   FIT:',await pg.inner_text('#msFit'))
            await pg.screenshot(path=f'p_{v}.png')
        print('ERR',errs[:10]); await b.close()
asyncio.run(main())
