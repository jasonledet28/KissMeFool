/*title*/
const lines=/*lines*/
let t=0,mode='title',age=0,prev=0,paused=false,mute=false,dialog=null,card=0,kicks=0,gas=0,kickAt=-1,kickSide=1
const player={x:0,z:0,face:0,speed:0,walk:0,j:-1,launch:null},P=player
const near=(a,b=P)=>hypot(a.x-b.x,a.z-b.z)
const stageWire=()=>['title','wire','arrival','promise','peck'].includes(mode)
const canWalk=()=>['lesson','stomp','hunt','return','follow','roam'].includes(mode)&&!dialog&&!paused
const point=new T.Vector3(),view=new T.Vector3()
const project=v=>{let p=v.clone().project(camera);return [(1+p.x)*innerWidth/2,(1-p.y)*innerHeight/2]}
const keys=new Set(),pad={x:0,z:0},drag={id:-1}
let total=0,shown=0,toastAt=-99,lastPick=-50,fly=[],goal=0,zoomAmt=1,heldCamera=0,pan=0,skip=false,firstHit=-1,detour=null,afterClose=null,bubble='',speaker,fxSound
const voice=$('voice'),task=$('task'),menu=$('menu'),canvas=$('play')
function sound(type){
 if(!fxSound||mute)return
 const a=fxSound,o=a.createOscillator(),g=a.createGain(),now=a.currentTime
 const [start,end,d]=({kick:[180,83,.13],flap:[95,50,.09],tap:[440,220,.07],slice:[990,80,.18],pop:[420,1290,.14],land:[118,48,.12],jump:[138,492,.19],chat:[342,308,.06],thud:[215,100,.096],button:[404,505,.07]})[type]
 o.type=type==='land'||type==='flap'||type==='kick'?'triangle':'sine'
 o.frequency.setValueAtTime(start,now);o.frequency.exponentialRampToValueAtTime(end,now+d)
 g.gain.setValueAtTime(.001,now);g.gain.exponentialRampToValueAtTime(.096,now+.009);g.gain.exponentialRampToValueAtTime(.001,now+d)
 o.connect(g);g.connect(a.destination);o.start();o.stop(now+d+.01)
}
function unlock(){
 try{if(!fxSound&&!mute)fxSound=new (window.AudioContext||window.webkitAudioContext)()
 if(fxSound?.state==='suspended')fxSound.resume()}catch{}
}
function stopKeys(){keys.clear();pad.x=pad.z=0;$('nub').style.transform='';drag.id=-1}
const modeTo=m=>{mode=m;age=0;prev=0;document.body.dataset.scene=m}
function showLine(s,hint=false){
 if(s===bubble&&voice.classList.contains('hint')===hint)return
 bubble=s;voice.classList.toggle('hint',hint);voice.hidden=!s
 voice.querySelector('span').textContent=s
}
function say(msg,done,who='pigeon'){
 P.speed=0;dialog=msg;card=0;speaker=who;afterClose=done;stopKeys();showLine(msg[0]);sound('chat')
}
function advance(){
 if(!dialog||paused)return
 sound('button')
 if(++card<dialog.length){showLine(dialog[card]);return}
 const done=afterClose;dialog=null;afterClose=null;showLine('');stopKeys();done?.()
}
function setTask(){
 const hunting=['hunt','celebrate','return','follow'].includes(mode),label=task.querySelector('span')
 task.hidden=!hunting; $('map').hidden=!hunting
 const txt=mode==='follow'?'Follow the pigeon':mode==='return'?'Return to the nest':'Collect gum'
 if(label.textContent!==txt)label.textContent=txt
 task.querySelector('b').hidden=mode==='follow';task.querySelector('i').hidden=mode==='follow'
 if(task.dataset.val!==String(shown)){task.dataset.val=String(shown);task.querySelector('b').innerHTML=shown+'<small> / 10</small>'}
}
function start(next){
 stopKeys();paused=false;menu.hidden=true;dialog=null;afterClose=null;showLine('');modeTo(next)
 iris.hidden=mode!=='title';if(!iris.hidden)titleFrame(0)
 Object.assign(P,{x:0,z:0,face:0,speed:0,walk:0,j:-1,launch:null})
 total=shown=kicks=gas=pan=0;kickAt=-10;fly=[];firstHit=lastPick=-10;detour=null;zoomAmt=1
 for(const g of gums){g.got=false;g.pulse=0}
 for(const m of motes)m.visible=false
 if(next==='lesson')showLine(lines.walk[0],true)
 camUpdate(0,true);updateUI()
}
function paintMap(){
 const c=$('minimap'),g=c.getContext('2d')
 g.fillStyle='#c7dcc3';g.fillRect(0,0,810,222)
 g.fillStyle='#586568';g.fillRect(0,30,810,62)
 g.fillStyle='#f9dfb7';g.fillRect(0,92,810,118)
 for(let j=0;j<7;j++){g.fillStyle=paperCSS;g.fillRect(326,32+8.6*j,49,4)}
 function dot(x,z,r,col){g.fillStyle=col;g.beginPath();g.arc(78+x*21,150+z*19,r,0,TAU);g.fill();g.strokeStyle='#28251d';g.lineWidth=2;g.stroke()}
 g.fillStyle=paperCSS;g.font='bold 23px Nunito,sans-serif';g.fillText('Nest',609,70);g.fillText('Home',712,70)
 dot(26.8,-1.8,12,'#ad6938');dot(31,-1.8,17,'#80ad44')
 if(total<10)for(let a of gums)if(!a.got)dot(a.x,a.z,6,'#fc88ac')
 dot(P.x,P.z,16,'#ffcf44');g.fillStyle='#211d14';g.fillText('• •',78+P.x*21-10,150+P.z*19+5)
}
const paperCSS='#fff9e9'
function pause(how){
 paused=true;stopKeys();menu.hidden=false
 const map=how==='map',end=how==='end'
 $('minimap').hidden=!map;if(map)paintMap()
 $('resume').textContent=end?'Keep exploring':'Resume'
 menu.querySelector('h1').textContent=map?'The block':end?'Home sweet home':'Brooklyn'
 $('info').textContent=map?(mode==='follow'?'Walk right to the treehouse.':total<10?'You’re yellow. Jump on the pink gum, then visit the nest.':'Meet the pigeon at the brown nest.') :end?'The nest is fixed. The treehouse is yours.':stageWire()?'Tap the shoes or press left and right five times to call the pigeon. Tap each speech bubble to continue.':'Move with WASD, arrows or the stick. Jump with Space. Hold Shift to run. Drag to look around. Press E to talk.'
 $('resume').focus({preventScroll:true})
}
function resume(){menu.hidden=true;paused=false;stopKeys();canvas.focus({preventScroll:true})}
$('resume').onclick=resume
$('restart').onclick=()=>start('wire');$('intro').onclick=()=>start('title')
$('ground').onclick=()=>start('lesson')
$('pause').onclick=()=>pause('controls');$('map').onclick=()=>pause('map')
$('mute').onclick=()=>{mute=!mute;$('mute').textContent=mute?'Sound off':'Sound on';unlock();sound('tap')}
function beat(dir){
 if(mode==='title'){start('wire');return}
 if(mode!=='wire'||paused)return
 kickAt=t;kicks++;kickSide=dir;gas=1;sound('kick')
 if(kicks>=5){modeTo('arrival');sound('flap')}
}
function findGum(r){
 let best=null
 for(let a of gums)if(!a.got&&(mode==='hunt'||a===gums[0])&&near(a)<r){best=a;r=near(a)}
 return best
}
function jump(){
 if(!canWalk()||P.j>=0)return
 P.j=0;P.launch=mode==='hunt'?findGum(.53):null;sound('jump')
}
function land(){
 sound('land')
 if(!['lesson','stomp','hunt'].includes(mode))return
 const a=findGum(mode==='hunt'?.65:.54)||P.launch
 P.launch=null
 if(!a||a.got||mode==='lesson'){const b=findGum(1.14);if(b)b.pulse=t+.42;return}
 a.got=true;total++;lastPick=t;goal=a;sound('pop');burst(P.x,.18,P.z,[0xf282b0,0xffbad4,0xf16691],14)
 const [x,y]=project(V(P.x,.38,P.z))
 fly.push({x,y,at:t,n:total})
 if(total===1){modeTo('celebrate');firstHit=t;stopKeys();P.speed=0;showLine('')}
 if(total===10){modeTo('return');sound('pop')}
}
function talk(){
 if(paused||P.j>=0||!canWalk()||!detour)return
 if(detour==='nest'){say(lines.pass,()=>modeTo('repair'));return}
 if(detour==='bloom')say(['I’m waiting to cross.','Watch that gum, dear. It sticks to everything.'],null,'bloom')
 if(detour==='mountain')say(['I like the view from up here.','Your friend’s nest is just past the crosswalk.'],null,'mountain')
 if(detour==='tree')say(['That’s your window up there!'],null)
}
const nextVoice=()=>{if(voice.classList.contains('hint'))return;advance()}
voice.onclick=nextVoice;$('talk').onclick=talk
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return
 const k=e.code
 if(!/^(Space|Key[EWASDPM]|ArrowLeft|ArrowRight|ArrowUp|ArrowDown|ShiftLeft|ShiftRight|Enter|Escape)$/.test(k))return
 if(paused){if(k==='Escape'||k==='KeyP'||k==='KeyM'){resume();e.preventDefault()}return}
 e.preventDefault();unlock();if(e.repeat)return
 if(mode==='title'){start('wire');return}
 if(k==='KeyP'||k==='Escape'){pause('controls');return}
 if(dialog){if(['Space','KeyE','Enter'].includes(k))advance();return}
 if(k==='KeyM'&&!$('map').hidden){pause('map');return}
 if(mode==='wire'){if(['KeyA','ArrowLeft','KeyD','ArrowRight','Space'].includes(k))beat(k==='Space'?(-kickSide):['KeyA','ArrowLeft'].includes(k)?-1:1);return}
 if(!canWalk())return
 keys.add(k);if(k==='Space')jump();if(k==='KeyE'||k==='Enter')talk()
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',stopKeys)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopKeys()})
document.addEventListener('pointerdown',unlock,true)
iris.onpointerdown=e=>{e.preventDefault();start('wire')}
canvas.tabIndex=-1
canvas.onpointerdown=e=>{
 if(paused)return
 if(dialog){advance();return}
 if(stageWire()){beat(e.clientX<innerWidth*.5?-1:1);return}
 canvas.setPointerCapture(e.pointerId);drag.id=e.pointerId;drag.x=e.clientX;drag.start=pan
}
canvas.onpointermove=e=>{if(drag.id===e.pointerId){pan=clamp(drag.start+(drag.x-e.clientX)*.005,-1.2,1.2);heldCamera=t}}
canvas.onlostpointercapture=()=>drag.id=-1
canvas.onwheel=e=>{if(!paused&&canWalk())zoomAmt=clamp(zoomAmt+e.deltaY*.001,.77,1.3)}
$('jump').onpointerdown=e=>{e.preventDefault();jump()}
const stick=$('pad')
function stickMotion(e){
 const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2,l=hypot(x,z),s=max(r.width*.32,l)
 pad.x=l>4?x/s:0;pad.z=l>4?z/s:0
 $('nub').style.transform='translate('+pad.x*r.width*.28+'px,'+pad.z*r.width*.28+'px) scale(1.24)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stickMotion(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))stickMotion(e)}
stick.onlostpointercapture=()=>{pad.x=pad.z=0;$('nub').style.transform=''}
const running=()=>ease((P.speed-2.55)/2.22)
function step(dt){
 prev=age;age+=dt;t+=dt
 const crossed=x=>age>=x&&prev<x
 if(mode==='title'){
  titleFrame(age*2.24)
  if(iris.hidden)modeTo('wire')
 }
 if(mode==='arrival'){
  if(Math.floor(age*7)!==Math.floor(prev*7))sound('flap')
  if(age>=1.28){modeTo('promise');say(lines.wire,()=>modeTo('peck'))}
 }else if(mode==='peck'){
  for(const k of [.152,.552,.952])if(crossed(k)){sound('tap');burst(0,5.2,0,[gold,paper],3)}
  if(crossed(2.22))sound('button')
  if(age>=4.57){sound('slice');burst(0,5.2,0,[gold,0xfdb12e,paper],17);modeTo('drop')}
 }else if(mode==='drop'){
  if(crossed(.77)){sound('land');burst(0,.01,0,[paper,0xd0c09c],8)}
  if(age>1.34){modeTo('lesson');showLine(lines.walk[0],true)}
 }else if(mode==='celebrate'&&age>.74&&!dialog){
  say(lines.hunt,()=>modeTo('hunt'))
 }else if(mode==='repair'){
  if(Math.floor(age*4)!==Math.floor(prev*4)&&age<3.03){sound('tap');burst(26.8,1.48,-1.72,[paper,paper,0xf689aa],9)}
  if(age>3.4&&!dialog){modeTo('happy');say(lines.follow,()=>modeTo('follow'))}
 }
 if(canWalk()){
  const key=(a,b)=>+(keys.has(a)||keys.has(b))
  let dx=key('ArrowRight','KeyD')-key('ArrowLeft','KeyA')+pad.x,dz=key('ArrowDown','KeyS')-key('ArrowUp','KeyW')+pad.z
  if(mode==='lesson'&&dx>=0&&dz<-.35&&abs(dx)<.2){dx=-dz;dz=0}
  const l=hypot(dx,dz),run=key('ShiftLeft','ShiftRight')||hypot(pad.x,pad.z)>.94
  const speed=mode==='stomp'?0:(run?4.77:2.55)*min(l,1)
  P.speed=mix(P.speed,speed,1-exp(-dt*(l>0?18:28)))
  if(mode==='stomp'){
   const settle=1-exp(-dt*18)
   P.x=mix(P.x,gums[0].x,settle);P.z=mix(P.z,0,settle)
   P.face+=Math.atan2(-sin(P.face),cos(P.face))*settle
   P.speed*=exp(-dt*24)
  }else if(l>.08){
   const face=Math.atan2(-dz,dx),a=face-P.face
   P.face+=Math.atan2(sin(a),cos(a))*(1-exp(-dt*22))
   const v=dt*P.speed/l,orig=P.x,oldZ=P.z
   P.x=clamp(P.x+v*dx,-2.5,33.2)
   P.z=clamp(P.z+v*dz,-1.46,2.29)
   if(mode==='lesson'){
    P.x=clamp(P.x,0,gums[0].x)
    P.z=clamp(P.z,-.78,.78)
    if(P.x>=2.04)P.z*=.7
    if(near(gums[0])<.39){modeTo('stomp');showLine(lines.jump[0],true);stopKeys()}
   }
   for(const [x,z,r] of [[6.8,-1.88,.9],[12.6,-1.99,.86],[8,-2.7,.53],[31,-1.74,1.39],[26.8,-1.76,.64]]){
    let a=P.x-x,b=P.z-z,h=hypot(a,b)
    if(h<r){P.x=x+a*r/h;P.z=z+b*r/h}
   }
   const dist=hypot(P.x-orig,P.z-oldZ)
   if(dist<.0001)P.speed=0
   const old=P.walk;P.walk+=dist/((mix(HighTops.travel[1],HighTops.travel[2],running()))*unit)
   if(P.j<0&&Math.floor(P.walk*2)!==Math.floor(old*2))sound('thud')
   if(t-heldCamera>.25&&drag.id<0)pan*=exp(-dt*3)
  }
  if(P.j>=0){
   const j=P.j;P.j+=dt/.79
   if(j<.735&&P.j>=.735)land()
   if(P.j>=1)P.j=-1
  }
  if(mode==='return'&&P.j<0&&near({x:26.8,z:-1.1})<1.83&&age>.5){
   modeTo('handoff');say(lines.pass,()=>modeTo('repair'))
  }
  if(mode==='follow'&&P.j<0&&P.x>29.25&&age>.82){
   modeTo('tree');say(lines.tree,()=>{modeTo('roam');pause('end')})
  }
 }else if(P.j>=0)P.j=P.j+dt/.79>=1?-1:P.j+dt/.79
 if(t-lastPick>.47&&shown<total){shown=total;task.animate([{scale:'1'},{scale:'1.15'},{scale:'1'}],{duration:370})}
 for(const m of motes)if(m.visible){const s=m.userData;m.position.addScaledVector(s.vel,dt);s.vel.y-=8*dt;s.ttl-=dt;m.visible=s.ttl>0}
}
function doFeet(){
 const onWire=stageWire(),dropping=mode==='drop',tim=dropping?clamp(age/.77):1
 const a=onWire?1:dropping?1-ease((tim-.12)/.84):0
 const elapsed=t-kickAt,kick=sin(elapsed*12)*exp(-elapsed*2.62)
 const j=P.j<0?-1:P.j,stretch=clamp((j-.27)/.465),air=4*stretch*(1-stretch)
 const run=running(),walk=ease(P.speed/1.26),charge=j>=0
 const fallY=dropping?4.15*(1-tim*tim):0
 shoes.position.set(P.x,fallY,P.z)
 shoes.rotation.y=P.face
 wireTie.visible=onWire
 for(const {side,m,attr,anchor,strap,sh} of pair){
  const q=HighTops.pose(0,t/2.4,side)
  // Keep this version’s open, splayed stance on the sidewalk.
  q.x=side*68;q.z=side*81;q.turn=side*.105
  const blendPose=(u,w)=>{for(const k of ['x','z','pitch','flex','turn','lift','squash','loop','tug'])q[k]=mix(q[k],u[k],w)}
  if(walk>.001){
   if(run<1)blendPose(HighTops.pose(1,P.walk,side),walk)
   if(run>0)blendPose(HighTops.pose(2,P.walk,side),walk*run)
  }
  if(charge){
   const u=HighTops.pose(3,j,side)
   u.x+=side*6;u.z-=side*4;u.turn+=side*.073;u.lift+=158*air
   blendPose(u,ease(j/.20)*(1-ease((j-.79)/.21)))
  }
  if(dropping)q.squash+=.21*ease((age-.72)/.075)*(1-ease((age-.79)/.19))
  q.x*=1-a;q.z*=1-a;q.pitch*=1-a;q.turn*=1-a
  q.tug+=a*12*kick*side
  HighTops.transform(q,attr.array);attr.needsUpdate=true
  const sway=.06*sin(2.4*t+side*.41)+kick*(side===kickSide?.55:.16)*kickSide
  m.rotation.set(0,a*((side>0?PI:0)+side*.24),a*(-.95+.078*sin(t*2+side)+side*sway),'YXZ')
  m.position.set(0,0,0)
  if(a>0){
   const cord=V(.205*side+.50*sway,4.56+side*.033+.12*abs(sway),side*.045)
   const at=V().fromBufferAttribute(attr,anchor).multiplyScalar(unit).applyQuaternion(m.quaternion)
   m.position.copy(cord).sub(at)
   if(dropping){m.position.y-=4.15;m.position.multiplyScalar(a)}
   if(onWire)between(strap,V(.018*side,5.2,0),cord)
  }
  strap.visible=onWire
  sh.visible=!onWire&&fallY<2
  sh.position.set(P.x+unit*((q.x+20)*cos(P.face)+q.z*sin(P.face)),.014,P.z+unit*(q.z*cos(P.face)-(q.x+20)*sin(P.face)))
  sh.rotation.y=P.face;sh.userData.shade.opacity=.38/(1+1.2*(q.lift*unit+fallY))
 }
}
blade.position.x=-42
const pouch=gran.body.getObjectByName('Groceries')
function doCast(){
 const gliding=mode==='drop',a=age,peck=mode==='peck',hunt=mode==='hunt',close=mode==='tree'||mode==='roam'
 const flying=mode==='arrival'||gliding||hunt&&a<2.5||mode==='follow'&&a<1.22
 const talkBird=dialog&&speaker==='pigeon'
 bird.root.visible=!['title','wire'].includes(mode)
 const B=bird.root
 let x=3.74,y=0,z=-.94,f=-.76
 let tug=0,lift=0,strike=0
 if(stageWire()){
  const u=mode==='arrival'?ease(age/1.26):1
  x=-.975-3.14*(1-u);y=lineAt(x)+.018+1.21*(1-u)+.17*sin(PI*u);z=.1*(1-u);f=1.14
  if(peck){
   const ph=(a%.4)/.4
   tug=a<1.2?ease(ph/.38)*ease((1-ph)/.45):0
   lift=ease((a-1.852)/.45);strike=ease((a-4.28)/.245)
   x+=.375*ease(a/.15)-.036*lift;y=lineAt(x)+.018;f=mix(1.14,PI/2,ease(a/.15))+.11*lift
  }
 }else if(gliding){const u=ease(a/1.27);x=mix(-.636,3.74,u);y=5.22*(1-u)+.2*sin(u*PI);z=-.94*u;f=mix(PI/2+.11,-.76,u)}
 else if(['hunt','return','handoff','repair','happy','follow','tree','roam'].includes(mode)){
  const u=hunt?ease(a/2.5):1,v=close?1:mode==='follow'?ease(a/1.2):0
  x=mix(3.74,26.8,u)+2.61*v;y=1.46*u+1.6*sin(u*PI)+1.2*sin(v*PI)-1.46*v
  z=mix(-.94,-1.76,u)+.84*v
  f=hunt&&a<2.1?1.3:mode==='follow'&&a<1?1.3:clamp(Math.atan2(P.x-x,max(.35,P.z-z)),-1.1,1.1)
  if(mode==='repair'){tug=abs(sin(a*PI*4))*.51;y+=.085*abs(sin(a*PI*4))}
 }
 B.position.set(x,y,z);B.rotation.y=f
 const nod=talkBird?sin(13*t)*.062:0,flap=flying?1.6+.8*sin(t*37):mode==='promise'&&card===0?.38+.39*sin(13*t):.05
 cowl.rotation.x=1.31*tug+.11*strike+(flying?.42:0)
 cowl.position.y=30+1.2*sin(t*4)
 neck.rotation.y=(1-tug)*.08*sin(3*t)+(talkBird?.16*sin(7*t):0)
 neck.rotation.x=nod+.047*sin(4*t)+.08*tug
 crest.rotation.z=.15+.05*sin(4*t)-.26*tug+.08*sin(a*20)*flap
 eyes.forEach((e,i)=>e.scale.y=eyeY[i]*(t%3.55<.103?.12:1))
 plumage.forEach((w,i)=>{
  const s=i?1:-1,reach=i?0:lift
  w.rotation.z=s*(.145+flap+reach*.23+(talkBird&&card===2?.51:0))
  w.position.z=-10+reach*32;w.position.x=s*(52+reach*5)
  w.rotation.x=1.03+.05*cos(3*t)-reach*(2.29-.49*strike)
 })
 blade.visible=peck&&lift>.01
 blade.rotation.x=-1.38+lift*.52+strike*1.63
 blade.rotation.y=.28
 blade.position.set(-43,42+lift*26-strike*19,13+lift*38+strike*16)
 blade.scale.setScalar(.46+lift*.82)
 for(const obj of [bird,mt,gran]){
  const pos=obj.root.position
  obj.shade.position.set(pos.x,.014,pos.z);obj.shade.visible=obj.root.visible&&pos.y<.97
 }
 mt.root.rotation.y=clamp(Math.atan2(P.x-6.8,2),-.89,.9)
 gran.root.rotation.y=clamp(Math.atan2(P.x-12.6,2),-.85,.85)
 ridge.scale.y=1+.009*sin(t*3.4)
 clouds.forEach((c,i)=>{c.position.y=(i?200:216)+sin(t*1.7+3*i)*3.2;c.position.x=(i?37:-36)+3*cos(t+i*2)})
 head.rotation.z=.05*sin(t*1.75);head.rotation.x=.09*sin(t*(dialog&&speaker==='bloom'?11:2))
 pouch.rotation.z=-.04+.026*sin(t*2.8)
 for(let i=0;i<patches.length;i++)patches[i].visible=mode==='repair'?age>.53*i:['happy','follow','tree','roam'].includes(mode)
}
function camUpdate(dt,snap){
 const wire=stageWire(),h=innerHeight,ratio=innerWidth/h
 const stretch=clamp(1.4/ratio,1,1.5)
 let aim=V(P.x+1.25,.91,P.z*.64-.33),eye=V(),dist=6.9*stretch*zoomAmt
 const theta=.24+pan
 eye.set(aim.x+sin(theta)*dist,2.86*zoomAmt,aim.z+cos(theta)*dist)
 if(mode==='lesson'||mode==='stomp'||mode==='celebrate'){
  aim.set(1.94,.7,-.11);eye.set(2.4,1.9,4.35*stretch)
 }
 if(dialog&&speaker!=='pigeon'){
  const x=speaker==='mountain'?6.8:12.6
  aim.set(x-.43,.56,-1.1);eye.set(x+.15,1.41,4.95*stretch)
 }
 if(['repair','handoff','happy'].includes(mode)){
  aim.set(26.8,1.51,-1.75);eye.set(27.7,2.08,2.9*stretch)
 }
 if(mode==='follow'||mode==='tree'){
  aim.set(mode==='tree'?30.6:29.8,2,-1.35);eye.set(29.15,2.5,7.3*stretch)
 }
 if(wire||mode==='drop'){
  const ready=['peck','promise','arrival','drop'].includes(mode)
  let panIn=ready?(mode==='arrival'?ease(age/.88):1):0
  const w=V(-.42*panIn,4.97-.139*panIn,0)
  const e=V(.57-.64*panIn,5.33+.1*panIn,3.75*stretch+1.46*panIn)
  if(mode==='drop'){
   const v=ease(age/1.15),y=4.48*(1-clamp((age/.83)**2))
   aim.set(mix(w.x,1.94,v),y+.67-.30*(1-v),-.11*v);eye.set(mix(e.x,2.4,v),y+.91+.99*v,mix(e.z,4.35*stretch,v))
  }else{aim.copy(w);eye.copy(e)}
 }
 const f=snap?1:1-exp(-dt*(mode==='drop'?24:7))
 point.lerp(aim,f);view.lerp(eye,f);camera.position.copy(view);camera.lookAt(point);camera.updateMatrixWorld()
}
function updateUI(){
 $('cover').hidden=mode==='title'
 $('pad').hidden=$('jump').hidden=!canWalk()
 setTask()
 const route=mode==='hunt'||mode==='return'||mode==='roam'
 detour=null
 if(canWalk()&&P.j<0&&route){
  if(near(mt.root.position)<2.89)detour='mountain'
  if(near(gran.root.position)<2.89)detour='bloom'
  if(mode==='return'&&near(nest.position)<3)detour='nest'
  if(mode==='roam'&&near(bird.root.position)<2.65)detour='tree'
 }
 const b=$('talk');b.hidden=!detour
 if(detour){
  const target=detour==='mountain'?mt:detour==='bloom'?gran:bird
  const [x,y]=project(target.root.position.clone().add(V(0,target===bird?1.11:2.05,0)))
  b.style.left=clamp(x,113,innerWidth-113)+'px';b.style.top=max(133,y)+'px'
  const line=detour==='nest'?'Give gum':detour==='mountain'?'Mountain Guy':detour==='bloom'?'Mrs. Bloom':'Pigeon'
  if(b.textContent!==line)b.textContent=line
 }
 for(const a of gums){
  const d=near(a),lesson=(mode==='lesson'||mode==='stomp')&&a===gums[0]
  a.g.visible=!a.got&&(lesson||mode==='hunt'&&d<13.8)
  if(!a.g.visible)continue
  a.halo.visible=lesson||d<.68||a.pulse>t
  a.halo.scale.setScalar(.94+.09*sin(t*5));a.art.scale.setScalar(1+(a.pulse>t?.21*sin(t*20):0))
 }
 const u=(t-lastPick)/.33
 strand.visible=u<1
 if(strand.visible)between(strand,V(goal.x,.02,goal.z),V(P.x+.04,.16+.43*sin(PI*u),P.z))
}
function effects(){
 const c=$('effects'),g=c.getContext('2d')
 if(c.width!==innerWidth||c.height!==innerHeight){c.width=innerWidth;c.height=innerHeight}
 g.clearRect(0,0,c.width,c.height)
 if(mode==='peck'&&age>2.17&&age<4.27||mode==='promise'&&card===0){
  const [x,y]=project(bird.root.position.clone().add(V(0,1.04,0)))
  g.save();g.translate(x,y);g.lineJoin=g.lineCap='round';g.strokeStyle='#332820';g.fillStyle='#ffd044'
  for(let i=-1;i<=1;i++){
   g.save();g.rotate(i*.64);const v=clamp(c.height/770,.52,1.5)*(i===0?1:.69)*(1+.08*sin(t*12));g.scale(v,v)
   g.beginPath();g.moveTo(-3,-9);g.lineTo(-6,-34);g.lineTo(6,-34);g.lineTo(3,-9);g.closePath();g.lineWidth=3;g.fill();g.stroke();g.restore()
  }
  g.restore()
 }
 fly=fly.filter(o=>t-o.at<.55)
 for(const o of fly){
  const u=clamp((t-o.at)/.5),s=ease((u-.38)/.62),x=mix(o.x,innerWidth*.5,s),y=mix(o.y-95*ease(u/.31),64,s)
  g.fillStyle='#ff90b6';g.strokeStyle='#793950';g.lineWidth=2
  g.beginPath();g.ellipse(x,y,13,11,t*7,0,TAU);g.fill();g.stroke()
 }
}
let previous
function frame(ms){
 const dt=previous?clamp((ms-previous)/1000,0,.06):0;previous=ms
 if(!paused&&!document.hidden){
  step(dt);doCast();doFeet();camUpdate(dt,false);street.tick(t);updateUI();draw();effects()
 }
 requestAnimationFrame(frame)
}
start('title')
requestAnimationFrame(frame)
