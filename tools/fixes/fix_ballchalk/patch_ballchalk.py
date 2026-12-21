# Owner (20 Dec, 23:49): "baseball field lines should be wide white chalk lines"
# The ballfields' thin black ink lines (the base path diamond, the base squares, the plate outline) are replaced by wide white chalk,
# marked the way a real field is: foul lines from home plate past first and third base out to the grass, and a batter's box each side
# of the plate. The bases and the plate are 3D already (fix_parkfields). PLACEHOLDER marks drawn here.
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
rep("""  parkLine([home,first,second,third],true,PARK_LIFT+0.02);
  for(const b of [first,second,third])parkLine([[b[0]-0.7,b[1]-0.7],[b[0]+0.7,b[1]-0.7],[b[0]+0.7,b[1]+0.7],[b[0]-0.7,b[1]+0.7]],true,PARK_LIFT+0.025);""",
"""  /* BALL CHALK (owner): wide white chalk lines in place of the black ink: foul lines past first and third, and the batter's boxes */
  {const CW=0.16, lift=PARK_LIFT+0.035, pos=[], idx=[];
   // the sand infield is a fan of big flat triangles over rolling ground: chalk on the sand takes the sand's own height there
   const fan=densify([[hx,hz+2.5],[first[0]+2.5,first[1]],[second[0],second[1]-2.5],[third[0]-2.5,third[1]]],true,4);
   let fcx=0,fcz=0;for(const q of fan){fcx+=q[0];fcz+=q[1]}fcx/=fan.length;fcz/=fan.length;const fcy=parkY(fcx,fcz);
   const yAt=(x,z)=>{for(let i=0;i<fan.length;i++){const a=fan[i],b2=fan[(i+1)%fan.length];
       const d=(b2[1]-fcz)*(a[0]-fcx)+(fcx-b2[0])*(a[1]-fcz);if(Math.abs(d)<1e-9)continue;
       const l1=((b2[1]-fcz)*(x-fcx)+(fcx-b2[0])*(z-fcz))/d, l2=((fcz-a[1])*(x-fcx)+(a[0]-fcx)*(z-fcz))/d, l0=1-l1-l2;
       if(l0>=-1e-6&&l1>=-1e-6&&l2>=-1e-6)return l0*fcy+l1*parkY(a[0],a[1])+l2*parkY(b2[0],b2[1])+0.035}
     return H(x,z)+lift};
   const strip=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/0.75)),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,px=-uz*CW/2,pz=ux*CW/2;
     for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;for(const sg of [-1,1]){const X=x+px*sg,Z=z+pz*sg;pos.push(X,Math.max(yAt(X,Z),H(X,Z)+lift),Z)}
       if(i){const k=pos.length/3-4;idx.push(k,k+2,k+1,k+1,k+2,k+3)}}};
   const box=(x0,z0,x1,z1)=>{strip([x0-CW/2,z0],[x1+CW/2,z0]);strip([x0-CW/2,z1],[x1+CW/2,z1]);strip([x0,z0],[x0,z1]);strip([x1,z0],[x1,z1])};
   strip([hx,hz],[hx+R*s,hz-R*s]);strip([hx,hz],[hx-R*s,hz-R*s]);
   box(hx+0.95,hz-0.6,hx+2.0,hz+1.4);box(hx-2.0,hz-0.6,hx-0.95,hz+1.4);
   const c=document.createElement('canvas');c.width=64;c.height=64;const g=c.getContext('2d');g.fillStyle='#f8f6ef';g.fillRect(0,0,64,64);
   for(let i=0;i<220;i++){g.fillStyle='rgba(190,170,130,'+(Math.random()*0.35).toFixed(2)+')';g.fillRect(Math.random()*64,Math.random()*64,2,2)}
   const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;
   const uv=[];for(let i=0;i<pos.length;i+=3)uv.push(pos[i]*0.7,pos[i+2]*0.7);
   const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);
   const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide,transparent:true,opacity:0.95,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.userData.seeFlat=true;scene.add(m)}""")
rep("  parkLine([[hx-0.7,hz],[hx+0.7,hz],[hx+0.7,hz+0.7],[hx,hz+1.3],[hx-0.7,hz+0.7]],true,PARK_LIFT+0.025);\n","  /* the plate's ink outline: the plate is 3D now */\n")
open(dst,'w').write(s);print('ball field chalk:',dst)
