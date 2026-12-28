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
  })},
  ...newPairs()
 }
 // Coordinates span the full knitted wrap. Repeat beyond both edges so
 // artwork crossing the seam meets up on the other side of the leg.
 function newPairs(){
  const navy='#21395c',blue='#3765bb',pink='#ff99ad',leaf='#28745d',sky='#8fd1ee',orange='#ff782f'
  const pairs={}
  function design(key,name,colors,paint){
   pairs[key]={name,colors,paint(g){
    g.lineCap='round';g.lineJoin='round'
    function path(d,fill,stroke=ink,width=3){
     const p=new Path2D(d)
     if(fill){g.fillStyle=fill;g.fill(p)}
     if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
    }
    function spot(x,y,r,c){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}
    function band(y,h,c){g.fillStyle=c;g.fillRect(0,y,256,h)}
    paint(g,path,spot,band)
   }}
  }
  function print(key,name,colors,draw,cols=3,tilt=.19){
   design(key,name,colors,(g,path,spot)=>{
    const rows=cols===2?4:5,step=376/rows
    for(let j=0;j<rows;j++)for(let i=-1;i<=cols;i++){
     g.save();g.translate((i+.5+(j%2)*.5)*256/cols,48+step*(j+.5))
     g.rotate((j%2?1:-1)*tilt)
     if(cols===2)g.scale(1.28,1.28)
     draw(path,spot,j);g.restore()
    }
   })
  }
  function varsity(key,name,colors,draw){
   design(key,name,colors,(g,path,spot,band)=>{
    for(const y of [58,190,340]){
     band(y,5,colors[2]);band(y+10,14,colors[1]);band(y+29,5,colors[2])
    }
    for(const x of [64,192]){
     g.save();g.translate(x,141);g.scale(1.35,1.35)
     draw(path,spot);g.restore()
    }
    for(const y of [248,298,392])band(y,4,colors[2])
   })
  }
  design('skyline','Rooftop Radio',[pink,navy,gold,cream],(g,p,d,band)=>{
   d(62,119,40,gold);d(195,77,4,cream)
   for(const x of [0,128]){
    g.save();g.translate(x,0)
    p('M0 175V145H24V164H57V133H86V111H114V175Z','#b05662',null)
    p('M0 200V169H29V148H66V183H99V159H128V224H0Z',navy,null)
    p('M36 109L48 99L60 109V135H36Z M38 136V149M58 136V149M38 136L58 148M58 136L38 148',navy,navy)
    for(let i=0;i<8;i++)for(let j=0;j<2;j++)if((i+j)%3){g.fillStyle=gold;g.fillRect(6+16*i,188+13*j,6,7)}
    g.restore()
   }
   band(220,200,navy)
   for(let i=0;i<7;i++)for(let j=-1;j<4;j++){
    g.fillStyle=i%2?pink:gold;g.fillRect(64*j+17*i%64,235+i*28,36,5)
   }
  })
  print('ghosts','Boo Crew',['#554083',mint,cream,gold],(p,d)=>{
   p('M-24 23Q-18 11 -19 -7C-20 -38 20 -39 20 -7Q21 11 27 24L13 19L5 28L-5 18L-15 27Z',cream)
   d(-6,-7,3.5,ink);d(6,-7,3.5,ink)
   p('M27 -30L30 -21L38 -18L30 -15L27 -6L24 -15L16 -18L24 -21Z',gold,null)
  },2)
  varsity('smile','Good Sport',[cream,red,navy,gold],(p,d)=>{
   d(0,0,31,ink);d(0,0,27,gold);d(-9,-7,3.8,ink);d(9,-7,3.8,ink)
   p('M-16 5Q-1 26 16 5',null,ink,4)
  })
  print('bagel','Everything Bagel',[leaf,'#ffcb7e',cream],(p,d)=>{
   d(0,0,30,ink);d(0,0,27,'#ec9a46');d(0,-2,10,ink);d(0,-2,7,leaf)
   p('M-16 -12L-12 -15M-22 1L-19 4M4 -20L7 -18M14 12L18 8M-6 16L-3 19',null,cream,4)
   for(const x of [-13,1,17])d(x,x===1?14:-8,2,ink)
  })
  print('skate','Kick Push',[navy,orange,cream,mint],(p,d,j)=>{
   p('M-34 -10Q-34 -19 -21 -19H23Q35 -19 35 -7Q35 4 24 4H-22Q-35 4 -34 -10Z',j%2?mint:orange)
   p('M-12 -8H12M-32 19H12M-18 26H-1',null,cream,3)
   for(const x of [-19,19]){d(x,7,8,ink);d(x,7,4,cream)}
  },2,.45)
  print('tulips','Stoop Garden',['#fae2bd',leaf,red],(p,d,j)=>{
   p('M0 0V31',null,leaf,4)
   p('M0 25Q-21 24 -25 5Q-6 7 0 25M0 30Q9 9 26 12Q20 28 0 30',leaf,null)
   p('M-20 -28L-7 -19L0 -34L9 -20L21 -28Q23 4 0 5Q-22 4 -20 -28Z',j%2?orange:red,null)
  },3,0)
  print('paws','Off Leash',['#c68656',ink,cream],(p,d,j)=>{
   const c=j%2?cream:ink
   p('M-18 8Q-4 -13 6 -4C13 -2 35 24 13 23Q0 19 -12 24Q-30 24 -18 8Z',c,null)
   for(const x of [-23,-8,8,23])d(x,Math.abs(x)>10?-6:-20,6.8,c)
  },3,.42)
  varsity('thunder','Flash Warnings',[ink,gold,cream],p=>{
   p('M-4 -32H24L5 -5H23L-18 34L-7 6H-25Z',gold,cream,3)
  })
  print('cherries','Double Dip',['#fed1dc',red,leaf,cream],(p,d)=>{
   p('M-17 12Q1 1 6 -24Q16 -6 16 14',null,leaf,4)
   p('M6 -21Q-12 -13 -22 -28Q1 -35 6 -21',leaf,null)
   for(const x of [-16,15]){d(x,13,15,red);d(x-5,8,3.5,cream)}
  })
  print('saucer','Out of Orbit',['#32265d','#caaff9',mint,gold],(p,d)=>{
   p('M-14 -5Q-13 -31 0 -31Q15 -31 15 -5Z',mint)
   d(-4,-19,2,ink);d(4,-19,2,ink)
   p('M-10 5L-24 28H24L10 5Z',gold,null)
   p('M-34 0C-34 -15 34 -15 34 0C34 14 -34 14 -34 0Z','#caaff9')
   for(const x of [-20,0,20])d(x,0,3.4,cream)
   d(-28,-22,3,gold);d(30,20,2,cream)
  },2)
  print('breakfast','Sunny Side',[sky,cream,gold],(p,d)=>{
   p('M-28 -4Q-32 -26 -10 -24Q7 -33 14 -17C39 -15 32 17 15 16Q-4 34 -17 18Q-36 16 -28 -4',cream,navy,2)
   d(0,-2,13,gold);d(4,-6,3,cream)
  })
  print('mushrooms','After Rain',['#275d54','#ef6551',cream],(p,d)=>{
   p('M-10 -5H11L17 21Q0 29 -16 22Z',cream)
   p('M-30 0C-29 -40 26 -42 30 -4Z','#ef6551')
   d(-14,-11,5,cream);d(2,-21,5,cream);d(15,-12,4,cream)
   d(-4,8,2,ink);d(5,8,2,ink)
  },3,.1)
  design('mountain','Peak Hour',[sky,'#167069',cream,gold],(g,p,d,band)=>{
   for(const x of [0,128]){
    g.save();g.translate(x,0);d(95,95,22,gold)
    p('M-1 178L56 64L129 178V233H-1Z',cream)
    p('M0 178L27 126L44 151L57 130L77 150L92 122L128 178V235H0Z','#4778a6',null)
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
     const x=i*32,y=181+j*45
     p('M'+x+' '+y+'l16 -34l16 34Z',j%2?leaf:navy,null)
    }
    g.restore()
   }
   band(317,110,navy);band(378,8,cream);band(396,4,cream)
  })
  print('cabs','Hail Yeah',[blue,gold,cream],(p,d)=>{
   p('M-33 13V-4L-20 -8L-12 -23H11L20 -9L34 -5V13Z',gold)
   p('M-14 -9L-9 -18H-3V-9ZM3 -18H9L14 -9H3Z',navy,null)
   for(const x of [-20,21]){d(x,13,8,ink);d(x,13,3,cream)}
   for(const x of [-8,0,8])d(x,0,3,ink)
   p('M-29 26H29',null,cream,3)
  },2,0)
  varsity('crown','Royal Flush',['#793553',gold,pink],(p,d)=>{
   p('M-30 -19L-12 -6L1 -29L13 -5L30 -20L22 22H-22Z',gold)
   p('M-23 12H23M0 -6L6 1L0 8L-6 1Z',pink)
   for(const x of [-30,0,30])d(x,x?-20:-29,4,cream)
  })
  print('cats','Window Seat',['#dca1b9',ink,'#bbe574'],(p,d)=>{
   p('M-26 -25L-9 -15Q0 -18 9 -15L27 -26L24 5Q21 26 0 26Q-24 25 -25 6Z',ink)
   for(const x of [-11,11]){d(x,0,7,'#bbe574');d(x,0,3,ink)}
   p('M-5 10H5L0 15Z',pink,null)
  },3,.08)
  print('pretzel','Twist Ties',['#942e34','#ffc979',cream],(p,d)=>{
   const twist='M-18 20C-18 5 17 -37 29 -10C43 24 -43 24 -29 -10C-17 -37 18 5 18 20'
   p(twist,null,ink,15);p(twist,null,'#ffc979',10)
   for(const x of [-25,-9,8,26])d(x,x%2?-8:7,2,cream)
  },2)
  print('bloom','Bloom Time',['#6559a1',gold,cream],(p,d,j)=>{
   for(let i=0;i<7;i++)d(19*Math.cos(i*2*Math.PI/7),19*Math.sin(i*2*Math.PI/7),10,j%2?pink:cream)
   d(0,0,13,ink);d(0,0,10,gold)
  })
  print('fish','East River',[mint,blue,orange],(p,d,j)=>{
   p('M-34 -18L-19 -5Q3 -31 34 0Q9 29 -19 6L-34 18Z',j%2?orange:blue)
   d(17,-3,6,cream);d(18,-3,3,ink)
   p('M1 -11Q-7 0 1 12M-8 -8Q-15 0 -8 8',null,cream)
   d(27,-21,4,blue);d(34,-29,2,blue)
  },3,.1)
  varsity('heart','Heart & Sole',[red,cream,pink],p=>{
   p('M0 28Q-42 -3 -28 -19Q-14 -34 0 -15Q18 -35 29 -16Q39 -2 0 28',cream)
   p('M-8 -6L-8 0M8 -6V0',null,ink,5)
  })
  design('waves','Coney Island',[cream,blue,orange,sky],(g,p,d,band)=>{
   d(64,113,36,orange);d(192,113,36,orange)
   for(let j=0;j<13;j++){
    const y=124+j*25,c=[sky,blue,navy,cream][j%4]
    for(let i=-1;i<4;i++){
     const x=i*64+(j%2)*32
     p('M'+x+' '+y+'q26 -32 44 -13q-16 0 -9 12q15 8 29 1v37h-64Z',c,null)
    }
   }
   band(402,8,orange)
  })
  return pairs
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
  card.innerHTML='<div><small>'+String(i+1).padStart(2,'0')+'</small><span>'+colors.map(c=>'<em style="background:'+c+'"></em>').join('')+'</span></div><div class="sockArt"></div><div><h2>'+name+'</h2><b>'+(price?'$'+price:'Concept')+'</b></div>'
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
