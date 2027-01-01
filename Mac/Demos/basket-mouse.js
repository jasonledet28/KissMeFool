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
 // One brief action per three-second rest. Remember the actor, not its
 // pooled mesh. Interrupted gestures settle without restarting on a turn.
 const pauses=new WeakMap()
 function manner(h,u,t,local,live){
  if(h.ch===42||u.act==='Rest'||u.carry||u.dribble)return
  const resting=u.act==='Idle'
  let m=pauses.get(u)
  if(!resting&&(!live||!m))return
  if(!m){
   m={}
   pauses.set(u,m)
  }
  if(resting){
   m.last=t
   m.phase=local/3
  }
  const fade=resting?1:t<m.last?0:1-ease((t-m.last)/.32)
  if(!fade){pauses.delete(u);return}
  const f=m.phase
  const arc=(start,peak,end)=>fade*(f<peak?ease((f-start)/(peak-start)):ease((end-f)/(end-peak)))
  const hold=fade*ease((f-.12)/.23)*ease((.88-f)/.23)
  const first=arc(.10,.32,.55),last=arc(.47,.68,.9)
  const pass=first-last,nod=arc(.53,.65,.81)
  const turn=TAU*ease((f-.22)/.54)
  // Positive elevation opens the elbow, positive depth reaches forward.
  // Each offset drives a rotation on the existing two links.
  m.pitch=m.yaw=m.tip=m.ear=m.tail=m.flower=m.squint=0
  m.side=1;m.upper=m.lower=m.depth=0
  switch(h.ch){
   case 33: // Overalls checks along the line, then approves.
    m.yaw=.31*pass;m.pitch=.11*hold+.14*nod;m.squint=.53*first;break
   case 34: // The daisy gets the last nod.
    m.pitch=.14*first+.10*nod;m.tip=-.11*last;m.flower=.32*arc(.27,.46,.62)-.22*arc(.64,.78,.93);break
   case 35: // Bookworm follows a line, then drops to the next.
    m.yaw=.29*pass;m.pitch=.13*hold+.09*last;m.tip=.06*first;break
   case 36: // Peek sideways from the hood.
    m.pitch=.19*first-.06*last;m.yaw=-.36*last;m.tip=.12*last;break
   case 37: // A courtly bow and an offered hand.
    m.pitch=.21*first;m.yaw=.12*last;m.upper=.39*hold;m.lower=1.13*last;m.depth=.46*last;break
   case 38: // Stir a thick mixture.
    m.pitch=.18*hold;m.upper=(.26+.19*sin(turn))*hold;m.lower=(.34+.25*cos(turn))*hold;m.depth=1.1*hold;break
   case 39: // Catch the call with one ear, echo it with the tail.
    m.tip=.19*first;m.ear=.18*first;m.tail=.22*nod-.13*arc(.68,.79,.91);break
   case 40: // Scout far, then check the trail at the toes.
    m.yaw=-.38*first;m.pitch=-.12*first+.24*last;m.squint=.42*first;break
   case 41: // Ready to sprint.
    m.pitch=.16*hold-.13*last;m.side=-1;m.depth=1.06*hold;m.lower=.51*hold;break
   case 43: // Half a question, then a rethink.
    m.upper=.59*first;m.lower=1.46*first;m.tip=-.15*last;m.pitch=.08*last;break
   case 44: // Invite the answer and wait.
    m.side=-1;m.upper=.38*hold;m.lower=1.08*hold;m.depth=.55*hold;m.pitch=.13*nod;break
   case 45: // Inspect one sneaker, then the other.
    m.pitch=.2*hold;m.yaw=.33*pass;m.tip=.09*last;break
   case 46: // Pat the seat twice.
    m.tip=-.1*hold;m.upper=.38*hold;m.lower=.66*hold-.45*(first+nod);m.depth=.29*hold;break
   case 47: // Hold a stop signal.
    m.upper=.55*hold;m.lower=1.76*hold;m.yaw=.19*last;break
   case 48: // Look up under the helmet, then relax.
    m.pitch=-.22*hold+.11*last;m.yaw=.26*first;m.ear=.11*last;break
   case 49: // Sight along a level.
    m.tip=.16*hold;m.squint=.86*first;m.upper=.59*hold;m.lower=.87*hold;m.depth=.19*hold;break
   case 50: // Sweep a welcome.
    m.side=-1;m.upper=.58*hold;m.lower=1.17*first+.8*last;m.depth=1.05*first;m.yaw=-.22*last;break
   case 51: // Wipe a circle and reach for the last drop.
    m.side=-1;m.upper=(.21+.22*cos(turn))*hold;m.lower=.48*hold+.23*sin(turn)*hold;m.depth=.9*hold+.19*last;m.tip=.12*last;break
   case 52: // A quiet pause with a listening tilt.
    m.tip=-.17*last;m.yaw=.18*last;m.pitch=.12*first;m.squint=.5*first;break
   case 53: // Frame the view with both hands.
    m.side=0;m.upper=.34*hold;m.lower=1.52*hold;m.depth=.69*hold;m.tip=.16*last;break
   case 54: // Follow the curb and balance the lean.
    m.pitch=.18*hold;m.yaw=.29*pass;m.tip=.13*first;m.side=-1;m.upper=.44*first;m.lower=.55*first;m.tail=.17*last;break
   case 55: // Count, double-check.
    m.pitch=.14*first+.1*nod;m.yaw=.17*pass;m.tip=.13*last;m.squint=.47*last;break
   case 56: // Turn the brim toward the flower and follow it up.
    m.pitch=.22*first-.12*last;m.yaw=.24*hold;m.tip=.12*first;break
   case 57: // Compare the address in hand with the one overhead.
    m.pitch=.19*first-.16*last;m.yaw=.27*first;m.upper=.16*first;m.lower=.68*first;m.depth=1.18*first;break
   case 58: // Preparatory lift, downbeat, short rebound.
    m.upper=.63*hold;m.lower=1.74*hold-1.21*arc(.41,.54,.76);m.pitch=-.09*first+.16*arc(.44,.58,.77);break
   case 59: // Pipe a spiral and lift the tip.
    m.pitch=.14*hold;m.depth=.96*hold;m.upper=.15*sin(turn)*first;m.lower=.55*hold+.22*cos(turn)*first+.64*last;break
   case 60: // Compare the sign with the path.
    m.yaw=.36*pass;m.pitch=-.09*first;m.side=-1;m.upper=.53*last;m.lower=.92*last;break
   case 61: // Track a plane through the dome.
    m.pitch=-.23*hold;m.yaw=.41*pass;m.tip=-.09*pass;m.tail=.14*last;break
   case 62: // Keep the sheet quiet while the tail drifts on.
    m.tip=.043*first;m.tail=.24*arc(.24,.54,.86)-.09*arc(.64,.8,.94);break
   case 'ballmouse': // Watch the bounce, then pick out a teammate.
    m.pitch=.17*first;m.yaw=.29*last;m.tip=.08*last;break
  }
  return m
 }
 // Studio supplies a seekable, speed-adjusted phase. Placed actors only
 // advance their stride, so their gestures need an independent entry time.
 const gestures=new WeakMap()
 function gesturePhase(u,t,duration,live){
  if(!live)return u.phase??(t/duration)%1
  let c=gestures.get(u)
  if(!c||c.act!==u.act||t<c.last||t-c.last>.35){
   // On interruption, settle from the last visible height. A wave
   // which already finished must not spring back up on the next pose.
   const prior=c&&t>=c.last&&t-c.last<=.35?c.height:0
   c={act:u.act,last:t,phase:0,height:prior}
   gestures.set(u,c)
  }
  c.phase=(c.phase+(t-c.last)*(u.castMotion?.speed??100)/(duration*100))%1
  c.last=t
  return c.phase
 }
 function pose(h,u,t,size,live=false){
  const {body,head3,tail,ears,headFlower,eyes,mouth,hands,feet}=h
  const still=u.act==='Rest',talk=u.act==='Talk'
  const gait=streetGait(u,t,size,82,124)
  const {weight,drive,runBlend,rise,sway,lean,roll}=gait
  const solo=h.ch!==42&&!u.carry&&!(u.dribble&&u.act==='Idle')
  const waving=u.act==='Wave',idleAct=u.act==='Idle'
  const duration=waving?2:idleAct?3:1
  const phase=solo?gesturePhase(u,t,duration,live):0
  let wave=gait.wave
  if(solo){
   const clock=live&&gestures.get(u)
   if(waving){
    wave=ease((phase-.04)/.29)*ease((.96-phase)/.29)
    if(clock)clock.height=wave
   }else wave=clock?clock.height*gait.wave:0
  }
  const local=solo&&(waving||idleAct||u.act==='Hop')?duration*phase:t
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
  const hop=u.act==='Hop'?max(0,1-((local%1-.475)/.285)**2):0
  const float=h.ch===62&&u.act==='Float'
  const bob=float?16-10*cos(TAU*(u.phase??t/2)):0
  u.modelSpan=64*size
  u.modelLift=Infinity
  const breath=still?0:sin(local*TAU/(solo&&(waving||u.act==='Hop')?duration:3))*(1-weight)
  const hello=wave*sin(local*TAU*2),chat=talk?.5+.5*sin(t*11):0
  const follow=rise+.42*breath+hop-dip
  body.position.set(1.85*sway+3*dip+1.3*wave,31+bob+.85*breath+1.8*rise+47.15*hop-4*dip,0)
  body.rotation.set(lean+.08*dip-.045*hop,-.12*drive,roll-.065*dip-.04*wave)
  head3.rotation.set(.044*follow+.21*dip+.075*chat,-.057*drive+.19*dip-.09*wave,.04*breath+.075*wave-.038*hello)
  tail.rotation.set(.073*follow,.145*drive-.066*breath+.085*hop,0)
  // The same shoulder and foot pivots carry the whole crew. Vary
  // attention, head carriage and the timing of a reply by role.
  const idle=manner(h,u,t,local,live)
  if(idle){
   head3.rotation.x+=idle.pitch
   head3.rotation.y+=idle.yaw
   head3.rotation.z+=idle.tip
   tail.rotation.y+=idle.tail
  }else if(!still&&typeof h.ch==='number'&&(!solo||(!waving&&u.act!=='Hop'))){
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
  for(const [n,ear] of ears.entries())ear.rotation.z=(n?1:-1)*(.05*follow+.024*hello+(n?idle?.ear||0:0))
  if(headFlower)headFlower.rotation.z=.126*follow+.05*hello+(idle?.flower||0)
  mouth.visible=talk&&h.ch!==62
  mouth.scale.y=2+1.6*sin(t*16)
  for(const eye of eyes)eye.scale.y=4.7*(1-(still?0:.94*max(0,1-abs(t%3.8-1.65)/.079)))
  if(solo&&(idle||waving||u.act==='Hop')){
   // The three-second blink closes on the same beat in every loop.
   const blink=idleAct?.94*max(0,1-abs(local-1.65)/.09):0
   eyes[0].scale.y=4.7*(1-max(blink,idle?.squint||0))
   eyes[1].scale.y=4.7*(1-blink)
  }
  for(const {side,foot,leg} of feet){
   const step=castStep(gait,side,9+7*runBlend)
   const pitch=foot.rotation.x=.75*step.pitch+hop*(.18-side*.21)
   const c=cos(pitch),s=sin(pitch)
   const clearance=bob+step.lift+hop*(50.15+side*3)
   u.modelLift=Math.min(u.modelLift,clearance*size)
   foot.position.set(side*13,clearance+hypot(5*c,11*s)-5*c+3*s,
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
    const gesture=idle&&(!idle.side||idle.side===side)?idle:null
    // Keep the upper swing below the muzzle without shortening the arm.
    const flutter=sin(local*TAU*2)
    const raise=solo?.37-.12*ease(flutter):.52
    const reach=.91-.27*weight+.81*hop+.035*breath+raise*greet+.37*dip+.27*point+(gesture?.upper||0)
    const bend=reach-(gesture?.upper||0)+(gesture?.lower||0)-.28+.7*hop+greet*(1.34+.32*flutter)+.44*point
    const swing=side*(.72+.55*runBlend)*drive
    joint.set(side*18*sin(reach),-18*cos(reach)*cos(swing),-18*cos(reach)*sin(swing)).add(a)
    const curl=swing-.68*runBlend-.68*point
    wrist.set(side*17*sin(bend),-17*cos(bend)*cos(curl),-17*cos(bend)*sin(curl)).add(joint)
    // Sweep the greeting ahead of the tunic in both profiles.
    const yaw=-side*((gesture?.depth||0)+(solo?1.10*greet:0))
    if(yaw){
     // Rotate the whole reach about its shoulder, including the palm.
     b.set(0,1,0)
     joint.sub(a).applyAxisAngle(b,yaw).add(a)
     wrist.sub(a).applyAxisAngle(b,yaw).add(a)
    }
    hand.rotation.set(-.25*curl,yaw,side*(bend-.35+.65*greet))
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
   if(!holdCastPose(h.root,src,t,u.carry?'Carry:'+u.act:u.dribble?'Dribble:'+u.act:u.act))pose(h,u,t,size,true)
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
