#!/usr/bin/env python3
"""Buildings art pass, round 3: backdrop rows on the town's three blank edges, with three open plots.
usage: python3 patch_buildings_round3.py IN OUT      (written against /tmp/map/publish/next/m45.html; needs src/ beside it)
Every anchor must occur exactly once or the script stops. No art is added: the rows use the facade atlas already in the page."""
import sys, os
HERE=os.path.dirname(os.path.abspath(__file__))
rd=lambda p:open(os.path.join(HERE,p)).read()
def once(s,old,new,what):
    n=s.count(old); assert n==1, f'anchor "{what}" found {n} times (need exactly 1)'; return s.replace(old,new)
def main(src,dst):
    s=open(src,encoding='utf-8').read()
    # 1. the edge lots are laid out after the town's own lots are built and before the boxes become a mesh
    a="// the P.S. 112 school (art pass round 2): one brick block on the old footprint."
    s=once(s,a,rd('src/r3_edges.js').replace('CEM_X0_E','(AVE[1]+RD_HALF_A+SWALK_W)')+a,'school block header')
    # 2. their fronts join the facade mesh (same texture, same single draw call)
    s=once(s,"    for(const L of lots){\n      if(!L.fc) continue;\n      const key=L.nx+'|'+L.nz+'|'","    for(const L of lots.concat(EDGE_LOTS)){\n      if(!L.fc) continue;\n      const key=L.nx+'|'+L.nz+'|'",'bsStart lot loop')
    # 3. ground: areaway bands and the plots (in the street-art agent's ground pass, using its envRect)
    a="  // the park's edges: the grass runs on past the old edge to the fog, east, north and south"
    s=once(s,a,rd('src/r3_ground.js')+a,'env ground pass')
    # 4. fences on the plots' street edges (in the street-art agent's fence pass, using its envFenceSpan)
    a="  // the church: the stone balustrade (03) along its Garfield front, open at the door, and along its 8th Ave side"
    s=once(s,a,rd('src/r3_fence.js')+a,'env fence pass')
    open(dst,'w',encoding='utf-8').write(s); print('patched',src,'->',dst,os.path.getsize(src),'->',os.path.getsize(dst),'bytes')
if __name__=='__main__':
    if len(sys.argv)!=3: sys.exit(__doc__)
    main(sys.argv[1],sys.argv[2])
