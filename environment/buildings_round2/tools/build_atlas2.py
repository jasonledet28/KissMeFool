import numpy as np, json, io
from PIL import Image
from scipy import ndimage
R='/tmp/map/agent_art_buildings/round2/'; W1='/tmp/map/agent_art_buildings/work/'
P=json.load(open(R+'work/pieces.json')); T1=json.load(open(W1+'tiles.json'))
G=8; AW=2048
def bleed(rgba):
    a=rgba[...,3]>0; idx=ndimage.distance_transform_edt(~a,return_distances=False,return_indices=True)
    return np.dstack([rgba[...,:3][idx[0],idx[1]],rgba[...,3]])
items={}
for n in P: items[n]=np.asarray(Image.open(R+'work/pieces/'+n+'.png').convert('RGBA'))
for n in ('fdny','factory','h2'): items[n]=np.asarray(Image.open(W1+'tiles/'+n+'.png').convert('RGBA'))
order=['ch_front','sch_front','h2','fdny','factory','sch_rear','sch_side','ch_side','ch_clere']; pos={}; free=[(0,0,AW,2048)]
def place(n):
    h,w=items[n].shape[:2]; h+=2*G; w+=2*G
    for i,(fx,fy,fw,fh) in enumerate(free):
        if w<=fw and h<=fh:
            pos[n]=(fx,fy); free.pop(i); free.insert(i,(fx+w,fy,fw-w,h)); free.insert(i+1,(fx,fy+h,fw,fh-h)); return
    raise SystemExit('no room for '+n)
for n in order: place(n)
AH=2048
A=np.zeros((AH,AW,4),np.uint8)
for n in order:
    px,py=pos[n]; h,w=items[n].shape[:2]; A[py+G:py+G+h,px+G:px+G+w]=items[n]
A=bleed(A); img=Image.fromarray(A,'RGBA'); img.save(R+'work/r2_atlas.png')
man={'AW':AW,'AH':AH,'t':{}}
for n in order:
    px,py=pos[n]; h,w=items[n].shape[:2]; e={'r':[px+G,py+G,w,h]}
    if n in P: e.update({k:v for k,v in P[n].items() if k not in('w','h')})
    else:
        a=items[n][...,3]; cx=T1[n]['cx']; cols=[c for c in range(int(cx-112),int(cx+112)) if 0<=c<w]
        tops=np.array([h-int(np.argmax(a[:,c]>0)) for c in cols]); e.update(cx=cx,wall=int(np.percentile(tops,30)),low=int(tops.min()))
    man['t'][n]=e; print(n,e)
json.dump(man,open(R+'assets/r2_man.json','w'),separators=(',',':'))
b=io.BytesIO(); img.save(b,'WEBP',quality=93,method=6,exact=True); open(R+'assets/r2_atlas.webp','wb').write(b.getvalue()); print('webp',len(b.getvalue()))
# roof colour: the slate of his mansard roof (brownstone sheet tile 8), median of its non-ink pixels
t=np.asarray(Image.open(W1+'tiles/b08.png').convert('RGB')).astype(int); reg=t[:160].reshape(-1,3); reg=reg[(reg[:,2]>reg[:,0]+8)&(reg.mean(1)>80)]; print('slate',np.median(reg,0))
