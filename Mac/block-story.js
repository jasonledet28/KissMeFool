// Save the Block. Only completed beats are durable. A procession is always live.
globalThis.BLOCK_STORY=(()=>{
 const id='chapter.block',N=INTRO.nest.tree,ink='#271f1a',cream='#fff7e4',red='#cf503b',gold='#ffd14f',green='#467969'
 const native=Number.isInteger(window.savedBlock)
 let beat=native?window.savedBlock:MH.load('block.chapter',0)
 // Keep legacy 2 (rejoin) and 3 (complete). 4 + a seven-bit location mask preserves earlier partial finds.
 const BAR=132 // Cheese handed over, procession still pending.
 if(!Number.isInteger(beat)||beat<0||beat>BAR)beat=0
 const collecting=()=>beat>=4&&beat<BAR
 const reunion=()=>beat===2||beat===BAR
 const platform=()=>INTERIOR.on&&INTERIOR.roomKey==='subway'
 const station=globalThis.SUBWAY_ENTRANCE
 const local=(x,z)=>[INTERIOR.O.x+x,INTERIOR.O.z+z]
 const throne=local(0,-1.23),stairs=local(10.3,0),boarding=local(2.5,-2.94)
 const onboard=()=>INTERIOR.on&&INTERIOR.roomKey==='royalCar'
 const trainCalled=()=>busy()&&beat===1&&WEATHER.dirty()&&platform()&&stage==='seek'
 // A parked car is open for sightseeing without calling the story reception.
 const exploreTrain=()=>platform()&&!trainCalled()
 // Swap rooms under the usual iris without replacing the station's street exit.
 function transfer(key,x,z,yaw){
  const I=INTERIOR
  if(I.busy)return
  globalThis.lacesPlaytest?.transition?.('transfer',key)
  iris(()=>{
   I.room.group.visible=false
   I.room=roomGet(key);I.roomKey=key;I.room.group.visible=true
   I.room.beginShow?.()
   brake();lookYaw=tiltKey=0
   lookPitch=key==='royalCar'?.32:0
   Object.assign(P,{x:I.O.x+x,z:I.O.z+z,y:I.O.y+BALL_R,yaw,vy:0,jumping:false,grounded:true})
  })
 }
 function disembark(){
  if(!onboard()||INTERIOR.busy||stage==='subwayTalk')return
  transfer('subway',2.5,-1.42,Math.PI*.72)
 }
 function board(){
  if(!platform()||!INTERIOR.room.boardable||INTERIOR.busy||!P.grounded)return
  INTERIOR.room.closeWelcome()
  transfer('royalCar',...ROOM_DEFS.royalCar.spawn)
 }
 let preview=null,stage='idle',clock=0,joined=false,ownsBird=false,job=null,goal=null
 const busy=()=>MISSIONS.active?.id===id
 const outdoors=()=>!INTERIOR.on&&!INTERIOR.busy&&state==='play'&&!window.labEditing
 const freePlay=()=>INTRO.stage==='done'&&!INTRO.hold&&(P2.stage==='none'||P2.coinsOn&&['roam','hire','hired'].includes(P2.stage))
 const available=()=>outdoors()&&(preview||freePlay())&&!P2.deliveryOn()&&!WARDROBE.ride&&!WARDROBE.sheet
 const clear=(x,z,r=.31)=>{
  for(let i=0;i<9;i++)for(let j=0;j<12;j++){
   const a=j*Math.PI/6,u=x+i*.24*Math.cos(a),v=z+i*.24*Math.sin(a)
   if(!blocked(u,v,r)&&!isRoad(u,v))return [u,v]
  }
  return [x,z]
 }
 const near=(pt,d)=>MH.near(...pt,d)
 const dist=pt=>Math.hypot(P.x-pt[0],P.z-pt[1])
 // Keep the old pigeon wall's sightline. The building extends behind it,
 // with its east entrance and construction gate just off the park path.
 const sx=N.x+2.85,sz=N.z+2.25+2.34-.18,baseY=surfaceY(sx,sz)
 const door=[sx+1.95,sz],dest=[sx+3.72,sz]
 const notice=[sx+1.86,sz+1.585],pigeon=[sx+2.69,sz+.42]
 const shed=new THREE.Group(),boards=new THREE.Group()
 shed.position.set(sx,baseY,sz);shed.rotation.y=Math.PI/2
 scene.add(shed);shed.add(boards);shed.name='Park storehouse'
 const unitBox=new THREE.BoxGeometry()
 function boardPart(parent,color,x,y,z,w,h,d){
  const o=new THREE.Mesh(unitBox,new THREE.MeshBasicMaterial({color}))
  o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 function wall(...args){return boardPart(shed,...args)}
 function fence(...args){return boardPart(boards,...args)}
 // Leave a real opening into the storehouse for the club chapter.
 function masonry(color,y,w,h,d){
  const side=w/2-.62
  for(const s of [-1,1])wall(color,s*(.62+side/2),y,0,side,h,d)
  wall(color,0,y,-.7,1.24,h,d-1.4)
 }
 masonry('#746c60',-.04,4.68,.62,2.98)
 masonry('#594137',1.51,4.68,2.59,2.98)
 masonry('#c27b52',1.51,4.63,2.54,3.01)
 wall('#c27b52',0,2.4,.8,1.25,.76,1.41)
 for(let i=0;i<12;i++){
  const y=.31+i*.205
  if(y>2.08)wall('#a56144',0,y,1.512,4.56,.012,.012)
  else for(const s of [-1,1])wall('#a56144',1.45*s,y,1.512,1.66,.012,.012)
  for(let j=-4;j<=3;j++){
   const x=j*.56+(i%2)*.28
   if(y>2.08||Math.abs(x)>.62)wall('#a56144',x,y+.1,1.512,.012,.2,.012)
  }
 }
 // Brick end walls over the dark structural outline. The north end faces the nest.
 for(const side of [-1,1])wall('#a56347',side*2.34,1.51,0,.025,2.54,2.93)
 for(let i=0;i<12;i++){
  const y=.31+i*.2
  wall('#94543e',2.355,y,0,.008,.012,2.91)
  for(let j=-2;j<=2;j++)wall('#94543e',2.355,y+.1,.54*j+(i%2)*.27,.008,.2,.012)
 }
 const mural=muralKit.make('flock',2.8,2.8*620/960)
 mural.name='Storehouse · Pigeon mural'
 mural.rotation.y=Math.PI/2
 mural.position.set(2.367,1.48,0)
 mural.userData.seeFlat=true
 shed.add(mural)
 INTRO.mural={mesh:mural,z:sz-mural.position.x}
 // Warm reveals, a single sash and stone caps like the row houses across the park.
 const trim='#504136',stone='#f5dfba'
 wall('#37433e',0,2.84,0,4.96,.145,3.33)
 wall('#567169',0,2.845,0,4.98,.095,3.35)
 for(const s of [-1,1])wall('#303e38',s*.64,1.025,1.54,.05,2.08,.09)
 wall('#303e38',0,2.045,1.54,1.32,.055,.09)
 wall('#30262f',0,1.03,.14,1.24,2.06,.04)
 wall('#6a4a38',0,.013,.83,1.24,.044,1.4)
 for(const y of [.79,.9,1.01])wall('#9c493e',0,y,.17,1.22,.07,.03)
 const clubLeaf=new THREE.Group(),clubDoor={leaves:[clubLeaf]}
 clubLeaf.name='The Underground · storehouse door'
 clubLeaf.position.set(-.62,0,1.594);clubLeaf.userData.hinge=1;shed.add(clubLeaf)
 function plank(color,x,y,z,w,h,d){boardPart(clubLeaf,color,x+.62,y,z,w,h,d)}
 plank('#45665f',0,1.026,0,1.24,1.98,.04)
 for(let i=-2;i<=2;i++)plank('#304740',i*.21,1.026,.026,.012,1.97,.018)
 for(const y of [.24,1.72])plank('#749184',0,y,.046,1.19,.116,.035)
 plank('#303e38',.41,.92,.056,.113,.18,.04);plank(gold,.41,.93,.096,.078,.084,.045)
 const bay=1.45
 wall(trim,bay,1.46,1.55,.92,1.24,.095)
 wall('#dfeeec',bay,1.46,1.61,.81,1.14,.04)
 const sky=new THREE.Shape()
 sky.moveTo(-.405,.57);sky.lineTo(-.405,-.08);sky.lineTo(.405,.23);sky.lineTo(.405,.57);sky.closePath()
 const reflection=new THREE.Mesh(new THREE.ShapeGeometry(sky),new THREE.MeshBasicMaterial({color:'#afcccd'}))
 reflection.position.set(bay,1.46,1.635);shed.add(reflection)
 for(const x of [1.16,1.26])wall(cream,x,1.72,1.646,.022,.195,.012).rotation.z=-.71
 wall(trim,bay,1.47,1.65,.84,.049,.03)
 for(const y of [.86,2.07]){
  wall(trim,bay,y,1.62,1.055,.124,.18)
  wall(stone,bay,y,1.64,1.01,.079,.16)
 }
 for(const s of [-1,1]){
  fence('#204839',s*2.48,.84,0,.09,2.17,3.53)
  for(let j=-2;j<=2;j++)fence(j%2?'#33664e':'#39745a',s*2.535,.83,j*.7,.03,2.1,.68)
  fence('#245240',0,.84,-1.75,5,2.17,.1)
  fence(ink,s*1.585,.84,1.75,1.84,2.18,.08)
  for(let i=0;i<3;i++){
   const x=s*(.99+i*.6)
   fence(i===1?'#31664e':'#397558',x,.83,1.799,.585,2.1,.04)
   for(const y of [.17,1.78])fence('#244937',x,y,1.824,.034,.034,.01)
  }
 }
 fence(ink,0,1.96,1.75,5.13,.107,.18)
 fence('#659178',0,1.978,1.85,5.05,.047,.022)
 // The temporary construction gate still opens onto the same doorstep.
 const gateLeaf=new THREE.Group()
 gateLeaf.position.set(-.675,0,1.75);gateLeaf.userData.hinge=1;boards.add(gateLeaf)
 clubDoor.leaves.push(gateLeaf)
 const gatePart=(color,x,y,z,w,h,d)=>boardPart(gateLeaf,color,x+.675,y,z-1.75,w,h,d)
 gatePart(ink,0,.82,1.75,1.35,2.18,.1)
 gatePart('#286148',0,.83,1.81,1.25,2.11,.05)
 for(const y of [.18,1.7])gatePart('#609074',0,y,1.852,1.24,.098,.046)
 for(const y of [.24,1.65])gatePart(ink,-.53,y,1.89,.3,.072,.04)
 gatePart(ink,.49,.93,1.88,.11,.235,.06);gatePart(gold,.49,.92,1.93,.066,.083,.04)
 solids.push({x:sx,z:sz,hx:1.62,hz:2.34})
 // One level stone step. Sink the riser below the low corner of the slope.
 const step=new THREE.Group(),stepTop=.035,stepWidth=1.68,stepFront=2.16
 step.name='Storehouse doorstep'
 shed.add(step)
 const depth=stepFront-1.5,mid=stepFront-depth/2
 boardPart(step,trim,0,stepTop-.16,mid,stepWidth,.32,depth)
 boardPart(step,'#ae9171',0,stepTop-.18,mid+.009,stepWidth-.056,.27,depth)
 boardPart(step,'#e1ca9e',0,stepTop-.017,mid,stepWidth-.05,.035,depth-.045)
 function stepAt(x,z){
  return step.visible&&x>=sx+1.5&&x<=sx+stepFront&&Math.abs(z-sz)<=stepWidth/2?baseY+stepTop:null
 }
 const barrier={x:sx,z:sz,hx:1.84,hz:2.55}
 // Open timber protection for the nest tree, separate from the treehouse.
 // Parent it to the hoarding so previews, restores and the finale agree.
 const treeBarrier={x:N.x,z:N.z,hx:.81,hz:.81}
 function protectNest(){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=512
  const c=canvas.getContext('2d')
  c.lineCap='round'
  // A small atlas of cut pine, weathered boards, posts and end grain.
  const wood=['#d69c71','#bc865e','#98654c','#d5ad75','#80533c']
  for(let i=0;i<wood.length;i++){
   c.save();c.translate(0,100*i)
   c.fillStyle='#513728';c.fillRect(0,0,512,100)
   c.fillStyle=wood[i];c.fillRect(5,9,502,82)
   c.fillStyle='#ffe0a878';c.fillRect(6,10,500,6)
   c.fillStyle='#512f233b';c.fillRect(6,81,500,10)
   c.strokeStyle='#62392087';c.lineWidth=4
   const knot=112+77*i
   for(let j=0;j<3;j++){
    const x=54+147*j,y=24+19*((i+j)%3)
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+42,y-9,x+96,y+1);c.stroke()
   }
   c.beginPath();c.ellipse(knot,52,17,10,-.12,0,Math.PI*2);c.stroke()
   c.fillStyle='#75482c';c.fillRect(knot-6,49,12,6)
   if(i<3)for(const x of [31,481]){
    c.fillStyle='#47382f';c.beginPath();c.arc(x,49,8,0,Math.PI*2);c.fill()
    c.fillStyle='#e3c391';c.fillRect(x-4,44,7,4)
   }
   c.restore()
  }
  const atlas=new THREE.CanvasTexture(canvas)
  atlas.anisotropy=4
  const positions=[],uv=[],indices=[],p=unitBox.attributes.position,t=unitBox.attributes.uv
  // Local +X follows the length of each timber. Pack the guard in one mesh.
  function timber(x,y,z,length,height,depth,yaw,angle,tile){
   const offset=positions.length/3,co=Math.cos(angle),si=Math.sin(angle)
   for(let i=0;i<p.count;i++){
    const a=p.getX(i)*length,b=p.getY(i)*height,d=p.getZ(i)*depth
    const u=a*co-b*si,v=a*si+b*co
    positions.push(x+u*Math.cos(yaw)+d*Math.sin(yaw),y+v,z-u*Math.sin(yaw)+d*Math.cos(yaw))
    const row=i<8?4:tile
    uv.push((2+508*t.getX(i))/512,1-(row*100+2+96*(1-t.getY(i)))/512)
   }
   for(const j of unitBox.index.array)indices.push(offset+j)
  }
  const h=.69,ground=surfaceY(N.x,N.z)
  for(const x of [-h,h])for(const z of [-h,h]){
   const foot=surfaceY(N.x+x,N.z+z)-ground-.12
   timber(x,(1.35+foot)/2,z,1.35-foot,.122,.122,0,Math.PI/2,3)
  }
  for(let side=0;side<4;side++){
   const yaw=side*Math.PI/2,dx=Math.sin(yaw),dz=Math.cos(yaw)
   const rail=(y,angle,tile,r=.774)=>timber(dx*r,y,dz*r,1.56/Math.cos(angle),.155,.058,yaw,angle,tile)
   rail(.27,.013*(side-1),side%3)
   rail(.79,-.012*(side%2),1+side%2)
   rail(1.29,0,side%2?2:0)
   if(side%2===0)rail(.53,side?-.236:.236,side?2:0,.602)
  }
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(indices)
  const guard=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:atlas}))
  guard.name='Pigeon nest · timber guard'
  // The storehouse faces east, while the rails follow the park axes.
  guard.position.set(sz-N.z,ground-baseY,N.x-sx);guard.rotation.y=-Math.PI/2
  boards.add(guard)
 }
 boards.visible=false
 function construction(on){
  if(on===boards.visible)return
  boards.visible=on
  clubLeaf.visible=!on
  if(on){
   if(!boards.getObjectByName('Pigeon nest · timber guard'))protectNest()
   movers.push(barrier,treeBarrier)
  }else for(const item of [barrier,treeBarrier]){
   const i=movers.indexOf(item);if(i>=0)movers.splice(i,1)
  }
 }
 const gate=[CEM_CX-2.8,CEM_Z]
 const kingHome=clear(gate[0],gate[1]-1.15),start=clear(kingHome[0],kingHome[1]-1.45)
 const king={key:'king',name:'Rat King',title:'Mouse march',home:kingHome,start,rig:shoeWearer('Rat King'),yaw:Math.PI,paint:-1}
 const piles=[clear(notice[0]-.5,notice[1]+5)]
 if(station)piles.push(clear(station.x+station.nx*2.6,station.z+station.nz*2.6))

 function save(step){
  beat=step
  if(preview)return
  if(native)window.webkit.messageHandlers.studio.postMessage({blockChapter:step})
  else MH.save('block.chapter',step)
 }
 function jumpTo(pt,yaw){
  Object.assign(P,{x:pt[0],z:pt[1],y:surfaceY(...pt)+BALL_R,yaw,vy:0,jumping:false,grounded:true})
  lookYaw=lookPitch=tiltKey=0
 }
 function brake(){
  shoeStick.release();shoeStick.digital.clear();jumpSources.clear()
  for(const k of Object.keys(inp))inp[k]=false
  dragging=false
 }
 // Mount the inspection notice on the hoarding and the thank-you on the brick.
 function card(pt,w,h,W,H,draw,opts={}){
  const m=MH.card((g,cw,ch)=>{
   g.scale(cw/W,ch/H);g.lineJoin=g.lineCap='round';g.strokeStyle=ink;g.fillStyle=cream
   const path=(d,fill,line=4)=>{
    const p=new Path2D(d)
    if(fill){g.fillStyle=fill;g.fill(p)}
    g.lineWidth=line;if(line)g.stroke(p)
   }
   const label=(s,x,y,size,color=ink)=>{
    g.textAlign='center';g.fillStyle=color;g.font='900 '+size+'px Nunito, sans-serif';g.fillText(s,x,y,W*.86)
   }
   draw(g,path,label)
  },w,h,...pt,{px:240,...opts})
  m.visible=false;m.userData.seeFlat=true
  return m
 }
 // Blue work notice on the left panel, beside the construction gate.
 const sign=card(notice,1.69,1.32,640,500,(g,path,label)=>{
  const blue='#315789',white='#fff9e8',glass='#83b7bd'
  path('M5 6L635 4L637 495L4 496Z',blue,7)
  path('M16 92L625 91M20 360H620',null,3)
  label('WORK IN PROGRESS',320,70,62,white)
  // The permit copy sits beside a three-quarter drawing of the proposed shop.
  g.textAlign='left'
  function line(text,y,size,color=white){
   g.fillStyle=color;g.font='900 '+size+'px Nunito, sans-serif';g.fillText(text,28,y,215)
  }
  line('PROPOSED',134,26,gold)
  line('FRY GUYS',188,52)
  line('Restaurant',226,33)
  g.fillStyle=white;g.fillRect(29,246,202,3)
  line('BROOKLYN, NY',286,26)
  line('Site No.  07',326,23)
  g.save();g.translate(254,106)
  path('M0 0H364V240H0Z','#d3e4df',3)
  path('M2 202L161 182L362 204V238H2Z','#eee0c3',0)
  path('M23 216L245 192L352 206L284 229Z','#bba98c',0)
  path('M36 92L262 74V218L36 204Z',white,5)
  path('M262 74L329 100V201L262 218Z','#d08b5f',5)
  path('M268 127L322 140V180L268 188Z',glass,4)
  path('M29 71L262 54L335 86V113L262 92L29 104Z',red,5)
  path('M262 56V93L335 113V86Z','#923c30',4)
  // Oversize rooftop fries.
  path('M166 44L154 14L166 10L176 31L178 6L191 7L192 30L203 10L215 16L203 46Z',gold,4)
  path('M155 32Q186 44 214 31L205 59L164 62Z',red,4)
  path('M52 135L173 132V186L52 181ZM192 129L244 127V215L192 212Z',glass,5)
  path('M111 134V183M219 130V214M194 155H242M270 160H320',null,3)
  path('M64 158L76 145M69 171L93 145M130 158L143 144M284 150L292 141',null,4)
  g.save();g.translate(146,93);g.rotate(-.067);label('FRY GUYS',0,0,32,white);g.restore()
  for(let i=0;i<10;i++){
   const x=33+22.5*i,y=105-i*1.15
   path('M'+x+' '+y+'l22.5 -1.15 0 21q-11 13-22.5 1Z',i%2?white:red,2.5)
  }
  path('M35 190L178 197V212L35 204ZM252 199L263 200V218L252 217Z',red,3)
  g.restore()
  path('M21 376L619 374L620 475L20 477Z',gold,4)
  label('PENDING INSPECTION',320,445,54)
  for(const x of [16,624])for(const y of [17,484]){
   g.fillStyle='#ced2c9';g.beginPath();g.arc(x,y,5,0,Math.PI*2);g.fill()
  }
 },{billboard:false,y:baseY+.43,px:480})
 sign.rotation.y=Math.PI/2
 sign.name='Fry Guys · Work in progress'
 const victory=card([sx+1.57,sz+1.49],1.46,1.03,292,206,(g,path,label)=>{
  path('M5 6L287 4L289 200L4 202Z',cream,7)
  path('M7 7H285V62H7Z',green,3)
  label('STILL HERE!',146,48,41,cream)
  label('TREE SAVED',146,103,38)
  label('THANK YOU!',146,167,35,green)
 },{billboard:false,y:baseY+.61,px:380})
 victory.rotation.y=Math.PI/2
 const dirt=piles.map(([x,z])=>WEATHER.pile(x,z,.48))
 // Stable bit order, independent of the player's route.
 const dive=dumpsterDive(),required=5
 // Keep each pickup round a corner. A shop's service door faces east.
 const sites=[
  ['the pizza place',1,2.3,'PIZZA','Moldy mozzarella','pizza'],
  ['the bodega',2,5.1,'BODEGA','Funky cheddar','can'],
  ['the deli',3,-5.1,'DELI','Smelly Swiss','bagel'],
  ['Balcony Books',0,2.3,'BOOKS','Fuzzy string cheese','bag'],
  ['the record store',1,-2.3,'RECORDS','Ripe nacho cheese','cup'],
  ['the gallery',3,2.3,'GALLERY','Briny feta','paper'],
  ['the barbershop',0,-2.3,'BARBER','Sweaty Gouda','bag']
 ].map(([name,lane,offset,tag,flavor,scrap],index)=>{
  const {z}=serviceLanes[lane],pt=[shopRear+.82,z+offset]
  const entry=[AVE[0]+SW_OFF_A,z],turn=[shopRear+2.65,z]
  const site={index,pt,entry,turn,name,tag,flavor,scrap,yaw:Math.PI/2,bit:1<<index}
  const m=site.m=dive.build(site)
  m.rotation.y=site.yaw
  m.position.set(pt[0],surfaceY(...pt),pt[1])
  m.visible=false;scene.add(m)
  // Keep contact hatching on the sloped paving, outside the inspection clone.
  const geo=new THREE.PlaneGeometry(2.25,1.44,8,4).rotateX(-Math.PI/2)

  const shade=site.shade=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:shoeTex('shadow'),transparent:true,depthWrite:false,opacity:.68}))
  globalThis.worldShadows?.bind(shade.material,'contact')
  m.userData.fitGrade(...pt,site.yaw,1);shade.visible=false;scene.add(shade)
  site.home=pt.slice()
  site.collider={x:pt[0],z:pt[1],hx:.56,hz:.98}
  site.cue={key:'dumpster',obj:m,off:1.85,onSelect:()=>search(site)}
  return site
 })
 function showBin(c,show){
  if(c.m.visible===show)return
  c.shade.visible=c.m.visible=show
  if(show)movers.push(c.collider)
  else {const i=movers.indexOf(c.collider);if(i>=0)movers.splice(i,1)}
 }
 const remaining=()=>sites.filter(c=>!((beat-4)&c.bit))
 const closest=()=>remaining().reduce((a,b)=>dist(a.pt)<dist(b.pt)?a:b)
 function search(site){
  if(callout()!==site.cue)return
  stage='search';brake();missionHud(null)
  const count=sites.length-remaining().length
  dive.open(site,count,take=>{
   if(stage!=='search')return
   dive.close();brake()
   if(take){
    const full=count+1>=required
    save(full?2:4+((beat-4)|site.bit));showBin(site,false);squeak()
    MH.toast(site.flavor+'!  ·  '+(full?'5 of 5! Meet the King at Green-Wood.':(count+1)+' of 5'))
   }
   seek()
  })
 }
 const ring=MH.decal((g,W,H)=>{
  g.scale(W/180,H/180);g.fillStyle='#79ffd469';g.strokeStyle='#65ffa8';g.lineWidth=10
  g.beginPath();g.ellipse(90,90,79,76,0,0,7);g.fill();g.stroke()
  g.strokeStyle='#e7ffd1';g.lineWidth=3;g.stroke()
 },1.65,1.65,...dest,0,{lift:.12})
 ring.visible=false
 const pigeonCue={obj:INTRO.B.m,key:'notice',off:.85,onSelect:plan}
 const signCue={obj:sign,key:'notice',off:1.45,onSelect:plan}
 const ratCue={obj:king.rig.body,key:'king',off:1.61,onSelect:audience}
 function callout(){
  if(venue.active()||beat===3&&!preview)return venue.callout()
  if(stage==='gather'&&!job.open&&!slide.open){
   const c=nextCover()
   return canLift(c)?c.cue:null
  }
  if(onboard()&&!INTERIOR.busy&&busy()&&stage==='seek'&&beat===1&&WEATHER.dirty()&&P.grounded&&near(throne,3.15)&&king.rig.body.visible&&talk===null&&!P2.running&&INTRO.ui.box.style.display!=='block')return ratCue
  if(!available()||!P.grounded||talk!==null||INTRO.ui.box.style.display==='block'||P2.running||BLOOM.active()||LEND.active()||MISSIONS.active&&!busy())return null
  if(stage==='seek'&&collecting()){
   const c=closest()
   if(c.m.visible&&(c.relocated||P.x>shopRear+.5)&&near(c.pt,2.27+c.collider.hz))return c.cue
  }
  if(stage==='idle'&&!beat&&!boards.visible&&ownsBird&&near(pigeon,3.45))return pigeonCue
  if(stage==='idle'&&beat!==3&&near(notice,3.45)&&sign.visible)return signCue
  if(stage==='seek'&&reunion()&&near(kingHome,3.15)&&king.rig.body.visible)return ratCue
  return null
 }
 // Local listeners only. Never borrow the roaming birds' animation textures.
 let listeners=null,briefing=0
 function noticeBirds(show){
  if(!show){if(listeners)listeners.visible=false;return}
  if(!listeners){
   listeners=new THREE.Group()
   listeners.name='Fry Guys · Bird meeting'
   scene.add(listeners)
   for(const [k,dx,dz] of [[2,.16,1.01],[6,-.13,.53],[18,.02,-.57],[4,.31,-1.06]]){
    const cv=document.createElement('canvas');cv.width=cv.height=256
    const tex=new THREE.CanvasTexture(cv)
    tex.generateMipmaps=false;tex.minFilter=THREE.LinearFilter
    const m=new THREE.Mesh(skGeo.bird,skMat(tex))
    m.position.set(pigeon[0]+dx,surfaceY(pigeon[0]+dx,pigeon[1]+dz),pigeon[1]+dz)
    m.scale.setScalar(BIRD_RIGS[k].H*(window.labRig.birdScale||.85))
    m.userData={k,dx,dz};listeners.add(m)
   }
  }
  listeners.visible=true
  for(const m of listeners.children){
   const {k,dx,dz}=m.userData,t=clock+k*.77
   faceCamera(m)
   const frame=Math.floor(t*15)
   if(m.userData.drawn===frame)continue
   m.userData.drawn=frame
   // Listen to Pigeon, occasionally glancing round at the player.
   const glance=t%(4+k*.07)<.95
   const x=glance?P.x-m.position.x:-dx,z=glance?P.z-m.position.z:-dz
   const view=window.labRig.actorView(m.userData,x,z,cam.position.x-m.position.x,cam.position.z-m.position.z)
   const role='b'+k
   globalThis.followCast3?.(m,role,'Idle',t,Math.atan2(x,z),null,globalThis.labCastUnits?.[role]??m.scale.x/185)
   const nod=Math.max(0,Math.sin(t*(1.7+.03*k)))**8
   const tex=m.material.map
   window.labRig.drawBird(tex.image,k,view,{bodyY:1.3*Math.sin(t*3),headY:2*nod,tilt:.08*Math.sin(t*1.7),
    blink:t%3.4<.13,dip:.21*nod,liftL:0,liftR:0,step:0,flight:0,wingL:0,wingR:0})
   tex.needsUpdate=true
  }
 }
 function briefingCamera(dt){
  briefing=clamp(briefing+(stage==='plan'?1:-1)*dt/.48,0,1)
  if(!briefing||INTERIOR.on)return
  const f=briefing*briefing*(3-2*briefing)
  const old=cam.quaternion.clone(),eye=cam.position.clone()
  const distance=Math.max(3.55,2.15/Math.max(.32,cam.aspect*Math.tan(cam.fov*Math.PI/360)))
  cam.position.set(pigeon[0]+distance,baseY+1.5,sz+.73)
  cam.lookAt(pigeon[0],baseY+.37,sz+.73)
  cam.position.lerp(eye,1-f);cam.quaternion.slerp(old,1-f)
 }
 function guide(pt){
  if(!ownsBird){if(INTRO.B.guide)return;ownsBird=true}
  INTRO.B.guide=true;INTRO.B.m.visible=true
  Object.assign(INTRO.bird,{x:pt[0],z:pt[1],y:surfaceY(...pt),tx:null,fly:false})
 }
 function freeBird(){
  if(!ownsBird)return
  INTRO.B.guide=false;INTRO.bird.speaking=false;ownsBird=false
 }
 function squeak(){gameSound.hit('mice')}
 // Day 1 is the first morning. Keep an unanswered call pending across rooms and saves.
 let answered=MH.load('block.call',false),ringing=false,connected=false,ringAge=0,elapsed=0
 const invited=()=>!!(preview||beat||answered)
 const answer=document.createElement('button')
 answer.id='answerPigeon'
 answer.innerHTML='<span>Pigeon</span><b>Answer</b>'
 answer.setAttribute('aria-label','Answer incoming call from Pigeon')
 mapBox.appendChild(answer)
 const phone=document.createElement('dialog')
 phone.id='faceTime'
 phone.setAttribute('aria-label','Close To My Face Time with Pigeon')
 phone.innerHTML='<div class="watch"><div class="screen"><canvas width="640" height="640"></canvas><strong>Close To My Face Time</strong><i>!</i><i>!</i><i>!</i><b>COME NOW!!!</b><button>On my way!</button></div></div>'
 document.body.appendChild(phone)
 const watch=phone.querySelector('.watch'),face=phone.querySelector('canvas')
 const frame=document.getElementById('watchFrame').cloneNode(true)
 frame.removeAttribute('id');watch.prepend(frame)
 const callCanvas=document.createElement('canvas')
 callCanvas.width=callCanvas.height=640
 function panic(){
  const t=elapsed,bob=Math.sin(15*t),flap=Math.sin(23*t),beatTime=t%2.6
  const syllable=beatTime<.39?beatTime:beatTime-.39
  window.labRig.drawBird(callCanvas,0,0,{alert:1,dip:0,bodyY:bob,headY:bob*1.4,tilt:.14*Math.sin(9*t),
   blink:beatTime>1.8&&beatTime<1.91,mouth:(beatTime<.31||beatTime>.39&&beatTime<1.02) ? .88+.12*flap : 0,
   syllable,crownLift:3-3*bob,crownTilt:.13*flap,wingL:.66+.34*flap,wingR:.68+.32*Math.sin(23*t+.5),
   step:0,liftL:0,liftR:0,flight:0})
  const g=face.getContext('2d')
  g.fillStyle='#93c7bd';g.fillRect(0,0,640,640)
  g.drawImage(callCanvas,158,215,324,324,0,0,640,640)
 }
 function quiet(){
  if(!ringing)return
  ringing=false;mapBox.classList.remove('incoming')
  globalThis.gameSound?.stopRing()
  navigator.vibrate?.(0)
 }
 function finishCall(commit){
  quiet();ringAge=0
  if(!connected)return
  connected=false;phone.close();brake()
  if(commit){answered=true;MH.save('block.call',true);MH.toast('Meet Pigeon at the ! by the treehouse.')}
 }
 answer.onclick=e=>{
  e.stopPropagation()
  if(!ringing)return
  quiet();brake();connected=true;elapsed=0
  phone.showModal();panic()
  const a=mapBox.getBoundingClientRect(),b=watch.getBoundingClientRect()
  watch.animate?.([{transform:'translate('+(a.left+a.width/2-b.left-b.width/2)+'px,'+(a.top+a.height/2-b.top-b.height/2)+'px) scale('+a.width/b.width+')'},{transform:'none'}],{duration:380,easing:'cubic-bezier(.18,.8,.26,1)'})
 }
 phone.querySelector('button').onclick=()=>finishCall(true)
 phone.oncancel=e=>{e.preventDefault();finishCall(true)}
 function callFrame(dt){
  if(connected){
   if(!outdoors()||preview||venue.testing){finishCall(false);return}
   elapsed+=dt;panic();return
  }
  if(invited()||venue.testing||!DAY.started||DAY.day<4||DAY.asleep||DAY.WR.on||!available()||
     MISSIONS.active||P2.running||BLOOM.active()||LEND.active()||talk!==null||document.hidden||
     INTRO.ui.box.style.display==='block'||tasksPanel.style.display==='block'||mapBox.classList.contains('big')||invBigEl.open){
   quiet();return
  }
  if(!ringing){
   if(!P.grounded)return
   ringing=true;mapBox.classList.add('incoming')
  }
  // Leave Answer on the watch after three double rings.
  const pulse=Math.floor(ringAge/2.7)
  ringAge+=dt
  if(pulse<3&&(ringAge===0||pulse!==Math.floor(ringAge/2.7))){
   globalThis.gameSound?.ring()
   navigator.vibrate?.([135,95,135])
  }
 }
 function plan(){
  const cue=callout()
  if(cue!==pigeonCue&&cue!==signCue)return
  missionStart(id)
 }
 function startChapter(){
  if(beat){seek();return}
  stage='plan';P2.running=true;brake();missionHud(null);guide(pigeon)
  INTRO.ui.play('blockPlan',()=>{
   save(1);P2.running=false;seek()
  },{},null,missionStop)
 }
 let directions=false,wasReceiving=false
 const receiving=()=>trainCalled()&&!INTERIOR.room.boardable
 function showDirections(on){
  directions=on
  missionHud(on?'Save the Block':null,'',()=>showDirections(false))
 }
 function seek(){
  stage='seek';noticeBirds(false);freeBird()
  showDirections(directions)
  updateSeek()
 }
 function aim(pt,text){
  goal=pt;MISSIONS.target=pt
  if(!directions)return
  const label=mHud.querySelector('.t')
  if(label&&label.textContent!==text)MH.hud(text)
 }
 const parkExit=[PARK_X0+1,GZ1+SW_OFF_S],cemTurn=[gate[0],GZ1+SW_OFF_S]
 function updateSeek(){
  const current=globalThis.SUBWAY_ENTRANCE
  const entrance=current&&[current.x,current.z]
  if(onboard()){
   if(beat===1&&WEATHER.dirty())aim(throne,'Talk to the Rat King')
   else aim(local(0,1.75),'Step back onto the platform')
   return
  }
  if(INTERIOR.on&&!platform()){
   const door=INTERIOR.room?.door
   aim(door?.side==='+x'?local(INTERIOR.room.half.x,door.c):local(door?.c||0,INTERIOR.room.half.z),'Go back outside')
   return
  }
  if(reunion()){
   if(platform())aim(stairs,'Take the stairs up to the street')
   else if(P.x>PARK_X0-1&&P.z<GZ1-2)aim(parkExit,'Head south to Green-Wood Cemetery')
   else if(P.x<AVE[1]-SW_OFF_A-2&&P.z<GZ0+6)aim([AVE[1]-SW_OFF_A,GZ0+SW_OFF_S],'Follow Carroll St east to 8th Ave')
   else if(P.x<gate[0]-4&&P.z<GZ1-1)aim([AVE[1]-SW_OFF_A,GZ1+SW_OFF_S],'Take 8th Ave south to 3rd Street')
   else if(P.x<gate[0]-4)aim(cemTurn,'Follow 3rd Street east to Green-Wood')
   else if(P.x>gate[0]+3&&P.z<CEM_Z-1)aim(cemTurn,'Follow 3rd Street west to Green-Wood')
   else aim(kingHome,'Meet the King at Green-Wood’s left arch')
   return
  }
  if(collecting()){
   const count=sites.length-remaining().length
   if(platform())aim(stairs,'Go upstairs to search Brooklyn’s dumpsters')
   else{
    const c=closest()
    if(entrance&&Math.abs(entrance[1]-GZ0)<5&&dist(entrance)<10)aim([AVE[0]+SW_OFF_A,GZ0+SW_OFF_S],'Head west on Carroll St to 7th Ave')
    else{
     const inLane=Math.abs(P.z-c.entry[1])<1.2&&P.x>c.entry[0]-.8
     const inYard=P.x>=shopRear+1.45&&Math.abs(P.z-c.entry[1])<8
     const target=c.relocated?c.pt:inYard?c.pt:inLane?c.turn:c.entry
     const hint=c.relocated?'Find the dumpster for ':inYard?'Search behind ':inLane?'Through the alley behind ':'7th Ave alley for '
     aim(target,hint+c.name+'  ·  '+count+' of 5')
    }
   }
   return
  }
  if(beat===1&&!WEATHER.dirty()){
   if(platform())aim(stairs,'Upstairs first! The King only sees stinky shoes')
   else aim(piles.reduce((a,b)=>dist(a)<dist(b)?a:b),'Step in dog poop to meet the Rat King')
   return
  }
  if(!platform()){
   aim(entrance,entrance?'Go downstairs at the subway':'No subway entrance on this map')
   return
  }
  if(beat===1){
   const open=INTERIOR.room.boardable
   aim(boarding,open?'Step through the open gold doors':'Royal Express  ·  Wait for your invitation')
   if(open&&near(boarding,.78))board()
   return
  }
 }
 function audience(){
  if(callout()!==ratCue)return
  squeak()
  if(onboard()){
   stage='subwayTalk';P2.running=true;brake();missionHud(null);king.speaking=true
   const finish=accepted=>{
    if(stage!=='subwayTalk')return
    if(accepted)save(4)
    king.speaking=false;P2.running=false;seek()
   }
   INTRO.ui.play('kingSubway',()=>finish(true),{},null,()=>finish(false))
   return
  }
  joined=true;LEND.borrow(king)
 }
 function accept(){
  if(!ownsBar()){save(BAR);MH.toast('Crowbar received!  ·  Inventory → Tools')}
  stage='hop'
 }
 function stop(){
  directions=false
  if(platform())INTERIOR.room.closeWelcome()
  if(joined)LEND.returnGuest()
  king.speaking=false
  dive.close();for(const c of sites)showBin(c,false)
  if(stage==='subwayTalk'||stage==='plan'||stage==='inspection'||stage==='thanks')INTRO.ui.hush()
  if(stage!=='idle')P2.running=false
  noticeBirds(false);freeBird();joined=false;stage='idle';goal=null;MISSIONS.target=null
  king.rig.body.visible=false;ring.visible=false;clearCrowd()
  if(preview){
   const back=preview;preview=null;beat=back.beat;MISSIONS.byId[id].state=back.state
   WEATHER.soil(back.dirty)
   const restore=()=>{
    if(INTERIOR.busy){requestAnimationFrame(restore);return}
    if(INTERIOR.on){leaveRoom();requestAnimationFrame(restore);return}
    jumpTo(back.pt,back.yaw);lookPitch=back.pitch;lookYaw=back.look
    if(back.intro)INTRO.onBegin()
   }
   restore()
  }
 }
 function reset(){finishCall(false);answered=false;MH.save("block.call",false);venue.reset();if(busy())missionStop();else if(preview)stop();save(0)}
 function watchSteps(add){
  const done=[],task=(next,short)=>add('Save the Block',next,done,short)
  if(!beat)return task('Talk to Pigeon','Talk to Pigeon')
  const meet='Meet the Rat King'
  if(beat===1){
   if(!WEATHER.dirty()&&!onboard())return task('Step in dog poop','Get stinky\nshoes')
   done.push('Get stinky shoes')
   if(!platform()&&!onboard())return task('Go to the subway','Go to the\nsubway')
   done.push('Reach the subway')
   if(!onboard())return task('Board the Royal Express','Board the\ntrain')
   return task(meet,'Meet the\nRat King')
  }
  done.push(meet)
  if(collecting()){
   const n=sites.length-remaining().length
   return task('Find the cheese · '+n+'/5','Find cheese\n'+n+'/5')
  }
  if(beat===BAR)done.push('Find the cheese')
  if(stage==='gather')return task('Open the manholes · '+job.count+'/4','Open covers\n'+job.count+'/4')
  if(stage==='march'){done.push('Open the manholes');return task('Lead the mice to the tree','Lead the mice')}
  if(reunion())return task('Meet the King at Green-Wood','Meet the King')
 }
 missionRegister({id,title:'Save the Block',available:invited,start:startChapter,stop,watchSteps})
 const mice=[],trail=[]
 // One release per cover per live procession. The cemetery opens the hunt.
 const covers=[
  ['Green-Wood',[gate[0],CEM_Z+2]],
  ['Beach entrance',clear(AVE[0]-SW_OFF_A,GZ1+SW_OFF_S,.62)],
  ['7th & Carroll',clear(AVE[0]-SW_OFF_A,GZ0+SW_OFF_S,.62)],
  ['North park',clear(PARK_X1-1.1,PARK_Z0+13,.62)]
 ].map(([name,pt])=>{
  const draw=(lid)=>(g,w,h)=>{
   g.scale(w/160,h/160);g.lineJoin=g.lineCap='round'
   function disc(r,color){
    g.beginPath();g.ellipse(80,80,r,r*.99,.03,0,TAU)
    g.fillStyle=color;g.fill();g.lineWidth=4;g.strokeStyle=ink;g.stroke()
   }
   disc(76,'#747872');disc(68,lid?'#445656':ink)
   if(!lid)return
   g.strokeStyle='#97a59a';g.lineWidth=3
   for(let i=0;i<20;i++){
    g.save();g.translate(80,80);g.rotate(i*TAU/20)
    g.beginPath();g.moveTo(-3,50);g.lineTo(3,58);g.stroke();g.restore()
   }
   g.strokeStyle=ink;g.fillStyle=gold;g.lineWidth=4
   const crown=new Path2D('M43 60L65 76L80 48L95 76L117 60L109 99Q80 104 51 99Z')
   g.fill(crown);g.stroke(crown);g.stroke(new Path2D('M53 90Q78 94 107 90'))
  }
  const base=MH.decal(draw(false),1.35,1.35,...pt,0,{lift:.031})
  const lid=MH.decal(draw(true),1.28,1.28,...pt,0,{lift:.04})
  base.visible=lid.visible=false;lid.material.side=THREE.DoubleSide
  lid.renderOrder=0
  return {name,pt,base,lid,used:false}
 })
 const ownsBar=()=>beat===BAR||beat===3
 const barArt=`<svg viewBox="0 0 160 100" fill="none" stroke="#251c19" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M9 89L18 71Q26 57 41 63L51 68L137 14L153 10L143 25L56 81Q48 86 38 78Q30 71 25 82L21 91Z" fill="#95a6ab" stroke-width="4"/>
  <path d="M58 63L119 24L127 37L66 76Z" fill="#ea6346" stroke-width="4"/>
  <path d="M66 62L112 33M15 90L20 81" stroke="#fff4d6" stroke-width="2"/>
  <path d="M77 51L85 64M84 47L92 60" stroke="#ffd444" stroke-width="4"/></svg>`
 function showTools(el){
  const tools=globalThis.beachStudio?.tools()||[]
  if(globalThis.LEND?.teamPass())tools.push(['<svg viewBox="0 0 100 86" stroke="#271f19" stroke-width="4" stroke-linecap="round"><g transform="rotate(-9 50 43)"><rect x="5" y="15" width="90" height="56" rx="8" fill="#ffcc43"/><path d="M7 30H93" stroke-width="10"/><circle cx="29" cy="50" r="13" fill="#ed8657"/><path d="M16 50H42M29 37V63M54 46H81M54 56H70"/></g></svg>','Team subway pass',()=>MH.toast('Team pass · Destination to be announced')])
  if(ownsBar())tools.unshift([barArt,'Crowbar'])
  if(!tools.length){el.innerHTML='<strong>Tools</strong><small>No tools yet</small>';return}
  const row=document.createElement('div')
  row.style.cssText='display:flex;align-items:center;width:88%;height:72%'
  if(tools.length>4)row.style.cssText+=';display:grid;grid-template-columns:repeat('+Math.ceil(tools.length/2)+',minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));height:84%;width:96%'
  for(const [art,name,use] of tools){
   const item=document.createElement(use?'button':'div')
   item.style.cssText='flex:1;min-width:0;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center'
   if(use){
    item.style.cssText+=';background:none;border:0;padding:0;pointer-events:auto;cursor:pointer;position:relative;z-index:1;font:inherit;color:inherit'
    item.className='pocketTool'
    item.onclick=use
   }
   item.innerHTML=art+'<small>'+name+'</small>'
   row.append(item)
  }
  el.append(row)
 }
 const slide=document.createElement('dialog')
 slide.id='coverSlide';slide.setAttribute('aria-label','Open the manhole')
 slide.innerHTML=`<style>
 #coverSlide{background:none;padding:0;border:0;color:#fff8e8;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none}
 #coverSlide::backdrop{background:#241c19dd}
 #coverSlide[open]{display:grid;place-items:center}
 #coverSlide .rail{position:relative;width:min(680px,100vw - 196px,(100dvh - 134px)*2);aspect-ratio:2/1;margin-top:52px}
 #coverSlide h2{position:absolute;bottom:100%;width:100%;margin:0 0 14px;text-align:center;font:900 clamp(17px,4.5vmin,32px)/1.1 Nunito,system-ui}
 #coverSlide canvas,#coverGrip{position:absolute;inset:0;width:50%;height:100%}
 #coverGrip{outline-offset:3px;cursor:grab;touch-action:none;border-radius:50%;z-index:1}
 #coverGrip:active{cursor:grabbing}
 #coverGrip canvas{width:100%}
 #coverGrip svg{position:absolute;width:63%;left:71%;top:9%;pointer-events:auto}
 #coverSlide .eyes{position:absolute;inset:0 50% 0 0;display:grid;place-items:center;color:#fff7de;font:900 7vmin/1 system-ui}
 #coverSlide .arrow{position:absolute;left:59%;top:43%;width:32%;animation:barHint .7s ease-in-out infinite alternate}
 @keyframes barHint{to{transform:translateX(12%)}}
 #coverSlide .close{position:absolute;right:var(--ui-side);bottom:var(--ui-bottom);width:48px;height:48px}
 </style><div class="rail"><h2>Slide the cover to the right</h2><canvas></canvas><span class="eyes" aria-hidden="true">• •</span>
 <svg class="arrow" viewBox="0 0 180 60" fill="none" stroke="#75ffab" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M10 32Q90 28 168 30M141 7L169 30L140 53"/></svg>
 <div id="coverGrip" tabindex="0" role="slider" aria-label="Crowbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><canvas></canvas>${barArt}</div></div><button class="close" aria-label="Leave manhole">${document.getElementById('mapClose').innerHTML}</button>`
 document.body.append(slide)
 const grip=slide.querySelector('#coverGrip')
 for(const [i,canvas] of slide.querySelectorAll('canvas').entries()){
  canvas.width=canvas.height=680
  canvas.getContext('2d').drawImage((i?covers[0].lid:covers[0].base).material.map.image,0,0,680,680)
 }
 let selected=null,drag=null,progress=0
 function moveLid(f){
  progress=clip(f)
  grip.style.transform='translateX('+progress*100+'%)'
  grip.setAttribute('aria-valuenow',Math.round(progress*100))
  slide.querySelector('.arrow').style.opacity=1-progress
  grip.querySelector('svg').style.opacity=1-clip(progress*3)
 }
 function dismiss(){
  selected=drag=null
  if(slide.open){slide.close();brake()}
 }
 function startSlide(c){
  if(!canLift(c)||slide.open)return
  brake();selected=c;moveLid(0);slide.showModal();grip.focus({preventScroll:true})
 }
 function releaseLid(){
  if(progress<.83){moveLid(0);return}
  const c=selected
  dismiss()
  if(!c||!canLift(c))return
  c.used=true;job.open=c;job.liftAt=job.t
  ring.visible=false;goal=MISSIONS.target=c.pt
 }
 slide.querySelector('.close').onclick=dismiss
 slide.oncancel=e=>{e.preventDefault();dismiss()}
 slide.onpointerdown=e=>e.stopPropagation()
 grip.onpointerdown=e=>{
  if(drag||e.button!==0)return
  e.preventDefault()
  if(e.isTrusted)grip.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,start:progress,width:grip.getBoundingClientRect().width}
 }
 grip.onpointermove=e=>{
  if(drag?.id===e.pointerId)moveLid(drag.start+(e.clientX-drag.x)/drag.width)
 }
 grip.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return
  grip.onpointermove(e);drag=null;releaseLid()
 }
 grip.onlostpointercapture=grip.onpointercancel=e=>{
  if(drag?.id===e.pointerId){drag=null;moveLid(0)}
 }
 slide.onkeydown=e=>{
  e.stopPropagation()
  if(e.target!==grip||drag||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();moveLid(progress+(e.key==='ArrowRight'?.2:-.2))
  if(progress>=.99)releaseLid()
 }
 for(const c of covers)c.cue={key:'manhole',obj:c.base,off:.46,onSelect:()=>startSlide(c)}
 const remainingCovers=()=>covers[0].used?covers.filter(c=>!c.used):[covers[0]]
 const nextCover=()=>remainingCovers().reduce((a,b)=>dist(a.pt)<dist(b.pt)?a:b)
 function canLift(c){
  return stage==='gather'&&ownsBar()&&!job.open&&P.grounded&&near(c.pt,2.65)&&remainingCovers().includes(c)
 }
 function resetCover(c){
  c.lid.material.color.set(0xffffff)
  c.used=c.released=false;c.base.visible=c.lid.visible=false
  c.lid.position.copy(c.base.position);c.lid.position.y+=.009;c.lid.rotation.z=0
 }
 function gather(dt,hud,say){
  const c=job.open
  if(c){
   const t=job.t-job.liftAt
   const u=clip((2.1-t)/.46)
   c.lid.position.x=c.pt[0]+1.28*u
   c.lid.position.y=surfaceY(c.lid.position.x,c.pt[1])+.04
   if(t>=.34&&!c.released){
    c.released=true;recruit(c.pt);job.count++;squeak()
    say(['Nine down here! Check the watch.','Eighteen! Room for more.','Twenty-seven! One last cover.','All thirty-six! Let’s roll!'][job.count-1],'joy')
   }
   hud(mice.length+' mice  ·  '+job.count+' of 4 covers',job.count/4)
   if(t>=2.1){
    job.open=null;c.lid.material.color.set(0x958d85)
    if(job.count===4){
     stage='march';job.next=job.t+6;goal=MISSIONS.target=dest
     ring.position.set(dest[0],surfaceY(...dest)+.12,dest[1]);ring.visible=true
    }
   }
  }else{
   const target=nextCover(),pt=target.pt
   for(const h of covers)h.lid.visible=h.base.visible=true
   const atGate=P.z>CEM_Z+1&&P.x>CEM_X0&&P.x<CEM_X1&&job.count>0
   goal=MISSIONS.target=atGate?gate:pt
   ring.visible=true;ring.position.set(pt[0],surfaceY(...pt)+.025,pt[1])
   ring.scale.setScalar(1+.08*Math.sin(clock*5))
   hud(job.count+'/4 covers  ·  '+(atGate?'Exit Green-Wood':target.name)+'  ·  '+mice.length+' mice',job.count/4)
  }
  follow(dt)
 }
 const mix=(a,b,u)=>a+(b-a)*u
 const clip=t=>Math.max(0,Math.min(1,t))
 function recruit(from){
  const s=Math.sin(P.yaw),c=Math.cos(P.yaw)
  const first=mice.length
  while(mice.length<first+9){
   const i=mice.length,ch=33+(i*7)%30,m=charSprite(ch)
   scene.add(m);m.visible=false;m.userData.parade=true
   mice.push({ch,m,from,born:job.t+(i-first)*.105,lag:.95+Math.floor(i/3)*.65+(i%3===1?.21:0),side:(i%3-1)*.53,hx:-s,hz:-c})
  }
 }
 function march(skip=false){
  if(!skip)window.openGreenWood?.()
  stage=skip?'march':'gather'
  goal=MISSIONS.target=skip?dest:covers[0].pt
  P.yaw=skip?0:Math.atan2(P.x-gate[0],P.z-gate[1])
  ring.visible=true
  ring.position.set(goal[0],surfaceY(...goal)+.12,goal[1])
  job={s:0,t:0,count:skip?4:0,jump:false,next:2}
  // Seed a short tail, then record the actual path, including vertical hops in place.
  for(let i=110;i>=0;i--)trail.push({x:P.x+.09*i*Math.sin(P.yaw),z:P.z+.09*i*Math.cos(P.yaw),h:0,s:-.09*i})
  if(skip)for(let i=0;i<4;i++)recruit(null)
 }
 const screenPoint=new THREE.Vector3()
 function walkMouse(p,x,z,h,dt,size=1){
  const m=p.m,v=m.position
  const dx=x-v.x,dz=z-v.z,d=Math.hypot(dx,dz)
  if(d>.001&&d<1){p.hx=dx/d;p.hz=dz/d}
  v.set(x,surfaceY(x,z)+h,z);m.visible=true
  p.spawned=true
  // Cull before requesting the animated SVG. Keep every position live for traffic.
  if(stage==='march'||stage==='gather'){
   screenPoint.copy(v);screenPoint.y+=.32;screenPoint.project(cam)
   if(screenPoint.z>1||screenPoint.z< -1||Math.abs(screenPoint.y)>1.3||Math.abs(screenPoint.x)>1.22){
    m.visible=false;return
   }
  }
  const watching=stage==='inspection'&&job.rush===undefined&&job.gathered
  rigUpdate(p,dt,false,watching?1:p.hx,watching?0:p.hz,!watching&&d>.001)
  m.scale.setScalar(.64*size)
 }
 function follow(dt){
  const last=trail.at(-1),h=Math.max(0,P.y-BALL_R-surfaceY(P.x,P.z))
  const ds=Math.max(Math.hypot(P.x-last.x,P.z-last.z),!P.grounded||last.h>.015?dt*1.9:0)
  if(ds>.012){
   job.s+=ds;trail.push({x:P.x,z:P.z,h,s:job.s})
   while(trail.length>2&&trail[1].s<job.s-11)trail.shift()
  }
  for(const p of mice){
   if(job.t<p.born)continue
   const s=job.s-p.lag
   let j=trail.length-2
   while(j>0&&trail[j].s>s)j--
   const a=trail[j],b=trail[j+1],t=clip((s-a.s)/(b.s-a.s))
   const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)
   const x=mix(a.x,b.x,t),z=mix(a.z,b.z,t)
   const off=p.side+.05*Math.sin(3*s)
   let u=x-(d>.001?dz/d:p.hz)*off,v=z+(d>.001?dx/d:p.hx)*off
   // Reuse the clearance for the same short stretch of trail.
   const lane=Math.sign(p.side)
   if(lane){
    a.clearance??={}
    if(a.clearance[lane]===undefined)a.clearance[lane]=!blocked(u,v,.15)
    if(!a.clearance[lane]){u=x;v=z}
   }
   const f=p.from?clip((job.t-p.born)/.97):1
   if(f<1){u=mix(p.from[0],u,f);v=mix(p.from[1],v,f)}
   walkMouse(p,u,v,mix(a.h,b.h,t)+1.7*f*(1-f),dt,Math.min(1,.1+3*f))
  }
 }
 function lead(dt,hud,say){
  job.t+=dt
  if(stage==='gather'){gather(dt,hud,say);return false}
  const left=dist(dest)
  goal=MISSIONS.target=dest
  if(!P.grounded&&!job.jump&&job.t>job.next){
   job.jump=true;say('Tiny legs, big hops!','joy');squeak()
  }
  follow(dt)
  ring.scale.setScalar(1+.08*Math.sin(clock*5))
  hud(mice.length+' mice  ·  Lead them to the inspection',mice.length/36)
  if(left>1.05||!P.grounded||job.count!==4)return false
  stage='inspection';ring.visible=false;goal=MISSIONS.target=null
  for(const p of mice)p.source=p.spawned?[p.m.position.x,p.m.position.z]:[P.x,P.z]
  P.yaw=Math.PI/2;squeak()
  return true
 }
 function trafficGap(c){
  if(stage!=='march'&&stage!=='gather'&&stage!=='inspection')return Infinity
  if(stage==='inspection'&&!c.alongX&&Math.abs(c.fixed-dest[0])<7){
   const before=(dest[1]-c.s)*c.dir-c.hA
   if(before>0&&before<22)return Math.max(0,before-6)
  }
  let gap=Infinity
  function check(x,z){
   if(Math.abs((c.alongX?z:x)-c.fixed)>c.hC+.6)return
   const d=((c.alongX?x:z)-c.s)*c.dir-c.hA
   if(d>-.25&&d<18)gap=Math.min(gap,Math.max(0,d-.72))
  }
  check(P.x,P.z)
  for(const p of mice)if(p.spawned)check(p.m.position.x,p.m.position.z)
  return gap
 }
 function react(p,dt){
  if((stage!=='march'&&!(stage==='gather'&&mice.length))||p.ch>=33)return
  const v=p.m.position
  if(Math.hypot(v.x-P.x,v.z-P.z)<3&&(!p.scareUntil||p.scareUntil<clock-5))p.scareUntil=clock+.58
  const t=(p.scareUntil-clock)/.58
  if(t>0&&t<1)v.y+=1.85*t*(1-t)
 }
 const officials=['Inspector','Fry Guys'].map(name=>shoeWearer(name))
 const opening=card(door,1.08,.77,160,114,(g,path)=>{
  path('M4 111Q0 7 76 6Q160 2 155 111Z','#765848',5)
  path('M20 111Q20 20 79 20Q137 15 138 111Z',ink,3)
  path('M27 23L37 35M76 7L77 20M120 34L131 23',null,3)
 },{billboard:false})
 opening.rotation.y=Math.PI/2
 function inspectors(age){
  const speaking=INTRO.ui.box.querySelector('b')?.textContent
  const run=job.flee===undefined?0:age-job.flee
  for(let i=0;i<2;i++){
   const a=officials[i],side=i?1:-1
   const x=dest[0]-.33+run,z=dest[1]+side*(1.93+run*3)
   const jump=Math.max(0,Math.sin(Math.PI*clip((age-.47-i*.28)*2)))*.45
   const body=a.body
   body.position.set(x,surfaceY(x,z)+jump,z);body.visible=true
   body.rotation.y=Math.atan2(cam.position.x-x,cam.position.z-z)
   Object.assign(a.shade,{x,z,jump})
   a.beginInk(body.position.distanceTo(cam.position))
   // The scene raises the whole wearer. Avoid a second jump inside the rig.
   const role=i?'buyer':'surveyor',talk=job.dialog&&!run&&speaking===body.name
   if(!window.paintNeighborRig?.(role,a.ctx,run?4:0,run?'Run':talk?'Talk':'Idle',clock))
    neighbourInk(a.ctx,role,{time:clock,back:run>0,jump,step:run?Math.sin(run*17):0,talk,weight:0,load:0})
   globalThis.followCast3?.(body,role,run?'Run':talk?'Talk':'Idle',clock,run?Math.atan2(1,side*3):body.rotation.y)
   a.texture.needsUpdate=true
  }
 }
 function inspect(age,dt){
  job.gathered=age>2.54;inspectors(age);opening.visible=true
  for(let i=0;i<mice.length;i++){
   const p=mice[i]
   // Keep a moving crowd at the stoop until the player finishes reading.
   const enter=clip((age-i*.038)/1.16)
   const exit=job.rush===undefined?0:clip((age-job.rush-i*.028)/.93)
   if(exit===1){p.m.visible=false;continue}
   const col=i%9,row=Math.floor(i/9),angle=age*2+i*2.71
   const side=(col-4)*.57+.14*Math.cos(angle)
   const u=enter*enter*(3-2*enter)
   const x=mix(p.source[0],dest[0]+.37+row*.39+.11*Math.sin(angle),u)
   const z=mix(p.source[1],dest[1]+side,u)
   const h=.14*Math.max(0,Math.sin(age*6+i*3.68))+.16*Math.sin(exit*Math.PI)
   walkMouse(p,mix(x,door[0],exit),mix(z,door[1],exit),h,dt,1-clip((exit-.78)/.22))
  }
  if(age>1.1&&!job.dialog){
   job.dialog=true;squeak()
   const close=()=>{if(job)job.closed=true}
   INTRO.ui.play('blockInspection',close,{},null,close)
  }
  if(job.closed&&age>2.5&&job.rush===undefined){job.rush=age;squeak()}
  if(age-job.rush>1.08&&job.flee===undefined)job.flee=age
  if(age-job.flee>1){
   clearCrowd();stage='out';return true
  }
  return false
 }
 function clearCrowd(){
  dismiss();covers.forEach(resetCover)
  for(const a of officials)a.body.visible=false
  opening.visible=false
  for(const p of mice)scene.remove(p.m)
  mice.length=trail.length=0;job=null
 }
 function camera(phase,age){
  if(phase==='play'){
   // Keep the first rows in view. Free look and heading still drive the lens.
   const yaw=P.yaw+lookYaw,dx=Math.sin(yaw),dz=Math.cos(yaw)
   const u=clip(age/.8),f=u*u*(3-2*u)
   const ground=surfaceY(P.x,P.z),y=ground+2.98+(P.y-ground-BALL_R)*.46
   const pitch=clamp(-.49+lookPitch,-1.14,.54)
   const q=f<1&&cam.quaternion.clone(),v=f<1&&cam.position.clone()
   cam.position.set(P.x+dx*4.95,y,P.z+dz*4.95)
   cam.lookAt(cam.position.x-dx*Math.cos(pitch),y+Math.sin(pitch),cam.position.z-dz*Math.cos(pitch))
   if(f<1){cam.position.lerp(v,1-f);cam.quaternion.slerp(q,1-f)}
   return true
  }
  if(phase!=='inspection')return false
  const [x,z]=dest,y=surfaceY(x,z)
  cam.position.set(x+5.45,y+2.54,z+1.78)
  cam.lookAt(x-.18,y+.8,z)
  return true
 }
 function thanks(){
  stage='thanks';guide([P.x,P.z-1.02])
  const done=()=>{
   if(!busy())return
   if(preview){missionStop();MH.toast('Block saved! Test complete.')}
   else{save(3);missionDone(id,'The tree is safe!')}
  }
  INTRO.ui.play('blockThanks',done,{},null,done)
 }
 MH.onStep(dt=>{
  clock+=dt
  callFrame(dt)
  const active=busy(),show=!venue.testing&&(available()||active)
  // Unlocking free play only brings Pigeon out. Construction starts with the
  // chapter, stays up across saved objectives and clears after inspection.
  construction(!venue.testing&&beat!==3&&!!(preview||stage==='plan'||(beat&&INTRO.stage==='done')))
  sign.visible=boards.visible&&!INTERIOR.on
  victory.visible=!venue.testing&&beat===3&&!INTERIOR.on
  if(stage==='plan'||stage==='idle'&&show&&invited()&&!MISSIONS.active&&!P2.running&&beat===0&&near(notice,14))guide(pigeon)
  else if(stage!=='thanks')freeBird()
  noticeBirds(ownsBird&&!INTERIOR.on&&(stage==='plan'||stage==='idle'&&!beat))
  if(ownsBird)INTRO.bird.speaking=INTRO.ui.box.style.display==='block'&&INTRO.ui.box.querySelector('b')?.textContent==='Pigeon'
  const seeking=active&&stage==='seek'&&!joined
  for(let i=0;i<dirt.length;i++){
   dirt[i].visible=seeking&&beat===1&&!INTERIOR.on&&!WEATHER.dirty()
   if(dirt[i].visible)WEATHER.idlePile(dirt[i])
   if(dirt[i].visible&&WEATHER.stepIn(dirt[i])){
    dirt[i].visible=false;MH.toast('Phew! Now the King will see you.')
   }
  }
  for(const c of sites){
   showBin(c,(seeking||stage==='search')&&!INTERIOR.on&&collecting()&&!((beat-4)&c.bit))
   if(c.m.visible)dive.wisp(c.m,clock+c.index)
  }
  if(exploreTrain()&&forwardStride>0&&Math.cos(P.yaw)>.5&&near(boarding,.78))board()
  const holding=receiving()
  if(holding||wasReceiving)brake()
  wasReceiving=holding
  if(holding){
   lookYaw=tiltKey=0;lookPitch=.29
   P.yaw=0
  }
  if(seeking)updateSeek()
  if(stage==='seek'&&reunion()) covers[0].base.visible=covers[0].lid.visible=!INTERIOR.on
  if(!joined){
   // Advancing the quest clears the talk prompt, not the seated cast.
   const inside=onboard()
   const parent=inside?INTERIOR.scene:scene
   if(king.rig.body.parent!==parent)parent.add(king.rig.body)
   king.home=inside?throne:kingHome
   // The original drawing stands on the throne footrest, with the seat behind his shorts.
   king.floorY=inside?INTERIOR.O.y+INTERIOR.room.footrest:undefined
   if(inside)INTERIOR.room.attendants(dt,king.speaking)
   if(inside||seeking&&reunion()&&!INTERIOR.on&&near(kingHome,35))LEND.paintGuest(king)
   else king.rig.body.visible=false
  }
 })
 MH.onTap(ray=>{
  if(!platform()||!INTERIOR.room.boardable||!near(boarding,3.5)||INTERIOR.busy||!P.grounded)return false
  if(!ray.intersectObject(INTERIOR.room.royalDoor).length)return false
  board();return true
 })
 const oldMap=P2.drawMap
 P2.drawMap=()=>{
  oldMap?.()
  if(stage==='gather'){
   for(const c of remainingCovers())drawMapMark({x:c.pt[0],z:c.pt[1],icon:'manhole'})
   return
  }
  if(busy()&&collecting()){
   for(const c of remaining())drawMapMark({x:c.pt[0],z:c.pt[1],icon:'cheese',label:c.tag})
   return
  }
  const pt=goal||(invited()&&available()&&beat!==3&&!MISSIONS.active?(boards.visible?notice:pigeon):null)
  if(pt&&!INTERIOR.on)drawMapMark({x:pt[0],z:pt[1],icon:!beat&&!busy()?'help':'objective',label:'Save the Block',actor:!boards.visible&&ownsBird?pigeonCue.obj:null,height:pigeonCue.off,near:3.45})
 }
 function facePoint(pt,d=2.25,yaw=0){
  const q=clear(pt[0]+Math.sin(yaw)*d,pt[1]+Math.cos(yaw)*d)
  jumpTo(q,Math.atan2(q[0]-pt[0],q[1]-pt[1]))
 }
 function test(skip,cheese=false,royal=false,step){
  if(!outdoors()||P2.running||MISSIONS.active||P2.deliveryOn()||P2.stage==='test'||BLOOM.active()||talk!==null||WARDROBE.ride||WARDROBE.sheet){
   MH.toast('Return to the shoes outside first.');return
  }
  preview={pt:[P.x,P.z],yaw:P.yaw,look:lookYaw,pitch:lookPitch,beat,dirty:WEATHER.shoeIndex(),intro:INTRO.stage!=='done',state:MISSIONS.byId[id].state}
  if(preview.intro)INTRO.pauseForTest()
  beat=royal?1:cheese?4:skip?2:0;brake();WEATHER.soil(skip?0:-1)
  if(step==='shoes'||step==='subway'){
   beat=1;missionStart(id)
   if(step==='shoes')shortcut()
   else if(globalThis.SUBWAY_ENTRANCE)facePoint([SUBWAY_ENTRANCE.x,SUBWAY_ENTRANCE.z],1.2*SUBWAY_ENTRANCE.scale+.8,Math.atan2(SUBWAY_ENTRANCE.nx,SUBWAY_ENTRANCE.nz))
  }else if(['king','covers','march'].includes(step)){
   beat=BAR;jumpTo(start,king.yaw);missionStart(id)
   if(step!=='king'){march(step==='march');if(step==='covers')shortcut()}
  }else if(cheese||royal){missionStart(id);shortcut()}else if(skip){jumpTo(start,king.yaw);missionStart(id)}else facePoint(notice,3.12,Math.PI/2)
 }
 function shortcut(){
  const station=globalThis.SUBWAY_ENTRANCE
  if(stage==='seek'){
   if(INTERIOR.busy||receiving())return
   if(INTERIOR.on){
    if(!platform()||beat!==1||!WEATHER.dirty()){leaveRoom();return}
    jumpTo(boarding,0);P.y=INTERIOR.O.y+BALL_R
   }else if(collecting()){const c=closest();jumpTo(c.relocated?[c.pt[0]+c.collider.hx+1.24,c.pt[1]]:c.entry,-Math.PI/2)}
   else if(reunion())jumpTo(start,king.yaw)
   else if(beat===1&&!WEATHER.dirty())facePoint(piles[0],1.24)
   else if(station)enterRoom('subway',{x:station.x+station.nx*(1.2*station.scale+.66),z:station.z+station.nz*(1.2*station.scale+.66),yaw:Math.atan2(-station.nx,-station.nz),pitch:.25})
  }else if(stage==='gather'){
   if(!job.open){
    const [x,z]=nextCover().pt
    // Keep the cover beside the silhouette when jumping to a test location.
    for(const side of [-1,1,0]){
     if(blocked(x+side*1.03,z+2.1,.28))continue
     jumpTo([x+side*1.03,z+2.1],0);break
    }
   }
  }else if(stage==='march'){
   jumpTo([dest[0],dest[1]+6],0)
   marchReset()
  }
 }
 function marchReset(){
  clearCrowd();march(true)
 }
 /*VENUE*/
 function tasks(panel){
  const add=(el,text,parent=panel,cls='')=>{
   const a=document.createElement(el);a.className=cls;a.textContent=text;parent.appendChild(a);return a
  }
  if(venue.active())return venue.tasks(panel,add)
  add('h3','Chapter 1 · Save the Block')
  const row=add('div','',panel,'row bloomTest')
  const action=(label,fn)=>{
   const b=add('button',label,row,'go')
   b.onclick=()=>{panel.style.display='none';fn()}
   b.disabled=!preview&&!busy()&&!!(MISSIONS.active||P2.running)
  }
  row.style.flexWrap='wrap'
  add('span',preview?'Chapter test':busy()?'In progress':beat===BAR?'Rejoin the King':['Pigeon’s tree','Find the King','Rejoin the King','Tree saved'][beat]||'Find the cheese',row)
  if(stage==='seek'&&!receiving())action(directions?'Hide directions':'Show directions',()=>{
   showDirections(!directions);updateSeek()
  })
  if(preview){
   if(['seek','gather','march'].includes(stage)&&!receiving()){
    const label=stage==='march'?'Near inspection':stage==='gather'?'Next manhole':
     onboard()?'To platform':INTERIOR.on?(!platform()||beat!==1||!WEATHER.dirty()?'Outside':'To train'):
     collecting()?'Next dumpster':reunion()?'To gate':beat===1&&!WEATHER.dirty()?'To poop':'To subway'
    action(label,shortcut)
   }
   action('End test',()=>busy()?missionStop():stop())
  }else if(busy())action('Stop',missionStop)
  else{
   if(beat!==0&&beat!==3&&available()&&!BLOOM.active()&&talk===null)action('Resume',()=>missionStart(id))
   action('Start test',()=>test(false));action('Royal Express',()=>test(true,false,true));action('Cheese hunt',()=>test(true,true));action('Mouse march',()=>test(true))
  }
  if(!preview&&!busy())venue.tasks(panel,add)
  return !!preview||busy()
 }
 return {briefingCamera,stepAt,playChapter:(n,step)=>n===2?venue.test(false,step):test(!!step&&step!=='shoes',step==='cheese',step==='royal',step),dumpsters:sites,buildDumpster:dive.build,tasks,callout,reset,showTools,get hasCrowbar(){return ownsBar()},disembark,get trainCalled(){return trainCalled()},get exploreTrain(){return exploreTrain()},accept,march,lead,inspect,camera,thanks,trafficGap,react,get marching(){return stage==='march'||stage==='gather'},get onCall(){return connected},get locked(){return connected||receiving()||venue.locked||slide.open||stage==='search'||stage==='plan'||stage==='subwayTalk'},get testing(){return venue.testing||!!preview}}
})()
