// Verify the same balance controls used by wheelies and loose balls.
// Pass the packaged Park.html to check that the build includes these controls.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const THREE=require('./Game/three.min.js')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const park=process.argv[2],game=park?fs.readFileSync(park,'utf8'):read('Game/neighborhood.html')
const balance=read('bike-wheelie.js'),phone=read('phone-ui.css')
if(park){
 assert(game.includes(balance),'Packaged bike-wheelie.js differs from source')
 assert(game.includes(phone),'Packaged phone-ui.css differs from source')
}
const start=game.indexOf('function rideMotion(v){'),end=game.indexOf('// Both shoes share this pose',start)
assert(start>=0&&end>start,'Missing vehicle physics')
const code=new vm.Script([balance,game.slice(start,end),
 '({rideMotion,footing,advanceBalance,wheelieMeter,wheelieMarker,wheelieUp,wheelieDown})'
].join('\n'))
const noop=()=>{},flat=()=>0
function field(){
 return {style:{},setAttribute(k,v){this[k]=v},querySelector:field,appendChild:noop}
}
function shoe(){
 // Use a flat sole at the local origin and measure contact in world space.
 const card=new THREE.Group(),pivot=new THREE.Group(),surface=new THREE.Group()
 card.scale.setScalar(.23);card.add(pivot);pivot.add(surface)
 surface.userData.n=0
 card.userData={pv:pivot,card:surface}
 return {card,o:{scale:1}}
}
const radii={basketball:.62*(20.7-1.89)*3.05/1.4/119,soccer:.18,beach:.285}
function simulation(kind,hz=60){
 const P={x:0,z:0,y:.015,yaw:0,vy:0,grounded:true},W={},inp={},cam=new THREE.PerspectiveCamera()
 const SHOES=[shoe(),shoe()],jumpSources=new Set()
 const api=code.runInNewContext({
  THREE,P,W,inp,cam,SHOES,jumpSources,scene:new THREE.Scene(),
  PS:{farScale:.9},SHOE_META:[{heel:[0,100],front:[0,100],h:100}],shoeWalk:0,
  document:{body:field(),createElement:field,getElementById:()=>null},addEventListener:noop,
  state:'play',INTERIOR:{},MISSIONS:{},tasksPanel:field(),mapBox:{classList:{contains:()=>false}},
  BALL_R:.015,SHOE_CLEARANCE:.235,JUMP_V:Math.sqrt(2*6.9*.8),clamp:THREE.MathUtils.clamp,
  rideSurface:()=>1,shoeStick:{weight:()=>1},pitchY:flat,surfaceY:flat,blocked:()=>false
 })
 const bike=kind==='bike',motion=bike?api.rideMotion({kind}):null
 const b=bike?motion.balance:api.footing,dt=1/hz
 const active=()=>bike?b.active:!!b.ball
 function tick(n=1,until=()=>false){
  for(let i=0;i<n;i++){
   if(bike)P.z-=motion.drive(dt,(inp.F?1:0)-(inp.B?1:0),0)*dt
   else b.step(dt)
   if(until())break
  }
 }
 if(bike){
  W.ride={motion}
 }else{
  const r=radii[kind],m=new THREE.Group(),ball={m,r,hy:r,bounce:kind==='basketball'}
  m.position.y=r
  if(kind==='beach'){ball.canRoll=()=>true;ball.settle=noop}
  else ball.b={x0:-30,x1:30,z0:-30,z1:30}
  b.targets=[ball]
  Object.assign(P,{grounded:false,jumping:true,y:r*2,vy:-1})
  assert(b.land(P.y+.2),kind+' landing')
 }
 function tapBack(){
  inp.B=true;tick(Math.floor(.07*hz));inp.B=false;tick()
 }
 // Hold the marker near a chosen position, with ordinary drift for each step.
 function hold(offset,n=1){
  for(let i=0;i<n;i++){b.tilt=offset/54;b.rate=0;tick()}
 }
 function pose(){
  const center=b.ball.m.position
  cam.position.copy(center).add(new THREE.Vector3(0,.8,2))
  b.pose()
  return SHOES.map(({card})=>{
   card.updateMatrixWorld(true)
   return card.userData.card.localToWorld(new THREE.Vector3(.5,0,0)).sub(center)
  })
 }
 return {P,inp,b,bike,motion,active,tick,tapBack,hold,pose,...api}
}
// Compare the painted rails with the actual steering limits. The yellow
// center covers the middle of one green strip, leaving two equal bands.
const svg=simulation('bike').wheelieMeter.innerHTML
const rails=[...svg.matchAll(/<rect\b[^>]+>/g)].map(([tag])=>
 Object.fromEntries([...tag.matchAll(/(\w+)="([^"]+)"/g)].map(([,k,v])=>[k,v])))
const [track,green,yellow]=rails
const bottom=r=>Number(r.y)+Number(r.height)
assert.deepEqual([+green.y,+yellow.y,bottom(yellow),bottom(green)],[59,71,115,127])
assert(+track.y<+green.y&&bottom(track)>bottom(green),'Both danger zones must be visible')
assert.notEqual(green.fill,yellow.fill)
for(const kind of ['bike',...Object.keys(radii)]){
 for(const hz of [20,60,120]){
  const g=simulation(kind,hz),{P,inp,b,hold,active}=g
  if(g.bike)g.tapBack()
  const name=kind+' at '+hz+' Hz'
  assert(active(),name+' did not start')
  for(const sign of [-1,1]){
   // Upper is negative screen Y. Both outside edges are still safe.
   for(const offset of [0,22,22.01,34,34.01,54]){
    b.tilt=sign*offset/54;b.rate=0
    g.advanceBalance(b,0,false)
    const travel=offset>22&&offset<=34?-sign:0
    assert.equal(b.travel,travel,name+' travel at '+sign*offset)
    assert.equal(b.outsideSince===null,offset<=34,name+' danger at '+sign*offset)
    if(travel){
     const arrow=travel>0?g.wheelieUp:g.wheelieDown
     assert.equal(arrow.fill,green.fill)
     assert.equal(g.wheelieMarker.fill,green.fill)
    }
   }
   hold(0)
   const start=P.z
   hold(sign*28,.4*hz)
   assert((P.z-start)*sign>.1,name+' direction in green')
   const rolling=P.z
   inp.F=sign>0;inp.B=sign<0;hold(sign*28);inp.F=inp.B=false;g.tick()
   assert((P.z-rolling)*sign>0&&active(),name+' corrective tap reversed travel')
   for(const offset of [0,sign*48]){
    hold(sign*28,.25*hz)
    const stop=P.z
    hold(offset,.4*hz)
    assert.equal(P.z,stop,name+' coasting outside green')
    hold(sign*28)
    assert(active()&&b.outsideSince===null,name+' recovery')
   }
  }
  hold(45,hz)
  assert(active(),name+' fell before one second')
  hold(45)
  assert(!active(),name+' still balancing after a second in danger')
 }
 // Cross the yellow band using actual controls without positioning the marker.
 for(const key of ['F','B']){
  const g=simulation(kind)
  if(g.bike)g.tapBack()
  g.inp[key]=true;g.tick(70,()=>!!g.b.travel)
  const direction=key==='F'?1:-1,z=g.P.z
  assert.equal(g.b.travel,direction,kind+' control '+key)
  g.inp[key]=false;g.tick(3)
  assert((z-g.P.z)*direction>0,kind+' release should keep rolling in green')
  g.inp[key==='F'?'B':'F']=true;g.tick(100,()=>g.b.travel===-direction)
  assert(g.active()&&g.b.travel===-direction,kind+' steering across center')
 }
}
for(const [kind,r] of Object.entries(radii)){
 const g=simulation(kind),rest=g.pose()
 for(const key of ['F','B']){
  g.inp[key]=true
  let lift=0
  for(let i=0;i<40;i++){
   g.hold(0);g.inp[key]=false
   const now=g.pose()
   const contact=Math.min(...now.map(p=>Math.abs(p.length()-r-.003)))
   assert(contact<1e-6,kind+' planted sole left the ball')
   now.forEach((p,j)=>{
    lift=Math.max(lift,p.y-rest[j].y)
    if(i>=20)assert(p.distanceTo(rest[j])<1e-6,kind+' idle sole drift')
   })
  }
  assert(lift>.025,kind+' missing corrective step')
 }
 g.inp.J=true;g.tick()
 assert(!g.active()&&g.wheelieMeter.hidden&&g.P.vy>0,kind+' jump off')
}
{
 const g=simulation('bike')
 g.inp.B=true;g.tick(70)
 assert(g.motion.speed<-.4&&!g.active(),'Back still reverses the bike')
 g.inp.B=false;g.tick(3);g.tapBack()
 assert(!g.active(),'No wheelie when backing up')
 g.inp.F=true;g.tick(50);g.inp.F=false;g.tapBack()
 assert(g.active()&&g.motion.speed===0,'Moving wheelie stops in yellow')
}
console.log('Balance passed on bike, basketball, soccer ball and beach ball. Bands, steering, recovery, reverse, shoe contact and idle stability checked.')
