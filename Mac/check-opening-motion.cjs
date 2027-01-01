// Sample the assembled models, including the shoe rotations and the
// animated parent transforms. A check of boot origins misses rolling soles.
const assert=require('node:assert/strict')
const vm=require('node:vm')
const THREE=require('./Game/three.min.js')
module.exports=function checkOpeningMotion(game){
 const ctx=vm.createContext({THREE,scene:new THREE.Scene(),INTERIOR:{on:false},INTRO:{},
  cam:new THREE.PerspectiveCamera(),sidewalkPeople:[],people:[]})
 ctx.window=ctx
 ctx.cam.position.set(0,1,4)
 const start=game.lastIndexOf('window.makeOpeningCast=')
 assert(start>=0)
 const source=game.slice(start).replace('return rendererPass','return {world,placed3,syncCast,syncPeople3,mt,bird}')
 const {world,placed3,syncCast,syncPeople3,mt,bird}=vm.runInContext(source+'\nwindow.makeOpeningCast()',ctx)
 for(const role of ['artist','cop','mountain','pigeon']){
  const parent=new THREE.Group(),m=new THREE.Group()
  ctx.scene.add(parent);parent.add(m)
  m.userData={neighborRole:role,hx:0,hz:1,actorHeight:1.35}
  placed3.push(m)
 }
 function sample(act,i){
  for(const m of placed3)Object.assign(m.userData,{act,phase:i/100})
  syncCast(i/100,.01,true,false);syncPeople3(i/100,true)
  world.updateMatrixWorld(true)
 }
 sample('Walk',0)
 const cast=[world.getObjectByName('Graffiti Kid'),world.getObjectByName('Coffee Cop'),mt.body,bird.body]
 const feet=cast.map(root=>{
  const pair=[]
  root.traverse(o=>{if(o.name==='Foot'||/high-top$/i.test(o.name))pair.push(o)})
  assert.equal(pair.length,2,root.name)
  return pair.sort((a,b)=>a.position.x-b.position.x)
 })
 const point=new THREE.Vector3()
 function sole(foot){
  const mesh=foot.children[0],p=mesh.geometry.attributes.position
  let y=Infinity
  for(let k=0;k<p.count;k++)y=Math.min(y,point.fromBufferAttribute(p,k).applyMatrix4(mesh.matrixWorld).y)
  return y
 }
 for(const act of ['Walk','Run']){
  const flight=cast.map(()=>0),startZ=[]
  for(let i=0;i<100;i++){
   sample(act,i)
   feet.forEach(([left,right],j)=>{
    const label=cast[j].name+' '+act
    const contact=Math.min(sole(left),sole(right))
    assert(contact>-.001,label+' below ground')
    if(contact>.001)flight[j]++
    if(!i){
     startZ[j]=right.getWorldPosition(point).z
     assert(right.rotation.x<-.08,label+' missing heel strike')
    }
    if(i===25)assert(right.getWorldPosition(point).z<startZ[j]-.03,label+' reversed planted foot')
    if(i===(act==='Walk'?57:36))assert(right.rotation.x>.15,label+' missing toe push')
   })
  }
  flight.forEach((n,i)=>assert(act==='Walk'?n===0:n>10&&n<32,cast[i].name+' '+act+' flight '+n))
 }
 console.log('3D cast heel strike, support direction, toe push and run flight passed.')
}
