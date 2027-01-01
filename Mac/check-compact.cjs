// Drive the packaged compact with controlled traffic and input at varied refresh rates.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const THREE=require('./Game/three.min.js')
const game=fs.readFileSync(process.argv[2]||'Scribble Animator.app/Contents/Resources/Park.html','utf8')
const read=id=>fs.readFileSync(__dirname+'/compact-'+id+'.js','utf8')
for(const id of ['model','ride','controls'])assert(game.includes(read(id)),'stale compact '+id)
const collision=game.slice(game.indexOf('function railContact('),game.indexOf('const crawlGates='))
for(const hz of [30,60,120]){
 const P={grounded:true},inp={},cam=new THREE.PerspectiveCamera(60,1,.1,400)
 const T=THREE,road=()=>true
 let watch=false,blocked=false
 const context={THREE,cam,P,inp,clamp:T.MathUtils.clamp,carShadowGeo:new T.PlaneGeometry(),
  carShadowMat:new T.MeshBasicMaterial(),scene:new T.Scene(),surfaceY:()=>0,BALL_R:.04,
  AVE:[0],RD_HALF_A:4.6,movers:[],cars:[],state:'play',talk:null,homeClimb:null,
  lookYaw:0,lookPitch:0,INTERIOR:{},MISSIONS:{tapHooks:[]},mapBox:{classList:{contains:()=>watch}},
  compactControls:()=>({update(){}}),shoeStick:{weight:()=>1},localStorage:{getItem(){},setItem(){}},
  isRoad:road,blocked:()=>blocked,MH:{toast(){}}}
 const ride=vm.runInNewContext([collision,read('model'),read('ride'),'createCompactRide()'].join('\n'),context)
 const tick=(n=1)=>{for(let i=0;i<Math.round(n*hz);i++)ride.step(1/hz)}
 ride.reset()
 const {x,z}=ride.root.position
 const bike={fixed:x+.05,s:z+5,hA:.5,hC:.22,dir:-1}
 context.cars.push({fixed:x-1.6,s:bike.s+2,hA:1,dir:-1})
 assert.equal(ride.bikeOffset(bike,1/hz),0)
 context.cars.length=0
 for(let i=0;i<hz*5;i++){
  bike.s-=Math.min(3/hz,Math.max(0,ride.gap(bike)))
  const offset=ride.bikeOffset(bike,1/hz)
  if(Math.abs(bike.s-z)<1.6)assert(Math.abs(offset)>1)
 }
 assert(bike.s<z-6)
 Object.assign(P,{x:x+1.4,z,y:.1})
 inp.F=true
 ride.enter();tick(1.5)
 assert(ride.active);assert.equal(ride.speed,0,'held input on entry')
 inp.F=false;tick(.1);inp.F=true;tick(.65)
 assert(P.z<z-.6);assert(ride.speed>1)
 ride.camera();const outside=cam.position.clone()
 ride.switchView();ride.camera()
 assert(ride.inside&&cam.position.distanceTo(outside)>3)
 inp.L=true;tick(.4);assert(P.yaw>0&&P.x<x)
 inp.L=inp.F=false;inp.B=true;tick(1)
 assert.equal(ride.speed,0,'brake through zero')
 inp.B=false;tick(.1);inp.B=true;tick(.3);assert(ride.speed<0)
 watch=true;tick(.2);assert.equal(ride.speed,0)
 watch=false;tick(.2);assert.equal(ride.speed,0)
 inp.B=false;tick(.1)
 blocked=true;ride.exit();tick(1.2);assert(ride.active)
 blocked=false;ride.exit();tick(1.2);assert(!ride.active)
 assert(Math.hypot(P.x-ride.root.position.x,P.z-ride.root.position.z)>1.3)
 ride.enter();tick(1.2);assert(ride.active&&ride.inside)
 ride.reset();assert(!ride.active)
}
console.log('Compact passed at 30, 60 and 120 Hz including bike gaps, neutral entry, two cameras, steering, reverse, Watch, blocked exits and reentry.')
