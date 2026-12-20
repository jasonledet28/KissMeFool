import numpy as np, json
from PIL import Image
S=55; FW=4.3; W=round(FW*S)
CROWN_TOP={1:7.30,2:7.25,3:7.65,4:7.65,5:7.05,6:7.25,7:7.75,8:7.45,9:6.50,10:7.25,11:6.85,12:7.20,13:7.60,14:7.50,15:7.60,16:6.85,17:7.25}
ORDER=['fill_l','fill_s','fill_r','upper','ivy','door','stoop','plant_l','svc','plant_r','crown']
def load(atlas='bs_atlas.png',mask='bs_mask.png',man='bs_man.json'):
    return np.asarray(Image.open(atlas).convert('RGBA')).astype(int), np.asarray(Image.open(mask).convert('RGB')).astype(int), json.load(open(man))
def jsround(v): return int(np.floor(v+0.5))
def compose(A,M,J,parts,wall,door,top):
    BH=jsround(top*S); out=np.zeros((BH,W,4),np.uint8)
    Wc=np.array(J[wall]); Dc=np.array(J['DOORS'][door])
    parts=sorted(parts,key=lambda p:ORDER.index(p[0]))
    for kind,tid in parts:
        p=J['parts']['t%02d_%s'%(tid,kind)]
        dx0=jsround((p['u0']+FW/2)*S); dy0=jsround((top-p['y1'])*S)
        a=A[p['ay']:p['ay']+p['h'],p['ax']:p['ax']+p['w']]; m=M[p['ay']:p['ay']+p['h'],p['ax']:p['ax']+p['w']]
        for y in range(p['h']):
            dy=dy0+y
            if dy<0 or dy>=BH: continue
            x0=max(0,-dx0); x1=min(p['w'],W-dx0)
            if x1<=x0: continue
            src=a[y,x0:x1]; mm=m[y,x0:x1]; op=src[:,3]>0
            rgb=src[:,:3].copy()
            wm=mm[:,0]>0; rgb[wm]=np.clip(Wc+src[wm,:3]-np.array(p['wsrc']),0,255)
            if p['dsrc']:
                dm=(mm[:,1]>0)&~wm; rgb[dm]=np.clip(Dc+src[dm,:3]-np.array(p['dsrc']),0,255)
            row=out[dy,dx0+x0:dx0+x1]; row[op,:3]=rgb[op]; row[op,3]=255
    return out
def spec(up,crown,sur,pl,pr,sv):
    l=[('fill_l',1),('fill_s',1),('fill_r',2),('upper',up),('door',sur),('stoop',1)]
    if up==5 and crown==5: l.append(('ivy',5))
    if pl: l.append(('plant_l',1))
    if sv: l.append(('svc',1))
    if pr: l.append(('plant_r',2))
    l.append(('crown',crown)); return l
if __name__=='__main__':
    A,M,J=load()
    cases=[(1,1,1,0,0,0,'W_RED'),(2,2,2,1,1,1,'W_CREAM'),(4,4,15,0,1,0,'W_RED'),(5,5,7,0,0,1,'W_CREAM'),(5,3,1,1,0,0,'W_RED'),(6,13,2,0,0,0,'W_CREAM'),(9,9,1,0,0,0,'W_CREAM'),(9,12,15,1,1,1,'W_RED')]
    sheet=Image.new('RGB',(len(cases)*250,440),(255,0,255))
    for i,(up,cr,su,pl,pr,sv,wall) in enumerate(cases):
        o=compose(A,M,J,spec(up,cr,su,pl,pr,sv),wall,'DOOR_BROWN',CROWN_TOP[cr])
        im=Image.fromarray(o,'RGBA'); sheet.paste(im,(i*250,440-im.height),im)
    sheet.save('compose_before.png')
