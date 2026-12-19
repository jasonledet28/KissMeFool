#!/usr/bin/env python3
"""Split a one-piece leg at its drawn knee: upper leg (bottom ink cleared, draws on top) and lower leg, overlapped by OV px."""
import json, sys, numpy as np, shutil, os
from PIL import Image, ImageOps
c=sys.argv[1]; OV=int(sys.argv[2]) if len(sys.argv)>2 else 4
D='/tmp/map/agent_parts2/%s/'%c; f=D+c+'_parts.json'
if not os.path.exists(D+'before_knee.json'): shutil.copy(f,D+'before_knee.json'); [shutil.copy(D+'parts/leg_%s.png'%s,D+'before_knee_leg_%s.png'%s) for s in ('left','right')]
J=json.load(open(D+'before_knee.json')); P=J['parts']
master='leg_left' if P['leg_right'].get('mirror_of') else 'leg_right'; twin='leg_right' if master=='leg_left' else 'leg_left'
ms,ts=master[4:],twin[4:]
im=np.array(Image.open(D+'before_knee_%s.png'%master).convert('RGBA')); H,W=im.shape[:2]
dark=(im[...,:3].sum(2)<330)&(im[...,3]>0)
# the knee row: where the inside of the tube (between the side lines) holds the most ink, in the middle of the leg
cols=np.nonzero(dark.any(0))[0]; x0,x1=cols.min()+4,cols.max()-4
score=[dark[y,x0:x1+1].sum() if 0.3*H<y<0.75*H else 0 for y in range(H)]
# also count the pinch: narrowest tube
yk=int(np.argmax(score)); print(c,'knee row',yk,'of',H,'score',score[yk])
PAPER=(250,245,236)
# the knee line's own rows
rows=[y for y in range(max(0,yk-6),min(H,yk+7)) if dark[y,x0:x1+1].sum()>=2]
ya,yb=min(rows),max(rows)
up=im[:ya].copy()                                    # the upper leg ends just above the knee line: side lines whole, no line across
up[-1,:,3]=np.minimum(up[-1,:,3],170)
lo=im[ya:].copy()                                    # the lower leg keeps the knee line as its top, and slides up under the upper leg
OV=(yb-ya+1)+3
yk=ya
def save(arr,name,flip): 
    i=Image.fromarray(arr); (ImageOps.mirror(i) if flip else i).save(D+'parts/%s.png'%name)
save(up,'leg_'+ms,False); save(up,'leg_'+ts,True); save(lo,'lower_leg_'+ms,False); save(lo,'lower_leg_'+ts,True)
for s in (ms,ts):
    L=P['leg_'+s]; b=dict(L['sheet_box']); r=dict(L['rest_offset_from_sheet'])
    lowp=json.loads(json.dumps(L)); lowp['file']='parts/lower_leg_%s.png'%s; lowp['size']=[W,H-yk]
    lowp['sheet_box']={'x':b['x'],'y':b['y']+yk,'w':W,'h':H-yk}; lowp['parent']='leg_'+s
    lowp['joint_local']={'x':L['joint_local']['x'],'y':OV//2}; lowp['rest_offset_from_sheet']={'dx':r['dx'],'dy':r['dy']-OV}   # raised OV: the knee overlaps
    if 'mirror_of' in lowp and lowp['mirror_of']: lowp['mirror_of']='lower_leg_'+ms
    lowp['open_end']='top'; lowp['closed_end']='bottom'
    P['lower_leg_'+s]=lowp
    L['size']=[W,yk]; L['sheet_box']={'x':b['x'],'y':b['y'],'w':W,'h':yk}; L['open_end']='both'
    F=P['foot_'+s]; F['parent']='lower_leg_'+s; F['rest_offset_from_sheet']['dy']-=OV
o=[k for k in J['draw_order'] if not k.startswith(('leg_','lower_leg_'))]
i=min(J['draw_order'].index('leg_left'),J['draw_order'].index('leg_right'))
J['draw_order']=o[:i]+['lower_leg_right','lower_leg_left','leg_right','leg_left']+o[i:]
J.setdefault('conventions',{})['knees']='Legs split at the drawn knee; the upper leg draws over the lower one with its end line cleared, overlapped %d px.'%OV
json.dump(J,open(f,'w'),indent=1); print(J['draw_order'])
