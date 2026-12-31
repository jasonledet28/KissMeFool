// Regression for F1089. Allow projected overlap while checking that the
// solid cloud lobes never cut through either summit during a full orbit.
const assert=require('node:assert/strict')
const vm=require('node:vm')
const path=require('node:path')
const fs=require('node:fs')
const THREE=require('./Game/three.min.js')
const {Vector3,Box3,Matrix4,Triangle}=THREE

// Group triangles by position once. All pose changes are on parent nodes.
function triangleTree(geometry){
 const {index,attributes:{position}}=geometry
 const vertex=i=>new Vector3().fromBufferAttribute(position,index?index.getX(i):i)
 const triangles=[]
 for(let i=0;i<(index||position).count;i+=3){
  const tri=new Triangle(vertex(i),vertex(i+1),vertex(i+2))
  if(tri.getArea()>0)triangles.push(tri)
 }
 assert(triangles.length,'Missing summit triangles')
 function split(list){
  const box=new Box3()
  for(const tri of list)box.expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c)
  if(list.length<=12)return {box,list}
  const size=box.getSize(new Vector3())
  const axis=size.x>size.y&&size.x>size.z?'x':size.y>size.z?'y':'z'
  list.sort((a,b)=>a.a[axis]-b.a[axis])
  const mid=list.length>>1
  return {box,left:split(list.slice(0,mid)),right:split(list.slice(mid))}
 }
 return split(triangles)
}

function checkMountainClouds(game,settings={}){
 const ctx=vm.createContext({THREE,scene:new THREE.Scene(),INTERIOR:{on:false},INTRO:{},
  cam:new THREE.PerspectiveCamera(),sidewalkPeople:[],people:[]})
 ctx.window=ctx
 ctx.cam.position.set(0,1.1,5)
 const start=game.lastIndexOf('window.makeOpeningCast=')
 assert(start>=0,'Missing opening cast')
 const source=game.slice(start).replace('return rendererPass','return {mt,syncCast,placed3}')
 const {mt,syncCast,placed3}=vm.runInContext(source+'\nwindow.makeOpeningCast()',ctx)
 const actor=new THREE.Group(),parent=new THREE.Group()
 ctx.scene.add(parent);parent.add(actor);placed3.push(actor)
 const clouds=[],peaks=[]
 mt.body.traverse(node=>{
  if(node.name==='Cloud')clouds.push(node)
  if(node.userData.ridgeFeature==='hem')node.traverse(mesh=>{
   if(['BufferGeometry','ExtrudeGeometry'].includes(mesh.geometry?.type))
    peaks.push({mesh,tree:triangleTree(mesh.geometry)})
  })
 })
 assert.equal(peaks.length,2,'Expected main summit and smaller peak')
 assert.equal(clouds.length,2,'Expected two orbiting clouds')
 const lobes=clouds.map(cloud=>cloud.children.filter(o=>o.geometry?.type==='SphereGeometry'))
 for(const parts of lobes)assert(parts.length,'No solid cloud lobes found')

 // F1133–35. Guard against the edge-on slab and single row of puffs.
 // Geometry is only a first check. Review both profiles in All Poses.
 const pine=mt.body.getObjectByName('Evergreen')
 assert(pine,'Missing pine')
 function localSize(part){
  const bounds=new Box3()
  for(const child of part.children){
   child.updateMatrix()
   child.geometry.computeBoundingBox()
   bounds.union(child.geometry.boundingBox.clone().applyMatrix4(child.matrix))
  }
  return bounds.getSize(new Vector3())
 }
 const tree=localSize(pine)
 assert(tree.z>tree.x*.65,'Pine is too thin in profile')
 clouds.forEach((cloud,i)=>{
  const size=localSize(cloud)
  assert(Math.min(size.x,size.z)>size.y*1.4,'Cloud is too narrow in profile')
  for(const axis of ['x','z'])for(const side of [-1,1])
   assert(lobes[i].some(o=>o.position[axis]*side>size[axis]*.2),'Missing side puff')
 })

 const inverse=new Matrix4(),matrix=new Matrix4(),box=new Box3()
 const center=new Vector3(),extent=new Vector3(),origin=new Vector3(),hit=new Vector3()
 const triangle=new Triangle()
 function intersects(node,radius){
  if(!node.box.intersectsBox(box))return false
  if(!node.list)return intersects(node.left,radius)||intersects(node.right,radius)
  for(const face of node.list){
   // In lobe space each ellipsoid is a sphere, even in mirrored views.
   triangle.copy(face)
   triangle.a.applyMatrix4(matrix);triangle.b.applyMatrix4(matrix);triangle.c.applyMatrix4(matrix)
   triangle.closestPointToPoint(origin,hit)
   if(hit.lengthSq()<=radius*radius)return true
  }
  return false
 }
 function cutsPeak(tree,lobe){
  matrix.multiplyMatrices(inverse,lobe.matrixWorld)
  const d=matrix.elements,r=lobe.geometry.parameters.radius
  center.setFromMatrixPosition(matrix)
  for(let k=0;k<3;k++)extent.setComponent(k,r*Math.hypot(d[k],d[k+4],d[k+8]))
  box.min.copy(center).sub(extent);box.max.copy(center).add(extent)
  matrix.invert()
  return intersects(tree,r)
 }

 const periods={Idle:6,Walk:5,Run:4.5,Talk:4.5,Wave:4}
 const clips={Idle:3,Walk:1,Run:.5,Talk:1.5,Wave:2}
 let samples=0
 // Inspect the continuous solver for clearance, then test actual held
 // gameplay poses on 60 Hz renders, including each orbit's closing frame.
 for(const held of [false,true]){
 if(held)delete ctx.review
 else ctx.review={}

 for(const [act,period] of Object.entries(periods))for(let dir=0;dir<8;dir++){
  const angle=dir*Math.PI/4
  actor.userData={neighborRole:'mountain',actorHeight:1.35,hx:Math.sin(angle),hz:Math.cos(angle),
   act,castMotion:settings[act]||{}}
  const count=held?period*60:180,initial=[],last=[]
  for(let i=0;i<=count;i++){
   const t=i/count*period
   actor.userData.phase=t*(actor.userData.castMotion.speed??100)/100/clips[act]%1
   syncCast(t,0,true,false);mt.root.updateMatrixWorld(true)
   assert(mt.root.visible,'Mountain missing from render pass')
   const label=act+' view '+dir+' orbit '+i+'/'+count
   clouds.forEach((cloud,j)=>{
    if(i===0)initial[j]=cloud.position.clone()
    if(i===count/2)assert(initial[j].distanceTo(cloud.position)>1,label+' stationary cloud')
    if(i===count)assert(initial[j].distanceTo(cloud.position)<1e-4,label+' open orbit')
    if(i){
     const delta=last[j].distanceTo(cloud.position)
     if(!held)assert(delta<4,label+' orbit jump')
     else if(i%5)assert.equal(delta,0,label+' changed between exposures')
     else assert(delta>0&&delta<4*180/(period*12),label+' held orbit jump')
    }
    last[j]=cloud.position.clone()
   })
   for(const {mesh,tree} of peaks){
    inverse.copy(mesh.matrixWorld).invert()
    lobes.forEach((parts,j)=>{
     for(const lobe of parts)assert(!cutsPeak(tree,lobe),label+' cloud '+(j+1)+' intersects '+mesh.geometry.type)
    })
   }
   samples++
  }
 }
 }
 console.log('Mountain clouds cleared both summits in '+samples+' samples across five actions and eight views.')
}
module.exports=checkMountainClouds
if(require.main===module){
 const runtime=process.argv[2]||path.resolve(__dirname,'../../Scribble Animator.app/Contents/Resources/runtime.js')
 checkMountainClouds(fs.readFileSync(runtime,'utf8'))
}
