# Owner: "shoes should be able to jump over fence". Fences now know their height, and the player passes over a fence while its feet are
# above the fence's top. The jump goes higher to clear the street fences (0.56-0.72 units tall): 0.8 units at the top, was 0.49.
# The park-edge fence (0.94) stays too tall to jump; walls, buildings, trees and posts are never jumped through.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:80]; s=s.replace(a,b)
rep('const BALL_R=0.015, GRAVITY=6.9, JUMP_V=2.6;','const BALL_R=0.015, GRAVITY=6.9, JUMP_V=Math.sqrt(2*6.9*0.8);   // JUMP: 0.8 units high (was 2.6, 0.49 high), to clear the street fences')
rep('{const m=Math.ceil(W/0.2);for(let q=0;q<m;q++){const f=(q+0.5)/m;solids.push({x:x0+ux*W*f,z:z0+uz*W*f,r:0.11})}}',
    '{const m=Math.ceil(W/0.2);for(let q=0;q<m;q++){const f=(q+0.5)/m;solids.push({x:x0+ux*W*f,z:z0+uz*W*f,r:0.11,h:Hh+SWALK_LIFT})}}   // JUMP: h, the fence height')
rep('      solids.push({x:FX,z:(z0+z1)/2,hx:0.15,hz:PPF_W/2});','      solids.push({x:FX,z:(z0+z1)/2,hx:0.15,hz:PPF_W/2,h:PPF_H+0.05});   // JUMP: h, the fence height')
rep('for(let i=0;i<n;i++){const mx=ax+dx*L*(i+0.5)/n, mz=az+dz*L*(i+0.5)/n; solids.push({x:mx,z:mz,hx:vert?0.1:L/n/2,hz:vert?L/n/2:0.1});}',
    'for(let i=0;i<n;i++){const mx=ax+dx*L*(i+0.5)/n, mz=az+dz*L*(i+0.5)/n; solids.push({x:mx,z:mz,hx:vert?0.1:L/n/2,hz:vert?L/n/2:0.1,h:0.6});}   // JUMP: h, the fence height')
rep('      solids.push({x:p.street,z:(p.z0+m-1.5)/2,hx:0.12,hz:(m-1.5-p.z0)/2},{x:p.street,z:(m+1.5+p.z1)/2,hx:0.12,hz:(p.z1-m-1.5)/2});',
    '      {const fh=ENV_FENCE[p.fence].h*ENV_FS+SWALK_LIFT;solids.push({x:p.street,z:(p.z0+m-1.5)/2,hx:0.12,hz:(m-1.5-p.z0)/2,h:fh},{x:p.street,z:(m+1.5+p.z1)/2,hx:0.12,hz:(p.z1-m-1.5)/2,h:fh});}')
rep('      for(const o of solids)pushOut(P,o,BALL_R);\n      for(const o of movers)pushOut(P,o,BALL_R);',
    '      for(const o of solids){if(o.h!==undefined){if(o.gy===undefined)o.gy=surfaceY(o.x,o.z);if(P.y-BALL_R>=o.gy+o.h)continue}pushOut(P,o,BALL_R)}   // JUMP: over a fence while the feet are above its top\n      for(const o of movers)pushOut(P,o,BALL_R);')
open(dst,'w').write(s); print('jump over fences:',dst)
