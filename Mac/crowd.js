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
function startResidents(data){
 const {residents,rig,svg,defaults,clips}=window.labRig
 const pool=new Map(),pos=new THREE.Vector3()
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
   image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(frame.art+(frame.nearLeg||''),[-span/2,-span*.92,width,span].join(' '),Math.round(size*width/span),size))
  }else pool.delete(key)
  pool.set(key,entry)
  if(entry.ready)show(m,entry)
  else entry.wait.add(m)
  trim()
 }
 window.paintResident=(m,dt,hx,hz,act,rate=1,rope=0,posePhase=null)=>{
  const u=m.userData,i=u.resident,who=u.castIndex??(u.reader?5+u.reader.body:residents.template(i))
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
  const size=i>=33?.79:({0:2.2,1:2.07,3:2.13,4:2.06,5:1.91,6:2.05,7:2.08,8:1.94,9:2.01})[who]
  m.scale.setScalar(size)
  m.lookAt(cam.position.x,pos.y,cam.position.z)
  const dir=actorView(u,hx,hz,dx,dz)
  // Short, reusable cycles keep the entire parade inside the resident ink cache.
  // Height here is the full canvas, including the generous head and foot margins.
  if(u.parade){
   config.dir=(2*Math.round(dir/2))%8
   const count=act==='Walk'?4:1
   u.phase=((u.phase??i*.382)+dt*2.35)%1
   draw(m,config,Math.floor(u.phase*count),count,192)
   return
  }
  if(!residentInRange(m,d)){release(m);const ride=residentRides.get(m);if(ride)ride.visible=false;return}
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
  const length=clips[act]||1
  if(u.act!==act){u.act=act;u.phase=((i??who)*.382)%1}
  // A timed action must stay on the prop's beat, even across distance tiers.
  u.phase=rope?ROPE.ph:posePhase??(u.phase+dt*rate*config.speed/(100*length))%1
  // Advance the clock but avoid building SVGs and decoding textures for
  // ordinary street walkers behind the camera. Keep the last pose for turns.
  if(m.parent===scene&&!rope&&posePhase==null&&!u.inDialogue&&
     !window.labEditing&&!inkInView(pos.x,pos.y,pos.z))return
  const count=rope||posePhase!=null?16:d>32?1:Math.max(1,Math.round(length*(d>16?4:Math.min(config.fps,16))))
  const design=m.parent.userData.design
  if(design){
   if(act==='Bicycle'){config.splitPedal=true;m.geometry=pedalGeometry()}
   config.worldRide=true;config.rideStyle=design.variant
   config.rideView=riderView(u,dx,dz,dir)
  }
  draw(m,config,Math.floor(u.phase*count)%count,count,inkResolution(u,size,d))
  if(design)poseResidentRide(m,act,who,i,u.hx,u.hz,u.current?.phase??u.phase,400)
 }
}
