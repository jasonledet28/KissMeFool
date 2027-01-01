// Run against the packaged opening scene. Visual orbit and repair checks
// still belong in the Pigeon tutorial walk.
const fs=require('node:fs'),assert=require('node:assert/strict'),T=require('./Game/three.min.js')
const park=fs.readFileSync(process.argv[2]||'Scribble Animator.app/Contents/Resources/Park.html','utf8')
const kit=park.indexOf('function constructionNest('),mission=park.indexOf('const MH={',kit)
const start=park.indexOf('const rebuild=(()=>{'),end=park.indexOf('  function start(done)',start)
assert(kit>=0&&mission>kit&&start>mission&&end>start)
assert.doesNotMatch(park,/nestFront\(|NEST\.rim|drawNest\(/)
const scene=new T.Scene(),nest={x:3,y:2,z:-1,fixed:false}
const sync=Function('THREE','NEST','scene','globalThis',park.slice(kit,mission)+park.slice(start,end)+'return syncNest})();return rebuild')(
 T,nest,scene,{worldShadows:{bind(mat,kind){mat.userData.shading=kind}}})
sync()
const mesh=nest.m,g=mesh.geometry,bare=g.drawRange.count
assert.equal(mesh.material.userData.shading,'faces')
assert.equal(mesh.material.map,null)
assert.deepEqual(mesh.position.toArray(),[3,2,-1])
for(const key of ['position','color','unshaded']){
 const attr=g.attributes[key]
 assert.equal(attr.count,g.attributes.position.count)
 assert(attr.array.every(Number.isFinite))
}
mesh.updateMatrixWorld()
function surface(x,z){
 const ray=new T.Raycaster(new T.Vector3(nest.x+x,nest.y+1,nest.z+z),new T.Vector3(0,-1,0))
 return ray.intersectObject(mesh)[0].point.y-nest.y
}
const seat=surface(.01,.01)
assert(seat>.27&&seat<.305,'Seat must support Pigeon')
for(const fixed of [false,true,false,true]){
 nest.fixed=fixed;sync()
 assert.equal(scene.children.length,1)
 assert.equal(nest.m.geometry,g)
 assert.equal(g.drawRange.count,fixed?g.attributes.position.count:bare)
 assert.equal(surface(.01,.01),seat)
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6+.01
  assert(surface(.46*Math.cos(a),.46*Math.sin(a))>seat+.021,'Raised rim in every direction')
 }
}
assert(bare<g.attributes.position.count,'Repair adds gum')
console.log('Pigeon nest · hollow seat, solid rim and reusable repair mesh passed')
