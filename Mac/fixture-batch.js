// Static posts and panels share the same reversible triangle stream as fire
// escapes. Live signal lamps, hinged gates and independently anchored details
// must keep their own materials and transforms.
const packedFixtureIds=new Set(['stop','yield','oneway','noPark','cycle','post','streetPair','bus',
 'fence','chainFence','chainGap','woodFence','stoneFence'])
const fixtureLightIds=new Set(['lamp','globe','lantern','parkLight'])
const lightCurveRanges=new WeakMap()
function batchFixture3(T,group,batches,id,opt){
 // Lamps get a directional palette from blockFixture. Keep only the curve
 // ranges until it has shaded the original, non-indexed triangle stream.
 if(fixtureLightIds.has(id)){
  if(!opt.studyOutlines&&batches.size){
   const ranges=[]
   for(const b of batches.values()){
    if(b.anchor||b.back)return false
    ranges.push(b.curves||[])
   }
   lightCurveRanges.set(group,ranges)
  }
  return false
 }
 if(!packedFixtureIds.has(id)||typeof batchEscape3!=='function'||!batches.size)return false
 for(const b of batches.values())if(b.anchor||b.leafBase)return false
 batchEscape3(T,group,batches)
 // A painted fixture has exact 8-bit palette colors. Leave any custom
 // floating-point paint intact rather than approximating an authored tint.
 for(const mesh of group.children){
  if(!mesh.isMesh||!mesh.material.vertexColors)continue
  const g=mesh.geometry,a=g.attributes.color.array,bytes=new Uint8Array(a.length)
  let exact=true
  for(let i=0;i<a.length;i++){
   bytes[i]=Math.round(a[i]*255)
   if(Math.fround(bytes[i]/255)!==a[i]){exact=false;break}
  }
  if(exact)g.setAttribute('color',new T.BufferAttribute(bytes,3,true))
 }
 return true
}

// Called on one fresh lamp before adding its independently tinted pen marks.
// Weld only corners that share the same material and flat shadow. Copy the two
// endpoint colors so World shadow can still interpolate without rebuilding.
function packLight3(T,group,id){
 const ranges=lightCurveRanges.get(group)
 if(!ranges)return
 lightCurveRanges.delete(group)
 const children=group.children.slice()
 if(children.length!==ranges.length||children.some(m=>!m.isMesh||m.material.map||m.material.transparent))return
 const positions=[],colors=[],base=[],indices=[],curves=[]
 for(const [i,m] of children.entries()){
  const {position,color,unshaded}=m.geometry.attributes
  const p=position.array,fill=color?.array,plain=unshaded?.array
  const rgb=m.material.color.toArray().map(x=>Math.round(x*255))
  const offset=positions.length
  for(const {start,pattern} of ranges[i])curves.push({start:start+indices.length,pattern})
  for(let j=0;j<p.length;j+=3){
   const x=p[j],y=p[j+1],z=p[j+2]
   const r=fill?fill[j]:rgb[0],g=fill?fill[j+1]:rgb[1],b=fill?fill[j+2]:rgb[2]
   const limit=Math.max(offset,positions.length-72)
   let q=positions.length-3
   while(q>=limit&&(positions[q]!==x||positions[q+1]!==y||positions[q+2]!==z||
     colors[q]!==r||colors[q+1]!==g||colors[q+2]!==b))q-=3
   if(q<limit){
    q=positions.length
    positions.push(x,y,z)
    colors.push(r,g,b)
    if(plain)base.push(plain[j],plain[j+1],plain[j+2])
    else base.push(...rgb)
   }
   indices.push(q/3)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.BufferAttribute(new Uint8Array(colors),3,true))
 geo.setAttribute('unshaded',new T.BufferAttribute(new Uint8Array(base),3,true))
 geo.setIndex(indices)
 if(curves.length&&typeof detailControl!=='undefined')detailControl.bind(geo,curves)
 const mat=new T.MeshBasicMaterial({vertexColors:true})
 globalThis.worldShadows?.bind(mat,'faces')
 for(const m of children){
  group.remove(m)
  m.geometry.dispose()
  m.material.dispose()
 }
 group.add(new T.Mesh(geo,mat))
}
