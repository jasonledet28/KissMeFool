#!/usr/bin/env python3
"""Mice 33-42 from the owner's 3-view mouse parts sheet (612c448b): every separate piece on the sheet becomes a part, at native size, pixels untouched."""
import sys, os, json; sys.path.insert(0,'/tmp/map/agent_parts3/tools')
import numpy as np, cv2
from PIL import Image, ImageDraw
from mice_cc import A, lab, comps, M
R='/tmp/map/agent_parts3/mice/'
NAMES=['overalls_kid','flower_girl','bookworm','hoodie_kid','king','chef','musician','explorer','athlete','dj']
GAME=['Overalls Kid','Flower Girl','Bookworm','Hoodie Kid','King','Chef','Musician','Explorer','Athlete','DJ']
COLS=[(0,420),(420,822),(822,1272),(1272,1700),(1700,2172)]
GSHEET='/mnt/user-data/uploads/945be2be-image.png'
LV=json.load(open('/tmp/map/characters/mice/work/layout_views.json'))
def part_img(c):
    m=(lab==c['id']); m=cv2.dilate(m.astype(np.uint8),np.ones((5,5),np.uint8))>0
    x0=max(c['x']-3,0); y0=max(c['y']-3,0); x1=c['x']+c['w']+3; y1=c['y']+c['h']+3
    o=A[y0:y1,x0:x1].copy(); mm=m[y0:y1,x0:x1]
    # only this piece: other pieces' pixels inside the frame are cleared
    other=(lab[y0:y1,x0:x1]>0)&(lab[y0:y1,x0:x1]!=c['id']); other=cv2.dilate(other.astype(np.uint8),np.ones((5,5),np.uint8))>0
    o[~mm|(other&(lab[y0:y1,x0:x1]!=c['id'])),3]=0
    o[o[...,3]<40,3]=0       # the sheet's faint glow around pieces is not part of the drawing
    return o,(x0,y0)
def mask_img(m,strip_from=None):
    ys,xs=np.nonzero(m); md=cv2.dilate(m.astype(np.uint8),np.ones((5,5),np.uint8))>0
    x0=max(xs.min()-3,0); y0=max(ys.min()-7,0); x1=xs.max()+4; y1=ys.max()+4
    o=A[y0:y1,x0:x1].copy(); mm=md[y0:y1,x0:x1]; o[~mm,3]=0; o[o[...,3]<40,3]=0
    return o,(x0,y0)
SPLIT={(4,'back'):dict(hem=301,gapx=2084),(2,'front'):dict(hem=288,gapx=900,legs_piece=True)}
def tail_edge(bi,bb):
    r=bi[max(bb[3]-14,0),:,3]>60; xs=np.nonzero(r)[0]; return int(xs.min()) if len(xs) else bb[0]
def classify(i):
    r=i//5; cx0,cx1=COLS[i%5]; ytop=50+r*350 if r==0 else 410
    cs=[c for c in comps if cx0<=c['cx']<cx1 and ((55<=c['y'] and c['cy']<350) if r==0 else (395<=c['y']))]
    cs=[c for c in cs if not (c['w']>110 and c['h']<52 and c['cy']<(100 if r==0 else 440))]   # name labels
    yh=175 if r==0 else 530      # heads above this centre line
    yl=272 if r==0 else 628      # legs below this centre line
    heads=sorted([c for c in cs if c['cy']<yh and c['area']>3000],key=lambda c:c['cx'])
    rest=[c for c in cs if c not in heads]
    mid=[c for c in rest if c['cy']<yl+18 and c['area']>1800 and c['area']/(c['w']*c['h'])>0.4]
    bodies=[]
    for h in heads:
        cand=[c for c in mid if abs(c['cx']-h['cx'])<48 and c not in bodies]
        if cand: bodies.append(max(cand,key=lambda c:c['area']))
    rest=[c for c in rest if c not in bodies]
    legs=[c for c in rest if c['cy']>yl and c['w']<50 and c['h']>30 and c['area']>600]
    rest=[c for c in rest if c not in legs]
    tail=[c for c in rest if c['area']/(c['w']*c['h'])<0.33 and c['h']>45 and c['cx']<bodies[0]['cx']]
    rest=[c for c in rest if c not in tail]
    arms=[c for c in rest if 30<=c['h']<=62 and c['w']<=36 and c['area']<1500 and c['h']/c['w']>1.35]
    rest=[c for c in rest if c not in arms]
    hands=[c for c in rest if 18<=c['w']<=34 and 18<=c['h']<=34]
    props=[c for c in rest if c not in hands]
    return heads,bodies,legs,tail,arms,hands,props
def ab(img):
    ys,xs=np.nonzero(img[...,3]>60); return xs.min(),ys.min(),xs.max(),ys.max()
def build(i):
    name=NAMES[i]; key=33+i; out=R+name+'/'; os.makedirs(out+'parts',exist_ok=True)
    for f in os.listdir(out+'parts'): os.remove(out+'parts/'+f)
    heads,bodies,legs,tail,arms,hands,props=classify(i); cls_rest=props
    doc=dict(character=name,key=key,game_name=GAME[i],source=dict(sheet=M,size=[A.shape[1],A.shape[0]],note='owner\'s 3-view mouse parts sheet; parts cut at native size, pixels untouched'),
        unit_scale=None,conventions=dict(left_right='screen-left / screen-right as seen on the sheet',joint_local='pivot in part-local pixels, origin = top-left of the part PNG',
            rest_pose='The sheet shows the pieces apart with their sideways positions kept. Rest = sheet position + rest_offset_from_sheet: head lowered until it overlaps the body top (about 12 px), legs raised until the body covers their tops (about 7 px), tail root tucked behind the body. Body stays where drawn.',
            transforms='part_origin = parent_origin + attach_in_parent_local - joint_local, then rotate about joint',z='draw order, 0 = back',
            views='front, side and back each have their own parts and draw_order',optional='optional_parts: loose pieces on the sheet (single arms, hands, props) that are not in the rest pose; see note on each'),
        views={},optional_parts={},defects=[],notes=[])
    report=[]; poses={}
    for vi,v in enumerate(('front','side','back')):
        if vi>=len(bodies) or vi>=len(heads): doc['defects'].append('%s view: piece missing on the sheet'%v); continue
        b=bodies[vi]; h=heads[vi]
        lg=sorted([c for c in legs if abs(c['cx']-b['cx'])<60],key=lambda c:c['cx'])[:2]
        P={}; imgs={}; pos={}
        def add(n,c,kind,parent,dx=0,dy=0,**kw):
            im,(x,y)=part_img(c) if isinstance(c,dict) else mask_img(c); fn='parts/%s_%s.png'%(v,n); Image.fromarray(im).save(out+fn); imgs[n]=im; pos[n]=(x+dx,y+dy)
            a=ab(im); P[n]=dict(file=fn,kind=kind,sheet_box=dict(x=int(x),y=int(y),w=im.shape[1],h=im.shape[0]),size=[im.shape[1],im.shape[0]],parent=parent,
                rest_offset_from_sheet=dict(dx=float(dx),dy=float(dy)),ink_bbox=dict(x0=int(x+a[0]),y0=int(y+a[1]),x1=int(x+a[2]),y1=int(y+a[3])),flip_x=False,optional_spare=False,**kw)
        bi,(bx,by)=part_img(b); bb=ab(bi); btop=by+bb[1]; bbot=by+bb[3]
        sp=SPLIT.get((i,v)); Yg,Xg=np.mgrid[0:A.shape[0],0:A.shape[1]]; split_legs=None
        if sp and not sp.get('legs_piece'):
            allm=(lab==b['id'])
            for c in comps:
                if c['id']!=b['id'] and sp['hem']<c['cy']<sp['hem']+40 and abs(c['cx']-b['cx'])<60 and c['area']<1500 and c['y']>b['y']+b['h']*0.6: allm|=(lab==c['id'])
            bodym=allm&(Yg<=sp['hem']); split_legs=(allm&(Yg>sp['hem']-1)&(Xg<sp['gapx']),allm&(Yg>sp['hem']-1)&(Xg>=sp['gapx']))
            bi,(bx,by)=mask_img(bodym); bb=ab(bi); btop=by+bb[1]; bbot=by+bb[3]
            add('body',bodym,'body',None,open_end='bottom: straight cut just under the hem where the shoes were joined',closed_end='the rest')
        else:
            add('body',b,'body',None,open_end='none',closed_end='all round (the head covers the collar)')
        hi,(hx,hy)=part_img(h); hb=ab(hi)
        add('head',h,'head','body',0,(btop+12)-(hy+hb[3]),closed_end='all round',fused='ears, hat or hood are one drawing with the head')
        fused_legs=len(lg)<2; onepiece=None
        if split_legs:
            for m_,side in zip(split_legs,('left','right')):
                add('leg_'+side,m_,'leg','body',0,-3,fused='shoe (the leg is hidden by the cloak)',open_end='top: straight cut under the hem',derived='split from the body drawing with a straight cut so it can lift')
            fused_legs=False; lg=[]
        elif sp and sp.get('legs_piece'):
            cand=[c for c in cls_rest if abs(c['cx']-b['cx'])<45 and c['cy']>b['cy']+30 and c['area']>1500 and c['w']>=50]
            if cand:
                op=cand[0]; allm=lab==op['id']; li,(lx,ly)=part_img(op); lb=ab(li); dy=(bbot-7)-(ly+lb[1])
                add('shorts',allm&(Yg<=sp['hem']),'lower','body',0,dy,open_end='bottom: straight cut at the shorts hem',note='shorts stay with the body')
                add('leg_left',allm&(Yg>sp['hem']-1)&(Xg<sp['gapx']),'leg','shorts',0,dy-3,fused='shoe',open_end='top: straight cut under the shorts hem',derived='split from the one-piece legs drawing with a straight cut so it can lift')
                add('leg_right',allm&(Yg>sp['hem']-1)&(Xg>=sp['gapx']),'leg','shorts',0,dy-3,fused='shoe',open_end='top: straight cut under the shorts hem',derived='split from the one-piece legs drawing with a straight cut so it can lift')
                fused_legs=False; lg=[]; onepiece=op
        if fused_legs:
            cand=[c for c in cls_rest if abs(c['cx']-b['cx'])<45 and c['cy']>b['cy']+30 and c['area']>1500 and c['w']>=50]
            if cand:
                onepiece=cand[0]; li,(lx,ly)=part_img(onepiece); lb=ab(li)
                add('legs',onepiece,'legs','body',0,(bbot-7)-(ly+lb[1]),fused='both legs, shorts and shoes are one drawing on the sheet',closed_end='all round')
                doc['defects'].append('%s view: both legs are one piece on the sheet (shorts joined): they move together'%v); lg=[]
        for c,side in zip(lg,('left','right')):
            li,(lx,ly)=part_img(c); lb=ab(li)
            col=int(np.clip(round(lx+(lb[0]+lb[2])/2-bx),0,bi.shape[1]-1)); cy_=np.nonzero(bi[:,col,3]>60)[0]; hem=by+(cy_.max() if len(cy_) else bb[3])
            add('leg_'+side,c,'leg','body',0,(min(hem,bbot)-7)-(ly+lb[1]),fused='shoe is one drawing with the leg',closed_end='all round')
        if fused_legs and not onepiece and i==4 and v=='front': doc['defects'].append('front view: the cloak reaches the ground in the sheet drawing and in the game drawing, so no legs or shoes are drawn; nothing to lift')
        elif fused_legs and not onepiece: doc['defects'].append('%s view: legs are joined to the body drawing on the sheet (one piece): fused'%v)
        if v=='front' and tail:
            t=tail[0]; ti,(tx,ty)=part_img(t); tb=ab(ti)
            add('tail',t,'tail','body',(bx+tail_edge(bi,bb)+9)-(tx+tb[2]),(bbot-10)-(ty+tb[3]),closed_end='line only',note='root = lower right end, tucked behind the body')
        elif v=='front': doc['defects'].append('front view: no separate tail found on the sheet')
        elif tail:
            t=tail[0]; ti,(tx,ty)=part_img(t); tb=ab(ti)
            add('tail',t,'tail','body',(bx+tail_edge(bi,bb)+9)-(tx+tb[2]),(bbot-10)-(ty+tb[3]),closed_end='line only',derived='the sheet draws the tail once (front view); the same drawing is reused here',note='root = lower right end, tucked behind the body')
        order=[n for n in ('tail','legs','leg_left','leg_right','shorts','body','head') if n in P]
        # joints
        for n,p in P.items():
            im=imgs[n]; a=ab(im); w=im.shape[1]
            if p['kind']=='head': j=((a[0]+a[2])/2,a[3]-10)
            elif p['kind'] in ('leg','legs'): j=((a[0]+a[2])/2,a[1]+4)
            elif p['kind']=='tail': j=(a[2]-3,a[3]-3)
            else: j=((a[0]+a[2])/2,a[3]-4)
            p['joint_local']=dict(x=round(float(j[0]),1),y=round(float(j[1]),1)); p['z']=order.index(n)
            p['rest_joint_sheet']=dict(x=round(pos[n][0]+j[0],1),y=round(pos[n][1]+j[1],1))
        for n,p in P.items():
            p['attach_in_parent_local']=dict(x=round(p['rest_joint_sheet']['x']-pos[p['parent']][0],1),y=round(p['rest_joint_sheet']['y']-pos[p['parent']][1],1)) if p['parent'] else None
        x0=min(pos[n][0] for n in order); y0=min(pos[n][1] for n in order); x1=max(pos[n][0]+imgs[n].shape[1] for n in order); y1=max(pos[n][1]+imgs[n].shape[0] for n in order)
        c=Image.new('RGBA',(int(x1-x0)+8,int(y1-y0)+8),(214,226,200,255))
        for n in order: c.alpha_composite(Image.fromarray(imgs[n]),(int(pos[n][0]-x0)+4,int(pos[n][1]-y0)+4))
        c=c.convert('RGB'); c.save(out+'pose_%s_1x.png'%v); c.resize((c.width*4,c.height*4),Image.NEAREST).save(out+'pose_%s.png'%v); poses[v]=c
        H=max(P[n]['ink_bbox']['y1']+P[n]['rest_offset_from_sheet']['dy'] for n in order)-min(P[n]['ink_bbox']['y0']+P[n]['rest_offset_from_sheet']['dy'] for n in order)+1
        doc['views'][v]=dict(parts=P,draw_order=order,standing_height_px=int(H),rigidity='partly rigid: arms are part of the body drawing'+('; legs fused' if fused_legs else ''),status='arms fixed')
    # loose pieces
    def opt(n,c,kind,note):
        im,(x,y)=part_img(c); fn='parts/opt_%s.png'%n; Image.fromarray(im).save(out+fn)
        doc['optional_parts'][n]=dict(file=fn,kind=kind,sheet_box=dict(x=int(x),y=int(y),w=im.shape[1],h=im.shape[0]),size=[im.shape[1],im.shape[0]],optional_spare=True,note=note)
    for k,c in enumerate(sorted(arms,key=lambda c:c['cx'])): opt('arm_%d'%(k+1),c,'arm','loose plain arm drawn between the views; not in the rest pose because every body drawing already has its sleeves/arms on it. Shoulder = top end. Mirror for the other side.')
    for k,c in enumerate(sorted(hands,key=lambda c:c['cx'])): opt('hand_%d'%(k+1),c,'hand','loose round hand; hangs from the loose arm\'s lower end. Mirror for the other side.')
    if i==4: doc['defects'].append('the side head has a yellow hood that the front and back heads do not (used as drawn)')
    used=[d['sheet_box'] for v in doc['views'].values() for d in v['parts'].values()]
    props=[c for c in props if not any(u['x']<=c['x']<=u['x']+6 and u['y']<=c['y']<=u['y']+6 for u in used)]
    for k,c in enumerate(sorted(props,key=lambda c:c['cx'])): opt('prop_%d'%(k+1),c,'prop','loose piece on the sheet (prop or accessory); attach to a hand or the body as the game drawing shows')
    doc['unit_scale']=dict(standing_height_px=doc['views'].get('front',{}).get('standing_height_px'),note='scale the whole rig by game_height / standing_height_px; pixels are untouched')
    json.dump(doc,open(out+name+'_parts.json','w'),indent=1,default=float)
    print(name,{v:doc['views'][v]['draw_order'] for v in doc['views']},'opt',list(doc['optional_parts']),doc['defects'])
    return doc,poses
def game_views(i):
    S=Image.open(GSHEET).convert('RGB'); r=[]
    for v in range(3):
        b=[d for d in LV if d['slot']==i and d['view']==v][0]['box']; r.append(S.crop((b[0]-4,b[1]-4,b[2]+4,b[3]+4)))
    return r
if __name__=='__main__':
    cells=[]
    for i in range(10):
        doc,poses=build(i); gv=game_views(i)
        ims=[]
        for vi,v in enumerate(('front','side','back')):
            g=gv[vi]; g=g.resize((int(g.width*0.75),int(g.height*0.75)),Image.LANCZOS); ims.append(g)
            if v in poses: ims.append(poses[v])
        W=sum(m.width for m in ims)+8*len(ims)+8; H=max(m.height for m in ims)+34
        c=Image.new('RGB',(W,H),(214,226,200)); d=ImageDraw.Draw(c); x=8
        for k,m in enumerate(ims):
            c.paste(m,(x,H-m.height-4)); d.text((x,18),('game ' if k%2==0 else 'RIG ')+('front','side','back')[k//2],fill=(90,90,90)); x+=m.width+8
        d.text((6,3),'%d  %s  (owner parts sheet, 3 views)'%(33+i,GAME[i]),fill=(0,0,0)); cells.append(c)
    W=max(c.width for c in cells)*2; rows=[cells[k:k+2] for k in range(0,10,2)]
    Hh=sum(max(c.height for c in r) for r in rows); S_=Image.new('RGB',(W,Hh),(214,226,200)); y=0
    for r in rows:
        x=0
        for c in r: S_.paste(c,(x,y)); x+=W//2
        y+=max(c.height for c in r)
    S_.save('/tmp/map/agent_parts3/_work/mice10.png'); print(S_.size)
