// Inside the beach studio. Each approved facade has its own editable sticker list.
const city=(()=>{
 const id='art.fiveWalls',key='scribble.artistWalls.v1'
 const active=()=>MISSIONS.active?.id===id
 const walls=artistFacades.map(({lot,sign,street,z})=>{
  const x=lot.x,w=Math.min(lot.w-.7,(lot.h-1)/.7),h=w*.7
  const y=Math.max(H(x-w/2,z),H(x+w/2,z),H(x,z))+.36
  const point=(u,v)=>[x+sign*(u-.5)*w,y+(1-v)*h,z+sign*.046]
  const stand=[x,z+sign*1.1]
  const anchor=new THREE.Object3D()
  anchor.position.set(x,surfaceY(...stand),z+sign*.12)
  scene.add(anchor)
  const wall={street,x,z,sign,w,h,point,stand,art:[],mesh:null}
  wall.cue={obj:anchor,key:'artistWall',off:1.45,onSelect(){
   if(callout()!==wall.cue)return
   if(!active()&&count()<5)missionStart(id)
   open(wall)
  }}
  return wall
 })
 function mount(c,list){
  if(c.mesh){
   scene.remove(c.mesh);c.mesh.geometry.dispose();c.mesh.material.dispose();c.mesh=null
  }
  c.art=list
  if(!list.length)return
  c.mesh=muralKit.make(list,c.w,c.h,c.point)
  c.mesh.name='Player mural · '+c.street
  c.mesh.userData.seeFlat=true;c.mesh.material.opacity=.96
  scene.add(c.mesh)
 }
 const snapshot=()=>Object.fromEntries(walls.map(c=>[c.street,c.art]))
 function restore(saved){
  for(const c of walls){
   const a=saved?.[c.street]
   mount(c,Array.isArray(a)&&a.length<=80&&a.every(validPiece)?a:[])
  }
 }
 try{restore(JSON.parse((native?window.savedArtistWalls:localStorage.getItem(key))||'{}'))}catch{}
 const left=()=>walls.filter(c=>!c.art.length)
 const count=()=>walls.length-left().length
 const dist=c=>Math.hypot(P.x-c.x,P.z-c.z)
 function nearest(){return left().sort((a,b)=>dist(a)-dist(b))[0]}
 function callout(){
  if(!artist.done()||!P.grounded||!muralKit.ready||!free()||asking)return
  return walls.find(c=>(P.z-c.z)*c.sign>0&&dist(c)<4.6)?.cue
 }
 function guide(){
  const next=nearest()
  if(!next)return
  MISSIONS.target=next.stand
  const text=count()+'/5 murals · '+next.street
  if(mHud.querySelector('.t')?.textContent!==text)MH.hud(text)
 }
 missionRegister({id,title:'Paint Brooklyn',start:guide,frame:guide,stop(){MISSIONS.target=null}})
 function begin(){
  if(!MISSIONS.active&&artist.done()&&count()<5)missionStart(id)
 }
 function store(c,list){
  const json=JSON.stringify({...snapshot(),[c.street]:list})
  if(native)window.webkit.messageHandlers.studio.postMessage({artistWalls:json})
  else{localStorage.setItem(key,json);saved(true)}
 }
 function finish(c){
  if(active()&&count()===5){
   if(artist.testing){missionStop();MH.toast('Five murals! Brooklyn looks good on you.')}
   else missionDone(id,'All five murals painted!')
   if(!artist.testing)mCele.firstElementChild?.remove()
   artist.invite()
  }else MH.toast(c.street+' mural saved · '+count()+'/5')
 }
 function map(){
  if(active()&&!INTERIOR.on)for(const c of left())drawMapMark({x:c.x,z:c.z,icon:'paintWall'})
 }
 return {id,active,count,nearest,callout,begin,store,finish,mount,restore,snapshot,map}
})()
