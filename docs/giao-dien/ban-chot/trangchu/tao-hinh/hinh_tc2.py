# ghép bộ hình Trang chủ từ ảnh chụp thật của các phân hệ (rs/tm) – giữ nguyên hình máy tính
import json,base64,io,math,sys
from PIL import Image,ImageDraw,ImageFilter
X='/tmp/claude-0/s/858284326383/scratchpad/xem/'; T=X+'rs/tm/'; M=X+'plat/modules/trangchu/anh.js'
old=json.loads(open(X+'base/modules/trangchu/anh.js').read().split('=',1)[1].rstrip().rstrip(';'))
op=lambda n:Image.open(T+n+'.png').convert('RGB')
def enc(im,q=84): b=io.BytesIO(); im.convert('RGB').save(b,'WEBP',quality=q,method=6); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def cr(n,x,y,w,W=960,H=720):
    h=w*H/W; return op(n).crop((round(x),round(y),round(x+w),round(y+h))).resize((W,H),Image.LANCZOS)
def cr(n,x,y,w,W=960,H=720):
    h=w*H/W; return op(n).crop((round(x),round(y),round(x+w),round(y+h))).resize((W,H),Image.LANCZOS)

import numpy as np
def tint(im,a,b,g=0):
    x=np.asarray(im.convert('RGB')).astype(float)/255; h=x.shape[0]; t=np.linspace(0,1,h)[:,None,None]; k=np.array(a)/255*(1-t)+np.array(b)/255*t
    if g: w=np.clip(1-(x.max(2)-x.min(2))*9,0,1)[:,:,None]; k=k*w+1-w
    return Image.fromarray((x*k*255).clip(0,255).astype('uint8'))
def dark(im,lo=(17,36,62)):  # đảo sáng – tối, giữ sắc màu
    x=np.asarray(im.convert('RGB')).astype(float)/255; mx=x.max(2,keepdims=True); mn=x.min(2,keepdims=True); y=x+(1-mx-mn); y=y.clip(0,1)
    lo=np.array(lo)/255; return Image.fromarray(((lo+y*(1-lo))*255).clip(0,255).astype('uint8'))
def sheet(im,DK):  # tờ đề đặt trên nền xanh
    W,H=im.size; g=Image.new('RGB',(W,H)); d=ImageDraw.Draw(g); A,B=(((13,28,50),(22,48,82)) if DK else ((190,217,246),(140,185,232)))
    for y in range(H): d.line((0,y,W,y),fill=tuple(round(p+(q-p)*y/H) for p,q in zip(A,B)))
    q=Image.new('L',(W,H),0); ImageDraw.Draw(q).rectangle((46,30,W-46,H),fill=120); g.paste((6,30,66),(0,6),q.filter(ImageFilter.GaussianBlur(12)))
    w=W-92; h=round(w*.75)+40; c=im.resize((w,round(w*.75)),Image.LANCZOS); g.paste(c.getpixel((3,3)),(46,28,W-46,H)); g.paste(c,(46,30)); return g
o=dict(old)
def lam(DK):
    global T
    T=X+('rs/tmd/' if DK else 'rs/tm/'); L=X+'rs/tm/'; D0=T
    k=2.284
    P={'notemath':crL('nmb',40,40,1580),'soan-de':crL('de',570,455,1420),'video':cr('vd',235,0,1496),'toan':cr('tp',330,104,1450),'thi-nghiem':cr('cva',100*k,100*k,570*k),'stem':cr('cvs',285*k,166*k,540*k),'phan-tu':cr('pt',0,175,1252)}
    a=op('mp'); a=a.crop((10,10,a.width-10,a.height-4)); w,h=a.size; H=round(w*3/4); c=Image.new('RGB',(w,H)); c.paste(a.crop((0,4,w,6)).resize((w,H-h)),(0,0)); c.paste(a,(0,H-h)); P['mo-phong']=c.resize((960,720),Image.LANCZOS)
    S={'b2':crL('mt4',372,474,1956,680,880),'b1':cr('so',float(sys.argv[1]),float(sys.argv[2]),680,680,880),'b3':cr('tq',38,816,730,680,880),'b4':crL('nmp2',58,66,930,680,880)}
    # hình mở đầu
    K=2; W,H=714*K,472*K; g=Image.new('RGB',(W,H)); d=ImageDraw.Draw(g)
    for y in range(H):
        t=y/H; d.line((0,y,W,y),fill=tuple(round(p+(q-p)*t) for p,q in (zip((16,34,60),(24,52,88)) if DK else zip((214,232,250),(178,210,243)))))
    for i in range(0,W,24*K): d.line((i,0,i,H),fill=(30,54,86) if DK else (198,220,243),width=2)
    for i in range(0,H,24*K): d.line((0,i,W,i),fill=(30,54,86) if DK else (198,220,243),width=2)
    d.line([(x,(200+75*math.sin((x/K-60)/78))*K) for x in range(0,W,4)],fill=(133,176,226),width=5,joint='curve')
    y0=374*K
    for y in range(y0,H):
        t=(y-y0)/(H-y0); d.line((0,y,W,y),fill=tuple(round(p+(q-p)*t) for p,q in (zip((34,60,94),(20,38,64)) if DK else zip((150,190,230),(104,154,208)))))
    d.line((0,y0,W,y0),fill=(70,104,146) if DK else (226,240,254),width=4)
    q=Image.new('L',(W,H),0); ImageDraw.Draw(q).ellipse((35*K,20*K,211*K,196*K),fill=95); g.paste((20,70,130),(0,4*K),q.filter(ImageFilter.GaussianBlur(10)))
    d=ImageDraw.Draw(g); d.ellipse((35*K,18*K,211*K,194*K),fill='#14253F' if DK else '#EAF4FF',outline='#5C9BE0' if DK else '#0B5CA8',width=4*K)
    def put(n,x0,y1,h,D0=T):
        a=Image.open(D0+n+'.png').convert('RGBA'); a=a.crop(a.getbbox()); w=round(a.width*h*K/a.height); a=a.resize((w,h*K),Image.LANCZOS); g.paste(a,(round(x0*K-w/2),y1*K-h*K),a)
    put('khv',124,428,190); put('chd2',336,430,388)
    a=Image.open(L+'hm10.png').convert('RGB').crop((488,35,681,423)); a=a.resize((a.width*K,a.height*K),Image.LANCZOS); m=Image.new('L',a.size,0); ImageDraw.Draw(m).rounded_rectangle((2,2,a.width-3,a.height-8),34,fill=255)
    q=Image.new('L',(W,H),0); ImageDraw.Draw(q).rounded_rectangle((487*K,36*K,682*K,430*K),30,fill=110); g.paste((10,30,60),(0,3*K),q.filter(ImageFilter.GaussianBlur(9))); g.paste(a,(487*K,34*K),m)
    P['dau']=g
    if DK:
        P['notemath']=dark(P['notemath']); P['soan-de']=dark(P['soan-de'],(38,64,98))
        S['b4']=dark(S['b4']); m=Image.open(T+'mt.png'); c=Image.new('RGB',m.size); d=ImageDraw.Draw(c)
        for y in range(c.height): d.line((0,y,c.width,y),fill=tuple(round(p+(q-p)*y/c.height) for p,q in zip((16,34,60),(30,64,106))))
        c.paste(m,(0,0),m); P['may-tinh']=c
    else:
        for n in ('notemath','toan','video'): P[n]=tint(P[n],(214,232,251),(186,215,246),n!='toan')
        S['b4']=tint(S['b4'],(214,232,251),(186,215,246))
        for n in ('thi-nghiem','stem','mo-phong','phan-tu'): P[n]=tint(P[n],(228,240,254),(214,231,250))
        for n in ('b1','b3'): S[n]=tint(S[n],(228,240,254),(214,231,250))
    P['soan-de']=sheet(P['soan-de'],DK)
    # cây bút của NoteMath đặt đúng đầu nét đồ thị
    n=P['notemath']; k=960/1580; tx,ty=(2*(250+2.12*80)-40)*k,(2*(395-(2.12**3-3*2.12+1)*54)-40)*k; z=248; b=Image.open(X+'rs/tm/but.png').convert('RGBA').resize((z,z),Image.LANCZOS)
    at=(round(tx-z*4/48),round(ty-z*44/48)); q=Image.new('L',n.size,0); q.paste(b.split()[3].point(lambda v:v*.45),(at[0]+7,at[1]+9)); n.paste((5,20,50),(0,0),q.filter(ImageFilter.GaussianBlur(6))); n.paste(b,at,b)
    return P,S
def crL(n,*a):
    global T
    t=T; T=X+'rs/tm/'; r=cr(n,*a); T=t; return r
o={}; Z=[]
for DK,suf in ((0,''),(1,'-toi')):
    P,S=lam(DK); Z.append((P,S))
    for n,i in {**P,**S}.items(): o[n+suf]=enc(i,86 if n=='dau' else 82)
a=Image.open(io.BytesIO(base64.b64decode(old['may-tinh'].split(',')[1]))).convert('RGB'); m=Image.open(X+'rs/tmd/mt.png').split()[3]; b=tint(a,(214,232,251),(186,215,246)); b.paste(a,(0,0),m); b.save(X+'rs/tm/mt_l.png'); o['may-tinh']=enc(b,92); del o['b2-toi']
open(M,'w').write('window.TC_ANH='+json.dumps(o)+';\n'); print(sum(map(len,o.values()))//1000)
z=Image.new('RGB',(1980,1500),'#f0f')
for v,(P,S) in enumerate(Z):
    for j,n in enumerate(['notemath','soan-de','video','toan','thi-nghiem','stem','mo-phong','phan-tu']): z.paste(P[n].resize((326,245)),(j%6*330,j//6*250+v*750))
    if v: z.paste(P['may-tinh'].resize((326,245)),(660,1000))
    z.paste(P['dau'].resize((740,489)),(990,250+v*750))
    for j,n in enumerate(['b1','b3','b4']): z.paste(S[n].resize((185,239)),(j*190,500+v*750))
z.save(X+'rs/tm/_.png')
z=Image.new('RGB',(1930,1100),'#f0f'); z.paste(Z[0][0]['notemath'],(0,0)); z.paste(Z[1][0]['notemath'],(968,0)); z.paste(Z[0][0]['notemath'].resize((313,235),Image.LANCZOS),(0,740)); z.paste(Z[1][0]['notemath'].resize((313,235),Image.LANCZOS),(330,740)); z.save(X+'rs/tm/_.png')
