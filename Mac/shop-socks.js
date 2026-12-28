// Shop sketches use the game's fabric coordinates and trim. They are not
// added to the player's save, game store or wardrobe.
const sockShop=(()=>{
 const ink='#282136',cream='#fff5da',gold='#ffc445',red='#d44c3b',mint='#86f1c3'
 const concepts={
  night:{name:'Night Train',colors:['#1c2648',mint,'#ffc55a'],paint(g){
   g.lineCap='round';g.lineJoin='round'
   for(let j=0;j<3;j++)for(let i=-1;i<3;i++){
    g.save();g.translate(i*128,j*135+48)
    g.strokeStyle=mint;g.lineWidth=3
    g.stroke(new Path2D('M0 65H25L56 34H97V58L105 65H128'))
    for(const [x,y] of [[25,65],[56,34],[97,34],[105,65]]){
     g.fillStyle=cream;g.beginPath();g.arc(x,y,5,0,7);g.fill()
    }
    g.fillStyle=gold;g.fill(new Path2D('M45 106Q37 80 58 77Q44 98 70 102Q57 114 45 106'))
    g.fillStyle=cream
    for(const [x,y] of [[12,21],[91,113],[116,93],[68,64],[24,92]]){
     g.beginPath();g.arc(x,y,2,0,7);g.fill()
    }
    g.restore()
   }
  }},
  pigeon:{name:'Curbside Club',colors:['#74bace',gold,cream,ink],paint:repeat((path,dot)=>{
   path('M-15 12L-36 6L-15 -4Q-6 -6 -5 -20C-2 -39 23 -35 21 -15C19 -4 35 7 18 18Q-2 28 -15 12Z',cream)
   path('M-5 -14Q6 -8 19 -14L19 -8Q6 -1 -6 -9Z','#388e84',0)
   path('M-26 7Q-12 -14 5 1Q3 19 -26 7Z','#7a87a7')
   path('M20 -21L32 -15L20 -13Z',gold)
   dot(12,-23,3,ink)
   path('M-4 21V26H1 M11 21V26H17',null,3)
  })},
  slice:{name:'Last Slice',colors:['#ffb4a2',red,gold,cream],paint:repeat((path,dot)=>{
   path('M-26 -19Q0 -29 26 -19L5 29Q2 35 -1 24L-10 9Q-17 17 -17 3L-16 -2Z',gold)
   path('M-26 -13Q-35 -17 -28 -25Q-2 -37 26 -26Q34 -23 29 -14Q26 -10 20 -14Q0 -22 -26 -13Z','#dc8038')
   dot(-10,-7,6,red);dot(9,-6,7,red);dot(2,10,5,red)
  })},
  court:{name:'Bank Shot',colors:['#29594c','#fc863e',cream],paint:repeat((path,dot)=>{
   dot(0,0,27,'#fc863e')
   path('M0 -27A27 27 0 1 1 -.01 -27M-27 0H27M0 -27V27M-18 -20Q3 0 -18 20M18 -20Q-3 0 18 20',null,3)
   path('M-35 -16Q-31 -27 -19 -32M-36 -27L-32 -32',null,3,cream)
  })}
 }
 function repeat(draw){
  return g=>{
   g.lineCap='round';g.lineJoin='round'
   function path(d,fill,width=3,color=ink){
    const p=new Path2D(d)
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(width){g.lineWidth=width;g.strokeStyle=color;g.stroke(p)}
   }
   function dot(x,y,r,c){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}
   for(let j=0;j<5;j++)for(let i=-1;i<4;i++){
    g.save();g.translate((i+.5+j%2*.5)*256/3,91+j*76)
    dot(42,-31,4,cream);dot(34,-37,2,gold)
    g.rotate(j%2?.35:-.32);draw(path,dot);g.restore()
   }
  }
 }
 const stock=Object.entries(sockKit.designs).filter(([k])=>k!=='none')
 Object.assign(sockKit.designs,concepts)
 const entries=[...Object.entries(concepts),...stock]
 const section=document.querySelector('section'),footer=document.querySelector('footer')
 const rotate=document.getElementById('rotate'),flat=document.getElementById('flat')
 let renderer,camera,scene,pair,raf,last=0,drag,angle=-.45,visible=false,wardrobe=false
 let spinning=!matchMedia('(prefers-reduced-motion: reduce)').matches
 const cards=entries.map(([key,{name,colors,price}],i)=>{
  const card=document.createElement('article')
  card.innerHTML='<div><small>0'+(i+1)+'</small><span>'+colors.map(c=>'<em style="background:'+c+'"></em>').join('')+'</span></div><div class="sockArt"></div><div><h2>'+name+'</h2><b>'+(price?'$'+price:'Concept')+'</b></div>'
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
   const rect=card.getBoundingClientRect()
   if(spinning&&(rect.bottom<0||rect.top>innerHeight))continue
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
  footer.textContent=wardrobe?'Wardrobe previews only. Your saved socks stay unchanged.':'Drag a pair to turn the collection. Concepts are previews only.'
  if(visible&&!wardrobe){
   draw();last=performance.now()
   if(spinning)raf=requestAnimationFrame(tick)
  }
 }
 function show(){
  visible=true
  if(!wardrobe)try{init()}catch{wardrobe=true;flat.hidden=true}
  section.replaceChildren(...cards.map(({card,canvas,preview})=>{
   card.querySelector('.sockArt').replaceChildren(wardrobe?preview:canvas);return card
  }))
  controls()
 }
 rotate.onclick=()=>{spinning=!spinning;controls()}
 flat.onclick=()=>{wardrobe=!wardrobe;show()}
 document.addEventListener('visibilitychange',()=>{if(visible)controls()})
 return {show,hide(){visible=false;cancelAnimationFrame(raf)}}
})()
