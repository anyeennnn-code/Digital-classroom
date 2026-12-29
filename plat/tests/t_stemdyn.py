import asyncio,os,sys
from playwright.async_api import async_playwright
D=os.path.abspath('dist')
CASES0=[('thcs','Vườn rau tưới',"s.x.spd_iot=1",'#ioGo',26000),('thcs','Nhà thông minh',"s.x.spd_iot=1",'#ioGo',26000),('thcs','Phòng học',"s.x.spd_iot=1;const m=s.items.find(o=>o.t==='mcu'),co=s.items.find(o=>o.t==='iCO2'),dr=s.items.find(o=>o.t==='door');if(window.MODE==='door') m.p.rules.push({s:co.id,op:'>',v:'1000',h:'200',a:dr.id})",'#ioGo',26000),('thpt','Trạm quan trắc',"s.x.spd_iot=1",'#ioGo',26000),
 ('thpt','Tủ ấp trứng',"s.x.spd_kp=60;s.items.find(o=>o.t==='incub').p.mode=(window.MODE||'onoff')",'#kpGo',20000),('thcs','Hộp giữ nhiệt',"s.x.spd_kp=60",'#kpGo',8000),('thcs','Phân loại rác',"",'[data-ai]',500),('thpt','băng chuyền',"",'[data-ai]',500)]
CASES=[c for c in CASES0 if (len(sys.argv)<2 or sys.argv[1] in c[1])]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); errs=[]
        for lv,name,pre,btn,w in CASES:
            pg=await b.new_page(viewport={'width':1440,'height':950}); pg.on('pageerror',lambda e:errs.append('PE:'+str(e)))
            await pg.route('**/*',lambda r: r.continue_() if r.request.url.startswith('file') else r.abort())
            await pg.goto('file://'+D+'/w_cu.html'); await pg.wait_for_timeout(300); await pg.add_init_script("window.MODE='"+os.environ.get('MODE','onoff')+"'")
            await pg.evaluate(f"localStorage.setItem('phs.stem.lv',JSON.stringify('{lv}'));localStorage.setItem('phs.stem.tab',JSON.stringify('shop'))"); await pg.reload(); await pg.wait_for_timeout(300)
            await pg.evaluate("location.hash='stem'"); await pg.wait_for_timeout(500)
            i=await pg.evaluate(f"BENCH.def('stem').templates.findIndex(t=>t[0].indexOf('{name}')>=0)")
            await pg.evaluate(f'BENCH.loadTpl({i})'); await pg.wait_for_timeout(300)
            if pre: await pg.evaluate("(()=>{const s=BENCH.S(); "+pre+";})()")
            await pg.click('#bdOut '+btn); await pg.wait_for_timeout(w)
            print('==',lv,name); t=(await pg.inner_text('#bdOut')).replace('\n',' | '); k=t.find('Đã chạy xong'); print('   ',t[k:k+700] if k>=0 else t[-700:])
            el=await pg.query_selector('#bdMain'); await pg.screenshot(path=f'sd_{name[:6]}.png')
            await pg.close()
        print('ERR',errs[:8]); await b.close()
asyncio.run(main())
