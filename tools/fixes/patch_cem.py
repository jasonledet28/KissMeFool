#!/usr/bin/env python3
"""Cemetery at half its width: it keeps the east half (beside Prospect Park West and the park), and the brownstone row south of
3rd Street runs on across the freed west half. Usage: patch_cem.py IN.html OUT.html"""
import sys
s=open(sys.argv[1]).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
HALF='(AVE[1]+AVE[2])/2'   # the old west edge and east edge are symmetric about the block centre, so the old centre is this
rep("const CEM_Z=GZ1+12, CEM_X0=AVE[1]+RD_HALF_A+SWALK_W,","const CEM_Z=GZ1+12, CEM_X0=%s,   /* owner: half its old width, the east half */"%HALF)
rep("const ENV_CEM_X0=AVE[1]+RD_HALF_A+SWALK_W,","const ENV_CEM_X0=%s,"%HALF)
# mausoleums: the old places, their distance from the centre walk halved
rep("const MAUSO_SPOT=[[CEM_X0+10,CEM_Z+9],[CEM_X0+30,CEM_Z+29],[CEM_X0+14,CEM_Z+50],[CEM_X0+46,CEM_Z+10],[CEM_X0+40,CEM_Z+48],\n    [CEM_CX+12,CEM_Z+9],[CEM_CX+30,CEM_Z+33],[CEM_CX+14,CEM_Z+52],[CEM_X1-10,CEM_Z+26],[CEM_X1-22,CEM_Z+10]];",
    "const MAUSO_SPOT=[[CEM_CX-22.6,CEM_Z+9],[CEM_CX-12.6,CEM_Z+29],[CEM_CX-20.6,CEM_Z+50],[CEM_CX-4.7,CEM_Z+10],[CEM_CX-7.7,CEM_Z+48],\n    [CEM_CX+6,CEM_Z+9],[CEM_CX+15,CEM_Z+33],[CEM_CX+7,CEM_Z+52],[CEM_CX+22.6,CEM_Z+26],[CEM_CX+16.6,CEM_Z+10]];   // half width: the old places, half as far from the centre walk")
rep("  for(let i=0;i<60;i++){\n    let x=CEM_X0+2+rnd()*(CEM_X1-CEM_X0-4)","  for(let i=0;i<30;i++){   // half width, half the trees\n    let x=CEM_X0+2+rnd()*(CEM_X1-CEM_X0-4)")
# the south row runs on across the freed half (after the other edge rows, so none of them changes)
rep("  for(const L of EDGE_LOTS){\n    const y0=H(L.x,L.z);",
    "  run('row',AVE[1]+RD_HALF_A+SWALK_W,%s-0.3,zS,0,-1);   // owner: the cemetery is half as wide; the brownstones carry on to its fence\n  for(const L of EDGE_LOTS){\n    const y0=H(L.x,L.z);"%HALF)
open(sys.argv[2],'w').write(s); print('cemetery halved')
