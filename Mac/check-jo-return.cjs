// Run with no arguments for source, or pass a packaged Park.html.
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const THREE=require('./Game/three.min.js')
const bundle=process.argv[2]&&fs.readFileSync(process.argv[2],'utf8')
function section(file,start,end){
 const src=bundle||fs.readFileSync(path.join(__dirname,file),'utf8')
 const a=src.indexOf(start),b=src.indexOf(end,a+1)
 assert(a>=0&&b>a,'Missing game section '+start)
 return src.slice(a,b)
}
const code=[
 section('neighbour-art.js','function joWrist(','function drawJo('),
 section('jo-season.js','function spot(r){','function frame(r,dt){'),
 section('neighbours.js','function release(r){','function hoops(r,dt){'),
 'const season={resolve};return {visitor,spot}'
].join('\n')
const noop=()=>{},mix=(a,b,t)=>a+(b-a)*t
const context=new Proxy({},{get:(obj,key)=>obj[key]??noop})
const makeCircle=()=>{
 const circle=new THREE.Group()
 circle.material={map:{image:{width:276,getContext:()=>context}}}
 return circle
}
const smooth=v=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t)}
for(const fps of [30,60,120])for(const chapter of [1,2,3])for(const good of [true,false]){
 const dt=1/fps,body=new THREE.Group(),shade={},rim=new THREE.Vector3(7.25,3.05,0)
 const r={court:{rim,z:0},turn:'you',leader:'you',index:0,copy:true,cpu:0,n:0,
  circle:makeCircle(),ball:new THREE.Group()}
 r.ball.userData.radius=.16
 let pose
 const scope={chapter,clock:0,TAU:Math.PI*2,mix,smooth,P:{x:0},MH:{near:()=>false},mark:{},target:noop,say:noop,
  names:['Jo','Pip','Nico','Ace'],letters:'HORSE',surfaceY:()=>0,playerGround:()=>0,rimAt:()=>rim.clone(),
  rival:{body,shade,texture:{},beginInk:noop},cam:{position:{x:1,z:7}},drawJo:(_,p)=>{pose=p},
  Math:Object.assign(Object.create(Math),{random:()=>good?0:.99})}
 const {visitor,spot}=Function(...Object.keys(scope),code)(...Object.values(scope))
 const pos=body.position,away=()=>Math.hypot(pos.x-(rim.x-1.55),pos.z+3.95)
 spot(r);visitor(r,dt)
 assert.equal(away(),0);assert.equal(pose.step,0)
 r.turn='cpu'
 for(let i=0;i<fps*4&&r.turn==='cpu';i++){
  visitor(r,dt)
  if(!r.shot||r.shot.time)continue
  assert(r.wind>=.84&&r.wind<.84+dt)
  assert.equal(r.shot.good,good)
  assert.deepEqual([pos.x,pos.z],r.point)
  assert.equal(pose.step,0)
 }
 assert.equal(r.turn,'you');assert.equal(r.wind,0);assert.equal(r.cpu,good?0:1)
 assert(away()>4,'visitor left before the shot finished')
 let stepped=false
 for(let i=0;i<fps;i++){
  const prev=pos.clone(),distance=away()
  visitor(r,dt)
  assert(pos.distanceTo(prev)<11*dt,'visitor snapped back after the shot')
  assert(away()<=distance+1e-8,'visitor followed the next circle')
  assert.deepEqual([shade.x,shade.z],[pos.x,pos.z])
  if(Math.abs(pose.step)>.5)stepped=true
 }
 assert(stepped&&away()<1e-8&&pose.step===0,'visitor must step back and settle')
}
console.log('H.O.R.S.E. · Pip, Nico and Ace returned after makes and misses at 30, 60 and 120 fps')
const trial=section('jo-season.js','function spot(r){','function camera(r){')
for(const outcome of ['won','lost','clock']){
 let near=false,hud='',clock
 const r={court:{rim:{x:7},z:0},n:0,turn:'you',index:0,left:45,circle:makeCircle()}
 const scope={chapter:4,TAU:2*Math.PI,result:'',caption:'',mark:{position:{}},target:noop,
  say:noop,playerGround:()=>0,MH:{near:()=>near,hud:t=>hud=t},
  INTERIOR:{scene:{add:noop},room:{score:(n,s)=>clock=s}}}
 const api=Function(...Object.keys(scope),trial+';return {spot,resolve,frame,status,result:()=>result}')(...Object.values(scope))
 api.spot(r);assert.equal(r.spotInk,'find0')
 api.status(r,'Hold Jump');assert.match(hud,/Find the circle/)
 near=true;api.frame(r,1);assert.equal(r.spotInk,'ready0')
 if(outcome==='clock'){
  api.frame(r,43);api.status(r,'Hold Jump');assert.match(hud,/1s left/)
  api.frame(r,1);assert.equal(clock,0);assert.match(hud,/Time up/)
 }else if(outcome==='lost')api.resolve(r,false)
 else for(let i=1;i<=5;i++){
  r.n=i;api.frame(r,.1);assert.equal(r.spotInk,'ready'+i)
  api.resolve(r,true)
 }
 assert.equal(api.result(),outcome)
}
console.log('Jo tryout · circle contact, progress, perfect run, miss and timeout')
