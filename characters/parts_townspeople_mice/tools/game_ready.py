#!/usr/bin/env python3
"""Flatten every rig to the agent_parts2 json format, one json per view, under game_ready/<castkey>_<name>/ (PNGs copied, nothing re-cut)."""
import json, glob, os, shutil
import numpy as np
from PIL import Image
R='/tmp/map/agent_parts3/'; OUT=R+'game_ready/'
if os.path.isdir(OUT): shutil.rmtree(OUT)
index=[]
def emit(key,name,game,view,D,P,order,src,anim,notes):
    od=OUT+'%02d_%s/'%(key,name); os.makedirs(od+'parts',exist_ok=True); parts={}; bx=[]
    order=[n for n in order if not P[n].get('optional_spare')]
    for z,n in enumerate(order):
        p=P[n]; fn='parts/%s_%s.png'%(view,n); shutil.copy(D+p['file'],od+fn); im=Image.open(od+fn).convert('RGBA')
        b=p['sheet_box']; r=p['rest_offset_from_sheet']
        parts[n]=dict(file=fn,kind=p['kind'],sheet_box=dict(x=b['x'],y=b['y'],w=im.width,h=im.height),size=[im.width,im.height],parent=p['parent'],z=z,
            joint_local=dict(x=round(p['joint_local']['x']*2)/2,y=round(p['joint_local']['y']*2)/2),   # halves are exact in floating point, so the builder's attach chain reproduces the rest pose exactly
rest_offset_from_sheet=dict(dx=r['dx'],dy=r['dy']),optional_spare=False,flip_x=bool(p.get('flip_x')),mirror_of=p.get('mirror_of'))
        for k in ('shared_from','fused','note','derived'):
            if p.get(k): parts[n][k]=p[k]
        bx.append((im,b['x']+r['dx'],b['y']+r['dy']))
    x0=min(x for _,x,y in bx); y0=min(y for _,x,y in bx); x1=max(x+i.width for i,x,y in bx); y1=max(y+i.height for i,x,y in bx)
    c=Image.new('RGBA',(int(x1-x0)+8,int(y1-y0)+8),(214,226,200,255)); rows=[]
    for im,x,y in bx:
        c.alpha_composite(im,(int(round(x-x0))+4,int(round(y-y0))+4)); a=np.array(im)[...,3]; rr=np.where(a.max(1)>127)[0]; rows+= [y+rr.min(),y+rr.max()+1]
    c=c.convert('RGB'); c.resize((c.width*6,c.height*6),Image.NEAREST).save(od+'pose_%s.png'%view)
    doc=dict(character=name,cast_key=key,game_name=game,view=view,standing_height_px=float(max(rows)-min(rows)),source=src,anim=anim,one_piece=anim['one_piece'],
        conventions=dict(rest_pose='every part sits at sheet_box + rest_offset_from_sheet',joint_local='pivot in part-local pixels, origin = top-left of the part PNG',z='draw order, 0 = back',scale='scale the rig by game_height / standing_height_px; pixels are native and untouched'),
        draw_order=order,notes=notes,parts=parts)
    json.dump(doc,open(od+'%s_%s_parts.json'%(name,view),'w'),indent=1)
    index.append(dict(cast_key=key,name=name,game_name=game,view=view,json='%02d_%s/%s_%s_parts.json'%(key,name,name,view),pose='%02d_%s/pose_%s.png'%(key,name,view),parts=len(order),standing_height_px=doc['standing_height_px'],anim=anim))
for f in sorted(glob.glob(R+'people/*/*_parts.json')):
    if 'before' in f: continue
    J=json.load(open(f)); D=f.rsplit('/',1)[0]+'/'
    emit(J['key'],J['character'],J['game_name'],'front',D,J['parts'],J['draw_order'],J['source']['sheet'],dict(walk='leg_lift',arms='swing',tail='tail' in J['parts'],one_piece=False),J.get('notes',[])+J.get('defects',[]))
for f in sorted(glob.glob(R+'mice/*/*_parts.json')):
    J=json.load(open(f)); D=f.rsplit('/',1)[0]+'/'
    for v,V in J['views'].items():
        P=V['parts']; one=J.get('status')=='one piece'; legs='leg_left' in P
        emit(J['key'],J['character'],J['game_name'],v,D,P,V['draw_order'],J['source']['sheet'],dict(walk='leg_lift' if legs else 'none',arms='fixed',tail='tail' in P,one_piece=one),J.get('defects',[]))
json.dump(index,open(OUT+'index.json','w'),indent=1); print(len(index),'rigs/views in',len({(i['cast_key']) for i in index}),'characters')
