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
    const glow=g.createRadialGradient(X(a),Y(b),1,X(a),Y(b),23)
    glow.addColorStop(0,'#fff890');glow.addColorStop(1,'#ffde7100')
    g.fillStyle=glow;g.fillRect(X(a)-24,Y(b)-24,48,48)
    ink([[a,v],[a,b]],2);disc(a,b,.053,k%2?'#ffcc62':'#fff6c6',1.6)
   }
   ink(path,2)
  })
  decorate(span,.64,lights,x,3.33,z,yaw)
 }
 const sign=tex(2.48,.57,({g,W,H,box})=>{
  box(.03,.03,2.45,.54,'#274d49',3)
  g.font='900 27px Nunito,system-ui';g.textAlign='center';g.fillStyle='#ffdc79'
  g.fillText('OPENING NIGHT',W/2,H*.69)
 })
 decorate(2.48,.57,sign,0,2.88,-4.4)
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
 const host=shoeWearer('Spritz · opening night')
 party.add(host.body)
 const cast=[
  [3,'Stoop Cat',0,8],[31,'High Five',2,0],[7,'Robot',4,12],[0,'Rabbit',6,0],
  [-1,'Spritz',7,0]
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
  const m=ch===-1?host.body:charSprite(ch)
  if(ch!==-1)party.add(m)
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
  const offer=v.price&&!data.sales?.[v.ch],slot=data.sales?.[v.ch]?data.sales[v.ch]-1:v.slot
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
  },{page:data.show[slot]+1,price:v.price},null,closeGuest)
 }
 function update(dt){
  elapsed+=dt
  for(const [i,v] of guests.entries()){
   const m=v.m,p=m.position,hostess=v.ch===-1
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
   // Keep the playable shoes clear when a guest crosses the camera.
   const px=cam.position.x-P.x,pz=cam.position.z-P.z
   const along=(px*dx+pz*dz)/(px*px+pz*pz||1)
   m.visible=distance>.6&&!(along>0&&along<.98&&Math.hypot(dx-along*px,dz-along*pz)<.37)
   if(!m.visible)continue
   if(hostess){
    m.rotation.y=Math.atan2(dx,dz)
    Object.assign(host.shade,{x:INTERIOR.O.x+p.x,z:INTERIOR.O.z+p.z})
    if(elapsed-lastHost>.09){
     lastHost=elapsed;host.beginInk(distance)
     neighbourInk(host.ctx,'spritz',{time:elapsed,back:hx*dx+hz*dz<0,step:0,jump:0,talk:speaking===v,weight:0,load:0})
     host.texture.needsUpdate=true
    }
   }else rigUpdate(v,dt,speaking===v,hx,hz,v.moving&&!speaking)
  }
 }
 R.beginShow=()=>{
  party.visible=R.opening=!data.visited
  for(const m of decorations)m.visible=R.opening
  if(!R.opening)return
  elapsed=0;lastHost=-1;blend=0
  guests.forEach((v,i)=>{
   v.slot=v.first;v.wait=5+i*1.7;v.moving=false
   const [x,z]=v.ch===-1?[1.96,2.21]:points[v.slot]
   v.m.position.set(x,0,z)
   // Rabbit arrives from the right door just as the player enters.
   if(v.ch===0){v.m.position.set(.68,0,3.95);v.via=[1.02,.47];v.moving=true}
  })
  update(0)
 }
 R.resetService=()=>{
  if(!R.opening)return
  data.visited=true;persist();R.opening=party.visible=false
 }
 MH.onStep(dt=>{if(here())update(Math.min(dt,.08))})
}
