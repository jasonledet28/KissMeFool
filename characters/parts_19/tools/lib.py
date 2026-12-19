#!/usr/bin/env python3
"""Generic version of the rabbit pilot (cut.py + clean.py + rig.py + check.py + pose.py) for the other characters.
Nothing is drawn: RGB is the sheet's own pixels; the only added pixels are even sheet paper inside outlines.
build(cfg) writes <out>/<name>/parts/*.png, <name>_parts.json, check_sheet.png, pose.png."""
import os, json, cv2, numpy as np
from PIL import Image, ImageDraw
SHEET='/tmp/map/rig/sheet_original.png'
ROOT='/tmp/map/agent_parts2/'
A=np.array(Image.open(SHEET).convert('RGB'))
G=cv2.cvtColor(A,cv2.COLOR_RGB2GRAY)
PAPER=np.array([250,245,236],np.uint8)      # same even paper the rabbit pilot ended up with
INKCOL=np.array([23,21,19],np.uint8)
E=lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))
OV=dict(chin=10,hem=7,foot=4,hand=8)        # owner's rest overlaps

def fill_holes(m):
    h,w=m.shape; pad=np.full((h+2,w+2),255,np.uint8); pad[1:-1,1:-1]=np.where(m,0,255)
    cv2.floodFill(pad,None,(0,0),0)
    return m|(pad[1:-1,1:-1]>0)

_soft=(G<215).astype(np.uint8)
_n,_LAB,_ST,_CEN=cv2.connectedComponentsWithStats(_soft,connectivity=8)
_ok=np.zeros(_n,bool); _ok[np.unique(_LAB[G<110])]=True; _ok[0]=False
INK=_ok[_LAB]                      # every line on the sheet (specks that touch no line are not ink)
def ink_in(box,exclude=(),clip=False,pad=0):
    """ink mask over the whole sheet for one part. Default: whole connected lines whose box centre lies in the selection box
    (so a neighbour's line is never sliced). clip=True: every ink pixel inside the box (used to split leg from foot)."""
    x0,y0,x1,y1=box
    m=np.zeros(G.shape,bool)
    if clip:
        m[y0:y1+1,x0:x1+1]=INK[y0:y1+1,x0:x1+1]
    else:
        ids=np.unique(_LAB[y0:y1+1,x0:x1+1]); 
        for i in ids:
            if i==0 or not _ok[i]: continue
            cx=_ST[i,0]+_ST[i,2]/2; cy=_ST[i,1]+_ST[i,3]/2
            if x0<=cx<=x1 and y0<=cy<=y1: m|=(_LAB==i)
    for ex in exclude: m[ex[1]:ex[3]+1,ex[0]:ex[2]+1]=False
    return m
def poly_mask(poly):
    m=np.zeros(G.shape,np.uint8); cv2.fillPoly(m,[np.array(poly,np.int32)],1); return m>0
def bars(box):
    """horizontal line bands (row ranges) in a sheet box, top to bottom"""
    x0,y0,x1,y1=box; m=INK[y0:y1+1,x0:x1+1]&(G[y0:y1+1,x0:x1+1]<150); out=[]
    for r in range(m.shape[0]):
        xs=np.nonzero(m[r])[0]
        if len(xs) and xs.max()-xs.min()>=8 and len(xs)>=0.75*(xs.max()-xs.min()+1):
            if out and out[-1][1]==y0+r-1: out[-1][1]=y0+r
            else: out.append([y0+r,y0+r])
    return out
def legfoot(box,which=-2):
    """split a fused leg+foot drawing at the line they share (the bar above the sole): returns leg box, foot box (both clip boxes).
    A thin shared line goes to both parts; a double line (cuff + shoe top) is split between them."""
    b=bars(box); r0,r1=b[which]
    if r1-r0>=6: m=(r0+r1)//2; lb,ft=m,m+1
    else: lb,ft=r1,r0
    return (box[0],box[1],box[2],lb),(box[0],ft,box[2],box[3])

def silhouette(ink,g,spec):
    core=ink&(g<150)
    k=spec.get('close',0)
    base=core
    if k: base=cv2.morphologyEx(core.astype(np.uint8),cv2.MORPH_CLOSE,E(k))>0
    sil=fill_holes(base)|fill_holes(ink)       # faint stretches of an outline still close the shape
    op=spec.get('open','')
    H,W=core.shape
    ys,xs=np.nonzero(core)
    hull=np.zeros(core.shape,np.uint8)
    if len(xs)>2: cv2.fillConvexPoly(hull,cv2.convexHull(np.stack([xs,ys],1).astype(np.int32)),1)
    if op:
        c=core.astype(np.int32)
        left=np.cumsum(c,1)>0; right=np.cumsum(c[:,::-1],1)[:,::-1]>0
        up=np.cumsum(c,0)>0; down=np.cumsum(c[::-1],0)[::-1]>0
        if op=='top': inside=left&right&down
        elif op=='bottom': inside=left&right&up
        elif op=='both': inside=left&right
        elif op=='sides': inside=up&down
        elif op=='left': inside=up&down&right
        elif op=='right': inside=up&down&left
        elif op=='any3': inside=(left&right&(up|down))
        else: raise ValueError(op)
        if spec.get('tube'):
            # limb tube: fill only between the two side lines, taken from the nearest row where both are drawn
            lo=np.full(H,W,int); hi=np.full(H,-1,int)
            for y in range(H):
                r=np.nonzero(core[y])[0]
                if len(r): lo[y],hi[y]=r.min(),r.max()
            both=[y for y in range(H) if hi[y]>lo[y] and (~core[y,lo[y]:hi[y]+1]).any() and hi[y]-lo[y]>=6]
            span=np.zeros_like(core); X=np.arange(W)
            rows=spec.get('tube_rows')   # local row range the tube rule applies to
            for y in range(H):
                if rows and not (rows[0]<=y<=rows[1]): continue
                if both:
                    yb=min(both,key=lambda t:abs(t-y)); span[y]=(X>=lo[yb])&(X<=hi[yb])
            inside=inside|span
        inside=cv2.morphologyEx(inside.astype(np.uint8),cv2.MORPH_OPEN,E(3))>0
        sil=fill_holes((inside&(hull>0))|sil)
    if spec.get('_seals_local'):
        wall=core.astype(np.uint8).copy()
        for s in spec['_seals_local']: cv2.line(wall,s[0],s[1],1,1)
        f=fill_holes(wall>0)
        if (f&~(wall>0)).sum()>20: sil|=f      # only when the seals really close the shape (no stray seal lines otherwise)
    for s in spec.get('_unfill_local',[]):   # polygon regions forced outside (paper between things that is not inside an outline)
        m=np.zeros(core.shape,np.uint8); cv2.fillPoly(m,[np.array(s,np.int32)],1); sil&=~((m>0)&~core)
    # the pale outer fringe of a line is not 'inside': it becomes the soft ink rim
    outside=cv2.dilate((~sil).astype(np.uint8),np.ones((5,5),np.uint8))>0
    sil&=~(ink&~core&outside)
    n2,lab2,st,_=cv2.connectedComponentsWithStats(sil.astype(np.uint8),connectivity=8)
    for i in range(1,n2):
        if st[i,cv2.CC_STAT_AREA]<8: sil[lab2==i]=False
    return sil,core

def cut_part(name,spec,pad=4):
    """returns RGBA part image and its sheet box (x,y,w,h)"""
    bx=spec['box']
    m=ink_in(bx,spec.get('exclude',()),spec.get('clip',False))
    if 'poly' in spec: m&=poly_mask(spec['poly'])
    for b2 in spec.get('also',[]): m|=ink_in(b2,(),True)       # extra clipped boxes that belong to this part
    ys,xs=np.nonzero(m)
    if not len(xs): raise SystemExit('no ink in '+name)
    x0=xs.min()-pad; y0=ys.min()-pad; x1=xs.max()+pad; y1=ys.max()+pad
    w,h=x1-x0+1,y1-y0+1
    ink=m[y0:y1+1,x0:x1+1]
    g=G[y0:y1+1,x0:x1+1]; rgb=A[y0:y1+1,x0:x1+1]
    sp=dict(spec)
    sp['_seals_local']=[((a[0]-x0,a[1]-y0),(b[0]-x0,b[1]-y0)) for a,b in spec.get('seals',[])]
    sp['_unfill_local']=[[(p[0]-x0,p[1]-y0) for p in poly] for poly in spec.get('unfill',[])]
    sil,core=silhouette(ink,g,sp)
    if not sp.get('open') and not spec.get('line_only') and spec['kind'] in ('hand','arm') and (sil&~ink).sum()<40:
        # the outline does not close (open wrist / open shoulder): close the top with a straight edge between the line ends
        sp['open']='top'; sil,core=silhouette(ink,g,sp)
        spec['open_end']='top (wrist: outline is open there)' if spec['kind']=='hand' else 'top (shoulder: the two side lines do not meet)'
        spec['closed_end']='fingers' if spec['kind']=='hand' else 'bottom (wrist end)'
    other=INK[y0:y1+1,x0:x1+1]&~ink           # lines of other parts that fall in this frame
    other=cv2.dilate(other.astype(np.uint8),np.ones((5,5),np.uint8))>0
    out=np.zeros((h,w,4),np.uint8)
    out[sil,:3]=rgb[sil]; out[sil,3]=255
    hole=sil&~ink&((g>=236)|other)           # inside the lines: pale pixels become even sheet paper; faint marks stay; a neighbour's line never shows
    out[hole,:3]=PAPER
    if spec.get('wipe_faint'):
        sm=sil&~ink&(g>=spec['wipe_faint']); out[sm,:3]=PAPER
    edge=sil&~ink&~(cv2.erode(sil.astype(np.uint8),np.ones((3,3),np.uint8))>0)
    out[edge,:3]=PAPER; out[edge,3]=150
    rim=ink&~sil
    out[rim,:3]=INKCOL
    out[rim,3]=(np.clip((235-g[rim].astype(float))/175,0,1)*255).astype(np.uint8)
    stats=dict(inside=int(sil.sum()),filled=int(hole.sum()),rim=int(rim.sum()))
    if (sil&~ink).sum()<0.25*ink.sum(): stats['WARN']='looks UNFILLED (outline not closed?)'
    return out,(int(x0),int(y0),int(w),int(h)),stats

def alpha_bounds(img):
    ys,xs=np.nonzero(img[...,3]>0); return xs.min(),ys.min(),xs.max(),ys.max()
def row_cx(img,r0,r1):
    a=img[...,3]>60; ys,xs=np.nonzero(a[max(0,r0):r1+1]); return (xs.min()+xs.max())/2 if len(xs) else img.shape[1]/2

def build(cfg):
    name=cfg['name']; out=ROOT+name+'/'; os.makedirs(out+'parts',exist_ok=True)
    for f in os.listdir(out+'parts'): os.remove(out+'parts/'+f)
    specs=cfg['parts']; imgs={}; boxes={}; stats={}
    # 1 cut masters
    for n,s in specs.items():
        if 'mirror_of' in s: continue
        imgs[n],boxes[n],stats[n]=cut_part(n,s)
    # 2 mirrors: flipped master, placed where the twin was drawn (ink centre on ink centre)
    for n,s in specs.items():
        if 'mirror_of' not in s: continue
        m=s['mirror_of']; imgs[n]=np.ascontiguousarray(imgs[m][:,::-1]); w,h=boxes[m][2],boxes[m][3]
        if 'box' in s:
            tw=ink_in(s['box'],s.get('exclude',()),s.get('clip',specs[m].get('clip',False))); ys,xs=np.nonzero(tw)
            cx=(xs.min()+xs.max())/2; top=ys.min()
            ax0,ay0,ax1,ay1=alpha_bounds(imgs[n])
            boxes[n]=(int(round(cx-(ax0+ax1)/2)),int(top-ay0),w,h)
        else: boxes[n]=None
    for n in imgs: Image.fromarray(imgs[n]).save(out+'parts/%s.png'%n)
    # 3 joints (sheet px) by kind, overridable
    J={}
    for n,s in specs.items():
        im=imgs[n]; ax0,ay0,ax1,ay1=alpha_bounds(im); k=s['kind']
        if k=='head': j=((ax0+ax1)/2,ay1-4)
        elif k=='body': j=((ax0+ax1)/2,ay1-3)
        elif k=='arm': j=(row_cx(im,ay0,ay0+8),ay0+4)
        elif k=='hand': j=(row_cx(im,ay0,ay0+6),ay0+3)
        elif k in('leg','seg'): j=(row_cx(im,ay0,ay0+4),ay0+2)
        elif k=='foot': j=(row_cx(im,ay0,ay0+3),ay0+1)
        else: j=((ax0+ax1)/2,ay1-2)
        if 'joint_local' in s: j=s['joint_local']
        J[n]=(float(j[0]),float(j[1]))
    # 4 rest pose in the sheet frame; the root stays where it is drawn
    root=[n for n,s in specs.items() if s.get('parent') is None and not s.get('spare')][0]
    rest={}   # part top-left in sheet frame at rest
    def bounds(n):
        ax0,ay0,ax1,ay1=alpha_bounds(imgs[n]); x,y=rest[n]; return x+ax0,y+ay0,x+ax1,y+ay1
    rest[root]=(boxes[root][0],boxes[root][1])
    rb=bounds(root); rcx=(rb[0]+rb[2])/2
    if 'axis_x' in cfg: rcx=cfg['axis_x']
    def solid_edge(n,row,side):
        """x of the left/right edge of part n (rest frame) at sheet row"""
        a=imgs[n][...,3]>60; y=int(round(row-rest[n][1])); y=min(max(y,0),a.shape[0]-1)
        xs=np.nonzero(a[y])[0]
        if not len(xs): return None
        return rest[n][0]+(xs.min() if side=='l' else xs.max())
    order=[n for n in specs if n!=root]
    done={root}
    def place(n):
        if n in done: return
        s=specs[n]; p=s.get('parent'); k=s['kind']
        if s.get('spare') or p is None:
            rest[n]=(boxes[n][0],boxes[n][1]); done.add(n); return
        place(p)
        if 'mirror_of' in s and not s.get('own_rest'):
            m=s['mirror_of']; place(m); mx,my=rest[m]; w=imgs[m].shape[1]
            rest[n]=(2*rcx-(mx+w)+1,my); done.add(n); return
        im=imgs[n]; ax0,ay0,ax1,ay1=alpha_bounds(im); x,y=boxes[n][0],boxes[n][1]
        pb=bounds(p)
        if s.get('as_drawn'):      # head and body are one fused drawing on the sheet: keep them exactly as drawn
            x=x+(rest[p][0]-boxes[p][0]); y=y+(rest[p][1]-boxes[p][1])
        elif k=='head':
            y=pb[1]+OV['chin']-ay1; x=rcx-J[n][0]
        elif k=='seg':             # lower limb segment under an upper one (bone under bone)
            y=pb[3]-s.get('overlap',4)-ay0
            pcx=rest[p][0]+row_cx(imgs[p],alpha_bounds(imgs[p])[3]-6,alpha_bounds(imgs[p])[3]); x=pcx-J[n][0]
        elif k=='belt':            # sits across the parent's bottom hem
            y=pb[3]-s.get('overlap',12)-ay0; x=rcx-(ax0+ax1)/2
        elif k=='leg':
            y=pb[3]-OV['hem']-ay0
        elif k=='lower':   # skirt / hips under a separate top: its top edge tucks under the parent's hem
            y=pb[3]-s.get('overlap',10)-ay0; x=rcx-(ax0+ax1)/2
        elif k=='foot':
            y=pb[3]-OV['foot']-ay0; x=x+(rest[p][0]-boxes[p][0])
        elif k=='hand':
            y=pb[3]-OV['hand']-ay0
            pcx=rest[p][0]+row_cx(imgs[p],alpha_bounds(imgs[p])[3]-6,alpha_bounds(imgs[p])[3])
            x=pcx-J[n][0]
        elif k=='arm':
            side='l' if x+J[n][0]<rcx else 'r'
            if 'shoulder' in s or y+J[n][1]>pb[3]:   # arm drawn below the body on the sheet: lift the shoulder to the body's shoulder row
                y=pb[1]+s.get('shoulder',12)-J[n][1]
            ex=solid_edge(p,y+J[n][1]+s.get('edge_row',6),side)
            if ex is not None:
                inset=s.get('inset',4)
                x=(ex+inset if side=='l' else ex-inset)-J[n][0]
        else:   # hats, antennas, bows...: stay in the same place relative to the parent as drawn
            x=x+(rest[p][0]-boxes[p][0]); y=y+(rest[p][1]-boxes[p][1])
        nd=s.get('nudge',(0,0)); rest[n]=(round(x+nd[0]),round(y+nd[1])); done.add(n)
    for n in order: place(n)
    for n in specs:      # mirrors without their own drawn twin get a sheet box = rest position
        if boxes[n] is None: boxes[n]=(int(rest[n][0]),int(rest[n][1]),imgs[n].shape[1],imgs[n].shape[0])
    # 5 json
    zo=cfg['draw_order']
    assert set(zo)==set(specs),set(zo)^set(specs)
    P={}
    for z,n in enumerate(zo):
        s=specs[n]; b=boxes[n]; im=imgs[n]; ax0,ay0,ax1,ay1=alpha_bounds(im)
        jl=J[n]
        if 'mirror_of' in s and 'joint_local' not in s:
            mj=J[s['mirror_of']]; jl=(im.shape[1]-1-mj[0],mj[1]); J[n]=jl
        d=dict(file='parts/%s.png'%n,kind=s['kind'],sheet_box=dict(x=b[0],y=b[1],w=b[2],h=b[3]),
               ink_bbox=dict(x0=int(b[0]+ax0),y0=int(b[1]+ay0),x1=int(b[0]+ax1),y1=int(b[1]+ay1)),
               size=[b[2],b[3]],parent=s.get('parent'),z=z,
               joint_local=dict(x=round(jl[0],1),y=round(jl[1],1)),
               joint_sheet=dict(x=round(b[0]+jl[0],1),y=round(b[1]+jl[1],1)),
               rest_joint_sheet=dict(x=round(rest[n][0]+jl[0],1),y=round(rest[n][1]+jl[1],1)),
               rest_offset_from_sheet=dict(dx=float(rest[n][0]-b[0]),dy=float(rest[n][1]-b[1])),
               optional_spare=bool(s.get('spare',False)),
               open_end=specs[s.get('mirror_of',n)].get('open_end','none'),closed_end=specs[s.get('mirror_of',n)].get('closed_end','all round'))
        if 'mirror_of' in s: d['mirror_of']=s['mirror_of']; d['flip_x']=True
        else: d['flip_x']=False
        if s.get('note'): d['note']=s['note']
        P[n]=d
    for n,d in P.items():
        p=d['parent']
        if p and not d['optional_spare']:
            d['attach_in_parent_local']=dict(x=round(d['rest_joint_sheet']['x']-rest[p][0],1),y=round(d['rest_joint_sheet']['y']-rest[p][1],1))
        else: d['attach_in_parent_local']=None
    doc=dict(character=name,one_piece=bool(cfg.get('one_piece',False)),
      source=dict(sheet=SHEET,size=[1938,1290],note=cfg.get('source_note','')),
      conventions=dict(left_right='screen-left / screen-right as seen on the sheet',
        joint_local='pivot in part-local pixels, origin = top-left of the part PNG',
        rest_pose='Rest overlaps aimed for: chin into body 10 px, hem over leg top 7 px, leg end into foot 4 px, arm end into hand 8 px. Draw order puts every closed end over the open end it meets.',
        attach_in_parent_local='rest pivot position in the parent PNG local pixels (parent unrotated)',
        z='draw order, 0 = back',
        transforms='part_origin = parent_origin + attach_in_parent_local - joint_local, then rotate about joint',
        mirrored_pairs='Each pair is one drawing used twice: the side without mirror_of is the master cut from the sheet; the other has mirror_of and flip_x true. The mirrored PNG is written out as well.',
        open_end='which end of the part is an open cut (paper closed with a straight soft edge, meant to be hidden under a neighbour); closed_end = where the drawn outline closes'),
      ink_colour_rgb=INKCOL.tolist(),paper_colour_rgb=PAPER.tolist(),
      draw_order=zo,notes=cfg.get('notes',[]),parts=P)
    json.dump(doc,open(out+name+'_parts.json','w'),indent=1)
    # 6 pose + seams
    def compose(pos,S=6,only=None,bgc=(214,226,200,255)):
        names=[n for n in zo if (only is None or n in only)]
        x0=min(pos[n][0] for n in names); y0=min(pos[n][1] for n in names)
        x1=max(pos[n][0]+imgs[n].shape[1] for n in names); y1=max(pos[n][1]+imgs[n].shape[0] for n in names)
        c=Image.new('RGBA',(int(x1-x0),int(y1-y0)),bgc)
        for n in names: c.alpha_composite(Image.fromarray(imgs[n]),(int(pos[n][0]-x0),int(pos[n][1]-y0)))
        return c.convert('RGB').resize((c.width*S,c.height*S),Image.NEAREST),(x0,y0)
    live=[n for n in zo if not specs[n].get('spare')]
    pose,_=compose(rest,6,live); pose.save(out+'pose.png')
    pose1,_=compose(rest,1,live); pose1.save(out+'pose_1x.png')
    print('==',name)
    for n in zo: print('  %-14s box %s  joint %s  rest_off (%+d,%+d) %s'%(n,boxes[n],tuple(round(v,1) for v in J[n]),rest[n][0]-boxes[n][0],rest[n][1]-boxes[n][1],stats.get(n,'mirror of '+specs[n].get('mirror_of','?'))))
    for n in live:
        s=specs[n]; p=s.get('parent')
        if not p: continue
        b=bounds(n); pb=bounds(p); k=s['kind']
        if k=='head': print('  seam %-12s chin into %s: %+d px'%(n,p,b[3]-pb[1]))
        elif k=='leg': print('  seam %-12s hem over leg top: %+d px'%(n,pb[3]-b[1]))
        elif k=='lower': print('  seam %-12s top hem over lower part: %+d px'%(n,pb[3]-b[1]))
        elif k=='seg': print('  seam %-12s upper end into lower segment: %+d px'%(n,pb[3]-b[1]))
        elif k=='foot': print('  seam %-12s leg end into foot: %+d px'%(n,pb[3]-b[1]))
        elif k=='hand': print('  seam %-12s arm end into hand: %+d px'%(n,pb[3]-b[1]))
        elif k=='arm':
            a=np.zeros((2000,2400),bool)
            def put(m):
                im=imgs[m][...,3]>60; x,y=int(rest[m][0]),int(rest[m][1]); t=np.zeros_like(a); t[y:y+im.shape[0],x:x+im.shape[1]]=im; return t
            print('  seam %-12s arm/body shared pixels: %d'%(n,int((put(n)&put(p)).sum())))
    # 7 check sheet
    cx0,cy0,cx1,cy1=cfg['region']; W,H=cx1-cx0,cy1-cy0; S=4
    orig=Image.fromarray(A[cy0:cy1,cx0:cx1])
    c=Image.new('RGBA',(W,H),(214,226,200,255)); cov=np.zeros((H,W),bool)
    for n in zo:
        b=boxes[n]; im=Image.fromarray(imgs[n]); c.alpha_composite(im,(b[0]-cx0,b[1]-cy0)) if (0<=b[0]-cx0 and 0<=b[1]-cy0) else None
        al=imgs[n][...,3]>0; yy,xx=np.nonzero(al); yy=yy+b[1]-cy0; xx=xx+b[0]-cx0; ok=(yy>=0)&(yy<H)&(xx>=0)&(xx<W); cov[yy[ok],xx[ok]]=True
    g=G[cy0:cy1,cx0:cx1]; lost=(g<200)&~cov
    for ex in cfg.get('not_character',[]): lost[max(0,ex[1]-cy0):ex[3]+1-cy0,max(0,ex[0]-cx0):ex[2]+1-cx0]=False
    nl,ll,stl,_=cv2.connectedComponentsWithStats(lost.astype(np.uint8),connectivity=8)
    for i in range(1,nl):
        if stl[i,4]>=6: print('  UNCOVERED ink: x%d-%d y%d-%d area %d'%(stl[i,0]+cx0,stl[i,0]+stl[i,2]-1+cx0,stl[i,1]+cy0,stl[i,1]+stl[i,3]-1+cy0,stl[i,4]))
    dd=np.array(orig).copy(); dd[(g<235)]=(120,120,120); dd[lost]=(255,0,0)
    up=lambda im: im.resize((im.width*S,im.height*S),Image.NEAREST)
    names=zo; pad=10; cols=5
    cw=max(imgs[n].shape[1] for n in names)+pad; ch=max(imgs[n].shape[0] for n in names)+pad+12; rows=(len(names)+cols-1)//cols
    lay=Image.new('RGB',(cols*cw,rows*ch),(214,226,200)); d=ImageDraw.Draw(lay)
    for i,n in enumerate(names):
        part=Image.fromarray(imgs[n]); X=(i%cols)*cw+pad//2; Y=(i//cols)*ch+pad//2+10
        lay.paste(part,(X,Y),part); d.rectangle((X-1,Y-1,X+part.width,Y+part.height),outline=(200,60,60))
        jx,jy=J[n]; d.ellipse((X+jx-2,Y+jy-2,X+jx+2,Y+jy+2),outline=(0,90,255),fill=(255,255,0))
    lay=lay.resize((lay.width*3,lay.height*3),Image.NEAREST); d=ImageDraw.Draw(lay)
    for i,n in enumerate(names): d.text(((i%cols)*cw*3+4,(i//cols)*ch*3+2),n+(' (mirror)' if 'mirror_of' in specs[n] else ''),fill=(0,0,0))
    tw=max(W*S*3,lay.width); tot=Image.new('RGB',(tw,H*S+lay.height+44),(255,255,255)); d=ImageDraw.Draw(tot)
    tot.paste(up(orig),(0,20)); tot.paste(up(c.convert('RGB')),(W*S,20)); tot.paste(up(Image.fromarray(dd)),(2*W*S,20)); tot.paste(lay,(0,H*S+44))
    d.text((4,4),'LEFT original crop | MID parts at sheet positions (mirrored twins are the flipped master) | RIGHT original ink grey, ink no part covers RED',fill=(200,0,0))
    d.text((4,H*S+26),'PARTS SEPARATE x3: red = part box, yellow dot = joint (pivot)',fill=(200,0,0))
    tot.save(out+'check_sheet.png')
    return pose1
