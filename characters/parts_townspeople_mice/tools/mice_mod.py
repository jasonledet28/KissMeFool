#!/usr/bin/env python3
"""Mice 43-62, first pass: MODULAR rigs from the owner's modular mouse sheet (mice_shared library). Only pieces that are that mouse's own item on the sheet are used."""
import sys, os, json, shutil; sys.path.insert(0,'/tmp/map/agent_parts3/tools')
import numpy as np
from PIL import Image, ImageDraw
R='/tmp/map/agent_parts3/'; LIB=R+'mice_shared/'; MAN=json.load(open(LIB+'manifest.json'))['parts']
LM=json.load(open('/tmp/map/characters/mice/work/layout_more.json')); GS='/tmp/map/cemetery/ref/mice_more_sheet.png'
def img(n): return np.array(Image.open(LIB+MAN[n]['file']).convert('RGBA'))
def ab(a):
    ys,xs=np.nonzero(a[...,3]>60); return xs.min(),ys.min(),xs.max(),ys.max()
SLEEVED={'green_sweater','raincoat','chef_coat','striped_top','trench_coat','skull_tee','lab_coat','green_collar_top','brown_jacket','spacesuit','explorer_jacket_pack','open_jacket','king_cape'}
# key: (name, game name, outfit, hat, hat_mode, shorts, shoes, prop, face accessory, missing[list], mismatch[list])
M={45:('doctor','Doctor','lab_coat',None,None,'shorts_white','shoe_brown',None,None,['head mirror (doctor\'s headband with reflector)','stethoscope / clipboard'],['lab coat is the scientist\'s on the modular sheet; the game draws the same white coat on both']),
   49:('construction_worker','Construction Worker','hi_vis_vest','hard_hat','hat','shorts_blue','boot_tall',None,None,['tool belt','work shirt under the vest (the vest piece has no sleeves, so base arms are used bare)'],[]),
   53:('artist','Artist','painter_apron','cap_side','hat','shorts_white','shoe_brown','brush',None,['red cap (the sheet\'s artist wears the orange cap)','striped shirt under the apron'],['cap colour: game red, sheet orange']),
   54:('skater','Skater','skull_tee',None,None,'shorts_green','shoe_brown','skateboard',None,['orange beanie (sheet only has the red beanie, which is the musician\'s)','hood of the skull hoodie'],['game draws a hooded skull sweatshirt; sheet piece is a skull tee']),
   55:('scientist','Scientist','lab_coat','goggles_b','brow',None,'shoe_brown','flask',None,['trouser legs under the coat (coat covers them; base legs used)'],[]),
   56:('gardener','Gardener','green_collar_top','sun_hat_flower','hat','shorts_green','shoe_brown','flower_basket',None,['green overalls (game) - sheet has a green collared top','watering can (sheet has a flower basket)'],['outfit and prop differ from the game drawing']),
   59:('chef_restaurant','Chef (Restaurant)','chef_coat','chef_hat','hat','shorts_white','shoe_brown',None,None,['red apron / skirt of the restaurant chef'],['same hat and coat pieces as Chef (38)']),
   61:('astronaut','Astronaut','spacesuit','space_helmet','helmet',None,'shoe_whitesock',None,None,['suit legs and boots (base legs and white-sock shoes used)','backpack'],[])}
NEEDS={43:('Student',['student\'s orange vest / jacket and striped tee','(cap = cap_side and backpack exist on the modular sheet)']),44:('Teacher',['hair bun','cardigan and skirt','(glasses exist)']),46:('Nurse',['nurse cap with cross','blue scrubs']),
   47:('Police Officer',['police cap','uniform with belt']),48:('Firefighter',['fire helmet','turnout coat and trousers']),50:('Store Owner',['grey apron and shirt','moustache','(orange cap exists)']),51:('Barista',['green cap','barista apron','red striped shirt']),
   52:('Librarian',['hair bun','purple cardigan','(glasses and book exist)']),57:('Mail Carrier',['mail cap','blue uniform','mail bag']),58:('Musician (Band)',['afro hair','sunglasses','dark jacket','(guitar exists)']),60:('Park Ranger',['ranger hat','green ranger uniform']),62:('Ghost',['ghost sheet costume (one piece, like Boo): cut from its own drawing'])}
def build(key):
    name,game,outfit,hat,hmode,shorts,shoes,prop,face,missing,mism=M[key]; out=R+'mice/%s/'%name; os.makedirs(out+'parts',exist_ok=True)
    for f in os.listdir(out+'parts'): os.remove(out+'parts/'+f)
    parts={}; pos={}; ims={}
    def put(n,lib,x,y,kind,parent,**kw):
        a=img(lib); ims[n]=a; pos[n]=(int(round(x)),int(round(y))); shutil.copy(LIB+MAN[lib]['file'],out+'parts/%s.png'%n)
        parts[n]=dict(file='parts/%s.png'%n,kind=kind,parent=parent,shared_from='mice_shared/'+MAN[lib]['file'],library_name=lib,size=[a.shape[1],a.shape[0]],sheet_box=dict(x=pos[n][0],y=pos[n][1],w=a.shape[1],h=a.shape[0]),
            rest_offset_from_sheet=dict(dx=0.0,dy=0.0),flip_x=False,optional_spare=bool(kw.pop('spare',False)),**kw)
    def B(n): a=ab(ims[n]); x,y=pos[n]; return x+a[0],y+a[1],x+a[2],y+a[3]
    put('body',outfit,0,0,'body',None,note='outfit piece; arms/sleeves on it are part of the drawing' if outfit in SLEEVED else 'outfit piece')
    b=B('body'); bcx=(b[0]+b[2])/2
    h=img('head_front'); hb=ab(h); put('head','head_front',bcx-(hb[0]+hb[2])/2,b[1]+9-hb[3],'head','body',fused='ears are one drawing with the head')
    hd=B('head'); hcx=(hd[0]+hd[2])/2
    if hat:
        a=img(hat); t=ab(a)
        if hmode=='hat': y=hd[1]+0.36*(hd[3]-hd[1])-t[3]
        elif hmode=='brow': y=hd[1]+0.40*(hd[3]-hd[1])-t[3]
        else: y=hd[1]+0.30*(hd[3]-hd[1])-t[1]       # helmet: around the face
        put('hat',hat,hcx-(t[0]+t[2])/2,y,'hat','head',note='placed by eye from the game drawing (first pass)')
    # legs
    if shorts:
        a=img(shorts); t=ab(a); put('legs',shorts,bcx-(t[0]+t[2])/2,b[3]-9-t[1],'legs','body',fused='both legs are one drawing on the modular sheet')
        lg=B('legs'); lx=[lg[0]+0.24*(lg[2]-lg[0]),lg[0]+0.76*(lg[2]-lg[0])]; lbot=lg[3]; par=['legs','legs']
    else:
        a=img('base_leg_left'); t=ab(a); lx=[bcx-13,bcx+13]; par=[]
        for s,x in zip(('left','right'),lx):
            put('leg_'+s,'base_leg_'+s,x-(t[0]+t[2])/2,b[3]-7-t[1],'leg','body'); par.append('leg_'+s)
        lbot=B('leg_left')[3]
    for s,x,p in zip(('left','right'),lx,par):
        lib=shoes+('_l' if s=='left' else '_r'); a=img(lib); t=ab(a); put('shoe_'+s,lib,x-(t[0]+t[2])/2+(-2 if s=='left' else 2),lbot-4-t[1],'foot',p)
    # arms
    if outfit not in SLEEVED:
        for s in ('left','right'):
            a=img('base_arm_'+s); t=ab(a); x=(b[0]+5-t[2]) if s=='left' else (b[2]-5-t[0]); put('arm_'+s,'base_arm_'+s,x,b[1]+3-t[1],'arm','body')
            ar=B('arm_'+s); hh=img('base_hand_'+s); t=ab(hh); cx=ar[0]+4 if s=='left' else ar[2]-4
            put('hand_'+s,'base_hand_'+s,cx-(t[0]+t[2])/2,ar[3]-6-t[1],'hand','arm_'+s)
    t=ab(img('base_tail')); put('tail','base_tail',b[0]+12-t[2],b[3]-4-t[3],'tail','body',note='root = lower right end, tucked behind the body')
    if prop:
        a=img(prop); t=ab(a); put('prop',prop,b[2]-4-t[0],b[3]-(t[3]-t[1])*0.75-t[1],'prop','hand_right' if 'hand_right' in parts else 'body',note='held at screen-right hand; placed by eye (first pass)')
    order=[n for n in ('tail','legs','leg_left','leg_right','shoe_left','shoe_right','arm_left','arm_right','body','hand_left','hand_right','head','hat','prop') if n in parts]
    for n,p in parts.items():
        a=ab(ims[n]); k=p['kind']
        j=((a[0]+a[2])/2,a[3]-8) if k=='head' else ((a[0]+a[2])/2,a[1]+3) if k in('leg','legs','arm','hand','foot') else (a[2]-3,a[3]-3) if k=='tail' else ((a[0]+a[2])/2,a[3]-3)
        p['joint_local']=dict(x=float(round(j[0],1)),y=float(round(j[1],1))); p['z']=order.index(n); p['rest_joint_sheet']=dict(x=float(pos[n][0]+j[0]),y=float(pos[n][1]+j[1]))
    for n,p in parts.items():
        q=p['parent']; p['attach_in_parent_local']=dict(x=p['rest_joint_sheet']['x']-pos[q][0],y=p['rest_joint_sheet']['y']-pos[q][1]) if q else None
    x0=min(pos[n][0] for n in order); y0=min(pos[n][1] for n in order); x1=max(pos[n][0]+ims[n].shape[1] for n in order); y1=max(pos[n][1]+ims[n].shape[0] for n in order)
    c=Image.new('RGBA',(x1-x0+8,y1-y0+8),(214,226,200,255))
    for n in order: c.alpha_composite(Image.fromarray(ims[n]),(pos[n][0]-x0+4,pos[n][1]-y0+4))
    c=c.convert('RGB'); c.save(out+'pose_front_1x.png'); c.resize((c.width*4,c.height*4),Image.NEAREST).save(out+'pose_front.png')
    doc=dict(character=name,key=key,game_name=game,build='MODULAR first pass: pieces from the owner\'s modular mouse sheet, placed by rule; not tuned per mouse',source=dict(sheet='/mnt/user-data/uploads/9f219bd0-image.png',library='/tmp/map/agent_parts3/mice_shared/manifest.json'),
        unit_scale=dict(standing_height_px=int(y1-y0),note='sheet_box here is the rest position in a local frame (body top-left = 0,0); pieces are native size, untouched'),
        conventions=dict(transforms='part_origin = parent_origin + attach_in_parent_local - joint_local, then rotate about joint',z='draw order, 0 = back',optional='arm, hand and face variants are in mice_shared (see manifest animation_use)'),
        views=dict(front=dict(parts=parts,draw_order=order,rigidity='arms are part of the outfit drawing' if outfit in SLEEVED else 'movable')),missing_pieces=missing,mismatch_with_game_drawing=mism,
        defects=['front view only: the modular sheet has no side or back outfits (it has three-quarter and back heads only)'])
    json.dump(doc,open(out+name+'_parts.json','w'),indent=1)
    return c,doc
def game(key):
    S=Image.open(GS).convert('RGB'); b=[d for d in LM if d['slot']==key-33 and d['view']==0][0]['box']; return S.crop((max(b[0]-3,0),b[1]-3,b[2]+3,b[3]+3))
if __name__=='__main__':
    cells=[]
    for k in sorted(M):
        c,doc=build(k); g=game(k); g=g.resize((int(g.width*c.height/g.height*0.95),int(c.height*0.95)),Image.LANCZOS)
        W=g.width+c.width+24; H=max(g.height,c.height)+34; cell=Image.new('RGB',(max(W,250),H),(214,226,200)); d=ImageDraw.Draw(cell)
        cell.paste(g,(8,H-g.height-4)); cell.paste(c,(g.width+16,H-c.height-4)); d.text((6,3),'%d  %s  (modular, first pass, front only)'%(k,doc['game_name']),fill=(0,0,0)); d.text((8,18),'game front',fill=(90,90,90)); d.text((g.width+16,18),'RIG front',fill=(90,90,90)); cells.append(cell)
    W=sum(c.width for c in cells[:4]); W=max(W,sum(c.width for c in cells[4:])); H=max(c.height for c in cells)
    S=Image.new('RGB',(W,H*2),(214,226,200))
    for r in range(2):
        x=0
        for c in cells[r*4:r*4+4]: S.paste(c,(x,r*H)); x+=c.width
    S.save(R+'_work/mice_mod.png'); print(S.size)
