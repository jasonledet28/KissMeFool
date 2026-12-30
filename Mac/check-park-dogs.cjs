// Run with node Mac/check-park-dogs.cjs [packaged Park.html]. Exercise the
// real movement and drawing functions with in-memory cards and no saves.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8')
const source=read('neighbours.js'),park=read('Game/neighborhood.html')
const section=(src,a,b)=>{
 const start=src.indexOf(a),end=src.indexOf(b,start)
 assert(start>=0&&end>start,'Missing '+a)
 return src.slice(start,end)
}
const code=section(source,'const beachDogs=[]',' function tick(dt)')
const pond=section(park,'const dogPond=','// ---- scene ----')
if(process.argv[2]){
 const page=fs.readFileSync(process.argv[2],'utf8')
 assert(page.includes(code)&&page.includes('clock+=dt;pondDogs(dt);'),'Missing beach dogs')
}
const THREE=require('./Game/three.min.js'),P={x:0,z:0},cam={position:new THREE.Vector3()},INTERIOR={on:false}
const drawn=[],TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const noop=()=>{}
class Path{constructor(d){assert(d.startsWith('M')&&!/NaN|undefined|Infinity/.test(d));this.d=d}}
function create(draw,w,h,x,z,opt={}){
 const mesh=new THREE.Object3D(),canvas={width:Math.round(w*(opt.px||128)),height:Math.round(h*(opt.px||128))}
 let depth=0
 const g={canvas,clearRect(){assert.equal(depth,1)},save(){depth++},restore(){assert(--depth>=0)},
  beginPath:noop,stroke:noop,arc:noop,fill:noop,ellipse:noop,translate:noop,scale:noop,rotate:noop}
 canvas.getContext=()=>g
 draw(g,canvas.width,canvas.height)
 mesh.material={map:new THREE.Texture()}
 mesh.userData={canvas,balanced:()=>depth===0}
 drawn.push(mesh);return mesh
}
const MH={card:create,decal:create}
const state=Function('P','cam','INTERIOR','MH','Path2D','TAU','clamp',pond+`
 let clock=0
 const surfaceY=(x,z)=>H(x,z)+.05
 const mix=(a,b,t)=>a+(b-a)*t
 const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
 `+code+`
 return {advance(dt){clock+=dt;pondDogs(dt)},pond:dogPond,actors:beachDogs}
`)(P,cam,INTERIOR,MH,Path,TAU,clamp)
const {actors,advance,pond:water}=state
advance(.01);assert.equal(drawn.length,0,'Allocate only on approach')
P.x=118;P.z=22;cam.position.set(115,-5,22);advance(.02)
assert.deepEqual(actors.map(d=>d.kind),['retriever','beagle','corgi','terrier'])
// Check the footprint against the visible sand and grass triangles.
// The flat shadow used to cut into the bank on the uphill part of the run.
const scene=new THREE.Scene()
Function('scene','THREE','TAU','clamp',pond+`
 const solids=[],groundLifts=[],blockCut=0
 `+section(park,'const BLK=', 'const NEW_ROW=')+
 section(park,'const PARK_XW=','const park=new THREE.Mesh(pGeo')+`
 const grass=new THREE.Mesh(pGeo,new THREE.MeshBasicMaterial())
 grass.position.x=PARK_CX
 scene.add(grass)
 `+section(park,'const pondPoint=', 'bank.userData.seeFlat=true;group.add(bank)')+`
 group.add(bank)}
`)(scene,THREE,TAU,clamp)
scene.updateMatrixWorld()
const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0))
function checkShadow(kind,mark){
 for(let i=-1;i<8;i++){
  const a=i*TAU/8
  const p=new THREE.Vector3(i<0?0:.375*Math.cos(a),0,i<0?0:.175*Math.sin(a))
  p.applyEuler(mark.rotation).add(mark.position)
  ray.ray.origin.set(p.x,0,p.z)
  const h=ray.intersectObject(scene,true)[0]?.point.y
  assert(p.y>h&&p.y-h<.08,kind+' shadow gap '+(p.y-h)+' at '+p.x+','+p.z)
 }
}
const rocks=[2.07,2.26,2.49,3.74,3.97,4.18].map(a=>
 [water.x+8*1.075*water.radius(a)*Math.cos(a),water.z+5.8*1.075*water.radius(a)*Math.sin(a)])
const fixtures=[[118,18.4],[118.1,25.2],[116,17],[116.6,27.2],[122,29.9],...rocks]
for(let i=0;i<60*45;i++){
 const phase=i/60
 cam.position.set(123+Math.sin(phase)*8,-5,22+Math.cos(phase)*8)
 advance(1/60)
 for(const [j,{kind,dog,mark}]of actors.entries()){
  const {x,y,z}=dog.position
  assert(dog.visible&&mark.visible&&dog.userData.balanced()&&Number.isFinite(x+y+z))
  assert.equal(mark.position.x,x);assert.equal(mark.position.z,z)
  assert.equal(Math.abs(dog.scale.x),1)
  if(kind==='retriever'){
   assert(water.wet(x,z,.84,0));assert(y<water.level&&y>water.level-.35)
   assert(mark.position.y>water.level+.09)
  }else{
   if(i<480&&i%8===0)checkShadow(kind,mark)
   assert(!water.wet(x,z),'Dog in water '+kind)
   assert(Math.abs(z-water.z)>1.42,'Blocked approach '+kind)
   for(const [u,v]of fixtures)assert(Math.hypot(x-u,z-v)>.94,'Dog by fixture '+kind)
  }
  for(const e of actors.slice(0,j))assert(e.dog.position.distanceTo(dog.position)>1,kind+' crowding '+e.kind)
 }
}
const greeter=actors.find(d=>d.kind==='corgi')
P.x=greeter.dog.position.x;P.z=greeter.dog.position.z-.75
for(let i=0;i<45;i++)advance(1/60)
assert(greeter.attention>.95)
P.x=110;for(let i=0;i<45;i++)advance(1/60)
assert(greeter.attention<.05)
const before=actors.map(d=>d.dog.material.map.version)
INTERIOR.on=true;advance(.1);assert(drawn.every(d=>!d.visible))
INTERIOR.on=false;P.x=0;advance(.1);assert(drawn.every(d=>!d.visible))
assert.deepEqual(actors.map(d=>d.dog.material.map.version),before)
P.x=118;advance(.1);assert.equal(drawn.length,8)
assert(drawn.every(d=>d.visible))
console.log('Dog Beach OK · 4 dogs, 45 seconds of routes, slope shadows, west access, fixtures, water, greeting, interior and revisit')
