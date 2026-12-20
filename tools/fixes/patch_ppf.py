#!/usr/bin/env python3
"""Level the rails of the Prospect Park West arrow fence so neighbouring panels meet. usage: patch_ppf.py IN OUT
The drawing's rails climb to the right (top 18 px, bottom 38 px over 462), so panels set side by side made a saw-tooth.
Each column is slid up or down (pickets stretch a few pixels between the rails); nothing is redrawn."""
import re,base64,io,sys
from PIL import Image
import numpy as np
s=open(sys.argv[1]).read()
m=re.search(r"const PPF_URI='data:image/png;base64,([^']+)'",s); assert m
im=Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGBA')
a=np.array(im).astype(np.float32); h,w=a.shape[:2]
TOP0,TOP1,BOT0,BOT1=83.5,65.5,223.5,184.5; TT,BT=(TOP0+TOP1)/2,(BOT0+BOT1)/2
out=np.zeros_like(a); ys=np.arange(h,dtype=np.float32)
for x in range(w):
    f=x/(w-1); t=TOP0+(TOP1-TOP0)*f; b=BOT0+(BOT1-BOT0)*f
    src=np.where(ys<=TT,ys+(t-TT),np.where(ys>=BT,ys+(b-BT),t+(ys-TT)*(b-t)/(BT-TT)))
    y0=np.floor(src).astype(int); fr=(src-y0)[:,None]
    ok=(y0>=0)&(y0+1<h); y0c=np.clip(y0,0,h-2)
    col=a[y0c,x]*(1-fr)+a[y0c+1,x]*fr; col[~ok]=0; out[:,x]=col
o=Image.fromarray(out.clip(0,255).astype(np.uint8)); o.save('ppf_level.png')
buf=io.BytesIO(); o.save(buf,'PNG')
s=s[:m.start(1)]+base64.b64encode(buf.getvalue()).decode()+s[m.end(1):]
open(sys.argv[2],'w').write(s); print('patched',sys.argv[2])
