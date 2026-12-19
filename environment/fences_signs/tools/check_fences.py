import json, numpy as np
from PIL import Image, ImageDraw
D='/tmp/map/agent_fences_signs'
meta=json.load(open(D+'/fences/fences_manifest.json'))
src=Image.open('/mnt/user-data/uploads/db409a47-image.png').convert('RGB')
cw=500; ch=235; pad=8
cols=2; rows=(len(meta)+1)//2
S=Image.new('RGB',(cols*(2*cw+pad*3),rows*(ch+22)+10),(60,70,80))
dr=ImageDraw.Draw(S)
bg=(70,110,150)
diffs=[]
for k,m in enumerate(meta):
    r,c=divmod(k,cols); x=c*(2*cw+pad*3)+pad; y=r*(ch+22)+22
    x0,y0,x1,y1=m['sheet_box']
    sc=src.crop((x0,y0,x1+1,y1+1))
    cut=Image.open(f"{D}/fences/{m['name']}.png")
    assert cut.size==sc.size
    tile=Image.new('RGB',cut.size,bg); tile.paste(cut,(0,0),cut)
    # pixel check: where alpha=255 the colours must equal source except defringed edge
    a=np.asarray(cut)[...,3]>0; diff=(np.abs(np.asarray(cut)[...,:3].astype(int)-np.asarray(sc).astype(int)).max(axis=2))
    inner=a&(diff==0); diffs.append((m['n'],round(100*inner.sum()/a.sum(),1)))
    S.paste(sc,(x,y)); S.paste(tile,(x+cw+pad,y))
    dr.text((x,y-16),f"{m['n']:02d} {m['name']}  {m['w']}x{m['h']}  aspect {m['aspect']}   [left: sheet crop | right: cut over blue]",fill=(255,255,255))
S.save(D+'/fences/check_sheet_fences.png'); print(S.size); print(diffs)
