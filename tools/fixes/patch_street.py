#!/usr/bin/env python3
"""Owner, 20 Dec: hydrants (and the NO PARKING sign that goes with each) stand part-way along the block on the street's kerb, not on the corner;
and no line across the sidewalk where the street's and the avenue's sidewalks meet at a corner. usage: patch_street.py IN OUT"""
import sys
s=open(sys.argv[1]).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
rep("    if(r<0.2)hydrantSpots.push([x,z]);          // a hydrant at the curb",
"""    if(r<0.2){                                  // a hydrant at the street's kerb, a third of the way along the block (not on the corner: owner 20 Dec)
      const k=hydrantSpots.length, dir=x<(xa+xb)/2?1:-1; let hx=x+dir*(0.28+0.06*(k%3))*(xb-xa);
      for(let n=0;n<24&&(blocked(hx,z,0.45)||lampSpots.some(([lx,lz])=>Math.abs(lx-hx)<1.2&&Math.abs(lz-z)<1.2));n++)hx+=dir*0.6;   // clear of trees, lamps and stoops
      hydrantSpots.push([hx,z]);}""")
rep("const swRect=(x0,x1,z0,z1)=>{","const swRect=(x0,x1,z0,z1,openEnds)=>{   // openEnds: no line across the walk at this strip's two ends (where it meets the corner paving)")
rep("  swLine(x0,z0,x1,z0); swLine(x0,z1,x1,z1); swLine(x0,z0,x0,z1); swLine(x1,z0,x1,z1);","  if(!openEnds){swLine(x0,z0,x1,z0); swLine(x0,z1,x1,z1)} swLine(x0,z0,x0,z1); swLine(x1,z0,x1,z1);")
rep("  swRect(xa,xa+SWALK_W,za+SWALK_W,zb-SWALK_W);  swRect(xb-SWALK_W,xb,za+SWALK_W,zb-SWALK_W);","  swRect(xa,xa+SWALK_W,za+SWALK_W,zb-SWALK_W,true);  swRect(xb-SWALK_W,xb,za+SWALK_W,zb-SWALK_W,true);")
rep("  swRect(AVE[0]-RD_HALF_A-SWALK_W,AVE[0]-RD_HALF_A,za,zb);\n  swRect(AVE[AVE.length-1]+RD_HALF_A,AVE[AVE.length-1]+RD_HALF_A+SWALK_W,za,zb);",
    "  swRect(AVE[0]-RD_HALF_A-SWALK_W,AVE[0]-RD_HALF_A,za,zb,true);\n  swRect(AVE[AVE.length-1]+RD_HALF_A,AVE[AVE.length-1]+RD_HALF_A+SWALK_W,za,zb,true);")
open(sys.argv[2],'w').write(s);print('patched',sys.argv[2])
