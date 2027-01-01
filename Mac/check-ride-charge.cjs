// Exercise the real input handlers, charge curve, ride physics and chase projection.
// Run against the source, or pass the packaged Park.html.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const THREE=require('./Game/three.min.js')
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'Game/neighborhood.html'),'utf8')
const bike=process.argv[2]?source:fs.readFileSync(path.join(__dirname,'bike-wheelie.js'),'utf8')
function code(a,b,s=source){
 const start=s.indexOf(a),end=s.indexOf(b,start+a.length)
 assert(start>=0&&end>start,'Missing '+a)
 return s.slice(start,end)
}
const noop=()=>{},key={},touch={},on=group=>(k,f)=>group[k]=f
const field=()=>({style:{},setAttribute(k,v){this[k]=v}})
let jumpSize=68
const button={addEventListener:on(touch),dataset:{k:'J'},setPointerCapture:noop,
 getBoundingClientRect:()=>({left:100-jumpSize/2,top:100-jumpSize/2,width:jumpSize,height:jumpSize})}
let dialog=false,map=false,gap=0,dockHeight=36,look=0
const document={createElement:()=>({...field(),firstElementChild:{lastElementChild:field()}}),
 body:{appendChild:noop},addEventListener:noop,querySelectorAll:()=>[button],
 querySelector:k=>k==='dialog[open]'?dialog:{
  getBoundingClientRect:()=>({height:dockHeight,top:yFloor,right:(world.innerWidth-gap)/2,left:(world.innerWidth+gap)/2})}}
const W={ride:null},P={x:0,y:.015,z:0,yaw:0},inp={},cam=new THREE.PerspectiveCamera(60,2,.1,400)
const world={P,inp,cam,THREE,W,WARDROBE:W,document,state:'play',addEventListener:on(key),talkKey:noop,
 talk:null,INTERIOR:{},mapBox:{classList:{contains:()=>map}},tasksPanel:{style:{}},rideSurface:()=>1,
 clamp:THREE.MathUtils.clamp,talkCamYaw:()=>P.yaw+look,homeClimb:null,PS:{size:.32},subwaySteps:()=>null,
 lookPitch:0,followShoes:noop,shoeView:{ballPitch:0},P2:{},wheelieMeter:{},SHOES:[],rideCords:[],WALK:2,WALK_MULS:{ride:1.8},shoeRoot:{position:{}}}
world.window=world
const api=vm.runInNewContext([
 code('const jumpSources=new Set();',"document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelRideJump()"),
 code("addEventListener('blur',()=>{\n  // A key released", 'let dragging=false'),
 code("document.querySelectorAll('#ui button')",'// ---- on-screen prompts'),
 code('function rideMotion(v){','// Both shoes share this pose'),
 code('function bikeBalance(s){','\n  }',bike)+'}',
 code('function dismount(hop=false){','// the shoes stand still on a ride'),
 code('const LESSON_PITCH=', 'let tiltKey='),
 code('const FOLLOW_SCALE=', ';')+';',
 code('function updateCam(dt){','// ---- ground leaves'),
 'function jump(motion){'+'const onRamp=false;'+code('if(inp.J&&P.grounded){P.vy=motion?', 'const gy=playerGround(')+'}',
 '({jump,rideMotion,rideMeter,rideFill,jumpSources,showRideJump,guardRideJump,dismount,updateCam})'
].join('\n'),world)
const {rideMeter,rideFill}=api
const space=(down,repeat=false)=>key[down?'keydown':'keyup']({key:' ',repeat,preventDefault:noop})
const pointer=(type,x=0,y=0,id=7)=>touch[type]({type,pointerId:id,preventDefault:noop,
 clientX:100+x*jumpSize/2,clientY:100+y*jumpSize/2})
let v,s,yFloor
function screen(w,h){
 world.innerWidth=w;world.innerHeight=h;yFloor=h-Math.max(40,.05*h)-36
 cam.aspect=w/h;cam.updateProjectionMatrix()
}
function mount(kind){
 api.jumpSources.clear();inp.J=false;P.grounded=true;P.yaw=0;P.vy=0
 v=W.ride={kind,w:{skate:.81,bike:1.072,scooter:1}[kind],m:new THREE.Group(),editScale:1,updatePose:noop}
 v.m.rotation.y=Math.PI/2
 s=v.motion=api.rideMotion(v)
 s.view=1
}
function step(dt=1/60,turn=0){
 api.guardRideJump()
 if(world.P2.blockJump)inp.J=false // INTRO.holdStep's input gate
 s.drive(dt,0,turn);api.jump(s)
 api.updateCam(dt);api.showRideJump(v)
}
function bounds(){
 const [x,y]=rideMeter.style.transform.match(/-?\d+/g).map(Number),width=parseFloat(rideMeter.style.width)
 return {x,y,width,bottom:y+width/5.2}
}
for(const [kind,lo,hi] of [['skate',.27,1.36],['bike',.22,.94],['scooter',.26,1.15]]){
 for(const [w,h] of [[568,320],[844,390],[1024,768],[1440,900]])for(const fps of [20,30,60,120]){
  screen(w,h)
  let last=-1
  for(const seconds of [0,.2,.35,.55,1.5]){
   mount(kind);space(true)
   for(let i=0;i<Math.round(seconds*fps);i++){
    step(1/fps)
    assert(P.grounded)
   }
   let fraction=0
   if(seconds){
    assert(!rideMeter.hidden)
    fraction=rideFill.width/96
    assert(fraction>0&&fraction<=1)
    if(seconds>=.55)assert(Math.abs(fraction-1)<1e-6)
    const {x,y,width,bottom}=bounds()
    assert(x>=40&&x+width<=w-40&&y>=40&&bottom<yFloor,'Meter clipped or behind editor dock')
    if(h>=900)assert(y>h*.82,'Expected meter below the wheels')
   }
   space(false);step(1/fps)
   const height=P.vy**2/(2*s.gravity())
   assert(Math.abs(height-(lo+fraction*(hi-lo)))<1e-6)
   assert(!P.grounded&&rideMeter.hidden&&height>=last-1e-6)
   last=height
  }
 }
 // A split phone dock leaves a clear strip between the button groups.
 for(const [w,h,split,size] of [[568,320,116,140],[844,390,143,44],[1440,900,6,36]]){
  screen(w,h);gap=split;dockHeight=size
  if(h<500)yFloor=h-Math.max(14,.04*h)-size
  mount(kind);space(true)
  for(let i=0;i<16;i++)step()
  for(look of [0,-Math.PI/2,Math.PI/2,Math.PI]){
   step()
   const {x,y,width,bottom}=bounds()
   const axle=v.w*(kind==='bike'?.30:kind==='skate'?.29:.4)
   for(const z of [-axle,axle]){
    const wheel=new THREE.Vector3(0,0,z).project(cam)
    assert(y>=(1-wheel.y)*h/2,'Overlapped wheels looking back')
   }
   if(bottom>=yFloor)assert(x>(w-gap)/2&&x+width<(w+gap)/2&&bottom<=yFloor+size,'Phone controls')
  }
  look=0;gap=0;dockHeight=36
 }
 for(const reason of ['pointercancel','lostpointercapture','pointerup','blur','map','dialog','exit']){
  mount(kind);pointer('pointerdown');for(let i=0;i<18;i++)step()
  assert(!rideMeter.hidden)
  if(reason==='exit'){api.dismount();assert(!W.ride&&rideMeter.hidden);continue}
  if(reason==='blur')key.blur()
  else if(reason==='map')map=true
  else if(reason==='dialog'){api.jumpSources.clear();dialog=true}
  else pointer(reason)
  pointer('lostpointercapture');step();map=dialog=false;step()
  assert(rideMeter.hidden&&!s.charge&&P.grounded===(reason!=='pointerup'),kind+' '+reason)
 }
 mount(kind);s.speed=2;space(true)
 for(let n=0;n<12;n++)step()
 step(.02,1);assert(s.slideHeld&&rideMeter.hidden)
 step();space(false);step();assert(P.grounded)
 mount(kind);space(true);space(false);step();space(true);step()
 assert(s.trick==={skate:'Kickflip',bike:'Tuck',scooter:'Tailwhip'}[kind]&&rideMeter.hidden)
}
mount('scooter');world.WALK_MULS.ride=1.8;world.P2.blockJump=true;space(true)
for(let n=0;n<45;n++)step()
space(false);step();assert(P.grounded&&rideMeter.hidden)
console.log('Ride charge passed on skate, bike and scooter. Tap, power, cancellation, skids and tricks checked at four sizes and frame rates.')

// Drive the actual joystick, model and landing code without rendering or touching saves.
const stick={},pad={...field(),dataset:{},classList:{add:noop,remove:noop},setPointerCapture:noop,
 querySelector:()=>({...field(),removeAttribute:noop}),addEventListener:on(stick),
 getBoundingClientRect:()=>({left:0,top:0,width:120,height:120})}
Object.assign(document,{documentElement:{classList:{toggle:noop}},head:{appendChild:noop},
 createElement:k=>k==='span'?pad:{getContext:()=>new Proxy({},{get:()=>noop})},querySelector:k=>k==='#ui div'?{appendChild:noop}:null})
let lesson=false,landed=[],wall=false
Object.assign(world,{TAU:Math.PI*2,BALL_R:.015,PLAYER_SHOE_SCALE:1,lookYaw:0,footPlant:null,tiltKey:0,
 PS:{idleFrame:'still',shadow:{show:true}},PSF:{still:{toe:[1,1],heel:[0,1],dx:0,dy:0}},
 pedalPoint:new THREE.Vector3(),shoeShow:noop,impactShoe:noop,sockFrame:noop,_shoePlane:{},
 playerGround:()=>0,skatePlaza:{rails:[]},MH:{toast:noop},
 SKATE_LESSONS:{hold:()=>false,active:()=>lesson,land:t=>landed.push(t)},
 plantTarget:()=>wall?{x:1,z:0,t:0}:null})
for(let j=0;j<2;j++){
 const card=new THREE.Group(),shadow=new THREE.Group()
 card.userData={card:{},pv:new THREE.Group()};shadow.userData.card=new THREE.Group()
 world.SHOES.push({card,shadow,dash:{},hdash:{}})
}
const joystick=fs.readFileSync(path.join(__dirname,'joystick.js'),'utf8')
if(process.argv[2])assert(source.includes(joystick))
const stunt=vm.runInNewContext([joystick+';',fs.readFileSync(path.join(__dirname,'street-art.js'),'utf8'),fs.readFileSync(path.join(__dirname,'ink3d.js'),'utf8'),
 code('const chargePlane=', 'function mount(v){'),
 code('const PLANT_REACH=', ';')+';',code('function plantStep(', 'function posePlant('),
 'function flight(motion,dt){const gy=BALL_R,fx=0,fz=-1;'+code('if(motion?.contact(dt,gy,fx,fz))','for(const m of pieces){')+'}',
 '({stick:shoeStick,plantStep,skatePose,flight,model:streetModel3(THREE,"skate")})'
].join('\n'),world)
world.P2.blockJump=false
// Boost cadence and speed, without advancing the jump or steering clocks.
for(const fps of [24,60,120])for(const [kind,limit,period] of [['skate',4.55,.56],['scooter',4.15,.44],['bike',5.6,0]]){
 const dt=1/fps
 for(const held of [false,true]){
  mount(kind)
  let peak=0,firstKick=0
  for(let i=1;i<=fps*3;i++){
   peak=Math.max(peak,s.drive(dt,1,0,held))
   assert(s.canBoost)
   if(period&&!s.push&&!firstKick)firstKick=i*dt
  }
  assert(Math.abs(peak-limit*(held?1.25:1))<1e-6,kind+' top speed')
  if(period)assert(Math.abs(firstKick-period/(held?1.5:1))<=dt,kind+' kick duration')
  for(let i=0;i<fps;i++)s.drive(dt,1,0,false)
  assert(s.speed<=limit+.001,kind+' cruise speed on release')
  for(const dir of [0,-1]){
   s.drive(dt,dir,0,true)
   assert(!s.canBoost,kind+' coast or brake')
  }
  P.grounded=false
  const speed=s.speed
  assert.equal(s.drive(dt,1,0,true),speed)
  assert(!s.canBoost)
  mount(kind);space(true);s.drive(dt,1,0,true)
  assert(!s.canBoost&&s.charge===dt)
  space(false)
 }
}
mount('scooter');world.WALK_MULS.ride=1.8;world.P2.blockJump=true
for(let n=0;n<180;n++)s.drive(1/60,1,0,true)
assert(!s.canBoost&&s.speed<=world.WALK*world.WALK_MULS.ride)
world.P2.blockJump=false
console.log('Ride Run passed · forward caps, kick times, coast, brake, air, Jump charge and timed scooter')
function ollie(fps,hold=.6,kind='skate'){
 Object.assign(P,{y:.015,jumping:false});landed=[]
 mount(kind);v.skating=s
 space(true)
 for(let i=0;i<Math.round(hold*fps);i++)step(1/fps)
 space(false);step(1/fps)
 assert(!P.grounded)
}
function trickKey(name,down){
 key[down?'keydown':'keyup']({key:name,preventDefault:noop})
}
const moves=[['','Kickflip',0,0],['ArrowUp','Kickflip',0,-1],['ArrowDown','360 Shove-it',0,1],
 ['ArrowLeft','Frontside 360',-1,0],['ArrowRight','Tre Flip',1,0]]
// A release and the next press may arrive between the same two frames.
for(const touchInput of [false,true]){
 mount('skate');v.skating=s;s.speed=2
 const press=down=>touchInput?pointer(down?'pointerdown':'pointerup'):space(down)
 press(true)
 for(let i=0;i<14;i++)step(.05)
 assert.equal(s.charge,.55)
 press(false);press(true)
 step(.05,-1)
 assert(!P.grounded&&s.fullOllie&&inp.J,'A rapid second press swallowed the ollie')
 press(false);step(.05) // steering released before the first airborne update
 assert.equal(s.trick,touchInput?'':'Tre Flip')
}
// A short chord can finish between updates, including the tick of takeoff.
for(const fps of [20,30,60,120])for(const useStick of [false,true])
for(const rapid of [true,false])for(const [name,title,dx,dy] of moves){
 const dt=1/fps,press=down=>useStick?pointer(down?'pointerdown':'pointerup'):space(down)
 mount('skate');v.skating=s;s.speed=2
 press(true)
 for(let i=0;i<Math.ceil(.6*fps);i++)step(dt)
 press(false)
 if(!rapid)step(dt)
 if(useStick)stick.pointerdown({clientX:60+40*dx,clientY:60+40*dy,button:0,pointerId:3,preventDefault:noop,stopPropagation:noop})
 else if(name)trickKey(name,true)
 press(true);press(false)
 if(useStick)stick.pointerup({pointerId:3})
 else if(name)trickKey(name,false)
 if(rapid)step(dt)
 step(dt)
 assert.equal(s.trick,useStick?'':title,`Unexpected second tap direction: ${title} at ${fps}fps, stick=${useStick}, rapid=${rapid}`)
}
// A swipe must commit on exit, including a flick between ticks. A second
// finger, returning inside, cancellation after launch and lift cannot change it.
const swipes=[[-1,0,'Frontside 360'],[-.8,-.8,'360 Shove-it'],[0,-1,'Kickflip'],
 [.8,-.8,'Heelflip'],[1,0,'Tre Flip']]
for(const size of [51,68,129])for(const kind of ['skate','bike','scooter'])
for(const hold of [0,.25,.6])for(const [x,y,title] of [...swipes,[0,0,'']]){
 jumpSize=size
 const expected=title?({skate:title,bike:'Tuck',scooter:'Tailwhip'})[kind]:''
 mount(kind);s.speed=2;P.y=.015;landed=[]
 const steer=dir=>stick.pointermove({pointerId:3,clientX:60+40*dir,clientY:60})
 stick.pointerdown({clientX:100,clientY:60,button:0,pointerId:3,preventDefault:noop,stopPropagation:noop})
 pointer('pointerdown')
 pointer('pointermove',0,-1.3,3)
 pointer('pointermove',x*.7,y*.7)
 let slid=false
 for(let n=0;n<hold*60;n++){step(1/60,-1);slid ||= Math.abs(s.slide)>.01}
 assert(P.grounded&&api.jumpSources.size===1)
 const power=s.jumpPower()
 if(hold)assert(power>0&&slid,'Steering lost the slide or the jump charge '+[size,kind,hold,title,power,slid])
 if(title)pointer('pointermove',x,y)
 else pointer('pointerup')
 assert.equal(api.jumpSources.size,0)
 step(1/60,-1)
 assert(!P.grounded&&rideMeter.hidden)
 assert.equal(s.trick,expected)
 const [base,boost]={skate:[.27,1.09],bike:[.22,.72],scooter:[.26,.89]}[kind]
 assert(Math.abs(P.vy**2/(2*s.gravity())-base-power*boost)<1e-6)
 pointer('pointermove');pointer('pointermove',-1,0)
 pointer('pointercancel');pointer('lostpointercapture')
 steer(-1)
 for(let i=0;i<90&&!P.grounded;i++){
  s.drive(1/60,0,1);api.jump(s);stunt.flight(s,1/60)
  if(!P.grounded)assert.equal(s.trick,expected)
 }
 stick.pointerup({pointerId:3})
 assert(P.grounded&&!s.trick&&!s.swipe&&!s.buttonAir)
 assert.equal(s.landingName,expected)
 pointer('pointerup');step()
 assert(P.grounded&&!s.charge)
 pointer('pointerdown');pointer('pointerup');step()
 assert(!P.grounded&&!s.trick)
}
jumpSize=68
for(const [x,y,move] of [[.9,-1,'Kickflip'],[.99,0,''],[0,1.2,'']]){
 mount('skate')
 pointer('pointerdown',.9,0);pointer('pointerup',x,y);step()
 assert(!P.grounded);assert.equal(s.trick,move)
}
lesson=true
for(const [x,y,move] of [[0,-1,'Kickflip'],[-1,0,'Spin'],[1,0,'Spin']]){
 mount('skate');pointer('pointerdown');pointer('pointermove',x,y);step()
 assert.equal(s.trick,move);pointer('pointerup')
}
lesson=false
mount('scooter');world.WALK_MULS.ride=1.8;world.P2.blockJump=true
pointer('pointerdown');pointer('pointermove',0,-1);step();pointer('pointerup');step()
assert(P.grounded&&!s.trick);world.P2.blockJump=false
console.log('Jump swipes passed · all directions, scales, steering, charge, timing, interruption, lessons and timed scooter')
const ray=new THREE.Raycaster(),up=new THREE.Vector3(0,1,0),down=new THREE.Vector3(0,-1,0)
for(const fps of [30,60,120])for(const swipe of [false,true])
for(const [name,title,dx,dy] of swipe?swipes.map(([x,y,t])=>['',t,x,y]):moves){
 const dt=1/fps
 if(swipe){
  mount('skate');v.skating=s;P.y=.015;landed=[]
  pointer('pointerdown')
  for(let i=0;i<Math.ceil(.6*fps);i++)step(dt)
  pointer('pointermove',dx,dy);step(dt);pointer('pointerup')
 }else{
  ollie(fps)
  // Check a late keyboard trick too.
  while(P.vy>0)stunt.flight(s,dt)
  if(name)trickKey(name,true)
  space(true)
  const weight=k=>inp[k]?stunt.stick.weight(k):0
  s.drive(dt,weight('F')-weight('B'),weight('L')-weight('R'));api.jump(s)
  if(name)trickKey(name,false)
  space(false)
 }
 v.editScale=swipe?.8:1.2
 v.m.scale.setScalar(v.editScale)
 stunt.model.scale.setScalar(v.w/100);v.m.add(stunt.model)
 assert.equal(s.trick,title)
 let flipped=false,shoved=false,spun=false,prior=null
 for(let i=0;i<fps&&!P.grounded;i++){
  if(i)s.drive(dt,0,0)
  stunt.flight(s,dt);stunt.skatePose(v,dt)
  v.m.updateMatrixWorld(true)
  if(s.flip)flipped=Math.sign(s.flip)
  if(s.shove)shoved=Math.sign(s.shove)
  if(s.spin)spun=true
  if(prior)assert(v.m.quaternion.angleTo(prior)<56*dt,'Deck snapped '+title)
  prior=v.m.quaternion.clone()
  for(const {card} of world.SHOES){
   const local=v.m.worldToLocal(card.position.clone())
   if(!s.lift){
    assert(Math.abs(local.y-(v.w*.15+.003))<1e-6&&Math.abs(local.x)<.29*v.w&&Math.abs(local.z)<.1*v.w,'Missed deck '+title)
   }else{
    ray.set(card.position.clone().add(up),down)
    const top=ray.intersectObject(v.m,true)[0]
    assert(!top||top.distance>=.999,'Deck clips shoe '+title+' at '+s.trickTime+' '+top?.distance)
   }
  }
 }
 assert(P.grounded&&!s.lift&&!s.shove&&!s.spin&&!s.flip&&!s.fullOllie)
 assert.deepEqual(landed,[title])
 assert.equal(s.landingName,title)
 assert.equal(flipped,title==='Heelflip'?-1:(title==='Kickflip'||title==='Tre Flip')?1:false)
 assert.equal(shoved,title==='360 Shove-it'?1:title==='Tre Flip'?-1:false)
 assert.equal(spun,title==='Frontside 360')
}
// One directional move per jump, including chords and short flicks whose
// down and up events both arrive between two physics ticks.
for(const fps of [20,30,60,120])for(const useStick of [false,true]){
 const dt=1/fps
 const press=down=>useStick?pointer(down?'pointerdown':'pointerup'):space(down)
 function point([name,,dx,dy],down){
  if(!useStick)trickKey(name,down)
  else if(down)stick.pointerdown({clientX:60+40*dx,clientY:60+40*dy,button:0,pointerId:3,preventDefault:noop,stopPropagation:noop})
  else stick.pointerup({pointerId:3})
 }
 const weight=k=>inp[k]?stunt.stick.weight(k):0
 function tick(){
  s.drive(dt,weight('F')-weight('B'),weight('L')-weight('R'))
  api.jump(s)
  if(!P.grounded)stunt.flight(s,dt)
 }
 for(const move of moves.slice(1))for(const hold of [0,.25,.6])
 for(const when of ['before','after','rising','falling']){
  const title=useStick?'':move[1],context=[fps,useStick,hold,title,when].join(' ')
  mount('skate');v.skating=s;s.speed=hold?0:2;P.y=.015;landed=[]
  if(when==='before')point(move,true)
  press(true)
  if(when==='before')point(move,false)
  if(when==='after'){point(move,true);point(move,false)}
  for(let i=0;i<Math.ceil(hold*fps);i++)tick()
  press(false);tick()
  assert(!P.grounded,context)
  if(when==='before'&&move[0]==='ArrowUp'){
   assert(!s.trick,'Held throttle triggered '+context)
   point(move,true);point(move,false);tick()
  }else if(when==='rising'||when==='falling'){
   assert(!s.trick,context)
   if(when==='falling')while(P.vy>-.65)tick()
   point(move,true);point(move,false);tick()
  }
  assert.equal(s.trick,title,context)
  const other=move===moves[1]?moves[2]:moves[1]
  point(other,true);press(true);press(false);point(other,false)
  let settled=false
  for(let i=0;i<2*fps&&!P.grounded;i++){
   tick()
   if(!P.grounded){
    assert.equal(s.trick,title,context)
    settled ||= !s.lift&&[s.flip,s.spin,s.shove].some(n=>Math.abs(n)===1)
   }
  }
  assert(P.grounded&&(useStick||settled)&&!s.freeOllie&&!s.trick&&!s.tapTrick,context)
  assert.deepEqual(landed,[title],context)
  press(true);press(false);tick()
  assert(!P.grounded&&!s.trick,'Previous trick leaked into a neutral jump')
 }
 // Travel through a jump at speed with the throttle pinned. Repeating a
 // key or rocking the stick across the trick threshold isn't a new press.
 for(const name of (useStick?['stick']:['ArrowUp','w']))for(const hold of [0,.25,.6]){
  const move=[name,'Kickflip',0,-1]
  mount('skate');v.skating=s;P.y=.015;s.speed=2;landed=[]
  point(move,true);tick()
  press(true)
  for(let i=0;i<Math.ceil(hold*fps);i++)tick()
  press(false);tick()
  assert(!P.grounded&&!s.trick&&!s.tapTrick&&s.speed>0,'Forward should keep rolling')
  if(useStick){
   for(const y of [21,49,24])stick.pointermove({pointerId:3,clientX:60,clientY:y})
  }else key.keydown({key:name,repeat:true,preventDefault:noop})
  tick()
  assert(!s.trick&&!s.tapTrick,'Forward hold retriggered in the air')
  // The entire release and re-press can fall between physics updates.
  if(useStick){
   for(const y of [60,20])stick.pointermove({pointerId:3,clientX:60,clientY:y})
  }else{
   point(move,false);point(move,true)
  }
  point(move,false);tick()
  assert.equal(s.trick,useStick?'':'Kickflip')
  point(moves[2],true);point(moves[2],false);tick()
  for(let i=0;i<2*fps&&!P.grounded;i++)tick()
  assert.deepEqual(landed,[useStick?'':'Kickflip'])
 }
 // Continuous forward travel never spends the trick slot, even at the apex.
 for(const turn of [false,true]){
  mount('skate');v.skating=s;P.y=.015;s.speed=2;landed=[]
  point(moves[1],true);press(true);press(false);tick()
  if(turn){
   if(useStick)stick.pointermove({pointerId:3,clientX:100,clientY:60})
   else point(moves[4],true)
  }
  for(let i=0;i<2*fps&&!P.grounded;i++)tick()
  assert.deepEqual(landed,[turn&&!useStick?'Tre Flip':''])
  if(!turn){
   for(const repeat of [false,true]){
    press(true);press(false);tick()
    assert(!P.grounded&&!s.trick,'Travel through consecutive ollies')
    if(repeat){point(moves[1],false);point(moves[1],true)}
    for(let i=0;i<2*fps&&!P.grounded;i++)tick()
   }
   assert.deepEqual(landed,['','',useStick?'':'Kickflip'])
  }
  point(moves[1],false)
  if(turn&&!useStick)point(moves[4],false)
 }
 // A quick flick during charge must survive later neutral updates.
 mount('skate');v.skating=s;P.y=.015;landed=[]
 press(true);tick()
 point(moves[3],true);point(moves[3],false)
 for(let i=0;i<fps/4;i++)tick()
 press(false);tick()
 for(let i=0;i<2*fps&&!P.grounded;i++)tick()
 assert.deepEqual(landed,[useStick?'':'Frontside 360'])
 // Only a keyboard double tap can add a kickflip between frames.
 mount('skate');v.skating=s;P.y=.015
 press(true);press(false);press(true);press(false)
 tick();tick();assert.equal(s.trick,useStick?'':'Kickflip')
}
// A longer frame just before landing must still leave both soles
// on the tape. Exercise a late input from each part of the frame pattern.
for(let start=0;start<5;start++){
 mount('skate');v.skating=s;P.y=.015;landed=[]
 space(true);space(false)
 let settled=false,entered=false
 for(let i=0;i<90;i++){
  const dt=1/[27,75,38,120,47][(start+i)%5]
  if(!entered&&!P.grounded&&P.vy<=-.8){
   trickKey('ArrowRight',true);trickKey('ArrowRight',false);entered=true
  }
  s.drive(dt,0,0);api.jump(s);stunt.flight(s,dt)
  if(P.grounded)break
  settled ||= !s.lift&&s.flip===1&&s.shove===-1
 }
 assert(settled&&P.grounded,'Late Tre Flip missed the tape on a long frame')
 assert.deepEqual(landed,['Tre Flip'])
}
// Lessons remain deliberate second presses. Steering on its own is free.
lesson=true
ollie(60);s.drive(1/60,1,-1);assert(!s.trick)
space(true);s.drive(1/60,0,0);space(false);assert.equal(s.trick,'Kickflip')
lesson=false
for(const kind of ['skate','bike','scooter']){
 for(const hold of [.2,.6]){
  lesson=hold>.5
  ollie(60,hold,kind);space(true);s.drive(1/60,1,-1);space(false)
  assert.equal(s.trick,{skate:lesson?'Spin':'Tre Flip',bike:'Tuck',scooter:'Tailwhip'}[kind])
 }
}
lesson=false
ollie(60);s.speed=2;space(true);s.drive(1/60,1,-1);space(false);inp.J=false
world.skatePlaza.rails=[{stoop:true,top:1,x:0,z:0,dx:0,dz:-1,k:1,half:2,pitch:0}]
P.y=1.02;P.vy=-.1
assert(s.contact(1/60,.015,0,-1)&&s.rail&&!s.trick&&!s.fullOllie&&!s.shove&&!s.lift)
ollie(60);trickKey('ArrowUp',true);s.drive(1/60,1,0);trickKey('ArrowUp',false);assert.equal(s.trick,'Kickflip')
wall=true;space(true)
assert(stunt.plantStep(1/60,s,0)&&!s.fullOllie&&!s.trick)
console.log('Directional ollie tricks passed · keyboard, stick, actual deck clearance, landings, lessons, wall plant and rail catch')

// The practice shortcut borrows the mission's launch point without starting
// or advancing the five-air challenge. The mission HUD still counts each landing.
const startup=process.argv[2]?fs.readFileSync(path.join(path.dirname(process.argv[2]),'runtime.js'),'utf8'):fs.readFileSync(path.join(__dirname,'runtime.js'),'utf8')
const trial=code("if(data.mode==='tricks')", 'if(data.activity)',startup)
let mission,after,point,progress,completed
const rig={kind:'skate',motion:{},m:new THREE.Group()}
const practice={data:{mode:'tricks'},P:{},MISSIONS:{},WARDROBE:{},INTERIOR:{},SK:{x0:0,x1:24,z0:0,z1:20},
 MH:{onStep:f=>after=f,hud:t=>progress=t,missionDone:id=>completed=id},missionRegister:m=>mission=m,tp:(...pos)=>point=pos,
 RIDES:[rig],RIDE_API:{mount:b=>practice.WARDROBE.ride=b},skatePlaza:{rails:[{group:new THREE.Group(),x:10,z:6,dx:1,dz:0}]}}
vm.runInNewContext(code('const skS={air:false,count:0}', '// ================= SOCCER')+trial,practice)
assert.equal(practice.WARDROBE.ride,rig)
assert.equal(point[0],3.8)
assert.equal(practice.MISSIONS.active,undefined)
function land(){
 practice.P.grounded=false;after()
 practice.P.grounded=true;after()
}
land();mission.frame(0,practice.MH);assert.match(progress,/0 of 5/)
practice.MISSIONS.active=mission;mission.start()
rig.motion.landingName='Tre Flip';land()
mission.frame(0,practice.MH)
assert.match(progress,/1 of 5/)
for(let i=1;i<5;i++)land()
mission.frame(0,practice.MH)
assert.match(progress,/5 of 5/)
assert.equal(completed,'phys.skatepark')

// No passive text boxes on the street, even when missions call the old hook.
for(const marker of ['id="prompt"','id="count"','Blocked. Walk around it.', 'questToast','toastEl','debugLabel','bumpMsgT'])
 assert(!source.includes(marker),'Retired gameplay UI returned: '+marker)
const hooks=vm.runInNewContext('({'+code('  hud(text){if(MISSIONS.active)', '  near(x,z,r)')+'})')
for(const text of ['Kickflip!','You found the tooth.'])hooks.toast(text)
console.log('Skateboard practice starts mounted, the park counts five landings and boxed messages stay retired.')

// A button mount is a visual hop onto a parked ride, not a scoring jump.
const mountFunctions=code('function hopOn(v,summon=false){',process.argv[2]?'// Loose rides':'/*RIDE_EXIT*/')
for(const kind of ['skate','bike','scooter'])for(const fps of [30,60,120]){
 for(const approach of ['street','blocked','pocket']){
  if(kind!=='skate'&&approach==='pocket')continue
  const sounds=[],P={x:0,y:.015,z:0,yaw:0,grounded:true},W={}
  const SHOES=[0,1].map(j=>{
   const card=new THREE.Group(),pv=new THREE.Group(),art=new THREE.Group()
   card.userData={card:art,pv};art.userData.n='still';card.position.set(j?.1:-.1,.015,0)
   card.rotation.y=.65
   return {card,stepYaw:.65}
  })
  const ctx={P,W,SHOES,THREE,INTERIOR:{},homeClimb:null,BALL_R:.015,SHOE_CLEARANCE:.235,
   SHOE_L:.24,SHOE_PU:.001,PS:world.PS,PSF:world.PSF,SHOE_META:{still:{h:1}},
   clamp:THREE.MathUtils.clamp,playerGround:()=>0,streetWet:()=>false,WALK_MULS:{},
   openGround:x=>approach!=='blocked'||x<.6,SKATE_LESSONS:{active:()=>false,canRide:()=>true},
   rideMotion:()=>({charge:0,air:0,trick:''}),cancelRideJump:noop,gameSound:{hit:k=>sounds.push(k)}}
  const board=vm.runInNewContext(mountFunctions+'\nhopOn',ctx)
  const v={kind,m:new THREE.Group(),x:1.2,z:0,available:()=>true,K:{mul:1.5}}
  v.m.position.x=v.x
  board(v,approach==='pocket')
  assert.equal(W.ride,v)
  const {motion}=v,entry=motion.boarding
  board(v)
  assert.equal(motion.boarding,entry,'Double tap restarted mount')
  let peak=0
  for(let i=0;motion.boarding&&i<fps;i++){
   entry.step(1/fps)
   if(!motion.boarding)break
   entry.vehicle(v.m)
   for(let j=0;j<2;j++){
    const g=SHOES[j].card
    g.position.copy(v.m.position);g.position.y+=.12
    g.rotation.set(0,0,0);g.scale.set(kind==='bike'&&j?-1:1,1,1)
    entry.foot(g,j)
    assert(Number.isFinite(g.position.x+g.rotation.y+g.scale.x))
    peak=Math.max(peak,g.position.y)
   }
  }
  assert(peak>.38&&P.grounded&&!motion.boarding&&motion.land===1)
  assert.equal(P.x,approach==='pocket'?0:approach==='blocked'?.48:1.2)
  assert.deepEqual(sounds,['jump','land'])
  assert(!motion.charge&&!motion.air&&!motion.trick&&!motion.landingName)
 }
}
console.log('Ride mounts passed on board, bike and scooter · street, blocked approach, Pocket and double tap at 30, 60 and 120 Hz')
