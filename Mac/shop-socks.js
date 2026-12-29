// Browsing Accessories never changes the player's wardrobe.
const sockShop=(()=>{
 const {entries,latest}=sockCatalog
 const section=document.querySelector('section'),footer=document.querySelector('footer')
 const rotate=document.getElementById('rotate'),flat=document.getElementById('flat')
 const recent=document.getElementById('recent')
 const fit=document.getElementById('fit')
 let onlyNew=false,fitting=false,studio
 function closeStudio(){
  studio?.hide()
  fit.setAttribute('aria-pressed',false)
  recent.hidden=false;flat.hidden=false
 }
 fit.onclick=()=>{
  fitting=!fitting
  if(!fitting)closeStudio()
  show()
 }
 let renderer,camera,scene,pair,raf,last=0,drag,angle=-.45,visible=false,wardrobe=false
 let spinning=!matchMedia('(prefers-reduced-motion: reduce)').matches
 const cards=entries.map(([key,{name,colors,price}],i)=>{
  const card=document.createElement('article')
  card.innerHTML='<div><small>'+String(i+1).padStart(2,'0')+'</small><span>'+colors.map(c=>'<em style="background:'+c+'"></em>').join('')+'</span></div><div class="sockArt"></div><div><h2>'+name+'</h2><b>$'+price+'</b></div>'
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=480
  canvas.setAttribute('aria-label',name+' rotating pair');canvas.setAttribute('role','img')
  const preview=sockKit.preview(key)
  preview.setAttribute('aria-label',name+' wardrobe preview');preview.setAttribute('role','img')
  canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,angle}
   spinning=false;controls()
  }
  canvas.onpointermove=e=>{
   if(!drag||!canvas.hasPointerCapture(e.pointerId))return
   angle=drag.angle+(e.clientX-drag.x)*Math.PI*2/canvas.clientWidth;draw()
  }
  canvas.onlostpointercapture=()=>drag=null
  return {card,key,canvas,preview,ctx:canvas.getContext('2d')}
 })
 // Share one WebGL context and one pair of meshes across all tiles.
 function init(){
  if(renderer)return
  renderer=new THREE.WebGLRenderer({alpha:true,antialias:true})
  renderer.setSize(480,480)
  scene=new THREE.Scene()
  camera=new THREE.OrthographicCamera(-.51,.51,.51,-.51,.1,10)
  camera.position.set(0,.87,3);camera.lookAt(0,.38,0)
  pair=sockKit.pair(entries[0][0]);scene.add(pair)
 }
 function draw(){
  pair.rotation.y=angle+.45
  for(const {card,ctx,key} of cards){
   if(!card.isConnected)continue
   const rect=card.getBoundingClientRect()
   if(rect.bottom<0||rect.top>innerHeight)continue
   sockKit.setDesign(pair,key)
   renderer.render(scene,camera)
   ctx.clearRect(0,0,480,480);ctx.drawImage(renderer.domElement,0,0)
  }
 }
 function tick(now){
  if(!visible||!spinning||wardrobe||document.hidden)return
  if(now-last>=50){
   angle+=Math.min(now-last,100)*.00085
   last=now;draw()
  }
  raf=requestAnimationFrame(tick)
 }
 function controls(){
  cancelAnimationFrame(raf)
  rotate.hidden=wardrobe
  rotate.textContent=spinning?'Pause spin':'Spin'
  flat.setAttribute('aria-pressed',wardrobe)
  footer.textContent=wardrobe?'Wardrobe previews only. Your saved socks stay unchanged.':'Drag a pair to turn the collection. Visit Sock Hole in the game to buy a pair.'
  if(visible&&!wardrobe){
   draw();last=performance.now()
   if(spinning)raf=requestAnimationFrame(tick)
  }
 }
 function show(){
  if(fitting){
   visible=false;cancelAnimationFrame(raf)
   fit.setAttribute('aria-pressed',true)
   recent.hidden=flat.hidden=rotate.hidden=true
   studio??=sockFitting(entries,section,footer)
   studio.show()
   return
  }
  visible=true
  if(!wardrobe)try{init()}catch{wardrobe=true;flat.hidden=true}
  section.replaceChildren(...cards.filter(({key})=>!onlyNew||Object.hasOwn(latest,key)).map(({card,canvas,preview})=>{
   card.querySelector('.sockArt').replaceChildren(wardrobe?preview:canvas);return card
  }))
  controls()
 }
 recent.onclick=()=>{
  onlyNew=!onlyNew
  recent.setAttribute('aria-pressed',onlyNew)
  show()
 }
 // Keep newly visible tiles current when rotation is paused.
 document.addEventListener('scroll',()=>{if(visible&&!wardrobe&&!spinning)draw()},{passive:true})
 window.addEventListener('resize',()=>{if(visible&&!wardrobe&&!spinning)draw()})
 rotate.onclick=()=>{spinning=!spinning;controls()}
 flat.onclick=()=>{wardrobe=!wardrobe;show()}
 document.addEventListener('visibilitychange',()=>{if(visible)controls()})
 return {show,hide(){visible=false;cancelAnimationFrame(raf);if(fitting)closeStudio()}}
})()
