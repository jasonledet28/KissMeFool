// The plan is local editorial data. It never writes mission ideas, scripts or player saves.
const gamePlan=(()=>{
 const key='scribble.game-plan.v1',steps=gamePlanOpening
 const fields={question:'Player question',recommendation:'Design direction',trigger:'Available when',objective:'Goal',action:'Player action',reward:'Reward or change',next:'Unlocks',retry:'If interrupted',test:'Playtest check'}
 const starts={wire:['wire','From the wire'],deal:['wire','From the wire'],stomp:['wire','From the wire'],hunt:['activity:wire.collect','Collect gum'],bloom:['activity:bloom1','Cross the street'],repair:['activity:wire.bring','Bring gum to Pigeon'],home:['activity:wire.follow','Follow Pigeon'],scooter:['activity:wire.gift','Scooter gift']}
 const links={wire:['deal'],deal:['stomp'],stomp:['hunt'],hunt:['bloom','repair'],bloom:['hunt'],repair:['home'],home:['scooter'],scooter:[]}
 const builds=['Not assessed','Not started','In development','Ready to playtest','Verified']
 const states=['Proposed','In discussion','Later','Approved','Reopened']
 let data,raw,failed=false,invalid=false,editing=false
 try{
  raw=localStorage.getItem(key)
  data=raw===null?{selected:'wire',cards:{}}:JSON.parse(raw)
  if(!steps.some(s=>s.id===data.selected)||!data.cards||typeof data.cards!=='object'||Array.isArray(data.cards))throw Error()
  for(const r of Object.values(data.cards)){
   if(!states.includes(r.state)||!builds.includes(r.build)||!r.edits||typeof r.edits!=='object'||Array.isArray(r.edits)||!Object.values(r.edits).every(v=>typeof v==='string'))throw Error()
  }
 }catch{invalid=true}
 const seed=id=>steps.find(s=>s.id===id)
 const record=id=>data.cards[id]||{edits:{},state:'Proposed',build:builds[0]}
 const spec=id=>Object.fromEntries(Object.keys(fields).map(k=>[k,record(id).edits[k]??seed(id)[k]]))
 // Compare the effective script, including saved scene overrides and button actions.
 const snapshot=id=>JSON.stringify([spec(id),seed(id).dialogue.map(k=>[k,dialogueCards(k,project.dialogue)])])
 const state=id=>{
  const r=record(id)
  return r.state==='Approved'&&r.approved!==snapshot(id)?'Reopened':r.state
 }
 const progress=id=>{
  const r=record(id)
  return r.build==='Verified'&&r.checked!==snapshot(id)?'Retest needed':r.build
 }
 const pending=()=>steps.find(s=>!['Approved','Later'].includes(state(s.id)))||steps.find(s=>state(s.id)==='Later')
 function home(){
  if(invalid)return '<article class="card">'+btn('Review Game Plan storage','Game Plan')+'</article>'
  const s=pending()
  return `<article class="card"><div class="kicker">Game Plan · Opening</div><h2>${s?esc(spec(s.id).question):'Design approved'}</h2>${s?btn('Review · '+s.title,'plan-next'):btn('Open Game Plan','Game Plan')}</article>`
 }
 function save(){
  try{
   if(localStorage.getItem(key)!==raw)throw Error()
   const next=JSON.stringify(data)
   localStorage.setItem(key,next);raw=next;failed=false
  }catch{failed=true}
  const badge=get('gpSave')
  if(badge){
   badge.textContent=failed?'Unsaved · Check storage or conflicting edits':'Saved locally'
   badge.classList.toggle('gp-error',failed)
   get('gpRetry').hidden=!failed
  }
 }
 function choose(id){
  data.selected=id;editing=false;save()
  if(page!=='Game Plan')window.labPage('Game Plan')
  else{draw();window.scrollTo(0,0)}
 }
 function map(){
  const count=steps.filter(s=>state(s.id)==='Approved').length
  return `<nav class="card gp-map" aria-label="Opening progression"><div class="line"><h2>Opening</h2><small>${count} / ${steps.length} approved</small></div>
   ${steps.map((s,i)=>{
    const status=state(s.id),branch=s.id==='bloom'
    return `<button data-step="${s.id}" class="${branch?'gp-branch':''}" aria-current="${s.id===data.selected?'step':'false'}">
     <span class="gp-dot">${status==='Approved'?'✓':branch?'↳':i+(i>4?0:1)}</span>
     <span>${esc(s.title)}<small>${branch?'Optional · back to hunt · ':''}${status}</small></span></button>`
   }).join('')}
   <button data-plan="ideas">Missions · FTUE ↗</button></nav>`
 }
 function input(k,value){
  return `<label>${fields[k]}<textarea data-edit="${k}" rows="2" maxlength="1200">${esc(value)}</textarea></label>`
 }
 function scripts(s){
  if(!s.dialogue.length)return ''
  return `<details class="gp-lines"><summary>Dialogue · ${s.dialogue.length} linked scripts</summary>
   ${s.dialogue.map(k=>`<div class="gp-script"><button data-script="${k}">${esc(dialogueBook[k].title)} ↗</button>
   <small>${k==='coins'?'Custom welcome only · ':''}${validDialogue(k,project.dialogue?.[k])?'Scene edit':'Default'}</small>
   ${dialogueCards(k,project.dialogue).map(c=>`<p><b>${esc(c.speaker)}</b> ${esc(c.text)} <small>· ${esc(c.button==='custom'?c.label:c.button==='wait'?c.hint:c.button)}</small></p>`).join('')}</div>`).join('')}</details>`
 }
 function draw(){
  if(invalid){area.innerHTML='<h1>Game Plan</h1><p role="alert">Cannot read this Mac’s plan. Saved data has been left untouched.</p>';return}
  const id=data.selected,s=seed(id),r=record(id),v=spec(id),st=state(id),dev=progress(id)
  const related=links[id].map(seed)
  const drift=st==='Reopened'&&r.state==='Approved'
  area.innerHTML=`<div id="gamePlan">
   <header><div><div class="kicker">Story　 /　${esc(project.name)}</div><h1>Game Plan</h1></div>
   <div class="line"><span id="gpSave" role="status" class="badge${failed?' gp-error':''}">${failed?'Unsaved · Check storage or conflicting edits':'Saved locally'}</span><button id="gpRetry" data-plan="retry" ${failed?'':'hidden'}>Retry save</button>
   <button data-plan="play" class="primary">${window.playWindowOpen?'Show active playtest':'▶  '+starts[id][1]}</button></div></header>
   <div class="gp-layout">${map()}<div class="gp-main">
   <article class="card">
   <div class="line"><div class="kicker">${esc(s.title)}</div><span class="gp-pill ${st==='Approved'?'gp-done':''}">${st}</span></div>
   ${drift?'<p class="gp-error">Linked dialogue or design changed since approval. Review again.</p>':''}
   ${editing?Object.keys(fields).map(k=>input(k,v[k])).join(''):`<h2>${esc(v.question)}</h2><p class="gp-pitch">${esc(v.recommendation)}</p>
   <dl>${Object.keys(fields).slice(2,-1).map(k=>`<dt>${fields[k]}</dt><dd>${esc(v[k])}</dd>`).join('')}</dl>`}
   <label>Decision notes<textarea rows="2" placeholder="What should change, or why keep this?" data-note="notes">${esc(r.notes||'')}</textarea></label>
   <div class="gp-actions">${editing?'<button class="primary" data-plan="finish">Review changes</button>':st==='Approved'?'<button data-plan="edit">Reopen design</button>':`<button class="primary" data-plan="approve">Approve design</button><button data-plan="edit">Revise</button><button data-plan="later">Decide later</button>`}
   ${!editing&&pending()&&pending().id!==id?`<button data-step="${pending().id}">Next decision →</button>`:''}</div>
   ${related.length?`<div class="gp-related">Also check ${related.map(a=>`<button data-step="${a.id}">${esc(a.title)} →</button>`).join('')}</div>`:''}
   ${scripts(s)}
   </article>
   <article class="card gp-test"><div class="line"><h2>Development</h2><span class="badge">${dev}</span></div>
   <p>${esc(v.test)}</p>
   <label>Status<select id="gpBuild">${(dev==='Retest needed'?[dev,...builds]:builds).map(x=>`<option ${dev===x?'selected':''}>${x}</option>`).join('')}</select></label>
   <label>Playtest observation<textarea data-note="observation" rows="2" placeholder="What happened in Playtest?">${esc(r.observation||'')}</textarea></label>
   <small>${r.version?'Last verified in v'+esc(r.version)+' · '+esc(r.date):'No verification recorded'} · Studio v${labBuild}</small>
   </article>
   <small>Local plan on this Mac · Separate from Missions and scene backups. Approval records a decision without changing gameplay.</small></div></div></div>`
  const panel=get('gamePlan')
  function update(){return data.cards[id]??=r}
  panel.oninput=e=>{
   const el=e.target,k=el.dataset.edit,n=el.dataset.note
   if(k)update().edits[k]=el.value
   else if(n)update()[n]=el.value
   else return
   save()
  }
  get('gpBuild').onchange=e=>{
   const status=e.target.value
   if(status==='Verified'){
    if(!r.observation?.trim()||editing){e.target.value=dev;note('Finish editing and record a playtest observation first.');return}
    Object.assign(update(),{version:labBuild,date:new Date().toLocaleDateString(),checked:snapshot(id)})
   }
   update().build=status;save();draw()
  }
  panel.onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   const {step,plan,script}=b.dataset
   if(step)return choose(step)
   if(script){dialogueStudio.selectScript(script);window.labPage('Dialogue');return}
   if(plan==='ideas')return missionIdeas.showOpening()
   if(plan==='play')return playtest(starts[id][0])
   if(plan==='retry')return save()
   if(plan==='edit'){editing=true;update().state=r.approved?'Reopened':'In discussion'}
   if(plan==='finish'||plan==='approve'){
    if(Object.values(spec(id)).some(x=>!x.trim())){note('Complete the design fields before review.');return}
    editing=false
    if(plan==='approve')Object.assign(update(),{state:'Approved',approved:snapshot(id)})
   }
   if(plan==='later'){update().state='Later';const n=pending();if(n&&n.id!==id)return choose(n.id)}
   save();draw()
  }
 }
 return {home,draw,reviewNext(){choose(pending()?.id||data.selected)},get unsaved(){return failed}}
})()
