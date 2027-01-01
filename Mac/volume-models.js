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
   const fit=id==='bloom'?.87:id==='kids09-nell'?.86:1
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
 function draw(action,t,yaw=0,override){
  const {id,b,mouse,bird,opening,local}=player
  engine.restoreStory()
  const clipIndex=Number(action.match(/^Story([1-5])$/)?.[1])-1
  const score=clipIndex>=0?castStories[id]?.[clipIndex]:null
  const localTime=t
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
  if(!prior||t<prior.t||action!==prior.action||view!==prior.dir||signature!==prior.signature){
   local.byView[act]={...b.byView?.[act],[view]:motion}
   rig.reset();u={neighborRole:id,actorHeight:unit*480/1.35}
  }
  const frame=rig.sample(view,act,t)
  if(frame){
   const base=cam.zoom!==1?new DOMMatrix().scale(sheet.width/480)
    .translate(240,397).scale(cam.zoom).translate(-240,-397):undefined
   rig.draw(ctx,images,frame,base)
  }
  prior={dir:view,t,action,signature}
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
