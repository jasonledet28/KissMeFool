#!/usr/bin/env python3
"""zoom.py out.png scale x0,y0,x1,y1 [more boxes]: sheet crops side by side with a 10px tick ruler"""
import sys
from PIL import Image, ImageDraw
im=Image.open('/tmp/map/rig/sheet_original.png').convert('RGB')
out=sys.argv[1]; S=int(sys.argv[2]); bs=[tuple(map(int,a.split(','))) for a in sys.argv[3:]]
W=sum((b[2]-b[0])*S+30 for b in bs); H=max(b[3]-b[1] for b in bs)*S+14
c=Image.new('RGB',(W,H),'white'); d=ImageDraw.Draw(c); x=0
for b in bs:
    t=im.crop(b); c.paste(t.resize((t.width*S,t.height*S),Image.NEAREST),(x+24,12))
    for yy in range((b[1]//10+1)*10,b[3],10): d.line((x+18,12+(yy-b[1])*S,x+24,12+(yy-b[1])*S),fill='red'); d.text((x,6+(yy-b[1])*S),str(yy),fill='red')
    for xx in range((b[0]//10+1)*10,b[2],10): d.line((x+24+(xx-b[0])*S,6,x+24+(xx-b[0])*S,12),fill='red'); d.text((x+26+(xx-b[0])*S,0),str(xx%1000),fill='blue')
    x+=t.width*S+30
c.save(out)
