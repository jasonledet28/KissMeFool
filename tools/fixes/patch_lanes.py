#!/usr/bin/env python3
"""Walkers keep to the right of their sidewalk and queue behind one another, so they no longer walk through each other (owner, 20 Dec).
usage: patch_lanes.py IN OUT"""
import sys
s=open(sys.argv[1]).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:60],s.count(a)); s=s.replace(a,b)
rep("""    const s0=p.s, wasIn=p.alongX&&inCrossBand(s0,p.fixed);
    p.s+=p.dir*p.v*dt;""","""    const s0=p.s, wasIn=p.alongX&&inCrossBand(s0,p.fixed);
    // LANES: a walker never passes through one ahead of it on the same side: it slows to that walker's pace and keeps a gap
    let pv=p.v;
    for(const q of people){if(q===p||q.alongX!==p.alongX||q.dir!==p.dir||Math.abs(q.fixed-p.fixed)>0.1)continue;
      const g=(q.s-p.s)*p.dir; if(g>0&&g<LANE_GAP+0.3){pv=g<LANE_GAP?0:Math.min(pv,talkingWith(q.ch)?0:q.v)}}
    p.s+=p.dir*pv*dt;""")
rep("""  const x=p.alongX?p.s:p.fixed, z=p.alongX?p.fixed:p.s;
  if(!talking&&blocked(x,z,0.3)){p.dir*=-1;p.s+=p.dir*0.5}
  p.m.position.set(x,surfaceY(x,z),z);""","""  // LANES: each walker keeps to the right of its heading, so two coming toward each other pass side by side; it drifts across when it turns round
  const lt=p.dir*LANE_OFF; p.lat=p.lat===undefined?lt:p.lat+(lt-p.lat)*Math.min(1,dt*2.5);
  let x=p.alongX?p.s:p.fixed-p.lat, z=p.alongX?p.fixed+p.lat:p.s;
  if(!talking&&blocked(x,z,0.3)){
    const cx=p.alongX?p.s:p.fixed, cz=p.alongX?p.fixed:p.s;
    if(!blocked(cx,cz,0.3)){x=cx;z=cz;p.lat=0}          // something stands in this lane (a tree, a post): step back to the middle of the sidewalk to get by
    else{p.dir*=-1;p.s+=p.dir*0.5}
  }
  p.m.position.set(x,surfaceY(x,z),z);""")
rep("const people=[];","const LANE_OFF=0.42, LANE_GAP=0.7;   // how far right of the sidewalk's middle a walker keeps, and the gap it keeps behind the walker ahead\nconst people=[];")
open(sys.argv[2],'w').write(s);print('patched',sys.argv[2])
