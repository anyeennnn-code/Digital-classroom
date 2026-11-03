import asyncio,os,sys
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
async def main():
    open(D+'/w.html','w',encoding='utf-8').write('<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+open(D+'/index.html',encoding='utf-8').read()+'</body></html>')
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1360,'height':900})
        errs=[]; pg.on('pageerror',lambda e:errs.append('PE:'+str(e))); pg.on('console',lambda m: errs.append('C:'+m.text[:200]) if m.type=='error' and 'net::' not in m.text else None)
        await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
        await pg.goto('file://'+D+'/w.html'); await pg.wait_for_timeout(500)
        go=lambda h: pg.evaluate(f"location.hash='{h}'")
        # STEM
        await go('stem'); await pg.wait_for_timeout(500); await pg.click('#stemTab [data-k=proj]'); await pg.wait_for_timeout(300)
        for k in ['box','rocket','fruit']:
            await pg.click(f'#stemPick [data-pj={k}]'); await pg.wait_for_timeout(300)
            root=f'#stemBody>[data-pb={k}]'
            await pg.click(root+' [data-sample]'); await pg.click(root+' [data-st="0"]'); await pg.wait_for_timeout(300)
            print('STEM',k,(await pg.inner_text(root+' .kv')).replace('\n',' '),'|',await pg.inner_text(root+' [data-tbn]'))
            await pg.screenshot(path=f's_stem_{k}.png',full_page=True)
        # VIDEO
        await go('video'); await pg.wait_for_timeout(400)
        for i in range(3):
            await pg.click(f'#lsList [data-l="{i}"]'); await pg.wait_for_timeout(300)
            for s in range(6):
                await pg.click('#lsNext'); await pg.wait_for_timeout(120)
            await pg.screenshot(path=f's_vid{i}.png',clip=await (await pg.query_selector('.player')).bounding_box())
        await pg.click('#lsList [data-l="0"]'); await pg.wait_for_timeout(5500)
        await pg.screenshot(path='s_video.png',full_page=True)
        await pg.click('#vaBox summary'); await pg.fill('#vaT','Định lí Viète'); await pg.fill('#vaU','https://www.youtube.com/watch?v=abc'); await pg.click('#vaGo'); await pg.wait_for_timeout(300)
        print('VID lib:',(await pg.inner_text('#vdList')).replace('\n',' | ')[:200], await pg.inner_text('#vdMode'))
        # CALC
        await go('may-tinh'); await pg.wait_for_timeout(400)
        print('CALC lcd0:',(await pg.inner_text('#lcdIn')),'|',await pg.inner_text('#lcdNat'))
        async def keys(seq):
            for k in seq: await pg.click(f'#calcBody [data-in="{k}"]')
        await keys(['#eq']); print('CALC r1:',await pg.inner_text('#lcdOut'))
        await keys(['#sd']); print('CALC sd:',await pg.inner_text('#lcdOut'))
        await keys(['#ac','1','/','3','+','1','/','4','#eq']); print('CALC 1/3+1/4:',await pg.inner_text('#lcdOut'))
        await keys(['*','2','#eq']); print('CALC Ans*2:',await pg.inner_text('#lcdOut'))
        await keys(['#ac','sin(','3','0',')','#eq']); print('CALC sin30:',await pg.inner_text('#lcdOut'))
        await keys(['#sto','A']); await keys(['#ac','A','*','4','#eq']); print('CALC A*4:',await pg.inner_text('#lcdOut'))
        await pg.click('#calcBody'); await pg.keyboard.type('2^10'); await pg.keyboard.press('Enter'); print('CALC kb:',await pg.inner_text('#lcdOut'))
        await keys(['#ac','sqrt(','#eq']); print('CALC err:',await pg.inner_text('#lcdOut'))
        await pg.screenshot(path='s_calc.png',full_page=True)
        for m in ['table','stat','eqn']:
            await pg.click(f'#cMode [data-k={m}]'); await pg.wait_for_timeout(300); print('MODE',m,(await pg.inner_text('#cOut')).replace('\n',' ')[:260])
        for k in ['p3','s2','s3']:
            await pg.select_option('#eqK',k); await pg.wait_for_timeout(200); print('EQN',k,(await pg.inner_text('#cOut')).replace('\n',' ')[:200])
        await pg.select_option('#eqK','p2'); await pg.fill('#ec','7'); await pg.press('#ec','Tab'); await pg.wait_for_timeout(200); print('EQN p2 c=7',(await pg.inner_text('#cOut')).replace('\n',' ')[:200])
        await pg.screenshot(path='s_calc2.png',full_page=True)
        # AI
        await go('ai'); await pg.wait_for_timeout(600); await pg.click('#aiGo'); await pg.wait_for_timeout(200); print('AI:',(await pg.inner_text('#aiOut'))[:120],'|',await pg.inner_text('#aiState'))
        await pg.screenshot(path='s_ai.png',full_page=True)
        # PHIEU
        await go('phieu'); await pg.wait_for_timeout(500)
        await pg.click('[data-q="mc0"] .opt >> nth=0'); await pg.click('[data-q="mc1"] .opt >> nth=2'); 
        await pg.click('[name="tf0_0"][value="1"]'); await pg.click('[name="tf0_1"][value="1"]')
        await pg.fill('#sa0','4'); await pg.fill('#sa1','21,0')
        await pg.click('#shSubmit'); await pg.wait_for_timeout(100); print('PH msg:',await pg.inner_text('#shMsg'))
        await pg.click('#shSubmit'); await pg.wait_for_timeout(300); print('PH score:',(await pg.inner_text('#shScore')).replace('\n',' '))
        await pg.screenshot(path='s_phieu.png',full_page=True)
        await pg.click('[data-q="mc1"] [data-why]'); await pg.wait_for_timeout(800); print('WHY ->',await pg.evaluate('location.hash'),(await pg.input_value('#aiDe'))[:80])
        for v in ['stem','video','may-tinh','ai','phieu','thi-nghiem']:
            await go(v); await pg.wait_for_timeout(400)
            await pg.set_viewport_size({'width':400,'height':860}); await pg.wait_for_timeout(300)
            sw=await pg.evaluate('document.documentElement.scrollWidth'); 
            if sw>400:
                bad=await pg.evaluate('''()=>{const r=[];document.querySelectorAll('#v-'+location.hash.slice(1)+' *').forEach(e=>{const b=e.getBoundingClientRect(); if(b.right>401&&b.width>0) r.push(e.tagName+'.'+e.className+'#'+e.id+' '+Math.round(b.right))}); return r.slice(0,6)}''')
                print('OVERFLOW',v,sw,bad)
            await pg.screenshot(path=f's_m_{v}.png'); await pg.set_viewport_size({'width':1360,'height':900})
        print('ERR',errs[:10]); await b.close()
asyncio.run(main())
