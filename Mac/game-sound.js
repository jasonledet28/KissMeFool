globalThis.gameSound=(()=>{
 /*SOUND_SHARED*/
 let mix,files={},bedId='',bed=null,showPlayer=null,showing=false,active='',ready=false,blocked=false
 const voices=new Set(),markerPlayers=new Map()
 let foot=0,lastStep=-Infinity,bypass=true,showRoute=null,showOffset=0,royalPause=null
 // A decoded buffer can be played repeatedly and overlapped without a
 // seek, rate change or a new media player on each footfall.
 const bank=/*FOLEY_BANK*/{},buffers=new Map()
 let context=null,effectsPaused=true,generation=0,primedEffects=false
 function loadEffect(id){
  if(!context)return null
  if(buffers.has(id))return buffers.get(id)
  const encoded=bank[id]||(['gum','knife','mice'].includes(id)&&stockAudio[id].url.split(',')[1])
  if(!encoded)return null
  try{
   const raw=atob(encoded),bytes=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
   const loading=context.decodeAudioData(bytes.buffer).catch(()=>null)
   buffers.set(id,loading)
   return loading
  }catch{return null}
 }
 function warm(id){
  if(source(id)&&!loadEffect(id)&&!markerPlayers.has(id))markerPlayers.set(id,new Audio(source(id)))
 }
 function roomForVoice(){
  if(voices.size<8)return
  const oldest=voices.values().next().value;voices.delete(oldest);oldest.pause()
 }
 function playBuffer(buffer,volume,rate,tug){
  const src=context.createBufferSource(),level=context.createGain()
  src.buffer=buffer;src.playbackRate.value=rate;level.gain.value=volume
  const at=context.currentTime+(tug?.delay??0)
  if(tug){
   src.playbackRate.setValueAtTime(rate,at)
   src.playbackRate.exponentialRampToValueAtTime(tug.end,at+tug.slide)
  }
  src.connect(level);level.connect(context.destination)
  const voice={pause(){src.stop()}}
  src.onended=()=>{voices.delete(voice);src.disconnect();level.disconnect()}
  roomForVoice();src.start(at);voices.add(voice)
 }
 // Short bursts of dry, high-passed noise through the Sneaker steps mix.
 let leafBuffer
 function leafCrunch(){
  if(!ready||effectsPaused||document.hidden||window.labEditing||context?.state!=='running')return
  const volume=gain(mix,'step')
  if(!volume)return
  if(!leafBuffer){
   const hz=context.sampleRate
   leafBuffer=context.createBuffer(1,Math.ceil(.126*hz),hz)
   const samples=leafBuffer.getChannelData(0)
   let prev=0,seed=921
   for(let i=0;i<samples.length;i++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    const noise=seed/2147483648-1,t=i/hz
    const crack=s=>t<s?0:Math.exp(-(t-s)*170)
    samples[i]=(noise-prev)*(.24*Math.exp(-t*32)+.27*crack(.014)+.21*crack(.037)+.11*crack(.067))
    prev=noise
   }
  }
  playBuffer(leafBuffer,volume*.84,1+.08*Math.sin(context.currentTime*7))
 }
 function quietEffects(){
  generation++
  for(const a of voices)a.pause()
  voices.clear()
 }
 let serial=0,nativeStreet=!!window.labStreetAudio
 function playlistPlayer(track){
  const token=++serial
  const send=street=>window.webkit.messageHandlers.studio.postMessage({street,track,token,volume:player.volume})
  const player={token,paused:true,ended:false,loop:false,volume:1,
   play(){send('play');this.paused=false;return Promise.resolve()},
   pause(){if(!this.paused)send('pause');this.paused=true},
   release(){send('stop')}
  }
  return player
 }
 function streetFinished(token,success){
  if(bed?.token!==token)return
  if(!success){nativeStreet=false;bed=null;active='';tick();return}
  bed.ended=bed.paused=true
 }
 function primeMarkers(){
  primedEffects=true
  foot=0;lastStep=-Infinity
  markerPlayers.clear()
  const Context=window.AudioContext||window.webkitAudioContext
  if(Context&&!context)try{context=new Context()}catch{}
  resumeEffects()
  // Warm timing-sensitive cues only. Cache other effects on first use.
  const step=cue(mix,'step').id
  if(gain(mix,'step'))for(const id of step==='fx_step1'?takes.map(t=>'fx_'+t):[step]){
   warm(id)
  }
  const gum=cue(mix,'gum').id
  warm(gum)
  // Avoid losing the first kick to the cold decoder's late-cue cutoff.
  for(const k of ['wiggle','wings'])if(gain(mix,k))warm(cue(mix,k).id)
  const lists=[markersFor(mix,knifeTrack),...Object.values(mix?.markers||{})]
  for(const list of lists)for(const m of list)for(const id of m.ids){
   warm(id)
  }
 }
 const source=id=>stockAudio[id]?.url||files[id]
 function stop(a){if(a?.release){a.release();return}if(a){a.pause();a.removeAttribute('src');a.load()}}
 function start(a){
  if(bypass)return
  a.play().catch(e=>{
   if(a===title&&e.name!=='AbortError'){endIntro();return}
   if(e.name==='NotAllowedError'&&(a===bed||a===showPlayer))blocked=true})
 }
 const rotation=['bounce2','bounce1','afternoon1']
 let title=null,track=0,gapUntil=0,zoomEnd=null
 function endIntro(){const a=title;title=null;stop(a)}
 function startIntro(revealTime){
  endIntro();stop(bed);bed=null;active='';track=gapUntil=0;zoomEnd=revealTime
  if(!ready||bypass)return
  const url=source(cue(mix,'intro').id),volume=gain(mix,'intro')
  if(!url||!volume)return
  title=new Audio(url);title.volume=volume
  start(title)
 }
 function introTime(){
  return title&&!title.error&&!title.ended&&cue(mix,'intro').id==='bounceIntro'?title.currentTime:null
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
  const suspended=document.hidden||window.labEditing||
   (active==='boombox'||title)&&(typeof invBigEl!=='undefined'&&invBigEl.open||globalThis.beachStudio?.open)
  if(showing){
   if(suspended||typeof invBigEl!=='undefined'&&invBigEl.open||globalThis.beachStudio?.open){
    if(pausedAt===null){pausedAt=performance.now();showPlayer?.pause()}
   }else if(pausedAt!==null){
    showStart+=performance.now()-pausedAt;pausedAt=null
    if(showPlayer)start(showPlayer)
   }
   return
  }
  if(bypass)return
  if(suspended){
   if(title&&!title.paused)title.pause()
   if(bed&&!bed.paused){bed.pause();active=''}
   return
  }
  const k=locationCue(),now=performance.now()
  // The O opens on the downbeat. Let its attack through, then release
  // over the rest of one beat using the same clock as the camera.
  const opening=globalThis.INTRO
  if(zoomEnd!=null){
   if(!INTERIOR.on&&(opening?.hold||opening?.wireFalling)){
    if(title){
     const beat=60/92,age=opening.cam.t-zoomEnd
     if(title.ended||title.error||opening.wireFalling||age>=beat)endIntro()
     else {
      const u=Math.max(0,(age-.08)/(beat-.08))
      const level=gain(mix,'intro')*(1-u*u*(3-2*u))
      if(Math.abs(title.volume-level)>.00001)title.volume=level
      if(title.paused)start(title)
     }
    }
    // Leave the wire scene to street sounds, dialogue and the knife cue.
    return
   }
   zoomEnd=null;endIntro()
  }
  const route=cue(mix,k).id,rotate=k==='brooklyn'&&route==='bounce2'
  if(rotate&&active===k&&bed&&(bed.ended||bed.error)){
   if(!gapUntil)gapUntil=now+3000
   if(now<gapUntil)return
   track=(track+1)%rotation.length;active=''
  }
  gapUntil=0
  const id=rotate?rotation[track]:route,volume=gain(mix,k)
  if(active===k){if(bed&&Math.abs(bed.volume-volume)>.00001)bed.volume=volume;return}
  if(!id||!volume||!source(id)){stop(bed);bed=null}
  else {
   // Keep the same playhead when boarding or resuming after a pause.
   const loop=!rotate&&!(['rat3','cheesyBrooklyn'].includes(id)&&(k==='boombox'||k==='royalCar'))
   if(!bed||id!==bedId||bed.loop!==loop){
    stop(bed);bedId=id;bed=rotate&&nativeStreet?playlistPlayer(id):new Audio(source(id));bed.loop=loop
   }
   bed.volume=volume
   if(bed.paused&&!bed.ended)start(bed)
  }
  active=k
 }
 function ui(k){
  const r=uiCue(mix,k)
  hit(k,r,r.muted?0:r.level*(mix?.ui??100)/10000)
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('button,[data-sound]')
  if(!b||b.disabled||b.closest('#pocketButton,#pocketClose,#mapClose,.soleClose'))return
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
 // Shape the baked lace rub and rubber squeak to each kick. The answering
 // pulls follow wireReaction's second toe at 185 ms and trailing foot at 150 ms.
 const tugs=[
  [{level:.57,rate:1.27,end:1.05,slide:.08}],
  [{level:.62,rate:1.45,end:1.18,slide:.07},{level:.48,rate:1.18,end:1.55,slide:.08,delay:.185}],
  [{level:.71,rate:1.02,end:1.42,slide:.09},{level:.63,rate:1.36,end:.88,slide:.12,delay:.15}],
  [{level:.91,rate:.72,end:1.61,slide:.23}],
  [{level:1,rate:1.62,end:.74,slide:.13}]
 ]
 function wireKick(n){
  if(!tugs[n-1])return
  const route=cue(mix,'wiggle'),volume=gain(mix,'wiggle')
  // Sound Studio replacements play once at their own speed and level.
  if(route.id!=='fx_wiggle')return hit(null,route,volume)
  for(const tug of tugs[n-1]){
   if(tug.delay&&context?.state!=='running')continue
   hit(null,route,volume*tug.level,tug.rate,tug)
  }
 }
 function hit(k,{id}=cue(mix,k),volume=gain(mix,k),rate=1,tug){
  if(!ready||effectsPaused||document.hidden||window.labEditing)return
  if(!volume||!source(id))return
  if(k==='step'){
   const now=performance.now()
   if(now-lastStep<112)return
   lastStep=now
   if(id==='fx_step1')id='fx_'+takes[foot++%takes.length]
  }
  if(id.startsWith('fx_')&&(k==='step'||k==='peck'||k==='counter'||k==='wiggle'||k==='land')){
   rate*=.957+Math.random()*.086
  }
  const loading=loadEffect(id)
  if(loading&&context.state==='running'){
   const epoch=generation,requested=performance.now()
   loading.then(buffer=>{
    if(epoch!==generation||effectsPaused||document.hidden||window.labEditing||performance.now()-requested>150)return
    if(buffer&&context.state==='running'){
     try{playBuffer(buffer,volume,rate,tug);return}catch{}
    }
    if(tug?.delay)return
    playMedia(id,volume,rate)
   })
  }else playMedia(id,volume,rate)
 }
 function playMedia(id,volume,rate){
  const primed=markerPlayers.get(id)
  const a=primed&&primed.paused&&primed.hasAttribute('src')?primed:new Audio(source(id))
  if(!primed||!primed.hasAttribute('src'))markerPlayers.set(id,a)
  if(a.currentTime)a.currentTime=0
  roomForVoice()
  a.volume=volume;a.preservesPitch=false;a.playbackRate=rate;voices.add(a)
  a.onended=a.onerror=()=>voices.delete(a)
  a.play().catch(()=>voices.delete(a))
 }
 function show(room,set){
  showStart=performance.now();pausedAt=null
  zoomEnd=null;endIntro();showing=true;bed?.pause();stop(showPlayer);showPlayer=null
  showRoute={room,set}
  if(!bypass)prepareShow()
  if(showPlayer)start(showPlayer)
 }
 function prepareShow(){
  const {room,set}=showRoute
  const k=room?'opening':'streetShow',id=cue(mix,k).id
  if(!gain(mix,k)||!source(id))return
  showPlayer=new Audio(source(id));showPlayer.volume=gain(mix,k)
  showOffset=id==='venue'&&!room?set*7:0
  if(showOffset)showPlayer.currentTime=showOffset
  showPlayer.loop=true
 }
 function stopShow(){
  if(!showing)return
  stop(showPlayer);showPlayer=null;showing=false
  tick();if(bed?.paused&&!bed.ended&&!document.hidden&&!window.labEditing)start(bed)
 }
 function clear(){
  ready=false;zoomEnd=null;endIntro();track=gapUntil=0;stop(bed);stop(showPlayer);bed=showPlayer=null;active='';showing=blocked=false
  quietEffects();markerPlayers.forEach(stop);markerPlayers.clear();royalPause=null
 }
 function configure(data){
  clear();mix=data.sound;upgradeExpress(mix);files={}
  for(const f of mix?.files||[])if(audioData(data.audioFiles?.[f.id]))files[f.id]=data.audioFiles[f.id]
  // Temporary playtest default. Leave the saved Sound Studio mix untouched.
  stopRing();bypass=effectsPaused=true;primedEffects=false
  if(context?.state==='running')context.suspend().catch(()=>{})
  ready=true
 }
 function resumeEffects(){
  if(!effectsPaused&&!document.hidden&&context&&context.state!=='running')context.resume().catch(()=>{})
 }
 function retry(){resumeEffects();if(blocked&&!window.labEditing&&!document.hidden&&(!showing||pausedAt===null)){blocked=false;const a=showing?showPlayer:bed;if(a?.paused&&!a.ended)start(a)}}
 for(const ev of ['pointerdown','keydown'])window.addEventListener(ev,retry)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){quietEffects();context?.suspend().catch(()=>{})}
  else resumeEffects()
  tick()
 })
 window.addEventListener('pagehide',()=>{clear();context?.close().catch(()=>{});context=null;buffers.clear()})
 function expressTime(){
  return !bypass&&(active==='boombox'||active==='royalCar')&&bedId==='rat3'&&bed&&!bed.error&&!bed.ended?bed.currentTime:null
 }
 // Temporary playtest control. Pause media instead of setting its volume to zero.
 function setBypass(all,mode='both'){
  const value=all||mode==='effects'
  const quiet=all||mode==='music'
  if(effectsPaused!==quiet){
   effectsPaused=quiet
   if(quiet){quietEffects();context?.suspend().catch(()=>{})}
   else if(!primedEffects)primeMarkers()
   else resumeEffects()
  }
  if(bypass===value)return
  bypass=value
  if(bypass){
   endIntro() // The camera continues on its own clock.
   royalPause=bedId==='rat3'&&bed&&!bed.paused?performance.now():null
   bed?.pause();showPlayer?.pause();active=''
  }else{
   if(royalPause!==null&&bed&&bedId==='rat3'){
    bed.currentTime+=(performance.now()-royalPause)/1000
   }
   royalPause=null
   if(showing&&!showPlayer)prepareShow()
   if(showing&&showPlayer){
    showPlayer.currentTime=(showOffset+showTime())%(showPlayer.duration||Infinity)
    if(pausedAt===null&&!document.hidden&&!window.labEditing)start(showPlayer)
   }
   tick()
  }
 }
 let bell=null
 function stopRing(){bell?.disconnect();bell=null}
 function ring(){
  stopRing()
  if(!context||effectsPaused||document.hidden||window.labEditing)return
  bell=context.createGain()
  bell.gain.value=(mix?.ui??100)/100*.065
  bell.connect(context.destination)
  // Two short, bright telephone trills with a softer upper partial.
  for(const start of [0,.44])for(const ratio of [1,2.05]){
   const o=context.createOscillator(),v=context.createGain(),t=context.currentTime+start
   o.connect(v);v.connect(bell)
   for(let i=0;i<7;i++)o.frequency.setValueAtTime((i%2?950:790)*ratio,t+.045*i)
   v.gain.setValueAtTime(0,t)
   v.gain.linearRampToValueAtTime(ratio===1?1:.18,t+.01)
   v.gain.exponentialRampToValueAtTime(.001,t+.39)
   o.start(t);o.stop(t+.4)
  }
 }
 return {leafCrunch,ring,stopRing,configure,expressTime,startIntro,introTime,tick,hit,wireKick,ui,knife,markers,show,showTime,stopShow,setBypass,streetFinished,
  status:()=>[bypass?'Music paused':bed?.token?'Mac music':'WebKit music',effectsPaused?'effects paused':context?.state==='running'?'buffered effects':'media effects'].join(' · ')}
})()
