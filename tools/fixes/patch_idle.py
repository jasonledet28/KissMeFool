#!/usr/bin/env python3
"""Idle made smooth and subtle (owner, 20 Dec: "the idle animation where they just move and arm twitchy to side needs work, idles should be
smooth and subtle"). Slower breath, smaller arm swing, slow eased weight shifts and glances, and almost no arm kick when a walker stops.
usage: patch_idle.py IN OUT"""
import sys
s=open(sys.argv[1]).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
rep("this.breathT=3.2+this.r()*0.8;","this.breathT=4.4+this.r()*1.2;")
rep("this.shift={from:0,to:0,t0:0,dur:0.7,next:2+this.r()*4};","this.shift={from:0,to:0,t0:0,dur:1.8,next:4+this.r()*6};")
rep("this.look={from:0,to:0,t0:0,dur:0.35,next:1.5+this.r()*3};","this.look={from:0,to:0,t0:0,dur:1.1,next:3+this.r()*4};")
rep("o.armL.r=2.2*(b+1)*0.5; o.armR.r=-2.2*(b+1)*0.5;","o.armL.r=0.9*(b+1)*0.5; o.armR.r=-0.9*(b+1)*0.5;")
rep("o.handL.r=0.8*bLag; o.handR.r=-0.8*bLag;","o.handL.r=0.3*bLag; o.handR.r=-0.3*bLag;")
rep("S.to=(r()<0.5?-1:1)*(0.5+0.5*r());S.t0=t;S.next=t+4+r()*5}","S.to=(r()<0.5?-1:1)*(0.5+0.5*r());S.t0=t;S.next=t+7+r()*7}")
rep("o.body.x=2.2*w; o.body.r=1.4*w; o.head.r=-0.9*w;","o.body.x=1.2*w; o.body.r=0.7*w; o.head.r=-0.45*w;")
rep("if(w>0){o.legL.y=-1.4*w;o.footL.r=-3*w}else{o.legR.y=1.4*w;o.footR.r=-3*w}","if(w>0){o.legL.y=-0.7*w;o.footL.r=-1.2*w}else{o.legR.y=0.7*w;o.footR.r=-1.2*w}")
rep("L.to=(r()<0.35?0:(r()<0.5?-1:1)*(2.5+2.5*r()));L.t0=t;L.next=t+1.5+r()*3.5}","L.to=(r()<0.35?0:(r()<0.5?-1:1)*(1.5+1.5*r()));L.t0=t;L.next=t+3.5+r()*5}")
rep("o.head.r+=lerp(L.from,L.to,easeOut(clamp((t-L.t0)/L.dur,0,1)));","o.head.r+=lerp(L.from,L.to,smooth(clamp((t-L.t0)/L.dur,0,1)));")
rep("this.wWalk=clamp(this.wWalk+this.wWalkV*dt,-0.12,1);","this.wWalk=clamp(this.wWalk+this.wWalkV*dt,-0.03,1);")
rep("pose.armL.r-=40*over;pose.armR.r-=40*over}","pose.armL.r-=12*over;pose.armR.r-=12*over}")
open(sys.argv[2],'w').write(s);print('patched',sys.argv[2])
