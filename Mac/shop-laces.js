// Try the same designs sold at Foot Rocker without opening a gameplay save.
const laceShop=(()=>{
 const {styles,collections,band,swatch,dye}=globalThis.DESIGNER_LACES
 const section=document.querySelector('section'),footer=document.querySelector('footer')
 const storageKey='scribble.laces.preview.v1'
 let saved
 try{saved=localStorage.getItem(storageKey)}catch{}
 const filters=document.getElementById('laceCollections')
 const classicIds=new Set(collections.Classics.map(s=>s.id))
 const latest=styles.filter(s=>!classicIds.has(s.id))
 const rack=[...latest,...collections.Classics]
 const groups={All:rack,New:latest,...collections}
 const cards=new Map()
 let group='All'
 let selected=rack.find(s=>s.id===saved)||rack[0]
 let active=false,frames,shoes,mode=0,paused=false,clock=0,last,raf
 const preview=document.createElement('article'),grid=document.createElement('div')
 preview.className='lacePreview'
 preview.innerHTML=`<small>FOOT ROCKER</small><h2 aria-live="polite"></h2>
  <canvas width="660" height="524" role="img"></canvas>
  <canvas class="thread" width="720" height="74" aria-hidden="true"></canvas>
  <nav aria-label="Preview movement"><button>Stand</button><button>Walk</button><button>Jump</button><button hidden>Pause</button></nav>
  <p>Try on here. Buy and wear at Foot Rocker.</p>`
 const title=preview.querySelector('h2'),shoe=preview.querySelector('canvas')
 const thread=preview.querySelector('.thread').getContext('2d')
 const buttons=[...preview.querySelectorAll('button')],pause=buttons.pop()
 grid.className='laceGrid'
 function makeRack(){
  for(const style of rack){
   const card=document.createElement('button'),price=document.createElement('b')
   const artwork=swatch(style.id)
   artwork.setAttribute('aria-hidden','true')
   price.textContent='$'+style.price
   card.append(artwork,style.name,price)
   card.onclick=()=>choose(style)
   cards.set(style.id,card)
  }
  for(const [name,styles] of Object.entries(groups)){
   const button=document.createElement('button')
   button.textContent=name+' '+styles.length
   button.onclick=()=>showGroup(name)
   filters.append(button)
  }
 }
 function showGroup(name){
  group=name
  const visible=groups[name]
  const current=visible.find(s=>s.id===selected.id)||visible[0]
  for(const [i,key] of Object.keys(groups).entries())filters.children[i].setAttribute('aria-pressed',key===name)
  grid.replaceChildren(...visible.map(s=>cards.get(s.id)))
  choose(current)
  // Scroll only the rack, so returning to a favorite never moves the page.
  const card=cards.get(current.id)
  grid.scrollTop=Math.max(0,card.offsetTop-(grid.clientHeight-card.offsetHeight)/2)
  footer.textContent=visible.length+' lace designs · Your choice here stays in the preview.'
 }
 function detail(){
  const g=thread
  g.clearRect(0,0,720,74)
  g.save()
  g.fillStyle=selected.colors[2];g.strokeStyle='#261e19';g.lineWidth=6;g.lineJoin='round'
  const shape=new Path2D('M6 14L86 9H634L714 14V60L634 65H86L6 60Z')
  g.fill(shape);g.stroke(shape)
  g.save();g.translate(86,9);band(g,selected,548,56);g.restore()
  g.stroke(new Path2D('M86 10V64M634 10V64M72 12V62M648 12V62'))
  g.lineWidth=4;g.strokeStyle='#fff7df';g.stroke(new Path2D('M15 23L62 20M658 20L705 23'))
  g.restore()
 }
 function choose(style){
  if(style.id!==selected.id){
   try{localStorage.setItem(storageKey,style.id)}catch{}
  }
  selected=style
  title.textContent=selected.name+' · $'+selected.price
  for(const [id,card] of cards)card.setAttribute('aria-pressed',id===selected.id)
  detail()
  // Draw only the frames we need and release the previous colorway.
  shoes={}
  update()
 }
 function getShoe(key){
  if(key==='shadow')return frames.shadow
  return shoes[key]??=dye(key,frames[key],selected)
 }
 function paint(){
  if(!frames||!active)return
  fittingArt.draw(shoe.getContext('2d'),getShoe,mode,clock)
 }
 function tick(now){
  if(!mode||paused||!active)return
  if(!last||now-last>=32){clock+=last?Math.min(80,now-last)/1000:0;last=now;paint()}
  raf=requestAnimationFrame(tick)
 }
 function update(){
  cancelAnimationFrame(raf);last=0
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===mode))
  pause.hidden=!mode;pause.textContent=paused?'Play':'Pause'
  shoe.setAttribute('aria-label',selected.name+' on high-tops · '+buttons[mode].textContent)
  paint()
  if(active&&mode&&!paused)raf=requestAnimationFrame(tick)
 }
 buttons.forEach((b,i)=>b.onclick=()=>{mode=i;clock=0;paused=false;update()})
 pause.onclick=()=>{paused=!paused;update()}
 return {
  show(){
   if(!cards.size)makeRack()
   filters.hidden=false
   active=true
   section.classList.add('laceFitting');section.replaceChildren(preview,grid)
   showGroup(group)
   fittingArt.load().then(raw=>{frames=raw;paint()}).catch(()=>{
    if(active)footer.textContent='Could not load the high-top artwork.'
   })
  },
  hide(){
   active=false;filters.hidden=true;cancelAnimationFrame(raf);section.classList.remove('laceFitting')
  }
 }
})()
