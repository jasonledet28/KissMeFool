#!/usr/bin/env python3
"""ROUND 3 (replaces round2/patch_graffiti_town.py: same murals, 80-odd more small pieces so every blank side wall has one).
ROUND 2 notes (replaces ../patch_graffiti_town.py; apply to a template WITHOUT the old town patch, e.g. m39.html).
Paintings 2-5 re-flattened from the owner's full-size mock-ups on the same walls at the same sizes, paintings 6 and 7 added, scatter unchanged.
--swap-first also replaces the first painting's embedded texture (/tmp/map/fix_graffiti/graffiti.webp) by round2/graffiti.webp.
Graffiti round town. (1) Pieces of the owner's sticker sheet (cut 1:1 by cut_pieces.py, one atlas) on real surfaces: blank side walls,
party walls beside driveways, street furniture. Every position was chosen by gen_placements.py with a fixed seed and checked by raycast
against the game's own geometry; the list is embedded, so it is the same on every load. One mesh, one texture, one draw call.
(2) The owner's wall paintings 2 to 5, each whole on its own blank wall (sized by gen_paintings.py from the probed wall).
The first painting (patch_graffiti.py) is not touched.
usage: patch_graffiti_town.py IN OUT [--paintings-only]   (the flag leaves the scattered pieces out: only the four wall paintings)"""
import sys, base64, os, json
HERE = os.path.dirname(os.path.abspath(__file__))
s = open(sys.argv[1]).read()
b64 = lambda p, mime: 'data:%s;base64,' % mime + base64.b64encode(open(p, 'rb').read()).decode()
UP = os.path.dirname(HERE); R2 = UP + '/round2'
P = json.load(open(HERE + '/placements.json')); AT = json.load(open(UP + '/atlas.json')); names = list(AT['rects'])
SRC = {p['painting']: '%s/paint%d.webp' % (R2, p['painting']) for p in P['paintings']}
r4 = lambda v: round(float(v), 4)
# a scatter quad: [piece, axis (0 = wall runs along x and faces z, 1 = runs along z and faces x), sign of the outward normal, plane, centre along the wall, centre y, width, height, tilt in degrees, mirrored]
ONLY_WALLS = '--paintings-only' in sys.argv
Q = [] if ONLY_WALLS else [[names.index(q['piece']), 0 if q['axis'] == 'z' else 1, q['sign'], r4(q['c']), r4(q['a']), r4(q['y']), r4(q['w']), r4(q['h']), q['tilt'], 1 if q['mirror'] else 0] for q in P['scatter']]
# a whole painting: [axis, sign, plane, centre along the wall, width, height, bottom-left y, bottom-right y (as seen facing the wall), u0, v0, u1, v1 (the trimmed part of the image), opaque]
W = [[0 if p['axis'] == 'z' else 1, p['sign'], r4(p['c']), r4(p['a']), r4(p['w']), r4(p['h']), r4(p['y_left']), r4(p['y_right']),
      r4(p['crop'][0] / p['img'][0]), r4(p['crop'][1] / p['img'][1]), r4(p['crop'][2] / p['img'][0]), r4(p['crop'][3] / p['img'][1]), 1 if p['opaque'] else 0] for p in P['paintings']]
URIS = [b64(SRC[p['painting']], 'image/webp') for p in P['paintings']]
A = "// ---- Green-Wood Cemetery, south of 2nd Street."
assert s.count(A) == 1
assert s.count('globalThis.GRAFFITI=mesh') == 1, 'the first painting (patch_graffiti.py) must already be in the page'
assert 'GRAFFITI_TOWN' not in s
JS = """// ---- GRAFFITI ROUND TOWN: pieces of the owner's sticker sheet on blank walls, party walls and street furniture, and his wall paintings
// 2 to 7, each whole on its own blank wall. All positions were probed against the built town (wall plane, extent, roof line, ground line)
// and are fixed data: nothing is random at load. The art is the owner's own pixels: scaled, a little tilted, some mirrored (never the
// letters or the tag). One atlas and one merged mesh for the pieces; one plane per painting. Same depth offset as the first painting.
{
  const GT_AW=__AW__, GT_AH=__AH__, GT_R=__RECTS__;      // atlas size, and each piece's [x,y,w,h] in it
  const GT_Q=__Q__;
  const GT_W=__W__;
  const gtMat=o=>new THREE.MeshBasicMaterial(Object.assign({transparent:true,alphaTest:0.05,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2},o||{}));
  const gtLoad=(uri,m,mesh)=>new THREE.TextureLoader().load(uri,t=>{t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.anisotropy=4;m.map=t;m.needsUpdate=true;mesh.visible=true});
  const GT_OFF=0.03;                                     // how far a piece sits in front of its surface
  // a point on a wall: `al` along the wall, y up. axis 0: the wall runs along x at z=c; axis 1: it runs along z at x=c
  const gtP=(axis,sign,c,al,y)=>axis===0?[al,y,c+sign*GT_OFF]:[c+sign*GT_OFF,y,al];
  const gtRight=(axis,sign)=>axis===0?sign:-sign;        // which way along the wall is "right" to someone facing it
  // the pieces: one geometry
  const pos=[], uv=[], idx=[];
  GT_Q.forEach(([pi,axis,sign,c,a,y,w,h,tilt,mir])=>{
    const R=GT_R[pi], t=tilt*Math.PI/180, ct=Math.cos(t), st=Math.sin(t), rt=gtRight(axis,sign), b=pos.length/3;
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([su,sv])=>{
      const u=su*w/2, v=sv*h/2, du=u*ct-v*st, dv=u*st+v*ct;
      pos.push(...gtP(axis,sign,c,a+rt*du,y+dv));
      const fu=mir?(1-su)/2:(1+su)/2, fv=(1+sv)/2;
      uv.push((R[0]+fu*R[2])/GT_AW, 1-(R[1]+(1-fv)*R[3])/GT_AH);
    });
    idx.push(b,b+1,b+2,b,b+2,b+3);
  });
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
  const m=gtMat(), mesh=new THREE.Mesh(g,m); mesh.visible=false; mesh.renderOrder=1; scene.add(mesh);
  if(GT_Q.length)gtLoad('__ATLAS__',m,mesh);
  // the paintings: one plane each. The bottom edge follows the wall's ground line (its two ends are set apart), the sides stay upright.
  const GT_URI=__URIS__;
  const walls=GT_W.map(([axis,sign,c,a,w,h,yl,yr,u0,v0,u1,v1,opaque],k)=>{
    const rt=gtRight(axis,sign), pg=new THREE.BufferGeometry();
    const P4=[[-1,yl],[1,yr],[1,yr+h],[-1,yl+h]].flatMap(([su,y])=>gtP(axis,sign,c,a+rt*su*w/2,y));
    pg.setAttribute('position',new THREE.Float32BufferAttribute(P4,3)); pg.setAttribute('uv',new THREE.Float32BufferAttribute([u0,1-v1,u1,1-v1,u1,1-v0,u0,1-v0],2)); pg.setIndex([0,1,2,0,2,3]);
    const pm=gtMat(opaque?{transparent:false,alphaTest:0,depthWrite:true}:null), pmesh=new THREE.Mesh(pg,pm); pmesh.visible=false; pmesh.renderOrder=1; scene.add(pmesh);
    gtLoad(GT_URI[k],pm,pmesh); return pmesh;
  });
  globalThis.GRAFFITI_TOWN={mesh,walls,quads:GT_Q,paintings:GT_W};
}

"""
JS = (JS.replace('__AW__', str(AT['w'])).replace('__AH__', str(AT['h'])).replace('__RECTS__', json.dumps([AT['rects'][n] for n in names], separators=(',', ':')))
      .replace('__Q__', json.dumps(Q, separators=(',', ':'))).replace('__W__', json.dumps(W, separators=(',', ':')))
      .replace('__ATLAS__', '' if ONLY_WALLS else b64(UP + '/atlas.webp', 'image/webp')).replace('__URIS__', json.dumps(URIS)))
assert '__' not in JS.split('GT_URI')[0].replace('__proto__', '')
s = s.replace(A, JS + A)
if '--swap-first' in sys.argv:
    old = b64('/tmp/map/fix_graffiti/graffiti.webp', 'image/webp') if not os.path.exists(R2 + '/graffiti_old.webp') else b64(R2 + '/graffiti_old.webp', 'image/webp')
    assert s.count(old) == 1, 'the first painting\'s old texture was not found exactly once'
    s = s.replace(old, b64(R2 + '/graffiti.webp', 'image/webp'))
open(sys.argv[2], 'w').write(s); print('patched', sys.argv[2], '+%d bytes' % len(JS), '(%d pieces, %d paintings)' % (len(Q), len(W)))
