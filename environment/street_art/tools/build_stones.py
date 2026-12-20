"""Gravestone and mausoleum cards (already the owner's sheets b11b0fb9 / 5d1b0be4, cut by an earlier agent): the paper-white stone is tinted
a pale stone grey. Same pixels, same size; ink untouched."""
import sys, os, re, json, io, base64
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from extract_signs import img, inside_of
from cutlib import regions, tint, debug_sheet
from palette import PAL as P
s=open('/tmp/map/publish/next/m32.html',encoding='utf-8').read()
res=[]; A=[]; B=[]
for name in ('STONE_CARDS','MAUSO_CARDS'):
    i=s.index('const '+name+'=['); j=s.index('\n',i); line=s[i:j]
    uris=re.findall(r"uri:'([^']+)'",line); print(name,len(uris))
    for n,u in enumerate(uris):
        r=img(u).copy(); ins=inside_of(r); lab=ins.astype(int)   # one flat tint over all the stone: the game's stone grey at half strength (#e0dcd1), so the carving stays readable
        t=tint(r,ins,lab,{},'#e0dcd1')
        b=io.BytesIO(); Image.fromarray(t,'RGBA').save(b,'WEBP',lossless=True,quality=100,method=6,exact=True)
        res.append(dict(old=u,new='data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode(),name=f'{name}[{n}]'))
        sm=lambda a:np.asarray(Image.fromarray(a).resize((a.shape[1]//3,a.shape[0]//3),Image.LANCZOS))
        A.append((f'{name[:5]}{n}',sm(t),[])); B.append((f'{name[:5]}{n}',sm(r),[]))
json.dump(res,open(sys.argv[1]+'/stones_tinted.json','w'))
debug_sheet(A,sys.argv[2]+'/stones_colour.png',1); debug_sheet(B,sys.argv[2]+'/stones_plain.png',1)
print(sum(len(r['old']) for r in res),'->',sum(len(r['new']) for r in res))
