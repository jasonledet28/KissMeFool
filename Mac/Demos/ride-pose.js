// Fit the shared 3D cast to the existing ride geometry.
// Match the game's actual deck, crank and bar dimensions. In the street
// meshes +X points forward, in the cast +Z does, so pedal sides reverse.
const poseRide3=(()=>{
 const hip=V(),ankle=V(),axis=V(),bend=V(),tip=V(),mid=V(),dir=V()
 const inv=new T.Quaternion(),turn=new T.Quaternion()
 const down=V(0,-1,0),xAxis=V(1,0,0)
 function grip(arm,body,x,y,z,open=false){
  const {shoulder,elbow,wrist,side}=arm
  // A saved attachment can have an angled pivot, unlike a stock sleeve.
  const a=elbow.position.length(),b=wrist.position.length()
  if(!a||!b)return
  inv.copy(body.quaternion).invert()
  tip.set(x,y,z).sub(body.position).applyQuaternion(inv)
  axis.subVectors(tip,shoulder.position)
  const d=max(.01,axis.length())
  axis.divideScalar(d)
  const stretch=max(1,d/(a+b)),reach=d/stretch
  bend.set(side*.75,-1,-.25)
  bend.addScaledVector(axis,-bend.dot(axis)).normalize()
  const along=(a*a-b*b+reach*reach)/(2*reach)
  mid.copy(axis).multiplyScalar(along).addScaledVector(bend,Math.sqrt(max(0,a*a-along*along)))
  shoulder.quaternion.setFromUnitVectors(dir.copy(elbow.position).normalize(),mid.normalize())
  shoulder.scale.setScalar(stretch)
  mid.multiplyScalar(a)
  dir.copy(axis).multiplyScalar(reach).sub(mid).normalize()
  turn.setFromUnitVectors(bend.copy(wrist.position).normalize(),dir)
  elbow.quaternion.copy(shoulder.quaternion).invert().multiply(turn)
  // Reuse the closed Animation Lab grip, rotated to wrap a horizontal
  // tube. Keep custom art and objects already attached to edited wrists.
  if(open)return
  if(wrist.name.startsWith('Open hand ')){
   if(!arm.rideGrip){
    arm.rideGrip=group(elbow)
    syncPeople3.gripHand(arm.rideGrip,side<0?211:212)
    arm.rideGrip.position.copy(wrist.position)
   }
   const hand=arm.rideGrip
   hand.visible=true;wrist.visible=false
   hand.scale.set(-side*.91/stretch,.96/stretch,.71/stretch)
   hand.quaternion.copy(turn).invert().multiply(inv)
   hand.quaternion.multiply(turn.setFromUnitVectors(down,xAxis))
  }else{
   wrist.quaternion.copy(turn).invert().multiply(inv)
   wrist.rotateX(-PI/2)
  }
 }
 poseRide3.reach=grip
 return poseRide3
 function poseRide3(h,src,u,t,size){
  const model=src.userData.rideModel3,rig=h.performance
  if(!model||!rig||!(size>0))return
  const {body,head,arms,legs}=rig
  const bike=u.act==='Bicycle',skate=u.act==='Skateboard'
  const scale=model.scale.x/size,pedals=model.userData.pedals
  const phase=u.phase||0,beat=sin(phase*TAU)
  const push=bike?0:ease((phase-.01)/.17)*ease((.78-phase)/.34)
  const recover=ease((phase-.49)/.11)*ease((.91-phase)/.21)
  const deck=(skate?15:14.5)*scale
  const planted=legs?.rideLegs
  if(!planted||!arms||!body)return
  // The first ride already gives the rider and deck separate heights
  // during the flip. Absorb take-off and landing with the knees.
  const crouch=clamp(1-src.scale.y/src.scale.x,0,.18)
  if(bike){
   if(!pedals)return
   // Alien's shoes dangle from the saucer. Keep its own hover intact.
   if(!planted.length){
    body.position.y=84*scale+3.6*sin(2*t)
    body.position.z=-12*scale
    return
   }
   body.position.y=66*scale+sin(phase*TAU*2)*1.3
   body.position.z=-17*scale
  }else{
   body.position.y+=deck-7-11*push-crouch*120
   body.position.z=skate?4:-6
  }
  body.rotation.x+=bike?.27:.10+.09*push+crouch
  head.rotation.x-=bike?.18:.06
  if(skate){
   body.rotation.y-=.58*(1-push)
   head.rotation.y+=.49*(1-push)
  }
  for(const l of planted){
   const {side,shoe,joint,thigh,shin,sole,ankleY,ankleZ,length}=l
   let low=Infinity
   for(let j=1;j<sole.length;j+=3)low=min(low,sole[j])
   if(bike){
    const {pad}=pedals.find(p=>p.s===-side)
    shoe.rotation.set(0,side*.06,0)
    shoe.position.set(-pad.position.z*scale,(pad.position.y+.9)*scale-low,pad.position.x*scale)
   }else{
    const kick=side<0?push:0
    const z=side*(skate?27:22)-(skate?0:7)+(14-55*ease((phase-.1)/.46))*kick
    const y=deck*(1-kick)+(side<0?14*recover:0)
    shoe.rotation.set(0,(skate?-.98+side*.23:side*.11)*(1-kick),0)
    shoe.position.set(side*(5+29*kick),y-low,z)
   }
   ankle.set(0,ankleY,ankleZ).applyQuaternion(shoe.quaternion).add(shoe.position)
   hip.copy(l.hip).applyQuaternion(body.quaternion).add(body.position)
   axis.subVectors(ankle,hip)
   const d=max(.01,axis.length())
   axis.divideScalar(d)
   bend.set(skate?-.5:side*.23,0,1)
   bend.addScaledVector(axis,-bend.dot(axis)).normalize()
   joint.position.lerpVectors(hip,ankle,.5).addScaledVector(bend,.5*Math.sqrt(max(0,length*length-d*d)))
   between(shin,ankle,joint.position)
   between(thigh,joint.position,hip)
  }
  if(!h.releaseRide)h.releaseRide=()=>{
   for(const {shoulder,wrist,rideGrip} of arms){
    shoulder.scale.setScalar(1)
    if(rideGrip){rideGrip.visible=false;wrist.visible=true}
   }
  }
  for(const arm of arms){
   const {side,shoulder}=arm
   if(skate){
    shoulder.rotation.z+=side*(.42+.35*push+crouch*2)
    shoulder.rotation.x+=side*.38*beat
   }else{
    const bar=bike?pedals[0].grip:null
    grip(arm,body,side*15*scale,(bike?bar[1]:85)*scale,(bike?bar[0]-3:29)*scale-6)
   }
  }
 }
})()
