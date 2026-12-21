# Owner (20 Dec, 23:11): "there should be a small sidewalk running along the fence. on other side of fence is some rocks and the continuation
# of water". West of the 7th Ave grass strip's fence: a bank of rocks about 5 units wide, then the water, which carries on north from
# the beach along the whole west side. (The small sidewalk is in fix_edgegrass.) PLACEHOLDER art drawn in code: rocks, gravel, water.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
rep("const inWater=(x,z)=>(",
    "const WEST_FENCE_X=AVE[0]-RD_HALF_A-SWALK_W-8, WEST_WATER_X=WEST_FENCE_X-5;   /* WEST WATER: the fence line (EDGE_GRASS_D=8 out from the sidewalk) and the water's edge */\n"
    "const inWater=(x,z)=>(x<WEST_WATER_X&&z<BEACH_Z0)||(")
rep("const areas=[[-380,WATER_X1,SHORE_Z,560],[WATER_X1,420,GROUND_Z1,560]];",
    "const areas=[[-380,WATER_X1,SHORE_Z,560],[WATER_X1,420,GROUND_Z1,560],[-380,WEST_WATER_X,-340,SHORE_Z]];   /* WEST WATER: the sea carries on north along the west side */")
rep("  PIER.ok=true;\n})();",
r'''  /* WEST WATER: gravel and a bank of rocks between the fence and the water */
  {const RZ0=PARK_ZN-13, RZ1=BEACH_Z0+0.5, GX0=WEST_WATER_X+0.6, GX1=WEST_FENCE_X-0.25;
   const gravT=canvasTex(256,256,(g,W,Hh)=>{g.fillStyle='#b9b2a4';g.fillRect(0,0,W,Hh);
     for(let i=0;i<1800;i++){const v=110+Math.floor(rr()*90);g.fillStyle='rgba('+v+','+(v-4)+','+(v-12)+','+(0.25+rr()*0.5).toFixed(2)+')';g.fillRect(rr()*W,rr()*Hh,1+rr()*3,1+rr()*2)}
     g.strokeStyle='rgba(26,26,26,0.35)';g.lineWidth=1.3;for(let i=0;i<40;i++){const x=rr()*W,y=rr()*Hh,r=2+rr()*4;g.beginPath();g.ellipse(x,y,r*1.3,r,rr()*3,0,7);g.stroke()}},1,1);
   {const nz=Math.ceil((RZ1-RZ0)/2),g=new THREE.PlaneGeometry(GX1-GX0,RZ1-RZ0,3,nz);g.rotateX(-Math.PI/2);g.translate((GX0+GX1)/2,0,(RZ0+RZ1)/2);
    const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,H(x,z)+0.03);uv.setXY(i,x/4,-z/4)}
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:gravT}));m.userData.seeFlat=true;scene.add(m)}
   // boulders: flat-coloured stones, lighter on top, darker on the sides, each with an ink outline (a slightly bigger dark shell)
   const geo=new THREE.DodecahedronGeometry(1,0).toNonIndexed(),pn=geo.attributes.normal,cols=[];
   for(let i=0;i<pn.count;i++){const ny=pn.getY(i),nx=pn.getX(i),k=0.72+0.3*Math.max(0,ny)+0.08*nx;cols.push(k,k,k)}
   geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));
   const N=520, rock=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({vertexColors:true}),N), ink=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color:0x1a1a1a,side:THREE.BackSide}),N);
   const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),S=new THREE.Vector3(),V=new THREE.Vector3(),C=new THREE.Color(),tones=[0x9c968b,0x8d877c,0xa8a294,0x857a6c,0x96907f];
   const gy=(x,z)=>{const h=H(x,z),w=waterY(x)-0.7;if(x>=WEST_WATER_X+0.8)return h;if(x<=WEST_WATER_X-1.2)return w;const t=(x-(WEST_WATER_X-1.2))/2;return w+(h-w)*t};
   for(let i=0;i<N;i++){
     const u=Math.pow(rr(),1.6), x=WEST_WATER_X-1.4+u*(GX1-0.3-(WEST_WATER_X-1.4)), z=RZ0+rr()*(RZ1-RZ0);
     const s=0.75*(0.3+Math.pow(rr(),2)*1.0)*(1.15-0.5*u);   /* a bit smaller: "some rocks" */
     S.set(s*(0.8+0.5*rr()),s*(0.45+0.3*rr()),s*(0.8+0.5*rr()));E.set(rr()*0.5,rr()*6.28,rr()*0.5);Q.setFromEuler(E);
     V.set(x,gy(x,z)+S.y*0.35,z);M.compose(V,Q,S);rock.setMatrixAt(i,M);
     S.multiplyScalar(1.09);M.compose(V,Q,S);ink.setMatrixAt(i,M);
     C.setHex(tones[Math.floor(rr()*tones.length)]);rock.setColorAt(i,C)}
   for(const m of [ink,rock]){m.frustumCulled=false;m.userData.seeFlat=true;scene.add(m)}
  }
  PIER.ok=true;
})();''')
open(dst,'w').write(s);print('west water in:',dst)
