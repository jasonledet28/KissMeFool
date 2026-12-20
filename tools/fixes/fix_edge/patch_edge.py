# Owner: "i'm at edge of map here, but let me walk a little past the fence" (the open plot west of 7th Ave, facing the end of
# Montgomery Place). The west clamp kept the player 2 units inside the sidewalk, short of the plot's fence. Now:
#  - in front of a west-side open plot, the player can walk in through the fence's 3-unit opening, as far as the plot's back;
#  - the plot's fence panels are solid (it is entered through the opening, not through the fence);
#  - everywhere else the west edge stays where it was.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
a='    P.x=clamp(P.x,WX0+2,WX1-2);P.z=clamp(P.z,PARK_Z0,CEM_Z+66);'
assert s.count(a)==1
s=s.replace(a,'    P.x=clamp(P.x,edgeWestMin(P.z),WX1-2);P.z=clamp(P.z,PARK_Z0,CEM_Z+66);   // EDGE PLOTS: open plots west of 7th can be walked into')
b='  for(const p of EDGE_PLOTS){\n    if(p.alongZ){const m=(p.z0+p.z1)/2; envFenceSpan(p.fence,p.street,p.z0,p.street,m-1.5); envFenceSpan(p.fence,p.street,m+1.5,p.street,p.z1);}'
assert s.count(b)==1
s=s.replace(b,b+'''
    if(p.alongZ&&p.x0<WX0){const m=(p.z0+p.z1)/2;   // EDGE PLOTS: the panels either side of the opening are solid
      solids.push({x:p.street,z:(p.z0+m-1.5)/2,hx:0.12,hz:(m-1.5-p.z0)/2},{x:p.street,z:(m+1.5+p.z1)/2,hx:0.12,hz:(p.z1-m-1.5)/2});
      for(const zz of [p.z0,p.z1])solids.push({x:(p.x0+p.street)/2,z:zz,hx:(p.street-p.x0)/2,hz:0.12});}   // and its two sides''')
# the helper: the west limit at a given z
c='const EDGE_LOTS=[], EDGE_PLOTS=[], EDGE_STATS={row:0,shop:0,back:0};'
assert s.count(c)==1
s=s.replace(c,c+'''
// EDGE PLOTS: the west limit for the player at z: 2 units inside the sidewalk, or the back of an open plot when it stands in front of one
function edgeWestMin(z){
  for(const p of EDGE_PLOTS)if(p.alongZ&&p.x0<WX0&&z>p.z0+0.3&&z<p.z1-0.3)return p.x0+0.6;
  return WX0+2;
}''')
open(dst,'w').write(s); print('edge plots open:',dst)
