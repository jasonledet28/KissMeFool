// Storefront art is 242 units across, with the door centred at x=212 of 256.
const galleries=lots.concat(EDGE_LOTS).filter(l=>l.fc?.shop==='gallery').map(l=>{
 const obj=new THREE.Object3D()
 const door={lot:l,obj,off:1.45,key:'artistGallery',icon:'gallery'}
 function locate(){
  const {nx,nz}=l,unit=(l.fw??(nz?l.w:l.d))/242,depth=(l.dep??(nz?l.d:l.w))/2
  const x=l.x+nx*depth+nz*84*unit,z=l.z+nz*depth-nx*84*unit
  Object.assign(door,{x,z,nx,nz,yaw:Math.atan2(nx,nz),half:25*unit})
  obj.position.set(x+nx*.08,surfaceY(x,z),z+nz*.08)
 }
 ;(l.moveArt??=[]).push(locate)
 locate();scene.add(obj)
 door.onSelect=()=>{if(galleryCue()===door)visitShow(door)}
 return door
})
function galleryCue(){
 if(!P.grounded||asking||!(globalThis.canExploreDoor?.()??free()))return
 return galleries.find(d=>!d.lot.editHidden&&MH.near(d.x,d.z,2.6)&&(P.x-d.x)*d.nx+(P.z-d.z)*d.nz>0)
}
function visitShow(d){
 release()
 const back=CAM_BACK+.4
 enterRoom('gallery',{x:d.x+d.nx*back,z:d.z+d.nz*back,yaw:d.yaw+Math.PI,door:d.lot})
 d.lot.entering=INTERIOR.busy
}
MH.onStep(dt=>{
 const cue=galleryCue()
 for(const d of galleries){
  const {lot,nx,nz}=d,dx=P.x-d.x,dz=P.z-d.z
  const depth=dx*nx+dz*nz,side=Math.abs(dx*nz-dz*nx)
  if(!INTERIOR.busy||INTERIOR.on)lot.entering=false
  if(INTERIOR.cool===lot&&!INTERIOR.busy&&(!inp.F&&!inp.B||depth>3))INTERIOR.cool=null
  const ready=cue===d&&INTERIOR.cool!==lot&&depth<1.6&&side<d.half+.16
  if(streetDoor(lot,ready,dt)&&forwardStride>0&&Math.cos(P.yaw-d.yaw)>.6&&
     depth<=SHOE_CLEARANCE+.22+(globalThis.doorReach?.()||0)&&side<d.half)visitShow(d)
 }
})
function toGallery(){
 if(!free()||!galleries.length){MH.toast('Step outside and finish your activity first.');return}
 const d=galleries.filter(g=>!g.lot.editHidden).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0]
 if(!d)return MH.toast("No gallery on this map.")
 go(d.x+d.nx*1.7,d.z+d.nz*1.7,d.yaw)
}
function testGallery(){
 startTest()
 if(!test)return
 data.phase='done';data.clean=full;data.book=true;data.sketchMask=127;data.paints=true;data.finished=10;data.galleryStage='show'
 test.previewShow=true;test.pages=blankPages()
 const ids=['bird',4,'swash',0,19,'spritzCap','rainbow',5,'suds','flying']
 ids.forEach((id,i)=>{
  const r=tiles[id]
  test.pages[soloSlot+i].push([(i+1)%6,165,398,315,470,547,480,796,387],{decal:[id,480,280,500*Math.min(1,.7*r[2]/r[3]),i%2?6:-6]})
 })
 pages=test.pages;data.show=ids.map((_,i)=>soloSlot+i);toGallery()
}
ROOM_DEFS.gallery={
 w:8,d:9,h:3.65,door:{side:'+z',c:0,hw:.91},spawn:[0,3.1,0],
 build(R,{tex,plane,PX}){
  const {w,d,h}=R
  const floor=tex(w,d,o=>{
   roomArt.wood(o,'#c89467',true)
   const {g,W,H}=o
   for(const inset of [0,18,35]){
    g.strokeStyle='#5a33251c';g.lineWidth=36;g.strokeRect(inset,inset,W-2*inset,H-2*inset)
   }
   o.box(w/2-1,.02,w/2+1,.68,'#427872',3)
   for(let i=0;i<3;i++)o.ink([[w/2-.48+i*.48,.42],[w/2-.33+i*.48,.26],[w/2-.18+i*.48,.42]],3)
  })
  plane(w,d,floor,[0,0,0],0,-Math.PI/2)
  plane(w,d,tex(w,d,({g,W,H})=>{g.fillStyle='#f1e8d6';g.fillRect(0,0,W,H)}),[0,h,0],0,Math.PI/2)
  const frames=[]
  // Every frame faces into the room, including its mat, so the near wall cuts away with the camera.
  function hangWall(span,x,z,yaw,slots,paint,exit=false){
   const wall=tex(span,h,({g,W,H,X,Y,box,ink,disc})=>{
    g.fillStyle=paint;g.fillRect(0,0,W,H)
    box(0,0,span,.16,'#46726a',3);box(0,.16,span,.2,'#f3e4c2',2)
    box(0,h-.13,span,h,'#c89a73',3)
    for(const u of slots){
     const cx=span/2+u
     g.fillStyle='#ffefbc44'
     g.beginPath();g.moveTo(X(cx-.28),Y(2.85));g.lineTo(X(cx+.28),Y(2.85))
     g.lineTo(X(cx+1.18),Y(.9));g.lineTo(X(cx-1.18),Y(.9));g.fill()
     box(cx-.04,2.95,cx+.04,3.25,'#3b3531',2)
     box(cx-.32,2.89,cx+.32,3.01,'#345854',3)
     box(cx-.28,2.85,cx+.28,2.9,'#ffdf81',2)
     g.fillStyle='#3729183b';g.fillRect(X(cx-1.14),Y(2.42),PX*2.4,PX*1.61)
    }
    if(exit){
     const a=span/2
     box(a-1,0,a+1,2.67,'#26504d',4)
     for(const q of [-.91,.03]){
      box(a+q,.09,a+q+.88,2.58,'#4c827a',3)
      box(a+q+.09,.78,a+q+.79,2.47,'#b8dadd',3)
      box(a+q+.09,.19,a+q+.79,.66,'#37625d',2)
      ink([[a+q+.16,1.76],[a+q+.68,2.28]],2)
     }
     for(const sign of [-1,1])disc(a+sign*.14,1.06,.07,'#ffd456',2)
     ink([[a+.18,1.47],[a+.47,1.75],[a+.76,1.47]],2)
     box(a+.1,1.18,a+.84,1.49,'#bd543d',3)
     g.fillStyle='#fff8dd';g.font='900 27px Nunito,sans-serif';g.textAlign='center';g.fillText('EXIT',X(a+.47),Y(1.25))
    }
   })
   const wallMesh=plane(span,h,wall,[x,h/2,z],yaw)
   if(exit)R.doorMesh=wallMesh
   for(const u of slots){
    const art=document.createElement('canvas');art.width=1200;art.height=810
    const map=new THREE.CanvasTexture(art);map.anisotropy=4
    const mesh=plane(2.4,1.62,map,[x+Math.cos(yaw)*u+Math.sin(yaw)*.035,1.68,z-Math.sin(yaw)*u+Math.cos(yaw)*.035],yaw)
    mesh.material.transparent=false
    frames.push({art,map,mesh})
   }
  }
  hangWall(d,-w/2,0,Math.PI/2,[-2.83,0,2.83],'#eadfc8')
  hangWall(w,0,-d/2,0,[-1.59,1.59],'#86aaa1')
  hangWall(d,w/2,0,-Math.PI/2,[-2.83,0,2.83],'#eadfc8')
  hangWall(w,0,d/2,Math.PI,[-2.43,2.43],'#e8cfb1',true)
  openingNight(R,frames,{tex,plane})
  const flat=document.createElement('canvas');flat.width=960;flat.height=600
  // Resident prints fill the room until opening night and share the group show.
  const artists=['Spritz','Stoop Cat','Rabbit','High Five','Robot','Pigeon','Jo','Bloom','Ollie','Gum']
  const prints=['swash',4,'rainbow',0,19,'bird','board','flower','bolt','suds'].map((id,i)=>{
   const r=tiles[id]
   return [[1+i%5,180,380,395,480,597,430,770,370],{decal:[id,480,270,430*Math.min(1,.75*r[2]/r[3]),i%2?6:-6]}]
  })
  R.rehang=()=>{
   const originals=test?test.pages:journal
   frames.forEach(({mesh},n)=>{mesh.visible=n<(data.show?.length||10)})
   const display=data.show||prints.map((_,i)=>-1-i)
   display.forEach((i,n)=>{
    const {art,map,mesh}=frames[n],g=art.getContext('2d')
    g.fillStyle='#2a211d';g.fillRect(0,0,1200,810)
    g.fillStyle='#b87c46';g.fillRect(10,10,1180,790)
    g.fillStyle='#f6ce87';g.fillRect(16,16,1168,9)
    g.fillStyle='#312823';g.fillRect(35,35,1130,740)
    g.fillStyle='#fff7e6';g.fillRect(42,42,1116,726)
    g.fillStyle='#c5b396';g.fillRect(117,78,966,606)
    g.fillStyle='#fff9e9';g.fillRect(120,81,960,600)
    const guest=i<0,solo=i>=soloSlot
    const label=guest?artists[-1-i]:solo?'Your painting '+(i-soloSlot+1):i===groupSlot?'Your painting':'Page '+(i+1)
    renderPage(flat.getContext('2d'),guest?prints[-1-i]:originals[i],i>=groupSlot)
    g.drawImage(flat,120,81)
    g.font='800 42px Nunito,sans-serif';g.textAlign='center';g.fillStyle='#41352c'
    mesh.name='Gallery · '+label;g.fillText(label,600,743)
    if(Object.values(data.sales||{}).includes(n+1)){
     g.fillStyle='#c8342e';g.beginPath();g.arc(1100,724,18,0,Math.PI*2);g.fill()
    }
    map.needsUpdate=true
   })
  }
 }
}
