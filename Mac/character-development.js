// Reference material only. Never publish these lines into the dialogue bank.
const characterDevelopment=(()=>{
 const profiles=null/*PROFILES*/
 let current=profiles[0]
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
  for(const button of panel.querySelectorAll('nav button'))button.setAttribute('aria-pressed',button.dataset.profile===p.id)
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
    <div><h3>Proposed dialogue</h3>${p.lines.map(line=>`<figure><figcaption>${esc(line.cue)}</figcaption><blockquote>${esc(line.text)}</blockquote></figure>`).join('')}
     <h3>Gesture ideas</h3>${list(p.gestures)}</div>
   </div>
   <footer><h3>Scene idea</h3><p>${esc(p.moment)}</p></footer>`
  portrait()
 }
 function open(){
  if(!get('developmentStyle')){
   const style=document.createElement('link')
   style.id='developmentStyle';style.rel='stylesheet';style.href='character-development.css'
   root.prepend(style)
  }
  area.innerHTML=`<div id="development">
   <header><div><div class="kicker">Laces · Story</div><h1>Character Development</h1></div></header>
   <nav aria-label="Character profiles">${profiles.map(p=>`<button data-profile="${esc(p.id)}">${esc(p.name)}</button>`).join('')}</nav>
   <article></article></div>`
  get('development').querySelector('nav').onclick=event=>{
   const next=profiles.find(p=>p.id===event.target.dataset.profile)
   if(!next)return
   current=next
   show()
   window.scrollTo(0,0)
  }
  show()
 }
 return {open,portrait}
})()
