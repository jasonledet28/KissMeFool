// node Mac/check-construction.cjs [path/to/packaged/Park.html]
// Exercise the actual Three geometry and repair timeline. Canvas operations
// are counted, not rasterized. Byte totals exclude driver and JS overhead.
const T=require('./Game/three.min.js')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const files=['construction-meshes.js','construction-kit.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8').trim())
if(process.argv[2]){
  const park=fs.readFileSync(process.argv[2],'utf8')
  for(const src of files)assert(park.includes(src),'Stale packaged construction code')
}
let cleared=0
const context={clearRect(){cleared++}}
for(const fn of ['save','restore','translate','scale','rotate','beginPath','arc','fill','stroke'])context[fn]=()=>{}
const document={createElement(type){
  assert.equal(type,'canvas')
  return {getContext(type){assert.equal(type,'2d');return context}}
}}
const api=Function('document','Path2D',files.join('\n')+'\nreturn {constructionKit,constructionMeshes,constructionNest,pigeonRepairPreset,constructionGum}')(document,class {})
const shadows={bind(m,mode){assert.equal(mode,'faces');m.userData.lit=true}}
function buffers(root){
  const set=new Set()
  root.traverse(m=>{
    if(!m.isMesh)return
    for(const attr of [m.geometry.index,...Object.values(m.geometry.attributes),m.instanceMatrix]){
      if(!attr)continue
      assert(attr.array.every(Number.isFinite))
      set.add(attr.array.buffer)
    }
    if(!m.material.map){
      assert(m.material.userData.lit)
      const {position,color,unshaded}=m.geometry.attributes
      assert.equal(position.count,color.count)
      assert.equal(color.count,unshaded.count)
      assert(color.normalized&&unshaded.normalized)
    }
  })
  return set
}
const bytes=set=>[...set].reduce((s,b)=>s+b.byteLength,0)
const p=api.pigeonRepairPreset,scene=new T.Scene()
const handful=api.constructionGum(T,shadows)
scene.add(handful.root)
assert(handful.root.isInstancedMesh)
assert.equal(handful.root.count,5)
const storage=handful.root.instanceMatrix.array
const widths=[0,.5,1].map(t=>{
  handful.update(t)
  assert.equal(handful.root.instanceMatrix.array,storage)
  assert(storage.every(Number.isFinite))
  const x=Array.from({length:5},(_,i)=>storage[i*16+12])
  return Math.max(...x)-Math.min(...x)
})
assert(widths[1]>widths[0]&&widths[0]===widths[2])
// Scrubbing back to the toss must reproduce the same five pieces.
handful.update(.5)
const mid=storage.slice()
handful.update(.85)
handful.update(.5)
assert.deepEqual(storage,mid)
const dimensions=new T.Vector3(),transform=new T.Matrix4(),shapes=new Set()
for(let i=0;i<5;i++){
  handful.root.getMatrixAt(i,transform)
  dimensions.setFromMatrixScale(transform)
  shapes.add(dimensions.toArray().map(n=>n.toFixed(2)).join(','))
}
assert(shapes.size>1,'Gum pieces need varied proportions')
console.log('One five-piece gum throw, buffer bytes',bytes(buffers(handful.root)))
handful.dispose()
assert.equal(scene.children.length,0)
const nest=api.constructionNest(T,{x:1,y:2,z:3},shadows)
const bare=nest.userData.bare,full=nest.geometry.attributes.position.count
assert(bare>0&&bare<full&&bare%3===0&&full%3===0)
console.log('Nest triangles bare/repaired and buffer bytes',bare/3,full/3,bytes(buffers(nest)))
nest.geometry.dispose();nest.material.dispose()
// A different build can supply its own scale, start, cadence and direction
// without creating a mission, a guide or a nest.
const other=api.constructionKit(T,{scale:2,catchAt:.2,interval:1.2,beats:[1,-1]},shadows)
assert.equal(other.finishAt,1.4)
assert.equal(other.root.scale.x,2/300)
other.sample(.1);assert(!other.root.visible)
other.sample(.6);assert(other.root.visible)
other.dispose()
const pool=api.constructionMeshes(T,shadows)
pool.begin()
for(let j=0;j<96;j++){pool.puff(1,2,3,5,j%2);pool.chip(1,2,3,4,.5)}
pool.end()
const counts=pool.root.children.filter(m=>m.isInstancedMesh).map(m=>m.count)
assert.deepEqual(counts,[36,36,40])
// One cream fill and a single rear shadow. No face-by-face tint changes.
const dust=pool.root.children.filter(m=>m.name.startsWith('Dust'))
function uniformTint(attr){
  const rgb=attr.array.slice(0,3)
  assert(attr.array.every((v,i)=>v===rgb[i%3]),'Dust should not show shaded facets')
  return rgb
}
const [front,rear]=dust.map(m=>m.geometry.attributes)
assert.deepEqual(uniformTint(front.unshaded),uniformTint(rear.unshaded))
assert.deepEqual(uniformTint(front.color),uniformTint(front.unshaded))
assert.notDeepEqual(uniformTint(rear.color),uniformTint(front.color))
pool.begin();pool.end();assert(!pool.root.visible);pool.dispose()
for(let run=0;run<2;run++){
  const kit=api.constructionKit(T,p,shadows)
  assert.equal(Math.round(kit.duration*1000),5190);assert.equal(kit.finishAt,3.04)
  scene.add(kit.root)
  const initial=buffers(kit.root),resources=new Map(),map=kit.marks.material.map
  kit.root.traverse(m=>{
    if(!m.isMesh)return
    for(const obj of [m.geometry,m.material,m.material.map,m.isInstancedMesh&&m]){
      if(!obj||resources.has(obj))continue
      resources.set(obj,0);obj.addEventListener('dispose',()=>resources.set(obj,resources.get(obj)+1))
    }
  })
  const peak={draws:0,triangles:0,matrices:0,puffs:0,chips:0}
  const start=map.version,first=cleared
  let swings=0,tool=false
  for(let j=0;j<=Math.ceil(kit.duration*60);j++){
    const t=j/60
    kit.sample(t)
    const version=map.version
    kit.sample(t)
    assert.equal(map.version,version,'Duplicate lettering upload')
    let triangles=0,draws=0,matrices=0,puffs=0,chips=0,hammer=false
    kit.root.traverseVisible(m=>{
      if(!m.isMesh)return
      draws++
      const count=m.isInstancedMesh?m.count:1
      triangles+=(m.geometry.index||m.geometry.attributes.position).count*count/3
      if(m.isInstancedMesh){
        assert(count>0&&count<=m.instanceMatrix.count)
        assert.equal(m.instanceMatrix.updateRange.count,16*count)
        matrices+=count*64
        if(m.name==='Wood chips')chips+=count
        else puffs+=count
      }else if(m!==kit.marks)hammer=true
    })
    if(hammer&&!tool)swings++
    tool=hammer
    for(const [k,n] of Object.entries({draws,triangles,matrices,puffs,chips}))peak[k]=Math.max(peak[k],n)
  }
  assert.equal(swings,p.beats.length)
  assert(!kit.root.visible)
  assert(peak.draws<=5&&peak.puffs<=72&&peak.chips<=40&&peak.triangles<=8130)
  const uploads=map.version-start
  assert(uploads>0&&uploads===cleared-first&&uploads<=Math.ceil(24*(kit.finishAt-p.catchAt+1.12))+1)
  for(const layer of ['smoke','chips','hammer','marks']){
    kit.sample(p.catchAt+.42,layer)
    const names=[]
    kit.root.traverseVisible(m=>{if(m.isMesh)names.push(m.name)})
    assert(names.length>0&&names.every(n=>({smoke:/Dust/,chips:/chips/,hammer:/hammer/,marks:/lettering/})[layer].test(n)),layer)
  }
  const after=buffers(kit.root)
  assert(initial.size===after.size&&[...initial].every(b=>after.has(b)))
  const rgba=map.image.width*map.image.height*4
  if(!run)console.log({peak,swings,bytes:bytes(initial),rgba,uploads,uploadBytes:rgba*uploads,disposables:resources.size})
  kit.dispose()
  assert.equal(scene.children.length,0)
  for(const n of resources.values())assert.equal(n,1,'Expected one dispose event per shared resource')
}
console.log('Two complete repair timelines, component isolation, pool reuse and disposal passed')
