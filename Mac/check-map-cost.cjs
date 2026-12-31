// node Mac/check-map-cost.cjs [--json]
// Stock district buildings only. Sum each tier separately before camera culling.
// Shared geometry costs triangles per instance, but storage only once. No GPU timing.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const T=require('./Game/three.min.js')
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
function section(src,a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i+1)
 assert(i>=0&&j>i,'Missing district code between '+a+' and '+b)
 return src.slice(i,j)
}
const district=read('district-runtime.js'),game=read('Game/neighborhood.html')
const modules=['escape-kit','escape-batch','fixture-kit','fixture-batch','blocks','district','street-art','ink3d','bodega','montgomery','carroll','carroll-venues','block-fixtures','corner','brooklyn','street-runtime']
const source=modules.map(m=>read(m+'.js')).join('\n')
const document={createElement:()=>({getContext:()=>new Proxy({measureText:text=>({width:String(text).length*6})},{get:(o,k)=>o[k]??(()=>{})})})}
const run=Function('THREE','document','catalog','scene',source+'\n'+`
 const {ave:AVE,sz:SZ,lots:raw,edge}=compactCatalog(catalog)
 const layoutByKey=new Map(raw.map((l,i)=>[i,l])),H=()=>0
 const lots=raw.map((l,i)=>({...l,source:i,editId:'B'+i})).filter(l=>!l.deleted)
 const EDGE_LOTS=edge.map(l=>({...l,editId:waterfrontParcel(l).id}))
 ${['const RD_HALF_S=','const SWALK_W=','const FACE=1.2;','const ROW_D='].map(s=>section(game,s,'\n')).join('\n')}
 ${section(game,'const shopRear=','/*LOT_EDITS*/')}
 ${section(district,'function hasDistantShop(', ' // The vacant lot on Eighth.')}
 const parcels=lots.concat(EDGE_LOTS)
 ${section(district,' for(const l of parcels){','  const base=layoutByKey.get(l.source)')}
  Object.assign(items.at(-1),{id,parcel:l.editId,styled:blockStyle})
 }
 return items
 }
 return {items:addDistrict({},()=>new THREE.Texture()),AVE,SZ}
`)
const scene=new T.Scene()
const {items,AVE,SZ}=run(T,document,JSON.parse(read('Game/catalog.json')),scene)
const seen=new Set()
let bytes=0
function measure(model){
 let tris=0,ink=0
 model.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry,n=(g.index||g.attributes.position).count/3
  assert(Number.isInteger(n))
  tris+=n
  if(g.attributes.inkBase)ink+=n
  if(!seen.has(g)){
   seen.add(g)
   for(const a of [...Object.values(g.attributes),g.index])if(a)bytes+=a.array.byteLength
  }
 })
 assert(tris>0)
 return {tris,ink}
}
const areas={},models={},all={}
function add(group,values){
 group.count=(group.count||0)+1
 for(const [key,n] of Object.entries(values))group[key]=(group[key]||0)+n
}
for(const {m,x,z,id,parcel,styled} of items){
 const a=AVE.filter(n=>x>n).length,s=SZ.filter(n=>z>n).length
 const area=['','7th','8th','PPW'][a]+' / '+['','Carroll','Montgomery','1st','2nd','Waterfront'][s]
 assert.equal(m.children.length,2,parcel)
 const near=measure(m.children[0]),far=measure(m.children[1])
 assert(near.ink>0,parcel+' missing adjustable outlines')
 assert(far.tris<near.tris,parcel+' distant model must be cheaper than close model')
 const cost={styled:Number(!!styled),near:near.tris,nearInk:near.ink,far:far.tris,farInk:far.ink}
 add(areas[area]??={},cost)
 add(models[id]??={},cost)
 add(all,cost)
}
const expected=['7th','8th','PPW'].flatMap(avenue=>[
 'Carroll','Montgomery','1st','2nd',...(avenue==='PPW'?[]:['Waterfront'])
].map(street=>avenue+' / '+street))
assert.deepEqual(Object.keys(areas).sort(),expected.sort())
assert.equal(all.count,323,'Check stock coverage after a catalog change')
assert(items.some(i=>i.parcel==='B88'&&i.id==='bodega'))
assert.equal(all.styled,all.count,'Unstyled stock district parcel')
// Repeat the QA/seventh-route.js headings, sampling every half meter.
// Flat ground and a fixed camera approximate travel, without actors or turns.
// Count visible meshes after the real district culling and batching pass.
function sampleSeventh(){
 const camera=new T.PerspectiveCamera(60,844/390,.1,400),P={x:-104.25,z:3}
 const start=district.indexOf(' const batches=new Map(),mirror=')
 assert(start>=0,'Missing district batches')
 const update=Function('T','scene','items','cam','P','window','obstructionInk',
  district.slice(start,district.lastIndexOf('}')))(T,scene,items,camera,P,{districtStats:{}},'{}')
 const meshes=[],triangles=[]
 for(const yaw of [-2.66,-.48])for(P.z=3;P.z<=43;P.z+=.5){
  camera.position.set(P.x+Math.sin(yaw)*1.95,1.2,P.z+Math.cos(yaw)*1.95)
  camera.rotation.set(.174,yaw,0,'YXZ')
  update()
  let count=0,tris=0
  scene.traverseVisible(o=>{
   if(!o.isMesh)return
   count++
   const g=o.geometry
   tris+=(g.index||g.attributes.position).count/3*(o.isInstancedMesh?o.count:1)
  })
  assert(tris>0)
  meshes.push(count)
  triangles.push(tris)
 }
 function stats(rows){
  rows.sort((a,b)=>a-b)
  return {p50:rows[Math.floor(rows.length/2)],peak:rows.at(-1)}
 }
 return {samples:meshes.length,meshes:stats(meshes),triangles:stats(triangles)}
}
const seventh=sampleSeventh()
if(process.argv.includes('--json'))console.log(JSON.stringify({all,bytes,areas,models,seventh},null,2))
else{
 console.log('Seventh, simulated building visibility only',seventh)
 console.table({...Object.fromEntries(Object.entries(areas).sort()),all})
 console.log('Stock building tiers before culling, shared geometry '+(bytes/1048576).toFixed(2)+' MiB. Use --json for model totals.')
}
