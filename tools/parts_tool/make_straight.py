"""The owner's straight mouth (kit/lib/mouths/mouth_straight.png) made into a game mouth cell the same way the kit builder makes the
others: scaled, its line re-weighted to the characters' 2.6 px, centred pivot. Scale: its ink as wide as the kit's smile (about 20 px)."""
import sys,json,numpy as np
from PIL import Image
from scipy import ndimage as ndi
src,out=sys.argv[1],sys.argv[2]
SS=4;PAD=3;KIT_STROKE=5.0;PAPER=np.array((250,245,236),np.float32);INK=np.array((14,12,10),np.float32)
src_=open('/home/claude/kissmefool/characters/kit/tools/build_kit.py').read()
i=src_.index('def render(');j=src_.index('cells = {}')
exec(src_[i:j])
a=np.asarray(Image.open(src).convert('RGBA'),np.float32);al=a[...,3]/255
bb=Image.open(src).getbbox();sc=20.0/(bb[2]-bb[0])
img=render(al,np.zeros_like(al),sc,2.6)
im=Image.fromarray(img,'RGBA');bb2=im.getbbox();im.save(out)
json.dump({'w':im.width,'h':im.height,'pivot':[round((bb2[0]+bb2[2])/2,2),round((bb2[1]+bb2[3])/2,2)],'scale':sc},open(out+'.json','w'))
b=im.getbbox();im=im.crop((b[0]-3,b[1]-3,b[2]+3,b[3]+3));im.save(out);json.dump({"w":im.width,"h":im.height,"pivot":[im.width/2,im.height/2]},open(out+".json","w"));print(im.size)
