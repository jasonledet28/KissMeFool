#!/usr/bin/env python3
"""patch_art_env.py IN OUT  -- environment art pass on m32.html (agent_art_env). Exact-string, asserted replacements; nothing is
written if any anchor fails. Reads js/ and assets/ beside this file. See README.md for the anchors touched."""
import sys, os, json, re
HERE=os.path.dirname(os.path.abspath(__file__))
src=open(sys.argv[1],encoding='utf-8').read(); s=src
if 'ART ENV:' in s: sys.exit('already patched')
J=lambda n:json.load(open(f'{HERE}/assets/{n}'))
JS=lambda n:open(f'{HERE}/js/{n}',encoding='utf-8').read()
log=[]
def one(a):
    assert s.count(a)==1, ('anchor count',s.count(a),a[:90])
def rep(old,new,why):
    global s; one(old); ln=s[:s.index(old)].count('\n')+1; s=s.replace(old,new); log.append((ln,why))
def between(a,b,new,why,keep_b=True):
    """replace from the start of a up to (not including) b"""
    global s; one(a); i=s.index(a); j=s.index(b,i); assert j>i
    ln=s[:i].count('\n')+1; ln2=s[:j].count('\n'); s=s[:i]+new+s[j:]; log.append((ln,f'{why} (lines {ln}-{ln2})'))
def before(a,new,why):
    global s; one(a); i=s.index(a); ln=s[:i].count('\n')+1; s=s[:i]+new+s[i:]; log.append((ln,why))

# 1. street furniture: the 3D primitive build is dropped; the sheet cards are built after envCardMat exists
between("// ---- build: one instanced mesh per part, and the ink of every instance\n", "const solid=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),",
        "// ART ENV: the furniture is no longer built from 3D parts (FT above is kept only as the list of kinds); see the sheet cards further down\n\n",
        'furniture: remove 3D build')
A=J('furn_atlas.json')
furn=JS('furn_cards.js').replace('/*FURN_ATLAS*/null',json.dumps(dict(uri=A['uri'],W=A['W'],H=A['H'],cells=A['cells']),separators=(',',':')))
before("// ---- street and avenue signs ----\n", furn+'\n', 'furniture: sheet cards')
# 2. colour: the sign cards and the hoop cards, same pixels and size, enclosed white areas tinted (tools/build_signs.py)
T=J('signs_tinted.json')
for grp in ('sign','bb'):
    for k,v in T[grp].items(): rep(v['old'],v['new'],f'colour: {grp} {k} card (data URI only)')
# 3. tree guard: the 3D picket box round the 'leafy, iron guard' street tree becomes the hoop guard drawn under that tree on the tree sheet
G=J('guard.json')
rep("const TREE_CARDS=[];   // camera-facing cards",
    "TREE_TYPES[1].gcard="+json.dumps(G,separators=(',',':'))+";   // ART ENV: the sheet's hoop guard, a card in front of the trunk (street trees only)\nconst TREE_CARDS=[];   // camera-facing cards",'tree guard: card data')
rep("  for(const key of ['card','bcard','tcard'])if(T[key]){   // one flat card of the sheet's own pixels per pit",
    "  for(const key of ['card','bcard','tcard','gcard'])if(T[key]){   // one flat card of the sheet's own pixels per pit",'tree guard: card per pit')
rep("  if(T.fence){    // an iron guard round the pit","  if(false&&T.fence){    // ART ENV: replaced by the sheet's guard card (gcard). Was: an iron guard round the pit",'tree guard: 3D boxes off')
rep("    if(c.kind==='card'){const ux=","    if(c.kind==='card'||c.kind==='gcard'){const ux=",'tree guard: sits in front of the trunk card')
# 4. cemetery fence: the ink-line drawing becomes whole panels of the fence sheet's type 1 (the f01 cut already in the game), same line, same colliders
rep("    if(!FENCE_TEXTURED){\n    // base line and rails, in 1-unit pieces so they follow the ground",
    """    {const F=ENV_FENCE.f01, W=F.w*ENV_FS, Hh=F.h*ENV_FS, np=Math.max(1,Math.round(L/W)), w=L/np;   // ART ENV: whole f01 panels; a run is filled end to end (each panel within 12% of its sheet width)
      for(let q=0;q<np;q++){const a=P(ax,az,dx,dz,q*w,-0.005), b=P(ax,az,dx,dz,(q+1)*w,-0.005), n0=CEMF.p.length/3;
        CEMF.p.push(a[0],a[1],a[2], b[0],b[1],b[2], b[0],b[1]+Hh,b[2], a[0],a[1]+Hh,a[2]); CEMF.uv.push(0,0, 1,0, 1,1, 0,1); CEMF.i.push(n0,n0+1,n0+2, n0,n0+2,n0+3);}}
    if(false){   // ART ENV: the ink-line fence is no longer drawn
    // base line and rails, in 1-unit pieces so they follow the ground""",'cemetery fence: sheet panels')
rep("const cemFencePanels=()=>{\n  const cf=[];","const cemFencePanels=()=>{\n  const cf=[], CEMF={p:[],uv:[],i:[]};",'cemetery fence: buffer')
rep("  scene.add(new THREE.LineSegments(g,inkMat));\n};\nconst cemObs=[];",
    """  scene.add(new THREE.LineSegments(g,inkMat));
  {const g2=new THREE.BufferGeometry();
   g2.setAttribute('position',new THREE.Float32BufferAttribute(CEMF.p,3)); g2.setAttribute('uv',new THREE.Float32BufferAttribute(CEMF.uv,2)); g2.setIndex(CEMF.i);
   scene.add(new THREE.Mesh(g2,new THREE.MeshBasicMaterial({map:new THREE.TextureLoader().load(ENV_FENCE.f01.uri),transparent:true,alphaTest:0.25,side:THREE.DoubleSide})));
   globalThis.CEM_FENCE_PANELS=CEMF.i.length/6;}
};
const cemObs=[];""",'cemetery fence: mesh')
# 5. colour: gravestone and mausoleum cards, pale stone tint (tools/build_stones.py)
for v in J('stones_tinted.json'): rep(v['old'],v['new'],f"colour: {v['name']} card (data URI only)")
# 7. the generated ground leaves (small lens-shaped slabs on the pavement by each tree pit) are hidden: not from any sheet
rep("scene.add(new THREE.Mesh(leafGeo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})));",
    "{const leafMesh=new THREE.Mesh(leafGeo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));leafMesh.visible=false;scene.add(leafMesh);globalThis.LEAF_MESH=leafMesh}   // ART ENV: generated leaves hidden (set LEAF_MESH.visible=true to see them)",'ground leaves hidden')
# 6. the hoop/ball cards and the gravestone/mausoleum cards now really turn to the camera: three r128 does not fill cameraPosition for a
#    basic material, so they faced the world origin (a hoop seen from the side was a line). Same camera-from-view-matrix line as envCardMat.
old="'  vec3 cdD=cameraPosition-cdC;cdD.y=0.0;\\n"
assert s.count(old)==2
for n in (1,2):
    i=s.index(old); log.append((s[:i].count('\n')+1,'card facing: camera taken from the view matrix')); s=s[:i]+"'  vec3 cdD=-(viewMatrix[3].xyz*mat3(viewMatrix))-cdC;cdD.y=0.0;\\n"+s[i+len(old):]

open(sys.argv[2],'w',encoding='utf-8').write(s)
for ln,why in sorted(log): print(f'  line {ln}: {why}')
print('in',len(src),'out',len(s),'bytes')
