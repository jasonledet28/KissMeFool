// Exercise actual district coverage, including a camera inside a corner at PS 112.
const assert=require('node:assert/strict'),fs=require('node:fs')
const T=require('./Game/three.min.js')
const source=fs.readFileSync(__dirname+'/district-runtime.js','utf8')
if(process.argv[2])assert(fs.readFileSync(process.argv[2],'utf8').includes(source),'Stale district runtime')
const start=source.indexOf(' const batches=new Map(),mirror=')
assert(start>=0)
const create=Function('T','scene','items','cam','P','window','obstructionInk',
 source.slice(start,source.lastIndexOf('}')))
const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,1.5,.1,200)
const P={},world={districtStats:{}}
const item={m:new T.Group(),x:-45.125,z:35.3,w:4.316666666666667,d:10.7,range:158,house:true}
item.m.position.set(item.x,0,item.z)
for(let i=0;i<2;i++)item.m.add(new T.Group().add(new T.Mesh(new T.BoxGeometry(item.w,9,item.d),new T.MeshBasicMaterial())))
scene.add(item.m)
const update=create(T,scene,[item],cam,P,world,'{}')
function coverage(x,z,dx=1.269,dz=1.481,y=3.285){
 P.x=x;P.z=z
 cam.position.set(x+dx,y,z+dz);cam.lookAt(x,2,z)
 update()
 const [near,far]=item.parts
 assert.equal(near.batch.mesh.count,1)
 assert.equal(far.batch.mesh.count,0)
 return near.batch.cover.array[0]
}
// Actual backing track, yaw atan2(6,7). Frames 40/42 inside, frame 52
// outside but the sightline still crosses the corner. Repeat on recovery.
const path=[[-48.072,38.916],[-48,39],[-47.928,39.084],[-47.57,39.501]]
for(const [x,z] of [...path,...path.slice().reverse()])assert.equal(coverage(x,z),2)
assert.equal(coverage(-48,39,1.269,1.481,5),2)
assert.equal(coverage(-48,39,-1.269,-1.481),1)
assert.equal(coverage(-49.074,37.747),1)
world.labEditing=true
assert.equal(coverage(-48,39),1)
world.labEditing=false
item.m.userData.isPerson=true
assert.equal(coverage(-48,39),1)
item.m.userData.isPerson=false
assert.equal(coverage(-48,39),2)

// Local-space slab clipping gives an independent reference for the separating axes.
const a=source.indexOf(' function blocksDistrictView('),b=source.indexOf(' const blend=',a)
assert(a>=0&&b>a)
const blocked=Function(source.slice(a,b)+';return blocksDistrictView')()
function check(w,d,x,z,X,Z,expected,facing=0){
 const c=Math.cos(facing),s=Math.sin(facing)
 const dx=(X-x)*c+(Z-z)*s,dz=(Z-z)*c-(X-x)*s
 assert.equal(blocked({w,d,facing},-x*c-z*s,x*s-z*c,dx,dz,dx*dx+dz*dz||1),expected,
  JSON.stringify({w,d,x,z,X,Z,facing}))
}
check(2,2,-2,0,0,2,false) // tangent corner
check(2,2,-2,.1,0,2.1,false) // overlapping projections but misses the corner
check(2,2,-2,1,2,1,false) // parallel to the wall
check(2,2,-3,0,-1,0,false) // ends at the wall
check(2,2,0,0,0,0,true)
check(2,2,2,0,2,0,false)
const box=new T.Box3(new T.Vector3(-2,0,-5),new T.Vector3(2,3,5))
for(const facing of [0,.42,-.79,Math.PI/2])for(let i=0;i<360;i++){
 const x=Math.cos(i)*4.1,z=Math.sin(i)*6.9
 const X=x+2.1*Math.cos(i*.4),Z=z+2.1*Math.sin(i*.4)
 const ray=new T.Ray(new T.Vector3(x,1,z),new T.Vector3(X-x,0,Z-z).normalize())
 const hit=ray.intersectBox(box,new T.Vector3())
 check(4,10,x,z,X,Z,!!hit&&hit.distanceTo(ray.origin)<2.1,facing)
}
assert(blocked({r:.5},1,.2,2,0,4))
assert(!blocked({r:.5},1,.6,2,0,4))
assert(!blocked({r:.5},-.1,0,2,0,4))
console.log('District camera · PS 112, recovery, edit and person exclusions, 1440 oriented sightlines and fixture clearance passed')
