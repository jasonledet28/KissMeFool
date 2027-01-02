(()=>{
const exit=document.createElement('button')
exit.textContent='←  Back to editor'
exit.title='Back to editor';exit.setAttribute('aria-label',exit.title)
const dock=document.createElement('div')
dock.className='previewDock'
dock.style='position:fixed;z-index:10000;bottom:var(--ui-bottom,40px);left:50%;transform:translateX(-50%);display:flex;align-items:stretch;gap:6px;white-space:nowrap'
exit.style='background:#242b26;color:white;border:0;border-radius:9px;padding:10px 18px;font:600 14px system-ui;cursor:pointer'
exit.onclick=()=>{
 if(window.resumeUnsavedEdit?.())return
 window.lacesPlaytest?.end()
 window.webkit.messageHandlers.studio.postMessage({exit:true})
}
exit.classList.add('previewExit');dock.append(exit);document.body.append(dock)
const info=document.createElement('div')
info.style='position:fixed;z-index:2000;bottom:57px;left:50%;transform:translateX(-50%);background:#fff9e6;border-radius:8px;padding:6px 12px;font:600 13px system-ui;pointer-events:none'
document.body.append(info)
info.textContent='Loading Laces…'
const fountainGlints=[]
function fitFountain(m,x,z,water){
 const sparkle=new THREE.Mesh(new THREE.SphereGeometry(.84,7,5),new THREE.MeshBasicMaterial({color:0xfffee8}))
 m.add(sparkle)
 const glint={sparkle,x,z}
 fountainGlints.push(glint)
 return (x,z,a,k)=>{
  glint.x=x;glint.z=z
  water.x=x-.22*k*Math.cos(a);water.z=z+.22*k*Math.sin(a);water.r=.9*k
 }
}
// A reversible index for the flattened triangles in each street material.
// Keep seams, cap centers, fill colors and the complete collision model intact.
function modelDetailControl(){
 const patterns=new Map(),parts=new WeakMap(),tracked=new WeakSet()
 let percent=100,saved=0
 function record(batch,geo,start){
  const p=geo.parameters
  if(!geo.index||!p)return
  let w,h,caps=false
  switch(geo.type){
   case 'CylinderGeometry':w=p.radialSegments;h=p.heightSegments;caps=true;if(w<=4)return;break
   case 'SphereGeometry':w=p.widthSegments;h=p.heightSegments;break
   case 'TorusGeometry':w=p.tubularSegments;h=p.radialSegments;break
   case 'TubeGeometry':w=p.radialSegments;h=p.tubularSegments;break
   default:return
  }
  const key=[geo.type,w,h,geo.index.count,p.thetaStart||0,p.thetaLength||0,p.radiusTop===0,p.radiusBottom===0].join('/')
  if(!patterns.has(key))patterns.set(key,{w,h,caps,sphere:geo.type==='SphereGeometry'&&p.thetaStart===0&&p.thetaLength===Math.PI,src:geo.index.array})
  ;(batch.curves??=[]).push({start,pattern:patterns.get(key)})
 }
 function reduced(pattern){
  if(pattern.percent===percent)return pattern.result
  const {src,w,h,caps}=pattern
  const cols=Math.min(w,Math.max(caps?4:5,Math.round(w*percent/100)))
  const rows=Math.min(h,Math.max(4,Math.round(h*percent/100)))
  const grid=(w+1)*(h+1)
  const snap=(j,n,m)=>Math.round(Math.round(j*m/n)*n/m)
  function collapse(i){
   if(i<grid){
    const row=snap(Math.floor(i/(w+1)),h,rows)
    // All longitudes coincide at each pole. The flattened source omits one corner there.
    if(pattern.sphere&&(row===0||row===h))return row===0?0:grid-1
    return row*(w+1)+snap(i%(w+1),w,cols)
   }
   // Cylinder caps each have w duplicate centers followed by w+1 rim vertices.
   const j=(i-grid)%(2*w+1)-w
   return j<0?i:i-j+snap(j,w,cols)
  }
  const first=[],out=[]
  for(let i=0;i<src.length;i++)first[src[i]]??=i
  for(let i=0;i<src.length;i+=3){
   const a=collapse(src[i]),b=collapse(src[i+1]),c=collapse(src[i+2])
   if(a===b||b===c||c===a)continue
   if(first[a]==null||first[b]==null||first[c]==null){
    pattern.percent=percent;pattern.result=Array.from(src,(_,j)=>j);return pattern.result
   }
   out.push(first[a],first[b],first[c])
  }
  pattern.percent=percent;pattern.result=out
  return out
 }
 function apply(geo,entry){
  if(entry.percent===percent)return
  // Curve offsets refer to the original triangle stream, including indexed assemblies.
  const count=entry.full?.count??geo.attributes.position.count
  let next=entry.full
  if(percent<100){
   const idx=[]
   let cursor=0
   for(const {start,pattern} of entry.curves){
    while(cursor<start)idx.push(cursor++)
    for(const j of reduced(pattern))idx.push(start+j)
    cursor=start+pattern.src.length
   }
   while(cursor<count)idx.push(cursor++)
   if(idx.length<count){
    if(entry.full)for(let i=0;i<idx.length;i++)idx[i]=entry.full.array[idx[i]]
    next=idx
   }
  }
  if(geo.index)geo.dispose()
  geo.setIndex(next)
  entry.percent=percent
 }
 function bind(geo,curves){
  if(!curves)return
  const entry={curves,percent:100,full:geo.index}
  parts.set(geo,entry);apply(geo,entry)
 }
 function sync(root){
  root.traverse(o=>{
   const g=o.geometry,entry=parts.get(g)
   if(!entry)return
   apply(g,entry)
   if(tracked.has(o))return
   tracked.add(o)
   const before=o.onBeforeRender
   o.onBeforeRender=function(...args){
    before.apply(this,args)
    if(g.index)saved+=((entry.full?.count??g.attributes.position.count)-g.index.count)/3*(this.isInstancedMesh?this.count:1)
   }
  })
 }
 return {record,bind,sync,set(value){percent=value;sync(scene)},reset(){saved=0},get saved(){return saved}}
}
const detailControl=modelDetailControl()
/*STREET*/
// Perch or forage with the same articulated city pigeon. Local +X is its beak.
function pigeonPose(model,index){
 const part=name=>model.getObjectByName(name)
 const head=part('Head'),eyes=part('Eyes'),wings=[part('Wing-1'),part('Wing1')],feet=[part('Foot-1'),part('Foot1')]
 const offset=index*2.37,rate=.93+(index*7%11)*.017
 const pose=(time,walk=0,flight=0)=>{
  const t=time*rate+offset,u=t%8.7,idle=(1-walk)*(1-flight)
  const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
  const hold=(start,end,r)=>ease((u-start)/r)*ease((end-u)/r)
  const glance=hold(.3,1.86,.22)-hold(4.9,6.52,.27)
  const peck=(hold(2.52,3.04,.23)+hold(3.18,3.61,.19))*idle
  const blink=t%3.13
  eyes.scale.y=1-.94*Math.max(0,1-Math.abs(blink-.1)/.09)
  head.rotation.set(.18*glance,.94*glance*(1-flight),.055*Math.sin(t*3.6)-1.48*peck-.3*flight,'YXZ')
  head.position.x=6+walk*1.7*Math.sin(t*16)
  head.position.y=16+.46*Math.sin(t*3.6)-.9*peck
  for(let i=0;i<2;i++){
   const sign=i?1:-1
   const lift=flight*4+walk*Math.max(0,sign*Math.sin(t*16))*2
   feet[i].position.y=10+lift
   feet[i].rotation.z=walk*sign*.31*Math.cos(t*16)-flight*.8
   const stretch=flight*(.7+.3*Math.sin(time*35))+.16*idle*hold(7,7.58,.25)
   wings[i].rotation.y=sign*stretch*1.34
   wings[i].rotation.z=-flight*.85*Math.sin(time*35)-.12*idle*hold(7,7.58,.25)
   wings[i].scale.x=1+flight*.5
  }
 }
 pose.walking=time=>(time*rate+offset)%8.7>4.1
 return pose
}
// The pizza job borrows a flock. Free play keeps the guide and authored birds.
let pizzaPigeonModel
function startPizzaPigeons(){
 if(pigeons.some(b=>b.wild))return
 const master=pizzaPigeonModel??=streetModel3(THREE,'pigeon',{tone:window.roomTone})
 master.scale.setScalar(.0105)
 // Keep the town seed independent of flock size.
 const savedSeed=seed
 for(let i=0;i<6;i++){
  const m=master.clone(),{x,z}=spawnWalkable()
  m.position.set(x,surfaceY(x,z),z);scene.add(m)
  trackCharacter(m,.18)
  pigeons.push({wild:true,m,x,z,h:0,dir:rnd()*TAU,t:rnd()*3,flee:0,clock:0,pose:pigeonPose(m,i)})
 }
 seed=savedSeed
 FLOCK.t=0
}

window.labRig.readerColors=readerColors
window.labRig.birdScale=streetKit.propScale.pigeon[0]
window.labRig.ollieBoard=()=>streetModel3(THREE,'skate',{print:0})
function launchActivity(route){
 const [id,step]=route.split('.')
 if(id==='wire')return INTRO.playStep(step)
 if(id==='box')return STORY.playStep(step)
 const launches={
  rat1:()=>BLOCK_STORY.playChapter(1,step),rat2:()=>BLOCK_STORY.playChapter(2,step),
  bloom1:()=>BLOOM.test(false),bloom2:()=>BLOOM.test(true,Number(step||1)-1)
 }
 if(Object.hasOwn(launches,id))return launches[id]()
 if(/^art[1-4]$/.test(id))return beachStudio.playChapter(+id.slice(3),step)
 if(/^gus[0-6]$/.test(id))return GUM_BUSTERS.playStage(+id.slice(3))
 throw Error('Unknown playtest start')
}
/*LIVE_RIG*/
// Leave the indexed people array intact. Ghost and Broccoli already have
// routes (and quest ownership). Only fill gaps after the opening releases
// the street. Reuse Mountain's actual wire-scene mesh when it exists.
function neighborhoodWalkers(data,actors){
 const cast=data.neighborhoodCast
 if(!cast||data.lineup)return null
 const routes={
  mountain:[(AVE[0]+AVE[1])/2+7,SW_OFF_S,1,1.14],
  artist:[AVE[1]+13,-SW_OFF_S,1,1.27],
  cop:[AVE[1]-12,SW_OFF_S,-1,1.05]
 }
 const missing=Object.keys(routes).filter(role=>cast[role]&&!actors.some(a=>
  a.part===cast[role]||role==='artist'&&a.part==='Graffiti Kid · Ink'||role==='mountain'&&!a.part&&a.who===0))
 const active=new Map()
 function remove(list,item){
  const i=list.indexOf(item)
  if(i>=0)list.splice(i,1)
 }
 function release(){
  for(const {p,cue,owned} of active.values()){
   remove(talkers,cue);remove(movers,p.col)
   if(owned){remove(sidewalkPeople,p);scene.remove(p.m)}
  }
  active.clear()
 }
 function update(){
  if(INTRO.hold||state==='title'){
   if(active.size)release()
   return
  }
  // A checkpoint can clear the borrowed wire pair without entering title.
  const mountain=active.get('mountain')
  if(mountain&&!mountain.owned&&!mountain.p.m.parent){
   remove(talkers,mountain.cue);remove(movers,mountain.p.col)
   active.delete('mountain')
  }
  if(active.size===missing.length)return
  for(const role of missing){
   if(active.has(role))continue
   const [s,fixed,dir,v]=routes[role]
   let p=role==='mountain'&&sidewalkPeople.find(q=>q.ch==='wire-mountain')
   const owned=!p
   if(!p){
    const m=charSprite(),ch='neighbor-'+role
    p={m,ch,alongX:true,fixed,s,dir,v,ph:0,col:{x:s,z:fixed,r:.22}}
    m.position.set(s,surfaceY(s,fixed),fixed)
    scene.add(m);sidewalkPeople.push(p)
   }
   p.m.userData.neighborRole=role
   p.m.userData.castIndex=role==='mountain'?0:5
   const cue={key:p.ch,obj:p.m,off:data.castUnits?.[role]?data.castHeights[role]+.18:role==='mountain'?1.82:role==='artist'?1.18:1.61}
   movers.push(p.col);talkers.push(cue)
   active.set(role,{p,cue,owned,lines:data.neighborLines[role].split('\n'),index:0})
  }
 }
 function line(id){
  for(const a of active.values())if(id===a.cue.key)return a.lines[a.index++%a.lines.length]
  return ''
 }
 return {update,line}
}
// Restore before any street textures are created. In a browser
// MH holds the preferences. In the Mac app the editor carries them across
// nonpersistent Playtest windows, including checkpoints and live updates.
function gameToolPreferences(saved){
 const read=(key,fallback,valid)=>{
  const v=MH.load(key,saved?.[key]??fallback)
  return valid(v)?v:fallback
 }
 const toggle=v=>typeof v==='boolean'
 const range=(lo,hi,step=1)=>v=>Number.isFinite(v)&&v>=lo&&v<=hi&&(v-lo)%step===0
 const settings={
  bodegaColor:read('bodegaColor','material',v=>v==='material'||v==='dark'),
  scaleCastInk:read('scaleCastInk',true,toggle),
  walkPercent:read('walkPercent',DEFAULT_WALK_PERCENT,range(75,200,5)),
  modelDetail:read('modelDetail',100,range(20,100,5)),
  joystick:read('joystick','B',v=>['auto','A','B','C'].includes(v))
 }
 for(const [key,control] of Object.entries({...shoeControls,...castControls,...bodegaControls,...shadowControls})){
  settings[key]=read(key,control.initial,range(control.min,control.max,control.step))
 }
 function remember(changes){
  let dirty=false
  for(const [key,value] of Object.entries(changes)){
   if(settings[key]===value)continue
   settings[key]=value;MH.save(key,value);dirty=true
  }
  // Positive request IDs are reserved for editable map changes.
  if(dirty&&window.labEditBridge)
   window.webkit.messageHandlers.studio.postMessage({worldEdit:{gameTools:{...settings}},request:-1})
 }
 return {settings,remember}
}
// Share the same limits between storage validation, the sliders and Reset.
const shoeControls={
 'shoeStance.v2':{label:'Shoe stance',initial:160,min:50,max:200,step:5,unit:'%'},
 shoeScalePercent:{label:'Scale',initial:100,min:70,max:150,step:5,unit:'%'},
 shoeForwardAngle:{label:'Forward angle',initial:32.5,min:-90,max:90,step:.5,unit:'°'},
 shoeToeOut:{label:'Toe-out',initial:0,min:-20,max:20,step:1,unit:'°'},
 shoeLineWeight:{label:'Line weight',initial:100,min:40,max:200,step:5,unit:'%'}
}
const shadowControls={
 worldShadow:{label:'Strength',min:0,max:100,step:1,initial:50,unit:'%'}
}
const bodegaControls={
   bodegaOpacity:{label:'Opacity',min:0,max:100,step:1,initial:65,unit:'%'},
   bodegaWeight:{label:'Line weight',min:0,max:150,step:1,initial:100,unit:'%'}
  }
const castControls={
 castInkFar:{label:'Far',initial:.75,min:.25,max:3,step:.25,unit:' px'},
 castInkMid:{label:'Middle',initial:2,min:.5,max:5,step:.25,unit:' px'},
 castInkNear:{label:'Close',initial:3.5,min:1,max:8,step:.25,unit:' px'}
}
// Cap speculative RGBA storage, including mip levels. This is separate
// from the maps already needed for drawings the player has seen.
const streetCanvasBudget=64*1024*1024
let streetCanvasRemaining=streetCanvasBudget
function canvasBytes(tex){
 let {width,height}=tex.image,bytes=width*height*4
 while(tex.generateMipmaps&&bytes&&(width>1||height>1)){
  width=Math.max(1,width>>1);height=Math.max(1,height>>1)
  bytes+=width*height*4
 }
 return bytes
}
// Only the two park courts and placed lot courts. Reserve at least half
// the existing prefetch allowance for nearby signs and other street art.
function prepareCourtMaps(){
 let remaining=streetCanvasBudget
 if(!renderer.getContext().isContextLost())scene.traverseVisible(obj=>{
  const tex=obj.material?.map
  if(!tex?.streetCourt||renderer.properties.get(tex).__webglTexture)return
  const bytes=canvasBytes(tex)
  if(!bytes||remaining-bytes<streetCanvasBudget/2)return
  renderer.initTexture(tex)
  remaining-=bytes
 })
 return remaining
}
let approachCanvases
function warmWorldCanvases(){
 // Index once. Reconsider deferred art after travel, never rescan the scene
 // every frame. A first actual draw moves a map out of speculative storage.
 const pending=new Map()
 let budget=streetCanvasRemaining,queued=false
 let {x,z}=cam.position
 scene.traverseVisible(obj=>{
  const mat=obj.material
  if(!mat)return
  collect(mat.map,obj)
  if(mat.isShaderMaterial)for(const u of Object.values(mat.uniforms))collect(u.value,obj,u)
 })
 function collect(tex,obj,uniform){
  if(!tex?.isCanvasTexture||!tex.version||renderer.properties.get(tex).__webglTexture)return
  const m=obj.matrixWorld.elements
  const d=(m[12]-x)**2+(m[14]-z)**2
  if(!pending.has(tex)||d<pending.get(tex).d)pending.set(tex,{obj,d,uniform})
 }
 function schedule(){
  if(!pending.size||queued)return
  queued=true
  requestAnimationFrame(upload)
 }
 function upload(){
  queued=false
  if(renderer.getContext().isContextLost())return
  let best,closest=Infinity
  for(const [tex,{obj,uniform}] of pending){
   if(!obj.parent||renderer.properties.get(tex).__webglTexture||
      (uniform?uniform.value!==tex||!Object.values(obj.material?.uniforms||{}).includes(uniform):obj.material?.map!==tex)){
    pending.delete(tex);continue
   }
   const m=obj.matrixWorld.elements
   const d=(m[12]-x)**2+(m[14]-z)**2
   const range=scene.fog.far+(tex.approachLead||0)
   if(d>=range*range||d>=closest||canvasBytes(tex)>budget)continue
   closest=d;best=tex
  }
  if(!best)return
  const {obj}=pending.get(best)
  pending.delete(best)
  const bytes=canvasBytes(best)
  if(bytes){
   budget-=bytes
   renderer.initTexture(best)
   const after=obj.onAfterRender
   let credited=false
   obj.onAfterRender=function drawn(...args){
    if(!credited){
     credited=true
     obj.onAfterRender=after
     budget+=bytes
     // A player can stop on arrival and turn without taking another step.
     schedule()
    }
    after?.apply(this,args)
   }
  }
  schedule()
 }
 approachCanvases=()=>{
  if(!pending.size){approachCanvases=null;return}
  if((x-cam.position.x)**2+(z-cam.position.z)**2<64)return
  x=cam.position.x
  z=cam.position.z
  schedule()
 }
 schedule()
}

window.runLab=async data=>{
 window.lacesTreehousePosters=Array.isArray(data.treehousePosters)?data.treehousePosters:[]
 window.dispatchEvent(new Event('laces-treehouse-posters'))
 globalThis.labCastUnits=data.castUnits||{}
 // Also protect a running Mac process that predates automatic launch replay.
 if(window.labEditBridge&&data.editorBuild!=='__APP_VERSION__'){
  window.webkit.messageHandlers.studio.postMessage({exit:true})
  return
 }
 window.homeDisplay=ScribbleCollection.selection(data.homeDisplay)
 let furnitureRequest=-2,pendingFurniture
 let unreadable=!!data.treehouseFurnitureUnreadable
 try{
  window.treehouseFurniture=data.treehouseFurniture!=null?ScribbleCollection.layout(data.treehouseFurniture):
   window.labEditBridge?null:ScribbleCollection.readFurniture()
 }catch{window.treehouseFurniture=null;unreadable=true}
 window.saveTreehouseFurniture=async rows=>{
  if(unreadable)throw Error('The saved treehouse could not be read. It has been kept unchanged.')
  if(pendingFurniture)throw Error('Still saving your treehouse.')
  const treehouseFurniture=ScribbleCollection.layout(rows)
  if(window.labEditBridge){
   await new Promise((resolve,reject)=>{
    const request=--furnitureRequest
    const timer=setTimeout(()=>finish(false,'Save not confirmed. Retry to keep your arrangement.'),15000)
    function finish(ok,reason){
     clearTimeout(timer)
     pendingFurniture=null
     if(ok)resolve()
     else reject(Error(reason||'Could not save your treehouse.'))
    }
    pendingFurniture={request,finish}
    try{window.webkit.messageHandlers.studio.postMessage({worldEdit:{treehouseFurniture},request})}
    catch{finish(false)}
   })
  }else ScribbleCollection.saveFurniture(treehouseFurniture)
  window.treehouseFurniture=treehouseFurniture
  return true
 }
 window.lacesPlaytest?.start(data,'__APP_VERSION__')
 if(window.labEditBridge){
  if(Array.isArray(data.clawPrizes))MH.save('arcade.claw.won',data.clawPrizes)
  window.saveClawPrizes=clawPrizes=>{
   try{window.webkit.messageHandlers.studio.postMessage({worldEdit:{clawPrizes},request:-2})}
   catch{console.warn('Could not save your claw prizes.')}
  }
 }
 // The high-tops and street cast follow every playable start. Ghost
 // and Mrs. Bloom retain their story cues wherever they appear.
 const opening=data.mode==='wire'||/^(wire|bloom1)(?:\.|$)/.test(data.activity||'')
 window.openingCast?.sync(false)
 window.WEATHER?.shoeFinish?.clear()
 if(!window.studySync&&window.makeOpeningCast){
  try{
   window.openingCast??=window.makeOpeningCast()
   window.openingCast.includeCast=opening&&!data.lineup&&!data.streetPreview
  }catch(error){
   console.warn('Opening models unavailable, keeping drawn actors.',error)
   window.openingCast=null
  }
 }else window.openingCast=null
 window.gameSound.configure(data)
 if(!data.lineup&&!window.labEditBridge&&window.labWorld&&!Object.keys(data.world||{}).length)data.world=window.labWorld
 const story={dialogue:{...data.dialogue},gumLessonArchive:data.gumLessonArchive,treehouseWelcomeArchive:data.treehouseWelcomeArchive,dealArchive:data.dealArchive,nestLessonArchive:data.nestLessonArchive}
 upgradeGumLesson(story)
 upgradeTreehouseWelcome(story)
 upgradeOpening(story)
 INTRO.dialogue=story.dialogue
 window.roomTone=data.district?.tone??3
 ScribbleFurniture.palette=()=>streetKit.colors(window.roomTone)
 labDesign.apply(data.appearance)
 window.applyGuideAppearance=labDesign.applyUI
 const {svg,rig,clips}=window.labRig
 if(typeof data.liveRigs==='string')data.liveRigs=JSON.parse(data.liveRigs)
 const initial=new Set(data.actors.map(a=>a.part).filter(Boolean))
 if(data.mode==='wire')for(const role of ['ghost','mountain'])initial.add(data.neighborhoodCast?.[role])
 // The chase is the first on-screen appearance of this court rig.
 if(data.liveRigs?.['Nico · Ink'])initial.add('Nico · Ink')
 const liveImages=await loadLiveImages(data.liveRigs,initial)
 if(window.openingCast?.roles&&!data.lineup?.round){
  await liveImages.warmModels(window.openingCast.modelParts||[])
 }
 window.openingCast?.setTown?.(data.liveRigs,liveImages,liveActor)
 startResidents(data,liveImages)
 window.labRig.paintGroundBird=groundBirdPainter(data,liveImages)
 window.sixPreview=!!data.lineup?.six
 if(data.lineup)stageLineup(data)
 // The stock idle Ghost on Montgomery duplicates the walking resident.
 // Keep authored dialogue, quest roles and the stored editor scene intact.
 const actors=data.actors.filter(a=>{
  if(a.who!==1||a.part&&!a.legacyCast||a.act!=='Idle'||a.lines!=='Hi there!'||a.target||
     data.actors.some(other=>other.target===a.id)||data.streetPreview||
     Math.abs(a.z-SW_OFF_S)>.01||Math.abs(a.x-START.x)>4)return true
  const ghost=people.find(p=>p.ch===5)
  Object.assign(ghost,{alongX:true,fixed:a.z,s:a.x,dir:1,lat:0,crossing:null})
  return false
 })
 const neighbors=neighborhoodWalkers(data,actors)
 // Bind placements by character identity, independent of the saved action.
 // The explicit 2D review lineup still presents its editable source art.
 const placed3=window.openingCast?.placed3
 if(placed3)placed3.length=0
 const roles3={'Ghost · Ink':'ghost','Mountain · Ink':'mountain','Coffee Cop · Ink':'cop','Graffiti Kid · Ink':'artist',
  'Graffiti Kid · Cast revision':'artist','Crown Goose · Ink':'pigeon','Mrs. Bloom · Ink':'bloom'}
 const images=new Map()
 const prefix='data:image/svg+xml;charset=utf-8,'
 const {settings,remember}=gameToolPreferences(data.gameTools)
 // Use one texture per facade. Retain lettering and open strokes while
 // leaving solid shapes borderless, including newly placed storefronts.
 function streetSource(src){
  if(!src.startsWith(prefix))return src
  const svg=decodeURIComponent(src.slice(prefix.length))
  const flat=svg.replace(/( fill="#[a-fA-F0-9]{3,6}" stroke=")(?!none")[^"]+"/g,'$1none"')
  return flat===svg?src:prefix+encodeURIComponent(flat)
 }
 let streetQueue=[]
 function texture(src){
  if(!images.has(src)){
   const image=new Image(),tex=new THREE.Texture(image)
   tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false
   image.onload=()=>tex.needsUpdate=true
   if(streetQueue&&src.startsWith(prefix))streetQueue.push([tex,src])
   else loadInkTexture(tex,src)
   images.set(src,tex)
  }
  return images.get(src)
 }
 installRideShops(data)
 for(const [id,x,z] of [['greenWood',CEM_CX,CEM_Z],['plazaArch',ARCH.x,ARCH.z]]){
  const monument=streetModel3(THREE,id,{tone:window.roomTone})
  blockFixture(THREE,monument,id,streetKit.colors(window.roomTone))
  if(id==='greenWood'){
   const leaves=monument.children.filter(m=>m.userData.hinge)
   const gates=solids.filter(o=>o.gateSide)
   let open=false
   window.openGreenWood=()=>{
    if(open)return
    open=true
    for(const gate of gates){
     gate.x+=gate.gateSide;gate.z+=1;gate.hx=.1;gate.hz=1
    }
    indexStreet()
    const start=performance.now()
    function swing(now){
     const t=Math.max(0,Math.min(1,(now-start)/700))
     for(const leaf of leaves)leaf.rotation.y=leaf.userData.hinge*Math.PI/2*t*t*(3-2*t)
     if(t<1)requestAnimationFrame(swing)
    }
    requestAnimationFrame(swing)
   }
  }
  monument.name=id
  monument.scale.setScalar(.05)
  monument.position.set(x,H(x,z),z)
  scene.add(monument)
 }
 const perches=[]
 for(const lot of window.GAPS||[]){
  if(lot.kind!=='build'||!lot.grp||lot.grp.getObjectByName('worksite'))continue
  const site=streetModel3(THREE,'worksite',{tone:window.roomTone})
  const width=lot.z1-lot.z0,depth=lot.x1-lot.x0,z=(lot.z0+lot.z1)/2
  blockFixture(THREE,site,'worksite',streetKit.colors(window.roomTone))
  site.name='worksite'
  site.rotation.y=lot.nx*Math.PI/2
  site.position.set(lot.front-lot.nx*depth/2,H(lot.front,z),z)
  site.scale.set((width-.6)/580,.019,(depth-1)/400)
  lot.grp.add(site)
  for(const [f,angle] of [[.08,.6],[.13,2.3],[.83,-.8]]){
   const bird=streetModel3(THREE,'pigeon',{tone:window.roomTone})
   bird.scale.setScalar(.009)
   bird.rotation.y=angle
   bird.position.set(lot.front-lot.nx*.25,H(lot.front-lot.nx*.25,z)+2.4,lot.z0+width*f)
   lot.grp.add(bird)
   bird.userData.perched=true;trackCharacter(bird,.15)
   perches.push(pigeonPose(bird,perches.length))
  }
 }
 globalThis.GUM_BUSTERS?.attach(streetModel3(THREE,'minibus',{tone:window.roomTone}))
 for(const car of [...cars,plazaCab]){
  if(car.m.children.length)continue
  const model=streetModel3(THREE,car.m.userData.design.id,{tone:window.roomTone})
  model.scale.setScalar(1/70)
  car.m.userData.wheels=model.children.filter(m=>m.userData.radius)
  car.m.add(model)
 }
 for(const ball of [window.labBasketball,window.halfCourtBall])if(ball&&!ball.children.length){
  const model=streetModel3(THREE,'ball',{tone:window.roomTone})
  const bounds=new THREE.Box3().setFromObject(model)
  const scale=2*ball.userData.radius/bounds.getSize(new THREE.Vector3()).x
  model.scale.multiplyScalar(scale)
  bounds.getCenter(model.position).multiplyScalar(-scale)
  ball.add(model)
 }
 const cart=streetModel3(THREE,'wagon',{tone:data.district?.tone??3})
 cart.scale.setScalar(.01)
 window.labWagon.add(cart)
 const fountain=streetModel3(THREE,'fountain',{tone:window.roomTone})
 blockFixture(THREE,fountain,'fountain',streetKit.colors(window.roomTone))
 for(const [slot,{x,z,solid,water}] of drinkingFountains.entries()){
  const base=fixture(slot,'fountain',x,z,data.district?.tone??3,.22)
  const o=data.world?.[base.id]||base
  if(o.deleted){
   water.r=0
   const i=solids.indexOf(solid);if(i>=0)solids.splice(i,1)
   continue
  }
  const m=fountain.clone();m.name='Drinking fountain';m.scale.setScalar(1/60)
  m.position.set(o.x,surfaceY(o.x,o.z),o.z);scene.add(m)
  m.userData.waterPose=fitFountain(m,o.x,o.z,water)
  registerEditable(o,solid,[{m}])
 }
 const facadeTexture=src=>texture(streetSource(src))
 const updateStreet=addStreetArt(data,facadeTexture,texture)
 const updateDistrict=addDistrict(data,facadeTexture)
 const updateHarbor=installWaterfront(THREE)
 const updatePool=installCityPool(THREE)
 const updateSoda=sodaStations(facadeTexture)
 if(!data.lineup&&!data.streetPreview)globalThis.catieQuest?.start()
 // Complete initial uploads before the simulation and its clocks start.
 const pending=streetQueue
 streetQueue=null
 const holdInput=e=>{
  if(e.target===exit)return
  e.stopImmediatePropagation()
  e.preventDefault()
 }
 window.preparingStreet=true
 for(const type of ['keydown','pointerdown','wheel'])window.addEventListener(type,holdInput,{capture:true,passive:false})
 try{
  const loading=prepareStreetTextures(pending)
  streetCanvasRemaining=data.lineup||data.streetPreview?streetCanvasBudget:prepareCourtMaps()
  await loading
 }finally{
  window.preparingStreet=false
  for(const type of ['keydown','pointerdown','wheel'])window.removeEventListener(type,holdInput,true)
 }
 // Keep the cart by the curb, off the crossing and out of the walking lane.
 if(!data.streetPreview){
  const z=zOf('1st')-RD_HALF_S-.48
  const base=fixture(141000,'cart',AVE[2]-SW_OFF_A-6,z,window.roomTone,.4)
  const saved=data.world?.[base.id]
  if(!saved){
   for(let dx=0;dx<=14;dx+=.5){
    const x=base.x-dx
    if([-.9,-.45,0,.45,.9].every(off=>!blocked(x+off,z,.53)&&!blocked(x+off,z-.85,.3))){
     base.x=x;break
    }
    if(dx===14)base.deleted=true
   }
  }
  const o=saved||base
  if(!o.deleted){
   const m=streetModel3(THREE,'cart',{tone:o.tone})
   m.name='First Street hot dogs';m.scale.setScalar(1/76);m.rotation.y=Math.PI-.12
   m.position.set(o.x,surfaceY(o.x,o.z),o.z);scene.add(m)
   const solid={x:o.x,z:o.z,hx:1,hz:.38}
   solids.push(solid);registerEditable(o,solid,[{m}])
   const record=editableObjects.get(o.id)
   P2.streetCart=()=>record.hidden?null:record.o
  }
 }
 for(const o of Object.values(data.world||{}))if(o.layer==='Ground'&&!o.deleted)addGroundPatch(o)
 if(!data.streetPreview)registerRides(data)
 const missionBins=data.streetPreview?[]:registerMissionBins(data)
 const edit=!data.streetPreview&&!data.noWorldEdit?installLiveEdit(data,updateDistrict,updateStreet,missionBins):null
 if(window.labEditBridge){
  const worldSaved=window.playEditSaved
  window.playEditSaved=(ok,id,reason)=>{
   if(pendingFurniture&&id===pendingFurniture.request){pendingFurniture.finish(ok,reason);return}
   if(id===-2){if(!ok)console.warn('Could not save your claw prizes.');return}
   if(id!==-1)return worldSaved?.(ok,id,reason)
   if(!ok)console.warn('Game tools could not be saved on this device.')
  }
 }
 if(!data.streetPreview)refreshMuralSides()
 const readers=addReaders(data)
 window.startPizzaPigeons=startPizzaPigeons
 const meter=document.createElement('div'),meterButton=document.createElement('button'),metrics=document.createElement('div')
 const detail=document.createElement('input'),level=document.createElement('label'),restore=document.createElement('button'),readings=document.createElement('div')
 meter.classList.add('previewTool','stickMeter')
 meter.style='position:fixed;right:var(--ui-side,40px);top:min(202px,30vh);max-height:calc(100% - min(202px,30vh) - var(--ui-bottom,40px));overflow:auto;border-radius:11px;background:#242b26ed;color:#fff9e6;z-index:9800;font:600 13px/1.6 system-ui;font-variant-numeric:tabular-nums'
 meterButton.style='background:none;border:none;padding:7px 12px;color:inherit;font:inherit;cursor:pointer'
 meterButton.textContent='Performance'
 metrics.style='padding:0 12px 10px;width:228px'
 readings.style='white-space:pre-line;margin-bottom:6px'
 readings.textContent='Measuring…'
 detail.type='range';detail.min=20;detail.max=100;detail.step=5;detail.value=settings.modelDetail
 detail.setAttribute('aria-label','Curved model detail')
 detail.style='display:block;width:100%;accent-color:#efd38d;margin:6px 0'
 level.textContent='Model detail '+detail.value+'%'
 if(settings.modelDetail!==100)detailControl.set(settings.modelDetail)
 restore.textContent='Reset'
 restore.style='float:right;border:0;color:#efd38d;background:none;font:inherit;cursor:pointer'
 const audioControls=document.createElement('div')
 audioControls.style='display:flex;gap:18px;margin:4px 0 8px'
 const audioChecks={}
 for(const [key,name] of [['music','Music'],['sfx','SFX']]){
  const label=document.createElement('label'),input=document.createElement('input')
  input.type='checkbox';input.dataset.channel=key
  input.onchange=()=>window.gameSound.setChannel(key,input.checked)
  audioChecks[key]=input
  label.append(input,' '+name);audioControls.append(label)
 }
 function syncAudioChecks(){
  const {music,sfx}=window.gameSound.channels()
  audioChecks.music.checked=music;audioChecks.sfx.checked=sfx
 }
 syncAudioChecks()
 metrics.append(readings,audioControls,restore,level,detail)
 const stickLabel=document.createElement('label'),stickChoice=document.createElement('select')
 stickLabel.textContent='Joystick '
 for(const [value,text] of [['auto','Auto'],['A','A · Outline'],['B','B · Arrows'],['C','C · Smiley']])stickChoice.add(new Option(text,value))
 stickChoice.style='margin:9px 0;padding:5px;border-radius:6px;font:inherit;color:#242b26;background:#fff9e6'
 stickChoice.value=settings.joystick
 shoeStick.choose(stickChoice.value)
 stickChoice.onchange=()=>{shoeStick.choose(stickChoice.value);remember({joystick:stickChoice.value});stickChoice.blur()}
 stickLabel.append(stickChoice);metrics.append(stickLabel)

 meter.append(meterButton,metrics);document.body.append(meter)
 for(const event of ['pointerdown','pointerup','click'])meter.addEventListener(event,e=>e.stopPropagation())
 let lastSample=0,lastFrame=0,peakFrame=0,frames=0,pendingDetail
 window.addEventListener('laces-audio-change',()=>{
  syncAudioChecks()
  lastSample=frames=0
 })
 function applyDetail(){
  clearTimeout(pendingDetail)
  detailControl.set(Number(detail.value))
  lastSample=frames=0
 }
 detail.oninput=()=>{
  level.textContent='Model detail '+detail.value+'%'
  remember({modelDetail:detail.valueAsNumber})
  clearTimeout(pendingDetail);pendingDetail=setTimeout(applyDetail,95)
 }
 detail.onchange=()=>{applyDetail();detail.blur()}
 restore.onclick=()=>{detail.value=100;detail.oninput();applyDetail();restore.blur()}
 function toggleMeter(open){
  meter.hidden=metrics.hidden=!open;meterButton.setAttribute('aria-expanded',String(open))
  meterButton.textContent=open?'Performance  −':'Performance'
  lastSample=frames=0
 }
 toggleMeter(false)
 meterButton.onclick=()=>{toggleMeter(false);more.focus({preventScroll:true})}
 // Keep the actual controls in one dialog. Performance stays live over
 // gameplay after launch so it measures the scene with the dialog closed.
 const more=document.createElement('button'),menu=document.createElement('dialog'),style=document.createElement('style')
 more.id='gameToolsButton';more.className='previewTool'
 more.setAttribute('aria-label','Game tools');more.setAttribute('aria-haspopup','dialog')
 menu.id='gameTools';menu.setAttribute('aria-labelledby','gameToolsTitle')
 more.setAttribute('aria-controls',menu.id);more.setAttribute('aria-expanded','false')
 more.innerHTML='<svg viewBox="0 0 26 10" aria-hidden="true"><g fill="currentColor"><circle cx="4" cy="5" r="2.5"/><circle cx="13" cy="4.7" r="2.7"/><circle cx="22" cy="5" r="2.5"/></g></svg>'
 menu.innerHTML=`<header><h2 id="gameToolsTitle">Game tools</h2><button type="button" class="close" aria-label="Close game tools">${document.getElementById('mapClose').innerHTML}</button></header>
 <h3>Quick actions</h3>
 <div class="launchers"><button class="go">Performance</button></div>`
 const close=menu.querySelector('.close'),launch=menu.querySelector('.launchers'),performanceButton=launch.firstElementChild
 style.textContent=`
 .previewDock :is(#gameToolsButton,#tasksBtn,.devicePreview){position:static;display:grid;place-items:center;width:44px;height:auto;border:0;border-radius:9px;background:#242b26;color:white;cursor:pointer;padding:0;touch-action:manipulation;opacity:1;font:bold 16px Nunito,system-ui,sans-serif}
 #gameToolsButton svg{display:block;width:24px}
 .previewDock .devicePreview[aria-pressed=true]{background:#ffd553;color:#242b26}
 .previewDock button:active{transform:scale(.93)}
 #gameTools{position:fixed;inset:0;margin:auto;max-width:92vw;overscroll-behavior:contain;color:#1a1a1a;font-variant-numeric:tabular-nums}
 #gameTools::backdrop{background:rgba(30,25,18,.16)}
 #gameTools button{color:inherit;appearance:none;-webkit-appearance:none;touch-action:manipulation}
 #gameTools header{min-height:32px;display:flex;align-items:center}
 #gameTools h2{margin:0}
 #gameTools .close{display:grid;place-items:center;padding:0;line-height:1}
 #gameTools .close::after{content:"";position:absolute;inset:-7px}
 #gameTools .launchers{display:flex;gap:8px;flex-wrap:wrap;padding:8px 0 2px}
 #gameTools button.go{min-height:34px}
 #gameTools button:hover{filter:brightness(.95)}
 #gameTools :focus-visible{outline:2px solid #27634e;outline-offset:3px}
 @media(max-width:480px){#gameTools{padding-inline:16px}}
 @media(max-height:390px){#gameTools{max-height:96vh;padding-block:10px}#gameTools .close{top:10px}#gameTools h3{margin-top:6px}}
 `
 if(edit){edit.classList.add('go');launch.prepend(edit);edit.addEventListener('click',()=>menu.close(),true)}
 tasksBtn.textContent='T';tasksBtn.title='Tasks';tasksBtn.setAttribute('aria-label','Tasks')
 tasksBtn.setAttribute('aria-controls','tasksPanel')
 dock.append(more,tasksBtn);document.body.append(style,menu)
 // A small live meter so the player can keep walking while comparing speeds.
 const walkButton=document.createElement('button'),paceMeter=document.createElement('div')
 walkButton.className='go';walkButton.textContent='Walk speed'
 paceMeter.id='walkMeter';paceMeter.hidden=true
 walkButton.setAttribute('aria-controls',paceMeter.id)
 walkButton.setAttribute('aria-expanded','false')
 paceMeter.innerHTML=`<label for="walkSpeed">Walk</label><output for="walkSpeed"></output>
  <button type="button" aria-label="Close walk speed">${document.getElementById('mapClose').innerHTML}</button>
  <input id="walkSpeed" type="range" min="75" max="200" step="5" aria-label="Walking speed">
  <button type="button" title="Original speed">100%</button><button type="button" title="Default speed">${DEFAULT_WALK_PERCENT}%</button>`
 style.textContent+=`
 #walkMeter:not([hidden]){display:grid;grid-template-columns:1fr auto auto;align-items:center;gap:2px 9px;position:fixed;box-sizing:border-box;top:var(--ui-top);left:27%;transform:translateX(-50%);width:clamp(174px,24vw,260px);padding:6px 12px 9px;border-radius:14px;z-index:9999;background:#242b26ed;color:#fff9e6;font:700 14px Nunito,system-ui;font-variant-numeric:tabular-nums}
 @media(max-width:1023px){#walkMeter:not([hidden]){left:var(--ui-side);transform:none;top:calc(var(--ui-top) + var(--watch-width) * 1.25 + 6px)}}
 @media(max-width:490px){#walkMeter:not([hidden]){top:calc(var(--task-top) + 54px);left:50%;transform:translateX(-50%)}}
 #walkMeter output{color:#ffcf3f}
 #walkMeter input{grid-column:1/-1;grid-row:2;min-width:0;width:100%;margin:0;height:32px;accent-color:#ffcf3f;touch-action:none}
 #walkMeter button{font:inherit;border:0;border-radius:8px;padding:4px 8px;background:#ffffff20;color:inherit;cursor:pointer}
 #walkMeter button:first-of-type{width:32px;height:32px}
 #walkMeter button:last-child{grid-column:2/4}
 `
 const walkSlider=paceMeter.querySelector('input'),walkValue=paceMeter.querySelector('output')
 const [hideWalk,baseWalk,defaultWalk]=paceMeter.querySelectorAll('button')
 function setWalk(value){
  walkSlider.value=value;walkPercent=walkSlider.valueAsNumber
  walkValue.value=walkPercent+'%'
  walkSlider.setAttribute('aria-valuetext',walkPercent+' percent')
 }
 function saveWalk(value){setWalk(value);remember({walkPercent})}
 setWalk(settings.walkPercent)
 walkSlider.oninput=walkSlider.onchange=()=>saveWalk(walkSlider.value)
 walkSlider.onpointerup=()=>walkSlider.blur()
 walkSlider.onkeydown=e=>{if(e.key.startsWith('Arrow'))e.stopPropagation()}
 paceMeter.onkeydown=e=>{
  if(e.key==='Escape')showWalk(false)
  if(e.key===' '||e.key==='Enter')e.stopPropagation()
 }
 baseWalk.onclick=()=>saveWalk(100)
 defaultWalk.onclick=()=>saveWalk(DEFAULT_WALK_PERCENT)
 function showWalk(on){
  paceMeter.hidden=!on;walkButton.setAttribute('aria-expanded',String(on))
  walkButton.textContent=on?'Hide walk speed':'Walk speed'
 }
 walkButton.onclick=()=>{menu.close();showWalk(paceMeter.hidden)}
 hideWalk.onclick=()=>showWalk(false)
 for(const name of ['pointerdown','pointerup','click','touchstart','touchend'])paceMeter.addEventListener(name,e=>e.stopPropagation())
 launch.append(walkButton);document.body.append(paceMeter)
 style.textContent+=`
 .liveTuning:not([hidden]){display:block;position:fixed;z-index:9800;top:min(202px,30vh);right:var(--ui-side,40px);box-sizing:border-box;width:min(264px,var(--ui-width,90vw));max-height:calc(100% - min(202px,30vh) - var(--ui-bottom,40px));overflow:auto;overscroll-behavior:contain;padding:10px 15px 14px;border-radius:15px;background:#242b26f5;color:#fff9e6;font:700 14px/1.25 Nunito,system-ui,sans-serif;font-variant-numeric:tabular-nums}
 .liveTuning header,.liveTuning footer,.liveTuning label{display:flex;align-items:center;gap:8px}
 .liveTuning header{border-bottom:1px solid #fff9e635;padding-bottom:6px;margin-bottom:10px}
 .liveTuning h2{font:900 17px/1.1 Nunito,system-ui,sans-serif;color:inherit;margin:0 auto 0 0}
 .liveTuning button{font:inherit;font-size:13px;padding:6px 8px;border:0;border-radius:8px;background:#ffffff20;color:inherit;cursor:pointer;touch-action:manipulation}
 .liveTuning button:hover{background:#ffffff35}
 .liveTuning button.closeTuning{width:32px;height:32px;flex:none}
 .liveTuning footer{margin-top:5px}
 .liveTuning footer button{flex:1;padding:8px 2px}
 .liveTuning output{color:#ffcf3f;margin-left:auto}
 .liveTuning input{display:block;width:100%;height:29px;accent-color:#ffcf3f;margin:0 0 3px;cursor:pointer;touch-action:none}
 .liveTuning :focus-visible{outline:2px solid #ffcf3f;outline-offset:2px}
 #castInkSettings{width:min(286px,var(--ui-width,90vw))}
 #castInkSettings .compareInk{width:100%;margin-bottom:9px}
 #castInkSettings .compareInk[aria-pressed=true]{color:#242b26;background:#ffcf3f}
 #castInkSettings .compareInk[aria-pressed=false]+.tuningRows{opacity:.55}
 body.opening:has(#storyIris[hidden]) #castInkSettings:not([hidden]){display:block!important;top:var(--ui-top,40px);right:var(--ui-side,40px)}
 @media(max-height:560px){
  .liveTuning:not([hidden]){top:var(--ui-top,40px);right:calc(var(--ui-side,40px) + var(--watch-width,96px) + 10px);max-height:var(--ui-height,calc(100vh - 80px));padding:8px 12px;width:240px;font-size:13px}
  .liveTuning header{margin-bottom:5px;padding-bottom:4px}
  .liveTuning input{height:25px;margin:0}
  .liveTuning footer button{padding:6px 0}
 }
 @media(max-width:690px){.liveTuning:not([hidden]){right:var(--ui-side,40px)}}
 `
 // These panels stay beside the game so the same pose can be judged in
 // motion. Only one occupies the space below the watch at a time.
 let activePanel,deviceShoeScale
 function tuningPanel(id,title,controls,update,extraDefaults={}){
  const button=document.createElement('button'),panel=document.createElement('section')
  button.className='go';panel.id=id;panel.className='liveTuning previewTool'
  panel.setAttribute('aria-labelledby',id+'Title')
  button.setAttribute('aria-controls',id)
  panel.innerHTML=`<header><h2 id="${id}Title">${title}</h2>
   <button type="button" class="reset">Reset</button>
   <button type="button" class="closeTuning" aria-label="Close ${title.toLowerCase()}">${document.getElementById('mapClose').innerHTML}</button></header>
   <div class="tuningRows"></div>`
  const rows=panel.querySelector('.tuningRows'),fields=new Map(),defaults={...extraDefaults}
  for(const [key,{label:caption,min,max,step,initial,unit}] of Object.entries(controls)){
   const input=document.createElement('input'),label=document.createElement('label'),out=document.createElement('output')
   input.id=key==='shoeStance.v2'?'shoeStance':'tune-'+key
   input.type='range';input.min=min;input.max=max;input.step=step
   label.htmlFor=input.id;out.setAttribute('for',input.id)
   input.setAttribute('aria-label',caption)
   label.append(caption,out);rows.append(label,input)
   defaults[key]=initial
   fields.set(key,value=>{
    input.value=value
    out.value=key==='worldShadow'&&value===0?'Off':value+unit
    input.setAttribute('aria-valuetext',out.value)
   })
   input.oninput=input.onchange=()=>apply({...extraDefaults,[key]:input.valueAsNumber})
   input.onpointerup=()=>input.blur()
  }
  function apply(changes){
   // Device previews and native playtests must never save their shoe size
   // into the desktop game tools when another setting is adjusted.
   if(deviceShoeScale!=null&&changes?.shoeScalePercent!=null){
    const {shoeScalePercent,...rest}=changes
    deviceShoeScale=shoeScalePercent
    changes=rest
   }
   if(changes)remember(changes)
   for(const [key,refresh] of fields)refresh(key==='shoeScalePercent'?deviceShoeScale??settings[key]:settings[key])
   update()
  }
  function show(on){
   if(on){
    activePanel?.(false);toggleMeter(false)
    activePanel=show
   }else if(activePanel===show)activePanel=null
   panel.hidden=!on
   button.textContent=on?'Hide '+title.toLowerCase():title
   button.setAttribute('aria-expanded',String(on))
  }
  function hide(){show(false);more.focus({preventScroll:true})}
  button.onclick=()=>{menu.close();show(panel.hidden)}
  panel.querySelector('.closeTuning').onclick=hide
  panel.querySelector('.reset').onclick=()=>apply(defaults)
  panel.onkeydown=e=>{
   if(e.key==='Escape'){hide();e.stopPropagation()}
   if(e.key===' '||e.key==='Enter'||(e.target.type==='range'&&e.key.startsWith('Arrow')))e.stopPropagation()
  }
  for(const name of ['pointerdown','pointerup','click','touchstart','touchend'])panel.addEventListener(name,e=>e.stopPropagation())
  launch.append(button);document.body.append(panel)
  apply();show(false)
  return {panel,rows,apply,show,button}
 }
 {
  const colors=document.createElement('div')
  colors.className='inkColors'
  colors.setAttribute('role','group')
  colors.setAttribute('aria-label','Outline color')
  colors.innerHTML='<button type="button" data-ink="material">Material</button><button type="button" data-ink="dark">Dark</button>'
  const tools=tuningPanel('environmentInk','Environment Ink',bodegaControls,()=>{
   for(const button of colors.children)button.setAttribute('aria-pressed',String(button.dataset.ink===settings.bodegaColor))
   updateBodegaInk(settings)
  })
  const name=document.createElement('div')
  name.className='inkScope';name.textContent='Neighborhood · Outline color'
  tools.rows.before(name,colors)
  for(const button of colors.children)button.onclick=()=>tools.apply({bodegaColor:button.dataset.ink})
  // extraDefaults on tuningPanel would switch color on every slider move.
  tools.panel.querySelector('.reset').onclick=()=>tools.apply({bodegaColor:'material',bodegaOpacity:65,bodegaWeight:100})
  style.textContent+=`
   #environmentInk{width:min(280px,var(--ui-width,90vw))}
   #environmentInk .inkScope{margin-bottom:5px}
   #environmentInk .inkColors{display:flex;gap:6px;margin-bottom:8px}
   #environmentInk .inkColors button{flex:1}
   #environmentInk .inkColors [aria-pressed=true]{color:#242b26;background:#ffcf3f}
   @media(max-height:560px){
    #environmentInk{width:min(248px,var(--ui-width,90vw));font-size:13px}
    #environmentInk h2{font-size:15px}
    #environmentInk .inkColors{margin-bottom:4px}
   }
  `
 }
 tuningPanel('worldShadowSettings','World shadow',shadowControls,()=>{
  globalThis.worldShadows?.set(settings.worldShadow)
 })
 const shoeTools=tuningPanel('shoeSettings','Shoe settings',shoeControls,()=>{
  globalThis.shoeStanceScale=settings['shoeStance.v2']/100
  globalThis.shoeScalePercent=deviceShoeScale??settings.shoeScalePercent
  globalThis.shoeForwardAngle=settings.shoeForwardAngle
  globalThis.shoeToeOut=settings.shoeToeOut
  globalThis.shoeLineWeight=settings.shoeLineWeight
 })
 const presets=document.createElement('footer')
 presets.innerHTML='<button type="button">Original stance</button><button type="button">Straight ahead</button>'
 presets.firstElementChild.onclick=()=>shoeTools.apply({'shoeStance.v2':100})
 presets.lastElementChild.onclick=()=>shoeTools.apply({shoeForwardAngle:0,shoeToeOut:0})
 shoeTools.panel.append(presets)
 const compareInk=document.createElement('button')
 compareInk.className='compareInk'
 compareInk.setAttribute('aria-label','Scale character outlines with distance')
 const castTools=tuningPanel('castInkSettings','Character outlines',castControls,()=>{
  const on=settings.scaleCastInk
  globalThis.scaleCastInk=on
  globalThis.castInkFar=settings.castInkFar
  globalThis.castInkMid=settings.castInkMid
  globalThis.castInkNear=settings.castInkNear
  compareInk.setAttribute('aria-pressed',String(on))
  compareInk.textContent=on?'Scale with distance · On':'Scale with distance · Off'
 },{scaleCastInk:true})
 castTools.rows.before(compareInk)
 compareInk.onclick=()=>castTools.apply({scaleCastInk:!settings.scaleCastInk})
 castTools.button.setAttribute('aria-keyshortcuts','O')
 // The normal tools dock is hidden during the opening wire shot.
 addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.key.toLowerCase()!=='o'||menu.open||window.labEditing||
     e.target.closest?.('input,textarea,select,[contenteditable]')||!window.openingCast?.inGame())return
  castTools.show(castTools.panel.hidden)
 })
 let previousDevice='iphone',currentDevice='desktop'
 const devices=[
  ['iphone','iPhone landscape (844 × 390)','<rect x="1" y="5" width="24" height="12" rx="3"/><path d="M4 10v2"/>'],
  ['ipad','iPad landscape (1024 × 768)','<rect x="1" y="2" width="24" height="18" rx="3"/><path d="M11 17h4"/>'],
  ['desktop','Full window','<path d="M2 9V2h7m8 0h7v7m0 4v7h-7m-8 0H2v-7" stroke-linejoin="round"/>']
 ]
 const deviceButtons=devices.map(([id,label,art])=>{
  const button=document.createElement('button')
  button.type='button';button.className='previewTool devicePreview'
  button.title=label;button.setAttribute('aria-label',label);button.setAttribute('aria-pressed',String(id===currentDevice))
  button.innerHTML='<svg width="26" height="22" viewBox="0 0 26 22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">'+art+'</svg>'
  button.onclick=()=>{
   const selected=currentDevice!==id?id:id==='desktop'?previousDevice:'desktop'
   if(selected!=='desktop')previousDevice=selected
   currentDevice=selected
   switchDevice?.(selected)
   window.webkit.messageHandlers.studio.postMessage({previewDevice:selected})
   deviceButtons.forEach((item,i)=>item.setAttribute('aria-pressed',String(devices[i][0]===selected)))
   button.blur()
  }
  return button
 })
 dock.append(...deviceButtons)
 more.onclick=()=>{
  shoeStick.digital.clear();shoeStick.release();jumpSources.clear()
  dragging=false;tiltKey=0
  for(const k of Object.keys(inp))inp[k]=false
  performanceButton.textContent=metrics.hidden?'Performance':'Hide performance'
  menu.showModal();more.setAttribute('aria-expanded','true')
 }
 close.onclick=()=>menu.close()
 menu.onclose=()=>{more.setAttribute('aria-expanded','false');if(!window.labEditing)more.focus({preventScroll:true})}
 menu.onclick=e=>{
  if(e.target!==menu)return
  const b=menu.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)menu.close()
 }
 for(const type of ['keydown','keyup','pointerdown','pointerup','click'])menu.addEventListener(type,e=>e.stopPropagation())
 const playtest=document.createElement('button')
 playtest.type='button';playtest.className='go';playtest.textContent='Playtest'
 playtest.onclick=()=>{menu.close();activePanel?.(false);window.openPlaytestDashboard?.()}
 launch.append(playtest)
 const switchDevice=window.installPlaytestDebug?.({
  menu,launch,shoeTools,profiles:data.deviceSettings,version:'__APP_VERSION__',
  setDeviceShoes(value){deviceShoeScale=value;shoeTools.apply()}
 })
 performanceButton.onclick=()=>{menu.close();activePanel?.(false);toggleMeter(metrics.hidden)}

 const countLabel=n=>Math.round(n).toLocaleString('en-US')
 window.labStats=info=>{
  const removed=detailControl.saved
  detailControl.reset()
  if(metrics.hidden)return
  const time=performance.now(),elapsed=time-lastSample
  if(!lastSample||elapsed>1500){lastSample=lastFrame=time;peakFrame=frames=0;return}
  peakFrame=Math.max(peakFrame,time-lastFrame);lastFrame=time
  frames++
  if(elapsed<450)return
  const total=info.triangles+removed
  readings.textContent=Math.round(frames*1000/elapsed)+' FPS   ·   '+(elapsed/frames).toFixed(1)+' ms/frame\n'+
    window.gameSound.status()+'\n'+
    'Slowest frame '+peakFrame.toFixed(1)+' ms\n'+
    (INTERIOR.on?'Interior\n':'District objects\n'+countLabel(districtStats.close)+' near · '+countLabel(districtStats.active-districtStats.close)+' surrounding\n'+
      countLabel(districtStats.dormant)+' unloaded of '+countLabel(districtStats.objects)+'\n'+
      countLabel(districtStats.visible)+' visible · '+districtStats.uploads+' batch updates\n')+
    countLabel(info.triangles)+' triangles   ·   '+countLabel(info.calls)+' calls\n'+
    countLabel(removed)+' removed ('+(total?100*removed/total:0).toFixed(1)+'%)'
  peakFrame=frames=0;lastSample=time
 }
 const lookup=id=>actors.find(a=>a.id===id)
 window.labWatchSteps=add=>{
  for(const a of actors){
   if(a.stage!==1&&a.stage!==2)continue
   const name=lookup(a.target)?.name
   if(!name)continue
   const deliver='Talk to '+name
   add(a.name,a.stage===1?deliver:'Return to '+a.name,a.stage===1?[]:[deliver],undefined,()=>{const to=a.stage===1?lookup(a.target):a;return to&&[to.x,to.z]})
  }
 }
 let stars=0
 const showProgress=()=>{
  info.hidden=!actors.some(a=>a.target)||state==='title'
  const a=actors.find(a=>a.stage===1||a.stage===2)
  info.textContent='★ '+stars+(a?'   ·   Talk to '+(a.stage===1?lookup(a.target):a).name:'   ·   '+actors.filter(a=>a.stage===3).length+' / '+actors.filter(a=>a.target).length+' deliveries')
 }
 window.labLine=id=>{
  const a=lookup(id);if(!a)return neighbors?.line(id)||''
  const giver=actors.find(b=>b.target===id&&b.stage===1)
  if(giver){giver.stage=2;showProgress();return giver.reply||'Thanks!'}
  if(a.stage===2){a.stage=3;stars+=a.reward;showProgress();return a.thanks||'Thank you!'}
  if(a.target&&a.stage!==3){a.stage=1;showProgress();return (a.ask||'Deliver a message')+'  → '+lookup(a.target).name}
  const lines=(a.lines||'').split('\n').filter(Boolean)
  return lines[a.index++%lines.length]||'Hello!'
 }
 window.labReset=()=>{stars=0;actors.forEach(a=>{a.stage=0;a.index=0;a.live?.reset();a.markerTime=null});showProgress()}
 for(const a of actors){
  const group=new THREE.Group()
  group.position.set(a.x,surfaceY(a.x,a.z)+.012,a.z)
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,alphaTest:.06}))
  // An untextured SpriteMaterial renders as an opaque white square. Keep the
  // last decoded frame during changes and compile with a map on first draw.
  sprite.material.visible=false
  if(a.part&&!a.drawings&&data.liveRigs?.[a.part])a.live=liveActor(a.part,data.liveRigs[a.part])
  sprite.center.set(.5,a.part?79/480:32/420)
  // Mountain's live drawing occupies 257 units of the 480-unit sheet.
  // Keep his fallback at the placed model height, including Hop → Talk.
  const mountainSheet=a.live&&a.part==='Mountain · Ink'&&!a.originalRig&&!data.lineup?.round
  sprite.scale.setScalar(a.height*(a.legacyCast?1.65*480/420:mountainSheet?480/257:a.part?1.35:1.65))
  group.add(sprite);scene.add(group);trackCharacter(sprite)
  a.sprite=sprite;a.cache=new Map()
  const heading=(a.dir??0)*Math.PI/4
  a.hx=Math.sin(heading);a.hz=Math.cos(heading)
  if(placed3&&!data.lineup?.round){
   const resident=a.resident??a.motion?.resident
   const role=a.part?(roles3[a.part]??window.openingCast.roles[a.part]):
    Number.isInteger(resident)?(resident===5?'ghost':'r'+resident):
    ['mountain','ghost','capbird','ballmouse','r21','curly'][a.who]
   if(role){
    Object.assign(sprite.userData,{neighborRole:role,hx:a.hx,hz:a.hz,act:a.act,phase:0,actorHeight:a.height})
    if(role==='ballmouse')sprite.userData.dribble=true
    placed3.push(sprite)
   }
  }
  if(a.part){
   // Prefer an exact view, then its mirror, then the closest available art.
   const available=a.live?.available??Object.keys(a.drawings).map(Number)
   a.views=Array.from({length:8},(_,dir)=>{
    let best=Infinity,choice
    for(const id of available)for(const flip of [false,true]){
     const delta=Math.abs(dir-(flip?(8-id)%8:id))
     const score=Math.min(delta,8-delta)*2+Number(flip)
     if(score<best){best=score;choice={id,flip}}
    }
    return choice
   })
  }
  talkers.push({key:a.id,obj:group,off:(a.castHeight??(sprite.userData.neighborRole==='artist'?a.height*1.35*1.4*213.25/480:a.height))+.15})
  if(a.target)MISSION_GIVERS[a.id]=()=>a.stage!==3
 }
 let fx
 if(data.rain&&data.mode!=='wire'){
  const geo=new THREE.BufferGeometry(),pos=new Float32Array(data.rain*6*6)
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3))
  fx=new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:0x556a79,transparent:true,opacity:.62}));fx.frustumCulled=false;scene.add(fx)
 }
 function showFrame(sprite,texture){
  const mat=sprite.material,first=!mat.map
  mat.map=texture
  if(first)mat.needsUpdate=true
  mat.visible=true
 }
 let elapsed=0
 window.labTick=dt=>{
  window.updateEditButton?.()
  neighbors?.update()
  if(!INTERIOR.on)approachCanvases?.()

  updateStreet(elapsed);updateDistrict();updateSoda(dt,elapsed);updateHarbor(dt,elapsed);updatePool(dt,elapsed);globalThis.catieQuest?.tick()
  elapsed+=dt
  for(const pose of perches)pose(elapsed)
  for(const {sparkle,x,z} of fountainGlints){
   sparkle.visible=!INTERIOR.on&&Math.hypot(P.x-x,P.z-z)<25
   if(sparkle.visible)sparkle.position.set(...fountainJet((elapsed*1.6+Math.abs(x))%1))
  }
  for(const a of actors){
   const sprite=a.sprite
   if(sprite.userData.neighborRole){
    const u=sprite.userData
    u.act=talk===a.id?'Talk':data.lineup?.act??a.act
    // Use the same view and final motion overrides as the saved 2D rig.
    // Integrate the new rate on turns without changing the planted foot.
    const dir=actorView(u,a.hx,a.hz,cam.position.x-a.x,cam.position.z-a.z)
    const bundle=data.liveRigs?.[a.part]
    u.castMotion=bundle?.byView?.[u.act]?.[dir]??bundle?.settings?.[u.act]??a.motion
    const floating=u.neighborRole==='r62'&&u.act==='Float'
    if(u.act==='Walk'||u.act==='Run'||floating||u.act==='Hop'||
       (u.neighborRole==='ghost'&&u.act!=='Rest')||/^(Bicycle|Skateboard|Scooter)$/.test(u.act)){
     const duration=bundle?.durations?.[u.act]||clips[u.act]||1
     u.phase=(u.phase+dt*(u.castMotion?.speed??100)/100/duration)%1
    }
   }
   const distanceToCamera=Math.hypot(cam.position.x-a.x,cam.position.z-a.z)
   const distanceToPlayer=Math.hypot(P.x-a.x,P.z-a.z)
   // Authored residents keep quest progress and clocks outside the active
   // area. Warm their first pose before fading in, even behind the camera.
   const range=window.labEditing?0:Math.min(distanceToCamera,distanceToPlayer)
   sprite.material.opacity=1-THREE.MathUtils.smoothstep(range,68,96)
   sprite.visible=range<96
   if(!a.part&&residentRides.has(sprite))residentRides.get(sprite).visible=sprite.visible&&sprite.material.visible
   if(range>=104){
    if(a.texture){
     a.texture.dispose();a.texture=null;a.ctx=null;a.live.reset()
     sprite.material.visible=false;sprite.material.map=null
    }
    if(a.cache.size){
     for(const tex of a.cache.values())tex.dispose()
     a.cache.clear();a.cachedPixels=0
     sprite.material.visible=false;sprite.material.map=null
     sprite.userData.frame=null
    }
    a.markerTime=null
    continue
   }
   // A wide review row can span several camera sectors. Respect the
   // requested drawing for everyone until the reviewer frees the camera.
   const dir=(data.lineup?.round?data.lineup.dir:null)??actorView(sprite.userData,a.hx,a.hz,cam.position.x-a.x,cam.position.z-a.z)
   const view=a.views?.[dir]
   // Keep the original actor for interaction, map editing and recovery,
   // but stop rasterizing a second animated performance behind its model.
   const u=sprite.userData
   if(u.neighborRole&&window.openingCast?.inGame()){
    if(/^(Bicycle|Skateboard|Scooter)$/.test(u.act))
     poseResidentRide(sprite,u.act,a.who??a.motion?.who,a.resident??a.motion?.resident??0,a.hx,a.hz,u.phase,480)
    if(u.presented3&&sprite.material.map){
     u.presented3=false
     continue
    }
   }
   if(a.live){
    const selected=data.lineup?.act??a.act
    const wanted=talk===a.id?'Talk':data.lineup?.round&&selected==='Float'&&!a.canFloat?'Idle':selected
    // Keep distant drawing budgets and pass real elapsed time into the solver.
    if(!window.labEditing&&!window.studySync){
     const rate=range>50?3:range>26?8:12
     const sample=Math.floor(elapsed*rate+1e-7)
     if(a.texture&&a.lastSample===sample&&a.sampleRate===rate&&a.sampleView===view&&a.sampleAction===wanted)continue
     a.lastSample=sample;a.sampleRate=rate;a.sampleView=view;a.sampleAction=wanted
    }
    drawLiveActor(a,view,wanted,elapsed,liveImages,!INTERIOR.on&&distanceToPlayer<8)
    showFrame(sprite,a.texture)
    continue
   }
   const frames=view&&a.drawings[view.id]
   const m=a.motion,n=frames?frames.length:Math.round(clips[a.act]*m.fps)
   const poseTime=window.labEditing||window.studySync?elapsed:Math.floor(elapsed*12+1e-7)/12
   const i=Math.floor(poseTime*(frames?(m?.frameRate??8)*(m?.speed??100)/100:m.fps*m.speed/100))%(frames?n:n*window.labRig.orbitCycles(m))
   // Layered Stand, Hop and Float frames have no native clip duration.
   const markerTime=(i%n)/n*Math.round((clips[a.act]??1)*24)
   if(!INTERIOR.on&&distanceToPlayer<8&&a.markerTime!==null&&a.markerTime!==markerTime)
    gameSound.markers(a.act,a.markerTime??(markerTime===0?-1:markerTime),markerTime)
   a.markerTime=markerTime
   if(range>26){
    const sample=Math.floor(elapsed*(range>50?3:8))
    if(a.lastSample===sample&&sprite.material.map)continue
    a.lastSample=sample
   }
   // Preserve user-supplied raster frames at native resolution.
   const pixels=frames?0:inkResolution(sprite.userData,sprite.scale.y,distanceToCamera)
   const rolling=!a.part&&['Bicycle','Skateboard','Scooter'].includes(a.act)
   const rideView=rolling?riderView(sprite.userData,cam.position.x-a.x,cam.position.z-a.z,dir):undefined
   if(rolling)poseResidentRide(sprite,a.act,m.who,m.resident??m.who,a.hx,a.hz,i/n,420)
   const key=dir+'/'+i+'/'+pixels+'/'+rideView
   if(sprite.userData.frame===key)continue
   sprite.userData.frame=key
   let tex=a.cache.get(key)
   if(tex){a.cache.delete(key);a.cache.set(key,tex)}
   else{
    const src=frames?frames[i]:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(rig({...m,dir,rideView,worldRide:rolling,rideStyle:(m.resident??m.who)%3},i/n).art,'-210 -388 420 420',pixels,pixels))
    const img=new Image()
    tex=new THREE.Texture(img)
    tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false
    if(view?.flip){tex.repeat.x=-1;tex.offset.x=1}
    img.onload=()=>{
     tex.needsUpdate=true
     if(sprite.userData.frame===key&&a.cache.get(key)===tex)showFrame(sprite,tex)
    }
    a.cache.set(key,tex)
    img.onerror=()=>{
     if(a.cache.get(key)!==tex)return
     if(!frames)a.cachedPixels-=tex.inkPixels
     a.cache.delete(key);tex.dispose()
     if(sprite.userData.frame===key)sprite.userData.frame=null
    }
    loadInkTexture(tex,src)
   }
   if(tex.version)showFrame(sprite,tex)
   if(!frames&&!tex.inkPixels){
    tex.inkPixels=pixels*pixels
    a.cachedPixels=(a.cachedPixels||0)+pixels*pixels
   }
   if(a.cache.size>Math.max(48,n*2)||a.cachedPixels>12*1024*1024){
    for(const [id,old] of a.cache){
     if(old===sprite.material.map||old===tex)continue
     if(!frames)a.cachedPixels-=old.inkPixels
     old.dispose();a.cache.delete(id)
     if(a.cache.size<=Math.max(48,n*2)&&!(a.cachedPixels>12*1024*1024))break
    }
   }
  }
  if(fx){
   const attr=fx.geometry.attributes.position
   for(let i=0;i<attr.count;i+=2){
    let x=P.x+((i*79.7)%34)-17,z=P.z+((i*57.37)%34)-17,y=P.y+15-(elapsed*14+i*71.73)%19
    attr.setXYZ(i,x,y,z);attr.setXYZ(i+1,x-.04,y-.32,z)
   }
   attr.needsUpdate=true
  }
 }
 if(data.mode==='wire'){
  begin()
 }else{
  const preview=data.surfaceTest
  // Use the live storefront, including World Editor moves, turns and scale.
  const shop=data.mode==='soda209'&&Array.from(editableObjects.values()).find(r=>
   (r.modelId||r.o.artId)==='soda209'&&!r.hidden&&!r.o.deleted)
  const venue=data.mode==='cinema'||data.mode==='arcade'
  const approach=data.mode==='hardware'?globalThis.leafRake.approach():data.mode==='playground'?globalThis.catieQuest.approach:data.mode==='bodega'?bodegaApproach():venue?window.venueApproach(data.mode):shop&&sodaApproach(shop)
  const start=approach?{x:approach.x,z:approach.z}:preview==='grass'?{x:TREEHOUSE.pit[0]+5,z:TREEHOUSE.pit[1]}:preview&&preview!=='water'?{...START}:data.mode==='water'?{x:PIER.x,z:PIER.z0+5}:data.start
  const subject=readers[data.readerPreview]
  if(subject){
   const {x,z}=subject.col
   data.focus={x,z}
   // Look toward the approaching reader along the sidewalk.
   for(const sign of [1,-1]){
    const dx=subject.alongX?sign*3.4:0,dz=subject.alongX?0:sign*3.4
    if(!blocked(x+dx,z+dz,.32)&&!isRoad(x+dx,z+dz)){
     start.x=x+dx;start.z=z+dz;subject.dir=sign;break
    }
   }
  }
  if(data.focus&&!data.lineup&&!subject&&!data.streetPreview){
   // Search outward, preferring a clear sight line from the street.
   const f=data.focus,free=(x,z)=>!solids.some(c=>hits(x,z,c,.28))
   let found=false
   for(let d=2.2;d<=35&&!found;d+=.55){
    for(const a of [0,Math.PI,Math.PI/2,-Math.PI/2,.785,-.785,2.356,-2.356]){
     const dx=Math.sin(a),dz=Math.cos(a),x=f.x+d*dx,z=f.z+d*dz
     if(x< -185||x>137||z< -125||z>218||!free(x,z)||!free(x-dx,z-dz)||!free(x+dx,z+dz))continue
     start.x=x;start.z=z;found=true;break
    }
   }
  }
  Object.assign(START,start)
  reset();state='play';hide()
  if(data.activity)INTRO.pauseForTest()
  else INTRO.skip()
  P.y=surfaceY(P.x,P.z)+BALL_R
  if(approach){
   P.yaw=approach.yaw
   if(data.mode==='bodega')lookPitch=approach.pitch
  }
  else if(data.mode==='hardware')console.warn('Hardware is missing. Starting at your scene pin.')
  else if(data.mode==='bodega')console.warn('No clear Bodega approach. Starting at your scene pin.')
  else if(venue)console.warn('This entrance is missing from the scene.')
  else if(data.mode==='soda209')console.warn('209 Soda Station is missing from this scene.')
  if(data.mode==='water')P.yaw=Math.PI
  if(preview==='grass')P.yaw=Math.PI/2
  if(preview==='puddle'){
   const q=WEATHER.puddles[0]
   q.x=P.x-Math.sin(P.yaw)*1.2;q.z=P.z-Math.cos(P.yaw)*1.2
   q.m.position.set(q.x,surfaceY(q.x,q.z)+.02,q.z);q.m.visible=true
   WEATHER.previewWet=true
  }
 }
 // The title frame can run before the district exists. Apply the cutaway
 // shaders on the first play frame instead of recompiling during a turn.
 seeT=0
 window.labReset();window.labTick(0)
 const distance=a=>Math.hypot(a.x-P.x,a.z-P.z)
 const first=actors.slice().sort((a,b)=>distance(a)-distance(b))[0]
 if(data.focus)P.yaw=Math.atan2(P.x-data.focus.x,P.z-data.focus.z)
 else if(!data.surfaceTest&&data.mode==='scene'&&first&&distance(first)<12)P.yaw=Math.atan2(P.x-first.x,P.z-first.z)
 // Start at the same rail as the five-air mission, without a score limit.
 if(data.mode==='tricks')RIDE_API.startSkatepark()
 if(data.mode==='treehouse')enterHome()
 if(data.activity)launchActivity(data.activity)
 if(data.streetPreview){lookPitch=-REST_PITCH+.045;return null}
 window.lacesPlaytest?.ready()
 if(!data.lineup)requestAnimationFrame(warmWorldCanvases)
 return lots.map(l=>[l.x-l.w/2,l.z-l.d/2,l.w,l.d])
}
})()
