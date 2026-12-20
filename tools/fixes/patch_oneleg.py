#!/usr/bin/env python3
"""Owner, 20 Dec: "side view of bike riders you should just see 1 leg. the leg with foot pointing forward".
From the side a bike rider shows one leg only: the one whose foot points the way the bike goes; that leg is also the one
that goes down at a stop. usage: patch_oneleg.py IN OUT (after the riders patch)"""
import sys
s=open(sys.argv[1]).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a)); s=s.replace(a,b)
rep("  if(side){\n    const hx=S.seat.x+(S.stopX",
"""  if(side){
    if(S.vis1===undefined){const f=m=>S.fw*m.te[0];S.vis1=f(S.legs[1])>f(S.legs[0])?1:0}   // ONE LEG: the leg whose foot points forward
    S.down=S.vis1;                                                                               // and it is the one that steps down at a stop
    const hx=S.seat.x+(S.stopX""")
rep("    dbg.hip=[hx,hy-bob]; dbg.saddle=","    {const m=S.legs[1-S.vis1], q=S.pr.pose; for(const n of [m.a,m.b,m.e])if(n&&q[n]){q[n].sx=q[n].sy=0}}   // ONE LEG: the far leg is hidden from the side\n    dbg.hip=[hx,hy-bob]; dbg.saddle=")
open(sys.argv[2],'w').write(s);print('patched',sys.argv[2])
