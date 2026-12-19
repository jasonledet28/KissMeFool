import json, numpy as np
from PIL import Image, ImageDraw
D='/tmp/map/agent_fences_signs'
meta=json.load(open(D+'/signs/signs_manifest.json'))
src=Image.open('/mnt/user-data/uploads/cdfdc669-image.png').convert('RGB')
pad=10; bg=(70,110,150)
tw=sum(m['w']*2+pad*2 for m in meta)
Hh=max(m['h'] for m in meta)+30
# two rows: signs 1-6, 7-11
rows=[meta[:6],meta[6:]]
Wd=max(sum(2*m['w']+3*pad for m in r) for r in rows)
S=Image.new('RGB',(Wd,2*Hh),(60,70,80)); dr=ImageDraw.Draw(S)
for ri,r in enumerate(rows):
    x=pad
    for m in r:
        x0,y0,x1,y1=m['sheet_box']; sc=src.crop((x0,y0,x1+1,y1+1))
        cut=Image.open(f"{D}/signs/{m['name']}.png"); assert cut.size==sc.size
        t=Image.new('RGB',cut.size,bg); t.paste(cut,(0,0),cut)
        y=ri*Hh+24
        S.paste(sc,(x,y)); S.paste(t,(x+m['w']+pad,y))
        dr.text((x,y-18),f"{m['n']:02d} {m['name'][7:]} {m['w']}x{m['h']} a={m['aspect']}",fill=(255,255,255))
        x+=2*m['w']+3*pad
S.save(D+'/signs/check_sheet_signs.png'); print(S.size)
