"""Shared cutting helpers: cut an ink-on-paper drawing out of a sheet (the sign agent's method), label its enclosed regions, tint them."""
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

def cut(im, box, base=None, foot='span', thr=40, paper=None):
    """im: HxWx3 int array. box=(x0,x1,y0,y1) inclusive columns/rows holding one item (rows down to just above the ground line).
    base=(b0,b1): rows of the sheet's shared ground line; kept only under the item's own foot ('span': between its outer foot edges;
    'cols': only right under ink that touches it). Returns rgba (uint8), ink mask, interior mask."""
    x0,x1,y0,y1=box
    yb=base[1] if base else y1
    sub=im[y0:yb+1,x0:x1+1]
    pp=paper if paper is not None else np.array([253,249,243])
    d=np.abs(sub-pp).max(axis=2)
    ink=d>thr
    if base:
        r0=base[0]-y0
        touch=ink[max(0,r0-4):r0].any(axis=0)
        keep=np.zeros(ink.shape[1],bool)
        if touch.any():
            if foot=='span':
                xs=np.where(touch)[0]; keep[xs.min():xs.max()+1]=True
            else:
                keep=ndi.binary_closing(np.pad(touch,40),structure=np.ones(31))[40:-40]|touch; keep=ndi.binary_dilation(keep,iterations=1)
        ink[r0:,~keep]=False
    # drop specks
    lab,n=ndi.label(ink,structure=np.ones((3,3)))
    if n:
        sz=ndi.sum(ink,lab,range(1,n+1)); k=np.zeros(n+1,bool); k[1:]=sz>=6; ink=k[lab]
    pad=np.pad(ink,1); hl,hn=ndi.label(~pad); out_id=hl[0,0]
    inside=((hl!=out_id)&(~pad))[1:-1,1:-1]
    solid=ink|inside
    # soft edge: the sheet's own anti-aliased ink rim, outside the hard mask
    soft=np.clip((d-10)/(thr-10),0,1); 
    rim=ndi.binary_dilation(solid,iterations=2)&~solid
    if base: rim[base[0]-y0:,:]&=ndi.binary_dilation(solid,iterations=1)[base[0]-y0:,:]
    alpha=np.where(solid,1.0,np.where(rim,soft,0.0))
    rgb=sub.copy().astype(float)
    # defringe: rim pixels take the nearest ink colour, so no paper halo
    idx=ndi.distance_transform_edt(~ink,return_distances=False,return_indices=True)
    rgb[rim]=sub[idx[0][rim],idx[1][rim]]
    rgba=np.dstack([np.clip(rgb,0,255),alpha*255]).astype(np.uint8)
    # trim
    ys,xs=np.where(alpha>0.02); a,b,c,e=ys.min(),ys.max(),xs.min(),xs.max()
    return rgba[a:b+1,c:e+1], ink[a:b+1,c:e+1], inside[a:b+1,c:e+1]

def regions(inside, minpx=12):
    lab,n=ndi.label(inside)
    out=[]
    for k in range(1,n+1):
        ys,xs=np.where(lab==k)
        if len(ys)>=minpx: out.append((k,len(ys),int(xs.mean()),int(ys.mean())))
    return lab,out

def tint(rgba, inside, lab, colours, default=None):
    """Multiply a flat colour over each enclosed region (keeps the paper grain and the anti-aliased ink edge).
    colours: {region_id: '#rrggbb' or None}; default for unlisted regions (None = leave paper white)."""
    out=rgba.astype(float)
    grow=ndi.grey_dilation(lab,size=(5,5))      # one pixel under the ink's soft inner edge, so no white hairline is left
    for k in np.unique(lab):
        if k==0: continue
        c=colours.get(int(k),default)
        if not c: continue
        col=np.array([int(c[i:i+2],16) for i in (1,3,5)],float)
        sel=(lab==k)|((grow==k)&(lab==0))
        out[sel,:3]=out[sel,:3]*col/np.array([253.,249.,243.])
    out[...,:3]=np.clip(out[...,:3],0,255)
    return out.astype(np.uint8)

def debug_sheet(items, path, scale=2, bg=(120,150,220)):
    """items: [(name, rgba, regs)] -> a sheet with every cut over blue and its region ids."""
    tiles=[]
    for name,rgba,regs in items:
        im=Image.fromarray(rgba,'RGBA'); B=Image.new('RGBA',im.size,bg+(255,)); B.alpha_composite(im)
        B=B.convert('RGB').resize((im.width*scale,im.height*scale),Image.LANCZOS); d=ImageDraw.Draw(B)
        for k,n,x,y in regs: d.text((x*scale-6,y*scale-5),str(k),fill=(255,0,0))
        d.text((2,2),name,fill=(255,255,0)); tiles.append(B)
    W=2400; x=y=0; rowh=0; pos=[]
    for t in tiles:
        if x+t.width>W: x=0; y+=rowh+6; rowh=0
        pos.append((x,y)); x+=t.width+6; rowh=max(rowh,t.height)
    S=Image.new('RGB',(W,y+rowh),'white')
    for t,p in zip(tiles,pos): S.paste(t,p)
    S.save(path)
