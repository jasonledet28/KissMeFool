#!/usr/bin/env python3
"""Share one drawing across each look-alike group of plain hands, arms, legs and feet. Striped parts and one-offs stay unique."""
import json, os, shutil, numpy as np
from PIL import Image, ImageOps
R='/tmp/map/agent_parts2/'
G={'arm':[['girl_with_flower','bear','cat','curly_girl','dog','hoodie_kid','man_with_hat','mushroom','princess','star_head','striped_kid'],['alien','cowboy']],
   'leg':[['alien','dog','man_with_hat','mushroom','princess'],['cat','curly_girl']],
   'hand':[['alien','astronaut','bear','cat','cowboy','curly_girl','dog','duck','hoodie_kid','man_with_hat','mushroom','princess','star_head','striped_kid','girl_with_flower']],
   'foot':[['alien','girl_with_flower','man_with_hat','star_head','striped_kid'],['dog','duck','hoodie_kid','mushroom'],['cat','curly_girl','princess']]}
FORCE={'hand':'man_with_hat','leg':'man_with_hat'}
def J(c): return json.load(open(R+'%s/%s_parts.json'%(c,c)))
for c in sorted({x for k in G for g in G[k] for x in g}):
    if not os.path.exists(R+c+'/before_share'):
        os.makedirs(R+c+'/before_share'); shutil.copytree(R+c+'/parts',R+c+'/before_share/parts'); shutil.copy(R+'%s/%s_parts.json'%(c,c),R+c+'/before_share/')
def rightnorm(c,k):
    j=json.load(open(R+c+'/before_share/%s_parts.json'%c)); P=j['parts']
    n=k+'_right' if not P[k+'_right'].get('mirror_of') else k+'_left'
    im=Image.open(R+c+'/before_share/'+P[n]['file']).convert('RGBA')
    return ImageOps.mirror(im) if n.endswith('left') else im
def ink(im):
    a=np.array(im)[...,3]>60; ys,xs=np.nonzero(a); return a,ys,xs
def top_c(im,rows=4):
    a,ys,xs=ink(im); m=ys<=ys.min()+rows; return (xs[m].min()+xs[m].max())/2, ys.min()
def bot_c(im,rows=6):
    a,ys,xs=ink(im); m=ys>=ys.max()-rows; return (xs[m].min()+xs[m].max())/2, ys.max()
masters={}
for k,groups in G.items():
    for g in groups:
        ims={c:rightnorm(c,k) for c in g}
        m=FORCE.get(k) if FORCE.get(k) in g else sorted(g,key=lambda c:ims[c].height)[len(g)//2]
        masters[(k,tuple(g))]=(m,ims[m]); print('%-5s master %-16s for %s'%(k,m,[c for c in g if c!=m]))
member={}
for (k,g),(m,im) in masters.items():
    for c in g: member[(c,k)]=(m,im)
OVH,OVF=8,4
for c in sorted({c for (c,k) in member}):
    f=R+'%s/%s_parts.json'%(c,c); j=J(c); P=j['parts']
    def rest(n): return P[n]['sheet_box']['x']+P[n]['rest_offset_from_sheet']['dx'], P[n]['sheet_box']['y']+P[n]['rest_offset_from_sheet']['dy']
    def cur(n): return Image.open(R+c+'/'+P[n]['file']).convert('RGBA')
    def setpart(n,im,x,y,k,m):
        im.save(R+c+'/parts/%s.png'%n); p=P[n]; p['file']='parts/%s.png'%n; p['size']=list(im.size)
        p['sheet_box']={'x':int(round(x)),'y':int(round(y)),'w':im.width,'h':im.height}; p['rest_offset_from_sheet']={'dx':0.0,'dy':0.0}
        tc=top_c(im); p['joint_local']={'x':float(tc[0]),'y':float(tc[1]+3)}
        p['mirror_of']=None if n.endswith('right') else k+'_right'; p['flip_x']=n.endswith('left'); p['shared_from']=m
    for s in ('right','left'):
        for up,dn,ov in (('arm','hand',OVH),('leg','foot',OVF)):
            un=up+'_'+s; dnn=dn+'_'+s
            if un not in P: continue
            if up=='leg' and 'lower_leg_'+s in P: un='lower_leg_'+s
            if (c,up) in member:                                   # swap the arm or leg, keeping its top end where it was
                m,im=member[(c,up)]; im=im if s=='right' else ImageOps.mirror(im)
                ox,oy=rest(un); otc=top_c(cur(un)); ntc=top_c(im)
                setpart(un,im,ox+otc[0]-ntc[0],oy+otc[1]-ntc[1],up,m)
            if dnn in P and ((c,dn) in member or (c,up) in member):  # hang the hand or foot from the end of the (possibly new) arm or leg
                ux,uy=rest(un); ub=bot_c(cur(un))
                if (c,dn) in member:
                    m,im=member[(c,dn)]; im=im if s=='right' else ImageOps.mirror(im)
                else: m,im=None,cur(dnn)
                a,ys,xs=ink(im); cx=(xs.min()+xs.max())/2 if dn=='foot' else top_c(im)[0]
                if dn=='foot':                                     # feet keep their old sideways offset from the leg (toes point out)
                    ox,oy=rest(dnn); oa,oys,oxs=ink(cur(dnn)); oldoff=(ox+(oxs.min()+oxs.max())/2)-(ux+ub[0]) if (c,up) not in member else 0
                    j2=json.load(open(R+c+'/before_share/%s_parts.json'%c))['parts']
                    def r0(n): return j2[n]['sheet_box']['x']+j2[n]['rest_offset_from_sheet']['dx']
                    ol=Image.open(R+c+'/before_share/'+j2[un]['file']).convert('RGBA'); of=Image.open(R+c+'/before_share/'+j2[dnn]['file']).convert('RGBA')
                    oldoff=(r0(dnn)+(ink(of)[2].min()+ink(of)[2].max())/2)-(r0(un)+bot_c(ol)[0])
                    x=ux+ub[0]+oldoff-cx
                else: x=ux+ub[0]-cx
                y=uy+ub[1]-ov-ys.min()
                if m: setpart(dnn,im,x,y,dn,m)
                else: P[dnn]['rest_offset_from_sheet']={'dx':float(round(x)-P[dnn]['sheet_box']['x']),'dy':float(round(y)-P[dnn]['sheet_box']['y'])}
    j.setdefault('conventions',{})['shared_parts']='Plain hands, arms, legs and feet use one drawing per look-alike group (see shared_from). Striped parts stay unique.'
    json.dump(j,open(f,'w'),indent=1)
print('done')
