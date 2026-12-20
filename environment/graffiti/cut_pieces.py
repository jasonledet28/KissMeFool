#!/usr/bin/env python3
"""Cut the owner's sticker sheet into its separate pieces by alpha. No pixel is redrawn: each piece keeps the sheet's own colour and alpha.
Only the colour hidden under transparent / soft-edge pixels is replaced by the nearest solid colour of the same piece (edge bleed),
so no halo of the sheet's dark background shows on a wall. usage: cut_pieces.py"""
import json, os
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
HERE=os.path.dirname(os.path.abspath(__file__))
SHEET='/mnt/user-data/uploads/4e613cc7-image.png'
a=np.array(Image.open(SHEET)); A=a[...,3]; m=A>8
lab,k=ndi.label(m,structure=np.ones((3,3))); idx=np.arange(1,k+1)
area=ndi.sum(m,lab,idx); com=np.array(ndi.center_of_mass(m,lab,idx)); sl=ndi.find_objects(lab)
main=[i for i in idx if area[i-1]>2500]
# names by where the main component's centre is on the sheet (x0,y0,x1,y1 boxes read off the sheet)
NAMES=[('bk',0,0,440,340),('ghost',420,20,600,300),('skull',600,90,740,300),('smiley',740,80,910,300),('crown_a',915,50,1095,220),
 ('star_cream',1100,85,1210,185),('star_gold_a',1040,185,1150,300),('heart_a',1205,45,1365,300),('tag',1340,95,1536,205),('arrow_cream',1310,205,1500,320),
 ('sun',20,330,330,590),('cloud_a',290,375,580,560),('skyline',585,345,925,575),('train',930,390,1395,580),('star_rays',1380,350,1536,560),
 ('ghost_cap',0,585,275,950),('ghost_crown',262,600,435,900),('boombox',435,655,730,870),('crown_b',720,600,930,860),('heart_b',940,615,1105,800),
 ('star_gold_b',1120,610,1240,720),('star_gold_c',1275,625,1385,735),('star_gold_d',1400,625,1505,730),('arrow_gold',1060,730,1250,850),
 ('cloud_b',1225,735,1525,925),('cloud_c',100,900,400,1005),('cloud_d',450,870,745,1005),('cloud_e',810,850,1140,1010)]
# loose marks (rays) that belong to a piece but do not touch it: every small component whose centre is in the box goes to that piece
RAYS={'bk':(60,0,220,60),'sun':(15,325,335,600),'star_rays':(1375,345,1536,470),'crown_b':(715,595,915,720)}
owner={}
for i in main:
    y,x=com[i-1]; hit=[n for n,x0,y0,x1,y1 in NAMES if x0<=x<x1 and y0<=y<y1]
    assert len(hit)==1,(i,x,y,hit,area[i-1]); assert hit[0] not in owner.values(),hit; owner[i]=hit[0]
assert len(owner)==len(NAMES),(len(owner),len(NAMES),set(n[0] for n in NAMES)-set(owner.values()))
# distance from every pixel to each main piece, for the small components (detached drops of a drip)
dist={i:ndi.distance_transform_edt(lab!=i) for i in main}
loose=[]
for i in idx:
    if i in owner: continue
    y,x=com[i-1]; r=[n for n,(x0,y0,x1,y1) in RAYS.items() if x0<=x<x1 and y0<=y<y1]
    if r: own=r[0]
    else:
        d={j:dist[j][lab==i].min() for j in main}; j=min(d,key=d.get)
        if d[j]>40: loose.append((int(i),int(x),int(y),int(area[i-1]),round(float(d[j]),1))); continue
        own=owner[j]
    owner[i]=own
print('components',k,'main',len(main),'left out',loose)
# colour bleed: pixels that are not solid take the colour of the nearest solid pixel of the same piece
man={}; os.makedirs(HERE+'/pieces',exist_ok=True)
for name in [n[0] for n in NAMES]:
    ids=[i for i,o in owner.items() if o==name]; pm=np.isin(lab,ids)
    ys,xs=np.where(pm); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; P=6
    y0,x0=max(0,y0-P),max(0,x0-P); y1,x1=min(a.shape[0],y1+P),min(a.shape[1],x1+P)
    sub=a[y0:y1,x0:x1].copy(); pmc=pm[y0:y1,x0:x1]; al=np.where(pmc,sub[...,3],0).astype(np.uint8)
    solid=al>=235
    _,(iy,ix)=ndi.distance_transform_edt(~solid,return_indices=True)
    rgb=sub[...,:3][iy,ix]
    out=np.dstack([rgb,al]); Image.fromarray(out).save('%s/pieces/%s.png'%(HERE,name))
    man[name]={'sheet_box':[int(x0),int(y0),int(x1),int(y1)],'w':int(x1-x0),'h':int(y1-y0),'parts':len(ids),'solid_px':int(solid.sum())}
json.dump(man,open(HERE+'/pieces/pieces.json','w'),indent=1)
# contact sheets on two wall colours
for bgname,bg in (('brick',(208,134,86)),('cream',(247,218,173))):
    names=list(man); cols=7; cw,ch=230,210; rows=(len(names)+cols-1)//cols
    sh=Image.new('RGB',(cols*cw,rows*ch),bg); dr=ImageDraw.Draw(sh)
    for q,n in enumerate(names):
        im=Image.open('%s/pieces/%s.png'%(HERE,n)); s=min((cw-16)/im.width,(ch-30)/im.height,1); im=im.resize((max(1,int(im.width*s)),max(1,int(im.height*s))),Image.LANCZOS)
        ox,oy=(q%cols)*cw+(cw-im.width)//2,(q//cols)*ch+6; sh.paste(im,(ox,oy),im); dr.text(((q%cols)*cw+6,(q//cols)*ch+ch-16),'%d %s %dx%d'%(q+1,n,man[n]['w'],man[n]['h']),fill=(0,0,0))
    sh.save('%s/pieces/contact_%s.png'%(HERE,bgname))
print(len(man),'pieces')
