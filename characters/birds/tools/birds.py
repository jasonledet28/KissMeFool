#!/usr/bin/env python3
"""The 20 birds: cut plan per bird (sheet coordinates of 4fcce747). python3 birds.py [indices]"""
import sys, json, math
from rig import *
Rig.WU=0.6/256
B={}
def bird(i):
    def d(f): B[i]=f; return f
    return d
A=lambda **k: dict(dict(walk='leg_lift',head='bob',wing=True,peck=True,fly='wing_flap'),**k)

def fused_body(c,**k):
    return c.part('body','body',polys=[(c.X0,c.Y0,c.X1,c.ycut)],joint=((c.xc),c.ycut-2),parent=None,**k)
def sl(c,y,x0=None,x1=None): return [(x0 or c.X0,y),(x1 or c.X1-1,y)]

@bird(0)
def b0():
    c=Cut((30,18,160,275))
    legs(c,(88,235))
    c.part('head','head',seeds=[(100,110),(135,75)],marks=[(122,58,155,84)],not_near=[(105,195)],tuck=6,tuck_in=[(84,150,112,172)],joint=(88,157),parent='body',
           note='neck and head in one piece; pivot = back corner of the neck base, tip toward the beak to peck')
    c.part('antennae','accessory',polys=[(60,18,128,54)],keep_big=False,joint=(100,54),parent='head')
    c.part('wing','wing',seeds=[(80,180)],seals=[[(97,171),(99,158)],[(69,181),(60,168)]],marks=[(56,177,76,201)],joint=(94,169),parent='body')
    c.part('body','body',seeds=[(105,195)],seals=[sl(c,c.ycut)],minus_lines_of=['wing'],joint=(c.xc,c.ycut-2),parent=None)
    r=Rig(0,'crown_goose',c,['leg_left','leg_right','head','antennae','body','wing'],'full',A()); r.fused='-'; r.notes+=["the wing's upper edge is the bird's back line (copied to the wing; the body keeps it)", 'wing: two short open cuts (paper only) where the wing line does not reach the back line']; r.wing_sign={'wing':1}; return r,['head','body','wing','antennae','leg_left','leg_right']

@bird(1)
def b1():
    c=Cut((145,130,250,275))
    legs(c,(198,240))
    fused_body(c)
    r=Rig(1,'fluff_ball',c,['leg_left','leg_right','body'],'head fused',A(head='fused',wing=False,fly='body_flap'),facing=0); r.fused='head + body are one outline'; r.notes+=['no wing is drawn']; return r,['body','leg_left','leg_right']

@bird(2)
def b2():
    c=Cut((262,70,364,275))
    legs(c,(306,240))
    c.part('cap','accessory',seeds=[(305,97),(323,95),(335,106)],seals=[[(266,121),(292,121),(298,117),(338,117),(344,112),(362,112)]],follow=True,joint=(315,114),parent='head')
    c.part('head','head',seeds=[(315,130),(341,132)],seals=[sl(c,152)],marks=[(336,124,353,142)],joint=(297,146),parent='body',note='pivot = back of the neck; the cap rides the head')
    c.part('wing_left','wing',seeds=[(296,188)],seals=[[(288,171),(308,171)]],joint=(300,172),parent='body')
    c.part('wing_right','wing',seeds=[(334,185)],seals=[[(324,171),(344,171)]],joint=(333,172),parent='body')
    c.part('body','body',seeds=[(315,190)],seals=[sl(c,146),sl(c,c.ycut)],minus_lines_of=['wing_left','wing_right'],joint=(c.xc,c.ycut-2),parent=None)
    r=Rig(2,'cap_bird',c,['leg_left','leg_right','head','cap','body','wing_left','wing_right'],'full',A()); r.fused='-'; r.notes+=['head and body are one outline: the neck is an open cut (straight, paper only); the head overlaps 6 px behind the body', 'the two wing arcs are kept as drawn, not mirrored (they differ, and each carries its own side of the body line)']; r.wing_sign={'wing_left':1,'wing_right':-1}; r.peck=12; return r,['head','body','cap','wing_left','wing_right','leg_left','leg_right']

@bird(3)
def b3():
    c=Cut((372,90,452,275))
    legs(c,(405,240))
    fused_body(c)
    r=Rig(3,'stripe_block',c,['leg_left','leg_right','body'],'head fused',A(head='fused',wing=False,fly='body_flap')); r.fused='head + body + stripes + beak are one outline'; r.notes+=['no wing is drawn']; return r,['body','leg_left','leg_right']

@bird(4)
def b4():
    c=Cut((464,46,562,275))
    legs(c,(498,240))
    c.part('head','head',seeds=[(500,120)],seals=[sl(c,167)],follow=True,joint=(489,160),parent='body',note='neck, head, beak and spiky crest are one outline; pivot = back corner of the neck base')
    c.part('wing_left','wing',seeds=[(483,188)],seals=[[(476,170),(494,170)]],joint=(487,170),parent='body')
    c.part('wing_right','wing',seeds=[(519,186)],seals=[[(507,170),(526,170)]],joint=(515,170),parent='body')
    c.part('body','body',seeds=[(500,195)],seals=[sl(c,160),sl(c,c.ycut)],minus_lines_of=['wing_left','wing_right'],joint=(c.xc,c.ycut-2),parent=None)
    r=Rig(4,'spike_crest',c,['leg_left','leg_right','head','body','wing_left','wing_right'],'full',A()); r.fused='spiky crest is one outline with the head'; r.notes+=['neck is an open cut at the base (no line drawn there)', 'wing arcs as drawn, not mirrored']; r.wing_sign={'wing_left':1,'wing_right':-1}; return r,['head','body','wing_left','wing_right','leg_left','leg_right']

@bird(5)
def b5():
    c=Cut((545,110,638,275))
    legs(c,(590,240))
    c.part('wing_left','wing',seeds=[(562,170)],joint=(566,160),parent='body')
    c.part('wing_right','wing',seeds=[(621,170)],joint=(617,160),parent='body')
    fused_body(c,minus_lines_of=['wing_left','wing_right'])
    r=Rig(5,'spotted_egg',c,['leg_left','leg_right','body','wing_left','wing_right'],'head fused',A(head='fused'),facing=0); r.fused='head + body (egg) one outline'; r.notes+=['the two side patches are used as the wings (closed shapes as drawn)']; r.wing_sign={'wing_left':1,'wing_right':-1}; return r,['body','wing_left','wing_right','leg_left','leg_right']

@bird(6)
def b6():
    c=Cut((645,110,728,275))
    legs(c,(685,240))
    c.part('head','head',seeds=[(684,128),(669,140),(699,140),(668,156),(700,156),(684,143)],reach=9,joint=(684,166),parent='body',note='round head with the glasses; sits in front of the body')
    c.part('wing_left','wing',seeds=[(662,193)],seals=[[(653,177),(674,177)]],joint=(666,180),parent='body')
    c.part('wing_right','wing',seeds=[(710,192)],seals=[[(695,177),(717,177)]],joint=(704,180),parent='body')
    c.part('body','body',seeds=[(690,190)],seals=[sl(c,c.ycut)],minus_lines_of=['wing_left','wing_right'],tuck=8,tuck_in=[(669,150,701,170)],joint=(c.xc,c.ycut-2),parent=None)
    r=Rig(6,'glasses_chick',c,['leg_left','leg_right','body','wing_left','wing_right','head'],'full',A(),facing=0); r.fused='glasses are part of the head drawing'; r.notes+=['wing arcs as drawn, not mirrored']; r.wing_sign={'wing_left':1,'wing_right':-1}; r.peck=10; return r,['head','body','wing_left','wing_right','leg_left','leg_right']

@bird(7)
def b7():
    c=Cut((738,76,856,275))
    legs(c,(788,240))
    c.part('head','head',seeds=[(770,110),(810,105),(810,121)],seals=[sl(c,147)],follow=True,joint=(754,140),parent='body',note='head and beak; pivot = back of the neck')
    c.part('wing','wing',seeds=[(805,185)],seals=[[(784,163),(806,158)],[(812,204),(814,224)]],joint=(790,163),parent='body')
    c.part('body','body',seeds=[(770,190)],seals=[sl(c,140),sl(c,c.ycut)],minus_lines_of=['wing'],joint=(c.xc,c.ycut-2),parent=None)
    r=Rig(7,'toucan',c,['leg_left','leg_right','head','body','wing'],'full',A()); r.fused='-'; r.notes+=['head and body are one outline: open cut under the beak', 'the wing is the area between the wing line and the back line, so it carries the tail tip; its lower edge by the tail is an open cut']; r.wing_sign={'wing':-1}; r.peck=12; return r,['head','body','wing','leg_left','leg_right']

@bird(8)
def b8():
    c=Cut((866,92,954,275))
    legs(c,(910,235))
    c.part('wing_left','wing',seeds=[(881,178)],seals=[[(889,157),(889,169)],[(887,185),(887,199)]],erase_only=[(883,166,896,189)],joint=(882,164),parent='body')
    c.part('wing_right','wing',seeds=[(939,178)],seals=[[(929,157),(929,169)],[(934,184),(934,199)]],erase_only=[(924,166,939,188)],joint=(933,164),parent='body')
    fused_body(c,minus_lines_of=['wing_left','wing_right'])
    r=Rig(8,'scallop_egg',c,['leg_left','leg_right','body','wing_left','wing_right'],'head fused',A(head='fused'),facing=0); r.fused='head + body (egg) one outline'; r.notes+=['wings are the strips between the wing arcs and the shell line; they carry short copies of the two scallop lines']; r.wing_sign={'wing_left':1,'wing_right':-1}; return r,['body','wing_left','wing_right','leg_left','leg_right']

@bird(9)
def b9():
    c=Cut((964,22,1034,275))
    legs(c,(1000,235))
    c.part('head','head',seeds=[(1000,120)],seals=[sl(c,163)],joint=(1000,157),parent='body',note='head and long neck in one piece')
    c.part('antennae','accessory',polys=[(964,22,1034,60)],keep_big=False,joint=(1000,59),parent='head')
    c.part('wing_left','wing',seeds=[(979,185)],seals=[[(971,167),(991,167)]],joint=(984,169),parent='body')
    c.part('wing_right','wing',seeds=[(1019,186)],seals=[[(1006,167),(1028,167)]],joint=(1014,169),parent='body')
    c.part('body','body',seeds=[(1000,195)],seals=[sl(c,156),sl(c,c.ycut)],minus_lines_of=['wing_left','wing_right'],joint=(c.xc,c.ycut-2),parent=None)
    r=Rig(9,'tall_antenna',c,['leg_left','leg_right','head','antennae','body','wing_left','wing_right'],'full',A(),facing=0); r.fused='-'; r.notes+=['neck is an open cut at the base', 'wing arcs as drawn, not mirrored']; r.wing_sign={'wing_left':1,'wing_right':-1}; r.peck=12; return r,['head','body','antennae','wing_left','wing_right','leg_left','leg_right']

@bird(10)
def b10():
    c=Cut((1040,106,1164,275))
    legs(c,(1101,240))
    c.part('antennae','accessory',polys=[(1056,106,1128,148)],keep_big=False,joint=(1101,147),parent='body')
    c.part('wing_left','wing',seeds=[(1060,190)],joint=(1070,184),parent='body')
    c.part('wing_right','wing',seeds=[(1142,190)],joint=(1132,184),parent='body')
    c.part('body','body',seeds=[(1100,185)],seals=[sl(c,c.ycut)],reach=8,joint=(c.xc,c.ycut-2),parent=None)
    r=Rig(10,'square_chick',c,['leg_left','leg_right','wing_left','wing_right','body','antennae'],'head fused',A(head='fused'),facing=0); r.fused='head + body one outline'; r.notes+=['the left pin of the top is blurred on the sheet (as drawn)']; r.wing_sign={'wing_left':1,'wing_right':-1}; return r,['body','antennae','wing_left','wing_right','leg_left','leg_right']

@bird(11)
def b11():
    c0=Cut((1160,115,1280,275)); op=cv2.morphologyEx(c0.S.astype(np.uint8),cv2.MORPH_OPEN,E(23))>0
    gh=dil(c0.S&~op,1); gh[:, :1245-c0.X0]=False; gh[152-c0.Y0:]=False; gh&=~dil(op,0) if False else gh; gh&=~op
    c=Cut((1160,115,1280,275),erase_mask=gh)
    op2=cv2.morphologyEx(c.S.astype(np.uint8),cv2.MORPH_OPEN,E(23))>0; gl=c.S&~op2; gl[:, 1200-c.X0:]=False; gl[152-c.Y0:]=False
    legs(c,(1222,240))
    c.part('ear_left','accessory',seeds=[(1180,136)],joint=(1186,140),parent='body')
    c.part('wing_left','wing',seeds=[(1179,192)],joint=(1180,182),parent='body')
    c.part('wing_right','wing',seeds=[(1261,192)],joint=(1260,182),parent='body')
    fused_body(c,minus_lines_of=['wing_left','wing_right'],unmask=gl)
    r=Rig(11,'owl',c,['leg_left','leg_right','ear_left','body','wing_left','wing_right'],'head fused',A(head='fused'),facing=0); r.fused='head + body one outline'; r.notes+=['the right ear tuft on the sheet is a faint ghost: removed and replaced by the left ear mirrored']; r.wing_sign={'wing_left':1,'wing_right':-1}
    ys,xs=np.nonzero(c.parts['body']['mask']); r.mirror('ear_left','ear_right',(xs.min()+xs.max())/2+c.X0)
    want=int((dil(r.render(masks=True)['ear_left'],1)&r.render(masks=True)['body']).sum())
    for k in range(12):      # slide the mirrored ear in until it sits on the head like the left one
        ms=r.render(masks=True)
        if int((dil(ms['ear_right'],1)&ms['body']).sum())>=want*0.8: break
        r.P['ear_right']['x']-=1; j=r.P['ear_right']['joint']; r.P['ear_right']['joint']=(j[0]-1,j[1])
    r.diff_ok='the right ear on the sheet is a faint ghost; it is replaced by the left ear mirrored'
    return r,['body','ear_left','ear_right','wing_left','wing_right','leg_left','leg_right']

@bird(12)
def b12():
    c=Cut((1262,56,1390,275),nofill=True)
    legs2(c,205,1331)
    c.part('head','head',seeds=[(1320,80),(1287,91)],seals=[sl(c,148)],follow=True,joint=(1327,141),parent='body',note='head, beak and neck in one piece; pivot = back corner of the neck base')
    c.part('wing','wing',seeds=[(1345,170)],seals=[[(1326,157),(1335,141)],[(1359,183),(1360,201)]],joint=(1331,153),parent='body')
    c.part('body','body',seeds=[(1320,180)],seals=[sl(c,141),sl(c,205)],minus_lines_of=['wing'],joint=(1331,203),parent=None)
    r=Rig(12,'flamingo',c,['leg_left','leg_right','head','body','wing'],'full',A(),facing=-1); r.fused='-'; r.notes+=['two separately drawn legs, kept as drawn (not mirrored: the feet differ)', 'neck is an open cut at the base', 'the wing carries the tail tip; its lower edge is an open cut']; r.wing_sign={'wing':-1}; return r,['head','body','wing','leg_left','leg_right']

@bird(13)
def b13():
    c=Cut((1364,40,1500,275))
    legs(c,(1432,238))
    c.part('head','head',seeds=[(1422,138)],seals=[sl(c,164)],joint=(1432,157),parent='body',note='the face is on the neck; the broccoli top rides it')
    c.part('broccoli','accessory',seeds=[(1430,80)],joint=(1432,110),parent='head')
    c.part('wing_left','wing',seeds=[(1413,182)],seals=[[(1403,166),(1425,166)]],joint=(1416,168),parent='body')
    c.part('wing_right','wing',seeds=[(1454,184)],seals=[[(1441,166),(1463,166)]],joint=(1450,168),parent='body')
    c.part('body','body',seeds=[(1432,195)],seals=[sl(c,157),sl(c,c.ycut)],minus_lines_of=['wing_left','wing_right'],joint=(c.xc,c.ycut-2),parent=None)
    r=Rig(13,'broccoli_top',c,['leg_left','leg_right','head','broccoli','body','wing_left','wing_right'],'full',A(),facing=0); r.fused='-'; r.notes+=['neck is an open cut at the base', 'wing arcs as drawn, not mirrored']; r.wing_sign={'wing_left':1,'wing_right':-1}; r.peck=12; return r,['head','body','broccoli','wing_left','wing_right','leg_left','leg_right']

@bird(14)
def b14():
    c=Cut((1474,110,1586,275))
    legs(c,(1530,240))
    fused_body(c)
    r=Rig(14,'dot_triangle',c,['leg_left','leg_right','body'],'head fused',A(head='fused',wing=False,fly='body_flap'),facing=0); r.fused='head + body one outline'; r.notes+=['no wing is drawn']; return r,['body','leg_left','leg_right']

@bird(15)
def b15():
    c=Cut((1572,100,1680,275))
    legs(c,(1628,235))
    c.part('head','head',seeds=[(1620,135)],marks=[(1576,114,1602,140),(1641,116,1664,142)],not_near=[(1625,205)],tuck=6,tuck_in=[(1606,150,1638,164)],joint=(1640,156),parent='body',note='head with the beak and the back tuft')
    c.part('wing','wing',seeds=[(1603,180)],joint=(1604,165),parent='body',note='the closed patch at the chest; the flowered wing and tail feathers are one drawing with the body')
    c.part('body','body',polys=[(1572,100,1680,c.ycut)],minus_parts=['head'],minus_lines_of=['wing'],joint=(c.xc,c.ycut-2),parent=None)
    r=Rig(15,'flower_wing',c,['leg_left','leg_right','head','body','wing'],'full',A(),facing=-1); r.fused='flowered wing, tail feathers and body are one drawing'; r.notes+=["the movable 'wing' is the closed chest patch; the flowered wing cannot be separated without drawing its hidden edge"]; r.wing_sign={'wing':1}; r.peck=12; return r,['head','body','wing','leg_left','leg_right']

@bird(16)
def b16():
    c=Cut((1670,105,1802,275),whiten=[(1724,224,1752,252)])
    legs(c,(1737,238))
    c.part('wing_left','wing',seeds=[(1688,178)],joint=(1693,166),parent='body')
    c.part('wing_right','wing',seeds=[(1784,183)],joint=(1780,166),parent='body')
    bar,lab=c.cells([]); x,y=c.L((1740,190)); G,_=c.geo(lab==lab[y,x],bar,9); wm=(c.parts['wing_left']['mask']|c.parts['wing_right']['mask'])&~(G&c.ink)
    c.part('body','body',polys=[(1670,105,1802,c.ycut)],unmask=wm,joint=(c.xc,c.ycut-2),parent=None)
    r=Rig(16,'bowtie_bird',c,['leg_left','leg_right','wing_left','wing_right','body'],'head fused',A(head='fused'),facing=0); r.fused='head + body + bow tie one outline'; r.notes+=['the grey smudge inside the leg post on the sheet is set to paper']; r.wing_sign={'wing_left':1,'wing_right':-1}; return r,['body','wing_left','wing_right','leg_left','leg_right']

@bird(17)
def b17():
    c=Cut((1784,38,1914,275))
    legs(c,(1858,238))
    c.part('head','head',seeds=[(1845,120)],seals=[sl(c,147)],follow=True,joint=(1861,140),parent='body',note='head, fan crest and neck are one outline; pivot = back of the neck')
    c.part('wing','wing',seeds=[(1868,182)],seals=[[(1855,171),(1868,156)],[(1884,200),(1891,212)]],joint=(1859,168),parent='body')
    c.part('body','body',seeds=[(1845,190)],seals=[sl(c,140),sl(c,c.ycut)],minus_lines_of=['wing'],joint=(c.xc,c.ycut-2),parent=None)
    r=Rig(17,'fan_crest',c,['leg_left','leg_right','head','body','wing'],'full',A(),facing=-1); r.fused='fan crest is one outline with the head'; r.notes+=['neck is an open cut', 'the wing carries part of the tail line; its lower edge is an open cut']; r.wing_sign={'wing':-1}; r.peck=14; return r,['head','body','wing','leg_left','leg_right']

@bird(18)
def b18():
    c=Cut((1912,96,2040,275))
    legs(c,(1977,240))
    c.part('head','head',seeds=[(1965,130)],marks=[(1916,114,1943,140)],not_near=[(1960,155)],tuck=6,tuck_in=[(1946,142,1988,158)],joint=(1986,146),parent='body',note='head and beak; tucks behind the scarf')
    c.part('body','body',polys=[(1912,96,2040,c.ycut)],minus_parts=['head'],joint=(c.xc,c.ycut-2),parent=None,note='the scarf and its tails cross the wing line, so scarf, wing and body stay one drawing')
    r=Rig(18,'scarf_bird',c,['leg_left','leg_right','head','body'],'full',A(wing=False,fly='body_flap'),facing=-1); r.fused='scarf, wing line and body are one drawing'; r.notes+=['no movable wing: the scarf tails cross the wing line, so separating either needs lines that are not drawn']; r.peck=12; return r,['head','body','leg_left','leg_right']

@bird(19)
def b19():
    c=Cut((2024,72,2156,275))
    legs(c,(2096,240))
    c.part('head','head',seeds=[(2085,125)],seals=[[(2050,147),(2118,147)]],joint=(2109,140),parent='body',note='the face; the flying cap with goggles and ear flaps rides it')
    c.part('cap','accessory',polys=[[(2024,72),(2156,72),(2156,166),(2113,166),(2113,119),(2056,119),(2056,166),(2024,166)]],joint=(2085,118),parent='head')
    c.part('wing','wing',seeds=[(2115,185)],seals=[[(2098,171),(2111,158)],[(2120,202),(2124,223)]],joint=(2102,167),parent='body')
    c.part('body','body',seeds=[(2085,190)],seals=[[(2050,140),(2118,140)],sl(c,c.ycut)],minus_lines_of=['wing'],joint=(c.xc,c.ycut-2),parent=None)
    r=Rig(19,'aviator',c,['leg_left','leg_right','head','body','cap','wing'],'full',A(),facing=-1); r.fused='-'; r.notes+=['neck is an open cut under the cap flaps', 'the wing carries part of the tail line; its lower edge is an open cut']; r.wing_sign={'wing':-1}; r.peck=12; return r,['head','body','cap','wing','leg_left','leg_right']

if __name__=='__main__':
    ids=[int(a) for a in sys.argv[1:]] or sorted(B)
    nf=0
    for i in ids:
        r,exp=B[i](); doc=r.export(); fl=r.check(exp)
        print('bird %2d %-14s %-10s parts=%d h=%d leg_iou=%s diff=%d (%.2f%%)'%(i,r.name,r.status,len(r.order),doc['standing_height_px'],('%.2f'%r.leg_iou) if hasattr(r,'leg_iou') else '-',r.diff,100*r.diff_frac))
        for f in fl: print('  FAIL bird %d: %s'%(i,f)); nf+=1
    print('%d FAIL lines'%nf)
