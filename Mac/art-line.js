// The F serves Museum Square between normal stops. Keep the original
// street exit throughout the trip, including the return to Carroll St.
globalThis.ART_LINE=(()=>{
 const I=INTERIOR,ink='#302722',paper='#fff3d8',teal='#285555',gold='#ffca47',red='#d95b43'
 const plaza='museumPlaza',hall='museumHall',pi=Math.PI
 const here=key=>I.on&&I.roomKey===key
 const local=()=>[P.x-I.O.x,P.z-I.O.z]
 const hasPass=()=>globalThis.beachStudio?.museumTicket?.()
 const available=()=>here('subway')
 const ticketArt='<svg viewBox="0 0 100 86" aria-hidden="true" stroke="#302722" stroke-width="4" stroke-linejoin="round"><g transform="rotate(-12 50 43)"><path fill="#ffca47" d="M6 18h88v18a7 7 0 0 0 0 14v18H6V50a7 7 0 0 0 0-14Z"/><path d="M72 19v48" stroke-dasharray="5 4"/><circle cx="38" cy="43" r="19" fill="#e66b4c"/><path d="M33 54V33h14M33 43h10" fill="none" stroke="#fff4da" stroke-width="6"/></g></svg>'
 function ticketItem(){
  if(!hasPass())return
  return [ticketArt,'Museum ticket',()=>{
   if(invBigEl.open)toggleInv()
   if(here('subway'))MH.toast('Board the F by the Museum Square sign.')
   else if(here(hall)||here(plaza))MH.toast('Follow the subway sign back to Brooklyn.')
   else if(I.on)MH.toast('Step outside, then tap your ticket for directions.')
   else if(!MISSIONS.active)missionStart('art.museum')
   else MH.toast('Finish your activity first. The F train stops at Museum Square.')
  }]
 }
 missionRegister({id:'art.museum',group:'Art',title:'Museum Square',desc:'Use your ticket on the F train.',
  available:()=>hasPass()&&!I.on&&!P2.running&&!MISSIONS.active,
  start(){const e=globalThis.SUBWAY_ENTRANCE
   if(!e){missionStop();return}
   MISSIONS.target=[e.x,e.z];MH.hud('Take the stairs down to the F train.')
  },
  frame(){if(here('subway'))missionStop()},
  stop(){MISSIONS.target=null}
 })
 function move(key,x,z,yaw,pitch){
  if(I.busy)return
  globalThis.lacesPlaytest?.transition?.('transfer',key)
  iris(()=>{
   const next=roomGet(key)
   I.room.group.visible=false;I.roomKey=key;I.room=next;next.group.visible=true
   inp.F=inp.L=inp.R=inp.B=inp.J=false;lookYaw=tiltKey=0;lookPitch=pitch
   Object.assign(P,{x:I.O.x+x,z:I.O.z+z,y:I.O.y+BALL_R,vy:0,yaw,jumping:false,grounded:true})
   globalThis.gameSound?.hit('door')
  })
 }
 function visit(key){move(key,...ROOM_DEFS[key].spawn,key===plaza?.32:.23)}
 function returnTrip(){
  if(here(hall)){move(plaza,0,-4.65,pi,.24);return true}
  if(here(plaza)){move('subway',-3.45,-1.25,-pi/2,.19);return true}
  return false
 }
 function cue(){
  if(I.busy||!P.grounded)return
  const [x,z]=local()
  if(available()&&(BLOCK_STORY.exploreTrain||BLOCK_STORY.trainCalled&&I.room.boardable||I.room.trainT>=4&&I.room.trainT<=9)&&Math.hypot(x+3.45,z+3)<2.65)
   return {key:'museumTrain',obj:I.room.museumSign,off:-.82,onSelect(){if(cue()?.key==='museumTrain')visit(plaza)}}
 }
 const label=(g,text,x,y,size,color,width)=>{
  g.font='900 '+size+'px Nunito,system-ui';g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.fillText(text,x,y,width)
 }
 function sign(api,title,w,h,pos,angle=0,base=teal){
  return api.plane(w,h,api.tex(w,h,({g,W,H})=>{
   g.fillStyle=base;g.fillRect(0,0,W,H);g.strokeStyle=ink;g.lineWidth=6;g.strokeRect(0,0,W,H)
   g.fillStyle=paper;g.fillRect(6,6,W-12,3);label(g,title,W/2,H*.56,H*.53,paper,W*.92)
  }),pos,angle)
 }
 MH.onStep(()=>{
  if(here('subway')){
   const r=I.room
   if(!r.museumSign&&available()){
    const api={tex:ROOMKIT.tex,plane(w,h,t,pos){
     const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}))
     m.position.set(...pos);r.group.add(m);return m
    }}
    r.museumSign=sign(api,'F   Museum Square',3.25,.55,[-3.45,2.72,-3.3],0,ink)
    if(!BLOCK_STORY.trainCalled)MH.toast('Museum Square · Board the F when it stops.')
   }
   if(r.museumSign)r.museumSign.visible=available()
  }
  if(here(plaza)&&!I.busy&&P.grounded){
   const [x,z]=local()
   if(z< -6.48&&Math.abs(x)<1.17&&forwardStride>0&&Math.cos(P.yaw)>.5&&I.room.portal.ajar>=.75){
    I.room.portal.entering=true
    visit(hall)
   }
  }
 })
 function pavement({g,W,H,rr}){
  g.fillStyle='#e6d6bc';g.fillRect(0,0,W,H)
  g.strokeStyle='#c7b597';g.lineWidth=2
  for(let y=0;y<H;y+=88){
   g.beginPath();g.moveTo(0,y);g.lineTo(W,y+1)
   for(let x=y%176?71:0;x<W;x+=142){g.moveTo(x,y);g.lineTo(x+1,y+88)}g.stroke()
  }
  g.fillStyle='#ae917455'
  for(let i=0;i<4600;i++)g.fillRect(rr()*W,rr()*H,rr()*4,2)
 }
 function skyline({g,W,H,rr}){
  g.fillStyle='#f7efdd';g.fillRect(0,0,W,H)
  for(let x=0;x<W;x+=185){
   const y=H-350-rr()*135
   g.fillStyle=['#b3806b','#91a594','#80959c'][Math.floor(rr()*3)];g.fillRect(x,y,185,H-y)
   g.fillStyle='#514941';g.fillRect(x,y,185,9);g.fillRect(x+4,y+21,177,4)
   for(let j=0;j<3;j++)for(let i=0;i<2;i++){
    const u=x+33+i*80,v=y+47+106*j
    g.fillStyle='#645548';g.fillRect(u,v,45,76);g.fillStyle=rr()<.4?'#f6c473':'#c6ddd3';g.fillRect(u+4,v+5,37,64)
    g.fillStyle='#645548';g.fillRect(u,v+31,44,4);g.fillStyle=paper;g.fillRect(u-4,v+73,53,6)
   }
  }
  for(let x=0;x<W;x+=65){
   g.fillStyle=rr()>.5?'#9ea755':'#728960';g.beginPath();g.arc(x,H-38,72+rr()*54,0,7);g.fill()
  }
 }
 function facade({g,W,H,box,ink:line,disc,X,Y}){
  g.fillStyle='#d9b387';g.fillRect(0,0,W,H)
  for(let i=0;i<16;i++){g.fillStyle='#be976f';g.fillRect(0,i*44,W,2)}
  box(0,0,16,.41,'#b99268',3)
  for(const u of [2.05,4.62,11.38,13.95]){
   disc(u,3.25,.83,teal,6);box(u-.83,.88,u+.83,3.25,teal)
   disc(u,3.25,.67,'#91b8b3',3);box(u-.67,1.04,u+.67,3.25,'#91b8b3')
   line([[u,1],[u,3.92]],5);line([[u-.7,2.1],[u+.7,2.1]],5)
   box(u-1,.78,u+1,.95,paper,4)
  }
  box(0,4.49,16,5.95,'#f1d5a9',5);box(0,6,16,6.21,teal)
  label(g,'MUSEUM  OF  ART',X(8),Y(5.21),82,ink,X(8.6))
 }
 function doors({g,W,H,box,disc,ink:line}){
  box(0,0,2.4,3.1,teal,7)
  for(const u of [.65,1.75]){
   box(u-.46,.3,u+.46,2.2,'#88b1ae');line([[u-.3,1.75],[u-.08,2.03]],4)
   disc(u<1?.99:1.41,1,.066,gold,3)
  }
  label(g,'OPEN',W/2,H*.14,39,paper,W*.82)
 }
 function buildPlaza(R,api){
  const {plane,tex,group}=api
  plane(16,14,tex(16,14,pavement),[0,0,0],0,-pi/2)
  plane(16,6.3,tex(16,6.3,facade),[0,3.15,-7])
  R.entry=plane(2.4,3.1,tex(2.4,3.1,doors),[0,1.55,-6.96])
  const row=tex(16,6,skyline)
  for(const s of [-1,1])plane(16,6,row,[s*8,3,0],-s*pi/2)
  plane(16,6,row,[0,3,7],pi)
  R.doorMesh=sign(api,'F   Subway to Brooklyn',4,.64,[0,2.65,6.93],pi,ink)
  plane(2.65,2.39,tex(2.65,2.39,({box,ink})=>{
   box(0,0,2.65,2.39,'#384746');for(let j=0;j<6;j++)ink([[0,j*.19],[2.65,j*.19]],7)
  }),[0,1.195,6.94],pi)
  roomArt.part(group,'Portico',0,0,-6.79,(box,disk)=>{
   for(const x of [-7.38,-4.64,-1.98,1.98,4.64,7.38]){
    box(x,2.27,0,.42,4.48,.44,'#f9e4bb')
    for(const y of [.28,4.26])box(x,y,0,.67,.31,.59,paper)
    R.blocks.push([x-.5,-7,x+.5,-6.23])
   }
   box(0,4.46,0,16,.18,.64,'#ae805e');box(0,4.59,0,16,.15,.75,paper)
  })
  for(const s of [-1,1]){
   const banner=tex(1.48,2.84,({g,W,H})=>{
    g.fillStyle=s<0?red:teal;g.fillRect(0,0,W,H)
    label(g,s<0?'ART':'NOW',W/2,54,48,paper,W*.85)
    g.translate(W/2,H*.62);g.rotate(s*.2);g.fillStyle=gold;g.lineWidth=7;g.strokeStyle=ink
    g.beginPath();g.arc(0,0,60,0,7);g.fill();g.stroke()
    g.fillStyle=ink;for(const x of [-20,20]){g.beginPath();g.ellipse(x,-12,6,11,0,0,7);g.fill()}
    g.beginPath();g.arc(0,3,30,.26,pi-.26);g.stroke()
   })
   plane(1.48,2.84,banner,[s*3.18,2.95,-6.32])
   roomArt.part(group,'Square bench',s*5.5,0,2.1,(b)=>{
    for(const x of [-1,1])b(x,.28,0,.1,.55,.6,teal)
    for(const z of [-.2,0,.2])b(0,.55,z,2.56,.09,.17,'#ce8351')
    for(const x of [-1,1])b(x,.8,-.25,.09,.61,.09,teal)
    for(const y of [.82,1.04])b(0,y,-.2,2.56,.18,.09,'#ce8351')
   })
   R.blocks.push([s*5.5-1.52,1.52,s*5.5+1.52,2.67])
   roomArt.part(group,'Subway globes',s*1.55,0,6.65,(b,d)=>{
    b(0,1.26,0,.16,2.52,.16,teal);d(0,2.53,0,.22,.26,'#5ca888')
   })
  }
 }
 function buildHall(R,api){
  const {plane,tex,group}=api
  plane(14,12,tex(14,12,o=>roomArt.wood(o,'#ce976e',true)),[0,0,0],0,-pi/2)
  plane(14,12,tex(14,12,({box})=>{
   box(0,0,14,12,paper);for(const x of [2,6,10])box(x,1,x+2,11,'#d0e4dc')
  }),[0,4,0],0,pi/2)
  let n=0
  for(const [a,x,z,w,slots] of [[0,0,-6,14,4],[pi/2,-7,0,12,3],[-pi/2,7,0,12,3],[pi,0,6,14,0]]){
   plane(w,4,tex(w,4,({box})=>{
    box(0,0,w,4,slots===4?'#86aaa4':'#f3e4c9');box(0,0,w,.2,teal);box(0,3.76,w,4,teal)
   }),[x,2,z],a)
   for(let i=0;i<slots;i++,n++){
    const u=w*((i+.5)/slots-.5)
    const at=(y,d)=>[x+u*Math.cos(a)+d*Math.sin(a),y,z-u*Math.sin(a)+d*Math.cos(a)]
    const image=document.createElement('canvas');image.width=960;image.height=600
    const ctx=image.getContext('2d')
    if(!globalThis.renderMuseumWork?.(ctx,n)){
     ctx.fillStyle=paper;ctx.fillRect(0,0,960,600)
     for(let j=0;j<5;j++){
      ctx.fillStyle=[teal,gold,red,ink,'#86aaa4'][(n+j)%5];ctx.beginPath()
      ctx.arc(170+j*156,310+110*Math.sin(n+j),140-j*12,0,7);ctx.fill()
     }
    }
    const art=new THREE.CanvasTexture(image);art.anisotropy=4;ROOMKIT.painted.add(art)
    plane(2.64,1.79,tex(2.64,1.79,({box})=>{
     box(0,0,2.64,1.79,'#8d5435',7);box(.06,.06,2.58,1.73,paper,4)
    }),at(1.88,.032),a)
    plane(2.32,1.45,art,at(1.88,.043),a)
    sign(api,'No. '+(n+1),.61,.22,at(.76,.04),a,ink)
   }
  }
  sign(api,'BROOKLYN   /   TEN WORKS',5,.48,[0,3.3,-5.96])
  R.doorMesh=plane(2.4,3.1,tex(2.4,3.1,({box,disc})=>{
   box(0,0,2.4,3.1,teal)
   for(const x of [.12,1.26])box(x,.24,x+1,2.33,'#94b7b2')
   for(const x of [1.04,1.36])disc(x,1,.06,gold)
  }),[0,1.55,5.94],pi)
  sign(api,'Museum Square',2.32,.42,[0,2.76,5.91],pi)
  // A bent gold loop balanced on the red wedge above the plinth.
  roomArt.part(group,'Loop, in three pieces',-3,0,2,(b,d,add)=>{
   b(0,.36,0,1.42,.72,1.42,'#fff0cf');b(0,.73,0,1.5,.08,1.5,ink)
   b(0,1.02,0,.9,.44,.72,red,.1)
   add(new THREE.TorusGeometry(.63,.16,8,28).rotateY(-.38).translate(0,1.91,0),gold)
   b(0,1.98,0,.19,2.32,.2,teal,-.95)
  })
  R.blocks.push([-3.98,1.02,-2.02,2.98])
 }
 ROOM_DEFS[plaza]={w:16,d:14,h:7,door:{side:'+z',c:0,hw:1.31},spawn:[0,4,0],build:buildPlaza}
 ROOM_DEFS[hall]={w:14,d:12,h:4,door:{side:'+z',c:0,hw:1.2},spawn:[0,4.2,0],build:buildHall}
 function map(g,size){
  if(!here(plaza)&&!here(hall))return false
  const inside=here(hall),[x,z]=local()
  g.save();g.scale(size/200,size/200)
  g.fillStyle=paper;g.fillRect(0,0,200,200);g.fillStyle=inside?'#daa77d':'#d2c7ae';g.fillRect(17,28,166,144)
  g.fillStyle=teal;g.fillRect(30,6,140,30);g.fillRect(47,164,106,30)
  label(g,inside?'TEN WORKS':'MUSEUM',100,21,16,paper,132)
  label(g,inside?'SQUARE':'F   SUBWAY',100,179,15,paper,98)
  if(inside){g.fillStyle=red;g.fillRect(54,114,20,20)}
  else for(const s of [-1,1]){g.fillStyle='#976047';g.fillRect(87+s*57,118,26,7)}
  g.translate(100+x*166/I.room.w,100+z*144/I.room.d)
  g.save();g.rotate(-P.yaw);g.fillStyle=ink;g.beginPath();g.moveTo(0,-22);g.lineTo(-10,-8);g.lineTo(10,-8);g.fill();g.restore()
  g.fillStyle=gold;g.strokeStyle=ink;g.lineWidth=2;g.beginPath();g.arc(0,0,12,0,7);g.fill();g.stroke()
  g.fillStyle=ink;for(const u of [-4,4])g.fillRect(u-1,-5,2.5,4)
  g.beginPath();g.arc(0,1,6,.28,pi-.28);g.stroke();g.restore();return true
 }
 return {cue,map,returnTrip,ticketItem}
})()
