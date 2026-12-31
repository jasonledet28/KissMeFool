// The three schoolyard mice share a 224-unit drawing space. The game owns
// the jump, the countdown and the cord, including its last caught frame.
const syncRope3=(()=>{
 const scale=.79/224,hidden=new Map(),actors=[]
 const pitch=V(),wrist=V(),joint=V(),other=V(),a=V(),b=V()
 const trim=0xfff8e9,scarlet=0xdc624b
 function make(ch){
  const root=group(world),body=group(root),head3=group(body,0,74,0)
  root.scale.setScalar(scale)
  const orange=ch===36,flower=ch===34
  const fabric=orange?0xdd8b40:flower?scarlet:0x598697
  // Short flared tunic, a single white line wrapping around the hem.
  const smock=add(body,new T.Mesh(new T.CylinderGeometry(13,27,54,22),mat(fabric)),0,29,0)
  smock.scale.z=.83
  const hem=add(body,new T.Mesh(new T.CylinderGeometry(25.9,26.4,2.2,22),mat(trim)),0,9,0)
  hem.scale.z=.83
  function daisy(p,x,y,z,r){
   const f=group(p,x,y,z)
   for(let n=0;n<5;n++){
    const angle=TAU*n/5+.2
    const petal=egg(f,scarlet,r*sin(angle),r*cos(angle),0,r*.61,r*.91,r*.5)
    petal.rotation.z=-angle
    petal.userData.line=4
   }
   egg(f,trim,0,0,r*.45,r*.59).userData.line=5
  }
  if(flower){
   daisy(head3,-28,23,10,7)
   daisy(body,0,26,17,4.9)
  }
  if(orange)egg(head3,fabric,0,0,-4,35,35,31,22).userData.line=3
  const cheeks=egg(head3,paper,0,0,orange?7:0,30,27,26,22)
  cheeks.userData.line=2
  const eyes=[],feet=[],hands=[],tail=group(body,0,11,-14)
  path(tail,ink,1.8,[V(),V(-15,-4,-16),V(-26,1,-29),V(-29,22,-34),V(-36,36,-34),V(-43,34,-33),V(-45,29,-33)])
  egg(tail,ink,-45,29,-33,1.85)
  for(const side of [-1,1]){
   const ear=egg(head3,paper,side*30,20,-5,18,19,10)
   ear.rotation.y=side*.28
   const z=orange?7:0
   eyes.push(egg(head3,ink,side*6,0,z+25.3,2.45,4.7,1.65))
   if(orange)rod(body,ink,.95,V(side*5,46,14),V(side*6,29+(side+1)*2,17))
   else if(!flower){
    path(body,ink,1.05,[V(side*14,47,8),V(side*11,28,15),V(side*15,10,18)])
    egg(body,ink,side*11,28,15,3.1)
    egg(body,trim,side*11,28,17.6,1.4)
   }
   const foot=group(root)
   egg(foot,ink,0,5,3,8,5,11)
   feet.push({side,foot,leg:rod(root,ink,1.85,V(),V(0,1))})
   const hand=group(root)
   egg(hand,ink,0,0,0,5.5,5,5)
   for(let n=-1;n<=1;n++)egg(hand,ink,n*3.1,-3.1,1,2.25,3.25,2.4)
   egg(hand,ink,-side*4,1.5,2.8,2.9)
   hands.push({side,hand,upper:rod(root,ink,1.9,V(),V(0,1)),lower:rod(root,ink,1.9,V(),V(0,1)),elbow:egg(root,ink,0,0,0,1.95)})
  }
  if(!orange&&!flower)rod(body,ink,1.1,V(-11,28,15),V(11,28,15))
  egg(head3,ink,0,-8,orange?33:26,4.4,3.7,3.7)
  const mouth=egg(head3,ink,0,-15,orange?29:22,3,2,1.6)
  root.traverse(o=>{if(o.isMesh)paintMesh(o,134+(o.userData.line||0))})
  return {root,body,head3,eyes,feet,hands,tail,mouth}
 }
 function place(h,i,t){
  const src=h?.m
  if(!src?.parent||!src.visible||!src.layers.mask||src.parent!==scene||cam.position.distanceToSquared(src.position)>32*32)return false
  const actor=actors[i]??(actors[i]=make(h.ch))
  const {root,body,head3,eyes,feet,hands,tail,mouth}=actor
  const demo=i===2,sign=i?-1:1
  const exit=demo?ROPE.demo.exit:null
  const walking=demo&&exit!==null&&exit<.62
  const time=demo&&exit!==null?exit/ROPE.turn:ROPE.ph
  const arc=demo&&(exit===null||exit<.34)?max(0,cos(time*TAU*2))*(cos(time*TAU)>0?1:0):0
  const jump=demo&&(exit===null||exit<.34)?max(0,1-(4*(time-Math.round(time)))**2):0
  // After the last landing, walk the remainder of the scripted exit.
  // The rope and its two grip points keep their original clock.
  const distance=walking?.86*T.MathUtils.smoothstep(exit,0,.62):0
  const gait=walking?castGait(distance/(scale*86),false,ease((exit-.3)/.07)*ease((.62-exit)/.1),86):null
  const step=gait?.drive||0
  const beat=cos(TAU*time),speaking=src.userData.act==='Talk'
  hidden.set(src,src.layers.mask);src.layers.mask=0
  root.position.copy(src.position)
  root.visible=true
  root.rotation.y=demo?-2.8+2.8*T.MathUtils.smoothstep(exit||0,.42,.68):sign*1.31
  root.updateWorldMatrix(true,false)
  const lift=jump*48
  body.position.y=31+lift+(demo?1.8*(gait?.rise||0)-5*max(0,-cos(2*TAU*time))*(exit===null?1:ease((.48-exit)/.1)):1.3*sin(TAU*time))
  body.rotation.z=demo?.06*step:-sign*.028*beat
  head3.rotation.x=(demo?-.09*jump:.064*beat)+(speaking?.045*sin(t*13):0)
  head3.rotation.y=demo?.07*sin(t*2): -sign*.20
  tail.rotation.x=.18*sin(TAU*time-.7)+.28*jump
  mouth.visible=speaking
  mouth.scale.y=2+1.6*sin(t*16)
  for(const eye of eyes)eye.scale.y=4.7*(1-.93*max(0,1-abs((t+i*.87)%3.8-1.65)/.079))
  for(const {side,foot,leg} of feet){
   const f=gait&&castStep(gait,side,9)
   const pitchX=foot.rotation.x=(f?.pitch||0)*.75
   const c=cos(pitchX),s=sin(pitchX)
   const offset=hypot(5*c,11*s)-5*c+3*s
   foot.position.set(side*11,lift+(f?.lift||0)+max(0,side)*arc*4+offset,(f?.z||0)+side*5*jump)
   between(leg,a.set(side*11,body.position.y+6,0),b.copy(foot.position).add(pitch.set(0,5,0)))
  }
  for(const {side,hand,upper,lower,elbow} of hands){
   const grip=!demo&&side===-sign
   a.set(side*17,body.position.y+35,1)
   if(grip){
    // Midpoint of the ribbon's actual two edge vertices. This remains
    // exact when a cached source pose lags a beat or a round stops early.
    const pos=ROPE.mesh.geometry.attributes.position,k=i*64
    wrist.fromBufferAttribute(pos,k).lerp(other.fromBufferAttribute(pos,k+1),.5)
    root.worldToLocal(wrist)
   }else wrist.set(side*(34+12*jump),body.position.y+9+38*jump+2*sin(t*3+side),6-11*side*step)
   joint.lerpVectors(a,wrist,.5)
   joint.y-=grip?7:3
   joint.x+=side*3
   elbow.position.copy(joint);hand.position.copy(wrist)
   between(upper,a,joint);between(lower,joint,wrist)
  }
  return true
 }
 return function syncRope3(t,active){
  for(const [src,mask] of hidden)src.layers.mask=mask
  hidden.clear()
  for(const actor of actors)if(actor)actor.root.visible=false
  if(!active||INTERIOR.on||typeof ROPE==='undefined'||!ROPE.ok||!ROPE.mesh?.visible)return false
  let drawn=false
  for(let i=0;i<2;i++)if(place(ROPE.hs[i],i,t))drawn=true
  if(ROPE.demo&&place(ROPE.demo.mouse,2,t))drawn=true
  return drawn
 }
})()
