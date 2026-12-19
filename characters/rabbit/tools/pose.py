#!/usr/bin/env python3
"""Assemble the rabbit at rest from rabbit_parts.json, with per-part nudges, and render it big."""
import json, sys, numpy as np
from PIL import Image
OUT='/tmp/map/agent_rabbit_parts/'
J=json.load(open(OUT+'rabbit_parts.json')); P=J['parts']
NUDGE=json.loads(sys.argv[1]) if len(sys.argv)>1 else {}
order=J['draw_order']
boxes=[]
for n in order:
    p=P[n]; b=p['sheet_box']; r=p['rest_offset_from_sheet']; nx,ny=NUDGE.get(n,[0,0])
    boxes.append((n,Image.open(OUT+p['file']).convert('RGBA'),b['x']+r['dx']+nx,b['y']+r['dy']+ny))
x0=min(x for _,im,x,y in boxes); y0=min(y for _,im,x,y in boxes)
x1=max(x+im.width for _,im,x,y in boxes); y1=max(y+im.height for _,im,x,y in boxes)
c=Image.new('RGBA',(int(x1-x0),int(y1-y0)),(214,226,200,255))
for n,im,x,y in boxes: c.alpha_composite(im,(int(x-x0),int(y-y0)))
S=int(sys.argv[2]) if len(sys.argv)>2 else 6
c.convert('RGB').resize((c.width*S,c.height*S),Image.NEAREST).save(OUT+'pose.png')
# report the seams that matter
def ink(n):
    p=P[n]; a=np.array(Image.open(OUT+p['file']).convert('RGBA'))[...,3]>0
    ys,xs=np.nonzero(a); b=p['sheet_box']; r=p['rest_offset_from_sheet']; nx,ny=NUDGE.get(n,[0,0])
    return b['y']+r['dy']+ny+ys.min(), b['y']+r['dy']+ny+ys.max()
for upper,lower,label in [('head','body','head chin into body'),('body','leg_left','body hem over leg top'),
                          ('leg_left','foot_left','leg bottom into foot'),('arm_left','hand_left','arm end into hand')]:
    print('%-24s %s bottom %.0f, %s top %.0f  -> overlap %+.0f px'%(label,upper,ink(upper)[1],lower,ink(lower)[0],ink(upper)[1]-ink(lower)[0]))
