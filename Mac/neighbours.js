// Neighbour stories share normal player physics, painted shoes and editable conversations.
globalThis.LEND=(()=>{
 const id='custom.villager',shop=P2.pizza,ghost=people.find(p=>p.ch===5)
 const mix=(a,b,t)=>a+(b-a)*t
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
 const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
 function clear(x,z){
  for(const r of [0,.35,.7,1,1.4,1.8])for(let i=0;i<12;i++){
   const a=i*TAU/12,u=x+r*Math.cos(a),v=z+r*Math.sin(a)
   if(!blocked(u,v,.23)&&!isRoad(u,v))return [u,v]
  }
  return [x,z]
 }
 const walk=SW_OFF_S,pl=AVE[0]+SW_OFF_A,cx=CEM_CX,cz=CEM_Z
 const street=(f,i)=>[mix(AVE[i],AVE[i+1],f),SZ[2]-walk]
 const list=[
  ['pizza','Sal','Dressed for the job','7th Ave · Deliver two hot pies',pl,shop.z,7,Math.PI],
  ['hoops','Jo','Nothing but net','Park court · Make two jump shots',BBX1-6,.84,4,-Math.PI/2],
  ['mail','Bea','Special delivery','1st St · Get past the dogs',...street(.21,1),5,-Math.PI/2],
  ['kid','Kit','Before the lights','Montgomery Pl · Race home',AVE[0]+24,SZ[1]+walk,0,-Math.PI/2],
  ['dance','Dee','Sidewalk shuffle','Park · Land six beats',PARK_X0+6,SZ[1],6,0],
  ['ghost','Ghost','Forget-me-nots','Green-Wood · Keep a promise',cx+2.85,cz-1.15,0,Math.PI]
 ].map(([key,name,title,hint,x,z,pay,yaw])=>{
   const home=clear(x,z),rig=shoeWearer(name)
   const start=key==='hoops'?[home[0],0]:clear(home[0]+.84*Math.cos(yaw),home[1]-.84*Math.sin(yaw))
   return {key,name,title,hint,home,start,rig,pay,yaw,done:MH.load('lend.'+key,false),paint:-1}
 })
 const [sal]=list
 // Derive treehouse rewards from saved first completions, including existing saves.
 const helpedCount=()=>list.filter(a=>a.done).length
 const gifts={1:'Braided rug',3:'Potted sprout',5:'String lights'}
 function refreshHome(){
  const room=INTERIOR.rooms.treehouse
  if(room)roomArt.decorations(room,helpedCount())
 }
 const lines={
  pizza:['Wrong block, pal!','These pies are getting cold.','I’ll take it from here!'],
  hoops:['Back to the court!','We’re here to practice!','I’m heading back!'],
  mail:['We missed our route!','My bag’s getting heavy.','I’ll finish on foot.'],
  kid:['My house is that way!','Dad’s gonna worry.','I’ll run home myself!'],
  dance:['I can’t hear the beat!','That’s my song!','I’m going back to dance.'],
  ghost:['We lost the path.','I know the way now.','I’ll go on alone.']
 }
 let departing=null,leaving=null
 let actor=null,phase='',age=0,clock=0,requested=null,round=null,base,origin,face,goal,mark,feedback=0
 // Chapter wearers use the same join, ankle projection, gait and camera.
 function borrow(a){
  if(actor)return false
  requested=a;start();return true
 }
 const active=()=>!!actor
 const outside=()=>P2.coinsOn&&INTRO.stage==='done'&&['hire','roam','hired'].includes(P2.stage)&&!INTERIOR.busy&&!INTERIOR.on
 const firstShift=()=>!sal.done&&['roam','hire'].includes(P2.stage)
 const shoesAvailable=()=>!MISSIONS.active&&!P2.running&&!P2.deliveryOn()&&!WARDROBE.ride&&!WARDROBE.sheet&&
  !BLOOM?.active()&&state==='play'&&talk===null&&INTRO.ui.box.style.display!=='block'
 const ready=()=>(outside()||season.inTryout()&&!INTERIOR.busy)&&shoesAvailable()
 const el=(tag,cls,text,parent=document.body)=>{
   const b=document.createElement(tag);b.className=cls;b.textContent=text;parent.appendChild(b);return b
 }
 el('style','',`
 .lending #mHud{box-sizing:border-box;width:min(354px,78vw);text-align:center;border-radius:18px;box-shadow:0 4px #241e1c;font:700 14px ui-rounded,system-ui;top:var(--ui-top);background:#fff8e8;color:#241e1c}
 .lending #mHud b{font-weight:900}.lendMeter{margin:6px 0 3px;height:11px;background:#403633;border-radius:12px;position:relative}
 .lendMeter i,.lendMeter em{position:absolute;top:0;left:0;height:100%;border-radius:12px;background:#f7bb47}
 .lendMeter em{background:#8cdbc1}.lendMeter i.dot{width:15px;height:15px;top:-4px;transform:translateX(-50%);border:2px solid #241e1c}
 @media(max-width:720px){
  .lending :is(#mapBox:not(.big),#coinCount){visibility:hidden!important}
  .lending #mHud{width:min(354px,calc(var(--ui-width) - 2 * (var(--watch-width) * 1.1 + 10px)));font-size:12px;padding:6px 68px 6px 8px}
  .lending .previewDock{left:auto!important;right:var(--ui-side);top:var(--ui-top);bottom:auto!important;transform:none!important;gap:4px!important}
  .lending .previewDock #gameToolsButton{display:none}
  .lending .previewDock :is(.previewExit,#tasksBtn){width:38px;height:38px;padding:0!important}
  html body.lending .previewDock .previewExit{font-size:0!important;overflow:hidden}
  .lending .previewExit::before{content:'←';font:700 18px system-ui}
 }
 @media(max-height:360px){
  .lending:has(#gustrap:not([hidden])) #mHud b{display:none}
 }
 `)
 let remark='',mood='calm'
 let nearby=null,bar,band,caption=''
 function say(txt,tone='joy'){feedback=1.48;remark=txt;mood=tone}
 function hush(){feedback=0;runHUD.hush()}
 const jo=list.find(a=>a.key==='hoops')
 let test=null
 /*JO_SEASON*/
 function startTest(){
  if(INTERIOR.busy||P2.running||MISSIONS.active||P2.deliveryOn()||P2.stage==='test'||
     BLOOM.active()||talk!==null||state!=='play'||WARDROBE.ride||WARDROBE.sheet){
   MH.toast('Finish your current activity and return to the shoes first.');return
  }
  test={pos:[P.x,P.z],yaw:P.yaw,lookYaw,lookPitch,intro:INTRO.stage!=='done',state:MISSIONS.byId[id].state}
  if(test.intro)INTRO.pauseForTest()
  if(INTERIOR.on){test.inside=true;leaveRoom();return}
  requested=jo;missionStart(id)
 }
 function tasks(panel){
  season.update()
  el('h3','','Jo · Tests',panel)
  const testRow=el('div','row bloomTest','',panel)
  el('span','','Basketball practice',testRow)
  for(const end of [false,true]){
   const b=el('button',end?'go end':'go',end?'End':'Start',testRow)
   b.setAttribute('aria-label',b.textContent+' basketball practice')
   b.disabled=end?actor!==jo:!!test||!!MISSIONS.active||P2.running
   b.onclick=()=>{panel.style.display='none';if(end)missionStop();else startTest()}
  }
  if(test)return
  if(!outside()&&!actor)return
  const count=helpedCount()
  el('h3','','In your shoes  ·  '+count+' / '+list.length,panel)
  const next=Object.keys(gifts).find(n=>n>count)
  const goal=el('div','row','',panel)
  el('span','',next?'Treehouse  ·  '+gifts[next]+' after helping '+next+(next==='1'?' neighbor':' neighbors'):'All treehouse gifts earned',goal)
  for(const a of list){
   if(actor&&actor!==a)continue
   const row=el('div','row','',panel),s=el('span','',a.name+'  ·  '+a.title,row)
   el('small','',a.hint,s)
   const b=el('button',actor?'go stopTask':'go',actor?'Stop':a===jo&&season.pending()?'Meet':a.done?'✓ Replay':'Meet',row)
   b.onclick=()=>{panel.style.display='none';if(actor)missionStop();else meet(a)}
  }
 }
 function meet(a){
  if(INTERIOR.on&&(!season.inTryout()||a!==jo)){MH.toast('Step outside first.');return}
  if(!ready()){MH.toast('Finish your current activity and step outside first.');return}
  if(a===jo&&season.atArena()&&!INTERIOR.on){season.visit();return}
  requested=a;missionStart(id)
 }
 function callout(){
  const a=nearby
  if(!a||!ready()||!a.rig.body.visible||!P.grounded)return null
  return {key:'lend.'+a.key,obj:a.rig.body,off:1.52,onSelect:()=>{
   if(nearby===a&&MH.near(...a.home,2.36))meet(a)
  }}
 }
 function place([x,z],yaw){
  Object.assign(P,{x,z,yaw,y:playerGround(x,z)+BALL_R,vy:0,jumping:false,grounded:true})
 }
 function brake(){inp.F=inp.B=inp.L=inp.R=inp.J=false;lookYaw=lookPitch=tiltKey=0}
 function stage(s){phase=s;age=0}
 function start(){
  dropBall()
  season.update();departing=null;actor=requested;requested=null
  if(!actor){missionStop();return}
  P2.running=true;nearby=null;missionHud(null);brake()
  document.body.classList.add('lending')
  base=actor.home;face=actor.yaw;origin=actor.start
  place(origin,face);stage('ask')
  if(actor.key==='hoops'){
   round=borrowBall();if(!season.start())stage('demo');return
  }
  if(actor.key==='gus'){
   if(GUM_BUSTERS.onShiftTest){begin();return}
   INTRO.ui.play(GUM_BUSTERS.resume?'gusResume':'gusAsk',()=>stage('hop'),{},null,()=>missionStop())
   return
  }
  if(actor.key==='king'){
   INTRO.ui.play(BLOCK_STORY.hasCrowbar?'kingReturn':'kingAsk',()=>{BLOCK_STORY.accept();stage('hop')},{},null,()=>missionStop())
   return
  }
  INTRO.ui.play(actor.key+'Ask',()=>stage('hop'))
 }
 function dispose(m){
  if(!m)return
  MH.remove(m);m.geometry.dispose();m.material.map?.dispose();m.material.dispose()
 }
 function clean(){
  season.clear();shotMeter.hidden=true
  if(round?.warning)runHUD.show(false)
  dispose(mark);mark=null;goal=null;MISSIONS.target=null
  for(const m of round?.props||[])dispose(m)
  if(round?.ball){if(round.ball.parent===INTERIOR.scene)scene.add(round.ball);delete round.ball.userData.practice;round.ball.position.copy(round.old);round.ball.quaternion.copy(round.rotation)}
  round=null
 }
 function stop(){
  if(!actor)return
  if(phase==='ask'||phase==='thanks'||phase==='inspection')INTRO.ui.hush()
  leaving=null;clean();brake();P2.running=false
  actor.rig.body.visible=false
  actor=null;stage('');document.body.classList.remove('lending');hush()
  if(test){
   const saved=test;test=null;departing=null
   MISSIONS.byId[id].state=saved.state
   place(saved.pos,saved.yaw);lookYaw=saved.lookYaw;lookPitch=saved.lookPitch
   if(saved.intro)INTRO.onBegin()
  }
 }
 function reset(){
  departing=null
  if(actor)missionStop()
  for(const a of list){a.done=false;MH.save('lend.'+a.key,false)}
  season.reset();refreshHome()
  MH.save('done.'+id,false);list[5].hidden=false;requestWalker(ghost,true);dispose(bouquet);bouquet=null
 }
 function complete(){
  if(test){missionStop();return}
  const a=actor,first=!a.done,pay=first?a.pay:0
  if(a===jo)season.advance()
  if(pay)P2.addCoins(pay)
  a.done=true;MH.save('lend.'+a.key,true)
  const gift=first&&gifts[helpedCount()]
  if(gift)refreshHome()
  missionDone(id,a.name+(pay?'  +$'+pay:'  ✓')+'  ·  '+(gift?gift+' delivered to your treehouse':a.title))
 }
 missionRegister({id,group:'Customization',title:'In your shoes',start,stop,watchSteps(add){
  if(!actor||phase!=='play'||!round)return
  const steps={
   pizza:['Turn at 1st','Deliver the first pie','Deliver the second pie'],
   mail:['Drop off parcel 1','Drop off parcel 2','Drop off parcel 3'],
   ghost:['Pick flower 1','Pick flower 2','Pick flower 3','Leave flowers at the stone']
  }[actor.key]
  const n=round.n||0
  const next=round.dropped?'Pick up the parcel':steps?.[n]||caption||actor.hint
  add(actor.title,next,steps?.slice(0,n)||[],'Help '+actor.name)
 }})
 function finish(){
  brake();stage('out');missionHud(null);hush()
  face=P.yaw;origin=[P.x,P.z]
  if(actor.key==='skater'){
   // Step toward the fence. The generic road avoidance can snap him back onto the shoes.
   face=actor.yaw
   base=[P.x,Math.min(actor.home[1],P.z+1.15)]
   if(base[1]-P.z<.8)base=[P.x,P.z-.95]
  }else base=clear(P.x-.88*Math.cos(face),P.z+.88*Math.sin(face))
  clean()
 }
 function target(pt){
  dispose(mark);goal=pt;MISSIONS.target=pt;mark=pt?MH.marker(...pt):null
 }
 function hud(text,f){
  if(text!==caption){MH.hud(text);caption=text}
  const n=clamp(f,0,1)*100+'%'
  if(bar.className==='dot')bar.style.left=n
  else bar.style.width=n
 }
 function meter(center,width){
  band.style.left=(center-width)*100+'%';band.style.width=width*200+'%'
 }
 function card(fn,w,h,x,z){
  const m=MH.card(fn,w,h,x,z,{px:220});round.props.push(m);return m
 }
 function sticker(kind){
  return (g,w,h)=>{
   g.scale(w/100,h/100);g.lineCap=g.lineJoin='round';g.strokeStyle='#261e19';g.lineWidth=5
   const path=(d,color)=>{const p=new Path2D(d);if(color){g.fillStyle=color;g.fill(p)}g.stroke(p)}
   const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.stroke()}
   if(kind==='dog'){
    path('M22 68Q0 68 8 20Q21 19 24 49Q45 35 67 48L83 74L78 94H67L62 76L36 78L29 94H16Z','#b7784b')
    path('M55 46L59 12L73 21L89 9L94 45Q79 65 55 46Z','#fff9ec')
    dot(67,32,2,'#261e19');dot(85,32,2,'#261e19');dot(76,42,4,'#261e19')
    path('M54 53L84 60',null);dot(69,62,7,'#f4bd4b')
   }else if(kind==='flower'){
    path('M50 96V38M50 86L25 66Q46 62 50 86L78 56Q85 80 50 86','#86a070')
    for(let i=0;i<5;i++)dot(50+21*Math.sin(i*TAU/5),39+21*Math.cos(i*TAU/5),15,'#98c5e6')
    dot(50,39,11,'#ffcb4a')
   }else if(kind==='lamp'){
    path('M47 99V29H53V99Z','#394844');dot(50,21,18,'#ffdf72')
   }else if(kind==='radio'){
    path('M24 42V19H76V42M5 42H95V94H5Z','#52827d')
    for(const x of [26,74]){dot(x,68,16,'#fff8e8');dot(x,68,6,'#261e19')}
   }else if(kind==='box'){
    path('M12 94V30L50 10L88 30V94Z','#d7a570');path('M12 30H88M43 32V63H56V32','#fff8e8')
   }
  }
 }
 const memorial=clear(cx+10,cz+18)
 let bouquet=null
 function begin(){
  stage('play');brake()
  const {key,name,title}=actor
  missionHud(name+'  ·  '+title,' ');caption=''
  const track=el('div','lendMeter','',mHud)
  band=el('em','','',track);bar=el('i',key==='dance'?'dot':'','',track)
  const practice=round
  const r=round={n:0,t:0,props:[],load:0,tries:0,lock:0}
  const [x,z]=origin
  if(key==='skater'){SKATE_LESSONS.begin();return}
  if(key==='gus'){GUM_BUSTERS.begin();return}
  if(key==='king'){
   BLOCK_STORY.march();say('First cover’s inside the gate!','joy');return
  }
  if(key==='pizza'){
   r.load=2
   const corner=SZ[2]-walk
   r.route=[clear(pl,corner),clear(pl+20,corner),clear(pl+37,corner)]
   r.limit=55;r.left=r.limit
   say('Two pies. No shortcuts!','guide')
  }else if(key==='mail'){
   r.load=3;r.route=[8,17,27].map(d=>clear(x+d,z))
   r.dogs=[12,22].map(d=>card(sticker('dog'),.77,.54,...clear(x+d,z)))
   r.route.forEach(pt=>card(sticker('box'),.38,.38,...pt))
  }else if(key==='kid'){
   r.route=[9,20,32,43].map(d=>clear(x+d,z));r.limit=40;r.left=r.limit
   r.lamps=r.route.map(([u,v])=>card(sticker('lamp'),.77,2.45,u,v-.72))
   for(const m of r.lamps)m.material.color.setHex(0x766754)
  }else if(key==='ghost'){
   window.openGreenWood?.()
   r.route=[clear(cx,cz+6),clear(cx,cz+12),clear(cx,cz+18),memorial]
   r.flowers=r.route.slice(0,3).map(pt=>card(sticker('flower'),.64,.64,...pt))
  }else if(key==='dance'){
   meter(.5,.13);card(sticker('radio'),.76,.67,x+.97,z-.35)
   say('Jump on green!','guide')
  }else{
   Object.assign(r,practice,{odds:1,fill:0})
   track.hidden=true
   band.hidden=true
  }
  target(r.route?.[0]||null)
  if(key==='hoops')season.beginGame(r)
 }
 // The rim centre matches tubing's 19-unit offset in ink3d and the board setback.
 const hoopHeight=3.05*BBM, rimInset=1.095*BBM+28*hoopHeight/119
 const jumpSpeed=()=>actor?.key==='hoops'&&phase==='play'?JUMP_V*1.14:JUMP_V
 function rimAt(x,half=false){
  if(half)return new THREE.Vector3(BBX1-rimInset,parkY(BBX1-BB_POLE_A,halfCourtZ)+hoopHeight,halfCourtZ)
  if(round?.court)return new THREE.Vector3().copy(round.court.rim)
  const hx=x>=BBC.cx?BBX1-rimInset:BBX0+rimInset
  return new THREE.Vector3(hx,parkY(hx>BBC.cx?BBX1-BB_POLE_A:BBX0+BB_POLE_A,0)+hoopHeight,0)
 }
 // Eight rising dots and a smiling release target, anchored beside the shooter.
 const shotMeter=el('canvas','','')
 shotMeter.width=240;shotMeter.height=678;shotMeter.hidden=true
 shotMeter.id='shotMeter';shotMeter.setAttribute('aria-label','Release Jump when the smiley is full and three lines appear')
 shotMeter.style.cssText='position:fixed;pointer-events:none;z-index:22;transform:translate(-100%,-50%)'
 const shotAnchor=new THREE.Vector3()
 // Fill height in circles, from the smallest dot through the smile.
 const shotDots=[[52,195,4],[43,183,5],[35,169,6],[28,153,7],[23,135,8],[20,115,9],[20,93,10],[23,68,12],[40,31,25]]
 const smileIndex=shotDots.length-1
 // Lock the pace at takeoff. Distance affects timing alone, including in Jo's season.
 function shotRise(base,distance){
  const far=clamp((distance-2)/(8.705-2),0,1)
  return mix(base,Math.max(.32,base*.8),far)
 }
 function shotPower(elapsed,rise){
  // One rise and fall per jump. Hold the peak long enough to release on a rendered frame.
  return clamp(Math.min(elapsed,2*rise+.09-elapsed)/rise,0,1)
 }
 function shotFill(power){
  // Leave a readable all-yellow step between the last dot and the first green frame.
  const fill=power<=.5?smileIndex*power/.5:smileIndex+Math.max(0,(power-.66)/.34)
  return Math.round(fill*1e6)/1e6
 }
 const dotOdds=[1,2,4,5,10,20,35,55,75]
 function shotOdds(fill){
  if(fill<=smileIndex)return dotOdds[Math.floor(fill)]
  if(fill<smileIndex+.5)return 90
  return fill<smileIndex+1?95:100
 }
 const shotGreen='#53df83'
 function perfectAccent(g,age){
  // The ink pops outward while the target itself stays still.
  const t=clamp(age/.075,0,1),pop=1-(1-t)**3
  g.save();g.translate(40,31);g.scale(.88+.12*pop,.88+.12*pop)
  g.lineCap='round';g.beginPath()
  g.moveTo(-19,-29);g.lineTo(-26,-37)
  g.moveTo(-1,-33);g.lineTo(0,-46)
  g.moveTo(18,-29);g.lineTo(26,-38)
  g.strokeStyle=shotGreen;g.lineWidth=5;g.stroke()
  g.restore()
 }
 function drawShot(r){
  const show=(r.charging||r.shot?.time<.18)&&!locksInput()&&!r.warning
  shotMeter.hidden=!show
  if(!show)return
  cam.updateMatrixWorld()
  shotAnchor.set(P.x,P.y+.76,P.z).project(cam)
  const w=Math.min(innerHeight*.36,innerWidth*.4,288)/3,h=w*shotMeter.height/shotMeter.width
  const x=(shotAnchor.x+1)*innerWidth/2,y=(1-shotAnchor.y)*innerHeight/2
  const gap=Math.min(innerHeight*.141,innerWidth*.19)
  const edge=x-gap<w+6?x+gap+w:x-gap
  Object.assign(shotMeter.style,{height:h+'px',width:w+'px',left:clamp(edge,w+5,innerWidth-5)+'px',top:clamp(y,h*.55,innerHeight-h*.55)+'px'})
  const g=shotMeter.getContext('2d')
  g.setTransform(3,0,0,3,0,0);g.clearRect(0,0,80,shotMeter.height/3)
  g.translate(0,20)
  const color=r.fill>smileIndex?shotGreen:'#ffce38'
  if(r.fill===smileIndex+1&&r.rise)perfectAccent(g,r.elapsed-r.rise+(r.shot?.time||0))
  for(const [i,[cx,cy,d]] of shotDots.entries()){
   const face=i===smileIndex,fill=clamp(r.fill-i,0,1)
   const top=cy+d-2*d*fill
   g.save();g.beginPath();g.arc(cx,cy,d,0,TAU);g.clip()
   g.fillStyle='rgba(0,0,0,.52)';g.fillRect(cx-d,cy-d,2*d,2*d)
   g.fillStyle=color;g.fillRect(cx-d,top,2*d,2*d*fill)
   if(face){
    // Cut the expression out of both the empty target and its fill.
    g.globalCompositeOperation='destination-out'
    g.strokeStyle='#000';g.lineCap='round';g.lineWidth=4
    for(const a of [-7,7]){g.beginPath();g.moveTo(cx+a,cy-8);g.lineTo(cx+a,cy-5);g.stroke()}
    const corner=cy+7-3*fill,chin=cy+7+9*fill
    g.beginPath();g.moveTo(cx-12,corner)
    g.bezierCurveTo(cx-8,chin,cx+8,chin,cx+12,corner);g.stroke()
   }
   g.restore()
  }
 }
 function borrowBall(){
  const ball=jo.start[1]===halfCourtZ?window.halfCourtBall:window.labBasketball
  if(season.inTryout())INTERIOR.scene.add(ball)
  ball.userData.practice=true
  return {ball,old:ball.position.clone(),rotation:ball.quaternion.clone(),lift:0}
 }
 function airball(r,dt){
  const [x,z]=base,y=surfaceY(x,z),p=r.ball.position
  r.lift=smooth((age-.28)/.34)*(1-smooth((age-.78)/.39))
  const t=(age-.62)/.87,radius=r.ball.userData.radius
  // Keep the demo ball next to Jo's palm in the sideline camera.
  const side=.58-.15*r.lift
  if(t<0)p.set(x+.933*side,y+.48+r.lift*.59+.265*Math.sin(Math.PI*clamp((age-.26)/.69,0,1)),z+.359*side)
  else{
   const rim=rimAt(x),u=Math.min(t,1),short=rim.x-1.15
   if(t<=1){
    p.set(mix(x+.401,short,u),y+radius+(1.334-radius)*(1-u)+4.65*u*(1-u),mix(z+.154,0,u))
   }else{
    // The first bounce travels back to the exact resting grip before the cut.
    const b=clamp((age-1.49)/.53,0,1)
    p.set(mix(short,x,b),y+mix(radius,.5,b)+2.1*b*(1-b),mix(0,z+.65,b))
   }
   r.ball.rotation.z-=6*dt
  }
  if(age>2.02){stage('ask');INTRO.ui.play('hoopsAsk',()=>stage('hop'))}
 }
 // Free play borrows the same meter and flight as Jo, never her mission state.
 let free=null
 // Fresh Playtest starts with no job or coins. Loose balls also work during the open gum hunt.
 const canDribble=()=>!actor&&!INTERIOR.on&&!INTERIOR.busy&&!INTRO.hold&&
  (INTRO.stage==='done'||INTRO.stage==='gum')&&['none','hire','roam','hired'].includes(P2.stage)&&
  !WARDROBE.ballBalance?.ball&&shoesAvailable()
 const ballPaused=()=>mapBox.classList.contains('big')||tasksPanel.style.display==='block'
 const pickupReach=3.5
 const courtGap=b=>Math.hypot(P.x-clamp(P.x,b.x0,b.x1),P.z-clamp(P.z,b.z0,b.z1))
 const string=laceStrip(laceMaterial(true),25,scene)
 const grip=new THREE.Vector3(),eyeRay=new THREE.Vector3(),toBall=new THREE.Vector3()
 function dropBall(bounce=false){
  if(!free)return
  const {loose:o,ball}=free,p=ball.position
  o.x=clamp(p.x,o.b.x0,o.b.x1);o.z=clamp(p.z,o.b.z0,o.b.z1)
  o.y=Math.max(0,p.y-surfaceY(o.x,o.z)-o.r-.01)
  o.vx=bounce?(p.x>BBC.cx?-1.8:1.8):0;o.vz=0;o.vy=bounce?2.65:0
  delete ball.userData.dribbling
  string.m.visible=false;shotMeter.hidden=true;free=null
 }
 MH.onTap(ray=>{
  if(!canDribble()||!P.grounded||ballPaused())return false
  for(const o of globalThis.KICK_BALLS){
   const ball=o.m,p=ball.position
   if(!o.bounce||ball.userData.practice||!ball.visible||Math.hypot(P.x-p.x,P.z-p.z)>pickupReach)continue
   if(ray.ray.distanceToPoint(p)>o.r+.075)continue
   if(free){
    if(free.ball!==ball||free.shot||free.charging)return false
    dropBall();return true
   }
   free={loose:o,ball,start:p.clone(),courtside:courtGap(o.b)>0,t:0,n:0,fill:0,odds:1,lift:0}
   ball.userData.dribbling=true
   MH.toast('Hold Jump and release on the smile to shoot.')
   return true
  }
  return false
 })
 function laceDribble(r){
  const p=r.ball.position,yaw=P.yaw+lookYaw,radius=r.loose.r
  const phase=(r.t/.53)%1,bounce=4*phase*(1-phase),lift=r.lift
  const side=.43-.16*lift,forward=.18+.22*lift
  const x=P.x+side*Math.cos(yaw)-forward*Math.sin(yaw)
  const z=P.z-side*Math.sin(yaw)-forward*Math.cos(yaw)
  const floor=surfaceY(x,z)+radius+.01
  p.set(x,mix(floor+.37*bounce,P.y+.65,lift),z)
  const gather=smooth(r.t/.22)
  p.lerp(r.start,1-gather);p.y+=.55*gather*(1-gather)
  r.ball.rotation.z=-r.t*3
  // The tip cups the ball at its apex, then lifts clear on the downstroke.
  const pts=string.pts,root=laceAnchor(SHOES[0],pts[0])
  // Cup the upper, near side so the tip stays visible as the ball rises.
  toBall.subVectors(p,cam.position)
  grip.copy(p)
  const near=(radius+.009)*.52/Math.max(.01,Math.hypot(toBall.x,toBall.z))
  grip.x-=toBall.x*near;grip.z-=toBall.z*near
  grip.y+=(radius+.009)*.854+.23*(1-bounce)*(1-lift)
  const reach=smooth(r.t/.1)
  grip.lerp(root,1-reach)
  for(let i=1;i<pts.length;i++){
   const u=i/(pts.length-1)
   pts[i].lerpVectors(root,grip,u)
   pts[i].y+=reach*(.21+.11*lift)*4*u*(1-u)
   // Slide covered points along their viewing rays onto the front of the
   // sphere. Keep depth testing for the shoe, scenery and other objects.
   const distance=eyeRay.subVectors(pts[i],cam.position).length()
   if(distance<.001)continue
   eyeRay.multiplyScalar(1/distance)
   const center=eyeRay.dot(toBall)
   const chord=(radius+.018)**2-(toBall.lengthSq()-center*center)
   if(chord>0&&center>0){
    const front=center-Math.sqrt(chord)
    if(distance>front)pts[i].addScaledVector(eyeRay,front-distance)
   }
  }
  string.draw(.009)
 }
 function freeFrame(dt){
  const r=free
  if(!r)return
  if(!canDribble()){dropBall();return}
  if(!r.shot){
   // A sideline pickup gets room to enter. Once inside, walking off drops the ball as usual.
   const gap=courtGap(r.loose.b)
   if(gap===0)r.courtside=false
   else if(!r.courtside||gap>pickupReach){dropBall();return}
  }
  if(ballPaused()){shotMeter.hidden=true;return}
  r.t+=dt
  hoops(r,dt)
  if(free){
   if(r.shot)string.m.visible=false
   drawShot(r)
  }
 }
 MH.onStep(freeFrame)
 function handleBall(r){
  if(r.loose)return laceDribble(r)
  const yaw=P.yaw+lookYaw,lift=r.lift
  // Follow the shooting hand through the gather, with the ball above the palm.
  const dribble=Math.abs(Math.sin(r.t*6)),wrist=joWrist(lift,dribble)
  const radius=r.ball.userData.radius
  const side=wrist.x*.00465+(radius+.022)*Math.cos(.14+lift*.89)
  const hand=(actor===jo?wearerLift():.105)-wrist.y*.00465
  const height=mix(radius,hand+(radius+.022)*Math.sin(-.14+lift*1.17),mix(dribble,1,lift))
  r.ball.position.set(P.x+Math.cos(yaw)*side,P.y+height,P.z-Math.sin(yaw)*side)
 }
 function release(r){
  const from=r.ball.position.clone(),end=rimAt(P.x,r.loose&&r.ball===window.halfCourtBall)
  const good=Math.random()<r.odds/100
  if(!good)end.z+=Math.random()<.5?-.93:.93
  r.shot={from,end,good,time:0,duration:.72+Math.min(.62,from.distanceTo(end)*.035)}
  r.charging=false;r.pendingRelease=false
 }
 function flight(r,dt){
  const s=r.shot,p=r.ball.position
  s.time+=dt
  const t=s.time/s.duration
  // Descend through the opening at t = 1.
  const arc=Math.max(2.45,s.end.y-s.from.y+1.7)
  // Ease into a vertical drop so the larger ball clears the front iron.
  const u=Math.min(t,1)
  p.lerpVectors(s.from,s.end,u*(2-u))
  p.y=mix(s.from.y,s.end.y,t)+arc*t*(1-t)
  r.ball.rotation.z-=dt*9
  if(t>=1&&!s.scored){
   s.scored=true
   if(s.good)r.n++
   if(r.loose){if(s.good)MH.toast('Swish!')}
   else if(!r.court)say(s.good?(r.n===2?'Two!':'Swish! One more!'):'So close!',s.good?'joy':'guide')
  }
  const floor=playerGround(p.x,p.z)+r.ball.userData.radius
  if(p.y>floor)return
  p.y=floor
  if(r.loose){dropBall(true);return}
  if(r.court){
   season.resolve(r,s.good);r.wind=0;r.lift=0
   if(r.turn==='cpu'){r.shot=null;return}
  }else if(r.n===2){r.final=true;return}
  r.rebound={from:p.clone(),time:0}
  r.shot=null
 }
 function hoops(r,dt){
  if(r.court&&season.frame(r,dt))return
  if(r.final){if(P.grounded)finish();return}
  if(r.shot){
   r.lift=1-smooth((r.shot.time-.12)/.32)
   flight(r,dt)
  }else{
   // Start charging on takeoff even when the ball is still on its way back.
   if(r.tap&&!P.grounded){
    const rim=rimAt(P.x,r.loose&&r.ball===window.halfCourtBall)
    r.rise=shotRise(r.chargeTime||.45,Math.hypot(P.x-rim.x,P.z-rim.z))
    r.charging=true;r.pendingRelease=false;r.odds=1;r.fill=r.elapsed=0;if(!r.loose)hush()
   }
   if(r.charging&&P.grounded){
    r.charging=false;r.pendingRelease=false;r.odds=1;if(!r.loose)say('Let go before we land!','guide')
   }
   if(r.charging){
    // Freeze exactly the last displayed odds on release, including very short taps.
    if(jumpSources.size&&!r.tap&&!r.pendingRelease){
     r.elapsed+=dt
     // The charge rises and falls once during a jump.
     const power=shotPower(r.elapsed,r.rise)
     r.fill=shotFill(power)
     r.odds=shotOdds(r.fill)
    }
    r.lift=smooth(r.elapsed/.24)
   }else r.lift=0
   handleBall(r)
   if(r.rebound){
    const b=r.rebound,u=Math.min(1,(b.time+=dt)/.55)
    r.ball.position.lerp(b.from,1-u);r.ball.position.y+=3*u*(1-u)
    if(u===1)r.rebound=null
   }
   if(r.charging&&(!jumpSources.size||r.pendingRelease)){
    if(r.rebound)r.pendingRelease=true
    else release(r)
   }
  }
  if(r.loose)return
  const hint=r.shot?(r.shot.scored?(r.shot.good?'Swish!':'Miss'):'Shot away'):r.pendingRelease?'Shot queued':r.charging?'Release to shoot':r.rebound?'Rebound':'Hold Jump'
  if(!r.charging&&!r.shot&&!r.rebound)r.odds=1
  if(r.court){season.status(r,hint);return}
  const text=r.n+' / 2   ·   '+hint
  if(text!==caption){MH.hud(text);caption=text}
 }
 function dance(r){
  const period=r.n<3?1.2:1,beat=r.t/period
  const f=beat%1
  hud(r.n+' / 6  ·  Jump on green  ·  $'+r.n,f)
  if(!r.tap)return
  if(Math.abs(f-.5)<.13&&r.last!==Math.floor(beat)){
   r.last=Math.floor(beat);r.n++
   if(r.n===6){r.final=true;return}
   say(['','Nice!','On the money!','Double time!','Keep it going!','Last one!'][r.n])
  }else say(f<.5?'A little early!':'Catch the next one!','guide')
 }
 function route(r,dt){
  const k=actor.key,n=r.n
  if(k==='pizza'||k==='kid'){
   r.left-=dt
   if(k==='kid'){
    for(const [i,m] of r.lamps.entries())m.material.color.setHex(r.left/r.limit<=(3-i)/4?0xffffff:0x766754)
   }
   if(r.left<=0){
    if(!r.retry){r.retry=.98;say(k==='pizza'?'Cold pie! Fresh batch coming.':'Lights on! One more try.','frustrated')}
    for(const m of r.lamps||[])m.material.color.setHex(0xffffff)
    if((r.retry-=dt)>0)return
    r.retry=0;r.tries++;r.left=r.limit+Math.min(20,r.tries*5)
    r.n=0;if(k==='pizza')r.load=2;target(r.route[0]);return
   }
   const label=k==='pizza'?['Turn at 1st','First pie','Second pie'][n]:'Home before dark  ·  '+n+' / 4'
   hud(label+'  ·  '+Math.ceil(r.left)+'s',r.left/r.limit)
  }else if(k==='mail'){
   hud(n+' / 3  ·  Jump over the dogs',n/3)
   for(const [i,dog] of r.dogs.entries()){
    dog.position.z=origin[1]+Math.sin(r.t*3+i)*.81
    dog.position.y=surfaceY(dog.position.x,dog.position.z)+Math.abs(Math.sin(r.t*9))*.07
    if(MH.near(dog.position.x,dog.position.z,.52)&&P.y<dog.position.y+.29&&r.t>r.lock){
     r.lock=r.t+2
     if(!r.dropped&&n>0){
      r.dropped=card(sticker('box'),.4,.4,dog.position.x-1.2,origin[1])
      target([r.dropped.position.x,r.dropped.position.z]);say('Oops! Grab that parcel!','frustrated')
     }
    }
   }
  }else hud(n<3?n+' / 3  ·  Find the blue flowers':'Leave them at the stone',n/4)
  if(!MH.near(...goal,k==='ghost'?.91:1.3)||!P.grounded)return
  if(r.dropped){r.dropped.visible=false;r.dropped=null;target(r.route[n]);say('Got it!');return}
  if(k==='mail'){r.props[2+n].visible=false;r.load--;say('Signed and sealed!')}
  if(k==='pizza'){
   if(n)r.load--
   say(n?'Still hot!':'Left on 1st!')
  }
  if(k==='ghost'&&n<3){r.flowers[n].visible=false;r.load++;say(['We grew these as kids.','She always picked blue.','Just across the path.'][n],'calm')}
  if(k==='kid')say(['Faster!','Halfway!','I see the stoop!'][n]||'Home!')
  if(++r.n===r.route.length){finish();return}
  target(r.route[r.n])
 }
 // Keep the ordinary player movement pipeline. Missions only observe Jump.
 function locksInput(){return !!actor&&(round?.turn==='cpu'||phase!=='play'||tasksPanel.style.display==='block'||mapBox.classList.contains('big'))}
 function hold(){
  if(free&&!free.shot){
   if(free.charging&&!P.grounded&&!jumpSources.size)release(free)
   free.tap=inp.J&&P.grounded
  }
  if(!actor)return false
  if(locksInput()){brake();return true}
  // Read the displayed odds before the physics step can land this frame.
  if(round.charging&&!round.rebound&&!P.grounded&&!jumpSources.size)release(round)
  if(round.court&&round.shot)inp.J=false
  round.tap=inp.J&&P.grounded
  return false
 }
 function detour(r,dt){
  // Route activities use the current leg. The two performance areas are open.
  const [ax,az]=r.n&&r.route?r.route[r.n-1]:origin
  const [bx,bz]=goal||origin
  const dx=bx-ax,dz=bz-az
  const u=clamp(((P.x-ax)*dx+(P.z-az)*dz)/(dx*dx+dz*dz||1),0,1)
  const c=r.court
  const dest=c?{x:clamp(P.x,c.x0,c.x1),z:clamp(P.z,c.z-c.hw,c.z+c.hw)}:actor.key==='hoops'?{x:clamp(P.x,BBX0,BBX1),z:clamp(P.z,-BBC.hw,BBC.hw)}:{x:ax+dx*u,z:az+dz*u}
  const limit=actor.key==='hoops'?1:actor.key==='dance'?3:3.5
  if(MH.near(dest.x,dest.z,limit)){
   if(r.warning){r.warning=null;runHUD.show(false,false);MISSIONS.target=goal;say('That’s it!')}
   return false
  }
  if(!r.warning){r.warning={time:0,lines:lines[actor.key]};runHUD.show(true,false);hush()}
  MISSIONS.target=[dest.x,dest.z]
  if(shoeWarning(r.warning,dest,dt)){
   leaving=shoeLanding();base=[leaving.x,leaving.z]
   missionHud(null);clean();stage('out');return true
  }
  cam.updateMatrixWorld();runHUD.draw(-1,0,r.warning,dest,clock)
  return true
 }
 function stance(){
  if(phase==='play'||phase==='inspection')return 1
  const f=smooth((age-.4)/.37)
  return phase==='hop'?f:phase==='out'?1-f:0
 }
 function carryMail(g,x,y,n,step){
  g.save();g.translate(x-14,y+2);g.rotate(step*.04)
  g.lineJoin='round';g.strokeStyle='#241e1c'
  for(let i=0;i<n;i++){
   g.fillStyle='#d3a56e';g.lineWidth=3
   g.fillRect(-22,-22,45,22);g.strokeRect(-22,-22,45,22)
   g.fillStyle='#fff9ec';g.lineWidth=1.5
   g.fillRect(-4,-22,8,10);g.strokeRect(-4,-22,8,10)
   g.translate(0,-21)
  }
  g.restore()
 }

 // The yellow backpack stays on Kit through the race.
 function carryPack(g,m,x,y,scale,shift){
  g.save()
  g.translate((m.a*x+m.c*y+m.e-240)*scale,(m.b*x+m.d*y+m.f-395)*scale+shift+12)
  g.transform(m.a,m.b,m.c,m.d,0,0)
  g.lineJoin='round';g.strokeStyle='#241e1c';g.fillStyle='#efb640';g.lineWidth=3
  const bag=carryPack.bag??=new Path2D('M-24 -11V-51Q-17 -77 21 -59L26 -12Z')
  g.fill(bag);g.stroke(bag);g.stroke(carryPack.zip??=new Path2D('M-17 -34H18M-10 -30V-25'))
  g.restore()
 }
 function paint(a,live){
  const {body,shade,ctx,texture,ankles,beginInk}=a.rig
  const on=live&&phase==='hop',off=live&&phase==='out',play=live&&(phase==='play'||phase==='inspection')
  const t=clamp((age-.22)/.57,0,1),join=play?1:on?smooth(t):off?1-smooth(t):0
  const away=departing?.a===a
  const pt=live?base:away?[departing.x,departing.z]:a.home
  const landing=wearerTarget(join)
  const x=mix(pt[0],landing.x,join),z=mix(pt[1],landing.z,join)
  const demo=live&&phase==='demo'
  const jump=on||off?4*t*(1-t):demo?Math.sin(Math.PI*clamp((age-.26)/.69,0,1))*.5:0
  // Rat King's round belly otherwise covers the swinging shoe. Give
  // his short legs clearance without changing the planted pose or gait.
  const rise=a.key==='king'?.083*shoeWalk:0
  const y=mix(a.floorY??playerGround(...pt),P.y+wearerLift()+rise,join)+jump*.53
  const dx=cam.position.x-x,dz=cam.position.z-z,d=Math.max(.01,Math.hypot(dx,dz)),nx=dx/d,nz=dz/d
  // Preserve the foot pivot when moving behind the shoes. Only the art changes size.
  const depth=d+.50*join,projection=depth/d,scale=projection*(a.rig.bodyScale??1)
  body.position.set(x-nx*.50*join,cam.position.y+(y-cam.position.y)*projection,z-nz*.50*join)
  body.rotation.y=Math.atan2(nx,nz);body.scale.setScalar(scale);body.visible=residentInRange(body,d)
  if(!body.visible)return
  if(a.key==='skater'){
   const hold=a.holdBoard&&!away&&(!live||phase==='ask')
   if(hold&&!a.deck){
    const deck=a.deck=window.labRig.ollieBoard()
    deck.name='Ollie’s board'
    deck.scale.setScalar(.0081)
    deck.rotation.set(-Math.PI/2,0,Math.PI/2,'ZXY')
    deck.position.set(.41,.41,.06)
    body.add(deck)
   }
   if(a.deck)a.deck.visible=hold&&!!window.openingCast?.inGame()
  }
  if(on||off)body.scale.x*=1-.38*Math.exp(-Math.pow((t-(on?.67:.26))/.12,2))
  Object.assign(shade,{x,z,join,jump})
  if(!live&&clock-a.paint<.10)return
  a.paint=clock
  // Keep the 3D figure on the actual jump arc. Only the flat fallback
  // sits half a metre behind the shoes for drawing order.
  const anchor=join?(a.anchor??=new THREE.Vector3()).set(x,y,z):null
  // Turn the model in flight, then keep its hips aligned to travel even
  // when the camera looks sideways. Dee performs facing the audience.
  const turn=play?1:on?smooth((t-.18)/.58):off?smooth((.78-t)/.58):0
  const heading=join&&a.key!=='dance'?P.yaw+mix(wrap(body.rotation.y-P.yaw),Math.PI,turn):null
  const feet=join>.96?ankles(nx,nz,depth).map(([u,v])=>[u/scale,v/scale]):null
  beginInk(depth)
  // The mission keeps all input, landing, heading and timing decisions.
  if(['kid','mail','dance'].includes(a.key)&&!demo&&!away){
   const dance=play&&a.key==='dance'
   const back=a.key!=='dance'&&(play||on&&t>.67||off&&t<.26)
   const act=a.speaking||live&&(phase==='ask'||phase==='thanks')?'Talk':
    dance?'Wave':play&&shoeWalk>.1?'Walk':'Idle'
   // Compensate for the existing x squash when turning into and out of the shoes.
   const collars=feet&&a.key!=='dance'&&(on||off)?feet.map(([x,y])=>[x*(scale/body.scale.x),y]):feet
   const wear={anchor,heading,join,feet:collars,parcels:play&&a.key==='mail'?round.load:0,transfer:on?t:off?1-t:null,
    step:dance?Math.sin(age*6):play?shoeWalk*Math.sin(shoePh*TAU):0,
    jump:play&&!P.grounded?1:jump}
   if(a.key==='kid'&&back)wear.pack=carryPack
   if(play&&a.key==='mail'&&round.load)wear.carry=(g,x,y)=>carryMail(g,x,y,round.load,wear.step)
   if(window.paintNeighborRig?.(a.key,ctx,back?4:0,act,clock,wear)){
    // Dee stays front-facing throughout the jump.
    if(a.key==='dance')body.scale.x=scale
    texture.needsUpdate=true
    return
   }
  }
  // The same Ghost waits here while his street walker is away. Keep the
  // hand-animated flowers, borrowed shoes and farewell with their scene.
  const dressed=['ghost','hoops','pizza','gus','king'].includes(a.key)||
   a.key==='skater'&&a.holdBoard
  const waiting=dressed&&!away&&!demo&&!(live&&a.key==='hoops')&&
   (!live||phase==='ask')&&!(a.key==='king'&&INTERIOR.on&&INTERIOR.roomKey==='royalCar')
  let gear
  if(waiting&&a.deck?.visible){
   const wrist=(a.wrist??=new THREE.Vector3()).set(.37,.79,.06)
   body.updateWorldMatrix(true,false)
   gear={wrist:body.localToWorld(wrist)}
  }
  if(waiting&&window.paintNeighborRig?.(a.key,ctx,0,live||a.speaking?'Talk':'Idle',clock,gear)){
   texture.needsUpdate=true
   return
  }
  const dancing=play&&a.key==='dance'
  const back=demo||away||play&&!dancing||on&&t>.67||off&&t<.26
  const talk=a.speaking||live&&(phase==='ask'||phase==='thanks')&&(a.key!=='king'||INTRO.ui.box.querySelector('b').textContent==='Rat King')
  const mic=a.key==='king'&&INTERIOR.on&&INTERIOR.roomKey==='royalCar'
  const load=play?round.load:0,dribble=play?Math.abs(Math.sin(round.t*6)):1,raise=live&&round?round.lift:0
  const wear={anchor,heading,join,feet,mic,downbeat:mic?INTERIOR.room.downbeat:0,flowers:a.key==='ghost'?load:0,pizzas:a.key==='pizza'?load:0}
  const yaw=demo?Math.PI-.367:body.rotation.y+(back?Math.PI:0)
  if(a.key==='hoops'&&(play||demo||on||live&&phase==='ask')){
   wear.anchor=(a.anchor??=new THREE.Vector3()).set(x,y,z)
   const hand=joWrist(raise||0,dribble),right=body.rotation.y
   const wrist=wear.wrist=(a.wrist??=new THREE.Vector3())
   wrist.set(x+Math.cos(right)*hand.x*.00465,y-hand.y*.00465,z-Math.sin(right)*hand.x*.00465)
   if(demo&&age<.62){
    // At release the ball is above the hand, not beyond a straight arm.
    const up=round.lift*.92,radius=round.ball.userData.radius
    const reach=radius*Math.sqrt(1-up*up)
    wrist.copy(round.ball.position)
    wrist.x-=.933*reach;wrist.y-=radius*up;wrist.z-=.359*reach
   }else if(demo){
    // Keep the follow-through on the launch axis as the ball leaves.
    const reach=.35-.05*round.lift
    wrist.set(x+.933*reach,y+.50+.35*round.lift,z+.359*reach)
   }else if(!play){
    round.ball.position.copy(wrist)
    round.ball.position.x+=Math.cos(right)*round.ball.userData.radius
    round.ball.position.z-=Math.sin(right)*round.ball.userData.radius
   }
  }
  const act=talk?'Talk':away?'Walk':dancing?'Wave':play&&shoeWalk>.1?'Walk':'Idle'
  window.followCast3?.(body,a.key,act,clock,yaw,wear,undefined,back?4:0)
  neighbourInk(ctx,a.key,{time:clock,downbeat:INTERIOR.on&&INTERIOR.room?.downbeat||0,mic,stride:play?shoeWalk*Math.cos(shoePh*TAU):0,back,feet,
    step:away?Math.sin(clock*8):dancing?Math.sin(age*6):play?shoeWalk*Math.sin(shoePh*TAU):0,
    jump:play&&!P.grounded?1:jump,talk,
    weight:on||off?Math.sin(Math.PI*clamp(age/.22,0,1)):0,
    load,playing:demo||play,holdBoard:a.holdBoard,dribble,raise,done:a.done||phase==='thanks'&&live})
  texture.needsUpdate=true
 }
 const eye=new THREE.Vector3(),old=new THREE.Vector3(),q=new THREE.Quaternion()
 function camera(){
  if(actor?.key==='hoops'&&phase==='demo'){
   const [x,z]=base,y=surfaceY(x,z)
   cam.position.set(x-2,y+1.35,z+5.2)
   cam.lookAt(x+1.85,y+1.25,z)
   return
  }
  if(actor?.key==='hoops'&&phase==='play'){
   if(season.camera(round))return
   // Widen the view enough to keep the net and the top of the arc above Jo.
   const yaw=P.yaw+lookYaw,side=1.25,dist=3.55
   const ground=playerGround(P.x,P.z),y=ground+1.46+(P.y-ground)*.38
   cam.position.set(P.x+dist*Math.sin(yaw)+side*Math.cos(yaw),y,P.z+dist*Math.cos(yaw)-side*Math.sin(yaw))
   cam.lookAt(cam.position.x-Math.sin(yaw+.135)*Math.cos(lookPitch),y+Math.sin(lookPitch),cam.position.z-Math.cos(yaw+.135)*Math.cos(lookPitch))
   drawShot(round)
   return
  }
  if(actor?.key==='king'&&BLOCK_STORY.camera(phase,age))return
  if(!actor||phase==='play'||leaving)return
  const follow=phase==='play'?1:phase==='hop'?smooth((age-.47)/.85):phase==='out'?1-smooth(age/.83):0
  const x=mix((origin[0]+base[0])/2,P.x,follow),z=mix((origin[1]+base[1])/2,P.z,follow)
  const yaw=face+wrap(P.yaw-face)*follow,dx=Math.sin(yaw),dz=Math.cos(yaw)
  const d=Math.max(2.88,1.52/Math.max(.37,cam.aspect))+follow*(actor.key==='hoops'?1.65:1.05)
  const y=playerGround(x,z),amt=phase==='ask'?smooth(age/.42):1-follow
  old.copy(cam.position);q.copy(cam.quaternion)
  eye.set(x+dx*d,y+mix(1.25,2.1,follow),z+dz*d)
  cam.position.copy(eye);cam.lookAt(x-dx*follow*.64,y+.86+.21*Math.sin(Math.PI*follow),z-dz*follow*.64)
  cam.position.lerp(old,1-amt);cam.quaternion.slerp(q,1-amt)
 }
 // Dog Beach. Only the dogs by the pond own these drawings. Mission
 // stickers, the lost dog and the leashed dog keep their own art.
 const beachDogs=[]
 function makeBeachDogs(){
  for(const [kind,width] of [['retriever',1.21],['beagle',1.11],['corgi',1.02],['terrier',1.05]]){
   const swim=kind==='retriever'
   const dog=MH.card(()=>{},width,width*.8,dogPond.x,dogPond.z,{px:264})
   dog.name='Dog Beach · '+kind
   const mark=MH.decal((g,w,h)=>{
    if(swim){
     g.strokeStyle='#fff6d8';g.lineWidth=2.8;g.lineCap='round'
     for(const r of [.31,.46])for(const a of [.23,3.53]){
      g.beginPath();g.ellipse(w/2,h/2,w*r,h*r,0,a,a+2.42);g.stroke()
     }
    }else{
     g.fillStyle='#4d392d69';g.beginPath();g.ellipse(w/2,h/2,w*.46,h*.46,0,0,TAU);g.fill()
    }
   },swim?1.55:width*.78,swim?.81:.39,dogPond.x,dogPond.z)
   mark.name=dog.name+(swim?' wake':' shadow')
   beachDogs.push({kind,dog,mark,paint:-1,attention:0,face:1})
  }
 }
 function drawBeachDog(g,kind,t,stride,pace,attention){
  const swim=kind==='retriever',sniff=kind==='beagle',fox=kind==='corgi',spot=kind==='terrier'
  const {sin,cos,max}=Math,ink='#282119',cream='#fff7e6'
  const coat=swim?'#edb653':sniff?'#d48b4d':fox?'#e99949':cream
  const ear=swim?'#c57e36':sniff?'#8a482c':spot?'#393433':coat
  const line=(d,fill,width=3.7)=>{
   const p=new Path2D(d)
   if(fill){g.fillStyle=fill;g.fill(p)}
   if(width){g.lineWidth=width;g.stroke(p)}
  }
  const oval=(x,y,rx,ry,fill=ink,width=0)=>{
   g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fillStyle=fill;g.fill()
   if(width){g.lineWidth=width;g.stroke()}
  }
  g.save();g.clearRect(0,0,g.canvas.width,g.canvas.height)
  g.scale(g.canvas.width/160,g.canvas.height/128)
  g.lineCap=g.lineJoin='round';g.strokeStyle=ink
  const wag=sin(t*(fox?10:swim?4:6)),lift=spot?max(0,sin(stride))*pace:0
  const bow=fox?attention*(.52+.48*sin(t*4)):0
  const nose=sniff?(.48+.48*sin(t*2.4))*(1-attention):0
  const hip=(fox?90:spot?76:81)-lift*9-4*bow
  const chest=hip+17*bow+10*nose+1.6*sin(t*3)+pace*2*cos(stride)
  // Diagonal pairs in a trot, forepaws reaching together in the bound.
  function paw(x,y,front,far){
   const phase=stride+(far?.92:0)+(front?0:Math.PI)
   const swing=spot?phase:stride+(far!==front?Math.PI:0)
   const toe=x+sin(swing)*pace*(spot?16:7)+(front?20:-3)*bow
   const ground=119-(far?4:0)-max(0,cos(swing))*pace*8-lift*10
   const leg='M'+x+' '+y+' Q'+(toe+(front?-3:5))+' '+(ground-9)+' '+toe+' '+ground+' l5 0'
   line(leg,null,15);g.strokeStyle=far?'#d7c4a6':cream;line(leg,null,8);g.strokeStyle=ink
   if(!far)oval(x,y-4,6.2,4.4,front?cream:coat)
  }
  if(!swim){paw(57,hip+4,false,true);paw(102,chest+2,true,true)}
  // Tail motion pivots at the rump. Both tips stay attached at full wag.
  g.save();g.translate(46,hip);g.rotate(.26*wag+.12*attention)
  line(fox?'M2 9Q-30 9 -28 -22Q-15 -9 5 -9Z':'M0 8Q-27 3 -30 -24Q-29 -31 -23 -27Q-17 -11 4 -8Z',coat)
  if(!swim)line(fox?'M-25 -16Q-22 -7 -19 -6L-13 -9Q-19 -11 -25 -16':'M-27 -24Q-24 -16 -23 -15L-18 -16L-24 -26Z',cream,0)
  g.restore()
  g.save();g.translate(44,hip);g.rotate(Math.atan2(chest-hip,52))
  line('M-5 10C-13 -9 -1 -18 20 -16Q43 -14 49 -30L70 -17Q74 19 52 20C26 17 4 26 -5 10Z',coat)
  if(sniff)line('M3 -11Q13 -18 42 -17Q35 3 17 2Q1 0 3 -11',ink,0)
  if(spot){oval(10,-2,9,10,ear);oval(28,-7,4,4,ear)}
  if(!swim)line('M41 -13Q50 -2 48 16Q63 22 68 -8Z',cream,0)
  // Keep the collar on the neck when the beagle lowers its nose.
  line('M40 -20Q51 -9 71 -17L69 -7Q51 0 37 -12Z',swim?'#327e76':spot?'#529ab2':'#dc644d',3.2)
  oval(60,-5,4.8,5,'#ffd75d',2.7)
  g.restore()
  if(!swim){paw(47,hip+9,false,false);paw(92,chest+6,true,false)}
  g.save();g.translate(105,chest-30+26*nose-4*attention)
  g.rotate((sniff?.32*nose:0)+.075*sin(t*3)+.09*pace*sin(stride-.65)-.16*attention)
  if(spot)line('M3 -18Q12 -34 29 -24L20 -9Z',ear)
  else if(fox)line('M3 -18Q15 -39 23 -41Q29 -26 19 -8Z',ear)
  else oval(15,-9,11,17,ear,3.3)
  line('M-26 -6C-21 -34 12 -33 23 -11Q25 -6 33 -5C48 -4 39 16 22 18Q-24 26 -26 -6Z',coat)
  if(fox||sniff)line('M-16 4Q1 6 5 -17Q10 -4 20 0Q28 -2 36 -2Q43 8 25 15Q-5 22 -16 4Z',cream,0)
  if(spot)oval(-2,-6,10,11,ear)
  const blink=(t+(fox?1:spot?2:0))%4.4<.13
  oval(-1,-6,3,blink?1:4,spot?cream:ink);oval(17,-7,2.65,blink?1:3.7)
  oval(33,-3,6.5,4.8);oval(31,-4,1.6,1,cream)
  if(swim){
   line('M6 8Q13 16 24 8',null,2.7)
   oval(24,15,10.7,10.7,'#c3d855',3.2)
   line('M17 9Q25 11 23 24',null,1.6)
  }else if(sniff||bow>.57){
   line('M8 9Q15 14 23 8',null,2.5)
   oval(23,4,1,1);oval(27,6,1,1)
  }else{
   line('M4 7Q14 11 24 6Q14 23 4 7Z',ink,2)
   line('M10 11Q10 24 16 22Q21 22 18 10Z','#ed907c',2.3)
  }
  g.translate(-17,-17);g.rotate(.14*sin(stride-1)*pace+.07*wag)
  if(spot){
   line('M10 3Q-10 -16 -23 0L-13 16L-4 6',ear)
   line('M-5 7L-9 1',null,2.5)
  }else if(fox){
   line('M9 0Q-5 -22 -15 -20Q-21 -4 -9 13',ear)
   line('M-9 6L-13 -12Q-7 -10 2 1Z','#ecb598',0)
  }else line('M6 2Q-6 -6 -15 8C-38 47 -1 51 4 26Q8 15 6 2Z',ear)
  g.restore();g.restore()
 }
 function pondDogs(dt){
  const near=!INTERIOR.on&&Math.hypot(P.x-dogPond.x,P.z-dogPond.z)<48
  if(near&&!beachDogs.length)makeBeachDogs()
  for(const d of beachDogs){
   const {dog,mark,kind}=d
   dog.visible=mark.visible=near
   if(!near)continue
   // Keep the path between the benches completely open. Each dog moves
   // relative to the pond, with its own rhythm and length of stride.
   const swim=kind==='retriever',nose=kind==='beagle',run=kind==='terrier'
   const t=clock*(swim?.55:nose?.76:run?1.32:1)
   let x=dogPond.x,z=dogPond.z,dx=0,dz=0,pace=0,stride=0
   if(swim){
    x+=-1.5+2.2*Math.cos(t);z+=1.4*Math.sin(t)
    dx=-2.2*Math.sin(t);dz=1.4*Math.cos(t)
   }else if(nose){
    x+=-8.78+.46*Math.sin(t);z+=-2.24+.24*Math.cos(t)
    dx=.46*Math.cos(t);dz=-.24*Math.sin(t)
    pace=Math.hypot(dx,dz);stride=clock*10
   }else if(run){
    x+=-9.55+.49*Math.sin(t);z+=5.12+1.92*Math.cos(t)
    dx=.49*Math.cos(t);dz=-1.92*Math.sin(t)
    pace=Math.min(1,Math.hypot(dx,dz)*.7);stride=clock*16
   }else{x-=10.5;z+=1.74;dx=P.x-x;dz=P.z-z}
   const dist=Math.hypot(P.x-x,P.z-z)
   const alert=!swim&&!run?smooth((3-dist)/1.8):0
   d.attention=mix(d.attention,alert,1-Math.exp(-6*dt))
   if(nose){dx=mix(dx,P.x-x,d.attention);dz=mix(dz,P.z-z,d.attention)}
   const vx=cam.position.x-x,vz=cam.position.z-z
   const right=(dx*vz-dz*vx)/Math.max(.01,Math.hypot(vx,vz))
   if(Math.abs(right)>.16)d.face=Math.sign(right)
   dog.scale.x=d.face
   // The beach's outer strip sits above the surrounding park grass.
   const u=(x-dogPond.x)/8,v=(z-dogPond.z)/5.8,a=Math.atan2(v,u)
   const edge=dogPond.bank(a)*dogPond.radius(a)-Math.hypot(u,v)
   const shelf=smooth(1+edge/.065)
   const y=swim?dogPond.level-.22:surfaceY(x,z)+.034*shelf
   dog.position.set(x,y+(swim?.033*Math.cos(t*10):0),z)
   dog.rotation.y=Math.atan2(vx,vz)
   if(swim){
    mark.position.set(x,dogPond.level+.105,z)
    mark.scale.setScalar(1+.08*Math.sin(t*10))
   }else{
    // Follow the slope across the footprint and clear the raised sand
    // triangles as the terrier crosses the grass seam.
    mark.rotation.z=Math.atan((H(x+.36,z)-H(x-.36,z))/.72)
    mark.rotation.x=Math.atan((H(x,z-.18)-H(x,z+.18))/.36)
    mark.position.set(x,Math.max(y+.012,H(x,z)+.075+.037*shelf),z)
   }
   if(clock-d.paint<(dist<12?.066:.15))continue
   d.paint=clock
   drawBeachDog(dog.userData.canvas.getContext('2d'),kind,clock,stride,pace,d.attention)
   dog.material.map.needsUpdate=true
  }
 }
 function tick(dt){
  if(test?.inside&&!INTERIOR.busy&&!INTERIOR.on){
   test.inside=false;test.pos=[P.x,P.z];test.yaw=P.yaw
   requested=jo;missionStart(id)
  }
  clock+=dt;pondDogs(dt);season.update();season.visitFrame(dt)
  if(feedback>0&&(feedback-=dt)<=0)hush()
  if(departing){
   if(INTERIOR.on||(clock>departing.until&&!streetInView(departing.x,departing.z)))departing=null
   else walkAway(departing,dt)
  }
  const free=ready()
  let close=null
  for(const a of list){
   const live=actor===a
   // Sal can replay via Tasks. Leave the storefront to the delivery boss.
   if(a===sal&&a.done&&!live&&departing?.a!==a){a.rig.body.visible=false;continue}
   const visible=live||departing?.a===a||(a===jo&&season.atArena()?season.inside():outside())&&Math.hypot(cam.position.x-a.home[0],cam.position.z-a.home[1])<96
   if(a.key==='ghost'&&window.sixPreview){a.rig.body.visible=false;continue}
   if(a.key==='ghost'){
    if(visible&&!a.hidden){a.hidden=true;requestWalker(ghost,false)}
    if(!visible&&a.hidden){a.hidden=false;requestWalker(ghost,true)}
   }
   if(!visible){a.rig.body.visible=false;continue}
   if(!live&&departing?.a!==a&&free&&P.grounded&&MH.near(...a.home,2.36))close=a
   if(!live)paint(a,false)
  }
  nearby=close
  if(!bouquet&&list[5].done)bouquet=MH.card(sticker('flower'),.77,.77,...memorial)
  if(!actor||tasksPanel.style.display==='block'||mapBox.classList.contains('big'))return
  age+=dt
  if(phase==='demo')airball(round,dt)
  else if(actor.key==='hoops'&&(phase==='ask'||phase==='hop')){
   round.lift=0
   // The borrower pose keeps the ball on the palm through this transfer.
  }
  if(phase==='hop'&&age>1.34)begin()
  if(phase==='play'){
   const r=round
   if(actor.key==='skater'){r.t+=dt;if(SKATE_LESSONS.basics(dt,hud,say))finish();paint(actor,true);return}
   if(actor.key==='gus'){r.t+=dt;if(GUM_BUSTERS.shift(dt,r,hud,say))finish()}else if(actor.key==='king'){
    r.t+=dt
    if(BLOCK_STORY.lead(dt,hud,say)){
     stage('inspection');brake();hush();missionHud(null)
    }
   }else if(detour(r,dt)){
    r.tap=false
    // A shot already in flight keeps moving even if Jo steps off the court.
    if(r.ball&&phase==='play'){
     r.charging=false;r.pendingRelease=false
     hoops(r,dt)
    }
    paint(actor,true);return
   }
   if(actor.key!=='king'&&actor.key!=='gus'){
   r.t+=dt
   if(actor.key==='hoops')hoops(r,dt)
   else if(actor.key==='dance'){
    if(r.final){if(P.grounded)finish()}else dance(r)
   }else route(r,dt)
   r.tap=false
   }
  }else if(phase==='inspection'){
   if(BLOCK_STORY.inspect(age,dt))finish()
  }else if(phase==='out'&&age>1.05){
   if(leaving){
    departing={...leaving,a:actor,until:clock+9}
    missionStop();return
   }
   stage('thanks')
   if(actor.key==='skater')SKATE_LESSONS.basicsDone()
   else if(actor.key==='king')BLOCK_STORY.thanks()
   else if(actor.key==='gus')INTRO.ui.play('gusThanks',GUM_BUSTERS.finish)
   else if(actor===jo)season.done()
   else INTRO.ui.play(actor.key+'Thanks',complete)
  }
  if(actor)paint(actor,true)
  if(feedback>0&&phase==='play')runHUD.speak(remark,mood,Math.min(1,.78+(1.48-feedback)*3,feedback*7))
 }
 function map(){
  if(!outside())return
  if(goal){drawMapMark({x:goal[0],z:goal[1],icon:'objective',label:actor.name});return}
  if(actor)return
  for(const a of list)if(a===jo?season.pending():!a.done){
   const pt=season.mapHome(a)
   if(pt)drawMapMark({x:pt[0],z:pt[1],label:a.name,icon:'help',actor:pt===a.home?a.rig.body:null,height:1.52,near:2.36})
  }
 }
 MH.onStep(tick)
 return {dribbling:()=>!!free,teamPass:season.pass,callout,helpedCount,borrow,paintGuest:a=>paint(a,false),returnGuest:stop,active,hold,camera,stance,firstShift,reset,tasks,map,locksInput,jumpSpeed}
})()
