// Placed Basketball Mouse shares the street mice's frame and stride.
// Only his dribble borrows the court model. Never move a live physics ball
// or add the actor shader's pigment attribute to the game's shared mesh.
const syncBasket3=(()=>{
 const hidden=new Map(),pool=new Map(),a=V(),joint=V(),wrist=V(),b=V()
 const radius=17
 function basketball(h){
  const src=window.labBasketball
  if(!src?.children.length||!src.userData.radius)return
  const ball=group(h.root)
  ball.name='Practice ball'
  for(const child of src.children)ball.add(child.clone())
  ball.scale.setScalar(radius/src.userData.radius)
  ball.traverse(m=>{
   if(!m.isMesh)return
   m.geometry=m.geometry.clone()
   paintMesh(m,139)
  })
  return ball
 }
 function pose(h,u,t,size){
  const {body,head3,tail,ears,headFlower,eyes,mouth,hands,feet}=h
  const still=u.act==='Rest',talk=u.act==='Talk'
  const gait=streetGait(u,t,size,82,124)
  const {weight,drive,runBlend,wave,rise,sway,lean,roll}=gait
  const carrying=h.ch==='ballmouse'&&u.carry
  const dribble=carrying||h.ch==='ballmouse'&&(u.act==='Dribble'||(u.act==='Idle'&&u.dribble))
  if(dribble&&!h.ball)h.ball=basketball(h)
  const practicing=dribble&&!!h.ball
  // The returning runner gathers at the apex and keeps the palm and ball
  // together through the stride. Placed actors keep their own dribble clock.
  const beat=(u.catchAge??t)/.6,f=beat-Math.floor(beat)
  const bounce=carrying?1:practicing?4*f*(1-f):0
  const lift=26*bounce+(carrying?1.8*rise:0)
  const dip=practicing?1-bounce:0
  if(h.ball){
   h.ball.visible=!!practicing
   h.ball.position.set(48,radius+lift,22)
   h.ball.rotation.set(.31,PI*(carrying?.5:beat),.23)
  }
  const hop=u.act==='Hop'?max(0,1-((t%1-.475)/.285)**2):0
  const float=h.ch===62&&u.act==='Float'
  const bob=float?16-10*cos(TAU*(u.phase??t/2)):0
  const breath=still?0:sin(t*TAU/3)*(1-weight)
  const hello=wave*sin(t*TAU*2),chat=talk?.5+.5*sin(t*11):0
  const follow=rise+.42*breath+hop-dip
  body.position.set(1.85*sway+3*dip+1.3*wave,31+bob+.85*breath+1.8*rise+47.15*hop-4*dip,0)
  body.rotation.set(lean+.08*dip-.045*hop,-.12*drive,roll-.065*dip-.04*wave)
  head3.rotation.set(.044*follow+.21*dip+.075*chat,-.057*drive+.19*dip-.09*wave,.04*breath+.075*wave-.038*hello)
  tail.rotation.set(.073*follow,.145*drive-.066*breath+.085*hop,0)
  // The same shoulder and foot pivots carry the whole crew. Vary
  // attention, head carriage and the timing of a reply by role.
  if(!still&&typeof h.ch==='number'){
   const look=t*(h.ch===42?5.4:2.2)+h.ch*1.73
   const beat=(.5+.5*sin(look))**4*(1-weight),accent=beat*(talk?1.4:1)
   switch(h.ch){
    case 35:case 43:case 52: head3.rotation.x+=.17*accent;break
    case 37:case 47:case 60: head3.rotation.x-=.105*accent;break
    case 42:{
     // A two-count nod. The tail catches the upbeat after the head.
     const bar=TAU*t, pulse=(.5-.5*cos(bar*2))**3
     head3.rotation.z+=.123*sin(bar)
     head3.rotation.x+=.115*pulse*(1-.58*weight)
     head3.rotation.y+=.065*sin(bar-.44)*(1-weight)
     tail.rotation.y+=.105*sin(bar-.78)
     tail.rotation.x+=.042*sin(2*bar-1.25)
     break
    }
    case 39:case 54: head3.rotation.z+=.137*sin(look);break
    case 40:case 48:case 61: head3.rotation.y+=.24*accent;break
    case 41:case 49:case 57: head3.rotation.x+=.085*rise;break
    case 62:tail.rotation.y+=.2*sin(look);head3.rotation.z+=.038*sin(look);break
    default:head3.rotation.z+=.086*accent*(h.ch%2?1:-1)
   }
  }
  for(const [n,ear] of ears.entries())ear.rotation.z=(n?1:-1)*(.05*follow+.024*hello)
  if(headFlower)headFlower.rotation.z=.126*follow+.05*hello
  mouth.visible=talk&&h.ch!==62
  mouth.scale.y=2+1.6*sin(t*16)
  for(const eye of eyes)eye.scale.y=4.7*(1-(still?0:.94*max(0,1-abs(t%3.8-1.65)/.079)))
  for(const {side,foot,leg} of feet){
   const step=castStep(gait,side,9+7*runBlend)
   const pitch=foot.rotation.x=.75*step.pitch+hop*(.18-side*.21)
   const c=cos(pitch),s=sin(pitch)
   foot.position.set(side*13,bob+step.lift+hop*(50.15+side*3)+hypot(5*c,11*s)-5*c+3*s,
    step.z+side*(8*hop+4*(1-weight)))
   a.set(side*13,6,0).applyQuaternion(body.quaternion).add(body.position)
   b.set(0,5,0).applyQuaternion(foot.quaternion).add(foot.position)
   between(leg,a,b)
  }
  for(const {side,hand,upper,lower,elbow} of hands){
   a.set(side*16.5,37,11).applyQuaternion(body.quaternion).add(body.position)
   hand.userData.palm.visible=true
   hand.userData.grip.visible=false
   if(practicing&&side>0){
    // Release through the low part of each bounce. Catch the rising
    // ball with the same palm, then guide it back down to the pavement.
    wrist.set(42,2*radius+lift+7.83+10*dip**3,22)
    b.subVectors(wrist,a).normalize()
    joint.set(.7,-1,-.44)
    joint.addScaledVector(b,-joint.dot(b)).normalize()
    joint.multiplyScalar(Math.sqrt(max(0,18**2-.25*wrist.distanceToSquared(a))))
    joint.add(a).addScaledVector(b,.5*wrist.distanceTo(a))
    hand.rotation.set(0,.66,PI/2)
   }else{
    const greet=side>0?wave:0,point=side<0?chat:0
    const reach=.91-.27*weight+.81*hop+.035*breath+.52*greet+.37*dip+.27*point
    const bend=reach-.28+.7*hop+greet*(1.34+.32*sin(t*TAU*2))+.44*point
    const swing=side*(.72+.55*runBlend)*drive
    joint.set(side*18*sin(reach),-18*cos(reach)*cos(swing),-18*cos(reach)*sin(swing)).add(a)
    const curl=swing-.68*runBlend-.68*point
    wrist.set(side*17*sin(bend),-17*cos(bend)*cos(curl),-17*cos(bend)*sin(curl)).add(joint)
    hand.rotation.set(-.25*curl,0,side*(bend-.35+.65*greet))
   }
   elbow.position.copy(joint);hand.position.copy(wrist)
   between(upper,a,joint);between(lower,joint,wrist)
  }
 }
 function syncBasket3(t,active){
  for(const [src,mask] of hidden)src.layers.mask=mask
  hidden.clear()
  for(const slots of pool.values()){
   for(let i=0;i<slots.used;i++)slots[i].root.visible=false
   slots.used=0
  }
  if(!active||INTERIOR.on)return false
  function show(src,ch,size){
   if(!src?.parent||!src.visible||!src.layers.mask||src.material?.visible===false||hidden.has(src))return
   const u=src.userData
   if(!pool.has(ch))pool.set(ch,Object.assign([],{used:0}))
   const slots=pool.get(ch)
   const h=slots[slots.used++]??=syncRope3.makeMouse(ch)
   hidden.set(src,src.layers.mask);src.layers.mask=0
   h.root.visible=true
   src.getWorldPosition(h.root.position)
   h.root.scale.setScalar(size)
   h.root.rotation.y=Math.atan2(u.hx??0,u.hz??1)
   if(!holdCastPose(h.root,src,t,u.carry?'Carry:'+u.act:u.dribble?'Dribble:'+u.act:u.act))pose(h,u,t,size)
  }
  const runner=globalThis.INTRO?.chaseMouse
  if(runner)show(runner,'ballmouse',runner.userData.size)
  for(const src of placed3){
   const u=src.userData,role=u.neighborRole
   if(role==='ballmouse'||/^r(?:3[3-9]|[45]\d|6[0-2])$/.test(role))
    show(src,role==='ballmouse'?role:Number(role.slice(1)),u.actorHeight*1.35/480)
  }
  if(typeof CEMETERY_MICE!=='undefined')for(const {m,ch} of CEMETERY_MICE){
   if(ch<33||ch>62||m.parent!==scene||!m.visible||cam.position.distanceToSquared(m.position)>32*32)continue
   if(typeof ROPE!=='undefined'&&ROPE.demo?.mouse?.m===m)continue
   show(m,ch,globalThis.labCastUnits?.['r'+ch]??.79/224)
  }
  return hidden.size>0
 }
 syncBasket3.pose=pose
 return syncBasket3
})()
