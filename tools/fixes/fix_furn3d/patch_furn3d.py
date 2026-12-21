# Owner (20 Dec): "okay, and the little barriers around trees, and all the things like newspaper stand etc" — option B for the street things.
#  - every piece of his street furniture sheet (newspaper and free boxes, mailboxes, trash and recycling, wheeled bins, hydrants, kiosk,
#    meters, lamps, subway entrance, barrier, cones, bike, rack, wire basket, vent) becomes a 3D piece: his drawing is the front and back,
#    and its outline is pushed back into a solid with sides coloured from his drawing just inside the ink line (furn_contours.json),
#    a step darker, with ink lines down the corners. Each piece now faces its street instead of turning to follow the camera.
#  - the tree guards: his guard drawing (with the trunk taken out by mirroring its left half, DERIVED) on all four sides of the pit,
#    with ink posts at the corners.
import sys,json,os
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
D=os.path.dirname(os.path.abspath(__file__))
CON=json.load(open(os.path.join(D,'furn_contours.json')))
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
js=r'''
// ---- FURN 3D (fix_furn3d): his furniture drawings pushed back into solid pieces; option B (flat colour sides, ink edges) ----
const FURN3D={con:__CON__, on:true, LWpx:4.5,
  depth:{lampA:0.12,lampB:0.12,lampC:0.12,vent:0.32,kiosk:0.45,subway:0.12,meter:0.1,news:0.4,mailArch:0.45,mailUS:0.5,free:0.45,trash:0.48,
         hydrant:0.3,recycle:0.45,wheeled:0.5,wheeledB:0.5,crown:0.55,barr:0.12,bike:0.08,cone:0.4,rack:0.06,wire:0.38}, meshes:[]};
globalThis.FURN3D=FURN3D;
const inkRibbonMat=()=>new THREE.ShaderMaterial({fog:true,uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{ink:{value:new THREE.Color(0x1a1a1a)}}]),
  vertexShader:`attribute vec3 other;attribute float side;attribute float lw;
    #include <fog_pars_vertex>
    void main(){
      #ifdef USE_INSTANCING
        mat4 M=modelViewMatrix*instanceMatrix;
      #else
        mat4 M=modelViewMatrix;
      #endif
      vec4 a=M*vec4(position,1.0);vec4 b=M*vec4(other,1.0);
      vec3 d=normalize(b.xyz-a.xyz);vec3 tc=normalize(-a.xyz);vec3 off=normalize(cross(d,tc));
      a.xyz+=off*side*lw*0.5-d*lw*0.45+tc*lw*0.6;
      vec4 mvPosition=a;gl_Position=projectionMatrix*a;
      #include <fog_vertex>
    }`,
  fragmentShader:`uniform vec3 ink;
    #include <fog_pars_fragment>
    void main(){gl_FragColor=vec4(ink,1.0);
      #include <fog_fragment>
    }`,side:THREE.DoubleSide});
// ribbons: a list of [a,b,width] segments into a geometry for inkRibbonMat
function inkRibbonGeo(segs){
  const P=[],O=[],S=[],W=[];
  for(const [a,b,w] of segs)for(const [p,o,sd] of [[a,b,-1],[a,b,1],[b,a,1],[a,b,-1],[b,a,1],[b,a,-1]]){P.push(...p);O.push(...o);S.push(sd);W.push(w)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('other',new THREE.Float32BufferAttribute(O,3));
  g.setAttribute('side',new THREE.Float32BufferAttribute(S,1));g.setAttribute('lw',new THREE.Float32BufferAttribute(W,1));g.boundingBox=new THREE.Box3();return g;
}
// which way a piece faces: the given turn, or (for the corner pieces, placed with none) toward the nearest roadway
function furnFacing(x,z,ry){
  if(ry)return ry;
  let ds=1e9,sz=0;for(const v of SZ)if(Math.abs(z-v)<ds){ds=Math.abs(z-v);sz=v}
  let da=1e9,ax=0;for(const v of AVE)if(Math.abs(x-v)<da){da=Math.abs(x-v);ax=v}
  return ds<=da?(z>sz?Math.PI:0):(x>ax?-Math.PI/2:Math.PI/2);
}
(function furn3dBuild(){
  if(!FURN3D.on)return;
  const A=FURN_ATLAS, noBox=new THREE.Box3();
  const cardMat=new THREE.MeshBasicMaterial({alphaTest:0.4,side:THREE.DoubleSide});FURN3D.cardMat=cardMat;
  const lists={};
  for(const t in FI)FI[t].forEach((it,i)=>{const k=t==='wheeled'&&i%2?'wheeledB':t;(lists[k]=lists[k]||[]).push(it)});
  const ink=inkRibbonMat(), M4=new THREE.Matrix4(), Q=new THREE.Quaternion(), Yax=new THREE.Vector3(0,1,0), one=new THREE.Vector3(1,1,1);
  for(const k in lists){
    const C=A.cells[k], con=FURN3D.con[k]; if(!C||!con)continue;
    const [cx,cy,cw,ch]=C, h=FURN_H[k], sc=h/ch, w=cw*sc, d=FURN3D.depth[k]||0.2;
    const U=px=>(px-cw/2)*sc, V=py=>(ch-py)*sc;
    // front and back: his drawing
    const fpos=[],fuv=[];
    const corner=[[0,0],[1,0],[1,1],[0,1]];
    for(const zz of [d/2,-d/2])for(const tri of [[0,1,2],[0,2,3]])for(const c of tri){const [u,v]=corner[c];
      fpos.push((u-0.5)*w,v*h,zz);fuv.push((cx+u*cw)/A.W,1-(cy+(1-v)*ch)/A.H)}
    const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fpos,3));fg.setAttribute('uv',new THREE.Float32BufferAttribute(fuv,2));fg.boundingBox=noBox.clone();
    // sides: the outline pushed back, coloured from the drawing a step darker; ink down the corners
    const spos=[],scol=[],segs=[], lw=FURN3D.LWpx*sc;
    for(const poly of con.polys){const n=poly.length;
      for(let i=0;i<n;i++){const p=poly[i],q=poly[(i+1)%n];
        const a=[U(p[0]),V(p[1])],b=[U(q[0]),V(q[1])], ca=[p[2]/255*0.82,p[3]/255*0.82,p[4]/255*0.82], cb=[q[2]/255*0.82,q[3]/255*0.82,q[4]/255*0.82];
        const v0=[a[0],a[1],d/2],v1=[b[0],b[1],d/2],v2=[b[0],b[1],-d/2],v3=[a[0],a[1],-d/2];
        for(const [vv,cc] of [[v0,ca],[v1,cb],[v2,cb],[v0,ca],[v2,cb],[v3,ca]]){spos.push(...vv);scol.push(...cc)}
        if(p[5])segs.push([[a[0],a[1],d/2],[a[0],a[1],-d/2],lw]);
      }
      // the back outline, so the piece reads from behind and from above as a solid
      for(let i=0;i<n;i++){const p=poly[i],q=poly[(i+1)%n];segs.push([[U(p[0]),V(p[1]),-d/2],[U(q[0]),V(q[1]),-d/2],lw*0.9])}
    }
    const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(spos,3));sg.setAttribute('color',new THREE.Float32BufferAttribute(scol,3));sg.boundingBox=noBox.clone();
    const it=lists[k], n=it.length;
    const fm=new THREE.InstancedMesh(fg,cardMat,n), sm=new THREE.InstancedMesh(sg,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}),n), lm=new THREE.InstancedMesh(inkRibbonGeo(segs),ink,n);
    it.forEach((o,i)=>{Q.setFromAxisAngle(Yax,furnFacing(o.x,o.z,o.ry));M4.compose(new THREE.Vector3(o.x,H(o.x,o.z)+SWALK_LIFT-0.01,o.z),Q,one);fm.setMatrixAt(i,M4);sm.setMatrixAt(i,M4);lm.setMatrixAt(i,M4)});
    for(const m of [fm,sm,lm]){m.frustumCulled=false;m.userData.seeFlat=true;m.instanceMatrix.needsUpdate=true;scene.add(m);FURN3D.meshes.push(m)}
    if(FURN_CARDS[k])FURN_CARDS[k].count=0;   // the old turning card is no longer drawn
  }
  // ---- tree guards: his guard drawing on all four sides of each pit ----
  const T=TREE_TYPES.find(t=>t.gcard); if(!T)return;
  const G=T.gcard, gi=TREE_TYPES.indexOf(T), pits=[];
  for(let i=TREE_CARDS.length-1;i>=0;i--){const c=TREE_CARDS[i];if(c.kind==='gcard'){pits.push(c.pit);scene.remove(c.m);TREE_CARDS.splice(i,1)}}
  if(!pits.length)return;
  const SIDE=1.3*0.75*0.8, GH=G.h*0.75*0.8, gm=new THREE.MeshBasicMaterial({alphaTest:0.4,side:THREE.DoubleSide,transparent:false});
  {const im=new Image();im.onload=()=>{const W=im.width,Hh=im.height,c=document.createElement('canvas');c.width=W;c.height=Hh;const g=c.getContext('2d');
     const half=Math.floor(W*0.46);g.drawImage(im,0,0,half,Hh,0,0,half,Hh);g.save();g.translate(W,0);g.scale(-1,1);g.drawImage(im,0,0,half,Hh,0,0,half,Hh);g.restore();
     g.drawImage(im,0,0,4,Hh,half,0,W-2*half,Hh);   // the gap in the middle: a strip of plain rail from the panel's own edge
     const t=new THREE.CanvasTexture(c);t.anisotropy=4;gm.map=t;gm.needsUpdate=true};im.src=G.uri}
  const pg=new THREE.PlaneGeometry(SIDE,GH).translate(0,GH/2,SIDE/2);pg.boundingBox=noBox.clone();
  const pm=new THREE.InstancedMesh(pg,gm,pits.length*4);
  const glw=0.035, gsegs=[];for(const [sx,sz] of [[-1,-1],[1,-1],[1,1],[-1,1]])gsegs.push([[sx*SIDE/2,0,sz*SIDE/2],[sx*SIDE/2,GH*0.92,sz*SIDE/2],glw*0.8]);
  const gl=new THREE.InstancedMesh(inkRibbonGeo(gsegs),ink,pits.length);
  pits.forEach((p,i)=>{const y=padY(p);for(let j=0;j<4;j++){Q.setFromAxisAngle(Yax,j*Math.PI/2);M4.compose(new THREE.Vector3(p[0],y,p[1]),Q,one);pm.setMatrixAt(i*4+j,M4)}
    M4.compose(new THREE.Vector3(p[0],y,p[1]),new THREE.Quaternion(),one);gl.setMatrixAt(i,M4)});
  // the dirt inside each guard (owner: "should be dirt in these by trees"; PLACEHOLDER, drawn here): soil with crumbs, pebbles and a leaf or two
  const dirtT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#7b5b3d';g.fillRect(0,0,128,128);
    let sd=4242;const rr=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646};
    for(let i=0;i<900;i++){g.fillStyle=rr()<0.6?'rgba(40,25,12,'+(0.2+rr()*0.35).toFixed(2)+')':'rgba(170,130,90,'+(0.2+rr()*0.3).toFixed(2)+')';g.fillRect(rr()*128,rr()*128,1.5+rr()*2,1.5+rr()*2)}
    for(let i=0;i<10;i++){const x=rr()*128,y=rr()*128,r=2+rr()*3;g.fillStyle='#b9ab95';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='#1a1a1a';g.lineWidth=1.2;g.stroke()}
    for(let i=0;i<3;i++){const x=10+rr()*108,y=10+rr()*108;g.fillStyle=['#c98f3a','#9aa45a','#b5643a'][i];g.beginPath();g.ellipse(x,y,7,3.5,rr()*3,0,7);g.fill();g.strokeStyle='#1a1a1a';g.lineWidth=1.2;g.stroke()}
    return new THREE.CanvasTexture(c)})();
  const dg=new THREE.PlaneGeometry(SIDE-0.04,SIDE-0.04).rotateX(-Math.PI/2);dg.boundingBox=noBox.clone();
  const dmesh=new THREE.InstancedMesh(dg,new THREE.MeshBasicMaterial({map:dirtT,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),pits.length);
  pits.forEach((p,i)=>{M4.compose(new THREE.Vector3(p[0],padY(p)+0.012,p[1]),new THREE.Quaternion().setFromAxisAngle(Yax,i*1.3),one);dmesh.setMatrixAt(i,M4)});
  for(const m of [pm,gl,dmesh]){m.frustumCulled=false;m.userData.seeFlat=true;scene.add(m);FURN3D.meshes.push(m)}
  FURN3D.guards=pits.length;
})();
function furn3dFrame(){   // the furniture sheet's texture loads late: share it once it's there
  if(FURN3D.cardMat&&!FURN3D.cardMat.map){for(const k in FURN_CARDS){const m=FURN_CARDS[k].material;if(m&&m.map){FURN3D.cardMat.map=m.map;FURN3D.cardMat.needsUpdate=true;break}}}
}
'''.replace('__CON__',json.dumps(CON,separators=(',',':')))
rep("\n// ---- street and avenue signs ----",js+"\n// ---- street and avenue signs ----")
rep("  treehouseFrame();   // TREEHOUSE","  treehouseFrame();   // TREEHOUSE\n  furn3dFrame();   // FURN 3D")
open(dst,'w').write(s);print('furn 3d in:',dst)
