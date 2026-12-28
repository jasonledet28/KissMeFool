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
 function label(title,c){
  return ROOMKIT.tex(4,1,({g,W,H})=>{
   rect(g,0,0,W,H,ink);rect(g,6,6,W-12,H-12,c);rect(g,11,11,W-22,H-22,navy)
   for(let j=0;j<12;j++)for(const y of [11,H-11])dot(g,22+36*j,y,4.5,j%2?gold:cream)
   for(const x of [37,W-37])star(g,x,H*.5,20,c)
   type(g,title,W*.5,H*.525,62,W*.73,cream)
  })
 }
 function face(parent,w,h,map,x,y,z,rx=0){
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  mesh.position.set(x,y,z);mesh.rotation.x=rx;parent.add(mesh)
  return mesh
 }
 const lobby=landmarkPoses.get('arcade')
 const entry={room:'arcade',mesh:new T.Mesh(new T.PlaneGeometry(3,2.8),new T.MeshBasicMaterial({side:T.DoubleSide}))}
 function entrance(){
  if(!lobby||lobby.deleted||lobby.editHidden||INTERIOR.on||INTERIOR.busy||!P.grounded||
     state!=='play'||talk!==null||INTRO.stage!=='done'||!P2.coinsOn||P2.running||P2.deliveryOn()||
     MISSIONS.active||WARDROBE.ride||WARDROBE.sheet||LEND.active()||BLOOM.active()||globalThis.SKATE_LESSONS?.active())return false
  const yaw=(lobby.editAngle||0)*pi/180,nx=Math.sin(yaw),nz=Math.cos(yaw),k=lobby.editScale||1
  const x=lobby.x+(-2.2*nz+4*nx)*k,z=lobby.z+(4*nz+2.2*nx)*k
  if(Math.hypot(P.x-x,P.z-z)>3.2*k){if(INTERIOR.cool===entry)INTERIOR.cool=null;return false}
  Object.assign(entry,{x,z,nx,nz,yaw,y:surfaceY(x,z),hw:1.375*k,depth:1.36*k+.3})
  const on=doorState(entry).on
  if(!on&&INTERIOR.cool===entry)INTERIOR.cool=null
  return on
 }
 function visit(){
  const {x,z,nx,nz,yaw}=entry
  enterRoom('arcade',{x:x+nx*1.05,z:z+nz*1.05,yaw,door:entry})
 }
 MH.onStep(()=>{
  if(entrance()&&INTERIOR.cool!==entry&&inp.F&&Math.cos(P.yaw-entry.yaw)>.5)visit()
 })
 MH.onTap(ray=>{
  if(!entrance())return false
  const k=lobby.editScale||1,m=entry.mesh
  m.position.set(entry.x,entry.y+1.4*k,entry.z);m.rotation.y=entry.yaw;m.scale.setScalar(k);m.updateMatrixWorld()
  if(!ray.intersectObject(m).length)return false
  visit();return true
 })
 function demo(i,c){
  const canvas=document.createElement('canvas')
  canvas.width=160;canvas.height=116
  const g=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
  map.magFilter=map.minFilter=T.NearestFilter;map.generateMipmaps=false
  function draw(t){
   rect(g,0,0,160,116,'#191e30')
   if(i===0){ // Side-scrolling rooftop delivery
    dot(g,122,28,16,gold)
    for(let j=0;j<12;j++){
     const x=160-(20*j+t*19)%220,y=40+(j*41)%36
     rect(g,x,y,19,88,'#405270')
     for(let row=0;row<3;row++)rect(g,x+4,y+5+row*8,4,4,row===j%3?cream:blue)
    }
    for(let j=0;j<5;j++)rect(g,160-(j*48+t*55)%240,90,37,26,red)
    const y=80-Math.abs(Math.sin(t*55*pi/48))*33
    rect(g,43,y,17,8,cream);rect(g,43,y-8,10,9,cream);rect(g,43,y+6,18,3,c)
   }else if(i===1){ // Hoop shots
    const u=(t*.68)%1
    rect(g,0,95,160,21,'#a25d47');rect(g,129,12,6,38,cream);rect(g,101,43,29,4,red)
    for(let x=104;x<129;x+=6)rect(g,x,48,2,10,cream)
    const x=15+127*u,y=82-242*u*(1-u)
    dot(g,x,y,10,gold);rect(g,x-9,y-1,18,2,ink);rect(g,x-1,y-9,2,18,ink)
   }else if(i===2){ // Rush hour
    for(let x=0;x<160;x+=20){
     rect(g,x,0,14,116,'#344258')
     rect(g,x,42,14,6,mint)
    }
    rect(g,34,0,92,116,ink)
    for(let y=0;y<143;y+=22)rect(g,79,(y+75*t)%132-12,3,12,cream)
    for(const [x,y,col] of [[46,150*t%158-31,gold],[92,(150*t+80)%158-31,c],[68+21*Math.cos(t*6),80,red]]){
     rect(g,x-2,y+4,22,20,navy);rect(g,x,y,18,28,col);rect(g,x+2,y+6,14,7,ink)
    }
   }else{ // Moon flight
    for(let j=0;j<28;j++)rect(g,(j*79)%160,(t*42+j*17)%116,2,3,cream)
    dot(g,119,24,15,c);rect(g,95,23,48,3,cream)
    const x=70+38*Math.sin(t*1.8)
    rect(g,x+6,94,8,8,gold);rect(g,x,82,20,10,cream);rect(g,x+6,70,8,14,c)
    rect(g,x+8,65-(t*85)%65,4,8,red)
   }
   for(let y=2;y<116;y+=4)rect(g,0,y,160,1,'#14162344')
   map.needsUpdate=true
  }
  draw(0)
  return {map,draw}
 }
 function controls(box,disk,add,y,z){
  box(0,y,z,.98,.13,.33,ink)
  box(0,y+.052,z,.94,.045,.31,'#667183')
  const button=(x,r,h,col)=>add(new T.CylinderGeometry(r,r,h,12).translate(x,y+.085+h*.5,z),col)
  button(-.27,.088,.018,ink);button(-.27,.022,.155,cream)
  add(new T.SphereGeometry(.066,12,8).translate(-.27,y+.238,z),red)
  for(const [x,c] of [[.08,gold],[.23,red],[.38,mint]]){
   button(x,.069,.026,ink);button(x,.049,.045,c)
  }
  box(0,.39,z-.115,.34,.27,.045,ink)
  for(const x of [-.076,.076]){
   box(x,.40,z-.088,.109,.169,.018,'#bc7351')
   box(x,.43,z-.075,.025,.075,.012,ink)
   disk(x,.354,z-.075,.022,.015,gold)
  }
 }
 function cabinet(parent,i,title,color,animate){
  const screen=demo(i,color)
  parent.name=title
  parent.userData.screen=screen
  animate.push(t=>{if(!screen.playing)screen.draw(t)})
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
   controls(box,disk,add,.867,.475)
  })
  face(parent,1.03,.265,label(title,color),0,1.884,.46)
  screen.mesh=face(parent,.865,.625,screen.map,0,1.336,.218,-.152)
 }
 function claw(parent,animate){
  roomPart(parent,'Lucky claw and plush prizes',0,0,0,(box,disk,add)=>{
   box(0,.36,0,1.58,.72,1.21,ink)
   box(0,.39,.01,1.53,.58,1.24,red)
   box(0,1.42,-.58,1.55,1.48,.09,navy)
   box(0,2.26,0,1.62,.46,1.28,ink)
   for(const x of [-.74,.74]){
    box(x,1.4,.55,.096,1.47,.11,ink)
    box(x,1.4,.61,.055,1.46,.02,gold)
   }
   box(0,2.024,0,1.48,.052,.09,cream)
   controls(box,disk,add,.713,.804)
   box(-.52,.29,.65,.42,.245,.05,ink)
   box(-.52,.329,.677,.369,.106,.015,'#7f4242')
  })
  const toys=[]
  for(let i=0;i<13;i++){
    const x=i<5?(i-2)*.274:i<9?(i-6.5)*.31:(i-10.5)*.30
    const y=i<9?.853:1.078,z=i<5?.345:i<9?-.29:.018
    const plush=roomPart(parent,'Prize '+i,x,y,z,(box,disk,add)=>{
    const x=0,y=0,z=0
    const c=[mint,cream,gold,blue,'#ee948d'][i%5]
    for(const dx of [-.086,.086]){
     disk(x+dx,y+.1,z,.055,.077,ink);disk(x+dx,y+.1,z+.018,.041,.07,c)
    }
    add(new T.SphereGeometry(.145,12,9).translate(x,y,z),c)
    for(const dx of [-.049,.049])disk(x+dx,y+.012,z+.134,.015,.018,ink)
    disk(x,y-.033,z+.142,.023,.013,ink)
    })
    if(i>=9)toys.push({plush,x,y,z})
  }
  face(parent,1.54,.387,label('LUCKY CLAW',red),0,2.267,.646)
  const glass=face(parent,1.378,1.292,ROOMKIT.tex(2,2,({g})=>{
   g.strokeStyle='#fff8dca6';g.lineWidth=5
   for(const [x,y,d] of [[16,64,43],[34,62,25],[175,171,29]]){
    g.beginPath();g.moveTo(x,y);g.lineTo(x+d,y-d);g.stroke()
   }
  }),0,1.378,.577)
  glass.material.transparent=true;glass.material.depthWrite=false
  const carriage=roomPart(parent,'Trolley',0,1.96,0,box=>{
   box(0,0,0,.24,.102,.14,ink);box(0,0,.072,.157,.062,.03,gold)
  })
  const cable=roomPart(parent,'Cable',0,0,0,box=>box(0,.5,0,.023,1,.023,cream))
  const hook=roomPart(parent,'Claw',0,0,0,(box,disk)=>{
   for(const s of [-1,1]){
    box(.093*s,-.079,0,.045,.23,.052,cream,s*.88)
    box(.152*s,-.204,0,.039,.132,.052,cream,-s*.35)
    box(.108*s,-.263,0,.036,.097,.052,cream,-s*1.16)
   }
   disk(0,0,0,.081,.087,ink);disk(0,0,.046,.052,.025,gold)
  })
  parent.name='Lucky Claw'
  const rig=parent.userData.claw={carriage,cable,hook,glass,toys,playing:false}
  animate.push(t=>{
   if(rig.playing)return
   const x=.404*Math.sin(t*1.17),y=1.813-.238*Math.pow(Math.sin(t*1.17),8)
   carriage.position.x=x;hook.position.set(x,y,0);hook.rotation.z=.13*Math.cos(t*1.17)
   cable.position.set(x,y,0);cable.scale.y=1.96-y
  })
 }
 ROOM_DEFS.arcade={
  w:8.2,d:6,h:3.45,spawn:[0,1.78,0],door:{side:'+z',c:0,hw:1.03},
  build(R,{group,tex,plane}){
   const {w,d,h}=R,animate=[],machines=[]
   R.machines=machines
   R.guestCue=()=>globalThis.arcadePlay.cue(machines)
   const floor=tex(w,d,({g,W,H})=>{
    rect(g,0,0,W,H,'#49425b')
    for(let i=0;i<170;i++){
     const x=i*113%W,y=(i*119+i*i*37)%H
     if(i%5===0)star(g,x,y,9,'#b28177')
     else rect(g,x,y,5,3,['#72627d','#79908f','#876888'][i%3])
    }
    for(const r of [82,92]){
     g.strokeStyle=r===82?'#b78761':'#746485';g.lineWidth=5
     g.beginPath();g.arc(W/2,H/2,r,0,2*pi);g.stroke()
    }
    star(g,W/2,H/2,61,'#977069')
   })
   plane(w,d,floor,[0,0,0],0,-pi/2).material.transparent=false
   plane(w,d,tex(w,d,({g,W,H})=>rect(g,0,0,W,H,ink)),[0,h,0],0,pi/2)
   function wallpaper(length){
    return tex(length,h,({g,W,H})=>{
     rect(g,0,0,W,H,'#336064')
     for(let x=30;x<W;x+=94){
      star(g,x,41+x%113,8+x%12,'#59968c')
      dot(g,x+44,104+x%74,4,'#709a8c')
     }
     rect(g,0,H-136,W,136,navy)
     for(let x=0;x<W;x+=51)rect(g,x,H-117,2,117,ink)
     for(const [y,c] of [[143,gold],[133,red],[123,cream],[9,ink]])rect(g,0,H-y,W,8,c)
    })
   }
   const back=wallpaper(w),side=wallpaper(d)
   for(const sign of [-1,1]){
    plane(w,h,back,[0,h/2,sign*d/2],sign===1?pi:0)
    plane(d,h,side,[sign*w/2,h/2,0],-sign*pi/2)
   }
   R.doorMesh=plane(2.12,2.68,tex(2.12,2.68,({g,box,ink:line,W})=>{
    box(0,0,2.12,2.68,ink);box(.06,2.24,2.06,2.62,red)
    type(g,'EXIT',W/2,29,32,W*.69,cream)
    for(const x of [.04,1.07]){
     box(x,0,x+1,2.19,'#508079');box(x+.1,.85,x+.9,2.07,'#96bcb4')
     line([[x+.2,1.59],[x+.49,1.93]],3)
     box(x+.07,.74,x+.93,.85,gold)
    }
   }),[0,1.34,2.98],pi)
   const titles=['ROOF RUN','SWISH!','RUSH HOUR','MOON HOP']
   for(const [i,x] of [-3.015,-1.65,0,1.65,3.015].entries()){
    const m=new T.Group(),z=x?-2.216:-2.18
    group.add(m);machines.push(m);m.position.set(x,0,z)
    if(x){
     const j=i<2?i:i-1
     m.rotation.y=-x*.047
     cabinet(m,j,titles[j],[mint,red,gold,blue][j],animate)
    }else claw(m,animate)
   }
   // A continuous toe kick prevents the shoes slipping through cabinet seams.
   // The claw controls protrude farther into the aisle.
   R.blocks.push([-3.79,-3,3.79,-1.32],[-.94,-1.65,.94,-1.01])
   let last=-1
   R.cutaway=()=>{
    const time=performance.now()*.001,frame=Math.floor(time*15)
    const eye=cam.position.z-INTERIOR.O.z
    for(const m of machines)m.visible=eye>m.position.z+(m.userData.claw?.94:.68)
    if(frame!==last&&eye>-2.6){last=frame;for(const draw of animate)draw(time)}
   }
  }
 }
})();
