// node Mac/check-fixture-batch.cjs [Resources directory or runtime.js] [original Resources directory]
// Compare the same pen with and without packing, point-for-point, including
// the two world shadow endpoints and the reversible model detail control.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const T=require('./Game/three.min.js')
const read=name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')
function section(src,start,end){
 const a=src.indexOf(start),b=src.indexOf(end,a+1)
 assert(a>=0&&b>a,'Missing '+start)
 return src.slice(a,b)
}
const controls=section(read('runtime'),'function modelDetailControl()','/*STREET*/')
const instance=section(read('district-runtime'),' const batches=new Map(),mirror=',' // Three zones share')
const feet=section(read('street-runtime'),'    const bases=model.children.filter','    if(!editableArt(a))')
const model=read('ink3d'),dressing=read('block-fixtures'),pack=read('fixture-batch')
const shared=[read('street-art'),read('fixture-kit'),read('bodega'),read('escape-batch'),dressing]
const bundle=process.argv[2]&&(fs.statSync(process.argv[2]).isDirectory()?process.argv[2]:path.dirname(process.argv[2]))
if(bundle){
 const packaged=fs.readFileSync(path.join(bundle,'runtime.js'),'utf8')
 assert(packaged.includes(read('corner')),'Stale storefront geometry')
 assert(packaged.includes('railMaster3(THREE,cache,artId,opt)'),'Missing placed rail sharing')
 for(const part of [...shared,controls,instance,feet,pack,model])assert(packaged.includes(part),'Stale '+part.slice(0,45))
}
const stamps=Function('T','scene','items',instance)
const fit=Function('model','group','surfaceY',feet)
function make(packed){
 const scene=new T.Scene()
 return Function('scene',[controls,...shared,packed?pack:'',model,'return {streetModel3,streetKit,detailControl,blockFixture,scene,fixtureDefault,rail:typeof railMaster3==="function"&&railMaster3}'].join('\n'))(scene)
}
const plain=make(false),compact=make(true)
function sample(api,id,opt,count,shade,grade){
 const {streetModel3,streetKit,blockFixture,scene,detailControl}=api
 scene.clear()
 const master=streetModel3(T,id,opt)
 if(shade)blockFixture(T,master,id,streetKit.colors(opt.tone))
 if(grade){
  const group=new T.Group()
  master.scale.setScalar(.016)
  fit(master,group,(x,z)=>x*.13-z*.07)
  for(const a of [1,-1,1])group.userData.fitGrade(2,-5,a,1)
 }
 if(count===1)scene.add(master)
 else{
  const items=Array.from({length:count},(_,i)=>{
   const m=master.clone()
   m.position.x=i*4
   m.rotation.y=i*Math.PI/2
   scene.add(m)
   return {m}
  })
  stamps(T,scene,items)
  for(const o of scene.children){
   assert(o.isInstancedMesh)
   assert.equal(o.geometry.attributes.zoneAmount.count,count)
   o.count=count
  }
 }
 return percent=>{
  detailControl.set(percent)
  detailControl.reset()
  const faces=[[],[],[]]
  let bytes=0,calls=0,triangles=0
  scene.traverse(o=>{
   if(!o.isMesh)return
   o.onBeforeRender()
   const {index,attributes:a}=o.geometry,m=o.material,side=m.transparent?2:+(m.side===T.BackSide)
   const p=a.position,n=index?.count??p.count
   calls++;triangles+=n/3
   bytes+=Object.values(a).reduce((s,v)=>s+v.array.byteLength,0)+(index?.array.byteLength||0)
   for(let j=0;j<n;j++){
    const i=index?index.getX(j):j
    faces[side].push(p.getX(i),p.getY(i),p.getZ(i))
    for(const attr of [a.color,a.unshaded||a.color]){
     if(!attr)faces[side].push(Math.fround(m.color.r),Math.fround(m.color.g),Math.fround(m.color.b))
     else for(let k=0;k<3;k++)faces[side].push(Math.fround(attr.array[3*i+k]/(attr.normalized?255:1)))
    }
   }
  })
  return {bytes,calls,triangles,faces,saved:detailControl.saved}
 }
}
function check(id,opt={},count=1,shade=false,grade=false,active=true){
 const a=sample(plain,id,opt,count,shade,grade),b=sample(compact,id,opt,count,shade,grade)
 let full,summary
 for(const pct of [100,35,70,100]){
  const x=a(pct),y=b(pct)
  assert(x.triangles>0,id)
  full??=x.triangles
  assert.equal(x.triangles,y.triangles,id)
  assert.equal(x.saved,y.saved,id)
  assert.equal(y.saved,(full-y.triangles)*count,id)
  assert.deepEqual(x.faces,y.faces,id+' at '+pct+'%')
  if(opt.fleetTest){
   const limit=1+opt.wheels+Number(id==='police')
   assert.equal(y.calls,limit,id+' body and moving groups')
   assert(y.bytes<x.bytes,id+' fleet storage')
  }else if(active){
   // At-grade boards and feet stay editable separately from fixed surfaces.
   const gradeRun=['crate','fruit','table','parasol','pretzelCart','iceCreamCart'].includes(id)
   const joints=id==='chessTable'||id==='greenWood'?4:id==='dominoTable'?3:0
   assert(y.calls<=1+joints+Number(!!opt.studyOutlines)+Number(shade)+Number(gradeRun),id+' calls '+y.calls)
   assert(y.bytes<x.bytes,id+' bytes '+y.bytes+' vs '+x.bytes)
  }else assert.equal(y.calls,x.calls,id)
  summary??={id,triangles:x.triangles,draws:x.calls,packedDraws:y.calls,bytes:x.bytes,packedBytes:y.bytes}
 }
 return summary
}
function measure(label,ids,shade=false){
 const totals={triangles:0,draws:0,packedDraws:0,bytes:0,packedBytes:0}
 for(const id of ids){
  const result=check(id,{tone:0},1,shade,true)
  for(const k in totals)totals[k]+=result[k]
  check(id,{tone:3},4,shade)
  if(!shade)check(id,{tone:1,studyOutlines:true})
  const fixtureKit=compact.fixtureDefault(id)
  if(fixtureKit){
   check(id,{tone:2,fixtureKit},1,shade,true)
   const draw=options=>sample(compact,id,{tone:2,...options},1,shade)(100)
   assert.deepEqual(draw({fixtureKit}),draw({}),id+' explicit preset must match its stock placement')
  }
 }
 console.log(label,ids.length,'types,',totals.triangles,'triangles,',totals.draws,'→',totals.packedDraws,'draws,',totals.bytes,'→',totals.packedBytes,'geometry bytes')
}
measure('Signs',['stop','yield','noPark','oneway','cycle','post','streetPair','bus'])
measure('Chalk menu',['board'])
// Both faces of the menu and the entire transit badge should survive
// batching on sloping sidewalks, including the saved kit's custom mount.
for(const tone of [0,1,2,3]){
 for(const id of ['board','bus']){
  const {packedDraws,triangles}=check(id,{tone},1,false,true)
  assert.equal(packedDraws,1)
  assert(triangles<=(id==='board'?650:1050),id+' triangle budget')
 }
 const kit=compact.fixtureDefault('stop')
 kit.faces[0]={face:'bus',angle:90,y:162,text:''}
 check('stop',{tone,fixtureKit:kit},4)
}
for(const id of ['traffic','signal'])check(id,{tone:0,live:true},1,false,false,false)

const sign=compact.fixtureDefault('post')
sign.faces[2]={face:'parking',angle:180,y:78,text:'2 HR'}
check('post',{tone:1,fixtureKit:sign},4)
measure('Market',['crate','fruit','table','parasol','pretzelCart','iceCreamCart','stoopSale'],true)
for(const id of ['parkStone','parkPier','plazaArch','greenWood'])check(id,{tone:3},1,true)
for(const [id,dominoes] of [['chessTable',false],['dominoTable',false],['dominoTable',true],['fountain',false]]){
 const stats=check(id,{tone:3,dominoes},1,true,true)
 console.log(dominoes?'Dominoes':id,stats.triangles,'triangles',stats.draws,'→',stats.packedDraws,'draws')
 if(id==='fountain')continue
 const m=compact.streetModel3(T,id,{tone:3,dominoes})
 const groups=['Move -1','Move 1',...(dominoes?['Idle dominoes']:id==='chessTable'?['Idle chess -1','Idle chess 1']:['Idle checkers'])]
 const anchors=groups.map(name=>m.getObjectByName(name))
 const origins=anchors.map(a=>a.position.clone())
 compact.blockFixture(T,m,id,compact.streetKit.colors(3))
 anchors.forEach((a,i)=>{
  assert.equal(m.getObjectByName(groups[i]),a)
  assert(a.position.equals(origins[i])&&a.children.length===1&&a.children[0].isMesh,groups[i])
 })
}
measure('Community',['weekly','box','bike','pump','swings','playTower','climber','soccerGoal'],true)
measure('Sidewalk',['dolly','barrier','bollard','steam'],true)
measure('Lights',['lamp','globe','lantern','parkLight'],true)
for(const pole of ['green','park','iron']){
 const lamp={...compact.fixtureDefault('globe'),pole,arm:'curve',banner:'left',angle:90,head:'parkLight'}
 check('globe',{tone:0,fixtureKit:lamp},4,true)
}
measure('Fences',['fence','chainFence','chainGap','woodFence','stoneFence'])
measure('Rooftop tanks',['roof'])
check('fence',{tone:0,capScale:[.9,.8,1.3],footScale:.82},4)
for(const panel of ['iron','wood','stone','wire']){
 const gates=new Set()
 for(const gate of ['off','left','right']){
  const fixtureKit={...compact.fixtureDefault('fence'),panel,gate}
  const opt={tone:2,fixtureKit}
  check('fence',opt,4)
  gates.add(JSON.stringify(sample(compact,'fence',opt,1)(100).faces))
 }
 assert.equal(gates.size,3,panel+' gate variants')
}
console.log('Closed gates passed both hinge directions for all four panel styles')
function storefronts(){
 const parts=read('fixture-parts'),editorKit=read('fixture-editor')
 let builder='',street=''
 if(bundle){
  const editor=fs.readFileSync(path.join(bundle,'editor.js'),'utf8')
  for(const part of [...shared,pack,model,parts,editorKit])assert(editor.includes(part),'Stale editor '+part.slice(0,45))
  street=section(editor,'const districtDefaults=','const streetTabs=')
  builder=section(editor,'function libraryBuilding(','// End library model')
  assert(builder.includes(section(read('corner'),'function cornerPen(','function cornerWalk(')))
 }
 const doc={createElement:()=>({getContext:()=>new Proxy({measureText:s=>({width:s.length*6})},{get:(o,k)=>o[k]??(()=>{})})})}
 const api=Function('THREE','document','street', [street||shared.join('\n'),parts,editorKit,builder,
  'return {fixtureParts,fixtureShopChoice,fixtureDefault,fixtureGroups,streetKit,build:typeof libraryBuilding==="function"&&libraryBuilding}'].join('\n'))(T,doc,{tone:0})
 for(const [name,p] of Object.entries(api.fixtureParts))assert(/^<svg/.test(p.icon)&&!/NaN|undefined/.test(p.icon),name)
 const totals=[]
 for(const id of api.fixtureGroups.shops){
  const art=new Set(),near=new Set(),base={wall:'mint',escape:'off'}
  for(const shelves of ['empty','books','fruit','pots']){
   const q={...api.fixtureDefault(id),shelves,pane:'three',name:'MAIN ST',trim:'red'}
   const kit=api.fixtureShopChoice(base,q,false)
   assert.deepEqual(api.fixtureShopChoice(kit,q,true),base)
   const b=api.streetKit.building(id,kit)
   assert.equal(b.shelves,shelves)
   assert.equal(b.shopName,q.name)
   assert.equal(b.pane,q.pane)
   const svg=api.streetKit.facade(id,0,false,true,3,false,'brick',null,kit)
   assert(!/undefined|NaN/.test(svg),id)
   art.add(svg)
   if(!api.build)continue
   const textures=[]
   const m=api.build(T,id,{tone:0,kits:{[id]:kit}},src=>{
    textures.push(decodeURIComponent(src))
    return new T.Texture({src})
   })
   near.add(textures.join(''))
   let calls=0,tri=0
   m.traverse(o=>{
    if(!o.isMesh)return
    calls++
    const g=o.geometry
    assert(g.attributes.position.array.every(Number.isFinite))
    tri+=(g.index||g.attributes.position).count/3
   })
   if(shelves==='empty')totals.push({id,calls,tri})
   else{
    const a=totals.at(-1)
    assert(tri>a.tri,id+' 3D shelf boards')
    assert(calls<=a.calls+1,id+' display batches')
    a.added=tri-a.tri
   }
  }
  if(api.build)assert.equal(near.size,4,id+' shelf art in near model')
  assert.equal(art.size,4,id+' window displays')
 }
 console.log(Object.keys(api.fixtureParts).length,'part cards and',api.fixtureGroups.shops.length,'shops passed all four displays',totals.length?'with up to '+Math.max(...totals.map(o=>o.added))+' extra triangles per stocked shop':'(source art)')
}
storefronts()


// The same cached master must tolerate independent live edits and changing
// detail levels. Check these against fresh panel drawings, not just counts.
function placedRails(){
 const cache=new Map(),{scene,detailControl,rail,fixtureDefault,streetModel3}=compact
 for(const id of ['fence','chainFence','chainGap','woodFence','stoneFence']){
  const opt={tone:0,footScale:.81,capScale:id==='fence'?[1,.75,1.2]:undefined}
  const a=rail(T,cache,id,opt)
  a.position.set(5,8,1)
  a.scale.setScalar(.2)
  a.visible=false
  a.userData.selected=true
  const b=rail(T,cache,id,{...opt})
  assert.notEqual(a,b)
  assert.notEqual(a.children[0],b.children[0])
  assert.equal(b.position.x,0)
  assert.equal(b.scale.y,1)
  assert(b.visible&&!b.userData.selected)
  const g=b.children[0].geometry
  assert.equal(g,a.children[0].geometry)
  const resized={...opt,footScale:1.36}
  const draw=rail(T,cache,id,resized),fresh=streetModel3(T,id,resized)
  assert.equal(g===draw.children[0].geometry,id!=='fence',id)
  assert.deepEqual(draw.children[0].geometry.attributes.position.array,fresh.children[0].geometry.attributes.position.array)
  const changed=rail(T,cache,id,{...opt,fixtureKit:{...fixtureDefault(id),ends:'right'}})
  assert.notEqual(g,changed.children[0].geometry)
  assert.notEqual(g,rail(T,new Map(),id,opt).children[0].geometry)
  scene.clear();scene.add(a,b,fresh,draw)
  const full=g.index.count
  for(const pct of [35,70,100]){
   detailControl.set(pct)
   assert.deepEqual(draw.children[0].geometry.index.array,fresh.children[0].geometry.index.array)
   detailControl.reset()
   a.children[0].onBeforeRender()
   b.children[0].onBeforeRender()
   assert.equal(detailControl.saved,2*((full-g.index.count)/3))
  }
 }
 console.log('Five placed rail families share geometry across independent transforms and restore full detail')
}
placedRails()

// Optional comparison with an earlier package. Keep all four palettes, both
// shadow endpoints, district lettering and reversible triangle order intact.
function compareOriginal(folder){
 const source=fs.readFileSync(path.join(folder,'runtime.js'),'utf8')
 const street=section(source,'const districtDefaults=','// Reader slots are separate')
 const original=Function('scene','THREE',[controls,street,
  'return {streetModel3,streetKit,detailControl,blockFixture,scene,fixtureDefault}'].join('\n'))(new T.Scene(),T)
 const families={signs:['stop','yield','oneway','noPark','cycle','post','streetPair','bus','signal','traffic'],lights:['lamp','globe','lantern','parkLight'],fences:['fence','chainFence','chainGap','woodFence','stoneFence'],tanks:['roof']}
 for(const [which,ids] of Object.entries(families)){
  for(const id of ids)for(const tone of [0,1,2,3]){
   const opt={tone,live:true,street:'PRESIDENT ST',avenue:'6 AV',footScale:.84,capScale:[1.2,.8,1.05]}
   const legacy=original.fixtureDefault(id)
   const options=[opt]
   if(legacy&&tone===0)options.push({...opt,fixtureKit:legacy})
   if(id==='traffic')options.push({...opt,mast:false},{...opt,mast:true,avenue:'PPW'})
   if(id==='signal')options.push({...opt,live:false,stop:true},{...opt,live:false,stop:false})
   for(const q of options){
    const draw=api=>sample(api,id,q,1,which==='lights')
    const a=draw(original),b=draw(compact)
    for(const percent of [100,35,100]){
     const x=a(percent),y=b(percent),label=id+(q.fixtureKit?' saved assembly':'')+' palette '+tone+' at '+percent+'%'
     assert.equal(x.triangles,y.triangles,label)
     if(id==='roof')assert(y.calls<=x.calls,label)
    else assert.equal(x.calls,y.calls,label)
     assert(y.bytes<=x.bytes,label)
     assert.deepEqual(x.faces,y.faces,label)
    }
   }
  }
  console.log('Original',which,'match at full and reduced detail in all palettes')
 }
 for(const id of ['pizza','barber','books','gallery','bagel','deli','records','laundry','flowers','studio']){
  for(const tone of [0,1,2,3])for(const side of [false,'rear'])for(const depth of [false,true]){
   const art=api=>api.streetKit.facade(id,tone,side,true,3,depth)
   assert(art(original)===art(compact),id+' stock shop drawing')
  }
 }
 console.log('Ten shop drawings match original front and rear across all palettes')
}
if(process.argv[3])compareOriginal(process.argv[3])

// Compare every vehicle's painted faces in local space through detail
// changes. Wheels and the patrol door still move as individual groups.
{
 let full=0,calls=0
 for(const {id} of compact.streetKit.fleet){
  if(id==='compact')continue
  const model=compact.streetModel3(T,id,{tone:3})
  const wheels=model.children.filter(m=>m.userData.radius)
  assert(wheels.length>=2&&wheels.every(m=>m.children.length===1),id)
  if(id==='police')assert(model.getObjectByName('Patrol door paint')?.children.length===1)
  const stats=check(id,{tone:3,fleetTest:true,wheels:wheels.length})
  full+=stats.triangles;calls+=stats.packedDraws
 }
 console.log('Fleet',full,'triangles',calls,'draws without canvas panels')
}
