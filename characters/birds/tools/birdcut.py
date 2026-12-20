#!/usr/bin/env python3
"""Parts cutter for the owner's bird parts sheet (4fcce747). Nothing is drawn.
A part = the paper cells named by seed points + the drawn lines that border them (walked through the line, 'reach' px),
+ everything drawn inside its 'polys'. 'seals' are straight open cuts (barriers) for that part only.
Added pixels are even paper only (tuck / paper polygons / the area under a line that moved to another part)."""
import os, json, cv2, numpy as np
from PIL import Image, ImageDraw
SHEET='/mnt/user-data/uploads/4fcce747-image.png'
PAPER=np.array([250,245,236],float); INKC=np.array([23,21,19],float)
K3=np.ones((3,3),np.uint8); K4=cv2.getStructuringElement(cv2.MORPH_CROSS,(3,3))
E=lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))
_S=None
def sheet():
    global _S
    if _S is None: _S=np.array(Image.open(SHEET).convert('RGBA'))
    return _S
def fill_holes(m):
    h,w=m.shape; pad=np.full((h+2,w+2),255,np.uint8); pad[1:-1,1:-1]=np.where(m,0,255)
    cv2.floodFill(pad,None,(0,0),0); return m|(pad[1:-1,1:-1]>0)
def dil(m,n=1,k=K3): return cv2.dilate(m.astype(np.uint8),k,iterations=n)>0
def ero(m,n=1,k=K3): return cv2.erode(m.astype(np.uint8),k,iterations=n)>0
def polymask(shape,polys,L):
    m=np.zeros(shape,np.uint8)
    for p in polys:
        if len(p)==4 and not isinstance(p[0],(list,tuple)): p=[(p[0],p[1]),(p[2],p[1]),(p[2],p[3]),(p[0],p[3])]
        cv2.fillPoly(m,[np.array([L(q) for q in p],np.int32)],1)
    return m>0

class Cut:
    def __init__(s,box,erase=(),ink_t=150,soft_t=205,nofill=False,whiten=(),erase_mask=None):
        A=sheet(); s.X0,s.Y0,s.X1,s.Y1=box; s.A=A[s.Y0:s.Y1,s.X0:s.X1].copy(); s.H,s.W=s.A.shape[:2]
        s.L=lambda p:(int(round(p[0]-s.X0)),int(round(p[1]-s.Y0)))
        al=s.A[...,3]; g=cv2.cvtColor(s.A[...,:3],cv2.COLOR_RGB2GRAY).astype(float)
        op=al>128
        if whiten:
            wm=polymask(op.shape,whiten,s.L)&(g>95); g[wm]=255
        if erase: op&=~polymask(op.shape,erase,s.L)
        if erase_mask is not None: op&=~erase_mask
        # keep the main drawing only (drop stray specks)
        n,lab,st,_=cv2.connectedComponentsWithStats(op.astype(np.uint8),connectivity=8)
        keep=np.zeros(n,bool)
        for i in range(1,n):
            if st[i,4]>=40: keep[i]=True
        for i in range(1,n):
            if (st[i,0]==0 or st[i,0]+st[i,2]>=s.W) and st[i,4]<st[1:,4].max(): keep[i]=False
        op=keep[lab]
        s.al=np.where(dil(op,2),al,0)
        if erase_mask is not None: s.al[dil(erase_mask,3)&~op]=0
        core=(g<ink_t)&op; soft=(g<soft_t)&op
        n,lab=cv2.connectedComponents(soft.astype(np.uint8),connectivity=8); ok=np.zeros(n,bool); ok[np.unique(lab[core])]=True; ok[0]=False
        s.ink=ok[lab]; s.S=op if nofill else fill_holes(op)
        s.dark=np.clip((235-g)/(235-45),0,1); s.dark[~dil(s.ink,1)]=0
        s.dout=cv2.distanceTransform(s.S.astype(np.uint8),cv2.DIST_L2,3)   # distance to the outside
        s.parts={}; s.order=[]
    def cells(s,seals):
        bar=np.zeros((s.H,s.W),np.uint8)
        for sl in seals: cv2.polylines(bar,[np.array([s.L(p) for p in sl],np.int32)],False,1,1)
        bar=bar>0
        free=s.S&~s.ink&~bar
        n,lab=cv2.connectedComponents(free.astype(np.uint8),connectivity=4)
        return bar,lab
    def geo(s,src,bar,reach,through=None):
        through=s.ink if through is None else through
        src0=src; src=src&~bar; G=src.copy(); D=np.full((s.H,s.W),999,np.int32); D[src]=0
        for step in range(1,reach+1):
            g2=dil(G,1,K4)&(through|src)&~bar
            new=g2&~G
            if not new.any(): break
            D[new]=step; G=g2
        G|=dil(G,2,K3)&bar&through      # the cut row itself goes to both sides
        G|=src0
        return G,D
    def part(s,name,kind,seeds=(),seals=(),reach=10,follow=False,polys=(),marks=(),unmark=(),not_near=(),nn_reach=8,
             minus_lines_of=(),minus_parts=(),lw=6,tuck=0,tuck_in=None,paper=(),clip=(),holes=True,joint=None,parent=None,note=None,keep_big=True,minus_all=False,erase_only=(),unmask=None):
        bar,lab=s.cells(seals)
        own=np.zeros((s.H,s.W),bool)
        for p in seeds:
            x,y=s.L(p); c=lab[y,x]
            if c==0:
                best=None
                for r in range(1,6):
                    w=lab[max(0,y-r):y+r+1,max(0,x-r):x+r+1]; v=w[w>0]
                    if len(v): best=np.bincount(v).argmax(); break
                if best is None: print('  !! %s: seed %s is on a line / seal / outside'%(name,p)); continue
                c=best; print('  (%s: seed %s snapped %d px to the nearest cell, %d px big)'%(name,p,r,(lab==c).sum()))
            own|=lab==c
        own|=dil(own,1,K4)&bar&s.S&~s.ink
        G,D=s.geo(own,bar,999 if follow else reach)
        ink=s.ink&G
        if not follow and own.any(): ink&=dil(own,1,E(2*reach-3))
        if polys:
            pm=polymask(own.shape,polys,s.L)&s.S; own|=pm&~s.ink; ink|=pm&s.ink
        if marks:
            ink|=polymask(own.shape,marks,s.L)&s.ink
        for p in not_near:      # a line that belongs to the neighbour's cell is not mine
            x,y=s.L(p); c=lab[y,x]
            if c==0: print('  !! %s: not_near %s on a line'%(name,p)); continue
            G2,_=s.geo(lab==c,bar,nn_reach); ink&=~G2
        mask=own|ink
        if holes: mask=fill_holes(mask)&s.S; ink=mask&s.ink
        if unmark:
            um=polymask(own.shape,unmark,s.L); mask&=~um; ink&=~um
        if unmask is not None: mask&=~unmask; ink&=~unmask
        if clip:
            cm=polymask(own.shape,clip,s.L); mask&=cm; ink&=cm
        for o in minus_parts: mask&=~s.parts[o]['mask']; ink&=mask
        if kind=='wing' and own.sum()>0.14*s.S.sum(): print('  !! %s: its cell is %d%% of the bird (a seal is open)'%(name,100*own.sum()/s.S.sum()))
        erased=np.zeros_like(mask)
        for o in minus_lines_of:   # the wing's own inner line leaves the body (paper stays); the outline band stays
            po=s.parts[o]; mine=po['ink_full']&mask
            if po.get('erase_only') is not None: mine&=po['erase_only']
            e=mine&((s.dout>lw) if not minus_all else True); erased|=e
            pap2=mask&~(ink&~e)                      # the paper once the line is gone; little bumps the line leaves on the outline go too
            cl=cv2.morphologyEx(pap2.astype(np.uint8),cv2.MORPH_CLOSE,E(7))>0
            erased|=mine&cl&dil(e,6)
        ink&=~erased
        if erased.any():        # loose ends of the moved line (a few px past a seal) go with it
            n,l2,st,_=cv2.connectedComponentsWithStats(ink.astype(np.uint8),connectivity=8); near=dil(erased,2)
            for i in range(1,n):
                if st[i,4]<45 and (near&(l2==i)).any(): ink[l2==i]=False
        n,l2,st,_=cv2.connectedComponentsWithStats(mask.astype(np.uint8),connectivity=8)
        if n>2 and keep_big:
            big=1+np.argmax(st[1:,4])
            for i in range(1,n):
                if i!=big and st[i,4]<12: mask[l2==i]=False
            ink&=mask
        pap=np.zeros_like(mask)
        if tuck:
            t=dil(mask,tuck,E(3))&~mask
            t&=(polymask(own.shape,tuck_in,s.L) if tuck_in else s.S)
            pap|=t
        if paper: pap|=polymask(own.shape,paper,s.L)&~mask
        s.parts[name]=dict(erase_only=(polymask(own.shape,erase_only,s.L) if erase_only else None),kind=kind,mask=mask,ink_full=ink.copy(),ink=ink,pap=pap,joint=joint,parent=parent,note=note,flip=False,mirror_of=None,dx=0,dy=0)
        if name not in s.order: s.order.append(name)
        return s.parts[name]
    def rgba(s,name):
        """part image in crop coordinates (full crop size)"""
        p=s.parts[name]; m=p['mask']; full=m|p['pap']
        d=np.where(dil(p['ink'],1)&m,s.dark,0.0)
        d[~dil(p['ink'],1)]=0
        rgb=PAPER[None,None,:]*(1-d[...,None])+INKC[None,None,:]*d[...,None]
        # alpha: inside the part = opaque; the drawn soft edge outside the silhouette comes from the sheet
        a=np.where(full,255,0).astype(float)
        edge=dil(m,2)&~s.S          # antialiased rim outside the silhouette
        a[edge]=s.al[edge]
        # the soft rim keeps the line colour
        rgb[edge]=INKC
        # hard rim where the silhouette's own edge is inside the part: use sheet alpha
        rim=m&~ero(s.S,1); a[rim]=np.maximum(s.al[rim],160)
        out=np.dstack([rgb,a]).clip(0,255).astype(np.uint8)
        return out
    def whole(s):
        d=s.dark.copy(); rgb=PAPER[None,None,:]*(1-d[...,None])+INKC[None,None,:]*d[...,None]
        a=np.where(s.S,255,0).astype(float); edge=dil(s.S,2)&~s.S; a[edge]=s.al[edge]; rgb[edge]=INKC
        rim=s.S&~ero(s.S,1); a[rim]=np.maximum(s.al[rim],160)
        return np.dstack([rgb,a]).clip(0,255).astype(np.uint8)
    def debug(s,out,scale=4):
        pal=[(255,90,90),(90,160,255),(120,220,120),(255,200,60),(200,120,255),(90,220,220),(255,150,210),(170,170,90),(255,140,60),(140,140,255)]
        dbg=np.full((s.H,s.W,3),255,np.uint8); dbg[s.S]=(225,225,225); cnt=np.zeros((s.H,s.W),int)
        for i,k in enumerate(s.order):
            p=s.parts[k]; c=np.array(pal[i%10]); mm=p['mask']&~s.ink; dbg[mm]=(dbg[mm]*0.3+c*0.7).astype(np.uint8); cnt+=p['mask']
            dbg[p['pap']]=(c*0.5+120).clip(0,255).astype(np.uint8)
        un=s.S&(cnt==0); dbg[un&~s.ink]=(255,255,0)
        dbg[s.ink]=(0,0,0); dbg[s.ink&(cnt==0)]=(255,0,255)
        im=Image.fromarray(dbg).resize((s.W*scale,s.H*scale),Image.NEAREST); dr=ImageDraw.Draw(im)
        for x in range((s.X0//10+1)*10,s.X1,10):
            dr.line(((x-s.X0)*scale,0,(x-s.X0)*scale,s.H*scale),fill=(255,170,170),width=1)
            if x%20==0: dr.text(((x-s.X0)*scale+2,2),str(x),fill=(200,0,0))
        for y in range((s.Y0//10+1)*10,s.Y1,10):
            dr.line((0,(y-s.Y0)*scale,s.W*scale,(y-s.Y0)*scale),fill=(255,170,170),width=1)
            if y%20==0: dr.text((2,(y-s.Y0)*scale+2),str(y),fill=(200,0,0))
        for i,k in enumerate(s.order):
            j=s.parts[k]['joint']
            if j: x,y=(j[0]-s.X0)*scale,(j[1]-s.Y0)*scale; dr.ellipse((x-5,y-5,x+5,y+5),outline=(0,0,0),fill=pal[i%10])
        im.save(out)
