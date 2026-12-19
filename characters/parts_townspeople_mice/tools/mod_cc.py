import numpy as np, cv2
from PIL import Image, ImageDraw
M2='/mnt/user-data/uploads/9f219bd0-image.png'
A2=np.array(Image.open(M2).convert('RGBA'))
solid2=A2[...,3]>=200
n2,lab2,st2,cen2=cv2.connectedComponentsWithStats(solid2.astype(np.uint8),connectivity=8)
comps2=[dict(id=i,x=int(st2[i,0]),y=int(st2[i,1]),w=int(st2[i,2]),h=int(st2[i,3]),area=int(st2[i,4]),cx=float(cen2[i,0]),cy=float(cen2[i,1])) for i in range(1,n2) if st2[i,4]>=25]
if __name__=='__main__':
    im=Image.new('RGBA',(A2.shape[1],A2.shape[0]),(200,215,190,255)); im.alpha_composite(Image.fromarray(A2)); im=im.convert('RGB').resize((A2.shape[1]*2,A2.shape[0]*2),Image.LANCZOS); d=ImageDraw.Draw(im)
    for c in comps2:
        d.rectangle((c['x']*2,c['y']*2,(c['x']+c['w'])*2,(c['y']+c['h'])*2),outline=(255,0,0)); d.text((c['x']*2+2,c['y']*2+2),str(c['id']),fill=(0,0,255))
    im.crop((0,420,3072,1280)).save('/tmp/map/agent_parts3/_work/mod_a.png'); im.crop((0,1150,3072,2048)).save('/tmp/map/agent_parts3/_work/mod_b.png'); print(len(comps2))
