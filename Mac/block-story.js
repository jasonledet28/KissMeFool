// Save the Block. Only completed beats are durable. A procession is always live.
globalThis.BLOCK_STORY=(()=>{
 const id='chapter.block',N=INTRO.nest,ink='#271f1a',cream='#fff7e4',red='#cf503b',gold='#ffd14f',green='#467969'
 const native=Number.isInteger(window.savedBlock)
 let beat=native?window.savedBlock:MH.load('block.chapter',0)
 // Keep legacy 2 (rejoin) and 3 (complete). 4 + a seven-bit location mask preserves earlier partial finds.
 const BAR=132 // Cheese handed over, procession still pending.
 if(!Number.isInteger(beat)||beat<0||beat>BAR)beat=0
 const collecting=()=>beat>=4&&beat<BAR
 const reunion=()=>beat===2||beat===BAR
 const platform=()=>INTERIOR.on&&INTERIOR.roomKey==='subway'
 const station=globalThis.SUBWAY_ENTRANCE
 const entrance=station&&[station.x,station.z]
 const local=(x,z)=>[INTERIOR.O.x+x,INTERIOR.O.z+z]
 const throne=local(0,-1.23),stairs=local(10.3,0),boarding=local(2.5,-2.94)
 const onboard=()=>INTERIOR.on&&INTERIOR.roomKey==='royalCar'
 const trainCalled=()=>busy()&&beat===1&&WEATHER.dirty()&&platform()&&stage==='seek'
 // Swap rooms under the usual iris without replacing the station's street exit.
 function transfer(key,x,z,yaw){
  const I=INTERIOR
  iris(()=>{
   I.room.group.visible=false
   I.room=roomGet(key);I.roomKey=key;I.room.group.visible=true
   brake();lookYaw=lookPitch=tiltKey=0
   Object.assign(P,{x:I.O.x+x,z:I.O.z+z,y:I.O.y+BALL_R,yaw,vy:0,jumping:false,grounded:true})
  })
 }
 function disembark(){
  if(!onboard()||INTERIOR.busy||stage==='subwayTalk')return
  transfer('subway',2.5,-1.42,Math.PI*.72)
 }
 function board(){
  if(!trainCalled()||!INTERIOR.room.boardable||INTERIOR.busy||!P.grounded)return
  transfer('royalCar',...ROOM_DEFS.royalCar.spawn)
 }
 let preview=null,stage='idle',clock=0,joined=false,ownsBird=false,job=null,goal=null
 const busy=()=>MISSIONS.active?.id===id
 const outdoors=()=>!INTERIOR.on&&!INTERIOR.busy&&state==='play'&&!window.labEditing
 const freePlay=()=>INTRO.stage==='done'&&!INTRO.hold&&(P2.stage==='none'||P2.coinsOn&&['roam','hire','hired'].includes(P2.stage))
 const available=()=>outdoors()&&(preview||freePlay())&&!P2.deliveryOn()&&!WARDROBE.ride&&!WARDROBE.sheet
 const clear=(x,z,r=.31)=>{
  for(let i=0;i<9;i++)for(let j=0;j<12;j++){
   const a=j*Math.PI/6,u=x+i*.24*Math.cos(a),v=z+i*.24*Math.sin(a)
   if(!blocked(u,v,r)&&!isRoad(u,v))return [u,v]
  }
  return [x,z]
 }
 const near=(pt,d)=>MH.near(...pt,d)
 const dist=pt=>Math.hypot(P.x-pt[0],P.z-pt[1])
 // The park storehouse faces east. Keep the inspection, mice and later club
 // entrance aligned with the same threshold, clear of the nest and mural.
 const sx=84+PARK_DX+5.65,sz=N.z-5.45,baseY=surfaceY(sx,sz)
 const door=[sx+1.95,sz],dest=[sx+3.72,sz]
 const notice=[sx+1.86,sz+1.585],pigeon=[sx+2.69,sz+.42]
 const shed=new THREE.Group(),boards=new THREE.Group()
 shed.position.set(sx,baseY,sz);shed.rotation.y=Math.PI/2
 scene.add(shed);shed.add(boards);shed.name='Park storehouse'
 const unitBox=new THREE.BoxGeometry()
 function boardPart(parent,color,x,y,z,w,h,d){
  const o=new THREE.Mesh(unitBox,new THREE.MeshBasicMaterial({color}))
  o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 function wall(...args){return boardPart(shed,...args)}
 function fence(...args){return boardPart(boards,...args)}
 wall('#746c60',0,-.04,0,4.68,.62,2.98)
 wall(ink,0,1.51,0,4.68,2.62,2.98)
 wall('#c27b52',0,1.51,0,4.6,2.54,3.01)
 for(let i=0;i<12;i++){
  const y=.31+i*.205
  wall('#a56144',0,y,1.512,4.56,.012,.012)
  for(let j=-4;j<=3;j++)wall('#a56144',j*.56+(i%2)*.28,y+.1,1.512,.012,.2,.012)
 }
 wall(ink,0,2.84,0,4.96,.19,3.33)
 wall('#49635c',0,2.86,0,4.98,.09,3.35)
 wall(ink,0,1.02,1.54,1.39,2.17,.09)
 wall('#45665f',0,.99,1.594,1.24,2.02,.04)
 for(let i=-2;i<=2;i++)wall('#304740',i*.21,1,1.62,.015,1.97,.018)
 for(const y of [.24,1.72])wall('#749184',0,y,1.64,1.19,.116,.035)
 wall(ink,.41,.92,1.65,.125,.22,.04);wall(gold,.41,.93,1.69,.078,.084,.045)
 wall(ink,1.47,1.51,1.55,1.14,1.13,.095)
 wall(cream,1.47,1.51,1.61,1.05,1.04,.04)
 wall('#91b4b5',1.47,1.51,1.64,.92,.92,.03)
 for(const x of [1.28,1.38])wall(cream,x,1.74,1.66,.026,.23,.014).rotation.z=-.71
 wall(ink,1.47,1.51,1.68,.036,.96,.03);wall(ink,1.47,1.51,1.68,.96,.036,.03)
 wall('#f1ce9e',1.47,.96,1.68,1.26,.12,.2)
 for(const s of [-1,1]){
  fence('#204839',s*2.48,.84,0,.09,2.17,3.53)
  for(let j=-2;j<=2;j++)fence(j%2?'#33664e':'#39745a',s*2.535,.83,j*.7,.03,2.1,.68)
  fence('#245240',0,.84,-1.75,5,2.17,.1)
  fence(ink,s*1.585,.84,1.75,1.84,2.18,.08)
  for(let i=0;i<3;i++){
   const x=s*(.99+i*.6)
   fence(i===1?'#31664e':'#397558',x,.83,1.799,.585,2.1,.04)
   for(const y of [.17,1.78])fence('#244937',x,y,1.824,.034,.034,.01)
  }
 }
 fence(ink,0,1.96,1.75,5.13,.107,.18)
 fence('#659178',0,1.978,1.85,5.05,.047,.022)
 fence(ink,0,.82,1.75,1.35,2.18,.1)
 fence('#286148',0,.83,1.81,1.25,2.11,.05)
 for(const y of [.18,1.7])fence('#609074',0,y,1.852,1.24,.098,.046)
 for(const y of [.24,1.65])fence(ink,-.53,y,1.89,.3,.072,.04)
 fence(ink,.49,.93,1.88,.11,.235,.06);fence(gold,.49,.92,1.93,.066,.083,.04)
 solids.push({x:sx,z:sz,hx:1.62,hz:2.34})
 const barrier={x:sx,z:sz,hx:1.84,hz:2.55}
 boards.visible=false
 function construction(on){
  if(on===boards.visible)return
  boards.visible=on
  if(on)movers.push(barrier)
  else {const i=movers.indexOf(barrier);if(i>=0)movers.splice(i,1)}
 }
 const gate=[CEM_CX-2.8,CEM_Z]
 const kingHome=clear(gate[0],gate[1]-1.15),start=clear(kingHome[0],kingHome[1]-1.45)
 const king={key:'king',name:'Rat King',title:'Mouse march',home:kingHome,start,rig:shoeWearer('Rat King'),yaw:Math.PI,paint:-1}
 const piles=[clear(notice[0]-.5,notice[1]+5)]
 if(station)piles.push(clear(station.x+station.nx*2.6,station.z+station.nz*2.6))

 function save(step){
  beat=step
  if(preview)return
  if(native)window.webkit.messageHandlers.studio.postMessage({blockChapter:step})
  else MH.save('block.chapter',step)
 }
 function jumpTo(pt,yaw){
  Object.assign(P,{x:pt[0],z:pt[1],y:surfaceY(...pt)+BALL_R,yaw,vy:0,jumping:false,grounded:true})
  lookYaw=lookPitch=tiltKey=0
 }
 function brake(){
  shoeStick.release();shoeStick.digital.clear();jumpSources.clear()
  for(const k of Object.keys(inp))inp[k]=false
  dragging=false
 }
 // Mount the inspection notice on the hoarding and the thank-you on the brick.
 function card(pt,w,h,W,H,draw,opts={}){
  const m=MH.card((g,cw,ch)=>{
   g.scale(cw/W,ch/H);g.lineJoin=g.lineCap='round';g.strokeStyle=ink;g.fillStyle=cream
   const path=(d,fill,line=4)=>{
    const p=new Path2D(d)
    if(fill){g.fillStyle=fill;g.fill(p)}
    g.lineWidth=line;if(line)g.stroke(p)
   }
   const label=(s,x,y,size,color=ink)=>{
    g.textAlign='center';g.fillStyle=color;g.font='900 '+size+'px Nunito, sans-serif';g.fillText(s,x,y,W*.86)
   }
   draw(g,path,label)
  },w,h,...pt,{px:240,...opts})
  m.visible=false;m.userData.seeFlat=true
  return m
 }
 // Blue work notice on the left panel, beside the construction gate.
 const sign=card(notice,1.69,1.32,640,500,(g,path,label)=>{
  const blue='#315789',white='#fff9e8',glass='#83b7bd'
  path('M5 6L635 4L637 495L4 496Z',blue,7)
  path('M16 92L625 91M20 360H620',null,3)
  label('WORK IN PROGRESS',320,70,62,white)
  // The permit copy sits beside a three-quarter drawing of the proposed shop.
  g.textAlign='left'
  function line(text,y,size,color=white){
   g.fillStyle=color;g.font='900 '+size+'px Nunito, sans-serif';g.fillText(text,28,y,215)
  }
  line('PROPOSED',134,26,gold)
  line('FRY GUYS',188,52)
  line('Restaurant',226,33)
  g.fillStyle=white;g.fillRect(29,246,202,3)
  line('BROOKLYN, NY',286,26)
  line('Site No.  07',326,23)
  g.save();g.translate(254,106)
  path('M0 0H364V240H0Z','#d3e4df',3)
  path('M2 202L161 182L362 204V238H2Z','#eee0c3',0)
  path('M23 216L245 192L352 206L284 229Z','#bba98c',0)
  path('M36 92L262 74V218L36 204Z',white,5)
  path('M262 74L329 100V201L262 218Z','#d08b5f',5)
  path('M268 127L322 140V180L268 188Z',glass,4)
  path('M29 71L262 54L335 86V113L262 92L29 104Z',red,5)
  path('M262 56V93L335 113V86Z','#923c30',4)
  // Oversize rooftop fries.
  path('M166 44L154 14L166 10L176 31L178 6L191 7L192 30L203 10L215 16L203 46Z',gold,4)
  path('M155 32Q186 44 214 31L205 59L164 62Z',red,4)
  path('M52 135L173 132V186L52 181ZM192 129L244 127V215L192 212Z',glass,5)
  path('M111 134V183M219 130V214M194 155H242M270 160H320',null,3)
  path('M64 158L76 145M69 171L93 145M130 158L143 144M284 150L292 141',null,4)
  g.save();g.translate(146,93);g.rotate(-.067);label('FRY GUYS',0,0,32,white);g.restore()
  for(let i=0;i<10;i++){
   const x=33+22.5*i,y=105-i*1.15
   path('M'+x+' '+y+'l22.5 -1.15 0 21q-11 13-22.5 1Z',i%2?white:red,2.5)
  }
  path('M35 190L178 197V212L35 204ZM252 199L263 200V218L252 217Z',red,3)
  g.restore()
  path('M21 376L619 374L620 475L20 477Z',gold,4)
  label('PENDING INSPECTION',320,445,54)
  for(const x of [16,624])for(const y of [17,484]){
   g.fillStyle='#ced2c9';g.beginPath();g.arc(x,y,5,0,Math.PI*2);g.fill()
  }
 },{billboard:false,y:baseY+.43,px:480})
 sign.rotation.y=Math.PI/2
 sign.name='Fry Guys · Work in progress'
 const victory=card([sx+1.57,sz+1.49],1.46,1.03,292,206,(g,path,label)=>{
  path('M5 6L287 4L289 200L4 202Z',cream,7)
  path('M7 7H285V62H7Z',green,3)
  label('STILL HERE!',146,48,41,cream)
  label('TREE SAVED',146,103,38)
  label('THANK YOU!',146,167,35,green)
 },{billboard:false,y:baseY+.61,px:380})
 victory.rotation.y=Math.PI/2
 const dirt=piles.map(pt=>card(pt,.62,.54,140,122,(g,path)=>{
  path('M15 111Q2 94 28 83Q14 66 49 55Q43 41 66 36Q84 31 72 18Q111 27 99 59Q125 66 115 84Q142 102 122 112Q72 121 15 111Z','#915438',6)
  path('M28 83Q67 96 103 81M48 55Q69 65 98 57',null,4)
  g.strokeStyle='#d09764';path('M35 72L45 68M62 47L73 44M23 101L32 99',null,4)
  g.strokeStyle='#638438';path('M27 48C46 36 13 31 28 16M113 43Q128 30 117 15',null,5)
 }))
 // Stable bit order, independent of the player's route.
 const dive=dumpsterDive(),required=5
 // Keep each pickup round a corner. A shop's service door faces east.
 const sites=[
  ['the pizza place',1,2.3,'PIZZA','Moldy mozzarella','pizza','#b65840'],
  ['the bodega',2,5.1,'BODEGA','Funky cheddar','can','#408579'],
  ['the deli',3,-5.1,'DELI','Smelly Swiss','bagel','#b77638'],
  ['the bookshop',0,2.3,'BOOKS','Fuzzy string cheese','bag','#597e97'],
  ['the record store',1,-2.3,'RECORDS','Ripe nacho cheese','cup','#ca7044'],
  ['the gallery',3,2.3,'GALLERY','Briny feta','paper','#4d9397'],
  ['the barbershop',0,-2.3,'BARBER','Sweaty Gouda','bag','#93954f']
 ].map(([name,lane,offset,tag,flavor,scrap,color],index)=>{
  const {z}=serviceLanes[lane],pt=[shopRear+.82,z+offset]
  const entry=[AVE[0]+SW_OFF_A,z],turn=[shopRear+2.65,z]
  const site={index,pt,entry,turn,name,tag,flavor,scrap,color,yaw:Math.PI/2,bit:1<<index}
  const m=site.m=dive.build(site)
  m.rotation.y=site.yaw
  m.position.set(pt[0],surfaceY(...pt),pt[1])
  m.visible=false;scene.add(m)
  // Keep contact hatching on the sloped paving, outside the inspection clone.
  const geo=new THREE.PlaneGeometry(2.25,1.44,8,4).rotateX(-Math.PI/2)

  const shade=site.shade=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:shoeTex('shadow'),transparent:true,depthWrite:false,opacity:.68}))
  m.userData.fitGrade(...pt,site.yaw,1);shade.visible=false;scene.add(shade)
  site.home=pt.slice()
  site.collider={x:pt[0],z:pt[1],hx:.56,hz:.98}
  site.cue={key:'dumpster',obj:m,off:1.85,onSelect:()=>search(site)}
  return site
 })
 function showBin(c,show){
  if(c.m.visible===show)return
  c.shade.visible=c.m.visible=show
  if(show)movers.push(c.collider)
  else {const i=movers.indexOf(c.collider);if(i>=0)movers.splice(i,1)}
 }
 const remaining=()=>sites.filter(c=>!((beat-4)&c.bit))
 const closest=()=>remaining().reduce((a,b)=>dist(a.pt)<dist(b.pt)?a:b)
 function search(site){
  if(callout()!==site.cue)return
  stage='search';brake();missionHud(null)
  const count=sites.length-remaining().length
  dive.open(site,count,take=>{
   if(stage!=='search')return
   dive.close();brake()
   if(take){
    const full=count+1>=required
    save(full?2:4+((beat-4)|site.bit));showBin(site,false);squeak()
    MH.toast(site.flavor+'!  ·  '+(full?'5 of 5! Meet the King at Green-Wood.':(count+1)+' of 5'))
   }
   seek()
  })
 }
 const ring=MH.decal((g,W,H)=>{
  g.scale(W/180,H/180);g.fillStyle='#79ffd469';g.strokeStyle='#65ffa8';g.lineWidth=10
  g.beginPath();g.ellipse(90,90,79,76,0,0,7);g.fill();g.stroke()
  g.strokeStyle='#e7ffd1';g.lineWidth=3;g.stroke()
 },1.65,1.65,...dest,0,{lift:.12})
 ring.visible=false
 const signCue={obj:sign,key:'notice',off:1.45,onSelect:plan}
 const ratCue={obj:king.rig.body,key:'king',off:1.61,onSelect:audience}
 function callout(){
  if(venue.active()||beat===3&&!preview)return venue.callout()
  if(stage==='gather'&&!job.open&&!slide.open){
   const c=nextCover()
   return canLift(c)?c.cue:null
  }
  if(onboard()&&!INTERIOR.busy&&busy()&&stage==='seek'&&beat===1&&WEATHER.dirty()&&P.grounded&&near(throne,3.15)&&king.rig.body.visible&&talk===null&&!P2.running&&INTRO.ui.box.style.display!=='block')return ratCue
  if(!available()||!P.grounded||talk!==null||INTRO.ui.box.style.display==='block'||P2.running||BLOOM.active()||LEND.active()||MISSIONS.active&&!busy())return null
  if(stage==='seek'&&collecting()){
   const c=closest()
   if(c.m.visible&&(c.relocated||P.x>shopRear+.5)&&near(c.pt,3.25))return c.cue
  }
  if(stage==='idle'&&beat!==3&&near(notice,3.45)&&sign.visible)return signCue
  if(stage==='seek'&&reunion()&&near(kingHome,3.15)&&king.rig.body.visible)return ratCue
  return null
 }
 function guide(pt){
  if(!ownsBird){if(INTRO.B.guide)return;ownsBird=true}
  INTRO.B.guide=true
  Object.assign(INTRO.bird,{x:pt[0],z:pt[1],y:surfaceY(...pt),tx:null,fly:false})
 }
 function freeBird(){
  if(!ownsBird)return
  INTRO.B.guide=false;INTRO.bird.speaking=false;ownsBird=false
 }
 function squeak(){gameSound.hit('mice')}
 function plan(){
  if(callout()!==signCue)return
  missionStart(id)
 }
 function startChapter(){
  if(beat){seek();return}
  stage='plan';P2.running=true;brake();missionHud(null);guide(pigeon)
  INTRO.ui.play('blockPlan',()=>{
   save(1);P2.running=false;seek()
  },{},null,missionStop)
 }
 function seek(){
  stage='seek';freeBird()
  missionHud('Save the Block','')
  updateSeek()
 }
 function aim(pt,text){
  goal=pt;MISSIONS.target=pt
  const label=mHud.querySelector('.t')
  if(label&&label.textContent!==text)MH.hud(text)
 }
 const parkExit=[PARK_X0+1,GZ1+SW_OFF_S],cemTurn=[gate[0],GZ1+SW_OFF_S]
 function updateSeek(){
  if(onboard()){
   if(beat===1)aim(throne,'Talk to the Rat King')
   else aim(local(0,1.75),'Step back onto the platform')
   return
  }
  if(INTERIOR.on&&!platform()){
   const door=INTERIOR.room?.door
   aim(door?.side==='+x'?local(INTERIOR.room.half.x,door.c):local(door?.c||0,INTERIOR.room.half.z),'Go back outside')
   return
  }
  if(reunion()){
   if(platform())aim(stairs,'Take the stairs up to Carroll St')
   else if(P.x>PARK_X0-1&&P.z<GZ1-2)aim(parkExit,'Head south to Green-Wood Cemetery')
   else if(P.x<AVE[1]-SW_OFF_A-2&&P.z<GZ0+6)aim([AVE[1]-SW_OFF_A,GZ0+SW_OFF_S],'Follow Carroll St east to 8th Ave')
   else if(P.x<gate[0]-4&&P.z<GZ1-1)aim([AVE[1]-SW_OFF_A,GZ1+SW_OFF_S],'Take 8th Ave south to 3rd Street')
   else if(P.x<gate[0]-4)aim(cemTurn,'Follow 3rd Street east to Green-Wood')
   else if(P.x>gate[0]+3&&P.z<CEM_Z-1)aim(cemTurn,'Follow 3rd Street west to Green-Wood')
   else aim(kingHome,'Meet the King at Green-Wood’s left arch')
   return
  }
  if(collecting()){
   const count=sites.length-remaining().length
   if(platform())aim(stairs,'Go upstairs to search Brooklyn’s dumpsters')
   else{
    const c=closest()
    if(entrance&&dist(entrance)<10)aim([AVE[0]+SW_OFF_A,GZ0+SW_OFF_S],'Head west on Carroll St to 7th Ave')
    else{
     const inLane=Math.abs(P.z-c.entry[1])<1.2&&P.x>c.entry[0]-.8
     const inYard=P.x>=shopRear+1.45&&Math.abs(P.z-c.entry[1])<8
     const target=c.relocated?c.pt:inYard?c.pt:inLane?c.turn:c.entry
     const hint=c.relocated?'Find the dumpster for ':inYard?'Search behind ':inLane?'Through the alley behind ':'7th Ave alley for '
     aim(target,hint+c.name+'  ·  '+count+' of 5')
    }
   }
   return
  }
  if(beat===1&&!WEATHER.dirty()){
   if(platform())aim(stairs,'Upstairs first! The King only sees stinky shoes')
   else aim(piles.reduce((a,b)=>dist(a)<dist(b)?a:b),'Step in dog poop to meet the Rat King')
   return
  }
  if(!platform()){
   if(P.x>PARK_X0-2&&P.z>GZ0+6)aim([PARK_X0+1,GZ0+SW_OFF_S],'Head north to Carroll St')
   else if(P.x>AVE[2]-SW_OFF_A&&P.z>GZ0+6)aim([AVE[2]-SW_OFF_A,GZ0+SW_OFF_S],'Head north to Carroll St')
   else aim(entrance,'Go downstairs at Carroll St subway')
   return
  }
  if(beat===1){
   const open=INTERIOR.room.boardable
   aim(boarding,open?'Step through the open gold doors':'Royal Express  ·  Wait for your invitation')
   if(open&&near(boarding,.78))board()
   return
  }
 }
 function audience(){
  if(callout()!==ratCue)return
  squeak()
  if(onboard()){
   stage='subwayTalk';P2.running=true;brake();missionHud(null);king.speaking=true
   const finish=accepted=>{
    if(stage!=='subwayTalk')return
    if(accepted)save(4)
    king.speaking=false;P2.running=false;seek()
   }
   INTRO.ui.play('kingSubway',()=>finish(true),{},null,()=>finish(false))
   return
  }
  joined=true;LEND.borrow(king)
 }
 function accept(){
  if(!ownsBar()){save(BAR);MH.toast('Crowbar received!  ·  Inventory → Tools')}
  stage='hop'
 }
 function stop(){
  if(joined)LEND.returnGuest()
  king.speaking=false
  dive.close();for(const c of sites)showBin(c,false)
  if(stage==='subwayTalk'||stage==='plan'||stage==='inspection'||stage==='thanks')INTRO.ui.hush()
  if(stage!=='idle')P2.running=false
  freeBird();joined=false;stage='idle';goal=null;MISSIONS.target=null
  king.rig.body.visible=false;ring.visible=false;clearCrowd()
  if(preview){
   const back=preview;preview=null;beat=back.beat;MISSIONS.byId[id].state=back.state
   WEATHER.soil(back.dirty)
   const restore=()=>{
    if(INTERIOR.busy){requestAnimationFrame(restore);return}
    if(INTERIOR.on){leaveRoom();requestAnimationFrame(restore);return}
    jumpTo(back.pt,back.yaw);lookPitch=back.pitch;lookYaw=back.look
    if(back.intro)INTRO.onBegin()
   }
   restore()
  }
 }
 function reset(){venue.reset();if(busy())missionStop();else if(preview)stop();save(0)}
 missionRegister({id,title:'Save the Block',start:startChapter,stop})
 const mice=[],trail=[]
 // One release per cover per live procession. The cemetery opens the hunt.
 const covers=[
  ['Green-Wood',[gate[0],CEM_Z+2]],
  ['Beach entrance',clear(AVE[0]-SW_OFF_A,GZ1+SW_OFF_S,.62)],
  ['7th & Carroll',clear(AVE[0]-SW_OFF_A,GZ0+SW_OFF_S,.62)],
  ['North park',clear(PARK_X1-1.1,PARK_Z0+13,.62)]
 ].map(([name,pt])=>{
  const draw=(lid)=>(g,w,h)=>{
   g.scale(w/160,h/160);g.lineJoin=g.lineCap='round'
   function disc(r,color){
    g.beginPath();g.ellipse(80,80,r,r*.99,.03,0,TAU)
    g.fillStyle=color;g.fill();g.lineWidth=4;g.strokeStyle=ink;g.stroke()
   }
   disc(76,'#747872');disc(68,lid?'#445656':ink)
   if(!lid)return
   g.strokeStyle='#97a59a';g.lineWidth=3
   for(let i=0;i<20;i++){
    g.save();g.translate(80,80);g.rotate(i*TAU/20)
    g.beginPath();g.moveTo(-3,50);g.lineTo(3,58);g.stroke();g.restore()
   }
   g.strokeStyle=ink;g.fillStyle=gold;g.lineWidth=4
   const crown=new Path2D('M43 60L65 76L80 48L95 76L117 60L109 99Q80 104 51 99Z')
   g.fill(crown);g.stroke(crown);g.stroke(new Path2D('M53 90Q78 94 107 90'))
  }
  const base=MH.decal(draw(false),1.35,1.35,...pt,0,{lift:.031})
  const lid=MH.decal(draw(true),1.28,1.28,...pt,0,{lift:.04})
  base.visible=lid.visible=false;lid.material.side=THREE.DoubleSide
  lid.renderOrder=0
  return {name,pt,base,lid,used:false}
 })
 const ownsBar=()=>beat===BAR||beat===3
 const barArt=`<svg viewBox="0 0 160 100" fill="none" stroke="#251c19" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M9 89L18 71Q26 57 41 63L51 68L137 14L153 10L143 25L56 81Q48 86 38 78Q30 71 25 82L21 91Z" fill="#95a6ab" stroke-width="4"/>
  <path d="M58 63L119 24L127 37L66 76Z" fill="#ea6346" stroke-width="4"/>
  <path d="M66 62L112 33M15 90L20 81" stroke="#fff4d6" stroke-width="2"/>
  <path d="M77 51L85 64M84 47L92 60" stroke="#ffd444" stroke-width="4"/></svg>`
 function showTools(el){
  const tools=globalThis.beachStudio?.tools()||[]
  if(ownsBar())tools.unshift([barArt,'Crowbar'])
  if(!tools.length){el.innerHTML='<strong>Tools</strong><small>No tools yet</small>';return}
  const row=document.createElement('div')
  row.style.cssText='display:flex;align-items:center;width:88%;height:72%'
  for(const [art,name,use] of tools){
   const item=document.createElement(use?'button':'div')
   item.style.cssText='flex:1;min-width:0;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center'
   if(use){
    item.style.cssText+=';background:none;border:0;padding:0;pointer-events:auto;cursor:pointer;position:relative;z-index:1;font:inherit;color:inherit'
    item.onclick=use
   }
   item.innerHTML=art+'<small>'+name+'</small>'
   row.append(item)
  }
  el.append(row)
 }
 const slide=document.createElement('dialog')
 slide.id='coverSlide';slide.setAttribute('aria-label','Open the manhole')
 slide.innerHTML=`<style>
 #coverSlide{background:none;padding:0;border:0;color:#fff8e8;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
 #coverSlide::backdrop{background:#241c19dd}
 #coverSlide[open]{display:grid;place-items:center}
 #coverSlide .rail{position:relative;width:min(680px,100vw - 196px,(100dvh - 134px)*2);aspect-ratio:2/1;margin-top:52px}
 #coverSlide h2{position:absolute;bottom:100%;width:100%;margin:0 0 14px;text-align:center;font:900 clamp(17px,4.5vmin,32px)/1.1 Nunito,system-ui}
 #coverSlide canvas,#coverGrip{position:absolute;inset:0;width:50%;height:100%}
 #coverGrip{outline-offset:3px;cursor:grab;touch-action:none;border-radius:50%;z-index:1}
 #coverGrip:active{cursor:grabbing}
 #coverGrip canvas{width:100%}
 #coverGrip svg{position:absolute;width:63%;left:71%;top:9%;pointer-events:auto}
 #coverSlide .eyes{position:absolute;inset:0 50% 0 0;display:grid;place-items:center;color:#fff7de;font:900 7vmin/1 system-ui}
 #coverSlide .arrow{position:absolute;left:59%;top:43%;width:32%;animation:barHint .7s ease-in-out infinite alternate}
 @keyframes barHint{to{transform:translateX(12%)}}
 #coverSlide .close{position:absolute;right:var(--ui-side);bottom:var(--ui-bottom);background:#fff8e8;color:#241c19;border:3px solid;border-radius:50%;width:48px;height:48px;cursor:pointer;font:900 30px/1 Nunito,system-ui}
 </style><div class="rail"><h2>Slide the cover to the right</h2><canvas></canvas><span class="eyes" aria-hidden="true">• •</span>
 <svg class="arrow" viewBox="0 0 180 60" fill="none" stroke="#75ffab" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M10 32Q90 28 168 30M141 7L169 30L140 53"/></svg>
 <div id="coverGrip" tabindex="0" role="slider" aria-label="Crowbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><canvas></canvas>${barArt}</div></div><button class="close" aria-label="Leave manhole">×</button>`
 document.body.append(slide)
 const grip=slide.querySelector('#coverGrip')
 for(const [i,canvas] of slide.querySelectorAll('canvas').entries()){
  canvas.width=canvas.height=680
  canvas.getContext('2d').drawImage((i?covers[0].lid:covers[0].base).material.map.image,0,0,680,680)
 }
 let selected=null,drag=null,progress=0
 function moveLid(f){
  progress=clip(f)
  grip.style.transform='translateX('+progress*100+'%)'
  grip.setAttribute('aria-valuenow',Math.round(progress*100))
  slide.querySelector('.arrow').style.opacity=1-progress
  grip.querySelector('svg').style.opacity=1-clip(progress*3)
 }
 function dismiss(){
  selected=drag=null
  if(slide.open){slide.close();brake()}
 }
 function startSlide(c){
  if(!canLift(c)||slide.open)return
  brake();selected=c;moveLid(0);slide.showModal();grip.focus({preventScroll:true})
 }
 function releaseLid(){
  if(progress<.83){moveLid(0);return}
  const c=selected
  dismiss()
  if(!c||!canLift(c))return
  c.used=true;job.open=c;job.liftAt=job.t
  ring.visible=false;goal=MISSIONS.target=c.pt
 }
 slide.querySelector('.close').onclick=dismiss
 slide.oncancel=e=>{e.preventDefault();dismiss()}
 slide.onpointerdown=e=>e.stopPropagation()
 grip.onpointerdown=e=>{
  if(drag||e.button!==0)return
  e.preventDefault()
  if(e.isTrusted)grip.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,start:progress,width:grip.getBoundingClientRect().width}
 }
 grip.onpointermove=e=>{
  if(drag?.id===e.pointerId)moveLid(drag.start+(e.clientX-drag.x)/drag.width)
 }
 grip.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  grip.onpointermove(e);drag=null;releaseLid()
 }
 grip.onlostpointercapture=grip.onpointercancel=e=>{
  if(drag?.id===e.pointerId){drag=null;moveLid(0)}
 }
 slide.onkeydown=e=>{
  e.stopPropagation()
  if(e.target!==grip||drag||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();moveLid(progress+(e.key==='ArrowRight'?.2:-.2))
  if(progress>=.99)releaseLid()
 }
 for(const c of covers)c.cue={key:'manhole',obj:c.base,off:.46,onSelect:()=>startSlide(c)}
 const remainingCovers=()=>covers[0].used?covers.filter(c=>!c.used):[covers[0]]
 const nextCover=()=>remainingCovers().reduce((a,b)=>dist(a.pt)<dist(b.pt)?a:b)
 function canLift(c){
  return stage==='gather'&&ownsBar()&&!job.open&&P.grounded&&near(c.pt,2.65)&&remainingCovers().includes(c)
 }
 function resetCover(c){
  c.lid.material.color.set(0xffffff)
  c.used=c.released=false;c.base.visible=c.lid.visible=false
  c.lid.position.copy(c.base.position);c.lid.position.y+=.009;c.lid.rotation.z=0
 }
 function gather(dt,hud,say){
  const c=job.open
  if(c){
   const t=job.t-job.liftAt
   const u=clip((2.1-t)/.46)
   c.lid.position.x=c.pt[0]+1.28*u
   c.lid.position.y=surfaceY(c.lid.position.x,c.pt[1])+.04
   if(t>=.34&&!c.released){
    c.released=true;recruit(c.pt);job.count++;squeak()
    say(['Nine down here! Check the watch.','Eighteen! Room for more.','Twenty-seven! One last cover.','All thirty-six! Let’s roll!'][job.count-1],'joy')
   }
   hud(mice.length+' mice  ·  '+job.count+' of 4 covers',job.count/4)
   if(t>=2.1){
    job.open=null;c.lid.material.color.set(0x958d85)
    if(job.count===4){
     stage='march';job.next=job.t+6;goal=MISSIONS.target=dest
     ring.position.set(dest[0],surfaceY(...dest)+.12,dest[1]);ring.visible=true
    }
   }
  }else{
   const target=nextCover(),pt=target.pt
   for(const h of covers)h.lid.visible=h.base.visible=true
   const atGate=P.z>CEM_Z+1&&P.x>CEM_X0&&P.x<CEM_X1&&job.count>0
   goal=MISSIONS.target=atGate?gate:pt
   ring.visible=true;ring.position.set(pt[0],surfaceY(...pt)+.025,pt[1])
   ring.scale.setScalar(1+.08*Math.sin(clock*5))
   hud(job.count+'/4 covers  ·  '+(atGate?'Exit Green-Wood':target.name)+'  ·  '+mice.length+' mice',job.count/4)
  }
  follow(dt)
 }
 const mix=(a,b,u)=>a+(b-a)*u
 const clip=t=>Math.max(0,Math.min(1,t))
 function recruit(from){
  const s=Math.sin(P.yaw),c=Math.cos(P.yaw)
  const first=mice.length
  while(mice.length<first+9){
   const i=mice.length,ch=33+(i*7)%30,m=charSprite(ch)
   scene.add(m);m.visible=false;m.userData.parade=true
   mice.push({ch,m,from,born:job.t+(i-first)*.105,lag:.95+Math.floor(i/3)*.65+(i%3===1?.21:0),side:(i%3-1)*.53,hx:-s,hz:-c})
  }
 }
 function march(skip=false){
  stage=skip?'march':'gather'
  goal=MISSIONS.target=skip?dest:covers[0].pt
  P.yaw=skip?0:Math.atan2(P.x-gate[0],P.z-gate[1])
  ring.visible=true
  ring.position.set(goal[0],surfaceY(...goal)+.12,goal[1])
  job={s:0,t:0,count:skip?4:0,jump:false,next:2}
  // Seed a short tail, then record the actual path, including vertical hops in place.
  for(let i=110;i>=0;i--)trail.push({x:P.x+.09*i*Math.sin(P.yaw),z:P.z+.09*i*Math.cos(P.yaw),h:0,s:-.09*i})
  if(skip)for(let i=0;i<4;i++)recruit(null)
 }
 const screenPoint=new THREE.Vector3()
 function walkMouse(p,x,z,h,dt,size=1){
  const m=p.m,v=m.position
  const dx=x-v.x,dz=z-v.z,d=Math.hypot(dx,dz)
  if(d>.001&&d<1){p.hx=dx/d;p.hz=dz/d}
  v.set(x,surfaceY(x,z)+h,z);m.visible=true
  p.spawned=true
  // Cull before requesting the animated SVG. Keep every position live for traffic.
  if(stage==='march'||stage==='gather'){
   screenPoint.copy(v);screenPoint.y+=.32;screenPoint.project(cam)
   if(screenPoint.z>1||screenPoint.z< -1||Math.abs(screenPoint.y)>1.3||Math.abs(screenPoint.x)>1.22){
    m.visible=false;return
   }
  }
  const watching=stage==='inspection'&&job.rush===undefined&&job.gathered
  rigUpdate(p,dt,false,watching?1:p.hx,watching?0:p.hz,!watching&&d>.001)
  m.scale.setScalar(.64*size)
 }
 function follow(dt){
  const last=trail.at(-1),h=Math.max(0,P.y-BALL_R-surfaceY(P.x,P.z))
  const ds=Math.max(Math.hypot(P.x-last.x,P.z-last.z),!P.grounded||last.h>.015?dt*1.9:0)
  if(ds>.012){
   job.s+=ds;trail.push({x:P.x,z:P.z,h,s:job.s})
   while(trail.length>2&&trail[1].s<job.s-11)trail.shift()
  }
  for(const p of mice){
   if(job.t<p.born)continue
   const s=job.s-p.lag
   let j=trail.length-2
   while(j>0&&trail[j].s>s)j--
   const a=trail[j],b=trail[j+1],t=clip((s-a.s)/(b.s-a.s))
   const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)
   const x=mix(a.x,b.x,t),z=mix(a.z,b.z,t)
   const off=p.side+.05*Math.sin(3*s)
   let u=x-(d>.001?dz/d:p.hz)*off,v=z+(d>.001?dx/d:p.hx)*off
   // Reuse the clearance for the same short stretch of trail.
   const lane=Math.sign(p.side)
   if(lane){
    a.clearance??={}
    if(a.clearance[lane]===undefined)a.clearance[lane]=!blocked(u,v,.15)
    if(!a.clearance[lane]){u=x;v=z}
   }
   const f=p.from?clip((job.t-p.born)/.97):1
   if(f<1){u=mix(p.from[0],u,f);v=mix(p.from[1],v,f)}
   walkMouse(p,u,v,mix(a.h,b.h,t)+1.7*f*(1-f),dt,Math.min(1,.1+3*f))
  }
 }
 function lead(dt,hud,say){
  job.t+=dt
  if(stage==='gather'){gather(dt,hud,say);return false}
  const left=dist(dest)
  goal=MISSIONS.target=dest
  if(!P.grounded&&!job.jump&&job.t>job.next){
   job.jump=true;say('Tiny legs, big hops!','joy');squeak()
  }
  follow(dt)
  ring.scale.setScalar(1+.08*Math.sin(clock*5))
  hud(mice.length+' mice  ·  Lead them to the inspection',mice.length/36)
  if(left>1.05||!P.grounded||job.count!==4)return false
  stage='inspection';ring.visible=false;goal=MISSIONS.target=null
  for(const p of mice)p.source=p.spawned?[p.m.position.x,p.m.position.z]:[P.x,P.z]
  P.yaw=Math.PI/2;squeak()
  return true
 }
 function trafficGap(c){
  if(stage!=='march'&&stage!=='gather'&&stage!=='inspection')return Infinity
  if(stage==='inspection'&&!c.alongX&&Math.abs(c.fixed-dest[0])<7){
   const before=(dest[1]-c.s)*c.dir-c.hA
   if(before>0&&before<22)return Math.max(0,before-6)
  }
  let gap=Infinity
  function check(x,z){
   if(Math.abs((c.alongX?z:x)-c.fixed)>c.hC+.6)return
   const d=((c.alongX?x:z)-c.s)*c.dir-c.hA
   if(d>-.25&&d<18)gap=Math.min(gap,Math.max(0,d-.72))
  }
  check(P.x,P.z)
  for(const p of mice)if(p.spawned)check(p.m.position.x,p.m.position.z)
  return gap
 }
 function react(p,dt){
  if((stage!=='march'&&!(stage==='gather'&&mice.length))||p.ch>=33)return
  const v=p.m.position
  if(Math.hypot(v.x-P.x,v.z-P.z)<3&&(!p.scareUntil||p.scareUntil<clock-5))p.scareUntil=clock+.58
  const t=(p.scareUntil-clock)/.58
  if(t>0&&t<1)v.y+=1.85*t*(1-t)
 }
 const officials=['Inspector','Fry Guys'].map(name=>shoeWearer(name))
 const opening=card(door,1.08,.77,160,114,(g,path)=>{
  path('M4 111Q0 7 76 6Q160 2 155 111Z','#765848',5)
  path('M20 111Q20 20 79 20Q137 15 138 111Z',ink,3)
  path('M27 23L37 35M76 7L77 20M120 34L131 23',null,3)
 },{billboard:false})
 opening.rotation.y=Math.PI/2
 function inspectors(age){
  const speaking=INTRO.ui.box.querySelector('b')?.textContent
  const run=job.flee===undefined?0:age-job.flee
  for(let i=0;i<2;i++){
   const a=officials[i],side=i?1:-1
   const x=dest[0]-.33+run,z=dest[1]+side*(1.93+run*3)
   const jump=Math.max(0,Math.sin(Math.PI*clip((age-.47-i*.28)*2)))*.45
   const body=a.body
   body.position.set(x,surfaceY(x,z)+jump,z);body.visible=true
   body.rotation.y=Math.atan2(cam.position.x-x,cam.position.z-z)
   Object.assign(a.shade,{x,z,jump})
   a.beginInk(body.position.distanceTo(cam.position))
   neighbourInk(a.ctx,i?'buyer':'surveyor',{time:clock,back:run>0,jump,step:run?Math.sin(run*17):0,talk:job.dialog&&!run&&speaking===body.name,weight:0,load:0})
   a.texture.needsUpdate=true
  }
 }
 function inspect(age,dt){
  job.gathered=age>2.54;inspectors(age);opening.visible=true
  for(let i=0;i<mice.length;i++){
   const p=mice[i]
   // Keep a moving crowd at the stoop until the player finishes reading.
   const enter=clip((age-i*.038)/1.16)
   const exit=job.rush===undefined?0:clip((age-job.rush-i*.028)/.93)
   if(exit===1){p.m.visible=false;continue}
   const col=i%9,row=Math.floor(i/9),angle=age*2+i*2.71
   const side=(col-4)*.57+.14*Math.cos(angle)
   const u=enter*enter*(3-2*enter)
   const x=mix(p.source[0],dest[0]+.37+row*.39+.11*Math.sin(angle),u)
   const z=mix(p.source[1],dest[1]+side,u)
   const h=.14*Math.max(0,Math.sin(age*6+i*3.68))+.16*Math.sin(exit*Math.PI)
   walkMouse(p,mix(x,door[0],exit),mix(z,door[1],exit),h,dt,1-clip((exit-.78)/.22))
  }
  if(age>1.1&&!job.dialog){
   job.dialog=true;squeak()
   const close=()=>{if(job)job.closed=true}
   INTRO.ui.play('blockInspection',close,{},null,close)
  }
  if(job.closed&&age>2.5&&job.rush===undefined){job.rush=age;squeak()}
  if(age-job.rush>1.08&&job.flee===undefined)job.flee=age
  if(age-job.flee>1){
   clearCrowd();stage='out';return true
  }
  return false
 }
 function clearCrowd(){
  dismiss();covers.forEach(resetCover)
  for(const a of officials)a.body.visible=false
  opening.visible=false
  for(const p of mice)scene.remove(p.m)
  mice.length=trail.length=0;job=null
 }
 function camera(phase,age){
  if(phase==='play'){
   // Keep the first rows in view. Free look and heading still drive the lens.
   const yaw=P.yaw+lookYaw,dx=Math.sin(yaw),dz=Math.cos(yaw)
   const u=clip(age/.8),f=u*u*(3-2*u)
   const ground=surfaceY(P.x,P.z),y=ground+2.98+(P.y-ground-BALL_R)*.46
   const pitch=clamp(-.49+lookPitch,-1.14,.54)
   const q=f<1&&cam.quaternion.clone(),v=f<1&&cam.position.clone()
   cam.position.set(P.x+dx*4.95,y,P.z+dz*4.95)
   cam.lookAt(cam.position.x-dx*Math.cos(pitch),y+Math.sin(pitch),cam.position.z-dz*Math.cos(pitch))
   if(f<1){cam.position.lerp(v,1-f);cam.quaternion.slerp(q,1-f)}
   return true
  }
  if(phase!=='inspection')return false
  const [x,z]=dest,y=surfaceY(x,z)
  cam.position.set(x+5.45,y+2.54,z+1.78)
  cam.lookAt(x-.18,y+.8,z)
  return true
 }
 function thanks(){
  stage='thanks';guide([P.x,P.z-1.02])
  const done=()=>{
   if(!busy())return
   if(preview){missionStop();MH.toast('Block saved! Test complete.')}
   else{save(3);missionDone(id,'The tree is safe!')}
  }
  INTRO.ui.play('blockThanks',done,{},null,done)
 }
 MH.onStep(dt=>{
  clock+=dt
  const active=busy(),show=!venue.testing&&(available()||active)
  construction(!venue.testing&&beat!==3&&(beat!==0||!!show))
  sign.visible=boards.visible&&!INTERIOR.on
  victory.visible=!venue.testing&&beat===3&&!INTERIOR.on
  if(stage==='plan'||stage==='idle'&&show&&!MISSIONS.active&&!P2.running&&beat===0&&near(notice,14))guide(pigeon)
  else if(stage!=='thanks')freeBird()
  if(ownsBird)INTRO.bird.speaking=INTRO.ui.box.style.display==='block'&&INTRO.ui.box.querySelector('b')?.textContent==='Pigeon'
  const seeking=active&&stage==='seek'&&!joined
  for(let i=0;i<dirt.length;i++){
   dirt[i].visible=seeking&&beat===1&&!INTERIOR.on&&!WEATHER.dirty()
   if(dirt[i].visible&&near(piles[i],.46)&&P.grounded){
    dirt[i].visible=false;WEATHER.soil(0);MH.toast('Phew! Now the King will see you.')
   }
  }
  for(const c of sites){
   showBin(c,(seeking||stage==='search')&&!INTERIOR.on&&collecting()&&!((beat-4)&c.bit))
   if(c.m.visible)dive.wisp(c.m,clock+c.index)
  }
  if(seeking)updateSeek()
  if(stage==='seek'&&reunion()) covers[0].base.visible=covers[0].lid.visible=!INTERIOR.on
  if(!joined){
   const inside=onboard()&&beat===1&&WEATHER.dirty()&&(seeking||stage==='subwayTalk')
   const parent=inside?INTERIOR.scene:scene
   if(king.rig.body.parent!==parent)parent.add(king.rig.body)
   king.home=inside?throne:kingHome
   king.floorY=inside?INTERIOR.O.y:undefined
   if(inside||seeking&&reunion()&&!INTERIOR.on&&near(kingHome,35))LEND.paintGuest(king)
   else king.rig.body.visible=false
  }
 })
 MH.onTap(ray=>{
  if(!trainCalled()||!INTERIOR.room.boardable||!near(boarding,3.5)||INTERIOR.busy||!P.grounded)return false
  if(!ray.intersectObject(INTERIOR.room.royalDoor).length)return false
  board();return true
 })
 const oldMap=P2.drawMap
 P2.drawMap=()=>{
  oldMap?.()
  if(stage==='gather'){
   for(const c of remainingCovers())drawMapMark({x:c.pt[0],z:c.pt[1],icon:'manhole'})
   return
  }
  if(busy()&&collecting()){
   for(const c of remaining())drawMapMark({x:c.pt[0],z:c.pt[1],icon:'cheese',label:c.tag})
   return
  }
  const pt=goal||(available()&&beat!==3&&!MISSIONS.active?notice:null)
  if(pt&&!INTERIOR.on)drawMapMark({x:pt[0],z:pt[1],icon:'bag',label:'Save the Block'})
 }
 function facePoint(pt,d=2.25,yaw=0){
  const q=clear(pt[0]+Math.sin(yaw)*d,pt[1]+Math.cos(yaw)*d)
  jumpTo(q,Math.atan2(q[0]-pt[0],q[1]-pt[1]))
 }
 function test(skip,cheese=false,royal=false){
  if(!outdoors()||P2.running||MISSIONS.active||P2.deliveryOn()||P2.stage==='test'||BLOOM.active()||talk!==null||WARDROBE.ride||WARDROBE.sheet){
   MH.toast('Return to the shoes outside first.');return
  }
  preview={pt:[P.x,P.z],yaw:P.yaw,look:lookYaw,pitch:lookPitch,beat,dirty:WEATHER.shoeIndex(),intro:INTRO.stage!=='done',state:MISSIONS.byId[id].state}
  if(preview.intro)INTRO.pauseForTest()
  beat=royal?1:cheese?4:skip?2:0;brake();WEATHER.soil(skip?0:-1)
  if(cheese||royal){missionStart(id);shortcut()}else if(skip){jumpTo(start,king.yaw);missionStart(id)}else facePoint(notice,3.12,Math.PI/2)
 }
 function shortcut(){
  if(stage==='seek'){
   if(INTERIOR.busy)return
   if(INTERIOR.on){
    if(!platform()||beat!==1||!WEATHER.dirty()){leaveRoom();return}
    jumpTo(boarding,0);P.y=INTERIOR.O.y+BALL_R
   }else if(collecting()){const c=closest();jumpTo(c.relocated?[c.pt[0]+1.8,c.pt[1]]:c.entry,-Math.PI/2)}
   else if(reunion())jumpTo(start,king.yaw)
   else if(beat===1&&!WEATHER.dirty())facePoint(piles[0],1.24)
   else if(station)enterRoom('subway',{x:station.x+station.nx*1.3,z:station.z+station.nz*1.3,yaw:Math.atan2(station.nx,station.nz),pitch:.25})
  }else if(stage==='gather'){
   if(!job.open){
    const [x,z]=nextCover().pt
    // Keep the cover beside the silhouette when jumping to a test location.
    for(const side of [-1,1,0]){
     if(blocked(x+side*1.03,z+2.1,.28))continue
     jumpTo([x+side*1.03,z+2.1],0);break
    }
   }
  }else if(stage==='march'){
   jumpTo([dest[0],dest[1]+6],0)
   marchReset()
  }
 }
 function marchReset(){
  clearCrowd();march(true)
 }
 /*VENUE*/
 function tasks(panel){
  const add=(el,text,parent=panel,cls='')=>{
   const a=document.createElement(el);a.className=cls;a.textContent=text;parent.appendChild(a);return a
  }
  if(venue.active())return venue.tasks(panel,add)
  add('h3','Chapter 1 · Save the Block')
  const row=add('div','',panel,'row bloomTest')
  const action=(label,fn)=>{
   const b=add('button',label,row,'go')
   b.onclick=()=>{panel.style.display='none';fn()}
   b.disabled=!preview&&!busy()&&!!(MISSIONS.active||P2.running)
  }
  row.style.flexWrap='wrap'
  add('span',preview?'Chapter test':busy()?'In progress':beat===BAR?'Rejoin the King':['Pigeon’s tree','Find the King','Rejoin the King','Tree saved'][beat]||'Find the cheese',row)
  if(preview){
   if(['seek','gather','march'].includes(stage)){
    const label=stage==='march'?'Near inspection':stage==='gather'?'Next manhole':
     onboard()?'To platform':INTERIOR.on?(!platform()||beat!==1||!WEATHER.dirty()?'Outside':'To train'):
     collecting()?'Next dumpster':reunion()?'To gate':beat===1&&!WEATHER.dirty()?'To poop':'To subway'
    action(label,shortcut)
   }
   action('End test',()=>busy()?missionStop():stop())
  }else if(busy())action('Stop',missionStop)
  else{
   if(beat!==0&&beat!==3&&available()&&!BLOOM.active()&&talk===null)action('Resume',()=>missionStart(id))
   action('Start test',()=>test(false));action('Royal Express',()=>test(true,false,true));action('Cheese hunt',()=>test(true,true));action('Mouse march',()=>test(true))
  }
  if(!preview&&!busy())venue.tasks(panel,add)
  return !!preview||busy()
 }
 return {dumpsters:sites,buildDumpster:dive.build,tasks,callout,reset,showTools,get hasCrowbar(){return ownsBar()},disembark,get trainCalled(){return trainCalled()},accept,march,lead,inspect,camera,thanks,trafficGap,react,get marching(){return stage==='march'||stage==='gather'},get locked(){return venue.locked||slide.open||stage==='search'||stage==='plan'||stage==='subwayTalk'},get testing(){return venue.testing||!!preview}}
})()
