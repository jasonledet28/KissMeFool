// Compare every Parts draw command with the real Playtest handoff after
// serialization. Optional second argument is a read-only rig snapshot.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8'),res=process.argv[2]
const lab=read('Animation-Lab.html'),parts=read('Character Parts.html')
const game=read(res+'/runtime.js'),editor=read(res+'/editor.js')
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
 section(lab,'const saucerClip=','function clipSeconds('),
 section(lab,'function factory(','\n'),
 section(lab,'const motionId=','\n'),
 section(editor,'function packLiveRig(','async function playtest('),
 section(game,'function liveActor(','async function loadLiveImages('),
 `window.labRig={actionBlendMs,sameStride,clips}
 const library=data||{cast:templates,custom:{}},viewsFor=k=>library.cast[k],motions={}
 let S=library,ls,dirs=rigViewKeys,action
 const layers=()=>ls,asset=k=>rigAsset(S,k),selected=()=>null,$=()=>({value:action}),
 image=(k,s)=>s?asset(k).talk.url:asset(k).url,inkSource=im=>im
 return {packLiveRig,liveActor,lineupParts,clips,library,motions,castClip,templates,draw(ctx,part,dir,act,time){
  S.name=part;S.view=dirs[dir];action=act
  ls=poseLayers(viewsFor(part)[S.view],act);render(ctx,time)
 }}`
].join('\n'))(Matrix,window,Path,data)
const ids=new Map()
const ctx={
 canvas:{width:480,height:480},resetTransform(){},clearRect(){this.commands=[]},
 setTransform(m){this.m=m},save(){this.saved=this.m},restore(){this.m=this.saved},
 translate(x,y){this.m=this.m.translate(x,y)},scale(x,y){this.m=this.m.scale(x,y)},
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
 if(!api.castClip({part,act:'Run'}))continue
 const bundle=JSON.parse(JSON.stringify(api.packLiveRig(part)))
 const actor=api.liveActor(part,bundle)
 for(const item of [...Object.values(bundle.stock),...Object.values(bundle.custom)]){
  for(const u of [item.url,item.talk?.url])if(u)ids.set(u,ids.size)
 }
 for(const dir of actor.available)for(const act of [...actions,'Float','Hop']){
  actor.reset()
  const n=24*(api.clips[act]||1)
  for(const i of [0,Math.floor(n*.42),Math.floor(n*.71)]){
   const frame=actor.sample(dir,act,i/24)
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
