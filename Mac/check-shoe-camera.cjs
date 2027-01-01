// Run the game's real camera handlers without touching Studio or a player's save.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const THREE=require('./Game/three.min.js')
const source=fs.readFileSync(process.argv[2]||__dirname+'/Game/neighborhood.html','utf8')
function section(from,to){
  const a=source.indexOf(from),b=source.indexOf(to,a+1)
  assert(a>=0&&b>a,'Missing camera code '+from)
  return source.slice(a,b)
}
function control(){
  const listeners={}
  const addEventListener=(name,f)=>{listeners[name]=f}
  const input={F:false,B:false},player={yaw:0}
  const state={
    addEventListener,document:{addEventListener},renderer:{domElement:{addEventListener}},
    globalThis:{WARDROBE:{}},P:player,inp:input,state:'play',talk:null,lookPitch:0,INTERIOR:{on:false},
    clamp:THREE.MathUtils.clamp,cam:{fov:60},SHOE_R:.15
  }
  const camera=Function(...Object.keys(state),
    section('let dragging=false,lastX=',"document.querySelectorAll('#ui button')")+
    'return {frame:followShoes,get pitch(){return lookPitch},set pitch(v){lookPitch=v},ride(on){globalThis.WARDROBE.ride=on?{}:null},view:shoeView}'
  )(...Object.values(state))
  const fire=(name,id=2,x=0,y=0)=>listeners[name]({pointerId:id,pointerType:'touch',clientX:x,clientY:y})
  return {fire,input,player,camera}
}

const close=(a,b)=>assert(Math.abs(a-b)<1e-9,`Expected ${b}, got ${a}`)
for(const fps of [24,60,120])for(const [distance,height] of [[.7,1.1],[1,1]]){
  const {fire,input,player,camera}=control()
  // Include fractional frames at exact timing boundaries.
  function run(seconds){
    for(let i=0;i<seconds*fps;i++){
      camera.frame(Math.min(1/fps,seconds-i/fps),1.95*distance,.825*distance*height)
    }
    return camera.pitch
  }
  function look(x,pitch,end='pointerup'){
    fire('pointerdown')
    fire('pointermove',2,x,(camera.pitch-pitch)/.004)
    fire(end)
  }

  // Look first. A stationary finger retains the full tilt while walking.
  fire('pointerdown');fire('pointermove',2,80,-155)
  input.F=true
  const high=run(1)
  close(high,.62)
  fire('pointerup',1)
  close(run(1),high)
  fire('pointerup')
  close(run(.7),high)
  close(run(.25),(high+.035)/2)
  close(run(.25),.035)
  close(run(2),.035)
  close(player.yaw,-.64)

  // Walk first, release the joystick before the view, then walk backward.
  fire('pointerdown');fire('pointermove',2,-100,85)
  const low=run(1)
  close(low,-.305)
  input.F=false
  fire('pointerup')
  close(run(2),low)
  input.B=true
  close(run(.7),low)
  close(run(.25),(low-.16)/2)
  close(run(.25),-.16)
  close(player.yaw,.16)

  for(const pitch of [.08,-.18,.03]){
    look(0,pitch)
    close(run(2),pitch)
  }
  // Rapid re-grips restart the wait, even when no move event occurs.
  look(0,.55)
  for(let i=0;i<3;i++){
    close(run(.6),.55)
    fire('pointerdown');fire('pointerup')
  }
  for(const elapsed of [.6,.85]){
    const held=run(elapsed)
    assert(held>.1)
    fire('pointerdown')
    close(run(1),held)
    fire('pointerup')
    close(run(.65),held)
    input.B=false
    close(run(2),held)
    input.B=true
    close(run(.65),held)
    look(10,.55)
    const stopped=run(elapsed)
    input.B=false
    close(run(1),stopped)
    input.B=true
    close(run(.65),stopped)
    look(10,.55)
  }
  for(const end of ['pointercancel','lostpointercapture','blur']){
    look(12,.46,end)
    assert.equal(camera.view.pointer,null)
    close(run(.7),.46)
    close(run(.5),.035)
  }
  // First frame after a steep flick: the real camera caps downward tilt.
  look(0,-1)
  run(.05)
  camera.pitch=-.34
  close(run(.65),-.34)
  close(run(.25),-.25)
  close(run(.25),-.16)
  // Switching to a ride keeps the existing immediate safety correction.
  look(0,.6)
  run(.4)
  camera.ride(true)
  assert(run(.1)<.6)
  close(run(.45),0)
  camera.ride(false)
  close(run(.5),0)
}
// A sloping road and copied paving must not acquire the camera's dot shader.
const {roadMat,seeMat}=Function('THREE','roadTex',
  section('function groundMaterial(options)','// every lifted road')+
  section('const SEE={R:','function seeWhole(')+
  'return {roadMat,seeMat}')(THREE,null)
const street=roadMat()
for(const m of [street,street.clone()]){
  seeMat(m)
  assert(!m.userData.see)
}
const wall=new THREE.MeshBasicMaterial()
seeMat(wall)
assert.equal(wall.userData.see,true)
console.log('Shoes camera passed at 24, 60 and 120 Hz. Checked tilt limits, 700 ms wait, 500 ms ease, re-grips, both release orders, interruptions, heading, rides and solid road materials.')
