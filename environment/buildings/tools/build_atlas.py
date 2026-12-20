"""Pack the cut buildings into one atlas. Each tile gets an 8 px gutter: alpha 0, colour pushed out from the tile's own
edge pixels (so filtering and mip levels never pull in a neighbour or a dark fringe). Writes work/fc_atlas.webp + fc_man.json."""
import numpy as np, json, io, base64
from PIL import Image
from scipy import ndimage
W='/tmp/map/agent_art_buildings/work/'
M=json.load(open(W+'tiles.json'))
ROWS=['b%02d'%i for i in range(1,18)]
SHOPS=['bodega','pizza','laundro','barber','deli','gallery','records','plants','books']
USE=ROWS+['fire','apt']+SHOPS
SL={'b01':(196,306),'b06':(186,300),'b07':(207,310),'b08':(160,245),'b11':(166,263),'b12':(199,310),'b15':(210,307),'b16':(168,254),
    'apt':(103,189),'fire':(122,235)}
WT={1:6.75,2:6.55,3:7.05,4:6.85,5:6.35,6:6.75,7:7.05,8:6.85,9:5.85,10:6.35,11:6.10,12:7.10,13:6.95,14:6.60,15:6.95,16:6.40}   # the game's BS_WALL_TOP (units)
G=8; AW=2048
def bleed(rgba,n=G+2):
    a=rgba[...,3]>0; rgb=rgba[...,:3].copy()
    idx=ndimage.distance_transform_edt(~a,return_distances=False,return_indices=True)
    rgb=rgb[idx[0],idx[1]]
    return np.dstack([rgb,rgba[...,3]])
tiles={}
for n in USE:
    im=np.asarray(Image.open(W+'tiles/'+n+'.png').convert('RGBA'))
    pad=np.zeros((im.shape[0]+2*G,im.shape[1]+2*G,4),np.uint8); pad[G:-G,G:-G]=im
    tiles[n]=bleed(pad)
order=sorted(USE,key=lambda n:-tiles[n].shape[0])
x=y=rowh=0; pos={}
for n in order:
    h,w=tiles[n].shape[:2]
    if x+w>AW: x=0; y+=rowh; rowh=0
    pos[n]=(x,y); x+=w; rowh=max(rowh,h)
AH=y+rowh; print('atlas',AW,AH)
AHP=1
while AHP<AH: AHP*=2
A=np.zeros((AHP,AW,4),np.uint8)
for n in order:
    px,py=pos[n]; h,w=tiles[n].shape[:2]; A[py:py+h,px:px+w]=tiles[n]
A=bleed(A,4096)          # every transparent texel carries its nearest drawing's colour
img=Image.fromarray(A,'RGBA'); img.save(W+'fc_atlas.png')
man={'AW':AW,'AH':AHP,'S':55,'t':{}}
for n in USE:
    px,py=pos[n]; m=M[n]; a=tiles[n][G:-G,G:-G,3]; h,w=a.shape
    cols=[c for c in range(int(m['cx']-112),int(m['cx']+112)) if 0<=c<w]
    tops=np.array([h-int(np.argmax(a[:,c]>0)) for c in cols])
    if n in ROWS:
        tid=int(n[1:]); wt=round(WT[tid]*55) if tid in WT else int(np.median(tops))
    else: wt=int(np.percentile(tops,30))
    e=[px+G,py+G,w,h,round(m['cx'],1),int(wt),int(tops.min())]
    if n in SL: e+=list(SL[n])
    man['t'][n]=e
    print(n,e, 'tops pct',np.percentile(tops,[0,30,50,90]).astype(int))
json.dump(man,open(W+'fc_man.json','w'),separators=(',',':'))
for q in (90,94):
    b=io.BytesIO(); img.save(b,'WEBP',quality=q,method=6,exact=True); print('webp q',q,len(b.getvalue()),'b64',len(b.getvalue())*4//3)
    open(W+'fc_atlas_q%d.webp'%q,'wb').write(b.getvalue())
b=io.BytesIO(); img.save(b,'WEBP',lossless=True,method=6,exact=True); print('lossless',len(b.getvalue())); open(W+'fc_atlas_ll.webp','wb').write(b.getvalue())
