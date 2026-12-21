import json, numpy as np
from PIL import Image, ImageDraw
j=json.load(open('man.json'));AI=Image.open('atlas.webp').convert('RGBA');A=np.array(AI).astype(int)
out={}
sheet=Image.new('RGB',(6*300,3*230),(90,90,90))
for i in range(1,18):
    name='b%02d'%i; x,y,w,h,cu=j['t'][name][:5]
    T=A[y:y+h,x:x+w]; L=T[...,0]*0.3+T[...,1]*0.59+T[...,2]*0.11; al=T[...,3]>128
    dark=(L<90)&al; light=(L>165)&al
    y0=h-130
    # per column: count horizontal dark lines (run 2..9 rows) bounded by light above and below
    cnt=np.zeros(w,int); tops=np.full(w,-1)
    for xx in range(w):
        col_d=dark[y0:h,xx]; col_l=light[y0:h,xx]; r=len(col_d)-1
        # find runs
        runs=[];k=0
        while k<len(col_d):
            if col_d[k]:
                s=k
                while k<len(col_d) and col_d[k]: k+=1
                runs.append((s,k))
            else: k+=1
        for s,e in runs:
            if 2<=e-s<=9 and s>2 and e<len(col_d)-2 and col_l[s-3:s].any() and col_l[e:e+3].any():
                cnt[xx]+=1
                if tops[xx]<0 or s<tops[xx]: tops[xx]=s
    good=cnt>=2
    # smooth and take the widest run
    best=(0,0,0);k=0
    while k<w:
        if good[k]:
            s=k
            while k<w and (good[k] or (k+1<w and good[k+1]) or (k+2<w and good[k+2])): k+=1
            if k-s>best[0]: best=(k-s,s,k)
        else: k+=1
    n,s,e=best
    if n<25: out[name]=None; print(name,'no stoop'); continue
    xs=np.arange(s,e); tt=tops[s:e]; tt=tt[tt>=0]
    top=int(np.percentile(tt,25))+y0      # the top step line
    nsteps=int(np.median(cnt[s:e]))
    # cheek walls: from each end of the step run, outward: skip dark (inner outline), light (cheek), dark (outer outline)
    def cheek(row,start,d):
        xx=start; state=0; last=start
        while 0<xx<w-1 and abs(xx-start)<45:
            if state==0 and dark[row,xx]: state=1
            elif state==1 and not dark[row,xx]: state=2
            elif state==2 and dark[row,xx]: state=3
            elif state==3 and not dark[row,xx]: return xx
            xx+=d
        return xx
    rb=h-8; rt=top+3
    cb=(cheek(rb,s,-1),cheek(rb,e,1)); ct=(cheek(rt,s,-1),cheek(rt,e,1))
    out[name]=dict(s=int(s),e=int(e),top=top,n=nsteps,cheek_b=cb,cheek_t=ct,h=h,w=w,cu=cu)
    print(name,out[name])
    crop=AI.crop((x,y+h-150,x+w,y+h));bg=Image.new('RGBA',crop.size,(80,160,80,255));bg.alpha_composite(crop)
    d=ImageDraw.Draw(bg);o=h-150
    d.line([(s,top-o),(e,top-o)],fill=(255,0,0,255),width=2)
    d.line([(cb[0],rb-o),(ct[0],rt-o)],fill=(0,0,255,255),width=2);d.line([(cb[1],rb-o),(ct[1],rt-o)],fill=(0,0,255,255),width=2)
    d.line([(s,top-o),(s,rb-o)],fill=(255,0,255,255));d.line([(e,top-o),(e,rb-o)],fill=(255,0,255,255))
    n0=i-1;sheet.paste(bg.convert('RGB'),((n0%6)*300,(n0//6)*230))
sheet.save('m2.png');json.dump(out,open('meas2.json','w'))
