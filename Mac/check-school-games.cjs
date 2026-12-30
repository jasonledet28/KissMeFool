// Use the playable school routines with isolated state and the real rope mesh.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm')
const THREE=require('./Game/three.min.js')
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'Game/neighborhood.html'),'utf8')
function section(first,last){
 const a=html.indexOf(first),b=html.indexOf(last,a+first.length)
 assert(a>=0&&b>a,first)
 return html.slice(a,b)
}
const ropeCode=section('const ROPE={len:', '// Reserve the home tree')
const soccerCode=section('const FX0=SCH_X0+7.45','// ================= SUBWAY')
const noop=()=>{},flat=()=>0
const MH={toast:noop,remove:noop,hud:noop,missionDone:id=>won.push(id)},won=[]
const P={x:0,z:0,y:.015,grounded:true},chip={children:[{},{}],style:{},offsetWidth:143,offsetHeight:58}
let start
const ask={style:{},querySelectorAll:()=>[{dataset:{a:'yes'},addEventListener:(_,f)=>start=()=>f({preventDefault:noop,stopPropagation:noop})}]}
const cam=new THREE.PerspectiveCamera(55,844/390,.1,120),missions={}
const world={THREE,cam,P,Math:Object.assign(Object.create(Math),{random:()=>.5}),TAU:2*Math.PI,BALL_R:.015,scene:new THREE.Scene(),state:'play',window:{},INTRO:{first:false},
 document:{getElementById:k=>k==='ropeAsk'?ask:chip},closeTalk:noop,lookYaw:0,lookPitch:0,
 innerWidth:844,innerHeight:390,surfaceY:flat,H:flat,talkingWith:flat,streetInView:()=>true,walkable:()=>true,
 CHAR_SCALE:1,CEM_MOUSE_SCALE:.36,SCH_CX:0,SCH_X0:-12,SCH_Z1:0,zOf:()=>16,RD_HALF_S:1,SWALK_W:1,FACE:1,
 CEMETERY_MICE:[33,34,36].map(ch=>({ch,col:{},m:new THREE.Object3D()})),addPitchGoal:noop,pitchChalk:noop,
 looseFootball:()=>({m:new THREE.Object3D()}),pitchY:flat,charSprite:()=>new THREE.Object3D(),
 tp:(x,z)=>Object.assign(P,{x,z}),missionRegister:m=>missions[m.id]=m}
vm.runInNewContext(ropeCode+'\n'+soccerCode+'\nthis.R=ROPE;this.match=()=>soc',world)
const {R,ropeFrame}=world
cam.position.set(R.c.x,1.4,R.c.z+3);cam.lookAt(R.c.x,.6,R.c.z);cam.updateMatrixWorld()
world.startRopeDemo()
for(let i=0;i<190;i++)ropeFrame(1/60)
assert.equal(chip.style.display,'none');assert.equal(R.count,0);assert.equal(R.demo.exit,null)
world.INTRO.first=true
for(let i=0;i<80;i++)ropeFrame(1/60)
assert(R.demo.exit!==null);world.clearRopeDemo()
const soccer=missions['sports.soccer']
for(const hz of [30,60,120]){
 const dt=1/hz
 start()
 let n=0
 while(R.mode==='count'&&n<4*hz){
  const phase=R.ph;ropeFrame(dt);n++
  assert(R.ph>=phase&&R.ph-phase<=dt/R.turn+1e-7)
 }
 assert.equal(R.mode,'play');assert.equal(R.ph,.5);assert.equal(chip.children[1].textContent,'Go!')
 n=0
 while(R.mode==='play'&&n<hz){ropeFrame(dt);n++}
 assert.equal(R.mode,'over');assert(Math.abs(n*dt-.6)<dt+.00001)
 for(let i=0;i<4*hz;i++)ropeFrame(dt)
 assert.equal(R.mode,'idle');start()
 let vy=0
 for(let i=0;i<6*hz;i++){
  if(P.grounded&&chip.children[1].textContent==='Jump!'){
   vy=Math.sqrt(2*6.9*.8);P.grounded=false
  }
  if(!P.grounded){vy-=6.9*dt;P.y=Math.max(.015,P.y+vy*dt);P.grounded=P.y===.015}
  ropeFrame(dt)
 }
 assert.equal(R.count,2);assert.equal(R.mode,'play');R.mode='idle'
 soccer.start(MH)
 const game=world.match(),center=game.bx,goalZ=game.bz
 for(let i=0;i<3.5*hz;i++)soccer.frame(dt,MH)
 assert(game.bx<center-.25,'stationary kickoff stalled')
 for(let n=1;n<=3;n++){
  game.pause=0;game.bx=-4.54;game.vx=-3;game.bz=goalZ
  soccer.frame(dt,MH)
  assert.equal(game.them,n%3);assert.equal(won.length,0)
 }
 for(let n=1;n<=3;n++){
  game.pause=0;game.bx=13.09;game.vx=3;game.bz=goalZ
  soccer.frame(dt,MH)
  assert.equal(game.you,n);assert.equal(won.length,n===3?1:0)
 }
 assert.equal(won.pop(),'sports.soccer');soccer.stop(MH);assert.equal(game.ball.userData.practice,false)
}
console.log('Schoolyard passed at 30, 60 and 120 Hz · opening demo, windup, miss, retry, jumps, kickoff, first to 3 and exit.')
