// Verify a tap actually reaches a visible bounce in the packaged game, including pre-job saves.
const assert=require('node:assert/strict')
const THREE=require('./Game/three.min.js')
const src=require('node:fs').readFileSync(process.argv[2],'utf8')
function section(from,to){
 const start=src.indexOf(from),end=src.indexOf(to,start+1)
 assert(start>=0&&end>start,'Missing game section '+from)
 return src.slice(start,end)
}
const code=[
 section("renderer.domElement.addEventListener('pointerdown',e=>{","document.querySelectorAll('#ui button')"),
 section('// a tap on the world: missions first','// ---- review pass'),
 section('function laceAnchor(S,','const hangingCotton='),
 section('const outside=()=>P2.coinsOn','const el=(tag,cls,text'),
 section('// Free play borrows','function dance(r)'),
 'return string.m'
].join('\n')
function court(){
 const cam=new THREE.PerspectiveCamera(60,1,.1,100)
 cam.position.set(0,.84,1.95);cam.updateMatrixWorld()
 const ball=new THREE.Group(),r=.21
 ball.position.set(0,r+.01,-1)
 const loose={m:ball,bounce:true,r,b:{x0:-5,x1:5,z0:-5,z1:5}}
 const card=new THREE.Group();card.userData.n=0
 const events={},capture={},noop=()=>{}
 const listen=(k,f,c)=>(c?capture:events)[k]=f
 const target={addEventListener:listen,getBoundingClientRect:()=>({left:0,top:0,width:768,height:768})}
 const canvas=()=>({getContext:()=>({fillRect:noop})})
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi))
 const P={grounded:true,x:0,y:.015,z:0,yaw:0}
 const INTRO={hold:false,inConversation:()=>false,stage:'done',ui:{box:{style:{}}}}
 const P2={coinsOn:false,stage:'none',deliveryOn:()=>false}
 const MISSIONS={tapHooks:[]},tasksPanel={style:{}}
 const MH={onTap:f=>MISSIONS.tapHooks.push(f),onStep:f=>MH.step=f,toast:noop}
 const globals={
  THREE,cam,P,INTRO,P2,MISSIONS,MH,tasksPanel,state:'play',actor:null,talk:null,lookYaw:0,
  INTERIOR:{},WARDROBE:{ballBalance:{}},BLOOM:{active:()=>false},season:{inTryout:()=>false},
  KICK_BALLS:[loose],scene:new THREE.Scene(),document:{createElement:canvas},renderer:{domElement:target},
  SHOES:[{card:{userData:{card}}}],LACE_END:[[0,1]],SHOE_META:[{w:1,h:1}],
  addEventListener:listen,dragging:false,dragMoved:false,lastX:0,lastY:0,shoeView:{},lookAround:noop,
  _mN:new THREE.Vector2(),_mRay:new THREE.Raycaster(),mapBox:{classList:{contains:()=>false}},shotMeter:{},
  drawShot:noop,surfaceY:()=>0,clamp,mix:(a,b,t)=>a+(b-a)*t,smooth:t=>clamp(t,0,1)
 }
 globals.globalThis=globals
 const lace=Function(...Object.keys(globals),code)(...Object.values(globals))
 function tap(moves=[]){
  const uv=ball.position.clone().project(cam)
  const e={target,pointerId:1,pointerType:'touch',clientX:(1+uv.x)*384,clientY:(1-uv.y)*384,
   stopImmediatePropagation(){this.consumed=true}}
  events.pointerdown(e)
  for(const dx of moves){e.clientX+=dx;events.pointermove(e)}
  capture.pointerup(e)
  if(!e.consumed)events.pointerup(e)
  return !!e.consumed
 }
 return {P,INTRO,P2,tasksPanel,MISSIONS,cam,ball,loose,tap,lace,tick:()=>MH.step(1/60)}
}
for(const stage of ['done','gum']){
 const {INTRO,P2,ball,tap,lace,tick,MISSIONS,tasksPanel}=court()
 INTRO.stage=stage
 tasksPanel.style.display='block';assert(!tap());tasksPanel.style.display='none'
 MISSIONS.active={};assert(!tap());MISSIONS.active=null
 assert(!tap([3,3,3]),'camera drag started a dribble')
 assert(tap([2,1]),'missed tap during '+stage)
 const heights=[]
 for(let i=0;i<80;i++){
  tick();assert(ball.userData.dribbling&&lace.visible)
  if(i>16)heights.push(ball.position.y)
 }
 assert(Math.max(...heights)-Math.min(...heights)>.3)
 assert(tap());tick();assert(!ball.userData.dribbling&&!lace.visible)
 assert.equal(P2.coinsOn,false)
}
{
 const {P,P2,ball,loose,tap,tick,lace}=court()
 P2.stage='roam';P2.coinsOn=true
 loose.b.z1=-.5
 assert(tap());tick();assert(lace.visible,'sideline tap dropped before the first bounce')
 P.z=-1;tick();assert(lace.visible)
 P.z=0;tick();assert(!lace.visible&&!ball.userData.dribbling)
}
console.log('Loose basketball · fresh Playtest, gum hunt, sideline pickup, bounce, drop and drag passed')

// Exercise the timing and reward functions actually shipped in the game.
{
 const meter=Function('mix','clamp',section('const shotDots=', 'function drawShot(r)')+
  'return {shotRise,shotPower,shotFill,shotOdds}')(
  (a,b,t)=>a+(b-a)*t,(x,a,b)=>Math.max(a,Math.min(b,x)))
 const {shotRise,shotPower,shotFill,shotOdds}=meter
 assert.deepEqual([0,1,2,3,4,5,5.99,6,7,8,8.001,8.499,8.5,8.999,9].map(shotOdds),
  [1,2,4,5,10,20,20,35,55,75,90,90,95,95,100])
 for(const base of [.45,.41,.37,.39]){
  assert(shotRise(base,1)>shotRise(base,5)&&shotRise(base,5)>shotRise(base,10))
  for(const d of [1,5,10]){
   const rise=shotRise(base,d),end=2*rise+.09
   const at=t=>shotOdds(shotFill(shotPower(t,rise)))
   for(let i=0;i<=100;i++){
    const t=rise*i/100
    assert.equal(at(t),at(end-t),'same fill on rise and fall')
   }
   assert.equal(at(end+.1),1,'no second charge')
   for(const hz of [20,24,30,60,120]){
    const values=Array.from({length:Math.ceil(end*hz)+1},(_,i)=>at(i/hz))
    const peak=values.indexOf(100)
    assert(peak>0&&values.slice(0,peak).includes(75)&&values.slice(peak).includes(75),
     'all-yellow and perfect releases must be reachable at '+hz+'Hz')
   }
  }
 }
 console.log('Basketball · distance, release bands and full-face timing passed')
}
