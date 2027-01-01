// These actors share the Parts solver, including pose-specific artwork,
// pivots and draw order. Keep each instance's clock separate from the art.
function liveActor(part,bundle){
 const {views,stock,custom,settings}=bundle,templates={[bundle.motionSource||part]:bundle.original}
 if(part==='Graffiti Kid · Cast revision')templates['Graffiti Kid · Ink']=bundle.original
 const project={custom,cast:{[part]:views}},rigAsset=(p,k)=>p.custom[k]||stock[k]
 // Use the startup solver for the two original performances. Classic
 // joints still receive pose-local changes from the saved Parts stack.
 const sampleClassic=(who,dir,act,time,motion)=>window.labRig.rig({...window.labRig.defaults,...motion,who,dir,act},time)
 /*RIG_BASE*/
 let act,ls
 const $=()=>({value:act}),layers=()=>ls
 /*MATRIX*/
 const {clips:durations,actionBlendMs,sameStride}=window.labRig
 const clips={Rest:1,Float:1,Hop:1,...durations,...bundle.durations}
 const poses=new Map()
 let orbitOffset=0,origin=0,key,shown,from,changedAt,motion
 function reset(){orbitOffset=origin=0;act=key=shown=from=motion=undefined}
 function cycle(action,seconds){
  if(action==='Rest')return 0
  return (seconds-origin)*motion.speed/(100*clips[action])
 }
 function sample(dir,wanted,seconds){
  const nextMotion=wanted==='Rest'?{}:bundle.byView?.[wanted]?.[dir]??settings[wanted]
  if(wanted!==act){
   if(act){
    const phase=sameStride(act,wanted)?cycle(act,seconds)%1:0
    origin=phase?seconds-phase*clips[wanted]*100/nextMotion.speed:seconds
   }
   act=wanted;from=shown;changedAt=seconds
  }else if(motion.speed!==nextMotion.speed){
   // Turning changes cadence from this instant onward. Keep the current
   // footfall instead of rescaling all the time spent in the old direction.
   origin=seconds-(seconds-origin)*motion.speed/nextMotion.speed
  }
  motion=nextMotion
  if(from?.dir!==dir)from=null
  const progress=(seconds-changedAt)*1000/actionBlendMs
  if(progress>=1)from=null
  const still=act==='Rest'
  const n=still?1:Math.max(1,Math.round(clips[act]*motion.fps))
  // Mountain's clouds orbit over multiple strides. Sound markers and
  // the walk/run handoff still follow a single stride.
  const laps=part==='Mountain · Ink'?window.labRig.orbitCycles({who:0,act}):1
  const i=Math.floor(cycle(act,seconds)*n+1e-6)%(n*laps),u=still?null:i/n
  const pose=dir+'/'+act,next=pose+'/'+i+'/'+(from?Math.floor(progress*6):'end')
  if(key===next)return null
  key=next
  if(!poses.has(pose))poses.set(pose,poseLayers(views[rigViewKeys[dir]],act))
  ls=poses.get(pose)
  const mats=matrixList(u,{...motion,part,act,dir},ls,project)
  if(!still&&part==='Mountain · Ink'){
   // Keep the clouds in orbit when the legs start a new stride or stop.
   // The offset is local to this instance and never enters the saved rig.
   if(progress===0)orbitOffset=(from?.mats.orbit??u/laps)-u/laps
   mats.orbit=(u/laps+orbitOffset+1)%1
   classicMotion(mats,ls,dir,act,u,{...motion,orbitOffset},project,part)
  }else if(!still)classicMotion(mats,ls,dir,act,u,motion,project,part)
  shown=joinActions(from,{ls,mats,dir,act},progress,project)
  return {...shown,act,u,marker:(i%n)/n*Math.round(clips[act]*24)}
 }
 function draw(ctx,images,frame,base=new DOMMatrix().scale(ctx.canvas.width/480)){
  const {mats,u}=frame
  ctx.resetTransform();ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height)
  const asset=k=>rigAsset(project,k)
  paintRigLayers(ctx,base,mats,frame.ls,frame.act,u,asset,
   (k,talk)=>images.get(talk?asset(k).talk.url:asset(k).url),im=>im)
 }
 const available=rigViewKeys.flatMap((key,i)=>views[key]?.length?[i]:[])
 function volume(frame,l,item,wing){
  const f=frameDrawing(wing||l,item,wing?null:frame.u,false,frame.mats.court)
  const m=drawingMatrix(frame.mats,l).translate(l.x,l.y).scale((wing||l).flip?-1:1,1)
  // Reuse Parts' registered replacement print (Doctor's plain white
  // cross, for example) without baking any change into the saved layer.
  function surface(images){
   if(wing||(!frame.mats.retouch?.has(l)&&!mouseShirtPrint(doctorTunicKeyForPrint(l.k))))return images.get(f.url)
   const c=document.createElement('canvas')
   c.width=Math.ceil(3*f.w);c.height=Math.ceil(3*f.h)
   const base=new DOMMatrix().scale(c.width/f.w,c.height/f.h).translate(-f.x,-f.y).multiply(m.inverse())
   const asset=k=>rigAsset(project,k)
   paintRigLayers(c.getContext('2d'),base,frame.mats,frame.ls,frame.act,frame.u,asset,
    (k,talk)=>images.get(talk?asset(k).talk.url:asset(k).url),im=>im,l)
   return c
  }
  return {m,f,surface}
 }
 // Read the approved front stance once. The print stays put when the
 // actor turns, changes shoes in a pose, or takes a long stride.
 const left=views.front?.find(p=>p.id==='shoe_left'),right=views.front?.find(p=>p.id==='shoe_right')
 const shoeWidth=l=>l.w*(l.scale??1)*(l.scaleX??1)
 const legOnly=!left&&!right&&views.front?.filter(l=>l.kind==='leg')
 // Flock drawings include the feet on the leg layers.
 const footSpan=left&&right?1.32*(Math.abs(right.x-left.x)+.62*(shoeWidth(left)+shoeWidth(right))):
  legOnly?.length===2?Math.abs(legOnly[1].x-legOnly[0].x)+shoeWidth(legOnly[0])+shoeWidth(legOnly[1])+26:0
 function footLift(frame){
  const {mats,ls}=frame,feet=mats.classic?.feet
  if(feet?.length)return Math.max(0,-Math.max(...feet.map(f=>Math.max(f.heelY,f.toeY))))/480
  // Measure the lower edge in drawing space after the saved pivot,
  // scale, pose and blend. Use the toe end of a bird's combined leg.
  let bottom=-Infinity
  for(const l of ls){
   if(l.hide||l.kind!=='foot'&&!(legOnly?.length&&l.kind==='leg'))continue
   const m=drawingMatrix(mats,l)
   if(!m)continue
   const w=l.w*(l.scaleX??1),h=l.h*(l.scaleY??1)
   const x=l.x+(.5-l.px)*w,y=l.y+(1-l.py)*h
   bottom=Math.max(bottom,m.b*x+m.d*y+m.f+Math.abs(m.b)*w*.38)
  }
  return Number.isFinite(bottom)?Math.max(0,393+(mats.court?.clearance||0)-bottom)/480:0
 }
 return {sample,draw,reset,available,volume,footSpan,footLift}
}

// A passing bird uses its saved rig on the sidewalk. The original
// performance owns every behavior, guide cue, flight and landing.
// The shared canvas is repainted after every handoff, even at rest.
function groundBirdPainter(data,images){
 const actors=new WeakMap()
 return (canvas,b,g,view,walking)=>{
  const part=data.reviewCast?.['b'+b.k],bundle=data.liveRigs?.[part]
  if(!bundle||!images||b.wild||b.guide||b.bh?.on||b.h>0||b.flee>0||g.fw>0||g.land<1||
     g.act!=='walk'||b.striking||b.wireCard||b.repair||b.grip||b.strut!=null||
     b.nestTime!=null||b.speaking||images.ready?.(part)===false){
   actors.delete(b)
   return false
  }
  let a=actors.get(b)
  if(!a){
   a={live:liveActor(part,bundle),last:g.groundClock,phase:g.ph,seconds:0}
   actors.set(b,a)
  }
  if(!a.live.available.includes(view)){actors.delete(b);return false}
  // Keep the original walk distance, including retreat and dodge.
  // Idle follows elapsed game time. Never catch up a skipped cutscene.
  const act=walking?(b.dodge>0?'Run':'Walk'):'Idle'
  const duration=window.labRig.clips[act]
  a.seconds+=walking?(g.ph-a.phase)*duration:g.groundClock-a.last
  a.phase=g.ph;a.last=g.groundClock
  const tick=Math.floor(g.groundClock*12+1e-7)
  if(!a.frame||a.tick!==tick||a.view!==view||a.act!==act){
   const frame=a.live.sample(view,act,a.seconds)
   if(frame)a.frame=frame
   a.tick=tick;a.view=view;a.act=act
  }
  if(!a.frame)return false
  // bird-layers.cjs records a 1.85x drawing with origin (240,395).
  // drawBird places (0,0) on (100,188) in the same 200-unit plane.
  const base=new DOMMatrix().scale(canvas.width/200).translate(100,188).scale(1/1.85).translate(-240,-395)
  a.live.draw(canvas.getContext('2d'),images,a.frame,base)
  return true
 }
}

async function loadLiveImages(rigs,initial){
 // Each actor switches over only when all of its saved angles and poses
 // are ready. Share the pending decodes as well as the finished images.
 const images=new Map(),pending=new Map(),actors=new Map(),ready=new Set()
 const queue=[]
 let active=0
 function pump(){
  while(active<12&&queue.length){
   const {url,resolve,reject}=queue.shift()
   active++
   const img=new Image()
   // The offline player keeps a stable key even when it pages in the PNG.
   async function decode(){
    img.src=window.lacesCastURL?await window.lacesCastURL(url):url
    await img.decode()
   }
   decode().then(()=>{images.set(url,img);resolve()},reject).finally(()=>{
    active--;pending.delete(url);pump()
   })
  }
 }
 function request(url){
  if(!pending.has(url))pending.set(url,new Promise((resolve,reject)=>queue.push({url,resolve,reject})))
  return pending.get(url)
 }
 function load(part){
  if(!rigs?.[part])return
  if(!actors.has(part)){
   const {stock,custom}=rigs[part],waiting=[]
   for(const item of [...Object.values(stock),...Object.values(custom)]){
    for(const url of [item.url,item.talk?.url])if(url&&!images.has(url))waiting.push(request(url))
   }
   actors.set(part,Promise.all(waiting).then(()=>{ready.add(part)}))
   pump()
  }
  return actors.get(part)
 }
 images.ready=part=>{
  if(ready.has(part))return true
  if(!actors.has(part))load(part)?.catch(error=>console.warn('Using resident art for',part,error))
  return false
 }
 // The fitted models need only their front Stand and speaking artwork.
 // Warm those shared surfaces before a teleport can reveal a flat frame.
 // All other views still decode lazily for editing or scripted recovery.
 const fitted=new Set()
 images.warmModels=async parts=>{
  const waiting=[]
  for(const part of new Set(parts)){
   const bundle=rigs?.[part]
   if(!bundle?.views?.front||ready.has(part))continue
   const urls=new Set()
   for(const layer of bundle.views.front){
    const item=bundle.custom[layer.k]||bundle.stock[layer.k]
    for(const url of [item?.url,item?.talk?.url])if(url&&!images.has(url))urls.add(url)
   }
   waiting.push(Promise.all([...urls].map(request)).then(()=>fitted.add(part),
    error=>console.warn('Could not prepare 3D surfaces for',part,error)))
  }
  pump()
  await Promise.all(waiting)
 }
 images.modelReady=part=>fitted.has(part)||images.ready(part)
 await Promise.all([...initial].map(load))
 return images
}

// A single, reusable sprite texture per visible actor. No PNG cache per
// action, direction and transition. Distant actors use the normal throttle.
function drawLiveActor(a,view,action,elapsed,images,audible){
 const frame=a.live.sample(view.id,action,elapsed)
 // An edited rig may reuse one view, mirrored, for two directions.
 // The texture orientation must change even when the pose is cached.
 if(!frame&&!a.texture)return
 if(!a.texture){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=480
  a.ctx=canvas.getContext('2d')
  a.texture=new THREE.CanvasTexture(canvas)
  a.texture.minFilter=THREE.LinearFilter;a.texture.generateMipmaps=false
 }
 a.texture.repeat.x=view.flip?-1:1
 a.texture.offset.x=view.flip?1:0
 if(!frame)return
 const u=a.sprite.userData
 u.placedFlight=!!frame.mats.flight
 if(u.placedFlight)frame.mats.streetShadow=true
 a.live.draw(a.ctx,images,frame)
 u.footSpan=a.live.footSpan
 if(a.sprite.isSprite)u.placedLift=a.live.footLift(frame)
 // Art baseline at 395 plus a two-pixel ink margin on the 480 board.
 if(a.sprite.center)a.sprite.center.y=(83-(frame.mats.court?.clearance||0))/480
 a.texture.needsUpdate=true
 if(audible&&a.markerAction===action&&a.markerTime!=null&&a.markerTime!==frame.marker)
  gameSound.markers(action,a.markerTime,frame.marker)
 a.markerTime=frame.marker;a.markerAction=action
 return frame
}

function stageLineup(data){
 const six=data.lineup.six===true,round=data.lineup.round===true
 const x=BBC.cx-(round?0:4.8),z=six||round?-2.4:-.6
 const gap=round?1.61:six?1.46:1.28
 // In Meet the six, leave room between Bloom's bread and Cop's waving hand.
 const clearance=six && !round ? .18 : 0
 // Fit the full row, including the two outside gestures. Keep the
 // regular chase camera so the player can walk right up to the cast.
 let distance=3.3
 if(six||round){
  const width=gap*data.actors.length+clearance
  const span=2*Math.tan(cam.fov*Math.PI/360)*cam.aspect
  distance=Math.max(distance,width/(.83*span)-CAM_BACK)
 }
 data.focus={x,z};data.start={x,z:z+distance}
 data.actors.forEach((a,i)=>Object.assign(a,{x:x+(i-(data.actors.length-1)/2)*gap+(i<4?-.5:.5)*clearance,z}))
 const bar=document.createElement('nav')
 bar.setAttribute('aria-label','Lineup actions')
 bar.style='position:fixed;z-index:2000;top:var(--ui-top,16px);left:50%;transform:translateX(-50%);background:#fffbef;border:2px solid #29251e;border-radius:14px;display:flex;gap:2px;padding:4px;max-width:70vw;overflow:auto;pointer-events:auto'
 const actionButtons=[]
 for(const type of ['pointerdown','touchstart','mousedown','click'])bar.addEventListener(type,e=>e.stopPropagation())
 function choose(act){
  data.lineup.act=act
  if(round)for(const a of data.actors)a.lastSample=null
  for(const btn of actionButtons){
   const selected=btn.textContent===(act==='Rest'?'Stand':act)
   btn.style.background=selected?'#226650':'transparent'
   btn.style.color=selected?'#fff':'#242b26'
   btn.setAttribute('aria-pressed',String(selected))
  }
 }
 const actions=['Idle','Walk','Run','Wave','Talk']
 if(round){
  actions.unshift('Rest');actions.splice(4,0,'Hop')
  if(data.actors.some(a=>a.canFloat))actions.push('Float')
 }
 for(const act of actions){
  const button=document.createElement('button')
  button.textContent=act==='Rest'?'Stand':act
  button.style='border:0;border-radius:9px;font:600 clamp(11px,1.4vw,15px) system-ui;padding:7px clamp(5px,1.3vw,16px);cursor:pointer'
  button.onclick=()=>choose(act)
  bar.append(button)
  actionButtons.push(button)
 }
 if(round){
  // The setting belongs to this temporary preview. Never rewrite the
  // actors' world headings, saved poses, or the direction in Rig Review.
  const labels=['Front','¾ R','Right','Rear R','Back','Rear L','Left','¾ L']
  const initial=data.actors[0]?.dir??0
  const block=document.createElement('div'),view=document.createElement('select')
  block.style='display:flex;align-items:center;gap:2px;margin:auto 2px;padding-left:4px;border-left:1px solid #c4b99f'
  view.style='font:600 clamp(11px,1.3vw,14px) system-ui;background:#fffbef;color:#242b26;border:none;cursor:pointer;padding:4px 0'
  view.setAttribute('aria-label','Lineup direction')
  labels.forEach((label,i)=>view.add(new Option(label,String(i))))
  view.add(new Option('Free camera',''))
  const select=dir=>{
   // Repaint even if the camera is far enough to throttle idle actors.
   for(const a of data.actors)a.lastSample=null
   data.lineup.dir=dir
   view.value=dir==null?'':String(dir)
  }
  view.onkeydown=e=>e.stopPropagation()
  view.onchange=()=>select(view.value===''?null:Number(view.value))
  function turn(delta){
   const arrow=document.createElement('button')
   arrow.textContent=delta<0?'‹':'›'
   arrow.setAttribute('aria-label',delta<0?'Previous direction':'Next direction')
   arrow.style='border:none;border-radius:8px;font:700 21px/1 system-ui;padding:5px 9px;background:#e6eee4;color:#193d33;cursor:pointer'
   arrow.onclick=()=>select(((data.lineup.dir??initial)+delta+8)%8)
   return arrow
  }
  block.append(turn(-1),view,turn(1))
  bar.style.flexWrap='wrap'
  bar.style.justifyContent='center'
  bar.append(block)
  select(initial)
 }
 choose(data.lineup.act);document.body.append(bar)
}
