#!/usr/bin/env python3
"""CHALK: the owner's chalk drawings (his sheet, cut 1:1 by cut_chalk.py into 23 pieces, one atlas) lying flat on the paving: the school
yard and sidewalk of P.S. 112, the firehouse, the way into the park and the basketball court, outside stoops on three side streets, and a
few single ones. Positions are fixed data (gen_place.py, seeded, checked against every solid of the built game), so they are the same on
every load. Each drawing is a small grid that follows the terrain a hair above the paving (as the crosswalk paint does). One mesh, one
texture, one draw call. 87% opaque, so the paving's grain shows through. No collider: people and the scribble walk over them.
usage: patch_chalk.py IN OUT      (written against /tmp/map/publish/next/m45.html)"""
import sys, base64, os, json
HERE = os.path.dirname(os.path.abspath(__file__))
s = open(sys.argv[1]).read()
P = json.load(open(HERE + '/placements.json'))['placements']; AT = json.load(open(HERE + '/atlas.json')); names = list(AT['rects'])
r4 = lambda v: round(float(v), 4)
# a drawing: [piece, centre x, centre z, up angle, width, height, lift above H]
Q = [[names.index(p['piece']), r4(p['x']), r4(p['z']), r4(p['up']), r4(p['w']), r4(p['h']), r4(p['lift'])] for p in P]
A = "// ---- Green-Wood Cemetery, south of 2nd Street."
assert s.count(A) == 1, 'anchor'
assert 'CHALK_DRAWINGS' not in s, 'already patched'
assert s.count('function surfaceY(x,z){') == 1 and s.count('const SWALK_W=2.15, SWALK_LIFT=0.07;') == 1
JS = """// ---- CHALK: the owner's chalk drawings on the paving (sidewalks, the school yard, the park walk and court). His sheet's own pixels, cut
// 1:1 by alpha, one atlas; never stretched (each keeps the sheet's aspect), never recoloured, never mirrored. Positions are fixed data.
// Each drawing is a grid about 0.25 units square whose corners sit on the terrain H(x,z) plus a lift a hair above the paving it lies on,
// so it follows the slope as the crosswalk paint does. One merged mesh and one texture: one draw call. Drawn 87% opaque, before the
// other see-through things (renderOrder -1, no depth write), with a depth offset toward the camera; no collider.
{
  const CK_AW=__AW__, CK_AH=__AH__, CK_R=__RECTS__;      // atlas size, and each piece's [x,y,w,h] in it
  const CK_Q=__Q__;                                      // [piece, x, z, up angle, w, h, lift]
  const pos=[], uv=[], idx=[];
  for(const [pi,cx,cz,up,w,h,lift] of CK_Q){
    const R=CK_R[pi], ux=Math.cos(up), uz=Math.sin(up), rx=-uz, rz=ux;   // the drawing's up and right on the ground (right as seen from above)
    const nu=Math.max(2,Math.ceil(w/0.25)), nv=Math.max(2,Math.ceil(h/0.25)), b=pos.length/3;
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const fu=i/nu, fv=j/nv, u=(fu-0.5)*w, v=(fv-0.5)*h, x=cx+u*rx+v*ux, z=cz+u*rz+v*uz;
      pos.push(x,H(x,z)+lift,z);
      uv.push((R[0]+fu*R[2])/CK_AW, 1-(R[1]+(1-fv)*R[3])/CK_AH);
    }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i;idx.push(a,a+nu+1,a+1, a+1,a+nu+1,a+nu+2)}
  }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
  g.computeBoundingSphere();
  const m=new THREE.MeshBasicMaterial({transparent:true,opacity:0.87,alphaTest:0.04,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const mesh=new THREE.Mesh(g,m); mesh.visible=false; mesh.renderOrder=-1; mesh.frustumCulled=false; scene.add(mesh);
  new THREE.TextureLoader().load('__ATLAS__',t=>{t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=8;m.map=t;m.needsUpdate=true;mesh.visible=true});
  globalThis.CHALK_DRAWINGS={mesh,list:CK_Q,names:__NAMES__};
}

"""
JS = (JS.replace('__AW__', str(AT['w'])).replace('__AH__', str(AT['h'])).replace('__RECTS__', json.dumps([AT['rects'][n] for n in names], separators=(',', ':')))
      .replace('__Q__', json.dumps(Q, separators=(',', ':'))).replace('__NAMES__', json.dumps(names, separators=(',', ':'))))
assert '__' not in JS.replace('__ATLAS__', '')
JS = JS.replace("'__ATLAS__'", "'data:image/webp;base64," + base64.b64encode(open(HERE + '/atlas.webp', 'rb').read()).decode() + "'")
s = s.replace(A, JS + A)
open(sys.argv[2], 'w').write(s); print('patched', sys.argv[2], '+%d bytes' % len(JS), '(%d drawings, %d pieces)' % (len(Q), len(names)))
