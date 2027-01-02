// The game remains the only clock, camera, movement and collision authority.
// Keep the source meshes alive for speech anchors, hatch shadows and gameplay.
const syncCast=(()=>{
 const {cos,sin,PI,atan2,hypot,min,max}=Math
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
 const axisX=V(1),axisY=V(0,1),axisZ=V(0,0,1)
 const legStart=V(),legEnd=V(),direction=V(),twist=new T.Quaternion(),flap=new T.Quaternion()
 const displaced=new Map()
 for(const o of [mt,bird,gran]){o.shade.visible=false;o.root.visible=false}
 const pouch=gran.body.getObjectByName('Groceries')
 const feet=bird.body.children.filter(o=>o.name==='Foot')
 const legs=bird.body.children.filter(o=>o.geometry?.type==='CylinderGeometry')
 const mountainFeet=mt.body.children.filter(o=>o.name==='Footing')
 const bill=neck.getObjectByName('Orange bill'),billPoint=V(0,4.9,18.2)
 const billBase=bill.position.clone(),mouth=V(),target=V()
 const greet=openingGame?townActionClock():null
 const crownY=crest.position.y
 const tail=cowl.getObjectByName('Tail')
 const stance=feet.map(foot=>foot.position.clone())
 const rockFeet=mountainFeet.map(foot=>foot.position.z)
 const sky=clouds.map(c=>c.position.clone())
 if(openingGame)billPoint.fromBufferAttribute(bill.children[0].geometry.attributes.position,6)
 const wings=plumage.map((wing,i)=>{
  const side=i?1:-1,anchor=V(side*52,78,10)
  // The last quill ring closes at the shoulder. Register that same
  // vertex on both mirrored wings, independent of camera and flap.
  const surface=wing.children[wing.children.length-1].geometry.attributes.position
  const root=V().fromBufferAttribute(surface,surface.count-1)
  const tip=V().fromBufferAttribute(wing.children[0].geometry.attributes.position,0)
  const reach=tip.sub(root).applyQuaternion(wing.quaternion).normalize()
  const joint=V(side*44,71,15)
  return {wing,side,root,joint,reach,rest:wing.quaternion.clone(),anchor,offset:wing.position.clone().sub(anchor)}
 })
 const smallSteps=gran.body.children.filter(o=>o.isGroup&&/high-top/i.test(o.name))
 const moveFoot=smallSteps[0],curbLeg=gran.body.children.find(o=>o.geometry?.type==='CylinderGeometry')
 // Story actors normally occur once. Snapshot their posed transforms when
 // another placement needs the same performer in the very same frame.
 // Share materials and static geometry. Copy only deforming vertex buffers.
 const doubles=new Map()
 function keepPose(actor){
  if(actor===ghost)faceGhostCrown()
  if(!doubles.has(actor))doubles.set(actor,Object.assign([],{used:0}))
  const pool=doubles.get(actor)
  function duplicate(src){
   const dst=src.isMesh?new T.Mesh(src.geometry,src.material):new T.Group()
   // A frozen Ghost owns its cloth uniforms. Keep its mouth, stream
   // and blinking independent of the next resident using this model.
   if(actor===ghost&&src.name==='Drape'){
    dst.material=src.material.clone()
   }else if(src.material?.uniforms?.uCastCoat){
    dst.material=src.material.clone()
    dst.material.uniforms={...src.material.uniforms,uCastCoat:{value:src.material.uniforms.uCastCoat.value.clone()}}
   }
   dst.name=src.name
   for(const child of src.children)dst.add(duplicate(child))
   return dst
  }
  function copy(src,dst){
   dst.position.copy(src.position);dst.scale.copy(src.scale);dst.quaternion.copy(src.quaternion)
   dst.visible=src.visible;dst.renderOrder=src.renderOrder
   if(actor===ghost&&src.name==='Drape'){
    const from=src.material.uniforms,to=dst.material.uniforms
    to.beat.value.copy(from.beat.value)
    to.trail.value=from.trail.value
    to.speaking.value=from.speaking.value
    to.gaze.value.copy(from.gaze.value)
   }
   if(src.material?.uniforms?.uCastCoat)dst.material.uniforms.uCastCoat.value.copy(src.material.uniforms.uCastCoat.value)
   const p=src.geometry?.attributes.position
   if(p?.version){
    if(dst.geometry===src.geometry){
     dst.geometry=src.geometry.clone()
    }else{
     dst.geometry.attributes.position.array.set(p.array)
     dst.geometry.attributes.position.needsUpdate=true
    }
   }
   for(let i=0;i<src.children.length;i++)copy(src.children[i],dst.children[i])
  }
  if(!pool[pool.used]){
   const root=duplicate(actor.root)
   pool.push(root);world.add(root)
  }
  copy(actor.root,pool[pool.used++])
 }
 let mountain=null
 function standIn(source,actor,size){
  if(!source||!source.visible||!source.parent)return false
  if(openingGame){
   if(displaced.has(source)||!castSourceVisible(source))return false
   if(actor.root.visible)keepPose(actor)
  }else if(source.parent!==(INTERIOR.on?INTERIOR.scene:scene))return false
  displaced.set(source,source.layers.mask)
  source.layers.mask=0
  actor.root.visible=true
  source.getWorldPosition(actor.root.position)
  actor.root.scale.setScalar(size/actor.body.scale.y)
  // Neutral stance plus a small fringe of ink, in each model's own units.
  source.userData.modelSpan=size*(actor===bird?122:actor===mt?123:actor===gran?151:117)
  return true
 }
 // Keep the original spreader, including the butter and daisy, on the
 // moving handoff plane. It appears only in the authored profile shot.
 blade.visible=false
 const gripGroup=new T.Group()
 bird.body.add(gripGroup)
 const art=new T.ShaderMaterial({
  uniforms:{ink:{value:null},pull:{value:0}},side:T.DoubleSide,
  vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 st; uniform sampler2D ink; uniform float pull; void main(){vec4 c=texture2D(ink,st);if(st.x>pull||c.a<.39)discard;gl_FragColor=vec4(c.rgb,188./255.);}'
 })
 const spreader=new T.Mesh(new T.PlaneGeometry(217,46.44).translate(28.21,0,0),art)
 spreader.rotation.y=-PI/2;gripGroup.add(spreader)
 const butter=[[-52,-153,3.6,-8],[17,-210,4.6,11],[56,-94,3,7],[40,-170,2.7,-10]].map(([x,y,r,spin])=>{
  const speck=new T.Mesh(new T.SphereGeometry(1,10,6),new T.MeshBasicMaterial({color:0xffda55}))
  bird.body.add(speck);paintMesh(speck,164)
  return {x,y,r,spin,speck}
 })
 function spread(grip){
  gripGroup.visible=!!grip&&grip.pull>0
  if(gripGroup.visible){
   if(!art.uniforms.ink.value){
    const tex=new T.CanvasTexture(grip.knife)
    tex.minFilter=T.LinearFilter;tex.generateMipmaps=false
    art.uniforms.ink.value=tex
   }
   art.uniforms.pull.value=grip.pull
   gripGroup.position.set(-60,-2.17*grip.y,2.17*grip.x)
   gripGroup.rotation.x=grip.angle
  }
  const age=grip?.spray??-1
  for(const {speck,x,y,r,spin} of butter){
   speck.visible=age>=0&&age<.56
   if(!speck.visible)continue
   const k=r*2.17*min(1,(.56-age)*8)
   speck.position.set(-57,(88-y*age-325*age*age)*2.17,(55+x*age)*2.17)
   speck.scale.set(k,k,k*1.35);speck.rotation.x=age*spin
  }
 }
 bird.beatRig={cowl,neck,crest,tail,wings,legs,feet}
 function guide(b,t,I){
  const a=(openingGame?b.openingPose:b.studyPose)||{},g=b.grip,flight=a.flight||0
  const placed=openingGame&&!!a.gait,still=placed&&a.act==='Rest'
  const wave=placed?a.gait.wave||0:0,talking=placed&&a.act==='Talk'
  // The placed actor's distance clock only advances on Walk and Run.
  const phrase=TAU*t*.82,speech=TAU*t*.79
  const syllable=talking?(.52+.48*sin(speech*3))*(.72+.28*cos(speech)):0
  const voice=b.mouth||b.repair?.mouth||syllable
  const bow=b.striking?b.peck||0:0,proud=a.proud||0
  const tilt=I?.cam?.lean||0
  // Dialogue and the knot strike own their entire pose. On the ground
  // keep the guide on the original distance clock, including the wire strut.
  let gait=a.gait
  if(openingGame&&!gait&&!flight&&!bow&&!g&&!b.wireCard&&a.stride>0&&b.rg){
   const wire=b.strut!=null
   const distance=wire?.2:b.rg.cyc
   gait=castGait(wire?2*b.strut:b.rg.ph,false,a.stride,distance*217/b.m.scale.y)
  }
  const nod=gait?gait.weight*sin(gait.phase*TAU*2-.4):0
  // A pigeon leads each step with its head, then briefly holds it
  // steady as the chest catches up. The tail counters on a delay.
  const beat=gait?gait.phase*TAU*2:0
  const strut=openingGame&&gait?gait.weight:0
  const thrust=strut*(sin(beat+.55)+.28*sin(2*beat+1.1))
  if(openingGame){
   tail.rotation.x=.13+.065*strut*cos(beat-.6)+.06*syllable+.06*wave
   tail.position.set(0,-35,-18)
  }
  // Hold a listening tilt for a beat, then answer with a quick double
  // wave. The rescue and knife handoff keep their authored gestures.
  const listen=placed&&!still?(1-gait.weight)*(1-wave)*(.5+.5*sin(TAU*t*.38-.8))**4:0
  const flick=wave*sin(2*phrase-.36)
  // Follow the existing pinky-promise gesture down to the near wing.
  // Its tilt pulse is already timed to the check before the shrug.
  const check=b.wireCard===3&&!b.striking?max(0,a.tilt||0):0
  const startle=b.wireCard===1&&!b.striking?a.alert||0:0
  const cock=.21*listen-.15*wave+.045*flick+.38*check-.12*startle
  bird.root.rotation.y=b.striking?0:b.dir||0
  const turn=2.06*bow+.34*flight+.13*(a.inspect||0)-.13*proud+tilt
  cowl.rotation.x=turn+(gait?.lean||0)*.63
  cowl.rotation.z=(gait?.roll||0)+.075*wave
  cowl.position.set(0,30-(a.bodyY||0)*1.35-7*(a.squash||0),0)
  if(gait){
   cowl.position.x+=gait.sway*3
   cowl.position.y+=gait.rise*2.45
  }
  neck.rotation.x=(openingGame?.118:.067)*nod+(a.tilt||0)*.7+.31*(still?0:a.dip||0)-.16*proud+.08*voice-.115*wave
  neck.rotation.z=cock
  neck.rotation.y=-.24*listen+.16*wave-.86*check
  neck.rotation.x+=(1.28-turn-neck.rotation.x)*bow
  neck.position.y=110-(a.headY||0)*.59+2.2*wave+1.7*syllable
  neck.position.z=19+3.6*thrust+1.8*listen
  if(openingGame)stitchNeck()
  bill.position.copy(billBase);bill.rotation.x=.14*voice;bill.scale.y=1+.23*voice
  // The 3D bill has a fixed length. Solve the tiny forward shift of
  // the breast at each peck so its actual point touches the original knot.
  if(bow){
   mouth.copy(billPoint).multiply(bill.scale).applyQuaternion(bill.quaternion).add(bill.position)
    .applyAxisAngle(axisX,1.28-2.06).add(neck.position).applyAxisAngle(axisX,2.06)
   target.copy(I.wire.knot).sub(bird.root.position).multiplyScalar(217/b.m.scale.y).sub(mouth)
   // Feet stay in place while the weight passes over the wire.
   cowl.position.lerp(target,bow)
   cowl.position.y+=8*sin(PI*bow)
  }
  crest.rotation.z=.15+(still?0:.04*sin(t*4))-.24*cock-.038*wave*cos(2*phrase)
  crest.rotation.x=(a.crownTilt||0)-.052*nod
  crest.position.y=crownY+(a.crownLift||0)
  const blink=a.blink?1:still?0:max(0,1-Math.abs((t%3.55)-.09)/.09)
  eyes.forEach((o,i)=>{
   const lid=a.nestTest?a.nestTest.closed*(1-(i===0?a.nestTest.peek:0)):blink
   o.scale.y=eyeY[i]*(1-(a.nestTest ? .76 : .88)*lid)
  })
  feet.forEach((foot,i)=>{
   const side=i?1:-1,lift=i?a.liftR:a.liftL
   if(openingGame){
    // Splay the broad toes at rest, then toe forward into the strut.
    // Rotate about the same ankle that drives the rolling sole.
    foot.rotation.y=side*(.83-.68*(gait?.weight||0))
    foot.scale.y=1.22
   }
   foot.position.y=(lift||0)*1.9
   foot.position.z=stance[i].z-side*22*(a.step||0)
   if(gait){
    const f=castStep(gait,side,gait.run?13:8,true)
    foot.position.y=f.lift
    foot.position.z=f.z+(1-gait.weight)*(placed?-side*8:stance[i].z)
    rollCastFoot(foot,f.pitch,true)
   }else foot.rotation.x=0
   const shin=legs[i]
   if(!shin)return
   legStart.set(0,4,0).applyQuaternion(foot.quaternion).add(foot.position)
   legEnd.set(stance[i].x,shin.geometry.parameters.height-26+12*bow,(placed?-side*8:stance[i].z)+23*bow).applyQuaternion(cowl.quaternion).add(cowl.position)
   direction.copy(legEnd).sub(legStart)
   shin.position.lerpVectors(legStart,legEnd,.5)
   shin.scale.y=direction.length()/shin.geometry.parameters.height
   shin.quaternion.setFromUnitVectors(axisY,direction.normalize())
  })
  spread(g)
  for(const {wing,side,root,joint,reach,rest,anchor,offset} of wings){
   const gesture=placed?.145+(side>0?.49*wave+.2*flick:.07*wave)+syllable*(side>0?.24:.11):(side<0?a.wingL:a.wingR)||0
   const angle=gesture+(gait?(gait.run?.16:.045)*gait.weight*(1+side*gait.drive):0)
   const hold=side<0&&g?g.lift:0
   // Keep the striped wing rigid. The grip seats against the underside
   // of the feather as the shoulder turns through the knife stroke.
   flap.setFromAxisAngle(axisZ,side*(angle*1.08))
   flap.multiply(twist.setFromAxisAngle(axisY,-side*(angle*1.02)))
   flap.multiply(twist.setFromAxisAngle(axisX,angle*.43))
   if(hold){
    direction.copy(gripGroup.position).sub(cowl.position)
     .applyQuaternion(twist.copy(cowl.quaternion).invert()).sub(openingGame?joint:anchor)
    if(openingGame)flap.slerp(twist.setFromUnitVectors(reach,direction.normalize()),hold)
    else{
     const r=atan2(-37*direction.z+84*direction.y,-37*direction.y-84*direction.z)
     flap.slerp(twist.setFromAxisAngle(axisX,r),hold)
    }
   }
   wing.quaternion.multiplyQuaternions(flap,rest)
   if(openingGame){
    wing.position.copy(joint).sub(direction.copy(root).applyQuaternion(wing.quaternion))
   }else{
    wing.position.copy(offset).applyQuaternion(flap).add(anchor)
    const tuck=sin(angle*PI/2)*(1-hold)
    wing.position.x-=side*13*tuck+6*hold
    wing.position.y-=13*tuck
   }
  }
 }
 function mountainPose(m,t){
  const u=m.userData,p=(u.phase||0)*2*PI
  const walk=u.act==='Walk'||u.act==='Run',talk=u.act==='Talk'
  mt.root.rotation.y=atan2(u.hx??.35,u.hz??-1)
  if(openingGame)return strideMountain(u,t)
  ridge.scale.y=1+(talk?.025:.008)*sin(t*(talk?11:3.4))
  ridge.position.y=walk?3*sin(p)**2:0
  mountainFeet.forEach((foot,i)=>{
   const d=i?1:-1
   foot.position.y=walk?max(0,d*sin(p))*13:0
   foot.position.z=rockFeet[i]+d*(walk?25*cos(p):0)
  })
  clouds.forEach((c,i)=>{
   c.position.y=sky[i].y+sin(t*1.7+3*i)*2.2
   c.position.x=sky[i].x+1.8*cos(t+i*2)
  })
 }
 return function syncCast(t,dt,active=true,story=true){
  for(const [m,mask] of displaced)m.layers.mask=mask
  displaced.clear()
  for(const pool of doubles.values()){
   for(let i=0;i<pool.used;i++)pool[i].visible=false
   pool.used=0
  }
  mt.root.visible=gran.root.visible=bird.root.visible=false
  if(openingGame)ghost.root.visible=false
  const I=globalThis.INTRO,b=I?.B
  if(!active||(!I&&!openingGame))return
  // The crowned Pigeon keeps his model after handing control back to
  // his normal sidewalk behavior. Leave the rest of the flock alone.
  if(openingGame)for(const m of placed3){
   const u=m.userData,role=u.modelRole3||u.neighborRole
   const size=u.modelUnit3||u.actorHeight*1.35/480
   if(role==='mountain'&&standIn(m,mt,u.modelUnit3||u.actorHeight/257)){
    if(!holdCastPose(mt.root,m,t))mountainPose(m,t)
    mt.root.rotation.y=atan2(u.hx??.35,u.hz??-1)
    globalThis.WEATHER?.shoeFinish?.cast?.(m,mt.root)
   }else if(role==='ghost'&&standIn(m,ghost,size)){
    ghost.root.rotation.y=atan2(u.hx??0,u.hz??1)
    if(u.wear3||!holdCastPose(ghost.root,m,t))ghostPose(m,t)
   }else if(role==='bloom'&&standIn(m,gran,size)){
    bloomPose(m,t)
    globalThis.WEATHER?.shoeFinish?.cast?.(m,gran.root)
   }else if((role==='pigeon'||role==='b0')&&m!==b?.m){
    const unit=u.modelUnit3||u.actorHeight/400
    if(!(unit>0)||!standIn(m,bird,unit))continue
    bird.root.rotation.y=atan2(u.hx??0,u.hz??1)
    if(!holdCastPose(bird.root,m,t)){
     const gait=streetGait(u,t,unit,86,141)
     greet(gait,u,t,true)
     guide({dir:bird.root.rotation.y,openingPose:{gait,act:u.act,dip:.075*sin(t*4)}},t,I)
    }
   }
  }
  if(b&&(openingGame||b.guide&&!b.repair)&&standIn(b.m,bird,globalThis.labCastUnits?.b0*185/211||b.m.scale.y/217)){
   bird.root.rotation.y=b.striking?0:b.dir||0
   if(!openingGame||!holdCastPose(bird.root,b.m,t,b.openingPose?.act))guide(b,t,I)
  }
  if(!INTERIOR.on){
   if(openingGame){
    mountain=scene.children.find(o=>o.visible&&o.userData.openingRole==='mountain')
    {
     const ghostSource=people.find(p=>p.ch===5)?.m
     if(standIn(ghostSource,ghost,ghostSource?.userData.actorHeight*1.35/480||globalThis.labCastUnits?.ghost||2.07/400)){
      const u=ghostSource.userData
      ghost.root.rotation.y=Math.atan2(u.hx??-.35,u.hz??1)
      if(!holdCastPose(ghost.root,ghostSource,t))ghostPose(ghostSource,t)
     }
    }
   }else if(!mountain?.parent&&(I.hold||I.stage==='controls')){
    mountain=scene.children.find(o=>o.userData.studyMountain||
      (o.userData.castIndex===0&&o.userData.resident==null&&o.userData.isPerson))
   }
   if(standIn(mountain,mt,mountain?.userData.actorHeight?mountain.userData.actorHeight/257:globalThis.labCastUnits?.mountain??2.2/400)){
    const u=mountain.userData
    mt.root.rotation.y=atan2(u.hx??.35,u.hz??-1)
    if(!openingGame||!holdCastPose(mt.root,mountain,t))mountainPose(mountain,t)
    if(openingGame)globalThis.WEATHER?.shoeFinish?.cast?.(mountain,mt.root)
   }
   if(openingGame){
    const body=globalThis.BLOOM?.openingBody
    if(body&&standIn(body,gran,globalThis.labCastUnits?.bloom??.00465)){
     bloomPose(body,t)
     globalThis.WEATHER?.shoeFinish?.cast?.(body,gran.root)
    }
   }else{
   const body=globalThis.BLOOM?.waitingBody
   const curb=body?.userData.studyCurb
   if(body&&curb!==null&&standIn(body,gran,.00465)){
    gran.root.rotation.y=-PI/2
    head.rotation.y=.55*(curb?.head||0)
    head.rotation.z=.04*sin(t*1.75)
    head.rotation.x=.06*sin(t*2)+.13*(curb?.worry||0)
    pouch.rotation.z=-.075+.023*sin(t*2.8)+.11*(curb?.swing||0)
    if(moveFoot&&curbLeg&&curb){
     moveFoot.position.z=curb.step*35;moveFoot.position.y=curb.lift*14
     legStart.copy(moveFoot.position);legStart.y+=20
     legEnd.set(legStart.x,102,0);direction.copy(legEnd).sub(legStart)
     curbLeg.position.lerpVectors(legStart,legEnd,.5)
     curbLeg.scale.y=direction.length()/82
     curbLeg.quaternion.setFromUnitVectors(axisY,direction.normalize())
    }
   }
   }
  }
  if(bird.root.visible)bird.root.updateMatrixWorld(true)
  if(mt.root.visible)mt.root.updateMatrixWorld(true)
 }
})()
