// A street prop and an inspection camera share the same open-topped model.
function dumpsterPreset(){
 return {kind:'dumpsters',body:'green',lid:'ribbed',wheels:'steel',handle:'bar',seal:'both'}
}
function dumpsterParts(T,surfaceY){
 const ink='#261f1c',paper='#fff4d9'
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),paints=new Map()
 function paint(color){
  if(!paints.has(color))paints.set(color,new T.MeshBasicMaterial({color,side:T.DoubleSide}))
  return paints.get(color)
 }
 function mesh(root,geo,mat,x,y,z){
  const m=new T.Mesh(geo,typeof mat==='string'?paint(mat):mat)
  m.position.set(x,y,z);root.add(m);return m
 }
 function slab(root,color,x,y,z,w,h,d){
  const m=mesh(root,cube,color,x,y,z);m.scale.set(w,h,d);return m
 }
 function panel(draw){
  const c=document.createElement('canvas');c.width=c.height=512
  const g=c.getContext('2d');g.lineJoin=g.lineCap='round';draw(g)
  return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,alphaTest:.1,side:T.DoubleSide})
 }
 // One civic seal on every bin. Preserve the city lettering around a winged,
 // slightly smelly trash can. The inspection clone shares the same texture.
 function sanitationSeal(g){
  g.translate(256,256)
  function disk(x,y,r,fill,line=0){
   g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fillStyle=fill;g.fill()
   if(line){g.strokeStyle=ink;g.lineWidth=line;g.stroke()}
  }
  function draw(d,fill=paper,width=8,stroke=ink){
   const path=new Path2D(d)
   if(fill){g.fillStyle=fill;g.fill(path)}
   g.strokeStyle=stroke;g.lineWidth=width;g.stroke(path)
  }
  disk(0,0,246,paper,11)
  disk(0,0,179,'#27654e',7)
  g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
  function arc(text,size,span,side){
   g.font='900 '+size+'px Nunito, sans-serif'
   const widths=Array.from(text,ch=>g.measureText(ch).width+2)
   const step=span/widths.reduce((a,b)=>a+b,0)
   let a=-span/2
   for(let i=0;i<text.length;i++){
    const delta=step*widths[i]
    g.save();g.rotate(side*(a+delta/2));g.fillText(text[i],0,-side*212);g.restore()
    a+=delta
   }
  }
  arc('NEW YORK CITY',44,1.99,1)
  arc('DEPARTMENT OF SANITATION',36,2.83,-1)
  for(const s of [-1,1]){
   g.save();g.scale(s,1)
   disk(209,-39,8,ink)
   draw('M48 8 Q96 -39 158 -38 Q152 3 117 14 Q110 39 83 42 Q78 60 54 65 Z')
   draw('M77 23 Q93 10 117 6 M72 42 L88 34',null,5)
   draw('M46 -15 Q77 -59 113 -52 L165 -48 Q160 -23 126 -17 L57 12 Z')
   draw('M39 -36 Q67 -85 98 -72 Q132 -59 171 -67 Q164 -29 106 -38 L61 -17 Z')
   g.restore()
  }
  draw('M-70 -12 L-55 112 Q0 124 55 112 L70 -12Z',paper,10)
  draw('M-35 9 L-29 88 M0 9V92 M35 9L29 88',null,9)
  g.save();g.rotate(-.13)
  draw('M-25 -41V-60H25V-41',null,12)
  draw('M-80 -12L-72 -36Q-3 -47 72 -36L80 -12Z',paper,9)
  g.restore()
  draw('M-12 -83 C-40 -106 -4 -109 -18 -134 M18 -82 C2 -95 31 -101 21 -121',null,10,paper)
 }
 const label=panel(sanitationSeal),stock=dumpsterPreset()
 const tire=new T.CylinderGeometry(.113,.113,.13,16),hubShape=new T.CylinderGeometry(.047,.047,.135,12)
 const steamShape=new T.TubeGeometry(new T.CatmullRomCurve3([0,1,2,3,4].map(j=>new T.Vector3(.04*Math.sin(j*1.8),j*.073,0))),14,.021,6,false)
 const panels=new Map(),solid=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 // Pack each rigid set in local space. The hinge, wheels, labels and
 // moving steam keep independent transforms in both cameras.
 function pack(parent,key){
  const boxes=parent.children.filter(m=>m.geometry===cube&&!m.userData.leg)
  if(!panels.has(key)){
   const positions=[],colors=[],indices=[],p=cube.attributes.position
   for(const m of boxes){
    const start=positions.length/3,c=m.material.color
    for(let i=0;i<p.count;i++){
     positions.push(p.getX(i)*m.scale.x+m.position.x,p.getY(i)*m.scale.y+m.position.y,p.getZ(i)*m.scale.z+m.position.z)
     colors.push(c.r,c.g,c.b)
    }
    for(const j of cube.index.array)indices.push(start+j)
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   g.setIndex(indices);panels.set(key,g)
  }
  parent.remove(...boxes)
  mesh(parent,panels.get(key),solid,0,0,0)
 }
 function build(site){
  const q=site.fixtureKit?.kind==='dumpsters'?site.fixtureKit:stock
  const b=new T.Group(),color=q.body==='denim'?'#526878':q.body==='clay'?'#bd7857':'#39705a'
  const wheels=[]
  b.name=site.tag+' dumpster'
  const dark='#363735',inner='#45453b'
  slab(b,ink,0,.21,0,1.85,.1,1.04)
  for(const s of [-1,1]){
   slab(b,inner,0,.69,s*.5,1.87,.92,.065)
   slab(b,color,0,.69,s*.54,1.82,.87,.024)
   slab(b,ink,0,1.15,s*.54,2,.09,.1)
   slab(b,inner,s*.92,.69,0,.065,.92,1.08)
   slab(b,color,s*.96,.69,0,.02,.87,1.02)
   slab(b,ink,s*.95,1.15,0,.1,.09,1.1)
   slab(b,ink,s*.99,.91,0,.08,.105,.47)
   slab(b,color,s*1.025,.925,0,.03,.055,.43)
   if(q.seal!=='off'&&(s>0||q.seal!=='front')){
    const sign=mesh(b,plane,label,0,.695,s*.557)
    sign.scale.set(.735,.735,1);sign.rotation.y=s<0?Math.PI:0
   }
   for(const t of [-1,1]){
    slab(b,ink,s*.922,.68,t*.536,.061,.94,.058)
    slab(b,ink,s*.747,.68,t*.555,.045,.82,.025)
    const x=s*.75,z=t*.38
    const leg=slab(b,ink,x,.16,z,.11,.14,.12)
    leg.userData.leg=true
    const wheel=mesh(b,tire,ink,x,.11,z)
    const hub=mesh(b,hubShape,q.wheels==='black'?dark:'#968776',x,.11,z)
    wheel.rotation.z=hub.rotation.z=Math.PI/2
    wheels.push({x,z,leg,wheel,hub})
   }
  }
  pack(b,'body:'+color)
  const lid=new T.Group();lid.name='Hinge';lid.position.set(0,1.2,-.57);b.add(lid)
  slab(lid,ink,0,.035,.57,2.08,.095,1.23)
  slab(lid,dark,0,.085,.57,2,.055,1.16)
  if(q.lid!=='smooth')for(let i=-4;i<=4;i++){
   slab(lid,ink,i*.21,.119,.57,.083,.04,1)
   slab(lid,'#65665a',i*.21,.14,.57,.055,.015,.956)
   slab(lid,dark,i*.21,-.02,.57,.071,.028,1)
  }
  slab(lid,ink,0,.02,1.2,.53,.09,.13)
  if(q.handle==='inset')slab(lid,dark,0,.033,1.267,.32,.047,.01)
  else slab(lid,'#928979',0,.033,1.267,.41,.031,.01)
  pack(lid,'lid:'+q.lid+':'+q.handle)
  const steam=new T.Group();steam.name='Scent';b.add(steam)
  for(let i=-1;i<=1;i++){
   mesh(steam,steamShape,'#add457',i*.165,1.39,0)
  }
  b.userData.fitGrade=(X,Z,a,k)=>{
   const c=Math.cos(a),s=Math.sin(a),y=surfaceY(X,Z)
   const lift=(x,z)=>(surfaceY(X+k*(x*c+z*s),Z+k*(z*c-x*s))-y)/k
   for(const {x,z,leg,wheel,hub} of wheels){
    const dy=lift(x,z)
    leg.position.y=.16+dy/2;leg.scale.y=Math.max(.015,.14-dy)
    wheel.position.y=hub.position.y=.11+dy
   }
   const shade=site.shade
   if(shade){
    const geo=shade.geometry,pos=geo.attributes.position
    shade.position.set(X,y,Z);shade.rotation.y=a;shade.scale.setScalar(k)
    for(let i=0;i<pos.count;i++)pos.setY(i,lift(pos.getX(i),pos.getZ(i))+.008/k)
    pos.needsUpdate=true;geo.computeBoundingSphere()
   }
  }
  b.userData.fitGrade(...site.pt,site.yaw,1)
  return b
 }
 return {build,slab,mesh,plane,ink,paper}
}
function dumpsterDive(){
 const T=THREE,{build,slab,mesh,plane,ink,paper}=dumpsterParts(T,surfaceY)
 function wisp(b,t){
  const g=b.getObjectByName('Scent')
  g.rotation.y=cam.rotation.y-b.rotation.y
  g.children.forEach((m,i)=>{m.position.y=1.39+.04*Math.sin(t*3+i);m.scale.y=.78+.22*Math.sin(t*3+i)})
 }
 const art=(body,w=160,h=120)=>`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 ${w} ${h}" fill="#fff5d9" stroke="#271f1a" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`
 const scraps={
  pizza:'<path fill="#d29b64" d="M14 23L137 14L151 91L24 107Z"/><path d="M14 23L134 10L148 79L23 95Z"/><path fill="#d8543e" d="M55 35Q75 17 102 31L83 74Z"/><path d="M54 36Q76 19 103 32" stroke="#d49b51" stroke-width="9"/><path fill="none" stroke-width="3" d="M31 42l9 6m-5-13 11 8m70 15 11 5"/>',
  can:'<path fill="#5a918c" d="M37 22L120 16L112 45L124 51L104 70L116 95L45 101L40 74L52 67L36 57Z"/><ellipse cx="78" cy="20" rx="41" ry="10"/><ellipse cx="92" cy="20" rx="9" ry="3" fill="#28211c"/><path fill="#ffcc53" d="M78 32L57 62H75L69 88L98 50L81 52Z"/>',
  bag:'<path fill="#cb9c68" d="M28 16L43 22L51 13L65 21L76 12L94 22L112 13L127 22L119 47L131 65L124 104L36 108L41 79L26 56L39 38Z"/><path fill="none" stroke-width="3" d="M39 38L68 43M119 47L97 59M42 82L56 91L44 101"/><circle cx="80" cy="67" r="18" fill="#be5543"/><path d="M80 58v17m-9-8h18"/>',
  paper:'<path d="M14 41L34 18L73 27L99 13L143 38L129 54L142 85L106 110L63 97L32 104L23 74L35 62Z"/><path fill="none" stroke-width="3" d="M34 18L57 51L88 45L73 27M35 62L57 51L50 75L74 92M88 45L118 62L107 88M129 54L118 62"/>',
  bagel:'<path fill="#de9b4f" fill-rule="evenodd" d="M24 60Q27 9 88 12Q131 12 139 53L125 61L133 74Q114 112 64 103Q21 97 24 60ZM64 61Q64 41 88 45Q110 55 90 70Q66 78 64 61Z"/><path stroke="#fff1be" d="M48 42l3 4m14-18 4-2m29 8 4 3m3 45 3-4m-58-8 5 4m19 14 6-1"/>',
  cup:'<path fill="#cf5946" d="M37 27L124 26L110 105L55 103Z"/><path d="M32 32L35 16L123 15L131 31ZM48 55L119 47L115 78L53 83Z"/><path d="M73 17L70 4L92 1" fill="none"/>',
  cheese:'<path fill="#d49331" d="M10 66L94 27Q123 30 145 59L141 97L9 103Z"/><path fill="#ffde68" d="M10 66L94 27Q123 30 145 59Z"/><g fill="#aa6220" stroke="none"><circle cx="42" cy="85" r="7"/><circle cx="86" cy="79" r="9"/><circle cx="111" cy="45" r="5"/></g><path fill="#89ac5b" stroke-width="3" d="M61 58Q50 39 74 42Q86 24 94 42Q100 56 81 53Z M115 87Q110 75 124 74Q136 61 141 80L139 95Z"/>'
 }
 const box=document.createElement('dialog'),css=document.createElement('style')
 box.id='dumpsterDive';box.setAttribute('aria-labelledby','binTitle')
 css.textContent=`
 #dumpsterDive{padding:0;border:0;background:radial-gradient(ellipse,#575444e8,#201d19ed);color:#fff8e4;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;overflow:hidden;font-family:Nunito,system-ui;user-select:none;touch-action:manipulation}
 #dumpsterDive canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
 #dumpsterDive header{position:absolute;top:max(40px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);text-align:center;font-weight:900;font-size:clamp(15px,3.3vh,30px);white-space:nowrap}
 #dumpsterDive output{display:block;color:#ffdb62;font-size:.84em}
 #dumpsterDive button{position:absolute;cursor:pointer;transform:translate(-50%,-50%);background:none;border:0;padding:0;touch-action:manipulation}
 #dumpsterDive button:focus-visible{outline:3px dashed #ffe267;outline-offset:2px;border-radius:12px}
 #dumpsterDive .close{transform:none;right:max(40px,env(safe-area-inset-right));top:max(40px,env(safe-area-inset-top));width:46px;height:46px;z-index:2}
 `
 document.head.append(css);document.body.append(box)
 const view=new T.Scene(),eye=new T.OrthographicCamera(-2,2,1,-1,.01,20)
 const textures=new Map()
 function drawing(kind){
  if(!textures.has(kind)){
   const image=new Image(),map=new T.Texture(image)
   image.onload=()=>map.needsUpdate=true
   image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art(scraps[kind]))
   textures.set(kind,new T.MeshBasicMaterial({map,transparent:true,alphaTest:.1,side:T.DoubleSide}))
  }
  return textures.get(kind)
 }
 const inspectionPaint=new Map()
 let cancel=null,renderer3,frameId
 function close(){
  cancel=null;cancelAnimationFrame(frameId);view.clear()
  if(box.open)box.close()
  box.replaceChildren()
 }
 box.addEventListener('cancel',e=>{e.preventDefault();cancel?.()})
 box.addEventListener('keydown',e=>e.stopPropagation())
 box.addEventListener('pointerdown',e=>e.stopPropagation())
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 function open(site,count,finish){
  cancel=()=>finish(false)
  if(!renderer3)renderer3=new T.WebGLRenderer({alpha:true,antialias:true})
  const overlay=document.createElement('canvas'),g=overlay.getContext('2d')
  box.innerHTML='<header id="binTitle">'+site.tag+' · '+count+'/5<output aria-live="polite">Tap the lid to open</output></header><button class="close" aria-label="Close dumpster">' + document.getElementById('mapClose').innerHTML + '</button>'
  box.prepend(renderer3.domElement,overlay)
  box.querySelector('.close').onclick=cancel
  const hint=box.querySelector('output'),bin=site.m.clone(),lid=bin.getObjectByName('Hinge')
  // The street renderer adds obstruction fading shaders. Do not carry
  // those into the second camera, where the closed lid must be opaque.
  bin.traverse(o=>{
   if(!o.isMesh)return
   const m=o.material
   if(!inspectionPaint.has(m))inspectionPaint.set(m,new T.MeshBasicMaterial({color:m.color,map:m.map,vertexColors:m.vertexColors,side:T.DoubleSide,alphaTest:m.alphaTest}))
   o.material=inspectionPaint.get(m)
  })
  // The lid, cheese targets and reaching laces share model-space coordinates.
  bin.position.set(0,0,0);bin.rotation.y=0;bin.scale.setScalar(1);bin.visible=true;view.add(bin)
  const steam=bin.getObjectByName('Scent')
  const slot=(site.index*5+1)%8,items=[]
  let opening=null,grab=null,W,H,unit,now=0,last=performance.now()
  function target(label,click){
   const b=document.createElement('button');b.setAttribute('aria-label',label)
   b.onclick=click;box.append(b);return b
  }
  const handle=target('Lift lid',()=>{
   if(opening!==null)return
   opening=now;handle.remove();hint.textContent='Follow the stink. Toss the scraps.'
  })
  slab(bin,'#35342e',0,.837,0,1.8,.055,.94)
  const pool=['bag','can','cup','paper','bagel','pizza']
  function item(kind,k,layer){
   const x=(k%4-1.5)*.432,z=k<4?-.21:.21
   const m=mesh(bin,plane,drawing(kind),x+layer*.019,.894+layer*.033,z)
   m.rotation.x=-Math.PI/2;m.rotation.z=((k*37+site.index*13+layer*21)%41-20)*.017
   m.scale.set(.419,.323,1)
   const a={kind,k,m,layer,origin:m.position.clone(),toss:null,angle:m.rotation.z}
   items.push(a);return a
  }
  const cheese=item('cheese',slot,0)
  for(let i=0;i<8;i++)item(pool[(i+site.index)%6],i,1)
  item('paper',slot,2);item(site.scrap,slot,3)
  function reveal(a){
   if(a.button||a.toss!==null||items.some(b=>b.k===a.k&&b.layer>a.layer&&b.m.visible))return
   if(a===cheese)hint.textContent=site.flavor+'! Tap to grab.'
   a.button=target(a===cheese?'Grab '+site.flavor:'Toss '+a.kind,()=>{
    if(grab!==null)return
    a.button.remove()
    if(a!==cheese){a.toss=now;return}
    grab=now;hint.textContent='Reaching in…'
    for(const b of items)b.button?.remove()
   })
  }
  function point(v){
   const p=v.clone().project(eye)
   return [(p.x+1)*W/2,(1-p.y)*H/2]
  }
  function fit(b,v,w,h){
   const [x,y]=point(v)
   Object.assign(b.style,{left:x+'px',top:y+'px',width:Math.max(40,w*unit)+'px',height:Math.max(40,h*unit)+'px'})
  }
  function drawLaces(t,x,y){
   const reach=ease(t/.53),curl=ease((t-.43)/.26),pull=ease((t-.75)/.74)
   const shoe=shoeTex(PS.idleFrame).image
   g.lineJoin=g.lineCap='round'
   for(const s of [-1,1]){
    const ax=W/2+s*.31*unit,ay=H-(.14+.17*reach-.23*pull)*unit
    g.save();g.translate(ax,ay);g.scale(-s,1)
    if(shoe.width)g.drawImage(shoe,-.37*unit,-.12*unit,.49*unit,.49*unit*shoe.height/shoe.width)
    g.restore()
    const endX=ax+(x+s*.19*unit-ax)*reach,endY=ay+(y-.018*unit-ay)*reach
    const bow=(.22*Math.sin(reach*Math.PI)+.12*(1-pull))*unit
    g.beginPath();g.moveTo(ax,ay)
    g.bezierCurveTo(ax+s*bow,ay-.32*unit,endX+s*bow,endY+.28*unit,endX,endY)
    g.bezierCurveTo(endX-s*.02*unit,endY-curl*.18*unit,endX-s*.15*unit*curl,endY-.14*unit*curl,endX-s*.24*unit*curl,endY+curl*.09*unit)
    for(const [color,width] of [[ink,.038],[paper,.018]]){
     g.strokeStyle=color;g.lineWidth=width*unit;g.stroke()
    }
   }
  }
  function tick(ms){
   if(!cancel)return
   now+=Math.min(.05,(ms-last)/1000);last=ms
   const w=box.clientWidth,h=box.clientHeight
   if(!w||!h){frameId=requestAnimationFrame(tick);return}
   if(W!==w||H!==h){
    W=w;H=h;const ratio=Math.min(2,window.devicePixelRatio||1)
    renderer3.setPixelRatio(ratio);renderer3.setSize(W,H,false)
    overlay.width=W*ratio;overlay.height=H*ratio;g.setTransform(ratio,0,0,ratio,0,0)
   }
   const age=opening===null?0:now-opening,tilt=ease(age/.86)
   const angle=.28+.92*tilt,focus=.84+.27*tilt
   unit=Math.min((W-100)/2.55,(H-80)/(2.45-.42*tilt))
   unit=Math.max(1,unit)
   const offset=32/unit
   Object.assign(eye,{left:-W/2/unit,right:W/2/unit,top:H/2/unit,bottom:-H/2/unit})
   eye.updateProjectionMatrix()
   eye.position.set(1.25*(1-tilt),focus+5*Math.sin(angle),5*Math.cos(angle))
   eye.lookAt(0,focus+offset,0);eye.updateMatrixWorld()
   lid.rotation.x=-1.87*ease(age/.65)-.07*Math.sin(Math.PI*ease((age-.65)/.23))
   steam.visible=opening===null
   if(steam.visible){wisp(bin,now);steam.rotation.y=0;fit(handle,new T.Vector3(0,1.23,.32),2.08,.59)}
   g.clearRect(0,0,W,H)
   const t=grab===null?0:now-grab
   for(const a of items){
    if(age<.16){a.m.visible=false;continue}
    if(a.toss===null)a.m.visible=true
    if(a.toss!==null){
     const f=ease((now-a.toss)/.33)
     a.m.position.y=a.origin.y+1.14*f;a.m.position.z=a.origin.z-1.3*f
     a.m.rotation.z=a.angle+f*3;a.m.scale.set(.419*(1-f),.323*(1-f),1);a.m.visible=f<1
    }else if(age>=.86&&grab===null){
     reveal(a);if(a.button)fit(a.button,a.origin,.43,.38)
    }
   }
   const m=cheese.m
   if(grab!==null){
    if(t>.73)hint.textContent='Got it!'
    const lift=ease((t-.67)/.35),pull=ease((t-.86)/.64)
    m.position.set(cheese.origin.x*(1-pull),cheese.origin.y+lift*.61,cheese.origin.z+(H/unit*.67-cheese.origin.z)*pull)
    m.rotation.z=cheese.angle*(1-lift);m.scale.set(.419+lift*.09,.323+lift*.07,1)
    drawLaces(t,...point(m.position))
    if(t>1.55){finish(true);return}
   }else if(age>.68){
    const [x,y]=point(cheese.origin)
    g.lineCap='round';g.strokeStyle='#b9e569';g.lineWidth=.021*unit
    for(const i of [-1,0,1]){
     g.beginPath()
     for(let j=0;j<=18;j++)g.lineTo(x+unit*(i*.073+.016*Math.sin(j*.43+now*5+i)),y-unit*(.086+j*.009))
     g.stroke()
    }
   }
   renderer3.render(view,eye)
   frameId=requestAnimationFrame(tick)
  }
  box.showModal();tick(last)
 }
 return {open,close,build,wisp}
}
