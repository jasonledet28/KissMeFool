#!/usr/bin/env python3
"""The owner's graffiti (lifted from his mock-up of 19 Dec, flattened, the wall orange keyed out) on the blank north wall of the first
Prospect Park West building south of Carroll Street. usage: patch_graffiti.py IN OUT"""
import sys,base64,os
s=open(sys.argv[1]).read()
uri='data:image/webp;base64,'+base64.b64encode(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'graffiti.webp'),'rb').read()).decode()
A="// ---- Green-Wood Cemetery, south of 2nd Street."
assert s.count(A)==1
s=s.replace(A,"""// ---- GRAFFITI: the owner's wall painting on the blank side wall that faces Carroll Street (x 77.95 to 88.65, z -88.3)
{
  const gx0=PARK_XW+1.2+0.2, gx1=PARK_XW+1.2+10.7-0.2, gz=SZ[0]+RD_HALF_S+SWALK_W+0.3-0.04, gyb=-4.2, gyt=3.1;
  const g=new THREE.PlaneGeometry(gx1-gx0,gyt-gyb), m=new THREE.MeshBasicMaterial({transparent:true,alphaTest:0.05,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const mesh=new THREE.Mesh(g,m); mesh.rotation.y=Math.PI; mesh.position.set((gx0+gx1)/2,(gyb+gyt)/2,gz); mesh.visible=false; mesh.renderOrder=1; scene.add(mesh); globalThis.GRAFFITI=mesh;
  new THREE.TextureLoader().load('"""+uri+"""',t=>{t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;m.map=t;m.needsUpdate=true;mesh.visible=true});
}

"""+A)
open(sys.argv[2],'w').write(s);print('patched',sys.argv[2])
