// node Mac/check-carroll.cjs [path/to/packaged/runtime.js]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const T=require('./Game/three.min.js')
const bundle=process.argv[2]&&fs.readFileSync(process.argv[2],'utf8')
const park=bundle&&fs.readFileSync(path.join(path.dirname(process.argv[2]),'Park.html'),'utf8')
const code=['street-art','district','ink3d','bodega','montgomery','carroll','corner','blocks','district-runtime'].map(name=>{
 const js=fs.readFileSync(__dirname+'/'+name+'.js','utf8')
 if(bundle)assert((name==='blocks'?park:bundle).includes(js),'Stale '+name)
 return js
}).join('\n')
const {makeCornerFront,districtDefaults,districtLot,compactCatalog,carrollShops,carrollParcels,
 onInkBlock,carrollFence,streetKit,hasDistantShop,montgomeryParcels}=Function('THREE',code+
 '\nreturn {makeCornerFront,districtDefaults,districtLot,compactCatalog,carrollShops,carrollParcels,onInkBlock,carrollFence,streetKit,hasDistantShop,montgomeryParcels}')(T)
const {lots,trees}=compactCatalog(require('./Game/catalog.json'))
// Engine 3's bay runs from x=18 to 172 in the 242-unit facade.
const engine=lots[73],tree=trees[37]
assert.equal(districtLot(engine),'firehouse')
assert.equal(tree.v,6)
assert.equal(tree.z,-3.25)
assert(!tree.deleted)
assert(tree.x>engine.x+(172-128)*engine.w/242+.3&&tree.x<engine.x+engine.w/2)
assert(trees[39].x-tree.x>=2)
const ids=new Set(),shops=new Set()
lots.forEach((l,i)=>{
 if(l.deleted||!(l.x>-109.4&&l.x<-19.7&&l.z>-46.75&&l.z<0))return
 ids.add('B'+i)
 const id=districtLot(l)
 if(streetKit.building(id,districtDefaults[id]).shop)shops.add(id)
})
assert.deepEqual(carrollParcels,ids)
assert.deepEqual(carrollShops,shops)
assert.equal(ids.size,36)
for(const key of ids)assert(!montgomeryParcels.has(key))
for(const [x,z,inside] of [[-103,-40,true],[-26,-4,true],[-26,4,true],[-25,0,false],[-23,-27,false],[-110,-7,false],[-60,-46,false]])
 assert.equal(onInkBlock(x,z),inside)
const lot={front:-27.65,nx:1,z0:-32.6125,z1:-23.375,grp:new T.Group()}
carrollFence(T,lot,(x,z)=>.03*x+.018*z,streetKit.pen(3))
const wall=lot.grp.children[0],mesh=wall.children[0]
assert.equal(wall.children.length,1)
assert(mesh.geometry.attributes.position.count/3<=192)
const bases=mesh.geometry.attributes.inkBase,clearance=70-6 // gate half-width less the existing post radius
for(let i=0;i<bases.count;i+=3){
 const a=[0,1,2].map(j=>bases.getX(i+j))
 assert(Math.min(...a)>=clearance||Math.max(...a)<=-clearance,'Ink across the gate')
}
const count=m=>(m.geometry.index||m.geometry.attributes.position).count/3
const sample=(g,i)=>['position','inkBase','color'].map(key=>g.attributes[key].array.slice(i*3,i*3+3).join()).join()
let nearTotal=0,farTotal=0
for(const id of shops)for(let tone=0;tone<4;tone++){
 assert(hasDistantShop(id))
 const group=new T.Group(),far=new T.Group(),map=new Map()
 const texture=src=>{
  if(!map.has(src))map.set(src,new T.Texture())
  return map.get(src)
 }
 makeCornerFront(group,{artId:id,tone,kit:districtDefaults[id],w:4.3125,d:10.7,x:0,z:0,blockStyle:true},texture,0,'brick',true,far)
 const near=group.children[0],doors=near.children.filter(m=>m.userData.hinge)
 assert.equal(doors.length,id==='sole'?2:0)
 const art=o=>o.children.find(m=>m.material?.map&&m.material.side===T.DoubleSide&&m.geometry.attributes.position.count>6)
 assert.equal(art(near).material.map,art(far).material.map)
 for(const k of ['position','uv']){
  const a=art(near).geometry.attributes[k],b=art(far).geometry.attributes[k]
  assert.deepEqual(b.array.subarray(0,a.array.length),a.array,id)
  assert.equal(b.count-a.count,6*doors.length)
 }
 const ink=o=>o.children.find(m=>m.geometry?.attributes.inkBase).geometry
 const src=ink(near),dst=ink(far)
 const samples=new Set(Array.from({length:src.attributes.position.count},(_,i)=>sample(src,i)))
 for(let i=0;i<dst.attributes.position.count;i++)assert(samples.has(sample(dst,i)),id)
 const triangles=far.children.reduce((sum,m)=>sum+count(m),0)
 assert.equal(far.children.length,3)
 assert(triangles<=450,id+' '+triangles)
 if(tone===3){
  near.traverse(m=>{if(m.isMesh)nearTotal+=count(m)})
  farTotal+=triangles
 }
}
console.log(ids.size+' parcels, '+shops.size+' shops × 4 palettes, open gate. Shop fronts '+nearTotal+' close / '+farTotal+' distant triangles.')
