# Owner (20 Dec): "this area of the map should be a pier with water"  (pointing at the empty bottom-left corner of his map, south of 3rd St)
#  - water fills everything south of the shore line (z > SHORE_Z) west of the cemetery, and everything south of the ground's edge (z > 220);
#    the water lies on the same 5% slope as all the ground in the game, so it sits a steady distance below the land everywhere;
#  - a stone sea wall with a coping along the shore, and a low ink railing on top, open where the pier starts;
#  - a wooden pier from the foot of 8th Ave: planks, pilings, side railings, a wider platform at the end with his street lamp (from his furniture sheet);
#  - the shoes can walk out on the pier and jump on it, but can't go into the water;
#  - his map gets the water and the pier drawn into its empty corner (under his drawing, so none of his lines change).
#  Everything here except the lamp is DERIVED placeholder art drawn in code (water, wall, railing, pier), not his drawings.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)

# 1) the water and pier shapes, before the ground is built
pre=r'''// ---- PIER + WATER (fix_pier): the south edge is water, with a pier at the foot of 8th Ave. PLACEHOLDER art, drawn in code ----
const SHORE_Z=163, WATER_X1=(AVE[1]+AVE[2])/2-0.5, GROUND_Z1=220, WATER_DROP=1.0;
const waterY=x=>-x*0.05-WATER_DROP;                                   // the same slope as the ground (H's -x*0.05), a steady drop below the land
const inWater=(x,z)=>(z>SHORE_Z&&x<WATER_X1)||z>GROUND_Z1;
const PIER={x:AVE[1],hw:2.5,z0:SHORE_Z-0.7,z1:196,ehw:5,ez1:203,y:0};
PIER.y=H(PIER.x,SHORE_Z-0.7)+0.04;                                   // the deck is level, at the height of the land where it starts
const onPier=(x,z)=>(z>=PIER.z0&&z<=PIER.z1&&Math.abs(x-PIER.x)<=PIER.hw)||(z>PIER.z1&&z<=PIER.ez1&&Math.abs(x-PIER.x)<=PIER.ehw);
const pierWalk=(x,z)=>(z>=PIER.z0-1&&z<=PIER.z1+0.5&&Math.abs(x-PIER.x)<=PIER.hw-0.35)||(z>PIER.z1&&z<=PIER.ez1-0.35&&Math.abs(x-PIER.x)<=PIER.ehw-0.35);
globalThis.PIER=PIER;
'''
rep("// street-level ground, a wide sheet so the fog hides its edge\n",pre+"// street-level ground, a wide sheet so the fog hides its edge\n")
# the ground sinks under the water so it never shows through
rep("{const gp=gGeo.attributes.position;for(let i=0;i<gp.count;i++)gp.setY(i,H(gp.getX(i),gp.getZ(i)));}",
    "{const gp=gGeo.attributes.position;for(let i=0;i<gp.count;i++){const x=gp.getX(i),z=gp.getZ(i);gp.setY(i,inWater(x,z)?waterY(x)-1.5:H(x,z))}}   // PIER: under the water the ground sinks")
# 2) standing: the deck on the pier, the water's top in the water (birds that land there float)
rep("  return H(x,z)+lift;\n}","  if(onPier(x,z))return PIER.y;\n  if(inWater(x,z))return waterY(x);\n  return H(x,z)+lift;\n}")
# 3) the shoes stay out of the water: a step into it is undone, one direction at a time, so they slide along the wall or the railing
rep("    P.x+=fx*WALK*dir*dt/SUB; P.z+=fz*WALK*dir*dt/SUB;",
    "    const _ox=P.x,_oz=P.z;\n    P.x+=fx*WALK*dir*dt/SUB; P.z+=fz*WALK*dir*dt/SUB;")
rep("    if(!INTERIOR.on){P.x=clamp(P.x,edgeWestMin(P.z),WX1-2);P.z=clamp(P.z,PARK_Z0,CEM_Z+66);}else interiorStep();",
    "    if(!INTERIOR.on){P.x=clamp(P.x,edgeWestMin(P.z),WX1-2);P.z=clamp(P.z,PARK_Z0,CEM_Z+66);\n"
    "      const wet=(x,z)=>z>SHORE_Z-0.45&&!pierWalk(x,z)&&(x<WATER_X1+0.4||z>GROUND_Z1-0.5);   // PIER: the water's edge, kept a little off the wall\n"
    "      if(wet(P.x,P.z)){if(!wet(P.x,_oz))P.z=_oz;else if(!wet(_ox,P.z))P.x=_ox;else{P.x=_ox;P.z=_oz}}\n"
    "    }else interiorStep();")

# 4) the scene pieces
js=r'''
// ---- PIER + WATER pieces (fix_pier). PLACEHOLDER: water, sea wall, railings and pier are drawn here, not his art; the lamp is his ----
const PIER_V={t:0};
(function pierSetup(){
  const INK='#1a1a1a';
  let sd=7;const rr=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646};
  const canvasTex=(W,Hh,draw,rx,ry)=>{const c=document.createElement('canvas');c.width=W;c.height=Hh;const g=c.getContext('2d');draw(g,W,Hh);
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;if(rx)t.repeat.set(rx,ry||1);return t};
  // water: a soft teal with little wave strokes; a second, sparser sheet of ink waves drifts over it the other way
  const waveMarks=(g,W,Hh,n,col,lw,sz)=>{g.strokeStyle=col;g.lineWidth=lw;g.lineCap='round';
    for(let i=0;i<n;i++){const x=rr()*W,y=rr()*Hh,w=sz*(0.6+rr()*0.8);g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x-w/2,y-w*0.45,x,y);g.quadraticCurveTo(x+w/2,y-w*0.45,x+w,y);g.stroke();
      for(const dx of [-W,W])for(const dy of [-Hh,Hh,0]){if(x+dx<-w||x+dx>W+w)continue}}};
  const baseT=canvasTex(256,256,(g,W,Hh)=>{g.fillStyle='#93bfc2';g.fillRect(0,0,W,Hh);
    for(let i=0;i<900;i++){g.fillStyle='rgba(26,60,70,'+(rr()*0.07).toFixed(3)+')';g.fillRect(rr()*W,rr()*Hh,1+rr()*2,1+rr()*2)}
    waveMarks(g,W,Hh,26,'#6e9ea4',3,14)});
  const inkT=canvasTex(256,256,(g,W,Hh)=>{waveMarks(g,W,Hh,9,'rgba(26,26,26,0.55)',2.5,12);waveMarks(g,W,Hh,10,'rgba(255,255,255,0.7)',2.5,10)});
  const sheet=(x0,x1,z0,z1,y0,map,mat)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0,8,1);g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,0,(z0+z1)/2);
    const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){p.setY(i,waterY(p.getX(i))+y0);uv.setXY(i,p.getX(i)/9,-p.getZ(i)/9)}
    const m=new THREE.Mesh(g,mat);scene.add(m);return m};
  const wBase=new THREE.MeshBasicMaterial({map:baseT}), wInk=new THREE.MeshBasicMaterial({map:inkT,transparent:true,depthWrite:false});
  const areas=[[-380,WATER_X1,SHORE_Z,560],[WATER_X1,420,GROUND_Z1,560]];
  for(const [x0,x1,z0,z1] of areas){sheet(x0,x1,z0,z1,0,baseT,wBase);sheet(x0,x1,z0,z1,0.015,inkT,wInk)}
  PIER_V.tex=[baseT,inkT];
  // the sea wall: stone blocks from under the water up to the land, along every shore
  const stoneT=canvasTex(256,128,(g,W,Hh)=>{g.fillStyle='#c9c0ad';g.fillRect(0,0,W,Hh);g.strokeStyle=INK;g.lineWidth=3;
    const rows=3,rh=Hh/rows;for(let r=0;r<rows;r++){const off=r%2?W/8:0;for(let x=-off;x<W;x+=W/4){g.fillStyle=['#c9c0ad','#bdb39f','#d3cbb9'][(r+Math.round(x))%3];g.fillRect(x+2,r*rh+2,W/4-4,rh-4);g.strokeRect(x+2,r*rh+2,W/4-4,rh-4)}}
    g.fillStyle='rgba(60,90,80,0.35)';g.fillRect(0,Hh*0.82,W,Hh*0.18)},1,1);
  const wallMat=new THREE.MeshBasicMaterial({map:stoneT,side:THREE.DoubleSide});
  const copeMat=new THREE.MeshBasicMaterial({color:0xd8d0bf});
  const strip=(pts,topF,botF,mat,uvK)=>{   // a vertical strip through pts [[x,z]...], top and bottom heights from functions
    const pos=[],uvs=[],idx=[];let run=0;
    pts.forEach(([x,z],i)=>{if(i)run+=Math.hypot(x-pts[i-1][0],z-pts[i-1][1]);const t=topF(x,z),b=botF(x,z);pos.push(x,t,z,x,b,z);uvs.push(run/uvK,1,run/uvK,(t-b)>0?1-(t-b)/(uvK*0.5):0);
      if(i){const a=(i-1)*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(idx);
    const m=new THREE.Mesh(g,mat);scene.add(m);return m};
  const line=(x0,z0,x1,z1,n)=>Array.from({length:n+1},(_,i)=>[x0+(x1-x0)*i/n,z0+(z1-z0)*i/n]);
  const landTop=(x,z)=>H(x,z)+0.03, wBot=(x)=>waterY(x)-0.3;
  const shoreW=line(-380,SHORE_Z,WATER_X1,SHORE_Z,400), sideE=line(WATER_X1,SHORE_Z,WATER_X1,GROUND_Z1,80), shoreS=line(WATER_X1,GROUND_Z1,420,GROUND_Z1,300);
  for(const pts of [shoreW,sideE,shoreS]){strip(pts,landTop,(x)=>wBot(x),wallMat,2.4)}
  // the coping: a flat stone lip on top of the wall, so the land ends in a clean edge
  const cope=(pts,dx,dz)=>{const pos=[],idx=[];pts.forEach(([x,z],i)=>{const y=H(x,z)+0.05;pos.push(x-dx,y,z-dz,x+dx*0.1,y,z+dz*0.1);if(i){const a=(i-1)*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xd8d0bf,side:THREE.DoubleSide}));scene.add(m);
    const lp=[];pts.forEach(([x,z])=>lp.push(new THREE.Vector3(x+dx*0.1,H(x,z)+0.06,z+dz*0.1)));scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(lp),new THREE.LineBasicMaterial({color:0x1a1a1a})))};
  cope(shoreW,0,0.6);cope(sideE,0.6,0);cope(shoreS,0,0.6);
  // the shore railing: a strip of posts and two rails, see-through between them; open where the pier begins
  const railT=canvasTex(128,64,(g,W,Hh)=>{g.clearRect(0,0,W,Hh);g.fillStyle='#4a4038';g.strokeStyle=INK;g.lineWidth=3;
    g.fillRect(4,6,10,Hh-6);g.strokeRect(4,6,10,Hh-6);g.fillRect(0,6,W,8);g.strokeRect(-2,6,W+4,8);g.fillRect(0,30,W,6);g.strokeRect(-2,30,W+4,6)},1,1);
  const railMat=new THREE.MeshBasicMaterial({map:railT,transparent:true,alphaTest:0.4,side:THREE.DoubleSide});
  const RH=0.62, gap=[PIER.x-PIER.hw,PIER.x+PIER.hw];
  const railZ=SHORE_Z-0.35;
  strip(line(-185,railZ,gap[0],railZ,240),(x,z)=>H(x,z)+RH,(x,z)=>H(x,z),railMat,1.6);
  strip(line(gap[1],railZ,WATER_X1-0.35,railZ,120),(x,z)=>H(x,z)+RH,(x,z)=>H(x,z),railMat,1.6);
  strip(line(WATER_X1-0.35,railZ,WATER_X1-0.35,GROUND_Z1-0.3,40),(x,z)=>H(x,z)+RH,(x,z)=>H(x,z),railMat,1.6);
  // the pier: plank deck, a fascia board along its edges, pilings into the water, railings, the end platform
  const plankT=canvasTex(256,256,(g,W,Hh)=>{g.fillStyle='#b8875a';g.fillRect(0,0,W,Hh);const n=8,ph=Hh/n;
    for(let i=0;i<n;i++){g.fillStyle=['#b8875a','#ad7d52','#c29365'][i%3];g.fillRect(0,i*ph,W,ph);g.strokeStyle='rgba(60,35,15,0.35)';g.lineWidth=1.5;
      for(let k=0;k<5;k++){const y=i*ph+4+rr()*(ph-8);g.beginPath();g.moveTo(rr()*W*0.3,y);g.lineTo(W*0.5+rr()*W*0.5,y+(rr()-0.5)*3);g.stroke()}
      g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.moveTo(0,i*ph);g.lineTo(W,i*ph);g.stroke();
      g.fillStyle=INK;for(const x of [W*0.1,W*0.9]){g.beginPath();g.arc(x,i*ph+ph*0.3,2.2,0,7);g.arc(x,i*ph+ph*0.7,2.2,0,7);g.fill()}}});
  const woodMat=new THREE.MeshBasicMaterial({color:0x8a5a33}), deckMat=new THREE.MeshBasicMaterial({map:plankT});
  const box=(w,h,d,x,y,z,mat)=>{const m=inkLine(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat));m.position.set(x,y,z);scene.add(m);return m};
  const deck=(x0,x1,z0,z1)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-Math.PI/2);const uv=g.attributes.uv,p=g.attributes.position;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(p.getX(i)+(x0+x1)/2)/(x1-x0)*((x1-x0)/5),(p.getZ(i)+(z0+z1)/2)/2.5);
    const m=new THREE.Mesh(g,deckMat);m.position.set((x0+x1)/2,PIER.y,(z0+z1)/2);scene.add(m);
    box(x1-x0+0.1,0.22,z1-z0+0.1,(x0+x1)/2,PIER.y-0.13,(z0+z1)/2,woodMat)};   // the deck's thickness, with ink edges
  const X=PIER.x;
  deck(X-PIER.hw,X+PIER.hw,PIER.z0,PIER.z1);deck(X-PIER.ehw,X+PIER.ehw,PIER.z1,PIER.ez1);
  const pileTop=PIER.y-0.2, pile=(x,z)=>{const b=waterY(x)-0.4;box(0.32,pileTop-b,0.32,x,(pileTop+b)/2,z,woodMat)};
  for(let z=PIER.z0+1.5;z<PIER.z1;z+=3){pile(X-PIER.hw+0.2,z);pile(X+PIER.hw-0.2,z)}
  for(const x of [-PIER.ehw+0.2,-PIER.ehw/2,0,PIER.ehw/2,PIER.ehw-0.2])for(const z of [PIER.z1+0.3,PIER.ez1-0.2])pile(X+x,z);
  // railings on the pier: posts every 2.5, a top rail and a middle rail, in dark wood with ink edges
  const railMatW=new THREE.MeshBasicMaterial({color:0x6b4528});
  const pierRail=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/2.5)),ang=Math.atan2(x1-x0,z1-z0);
    for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;box(0.12,RH,0.12,x,PIER.y+RH/2,z,railMatW)}
    for(const h of [RH-0.04,RH*0.5]){const m=box(0.08,0.07,L,(x0+x1)/2,PIER.y+h,(z0+z1)/2,railMatW);m.rotation.y=ang}};
  const hw=PIER.hw-0.06, ehw=PIER.ehw-0.06;
  pierRail(X-hw,PIER.z0+0.6,X-hw,PIER.z1);pierRail(X+hw,PIER.z0+0.6,X+hw,PIER.z1);
  pierRail(X-ehw,PIER.z1,X-hw,PIER.z1);pierRail(X+hw,PIER.z1,X+ehw,PIER.z1);
  pierRail(X-ehw,PIER.z1,X-ehw,PIER.ez1-0.06);pierRail(X+ehw,PIER.z1,X+ehw,PIER.ez1-0.06);pierRail(X-ehw,PIER.ez1-0.06,X+ehw,PIER.ez1-0.06);
  // a life ring on the end railing (drawn here)
  const ringT=canvasTex(128,128,(g)=>{g.clearRect(0,0,128,128);g.lineWidth=22;for(let i=0;i<8;i++){g.strokeStyle=i%2?'#f3eee4':'#c25b4a';g.beginPath();g.arc(64,64,44,i*Math.PI/4,(i+1)*Math.PI/4);g.stroke()}
    g.strokeStyle=INK;g.lineWidth=4;g.beginPath();g.arc(64,64,56,0,7);g.stroke();g.beginPath();g.arc(64,64,32,0,7);g.stroke()});
  const ring=new THREE.Mesh(new THREE.PlaneGeometry(0.7,0.7),new THREE.MeshBasicMaterial({map:ringT,transparent:true,alphaTest:0.3,side:THREE.DoubleSide}));
  ring.position.set(X+1.6,PIER.y+0.42,PIER.ez1-0.14);scene.add(ring);
  // his street lamp (furniture sheet) on each end corner
  const lampAt=(x,z)=>{const L=FURN_CARDS.lampA;if(!L)return;const m=new THREE.Mesh(L.geometry,L.material);m.position.set(x,PIER.y,z);scene.add(m);(PIER_V.lamps=PIER_V.lamps||[]).push(m)};
  lampAt(X-PIER.ehw+0.5,PIER.ez1-0.5);lampAt(X+PIER.ehw-0.5,PIER.ez1-0.5);
  PIER.ok=true;
})();
function pierFrame(dt){
  PIER_V.t+=dt;const t=PIER_V.t;if(!PIER_V.tex)return;
  PIER_V.tex[0].offset.set(t*0.006,Math.sin(t*0.4)*0.01);
  PIER_V.tex[1].offset.set(-t*0.012,Math.cos(t*0.33)*0.015);
  if(PIER_V.lamps)for(const m of PIER_V.lamps)m.quaternion.copy(cam.quaternion);   // his lamp is a flat card: it faces the camera, as on the street
}
'''
rep("const talkers=[",js+"const talkers=[")
rep("  treehouseFrame();   // TREEHOUSE","  treehouseFrame();   // TREEHOUSE\n  pierFrame(Math.min(0.05,1/60));   // PIER: the water drifts")
# 5) his map: water and the pier drawn into the empty corner, under his drawing
rep("  if(hudImg){g.imageSmoothingQuality='high';g.drawImage(hudImg,0,0,S,S);return c}",
"""  if(hudImg){
    // PIER: the water and the pier go into the map's empty corner first, so his drawing stays on top, untouched (DERIVED, drawn here)
    const wz=hudZ(SHORE_Z), wx=hudX(WATER_X1);
    g.fillStyle='#93bfc2';g.fillRect(0,wz,wx,S-wz);
    g.strokeStyle='#6e9ea4';g.lineWidth=2*S/1024;let sd=5;const rr=()=>{sd=(sd*16807)%2147483647;return (sd-1)/2147483646};
    for(let i=0;i<70;i++){const x=rr()*wx,y=wz+rr()*(S-wz),w=6*S/1024;g.beginPath();g.moveTo(x-w,y);g.quadraticCurveTo(x-w/2,y-w*0.5,x,y);g.quadraticCurveTo(x+w/2,y-w*0.5,x+w,y);g.stroke()}
    g.imageSmoothingQuality='high';g.drawImage(hudImg,0,0,S,S);
    const px0=hudX(PIER.x-PIER.hw),px1=hudX(PIER.x+PIER.hw),ex0=hudX(PIER.x-PIER.ehw),ex1=hudX(PIER.x+PIER.ehw),pz0=hudZ(SHORE_Z)-4*S/1024,pz1=hudZ(PIER.z1),ez1=hudZ(PIER.ez1);
    g.fillStyle='#b8875a';g.strokeStyle='#1a1a1a';g.lineWidth=3*S/1024;
    g.beginPath();g.moveTo(px0,pz0);g.lineTo(px1,pz0);g.lineTo(px1,pz1);g.lineTo(ex1,pz1);g.lineTo(ex1,ez1);g.lineTo(ex0,ez1);g.lineTo(ex0,pz1);g.lineTo(px0,pz1);g.closePath();g.fill();g.stroke();
    g.lineWidth=1.2*S/1024;for(let z=pz0+5*S/1024;z<ez1;z+=5*S/1024){const a=z<pz1?px0:ex0,b=z<pz1?px1:ex1;g.beginPath();g.moveTo(a,z);g.lineTo(b,z);g.stroke()}
    return c}""")
open(dst,'w').write(s);print('pier in:',dst)

# 6) Owner (20 Dec): "there needs to be opening to water here" — the brownstone row south of 3rd St walled the water off.
#    The row opens at the foot of 7th Ave and of 8th Ave (the pier), each the width of the avenue and its sidewalks, and a paved walk
#    runs from the 3rd St sidewalk to the sea wall in each opening.
s=open(dst).read()
OPEN=r'''const WATER_OPENINGS=[AVE[0],AVE[1]].map(x=>[x-RD_HALF_A-SWALK_W,x+RD_HALF_A+SWALK_W]);   // PIER: openings in the south row, down to the water
for(const [a,b] of WATER_OPENINGS)swRect(a,b,SZ[5]+RD_HALF_S+SWALK_W,SHORE_Z-0.05);            // a paved walk from the 3rd St sidewalk to the sea wall
'''
a="const swGeo"
assert s.count(a)==1; s=s.replace(a,OPEN+a)
a="  for(const L of EDGE_LOTS){\n    const y0=H(L.x,L.z);"
assert s.count(a)==1
s=s.replace(a,"  for(let i=EDGE_LOTS.length-1;i>=0;i--){const L=EDGE_LOTS[i];if(L.nz===-1&&L.z>SZ[5]&&WATER_OPENINGS.some(([p,q])=>L.x+L.w/2>p+0.3&&L.x-L.w/2<q-0.3))EDGE_LOTS.splice(i,1)}   // PIER: the row opens to the water\n"+a)
open(dst,'w').write(s);print('openings in')
