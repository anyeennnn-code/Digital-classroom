import _pwk
import asyncio,os,sys
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
subj=sys.argv[1]; only=sys.argv[2] if len(sys.argv)>2 else ''
async def main():
    async with async_playwright() as p:
        b=await _pwk.launch(p); pg=await b.new_page(viewport={'width':1440,'height':950})
        errs=[]; pg.on('pageerror',lambda e:errs.append('PE:'+str(e))); pg.on('console',lambda m: errs.append('C:'+m.text[:300]) if m.type=='error' and 'net::' not in m.text else None)
        await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
        await pg.goto('file://'+D+'/w_cu.html'); await pg.wait_for_timeout(400)
        if subj=='toan':  # từ phiên bản 79 bàn Toán nằm ở phân hệ Mô phỏng
            await pg.evaluate("location.hash='mo-phong'"); await pg.wait_for_timeout(500)
            await pg.click('#mpSubj [data-k=toan]'); await pg.wait_for_timeout(400)
        else:
            await pg.evaluate("location.hash='thi-nghiem'"); await pg.wait_for_timeout(300)
            await pg.click(f'#bdSubj [data-k={subj}]'); await pg.wait_for_timeout(300)
        opts=await pg.evaluate(f"(()=>{{ const d=BENCH.def('{subj}'); return d.templates.map((t,i)=>[i,t[0],((d.benches||[]).find(b=>b[0]===t[2])||[0,''])[1]]); }})()")
        print('BENCHES',await pg.evaluate(f"BENCH.def('{subj}').benches.map(b=>b[1]).join(' | ')"))
        for v,t,g in opts:
            if only and only not in g and only not in t: continue
            await pg.evaluate(f'BENCH.loadTpl({v})'); await pg.wait_for_timeout(450)
            print(f'== [{g}] {t}'); print('   ',(await pg.inner_text('#bdOut')).replace('\n',' | ')[:500])
            el=await pg.query_selector('#bdCv'); await pg.evaluate("window.scrollTo(0,0)"); await el.screenshot(path=f's_{subj}_{v}.png')
        print('ERR',errs[:10]); await b.close()
asyncio.run(main())
