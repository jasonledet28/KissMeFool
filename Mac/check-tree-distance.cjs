// Compare both levels of detail after the district has baked their transforms.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const THREE=require('./Game/three.min.js')
const bundle=process.argv[2]&&fs.readFileSync(path.join(path.dirname(process.argv[2]),'runtime.js'),'utf8')
function source(name){
 const js=fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')
 if(bundle)assert(bundle.includes(js),'Stale package: '+name)
 return js
}
const district=source('district-runtime')
function section(start,end){
 const a=district.indexOf(start),b=district.indexOf(end,a+1)
 assert(a>=0&&b>a,'Missing '+start)
 return district.slice(a,b)
}
const world={THREE,scene:new THREE.Scene(),TREEHOUSE:{},furnFacing:()=>0}
const items=vm.runInNewContext([
 source('street-art'),source('ink3d'),source('district'),source('montgomery'),source('carroll'),
 source('bodega'),source('block-fixtures'),
 'const T=THREE,tone=3,c=streetKit.pen(tone),masters=new Map(),items=[]',
 section(' function instance(key,create)',' const W=4.3125'),
 section(' function prop(id,x,z,angle',' // Procedural props'),
 section(' function tree(x,z,v,s,y',' // Separate seed'),
 'districtTrees.forEach((v,i)=>{tree(i,1,i,1,0);tree(i,4,i,1.45,0,true)})',
 section(' const batches=new Map(),mirror=', ' // Three zones share'),
 'items.filter(i=>i.distantTree)'
].join('\n'),world)
assert.equal(items.length,12) // five species, including two pear sizes, at two scales
for(const item of items){
 const bounds=[new THREE.Box3(),new THREE.Box3()]
 for(const {batch,matrix,far} of item.parts){
  // Neither tier should bring back the ink waves on the canopy.
  assert.notEqual(batch.mesh.material.color.getHex(),0x302d29,
   `Tree ${item.x} has a dark ink mesh in its ${far?'distant':'near'} model`)
  const box=new THREE.Box3().setFromBufferAttribute(batch.mesh.geometry.attributes.position)
  bounds[+far].union(box.applyMatrix4(matrix))
 }
 const [near,far]=bounds.map(b=>b.getSize(new THREE.Vector3()))
 for(const axis of ['x','y','z']){
  const ratio=far[axis]/near[axis]
  assert(Math.abs(ratio-1)<.04,`Tree ${item.x} changes ${axis} size at distance (ratio ${ratio})`)
 }
 assert(Math.abs(bounds[0].min.y-bounds[1].min.y)<.01,'Trunk lifted off the ground')
}
console.log('Street and park trees keep their dimensions and ground contact through the distance blend.')
