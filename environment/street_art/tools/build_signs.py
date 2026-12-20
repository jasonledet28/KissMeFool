"""Tint the sign cards (ENV_SIGN) and the basketball hoop cards (BB_CARDS) already in the template: same pixels, same size, flat colour
multiplied over the enclosed paper-white areas only. Lamp interiors and the person/hand shapes of s01-s03 are left exactly as they are."""
import sys, os, json, io, base64
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from extract_signs import load, img, inside_of
from cutlib import regions, tint, debug_sheet
from palette import PAL as P
OUT=sys.argv[1]; D=load()
S=P['SLATE']
SPEC=dict(
 s01=dict(d=S,o={2:P['DEEP'],3:None,4:None}),
 s02=dict(d=S,o={5:P['DEEP'],6:None,7:None}),
 s03=dict(d=S,o={5:P['DEEP'],9:P['DEEP'],4:None,12:None},white=[(68,65,141,260)]),
 s04=dict(d=S,o={1:P['RUST'],2:P['RUST'],3:P['RUST']}),
 s05=dict(d=S,o={'band':P['RUST'],'inner':None,3:None}),
 s07=dict(d=P['RUST'],o={5:None,7:S,8:S}),
 s08=dict(d=None,o={11:S,12:S}),
 s10=dict(d=None,o={8:S,9:S}),
 s11=dict(d=None,o={1:P['SAGE'],6:S,12:S,13:S}),
 s09=dict(d=S,o={2:P['OLIVE'],4:P['OLIVE']}),
)
BB=dict(front=dict(d=None,o={5:P['RUST'],'base':S,'pole':S}), back=dict(d=None,o={9:S,23:S}),
        side=dict(d=None,o={4:P['RUST'],5:P['RUST'],22:S,6:S,2:S,3:S,7:S,30:S}), ball=dict(d=P['RUST']))
def enc(a):
    b=io.BytesIO(); Image.fromarray(a,'RGBA').save(b,'WEBP',lossless=True,quality=100,method=6,exact=True); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
res={'sign':{},'bb':{}}; dbgA=[]; dbgB=[]
for k,sp in SPEC.items():
    r=img(D['sign'][k]['uri']).copy(); ins=inside_of(r); lab,regs=regions(ins,20); o=dict(sp['o'])
    if k=='s05':   # the border band is the region that reaches furthest up-left; the inner triangle stays white, as the real sign
        t1=np.where(lab==1)[0].min(); t2=np.where(lab==2)[0].min(); band=1 if t1<t2 else 2
        o[band]=o.pop('band'); o[3-band]=o.pop('inner')
    for kk,sz,x,y in regs:
        for (a,b,c,e) in sp.get('white',[]):
            if a<=x<=c and b<=y<=e: o[kk]=None
    small=set(np.unique(lab))-{0}-{kk for kk,_,_,_ in regs}
    for kk in small: o.setdefault(int(kk),None)          # specks under 20 px are never tinted
    t=tint(r,ins,lab,o,sp['d']); assert t.shape==r.shape and (t[...,3]==r[...,3]).all()
    res['sign'][k]=dict(old=D['sign'][k]['uri'],new=enc(t)); dbgB.append((k,r,[])); dbgA.append((k,t,[]))
for k,sp in BB.items():
    r=img(D['bb'][k]).copy(); o=dict(sp.get('o',{}))
    if k=='front':   # the cut left the pole see-through between its two ink lines (the net above it is open): closed with the sheet's paper colour
        for y in range(405,700):
            xs=np.where(r[y,150:310,3]>128)[0]+150; gaps=np.where(np.diff(xs)>20)[0]
            if len(gaps)==1 and xs.max()-xs.min()<80: r[y,xs[gaps[0]]+1:xs[gaps[0]+1]]=(253,249,243,255)
    ins=inside_of(r); lab,regs=regions(ins,40)
    if 'pole' in o:
        c=o.pop('pole'); pk=lab[550,228]; assert pk>0; o[int(pk)]=c
        c=o.pop('base'); pk=lab[722,228]; assert pk>0; o[int(pk)]=c
    small=set(np.unique(lab))-{0}-{kk for kk,_,_,_ in regs}
    for kk in small: o.setdefault(int(kk),None)
    t=tint(r,ins,lab,o,sp.get('d'))
    res['bb'][k]=dict(old=D['bb'][k],new=enc(t)); dbgB.append((k,np.asarray(Image.fromarray(r).resize((r.shape[1]//2,r.shape[0]//2))),[])); dbgA.append((k,np.asarray(Image.fromarray(t).resize((t.shape[1]//2,t.shape[0]//2),Image.LANCZOS)),[]))
json.dump(res,open(OUT+'/signs_tinted.json','w'))
debug_sheet(dbgA,OUT+'/signs_colour.png',1); debug_sheet(dbgB,OUT+'/signs_plain.png',1)
print(sum(len(v['old']) for g in res.values() for v in g.values()),'->',sum(len(v['new']) for g in res.values() for v in g.values()))
