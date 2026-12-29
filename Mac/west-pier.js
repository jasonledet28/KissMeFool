// West waterfront. Batch the static boardwalk separately from the moving ride.
function westPier(T){
 const pier=new T.Group(),p=WEST_PIER
 pier.name='Carousel pier'
 // Local +Z points out to sea, +X points south along the promenade.
 pier.rotation.y=-Math.PI/2
 pier.position.set(WEST_FENCE_X,0,p.z)
 const ink='#413a31',timber='#785039',iron='#385452',brass='#e1a444',pine='#40635c'
 const {box,rod,oval,finish}=cornerPen(pier,{ink},ink)
 const {neck,half,run}=p,end=run+half*2,top=d=>westPierY(WEST_FENCE_X-d)
 const grain=['#cca075','#c89970','#d2a57c','#c7956a','#ce9d70','#d5a97e']
 // A continuous dark bed shows through the joints between the planks.
 function planks(a,b,w,n){
  const pitch=Math.atan2(top(b)-top(a),b-a),len=(b-a)/Math.cos(pitch)
  box(0,(top(a)+top(b))*.5-.136,(a+b)/2,2*w,.2,len,timber,0,-pitch)
  for(let i=0;i<n;i++){
   const d=a+(b-a)*(i+.5)/n,y=top(d)
   box(0,y-.033,d,w*2,.065,len/n-.018,grain[(i*17+Math.floor(i/3))%grain.length],0,-pitch)
   if(w===half)for(const x of [-1,1])box(x*(2.1+.76*(i%4)),y+.001,d,.018,.005,len/n-.02,timber,0,-pitch)
  }
 }
 planks(0,run,neck,34)
 planks(run,end,half,50)
 const posts=new Set()
 function post(x,d,lamp){
  const key=x+':'+d
  if(posts.has(key))return
  posts.add(key)
  const y=top(d),u=[x,y-.22,d]
  rod([x,waterY(WEST_FENCE_X-d)-.76,d],u,.161,timber,.012,.16)
  rod(u,[x,y+.79,d],.091,pine,.009)
  rod([x,y+.68,d],[x,y+.75,d],.099,brass)
  if(!lamp)return
  rod([x,y+.78,d],[x,y+1.86,d],.056,iron,.01)
  rod([x,y+1.84,d],[x,y+1.95,d],.103,iron,.008,.177)
  oval(x,y+2.12,d,.161,'#fff1bf',.014,.212)
  rod([x,y+2.27,d],[x,y+2.38,d],.207,iron,.008,.055)
  oval(x,y+2.4,d,.046,brass,.008)
 }
 function rail(x0,d0,x1,d1,count,lights=false){
  const at=(t,h)=>[x0+(x1-x0)*t,top(d0+(d1-d0)*t)+h,d0+(d1-d0)*t]
  for(const h of [.13,.36,.64])rod(at(0,h),at(1,h),h===.64?.044:.021,iron,.006)
  for(let j=0;j<=count;j++){
   const [x,,d]=at(j/count,0)
   post(x,d,lights&&(j===0||j===count))
  }
  solids.push({x:WEST_FENCE_X-(d0+d1)/2,z:p.z+(x0+x1)/2,hx:Math.abs(d0-d1)/2+.077,hz:Math.abs(x0-x1)/2+.077})
 }
 for(const s of [-1,1]){
  rail(s*neck,0,s*neck,run,5,true)
  rail(s*neck,run,s*half,run,3,true)
  rail(s*half,run,s*half,end,8,true)
 }
 rail(-half,end,half,end,8)
 finish()
 return pier
}

function installWaterfront(T){
 const p=WEST_PIER,pier=westPier(T),ride=lacesCarousel(T)
 ride.group.position.set(p.x,p.y,p.z)
 ride.group.rotation.y=Math.PI/2
 solids.push({x:p.x,z:p.z,r:3.6})
 for(const dx of [-4.72,4.72])for(const dz of [-4.72,4.72]){
  solids.push({x:p.x+dx,z:p.z+dz,hx:.13,hz:.13})
 }
 const liberty=harborLiberty(T),lx=WEST_WATER_X-42
 liberty.position.set(lx,waterY(lx),20)
 liberty.rotation.y=Math.PI/2
 const spray=liberty.getObjectByName('Liberty spray')
 const bridge=brooklynBridge(T),jax=jaxLobsters(T)
 bridge.add(bridgeApproach(T))
 scene.add(bridge,liberty,pier,ride.group,jax)
 return (dt,time)=>{
  const {x,z}=cam.position
  const outside=!INTERIOR.on
  const far=scene.fog.far
  bridge.visible=outside
  jax.visible=outside&&Math.hypot(x-jax.position.x,z-jax.position.z)<far+15
  pier.visible=ride.group.visible=outside&&Math.hypot(x-p.x,z-p.z)<far+22
  liberty.visible=outside&&Math.hypot(x-lx,z-liberty.position.z)<far+15
  if(ride.group.visible)ride.step(dt)
  if(liberty.visible){
   const pulse=Math.sin(time*3.6)
   spray.scale.set(.96+.04*pulse,1+.04*Math.sin(time*3.6-.8),1)
  }
 }
}
