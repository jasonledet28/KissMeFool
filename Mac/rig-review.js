// Both reviews share controls, never votes. Only the active page owns the
// review DOM, keyboard handlers and (for the game models) one WebGL stage.
function createMotionReview(animation){
 const scope=animation?'animation':'rig'
 const section=scope+'Review'
 const kind=animation?'Animation':'Rig'
 const stories=animation?['Story1','Story2','Story3','Story4','Story5']:[]
 const actions=animation?[...rigActions,'Dribble',...stories]:rigActions
 const story=(id,a)=>stories.includes(a)?castStories[id]?.[stories.indexOf(a)]:null
 const actionButtons=()=>animation?[...by('Actions').children,...by('Stories').children]:by('Actions').children
 const opening=['b0','mountain','ghost','bloom','cop','artist']
 const availableFor=part=>{
  const base=rigActionsFor(part)
  if(!animation)return base
  const id=part===revision?'artist':castIndex[part]?.castId
  const ordinary=id==='ballmouse'?[...base,'Dribble']:
   opening.includes(id)&&id!=='bloom'?base.filter(a=>a!=='Hop'&&(id!=='ghost'||a!=='Wave')):base
  return castStories[id]?[...ordinary,...stories]:ordinary
 }
 const validPose=(part,pose)=>availableFor(part).includes(pose)?pose:'Walk'
 let projection=null

 // Read the published Parts project. Review never changes the motion bank,
 // Parts selection, Cast Review votes or any of the underlying rigs.
 const directions=['Front','¾ R','Right','Rear R','Back','Rear L','Left','¾ L']
 const label=(act,id=row.id)=>act==='Rest'?'Stand':story(id,act)?.[0]||act
 const prefKey='scribble.'+scope+'-review.v1'
 const rows=Object.entries(castIndex).filter(([,meta])=>meta.castId).map(([part,meta])=>{
  const id=meta.castId,name=meta.label||part.replace(/ · Ink$/,'')
  const group=meta.family==='mice'?'Mice':meta.family==='birds'||meta.resident===12?'Birds':
   /^(hoops|pizza|mail|kid|dance|spritz|gus|bloom|skater|king|surveyor|buyer|cop|artist|curator|pip|nico|ace)$/.test(id)?'Story':'Town'
  return {part,id,name:animation&&id==='b0'?'Pigeon':name,group}
 }).sort((a,b)=>a.name.localeCompare(b.name))
 const reviewing='In review'
 const batches=new Map((typeof rigBatches==='undefined'?[]:rigBatches).map((parts,i)=>['Round '+(i+1),parts]))
 if(animation){
  batches.clear()
  batches.set('Opening cast',opening.map(id=>rows.find(r=>r.id===id)?.part).filter(Boolean))
 }
 const groups=['All',reviewing,...batches.keys(),'Story','Town','Mice','Birds'],modes=['Solo','All views','All poses','Compare']
 const queue=new Map()
 let pref={}
 try{pref=JSON.parse(localStorage.getItem(prefKey))||{}}catch{}
 const tuning=[['speed','Speed',20,180],['bounce','Bounce',0,145],['tilt','Tilt',0,145]]
 // Keep preview adjustments independent of Animate and the saved Parts rig.
 // 2.18.612 only stored Broccoli's Run at ¾ L.
 const revision='Graffiti Kid · Cast revision'
 let previews=Object.create(null),undoApply=null
 for(const [clip,values] of Object.entries(pref.previews??{'r27|Run|¾ L':pref.runPreview})){
  // Adopt only confirmed values. Later experiments remain local and can
  // still be reset, even if the artist subsequently edits the same clip.
  const [id,pose,view]=clip.split('|')
  const part=id==='artist-revision'?revision:rows.find(r=>r.id===id)?.part
  const promoted=pref.reviewedMotion&&(!/^b(?:[0-9]|1[0-8])$/.test(id)||pref.reviewedBirdMotion)
  const approved=!promoted&&window.rigTuning?.(part,pose,viewKeys.indexOf(view))
  for(const [key,,min,max] of tuning){
   const value=values?.[key]
   if(approved?.[key]===value)continue
   if(Number.isInteger(value)&&value>=min&&value<=max)(previews[clip]??={})[key]=value
  }
 }
 let row=rows.find(r=>r.id===(pref.id||(animation?'mountain':'r27')))||rows[0],dir=directions[pref.dir]?+pref.dir:(animation?1:2)
 let act=actions.includes(pref.act)?pref.act:(animation?'Walk':'Run'),group=groups.includes(pref.group)?pref.group:'All'
 let layout=modes.includes(pref.layout)?pref.layout:'Solo'
 let cadence=animation?12:0, exposure=0
 let speed=[.25,.5,1,1.5].includes(pref.speed)?pref.speed:1
 let playing=!window.matchMedia('(prefers-reduced-motion: reduce)').matches,phase=0,last=0
 let active=false,serial=0,raf,artwork,tiles=[],solo,subset,ready=false
 let info=null,resumeReview=false,submitting=false,timeout,localOnly=false,saving=false,warning='',saveTimer
 let pendingDrafts={},loadNotice='Loading '+scope+' rounds…'
 // The native editor runs one task at a time. Keep the review filter
 // (queue) independent of an explicit request to send a follow-up.
 const followKey='scribble.'+scope+'-review.follow-up.v1'
 let follow=null,followNotice=''
 try{follow=JSON.parse(localStorage.getItem(followKey)||'null')}catch{}
 const requests=new Map(),attaching=new Set()
 const record=reviews[section]?.record||{}
 let useRevision=pref.useRevision!==false
 // Round history and Parts arrive independently. Keep the revision's
 // note key while loading, then let the saved library decide availability.
 const hasRevision=who=>who.id==='artist'&&(receivedRigLibrary
  ?!!library.cast?.[revision]
  :Object.values(record).some(item=>item.part===revision))
 const currentPart=(who=row)=>useRevision&&hasRevision(who)?revision:who.part
 const reviewId=who=>currentPart(who)===revision?'artist-revision':who.id
 const keyFor=(who=row,pose=act,angle=dir)=>[reviewId(who),pose,viewKeys[angle]].join('|')
 const current=()=>record[keyFor()]||{}
 const lastRound=()=>info?.rounds.at(-1)
 const alreadySent=(key,value)=>{
  const sent=lastRound()?.record[key]
  return !!value?.draftId&&value.draftId===sent?.draftId&&
   ['note','reference','frame','fps','lap'].every(k=>(value[k]??null)===(sent[k]??null))
 }
 const draft=(key=keyFor())=>{
  const value=record[key]||{}
  return alreadySent(key,value)?{vote:value.vote||''}:value
 }
 const by=name=>get('rr'+name)
 const pressed=(button,on)=>button.setAttribute('aria-pressed',String(on))
 function persistPrefs(next=previews){
  try{
   localStorage.setItem(prefKey,JSON.stringify({id:row.id,dir,act,group,layout,speed,useRevision,previews:next,reviewedMotion:true,reviewedBirdMotion:true}))
   return true
  }catch{return false}
 }
 const title=value=>[value.name,label(value.pose,value.id),directions[viewKeys.indexOf(value.view)],value.frame?'Frame '+value.frame:''].filter(Boolean).join(' · ')
 const chip=(name,i)=>`<button data-index="${i}">${esc(name)}</button>`
 function markup(){
  return `<div class="rr${animation?' rr-animation':''}">
   <div class="rr-head"><h1>${kind} Review</h1>
    <select id="rrGroup" aria-label="Cast group"></select>
    <select id="rrWho" aria-label="Character"></select>
    <div class="rr-nav"><button aria-label="Previous character" id="rrPrev" title="Previous character (←)">←</button><span id="rrCount"></span><button aria-label="Next character" id="rrNext" title="Next character (→)">→</button></div>
    <div class="rr-tools">${animation?'<button id="rrParts3D" aria-haspopup="dialog">3D parts</button>':''}<button id="rrInbox">Notes</button><button id="rrSubmit" class="primary" disabled>Submit round</button></div>
   </div>
   <div class="rr-grid"><div class="rr-player">
    <div id="rrActions" role="group" aria-label="Pose">${actions.filter(a=>!stories.includes(a)).map((a,i)=>chip(label(a),i)).join('')}</div>
    ${animation?`<div class="rr-character" id="rrCharacter"><div id="rrStories" role="group" aria-label="Character performances">${stories.map(a=>chip(label(a),actions.indexOf(a))).join('')}</div><div id="rrStoryHint"></div></div>`:''}
    <div class="rr-screen">
     <div class="rr-toolbar"><div id="rrModes">${modes.map(chip).join('')}</div>
      <div id="rrQueue" hidden>
       <button id="rrEarlier" aria-label="Previous review note">‹</button>
       <select id="rrClip" aria-label="Poses in review"></select>
       <button id="rrLater" aria-label="Next review note">›</button>
      </div>
      ${animation?'<button id="rrRuler" aria-label="Cast Height Ruler" aria-haspopup="dialog">Height ruler</button>':''}
      <button id="rrLineup" hidden>In game ↗</button>
      <button id="rrEdit">Edit in Parts ↗</button></div>
     <div id="rrStage"></div><div id="rrLoading" role="status"></div>
     <div class="rr-transport">
      <button id="rrPlay" title="Play or pause (Space)"></button>
      <button id="rrBack" title="Previous frame (,)" aria-label="Previous frame">‹</button>
      <input id="rrScrub" aria-label="Frame" type="range" min="0" value="0" step="1">
      <button id="rrForward" title="Next frame (.)" aria-label="Next frame">›</button>
      <output id="rrFrame"></output>
      ${animation?`<div id="rrCadence" role="group" aria-label="Preview frames per second">
       <span>FPS</span>
       ${[8,12,18,24,0].map(rate=>`<button type="button" data-fps="${rate}" aria-pressed="${cadence===rate}" aria-label="${rate?rate+' fps':'Native frame rate'}" title="${rate?rate+' held poses per second at 1×':'Use original frame timing'}">${rate||'Native'}</button>`).join('')}
      </div>`:''}
      <select aria-label="Playback speed" id="rrSpeed">${options([.25,.5,1,1.5].map(n=>[n,n+'×']),speed)}</select>
     </div>
    </div>
    <div id="rrTune" hidden role="group" aria-label="Animation preview">
     ${tuning.map(([key,name,min,max])=>`<div class="rr-control">
      <label for="rrTune${key}">${name}</label>
      <span><input type="number" aria-label="${name} percent" id="rrValue${key}" min="${min}" max="${max}">%</span>
      <input type="range" aria-label="${name}" id="rrTune${key}" min="${min}" max="${max}"></div>`).join('')}
     <div class="rr-tune-actions">
      <div class="rr-apply">
       <button id="rrApplyTune" class="primary">Apply to all poses</button>
       <div id="rrApplied" hidden><span role="status" id="rrAppliedLabel"></span><button id="rrUndoTune">Undo</button></div>
      </div>
      <button id="rrResetTune" title="Restore Animate settings for this view only">Reset preview</button>
     </div>
    </div>
    <div id="rrViews" role="group" aria-label="Direction"></div>
   </div>
   <aside class="rr-notes">
    <div class="kicker" id="rrEyebrow"></div><h2 id="rrName"></h2>
    <select id="rrVersion" aria-label="Rig version" hidden><option value="new">Cast revision</option><option value="saved">Original rig with edits</option></select>
    <div id="rrContext"></div>
    <button id="rrRemaining"></button>
    <div class="rr-votes" id="rrVotes">${['Keep current','Like it','Revise'].map(chip).join('')}</div>
    <div id="rrPrevious"></div>
    <label for="rrNote">New feedback</label>
    <div id="rrHint" role="status" hidden>Add a note to include this revision in a round.</div>
    <textarea id="rrNote" rows="4" aria-describedby="rrHint" placeholder="What would you change?"></textarea>
    <div id="rrPin"></div><div id="rrImage"></div>
    <div class="rr-attach"><button id="rrChoose">＋ Image</button><span>or paste with ⌘V</span><input type="file" id="rrFile" hidden accept="image/png,image/jpeg,image/webp"></div>
    <div id="rrSave" role="status"></div>
    <div id="rrRelated"></div>
    <div class="rr-round"><span id="rrNotice" role="status"></span> <button id="rrCancelQueue" hidden>Cancel queue</button> <button id="rrReport" hidden>Open ${kind} Rounds</button></div>
   </aside></div>
   ${animation?`<dialog id="rrPartsPanel" aria-labelledby="partsTitle"></dialog><dialog id="rrRulerDialog" aria-labelledby="rrRulerTitle">
    <div class="line"><h2 id="rrRulerTitle">Cast Height Ruler</h2><button id="rrRulerClose" autofocus>Back to review</button></div>
    <iframe title="Cast height comparison"></iframe>
   </dialog>`:''}
   <dialog id="rrDialog"><div class="line"><h2 id="rrDialogTitle"></h2><button id="rrClose">Close</button></div><div id="rrDialogBody"></div></dialog>
  </div>`
 }
 function select(part){
  const found=rows.find(r=>r.part===part||part===revision&&hasRevision(r))
  if(found&&hasRevision(found))useRevision=part===revision
  if(!found)return
  row=found;group='All';resumeReview=false;phase=0
  const saved=library.editing?.[part]
  if(viewKeys.includes(saved?.view))dir=viewKeys.indexOf(saved.view)
  if(!animation&&actions.includes(saved?.pose))act=saved.pose
 }
 // The round snapshot contains all earlier notes. Only changes belong to
 // this pass. Keep new drafts and explicit Revise requests alongside them.
 function collectReview(){
  const sent=lastRound()?.changes||{}
  queue.clear()
  for(const [key,value] of Object.entries({...sent,...record})){
   const prior=sent[key],local=draft(key)
   const accepted=['Like','Keep'].includes(value.vote)&&value.vote!==prior?.vote
   if(!local.note?.trim()&&!local.reference&&value.vote!=='Revise'&&(!prior||accepted))continue
   const who=rows.find(r=>r.id===value.id)
   if(!who||!viewKeys.includes(value.view)||!availableFor(who.part).includes(value.pose))continue
   if(value.part===revision&&!hasRevision(who))continue
   if(!queue.has(who))queue.set(who,[])
   queue.get(who).push({key,item:value})
  }
  for(const list of queue.values())list.sort(({item:a},{item:b})=>
   actions.indexOf(a.pose)-actions.indexOf(b.pose)||viewKeys.indexOf(a.view)-viewKeys.indexOf(b.view))
 }
 const inGroup=(who,g)=>batches.has(g)?batches.get(g).includes(who.part):g===reviewing?queue.has(who):g==='All'||who.group===g
 function reviewClips(){
  const list=queue.get(row)||[]
  by('Queue').hidden=group!==reviewing||!list.length
  if(by('Queue').hidden)return
  const current=list.findIndex(v=>v.key===keyFor())
  const choices=list.map(({key,item},i)=>{
   const version=hasRevision(row)?(item.part===revision?' · Cast':' · Original'):''
   return [key,(i+1)+'/'+list.length+' · '+label(item.pose)+' · '+directions[viewKeys.indexOf(item.view)]+version]
  })
  if(current<0)choices.unshift(['',list.length+' to review'])
  by('Clip').innerHTML=options(choices,current<0?'':keyFor())
  by('Earlier').disabled=by('Later').disabled=list.length===1&&current===0
 }
 function stepClip(delta){
  const list=queue.get(row)
  if(!list?.length)return
  const i=list.findIndex(v=>v.key===keyFor())
  jump(list[i<0?(delta>0?0:list.length-1):(i+delta+list.length)%list.length].item)
 }
 function selectOptions(){
  if(group===reviewing&&!queue.size){
   // The native round history can arrive after the local notes file.
   resumeReview=!info
   group='All'
  }
  subset=rows.filter(r=>inGroup(r,group))
  const round=batches.get(group)
  if(round)subset.sort((a,b)=>round.indexOf(a.part)-round.indexOf(b.part))
  by('Lineup').hidden=animation||!round
  by('Lineup').disabled=!receivedRigLibrary
  if(!subset.includes(row))row=subset[0]
  act=validPose(row.part,act)
  const select=by('Group')
  select.innerHTML=options(groups.map(n=>[n,n+' · '+rows.filter(r=>inGroup(r,n)).length]),group)
  if(select.options)select.options[groups.indexOf(reviewing)].disabled=!queue.size
  by('Who').innerHTML=options(subset.map(r=>[r.id,r.name]),row.id)
  by('Count').textContent=(subset.indexOf(row)+1)+' / '+subset.length
  by('Prev').disabled=by('Next').disabled=subset.length<2
  reviewClips()
 }
 function syncReview(){
  collectReview()
  // Never switch the displayed character under an active text edit.
  if(group===reviewing&&!queue.has(row)){group='All';persistPrefs()}
  selectOptions()
 }
 function chooseCharacter(who){
  if(group===reviewing){
   const list=queue.get(who)
   const current=who===row&&list.find(v=>v.key===keyFor())
   jump((current||list[0]).item)
  }else change(who,act,dir)
 }
 function change(who,pose,angle,frame,lap=0){
  resumeReview=false
  pose=validPose(who.part,pose)
  const changed=who!==row,newAct=pose!==act
  const outgoing=!changed&&newAct&&playing&&angle===dir&&frame==null&&act!=='Rest'?solo?.shown:null
  const target=tiles.find(t=>t.c.part===currentPart(who)&&t.c.act===pose&&t.c.dir===angle)
  // While turning in a single moving view, carry the current footfall.
  // Paused frames and multi-tile reviews retain the selected tile's clock.
  const turning=playing&&!changed&&!newAct&&angle!==dir&&frame==null&&
   (layout==='Solo'||layout==='Compare')&&(act==='Walk'||act==='Run')
  if(target&&turning)target.phase=phase
  else if(target)phase=target.phase
  else if(changed||newAct&&!sameStride(act,pose))phase=0
  row=who;act=pose;dir=angle
  if(!inGroup(row,group))group='All'
  if(frame!=null){playing=false;phase=lap+(frame-1)/configFor(act,dir).frames}
  if(changed)artwork=null
  selectOptions();refresh(outgoing,frame!=null)
 }
 function step(delta){
  chooseCharacter(subset[(subset.indexOf(row)+delta+subset.length)%subset.length])
 }
 // Hold the selected action while stepping through headings and then the
 // filtered cast. In review must never pick a clip outside the queue.
 function updateRemaining(){
  const remaining=by('Remaining')
  let count=0,next=null
  if(group===reviewing){
   const list=subset.flatMap(who=>queue.get(who)||[]).filter(v=>v.item.pose===act)
   const start=list.findIndex(v=>v.key===keyFor())+1
   for(const {key,item} of [...list.slice(start),...list.slice(0,start)]){
    if(record[key]?.vote)continue
    count++
    if(key!==keyFor())next??=()=>jump(item)
   }
  }else{
   const eligible=subset.filter(who=>availableFor(who.part).includes(act))
   const total=eligible.length*directions.length
   const start=eligible.indexOf(row)*directions.length+dir
   for(let step=1;step<=total;step++){
    const i=(start+step)%total,who=eligible[Math.floor(i/directions.length)],angle=i%directions.length
    if(record[keyFor(who,act,angle)]?.vote)continue
    count++
    if(step<total)next??=()=>change(who,act,angle)
   }
  }
  remaining.textContent=count?'Next unrated · '+count:'All rated'
  remaining.title=label(act)+' · '+group+' · '+count+' unrated views'
  remaining.disabled=!next
  remaining.onclick=next
 }
 function configFor(pose,index,subject=row,part=currentPart(subject)){
  const who=castIndex[subject.part]?.who??2
  const cfg={part,who,dir:index,act:pose}
  const clip=story(subject.id,pose)
  if(clip){
   // One exposure per authored frame when stepping. Playback may sample
   // between keys at higher cadences without changing the duration.
   const frames=Number(clip[2].split(';').pop().split(':')[0])
   return {c:{...cfg,speed:100,bounce:100,tilt:100,fps:12},seconds:frames/12,frames}
  }
  const bank=motions[pose],individual=bank?.players
  const prior=part===cast[who]+' · Ink'?individual?.[who]:null
  const c={...factory(cfg),...bank?.base,...window.rigTuning?.(part,pose,index),...(individual?.[motionId(cfg)]||prior),...cfg}
  if(pose!=='Rest')Object.assign(c,previews[keyFor(subject,pose,index)])
  // Keep the 2D reference on its original exposures. Give the game
  // renderer enough samples for smooth motion and accurate frame pins.
  if(animation)c.fps=pose==='Dribble'?30:Math.max(24,c.fps)
  const seconds=pose==='Rest'?1:pose==='Dribble'?0.6:clipSeconds(c)
  return {c,seconds,frames:pose==='Rest'?1:Math.max(1,Math.round(seconds*c.fps))}
 }


 // A decode belongs to one character. A previous selection cannot paint a new one.
 async function decode(part){
  const images=new Map(),pending=[]
  for(const k of new Set(artworkKeys(Object.values(viewsFor(part)).flat()))){
   const item=rigAsset(library,k)
   if(!item)throw Error('Missing part')
   for(const url of [item.url,item.talk?.url])if(url&&!images.has(url)){
    const im=new Image();im.src=url;images.set(url,im);pending.push(im.decode())
   }
  }
  await Promise.all(pending)
  return images
 }
 // Share the live Stand renderer with Characters. Loading a portrait must not
 // switch the selected review, change its version picker or write preferences.
 const portraits=new Map()
 // Both reviews resolve the same saved reference. Keep stable model IDs
 // separate from user-editable names and from the original Cap Boy.
 const kidGroup='Neighborhood kids'
 let firstLibrary=true
 function receiveKids(){
  const ids=[]
  for(const kid of ['Cass','Lottie','Giz','Frankie','Nell']){
   const part=library.kids09?.[kid],id='kids09-'+kid.toLowerCase()
   const index=rows.findIndex(r=>r.id===id)
   if(typeof part!=='string'||!Object.hasOwn(library.cast,part)||castIndex[part]){
    if(index>=0)rows.splice(index,1)
    continue
   }
   const entry=index>=0?rows[index]:{id,kid,group:kidGroup}
   entry.part=entry.name=part
   if(index<0)rows.push(entry)
   ids.push(part)
  }
  if(ids.length){
   if(!batches.has(kidGroup))groups.push(kidGroup)
   batches.set(kidGroup,ids)
   rows.sort((a,b)=>a.name.localeCompare(b.name))
   if(firstLibrary&&pref.id?.startsWith('kids09-')){
    row=rows.find(r=>r.id===pref.id)||row
    if(pref.group===kidGroup)group=kidGroup
   }
  }else if(batches.delete(kidGroup)){
   groups.splice(groups.indexOf(kidGroup),1)
   if(group===kidGroup)group='All'
  }
  firstLibrary=false
  if(!rows.includes(row))row=rows[0]
 }
 async function frontStand(part){
  const subject=rows.find(r=>r.part===part||part===revision&&r.id==='artist')
  if(!subject)throw Error('Unknown rig')
  const {c}=configFor('Rest',0,subject,part)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=480
  const images=await decode(part)
  window.characterPose(c,null,false,true,null,{ctx:canvas.getContext('2d'),images})
  return canvas.toDataURL()
 }
 function portrait(part){
  if(!portraits.has(part))portraits.set(part,frontStand(part))
  return portraits.get(part)
 }
 function frameAtPhase(u,n){return Math.floor(u*n+1e-6)%n}
 function updateTuning(){
  by('Tune').hidden=act==='Rest'||stories.includes(act)
  if(by('Tune').hidden)return
  const scope=currentPart()+' · '+act
  by('Tune').setAttribute('aria-label',scope+' · '+directions[dir]+' preview')
  by('ApplyTune').title='Copy Speed, Bounce and Tilt to all 8 views of '+scope
  by('UndoTune').title='Restore the previous previews for '+scope
  const applied=undoApply?.has(keyFor())??false
  by('ApplyTune').hidden=applied
  by('Applied').hidden=!applied
  by('AppliedLabel').textContent=applied?'✓ 8 views':''
  for(const [key] of tuning){
   by('Tune'+key).value=solo.c[key]
   by('Tune'+key).setAttribute('aria-valuetext',solo.c[key]+'%')
   by('Value'+key).value=solo.c[key]
  }
 }
 function repaintTuning(allViews){
  // Keep the same stride phase, including when paused on a pinned frame.
  for(const tile of tiles)if(tile.c.act===act&&(allViews||tile.c.dir===dir)){
   Object.assign(tile.c,configFor(act,tile.c.dir).c)
   tile.last=undefined
  }
  updateTuning();paint(0)
 }
 function tune(){
  if(undoApply?.has(keyFor()))undoApply=null
  repaintTuning(false)
  if(!persistPrefs())note('Could not save this preview on this device.')
 }
 function applyTuning(undo,keyboard){
  if(!ready||act==='Rest'||undo!==(undoApply?.has(keyFor())??false))return
  // Copy resolved values, including inherited settings and zeroes. Each
  // direction stays independently editable after this one-time copy.
  const values=Object.fromEntries(tuning.map(([key])=>[key,solo.c[key]]))
  const next={...previews}
  const previous=undo?undoApply:new Map(viewKeys.map((_,i)=>{
   const key=keyFor(row,act,i)
   return [key,previews[key]]
  }))
  for(const [key,prior] of previous){
   if(!undo)next[key]={...values}
   else if(prior)next[key]=prior
   else delete next[key]
  }
  if(!persistPrefs(next)){
   note('Could not save all 8 previews. No views changed.')
   return
  }
  previews=next
  undoApply=undo?null:previous
  repaintTuning(true)
  if(keyboard)by(undo?'ApplyTune':'UndoTune').focus({preventScroll:true})
 }
 function transport(){
  updateTuning()
  for(const [key] of tuning)by('Tune'+key).disabled=by('Value'+key).disabled=!ready
  for(const id of ['ApplyTune','UndoTune','ResetTune'])by(id).disabled=!ready||act==='Rest'
  const fixed=act==='Rest',still=fixed&&layout!=='All poses'
  by('Play').textContent=still?'Stand':playing?'Ⅱ  Pause':'▶  Play'
  for(const id of ['Play','Speed'])by(id).disabled=!ready||still
  for(const id of ['Back','Forward','Scrub'])by(id).disabled=!ready||fixed
  by('Scrub').max=solo.frames-1
  by('Frame').textContent=fixed?'Still':(frameAtPhase(phase,solo.frames)+1)+' / '+solo.frames
  by('Scrub').value=frameAtPhase(phase,solo.frames)
 }
 function seek(i,lap=Math.floor(phase)){
  playing=false;exposure=0
  const n=solo.frames
  phase=lap+((i%n+n)%n)/n
  for(const tile of tiles){tile.blend=null;tile.orbitOffset=undefined;tile.last=undefined;tile.phase=phase}
  paint(0);transport();pinUI();schedule()
 }
 function togglePlay(){
  if(act==='Rest'&&layout!=='All poses'||!ready)return
  if(playing){
   playing=false
   if(animation||solo.blend||solo.orbitOffset)seek(frameAtPhase(phase,solo.frames))
  }else{playing=true;last=0}
  transport();pinUI();schedule()
 }
 function schedule(){
  cancelAnimationFrame(raf)
  if(active&&ready&&playing&&!(animation&&(by('RulerDialog')?.open||by('PartsPanel')?.open))&&(act!=='Rest'||layout==='All poses'))raf=requestAnimationFrame(loop)
 }
 function loop(now){
  if(!active||!ready||!playing)return
  const delta=last?Math.max(0,now-last):0
  const dt=animation?delta:Math.min(80,delta)
  last=now
  // One exposure clock for every tile. Retain fractional holds, including
  // at 18 fps, without changing source timing, pins or the game clock.
  // Carry unshown milliseconds across live rate changes, including Native.
  let elapsed=dt*speed+exposure
  if(cadence){
   const ticks=Math.floor((elapsed*cadence+1e-6)/1000)
   const shown=ticks*1000/cadence
   exposure=Math.max(0,elapsed-shown)
   elapsed=shown
  }else exposure=0
  // Keep the scrubber on the selected tile. Others can have different
  // speeds and cycle lengths, even when showing the same action.
  for(const tile of tiles)if(tile.c.act!=='Rest'){
   tile.phase+=elapsed*tile.c.speed/(100000*tile.seconds)
  }
  phase=solo.phase
  paint(dt);schedule()
 }
 function paint(dt){
  if(!ready)return
  for(const tile of tiles){
   // The strip gives a contact sheet. Refresh it on seek, pause, turn and
   // tuning rather than drawing another eight 3D models on every tick.
   if(animation&&tile.thumb&&playing&&tile.last!=null&&dt>0)continue
   const {c,frames,phase:u}=tile
   const n=frameAtPhase(u,frames)
   const time=c.act==='Rest'?null:cadence&&playing?u:n/frames+(animation?Math.floor(u):c.part==='Mountain · Ink'?Math.floor(u)%orbitCycles(c):0)
   if(animation){
    if(tile.last!==time){
     projection.render(tile,time)
     tile.last=time
    }
    continue
   }
   if(tile.last===time&&!tile.blend)continue
   if(tile.blend)tile.blend.progress+=dt/actionBlendMs
   const result=window.characterPose(c,time,false,time===null,tile.blend,tile)
   tile.shown=result.sampled;tile.last=time
   if(tile.blend?.progress>=1)tile.blend=null
  }
  const i=frameAtPhase(phase,solo.frames)
  if(+by('Scrub').value!==i){
   by('Scrub').value=i;by('Frame').textContent=(i+1)+' / '+solo.frames
  }
 }
 function tile(parent,pose,index,side,caption){
  const target=document.createElement(caption?'button':'div')
  target.className='rr-cell'
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=side
  canvas.setAttribute('aria-hidden','true')
  target.append(canvas)
  if(caption){
   const span=document.createElement('span');span.textContent=caption;target.append(span)
   target.dataset.caption=caption
   pressed(target,index===dir&&pose===act)
   target.dataset.key=keyFor(row,pose,index)
   target.onclick=()=>change(row,pose,index)
  }
  parent.append(target)
  const item={...configFor(pose,index),thumb:side===216,phase,ctx:canvas.getContext('2d'),images:artwork.images}
  tiles.push(item)
  return item
 }
 function compare(stage,token){
  const like=originalLikes[row.id],img=new Image()
  const ref=document.createElement('button'),crop=document.createElement('canvas')
  crop.width=crop.height=960
  const caption=row.kid?'Kids 09 concept':like?'Original Like':'Cast Review'
  ref.className='rr-reference'
  ref.title='Enlarge the full reference'
  ref.innerHTML=`<span>${caption} ↗</span>`
  ref.prepend(crop);stage.append(ref)
  img.src=row.kid?'Mac/Kids-09/'+(row.kid==='Lottie'?'Front':row.kid)+'.png':
   like?'Original-Likes/'+like.path:'Cast/'+row.id+'.png'
  img.alt=row.name+' · '+caption
  ref.onclick=()=>dialog(img.alt,img)
  img.decode().then(()=>{
   if(token!==serial)return
   const panel=row.kid?0:/^b\d+$/.test(row.id)?([0,4].includes(dir)?2:1):act==='Talk'?2:1
   const w=row.kid?img.naturalWidth:img.naturalWidth/3
   const ctx=crop.getContext('2d')
   // Align the approved drawing to the height and footline of this
   // character's front Stand. Stay still while the live pose moves.
   const height=img.naturalHeight
   let scale=720/height,bottom=790,sole=height*.965
   try{
    const sample=document.createElement('canvas')
    sample.width=sample.height=480
    const g=sample.getContext('2d',{willReadFrequently:true})
    const extent=()=>{
     const a=g.getImageData(0,0,480,480).data
     let lo=3,hi=a.length-1
     while(lo<hi&&a[lo]<64)lo+=4
     while(hi>lo&&a[hi]<64)hi-=4
     const end=Math.floor(hi/1920)+1
     return [end,end-Math.floor(lo/1920)]
    }
    const {c}=configFor('Rest',0)
    window.characterPose(c,null,false,true,null,{ctx:g,images:artwork.images})
    const [base,h]=extent()
    g.resetTransform();g.clearRect(0,0,480,480)
    g.drawImage(img,w*panel,0,w,height,0,0,480,480)
    const [y,size]=extent()
    if(h>12&&size>12&&size<480){
     bottom=base*2;sole=y*height/480
     scale=Math.min(930/w,h*960/(size*height))
    }
   }catch{} // Local WebKit builds can restrict reading file-based pixels.
   ctx.drawImage(img,w*panel,0,w,height,(960-w*scale)/2,bottom-sole*scale,w*scale,height*scale)
  }).catch(()=>ref.textContent='Reference unavailable')
 }
 function markNotes(){
  updateRemaining()
  const all=Object.keys(record).filter(k=>record[k].vote||record[k].note?.trim()||record[k].reference)
  const keys=group===reviewing?queue.get(row).map(v=>v.key):all
  for(const b of actionButtons()){
   const pose=actions[+b.dataset.index]
   b.classList.toggle('marked',keys.some(k=>k.startsWith(reviewId(row)+'|'+pose+'|')))
  }
  // A Like belongs to the exact rig, pose and view, even after it leaves In review.
  for(const b of area.querySelectorAll('.rr-cell[data-key]')){
   const {key,caption}=b.dataset,liked=record[key]?.vote==='Like'
   b.classList.toggle('liked',liked)
   b.classList.toggle('marked',!liked&&keys.includes(key))
   b.setAttribute('aria-label',liked?caption+' · Liked':caption)
  }
  by('Inbox').textContent=all.length?'Notes · '+all.length:'Notes'
 }
 async function refresh(outgoing,pinned=false){
  if(!active)return
  const token=++serial
  const prior=new Map()
  if(!pinned)for(const tile of tiles){
   if(tile.c.part===currentPart())prior.set(keyFor(row,tile.c.act,tile.c.dir),tile.phase)
  }
  ready=false;cancelAnimationFrame(raf);last=0;tiles=[]
  const stage=by('Stage'),views=by('Views')
  stage.replaceChildren();views.replaceChildren()
  stage.className=layout.startsWith('All')?'rr-multi':layout==='Compare'?'rr-compare':'rr-single'
  for(const b of by('Modes').children)pressed(b,modes[+b.dataset.index]===layout)
  const available=availableFor(currentPart())
  for(const b of actionButtons()){
   const pose=actions[+b.dataset.index]
   if(stories.includes(pose)){
    b.textContent=label(pose)
    b.title=story(row.id,pose)?.[1]||''
   }
   b.hidden=!available.includes(pose)
   pressed(b,pose===act)
  }
  if(animation){
   by('Character').hidden=!castStories[row.id]
   by('StoryHint').textContent=story(row.id,act)?.[1]||'Character Development · Choose a performance above'
   by('Edit').hidden=stories.includes(act)
   stage.classList.toggle('rr-stories-grid',layout==='All poses'&&stories.includes(act))
  }
  by('Name').textContent=row.name
  by('Version').hidden=!hasRevision(row)
  by('Version').value=useRevision?'new':'saved'
  by('Eyebrow').textContent=row.group+'  /  '+(animation?'3D animation':act==='Rest'?'Rig':'Motion')
  by('Context').textContent=label(act)+' · '+directions[dir]
  by('Loading').textContent=animation?'Loading 3D model…':'Loading saved rig…'
  by('Lineup').disabled=by('Edit').disabled=!receivedRigLibrary
  solo=configFor(act,dir)
  transport();feedback();persistPrefs()
  if(!receivedRigLibrary)return
  if(!viewsFor(currentPart())){by('Loading').textContent='This rig is missing from Character Parts.';return}
  try{
   if(!artwork){
    if(animation){
     projection??=motionProjection()
     artwork={pending:projection.load(currentPart(),row.id)}
    }else artwork={pending:decode(currentPart())}
   }
   const loaded=await artwork.pending
   if(token!==serial||!active)return
   if(animation){
    if(!artwork.installed){loaded();artwork.installed=true}
    projection.compare=null
   }else artwork.images=loaded
   // Keep each set readable in All poses. Selecting a different row
   // changes the set, preserving the regular 7–8 pose sheet.
   if(layout==='All poses')available.filter(a=>stories.includes(a)===stories.includes(act)).forEach(a=>tile(stage,a,dir,480,label(a)))
   else if(layout==='All views')directions.forEach((name,i)=>tile(stage,act,i,480,name))
   else{
    tile(stage,act,dir,960)
    if(layout==='Compare'){
     if(animation)projection.pair(stage,act)
     else compare(stage,token)
    }
   }
   const grid=layout==='All views'
   views.hidden=grid
   if(!grid)directions.forEach((name,i)=>tile(views,act,i,216,name))
   solo=tiles.find(t=>t.c.act===act&&t.c.dir===dir)
   for(const tile of tiles)if(tile!==solo){
    const {act:pose,dir:angle}=tile.c
    tile.phase=prior.get(keyFor(row,pose,angle))??(pose===act||!playing?phase:0)
   }
   if(outgoing&&act!=='Rest'&&layout==='Solo'&&(outgoing.mats?.paths||outgoing.mats?.flight||outgoing.mats?.classic||courtClip(solo.c)))
    solo.blend={from:outgoing,progress:0}
   ready=true
   by('Loading').textContent=''
   transport();paint(0);markNotes();schedule()
  }catch(err){
   if(token!==serial)return
   ready=false;artwork=null;transport()
   by('Loading').textContent=animation?'Couldn’t open this 3D model. Choose another character or reopen Studio.':'Couldn’t load this view. Check the layers in Parts.'
   console.error(err)
  }
 }


 // Store a separate draft for every action and direction. A vote alone is
 // never a submission. Keep an immutable copy of each sent note in Rig Rounds.
 const votes=['Keep','Like','Revise']
 const likeButton=()=>by('Votes').children[votes.indexOf('Like')]
 function framePin(){
  if(playing||act==='Rest')return {}
  return {frame:frameAtPhase(phase,solo.frames)+1,fps:solo.c.fps,
   lap:animation?Math.floor(phase):row.part==='Mountain · Ink'?Math.floor(phase)%orbitCycles(solo.c):0}
 }
 function details(){
  return {id:row.id,name:currentPart()===revision?revision:row.name,part:currentPart(),pose:act,view:viewKeys[dir],build:labBuild,
   ...(animation?{preview:{speed:solo.c.speed,bounce:solo.c.bounce,tilt:solo.c.tilt}}:{})}
 }
 function edit(patch,context=details(),pin=framePin()){
  const key=[context.part===revision?'artist-revision':context.id,context.pose,context.view].join('|')
  resumeReview=false
  const prior=record[key]||{},fresh=alreadySent(key,prior),old=draft(key)
  let value={...prior,...context,...patch}
  if('vote' in patch){
   delete value.voteBeforeNote
  }else{
   value={note:'',vote:'',...old,...context,...patch}
   // A new note defaults to Revise. Restore the previous choice on
   // erasure unless the reviewer has explicitly voted in the meantime.
   if('note' in patch){
    if(!patch.note.trim()){
     if(!old.note)return
     value.note=''
     value.vote=old.voteBeforeNote??value.vote
     delete value.voteBeforeNote
    }else if(!old.note?.trim()){
     value.voteBeforeNote=old.vote||''
     value.vote='Revise'
    }
   }
   if(!old.draftId||fresh||!old.note&&!old.reference){
    value.draftId=crypto.randomUUID()
    if(!('frame' in patch))Object.assign(value,pin)
   }else if(old.draftId===pendingDrafts[key]?.draftId)value.draftId=crypto.randomUUID()
   if(!value.reference)delete value.reference
   if(value.frame==null){delete value.frame;delete value.fps;delete value.lap}
   if(!value.note&&!value.reference)value={...context,vote:value.vote||'',note:''}
  }
  if(value.note||value.reference||value.vote)record[key]=value
  else delete record[key]
  saveNotes()
  if(follow)checkFollow()
  if(!active)return
  // Text changes inside an existing draft leave queue membership intact.
  if(!('note' in patch&&patch.note.trim()&&old.note?.trim()))syncReview()
  markNotes();roundUI()
  if(key===keyFor()){
   pinUI();voteUI()
   if('reference' in patch)attachmentUI()
  }
 }
 function saveNotes(){
  const updated=new Date(Math.max(Date.now(),(Date.parse(reviews.updated)||0)+1)).toISOString()
  reviews[section]={type:'laces-'+scope+'-v1',record,updated}
  reviews.updated=updated
  let local=false
  try{localStorage.setItem(reviewKey,JSON.stringify(reviews));local=true}catch{}
  saving=true;warning='';clearTimeout(saveTimer)
  const finish=ok=>{
   if(reviews[section].updated!==updated)return
   clearTimeout(saveTimer)
   saving=false;localOnly=!ok
   if(follow)checkFollow()
   warning=ok?'':local?'Saved in the app only. Check Object Reviews.json.':'Save failed. Export your notes before closing.'
   if(active)roundUI()
  }
  saveTimer=setTimeout(()=>finish(false),4000)
  window.reviewSaved=(time,ok)=>{if(time===updated)finish(ok)}
  send({reviews})
 }
 function drafts(){
  const pending=[],last=lastRound()
  let missing
  for(const key of Object.keys(record)){
   const item=draft(key)
   if(item.reference&&!item.note?.trim())missing??=key
   if(item.note?.trim()||info?.retry&&last?.changes[key]&&record[key].note?.trim())pending.push(key)
  }
  const ready=!!info&&pending.length>0&&!missing&&!attaching.size&&!saving&&!localOnly&&!submitting
  return {pending,missing,ready}
 }
 // A round contains every changed note on disk. Never let later typing,
 // pins or attachments hitch a ride on an earlier click. Ignore changes
 // to unrelated votes and the order of JSON keys after an app refresh.
 function followStamp(keys){
  return JSON.stringify(keys.slice().sort().map(key=>{
   const {draftId,note,reference,frame,fps,lap,vote}=record[key]
   return [key,draftId,note,reference,frame,fps,lap,vote]
  }))
 }
 function cancelFollow(message){
  follow=null;followNotice=message
  try{localStorage.removeItem(followKey)}catch{}
 }
 function queueFollow(){
  const {ready,pending}=drafts()
  if(!ready||follow||!info.busy||!lastRound()?.id)return
  const next={base:lastRound().id,stamp:followStamp(pending)}
  try{
   localStorage.setItem(followKey,JSON.stringify(next))
   follow=next;followNotice=''
  }catch{followNotice='Could not save the queue. Submit your saved drafts when this round finishes.'}
  roundUI()
 }
 function checkFollow(){
  if(!follow||!info)return
  const last=lastRound(),{pending,ready,missing}=drafts()
  if(last?.id!==follow.base||info.retry)
   return cancelFollow('The previous round changed or stopped. Check your drafts before submitting.')
  if(missing||followStamp(pending)!==follow.stamp)
   return cancelFollow('Drafts changed. '+(info.busy?'Queue again':'Submit again')+' when ready.')
  // An unrelated Like can still be flushing when the worker finishes.
  if(saving)return
  if(localOnly)return cancelFollow('Queue cancelled. Save your drafts before submitting.')
  if(info.busy)return
  if(!ready||last?.status!=='finished')
   return cancelFollow('Check your saved drafts before submitting.')
  // Consume before sending. A second completion, timeout or reload cannot
  // start a second task. Native still checks the base ID and saved record.
  cancelFollow('')
  requestRounds('submit')
 }
 function roundUI(){
  const {pending,missing,ready}=drafts()
  const button=by('Submit'),busy=info?.busy
  button.disabled=!ready||!!follow
  const label=follow?'Queued':busy?(pending.length?'Queue round':'In progress'):info?.retry?'Retry round':'Submit round'
  button.textContent=submitting?'Starting…':label+(info&&pending.length?' · '+pending.length:'')
  by('CancelQueue').hidden=!follow
  by('Report').hidden=!info?.report
  by('Save').textContent=warning||(saving?'Saving…':reviews[section]?'Saved to Object Reviews.json':'Notes save automatically')
  by('Save').classList.toggle('rr-error',!!warning)
  by('Notice').textContent=missing?'Describe the image for '+title(record[missing])+' before submitting.':
   follow?'Queued for the end of this round. Editing drafts cancels the queue.':
   followNotice||(busy&&pending.length?'A round is running. Queue these drafts to submit when it finishes.':info?.notice||loadNotice)
 }
 function voteUI(){
  by('Hint').hidden=current().vote!=='Revise'||!!current().note?.trim()
  for(const b of by('Votes').children)pressed(b,current().vote===votes[+b.dataset.index])
 }
 function pinUI(){
  const holder=by('Pin'),item=draft()
  holder.replaceChildren()
  if(item.frame){
   holder.append(button('Frame '+item.frame,()=>seek(item.frame-1,item.lap??0)),button('Unpin',()=>edit({frame:null,fps:null,lap:null})))
  }else if(act!=='Rest'){
   if(!playing&&(item.note||item.reference))holder.append(button('Pin frame '+(frameAtPhase(phase,solo.frames)+1),()=>edit(framePin())))
   else holder.textContent=!playing?'New feedback will include frame '+(frameAtPhase(phase,solo.frames)+1)+'.':'Pause to leave a frame note.'
  }
 }
 function button(text,click){
  const b=document.createElement('button');b.textContent=text;b.onclick=click;return b
 }
 function dialog(heading,...content){
  by('DialogTitle').textContent=heading
  by('DialogBody').replaceChildren(...content)
  if(!by('Dialog').open)by('Dialog').showModal()
 }
 function jump(item){
  const who=rows.find(r=>r.id===item.id)
  if(!who||!actions.includes(item.pose)||!viewKeys.includes(item.view))return
  by('Dialog').close()
  if(hasRevision(who)&&item.part){
   useRevision=item.part===revision
   artwork=null
  }
  change(who,item.pose,viewKeys.indexOf(item.view),item.frame,item.lap||0)
 }
 function entry(item,tag){
  const line=document.createElement('div')
  line.className='rr-entry'
  const archived=!availableFor(item.part).includes(item.pose)
  const jumpHere=button(title(item)+(archived?' · Archived':''),()=>jump(item))
  jumpHere.disabled=archived
  const body=document.createElement('p');body.textContent=item.note||item.vote||'Image'
  const sub=document.createElement('small');sub.textContent=tag
  line.append(sub,jumpHere,body)
  if(item.reference)thumbnail(line,item.reference)
  return line
 }
 function previous(key){
  return (info?.rounds||[]).slice().reverse().filter(round=>round.changes?.[key]).map(round=>entry(round.changes[key],round.label))
 }
 function feedback(){
  by('Note').value=draft().note||''
  by('Note').setAttribute('aria-label',title(details())+' feedback')
  voteUI();pinUI();attachmentUI()
  const history=previous(keyFor())
  by('Previous').replaceChildren()
  if(history.length){
   const box=document.createElement('details')
   box.open=true
   box.innerHTML='<summary>Previous feedback</summary>'
   box.append(history.shift())
   if(history.length){
    const older=document.createElement('details')
    older.innerHTML='<summary>Earlier notes</summary>'
    older.append(...history);box.append(older)
   }
   by('Previous').append(box)
  }
  const other=Object.entries(record).filter(([key,item])=>key!==keyFor()&&item.id===row.id)
  const related=by('Related')
  related.replaceChildren()
  if(other.length){
   const box=document.createElement('details')
   box.innerHTML=`<summary>On this character · ${other.length}</summary>`
   for(const [key,value] of other)box.append(entry(value,alreadySent(key,value)?'Submitted':value.vote||'Draft'))
   related.append(box)
  }
  markNotes();roundUI()
 }
 function inbox(){
  const items=Object.entries(record).filter(([,r])=>r.note||r.vote||r.reference)
  const panel=document.createElement('div')
  const exportBtn=button('Export notes ↓',()=>{
   window.download(new Blob([JSON.stringify({type:'laces-'+scope+'-v1',record,rounds:info?.rounds||[]},null,2)],{type:'application/json'}),'Laces-'+scope+'-notes.json')
  })
  if(items.length)panel.append(exportBtn)
  if(localOnly)panel.append(button('Retry save',()=>{saveNotes();by('Dialog').close();roundUI()}))
  for(const type of ['Drafts','Submitted','Votes']){
   const list=items.filter(([k,r])=>(!r.note&&!r.reference?'Votes':alreadySent(k,r)?'Submitted':'Drafts')===type)
   if(!list.length)continue
   const h=document.createElement('h3');h.textContent=type+' · '+list.length;panel.append(h)
   for(const [,value] of list)panel.append(entry(value,value.vote||label(value.pose,value.id)))
  }
  if(!items.length)panel.textContent='Your notes and votes will appear here. Each one links back to its pose and direction.'
  dialog(kind+' notes',panel)
 }
 window[scope+'RoundState']=state=>{
  clearTimeout(timeout)
  const was=lastRound()?.id
  info=state;submitting=false;pendingDrafts={}
  if(follow)checkFollow()
  if(!active)return
  if(was!==lastRound()?.id||resumeReview){
   if(resumeReview)group=reviewing
   resumeReview=false
   syncReview();feedback()
   if(by('Dialog').open&&by('DialogTitle').textContent===kind+' notes')inbox()
  }
  roundUI()
 }
 function requestRounds(action){
  clearTimeout(timeout)
  const submit=action==='submit'
  if(submit){
   if(!drafts().ready||info.busy||follow)return
   followNotice='';submitting=true
   if(active)roundUI()
  }
  // Edits replace rows. Retain the outgoing tokens until the reply so that
  // a quick edit, including an unpin or image removal, stays a fresh draft.
  if(submit||action==='load')pendingDrafts={...record}
  const request=animation?{animationRound:action}:{castRound:action,rig:true}
  send({...request,...(submit?{record,base:lastRound()?.id||''}:{})})
  timeout=setTimeout(()=>{
   submitting=false
   if(!info)loadNotice='Reopen Scribble Studio to enable '+kind+' Rounds. Your notes still autosave.'
   else info.notice='No confirmation received. Check '+kind+' Rounds before retrying.'
   if(active)roundUI()
  },4500)
 }


 // The existing immutable JPEG store is shared with Cast Review. Capture
 // the target before decoding, so a quick view change never moves a paste.
 function reference(id,image){
  if(!requests.has(id))return false
  requests.get(id).finish(image)
  return true
 }
 function jpg(id,image){
  if(requests.has(id))return requests.get(id).pending
  let finish
  const pending=new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>finish(null),10000)
   finish=value=>{
    clearTimeout(timer);requests.delete(id)
    if(value?.startsWith('data:image/jpeg;base64,'))resolve(value)
    else reject(Error('No image'))
   }
  })
  requests.set(id,{pending,finish})
  send({castRound:'reference',id,...(image?{image}:{})})
  return pending
 }
 function thumbnail(box,id){
  const b=button('Loading image…',()=>{});b.disabled=true;b.className='rr-thumb';box.append(b)
  jpg(id).then(src=>{
   const img=new Image();img.src=src;img.alt='Enlarge feedback image'
   b.replaceChildren(img);b.disabled=false
   b.onclick=()=>dialog('Feedback image',img.cloneNode())
  }).catch(()=>b.textContent='Image unavailable')
 }
 function attachmentUI(){
  const box=by('Image'),ref=draft().reference
  box.replaceChildren()
  const busy=attaching.has(keyFor())
  by('Choose').disabled=busy
  by('Choose').textContent=busy?'Saving image…':ref?'Replace image':'＋ Image'
  if(ref){
   thumbnail(box,ref)
   const remove=button('Remove',()=>edit({reference:undefined}))
   remove.disabled=busy;box.append(remove)
  }
 }
 async function attach(file){
  const key=keyFor(),context=details(),pin=framePin()
  if(!file||attaching.has(key)||by('Dialog').open)return
  attaching.add(key);attachmentUI();roundUI()
  const url=URL.createObjectURL(file)
  try{
   const img=new Image();img.src=url;await img.decode()
   const canvas=document.createElement('canvas'),scale=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight))
   canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
   const ctx=canvas.getContext('2d')
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)
   let image=canvas.toDataURL('image/jpeg',.91)
   if(image.length>4000000)image=canvas.toDataURL('image/jpeg',.72)
   if(image.length>4000000)throw Error()
   const id=crypto.randomUUID()
   await jpg(id,image)
   edit({reference:id},context,pin)
  }catch{note('Could not attach the image to '+title(context)+'. Try a smaller PNG or JPEG.')}
  finally{
   URL.revokeObjectURL(url);attaching.delete(key)
   if(active){if(key===keyFor())attachmentUI();roundUI()}
  }
 }
 function paste(e){
  if(!active||by('Dialog').open||root.querySelector?.('dialog[open]')||e.defaultPrevented||root.activeElement?.matches('input,select'))return
  const file=Array.from(e.clipboardData?.files||[]).find(f=>f.type.startsWith('image/'))||
   Array.from(e.clipboardData?.items||[]).find(i=>i.kind==='file'&&i.type.startsWith('image/'))?.getAsFile()
  if(file){e.preventDefault();attach(file)}
 }
 function keyboard(e){
  // The sidebar is in another shadow root. Let Space activate whichever
  // control has keyboard focus, including a navigation button.
  const focus=e.composedPath?.()[0]||root.activeElement
  if(!active||e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.isComposing||by('Dialog').open||
    root.querySelector?.('dialog[open]')||focus?.isContentEditable||
    focus?.matches?.('input,textarea,select')||
    (e.code==='Space'&&focus?.matches?.('button,summary,a,[role=button]')))return
  if(e.key==='l'||e.key==='L'||(!e.key&&e.code==='KeyL')){
   e.preventDefault()
   if(!e.repeat)likeButton().click()
   return
  }
  const op={ArrowLeft:'Prev',ArrowRight:'Next',Comma:'Back',Period:'Forward',Space:'Play'}[e.code]
  if(op){e.preventDefault();if(op!=='Play'||!e.repeat)by(op).click()}
 }
 function rulerMessage(e){
  const dialog=by('RulerDialog')
  if(dialog?.open&&e.data==='close-cast-ruler'&&e.source===dialog.querySelector('iframe').contentWindow)dialog.close()
 }
 function open(){
  active=true;area.innerHTML=markup()
  if(animation){
   const dialog=by('RulerDialog')
   by('Parts3D').onclick=()=>{
    cancelAnimationFrame(raf)
    openSharedParts(by('PartsPanel'),rows,row.id,changed=>{
     if(!active)return
     last=0
     if(changed){artwork=null;refresh()}
     else schedule()
    })
   }
   by('Ruler').onclick=()=>{
    cancelAnimationFrame(raf)
    const frame=dialog.querySelector('iframe')
    if(!frame.hasAttribute('src'))frame.src='Cast-Ruler.html#'+encodeURIComponent(row.id)
    dialog.showModal()
   }
   by('RulerClose').onclick=()=>dialog.close()
   dialog.onclose=()=>{if(active){last=0;schedule()}}
   window.addEventListener('message',rulerMessage)
  }
  collectReview()
  selectOptions()
  by('Group').onchange=e=>{
   group=e.target.value
   const first=rows.find(r=>r.part===batches.get(group)?.[0])||rows.find(r=>inGroup(r,group))
   if(!first){selectOptions();return}
   chooseCharacter(group===reviewing&&queue.has(row)?row:first)
  }
  by('Version').onchange=e=>{
   useRevision=e.target.value==='new'
   artwork=null
   reviewClips()
   refresh()
  }
  by('Who').onchange=e=>chooseCharacter(subset.find(r=>r.id===e.target.value))
  by('Clip').onchange=e=>{
   const target=queue.get(row)?.find(v=>v.key===e.target.value)
   if(target)jump(target.item)
  }
  by('Earlier').onclick=()=>stepClip(-1);by('Later').onclick=()=>stepClip(1)
  by('Next').onclick=()=>step(1);by('Prev').onclick=()=>step(-1)
  by('Play').onclick=togglePlay
  by('Back').onclick=()=>seek(+by('Scrub').value-1)
  by('Forward').onclick=()=>seek(+by('Scrub').value+1)
  by('Scrub').oninput=e=>seek(+e.target.value)
  for(const [key,,low,high] of tuning){
   const apply=value=>{
    if(!ready||act==='Rest'||!Number.isFinite(value))return
    const clip=keyFor()
    const values=previews[clip]??={}
    values[key]=Math.max(low,Math.min(high,Math.round(value)))
    tune()
   }
   const number=by('Value'+key)
   by('Tune'+key).oninput=e=>apply(+e.target.value)
   number.oninput=()=>{
    const value=+number.value
    if(number.value!==''&&Number.isInteger(value)&&value>=low&&value<=high)apply(value)
   }
   number.onchange=()=>number.value===''?updateTuning():apply(+number.value)
  }
  by('ApplyTune').onclick=e=>applyTuning(false,e.detail===0)
  by('UndoTune').onclick=e=>applyTuning(true,e.detail===0)
  by('ResetTune').onclick=()=>{
   delete previews[keyFor()]
   tune()
  }
  if(animation){
   const rates=by('Cadence').querySelectorAll('button[data-fps]')
   for(const button of rates)button.onclick=()=>{
    cadence=Number(button.dataset.fps)
    for(const choice of rates)choice.setAttribute('aria-pressed',String(choice===button))
   }
  }
  by('Speed').onchange=e=>{speed=+e.target.value;persistPrefs()}
  for(const b of actionButtons())b.onclick=()=>change(row,actions[+b.dataset.index],dir)
  for(const b of by('Modes').children)b.onclick=()=>{layout=modes[+b.dataset.index];refresh()}
  likeButton().title='Like it (L)'
  likeButton().setAttribute('aria-keyshortcuts','L')
  for(const b of by('Votes').children)b.onclick=()=>{
   const vote=votes[+b.dataset.index]
   const next=current().vote===vote?'':vote
   edit({vote:next})
   if(next==='Revise'&&!by('Note').value.trim()){
    by('Hint').hidden=false
    by('Note').focus()
   }
  }
  by('Note').oninput=e=>edit({note:e.target.value})
  by('Choose').onclick=()=>by('File').click()
  by('File').onchange=e=>{attach(e.target.files[0]);e.target.value=''}
  by('Submit').onclick=()=>info?.busy?queueFollow():requestRounds('submit')
  by('CancelQueue').onclick=()=>{cancelFollow('Queue cancelled. Your drafts are still saved.');roundUI()}
  by('Report').onclick=()=>requestRounds('report')
  by('Inbox').onclick=inbox
  by('Close').onclick=()=>by('Dialog').close()
  by('Lineup').onclick=()=>{
   if(batches.has(group)&&receivedRigLibrary)playtest('lineup',{
    parts:subset.map(r=>r.part),dir,act,round:true
   })
  }
  by('Edit').onclick=()=>{
   leave()
   send({view:'Character Parts.html',index:-1,character:'rig:'+JSON.stringify({name:currentPart(),pose:stories.includes(act)?'Rest':act==='Dribble'?'Idle':act,view:viewKeys[dir]})})
  }
  window.addEventListener('keydown',keyboard)
  window.addEventListener('paste',paste)
  refresh()
  requestRounds('load')
 }
 function leave(){
  if(!active)return
  active=false;ready=false;serial++;cancelAnimationFrame(raf)
  if(animation&&by('PartsPanel')?.open)by('PartsPanel').close()
  window.removeEventListener('message',rulerMessage)
  window.removeEventListener('keydown',keyboard)
  window.removeEventListener('paste',paste)
  tiles=[];artwork=null;solo=null
  projection?.dispose();projection=null
 }
 // Hot reload can return to another tool while the submitted round runs.
 if(follow)requestRounds('load')
 return {open,openNotes:inbox,leave,reference,jpg,select,portrait,receiveKids,supports:part=>rows.some(r=>r.part===part||part===revision&&hasRevision(r)),clearPortraits:()=>portraits.clear(),refresh(){
  artwork=null
  if(active){syncReview();refresh()}
 },get busy(){return saving||attaching.size>0||submitting||!!(active&&animation&&by('PartsPanel')?.open)}}

}

const rigReview=createMotionReview(false)
const animationReview=createMotionReview(true)

// The fitting room already binds the production meshes to the published
// Parts project. Only one model is installed at a time. Each cell copies
// that model at its own heading before the next cell turns it.
function motionProjection(){
 const stage=document.createElement('canvas'),engine=openFittings(null,stage)
 let zoom=1,character
 function copy(ctx,source,scale){
  const size=ctx.canvas.width
  ctx.clearRect(0,0,size,size)
  ctx.drawImage(source,(1-scale)*size/2,(.85-scale*397/480)*size,scale*size,scale*size)
 }
 return {
  compare:null,
  async load(part,id){
   const install=await engine.load(part,packLiveRig(part),id)
   // Install only after the review verifies the selection is still current.
   return ()=>{
    install()
    character=id
    zoom=1
    const sheet=engine.draw('Rest',0,0)
    // Keep the same 2D/3D framing at every point of the stride, allowing
    // for each character's silhouette and the extra headroom on a hop.
    try{
     const {width,height}=sheet
     const pixels=sheet.getContext('2d').getImageData(0,0,width,height).data
     let half=0,tall=0
     for(let i=3;i<pixels.length;i+=4)if(pixels[i]>100){
      half=Math.max(half,Math.abs((i>>2)%width-width/2))
      tall=Math.max(tall,height*397/480-Math.floor((i>>2)/width))
     }
     if(tall>0)zoom=Math.min(.72*height/(tall+55),.4*width/(half+32),2.15)
    }catch{} // Local file policy can restrict pixel reads in WebKit.
   }
  },
  pair(parent,act){
   const flat=document.createElement('div'),canvas=document.createElement('canvas')
   flat.className='rr-cell'
   canvas.width=canvas.height=960
   flat.append(canvas)
   const caption=(box,label)=>{
    const text=document.createElement('span')
    text.textContent=label;text.className='rr-caption';box.append(text)
   }
   caption(parent.firstElementChild,character.startsWith('kids09-')?'3D · Art study':'3D · Game model')
   caption(flat,/^Story[1-5]$/.test(act)?'Saved 2D · Stand':act==='Dribble'?'Saved 2D · Idle':'Saved 2D')
   parent.prepend(flat)
   this.compare=canvas.getContext('2d')
  },
  render({c,ctx,seconds,thumb},phase){
   const {speed,bounce,tilt}=c
   const t=(phase??0)*seconds*100/speed
   const original=engine.draw(c.act,t,c.dir*Math.PI/4,{speed,bounce,tilt})
   // The crown springs above Ghost’s usual silhouette. Hold one
   // framing for the whole startle, shared by both sides of Compare.
   const scale=character==='ghost'&&c.act==='Story2'?zoom*.94:zoom
   copy(ctx,stage,scale)
   if(this.compare&&!thumb)copy(this.compare,original,scale)
  },
  dispose:()=>engine.dispose()
 }
}
