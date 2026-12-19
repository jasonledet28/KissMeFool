"""Cut the 11 signs from the owner's street sign sheet (/mnt/user-data/uploads/cdfdc669-image.png, 2594x902).
Same method as the fences: native-pixel crop, colours untouched (edges defringed), aspect kept, no resize.
Alpha = differs from sheet paper (253,249,241) by >12 in any channel; specks <6 px dropped.
The sheet draws one shared ground line under all signs. Each sign keeps only the part of it under its own foot
(foot outline = bottom edge of the base), the rest is dropped. Enclosed regions (sign faces, poles, lamp lenses,
foot interiors) are filled opaque with the sheet's own paper colour; open space (under the mast arm, glow rays) stays transparent."""
import numpy as np, base64, json, os
from PIL import Image
from scipy import ndimage as ndi
SRC='/mnt/user-data/uploads/cdfdc669-image.png'
OUT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/signs'
im=np.asarray(Image.open(SRC).convert('RGB')).astype(int)
H,W,_=im.shape
paper=np.array([253,249,241]); d=np.abs(im-paper).max(axis=2); m0=d>12
m0[:150]=False; m0[760:]=False   # sheet corner shading outside the drawing area
# foot extents (outer left/right ink at y=692)
r=(d[692]>40); lab,n=ndi.label(r); runs=[(int(np.where(lab==k)[0].min()),int(np.where(lab==k)[0].max())) for k in range(1,n+1)]
feet=[(runs[2*i][0],runs[2*i+1][1]) for i in range(len(runs)//2)]
assert len(feet)==11,feet
LINE=(695,705)
m=m0.copy()
keepx=np.zeros(W,bool)
for a,b in feet: keepx[a-1:b+2]=True
m[LINE[0]:LINE[1]+1,~keepx]=False
lab,n=ndi.label(m,structure=np.ones((3,3)))
sz=ndi.sum(m,lab,range(1,n+1)); keep=np.zeros(n+1,bool); keep[1:]=sz>=6; m=keep[lab]
lab,n=ndi.label(m,structure=np.ones((3,3)))
# main components = those touching a foot's line segment
owner=np.zeros(n+1,int)
for s,(a,b) in enumerate(feet,1):
    ids=np.unique(lab[698:703,a:b+1]); 
    for k in ids:
        if k>0: owner[k]=s
# pale smudges: loose specks (not touching a foot) whose darkest pixel is lighter than 170 are sheet paper stains, not ink: dropped
drop=[]
for k in range(1,n+1):
    if owner[k]==0:
        sel=lab==k
        if im[sel].mean(axis=1).min()>170: m[sel]=False; drop.append((k,int(sel.sum()),np.where(sel)[1].mean().round(),np.where(sel)[0].mean().round()))
print('dropped pale specks (area,x,y):',[(a,x,y) for _,a,x,y in drop])
lab,n=ndi.label(m,structure=np.ones((3,3)))
owner=np.zeros(n+1,int)
for s_,(a,b) in enumerate(feet,1):
    for k in np.unique(lab[698:703,a:b+1]):
        if k>0: owner[k]=s_
mainmask=owner[lab]>0
# loose components (glow rays, dots): nearest main component
mainmask=owner[lab]>0
dist,(iy,ix)=ndi.distance_transform_edt(~mainmask,return_indices=True)
for k in range(1,n+1):
    if owner[k]==0:
        ys,xs=np.where(lab==k); j=np.argmin(dist[ys,xs]); owner[k]=owner[lab[iy[ys[j],xs[j]],ix[ys[j],xs[j]]]]
# glow dash right of the pedestrian signal's walk head (sheet x~735,y~308) sits between ped signal and STOP: it is the 3rd-4th ray of the ped glow (same radius as the rays at y~410/460), so it goes to sign 3
for k in range(1,n+1):
    ys,xs=np.where(lab==k)
    if owner[k]==4 and xs.max()<750: owner[k]=3
sid=owner[lab]
NAMES={1:'traffic_signal_post',2:'traffic_signal_mast_arm',3:'pedestrian_signal',4:'stop',5:'yield',6:'one_way',7:'do_not_enter',8:'no_parking',9:'street_name_blades',10:'bike_lane',11:'bus_stop'}
meta=[]
for s in range(1,12):
    ms=(sid==s)
    ys,xs=np.where(ms); x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
    sub=ms[y0:y1+1,x0:x1+1].copy(); rgb=im[y0:y1+1,x0:x1+1]
    pm=np.pad(sub,1); hl,hn=ndi.label(~pm); out_id=hl[0,0]
    filled=0
    for k in range(1,hn+1):
        if k!=out_id:
            reg=(hl==k)[1:-1,1:-1]; sub|=reg; filled+=int(reg.sum())
    core=ndi.binary_erosion(sub,iterations=2)
    idx=ndi.distance_transform_edt(~core,return_distances=False,return_indices=True)
    o=rgb.copy(); e=sub&~core; o[e]=rgb[idx[0][e],idx[1][e]]
    rgba=np.dstack([o.astype(np.uint8),(sub*255).astype(np.uint8)])
    nm=f'sign{s:02d}_{NAMES[s]}'
    Image.fromarray(rgba,'RGBA').save(f'{OUT}/{nm}.png',optimize=True)
    raw=open(f'{OUT}/{nm}.png','rb').read()
    open(f'{OUT}/{nm}_uri.txt','w').write('data:image/png;base64,'+base64.b64encode(raw).decode())
    w,h=sub.shape[1],sub.shape[0]
    foot=feet[s-1]
    meta.append(dict(n=s,name=nm,sheet_box=[int(x0),int(y0),int(x1),int(y1)],w=w,h=h,aspect=round(w/h,3),foot_x_in_png=[int(foot[0]-x0),int(foot[1]-x0)],ground_y_in_png=int(LINE[1]-y0),holes_filled_px=filled,png_bytes=len(raw)))
    print(meta[-1])
json.dump(meta,open(f'{OUT}/signs_manifest.json','w'),indent=1)
