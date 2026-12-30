// Run "node Mac/bake-collectibles.cjs" after changing a figure. "--check"
// verifies a committed bake without writing. Requires the bundled Three.js.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const argv=process.argv.slice(2),check=argv.includes('--check')
const file=path.resolve(argv.find(a=>!a.startsWith('-'))||path.join(__dirname,'collectible-toys.js'))
const T=require('./Game/three.min.js')

// Build-time only. Flags parallel the flattened triangles in source order.
// Remove a triangle only if its entire closed surface is inside other solids.
// Everything stays in mould units, well above Float32 rounding at this scale.
const clearance=2e-4

function prepare({kind,p,idx},filletKernels){
 const xyz=[],bounds=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]
 for(let i=0;i<p.length;i+=3){
  xyz.push([p[i],p[i+1],p[i+2]])
  for(let d=0;d<3;d++){
   bounds[d]=Math.min(bounds[d],p[i+d])
   bounds[d+3]=Math.max(bounds[d+3],p[i+d])
  }
 }
 const result={xyz,bounds,planes:null,idx}
 if(!['block','ball','rod','tub','loft'].includes(kind)||idx.length<12)return result

 // Cylinder caps, sphere poles and block edges share locations, not indices.
 // Weld only at a fraction of the clearance, then require paired directed
 // edges so an open mesh cannot be used as an occluder.
 const weld=new Map(),edges=new Set()
 const ids=xyz.map(q=>{
  const key=q.map(x=>Math.round(x*1e5)).join(',')
  if(!weld.has(key))weld.set(key,weld.size)
  return weld.get(key)
 })
 function edge(i,j){
  const a=ids[i],b=ids[j]
  if(a===b)return false
  if(edges.delete(b*weld.size+a))return true
  const k=a*weld.size+b
  if(edges.has(k))return false
  edges.add(k)
  return true
 }
 const planes=[]
 for(let t=0;t<idx.length;t+=3){
  const i=idx[t],j=idx[t+1],k=idx[t+2]
  if(!edge(i,j)||!edge(j,k)||!edge(k,i))return result
  const a=xyz[i],b=xyz[j],c=xyz[k]
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2]
  const vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2]
  let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx
  const length=Math.sqrt(x*x+y*y+z*z)
  if(!(length>1e-8))return result
  x/=length;y/=length;z/=length
  const h=x*a[0]+y*a[1]+z*a[2]
  // Some bevels have very shallow dimples. Optionally use only their
  // convex kernel, never the hull. Intersecting every inward half-space
  // cuts away the dimple AND anything beyond its supporting plane.
  if(!(filletKernels&&(kind==='block'||kind==='loft'))){
   for(const q of xyz)if(x*q[0]+y*q[1]+z*q[2]>h+clearance*.5)return result
  }
  planes.push([x,y,z,h-clearance])
 }
 if(!edges.size)result.planes=planes
 return result
}

function overlap(a,b){
 return a[0]<b[3]&&a[1]<b[4]&&a[2]<b[5]&&a[3]>b[0]&&a[4]>b[1]&&a[5]>b[2]
}
function distance(f,v){return f[0]*v[0]+f[1]*v[1]+f[2]*v[2]-f[3]}
function contains({planes,bounds:b},v){
 if(v[0]<=b[0]||v[0]>=b[3]||v[1]<=b[1]||v[1]>=b[4]||v[2]<=b[2]||v[2]>=b[5])return false
 for(const f of planes)if(distance(f,v)>=0)return false
 return true
}

// Subtract a convex volume from a convex polygon. Clip each slice against
// the next plane and keep all outside pieces. No area thresholds: even a
// hairline of exposed surface must survive.
function subtract(polygon,planes,rest){
 const cuts=[]
 for(const f of planes){
  let inside=false,outside=false
  for(const v of polygon){
   if(distance(f,v)<0)inside=true
   else outside=true
  }
  if(!inside){rest.push(polygon);return}
  if(outside)cuts.push(f)
 }
 let poly=polygon
 for(const f of cuts){
  const inner=[],outer=[]
  let a=poly[poly.length-1],da=distance(f,a)
  for(const b of poly){
   const db=distance(f,b)
   if((da<0)!==(db<0)){
    const u=da/(da-db)
    const cross=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]
    outer.push(cross);inner.push(cross)
   }
   if(db<0)inner.push(b)
   else outer.push(b)
   a=b;da=db
  }
  if(outer.length)rest.push(outer)
  if(!inner.length)return
  poly=inner
 }
}
function covered(triangle,solids){
 let polys=[triangle]
 for(const {planes} of solids){
  const rest=[]
  for(const p of polys){
   subtract(p,planes,rest)
   if(rest.length>128)return false // Too fragmented to bother.
  }
  if(!rest.length)return true
  polys=rest
 }
 return false
}
function hidden(parts,filletKernels=false){
 const all=parts.map(p=>prepare(p,filletKernels))
 const flags=new Uint8Array(all.reduce((n,o)=>n+o.idx.length/3,0))
 let t=0
 for(const part of all){
  const {xyz,bounds,idx}=part
  const solids=all.filter(o=>o!==part&&o.planes&&overlap(bounds,o.bounds))
  if(!solids.length){t+=idx.length/3;continue}
  // All three vertices strictly inside the same convex set is sufficient.
  // Three different sets require a full polygon subtraction to rule out
  // gaps along edges or in the middle.
  const holder=xyz.map(v=>solids.findIndex(s=>contains(s,v)))
  for(let j=0;j<idx.length;j+=3,t++){
   const a=idx[j],b=idx[j+1],c=idx[j+2]
   if(holder[a]<0||holder[b]<0||holder[c]<0)continue
   if(holder[a]===holder[b]&&holder[a]===holder[c]||
      covered([xyz[a],xyz[b],xyz[c]],solids))flags[t]=1
  }
 }
 return flags
}


function load(code){
 const scope={}
 vm.runInNewContext(code,scope,{filename:file})
 return scope.ScribbleToys
}
function dispose(m){m.geometry.dispose();m.material.dispose()}
function measure(mesh){
 const g=mesh.geometry
 return {bounds:[...g.boundingBox.min.toArray(),...g.boundingBox.max.toArray()],faces:g.index.count/3,vertices:g.attributes.position.count}
}
function bake(toys,item){
 const trace={parts:[]},m=toys.make(T,item,trace)
 const {bounds,faces,vertices}=measure(m)
 dispose(m)
 const flags=hidden(trace.parts,true)
 assert.equal(flags.length,faces,item.id+' trace mismatch')
 const bytes=new Uint8Array(Math.ceil(trace.rawCount/6))
 let cursor=0,cut=0
 for(const p of trace.parts)for(const n of p.raw){
  if(flags[cursor++]){
   bytes[(n/6)|0]|=1<<(n%6)
   cut++
  }
 }
 assert.equal(cursor,faces,item.id+' source mismatch')
 const mask=Array.from(bytes,n=>String.fromCharCode(n+63)).join('')
 return {bounds,faces,vertices,cut,entry:[trace.version,mask]}
}
const source=fs.readFileSync(file,'utf8')
const section=/^ \/\/ BEGIN BAKED INTERIORS\n[\s\S]*?^ \/\/ END BAKED INTERIORS$/gm
assert.equal(source.match(section)?.length,1,'Expected one baked interior block')
const raw=load(source),rows=new Map()
for(const item of raw.items){
 assert(!rows.has(item.id),'Duplicate item '+item.id)
 rows.set(item.id,bake(raw,item))
}
const payload=Array.from(rows,([id,row])=>'  '+JSON.stringify(id)+':'+JSON.stringify(row.entry)).join(',\n')
const generated=' // BEGIN BAKED INTERIORS\n const interiors={\n'+payload+'\n }\n // END BAKED INTERIORS'
const update=source.replace(section,()=>generated)
if(check&&source!==update)throw Error('Stale interiors. Run node Mac/bake-collectibles.cjs')
const optimized=load(update)
let before=0,after=0,verts=0
for(const item of optimized.items){
 const row=rows.get(item.id),m=optimized.make(T,item),result=measure(m)
 assert.deepEqual(result.bounds,row.bounds,item.id+' bounds changed')
 assert.equal(result.faces,row.faces-row.cut,item.id+' hidden triangle count mismatch')
 assert(result.vertices<=row.vertices,item.id+' vertex count increased')
 before+=row.faces;after+=result.faces;verts+=result.vertices
 dispose(m)
}
if(!check&&source!==update)fs.writeFileSync(file,update)
console.log(rows.size+' figures, '+before+' → '+after+' triangles ('+((before-after)/before*100).toFixed(2)+'% fewer), '+verts+' vertices')
