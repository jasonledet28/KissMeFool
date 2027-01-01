// Use the same movement and collision fixture as the shop door tests.
// Accept a packaged Park.html, or use the current sources.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {world}=require('./check-soda-door.cjs')
const source=fs.readFileSync(process.argv[2]||__dirname+'/Game/neighborhood.html','utf8')
const start=source.indexOf('const shoeRun=(()=>{')
const end=source.indexOf('\n})();',start)
assert(start>=0&&end>start)
const {P,inp}=world
const events={},arc={style:{}}
const on=(name,handler)=>events[name]=handler
let capture=null
const button={
  disabled:true,addEventListener:on,querySelector:()=>arc,
  classList:{toggle:(name,on)=>button.visible=on},
  setAttribute:(key,value)=>button[key]=value,
  setPointerCapture:id=>capture=id,hasPointerCapture:id=>capture===id,
  releasePointerCapture:()=>capture=null
}
function fire(type,pointerId=1){
  events[type]({pointerId,button:0,preventDefault(){},stopPropagation(){}})
}
function close(actual,expected){
  assert(Math.abs(actual-expected)<1e-6,actual+' vs '+expected)
}
for(const hz of [24,60,120]){
  const doc={getElementById:()=>button,addEventListener:on}
  const run=world.shoeRun=Function('document','addEventListener',
    source.slice(start,end+6)+'\nreturn shoeRun')(doc,on)
  Object.assign(P,{x:0,z:0,yaw:-Math.PI/2,grounded:true,vy:0})
  inp.F=true
  const travel=seconds=>{
    const x=P.x
    for(let i=0;i<Math.round(seconds*hz);i++)world.step(1/hz)
    return (P.x-x)/seconds
  }
  const walk=travel(.5)
  assert(walk>0&&button.visible&&!button.disabled)
  fire('pointerdown')
  fire('pointerup',2)
  close(travel(1),walk*1.5)
  run.speed=2
  close(travel(.5),walk*2)
  close(parseFloat(arc.style.strokeDashoffset),50)
  // Pin the shoes at a boundary while still pressing forward.
  const edge=world.WX1
  world.WX1=P.x+2
  close(travel(.5),0)
  close(parseFloat(arc.style.strokeDashoffset),50)
  assert(!run.held)
  world.WX1=edge
  close(travel(3),walk)
  close(parseFloat(arc.style.strokeDashoffset),0)
  fire('pointerdown')
  close(travel(3),walk*2)
  assert(button.visible&&button.disabled&&!run.held&&capture===null)
  close(travel(.5),walk)
  assert.equal(arc.style.visibility,'hidden')
  close(travel(2),walk)
  assert(button.disabled&&arc.style.visibility!=='hidden')
  close(travel(2.5),walk)
  assert(!button.disabled&&!run.held)
  for(const event of ['pointercancel','lostpointercapture','blur']){
    fire('pointerdown')
    close(travel(.25),walk*2)
    fire(event)
    close(travel(.25),walk)
    assert(!run.held)
  }
  fire('pointerdown')
  world.WARDROBE.ride={}
  close(travel(.25),walk)
  assert(!run.held&&button.visible&&button.disabled)
  world.WARDROBE.ride=null
  inp.F=false
  travel(.5)
  assert(button.visible&&button.disabled)
  fire('pointerdown')
  assert(!run.held&&capture===null)
  run.hide()
  assert(!button.visible&&button.disabled)
  travel(.25)
  assert(button.visible&&button.disabled)
}
console.log('Run passed at 24, 60 and 120 Hz. Checked speed changes, walls, charge, recovery, cancellation and mounting.')
