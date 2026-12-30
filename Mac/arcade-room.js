// The Arcade has its own editable parcel on Carroll Street.
// All artwork and idle demos are local. No screen textures update off camera.
;(()=>{
 const T=THREE,ink='#24212b',navy='#283343',cream='#fff0c9',gold='#ffcc54',red='#e16446',mint='#7eccae',blue='#659bc1'
 const pi=Math.PI
 function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function dot(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill()}
 function star(g,x,y,r,c){
  g.fillStyle=c;g.beginPath()
  for(let i=0;i<8;i++){
   const t=i*pi/4,d=i%2?r*.29:r
   g.lineTo(x+Math.cos(t)*d*.8,y+Math.sin(t)*d)
  }
  g.fill()
 }
 function type(g,text,x,y,size,width,color){
  g.textAlign='center';g.textBaseline='middle'
  g.font='900 '+size+'px "Arial Rounded MT Bold", Nunito, sans-serif'
  g.strokeStyle=ink;g.lineWidth=size*.12;g.lineJoin='round'
  g.strokeText(text,x,y,width);g.fillStyle=color;g.fillText(text,x,y,width)
 }
 function label(title,c,art){
  return ROOMKIT.tex(4,1,({g,W,H})=>{
   rect(g,0,0,W,H,ink);rect(g,6,6,W-12,H-12,c);rect(g,11,11,W-22,H-22,navy)
   for(let j=0;j<12;j++)for(const y of [11,H-11])dot(g,22+36*j,y,4.5,j%2?gold:cream)
   if(art){
    dot(g,61,H/2,40,cream);art(g,61,H/2,.47)
    if(title==='TONY PIGEON SKATE'){
     type(g,'TONY PIGEON',264,37,45,294,cream)
     type(g,'S K A T E',264,78,40,215,c)
    }else type(g,title,264,H*.525,62,298,cream)
   }else{
    for(const x of [37,W-37])star(g,x,H*.5,20,c)
    type(g,title,W*.5,H*.525,62,W*.73,cream)
   }
  })
 }
 function face(parent,w,h,map,x,y,z,rx=0){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  mesh.position.set(x,y,z);mesh.rotation.x=rx;parent.add(mesh)
  return mesh
 }
 // Door, playtest start and return all use the live, editable parcel.
 const entries=new Map()
 function venue(room,center,half,height){
  const lobby=landmarkPoses.get(room)
  if(!lobby)return
  const mesh=new T.Mesh(new T.PlaneGeometry(2*half,height),new T.MeshBasicMaterial({side:T.DoubleSide}))
  const entry={room,mesh}
  function locate(){
   if(lobby.deleted||lobby.editHidden)return null
   const yaw=(lobby.editAngle||0)*pi/180,nx=Math.sin(yaw),nz=Math.cos(yaw),k=lobby.editScale||1
   const x=lobby.x+(center*nz+4*nx)*k,z=lobby.z+(4*nz-center*nx)*k
   return Object.assign(entry,{x,z,nx,nz,k,yaw,hw:half*k,depth:1.36*k+.3})
  }
  entries.set(room,locate)
  function landing(){
   if(!locate()||Math.hypot(P.x-entry.x,P.z-entry.z)>3.2*entry.k)return false
   entry.y=surfaceY(entry.x,entry.z)
   return doorState(entry).on&&INTRO.stage==='done'&&P2.canVisitShop()
  }
  function visit(){
   const {x,z,nx,nz,yaw}=entry,back=CAM_BACK+.4
   enterRoom(room,{x:x+nx*back,z:z+nz*back,yaw:yaw+pi,door:entry})
   lobby.entering=INTERIOR.busy
  }
  MH.onStep(dt=>{
   if(!INTERIOR.busy||INTERIOR.on)lobby.entering=false
   const on=landing()
   if(INTERIOR.cool===entry&&!INTERIOR.busy&&(!on||!inp.F&&!inp.B))INTERIOR.cool=null
   if(streetDoor(lobby,on&&INTERIOR.cool!==entry,dt)&&forwardStride>0&&Math.cos(P.yaw-entry.yaw)>.6&&
      (P.x-entry.x)*entry.nx+(P.z-entry.z)*entry.nz<=SHOE_CLEARANCE+.22)visit()
  })
  MH.onTap(ray=>{
   if(!landing()||INTERIOR.cool===entry)return false
   const {x,y,z,k,yaw}=entry
   mesh.position.set(x,y+height*k/2,z);mesh.rotation.y=yaw;mesh.scale.setScalar(k);mesh.updateMatrixWorld()
   if(!ray.intersectObject(mesh).length)return false
   visit();return true
  })
 }
 venue('arcade',-2.2,1.375,2.8)
 venue('cinema',0,52*10/242,95*10/242)
 globalThis.venueApproach=key=>{
  const d=entries.get(key)?.()
  return d?{x:d.x+d.nx*2.6*d.k,z:d.z+d.nz*2.6*d.k,yaw:d.yaw}:null
 }
 // Keep the stationary trim batched. Only the stick and plungers move.
 function machineButton(parent,x,y,z,c,r){
  const button=roomPart(parent,'Arcade button',x,y,z,(box,disk,add)=>{
   const cap=(radius,h,dy,col)=>add(new T.CylinderGeometry(radius,radius,h,20).translate(0,dy,0),col)
   cap(r,.033,0,c);cap(r*.82,.009,.018,c)
   cap(r*.23,.006,.024,cream)
  })
  button.userData.rest=y
  return button
 }
 // The four plungers share a shallow tilted mount so the back direction
 // stays visible over the front one from the player's eye line.
 function gamePad(parent,x,y,z){
  const pad=new T.Group()
  pad.name='D-pad';pad.position.set(x,y,z);pad.rotation.x=.26;parent.add(pad)
  roomPart(pad,'Pad bezel',0,0,0,(box,disk,add)=>{
   box(0,0,0,.367,.044,.14,ink);box(0,0,0,.14,.044,.327,ink)
   box(0,.024,0,.107,.024,.107,navy)
   add(new T.CylinderGeometry(.03,.03,.007,12).translate(0,.037,0),ink)
  })
  for(const [i,name] of ['up','right','down','left'].entries()){
   const a=i*pi/2
   const key=roomPart(pad,name,.11*Math.sin(a),.038,-.092*Math.cos(a),(box,disk,add)=>{
    box(0,0,0,.108,.032,.098,navy)
    box(0,.017,0,.102,.007,.089,'#435364')
    add(new T.CylinderGeometry(.041,.041,.005,3).rotateY(pi).translate(0,.022,.005),cream)
   })
   key.rotation.y=-a;key.userData.rest=key.position.y
  }
  return pad
 }
 function controls(parent,box,disk,add,y,z,kind){
  const crane=kind==='claw',action=crane||kind==='skate'
  box(0,y,z,.98,.13,.36,ink)
  box(0,y+.052,z,.94,.045,.34,'#667183')
  const socket=(x,r)=>add(new T.CylinderGeometry(r,r,.024,20).translate(x,y+.083,z),ink)
  const controls=parent.userData.controls={buttons:[]}
  if(crane){
   socket(-.25,.12)
   controls.stick=roomPart(parent,'Joystick',-.25,y+.092,z,(box,disk,add)=>{
    add(new T.CylinderGeometry(.024,.029,.11,12).translate(0,.042,0),cream)
    add(new T.SphereGeometry(.082,16,10).translate(0,.091,0),red)
    add(new T.SphereGeometry(.021,10,6).translate(-.03,.138,.052),cream)
   })
  }else controls.pad=gamePad(parent,action?-.22:0,y+.112,z)
  if(action){
   socket(.25,.121)
   controls.buttons.push(machineButton(parent,.25,y+.114,z,gold,.1))
  }
  box(0,.39,z-.115,.34,.27,.045,ink)
  for(const x of [-.076,.076]){
   box(x,.40,z-.088,.109,.169,.018,'#bc7351')
   box(x,.43,z-.075,.025,.075,.012,ink)
   disk(x,.354,z-.075,.022,.015,gold)
  }
 }
 function cabinet(parent,i,color,animate){
  const canvas=document.createElement('canvas')
  canvas.width=320;canvas.height=232
  const game=globalThis.cabinetGame(i,canvas),title=game.title
  game.demo(0)
  const map=new T.CanvasTexture(canvas)
  map.magFilter=map.minFilter=T.NearestFilter;map.generateMipmaps=false
  const screen=parent.userData.screen={kind:'cabinet',index:i,map,playing:false}
  parent.name=title
  animate.push(t=>{if(parent.visible&&!screen.playing){game.demo(t);map.needsUpdate=true}})
  roomPart(parent,title,0,0,0,(box,disk,add)=>{
   box(0,.08,0,1.06,.16,.91,ink)
   box(0,.5,-.05,1.02,.86,.8,color)
   box(0,1.32,-.17,1,.93,.6,ink)
   box(0,1.87,-.014,1.095,.38,.93,ink)
   for(const side of [-1,1]){
    const x=.513*side
    // Cut back the side cheeks so the screen is recessed behind the marquee.
    const shape=new T.Shape()
    shape.moveTo(-.43,.11)
    for(const [z,y] of [[.37,.11],[.37,.72],[.53,.8],[.53,.96],[.32,1.07],[.21,1.61],[.45,1.73],[.45,2.03],[-.43,2.03]])shape.lineTo(z,y)
    shape.closePath()
    const geo=new T.ExtrudeGeometry(shape,{depth:.065,bevelEnabled:false})
    add(geo.rotateY(-pi/2).translate(x+.0325,0,0),color)
    box(side*.45,.45,.365,.034,.67,.036,ink)
    box(side*.37,.55,.367,.049,.47,.03,cream)
   }
   box(0,.16,.37,.91,.09,.022,ink)
   for(let j=-3;j<=3;j++)box(j*.069,1.712,.458,.031,.042,.015,'#65717a')
   controls(parent,box,disk,add,.867,.475,i===2?'skate':'pad')
  })
  face(parent,1.03,.265,label(title,color,game.icon),0,1.884,.46)
  screen.mesh=face(parent,.865,.625,screen.map,0,1.336,.218,-.152)
  return poster(game.icon,title,color)
 }
 function claw(parent,animate){
  const roof=roomPart(parent,'Prize claw canopy',0,0,0,box=>{
   box(0,2.26,0,1.62,.46,1.28,ink)
   box(0,2.024,0,1.48,.052,.09,cream)
  })
  roomPart(parent,'Prize claw and vinyl stage',0,0,0,(box,disk,add)=>{
   box(0,.36,0,1.58,.72,1.21,ink)
   box(0,.39,.01,1.53,.58,1.24,red)
   box(0,1.42,-.58,1.55,1.48,.09,navy)
   for(const x of [-.74,.74]){
    box(x,1.4,.55,.096,1.47,.11,ink)
    box(x,1.4,.61,.055,1.46,.02,gold)
    box(x,1.96,0,.065,.069,1.12,ink)
   }
   // Four lit pedestals, with the prize chute in front of the stage.
   box(0,.808,-.15,1.48,.18,.715,navy)
   box(0,.849,.21,1.46,.021,.016,mint)
   for(let i=0;i<4;i++){
    const x=(i-1.5)*.325
    for(const [r,y,color] of [[.153,.91,ink],[.14,.932,i%2?mint:gold],[.117,.941,'#fbe5b0']]){
     add(new T.CylinderGeometry(r,r,.021,28).translate(x,y,0),color)
    }
   }
   box(-.47,.73,.413,.403,.024,.36,ink)
   for(const x of [-.669,-.271])box(x,.756,.413,.018,.055,.38,gold)
   box(-.47,.756,.596,.414,.055,.018,gold)
   controls(parent,box,disk,add,.713,.804,'claw')
   box(-.52,.29,.65,.42,.245,.05,ink)
   box(-.52,.329,.677,.369,.106,.015,'#7f4242')
  })
  // A screen-printed night sky behind the glass.
  face(parent,1.42,1.26,ROOMKIT.tex(4,3.5,({g,W,H})=>{
   rect(g,0,0,W,H,navy)
   for(let i=0;i<48;i++){
    const x=(i*163+29)%W,y=(i*i*51+71*i+8)%H
    if(i%4===0)star(g,x,y,8+i%9,i%3?gold:mint)
    else dot(g,x,y,2,'#84a3b3')
   }
   for(let j=0;j<7;j++)dot(g,j*76,H-77-(j%2)*20,64,'#496082')
  }),0,1.39,-.51)
  const {items,make}=globalThis.ScribbleToys
  const toys=Array.from({length:4},(_,i)=>({x:(i-1.5)*.325,y:.952,z:0}))
  function stock(batch){
   for(const [i,t] of toys.entries()){
    if(t.item===batch[i])continue
    if(t.figure){
     parent.remove(t.figure)
     t.figure.geometry.dispose()
     t.figure.material.dispose()
    }
    t.item=batch[i]
    t.figure=make(T,t.item)
    t.figure.name=t.item.name
    t.figure.scale.setScalar(.31)
    t.figure.position.set(t.x,t.y,t.z)
    parent.add(t.figure)
   }
  }
  stock(items.slice(0,toys.length))
  const title=label('PRIZE CLAW',red),score=ROOMKIT.tex(5,1.25,()=>{})
  face(roof,1.54,.387,title,0,2.267,.646)
  // Open the canopy during play and move the readout behind the crane.
  const display=face(parent,1.52,.38,score,0,2.17,-.265,-.52)
  display.visible=false
  function sign(text,won,tries,best,total){
   roof.visible=glass.visible=!text
   display.visible=!!text
   if(!text)return
   const g=score.image.getContext('2d')
   rect(g,0,0,550,138,ink);rect(g,7,7,536,124,red);rect(g,14,14,522,110,navy)
   for(let i=0;i<4;i++){
    const x=[42,84,466,508][i]
    dot(g,x,50,19,ink);star(g,x,50,16,i<won?gold:'#657586')
   }
   type(g,text,275,50,47,326,cream)
   const info=won===4?'PRESS TO REPLAY':tries?'DROPS '+tries+(best?'   BEST '+best:''):'MOVE THE STICK'
   type(g,info+'    '+total+'/'+items.length,275,99,30,474,mint)
   score.needsUpdate=true
  }
  const glass=face(parent,1.378,1.292,ROOMKIT.tex(2,2,({g})=>{
   g.strokeStyle='#fff8dca6';g.lineWidth=5
   for(const [x,y,d] of [[16,64,43],[34,62,25],[175,171,29]]){
    g.beginPath();g.moveTo(x,y);g.lineTo(x+d,y-d);g.stroke()
   }
  }),0,1.378,.577)
  glass.material.transparent=true;glass.material.depthWrite=false
  const rail=roomPart(parent,'Sliding rail',0,1.96,0,box=>{
   box(0,0,-.05,1.48,.047,.05,ink);box(0,.004,-.02,1.48,.017,.012,cream)
  })
  const carriage=roomPart(parent,'Trolley',0,1.96,0,box=>{
   box(0,0,0,.24,.102,.14,ink);box(0,0,.072,.157,.062,.03,gold)
  })
  const cable=roomPart(parent,'Cable',0,0,0,box=>box(0,.5,0,.023,1,.023,cream))
  const hook=roomPart(parent,'Claw',0,0,0,(box,disk)=>{
   disk(0,0,.025,.081,.128,ink);disk(0,0,.09,.052,.025,gold)
  })
  const jaws=[-1,1].map(s=>roomPart(hook,'Pincer',s*.025,0,.035,box=>{
   for(const [offset,w,c] of [[0,.055,ink],[.016,.029,cream]]){
    box(.081*s,-.069,offset,w,.219,.022,c,s*.88)
    box(.149*s,-.196,offset,w,.145,.022,c,-s*.29)
    box(.099*s,-.278,offset,w,.105,.022,c,-s*1.12)
   }
  }))
  parent.name='Prize Claw'
  const rig=parent.userData.claw={carriage,rail,cable,hook,glass,toys,jaws,display,stock,sign,playing:false}
  animate.push(t=>{
   if(!parent.visible||rig.playing)return
   const x=.404*Math.sin(t*1.17),y=1.813-.238*Math.pow(Math.sin(t*1.17),8)
   carriage.position.x=x;hook.position.set(x,y,0);hook.rotation.z=.13*Math.cos(t*1.17)
   cable.position.set(x,y,0);cable.scale.y=1.96-y
  })
 }
 function line(g,pts,w,c=ink){
  g.lineWidth=w;g.lineCap=g.lineJoin='round';g.strokeStyle=c;g.beginPath()
  for(const [x,y] of pts)g.lineTo(x,y)
  g.stroke()
 }
 function poly(g,pts,c){
  g.fillStyle=c;g.beginPath()
  for(const [x,y] of pts)g.lineTo(x,y)
  g.closePath();g.fill()
 }
 // Two original screen-printed backglasses. The playfields run separately.
 function backglass(i,title,c){
  return ROOMKIT.tex(4,3,({g,W,H})=>{
   rect(g,0,0,W,H,ink);rect(g,3,3,W-6,H-6,c);rect(g,10,10,W-20,H-20,i?'#682d47':'#283967')
   for(let j=0;j<28;j++){
    const x=24+j*73%390,y=20+j*83%240
    if(j%3)dot(g,x,y,4,c)
    else star(g,x,y,16,gold)
   }
   if(i){
    // The prize bear and crane, borrowed from the plush machine across the aisle.
    for(const s of [-1,1]){
     line(g,[[220,68],[220+s*102,128],[220+s*107,219],[220+s*57,249]],29)
     line(g,[[220,68],[220+s*102,128],[220+s*107,219],[220+s*57,249]],14,mint)
     dot(g,220+52*s,141,36,ink);dot(g,220+52*s,141,28,gold)
     dot(g,220+52*s,141,16,red)
    }
    dot(g,220,190,79,ink);dot(g,220,190,70,gold);dot(g,220,213,33,cream)
    for(const s of [-1,1])dot(g,220+33*s,182,9,ink)
    dot(g,220,203,12,ink);line(g,[[207,221],[220,227],[233,221]],6)
   }else{
    dot(g,202,179,87,ink);dot(g,202,179,80,gold)
    for(const [x,y,r] of [[153,150,16],[232,119,9],[187,228,20],[259,192,12]])dot(g,x,y,r,'#eb8e4a')
    g.save();g.translate(222,174);g.rotate(-.43)
    poly(g,[[-130,-8],[-158,2],[-114,15],[107,15],[160,-3],[123,-8]],cream)
    dot(g,0,0,57,ink);dot(g,0,0,48,mint)
    for(const x of [-15,15])dot(g,x,-22,8,ink)
    poly(g,[[-100,5],[-45,-10],[43,-10],[100,5],[73,33],[-73,33]],ink)
    for(let j=-2;j<=2;j++)dot(g,j*31,11,10,j%2?red:cream)
    g.restore()
   }
   type(g,title,W/2,56,69,393,cream)
   rect(g,26,270,388,38,ink)
   for(const x of [54,386])star(g,x,289,16,c)
   type(g,'P I N B A L L',220,290,30,245,gold)
  })
 }
 function pinball(parent,index,title,animate){
  const c=index?'#fe7758':'#7acde0',trim=index?gold:mint,angle=.15
  parent.name=title
  roomPart(parent,title,0,0,0,(box,disk,add)=>{
   // Legs splay at both ends, with rubber feet and exposed corner brackets.
   for(const s of [-1,1])for(const end of [-1,1]){
    const x=s*.562,z=.058+end*.895
    box(x,.388,z,.072,.76,.079,ink,s*.084)
    box(x,.383,z+.024,.048,.73,.052,'#90929b',s*.084)
    box(x+s*.03,.032,z,.122,.064,.121,ink)
   }
   // The box top, playfield and stainless side rails share the same incline.
   const deck=(x,y,w,h,d,col)=>add(new T.BoxGeometry(w,h,d).translate(x,y,0).rotateX(angle).translate(0,1.12,.185),col)
   deck(0,-.186,1.18,.359,1.89,ink)
   deck(0,-.183,1.192,.27,1.79,c)
   deck(0,-.155,1.196,.13,1.8,navy)
   for(const s of [-1,1]){
    deck(.552*s,.012,.072,.043,1.878,'#d1c1aa')
    for(const z of [-.85,.97])box(.549*s,.697,z,.101,.202,.108,'#858694')
    if(s>0)add(new T.CylinderGeometry(.107,.107,.102,16).translate(.644,.997,.812),ink)
   }
   box(0,.805,1.113,1.187,.39,.078,ink)
   box(0,.81,1.156,1.11,.311,.024,c)
   box(0,.81,1.173,.48,.293,.023,navy)
   for(const s of [-1,1]){
    box(.092*s,.836,1.188,.138,.133,.021,ink)
    box(.092*s,.85,1.2,.027,.076,.012,gold)
    disk(.092*s,.738,1.205,.025,.02,red)
   }
   disk(-.41,.82,1.196,.092,.052,ink);disk(-.41,.82,1.225,.065,.03,gold)
   disk(.427,.83,1.205,.098,.065,ink);disk(.427,.83,1.287,.035,.152,cream)
   add(new T.SphereGeometry(.074,12,8).translate(.427,.83,1.35),red)
   box(0,1.782,-.848,1.295,1.166,.323,ink)
   box(0,1.839,-.852,1.309,.985,.291,c)
   box(0,1.862,-.853,1.316,.765,.253,navy)
   for(const s of [-1,1])for(let j=0;j<6;j++)box((.31+.044*j)*s,1.327,-.68,.021,.087,.022,'#6a6879')
   box(0,1.327,-.681,.45,.089,.028,'#151823')
   for(let j=-2;j<=2;j++)box(.063*j,1.327,-.663,.04,.042,.015,j%2?gold:red)
  })
  // A single rail button launches the ball and works both flippers.
  parent.userData.controls={buttons:[machineButton(parent,.644,1.066,.812,gold,.085)]}
  face(parent,1.205,.914,backglass(index,title,c),0,1.856,-.677)
  const canvas=document.createElement('canvas')
  canvas.width=360;canvas.height=600
  const table=globalThis.pinballGame(index,canvas)
  table.demo(0)
  const map=new T.CanvasTexture(canvas)
  map.anisotropy=4
  const mesh=face(parent,1.02,1.70,map,0,1.12,.185,-pi/2+angle)
  const screen=parent.userData.screen={kind:'pinball',index,mesh,map,playing:false}
  animate.push(t=>{if(parent.visible&&!screen.playing){table.demo(t);map.needsUpdate=true}})
 }
 // The wall prints and the marquee use the actual game sprites at poster scale.
 function poster(art,title,c){
  return ROOMKIT.tex(2.6,3.6,({g,W,H,rr})=>{
   rect(g,0,0,W,H,ink);rect(g,6,6,W-12,H-12,'#734339')
   rect(g,11,11,W-22,H-22,cream);rect(g,17,17,W-34,H-34,c)
   g.save();g.translate(W/2,179)
   for(let i=0;i<17;i++){
    g.rotate(2*pi/17)
    poly(g,[[0,0],[14,-121],[-6,-121]],'#fff1bf5c')
   }
   g.restore()
   rect(g,17,17,W-34,38,ink)
   type(g,'C A R R O L L   S T .',W/2,36,21,184,cream)
   dot(g,W/2,180,99,ink);dot(g,W/2,180,94,cream)
   art(g,W/2,177,1.07)
   for(const x of [39,W-39])star(g,x,90,15,cream)
   for(const x of [39,W-39])star(g,x,251,15,cream)
   rect(g,17,291,W-34,88,ink)
   if(title==='TONY PIGEON SKATE'){
    type(g,'TONY PIGEON',W/2,316,37,220,cream)
    type(g,'S K A T E',W/2,355,33,170,c)
   }else type(g,title,W/2,338,52,222,cream)
   for(let j=0;j<480;j++)rect(g,20+rr()*(W-40),20+rr()*(H-40),rr()*2,3,'#ead99d4a')
  })
 }
 function bricks(width,h){
  return ROOMKIT.tex(width,h,({g,W,H,rr})=>{
   rect(g,0,0,W,H,'#77503a')
   const palette=['#c38a53','#c9905c','#d49b5e','#cc965c','#d89e68','#b88053']
   for(let j=0;j<17;j++)for(let x=-(j%2)*24;x<W;x+=48){
    const y=18*j
    rect(g,x+1,y+1,47,17,palette[Math.floor(rr()*palette.length)])
    rect(g,x+1,y+1,42,1.6,'#f9d88e66')
    rect(g,x+4+rr()*20,y+4+rr()*9,5+rr()*11,1.85,'#9c674742')
    if(rr()<.2)rect(g,x+47,y,2,6+rr()*8,'#95613f')
   }
   rect(g,0,0,W,H,'#381a2960')
   // Stepped pools of amber light under the pendants.
   for(const f of [.2,.5,.8]){
    const x=W*f
    poly(g,[[x-12,26],[x+12,26],[x+162,298],[x-162,298]],'#ffce641d')
    poly(g,[[x-6,26],[x+6,26],[x+115,285],[x-115,285]],'#ffdb7821')
   }
   rect(g,0,0,W,28,'#26172172');rect(g,0,0,W,9,ink)
   rect(g,0,H-93,W,93,'#262233')
   for(let x=0;x<W;x+=28)rect(g,x,H-82,24,73,'#37323d')
   rect(g,0,H-96,W,6,'#1c1c21');rect(g,0,H-90,W,4,'#996140')
   rect(g,0,H-12,W,12,'#201923')
   for(let x=46;x<W;x+=108)dot(g,x,H-58,3,'#5a5152')
  })
 }
 function chalkboard(heading,sub){
  return ROOMKIT.tex(8,2,({g,W,H,rr})=>{
   rect(g,0,0,W,H,'#181924');rect(g,7,7,W-14,H-14,'#80513d')
   rect(g,16,16,W-32,H-32,'#253238')
   for(let j=0;j<950;j++)rect(g,21+rr()*(W-49),20+rr()*(H-43),rr()*8,2,'#bbdbce1a')
   for(const s of [-1,1]){
    g.save();g.translate(W/2,H/2);g.scale(s,1)
    line(g,[[234,54],[394,54],[394,-76],[235,-76]],4,cream)
    for(let j=0;j<3;j++){
     const x=272+39*j
     line(g,[[x-11,-43],[x+11,-14],[x-11,14]],9,j===1?gold:mint)
    }
    star(g,377,76,15,gold);g.restore()
   }
   type(g,heading,W/2,90,103,472,cream)
   type(g,sub,W/2,171,37,585,gold)
  })
 }
 // The ceiling trusses and lamps are one solid batch, well above the walk camera.
 function rigging(group,w,d,h){
  roomPart(group,'Steel beams, trunk duct and arcade pendants',0,h,0,(box,disk,add)=>{
   for(const z of [-2.71,-1.2,1.18,2.71]){
    box(0,-.066,z,w,.14,.12,ink);box(0,-.138,z,w,.033,.235,'#392d35')
   }
   for(const x of [-3.64,3.64]){
    box(x,-.125,0,.36,.26,d,'#503e3b')
    for(let j=-2;j<=2;j++)box(x,-.125,j,.381,.285,.05,ink)
   }
   for(const x of [-2.6,2.6]){
    box(x,-.188,0,.056,.053,d,ink)
    for(const z of [-1.84,1.84]){
     const ring=(r1,r2,y,dy,c)=>add(new T.CylinderGeometry(r1,r2,dy,16).translate(x,y,z),c)
     ring(.014,.014,-.298,.196,ink)
     ring(.084,.084,-.402,.11,ink)
     ring(.075,.19,-.474,.141,'#633b32')
     ring(.196,.196,-.549,.04,ink)
     ring(.169,.169,-.572,.021,gold)
     ring(.112,.112,-.596,.043,cream)
    }
   }
  })
 }
 ROOM_DEFS.arcade={
  w:8.2,d:6,h:3.45,spawn:[0,1.78,0],door:{side:'+z',c:0,hw:1.03},
  build(R,{group,tex,plane}){
   const {w,d,h}=R,animate=[],machines=[]
   R.machines=machines
   R.guestCue=()=>globalThis.arcadePlay.cue(machines)
   const floor=tex(w,d,({g,W,H,rr})=>{
    rect(g,0,0,W,H,'#4b4143')
    for(let x=0;x<W;x+=153)rect(g,x,0,2,H,'#382f33')
    for(let y=0;y<H;y+=165)rect(g,0,y,W,2,'#382f33')
    for(let i=0;i<3300;i++){
     rect(g,rr()*W,rr()*H,1+rr()*5,1+rr()*2,i%2?'#e7b78026':'#201c2544')
    }
    // Ground the machines with cast shadows and a broken patch of screen light.
    const shadow=(x,y,angle,width,depth,c)=>{
     g.save();g.translate(x,y);g.rotate(angle)
     rect(g,-width/2-12,-depth/2,width+24,depth+20,'#28212acc')
     rect(g,-width/2,-depth/2,width,depth,'#18141eaa')
     for(let j=0;j<18;j++)rect(g,-width*.37+rr()*width*.55,depth/2+rr()*60,width*(.1+rr()*.31),1+rr()*4,c+'39')
     g.restore()
    }
    for(const [i,x] of [-1.30,0,1.30].entries())shadow(W/2+x*110,63,0,123,120,[gold,mint,red][i])
    for(const s of [-1,1])shadow(W-117,H/2+s*84,pi/2,134,208,s>0?red:blue)
    shadow(77,H/2,-pi/2,183,148,gold)
   })
   plane(w,d,floor,[0,0,0],0,-pi/2).material.transparent=false
   plane(w,d,tex(w,d,({g,W,H})=>rect(g,0,0,W,H,'#662f27')),[0,h,0],0,pi/2)
   const back=bricks(w,h),side=bricks(d,h)
   for(const sign of [-1,1]){
    plane(w,h,back,[0,h/2,sign*d/2],sign===1?pi:0)
    plane(d,h,side,[sign*w/2,h/2,0],-sign*pi/2)
   }
   rigging(group,w,d,h)
   plane(3.42,.866,chalkboard('ARCADE','C A R R O L L   S T R E E T'),[0,2.756,-2.974],0)
   plane(2.79,.697,chalkboard('PINBALL','B E A T   T H E   H O U S E'),[4.078,2.85,0],-pi/2)
   R.doorMesh=plane(2.12,2.68,tex(2.12,2.68,({g,box,ink:line,W})=>{
    box(0,0,2.12,2.68,ink);box(.06,2.24,2.06,2.62,red)
    type(g,'EXIT',W/2,29,32,W*.69,cream)
    for(const x of [.04,1.07]){
     box(x,0,x+1,2.19,'#508079');box(x+.1,.85,x+.9,2.07,'#96bcb4')
     line([[x+.2,1.59],[x+.49,1.93]],3)
     box(x+.07,.74,x+.93,.85,gold)
    }
   }),[0,1.34,2.98],pi)
   function machine(x,z,yaw,front){
    const m=new T.Group()
    group.add(m);machines.push(m);m.position.set(x,0,z);m.rotation.y=yaw
    m.userData.front=front
    return m
   }
   const prints=[-1.30,0,1.30].map((x,i)=>cabinet(machine(x,-2.38,0,.67),i,[gold,mint,red][i],animate))
   for(const s of [-1,1]){
    plane(.93,1.29,prints[s+1],[2.78*s,1.896,-2.982],0)
    plane(.88,1.215,prints[s>0?0:1],[-4.075,1.935,1.91*s],pi/2)
   }
   plane(.98,1.356,prints[1],[-2.50,1.83,2.98],pi)
   plane(1.48,1.11,backglass(0,'MOON HOP','#7acde0'),[2.45,1.898,2.98],pi)
   for(const [i,z] of [-.76,.76].entries()){
    pinball(machine(3,z,-pi/2,1.35),i,i?'LUCKY CLAW':'MOON HOP',animate)
   }
   claw(machine(-3.38,0,pi/2,.975),animate)
   // No gaps between games wide enough to slip behind the controls.
   R.blocks.push([-2.07,-3,2.07,-1.42],[1.54,-1.60,4.1,1.60],[-4.1,-1,-2.19,1])
   let last=-1
   R.cutaway=()=>{
    const time=performance.now()*.001,frame=Math.floor(time*15)
    const x=cam.position.x-INTERIOR.O.x,z=cam.position.z-INTERIOR.O.z,overhead=cam.position.y-INTERIOR.O.y>2.5
    for(const m of machines){
     const a=m.rotation.y,facing=(x-m.position.x)*Math.sin(a)+(z-m.position.z)*Math.cos(a)
     m.visible=(m.userData.screen||m.userData.claw).playing||facing>m.userData.front||overhead
    }
    if(frame!==last){last=frame;for(const draw of animate)draw(time)}
   }
  }
 }
})();
