// The dashboard and local iOS incident log receive built-in game labels only,
// never coordinates, edited names or dialogue.
;(()=>{
 const dashboard=window.playtestDashboard
 if(!dashboard||typeof AVE_NAMES==='undefined')return
 const record=dashboard.record,device=window.lacesDeviceFamily||'Mac'
 const diagnostics={memoryWarning:'warnings',webTermination:'terminations',crash:'crashes'}
 window.addEventListener('laces-diagnostic',({detail})=>{
  if(detail&&Object.hasOwn(diagnostics,detail.type)&&Number.isSafeInteger(detail.count)&&detail.count>0)
   record('diagnostics',{device,[diagnostics[detail.type]]:detail.count})
 })
 const missionNames={
  'find.tooth':'Missing Tooth','find.bottle':'Message in a Bottle','collect.decor':'Shoe Decorations',
  'collect.photo':'Graffiti Photos','custom.villager':'In Your Shoes','custom.sheet':'Bedsheet Ghost',
  'custom.shoes':'Different Shoes','custom.socks':'Fun Socks','ride.scooter':'Scooter','ride.skate':'Skateboard',
  'ride.bike':'Bike','ride.wagon':'Wagon','jobs.delivery':'Food Deliveries','jobs.meters':'Parking Meters',
  'jobs.cross':'Crossing Guard','jobs.pigeons':'Protect the Pizza','jobs.airbnb':'Host Guests',
  'jobs.dogwalk':'Dog Walker','phys.track':'Track Mile','phys.marathon':'Marathon Training',
  'phys.rope':'Jump Rope','phys.skatepark':'Skatepark','sports.soccer':'Soccer','subway.explore':'Subway',
  'cleanup.gum':'Gum Cleanup','cleanup.tag':'Tag Cleanup','hunt.pets':'Missing Pets',
  'hunt.butterfly':'Butterfly Chalk','art.spritz':'Earn Your Colors','art.fiveWalls':'Paint Brooklyn',
  'art.museum':'Museum Square','chapter.block':'Save the Block','chapter.venue':'The Underground',
  'bloom.city':'City Run','bloom.run':'Track Run with Mrs. Bloom','cleaning.gus':'Gum Busters',
  'skate.slalom':'Tree Slalom','skate.lessons':'Skate Lessons'
 }
 const rooms={treehouse:'Treehouse',cinema:'Prospect Cinema',parlour:'Brownstone',apartment:'Apartment',
  arcade:'Arcade',soda209:'209 Soda Station',sole:'Foot Rocker',gallery:'Gallery',venue:'The Underground',
  museumPlaza:'Museum Plaza',museumHall:'Museum',subway:'Subway Station',royalCar:'Royal Express',
  arena:'Arena',skateShop:'Gnarly Skates',antiqueShop:'Antiques',socksShop:'Sock Hole'}
 const grid=AVE_NAMES.flatMap(a=>STREETS.map(s=>a+' / '+s))
 const catalog=grid.concat(['Prospect Park','West Pier','Dog Beach','Cemetery'])
 function nearest(value,centers){
  let best=0
  for(let i=1;i<centers.length;i++)if(Math.abs(value-centers[i])<Math.abs(value-centers[best]))best=i
  return best
 }
 function area(x,z){
  if(x>=PARK_XW)return 'Prospect Park'
  if(z>=BEACH_Z0&&x<=BEACH_X1)return 'Dog Beach'
  if(z>=CEM_Z&&x>=CEM_X0&&x<=CEM_X1)return 'Cemetery'
  if(x<=WEST_FENCE_X)return 'West Pier'
  return grid[nearest(x,AVE)*STREETS.length+nearest(z,SZ)]
 }
 let running=false,ready=false,loaded=false,previous=0,frames=0,elapsed=0,slow=0,worst=0
 let current='',point='',lastRoom='',lastArea='',nextSample=0
 let version='',place='',changing=false
 const roomName=key=>rooms[key]||globalThis.INTERIOR?.rooms?.[key]?.playtestLabel||
  (typeof ROOM_DEFS!=='undefined'&&ROOM_DEFS[key]?.playtestLabel)||'Other interior'
 function location(phase,from,to){
  if(!running||!version)return
  try{window.webkit?.messageHandlers?.lacesLocation?.postMessage({version,phase,from,to})}
  catch{} // Diagnostics must never prevent a doorway or train swap.
 }
 // Post before the iris closes, so allocation failures still leave a destination.
 function transition(phase,key,exit){
  if(!running)return
  const from=INTERIOR.on?roomName(INTERIOR.roomKey):area(P.x,P.z)
  const to=key?roomName(key):exit?area(exit.x,exit.z):'Street'
  place=from;changing=true
  location(phase,from,to)
 }
 function playing(name){
  if(!changing&&place===name)return
  location('playing',place,name)
  place=name;changing=false
 }
 const interrupted=new Set()
 function flush(){
  if(frames)record('frames',{count:frames,ms:elapsed,drops:slow,worstMs:worst})
  frames=elapsed=slow=worst=0
 }
 function pause(){flush();previous=0}
 function milestone(step){if(running)record('onboarding',{step})}
 function activity(name){if(running)record('activity',{name})}
 function mission(id,action){
  if(!running||!Object.hasOwn(missionNames,id))return
  const name=missionNames[id]
  if(action==='start'){
   if(interrupted.delete(id)||current===id)action='retry'
   current=id;point='Start'
  }else{
   if(current!==id)return
   if(action==='abandon'||action==='failed')interrupted.add(id)
   current=''
   if(action==='failed')return
  }
  record('mission',{name,action,point})
 }
 function end(){
  if(!running)return
  if(current)mission(current,'abandon')
  pause();record('end');running=false
 }
 function start(data,build){
  end()
  if(data.streetPreview||data.lineup||window.studySync)return
  running=true;ready=loaded=false;previous=nextSample=0;lastArea=lastRoom='';interrupted.clear()
  version=build;place='';changing=false
  record('start',{device,blocks:catalog,onboarding:data.mode==='wire'})
 }
 function frame(){
  if(!running||!ready||document.hidden||dashboard.isOpen())return
  if(window.labEditing){previous=0;return}
  const now=performance.now()
  if(!loaded){
   // Navigation start includes the local HTML, art decode and shader setup.
   loaded=true;record('load',{ms:now})
  }
  if(previous){
   const dt=now-previous
   if(dt>0){frames++;elapsed+=dt;worst=Math.max(worst,dt);if(dt>=50)slow++}
   if(elapsed>=2000)flush()
  }
  previous=now
  const room=INTERIOR.on?INTERIOR.roomKey:''
  if(room!==lastRoom){
   lastRoom=room
   if(room){
    const name=roomName(room)
    record('building',{name})
    if(room==='treehouse')milestone('treehouse')
   }
  }
  if(room&&!INTERIOR.busy&&(changing||!place||place!==roomName(room)))playing(roomName(room))
  if(!room&&(changing||now>=nextSample)&&!INTERIOR.busy){
   nextSample=now+350
   const name=area(P.x,P.z)
   playing(name)
   if(!globalThis.INTRO?.hold&&name!==lastArea){lastArea=name;record('block',{name})}
  }
 }
 function open(){
  if(!running||!loaded||dashboard.isOpen()||window.labEditing||document.querySelector('dialog[open]'))return
  pause()
  window.dispatchEvent(new Event('blur'))
  shoeStick.release();shoeStick.digital.clear()
  dashboard.open()
 }
 window.openPlaytestDashboard=open
 window.addEventListener('playtest-closed',()=>{previous=0})
 document.addEventListener('visibilitychange',pause,true)
 window.addEventListener('pagehide',event=>{if(event.persisted)pause();else end()},true)
 window.addEventListener('keydown',e=>{
  if(e.code==='KeyP'&&e.shiftKey&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.target.closest?.('input,textarea,[contenteditable]')){
   e.preventDefault();e.stopImmediatePropagation()
   if(dashboard.isOpen())dashboard.close();else open()
  }
 },true)
 // The watch is available in free play. The native two-finger shortcut also
 // works during the tutorial, when the watch is hidden.
 const button=document.createElement('button')
 button.id='playtestWatch';button.textContent='Playtest';button.type='button'
 button.onclick=e=>{e.stopPropagation();open()}
 if(window.lacesDeviceFamily){
  const opening=button.cloneNode(true)
  opening.id='playtestOpening';opening.onclick=button.onclick
  document.body.append(opening)
 }
 const css=document.createElement('style')
 css.textContent='#playtestWatch,#playtestOpening{display:none} #mapBox.big #playtestWatch,body.opening:has(#storyIris[hidden]) #playtestOpening{display:block;position:fixed;left:max(42px,var(--ui-side));bottom:max(42px,var(--ui-bottom));height:44px;padding:0 16px;border:2px solid #241f1b;border-radius:24px;background:#fff9e9;color:#241f1b;font:bold 16px Nunito,sans-serif;cursor:pointer;pointer-events:auto} body.opening #playtestOpening{bottom:auto!important;top:max(42px,env(safe-area-inset-top));z-index:10001}'
 document.head.append(css);mapBox.append(button)
 window.lacesPlaytest={start,ready(){ready=true},frame,mission,activity,milestone,end,transition,
  checkpoint(done){if(current&&Number.isInteger(done))point='Step '+(done+1)},
  riding(kind){activity(({skate:'Skateboarding',scooter:'Scooter',bike:'Cycling',wagon:'Wagon'})[kind])},
  table(kind){activity(({chess:'Chess',checkers:'Checkers',dominoes:'Dominoes'})[kind])}
 }
})()
