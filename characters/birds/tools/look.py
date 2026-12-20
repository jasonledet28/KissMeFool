import sys, birds, numpy as np
from rig import *
i=int(sys.argv[1]); x0,y0,x1,y1=map(int,sys.argv[2:6]); mode=sys.argv[6] if len(sys.argv)>6 else 'pose'
r,_=birds.B[i](); c=r.c; pad=24
acc=r.render(r.test_pose() if mode=='pose' else None,pad=pad)
im=Rig.on_bg(acc,scale=1).crop((x0-c.X0+pad,y0-c.Y0+pad,x1-c.X0+pad,y1-c.Y0+pad)); s=int(sys.argv[7]) if len(sys.argv)>7 else 10
im.resize((im.width*s,im.height*s),Image.NEAREST).save('/tmp/map/agent_birds/_work/look.png')
