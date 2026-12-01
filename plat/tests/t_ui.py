"""Giao diện chung ở 1360 px và 400 px (phiên bản 109):
Thí nghiệm ảo – 3 môn, mỗi môn mở được bàn, hàng chủ đề, thư viện bài, kho dụng cụ; mô phỏng hoàn chỉnh cũ (LAB) không còn ở Thí nghiệm ảo;
Mô phỏng – 8 mục từng là mô phỏng hoàn chỉnh (con lắc đơn, ném xiên, chuẩn độ, cân bằng phương trình, Mendel, quần thể, xác suất, π)
mở trên khung mới, không gắn bàn thí nghiệm cũ, không có nút sang ToánPad; không cuộn ngang; không lỗi JavaScript.
Chạy trong plat: python3 tests/t_ui.py"""
import asyncio
from playwright.async_api import async_playwright
from _pwk import check, done, launch, page

IDS = ['ly.song.con-lac-don', 'ly.co.nem-xien', 'hoa.td.chuan-do-ph', 'hoa.cc.can-bang-phuong-trinh', 'sinh.dt.lai-mendel', 'sinh.st.tang-truong-quan-the', 'toan.xs.xac-suat-thuc-nghiem', 'toan.xs.uoc-luong-pi']


async def main():
    errs = []
    async with async_playwright() as p:
        b = await launch(p)
        for W, H in [(1360, 900), (400, 860)]:
            # phiên bản 110: liên kết ToánPad / Giả lập mặc định bật; kiểm thử này kiểm khi tắt cờ (t_lienket.js kiểm khi bật)
            pg = await page(b, W, H, errs=errs, init="window.PHS_FLAGS={mophong_toanpad:false,mophong_casio:false,thinghiem_toanpad:false,thinghiem_casio:false,stem_toanpad:false}")
            bad = []
            for s in ['ly', 'hoa', 'sinh']:
                await pg.evaluate(f"document.querySelector('#bdSubj [data-k={s}]').click()"); await pg.wait_for_timeout(300)
                o = await pg.evaluate("""()=>({cur:BENCH.cur, chips:document.querySelectorAll('#bdBench button').length, lib:document.querySelectorAll('#bdLib [data-lk=tpl]').length,
                  sims:document.querySelectorAll('#bdLib [data-lk=sim]').length, cv:document.querySelector('#bdCv').getBoundingClientRect().width, sw:document.documentElement.scrollWidth<=innerWidth+1})""")
                await pg.evaluate("BENCH.setLeft('cat')"); await pg.wait_for_timeout(150)
                o['cat'] = await pg.evaluate("document.querySelectorAll('#bdCat .bitem').length")
                await pg.evaluate("BENCH.setLeft('lib')")
                if not (o['cur'] == s and o['chips'] >= 2 and o['lib'] >= 1 and o['sims'] == 0 and o['cv'] > 200 and o['cat'] >= 3 and o['sw']):
                    bad.append(s + ' ' + str(o))
            check(f'{W} px – Thí nghiệm ảo: Vật lý, Hóa học, Sinh học có bàn, hàng chủ đề, bài mẫu, kho dụng cụ; không còn mô phỏng hoàn chỉnh cũ; không cuộn ngang', not bad, bad)
            await pg.evaluate("location.hash='mo-phong'"); await pg.wait_for_timeout(600)
            bad = []
            for i in IDS:
                ok = await pg.evaluate("id=>MOPHONG.openItem(MOPHONG.items.find(x=>x.id===id))", i); await pg.wait_for_timeout(250)
                o = await pg.evaluate("""id=>({cur:MPS2.cur===id, frame:!!document.querySelector('#v-mo-phong .mp2'), bench:!!document.querySelector('#v-mo-phong #bdWrap'),
                  tp:Array.from(document.querySelectorAll('#v-mo-phong button')).some(x=>x.offsetParent&&/ToánPad/.test(x.textContent)), sw:document.documentElement.scrollWidth<=innerWidth+1})""", i)
                if not (ok and o['cur'] and o['frame'] and not o['bench'] and not o['tp'] and o['sw']):
                    bad.append(i + ' ' + str(o))
            check(f'{W} px – Mô phỏng: 8 mục từng là mô phỏng hoàn chỉnh mở trên khung mới, không gắn bàn cũ, không có nút ToánPad, không cuộn ngang', not bad, bad)
            await pg.close()
        check('Không có lỗi JavaScript', not errs, errs[:3])
        await b.close()
    done()

asyncio.run(main())
