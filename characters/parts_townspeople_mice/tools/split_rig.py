#!/usr/bin/env python3
"""Split rigs for mice 43-62 from each mouse's OWN game front drawing (colour, as drawn): head / body (arms, props fused) / leg+shoe x2 / tail.
Cuts follow the drawing (chin line, crotch/hem row, gap between the legs). Only the strip hidden behind a cut is filled, with the part's neighbouring flat colour."""
import sys, os, json; sys.path.insert(0,'/tmp/map/agent_parts3/tools')
import numpy as np, cv2
from PIL import Image
from split_lib import S, GS, fbox, sil_of
R='/tmp/map/agent_parts3/mice/'
E=lambda k: cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k))
NAMES={43:('student','Student'),44:('teacher','Teacher'),45:('doctor','Doctor'),46:('nurse','Nurse'),47:('police_officer','Police Officer'),48:('firefighter','Firefighter'),49:('construction_worker','Construction Worker'),50:('store_owner','Store Owner'),
 51:('barista','Barista'),52:('librarian','Librarian'),53:('artist','Artist'),54:('skater','Skater'),55:('scientist','Scientist'),56:('gardener','Gardener'),57:('mail_carrier','Mail Carrier'),58:('musician_band','Musician (Band)'),59:('chef_restaurant','Chef (Restaurant)'),60:('park_ranger','Park Ranger'),61:('astronaut','Astronaut'),62:('ghost','Ghost')}
OV={62:dict(one_piece=True)}   # per-mouse overrides: neck=(y), chin_dy, hem=y, gapx=x, no_tail, one_piece
def comps(m,conn=8):
    n,l,st,cen=cv2.connectedComponentsWithStats(m.astype(np.uint8),connectivity=conn); return n,l,st,cen
def runs(row):
    xs=np.nonzero(row)[0]
    if not len(xs): return []
    br=np.nonzero(np.diff(xs)>1)[0]; st=np.r_[xs[0],xs[br+1]]; en=np.r_[xs[br],xs[-1]]; return list(zip(st,en))
def analyse(key):
    o=OV.get(key,{}); x0,y0,x1,y1=fbox(key); rgb=S[y0:y1,x0:x1].copy(); sil,dark=sil_of(rgb); H,W=sil.shape
    # ground shadow: long dark run near the bottom
    ys=np.nonzero(sil.any(1))[0]; bot=ys.max(); gy=None
    for y in range(bot-16,bot+1):
        rr=runs(dark[y]&sil[y])
        if rr and max(b-a+1 for a,b in rr)>=o.get('shadow_run',44): gy=y; break
    g_=rgb.astype(int); paperlike=(g_.min(2)>205)&((g_.max(2)-g_.min(2))<45)
    enc=sil&paperlike; enc[:bot-34]=False
    ne,le,se,_=comps(enc,4); cand=[i for i in range(1,ne) if se[i,4]>=12 and se[i,1]+se[i,3]-1>=bot-12 and se[i,3]>=5 and abs(se[i,0]+se[i,2]/2-np.nonzero(sil[bot-25])[0].mean())<22]
    if cand:
        i=max(cand,key=lambda i:se[i,4]); gy=se[i,1]+se[i,3]-1+o.get('ground_dy',0)
    if 'ground' in o: gy=o['ground']-y0
    if gy is not None:
        r2=rgb.copy(); r2[gy+1:]=(253,246,238); sil,dark=sil_of(r2); sil[gy+1:]=False
    n,l,st,cen=comps(sil); main_id=1+np.argmax(st[1:,4]); main=l==main_id
    ty0=st[main_id,1]
    for i in range(1,n):       # loose pieces that are not marks above the head (a ghost's tail, feet) stay with the figure
        if i!=main_id and st[i,4]>=20 and st[i,1]+st[i,3]>ty0+30: main|=(l==i)
    ticks=sil&~main
    # drop anything that is not above the head (loose specks)
    ty=np.nonzero(main.any(1))[0].min()
    n2,l2,st2,_=comps(ticks)
    for i in range(1,n2):
        if st2[i,4]<12 or st2[i,1]+st2[i,3]>ty+40: ticks[l2==i]=False
    ys,xs=np.nonzero(main); top,bottom=ys.min(),ys.max(); hgt=bottom-top+1; mcx=xs.mean()
    res=dict(rgb=rgb,origin=(x0,y0),main=main,ticks=ticks,top=top,bottom=bottom)
    if o.get('one_piece'): return res
    # tail: thin stroke left of the body
    tail=np.zeros_like(main)
    if not o.get('no_tail'):
        thin=main&~(cv2.morphologyEx(main.astype(np.uint8),cv2.MORPH_OPEN,E(o.get('tail_k',9)))>0)
        n3,l3,st3,cen3=comps(thin)
        cand=[i for i in range(1,n3) if st3[i,4]>=100 and cen3[i,0]<mcx-o.get('tail_dx',14) and cen3[i,1]>top+0.45*hgt and st3[i,3]>30]
        if cand:
            i=max(cand,key=lambda i:st3[i,4]); tail=l3==i
    res['tail']=tail; fig=main&~tail
    n4,l4,st4,_=comps(fig); fig=l4==(1+np.argmax(st4[1:,4])); tail=main&~fig; res['tail']=tail
    # neck: narrowest row
    wid=np.array([ (np.nonzero(fig[y])[0].max()-np.nonzero(fig[y])[0].min()+1) if fig[y].any() else 999 for y in range(H)])
    a=int(top+o.get('neck_lo',0.40)*hgt); b=int(top+o.get('neck_hi',0.66)*hgt)
    yn=a+int(np.argmin(wid[a:b])) if 'neck' not in o else o['neck']-y0
    xs=np.nonzero(fig[yn])[0]; xl,xr=xs.min(),xs.max()
    cut=np.full(W,yn)
    for x in range(xl,xr+1):
        y=yn-o.get('chin_up',8); f=None
        while y<yn+o.get('chin_down',14) and y<H-1:
            if dark[y,x]:
                while y<H-1 and dark[y+1,x] and y<yn+o.get('chin_down',14)+4: y+=1
                f=y; break
            y+=1
        if f is not None: cut[x]=f
    c2=cut.copy()
    for x in range(xl,xr+1): c2[x]=int(np.median(cut[max(xl,x-3):min(xr,x+3)+1]))
    cut=np.maximum(c2,yn-o.get('chin_up',8)); cut+=o.get('chin_dy',0)
    Y=np.arange(H)[:,None]
    head=fig&(Y<=cut[None,:]); rest=fig&~head
    # legs
    yh=None; gapx=None; two=0
    for y in range(bottom,top+int(0.55*hgt),-1):
        rr=[r for r in runs(rest[y]) if r[1]-r[0]>=3]
        if len(rr)>=2:
            two+=1; gx=(rr[0][1]+rr[1][0])/2; gapx=gx if gapx is None else 0.8*gapx+0.2*gx
        elif len(rr)==1 and two>=4: yh=y; break
    if 'hem' in o: yh=o['hem']-y0
    if 'gapx' in o: gapx=o['gapx']-x0
    res.update(yn=yn,cut=cut,head=head,yh=yh,gapx=gapx,xl=xl,xr=xr)
    if yh is None or gapx is None: res['legs']=None; res['body']=rest; return res
    X=np.arange(W)[None,:]
    legs=rest&(Y>yh); body=rest&~legs
    ll=legs&(X<gapx); lr=legs&(X>=gapx)
    def keep_big(m,other):
        n5,l5,st5,_=comps(m); 
        if n5<=2: return m,other
        big=1+np.argmax(st5[1:,4]); return l5==big, other|(m&(l5!=big))
    head,body=keep_big(head,body); body,head=keep_big(body,head); ll,body=keep_big(ll,body); lr,body=keep_big(lr,body)
    res.update(head=head,body=body,leg_left=ll,leg_right=lr,legs=True)
    return res
def part(rgb,m,under=None,dark=None):
    """RGBA of mask m; 'under' = hidden strip mask filled with the nearest flat (non-line) colour of the part"""
    tot=m if under is None else (m|under)
    ys,xs=np.nonzero(tot); x0,y0,x1,y1=max(xs.min()-2,0),max(ys.min()-2,0),min(xs.max()+3,m.shape[1]),min(ys.max()+3,m.shape[0])
    o=np.zeros((y1-y0,x1-x0,4),np.uint8); sl=(slice(y0,y1),slice(x0,x1))
    o[...,:3]=rgb[sl]; o[m[sl],3]=255
    if under is not None and under.any():
        flat=m&~dark; flat=cv2.erode(flat.astype(np.uint8),np.ones((3,3),np.uint8))>0
        if flat.any():
            _,idx=cv2.distanceTransformWithLabels((~flat).astype(np.uint8),cv2.DIST_L2,3,labelType=cv2.DIST_LABEL_PIXEL)
            fy,fx=np.nonzero(flat); lut=np.zeros((idx.max()+1,3),np.uint8); lut[idx[fy,fx]]=rgb[fy,fx]
            u=under&~m; col=lut[idx[u]]; full=np.zeros_like(rgb); full[u]=col
            o[u[sl],:3]=full[sl][u[sl]]; o[u[sl],3]=255
    return o,(int(x0),int(y0))
def build(key):
    name,game=NAMES[key]; a=analyse(key); out=R+name+'/'
    if os.path.isdir(out+'parts'):
        for f in os.listdir(out+'parts'): os.remove(out+'parts/'+f)
    os.makedirs(out+'parts',exist_ok=True)
    rgb=a['rgb']; _,dark=sil_of(rgb); ox,oy=a['origin']; P={}; ims={}; pos={}
    def add(n,m,kind,parent,under=None,**kw):
        im,(x,y)=part(rgb,m,under,dark); Image.fromarray(im).save(out+'parts/front_%s.png'%n); ims[n]=im; pos[n]=(x,y)
        ys,xs=np.nonzero(m)
        P[n]=dict(file='parts/front_%s.png'%n,kind=kind,parent=parent,sheet_box=dict(x=int(x+ox),y=int(y+oy),w=im.shape[1],h=im.shape[0]),size=[im.shape[1],im.shape[0]],
            ink_bbox=dict(x0=int(xs.min()+ox),y0=int(ys.min()+oy),x1=int(xs.max()+ox),y1=int(ys.max()+oy)),rest_offset_from_sheet=dict(dx=0.0,dy=0.0),flip_x=False,optional_spare=bool(kw.pop('spare',False)),**kw)
    H,W=a['main'].shape; Y=np.arange(H)[:,None]; X=np.arange(W)[None,:]
    if 'head' not in a:
        add('body',a['main'],'body',None,note='one piece, like Boo'); order=['body']; status='one piece'
    else:
        cut=a['cut']; body=a['body']; head=a['head']
        colb=body.any(0)
        under=(Y<=cut[None,:])&(Y>cut[None,:]-7)&head&(X>a['xl']+3)&(X<a['xr']-3)&colb[None,:]   # body continues 6 px up behind the chin
        if a.get('legs'):
            add('leg_left',a['leg_left'],'leg','body',under=a['leg_left'][min(a['yh']+1,H-1)][None,:]&(Y<=a['yh'])&(Y>a['yh']-6)&body,fused='shoe is one drawing with the leg',open_end='top: straight cut at the hem / crotch row, hidden under the body')
            add('leg_right',a['leg_right'],'leg','body',under=a['leg_right'][min(a['yh']+1,H-1)][None,:]&(Y<=a['yh'])&(Y>a['yh']-6)&body,fused='shoe is one drawing with the leg',open_end='top: straight cut at the hem / crotch row, hidden under the body')
        if a['tail'].any(): add('tail',a['tail'],'tail','body',note='the tail line as drawn; root where it meets the body')
        add('body',body,'body',None,under=under,fused='arms, hands and any prop are part of the body drawing (arms fixed)',open_end='top: hidden under the head')
        add('head',head,'head','body',fused='ears, hat, whiskers are part of the head drawing',closed_end='chin line')
        order=[n for n in ('tail','leg_left','leg_right','body','head') if n in P]; status='arms fixed'
    if a['ticks'].any(): add('ticks',a['ticks'],'mark','head' if 'head' in P else 'body',note='excitement ticks above the head, separate marks in the game drawing')
    if 'ticks' in P: order.append('ticks')
    for n,p in P.items():
        im=ims[n]; ys,xs=np.nonzero(im[...,3]>0); k=p['kind']
        if k=='head': j=(a['xl']+a['xr'])/2-pos[n][0], a['yn']-pos[n][1]
        elif k=='leg': j=((xs.min()+xs.max())/2,ys.min()+6)
        elif k=='tail':
            bm=cv2.dilate(a['body'].astype(np.uint8),np.ones((5,5),np.uint8))>0; c=bm&a['tail']; cy,cx=np.nonzero(c) if c.any() else np.nonzero(a['tail']); j=(cx.mean()-pos[n][0],cy.mean()-pos[n][1])
        else: j=((xs.min()+xs.max())/2,ys.max()-3)
        p['joint_local']=dict(x=round(float(j[0]),1),y=round(float(j[1]),1)); p['z']=order.index(n); p['rest_joint_sheet']=dict(x=round(float(pos[n][0]+ox+j[0]),1),y=round(float(pos[n][1]+oy+j[1]),1))
    for n,p in P.items():
        q=p['parent']; p['attach_in_parent_local']=dict(x=round(p['rest_joint_sheet']['x']-pos[q][0]-ox,1),y=round(p['rest_joint_sheet']['y']-pos[q][1]-oy,1)) if q else None
    def compose(lift=None,ex=0):
        c=Image.new('RGBA',(W+8+(40 if ex else 0),H+8+(50 if ex else 0)),(214,226,200,255))
        for n in order:
            x,y=pos[n]; dx=dy=0
            if lift and n==lift: dy=-8
            if ex: dy+={'head':0,'ticks':0,'body':22,'tail':22,'leg_left':44,'leg_right':44}.get(n,0); dx={'leg_left':-6,'leg_right':6+20,'tail':-0,'body':20,'head':20,'ticks':20}.get(n,0)+ (0)
            c.alpha_composite(Image.fromarray(ims[n]),(x+4+dx,y+4+dy))
        return c.convert('RGB')
    pose=compose(); pose.save(out+'pose_front_1x.png'); pose.resize((pose.width*6,pose.height*6),Image.NEAREST).save(out+'pose_front.png')
    o=Image.fromarray(rgb); chk=Image.new('RGB',(o.width+pose.width*2+60+10+W+48,H+60),(255,255,255)); chk.paste(o,(0,0)); chk.paste(pose,(o.width+4,0))
    if 'leg_left' in P: chk.paste(compose(lift='leg_left'),(o.width+pose.width+8,0))
    chk.paste(compose(ex=1),(o.width+pose.width*2+12,0)); chk.save(out+'check.png')
    doc=dict(character=name,key=key,game_name=game,status=status,build='split rig: head, body, legs; arms fixed' if status!='one piece' else 'one piece',
        source=dict(sheet=GS,region=[int(ox),int(oy),int(ox+W),int(oy+H)],note='the mouse\'s own game front drawing, colour, native size, pixels untouched'),
        unit_scale=dict(standing_height_px=int(a['bottom']-a['top']+1),note='scale the whole rig by game_height / standing_height_px'),
        conventions=dict(rest_pose='every part rests exactly where it is drawn (rest_offset 0)',transforms='part_origin = parent_origin + attach_in_parent_local - joint_local, then rotate about joint',z='draw order, 0 = back',
            walk='each leg (with its shoe) lifts straight up under the body; the body covers the leg top',derived='hidden strips: body continues about 6 px up behind the chin, each leg about 5 px up behind the hem, filled with the part\'s nearest flat colour; the ground shadow under the feet is cut off'),
        views=dict(front=dict(parts=P,draw_order=order)),defects=['front view only (side and back drawings exist on the game sheet and can be split the same way)'])
    json.dump(doc,open(out+name+'_parts.json','w'),indent=1)
    return chk,doc
if __name__=='__main__':
    ks=[int(k) for k in sys.argv[1:]] or sorted(NAMES)
    cs=[build(k)[0] for k in ks]
    for g in range(0,len(cs),4):
        r=cs[g:g+4]; o=Image.new('RGB',(sum(c.width for c in r),max(c.height for c in r)),'white'); x=0
        for c in r: o.paste(c,(x,0)); x+=c.width
        o=o.resize((o.width*3//2,o.height*3//2),Image.LANCZOS); o.save('/tmp/map/agent_parts3/_work/split_%d.png'%(g//4)); print(o.size)
