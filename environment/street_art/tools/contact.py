#!/usr/bin/env python3
"""contact.py OUT.png COLS THUMBW img... (label = file stem; 'A|B' pairs are placed side by side)"""
import sys, os
from PIL import Image, ImageDraw
out, cols, tw = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs=sys.argv[4:]
ims=[]
for f in fs:
    parts=f.split('|'); row=[Image.open(p).convert('RGB') for p in parts]
    w=sum(i.width for i in row); im=Image.new('RGB',(w,row[0].height),'white'); x=0
    for i in row: im.paste(i,(x,0)); x+=i.width
    im.thumbnail((tw,tw*2)); ims.append((os.path.basename(parts[-1])[:-4],im))
th=max(i.height for _,i in ims)+16; rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(cols*tw,rows*th),'white'); d=ImageDraw.Draw(S)
for n,(lab,im) in enumerate(ims):
    x=(n%cols)*tw; y=(n//cols)*th; S.paste(im,(x,y+14)); d.text((x+3,y+1),lab,fill='black')
S.save(out)
