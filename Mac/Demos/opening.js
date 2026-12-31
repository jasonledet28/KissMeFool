// Borrow the original actor layers for just one render pass. The editor,
// mirrors and other scene renders see the ordinary playable meshes.
const placed3=[]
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
 try{
  enabled=true
  syncFeet()
  syncCast(now,0,true,rendererPass.includeCast)
  townVisible=syncTown3(now,true)
  flockVisible=syncFlock3(now,true)
  basketVisible=syncBasket3(now,true)
  ropeVisible=syncRope3(now,true)
  peopleVisible=syncPeople3(now,true)
 }catch(error){
  restore()
  fallback(error)
 }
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
    cam.position.distanceToSquared(m.position)>32*32)return null
 const angle=phase*TAU,s=globalThis.labCastUnits?.['r'+h.ch]??.79/224,beat=sin(angle)
 return [m.position.x+s*h.side*(44+4*beat),
         m.position.y+s*(78-12*cos(angle)),m.position.z+s*(34+12*beat)]
}
const rendererPass={setTown:syncTown3.setup,roles:castRoles,placed3,sync,draw,wireCotton,ordinaryPair,streetStride,inGame,ropeGrip3,includeCast:false}
return rendererPass
