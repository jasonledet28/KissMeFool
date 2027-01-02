// A private 3D stage. Load actual saved drawings for the left frame and
// never modify the library, the current selection or the live game scene.
function modelReview(T,canvas,size=1920){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
 const rt={width:size,height:size},unit=.79/224
 renderer.setSize(size,size,false)
 const cam=new T.OrthographicCamera(-240*unit,240*unit,397*unit,-83*unit,.1,30)
 cam.position.z=12
 const ball=new T.Group(),art=streetModel3(T,'ball')
 const bounds=new T.Box3().setFromObject(art)
 ball.userData.radius=bounds.getSize(new T.Vector3()).x/2
 bounds.getCenter(art.position).negate();ball.add(art)
 const engine=fittingModels(T,renderer,cam,rt,ball)
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')
 sheet.width=sheet.height=960
 let active,rig,images,player,prior,u
 function release(group){
  if(!group)return
  group.parent?.remove(group)
  group.traverse(o=>{
   o.geometry?.dispose()
   const mat=o.material
   if(!mat)return
   for(const a of Object.values(mat.uniforms||{}))if(a.value?.isTexture)a.value.dispose()
   mat.dispose()
  })
 }
 async function load(key,b,id){
  const pool=new Map()
  for(const item of [...Object.values(b.stock),...Object.values(b.custom)]){
   for(const url of [item.url,item.talk?.url])if(url&&!pool.has(url)){
    const im=new Image();im.src=url;pool.set(url,im)
   }
  }
  await Promise.all([...pool.values()].map(im=>im.decode()))
  return ()=>{
   // Bloom's bun rises past the source texture on Hop. Give both
   // cameras matching headroom about the existing ground line.
   const fit=id==='ghost'?.93:id==='bloom'?.87:id==='kids09-nell'?.86:1
   cam.zoom=fit
   cam.position.y=157*unit*(1/fit-1)
   cam.updateProjectionMatrix()
   engine.restoreStory()
   if(active?.detach)active.detach()
   else release(active?.root)
   if(id==='artist-revision')id='artist'
   const opening=['artist','cop','ghost','mountain','b0','bloom'].includes(id)
   // The private sampler reads this shallow overlay. Never edit the saved
   // settings or the shared template while auditioning a different motion.
   const local={...b,byView:{...b.byView}}
   rig=liveActor(key,local);images=pool;prior=null
   const mouse=/^r(?:3[3-9]|[45]\d|6[0-2])$/.test(id)||id==='ballmouse'
   const bird=/^b\d+$/.test(id)||id==='capbird'
   active=id.startsWith('kids09-')?engine.makeNeighborhoodKid(id.slice(7)):
    opening?engine.openingActor(id,unit):mouse?engine.syncRope3.makeMouse(id==='ballmouse'?id:Number(id.slice(1))):
    bird?engine.syncFlock3.make(id):engine.makeTown3(key,b,pool)
   active.root.visible=true;active.root.scale.setScalar(unit)
   // Orthographic review portraits share a drawing canvas. Compensate
   // for the size at which that canvas is placed on the world ruler.
   const height=typeof project==='undefined'?null:project.castHeights?.[id]
   const pixels=typeof castStandPixels==='undefined'?null:castStandPixels[id]
   const ref=mouse?.00353:bird?.00225:.00465
   engine.paint.uniforms.inkFit.value=height>0&&pixels?
    Math.max(.88,Math.min(1.10,Math.pow(ref*pixels/(3*height),.38))):1
   player={id,b,mouse,bird,opening,local}
  }
 }
 // Ghost's five original scores articulate the 3D model. Project those
 // joints onto a private copy of the saved Stand for the comparison.
 // Use the published pivots as registration, retaining the artist's edits
 // inside each transform, including the original drawing and layer order.
 function drawGhostScore(frame,actor){
  const {ls,dir}=frame,{sheet:cloth,crown,feet,fright,sprig}=actor.beatRig
  const {beat,gaze,speaking}=actor.beatRig.cloth
  const mats=Object.assign(new Map(frame.mats),frame.mats)
  const key=['front','¾ R','side','Rear R','back','Rear L','Left','¾ L'][dir]
  const original=new Map((player.b.original?.[key]||ls).map(l=>[l.id,l]))
  const layers=new Map(ls.map(l=>[l.id,l]))
  const base=new DOMMatrix().scale(sheet.width/480).translate(240,397).scale(cam.zoom).translate(-240,-397)
  actor.root.updateMatrixWorld(true)
  function point(node,x=0,y=0){
   const p=new T.Vector3(x,y,0).applyMatrix4(node.matrixWorld)
   return new DOMPoint(240+p.x/unit,395-p.y/unit)
  }
  // Project the local up axis to retain the nod in profile and the
  // sideways tilt in front. Do not foreshorten the original drawing.
  function angle(node){
   const a=point(node),b=point(node,0,1)
   return Math.atan2(b.x-a.x,a.y-b.y)*180/Math.PI
  }
  function place(id,p,turn=0){
   const o=original.get(id)||layers.get(id)
   return o?new DOMMatrix().translate(p.x,p.y).rotate(turn).translate(-o.x,-o.y):new DOMMatrix()
  }
  const body=place('body',point(cloth),angle(cloth))
  // The saved crown pivots higher inside the band than the 3D socket.
  const hat=body.transformPoint({x:original.get('crown')?.x??221,y:331-crown.position.y})
  const turns=new Map([['body',body],['crown',place('crown',hat,23-crown.rotation.z*180/Math.PI)]])
  // The saved left/right names reverse on the mirrored drawings.
  const reverse=dir===3||dir===4||dir===7
  const vector=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI
  const length=(a,b)=>Math.hypot(b.y-a.y,b.x-a.x)
  for(const {side,shoe} of feet){
   const name=(side<0)!==reverse?'left':'right'
   const leg='leg_'+name,boot='shoe_'+name
   const a=original.get(leg),b=original.get(boot)
   if(!a||!b)continue
   const ankle=point(shoe,0,30),hip=body.transformPoint({x:a.x,y:a.y})
   turns.set(boot,place(boot,ankle,angle(shoe)))
   turns.set(leg,new DOMMatrix().translate(hip.x,hip.y).rotate(vector(hip,ankle)-90)
    .scale(1,length(hip,ankle)/Math.max(1,length(a,b))).rotate(90-vector(a,b)).translate(-a.x,-a.y))
  }
  for(const l of ls){
   const m=mats.get(l)
   if(!m)continue
   let delta=turns.get(l.id)||turns.get(l.parent)||body
   if(l.kind==='eyes'||l.id==='eyes'||l.id.startsWith('eye_')){
    delta=body.translate(l.x+gaze.value.x,l.y-gaze.value.y).scale(1,beat.value.w/12).translate(-l.x,-l.y)
   }
   mats.set(l,delta.multiply(m))
  }
  rig.draw(ctx,images,{...frame,mats,act:speaking.value?'Talk':'Rest'},base)
  // Carry the same timing and positions for the three ink accents and
  // the flowers. Only the reference canvas receives this treatment.
  ctx.save()
  ctx.setTransform(base)
  ctx.lineCap='round';ctx.strokeStyle='#241d17';ctx.lineWidth=4
  if(fright?.marks.visible){
   for(const [x,y,u,v] of fright.lines){
    const head=body.transformPoint({x:240,y:203})
    const a={x:head.x+x+15,y:head.y-y},b={x:head.x+u+15,y:head.y-v}
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()
   }
  }
  if(sprig?.plant.visible){
   const root=point(sprig.plant)
   for(const flower of sprig.flowers){
    const p=point(flower),r=flower.scale.x*sprig.plant.scale.x
    ctx.lineWidth=3*r
    ctx.beginPath();ctx.moveTo(root.x,root.y);ctx.lineTo(p.x,p.y);ctx.stroke()
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(r,r)
    ctx.beginPath()
    for(let i=0;i<5;i++){
     ctx.rotate(2*Math.PI/5)
     ctx.arc(0,-8,5.8,-Math.PI*.87,Math.PI*.27)
    }
    ctx.closePath();ctx.fillStyle='#89bada';ctx.fill();ctx.lineWidth=2.4;ctx.stroke()
    ctx.beginPath();ctx.arc(0,0,4.2,0,2*Math.PI);ctx.fillStyle='#ffcb45';ctx.fill()
    ctx.restore()
   }
  }
  ctx.restore()
 }
 function draw(action,t,yaw=0,override){
  const {id,b,mouse,bird,opening,local}=player
  engine.restoreStory()
  const clipIndex=Number(action.match(/^Story([1-5])$/)?.[1])-1
  const score=clipIndex>=0?castStories[id]?.[clipIndex]:null
  const localTime=t,duet=id==='ghost'&&!!score
  // Character performances borrow the saved neutral drawing. Existing
  // poses and view-specific overrides keep their own independent clocks.
  if(score)action='Rest'
  if(action==='Rest')t=0
  const act=action==='Dribble'?'Idle':action
  const dir=(8+Math.round(yaw*4/Math.PI))%8
  const view=rig.available.includes(dir)?dir:rig.available[0]
  const base=b.byView?.[act]?.[view]??b.settings?.[act]??{}
  const motion=override?{...base,...override}:base
  const signature=[motion.speed,motion.bounce,motion.tilt].join('/')
  if(!prior||duet!==prior.duet||t<prior.t||action!==prior.action||view!==prior.dir||signature!==prior.signature){
   local.byView[act]={...b.byView?.[act],[view]:motion}
   rig.reset();u={neighborRole:id,actorHeight:unit*480/1.35}
  }
  const frame=rig.sample(view,act,t)
  if(frame&&!duet){
   const base=cam.zoom!==1?new DOMMatrix().scale(sheet.width/480)
    .translate(240,397).scale(cam.zoom).translate(-240,-397):undefined
   rig.draw(ctx,images,frame,base)
  }
  prior={dir:view,t,action,signature,duet,still:duet?(frame||prior?.still):null}
  const phase=(t*(motion.speed??100)/100/(b.durations?.[act]||rigEngine.clips[act]||1))%1
  Object.assign(u,{act,phase,castMotion:motion,hx:Math.sin(yaw),hz:Math.cos(yaw),dribble:action==='Dribble'})
  // Restoring a quaternion past 90° can leave half turns on X and Z.
  // Set the entire viewing rotation so rear poses never alternate sides.
  active.root.rotation.set(0,yaw,0)
  // Frame Nell and her cart as one silhouette without altering the rig.
  cam.position.x=id==='kids09-nell'?(104*Math.cos(yaw)-43*Math.sin(yaw))*unit:0
  active.root.position.y=bird?-2*unit:0
  const clock=t*(motion.speed??100)/100
  if(opening)active.pose(u,clock)
  else if(mouse)engine.syncBasket3.pose(active,u,override?clock:t,unit)
  else if(bird)engine.syncFlock3.pose(active,u,t,unit)
  else active.pose(u,override?clock:t)
  if(score)engine.performStory(id,active.actor||active,score,localTime,clipIndex)
  if(duet&&prior.still)drawGhostScore(prior.still,active.actor)
  renderer.setRenderTarget(null);renderer.setClearColor(0,0);renderer.clear()
  engine.drawActorLayer()
  return sheet
 }
 function dispose(){
  engine.restoreStory()
  release(engine.world);release(ball);engine.target.dispose()
  engine.paint.dispose();renderer.dispose();renderer.forceContextLoss()
 }
 // Frame each detail from the actual wrist, even during a watch check.
 function handPoint(side){
  for(const kind of ['Open','Saved']){
   const node=active?.root.getObjectByName(kind+' hand_'+side)
   if(!node)continue
   const p=node.getWorldPosition(new T.Vector3()).project(cam)
   return {x:size*(1+p.x)/2,y:size*(1-p.y)/2,linked:kind!=='Saved'}
  }
 }
 return {load,draw,dispose,handPoint}
}
