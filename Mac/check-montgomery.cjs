// Check the actual shop and home geometry, including reserved window sills.
const assert=require('node:assert/strict'),fs=require('node:fs')
const T=require('./Game/three.min.js')
const document={createElement:()=>({getContext:()=>new Proxy({},{get:(o,k)=>o[k]||(()=>{})})})}
const bundle=process.argv[2]&&fs.readFileSync(process.argv[2],'utf8')
const code=['street-art','district','ink3d','bodega','montgomery','corner','block-fixtures'].map(name=>{
 const js=fs.readFileSync(__dirname+'/'+name+'.js','utf8')
 if(bundle&&['montgomery','corner','block-fixtures'].includes(name))assert(bundle.includes(js),name)
 return js
}).join('\n')
const {makeCornerFront,districtDefaults,montgomeryParcels}=Function('THREE','document',code+'\nreturn {makeCornerFront,districtDefaults,montgomeryParcels}')(T,document)
assert.equal(montgomeryParcels.size,21)
let reserved=0,count=0
for(const id of ['toolsShop','soda209','records','pizza','electronics','books','midCup','flats','stoop','tile','bay']){
 for(let tone=0;tone<4;tone++){
  const build=blockStyle=>{
   const parent=new T.Group()
   const windows=makeCornerFront(parent,{artId:id,tone,kit:districtDefaults[id],w:4.3125,d:10.7,x:0,z:0,blockStyle},src=>new T.Texture({src}),0,'brick',true)
   let strokes=0
   parent.traverse(o=>{
    if(!o.geometry)return
    const {position,inkBase}=o.geometry.attributes
    assert(position.array.every(Number.isFinite),id)
    if(inkBase){
     assert.equal(inkBase.count,position.count)
     assert(inkBase.array.every(Number.isFinite))
     strokes++
    }
   })
   assert.equal(strokes>0,blockStyle===true,id)
   return windows
  }
  const plain=build(false),styled=build(true)
  assert.equal(plain.length,styled.length)
  plain.forEach((q,i)=>{
   const planter=q.acClear&&(i+id.charCodeAt(0)+id.length)%4===1
   if(planter)reserved++
   assert.deepEqual(styled[i],planter?{...q,acClear:false}:q,id)
  })
  count++
 }
}
assert(reserved>0)
console.log('Montgomery block ·',count,'facades,',reserved,'sills reserved across four palettes')
