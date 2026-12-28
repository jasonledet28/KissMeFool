// Render directly from the ride meshes. Inline PNGs keep a standalone SVG
// portable when it is saved, rasterized, or loaded as a character texture.
;(()=>{
 if(globalThis.riderPreview)return
 const cache=new Map(),models=new Map()
 let renderer,scene,camera
 globalThis.riderPreview=(act,v,cycleScale,id,u,who)=>{
  const T=THREE,bike=act==='Bicycle',board=act==='Skateboard'
  const kind=bike?'bike':board?'skate':'scooter'
  const scale=bike?2*cycleScale:board?1.6:who===3?.96:1.65
  const phase=bike?Math.round(u*16)%16:0
  const variant=id%3,style=kind+variant,key=style+'/'+v+'/'+phase
  if(!cache.has(key)){
   if(!renderer){
    renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})
    renderer.setSize(544,448,false)
    scene=new T.Scene()
    camera=new T.OrthographicCamera(-68,68,100,-12,.01,420)
   }
   if(!models.has(style)){
    const paint=['#56bcb1','#99bcdc','#ffbf24'][variant]
    const opt=bike?{paint,ridePedals:true}:board?{print:variant,wheel:[undefined,'#fff2ce','#56bcb1'][variant]}:{paint:['#ffbf24','#56bcb1','#e65a50'][variant]}
    models.set(style,streetModel3(T,kind,opt))
   }
   const m=models.get(style),angle=v*Math.PI/4
   for(const {s,arm,pad} of m.userData.pedals||[]){
    const a=phase*Math.PI/8+Math.atan2(6,7)
    arm.rotation.z=-a
    pad.position.set(s*Math.hypot(7,6)*Math.cos(phase*Math.PI/8),24-s*Math.hypot(7,6)*Math.sin(phase*Math.PI/8),s*11)
   }
   camera.position.set(200*Math.cos(angle),board?20:0,200*Math.sin(angle))
   camera.lookAt(0,0,0)
   scene.add(m)
   renderer.render(scene,camera)
   scene.remove(m)
   cache.set(key,renderer.domElement.toDataURL('image/png'))
   if(cache.size>160)cache.delete(cache.keys().next().value)
  }
  return '<image x="'+(-68*scale)+'" y="'+(-100*scale)+'" width="'+(136*scale)+'" height="'+(112*scale)+'" href="'+cache.get(key)+'"/>'
 }
})()
