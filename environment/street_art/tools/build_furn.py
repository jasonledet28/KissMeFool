"""Cut the 22 street-furniture drawings from sheet 4627199a, tint them, pack one atlas (lossless WebP) and write the atlas data as JS."""
import sys, os, json, base64, io
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cut_furn import cut_all
from cutlib import tint, debug_sheet
from palette import PAL as P
OUT=sys.argv[1]
# per item: default colour, per-region overrides, holes (made transparent), white boxes (regions whose centre is inside stay paper)
S=P['SLATE']
SPEC=dict(
 lampA=dict(d=S,o={6:P['YELLOW']}), lampB=dict(d=S,o={3:P['YELLOW']}), lampC=dict(d=S,o={13:P['YELLOW'],14:P['YELLOW']}),
 subway=dict(d=S,o={1:P['OLIVE'],2:P['OLIVE']},white=[(86,112,243,218)]),
 rack=dict(d=P['STONE']), bike=dict(d=None,o={1:P['BARK'],2:P['BARK']},holes=[3,4,5,6,7]),
 meter=dict(d=P['STONE'],o={2:None,4:S,5:S}), kiosk=dict(d=S,o={3:P['SAGE'],4:P['SAGE']}),
 trash=dict(d=S,o={1:None,2:None,3:None,4:None,5:None,6:None}), recycle=dict(d=P['SAGE']),
 wheeled=dict(d=S,o={4:P['STONE']}), wheeledB=dict(d=P['TAN'],o={4:P['STONE']}),
 wire=dict(d=P['STONE']), mailUS=dict(d=P['DUSK']), mailArch=dict(d=P['OLIVE'],o={2:P['CREAM']}),
 hydrant=dict(d=P['RUST'],o={1:P['GOLD'],8:P['GOLD']}),
 news=dict(d=P['GOLD'],o={2:None},white=[(20,93,104,155)]), free=dict(d=P['BRICK'],white=[(27,87,101,155)]),
 crown=dict(d=P['STONE'],o={5:P['GOLD']}), cone=dict(d=P['RUST'],o={2:None}),
 barr=dict(d=P['TAN'],o={1:P['GOLD'],2:P['GOLD'],6:P['RUST'],5:None,8:P['RUST'],7:None,9:P['RUST'],11:None},holes=[13,14]),
 vent=dict(d=S,o={1:P['RUST'],2:None,3:P['RUST']}),
)
C=cut_all(); plain={}; col={}
for n,(rgba,ink,inside,lab,regs) in C.items():
    sp=SPEC[n]; o=dict(sp.get('o',{}))
    for k,sz,x,y in regs:
        for (a,b,c,e) in sp.get('white',[]):
            if a<=x<=c and b<=y<=e: o[k]=None
    rgba=rgba.copy()
    for h in sp.get('holes',[]):
        sel=lab==h; rgba[sel,3]=0
        lab=np.where(sel,0,lab)
    plain[n]=rgba; col[n]=tint(rgba,inside,lab,o,sp.get('d'))
debug_sheet([(n,plain[n],[]) for n in plain], OUT+'/furn_plain.png',2)
debug_sheet([(n,col[n],[]) for n in col], OUT+'/furn_colour.png',2)
def pack(cuts,pad=6,W=1536):
    names=sorted(cuts,key=lambda n:-cuts[n].shape[0]); x=y=pad; rowh=0; pos={}
    for n in names:
        h,w=cuts[n].shape[:2]
        if x+w+pad>W: x=pad; y+=rowh+pad; rowh=0
        pos[n]=(x,y,w,h); x+=w+pad; rowh=max(rowh,h)
    Hh=y+rowh+pad; A=np.zeros((Hh,W,4),np.uint8)
    for n,(x,y,w,h) in pos.items(): A[y:y+h,x:x+w]=cuts[n]
    # bleed the colour of the nearest drawn pixel into the transparent padding (alpha stays 0), so mip levels do not pick up black
    op=A[...,3]>8; idx=ndi.distance_transform_edt(~op,return_distances=False,return_indices=True)
    A[...,:3]=A[idx[0],idx[1],:3]
    return A,pos
def uri(A):
    b=io.BytesIO(); Image.fromarray(A,'RGBA').save(b,'WEBP',lossless=True,quality=100,method=6,exact=True); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(), len(b.getvalue())
A,pos=pack(col); Image.fromarray(A,'RGBA').save(OUT+'/furn_atlas.png')
u,nb=uri(A); print('atlas',A.shape,nb,'bytes')
json.dump(dict(uri=u,W=A.shape[1],H=A.shape[0],cells=pos),open(OUT+'/furn_atlas.json','w'))
