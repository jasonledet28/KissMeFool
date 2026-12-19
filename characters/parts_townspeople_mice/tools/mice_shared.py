#!/usr/bin/env python3
"""mice_shared library: every separate piece of the owner's MODULAR mouse sheet (9f219bd0), cut at native size, pixels untouched."""
import sys, os, json; sys.path.insert(0,'/tmp/map/agent_parts3/tools')
import numpy as np, cv2
from PIL import Image, ImageDraw
from mod_cc import A2, lab2, comps2, M2
R='/tmp/map/agent_parts3/mice_shared/'; os.makedirs(R,exist_ok=True)
PAN={ # panel: (box x0,y0,x1,y1, names in reading order)
 'base':((0,285,300,562),None),
 'heads':((300,300,632,400),['head_front','head_three_quarter','head_back']),
 'face_accessories':((320,488,632,566),['glasses','goggles','helmet_visor']),
 'head_accessories':((640,295,1046,562),['cap_side','cap_back','beanie_red','hard_hat','fedora','sun_hat_flower','chef_hat','crown','goggles_b','space_helmet','hood_yellow','flower_yellow','flower_orange','hair_tuft_orange']),
 'torsos':((1055,290,1536,562),['overalls','polka_dress','green_sweater','raincoat','king_cape','chef_coat','striped_top','trench_coat','skull_tee','painter_apron','lab_coat','hi_vis_vest','green_collar_top','brown_jacket','jersey_23','spacesuit','explorer_jacket_pack','open_jacket']),
 'arms':((0,630,390,716),['arm_straight_1','arm_straight_2','arm_bent_1','hand_loose','arm_bent_2','arm_straight_3']),
 'hands':((0,765,390,826),['hand_fist','hand_closed_smile','hand_open','hand_point','hand_wave','hand_grip']),
 'props':((400,625,745,812),['book','guitar','skateboard','basketball','magnifier','brush','flower_basket','backpack','flask']),
 'legs':((760,650,1150,716),['shorts_blue','shorts_green','shorts_brown','shorts_white','shorts_blue_small']),
 'shoes':((760,740,1150,796),['shoe_brown_l','shoe_brown_r','shoe_whitesock_l','shoe_whitesock_r','boot_tall_l','boot_tall_r','shoe_small_a_l','shoe_small_a_r','shoe_small_b_l','shoe_small_b_r']),
}
USE={'arms':'optional arm variant: swap for the rest arm (bent arms for holding, waving)','hands':'optional hand: swap for the rest hand','face_accessories':'optional, sits on the head','heads':'base head for a view','head_accessories':'hat / accessory, sits on the head','torsos':'outfit, replaces the base body','props':'prop, attach to a hand or the body','legs':'shorts / trousers pair (both legs in one drawing)','shoes':'shoe','base':'shared base piece'}
def cut(c,pad=3):
    m=cv2.dilate((lab2==c['id']).astype(np.uint8),np.ones((5,5),np.uint8))>0
    x0=max(c['x']-pad,0); y0=max(c['y']-pad,0); x1=c['x']+c['w']+pad; y1=c['y']+c['h']+pad
    o=A2[y0:y1,x0:x1].copy(); o[~m[y0:y1,x0:x1],3]=0; o[o[...,3]<60,3]=0; return o,(x0,y0)
man={}; used=set()
def rows(cs,gap=22):
    cs=sorted(cs,key=lambda c:c['cy']); out=[[cs[0]]]
    for c in cs[1:]:
        if c['cy']-np.mean([d['cy'] for d in out[-1]])>gap: out.append([c])
        else: out[-1].append(c)
    return [d for r in out for d in sorted(r,key=lambda c:c['cx'])]
for pan,(b,names) in PAN.items():
    cs=[c for c in comps2 if b[0]<=c['cx']<b[2] and b[1]<=c['cy']<b[3] and not (c['w']>140 and c['h']<45) and c['area']>=60]
    if pan=='base':
        cs=sorted(cs,key=lambda c:-c['area']); nm={}
        head=cs[0]; body=cs[1]; rest=cs[2:]
        nm['base_head']=head; nm['base_body']=body
        tail=[c for c in rest if c['area']/(c['w']*c['h'])<0.3 and c['h']>40]; rest=[c for c in rest if c not in tail]
        if tail: nm['base_tail']=tail[0]
        arms=sorted([c for c in rest if c['cy']<body['cy']+5 and c['h']>25],key=lambda c:c['cx']); rest=[c for c in rest if c not in arms]
        for a,s in zip(arms,('left','right')): nm['base_arm_'+s]=a
        hands=sorted([c for c in rest if c['cy']<body['y']+body['h']+5],key=lambda c:c['cx']); rest=[c for c in rest if c not in hands]
        for a,s in zip(hands,('left','right')): nm['base_hand_'+s]=a
        shoes=sorted(sorted(rest,key=lambda c:-c['cy'])[:2],key=lambda c:c['cx']); rest=[c for c in rest if c not in shoes]
        for a,s in zip(shoes,('left','right')): nm['base_shoe_'+s]=a
        for a,s in zip(sorted(rest,key=lambda c:c['cx']),('left','right')): nm['base_leg_'+s]=a
        items=list(nm.items())
    else:
        cs=rows(cs)
        if len(cs)!=len(names): print('  !! %s: %d pieces, %d names'%(pan,len(cs),len(names))); names=(names+['%s_extra_%d'%(pan,k) for k in range(30)])[:len(cs)]
        items=list(zip(names,cs))
    os.makedirs(R+pan,exist_ok=True)
    for n,c in items:
        im,(x,y)=cut(c); f='%s/%s.png'%(pan,n); Image.fromarray(im).save(R+f); used.add(c['id'])
        man[n]=dict(file=f,category=pan,sheet_box=dict(x=int(x),y=int(y),w=im.shape[1],h=im.shape[0]),size=[im.shape[1],im.shape[0]],use=USE[pan])
# eyes and whiskers: thin marks, cut by row boxes (each variant is a pair of small strokes)
EY=[('eyes_dots',(338,424,372,436)),('eyes_closed_arcs',(394,424,442,436)),('eyes_dots_b',(464,424,498,436)),('eyes_small',(522,424,556,436)),('eyes_wink',(580,422,616,438)),
    ('whiskers_straight',(324,456,400,484)),('whiskers_brows',(424,456,500,480)),('whiskers_with_smile',(530,456,620,486))]
os.makedirs(R+'faces',exist_ok=True)
for n,b in EY:
    o=A2[b[1]:b[3],b[0]:b[2]].copy(); rgb=o[...,:3].astype(int); dark=(rgb.max(2)<110)&(o[...,3]>120)
    dk=cv2.dilate(dark.astype(np.uint8),np.ones((3,3),np.uint8))>0; o[~dk,3]=0
    if dark.sum()<8: print('  !! nothing dark in',n); continue
    Image.fromarray(o).save(R+'faces/%s.png'%n)
    man[n]=dict(file='faces/%s.png'%n,category='faces',sheet_box=dict(x=b[0],y=b[1],w=b[2]-b[0],h=b[3]-b[1]),size=[b[2]-b[0],b[3]-b[1]],use='optional face marks drawn over the head (the base head has its own open eyes; cover them only if the owner supplies a blank face)',note='cut as dark strokes inside a fixed box; names are my reading of the sheet')
doc=dict(source=dict(sheet=M2,size=[A2.shape[1],A2.shape[0]]),scale_note='native sheet pixels (a head is about 90 px wide); the 3-view sheet (612c448b) draws a head about 115 px wide, so pieces from the two sheets do not mix 1:1',
   animation_use=dict(bent_arm=['arm_bent_1','arm_bent_2'],pointing_hand=['hand_point'],holding_hand=['hand_grip','hand_fist'],waving_hand=['hand_wave'],closed_eyes=['eyes_closed_arcs'],wink=['eyes_wink']),
   not_cut=['top row of 13 finished mice (reference only)','example assembly row (duplicates of the pieces above)','colour palette'],parts=man)
json.dump(doc,open(R+'manifest.json','w'),indent=1)
# contact sheet
ks=list(man); cw=150; ch=140; cols=12; S=Image.new('RGB',(cols*cw,((len(ks)+cols-1)//cols)*ch),(214,226,200)); d=ImageDraw.Draw(S)
for i,k in enumerate(ks):
    im=Image.open(R+man[k]['file']).convert('RGBA'); x=(i%cols)*cw; y=(i//cols)*ch
    if im.height>ch-24 or im.width>cw-8: im.thumbnail((cw-8,ch-24))
    S.paste(im,(x+(cw-im.width)//2,y+18+(ch-22-im.height)//2),im); d.text((x+3,y+3),k,fill=(0,0,0))
S.save(R+'contact_sheet.png'); print(len(man),S.size)
