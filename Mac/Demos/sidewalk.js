// A/B art test. Keep one street, camera, step clock and set of contacts when
// switching looks. No editor, rig, or save data is written from this view.
function sidewalkStudy(){
 const stage=by('block'),player=by('walker'),back=by('scenery'),residents=by('residents')
 const g=player.getContext('2d'),people=residents.getContext('2d')
 const shoes=shoeStudy,keysDown=new Set()
 const looks=[{cast:2.5,shoe:2.5,split:false},{cast:3,shoe:3,split:false}]
 const current=()=>looks[active]
 let active=0,angle=0,plain=false,visible=true,street
 let x=.35,face=1,phase=0,leap=-1,running=false,held=false,frozen=false
 let ride=false
 const steps=()=>ride?36:shoes.count
 let request=0,lastTime=0,goal=null,touch=null
 const limit=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
 const size=()=>Math.min(player.height*.526,player.width*.276)
 const shoeHeight=()=>Math.min(player.height*.153,size()*.31,ride?player.width*.128:Infinity)
 const position=()=>player.width*x
 function background(){
  back.hidden=plain
  if(plain||!visible)return
  if(!street){
   // Use the same illustrated block as the Storybook opening. The street
   // only needs a redraw on resize and when the local facade atlas loads.
   try{
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,100)
    const renderer=new THREE.WebGLRenderer({canvas:back,antialias:true,alpha:false})
    scene.background=new THREE.Color(0xf7efdc)
    const {root}=makeStreet(THREE,scene)
    const front=root.children.find(m=>m.name.startsWith('Illustrated brownstones'))
    camera.position.set(4.3,2.55,6.3)
    camera.rotation.x=-.255
    street=()=>{
     if(!visible||plain)return
     camera.aspect=player.width/player.height
     camera.updateProjectionMatrix()
     renderer.setSize(player.width,player.height,false)
     renderer.render(scene,camera)
    }
    if(front&&!front.visible){
     const end=performance.now()+5000
     const refresh=()=>{if(!front.visible&&performance.now()<end)requestAnimationFrame(refresh);else street()}
     requestAnimationFrame(refresh)
    }
   }catch(e){
    // WebGL may be unavailable in an offline viewer. The software-rendered
    // characters and shoes can still be compared on paper.
    plain=true;back.hidden=true
    by('plain').hidden=true
    return
   }
  }
  street()
 }
 const tile=document.createElement('canvas')
 function cast(){
  if(!visible)return
  const w=player.width,h=player.height,k=current().cast
  people.clearRect(0,0,w,h)
  for(let i=0;i<3;i++){
   const n=size()*[1,.534,.99][i]/.84,cx=w*[.195,.5,.805][i]
   const pixels=Math.round(castPlayer.inMotion()?limit(n,242,385):limit(n*1.25,410,1024))
   if(tile.width!==pixels)tile.width=tile.height=pixels
   const yaw=wrap([24,-32,-16][i]+45*angle)
   engine(k).draw(tile,keys[i],yaw*rad,5*rad,1+(weights[i]-1)*(1-k/4),true,castPlayer.sample(i))
   const ground=h*.655
   people.save()
   people.translate(cx,ground)
   people.fillStyle='rgba(69,50,32,.13)'
   people.beginPath();people.ellipse(0,0,n*[.2,.21,.24][i],n*.021,0,0,Math.PI*2);people.fill()
   people.drawImage(tile,-n*.5,-n*.921,n,n)
   people.restore()
  }
 }
 function poseIndex(){
  if(ride)return Math.floor(phase*steps())
  const i=StepSource.PS.cycleFrames.findIndex(p=>phase<p.until)
  return i<0?shoes.count-1:i
 }
 function drawPlayer(){
  if(!visible)return
  const w=player.width,h=player.height
  g.clearRect(0,0,w,h)
  ;(ride?shoes.ride:shoes.draw)(g,position(),h*.91,shoeHeight(),current().shoe,face,phase,held,leap)
  const i=poseIndex()
  by('phase').value=i+1
  by('frameReadout').textContent=leap>=0?'Jump':held?(i+1)+' / '+steps():ride?'Ready':'Idle'
 }
 function resize(){
  if(!visible)return
  const ratio=Math.min(2,window.devicePixelRatio||1.5)
  for(const c of [residents,player]){
   c.width=Math.max(1,Math.round(stage.clientWidth*ratio))
   c.height=Math.max(1,Math.round(stage.clientHeight*ratio))
  }
  constrain()
  background();cast();drawPlayer()
 }
 const btn=by('automatic')
 function controls(){
  state(btn,running&&!frozen)
  btn.textContent=frozen?'▶ Resume':running?'Ⅱ Pause':ride?'▶ Ride':'▶ Walk'
 }
 function cancel(){
  keysDown.clear();running=false;frozen=false;goal=null;touch=null
  cancelAnimationFrame(request);request=0;lastTime=0
  controls()
 }
 function next(){if(!request&&visible)request=requestAnimationFrame(animate)}
 function constrain(){
  const inset=Math.min(.48,(ride?3.39:2.1)*shoeHeight()/player.width)
  x=limit(x,inset,1-inset)
 }
 function animate(ms){
  request=0
  if(!visible||frozen)return
  const dt=lastTime?limit((ms-lastTime)*.001,0,.05):0
  lastTime=ms
  const speed=(keysDown.has('Shift')?1.5:1)/shoes.duration
  const rate=speed*shoes.cycle*shoeHeight()/player.width*(ride?1.55:1)
  const manual=Number(keysDown.has('ArrowRight')||keysDown.has('d'))-Number(keysDown.has('ArrowLeft')||keysDown.has('a'))
  let dir=manual||(goal!==null?Math.sign(goal-x):running?face:0)
  if(dir){
   face=dir
   const before=x
   x+=dir*(goal===null?dt*rate:Math.min(Math.abs(goal-x),dt*rate))
   const desired=x
   constrain()
   if(leap<0)phase=(phase+(ride?dt:Math.abs(x-before)*player.width/(shoes.cycle*shoeHeight())))%1
   if(x!==desired||goal!==null&&Math.abs(goal-x)<1e-5){
    if(running)face=-face
    else{goal=null;dir=0}
   }
  }
  held=!!dir
  if(leap>=0){leap+=dt;if(leap>=shoes.flight)leap=-1}
  drawPlayer()
  if(held||running||leap>=0||goal!==null)next()
  else lastTime=0
 }
 function walk(){
  if(frozen){running=true;frozen=false}
  else if(running){frozen=true;lastTime=0}
  else{cancel();running=true}
  controls();next()
 }
 function jump(){
  if(leap>=0&&!frozen)return
  if(frozen){running=false;frozen=false;controls()}
  leap=0;next()
 }
 function seek(i){
  cancel();phase=ride?((i+steps())%steps())/steps():shoes.seek(i);held=true;leap=-1;drawPlayer()
 }
 function setRide(value){
  ride=value
  state(by('rideShoes'),ride)
  by('phase').max=steps()
  by('phase').setAttribute('aria-label',ride?'Skateboard push':'Walk pose')
  cancel();leap=-1;held=false;phase=0;constrain();drawPlayer()
 }
 function showLook(){
  const a=current()
  mark('looks',active);mark('castStyle',stops.indexOf(a.cast));mark('shoeStyle',stops.indexOf(a.shoe))
  by('split').checked=a.split
  by('shoeRow').hidden=!a.split
  by('castStyle').setAttribute('aria-label',a.split?'Character style':'Character and shoe style')
  looks.forEach((l,i)=>{
   by('looks').children[i].querySelector('span').textContent=l.split?'Cast '+(l.cast+1)+' · Shoes '+(l.shoe+1):'Style '+(l.cast+1)
  })
  cast();drawPlayer()
 }
 function select(k,feet=false){
  const a=current()
  if(!feet||!a.split)a.cast=k
  if(feet||!a.split)a.shoe=k
  showLook()
 }
 function change(i){active=i;showLook()}
 Array.from(by('looks').children).forEach((b,i)=>b.onclick=()=>change(i))
 for(const id of ['castStyle','shoeStyle']){
  const el=by(id),selectAt=k=>select(k,id==='shoeStyle')
  buttons(el,labels,i=>selectAt(stops[i]))
  function dragStep(e){
   const k=trackStep(e.clientX,el)
   if(k!==current()[id==='shoeStyle'?'shoe':'cast'])selectAt(k)
  }
  el.onpointerdown=e=>{
   if(e.button!==0)return
   el.setPointerCapture(e.pointerId);dragStep(e)
  }
  el.onpointermove=e=>{if(el.hasPointerCapture(e.pointerId))dragStep(e)}
 }
 by('split').onchange=e=>{
  current().split=e.target.checked
  if(!current().split)current().shoe=current().cast
  showLook()
 }
 by('turnCast').onclick=()=>{angle=(angle+1)%8;cast()}
 by('plain').onclick=()=>{plain=!plain;state(by('plain'),plain);background()}
 by('walkReset').onclick=()=>{
  x=.35;face=1;angle=0;setRide(false)
  cast();drawPlayer()
 }
 by('idleShoes').onclick=()=>setRide(false)
 by('rideShoes').onclick=()=>{setRide(!ride);if(ride)walk()}
 btn.onclick=walk
 by('jumpShoes').onclick=jump
 by('phase').max=steps()
 by('phase').oninput=e=>seek(Number(e.target.value)-1)
 by('prevPose').onclick=()=>seek(held?poseIndex()-1:steps()-1)
 by('nextPose').onclick=()=>seek(held?poseIndex()+1:0)
 function direct(){
  running=frozen=false;goal=null
  controls();next()
 }
 window.addEventListener('keydown',e=>{
  if(!visible||e.altKey||e.metaKey||e.ctrlKey)return
  const key=e.key.length===1?e.key.toLowerCase():e.key
  if(key==='ArrowLeft'||key==='ArrowRight'||key==='a'||key==='d'||key==='Shift'){
   if((e.target.tagName==='INPUT'||e.target.tagName==='SELECT')&&key.startsWith('Arrow'))return
   if(key!=='Shift')e.preventDefault()
   keysDown.add(key)
   if(!e.repeat&&key!=='Shift'){player.focus({preventScroll:true});direct()}
  }else if(!e.repeat){
   if(key==='q')change(1-active)
   else if(/^Digit[1-5]$/.test(e.code))select(+e.code.slice(-1)-1,e.shiftKey&&current().split)
   else if(e.code==='Period'||key==='.')select(2.5,e.shiftKey&&current().split)
   else if(key===' '&&e.target.tagName!=='INPUT'){
    if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
    e.preventDefault();jump()
   }
  }
 })
 window.addEventListener('keyup',e=>{
  const key=e.key.length===1?e.key.toLowerCase():e.key
  if(keysDown.delete(key)&&visible&&!frozen)next()
 })
 function forgetKeys(){
  if(!visible||(!keysDown.size&&goal===null&&touch===null))return
  keysDown.clear();goal=null;touch=null
  if(!frozen)next()
 }
 window.addEventListener('blur',forgetKeys)
 player.onpointerdown=e=>{
  if(touch!==null||e.button!==0)return
  direct();touch=e.pointerId
  player.setPointerCapture(touch)
  const x0=e.offsetX/player.clientWidth
  if(Math.abs(x0-x)<.75*shoeHeight()/player.width)jump()
  else goal=x0
 }
 player.onpointermove=e=>{if(e.pointerId===touch)goal=limit(e.offsetX/player.clientWidth,0,1)}
 player.onlostpointercapture=()=>{touch=null}
 function mode(block){
  if(visible===block)return
  visible=block
  by('turntable').hidden=block;by('sidewalk').hidden=!block
  state(by('onScale'),!block);state(by('onBlock'),block)
  castPlayer.sync()
  if(block){
   spin(false);resize();showLook()
  }else{
   const keepPose=held||leap>=0
   cancel();frozen=keepPose;controls()
   step=turntableStyle(subject);layout()
  }
 }
 by('onScale').onclick=()=>mode(false)
 by('onBlock').onclick=()=>mode(true)
 window.addEventListener('resize',resize)
 by('walkHint').textContent=matchMedia('(pointer: coarse)').matches?'Tap to walk · Tap the shoes to jump':'← → Move · Shift Run · Space Jump · Q Compare'
 resize();showLook()
 return {
  redrawCast:cast,
  turntableStyle:id=>id===3?current().shoe:current().cast,
  applyTurntableStyle:(id,k)=>select(k,id===3)
 }
}
const {turntableStyle,applyTurntableStyle,redrawCast}=sidewalkStudy()
castPlayer.start()
