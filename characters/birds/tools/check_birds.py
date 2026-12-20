#!/usr/bin/env python3
"""Acceptance check from the delivered files only (json + png): expected parts present, every part overlaps its parent at rest,
legs carry a foot, mirrored parts point at a real drawing. Run birds.py for the pose-test and same-as-drawing checks."""
import json, glob, sys, numpy as np, cv2
from PIL import Image
R='/tmp/map/agent_birds/'
def run():
    nf=0; n=0
    for f in sorted(glob.glob(R+'bird_*/*_parts.json')):
        J=json.load(open(f)); D=f.rsplit('/',1)[0]+'/'; P=J['parts']; n+=1; fails=[]
        exp=['body','leg_left','leg_right']+(['head'] if J['anim']['head']!='fused' else [])
        if J['anim']['wing'] and not any(P[k]['kind']=='wing' for k in P): fails.append('anim says wing but no wing part')
        ms={}
        for k in J['draw_order']:
            p=P[k]; a=np.array(Image.open(D+p['file']).convert('RGBA'))[...,3]>60
            if p['flip_x']: a=a[:,::-1]
            if list(a.shape[::-1])!=p['size']: fails.append('%s size mismatch'%k)
            b=p['sheet_box']; r=p['rest_offset_from_sheet']; ms[k]=(a,int(round(b['x']+r['dx'])),int(round(b['y']+r['dy'])))
            j=p['joint_local']
            if not (-2<=j['x']<=p['size'][0]+2 and -2<=j['y']<=p['size'][1]+2): fails.append('%s joint outside its picture'%k)
        for e in exp:
            if e not in ms: fails.append('missing %s'%e)
        def ov(a,b):
            A,ax,ay=ms[a]; B,bx,by=ms[b]; x0=min(ax,bx)-2; y0=min(ay,by)-2; x1=max(ax+A.shape[1],bx+B.shape[1])+2; y1=max(ay+A.shape[0],by+B.shape[0])+2
            ca=np.zeros((y1-y0,x1-x0),np.uint8); cb=np.zeros_like(ca); ca[ay-y0:ay-y0+A.shape[0],ax-x0:ax-x0+A.shape[1]]=A; cb[by-y0:by-y0+B.shape[0],bx-x0:bx-x0+B.shape[1]]=B
            return int(((cv2.dilate(ca,np.ones((3,3),np.uint8))>0)&(cb>0)).sum())
        for k in ms:
            par=P[k]['parent']
            if par and ov(k,par)<6: fails.append('%s does not connect to %s (overlap %d px)'%(k,par,ov(k,par)))
            if P[k]['kind']=='leg':
                a=ms[k][0]; w=a.sum(1)
                if w[-12:].max()<w[:len(w)//2].max()*1.5: fails.append('%s has no foot'%k)
        for x in fails: print('FAIL bird %2d %-14s %s'%(J['bird_index'],J['character'],x)); nf+=1
    print('checked %d bird rigs, %d FAIL lines'%(n,nf)); return nf
if __name__=='__main__': sys.exit(1 if run() else 0)
