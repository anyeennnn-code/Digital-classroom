import sys
from PIL import Image
ids=sys.argv[1:]
ims=[Image.open(f'z_{i}.png') for i in ids]
w,h=ims[0].size; r=(len(ims)+1)//2; W=Image.new('RGB',(w*2,h*r),'white')
for k,im in enumerate(ims): W.paste(im.resize((w,h)),((k%2)*w,(k//2)*h))
W.save('zz.png')
