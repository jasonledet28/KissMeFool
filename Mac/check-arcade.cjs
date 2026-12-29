// Run against the playable sources, or also check them in a packaged Park.html.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const THREE=require('./Game/three.min.js')
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const park=process.argv[2]&&fs.readFileSync(process.argv[2],'utf8')
const runtime=park&&fs.readFileSync(path.join(path.dirname(process.argv[2]),'runtime.js'),'utf8')
function moduleSource(name,bundle=park){
 const code=read(name+'.js')
 if(bundle)assert(bundle.includes(code),'Stale or missing arcade source: '+name)
 return code
}

// Observe the same text and moving flippers the player sees. Never use live saves.
const noop=()=>{},records=new Map(),events={},label={},leave={}
const MH={onStep:noop,onTap:noop,load:(k,d)=>records.get(k)??d,save:(k,v)=>records.set(k,v)}
function canvas(){
 const c={text:[],getContext:()=>g}
 const g=new Proxy({
  fillRect(x,y,w,h){if(!x&&!y&&w===c.width&&h===c.height)c.text=[]},
  fillText(t){c.text.push(t)},
  moveTo(x,y){this.pivot=x===85&&y===493},lineTo(x,y){if(this.pivot)c.tip=y}
 },{get:(o,k)=>o[k]??noop})
 return c
}
const ui={querySelector:s=>s==='.turn'?label:leave,addEventListener:(k,fn)=>events[k]=fn}
const document={createElement:t=>t==='canvas'?canvas():ui,getElementById:()=>({}),
 body:{appendChild:noop,classList:{add:noop,remove:noop}}}
const cam=new THREE.PerspectiveCamera(60,16/9,.1,400),P={grounded:true},shoeRoot={visible:true}
const INTERIOR={O:new THREE.Vector3(5000,0,5000),rooms:{},scene:new THREE.Scene(),on:true}
const html=park||read('Game/neighborhood.html'),interiors=read('interiors.js')
const kit=html.slice(html.indexOf('const ROOMKIT='),html.indexOf('const ROOM_DEFS='))
const part=interiors.slice(interiors.indexOf('function roomPart('),interiors.indexOf('\n}',interiors.indexOf('function roomPart('))+2)
if(runtime)assert(runtime.includes(part))
const world={THREE,MH,document,cam,P,shoeRoot,INTERIOR,landmarkPoses:new Map(),ROOM_DEFS:{},
 performance:{now:()=>0},mapBox:{classList:{contains:()=>false}},addEventListener:(k,fn)=>events[k]=fn,
 clamp:(n,a,b)=>Math.max(a,Math.min(b,n)),inp:{},bubbleEl:{style:{}},tiltKey:0,talkNear:null,
 shoeStick:{release:noop,digital:new Set()},jumpSources:new Set()}
vm.runInNewContext([kit,part,moduleSource('arcade-games'),moduleSource('arcade-pinball'),
 moduleSource('arcade-play'),moduleSource('arcade-room',runtime)].join('\n'),world)

const room=INTERIOR.room=world.roomGet('arcade'),play=world.arcadePlay
room.group.visible=true
INTERIOR.scene.updateMatrixWorld(true)
assert.deepEqual(Array.from(room.machines,m=>m.name),
 ['MAC-MAN','OTHER SIDE','TONY PIGEON SKATE','MOON HOP','LUCKY CLAW','Prize Claw'])
for(let i=0;i<5;i++){
 const c=canvas(),isPin=i>=3
 c.width=isPin?360:320;c.height=isPin?600:232
 const demo=isPin?world.pinballGame(i-3,c):world.cabinetGame(i,c)
 for(let j=0;j<300;j++)demo.demo(j/15)
}
assert.equal(records.size,0,'Attract mode must never save a score')
const tap=()=>events.pointerdown({stopPropagation:noop,target:{closest:()=>null}})
const key=key=>events.keydown({key,preventDefault:noop,stopImmediatePropagation:noop})
function frames(n){for(let f=0;f<n&&play.active;f++)play.frame(1/60)}
function cabinet(i,c){
 // Reverse under the feed chute, hop across five lanes, or clear a garbage bag.
 const times=[[70],[0,12,24,36,48,60,121,133],[86]][i]
 assert(c.text.includes('TAP TO START')&&c.text.includes(room.machines[i].name))
 key(' ')
 for(let f=0;f<900&&!c.text.includes('GAME OVER');f++){
  if(times.includes(f))tap()
  frames(1)
 }
 assert(c.text.includes('GAME OVER'),room.machines[i].name)
 const score=Number(c.text.find(t=>t.startsWith('SCORE ')).split(/\s+/)[1])
 assert(score>=(i===1?11:1),'No score for '+room.machines[i].name)
 assert.equal(records.get('arcade.best.'+room.machines[i].name.toLowerCase().replaceAll(' ','-')),score)
 key('Enter');frames(1)
 assert(!c.text.includes('GAME OVER')&&c.text.some(t=>/^SCORE\s+0$/.test(t)))
}
function pinball(i,c){
 for(let b=0;b<3;b++){
  assert(c.text.includes('TAP TO LAUNCH'))
  tap();frames(85);assert(c.text.includes('TAP TO FLIP'))
  const down=c.tip
  key(' ');frames(4);assert(c.tip<down,'Flipper did not rise')
  frames(14);assert.equal(c.tip,down)
  for(let f=0;f<1800&&c.text.includes('TAP TO FLIP');f++)frames(1)
 }
 assert(c.text.includes('TAP TO REPLAY'))
 assert(records.get('arcade.pinball.'+i)>0,'No pinball score')
 tap();assert(c.text.includes('00000')&&c.text.includes('TAP TO FLIP'))
}
function prizes(claw){
 for(const t of claw.toys){
  for(let f=0;f<300&&Math.abs(claw.carriage.position.x-t.x)>.05;f++)frames(1)
  tap();frames(122);assert(!t.plush.visible)
 }
 tap();assert(claw.toys.every(t=>t.plush.visible))
}
// Tony's cabinet and Moon Hop sit at right angles. Check both from the
// same corner of the aisle, on the wide phone as well as a 4:3 tablet.
for(const aspect of [844/390,4/3])for(const [i,m] of room.machines.entries()){
 const {screen,claw}=m.userData,dir=m.rotation.y,d=screen?.kind==='pinball'?1.76:1.58
 const pos=m.localToWorld(new THREE.Vector3(0,0,d))
 P.x=pos.x;P.z=pos.z;P.yaw=dir
 cam.aspect=aspect;cam.updateProjectionMatrix()
 cam.position.copy(pos).add(new THREE.Vector3(Math.sin(dir)*1.95,.84,Math.cos(dir)*1.95))
 cam.rotation.set(-.16,dir,0,'YXZ');cam.updateMatrixWorld();room.cutaway()
 const before=cam.clone(),cue=room.guestCue()
 assert.equal(cue?.obj.name,m.name)
 cue.onSelect();frames(25)
 assert(play.active&&!ui.hidden&&!shoeRoot.visible&&(screen||claw).playing)
 if(screen){
  const {mesh,map}=screen,{width,height}=mesh.geometry.parameters
  for(const x of [-.49,.49])for(const y of [-.49,.49]){
   const p=mesh.localToWorld(new THREE.Vector3(width*x,height*y,0)).project(cam)
   assert(Math.abs(p.x)<1&&Math.abs(p.y)<1&&Math.abs(p.z)<1,m.name+' glass clipped')
  }
  if(aspect>2){
   if(i<3)cabinet(i,map.image)
   else pinball(i-3,map.image)
  }
 }else if(aspect>2)prizes(claw)
 if(aspect>2)key('Escape');else leave.onclick()
 frames(22)
 assert(!play.active&&ui.hidden&&shoeRoot.visible&&!(screen||claw).playing)
 assert(cam.position.equals(before.position)&&cam.quaternion.angleTo(before.quaternion)<1e-6&&cam.fov===before.fov)
 assert(P.x===pos.x&&P.z===pos.z)
}
assert.equal(records.size,5)
console.log('Arcade OK · three games, two pinball tables, prize claw, high scores, replay and camera return')
