// The facade baseline stays level. Terrain reveals only the downhill part
// of this warm concrete footing. Share one mesh design across all parcels.
function buildingFooting(group,width,depth,height=1,x=0,z=0,finish){
 const base=new THREE.Mesh(buildingFooting.box??=new THREE.BoxGeometry(1,1,1),
  finish??(buildingFooting.finish??=new THREE.MeshBasicMaterial({color:0x847f76})))
 base.name='Concrete foundation'
 base.scale.set(width,height,depth)
 base.position.set(x,-height/2,z)
 group.add(base)
}
// Make real walking space for the shop's two sidewalk displays. Scale
// each level of detail about its rear right corner, preserving the lot origin.
function fitAntiqueCorner(root,lot,wall){
 const {width,depth}=streetKit.shopDoors.antiqueShop
 const {fw,dep,nx,nz}=lot
 const xStep=fw*width/242,zStep=dep*depth/10.7*4.3125/242
 const u=fw*(1-width)/2,v=-dep*(1-depth)/2
 for(const facade of root.children){
  facade.scale.set(width,1,depth)
  facade.position.set(u/root.scale.x,0,v/root.scale.z)
 }
 function footprint(across,out,a,b){
  return {x:lot.x+nz*across+nx*out,z:lot.z-nx*across+nz*out,
   hx:nz?a:b,hz:nz?b:a}
 }
 if(wall)Object.assign(wall,footprint(u,v,fw*width/2+.05,dep*depth/2+.05))
 // Individual clusters stay with the parcel through a move, rotation or hide.
 return streetKit.antiqueDisplays.map(({x,z,w,d})=>
  footprint(u+(x-128)*xStep,v+dep*depth/2+z*zStep,w*xStep/2,d*zStep/2))
}
function coffeeReturn(group,w,d,tone,texture){
 const k=w/242,width=Math.min(354*k,d-.025)
 const svg=streetKit.doc(streetKit.blankShop(streetKit.pen(tone),true),354,166,2)
 const map=texture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg))
 const face=new THREE.Mesh(new THREE.PlaneGeometry(width,166*k),new THREE.MeshBasicMaterial({map,alphaTest:.45}))
 face.rotation.y=Math.PI/2
 face.position.set(w/2+.005,83*k,(d-width)/2)
 group.add(face)
}
// Unbroken side planes close the gap behind recessed storefronts. Leave
// graffiti and murals on their own layer just outside the parcel boundary.
function plainSides(group,width,depth,height,color){
 buildingFooting(group,width-.012,depth)
 const surface=new THREE.PlaneGeometry(depth,height)
 const material=new THREE.MeshBasicMaterial({color})
 // Draw inside the visible perimeter, above the concrete.
 // Four strips share one mesh so they batch with repeated house designs.
 const edge=new THREE.BufferGeometry(),points=[]
 const half=depth/2,t=Math.min(.045,width*.01,height*.1,depth*.1)
 function strip(x,y,u,v){
  points.push(x,y,0,u,y,0,u,v,0,x,y,0,u,v,0,x,v,0)
 }
 strip(-half,height-t,half,height)
 strip(-half,0,half,t)
 strip(-half,t,-half+t,height-t)
 strip(half-t,t,half,height-t)
 edge.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
 const pen=new THREE.MeshBasicMaterial({color,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 pen.userData.wallInk=true
 globalThis.styleWorldContour?.(pen,material.color)
 for(const sign of [-1,1]){
  const wall=new THREE.Mesh(surface,material)
  wall.position.set(sign*(width/2-.006),height/2,0)
  wall.rotation.y=sign*Math.PI/2
  wall.name='Blank side wall'
  group.add(wall)
  const border=new THREE.Mesh(edge,pen)
  border.name='Side wall perimeter'
  border.rotation.y=wall.rotation.y
  border.position.set(sign*(width/2-.003),0,0)
  group.add(border)
 }
}
// Glazing wraps around the canal corner. Fold the facade at each mullion,
// keeping the retail base flat and the two upper floors behind a terrace.
function buildCanalCondo(group,o,texture){
 const {tone,kit}=o,turn=o.turn||0,w=turn%2?o.d:o.w,d=turn%2?o.w:o.d
 const parts=streetKit.building('canalCondo',kit),palette=streetKit.colors(tone)
 const {stone,ink,paper}=palette,roof=palette[parts.penthouse]
 const profile=parts.bay==='bow'?[[0,0],[.16,.54],[.34,.88],[.5,1],[.66,.88],[.84,.54],[1,0]]:[[0,0],[.16,.36],[.6,1],[.84,.46],[1,0]]
 const shapes=new Map()
 const k=w/240
 group.rotation.y=turn*Math.PI/2
 // All trim and garden parts move with the tower. Batch repeated
 // geometry locally so every flower and planter doesn't add a draw call.
 const batches=new Map(),cube=new THREE.BoxGeometry(),quad=new THREE.PlaneGeometry()
 function stamp(key,shape,x,y,z,w,h,d,rotate=false){
  if(!batches.has(key))batches.set(key,{pos:[],uv:[],idx:[]})
  const {pos,uv,idx}=batches.get(key),base=pos.length/3,p=shape.attributes.position
  for(let i=0;i<p.count;i++){
   const dx=w*p.getX(i),dz=d*p.getZ(i)
   pos.push(x+(rotate?dz:dx),y+h*p.getY(i),z+(rotate?-dx:dz))
  }
  uv.push(...shape.attributes.uv.array)
  for(const i of shape.index.array)idx.push(base+i)
 }
 const box=(x,y,z,width,height,depth,color)=>stamp(color,cube,x,y,z,width,height,depth)
 function face(width,depth,a,upper){
  const front=a===0,cols=(a%2?4:5)-(upper?1:0),h=upper?100:430
  const svg=streetKit.doc(streetKit.canalFace(tone,kit,cols,upper,front),48*cols,h,3)
  const map=texture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg))
  map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter
  const lobby=front&&!upper,key=cols+':'+upper+':'+lobby
  let geo=shapes.get(key)
  if(!geo){
   geo=shell(width,depth,cols,upper,h,lobby)
   shapes.set(key,geo)
  }
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map,color:[0xffffff,0xe1ddd5,0xeeeae4,0xf6f3eb][a]}))
  if(lobby)m.userData.entryPrint=true
  m.name=upper?'Penthouse glazing':'Canal bays'
  m.position.y=upper?430*k:0;m.rotation.y=a*Math.PI/2;group.add(m)
 }
 function shell(width,depth,cols,upper,h,lobby){
  const pos=[],uv=[],idx=[]
  const rows=upper?[0,h]:lobby?[0,48,49,62,68,h]:[0,62,68,h]
  const lip=upper?.22:.36
  // Continuous vertices along both ends of the wall prevent open corners.
  // Fold the central bay inward below the lintel. Keep the glass UVs
  // on the back wall and use the narrow dark trim for both reveals.
  const entryProfile=lobby?[...profile,[.05,.11],[.06,.13],[.94,.15],[.95,.12]].sort((a,b)=>a[0]-b[0]):profile
  for(let i=0;i<cols;i++)for(const [s,rise] of (lobby&&i===2?entryProfile:profile)){
   if(i&&s===0)continue
   const u=(i+s)/cols
   for(const y of rows){
    const n=pos.length/3,l=rows.length
    const inset=lobby&&i===2&&s>=.06&&s<=.94&&y<=48?.61:0
    pos.push((u-.5)*(width-2*lip),y*k,depth/2-lip+rise*lip*(upper||y>62?1:0)-inset)
    uv.push(u,y/h)
    if(n>=l&&y)idx.push(n-l-1,n-1,n,n-l-1,n,n-l)
   }
  }
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx)
  return geo
 }
 for(const upper of [false,true]){
  const W=upper?w-2:w,D=upper?d-2:d,Y=(upper?530:430)*k
  for(let i=0;i<4;i++)face(i%2?D:W,i%2?W:D,i,upper)
  box(0,Y-.07,0,W,.14,D,ink)
  box(0,Y+.045,0,W-.05,.09,D-.05,upper?roof:palette[parts.band])
 }
 buildingFooting(group,w-.72,d-.72,1.65)
 // Slim entrance marquee, brass stripe and rooftop mechanical enclosure.
 if(parts.canopy!=='off'){
  box(0,50*k,d/2-.13,56*k,4*k,.94,palette[parts.canopy])
  box(0,49*k,d/2+.35,56*k,.055,.04,paper)
  // Keep the address on the outer lip, readable from shoe height.
  const plate=streetKit.doc(streetKit.canalNumber(tone),48,11,9)
  const map=texture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(plate))
  const number=new THREE.Mesh(new THREE.PlaneGeometry(36*k,8.25*k),new THREE.MeshBasicMaterial({map}))
  number.name='48 Canal'
  number.position.set(0,52*k,d/2+.38);group.add(number)
 }
 box(0,530*k+.46,-.7,3.4,.84,2.3,roof)
 box(0,530*k+.9,-.7,3.55,.11,2.45,ink)
 // A small landing bridges the gap between the lobby and the sidewalk.
 box(0,-.068,d/2-.315,2.45,.26,1.53,stone)
 // Reuse two plant textures. Cross the drawings so the foliage stays
 // dimensional when walking around the building.
 const plants=new Map()
 function plant(x,y,z,size,tree=false){
  if(!plants.has(tree)){
   const svg=streetKit.doc(streetKit.canalPlant(tone,tree),64,64,4)
   const map=texture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg))
   plants.set(tree,new THREE.MeshBasicMaterial({map,alphaTest:.45,side:THREE.DoubleSide}))
  }
  for(const rotated of [false,true])stamp(tree,quad,x,y+size*.39,z,size,size,1,rotated)
 }
 function planter(x,y,z,len,depth,height){
  box(x,y+height*.5,z,len,height,depth,palette.brown)
  box(x,y+height-.115,z,len+.025,.045,depth+.025,ink)
  box(x,y+height-.055,z,len+.04,.11,depth+.04,palette.clay)
  box(x,y+height,z,len-.08,.025,depth-.08,ink)
 }
 const deck=530*k+.09
 for(const side of [-1,1]){
  const x=side*1.74
  planter(x,-.19,d/2-.05,.71,.65,.70)
  plant(x,.51,d/2-.05,1.04)
  // Narrow terrace beds leave the penthouse windows in view.
  const tx=side*(w/2-2.1),tz=d/2-.7
  planter(tx,430*k+.09,tz,1.55,.48,.27)
  for(const dx of [-.42,0,.42])plant(tx+dx,430*k+.36,tz,.66)
  const rx=side*(w/2-2.46),rz=side*.83
  planter(rx,deck,rz,1.46,3.8,.45)
  plant(rx,deck+.45,rz,side===1?2.6:2.1,true)
  for(const dz of [-1.26,1.26])plant(rx,deck+.45,rz+dz,1.32)
 }
 for(const [key,{pos,uv,idx}] of batches){
  const geometry=new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3))
  geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
  geometry.setIndex(idx)
  const mesh=new THREE.Mesh(geometry,plants.get(key)||new THREE.MeshBasicMaterial({color:key}))
  mesh.name=plants.has(key)?(key?'Roof trees':'Canal flowers'):'Canal trim'
  group.add(mesh)
 }
 group.userData.fitGrade=(x,z,yaw,scale)=>{
  const front=(d/2-.36)*scale
  group.position.y=surfaceY(x+Math.sin(yaw)*front,z+Math.cos(yaw)*front)+.035
 }
 group.userData.fitGrade(o.x,o.z,group.rotation.y,1)
}
// Keep the resident drawings in their usual eight views. The chair, limbs and
// moving piece share table coordinates so turning the set preserves contact.
function seatTablePlayers(model,chess,texture,pair){
 const {residents,rig,defaults,svg,gripPath,gripFolds,studyPalm}=window.labRig
 const V=(...p)=>new THREE.Vector3(...p),eye=V()
 let cast
 // A continuous ink stroke follows a rounded knee or elbow in model space.
 // The strip faces the viewer, keeping the inside line visible at every angle.
 function limb(map,width){
  const count=14,geo=new THREE.PlaneGeometry(1,1,1,count),pos=geo.attributes.position
  const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map,alphaTest:.36,side:THREE.DoubleSide}))
  mesh.frustumCulled=false;cast.add(mesh)
  const points=Array.from({length:count+1},()=>V()),normal=V(),tangent=V(),view=V()
  pos.setUsage(THREE.DynamicDrawUsage)
  return (a,b,c)=>{
   for(let i=0;i<=count;i++){
    const t=i/count,u=Math.max(0,Math.min(1,(t-.29)/.42)),v=t<.29?0:t>.71?2*t-1:.42*u*u
    points[i].copy(a).multiplyScalar(1-2*t+v).addScaledVector(b,2*t-2*v).addScaledVector(c,v)
   }
   for(let i=0;i<=count;i++){
    const p=points[i]
    tangent.subVectors(points[Math.min(count,i+1)],points[Math.max(0,i-1)])
    normal.crossVectors(tangent,view.subVectors(eye,p)).setLength(width*.5)
    for(let j=0;j<2;j++){
     const sign=j?1:-1
     pos.setXYZ(2*i+j,p.x+sign*normal.x,p.y+sign*normal.y,p.z+sign*normal.z)
    }
   }
   pos.needsUpdate=true
  }
 }
 const print=(art,box,size)=>texture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(art,box,size,size)))
 const grip=print('<path d="'+gripPath+'" fill="#fff8e8" stroke="#292622" stroke-width="3"/><path d="'+gripFolds+'" fill="none" stroke="#292622" stroke-width="2"/>','-16 -16 32 32',96)
 const palm=print(studyPalm(false,false),'-16 -13 32 32',128)
 const stroke=(d,w)=>'<path d="'+d+'" stroke="#241d17" stroke-width="'+w+'" fill="#fff9ea"/>'
 const strip=art=>texture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(art,'-16 0 32 160',96,480)))
 const armArt=strip(stroke('M-7 15Q-7 55 -6 81L-5 160H5L6 81Q8 51 7 15Z',3.6)+
  stroke('M-12 37L-11 13Q-11 2 0 2Q11 2 11 13L12 37Q0 41 -12 37Z',3.6)+stroke('M-10 30Q1 34 10 30',1.6))
 const legArt=strip(stroke('M-8 2Q-7 50 -7 80L-6 159H6L7 80Q9 45 8 2Z',3.8)+
  stroke('M-13 2H13L12 40Q0 43 -12 40Z',3.4)+stroke('M-10 33Q0 36 10 33',1.6))
 const shade=print(Array.from({length:14},(_,i)=>{
  const x=i*3-19,h=Math.sqrt(1-(x/21)**2)*6
  return '<path d="M'+(x-3)+' '+h+'l6 '+(-2*h)+'" stroke="#36271e" stroke-width="1.8"/>'
 }).join(''),'-25 -25 50 50',128)
 function card(size,map){
  const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({map,alphaTest:.34,side:THREE.DoubleSide}))
  cast.add(m);return m
 }
 const dominoes=!!model.getObjectByName('Idle dominoes')
 const players=pair.map((resident,index)=>{
  cast=new THREE.Group();model.add(cast)
  cast.name=index?"Far player":"Near player"
  const s=index?1:-1,who=residents.template(resident),scale=who===6?.31:.296
  const piece=model.getObjectByName('Move '+s),start=piece.position.clone()
  const body=card(320*scale,null),views=[]
  body.geometry.translate(0,100*scale,0)
  const arms=[-1,1].map(side=>{
   const z=side*6.6,forward=side===s
   const hip=V(s*55,31,side*3.7),knee=V(s*(forward?35:37),31,z)
   const ankle=V(s*(forward?31:40),7,z+side)
   const leg=limb(legArt,6.6),arm=limb(armArt,8.2)
   const foot=card(24,null),shadow=card(18,shade)
   foot.position.copy(ankle);foot.position.y=5.4
   shadow.position.set(ankle.x-s*2,.24,ankle.z);shadow.rotation.x=-Math.PI/2
   shadow.material.alphaTest=.05;shadow.material.transparent=true;shadow.material.opacity=.33;shadow.material.depthWrite=false
   // Cache the local pavement plane. The visible sole turns with the camera.
   const ground=V(),basis=new THREE.Matrix4()
   let slopeX=0,slopeZ=0
   function grade(x,z){
    ground.set(x,0,z).applyMatrix4(basis)
    ground.y=surfaceY(ground.x,ground.z,true)
    return model.worldToLocal(ground).y
   }
   function fitFoot(){
    if(!basis.equals(model.matrixWorld)){
     basis.copy(model.matrixWorld)
     const x=ankle.x,z=ankle.z,floor=grade(x,z)
     slopeX=(grade(x+8,z)-grade(x-8,z))/16
     slopeZ=(grade(x,z+8)-grade(x,z-8))/16
     shadow.position.y=floor+.45-s*2*slopeX
     shadow.quaternion.setFromUnitVectors(V(0,0,1),V(-slopeX,1,-slopeZ).normalize())
     foot.position.y=floor+(who===6?6.35:6.75)
     ankle.y=foot.position.y+1.9
    }
    foot.rotation.z=Math.atan(slopeX*Math.cos(foot.rotation.y)-slopeZ*Math.sin(foot.rotation.y))
   }
   return {side,foot,fitFoot,leg,hip,knee,ankle,hand:card(10,palm),arm}
  })
  return (eye,phase,reverse,reply)=>{
   const dir=actorView(body.userData,-s,0,eye.x-s*57,eye.z)
   if(!views[dir]){
    const {parts,side}=rig({...defaults,who,resident,dir,act:'Idle'},0)
    const hip=parts.find(l=>l.kind==='body').y
    const dress=parts.filter(l=>!['arm','leg','hand','foot'].includes(l.kind)).map(l=>l.art).join('')
    const view=(a,x,y,w,n)=>print('<g transform="scale('+side+' 1) translate('+(-x)+' '+(-y)+')">'+a+'</g>',[-w/2,-w/2,w,w].join(' '),n)
    views[dir]={torso:view(dress,0,hip-100,320,512),
     shoes:arms.map(({side:s})=>{
      const f=parts.find(l=>l.id===(s<0?'shoe_left':'shoe_right'))
      return view(f.art,f.x,f.y+5,80,160)
     })}
   }
   const {torso,shoes}=views[dir]
   const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
   // Seated play hides the idle pieces. Only reach for an actual reply.
   const t=piece.visible?phase-index:0,reach=reply?ease(reply.t/.24)*ease((1-reply.t)/.24):ease((t-.12)/.22)-ease((t-.66)/.22)
   const slide=ease((t-.34)/.32),progress=reverse?1-slide:slide
   const lift=Math.sin(slide*Math.PI)*5
   piece.position.copy(start);piece.position.y+=lift
   if(chess)piece.position.x-=s*22.5*progress
   else if(dominoes)piece.position.z-=s*9*progress
   else{piece.position.x-=s*7.5*progress;piece.position.z+=s*7.5*progress}
   body.material.map=torso
   body.position.set(s*56,28.5,0)
   const face=m=>{m.rotation.y=Math.atan2(eye.x-m.position.x,eye.z-m.position.z)}
   face(body)
   const lean=.055+.24*reach+.018*Math.sin(phase*Math.PI*2+s)
   body.rotation.z=s*lean*Math.cos(body.rotation.y)
   arms.forEach(({side,foot,fitFoot,leg,hip,knee,ankle,hand,arm},j)=>{
    foot.material.map=shoes[j];face(foot);fitFoot()
    leg(hip,knee,ankle)
    const active=reply?side===(reply.m.from%8<4?-1:1):side===s
    const shoulder=V(s*(56-lean*23),who===6?49:55,side*5.3)
    const wrist=V(s*(active?33:30),53.1,side*(active?12:20))
    if(active&&reply)wrist.lerp(reply.man.position.clone().add(V(1,3.5,0)),reach)
    else if(active)wrist.lerp(piece.position.clone().add(V(0,chess?9:4,0)),reach)
    const elbow=shoulder.clone().lerp(wrist,.45)
    elbow.y=43+(active?reach*11:1.6)
    elbow.z+=side*(5-3*reach)
    arm(shoulder,elbow,wrist)
    hand.position.copy(wrist);face(hand)
    const holding=active&&reach>.55
    hand.material.map=holding?grip:palm
    const facing=Math.cos(hand.rotation.y)*s
    hand.scale.x=facing<0?-1:1
    hand.rotation.order='YXZ'
    hand.rotation.x=-Math.atan2(eye.y-wrist.y,Math.hypot(eye.x-wrist.x,eye.z-wrist.z))
    hand.rotation.z=holding?-.28*facing:-1.42*facing
   })
  }
 })
 return (time,reply)=>{
  model.worldToLocal(eye.copy(cam.position))
  const turn=(chess?time/3.7:pair[0]===17?time/3.1+.73:time/3.45+1.5)%4
  players[0](eye,turn%2,turn>=2);players[1](eye,turn%2,turn>=2,reply)
 }
}
function fitSkatePiece(group,model,id){
 const {kind,width:w,length:L}=streetKit.skateParts[id],plaza=globalThis.skatePlaza
 const R={kind,w,L,group,height:model.userData.skateHeight}
 const surfaces=model.children.map(({geometry})=>{
  const p=geometry.attributes.position
  return {geometry,p,original:p.array.slice()}
 })
 if(R.height)plaza.parts.add(R)
 if(kind==='rail'){
  group.skateRail=R
  plaza.rails.add(R)
 }
 group.userData.fitGrade=(x,z,a,k)=>{
  const dx=Math.cos(a),dz=-Math.sin(a),scale=k/56
  Object.assign(R,{x,z,k,dx,dz,radius:k*(L+w)/2})
  // Deform only the vertical baseline. Always start from the authored
  // vertices so dragging back and forth never compounds a slope.
  group.position.y=plaza.base(x,z,true)+.018
  for(const {geometry,p,original} of surfaces){
   for(let i=0;i<p.count;i++){
    const u=original[3*i]*scale,v=original[3*i+2]*scale
    const y=plaza.base(x+dx*u-dz*v,z+dz*u+dx*v,true)+.018
    p.setY(i,original[3*i+1]+(y-group.position.y)/scale)
   }
   p.needsUpdate=true;geometry.computeBoundingBox();geometry.computeBoundingSphere()
  }
 }
}
function addStreetArt(data,texture){
 const corner=data.streetPreview&&data.cornerStudy
 const startSolid=solids.length
 const animateCorner=corner?cornerWalk(corner.x,corner.tone,texture,Object.values(data.world).filter(o=>o.artId&&!o.deleted),corner.block,data.world[corner.guard]):null
 const cache=new Map(),drawn=[],screens=new WeakMap(),originals=new WeakMap()
 function map(o,side=false){
  const key=o.artId+':'+o.tone+':'+side+JSON.stringify(o.kit||{})
  if(!cache.has(key))cache.set(key,texture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(streetKit.asset(o.artId,o.tone,side,true,data.windowFrame,o.kit))))
  return cache.get(key)
 }
 // Give each placed table its own pairing, including editor duplicates.
 const pairs={chessTable:[[4,8],[1,13],[15,19]],dominoTable:[[6,22],[9,25]]}
 const seats={chessTable:0,dominoTable:0}
 function addOne(o){
  if(!o.artId||o.deleted)return
  if(streetKit.shelfGroup(o)==='Fences'){
   const {x,z,artId}=o,art=railSize(artId)
   const panel={railWidth:art.w/56,railHeight:art.h/56,railDepth:1/56,railLift:.018,...o}
   const m=streetModel3(THREE,artId,{tone:o.tone,fixtureKit:o.fixtureKit,footScale:railFootScale(panel),capScale:artId==='fence'?railCapScale(panel):undefined})
   const solid={x,z},item={group:m,m,x,z,o:panel}
   m.position.set(x,H(x,z)+panel.railLift,z)
   scene.add(m);drawn.push(item);solids.push(solid)
   registerRail(panel,solid,item)
   return
  }
  if(o.artId==='dumpster'){
   if(missionBinIndex(o.id)>=0)return
   const {x,z}=o,bin=BLOCK_STORY.buildDumpster({tag:'TRASH',pt:[x,z],yaw:0})
   bin.getObjectByName('Scent').visible=false
   bin.position.set(x,surfaceY(x,z),z);scene.add(bin)
   const solid=o.r?{x,z,hx:.98*o.r,hz:.56*o.r}:null
   if(solid)solids.push(solid)
   registerEditable(o,solid,[{m:bin}])
   return
  }
  const solidIndex=solids.length
  const a=streetKit.defs[o.artId],group=new THREE.Group()
  const {x,z}=o
  group.position.set(x,surfaceY(x,z)+.018,z)
  const plane=(w,h,m)=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:m,alphaTest:.42,side:THREE.DoubleSide}))
  if(o.artId==='canalCondo'){
   buildCanalCondo(group,o,texture)
   globalThis.registerStreetVisit?.('canalCondo',group,o,{placed:true,w:o.turn%2?o.d:o.w,d:o.turn%2?o.w:o.d,h:430})
   solids.push({x,z,hx:o.w/2,hz:o.d/2})
  }else if(a.wall){
   const w=o.turn%2?o.d:o.w,d=o.turn%2?o.w:o.d,h=a.h*w/242
   const kit=streetKit.building(o.artId,o.kit,data.windowFrame),detail=(corner&&!o.turn)||!!o.kit||o.artId==='soda209'
   if(detail){
    if(corner)group.position.y=H(x,z+d/2)+SWALK_LIFT+.026
    makeCornerFront(group,(kit.home||hasDistantShop(o.artId)||o.artId==='bodega')?{...o,blockStyle:true}:o,texture,group.position.y,data.windowFrame)
   }
   group.rotation.y=o.turn*Math.PI/2
   const body=new THREE.Mesh(new THREE.BoxGeometry(w-.035,h*.91,d-.04),new THREE.MeshBasicMaterial({color:streetKit.colors(o.tone)[kit.wall]}))
   if(detail){
    const recess=(['soda209','sole','gallery'].includes(o.artId)||streetKit.shopDoors[o.artId])?68*w/242-.45:0
    body.scale.z=(d-.46-recess)/(d-.04);body.position.z=-.22-recess/2
   }
   body.position.y=h*.455;group.add(body)
   group.userData.muralSide={color:streetKit.colors(o.tone)[kit.wall],height:h-kit.roofY*w/242}
   if(o.artId==='lateCup')coffeeReturn(group,w,d,o.tone,texture)
   plainSides(group,w,d,h-kit.roofY*w/242,streetKit.colors(o.tone)[kit.wall])
   for(const rear of detail?[true]:[false,true]){
    const face=plane(w*256/242,h,map(o,rear?'rear':false))
    face.position.set(0,h/2,rear?-d/2:d/2)
    face.rotation.y=rear?Math.PI:0
    if(!rear)face.userData.entryPrint=true
    group.add(face)
   }
   if(o.artId!=='soda209')globalThis.registerStreetVisit?.(o.artId,group,o,{placed:true,w,d,h:a.h,home:kit.home,right:kit.entry==='right'})
   if(kit.tank&&!detail){
    const tank=streetModel3(THREE,'roof',{tone:o.tone})
    tank.scale.set(w/242,.9*w/242,w/242)
    tank.position.set(28*w/242,h-kit.roofY*w/242,d/2-70*w/242)
    group.add(tank)
   }
   if(kit.escape!=='off'){
    const {rows:floors,pitch}=kit,scale=w/242
    if(kit.escapePlan?.levels.some(q=>q.walk?.startsWith('wrap'))){
     const angle=(o.turn||0)*Math.PI/2
     const parcels=typeof lots==='undefined'?[]:lots
     fitEscapeReturns(kit,{...o,nx:Math.round(Math.sin(angle)),nz:Math.round(Math.cos(angle))},
      parcels.concat(Object.values(data.world||{}).filter(b=>b!==o&&b.layer==='Buildings')))
    }
    const opt=escapeOptions(kit,o.tone),rails=streetModel3(THREE,'escape',opt)
    rails.scale.setScalar(scale)
    rails.position.set(opt.wallX*scale,(a.h-kit.top+10-floors*pitch)*scale,d/2+.01)
    group.add(rails)
   }
   solids.push({x,z,hx:o.w/2,hz:o.d/2})
  }else if(!streetKit.groundArt.has(o.artId)){
   // The middle table was placed as a copy of the original fixture.
   const dominoes=o.artId==='dominoTable'&&o.id==='2b822f9a-6800-4b6a-afbf-5eab03a68880'
   const model=streetModel3(THREE,o.edition!=null?'newsBox':o.artId,{tone:o.tone,fixtureKit:o.fixtureKit,edition:o.edition,dominoes,skateTexture:globalThis.skatePlaza?.texture})
   blockFixture(THREE,model,o.edition!=null?'newsBox':o.artId,streetKit.colors(o.tone))
   const vehicle=streetKit.fleet.find(v=>v.id===o.artId)
   const gate=['greenWood','plazaArch'].includes(o.artId)
   model.scale.multiplyScalar(o.fixtureScale??(gate?.05:vehicle?1/70:o.artId==='subway' ? .015 : o.artId==='hydrant'?.014:o.artId==='fountain'?1/60:1/56))
   group.add(model)
   if(o.artId==='chessTable'||o.artId==='dominoTable'){
    const roster=pairs[o.artId]
    group.userData.playTurn=seatTablePlayers(model,o.artId==='chessTable',texture,dominoes?[17,2]:roster[seats[o.artId]++%roster.length])
    globalThis.parkChess.register(group,model,dominoes?'dominoes':o.artId==='chessTable'?'chess':'checkers')
    group.userData.playTurn(0)
   }
   group.userData.fixed=true
   // Fit only the contact area to the grade. Keep the upper frame rigid.
   if(streetKit.skateParts[o.artId]){
    fitSkatePiece(group,model,o.artId)
   }else if(model.userData.fitCourt){
    group.userData.fitGrade=(x,z,a,k)=>{
     const scale=k/56,c=Math.cos(a)*scale,s=Math.sin(a)*scale
     model.userData.fitCourt((u,v)=>(surfaceY(x+c*u+s*v,z+c*v-s*u,true)+.034-group.position.y)/scale)
    }
   }else if(!gate&&!vehicle&&a.layer==='Props'&&!['ball','pigeon','cat','subway'].includes(o.artId)){
    // Always refit from the artist's original mesh, even across repeated
    // rotations and undo. Only vertices at the feet follow the local grade.
    const bases=model.children.filter(m=>m.isMesh).map(({geometry})=>{
     const p=geometry.attributes.position,feet=[]
     for(let i=0;i<p.count;i++)if(p.getY(i)<21)feet.push(i,p.getY(i))
     return {geometry,p,feet}
    })
    group.userData.fitGrade=(x,z,a,k)=>{
     const gx=(surfaceY(x+.25,z)-surfaceY(x-.25,z))*2
     const gz=(surfaceY(x,z+.25)-surfaceY(x,z-.25))*2
     const c=Math.cos(a),s=Math.sin(a),{x:sx,y:sy,z:sz}=model.scale
     const u=(gx*c-gz*s)*sx,v=(gx*s+gz*c)*sz
     for(const {geometry,p,feet} of bases){
      for(let j=0;j<feet.length;j+=2){
       const i=feet[j],y=feet[j+1],blend=Math.min(1,(21-y)/17)
       p.setY(i,y+blend*(u*p.getX(i)+v*p.getZ(i)-.018)/sy)
      }
      p.needsUpdate=true;geometry.boundingBox=null;geometry.boundingSphere=null
     }
    }
    if(!editableArt(a))group.userData.fitGrade(x,z,0,1)
   }
   if(o.artId==='subway'){
    subwayOpening(model,o,x,z,group)
   }
   if(o.artId==='fountain')group.userData.waterPose=fitFountain(model,x,z,WEATHER.addWater(x-.22,z,.9,'fountain'))
   const footprint=vehicle?[vehicle.L*25,vehicle.W*25]:({chessTable:[75,36],dominoTable:[75,36],stoopSale:[47,23],glassTower:[38,38],worksite:[285,190],playTower:[130,51],climber:[70,65],swings:[132,53],barrier:[53,26],dolly:[24,27],weekly:[24,16],phone:[25,18],bench:[73,24],cart:[77,26],pretzelCart:[77,26],iceCreamCart:[77,26],bike:[60,8],guard:[73,35],fence:[67,6],
    planter:[56,21],crate:[33,17],fruit:[62,22],subway:[93,10],chair:[22,27],
    rack:[26,6],board:[24,24],news:[23,17],mail:[26,17],shrub:[65,35]})[o.artId]
   if(gate&&o.r){
    const plaza=o.artId==='plazaArch'
    for(const dx of plaza?[-6.15,6.15]:[-5.7,0,5.7])solids.push({x:x+dx,z,hx:plaza?2.35:.88,hz:plaza?5.35:.9})
   }else if(o.edition!=null)solids.push({x,z,hx:.23,hz:.275,h:1.12})
   else if(footprint&&(corner||o.r))solids.push({x,z,hx:footprint[0]*model.scale.x,hz:footprint[1]*model.scale.z})
   else if(o.artId==='skateRail')solids.push({x,z,hx:1.305,hz:.036,h:.56,skateRail:group.skateRail})
   else if(o.r)solids.push({x,z,r:o.r})
  }else{
   const m=plane(a.w/56,a.h/28,map(o))
   m.geometry.rotateX(-Math.PI/2)
   const pos=m.geometry.attributes.position
   for(let i=0;i<pos.count;i++)pos.setY(i,surfaceY(x+pos.getX(i),z+pos.getZ(i))-group.position.y+.035)
   group.add(m)
  }
  scene.add(group)
  const item={group,m:group,x,z,o:{...o}}
  drawn.push(item)
  if(o.artId==='subway')FI.subway.push(item.o)
  if(editableArt(a))registerEditable(o,solids[solidIndex],[item],item.o)
  else if(o.editScale!=null){
   group.scale.multiplyScalar(o.editScale)
   const s=solids[solidIndex]
   if(s?.r)s.r*=o.editScale
   if(s?.hx){s.hx*=o.editScale;s.hz*=o.editScale}
  }
 }
 for(const o of Object.values(data.world||{}))if(o.fixtureSlot==null)addOne(o)
 if(!data.streetPreview){
  for(const o of meetingFencePanels(AVE[1]))addOne(data.world?.[o.id]??o)
  for(const o of streetKit.playgrounds)addOne(data.world?.[o.id]??{...o,tone:data.district?.tone??3})
  // The pizza and record shops share a fenced passage into the loading bay.
  const gate=fixture(143000,'chainGap',shopRear-.28,serviceLanes[1].z,data.district?.tone??3,.14,
   {editAngle:270,railWidth:2.44,railLift:SWALK_LIFT})
  addOne(data.world?.[gate.id]||gate)
 }
 if(!corner)spawnEditable=addOne
 if(corner){
  // Reserve the width of the shoes around scenery, leaving walkable
  // treads unchanged. The original game collides at a tiny point.
  for(const s of solids.slice(startSolid)){
   if(s.h!==undefined)continue
   if(s.r!==undefined)s.r+=.19
   else {s.hx+=.18;s.hz+=.18}
  }
  for(const a of data.actors)solids.push({x:a.x,z:a.z,r:a.who===3?.43:.56})
  // The default parking spots can land directly on a foot or a stair.
  const parked=[]
  for(const ride of globalThis.RIDES||[]){
   if(ride.ridden||Math.abs(ride.x-corner.x)>12||Math.abs(ride.z+4.5)>1.8)continue
   const radius=ride.w/2+.12
   const preferred=({bike:-7.4,scooter:5.55,skate:8.5}[ride.kind]??9)
   const candidates=[preferred,...Array.from({length:45},(_,i)=>i/2-11)]
   const offset=candidates.find(dx=>[...solids,...parked].every(o=>{
    const u=Math.abs(corner.x+dx-o.x),v=Math.abs(-4.95-o.z)
    return o.r!==undefined?Math.hypot(u,v)>radius+o.r:u>o.hx+radius||v>o.hz+.34
   }))
   if(offset===undefined)continue
   ride.x=corner.x+offset
   ride.z=-4.95
   parked.push({x:ride.x,z:ride.z,r:radius})
   ride.m.position.set(ride.x,surfaceY(ride.x,ride.z),ride.z)
  }
 }
 return time=>{
  if(animateCorner)animateCorner(time)
  const dx=cam.position.x-P.x,dz=cam.position.z-P.z
  for(const {group,o} of drawn){
   const u=o.x-P.x,v=o.z-P.z,f=(dx*u+dz*v)/(dx*dx+dz*dz||1)
   const q=Math.min(1,Math.max(0,f)),k=o.editScale??1
   group.visible=!group.userData.editHidden
   if(group.visible&&group.userData.playTurn&&u*u+v*v<42*42)group.userData.playTurn(time)
   const a=radians(o.editAngle||0),c=Math.cos(a),s=Math.sin(a),rx=dx*q-u,rz=dz*q-v
   const blocked=group.visible&&!window.labEditing&&(o.w?Math.abs(rx*c-rz*s)<o.w*k/2&&Math.abs(rx*s+rz*c)<o.d*k/2:o.layer==='Trees'&&f>0&&f<1&&Math.hypot(u-dx*f,v-dz*f)<.7)
   if(!!group.userData.blocked===blocked)continue
   group.userData.blocked=blocked
   group.traverse(obj=>{
    if(!obj.material)return
    for(let p=obj;p;p=p.parent)if(p.userData.isPerson)return
    const tint=mat=>{
     if(!blocked)return originals.get(mat)||mat
     if(!screens.has(mat)){
      const screen=seeWhole(mat)
      screens.set(mat,screen);originals.set(screen,mat)
     }
     return screens.get(mat)
    }
    obj.material=Array.isArray(obj.material)?obj.material.map(tint):tint(obj.material)
   })
  }
 }
}

function subwayOpening(model,o,x,z,group){
    // The pavement is continuous in the game. Trace the same eight treads
    // through its opening without cutting a hole through the whole street mesh.
    const aperture=new THREE.PlaneGeometry(160,81).rotateX(-Math.PI/2)
    const pos=aperture.attributes.position
    // Refit the aperture after moving, rotating or scaling either model type.
    group.userData.fitGrade=()=>{
     model.updateWorldMatrix(true,false)
     const wp=new THREE.Vector3(),scaleY=model.matrixWorld.elements[5]
     for(let i=0;i<pos.count;i++){
      wp.set(pos.getX(i),0,pos.getZ(i)).applyMatrix4(model.matrixWorld)
      pos.setY(i,(surfaceY(wp.x,wp.z)+.045-wp.y)/scaleY)
     }
     pos.needsUpdate=true;aperture.boundingBox=aperture.boundingSphere=null
    }
    group.userData.fitGrade()
    const mat=new THREE.ShaderMaterial({
     uniforms:{stone:{value:new THREE.Color(streetKit.colors(o.tone).stone)}},
     vertexShader:`
      varying vec2 opening;
      varying vec3 ray;
      void main(){
       vec4 eye=modelViewMatrix*vec4(position,1.);
       opening=position.xz;
       ray=eye.xyz*mat3(modelViewMatrix);
       gl_Position=projectionMatrix*eye;
      }`,
     fragmentShader:`
      uniform vec3 stone;
      varying vec2 opening;
      varying vec3 ray;
      void main(){
       vec2 slope=ray.xz/max(-ray.y,.0001);
       vec3 col=vec3(.15,.17,.15);
       for(int i=0;i<8;i++){
        float j=float(i);
        vec2 p=opening+slope*(2.+10.*j);
        if(abs(p.y)>40.||p.x>80.)break;
        float t=p.x+80.-20.*j;
        if(t<20.){
         float shade=t<0.?.52:(t<1.7?.32:1.);
         col=stone*shade*(1.-.105*j);
         if(i==0&&t>=0.&&t<4.)col=vec3(.94,.73,.3);
         break;
        }
       }
       gl_FragColor=vec4(col,1.);
      }`
    })
    model.add(new THREE.Mesh(aperture,mat))
}

// The shop door spans x=99..153 on the 242-unit frontage. Both the
// Playtest start and exit follow the actual, possibly edited, storefront.
function sodaFront(r){
 const {x,z,w,d,editScale:k=1}=r.o,yaw=r.items[0].m.rotation.y
 const side=r.parcel?r.o.nx:r.o.turn%2,nx=Math.sin(yaw),nz=Math.cos(yaw)
 const depth=(side?w:d)/2,unit=(side?d:w)/242
 const fx=x+nx*depth*k,fz=z+nz*depth*k
 const local=(u,v)=>({x:fx+(nz*u+nx*v)*k,z:fz+(nz*v-nx*u)*k})
 // Keep a full shoe's clearance from the lemonade table when scaled down.
 const center=Math.min(.22,Math.max(-2*unit,SHOE_CLEARANCE/k-.28))
 return {fx,fz,nx,nz,k,unit,yaw,local,center}
}
function sodaApproach(r,distance=2.6){
 const {local,center,yaw}=sodaFront(r)
 return {...local(center,distance),yaw}
}
// Street businesses follow their owning parcel, including placed copies.
function sodaStations(texture){
 const shops=[]
 for(const r of editableObjects.values()){
  if((r.modelId||r.o.artId)!=='soda209')continue
  const T=THREE,root=new T.Group(),c=streetKit.pen(r.o.tone??3)
  root.name='209 Soda Station · lemonade';scene.add(root)
  const {ink,clay,red,paper,yellow,brown,green,pine,mint,blue,sand,umber}=c
  const {box,rod,oval,stroke,finish}=cornerPen(root,c,ink)
  const {g,doc,times}=streetKit
  function card(parent,s,w,h,x,y,z,angle=0){
   const map=texture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(doc(s,w,h,5)))
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,alphaTest:.42,side:T.DoubleSide}))
   m.position.set(x,y,z);m.rotation.x=angle;parent.add(m)
   return m
  }
  // Folding table, crossed legs, lemonade and enamel bowl.
  box(-119,53,106,181,4,51,paper,1)
  for(const x of [-193,-45])for(const s of [-1,1])rod([x,2,106+s*21],[x,51,106-s*19],1.7,pine,.7)
  rod([-193,18,106],[-45,18,106],1.2,pine,.6)
  oval(-117,59,106,19,blue,.9,5,14)
  for(let j=0;j<5;j++)oval(-129+j*6,63+j%2*4,109-j%2*4,4.6,yellow,.6,4,4)
  rod([-53,55,105],[-53,81,105],8,'#f9c856',.9,10)
  rod([-53,81,105],[-53,84,105],10,blue,.9)
  stroke([[-45,77,105],[-38,75,105],[-38,65,105],[-46,62,105]],1.7,blue)
  oval(-53,69,114,5,paper,.5,5,1);oval(-53,69,115,4,yellow,0,4,1)
  for(const x of [-86,-74,-62])rod([x,55,121],[x,67,121],3.5,paper,.65,5)
  const lemon=c.e(0,0,10,7,yellow,1)+c.line('M-6 0Q-4 -4 1 -4',1.5,paper)+c.e(7,-7,4,2,green,.9)
  card(root,c.box(2,2,133,24,'#fceba8',1.6)+g(lemon,16,15,.92,-17)+c.label('LEMONADE',64,8,9.4,ink,2)+c.label('1',119,8,10,ink,2)+c.line('M112 9q-8 -3 -6 3l5 2q3 5 -5 3M109 6v14',1.25),137,28,-119,39,133)
  // Five plush toys on the sill and two beside the lemons. Their pots stay planted.
  const toys=[]
  function cactus(x,y,z,i){
   const pot=i%2?clay:'#c77946',f=['#65ae76','#88b955','#409976'][i%3]
   rod([x,y,z],[x,y+10,z],6,pot,.7,8)
   rod([x,y+9,z],[x,y+12,z],9,brown,.7)
   const pivot=new T.Group();pivot.position.set(x,y+11,z);root.add(pivot)
   const shape='M11 32Q14 25 10 23Q0 22 2 14Q5 10 8 16L12 16Q7 3 15 3Q25 2 20 18Q24 20 25 15Q30 11 30 18Q29 26 20 24L19 32Z'
   let art=c.p(shape,f,1.4)+c.line('M14 14q2 3 4 0',1.2)
   for(const u of [14,18])art+=c.e(u,10,2,2.4,paper,.5)+c.e(u+.45,10,1,1.3)
   for(const [u,v] of [[6,18],[16,22],[13,20],[18,27],[15,29],[27,20]])art+=c.e(u,v,.75,.75,mint)
   art+=times(5,j=>g(c.e(0,2.4,1.6,2,i%2?yellow:'#ffa5a0',.4),21,5,1,j*72))+c.e(21,5,1.6,1.6,clay)
   card(pivot,art,32,33,0,16,0);toys.push(pivot)
  }
  box(-135,112,10,143,5,22,brown)
  for(let i=0;i<5;i++)cactus(-192+i*30,115,12,i)
  cactus(-198,55,95,5);cactus(-151,55,92,6)
  // A pot of sidewalk flowers beside the apartment entrance.
  rod([186,1,34],[186,28,34],12,sand,1,17)
  rod([186,24,34],[186,29,34],18,sand,.9)
  for(let i=0;i<8;i++){
   const a=i*2.4,x=186+15*Math.sin(a),z=34+12*Math.cos(a)
   oval(x,33+i%3*4,z,8,i%2?green:pine,.65,10,7)
   if(i%2)oval(x,44+i%3*4,z,6,c.pink,.7)
  }
  // Enamel octagon on a folding sidewalk stand, readable from both directions.
  for(const x of [98,126])for(const s of [-1,1])rod([x,1,66+s*22],[x,76,66],2,brown,.7)
  const octagon='M25 2H55L78 25V55L55 78H25L2 55V25Z'
  const sign=c.p(octagon,paper,1.8)+g(c.p(octagon,'#cf3934',0),5,5,.875)+c.label('SODA',40,32.5,14.5,paper,2)
  for(const side of [-1,1]){
   const plate=card(root,sign,80,80,112,44,66+side*13,side*-.275)
   plate.material.side=T.FrontSide
   if(side<0)plate.rotateY(Math.PI)
  }
  finish()
  card(root,times(3,i=>g(c.e(0,0,13,8,'none',1.4,'#ffe489')+c.line('M-9 0Q-6 -7 10 -2M7 -6q6 -11 10 -3Z',1.4,paper),18+i*41,19+i%2*13,1,-23+i*10)),125,47,-117,1,179,-Math.PI/2)
  const kids=[15,4].map((ch,i)=>{
   const m=charSprite(ch);m.userData.sodaKid=i+1;m.userData.castIndex=5
   scene.add(m);return m
  })
  const door=r.items[0].m.getObjectByName('209 Soda Station · shop door')
  const table={},board={},entry={leaves:door?[door]:[]}
  let lastPose=null
  shops.push((dt,t)=>{
   const {x,z}=r.o,{fx,fz,nx,nz,k,unit,yaw:a,local,center}=sodaFront(r)
   const visible=!r.hidden&&!r.o.deleted
   function solid(s,u,v,w,d){
    const j=solids.indexOf(s)
    if(!visible){if(j>=0)solids.splice(j,1);return}
    Object.assign(s,local(u,v),{hx:w*k,hz:d*k,editRotation:a})
    if(j<0)solids.push(s)
   }
   if(!lastPose||lastPose.x!==x||lastPose.z!==z||lastPose.k!==k||lastPose.a!==a||lastPose.visible!==visible){
    solid(table,-1.19,.81,.9,.51);solid(board,1.12,.66,.39,.24)
    lastPose={x,z,k,a,visible}
    // Leave the outward-facing chase camera on the sidewalk, clear of the door.
    entry.exit={...local(center,(CAM_BACK+.4)/k),yaw:a+Math.PI}
   }
   const dx=P.x-fx,dz=P.z-fz,u=(nz*dx-nx*dz)/k,v=(nx*dx+nz*dz)/k
   root.visible=visible&&Math.hypot(dx,dz)<60*k
   for(const m of kids)m.visible=root.visible
   const lemonade=v>0&&v<1.32+.85/k&&Math.abs(u+1.19)<.89
   const offset=Math.abs(u+2*unit)
   const near=root.visible&&!lemonade&&v>0&&v<.95+.65/k&&offset<34*unit
   if(!INTERIOR.busy||INTERIOR.on)entry.entering=false
   if(INTERIOR.cool===entry&&!INTERIOR.busy&&(!root.visible||!inp.F&&!inp.B||v*k>CAM_BACK+1))INTERIOR.cool=null
   const ready=near&&!INTERIOR.busy&&INTERIOR.cool!==entry&&P2.canVisitShop()
   const open=streetDoor(entry,ready,dt)
   if(!root.visible)return null
   root.position.set(fx,r.items[0].m.position.y,fz);root.rotation.y=a;root.scale.setScalar(.01*k)
   toys.forEach((m,i)=>m.rotation.z=.155*Math.sin(4.7*t+i*1.6))
   kids.forEach((m,i)=>{
    const q=local(-1.19+(i-1)*.57,.53)
    m.position.set(q.x,root.position.y,q.z)
    window.paintResident?.(m,dt,nx,nz,Math.abs(u+1.2)<2&&v<4&&v>0&&(t+i*2)%8<1.7?'Wave':'Idle')
    m.scale.setScalar([1.59,1.51][i]*k)
   })
   if(lemonade)return 'lemonade'
   if(near&&v<.25+.9/k&&offset<24*unit){
    entry.walkIn=open&&forwardStride>0&&Math.cos(P.yaw-a)>.65&&v*k<=SHOE_CLEARANCE+.17*k+(globalThis.doorReach?.()||0)
    P2.sodaEntrance=entry
    return 'soda209'
   }
   return null
  })
 }
 return (dt,time)=>{
  window.sodaCounter=null;P2.sodaEntrance=null
  for(const update of shops)window.sodaCounter=update(dt,time)||window.sodaCounter
 }
}
