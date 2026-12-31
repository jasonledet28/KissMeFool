// Node regression for the seven individual 3D fittings. Run from the
// studio workspace. Optionally pass a packaged runtime and a directory
// containing read-only <role>.json bundles from the saved Parts library.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const T=require('./Game/three.min.js'),rows=require('./volume-order.json')
const read=path=>fs.readFileSync(path,'utf8')
const runtime=read(process.argv[2]||'Scribble Animator.app/Contents/Resources/runtime.js')
function defaultParts(){
 const html=read('Character Parts.html')
 return Function([
  html.split('<script>')[1].split('</script>')[0],read('Mac/ink-library.js'),
  html.slice(html.indexOf('function matrixList('),html.indexOf('// Editor-only controls')),
  `const library={cast:structuredClone(templates),custom:{}}
   // The archive still has Ollie's board. The current standing rig has
   // a relaxed arm and a separate board in the skating action.
   const ollie=library.cast['Ollie · Ink']
   if(ollie.front.some(l=>l.id==='prop_right'))
    rigViewKeys.forEach((k,i)=>{ollie[k]=ollieStanding(ollie[k],i)})
   separateAccessories(library)
   return {templates:library.cast,stock}`
 ].join('\n'))()
}
const library=process.argv[3]?null:defaultParts()
const scene=new T.Scene(),cam=new T.PerspectiveCamera()
const w={THREE:T,scene,cam,labBasketball:new T.Group(),INTERIOR:{on:false},INTRO:{},people:[],sidewalkPeople:[]}
w.window=w
const source=runtime.slice(runtime.lastIndexOf('window.makeOpeningCast='))
 .replace('return rendererPass','return {...rendererPass,world,syncTown3,makeTown3}')
const app=vm.runInNewContext(source+'\nwindow.makeOpeningCast()',w)
// Exercise the installed mesh and motion code without a GPU. Only the
// 2D bind transforms and decoded image handles are supplied by this fixture.
function stand(key,bundle){
 const ls=bundle.views.front,mats=new Set(ls)
 return {sample:()=>({ls,mats}),available:[0],
  volume:(_,l)=>({m:{e:l.x,f:l.y},surface:()=>({width:l.w*2,height:l.h*2})})}
}
const ids={r27:'Crown',gus:'Spray grip',skater:'Lightning patch',nico:'Headband',hoops:'Headband',pip:'Headband',ace:'Headband'}
let poses=0
for(const [role,name,key] of rows.filter(([id])=>Object.hasOwn(ids,id))){
 const bundle=library?{views:library.templates[key],original:library.templates[key],stock:library.stock,custom:{}}:
  JSON.parse(read(process.argv[3]+'/'+role+'.json'))
 const before=JSON.stringify(bundle.views)
 const {root,pose}=app.makeTown3(key,bundle,new Map(),stand)
 assert(root.children.length>2,name)
 assert(root.getObjectByName(ids[role]),name+' missing modeled fitting')
 if(['nico','hoops','ace','pip'].includes(role)){
  for(const part of ['Tank top','Chest number','Back number','Woven label','Headband patch'])
   assert(root.getObjectByName(part),name+' missing '+part)
 }
 const u={actorHeight:1,neighborRole:role,phase:0}
 const feet=root.children.filter(o=>o.name.endsWith(' shoe'))
 assert.equal(feet.length,2,name+' shoe count')
 const vertex=new T.Vector3(),yMin=shoe=>{
  const shell=shoe.children[0],pos=shell.geometry.attributes.position
  let low=Infinity
  for(let k=0;k<pos.count;k++)if(pos.getY(k)<10)
   low=Math.min(low,vertex.fromBufferAttribute(pos,k).applyMatrix4(shell.matrixWorld).y)
  return low
 }
 let t=0
 for(const act of ['Rest','Idle','Walk','Run','Walk','Talk','Wave','Idle','Hop','Rest']){
  u.act=act
  const palms=[],lifts=[]
  for(let i=0;i<48;i++,t+=1/24){
   u.phase=i/48;root.rotation.y=i*Math.PI/24
   pose(u,t,true);root.updateMatrixWorld(true)
   root.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),name+' '+act+' '+o.name))
   const y=Math.min(...feet.map(yMin))
   assert(y>=-.01,name+' '+act+' below ground')
   if(act==='Walk')assert(y<.01,name+' Walk missing support')
   lifts.push(y)
   if(role==='r27')palms.push(root.getObjectByName('Palm left').getWorldPosition(vertex).y)
   poses++
  }
  if(act==='Hop')assert(Math.max(...lifts)>32,name+' missing jump')
  if(role==='r27'&&act==='Wave'){
   assert(palms[20]-palms[0]>40,'Wave never rises')
   assert(Math.abs(palms.at(-1)-palms[0])<5,'Wave never settles')
  }
  if(role==='r27'&&act==='Idle')assert(Math.max(...palms)-Math.min(...palms)<12,'Wave exit pops')
 }
 assert.equal(JSON.stringify(bundle.views),before,name+' altered a saved view')
}
console.log('Seven town models, '+poses+' poses, gesture transitions, full turns, shoe contact and saved views passed.')
