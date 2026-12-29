#!/usr/bin/env python3
"""Bảng việc: đọc docs/<thư mục>/ROADMAP.md, kiểm tra, ghi phần tổng hợp ở đầu tệp và tạo roadmap.html.
Chạy: python3 plat/tools/roadmap.py [giao-dien|mo-phong|stem] [--kiem]   (mặc định giao-dien; --kiem: chỉ kiểm tra, không ghi)"""
import datetime, html, os, re, sys

BANG = {'giao-dien': ('Bảng việc: giao diện mới EduHub', 'Theo kế hoạch 7 đợt đã chốt trong SPEC.'),
        'stem': ('Bảng việc: Thí nghiệm STEM', 'Bước 0 – 9: kiến thức, yêu cầu cần đạt, sửa lỗi (đã phát hành). Bước 10 – 16: đợt 3, Tự lắp thí nghiệm, An Yênnn duyệt ngày 29/12/2026.'),
        'mo-phong': ('Bảng việc: tách mô phỏng theo lớp', 'Theo đặc tả SPEC-TACH-LOP.')}
TEN = next((a for a in sys.argv[1:] if not a.startswith('-')), 'giao-dien')
if TEN not in BANG:
    sys.exit('Không có bảng việc ' + TEN + '. Chọn: ' + ', '.join(BANG))
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'docs', TEN)
MD, HT = os.path.join(D, 'ROADMAP.md'), os.path.join(D, 'roadmap.html')
ST = {'⬜': ('chua', 'Chưa làm'), '🟨': ('dang', 'Đang làm'), '🟩': ('xong', 'Xong'), '🟦': ('thieu', 'Thiếu'), '🟥': ('ket', 'Kẹt')}
A, B = '<!-- TONG-HOP: phần này do plat/tools/roadmap.py ghi, không sửa tay -->', '<!-- HET-TONG-HOP -->'


def read(src):
    phases, err = [], []
    for ln in src.split('\n'):
        m = re.match(r'## ((Đợt|Bước) (\d+))\. (.+)', ln)
        if m:
            phases.append({'w': m[2], 'n': m[3], 'name': m[4], 'rows': []})
            continue
        if ln.startswith('## '):
            phases.append(None)
            continue
        if not (phases and phases[-1]) or not ln.startswith('| ') or ln.startswith('| Ô'):
            continue
        c = [x.strip() for x in ln.strip().strip('|').split('|')]
        if len(c) != 7:
            err.append('Dòng phải có 7 cột: ' + ln[:70])
            continue
        if c[0] not in ST:
            err.append('Ô không đúng kí hiệu: ' + ln[:70])
            continue
        phases[-1]['rows'].append(dict(zip(('o', 'id', 'l', 'done', 'who', 'dep', 'note'), c), dep=[x.strip() for x in c[5].split(',') if x.strip()]))
    phases = [p for p in phases if p]
    T = {}
    for p in phases:
        for r in p['rows']:
            if r['id'] in T:
                err.append('Trùng mã ' + r['id'])
            T[r['id']] = r
    for r in T.values():
        for d in r['dep']:
            if d not in T:
                err.append(r['id'] + ': không có việc ' + d)
            elif r['o'] in '🟨🟩' and T[d]['o'] != '🟩':
                err.append('%s đã làm nhưng việc cần trước %s chưa xong' % (r['id'], d))
        if r['o'] == '🟥' and not r['note']:
            err.append(r['id'] + ': việc kẹt phải ghi lí do')
    if sum(r['o'] == '🟨' for r in T.values()) > 2:
        err.append('Có hơn hai việc đang làm cùng lúc')
    return phases, T, err


def facts(T):
    L = list(T.values())
    ready = [r for r in L if r['o'] in '⬜🟦' and all(T[d]['o'] == '🟩' for d in r['dep'])]
    return {'now': [r for r in L if r['o'] == '🟨'], 'ask': [r for r in ready if r['who'] == 'An Yênnn'],
            'next': [r for r in ready if r['who'] == 'AI'][:3], 'stuck': [r for r in L if r['o'] == '🟥'], 'n': len(L), 'ok': sum(r['o'] == '🟩' for r in L)}


def names(L, none):
    return '; '.join('**%s** %s' % (r['id'], r['l']) for r in L) or none


def summary(phases, T, day):
    f = facts(T)
    o = [A, '', 'Cập nhật %s. Đã xong **%d / %d việc**.' % (day, f['ok'], f['n']), '',
         '- 🟨 **AI đang làm:** ' + names(f['now'], 'chưa có việc nào'),
         '- **Chờ An Yênnn:** ' + names(f['ask'], 'không có'),
         '- **AI làm được tiếp ngay:** ' + names(f['next'], 'chưa có, phải chờ việc ở dòng trên'),
         '- 🟥 **Kẹt:** ' + names(f['stuck'], 'không có'), '',
         '| %s | Nội dung | ' % phases[0]['w'] + ' | '.join(k + ' ' + v[1] for k, v in ST.items()) + ' | Tiến độ |', '|---|---|' + '--:|' * 5 + '---|']
    for p in phases:
        R = p['rows']
        o.append('| %s | %s | %s | %s |' % (p['n'], p['name'], ' | '.join(str(sum(r['o'] == k for r in R)) for k in ST), ''.join(r['o'] for r in sorted(R, key=lambda r: '🟩🟨🟥🟦⬜'.index(r['o'])))))
    return '\n'.join(o + ['', B])


def rich(s):
    return re.sub(r'`([^`]+)`', r'<code>\1</code>', html.escape(s, quote=False))


IC = {'chua': '', 'dang': '<path d="M8 5l9 7-9 7z" fill="currentColor" stroke="none"/>', 'xong': '<path d="M5 12.500l4.500 4.500L19 7.500"/>', 'thieu': '<path d="M12 5.500v13M5.500 12h13"/>', 'ket': '<path d="M12 5v8.500M12 18.500h.01"/>'}


def page(phases, T, day):
    f = facts(T)
    box = lambda o: '<i class="o %s" role="img" aria-label="%s"><svg viewBox="0 0 24 24" aria-hidden="true">%s</svg></i>' % (ST[o][0], ST[o][1], IC[ST[o][0]])
    li = lambda L, none: '<ul>' + ''.join('<li><a href="#v%s"><b>%s</b> %s</a>%s</li>' % (r['id'], r['id'], rich(r['l']), '<small>%s</small>' % rich(r['note']) if r['o'] == '🟥' else '') for r in L) + '</ul>' if L else '<p>%s</p>' % none
    cnt = {k: sum(r['o'] == k for r in T.values()) for k in ST}
    now = 'dang' if f['now'] else 'nghi'
    head = li(f['now'], '') if f['now'] else '<p>Chưa làm việc nào.%s</p>' % (' Đang chờ An Yênnn ở việc bên dưới.' if f['ask'] else '')
    ph = ''
    for p in phases:
        R = p['rows']
        ok = sum(r['o'] == '🟩' for r in R)
        opened = any(r['o'] == '🟨' for r in R) or (not f['now'] and any(r in f['ask'] + f['next'] for r in R))
        ph += '<details class="dot"%s><summary><h2>%s %s. %s</h2><span class="tl">%d / %d xong</span><span class="bar" aria-hidden="true">%s</span></summary><ol>' % (' open' if opened else '', p['w'], p['n'], html.escape(p['name']), ok, len(R), ''.join('<i class="%s"></i>' % ST[r['o']][0] for r in R))
        for r in R:
            k = ST[r['o']][0]
            wait = [d for d in r['dep'] if T[d]['o'] != '🟩']
            meta = '<b class="%s">%s</b>' % ('ay' if r['who'] == 'An Yênnn' else 'ai', html.escape(r['who']))
            if wait and r['o'] != '🟩':
                meta += ' · Chờ ' + ', '.join('<a href="#v%s">%s</a>' % (d, d) for d in wait)
            ph += '<li id="v%s" data-s="%s">%s<div><p class="t"><span>%s</span> %s%s</p><p class="x">Xong khi: %s</p>%s<p class="m">%s</p></div></li>' % (r['id'], k, box(r['o']), r['id'], rich(r['l']), '' if k in ('chua', 'xong') else ' <em class="%s">%s</em>' % (k, ST[r['o']][1]), rich(r['done']), '<p class="g">%s</p>' % rich(r['note']) if r['note'] else '', meta)
        ph += '</ol></details>'
    fl = '<button type="button" data-f="" aria-pressed="true">Tất cả <span>%d</span></button>' % f['n'] + ''.join('<button type="button" data-f="%s" aria-pressed="false">%s%s <span>%d</span></button>' % (ST[k][0], box(k), ST[k][1], cnt[k]) for k in ST)
    V = {'TITLE': BANG[TEN][0], 'SUB': BANG[TEN][1], 'DAY': day, 'PC': round(100 * f['ok'] / f['n']), 'OK': f['ok'], 'N': f['n'], 'NOWC': now, 'NOW': head, 'ASK': li(f['ask'], 'Không có việc nào.'),
         'NEXT': li(f['next'], 'Chưa có. Phải chờ việc của An Yênnn.' if f['ask'] else 'Chưa có.'), 'STUCK': li(f['stuck'], 'Không có.'), 'FL': fl, 'PH': ph}
    return re.sub(r'@([A-Z]+)\b', lambda m: str(V[m[1]]), TPL)


TPL = '''<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>@TITLE</title>
<meta name="claude:search" content="Bảng việc có ô màu theo trạng thái: trắng chưa làm, vàng đang làm, xanh lá đã xong, xanh dương thiếu, đỏ kẹt. Đầu trang cho biết AI đang làm việc nào, việc nào chờ duyệt; bấm nút để lọc theo trạng thái. Tên khác: roadmap, tiến độ, checklist.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap">
<style>
:root{color-scheme:light;--bg:#DCEAF7;--sf:#F6FAFE;--ln:#B9CEE0;--ink:#13232D;--mu:#3A5163;--ti:#06335F;--ac:#0B5CA8;--soft:#DFECF8;--chua:#fff;--chuab:#6E8CA6;--dang:#FFC93C;--dangi:#3D2A00;--dangs:#FFF1C4;--xong:#15803D;--thieu:#2563C9;--ket:#C81E1E;--kets:#FDE7E5}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]){color-scheme:dark;--bg:#0B1C2B;--sf:#142636;--ln:#2C475E;--ink:#E9F0F3;--mu:#AFC3D4;--ti:#F1F7FC;--ac:#7CC0EC;--soft:#1B3246;--chua:#142636;--chuab:#7F9BB3;--dangs:#40300C;--xong:#1F9D50;--thieu:#4C8BF0;--ket:#E5484D;--kets:#43191B}}
:root[data-theme=dark]{color-scheme:dark;--bg:#0B1C2B;--sf:#142636;--ln:#2C475E;--ink:#E9F0F3;--mu:#AFC3D4;--ti:#F1F7FC;--ac:#7CC0EC;--soft:#1B3246;--chua:#142636;--chuab:#7F9BB3;--dangs:#40300C;--xong:#1F9D50;--thieu:#4C8BF0;--ket:#E5484D;--kets:#43191B}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 "IBM Plex Sans",Arial,sans-serif}main{max-width:1080px;margin:0 auto;padding:28px 18px 60px}
h1{margin:0;font-size:clamp(26px,4vw,36px);line-height:1.25;color:var(--ti)}h2,h3{margin:0;color:var(--ti)}a{color:inherit;text-decoration-color:var(--ln);text-underline-offset:3px}a:hover{text-decoration-color:currentColor}:focus-visible{outline:3px solid #F5B301;outline-offset:2px;border-radius:6px}
.top{display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:10px 30px;margin-bottom:18px}.top p{margin:4px 0 0;color:var(--mu)}.pc{font-variant-numeric:tabular-nums;color:var(--ink)}.pc b{font-size:26px;color:var(--ti)}
.now{border-radius:16px;padding:18px 20px;background:var(--sf);border:1px solid var(--ln)}.now.dang{background:var(--dangs);border-color:var(--dang)}.now h3{font-size:17px}.now p,.now ul{margin:4px 0 0}.now li{font-size:21px;font-weight:600;line-height:1.4}
ul{list-style:none;padding:0;margin:0}.tri{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:12px 0 26px}.tri section{background:var(--sf);border:1px solid var(--ln);border-radius:16px;padding:14px 16px}.tri h3{font-size:16px;margin-bottom:4px}.tri p{margin:0;color:var(--mu)}.tri li+li{margin-top:6px}.tri small{display:block;color:var(--mu);font-size:14px}
.fl{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}.fl button{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border:1px solid var(--ln);border-radius:999px;background:var(--sf);color:var(--ink);font-family:inherit;font-size:15px;font-weight:500;cursor:pointer}.fl button span{color:var(--mu);font-variant-numeric:tabular-nums}.fl button:hover{border-color:var(--ac)}.fl button[aria-pressed=true]{border-color:var(--ac);box-shadow:inset 0 0 0 1px var(--ac);background:var(--soft)}.fl .o{width:20px;height:20px;border-radius:5px}
.o{display:inline-grid;place-items:center;flex:none;width:28px;height:28px;border-radius:7px;border:2px solid var(--chuab);background:var(--chua);color:#fff}.o svg{width:76%;height:76%;fill:none;stroke:currentColor;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}.o.dang{background:var(--dang);border-color:#C98F00;color:var(--dangi)}.o.xong{background:var(--xong);border-color:var(--xong)}.o.thieu{background:var(--thieu);border-color:var(--thieu)}.o.ket{background:var(--ket);border-color:var(--ket)}
.dot{background:var(--sf);border:1px solid var(--ln);border-radius:16px;margin-bottom:10px}.dot summary{display:grid;grid-template-columns:minmax(0,1fr) auto 210px;align-items:center;gap:6px 18px;padding:14px 18px;cursor:pointer;list-style:none;border-radius:16px}.dot summary::-webkit-details-marker{display:none}.dot summary:hover{background:var(--soft)}.dot h2{font-size:19px;line-height:1.35}.dot h2::before{content:"";display:inline-block;width:8px;height:8px;margin:0 12px 3px 2px;border:solid var(--ac);border-width:0 2.500px 2.500px 0;transform:rotate(-45deg)}.dot[open] h2::before{transform:rotate(45deg)}.tl{color:var(--mu);font-variant-numeric:tabular-nums}
.bar{display:flex;gap:3px}.bar i{flex:1;height:12px;border-radius:3px;border:1.500px solid var(--chuab);background:var(--chua)}.bar .dang{background:var(--dang);border-color:#C98F00}.bar .xong{background:var(--xong);border-color:var(--xong)}.bar .thieu{background:var(--thieu);border-color:var(--thieu)}.bar .ket{background:var(--ket);border-color:var(--ket)}
ol{list-style:none;margin:0;padding:0 18px 8px}ol li{display:flex;gap:14px;padding:12px 0;border-top:1px solid var(--ln);scroll-margin-top:20px}ol li:target{background:var(--soft);box-shadow:-10px 0 0 var(--soft),10px 0 0 var(--soft)}ol li[data-s=dang]{background:var(--dangs);box-shadow:-10px 0 0 var(--dangs),10px 0 0 var(--dangs)}ol li[data-s=ket]{background:var(--kets);box-shadow:-10px 0 0 var(--kets),10px 0 0 var(--kets)}ol p{margin:0}ol div{min-width:0;overflow-wrap:anywhere}.t{font-weight:600}.t span{color:var(--mu);font-variant-numeric:tabular-nums;margin-right:4px}.t em{font-style:normal;font-size:14px;font-weight:600;margin-left:4px}.t em.dang{color:inherit}.t em.thieu{color:var(--ac)}.t em.ket{color:inherit}li[data-s=xong] .t{font-weight:500}.x,.g,.m{font-size:15px;color:var(--mu)}.g{color:var(--ink)}.m b{font-weight:600}.m .ay{color:var(--ink);text-decoration:underline;text-decoration-color:#FB8500;text-decoration-thickness:3px;text-underline-offset:4px}code{font-size:.92em;background:var(--soft);padding:1px 5px;border-radius:5px}
#none{padding:14px 4px}[hidden]{display:none!important}
@media(max-width:760px){.tri{grid-template-columns:minmax(0,1fr)}.dot summary{grid-template-columns:minmax(0,1fr) auto}.bar{grid-column:1/-1}main{padding:20px 12px 40px}ol{padding:0 14px 8px}}
</style></head><body><main>
<div class="top"><div><h1>@TITLE</h1><p>@SUB Cập nhật @DAY.</p></div><div class="pc"><b>@PC %</b> · @OK / @N việc đã xong</div></div>
<section class="now @NOWC"><h3>AI đang làm</h3>@NOW</section>
<div class="tri"><section><h3>Chờ An Yênnn</h3>@ASK</section><section><h3>AI làm được tiếp ngay</h3>@NEXT</section><section><h3>Đang kẹt</h3>@STUCK</section></div>
<div class="fl" role="group" aria-label="Lọc theo trạng thái">@FL</div><p id="none" hidden>Không có việc nào ở trạng thái này.</p>
@PH
</main><script>
(function(){var B=[].slice.call(document.querySelectorAll('.fl button')),D=[].slice.call(document.querySelectorAll('.dot')),O=D.map(function(d){return d.open});
function set(f){B.forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.f===f))});var n=0;D.forEach(function(d,i){var k=0;[].forEach.call(d.querySelectorAll('ol li'),function(l){var h=!!f&&l.dataset.s!==f;l.hidden=h;if(!h)k++});d.hidden=!k;d.open=f?true:O[i];n+=k});document.getElementById('none').hidden=!!n}
B.forEach(function(b){b.onclick=function(){set(b.dataset.f)}});
document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#v"]');if(!a)return;var t=document.getElementById(a.getAttribute('href').slice(1));if(!t)return;e.preventDefault();set('');t.closest('details').open=true;document.querySelectorAll('ol li').forEach(function(l){l.style.outline=''});t.style.outline='3px solid var(--ac)';t.style.outlineOffset='4px';t.style.borderRadius='6px';t.scrollIntoView({block:'center'});});
})();</script></body></html>
'''


def main():
    src = open(MD, encoding='utf-8').read()
    phases, T, err = read(src)
    if A not in src or B not in src:
        err.append('Thiếu dấu mốc phần tổng hợp')
    if err:
        print('LỖI:\n- ' + '\n- '.join(err))
        return 1
    f = facts(T)
    if '--kiem' not in sys.argv:
        day = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).strftime('%H:%M ngày %d/%m/%Y')
        i, j = src.index(A), src.index(B) + len(B)
        open(MD, 'w', encoding='utf-8').write(src[:i] + summary(phases, T, day) + src[j:])
        open(HT, 'w', encoding='utf-8').write(page(phases, T, day))
    print('%d / %d việc xong; đang làm: %s' % (f['ok'], f['n'], ', '.join(r['id'] for r in f['now']) or 'chưa có'))
    return 0


sys.exit(main())
