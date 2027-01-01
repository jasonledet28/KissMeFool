// One playable compact at the curb just south of the B88 news boxes.
// Heading follows the shoes (-Z at zero). The model is drawn nose toward +X.
function createCompactRide(){
 const car=compactModel(THREE),{root,eye,wheelRadius}=car
 root.userData.playableCompact=true
 const shadow=new THREE.Mesh(carShadowGeo,carShadowMat)
 shadow.renderOrder=-1;shadow.position.y=.004
 shadow.scale.set(car.length*1.05,1,car.width*1.05)
 root.add(shadow);scene.add(root)
 const half=car.length/2,side=car.width/2
 const hull={x:0,z:0,hx:half,hz:side,editRotation:0}
 movers.push(hull)
 let yaw=0,speed=0,steer=0,spin=0,phase='parked',clock=0,sideIn=1
 let inside=false,pan=0,tilt=0,neutral=true,braking=false,wasBack=false
 const from=new THREE.Vector3(),landing=new THREE.Vector3(),aim=new THREE.Vector3()
 const doors=[0,0],targets=[0,0]
 const savedView='scribble.compact.inside.v1'
 try{inside=localStorage.getItem(savedView)==='true'}catch{}
 const active=()=>phase!=='parked'
 const moving=()=>Math.abs(speed)>.01
 const controls=compactControls({enter,exit,switchView,inside:()=>inside,moving})
 const ease=(a,b,t)=>a+clamp(b-a,-t,t)
 const smooth=t=>t*t*(3-2*t)
 const atWatch=()=>mapBox.classList.contains('big')||mapBox.classList.contains('incoming')
 function position(x,z){
  hull.x=x;hull.z=z;hull.editRotation=yaw+Math.PI/2
  root.position.set(x,surfaceY(x,z,true),z)
  root.rotation.y=hull.editRotation
 }
 function reset(){
  phase='parked';yaw=speed=steer=spin=pan=tilt=0
  doors.fill(0);targets.fill(0);passing.clear()
  position(AVE[0]+RD_HALF_A-.77,10.5)
  car.update(0,0,0,0,false)
  controls.update(false,false)
 }
 function near(){
  return !active()&&Math.abs(P.x-hull.x)<2.7&&Math.abs(P.z-hull.z)<2.7&&
   hits(P.x,P.z,hull,1.48)&&P.grounded&&state==='play'&&talk===null&&!homeClimb&&
   !INTERIOR.on&&!INTERIOR.busy&&!atWatch()&&!globalThis.INTRO?.hold&&!globalThis.INTRO?.lockInput&&
   !globalThis.BLOCK_STORY?.locked&&!globalThis.rideShopOpen&&!globalThis.STORY?.modal()&&
   !globalThis.WARDROBE?.ride&&!globalThis.WARDROBE?.ballBalance?.ball&&!globalThis.SKATE_LESSONS?.active()&&
   !globalThis.BLOOM?.active()&&!globalThis.LEND?.active()&&!globalThis.DAY?.asleep&&MISSIONS.active?.id!=='ride.wagon'
 }
 function door(i,open){
  if(targets[i]===open)return
  targets[i]=open
  if(open)globalThis.gameSound?.hit('carDoor')
 }
 function board(direction,sideSign){
  phase=direction;clock=0;sideIn=sideSign
  door(0,sideIn<0?1:0);door(1,sideIn>0?1:0)
  speed=steer=pan=tilt=lookYaw=lookPitch=0
  braking=wasBack=false;neutral=true;inp.J=false
  controls.update(true,false)
 }
 function enter(){
  if(!near())return
  const contact=localContact(P.x,P.z,hull)
  let sign=contact.z<0?-1:1
  // On the boarding cut stage the shoes beside the opening, including
  // when the tap came from the hood or the rear of the car.
  if(Math.abs(contact.x)>.52||Math.abs(contact.z)<1.22||Math.abs(contact.z)>1.6){
   sign=findExit(sign)
   if(!sign){MH.toast('Wait for a clear door.');return}
   from.copy(landing)
  }else from.set(P.x,P.y,P.z)
  if(globalThis.WARDROBE?.sheet)WARDROBE_SHEET.off(true)
  board('enter',sign)
 }
 function clear(x,z,r){
  if(blocked(x,z,r))return false
  for(const o of movers)if(o!==hull&&hits(x,z,o,r))return false
  return true
 }
 function findExit(prefer=0){
  // Prefer pavement, even when it is on the passenger side.
  let choice=0,best=-Infinity
  const c=Math.cos(yaw),s=Math.sin(yaw)
  for(const sign of [1,-1])for(const offset of [-.48,-.15,-.82]){
   const x=hull.x+c*sign*1.37-s*offset,z=hull.z-s*sign*1.37-c*offset
   const score=(sign===prefer?3:0)+(isRoad(x,z)?0:2)-Math.abs(offset+.48)
   if(score<=best||!clear(x,z,.33)||!clear(x-c*sign*.39,z+s*sign*.39,.24))continue
   const y=surfaceY(x,z)
   if(Math.abs(y-root.position.y)>.29)continue
   best=score;choice=sign;landing.set(x,y+BALL_R,z)
  }
  return choice
 }
 function exit(){
  if(phase!=='drive'||atWatch())return
  if(moving()){speed=0;neutral=true;controls.update(true,false);return}
  const sign=findExit()
  if(!sign){MH.toast('Move the car to a clear spot.');return}
  board('exit',sign)
 }
 function switchView(){
  if(phase!=='drive'||atWatch())return
  inside=!inside;pan=tilt=0
  try{localStorage.setItem(savedView,String(inside))}catch{}
  controls.update(true,false)
 }
 function look(dx,dy){
  if(phase!=='drive'||atWatch())return
  pan-=dx*(LOOK_FLIP_X?-1:1)
  if(inside)pan=clamp(pan,-1.55,1.55)
  tilt=clamp(tilt+dy*(LOOK_FLIP_Y?-1:1),-.55,.36)
 }
 MISSIONS.tapHooks.unshift(ray=>{
  if(!active()&&!near())return false
  const hit=ray.intersectObject(root,true)[0]
  if(!hit)return active()
  let part=hit.object
  while(part&&!part.userData.compactDoor)part=part.parent
  const sign=part?.userData.compactDoor
  const i=sign>0?1:0
  if(!active()){
   if(hit.object.userData.compactHandle||sign&&targets[i])door(i,1-targets[i])
   else enter()
  }else if(phase==='drive'&&!moving()&&sign){
   door(i,1-targets[i])
  }
  return true
 })
 // The Bodega curb is also a bicycle lane. Wait for a gap, then
 // let the rider merge and return along a smooth arc around the car.
 const passing=new Map()
 function bikeOffset(b,dt){
  let site=passing.get(b)
  if(!site&&phase==='parked'&&Math.abs(b.fixed-hull.x)<side+b.hC&&
     Math.abs(Math.sin(yaw))<.25){
   const ahead=(hull.z-b.s)*b.dir
   if(ahead>half&&ahead<6.5&&!cars.some(c=>!c.away&&!c.alongX&&Math.abs(c.fixed-b.fixed)<2.7&&
       (c.s-b.s)*b.dir>-10&& (c.s-b.s)*b.dir<2+c.hA)){
    site={x:hull.x,z:hull.z,offset:0}
    passing.set(b,site)
   }
  }
  if(!site)return 0
  const distance=(site.z-b.s)*b.dir
  if(distance< -6||distance>7){passing.delete(b);return 0}
  const target=(site.x-b.fixed+b.dir*1.43)*smooth(clamp((6-Math.abs(distance))/3.7,0,1))
  site.offset=ease(site.offset,target,dt*3.4)
  return site.offset
 }
 // Traffic brakes for the whole projected footprint, including a parked car.
 function gap(c){
  let riderGap=Infinity
  if(passing.size&&!c.alongX){
   const site=passing.get(c)
   if(site&&site.x===hull.x&&site.z===hull.z){
    const distance=(site.z-c.s)*c.dir
    return distance>0&&Math.abs(c.fixed+site.offset-site.x)<side+c.hC?Math.max(0,distance-half-c.hA-.08):Infinity
   }
   for(const [b] of passing){
    const d=(b.s-c.s)*c.dir
    if(b!==c&&d>0&&Math.abs(b.fixed+b.dir*1.43-c.fixed)<b.hC+c.hC)
     riderGap=Math.min(riderGap,d-c.hA-b.hA-.18)
   }
  }
  const along=(c.alongX?hull.x:hull.z)-c.s
  if(along*c.dir<=0||Math.abs(along)>32)return riderGap
  const lat=Math.abs((c.alongX?hull.z:hull.x)-c.fixed)
  const a=Math.abs(c.alongX?Math.sin(yaw):Math.cos(yaw))
  const b=Math.abs(c.alongX?Math.cos(yaw):Math.sin(yaw))
  return lat<c.hC+side*a+half*b+.035?Math.min(riderGap,Math.abs(along)-c.hA-half*a-side*b-.08):riderGap
 }
 function fits(x,z,heading){
  const c=Math.cos(heading),s=Math.sin(heading)
  // Three overlapping circles use the street's existing indexed collision
  // queries. Test the tire edges too, so a turn cannot cut across a stoop.
  for(let i=-1;i<=1;i++){
   const u=x-i*s*.56,v=z-i*c*.56
   if(!isRoad(u+c*.62,v-s*.62)||!isRoad(u-c*.62,v+s*.62)||!clear(u,v,side))return false
  }
  return true
 }
 function drive(dt){
  const turn=(inp.R?shoeStick.weight('R'):0)-(inp.L?shoeStick.weight('L'):0)
  const push=(inp.F?shoeStick.weight('F'):0)-(inp.B?shoeStick.weight('B'):0)
  if(!turn&&!push)neutral=false
  if(neutral)return
  steer=ease(steer,turn*.56,dt*2.65)
  if(push<0&&!wasBack&&speed>0)braking=true
  wasBack=push<0
  if(!wasBack)braking=false
  if(push){door(0,0);door(1,0)}
  if(doors[0]||doors[1])return
  const target=braking?0:push*(push>0?5.8:2.3)
  speed=ease(speed,target,dt*(braking||target*speed<0?9:!push?4.2:3.7))
  const distance=speed*dt,steps=Math.ceil(Math.abs(distance)/.11)
  for(let i=0;i<steps;i++){
   const d=distance/steps,angle=-d*Math.tan(steer)/1.236
   const x=hull.x-d*Math.sin(yaw+angle*.5),z=hull.z-d*Math.cos(yaw+angle*.5)
   if(!fits(x,z,yaw+angle)){speed=0;break}
   yaw+=angle;spin+=d/wheelRadius
   position(x,z)
  }
 }
 function step(dt){
  const parked=!active()
  controls.update(!parked,parked&&near())
  for(let i=0;i<2;i++){
   if(parked&&targets[i]&&Math.hypot(P.x-hull.x,P.z-hull.z)>3)door(i,0)
   const old=doors[i]
   doors[i]=ease(old,targets[i],dt*3.5)
   if(old&&!doors[i])globalThis.gameSound?.hit('carDoor')
   if(parked&&old!==doors[i])car.update(doors[0],doors[1],0,spin,false)
  }
  if(parked)return false
  inp.J=false
  if(INTERIOR.on||state!=='play'||Math.hypot(P.x-hull.x,P.z-hull.z)>4){
   reset();return false
  }
  if(atWatch()||globalThis.STORY?.modal()||globalThis.rideShopOpen){
   speed=0;neutral=true;return true
  }
  if(phase==='drive')drive(dt)
  else{
   clock+=dt
   if(clock>=.72){door(0,0);door(1,0)}
   if(clock>=1.04){
    if(phase==='exit'){
     if(!clear(landing.x,landing.z,.26)){
      phase='drive';MH.toast('Wait for a clear spot.');return true
     }
     phase='parked'
     P.x=landing.x;P.z=landing.z;P.y=landing.y;P.yaw=yaw+sideIn*Math.PI/2
     car.update(0,0,0,spin,false);controls.update(false,near())
     return true
    }
    phase='drive'
   }
  }
  P.x=hull.x;P.z=hull.z;P.y=root.position.y+BALL_R;P.yaw=yaw;P.vy=0
  car.update(doors[0],doors[1],steer,spin,inside&&phase==='drive')
  return true
 }
 function camera(){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  if(phase!=='drive'){
   cam.position.set(hull.x+sideIn*2.4*c+1.7*s,root.position.y+1.37,hull.z-sideIn*2.4*s+1.7*c)
   cam.lookAt(hull.x,root.position.y+.48,hull.z)
   return
  }
  const angle=yaw+pan
  if(inside){
   cam.position.copy(eye).applyQuaternion(root.quaternion).add(root.position)
   cam.rotation.set(tilt-.275,angle,0,'YXZ')
  }else{
   const distance=3.85+.09*Math.abs(speed)
   const height=clamp(.35-tilt,.12,.88)
   cam.position.set(hull.x+Math.sin(angle)*distance*Math.cos(height),
    root.position.y+.63+distance*Math.sin(height),hull.z+Math.cos(angle)*distance*Math.cos(height))
   cam.rotation.set(.094-height,angle,0,'YXZ')
  }
 }
 // When walking away from the parked car, shorten and raise the
 // follow camera before the roof can obscure the shoes.
 function clearWalkingView(){
  if(active()||INTERIOR.on||talk!==null||state!=='play'||globalThis.INTRO?.hold||
     Math.abs(P.x-hull.x)>4||Math.abs(P.z-hull.z)>4)return
  const dx=cam.position.x-P.x,dz=cam.position.z-P.z
  for(let i=1;i<=12;i++){
   const f=i/12
   if(!hits(P.x+dx*f,P.z+dz*f,hull,.16))continue
   const t=Math.max(.12,f-.1)
   cam.position.set(P.x+dx*t,Math.max(cam.position.y,root.position.y+1.56),P.z+dz*t)
   cam.lookAt(P.x-dx*.18,P.y+.11,P.z-dz*.18)
   break
  }
 }
 function pose(dt){
  if(!active())return
  const k=PLAYER_SHOE_SCALE*Math.min(1.2,globalThis.openingCast?.ordinaryPair()?(globalThis.shoeScalePercent??100)/100:1)
  const frame=PS.idleFrame,F=PSF[frame]
  const t=clamp((clock-.235)/.495,0,1)
  const path=phase==='exit'?landing:from
  for(let j=0;j<2;j++){
   const shoe=SHOES[j],g=shoe.card
   const pedal=j===0?inp.F:inp.B
   const seated=phase==='drive'?1:smooth(clamp((phase==='enter'?t:1-t)*1.25-j*.25,0,1))
   // Follow the open doorway first, then settle at the two pedal anchors.
   const through=smooth(clamp((seated-.43)/.57,0,1))
   const lifted=Math.sin(Math.PI*seated)
   aim.set(.135+(pedal?.016:0),.234,car.seat.z+(j?-.069:.069))
   aim.x=THREE.MathUtils.lerp(-.045+(j?-.105:.105),aim.x,through)
   aim.z=THREE.MathUtils.lerp(sideIn*.62,aim.z,through)
   aim.applyQuaternion(root.quaternion).add(root.position)
   const outside=1-smooth(clamp(seated/.5,0,1))
   g.position.copy(aim).lerp(path,outside)
   const offset=sideIn*(j?-.112:.112)*outside
   g.position.x-=Math.sin(yaw)*offset;g.position.z-=Math.cos(yaw)*offset
   g.position.y+=lifted*.245
   g.rotation.set(0,yaw+Math.PI/2+sideIn*(1-through)*Math.PI/2,0)
   g.scale.setScalar(k*(1-.2*seated))
   g.userData.pv.position.set(0,0,0)
   g.userData.pv.rotation.z=seated*(pedal?.12:.22)
   shoeShow(g,frame,(F.toe[0]+F.heel[0])*.5-F.dx,F.toe[1]-F.dy)
   shoe.stepYaw=null;shoe.wx=g.position.x;shoe.wz=g.position.z;shoe.shadow.visible=false
   flexLaces(shoe,dt,false,0)
  }
 }
 return {root,reset,step,camera,clearWalkingView,pose,look,gap,bikeOffset,enter,exit,switchView,
  get active(){return active()},get inside(){return inside},get speed(){return speed}}
}
