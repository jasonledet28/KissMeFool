// Static posts and panels share the same reversible triangle stream as fire
// escapes. Live signal lamps, hinged gates and independently anchored details
// must keep their own materials and transforms.
const packedFixtureIds=new Set(['board','stop','yield','oneway','noPark','cycle','post','streetPair','bus',
 'fence','chainFence','chainGap','woodFence','stoneFence','roof'])
// A single shaded solid draw plus a separate adjustable ink pass.
const singleFixtureIds=new Set(['hydrant','pot','tub','planter','lamp','globe','lantern','parkLight','dolly','barrier','bollard','steam','weekly','box','bike','pump','swings','playTower','climber','soccerGoal'])
const furnitureIds=new Set(['bench','litter','can','recycle','trolley','blueCart','cone','trafficBarrel','news','postbox',
 'crate','fruit','table','parasol','pretzelCart','iceCreamCart','stoopSale'])
const fixtureCurveRanges=new WeakMap()
// Match the grade fitter in addStreetArt. Any material reaching the ground
// needs its own position buffer for each placement, even on a level street.
function atGrade3(geometry){
 const p=geometry.attributes.position
 for(let i=0;i<p.count;i++)if(p.getY(i)<21)return true
 return false
}
function shareFurniture3(cache,model,o){
 if(!furnitureIds.has(o.artId)||o.edition!=null||!model.userData.blockFixture)return
 const key='furniture:'+JSON.stringify([o.artId,o.tone,o.fixtureKit])
 let fixed=cache.get(key)
 if(!fixed)cache.set(key,fixed=[])
 for(const [i,part] of model.children.entries()){
  if(!part.isMesh||atGrade3(part.geometry))continue
  // Share only the immutable geometry. Selection, tint, transforms and
  // collision data belong to this placement, including editor duplicates.
  if(!fixed[i])fixed[i]=part.geometry
  else if(fixed[i]!==part.geometry){
   part.geometry.dispose()
   part.geometry=fixed[i]
  }
 }
}
// Placed rails outside district instancing lean with a per-placement matrix.
// Keep those matrices and pick targets local, sharing the underlying buffers
// only within this scene. Only the iron drawing scales its feet and finials.
function railMaster3(T,cache,id,opt){
 const key='rail:'+JSON.stringify([id,opt.tone,opt.fixtureKit,
  id==='fence'?opt.footScale:null,id==='fence'?opt.capScale:null])
 if(!cache.has(key))cache.set(key,streetModel3(T,id,opt))
 return cache.get(key).clone()
}
function batchFixture3(T,group,batches,id,opt){
 // Wait for blockFixture to shade the original, non-indexed triangles.
 // Keep the curve ranges so the detail control can still simplify them.
 // Keep hinged gate leaves, table pieces and bike pedals in local space.
 // Each named part retains its own transform when the solid faces merge.
 if(id==='greenWood'||id==='plazaArch'||id==='parkPier'||id==='parkStone'||
    id==='chessTable'||id==='dominoTable'||id==='fountain'||(id==='bike'&&opt.ridePedals)){
  if(opt.studyOutlines)return false
  for(const b of batches.values()){
   const owner=b.anchor||group
   if(!fixtureCurveRanges.has(owner))fixtureCurveRanges.set(owner,[])
   fixtureCurveRanges.get(owner).push(b.curves||[])
  }
  return false
 }
 if(singleFixtureIds.has(id)||furnitureIds.has(id)||(id==='roof'&&!opt.studyOutlines)){
  if(!opt.studyOutlines&&batches.size){
   const ranges=[]
   for(const b of batches.values()){
    if(b.anchor||b.back)return false
    ranges.push(b.curves||[])
   }
   fixtureCurveRanges.set(group,ranges)
  }
  return false
 }
 // Each vehicle body, axle and hinged door owns one local mesh. Keep
 // the canvas signs already attached to the ice cream truck separate.
 if(id!=='compact'&&streetKit.fleet.some(v=>v.id===id)&&typeof batchEscape3==='function'&&!opt.studyOutlines){
  const owners=new Map()
  for(const part of batches.values()){
   const owner=part.anchor||group
   if(!owners.has(owner))owners.set(owner,[])
   owners.get(owner).push(part)
  }
  for(const [owner,parts] of owners){
   batchEscape3(T,owner,parts)
   if(owner!==group){
    const {x,y,z}=owner.position
    owner.children.at(-1).geometry.translate(-x,-y,-z)
   }
  }
  return true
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

// Called after shading and before adding the independently tinted pen marks.
// Weld only corners that share the same material and flat shadow. Copy the two
// endpoint colors so World shadow can still interpolate without rebuilding.
function packLight3(T,group,id,shadows=globalThis.worldShadows){
 const ranges=fixtureCurveRanges.get(group)
 if(!ranges)return
 fixtureCurveRanges.delete(group)
 const children=group.children.filter(m=>m.isMesh)
 for(const child of group.children){
  if(fixtureCurveRanges.has(child))packLight3(T,child,id,shadows)
 }
 if(children.length!==ranges.length||children.some(m=>!m.isMesh||m.material.map||m.material.transparent))return
 // Keep the original triangle order. On furniture, separate the rigid top
 // from any groups the grade fitter may deform after a move or rotation.
 for(let start=0;start<children.length;){
  let end=children.length
  // Keep individual pick extents on carts and steel cans. Their wheels,
  // lettering and lids otherwise expand the box at diagonal angles.
  if(group.userData.binBody==='cart'||group.userData.binBody==='steel')end=start+1
  // Keep each sale in one local solid batch instead of alternating five base and upper draws.
  else if(furnitureIds.has(id)&&id!=='stoopSale'){
   const graded=atGrade3(children[start].geometry)
   end=start+1
   while(end<children.length&&atGrade3(children[end].geometry)===graded)end++
  }
  packShadedRun3(T,group,children.slice(start,end),ranges.slice(start,end),shadows)
  start=end
 }
}
function packShadedRun3(T,group,children,ranges,shadows){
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
 shadows?.bind(mat,'faces')
 for(const m of children){
  group.remove(m)
  m.geometry.dispose()
  m.material.dispose()
 }
 group.add(new T.Mesh(geo,mat))
}
