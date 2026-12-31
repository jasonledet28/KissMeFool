// node Mac/check-carroll-venues.cjs [path/to/packaged/runtime.js]
const assert=require('node:assert/strict'),fs=require('node:fs')
const T=require('./Game/three.min.js')
const bundle=process.argv[2]&&fs.readFileSync(process.argv[2],'utf8')
const code=['street-art','district','ink3d','bodega','montgomery','carroll','corner','carroll-venues','district-runtime'].map(name=>{
 const js=fs.readFileSync(__dirname+'/'+name+'.js','utf8')
 if(bundle)assert(bundle.includes(js),'Stale '+name)
 return js
}).join('\n')
const {carrollVenue,streetKit,onInkBlock}=Function('THREE',code+';return {carrollVenue,streetKit,onInkBlock}')(T)
const counts={}
for(let tone=0;tone<4;tone++)for(const [kind,x0,x1,y0,y1] of [
 ['arena',-60,60,-92.4,0],['cinema',76,180,251,346],['arcade',-143,-33,-115.1,0]
]){
 const parent=new T.Group()
 carrollVenue(T,parent,streetKit.pen(tone),kind)
 const wall=parent.children[0]
 assert.equal(wall.children.length,2)
 const ink=wall.children.find(m=>m.geometry.attributes.inkBase)
 assert(ink.material.transparent&&ink.geometry.attributes.color)
 assert(wall.children.some(m=>m.geometry.attributes.unshaded))
 let count=0
 for(const m of wall.children){
  assert(!m.material.map&&!m.userData.hinge)
  const p=m.geometry.attributes.position
  count+=p.count/3
  assert(p.array.every(Number.isFinite))
  // Test every triangle in drawing coordinates, including a crosspiece
  // that could span a doorway without having a vertex inside the opening.
  for(let i=0;i<p.count;i+=3){
   const xx=[0,1,2].map(j=>p.getX(i+j)),yy=[0,1,2].map(j=>p.getY(i+j))
   assert(Math.max(...xx)<=x0||Math.min(...xx)>=x1||Math.max(...yy)<=y0||Math.min(...yy)>=y1,kind+' door '+xx+' '+yy)
  }
 }
 counts[kind]=count
 assert(count<=450,kind+' triangles '+count)
 // The same trim must follow a rotated, scaled and relocated landmark.
 const a=new T.Box3().setFromObject(parent)
 parent.scale.setScalar(1.25);parent.rotation.y=Math.PI/2;parent.position.set(37,4,-82)
 const b=new T.Box3().setFromObject(parent)
 assert(Math.abs(b.max.x-37-1.25*a.max.z)<1e-5)
 assert(Math.abs(b.min.z+82+1.25*a.max.x)<1e-5)
}
for(const x of [-82,-51,35,50])assert(onInkBlock(x,-51))
for(const [x,z] of [[-19.7,-51],[0,-46.75],[-51,-59],[35,-42],[69,-51]])assert(!onInkBlock(x,z))
console.log('Carroll venue trim, four palettes, two meshes each, clear doors and saved transforms.',counts)
