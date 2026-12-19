import json, sys; sys.path.insert(0,'/tmp/map/agent_parts3/tools')
from PIL import Image, ImageDraw
from src import *
R='/tmp/map/agent_parts3/'
G=Image.open(GUIDE).convert('RGBA')
GB={20:('FLOWER GIRL',(296,62,412,340)),21:('ROBOT',(556,62,652,340)),22:('MAN W/ HAT',(1808,62,1900,340)),23:('FLOWER FACE',(1998,62,2090,340)),24:('ONE-EYE',(212,430,302,705)),25:('CLOUD HAIR',(390,430,484,705)),
    26:('FISH',(574,430,664,705)),27:('TREE',(1150,430,1250,705)),28:('MONSTER / HORNED',(764,430,856,705),(1350,430,1450,705)),29:('PLANET',(950,430,1046,705)),30:('HOUSE',(1550,430,1646,705)),31:('HAND HEAD',(1744,430,1836,705)),32:('DINO',(1950,430,2056,705)),6:None}
names={6:'curly_boy',**{k:v[0] for k,v in PEOPLE.items()}}
cells=[]
for k in sorted(names):
    n=names[k]; J=json.load(open(R+'people/%s/%s_parts.json'%(n,n)))
    o=Image.open(R+'people/%s/original_front.png'%n).convert('RGB'); p=Image.open(R+'people/%s/pose_1x.png'%n).convert('RGB')
    sc=230/o.height if k==6 else 1.0
    if sc!=1: o=o.resize((int(o.width*sc),int(o.height*sc)),Image.LANCZOS); p=p.resize((int(p.width*sc),int(p.height*sc)),Image.LANCZOS)
    gs=[]
    if GB[k]:
        for b in GB[k][1:]:
            g=G.crop(b); bg=Image.new('RGBA',g.size,(250,245,236,255)); bg.alpha_composite(g); gs.append(bg.convert('RGB'))
    ims=[o]+gs+[p]; W=sum(i.width for i in ims)+12*(len(ims)+1); H=max(i.height for i in ims)+46
    c=Image.new('RGB',(W,H),(214,226,200)); d=ImageDraw.Draw(c); x=12
    for i,im in enumerate(ims):
        c.paste(im,(x,H-im.height-6)); d.text((x,30),'game drawing' if i==0 else ('RIG' if i==len(ims)-1 else 'new sheet'),fill=(90,90,90)); x+=im.width+12
    d.text((8,4),'%d  %s  (%s)%s'%(k,J['game_name'],n.replace('_',' '),'' if not GB[k] else '  new sheet: '+GB[k][0]),fill=(0,0,0)); d.text((8,16),J['rigidity'],fill=(150,60,0))
    cells.append(c)
rows=[cells[:5],cells[5:10],cells[10:]]
W=max(sum(c.width for c in r) for r in rows); H=sum(max(c.height for c in r) for r in rows)
S=Image.new('RGB',(W,H),(214,226,200)); y=0
for r in rows:
    x=0; h=max(c.height for c in r)
    for c in r: S.paste(c,(x,y+h-c.height)); x+=c.width
    y+=h
S=S.resize((S.width*2,S.height*2),Image.LANCZOS); S.save(R+'all_poses_people.png'); print(S.size)
