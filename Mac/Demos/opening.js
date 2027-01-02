// Borrow the original actor layers for just one render pass. The editor,
// mirrors and other scene renders see the ordinary playable meshes.
const placed3=[],participants=new Set()
const isRide3=act=>act==='Skateboard'||act==='Scooter'||act==='Bicycle'
const cameraPoint3=V()
function castSourceVisible(m){
 if(!m?.visible||!m.parent||!m.layers.mask||m.userData.streetAlpha===0)return false
 const stage=INTERIOR.on?INTERIOR.scene:scene
 let p=m.parent
 while(p&&p!==stage){if(!p.visible)return false;p=p.parent}
 if(p!==stage)return false
 if(!INTERIOR.on&&typeof inkInView==='function'){
  const v=m.getWorldPosition(cameraPoint3)
  if(!inkInView(v.x,v.y,v.z))return false
 }
 return true
}
// The source remains the single owner of collisions, dialogue, movement
// and mission state. Register it once, even when a scene borrows a walker.
function follow(m,role,unit){
 if(!role){participants.delete(m);return}
 const u=m.userData
 u.modelRole3=role;u.modelUnit3=unit
 participants.add(m)
}
function setTown(...args){
 participants.clear()
 syncTown3.setup(...args)
}
let townVisible=false,enabled=false,flockVisible=false,basketVisible=false,ropeVisible=false,peopleVisible=false
function restore(){
 enabled=false
 syncFeet(false)
 syncCast(now,0,false)
 syncRope3(now,false)
 syncTown3(now,false)
 syncBasket3(now,false)
 syncFlock3(now,false)
 syncPeople3(now,false)
}
function fallback(error){
 window.openingCast=null
 console.warn('Opening render unavailable, keeping drawn actors.',error)
}
function inGame(){
 return (state==='play'||state==='near')&&!window.labEditing&&!window.studySync
}
function sync(active=true){
 if(!active||!inGame())return restore()
 const count=placed3.length
 try{
  enabled=true
  for(const m of participants){
   if(!m.parent){participants.delete(m);continue}
   if(castSourceVisible(m))placed3.push(m)
  }
  syncFeet()
  syncCast(now,0,true,rendererPass.includeCast)
  townVisible=syncTown3(now,true)
  flockVisible=syncFlock3(now,true)
  basketVisible=syncBasket3(now,true)
  ropeVisible=syncRope3(now,true)
  peopleVisible=syncPeople3(now,true)
  for(const m of placed3)m.userData.presented3=m.layers.mask===0
 }catch(error){
  restore()
  fallback(error)
 }finally{placed3.length=count}
}
function draw(){
 if(!enabled)return
 try{
  if(townVisible||shoes.visible||flockVisible||basketVisible||ropeVisible||peopleVisible||bird.root.visible||mt.root.visible||gran.root.visible||ghost.root.visible)drawActorLayer()
 }catch(error){
  fallback(error)
 }finally{
  restore()
 }
}
// Ink the plain hanging strings in the same paper white as the bow. The
// strip is a few pixels across, so filtering a folded canvas texture here
// would let its dark borders bleed into the center when the camera moves.
const wireCotton=new T.ShaderMaterial({
 side:T.DoubleSide,transparent:true,blending:T.NoBlending,depthWrite:false,
 extensions:{derivatives:true},
 vertexShader:`
  varying float across;
  void main(){
   across=uv.x;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
 fragmentShader:`
  varying float across;
  void main(){
   float px=length(vec2(dFdx(across),dFdy(across)));
   float rim=clamp(px,.105,.19);
   float edge=min(across,1.-across);
   float aa=clamp(.5*px,.001,.15);
   float cotton=smoothstep(rim-aa,rim+aa,edge);
   vec3 color=mix(vec3(65.,49.,36.),vec3(255.,253.,242.),cotton)/255.;
   gl_FragColor=vec4(color,32./255.);
  }`
})
// The projected hand in the sprite changes sides as the camera turns.
// A modeled grip instead describes one circle in the same world space
// as the ribbon. Keep the sprite anchor for distant or hidden actors.
function ropeGrip3(h,phase){
 const m=h.m
 if(!m?.visible||!m.layers.mask||m.parent!==scene||INTERIOR.on||
    !castSourceVisible(m))return null
 const angle=phase*TAU,s=globalThis.labCastUnits?.['r'+h.ch]??.79/224,beat=sin(angle)
 return [m.position.x+s*h.side*(44+4*beat),
         m.position.y+s*(78-12*cos(angle)),m.position.z+s*(34+12*beat)]
}
const rendererPass={setTown,follow,modelParts:syncTown3.parts,roles:castRoles,placed3,sync,draw,wireCotton,ordinaryPair,soleRims:HighTops.model.soleRims,streetStride,shoeOpening:gran.shoeOpening,inGame,ropeGrip3,includeCast:false}
return rendererPass
