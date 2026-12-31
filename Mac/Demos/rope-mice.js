// The three schoolyard mice share a 224-unit drawing space. The game owns
// the jump, the countdown and the cord, including its last caught frame.
const syncRope3=(()=>{
 const scale=.79/224,hidden=new Map(),actors=[]
 const pitch=V(),wrist=V(),joint=V(),other=V(),a=V(),b=V()
 const trim=0xfff8e9,scarlet=0xdc624b
 // The black mouse palm and fist follow Animation Lab's mouse kit. Keep
 // the pivots separate so the upper rope grip never moves off the cord.
 function mitt(closed){
  const shape=new T.Shape()
  if(closed){
   shape.moveTo(-5,9.36);shape.quadraticCurveTo(-10,7.51,-10,2)
   shape.quadraticCurveTo(-12,-1,-9,-3);shape.bezierCurveTo(-10,-9,-6,-12,-2,-9)
   shape.quadraticCurveTo(2,-12,5,-8);shape.bezierCurveTo(10,-9,12,-3,10,2)
   shape.quadraticCurveTo(9.25,8.01,5,9.36)
  }else{
   shape.moveTo(-4.7,4);shape.bezierCurveTo(-5,1,-9,-1,-9,-7)
   shape.bezierCurveTo(-9,-11,-6.8,-14,-4.6,-12)
   shape.quadraticCurveTo(-2.3,-16.8,.7,-13)
   shape.quadraticCurveTo(5.5,-15,6,-9)
   shape.lineTo(6,-6);shape.bezierCurveTo(9,-10,14,-6,11,-2)
   shape.quadraticCurveTo(10,0,7,2);shape.lineTo(4.7,5)
  }
  const g=new T.ExtrudeGeometry(shape,{depth:4,bevelSegments:4,bevelSize:1.03,bevelThickness:4.25,curveSegments:6})
  return g.translate(0,0,-2)
 }
 // Reuse the same flared cloth surface for the bib, hoodie and jumper.
 // All stitching is sampled on this form, even on the far shoulder.
 function width(y){
  const u=clamp((y-4)/52)
  return 27.6+.9*u-15.4*u*u
 }
 function front(x,y){
  return .79*Math.sqrt(max(0,width(y)**2-x*x))
 }
 function tunic(body,fabric){
  const pos=[],tri=[],count=48
  for(let j=0;j<count;j++){
   const angle=j*TAU/count,x=sin(angle),z=cos(angle),h=1.75+1.95*x*x+1.6*Math.exp(-55*x*x)
   const section=[[0,5],[22,h],[26.4,h+.28],[27.4,h+1.5]]
   for(let y=6;y<=52;y+=2)section.push([width(y),y])
   section.push([0,52])
   const n=section.length
   section.forEach(([r,y],k)=>{
    pos.push(x*r,y,z*r*.79)
    if(k){
     const l=j*n+k,b=((j+1)%count)*n+k
     tri.push(l-1,b-1,l,b-1,b,l)
    }
   })
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(tri)
  add(body,new T.Mesh(g,mat(fabric))).name='Smock'
  for(const side of [-1,1]){
   const rim=[]
   for(let j=-12;j<=12;j++){
    const x=j*1.8,y=8+1.54*(x/22)**2
    rim.push(V(x,y,side*(front(x,y)+.12)))
   }
   path(body,trim,.83,rim,24)
   for(const end of [rim[0],rim[24]])egg(body,trim,end.x,end.y,end.z,.83)
  }
 }
 // Basketball Mouse and r41 (Athlete) wear the same saved number.
 function jersey(body){
  const digits=[
   [[-13,30],[-11,33],[-7,33.5],[-4,31],[-4.5,27],[-8,23],[-13,19],[-7,19],[-3,19]],
   [[3,32], [8,34],[11.5,32],[11,29],[7,26],[11,25],[13,22],[11,19],[7.5,18.5],[3,20]]
  ]
  for(const digit of digits){
   const curve=new T.CatmullRomCurve3(digit.map(([x,y])=>V(x,y)))
   const pts=curve.getPoints(32)
   for(const v of pts)v.z=front(v.x,v.y)+.15
   path(body,trim,1.17,pts,32)
   for(const v of [pts[0],pts.at(-1)])egg(body,trim,v.x,v.y,v.z,1.17)
  }
 }
 function make(ch){
  const root=group(world),body=group(root),head3=group(body,0,74,0)
  root.scale.setScalar(scale)
  const orange=ch===36,flower=ch===34
  const ball=ch===41||ch==='ballmouse'
  const fabric=ball?0xf36428:orange?0xdd8b40:flower?scarlet:0x598697
  tunic(body,fabric)
  if(ball){
   jersey(body)
   const back=group(body)
   back.rotation.y=PI
   jersey(back)
  }
  const eyes=[],ears=[],feet=[],hands=[],tail=group(body,0,12,-20)
  // Trace the low curl back from the hem. Keep the entire tail behind
  // the dress as the front silhouette becomes a side view.
  const curl=[V(),V(-5,-9,-18),V(-15,-17,-32),V(-32,-15,-49),V(-41,-8,-57),V(-46,-10,-61),V(-45,-16,-63)]
  path(tail,ink,1.93,curl,35)
  egg(tail,ink,-45,-16,-63,1.94)
  const z=orange?10:4
  const cheeks=add(head3,new T.Mesh(new T.SphereGeometry(1,64,36),mat(paper)),0,orange?-3:0,z)
  cheeks.scale.set(31.8,29,29)
  // A narrow raised bridge lets the ink wrap down the sides of the
  // muzzle. The head and its eyes are fixed through the whole orbit.
  const skin=cheeks.geometry.attributes.position
  for(let j=0;j<skin.count;j++){
   const x=skin.getX(j)*31.8,y=skin.getY(j)*29
   if(skin.getZ(j)>0)skin.setZ(j,skin.getZ(j)+.231*Math.exp(-(x*x/24+(y+3)**2/312)))
  }
  cheeks.userData.line=2
  if(orange){
   const hood=group(head3,0,2,-1)
   hood.name='Hood'
   const hoodSkin=add(hood,new T.Mesh(new T.SphereGeometry(1,40,28),mat(fabric)))
   hoodSkin.scale.set(36.7,36.3,33)
   hoodSkin.userData.line=1
   const seam=[]
   for(let i=0;i<=24;i++){
    const arc=-.93+2.34*i/24
    seam.push(V(0,36.3*sin(arc),-33*cos(arc)))
   }
   path(hood,ink,.89,seam,32).userData.line=1
   const fold=[]
   for(let i=-8;i<=8;i++){
    const x=i*1.75,y=-30+4*(i/8)**2
    fold.push(V(x,y,-33*Math.sqrt(1-(x/36.7)**2-(y/36.3)**2)))
   }
   path(hood,ink,.89,fold).userData.line=1
  }
  function stitch(x0,y0,x1,y1,r=.9){
   const pts=[]
   for(let j=0;j<=12;j++){
    const x=mix(x0,x1,j/12),y=mix(y0,y1,j/12)
    pts.push(V(x,y,front(x,y)+.14))
   }
   path(body,ink,r,pts,12)
  }
  if(ch===33)stitch(-10,26,10,26)
  for(const side of [-1,1]){
   const ear=group(head3,side*30,21,-5)
   ear.name=side<0?'Left ear':'Right ear'
   const lobe=add(ear,new T.Mesh(new T.SphereGeometry(1,32,22),mat(paper)))
   lobe.scale.set(19.7,20.3,12.9)
   lobe.rotation.y=side*.37
   lobe.userData.line=orange?3:side<0?2:1
   ears.push(ear)
   const eye=egg(head3,ink,side*7.9,orange?-3:-1,z+29.5,2.48,4.7,1.4,20)
   eye.userData.line=2
   seatInk(eye,cheeks)
   eyes.push(eye)
   if(orange){
    const x=side*6
    stitch(x,44,x,31+side,1.02)
    egg(body,ink,x,31+side,front(x,31+side),1.12)
   }else if(ch===33){
    const x=side*10
    stitch(side*14,47,x,26)
    stitch(x,26,side*14,9)
    egg(body,ink,x,26,front(x,26),3.13,3.13,2.3)
    egg(body,trim,x,26,front(x,26)+2.1,1.42,1.42,.74)
   }
   egg(body,ink,side*16.5,37,11,1.97)
   const foot=group(root)
   egg(foot,ink,0,5,3,10,5,11,22)
   feet.push({side,foot,leg:rod(root,ink,1.95,V(),V(0,1))})
   const hand=group(root)
   const palm=add(hand,new T.Mesh(mitt(false),mat(ink)))
   palm.scale.set(-side*.66,.66,.66)
   palm.rotation.y=-side*.66
   const grip=add(hand,new T.Mesh(mitt(true),mat(ink)))
   grip.scale.set(-side*.6,.6,.71)
   grip.visible=(ch===33||orange)&&side===(orange?1:-1)
   palm.visible=!grip.visible
   hand.userData={palm,grip}
   hands.push({side,hand,upper:rod(root,ink,1.97,V(),V(0,1)),lower:rod(root,ink,1.97,V(),V(0,1)),elbow:egg(root,ink,0,0,0,2)})
  }
  let headFlower=null
  if(flower){
   headFlower=group(ears[0],6.5,3.2,24)
   headFlower.rotation.y=-.18
   headFlower.scale.setScalar(1.085)
   headFlower.name='Daisy clip'
   for(let j=0;j<5;j++){
    const angle=TAU*j/5+.42
    const petal=egg(headFlower,scarlet,6.7*sin(angle),6.7*cos(angle),0,5.3,6.9,3,20)
    petal.rotation.z=-angle
    petal.userData.line=4
   }
   egg(headFlower,trim,0,0,3,4.78,4.78,2.4).userData.line=5
   // A printed flower drapes around the belly rather than projecting
   // past the dress in profile.
   for(let j=0;j<5;j++){
    const angle=j*TAU/5+.41,petal=[]
    for(let k=0;k<=20;k++){
     const u=2.73*sin(k*TAU/20),v=5.8+3.39*cos(k*TAU/20)
     const x=u*cos(angle)+v*sin(angle),y=26+v*cos(angle)-u*sin(angle)
     petal.push(V(x,y,front(x,y)+.1))
    }
    path(body,ink,.62,petal,20)
   }
   egg(body,ink,0,26,front(0,26),3.38,3.38,1.18)
   egg(body,trim,0,26,front(0,26)+1.05,2.04,2.04,.48)
  }
  egg(head3,ink,0,orange?-12:-9.6,z+33.6,4.08,3.72,4.1,20).userData.line=2
  const mouth=egg(head3,ink,0,orange?-19:-16,z+27.4,3,2,1.42)
  mouth.userData.line=2
  root.traverse(o=>{if(o.isMesh)paintMesh(o,134+(o.userData.line||0))})
  return {root,body,head3,eyes,feet,hands,tail,mouth,ears,headFlower,ch,hat:null,glasses:null}
 }
 function place(h,i,t){
  const src=h?.m
  if(!src?.parent||!src.visible||!src.layers.mask||src.parent!==scene||cam.position.distanceToSquared(src.position)>32*32)return false
  const actor=actors[i]??(actors[i]=make(h.ch))
  const {root,body,head3,eyes,feet,hands,tail,mouth,ears,headFlower}=actor
  const demo=i===2,sign=i?-1:1,still=src.userData.act==='Rest'
  const exit=demo?ROPE.demo.exit:null
  const walking=demo&&!still&&exit!==null&&exit<.62
  // Flower finishes her last jump on the demo clock even after the
  // holders stop. The other two always follow the live ribbon.
  const time=demo&&exit!==null?exit/ROPE.turn:ROPE.ph
  const phase=TAU*time,beat=cos(phase),swing=sin(phase)
  const skipping=demo&&!still&&(exit===null||exit<.34)
  const jump=skipping?max(0,1-(4*(time-Math.round(time)))**2):0
  const distance=walking?.86*T.MathUtils.smoothstep(exit,0,.62):0
  const gait=walking?castGait(distance/(scale*86),false,ease((exit-.3)/.07)*ease((.62-exit)/.1),86):null
  const step=gait?.drive||0,speaking=src.userData.act==='Talk'
  const turning=!demo&&!still
  const load=turning?beat:0,drive=turning?swing:0
  const breathe=still?0:sin(3*t+i*1.4)
  // Compress on landing and once more before takeoff. Keep the feet
  // nailed to the sidewalk throughout both weight transfers.
  const settle=demo&&!still&&(exit===null||exit<.49)?max(0,-cos(2*phase))**2:0
  const landing=settle*(swing>0?1:.7)*(exit===null?1:ease((.49-exit)/.13))
  const lift=jump*48
  hidden.set(src,src.layers.mask);src.layers.mask=0
  root.position.copy(src.position)
  root.visible=true
  root.rotation.y=demo?-2.8+2.8*T.MathUtils.smoothstep(exit||0,.42,.68):sign*1.31
  root.updateWorldMatrix(true,false)
  body.position.set(demo?1.9*step:-sign*1.55*drive,
   31+lift+.6*breathe+(demo?1.8*(gait?.rise||0)-5*landing:1.55*drive-1.1*load),0)
  body.rotation.z=demo?.052*step+.04*jump:-sign*(.039*load+.018*drive)
  body.rotation.x=demo?.09*landing-.045*jump:.028*drive
  head3.rotation.x=(demo?-.105*jump+.09*landing:.076*load-.035*drive)+(speaking?.05*sin(t*13):0)
  head3.rotation.y=still?0:demo?.068*sin(t*2):-sign*(.16+.08*drive)
  head3.rotation.z=demo?-.065*jump:sign*(.047*load-.022*drive+.03*breathe)
  const follow=demo?jump-.68*landing:drive-.32*load
  tail.rotation.x=.072*follow+.023*breathe
  tail.rotation.y=.09*step+.07*drive
  if(ears)for(const [n,ear] of ears.entries())ear.rotation.z=(n?1:-1)*(.058*follow+.018*breathe)
  if(headFlower)headFlower.rotation.z=.16*follow+.05*breathe
  mouth.visible=speaking
  mouth.scale.y=2+1.6*sin(t*16)
  for(const eye of eyes)eye.scale.y=4.7*(1-(still?0:.93*max(0,1-abs((t+i*.87)%3.8-1.65)/.079)))
  for(const {side,foot,leg} of feet){
   const f=gait&&castStep(gait,side,9)
   const pitchX=foot.rotation.x=(f?.pitch||0)*.75+jump*(.18-side*.21)
   const c=cos(pitchX),s=sin(pitchX)
   const offset=hypot(5*c,11*s)-5*c+3*s
   foot.position.set(side*13,lift+(f?.lift||0)+max(0,side)*jump*6+offset,(f?.z||0)+side*(8*jump+4*(1-(gait?.weight||0))))
   a.set(side*13,6,0).applyQuaternion(body.quaternion).add(body.position)
   b.set(0,5,0).applyQuaternion(foot.quaternion).add(foot.position)
   between(leg,a,b)
  }
  for(const {side,hand,upper,lower,elbow} of hands){
   const grip=!demo&&!still&&side===-sign
   if(hand.userData.grip)hand.userData.grip.visible=grip
   if(hand.userData.palm)hand.userData.palm.visible=!grip
   a.set(side*16.5,37,11).applyQuaternion(body.quaternion).add(body.position)
   if(grip){
    // Hold the actual ribbon end through count-in, turns and catches.
    const pos=ROPE.mesh.geometry.attributes.position,k=i*64
    wrist.fromBufferAttribute(pos,k).lerp(other.fromBufferAttribute(pos,k+1),.5)
    if(ROPE.mesh.isObject3D)ROPE.mesh.localToWorld(wrist)
    root.worldToLocal(wrist)
    // Fold the elbow down and away from the tunic. Keep each link
    // rigid while the rope rises, rather than pumping its length.
    b.subVectors(wrist,a).normalize()
    pitch.set(side*.54,-1,0).addScaledVector(b,-pitch.dot(b)).normalize()
    const bend=Math.sqrt(max(0,29**2-.25*wrist.distanceToSquared(a)))
    joint.lerpVectors(a,wrist,.5).addScaledVector(pitch,bend)
    hand.rotation.z=side*(.56+.17*drive)
   }else{
    const reach=.91+.81*jump-.11*landing+.055*drive+.035*breathe
    const sway=side*(.49*step-.12*load)
    joint.set(side*18*sin(reach),-18*cos(reach)*cos(sway),-18*cos(reach)*sin(sway)).add(a)
    const bend=reach-.28+.69*jump+.1*drive
    wrist.set(side*17*sin(bend),-17*cos(bend)*cos(sway),-17*cos(bend)*sin(sway)).add(joint)
    // Sweep one arm forward and one back so the palms separate in profile.
    const sweep=.46*jump
    const sweepArm=v=>{
     const x=v.x-a.x,z=v.z-a.z
     v.x=a.x+x*cos(sweep)-z*sin(sweep)
     v.z=a.z+x*sin(sweep)+z*cos(sweep)
    }
    sweepArm(joint);sweepArm(wrist)
    hand.rotation.z=side*(bend-.35)
   }
   elbow.position.copy(joint);hand.position.copy(wrist)
   between(upper,a,joint);between(lower,joint,wrist)
  }
  return true
 }
 function syncRope3(t,active){
  for(const [src,mask] of hidden)src.layers.mask=mask
  hidden.clear()
  for(const actor of actors)if(actor)actor.root.visible=false
  if(!active||INTERIOR.on||typeof ROPE==='undefined'||!ROPE.ok||!ROPE.mesh?.visible)return false
  let drawn=false
  for(let i=0;i<2;i++)if(place(ROPE.hs[i],i,t))drawn=true
  if(ROPE.demo&&place(ROPE.demo.mouse,2,t))drawn=true
  return drawn
 }
 syncRope3.makeMouse=make
 return syncRope3
})()
