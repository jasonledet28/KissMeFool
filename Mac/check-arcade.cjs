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
  translate(x,y){c.lastTranslation=[x,y]},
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
 moduleSource('arcade-play'),moduleSource('collectible-toys',runtime),moduleSource('arcade-room',runtime)].join('\n'),world)

const room=INTERIOR.room=world.roomGet('arcade'),play=world.arcadePlay
room.group.visible=true
INTERIOR.scene.updateMatrixWorld(true)
assert.deepEqual(Array.from(room.machines,m=>m.name),
 ['MAC-MAN','OTHER SIDE','TONY PIGEON SKATE','MOON HOP','LUCKY CLAW','Prize Claw'])
// Use the shared callout's own state transitions, including moving between
// two cabinets without a frame outside interaction range.
assert(html.includes('<svg class="arcadeStick"')&&html.includes('#bubble.arcadeCue .chatDots{visibility:hidden}'))
const cueStart=html.indexOf("const board=bubbleTarget?.key==='skateboard'")
const cueEnd=html.indexOf('if(talk===null&&bubbleTarget)',cueStart)
const classes=new Set(),attrs={},bubble={
 classList:{toggle:(key,on)=>on?classes.add(key):classes.delete(key)},
 setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k]
}
const display=vm.runInNewContext(`${html.match(/let sleepCue=[^;]+;/)[0]}
 (bubbleTarget,rest=false)=>{${html.slice(cueStart,cueEnd)}}`,
 {bubbleEl:bubble,document,SHOE_IMG:['shoe'],PS:{idleFrame:0}})
for(const obj of room.machines){
 display({key:'arcadePlay',obj})
 assert(classes.has('arcadeCue')&&attrs.role==='button'&&bubble.tabIndex===0)
 assert.equal(attrs['aria-label'],'Play '+obj.name)
}
// Pass the three park tables without clearing the previous cue between games.
// Keep the table UI separate so it cannot replace the arcade's input handlers.
{
 const p={x:0,z:0,grounded:true},scene=new THREE.Scene()
 const parkWorld={THREE,P:p,INTERIOR:{on:false},mapBox:world.mapBox,addEventListener:noop,
  document:{...document,createElement:()=>({querySelector:()=>({}),addEventListener:noop})}}
 vm.runInNewContext(moduleSource('park-chess'),parkWorld)
 const tables=parkWorld.parkChess,names=['chess','dominoes','checkers']
 for(const [i,name] of names.entries()){
  const group=new THREE.Group(),model=new THREE.Group()
  group.position.z=i*3;scene.add(group);group.add(model);tables.register(group,model,name)
 }
 for(const i of [0,1,2,1,0]){
  p.z=i*3+.6
  const target=tables.cue()
  assert.equal(target.obj.parent,scene.children[i])
  display(target)
  assert.equal(attrs['data-table'],names[i])
  assert.equal(attrs['aria-label'],'Play '+names[i])
  assert.equal(classes.size,0)
 }
 scene.children[0].userData.editHidden=true
 p.z=0;display(tables.cue())
 assert.deepEqual(attrs,{})
}
display({key:'skateboard',rideName:'skateboard'})
assert.deepEqual([...classes],['boardCue']);assert.equal(attrs['aria-label'],'Ride skateboard')
display(null,true)
assert.deepEqual([...classes],['sleep']);assert.equal(attrs['aria-label'],'Sleep in shoebox')
display({key:'arcadePlay',obj:room.machines[1]})
display({key:0})
assert.equal(classes.size,0);assert.deepEqual(attrs,{})
for(let i=0;i<5;i++){
 const c=canvas(),isPin=i>=3
 c.width=isPin?360:320;c.height=isPin?600:232
 const demo=isPin?world.pinballGame(i-3,c):world.cabinetGame(i,c)
 for(let j=0;j<300;j++)demo.demo(j/15)
}
assert.equal(records.size,0,'Attract mode must never save a score')
// Mouse clicks on the glass remain available on desktop cabinets.
ui.getBoundingClientRect=()=>({width:1024,height:1024/cam.aspect,left:0,top:0})
const tap=()=>{
 events.pointerdown({clientX:512,clientY:512/cam.aspect,pointerId:1,pointerType:'mouse',
  preventDefault:noop,stopPropagation:noop,target:{closest:()=>null}})
 events.pointerup({pointerId:1})
}
const key=key=>events.keydown({key,preventDefault:noop,stopImmediatePropagation:noop})
function frames(n){for(let f=0;f<n&&play.active;f++)play.frame(1/60)}
const cabinetKey=i=>'arcade.best.'+room.machines[i].name.toLowerCase().replaceAll(' ','-')
function cabinet(i,c){
 // Travel the maze, hop across five lanes, or clear a garbage bag.
 const times=[[],[0,12,24,36,48,60,121,133],[86]][i]
 assert(c.text.includes('TAP TO START')&&c.text.includes(room.machines[i].name))
 key(' ')
 for(let f=0;f<1600&&!c.text.includes('GAME OVER');f++){
  if(times.includes(f))tap()
  frames(1)
 }
 assert(c.text.includes('GAME OVER'),room.machines[i].name)
 const score=Number(c.text.find(t=>t.startsWith('SCORE ')).split(/\s+/)[1])
 assert(score>=(i===1?11:1),'No score for '+room.machines[i].name)
 assert.equal(records.get(cabinetKey(i)),score)
 key('Enter');frames(1)
 assert(!c.text.includes('GAME OVER')&&c.text.some(t=>/^SCORE\s+0$/.test(t)))
 if(i===1){
  key('ArrowUp');frames(2);key('ArrowRight');frames(11)
  events.keyup({key:'ArrowRight'});events.keyup({key:'ArrowUp'});frames(8)
  assert.deepEqual(c.lastTranslation,[182,164],'Releasing a diagonal must not order another step')
  key('ArrowRight');key('ArrowUp')
  for(let n=0;n<200&&!c.text.includes('GAME OVER');n++)frames(1)
  assert(c.text.includes('GAME OVER'),'Crossing off center can still hit traffic')
  events.keyup({key:'ArrowRight'});events.keyup({key:'ArrowUp'});frames(4)
  assert(c.text.includes('GAME OVER'),'Releasing a chord must not start a replay')
 }
 if(i===2){
  key('ArrowLeft');key(' ');events.keyup({key:'ArrowLeft'});frames(8)
  assert(c.text.some(t=>t.startsWith('FRONTSIDE 360')),'Hold an arrow and jump')
  key('ArrowRight');events.keyup({key:'ArrowRight'});frames(8)
  assert(c.text.some(t=>t.startsWith('FRONTSIDE 360')),'Only the first trick counts')
  frames(40);key(' ');frames(8);key('ArrowDown');events.keyup({key:'ArrowDown'})
  assert(c.text.some(t=>t.startsWith('360 SHOVE-IT')),'Flick after jumping')
 }
}
function revisit(i,c){
 const best=records.get(cabinetKey(i))
 assert(c.text.includes('TAP TO START')&&c.text.includes('BEST  '+best))
 tap()
 if(i===0){
  frames(56)
  assert(c.text.includes('POWER SHOES!  +5')&&c.text.includes('SCORE  8'),'Power shoes')
  frames(16)
  assert(c.text.includes('CHOMP!  +15')&&c.text.includes('SCORE  24'),'Bite before the next gum')
  frames(36);assert(c.text.includes('SCORE  26'),'Wait for a direction at the wall')
  key('ArrowRight');key('ArrowUp');frames(24)
  assert(c.text.includes('SCORE  28'),'Newest arrow turns even with Right still held')
  events.keyup({key:'ArrowRight'});events.keyup({key:'ArrowUp'})
 }else if(i===1){
  const noSignal=()=>assert(!c.text.includes('GO')&&!c.text.includes('WAIT'),'No traffic hints')
  noSignal()
  for(let step=0;step<6;step++){tap();frames(12)}
  assert(c.text.includes('ACROSS!  +5'))
  frames(49);noSignal()
  frames(72);noSignal()
  key(' ');frames(5)
 }else{
  frames(86);tap();frames(86);key(' ');frames(26)
  assert(c.text.includes('+2')&&c.text.includes('SCORE  3'),'Airborne pickup')
 }
 assert(!c.text.includes('GAME OVER'))
 return Math.max(best,[28,11,3][i])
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
const awards=[]
world.saveClawPrizes=ids=>{
 assert.deepEqual(ids,records.get('arcade.claw.won'))
 awards.push([...ids])
}
function clawView(m){
 const {claw,controls}=m.userData
 assert(claw.display.visible&&!claw.glass.visible)
 assert(cam.getWorldDirection(new THREE.Vector3()).y<-.4,'Look down over the toys')
 room.group.updateMatrixWorld(true)
 const meshes=[]
 room.group.traverseVisible(o=>{if(o.isMesh)meshes.push(o)})
 function sight(mesh,x,y,z){
  const p=mesh.localToWorld(new THREE.Vector3(x,y,z)),ndc=p.clone().project(cam)
  assert(Math.abs(ndc.x)<1&&Math.abs(ndc.y)<1&&Math.abs(ndc.z)<1,mesh.name+' clipped at '+cam.aspect)
  const ray=new THREE.Raycaster(cam.position,p.clone().sub(cam.position).normalize(),0,p.distanceTo(cam.position)-.002)
  const obstacle=ray.intersectObjects(meshes,false).find(hit=>hit.object!==mesh)
  assert(!obstacle,mesh.name+' blocked by '+obstacle?.object.name+' at '+cam.aspect)
 }
 for(const {figure} of claw.toys){
  assert(figure.isMesh&&figure.visible)
  for(const h of [.28,.65,.95])sight(figure,0,h,0)
 }
 assert(!claw.guide,'The player aims with the crane itself')
 assert(!claw.display.material.map.image.text.some(t=>/ARROW/i.test(t)),'Remove the old aiming instruction')
 for(const x of [-.73,.73])for(const y of [-.16,.16])sight(claw.display,x,y,0)
 sight(controls.stick,0,.091,0)
 for(const b of controls.buttons)sight(b,0,0,0)
}
function aimClaw(claw,x,start,stop){
 const position=claw.carriage.position
 start(Math.sign(x-position.x))
 for(let f=0;f<180&&Math.abs(position.x-x)>.025;f++)frames(1)
 stop()
 assert(Math.abs(position.x-x)<=.025,'Reach the target at '+x)
 const parked=position.x
 frames(12)
 assert.equal(position.x,parked,'Release leaves the crane where it stopped')
}
function prize(claw,t){
 let arrow
 aimClaw(claw,t.x,dir=>key(arrow=dir<0?'ArrowLeft':'ArrowRight'),()=>events.keyup({key:arrow}))
 const before=awards.length
 key(' ');frames(24);key('Enter');frames(62)
 assert(t.figure.position.y>t.y+.4)
 assert(Math.abs(t.figure.position.x-claw.hook.position.x)<.001)
 assert(Math.abs(t.figure.position.z-claw.hook.position.z)<.001)
 assert.equal(awards.length,before,'No claim until delivery')
 frames(36);assert(!t.figure.visible)
 assert(claw.display.material.map.image.text.includes(t.item.name))
 assert(label.textContent.includes(t.item.name))
}
function prizes(claw){
 const catalog=world.ScribbleToys.items
 assert.equal(catalog.length,102)
 assert.equal(claw.toys.length,4)
 // Leave after one win, then return to a fresh row of unclaimed prizes.
 prize(claw,claw.toys[0])
 key('Escape');frames(22)
 assert(!play.active&&!claw.display.visible&&claw.glass.visible)
 room.guestCue().onSelect();frames(25)
 assert.deepEqual(Array.from(claw.toys,t=>t.item.id),Array.from(catalog.slice(1,5),t=>t.id))
 const rounds=Math.ceil((catalog.length-awards.length)/claw.toys.length)
 for(let round=0;round<rounds;round++){
  // Fill the last row with replays only after all unclaimed toys.
  const expected=catalog.slice(awards.length,awards.length+claw.toys.length)
  assert.deepEqual(Array.from(claw.toys.slice(0,expected.length),t=>t.item.id),Array.from(expected,t=>t.id))
  assert.equal(new Set(claw.toys.map(t=>t.item.id)).size,4)
  for(const t of claw.toys)prize(claw,t)
  assert.equal(records.get('arcade.claw.fewest'),4)
  assert.equal(awards.length,Math.min(catalog.length,1+4*(round+1)))
  key('Enter');frames(1);assert(claw.toys.every(t=>t.figure.visible))
  assert.equal(claw.carriage.position.x,0,'New row starts centered')
 }
 assert.deepEqual(awards.at(-1),Array.from(catalog,t=>t.id))
 prize(claw,claw.toys[1])
 assert.equal(awards.length,catalog.length,'Replaying cannot duplicate a figure')

 // Reopen a complete 100-prize save. The two additions lead the final
 // row. Picking up either replay must leave the collection unchanged.
 key('Escape');frames(22)
 const completed=awards.length
 records.set('arcade.claw.won',Array.from(catalog.slice(0,100),t=>t.id))
 room.guestCue().onSelect();frames(25)
 assert.deepEqual(Array.from(claw.toys,t=>t.item.id),[catalog[100].id,catalog[101].id,catalog[0].id,catalog[1].id])
 assert(label.textContent.includes('100/102'))
 for(const t of claw.toys)prize(claw,t)
 assert.equal(awards.length,completed+2)
 assert.deepEqual(awards.at(-1),Array.from(catalog,t=>t.id))
 assert(label.textContent.includes('102/102'))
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
 let bank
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
  }else if(i<3)bank=revisit(i,map.image)
 }else if(aspect>2){clawView(m);prizes(claw)}
 else{
  frames(80)
  assert.equal(claw.carriage.position.x,0,'No automatic sweep')
  key('Enter');frames(20);assert(claw.hook.position.y<1.6,'Drop between prizes')
  frames(45);assert(claw.toys.every(t=>t.figure.visible),'Miss cannot claim a toy')
  // Leave with a successful lift still in progress.
  aimClaw(claw,claw.toys[1].x,()=>key('ArrowLeft'),()=>events.keyup({key:'ArrowLeft'}))
  key(' ');frames(46);assert(claw.toys[1].figure.position.y>claw.toys[1].y)
 }
 if(aspect>2)key('Escape');else leave.onclick()
 frames(22)
 assert(!play.active&&ui.hidden&&shoeRoot.visible&&!(screen||claw).playing)
 assert(cam.position.equals(before.position)&&cam.quaternion.angleTo(before.quaternion)<1e-6&&cam.fov===before.fov)
 assert(P.x===pos.x&&P.z===pos.z)
 if(bank!==undefined){
  assert.equal(records.get(cabinetKey(i)),bank,'Keep the best when leaving during a round')
  room.guestCue().onSelect();frames(25)
  assert(screen.map.image.text.includes('BEST  '+bank)&&screen.map.image.text.includes('TAP TO START'))
  key('Escape');frames(22)
  assert(!play.active&&ui.hidden&&shoeRoot.visible&&!screen.playing)
 }
}
assert.equal(records.size,7)
assert.equal(records.get('arcade.claw.fewest'),4,'Interrupted attempt cannot replace the best')
// Test the 3D hardware, not estimated positions in a mock overlay. Use a
// short phone and a tablet, including the two cabinets on side walls.
for(const [width,height] of [[568,320],[1024,768],[390,844],[320,568],[1920,1080]])for(const m of room.machines){
 const desktop=width===1920
 world.navigator={maxTouchPoints:desktop?0:5}
 const {screen,claw,controls:{stick,pad,buttons}}=m.userData
 assert.equal(!!stick,!!claw||screen?.kind==='cabinet',m.name+' joystick')
 assert(!pad&&!m.getObjectByName('D-pad'),m.name+' still has a directional pad')
 assert.equal(buttons.length,screen?.kind==='cabinet'&&screen.index!==2?0:1,m.name+' action count')
 const pos=m.localToWorld(new THREE.Vector3(0,0,screen?.kind==='pinball'?1.76:1.58))
 const dir=m.rotation.y
 P.x=pos.x;P.z=pos.z
 cam.aspect=width/height;cam.updateProjectionMatrix()
 cam.position.copy(pos).add(new THREE.Vector3(Math.sin(dir)*1.95,.84,Math.cos(dir)*1.95))
 cam.rotation.set(-.16,dir,0,'YXZ');cam.updateMatrixWorld()
 ui.getBoundingClientRect=()=>({width,height,left:0,top:0})
 room.cutaway()
 room.guestCue().onSelect();frames(26)
 function touch(mesh,y,pointerId=1){
  const p=mesh.localToWorld(new THREE.Vector3(0,y,0)).project(cam)
  assert(Math.abs(p.x)<1&&Math.abs(p.y)<1,m.name+' control out of reach at '+width+'×'+height)
  return {clientX:(1+p.x)*width/2,clientY:(1-p.y)*height/2,pointerId,pointerType:desktop?'mouse':'touch',
    preventDefault:noop,stopPropagation:noop,target:{closest:()=>false}}
 }
 function press(){
  const button=buttons[0],y=button.position.y
  events.pointerdown(touch(button,0,2))
  assert(button.position.y<y,m.name+' physical button')
  events.pointerup({pointerId:2})
  frames(8);assert.equal(button.position.y,y)
 }
 if(claw){
  clawView(m)
  const e=touch(stick,.091),x=()=>claw.carriage.position.x
  const drag=dir=>{
   events.pointerdown(e)
   events.pointermove({...e,clientX:e.clientX+dir*36})
   assert(stick.rotation.z*dir<0,'Joystick tilts with the drag')
  }
  const release=()=>events.pointerup(e)
  // Dragging over a figure must neither steer nor trigger a drop.
  for(const target of [touch(stick,.21),touch(claw.toys[2].figure,.45)]){
   events.pointerdown(target);events.pointermove({...target,clientX:target.clientX+34})
   frames(15);release()
   assert.equal(x(),0);assert.equal(claw.hook.position.y,1.81)
  }
  // No animation frame between press, flick and release. Some desktop
  // gestures also skip the intermediate move event entirely.
  drag(1);release()
  const nudged=x()
  assert(nudged>0&&nudged<.09)
  frames(5);assert.equal(x(),nudged)
  drag(-1);events.pointercancel(e);assert.equal(x(),nudged)
  events.pointerdown(e);events.pointerup({...e,clientX:e.clientX-40})
  assert.equal(x(),0)
  events.pointerdown({...e,clientX:e.clientX-12})
  events.pointerup({...e,clientX:e.clientX+39})
  assert.equal(x(),nudged,'Last drag position wins over an off-center touch')
  drag(-1);release();assert.equal(x(),0)
  events.pointerdown(e);release();frames(2);assert.equal(x(),0)
  drag(1);frames(90)
  assert(x()>=claw.toys[3].x,'Reach the right edge')
  const edge=x()
  events.pointercancel(e);frames(10)
  assert(stick.rotation.z===0);assert.equal(x(),edge)
  drag(-1);frames(8);assert(x()<edge)
  events.blur()
  const stopped=x()
  frames(12);assert.equal(x(),stopped);assert(stick.rotation.z===0)
  aimClaw(claw,0,drag,release)
  press();frames(12);assert(claw.hook.position.y<1.6)
  frames(45);assert(claw.toys.every(t=>t.figure.visible),'Missing between toys')
  for(const t of claw.toys){
   aimClaw(claw,t.x,drag,release)
   press();press();frames(105)
   assert(!t.figure.visible,'Single drop deposits '+t.item.name)
  }
  press();assert(claw.toys.every(t=>t.figure.visible),'Replay on the same button')
 }else if(stick){
  const c=screen.map.image
  function expectStick(...active){
   const sx=Number(active.includes('right'))-Number(active.includes('left'))
   const sy=Number(active.includes('up'))-Number(active.includes('down'))
   assert(Math.sign(-stick.rotation.z)===sx&&Math.sign(-stick.rotation.x)===sy,m.name+' stick tilt '+active)
  }
  const center=touch(stick,stick.userData.grip),offset=Math.min(30,height*.05)
  const glassBottom=touch(screen.mesh,-screen.mesh.geometry.parameters.height/2)
  assert(touch(stick,stick.userData.grip+.068).clientY>glassBottom.clientY,m.name+' knob covers glass')
  const left={...center,clientX:center.clientX-offset},right={...center,clientX:center.clientX+offset}
  const up={...center,clientY:center.clientY-offset},down={...center,clientY:center.clientY+offset}
  if(!desktop){
   const before=c.text.slice()
   const glass=touch(screen.mesh,-screen.mesh.geometry.parameters.height*.47)
   events.pointerdown({...glass,clientX:right.clientX});frames(6);events.pointerup(glass)
   assert.deepEqual(c.text,before,'Finger on glass steered '+m.name)
  }
  events.pointerdown(center);expectStick()
  events.pointermove({...right,pointerId:2});expectStick()
  events.pointerup(center);expectStick()
  events.pointerdown(right);expectStick('right')
  events.pointerup({...right,pointerId:2});expectStick('right')
  if(m.name==='OTHER SIDE'){
   frames(12)
   assert.deepEqual(c.lastTranslation,[182,204],'Stick moves right on the pavement')
   events.pointermove({...up,clientX:(left.clientX+up.clientX)/2,clientY:(left.clientY+up.clientY)/2})
   expectStick('up','left');frames(12)
   assert.deepEqual(c.lastTranslation,[160,164],'Diagonal hop up and left')
   events.pointermove(down);expectStick('down');frames(12)
   events.pointermove(center);expectStick();frames(15)
   assert.deepEqual(c.lastTranslation,[160,204],'Back to the curb, then neutral')
   assert(c.text.includes('SCORE  1'),'Retreating cannot earn extra points')
   events.pointerup(center);expectStick()
   // Quick flick whose coordinates arrive only on release. No repeated hops.
   events.pointerdown(center);events.pointerup(right);expectStick();frames(26)
   assert.deepEqual(c.lastTranslation,[182,204],'Flick moves exactly one lane space')
   events.pointerdown(center)
  }
  if(m.name==='MAC-MAN'){
   frames(108)
   assert(c.text.includes('SCORE  26'),'Holding straight must stop Mac at the wall')
   events.pointermove(up);expectStick('up');frames(24)
   assert(c.text.includes('SCORE  28'),'Resume by steering up on the same stick')
  }
  if(m.name==='TONY PIGEON SKATE'){
   press();assert(c.text.some(t=>t.startsWith('TRE FLIP')),'Stick right plus button')
   events.pointermove(up);frames(6)
   assert(c.text.some(t=>t.startsWith('TRE FLIP')),'A second direction cannot swap tricks')
   events.pointermove(center);frames(44)
   press();events.pointermove(up)
   assert(c.text.some(t=>t.startsWith('HEELFLIP')),'Button then stick up')
  }
  events.pointermove(left);expectStick('left')
  events.pointercancel(right);expectStick()
  events.pointerdown(center);events.pointermove(down);expectStick('down')
  events.lostpointercapture(center);expectStick()
  key('ArrowLeft');expectStick('left');events.blur();expectStick()
  events.pointerdown(center);events.pointermove(right);expectStick('right')
  events.pointerup(right);expectStick()
 }else{
  press();assert(screen.map.image.text.some(t=>t.includes('TO FLIP')),'Launch with the rail button')
  frames(78)
  const c=screen.map.image,down=c.tip
  press();assert(c.tip<down,'Raise flippers with the same button')
 }
 events.keydown({key:'Enter',target:leave,preventDefault:()=>assert.fail('Leave button blocked'),stopImmediatePropagation:noop})
 leave.onclick();frames(22)
 assert(!play.active&&ui.hidden&&shoeRoot.visible)
}
console.log('Arcade OK · three games, two pinball tables, prize claw, high scores, replay and camera return')
