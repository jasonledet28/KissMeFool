// Run with node Mac/check-storefront-distance.cjs [path/to/packaged/runtime.js]
const assert=require('node:assert/strict'),fs=require('node:fs')
const T=require('./Game/three.min.js')
const bundle=process.argv[2]&&fs.readFileSync(process.argv[2],'utf8')
const code=['street-art','district','ink3d','bodega','montgomery','corner'].map(name=>{
 const js=fs.readFileSync(__dirname+'/'+name+'.js','utf8')
 if(bundle)assert(bundle.includes(js),'Stale '+name)
 return js
}).join('\n')
const {makeCornerFront,districtDefaults,montgomeryShops,firstShops,secondShops}=Function('THREE',code+
 '\nreturn {makeCornerFront,districtDefaults,montgomeryShops,firstShops,secondShops}')(T)
const count=o=>(o.geometry.index||o.geometry.attributes.position).count/3
const keys=a=>{
 const out=[]
 for(let i=0;i<a.position.count;i++)out.push(['position','color','inkBase'].map(k=>a[k].array.slice(3*i,3*i+3).join()).join())
 return out
}
let close=0,distant=0,bytes=0
const shops=new Set([...montgomeryShops,...firstShops,...secondShops])
for(const id of shops)for(let tone=0;tone<4;tone++){
 const parent=new T.Group(),far=new T.Group(),maps=new Map()
 const texture=src=>{
  if(!maps.has(src))maps.set(src,new T.Texture())
  return maps.get(src)
 }
 const o={artId:id,tone,kit:districtDefaults[id],w:4.3125,d:10.7,x:0,z:0,blockStyle:true}
 makeCornerFront(parent,o,texture,0,'brick',true,far)
 const near=parent.children[0]
 assert(near.position.equals(far.position)&&near.scale.equals(far.scale),id)
 const panel=wall=>wall.children.find(m=>m.isMesh&&m.material.map&&m.material.side===T.DoubleSide&&!m.name&&m.geometry.attributes.position.count>6)
 const a=panel(near),b=panel(far)
 assert.equal(a.material.map,b.material.map,id)
 assert.equal(b.material.map.minFilter,T.LinearMipmapLinearFilter)
 assert(b.material.map.generateMipmaps)
 // All panel samples (including sign and upper windows) stay at the
 // exact same XYZ and UV coordinates through the coverage transition.
 for(const key of ['position','uv']){
  const src=a.geometry.attributes[key].array
  const dst=b.geometry.attributes[key].array
  assert.deepEqual(dst.subarray(0,src.length),src,id)
  assert.equal(dst.length-src.length,['soda209','gallery','antiqueShop','socksShop','skateShop'].includes(id)?6*a.geometry.attributes[key].itemSize:0,id)
 }
 assert.equal(near.children.filter(m=>m.userData.hinge).length,['soda209','gallery','antiqueShop','socksShop','skateShop'].includes(id)?1:0)
 const ink=wall=>wall.children.find(m=>m.geometry?.attributes.inkBase)
 const samples=new Set(keys(ink(near).geometry.attributes))
 for(const v of keys(ink(far).geometry.attributes))assert(samples.has(v),id+' changed pen pressure or stroke position')
 assert(count(ink(far))<count(ink(near))*.4,id)
 assert.equal(far.children.length,id==='antiqueShop'?4:3,id)
 const total=far.children.reduce((sum,m)=>sum+count(m),0)
 assert(total<=450,id+' distant front '+total)
 // A redundant coloured backing can erase lettering when the depth
 // buffer rounds two surfaces to the same value. Check the panel centre.
 if(id!=='midCup'){
  for(const wall of [near,far]){
   const trim=wall.children.find(m=>m.geometry?.attributes.unshaded)
   const ray=new T.Raycaster(new T.Vector3(125,far.position.y/far.scale.x-150,40),new T.Vector3(0,0,-1))
   assert.equal(ray.intersectObject(trim).length,0,id+' extra fill behind sign')
  }
 }
 if(tone===3){
  near.traverse(m=>{if(m.isMesh)close+=count(m)})
  distant+=total
  for(const m of far.children)if(m.geometry!==a.geometry)
   for(const attr of Object.values(m.geometry.attributes))bytes+=attr.array.byteLength
 }
}
console.log(shops.size+' shop fronts × 4 palettes. Shared sign art and exact pen samples passed. Close '+close+', distant '+distant+' triangles, '+bytes+' extra attribute bytes.')
