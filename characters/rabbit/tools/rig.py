import json, numpy as np
from PIL import Image
OUT='/tmp/map/agent_rabbit_parts/'
d=json.load(open(OUT+'tools/_cut.json')); R=d['res']
A=np.array(Image.open('/tmp/map/rig/sheet_original.png').convert('L')).astype(float)
def ink_pts(n,y0=None,y1=None):
    b=R[n]['box']; sub=A[b['y']:b['y']+b['h'],b['x']:b['x']+b['w']]<200
    ys,xs=np.where(sub); 
    sel=np.ones(len(ys),bool)
    if y0 is not None: sel&=ys+b['y']>=y0
    if y1 is not None: sel&=ys+b['y']<=y1
    return xs[sel]+b['x'], ys[sel]+b['y']
def cx(n,y0,y1): xs,_=ink_pts(n,y0,y1); return (xs.min()+xs.max())/2
ib=lambda n:R[n]['ink_bbox']
# pivots in SHEET coordinates (where the joint sits in the sheet drawing) -- judgement from drawing geometry
piv={}
h=ib('head'); piv['head']=((h['x0']+h['x1'])/2, 446.0)               # neck: centre of face, at chin/mouth line
b=ib('body'); piv['body']=((b['x0']+b['x1'])/2, 556.0)               # root: hip centre
for s in ('left','right'):
    n='arm_'+s; a=ib(n)
    top=a['y0']+4; piv[n]=(cx(n,a['y0'],a['y0']+8), top)             # shoulder: centre of rounded top cap
    n='hand_'+s; hh=ib(n); piv[n]=(cx(n,hh['y0'],hh['y0']+6), hh['y0']+3)   # wrist: top of hand
    n='leg_'+s; l=ib(n); piv[n]=(cx(n,l['y0'],l['y0']+4), l['y0']+2)  # hip: top of tube
    n='foot_'+s; f=ib(n); lg=ib('leg_'+s); piv[n]=(cx('leg_'+s,lg['y1']-6,lg['y1']), f['y0']+1)  # ankle: under leg bottom
piv['ear_spare_a']=((ib('ear_spare_a')['x0']+ib('ear_spare_a')['x1'])/2, ib('ear_spare_a')['y1']-3)
piv['ear_spare_b']=((ib('ear_spare_b')['x0']+ib('ear_spare_b')['x1'])/2, ib('ear_spare_b')['y1']-3)
# rest-pose targets (sheet coords, body frame at its sheet position) -- ESTIMATES to close the gaps of the disassembled layout
bcx=piv['body'][0]
tgt={'head':(bcx,464.0),
     'arm_left':(126.0,480.0),'arm_right':(2*bcx-126.0,480.0),
     'leg_left':(piv['leg_left'][0],554.0),'leg_right':(piv['leg_right'][0],554.0)}
# hands: wrist onto bottom-cap centre of the arm (arm bottom end), feet: unchanged relative to leg (already seamless)
for s in ('left','right'):
    n='arm_'+s; a=ib(n)
    # arm bottom end centre in sheet coords, expressed relative to arm pivot below
    bx=cx(n,a['y1']-6,a['y1']); by=a['y1']-3
    tgt['hand_'+s]=('arm_rel',bx,by)
res={}
order=['leg_right','leg_left','foot_right','foot_left','arm_right','arm_left','body','hand_right','hand_left','head','ear_spare_a','ear_spare_b']
rest_pos={}  # absolute rest position of each part's pivot in sheet-frame
def rest(n):
    if n in rest_pos: return rest_pos[n]
    p=R[n]['parent']
    if n=='body': r=piv['body']
    elif n.startswith('foot'):
        pp=rest(p); r=(pp[0]+(piv[n][0]-piv[p][0]), pp[1]+(piv[n][1]-piv[p][1]))   # same offset from leg pivot as on sheet
    elif n.startswith('hand'):
        pp=rest(p); t=tgt[n]; r=(pp[0]+(t[1]-piv[p][0]), pp[1]+(t[2]-piv[p][1]))
    elif n.startswith('ear'):
        r=piv[n]  # spare ears stay where drawn (no attachment point drawn)
    else: r=tgt[n]
    rest_pos[n]=r; return r
for z,n in enumerate(order):
    b=R[n]['box']; pv=piv[n]; rp=rest(n)
    res[n]=dict(file='parts/%s.png'%n, file_ink='parts_ink/%s.png'%n,
      sheet_box=b, ink_bbox=R[n]['ink_bbox'], size=[b['w'],b['h']],
      parent=R[n]['parent'], z=z,
      joint_local=dict(x=round(pv[0]-b['x'],1),y=round(pv[1]-b['y'],1)),
      joint_sheet=dict(x=round(pv[0],1),y=round(pv[1],1)),
      rest_joint_sheet=dict(x=round(rp[0],1),y=round(rp[1],1)),
      rest_offset_from_sheet=dict(dx=round(rp[0]-pv[0],1),dy=round(rp[1]-pv[1],1)),
      optional_spare=n.startswith('ear_spare'))
# attach point expressed in parent-local pixels (rest pose, parent unrotated)
for n,v in res.items():
    p=v['parent']
    if p:
        pb=res[p]['sheet_box']; rp=v['rest_joint_sheet']; pr=res[p]['rest_joint_sheet']; ps=res[p]['joint_sheet']
        # parent unrotated at rest: parent origin (rest) = parent rest pivot - parent joint_local
        ox=pr['x']-res[p]['joint_local']['x']; oy=pr['y']-res[p]['joint_local']['y']
        v['attach_in_parent_local']=dict(x=round(rp['x']-ox,1),y=round(rp['y']-oy,1))
    else: v['attach_in_parent_local']=None
out=dict(character='rabbit',
 source=dict(sheet='/tmp/map/rig/sheet_original.png',size=[1938,1290],note='rabbit parts row: x 75-232, y 344-650; assembled front-view rabbit is above it at y~60-290 (NOT cut; a different drawing)'),
 conventions=dict(left_right='screen-left / screen-right as seen on the sheet',
   joint_local='pivot in part-local pixels, origin = top-left of the part PNG',
   rest_pose='rest_joint_sheet = where the part pivot lands in the sheet frame when assembled, with body left at its sheet position; ESTIMATED to close the gaps in the disassembled layout',
   attach_in_parent_local='rest pivot position in the parent PNG local pixels (parent unrotated)',
   z='draw order, 0 = back',
   transforms='part_origin = parent_origin + attach_in_parent_local - joint_local, then rotate about joint'),
 ink_colour_rgb=[round(x) for x in d['ink']], paper_colour_rgb=[round(x) for x in d['paper']],
 draw_order=order,parts=res)
json.dump(out,open(OUT+'rabbit_parts.json','w'),indent=1)
for n in order: print(n,res[n]['joint_local'],res[n]['rest_offset_from_sheet'],res[n]['attach_in_parent_local'])
