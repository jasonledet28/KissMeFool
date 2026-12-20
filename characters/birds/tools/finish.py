#!/usr/bin/env python3
"""Build all 20, the overview sheet, index.json and the README table."""
import json, numpy as np, birds
from rig import *
S=2; PADC=10
rows=[]; idx=[]; nf=0; cells=[]
for i in sorted(birds.B):
    r,exp=birds.B[i](); doc=r.export(); fl=r.check(exp)
    for f in fl: print('FAIL bird %d: %s'%(i,f)); nf+=1
    # game sprite, recoloured the way the game does
    g=np.array(Image.open('/tmp/map/agent_birds/_work/game_%02d.png'%i).convert('LA')).astype(float); d=(255-g[...,0])/255; a=g[...,1]/255
    rgb=PAPER[None,None,:]*(1-d[...,None])+INKC[None,None,:]*d[...,None]; ys,xs=np.nonzero(a>0.2)
    gs=np.dstack([rgb/255*a[...,None],a])[ys.min()-4:ys.max()+5,xs.min()-4:xs.max()+5]
    panels=[gs,r.original(pad=14),r.render(pad=14),r.render(r.test_pose(),pad=30)[16:]]
    ims=[Rig.on_bg(p,scale=S) for p in panels]; H=max(m.height for m in ims); W=sum(m.width for m in ims)+PADC*3
    cell=Image.new('RGB',(W,H+34),BG); x=0; dr=ImageDraw.Draw(cell)
    for m,t in zip(ims,('game today','sheet drawing','rig rest','pose test')):
        cell.paste(m,(x,34+H-m.height)); dr.text((x+4,20),t,fill=(90,90,90)); x+=m.width+PADC
    dr.text((4,4),'bird %d  %s  -  %s  (%d parts)'%(i,r.name,r.status,len(r.order)),fill=(0,0,0)); cells.append(cell)
    P=doc['parts']; mir=[k for k in P if P[k]['mirror_of']]
    rows.append('| %d | %s | %s | %s | %s | %s | %s |'%(i,r.name,r.status,', '.join(r.order),', '.join('%s = %s mirrored'%(k,P[k]['mirror_of']) for k in mir) or '-',r.fused or '-',' / '.join(r.notes) or '-'))
    idx.append(dict(bird_index=i,name=r.name,status=r.status,json='bird_%02d_%s/%s_parts.json'%(i,r.name,r.name),pose='bird_%02d_%s/pose.png'%(i,r.name),parts=len(r.order),standing_height_px=doc['standing_height_px'],world_height=doc['world_height'],anim=doc['anim'],facing=doc['facing']))
json.dump(idx,open(OUT+'index.json','w'),indent=1)
cols=2; cw=max(c.width for c in cells)+20; rh=[max(c.height for c in cells[k:k+cols])+16 for k in range(0,len(cells),cols)]
sheet=Image.new('RGB',(cw*cols,sum(rh)),BG); y=0
for k in range(0,len(cells),cols):
    for j,c in enumerate(cells[k:k+cols]): sheet.paste(c,(j*cw+10,y+8))
    y+=rh[k//cols]
sheet.save(OUT+'all_poses_birds.png'); print('overview',sheet.size)
open(OUT+'_work/table.md','w').write('\n'.join(rows)); print(nf,'FAIL lines')
