// Check all triangle positions, winding, sidedness and palette values before and
// after batching, including a round trip through the in-game detail slider.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const root=__dirname
const T=require(path.join(root,'Game/three.min.js'))
const source=name=>fs.readFileSync(path.join(root,name+'.js'),'utf8')
const runtime=source('runtime')
const controls=runtime.slice(runtime.indexOf('function modelDetailControl()'),runtime.indexOf('/*STREET*/'))
const model=source('ink3d'),kit=source('escape-kit'),street=source('street-art')
const {streetKit,escapeParts,escapeSample}=Function([kit,street,'return {streetKit,escapeParts,escapeSample}'].join('\n'))()
const district=source('district-runtime')
const batching=district.slice(district.indexOf(' const batches=new Map(),mirror='),district.indexOf(' // Three zones share'))
if(process.argv[2]){
 const bundle=fs.readFileSync(path.join(path.dirname(process.argv[2]),'runtime.js'),'utf8')
 for(const [name,js] of Object.entries({controls,kit,model,street,batching,optimizer:source('escape-batch')}))
  assert.ok(js.length&&bundle.includes(js),'Stale fire escape resource: '+name)
}
function setup(batch,options,instances=1){
 const scene=new T.Scene()
 const {streetModel3,detailControl}=Function('scene',[controls,kit,street,batch?source('escape-batch'):'',model,'return {streetModel3,detailControl}'].join('\n'))(scene)
 const master=streetModel3(T,'escape',options)
 if(instances===1)scene.add(master)
 else{
  const items=Array.from({length:instances},(_,i)=>{
   const m=master.clone()
   m.position.x=i*4.3125
   m.rotation.y=i*Math.PI/2
   scene.add(m)
   return {m,house:true}
  })
  Function('T','scene','items',batching)(T,scene,items)
  for(const o of scene.children){
   assert.ok(o.isInstancedMesh)
   assert.equal(o.geometry.attributes.zoneAmount.count,instances)
   o.count=instances
  }
 }
 return percent=>{
  detailControl.set(percent)
  detailControl.reset()
  const sides=[[],[]]
  let calls=0,bytes=0,triangles=0
  scene.traverse(o=>{
   if(!o.isMesh)return
   const {index,attributes:a}=o.geometry,m=o.material
   o.onBeforeRender()
   calls++
   bytes+=Object.values(a).reduce((n,attr)=>n+attr.array.byteLength,0)+(index?.array.byteLength||0)
   const n=index?.count??a.position.count
   triangles+=n/3
   const out=sides[+(m.side===T.BackSide)]
   for(let j=0;j<n;j++){
    const i=index?index.getX(j):j
    out.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i))
    if(a.color)out.push(a.color.getX(i),a.color.getY(i),a.color.getZ(i))
    else out.push(Math.fround(m.color.r),Math.fround(m.color.g),Math.fround(m.color.b))
   }
  })
  return {sides,calls,bytes,triangles,saved:detailControl.saved}
 }
}
const plans=[
 {},{floors:5,reverse:true,ladder:'Right',accent:true},{studyOutlines:true,ladder:'Left'},
 {escapePlan:{levels:[{width:128,link:'right'},{width:128,link:'left'},{width:128}]}},
 {floors:4,escapePlan:{drop:'lowered',roof:'right',levels:[{link:'right'},{link:'left'},{link:'ladderRight',walk:'wrapLeft',length:50},{width:160}]}},
 ...Object.keys(escapeParts).map(escapeSample),
 ...['studio','tile'].map(id=>{
  const {rows,pitch}=streetKit.building(id,{escape:id==='studio'?'right':'left'})
  return {floors:rows,pitch}
 })
]
for(const [options,count] of [...plans.map(p=>[p,1]),[plans[4],4]]){
 const before=setup(false,options,count),after=setup(true,options,count)
 let full
 for(const [step,percent] of [100,50,20,85,100].entries()){
  const a=before(percent),b=after(percent)
  assert.ok(a.triangles>0)
  assert.equal(a.triangles,b.triangles)
  assert.equal(a.saved,b.saved)
  if(!step)full=a.triangles
  assert.equal(b.saved,count*(full-b.triangles))
  if(percent===20)assert.ok(b.saved>0)
  assert.ok(b.calls<=(options.studyOutlines?2:1))
  assert.ok(b.bytes<a.bytes)
  assert.deepEqual(b.sides,a.sides)
  if((options===plans[0]||count>1)&&step===0)
   console.log(count>1?'District ×4':'Classic',a.triangles,'triangles per assembly,',a.calls,'→',b.calls,'draws,',a.bytes,'→',b.bytes,'geometry bytes')
 }
}
console.log('Fire escape batching passed',plans.length,'assemblies with reversible model detail.')

// Every selectable pair of adjacent landings must support both ladder feet
// or an inclined run in the chosen direction, even at the façade edges.
const {escapeLayout,escapePrint,drawEscapeKit}=Function(kit+';return {escapeLayout,escapePrint,drawEscapeKit}')()
const levels=[88,128,168].flatMap(width=>[-32,0,32].map(offset=>({width,offset})))
let pairs=0
for(const wallX of [-38,0,34])for(const low of levels)for(const high of levels)
 for(const link of ['left','right','ladderLeft','ladderRight']){
  const plan={levels:[{...low,link},high]}
  const {levels:[a,b]}=escapeLayout(plan,2,100,wallX)
  const rails=[]
  drawEscapeKit({escapePlan:plan,floors:2,pitch:100,wallX},()=>{},points=>{
   if(points.length===2&&points[0][1]===0&&points[1][1]===100)rails.push(points)
  },'iron','ink')
  assert.equal(rails.length,2)
  for(const [[x],[y]] of rails){
   assert(x>=a.l&&x<=a.r&&y>=b.l&&y<=b.r)
   assert.equal(Math.sign(y-x),link==='left'?-1:link==='right'?1:0)
  }
  pairs++
 }
for(const id of Object.keys(escapeParts))assert.doesNotMatch(escapePrint(escapeSample(id),true),/NaN|Infinity|undefined/)
for(const id of ['flats','studio','records']){
 const print=plan=>streetKit.asset(id,3,false,false,'brick',{escape:'left',escapePlan:plan})
 const original=print(undefined)
 assert.equal(original,print(null))
 const custom=print(plans[4].escapePlan)
 assert.notEqual(custom,original)
 assert.doesNotMatch(custom,/NaN|Infinity|undefined/)
}
console.log(pairs,'landing pairs, all piece thumbnails and original/custom elevations passed.')

// F1140. Compare real balcony ends with the actual openings drawn by the
// façade pen. Reserve the sill projection (4) and the outer rail radius (2).
const {escapeOptions}=Function(kit+';return {escapeOptions}')()
let checked=0
for(const {id,wall} of streetKit.list){
 if(!wall||streetKit.building(id,{escape:'center'}).escape==='off')continue
 const windows=[]
 streetKit.facade(id,0,false,true,3,true,'brick',windows,{})
 for(const escape of ['left','center','right'])for(const first of [null,...levels])for(const next of levels){
  const choice=streetKit.building(id,{escape,escapePlan:first?{levels:[first,next,first]}:null})
  const {escapePlan,wallX,pitch,edges,width,floors}=escapeOptions(choice,0)
  const decks=escapePlan?escapeLayout(escapePlan,floors,pitch,wallX,0,edges).levels:
   Array.from({length:floors},(_,i)=>({l:-width/2,r:width/2,y:i*pitch}))
  for(const {l,r,y} of decks){
   const baseline=choice.top+floors*pitch-10-y
   const row=windows.filter(q=>baseline-q.b>=4&&baseline-q.b<=12)
   assert(row.some(q=>q.x>=l+128+wallX&&q.r<=r+128+wallX),id+' balcony needs a complete window')
   for(const edge of [l,r]){
    const x=edge+128+wallX
    assert(row.every(q=>x<=q.x-6||x>=q.r+6),id+' balcony cuts window at '+x)
   }
   checked++
  }
 }
}
console.log(checked,'balcony levels cleared frames and sills.')
const fitReturns=Function(kit+';return fitEscapeReturns')()
for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]]){
 const lot={x:0,z:0,w:4,d:4,nx,nz}
 const plan={depth:40,levels:[{walk:'wrapLeft',length:64},{walk:'wrapRight',length:64}]}
 const b={escape:'center',escapePlan:plan}
 assert.equal(fitReturns(b,lot,[lot]),'')
 assert.equal(fitReturns(b,lot,[lot,{...lot,x:nz*4,z:-nx*4}]),'wall2')
 assert.equal(b.escapePlan.levels[0].walk,'wrapLeft')
 assert.equal(b.escapePlan.levels[1].walk,'toRight')
 assert.equal(plan.levels[1].walk,'wrapRight')
}
console.log('Party walls capped in four orientations. Presets stayed unchanged.')
