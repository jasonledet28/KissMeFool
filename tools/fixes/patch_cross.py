#!/usr/bin/env python3
"""Crosswalks as a list (CROSSWALKS), so the layout tool can move, add, remove and turn them. The list starts as the game's own rule
(eight bars across each avenue on both sides of every junction, five bars across the street on each side); the paint is drawn from
the list. Paint only: the walkers still cross at the avenue crossings as before. Usage: patch_cross.py IN.html OUT.html"""
import sys
s=open(sys.argv[1]).read()
old_start="// zebra crossings: one per walker band (see inCrossBand), white bars across the avenue, running along the traffic; the walkers cross between them\nAVE.forEach(ax=>SZ.forEach(sz=>{"
i=s.index(old_start); j=s.index("}));\nfunction inCrossBand(",i)+len("}));\n")
new='''// zebra crossings, as a list (layout tool): t 'a' = across an avenue (bars run along the traffic, north-south), 's' = across a street.
// x,z: the middle; span: the road's width the bars spread over; len: each bar's length; n: bars. The game's own set is made first.
// Paint only: the walkers still cross in the avenue bands (inCrossBand), as before.
const CROSSWALKS=[];
AVE.forEach(ax=>SZ.forEach(sz=>{
  const z0=sz+CW0, z1=sz+CW1, cz=(z0+z1)/2;
  CROSSWALKS.push({t:'a',x:ax,z:cz,span:2*RD_HALF_A,len:z1-z0,n:8});
  CROSSWALKS.push({t:'a',x:ax,z:2*sz-cz,span:2*RD_HALF_A,len:z1-z0,n:8});
  const off=RD_HALF_A+(CW0-RD_HALF_S)+(z1-z0)/2;
  for(const sd of [-1,1]){const cx=ax+sd*off; if(!isRoad(cx,sz))continue; CROSSWALKS.push({t:'s',x:cx,z:sz,span:2*RD_HALF_S,len:z1-z0,n:5})}
}));
CROSSWALKS.forEach((c,i)=>c.id='cw:'+i);
/*CROSS_EDIT*/
for(const c of CROSSWALKS){const p=(c.span-0.6)/(c.n-1);
  for(let k=0;k<c.n;k++){const o=-c.span/2+0.3+k*p; if(c.t==='a')ribbon(c.x+o,c.z,0.6,c.len,1,1,0xffffff,0.07); else ribbon(c.x,c.z+o,c.len,0.6,1,1,0xffffff,0.07)}}
globalThis.CROSSWALKS=CROSSWALKS;
'''
s=s[:i]+new+s[j:]
open(sys.argv[2],'w').write(s); print('crosswalks as a list')
