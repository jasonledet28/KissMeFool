// Exercise the real Parts, Animate, Review, recipe and scene paths with a
// disposable character. No user project, saved settings or app bundle needed.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8'),first=s=>s.split('<script>')[1].split('</script>')[0]
function section(s,a,b){
 const i=s.indexOf(a),j=s.indexOf(b,i+a.length)
 assert(i>=0&&j>i,a+' … '+b)
 return s.slice(i,j)
}
const lab=read('Animation-Lab.html'),parts=read('Character Parts.html')
const editor=read('Mac/editor.js'),catalog=read('Mac/catalog.js')
const Matrix=Function(section(read('Mac/check-ufo-motion.cjs'),'class Matrix{','const part=')+'return Matrix')()
const matrix=section(parts,'function matrixList(','function render(')
const rigBase=section(parts,'const rigViewKeys=','function writePose(')
const window={},images=new Map()
class Path{constructor(d){assert(d&&!/NaN|Infinity|undefined/.test(d));this.d=d}}
const api=Function('DOMMatrix','Path2D','window','images',[
 first(lab),first(parts),read('Mac/ink-library.js'),
 section(lab,'const rigClips=','let setupPose='),
 section(lab,'const saucerClip=','const storeKey='),
 section(lab,'function factory(','\n'),section(lab,'const motionId=','\n'),
 section(parts,'function matrixList(','// Editor-only controls'),
 section(editor,'function viewsFor(','async function pose('),
 section(catalog,'const originals=new Map()','function objectItems('),
 section(catalog,'function animationTarget(','window.rigModeContext='),
 catalog.slice(catalog.indexOf('window.characterRecipe=')).replace('/*MATRIX*/',()=>matrix),
 section(editor,'const castStandPixels=',"window.addEventListener('message'"),
 section(editor,'function prepareCastHeights(','function add(name,who,part,location)'),
 section(editor,'let testing=false','// The initial routes'),
 section(read('Mac/live-motion.js'),'function liveActor(','async function loadLiveImages(')
  .replace('/*RIG_BASE*/',()=>rigBase).replace('/*MATRIX*/',()=>matrix),
 `window.labRig={actionBlendMs,sameStride,clips,defaults,rig,orbitCycles}
 const library={cast:structuredClone(templates),custom:{}},S=library,dirs=rigViewKeys,motions={},setupPose=null
 let ls,action,sent
 const layers=()=>ls,asset=k=>rigAsset(S,k),selected=()=>null,$=()=>({value:action}),
 image=(k,s)=>images.get(s?asset(k).talk.url:asset(k).url),inkSource=im=>im
 const project={name:'Test',actors:[]},send=p=>sent=p,page='Home',labBuild='test',
 soundStudio={pause(){},async pack(){}},street={kits:{}},reviews={},validateWorld=()=>{},
 note=m=>{if(!m.startsWith('Loading'))throw Error(m)}
 return {library,motions,templates,dirs,clips,poseLayers,packLiveRig,liveActor,creatorClip,courtClip,
  async launch(part,act){sent=null;await playtest('lineup',{parts:[part],dir:1,act});return sent.play},
  render(ctx,c,t){S.name=c.part;S.view=dirs[c.dir];action=c.act;ls=poseLayers(viewsFor(c.part)[S.view],action);render(ctx,t)}
 }`
].join('\n'))(Matrix,Path,window,images)

const ctx={
 canvas:{width:480,height:480},resetTransform(){this.m=new Matrix()},clearRect(){this.commands=[]},
 setTransform(m){this.m=m},save(){this.saved=this.m},restore(){this.m=this.saved},
 translate(x,y){this.m=this.m.translate(x,y)},scale(x,y){this.m=this.m.scale(x,y)},
 rotate(rad){this.m=this.m.rotate(rad*180/Math.PI)},
 fill(p){this.commands.push([p.d,'fill',this.fillStyle,this.m])},
 stroke(p){this.commands.push([p.d,this.lineWidth,this.strokeStyle,this.m])},
 drawImage(id,...args){assert(id&&args.every(Number.isFinite));this.commands.push([id,this.m,...args])}
}
const stock='Bea · Ink',part='Renamed character',original=structuredClone(api.templates[stock])
Function('window',read('Mac/human-fittings.js'))(window)
const {views,custom}=window.humanFittings.build({hat:'Ollie',hair:'Jo',glasses:'round',earrings:'star',eyes:'round',mouth:'wide',nose:'button',outfit:'Kit'},api.library,api.templates)
Object.assign(api.library.custom,custom)
for(const ls of Object.values(views)){
 const layer=id=>ls.find(l=>l.id===id)
 assert.equal(layer('body').motionSource,stock)
 Object.assign(layer('hat'),{x:layer('hat').x+4,y:layer('hat').y-6,r:17,scale:1.15,scaleX:1.06,scaleY:.84})
 if(layer('glasses'))Object.assign(layer('glasses'),{x:layer('glasses').x-1,r:-8,scale:.94})
}
api.library.cast[part]=views
const saved=structuredClone(views)
assert(api.courtClip({part,act:'Walk'}))
assert(!api.creatorClip({part:stock,act:'Walk'}))
assert(!api.creatorClip({part:'Unrelated custom rig'}))
api.motions.Walk={players:{['part:'+stock]:{speed:138},['part:'+part]:{speed:87}}}
assert.equal(api.packLiveRig(stock).settings.Walk.speed,138)
assert.equal(api.packLiveRig(part).settings.Walk.speed,87)
delete api.motions.Walk.players['part:'+part]
const recipe=JSON.parse(JSON.stringify(window.characterRecipe({part,dir:0})))
assert.equal(recipe.name,part)
assert.deepEqual(recipe.views,JSON.parse(JSON.stringify(saved)))
api.library.cast[part]=structuredClone(recipe.views)
const relative=({ls,mats},id)=>{
 const head=ls.find(l=>l.id==='head'),l=ls.find(l=>l.id===id)
 return mats.get(head).inverse().multiply(mats.get(l)).translate(l.x,l.y)
}
function pinned(base,frame,label){
 for(const l of base.ls.filter(l=>l.parent==='head'&&l.kind!=='eyes'||l.parent?.startsWith('ear_'))){
  const a=relative(base,l.id),b=relative(frame,l.id)
  for(const key of ['a','b','c','d','e','f'])assert(Math.abs(a[key]-b[key])<1e-5,label+' detached '+l.id+' '+key)
 }
}
;(async()=>{
 const launch=await api.launch(part,'Walk')
 assert.equal(launch.actors[0].part,part)
 assert(!launch.actors[0].drawings)
 for(const act of ['Rest','Hop'])assert((await api.launch(part,act)).liveRigs[part])
 const bundle=JSON.parse(JSON.stringify(launch.liveRigs[part]))
 assert.equal(bundle.motionSource,stock)
 assert.equal(bundle.settings.Walk.speed,100)
 delete api.motions.Walk
 for(const item of [...Object.values(bundle.stock),...Object.values(bundle.custom)])
  for(const url of [item.url,item.talk?.url])if(url)images.set(url,images.size+1)
 // Compare joint paths at the same sampling rate, including the inherited Hop.
 const reference=api.packLiveRig(stock)
 reference.settings.Hop.fps=bundle.settings.Hop.fps
 const actor=api.liveActor(part,bundle),ref=api.liveActor(stock,reference)
 assert.equal(actor.available.length,8)
 let frames=0,transitions=0
 for(const dir of actor.available){
  const rest=actor.sample(dir,'Rest',0)
  for(const act of ['Idle','Walk','Run','Talk','Wave','Hop']){
   const c={...bundle.settings[act],part,dir,act},n=api.clips[act]*24
   assert.equal(c.fps,24)
   actor.reset();ref.reset()
   for(let i=0;i<n;i++){
    const t=i/n,frame=actor.sample(dir,act,i/24),source=ref.sample(dir,act,i/24)
    const label=dir+' '+act+' '+i
    assert(frame&&source,label+' missing frame, t='+t+', fps='+c.fps+' source '+!!source+' target '+!!frame)
    assert(frame.mats.court?.paths.size===6,label+' missing joints')
    for(const l of frame.ls.filter(l=>['body','leg','foot','arm','forearm','hand','head'].includes(l.kind))){
     const b=source.ls.find(q=>q.id===l.id)
     assert.deepEqual(frame.mats.get(l),source.mats.get(b),label+' changed '+l.id)
    }
    pinned(rest,frame,label)
    actor.draw(ctx,images,frame)
    const live=ctx.commands
    api.render(ctx,c,t)
    assert.deepEqual(ctx.commands,live,label+' Parts vs Playtest')
    window.characterPose(c,t,false,false,null,{ctx,images})
    assert.deepEqual(ctx.commands,live,label+' Review vs Playtest')
    if(i===Math.floor(n*.5)){
     const exported=window.characterPose(c,t,false,false)
     const svg=exported.art.replace(/href="data:[^"]+"/g,'')
     assert(!/undefined|NaN|Infinity/.test(svg),label+' '+svg.match(/.{0,32}(?:undefined|NaN|Infinity).{0,32}/)?.[0])
     if(act!=='Hop'){
      assert.equal(exported.sampled.part,part)
      pinned(rest,exported.sampled,label+' SVG')
     }
    }
    frames++
   }
  }
  actor.reset()
  for(const [i,act] of ['Idle','Run','Talk','Walk','Wave'].entries()){
   const at=i*.5+.25
   for(const dt of [0,.055,.118,.235]){
    const f=actor.sample(dir,act,at+dt)
    if(!f)continue
    pinned(rest,f,dir+' → '+act)
    transitions++
   }
  }
 }
 assert.deepEqual(api.library.cast[part],recipe.views)
 assert.deepEqual(api.templates[stock],original)
 console.log('Creator passed '+frames+' frames and '+transitions+' transition samples in all eight views. Parts, Animate, Review, live scenes, recipe and motion isolation passed.')
})().catch(e=>{console.error(e);process.exitCode=1})
