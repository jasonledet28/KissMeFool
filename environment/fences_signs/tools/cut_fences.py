"""Cut the 15 fences from the owner's fence sheet (/mnt/user-data/uploads/db409a47-image.png, 2530x858) into transparent PNGs.
Method (same as fence_arrow): crop at native pixels, ink/fill colours kept untouched, no resize, aspect kept.
Alpha = pixel differs from the sheet paper colour (252,248,245) by more than 18 in any channel; specks < 10 px dropped.
Solid fences (stone, brick, wood, hedge, planter) get their enclosed holes filled (the light fills inside them are part of the drawing);
open iron fences keep their see-through gaps. Edge pixels take the colour of the nearest pixel two px inside, so no pale paper halo."""
import numpy as np, base64, json, os, sys
from PIL import Image
from scipy import ndimage as ndi
SRC='/mnt/user-data/uploads/db409a47-image.png'
OUT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/fences'
boxes=np.load('/tmp/map/build/fences/boxes.npy'); paper=np.load('/tmp/map/build/fences/paper.npy')
im=np.asarray(Image.open(SRC).convert('RGB')).astype(int)
d=np.abs(im-paper).max(axis=2)
mask=d>18
lab,n=ndi.label(mask,structure=np.ones((3,3)))
sz=ndi.sum(mask,lab,range(1,n+1)); keep=np.zeros(n+1,bool); keep[1:]=sz>=10; mask=keep[lab]
NAMES={1:'iron_spear_picket_ball_posts',2:'scrollwork_wrought_iron',3:'stone_balustrade',4:'spear_picket_arched_gate',
5:'brick_piers_iron_rail',6:'hoop_top_picket',7:'diamond_lattice_iron',8:'stone_planter_wall_shrubs',9:'iron_arch_gate_ball_posts',
10:'x_panel_iron_rail',11:'wood_picket_cream',12:'green_slat_panel',13:'iron_hoop_top_ivy',14:'sandstone_wall_piers',15:'iron_spear_hedge'}
SOLID={3,8,11,12,14,15}   # fence 5 (brick piers + open iron rail) is handled by a size rule below
meta=[]
for i,(x0,y0,x1,y1) in enumerate(boxes,1):
    m=mask[y0:y1+1,x0:x1+1]; ys,xs=np.where(m)
    bx0,bx1,by0,by1=x0+xs.min(),x0+xs.max(),y0+ys.min(),y0+ys.max()
    m=mask[by0:by1+1,bx0:bx1+1].copy(); rgb=im[by0:by1+1,bx0:bx1+1]
    holes_filled=0
    pm=np.pad(m,1); hl,hn=ndi.label(~pm); outside=hl[0,0]
    for k in range(1,hn+1):
        if k==outside: continue
        reg=(hl==k)[1:-1,1:-1]
        area=int(reg.sum()); cy=np.where(reg)[0].mean()
        # solid fences: fill every enclosed hole. Open fences: fill only 1-3 px specks inside ink, and <=48 px finial/ball highlights in the top 30%
        if i in SOLID or (i==5 and area<=300) or area<=3 or (area<=48 and cy<0.3*m.shape[0]): m|=reg; holes_filled+=area
    # defringe: edge pixels take colour from nearest pixel >=2px inside
    core=ndi.binary_erosion(m,iterations=2)
    idx=ndi.distance_transform_edt(~core,return_distances=False,return_indices=True)
    out=rgb.copy()
    edge=m&~core
    out[edge]=rgb[idx[0][edge],idx[1][edge]]
    a=(m*255).astype(np.uint8)
    rgba=np.dstack([out.astype(np.uint8),a])
    nm=f'fence{i:02d}_{NAMES[i]}'
    Image.fromarray(rgba,'RGBA').save(f'{OUT}/{nm}.png',optimize=True)
    raw=open(f'{OUT}/{nm}.png','rb').read()
    open(f'{OUT}/{nm}_uri.txt','w').write('data:image/png;base64,'+base64.b64encode(raw).decode())
    w,h=rgba.shape[1],rgba.shape[0]
    meta.append(dict(n=i,name=nm,sheet_box=[int(bx0),int(by0),int(bx1),int(by1)],w=w,h=h,aspect=round(w/h,3),png_bytes=len(raw),holes_filled_px=holes_filled,opaque_pct=round(100*m.mean(),1)))
    print(meta[-1])
json.dump(meta,open(f'{OUT}/fences_manifest.json','w'),indent=1)
