import json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
j=json.load(open('man.json'));AI=Image.open('atlas.webp').convert('RGBA');A=np.array(AI).astype(int)
m=json.load(open('meas3.json'))
sheet=Image.new('RGB',(6*300,3*170),(90,90,90))
for i in range(1,18):
    name='b%02d'%i; d=m.get(name)
    if not d: continue
    x,y,w,h,cu=j['t'][name][:5]
    T=A[y:y+h,x:x+w]; L=T[...,0]*0.3+T[...,1]*0.59+T[...,2]*0.11
    S=d['bottom']-d['top']
    knobs=[]
    for side,(xa,xb) in (('L',(d['s']-30,d['s']+14)),('R',(d['e']-14,d['e']+30))):
        ya,yb=int(d['top']-1.5*S),int(d['top']-0.1*S)
        win=L[ya:yb,max(0,xa):xb]>228
        lab,n=ndimage.label(win); best=None
        for k in range(1,n+1):
            ys,xs=np.where(lab==k); sz=len(ys)
            if not 30<=sz<=300: continue
            bw,bh=np.ptp(xs)+1,np.ptp(ys)+1
            if 0.6<bw/bh<1.6 and sz/(bw*bh)>0.55:
                c=(xs.mean()+max(0,xa), ys.mean()+ya, (bw+bh)/4)
                if best is None or c[1]>best[1]: best=c
        knobs.append([round(v,1) for v in best] if best else None)
    d['knobs']=knobs
    # cheek top height at the wall: from the knob if any, else 0.75 S above the top step
    d['ytL']=knobs[0][1]+knobs[0][2] if knobs[0] else d['top']-0.75*S
    d['ytR']=knobs[1][1]+knobs[1][2] if knobs[1] else d['top']-0.75*S
    print(name,knobs,round(d['ytL']),round(d['ytR']),d['top'])
    crop=AI.crop((x,y+h-160,x+w,y+h));bg=Image.new('RGBA',crop.size,(80,160,80,255));bg.alpha_composite(crop)
    dr=ImageDraw.Draw(bg);o=h-160;P=lambda px,py:(px,py-o)
    s,e,top,bot,ye=d['s'],d['e'],d['top'],d['bottom'],d['ye']
    dr.polygon([P(s,bot),P(d['cbL'],bot),P(d['cbL'],ye),P(s,d['ytL'])],outline=(0,0,255,255))
    dr.polygon([P(e,bot),P(d['cbR'],bot),P(d['cbR'],ye),P(e,d['ytR'])],outline=(0,0,255,255))
    for k in knobs:
        if k: dr.ellipse([P(k[0]-k[2],k[1]-k[2]),P(k[0]+k[2],k[1]+k[2])],outline=(255,0,255,255))
    n0=i-1;sheet.paste(bg.convert('RGB'),((n0%6)*300,(n0//6)*170))
sheet.save('m4.png');json.dump(m,open('meas4.json','w'))
