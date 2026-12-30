// node Mac/check-collection.cjs [path/to/Resources]
// This uses only a scratch editor store and a disposable playtest store.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm')
const T=require('./Game/three.min.js')
const source=f=>fs.readFileSync(path.join(__dirname,f),'utf8')
const script=f=>source(f+'.js')
const read=f=>fs.readFileSync(path.join(process.argv[2],f),'utf8')
const files=['collectible-toys','display-furniture','display-collection']
const extract=(str,a,b)=>{
 const i=str.indexOf(a),j=str.indexOf(b,i+1)
 assert(i>=0&&j>i,a)
 return str.slice(i,j)
}
const lab=script('editor'),game=script('runtime')
const map=new Map(),localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)}
const ctx=vm.createContext({localStorage})
ctx.window=ctx
vm.runInContext(files.map(script).join('\n'),ctx)
const {ScribbleToys:figures,ScribbleFurniture:furniture,ScribbleCollection:collection}=ctx
const ids=figures.items.map(t=>t.id)
assert.equal(ids.length,100)
assert.equal(furniture.items.length,12)
for(const catalog of [figures,furniture]){
 const shapes=new Set()
 assert.equal(new Set(catalog.items.map(a=>a.id)).size,catalog.items.length)
 assert.equal(new Set(catalog.items.map(a=>a.name)).size,catalog.items.length)
 for(const a of catalog.items){
  assert(a.name&&a.detail&&a.series&&a.id)
  const mesh=catalog.make(T,a),geom=mesh.geometry
  assert(mesh.isMesh&&geom.attributes.color&&mesh.material.vertexColors)
  const bounds=new T.Box3().setFromObject(mesh),size=bounds.getSize(new T.Vector3())
  assert(Math.abs(bounds.min.y)<1e-5&&size.x<=1.001&&size.y<=1.001&&size.z<=1.001,a.name)
  assert(size.x>.2&&size.y>.4&&size.z>.15,a.name)
  const sample=geom.attributes.position
  const points=Array.from({length:50},(_,i)=>sample.getY(Math.floor(sample.count*i/50)))
  shapes.add([sample.count,...size.toArray(),...points].join(','))
  if(catalog===furniture){
   const d={furniture:a.id,toy:ids[0]},pair=collection.stand(T,d)
   pair.updateMatrixWorld(true)
   const toy=new T.Box3().setFromObject(pair.children[0])
   assert(Math.abs(bounds.max.y-a.height)<1e-4&&Math.abs(toy.min.y-a.height)<1e-4,a.name)
   assert(toy.max.y<1.5)
   pair.position.set(2.74,0,-3.5+.59);pair.rotation.y=-.14
   const placed=new T.Box3().setFromObject(pair)
   assert(placed.min.x>2.08&&placed.max.x<3.5&&placed.min.z>-3.5&&placed.max.z<-2.3,a.name)
  }
 }
 assert.equal(shapes.size,catalog.items.length,'Each design should have its own geometry')
}
// The real editor and Playtest pass only IDs to one another.
vm.runInContext(extract(lab,'window.savePlayEdits=','function change('),ctx)
const d={furniture:furniture.items[0].id,toy:ids[12]}
collection.apply(d)
assert.equal(collection.read().toy,d.toy)
assert.equal(collection.wins().length,0)
assert(!ctx.savePlayEdits({clawPrizes:['not-a-prize']}))
assert(ctx.savePlayEdits({clawPrizes:[ids[3],ids[5],ids[5]]}))
assert(ctx.savePlayEdits({clawPrizes:[ids[1]]}))
ctx.data={}
vm.runInContext(extract(lab,'try{data.clawPrizes=','data.editorBuild=labBuild'),ctx)
assert.deepEqual([...ctx.data.clawPrizes],[ids[3],ids[5],ids[1]])
const park=vm.createContext({ScribbleCollection:collection,labEditBridge:true,data:ctx.data,
 MH:{save(k,v){assert.equal(k,'arcade.claw.won');assert.equal(v[1],ids[5])}},
 webkit:{messageHandlers:{studio:{postMessage(m){assert.equal(m.request,-2);assert(ctx.savePlayEdits(m.worldEdit))}}}}})
park.window=park
vm.runInContext(extract(game,'window.homeDisplay=ScribbleCollection','window.gameSound.configure(data)'),park)
assert.equal(park.homeDisplay.toy,d.toy)
park.saveClawPrizes(ids)
assert.equal(collection.wins().length,100)
assert.equal(collection.read().furniture,d.furniture)
collection.apply(null)
assert.equal(collection.read(),null)
assert.equal(collection.wins().length,100)
assert.equal(map.size,2)
if(process.argv[2]){
 const editor=read('editor.js'),runtime=read('runtime.js')
 for(const f of files){
  assert(editor.includes(script(f)),f)
  assert(runtime.includes(script(f)),f)
 }
 assert(editor.includes(script('collection-shop')))
 assert.equal(read('collection-shop.css'),source('collection-shop.css'))
 assert(read('navigation.js').includes('Furniture & Collectibles'))
 assert(runtime.includes('ScribbleCollection.stand(THREE,globalThis.homeDisplay)'))
 new vm.Script(editor);new vm.Script(runtime)
}
console.log('Collectibles · 100 sculpts, 12 furniture fits, editor persistence, prize merging and Playtest handoff passed')
