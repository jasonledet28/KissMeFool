// West waterfront. A continuous concrete walk ties the three landings to
// the square carousel plaza. Local +Z points seaward, +X runs south.
function westPier(T){
 const pier=new T.Group(),p=WEST_PIER
 pier.name='Carousel pier'
 pier.rotation.y=-Math.PI/2
 pier.position.set(WEST_FENCE_X,0,p.z)
 const ink='#413a31',iron='#385452',brass='#e1a444',pine='#40635c'
 const {box,rod,oval,finish}=cornerPen(pier,{ink},'meters')
 const {neck,half,run,walk,reach}=p,end=run+half*2,inner=run-walk,span=reach+neck
 const top=(x,d)=>westPierY(WEST_FENCE_X-d,p.z+x)
 const pos=[],colors=[]
 function face(color,a,b,c,e){
  const col=new T.Color(color)
  for(const v of e?[a,b,c,c,e,a]:[a,b,c]){
   pos.push(...v);colors.push(col.r,col.g,col.b)
  }
 }
 const at=(x,d,h=0)=>[x,top(x,d)+h,d]
 // Small variations in the individual pours and lightly scored seams.
 // Build a closed slab instead of leaving narrow gaps down to the water.
 const mix=['#d5cdbd','#d1cabb','#d8cfbf','#d4cbbc','#d8d1c1']
 function pour(x0,x1,d0,d1,n,m){
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=x0+(x1-x0)*i/n,b=x0+(x1-x0)*(i+1)/n
   const u=d0+(d1-d0)*j/m,v=d0+(d1-d0)*(j+1)/m
   const shade=mix[(i*7+j*13+i*j)%mix.length]
   face(shade,at(a,u),at(a,v),at(b,v),at(b,u))
   face('#aaa290',at(a,u,.003),at(a,v,.003),at(a+.014,v,.003),at(a+.014,u,.003))
   face('#b2a995',at(a,u,.003),at(a,u+.016,.003),at(b,u+.016,.003),at(b,u,.003))
   for(let k=0;k<11;k++){
    const x=a+.07+(b-a-.14)*((i*3+j*31+k*17)%43)/43
    const z=u+.07+(v-u-.14)*((i*7+j*9+k*13)%37)/37
    face(k%2?'#beb6a5':'#e6decf',at(x,z,.005),at(x-.01,z+.019,.005),at(x+.023+k%3*.02,z+.008,.005))
   }
  }
 }
 for(const x of [-reach,0,reach])pour(x-neck,x+neck,0,inner,4,4)
 pour(-span,span,inner,run,26,2)
 pour(-half,half,run,end,9,9)
 // Marine compass roses set flush in the concrete at the two junctions.
 for(const s of [-1,1]){
  const centre=s*reach,d=run-walk*.5
  const point=(i,r,h)=>at(centre+r*Math.sin(i*Math.PI/16),d+r*Math.cos(i*Math.PI/16),h)
  for(let i=0;i<32;i++){
   face('#477773',point(i,1.34,.009),point(i+1,1.34,.009),point(i+1,1.27,.009),point(i,1.27,.009))
   face(i%4?'#b69e7c':'#477773',point(i,1.22,.009),point(i+.22,1.22,.009),point(i+.22,1.10,.009),point(i,1.10,.009))
  }
  for(let i=0;i<8;i++){
   const mid=point(0,0,.01),tip=point(i*4,i%2?.74:1.07,.01)
   face('#477773',mid,tip,point(i*4+2,.33,.01))
   face('#fff0cb',mid,tip,point(i*4-2,.33,.01))
  }
 }
 const posts=new Set()
 function post(x,d,lamp){
  const key=x.toFixed(3)+':'+d.toFixed(3)
  if(posts.has(key))return
  posts.add(key)
  const y=top(x,d),u=[x,y-.23,d]
  const bottom=waterY(WEST_FENCE_X-d)-.42
  box(x,(bottom+u[1])/2,d,.38,u[1]-bottom,.38,'#827b70',0)
  box(x,y-.2,d,.45,.38,.45,'#b4aa96',.009)
  rod(u,[x,y+.8,d],.086,pine,.009)
  rod([x,y+.68,d],[x,y+.75,d],.098,brass)
  if(!lamp)return
  rod([x,y+.78,d],[x,y+1.86,d],.056,iron,.01)
  rod([x,y+1.84,d],[x,y+1.95,d],.103,iron,.008,.177)
  oval(x,y+2.12,d,.161,'#fff1bf',.014,.212)
  rod([x,y+2.27,d],[x,y+2.38,d],.207,iron,.008,.055)
  oval(x,y+2.4,d,.046,brass,.008)
 }
 // Each visible edge also contributes one solid. No internal join has a rail.
 function rail(x0,d0,x1,d1,lights=false){
  const count=Math.ceil(Math.hypot(x1-x0,d1-d0)/2.65)
  const v=(t,h)=>at(x0+(x1-x0)*t,d0+(d1-d0)*t,h)
  for(const h of [.13,.36,.64])rod(v(0,h),v(1,h),h===.64?.044:.021,iron,.006)
  for(let j=0;j<=count;j++){
   const [x,,d]=v(j/count,0)
   post(x,d,lights&&(j===0||j===count))
  }
  for(const [a,b,col] of [[0,-.085,'#ece1c9'],[-.085,-.37,'#b4ac9f'],[-.37,-.49,'#8f867a']]){
   face(col,v(0,a),v(1,a),v(1,b),v(0,b))
  }
  solids.push({x:WEST_FENCE_X-(d0+d1)/2,z:p.z+(x0+x1)/2,hx:Math.abs(d0-d1)/2+.077,hz:Math.abs(x0-x1)/2+.077})
 }
 for(const s of [-1,1]){
  rail(s*neck,0,s*neck,inner,true)
  rail(s*(reach-neck),0,s*(reach-neck),inner)
  rail(s*neck,inner,s*(reach-neck),inner)
  rail(s*span,0,s*span,inner,true)
  rail(s*span,run,s*span,inner,true)
  rail(s*span,run,s*half,run,true)
  rail(s*half,run,s*half,end,true)
 }
 rail(-half,end,half,end)
 const deck=new T.BufferGeometry()
 deck.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 deck.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const apron=new T.Mesh(deck,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 apron.name='Concrete esplanade'
 pier.add(apron)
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
  pier.visible=outside&&Math.hypot(x-p.x,z-p.z)<far+p.reach+p.run
  ride.group.visible=outside&&Math.hypot(x-p.x,z-p.z)<far+22
  liberty.visible=outside&&Math.hypot(x-lx,z-liberty.position.z)<far+15
  if(ride.group.visible)ride.step(dt)
  if(liberty.visible){
   const pulse=Math.sin(time*3.6)
   spray.scale.set(.96+.04*pulse,1+.04*Math.sin(time*3.6-.8),1)
  }
 }
}
