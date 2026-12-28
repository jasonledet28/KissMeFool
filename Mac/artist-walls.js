// Inside the beach studio. Each approved facade has its own editable sticker list.
const city=(()=>{
 const id='art.fiveWalls',key='scribble.artistWalls.v1'
 const active=()=>MISSIONS.active?.id===id
 // One translucent roller mask lets the original facade color and texture
 // show through. Broken edges and lap marks stay fixed between visits.
 function roller(){
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=720
  const g=canvas.getContext('2d')
  let seed=1973
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  g.fillStyle='#fff9e9'
  for(let i=0;i<10;i++){
   const x=14+i*99,y=11+random()*19,end=691+random()*18
   g.globalAlpha=.115+random()*.028
   g.save();g.translate(x,y);g.transform(1,(random()-.5)*.045,(random()-.5)*.011,1,0,0)
   g.fillRect(0,0,104,end-y)
   for(let j=0;j<104;j++){
    g.globalAlpha=.04+random()*.09
    g.fillRect(j,0,1,-random()*7);g.fillRect(j,end-y,1,random()*7)
    g.globalAlpha=random()*.018;g.fillRect(j,0,1,end-y)
   }
   for(let j=0;j<650;j++){
    g.globalAlpha=random()*.075
    g.fillRect(random()*110-3,random()*(end-y+10)-5,1+random()*2,1+random()*3)
   }
   g.restore()
  }
  return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(canvas),transparent:true,depthWrite:false})
 }
 const primer=roller(),plane=new THREE.PlaneGeometry(1,1)
 const walls=[]
 let paintings={}
 function rebuild(sites){
  for(const c of walls){
   scene.remove(c.base,c.cue.obj)
   if(c.mesh){scene.remove(c.mesh);c.mesh.geometry.dispose();c.mesh.material.dispose()}
  }
  walls.length=0
  for(const b of sites)for(const sign of [-1,1]){
   const axis=!!b.nz,cosa=Math.cos(b.angle),sina=Math.sin(b.angle)
   const nx=sign*(axis?cosa:sina),nz=sign*(axis?-sina:cosa)
   const x=b.x+nx*b.front/2,z=b.z+nz*b.front/2
   const along=axis?z:x,face=axis?x:z
   const w=Math.min(b.depth*.80,(b.height-.7)/.7),h=w*.7
   if(w<1.3||b.lot===lot&&sign===-1)continue
   const overlaps=(a,s,c,t,width)=>a===+axis&&s===sign&&Math.abs(face-c)<.17&&Math.abs(along-t)<(w+width)/2
   if(GRAFFITI_TOWN.paintings.some(p=>overlaps(...p))||
      GRAFFITI_TOWN.quads.some(([,a,s,c,t,,width])=>overlaps(a,s,c,t,width)))continue
   // Reject party walls, including a side partly buried in the next building.
   if(sites.some(other=>other!==b&&Math.abs(x+nx*.32-other.x)<other.w/2+(axis?0:w*.5)&&
      Math.abs(z+nz*.32-other.z)<other.d/2+(axis?w*.5:0)))continue
   const stand=[0,-.22,.22,-.36,.36].map(t=>[x+nx*1.1+nz*w*t,z+nz*1.1-nx*w*t])
    .find(([u,v])=>!blocked(u,v,.29))
   if(!stand)continue
   const y=Math.max(b.bottom+.26,(b.height-h)*.5+b.bottom,H(x,z)+.32,H(x+nz*w/2,z-nx*w/2)+.22,H(x-nz*w/2,z+nx*w/2)+.22)
   if(y+h>b.bottom+b.height-.08)continue
   const point=(u,v)=>[x+nx*.046+nz*(u-.5)*w,y+(1-v)*h,z+nz*.046-nx*(u-.5)*w]
   const base=new THREE.Mesh(plane,primer)
   base.name='Rolled mural ground';base.userData.seeFlat=true
   base.position.set(x+nx*.021,y+h/2,z+nz*.021)
   base.rotation.y=Math.atan2(nx,nz);base.scale.set(w*1.05,h*1.085,1)
   const anchor=new THREE.Object3D()
   anchor.position.set(x+nx*.12,surfaceY(...stand),z+nz*.12)
   scene.add(anchor,base)
   const legacy=artistFacades.find(f=>f.lot===b.lot&&sign===f.sign&&!axis)
   const slot=legacy?.street??b.key+':'+sign
   const i=SZ.reduce((i,s,j)=>Math.abs(z-s)<Math.abs(z-SZ[i])?j:i,0)
   const street=legacy?.street??STREETS[i]+(i===1?' Pl':' St')
   const wall={slot,street,x,z,nx,nz,w,h,base,point,stand,art:[],mesh:null,color:b.color}
   wall.cue={obj:anchor,key:'artistWall',off:1.45,onSelect(){
    if(callout()!==wall.cue)return
    if(!active()&&count()<5)missionStart(id)
    open(wall)
   }}
   walls.push(wall)
   mount(wall,paintings[slot]||[])
  }
  update()
 }
 function update(){
  for(const c of walls){
   c.base.visible=!window.labEditing&&(artist.done()||c.art.length>0)
   if(c.mesh)c.mesh.visible=!window.labEditing
  }
 }
 function mount(c,list){
  if(c.mesh){
   scene.remove(c.mesh);c.mesh.geometry.dispose();c.mesh.material.dispose();c.mesh=null
  }
  c.art=list
  if(list.length)paintings[c.slot]=list
  else delete paintings[c.slot]
  if(!list.length)return
  c.mesh=muralKit.make(list,c.w,c.h,c.point)
  c.mesh.name='Player mural · '+c.street
  c.mesh.userData.seeFlat=true;c.mesh.material.opacity=.96
  scene.add(c.mesh)
 }
 const snapshot=()=>({...paintings})
 function restore(saved){
  paintings={}
  for(const [slot,a] of Object.entries(saved||{}))
   if(Array.isArray(a)&&a.length&&a.length<=80&&a.every(validPiece))paintings[slot]=a
  for(const c of walls)mount(c,paintings[c.slot]||[])
 }
 try{restore(JSON.parse((native?window.savedArtistWalls:localStorage.getItem(key))||'{}'))}catch{}
 const left=()=>walls.filter(c=>!c.art.length)
 const count=()=>Math.min(5,Object.keys(paintings).length)
 const dist=c=>Math.hypot(P.x-c.x,P.z-c.z)
 function nearest(){return left().sort((a,b)=>dist(a)-dist(b))[0]}
 function callout(){
  if(!artist.done()||!P.grounded||!muralKit.ready||!free()||asking)return
  return walls.filter(c=>(P.x-c.x)*c.nx+(P.z-c.z)*c.nz>0&&dist(c)<4.6).sort((a,b)=>dist(a)-dist(b))[0]?.cue
 }
 function guide(){
  const next=nearest()
  if(!next)return
  MISSIONS.target=next.stand
  const text=count()+'/5 murals · '+next.street
  if(mHud.querySelector('.t')?.textContent!==text)MH.hud(text)
 }
 missionRegister({id,title:'Paint Brooklyn',available:()=>artist.done()&&count()<5,watchSteps(add){
  add(this.title,'Paint a mural · '+count()+'/5',['Clean 20 tags'],'Paint walls\n'+count()+'/5')
 },start:guide,frame:guide,stop(){MISSIONS.target=null}})
 function begin(){
  if(!MISSIONS.active&&artist.done()&&count()<5)missionStart(id)
 }
 function store(c,list){
  const json=JSON.stringify({...snapshot(),[c.slot]:list})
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
  if(active()&&!INTERIOR.on)for(const c of left().sort((a,b)=>dist(a)-dist(b)).slice(0,5-count()))drawMapMark({x:c.x,z:c.z,icon:'paintWall'})
 }
 return {rebuild,update,id,active,count,nearest,callout,begin,store,finish,mount,restore,snapshot,map}
})()
