#!/usr/bin/env python3
"""Rig container for the birds: export (png + json), pose render, checks."""
import os, json, math, shutil, cv2, numpy as np
from PIL import Image, ImageDraw
from birdcut import *
OUT='/tmp/map/agent_birds/'
BG=(214,226,200)
def legs2(c,ycut,xmid,tuck=8):
    """two separately drawn legs: everything below the cut, split between them"""
    X=np.arange(c.W)[None,:]+c.X0; Y=np.arange(c.H)[:,None]+c.Y0
    col=(c.S&(Y>=ycut+4)).sum(0); cand=range(xmid-7-c.X0,xmid+8-c.X0); xmid=min(cand,key=lambda x:(col[x],abs(x+c.X0-xmid)))+c.X0   # the thinnest place between the two feet
    for nm,sel in (('leg_left',X<xmid),('leg_right',X>=xmid)):
        m=c.S&(Y>=ycut)&sel; ys,xs=np.nonzero(m); top=ys.min(); cols=np.nonzero(m[top+1])[0]
        tk=np.zeros_like(m); tk[top-tuck:top+1,cols.min()+1:cols.max()]=True; tk&=~m
        c.parts[nm]=dict(kind='leg',mask=m,ink_full=c.ink&m,ink=c.ink&m,pap=tk,joint=((cols.min()+cols.max())/2+c.X0,top+c.Y0+2),parent='body',note=None,flip=False,mirror_of=None,dx=0,dy=0); c.order.append(nm)
    c.ycut=ycut; c.leg_mirror=False; c.xc=xmid
def legs(c,seed,xc=None,tuck=8,mirror=True,ycut=None,name=('leg_left','leg_right')):
    """one post with a double foot: split down the middle into two liftable halves; the right is the left drawing mirrored"""
    x,y=c.L(seed)
    if ycut is None:
        yy=y
        while not c.ink[yy,x]: yy-=1
        ycut=yy+1+c.Y0+1
    seal=[(c.X0,ycut),(c.X1-1,ycut)]
    p=c.part('_legs','leg',seeds=[seed],seals=[seal],follow=True)
    m=p['mask']; ink=p['ink']; X=np.arange(c.W)[None,:]+c.X0
    ys,xs=np.nonzero(m); top=ys.min()
    if xc is None:      # the axis the double foot is most symmetric about
        I=ink; best=(-1,None); c0=(xs.min()+xs.max())/2
        for a2 in range(int(2*c0)-8,int(2*c0)+9):
            xl=np.arange(c.W); xm=a2-xl; ok=(xm>=0)&(xm<c.W)&(xl*2<a2)
            sc=(I[:,xl[ok]]&dil(I,1)[:,xm[ok]]).sum()/max(1,I[:,xl[ok]].sum())-abs(a2/2-c0)*0.004
            if sc>best[0]: best=(sc,a2)
        xc=best[1]/2+c.X0
    cols=np.nonzero(m[top+2])[0]; pl,pr=cols.min(),cols.max()
    yc=ycut-c.Y0; m=m.copy(); m[yc-1:top+3,pl:pr+1]|=c.S[yc-1:top+3,pl:pr+1]; ink=c.ink&m; top=yc-1
    tk=np.zeros_like(m); tk[top-tuck:top,pl+1:pr]=True; tk&=~m
    del c.parts['_legs']; c.order.remove('_legs')
    for nm,sel in ((name[0],X<=np.floor(xc)),(name[1],X>=np.ceil(xc))):
        c.parts[nm]=dict(kind='leg',mask=m&sel,ink_full=ink&sel,ink=ink&sel,pap=tk&sel,joint=None,parent='body',note=None,flip=False,mirror_of=None,dx=0,dy=0)
        c.order.append(nm)
        yy,xx=np.nonzero(m&sel); c.parts[nm]['joint']=((xx.min()+xx.max())/2+c.X0+ (2 if nm==name[0] else -2), top+c.Y0+2)
    c.ycut=ycut; c.leg_mirror=mirror; c.xc=xc
    return ycut

class Rig:
    def __init__(s,idx,name,c,order,status,anim,notes=(),facing=1):
        s.idx=idx; s.name=name; s.c=c; s.order=order; s.status=status; s.anim=anim; s.notes=list(notes); s.facing=facing
        s.P={}
        if hasattr(c,'ycut') and 'body' in c.parts:      # the body owns everything drawn just above the leg cut (its bottom line can be thick there)
            yc=c.ycut-c.Y0; lm=np.zeros_like(c.S)
            for k in order:
                if c.parts[k]['kind']=='leg': lm|=c.parts[k]['mask']
            xs=np.nonzero(lm[yc+2])[0]; reg=np.zeros_like(c.S); reg[yc-8:yc+1,max(0,xs.min()-10):xs.max()+11]=True; reg&=c.S
            b=c.parts['body']; b['mask']|=reg; b['ink']|=reg&c.ink
        for k in order:      # the paper tucked above a leg must stay under the body
            if c.parts[k]['kind']=='leg': c.parts[k]['pap']&=ero(c.parts['body']['mask'],1)
        for k in order:
            p=c.parts[k]; im=c.rgba(k); a=im[...,3]>0; ys,xs=np.nonzero(a)
            x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
            s.P[k]=dict(img=im[y0:y1,x0:x1].copy(),x=x0+c.X0,y=y0+c.Y0,joint=p['joint'],parent=p['parent'],kind=p['kind'],flip=False,mirror_of=None,note=p['note'])
        if getattr(c,'leg_mirror',False) and 'leg_left' in s.P and 'leg_right' in s.P:
            L=s.P['leg_left']; R=s.P['leg_right']; im=L['img'][:,::-1].copy()
            # mirror about the post's centre line xc
            nx=int(round(2*c.xc-(L['x']+im.shape[1]-1))); ny=L['y']
            # agreement with the drawn right half
            A=np.zeros((c.H,c.W),bool); B=np.zeros((c.H,c.W),bool)
            def put(M,img,x,y):
                h,w=img.shape[:2]; M[y-c.Y0:y-c.Y0+h,x-c.X0:x-c.X0+w]|=(img[...,3]>127)&(img[...,:3].sum(2)<300)
            put(A,im,nx,ny); put(B,R['img'],R['x'],R['y'])
            iou=(A&dil(B,1)).sum()/max(1,A.sum()); s.leg_iou=iou
            if iou>=0.93:
                jl=L['joint']; R.update(img=im,x=nx,y=ny,flip=True,mirror_of='leg_left',joint=(2*c.xc-jl[0],jl[1]))
            else:
                s.notes.append('right leg kept as drawn (the mirrored left leg does not match the drawing closely enough: %.0f%% of its line)'%(100*iou))
        s.whole=c.whole()
    # ---------- rendering
    def mats(s,pose):
        M={}
        def get(k):
            if k in M: return M[k]
            p=s.P[k]; par=np.eye(3) if not p['parent'] else get(p['parent'])
            r,dx,dy=pose.get(k,(0,0,0)); j=p['joint'] or (p['x'],p['y'])
            a=math.radians(r); ca,sa=math.cos(a),math.sin(a)
            T=np.array([[ca,-sa,j[0]-ca*j[0]+sa*j[1]+dx],[sa,ca,j[1]-sa*j[0]-ca*j[1]+dy],[0,0,1]])
            M[k]=par@T; return M[k]
        for k in s.order: get(k)
        return M
    def render(s,pose=None,pad=24,only=None,masks=False):
        pose=pose or {}; c=s.c; W=c.W+2*pad; H=c.H+2*pad
        M=s.mats(pose); acc=np.zeros((H,W,4),float); ms={}
        for k in s.order:
            if only and k not in only: continue
            p=s.P[k]; im=p['img'].astype(np.float32)/255; im[...,:3]*=im[...,3:]
            A=M[k]@np.array([[1,0,p['x']],[0,1,p['y']],[0,0,1.]]); A=np.array([[1,0,pad-c.X0],[0,1,pad-c.Y0],[0,0,1.]])@A
            ident=np.allclose(M[k][:2,:2],np.eye(2)) and abs(A[0,2]-round(A[0,2]))<1e-6 and abs(A[1,2]-round(A[1,2]))<1e-6
            w=cv2.warpAffine(im,A[:2],(W,H),flags=cv2.INTER_NEAREST if ident else cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
            a=w[...,3:]; acc=w+acc*(1-a); ms[k]=w[...,3]>0.4
        if masks: return ms
        return acc
    @staticmethod
    def on_bg(acc,bg=BG,scale=5):
        rgb=acc[...,:3]*255+np.array(bg,float)[None,None,:]*(1-acc[...,3:])
        im=Image.fromarray(rgb.clip(0,255).astype(np.uint8)); return im.resize((im.width*scale,im.height*scale),Image.NEAREST)
    def original(s,pad=24):
        c=s.c; W=c.W+2*pad; H=c.H+2*pad; acc=np.zeros((H,W,4),float); w=s.whole.astype(float)/255; w[...,:3]*=w[...,3:]
        acc[pad:pad+c.H,pad:pad+c.W]=w; return acc
    def test_pose(s):
        f=s.facing or 1; pose={}
        if 'leg_left' in s.P: pose['leg_left']=(0,0,-9)
        if 'head' in s.P: pose['head']=(s.peck*f,0,0)
        else: pose['body']=(8*f,0,0)
        for k in s.P:
            if s.P[k]['kind']=='wing':
                pose[k]=(s.wing_sign.get(k,1)*28,0,0)
        if not 'head' in s.P and 'leg_left' in s.P:   # body tips over the legs: the legs stay on the ground
            pose['leg_left']=(-8*f,0,-9); pose['leg_right']=(-8*f,0,0)
        return pose
    wing_sign={}
    peck=20
    def mirror(s,src,new,axis,after=None):
        L=s.P[src]; im=L['img'][:,::-1].copy(); nx=int(round(2*axis-(L['x']+im.shape[1]))); j=L['joint']
        s.P[new]=dict(L,img=im,x=nx,flip=True,mirror_of=src,joint=(2*axis-j[0],j[1]) if j else None)
        s.order.insert(s.order.index(after or src)+1,new)
    # ---------- export
    def export(s):
        d=OUT+'bird_%02d_%s/'%(s.idx,s.name)
        if os.path.isdir(d): shutil.rmtree(d)
        os.makedirs(d+'parts'); parts={}
        ms=s.render(masks=True); rows=np.nonzero(np.any(np.any([m for m in ms.values()],axis=0),axis=1))[0]
        for z,k in enumerate(s.order):
            p=s.P[k]; h,w=p['img'].shape[:2]
            if p['mirror_of']: fn='parts/%s.png'%p['mirror_of']
            else:
                fn='parts/%s.png'%k; Image.fromarray(p['img']).save(d+fn)
            j=p['joint']
            parts[k]=dict(file=fn,kind=p['kind'],sheet_box=dict(x=int(p['x']),y=int(p['y']),w=w,h=h),size=[w,h],parent=p['parent'],z=z,
                joint_local=dict(x=round((j[0]-p['x'])*2)/2,y=round((j[1]-p['y'])*2)/2),rest_offset_from_sheet=dict(dx=0.0,dy=0.0),optional_spare=False,
                flip_x=bool(p['flip']),mirror_of=p['mirror_of'])
            if p['mirror_of']: parts[k]['note']='the %s drawing mirrored (flip_x); sheet_box is its rest position; joint_local is in the flipped image'%p['mirror_of']
            elif p['note']: parts[k]['note']=p['note']
        sh=float(rows.max()-rows.min()+1)
        doc=dict(character=s.name,bird_index=s.idx,game_name='bird %d'%s.idx,view='side',status=s.status,standing_height_px=sh,source=SHEET,anim=s.anim,one_piece=s.status=='one piece',
            facing={1:'right',-1:'left',0:'front'}[s.facing],
            conventions=dict(rest_pose='every part sits at sheet_box + rest_offset_from_sheet',joint_local='pivot in part-local pixels, origin = top-left of the part PNG (for flip_x parts: of the flipped image)',z='draw order, 0 = back',
                scale='scale the rig by game_height / standing_height_px; pixels are native and untouched',
                game_scale="today's bird plane is 0.6 world units for a 256 px cell; the sheet's tallest bird (bird 0, 244 px) should stand as tall as today's bird 0 sprite, so 1 sheet px = %.5f world units for all 20 (keeps their relative sizes as drawn)"%s.WU),
            world_height=round(sh*s.WU,4),
            motion=dict(leg_lift_px=9,head_peck_deg=(s.peck*(s.facing or 1) if 'head' in s.P else None),head_bob_px=3 if 'head' in s.P else None,
                wing_raise_deg={k:28*v for k,v in s.wing_sign.items() if k in s.P},
                whole_bird_peck='tip the whole rig about the feet' if 'head' not in s.P else None,
                note='angles are clockwise-positive in image space (y down), about joint_local; these are the values of the pose test'),draw_order=s.order,notes=s.notes,parts=parts)
        json.dump(doc,open(d+'%s_parts.json'%s.name,'w'),indent=1)
        s.dir=d; s.doc=doc
        Rig.on_bg(s.render(),scale=6).save(d+'pose.png')
        o=Rig.on_bg(s.original()); r=Rig.on_bg(s.render()); t=Rig.on_bg(s.render(s.test_pose()))
        # exploded
        ex=s.exploded()
        W=o.width*3+ex.width; im=Image.new('RGB',(W,max(o.height,ex.height)),BG); im.paste(o,(0,0)); im.paste(r,(o.width,0)); im.paste(t,(o.width*2,0)); im.paste(ex,(o.width*3,0))
        ImageDraw.Draw(im).text((4,4),'bird %d %s [%s]   drawing | rig rest | pose test | parts'%(s.idx,s.name,s.status),fill=(0,0,0))
        im.save(d+'check.png'); s.c.debug(d+'debug_cells.png')
        s.check([]); dm=s.render(); dm=dm[...,:3]*255+np.array(BG,float)*(1-dm[...,3:]); dm=(dm*0.35+160); dm[s.diffmask]=(255,0,0); dmi=Image.fromarray(dm.clip(0,255).astype(np.uint8)).resize(o.size,Image.NEAREST)
        tr=Image.new('RGB',(o.width*4,o.height),BG); tr.paste(o,(0,0)); tr.paste(r,(o.width,0)); tr.paste(t,(o.width*2,0)); tr.paste(dmi,(o.width*3,0)); ImageDraw.Draw(tr).text((4,4),'bird %d %s [%s]'%(s.idx,s.name,s.status),fill=(0,0,0)); tr.save(d+'tri.png')
        return doc
    def exploded(s,scale=5):
        ims=[]; 
        for k in s.order:
            p=s.P[k]; im=p['img'][:,::1].astype(float)/255; a=im[...,3:]; rgb=im[...,:3]*a*255+np.array((255,200,200),float)*(1-a)
            ims.append((k,Image.fromarray(rgb.astype(np.uint8)).resize((im.shape[1]*scale,im.shape[0]*scale),Image.NEAREST)))
        colw=max(i.width for _,i in ims)+10; H=sum(i.height+18 for _,i in ims)
        ncol=1+(H>1200); per=(len(ims)+ncol-1)//ncol
        out=Image.new('RGB',(colw*ncol,max(sum(i.height+18 for _,i in ims[j*per:(j+1)*per]) for j in range(ncol))+4),(255,200,200)); d=ImageDraw.Draw(out)
        for j in range(ncol):
            y=2
            for k,i in ims[j*per:(j+1)*per]:
                d.text((j*colw+3,y),k+(' (mirror)' if s.P[k]['mirror_of'] else ''),fill=(0,0,0)); out.paste(i,(j*colw+3,y+14)); 
                jl=s.P[k]['joint']
                if jl: x=(jl[0]-s.P[k]['x'])*scale+j*colw+3; yy=(jl[1]-s.P[k]['y'])*scale+y+14; d.ellipse((x-4,yy-4,x+4,yy+4),outline=(255,0,0),width=2)
                y+=i.height+18
        return out
    # ---------- checks
    def check(s,expect):
        fails=[]; ms=s.render(masks=True)
        for e in expect:
            if e not in ms: fails.append('missing %s'%e)
        def ov(ms,a,b): return int((dil(ms[a],1)&ms[b]).sum())
        for k in s.order:
            par=s.P[k]['parent']
            if not par: continue
            o=ov(ms,k,par)
            if o<6: fails.append('%s does not connect to %s at rest (overlap %d px)'%(k,par,o))
        mp=s.render(s.test_pose(),masks=True)
        for k in s.order:
            par=s.P[k]['parent']
            if not par: continue
            o=ov(mp,k,par)
            if o<6: fails.append('%s comes off %s in the pose test (overlap %d px)'%(k,par,o))
        # the rest pose must be the drawing
        a=s.render(); b=s.original()
        ca=a[...,:3]*255+140*(1-a[...,3:]); cb=b[...,:3]*255+140*(1-b[...,3:])
        diff=(np.abs(ca-cb).max(2)>70)
        ms0=s.render(masks=True)
        for k in s.order:      # a mirrored part is the owner's rule, not a cutting error: it is judged by its own match figure
            if s.P[k]['mirror_of']: diff&=~dil(ms0[k],2)
        s.diff=int(diff.sum()); s.diff_frac=s.diff/max(1,int((b[...,3]>0.5).sum()))
        if s.diff_frac>0.012 and not getattr(s,'diff_ok',None): fails.append('rest pose differs from the drawing in %d px (%.1f%%)'%(s.diff,100*s.diff_frac))
        s.diffmask=diff
        hole=(b[...,3]>0.5)&~(a[...,3]>0.5)&ero(b[...,3]>0.5,2)
        for k in s.order:
            if s.P[k]['mirror_of']: hole&=~dil(ms0[k],3)
        s.holes=int(hole.sum())
        if s.holes>2: fails.append('%d px inside the drawing are not covered by any part at rest (a hole)'%s.holes)
        return fails
Rig.WU=0.0
