#!/usr/bin/env python3
"""Cut the player shoes from the owner's sneaker sheets (his pixels only: no redrawing).
Sheets (already transparent): s1 = heel down (toe up) -> flat (peach: fill matched to the cream), s2 = small heel-up -> flat (cream, waffle sole), s3 = big toe-off -> flat.
Each frame is split into the shoe and the extras (ground scribble + motion dashes) by shape alone.
Writes frames/*.png (trimmed, shoe height FRAME_H px for the flat frame, sheet 2 scaled to match sheet 3)
and frames/meta.json with each frame's toe and heel contact points."""
import json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
U='/mnt/user-data/uploads/'
SHEETS={'s1':U+'80203f3c-image.png','s2':U+'9acb82e4-image.png','s3':U+'7f3fd2ac-image.png'}
# s1 = heel stepping down (toe up) -> flat, peach fill: its fill is shifted to sheet 3's cream so the shoe doesn't change colour
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'frames')
FRAME_H=256          # px height of the flat shoe in the game texture
def disk(r): return np.add.outer(np.arange(-r,r+1)**2,np.arange(-r,r+1)**2)<=r*r
def frames_of(path):
    a=np.array(Image.open(path).convert('RGBA'))
    col=(a[...,3]>40).any(0); runs=[];st=None
    for x,v in enumerate(col):
        if v and st is None: st=x
        if not v and st is not None: runs.append((st,x)); st=None
    if st is not None: runs.append((st,len(col)))
    out=[]
    for x0,x1 in [r for r in runs if r[1]-r[0]>3]:
        sub=a[:,max(0,x0-4):x1+4]; rows=np.where((sub[...,3]>0).any(1))[0]
        out.append(sub[max(0,rows[0]-4):rows[-1]+5].copy())
    return out
def split(a, T=22, TB=30):
    """the shoe = its painted inside (cream, waffle, laces) filled solid, plus the black outline around it
    (pixels within T px of the paint). Under the sole, each column keeps the solid run of ink straight below
    the paint (the sole's own line, at most TB px) and stops at the first see-through gap: the ground scribble
    below is a broken, speckled stroke."""
    A=a[...,3]; L=a[...,:3].astype(int).mean(-1)
    inter=nd.binary_opening((A>200)&(L>110),structure=disk(1))
    lab,n=nd.label(inter); sz=np.bincount(lab.ravel()); sz[0]=0
    inter=nd.binary_fill_holes(np.isin(lab,np.where(sz>20)[0]))
    keep=nd.distance_transform_edt(~inter)<=T
    h,w=A.shape; has=inter.any(0); bot=np.where(has,h-1-np.argmax(inter[::-1],0),-1)
    under=np.zeros_like(keep)
    for x in range(w):
        if bot[x]<0: continue
        y=bot[x]+1
        while y<h and y<=bot[x]+TB and A[y,x]>180: under[y,x]=True; y+=1
        if y<h: under[y,x]=True                    # its soft lower edge
    rows=np.arange(h)[:,None]
    botn=nd.maximum_filter1d(bot,2*T+1)            # columns at the shoe's very edge go by their neighbours' sole line
    for x in range(w):
        if bot[x]<0 and botn[x]>=0:
            y=botn[x]+1
            while y<h and y<=botn[x]+TB and A[y,x]>180: under[y,x]=True; y+=1
    low=rows>np.maximum(bot,botn)[None,:]          # below the paint in that column
    keep=(keep&~low)|under
    keep=nd.binary_closing(keep,structure=disk(1))
    shoe=a.copy(); shoe[~keep]=0
    rest=a.copy(); rest[keep]=0
    return shoe,rest,inter
def trim(a,pad=2):
    ys,xs=np.where(a[...,3]>0)
    y0,y1,x0,x1=max(0,ys.min()-pad),ys.max()+1+pad,max(0,xs.min()-pad),xs.max()+1+pad
    return a[y0:y1,x0:x1],(x0,y0)
def fill_median(a):
    px=a[a[...,3]>250].astype(float); L=px[:,:3].mean(1); return np.median(px[L>170][:,:3],0)
def recolor(a,ratio):
    """shift the light coloured fill by a per-channel ratio; lines (dark) and the white smiley (grey/white) are left alone"""
    f=a[...,:3].astype(float); L=f.mean(-1); Cc=f.max(-1)-f.min(-1)
    w=(np.clip((Cc-6)/14,0,1)*np.clip((L-120)/40,0,1))[...,None]
    out=f*(1-w)+np.clip(f*ratio,0,255)*w
    b=a.copy(); b[...,:3]=np.round(out).astype(np.uint8); return b
def bleed(im):
    """see-through pixels take the colour of the nearest drawn pixel (alpha untouched), so the game's texture
    filtering doesn't pull a dark rim in from the empty area"""
    a=np.array(im); solid=a[...,3]>=128
    _,(iy,ix)=nd.distance_transform_edt(~solid,return_indices=True)
    e=~solid; a[e,:3]=a[iy[e],ix[e],:3]
    return Image.fromarray(a)
def contacts(a):
    """front = the toe's front at the ground (rightmost ink in the lowest 30%), heel = the back end of the sole line"""
    m=a[...,3]>128; ys,xs=np.where(m); b=int(ys.max()); top=int(ys.min())
    low=ys>=b-0.3*(b-top); band=ys>=b-6
    return {'front':[int(xs[low].max()),b],'heel':[int(xs[band].min()),b],'bottom':b}
def main():
    os.makedirs(OUT,exist_ok=True)
    raw={k:frames_of(p) for k,p in SHEETS.items()}
    cut={}
    for k,fr in raw.items():
        for i,a in enumerate(fr):
            shoe,rest,_=split(a); s,o=trim(shoe)
            cut[f'{k}_f{i+1}']=(s,rest,o)
    sc={k:FRAME_H/((cut[f'{k}_f5'][0][...,3]>128).any(1).sum()) for k in SHEETS}
    ratio=fill_median(cut['s3_f5'][0])/fill_median(cut['s1_f5'][0])
    for name in [n for n in cut if n.startswith('s1_')]:
        s_,r_,o_=cut[name]; cut[name]=(recolor(s_,ratio),r_,o_)
    meta={}
    def save(name,arr,k):
        im=Image.fromarray(arr)
        im=im.resize((max(1,round(im.width*sc[k])),max(1,round(im.height*sc[k]))),Image.LANCZOS)
        im=bleed(im); im.save(os.path.join(OUT,name+'.png')); return im
    for name,(s,rest,o) in cut.items():
        k=name.split('_')[0]; im=save(name,s,k)
        meta[name]={'w':im.width,'h':im.height,**contacts(np.array(im)),'sheet':os.path.basename(SHEETS[k]),'frame':int(name[-1])}
    # the extras, kept as his drawings and placed where he drew them, relative to the frame's toe front
    for name,what in [('s3_f5','shadow'),('s3_f1','dashes'),('s1_f1','dashes_heel')]:
        s,rest,o=cut[name]; k=name.split('_')[0]
        lab,n=nd.label(rest[...,3]>40,structure=np.ones((3,3))); sz=np.bincount(lab.ravel()); sz[0]=0
        if what=='shadow': m=nd.binary_dilation(lab>0,structure=disk(2))           # the whole ground scribble (f5 has no dashes)
        else:
            ys=np.array([np.where(lab==j)[0].mean() if sz[j] else 0 for j in range(n+1)])
            xs=np.array([np.where(lab==j)[1].mean() if sz[j] else 0 for j in range(n+1)])
            ids=[j for j in range(1,n+1) if sz[j]>150 and np.ptp(np.where(lab==j)[1])<120 and np.ptp(np.where(lab==j)[0])<60]
            m=nd.binary_dilation(np.isin(lab,ids),structure=disk(2))                   # the short separate strokes by the heel
        e=rest.copy(); e[~m]=0; e,eo=trim(e); im=save(what,e,k)
        f=meta[name]['heel' if what=='dashes_heel' else 'front']; sx=sc[k]
        at=[round((eo[0]-o[0])*sx-f[0]),round((eo[1]-o[1])*sx-f[1])]
        meta[what]={'w':im.width,'h':im.height,'ref':name,'at':at,'atRef':'heel' if what=='dashes_heel' else 'front'}
    meta['_scale']=sc
    json.dump(meta,open(os.path.join(OUT,'meta.json'),'w'),indent=1)
    print(json.dumps({k:(v.get('w'),v.get('h'),v.get('front'),v.get('heel'),v.get('at')) for k,v in meta.items() if k!='_scale'}))
if __name__=='__main__': main()
