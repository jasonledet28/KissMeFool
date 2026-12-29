// The fitting room is independent of gameplay progress and purchases.
const shoeShop=(()=>{
 const {styles,collections,decorate}=globalThis.DESIGNER_SHOES
 const laces=globalThis.DESIGNER_LACES.styles,socks=sockKit.designs
 const storageKey='scribble.shoes.preview.v1'
 let saved
 try{saved=JSON.parse(localStorage.getItem(storageKey))}catch{}
 let chosen=styles.find(s=>s.id===saved?.shoe)||styles[0]
 let lace=laces.find(s=>s.id===saved?.lace),sock=Object.hasOwn(socks,saved?.sock)?saved.sock:'none'
 const section=document.querySelector('section'),footer=document.querySelector('footer')
 const filters=document.getElementById('shoeCollections'),groups={All:styles,...collections}
 const preview=document.createElement('article'),grid=document.createElement('div')
 preview.className='lacePreview shoePreview'
 grid.className='laceGrid shoeGrid'
 preview.innerHTML=`<small></small><h2 aria-live="polite"></h2>
  <canvas width="660" height="574" role="img"></canvas>
  <nav aria-label="Shoe movement"><button>Stand</button><button>Walk</button><button>Jump</button><button hidden>Pause</button></nav>
  <div class="shoeMix">
   <label>Laces<select aria-label="Laces"><option value="">Original</option></select></label>
   <label>Socks<select aria-label="Socks"><option value="none">No socks</option></select></label>
  </div>`
 const hero=preview.querySelector('canvas'),g=hero.getContext('2d')
 const title=preview.querySelector('h2'),collection=preview.querySelector('small')
 const buttons=[...preview.querySelectorAll('button')],pause=buttons.pop()
 const [threads,cloth]=preview.querySelectorAll('select')
 for(const {id,name} of laces)threads.add(new Option(name,id))
 for(const [id,item] of Object.entries(socks))if(id!=='none')cloth.add(new Option(item.name,id))
 threads.value=lace?.id||'';cloth.value=sock
 const cards=new Map()
 let active=false,group='All',mode=0,paused=false,time=0,last=0,raf,frames,painted={}
 function getShoe(frame){
  if(frame==='shadow')return frames.shadow
  if(!painted[frame]){
   const im=decorate(frame,frames[frame],chosen,lace)
   painted[frame]=sock==='none'?im:fittingArt.sockShoeArt(frame,im)
  }
  return painted[frame]
 }
 function paint(){
  if(!active||!frames)return
  fittingArt.draw(g,getShoe,mode,time,(frame,flex)=>{
   if(sock==='none')return
   const [x,y,lean,width]=fittingArt.shoeOpenings[frame]
   g.save();g.translate(x,y);g.scale(width/84,1.09)
   fittingArt.sock(g,sock,0,flex,lean)
   g.restore()
  })
 }
 function tick(now){
  if(!active||paused||!mode)return
  if(!last||now-last>=32){time+=last?Math.min(80,now-last)/1000:0;last=now;paint()}
  raf=requestAnimationFrame(tick)
 }
 function update(){
  cancelAnimationFrame(raf);last=0
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode))
  pause.hidden=!mode;pause.textContent=paused?'Play':'Pause'
  hero.setAttribute('aria-label',chosen.name+' · '+buttons[mode].textContent)
  paint()
  if(active&&mode&&!paused)raf=requestAnimationFrame(tick)
 }
 buttons.forEach((button,i)=>button.onclick=()=>{mode=i;time=0;paused=false;update()})
 pause.onclick=()=>{paused=!paused;update()}
 function refresh(){
  painted={}
  try{localStorage.setItem(storageKey,JSON.stringify({shoe:chosen.id,lace:lace?.id,sock}))}catch{}
  update()
 }
 threads.onchange=()=>{lace=laces.find(s=>s.id===threads.value);refresh()}
 cloth.onchange=()=>{sock=cloth.value;refresh()}
 function choose(style){
  if(chosen!==style){cards.get(chosen.id).setAttribute('aria-pressed',false);chosen=style;refresh()}
  cards.get(chosen.id).setAttribute('aria-pressed',true)
  collection.textContent=chosen.collection.toUpperCase()
  title.textContent=chosen.name
 }
 function showGroup(name){
  group=name
  const visible=groups[name],current=visible.includes(chosen)?chosen:visible[0]
  for(const [i,key] of Object.keys(groups).entries())filters.children[i].setAttribute('aria-pressed',key===name)
  grid.replaceChildren(...visible.map(s=>cards.get(s.id)))
  choose(current)
  const card=cards.get(chosen.id)
  grid.scrollTop=Math.max(0,card.offsetTop-(grid.clientHeight-card.offsetHeight)/2)
  footer.textContent=visible.length+' high-tops · Try on any socks and laces here. Your game wardrobe stays unchanged.'
 }
 function makeRack(){
  const idle=fittingArt.idleFrame
  for(const [i,style] of styles.entries()){
   const card=document.createElement('button'),serial=document.createElement('small')
   serial.textContent=String(i+1).padStart(3,'0')
   const art=decorate(idle,frames[idle],style)
   art.setAttribute('aria-hidden','true')
   card.setAttribute('aria-pressed',false)
   card.append(serial,art,style.name)
   card.onclick=()=>choose(style)
   cards.set(style.id,card)
  }
  for(const [key,list] of Object.entries(groups)){
   const button=document.createElement('button')
   button.textContent=key+' '+list.length
   button.onclick=()=>showGroup(key)
   filters.append(button)
  }
 }
 return {
  async show(){
   active=true;section.classList.add('laceFitting');section.replaceChildren(preview,grid)
   footer.textContent='Loading high-tops…'
   try{frames=await fittingArt.load()}catch{
    if(active)footer.textContent='Could not load the high-top artwork.'
    return
   }
   if(!active)return
   if(!cards.size)makeRack()
   filters.hidden=false;showGroup(group);update()
  },
  hide(){
   active=false;filters.hidden=true;cancelAnimationFrame(raf);section.classList.remove('laceFitting')
  }
 }
})()
