#!/usr/bin/env python3
"""Cut every labelled part of the bird parts sheet into lib/ (as drawn: sheet alpha, ink and paper normalised to the game's colours)."""
import os, json, cv2, numpy as np
from PIL import Image, ImageDraw
from birdcut import SHEET, PAPER, INKC
OUT='/tmp/map/agent_birds/lib/'; os.makedirs(OUT,exist_ok=True)
A=np.array(Image.open(SHEET).convert('RGBA')); al=A[...,3]; g=cv2.cvtColor(A[...,:3],cv2.COLOR_RGB2GRAY).astype(float)
G={ # group: (box, label box, merge kx, ky, names, default pivot (fx,fy), pivot meaning)
 'bodies':((20,312,1015,448),(20,300,290,333),3,3,['pill','scallop_ball','teardrop','block','goose_neck','egg','oval','bean','circle','rounded_square','dot_triangle'],(0.5,1.0),'bottom centre (where the legs join)'),
 'heads':((1055,318,2172,448),(1055,300,1270,336),3,3,['round_beak_right','round_two_points','toucan','small_beak','round_on_neck','long_beak_left','round_beak_right_big','spike_crest','round_beak_right_2','round_two_points_neck','round_beak_left_neck','antenna_capsule'],(0.5,1.0),'bottom centre (neck)'),
 'eyes':((20,490,870,548),(0,0,0,0),14,6,['dots','bars','closed_arcs','closed_m','glasses','glasses_dark','happy_smile','happy_smile_2','closed_wave'],(0.5,0.5),'centre'),
 'accessories':((915,450,2172,574),(915,450,1190,484),4,4,['cap','aviator_goggles','scarf','crown','antennae_head','tuft_dots','tuft_dots_2','broccoli_top','fan_crest'],(0.5,1.0),'bottom centre (sits on the head)'),
 'wings':((20,612,490,705),(0,0,0,0),3,3,['leaf_arc','feathered','small_leaf','small_feathered','feathered_2'],(0.25,0.3),'near the blunt root end (a guess: set per bird)'),
 'patterns':((525,600,1010,705),(525,570,780,600),9,9,['stripes','spots','scallop_dots','dotted_triangle','flower'],(0.5,0.5),'centre'),
 'legs':((1055,612,1510,705),(0,0,0,0),3,3,['leg_1','leg_2','leg_3','leg_4','leg_5','leg_6'],(0.5,0.0),'top centre (hip)'),
 'extras':((1565,602,2172,705),(1565,570,1690,601),3,3,['scarf','flower','feather','egg','wing','tuft','ticks'],(0.5,0.5),'centre'),
}
man=[]; thumbs=[]
for grp,(box,lab,kx,ky,names,pv,pvn) in G.items():
    x0,y0,x1,y1=box; m=(al[y0:y1,x0:x1]>110)
    if lab[2]>lab[0] and lab[3]>y0: m[max(0,lab[1]-y0):lab[3]-y0,max(0,lab[0]-x0):lab[2]-x0]=False
    d=cv2.dilate(m.astype(np.uint8),np.ones((2*ky+1,2*kx+1),np.uint8))
    n,l,st,_=cv2.connectedComponentsWithStats(d,connectivity=8)
    items=[]
    for i in range(1,n):
        mm=(l==i)&m
        if mm.sum()<25: continue
        ys,xs=np.nonzero(mm); items.append((xs.min(),ys.min(),xs.max()+1,ys.max()+1,mm))
    items.sort(key=lambda t:t[0])
    if len(items)!=len(names): print('  !! %s: found %d pieces, expected %d'%(grp,len(items),len(names)))
    for k,(a,b,c,dd,mm) in enumerate(items):
        nm=names[k] if k<len(names) else 'extra_%d'%k
        a2,b2,c2,d2=max(0,a-2),max(0,b-2),min(x1-x0,c+2),min(y1-y0,dd+2)
        near=cv2.dilate(mm.astype(np.uint8),np.ones((5,5),np.uint8))[b2:d2,a2:c2]>0
        gg=g[y0+b2:y0+d2,x0+a2:x0+c2]; aa=al[y0+b2:y0+d2,x0+a2:x0+c2].astype(float)*near
        dark=np.clip((235-gg)/(235-45),0,1); core=cv2.dilate(((gg<205)&(aa>110)).astype(np.uint8),np.ones((3,3),np.uint8))>0; dark[~core]=0
        soft=aa<128; dark[soft]=1
        rgb=PAPER[None,None,:]*(1-dark[...,None])+INKC[None,None,:]*dark[...,None]
        im=np.dstack([rgb,aa]).clip(0,255).astype(np.uint8); fn='%s__%s.png'%(grp,nm); Image.fromarray(im).save(OUT+fn)
        h,w=im.shape[:2]
        man.append(dict(group=grp,name=nm,file=fn,sheet_box=dict(x=int(x0+a2),y=int(y0+b2),w=w,h=h),size=[w,h],pivot=dict(x=round(w*pv[0],1),y=round(h*pv[1],1)),pivot_meaning=pvn,
            use=('blink / expression swap for the eyes' if grp=='eyes' else 'spare / alternative drawing')))
        thumbs.append((grp,nm,im))
json.dump(dict(source=SHEET,note='pieces as drawn on the sheet (alpha from the sheet; ink and paper set to the rig colours). Pivots are defaults by group, not fitted to a bird.',parts=man),open(OUT+'manifest.json','w'),indent=1)
# contact sheet
S=3; x=10; y=10; rowh=0; W=2400; cs=Image.new('RGB',(W,4200),(214,226,200)); dr=ImageDraw.Draw(cs); last=None
for grp,nm,im in thumbs:
    if grp!=last:
        x=10; y+=rowh+(34 if last else 0); rowh=0; dr.text((10,y),grp.upper(),fill=(0,0,0)); y+=16; last=grp
    t=Image.fromarray(im).resize((im.shape[1]*S,im.shape[0]*S),Image.NEAREST)
    if x+max(t.width,90)+10>W: x=10; y+=rowh+18; rowh=0
    cs.paste(t,(x,y),t); dr.text((x,y+t.height+2),nm,fill=(60,60,60)); x+=max(t.width,len(nm)*6+6)+16; rowh=max(rowh,t.height+14)
cs.crop((0,0,W,y+rowh+16)).save(OUT+'contact_sheet.png'); print(len(man),'library pieces')
