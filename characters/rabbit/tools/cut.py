import json, numpy as np
from PIL import Image
from scipy import ndimage as ndi
SRC='/tmp/map/rig/sheet_original.png'
OUT='/tmp/map/agent_rabbit_parts/'
im=Image.open(SRC).convert('RGB'); A=np.array(im); L=A.astype(float).mean(2)
INK_T=240   # lum below this = ink/anti-alias fringe
# name: (x,y,w,h, parent, kind)
P={
 'head':      (113,344,64,112,'body','head'),
 'body':      (111,459,72,106,None,'body'),
 'arm_left':  (72,472,38,62,'body','arm'),
 'arm_right': (184,472,38,63,'body','arm'),
 'hand_left': (72,555,34,32,'arm_left','hand'),
 'hand_right':(188,554,34,32,'arm_right','hand'),
 'leg_left':  (112,577,38,54,'body','leg'),
 'leg_right': (151,577,39,54,'body','leg'),
 'foot_left': (112,631,38,21,'leg_left','foot'),
 'foot_right':(151,631,39,21,'leg_right','foot'),
 'ear_spare_a':(182,385,26,60,None,'ear'),
 'ear_spare_b':(211,385,25,60,None,'ear'),
}
ZORDER=['leg_right','leg_left','foot_right','foot_left','arm_right','arm_left','body','hand_right','hand_left','head','ear_spare_a','ear_spare_b']
res={}
core=L<60
inkcol=A[core].mean(0)  # ink colour from darkest pixels
paper=np.median(A[(L>245)&(np.arange(A.shape[0])[:,None]>0)].reshape(-1,3),axis=0)
print('ink',inkcol,'paper',paper)
def mask_for(name,x,y,w,h):
    sub=L[y:y+h,x:x+w]
    ink=sub<INK_T
    m=ndi.binary_dilation(ink,iterations=2)
    m=ndi.binary_fill_holes(m)
    if name=='head':
        # open chin: close the face below the ear fork so the face reads as paper, not see-through
        c=ndi.binary_closing(np.pad(m,12),structure=np.ones((3,3)),iterations=10)[12:-12,12:-12]
        rows=np.arange(h)[:,None]+y>=402
        m=m|(c&rows)
        m=ndi.binary_fill_holes(m)
    if name.startswith('leg'):
        # open top: fill the tube between its outer lines from row 2 down
        for r in range(h):
            xs=np.where(ink[r])[0]
            if len(xs)>=2 and r+y>=584: m[r,xs.min():xs.max()+1]=True
    return m,ink
for name,(x,y,w,h,par,kind) in P.items():
    m,ink=mask_for(name,x,y,w,h)
    sub=A[y:y+h,x:x+w]
    # variant 1: paper kept (RGB untouched), hard silhouette alpha
    rgba=np.dstack([sub,(m*255).astype(np.uint8)])
    Image.fromarray(rgba,'RGBA').save(OUT+f'parts/{name}.png')
    # variant 2: line only (ink colour, alpha = ink coverage)
    cov=np.clip((paper.mean()-L[y:y+h,x:x+w])/(paper.mean()-inkcol.mean()),0,1)
    cov[~ndi.binary_dilation(ink,iterations=1)]=0
    cov[cov<0.04]=0
    ink_rgba=np.dstack([np.tile(inkcol.astype(np.uint8),(h,w,1)),(cov*255).astype(np.uint8)])
    Image.fromarray(ink_rgba,'RGBA').save(OUT+f'parts_ink/{name}.png')
    ys,xs=np.where(ink&(L[y:y+h,x:x+w]<200))
    res[name]=dict(box=dict(x=x,y=y,w=w,h=h),ink_bbox=dict(x0=int(xs.min()+x),y0=int(ys.min()+y),x1=int(xs.max()+x),y1=int(ys.max()+y)),parent=par)
json.dump(dict(res=res,ink=inkcol.tolist(),paper=paper.tolist()),open(OUT+'tools/_cut.json','w'),indent=1)
