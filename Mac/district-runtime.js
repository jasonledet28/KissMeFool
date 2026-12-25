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
 function dressWindows(parent,id,kit,lot){
  // Sample the real recesses so alternate entries and custom kits stay aligned.
  const h=streetKit.defs[id].h,seed=Math.abs(Math.round(97*lot.x+173*lot.z))
  const choices=windows.get(id).filter(q=>q.acClear&&q.r-q.x>=40&&
   (q.b>h-159||kit.escape==='off'||q.r<kit.railX-4||q.x>kit.railX+124))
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
 function house(id,kit,far){
  const b=group(),h=streetKit.defs[id].h,roof=h-kit.roofY
  const img=side=>tex(doc(streetKit.facade(id,tone,side,true,3,false,frame,null,kits[id]),256,h,1.5))
  block(b,0,roof*k/2,-.12,W-.026,roof*k,D-.27,c[kit.wall])
  plainSides(b,W,D,roof*k,c[kit.wall])
  panel(b,0,h*k/2,-D/2,W*256/242,h*k,img('rear'),Math.PI)
  if(far)panel(b,0,h*k/2,D/2,W*256/242,h*k,img(false))
  else{
   windows.set(id,makeCornerFront(b,{artId:id,tone,kit:kits[id],w:W,d:D,x:0,z:0},texture,0,frame,true))
   if(kit.escape!=='off'){
    const rails=streetModel3(T,'escape',{floors:kit.rows,pitch:kit.pitch,tone})
    rails.scale.setScalar(k)
    rails.position.set((kit.railX-68)*k,(h-kit.top+10-kit.rows*kit.pitch)*k,D/2+.01)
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
  const x=front-nx*.25,z=mid+(.7+span-.3)/2
  const rail=group()
  rail.position.set(x,H(x,z),z);rail.rotation.y=nx*Math.PI/2
  lot.grp.add(rail)
  panel(rail,0,1.26,.036,1.16,1.015,tex(details.board))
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
 const prior=globalThis.STOOP_FIELD
 globalThis.STOOP_FIELD=(x,z)=>{
  for(const a of stairs.get(cell(x,z))||[]){
   const dx=x-a.x,dz=z-a.z,u=(dx*a.nx+dz*a.nz)/k
   if(u>=0&&u<=85&&Math.abs(dx*a.nz-dz*a.nx)<a.half)return a.y+k*9*(u<30?6:Math.max(1,5-Math.floor((u-30)/11)))
  }
  return prior?prior(x,z):null
 }
 function railing(x,z,ux,uz,w,h,lift=SWALK_LIFT-.015){
  const m=instance('fence',()=>streetModel3(T,'fence',{tone}))
  m.scale.set(w/132,h/63,.012)
  put(m,x,H(x,z)+lift,z,Math.atan2(-uz,ux),42,w/2)
  const dx=ux*w/2,dz=uz*w/2
  // Shear the rails with the slope without leaning the uprights.
  m.updateMatrix()
  m.matrix.elements[1]=(H(x+dx,z+dz)-H(x-dx,z-dz))/132
  m.matrixAutoUpdate=false
 }
 for(const a of districtRails)railing(a.x,a.z,a.ux,a.uz,a.w,a.h,a.lift)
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
  for(const i of [-2,0,2])for(const j of [-2,0,2]){
   const key=cell(a.x+i,a.z+j)
   if(!stairs.has(key))stairs.set(key,[])
   const list=stairs.get(key);if(!list.includes(a))list.push(a)
  }
 }
 const parcels=lots.concat(EDGE_LOTS)
 const towerLot=EDGE_LOTS.filter(l=>l.z>GZ1&&l.nz===-1&&l.x<PIER.x).sort((a,b)=>Math.abs(a.x-PIER.x+16)-Math.abs(b.x-PIER.x+16))[0]
 const cartStreets=new Set()
 let salePlaced=false
 for(const l of parcels){
  const id=districtLot(layoutByKey.get(l.source)||l),kit=streetKit.building(id,kits[id],frame)
  const {x,z,nx,nz,w,d}=l,fw=nz?w:d,depth=nz?d:w,angle=Math.atan2(nx,nz)
  const fx=x+nx*depth/2,fz=z+nz*depth/2,y=H(fx,fz)+SWALK_LIFT+.015
  const b=group()
  for(const far of [false,true])b.add(instance(id+far,()=>house(id,kit,far)))
  if(kit.home)dressWindows(b.children[0],id,kit,l)
  b.scale.set(fw/W,1,depth/D)
  put(b,x,y,z,angle,158,0,w,d)
  items.at(-1).house=true
  const base=layoutByKey.get(l.source)
  if(l.editId&&base){
   const o={...base,id:l.editId,index:mapBase.lots.indexOf(base),source:l.source,layer:'Buildings',...data.world?.[l.editId],x,z}
   buildings.set(l,{o,parcel:true,label:streetKit.defs[id].name,items:[],walls:[],bounds:new T.Box3()})
   attach(l,items.at(-1),parcelSolids.get(mapKey(x,z)))
  }
  if(l===towerLot){
   const tower=streetModel3(T,'glassTower',{tone})
   tower.name='Stained glass water tower';tower.scale.setScalar(.033)
   put(tower,x,y+(streetKit.defs[id].h-kit.roofY)*k,z+depth*.24,.18,148,.1)
  }
  if(kit.home){
   const mid=(kit.entry==='right'?65:-70)*fw/242,half=38*fw/242
   const opposite=mid>0?-1:1,span=fw/2+Math.abs(mid)-half-.32
   const shift=opposite*(fw/2-span/2-.04),rx=fx+nz*shift+nx*(FACE-.1),rz=fz-nx*shift+nz*(FACE-.1)
   railing(rx,rz,nz,-nx,span,.66)
   solids.push({x:rx,z:rz,hx:nz?span/2:.05,hz:nz?.05:span/2,h:.66+SWALK_LIFT})
   attach(l,items.at(-1),solids.at(-1))
   const sx=rx,sz=rz+nz*.36
   if(!salePlaced&&nz&&Math.abs(fz-zOf('1st'))<7&&Math.abs(x-AVE[1])<36&&span>1.8&&!blocked(sx,sz+nz*.6,.38)){
    const sale=streetModel3(T,'stoopSale',{tone})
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
   const a={x:fx+mid*nz,z:fz-mid*nx,y,half,nx,nz}
   indexStep(a)
   if(buildings.has(l))buildings.get(l).step=a
   for(const s of [-half,half])solids.push({x:a.x+nz*s+nx*42*k,z:a.z-nx*s+nz*42*k,hx:nz?.026:42*k,hz:nz?42*k:.026})
   attach(l,null,solids.at(-2));attach(l,null,solids.at(-1))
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
   solids.push({x,z,hx:ux?w/2:.045,hz:uz?w/2:.045,h:.94})
  }
  fence(l.x,end,1,0,l.w)
  for(const x of [l.x-l.w/2,l.x+l.w/2]){
   const key=x.toFixed(3)
   if(dividers.has(key))continue
   dividers.add(key);fence(x,back+len/2,0,1,len)
  }
  let yardSlot=1000+i*2
  const plant=(id,dx,dz,r,scale)=>{
   const x=l.x+dx,z=back+dz
   scenery(yardSlot++,id,x,z,r,scale,null,{},H(x,z)+ENV_YARD_LIFT)
  }
  plant(['planter','pot','shrub','tub'][i%4],i%2?1.1:-1.1,1.04,i*.57,.013)
  if(i%3===0)plant('chair',.24,1.7,-.45,.014)
  else if(i%3===1)plant('pot',-1.22,1.92,.15,.011)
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
 for(const [lot,r] of buildings){
  const {o,step,bounds}=r
  const height=(x,z)=>H(x+lot.nx*lot.dep/2,z+lot.nz*lot.dep/2)+SWALK_LIFT+.015
  for(const item of r.items)bounds.expandByObject(item.m)
  r.safe=p=>!r.walls.some(s=>hits(P.x,P.z,{...s,x:s.x+p.x-o.x,z:s.z+p.z-o.z},.28))
  r.move=p=>{
   const dx=p.x-o.x,dz=p.z-o.z,dy=height(p.x,p.z)-height(o.x,o.z)
   Object.assign(o,p);lot.x=o.x;lot.z=o.z
   for(const s of r.walls){s.x+=dx;s.z+=dz}
   if(step){
    for(const list of stairs.values()){
     const i=list.indexOf(step);if(i>=0)list.splice(i,1)
    }
    step.x+=dx;step.z+=dz;step.y+=dy;indexStep(step)
   }
   bounds.makeEmpty()
   for(const item of r.items){
    const {m}=item
    const move=new T.Vector3(dx,dy,dz)
    item.x+=dx;item.z+=dz
    if(item.annex){
     const a=item.annex
     a.x=item.x;a.z=item.z;a.y=H(a.x,a.z);move.y=a.y-m.position.y
    }
    if(!m.matrixAutoUpdate)move.y=H(item.x,item.z)+SWALK_LIFT-.015-m.position.y
    m.position.add(move)
    if(!m.matrixAutoUpdate)m.matrix.setPosition(m.position)
    m.updateMatrixWorld(true)
    for(const {matrix,batch} of item.parts||[]){
     const e=matrix.elements
     e[12]+=batch.flipped?-dx:dx;e[13]+=move.y;e[14]+=dz
    }
    item.editBox.translate(move);bounds.union(item.editBox)
   }
  }
  for(const item of r.items)item.editBox=new T.Box3().setFromObject(item.m)
  editableObjects.set(o.id,r)
 }
 // Landmark entrances follow the gates and play-space boundaries.
 function landmark(school){
  const x=school?SCH_CX:CH_CX,z=school?SCH_CZ:CH_CZ,w=school?SCH_L:CH_X1-CH_X0,d=school?SCH_W:CH_Z1-CH_Z0
  const b=group(),h=school?9:10,color=school?brown:sand
  const win=school?box(0,0,33,44,glass)+line('M16 1V44M1 17H33',2)+box(-3,44,39,4,paper,2):
   p('M0 76V22Q0 9 16 0Q32 10 32 22V76Z',denim)+line('M16 3V75M1 27H31M1 52H31',2,paper)+e(16,17,5,5,yellow,2)
  const wall=box(2,2,796,266,color,5)+times(11,i=>g(times(school?3:2,j=>g(win,0,j*(school?75:103))),28+71*i,32))+box(0,0,800,14,paper)+box(0,254,800,16,ink)
  const face=tex(doc(wall,800,270,2))
  buildingFooting(b,w,d,2)
  block(b,0,h/2,0,w,h,d,color)
  for(const s of [-1,1]){
   panel(b,0,h/2,s*(d/2+.02),w,h,face,s===1?0:Math.PI)
  }
  block(b,0,h,0,w+.2,.24,d+.2,ink)
  const u=school?SCH_CX-ENV_SCH_DOOR_X:0,tall=school?10:14
  buildingFooting(b,6,2.2,2,u,d/2-.6)
  block(b,u,tall/2,d/2-.6,6,tall,2.2,color)
  const entry=box(2,2,176,354,color,4)+box(0,0,180,12,paper)+box(8,191,164,41,paper)+label(school?'P S 112':'CHAPEL',90,200,21)+times(2,i=>g(box(0,0,46,119,pine)+box(6,8,34,53,glass)+e(i?8:38,74,3,3,yellow),44+i*46,236))+
   (school?e(90,92,54,54,paper,4)+times(12,i=>g(line('M0 -44v7',3),90,92,1,i*30))+line('M90 60V92L111 106',5):e(90,96,66,66,denim,3)+times(8,i=>g(e(0,-32,12,24,i%2?sky:yellow,2),90,96,1,i*45))+e(90,96,15,15,red,3))
  panel(b,u,tall/2,d/2+.53,6,tall,tex(doc(entry,180,360,2)))
  if(!school)part(b,new T.ConeGeometry(4.5,5,4).rotateY(Math.PI/4),{color:pine},0,tall+2.5,d/2-2)
  put(b,x,H(x,z)+SWALK_LIFT,z,school?Math.PI:0,170,0,w,d)
 }
 landmark(true);landmark(false)
 function prop(id,x,z,angle,scale,y,opts={},key=id){
  const m=instance(key,()=>streetModel3(T,id,{tone,...opts}))
  m.scale.multiplyScalar(scale)
  return put(m,x,y,z,angle,id==='plane'||streetKit.defs[id].layer==='Trees'?63:44,streetKit.defs[id].layer==='Trees'?.72:id==='guard'?.86:.21)
 }
 // Procedural props need stable addresses independent of the current pose.
 function scenery(slot,id,x,z,angle,scale,foot,details={},height=surfaceY(x,z)){
  const base=fixture(slot,id,x,z,tone,foot?.r??streetKit.defs[id].r,{fixtureScale:scale,...details})
  const o=data.world?.[base.id]||base
  if(o.deleted)return
  const solid=foot&&{...foot,x:o.x,z:o.z}
  if(solid)solids.push(solid)
  if(o.edition!=null){
   const i=o.edition,m=instance('news'+i,()=>streetModel3(T,'newsBox',{edition:i,tone}))
   m.name='Paper stand';m.scale.setScalar(scale)
   put(m,o.x,surfaceY(o.x,o.z)-.012,o.z,angle,42,.31)
  }else prop(id,o.x,o.z,angle,scale,o.x===x&&o.z===z?height:surfaceY(o.x,o.z))
  registerEditable(o,solid,[items.at(-1)])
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
 function tree(x,z,v,s,y,park=false){
  if(TREEHOUSE.pit&&x===TREEHOUSE.pit[0]&&z===TREEHOUSE.pit[1]){
   const home=streetModel3(T,'treehouse',{tone})
   home.name='treehouse'
   home.scale.setScalar(.016)
   TREEHOUSE.m=put(home,x,TREEHOUSE.y0,z,Math.PI/2,100,.52)
   return
  }
  const id=districtTrees[v]
  prop(id,x,z,x*4+z*7,s*(v===6?.013:.01785),y-.035)
  if(v===1&&!park)prop('guard',x,z,furnFacing(x,z,0),.011,y)
 }
 // Separate seed keeps the treeline stable without changing the town's layout.
 let groveSeed=78523
 const groveRandom=()=>((groveSeed=groveSeed*16807%2147483647)-1)/2147483646
 function woodland(from,to,edge,across){
  for(let row=0;row<5;row++){
   for(let t=from+groveRandom()*4;t<to;t+=4.4+groveRandom()*3.1){
    const depth=3.5+row*5.6+groveRandom()*2.5+1.4*Math.sin(t*.13)
    const x=across?t:edge+depth,z=across?edge-depth:t
    if(inWater(x,z)||inBeach(x,z)||onPier(x,z)||x<WEST_WATER_X+5||z>GROUND_Z1-7)continue
    const mix=groveRandom()+.14*Math.sin(t*.16+row*.3)
    const id=mix<.28?'spruce':mix<.63?'plane':mix<.96?'pear':'ginkgo'
    const m=instance('grove-'+id,()=>streetModel3(T,id,{tone,grove:true}))
    const size=1.18+groveRandom()*.65+.14*row
    m.scale.multiplyScalar(.01785*size)
    m.scale.y*=.9+groveRandom()*.28
    m.name='Woodland '+id;m.userData.grove=true
    put(m,x,H(x,z)-.05,z,groveRandom()*Math.PI*2,148,.65)
    if(z>PARK_Z0&&x<WX1-2)solids.push({x,z,r:.23*size})
   }
  }
 }
 woodland(WEST_FENCE_X,PARK_XW-3,PARK_ZN-EDGE_GRASS_D,true)
 woodland(PARK_XW-12,WX1+24,PARK_Z0,true)
 woodland(PARK_Z0,GROUND_Z1-7,WX1,false)
 treeSpots.forEach(([x,z],i)=>{
  const start=items.length
  tree(x,z,treeType[i],1,playTrees[i]?.extra||window.labWorld?.[playTrees[i]?.id]?surfaceY(x,z):grade(x,z))
  // The nearest left curb tree stands directly between the wire and the kid.
  // Cull it only for this shot. Preserve the tree, editor data and trunk collider.
  if(x>INTRO.wire.x&&x<INTRO.wire.x+2&&Math.abs(z-INTRO.wire.zc+3.25)<.35)
   for(let k=start;k<items.length;k++)items[k].m.userData.wireForeground=true
  if(playTrees[i]&&items[start]?.m!==TREEHOUSE.m&&!(Math.hypot(x-INTRO.nest?.x,z-INTRO.nest?.z)<.5))
   registerEditable(playTrees[i],playTreeSolids[i],items.slice(start))
 })
 for(const {x,z,k,s} of SHEET_TREES)tree(x,z,k,s,H(x,z),true)
 function furnish(v,fi){const {x,z,ry,h}=fi
  const id=districtProps[v],scale=v.startsWith('lamp')?(h||3.6)/streetKit.defs[id].h:({wheeled:.012,trash:.012,recycle:.012,wire:.012,hydrant:.014,subway:.015,bike:.013})[v]||.0148
  const style=Math.abs(Math.round(x*17+z*23))%4
  const paper=v==='news'||v==='free'
  const m=prop(id,x,z,paper?ry:furnFacing(x,z,ry),scale,surfaceY(x,z)-(paper?0:.01),id==='bike'?{bikeStyle:style}:{},id==='bike'?id+style:id)
  if(id==='subway')subwayOpening(m,{tone},x,z,m)
  else if(playProps.has(fi)){
   const {o,solid}=playProps.get(fi)
   registerEditable(o,solid,[items.at(-1)],fi)
  }
 }
 for(const [v,list] of Object.entries(FI))for(const fi of list)furnish(v,fi)
 // A duplicated catalog object uses the same art, scale and guard as its source.
 // New objects draw individually until the next playtest rebuilds the batches.
 spawnDistrict=o=>{
  const {x,z,v}=o,start=items.length,isTree=o.layer==='Trees'
  const solid={x,z,...(isTree?{r:.2}:o.editFoot??{r:o.r})}
  solids.push(solid)
  if(isTree){
   tree(x,z,v,1,surfaceY(x,z))
   registerEditable(o,solid,items.slice(start))
  }else{
   const fi={x,z,ry:o.ry,h:o.h}
   FI[v].push(fi);playProps.set(fi,{o,solid});furnish(v,fi)
  }
  for(const item of items.slice(start))item.parts=[]
 }
 for(const {id,x,z,dir,halfWidth,beach} of parkEquipment){
  if(id==='soccerGoal'){
   const m=instance(id,()=>streetModel3(T,id,{tone}))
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
 for(const {x,y,z} of mapPierLamps)prop('lamp',x,z,Math.PI,.016,y)
 const signs={s01:'traffic',s02:'traffic',s03:'signal',s04:'stop',s05:'yield',s07:'oneway',s08:'noPark',s10:'cycle',s11:'bus'}
 function postedSign({slot,x,z,solid},id,angle,opts,key){
  const o=data.world?.[fixtureId(slot)]??fixture(slot,id,x,z,tone,solid.r,{fixtureScale:.016})
  if(o.deleted){
   const i=solids.indexOf(solid)
   if(i>=0)solids.splice(i,1)
   return
  }
  const y=o.x===x&&o.z===z?grade(x,z):surfaceY(o.x,o.z)
  prop(id,o.x,o.z,angle,.016,y,opts,key)
  registerEditable(o,solid,[items.at(-1)])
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
   const flipped=o.matrixWorld.determinant()<0
   const key=o.geometry.id+':'+o.material.id+':'+flipped
   if(!batches.has(key))batches.set(key,{o,flipped,size:0})
   const batch=batches.get(key)
   batch.size++
   let parent=o
   while(parent.parent&&parent.parent!==root)parent=parent.parent
   const matrix=o.matrixWorld.clone()
   if(flipped)matrix.premultiply(mirror)
   item.parts.push({batch,matrix,far:item.house&&parent===root.children[1]})
  })
 }
 for(const batch of batches.values()){
  if(batch.size<2)continue
  const {o,size,flipped}=batch,m=new T.InstancedMesh(o.geometry,o.material,size)
  m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  if(flipped)m.scale.x=-1
  batch.mesh=m;scene.add(m)
 }
 for(const item of items){
  const remove=[]
  item.m.traverse(o=>{if(o.isMesh&&batches.get(o.geometry.id+':'+o.material.id+':'+(o.matrixWorld.determinant()<0))?.mesh)remove.push(o)})
  for(const o of remove)o.parent.remove(o)
  if(item.parts.length&&item.parts.every(p=>p.batch.mesh)&&!item.m.children.some(o=>o.material?.isShaderMaterial))scene.remove(item.m)
 }
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),sphere=new T.Sphere()
 return ()=>{
  cam.updateMatrixWorld()
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  const dx=cam.position.x-P.x,dz=cam.position.z-P.z,len=dx*dx+dz*dz||1
  for(const {mesh} of batches.values())if(mesh)mesh.count=0
  for(const {m,x,z,range,r,w,d,house,parts} of items){
   const u=x-P.x,v=z-P.z,dist=(dx-u)**2+(dz-v)**2
   m.visible=false
   if(m.userData.wireForeground&&INTRO.cam&&!window.labEditing)continue
   if(m.userData.editHidden||dist>range*range||!window.labEditing&&!w&&dist<(r>.6?4:.56))continue
   const grove=m.userData.grove
   sphere.center.set(x,m.position.y+(grove?8:w?4:2.5),z);sphere.radius=grove?11:w?Math.max(w,d)*.72+4:6
   if(!frustum.intersectsSphere(sphere))continue
   const f=Math.min(1,Math.max(0,(dx*u+dz*v)/len))
   if(!window.labEditing&&(w?Math.abs(f*dx-u)<w/2&&Math.abs(f*dz-v)<d/2:f>0&&(f*dx-u)**2+(f*dz-v)**2<r*r))continue
   m.visible=true
   for(const {batch,matrix,far} of parts){
    if(!batch.mesh||house&&far!==(dist>=900))continue
    const q=batch.mesh;q.setMatrixAt(q.count++,matrix)
   }
   if(house){m.children[0].visible=dist<900;m.children[1].visible=dist>=900}
  }
  for(const {mesh} of batches.values())if(mesh){
   mesh.visible=mesh.count>0
   if(mesh.visible)mesh.instanceMatrix.needsUpdate=true
  }
 }
}
