function hasDistantShop(id){
 return montgomeryShops.has(id)||carrollShops.has(id)||firstShops.has(id)||secondShops.has(id)
}
// A few reusable meshes per design. Parcel keys, mission targets and save IDs stay in the game.
function addDistrict(data,texture){
 const {tone=3,frame='brick',kits=districtDefaults}=data.district||{}
 const T=THREE,c=streetKit.pen(tone),masters=new Map(),items=[],stairs=new Map()
 const {box,line,e,p,label,rect,paper,red,ink,pine,sand,glass,denim,brown,sky,yellow}=c
 const {times,g,doc}=streetKit
 const tex=svg=>texture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg))
 const group=()=>new T.Group()
 function part(parent,geo,material,x,y,z,r=0){
  const m=new T.Mesh(geo,new T.MeshBasicMaterial(material))
  m.position.set(x,y,z);m.rotation.y=r;parent.add(m);return m
 }
 function block(parent,x,y,z,w,h,d,color){
  return part(parent,new T.BoxGeometry(w,h,d),{color},x,y,z)
 }
 function panel(parent,x,y,z,w,h,map,r=0){
  return part(parent,new T.PlaneGeometry(w,h),{map,alphaTest:.45},x,y,z,r)
 }
 function instance(key,create){
  if(!masters.has(key))masters.set(key,create())
  return masters.get(key).clone()
 }
 function put(m,x,y,z,angle,range,r=0,w=0,d=0){
  m.position.set(x,y,z);m.rotation.y=angle
  scene.add(m);items.push({m,x,z,range,r,w,d});return m
 }
 const W=4.3125,D=10.7,k=W/242
 const windows=new Map(),details=brooklynArt(tone),grille=tex(details.ac)
 function windowUnit(guard){
  const b=group(),pen=cornerPen(b,c)
  pen.box(0,11,5,38,22,20,paper,.8)
  panel(b,0,11,15.2,38,22,grille)
  for(const side of [-1,1]){
   for(let i=0;i<4;i++)pen.box(side*19.1,11,2+i*3,.5,15,1.55,denim,0)
   pen.box(side*20,11,-2,3,21,2,c.stone,.45)
   if(guard)for(const y of [0,33])pen.box(side*24,y,10,1.6,1.6,22,ink,0)
  }
  if(guard){
   for(const y of [0,33])pen.box(0,y,21,49,1.7,1.7,ink,0)
   for(let x=-24;x<=24;x+=8)pen.box(x,16.5,21,1.3,33,1.3,ink,0)
  }
  pen.finish()
  return b
 }
 function dressWindows(parent,id,kit,lot,blockStyle){
  // Sample the real recesses so alternate entries and custom kits stay aligned.
  const h=streetKit.defs[id].h,seed=Math.abs(Math.round(97*lot.x+173*lot.z))
  const span=kit.escape!=='off'&&escapeOptions(kit,tone)
  const choices=windows.get(blockStyle?id+':montgomery':id).filter(q=>q.acClear&&q.r-q.x>=40&&
   (q.b>h-159||kit.escape==='off'||q.r<span.left||q.x>span.right))
  for(const low of [true,false]){
   if(low?seed%4!==0:Math.floor(seed/7)%5>1)continue
   const row=choices.filter(q=>(q.b>h-159)===low)
   if(!row.length)continue
   const q=row[seed%row.length],unit=instance('windowAC'+low,()=>windowUnit(low))
   unit.name=low?'Guarded window AC':'Window AC'
   unit.scale.setScalar(k*(q.r-q.x)/47)
   unit.position.set(((q.x+q.r)/2-128)*k,(h-q.b)*k,D/2)
   parent.add(unit)
  }
 }
 const shopFronts=new Map()
 function house(id,kit,far,blockStyle){
  const b=group(),h=streetKit.defs[id].h,roof=h-kit.roofY
  const img=side=>tex(doc(streetKit.facade(id,tone,side,true,3,false,frame,null,kits[id]),256,h,1.5))
  // Leave room for the moving doors without moving the rear wall.
  const recess=!far&&(['soda209','sole','gallery'].includes(id)||streetKit.shopDoors[id])?68*k-.255:0
  // Batch the fixed-color shell across styles and tiers. Its front moves
  // back for the near door recess. Side planes always span the full lot.
  const color=c[kit.wall]
  const core=instance('core:'+color,()=>block(group(),0,0,0,1,1,1,color))
  core.scale.set(W-.026,roof*k,D-.27-recess)
  core.position.set(0,roof*k/2,-.12-recess/2)
  b.add(core)
  b.add(instance('walls:'+color+':'+roof,()=>{
   const walls=group()
   plainSides(walls,W,D,roof*k,color)
   return walls
  }))
  if(id==='lateCup')coffeeReturn(b,W,D,tone,texture)
  panel(b,0,h*k/2,-D/2,W*256/242,h*k,img('rear'),Math.PI)
  if(far&&kit.tank){
   // Same socket as makeCornerFront after its inverted wall transform.
   const tank=instance('roof-far:'+tone,()=>streetModel3(T,'roof',{tone,distant:true}))
   tank.position.set(28*k,roof*k,D/2-70*k)
   tank.scale.set(k,.9*k,k)
   b.add(tank)
  }
  if(far&&blockStyle&&shopFronts.has(id))b.add(shopFronts.get(id))
  else if(far)panel(b,0,h*k/2,D/2,W*256/242,h*k,img(false))
  else{
   const distant=blockStyle&&hasDistantShop(id)?group():null
   if(distant)shopFronts.set(id,distant)
   windows.set(blockStyle?id+':montgomery':id,makeCornerFront(b,{artId:id,tone,blockStyle,kit:kits[id],w:W,d:D,x:0,z:0},texture,0,frame,true,distant,instance))
   if(kit.escape!=='off'){
    const opt=escapeOptions(kit,tone),rails=streetModel3(T,'escape',opt)
    rails.scale.setScalar(k)
    rails.position.set(opt.wallX*k,(h-kit.top+10-kit.rows*kit.pitch)*k,D/2+.01)
    b.add(rails)
   }
  }
  return b
 }
 // The vacant lot on Eighth. Local +Z faces the sidewalk. The post and
 // mailbox sit over the solid fence panel, clear of the walk-through gap.
 for(const lot of window.GAPS||[]){
  if(lot.kind!=='open'||!lot.grp||!lot.nx)continue
  const {front,nx,z0,z1}=lot,mid=(z0+z1)/2,span=(z1-z0)/2-.7
  if(span<2)continue
  carrollFence(T,lot,H,c)
  const x=front-nx*.25,z=mid+(.7+span-.3)/2
  const rail=group()
  rail.position.set(x,H(x,z),z);rail.rotation.y=nx*Math.PI/2
  lot.grp.add(rail)
  panel(rail,0,1.26,.036,1.16,1.015,tex(details.board))
  // Mirror the panel center across the gate. Local +Z points out of the lot.
  const plate=group(), opposite=2*mid-z
  plate.name='noDumping'
  plate.position.set(x,H(x,opposite)+1.26,opposite)
  plate.rotation.y=rail.rotation.y
  lot.grp.add(plate)
  block(plate,0,0,.018,1.13,.99,.032,denim)
  panel(plate,0,0,.036,1.16,1.015,tex(details.dumping))
  const post=nx*(span/2-.35)
  part(rail,new T.CylinderGeometry(.069,.069,2.13,12),{color:denim},post,1.065,0)
  part(rail,new T.CylinderGeometry(.072,.072,.81,16,1,true,-1.32,2.64),
    {map:tex(details.stickers),alphaTest:.4},post,1,0)
  block(rail,post-nx*.26,1.23,.08,.35,.48,.17,ink)
  panel(rail,post-nx*.26,1.23,.17,.37,.51,tex(details.mail))
  // Find the actual party wall, even when the block length changes.
  const neighbor=lots.find(l=>Math.abs(l.z+l.d/2-z0)<.05&&Math.abs(l.x-(lot.x0+lot.x1)/2)<.1)
  if(neighbor){
   const gx=front-nx*2.65,gz=z0+.025
   panel(lot.grp,gx,H(gx,gz)+1.39,gz,2.76,2.7,tex(details.garage))
  }
 }
 const cell=(x,z)=>Math.floor(x/5)+','+Math.floor(z/5)
 // Share the walkable step index with skating, including editor moves and deletions.
 globalThis.skatePlaza.stoopsAt=(x,z)=>stairs.get(cell(x,z))||[]
 const prior=globalThis.STOOP_FIELD
 globalThis.STOOP_FIELD=(x,z,gait)=>{
  for(const a of stairs.get(cell(x,z))||[]){
   const dx=x-a.x,dz=z-a.z,unit=k*a.scale,u=(dx*a.nx+dz*a.nz)/unit
   if(u<0||u>(gait?90.5:85)||Math.abs(dx*a.nz-dz*a.nx)>=a.half)continue
   if(gait){
    gait.run=11*unit;gait.rise=9*unit
    // Meet the actual sidewalk grade at the bottom, including moved stoops.
    const t=clamp((90.5-u)/66,0,1)
    const street=surfaceY(x,z,true)
    return street+(a.y+54*unit-street)*t
   }
   return a.y+unit*9*(u<30?6:Math.max(1,5-Math.floor((u-30)/11)))
  }
  return prior?prior(x,z,gait):null
 }
 // Stable identity comes from the original span or owning lot, never from
 // the edited position or the number of panels generated earlier in the map.
 function railing(x,z,ux,uz,w,h,lift=SWALK_LIFT-.015,solid,owner,replaced=false){
  const key=owner||[x,z,ux,uz,w,h].map(n=>n.toFixed(4)).join(',')
  let hash=0
  for(const ch of key)hash=(hash*131+ch.charCodeAt(0))%2**44
  const slot=2**44+hash
  const base=fixture(slot,'fence',x,z,tone,.14,{railWidth:w,railHeight:h,railDepth:.012,railLift:lift,
   editAngle:(Math.round(Math.atan2(-uz,ux)*180/Math.PI)+360)%360})
  const saved=data.world?.[base.id]
  // Keep any hand-edited iron returns at the new chain-link entrance.
  if(saved?.deleted||replaced&&!saved){
   if(solid&&solids.includes(solid))solids.splice(solids.indexOf(solid),1)
   return
  }
  return putRail({...base,...saved},solid)
 }
 function putRail(o,solid){
  const {railLift:lift,railWidth:w}=o
  if(!solid){solid={};solids.push(solid)}
  const capScale=railCapScale(o),footScale=railFootScale(o)
  const m=instance('fence'+capScale+':'+footScale.toFixed(6)+(o.fixtureKit?JSON.stringify(o.fixtureKit):''),()=>streetModel3(T,'fence',{tone,capScale,footScale,fixtureKit:o.fixtureKit}))
  put(m,o.x,H(o.x,o.z)+lift,o.z,0,42,w/2)
  return registerRail(o,solid,items.at(-1))
 }
 for(const a of districtRails)railing(a.x,a.z,a.ux,a.uz,a.w,a.h,a.lift,a.solid,null,a.replaced)
 for(const {id,x,z,k,w,h} of cemeteryModels){
  const m=instance(id+k,()=>streetModel3(T,id,{tone,variant:k}))
  const building=id==='mausoleum'
  m.name=id
  m.scale.set(w/100,h/100,building?.018:.008)
  const angle=building?(x<CEM_CX?1:-1)*Math.PI/2:(z<CEM_Z+18&&z>CEM_Z+10?0:Math.PI)
  put(m,x,H(x,z)+.03,z,angle,building?58:33,building?.9:.2)
 }
 // All pieces of a catalog building share its stable map ID, even after batching.
 const buildings=new Map()
 const parcelSolids=new Map(solids.filter(s=>s.hx!=null).map(s=>[mapKey(s.x,s.z),s]))
 function attach(l,item,solid){
  const r=buildings.get(l)
  if(!r)return
  if(item)r.items.push(item)
  if(solid)r.walls.push(solid)
 }
 function indexStep(a){
  const unit=k*a.scale,reach=Math.hypot(a.half,85*unit)+.5
  // Match the cap and both iron rails drawn by makeCornerFront.
  const point=(out,side)=>({x:a.x+a.nx*out+a.nz*side,z:a.z+a.nz*out-a.nx*side})
  const common={stoop:a.grindId,k:a.scale}
  a.grinds=[
   {...common,...point(85*unit,0),dx:a.nz,dz:-a.nx,half:a.half,top:a.y+9*unit,pitch:0},
   ...[-1,1].map(sign=>({...common,...point(56.5*unit,sign*a.half),dx:a.nx,dz:a.nz,
      half:26.5*unit,top:a.y+63*unit,pitch:-Math.atan(44/53)}))
  ]
  for(const i of [-reach,0,reach])for(const j of [-reach,0,reach]){
   const key=cell(a.x+i,a.z+j)
   if(!stairs.has(key))stairs.set(key,[])
   const list=stairs.get(key);if(!list.includes(a))list.push(a)
  }
 }
 const waterfront=new Map(mapBase.edge.map(l=>[waterfrontParcel(l).source,waterfrontParcel(l)]))
 const parcels=lots.concat(EDGE_LOTS)
 const towerLot=EDGE_LOTS.filter(l=>l.z>GZ1&&l.nz===-1&&l.x<PIER.x).sort((a,b)=>Math.abs(a.x-PIER.x+16)-Math.abs(b.x-PIER.x+16))[0]
 const cartStreets=new Set()
 let salePlaced=false
 for(const l of parcels){
  const id=districtLot(layoutByKey.get(l.source)||l),kit=streetKit.building(id,kits[id],frame)
  const {x,z,nx,nz,w,d}=l,fw=nz?w:d,depth=nz?d:w,angle=Math.atan2(nx,nz)
  const fx=x+nx*depth/2,fz=z+nz*depth/2,y=H(fx,fz)+SWALK_LIFT+.015
  const b=group()
  const blockStyle=kit.home||hasDistantShop(id)||id==='bodega'
  const cornerMarket=l.editId==='B88'&&id==='bodega'
  const returns=kit.escapePlan?fitEscapeReturns(kit,l,parcels):''
  if(cornerMarket)bodegaLot(T,b,fw,depth,streetKit.colors(tone))
  else for(const far of [false,true])b.add(instance(id+far+returns+(blockStyle&&(!far||hasDistantShop(id))?':montgomery':''),()=>house(id,kit,far,blockStyle)))
  if(kit.home)dressWindows(b.children[0],id,kit,l,blockStyle)
  if(id==='sole'&&globalThis.STORY?.locate(l)){
   // Between the recessed pane and its sill. Ride with the actual parcel and its LOD.
   panel(b.children[0],75*k,59*k,D/2-4*k,72*k,50.4*k,globalThis.DESIGNER_LACES.windowTexture())
  }
  l.muralSide={nz,color:c[kit.wall],height:(streetKit.defs[id].h-kit.roofY)*k}
  if(cornerMarket)l.muralSide={nz,color:c.umber,height:5.92}
  else b.scale.set(fw/W,1,depth/D)
  put(b,x,y,z,angle,158,0,w,d)
  items.at(-1).house=true
  const base=layoutByKey.get(l.source)||waterfront.get(l.source)
  if(l.editId&&base){
   const o={...base,id:l.editId,index:mapBase.lots.indexOf(base),source:l.source,layer:'Buildings',editScale:1,editAngle:0,x,z,...data.world?.[l.editId]}
   buildings.set(l,{o,parcel:true,modelId:id,label:streetKit.defs[id].name,items:[],walls:[],bounds:new T.Box3()})
   attach(l,items.at(-1),parcelSolids.get(mapKey(x,z)))
   if(cornerMarket)for(const s of bodegaSolids(l)){
    solids.push(s);attach(l,null,s)
   }
  }
  if(l===towerLot){
   const tower=streetModel3(T,'glassTower',{tone})
   tower.name='Stained glass water tower';tower.scale.setScalar(.033)
   put(tower,x,y+(streetKit.defs[id].h-kit.roofY)*k,z+depth*.24,.18,148,.1)
   attach(l,items.at(-1))
  }
  if(kit.home){
   const mid=(kit.entry==='right'?65:-70)*fw/242,half=38*fw/242
   const opposite=mid>0?-1:1,span=fw/2+Math.abs(mid)-half-.32
   const shift=opposite*(fw/2-span/2-.04),rx=fx+nz*shift+nx*(FACE-.1),rz=fz-nx*shift+nz*(FACE-.1)
   const rail=railing(rx,rz,nz,-nx,span,.66,undefined,null,l.yardIndex==null?l.editId:null)
   // An untouched stoop fence follows the house until separately moved.
   if(rail&&buildings.has(l)&&!data.world?.[rail.o.id])buildings.get(l).rail={rail,dx:rx-x,dz:rz-z}
   const sx=rx,sz=rz+nz*.36
   if(!salePlaced&&nz&&Math.abs(fz-zOf('1st'))<7&&Math.abs(x-AVE[1])<36&&span>1.8&&!blocked(sx,sz+nz*.6,.38)){
    const sale=blockFixture(T,streetModel3(T,'stoopSale',{tone}),'stoopSale',c)
    sale.name='Stoop sale';sale.scale.setScalar(.016)
    put(sale,sx,H(sx,sz)+SWALK_LIFT,sz,angle,55,.24)
    solids.push({x:sx,z:sz+.08*nz,hx:.78,hz:.33,h:1.4});salePlaced=true
   }
   const block=Math.round(fz/STREET_SP)
   if(nz&&Math.abs(x-AVE[1])<32&&!cartStreets.has(block)&&!blocked(sx,sz+nz*.36,.63)){
    for(const sign of [-1,1]){
     const bx=sx+.32*sign,bz=sz+.04*nz
     scenery(600+block*2+(sign>0?1:0),sign<0?'blueCart':'trolley',bx,bz,angle+sign*.06,.013,{r:.25},{},H(bx,bz)+SWALK_LIFT)
    }
    cartStreets.add(block)
   }
   const a={x:fx+mid*nz,z:fz-mid*nx,y,half,nx,nz,scale:1,grindId:Symbol()}
   indexStep(a)
   if(buildings.has(l))buildings.get(l).step=a
   for(const s of [-half,half])solids.push({stoop:a.grindId,x:a.x+nz*s+nx*42*k,z:a.z-nx*s+nz*42*k,hx:nz?.026:42*k,hz:nz?42*k:.026})
   attach(l,null,solids.at(-2));attach(l,null,solids.at(-1))
  }
  if(id==='antiqueShop'){
   const wall=parcelSolids.get(mapKey(x,z))
   for(const s of fitAntiqueCorner(b,l,wall)){
    solids.push(s);attach(l,null,s)
   }
  }
  if(id==='skateShop'){
   const mid=42*fw/242,half=19*fw/242,out=24*k*depth/D,r=12*k*depth/D
   const board={x:fx+nz*mid+nx*out,z:fz-nx*mid+nz*out,hx:nz?half:r,hz:nz?r:half}
   solids.push(board);attach(l,null,board)
  }
  if(id==='instrumentShop'){
   const mid=62*fw/242,half=44*fw/242,out=14*k*depth/D
   const step={x:fx+nz*mid+nx*out,z:fz-nx*mid+nz*out,hx:nz?half:out,hz:nz?out:half}
   solids.push(step);attach(l,null,step)
  }
  if(id==='deli')solids.push({x:fx+nz*48*k+nx*18*k,z:fz-nx*48*k+nz*18*k,hx:nz?54*k:17*k,hz:nz?17*k:54*k})
  if(id==='deli')attach(l,null,solids.at(-1))
 }
 // One boundary per adjoining pair, without closing the lanes to the water.
 const dividers=new Set()
 for(const [i,l] of EDGE_LOTS.entries()){
  const back=l.z+l.d/2,end=YARD_END-.06,len=end-back
  const fence=(x,z,ux,uz,w)=>{
   railing(x,z,ux,uz,w,.92,ENV_YARD_LIFT-.02)

  }
  fence(l.x,end,1,0,l.w)
  for(const x of [l.x-l.w/2,l.x+l.w/2]){
   const key=x.toFixed(3)
   if(dividers.has(key))continue
   dividers.add(key);fence(x,back+len/2,0,1,len)
  }
  const yardIndex=l.yardIndex??i
  let yardSlot=1000+yardIndex*2
  const plant=(id,dx,dz,r,scale)=>{
   const x=l.x+dx,z=back+dz
   scenery(yardSlot++,id,x,z,r,scale,null,{},H(x,z)+ENV_YARD_LIFT)
  }
  plant(['planter','pot','shrub','tub'][yardIndex%4],yardIndex%2?1.1:-1.1,1.04,yardIndex*.57,.013)
  if(yardIndex%3===0)plant('chair',.24,1.7,-.45,.014)
  else if(yardIndex%3===1)plant('pot',-1.22,1.92,.15,.011)
 }
 // Canal courtyard. Preserve the hand-placed bin and five-panel enclosure
 // on the south side. Leave the center and both side passages open.
 const gardenRail=(x,z,dx,dz,count)=>{
  for(let i=0;i<count;i++)railing(x+dx*(i+.5),z+dz*(i+.5),Math.sign(dx),Math.sign(dz),
    Math.hypot(dx,dz),.86,ENV_YARD_LIFT-.02)
 }
 for(const [x,z,dx,dz,n] of [
  [30,114.86,1.62,0,1],[33.64,114.86,1.61,0,2],[33.64,114.86,0,-1.56,1],
  [38.82,114.86,1.59,0,1],[42.32,114.86,1.55,0,1],[43.87,114.86,0,-1.56,1],
  [47,114.86,1.72,0,1],[47,114.86,0,-1.56,1],
  [40.36,118.85,1.72,0,2],[40.36,118.85,0,1.6,1],
  [46.78,118.85,1.54,0,1],[46.78,118.85,0,1.6,1]
 ])gardenRail(x,z,dx,dz,n)
 // Keep the small tree pits inside the gardens, clear of the kitchen doors.
 for(const [i,[name,x,z,scale]] of [
  ['pear',35.25,112.86,.012],['ginkgo',42.95,120.66,.014],['sycamore',47.86,112.46,.013]
 ].entries())scenery(146000+i,name,x,z,i*1.7,scale,{r:.23},{layer:'Trees'})
 scenery(146010,'bench',49.98,116.82,0,.016,{hx:.96,hz:.34,h:.76},{editAngle:270})
 for(const [i,[name,x,z]] of [
  ['pot',31.12,113.86],['shrub',34.28,114.16],['planter',39.65,114.18],
  ['chair',41.34,119.98],['pot',43.42,119.47],['shrub',47.46,119.57],
  ['pot',49.94,118.24],['planter',49.94,115.37]
 ].entries())scenery(146020+i,name,x,z,i===3?-.45:0,.013,{r:.25})
 // Keep independently placed fences even if the parent no longer exists.
 // Wait until every generated span, including yards, has claimed its slot.
 for(const o of Object.values(data.world||{})){
  if(o.artId==='fence'&&o.fixtureSlot>=2**44&&!o.deleted&&!editableObjects.has(o.id))putRail({...o})
 }
 // Local +Z faces the garden. Only the exposed return gets a kitchen window.
 const yardMaps=new Map()
 for(const a of mapAnnexes){
  const l=a.lot,id=districtLot(layoutByKey.get(l.source)||l)
  const nx=-l.nx,nz=-l.nz,w=nz?a.w:a.d,d=nz?a.d:a.w
  const side=(a.x-l.x)*nz-(a.z-l.z)*nx>0?-1:1
  const yardVariant=Math.abs(Math.round(a.x*17+a.z*11))%3
  const wall=c[streetKit.building(id,kits[id],frame).wall]
  function finish(face){
   const key=id+face+yardVariant
   if(!yardMaps.has(key)){
    const art=streetKit.facade(id,tone,face,true,3,false,frame,null,{...kits[id],yardVariant})
    yardMaps.set(key,tex(doc(art,120,120,3)))
   }
   return yardMaps.get(key)
  }
  const b=group()
  buildingFooting(b,w,d)
  block(b,0,a.h/2,0,w,a.h,d,wall)
  block(b,0,a.h,0,w+.08,.055,d+.08,ink)
  block(b,0,a.h+.032,0,w+.055,.03,d+.055,brown)
  panel(b,0,a.h/2,d/2+.012,w,a.h,finish('yardDoor'))
  panel(b,side*(w/2+.012),a.h/2,0,d,a.h,finish('yardWindow'),side*Math.PI/2)
  put(b,a.x,a.y,a.z,Math.atan2(nx,nz),84,0,a.w,a.d)
  items.at(-1).annex=a
  attach(l,items.at(-1),parcelSolids.get(mapKey(a.x,a.z)))
 }
 // Keep the cached instance matrices, collision boxes and walkable steps together.
 function registerBuilding(lot,r){
  const {o,step,bounds}=r
  const root=r.items[0].m
  const positionDoor=globalThis.registerStreetVisit?.(r.modelId||o.kind||'meetingHome',root,lot,{
   w:lot.fw,d:lot.dep,h:streetKit.defs[r.modelId]?.h,home:!!step,right:step&&(step.x-lot.x)*lot.nz-(step.z-lot.z)*lot.nx>0,
   ...r.entrance
  })
  // A story location keeps its original lot object through editor moves.
  // Keep references to the moving meshes out of serialized map records.
  if(r.landmark||r.modelId==='sole'||r.modelId==='gallery'||streetKit.shopDoors[r.modelId]){
   const site=r.landmark?o:lot
   Object.defineProperty(site,'leaves',{value:[],configurable:true})
   r.items[0].doorSite=site
  }
  // Keep the generated dimensions (including alley cuts) as the 100% pose.
  // Saved map records retain their original dimensions and one scale factor.
  const {w,d,fw,dep,h,nx,nz}=lot
  const offset=a=>({dx:a.x-lot.x,dz:a.z-lot.z})
  const stair=step&&{...offset(step),half:step.half}
  const originalY=r.items[0].m.position.y
  const walls=r.walls.map(s=>({s,...offset(s),hx:s.hx,hz:s.hz,radius:s.r}))
  const pieces=r.items.map(item=>{
   const {m,w,d,annex}=item
   const box=new T.Box3().setFromObject(m).translate(m.position.clone().negate())
   return {item,...offset(item),dy:m.position.y-r.items[0].m.position.y,scale:m.scale.clone(),yaw:m.rotation.y,box,w,d,h:annex?.h}
  })
  // Rotate offsets in the original parcel frame. Repeated edits never
  // accumulate rounding error or rotate the original facade twice.
  const locate=({dx,dz},x,z,k,angle)=>{
   const a=radians(angle),c=Math.cos(a),s=Math.sin(a)
   return {x:x+(dx*c+dz*s)*k,z:z+(dz*c-dx*s)*k}
  }
  const wall=(b,x,z,k,angle)=>{
   const center=locate(b,x,z,k,angle)
   return b.radius!=null?{...center,r:b.radius*k}:
    {...center,hx:b.hx*k,hz:b.hz*k,editRotation:radians(angle)}
  }
  const railAngle=r.rail?.rail.o.editAngle
  let current=1,heading=0,originX=lot.x,originZ=lot.z
  function attachedRail(x,z,k,angle=heading){
   if(!r.rail)return
   const a=r.rail.rail.o,prior=locate(r.rail,originX,originZ,current,heading)
   const facing=v=>(railAngle+v+360)%360
   if(r.rail.rail.hidden||a.editAngle!==facing(heading)||a.editScale!==current||
      Math.hypot(a.x-prior.x,a.z-prior.z)>.0001)return
   return {...locate(r.rail,x,z,k,angle),editScale:k,editAngle:facing(angle)}
  }
  const list=lot.yardIndex==null?lots:EDGE_LOTS
  // A map building owns several colliders and a walkable staircase.
  // Remove by identity so adjacent buildings keep their own geometry.
  const annex=pieces.find(b=>b.item.annex)?.item.annex
  let slot,annexSlot,removedRail
  function unindexStep(){
   if(!step)return
   for(const list of stairs.values()){
    const i=list.indexOf(step)
    if(i>=0)list.splice(i,1)
   }
  }
  r.setPresent=(present,apply)=>{
   lot.editHidden=!present
   if(r.landmark){o.editHidden=!present;hudBase=null}
   for(const show of lot.wallArt||[])show(present)
   if(!present){
    annexSlot=annex?mapAnnexes.indexOf(annex):-1
    if(annexSlot>=0)mapAnnexes.splice(annexSlot,1)
    slot=list.indexOf(lot)
    if(slot>=0)list.splice(slot,1)
    unindexStep()
    removedRail=attachedRail(o.x,o.z,current)
    if(removedRail)apply(r.rail.rail,null)
   }else{
    if(annexSlot>=0)mapAnnexes.splice(annexSlot,0,annex)
    if(slot>=0)list.splice(slot,0,lot)
    if(removedRail)apply(r.rail.rail,removedRail)
   }
   for(const {s} of walls){
    const i=solids.indexOf(s)
    if(!present&&i>=0)solids.splice(i,1)
    if(present&&i<0)solids.push(s)
   }
  }
  r.safe=({x=o.x,z=o.z,editScale:k=o.editScale,editAngle=o.editAngle})=>{
   const p=attachedRail(x,z,k,editAngle)
   return !(p&&hits(P.x,P.z,footprint(r.rail.rail,p),.28))&&
    !walls.some(b=>hits(P.x,P.z,wall(b,x,z,k,editAngle),.28))
  }
  r.move=({x=o.x,z=o.z,editScale:k=o.editScale,editAngle=o.editAngle})=>{
   const front=locate({dx:nx,dz:nz},0,0,1,editAngle)
   const y=r.landmark?H(x,z)+r.lift:H(x+front.x*dep*k/2,z+front.z*dep*k/2)+SWALK_LIFT+.015
   const p=attachedRail(x,z,k,editAngle)
   if(p){
    const {rail}=r.rail
    Object.assign(rail.o,p);poseEditable(rail)
   }
   current=k;heading=editAngle;originX=x;originZ=z
   Object.assign(o,{x,z,editScale:k,editAngle})
   Object.assign(lot,{x,z,w:w*k,d:d*k,fw:fw*k,dep:dep*k,h:h*k,nx:front.x,nz:front.z,editAngle})
   for(const b of walls)Object.assign(b.s,wall(b,x,z,k,editAngle))
   for(const move of lot.moveArt||[])move(x,y,z,radians(editAngle),k,originalY)
   indexedSolids=-1
   if(r.landmark)hudBase=null
   if(step){
    unindexStep()
    Object.assign(step,locate(stair,x,z,k,editAngle),{nx:front.x,nz:front.z,y,half:stair.half*k,scale:k})
    indexStep(step)
   }
   bounds.makeEmpty()
   for(const b of pieces){
    const {item}=b,{m,annex}=item
    cacheEditableParts(item)
    Object.assign(item,locate(b,x,z,k,editAngle))
    item.w=b.w*k;item.d=b.d*k
    if(annex)Object.assign(annex,{x:item.x,z:item.z,y:H(item.x,item.z),w:item.w,d:item.d,h:b.h*k})
    m.position.set(item.x,annex?annex.y:y+b.dy*k,item.z)
    item.facing=radians(editAngle)
    m.rotation.y=b.yaw+item.facing
    m.scale.copy(b.scale).multiplyScalar(k)
    m.updateMatrixWorld(true)
    updateEditableParts(item)
    const pose=new T.Matrix4().makeScale(k,k,k)
    if(item.facing)pose.premultiply(new T.Matrix4().makeRotationY(item.facing))
    const box=b.box.clone().applyMatrix4(pose.setPosition(m.position))
    item.cullSphere=box.getBoundingSphere(item.cullSphere||new T.Sphere())
    bounds.union(box)
   }
   positionDoor?.()
  }
  r.move(o)
  editableObjects.set(o.id,r)
 }
 // Landmark entrances follow the gates and play-space boundaries.
 // The entry is shallow at street level. Above the main roof the tower
 // extends back onto it, giving the four roof faces an equal bearing.
 function chapelTop(parent,front,base,top){
  const tower=group()
  tower.name='Chapel tower'
  tower.position.set(0,top,front-3)
  parent.add(tower)
  const vent=p('M0 60V20Q0 6 16 0Q32 6 32 20V60Z',ink,2)+
   times(6,i=>g(line('M0 0h'+(i?23:16),3.6,pine),i?4.5:8,13+8*i))+
   box(-3,58,38,5,paper,2)
  const masonry=c.rect(0,0,180,120,sand,0,0)+
   line('M2 0v120M178 0v120',3)+times(2,i=>g(vent,63+i*40,18,.88))+
   line('M12 39h22m-12 0v6m-5 0h23M137 85h26m-14 0v6m-5 0h23',2,c.stone)
  const wall=tex(doc(masonry,180,120,2))
  for(const s of [-1,1])panel(tower,s*3,(base-top)/2,0,6,top-base,wall,s*Math.PI/2)
  panel(tower,0,(base-top)/2,-3,6,top-base,wall,Math.PI)
  // Stepped stone cornice and dark soffit close the eaves from below.
  block(tower,0,-.11,0,6.18,.14,6.18,ink)
  block(tower,0,.08,0,6.4,.25,6.4,paper)
  block(tower,0,.28,0,6.86,.16,6.86,ink)
  // One coloured mesh. A flared skirt and folded seams break up each slope.
  const pos=[],colors=[]
  function tri(a,b,d,paint){
   pos.push(...a,...b,...d)
   const rgb=new T.Color(paint).toArray()
   colors.push(...rgb,...rgb,...rgb)
  }
  const peak=6.05
  for(let i=0;i<4;i++){
   const point=(x,y,r)=>[[x,y,r],[r,y,-x],[-x,y,-r],[-r,y,x]][i]
   const paint=[pine,'#45665e','#50766c','#658779'][i]
   for(const [lo,y,hi,h] of [[3.42,.36,2.85,.85],[2.85,.85,.13,peak]]){
    const a=point(-lo,y,lo),b=point(lo,y,lo),d=point(hi,h,hi),e=point(-hi,h,hi)
    tri(a,b,d,paint);tri(a,d,e,paint)
    for(const t of [-1,-.5,0,.5,1]){
     const ridge=(r,height)=>point(t*(r+.055),height,r+.055)
     const v=ridge(lo,y),w=ridge(hi,h)
     for(const s of [-1,1]){
      if(Math.abs(t)===1&&s===t)continue
      const lateral=r=>t*r+s*Math.min(.058,r*.21)
      const f=point(lateral(lo),y,lo),k=point(lateral(hi),h,hi)
      const seam=Math.abs(t)===1?ink:s<0?'#354b45':'#89a698'
      tri(f,v,w,seam);tri(f,w,k,seam)
     }
    }
   }
  }
  const roof=new T.BufferGeometry()
  roof.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  roof.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  part(tower,roof,{vertexColors:true,side:T.DoubleSide},0,0,0).name='Chapel roof'
  part(tower,new T.CylinderGeometry(.105,.23,.52,8),{color:ink},0,peak+.16,0)
  part(tower,new T.SphereGeometry(.24,12,8),{color:yellow},0,peak+.56,0)
 }
 function school(){
  const b=group(),w=SCH_L,d=SCH_W,u=SCH_CX-ENV_SCH_DOOR_X
  const art=schoolArt(tone),bays=art.bays.map(tex),panes=schoolPanes(T,b)
  const base=new T.MeshBasicMaterial({color:'#867565'})
  b.name='PS 112'
  buildingFooting(b,w,d,2,0,0,base)
  buildingFooting(b,6,2.2,2,u,d/2-.6,base)
  block(b,0,4.5,0,w,9,d,brown)
  block(b,u,5,d/2-.6,6,10,2.2,brown)
  // Use the brownstones' drawing coordinates for projecting masonry and joinery.
  function dress(x,z,angle,height){
   const face=group(),trim=group()
   face.position.set(x,0,z);face.rotation.y=angle;b.add(face)
   trim.position.y=height;trim.scale.set(.02,-.02,.02);face.add(trim)
   return {face,pen:cornerPen(trim,c,true)}
  }
  function wing(x,z,angle,length,n,seed){
   const {face,pen}=dress(x,z,angle,9),span=length/n,L=length*50
   for(let i=0;i<n;i++){
    const center=(i+.5)*span-length/2,X=center*50
    panes.pane(bays[(i+seed)%4],center,4.5,.012,span+.003,9,face)
    if((i+seed)%3===1){
     pen.box(X-14,380,1,16,1,1,sand,0)
     pen.box(X-10,383,1,1,6,1,sand,0)
     pen.box(X-6,386,1,14,1,1,sand,0)
    }
    for(let j=0;j<3;j++){
     const y=45+133*j
     if(j===0)pen.lintel(X-34,y,68,sand)
     else pen.box(X,y-2,2,75,5,6,paper,.93)
     pen.box(X,y+83,3,77,6,9,paper,1.05)
    }
    if(i%2===0&&i)pen.box(X-span*25,218,1,7,406,5,c.umber,.52)
   }
   pen.box(0,419,2,L,6,7,c.stone,.8)
   pen.box(0,15,3,L,5,8,sand,1)
   for(let j=0;j<10*n;j++)pen.box(-L/2+(j+.5)*L/(10*n),8,3,6,9,8,paper,.62)
   pen.finish()
  }
  const left=w/2+u-3,right=w/2-u-3
  wing((left-w)/2,d/2,0,left,3,0)
  wing((w-right)/2,d/2,0,right,7,1)
  wing(0,-d/2,Math.PI,w,12,3)
  for(const s of [-1,1])wing(s*w/2,0,s*Math.PI/2,d,6,s+1)
  panes.finish()
  const roof=cornerPen(b,c)
  roof.box(0,9,0,w+.32,.15,d+.32,paper,.022)
  roof.box(0,9.11,0,w+.43,.085,d+.43,pine,.02)
  for(const s of [-1,1])for(const t of [-1,1])roof.box(s*w/2,4.35,t*d/2,.17,8.7,.17,c.umber,.015)
  roof.finish()
  const {face,pen}=dress(u,d/2+.5,0,10)
  panel(face,0,5,.014,6,10,tex(art.entry)).userData.entryPrint=true
  face.add(schoolClockHands(T,tone))
  for(const s of [-1,1]){
   pen.box(s*141,250,1,17,490,9,c.umber,.85)
   pen.box(s*141,476,3,20,48,14,c.stone,1)
   pen.box(s*90,402,3,15,192,13,sand,1)
   pen.box(s*90,478,5,19,44,17,c.stone,1)
   pen.box(s*90,319,6,20,13,19,paper,1)
  }
  pen.box(0,303,7,253,7,24,paper,1)
  pen.box(0,236,5,253,6,15,sand,1)
  pen.box(0,14,0,310,10,21,sand,1.2)
  pen.box(0,0,-55,319,11,125,paper,1.2)
  pen.box(0,-10,-55,206,12,121,brown,1.2)
  pen.box(0,-18,-55,212,6,126,pine,1)
  pen.finish()
  // The garden faces east down the court. Level the timber plinth over
  // the high corner of the slope, leaving room to walk behind the goal.
  const x=SCH_X0+2.55,z=SCH_Z1+3.65,hx=1.42,hz=2.30
  const level=Math.max(...[-hx,hx].flatMap(dx=>[-hz,hz].map(dz=>H(x+dx,z+dz))))+SWALK_LIFT+.005
  put(schoolCoop(T),x,level,z,Math.PI/2,72,0,2*hz,2*hx)
  solids.push({x,z,hx,hz})
  // landmark() registers the last item as the editable school.
  put(b,SCH_CX,H(SCH_CX,SCH_CZ)+SWALK_LIFT,SCH_CZ,Math.PI,170,0,w,d)
 }
 function meetingHome(){
  const x=CH_CX,z=CH_CZ,w=meetingWidth,d=meetingDepth
  const o={...meetingHomeParcel(AVE[1]),editScale:1,editAngle:0,...data.world?.[meetingHomeId]}
  upgradeMeetingHome(o)
  const solid=parcelSolids.get(mapKey(x,z))
  if(o.deleted){
   const index=solids.indexOf(solid)
   if(index>=0)solids.splice(index,1)
   return
  }
  const b=group(),h=10,color=sand,tall=14
  b.name='Meeting Home'
  const stone='#d5bf9e',shade='#92785e'
  const footing=new T.MeshBasicMaterial({color:0xc9b796})
  buildingFooting(b,w,d,2,0,0,footing)
  buildingFooting(b,6,2.2,2,0,d/2-.6,footing)
  // Each face uses the drawing's coordinates, like the classroom wings at PS 112.
  function dress(x,z,angle,width,height,cols,rows){
   const face=group(),trim=group()
   face.position.set(x,0,z);face.rotation.y=angle;b.add(face)
   trim.position.set(-width/2,height,0);trim.scale.set(width/cols,-height/rows,width/cols)
   face.add(trim)
   return {face,trim,pen:cornerPen(trim,c,true)}
  }
  const front=tex(chapelWall(tone,false)),sideMap=tex(chapelWall(tone,true))
  function wall(x,z,angle,side,entry=false){
   const span=side?d:w,{width,scaleY,arches}=chapelBays(side)
   const {face,pen}=dress(x,z,angle,span,h,width,270)
   const painting=panel(face,0,h/2,0,span,h,side?sideMap:front)
   painting.name=side?(x<0?'Eighth Avenue stained glass':'Garden stained glass'):'Meeting Home stained glass'
   // The tower covers the two central bays on the front elevation.
   for(const {x:u,y} of arches){
    const mid=u+36
    if(entry&&Math.abs(mid-width/2)<100)continue
    const sill=y+196*scaleY
    for(const s of [-1,1]){
     pen.box(mid+s*37,y+122*scaleY,2,5,144*scaleY,6,paper,.68)
     pen.box(mid+s*37,y+52*scaleY,3,9,4,9,stone,.62)
    }
    pen.box(mid,sill+3,2,77,4,6,shade,.47)
    pen.box(mid,sill,4,85,5,11,paper,.8)
    pen.box(mid,y+1,3,7,9,9,paper,.64)
   }
   // Projecting pilasters, with darker stone at the foot of each bay.
   const posts=[9,width-9]
   for(let i=1;i<arches.length;i++){
    const u=(arches[i-1].x+arches[i].x)/2+36
    if(!entry||Math.abs(u-width/2)>115)posts.push(u)
   }
   for(const u of posts){
    pen.box(u,131,3,10,232,8,stone,.55)
    pen.box(u,126,7,7,218,2,sand,0)
    pen.box(u,249,5,16,41,12,stone,.74)
    pen.box(u,228,6,19,6,15,paper,.7)
    pen.box(u,22,5,18,7,12,paper,.8)
   }
   pen.box(width/2,231,2,width,4,6,paper,.5)
   pen.box(width/2,16,3,width,5,9,paper,.65)
   for(let u=14;u<width-6;u+=15)pen.box(u,10,4,7,7,9,paper,.47)
   pen.finish()
  }
  wall(-w/2,0,-Math.PI/2,true)
  wall(0,d/2,0,false,true)
  wall(0,-d/2,Math.PI,false)
  wall(w/2,0,Math.PI/2,true)
  const roof=cornerPen(b,c)
  roof.box(0,h-.12,0,w+.42,.25,d+.42,paper,.035)
  roof.box(0,h+.06,0,w+.54,.12,d+.54,pine,.032)
  roof.finish()
  block(b,0,h/2,d/2-.6,6,h,2.2,color)
  const {face,pen}=dress(0,d/2+.53,0,6,tall,240,560)
  panel(face,0,tall/2,0,6,tall,tex(meetingEntry(tone))).userData.entryPrint=true
  pen.box(120,116,4,244,8,12,paper,1)
  pen.box(120,317,5,206,6,15,paper,.95)
  pen.box(120,360,4,204,5,12,stone,.84)
  pen.box(120,425,3,117,6,9,paper,.8)
  pen.box(120,557,6,144,6,17,stone,.88)
  for(const s of [-1,1]){
   const u=120+s*108
   pen.box(u,262,4,15,513,11,stone,.7)
   pen.box(u,262,10,10,508,2,sand,0)
   pen.box(u,532,7,22,55,17,stone,1)
   pen.box(u,504,8,24,7,20,paper,.9)
   pen.box(u,24,6,23,9,14,paper,.86)
   pen.box(120+s*59,490,3,10,126,9,paper,.9)
   const handle=120+s*9
   pen.rod([handle,488,4],[handle,503,4],1.8,yellow,.58)
   for(const y of [488,503])pen.rod([handle,y,0],[handle,y,4],2,yellow,.55)
   const lamp=120+s*84
   pen.box(lamp,443,2,9,23,5,pine,.9)
   pen.box(lamp,440,9,12,18,12,'#ffe1a1',1)
   for(const y of [430,450])pen.box(lamp,y,9,16,3,15,pine,.83)
   pen.oval(lamp,426,9,3,yellow,.7)
  }
  pen.finish()
  chapelTop(b,d/2+.53,h,tall)
  b.scale.setScalar(CH_SCALE)
  put(b,x,H(x,z)+SWALK_LIFT,z,0,170,0,w*CH_SCALE,d*CH_SCALE)
  const lot={x,z,w:o.w,d:o.d,fw:o.w,dep:o.d,h:tall*CH_SCALE,nx:0,nz:1}
  buildings.set(lot,{o,modelId:'meetingHome',entrance:{d,w},parcel:true,landmark:true,lift:SWALK_LIFT,label:b.name,items:[items.at(-1)],walls:[solid],bounds:new T.Box3()})
 }
 function landmark(kind,lift=SWALK_LIFT){
  const o=landmarkPoses.get(kind),walls=landmarkWalls[kind],item=items.at(-1)
  const lot={...o,fw:o.w,dep:o.d,h:10}
  Object.assign(o,{editScale:1,editAngle:0},data.world?.[o.id])
  if(o.deleted){
   scene.remove(item.m);items.pop()
   for(const s of walls){const i=solids.indexOf(s);if(i>=0)solids.splice(i,1)}
   return
  }
  buildings.set(lot,{o,modelId:kind,entrance:kind==='school'?{offset:SCH_CX-ENV_SCH_DOOR_X,d:SCH_W}:null,parcel:true,landmark:true,lift,label:o.name,items:[item],walls,bounds:new T.Box3()})
 }
 meetingHome()
 school()
 landmark('school')
 // A single lobby print supplies both the fixed surround and the swinging
 // glass. Crop in drawing units so no handles or door outlines stay behind.
 function glazedPair(b,map,cx,cy,z,W,H,k,left,top,w,h,arcade){
  function cut(x,y,width,height,hinge=0){
   const pivot=x+(1-hinge)*width/2
   const geo=hinge?new T.BoxGeometry(width*k,height*k,.045).translate(hinge*width*k/2,0,-.0225)
    :new T.PlaneGeometry(width*k,height*k)
   const {position,uv}=geo.attributes
   for(let i=0;i<position.count;i++)uv.setXY(i,(pivot+position.getX(i)/k)/W,1-(y+height/2-position.getY(i)/k)/H)
   const m=part(b,geo,{map,alphaTest:.45},cx+(pivot-W/2)*k,cy+(H/2-y-height/2)*k,z)
   if(hinge){m.userData.hinge=hinge;m.name=b.name+' · glass door'}
  }
  cut(0,0,W,top)
  cut(0,top,left,h);cut(left+w,top,W-left-w,h)
  cut(0,top+h,W,H-top-h)
  cut(left,top,w/2,h,1);cut(left+w/2,top,w/2,h,-1)
  const span=w*k,base=cy+(H/2-top-h)*k
  roomPart(b,'Lobby reveal',cx,base,z,box=>{
   box(0,h*k/2,-1.64,span,h*k,.08,'#222b35')
   box(0,.02,-.82,span,.04,1.64,arcade?'#73534b':'#9b7a5a')
   box(0,h*k,-.82,span,.08,1.64,'#28313a')
   for(const sign of [-1,1]){
    box(sign*(span/2+.025),h*k/2,-.82,.05,h*k,1.64,'#36414a')
    const x=sign*.87
    if(arcade){
     box(x,.89,-1.55,.66,1.78,.12,'#141c29')
     box(x,1.59,-1.48,.53,.14,.04,sign<0?'#f3bf5c':'#8fd2c7')
     box(x,1.15,-1.48,.43,.33,.04,sign<0?'#609aaf':'#cc6852')
    }else{
     box(x,1.42,-1.55,.15,2.5,.1,'#a75b3e')
     box(x,1.98,-1.48,.36,.12,.06,'#f0d29a')
    }
   }
  })
 }
 // More-Plays Center. Local +Z faces the crossing at the end of Park West.
 {
  const {x,z}=arenaLot,b=group(),rust='#aa573d',deep='#673b32',frameColor='#324347'
  b.name='More-Plays Center'
  roomPart(b,'Weathering steel and glass',0,0,0,(beam,disk,add)=>{
   function tier(w,d,r,y,h,color,forward=0,opening=false){
    const a=w/2,v=d/2,s=new T.Shape()
    s.moveTo(-a+r,-v)
    if(y<0){ // Cut into the ground tier behind the center doors only.
     s.lineTo(-1.54,-v);s.lineTo(-1.54,1.7-v)
     s.lineTo(1.54,1.7-v);s.lineTo(1.54,-v)
    }
    s.lineTo(a-r,-v);s.quadraticCurveTo(a,-v,a,-v+r)
    s.lineTo(a,v-r);s.quadraticCurveTo(a,v,a-r,v)
    s.lineTo(-a+r,v);s.quadraticCurveTo(-a,v,-a,v-r)
    s.lineTo(-a,-v+r);s.quadraticCurveTo(-a,-v,-a+r,-v)
    if(opening){
     const eye=new T.Path()
     const inset=w>24.2 ? .06 : 0
     eye.absellipse(0,0,6.45+inset,2.86+inset,0,Math.PI*2,true,0)
     s.holes.push(eye)
    }
    add(new T.ExtrudeGeometry(s,{depth:h,curveSegments:8,bevelEnabled:false})
     .rotateX(-Math.PI/2).translate(0,y,forward),color)
   }
   tier(30,24,5,-2,6.38,'#69898d')
   beam(0,4.2,11.15,3.1,.36,1.7,frameColor)
   for(const side of [-1,1]){
    for(let i=-5;i<=5;i++)beam(15*side,1.25,i*1.36,.12,6.25,.11,frameColor)
    for(let i=-7;i<=7;i++)if(side<0||Math.abs(i)>1)beam(i*1.37,1.25,12*side,.1,6.25,.12,frameColor)
    beam(10*side,1.24,16,1.12,6.2,1.85,deep)
    beam(10*side,1.26,16.94,.93,6.18,.05,rust)
   }
   tier(30.7,24.7,5.6,4.38,2.78,deep)
   tier(30,24,5,7.16,1.14,'#719698')
   tier(30.7,24.7,5.6,8.30,2.8,deep)
   for(const base of [4.4,8.32]){
    for(let i=0;i<5;i++)tier(31,25,5.75,base+i*.55,.48,[rust,'#b76546','#a45239'][i%3])
   }
   tier(29.8,23.8,5.3,11.1,.23,pine)
   // Give the turf a steep shoulder so its near slope clears the steel lip
   // even at shoe height. Each mowing stripe shares its edge with the next.
   const turf=(a,t)=>{
    const curve=n=>Math.sign(n)*Math.pow(Math.abs(n),.76)
    const span=curve(Math.cos(a))
    return [14.83*curve(Math.sin(a)),11.32+6.8*span*curve(Math.sin(t)),11.83*span*curve(Math.cos(t))]
   }
   const bands=[[],[]],steps=24
   for(let i=0;i<steps;i++){
    const a=Math.PI*(i/steps-.5),next=a+Math.PI/steps
    for(let j=0;j<steps;j++){
     const t=Math.PI*j/steps,end=t+Math.PI/steps
     const A=turf(a,t),B=turf(next,t),C=turf(next,end),D=turf(a,end)
     bands[(i>>1)%2].push(...A,...B,...C,...A,...C,...D)
    }
   }
   bands.forEach((points,i)=>{
    const patch=new T.BufferGeometry()
    patch.setAttribute('position',new T.Float32BufferAttribute(points,3))
    patch.computeVertexNormals()
    add(patch,i?'#a3bc5d':'#91ad56')
   })
   // Sparse three-blade tufts give the skyline a hand-drawn edge.
   for(let i=0;i<84;i++){
    const a=2.72*((i*.618034)%1-.5),t=.15+2.84*((i*.414214+.17)%1)
    const [x,y,z]=turf(a,t)
    for(let blade=-1;blade<=1;blade++){
     const h=.34+.14*Math.sin(i*13+blade*3)
     add(new T.ConeGeometry(.088,h,4).rotateZ(-blade*.52)
      .translate(x+blade*.12,y+h*.24,z),i%3?'#617f41':'#d2d873')
    }
   }
   // Carry the skylight through every layer, including the underside.
   tier(24,10,3,4.14,2.57,deep,16,true)
   for(let i=0;i<4;i++)tier(24.22,10.22,3.11,4.33+i*.58,.51,i%2?rust:'#bd6a49',16,true)
   tier(24.1,10.1,3,6.71,.11,'#d88859',16,true)
  })
  // Condensed athletic capitals drawn for the width of the steel brow.
  const letters={
   M:'M0 60V0L14 35L28 0V60',O:'M13 0Q26 0 26 13V47Q26 60 13 60Q0 60 0 47V13Q0 0 13 0Z',
   R:'M0 60V0H12Q26 0 26 15Q26 31 12 31H1M12 31L27 60',
   E:'M23 0H0V60H23M0 29H19','-':'M0 31H17',
   P:'M0 60V0H12Q26 0 26 16Q26 33 12 33H0',L:'M0 0V60H22',
   A:'M0 60L12 0H17L29 60M5 43H24',Y:'M0 0L14 32L28 0M14 32V60',
   S:'M25 12Q25 0 13 0Q0 0 0 13C0 28 26 32 26 47Q26 60 13 60Q0 60 0 48',
   C:'M26 13Q26 0 13 0Q0 0 0 13V47Q0 60 13 60Q26 60 26 47',
   N:'M0 60V0L26 60V0',T:'M0 0H28M14 0V60'
  }
  const title='MORE-PLAYS CENTER'
  const starts=[0,46,90,134,174,209,253,289,329,373,0,444,487,527,570,615,655]
  const type=[...title].map((ch,i)=>ch===' '?'':g(line(letters[ch],i<10?11.5:9,arenaIvory),starts[i]+147,40,1,[0,-.6,.3][i%3])).join('')
  const crest=arenaCrest.filter(a=>a[4]!==false).map(([d,f,k,w])=>p(d,f||'none',w,k)).join('')
  const sign=rect(65,17,782,106,arenaInk,0,14)+rect(67,23,774,94,'none',3,9,arenaIvory)+type+crest
  panel(b,0,5.45,21.14,17,2.8,tex(doc(sign,850,140,2)))
  const lobby=times(12,i=>g(box(0,0,75,220,i%3?'#88a5a4':'#779499',4,frameColor)+
   line('M12 54l26 -30M20 62l11 -12',3,glass)+line('M0 82H75',5,frameColor)+
   (i%4===1||i%4===2?box(2,87,71,132,'#415659',5)+box(9,95,57,92,'#658584',3)+
    line('M9 151h57',5,paper):''),75*i,0))
  glazedPair(b,tex(doc(lobby,900,220,2)),0,1.85,12.09,900,220,.02,375,87,150,132,false)
  carrollVenue(T,b,c,'arena')
  put(b,x,H(x,z)+SWALK_LIFT,z,0,190,0,30,24)
  items.at(-1).cullSphere=new T.Box3().setFromObject(b).getBoundingSphere(new T.Sphere())
 }
 landmark('arena')
 // Prospect Cinema shares its art and projecting marquee with the editor.
 {
  const {x,z,w:d,d:w}=cinemaLot,b=group(),unit=d/242
  b.name='Prospect Cinema'
  buildingFooting(b,d,w,1.5)
  block(b,0,149*unit,-1.45,d,298*unit,w-2.9,'#af795c')
  makeCornerFront(b,{artId:'movies',tone,kit:kits.movies,w:d,d:w,x:0,z:0},texture,0,frame,true)
  const brick=box(0,0,210,300,'#ae785b',4)+times(3,i=>box(9+66*i,27,60,178,'#936049',3)+box(11+66*i,30,56,170,'#b57d61',1))+
   times(14,i=>line('M'+(17+i*31%164)+' '+(40+i*43%156)+'h14m-8 0v5',1.4,brown))+
   box(0,213,210,87,'#334540',3)+times(5,i=>box(6+40*i,235,36,61,glass,3)+line('M'+(24+i*40)+' 235v61',2))
  const wallArt=tex(doc(brick,210,300,2))
  for(const s of [-1,1])panel(b,s*(d/2+.015),149*unit,-.1,w-.2,298*unit,wallArt,s*Math.PI/2)
  carrollVenue(T,b,c,'cinema')
  put(b,x,H(x,z)+.092,z,0,160,0,d,w)
 }
 landmark('cinema',.092)
 // Carroll Street arcade. Forty drawing units per world unit. The glazed
 // entrance sits left of center, in line with the arcade's own doorway.
 {
  const {x,z,w,d}=arcadeLot,b=group(),slate='#475364',dark='#242b36',milk='#ffefd1',rust='#98563e',aqua='#78bdba'
  b.name='Arcade'
  buildingFooting(b,w,d,1)
  block(b,0,3,-1.03,w,6,d-2.06,slate)
  function brick(width){
   return rect(0,0,width,240,slate,0)+times(24,j=>g(
    line('M0 0h'+width,1,'#37404d')+times(Math.floor(width/23),i=>
     g(line('M0 0v10',1,'#37404d')+((i*5+j*3)%13<2?rect(1,1,21,8,(i+j)%2?'#515f70':'#414c5c',0):''),i*23+(j%2)*11,0)),0,10*j))
  }
  for(const s of [-1,1])panel(b,5.015*s,3,-.2,7.6,6,tex(doc(brick(304),304,240,2)),s*Math.PI/2)
  panel(b,0,3,-4.015,w,6,tex(doc(brick(400),400,240,2)),Math.PI)
  const rays=times(7,i=>g(line('M0 -7V-18',i%2?1.5:3,milk),200,23,1,22*(i-3)))
  const sign=rays+label('ARCADE',200,28,29,milk,3.9)+label('ARCADE',200,28,29,slate,1.35)+
   line('M109 65H291',2,milk)+times(2,i=>g(line('M-25 0H25M-17 6H17',2,'#b4b8b9')+e(0,-9,3,3,milk),57+i*286,40))
  const side=box(289,84,101,56,dark,3)+rect(292,87,95,50,'#a18165',0)+
   rect(292,87,95,30,'#5b5354',0)+line('M292 118h94',3,dark)+times(12,i=>line('M'+(295+i*8)+' 86v52',2.3,dark))+
   box(284,140,111,6,slate,2)+box(289,157,48,83,dark,2)+box(292,160,42,79,'#969794',1.8)+
   line('M295 235v-72h36',1.5,'#cec4ae')+box(304,217,19,4,sand,1)+e(328,204,2.5,2.5,ink)+
   box(242,155,19,16,'#b1aca2',1.5)+times(4,i=>line('M245 '+(159+3*i)+'h13',1,dark))+
   line('M367 239v-24h8v-13',4,dark)
  const front=brick(400)+sign+side+line('M0 79h400',4,dark)+times(50,i=>line('M'+(4+i*8)+' 70v8',1.3,dark))
  // Use three crops of the same brick courses around a true recess.
  function wall(x0,y0,width,height){
   block(b,(x0+width/2-200)/40,6-(y0+height/2)/40,3.8,width/40,height/40,.4,dark)
   panel(b,(x0+width/2-200)/40,6-(y0+height/2)/40,4.02,width/40,height/40,tex(doc(g(front,-x0,-y0),width,height,3)))
  }
  wall(0,0,400,81);wall(0,81,24,159);wall(200,81,200,159)
  block(b,0,6.03,0,10.22,.18,8.2,dark)
  block(b,0,6.13,0,10.25,.08,8.22,'#ab9985')
  block(b,0,4.03,4.055,10.06,.09,.16,dark)
  block(b,-2.2,.015,3.83,4.4,.04,.45,'#b6a68c')
  const glassArt=rect(0,0,176,159,dark,0)+rect(5,5,166,149,'#577178',0)+
   p('M5 5H166L5 121Z','#78969b',0)+line('M9 33L31 10M21 32L37 16M124 88l36 -36M146 80l14 -14',3,'#afceca')+
   times(2,i=>g(box(0,0,28,110,rust,2)+box(3,4,22,77,'#40545b',2)+box(3,87,22,19,dark,2)+
    box(6,22,16,19,dark,1)+e(14,32,5,5,i?aqua:yellow),i?144:4,44))+
   times(2,i=>g(box(0,0,55,112,rust,2)+box(5,5,45,84,'#415761',2)+box(5,94,45,13,dark,2)+
    line('M10 35L30 14M20 36l10 -11',2.4,'#8db0b2')+box(i?7:42,52,5,21,sand,2),33+55*i,44))+
   line('M3 42H173M88 4V42',5,ink)+line('M3 42H173M88 4V42',2.2,rust)+
   box(102,84,31,15,dark,1)+label('OPEN',117,88,7,aqua,2)
  glazedPair(b,tex(doc(glassArt,176,159,3)),-2.2,1.99,3.63,176,159,.025,33,44,110,112,true)
  carrollVenue(T,b,c,'arcade')
  put(b,x,H(x,z)+SWALK_LIFT,z,0,160,0,w,d)
 }
 landmark('arcade')
 for(const [lot,r] of buildings)registerBuilding(lot,r)
 function driveProp(id,x,z,scale,angle=0){
  const m=instance(id,()=>blockFixture(T,streetModel3(T,id,{tone}),id,c))
  m.name=id;m.scale.setScalar(scale)
  put(m,x,surfaceY(x,z),z,angle,id==='parkPier'?155:90,.4)
 }
 for(const side of [-1,1]){
  driveProp('parkPier',parkMouth.x,parkMouth.z+side*5.1,.04)
  for(const d of [6.7,7.6])driveProp('parkStone',parkMouth.stoneX,parkMouth.z+side*d,.04)
 }
 for(const i of [19,34,49]){
  const row=driveRows[i],[x,z]=row.offset(-row.half-.72)
  driveProp('parkLight',x,z,.024,Math.atan2(z-row.z,row.x-x))
  solids.push({x,z,r:.22})
 }
 for(const [x,z,v] of [[91,-75,0],[105,-71,3],[112,-85,5],[117,-62,0],[111,-57,4],[115,-55.7,1],[115,-80,3],[110,-84,5]]){
  tree(x,z,v,1.12,H(x,z),true)
  solids.push({x,z,r:.32})
 }
 function prop(id,x,z,angle,scale,y,opts={},key=id){
  if(opts.fixtureKit)key+=':'+JSON.stringify(opts.fixtureKit)
  const m=instance('fixture:'+key,()=>{
   const model=streetModel3(T,id,{tone,...opts})
   return blockFixture(T,model,id,c)
  })
  m.scale.multiplyScalar(scale)
  // Fit rigid fixtures at their wheels, feet or base after any move, turn or resize.
  const contacts=id==='bike'?[36,0,0]:id==='weekly'?[23,13.5,0]:id==='barrier'?[42,25,0]:id==='steam'?[17,17,0]:
   id==='pretzelCart'||id==='iceCreamCart'?[54,23,.8]:null
  if(contacts){
   const [halfWidth,halfDepth,bottom]=contacts
   m.userData.fitGrade=(px,pz,yaw)=>{
    const sx=halfWidth*m.scale.x,sz=halfDepth*m.scale.z,cos=Math.cos(yaw),sin=Math.sin(yaw)
    const height=(u,v)=>surfaceY(px+u*cos+v*sin,pz+v*cos-u*sin,true)
    const a=height(-sx,-sz),b=height(sx,-sz),d=height(-sx,sz),e=height(sx,sz)
    m.rotation.set(sz?Math.atan2(a+b-d-e,4*sz):0,yaw,Math.atan2(b+e-a-d,4*sx),'YXZ')
    m.position.y=(a+b+d+e)/4-bottom*m.scale.y
   }
  }
  return put(m,x,y,z,angle,id==='plane'||streetKit.defs[id].layer==='Trees'?63:44,streetKit.defs[id].layer==='Trees'?.72:id==='guard'?.86:.21)
 }
 // Procedural props need stable addresses independent of the current pose.
 function scenery(slot,id,x,z,angle,scale,foot,details={},height=surfaceY(x,z)){
  const base=fixture(slot,id,x,z,tone,foot?.r??streetKit.defs[id].r,{fixtureScale:scale,...details})
  const o=data.world?.[base.id]||base
  if(o.deleted)return
  // Use the ground-level dimensions of the model, before the editor scale.
  const box={planter:[56,21],chair:[22,27],shrub:[61,32]}[id]
  if(box)foot={hx:box[0]*scale,hz:box[1]*scale,baseAngle:angle}
  if(id==='pot'||id==='tub')foot={r:(id==='pot'?25:35)*scale}
  const solid=foot&&{...foot,x:o.x,z:o.z}
  if(solid)solids.push(solid)
  if(o.edition!=null){
   const i=o.edition
   const m=instance('fixture:news'+i,()=>{
    const model=streetModel3(T,'newsBox',{edition:i,tone})
    return blockFixture(T,model,'newsBox',c)
   })
   m.name='Paper stand';m.scale.setScalar(scale)
   put(m,o.x,surfaceY(o.x,o.z)-.012,o.z,angle,42,.31)
  }else prop(id,o.x,o.z,angle,scale,o.x===x&&o.z===z?height:surfaceY(o.x,o.z),{fixtureKit:o.fixtureKit})
  registerEditable(o,solid,[items.at(-1)])
 }
 // Dog beach furniture and the small copse joining the eastern woods.
 for(const [i,[x,z]] of [[118,18.4],[118.1,25.2]].entries())
  scenery(147100+i,'bench',x,z,0,1/56,{hx:1.05,hz:.34,h:.76},{editAngle:90})
 for(const [i,[name,x,z]] of [
  ['plane',116,17],['ginkgo',116.6,27.2],['pear',122,29.9],['plane',127,31.7],
  ['pear',134,31],['ginkgo',139,29],['plane',141,25],['pear',141,19],
  ['plane',138,15],['spruce',131,13.6],['pear',124,14]
 ].entries())scenery(147110+i,name,x,z,i*.84,.021,{r:.32},{layer:'Trees'})
 // Stable slots keep each market fixture independently editable.
 for(const [i,[kind,side,z]] of [['cart',-1,112.55],['pretzelCart',-1,120.9],['iceCreamCart',1,126.5]].entries()){
  scenery(145000+i,kind,canal.x+side*5.38,z,0,1/56,{hx:1.36,hz:.49},{editAngle:side<0?90:270})
 }
 for(const [i,[side,z]] of [[1,109],[-1,130],[1,151],[-1,155]].entries()){
  const x=canal.x+side*5.68
  scenery(145010+i,'bench',x,z,0,1/56,{hx:1.05,hz:.34,h:.76},{editAngle:side<0?90:270})
  scenery(145020+i,'lantern',x,z-1.58,0,1/56,{r:.14})
  scenery(145030+i,'pot',x,z+1.65,0,.014,{r:.24})
 }
 for(const [i,[x,z]] of [[capeX-3,154],[capeX+6,168],[capeX+23,168]].entries()){
  scenery(100+i*2,'parasol',x,z,0,.014,{r:.05})
  scenery(101+i*2,'chair',x+.61,z-.18,.45,.013,{r:.24,h:.53})
 }
 // Small groups on the curb side, clear of crossings, hydrants and tree wells.
 for(const [a,side,street] of [[0,1,1],[1,-1,2],[2,1,3],[1,1,4]]){
  const x=AVE[a]+side*(RD_HALF_A+.39)
  const slot=200+street*3
  const saved=[0,1,2].map(i=>data.world?.[fixtureId(slot+i)]).find(Boolean)
  for(const offset of saved?[saved.rowOffset]:[7,10,13,16,19]){
   const z=SZ[street]+(street===4?-offset:offset)
   if(!saved&&[-1,0,1].some(i=>blocked(x,z+i*.62,.44)||blocked(x+side*.85,z+i*.62,.32)))continue
   for(let i=0;i<3;i++){
    scenery(slot+i,'news',x,z+(i-1)*.62,side*Math.PI/2,.0116,{hx:.23,hz:.275,h:1.12},{edition:i,rowOffset:offset})
   }
   break
  }
 }
 const grade=(x,z)=>H(x,z)+SWALK_LIFT
 function tree(x,z,v,s,y,park=false,batched=true){
  if(TREEHOUSE.pit&&x===TREEHOUSE.pit[0]&&z===TREEHOUSE.pit[1]){
   const home=streetModel3(T,'treehouse',{tone})
   home.name='treehouse'
   TREEHOUSE.portal={leaves:[home.getObjectByName('Treehouse door')]}
   home.scale.setScalar(.016)
   TREEHOUSE.m=put(home,x,TREEHOUSE.y0,z,Math.PI/2,100,.52)
   return
  }
  const id=districtTrees[v]
  const crown=prop(id,x,z,x*4+z*7,s*(v===6?.013:.01785),y-.035)
  crown.userData.streetTree=true
  if(batched&&['plane','sycamore','ginkgo','pear','blossom'].includes(id)){
   const item=items.at(-1)
   item.distantTree=instance('distant-'+id,()=>blockFixture(T,streetModel3(T,id,{tone,distant:true}),id,c,globalThis.worldShadows,true))
   // Both models come sized for the species. The nested one inherits that
   // scale, the street/park size and any editor adjustments from the crown.
   item.distantTree.scale.setScalar(1)
   crown.add(item.distantTree)
  }
  if(v===1&&!park)prop('guard',x,z,furnFacing(x,z,0),.011,y)
 }
 // Separate seed keeps the treeline stable without changing the town's layout.
 const woods=window.hudWoods=[]
 let groveSeed=78523
 const groveRandom=()=>((groveSeed=groveSeed*16807%2147483647)-1)/2147483646
 function woodland(from,to,edge,across,direction=1,rows=5){
  for(let row=0;row<rows;row++){
   for(let t=from+groveRandom()*4;t<to;t+=4.4+groveRandom()*3.1){
    const depth=3.5+row*5.6+groveRandom()*2.5+1.4*Math.sin(t*.13)
    const x=across?t:edge+direction*depth,z=across?edge-direction*depth:t
    if(inWater(x,z)||inBeach(x,z)||onPier(x,z)||x<WEST_WATER_X+5||z>GROUND_Z1-7)continue
    const mix=groveRandom()+.14*Math.sin(t*.16+row*.3)
    const id=mix<.28?'spruce':mix<.63?'plane':mix<.96?'pear':'ginkgo'
    const m=instance('grove-'+id,()=>blockFixture(T,streetModel3(T,id,{tone,grove:true,distant:true}),id,c,globalThis.worldShadows,true))
    const size=1.18+groveRandom()*.65+.14*row
    m.scale.multiplyScalar(.01785*size)
    m.scale.y*=.9+groveRandom()*.28
    m.name='Woodland '+id;m.userData.grove=true
    const yaw=groveRandom()*Math.PI*2
    if(northVenues.some(l=>Math.abs(x-l.x)<l.half+1.8&&z>l.z-l.depth-2))continue
    // Advance the seeded sequence first, leaving the rest of the trees in place.
    if(across&&edge===PARK_ZN-EDGE_GRASS_D&&Math.abs(x-BRIDGE_RAMP.x)<7)continue
    woods.push([x,z])
    put(m,x,H(x,z)-.05,z,yaw,148,.65)
    if(z>PARK_Z0&&x<WX1-2)solids.push({x,z,r:.23*size,rideSupport:'tree'})
   }
  }
 }
 woodland(WEST_FENCE_X,PARK_XW-3,PARK_ZN-EDGE_GRASS_D,true)
 woodland(PARK_XW-12,WX1+24,PARK_Z0,true)
 woodland(PARK_Z0,GROUND_Z1-7,WX1,false)
 // Return the woods around the exposed grass. Append runs to preserve the seeded skyline.
 woodland(CEM_X1+2,WX1+3,PARK_Z1+23,true,-1,5)
 woodland(PARK_Z0-4,PARK_ZN-EDGE_GRASS_D-23,PARK_XW,false,-1,4)
 const arena=northVenues[0]
 woodland(arena.x-arena.half-5,arena.x+arena.half+5,arena.z-arena.depth,true,1,4)
 treeSpots.forEach(([x,z],i)=>{
  const start=items.length
  const size=playTrees[i]?.parkSize
  if(size)playTreeSolids[i].r=(treeType[i]===6?.22:.30)*size
  tree(x,z,treeType[i],size||1,playTrees[i]?.extra||window.labWorld?.[playTrees[i]?.id]?surfaceY(x,z):grade(x,z),!!size)
  // The nearest left curb tree stands directly between the wire and the kid.
  // Cull it only for this shot. Preserve the tree, editor data and trunk collider.
  if(x>INTRO.wire.x&&x<INTRO.wire.x+2&&Math.abs(z-INTRO.wire.zc+3.25)<.35)
   for(let k=start;k<items.length;k++)items[k].m.userData.wireForeground=true
  if(playTrees[i]&&items[start]?.m!==TREEHOUSE.m&&!(Math.hypot(x-INTRO.nest?.tree.x,z-INTRO.nest?.tree.z)<.5))
   registerEditable(playTrees[i],playTreeSolids[i],items.slice(start))
 })
 // Resolve edits after the treehouse and nest have picked their original hosts.
 for(const {x,z,k,s,parcel,trunk} of SHEET_TREES){
  if(!parcel){tree(x,z,k,s,H(x,z),true);continue}
  const o={...parcel,...data.world?.[parcel.id]}
  if(o.deleted){
   const slot=solids.indexOf(trunk)
   if(slot>=0)solids.splice(slot,1)
   indexedSolids=-1
   continue
  }
  const start=items.length
  trunk.r=(o.v===6?.22:.30)*s
  const y=o.x===x&&o.z===z?H(x,z):surfaceY(o.x,o.z)
  tree(o.x,o.z,o.v,s,y,true)
  registerEditable(o,trunk,items.slice(start))
 }
 hudBase=null
 const nest=INTRO.nest
 const branch=streetModel3(T,'sycamore',{tone,nestBranch:true})
 branch.name='Pigeon nest · forked branch'
 branch.scale.setScalar(.01)
 put(branch,nest.tree.x,nest.y,nest.tree.z,0,63,2)
 function furnish(v,fi){const {x,z,ry,h}=fi
  const id=districtProps[v],scale=v.startsWith('lamp')?(h||3.6)/streetKit.defs[id].h:({wheeled:.012,trash:.012,recycle:.012,wire:.012,hydrant:.014,subway:.015,bike:.013})[v]||.0148
  const style=Math.abs(Math.round(x*17+z*23))%4
  const paper=v==='news'||v==='free'
  const assembly=playProps.get(fi)?.o.fixtureKit
  const m=prop(id,x,z,(paper||id==='subway')?ry:furnFacing(x,z,ry),scale,surfaceY(x,z)-(paper?0:.01),id==='bike'?{bikeStyle:style}:assembly?{fixtureKit:assembly}:{},id==='bike'?id+style:id)
  if(id==='subway')subwayOpening(m,{tone},x,z,m)
  if(playProps.has(fi)){
   const {o,solid}=playProps.get(fi)
   // Legacy street records describe only the flat sign or pipe. Include
   // the splayed feet and square plate when testing shoe contact.
   if(solid&&(id==='barrier'||id==='steam')){
    delete solid.r
    solid.hx=(id==='barrier'?51.5:17)*scale
    solid.hz=(id==='barrier'?29:17)*scale
    solid.baseAngle=o.editFacing?.[0]??m.rotation.y
   }
   registerEditable(o,solid,[items.at(-1)],fi)
  }
 }
 for(const [v,list] of Object.entries(FI))for(const fi of list)if(v!=='subway'||playProps.has(fi))furnish(v,fi)
 // A duplicated catalog object uses the same art, scale and guard as its source.
 // New objects draw individually until the next playtest rebuilds the batches.
 spawnDistrict=o=>{
  const {x,z,v}=o,start=items.length,isTree=o.layer==='Trees'
  const solid={x,z,...(isTree?{r:.2}:o.editFoot??{r:o.r})}
  solids.push(solid)
  if(isTree){
   if(o.parkSize)solid.r=(v===6?.22:.30)*o.parkSize
   tree(x,z,v,o.parkSize||1,surfaceY(x,z),!!o.parkSize,false)
   registerEditable(o,solid,items.slice(start))
  }else{
   const fi={x,z,ry:o.ry,h:o.h}
   ;(FI[v]??=[]).push(fi);playProps.set(fi,{o,solid});furnish(v,fi)
  }
  for(const item of items.slice(start)){
   item.parts=[]
   item.invalidateArea=invalidateArea
  }
  for(const item of items.slice(start))prepareItem(item)
  stats.objects=items.length
  invalidateArea()
 }
 for(const {id,x,z,dir,halfWidth,beach} of parkEquipment){
  if(id==='soccerGoal'){
   const m=instance(id,()=>blockFixture(T,streetModel3(T,id,{tone}),id,c))
   const angle=dir*Math.PI/2,scale=halfWidth/108
   m.name=id;m.scale.setScalar(scale)
   put(m,x,surfaceY(x,z),z,angle,62,halfWidth)
   // Fit the frame to the slope without tilting its posts.
   m.updateMatrix()
   const dx=(surfaceY(x+.5,z)-surfaceY(x-.5,z)),dz=(surfaceY(x,z+.5)-surfaceY(x,z-.5))
   m.matrix.elements[1]=scale*(dx*Math.cos(angle)-dz*Math.sin(angle))
   m.matrix.elements[9]=scale*(dx*Math.sin(angle)+dz*Math.cos(angle))
   m.matrixAutoUpdate=false
   continue
  }
  const hoop=id==='tubing',scale=hoop?3.05*BBM/119:1/60
  const setback=hoop?1.095*BBM-BB_POLE_A+9*scale:0
  const m=instance('park-'+id,()=>streetModel3(T,id,{tone,postZ:-setback/scale}))
  m.name=id;m.scale.multiplyScalar(scale)
  put(m,x+dir*setback,beach?surfaceY(x,z):parkY(x,z),z,dir*Math.PI/2,62,.4)
 }
 for(const {x,y,z} of mapPierLamps){
  prop('lamp',x,z,Math.PI,.016,y)
  solids.push({x,z,r:.13})
 }
 const signs={s01:'traffic',s02:'traffic',s03:'signal',s04:'stop',s05:'yield',s07:'oneway',s08:'noPark',s10:'cycle',s11:'bus'}
 function postedSign({slot,x,z,solid},id,angle,opts,key){
  const o=data.world?.[fixtureId(slot)]??fixture(slot,id,x,z,tone,solid.r,{fixtureScale:.016})
  if(o.deleted){
   const i=solids.indexOf(solid)
   if(i>=0)solids.splice(i,1)
   return
  }
  const y=o.x===x&&o.z===z?grade(x,z):surfaceY(o.x,o.z)
  // Stable corner addresses keep decals in place across saves and camera changes.
  // Each decorated sign shares one extra master with its matching siblings.
  if((id==='stop'||id==='yield'||id==='cycle')&&slot%5===1){
   opts={...opts,signSticker:true}
   key+=':sticker'
  }
  prop(id,o.x,o.z,angle,.016,y,o.fixtureKit?{...opts,fixtureKit:o.fixtureKit}:opts,key)
  solid.r=id==='traffic'?.205:id==='post'||id==='signal'?.11:.095
  registerEditable(id==='post'?{...o,street:opts.street,avenue:opts.avenue}:o,solid,[items.at(-1)])
 }
 for(const [key,list] of Object.entries(ENV_SIGN_I))for(const sign of list){
  const {x,z,dx,dz}=sign
  const id=signs[key],av=key==='s02'||key==='s05'||key==='s10'||key==='s03'&&dz!==0
  const angle=key==='s03'?Math.atan2(dx,dz):key==='s04'||key==='s01'?Math.PI/2:av?Math.PI:dx||dz?Math.atan2(dx,dz):furnFacing(x,z,0)
  const avenue=x>0?'PPW':'8 AVE'
  postedSign(sign,id,angle,{live:true,mast:key==='s02',avenue},(key==='s02'?key+avenue:key)+av)
 }
 for(const [key,m] of masters)if(/^s0[123]/.test(key)){
  for(const mesh of m.children){
   const mat=mesh.material,idx=['ee3938','ffc132','54cc80','fefcef','ff633b'].indexOf(mat?.color.getHexString())
   if(idx<0)continue
   const on=mat.color.clone()
   mapSignals.push(phase=>{
    const state=phase[key.endsWith('true')?'av':'st']
    if(idx>=3)mat.visible=idx===3?state==='G':state!=='G'
    else if('RYG'[idx]===state)mat.color.copy(on);else mat.color.setHex(0x493f37)
   })
  }
 }
 sigLampsUpdate()
 for(const sign of ENV_BLADES){
  const {ave,st}=sign
  const name=STREETS[SZ.indexOf(st)],street=(LABEL[name]||name+' St').toUpperCase(),avenue=['7 AV','8 AV','PPW'][AVE.indexOf(ave)]
  postedSign(sign,'post',0,{street,avenue},street+avenue)
 }
 window.districtStats={parcels:parcels.length,objects:items.length,templates:masters.size,signals:mapSignals.length}
 // Keep repeated static parts out of the scene graph. Build a visible instance
 // list per geometry. Mirrored drawing coordinates must retain their winding.
 const batches=new Map(),mirror=new T.Matrix4().makeScale(-1,1,1)
 for(const item of items){
  const root=item.m
  root.updateMatrixWorld(true)
  item.parts=[]
  root.traverse(o=>{
   if(!o.isMesh||o.material.isShaderMaterial)return
   // Keep hinged panels under their own parcel, outside the static batches.
   if(o.parent?.userData.hinge){item.hasDoor=true;return}
   if(o.userData.hinge){
    item.doorSite?.leaves.push(o)
    item.hasDoor=true
    return
   }
   const flipped=o.matrixWorld.determinant()<0
   const key=o.geometry.id+':'+o.material.id+':'+flipped
   if(!batches.has(key))batches.set(key,{o,flipped,size:0})
   const batch=batches.get(key)
   batch.size++
   let parent=o
   while(parent.parent&&parent.parent!==root)parent=parent.parent
   const matrix=o.matrixWorld.clone()
   if(flipped)matrix.premultiply(mirror)
   if(item.distantTree||item.house)batch.tiered=true
   item.parts.push({batch,matrix,far:item.distantTree?parent===item.distantTree:item.house&&parent===root.children[1]})
  })
 }
 // A shared pixel threshold gives the two versions complementary coverage,
 // including outlines. Keep opaque depth writes instead of sorting glass layers.
 const zoned=new WeakSet(),geometries=new WeakSet()
 function coverageShader(mat,uniform){
  mat.userData.zoneInk=true
  const prior=mat.onBeforeCompile,key=mat.customProgramCacheKey()
  mat.customProgramCacheKey=()=>key+(uniform?'|areaSingle':'|areaBatch')
  mat.onBeforeCompile=function(shader,renderer){
   prior.call(this,shader,renderer)
   if(uniform)shader.uniforms.zoneCover=uniform
   else shader.vertexShader='attribute float zoneAmount; varying float zoneCover;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    #ifdef USE_INSTANCING
     zoneCover=zoneAmount;
    #else
     zoneCover=1.0;
    #endif
   `)
   shader.fragmentShader=(uniform?'uniform':'varying')+' float zoneCover;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
    #include <clipping_planes_fragment>
    if(abs(zoneCover)<1.0){
     float grain=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))+.37));
     if(zoneCover<0.0 ? grain < 1.0+zoneCover : grain >= zoneCover)discard;
    }
   `).replace('#include <dithering_fragment>','#include <dithering_fragment>\nif(zoneCover>1.5)'+obstructionInk)
  }
  mat.needsUpdate=true
 }
 for(const batch of batches.values()){
  if(batch.size<2&&!batch.tiered)continue
  const {o,size,flipped}=batch,m=new T.InstancedMesh(o.geometry,o.material,size)
  if(geometries.has(m.geometry))m.geometry=m.geometry.clone()
  geometries.add(m.geometry)
  batch.cover=new T.InstancedBufferAttribute(new Float32Array(size),1).setUsage(T.DynamicDrawUsage)
  m.geometry.setAttribute('zoneAmount',batch.cover)
  if(!zoned.has(m.material)){coverageShader(m.material,null);zoned.add(m.material)}
  m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  if(flipped)m.scale.x=-1
  m.visible=false;m.count=0
  batch.mesh=m;batch.slots=[];scene.add(m)
 }
 for(const item of items){
  const remove=[]
  item.m.traverse(o=>{if(o.isMesh&&!o.userData.hinge&&!o.parent?.userData.hinge&&batches.get(o.geometry.id+':'+o.material.id+':'+(o.matrixWorld.determinant()<0))?.mesh)remove.push(o)})
  for(const o of remove)o.parent.remove(o)
  if(!item.hasDoor&&item.parts.length&&item.parts.every(p=>p.batch.mesh)&&!item.m.children.some(o=>o.material?.isShaderMaterial))scene.remove(item.m)
 }
 // Three zones share one authoritative map. Keep collision, story state and
 // shared art independent from the lifetime of individual render instances.
 const used=[],spare=[],nearby=[],stats=window.districtStats,travel=8,lead=4
 let centerX=Infinity,centerZ=Infinity
 function invalidateArea(){centerX=Infinity}
 function wake(item){
  if(!item.cold)return
  item.cold=false
  if(item.loose){scene.add(item.m);detailControl.sync(item.m)}
  for(let i=0;i<item.parts.length;i++){
   const part=item.parts[i]
   part.matrix=(spare.pop()||new T.Matrix4()).fromArray(item.packed,16*i)
  }
 }
 function sleep(item){
  if(item.cold)return
  item.cold=true;item.m.visible=false
  if(item.loose)scene.remove(item.m)
  if(!item.parts.length)return
  item.packed??=new Float64Array(item.parts.length*16)
  for(let i=0;i<item.parts.length;i++){
   const part=item.parts[i]
   part.matrix.toArray(item.packed,16*i)
   if(part.batch.slots&&part.batch.slots[part.slot]===part.matrix)part.batch.slots[part.slot]=null
   if(spare.length<256)spare.push(part.matrix)
   part.matrix=null
  }
 }
 function prepareItem(item){
  item.invalidateArea=invalidateArea
  item.wakeForEdit=()=>wake(item)
  item.loose=item.m.parent===scene
  if(item.loose){
   item.cover={value:1}
   item.m.traverse(o=>{
    if(!o.isMesh||!o.material.isMeshBasicMaterial)return
    // A singleton may share its source material with other street props.
    if(zoned.has(o.material))o.material=o.material.clone()
    zoned.add(o.material);coverageShader(o.material,item.cover)
   })
  }
 }
 for(const item of items)prepareItem(item)
 function refreshArea(x,z){
  nearby.length=0
  for(const item of items){
   // Even at the very edge of this cache there is still a lead before
   // the first visible pixel. A teleport rebuilds synchronously before draw.
   const d2=(x-item.x)**2+(z-item.z)**2
   if(d2<=(item.range+travel+lead)**2){
    wake(item);nearby.push(item)
   }else sleep(item)
  }
  centerX=x;centerZ=z
  stats.active=nearby.length
  stats.dormant=items.length-nearby.length
 }
 // The segment runs from the player (origin) to the camera (dx,dz).
 // Projecting only the building centre onto it misses oblique corners.
 function blocksDistrictView(item,u,v,dx,dz,len){
  const {w,d,r,facing}=item
  if(!w){
   const f=Math.min(1,Math.max(0,(dx*u+dz*v)/len))
   const rx=f*dx-u,rz=f*dz-v
   return f>0&&rx*rx+rz*rz<r*r
  }
  // Parcel dimensions already follow the street. Undo just the editor rotation.
  if(facing){
   const c=Math.cos(facing),s=Math.sin(facing)
   const x=c*u-s*v,tx=c*dx-s*dz
   v=s*u+c*v;u=x
   dz=s*dx+c*dz;dx=tx
  }
  // Separating axes of the footprint and finite segment, without padding.
  // A corner touch alone leaves the facade solid. A camera inside always hits.
  if(Math.abs(2*u-dx)>=w+Math.abs(dx)||Math.abs(2*v-dz)>=d+Math.abs(dz))return false
  return (dx===0&&dz===0)||2*Math.abs(u*dz-v*dx)<w*Math.abs(dz)+d*Math.abs(dx)
 }
 const blend=T.MathUtils.smoothstep
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere()
 return ()=>{
  cam.updateMatrixWorld()
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  const dx=cam.position.x-P.x,dz=cam.position.z-P.z,len=dx*dx+dz*dz||1
  if((cam.position.x-centerX)**2+(cam.position.z-centerZ)**2>=travel*travel)refreshArea(cam.position.x,cam.position.z)
  stats.visible=stats.uploads=stats.close=0
  // Reset only batches used last frame. Sleeping items clear their own slots.
  for(const batch of used)batch.mesh.count=0
  const editing=window.labEditing
  for(const item of nearby){
   const {m,x,z,range,r,w,d,house,parts,cullSphere,distantTree}=item
   const u=x-P.x,v=z-P.z,dist=(dx-u)**2+(dz-v)**2
   m.visible=false
   const scale=distantTree?Math.max(1,m.scale.y/.01785):1
   const full=distantTree?18*scale:26
   if(dist<=full*full)stats.close++
   if(m.userData.wireForeground&&INTRO.cam&&!window.labEditing)continue
   if(m.userData.editHidden||dist>range*range)continue
   const grove=m.userData.grove
   sphere.center.set(x,m.position.y+(grove?8:w?4:2.5),z);sphere.radius=grove?11:w?Math.max(w,d)*.72+4:6
   if(!frustum.intersectsSphere(cullSphere||sphere))continue
   const blocked=!editing&&!m.userData.isPerson&&blocksDistrictView(item,u,v,dx,dz,len)
   // During a stoop trick, clear the foreground trunk instead of stippling it over the board.
   if(blocked&&m.userData.streetTree&&globalThis.WARDROBE?.ride?.skating?.clearance?.y>.05)continue
   m.visible=true;stats.visible++
   const distance=Math.sqrt(dist)
   // A five-unit blend hides the silhouette swap. Fade the final model
   // entirely before eviction, even on long sightlines down the avenues.
   const mix=editing?0:(house||distantTree)?blend(distance,full,full+5):0
   const edge=editing?1:1-blend(distance,range-Math.min(10,range*.16),range)
   // Signed coverage occupies [-1,1]. Reserve 2 for a foreground obstruction.
   const nearCover=blocked?2:Math.fround((1-mix)*edge),farCover=Math.fround(-mix*edge)
   if(item.cover)item.cover.value=blocked?2:edge
   for(const part of parts){
    const {batch,matrix,far}=part
    if(!batch.mesh)continue
    const amount=far?farCover:nearCover
    if(!amount)continue
    // Stable slots retain GPU data while walking. Edits invalidate the
    // cached identities even when the same matrix was mutated in place.
    const q=batch.mesh,i=q.count++
    if(!q.visible){q.visible=true;used.push(batch)}
    if(batch.cover.array[i]!==amount){
     batch.cover.array[i]=amount;batch.fadeDirty=true
    }
    if(batch.slots[i]!==matrix){
     part.slot=i;batch.slots[i]=matrix;q.setMatrixAt(i,matrix);batch.dirty=true
    }
   }
   if(house){m.children[0].visible=mix<1;m.children[1].visible=mix>0}
  }
  let retained=0
  for(const batch of used){
   const mesh=batch.mesh
   mesh.visible=mesh.count>0
   if(mesh.visible)used[retained++]=batch
   if(batch.slots.length>mesh.count)batch.slots.length=mesh.count
   if(batch.fadeDirty){batch.cover.needsUpdate=true;batch.fadeDirty=false}
   if(batch.dirty){
    mesh.instanceMatrix.needsUpdate=true
    batch.dirty=false;stats.uploads++
   }
  }
  used.length=retained
 }
}
