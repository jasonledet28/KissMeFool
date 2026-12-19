#!/usr/bin/env python3
"""List ink components in a sheet region and draw them numbered (to choose part boxes)."""
import sys, cv2, numpy as np
from PIL import Image, ImageDraw
x0,y0,x1,y1=map(int,sys.argv[1:5]); out=sys.argv[5]; S=int(sys.argv[6]) if len(sys.argv)>6 else 4
A=np.array(Image.open('/tmp/map/rig/sheet_original.png').convert('RGB'))
g=cv2.cvtColor(A,cv2.COLOR_RGB2GRAY)[y0:y1,x0:x1]
soft=(g<215).astype(np.uint8); strong=g<110
n,lab,st,cen=cv2.connectedComponentsWithStats(soft,connectivity=8)
im=Image.fromarray(A[y0:y1,x0:x1]).resize(((x1-x0)*S,(y1-y0)*S),Image.LANCZOS); d=ImageDraw.Draw(im)
k=0
for i in range(1,n):
    if not strong[lab==i].any() and st[i,4]<12: continue
    x,y,w,h,a=st[i]; k+=1
    print('%2d box x%d-%d y%d-%d (%dx%d) area %d%s'%(k,x+x0,x+x0+w-1,y+y0,y+y0+h-1,w,h,a,'' if strong[lab==i].any() else ' FAINT'))
    d.rectangle((x*S,y*S,(x+w)*S,(y+h)*S),outline=(255,0,0)); d.text((x*S+2,y*S+2),str(k),fill=(0,0,255))
im.save(out)
