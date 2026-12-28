
const soundStudio=(()=>{
 /*SOUND_SHARED*/
 let tab='music',selectedClip='bounceIntro',serial=0,busy=false,db
 const names={music:'Music',effects:'Sound effects',ui:'UI'}
 const all=()=>[...Object.entries(stockAudio).map(([id,f])=>({id,name:f.name})),...(project.sound?.files||[])]
 upgradeExpress(project.sound)
 const init=()=>project.sound??={files:[],routes:{},expressVersion:1}
 async function storage(id,value){
  if(!db)db=await new Promise((resolve,reject)=>{
   const r=indexedDB.open('scribble-audio',1)
   r.onupgradeneeded=()=>r.result.createObjectStore('files')
   r.onsuccess=()=>resolve(r.result)
   r.onerror=()=>reject(Error('Cannot open local audio storage.'))
  })
  return new Promise((resolve,reject)=>{
   const t=db.transaction('files',value?'readwrite':'readonly'),s=t.objectStore('files'),r=value?s.put(value,id):s.get(id)
   t.oncomplete=()=>resolve(r.result)
   t.onabort=()=>reject(Error('Cannot access local audio. Check disk space.'))
  })
 }
 async function read(id){
  if(Object.hasOwn(stockAudio,id))return stockAudio[id].url
  const s=await storage(id)
  if(!audioData(s))throw Error('Missing audio. Import the clip again or restore a scene backup.')
  return s
 }
 async function pack(data,full=false){
  if(!data.sound)return
  const needed=new Set(Object.values(data.sound.routes).map(r=>r.id))
  for(const list of Object.values(data.sound.markers||{}))for(const m of list)for(const id of m.ids)needed.add(id)
  data.audioFiles={}
  for(const {id} of data.sound.files)if(full||needed.has(id))data.audioFiles[id]=await read(id)
 }
 async function backup(){
  try{
   const data=structuredClone(project);await pack(data,true)
   window.download(new Blob([JSON.stringify(data)],{type:'application/json'}),'Park-Slope.scene.json')
  }catch(e){note(e.message)}
 }
 async function unpack(p){
  const mix=p.sound,files=p.audioFiles
  delete p.audioFiles
  if(!mix)return
  upgradeExpress(mix)
  const ids=new Map(),percent=n=>Number.isInteger(n)&&n>=0&&n<=100
  if(!Array.isArray(mix.files)||!mix.routes||Array.isArray(mix.routes)||typeof mix.routes!=='object')throw Error()
  for(const g in names)if(mix[g]!=null&&!percent(mix[g]))throw Error()
  for(const f of mix.files){
   if(typeof f.name!=='string'||!(/^[a-f0-9-]{36}$/).test(f.id)||ids.has(f.id)||!audioData(files?.[f.id]))throw Error()
   ids.set(f.id,crypto.randomUUID())
  }
  for(const [k,r] of Object.entries(mix.routes)){
   if(!Object.values(cues).some(group=>Object.hasOwn(group,k))||!percent(r.level)||typeof r.id!=='string'||(r.id&&!ids.has(r.id)&&!Object.hasOwn(stockAudio,r.id)))throw Error()
   if(ids.has(r.id))r.id=ids.get(r.id)
  }
  if(mix.markers!=null&&(typeof mix.markers!=='object'||Array.isArray(mix.markers)))throw Error()
  for(const [key,list] of Object.entries(mix.markers||{})){
   const frames=key===knifeTrack?48:Object.hasOwn(clips,key)?Math.round(clips[key]*24):0
   if(!frames||!Array.isArray(list))throw Error()
   for(const m of list){
    if(!Number.isInteger(m.frame)||m.frame<1||m.frame>frames||!percent(m.level)||!Number.isInteger(m.pitch)||Math.abs(m.pitch)>12||!Array.isArray(m.ids)||!m.ids.length)throw Error()
    m.ids=m.ids.map(id=>{
     if(typeof id!=='string'||(!ids.has(id)&&!Object.hasOwn(stockAudio,id)))throw Error()
     return ids.get(id)||id
    })
   }
  }
  for(const f of mix.files){await storage(ids.get(f.id),files[f.id]);f.id=ids.get(f.id)}
 }
 let listening=''
 function pause(){serial++;get('soundPlayer')?.pause()}
 function stop(){
  listening=''
  serial++
  const player=get('soundPlayer')
  if(player){player.pause();player.removeAttribute('src');player.load()}
 }
 async function preview(id,volume=1,play=false,label=''){
  stop()
  const ticket=serial
  try{
   const url=await read(id)
   if(ticket!==serial)return
   const a=get('soundPlayer')
   a.src=url;a.volume=volume
   get('soundName').textContent=label||all().find(f=>f.id===id).name
   if(play)await a.play()
  }catch(e){if(ticket===serial)note(e.message)}
 }
 async function importFiles(list){
  if(busy||!list.length)return
  busy=true
  const owner=project,added=[],failed=[]
  try{
   for(const f of list){
    if(get('soundStatus'))get('soundStatus').textContent='Importing '+f.name+'…'
    try{
     const type=({mp3:'mpeg',wav:'wav',m4a:'mp4'})[f.name.split('.').pop().toLowerCase()]
     if(!type)throw Error()
     const url=await new Promise((resolve,reject)=>{
      const r=new FileReader()
      r.onload=()=>resolve('data:audio/'+type+';base64,'+r.result.split(',')[1])
      r.onerror=reject;r.readAsDataURL(f)
     })
     const duration=await new Promise((resolve,reject)=>{
      const a=new Audio(),timeout=setTimeout(()=>reject(Error()),15000)
      a.preload='metadata'
      a.onloadedmetadata=()=>{clearTimeout(timeout);Number.isFinite(a.duration)&&a.duration>0?resolve(a.duration):reject(Error())}
      a.onerror=()=>{clearTimeout(timeout);reject(Error())};a.src=url
     })
     const id=crypto.randomUUID()
     await storage(id,url)
     added.push({id,name:f.name,duration})
    }catch(e){failed.push(f.name)}
   }
   if(owner!==project){note('Scene changed. Please import again.');return}
   if(added.length){selectedClip=added[0].id;checkpoint();init().files.push(...added);save()}
   if(page==='Sound Studio')drawStudio()
   if(failed.length)note('Could not import '+failed.join(', ')+'. Check the format and local storage.')
  }finally{busy=false}
 }
 function resolved(k){return tab==='ui'?uiCue(project.sound,k):cue(project.sound,k)}
 function level(k){
  const r=resolved(k)
  return r.muted?0:r.level*(project.sound?.[tab]??100)/10000
 }
 function drawStudio(){
  const files=all(),mix=project.sound,group=cues[tab],master=mix?.[tab]??100
  if(!files.some(f=>f.id===selectedClip))selectedClip=files[0].id
  const inherited=k=>tab==='music'&&!['intro','brooklyn','streetShow','opening'].includes(k)?'Use background':tab==='ui'&&k!=='button'?'Use button sound':'None'
  const slider=(k,label,v)=>`<div class=sndGain><input type=range aria-label="${label} volume" min=0 max=100 value="${v}" data-volume="${k}"><output>${v}%</output></div>`
  const rows=Object.entries(group).map(([k,label])=>{
   const r=cue(mix,k)
   return `<div class="sndRow ${r.muted?'quiet':''}"><strong>${label}</strong><select aria-label="${label} clip" data-route="${k}">${options([['',inherited(k)],...files.map(f=>[f.id,f.name])],r.id)}</select>
    ${slider(k,label,r.level)}<button data-mute="${k}" aria-label="Mute ${label}" aria-pressed="${!!r.muted}">${r.muted?'Unmute':'Mute'}</button>
    <button data-listen="${k}" title="Preview ${label}" aria-label="Preview ${label}" ${!resolved(k).id||resolved(k).muted?'disabled':''}>▶</button></div>`
  }).join('')
  area.innerHTML=banner()+`<div id=soundDesk>
   <div class="card sndFiles"><div class=kicker>Scene audio</div><h2>Clip library</h2>
    <input hidden multiple type=file accept=".wav,.mp3,.m4a" id=soundImport><button class=primary id=soundPick>＋ Import audio</button>
    <p id=soundStatus>Drop MP3, WAV or M4A files here.</p>
    <button id=knifeDemo style="width:100%;margin-bottom:14px;background:#f9d166">Butter knife timeline ↗</button>
    <div class=sndPlayer><div class=kicker>Preview</div><strong id=soundName></strong><audio controls id=soundPlayer></audio></div>
    <div class=sndList>${files.map(f=>`<button data-clip="${esc(f.id)}" aria-pressed="${f.id===selectedClip}"><span>${esc(f.name)}</span><small>${stockAudio[f.id]?'Built-in':Math.round(f.duration*10)/10+'s'}</small></button>`).join('')}</div>
    ${stockAudio[selectedClip]?'':'<button id=soundRemove>Remove selected clip</button>'}
    <p>Imported clips are stored locally. Use Project → Scene backup to take them with you.</p></div>
   <div class="card sndMix"><div class=sndTabs>${Object.entries(names).map(([k,n])=>`<button data-bank="${k}" aria-pressed="${tab===k}">${n}</button>`).join('')}</div>
    <div class="line sndMaster"><h2>${names[tab]} volume</h2>${slider('master',names[tab],master)}</div>
    <p>${tab==='music'?'Brooklyn Bounce times the title. Brooklyn Bounce (2) rotates with Bounce (1) and Brooklyn Afternoon (1). Notoriously R (3) starts as the Royal Express pulls in and continues on board. A room takes priority over Indoors, then After dark, then Brooklyn. Performances pause the background.':tab==='ui'?'Choose a clip for each action, or choose Use button sound to share the main tap.':'Sneaker steps cycles through four takes during play. Preview plays the first take.'}</p>
    ${rows}<div class=line><small>▶ previews the assigned clip at game volume.</small><button id=soundReset>Reset ${tab==='ui'?'UI':names[tab].toLowerCase()}</button></div>
   </div></div>`
  const desk=get('soundDesk')
  get('knifeDemo').onclick=()=>{window.labPage('Animation Lab');window.animationClock.knife(true)}
  get('soundPick').onclick=()=>get('soundImport').click()
  get('soundImport').onchange=e=>importFiles([...e.target.files])
  desk.ondragover=e=>{e.preventDefault();desk.classList.add('drag')}
  desk.ondragleave=e=>{if(!desk.contains(e.relatedTarget))desk.classList.remove('drag')}
  desk.ondrop=e=>{e.preventDefault();desk.classList.remove('drag');importFiles([...e.dataTransfer.files])}
  desk.onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   const {bank,clip,mute,listen}=b.dataset
   if(bank){tab=bank;drawStudio()}
   if(clip){selectedClip=clip;drawStudio();preview(clip,1,true)}
   if(mute)change(()=>{init().routes[mute]={...cue(mix,mute),muted:!cue(mix,mute).muted}})
   if(listen){
    const id=resolved(listen).id
    preview(id,level(listen),true,group[listen]+' · '+files.find(f=>f.id===id).name)
    listening=listen
   }
   if(b.id==='soundReset'&&mix&&confirm('Restore default assignments and volume for '+names[tab]+'?'))change(()=>{delete mix[tab];for(const k in group)delete mix.routes[k]})
   if(b.id==='soundRemove'&&confirm('Remove this clip and reset all its assignments?'))change(()=>{
    for(const [key,list] of Object.entries(mix.markers||{})){
     for(const m of list)m.ids=m.ids.filter(id=>id!==selectedClip)
     mix.markers[key]=list.filter(m=>m.ids.length)
    }
    mix.files=mix.files.filter(f=>f.id!==selectedClip)
    for(const [k,r] of Object.entries(mix.routes))if(r.id===selectedClip)delete mix.routes[k]
   })
  }
  desk.oninput=e=>{if(e.target.dataset.volume)e.target.nextElementSibling.textContent=e.target.value+'%'}
  desk.onchange=e=>{
   const {route,volume}=e.target.dataset,v=e.target.value
   if(route)change(()=>{init().routes[route]={...cue(mix,route),id:v,muted:false}})
   if(volume){
    checkpoint()
    if(volume==='master')init()[tab]=+v
    else init().routes[volume]={...cue(mix,volume),level:+v}
    if(listening)get('soundPlayer').volume=level(listening)
    save()
   }
  }
  preview(selectedClip)
 }
 /*MARKER_LAB*/
 return {draw:drawStudio,pause,stop,pack,backup,unpack,get busy(){return busy}}
})()

