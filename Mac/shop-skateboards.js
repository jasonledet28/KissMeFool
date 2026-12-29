// A draft lives in this fitting room. Only Equip changes the player's ride.
const boardShop=(()=>{
 const {decks,grips,paint,wheels,colors,normalize}=skateDesigns
 const key='scribble.rideStyles',section=document.querySelector('section'),footer=document.querySelector('footer')
 const ink='#28242a'
 const elem=(tag,name='',text='')=>{
  const el=document.createElement(tag)
  if(name)el.className=name
  if(text)el.textContent=text
  return el
 }
 function button(title,fn){
  const el=elem('button')
  el.setAttribute('aria-label',title);el.onclick=fn
  return el
 }
 const preview=elem('article','lacePreview'),catalog=elem('div','boardCatalog')
 const hero=elem('canvas'),labels=elem('nav','boardLabels'),swatches=elem('nav','wheels')
 const tools=elem('div','boardTools'),tabs=elem('nav'),search=elem('input'),count=elem('small')
 const grid=elem('div','laceGrid'),apply=button('Equip skateboard',equip),status=elem('p')
 hero.width=760;hero.height=620;hero.setAttribute('role','img')
 search.type='search';search.placeholder='Search by name or #';search.setAttribute('aria-label','Find a design')
 status.setAttribute('role','status');status.hidden=true
 apply.className='equipBoard'
 swatches.setAttribute('aria-label','Wheel color');tabs.setAttribute('aria-label','Edit skateboard')
 let active=false,face=0,draft,current,shown=[]
 const entries=[{name:'Decks',title:'Deck',items:decks,index:0},{name:'Grip tape',title:'Grip tape',items:grips,index:2}]
 const wheelsName=elem('b')
 swatches.append(wheelsName)
 const wheelButtons=wheels.map((name,i)=>{
  const el=button(name+' wheels',()=>choose(1,i))
  const chip=elem('em');chip.setAttribute("style","background:"+colors[i])
  el.title=name;el.append(chip);swatches.append(el)
  return el
 })
 for(const [i,part] of entries.entries()){
  part.query=''
  part.tab=button(part.name,()=>switchTo(i));part.tab.textContent=part.name
  part.label=button('Edit '+part.title,()=>switchTo(i));part.caption=elem('strong')
  part.label.append(elem('small','',part.title.toUpperCase()),part.caption)
  tabs.append(part.tab);labels.append(part.label)
 }
 tools.append(tabs,search,count);catalog.append(tools,grid)
 preview.append(elem('small','','GNARLY SKATES'),elem('h2','','Your board'),hero,labels,swatches,apply,status)
 search.oninput=()=>{entries[face].query=search.value;populate(false)}

 // Draw the same portrait artwork as the game, with grip bolts and the
 // underside's two trucks in their actual positions. Swatches show bare art.
 function draw(ctx,i,under,wheel){
  const colored=(fill,w=0)=>{
   ctx.fillStyle=fill;ctx.fill()
   if(w){ctx.strokeStyle=ink;ctx.lineWidth=w;ctx.stroke()}
  }
  const rect=(x,y,w,h,r,fill,line=0)=>{
   ctx.beginPath();ctx.roundRect(x,y,w,h,r);colored(fill,line)
  }
  ctx.save();ctx.lineJoin=ctx.lineCap='round'
  rect(-13.4,.3,26.8,100.4,13.4,'#d89150',1.1)
  ctx.beginPath();ctx.roundRect(-13,0,26,100,13)
  ctx.save();ctx.clip();paint(ctx,i,under);ctx.restore()
  ctx.beginPath();ctx.roundRect(-13,0,26,100,13)
  ctx.lineWidth=.7;ctx.strokeStyle=ink;ctx.stroke()
  if(wheel!==undefined)for(const y of [21,79]){
   if(under){
    rect(-4,y-4,8,8,1,'#8a9996',.6)
    rect(-10,y-1.5,20,3,1,'#c4d0bf',.7)
    rect(-2,y-2,4,4,2,'#646969',.65)
    for(const x of [-10,10]){
     rect(x-2.65,y-4.7,5.3,9.4,1.6,colors[wheel],.85)
     rect(x-1.75,y-3.5,.9,6,.4,'#fff3d58c')
    }
   }else for(const x of [-5,5])for(const dy of [-2.6,2.6]){
    ctx.beginPath();ctx.arc(x,y+dy,.83,0,2*Math.PI);colored('#e6e1c7',.42)
   }
  }
  ctx.restore()
 }
 function update(){
  const [deck,wheel,grip]=draft
  const g=hero.getContext('2d')
  g.clearRect(0,0,hero.width,hero.height)
  hero.setAttribute('aria-label',decks[deck]+' deck, '+grips[grip]+' grip tape, '+wheels[wheel]+' wheels')
  for(const [i,part] of entries.entries()){
   const index=draft[part.index]
   g.save();g.translate(i?565:195,310);g.scale(5.82,5.82);g.rotate(i?.103:-.103);g.translate(0,-50)
   draw(g,index,i===0,wheel);g.restore()
   part.caption.textContent=part.items[index]
   for(const el of [part.label,part.tab])el.setAttribute('aria-pressed',i===face)
   part.label.setAttribute('aria-label','Edit '+part.title+' · '+part.items[index])
  }
  wheelsName.textContent=wheels[wheel]+' wheels'
  wheelButtons.forEach((el,j)=>el.setAttribute('aria-pressed',j===wheel))
  for(const {el,i} of shown)el.setAttribute('aria-pressed',i===draft[entries[face].index])
  apply.disabled=!!current&&draft.every((v,i)=>current[i]===v)
  apply.textContent=apply.disabled?'✓ Equipped':'Equip skateboard'
  apply.setAttribute('aria-label',apply.textContent)
 }
 function choose(index,value){
  draft[index]=value;status.hidden=true;update()
 }
 // Defer the offscreen swatches in the 100-item racks.
 const waiting=new WeakMap()
 const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(items=>{
  for(const {target,isIntersecting} of items)if(isIntersecting){
   waiting.get(target)?.();waiting.delete(target);observer.unobserve(target)
  }
 },{root:grid,rootMargin:'220px'})
 function populate(locate){
  observer?.disconnect()
  const {items,index,title,query}=entries[face],needle=query.trim().toLowerCase().replace(/^#/,'')
  shown=[]
  let selected
  for(const [i,name] of items.entries()){
   if(needle&&!name.toLowerCase().includes(needle)&&String(i+1)!==needle)continue
   const el=button(title+' '+(i+1)+' · '+name,()=>choose(index,i))
   const art=elem('canvas')
   art.width=124;art.height=416
   const render=()=>{
    const g=art.getContext('2d')
    g.scale(4,4);g.translate(15.5,1.5);draw(g,i,index===0)
   }
   if(observer){waiting.set(art,render);observer.observe(art)}else render()
   el.append(elem('small','',String(i+1)),art,elem('strong','',name))
   shown.push({el,i})
   if(i===draft[index])selected=el
  }
  count.textContent=shown.length+' / '+items.length
  grid.replaceChildren(...shown.map(item=>item.el))
  if(!shown.length)grid.append(elem('p','','No matches. Try a name or number.'))
  grid.scrollTop=locate&&selected?Math.max(0,selected.offsetTop-(grid.clientHeight-selected.offsetHeight)/2):0
  update()
 }
 function switchTo(i){
  face=i;search.value=entries[i].query;populate(true)
 }
 function read(){
  const json=localStorage.getItem(key)
  const styles=json==null?{}:JSON.parse(json)
  if(!styles||typeof styles!=='object'||Array.isArray(styles))throw Error('Invalid ride styles')
  return styles
 }
 function equip(){
  try{
   const styles=read()
   styles.skate=draft
   localStorage.setItem(key,JSON.stringify(styles))
   current=draft.slice();update();status.hidden=true
  }catch{
   status.hidden=false;status.textContent='Couldn’t save this board. Your preview is still here.'
  }
 }
 function sync(){
  const previous=current
  try{current=normalize(read().skate)}catch{current=null}
  const next=current||normalize()
  draft=next.map((v,i)=>!draft||draft[i]===previous?.[i]?v:draft[i])
 }
 window.addEventListener('storage',e=>{
  if(e.key!==key)return
  sync();if(active)update()
 })
 return {
  show(){
   active=true;sync()
   section.classList.add('skateFitting');section.replaceChildren(preview,catalog)
   footer.textContent='Mix any deck and grip tape. Equip your board to ride it in the game.'
   switchTo(face)
  },
  hide(){
   active=false;observer?.disconnect();section.classList.remove('skateFitting')
  }
 }
})()
