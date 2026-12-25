// The facade baseline stays level. Terrain reveals only the downhill part
// of this warm concrete footing. Share one mesh design across all parcels.
function buildingFooting(group,width,depth,height=1,x=0,z=0){
 const base=new THREE.Mesh(buildingFooting.box??=new THREE.BoxGeometry(1,1,1),
  buildingFooting.finish??=new THREE.MeshBasicMaterial({color:0x847f76}))
 base.name='Concrete foundation'
 base.scale.set(width,height,depth)
 base.position.set(x,-height/2,z)
 group.add(base)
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
function addStreetArt(data,texture){
 const corner=data.streetPreview&&data.cornerStudy
 const startSolid=solids.length
 const animateCorner=corner?cornerWalk(corner.x,corner.tone,texture,Object.values(data.world).filter(o=>o.artId&&!o.deleted),corner.block,data.world[corner.guard]):null
 const cache=new Map(),drawn=[]
 function map(o,side=false){
  const key=o.artId+':'+o.tone+':'+side+JSON.stringify(o.kit||{})
  if(!cache.has(key))cache.set(key,texture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(streetKit.asset(o.artId,o.tone,side,true,data.windowFrame,o.kit))))
  return cache.get(key)
 }
 function addOne(o){
  if(!o.artId||o.deleted)return
  if(o.artId==='dumpster'){
   if(missionBinIndex(o.id)>=0)return
   const {x,z}=o,bin=BLOCK_STORY.buildDumpster({tag:'TRASH',color:streetKit.colors(o.tone).pine,pt:[x,z],yaw:0})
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
  if(a.wall){
   const w=o.turn%2?o.d:o.w,d=o.turn%2?o.w:o.d,h=a.h*w/242
   const kit=streetKit.building(o.artId,o.kit,data.windowFrame),detail=(corner&&!o.turn)||!!o.kit
   if(detail){
    if(corner)group.position.y=H(x,z+d/2)+SWALK_LIFT+.026
    makeCornerFront(group,o,texture,group.position.y,data.windowFrame)
   }
   group.rotation.y=o.turn*Math.PI/2
   const body=new THREE.Mesh(new THREE.BoxGeometry(w-.035,h*.91,d-.04),new THREE.MeshBasicMaterial({color:streetKit.colors(o.tone)[kit.wall]}))
   if(detail){body.scale.z=(d-.46)/(d-.04);body.position.z=-.22}
   body.position.y=h*.455;group.add(body)
   plainSides(group,w,d,h-kit.roofY*w/242,streetKit.colors(o.tone)[kit.wall])
   for(const rear of detail?[true]:[false,true]){
    const face=plane(w*256/242,h,map(o,rear?'rear':false))
    face.position.set(0,h/2,rear?-d/2:d/2)
    face.rotation.y=rear?Math.PI:0
    group.add(face)
   }
   if(kit.tank&&!detail){
    const tank=streetModel3(THREE,'roof',{tone:o.tone})
    tank.scale.set(w/242,.9*w/242,w/242)
    tank.position.set(28*w/242,h-kit.roofY*w/242,d/2-70*w/242)
    group.add(tank)
   }
   if(kit.escape!=='off'){
    const {rows:floors,pitch}=kit,scale=w/242
    const rails=streetModel3(THREE,'escape',{floors,pitch,tone:o.tone})
    rails.scale.setScalar(scale)
    rails.position.set((kit.railX+60-128)*scale,(a.h-kit.top+10-floors*pitch)*scale,d/2+.01)
    group.add(rails)
   }
   solids.push({x,z,hx:o.w/2,hz:o.d/2})
  }else if(!streetKit.groundArt.has(o.artId)){
   const model=streetModel3(THREE,o.edition!=null?'newsBox':o.artId,{tone:o.tone,edition:o.edition})
   const vehicle=streetKit.fleet.find(v=>v.id===o.artId)
   const gate=['greenWood','plazaArch'].includes(o.artId)
   model.scale.multiplyScalar(o.fixtureScale??(gate?.05:vehicle?1/70:o.artId==='hydrant'?.014:o.artId==='fountain'?1/60:1/56))
   group.add(model)
   group.userData.fixed=true
   // Fit only the contact area to the grade. Keep the upper frame rigid.
   if(!gate&&!vehicle&&a.layer==='Props'&&!['ball','pigeon','cat'].includes(o.artId)){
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
   const footprint=vehicle?[vehicle.L*25,vehicle.W*25]:({stoopSale:[47,23],glassTower:[38,38],worksite:[285,190],playTower:[130,51],climber:[70,65],swings:[132,53],barrier:[53,26],dolly:[24,27],weekly:[24,16],phone:[25,18],bench:[73,24],cart:[77,26],bike:[60,8],guard:[73,35],fence:[67,6],
    planter:[56,21],crate:[33,17],fruit:[62,22],subway:[93,36],chair:[22,27],
    rack:[26,6],board:[24,24],news:[23,17],mail:[26,17],shrub:[65,35]})[o.artId]
   if(gate&&o.r){
    const plaza=o.artId==='plazaArch'
    for(const dx of plaza?[-6.15,6.15]:[-5.7,0,5.7])solids.push({x:x+dx,z,hx:plaza?2.35:.88,hz:plaza?5.35:.9})
   }else if(o.edition!=null)solids.push({x,z,hx:.23,hz:.275,h:1.12})
   else if(footprint&&(corner||o.r))solids.push({x,z,hx:footprint[0]*model.scale.x,hz:footprint[1]*model.scale.z})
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
  if(editableArt(a))registerEditable(o,solids[solidIndex],[item],item.o)
 }
 for(const o of Object.values(data.world||{}))if(o.fixtureSlot==null)addOne(o)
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
   const q=Math.min(1,Math.max(0,f))
   group.visible=!group.userData.editHidden&& (window.labEditing||!(o.w?Math.abs(dx*q-u)<o.w/2&&Math.abs(dz*q-v)<o.d/2:o.layer==='Trees'&&f>0&&f<1&&Math.hypot(u-dx*f,v-dz*f)<.7))
  }
 }
}

function subwayOpening(model,o,x,z,group){
    // The pavement is continuous in the game. Trace the same seven treads
    // through its opening without cutting a hole through the whole street mesh.
    const aperture=new THREE.PlaneGeometry(155,69).rotateX(-Math.PI/2)
    const pos=aperture.attributes.position
    for(let i=0;i<pos.count;i++){
     const wp=new THREE.Vector3(pos.getX(i),0,pos.getZ(i)).multiply(model.scale).applyQuaternion(model.quaternion)
     const y=surfaceY(x+wp.x,z+wp.z)-group.position.y
     pos.setY(i,(y+.045)/model.scale.y)
    }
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
       for(int i=0;i<7;i++){
        float j=float(i);
        vec2 p=opening+slope*(1.+7.*j);
        if(abs(p.x)>77.||p.y< -34.)break;
        float t=p.y-(25.-10.*j);
        if(t>=0.){
         float shade=t>10.?.43:(t>8.6?.21:1.);
         col=stone*shade*(1.-.125*j);
         break;
        }
       }
       gl_FragColor=vec4(col,1.);
      }`
    })
    model.add(new THREE.Mesh(aperture,mat))
}
