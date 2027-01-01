// The overview reads the same local records as the review tools. Only the
// individual editors can change a decision, attach artwork or submit a round.
const studioHome=(()=>{
 const tools=[
  ['animationReview','Animation Review','Flip'],['assetReview','Asset Library','Brick'],
  ['collectionReview','Furniture & Collectibles','Thread'],['skateboardReview','Skateboards','Thread'],
  ['developmentReview','Character Development','Poppy'],['rigReview','Rig Review','Riggs'],['castReview','Cast Review','Poppy']
 ]
 const routes=['World Editor','Characters','Accessories Shop','UI Guide','Device Settings','Texture Editor','Color Palette','Bodega Style','Furniture Style','Dialogue','Game Plan','Missions','Sound Studio','Effects','Hands & Feet','3D Object Study','Building Editor',...tools.map(t=>t[1])]
 const trailKey='scribble.studio.recent.v1'
 let trail=[],summary=null,filter='All',timeout,unavailable=false
 try{trail=[...new Set(JSON.parse(localStorage.getItem(trailKey)||'[]').map(n=>n==='UI Editor'?'UI Guide':n).filter(n=>routes.includes(n)))]}catch{}
 function rememberPage(name){
  if(!routes.includes(name)||name==='Skateboards')return
  trail=[name,...trail.filter(n=>n!==name)].slice(0,4)
  try{localStorage.setItem(trailKey,JSON.stringify(trail))}catch{}
 }
 function home(){
  const people=[1,2,0,3,4].map((who,i)=>G(rig(config({who,act:['Idle','Wave','Run','Happy','Idle'][i],dir:[1,1,2,7,7][i]}),.42).art,104+186*i,290,0,1)).join('')
  const last=trail[0]
  return `<div class="hub"><header><h1>Home</h1><div class="line"><span class="badge">Local build · v${labBuild}</span>${btn('▶ Playtest','Playtest','primary')}</div></header>
  <div class="hero"><div><div class="kicker">Brooklyn　 /　Park Slope</div><h2>${project.name==='Laces'?'<img class="lacesLogo" src="laces-logo.png" alt="Laces">':esc(project.name)}</h2>
  ${btn(last?'Continue · '+esc(last):'Edit world',last||'World Editor','primary')}</div>${svg(P('M12 294Q387 301 932 293',3)+people,'-10 -45 970 362',970,362)}</div>
  <div class="hub-layout"><article class="card"><div class="line"><h2>Review queue</h2>${btn('Feedback Inbox ↗','Feedback Inbox')}</div><div id="hubQueue"></div></article>
  <div class="hub-side">${gamePlan.home()}<article class="card"><div class="line"><h2>Team decisions</h2>${btn('Team ↗','Agents')}</div><div id="hubTeam"></div></article>
  <article class="card"><h2>${trail.length>1?'Recently opened':'Quick access'}</h2><div class="line">${(trail.length>1?trail.slice(1):['Characters','Animation Review','Missions']).map(t=>btn(t,t)).join('')}</div></article></div></div>
  <article class="card"><h2>Recent artwork</h2><div id="hubArt"></div></article>
  <details class="hub-extras"><summary>Project tools and studies</summary><div class="line">${btn('Scene backup','Project')}${hasOpeningDemo?btn('Style scale','style-scale')+btn('Storybook 3D','storybook-demo')+btn('Play 3D Demo','opening-demo'):''}</div></details></div>`
 }
 // Compare draft identities, not vote timestamps. Liking a reviewed pose
 // must never turn an already submitted note into another assignment.
 function overview(){
  const art=[],recent=[]
  const rows=tools.map(([key,title,owner])=>{
   const meta=summary?.[key],last=meta?.rounds?.at(-1),record=reviews[key]?.record||{}
   const shop=key==='collectionReview'?'collection':key==='skateboardReview'?'board':''
   const rig=key==='animationReview'||key==='rigReview'
   const drafts=[],missing=[],revised=[]
   for(const [id,entry] of Object.entries(record)){
    if(!entry||key==='assetReview'&&!assetAvailable(id))continue
    if(shop){
     const item=shopReviews.store(shop).rows.get(id)
     if(!item)continue
     if(entry.name!==item.name||(entry.edition||1)!==item.edition){
      revised.push(id);art.push({key,id,name:item.name,group:item.group,owner,date:entry.updated||''})
      continue
     }
     if(!entry.draftId)continue
    }
    if(!meta)continue
    const prior=meta.record?.[id]
    const note=String(entry.note||'').trim()
    const sent=prior&&(key==='castReview'?note===String(prior.note||'').trim()&&entry.reference===prior.reference:
      entry.draftId&&prior.draftId===entry.draftId&&(rig?['note','reference','frame','fps','lap']:['note','reference']).every(k=>(prior[k]??null)===(entry[k]??null)))
    if(sent)continue
    if(note)drafts.push(id)
    else if(entry.reference)missing.push(id)
   }
   const seen=readSeen(key)
   const ready=!!(last?.status==='finished'&&last.id&&last.id!==seen&&!meta.busy)
   for(const round of meta?.rounds||[]){
    const names=[...new Set(round.changed.map(id=>record[id]?.name||meta.record?.[id]?.name).filter(Boolean))]
    recent.push({key,title,owner,id:round.id,when:round.updated,status:round.status,labels:names,number:meta.count-meta.rounds.length+meta.rounds.indexOf(round)+1,count:round.changed.length})
   }
   const priority=meta?.retry?6:missing.length?5:ready?4:revised.length?3:drafts.length?2:meta?.busy?1:0
   return {key,title,owner,shop,drafts,missing,revised,ready,last,meta,priority}
  })
  return {rows,art:art.sort((a,b)=>b.date.localeCompare(a.date)),recent:recent.sort((a,b)=>b.when.localeCompare(a.when))}
 }
 function readSeen(key){
  try{return localStorage.getItem('scribble.studio.seen.'+key)}catch{return null}
 }
 function flags(r){
  const {meta,drafts,missing,ready,revised}=r
  const labels=[]
  const pill=(s,type='')=>labels.push(`<span class="hub-flag ${type}">${s}</span>`)
  if(meta?.retry)pill('Check round','error')
  if(missing.length)pill(missing.length+' missing note'+(missing.length===1?'':'s'),'attention')
  if(meta?.busy)pill('In progress','progress')
  if(ready)pill('Ready for review','new')
  if(revised.length)pill(revised.length+' revised','new')
  if(drafts.length)pill(drafts.length+(drafts.length===1?' draft':' drafts'),'attention')
  if(!labels.length)pill(meta?'Up to date':unavailable?'History unavailable':'Checking…')
  return labels.join('')
 }
 function row(r){
  const last=r.meta?.count?'Round '+r.meta.count:''
  const detail=last&&r.last?.label?last+' · '+r.last.label:last
  const label=r.missing.length||r.drafts.length?'Notes':r.revised.length?'Review':'Open'
  return `<div class="hub-row">${teamPanel.icon(r.owner)}<div class="hub-subject"><b>${r.title}</b>${detail?'<small>'+esc(detail)+'</small>':''}</div>
   <div class="hub-flags">${flags(r)}</div>
   <button data-do="hub-open:${r.key}" aria-label="${label} · ${r.title}">${label} →</button></div>`
 }
 function inbox(){
  filter='All'
  area.innerHTML=`<div class="hub"><header><div><div class="kicker">Review</div><h1>Feedback Inbox</h1></div>${btn('Refresh','hub-refresh')}</header>
   <article class="card"><div class="hub-tabs" id="hubTabs" aria-label="Filter reviews">${['All','Ready for review','Drafts','In progress','Needs attention'].map(f=>btn(f,'hub-filter:'+f)).join('')}</div>
    <div id="hubQueue"></div><p class="hub-hint">Votes save immediately. Submit written notes from each review tool.</p></article>
   <article class="card"><h2>Recent rounds</h2><div id="hubHistory"></div></article>
   <article class="card"><h2>Recent artwork</h2><div id="hubArt"></div></article></div>`
  activate()
 }
 function activate(){
  clearTimeout(timeout)
  refresh()
  timeout=setTimeout(()=>{if(!summary){unavailable=true;refresh()}},4500)
  send({reviewSummary:true})
  send({teamStatus:true})
 }
 window.reviewSummaryState=data=>{
  clearTimeout(timeout);summary=data;unavailable=false;refresh()
 }
 function update(node,markup){
  if(!node||node._rendered===markup)return
  const prior=node.contains(root.activeElement)?root.activeElement.dataset.do:null
  node.innerHTML=markup;node._rendered=markup
  if(prior)Array.from(node.querySelectorAll('button')).find(b=>b.dataset.do===prior)?.focus({preventScroll:true})
 }
 function refresh(){
  const {rows,art,recent}=overview()
  const pending=rows.filter(r=>r.priority>1)
  window.studioBadge?.(pending.length)
  if(!get('hubQueue'))return
  const status=unavailable&&!summary?'<p class="hub-hint">Save your work and reopen Studio to load round history.</p>':''
  const inHome=page==='Home'
  const match=r=>filter==='All'||filter==='Ready for review'&&(r.ready||r.revised.length)||filter==='Drafts'&&r.drafts.length||
    filter==='In progress'&&r.meta?.busy||filter==='Needs attention'&&(r.meta?.retry||r.missing.length)
  const sorted=rows.slice().sort((a,b)=>b.priority-a.priority)
  const visible=inHome?sorted.slice(0,4):sorted.filter(match)
  for(const b of get('hubTabs')?.children||[])b.setAttribute('aria-pressed',String(b.textContent===filter))
  update(get('hubQueue'),status+(visible.map(row).join('')||'<p class="hub-hint">No reviews match this filter.</p>'))
  const decisions=teamPanel.decisions
  update(get('hubTeam'),decisions.map(p=>`<button class="hub-question" data-do="hub-person:${p.name}">${teamPanel.icon(p.name)}<span><b>${p.name}</b>${esc(p.decision)}</span></button>`).join('')||
   '<div class="hub-clear"><span aria-hidden="true">✓</span><p>No open questions in team check-ins.</p></div>')
  const gallery=art.slice(0,6).map(({key,id,name,group,owner})=>
   `<button class="hub-work" data-do="hub-art:${key}:${esc(id)}">${teamPanel.icon(owner)}<span><small>${esc(group)} · Revised</small><b>${esc(name)}</b></span>↗</button>`)
  for(const x of recent){
   if(x.status!=='finished'||gallery.length>=6||['developmentReview','skateboardReview','collectionReview'].includes(x.key))continue
   const subject=x.labels[0]||x.title
   gallery.push(`<button class="hub-work" data-do="hub-notes:${x.key}:${esc(x.id)}">${teamPanel.icon(x.owner)}<span><small>${esc(x.title)} · Round ${x.number}</small><b>${esc(subject)}</b></span>↗</button>`)
  }
  update(get('hubArt'),gallery.join('')||'<p>Revised artwork and completed art rounds will appear here.</p>')
  update(get('hubHistory'),recent.slice(0,12).map(x=>{
   const state=x.status==='finished'?'Finished':x.status==='failed'?'Failed':rows.find(r=>r.key===x.key)?.meta?.busy&&rows.find(r=>r.key===x.key)?.meta?.count===x.number?'In progress':'Interrupted'
   const date=Date.parse(x.when)
   const sub=Number.isFinite(date)?new Date(date).toLocaleDateString('en-US',{month:'short',day:'numeric'}):''
   return `<div class="hub-row">${teamPanel.icon(x.owner)}<div class="hub-subject"><b>${esc(x.title)} · Round ${x.number}</b><small>${esc(sub)} · ${x.count} ${x.count===1?'note':'notes'}${x.labels.length?' · '+esc(x.labels.slice(0,3).join(', ')):''}</small></div>
    <span class="hub-flag">${state}</span><button aria-label="Notes for ${x.title}" data-do="hub-notes:${x.key}:${esc(x.id)}">Notes →</button></div>`
  }).join('')||'<p>No recent rounds to show.</p>')
 }
 function action(op,value){
  if(op==='hub-refresh')return activate()
  if(op==='hub-filter'){filter=value;return refresh()}
  if(op==='hub-person'){window.labPage('Agents');teamPanel.show(value);return}
  const key=value.split(':')[0]
  const r=overview().rows.find(t=>t.key===key)
  if(!r)return
  const id=op==='hub-art'?value.slice(key.length+1):''
  const notes=op==='hub-notes'||!id&&(r.drafts.length||r.missing.length||r.meta?.retry||r.ready)
  if(key==='collectionReview'){
   const target=id||r.missing[0]||r.drafts[0]||r.revised[0]||''
   setAssetSection(target.startsWith('furniture:')?'Furniture':'Collectibles')
  }else if(key==='assetReview')setAssetSection('World')
  window.labPage(key==='skateboardReview'?'Accessories Shop':key==='collectionReview'?'Asset Library':r.title)
  if(r.shop){
   if(notes)window.openShopNotes(r.shop)
   else window.openShopItem(r.shop,id||r.revised[0])
  }else if(notes){
   if(key==='castReview'){
    const frame=area.querySelector('iframe')
    frame.addEventListener('load',()=>frame.contentWindow.postMessage({castAction:'openNotes'},'*'),{once:true})
   }else ({assetReview:assetReviews,developmentReview:characterDevelopment,animationReview,rigReview})[key].openNotes()
  }
  const openedLatest=op==='hub-open'||op==='hub-notes'&&value.slice(key.length+1)===r.last?.id
  if(r.ready&&openedLatest){
   try{localStorage.setItem('scribble.studio.seen.'+key,r.last.id)}catch{}
   refresh()
  }
 }
 let badgeTimer
 function changed(){
  clearTimeout(badgeTimer)
  badgeTimer=setTimeout(()=>send({reviewSummary:true}),450)
 }
 window.addEventListener('focus',()=>{if(get('hubQueue'))activate()})
 return {home,activate,inbox,refresh,changed,action,rememberPage}
})()
