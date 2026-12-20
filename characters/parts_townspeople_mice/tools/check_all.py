#!/usr/bin/env python3
"""Acceptance check for every rig: expected parts present, and every joint connected (pixel overlap between a part and its parent at rest)."""
import json, glob, sys
import numpy as np, cv2
from PIL import Image
R='/tmp/map/agent_parts3/'
def masks(D,V):
    P=V['parts']; ms={}
    for k in V['draw_order']:
        p=P[k]
        if p.get('optional_spare'): continue
        a=np.array(Image.open(D+p['file']).convert('RGBA'))[...,3]>60; b=p['sheet_box']; r=p['rest_offset_from_sheet']
        ms[k]=(a,int(round(b['x']+r['dx'])),int(round(b['y']+r['dy'])))
    return ms
def overlap(ms,a,b):
    A,ax,ay=ms[a]; B,bx,by=ms[b]
    x0=min(ax,bx)-2; y0=min(ay,by)-2; x1=max(ax+A.shape[1],bx+B.shape[1])+2; y1=max(ay+A.shape[0],by+B.shape[0])+2
    ca=np.zeros((y1-y0,x1-x0),np.uint8); cb=np.zeros_like(ca); ca[ay-y0:ay-y0+A.shape[0],ax-x0:ax-x0+A.shape[1]]=A; cb[by-y0:by-y0+B.shape[0],bx-x0:bx-x0+B.shape[1]]=B
    return int(((cv2.dilate(ca,np.ones((3,3),np.uint8))>0)&(cb>0)).sum())
def check(D,V,name,expect,allow=()):
    fails=[]; P=V['parts']; ms=masks(D,V)
    for e in expect:
        if e not in ms and e not in allow: fails.append('missing %s'%e)
    for k in ms:
        p=P[k]['parent']
        if not p or P[k]['kind']=='mark': continue
        o=overlap(ms,k,p)
        if o<(2 if P[k]['kind']=='tail' else 6): fails.append('%s does not connect to %s (overlap %d px)'%(k,p,o))
    return fails
def run():
    out=[]; nf=0
    for f in sorted(glob.glob(R+'people/*/*_parts.json')):
        J=json.load(open(f)); D=f.rsplit('/',1)[0]+'/'
        fl=check(D,J,J['character'],['head','body','arm_left','arm_right','hand_left','hand_right','leg_left','leg_right','foot_left','foot_right'])
        out.append((J['key'],J['character'],'front',fl))
    for f in sorted(glob.glob(R+'mice/*/*_parts.json')):
        J=json.load(open(f)); D=f.rsplit('/',1)[0]+'/'
        for v,V in J['views'].items():
            if J.get('status')=='one piece': exp=['body']; allow=()
            else:
                exp=['head','body','leg_left','leg_right','tail']; allow=()
                if J['key']==37 and v=='front': allow=('leg_left','leg_right')      # cloak to the ground in the game drawing too
                if J['key'] in (49,55): allow=('tail',)                             # drawing is cut at the sheet's left edge
            out.append((J['key'],J['character'],v,check(D,V,J['character'],exp,allow)))
    for k,n,v,fl in sorted(out):
        for x in fl: print('FAIL %2d %-20s %-5s %s'%(k,n,v,x)); nf+=1
    print('checked %d rigs/views, %d FAIL lines'%(len(out),nf)); return nf
if __name__=='__main__': run()
