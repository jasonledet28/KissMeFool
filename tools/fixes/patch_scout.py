#!/usr/bin/env python3
"""Fixes for faults the scout found (20 Dec). usage: patch_scout.py IN OUT
F1  traffic jam for good: a walker waited for a car that was itself stopped waiting for the walker.
F3  a walker flipping direction every frame in the roadway.
F4  a cemetery mouse frozen for good.
F29 gesture arms snapping 70 degrees in one frame (the owner's "arm twitchy to side")."""
import sys
s=open(sys.argv[1]).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
# F1
rep("    if(d>=-0.3&&d<3+2*speedOf(u))return true;","    if(d>=-0.3&&d<3+2*speedOf(u)&&speedOf(u)>0.1)return true;   // F1: a vehicle that has stopped short of the band is giving way: the walker goes")
rep("    if(!people.some(p=>p.alongX&&Math.abs(p.fixed-(s+SW_OFF_S))<0.6&&Math.abs(p.s-a)<RD_HALF_A+3))continue;",
    "    if(!people.some(p=>p.alongX&&Math.abs(p.fixed-(s+SW_OFF_S))<0.6&&Math.abs(p.s-a)<RD_HALF_A+3&&!(Math.abs(p.s-a)>RD_HALF_A&&(p.s-a)*p.dir>0)))continue;   // F1: a walker already across and walking away no longer holds the traffic")
# F3
rep("    else if(isRoad(wx,wz)){p.s=s0;p.dir*=-1}",
    "    else if(isRoad(wx,wz)){p.s=s0;p.dir*=-1;\n      for(let k=0;k<40&&isRoad(p.alongX?p.s:p.fixed,p.alongX?p.fixed:p.s);k++)p.s+=p.dir*0.25}   // F3: if it was already standing in the road, walk it out, do not flip for ever")
rep("    else{p.dir*=-1;p.s+=p.dir*0.5}\n  }\n  p.m.position.set(x,surfaceY(x,z),z);",
    "    else{let got=false;   // F3: something fills the lane and the middle (a bin by a corner): look for a way round on either edge of the sidewalk before turning back\n      for(const o of [0.85,-0.85,0.6,-0.6]){const ox=p.alongX?p.s:p.fixed-o, oz=p.alongX?p.fixed+o:p.s;if(!blocked(ox,oz,0.3)&&!isRoad(ox,oz)){x=ox;z=oz;p.lat=o;got=true;break}}\n      if(!got){p.dir*=-1;const ns=p.s+p.dir*0.5;if(!isRoad(p.alongX?ns:p.fixed,p.alongX?p.fixed:ns))p.s=ns}}   // and never hop into a roadway\n  }\n  p.m.position.set(x,surfaceY(x,z),z);")
# F4
rep("        if(cemWalkable(nx,nz)){m.x=nx;m.z=nz;m.hx=dx/d;m.hz=dz/d; if(Math.random()<dt*0.15)m.wait=2+Math.random()*5}else cemTarget(m);",
    "        if(cemWalkable(nx,nz)){m.x=nx;m.z=nz;m.hx=dx/d;m.hz=dz/d;m.stuck=0; if(Math.random()<dt*0.15)m.wait=2+Math.random()*5}\n        else{cemTarget(m);\n          if((m.stuck=(m.stuck||0)+1)>45){m.stuck=0;   // F4: nothing near it is walkable (it stands in a blocked spot): step to the nearest clear ground\n            search:for(let r=0.3;r<6;r+=0.3)for(let a=0;a<12;a++){const x=m.x+Math.cos(a*TAU/12)*r,z=m.z+Math.sin(a*TAU/12)*r;if(cemWalkable(x,z)){m.x=x;m.z=z;break search}}\n            cemTarget(m)}}")
# F29
rep("    const tin=0.14, up=0.34, out=0.3, hold0=tin+up, hold1=d.dur-out;","    const tin=0.2, up=0.46, out=0.42, hold0=tin+up, hold1=d.dur-out, REST=-16;   // F29: slower in and out, and the swapped arm starts and ends where the character's own arm is")
rep("      if(u<hold0)a=d.a0+(d.a1-d.a0)*back((u-tin)/up);","      if(u<hold0)a=REST+(d.a1-REST)*ease((u-tin)/up);")
rep("      else a=d.a1+(d.a0-d.a1)*ease((u-hold1)/out);","      else a=d.a1+(0-d.a1)*ease((u-hold1)/out);")
open(sys.argv[2],'w').write(s);print('patched',sys.argv[2])
