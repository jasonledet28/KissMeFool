// Cleaning track, chapter one. Each trap holds one third of the block.
;globalThis.GUM_BUSTERS=(()=>{
 const id='cleaning.gus',capacity=15,total=45
 const fresh=()=>({caught:[],loads:0,done:false})
 const native=typeof window.savedCleaning==='string'
 let data=fresh(),back=null,previous=null,playing=false,drive=0,beam=null,unloading=0
 try{
  const s=native?JSON.parse(window.savedCleaning||'null'):MH.load('cleaning.v1',null)
  if(s&&Number.isInteger(s.loads)&&s.loads>=0&&s.loads<=3&&Array.isArray(s.caught)&&
    new Set(s.caught).size===s.caught.length&&s.caught.every(i=>Number.isInteger(i)&&i>=0&&i<total)&&
    s.caught.length>=s.loads*capacity&&s.caught.length<=capacity*(s.loads+1)&&!!s.done===(s.loads===3))data=s
 }catch{}
 function save(){
  if(back)return
  if(native)window.webkit.messageHandlers.studio.postMessage({cleaning:JSON.stringify(data)})
  else MH.save('cleaning.v1',data)
 }
 const load=()=>data.caught.length-capacity*data.loads
 const active=()=>MISSIONS.active?.id===id
 const unlocked=()=>!!back||!!globalThis.beachStudio?.cleaned
 const x=AVE[0]+3.94,z=SZ[2]-17,home=[AVE[0]+SW_OFF_A,z],start=[home[0]+.14,z+1.05]
 const driver={key:'gus',name:'Gus',title:'Gum Busters',home,start,rig:shoeWearer('Gus',.84),yaw:.14,paint:-1}
 const dist=([a,b])=>Math.hypot(P.x-a,P.z-b)
 const van=new THREE.Group(),col={x:1e6,z,hx:.68,hz:1.24}
 van.visible=false;van.rotation.y=Math.PI/2;scene.add(van);movers.push(col)
 const shadow=new THREE.Mesh(carShadowGeo,carShadowMat)
 shadow.scale.set(1.62,1,2.76);shadow.visible=false;scene.add(shadow)
 const station=lots.find(l=>l.r2==='fdny')
 const garage=station?[station.x,station.z+station.d/2]:[x,-6.2]
 const ink=0x27393e,cream=0xfff5db,pink=0xf27699
 function box(parent,w,h,d,color,a,b,c){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color}))
  m.position.set(a,b,c);parent.add(m);return m
 }
 function sign(parent,a,b,c,w,h,flip,house=false){
  const canvas=document.createElement('canvas');canvas.width=720;canvas.height=house?124:390
  const g=canvas.getContext('2d');g.scale(1,canvas.height/390)
  g.fillStyle='#27393e';g.fillRect(0,0,720,390);g.fillStyle='#fff5db';g.fillRect(10,10,700,370)
  g.fillStyle='#26393f';g.textAlign='center';g.translate(360,195)
  if(house){g.scale(1,3.1);g.font='900 68px sans-serif';g.fillText('BUSTERS HOUSE',0,24,660)}
  else{
   g.rotate(-.065);g.font='900 175px sans-serif';g.fillText('GUM',-98,-16,430)
   g.font='900 134px sans-serif';g.fillText('BUSTERS',0,135,636)
   g.translate(215,-83);g.lineWidth=10;g.strokeStyle='#27393e';g.fillStyle='#ef839a'
   const goo=new Path2D('M-78 42 Q-114 20 -66 -6 Q-73 -100 -21 -67 Q33 -119 59 -32 Q125 4 68 39 Q23 89 -78 42Z')
   g.fill(goo);g.stroke(goo)
   g.beginPath();g.moveTo(-30,-26);g.lineTo(-30,-6);g.moveTo(22,-26);g.lineTo(22,-6);g.stroke()
   g.strokeStyle='#de5034';g.lineWidth=19;g.beginPath();g.arc(0,-7,89,0,TAU);g.stroke();g.beginPath();g.moveTo(-71,49);g.lineTo(67,-67);g.stroke()
  }
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas)}))
  m.position.set(a,b,c);if(flip)m.rotation.y=Math.PI;parent.add(m);return m
 }
 const plaque=station&&sign(scene,garage[0],H(...garage)+2.68,garage[1]+.11,3.9,.67,false,true)
 if(plaque)plaque.visible=false
 let model=null
 function attach(m){
  if(model||!m)return
  model=m;m.scale.setScalar(1/70);van.add(m)
  for(const s of [-1,1])sign(van,-.32,.91,s*.706,1.49,.81,s<0)
  box(van,1.5,.09,1.09,ink,-.14,1.44,0)
  for(const s of [-1,1])box(van,.19,.17,.25,s<0?0x60dedb:pink,.48,1.56,s*.36)
  for(let k=0;k<3;k++)box(van,.26,.23,.84,k===1?pink:cream,k*.28-.72,1.59,0)
 }
 // The return trip follows Seventh, rounds Montgomery and pulls up by the engine door.
 const turnRadius=3,arc=turnRadius*Math.PI/2,curb=-2.97
 const straight=z-curb-turnRadius,trip=straight+arc+Math.max(0,garage[0]-x-turnRadius)
 function bikeOffset(b){
  if(!van.visible||Math.abs(b.fixed-col.x)>.72)return 0
  const u=clamp((5.7-Math.abs(b.s-col.z))/3.2,0,1)
  return 1.14*u*u*(3-2*u)
 }
 function park(dt){
  const visible=unlocked()&&!INTERIOR.on
  shadow.visible=van.visible=visible
  if(plaque)plaque.visible=visible&&!station.editHidden
  if(!visible){col.x=1e6;return}
  if(data.done&&drive>0&&tasksPanel.style.display!=='block'){
   const wait=col.z>4&&col.z<5&&cars.some(c=>c.alongX&&!c.away&&Math.abs(c.col.z)<3&&Math.abs(c.col.x-x)<9)
   if(!wait){
    const d=Math.min(drive,dt*Math.min(5,1+drive))
    drive-=d
    for(const w of model?.children||[])if(w.userData.radius)w.rotation.z-=d*70/w.userData.radius
   }
  }
  const u=data.done?trip-drive:0,theta=clamp((u-straight)/turnRadius,0,Math.PI/2)
  const east=Math.sin(theta),north=Math.cos(theta)
  col.x=x+turnRadius*(1-north)+Math.max(0,u-straight-arc)
  col.z=z-Math.min(straight,u)-turnRadius*east
  col.hx=.68*north+1.24*east;col.hz=1.24*north+.68*east
  const slope=Math.atan((H(col.x+east,col.z-north)-H(col.x-east,col.z+north))/2)
  van.position.set(col.x,H(col.x,col.z),col.z);shadow.position.copy(van.position);shadow.position.y+=.038
  van.rotation.set(0,Math.PI/2-theta,slope,'YXZ')
  shadow.rotation.set(0,-theta,slope,'YXZ')
 }
 // Paint the gum once. Keep stable IDs across saves even when props are moved.
 const spots=[]
 function makeSpots(){
  if(spots.length)return
  for(let i=0;i<total;i++){
   const j=i%15,t=i<15?SZ[1]+5.2+j*(SZ[2]-SZ[1]-10.4)/14:home[0]+2+j*2.68
   const a=i<15?home[0]:t,b=i<15?t:i<30?SZ[2]-SW_OFF_S:SZ[1]+SW_OFF_S
   const offsets=[.39*Math.sin(8*i),0,.56,-.56,.78,-.78]
   const pt=offsets.flatMap(d=>[0,.64,-.64].map(k=>i<15?[a+d,b+k]:[a+k,b+d])).find(p=>!blocked(...p,.31))||[a,b]
   const m=MH.decal((g,w,h)=>{
    g.scale(w/100,h/100);g.lineJoin='round'
    const blob=new Path2D('M11 57Q-4 35 24 32Q35 0 56 18C88 0 78 40 93 48Q103 70 74 70Q61 102 43 78Q2 94 11 57Z')
    g.fillStyle=i%2?'#f980a9':'#ff92ac';g.fill(blob);g.strokeStyle='#522f41';g.lineWidth=5;g.stroke(blob)
    g.strokeStyle='#fff6df';g.lineCap='round';g.lineWidth=6;g.stroke(new Path2D('M26 45Q33 32 42 32M52 30l3 1'))
   },.56,.52,...pt,i*2.4,{lift:.037,px:200})
   m.visible=false;spots.push({i,pt,m})
  }
 }
 const nearest=()=>spots.filter(s=>s.m.visible).sort((a,b)=>dist(a.pt)-dist(b.pt))[0]
 const ring=MH.decal((g,w,h)=>{
  g.beginPath();g.arc(w/2,h/2,w*.437,0,TAU);g.strokeStyle='#60ffac';g.lineWidth=w*.068;g.stroke()
 },.85,.85,...home,0,{lift:.043})
 ring.visible=false
 const rays=[0x54f9e7,0xff679c,0xfff9c4].map(color=>{
  const m=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color}))
  m.visible=false;scene.add(m);return m
 })
 function zap(s,u){
  const from=driver.rig.body.localToWorld(new THREE.Vector3(.59,.54,0))
  const to=beam.origin.clone().lerp(from,u*u)
  s.m.scale.setScalar(1-u);s.m.position.y=to.y
  s.m.position.x=to.x;s.m.position.z=to.z
  rays.forEach((m,k)=>{
   const pts=Array.from({length:13},(_,i)=>{
    const t=i/12,v=from.clone().lerp(to,t),a=t*17+u*12+k*Math.PI,r=k===2?0:.07*Math.sin(Math.PI*t)
    v.x+=r*Math.sin(a);v.y+=r*Math.cos(a)+.18*Math.sin(t*Math.PI);return v
   })
   m.geometry.dispose();m.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,k===2?.019:.014,5,false);m.visible=true
  })
 }
 const trap=new THREE.Group();scene.add(trap);trap.visible=false
 box(trap,.43,.35,.36,ink,0,0,0);box(trap,.45,.18,.38,pink,0,0,0);box(trap,.48,.05,.41,0xffcb47,0,.18,0)
 const btn=document.createElement('button');btn.id='gustrap';btn.hidden=true
 btn.style.cssText='position:fixed;z-index:42;right:var(--ui-side);bottom:calc(var(--ui-bottom) + var(--jump-size,68px) + var(--jump-gap,0px) + 14px);border:3px solid #251f1c;border-radius:32px;background:#ffdb58;color:#251f1c;padding:12px 21px;font-family:inherit;font-size:18px;font-weight:800;touch-action:none;pointer-events:auto'
 document.body.appendChild(btn)
 const paused=()=>tasksPanel.style.display==='block'||mapBox.classList.contains('big')||invBigEl.open||INTERIOR.on||window.labEditing
 let held=false
 function fire(){
  if(!playing||paused()||beam||unloading)return
  if(load()===capacity){
   if(dist(home)<2&&P.grounded){unloading=.85;trap.visible=true;held=false}
   else MH.toast('Bring the full trap back to the van.')
   return
  }
  const s=nearest()
  if(s&&dist(s.pt)<3.5)beam={s,t:0,origin:s.m.position.clone()}
 }
 btn.onpointerdown=e=>{e.stopPropagation();btn.setPointerCapture(e.pointerId);held=true;fire()}
 btn.onclick=e=>{e.stopPropagation();if(!e.detail)fire()}
 btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=()=>held=false
 window.addEventListener('keydown',e=>{if(playing&&e.code==='KeyZ'&&!e.repeat&&!paused()){held=true;fire()}})
 window.addEventListener('keyup',e=>{if(e.code==='KeyZ')held=false})
 window.addEventListener('blur',()=>held=false)
 function begin(){
  makeSpots();playing=true
  for(const s of spots){
   s.m.position.set(s.pt[0],surfaceY(...s.pt)+.037,s.pt[1]);s.m.scale.setScalar(1)
   s.m.visible=!data.caught.includes(s.i)
  }
 }
 function clearEffects(){
  beam=null;held=false;unloading=0;trap.visible=ring.visible=false
  rays.forEach(m=>m.visible=false)
 }
 function shift(dt,r,hud,say){
  btn.hidden=!!paused()||!!unloading
  if(paused()){held=false;return false}
  if(held&&!unloading)fire()
  if(beam){
   const {s}=beam
   beam.t+=dt
   if(beam.t<.38)zap(s,beam.t/.38)
   else{
    s.m.visible=false;data.caught.push(s.i);save();beam=null;rays.forEach(m=>m.visible=false)
    if(load()===capacity){held=false;say('Trap’s full! Back to the van.','joy')}
   }
  }
  if(unloading){
   unloading=Math.max(0,unloading-dt)
   const t=1-unloading/.85
   trap.position.set(P.x,P.y+.65,P.z).lerp(van.position,t)
   trap.position.y+=1.58*t+Math.sin(Math.PI*t)*1.25;trap.rotation.z=t*TAU
   if(!unloading){
    trap.visible=false
    if(data.loads===2){playing=false;btn.hidden=true;clearEffects();return true}
    data.loads++;save();say(data.loads===1?'One down. Two to go!':'Last load!','joy')
   }
  }
  r.lift=beam?1:0;r.load=load()
  const full=r.load===capacity,s=full?null:beam?.s||nearest(),ready=s&&dist(s.pt)<3.5
  MISSIONS.target=s?s.pt:home
  ring.visible=!!ready&&!beam
  if(ring.visible){ring.position.copy(s.m.position);ring.position.y+=.006;ring.scale.setScalar(1+.07*Math.sin(r.t*6))}
  btn.textContent=full?'Unload':'Zap'
  btn.disabled=full?dist(home)>=2||!P.grounded:!ready&&!beam
  btn.style.opacity=btn.disabled?'.58':'1'
  hud('Trap '+(data.loads+1)+'/3  ·  '+r.load+'/15  ·  '+(full?'Unload at van':ready?'Hold Zap or Z':'Find pink gum'),r.load/capacity)
  return false
 }
 function finish(){
  data.loads=3;data.done=true;drive=trip;save()
  if(back)missionStop()
  else missionDone(id,'Gum Busters · 45 pieces collected!')
 }
 missionRegister({id,title:'Gum Busters',watchSteps(add){
  if(data.done)return
  const done=Array.from({length:data.loads},(_,i)=>'Unload trap '+(i+1))
  if(load()===capacity)add(this.title,'Unload at the van',[...done,'Fill trap '+(data.loads+1)],'Go to van')
  else add(this.title,'Fill trap '+(data.loads+1)+' · '+load()+'/'+capacity,done,'Zap gum\n'+load()+'/'+capacity)
 },start(){LEND.borrow(driver)},stop(){
  playing=false;clearEffects();btn.hidden=true
  for(const s of spots)s.m.visible=false
  LEND.returnGuest()
  const resume=previous;previous=null
  if(resume)queueMicrotask(()=>{if(!MISSIONS.active&&!LEND.active())missionStart(resume)})
 }})
 const free=()=>!globalThis.BLOCK_STORY?.testing&&unlocked()&&!data.done&&!INTERIOR.busy&&!INTERIOR.on&&!P2.running&&!LEND.active()&&!BLOOM.active()&&
  (!MISSIONS.active||['art.spritz','art.fiveWalls'].includes(MISSIONS.active.id))&&
  (back||INTRO.stage==='done')&&!WARDROBE.ride&&!WARDROBE.sheet&&!P2.deliveryOn()&&!beachStudio.open&&!beachStudio.talking
 const cue={key:'gus',obj:driver.rig.body,off:1.53*driver.rig.bodyScale,onSelect(){
  if(!free())return
  previous=MISSIONS.active?.id;missionStart(id)
 }}
 function callout(){return free()&&dist(home)<2.65&&P.grounded?cue:null}
 MH.onStep(dt=>{
  park(dt)
  if(active()){
   if(playing&&paused()){held=false;btn.hidden=true}
   return
  }
  if(free()&&dist(home)<42)LEND.paintGuest(driver)
  else driver.rig.body.visible=false
 })
 const oldMap=P2.drawMap
 P2.drawMap=()=>{
  oldMap?.()
  if(INTERIOR.on)return
  if(playing){
   if(load()<capacity){
    hc.save();hc.fillStyle='#e54982'
    for(const s of spots)if(s.m.visible){
     hc.beginPath();hc.arc(hudX(s.pt[0]),hudZ(s.pt[1]),HS*(mapBox.classList.contains('big')?1.55:3/WATCH_ZOOM),0,TAU);hc.fill()
    }
    hc.restore()
   }
   drawMapMark({x,z,label:'Gum Busters',icon:'objective'})
  }else if(data.done)drawMapMark({x:garage[0],z:garage[1],label:'Busters House',icon:'objective'})
 }
 function place([a,b],yaw=driver.yaw){
  shoeStick.release();shoeStick.digital.clear();jumpSources.clear()
  Object.assign(P,{x:a,z:b,y:surfaceY(a,b)+BALL_R,yaw,vy:0,grounded:true,jumping:false})
  lookYaw=lookPitch=tiltKey=0
 }
 function test(){
  if(state!=='play'||INTERIOR.on||INTERIOR.busy||MISSIONS.active||P2.running||P2.deliveryOn()||P2.stage==='test'||BLOOM.active()||LEND.active()||talk!==null||WARDROBE.ride||WARDROBE.sheet||window.labEditing){
   MH.toast('Return to the shoes outside first.');return
  }
  back={data,drive,pt:[P.x,P.z],yaw:P.yaw,look:lookYaw,pitch:lookPitch,intro:INTRO.stage!=='done',state:MISSIONS.byId[id].state}
  if(back.intro)INTRO.pauseForTest()
  data=fresh();drive=0;place([start[0]+.12,z+2.15])
 }
 function playStage(n){
  test()
  if(!back||!n)return
  // Enter a real shift with only the preceding traps and pickups completed.
  data.loads=Math.floor((n-1)/2)
  const full=n%2===0
  data.caught=Array.from({length:(data.loads+Number(full))*capacity},(_,i)=>i)
  back.onShift=true
  missionStart(id)
  if(!full)next(false)
 }
 function end(){
  if(active())missionStop()
  if(!back)return
  const old=back;back=null;data=old.data;drive=old.drive
  MISSIONS.byId[id].state=old.state;place(old.pt,old.yaw);lookYaw=old.look;lookPitch=old.pitch
  if(old.intro)INTRO.onBegin()
 }
 function next(last){
  if(!playing||unloading||load()>=capacity)return
  clearEffects();begin()
  const s=nearest()
  if(last)for(const other of spots){
   if(load()===capacity-1)break
   if(other!==s&&other.m.visible){data.caught.push(other.i);other.m.visible=false}
  }
  for(let i=0;i<12;i++){
   const a=i*TAU/12,pt=[s.pt[0]+1.7*Math.sin(a),s.pt[1]+1.7*Math.cos(a)]
   if(!blocked(...pt,.26)&&!isRoad(...pt)&&!hits(...pt,col,.28)){place(pt,a);return}
  }
  place(s.pt)
 }
 function tasks(panel){
  if(!back&&!active()&&(LEND.active()||BLOOM.active()))return false
  const add=(tag,title,parent=panel,cls='')=>{
   const el=document.createElement(tag);el.className=cls;el.textContent=title;parent.appendChild(el);return el
  }
  add('h3','Cleaning Track · Chapter 1')
  const row=add('div','',panel,'row bloomTest');row.style.flexWrap='wrap'
  add('span','Gum Busters'+(data.done?' · Complete':playing?' · '+data.caught.length+'/45':''),row)
  const action=(label,fn)=>{
   const b=add('button',label,row,'go')
   b.onclick=()=>{panel.style.display='none';fn()}
   return b
  }
  if(back){
   if(playing&&!unloading){
    if(load()<capacity){
     action('Next gum',()=>next(false))
     if(load()<capacity-1)action('Last gum',()=>next(true))
    }
    action('To van',()=>place(start))
   }else if(!active()&&!data.done)action('Find Gus',()=>place([start[0],z+2.1]))
   action('End test',end)
  }else if(active())action('Stop shift',end)
  else{
   const startTest=action('Start test',test)
   startTest.setAttribute('aria-label','Start Gum Busters test')
   startTest.disabled=!!(MISSIONS.active||P2.running)
  }
  return !!back||active()
 }
 return {playStage,get onShiftTest(){return !!back?.onShift},bikeOffset,tasks,callout,attach,begin,shift,finish,get resume(){return !!data.caught.length},get testing(){return !!back}}
})()
