// Entries use the existing facade art. Only the door approached by the player
// needs moving meshes, keeping the closed street in the district batches.
// Match the leading-wheel sweep used by player collision. At the threshold
// enterRoom parks the vehicle, leaving the rider on foot inside.
globalThis.doorReach=()=>{
 const ride=globalThis.WARDROBE?.ride
 return ride?.motion?Math.max(0,ride.w*ride.editScale*.5-.14):0
}
const streetVisits=(()=>{
 const sites=[],recent=[]
 const special=new Set(['sole','gallery','soda209','antiqueShop','socksShop','skateShop','arena','arcade','cinema'])
 const cuts={
  earlyCup:[102,52,154,152,10],midCup:[17,317,72,409,9],lateCup:[15,261,72,378,8],
  instrumentShop:[157,302,224,369,10],puppetStage:[108,264,148,368,9]
 }
 function register(id,root,lot,info){
  if(special.has(id)&&!info.placed)return
  const {home,right,w,d,h,placed}=info
  const room=home?(id==='flats'?'apartment':'parlour'):id==='movies'?'cinema':id
  if(!ROOM_DEFS[room]){
   const def=globalThis.neighborhoodRoom?.(room)
   if(!def)return
   def.exploration=true;ROOM_DEFS[room]=def
   roomPanels[room]=[1.58,2.5,'pair']
  }
  const school=id==='school',meeting=id==='meetingHome',tower=id==='canalCondo',market=id==='bodega'&&!placed
  const u=right?163:28,v=id==='books'?99:['deli','records','studio'].includes(id)?15:183
  const cut=home?[u,h-130,u+60,h-52,9]:cuts[id]||
   (id==='library'?[70,h-104,186,h-2,8]:[v,h-112,v+58,h-2,9])
  const [l,t,r,b,inset]=cut
  // x offset, sill, width, height, forward offset, trigger distance.
  const k=w/242,ky=placed?k:4.3125/242
  let shape=[((l+r)/2-128)*k,(h-b)*ky,(r-l)*k,(b-t)*ky,-inset*ky,.48]
  let uv=[l/256,1-b/h,r/256,1-t/h]
  if(id==='instrumentShop')shape[5]=.88
  if(school){shape=[info.offset,.02,2.94,3.08,.514,1.02];uv=[76/300,.002,223/300,.31]}
  if(meeting){shape=[0,.08,2.68,3.18,.54,1.08];uv=[.276,.006,.724,.233]}
  if(market){shape=[0,.12,.91,2.04,.266,1.02];uv=null}
  if(tower){shape=[0,.07,38*w/240,39*w/240,-.96,.78];uv=[101/240,0,139/240,39/430]}
  let map=info.map
  if(!map&&!market)root.traverse(m=>{if(m.userData.entryPrint)map=m.material.map})
  const dr={root,lot,id,room,home,placed,shape,map,uv,leaves:[],depth:1.65}
  function locate(){
   const yaw=root.rotation.y,nx=Math.sin(yaw),nz=Math.cos(yaw),s=root.scale.y
   const [x,y,width,height,face,limit]=shape,front=d/2
   Object.assign(dr,{yaw,nx,nz,x:root.position.x+(front*nx+x*nz)*s,z:root.position.z+(front*nz-x*nx)*s,
    y:root.position.y+y*s,hw:Math.max(.3,width*s/2),limit:Math.max(.36,limit*s),s})
  }
  dr.locate=locate
  locate()
  if(home&&room==='parlour')interiorAddDoor(dr)
  sites.push(dr)
  return locate
 }
 // Keep only a few recent first-pass rooms. Their materials and canvas
 // textures are private; story rooms keep their own persistent state.
 function touch(key){
  if(!ROOM_DEFS[key]?.exploration)return
  const i=recent.indexOf(key)
  if(i>=0)recent.splice(i,1)
  recent.push(key)
  if(recent.length<=3)return
  const old=recent.shift(),R=INTERIOR.rooms[old]
  if(!R)return
  const resources=new Set()
  R.group.traverse(m=>{
   if(!m.isMesh)return
   resources.add(m.geometry)
   for(const mat of [].concat(m.material)){resources.add(mat);if(mat.map)resources.add(mat.map)}
  })
  INTERIOR.scene.remove(R.group)
  for(const res of resources)res.dispose()
  delete INTERIOR.rooms[old]
 }
 let current,frame,leaf
 function show(dr){
  if(!frame){
   frame=new THREE.Group()
   const back=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0x392e29}))
   back.position.y=.5
   leaf=new THREE.Mesh(new THREE.PlaneGeometry(1,1).translate(.5,.5,0),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}))
   leaf.position.set(-.5,0,.006);leaf.userData.hinge=-1
   frame.add(back,leaf);scene.add(frame)
  }
  const [,y,w,h,offset]=dr.shape
  frame.visible=true
  frame.position.set(dr.x+dr.nx*(offset*dr.s+.009),dr.y,dr.z+dr.nz*(offset*dr.s+.009))
  frame.rotation.y=dr.yaw
  frame.scale.set(w*dr.s,h*dr.s,.45*dr.s)
  const tex=dr.map||marketDoor()
  const [a,b,c,d]=dr.map&&dr.uv||[0,0,1,1]
  const uv=leaf.geometry.attributes.uv
  uv.setXY(0,a,d);uv.setXY(1,c,d);uv.setXY(2,a,b);uv.setXY(3,c,b);uv.needsUpdate=true
  leaf.material.map=tex;leaf.material.needsUpdate=true
  dr.leaves=[leaf]
 }
 let painted
 function marketDoor(){
  return painted??=ROOMKIT.tex(.91,2.04,({g,W,H})=>{
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x*W,y*H,w*W,h*H)}
   rect(0,0,1,1,'#536d5e');rect(.165,.12,.67,.415,'#443b32');rect(.19,.13,.62,.39,'#faf0d9')
   rect(.80,.515,.1,.14,'#46372e');rect(.815,.525,.07,.12,'#dfb567')
  })
 }
 function tick(dt){
  const I=INTERIOR
  let best,score=Infinity
  if(!I.on&&!I.busy&&globalThis.canExploreDoor?.()){
   for(const dr of sites){
    if(dr.lot.editHidden||dr.root.userData.editHidden)continue
    if(dr.placed)dr.locate()
    const dx=P.x-dr.x,dz=P.z-dr.z
    if(Math.abs(dx)>3||Math.abs(dz)>3)continue
    const along=dx*dr.nx+dz*dr.nz,side=Math.abs(dx*dr.nz-dz*dr.nx)
    if(I.cool===dr){
     if(!inp.F&&!inp.B||along>1.75)I.cool=null
     else continue
    }
    if(along<-.05||along>dr.limit+1.15||side>dr.hw+.1||dr.home&&P.y-BALL_R<dr.y-.35)continue
    const cost=side+along
    if(cost<score){best=dr;score=cost;dr.along=along;dr.side=side}
   }
  }
  if(current&&current!==best){
   current.entering=I.busy&&!I.on&&current.entering
   streetDoor(current,false,dt)
   if(current.ajar||current.swing)return
   current.leaves=[];current=null;frame.visible=false
  }
  if(!best)return
  if(!current){current=best;show(best)}
  const dr=best
  if(!streetDoor(dr,true,dt)||dr.side>dr.hw||dr.along>dr.limit+globalThis.doorReach()||forwardStride<=0||Math.cos(P.yaw-dr.yaw)<.56)return
  const reach=dr.home?Math.max(1.91,1.7*dr.s):Math.max(CAM_BACK+.4,dr.limit+.65)
  let x,z
  for(let q=reach;q>=dr.limit-.04;q-=.1){
   x=dr.x+dr.nx*q;z=dr.z+dr.nz*q
   if(!blocked(x,z,SHOE_CLEARANCE))break
  }
  dr.entering=true
  enterRoom(dr.room,{x,z,yaw:dr.yaw+Math.PI,pitch:.2,door:dr})
 }
 return {register,tick,touch,sites}
})()
globalThis.registerStreetVisit=streetVisits.register
globalThis.visitRoomCache=streetVisits.touch
