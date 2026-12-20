"""The hoop tree guard drawn round the second tree of the tree sheet (7797096a), cut as a flat card: its ink, and the stretch of trunk it crosses.
Sheet scale as the tree cards: 60 px a unit, ground at y 486, this tree's pit at x 390 (treelab/cards/make_cards.py)."""
import sys, json, io, base64, colorsys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
im=np.asarray(Image.open('/mnt/user-data/uploads/7797096a-image.png').convert('RGB')).astype(float)
X0,X1,Y0,Y1=333,438,444,487      # the guard's box; the row below 487 is the sheet's ground line
sub=im[Y0:Y1,X0:X1]; lum=sub.mean(axis=2)
mx=sub.max(axis=2); mn=sub.min(axis=2); sat=(mx-mn)/np.maximum(mx,1)
ink=lum<120
wood=(sat>0.22)&(lum<215); cols=np.arange(X0,X1); wood[:,(cols<378)|(cols>401)]=False
wood=ndi.binary_closing(wood|ink,iterations=1)&ndi.binary_fill_holes(wood|ink)&np.tile((cols>=378)&(cols<=401),(Y1-Y0,1))
lab,n=ndi.label(ink,structure=np.ones((3,3))); sz=ndi.sum(ink,lab,range(1,n+1)); keep=np.zeros(n+1,bool); keep[1:]=sz>=8; ink=keep[lab]
solid=ink|wood
alpha=np.where(solid,1.0,np.clip((170-lum)/50,0,1)*ndi.binary_dilation(solid,iterations=1))
rgb=sub.copy(); idx=ndi.distance_transform_edt(~solid,return_distances=False,return_indices=True); rgb[~solid]=sub[idx[0][~solid],idx[1][~solid]]
rgba=np.dstack([rgb,alpha*255]).astype(np.uint8)
Image.fromarray(rgba).save(sys.argv[1]+'/guard.png')
b=io.BytesIO(); Image.fromarray(rgba).save(b,'PNG',optimize=True)
PPU=60.0
json.dump(dict(uri='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode(),w=(X1-X0)/PPU,h=(Y1-Y0)/PPU,cx=((X0+X1)/2-390)/PPU,cy=(486-(Y0+Y1)/2)/PPU),open(sys.argv[1]+'/guard.json','w'))
B=Image.new('RGBA',(X1-X0,Y1-Y0),(120,150,220,255)); B.alpha_composite(Image.fromarray(rgba)); B.resize(((X1-X0)*8,(Y1-Y0)*8),Image.NEAREST).save(sys.argv[1]+'/../work/guard_dbg.png')
