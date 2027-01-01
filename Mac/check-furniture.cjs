// node Mac/check-furniture.cjs [packaged Resources] [original Resources, e.g. 2.18.800]
// Compare triangle streams through live grade changes and model detail swaps.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const T=require('./Game/three.min.js')
const src=name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')
const runtime=dir=>fs.readFileSync(path.join(dir,'runtime.js'),'utf8')
function section(s,begin,end){
 const i=s.indexOf(begin),j=s.indexOf(end,i+1)
 assert(i>=0&&j>i,begin)
 return s.slice(i,j)
}
const grade=section(src('street-runtime'),'    const bases=model.children.filter','    if(!editableArt(a))')
const controls=section(src('runtime'),'function modelDetailControl()','/*STREET*/')
const modules=['street-art','fixture-kit','bodega','escape-batch','block-fixtures','ink3d'].map(src)
const batch=src('fixture-batch')
if(process.argv[2]){
 const game=runtime(process.argv[2])
 for(const s of [...modules,grade,controls,batch,'shareFurniture3(cache,model,o)'])assert(game.includes(s),'Stale '+s.slice(0,45))
}
function api(pack,original){
 const scene=new T.Scene()
 const parts=original?[section(runtime(original),'const districtDefaults=','// Reader slots are separate')]:modules
 return Function('scene','THREE',[controls,...parts,pack?batch:'',
  'return {streetModel3,streetKit,blockFixture,detailControl,scene,share:typeof shareFurniture3==="function"&&shareFurniture3}'].join('\n'))(scene,T)
}
const baseline=api(false,process.argv[3]),compact=api(true),unpacked=api(false)
const fit=Function('model','group','surfaceY',grade)
const surface=(x,z)=>.005*x*x+.061*z
function build(api,id,tone,cache,fixtureKit){
 const opt={artId:id,tone,fixtureKit}
 const m=api.streetModel3(T,id,opt)
 api.blockFixture(T,m,id,api.streetKit.colors(tone))
 if(cache&&api.share)api.share(cache,m,opt)
 m.scale.multiplyScalar(1/56)
 const group=new T.Group()
 group.add(m);api.scene.add(group)
 fit(m,group,surface)
 return group
}
function scan(group,seen=new Set()){
 let calls=0,triangles=0,bytes=0
 const streams=[]
 group.traverse(m=>{
  if(!m.isMesh)return
  calls++
  const g=m.geometry,a=g.attributes,n=(g.index||a.position).count,mat=m.material
  if(!seen.has(g)){
   seen.add(g)
   bytes+=Object.values(a).reduce((sum,v)=>sum+v.array.byteLength,0)+(g.index?.array.byteLength||0)
  }
  triangles+=n/3
  const faces=new Float32Array(11*n)
  streams.push(faces)
  let offset=0
  for(let i=0;i<n;i++){
   const j=g.index?g.index.getX(i):i
   faces[offset++]=mat.side
   faces[offset++]=+mat.transparent
   faces[offset++]=a.position.getX(j)
   faces[offset++]=a.position.getY(j)
   faces[offset++]=a.position.getZ(j)
   for(const c of [a.color,a.unshaded||a.color]){
    if(!c){
     faces[offset++]=mat.color.r
     faces[offset++]=mat.color.g
     faces[offset++]=mat.color.b
    }else for(let k=0;k<3;k++)faces[offset++]=c.array[3*j+k]/(c.normalized?255:1)
   }
  }
 })
 return {calls,triangles,bytes,faces:Buffer.concat(streams.map(a=>Buffer.from(a.buffer)))}
}
function verify(id,tone,fixtureKit){
 const cache=new Map()
 const reference=fixtureKit?unpacked:baseline
 const pairs=[reference,compact].map(api=>{
  api.scene.clear()
  return [build(api,id,tone,cache,fixtureKit),build(api,id,tone,cache,fixtureKit)]
 })
 const [a,b]=pairs[1]
 const meshes=g=>g.children[0].children.filter(m=>m.isMesh)
 assert(meshes(a).some((m,i)=>m.geometry===meshes(b)[i].geometry),id+' missing shared parts')
 assert(meshes(a).some((m,i)=>m.geometry!==meshes(b)[i].geometry),id+' missing independent supports')
 const color=build(compact,id,(tone+1)%4,cache,fixtureKit)
 assert(!meshes(color).some(m=>meshes(a).some(o=>m.geometry===o.geometry)),id+' palette alias')
 for(const [i,pct] of [100,35,70,100].entries()){
  for(const api of [reference,compact])api.detailControl.set(pct)
  const before=scan(a)
  for(const [first,second] of pairs){
   if(!i)first.userData.fitGrade(1,-3,.17,.98)
   second.userData.fitGrade(3*i+1,-2,-i*.5,.8+i*.3)
  }
  if(i)assert(scan(a).faces.equals(before.faces),id+' duplicate moved its neighbor')
  for(const j of [0,1]){
   const x=scan(pairs[0][j]),y=scan(pairs[1][j])
   assert.equal(x.triangles,y.triangles,id)
   assert(x.faces.equals(y.faces),id+' palette '+tone+' detail '+pct)
   assert(y.calls<=x.calls&&y.bytes<x.bytes,id+' budget')
   const bounds=g=>{
    g.rotation.y=.26+i*.74
    g.scale.setScalar(.85+.27*i)
    return new T.Box3().setFromObject(g)
   }
   assert.deepEqual(bounds(pairs[0][j]),bounds(pairs[1][j]),id+' rotated selection')
  }
 }
}
function measure(id,n){
 const sample=api=>{
  const cache=new Map(),geos=new Set()
  let calls=0,bytes=0,triangles=0
  api.scene.clear()
  for(let i=0;i<n;i++){
   const g=build(api,id,id==='bench'&&i===9?0:3,cache)
   const s=scan(g,geos)
   calls+=s.calls;bytes+=s.bytes;triangles+=s.triangles
  }
  return {calls,bytes,triangles}
 }
 const a=sample(baseline),b=sample(compact)
 assert.equal(a.triangles,b.triangles)
 console.log(id,n,'placements',a.calls,'→',b.calls,'mesh nodes',a.bytes,'→',b.bytes,'geometry bytes',a.triangles,'triangles')
}
for(const [id,n] of Object.entries({bench:10,litter:4,can:2,recycle:2,trolley:2,blueCart:2})){
 for(let tone=0;tone<4;tone++)verify(id,tone)
 measure(id,n)
}

verify('bench',3,{kind:'benches',frame:'pine',seat:'pine',back:'red',arms:'left',plaque:'off'})
verify('bench',1,{kind:'benches',frame:'denim',seat:'red',back:'wood',arms:'off',plaque:'paper'})
for(const body of ['steel','wire','cart']){
 verify('litter',2,{kind:'bins',body,lid:'blue',liner:'bag',label:'recycle'})
}
console.log('Custom benches and bins passed independent grading, palette and detail checks')
