// Run from the workspace or checkout with node Mac/check-bodega.cjs.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const T=require('./Game/three.min.js')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const source=read('bodega.js')
const l={editId:'B88',x:-96.1,z:7.209375,nx:-1,nz:0,fw:4.61875,dep:10.7}
const document={createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>o[k]||(()=>{})})})}
let reject=false
const {bodegaApproach,bodegaLot,bodegaSolids,updateBodegaInk,bodegaInkUniforms}=Function('document','lots','blocked',
 source+'\nreturn {bodegaApproach,bodegaLot,bodegaSolids,updateBodegaInk,bodegaInkUniforms}')(document,[l],()=>reject)
const group=new T.Group()
const colors=Function(read('street-art.js').split(' const paths=')[0].split('const streetKit=(()=>{')[1]+';return colors')()
bodegaLot(T,group,l.fw,l.dep,colors(0))
assert.equal(group.children.length,2)
const triangles=o=>(o.geometry.index||o.geometry.attributes.position).count/3
const budgets=[9500,350]
const counts=[]
for(const [i,tier] of group.children.entries()){
 assert.equal(tier.position.z,l.dep/2)
 assert.equal(!!tier.getObjectByName('Bodega street props'),i===0)
 assert.equal(!!tier.getObjectByName('Bodega contact shadows'),i===0)
 let meshes=0,total=0
 tier.traverse(o=>{
  if(!o.isMesh)return
  meshes++;total+=triangles(o)
  const {unshaded,color}=o.geometry.attributes
  if(unshaded){
   assert.equal(unshaded.count,color.count)
   assert(unshaded.array.some((x,i)=>x!==color.array[i]))
  }
  assert(o.geometry.attributes.position.array.every(Number.isFinite))
  assert(o.material.isMeshBasicMaterial)
 })
 assert(meshes<=(i===0?8:4))
 assert(total<=budgets[i],`Bodega tier ${i} exceeds ${budgets[i]} triangles (${total})`)
 counts.push(total)
 const ink=tier.getObjectByName('Bodega ink')
 assert(ink.material.transparent&&!ink.material.depthWrite)
 const attrs=ink.geometry.attributes
 assert.equal(attrs.inkBase.count,attrs.position.count)
 assert(attrs.inkBase.array.every(Number.isFinite))
 assert(attrs.position.array.some((x,j)=>x!==attrs.inkBase.array[j]))
 const shader={uniforms:{},vertexShader:T.ShaderLib.basic.vertexShader,fragmentShader:T.ShaderLib.basic.fragmentShader}
 ink.material.onBeforeCompile(shader)
 assert(shader.vertexShader.includes('mix(inkBase,position,bodegaWidth)'))
 assert(shader.fragmentShader.includes('diffuseColor.a*=bodegaAlpha'))
 assert.equal(shader.uniforms.bodegaWidth,bodegaInkUniforms.bodegaWidth)
}
for(const name of ['Bodega lettering','Bodega ATM']){
 const [near,far]=group.children.map(t=>t.getObjectByName(name))
 assert(near.material.map&&far.material===near.material&&far.geometry===near.geometry)
 assert(near.position.equals(far.position))
}
const facadeBounds=group.children.map(t=>{
 const box=new T.Box3()
 // Pavement flecks on the near tier extend past the awning at ground level.
 const point=new T.Vector3()
 for(const part of t.children)if(part.isMesh){
  const vertices=part.geometry.attributes.position
  for(let j=0;j<vertices.count;j++)if(vertices.getY(j)>.05)
   box.expandByPoint(point.fromBufferAttribute(vertices,j).applyMatrix4(part.matrix))
 }
 return box
})
for(const end of ['min','max'])assert(facadeBounds[0][end].distanceTo(facadeBounds[1][end])<.04)
console.log('Bodega triangles · near',counts[0],'far',counts[1])
function checkInk(bodegaColor,bodegaOpacity,bodegaWeight,expected){
 updateBodegaInk({bodegaColor,bodegaOpacity,bodegaWeight})
 const {bodegaTint,bodegaAlpha,bodegaWidth}=bodegaInkUniforms
 assert.deepEqual([bodegaTint.value,bodegaAlpha.value,bodegaWidth.value],expected)
}
checkInk('material',65,100,[1,.65,1])
checkInk('dark',100,150,[0,1,1.5])
checkInk('material',0,100,[1,0,1])
checkInk('dark',100,0,[0,0,0])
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

require('./check-bodega-distance.cjs')(T,group,read('district-runtime.js'))
