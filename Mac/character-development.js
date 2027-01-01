// Reference material only. Never publish these lines into the dialogue bank.
const characterDevelopment=(()=>{
 const profiles=null/*PROFILES*/
 const feedback=createReviewRounds({profiles,refresh:id=>panelUI.refresh(id)})
 const panelUI=createReviewUI(feedback,true)
 const groups=[...new Set(profiles.map(p=>p.group||'Opening cast'))]
 let current=profiles[0],matches=profiles
 const positionKey='scribble.development.lastProfile'
 try{const id=localStorage.getItem(positionKey);current=profiles.find(p=>p.id===id)||current}catch{}
 function step(delta){
  if(!matches.length)return
  select(matches[(matches.indexOf(current)+delta+matches.length)%matches.length].id)
 }
 function filter(){
  const query=get('devSearch').value.trim().toLowerCase(),group=get('devGroup').value
  matches=profiles.filter(p=>(!group||group===(p.group||'Opening cast'))&&
   [p.name,p.title,p.alias].some(v=>v?.toLowerCase().includes(query)))
  const ids=new Set(matches.map(p=>p.id))
  for(const button of get('development').querySelectorAll('nav button'))button.hidden=!ids.has(button.dataset.profile)
  get('devEmpty').hidden=!!matches.length
  get('devContent').hidden=!matches.length
  if(matches.length)select(ids.has(current.id)?current.id:matches[0].id)
  else {
   dispose3()
   // A late round reply must not refresh the now-unbound notes panel.
   get('devFeedback').replaceChildren()
   mark()
  }
 }
 function reveal(){
  const rail=get('development')?.querySelector('nav')
  if(!rail||!matches.length)return
  const button=rail.querySelector('button[aria-pressed=true]')
  if(!button)return
  const top=button.offsetTop,bottom=top+button.offsetHeight
  if(top<rail.scrollTop)rail.scrollTop=top
  else if(bottom>rail.scrollTop+rail.clientHeight)rail.scrollTop=bottom-rail.clientHeight
 }
 function select(id){
  const next=profiles.find(p=>p.id===id)
  if(!next)return
  // The feedback inbox can point outside the current search.
  if(!matches.includes(next)){
   get('devSearch').value=get('devGroup').value=''
   matches=profiles
   for(const b of get('development').querySelectorAll('nav button'))b.hidden=false
   get('devEmpty').hidden=true
   get('devContent').hidden=false
  }
  dispose3()
  current=next
  try{localStorage.setItem(positionKey,next.id)}catch{}
  show()
  window.scrollTo(0,0)
 }
 function mark(){
  get('devIndex').textContent=(matches.indexOf(current)+1)+' / '+matches.length
  get('devPrev').disabled=get('devNext').disabled=matches.length<2
  const remaining=matches.filter(p=>!feedback.get(p.id).vote).length
  get('devRemaining').textContent=!matches.length?'No matches':remaining?'Next unrated · '+remaining:'All rated'
  get('devRemaining').disabled=!remaining||remaining===1&&!feedback.get(current.id).vote
  for(const button of get('development').querySelectorAll('nav button')){
   const id=button.dataset.profile
   button.setAttribute('aria-pressed',id===current.id)
   button.dataset.vote=feedback.get(id).vote||''
  }
 }
 function portrait(){
  const image=get('developmentPortrait')
  if(!image)return
  const base=Object.keys(castIndex).find(key=>castIndex[key].castId===current.id)
  const part=placementRig({part:base})
  if(!part||!receivedRigLibrary||!viewsFor(part)){image.hidden=true;return}
  rigReview.portrait(part).then(url=>{image.src=url;image.hidden=false}).catch(()=>{image.hidden=true})
 }
 const list=items=>'<ul>'+items.map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul>'
 function show(){
  const p=current
  const panel=get('development')
  mark()
  panel.querySelector('article').innerHTML=`
   <div class="devIntro">
    <div><div class="kicker">${esc(p.status)}</div><h2>${esc(p.name)}</h2>
     <strong>${esc(p.title)}</strong><p>${esc(p.summary)}</p></div>
    <img hidden id="developmentPortrait" alt="${esc(p.name)}">
   </div>
   <div class="devGrid">
    <div><h3>Personality</h3>${list(p.traits)}
     <h3>Backstory</h3>${p.story.map(s=>'<p>'+esc(s)+'</p>').join('')}
     <h3>Relationships</h3>${list(p.relationships)}</div>
    <div><h3>${p.id==='r62'?'Silent exchanges':'Proposed dialogue'}</h3>${p.lines.map(line=>`<figure><figcaption>${esc(line.cue)}</figcaption><blockquote>${esc(line.text)}</blockquote></figure>`).join('')}
     <h3>Gesture ideas</h3>${list(p.gestures)}</div>
   </div>
   <footer><h3>Scene idea</h3><p>${esc(p.moment)}</p></footer>`
  reveal()
  portrait()
  panel.querySelector('.devName').textContent=p.name
  dispose3=panelUI.bindStudy({
   row:{id:p.id,name:p.name,group:'Character Development'},select,refresh:mark,
   step
  })
 }
 function open(){
  if(!get('developmentStyle')){
   const style=document.createElement('link')
   style.id='developmentStyle';style.rel='stylesheet';style.href='character-development.css'
   style.onload=reveal
   root.prepend(style)
  }
  area.innerHTML=`<div id="development">
   <header><div><div class="kicker">Laces · Story</div><h1>Character Development</h1></div></header>
   <div class="devTools">
    <input type="search" id="devSearch" aria-label="Find a character" placeholder="Find a character…">
    <select id="devGroup" aria-label="Cast group"><option value="">All cast</option>${groups.map(group=>`<option>${esc(group)}</option>`).join('')}</select>
    <div class="devSteps"><button id="devPrev" aria-label="Previous character" title="Previous character (←)">←</button>
    <span id="devIndex"></span><button id="devNext" aria-label="Next character" title="Next character (→)">→</button></div>
    <button id="devRemaining" title="Next unrated character in this search and group"></button>
   </div>
   <div id="devEmpty" hidden>No matching characters. Try another name or choose All cast.</div>
   <nav aria-label="Character profiles">${profiles.map(p=>`<button data-profile="${esc(p.id)}">${esc(p.name)}</button>`).join('')}</nav>
   <div id="devContent" class="devLayout"><article></article>
    <aside aria-label="Profile feedback"><div class="kicker">Feedback</div><h2 class="devName"></h2>
     <div id="devFeedback"></div></aside></div></div>`
  matches=profiles
  get('devGroup').onchange=get('devSearch').oninput=filter
  get('devPrev').onclick=()=>step(-1)
  get('devNext').onclick=()=>step(1)
  get('devRemaining').onclick=()=>{
   const i=matches.indexOf(current)+1
   select([...matches.slice(i),...matches.slice(0,i)].find(p=>!feedback.get(p.id).vote)?.id)
  }
  const rail=get('development').querySelector('nav')
  // Restoring a late profile can precede the stylesheet or a window resize.
  if(window.ResizeObserver)new ResizeObserver(reveal).observe(rail)
  rail.onclick=event=>{
   select(event.target.dataset.profile)
  }
  show()
 }
 return {open,portrait,openNotes:()=>feedback.inbox(select),get busy(){return feedback.busy}}
})()
