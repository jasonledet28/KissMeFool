// Run against the packaged playtest. Optional stdin argument "-" accepts a copy
// of a saved dialogue dictionary. Never reads or writes the player's storage.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const game=fs.readFileSync(process.argv[2]||'Scribble Animator.app/Contents/Resources/Park.html','utf8')
for(const m of game.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new vm.Script(m[1])
function slice(a,b){
 const start=game.indexOf(a),end=game.indexOf(b,start+1)
 assert(start>=0&&end>start,a)
 return game.slice(start,end)
}
const logic=vm.runInNewContext(slice('const dialogueBook=','const pigeonAtlas=')+
 '\n;({dialogueCards,upgradeGumLesson,upgradeTreehouseWelcome,upgradeOpening})')
const scene={dialogue:process.argv[3]==='-'?JSON.parse(fs.readFileSync(0,'utf8')):{}}
function upgrade(){
 logic.upgradeGumLesson(scene)
 logic.upgradeTreehouseWelcome(scene)
 logic.upgradeOpening(scene)
}
upgrade()
const cards=k=>logic.dialogueCards(k,scene.dialogue)
assert.equal(cards('wire').at(-1).label,'Deal!')
assert.equal(cards('hunt').length,2)
const lesson=['walk','jump','hunt'].flatMap(cards)
assert.deepEqual(lesson.map(c=>c.text),[
 'My nest is falling apart! I need some gum to patch it up.',
 'See that gum? Walk over to it…',
 'Now jump on the gum!',
 'Perfect! Bring me nine more. I’ll be at the nest!',
 'Maybe now I can sit in my nest without falling through.'
])
assert.deepEqual(lesson.map(c=>c.button),['next','wait','wait','next','check'])
assert.match(cards('tree')[0].text,/fixed my place/i)
assert(!scene.dialogue.coins)
for(const id of ['walk','jump'])assert.equal(cards(id).at(-1).button,'wait')
for(const [id,archived] of Object.entries({...scene.openingArchive,...scene.nestLessonArchive})){
 const custom=structuredClone(archived)
 custom[0].text+='!'
 const other={dialogue:{[id]:custom}}
 logic.upgradeOpening(other)
 assert.equal(other.dialogue[id],custom)
}
const before=JSON.stringify(scene)
upgrade()
assert.equal(JSON.stringify(scene),before)
const spots=vm.runInNewContext(slice('const SPOTS=[','const trailIds=')+';SPOTS',
 {W:{x:-74},laneZ:4,oppositeZ:-4,AVE:[-109.4,-19.7,70],SW_OFF_A:5.675,PARK_X0:92.85})
assert.equal(new Set(spots.map(s=>s[2])).size,18)
const sorted=spots.slice().sort((a,b)=>a[0]-b[0])
for(const route of [sorted.filter(s=>s[1]>0),sorted.filter(s=>s[1]<0),sorted.filter((_,i)=>i%2)]){
 assert.equal(route.length,9)
 let cleared=0
 const I={stage:'gum',got:[],first:true,gum:sorted.map(([x,z,i])=>({x,z,i,m:{parent:true}}))}
 const P={}
 vm.runInNewContext('let launchGum=null,missPulse=null;'+slice('const takeoffRadius=.45','function gumFrame(dt)'),
 {I,P,N_GUM:10,gumN:()=>1+I.got.length,save(){},collectGum(){},clearMounds(){cleared++},markNestCircle(){assert.fail('Wait for Pigeon before marking the nest')}})
 for(const [x,z,id] of route){
   Object.assign(P,{x,z})
   I.startGumJump()
   I.landOnGum()
   assert.equal(I.got.at(-1),id)
 }
 assert.equal(cleared,1)
 assert.equal(I.gum.length,9)
}
for(const stage of ['none','home','tips','invite']){
 const ST={stage},seen=[]
 const sim={ST,INTRO:{dialogue:scene.dialogue},save(){},ui:()=>({play(id,done){seen.push(id);done()}}),inHome:()=>true}
 ST.welcomeBird=()=>{}
 vm.runInNewContext(slice('let welcoming=false;','let homeT=0;')+';homeScene()',sim)
 assert.equal(ST.stage,'invited')
 assert.deepEqual(seen,['none','home'].includes(stage)?['home','giftInvite']:['giftInvite'])
}
console.log('Opening passed. Script syntax, saved lines, both sidewalks, mixed route, single return and welcome resumes.',Object.keys(scene.openingArchive||{}))
// Early visits use the real proximity gate. Standing in the circle is not
// a new visit each frame, and the handoff waits for the final pickup.
for(let n=1;n<=10;n++){
 const seen=[],I={inConversation:()=>false}
 const sim={I,P:{x:0,z:0},NEST:{x:0,z:0},G:{fly:false},N_GUM:10,gumN:()=>n,
  playFrameSeconds:1/30,chaseFrame(){},guideSearch(){},offerGumHelp(){},escort:null,missPulse:null,
  trailPan:null,tug:null,gumFlights:new Set(),huntBusy:()=>false,landing:{contains:()=>true},
  play:id=>seen.push(id),handoff:()=>seen.push('repair')}
 const tick=vm.runInNewContext(slice('function gumFrame(dt)','function handoff()')+';gumFrame',sim)
 sim.gumFlights.add(1);tick(.03);assert.equal(seen.length,0)
 sim.gumFlights.clear();tick(.03)
 if(n<10)tick(.03)
 assert.deepEqual(seen,[n<5?'count':n<9?'countMid':n===9?'countLast':'repair'])
}
const invitation=logic.dialogueCards('nestReturn',{})[0]
assert.equal(invitation.text,'Ten pieces! You actually did it!')
assert.equal(cards('nestReturn')[1].text,'C’mon, I’ll show ya my nest.')
assert.equal(cards('toss').at(-1).button,'wait')
const priorNest={dialogue:{pass:[{speaker:'Pigeon',text:'I knew you were a good egg! Throw me the gum.',button:'next'}]}}
logic.upgradeOpening(priorNest)
assert.equal(priorNest.nestLessonArchive.pass.length,1)
assert.equal(logic.dialogueCards('pass',priorNest.dialogue)[0].text,'See what I’m workin’ with here?')
const custom={dialogue:{pass:[{speaker:'Pigeon',text:'My take',button:'next'}]}}
logic.upgradeOpening(custom)
assert.equal(custom.dialogue.pass[0].text,'My take')
assert.equal(invitation.button,'auto')
assert.equal(invitation.speaker,'Pigeon')
{
 const I={stage:'gum'},P={x:0,z:0},G={x:90,z:0}
 vm.runInNewContext(slice('  I.watchSteps=add=>{','  I.homeKnown='),{I,P,G,gumN:()=>10,N_GUM:10})
 // watchSteps populates the task list by callback even when the HUD stays quiet.
 let quiet
 const read=()=>{I.watchSteps((title,next,done,short,pigeon,gum)=>{quiet=gum});return quiet}
 assert.equal(read(),true)
 I.nestInvited=true;G.x=3.6;assert.equal(read(),true)
 G.x=7;assert.equal(read(),false)
}

for(const resumed of [false,true]){
 const P={x:0,z:4,yaw:-Math.PI/2,grounded:true}
 const I={stage:'gum',gum:[],offeredHelp:true,nestInvited:resumed}
 const G={fly:false,x:30,z:4,y:2},calls=[]
 let saved=false,markers=0
 const env={P,I,G,inp:{},B:{dir:Math.PI/2},WALK:1.5,walkPercent:110,BALL_R:.015,
  edgeWestMin:()=>-100,solids:[],indexedSolids:-1,indexStreet(){env.indexedSolids=0},PARK_X0:24,W:{zc:2},NEST:{x:30,z:4,y:2},N_GUM:10,gumN:()=>10,document:{hidden:false},state:'play',
  INTERIOR:{},MISSIONS:{},talk:null,box:{style:{}},mapBox:{classList:{contains:()=>false}},
  tasksPanel:{style:{}},invBigEl:{},ROPE:{mode:'idle'},tug:null,trailPan:null,landing:null,
  fullGumTimer:1,gumFlights:new Set(),dragging:false,chase:null,lookYaw:0,lookPitch:0,
  blocked:()=>false,inWater:()=>false,surfaceY:()=>0,save(){saved=I.nestInvited},
  play:(id,done)=>{calls.push(id);done()},markNestCircle(){markers++;env.landing={}},
  flyTo(x,z,y){Object.assign(G,{x,z,y,tx:[x,z,y],fly:false})}}
 const tick=vm.runInNewContext(slice('  function route(ax,az,bx,bz)','  I.route=route;')+
  slice('let searchTime=0','function offerGumHelp(dt)')+';guideSearch',env)
 function advance(n){for(let i=0;i<n*32;i++)tick(1/32)}
 advance(2);assert.equal(G.x,30)
 env.fullGumTimer=null;env.MISSIONS.active=true;advance(2);assert.equal(G.x,30)
 env.MISSIONS.active=false;advance(1)
 assert.deepEqual(calls,resumed?[]:['nestReturn']);assert(saved)
 env.trailPan=null;advance(5)
 const wait=G.x;assert(wait>3&&wait<6)
 advance(3);assert.equal(G.x,wait)
 for(let i=0;i<800&&!markers;i++){P.x=G.x-1;P.z=G.z;tick(1/32)}
 advance(1);assert.equal(markers,1);assert.equal(G.x,30);assert.equal(G.y,2.305)
 assert.equal(calls.length,resumed?0:1)
}
console.log('Pigeon returns after 10/10, leads, waits, perches and resumes without repeating the invitation.')
assert.equal(cards('gumHelp').at(-1).button,'check')
assert.equal(cards('gumHelp').at(-1).label,undefined)
const priorOffer={gumHelp:[{speaker:'Pigeon',text:'My edited offer',button:'custom',label:'Show me!',icon:'question'}]}
const offer=logic.dialogueCards('gumHelp',priorOffer).at(-1)
assert.equal(offer.text,'My edited offer')
assert.equal(offer.button,'check')
assert.equal(offer.label,undefined)
assert.equal(priorOffer.gumHelp[0].button,'custom')
assert.match(cards('countLast')[0].text,/one more/i)
const gate=vm.runInNewContext(slice('function openingJobLocked(id)','function missionStart(id)')+';openingJobLocked',{INTRO:{stage:'gum'}})
assert(gate('jobs.delivery')&&gate('ride.scooter')&&!gate('phys.rope')&&!gate('jobs.cross'))
// Trigger a real invitation, then simulate either choice. No synthetic pickup.
for(const accept of [false,true]){
 const target={x:12,z:4},P={x:0,z:4,yaw:-Math.PI/2,grounded:true}
 const I={gum:[target]},G={fly:false,x:30,z:4,y:1},calls=[],inp={}
 const env={P,I,G,inp,B:{dir:Math.PI/2},WALK:1.5,walkPercent:110,BALL_R:.015,edgeWestMin:()=>-100,NEST:{x:30,z:4,y:1},W:{zc:0},N_GUM:10,gumN:()=>1,
  SWALK_W:2.15,RD_HALF_S:2.75,document:{hidden:false},state:'play',INTERIOR:{},
  MISSIONS:{},talk:null,box:{style:{}},mapBox:{classList:{contains:()=>false}},
  tasksPanel:{style:{}},invBigEl:{},ROPE:{mode:'idle'},tug:null,trailPan:null,
  gumFlights:new Set(),dragging:false,chase:null,lookYaw:0,blocked:()=>false,
  inWater:()=>false,surfaceY:()=>0,save(){},play:(id,yes,values,onWait,no)=>calls.push({id,yes,no}),
  flyTo(x,z,y,speed,done){Object.assign(G,{x,z,y,tx:[x,z,y],fly:false});done?.()}}
 const tick=vm.runInNewContext(slice('  function route(ax,az,bx,bz)','  I.route=route;')+slice('let searchTime=0','function offerGumHelp(dt)')+';guideSearch',env)
 function advance(n){for(let i=0;i<n*32;i++)tick(1/32)}
 env.BLOOM={active:()=>true};advance(60);env.BLOOM.active=()=>false
 env.chase={runner:{userData:{act:"Run"}}}
 advance(4);env.chase=null
 advance(40);assert.equal(calls.length,0)
 inp.F=true;advance(.9);assert.equal(calls.length,0)
 advance(1);assert.equal(calls.length,1)
 inp.F=false;advance(1);assert.equal(calls[0].id,'gumHelp')
 if(accept){
  env.flyTo=()=>assert.fail('Accepted guide should walk')
  calls[0].yes()
  const start=G.x
  advance(3)
  assert(G.x>start&&G.x<target.x-3)
  const wait=G.x
  advance(3);assert.equal(G.x,wait)
  env.B.dir=-Math.PI/2
  P.x=G.x-1;advance(.5);assert.equal(G.x,wait)
  env.B.dir=Math.PI/2
  for(let i=0;i<320;i++){
   P.x=G.x-1;P.z=G.z
   const {x,z}=G
   tick(1/32)
   assert(Math.hypot(G.x-x,G.z-z)<.06)
   assert(!G.fly&&G.y===0&&!G.hop)
  }
  assert(Math.abs(Math.hypot(G.x-target.x,G.z-target.z)-.68)<.001)
 }else{calls[0].no();assert.equal(G.x,30)}
 advance(90);assert.equal(calls.length,1);assert.equal(I.gum.length,1)
}
console.log('Nine More Pieces passed. Job gating, nest responses, paused clock, single invitation, decline, grounded guidance and catch-up pauses.')
// Eastbound on either sidewalk. A missed frame must not start the chase
// at the wire or let Nico overtake the rolling ball.
for(const side of [-1,1])for(const walkPercent of [75,110,200])for(const stopped of [false,true]){
 class Vector3{
  set(x,y,z){Object.assign(this,{x,y,z});return this}
  clone(){return new Vector3().copy(this)}
  normalize(){return this}
  copy(v){return this.set(v.x,v.y,v.z)}
  project(){return this.set(0,0,this.x<P.x-2||this.z< -14?2:0)}
 }
 class Group{
  position=new Vector3()
  scale={setScalar(){}}
  add(){}
  rotateOnWorldAxis(){}
 }
 const I={},P={x:-65,z:side*4,grounded:true,yaw:-Math.PI/2},saves=[]
 const env={I,P,trackCharacter(m,w){env.contact=m;env.span=w},INTERIOR:{},state:'play',mapBox:{classList:{contains:()=>false}},
  laneZ:4,oppositeZ:-4,escort:null,huntBusy:()=>false,trailPan:null,tug:null,gumFlights:new Set(),
  gumN:()=>1,N_GUM:10,W:{zc:0},AVE:[-109.4,-19.7],SW_OFF_A:5.675,SW_OFF_S:3.825,zOf:()=>-46.75,cars:[],bikes:[],roadOf:()=>0,speedOf:v=>v.speed,inp:{F:true},lookYaw:0,cam:{},
  window:{openingCast:{},labBasketball:{children:[{clone(){}}],userData:{radius:.3}}},
  THREE:{Group,Vector3},surfaceY:()=>0,scene:{add(){},remove(...parts){this.removed=parts}},now:0,WALK:1.5,walkPercent,
  shoeStick:{weight:()=>1},ease:t=>t*t*(3-2*t),save:()=>saves.push(env.now)}
 I.inConversation=()=>false
 if(side<0)env.labCastUnits={nico:.004}
 const step=vm.runInNewContext(slice('let chase=null;','let searchTime=0')+';dt=>{chaseFrame(dt);return chase}',env)
 const pace=env.WALK*walkPercent/100
 const corner=env.AVE[1]-env.SW_OFF_A
 assert.equal(step(1/30),null)
 // Keep a fixed entrance distance even as the player changes stick pressure.
 for(const ahead of [11,9,8,7.6]){
  P.x=corner-ahead
  env.shoeStick.weight=()=>ahead>7?.45:1
  assert.equal(step(1/30),null)
 }
 P.x=corner-7.55
 if(stopped)env.inp.F=false
 else {P.grounded=false;env.gumFlights.add({})}
 env.cars.push({s:corner-3,hA:1,alongX:true,dir:1,speed:5})
 assert.equal(step(1/30),null)
 env.cars.length=0
 // Ball-only playback must not consume the encounter. Let the renderer
 // return on the next approach, even when a vehicle is yielding nearby.
 if(stopped){
  let unseen=step(1/30)
  assert(unseen)
  for(let j=0;j<300&&unseen;j++)unseen=step(1/30)
  assert(!unseen&&!I.sawChase&&!I.chaseRunner&&saves.length===0)
  env.cars.push({s:corner-3,hA:1,alongX:true,dir:1,speed:0})
 }
 let c,prevBall=Infinity,prevRunner=Infinity,led=false,crossed=false
 for(let j=0;j<300;j++){
  env.now+=1/30;if(!stopped)P.x+=pace/30
  c=step(1/30)
  const {runner,ball}=c
  assert.equal(env.contact,runner)
  assert.equal(env.span,148*runner.userData.size)
  if(!j)assert(ball.position.z>P.z&&!runner.visible&&!I.sawChase&&I.chaseLane)
  if(j===10){env.gumFlights.clear();P.grounded=true}
  if(c.t<=1)assert(!runner.visible&&!I.sawChase)
  if(c.t>=1.15)assert(runner.visible)
  if(!runner.visible||runner.position.z>P.z+1.45)assert(!I.sawChase)
  // The live body supplies this only when the renderer shows Nico.
  if(runner.visible)runner.userData.modelSpan=.3
  assert(ball.position.z<=prevBall&&runner.position.z<=prevRunner)
  assert.equal(runner.position.x,corner)
  assert.equal(runner.userData.hx,0)
  assert.equal(runner.userData.hz,-1)
  if(ball.position.z<P.z&&runner.position.z>P.z)led=true
  if(runner.position.z<=P.z&&!crossed){
   assert(led&&ball.position.z<P.z&&runner.position.x>P.x)
   if(!stopped)assert(runner.position.x-P.x>1&&runner.position.x-P.x<5)
   crossed=true
  }
  prevBall=ball.position.z;prevRunner=runner.position.z
  if(runner.pickup)break
 }
 assert(led&&crossed&&I.sawChase&&saves.length===1&&saves[0]>=.45)
 assert.equal(I.chaseLane,null)
 const {runner,ball}=c
 assert.equal(runner.userData.size,side<0?.004:1.85/480)
 assert.equal(runner.userData.act,'Idle')
 assert(runner.position.z< -4&&runner.pickup)
 let continued=false,landings=0,atFloor=false
 for(let j=0;j<440&&c;j++){
  env.now+=1/30
  if(!stopped)P.x+=pace/30
  const z=runner.position.z
  c=step(1/30)
  if(runner.userData.act==='Run'){
   const u=runner.userData
   assert(u.dribbling&&u.bounce>=0&&u.bounce<=1)
   assert.equal(u.bounceY,runner.chaseRadius)
   if(u.bounce>.93&&!atFloor)landings++
   atFloor=u.bounce>.93
   if(runner.position.z<z)continued=true
   if(j<240)assert(c&&runner.position.x===corner&&runner.userData.hz===-1)
  }
 }
 assert(continued&&landings>=10&&!c&&!I.chaseRunner)
 assert(env.scene.removed.includes(ball)&&env.scene.removed.includes(runner))
 assert.equal(step(1/30),null)
 assert.equal(saves.length,1)
}
console.log('Nico followed the ball after two beats, crossed in profile and dribbled left on both approaches at 75%, 110% and 200%, including traffic, saved height, catch and exit while walking or stopped.')
