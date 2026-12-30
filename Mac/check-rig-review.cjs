// From Laces: node Mac/check-rig-review.cjs [read-only rig snapshot.json]
// Run the actual Review and Parts canvas paths without packaging or a web view.
// Decoded bitmaps are represented by URL IDs. Compare paint order, paths,
// colors, transforms and source registrations, independently of the browser.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(f,'utf8'),first=s=>s.split('<script>')[1].split('</script>')[0]
function section(s,start,end){
 const i=s.indexOf(start),j=s.indexOf(end,i+start.length)
 assert(i>=0&&j>i,'Missing source section '+start+' … '+end)
 return s.slice(i,j)
}
const parts=read('Character Parts.html'),lab=read('Animation-Lab.html'),catalog=read('Mac/catalog.js')
const Matrix=Function(section(read('Mac/check-ufo-motion.cjs'),'class Matrix{','const part=')+'return Matrix')()
const matrix=section(parts,'function matrixList(','function render(')
const snapshot=process.argv[2]?JSON.parse(read(process.argv[2])):null
const window={},images=new Map()
class Path{constructor(d){assert(d&&!/NaN|undefined|Infinity/.test(d));this.d=d}}
const api=Function('DOMMatrix','Path2D','window','data','images',[
 first(lab),first(parts),read('Mac/ink-library.js'),
 section(lab,'const rigClips=','let setupPose='),
 section(lab,'const saucerClip=','const storeKey='),
 section(parts,'function matrixList(','// Editor-only controls'),
 section(parts,'function cycleSeconds(','function tick('),
 section(read('Mac/editor.js'),'function viewsFor(','async function pose('),
 section(catalog,'const originals=','function objectItems('),
 section(catalog,'function animationTarget(','window.rigModeContext='),
 section(catalog,'window.characterPose=','\n}\n').replace('/*MATRIX*/',matrix)+'\n}',
 `
 const library=data||{cast:structuredClone(templates),custom:{}}
 if(data)upgradeParts(library)
 fitCastPass(library)
 separateAccessories(library)
 // Leave unrelated editor state selected. Review must use its own clip.
 const setupPose='Walk',S={...library},dirs=rigViewKeys
 let ls,action
 const layers=()=>ls,asset=k=>rigAsset(S,k),selected=()=>null,$=()=>({value:action})
 const image=(k,talk)=>images.get(talk?asset(k).talk.url:asset(k).url),inkSource=im=>im
 return {library,templates,rigViewKeys,rigActions,rigActionsFor,rigClips,clipSeconds,orbitCycles,cycleSeconds,
  config(part,dir,act){return {...defaults,...rigTuning(part,act,dir),who:animationTarget(part).who,part,dir,act}},
  preload(part){
   for(const k of artworkKeys(Object.values(viewsFor(part)).flat())){
    const item=asset(k)
    if(!item)throw Error(part+' missing asset '+k)
    for(const u of [item.url,item.talk?.url])if(u&&!images.has(u))images.set(u,images.size+1)
   }
  },
  parts(ctx,c,t){
   S.name=c.part;S.view=dirs[c.dir];action=c.act
   ls=poseLayers(viewsFor(c.part)[S.view],action)
   render(ctx,t)
  }}
 `
].join('\n'))(Matrix,Path,window,snapshot,images)
const ctx={
 canvas:{width:480,height:480},
 resetTransform(){this.m=new Matrix();this.stack=[]},
 clearRect(){this.commands=[]},
 setTransform(m){this.m=m},save(){this.stack.push(this.m)},restore(){this.m=this.stack.pop()},
 translate(x,y){this.m=this.m.translate(x,y)},scale(x,y){this.m=this.m.scale(x,y)},
 rotate(r){this.m=this.m.rotate(r*180/Math.PI)},
 drawImage(id,...args){assert(id,'Image not loaded');this.record(id,...args)},
 stroke(p){this.record('stroke',p.d,this.lineWidth,this.strokeStyle)},
 fill(p){this.record('fill',p.d,this.fillStyle)},
 record(...args){
  const {a,b,c,d,e,f}=this.m
  assert(Number.isFinite(a+b+c+d+e+f)&&args.every(x=>typeof x!=='number'||Number.isFinite(x)))
  this.commands.push([a,b,c,d,e,f,...args])
 }
}
const {library,templates,rigActions,rigViewKeys,rigClips}=api
const names=Object.keys(templates)
if(library.cast['Graffiti Kid · Cast revision'])names.push('Graffiti Kid · Cast revision')
assert(names.length>=105)
assert.equal(rigViewKeys.length,8)
assert.deepEqual(new Set(rigActions),new Set(['Rest',...rigClips]))
assert.deepEqual(names.filter(k=>api.rigActionsFor(k).includes('Float')).sort(),['Ghost Mouse · Ink','Ghost · Ink'])
for(const k of names)assert.deepEqual(api.rigActionsFor(k).filter(a=>a!=='Float'),rigActions.filter(a=>a!=='Float'))
// Exercise archived Float drawings too. Hiding a command must never invalidate saved frames.
let stills=0,frames=0,loops=0
function compare(c,t){
 const label=[c.part,c.dir,c.act,t??'pose'].join(' ')
 api.parts(ctx,c,t)
 const expected=ctx.commands
 assert(expected.length,label+' empty Parts frame')
 window.characterPose(c,t,false,t===null,null,{ctx,images})
 assert.notEqual(ctx.commands,expected,label+' skipped Review')
 assert.deepEqual(ctx.commands,expected,label)
 if(t===null)stills++;else frames++
 return expected
}
for(const part of names){
 const original=JSON.stringify(library.cast[part])
 api.preload(part)
 for(let dir=0;dir<8;dir++)for(const act of rigActions){
  const c=api.config(part,dir,act)
  compare(c,null)
  if(act==='Rest')continue
  assert.equal(api.clipSeconds(c),api.cycleSeconds(),part+' '+act+' clock differs from Parts')
  const n=Math.round(api.clipSeconds(c)*24)
  assert(n>0)
  // Sample every clip in every view. Run full 24 fps sequences in profile,
  // including Mountain's cloud orbit, which continues across several strides.
  const cycles=part==='Mountain · Ink'&&dir===2?api.orbitCycles(c):1
  const ticks=dir===2?Array.from({length:n*cycles+1},(_,i)=>i):
   [0,Math.round(n*.35),Math.round(n*.76),n]
  for(const i of ticks)compare(c,i/n)
  if(dir===2)loops++
 }
 assert.equal(JSON.stringify(library.cast[part]),original,part+' changed during review')
}
// Make a disposable one-view, one-action override with a local drawing.
// It must be visible only in the requested pose, even when scrubbed.
const castStills=stills,castFrames=frames
const part='Mrs. Bloom · Ink',c=api.config(part,0,'Wave'),idle={...c,act:'Idle'}
const layers=library.cast[part].front,head=layers.find(l=>l.id==='head')
const neutral=compare(idle,.25),before=compare(c,.25)
const key='review-test-'+images.size,url='test://private-art'
library.custom[key]={kind:'head',url}
head.poses={...head.poses,Wave:{...head.poses?.Wave,k:key,x:head.x+13,r:7,scaleX:1.15,hide:false}}
head.order={...head.order,Wave:-100}
api.preload(part)
for(const t of [null,.25]){
 const edited=compare(c,t)
 assert.notDeepEqual(edited,before)
 assert.equal(edited[0][6],images.get(url),'Pose-local drawing or stacking lost')
}
assert.deepEqual(compare(idle,.25),neutral,'Wave leaked into Idle')
console.log('Rig Review matched Parts for '+names.length+' rigs, '+castStills+' poses, '+castFrames+' moving frames, '+loops+' full profile clips and isolated custom art.')
