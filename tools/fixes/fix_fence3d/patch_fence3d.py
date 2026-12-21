# Owner (20 Dec): "black fences could have like a 3 pixxel thickness and placed centerd in a more 3d brick pillared fence"
#  - the brick-pillared fence (his f05): the two pillars and their caps, and the low brick wall with its stone coping, are built as solid
#    boxes; every face of a box wears the matching piece cut from his drawing (brick, cap, coping), so the outlines are his; the iron
#    between the pillars is his drawing given 3 drawing-pixels of thickness and set in the middle of the wall;
#  - the plain black iron fences (f01, f02, f06, f07, f13): his drawing given the same 3 pixels of thickness.
# Measured on f05.png (480 x 187): pillar shafts x 15-110 and 362-465 from y 30 to the ground; caps x 5-120 / 355-472, y 5-30;
# wall x 108-367: coping y 122-145, brick y 145-183; iron y 22-122.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
rep("    B.p.push(x0,y0,z0, x1,y1,z1, x1,y1+Hh,z1, x0,y0+Hh,z0); B.uv.push(0,0, 1,0, 1,1, 0,1); B.i.push(b,b+1,b+2, b,b+2,b+3);",
    "    if(globalThis.FENCE3D_MODE&&FENCE3D_MODE[key]){(FENCE3D_PANELS[key]=FENCE3D_PANELS[key]||[]).push([x0,z0,ux,uz,Math.min(y0,y1)])}   // FENCE 3D: built later\n"
    "    else{const cw=(globalThis.FENCE_JOIN&&FENCE_JOIN[key]&&FENCE_JOIN[key].cut&&k<n-1)?FENCE_JOIN[key].cut/F.w:1, X1=x0+ux*W*cw, Z1=z0+uz*W*cw;   /* FENCE JOIN: a flat panel stops before its right pillar, but not the last */\n"
    "    B.p.push(x0,y0,z0, X1,y1,Z1, X1,y1+Hh,Z1, x0,y0+Hh,z0); B.uv.push(0,0, cw,0, cw,1, 0,1); B.i.push(b,b+1,b+2, b,b+2,b+3);}")
rep("const envFenceSpan=(key,ax,az,bx,bz)=>{",
    "globalThis.FENCE3D_MODE={f05:'pillar',f01:'iron',f02:'iron',f06:'iron',f07:'iron',f13:'iron'};globalThis.FENCE3D_PANELS={};\nconst envFenceSpan=(key,ax,az,bx,bz)=>{")

# Owner (20 Dec, 22:47): "these fences shouldn't have gaps....their should be one pole where they jjoin". Panels are stepped by the
# distance between the drawing's two end posts (measured on each drawing: the columns that run its full height), so the right post
# of one panel lands on the left post of the next. Every panel but the last in a run is cut just before its right post, so the
# next panel's left post is the one pole shown there.
rep("globalThis.FENCE3D_PANELS={};",
    "globalThis.FENCE3D_PANELS={};globalThis.FENCE_JOIN={f01:{pitch:410.5,cut:426},f02:{pitch:411,cut:427},f06:{pitch:411,cut:426},f07:{pitch:400.5,cut:419},f13:{pitch:430.5,cut:444},f05:{pitch:351},f03:{pitch:367.5,cut:381},f12:{pitch:415.5,cut:420}};")
rep("  const F=ENV_FENCE[key], W=F.w*ENV_FS, Hh=F.h*ENV_FS, L=Math.hypot(bx-ax,bz-az), n=Math.floor((L+1e-6)/W);",
    "  const F=ENV_FENCE[key], W=F.w*ENV_FS, Hh=F.h*ENV_FS, L=Math.hypot(bx-ax,bz-az), J=globalThis.FENCE_JOIN&&FENCE_JOIN[key], P=J?J.pitch*ENV_FS:W, n=Math.floor((L-(W-P)+1e-6)/P);   /* FENCE JOIN: step by post to post */")
rep("o=(L-n*W)/2","o=(L-(n*P+(W-P)))/2")
rep("const x0=ax+ux*(o+k*W), z0=az+uz*(o+k*W),","const x0=ax+ux*(o+k*P), z0=az+uz*(o+k*P),")
rep("push([x0,z0,ux,uz,Math.min(y0,y1)])}   // FENCE 3D: built later","push([x0,z0,ux,uz,Math.min(y0,y1),k===n-1?1:0])}   // FENCE 3D: built later; last panel of a run keeps its right post")
js=r'''
// ---- FENCE 3D (fix_fence3d): his brick-pillared fence built as boxes wearing his drawing; iron given 3 pixels of thickness ----
(function fence3dBuild(){ const FENCE3D_TEX={};
  const one=new THREE.Vector3(1,1,1), Yax=new THREE.Vector3(0,1,0), M4=new THREE.Matrix4(), Q=new THREE.Quaternion(), noBox=new THREE.Box3();
  for(const key in FENCE3D_PANELS){
    const F=ENV_FENCE[key], list=FENCE3D_PANELS[key];if(!F||!list.length)continue;
    const k=ENV_FS, Wp=F.w, Hp=F.h, T=3*k;                              // drawing pixels to units; the iron's thickness
    for(const last of [0,1]){
    const sel=list.filter(e=>(e[5]||0)===last);if(!sel.length)continue;
    const J=FENCE_JOIN[key]||{};
    const pos=[],uv=[];
    const UV=(px,py)=>[px/Wp,1-py/Hp];
    // a quad in panel space (u along the fence, n across it, y up) showing the drawing's rectangle [x0..x1]x[y0..y1] (pixels)
    const quad=(A,B,C,D,cr)=>{const [x0,y0,x1,y1]=cr;const t=[UV(x0,y1),UV(x1,y1),UV(x1,y0),UV(x0,y0)];
      for(const i of [0,1,2,0,2,3]){pos.push(...[A,B,C,D][i]);uv.push(...t[i])}};
    const P=(u,n,y)=>[u*k,y*k,n*k];   // pixels to panel space
    // a box from pixel extents: front and back show crop `face`, the ends show crop `end`, the top shows crop `top`
    const box=(u0,u1,d,y0,y1,face,end,top)=>{const n0=-d/2,n1=d/2;
      quad(P(u0,n1,y0),P(u1,n1,y0),P(u1,n1,y1),P(u0,n1,y1),face);           // front
      quad(P(u1,n0,y0),P(u0,n0,y0),P(u0,n0,y1),P(u1,n0,y1),face);           // back
      quad(P(u0,n0,y0),P(u0,n1,y0),P(u0,n1,y1),P(u0,n0,y1),end);            // left end
      quad(P(u1,n1,y0),P(u1,n0,y0),P(u1,n0,y1),P(u1,n1,y1),end);            // right end
      quad(P(u0,n1,y1),P(u1,n1,y1),P(u1,n0,y1),P(u0,n0,y1),top)};           // top
    const gy=py=>Hp-py;   // image row to height above the ground, in pixels
    if(FENCE3D_MODE[key]==='pillar'){
      const shaftL=[15,30,110,183], shaftR=[362,30,465,183], capL=[5,5,120,30], capR=[355,5,472,32], cope=[108,122,367,145], brick=[108,145,367,183];
      const capTop=[25,12,100,24];
      for(const [sh,cp] of (last||!J.pitch?[[shaftL,capL],[shaftR,capR]]:[[shaftL,capL]])){const sw=sh[2]-sh[0], cw=cp[2]-cp[0];
        box(sh[0],sh[2],sw,-6,gy(sh[1]),sh,sh,capTop);
        box(cp[0],cp[2],cw*0.95,gy(cp[3]),gy(cp[1]),cp,[cp[0],cp[1],cp[0]+cw*0.95,cp[3]],capTop)}
      const wd=(shaftL[2]-shaftL[0])*0.62;
      box(brick[0],brick[2],wd,-6,gy(brick[1]),brick,[brick[0],brick[1],brick[0]+wd,brick[3]],capTop);
      box(cope[0],cope[2],wd*1.15,gy(cope[3]),gy(cope[1]),cope,[cope[0],cope[1],cope[0]+wd*1.15,cope[3]],capTop);
      const ir=[108,22,367,122];   // the iron, 3 pixels thick, in the middle of the wall
      for(const n of [-1.5,1.5])quad(P(ir[0],n,gy(ir[3])),P(ir[2],n,gy(ir[3])),P(ir[2],n,gy(ir[1])),P(ir[0],n,gy(ir[1])),ir);
    } else {
      const all=[0,0,(last||!J.cut)?Wp:J.cut,Hp];
      for(const n of [-1.5,1.5])quad(P(0,n,0),P(all[2],n,0),P(all[2],n,Hp),P(0,n,Hp),all);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.boundingBox=noBox.clone();
    const tex=FENCE3D_TEX[key]||(FENCE3D_TEX[key]=new THREE.TextureLoader().load(F.uri));tex.anisotropy=4;
    const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({map:tex,alphaTest:0.25,side:THREE.DoubleSide}),sel.length);
    sel.forEach(([x0,z0,ux,uz,y0],i)=>{Q.setFromAxisAngle(Yax,Math.atan2(-uz,ux));M4.compose(new THREE.Vector3(x0,y0,z0),Q,one);m.setMatrixAt(i,M4)});
    m.frustumCulled=false;m.userData.seeFlat=true;scene.add(m);
    }
  }
})();
'''
rep("\n// ---- street and avenue signs ----",js+"\n// ---- street and avenue signs ----")
open(dst,'w').write(s);print('fence 3d in:',dst)
