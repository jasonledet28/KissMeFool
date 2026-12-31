// Walk the real district batches in both directions. A triangle count alone
// cannot detect a hard swap, a missing tier or a pen stroke that moves.
const assert=require('node:assert/strict')
module.exports=function checkBodegaDistance(T,group,district){
 const [near,far]=group.children.map(t=>t.getObjectByName('Bodega ink').geometry.attributes)
 function sample(attrs,i){
  return ['position','inkBase','color'].flatMap(key=>Array.from(attrs[key].array.subarray(i*3,i*3+3))).join()
 }
 const samples=new Set(Array.from({length:near.position.count},(_,i)=>sample(near,i)))
 assert(far.position.count>0&&far.position.count<=3*70)
 for(let i=0;i<far.position.count;i++)assert(samples.has(sample(far,i)),'Distant pen drifted from the original')
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1.5,.1,200)
 const item={m:group,x:0,z:0,w:4.61875,d:10.7,range:158,house:true,blockStyle:true}
 scene.add(group)
 const start=district.indexOf(' const batches=new Map(),mirror=')
 assert(start>=0)
 const update=Function('T','scene','items','cam','P','window','obstructionInk',
  district.slice(start,district.lastIndexOf('}')))(T,scene,[item],camera,{x:0,z:8},{districtStats:{}},'{}')
 const ink=item.parts.filter(p=>p.batch.mesh.geometry.attributes.inkBase)
 assert.equal(ink.filter(p=>p.far).length,1)
 assert.equal(ink.filter(p=>!p.far).length,2)
 // Distant fragments use the negative side of the same dither threshold.
 const coverage=({batch,far})=>{
  if(!batch.mesh.count)return 0
  const amount=batch.cover.array[0]
  assert(far?amount<0:amount>0,'Wrong side of the district coverage mask')
  return Math.abs(amount)
 }
 const path=[],steps=400
 for(let i=0;i<=steps;i++){
  camera.position.set(0,2,12+i*.05)
  update()
  const amounts=ink.map(coverage)
  const a=amounts[ink.findIndex(p=>!p.far)],b=amounts[ink.findIndex(p=>p.far)]
  assert(Math.abs(a+b-1)<1e-6,'Ink coverage gap or overlap')
  assert(ink.every((p,j)=>amounts[j]===(p.far?b:a)))
  if(i)assert(b>=path[i-1]&&b-path[i-1]<.016,'Abrupt distance change')
  path.push(b)
 }
 // The 17–22 blend left speckled signs in the opposite sidewalk view.
 assert.equal(path[(26-12)*20],0,'Keep the storefront intact across the street')
 assert.equal(path.at(-1),1)
 const distant=ink.find(p=>p.far)
 for(let i=steps;i>=0;i--){
  camera.position.z=12+i*.05
  update()
  assert.equal(coverage(distant),path[i])
 }
 console.log('Bodega ink · exact pen samples and continuous coverage over 802 approach and retreat frames')
}
