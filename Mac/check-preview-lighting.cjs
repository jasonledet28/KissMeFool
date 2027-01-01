// node Mac/check-preview-lighting.cjs path/to/Contents/Resources
// Compare packed meshes and shader inputs before camera projection.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const T=require('./Game/three.min.js'),root=process.argv[2]||'Scribble Animator.app/Contents/Resources'
const read=name=>fs.readFileSync(path.join(root,name+'.js'),'utf8')
const editor=read('editor'),runtime=read('runtime')
function between(text,start,end){
 const a=text.indexOf(start),b=text.indexOf(end,a+1)
 assert(a>=0&&b>a,start)
 return text.slice(a,b)
}
const shared=between(editor,'const districtDefaults=','const streetTabs=')
assert(runtime.includes(shared.trim()),'Editor and game must use the same street models')
const lighting=between(editor,'function reviewLighting(','function reviewBuilding(')
const settings={worldShadow:50,bodegaColor:'dark',bodegaOpacity:85,bodegaWeight:98}
const api=Function('localStorage','gameToolsKey',shared+'\n'+lighting+
 '\nreturn {reviewLighting,reviewFixture,streetKit,streetModel3,streetLook,blockFixture,hasBlockFixture}')(
 {getItem:()=>JSON.stringify(settings)},'test')
const ids=api.streetKit.list.map(row=>row.id).filter(api.hasBlockFixture)
assert.equal(ids.length,56)
for(const id of ['guard','shrub','roof','plazaArch','greenWood'])assert(ids.includes(id),id)
for(const id of ['crate','fruit','table','parasol','pretzelCart','iceCreamCart','stoopSale','chessTable','dominoTable','fountain','dolly','barrier','bollard','steam','weekly','box','bike','pump','swings','playTower','climber','soccerGoal'])assert(ids.includes(id),id)
const light=api.reviewLighting(T)
const bindings=new Set()
function snapshot(model){
 const rows=[]
 model.traverse(m=>{
  if(!m.isMesh)return
  const {geometry:g,material:mat}=m
  assert(g.attributes.position.array.every(Number.isFinite),'Non-finite fixture position')
  assert.notEqual(mat.side,T.BackSide,'Study shell in matched view')
  const shader={uniforms:{},vertexShader:'#include <color_vertex>',fragmentShader:'#include <color_fragment>'}
  mat.onBeforeCompile(shader)
  const u=shader.uniforms
  if(g.attributes.unshaded||u.leafBase){
   assert.equal(u.worldShade.value,.5)
   bindings.add(u.leafBase?'canopy':'faces')
  }
  if(g.attributes.inkBase){
   assert.equal(u.bodegaTint.value,0)
   assert.equal(u.bodegaWidth.value,.98)
   assert.equal(u.bodegaAlpha.value,.85)
   bindings.add('ink')
  }
  rows.push([mat.color.getHex(),u.leafBase?.value.getHex(),g.index?.array,
   Object.entries(g.attributes).map(([key,a])=>[key,a.normalized,a.array])])
  g.dispose();mat.dispose()
 })
 return rows
}
for(const id of ids)for(let tone=0;tone<4;tone++){
 const opts=api.streetLook(id,tone)
 const view=api.reviewFixture(T,id,opts,light)
 assert(view.userData.blockFixture,id)
 const game=api.streetModel3(T,id,{tone,worldShadows:light.shadows})
 api.blockFixture(T,game,id,api.streetKit.colors(tone),light.shadows)
 assert.deepEqual(snapshot(view),snapshot(game),id+' tone '+tone)
}
assert.deepEqual([...bindings].sort(),['canopy','faces','ink'])
assert(!api.hasBlockFixture('stop'))
assert(!api.hasBlockFixture('cart'))
console.log(ids.length+' matched fixture previews × four palettes, surface colors, canopy shadows and ink passed')

// A fixed camera far plane can clip a whole ramp while still yielding a
// valid PNG. Project the bounds through the actual packaged tile camera.
const tile=between(editor,'async function renderBuildingTile(','function startBuildingTiles(')
const frame=Function('T','model','view',
 between(editor,'function frameBuilding(','function buildingImageURL(')+
 between(tile,'const camera=new T.PerspectiveCamera','renderer.render(scene,camera)')+
 'camera.updateMatrixWorld();return camera')
const canvas={getContext:()=>new Proxy({measureText:()=>({width:40})},{get:(o,k)=>o[k]??(()=>{})})}
const make=Function('document','Path2D',shared+'\nreturn streetModel3')({createElement:()=>canvas},class {})
for(const id of ['iceCream','lotCourt','fence',...Object.keys(api.streetKit.skateParts)]){
 const model=make(T,id,{tone:3})
 const view=id==='iceCream'?{yaw:-24}:id==='lotCourt'?{pitch:55}:id==='fence'?{}:{pitch:26,yaw:32}
 const camera=frame(T,model,view)
 const {min,max}=new T.Box3().setFromObject(model)
 for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
  const p=new T.Vector3(x,y,z).project(camera)
  assert(p.toArray().every(n=>Math.abs(n)<1),id+' clipped: '+p.toArray())
 }
}
console.log('Textured vehicle, court, fence and skate preview camera bounds passed')

// The library uses live canvases for the ice cream truck and concrete.
// Compare the mounted parts, including pivots, separate from DOM pixels.
const assets=Function('document','Path2D','localStorage','gameToolsKey',shared+'\n'+lighting+
 '\nreturn {streetModel3,reviewFixture,reviewLighting}')({createElement:()=>canvas},class {},{getItem:()=>JSON.stringify(settings)},'test')
const fixtureLight=assets.reviewLighting(T)
for(const id of [...Object.keys(api.streetKit.skateParts),...api.streetKit.fleet.map(v=>v.id).filter(k=>k!=='compact')]){
 for(let tone=0;tone<4;tone++){
  const options={tone,skateTexture:new T.Texture()}
  const preview=assets.reviewFixture(T,id,options,fixtureLight),world=assets.streetModel3(T,id,options)
  function layout(m){
   const parts=[]
   m.traverse(node=>parts.push([node.name,node.position.toArray(),node.quaternion.toArray(),!!node.material?.map]))
   return parts
  }
  assert.deepEqual(layout(preview),layout(world),id+' anchors')
  if(id==='iceCream')assert.equal(layout(preview).filter(x=>x[3]).length,3)
  assert.deepEqual(snapshot(preview),snapshot(world),id+' tone '+tone)
 }
}
console.log('Skatepark and fleet materials, anchors and geometry passed across four palettes')

// The model detail control reuses vertices by source grid index. A paint
// boundary shared between two bands once produced gradients on phone detail.
{
 const scene=new T.Scene()
 const source=between(runtime,'function modelDetailControl()','const detailControl=modelDetailControl()')
 const {make,detail}=Function('scene',source+'\nconst detailControl=modelDetailControl()\n'+shared+
   '\nreturn {make:streetModel3,detail:detailControl}')(scene)
 const samples=[['shrub'],...['pear','blossom'].flatMap(id=>[[id],[id,true]]),
  ...['spruce','plane','pear','ginkgo'].map(id=>[id,true,true])]
 for(const [id,distant=false,grove=false] of samples){
  const model=make(T,id,{tone:3,distant,grove,worldShadows:light.shadows})
  scene.add(model)
  const crowns=model.children.filter(m=>m.geometry?.attributes.unshaded)
  assert.equal(crowns.length,1,id+' crown batch')
  const g=crowns[0].geometry,{color,position}=g.attributes
  // The bottom spruce skirt dips by up to 7% of its 142-unit height.
  const floor=id==='shrub'?0:id==='spruce'?55:grove?90:100
  for(const pct of [100,40,65,25,100]){
   detail.set(pct)
   const index=i=>g.index?g.index.getX(i):i
   const rgb=i=>color.getX(i)*65536+color.getY(i)*256+color.getZ(i)
   const bands=new Set()
   for(let i=0;i<(g.index||position).count;i+=3){
    const shade=rgb(index(i))
    bands.add(shade)
    assert.equal(rgb(index(i+1)),shade,id+' mixed band')
    assert.equal(rgb(index(i+2)),shade,id+' mixed band')
    for(let j=i;j<i+3;j++)assert(position.getY(index(j))>=floor,id+' detached crown point')
   }
   assert.equal(bands.size,3,id+' lost a band at '+pct)
  }
  scene.remove(model)
 }
 console.log('Street crowns, shrubs and woodland · solid paint bands through detail changes')
}
