// The scale changes real volumes, with one shared camera and unlit paper colors.
if(location.hash==='#lab')document.body.classList.add('lab')
const shoeStudy=SidewalkShoes()
const stops=[0,1,2,2.5,3,4],labels=stops.map(k=>String(k+1))
const by=id=>document.getElementById(id)
const titles=['Mountain Guy','Pigeon','Mrs. Bloom'],keys=['mountain','pigeon','bloom']
const paper=['#e0eddb','#ffdfaa','#f4d8cb','#dce9ed'],weights=[1.42,1.62,1.37]
const directions=['Front','¾ R','Right','Rear R','Back','Rear L','Left','¾ L']
const gallery=by('gallery'),track=by('track')
const wrap=x=>(x%360+360)%360,rad=Math.PI/180
const state=(e,b)=>e.setAttribute('aria-pressed',String(b))
const mark=(id,k)=>Array.from(by(id).children).forEach((e,i)=>state(e,i===k))
const engines=new Map(),images=new Map()
let turn=29,tilt=5,step=2.5,subject=-1,show=false,playing=false,drag=null,frame=0,last=0,sliding=null
// Keep a strip of paper between the far eye and bill during the turn.
// Adjust only these study meshes, leaving the wire rescue contact untouched.
function clearBill(models){
 const make=models.pigeon
 return {...models,pigeon(){
  const body=make()
  for(const part of body.children){
   if(part.userData.eye)part.position.y+=2.5
   if(part.name==='Orange bill')part.position.y-=2.65
  }
  return body
 }}
}
function engine(k){
 if(!engines.has(k))engines.set(k,k===4?firstStudio(THREE,early(THREE)):studio(THREE,clearBill(k===0?sketch(THREE):middle(THREE,k/4))))
 return engines.get(k)
}
function buttons(el,labels,select){
 labels.forEach((title,i)=>{
  const b=document.createElement('button')
  b.textContent=title;b.onclick=()=>select(i)
  el.append(b)
 })
}
const castPlayer=castPlayback()
function shadow(g,id,y){
 const n=g.canvas.height
 g.save()
 g.globalCompositeOperation='destination-over'
 g.translate(n*.5,n*y);g.scale(n*[.212,.225,.235][id],n*.027)
 const fill=g.createRadialGradient(0,0,.08,0,0,1)
 fill.addColorStop(0,'#382b1c38');fill.addColorStop(1,'#382b1c00')
 g.fillStyle=fill;g.fillRect(-1,-1,2,2);g.restore()
}
function reference(c,id,dir){
 const path=id===3?'shoe':id+'-'+dir
 if(c.dataset.pose===path)return
 c.dataset.pose=path
 let im=images.get(path)
 if(!im){
  im=new Image();images.set(path,im)
  im.src='data:image/png;base64,'+sheets.art[path]
 }
 function paintRef(){
  if(!c.isConnected||c.dataset.pose!==path)return
  if(id===3){
   c.width=c.height=327
   const g=c.getContext('2d')
   // Align the idle drawing's sole with the 3D contact plane.
   g.translate((c.width-im.width)/2,Math.round(c.height*.79)-256)
   g.drawImage(im,0,0)
   g.globalCompositeOperation='multiply';g.fillStyle='#ffdb42'
   g.beginPath();g.ellipse(119,106,22,31,-.09,0,Math.PI*2);g.fill()
   return
  }
  const [x,y,r,b]=sheets.bounds[path],scale=840/(b-y+1)
  c.width=c.height=1000
  const g=c.getContext('2d')
  g.drawImage(im,500-(x+r+1)*.5*scale,913-(b+1)*scale,im.width*scale,im.height*scale)
  shadow(g,id,.913)
 }
 if(im.naturalWidth)paintRef()
 else im.addEventListener('load',paintRef,{once:true})
}
function render(now){
 frame=0
 if(by('turntable').hidden)return
 if(playing){
  if(last)turn=wrap(turn+Math.min(100,now-last)*.035)
  last=now
 }
 const dir=Math.round(turn/45)%8
 mark('views',dir)
 by('degrees').textContent=Math.round(turn)%360+'°'
 const moving=!!(drag||playing||sliding||castPlayer.inMotion())
 for(const c of gallery.querySelectorAll('canvas')){
  const id=+c.dataset.idx,k=+c.dataset.k
  if(k===-1){reference(c,id,dir);continue}
  const target=Math.min(c.clientWidth,c.clientHeight)
  const size=moving?(subject<0?382:274):Math.round(Math.min(1360,Math.max(580,target*2.5)))
  if(c.width!==size)c.width=c.height=size
  if(id===3){shoeStudy.turntable(c,k,turn*rad,tilt*rad);continue}
  engine(k).draw(c,keys[id],turn*rad,tilt*rad,1+(weights[id]-1)*(1-k/4),true,castPlayer.sample(id))
  shadow(c.getContext('2d'),id,.493+.42*Math.cos(tilt*rad))
 }
 if(playing)redraw()
}
function redraw(){if(!frame)frame=requestAnimationFrame(render)}
function spin(value){
 playing=value;last=0
 state(by('spin'),value)
 by('spin').textContent=value?'Ⅱ　Pause':'▶　Spin'
 redraw()
}
function snap(k){spin(false);turn=wrap(k*45);tilt=0}
function updateChoice(){
 mark('track',stops.indexOf(step))
 for(const card of gallery.children){
  if(subject<0){
   const canvas=card.querySelector('canvas[data-model]')
   canvas.dataset.k=step
   canvas.setAttribute('aria-label',titles[+canvas.dataset.idx]+' in 3D, style '+(step+1))
   card.querySelector('.tag').textContent=show?'Sketch / '+(step+1):'3D  ·  '+(step+1)
  }else card.classList.toggle('chosen',+card.dataset.step===step)
 }
}
function setStep(i){
 if(i===step)return
 step=i;applyTurntableStyle(subject,i);updateChoice()
 if(subject<0)redraw()
}
function slot(id,k){
 const card=document.createElement('article')
 card.style.setProperty('--paper',k===-1?'#eeeade':paper[id])
 card.dataset.step=k
 const header=document.createElement('div')
 header.className='caption'
 const name=document.createElement('h2')
 name.textContent=subject<0?titles[id]:k<0?(id===3?'Sketch · side':'Sketch'):'Style '+(k+1)
 header.append(name)
 if(subject<0){
  const tag=document.createElement('span');tag.className='tag';header.append(tag)
 }
 const stage=document.createElement('div');stage.className='pics'
 for(const style of (subject<0&&show?[-1,k]:[k])){
  const box=document.createElement('div'),c=document.createElement('canvas')
  c.dataset.idx=id;c.dataset.k=style
  if(style!==-1)c.dataset.model='1'
  c.setAttribute('role','img');c.setAttribute('aria-label',(id===3?'Shoe':titles[id])+(style===-1?' original drawing':' in 3D, style '+(style+1)))
  box.append(c);stage.append(box)
 }
 card.append(header,stage)
 gallery.append(card)
}
function layout(){
 gallery.replaceChildren()
 gallery.classList.toggle('withrefs',show)
 gallery.classList.toggle('lineup',subject>=0)
 if(subject<0)titles.forEach((_,id)=>slot(id,step))
 else {if(show)slot(subject,-1);for(const k of stops)slot(subject,k)}
 gallery.style.setProperty('--n',gallery.children.length)
 by('tip').textContent=(subject<0?'Drag to turn and tilt. Select a character to compare all six styles.':'Drag to turn all six. Select a style to see the trio.')+(show?' Sketches use the nearest pose.':'')
 if(subject===3)by('tip').textContent='Drag to turn the shoes. Select a style to try on the sidewalk.'+(show?' The drawing stays in profile.':'')
 mark('tabs',subject+1);state(by('drawings'),show)
 updateChoice();redraw()
}
function switchSubject(i){
 if(i===3&&subject!==3){spin(false);turn=90;tilt=4}
 subject=i;step=turntableStyle(i);layout();castPlayer.sync()
}
buttons(by('tabs'),['All three',...titles,'Shoes'],i=>switchSubject(i-1))
buttons(by('views'),directions,snap)
buttons(track,labels,i=>setStep(stops[i]))
function trackStep(x,el=track){
 const a=el.firstElementChild.getBoundingClientRect(),b=el.lastElementChild.getBoundingClientRect()
 const end=stops.length-1
 return stops[Math.max(0,Math.min(end,Math.round(end*(x-a.left-a.width*.5)/(b.left-a.left))))]
}
track.onpointerdown=e=>{
 if(e.button!==0||sliding)return
 sliding=e.pointerId;track.setPointerCapture(e.pointerId)
 setStep(trackStep(e.clientX))
}
track.onpointermove=e=>{if(sliding===e.pointerId)setStep(trackStep(e.clientX))}
track.onlostpointercapture=()=>{sliding=null;redraw()}
by('drawings').onclick=()=>{show=!show;if(show)snap(Math.round(turn/45));layout()}
by('spin').onclick=()=>spin(!playing)
by('reset').onclick=()=>{spin(false);turn=29;tilt=5}
gallery.onpointerdown=e=>{
 if(drag||e.button!==0)return
 const card=e.target.closest('article')
 if(!card)return
 e.preventDefault()
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,turn,tilt,card,moved:false}
 gallery.setPointerCapture(e.pointerId);spin(false)
}
gallery.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<4)return
 drag.moved=true
 turn=wrap(drag.turn+dx*.52)
 tilt=Math.max(-18,Math.min(28,drag.tilt+dy*.23));redraw()
}
gallery.onpointerup=e=>{
 if(!drag||e.pointerId!==drag.id||drag.moved)return
 const k=+drag.card.dataset.step
 if(k<0)return
 if(subject<0)switchSubject(+drag.card.querySelector('canvas').dataset.idx)
 else{
  setStep(k)
  if(subject===3)by('onBlock').click()
  else switchSubject(-1)
 }
}
gallery.onlostpointercapture=()=>{drag=null;redraw()}
window.addEventListener('keydown',e=>{
 if(by('turntable').hidden||e.altKey||e.ctrlKey||e.metaKey)return
 if(/^[1-5]$/.test(e.key))setStep(+e.key-1)
 else if(e.code==='Period'||e.key==='.')setStep(2.5)
 else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT')return
  e.preventDefault()
  if(track.contains(e.target)){
   const i=Math.max(0,Math.min(stops.length-1,stops.indexOf(step)+(e.key==='ArrowRight'?1:-1)))
   setStep(stops[i]);track.children[i].focus()
  }else snap(Math.round(turn/45)+(e.key==='ArrowRight'?1:-1))
 }
})
window.addEventListener('resize',redraw)
