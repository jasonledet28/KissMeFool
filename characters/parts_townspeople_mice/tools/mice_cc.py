import numpy as np, cv2, json
from PIL import Image, ImageDraw
M='/mnt/user-data/uploads/612c448b-image.png'
A=np.array(Image.open(M).convert('RGBA'))
solid=A[...,3]>=128
n,lab,st,cen=cv2.connectedComponentsWithStats(solid.astype(np.uint8),connectivity=8)
comps=[dict(id=i,x=int(st[i,0]),y=int(st[i,1]),w=int(st[i,2]),h=int(st[i,3]),area=int(st[i,4]),cx=float(cen[i,0]),cy=float(cen[i,1])) for i in range(1,n) if st[i,4]>=40]
if __name__=='__main__':
    im=Image.new('RGBA',(A.shape[1],A.shape[0]),(200,215,190,255)); im.alpha_composite(Image.fromarray(A)); im=im.convert('RGB').resize((A.shape[1]*2,A.shape[0]*2),Image.LANCZOS); d=ImageDraw.Draw(im)
    for c in comps:
        d.rectangle((c['x']*2,c['y']*2,(c['x']+c['w'])*2,(c['y']+c['h'])*2),outline=(255,0,0)); d.text((c['x']*2+2,c['y']*2+2),str(c['id']),fill=(0,0,255))
    im.crop((0,0,2172,1448)).save('/tmp/map/agent_parts3/_work/cc_a.png'); im.crop((2172,0,4344,1448)).save('/tmp/map/agent_parts3/_work/cc_b.png'); print(len(comps))
