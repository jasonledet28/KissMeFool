// node Mac/check-building-review.cjs [packaged Resources directory or editor.js]
// Exercise the bundled builder without opening the editor or reading user data.
// Canvas drawing and image decoding are stubbed. Inspect the rendered art in Studio.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const location=path.resolve(process.argv[2]||path.join(__dirname,'../../Scribble Animator.app/Contents/Resources'))
const file=fs.statSync(location).isDirectory()?path.join(location,'editor.js'):location
const editor=fs.readFileSync(file,'utf8'),three=path.join(path.dirname(file),'three.min.js')
const T=require(fs.existsSync(three)?three:'./Game/three.min.js')
function section(start,end){
 const a=editor.indexOf(start),b=editor.indexOf(end,a+1)
 assert(a>=0&&b>a,'Missing packaged '+start+' in '+file)
 return editor.slice(a,b)
}
const street=section('const districtDefaults=','const streetTabs=')
const builder=section('function libraryBuilding(','// End library model')
const document={createElement(tag){
 assert.equal(tag,'canvas')
 const labels=[]
 return {labels,getContext:()=>new Proxy({
  fillText:text=>labels.push(text),measureText:text=>({width:String(text).length*6})
 },{get:(o,k)=>o[k]??(()=>{})})}
}}
const {streetKit,districtDefaults,libraryBuilding,bodegaLot}=Function('THREE','document',
 street+'\n'+(street.includes(builder)?'':builder)+'\nreturn {streetKit,districtDefaults,libraryBuilding,bodegaLot}')(T,document)
const isBuilding=row=>row.layer==='Buildings'&&row.id!=='escape'
const library=streetKit.list.filter(isBuilding).map(row=>row.id)
const ids=new Set([...library,...Object.values(streetKit.defs).filter(isBuilding).map(row=>row.id)])
assert(library.includes('bodega')&&library.includes('flats')&&library.includes('canalCondo'))
const lot={x:-96.1,z:7.209375,nx:-1,nz:0,w:10.7,d:4.61875,editId:'B88'}
const texture=src=>new T.Texture({src})
function inspect(id,district){
 const original=structuredClone(district),model=libraryBuilding(T,id,district,texture)
 assert(model?.isGroup,id+' needs a review group')
 let meshes=0,triangles=0
 model.updateMatrixWorld(true)
 model.traverse(o=>{
  if(!o.isMesh)return
  meshes++
  assert(o.matrixWorld.elements.every(Number.isFinite),id+' transform')
  const {attributes,index}=o.geometry
  triangles+=(index||attributes.position).count/3
  assert(attributes.position.count>=3,id+' empty mesh')
  for(const [name,attr] of Object.entries(attributes))
   assert(attr.array.every(Number.isFinite),id+' invalid '+name)
  if(index)assert(index.array.every(i=>i<attributes.position.count),id+' index out of bounds')
 })
 assert(meshes>1,id+' missing attachments')
 const dimensions=()=>new T.Box3().setFromObject(model).getSize(new T.Vector3())
 const size=dimensions()
 assert(size.toArray().every(n=>Number.isFinite(n)&&n>1&&n<100),id+' unexpected dimensions '+size.toArray())
 // Rotate the review alone. A quarter turn swaps width and depth.
 const turntable=new T.Group()
 turntable.add(model)
 for(let turn=1;turn<=4;turn++){
  turntable.rotation.y=turn*Math.PI/2
  turntable.updateMatrixWorld(true)
  const expected=turn%2?new T.Vector3(size.z,size.y,size.x):size
  assert(dimensions().distanceTo(expected)<1e-5,id+' bounds at '+turn*90+' degrees')
 }
 assert.deepEqual(district,original,id+' changed the district')
 if(id==='bodega'){
  const gameplay=new T.Group()
  bodegaLot(T,gameplay,lot.d,lot.w,streetKit.colors(district.tone))
  const near=gameplay.children[0]
  for(const name of ['Bodega lettering','Bodega ATM','Bodega ink','Bodega street props','Bodega contact shadows']){
   const actual=model.getObjectByName(name),expected=near.getObjectByName(name)
   assert(actual?.isMesh&&expected?.isMesh,'Missing '+name)
   for(const key of ['position','color','inkBase','unshaded'])if(expected.geometry.attributes[key])
    assert.deepEqual(actual.geometry.attributes[key]?.array,expected.geometry.attributes[key].array,name+' '+key)
  }
  assert.equal(model.getObjectByName('Bodega lettering').material.map.image.labels.join(''),'BODEGA')
  assert.equal(model.getObjectByName('Bodega ATM').material.map.image.labels.join(''),'ATM')
  let signs=0
  model.traverse(o=>{if(o.name==='Bodega lettering')signs++})
  assert.equal(signs,1,'Far model duplicated')
 }
 return {size,triangles}
}
for(const tone of [0,1,2,3]){
 const district={tone,frame:'brick',kits:structuredClone(districtDefaults)}
 for(const id of ids){
  try{inspect(id,district)}
  catch(e){e.message=id+' / '+streetKit.colors(tone).name+' · '+e.message;throw e}
 }
 inspect('bodega',{...district,lot:{...lot}})
 // Check a changed kit and the lot orientation used by district-runtime.
 const parcel={...lot,editId:'B99',nx:0,nz:1,w:5.5,d:9}
 const flats=escape=>inspect('flats',{...district,lot:parcel,kits:{
  ...district.kits,flats:{...district.kits.flats,escape}
 }})
 const bare=flats('off'),withRails=flats('center')
 assert(withRails.triangles>bare.triangles,'Fire escape missing')
 assert(bare.size.x>=parcel.w-.05&&bare.size.z>=parcel.d-.05,'Saved dimensions lost')
}
console.log('Asset Library ·',library.length,'buildings and',ids.size-library.length,'additional definitions across four palettes, 360° bounds and B88 details passed')
