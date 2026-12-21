import json, numpy as np
from PIL import Image, ImageDraw
j=json.load(open('man.json'));AI=Image.open('atlas.webp').convert('RGBA');A=np.array(AI).astype(int)
m=json.load(open('meas2.json'))
fix={'b08':dict(s=66,e=134,top=372,cheek_b=(50,150)), 'b09':None}
out={}
sheet=Image.new('RGB',(6*300,3*170),(90,90,90))
for i in range(1,18):
    name='b%02d'%i
    if name in fix and fix[name] is None: out[name]=None; continue
    d0=dict(m[name]); d0.update(fix.get(name,{}))
    x,y,w,h,cu=j['t'][name][:5]
    T=A[y:y+h,x:x+w]; L=T[...,0]*0.3+T[...,1]*0.59+T[...,2]*0.11
    s,e,top=d0['s'],d0['e'],d0['top']
    cols=L[:, s+5:e-5]
    lightrows=np.where((cols>165).mean(1)>0.5)[0]
    bottom=int(lightrows[lightrows>top].max())+2
    S=bottom-top
    yt=top-0.45*S; ye=bottom-0.55*S
    cbL,cbR=d0['cheek_b']
    # tread colour: median of light pixels in the step area
    sub=T[top:bottom, s+4:e-4].reshape(-1,4); sub=sub[(sub[:,0]*0.3+sub[:,1]*0.59+sub[:,2]*0.11)>170]
    tread=[int(v) for v in np.median(sub[:,:3],0)]
    # wall colour beside the stoop: pixels left of the left cheek and right of the right cheek, at the stoop rows, mid-light
    wl=np.concatenate([T[int(yt):bottom-4, max(0,cbL-30):max(1,cbL-6)].reshape(-1,4), T[int(yt):bottom-4, cbR+6:min(w,cbR+30)].reshape(-1,4)])
    LL=wl[:,0]*0.3+wl[:,1]*0.59+wl[:,2]*0.11; wl=wl[(LL>110)&(wl[:,3]>200)]
    wall=[int(v) for v in np.median(wl[:,:3],0)] if len(wl) else tread
    # knob: very light pixels in a circle above each cheek top
    def knob(cx,cy):
        r=9; yy,xx=np.ogrid[-r:r+1,-r:r+1]; msk=(xx*xx+yy*yy)<=r*r
        a=T[max(0,cy-r):cy+r+1, max(0,cx-r):cx+r+1]
        if a.shape[:2]!=msk.shape: return False
        Lc=a[...,0]*0.3+a[...,1]*0.59+a[...,2]*0.11
        return bool(((Lc>225)&msk).sum()>60)
    kL=knob(s+2,int(yt)-6); kR=knob(e-2,int(yt)-6)
    out[name]=dict(s=s,e=e,top=top,bottom=bottom,yt=round(yt,1),ye=round(ye,1),cbL=cbL,cbR=cbR,n=d0['n'],tread=tread,wall=wall,knob=[kL,kR],cu=cu,h=h,w=w)
    print(name,out[name])
    crop=AI.crop((x,y+h-160,x+w,y+h));bg=Image.new('RGBA',crop.size,(80,160,80,255));bg.alpha_composite(crop)
    dr=ImageDraw.Draw(bg);o=h-160
    P=lambda px,py:(px,py-o)
    dr.polygon([P(s,top),P(e,top),P(e,bottom),P(s,bottom)],outline=(255,0,0,255))
    dr.polygon([P(s,bottom),P(cbL,bottom),P(cbL,ye),P(s,yt)],outline=(0,0,255,255))
    dr.polygon([P(e,bottom),P(cbR,bottom),P(cbR,ye),P(e,yt)],outline=(0,0,255,255))
    for k,(cx) in zip([kL,kR],[s+2,e-2]):
        if k: dr.ellipse([P(cx-8,yt-14),P(cx+8,yt+2)],outline=(255,0,255,255))
    n0=i-1;sheet.paste(bg.convert('RGB'),((n0%6)*300,(n0//6)*170))
sheet.save('m3.png');json.dump(out,open('meas3.json','w'))
