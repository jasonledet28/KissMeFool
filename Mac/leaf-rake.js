// Hardware loans one rake at a time. Pocket owns the tool, not the leaves.
globalThis.leafRake=(()=>{
 const key='leaves.rake.v1',T=THREE,ink='#36251e',red='#bb4930',wood='#edb058'
 let mode=MH.load(key,'none'),held,rest=0
 const carrying=()=>mode==='out'||mode==='pocket'
 function icon(g){
  g.save();g.translate(20,47);g.rotate(.59);g.lineCap='round'
  function line(x,y,u,v,w,c){
   g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=c;g.stroke()
  }
  line(0,-46,0,-10,8,ink);line(0,-46,0,-10,4,wood)
  line(0,-45,0,-38,5,red)
  for(let i=-4;i<=4;i++)line(0,-15,i*4,4,2.3,ink)
  line(-14,-2,14,-2,6,ink);line(-14,-2,14,-2,3,red)
  g.restore()
 }
 function set(next){
  mode=next;MH.save(key,mode)
  if(carrying()&&!MH.has('leafRake'))MH.give('leafRake')
  if(!carrying()&&MH.has('leafRake'))MH.take('leafRake')
  const rack=INTERIOR.rooms?.toolsShop?.rakeRack
  if(rack)rack.update()
 }
 MH.addItem({id:'leafRake',name:'Borrowed rake',desc:'Take out or put away',draw:icon,use(){
  if(!carrying())return
  set(mode==='out'?'pocket':'out')
  toggleInv()
  MH.toast(mode==='out'?'Rake out. Walk through leaves to gather them.':'Rake tucked away.')
 }})
 if(carrying())MH.give('leafRake')
 function model(parent){
  return roomArt.part(parent,'Leaf rake',0,0,0,(box,disk)=>{
   box(0,.715,0,.059,.99,.06,ink)
   box(0,.715,.009,.041,.975,.062,wood)
   box(0,1.134,0,.075,.17,.075,red)
   box(0,1.217,0,.073,.018,.074,ink)
   for(let j=-5;j<=5;j++){
    const w=j*.065
    box(w/2,.15,0,.018,Math.hypot(.286,w),.024,ink,Math.atan2(w,.286))
    box(w,.014,-.028,.018,.027,.081,ink)
   }
   box(0,.096,0,.49,.059,.045,ink)
   box(0,.098,.012,.475,.036,.046,red)
   box(0,.286,.008,.09,.109,.075,red)
   disk(0,.29,.05,.016,.01,ink)
  })
 }
 function install(R){
  const stand=new T.Group()
  stand.name='Hardware · rake loan'
  stand.position.set(.94,.015,-1.57);R.group.add(stand)
  const rake=model(stand)
  roomArt.part(stand,'Rake stand',0,0,0,box=>{
   box(0,.603,-.094,.067,1.2,.06,ink)
   box(0,.032,-.07,.69,.06,.17,ink)
   box(0,.067,-.07,.66,.034,.152,wood)
  })
  const canvas=document.createElement('canvas');canvas.width=384;canvas.height=108
  const map=new T.CanvasTexture(canvas)
  const sign=new T.Mesh(new T.PlaneGeometry(.94,.264),new T.MeshBasicMaterial({map}))
  sign.position.set(0,1.36,.035);stand.add(sign)
  const update=()=>{
   rake.visible=!carrying()
   const g=canvas.getContext('2d')
   g.fillStyle=ink;g.fillRect(0,0,384,108)
   g.fillStyle='#fff1c6';g.fillRect(7,7,370,94)
   g.fillStyle=ink;g.font='900 49px Nunito, sans-serif';g.textAlign='center'
   g.fillText(carrying()?'RETURN RAKE':'BORROW RAKE',192,71,338)
   map.needsUpdate=true
  }
  update()
  R.rakeRack={update,stand}
 }
 const shop=()=>INTERIOR.on&&INTERIOR.roomKey==='toolsShop'
 MH.onTap(ray=>{
  if(!shop()||INTERIOR.busy||!P.grounded||state!=='play'||window.labEditing||
   INTRO.inConversation()||document.querySelector('dialog[open]'))return false
  const rack=INTERIOR.room.rakeRack
  if(!rack)return false
  const at=rack.stand.getWorldPosition(new T.Vector3())
  if(Math.hypot(P.x-at.x,P.z-at.z)>3.45)return false
  const box=new T.Box3().setFromCenterAndSize(at.add(new T.Vector3(0,.76,0)),new T.Vector3(.98,1.56,.28))
  if(!ray.ray.intersectsBox(box))return false
  set(carrying()?'none':'out')
  MH.toast(carrying()?'Rake borrowed. Tap it in Pocket to put it away.':'Rake returned.')
  return true
 })
 function frame(dt,moved){
  const room=INTERIOR.on&&INTERIOR.room
  if(shop()&&!room.rakeRack)install(room)
  if(held)held.visible=false
  if(mode!=='out'||INTERIOR.busy||room&&INTERIOR.roomKey!=='treehouse'||room?.decorating||
     state!=='play'||!P.grounded||window.labEditing||WARDROBE.ride||WARDROBE.ballBalance?.ball||
     homeClimb||globalThis.compactRide?.active||INTRO.hold||INTRO.inConversation())return
  const parent=room?room.group:scene
  if(!held)held=model(parent)
  if(held.parent!==parent)parent.add(held)
  // Ease the teeth clear of the pile when the shoes stop.
  rest+=((moved>.0001?0:1)-rest)*(1-Math.exp(-dt*12))
  const side=rest*.56,reach=.48+rest*.09
  const sn=Math.sin(P.yaw),cs=Math.cos(P.yaw)
  const x=P.x-(room?INTERIOR.O.x:0)-sn*reach+cs*side
  const z=P.z-(room?INTERIOR.O.z:0)-cs*reach-sn*side
  const y=room?0:surfaceY(P.x,P.z)
  held.position.set(x,y+.035+rest*.115,z)
  held.rotation.set(.88-rest*.15,P.yaw,-.17+rest*.61,'YXZ')
  held.scale.set(1,.62,1);held.visible=true
 }
 function approach(){
  const door=streetVisits.sites.find(s=>s.id==='toolsShop'&&s.root.visible)
  if(!door)return null
  door.locate()
  return {x:door.x+door.nx*2.6,z:door.z+door.nz*2.6,yaw:door.yaw}
 }
 return {frame,approach,reset:()=>set('none'),get equipped(){return mode==='out'}}
})()
