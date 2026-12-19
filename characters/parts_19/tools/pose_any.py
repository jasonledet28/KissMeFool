#!/usr/bin/env python3
"""Assemble any character's rest pose from its parts json and current PNGs (no re-cut). Usage: pose_any.py <name> [scale]"""
import json, sys
from PIL import Image
n=sys.argv[1]; S=int(sys.argv[2]) if len(sys.argv)>2 else 6
D='/tmp/map/agent_parts2/%s/'%n; J=json.load(open(D+n+'_parts.json')); P=J['parts']
bx=[]
for k in J['draw_order']:
    p=P[k]
    if p.get('optional_spare'): continue
    b=p['sheet_box']; r=p['rest_offset_from_sheet']; bx.append((Image.open(D+p['file']).convert('RGBA'),b['x']+r['dx'],b['y']+r['dy']))
x0=min(x for _,x,y in bx); y0=min(y for _,x,y in bx); x1=max(x+i.width for i,x,y in bx); y1=max(y+i.height for i,x,y in bx)
c=Image.new('RGBA',(int(x1-x0)+8,int(y1-y0)+8),(214,226,200,255))
for im,x,y in bx: c.alpha_composite(im,(int(round(x-x0))+4,int(round(y-y0))+4))
c.convert('RGB').resize((c.width*S,c.height*S),Image.NEAREST).save(D+'pose.png'); print(D+'pose.png')
