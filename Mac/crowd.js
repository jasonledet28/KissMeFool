// WebKit periodically invalidates styles in every live SVG document. Keep
// the source text for recovery, but release the document after upload.
const uploadedInk=new Map()
const inkPrefix='data:image/svg+xml;charset=utf-8,'
function loadInkTexture(tex,src){
 if(!src.startsWith(inkPrefix)){tex.image.src=src;return}
 if(!uploadedInk.size)renderer.domElement.addEventListener('webglcontextrestored',restoreInkTextures)
 uploadedInk.set(tex,src)
 tex.addEventListener('dispose',forgetInkTexture)
 tex.onUpdate=releaseInkImage
 decodeInkTexture(tex,src)
}
function decodeInkTexture(tex,src){
 const image=tex.image,ready=image.onload,failed=image.onerror
 // A revocable URL avoids keeping each decoded drawing in the image cache.
 const svg=decodeURIComponent(src.slice(inkPrefix.length))
 const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}))
 image.onerror=()=>{
  URL.revokeObjectURL(url)
  image.onerror=failed
  image.src=src
 }
 image.onload=()=>{
  URL.revokeObjectURL(url)
  ready()
  // A newly decoded pose may already have been evicted by the cache.
  // Upload even off-camera art so it doesn't retain a live style tree.
  if(tex.onUpdate&&!renderer.getContext().isContextLost())renderer.initTexture(tex)
 }
 image.src=url
}
function releaseInkImage(tex){
 if(renderer.getContext().isContextLost())return
 const image=tex.image
 image.onload=image.onerror=null
 image.removeAttribute('src')
}
function restoreInkTextures(){
 for(const [tex,src] of uploadedInk){
  const image=tex.image
  if(image.hasAttribute('src')){
   // Decode may have finished while the context was lost. Pending
   // images still have their original ready and error callbacks.
   if(tex.version&&image.complete&&image.naturalWidth)renderer.initTexture(tex)
   continue
  }
  image.onload=()=>tex.needsUpdate=true
  image.onerror=()=>image.removeAttribute('src')
  decodeInkTexture(tex,src)
 }
}
function forgetInkTexture(){
 this.onUpdate=null
 this.image.onload=this.image.onerror=null
 if(this.image.src?.startsWith('blob:'))URL.revokeObjectURL(this.image.src)
 this.image.removeAttribute('src')
 uploadedInk.delete(this)
 this.removeEventListener('dispose',forgetInkTexture)
 if(!uploadedInk.size)renderer.domElement.removeEventListener('webglcontextrestored',restoreInkTextures)
}

// Keep simultaneous SVG documents bounded while loading the district.
// Moving actors and later edits keep their original immediate upload path.
async function prepareStreetTextures(queue){
 const deadline=performance.now()+3000
 let next=0
 async function worker(){
  while(next<queue.length){
   const [tex,src]=queue[next++]
   await new Promise(resolve=>{
    const image=tex.image,ready=image.onload
    // A malformed drawing or an evicted texture must not block Play.
    const finish=()=>{
     clearTimeout(timer)
     tex.removeEventListener('dispose',finish)
     resolve()
    }
    const timer=setTimeout(finish,Math.max(0,deadline-performance.now()))
    tex.addEventListener('dispose',finish)
    image.onload=()=>{ready();finish()}
    image.onerror=finish
    loadInkTexture(tex,src)
   })
  }
 }
 await Promise.all(Array.from({length:Math.min(queue.length,8)},worker))
}

// World heading survives stops and dialogue. Only the drawing depends on the
// camera. One sector = 45 degrees clockwise from the actor's front view.
function actorView(u,hx,hz,dx,dz){
 if(Math.hypot(hx,hz)>.00001){u.hx=hx;u.hz=hz}
 const x=u.hx??0,z=u.hz??1
 if(Math.hypot(dx,dz)<.001)return u.dir??0
 const sector=Math.atan2(x*dz-z*dx,x*dx+z*dz)*4/Math.PI
 // Hold the current drawing for another 3 degrees at either boundary.
 if(u.dir!=null&&Math.abs((sector-u.dir+20)%8-4)<.57)return u.dir
 return u.dir=(8+Math.round(sector))%8
}
// Estimate the complete card in drawing-buffer pixels, including transparent
// margins. Projection already includes zoom. Keep the current tier on small
// retreats so an idle camera cannot toggle two sets of animation frames.
const inkTiers=[96,192,256,384,512,768,1024,1536,2048]
function inkResolution(state,height,distance,minimum=96,maximum=2048){
 const pixels=height*renderer.domElement.height*cam.projectionMatrix.elements[5]/(2*Math.max(.1,distance))
 const target=inkTiers.find(n=>n>=minimum&&n>=pixels*1.08)||maximum
 const prev=state.inkSize
 if(prev>target&&prev<=maximum&&pixels>inkTiers[inkTiers.indexOf(prev)-1]*.72)return prev
 return state.inkSize=Math.min(maximum,target)
}
window.labRig.inkResolution=inkResolution
// Cards stay rooted at the simulation's feet. Only their ink changes. The
// gameplay object remains the target for dialogue, triggers and collisions.
function startResidents(data,liveImages){
 const {residents,rig,svg,defaults,clips}=window.labRig
 const pool=new Map(),pos=new THREE.Vector3()
 // Select the actual walkers, never a copy of the same character in a
 // parade, on a bike, or carrying a prop. Ghost lends this mesh to the intro.
 const walkers=new Map(people.filter(p=>p.ch===5||p.ch===27||data.reviewCast?.['r'+p.ch]).map(p=>[p.m,p]))
 // Only actual cemetery walkers. A jump rope, valve or
 // prop may borrow the same template without using this movement.
 for(const p of CEMETERY_MICE)if(data.reviewCast?.['r'+p.ch])walkers.set(p.m,p)
 const walking=new WeakMap(),wearers=new WeakMap()
 let livePlane
 function restoreWalker(m){
  m.userData.townPart=null
  const a=walking.get(m)
  if(!a)return
  m.geometry=a.geometry
  m.userData.current=a.previous
  m.material.map=a.map
  m.material.visible=!!a.map
  a.texture?.dispose()
  walking.delete(m)
 }
 function paintWalker(m,part,dir,act,dt,size,d,inView){
  const u=m.userData
  let a=walking.get(m)
  if(!a){
   a={sprite:m,live:liveActor(part,data.liveRigs[part]),time:0,
      geometry:m.geometry,previous:u.current,map:m.material.map}
   walking.set(m,a)
   // Keep the last decoded scripted frame for the return trip. A pending
   // SVG must not overwrite the animator's texture when it finishes loading.
   if(u.key)pool.get(u.key)?.wait.delete(m)
   u.key=null;u.current={footLift:0}
   livePlane??=new THREE.PlaneGeometry(1,1).translate(0,.5-83/480,0)
   m.geometry=livePlane
  }
  // Mice used a cropped 224-unit card, people a 400-unit card.
  // Expanding both to 480 must leave their apparent height unchanged.
  u.townPart=part
  m.scale.setScalar(size*480/(u.resident>=33?224:400))
  a.time+=dt
  if(!inView&&a.texture)return
  const tick=d>26?Math.floor(a.time*(d>50?3:8)):null
  if(tick!=null&&a.tick===tick&&a.act===act&&a.dir===dir)return
  a.tick=tick;a.act=act;a.dir=dir
  // A saved custom view can be missing. Keep the actor's own artwork.
  const available=a.live.available,mirror=(8-dir)%8
  const view=available.includes(dir)?{id:dir}:available.includes(mirror)?{id:mirror,flip:true}:{id:available[0]}
  const frame=drawLiveActor(a,view,act,a.time,liveImages,false)
  if(!frame)return
  u.current.footLift=a.live.footLift(frame)
  if(!m.material.map)m.material.needsUpdate=true
  m.material.map=a.texture;m.material.visible=true
 }
 // For conversations on a shoeWearer canvas, beginInk() has already
 // established the sole as the origin. Keep that body and its quest cues.
 // The scene owns the timing, world position and projected shoe collars.
 // Height of the original art divided by the neutral rig height in pixels.
 // Keep the eyes and shoes in place across a scripted handoff.
 const wearerScale={bloom:1/1.24,ghost:.94,mail:.74,kid:.684,dance:.804,buyer:.81,skater:.916,
  surveyor:.784,pip:1.087,nico:1.038,ace:.903,hoops:.921,pizza:.791,curator:.94}
 // Only registered borrowing rigs opt into this path. Keep the player's
 // shoes authoritative, including their independently projected collars.
 function mountedFrame(frame,scale,bundle){
  const {ls,mats}=frame,legs=[],paths=mats.court?.paths||mats.paths
  for(const side of ['left','right']){
   const leg=ls.find(l=>l.id==='leg_'+side),foot=ls.find(l=>l.id==='shoe_'+side)
   const stroke=paths?.get(leg)
   if(!stroke||!leg||!foot||leg.hide||foot.hide||leg.parent!=='body'||foot.parent!==leg.id)return null
   if(bundle.custom[leg.k]||bundle.custom[foot.k]||!bundle.stock[leg.k]||!bundle.stock[foot.k])return null
   const p=mats.get(leg).translate(leg.x,leg.y)
   legs.push({x:(p.e-240)*scale,y:(p.f-395)*scale,stroke})
  }
  legs.sort((a,b)=>a.x-b.x)
  const keep=l=>!/^((leg|shoe)_(left|right))$/.test(l.id)
  const upper=mats.sequence?Object.assign(new Map(mats),mats,{sequence:mats.sequence.filter(keep)}):mats
  return {legs,upper:{...frame,ls:ls.filter(keep),mats:upper}}
 }
 function drawCollars(ctx,legs,scale,wear,shift){
  ctx.save()
  ctx.lineCap=ctx.lineJoin='round'
  for(let i=0;i<2;i++){
   const {x,stroke}=legs[i],[fx,fy]=wear.feet[i],y=legs[i].y+shift
   const bend=(i?1:-1)*(3+Math.abs(wear.step)*4+wear.jump*7)
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo((x+fx)/2+bend,(y+fy)/2);ctx.lineTo(fx,fy)
   ctx.strokeStyle='#241d17';ctx.lineWidth=scale*(stroke.outer??12.6*stroke.width);ctx.stroke()
   if(stroke.inner===0)continue
   ctx.strokeStyle=stroke.fill||'#fff9ea';ctx.lineWidth=scale*(stroke.inner??6.55*stroke.width);ctx.stroke()
  }
  ctx.restore()
 }
 // Scripted scenes own the anchor, gait and props just like street residents.
 // Register even without a drawing (e.g. a native flock or mouse model).
 window.followCast3=(body,role,act,seconds,yaw=body.rotation.y,wear=null,unit,dir=0)=>{
  const part=data.neighborhoodCast?.[role]||data.reviewCast?.[role],bundle=data.liveRigs?.[part]
  const scale=unit||data.castUnits?.[role]||.00465*(wearerScale[role]??.88)
  yaw=wear?.heading??yaw
  Object.assign(body.userData,{act,wear3:wear,phase:seconds%1,hx:Math.sin(yaw),hz:Math.cos(yaw),
   castMotion:bundle?.byView?.[act]?.[dir]??bundle?.settings?.[act]})
  window.openingCast?.follow?.(body,role,scale)
 }
 window.paintNeighborRig=(role,ctx,dir,act,seconds,wear)=>{
  const part=data.neighborhoodCast?.[role]||data.reviewCast?.[role],bundle=data.liveRigs?.[part]
  const body=ctx.castSource
  if(body&&role!=='bloom')window.followCast3(body,role,act,seconds,body.rotation.y+dir*Math.PI/4,wear,undefined,dir)
  if(!liveImages||!bundle||data.lineup?.six)return false
  if(liveImages.ready?.(part)===false)return false
  let a=wearers.get(ctx)
  if(!a||a.part!==part){
   const canvas=document.createElement('canvas')
   a={part,live:liveActor(part,bundle),ink:canvas.getContext('2d')}
   wearers.set(ctx,a)
  }
  if(!a.live.available.includes(dir))return false
  const canvas=a.ink.canvas,px=Math.max(480,ctx.canvas.height)
  const scale=wearerScale[role]??.88,feet=wear?.feet
  if(feet&&(feet.length!==2||feet.some(p=>!p||!Number.isFinite(p[0]+p[1]))))return false
  // The transfer follows the existing jump clock, not a new free-running
  // animation. Compensate the animated rise already in body.position.
  const transfer=wear?.transfer
  const player=transfer==null?a.live:(a.hopper??=liveActor(part,bundle))
  if(a.player!==player||transfer!=null&&a.frame?.dir!==dir){
   a.player=player;a.poseTick=null
   player.reset()
  }
  const tick=Math.floor(seconds*12+1e-7)
  let frame
  if(!a.frame||a.poseTick!==tick||a.poseAction!==act||a.frame.dir!==dir){
   frame=transfer==null?player.sample(dir,act,seconds):
    player.sample(dir,'Hop',Math.min(.999,transfer)*100/(bundle.byView?.Hop?.[dir]?.speed??bundle.settings.Hop.speed))
   a.poseTick=tick;a.poseAction=act
  }
  if(frame)a.frame=frame
  if(!a.frame)return false
  const seated=!!feet
  if(frame||canvas.height!==px||a.seated!==seated||seated&&!a.fit){
   a.fit=seated?mountedFrame(a.frame,scale,bundle):null
   if(seated&&!a.fit)return false
   a.seated=seated
   if(canvas.height!==px)canvas.width=canvas.height=px
   player.draw(a.ink,liveImages,a.fit?.upper||a.frame)
  }
  let shift=0
  if(transfer!=null){
   const body=a.frame.ls.find(l=>l.id==='body')
   if(!body)return false
   const dy=body.y-a.frame.mats.get(body).translate(body.x,body.y).f
   shift=scale*Math.max(0,dy)
  }
  if(seated){
   if(!a.fit)return false
   // Leave room to bend when an airborne collar rises past the hem.
   shift+=Math.max(-30,Math.min(0,feet[0][1]+21,feet[1][1]+21))
   if(wear.carry){
    const hand=a.frame.ls.find(l=>l.id==='hand_right')
    if(!hand||hand.hide)return false
    const p=a.frame.mats.get(hand).translate(hand.x,hand.y)
    wear.carry(ctx,(p.e-240)*scale,(p.f-395)*scale+shift)
   }
   drawCollars(ctx,a.fit.legs,scale,wear,shift)
  }
  ctx.drawImage(canvas,-240*scale,-395*scale+shift,480*scale,480*scale)
  // Bloom's curb and crossing poses already share a fitted width.
  if(role!=='bloom')ctx.fitWearerShadow?.(a.live.footSpan*scale)
  if(wear?.pack){
   const body=a.frame.ls.find(l=>l.id==='body')
   if(body)wear.pack(ctx,a.frame.mats.get(body),body.x,body.y,scale,shift)
  }
  return true
 }
 // Limit decoded RGBA storage to ~96 MiB plus any still-visible frames.
 const budget=24*1024*1024
 let pixels=0
 function trim(){
  if(pool.size<=260&&pixels<=budget)return
  for(const [id,item] of pool){
   if(item.users||!item.ready)continue
   pixels-=item.pixels
   item.texture.dispose();pool.delete(id)
   if(pool.size<=240&&pixels<=budget)break
  }
 }
 function release(m){
  restoreWalker(m)
  const u=m.userData
  if(u.current)u.current.users--
  if(u.key)pool.get(u.key)?.wait.delete(m)
  u.current=u.key=u.inkSize=null
  m.material.visible=false;m.material.map=null
 }
 function show(m,entry){
  if(!entry.ready||m.userData.current===entry)return
  if(m.userData.current)m.userData.current.users--
  m.userData.current=entry;entry.users++
  const first=!m.material.map
  m.material.map=entry.texture
  if(first)m.material.needsUpdate=true
  m.material.visible=true
 }
 function draw(m,config,index,count,size){
  const key=[m.userData.readerId??"cast",config.who,config.resident,config.act,config.dir,config.holder,config.royalCrew,config.sodaKid,config.rideView,config.rideStyle,index,count,size].join('/')
  if(m.userData.key===key)return
  m.userData.key=key
  let entry=pool.get(key)
  if(!entry){
   const image=new Image(),texture=new THREE.Texture(image)
   texture.minFilter=THREE.LinearFilter;texture.generateMipmaps=false
   entry={texture,phase:index/count,ready:false,users:0,wait:new Set(),pixels:size*size*(config.splitPedal?1.4:1)}
   pixels+=entry.pixels
   image.onload=()=>{
    texture.needsUpdate=true;entry.ready=true
    for(const obj of entry.wait)if(obj.userData.key===key&&obj.parent)show(obj,entry)
    entry.wait.clear();trim()
   }
   image.onerror=()=>{
    for(const obj of entry.wait)if(obj.userData.key===key)obj.userData.key=null
    pixels-=entry.pixels;entry.wait.clear();pool.delete(key);texture.dispose()
    console.warn('Missing drawing',key)
   }
   const frame=config.reader?readerPose(window.labRig,config,index/count):rig(config,index/count)
   const span=config.resident>=33?224:400
   // Keep the print planted when both feet rise inside a stationary card.
   if(frame.feet?.length&&!['Bicycle','Scooter','Skateboard'].includes(config.act)){
    entry.footLift=Math.max(0,-Math.max(...frame.feet.map(f=>Math.max(f.heelY,f.toeY))))/span
   }
   if(config.rope){
    const hand=frame.parts.find(l=>l.id===('hand_'+(config.rope>0?'right':'left')))
    entry.grip=new THREE.Vector3(frame.side*hand.x/span,-hand.y/span,0)
   }
   const width=config.splitPedal?560:span
   loadInkTexture(texture,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(frame.art+(frame.nearLeg||''),[-span/2,-span*.92,width,span].join(' '),Math.round(size*width/span),size)))
  }else pool.delete(key)
  pool.set(key,entry)
  if(entry.ready)show(m,entry)
  else entry.wait.add(m)
  trim()
 }
 window.paintResident=(m,dt,hx,hz,act,rate=1,rope=0,posePhase=null)=>{
  const u=m.userData,i=u.resident,who=u.castIndex??(u.reader?5+u.reader.body:residents.template(i))
  const walker=walkers.get(m)
  if(data.lineup?.six&&walker&&!walker.inWireScene){
   // A hidden drawing alone would still intercept dialogue and collisions.
   m.visible=false;walker.col.x=1e6;return
  }
  // A quest can temporarily borrow a resident outside the walker list.
  const residentRole=Number.isInteger(i)&&i>=0&&i<=62?(i===5?'ghost':'r'+i):null
  const role=u.neighborRole||(walker?(walker.ch===5?'ghost':walker.ch===27?'broccoli':'r'+walker.ch):residentRole)
  const part=role&&(data.neighborhoodCast?.[role]||data.reviewCast?.[role])
  const useRig=part&&liveImages&&data.liveRigs?.[part]&&!walker?.inWireScene&&m.parent===scene&&
   !rope&&posePhase==null&&!u.parade&&!u.reader&&!u.valve&&!u.royalCrew&&
   !(i>=33&&ROPE.demo?.mouse?.m===m)&&['Idle','Walk','Run','Talk','Wave'].includes(act)
  if(!useRig)restoreWalker(m)
  if(!u.releaseOnRemove){
   u.releaseOnRemove=true
   m.addEventListener('removed',()=>{
    release(m)
    m.material.dispose()
   })
  }
  const bank=data.motions?.[act],config={...defaults,fps:8,...bank?.base,...bank?.players?.[who],...bank?.players?.[data.residentKeys?.[i]],who,resident:i,act,rope,reader:u.reader,royalCrew:u.royalCrew,sodaKid:u.sodaKid}
  m.getWorldPosition(pos)
  const dx=cam.position.x-pos.x,dz=cam.position.z-pos.z,d=Math.hypot(dx,dz)
  const unit=data.castUnits?.[role||'r'+i]
  const size=unit?unit*(i>=33?224:400):role==='artist'?400/(1.4*213.25):i>=33?.79:({0:2.2,1:2.07,3:2.13,4:2.06,5:1.91,6:2.05,7:2.08,8:1.94,9:2.01})[who]
  // Special rope and wire performers already own independent 3D passes.
  const model=role==='broccoli'?'r27':role
  const regular=!rope&&!walker?.inWireScene&&!(i>=33&&ROPE.demo?.mouse?.m===m)
  window.openingCast?.follow?.(m,regular&&model,unit||size/(i>=33?224:400))
  m.scale.setScalar(size)
  m.lookAt(cam.position.x,pos.y,cam.position.z)
  const dir=actorView(u,hx,hz,dx,dz)
  // Short, reusable cycles keep the entire parade inside the resident ink cache.
  // Height here is the full canvas, including the generous head and foot margins.
  if(u.parade){
   u.act=act
   config.dir=(2*Math.round(dir/2))%8
   const count=act==='Walk'?4:1
   u.phase=((u.phase??i*.382)+dt*2.35)%1
   draw(m,config,Math.floor(u.phase*count),count,192)
   return
  }
  // Restrict the outdoor background crowd before either render pass.
  // Reuse the street fade at 40 units on device. Keep quests, performers,
  // dialogue, rides and interiors on their usual ranges.
  const ambient=globalThis.lacesDeviceFamily&&(walker||u.reader)&&regular&&
   !u.inDialogue&&!u.wear3&&!u.royalCrew&&m.parent===scene&&!INTERIOR.on
  if(!residentInRange(m,ambient?d*(96/40):d)){release(m);const ride=residentRides.get(m);if(ride)ride.visible=false;return}
  if(u.current)m.material.visible=true
  config.dir=dir
  if(rope){
   // Both mice reach toward the middle with their hand on the +Z side.
   const angle=dir*Math.PI/4
   // Keep the grip outside the shirt silhouette at game scale.
   const reach=44*Math.sin(angle)-rope*34*Math.cos(angle)
   config.ropeX=(dir>4?-1:1)*Math.sign(reach)*Math.max(34,Math.abs(reach))
   config.rope=dir===2||dir===6?1:Math.sign(config.ropeX)
   config.holder=rope
  }
  if(u.valve){
   // Reuse the mouse grip cycle at the side nut, with its own cached poses.
   config.holder='valve'
   config.rope=dir===1?-1:1
   config.ropeX=46*Math.abs(Math.sin(dir*Math.PI/4))
  }
  // The opening Ghost is a scripted resident while on the wire and a
  // live walker after departure. Keep the saved cadence on both paths.
  const storyGhost=role==='ghost'&&window.openingCast?.includeCast
  if(storyGhost||part){
   const bundle=data.liveRigs?.[part]
   u.castMotion=bundle?.byView?.[act]?.[dir]??bundle?.settings?.[act]
   if(storyGhost)config.speed=u.castMotion?.speed??config.speed
  }
  const length=clips[act]||1
  if(u.act!==act){u.act=act;u.phase=((i??who)*.382)%1}
  // A timed action must stay on the prop's beat, even across distance tiers.
  u.phase=rope?ROPE.ph:posePhase??(u.phase+dt*rate*config.speed/(100*length))%1
  // Advance the clock but avoid building SVGs and decoding textures for
  // ordinary street walkers behind the camera. Keep the last pose for turns.
  const inView=m.parent!==scene||rope||posePhase!=null||u.inDialogue||
     window.labEditing||inkInView(pos.x,pos.y,pos.z)
  if(regular&&u.presented3&&m.material.map&&window.openingCast?.inGame()){
   u.presented3=false
   if(m.parent.userData.design)poseResidentRide(m,act,who,i,u.hx,u.hz,u.phase,400)
   return
  }
  if(useRig&&(!regular||!window.openingCast?.inGame())){
   if(!inView&&!walking.has(m))return
   if(liveImages.ready?.(part)!==false)return paintWalker(m,part,dir,act,dt*rate,size,d,inView)
  }
  if(!inView)return
  const count=rope||posePhase!=null?16:d>32?1:Math.max(1,Math.round(length*(d>16?4:Math.min(config.fps,16))))
  const design=m.parent.userData.design
  if(design){
   if(act==='Bicycle'){config.splitPedal=true;m.geometry=pedalGeometry()}
   config.worldRide=true;config.rideStyle=design.variant
   config.rideView=riderView(u,dx,dz,dir)
  }
  draw(m,config,Math.floor(u.phase*count)%count,count,inkResolution(u,size,d))
  if(design)poseResidentRide(m,act,who,i,u.hx,u.hz,window.openingCast?.inGame()?u.phase:u.current?.phase??u.phase,400)
 }
}
