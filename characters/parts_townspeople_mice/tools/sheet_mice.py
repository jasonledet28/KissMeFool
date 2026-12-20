#!/usr/bin/env python3
import sys, json; sys.path.insert(0,'/tmp/map/agent_parts3/tools')
from PIL import Image, ImageDraw
import mice10, split_rig, check_all
R='/tmp/map/agent_parts3/'
BG=(214,226,200)
cells=[]
for i in range(10):
    n=mice10.NAMES[i]; J=json.load(open(R+'mice/%s/%s_parts.json'%(n,n))); gv=mice10.game_views(i); ims=[]; lab=[]
    for vi,v in enumerate(('front','side','back')):
        p=Image.open(R+'mice/%s/pose_%s_1x.png'%(n,v)); g=gv[vi]; g=g.resize((int(g.width*p.height/g.height*0.92),int(p.height*0.92)),Image.LANCZOS)
        ims+= [g,p]; lab+=['game '+v,'rig '+v]
    W=sum(m.width for m in ims)+8*len(ims)+8; H=max(m.height for m in ims)+50
    c=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(c); x=8
    for m,l in zip(ims,lab): c.paste(m,(x,H-m.height-18)); d.text((x,18),l,fill=(90,90,90)); x+=m.width+8
    d.text((6,3),'%d  %s'%(33+i,mice10.GAME[i]),fill=(0,0,0)); d.text((8,H-15),'arms fixed'+('  (front: cloak hides the legs, as in the game drawing)' if i==4 else ''),fill=(150,60,0)); cells.append(c)
rows=[cells[k:k+2] for k in range(0,10,2)]
c2=[]
for k in sorted(split_rig.NAMES):
    n=split_rig.NAMES[k][0]; J=json.load(open(R+'mice/%s/%s_parts.json'%(n,n))); g=Image.open(GS).convert('RGB').crop(split_rig.fbox(k)) if False else None
    x0,y0,x1,y1=J['source']['region']; g=Image.fromarray(split_rig.S[y0:y1,x0:x1]); p=Image.open(R+'mice/%s/pose_front_1x.png'%n)
    S_=1.5; g=g.resize((int(g.width*S_),int(g.height*S_)),Image.LANCZOS); p=p.resize((int(p.width*S_),int(p.height*S_)),Image.LANCZOS)
    W=g.width+p.width+24; H=max(g.height,p.height)+50; c=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(c)
    c.paste(g,(8,H-g.height-18)); c.paste(p,(g.width+16,H-p.height-18)); d.text((6,3),'%d  %s'%(k,J['game_name']),fill=(0,0,0)); d.text((8,18),'game front',fill=(90,90,90)); d.text((g.width+16,18),'rig front',fill=(90,90,90)); d.text((8,H-15),J['status'],fill=(150,60,0)); c2.append(c)
rows+=[c2[k:k+5] for k in range(0,20,5)]
W=max(sum(c.width for c in r) for r in rows); H=sum(max(c.height for c in r) for r in rows)+44
S=Image.new('RGB',(W,H),BG); d=ImageDraw.Draw(S); y=4
d.text((8,y),'MICE 33-42: parts from the owner\'s 3-view mouse parts sheet.   MICE 43-62: split rigs cut from each mouse\'s own game drawing (head, body, two legs with shoes, tail).',fill=(160,0,0)); y+=18
for r in rows:
    x=0; h=max(c.height for c in r)
    for c in r: S.paste(c,(x,y+h-c.height)); x+=c.width
    y+=h
S.save(R+'all_poses_mice.png'); print(S.size)
for k,rws in enumerate((rows[:5],rows[5:])):
    h=sum(max(c.height for c in r) for r in rws); T=Image.new('RGB',(W,h),BG); y=0
    for r in rws:
        x=0; hh=max(c.height for c in r)
        for c in r: T.paste(c,(x,y+hh-c.height)); x+=c.width
        y+=hh
    T.save(R+'_work/mice_part%d.png'%k)
check_all.run()
