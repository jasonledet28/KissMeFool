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
  if(tug?.slide){
   src.playbackRate.setValueAtTime(rate,at)
   src.playbackRate.exponentialRampToValueAtTime(tug.end,at+tug.slide)
  }
  src.connect(level);level.connect(context.destination)
  const voice={pause(){src.stop()}}
  src.onended=()=>{voices.delete(voice);src.disconnect();level.disconnect()}
  roomForVoice();src.start(at);voices.add(voice)
  return voice
 }
 // Outdoor ambience shares the effects context and decoder. Loops have their
 // own voices so a burst of footsteps cannot evict the background.
 const ambience=new Map()
 let nextAreaCheck=0,nextLocal=0,nextTrain=0,localArea='',passing='',nearStation=false
 function removeAmbience(id,v){
  if(ambience.get(id)!==v)return
  ambience.delete(id)
  if(passing===id)passing=''
  if(v.src){
   v.src.onended=null
   v.src.stop();v.src.disconnect();v.node.disconnect()
  }
 }
 function stopAmbience(){
  for(const [id,v] of ambience)removeAmbience(id,v)
  nextAreaCheck=nextLocal=nextTrain=0;localArea=passing='';nearStation=false
 }
 function ambientMuted(){
  return !ready||effectsPaused||document.hidden||window.labEditing||showing||
   context?.state!=='running'||!((mix?.effects??100)>0)||globalThis.INTRO?.hold||
   (typeof invBigEl!=='undefined'&&invBigEl.open)||globalThis.beachStudio?.open||
   globalThis.playtestDashboard?.isOpen?.()||window.preparingStreet||globalThis.arcadePlay?.active
 }
 function ambientVoice(id,level,loop){
  let v=ambience.get(id)
  if(v){v.level=level;return}
  v={level,created:context.currentTime}
  ambience.set(id,v)
  const loading=loadEffect('fx_'+id)
  if(!loading){removeAmbience(id,v);return}
  loading.then(buffer=>{
   if(ambience.get(id)!==v)return
   if(!buffer||!v.level||ambientMuted()||(!loop&&context.currentTime-v.created>.8)){
    removeAmbience(id,v);return
   }
   const src=context.createBufferSource(),node=context.createGain()
   src.buffer=buffer;src.loop=loop
   node.gain.value=0
   src.connect(node);node.connect(context.destination)
   v.src=src;v.node=node
   src.onended=()=>removeAmbience(id,v)
   src.start(0,loop?Math.random()*buffer.duration:0)
   v.target=v.level*(mix?.effects??100)/100
   node.gain.setTargetAtTime(v.target,context.currentTime,loop ? .38 : .015)
  }).catch(()=>removeAmbience(id,v))
 }
 function updateAmbience(suspended){
  if(suspended||ambientMuted()){if(ambience.size||nextAreaCheck)stopAmbience();return}
  const now=context.currentTime
  if(now<nextAreaCheck)return
  nextAreaCheck=now+.16
  const {x,z}=P,inside=INTERIOR.on
  const inRect=r=>r&&x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1
  const area=inside?'inside':poolParcel(P)?'pool':
   inBeach(x,z)||onPier(x,z)||(z>=YARD_END&&z<=SHORE_Z&&x>=BW.x0&&x<=WATER_X1)?'shore':
   (z>=PARK_Z0&&z<=PARK_Z1&&x>=parkEdgeX(z)&&x<=PARK_X1)||inRect(globalThis.M_PHYS?.SK)||
   globalThis.GAPS?.some(g=>(g.kind==='play'||g.kind==='garden')&&g.grp?.visible&&inRect(g))?'park':'city'
  const e=!inside&&globalThis.SUBWAY_ENTRANCE
  const dist=e?Math.hypot(x-e.x,z-e.z)/(e.scale||1):Infinity
  const station=inside?INTERIOR.roomKey==='subway'&&!INTERIOR.room?.boombox:dist<9
  if(station&&!nearStation&&!nextTrain)nextTrain=now+2+Math.random()*4
  nearStation=station
  if(localArea!==area){localArea=area;nextLocal=now+4+Math.random()*6}
  for(const v of ambience.values())v.level=0
  if(!inside){
   ambientVoice('ambWind',area==='shore' ? .018:.027,true)
   if(area==='park')ambientVoice('ambPark',.067,true)
   if(area==='shore')ambientVoice('ambShore',.088,true)
   if(area==='pool'||area==='city')ambientVoice('ambVoices',area==='pool' ? .052:.036,true)
  }
  if(!passing){
   if(station&&now>=nextTrain){
    passing='ambTrain';nextTrain=now+40+Math.random()*35
    nextLocal=now+17+Math.random()*9
   }else if(area==='pool'&&now>=nextLocal){
    passing='ambSplash'
    nextLocal=now+14+Math.random()*18
   }
   if(passing)ambientVoice(passing,1,false)
  }
  if(passing){
   if(passing==='ambTrain'&&station)ambience.get(passing).level=inside ? .065:.044*Math.max(0,1-dist/9)
   if(passing==='ambSplash'&&area==='pool')ambience.get(passing).level=.041
  }
  for(const [id,v] of ambience){
   if(v.level){
    v.fadeAt=null
    const target=v.level*(mix?.effects??100)/100
    if(v.node&&target!==v.target){
     v.node.gain.setTargetAtTime(target,now,.3);v.target=target
    }
   }else if(!v.node||(v.fadeAt!=null&&now-v.fadeAt>1.6))removeAmbience(id,v)
   else if(v.fadeAt==null){
    v.node.gain.setTargetAtTime(0,now,.22);v.fadeAt=now;v.target=0
   }
  }
 }

 function leafCrunch(){
  hit(null,{id:'fx_leaf'},gain(mix,'step')*.84,1+.035*Math.sin(performance.now()/510))
 }
 function quietEffects(){
  stopRing();stopAmbience()
  endSpeech()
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
  if(gain(mix,'typing'))typingTakes.forEach(warm)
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
  updateAmbience(suspended)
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
 // Set A. Follow revealed word starts, never schedule taps for skipped text.
 let lastTap=-Infinity,tap=0,speechOwner,speechVoice,speechGeneration=0
 function endSpeech(units){
  if(units&&units!==speechOwner)return
  speechGeneration++
  if(voices.has(speechVoice)){speechVoice.pause();voices.delete(speechVoice)}
  speechVoice=speechOwner=null
 }
 function speechLetter(units,i){
  if(!ready||effectsPaused||document.hidden||window.labEditing)return
  if(!/^[\p{L}\p{N}]/u.test(units[i])||i&&/[\p{L}\p{N}’']/u.test(units[i-1]))return
  const now=performance.now()
  if(now-lastTap<180||i===units.length-1)return
  const r=cue(mix,'typing'),volume=gain(mix,'typing')
  if(!volume)return
  const n=tap++%3
  lastTap=now
  endSpeech();speechOwner=units
  hit('typing',r.id===typingTakes[0]?{id:typingTakes[n]}:r,volume*[.85,.60,.76][n])
 }
 function ui(k){
  const r=uiCue(mix,k)
  hit(k,r,r.muted?0:r.level*(mix?.ui??100)/10000)
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('button,[data-sound]')
  if(!b||b.disabled||b.closest('#lacesDebug,#pocketButton,#pocketClose,#mapClose,.soleClose'))return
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
 // Natural pitches with a quiet answering pull on the second and third kicks.
 const tugs=[
  [{level:.5,rate:1.05}],
  [{level:.62,rate:1.03},{level:.4,rate:.98,delay:.185}],
  [{level:.7,rate:.98},{level:.55,rate:1.04,delay:.15}],
  [{level:.85,rate:.96}],
  [{level:1,rate:1}]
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
  const speech=k==='typing',stamp=speechGeneration
  function remember(voice){if(speech)speechVoice=voice}
  const loading=loadEffect(id)
  if(loading&&context.state==='running'){
   const epoch=generation,requested=performance.now()
   loading.then(buffer=>{
    if(speech&&stamp!==speechGeneration)return
    if(epoch!==generation||effectsPaused||document.hidden||window.labEditing||performance.now()-requested>150)return
    if(buffer&&context.state==='running'){
     try{remember(playBuffer(buffer,volume,rate,tug));return}catch{}
    }
    if(tug?.delay)return
    remember(playMedia(id,volume,rate))
   })
  }else remember(playMedia(id,volume,rate))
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
  return a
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
  lastTap=-Infinity;tap=0;ready=true
  window.dispatchEvent(new Event('laces-audio-change'))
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
 function channels(){return {music:!bypass,sfx:!effectsPaused}}
 function setChannel(channel,enabled){
  if(channel!=='music'&&channel!=='sfx')return
  const state=channels()
  state[channel]=!!enabled
  setBypass(!state.music&&!state.sfx,state.music&&state.sfx?'both':state.music?'music':'effects')
  window.dispatchEvent(new Event('laces-audio-change'))
 }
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
 function stopRing(){
  if(bell){bell.pause();voices.delete(bell);bell=null}
 }
 function ring(){
  stopRing()
  const volume=(mix?.ui??100)/100*.13
  if(!ready||!volume||effectsPaused||document.hidden||window.labEditing)return
  const a=bell=new Audio(source('fx_phone'))
  roomForVoice();voices.add(a);a.volume=volume
  const done=()=>{voices.delete(a);if(bell===a)bell=null}
  a.onended=a.onerror=done
  a.play().catch(done)
 }
 return {channels,setChannel,speechLetter,endSpeech,stopAmbience,leafCrunch,ring,stopRing,configure,expressTime,startIntro,introTime,tick,hit,wireKick,ui,knife,markers,show,showTime,stopShow,setBypass,streetFinished,
  status:()=>[bypass?'Music paused':bed?.token?'Mac music':'WebKit music',effectsPaused?'effects paused':context?.state==='running'?'buffered effects':'media effects'].join(' · ')}
})()
