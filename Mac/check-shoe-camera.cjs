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
    P:player,inp:input,state:'play',talk:null,lookPitch:0,INTERIOR:{on:false},
    clamp:THREE.MathUtils.clamp,cam:{fov:60},SHOE_R:.15
  }
  const camera=Function(...Object.keys(state),
    section('let dragging=false,lastX=',"document.querySelectorAll('#ui button')")+
    'return {frame:followShoes,get pitch(){return lookPitch},view:shoeView}'
  )(...Object.values(state))
  const fire=(name,id=2,x=0,y=0)=>listeners[name]({pointerId:id,pointerType:'touch',clientX:x,clientY:y})
  return {fire,input,player,camera}
}

for(const fps of [24,60,120])for(const [distance,height] of [[.7,1.1],[1,1]]){
  const {fire,input,player,camera}=control()
  function run(seconds){
    for(let i=0;i<Math.round(seconds*fps);i++)camera.frame(1/fps,1.95*distance,.825*distance*height)
    return camera.pitch
  }
  // Look first, then walk. A stationary finger keeps its full tilt.
  fire('pointerdown');fire('pointermove',2,80,-155)
  input.F=true
  const high=run(1)
  assert(high>.6)
  fire('pointerup',1)
  assert.equal(run(1),high)
  fire('pointerup')
  const partial=run(.15)
  assert(partial>0&&partial<high*.5, "shoe tilt still trailing after 150 ms")
  input.F=false
  assert.equal(run(1),partial)
  input.B=true
  assert(run(.28)===0)
  assert.equal(player.yaw,-.64)
  // Walk first, then look down. Release the joystick before the view.
  fire('pointerdown');fire('pointermove',2,-100,40)
  const low=run(1)
  assert(low<0)
  input.B=false
  fire('pointerup')
  assert.equal(run(1),low)
  input.F=true
  assert(run(.28)===0)
  assert(Math.abs(player.yaw-.16)<1e-8)
  // A slight tilt and a high look both return, even on interrupted touches.
  for(const end of ['pointercancel','lostpointercapture','blur']){
    fire('pointerdown');fire('pointermove',2,0,end==='blur'?-10:-130)
    assert(run(.75)>.03)
    fire(end)
    assert(run(.28)===0)
    assert.equal(camera.view.pointer,null)
  }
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
console.log('Shoes camera passed at 24, 60 and 120 Hz. Checked both release orders, interrupted touches, heading and solid road materials.')
