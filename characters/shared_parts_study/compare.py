#!/usr/bin/env python3
"""Which limb parts could be shared between characters? Compare each kind's master drawing at native size."""
import json, glob, os, numpy as np, cv2
from PIL import Image, ImageDraw
R='/tmp/map/agent_parts2/'
chars={}
for f in sorted(glob.glob(R+'*/*_parts.json')):
    c=os.path.basename(os.path.dirname(f))
    if os.path.basename(f)==c+'_parts.json': chars[c]=(os.path.dirname(f)+'/',json.load(open(f)))
chars['rabbit']=('/tmp/map/agent_rabbit_parts/',json.load(open('/tmp/map/agent_rabbit_parts/rabbit_parts.json')))
KINDS={'hand':('hand_',),'foot':('foot_',),'arm':('arm_',),'leg':('leg_',)}
def load(d,p):
    im=np.array(Image.open(d+p['file']).convert('RGBA')); a=im[...,3]>60
    ys,xs=np.nonzero(a); im=im[ys.min():ys.max()+1,xs.min():xs.max()+1]; return im
parts={k:[] for k in KINDS}
for c,(d,J) in chars.items():
    for k,pre in KINDS.items():
        ms=[n for n,p in J['parts'].items() if n.startswith(pre) and not p.get('mirror_of') and not p.get('optional_spare') and n.split('_')[0]==k]
        for n in ms[:1]:
            im=load(d,J['parts'][n]); 
            if n.endswith('left'): im=im[:,::-1]            # compare everything as a right-side part
            parts[k].append((c,n,im,J['parts'][n].get('borrowed_from')))
def sim(a,b):
    """silhouette IoU and ink-line overlap at native size, centred; 0 if sizes differ by more than 15%"""
    ha,wa=a.shape[:2]; hb,wb=b.shape[:2]
    if abs(ha-hb)>0.15*max(ha,hb)+2 or abs(wa-wb)>0.15*max(wa,wb)+2: return 0,0
    H,W=max(ha,hb)+4,max(wa,wb)+4
    def put(x):
        o=np.zeros((H,W,4),np.uint8); y0=(H-x.shape[0])//2; x0=(W-x.shape[1])//2; o[y0:y0+x.shape[0],x0:x0+x.shape[1]]=x; return o
    A,B=put(a),put(b); sa,sb=A[...,3]>60,B[...,3]>60
    iou=(sa&sb).sum()/max(1,(sa|sb).sum())
    ia=(A[...,:3].sum(2)<300)&sa; ib=(B[...,:3].sum(2)<300)&sb
    k=np.ones((5,5),np.uint8); da=cv2.dilate(ia.astype(np.uint8),k)>0; db=cv2.dilate(ib.astype(np.uint8),k)>0
    ink=0.5*((ia&db).sum()/max(1,ia.sum())+(ib&da).sum()/max(1,ib.sum()))
    return iou,ink
report={}; sheets=[]
for k,L in parts.items():
    n=len(L); S=np.zeros((n,n)); 
    for i in range(n):
        for j in range(n):
            iou,ink=sim(L[i][2],L[j][2]); S[i,j]=min(iou,ink) if i!=j else 1
    # greedy groups: a part joins a group when it matches the group's first member at 0.80 or better
    TH=0.80; groups=[]; used=set()
    order=sorted(range(n),key=lambda i:-(S[i]>=TH).sum())
    for i in order:
        if i in used: continue
        g=[i]+[j for j in range(n) if j!=i and j not in used and S[i,j]>=TH]; used.update(g); groups.append(g)
    report[k]=[[{'char':L[j][0],'match':round(float(S[g[0],j]),2),'size':[int(L[j][2].shape[1]),int(L[j][2].shape[0])]} for j in g] for g in groups]
    # picture: one row per group
    Z=4; rows=[]
    for g in groups:
        ims=[Image.fromarray(L[j][2]).resize((L[j][2].shape[1]*Z,L[j][2].shape[0]*Z),Image.NEAREST) for j in g]
        w=sum(i.width+70 for i in ims)+20; h=max(i.height for i in ims)+34
        row=Image.new('RGB',(w,h),(214,226,200)); d=ImageDraw.Draw(row); x=10
        for j,im in zip(g,ims):
            row.paste(im,(x,26),im); d.text((x,6),'%s %s'%(L[j][0].replace('_',' '),'' if j==g[0] else '%.2f'%S[g[0],j]),fill=(120,0,0)); x+=im.width+70
        rows.append(row)
    rows.sort(key=lambda r:-r.width)
    W=max(r.width for r in rows); Hh=sum(r.height+6 for r in rows)+30
    sh=Image.new('RGB',(W,Hh),(255,255,255)); d=ImageDraw.Draw(sh); d.text((8,8),'%ss: %d drawings in %d groups (a group could share one drawing)'%(k.upper(),n,len(groups)),fill=(0,0,0)); y=30
    for r in rows: sh.paste(r,(0,y)); y+=r.height+6
    sh.save('share_%s.png'%k); sheets.append(sh)
    print('%-5s %2d masters -> %2d groups; shared groups:'%(k,n,len(groups)),[[L[j][0] for j in g] for g in groups if len(g)>1])
json.dump(report,open('share_report.json','w'),indent=1)
