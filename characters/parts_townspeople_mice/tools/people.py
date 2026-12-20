#!/usr/bin/env python3
"""Townspeople without a parts sheet: head and body cut from the game's front drawing (sheet C / A), limbs = approved shared set."""
import sys, json; sys.path.insert(0,'/tmp/map/agent_parts3/tools')
from src import *; from lib3 import *
SC=0.84   # sheet C px per rig-sheet px (same factor the game uses for sheet C, scale_C.json Kc=0.8419)
def limbs(leg_x,s=SC,arm='cowboy',leg='curly_girl',foot='star_head',shoulder=3,inset=3,foot_dx=2,arm_kw=None,hem=7,fo=None):
    P={}
    for side,fl in (('right',False),('left',True)):
        kw=dict(arm_kw or {})
        P['arm_'+side]=dict(kind='arm',parent='body',shared={'from':arm,'part':'arm_right','flip':fl,'scale':s,'rule':'arm','side':side,'shoulder':shoulder,'inset':inset,**kw},open_end='none',closed_end='both ends (closed capsule)')
        P['hand_'+side]=dict(kind='hand',parent='arm_'+side,shared={'from':'man_with_hat','part':'hand_right','flip':fl,'scale':s,'overlap':round(8*s)},closed_end='all round (wrist closed)')
        if leg_x:
            x=leg_x[1] if side=='right' else leg_x[0]
            P['leg_'+side]=dict(kind='leg',parent='body',shared={'from':leg,'part':'leg_right','flip':fl,'scale':s,'rule':'leg','x':x,'hem':hem})
            P['foot_'+side]=dict(kind='foot',parent='leg_'+side,shared={'from':foot,'part':'foot_right','flip':fl,'scale':s,'overlap':fo or round(4*s),'dx':foot_dx if side=='right' else -foot_dx})
    return P
ORDER=['leg_right','leg_left','foot_right','foot_left','hand_right','hand_left','arm_right','arm_left','body','head']
def person(key,name,game,parts,leg_x,region=None,seals=(),notes=(),defects=(),order=None,sheet_=C,extra=None,**kw):
    n=PEOPLE[key][1] if key in PEOPLE else None
    kw.setdefault('source_note','sheet C (a944e945), front view' if sheet_==C else 'sheet A (8326f704), front view')
    lk={k:kw.pop(k) for k in list(kw) if k in('arm','leg','foot','shoulder','inset','foot_dx','arm_kw','hem','s','fo')}
    P=dict(parts); P.update(limbs(leg_x,**lk))
    cfg=dict(name=name,key=key,game_name=game,folder='people/',sheet=sheet_,region=region or cbox(n,8),parts=P,seals=list(seals),
             draw_order=order or [k for k in ORDER if k in P]+[k for k in P if k not in ORDER and P[k]['kind']!='drop'],rig_scale=lk.get('s',SC),notes=list(notes),defects=list(defects),**kw)
    return build(cfg)
HEAD=lambda seeds,**k: dict(kind='head',parent='body',seeds=seeds,trim_near=['body'],**k)
BODY=lambda seeds,**k: {**dict(kind='body',parent=None,seeds=seeds,not_lines_of=['head'],tuck='head',open_end='top (under the head): paper only',closed_end='sides and hem'),**k}
DROP=lambda boxes=(),seeds=(): dict(kind='drop',boxes=list(boxes),seeds=list(seeds))
C_={}
DR=dict(edge_row=16,inset=-1)   # dresses: narrow at the neck, so the arm hangs from the dress edge a little lower
ARMFUSE='the arms are drawn inside the body outline as thin inner lines: those thin lines (the limb\'s own) are removed with paper, the thick body outline is kept as drawn, and the shared arm and hand hang at the shoulder'
C_[20]=lambda: person(20,'flower_cloud_girl','Juno',dict(head=HEAD([(308,160)]),body=BODY([(300,235)]),drawn_limbs=DROP([(260,285,360,340)])),leg_x=(299,316),arm_kw=DR)
C_[21]=lambda: person(21,'robot_tv','Screen',dict(head=HEAD([],boxes=[(518,100,600,202)]),body=BODY([(548,250),(545,285)]),
    drawn_limbs=DROP([(520,300,600,340)])),leg_x=(550,571),leg='man_with_hat',erase_thin=[(530,224,547,268),(573,224,592,268)],erase_seed=(548,250),notes=[ARMFUSE,'shorts stay on the body (fused); shared legs start under the shorts hem'])
C_[22]=lambda: person(22,'cap_boy','Cass',dict(head=HEAD([],boxes=[(1735,100,1812,198)]),body=BODY([(1774,250)]),
    drawn_limbs=DROP([(1740,273,1810,340)])),leg_x=(1761,1779),erase_thin=[(1748,222,1764,268),(1779,222,1800,268)],erase_seed=(1774,250),notes=[ARMFUSE],erase=[(1811,100,1830,200)])
C_[23]=lambda: person(23,'flower_face','Petal',dict(head=HEAD([],boxes=[(1975,100,2070,197)]),body=BODY([(2017,201),(2017,222),(2002,263)],open_end='top (under the head) and bottom (trouser legs cut straight at the crotch)'),
    drawn_limbs=DROP([(1984,228,1997,276),(2038,228,2052,276),(1980,281,2060,340)])),leg_x=(2007,2029),leg='man_with_hat',
    seals=[[(2000,229),(1986,222)],[(2035,229),(2050,222)],[(1985,280),(2055,280)]],notes=['arms: the drawn sleeves outside the overalls are removed (their own outline; the overalls side line continues) and replaced by the shared arm and hand'],defects=['overalls: body and trouser legs are one drawing, so the body is cut straight across at the crotch (no drawn hem there)'])
C_[24]=lambda: person(24,'one_eye','Blink',dict(head=HEAD([],boxes=[(20,490,115,583)]),body=BODY([(66,600)]),drawn_limbs=DROP([(20,663,115,725)])),leg_x=(56,78),arm_kw=DR)
C_[25]=lambda: person(25,'cloud_cry','Drizzle',dict(head=HEAD([],boxes=[(285,500,385,578),(292,580,304,596)],marks=[(290,579,304,598)]),body=BODY([(329,644),(324,666),(340,666)]),drawn_limbs=DROP([(290,679,380,725)])),leg_x=(323,342),arm_kw=DR,
    notes=['shorts stay on the body (fused)','the falling tear is part of the head'])
C_[26]=lambda: person(26,'fish_head','Finn',dict(head=HEAD([],boxes=[(540,505,650,583)]),body=BODY([(600,640),(583,668),(601,668)]),drawn_limbs=DROP([(540,680,650,725)])),leg_x=(584,600),arm_kw=DR,erase=[(641,500,662,600)],notes=['shorts stay on the body (fused)'])
C_[27]=lambda: person(27,'broccoli_head','Brock',dict(head=HEAD([(850,520)],boxes=[(795,470,900,596)]),body=BODY([(845,630),(833,606),(853,606)]),drawn_limbs=DROP([(795,657,900,725)])),leg_x=(834,853),arm_kw=DR,
    seals=[[(828,598),(858,598)]],erase=[(892,500,912,600)])
C_[28]=lambda: person(28,'monster_horns','Grumble',dict(head=HEAD([],boxes=[(1075,495,1160,588)]),body=BODY([(1113,640)]),
    drawn_limbs=DROP([(1075,670,1160,725)])),leg_x=(1103,1125),erase_thin=[(1080,612,1096,662),(1130,612,1146,662)],erase_seed=(1113,640),notes=[ARMFUSE])
C_[29]=lambda: person(29,'planet_head','Halo',dict(head=HEAD([],boxes=[(1340,505,1455,586)]),body=BODY([(1390,650)]),drawn_limbs=DROP([(1345,660,1450,725)])),leg_x=(1379,1401),arm_kw=DR,region=(1318,447,1462,722),erase=[(1450,447,1462,722),(1318,447,1321,722)])
C_[30]=lambda: person(30,'house_head','Hearth',dict(head=HEAD([],boxes=[(1640,455,1745,589)]),body=BODY([(1680,640)]),
    drawn_limbs=DROP([(1645,666,1740,725)])),leg_x=(1672,1692),erase_thin=[(1652,608,1668,660),(1694,608,1712,660)],erase_seed=(1680,640),notes=[ARMFUSE])
C_[31]=lambda: person(31,'hand_head','Wave',dict(head=HEAD([(1968,550)],open_end='bottom (wrist runs into the dress): straight cut'),body=BODY([(1968,600)]),drawn_limbs=DROP([(1930,662,2020,725)])),leg_x=(1959,1979),arm_kw=DR,
    seals=[[(1952,588),(1984,588)]])
C_[32]=lambda: person(32,'dinosaur','Rex',dict(head=HEAD([(2250,545)],boxes=[(2205,505,2312,582)]),body=BODY([(2250,620)],fused='back spines are one line with the body: fused'),tail=dict(kind='tail',parent='body',seeds=[(2306,648),(2308,647),(2304,649)],tuck='body',tuck_dir='none',open_end='root: shares the body outline',closed_end='tip'),drawn_limbs=DROP([(2225,662,2320,725)])),leg_x=(2254,2273),arm_kw=DR,order=['tail']+ORDER,
    erase=[(2260,596,2277,642),(2314,500,2332,600)],rigidity='movable (back spines fused to the body)',notes=['the drawing is a side profile; the single arm drawn on the chest (two short lines) is removed and the shared arms hang at the shoulders'])
C_[6]=lambda: person(6,'curly_boy','Milo',dict(head=HEAD([],boxes=[(775,130,925,300)]),body=BODY([(850,350),(820,480),(880,480),(814,400),(885,400)]),
    drawn_limbs=DROP([(784,330,806,460),(889,330,916,460),(780,520,930,650)])),leg_x=(832,870),leg='man_with_hat',sheet_=A,region=(770,125,922,665),line_w=5,
    s=2.0,shoulder=8,inset=7,hem=14,foot_dx=4,seals=[[(809,382),(809,322)],[(887,380),(886,322)]],erase=[(770,643,945,665),(770,300,781,665)],
    notes=['arms: the drawn arms (which go behind the shorts, no hands drawn) are removed with their own outer line; the shared arm and hand hang at the shoulder','legs: the drawn legs have no feet; shared legs and feet replace them','sheet A is drawn about 2x the rig sheet (head 150 px wide against 56-77): shared limbs are resampled x2.0, so arms reach mid-shorts and the rig stands as tall as the drawing; sheet A lines are thinner than the resampled limb lines'],
    defects=['body sides under the arms are not drawn on sheet A: the body edge there is the arm\'s inner line; the shoulder is an open cut (paper only) covered by the shared arm'])
if __name__=='__main__':
    for k in (sys.argv[1:] or [k for k in C_ if k!=23]): C_[int(k)]()   # 23 Petal was rebuilt by hand by the main session: never rebuilt here
