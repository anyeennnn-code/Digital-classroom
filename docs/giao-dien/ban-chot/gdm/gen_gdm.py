# CSS của .gm = quy tắc #v-thi-nghiem đã chốt, đổi phạm vi + phần riêng từng phân hệ
import re,json
R='/tmp/claude-0/s/858284326383/scratchpad/xem/'
s=open(R+'plat/modules/gdc/view.html').read(); s=s[s.index('<style>')+7:s.rindex('</style>')]; s=re.sub(r'/\*.*?\*/','',s,flags=re.S)
def split(sel):
    o=[];d=0;c=''
    for ch in sel:
        if ch in '([': d+=1
        if ch in ')]': d-=1
        if ch==',' and d==0: o.append(c);c=''
        else: c+=ch
    return o+[c]
def conv(sel):
    if '#v-thi-nghiem' not in sel and '#gcExit' not in sel: return None
    if '#main>#v-thi-nghiem' in sel: sel=sel.replace('#v-thi-nghiem','.gm')
    else: sel=sel.replace('#v-thi-nghiem','#main .gm')
    return sel.replace('#gcExit','.gm-x').strip()
def walk(t):
    i=0;o=''
    while i<len(t):
        a=t.find('{',i)
        if a<0: break
        sel=t[i:a].strip();d=1;j=a+1
        while d: d+={'{':1,'}':-1}.get(t[j],0);j+=1
        body=t[a+1:j-1]
        if sel.startswith('@media') or sel.startswith('@container'):
            b=walk(body); o+=sel+'{'+b+'}\n' if b else ''
        elif not sel.startswith('@'):
            L=[x for x in map(conv,split(sel)) if x]
            if L: o+=','.join(L)+'{'+body+'}\n'
        i=j
    return o
open(R+'plat/modules/gdm/view.html','w').write('<style>\n'+walk(s)+open(R+'gdm.css').read()+'</style>\n')
T=json.load(open(R+'rs/thumb.json')); open(R+'plat/modules/gdm/anh_dm.js','w').write('window.GDM_ANH='+json.dumps(T,ensure_ascii=False)+';\n')
