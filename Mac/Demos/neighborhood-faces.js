// Kids 09. Coordinates below are the local ink landmarks in the head
// drawings. Project them onto a closed cheek so they turn with the child.
function makeKidFace(head,id){
 const lottie=id==='lottie',giz=id==='giz',frankie=id==='frankie',nell=id==='nell',cass=id==='cass'
 const black=0x271e19,skin=0xfff9ea
 function paint(m,tag=156){paintMesh(m,tag);return m}
 const dot=(parent,color,x,y,z,w,h,d,tag)=>paint(egg(parent,color,x,y,z,w,h,d,20),tag)
 const line=(parent,r,points,color=black,tag)=>paint(path(parent,color,r,points,Math.max(6,points.length*2)),tag)
 const named=(parent,name,...at)=>{const g=group(parent,...at);g.name=name;return g}

 // Round the jaw with a slightly flatter underside on Cass. The cheeks
 // are part of the same surface right up to the sides of the cap.
 const power=cass?2.65:2.24
 const radius=y=>max(0,1-(abs(y)/48)**power)**(1/power)
 const width=y=>51*(cass?1-.036*y/48:1)
 const front=(x,y)=>46*Math.sqrt(max(0,radius(y)**2-(x/width(y))**2))
 const skull=new T.SphereGeometry(1,56,36)
 const coords=skull.attributes.position
 for(let i=0;i<coords.count;i++){
  const y=48*coords.getY(i),f=radius(y)/max(1e-6,hypot(coords.getX(i),coords.getZ(i)))
  coords.setXYZ(i,coords.getX(i)*width(y)*f,y,coords.getZ(i)*46*f)
 }
 const cheek=paint(add(head,new T.Mesh(skull,mat(skin))))
 cheek.name='cheeks'
 if(lottie)cheek.renderOrder=2
 const eyes=[]
 for(const s of [-1,1]){
  const side=s<0?'left':'right'
  // Face and ears use one ink ID so there is no ring through the cheek.
  const ear=named(head,'ear_'+side,49*s,lottie?-12:-9,4)
  ear.rotation.y=s*.28
  const w=lottie?14:cass?12:10
  dot(ear,skin,0,0,0,w,w*.96,9)
  const x=lottie?s*19+3:giz?s*20-2:frankie?s*12+3:nell?s*12-4:s*14+1
  const pivot=named(head,'eye_'+side,x,-8,front(x,-8)+(lottie||giz?0:.45))
  pivot.rotation.y=x/58
  pivot.rotation.x=.14
  const eye=dot(pivot,black,0,0,0,3.75,6.2,lottie||giz?1.5:2.5)
  if(lottie)eye.renderOrder=2
  eyes.push(pivot)
  if(frankie){
   for(const [u,v,r] of [[24,17,1.7],[30,14,1.6],[35,19,1.6],[27,21,1.3]])
    dot(head,black,s*u,-v,front(u,v),r,r,r)
   line(head,1.35,Array.from({length:5},(_,i)=>{
    const x=s*(11+2.3*i),y=3+s*(i-2)*.68
    return V(x,y,front(x,y))
   }))
  }
 }

 // A curved strip follows the cheek or folded cardboard. Horizontal
 // sections let a chin open without detaching a tooth or the lip corners.
 function strip(parent,color,cols,rows,position,tag=156){
  const mesh=paint(add(parent,new T.Mesh(new T.PlaneGeometry(1,1,cols,rows),mat(color))),tag)
  const p=mesh.geometry.attributes.position
  function shape(amount){
   for(let j=0,i=0;j<=rows;j++)for(let k=0;k<=cols;k++){
    const point=position(k/cols,j/rows,amount)
    p.setXYZ(i++,point.x,point.y,point.z)
   }
   p.needsUpdate=true
  }
  shape(0)
  return {mesh,shape}
 }
 const mouth=named(head,'mouth')
 const smile=frankie?[-13,18,21,18,4]:cass?[-7,10,24,21,3.5]:
  giz?[-5,5,28,27,0]:nell?[-10,0,23,24,1.7]:[-6,9,28,27,3]
 const lip=u=>mix(smile[2],smile[3],u)+4*u*(1-u)*smile[4]
 const lips=strip(mouth,black,20,5,(u,v,amount)=>{
  const a=4*u*(1-u),x=mix(smile[0],smile[1],u)+(frankie?0:amount*(u-.5)*5)
  const y=-lip(u)+1.2+(frankie?0:amount*3*a)-v*(2.45+(frankie?11:0)*a**.78+amount*(frankie?4:10)*Math.sqrt(a))
  return V(x,y,front(x,y)+.53)
 })
 // A permanent gap between the two patches is Frankie's missing tooth.
 if(frankie)for(const [a,b] of [[-10,2],[8,15]]){
  strip(mouth,skin,8,2,(u,v)=>{
   const x=mix(a,b,u)+v*((a<0?1:-1)*2+1-2*u)
   const y=-lip((x+13)/31)-.6-v*4.6
   return V(x,y,front(x,y)+1.05)
  })
 }

 let rotor,glasses,reflect
 if(lottie){
  // One piece of folded card. Rotate about the ear rests so an adjustment
  // lifts the lenses without dragging the rear tips off the ears.
  glasses=named(head,'glasses',0,-1,4)
  // The flat white ticks recede toward the hinges as Lottie turns.
  // Use the current head direction, including her own turn during Idle.
  const glints=[],forward=V(),view=V()
  reflect=()=>{
   const facing=-head.getWorldDirection(forward).dot(cam.getWorldDirection(view))
   const amount=ease((facing-.57)/.31)
   for(const tick of glints){
    tick.visible=amount>0
    tick.scale.setScalar(amount)
   }
  }
  const lens=(x,y,z=0)=>V(x,y+1,46-.0078*x*x+z)
  const pos=[],idx=[],edge=new Map()
  function quad(a,b,c,d){
   idx.push(a,b,c,a,c,d,a+1,c+1,b+1,a+1,d+1,c+1)
   for(const [u,v] of [[a,b],[b,c],[c,d],[d,a]]){
    if(!edge.delete(v+':'+u))edge.set(u+':'+v,[u,v])
   }
  }
  for(let x=-44;x<=44;x+=2){
   const lift=6.6*(1-ease(abs(x)/6))
   for(const y of [8.5-.0008*x*x,2,-17+lift,-21.9+lift]){
    pos.push(...lens(x,y).toArray(),...lens(x,y,-1.45).toArray())
   }
   if(x===-44)continue
   const a=pos.length/3-16
   for(const i of [a,a+2,a+4]){
    if(i===a+2&&abs(x-1)>6&&abs(x-1)<38)continue
    quad(i,i+2,i+10,i+8)
   }
  }
  for(const [a,b] of edge.values())idx.push(a,a+1,b+1,a,b+1,b)
  const card=new T.BufferGeometry()
  card.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  card.setIndex(idx)
  paint(add(glasses,new T.Mesh(card,mat(skin))),173).name='paper frame'
  for(const s of [-1,1]){
   // Filter the eye and cheek underneath. The glint sits on the front
   // surface and shares the pane's pigment tag to keep the white uninked.
   const pane=strip(glasses,s<0?0xfa574f:0x49c0f2,16,1,
    (u,v)=>lens(s*(6+32*u),2-19*v,-.6),173).mesh
   // Lay paper under each lens after the hair and ears, before the
   // cheek and eyes. Only visible panes take the fill. Leave depth
   // intact so the real eyes show without stray ink from the far ear.
   const paperBack=strip(glasses,skin,16,1,
    (u,v)=>lens(s*(6+32*u),2-19*v,-.6),173).mesh
   paperBack.material=toon.clone()
   paperBack.material.depthWrite=false
   paperBack.renderOrder=1
   pane.material=toon.clone()
   // Tint through the outward face only. At pure profile the two
   // panes overlap in projection and a second multiply muddies the blue.
   pane.material.side=s<0?T.BackSide:T.FrontSide
   Object.assign(pane.material,{transparent:true,depthWrite:true,blending:T.CustomBlending,
    blendSrc:T.DstColorFactor,blendDst:T.ZeroFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.ZeroFactor})
   for(const [x,y,n] of [[30,-1,5],[30,-6,2.3]]){
    const a=lens(s*x,y),b=lens(s*(x+n),y-1.15*n)
    const tick=group(glasses,b.x,b.y,b.z)
    glints.push(tick)
    const ends=[a.sub(b),V()]
    line(tick,.88,ends,skin,173)
    for(const p of ends)dot(tick,skin,p.x,p.y,p.z,.88,.88,.88,173)
   }
   // Narrow ink just inside each window, including the return at the corner.
   const rim=[]
   for(let x=6;x<=38;x+=2)rim.push(lens(s*x,2))
   for(let y=1;y>=-16;y--)rim.push(lens(s*38,y))
   for(let x=38;x>=6;x-=2)rim.push(lens(s*x,-17))
   for(let y=-16;y<=1;y++)rim.push(lens(s*6,y))
   const curve=new T.CatmullRomCurve3(rim,true)
   paint(add(glasses,new T.Mesh(new T.TubeGeometry(curve,96,.79,6,true),mat(black))),173)
   // A folded flat temple bends around the fringe and hooks over the ear.
   const temple=new T.CatmullRomCurve3([lens(s*43,-2,-.7),V(s*49,-.6,26),
    V(s*54,.6,15),V(s*55,1,3),V(s*54,-1,-5)])
   townFabric.ring(glasses,173,skin,Array.from({length:19},(_,j)=>j/18),(t,a)=>{
    const p=temple.getPoint(t),v=temple.getTangent(t)
    const dx=.94*Math.sign(cos(a+PI/4)),dy=3.3*Math.sign(sin(a+PI/4))
    return p.add(V(-v.z*dx,dy,v.x*dx))
   },4).name=s<0?'left temple':'right temple'
  }
 }
 if(giz){
  const frame=named(head,'glasses',0,-7,49)
  const lens=(x,y)=>V(x,y+7,-.0078*x*x)
  const wire=(r,...pts)=>line(frame,r,pts.map(([x,y])=>lens(x,y)))
  for(const s of [-1,1]){
   const arm=[lens(43*s,-4),V(s*50,4,-25),V(s*53,6,-41),V(s*52,5,-49)]
   line(frame,1.8,arm)
   const rim=Array.from({length:49},(_,i)=>lens(23*s+19*cos(TAU*i/48),-8+19*sin(TAU*i/48)))
   line(frame,1.85,rim)
  }
  wire(1.75,[-4,-7],[0,-5],[4,-7])
  wire(.85,[-39,1],[-33,-2],[-36,-6],[-31,-9])
  wire(.85,[-33,-2],[-30,2])
  line(frame,.95,[lens(30,4),lens(35,-1)],0x567985)
  const gauge=named(head,'pinwheel',32,32,4)
  line(gauge,1.45,[V(),V(4,22),V(12,33),V(18,37)])
  rotor=named(gauge,'rotor',18,37,3)
  rotor.rotation.y=.44
  for(let j=0;j<4;j++){
   const fin=group(rotor)
   fin.rotation.z=j*PI/2
   const shape=new T.Shape()
   shape.moveTo(0,0);shape.lineTo(-17,16);shape.lineTo(-2,18);shape.lineTo(4,8);shape.closePath()
   const blade=new T.ExtrudeGeometry(shape,{depth:1.6,bevelEnabled:false})
   paint(add(fin,new T.Mesh(blade,mat(j%2?0xffc63c:0xe65637))),173)
   fin.rotateY(.32)
  }
  dot(rotor,skin,0,0,3,3.6,3.6,3,173)
 }
 let prior=0
 const express=(talk=0,blink=0,turns=0,other=blink)=>{
  if(prior!==talk){lips.shape(talk);prior=talk}
  eyes[0].scale.y=1-.88*blink
  eyes[1].scale.y=1-.88*other
  if(reflect)reflect()
  if(rotor)rotor.rotation.z=turns-.21
 }
 if(glasses)express.glasses=glasses
 return express
}
