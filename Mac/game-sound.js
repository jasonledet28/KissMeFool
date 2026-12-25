globalThis.gameSound=(()=>{
 /*SOUND_SHARED*/
 let mix,files={},bed=null,showPlayer=null,showing=false,active='',ready=false,blocked=false
 const voices=new Set(),markerPlayers=new Map()
 function primeMarkers(){
  markerPlayers.clear()
  const gum=cue(mix,'gum').id
  if(source(gum))markerPlayers.set(gum,new Audio(source(gum)))
  const lists=[markersFor(mix,knifeTrack),...Object.values(mix?.markers||{})]
  for(const list of lists)for(const m of list)for(const id of m.ids){
   if(!markerPlayers.has(id)&&source(id))markerPlayers.set(id,new Audio(source(id)))
  }
 }
 const source=id=>stockAudio[id]?.url||files[id]
 function stop(a){if(a){a.pause();a.removeAttribute('src');a.load()}}
 function start(a){
  a.play().catch(e=>{if(e.name==='NotAllowedError'&&(a===bed||a===showPlayer))blocked=true})
 }
 function locationCue(){
  if(INTERIOR.on&&INTERIOR.roomKey==='subway'&&INTERIOR.room?.boombox)return 'boombox'
  const night=globalThis.DAY&&(DAY.t>=1200||DAY.t<360)
  const areas=INTERIOR.on?[INTERIOR.roomKey,'indoors']:(P.z>=BEACH_Z0?['beach']:[])
  if(night)areas.push('night')
  return areas.find(k=>Object.hasOwn(cues.music,k)&&(cue(mix,k).id||cue(mix,k).muted))||'brooklyn'
 }
 // Measure the show on the same clock as its audio, even on slow frames.
 let showStart=0,pausedAt=null
 const showTime=()=>((pausedAt??performance.now())-showStart)/1000
 function tick(){
  if(!ready)return
  const suspended=document.hidden||window.labEditing
  if(showing){
   if(suspended||typeof invBigEl!=='undefined'&&invBigEl.open||globalThis.beachStudio?.open){
    if(pausedAt===null){pausedAt=performance.now();showPlayer?.pause()}
   }else if(pausedAt!==null){
    showStart+=performance.now()-pausedAt;pausedAt=null
    if(showPlayer)start(showPlayer)
   }
   return
  }
  if(suspended){if(bed&&!bed.paused){bed.pause();active=""}return}
  const k=locationCue()
  if(active===k)return
  const id=cue(mix,k).id, volume=gain(mix,k)
  if(!id||!volume||!source(id)){stop(bed);bed=null}
  else {
   if(!bed||id!==cue(mix,active).id){
    stop(bed);bed=new Audio(source(id));bed.loop=true
   }
   bed.volume=volume
   if(bed.paused)start(bed)
  }
  active=k
 }
 function ui(k){
  const r=uiCue(mix,k)
  hit(k,r,r.muted?0:r.level*(mix?.ui??100)/10000)
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('button,[data-sound]')
  if(!b||b.disabled||b.closest('#pocketButton,#pocketClose,#mapClose'))return
  ui(b.dataset.sound||(b.closest('.watchApps')?'section':b.closest('#pocketContents')?'item':'button'))
 },true)
 function markers(key,from,to){
  const list=markersFor(mix,key)
  const fire=m=>fireMarker(mix,m,(id,volume,rate)=>hit(null,{id},volume,rate))
  if(to<from){crossed(list,from,Infinity,fire);from=-1}
  crossed(list,from,to,fire)
 }
 function knife(previous,current){
  markers(knifeTrack,(previous+knifeStartOffset)*24,(current+knifeStartOffset)*24)
 }
 function hit(k,{id}=cue(mix,k),volume=gain(mix,k),rate=1){
  if(!ready||document.hidden||window.labEditing)return
  if(!volume||!source(id))return
  if(voices.size>=8){const oldest=voices.values().next().value;voices.delete(oldest);stop(oldest)}
  const primed=(k===null||k==='gum')&&markerPlayers.get(id)
  const a=primed&&primed.paused&&primed.hasAttribute('src')?primed:new Audio(source(id))
  if(a.currentTime)a.currentTime=0
  a.volume=volume;a.preservesPitch=false;a.playbackRate=rate;voices.add(a)
  a.onended=a.onerror=()=>voices.delete(a)
  a.play().catch(()=>voices.delete(a))
 }
 function show(room,set){
  showStart=performance.now();pausedAt=null
  showing=true;bed?.pause();stop(showPlayer);showPlayer=null
  const k=room?'opening':'streetShow',id=cue(mix,k).id
  if(!gain(mix,k)||!source(id))return
  showPlayer=new Audio(source(id));showPlayer.volume=gain(mix,k)
  if(id==='venue'&&!room)showPlayer.currentTime=set*7
  showPlayer.loop=true;start(showPlayer)
 }
 function stopShow(){
  if(!showing)return
  stop(showPlayer);showPlayer=null;showing=false
  tick();if(bed?.paused&&!document.hidden&&!window.labEditing)start(bed)
 }
 function clear(){
  ready=false;stop(bed);stop(showPlayer);bed=showPlayer=null;active='';showing=blocked=false
  voices.forEach(stop);voices.clear()
 }
 function configure(data){
  clear();mix=data.sound;files={}
  for(const f of mix?.files||[])if(audioData(data.audioFiles?.[f.id]))files[f.id]=data.audioFiles[f.id]
  primeMarkers();ready=true
 }
 function retry(){if(blocked&&!window.labEditing&&!document.hidden&&(!showing||pausedAt===null)){blocked=false;const a=showing?showPlayer:bed;if(a?.paused)start(a)}}
 for(const ev of ['pointerdown','keydown'])window.addEventListener(ev,retry)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){voices.forEach(stop);voices.clear();tick()}
  else tick()
 })
 window.addEventListener('pagehide',clear)
 return {configure,tick,hit,ui,knife,markers,show,showTime,stopShow}
})()
