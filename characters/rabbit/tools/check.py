import json, numpy as np
from PIL import Image, ImageDraw
OUT='/tmp/map/agent_rabbit_parts/'
J=json.load(open(OUT+'rabbit_parts.json')); P=J['parts']
sheet=Image.open('/tmp/map/rig/sheet_original.png').convert('RGB')
S=4
cx0,cy0,cx1,cy1=60,335,250,665
W,H=cx1-cx0,cy1-cy0
def bg(w,h,col=(214,226,200)): return Image.new('RGB',(w,h),col)
def panel(title,img): 
    im=img.copy(); d=ImageDraw.Draw(im); d.rectangle((0,0,im.width,22),fill=(30,30,30)); d.text((6,5),title,fill=(255,255,255)); return im
def up(im): return im.resize((im.width*S,im.height*S),Image.NEAREST)
# 1 original crop
p1=sheet.crop((cx0,cy0,cx1,cy1))
# 2 reassembled at sheet positions, on map-green, paper variant
def place(variant,rest=False,base=None):
    c=base or bg(W,H)
    c=c.convert('RGBA')
    for n in J['draw_order']:
        p=P[n]; part=Image.open(OUT+p['file' if variant=='paper' else 'file_ink'])
        b=p['sheet_box']; x,y=b['x']-cx0,b['y']-cy0
        if rest:
            x=round(x+p['rest_offset_from_sheet']['dx']); y=round(y+p['rest_offset_from_sheet']['dy'])
        c.alpha_composite(part,(x,y))
    return c.convert('RGB')
# 3 parts laid out separately (spaced), with box + pivot
def layout():
    names=J['draw_order']; pad=10
    cols=4; cw=max(P[n]['size'][0] for n in names)+pad; ch=max(P[n]['size'][1] for n in names)+pad+12
    rows=(len(names)+cols-1)//cols
    c=bg(cols*cw,rows*ch,(214,226,200)); d=ImageDraw.Draw(c)
    for i,n in enumerate(names):
        p=P[n]; part=Image.open(OUT+p['file']); X=(i%cols)*cw+pad//2; Y=(i//cols)*ch+pad//2+10
        c.paste(part,(X,Y),part)
        d.rectangle((X-1,Y-1,X+part.width,Y+part.height),outline=(200,60,60))
        jx,jy=p['joint_local']['x'],p['joint_local']['y']; d.ellipse((X+jx-2,Y+jy-2,X+jx+2,Y+jy+2),outline=(0,90,255),fill=(255,255,0))
        d.text((X,Y-10),n,fill=(0,0,0))
    return c
import sys
panels=[up(panel('ORIGINAL sheet crop',p1)),
        up(panel('PAPER cut, at sheet positions',place('paper'))),
        up(panel('diff |orig-reassembled| x1 (white=differs)',None)) if False else None]
# lost-ink test: any original ink pixel (lum<235) in the crop that no part covers
cov=np.zeros((H,W),bool)
for n in J['draw_order']:
    p=P[n]; b_=p['sheet_box']; al=np.array(Image.open(OUT+p['file']))[:,:,3]>0
    cov[b_['y']-cy0:b_['y']-cy0+b_['h'],b_['x']-cx0:b_['x']-cx0+b_['w']]|=al
Lc=np.array(p1.convert('L')).astype(int)
lost=(Lc<235)&~cov
# ignore the label pill/divider (not part of the rabbit): x>=240 or y<342
lost[:, 240-cx0:]=False; lost[:342-cy0,:]=False
print('ink pixels (lum<235) in rabbit area not covered by any part:',int(lost.sum()),'of',int(((Lc<235)).sum()))
ys,xs=np.where(lost); print(list(zip((xs+cx0).tolist(),(ys+cy0).tolist()))[:40])
dd=np.array(p1).copy(); dd[lost]=(255,0,0); dd[~lost&(Lc<235)]=(120,120,120)
dimg=Image.fromarray(dd)
sheet1=Image.new('RGB',(W*S*3,H*S+0),(255,255,255))
sheet1.paste(up(p1),(0,0)); sheet1.paste(up(place('paper')),(W*S,0)); sheet1.paste(up(dimg),(2*W*S,0))
sheet1.save(OUT+'check_1_original_vs_reassembled.png')
lay=layout(); lay=lay.resize((lay.width*3,lay.height*3),Image.NEAREST); lay.save(OUT+'check_2_parts_separate.png')
rp=up(place('paper',rest=True)); rp.save(OUT+'check_3_rest_pose_estimate.png')
ink=up(place('ink')); ink.save(OUT+'check_4_ink_variant_on_green.png')
# combined sheet
tot=Image.new('RGB',(W*S*3, H*S+lay.height+40),(255,255,255))
d=ImageDraw.Draw(tot)
tot.paste(sheet1,(0,0)); tot.paste(lay,(0,H*S+20))
d.text((4,4),'LEFT: original crop | MID: parts reassembled at sheet positions (paper cut on green) | RIGHT: original ink (grey) with any UNCOVERED ink in red',fill=(200,0,0))
d.text((4,H*S+4),'PARTS SEPARATE: red=part box, yellow/blue dot=joint (pivot)',fill=(200,0,0))
tot.save(OUT+'check_sheet.png')
