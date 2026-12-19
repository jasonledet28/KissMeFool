#!/usr/bin/env python3
"""sheet.py out.png scale name [name...]: assembled rest poses side by side (from each pose_1x.png)"""
import sys
from PIL import Image, ImageDraw
out=sys.argv[1]; S=int(sys.argv[2]); names=sys.argv[3:]
ims=[Image.open('/tmp/map/agent_parts2/%s/pose_1x.png'%n) for n in names]
ims=[i.resize((i.width*S,i.height*S),Image.NEAREST) for i in ims]
cols=int(sys.argv[0].count('x')) or len(ims)
W=sum(i.width+16 for i in ims); H=max(i.height for i in ims)+18
c=Image.new('RGB',(W,H),(214,226,200)); d=ImageDraw.Draw(c); x=8
for n,i in zip(names,ims): c.paste(i,(x,16+H-18-i.height)); d.text((x,2),n,fill=(0,0,0)); x+=i.width+16
c.save(out)
