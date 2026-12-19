#!/usr/bin/env python3
"""Assemble a rest pose from a parts json (no re-cut). Usage: pose_any3.py <folder with *_parts.json> [view] [scale]"""
import json, sys, glob
from PIL import Image
D=sys.argv[1].rstrip('/')+'/'; J=json.load(open(glob.glob(D+'*_parts.json')[0])); v=sys.argv[2] if len(sys.argv)>2 else 'front'; S=int(sys.argv[3]) if len(sys.argv)>3 else 6
V=J['views'][v] if 'views' in J else J; P=V['parts']; bx=[]
for k in V['draw_order']:
    p=P[k]
    if p.get('optional_spare'): continue
    b=p['sheet_box']; r=p['rest_offset_from_sheet']; bx.append((Image.open(D+p['file']).convert('RGBA'),b['x']+r['dx'],b['y']+r['dy']))
x0=min(x for _,x,y in bx); y0=min(y for _,x,y in bx); x1=max(x+i.width for i,x,y in bx); y1=max(y+i.height for i,x,y in bx)
c=Image.new('RGBA',(int(x1-x0)+8,int(y1-y0)+8),(214,226,200,255))
for im,x,y in bx: c.alpha_composite(im,(int(round(x-x0))+4,int(round(y-y0))+4))
o=D+'pose_check_%s.png'%v; c.convert('RGB').resize((c.width*S,c.height*S),Image.NEAREST).save(o); print(o)
