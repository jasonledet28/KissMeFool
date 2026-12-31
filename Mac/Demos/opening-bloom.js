// Keep the street rig on the crossing's authored marks. The track uses its
// own sportswear. Only these joints move, never the gameplay drawing or P.
const bloomPose=(()=>{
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
 const speaking=egg(head,ink,0,-20,34,3.7,2,2.4)
 paintMesh(speaking,175)
 pen(rig,166)
 pen(skirt,165)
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
   part.scale.z=2.3
   part.position.z+=1.7
  }
 }
 pen(bun,167)
 pen(flower,178)
 pen(flower.children.at(-1),180)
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
  stroke(head,177,.68,[V(s*30,-9,37),V(s*27,-5,38)])
  stroke(coat,166,.74,[V(s*48,96,24),V(s*45,104,25)])
 }
 // Rounded underskirt, scalloped continuously around the back too.
 const hem=skirt.children[0].geometry.attributes.position
 for(let i=0;i<hem.count;i++){
  const a=Math.atan2(hem.getX(i),hem.getZ(i)/.74)
  const r=Math.hypot(hem.getX(i),hem.getZ(i)/.74)
  if(r>40&&r<52)hem.setY(i,70+6*(1-Math.sqrt(abs(cos(a*6)))))
 }
 bag.scale.set(1.12,1.05,1.08)
 bread.position.x=14
 bread.scale.y=1.23
 bread.rotation.x=-.18
 pen(bag,168)
 pen(bread,170)
 for(const child of bag.children){
  if(child.name==='Daisy'){
   pen(child,181)
   pen(child.children.at(-1),182)
  }else if(child.geometry?.type==='SphereGeometry'){
   pen(child,169)
   child.position.y-=2
  }else if(child.geometry?.parameters?.radius===1.58){
   pen(child,169)
   child.scale.z=.77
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
  stroke(grip,182,.8,[V(x,-10,5*s),V(x-.6,-7,6.8*s),V(x,-4,6.8*s)])
 }
 for(let i=0;i<2;i++){
  pen(arms[i],181+i)
  pen(sleeves[i],179+i)
  pen(shins[i],185+i)
 }
 pen(hand,181)
 hand.scale.z=1.6
 high.forEach((old,i)=>{
  rig.remove(old)
  const shoe=makeCastSneaker(i?1:-1,true,true)
  shoe.scale.setScalar(.735)
  shoe.userData.turnBow(i?-.64:.64)
  rig.add(shoe)
  high[i]=shoe
 })
 const torso=group(rig,0,96,0)
 for(const part of [...rig.children]){
  if(part===torso||high.includes(part)||shins.includes(part))continue
  torso.add(part);part.position.y-=96
 }
 const legs=shins.map((shin,i)=>{
  const thigh=shin.clone(),joint=egg(rig,paper,0,0,0,4.6)
  rig.add(thigh);paintMesh(joint,185+i)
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
 function opening(index,out){
  const f=pair[index],shoe=SHOES[index]
  if(shoes.visible&&f.m.visible&&lip.length>8){
   out.set(0,0,0)
   for(let i=0;i<8;i++)out.add(sample.fromBufferAttribute(f.attr,lip[Math.floor((lip.length-1)*i/8)]))
   f.m.updateWorldMatrix(true,false)
   f.m.localToWorld(out.multiplyScalar(.125))
   out.y-=.014
  }else{
   shoe.card.userData.card.updateWorldMatrix(true,false)
   WARDROBE.shoeOpening(shoe,out)
  }
  rig.worldToLocal(out)
 }
 function link(mesh,a,b){
  mesh.position.lerpVectors(a,b,.5)
  mesh.scale.y=(dir.subVectors(b,a).length()+1)/mesh.geometry.parameters.height
  mesh.quaternion.setFromUnitVectors(axis,dir.normalize())
 }
 const angle=(a,b,f)=>a+Math.atan2(sin(b-a),cos(b-a))*f
 function armsAt(walk,jump,worry,swing,wave,toss,t){
  for(let i=0;i<2;i++){
   const sleeve=sleeves[i],wrist=i?grip:hand
   // Connect the wrist to a point *inside* the cuff in every pose.
   sleeve.rotation.set(i?-.09-.19*walk+swing:.09+.46*walk-.9*toss,
    0,i?.57+.18*jump+.12*worry:-.52-.27*jump-.25*worry-.74*toss-wave*(1.69+.12*sin(t*12)),'ZXY')
   cuff.set(0,-33,0).applyQuaternion(sleeve.quaternion).add(sleeve.position)
   wrist.position.set(i?18:-3,i?-65:-54,i?17:0).applyQuaternion(sleeve.quaternion).add(sleeve.position)
   link(arms[i],cuff,wrist.position)
   if(!i){
    hand.quaternion.copy(sleeve.quaternion)
    hand.rotateZ(.12-wave*(.36+.22*sin(t*12)))
    hand.rotateY(-.46-(PI-.46)*wave)
   }
  }
  grip.rotation.set(.1,.14,.68+.13*walk)
  bag.rotation.set(.14*walk+.43*swing,-.42,-.065-.08*jump+.035*walk)
  bread.rotation.z=-.27+.042*walk+.009*sin(t*4)
  bag.position.set(0,74,5).multiply(bag.scale).applyQuaternion(bag.quaternion).negate().add(grip.position)
 }
 return function bloomPose(body,t){
  const u=body.userData,placed=!u.openingBloom,still=placed&&u.act==='Rest'
  const heading=Math.atan2(u.hx??0,u.hz??1)
  const local=placed?streetGait(u,t,(u.actorHeight||1.86)*1.125/400*fit,106,150):null
  const hop=placed&&u.act==='Hop'?Math.max(0,sin(PI*clamp(((u.phase||0)-.16)/.66))):0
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
  const wave=placed?local.wave:phase==='waving'?ease(age/.25):depart?1-ease(age/.31):0
  const toss=q.tip?ease((age-.08)/.24)-ease((age-.38)/.42)-.15*sin(PI*clamp(age/.16)):0
  let yaw=-PI/2
  if(phase==='ask'||on||phase==='decline'){
   yaw=angle(yaw,q.askYaw,ease(q.curbTimeInShot/.36)*(phase==='decline'?1-ease(age/.56):1))
   if(on)yaw=angle(yaw,-PI/2,ease((age-.24)/.49))
  }else if(riding)yaw=P.yaw+PI
  else if(off)yaw=angle(P.yaw+PI,q.thanksYaw,ease((age-.23)/.49))
  else if(depart)yaw=angle(q.thanksYaw,PI,ease(age/.44))
  else if(phase!=='waiting')yaw=q.thanksYaw
  root.position.set(q.x,q.height,q.z)
  root.rotation.y=yaw
  torso.position.set(walk*2,96-13*bend+4*abs(walk)+1.65*sway-3*worry,0)
  torso.rotation.set(.08*weight-.06*worry+.08*jump,0,.014*sway+.034*walk)
  if(gait&&gait.weight){
   torso.position.set(3.1*gait.sway,96+3.15*gait.rise+.55*sway,0)
   torso.rotation.set(gait.lean,-.042*gait.drive,gait.roll)
  }
  head.rotation.set(.048*sin(clock*2)+.11*worry+(chatting?.054+.022*sin(clock*14):0),
    .66*(c?.head||0)+.05*walk,.035*sin(clock*1.9))
  // She tilts her head before the wave. Her bun, daisy and bread
  // follow with a small delay, anchored at their respective sockets.
  const greeting=chatting?sin(PI*clamp(age/.86)):0
  const bob=sin(4*clock)*wave
  head.rotation.z+=.078*greeting-.068*wave
  head.rotation.x+=.052*greeting
  bun.rotation.z=.032*walk+.032*bob
  flower.rotation.z=.29+.056*bob+.034*walk
  flower.rotation.x=.043*walk+.054*greeting
  const blink=still?0:Math.pow(max(0,cos(clock*1.84+2)),94)
  for(const eye of pupils)eye.scale.y=7.56*(1-.91*blink)
  for(const line of mouth)line.visible=!chatting
  speaking.visible=chatting;speaking.scale.y=1.9+2.1*abs(sin(clock*15))
  armsAt(walk,jump,worry,c?.swing||0,wave,toss,clock)
  const borrow=ease((join-.86)/.14)
  if(borrow){
   rig.updateWorldMatrix(true,false)
   opening(0,collars[0]);opening(1,collars[1])
  }
  for(const {shoe,shin,thigh,joint,side,scale} of legs){
   const lead=side<0,step=lead?c?.step||0:0,raise=lead?c?.lift||0:0
   const foot=gait&&gait.weight?castStep(gait,side,gait.run?24:13):null
   const size=1-ease((join-.44)/.24)
   shoe.visible=size>.12
   shoe.scale.copy(scale).multiplyScalar(max(.001,size))
   shoe.position.set(side*(20+6*jump),raise*17+jump*(lead?22:11)+(foot?.lift||0),
     (step*.35-weight*.23)/(.00465*fit)+(foot?foot.z:side*walk*34))
   shoe.rotation.set(-.17*raise+.19*jump,side*(.64-.58*(gait?.weight||0)),0)
   if(placed)shoe.position.z+=side*7*(1-gait.weight)
   if(foot){
    const turn=shoe.rotation.y,c=cos(turn)
    const anchor=(13*c+Math.sign(foot.pitch)*Math.hypot(18*sin(turn),26.5*c))*shoe.scale.z
    shoe.rotation.x=foot.pitch
    shoe.position.y+=anchor*sin(foot.pitch)
    shoe.position.z+=anchor*(1-cos(foot.pitch))
   }
   // The little shoes contract around the cuff, never away from the ankle.
   ankle.set(0,25,0).applyQuaternion(shoe.quaternion)
   shoe.position.addScaledVector(ankle,1-size)
   ankle.multiplyScalar(size).add(shoe.position)
   if(borrow){
    const collar=collars[(collars[0].x<collars[1].x)===lead?0:1]
    ankle.lerp(collar,borrow)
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
