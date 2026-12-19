#!/usr/bin/env python3
"""Per-character cut lists. Boxes are sheet pixels x0,y0,x1,y1 (inclusive) picked from tools/comps.py listings."""
import sys
sys.path.insert(0,'/tmp/map/agent_parts2/tools')
STD=['leg_right','leg_left','foot_right','foot_left','hand_right','hand_left','arm_right','arm_left','body','head']
C={}
C['curly_girl']=dict(name='curly_girl',region=(245,340,412,662),
 source_note='curly girl parts: x 256-402, y 356-649',
 parts={
  'head':dict(kind='head',box=(275,352,370,437),parent='body',open='bottom',open_end='bottom (neck, between the two neck lines)',closed_end='hair outline all round'),
  'body':dict(kind='body',box=(294,440,356,493),parent=None),
  'skirt':dict(kind='lower',box=(285,503,371,576),parent='body',overlap=28),
  'arm_right':dict(kind='arm',box=(362,469,402,533),parent='body'),
  'arm_left':dict(kind='arm',box=(253,469,290,534),parent='body',mirror_of='arm_right'),
  'hand_right':dict(kind='hand',box=(372,540,406,574),parent='arm_right'),
  'hand_left':dict(kind='hand',box=(252,543,284,574),parent='arm_left',mirror_of='hand_right'),
  'leg_right':dict(clip=True,kind='leg',box=(331,581,356,640),parent='skirt'),
  'leg_left':dict(clip=True,kind='leg',box=(302,581,328,640),parent='skirt',mirror_of='leg_right'),
  'foot_right':dict(clip=True,kind='foot',box=(331,638,356,653),parent='leg_right'),
  'foot_left':dict(clip=True,kind='foot',box=(302,638,328,653),parent='leg_left',mirror_of='foot_right'),
 },
 draw_order=['leg_right','leg_left','foot_right','foot_left','skirt','hand_right','hand_left','arm_right','arm_left','body','head'])

import lib
def limbs(armR,armL,handR,handL,legR,legL,leg_parent='body',master='right',hand_master=None,foot_which=-2,split=True,leg={},hand={},arm={},foot={}):
    """the usual mirrored pairs. arm/hand boxes select whole lines; legs are split from their feet at the shared line."""
    o='left' if master=='right' else 'right'; hm=hand_master or master; ho='left' if hm=='right' else 'right'
    A={'right':armR,'left':armL}; Hn={'right':handR,'left':handL}; Lg={'right':legR,'left':legL}
    d={}
    d['arm_'+master]=dict(kind='arm',box=A[master],parent='body',open_end='none',closed_end='both ends (closed capsule)')
    d['arm_'+o]=dict(kind='arm',box=A[o],parent='body',mirror_of='arm_'+master,open_end='none',closed_end='both ends (closed capsule)')
    d['hand_'+hm]=dict(kind='hand',box=Hn[hm],parent='arm_'+hm,open_end='none',closed_end='all round (wrist closed)')
    d['hand_'+ho]=dict(kind='hand',box=Hn[ho],parent='arm_'+ho,mirror_of='hand_'+hm,open_end='none',closed_end='all round (wrist closed)')
    if split:
        lb,fb=lib.legfoot(Lg[master],foot_which); lb2,fb2=lib.legfoot(Lg[o],foot_which)
        d['leg_'+master]=dict(kind='leg',clip=True,box=lb,parent=leg_parent,open_end='none (cut from the foot at their shared line)',closed_end='top and bottom lines')
        d['leg_'+o]=dict(kind='leg',clip=True,box=lb2,parent=leg_parent,mirror_of='leg_'+master,open_end='none',closed_end='top and bottom lines')
        d['foot_'+master]=dict(kind='foot',clip=True,box=fb,parent='leg_'+master,open_end='none',closed_end='all round')
        d['foot_'+o]=dict(kind='foot',clip=True,box=fb2,parent='leg_'+o,mirror_of='foot_'+master,open_end='none',closed_end='all round')
    for n in d:
        k=n.split('_')[0]; ex={'leg':leg,'hand':hand,'arm':arm,'foot':foot}[k]
        if 'mirror_of' not in d[n] or any(q in ex for q in ('open_end','closed_end','nudge')): d[n].update({a:b for a,b in ex.items() if ('mirror_of' not in d[n] or a in ('open_end','closed_end'))})
    return d

C['man_with_hat']=dict(name='man_with_hat',region=(432,340,588,662),source_note='man with hat parts: x 440-579, y 350-648',
 parts=dict({
  'hat':dict(kind='hat',clip=True,box=(474,346,552,392),poly=[(470,340),(556,340),(556,383),(470,388)],parent='head',nudge=(0,3),open_end='none',closed_end='all round (crown, band, brim)'),
  'head':dict(kind='head',clip=True,box=(474,380,552,443),poly=[(470,389),(556,384),(556,446),(470,446)],parent='body',open='both',open_end='top (under the hat brim) and bottom (chin)',closed_end='sides only'),
  'body':dict(kind='body',box=(476,447,545,549),parent=None),
  },**limbs((543,463,580,529),(438,463,476,529),(549,533,582,567),(437,534,470,567),(514,566,546,652),(475,566,508,652))),
 draw_order=STD+['hat'])
C['cat']=dict(name='cat',region=(612,340,762,662),source_note='cat parts: x 620-752, y 366-641',
 parts=dict({
  'head':dict(kind='head',box=(635,362,730,440),parent='body'),
  'body':dict(kind='body',box=(658,441,712,491),parent=None),
  'skirt':dict(kind='lower',box=(651,509,722,571),parent='body',overlap=28),
  },**limbs((717,461,755,525),(618,462,654,526),(723,533,756,566),(616,537,649,569),(689,574,712,645),(661,574,684,645),leg_parent='skirt')),
 draw_order=['leg_right','leg_left','foot_right','foot_left','skirt','hand_right','hand_left','arm_right','arm_left','body','head'])
C['striped_kid']=dict(name='striped_kid',region=(782,340,940,662),source_note='striped kid parts: x 790-931, y 359-641',
 parts=dict({
  'head':dict(kind='head',box=(828,355,892,439),parent='body'),
  'body':dict(kind='body',box=(825,441,896,530),parent=None),
  },**limbs((893,455,933,521),(789,455,827,522),(901,522,935,556),(786,522,820,557),(865,565,894,645),(828,565,860,645),leg=dict(open='top',tube=True,open_end='top (outer side line starts 20 px lower than the inner one; no top line)',closed_end='bottom line'))),
 not_character=[(818,540,843,566),(878,540,903,566)],
 draw_order=STD)
C['hoodie_kid']=dict(name='hoodie_kid',region=(1304,340,1460,662),source_note='hoodie kid parts: x 1312-1452, y 353-640',
 parts=dict({
  'head':dict(kind='head',box=(1342,349,1425,433),parent='body'),
  'body':dict(kind='body',box=(1345,435,1421,525),parent=None),
  },**limbs((1417,453,1454,521),(1310,454,1347,521),(1422,524,1456,557),(1308,524,1343,557),(1387,554,1421,644),(1350,554,1384,644))),
 draw_order=STD)
C['princess']=dict(name='princess',region=(1494,338,1646,662),source_note='princess parts: x 1502-1638, y 345-645',
 parts=dict({
  'crown':dict(kind='hat',clip=True,box=(1540,342,1596,368),parent='head',open_end='none',closed_end='all round'),
  'head':dict(kind='head',box=(1527,341,1606,443),poly=[(1520,367),(1612,367),(1612,446),(1520,446)],open_end='top (hair parting is cut flat under the crown)',closed_end='hair and face outlines',parent='body',nudge=(0,9),note='rest: hair ends hang 19 px over the dress shoulders so the chin meets the neckline, as in the assembled drawing'),
  'body':dict(kind='body',box=(1529,437,1610,553),parent=None),
  },**limbs((1601,463,1639,527),(1500,464,1536,528),(1608,534,1642,564),(1498,535,1531,567),(1572,565,1597,649),(1543,565,1568,649),hand_master='left')),
 draw_order=STD+['crown'])
C['dog']=dict(name='dog',region=(1668,340,1838,662),source_note='dog parts: x 1676-1830, y 359-640',
 parts=dict({
  'head':dict(kind='head',box=(1703,355,1800,427),parent='body'),
  'body':dict(kind='body',box=(1711,429,1795,544),parent=None),
  'leg_right':dict(kind='leg',box=(1760,556,1786,623),parent='body'),
  'leg_left':dict(kind='leg',clip=True,box=(1717,556,1745,622),parent='body',mirror_of='leg_right'),
  'foot_right':dict(kind='foot',box=(1755,623,1794,644),parent='leg_right',open='top',open_end='top (gap where the leg enters)',closed_end='sole and sides'),
  'foot_left':dict(kind='foot',clip=True,box=(1713,623,1753,644),parent='leg_left',mirror_of='foot_right'),
  },**limbs((1792,455,1833,521),(1673,455,1713,522),(1799,526,1834,559),(1672,527,1707,560),None,None,split=False)),
 draw_order=STD)

C['star_head']=dict(name='star_head',region=(424,738,572,1146),source_note='star head parts: x 432-564, y 743-1140',
 parts=dict({
  'head':dict(kind='head',box=(442,739,551,854),parent='body'),
  'body':dict(kind='body',box=(459,855,535,938),parent=None),
  },**limbs((522,943,565,1015),(430,943,474,1015),(532,1017,568,1051),(428,1016,464,1051),(503,1050,530,1140),(467,1050,494,1140))),
 draw_order=STD)
C['girl_with_flower']=dict(name='girl_with_flower',region=(594,742,752,1146),source_note='girl with flower parts: x 601-743, y 753-1138. Head and dress top are ONE fused drawing on the sheet.',
 parts=dict({
  'head':dict(kind='head',clip=True,box=(629,749,716,846),poly=[(625,745),(720,745),(720,846),(625,846)],parent='body',as_drawn=True,open_end='none (the neck is closed by the collar line, which the head keeps as well)',closed_end='hair, face, collar line',
     note='fused with the dress on the sheet; cut along the collar line and the inner hair strands, which both parts keep'),
  'body':dict(kind='body',clip=True,box=(629,833,716,932),poly=[(653.5,832.5),(693.5,832.5),(693.5,845.5),(720,845.5),(720,935),(625,935),(625,845.5),(653.5,845.5)],parent=None,
     note='shoulder corners are the inner hair strand lines (shared with the head)'),
  'skirt':dict(kind='lower',box=(628,940,717,1030),parent='body',overlap=22),
  },**limbs((704,931,744,1002),(601,931,640,1002),(713,1008,747,1041),(597,1008,631,1041),(676,1047,700,1138),(644,1047,668,1138),leg_parent='skirt')),
 draw_order=['leg_right','leg_left','foot_right','foot_left','skirt','hand_right','hand_left','arm_right','arm_left','body','head'])
C['alien']=dict(name='alien',region=(1098,742,1238,1146),source_note='alien parts: x 1105-1230, y 748-1133 (the sheet column also holds the bear from x 1253). Head and body are ONE fused drawing.',
 parts=dict({
  'head':dict(kind='head',clip=True,box=(1130,744,1207,833),parent='body',as_drawn=True,open='bottom',open_end='bottom (neck runs into the shirt)',closed_end='head outline',note='fused with the body on the sheet; cut at the collar line'),
  'body':dict(kind='body',clip=True,box=(1130,832,1207,936),parent=None),
  },**limbs((1191,939,1233,1014),(1102,938,1145,1014),(1199,1017,1234,1050),(1101,1016,1137,1051),(1174,1045,1197,1133),(1141,1045,1165,1133))),
 draw_order=['leg_right','leg_left','foot_right','foot_left','hand_right','hand_left','arm_right','arm_left','head','body'])
C['bear']=dict(name='bear',region=(1244,742,1392,1146),source_note='bear parts: x 1253-1384, y 748-1130. Head and body are ONE fused drawing.',
 parts=dict({
  'head':dict(kind='head',clip=True,box=(1272,744,1362,830),parent='body',as_drawn=True,note='fused with the body on the sheet; cut between the chin line and the collar'),
  'body':dict(kind='body',clip=True,box=(1272,831,1362,921),parent=None),
  },**limbs((1345,925,1387,995),(1251,924,1292,995),(1352,996,1388,1030),(1249,996,1286,1031),(1324,1034,1355,1130),(1285,1034,1316,1130))),
 not_character=[(1239,1050,1244,1150)],
 draw_order=STD)
C['cowboy']=dict(name='cowboy',region=(940,738,1084,1146),source_note='cowboy parts: x 948-1075, y 745-1134. Hat, head and poncho are ONE fused drawing.',
 parts=dict({
  'hat':dict(kind='hat',clip=True,box=(956,741,1065,789),parent='head',open_end='none',closed_end='all round'),
  'head':dict(kind='head',clip=True,box=(956,790,1065,827),parent='body',as_drawn=True,open='both',open_end='top (under the hat brim) and bottom (jaw runs into the bandana)',closed_end='sides only',note='fused on the sheet; cut under the brim and above the bandana'),
  'body':dict(kind='body',clip=True,box=(956,828,1065,922),parent=None,close=5,seals=[((1037,852),(1041,870))],note='a 1 px break in the bandana top line is bridged for the fill; the right shoulder line is too faint on the sheet for 18 px (y 852-870) and is closed with a straight paper edge'),
  'belt':dict(kind='belt',box=(977,976,1048,1004),parent='body',open='sides',open_end='left and right strap ends',closed_end='top and bottom lines, buckle'),
  },**limbs((1036,927,1078,1004),(944,926,987,1004),(1044,1006,1079,1039),(944,1005,978,1038),(1018,1037,1045,1134),(980,1037,1009,1134),hand_master='left',hand=dict(open='top',open_end='top (wrist)',closed_end='fingers'),arm=dict(open='top',open_end='top (shoulder: the two side lines do not meet)',closed_end='bottom (wrist end)'))),
 draw_order=['leg_right','leg_left','foot_right','foot_left','hand_right','hand_left','arm_right','arm_left','head','body','belt','hat'])
C['mushroom']=dict(name='mushroom',region=(1406,750,1546,1125),source_note='mushroom parts: x 1415-1536, y 761-1115. Cap and stem are ONE fused drawing.',
 parts=dict({
  'head':dict(kind='head',clip=True,box=(1417,757,1525,819),parent='body',as_drawn=True,open_end='none',closed_end='all round (cap)',note='the cap; fused with the stem on the sheet, cut under the cap line'),
  'body':dict(kind='body',clip=True,box=(1417,820,1525,904),parent=None,open='top',open_end='top (stem goes up under the cap)',closed_end='bottom and sides'),
  'leg_right':dict(kind='leg',box=(1478,1024,1505,1097),parent='body'),
  'leg_left':dict(kind='leg',box=(1448,1024,1476,1097),parent='body',mirror_of='leg_right'),
  'foot_right':dict(kind='foot',box=(1477,1098,1516,1119),parent='leg_right',open='top',open_end='top (gap where the leg enters)',closed_end='sole and sides'),
  'foot_left':dict(kind='foot',box=(1439,1098,1476,1119),parent='leg_left',mirror_of='foot_right'),
  },**limbs((1495,920,1536,993),(1414,920,1455,993),(1504,1000,1540,1034),(1411,1000,1447,1034),None,None,split=False)),
 draw_order=STD)

C['robot']=dict(name='robot',region=(1120,340,1284,656),source_note='robot parts: x 1128-1275, y 347-648. Antenna, head, neck and body are ONE connected drawing.',
 parts=dict({
  'antenna':dict(kind='hat',clip=True,box=(1180,343,1220,376),parent='head',open='bottom',open_end='bottom (base sits on the head top line)',closed_end='ball'),
  'head':dict(kind='head',clip=True,box=(1161,377,1240,440),parent='body',as_drawn=True,nudge=(0,5),open='bottom',open_end='bottom (two neck lines, no bottom line)',closed_end='head box',
     note='neck stubs belong to the head; at rest the head is 5 px lower than drawn so the neck goes behind the body top line'),
  'body':dict(kind='body',clip=True,box=(1161,443,1240,530),parent=None),
  'leg_right':dict(kind='leg',box=(1209,542,1239,625),parent='body'),
  'leg_left':dict(kind='leg',box=(1167,543,1195,625),parent='body',mirror_of='leg_right'),
  'foot_right':dict(kind='foot',box=(1203,622,1250,652),parent='leg_right',open='top',open_end='top (gap in the top line where the leg enters)',closed_end='sole and sides'),
  'foot_left':dict(kind='foot',box=(1155,622,1202,652),parent='leg_left',mirror_of='foot_right'),
  },**limbs((1238,450,1276,526),(1126,450,1164,526),(1241,526,1279,559),(1124,526,1161,559),None,None,split=False,hand=dict(line_only=True,open_end='bottom (claw gap)',closed_end='none: the claw is a single C-shaped line, there is no inside to fill'))),
 draw_order=['leg_right','leg_left','foot_right','foot_left','hand_right','hand_left','arm_right','arm_left','head','body','antenna'])
C['ghost']=dict(name='ghost',region=(966,60,1084,300),one_piece=True,source_note='ghost: ONE PIECE. body is cut from the assembled drawing in the top row (x 976-1073, y 88-282). The parts row (x 976-1069, y 368-611) only holds three open fragments, kept as spares.',
 parts={
  'body':dict(kind='body',box=(972,84,1077,286),parent=None,seals=[((993,259),(998,269))],open_end='none',closed_end='all round, except a 10 px break in the hem at the lower left, bridged with a straight paper edge',note='whole ghost, from the assembled drawing'),
  'frag_dome':dict(kind='other',box=(980,364,1060,435),parent=None,spare=True,open='bottom',open_end='bottom',closed_end='dome'),
  'frag_wave':dict(kind='other',box=(988,450,1056,482),parent=None,spare=True,line_only=True,open_end='a single wavy line, nothing to fill',closed_end='none'),
  'frag_skirt':dict(kind='other',box=(972,490,1073,615),parent=None,spare=True,seals=[((991,496),(1053,496)),((991,588),(997,598))],open_end='top (closed straight between the two side line tops); the hem also has a 10 px break at the lower left, bridged the same way',closed_end='hem'),
 },
 draw_order=['body','frag_dome','frag_wave','frag_skirt'])
C['duck']=dict(name='duck',region=(56,752,206,1140),source_note='duck parts: x 63-198, y 762-1132',
 parts=dict({
  'head':dict(kind='head',box=(82,758,170,883),parent='body',nudge=(0,24),note='head, neck and chest bell are one closed drawing. Rest overlap over the body neck is 34 px: a judgement (the bell is wider than the body neck), adjust if it reads wrong'),
  'body':dict(kind='body',box=(95,888,168,1016),parent=None,open='top',open_end='top (two neck lines, no top line)',closed_end='belly'),
  'leg_right':dict(kind='leg',box=(137,1030,164,1113),parent='body',note='upper and lower leg are one drawing with a knee line at about y 1077; not split'),
  'leg_left':dict(kind='leg',box=(101,1030,128,1113),parent='body',mirror_of='leg_right'),
  'foot_left':dict(kind='foot',box=(87,1110,131,1136),parent='leg_left',open='any3',open_end='top right (gap where the leg enters)',closed_end='toe end and sole'),
  'foot_right':dict(kind='foot',box=(135,1110,178,1136),parent='leg_right',mirror_of='foot_left'),
  },**limbs((163,916,201,979),(60,917,99,979),(167,994,202,1028),(59,994,94,1029),None,None,split=False,hand_master='left',arm=dict(shoulder=44))),
 draw_order=STD)
C['astronaut']=dict(name='astronaut',region=(222,738,404,1142),source_note='astronaut parts: x 230-396, y 745-1137. The top drawing (y 745-916) is an ASSEMBLED helmet + torso + arms + hands in one piece.',
 parts=dict({
  'head':dict(kind='head',clip=True,box=(256,741,370,825),parent='body',note='helmet, cut from the assembled upper body just above the collar ring'),
  'body':dict(kind='body',box=(276,929,351,1008),parent=None,note='the separate torso box on the parts row; its chest panel is a rougher redraw than the one on the assembled drawing'),
  'body_alt_fused':dict(kind='other',clip=True,box=(256,826,370,920),parent=None,spare=True,close=3,note='the clean torso, but drawn with both arms and hands attached (not separable): spare / reference only'),
  },**limbs((355,928,396,1005),(228,928,271,1005),(362,1007,400,1041),(226,1006,263,1041),(318,1036,361,1137),(267,1036,310,1137),master='left',leg=dict(note='upper and lower leg are one drawing with a knee notch; not split'))),
 draw_order=STD+['body_alt_fused'])
C['skeleton']=dict(name='skeleton',region=(768,740,926,1138),source_note='skeleton parts: x 775-918, y 747-1132',
 parts={
  'head':dict(kind='head',box=(814,743,879,833),parent='body'),
  'body':dict(kind='body',box=(802,828,891,910),parent=None,open='any3',note='ribcage'),
  'pelvis':dict(kind='lower',box=(810,909,883,958),parent='body',overlap=4),
  'arm_right':dict(kind='arm',box=(883,928,922,997),parent='body',shoulder=10,open_end='none',closed_end='both ends (one bone)'),
  'arm_left':dict(kind='arm',box=(771,928,809,997),parent='body',mirror_of='arm_right'),
  'hand_right':dict(kind='hand',box=(887,998,922,1033),parent='arm_right'),
  'hand_left':dict(kind='hand',box=(771,999,807,1033),parent='arm_left',mirror_of='hand_right'),
  'leg_upper_right':dict(kind='leg',box=(851,1010,879,1066),parent='pelvis'),
  'leg_upper_left':dict(kind='leg',box=(816,1011,844,1066),parent='pelvis',mirror_of='leg_upper_right'),
  'leg_lower_right':dict(kind='seg',box=(852,1066,878,1112),parent='leg_upper_right'),
  'leg_lower_left':dict(kind='seg',box=(817,1066,843,1112),parent='leg_upper_left',mirror_of='leg_lower_right'),
  'foot_right':dict(kind='foot',box=(848,1112,888,1136),parent='leg_lower_right'),
  'foot_left':dict(kind='foot',box=(807,1112,847,1136),parent='leg_lower_left',mirror_of='foot_right'),
 },
 draw_order=['leg_upper_right','leg_upper_left','leg_lower_right','leg_lower_left','foot_right','foot_left','pelvis','body','hand_right','hand_left','arm_right','arm_left','head'],
 notes=['arm bones are closed at both ends, so they draw over the ribcage (otherwise the ribcage paper hides them)'])
if __name__=='__main__':
    import lib
    for n in (sys.argv[1:] or list(C)): lib.build(C[n])
