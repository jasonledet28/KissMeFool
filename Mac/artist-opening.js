// A guest studies a pair of neighbouring pictures, leaving the middle aisle open.
function openingNight(R,frames,{tex,plane}){
 const party=new THREE.Group()
 R.group.add(party)
 const decorations=[]
 function decorate(w,h,map,x,y,z,angle=0){
  const m=plane(w,h,map,[x,y,z],angle)
  decorations.push(m)
 }
 // Warm bulbs on sagging wire. Each wall faces in so it cuts away with the room.
 for(const [span,x,z,yaw] of [[8,0,-4.47,0],[9,-3.97,0,Math.PI/2],[9,3.97,0,-Math.PI/2],[8,0,4.47,Math.PI]]){
  const lights=tex(span,.64,({g,X,Y,ink,disc})=>{
   const path=[]
   for(let k=0;k<=48;k++){
    const u=k/48,v=.54-.21*Math.sin(Math.PI*2*u)**2
    path.push([u*span,v])
    if(k%3!==1)continue
    const a=u*span,b=v-.1
    g.fillStyle='#ffe58240';g.beginPath();g.arc(X(a),Y(b),9,0,Math.PI*2);g.fill()
    ink([[a,v],[a,b]],2);disc(a,b,.053,k%2?'#ffcc62':'#fff6c6',1.6)
   }
   ink(path,2)
  })
  decorate(span,.64,lights,x,3.33,z,yaw)
 }
 const makeSign=title=>tex(2.48,.57,({g,W,H,box})=>{
  box(.03,.03,2.45,.54,'#274d49',3)
  g.font='900 27px Nunito,system-ui';g.textAlign='center';g.fillStyle='#ffdc79'
  g.fillText(title,W/2,H*.69,W-18)
 })
 const groupSign=makeSign('GROUP SHOW'),soloSign=makeSign('SOLO SHOW')
 const sign=plane(2.48,.57,groupSign,[0,2.88,-4.4],0)
 // Night falls outside the glass without changing the player's Brooklyn clock.
 for(const side of [-1,1]){
  const skyline=tex(.66,1.63,({g,W,H,box,disc})=>{
   g.fillStyle='#414566';g.fillRect(0,0,W,H)
   if(side<0)disc(.24,1.2,.11,'#ffda7b',2)
   for(let i=0;i<4;i++){
    const x=i*.17,h=[.58,.48,.83,.65][side<0?i:3-i]
    box(x,0,x+.17,h,'#26293b',1.5)
    g.fillStyle='#ffcf73'
    for(let j=0;j<4;j++)if((j+i)%3)g.fillRect(x*110+5,H-110*h+6+j*11,6,7)
   }
  })
  // Keep the hanging exit sign uncovered.
  if(side>0)skyline.image.getContext('2d').clearRect(0,65,skyline.image.width,82)
  decorate(.66,1.63,skyline,-side*.47,1.625,4.48,Math.PI)
 }
 // Her portrait and the in-room character share the same cap and round glasses.
 const curator=shoeWearer('Gallery curator')
 let lastCurator=-1,liveCurator=false
 const portrait=new Image()
 portrait.onload=()=>{
  if(liveCurator)return
  const g=curator.ctx
  g.drawImage(portrait,40,20,304,426)
  curator.texture.needsUpdate=true
 }
 const outfit=`
  <path fill="none" d="M37 108v24m26-24v24M23 88l-9 22M77 88l10 6 5-15"/>
  <path stroke-width="2.5" d="M19 110q-1-4-6-3l-5 4q-3 5 2 4 1 4 4 1 4 2 4-3 6-4 1-3ZM87 78q-6-7-1-7l3 2q-1-11 3-7 3-5 4 1 6-2 2 9l-3 4Z"/>
  <path fill="#fff3d6" stroke-width="3" d="M40 127h-8l-5 4q-9 0-9 7h22zm20 0h8l5 4q9 0 9 7H60z"/>
  <path stroke-width="1.7" d="M18 135h22m20 0h22M28 130l3 2m41-2-3 2"/>
  <path fill="#315955" d="M27 91h47l7 28Q60 125 19 118Z"/>
  <path fill="#ea7855" d="M14 94Q16 73 48 72Q78 71 87 94L76 99 73 96 75 104Q53 110 25 104L27 96 25 99Z"/>
  <path fill="#ffda65" stroke-width="2.3" d="M51 88l2 4 5 .5-4 4 1 5-4-2-5 2 1-5-4-4 5-.5Z"/>`
 const character='<svg xmlns="http://www.w3.org/2000/svg" width="304" height="426" viewBox="0 0 100 140" stroke="#261e19" stroke-linejoin="round" stroke-linecap="round" stroke-width="4" fill="#fff8e8">'+outfit+curatorHead+'</svg>'
 portrait.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(character)
 party.add(curator.body)
 const host=shoeWearer('Spritz · opening night')
 party.add(host.body)
 const cast=[
  [3,'Stoop Cat',0,8],[31,'High Five',2,0],[7,'Robot',4,12],[0,'Rabbit',6,0],
  [-1,'Spritz',7,0],[-2,'Gallery curator',3,0]
 ]
 const points=[[-2.7,1.94],[-2.74,.42],[-2.7,-2.16],[-1.3,-3.13],[1.22,-3.1],[2.7,-2.12],[2.74,-.42],[2.8,1.32]]
 let speaking=null,elapsed=0,lastHost=-1
 // Frame the speaker below the conversation without changing the player's look angle.
 let blend=0,angle=0
 R.guestPitch=(pitch,dt)=>{
  blend+=((speaking?1:0)-blend)*(1-Math.exp(-dt*14))
  if(speaking){
   const p=speaking.m.position
   const distance=Math.hypot(cam.position.x-INTERIOR.O.x-p.x,cam.position.z-INTERIOR.O.z-p.z)
   angle=Math.atan2(1.35-cam.position.y+INTERIOR.O.y,distance)+(innerHeight<500?.23:.13)
  }
  return pitch+(angle-pitch)*blend
 }
 const guests=R.guests=cast.map(([ch,name,slot,price],i)=>{
  const m=ch===-2?curator.body:ch===-1?host.body:charSprite(ch)
  m.userData.isPerson=true
  if(ch>=0)party.add(m)
  m.name=name
  const guest={m,ch,name,price,slot,first:slot,moving:false}
  guest.cue={obj:m,off:ch===-1?1.5:1.68,key:'openingGuest',onSelect(){chat(guest)}}
  return guest
 })
 const here=()=>INTERIOR.on&&INTERIOR.room===R&&R.opening
 R.guestCue=()=>{
  if(!here()||INTERIOR.busy||asking||!P.grounded||talk!==null||state!=='play'||document.querySelector('dialog[open]')||tasksPanel.style.display==='block'||mapBox.classList.contains('big')||INTRO.ui.box.style.display==='block')return
  let best=null,range=2.15
  for(const v of guests){
   if(v.moving||!v.m.visible)continue
   const dx=v.m.position.x+INTERIOR.O.x-P.x,dz=v.m.position.z+INTERIOR.O.z-P.z
   const d=Math.hypot(dx,dz)
   if(d<range&&dx*Math.sin(P.yaw+lookYaw)+dz*Math.cos(P.yaw+lookYaw)<1){best=v.cue;range=d}
  }
  return best
 }
 function chat(v){
  if(R.guestCue()!==v.cue)return
  if(v.ch===-2){
   speaking=v
   meetCurator(R,()=>{speaking=null})
   return
  }
  const offer=v.price&&!data.sales?.[v.ch]
  const slot=data.sales?.[v.ch]?data.sales[v.ch]-1:data.show.includes(groupSlot)?3:v.slot
  const script=offer?'opening'+v.ch:v.price?'openingSold'+v.ch:'opening'+(v.ch===-1?'Spritz':v.ch)
  speaking=v;asking=true;release()
  document.body.classList.add('spritzTalk')
  const thumb=el('canvas',document.querySelector('#introBox .in'))
  thumb.width=480;thumb.height=324
  thumb.style.cssText='width:clamp(68px,16vmin,118px);align-self:center;transform:rotate(-3deg);flex:none'
  thumb.getContext('2d').drawImage(frames[slot].art,0,0,480,324)
  thumb.parentElement.prepend(thumb)
  function closeGuest(){
   thumb.remove();speaking=null;endTalk()
   v.wait=Math.max(v.wait,3)
  }
  INTRO.ui.play(script,()=>{
   closeGuest()
   if(!offer||!here()||data.sales?.[v.ch])return
   data.sales??={};data.sales[v.ch]=slot+1;persist()
   if(!test)P2.addCoins(v.price)
   R.rehang()
   MH.toast((test?'Test sale · ':'Print sold · +')+'$'+v.price)
  },{page:data.show[slot]>=soloSlot?data.show[slot]-soloSlot+1:slot+1,price:v.price},null,closeGuest)
 }
 function update(dt){
  elapsed+=dt
  for(const [i,v] of guests.entries()){
   const m=v.m,p=m.position,hostess=v.ch===-1
   if(!m.visible)continue
   if(v.ch===-2){
    m.rotation.y=Math.atan2(cam.position.x-INTERIOR.O.x-p.x,cam.position.z-INTERIOR.O.z-p.z)
    Object.assign(curator.shade,{x:INTERIOR.O.x+p.x,z:INTERIOR.O.z+p.z})
    if(elapsed-lastCurator>.075&&window.paintNeighborRig){
     lastCurator=elapsed
     curator.beginInk(Math.hypot(cam.position.x-curator.shade.x,cam.position.z-curator.shade.z))
     liveCurator=window.paintNeighborRig('curator',curator.ctx,0,speaking===v?'Talk':'Idle',elapsed)
     globalThis.followCast3?.(m,'curator',speaking===v?'Talk':'Idle',elapsed,speaking===v?m.rotation.y:Math.atan2(-p.x,4.5-p.z))
     if(!liveCurator&&portrait.naturalWidth)curator.ctx.drawImage(portrait,-114,-321,228,319.5)
     curator.texture.needsUpdate=true
    }
    continue
   }
   const target=frames[v.slot].mesh.position
   let hx=hostess?-p.x:target.x-p.x,hz=hostess?4.5-p.z:target.z-p.z
   const dx=cam.position.x-INTERIOR.O.x-p.x,dz=cam.position.z-INTERIOR.O.z-p.z
   const distance=Math.hypot(dx,dz)
   if(speaking===v){hx=dx;hz=dz}
   else if(!hostess&& !speaking){
    if(!v.moving&&(v.wait-=dt)<=0){
     v.slot=v.slot===v.first?v.first+1:v.first;v.moving=true
    }
    if(v.moving){
     const [x,z]=v.via||points[v.slot]
     hx=x-p.x;hz=z-p.z
     const d=Math.hypot(hx,hz),step=Math.min(d,dt*(.66+i*.07))
     if(d>.001){p.x+=hx*step/d;p.z+=hz*step/d}
     if(d<=step+.001){
      if(v.via)v.via=null
      else{v.moving=false;v.wait=6+i*.8}
     }
    }
   }
   if(hostess){
    m.rotation.y=Math.atan2(dx,dz)
    Object.assign(host.shade,{x:INTERIOR.O.x+p.x,z:INTERIOR.O.z+p.z})
    if(elapsed-lastHost>.09){
     lastHost=elapsed;host.beginInk(distance)
     neighbourInk(host.ctx,'spritz',{time:elapsed,back:hx*dx+hz*dz<0,step:0,jump:0,talk:speaking===v,weight:0,load:0})
     globalThis.followCast3?.(m,'spritz',speaking===v?'Talk':'Idle',elapsed,Math.atan2(hx,hz))
     host.texture.needsUpdate=true
    }
   }else rigUpdate(v,dt,speaking===v,hx,hz,v.moving&&!speaking)
  }
 }
 R.beginShow=()=>{
  party.visible=R.opening=true
  const show=!!data.show&&!data.visited
  for(const m of decorations)m.visible=show
  sign.visible=!!data.show
  sign.material.map=data.show?.length===10?soloSign:groupSign
  elapsed=0;lastHost=lastCurator=-1;blend=0
  guests.forEach((v,i)=>{
   v.slot=v.first;v.wait=5+i*1.7;v.moving=false
   v.m.visible=v.ch===-2||show
   const [x,z]=v.ch===-2?[-1.18,1.97]:v.ch===-1?[1.96,2.21]:points[v.slot]
   v.m.position.set(x,0,z)
   // Rabbit arrives from the right door just as the player enters.
   if(v.ch===0){v.m.position.set(.68,0,3.95);v.via=[1.02,.47];v.moving=true}
  })
  update(0)
 }
 R.resetService=()=>{
  if(!R.opening)return
  if(data.show&&!data.visited&&!['group','opening','show'].includes(data.galleryStage)){data.visited=true;persist()}
  R.opening=party.visible=false
 }
 MH.onStep(dt=>{if(here())update(Math.min(dt,.08))})
}
