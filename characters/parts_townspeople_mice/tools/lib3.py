#!/usr/bin/env python3
"""Parts cutter for characters that only exist as whole drawings (townspeople sheets C/A, cemetery mice, birds).
Nothing is drawn. The drawing's own lines split the figure into cells; each cell goes to a part (seed points);
a line belongs to every part it borders (a shared line is copied to both sides, as the approved leg/foot split did).
Open cuts ('seals') are straight, soft-edged, paper only. 'tuck' adds even paper under a neighbour (hidden at rest).
Own parts stay at their sheet position. Parts of kind 'drop' (the drawn limbs that shared limbs replace) are discarded."""
import os, json, cv2, numpy as np
from PIL import Image, ImageDraw, ImageOps
ROOT='/tmp/map/agent_parts3/'
APPROVED='/tmp/map/agent_parts2/'
PAPER=np.array([250,245,236],np.uint8); INKCOL=np.array([23,21,19],np.uint8)
E=lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))
_cache={}
def sheet(path):
    if path not in _cache: _cache[path]=np.array(Image.open(path).convert('RGB'))
    return _cache[path]
def fill_holes(m):
    h,w=m.shape; pad=np.full((h+2,w+2),255,np.uint8); pad[1:-1,1:-1]=np.where(m,0,255)
    cv2.floodFill(pad,None,(0,0),0); return m|(pad[1:-1,1:-1]>0)
def darkness(rgb,colour):
    if colour: return rgb.max(2).astype(np.uint8)      # coloured art: a line is dark in every channel
    return cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY)
def bounds(a):
    ys,xs=np.nonzero(a); return xs.min(),ys.min(),xs.max(),ys.max()

def build(cfg):
    name=cfg['name']; out=ROOT+cfg.get('folder','')+name+'/'; os.makedirs(out+'parts',exist_ok=True)
    for f in os.listdir(out+'parts'): os.remove(out+'parts/'+f)
    S=sheet(cfg['sheet']); X0,Y0,X1,Y1=cfg['region']; X0=max(X0,0); Y0=max(Y0,0)
    rgb=S[Y0:Y1,X0:X1].copy(); H,W=rgb.shape[:2]; colour=cfg.get('colour',False)
    g=darkness(rgb,colour); T=cfg.get('ink_t',150 if not colour else 120); TS=cfg.get('soft_t',215 if not colour else 150)
    L=lambda p:(int(round(p[0]-X0)),int(round(p[1]-Y0)))
    core=g<T; soft=(g<TS)
    n,lab=cv2.connectedComponents(soft.astype(np.uint8),connectivity=8); ok=np.zeros(n,bool); ok[np.unique(lab[core])]=True; ok[0]=False
    ink=ok[lab]
    for b in cfg.get('erase',[]):       # things in the region that are not this character (neighbour, ground line, label)
        if len(b)==4 and not isinstance(b[0],(list,tuple)): ink[max(0,b[1]-Y0):max(0,b[3]-Y0+1),max(0,b[0]-X0):max(0,b[2]-X0+1)]=False
        else:
            m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array([L(p) for p in b],np.int32)],1); ink[m>0]=False
    erased=np.zeros((H,W),bool)
    if cfg.get('erase_thin'):           # thin inner strokes facing the torso cell, inside these boxes, are a limb's own lines (the thick outline behind them is kept)
        seed=cfg['erase_seed']; c0=core&ink; sil0=fill_holes(c0)
        n0,l0=cv2.connectedComponents((sil0&~c0).astype(np.uint8),connectivity=4); cell=l0==l0[int(seed[1]-Y0),int(seed[0]-X0)]
        gk=cell.copy()
        for _ in range(cfg.get('thin_t',7)): gk=(cv2.dilate(gk.astype(np.uint8),np.ones((3,3),np.uint8))>0)&(ink|cell)
        for b in cfg['erase_thin']:
            m=np.zeros((H,W),bool); m[max(0,b[1]-Y0):b[3]-Y0+1,max(0,b[0]-X0):b[2]-X0+1]=True
            e=ink&m&gk&~(cv2.dilate((~sil0).astype(np.uint8),E(2*cfg.get('keep_outline',4)+1))>0); erased|=e; ink&=~e
    core=core&ink
    if erased.any():                    # the erased stroke's pale fringe goes too (paper), but never the fringe of a line that stays
        erased=(cv2.dilate(erased.astype(np.uint8),np.ones((7,7),np.uint8))>0)&~(cv2.dilate(core.astype(np.uint8),np.ones((3,3),np.uint8))>0)
    specs=cfg['parts']
    sealm=np.zeros((H,W),np.uint8)
    for s in cfg.get('seals',[]):
        pts=np.array([L(p) for p in s],np.int32); cv2.polylines(sealm,[pts],False,1,1)
    sil=fill_holes(core|(sealm>0))|fill_holes(ink)
    for b in cfg.get('unfill',[]):
        m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array([L(p) for p in b],np.int32)],1); sil&=~((m>0)&~ink)
    free=sil&~core&~(sealm>0)
    nc,cl,st,_=cv2.connectedComponentsWithStats(free.astype(np.uint8),connectivity=4)
    names=[k for k in specs if 'shared' not in specs[k] and 'mirror_of' not in specs[k]]
    pid={k:i+1 for i,k in enumerate(names)}
    cellpart=np.zeros(nc,int)
    for k in names:
        for p in specs[k].get('seeds',[]):
            x,y=L(p); c=cl[y,x]
            if c==0: print('  !! seed of %s at %s is on a line / outside'%(k,p)); continue
            if cellpart[c] and cellpart[c]!=pid[k]: print('  !! cell at %s claimed by %s and %s (missing seal?)'%(p,names[cellpart[c]-1],k))
            cellpart[c]=pid[k]
    for k in names:
        for b in specs[k].get('boxes',[]):   # every still-free cell whose centre lies in a box
            for c in range(1,nc):
                cx=st[c,0]+st[c,2]/2+X0; cy=st[c,1]+st[c,3]/2+Y0
                if b[0]<=cx<=b[2] and b[1]<=cy<=b[3] and not cellpart[c]: cellpart[c]=pid[k]
    P=cellpart[cl]
    d=cfg.get('line_w',4)
    for it in range(60):                 # unseeded cells (eyes, dots, buttons) take the part around them
        un=[c for c in range(1,nc) if cellpart[c]==0]
        if not un: break
        ch=False
        for c in un:
            m=cv2.dilate((cl==c).astype(np.uint8),E(2*(d+2)+1))>0
            v=P[m&(P>0)]
            if len(v): cellpart[c]=np.bincount(v).argmax(); ch=True
        P=cellpart[cl]
        if not ch: break
    P[cl==0]=0
    masks={}; inkP={}; assigned=np.zeros((H,W),bool); near={}; gd={}
    R=d+4
    for k in names:
        cm=(P==pid[k]); masks[k]=cm
        gk=cm.copy(); dist=np.full((H,W),99,np.uint8); dist[cm]=0     # steps from the cell through line pixels only
        for step in range(1,R+1):
            g2=(cv2.dilate(gk.astype(np.uint8),np.ones((3,3),np.uint8))>0)&(ink|cm); dist[g2&~gk]=step; gk=g2
        gd[k]=dist; near[k]=gk
    for k in names:
        ik=ink&near[k]
        # a line between me and a neighbour is shared (copied to both); what runs on past it into the neighbour is the neighbour's
        for o in names:
            if o==k: continue
            ik&=~((gd[o]<=R)&(gd[k].astype(int)+gd[o]>R+1+cfg.get('stub_tol',0)))
        for other in specs[k].get('not_lines_of',[]): ik&=~(gd[other]<=d+1)
        inkP[k]=ik; assigned|=ink&near[k]
    for k in names:
        for b in specs[k].get('marks',[]):
            m=np.zeros((H,W),bool); m[max(0,b[1]-Y0):b[3]-Y0+1,max(0,b[0]-X0):b[2]-X0+1]=True
            for o in names:
                if o!=k: inkP[o]&=~m
            inkP[k]|=ink&m; assigned|=ink&m
    left=ink&~assigned
    for it in range(600):                # stalks, whiskers, far fringe: follow the line they are attached to
        if not left.any(): break
        ch=False
        for k in names:
            gk=cv2.dilate(inkP[k].astype(np.uint8),np.ones((3,3),np.uint8))>0
            add=gk&left
            if add.any(): inkP[k]|=add; left&=~add; ch=True
        if not ch: break
    if left.sum()>12:
        b=bounds(left); print('  note: %d line px attached to no part near x%d-%d y%d-%d'%(left.sum(),b[0]+X0,b[2]+X0,b[1]+Y0,b[3]+Y0))
    sealpx=(sealm>0)&sil&~core
    full={}
    drops=[k for k in names if specs[k]['kind']=='drop']
    for k in names:
        m=masks[k]|inkP[k]
        m|=sealpx&(cv2.dilate(masks[k].astype(np.uint8),np.ones((3,3),np.uint8))>0)
        full[k]=m
    for k in names:                      # trim the stubs a dropped limb's lines leave on the kept part
        if k in drops: continue
        for dname in drops+list(specs[k].get('trim_near',[])):
            nd=cv2.dilate(masks[dname].astype(np.uint8),E(2*(d+3)+1))>0
            ko=specs[k].get('stub_open',9)
            op=cv2.morphologyEx(full[k].astype(np.uint8),cv2.MORPH_OPEN,E(ko))>0
            rem=full[k]&~op&inkP[k]&(gd[dname]<=4)&(gd[k]>=d)
            full[k]&=~rem; inkP[k]&=~rem
        n2,l2,s2,_=cv2.connectedComponentsWithStats(full[k].astype(np.uint8),connectivity=8)
        for i in range(1,n2):
            if s2[i,4]<specs[k].get('min_piece',10): full[k][l2==i]=False; inkP[k][l2==i]=False
    if cfg.get('debug',True):
        pal=[(255,90,90),(90,160,255),(120,220,120),(255,200,60),(200,120,255),(90,220,220),(255,150,210),(170,170,90)]
        dbg=np.full((H,W,3),255,np.uint8); dbg[sil]=(225,225,225)
        for i,k in enumerate(names):
            c=np.array(pal[i%8]); dbg[masks[k]]=c if specs[k]['kind']!='drop' else (150,150,150)
        dbg[(P==0)&free]=(255,255,0)
        dbg[core]=(0,0,0); dbg[sealm>0]=(255,0,255)
        Sg=cfg.get('debug_scale',4); im=Image.fromarray(dbg).resize((W*Sg,H*Sg),Image.NEAREST); dr=ImageDraw.Draw(im)
        for x in range((X0//10+1)*10,X1,10):
            dr.line(((x-X0)*Sg,0,(x-X0)*Sg,H*Sg),fill=(255,170,170),width=1)
            if x%20==0: dr.text(((x-X0)*Sg+2,2),str(x),fill=(200,0,0))
        for y in range((Y0//10+1)*10,Y1,10):
            dr.line((0,(y-Y0)*Sg,W*Sg,(y-Y0)*Sg),fill=(170,190,255),width=1)
            if y%20==0: dr.text((2,(y-Y0)*Sg+1),str(y),fill=(0,0,200))
        im.save(out+'debug_cells.png')
    names=[k for k in names if k not in drops]
    imgs={}; boxes={}; own={}
    order=cfg['draw_order']
    def cut(k):
        s=specs[k]; m=full[k].copy(); under=np.zeros_like(m)
        for t in ([s['tuck']] if isinstance(s.get('tuck'),str) else s.get('tuck',[])):
            nb=cv2.erode(fill_holes(full[t]).astype(np.uint8),E(7))>0; r=s.get('tuck_n',10)
            ys,xs=np.nonzero(m); near_t=cv2.dilate(nb.astype(np.uint8),np.ones((5,5),np.uint8))>0
            cols=np.zeros(W,bool); tops=np.full(W,H)
            for x in range(xs.min(),xs.max()+1):
                yy=np.nonzero(m[:,x])[0]
                if len(yy) and (near_t[yy.min(),x] or nb[max(yy.min()-2,0),x]): cols[x]=True; tops[x]=yy.min()
            if s.get('tuck_dir','up')=='up' and cols.any():
                xa=np.nonzero(cols)[0]; cols[xa.min():xa.max()+1]=True       # one straight-topped patch of paper
                y_top=max(int(tops[cols].min())-r,0); ybot=int(np.median(tops[xa]))+2
                for x in np.nonzero(cols)[0]:
                    yy=np.nonzero(m[:,x])[0]; yb=yy.min() if len(yy) else ybot
                    under[y_top:max(yb,y_top),x]=True
                under&=nb&~m
        for poly in s.get('under',[]):
            pm=np.zeros((H,W),np.uint8); cv2.fillPoly(pm,[np.array([L(p) for p in poly],np.int32)],1); under|=(pm>0)&~m
        tot=m|under
        ys,xs=np.nonzero(tot); pad=3
        x0=max(xs.min()-pad,0); y0=max(ys.min()-pad,0); x1=min(xs.max()+pad,W-1); y1=min(ys.max()+pad,H-1)
        sl=(slice(y0,y1+1),slice(x0,x1+1)); mm=m[sl]; uu=under[sl]; ik=inkP[k][sl]; gg=g[sl]; cc=core[sl]
        o=np.zeros((y1-y0+1,x1-x0+1,4),np.uint8)
        o[mm,:3]=rgb[sl][mm]; o[mm,3]=255
        inside=mm&~ik
        if not colour:
            o[inside&(gg>=cfg.get('paper_t',236)),:3]=PAPER
            o[inside&ink[sl],:3]=PAPER                     # a neighbour's line never shows
            oth=cv2.dilate((ink[sl]&~ik).astype(np.uint8),np.ones((3,3),np.uint8))>0
            o[inside&oth,:3]=PAPER
        else:
            oth=cv2.dilate((ink[sl]&~ik).astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool)&inside
            src=inside&~oth
            if oth.any() and src.any():                    # neighbour's line fringe -> nearest own flat colour already on the sheet
                _,idx=cv2.distanceTransformWithLabels((~src).astype(np.uint8),cv2.DIST_L2,3,labelType=cv2.DIST_LABEL_PIXEL)
                sy,sx=np.nonzero(src); lut=np.zeros((idx.max()+1,3),np.uint8); lut[idx[sy,sx]]=o[sy,sx,:3]; o[oth,:3]=lut[idx[oth]]
        o[mm&erased[sl]&~ik,:3]=PAPER
        o[uu,:3]=PAPER if not s.get('tuck_colour') else np.array(s['tuck_colour'],np.uint8); o[uu,3]=255
        tt=mm|uu
        er=cv2.erode(tt.astype(np.uint8),np.ones((3,3),np.uint8))>0
        edge=tt&~er
        rim=edge&ik&~cc
        if not colour: o[rim,:3]=INKCOL
        o[rim,3]=(np.clip((TS+20-gg[rim].astype(float))/(TS+20-T+1),0.2,1)*255).astype(np.uint8)
        cutedge=edge&~ik
        o[cutedge,3]=150
        solid=fill_holes(ik|masks[k][sl]|uu)          # a neighbour's line pixels at my rim (they would show as pale specks) are not mine
        drop=mm&~solid; o[drop,3]=0; mm=mm&solid
        tt=mm|uu; er=cv2.erode(tt.astype(np.uint8),np.ones((3,3),np.uint8))>0; e2=tt&~er&~ik
        o[e2,3]=np.minimum(o[e2,3],150)
        lone=e2&~(cv2.dilate((tt&~e2).astype(np.uint8),np.ones((3,3),np.uint8))>0); o[lone,3]=0
        al=o[...,3]>0; light=al&~ik; l8=light.astype(np.uint8)       # thin pale slivers sticking out past the outline (specks) are dropped
        thin=light&~(cv2.morphologyEx(l8,cv2.MORPH_OPEN,np.ones((4,4),np.uint8))>0)
        rimz=cv2.dilate((~al).astype(np.uint8),np.ones((7,7),np.uint8))>0
        sp_=thin&rimz&~fill_holes(ik)
        o[sp_,3]=0
        al=o[...,3]>0                                   # pinholes and slits inside a line (pixels no rule gave to the part) get the sheet's own pixels back
        cl=cv2.morphologyEx(al.astype(np.uint8),cv2.MORPH_CLOSE,E(5))>0
        add=cl&~al&ink[sl]; o[add,:3]=rgb[sl][add] if colour else INKCOL; o[add,3]=255
        if not colour: o[add,3]=(np.clip((TS+20-gg[add].astype(float))/(TS+20-T+1),0.35,1)*255).astype(np.uint8)
        own[k]=(m[sl],)
        return o,(x0+X0,y0+Y0)
    for k in names: imgs[k],boxes[k]=cut(k)
    axis=cfg.get('axis_x')
    for k,s in specs.items():
        if 'mirror_of' in s and 'shared' not in s:
            mname=s['mirror_of']; im=np.ascontiguousarray(imgs[mname][:,::-1]); bx=boxes[mname]; w=im.shape[1]
            x=int(round(2*axis-(bx[0]+w)+1))+s.get('dx',0); imgs[k]=im; boxes[k]=(x,bx[1]+s.get('dy',0))
        if 'shared' in s:
            sh=s['shared']; src=Image.open(APPROVED+'%s/parts/%s.png'%(sh['from'],sh['part'])).convert('RGBA')
            if sh.get('flip'): src=ImageOps.mirror(src)
            sc=sh.get('scale',1.0)
            if sc!=1.0:
                a=np.array(src).astype(np.float32); a[...,:3]*=a[...,3:]/255.0     # premultiplied resample (no dark halo)
                w2,h2=max(1,round(src.width*sc)),max(1,round(src.height*sc))
                a=cv2.resize(a,(w2,h2),interpolation=cv2.INTER_AREA if sc<1 else cv2.INTER_CUBIC); a=np.clip(a,0,255)
                al=a[...,3:]; a[...,:3]=np.where(al>0,a[...,:3]*255.0/np.maximum(al,1),0); src=Image.fromarray(np.clip(a,0,255).astype(np.uint8))
            imgs[k]=np.array(src); boxes[k]=None
    def ab(k):
        b=bounds(imgs[k][...,3]>60); x,y=boxes[k]; return x+b[0],y+b[1],x+b[2],y+b[3]
    def rowc(k,r0,r1):
        a=imgs[k][...,3]>60; ys,xs=np.nonzero(a[max(0,r0):r1+1]); return (xs.min()+xs.max())/2
    pend=[k for k in specs if 'shared' in specs[k]]
    for rnd in range(4):
        for k in list(pend):
            s=specs[k]; sh=s['shared']; a=imgs[k][...,3]>60; b=bounds(a)
            if sh.get('rule')=='arm':   # owner's rule: arm top a few px under the body top, tucked just inside the body edge
                ba=own['body'][0]; top=boxes['body'][1]+np.nonzero(ba)[0].min()+sh.get('shoulder',3)
                row=int(top+sh.get('edge_row',5)-boxes['body'][1]); xs=np.nonzero(ba[row])[0]
                ex=boxes['body'][0]+(xs.max() if sh['side']=='right' else xs.min()); ins=sh.get('inset',3)
                sh['top_at']=(ex-ins if sh['side']=='right' else ex+ins, top)
            if sh.get('rule')=='leg':   # leg top 7 px under the hem at the leg's centre
                ba=own['body'][0]; col=int(round(sh['x']-boxes['body'][0])); ys=np.nonzero(ba[:,col])[0]
                sh['top_at']=(sh['x'],boxes['body'][1]+ys.max()-sh.get('hem',7))
            if 'top_at' in sh:      # ink top-centre at this sheet point
                tc=rowc(k,b[1],b[1]+4); boxes[k]=(int(round(sh['top_at'][0]-tc)),int(round(sh['top_at'][1]-b[1]))); pend.remove(k); continue
            p=s['parent']
            if boxes.get(p) is None: continue
            pb=ab(p); pbl=bounds(imgs[p][...,3]>60)
            pcx=boxes[p][0]+rowc(p,pbl[3]-6,pbl[3]); ov=sh.get('overlap',8)
            tc=rowc(k,b[1],b[1]+4) if s['kind']=='hand' else (b[0]+b[2])/2
            boxes[k]=(int(round(pcx-tc+sh.get('dx',0))),int(round(pb[3]-ov-b[1]))); pend.remove(k)
    for k in specs:
        if specs[k]['kind']!='drop': Image.fromarray(imgs[k]).save(out+'parts/%s.png'%k)
    live_specs={k:s for k,s in specs.items() if s['kind']!='drop'}
    J={}
    for k,s in live_specs.items():
        im=imgs[k]; a=im[...,3]>60; b=bounds(a)
        if 'joint' in s: j=(s['joint'][0]-boxes[k][0],s['joint'][1]-boxes[k][1])
        elif 'mirror_of' in s and 'shared' not in s: mj=J[s['mirror_of']]; j=(im.shape[1]-1-mj[0],mj[1])
        elif s['kind'] in ('arm','leg','hand','foot') and not s.get('joint_contact'): j=(rowc(k,b[1],b[1]+4),b[1]+3)
        elif s.get('parent') and k in full and s['parent'] in full:
            con=(cv2.dilate(full[k].astype(np.uint8),np.ones((7,7),np.uint8))>0)&full[s['parent']]
            if con.any(): ys,xs=np.nonzero(con); j=(xs.mean()+X0-boxes[k][0],ys.mean()+Y0-boxes[k][1])
            else: j=((b[0]+b[2])/2,b[3])
        else: j=((b[0]+b[2])/2,b[3]-3)
        J[k]=(float(j[0]),float(j[1]))
    assert set(order)==set(live_specs),set(order)^set(live_specs)
    PJ={}
    for z,k in enumerate(order):
        s=specs[k]; im=imgs[k]; a=im[...,3]>60; b=bounds(a); bx=boxes[k]
        dd=dict(file='parts/%s.png'%k,kind=s['kind'],sheet_box=dict(x=int(bx[0]),y=int(bx[1]),w=im.shape[1],h=im.shape[0]),
            ink_bbox=dict(x0=int(bx[0]+b[0]),y0=int(bx[1]+b[1]),x1=int(bx[0]+b[2]),y1=int(bx[1]+b[3])),size=[im.shape[1],im.shape[0]],
            parent=s.get('parent'),z=z,joint_local=dict(x=round(J[k][0],1),y=round(J[k][1],1)),
            joint_sheet=dict(x=round(bx[0]+J[k][0],1),y=round(bx[1]+J[k][1],1)),
            rest_joint_sheet=dict(x=round(bx[0]+J[k][0],1),y=round(bx[1]+J[k][1],1)),
            rest_offset_from_sheet=dict(dx=0.0,dy=0.0),optional_spare=bool(s.get('spare',False)),
            open_end=s.get('open_end','none'),closed_end=s.get('closed_end','all round'),flip_x=bool('mirror_of' in s or s.get('shared',{}).get('flip')))
        if 'mirror_of' in s: dd['mirror_of']=s['mirror_of']
        if 'shared' in s:
            sh=s['shared']; dd['shared_from']=sh['from']; dd['shared_part']=sh['part']; dd['shared_scale']=sh.get('scale',1.0)
            dd['derived']='shared drawing from the approved set (%s/%s), uniformly resampled x%.3f to this sheet\'s pixel scale; sheet_box is its rest position (it is not on this sheet)'%(sh['from'],sh['part'],sh.get('scale',1.0))
            dd['source']='shared (approved rig sheet)'
        else: dd['source']=s.get('source','cut from the front drawing as drawn')
        if 'tuck' in s or 'under' in s: dd['derived_paper']='even paper added under the neighbour (%s), hidden at rest'%(s.get('tuck','see under'))
        if s.get('fused'): dd['fused']=s['fused']
        if s.get('note'): dd['note']=s['note']
        PJ[k]=dd
    for k,dd in PJ.items():
        p=dd['parent']
        dd['attach_in_parent_local']=dict(x=round(dd['joint_sheet']['x']-boxes[p][0],1),y=round(dd['joint_sheet']['y']-boxes[p][1],1)) if p else None
    live=[k for k in order if not specs[k].get('spare')]
    ys0=min(PJ[k]['ink_bbox']['y0'] for k in live); ys1=max(PJ[k]['ink_bbox']['y1'] for k in live)
    hpx=ys1-ys0+1
    doc=dict(character=name,key=cfg.get('key'),game_name=cfg.get('game_name'),one_piece=len(live_specs)==1,rigidity=cfg.get('rigidity','movable'),
      source=dict(sheet=cfg['sheet'],size=[S.shape[1],S.shape[0]],region=[X0,Y0,X1,Y1],view=cfg.get('view','front'),note=cfg.get('source_note','')),
      unit_scale=dict(standing_height_px=int(hpx),drawn_height_px=cfg.get('drawn_height_px'),px_per_rig_sheet_px=cfg.get('rig_scale'),note='Source pixels are untouched. Scale the whole rig by game_height / standing_height_px. px_per_rig_sheet_px = this sheet\'s pixels per pixel of the approved rig sheet; it is used only to resample shared limbs (derived).'),
      conventions=dict(left_right='screen-left / screen-right as seen on the sheet',
        joint_local='pivot in part-local pixels, origin = top-left of the part PNG',
        rest_pose='Own parts rest exactly where they are drawn (rest_offset 0). Shared limbs hang by the approved overlaps, scaled: arm top about 4 px under the body top, hem over leg top 7 px, leg end into foot 4 px, arm end into hand 8 px. Draw order puts every closed end over the open end it meets.',
        attach_in_parent_local='rest pivot position in the parent PNG local pixels (parent unrotated)',z='draw order, 0 = back',
        transforms='part_origin = parent_origin + attach_in_parent_local - joint_local, then rotate about joint',
        mirrored_pairs='A part with flip_x true is the flipped master (one drawing used twice). The flipped PNG is written out as well.',
        shared_lines='Where two own parts meet at one drawn line, the line is copied to both parts.',
        open_end='open cut: straight soft edge, paper only, meant to stay under the neighbour; derived_paper = even paper added under the neighbour so the joint stays covered when it turns',
        shared_parts='Plain hands, arms, legs and feet use the approved shared drawings (see shared_from).'),
      ink_colour_rgb=INKCOL.tolist(),paper_colour_rgb=PAPER.tolist(),draw_order=order,notes=cfg.get('notes',[]),defects=cfg.get('defects',[]),parts=PJ)
    json.dump(doc,open(out+name+'_parts.json','w'),indent=1)
    def compose(nm,S_=1,ex=0):
        bx=[(k,boxes[k][0],boxes[k][1]) for k in nm]
        if ex:
            cx=np.mean([x+imgs[k].shape[1]/2 for k,x,y in bx]); cy=np.mean([y+imgs[k].shape[0]/2 for k,x,y in bx])
            bx=[(k,int(x+(x+imgs[k].shape[1]/2-cx)*ex),int(y+(y+imgs[k].shape[0]/2-cy)*ex)) for k,x,y in bx]
        x0=min(x for _,x,y in bx); y0=min(y for _,x,y in bx); x1=max(x+imgs[k].shape[1] for k,x,y in bx); y1=max(y+imgs[k].shape[0] for k,x,y in bx)
        c=Image.new('RGBA',(int(x1-x0)+8,int(y1-y0)+8),(214,226,200,255))
        for k,x,y in bx: c.alpha_composite(Image.fromarray(imgs[k]),(int(x-x0)+4,int(y-y0)+4))
        return c.convert('RGB').resize((c.width*S_,c.height*S_),Image.NEAREST)
    compose(live,6).save(out+'pose.png'); compose(live,1).save(out+'pose_1x.png')
    orig=Image.fromarray(S[Y0:Y1,X0:X1]); orig.save(out+'original_front.png')
    Sx=cfg.get('view_scale',3)
    a=orig.resize((orig.width*Sx,orig.height*Sx),Image.LANCZOS); b=compose(live,Sx); c=compose(live,Sx,cfg.get('explode',0.8))
    hh=max(a.height,b.height,c.height); chk=Image.new('RGB',(a.width+b.width+c.width+20,hh),(255,255,255))
    chk.paste(a,(0,0)); chk.paste(b,(a.width+10,0)); chk.paste(c,(a.width+b.width+20,0)); chk.save(out+'check.png')
    print('==',name,'height',hpx,[(k,imgs[k].shape[1],imgs[k].shape[0]) for k in order])
    return doc,boxes,imgs
def grid(cfg_sheet,region,path,S=4,step=10):
    A=sheet(cfg_sheet); x0,y0,x1,y1=region; x0=max(x0,0); y0=max(y0,0); im=Image.fromarray(A[y0:y1,x0:x1]); im=im.resize((im.width*S,im.height*S),Image.LANCZOS)
    d=ImageDraw.Draw(im)
    for x in range((x0//step+1)*step,x1,step):
        d.line(((x-x0)*S,0,(x-x0)*S,im.height),fill=(255,150,150) if x%50 else (255,0,0),width=1)
        if x%20==0: d.text(((x-x0)*S+2,2),str(x),fill=(255,0,0))
    for y in range((y0//step+1)*step,y1,step):
        d.line((0,(y-y0)*S,im.width,(y-y0)*S),fill=(150,180,255) if y%50 else (0,0,255),width=1)
        if y%20==0: d.text((2,(y-y0)*S+1),str(y),fill=(0,0,255))
    im.save(path); return im
