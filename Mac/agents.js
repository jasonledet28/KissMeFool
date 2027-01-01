// The directory is always available offline. A current Mac host also checks
// the workspace against the signed list of sources when this page is visible.
const teamPanel=(()=>{
 const bundled=null/*TEAM_DATA*/
 const emblems={
  Lace:['#ffce58','M11 13Q0 14 3 7Q6 2 11 11M13 11Q19 1 22 8Q24 14 13 13M10 14L5 20M14 14L18 19M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0'],
  Pace:['#9bddbf','M4 21V3M4 4Q8 1 13 4Q18 7 21 3L21 14Q18 18 13 14Q9 11 4 14M2 21H8M10 4V12M16 6V15M5 9L10 8L16 10L21 9'],
  Lady:['#f4ad97','M3 8Q2 5 6 5L17 3 18 7M3 7H19Q21 7 21 9V18Q21 20 18 20H5Q3 20 3 17ZM21 11H16Q12 14 16 16H21M17 13.5h.1'],
  Scout:['#bcdcca','M9 16A7 7 0 1 0 9 2A7 7 0 1 0 9 16M14 14L21 21M6 9Q6 6 9 6'],
  Swatch:['#b6d5e8','M4 19L3 4L10 3L11 17A3.5 3.5 0 0 1 4 19ZM4 9L10 8M7 17v.2M11 11L16 5L21 10L10 20M15 16H22V21H9'],
  Nib:['#f7ce6c','M3 21L6 10L15 5L19 9L14 18ZM15 5L18 2L22 6L19 9M3 21L10 14M10 14A2 2 0 1 0 10 10A2 2 0 1 0 10 14'],
  Poppy:['#f4b7c1','M9 7C4 0 19 0 15 7C22 3 25 15 18 14C23 22 11 24 12 18C8 26 1 17 6 14C-2 14 2 4 9 7ZM9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12'],
  Riggs:['#b4d9ca','M7 19A3 3 0 1 1 1 19A3 3 0 1 1 7 19M11 8A3 3 0 1 1 11 2A3 3 0 1 1 11 8M22 15A3 3 0 1 1 16 15A3 3 0 1 1 22 15M5 16L10 8M13 7L17 13'],
  Flip:['#ffc871','M3 8L20 4L19 1L2 5ZM3 9H21V20H3ZM10 12L15 14.5L10 17ZM7 4L9 6M13 3L15 5'],
  Thread:['#bfc2e8','M8 6L3 8L1 13L5 15L7 12L6 21H18L17 12L19 15L23 13L21 8L16 6Q12 11 8 6ZM8 6L9 3Q12 5 15 3L16 6'],
  Brick:['#f6b397','M2 21H22M4 21V7L13 3V21M13 9H20V21M8 9H9M8 13H9M8 21V17H10V21M16 13H17M16 17H17'],
  Quill:['#c6dc96','M2 21L16 7M5 18Q6 5 20 2Q22 11 15 15L11 15L12 17Z'],
  Joy:['#ffd45e','M3 13L12 16L21 13L12 10ZM3 13V18L12 21L21 18V13M12 16V21M10 12L8 7M5 5A3 3 0 1 0 11 5A3 3 0 1 0 5 5M16 13H17'],
  Pixel:['#b3d4ed','M4 3L6 20L10 16L14 22L18 19L14 14L21 13ZM15 5L16 2M19 8L22 6'],
  Echo:['#f4b7c1','M3 15V11A9 9 0 0 1 21 11V15M3 13Q3 11 7 12V20Q3 21 3 18ZM21 13Q21 11 17 12V20Q21 21 21 18Z'],
  Patch:['#c8caed','M12 5L3 13L10 21L21 11L13 4ZM7 13L9 11M13 8L14 7M10 16L11 17M16 13L18 11'],
  Loupe:['#b4ddcf','M1 12Q11 -3 23 12Q12 27 1 12ZM8 12A4 4 0 1 0 16 12A4 4 0 1 0 8 12M12 11V12'],
  Reel:['#91d6cf','M3 8H21V20H3ZM3 8L2 5L20 2L21 5ZM7 4L10 7M14 3L17 6M10 11L16 14L10 17Z'],
  Folio:['#f1bc87','M3 6H10L12 9H21L20 20H4ZM5 6L5 3H18V8M9 14H15']
 }
 function icon(name){
  const [color,path]=emblems[name]
  return `<svg class="agent-icon" viewBox="0 0 40 40" aria-hidden="true"><path fill="${color}" d="M20 1C32 0 39 7 39 19C40 31 32 39 20 39C7 40 1 32 1 21C0 10 7 1 20 1Z"/><path transform="translate(8 8) rotate(-5 12 12)" d="${path}" stroke="#232b24" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`
 }
 let list=bundled,current='Lace',filter=false,query='',refresh,live=false,signature=''
 const needs=p=>p.pending||p.changed.length+p.missing.length>0
 const tags={
  Lace:'product team coordination studio editor',Pace:'game designer gameplay mechanics tuning systems balance progression difficulty pacing rules player experience',Lady:'business pricing partnerships',Scout:'independent research evidence sources',
  Swatch:'art direction feedback log',Nib:'illustration drawing deck art skateboards decals graphics',Poppy:'expression faces',Riggs:'rigging shared parts',Flip:'motion review effects animation',
  Thread:'clothes clothing fashion',Brick:'buildings environment effects',Quill:'writing narrative missions',Joy:'minigames pinball',
  Reel:'video videos video_director filmmaking video editor video editing trailer trailers promo promotional videos app store videos app store previews gameplay capture social media teaser reels pitch film movie',
  Pixel:'UI UX interaction',Echo:'audio music',Patch:'programming developer engineering performance fps memory loading polygons optimization stability iOS iPhone iPad',Loupe:'QA playtesting testing quality review',Folio:'web website portfolio websites responsive accessibility case studies HTML CSS Ledet'
 }
 function matches(){
  const allowed=list.filter(p=>!filter||needs(p)),q=query.trim().toLowerCase().replace(/^laces\//,'')
  if(!q)return allowed
  const exact=list.filter(p=>[p.name,p.role,...tags[p.name].split(' ')].some(x=>x.toLowerCase()===q))
  if(exact.length)return exact.filter(p=>!filter||needs(p))
  const related=allowed.filter(p=>[p.name,p.role,tags[p.name],p.brief].join(' ').toLowerCase().includes(q))
  return related.length?related:allowed.filter(p=>[...p.read,...p.watch].some(path=>path.toLowerCase().replace(/^laces\//,'').includes(q)))
 }
 const person=()=>list.find(p=>p.name===current)
 function prompt(p){
  if(p.name==='Nib')return `Bring in Nib as illustrator. Read AGENTS.md and run python3 Mac/team.py check Nib. Review my references and existing approvals. Work with Swatch on art direction and Thread on print placement. Preserve approved designs. Check the artwork at the size players see it. My request is `
  if(p.name==='Reel')return `Bring in Reel as video_director. Run python3 Mac/team.py check Reel. Read AGENTS.md and Laces/docs/VIDEO_DIRECTOR.md. Review existing footage and the current game. Plan the hook, capture and edit for the intended audience. For App Store previews verify current Apple requirements and use device footage. Check the exported cut muted and with sound, and ask Loupe to review. Jason approves publication. My request is `
  if(p.name==='Folio')return `Bring in Folio for web and portfolio design. Read AGENTS.md and PORTFOLIO_WEBSITE.md and run python3 Mac/team.py check Folio. Review the current site and stay within the requested pages. Work with Pixel on usability and Swatch on visual direction. Check desktop and mobile layouts, keyboard access and accessibility. Verify game details only when relevant to a case study. Jason approves publication. My request is `
  const scope=p.name==='Pace'?'Jason has final say. Lead the gameplay design with Pixel and Quill. Define the player goal, rules, feedback, success, failure and retry. Coordinate implementation with the specialists and ask Loupe to test the intended experience. ':p.name==='Lace'?'Jason has final say. Lead Scribble Studio and coordinate the team. Bring in Pace for game design decisions. ':''
  return `Bring in ${p.name} for ${p.role.toLowerCase()} on Laces. ${scope}Read AGENTS.md and run python3 Mac/team.py check ${p.name}. Read the relevant documents and feedback and compare the latest working files, saved edits and installed game before answering. Tell me what changed, what you verified and what still needs a playtest. My request is `
 }
 function sourceRow(p,path){
  const state=p.missing.includes(path)?'Unavailable':p.changed.includes(path)?'Changed':''
  return `<li><span title="${esc(path)}">${esc(path.replace(/^Laces\//,''))}</span>${state?`<b>${state}</b>`:''}</li>`
 }
 function roster(){
  const rows=matches(),count=list.filter(needs).length
  if(!rows.some(p=>p.name===current)&&rows.length)current=rows[0].name
  get('agent-all').textContent=`All ${list.length}`
  get('agent-changed').textContent=`Needs review ${count}`
  get('agent-all').setAttribute('aria-pressed',String(!filter))
  get('agent-changed').setAttribute('aria-pressed',String(filter))
  get('agent-list').innerHTML=rows.map(p=>`<button data-member="${p.name}" aria-pressed="${p.name===current}">${icon(p.name)}<span><strong>${p.name}</strong><small>${esc(p.role)}</small></span>${needs(p)?'<i aria-label="Needs review" title="Needs review"></i>':''}</button>`).join('')||`<div class="agent-empty">${query?'No matching agents.':'No changes flagged in tracked files.'}<button id="agent-clear">Show everyone</button></div>`
  profile(rows.length>0)
 }
 function profile(show=true){
  const panel=get('agent-person'),p=person()
  if(!show){panel.hidden=true;return}
  panel.hidden=false
  const expanded=panel.dataset.name===p.name&&panel.querySelector('details')?.open
  panel.dataset.name=p.name
  const date=new Date(p.date).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})
  const info=[p.changed.length?`${p.changed.length} changed`:'',p.missing.length?`${p.missing.length} unavailable`:'',p.pending?'Review record needs a rebuild':''].filter(Boolean).join(' · ')
  panel.innerHTML=`<div class="agent-head">${icon(p.name)}<div><div class="kicker">${esc(p.role)}</div><h2>${p.name}</h2></div>
   <button class="primary" id="agent-copy" title="Copy a starter prompt to paste into a project chat">Copy chat prompt</button></div>
   <p class="agent-brief">${esc(p.brief)}</p>
   ${p.decision?`<div class="agent-decision"><b>Needs your decision</b><p>${esc(p.decision)}</p></div>`:''}
   <div class="agent-links">Works with ${p.partners.map(n=>`<button data-partner="${n}">${n} ↗</button>`).join('')}</div>
   <div class="agent-note"><div class="agent-stamp"><h3>Last check-in</h3><span>${esc(date)} · ${p.build?'v'+esc(p.build):'Source only'}</span></div>
    <p>${esc(p.finding)}</p><h3>Next check</h3><p>${esc(p.next)}</p></div>
   <details ${expanded?'open':''}><summary>Reading list &amp; sources <small>${p.read.length} docs · ${p.watch.length} files</small>${info?`<strong>${esc(info)}</strong>`:''}</summary>
   <h3>Documents reviewed</h3><ul>${p.read.map(x=>sourceRow(p,x)).join('')}</ul>
   <h3>Game and tool files to watch</h3><ul>${p.watch.map(x=>sourceRow(p,x)).join('')}</ul></details>
   <div id="agent-message" role="status"></div>`
 }
 function choose(name,reset){
  current=name
  if(reset){query='';filter=false;get('agent-find').value='';roster()}
  else{
   for(const button of get('agent-list').querySelectorAll('button[data-member]'))button.setAttribute('aria-pressed',String(button.dataset.member===name))
   profile()
  }
  if(!get('agent-person').hidden&&get('agent-person').getBoundingClientRect().top<0)get('agent-person').scrollIntoView({block:'start'})
 }
 async function copy(){
  const p=person(),message=get('agent-message'),text=prompt(p)
  try{
   await navigator.clipboard.writeText(text)
   note(`Paste ${p.name}’s prompt into a project chat and add your request.`)
  }catch{
   message.innerHTML=`<label>Copy this into a project chat and add your request.<textarea readonly rows="4">${esc(text)}</textarea></label>`
   message.querySelector('textarea').select()
  }
 }
 function update(){
  if(page==='Agents'&&!document.hidden)send({teamStatus:true})
 }
 window.teamStatus=updates=>{
  if(page==='Home'||page==='Feedback Inbox'){
   if(updates&&bundled.every(p=>updates[p.name]))list=bundled.map(p=>({...p,...updates[p.name]}))
   studioHome.refresh()
   return
  }
  if(page!=='Agents'||!get('agent-list'))return
  const available=updates&&bundled.every(p=>updates[p.name])
  const next=available?bundled.map(p=>({...p,pending:false,...updates[p.name]})):bundled
  const key=available?JSON.stringify(next):''
  if(key===signature)return
  signature=key;live=!!available;list=next
  get('agent-source').textContent=live?'Workspace files':'Build snapshot'
  roster()
 }
 function open(){
  area.innerHTML=`<div id="agent-page">
   <header><div><div class="kicker">${esc(project.name)}　/　Studio</div><h1>Team</h1></div>
   <div class="agent-build"><b>Jason · Creative director</b><span id="agent-source">${live?'Workspace files':'Build snapshot'}</span> · v${esc(labBuild)}</div></header>
   <div class="agent-layout"><div class="agent-directory">
    <input type="search" id="agent-find" aria-label="Find an agent, role or file" placeholder="Search agents, roles or files…" value="${esc(query)}">
    <div class="agent-filters"><button id="agent-all"></button><button id="agent-changed"></button></div>
    <div id="agent-list" aria-label="Studio agents"></div></div>
    <div><article id="agent-person" class="card"></article>
    <p class="agent-help">Agents check the game when you bring them into a project chat. File changes flag a review. Only a new check-in updates an agent’s findings.</p></div>
   </div></div>`
  get('agent-find').oninput=e=>{query=e.target.value;roster()}
  get('agent-page').onclick=e=>{
   const el=e.target.closest('button')
   if(!el)return
   if(el.dataset.member)choose(el.dataset.member,false)
   else if(el.dataset.partner)choose(el.dataset.partner,true)
   else if(el.id==='agent-copy')copy()
   else if(el.id==='agent-clear')choose('Lace',true)
   else if(['agent-changed','agent-all'].includes(el.id)){filter=el.id==='agent-changed';roster()}
  }
  roster();update()
  window.addEventListener('focus',update)
  refresh=setInterval(update,15000)
 }
 function leave(){clearInterval(refresh);window.removeEventListener('focus',update)}
 return {open,leave,get decisions(){return list.filter(p=>p.decision)},icon,show(name){if(list.some(p=>p.name===name))choose(name,true)}}
})()
