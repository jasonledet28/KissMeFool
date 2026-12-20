"""The kit's mouth shapes, made from the owner's files exactly as the kit builder makes them (kit/tools/build_kit.py): scaled by 0.5
(the small o 0.31, the straight mouth to the smile's width), the line re-weighted to the characters' 2.6 px, 3 px of room round it.
Pivot: the middle of the drawing, or for open and laugh the top line (they hang from the head's own mouth line)."""
import os,json,numpy as np
from PIL import Image
from scipy import ndimage as ndi
SS=4;PAD=3;KIT_STROKE=5.0;PAPER=np.array((250,245,236),np.float32);INK=np.array((14,12,10),np.float32);FACE_S=0.5
_src=open('/home/claude/kissmefool/characters/kit/tools/build_kit.py').read()
exec(_src[_src.index('def render('):_src.index('cells = {}')])
MOUTH_FILES={'smile':('kit/lib/face_parts/smile_mouth.png','c'),'open':('kit/lib/face_parts/open_happy_mouth.png','t'),'oh':('kit/lib/face_parts/surprised_mouth.png','c'),
  'sad':('kit/lib/face_parts/sad_mouth.png','c'),'laugh':('kit/lib/face_parts/laughing_mouth.png','t'),'o':('kit/lib/mouths/mouth_small_o.png','c'),'straight':('kit/lib/mouths/mouth_straight.png','c')}
def make_mouth(shape,PD):
    f,anchor=MOUTH_FILES[shape]; im=Image.open(os.path.join(PD,f)).convert('RGBA'); a=np.asarray(im,np.float32); al=a[...,3]/255
    bb=im.getbbox() or (0,0,im.width,im.height)
    sc=FACE_S*(0.62 if shape=='o' else 1)
    if shape=='straight': sc=20.0/max(1,bb[2]-bb[0])
    if shape=='straight': W,H=im.size
    cell=Image.fromarray(render(al,np.zeros_like(al),sc,2.6),'RGBA')
    W,H=im.size
    piv=(W/2,H/2) if anchor=='c' else (W/2,4)      # as the kit builder: the picture's middle, or 4 px down from its top
    px,py=piv[0]*sc+PAD,piv[1]*sc+PAD
    cb=cell.getbbox() if shape=='straight' else None     # the straight mouth's file has room round it: trim to the drawing plus 3 px
    if cb:
        x0,y0=max(0,cb[0]-PAD),max(0,cb[1]-PAD); cell=cell.crop((x0,y0,min(cell.width,cb[2]+PAD),min(cell.height,cb[3]+PAD))); px-=x0; py-=y0
    return cell,[round(px,3),round(py,3)]
SHAPES=list(MOUTH_FILES)
