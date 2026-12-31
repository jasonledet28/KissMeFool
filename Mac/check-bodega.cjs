// Run from the workspace or checkout with node Mac/check-bodega.cjs.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const T=require('./Game/three.min.js')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const source=read('bodega.js')
const l={editId:'B88',x:-96.1,z:7.209375,nx:-1,nz:0,fw:4.61875,dep:10.7}
const document={createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>o[k]||(()=>{})})})}
let reject=false
const {bodegaApproach,bodegaLot,bodegaSolids}=Function('document','lots','blocked',
 source+'\nreturn {bodegaApproach,bodegaLot,bodegaSolids}')(document,[l],()=>reject)
const group=new T.Group()
bodegaLot(T,group,l.fw,l.dep)
assert.equal(group.children.length,2)
for(const [i,tier] of group.children.entries()){
 assert.equal(tier.position.z,l.dep/2)
 assert.equal(!!tier.getObjectByName('Bodega street props'),i===0)
 let meshes=0
 tier.traverse(o=>{
  if(!o.isMesh)return
  meshes++
  assert(o.geometry.attributes.position.array.every(Number.isFinite))
  assert(o.material.isMeshBasicMaterial)
 })
 assert(meshes<=6)
}
const game=read('Game/neighborhood.html')
const hits=Function(game.slice(game.indexOf('function hits('),game.indexOf('\n}',game.indexOf('function hits('))+2)+';return hits')()
for(const [nx,nz] of [[-1,0],[0,1],[1,0],[0,-1]]){
 Object.assign(l,{nx,nz})
 const solids=bodegaSolids(l)
 assert.equal(solids.length,4)
 const contact=(u,v)=>solids.some(s=>hits(l.x+nx*(l.dep/2+v)+nz*u,l.z+nz*(l.dep/2+v)-nx*u,s,.28))
 const k=l.fw/8.25
 for(const [u,v] of [[-3.35*k,.22+.66*k],[-2.1*k,.22+1.3*k],[3*k,.22+.62*k],[0,.28]])assert(contact(u,v))
 assert(!contact(0,1))
 for(let u=-2.5;u<=2.5;u+=.05)assert(!contact(u,1.72))
 const a=bodegaApproach()
 assert(!solids.some(s=>hits(a.x,a.z,s,.28)))
 const dx=a.x-l.x-nx*l.dep/2,dz=a.z-l.z-nz*l.dep/2
 assert(Math.abs(Math.atan2(dx,dz)-a.yaw)<1e-7)
}
l.editHidden=true
assert.equal(bodegaApproach(),null)
l.editHidden=false;reject=true
assert.equal(bodegaApproach(),null)
assert(read('editor.js').includes("['bodega','Bodega'"))
assert(read('runtime.js').includes("data.mode==='bodega'?bodegaApproach()"))
console.log('Bodega · both distances, four orientations, props, walking lane, step, approach and fallback passed')
