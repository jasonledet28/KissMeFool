// Ollie's board is borrowed only for the duration of each lesson.
globalThis.SKATE_LESSONS=(()=>{
 const id='skate.lessons', park=M_PHYS.SK, x=(park.x0+park.x1)/2
 const street=SZ[SZ.length-1], walk=street+SW_OFF_S, east=-Math.PI/2
 const ollie={key:'skater',name:'Ollie',title:'Sidewalk basics',hint:'Skatepark',rig:shoeWearer('Ollie'),
   get holdBoard(){return !loan&&!owned()},
   home:[x,walk+.36],start:[x,walk-.48],yaw:east,paint:-1}
 const start=[x,street], north=SZ[SZ.length-2]
 const course=[[AVE[1],street],[AVE[1],north],[x,north],[AVE[0],north],[AVE[0],street],start]
 const limit=85
 let progress=MH.load(id,{stage:0,day:1}),phase='',loan=null,parked,issuing=false,goal,arrow,circle
 let task=0,remaining=0,started=false,caption=''
 const owned=()=>progress.stage===3
 // Temporary playtest access never changes the saved lesson or reward.
 const freeRideTest=true
 const ready=()=>DAY.day>=progress.day
 const active=()=>!!phase
 const paused=()=>tasksPanel.style.display==='block'||mapBox.classList.contains('big')||document.hidden||state!=='play'
 function save(stage){
   progress={stage,day:DAY.day+(stage<3?1:0)}
   MH.save(id,progress)
 }
 function reset(){
   if(active())missionStop()
   progress={stage:0,day:1};MH.save(id,progress);MH.save('done.'+id,false)
   MISSIONS.byId[id].state='idle'
 }
 function target(pt,radius){
   if(arrow){MH.remove(arrow);arrow.geometry.dispose();arrow.material.map.dispose();arrow.material.dispose();arrow=null}
   circle?.dispose();circle=null;goal=MISSIONS.target=pt
   if(!pt)return
   arrow=MH.marker(...pt)
   circle=landingCircle(...pt,radius)
 }
 function place([x,z],yaw){
   inp.F=inp.B=inp.L=inp.R=inp.J=false;lookYaw=lookPitch=tiltKey=0
   Object.assign(P,{x,z,yaw,y:surfaceY(x,z)+BALL_R,vy:0,jumping:false,grounded:true})
 }
 function borrow(){
   loan=RIDES.find(v=>v.kind==='skate'&&!v.m.userData.editHidden)
   if(!loan){missionStop();MH.toast('Restore a skateboard in the world editor first.');return false}
   parked=[loan.x,loan.z,loan.m.rotation.y,loan.editScale]
   issuing=true
   try{RIDE_API.mount(loan)}finally{issuing=false}
   if(WARDROBE.ride!==loan){missionStop();return false}
   return true
 }
 function giveBack(){
   if(!loan)return
   if(WARDROBE.ride===loan)RIDE_API.dismount()
   loan.updatePose(...parked);loan=null
 }
 function stop(){
   if(!active())return
   clearPreview();target(null);giveBack()
   if(phase==='basic')LEND.returnGuest()
   else {INTRO.ui.hush();P2.running=false}
   ollie.speaking=false;phase='';caption=''
 }
 function speak(key,done=missionStop){
   phase='talk';missionHud(null);ollie.speaking=true
   place([x,walk-1.15],Math.PI)
   INTRO.ui.play(key,()=>{ollie.speaking=false;done()},{},null,missionStop)
 }
 function startLesson(){
   task=0;P2.running=true
   if(!ready()){speak('skaterTomorrow');return}
   if(!progress.stage){phase='basic';LEND.borrow(ollie);return}
   if(progress.stage===1)speak('skaterPark',()=>{
     place([x,park.z0+1.6],Math.PI)
     phase='park';if(!borrow())return
     missionHud('Ollie  ·  Park tricks','Jump, then tap Jump again in the air for a kickflip.')
   })
   else if(progress.slalom)speak('skaterRace',race)
   else speak('skaterSlalom',()=>slalom())
 }
 function basics(dt,hud,say){
   if(!loan)return false
   if(Math.abs(P.z-walk)>1.65||P.x<x-3||P.x>x+14){
     loan.motion.speed=0;place(ollie.start,east);task=0;target([x+7,walk-.48],.85);say('Stick to the sidewalk!');return false
   }
   if(!task&&circle.contains()){target(null);task++;say('Nice! Now brake.')}
   else if(task===1&&P.grounded&&Math.abs(loan.motion.speed)<.3){task++;say('Pop it up!')}
   if(task===3){giveBack();save(1);return true}
   hud(['Hold Forward and ride into the circle.','Press Back to slow down and stop.','Tap Jump and land an ollie.'][task],task/3)
   return false
 }
 function inPark(){return P.x>park.x0&&P.x<park.x1&&P.z>park.z0&&P.z<park.z1}
 function land(trick){
   if(!loan||WARDROBE.ride!==loan)return
   if(phase==='basic'&&task===2&&Math.abs(P.z-walk)<1.65)task++
   if(phase==='park'&&inPark()&&trick===['Kickflip','Spin'][task])task++
 }
 // Eastbound on Montgomery Place. Score the crossing of each trunk's plane,
 // not proximity to a marker, so a skipped tree cannot be recovered by reversing.
 const drill='skate.slalom',seconds=18,treeCount=8
 let gates=[],previous,preview
 function clearPreview(){preview?.dispose();preview=null}
 function gatePoint(i){
   const tree=gates[i]
   return [tree.x,tree.z+(i%2?.88:-.88)]
 }
 function showGate(){
   clearPreview()
   target(gatePoint(task),.52)
   if(task+1<gates.length){
     preview=landingCircle(...gatePoint(task+1),.51)
     preview.mesh.material.color.set('#ffe4a4')
     preview.mesh.material.opacity=.65
   }
 }
 function slalom(reason=''){
   const curb=SZ[1]+RD_HALF_S+.5
   gates=playTreeSolids.filter(t=>t.x>AVE[1]+RD_HALF_A&&t.x<AVE[2]-RD_HALF_A&&Math.abs(t.z-curb)<.4&&solids.includes(t))
    .sort((a,b)=>a.x-b.x).slice(0,treeCount)
   if(gates.length!==treeCount){missionStop();MH.toast('Restore the Montgomery Place trees to run the slalom.');return}
   phase='slalom';task=0;started=false;remaining=seconds
   previous=gatePoint(0);previous[0]-=3.7
   place(previous,east)
   if(!borrow())return
   showGate()
   missionHud('Ollie  ·  Tree slalom', (reason?reason+' · ':'')+'Push off · 8 trees in 18s · Left first')
 }
 function weave(dt){
   if(!started&&Math.hypot(P.x-previous[0],P.z-previous[1])<.12)return
   started=true;remaining-=dt
   function retry(message){
     globalThis.lacesPlaytest?.mission(drill,'start')
     target(null);clearPreview();giveBack();slalom(message)
   }
   if(remaining<=0){retry('Time’s up');return}
   const tree=gates[task],dx=P.x-previous[0]
   if(P.x>=tree.x&&dx>0){
     const u=(tree.x-previous[0])/dx
     const z=previous[1]+(P.z-previous[1])*u
     const offset=(z-tree.z)*(task%2?1:-1)
     if(offset<.4||offset>1.42||!P.grounded){retry('Missed tree '+(task+1));return}
     globalThis.gameSound?.hit('jump')
     if(++task===treeCount){
       target(null);clearPreview();giveBack()
       if(MISSIONS.active?.id===drill){
         missionDone(drill,'All eight trees! '+(seconds-remaining).toFixed(1)+'s');return
       }
       progress={...progress,slalom:true};MH.save(id,progress)
       speak('skaterRace',race);return
     }
     showGate()
   }
   previous[0]=P.x;previous[1]=P.z
   if(arrow)arrow.visible=!MH.near(...goal,1.1)
   MH.hud('Tree '+(task+1)+' / '+treeCount+' · '+(task%2?'Right →':'← Left')+' · '+Math.ceil(remaining)+'s')
 }
 missionRegister({id:drill,group:'Physical Activity',title:'Tree slalom',desc:'Weave past all eight trees on Montgomery Place in 18 seconds.',
   available:()=>!active()&&!INTERIOR.on&&!INTERIOR.busy&&!P2.running&&!P2.deliveryOn()&&!WARDROBE.ride&&(freeRideTest||owned()),
   start(){P2.running=true;slalom()},stop,frame})
 function race(){
   place(start,east);phase='race';task=0;remaining=limit;started=false
   if(!borrow())return
   target(course[0],2.6)
   missionHud('Ollie  ·  City lap','Push off to start · 6 circles in '+limit+' seconds')
 }
 function frame(dt){
   if(paused())return
   circle?.pulse()
   if(loan&&(WARDROBE.ride!==loan||INTERIOR.on)){missionStop();return}
   if(phase==='slalom'){weave(dt);return}
   if(phase==='park'){
     if(P.x<park.x0-2||P.x>park.x1+2||P.z<park.z0-2||P.z>park.z1+2){
       loan.motion.speed=0;place([x,park.z0+1.6],Math.PI);MH.toast('Keep the loaner in the park.')
     }
     if(task===2){giveBack();save(2);speak('skaterParkDone');return}
     const text=!inPark()?'Ride back inside the skatepark.':task?'Turn in the air and tap Jump again to land a spin.':'Jump, then tap Jump again in the air for a kickflip.'
     if(text!==caption){MH.hud(text);caption=text}
   }
   if(phase!=='race')return
   if(!started&&Math.hypot(P.x-x,P.z-street)<.12)return
   started=true;remaining-=dt
   if(remaining<=0){target(null);giveBack();speak('skaterRetry');return}
   if(circle.contains()){
     target(null)
     if(++task===course.length){
       const gift=loan;giveBack();save(3)
       gift.updatePose(x+.84,walk-.72,east)
       speak('skaterGift',()=>missionDone(id,'Ollie’s old board is yours!'));return
     }
     globalThis.gameSound?.hit('jump');target(course[task],2.6)
   }
   const text='Circle '+(task+1)+' of '+course.length+'  ·  '+Math.ceil(remaining)+'s left'
   if(text!==caption){MH.hud(text);caption=text}
 }
 function callout(){
   if(active()||owned()||MISSIONS.active||P2.running||P2.deliveryOn()||WARDROBE.ride||!P.grounded||
      !ollie.rig.body.visible||!MH.near(...ollie.home,2.4))return
   return {key:'skater',obj:ollie.rig.body,off:1.52,onSelect:()=>missionStart(id)}
 }
 MH.onStep(()=>{
   if(phase==='basic')return
   if(INTERIOR.on||!P2.coinsOn||Math.hypot(cam.position.x-x,cam.position.z-walk)>90)ollie.rig.body.visible=false
   else LEND.paintGuest(ollie)
 })
 missionRegister({id,group:'Physical Activity',title:'Skate lessons',desc:'Meet Ollie at the skatepark to earn his old board.',
   available:()=>!owned()&&!active()&&!INTERIOR.on&&!INTERIOR.busy&&!P2.running&&!P2.deliveryOn()&&!WARDROBE.ride,
   progressText:()=>owned()?'Board earned':!ready()?'Return on day '+progress.day:['Sidewalk basics','Park tricks',progress.slalom?'City lap':'Tree slalom'][progress.stage],
   start:startLesson,stop,frame})
 return {active,owned,canRide:()=>freeRideTest||owned(),callout,reset,land,basics,get issuing(){return issuing},
   hold:()=>active()&&(phase==='talk'||paused()),
   begin(){if(borrow())target([x+7,walk-.48],.85)},
   basicsDone(){INTRO.ui.play('skaterThanks',missionStop)},
   map(){
     if(goal)drawMapMark({x:goal[0],z:goal[1],icon:'lesson',label:phase==='slalom'?'Tree '+(task+1):phase==='race'?'Circle '+(task+1):'Sidewalk'})
     else if(!owned()&&!active())drawMapMark({x,z:ollie.home[1],icon:'lesson',label:ready()?'Ollie · Skate lessons':'Ollie · Day '+progress.day})
   }}
})()
