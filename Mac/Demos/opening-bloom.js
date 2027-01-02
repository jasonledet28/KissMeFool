// Keep the street rig on the crossing's authored marks. The track uses its
// own sportswear. Only these joints move, never the gameplay drawing or P.
const bloomPose=(()=>{
 const greet=townActionClock()
 const root=gran.root,rig=new T.Group(),find=name=>rig.getObjectByName(name)
 rig.add(...gran.body.children)
 gran.body.add(rig)
 const fit=1.25
 rig.scale.setScalar(fit)
 const high=rig.children.filter(m=>/high-top/i.test(m.name))
 const rods=rig.children.filter(m=>m.geometry?.type==='CylinderGeometry')
 const shins=rods.filter(m=>m.position.y<90),arms=rods.filter(m=>m.geometry.parameters.radiusTop>4&&m.position.y>90)
 const sleeves=rig.children.filter(m=>m.name==='Sleeve')
 const hand=find('Hand'),grip=find('Bag grip'),bag=find('Groceries')
 // Preserve the saved bun-to-sole height without changing the crossing's
 // coordinates or the borrowed shoes. The sleeve and bag share a single grip.
 function pen(part,id){
  part.traverse(m=>{
   if(!m.isMesh)return
   const a=m.geometry.attributes.pigment
   for(let i=3;i<a.array.length;i+=4)a.array[i]=24+id
   a.needsUpdate=true
  })
 }
 function stroke(parent,id,r,points){
  const line=path(parent,ink,r,points,18)
  paintMesh(line,id)
  return line
 }
 const hair=find('Hair'),bun=find('Bun'),flower=head.getObjectByName('Daisy')
 const coat=find('Coat'),skirt=find('Skirt'),bread=find('Baguette')
 const pupils=head.children.filter(m=>abs(m.userData.eye)===.5)
 const mouth=head.children.filter(m=>abs(m.userData.eye)===1)
 const speaking=egg(head,ink,0,-20.5,35.4,4,2,.88)
 speaking.rotation.x=.45
 paintMesh(speaking,175)
 pen(rig,168)
 pen(find('Collar'),179)
 pen(head,175)
 pen(hair,176)
 // Ease the last curls around the nape, closing the gaps below the ears.
 for(const curl of hair.children){
  if(curl.position.z<0&&curl.position.y<0){
   curl.scale.y*=1.14
   curl.scale.x*=1.13
  }
 }
 for(const part of rig.children){
  if(part.geometry?.type==='ExtrudeGeometry'&&part.position.z<-30){
   part.scale.z=1.35
   part.position.z+=3.1
  }
 }
 pen(bun,167)
 // Broader rounded petals leave a cushion of paper around each gold disk.
 function daisy(part,id){
  pen(part,id)
  for(const petal of part.children.slice(0,-1)){
   petal.scale.x=8.15
   petal.scale.y=10.3
   petal.position.multiplyScalar(1.05)
  }
  const disk=part.children.at(-1)
  disk.scale.set(6.9,6.9,3.6)
  pen(disk,id+1)
 }
 flower.scale.multiplyScalar(1.085)
 flower.position.x-=1.5
 flower.rotation.y=-.29
 daisy(flower,179)
 pen(find('Glasses'),177)
 for(const e of pupils)seatInk(e,head.children[0])
 for(const m of head.children)if(m.isMesh&&m.scale.x===6)pen(m,181)
 // One silhouette for each curl cluster, with a pair of light drawn arcs.
 for(const s of [-1,1]){
  const cap=bun.children[0],points=[]
  for(let j=0;j<=8;j++){
   const x=s*(4+j*1.95),y=6+4*sin(PI*j/8)-j*.36
   const z=cap.position.z+cap.scale.z*Math.sqrt(1-((x-cap.position.x)/cap.scale.x)**2-((y-cap.position.y)/cap.scale.y)**2)
   points.push(V(x,y,z))
  }
  stroke(bun,167,.79,points)
 }
 for(const s of [-1,1]){
  stroke(head,177,.68,[V(s*30,-9,31),V(s*27,-5,34)])
  stroke(coat,168,.74,[V(s*48,96,24),V(s*45,104,25)])
 }
 // Round the petticoat in depth. A turned-under edge keeps each
 // scallop distinct where the hem comes in front of the stockings.
 const panel=skirt.children[0],vertices=[],indices=[],count=192
 for(let j=0;j<count;j++){
  const a=TAU*j/count,x=sin(a),z=cos(a)
  const edge=75+2.8*x*x-6.6*Math.sqrt(.07+cos(6*a)**2)
  for(const [r,y] of [[0,83],[45,edge+3],[49,edge],[51,edge+.9],[53,89],[0,91]]){
   vertices.push(x*r,y,.74*z*r)
  }
  for(let k=0;k<5;k++){
   const l=j*6+k,r=((j+1)%count)*6+k
   indices.push(l,r,l+1,r,r+1,l+1)
  }
 }
 panel.geometry.dispose()
 panel.geometry=new T.BufferGeometry()
 panel.geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 panel.geometry.setIndex(indices)
 panel.material=mat(paper)
 paintMesh(panel,167)
 // Bow the hem and broaden the collar lobes, leaving the neckline attached.
 for(const mesh of coat.children){
  const pos=mesh.geometry.attributes.position
  if(mesh.name==='Collar'){
   for(let j=0;j<pos.count;j++){
    const x=pos.getX(j),y=pos.getY(j)
    const spread=clamp((165-y)/13)
    pos.setXYZ(j,x*(1+.21*spread),y+.55*spread,pos.getZ(j)-.005*x*x*spread)
   }
  }else if(mesh.geometry.type==='BufferGeometry'||mesh.geometry.type==='TubeGeometry'){
   for(let j=0;j<pos.count;j++){
    const y=pos.getY(j)
    if(y<95)pos.setY(j,y+3.8*(pos.getX(j)/57)**2)
   }
  }
 }
 bag.scale.set(1.12,1.05,1.08)
 bread.position.x=12.5
 bread.scale.y=1.23
 bread.rotation.x=-.42
 pen(bag,169)
 pen(bread,170)
 for(const child of bag.children){
  if(child.name==='Daisy'){
   daisy(child,181)
  }else if(child.geometry?.type==='SphereGeometry'){
   pen(child,171)
   child.position.y-=2
  }else if(child.geometry?.parameters?.radius===1.58){
   // The two loops leave opposite bag faces and meet inside her fist.
   const side=Math.sign(child.geometry.parameters.path.points[0].z)
   const loop=[V(-12,44,side*16),V(-12,58,side*15),V(-9,69,2+side*5),
    V(0,74,2+side*1.15),V(8,70,2+side*4),V(12,60,side*14),V(12,44,side*16)]
   child.geometry.dispose()
   child.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(loop),30,1.28,8)
   child.material=mat(ink)
   paintMesh(child,171)
  }
 }
 // Animation Lab gripPath, curved knuckles around the top of both handles.
 grip.clear()
 const outline=new T.Shape()
 outline.moveTo(-5,9.36);outline.quadraticCurveTo(-10,7.51,-10,2)
 outline.quadraticCurveTo(-12,-1,-9,-3);outline.bezierCurveTo(-10,-9,-6,-12,-2,-9)
 outline.quadraticCurveTo(2,-12,5,-8);outline.bezierCurveTo(10,-9,12,-3,10,2)
 outline.quadraticCurveTo(9.25,8.01,5,9.36)
 const palm=add(grip,new T.Mesh(new T.ExtrudeGeometry(outline,{depth:10,bevelSize:1.3,bevelThickness:1.7,bevelSegments:4,curveSegments:9}),mat(paper)),0,0,-5)
 paintMesh(palm,182)
 for(const s of [-1,1])for(const x of [-2,5]){
  stroke(grip,182,.8,[V(x,-10.6,6.6*s),V(x-.6,-7.5,6.8*s),V(x,-4.8,6.8*s)])
 }
 for(let i=0;i<2;i++){
  pen(arms[i],181+i)
  const sleeve=sleeves[i]
  pen(sleeve,179+i)
  sleeve.scale.x=1.09
  sleeve.scale.z=1.09
  const side=i?1:-1
  sleeve.position.x+=side*1.6
  stroke(sleeve,179+i,.69,[V(-side*4,-25,13.5),V(-side*1,-26,14.2),V(side*2,-26.5,14.1)])
  pen(shins[i],165+i)
 }
 pen(hand,181)
 hand.scale.z=1.6
 high.forEach((old,i)=>{
  rig.remove(old)
  const shoe=makeCastSneaker(i?1:-1,true,true,'bloom')
  shoe.scale.setScalar(.735)
  // Keep the round patch on the quarter panel and fan the bow across
  // the tongue. Both stay seated as the entire shoe steps forward.
  shoe.userData.turnBow(i?-.23:.23)
  const bow=shoe.children.find(o=>o.isGroup&&o.position.y>30)
  bow.rotation.y=i?-.57:.57
  bow.position.x=i?-7.2:7.2
  bow.rotation.x=-.10
  rig.add(shoe)
  high[i]=shoe
 })
 const torso=group(rig,0,96,0)
 for(const part of [...rig.children]){
  if(part===torso||high.includes(part)||shins.includes(part))continue
  torso.add(part);part.position.y-=96
 }
 // Cache the actual lower sneaker rings once for heel and toe contact.
 const sole=[],profile=high[0].children[0].geometry.attributes.position
 for(let i=0;i<profile.count;i++){
  if(profile.getY(i)<5)sole.push(profile.getX(i),profile.getY(i),profile.getZ(i))
 }
 const legs=shins.map((shin,i)=>{
  const thigh=shin.clone(),joint=egg(rig,paper,0,0,0,4.6)
  rig.add(thigh);paintMesh(joint,165+i)
  return {shin,thigh,joint,shoe:high[i],scale:high[i].scale.clone(),side:i?1:-1}
 })
 const axis=V(0,1),dir=V(),hip=V(),ankle=V(),cuff=V(),sample=V(),tipOffset=V()
 const collars=[V(),V()]
 let lastTip=-1
 // Read the eight compass points on the inside lip from the same deformed
 // mesh that is in this frame. A sock or custom design keeps its 2D anchor.
 const lip=[]
 const {p,tri,pieces}=HighTops.model
 for(let j=0;j<tri.length;j+=4){
  if(pieces[tri[j+3]].name!=='Inside collar')continue
  for(let k=j;k<j+3;k++){
   const index=tri[k]
   if(p[index*5+4]===0&&!lip.includes(index))lip.push(index)
  }
 }
 lip.sort((a,b)=>a-b)
 function opening(index,out,space=rig){
  const f=pair[index],shoe=SHOES[index]
  const street=shoe.stepYaw!=null
  if(street)streetFoot(shoe,f)
  if((street||shoes.visible&&f.m.visible)&&lip.length>8){
   out.set(0,0,0)
   for(let i=0;i<8;i++)out.add(sample.fromBufferAttribute(f.attr,lip[Math.floor((lip.length-1)*i/8)]))
   f.m.updateWorldMatrix(true,false)
   f.m.localToWorld(out.multiplyScalar(.125))
   if(street)projectStreetLip(f.m,out)
   else out.y-=.014
  }else{
   shoe.card.userData.card.updateWorldMatrix(true,false)
   WARDROBE.shoeOpening(shoe,out)
   // The flat shoe and its sock must cover the end of the leg too.
   out.addScaledVector(lipRay.subVectors(out,cam.position).normalize(),.085)
  }
  if(space){space.updateWorldMatrix(true,false);space.worldToLocal(out)}
  return out
 }
 gran.shoeOpening=opening
 function link(mesh,a,b){
  mesh.position.lerpVectors(a,b,.5)
  mesh.scale.y=(dir.subVectors(b,a).length()+1)/mesh.geometry.parameters.height
  mesh.quaternion.setFromUnitVectors(axis,dir.normalize())
 }
 const angle=(a,b,f)=>a+Math.atan2(sin(b-a),cos(b-a))*f
 const offerRotation=new T.Quaternion(),offerAngles=new T.Euler()
 function armsAt(walk,jump,worry,swing,wave,toss,t,carry,explain){
  for(let i=0;i<2;i++){
   const sleeve=sleeves[i],wrist=i?grip:hand
   // Connect the wrist to a point *inside* the cuff in every pose.
   sleeve.rotation.set(i?-.09-.19*walk+swing:.09+.46*walk-.9*toss,
    0,i?.55-.036*wave+.18*jump+.12*worry:-.52-.27*jump-.25*worry-.74*toss,'ZXY')
   // Sweep out from the shoulder into the space ahead of the chin.
   const offer=wave+explain
   if(!i)sleeve.position.z=14*offer
   if(!i&&offer){
    sleeve.rotation.set(sleeve.rotation.x*(1-offer)-1.88*wave-1.38*explain,
      0,sleeve.rotation.z+(.07+.08*sin(t*8))*wave-.08*explain,'XYZ')
   }
   cuff.set(0,-33,0).applyQuaternion(sleeve.quaternion).add(sleeve.position)
   wrist.position.set(i?17:-2,i?-66:-54,i?17:0).applyQuaternion(sleeve.quaternion).add(sleeve.position)
   if(i)wrist.position.y+=9*carry
   link(arms[i],cuff,wrist.position)
   if(!i){
    hand.quaternion.copy(sleeve.quaternion)
    hand.rotateZ(.12)
    hand.rotateY(-.46)
    if(offer)hand.quaternion.slerp(offerRotation.setFromEuler(offerAngles.set(
      wave?-2.74:-2.26,wave?-.54:-.69,wave?-.03+.29*sin(t*12):-.37,'YXZ')),offer)
   }
  }
  grip.rotation.set(.04,-.55,.48+.10*walk)
  bag.rotation.set(.14*walk+.43*swing,-.08+.57*carry,-.065-.08*jump+.035*walk)
  bread.rotation.z=-.21+.042*walk+.012*sin(t*4)+.045*wave
  bag.position.set(0,74,2).multiply(bag.scale).applyQuaternion(bag.quaternion).negate().add(grip.position)
 }
 let heldHop=0
 gran.beatRig={torso,head,sleeves,arms,link,hand,grip,bag,flower}
 return function bloomPose(body,t){
  const u=body.userData,placed=!u.openingBloom,still=placed&&u.act==='Rest'
  const heading=Math.atan2(u.hx??0,u.hz??1)
  const story=u.openingBloom
  bag.visible=!story?.track
  // While riding or tipping, the ankles and palm must track live external
  // objects. Re-solve those constraints on every render of the handoff.
  const contact=story&&(story.join>0||story.tip?.visible)
  if(!contact&&holdCastPose(root,body,t,story?.phase??u.act)){
   if(story){
    root.position.set(story.x,story.height,story.z)
    if(story.phase==='walk')root.rotation.y=P.yaw+PI
   }else{
    root.position.y+=heldHop
    root.rotation.y=heading
   }
   return
  }
  const local=placed?streetGait(u,t,(u.actorHeight||1.86)*1.125/400*fit,106,150):null
  const phaseAt=placed?greet(local,u,t,typeof review==='undefined'):0
  const hop=placed&&u.act==='Hop'?Math.max(0,sin(PI*clamp((phaseAt-.16)/.66))):0
  heldHop=.21*hop
  const q=u.openingBloom||{
   phase:u.act==='Talk'?'ask':'placed',clock:still?0:t,age:t,join:0,jump:hop,
   x:root.position.x,height:root.position.y+.21*hop,z:root.position.z,
   askYaw:heading,thanksYaw:heading,curbTimeInShot:1
  }
  const {phase,clock,age,join,jump,curbAct:c}=q
  const on=phase==='hop',off=phase==='out',depart=phase==='depart',riding=phase==='walk'
  const chatting=phase==='ask'||phase==='thanks'
  // Only her own shoes on the return path. While riding, her legs still
  // follow the two live collars and the player remains the sole clock.
  const gait=placed?local:depart&&q.departWalking?castGait(q.travel/.78,false,ease(age/.15),.78/(.00465*fit)):null
  const walk=riding?shoeWalk*sin(shoePh*TAU):gait?-gait.drive:0
  const bend=on||off?sin(PI*clamp(age/.22))+.85*sin(PI*clamp((age-.79)/.21)):0
  const weight=c?.weight||0,worry=c?.worry||0,sway=sin(clock*2.65)
  const wave=placed?local.wave:phase==='waving'?ease(age/.25):phase==='waiting'&&q.track?ease((sin(clock*2)+.2)*1.4):depart?1-ease(age/.31):0
  const toss=q.tip?ease((age-.08)/.24)-ease((age-.38)/.42)-.15*sin(PI*clamp(age/.16)):0
  let yaw=q.track?q.askYaw:-PI/2
  if(phase==='ask'||on||phase==='decline'){
   yaw=angle(yaw,q.askYaw,ease(q.curbTimeInShot/.36)*(phase==='decline'?1-ease(age/.56):1))
   if(on)yaw=angle(yaw,q.track?P.yaw+PI:-PI/2,ease((age-.24)/.49))
  }else if(riding)yaw=P.yaw+PI
  else if(off)yaw=angle(P.yaw+PI,q.thanksYaw,ease((age-.23)/.49))
  else if(depart)yaw=angle(q.thanksYaw,PI+(q.exitYaw||0),ease(age/.44))
  else if(phase!=='waiting')yaw=q.thanksYaw
  root.position.set(q.x,q.height,q.z)
  root.rotation.y=yaw
  torso.position.set(walk*2,96-13*bend+4*abs(walk)+1.65*sway-3*worry,0)
  torso.rotation.set(.08*weight-.06*worry+.08*jump,0,.014*sway+.034*walk)
  if(gait&&gait.weight){
   torso.position.set(3.1*gait.sway,96+3.15*gait.rise+.55*sway,0)
   torso.rotation.set(gait.lean,-.042*gait.drive,gait.roll)
  }
  head.rotation.set(.048*sin(clock*2)+.11*worry+(chatting?.012+.023*sin(clock*14):0),
    .66*(c?.head||0)+.05*walk,.035*sin(clock*1.9))
  // She tilts her head before the wave. Her bun, daisy and bread
  // follow with a small delay, anchored at their respective sockets.
  const greeting=chatting?sin(PI*clamp(age/.86)):0
  // A little answering tilt and a settling flower on the second wave.
  const bob=sin(4*clock)*wave
  head.rotation.z+=.023*bob
  const explain=chatting?(1-wave)*ease(age/.22)*(.83-.17*cos(6*clock)):0
  if(placed){
   const turn=(typeof review==='undefined'?PI:0)-heading
   head.rotation.y+=.51*sin(turn)**3*ease((cos(turn)+.75)/.75)
  }
  head.rotation.y+=.068*wave*sin(2*clock-.3)-.24*explain
  bun.rotation.x=.027*sin(4*clock-.7)*wave
  head.rotation.z+=.078*greeting-.068*wave
  head.rotation.x+=.026*greeting
  bun.rotation.z=.032*walk+.032*bob
  flower.rotation.z=.29+.056*bob+.034*walk
  flower.rotation.x=.043*walk+.054*greeting
  const blink=still?0:Math.pow(max(0,cos(clock*1.84+2)),94)
  for(const eye of pupils)eye.scale.y=7.56*(1-.91*blink)
  for(const line of mouth)line.visible=!chatting
  speaking.visible=chatting;speaking.scale.y=1.9+1.57*abs(sin(clock*15))
  // Lift and turn the bag clear of her stride as she picks up speed.
  armsAt(walk,jump,worry,c?.swing||0,wave,toss,clock,local?.runBlend??0,explain)
  const borrow=cuffBlend(join)
  if(borrow){
   opening(0,collars[0]);opening(1,collars[1])
  }
  for(const {shoe,shin,thigh,joint,side,scale} of legs){
   const lead=side<0,step=lead?c?.step||0:0,raise=lead?c?.lift||0:0
   const foot=gait&&gait.weight?castStep(gait,side,gait.run?24:13):null
   const size=personalShoeSize(join)
   shoe.visible=size>.12
   shoe.userData.treadLift=raise*17+jump*(lead?22:11)+(foot?.lift||0)
   shoe.scale.copy(scale).multiplyScalar(max(.001,size))
   shoe.position.set(side*(20+6*jump),raise*17+jump*(lead?22:11)+(foot?.lift||0),
     (step*.35-weight*.23)/(.00465*fit)+(foot?foot.z:side*walk*34))
   shoe.rotation.set(-.17*raise+.19*jump,side*(.94-.88*(gait?.weight||0)),0)
   if(placed)shoe.position.z+=side*7*(1-gait.weight)
   if(foot){
    const turn=shoe.rotation.y,c=cos(turn)
    const anchor=(13*c+Math.sign(foot.pitch)*Math.hypot(18*sin(turn),26.5*c))*shoe.scale.z
    shoe.rotation.x=foot.pitch
    const cy=cos(foot.pitch),sy=sin(foot.pitch),s=sin(turn)
    let floor=Infinity
    for(let i=0;i<sole.length;i+=3){
     floor=min(floor,sole[i+1]*cy-(sole[i+2]*c-sole[i]*s)*sy)
    }
    shoe.position.y-=floor*shoe.scale.y
    shoe.position.z+=anchor*(1-cos(foot.pitch))
   }
   // The little shoes contract around the cuff, never away from the ankle.
   ankle.set(0,25,0).applyQuaternion(shoe.quaternion)
   shoe.position.addScaledVector(ankle,1-size)
   ankle.multiplyScalar(size).add(shoe.position)
   if(borrow){
    const collar=collars[(collars[0].x<collars[1].x)===lead?0:1]
    shoe.position.sub(ankle)
    ankle.lerp(collar,borrow)
    shoe.position.add(ankle)
   }
   hip.set(side*20,3,0).applyQuaternion(torso.quaternion).add(torso.position)
   joint.position.lerpVectors(hip,ankle,.5)
   const flex=clamp((80-hip.distanceTo(ankle))*.48,0,15)
   joint.position.z+=foot?4*gait.weight-2*gait.rise+14*foot.fold:flex+2
   joint.position.x+=side*bend*7
   link(shin,ankle,joint.position);link(thigh,joint.position,hip)
  }
  // The crossing still owns the tip and its flight. Offset its visible
  // start from the flat drawing to her actual palm, fading to the same shoe.
  if(q.tip?.visible&&clock!==lastTip){
   lastTip=clock
   if(age<=q.windup){
    hand.updateWorldMatrix(true,false)
    hand.localToWorld(tipOffset.set(0,-6,6)).sub(q.release)
   }
   q.tip.position.addScaledVector(tipOffset,1-clamp((age-q.windup)/q.flight))
  }
 }
})()
