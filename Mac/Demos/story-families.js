// Collect only articulated transforms. The sampler restores these before
// taking the next sample, including a seek back to the start of a clip.
function familyNodes(id,h){
 if(h.beatNodes)return h.beatNodes
 const r=h.beatRig, nodes=[h.root]
 if(id==='mountain')nodes.push(r.trunk,r.fir,...r.clouds,...r.pupils)
 else if(id==='ghost')nodes.push(r.sheet,r.crown,...r.feet.flatMap(f=>[f.shin,f.shoe]))
 else if(id==='b0')nodes.push(r.cowl,r.neck,r.crest,r.tail,...r.legs,...r.feet,...r.wings.map(a=>a.wing))
 else if(id==='bloom')nodes.push(r.torso,r.head,r.hand,r.grip,r.bag,r.flower,...r.arms,...r.sleeves)
 else if(h.limbs){
  nodes.push(h.body,h.head,h.cap,h.hat)
  for(const a of h.limbs)nodes.push(a.arm,a.upper,a.lower,a.wrist,a.elbow,a.can)
 }else if(h.head3){
  nodes.push(h.body,h.head3,h.tail,h.hat,h.headFlower,...h.ears)
  for(const a of h.hands)nodes.push(a.upper,a.lower,a.elbow,a.hand)
  for(const a of h.feet)nodes.push(a.leg,a.foot)
 }else{
  nodes.push(h.body,h.pivot,h.tail,h.crest)
  for(const a of h.wings)nodes.push(a.hinge)
  for(const a of h.feet)nodes.push(a.leg,a.foot)
 }
 return h.beatNodes=nodes.filter(Boolean)
}
// A tiny articulated visitor from the chalk drawing. Its transform is
// relative to the ridge so it can actually sit on the sloping surface.
let activeVisitor=null
function butterflyWatch(r,t){
 if(!r.butterfly){
  const bug=group(r.trunk),wings=[]
  bug.name='Chalk butterfly'
  const body=egg(bug,0xffc050,0,0,0,1.8,8,1.8)
  paintMesh(body,218)
  for(const side of [-1,1]){
   const hinge=group(bug,side,0,0)
   const upper=egg(hinge,0xf98080,side*8,5,0,8.6,6.25,1.6,22)
   const lower=egg(hinge,0xf98080,side*6,-4,0,5.1,6.4,1.5,18)
   upper.rotation.z=side*.57;lower.rotation.z=side*.54
   paintMesh(upper,218);paintMesh(lower,218)
   const antenna=path(bug,ink,.73,[V(0,6),V(side*2,10),V(side*5,11),V(side*5.5,9)],10)
   paintMesh(antenna,218)
   wings.push({hinge,side})
  }
  r.butterfly={bug,wings}
 }
 const {bug,wings}=r.butterfly,frame=12*t
 const route=[[0,-98,61,57],[5,-65,80,72],[10,-44,68,70],[15,0,104,64],
  [18,25,99,50],[21,16,94,41],[27,16,94,41],[31,67,112,56],
  [35,22,135,67],[39,-39,120,55],[44,-92,146,57]]
 let j=1
 while(frame>route[j][0])j++
 const a=route[j-1],b=route[j],u=(frame-a[0])/(b[0]-a[0])
 const perch=ease((frame-18)/3)*ease((30-frame)/3)
 const scale=ease(frame/4)*ease((44-frame)/5)
 bug.visible=scale>.001
 activeVisitor=bug
 if(!bug.visible)return
 bug.scale.setScalar(1.24*scale)
 // Touch the cone with the tail, with the wings clear of the surface.
 bug.position.set(mix(a[1],b[1],u),mix(a[2],b[2],u)+4*sin(PI*u)*(1-perch),mix(a[3],b[3],u))
 bug.rotation.set(-.22,-.36+.22*sin(frame*.36)-.18*perch,-.36+.62*ease((frame-28)/5))
 const fold=mix(.68+.56*cos(frame*PI*.64),.22+.14*cos(frame*1.1),perch)
 for(const {side,hinge}of wings)hinge.rotation.y=-side*fold
}
// The Fright Is Mutual. Bend the canvas and its two pen strokes together
// from the ball of the foot. Keep the laces and ankle behind the bend.
let activeFright=null
const frightLines=[[60,33,74,52],[68,17,96,26],[68,1,89,-3]]
function ghostFright(h,r,t){
 const frame=12*t
 const spread=ease((frame-10)/3)*ease((23-frame)/5)
 const bounce=(start,duration)=>{
  const q=clamp((frame-start)/duration)
  return 4*q*(1-q)
 }
 r.crown.position.y+=34*bounce(12,8)+10*bounce(20,5)
 if(!spread)return 0
 if(!r.fright){
  const marks=group(h.body),toes=[]
  marks.name='Three startle marks'
  for(const [x,y,u,v] of frightLines){
   const a=V(x,y,0),b=V(u,v,0)
   paintMesh(rod(marks,0x241d17,2.35,a,b,1.94),217)
   paintMesh(egg(marks,0x241d17,x,y,0,2.35),217)
   paintMesh(egg(marks,0x241d17,u,v,0,1.94),217)
  }
  for(const {shoe} of r.feet)for(const mesh of shoe.children){
   const pos=mesh.geometry?.attributes.position
   if(!pos||!pos.array.some((v,i)=>i%3===2&&v>17))continue
   const base=pos.array.slice(),points=[]
   for(let i=0;i<pos.count;i++){
    const f=max(0,(pos.getZ(i)-17)/24)
    if(f>0)points.push([i,f*f])
   }
   toes.push({pos,base,points})
  }
  r.fright={marks,toes,lines:frightLines}
 }
 const {marks,toes}=activeFright=r.fright
 const curl=ease((frame-11)/3)*ease((22-frame)/4)
 for(const {pos,base,points} of toes){
  for(const [i,f] of points)pos.setXYZ(i,base[3*i],base[3*i+1]+10*f*curl,base[3*i+2]-2.8*f*curl)
  pos.needsUpdate=true
 }
 // A single fan of three ink strokes, readable from either profile.
 const flash=ease((frame-11)/2)*ease((19-frame)/2)
 marks.visible=flash>0
 if(flash){
  h.body.getWorldQuaternion(marks.quaternion)
  marks.quaternion.invert().multiply(cam.quaternion)
  marks.scale.setScalar(.95+.05*flash)
  marks.position.copy(V(17,123,0).applyQuaternion(r.sheet.quaternion)).add(r.sheet.position)
 }
 return spread
}
function clearFright(){
 if(!activeFright)return
 activeFright.marks.visible=false
 for(const {pos,base} of activeFright.toes){pos.array.set(base);pos.needsUpdate=true}
 activeFright=null
}
// The same blue, five-petalled flowers Ghost carries in the street.
// Root them beside his shoes, independent of his rise on the last beat.
function forgetMeNots(h,r,f){
 const open=ease((f-2)/9)*ease((43-f)/8)
 if(!open)return
 if(!r.sprig){
  const plant=group(h.body),flowers=[]
  plant.name='Forget-me-nots'
  for(const [x,y,z] of [[-18,38,10],[3,57,-16],[19,29,6]]){
   const blossom=group(plant,x,y,z)
   paintMesh(rod(plant,0x50785a,1.8,V(),V(x,y,z)),217)
   for(let i=0;i<5;i++){
    const a=TAU*i/5
    paintMesh(egg(blossom,0x89bada,8*cos(a),8*sin(a),0,5.8),218)
   }
   for(const side of [-1,1])paintMesh(egg(blossom,0xffcb45,0,0,side*3.6,4.6),218)
   flowers.push(blossom)
  }
  r.sprig={plant,flowers}
 }
 const {plant,flowers}=r.sprig
 activeVisitor=plant
 plant.visible=true
 plant.position.set(82,-h.root.position.y/(h.root.scale.y*h.body.scale.y)+2,195)
 plant.scale.setScalar(open)
 plant.rotation.z=.055*sin(f*.34)
 for(const [i,flower] of flowers.entries()){
  flower.rotation.y=[-.42,1.18,.32][i]
  flower.scale.setScalar(.55+.45*ease((f-5-2*i)/5))
 }
}
function familyBeat(id,h,p,t,index=-1){
 const r=h.beatRig
 function tip(node,x,y,z){
  if(!node)return
  node.rotation.x+=x;node.rotation.y+=y;node.rotation.z-=z
 }
 function hop(amount){
  h.root.position.y+=max(0,p.h)*amount*h.root.scale.y*h.body.scale.y
 }
 function look(node,q=1){tip(node,.4*p.p*q,.72*p.y*q,.35*p.z*q)}
 function lean(node,q=1){tip(node,.32*p.b*q,.46*p.t*q,.285*p.s*q)}
 // Directions are the viewer's left and right in Front. These rotations
 // remain in model space through a full turn. Positive pitch looks down.
 function arm(side){
  const pos=side>0
  return {open:pos?p.r:p.l,reach:pos?p.g:p.f,curl:pos?p.d:p.c,flick:pos?p.v:p.w}
 }
 const rotate=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
 function swing(side,a,scale=1){
  const extent=max(a.open,0)
  return rotate(-1.05*a.reach*scale,-side*(.56*a.reach+.2*extent)*scale,side*(1.35*extent+.22*min(0,a.open))*scale)
 }
 // Lift from the authored sole, never the group origin. Timed steps
 // return the foot along its arc until it meets the original foothold.
 function stepAccent({side,foot}){
  const right=side>0,frame=12*t
  const pulse=(a,b,c)=>frame<b?ease((frame-a)/(b-a)):ease((c-frame)/(c-b))
  const pair=(l,r)=>right?r:l
  let pitch=0,lift=0,depth=0,out=0
  if(h.head3){
   if(id==='r34'){
    // The leading foot changes at the apex, before both feet land.
    const switchAt=index===0?1-2*ease((frame-8)/6):index===3?p.t*1.8:-p.t
    const lead=side*switchAt*p.h
    depth=18*lead;lift=6*max(0,-lead);pitch=-.38*lead
    if(index===4&&!right)lift=7*pulse(5,9,14)
   }else if(id==='r62'){
    // One toe peeks past the sheet. The other drifts under the hem.
    const peek=index===0?pair(0,ease(p.h/.39)):index===3?max(0,side*p.s)*1.6:0
    depth=19*peek-7*p.h;out=4*peek;pitch=-.39*peek+.18*p.h
    lift=3*peek
   }else if(id==='r58'&&index===3){
    const mark=pair(pulse(1,5,10)+pulse(11,15,20),pulse(6,10,15)+pulse(16,20,24))
    lift=10*mark;depth=10*mark;pitch=-.26*mark
   }else if(id==='r55'&&index===1){
    const back=pair(pulse(6,11,16),pulse(12,16,22))
    lift=7*back;depth=-13*back;pitch=.21*back
   }else if((id==='r41'&&index===0)||(id==='r54'&&index===1)){
    pitch=.31*max(0,p.b)*(right?1:.42)
   }else if(id==='r56'&&index===4){
    pitch=.31*max(0,side*p.y)
   }else if((id==='r45'&&index===0)||(id==='r54'&&index===0)||(id==='r36'&&index===2)){
    pitch=-.36*max(0,side*p.y)
   }else if(id==='r61'&&index===1){
    out=8*p.h;pitch=-.28*p.h;lift=pair(4,1)*p.h
   }else if(id!=='r42'){
    pitch=(.16-side*.19)*p.h;depth=side*7*p.h
   }
  }else{
   if(id==='b18'&&index===2){
    const slide=pair(pulse(8,14,20),pulse(3,9,14))
    lift=5*slide;out=side*8*slide
   }else if(id==='b18'&&index===0){
    pitch=.7*max(0,side*p.s)
   }else if(id==='b2'&&index===0){
    pitch=.22*p.b
   }else if(id==='b10'&&index===1||id==='b14'&&index===1){
    pitch=-.25*max(0,side*p.y)
   }else if(id==='b8'&&index===2||id==='b19'&&index===3){
    pitch=.24*min(0,p.b)
   }else{
    pitch=.31*p.h;depth=side*5*p.h
   }
  }
  if(!pitch&&!lift&&!depth&&!out)return
  foot.rotation.x+=pitch
  const c=cos(foot.rotation.x),s=sin(foot.rotation.x)
  let floor=Infinity
  if(h.head3)floor=5*c-3*s-hypot(5*c,11*s)
  else for(const [y,z] of foot.userData.sole)floor=min(floor,c*y-s*z)
  foot.position.y=lift-floor
  foot.position.z+=depth
  foot.position.x+=side*out
 }
 if(id==='mountain'){
  hop(42)
  if(index===1){
   // Follow with the eyes first. The whole ridge ducks under the
   // butterfly and freezes until it changes direction again.
   butterflyWatch(r,t)
   // The clouds drift up ahead of the landing so the small wings
   // stay legible against the sky from either side of the ridge.
   const drift=29*ease(t)*ease((44-t*12)/10)
   for(const cloud of r.clouds)cloud.position.y+=drift
   for(const eye of r.pupils){
    eye.position.x+=6.7*p.y
    eye.position.y-=4.6*p.p
    eye.position.z+=2.3*p.p-eye.userData.eye*1.48*p.y
   }
  }
  if(index===3){
   const lag=sin(PI*clamp((t*12-13)/26))
   r.clouds[1].position.x-=15*lag
   r.clouds[1].position.y-=8*lag
  }
  if(index===4){
   r.clouds[0].position.x+=14*p.y
   r.clouds[0].position.y-=15*p.p
  }
  tip(r.trunk,.2*p.b+.135*p.p,.31*p.t+.32*p.y,.175*p.s+.12*p.z)
  r.trunk.position.y-=13*max(0,p.b)+3*max(0,p.p)
  tip(r.fir,.07*p.k,0,.33*p.k)
  r.settleHem()
 }else if(id==='ghost'){
  const f=t*12
  const hold=(a,b,c,d)=>ease((f-a)/(b-a))*ease((d-f)/(d-c))
  const ask=index===0?hold(4,8,19,23):0
  const bow=index===1?hold(24,28,34,39):0
  const meet=index===2?hold(27,32,38,43):0
  const stop=index===3?hold(4,8,14,19):0
  const smell=index===4?hold(6,13,22,27):0
  const lookUp=index===4?hold(22,27,32,36):0
  // Float through the loop seam. The pace and holds belong to the score.
  h.root.position.y+=(15+48*p.h)*h.root.scale.y*h.body.scale.y
  tip(r.sheet,.145*p.p+.14*p.b+.10*bow,.26*p.y+.12*p.t,.16*p.z+.125*p.s)
  r.sheet.position.x+=17*p.s
  r.sheet.position.y+=7*(abs(p.s)+abs(p.z))+5*abs(p.b)
  r.sheet.position.z+=9*ask+15*stop+12*smell
  tip(r.crown,.12*p.k,0,.28*p.k+.21*ask-.22*lookUp)
  r.crown.position.y+=8+4*p.k+8*ask+16*lookUp+7*meet+15*abs(p.p)
  const {beat,gaze,speaking}=r.cloth
  gaze.value.set(1.6*p.y,-4*smell+6*lookUp-2*ask-5*stop-2*p.p)
  speaking.value=ask>.65||meet>.58||bow>.7||smell>.7?1:0
  const blink=hold(16,17,18,19)*ask+hold(13,15,21,23)*smell+bow
  beat.value.set(4*p.z,5*p.b,-7*p.s,12-10.8*blink)
  if(index===4)forgetMeNots(h,r,f)
  const startle=index===1?ghostFright(h,r,t):0
  for(const {side,shoe,shin} of r.feet){
   const drift=p.h*(side*p.s-.55*p.b)
   const ankle=V(0,27.9,0).applyQuaternion(shoe.quaternion).add(shoe.position)
   const hip=V(side*19,34,side*4).applyQuaternion(r.sheet.quaternion).add(r.sheet.position)
   // Let the shoes trail the sheet, with one shoe leading in profile.
   ankle.z+=side*7+11*drift
   ankle.y+=7*max(0,-drift)+side*3*p.h
   shoe.rotation.x+=.13+.26*drift
   if(index===3){
    // The toes reach forward, brake on frame eight and stay there for
    // the overshoot. The body swings back before the cuffs let go.
    const kick=hold(3,8,14,21),rebound=hold(14,17,18,23)
    ankle.x+=side*9*kick
    ankle.z+=kick*(24+side*9)-13*rebound
    ankle.y+=kick*(8+side*4-48*p.h)+5*rebound
    shoe.rotation.x-=.54*kick-.1*rebound
    shoe.rotation.z=side*.14*kick
   }
   if(startle){
    const kick=V(side*56,-78+side*4,side*31)
    ankle.lerp(hip.clone().add(kick),startle)
    shoe.quaternion.slerp(rotate(-.49,side*1.04,side*.06),startle)
   }
   shoe.position.copy(V(0,-27.9,0).applyQuaternion(shoe.quaternion)).add(ankle)
   between(shin,ankle,hip)
  }
 }else if(id==='b0'){
  hop(39);lean(r.cowl,.8);look(r.neck,.94)
  r.cowl.position.y-=6*max(0,p.b)
  r.cowl.position.x+=6*p.s
  stitchNeck()
  tip(r.crest,.15*p.k,0,.19*p.k);tip(r.tail,.22*p.k,-.16*p.t,0)
  r.feet.forEach((foot,i)=>{
   const leg=r.legs[i]
   if(index===3)foot.position.y+=5*max(0,(i?1:-1)*p.y)
   if(!leg)return
   const a=V(0,4,0).applyQuaternion(foot.quaternion).add(foot.position)
   const b=V(foot.position.x,leg.geometry.parameters.height-26,i?-8:8).applyQuaternion(r.cowl.quaternion).add(r.cowl.position)
   leg.position.lerpVectors(a,b,.5)
   leg.scale.y=a.distanceTo(b)/leg.geometry.parameters.height
   leg.quaternion.setFromUnitVectors(V(0,1),b.sub(a).normalize())
  })
  for(const {wing,side,joint,root} of r.wings){
   const a=arm(side),spread=a.open
   wing.quaternion.premultiply(rotate(.45*spread+.14*a.flick,-side*(1.13*spread+.92*a.reach),side*1.43*spread))
   wing.position.copy(joint).sub(root.clone().applyQuaternion(wing.quaternion))
  }
 }else if(id==='bloom'){
  hop(40);lean(r.torso,.67);look(r.head,.85);tip(r.flower,0,0,.26*p.k)
  r.sleeves.forEach((sleeve,i)=>{
   const side=i?1:-1,a=arm(side),wrist=i?r.grip:r.hand
   // Keep the groceries hanging below the grip; the loaded arm has
   // a shorter sweep than the free hand.
   const q=swing(side,a,i?.38:1),before=sleeve.quaternion.clone()
   const cuff=V(0,-33).applyQuaternion(before).add(sleeve.position)
   const v=wrist.position.clone().sub(cuff)
   sleeve.quaternion.premultiply(q)
   cuff.sub(sleeve.position).applyQuaternion(q).add(sleeve.position)
   const fore=rotate(-a.curl*(i?.48:1.28),0,side*.46*a.open).multiply(q)
   wrist.position.copy(v.applyQuaternion(fore).add(cuff))
   r.link(r.arms[i],cuff,wrist.position)
   if(i){
    tip(r.bag,.13*a.reach,0,.17*a.flick)
    r.bag.position.set(0,74,2).multiply(r.bag.scale).applyQuaternion(r.bag.quaternion).negate().add(wrist.position)
   }else{
    wrist.quaternion.premultiply(fore)
    wrist.rotateZ(.64*a.flick)
   }
  })
 }else if(h.limbs){
  const cop=id==='cop'
  hop(cop?47:32);lean(h.body,.72);look(h.head,.82)
  if(cop&&index===0){
   // Cap Trouble. Let the whole patrol cap slide across the near lip,
   // then roll off square while he holds himself at attention.
   const k=p.k,square=max(0,-k),slip=max(0,k)
   h.hat.position.x+=11*slip-24*square
   h.hat.position.z+=24*square+6*slip
   h.hat.position.y+=-2.6*square+8*slip
   tip(h.hat,.355*slip+.075*square,.09*square-.36*slip,.515*slip-.245*square)
  }else tip(cop?h.hat:h.cap,.095*p.k,0,.13*p.k)
  for(const {s,upper,arm:link,lower,elbow,wrist,can} of h.limbs){
   const a=arm(s),q=swing(s,a,can?.68:1)
   if(cop){
    link.quaternion.premultiply(q)
    elbow.rotateX(-1.32*a.curl-.34*a.reach)
    elbow.rotateZ(s*.54*a.open)
    wrist.rotateZ(.67*a.flick)
    continue
   }
   const shoulder=V(s*30,44,4)
   const hello=index===3&&!can?clamp(a.open/.65):0
   const fore=rotate(-1.14*a.curl,0,s*(can?.2:.5)*a.open+.56*hello).multiply(q)
   const delta=wrist.position.clone().sub(elbow.position).applyQuaternion(fore)
   elbow.position.sub(shoulder).applyQuaternion(q).add(shoulder)
   wrist.position.copy(elbow.position).add(delta)
   between(link,shoulder,elbow.position);between(lower,elbow.position,wrist.position)
   upper.quaternion.copy(link.quaternion);upper.rotateX(PI)
   if(can){
    const shake=rotate(.25*a.reach,0,-.36*a.flick)
    can.quaternion.premultiply(shake)
    wrist.quaternion.premultiply(shake)
    can.position.set(0,-1,14).applyQuaternion(wrist.quaternion).add(wrist.position)
   }else{
    wrist.quaternion.premultiply(fore)
    wrist.rotateZ(.61*a.flick)
    // Turn the palm out during the greeting. Its normal belongs to
    // the wrist in character space and stays put as the viewer turns.
    if(hello)wrist.quaternion.slerp(rotate(0,-.46,2.26+.5*a.flick),hello)
   }
  }
 }else if(h.head3){
  const ghost=h.ch===62
  hop(ghost?29:40);lean(h.body,ghost?.46:.88);look(h.head3,ghost?.43:.91)
  h.body.position.x+=4*p.s
  h.body.position.y-=ghost?0:5*max(0,p.b,p.n)
  tip(h.tail,.085*p.k,.32*p.k,0)
  tip(h.headFlower||h.hat,.065*p.k,0,.12*p.k)
  // Bring the backwards brim to the fingers rather than stretching
  // an arm across the cheek. The glasses tip down with the head.
  const tug=id==='r54'&&index===1?clamp(p.d/.71):0
  if(tug){
   h.head3.rotation.z-=.55*tug
   h.head3.position.y-=5*tug
   h.hat.rotation.z-=.105*tug
  }
  for(const legData of h.feet){
   stepAccent(legData)
   const {side,leg,foot}=legData
   const a=V(side*13,6).applyQuaternion(h.body.quaternion).add(h.body.position)
   between(leg,a,V(0,5).applyQuaternion(foot.quaternion).add(foot.position))
  }
  for(const {side,upper,lower,elbow,hand} of h.hands){
   const a=arm(side)
   // Off Duty opens along a diagonal, one arm arcing up past the
   // cheek, the opposite arm trailing behind the shoulder.
   const stretch=id==='r33'&&index===4?clamp(a.open/(side>0?.82:.86)):0
   const reach=mix(.91+.91*max(0,a.open)+.18*min(0,a.open),side>0?2.18:1.37,stretch)
   const bend=mix(.63+2.02*max(0,a.open)+.19*min(0,a.open)+.68*a.curl,side>0?2.36:1.48,stretch)
   const yaw=mix(-side*((a.reach<0?.66:1.14)*a.reach+.37*a.curl+.23*a.open),side>0?-.48:-1.03,stretch)
   const origin=V(side*16.5,37,11).applyQuaternion(h.body.quaternion).add(h.body.position)
   const step=(n,angle,depth)=>V(0,-n,0).applyQuaternion(rotate(-depth,yaw,side*angle))
   elbow.position.copy(origin).add(step(18,reach,.74*a.reach))
   hand.position.copy(elbow.position).add(step(17,bend,1.35*a.curl+.85*a.reach))
   // Roll the solid mitten at its pivot. Lead the turn with a small
   // forearm follow-through so the silhouette reads at street scale.
   if(a.flick){
    hand.position.sub(elbow.position).applyQuaternion(rotate(-.15*a.flick,0,side*.16*a.flick)).add(elbow.position)
   }
   // On the conductor's downbeat the forearm already covers most of
   // the arc. Keep the fast wrist change smaller than a solo flick.
   const downbeat=id==='r58'&&(index===0||index===4)||id==='r42'&&index===1
   const flick=(downbeat?.4:.81)*a.flick
   hand.rotation.set(-.24*a.curl-.28*flick,yaw+.24*side*flick,
    side*(bend-.35+(downbeat?.17:.5)*a.open+flick))
   let target,press
   if(id==='r42'&&index===0&&side<0){
    // Lower outside pad of the DJ's actual left cup, in hat space.
    const cup=h.hat.getObjectByName('Left earcup')
    target=V(-9,-12,.25).add(cup.position).applyQuaternion(h.hat.quaternion).add(h.hat.position)
    press=clamp(a.curl/.88)
   }else if(id==='r52'&&index===0&&side<0){
    target=V(-5,-16,34);press=a.curl
   }else if(id==='r35'&&index===3&&side>0){
    target=V(6,-17,34);press=clamp(a.curl/.98)
    const frame=t*12%31
    if(frame>22)press=max(press,ease((27-frame)/5))
   }else if(id==='r55'&&index===1&&side>0){
    target=V(14,-5,32);press=clamp(a.curl/.92)
   }else if(tug&&side>0){
    target=V(23,18,-5).applyQuaternion(h.hat.quaternion).add(h.hat.position)
    press=tug
   }else if(id==='r48'&&index===3&&side<0){
    target=V(-27,0,23);press=clamp(a.curl/.83)
   }else if(id==='r61'&&index===4&&side>0){
    target=V(31,-5,20);press=clamp(a.curl/.92)
   }
   if(press>0){
    target.applyQuaternion(h.head3.quaternion).add(h.head3.position)
      .applyQuaternion(h.body.quaternion).add(h.body.position)
    // Solve to the fingertips, keeping both 18/17 unit links rigid.
    const palm=rotate(.08,-side*.35,side*3.24)
    const aim=target.sub(V(0,-9.4,0).applyQuaternion(palm)).sub(origin)
    const span=clamp(aim.length(),1.1,34.98)
    aim.normalize()
    const along=(span*span+35)/(2*span)
    const pole=V(side,-.38,.28)
    pole.addScaledVector(aim,-pole.dot(aim)).normalize()
    const up=pole.multiplyScalar(Math.sqrt(max(0,324-along*along))).addScaledVector(aim,along)
    const down=aim.multiplyScalar(span).sub(up)
    function bendTo(v,goal){
     const q=new T.Quaternion().setFromUnitVectors(v.clone().normalize(),goal.normalize())
     return v.applyQuaternion(new T.Quaternion().slerp(q,press))
    }
    const lowerLink=hand.position.clone().sub(elbow.position)
    bendTo(elbow.position.sub(origin),up).add(origin)
    hand.position.copy(bendTo(lowerLink,down)).add(elbow.position)
    hand.quaternion.slerp(palm,press)
   }
   between(upper,origin,elbow.position);between(lower,elbow.position,hand.position)
  }
 }else{
  hop(46);lean(h.body,.86);look(h.pivot||h.body,h.pivot?.91:.52)
  h.body.position.x+=7*p.s
  h.body.position.y-=7*max(0,p.b,p.n)
  tip(h.tail,.22*p.k,-.16*p.t,0);tip(h.crest,.08*p.k,0,.13*p.k)
  for(const {side,hinge} of h.wings){
   const a=arm(side),spread=1.69*a.open
   hinge.rotation.x+=.36*spread-.77*a.reach+.27*a.flick
   hinge.rotation.y-=side*(.48*spread+.81*a.reach)
   hinge.rotation.z+=side*(spread+.25*a.flick)
  }
  for(const legData of h.feet){
   stepAccent(legData)
   const {side,leg,foot}=legData
   const hip=V(side*(h.k?18.5:13),(h.k===12?68:h.k?42:51)-h.y,h.k===14||h.k===8?side*5:0)
   hip.applyQuaternion(h.body.quaternion).add(h.body.position)
   between(leg,hip,V(0,h.k?9:10,h.k?0:3).applyQuaternion(foot.quaternion).add(foot.position))
  }
 }
}
