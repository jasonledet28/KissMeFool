// Compare every Parts draw command with the real Playtest handoff after
// serialization. Optional second argument is a read-only rig snapshot.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8'),res=process.argv[2]
const lab=read('Animation-Lab.html'),parts=read('Character Parts.html')
const game=read(res+'/runtime.js'),editor=read(res+'/editor.js')
require('./check-opening-motion.cjs')(game)
// The preview canvas has a private solver. The game handoff is outside
// that closure, so its template lookup must live at editor scope.
assert(editor.indexOf('function referenceLayers(')>=0&&
 editor.indexOf('function referenceLayers(')<editor.indexOf('function matrixList('),
 'Live reference lookup is unavailable outside the preview canvas')
const first=s=>s.split('<script>')[1].split('</script>')[0]
function section(src,a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i+a.length)
 assert(i>=0&&j>i,a+' to '+b)
 return src.slice(i,j)
}
const Matrix=Function(section(read('Mac/check-ufo-motion.cjs'),'class Matrix{','const part=')+'return Matrix')()
const window={},Path=class{constructor(d){this.d=d}}
const data=process.argv[3]?JSON.parse(read(process.argv[3])):null
const api=Function('DOMMatrix','window','Path2D','data',[
 first(lab),first(parts),read('Mac/ink-library.js'),
 section(parts,'function matrixList(','// Editor-only controls'),
 section(lab,'const rigClips=','let setupPose=')+section(lab,'const saucerClip=','const storeKey='),
 section(lab,'function factory(','\n'),
 section(lab,'const motionId=','\n'),
 section(editor,'const originals=new Map()','function objectItems('),
 section(editor,'function animationTarget(','window.animationTarget='),
 section(editor,'const castStandPixels=',"window.addEventListener('message'"),
 section(editor,'function prepareCastHeights(','function add(name,who,part,location)'),
 section(editor,'let testing=false','// The initial routes'),
 section(game,'function liveActor(','async function loadLiveImages('),
 `window.labRig={actionBlendMs,sameStride,clips,defaults,rig,orbitCycles}
 const library=data||{cast:structuredClone(templates),custom:{}},viewsFor=k=>library.cast[k],motions={}
 // A raw, read-only Parts snapshot goes through receiveCast on launch.
 if(data){upgradeParts(library);fitCastPass(library)}
 separateAccessories(library)
 const revision='Graffiti Kid · Cast revision'
 if(!library.cast[revision])library.cast[revision]=Object.fromEntries(rigViewKeys.map((v,i)=>[v,artistView(i)]))
 let S=library,ls,dirs=rigViewKeys,action
 const layers=()=>ls,asset=k=>rigAsset(S,k),selected=()=>null,$=()=>({value:action}),
 image=(k,s)=>s?asset(k).talk.url:asset(k).url,inkSource=im=>im
 const project={name:'Test',actors:[{id:'m',who:0,act:'Idle',dir:3,lines:'Hello',target:'g'},
   {id:'g',who:1,act:'Idle',dir:1,lines:'Hi'}]}
 let sent
 const send=p=>sent=p,page='Home',labBuild='test',soundStudio={pause(){},async pack(){}},
   street={kits:{}},reviews={},validateWorld=()=>{},note=m=>{if(!m.startsWith('Loading'))throw Error(m)}
 return {project,async launch(...args){sent=null;await playtest(...args);return sent},
 rigBatches,rigActionsFor,clipSeconds,packLiveRig,liveActor,lineupParts,clips,library,motions,castClip,templates,revision,draw(ctx,part,dir,act,time){
  S.name=part;S.view=dirs[dir];action=act
  ls=poseLayers(viewsFor(part)[S.view],act);render(ctx,time)
 }}`
].join('\n'))(Matrix,window,Path,data)
const ids=new Map()
const ctx={
 canvas:{width:480,height:480},resetTransform(){},clearRect(){this.commands=[]},
 setTransform(m){this.m=m},save(){this.saved=this.m},restore(){this.m=this.saved},
 translate(x,y){this.m=this.m.translate(x,y)},scale(x,y){this.m=this.m.scale(x,y)},
 rotate(rad){this.m=this.m.rotate(rad*180/Math.PI)},
 fill(p){assert(!/NaN|undefined|Infinity/.test(p.d),p.d);this.commands.push([p.d,'fill',this.fillStyle,this.m])},
 drawImage(url,...args){assert(ids.has(url),'missing image');this.commands.push([ids.get(url),this.m,...args])},
 stroke(p){assert(!/NaN|undefined|Infinity/.test(p.d),p.d);this.commands.push([p.d,this.lineWidth,this.strokeStyle,this.m])}
}
const actions=['Idle','Walk','Run','Wave','Talk']
let frames=0,changes=0
for(const part of api.lineupParts){
 const original=JSON.stringify(api.library.cast[part])
 const bundle=JSON.parse(JSON.stringify(api.packLiveRig(part)))
 const actor=api.liveActor(part,bundle)
 for(const item of [...Object.values(bundle.stock),...Object.values(bundle.custom)]){
  for(const u of [item.url,item.talk?.url])if(u)ids.set(u,ids.size)
 }
 assert.equal(actor.available.length,8)
 for(const dir of actor.available){
  for(const act of actions){
   actor.reset()
   const count=api.clips[act]*24
   let ground
   for(let i=0;i<count;i++){
    const frame=actor.sample(dir,act,i/24)
    assert(frame?.mats.court,part+' '+act)
    const clearance=frame.mats.court.clearance
    assert.equal(clearance,ground??clearance,'animated the game floor')
    ground=clearance
    if(dir===0&&act==='Run')assert(clearance>=7,'front foot can clip the ground')
    if(dir===2||act==='Idle')assert.equal(clearance,0,'lifted the standing pose')
    actor.draw(ctx,{get:u=>u},frame)
    const gameCommands=ctx.commands
    api.draw(ctx,part,dir,act,i/count)
    assert.deepEqual(gameCommands,ctx.commands,part+' '+act+' '+dir+' frame '+i)
    frames++
   }
   for(const target of actions){
    if(target===act)continue
    actor.reset()
    const start=actor.sample(dir,act,.375)
    const handoff=actor.sample(dir,target,.375)
    const old=new Map(start.ls.map(l=>[l.id,l]))
    for(const l of handoff.ls){
     const ref=old.get(l.id)
     if(!ref||ref.parent!==l.parent)continue
     const a=start.mats.get(ref).translate(ref.x,ref.y),b=handoff.mats.get(l).translate(l.x,l.y)
     assert(Math.hypot(a.e-b.e,a.f-b.f)<.001,part+' '+dir+' '+act+' → '+target+' snapped '+l.id)
    }
    for(const seconds of [.42,.46,.51,.58,.61]){
     const frame=actor.sample(dir,target,seconds)
     if(frame)actor.draw(ctx,{get:u=>u},frame)
     if(seconds===.46){
      const turn=actor.sample(dir,act,seconds)
      actor.draw(ctx,{get:u=>u},turn)
      actor.sample(dir,target,seconds+.001)
     }
    }
    const end=actor.sample(dir,target,.74)
    assert(end&&end.act===target)
    changes++
   }
  }
 }
 assert.equal(JSON.stringify(api.library.cast[part]),original,part+' mutated during playback')
 // Remap only a cloned bundle to ensure automatic hand depth never wins
 // over the user's pose-local layer order during the transition.
 if(part==='Sal · Ink'){
  const palm=bundle.views.front.find(l=>l.id==='hand_right')
  palm.order={...palm.order,Talk:-1}
  const clone=api.liveActor(part,bundle)
  clone.sample(0,'Idle',1.5)
  const middle=clone.sample(0,'Talk',1.51)
  assert(!middle.mats.sequence,'overrode Talk layer order')
  assert.equal(middle.act,'Talk')
 }
}
console.log('Playtest matched Parts on '+frames+' frames. Checked '+changes+' action changes with interruptions.')

// Placed cast members get live playback as well. Compare several phases
// per clip after the JSON handoff, including the two Parts-only actions.
let count=0
for(const part of Object.keys(api.templates)){
 if(part==='Mountain · Ink'||part==='Ghost · Ink')continue // complete cycles below
 if(!api.castClip({part,act:'Run'}))continue
 const bundle=JSON.parse(JSON.stringify(api.packLiveRig(part)))
 const actor=api.liveActor(part,bundle)
 for(const item of [...Object.values(bundle.stock),...Object.values(bundle.custom)]){
  for(const u of [item.url,item.talk?.url])if(u)ids.set(u,ids.size)
 }
 for(const dir of actor.available)for(const act of [...actions,'Float','Hop']){
  actor.reset()
  const n=24*(api.clips[act]||1)
  const speed=(bundle.byView?.[act]?.[dir]??bundle.settings[act]).speed
  for(const i of [0,Math.floor(n*.42),Math.floor(n*.71)]){
   const frame=actor.sample(dir,act,i/24*100/speed)
   assert(frame?.mats.paths,part+' '+act)
   actor.draw(ctx,{get:u=>u},frame)
   const game=ctx.commands
   api.draw(ctx,part,dir,act,i/n)
   assert.deepEqual(game,ctx.commands,part+' '+dir+' '+act+' '+i)
   count++
  }
 }
}
console.log('Additional live cast samples matched Parts on '+count+' frames.')

// Playtest must use the authored hover duration. Rounds can also be
// exercised in full on a read-only local snapshot for release verification.
for(const part of (process.env.LACES_FULL_REVIEW?api.rigBatches.flat():['Alien · Ink'])){
 const bundle=JSON.parse(JSON.stringify(api.packLiveRig(part)))
 const actor=api.liveActor(part,bundle)
 for(const item of [...Object.values(bundle.stock),...Object.values(bundle.custom)]){
  for(const u of [item.url,item.talk?.url])if(u)ids.set(u,ids.size)
 }
 let samples=0
 for(const dir of actor.available)for(const act of api.rigActionsFor(part)){
  actor.reset()
  const still=act==='Rest',duration=api.clipSeconds({part,act})||1
  const clip=bundle.byView?.[act]?.[dir]??bundle.settings[act]
  const n=still?1:Math.round(duration*clip.fps)
  for(let i=0;i<n;i++){
   const seconds=still?0:i*duration/n*100/clip.speed
   const frame=actor.sample(dir,act,seconds)
   assert(frame,part+' '+act+' missing frame '+i)
   assert.equal(frame.u,still?null:i/n,part+' '+act+' clock mismatch')
   actor.draw(ctx,{get:u=>u},frame)
   const game=ctx.commands
   api.draw(ctx,part,dir,act,frame.u)
   assert.deepEqual(game,ctx.commands,part+' '+dir+' '+act+' frame '+i)
   samples++
  }
 }
 console.log(part+' matched Playtest on '+samples+' frames.')
}

// A turn after a long run must change the rate from that moment, without
// moving either foot to a different step. Test the serialized settings too.
{
 const kid=JSON.parse(JSON.stringify(api.packLiveRig(api.revision)))
 const broccoli=api.packLiveRig('Broccoli · Ink')
 const original=api.packLiveRig('Graffiti Kid · Ink')
 assert.deepEqual(original.byView,{})
 assert.equal(Object.keys(broccoli.byView.Run).length,8)
 assert.equal(Object.keys(kid.byView.Run).length,6)
 assert.equal(Object.keys(kid.byView.Walk).length,3)
 assert.equal(kid.byView.Run[0],undefined)
 assert.equal(kid.byView.Run[2].speed,57)
 assert.equal(kid.byView.Run[2].bounce,78)
 assert.equal(kid.byView.Run[2].tilt,145)
 assert.equal(broccoli.byView.Run[6].bounce,50)
 assert.equal(broccoli.byView.Run[6].tilt,broccoli.settings.Run.tilt)
 // The approved flock has both all-view and pose-specific clips.
 const owl=api.packLiveRig('Owl · Ink'),toucan=api.packLiveRig('Toucan · Ink')
 for(let dir=0;dir<8;dir++){
  const run=owl.byView.Run[dir]
  assert.deepEqual([run.speed,run.bounce,run.tilt],[108,83,104])
  assert.equal(toucan.byView.Talk[dir].tilt,0)
 }
 const split=api.packLiveRig('Broccoli Top · Ink').byView.Run
 assert.equal(split[0].speed,87)
 assert.equal(split[7].tilt,34)
 assert.equal(split[6],undefined)
 const actor=api.liveActor(api.revision,kid)
 const t=32.125,n=api.clips.Run*24
 const phase=t*.57/api.clips.Run%1
 const snapped=u=>Math.floor((u%1)*n+1e-6)/n
 assert.equal(actor.sample(2,'Run',t).u,snapped(phase))
 assert.equal(actor.sample(0,'Run',t).u,snapped(phase))
 assert.equal(actor.sample(0,'Run',t+.2).u,snapped(phase+.2/api.clips.Run))
 const next=actor.sample(2,'Walk',t+.2)
 assert.equal(next.u,Math.floor((phase+.2/api.clips.Run)%1*24+1e-6)/24)
}
// Registered original performances and saucer flight keep their own clocks.
// An interruption must pick up the visible anchors and keep the two knees
// registered to the hips and shoes all the way through a second change.
let carried=0
for(const part of ['Mountain · Ink','Ghost · Ink','Alien · Ink']){
 const bundle=api.packLiveRig(part),live=api.liveActor(part,bundle)
 const images={get:u=>u},before=JSON.stringify(bundle.views)
 for(const item of [...Object.values(bundle.stock),...Object.values(bundle.custom)]){
  for(const u of [item.url,item.talk?.url])if(u)ids.set(u,ids.size)
 }
 const sequence=part==='Alien · Ink'?[...actions,'Hop']:actions
 for(const dir of live.available)for(const a of sequence)for(const b of sequence){
  if(a===b)continue
  const label=part+' '+dir+' '+a+' → '+b
  const at=(f,l)=>f.mats.get(l).translate(l.x,l.y)
  function check(f,old){
   assert(f,label)
   live.draw(ctx,images,f)
   for(const l of f.ls){
    const point=at(f,l)
    assert(['a','b','c','d','e','f'].every(k=>Number.isFinite(point[k])),label+' '+l.id)
    if(old){
     const prior=old.ls.find(p=>p.id===l.id)
     if(!prior||prior.parent!==l.parent||l.hide||prior.hide)continue
     const p=at(old,prior)
     assert(Math.hypot(point.e-p.e,point.f-p.f)<.001,label+' lost '+l.id)
    }
    const line=f.mats.legs?.get(l)
    if(!line)continue
    const shoe=at(f,f.ls.find(s=>s.id===l.id.replace('leg_','shoe_')))
    const [x,y,,,u,v]=line.match(/-?[\d.]+(?:e[+-]?\d+)?/gi).map(Number)
    assert(Math.hypot(x-point.e,y-point.f,u-shoe.e,v-shoe.f)<.001,label+' drifting knee')
   }
   carried++
   return f
  }
  live.reset()
  const start=live.sample(dir,a,.375)
  check(live.sample(dir,b,.375),start)
  const mid=check(live.sample(dir,b,.48))
  check(live.sample(dir,a,.48),mid)
  check(live.sample(dir,a,.59))
  check(live.sample(dir,a,.731))
 }
 assert.equal(JSON.stringify(bundle.views),before,part+' changed saved views')
}
console.log('Original rig and saucer interruptions passed '+carried+' samples.')

// Full cycles after the game handoff, including Mountain's cloud orbit
// and Ghost's cloth and crown. The original Graffiti Kid remains separate.
const six=['Mountain · Ink','Ghost · Ink',api.revision,'Mrs. Bloom · Ink','Coffee Cop · Ink','Broccoli · Ink']
let sampled=0
for(const part of six){
 const before=JSON.stringify(api.library.cast[part])
 const bundle=JSON.parse(JSON.stringify(api.packLiveRig(part)))
 const live=api.liveActor(part,bundle),images={get:url=>url}
 assert.equal(live.available.length,8,part)
 for(const item of [...Object.values(bundle.stock),...Object.values(bundle.custom)]){
  for(const u of [item.url,item.talk?.url])if(u)ids.set(u,ids.size)
 }
 function match(actor,dir,act,seconds,time){
  const label=part+' '+dir+' '+act+' '+time
  const frame=actor.sample(dir,act,seconds)
  assert(frame,label)
  assert.equal(frame.u,time,label)
  actor.draw(ctx,images,frame)
  const commands=ctx.commands
  api.draw(ctx,part,dir,act,time)
  assert.deepEqual(commands,ctx.commands,label)
  sampled++
  return frame
 }
 for(const dir of live.available)for(const act of ['Rest',...actions,'Hop','Float']){
  live.reset()
  if(act==='Rest'){
   match(live,dir,act,0,null)
   continue
  }
  const duration=api.clips[act]||1
  const clip=bundle.byView?.[act]?.[dir]??bundle.settings[act]
  const n=Math.round(duration*clip.fps)
  const laps=part==='Mountain · Ink'?window.labRig.orbitCycles({who:0,act}):1
  for(let i=0;i<n*laps;i++){
   const frame=match(live,dir,act,i*duration/n*100/clip.speed,i/n)
   assert.equal(frame.marker,(i%n)/n*Math.round(duration*24))
   if(['Float','Hop'].includes(act))continue
   if(part===six[0]||part===six[1]){
    assert(frame.mats.classic,'classic motion missing on '+part)
    if(!data){
     assert.equal(frame.mats.legs.size,2,'lost a knee on '+part)
     if(part===six[1])assert(frame.mats.sheet,'lost Ghost cloth')
    }
   }else assert(frame.mats.paths,'missing biped solver on '+part)
  }
 }
 assert.equal(JSON.stringify(api.library.cast[part]),before,part+' mutated in live playback')
 // Change one pose in an isolated copy. The selected layer must move in
 // Run only, without affecting the original bundle or the next action.
 const views=api.library.cast[part],copy=structuredClone(views)
 const layer=copy.side.find(l=>l.id==='shoe_right')
 live.reset()
 const original=live.sample(2,'Run',0)
 assert(original)
 const position=f=>{
  const l=f.ls.find(l=>l.id==='shoe_right')
  const m=f.mats.get(l).translate(l.x,l.y)
  return [m.e,m.f]
 }
 const x=layer.poses?.Run?.x??layer.x
 ;(layer.poses??={}).Run={...layer.poses.Run,x:x+7}
 api.library.cast[part]=copy
 const edited=api.liveActor(part,JSON.parse(JSON.stringify(api.packLiveRig(part))))
 const adjusted=match(edited,2,'Run',0,0)
 const [a,b]=position(original),[c,d]=position(adjusted)
 assert(Math.hypot(a-c,b-d)>1,part+' lost the Run edit')
 edited.reset()
 match(edited,2,'Walk',0,0)
 if(part==='Broccoli · Ink'){
  // A profile-specific mouth edit replaces the default edge fit in both renderers.
  for(const [dir,view] of [[2,'side'],[6,'Left']]){
   const lips=copy[view].find(l=>l.id==='mouth')
   if(!lips)continue
   ;(lips.poses??={}).Talk={...lips.poses.Talk,x:lips.x+(dir===2?-3:3)}
   const speaking=api.liveActor(part,JSON.parse(JSON.stringify(api.packLiveRig(part))))
   const frame=match(speaking,dir,'Talk',0,0)
   assert.equal(frame.ls.find(l=>l.id==='mouth').x,lips.poses.Talk.x)
   speaking.reset()
   match(speaking,dir,'Idle',0,0)
  }
 }
 api.library.cast[part]=views
 assert.equal(JSON.stringify(views),before)
}
console.log('Six live rigs matched Parts on '+sampled+' frames including the cloud orbit, cloth, joints and Run edits.')

// A native build refresh can replay a click. Both launches should reconstruct
// the intended activity or lineup, leaving the user's actors and links intact.
// A camera near one end of the row used to turn the other end away
// from the requested drawing. The free setting must restore that behavior.
function checkLineup(play){
 let bar
 const document={body:{append(b){bar=b}},createElement(){
  const style={}
  return {children:[],setAttribute(k,v){this[k]=v},addEventListener(){},
   set style(css){style.cssText=css},get style(){return style},
   append(...nodes){this.children.push(...nodes)},add(o){this.children.push(o)}}
 }}
 const stage=Function('document','Option','BBC','cam','CAM_BACK',section(game,'function stageLineup(data){','// Leave the indexed people')+';return stageLineup')(document,class {},{cx:0},{aspect:1.5,fov:60},3)
 const resolve=Function('data','actorView','sprite','a','cam',section(game,'const dir=(data.lineup?.round','const view=a.views')+';return dir')
 const check=expected=>play.actors.forEach((a,i)=>{
  assert.equal(resolve(play,()=>i%8,{userData:{}},a,{position:{x:0,z:0}}),expected??i%8)
  assert.equal(a.dir,2)
 })
 stage(play)
 const [previous,select,next]=bar.children.at(-1).children
 check(2)
 for(let i=1;i<=8;i++){next.onclick();check((2+i)%8)}
 previous.onclick();check(1)
 bar.children.find(b=>b.textContent==='Run').onclick();check(1)
 assert.equal(play.lineup.act,'Run')
 select.value='';select.onchange();check(null)
 select.value='0';select.onchange();check(0)
 assert.equal(select.children.length,9)
 const draw=Function(section(game,'function drawLiveActor(','function stageLineup(')+';return drawLiveActor')()
 const mirror={texture:{repeat:{},offset:{}},live:{sample:()=>null}}
 for(const flip of [true,false]){
  draw(mirror,{id:1,flip})
  assert.equal(mirror.texture.repeat.x,flip?-1:1)
  assert.equal(mirror.texture.offset.x,flip?1:0)
 }
}
async function checkReplay(){
 const before=structuredClone(api.project)
 for(const mode of ['scene','wire','activity:bloom1','six','soda209','cinema','arcade','tricks']){
  let args=[mode]
  for(let i=0;i<2;i++){
   const {play,launch}=await api.launch(...args)
   assert.deepEqual(launch,[mode])
   args=launch
   assert.deepEqual(api.project,before)
   assert.deepEqual(Object.values(play.neighborhoodCast),six)
   const more=api.rigBatches.flat().filter(k=>!six.includes(k)&&k!=='Graffiti Kid · Ink')
   const birds=['Crown Goose','Fluff Ball','Flock Cap Bird','Stripe Block','Spike Crest',
    'Spotted Egg','Glasses Chick','Toucan','Scallop Egg','Tall Antenna','Square Chick',
    'Owl','Flamingo','Broccoli Top','Dot Triangle','Flower Wing','Bowtie Bird','Fan Crest',
    'Scarf Bird','Aviator'].map(n=>n+' · Ink')
   const reviewed=api.rigBatches.flat()
   if(mode!=='six'){
    for(const [slot,name] of birds.entries())if(reviewed.includes(name))
     assert.equal(play.reviewCast['b'+slot],name)
    assert(more.includes("Duck · Ink")&&more.includes("Basketball Mouse · Ink"))
    assert.deepEqual(Object.values(play.reviewCast),more)
   }
   assert.deepEqual(Object.keys(play.liveRigs),mode==='six'?six:[...six,...more])
   if(['soda209','cinema','arcade','tricks'].includes(mode))assert.equal(play.mode,mode)
   if(mode==='six'){
    assert(play.lineup.six)
    assert.deepEqual(play.actors.map(a=>a.part),six)
    assert(play.actors.every(a=>a.lines))
   }else{
    assert.deepEqual(play.actors.map(a=>a.part),six.slice(0,2))
    assert.equal(play.actors[0].target,'g')
    assert.equal(play.activity,mode==='activity:bloom1'?'bloom1':undefined)
   }
  }
 }
 // Play an earlier scene, with both the old Artist and an expressly
 // placed backup. Resolve only the default and keep the scene unchanged.
 const legacy={...before.actors[0],part:'Graffiti Kid · Ink',view:'Left',drawings:{0:['stale']}}
 api.project.actors=[legacy,{...legacy,id:'custom',originalRig:true}]
 const {play:reopened}=await api.launch('scene')
 assert.equal(reopened.actors[0].part,api.revision)
 assert.equal(reopened.actors[0].dir,6)
 assert(!reopened.actors[0].drawings)
 assert.equal(reopened.actors[1].part,legacy.part)
 assert.deepEqual(legacy.drawings,{0:['stale']})
 assert.equal(legacy.part,'Graffiti Kid · Ink')
 // Old placements and a new placement share the current saved 3D input.
 // Simulate the next launch after an edit without mutating the scene.
 const id='Bea · Ink',old='Bea · Previous rig'
 api.project.actors=[{...legacy,part:old,originalRig:true},{...legacy,id:'new',part:id}]
 const saved=structuredClone(api.project),hat=api.library.cast[id].front.find(l=>l.id==='hat')
 const prior=hat.scale
 try{
  const first=structuredClone(await api.launch('scene'))
  hat.scale=1.37
  const next=await api.launch('scene')
  for(const {play} of [first,next]){
   assert.deepEqual(play.actors.map(a=>a.part),[id,id])
   assert(!play.actors.some(a=>a.drawings))
   assert(!play.liveRigs[old])
  }
  const scale=r=>r.play.liveRigs[id].views.front.find(l=>l.id==='hat').scale
  assert.equal(scale(first),prior)
  assert.equal(scale(next),1.37)
  // The native bridge serializes each Playtest on dispatch.
  assert.deepEqual(api.project,saved)
 }finally{hat.scale=prior}
 api.project.actors=before.actors
 const roster=api.rigBatches.flat()
 assert.equal(roster.length,new Set(roster).size,'Duplicate review character')
 for(const parts of api.rigBatches){
  assert(parts.length>0&&parts.length<=10)
  if(parts!==api.rigBatches.at(-1))assert.equal(parts.length,10)
  const point={parts,act:'Hop',dir:2,round:true}
  const {play,launch}=await api.launch('lineup',point)
  assert.deepEqual(launch,['lineup',point])
  assert.deepEqual(Object.keys(play.liveRigs),parts)
  assert(play.lineup.round&&play.actors.length===parts.length&&play.actors.every(a=>a.act==='Hop'&&a.dir===2))
  checkLineup(play)
  if(parts.some(p=>p.startsWith('Ghost'))){
   const {play:ghosts}=await api.launch('lineup',{...point,act:'Float'})
   assert(ghosts.actors.some(a=>a.canFloat))
   for(const a of ghosts.actors)assert.equal(a.act,a.name.startsWith('Ghost')?'Float':'Idle')
  }
  assert.deepEqual(api.project,before)
 }
 console.log('Scene, opening, Mrs. Bloom, 209, cinema, arcade, skateboard tricks and Meet the six launch and replay passed.')
}
checkReplay().catch(e=>{console.error(e);process.exitCode=1})
