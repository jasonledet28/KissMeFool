#!/usr/bin/env python3
"""usage: patch_misc.py IN OUT. 1) the line boil (the wave seen most on the buildings) at half strength; 2) zebra crossings on every leg of every junction."""
import sys
s=open(sys.argv[1]).read()
a="      vec2 uv=vUv+n*px*5.0;"
assert s.count(a)==1; s=s.replace(a,"      vec2 uv=vUv+n*px*2.5;   // half the wave (was 5.0), owner 19 Dec")
b="  for(let k=0;k<nB;k++)ribbon(ax-RD_HALF_A+0.3+k*pB,cz,0.6,z1-z0,1,1,0xffffff,0.07);\n}));\n"
assert s.count(b)==1
s=s.replace(b,b[:-5]+"""  // owner 19 Dec: paint on the other legs too (paint only; the walkers' rules are unchanged)
  for(let k=0;k<nB;k++)ribbon(ax-RD_HALF_A+0.3+k*pB,2*sz-cz,0.6,z1-z0,1,1,0xffffff,0.07);        // across the avenue, south of the street
  const nS=5, pS=(2*RD_HALF_S-0.6)/(nS-1), off=RD_HALF_A+(CW0-RD_HALF_S)+(z1-z0)/2;              // across the street, either side of the avenue
  for(const sd of [-1,1]){const cx=ax+sd*off; if(!isRoad(cx,sz))continue;
    for(let k=0;k<nS;k++)ribbon(cx,sz-RD_HALF_S+0.3+k*pS,z1-z0,0.6,1,1,0xffffff,0.07)}
}));
""")
open(sys.argv[2],'w').write(s);print('patched',sys.argv[2])
