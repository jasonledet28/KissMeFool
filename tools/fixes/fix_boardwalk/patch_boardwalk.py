# Owner (20 Dec, 23:08, at the foot of 7th Ave by the beach): "there should be boardwalk here that leads to the pier, we can put a pier
# here too. remove those buidings in the water"
#  - edge buildings whose backs stood in the water (the second row behind the skate lot) are taken away;
#  - a wooden boardwalk runs along the shore, over the water's edge, from the 7th Ave walk to the 8th Ave pier. It follows the land's
#    slope, opens onto the land along its whole north side (the sea-wall railing there is gone), and has a railing on the water side
#    east of the beach;
#  - a second pier, like the first, goes out from the boardwalk at the foot of 7th Ave.
# PLACEHOLDER art drawn in code (deck, posts, railings), like the first pier; the lamps are his.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
# 1) shapes, next to PIER
rep("globalThis.PIER=PIER;",
r'''globalThis.PIER=PIER;
/* BOARDWALK (fix_boardwalk): along the shore from the 7th Ave walk to the pier; a second pier at the foot of 7th Ave */
const BW={x0:AVE[0]-RD_HALF_A-SWALK_W,x1:PIER.x-PIER.hw+0.02,z0:SHORE_Z-0.7,z1:SHORE_Z+3.6};
const bwY=x=>H(x,SHORE_Z-0.7)+0.04;
const PIER2={x:AVE[0]+1,hw:2.5,z0:BW.z1-0.02,z1:BW.z1+26,ehw:5,ez1:BW.z1+33,y:0};PIER2.y=bwY(PIER2.x);
const onBW=(x,z)=>x>=BW.x0&&x<=BW.x1&&z>=BW.z0&&z<=BW.z1;
const onP2=(x,z)=>(z>=PIER2.z0&&z<=PIER2.z1&&Math.abs(x-PIER2.x)<=PIER2.hw)||(z>PIER2.z1&&z<=PIER2.ez1&&Math.abs(x-PIER2.x)<=PIER2.ehw);
const walkBW=(x,z)=>(x>=BW.x0-0.5&&x<=BW.x1+1&&z>=BW.z0-1&&z<=BW.z1-0.35)||(z>=PIER2.z0-0.5&&z<=PIER2.z1+0.5&&Math.abs(x-PIER2.x)<=PIER2.hw-0.35)||(z>PIER2.z1&&z<=PIER2.ez1-0.35&&Math.abs(x-PIER2.x)<=PIER2.ehw-0.35);
const pierY=(x,z)=>onP2(x,z)?PIER2.y:onBW(x,z)?bwY(x):PIER.y;
globalThis.BW=BW;globalThis.PIER2=PIER2;''')
rep("const onPier=(x,z)=>(","const onPier=(x,z)=>onBW(x,z)||onP2(x,z)||(")
rep("const pierWalk=(x,z)=>(","const pierWalk=(x,z)=>walkBW(x,z)||(")
rep("  if(onPier(x,z))return PIER.y;","  if(onPier(x,z))return pierY(x,z);   /* BOARDWALK: each deck its own height */")
rep("  const onSand=inBeach(P.x,P.z)&&","  const onSand=inBeach(P.x,P.z)&&!onPier(P.x,P.z)&&")
# 2) the sea-wall railing between the beach and the pier gives way to the boardwalk; the pier's west railing opens where it meets it
rep("  strip(line(BEACH_X1,railZ,gap[0],railZ,200),(x,z)=>H(x,z)+RH,(x,z)=>H(x,z),railMat,1.6);",
    "  /* BOARDWALK: no sea-wall railing between the beach and the pier, the boardwalk is there */")
rep("  pierRail(X-hw,PIER.z0+0.6,X-hw,PIER.z1);","  pierRail(X-hw,BW.z1,X-hw,PIER.z1);   /* BOARDWALK: open where the boardwalk joins */")
# 3) buildings in the water go
rep("// PIER: the row opens to the water\n",
    "// PIER: the row opens to the water\n"
    "  for(let i=EDGE_LOTS.length-1;i>=0;i--){const L=EDGE_LOTS[i],back=L.z+L.d/2,x=L.x;if(L.nz===-1&&back>(x<BEACH_X1?Math.min(beachW(x),SHORE_Z):SHORE_Z)-0.6)EDGE_LOTS.splice(i,1)}   /* BOARDWALK: no buildings in the water */\n"
    "  for(let i=solids.length-1;i>=0;i--){const q=solids[i];if(q.hx===0.12&&q.z>SZ[5]+8)solids.splice(i,1)}   /* BOARDWALK: the skate lot's side slots went with its back row */\n")
# 4) build it, inside the pier's setup (box, deckMat, woodMat, railMatW, RH, FURN_CARDS in scope)
rep("  PIER.ok=true;\n})();",
r'''  /* BOARDWALK build */
  {const INKM=new THREE.LineBasicMaterial({color:0x1a1a1a});
   const sl=(pts)=>{const g=new THREE.BufferGeometry().setFromPoints(pts.map(p=>new THREE.Vector3(...p)));const l=new THREE.Line(g,INKM);l.userData.seeFlat=true;scene.add(l)};
   // the deck: planks across the walk, following the land's slope
   const n=Math.ceil((BW.x1-BW.x0)/2),pos=[],uv=[],idx=[];
   for(let i=0;i<=n;i++){const x=BW.x0+(BW.x1-BW.x0)*i/n,y=bwY(x);for(const z of [BW.z0,BW.z1]){pos.push(x,y,z);uv.push(z/5,x/2.5)}
     if(i){const a=(i-1)*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);
   const dm=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:deckMat.map,side:THREE.DoubleSide}));dm.userData.seeFlat=true;scene.add(dm);
   // the deck's edge board on the water side, and its ink lines
   const fp=[],fi=[];for(let i=0;i<=n;i++){const x=BW.x0+(BW.x1-BW.x0)*i/n,y=bwY(x);fp.push(x,y,BW.z1,x,y-0.26,BW.z1);if(i){const a=(i-1)*2;fi.push(a,a+1,a+2,a+1,a+3,a+2)}}
   {const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));fg.setIndex(fi);const m=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:0x8a5a33,side:THREE.DoubleSide}));scene.add(m)}
   const edgePts=(z,dy)=>{const a=[];for(let i=0;i<=n;i++){const x=BW.x0+(BW.x1-BW.x0)*i/n;a.push([x,bwY(x)+dy,z])}return a};
   sl(edgePts(BW.z1,0.005));sl(edgePts(BW.z1,-0.26));sl(edgePts(BW.z0+0.01,0.005));
   sl([[BW.x0,bwY(BW.x0)+0.005,BW.z0],[BW.x0,bwY(BW.x0)+0.005,BW.z1]]);
   // posts down to the sand or the water
   const bot=(x,z)=>(x<BEACH_X1&&z<beachW(x))?sandY(x,z)-0.1:waterY(x)-0.4;
   const post=(x,z,top)=>{const b=bot(x,z);if(top-b>0.05)box(0.3,top-b,0.3,x,(top+b)/2,z,woodMat)};
   for(let x=BW.x0+1;x<BW.x1;x+=3)post(x,BW.z1-0.2,bwY(x)-0.2);
   // railing on the water side, east of the beach (sloped with the deck), leaving the second pier's mouth open
   const rail=(x0,x1,z,yAt)=>{const m=Math.max(1,Math.round((x1-x0)/2.5));
     for(let i=0;i<=m;i++){const x=x0+(x1-x0)*i/m;box(0.12,RH,0.12,x,yAt(x)+RH/2,z,railMatW)}
     for(let i=0;i<m;i++){const xa=x0+(x1-x0)*i/m,xb=x0+(x1-x0)*(i+1)/m,L=xb-xa;
       for(const h of [RH-0.04,RH*0.5]){const dy=yAt(xb)-yAt(xa),r=box(0.08,0.07,Math.hypot(L,dy),(xa+xb)/2,(yAt(xa)+yAt(xb))/2+h,z,railMatW);r.rotation.order='YXZ';r.rotation.set(-Math.atan2(dy,L),Math.PI/2,0)}}};
   rail(BEACH_X1,BW.x1,BW.z1-0.06,bwY);
   // the second pier: flat deck at the boardwalk's height where it leaves it, end platform, posts, railings, his lamps, a life ring
   const P=PIER2,X=P.x,Y=P.y;
   const deck2=(x0,x1,z0,z1)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-Math.PI/2);const u=g.attributes.uv,p=g.attributes.position;
     for(let i=0;i<u.count;i++)u.setXY(i,(p.getX(i)+(x0+x1)/2)/5,(p.getZ(i)+(z0+z1)/2)/2.5);
     const m=new THREE.Mesh(g,deckMat);m.position.set((x0+x1)/2,Y,(z0+z1)/2);scene.add(m);box(x1-x0+0.1,0.22,z1-z0+0.1,(x0+x1)/2,Y-0.13,(z0+z1)/2,woodMat)};
   deck2(X-P.hw,X+P.hw,P.z0,P.z1);deck2(X-P.ehw,X+P.ehw,P.z1,P.ez1);
   for(let z=P.z0+1.5;z<P.z1;z+=3){post(X-P.hw+0.2,z,Y-0.2);post(X+P.hw-0.2,z,Y-0.2)}
   for(const dx of [-P.ehw+0.2,-P.ehw/2,0,P.ehw/2,P.ehw-0.2])for(const z of [P.z1+0.3,P.ez1-0.2])post(X+dx,z,Y-0.2);
   const flat=()=>Y, railZ2=(x,z0,z1)=>{const m=Math.max(1,Math.round((z1-z0)/2.5));for(let i=0;i<=m;i++)box(0.12,RH,0.12,x,Y+RH/2,z0+(z1-z0)*i/m,railMatW);
     for(const h of [RH-0.04,RH*0.5])box(0.08,0.07,z1-z0,x,Y+h,(z0+z1)/2,railMatW)};
   const hw=P.hw-0.06,ehw=P.ehw-0.06;
   railZ2(X-hw,P.z0+0.3,P.z1);railZ2(X+hw,P.z0+0.3,P.z1);railZ2(X-ehw,P.z1,P.ez1-0.06);railZ2(X+ehw,P.z1,P.ez1-0.06);
   rail(X-ehw,X-hw,P.z1,flat);rail(X+hw,X+ehw,P.z1,flat);rail(X-ehw,X+ehw,P.ez1-0.06,flat);
   const L=FURN_CARDS.lampA;if(L)for(const dx of [-P.ehw+0.5,P.ehw-0.5]){const m=new THREE.Mesh(L.geometry,L.material);m.position.set(X+dx,Y,P.ez1-0.5);scene.add(m);(PIER_V.lamps=PIER_V.lamps||[]).push(m)}
  }
  PIER.ok=true;
})();''')
# 5) his map: the boardwalk and the second pier, drawn like the first pier
a="g.lineWidth=1.2*S/1024;for(let z=pz0+5*S/1024;z<ez1;z+=5*S/1024){const a=z<pz1?px0:ex0,b=z<pz1?px1:ex1;g.beginPath();g.moveTo(a,z);g.lineTo(b,z);g.stroke()}\n    return c}"
rep(a,a.replace("\n    return c}",r'''
    /* BOARDWALK on the map */
    {g.fillStyle='#b8875a';g.strokeStyle='#1a1a1a';g.lineWidth=3*S/1024;
     const bx0=hudX(BW.x0),bx1=hudX(BW.x1),bz0=hudZ(BW.z0),bz1=hudZ(BW.z1);g.fillRect(bx0,bz0,bx1-bx0,bz1-bz0);g.strokeRect(bx0,bz0,bx1-bx0,bz1-bz0);
     const P=PIER2,q0=hudX(P.x-P.hw),q1=hudX(P.x+P.hw),e0=hudX(P.x-P.ehw),e1=hudX(P.x+P.ehw),z0=hudZ(P.z0),z1=hudZ(P.z1),z2=hudZ(P.ez1);
     g.beginPath();g.moveTo(q0,z0);g.lineTo(q1,z0);g.lineTo(q1,z1);g.lineTo(e1,z1);g.lineTo(e1,z2);g.lineTo(e0,z2);g.lineTo(e0,z1);g.lineTo(q0,z1);g.closePath();g.fill();g.stroke();}
    return c}'''))
open(dst,'w').write(s);print('boardwalk in:',dst)
