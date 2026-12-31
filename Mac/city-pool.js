// No P in Pool-Pool. The bathhouse faces 2nd St and the pool gate faces 1st.
function installCityPool(T){
 const {x,z,half,depth,front,gate,level,lift,waterX:w,waterZ:d,offset:m}=cityPool
 const deck=new T.Group(),base=level+lift,pi=Math.PI
 deck.name='City pool deck'
 deck.position.set(x,base,z)
 const ink='#2a3840',iron='#36585b',blue='#24799a',deep='#235371',cream='#fff5d9',sun='#ffca47',red='#df5042',aqua='#4bbaaf'
 const {box,rod,oval,finish}=cornerPen(deck,{ink},'meters')
 const grade=(u,v)=>H(x+u,z+v)-level
 const blockers=poolBarriers()
 function obstacle(u,v,hx,hz){blockers.push({x:x+u,z:z+v,hx,hz})}
 const hall=poolBathhouse(T)
 hall.position.z=front
 deck.add(hall)
 for(const s of [-1,1])box(s*(8.4+gate)/2,-.48,front-1.25,8.4-gate,.96,2.5,'#9a6651',0)
 // A single paved skirt follows the local grade. The same field supports
 // the shoes outside the arch and through the two runs alongside the water.
 const pavement=new T.BufferGeometry(),verts=[],uv=[],indices=[]
 function pave(u0,u1,v0,v1){
  const nx=Math.ceil((u1-u0)*2),nz=Math.ceil((v1-v0)*2)
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   const u=u0+(u1-u0)*i/nx,v=v0+(v1-v0)*j/nz,k=verts.length/3
   verts.push(u,grade(u,v),v)
   uv.push(.5+u/(2*half),.5-v/(2*depth))
   if(i&&j)indices.push(k-nx-2,k-1,k,k-nx-2,k,k-nx-1)
  }
 }
 pave(-half,half,-depth,m-d)
 pave(-half,half,m+d,depth)
 pave(-half,-w,m-d,m+d)
 pave(w,half,m-d,m+d)
 pavement.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 pavement.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 pavement.setIndex(indices)
 function sheet(geometry,paint){
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=1024
  paint(canvas.getContext('2d'))
  const tex=new T.CanvasTexture(canvas)
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map:tex}))
  deck.add(mesh)
  return mesh
 }
 let seed=1835
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 sheet(pavement,g=>{
  g.fillStyle='#d8cfba';g.fillRect(0,0,512,1024)
  for(let j=0;j<24;j++)for(let i=0;i<12;i++){
   g.fillStyle=['#e8ddc9','#ebdfcb','#e6d9c2','#e4d9c4'][Math.floor(4*random())]
   g.fillRect(i*512/12,j*1024/24,42,42)
  }
  g.fillStyle='#96795835'
  for(let i=0;i<4200;i++)g.fillRect(random()*512,random()*1024,1+2*random(),1)
  g.fillStyle='#85654d38';g.fillRect(4,889,504,79)
  g.fillStyle=red
  g.textAlign='center';g.font='bold 12px sans-serif'
  for(const s of [-1,1]){
   g.save();g.translate(256,475+s*353);if(s<0)g.rotate(pi)
   g.fillText('NO  DIVING',0,1);g.restore()
  }
 })
 const basin=sheet(new T.PlaneGeometry(2*w,2*d).rotateX(-pi/2),g=>{
  g.fillStyle='#56c4dd';g.fillRect(0,0,512,1024)
  g.fillStyle='#86dfda';g.fillRect(256,0,256,1024)
  for(let i=0;i<512;i+=16){
   g.fillStyle='#258aa92a'
   g.fillRect(i,0,1,1024);g.fillRect(0,i*2,512,1);g.fillRect(0,i*2+16,512,1)
  }
  for(let i=0;i<4;i++){
   const u=32+64*i
   g.fillStyle='#256285';g.fillRect(u-2.6,45,5.2,934)
   for(const j of [44,974])g.fillRect(u-15,j,30,6)
  }
  g.strokeStyle='#2ca5bd';g.lineWidth=14;g.strokeRect(0,0,512,1024)
  for(let i=0;i<1250;i++){
   const u=random()*512,v=random()*1024
   g.strokeStyle=i%3?'#efffff62':'#298fb323';g.lineWidth=1+random()*1.5
   g.beginPath();g.moveTo(u,v);g.lineTo(u+4,v-1.4);g.lineTo(u+7,v);g.lineTo(u+12+random()*5,v-1.4);g.stroke()
  }
 })
 basin.name='Municipal pool water'
 basin.position.set(0,-cityPool.waterDrop,m)
 // Mosaic sides, cream coping and painted yellow ladder entries.
 for(const s of [-1,1]){
  box(s*(w+.147),-.076,m,.295,.165,2*d,blue,0)
  box(s*(w+.147),.02,m,.31,.064,2*d,cream,.009)
  box(0,-.076,m+s*(d+.147),2*w+.6,.165,.295,blue,0)
  box(0,.02,m+s*(d+.147),2*w+.6,.064,.31,cream,.009)
  for(let i=-4;i<=4;i++)box(s*(w+.14),.057,m+2.5*i,.31,.013,1.09,sun,0)
  for(let i=-2;i<=2;i++)box(i*2.5,.057,m+s*(d+.14),1.09,.013,.31,sun,0)
  for(const k of [-1,1]){
   const v=m+k*7.5
   for(const t of [-1,1]){
    const at=a=>[s*(w+.08+.245*Math.cos(a)),.31+.24*Math.sin(a),v+t*.275]
    for(let j=0;j<8;j++)rod(at(j*pi/8),at((j+1)*pi/8),.034,cream,.009)
    for(const a of [0,pi])rod(at(a),[at(a)[0],-.09,at(a)[2]],.035,cream,.009)
   }
   rod([s*(w-.165),.03,v-.275],[s*(w-.165),.03,v+.275],.025,iron)
  }
 }
 // Buoys down the lap side. Keep the other half open for the spray heads.
 for(let l=1;l<=4;l++){
  const u=-w+l*w/4
  rod([u,-.047,m-d],[u,-.047,m+d],.034,cream,0,.034,5)
  for(let i=0;i<32;i++){
   const v=m-d+(i+.5)*d/16
   rod([u,-.044,v-.195],[u,-.044,v+.195],.062,i<4||i>=28?red:deep,0,.062,6)
  }
 }
 // Raised white water cones and expanding surface rings.
 const ripples=[]
 const rippleShape=new T.RingGeometry(.96,1,40).rotateX(-pi/2)
 for(const s of [-1,1]){
  const u=2.6,v=m+6*s
  rod([u,-.08,v],[u,.63,v],.65,cream,.011,.136,16)
  rod([u,.37,v],[u,.46,v],.344,blue,0,.283,16)
  oval(u,.64,v,.14,aqua,.01,.08)
  for(let i=0;i<10;i++){
   const angle=i*pi/5,at=t=>[u+Math.cos(angle)*t,.68+.83*t-1.39*t*t,v+Math.sin(angle)*t]
   for(let j=0;j<6;j++)rod(at(j*.185),at((j+1)*.185),.016,i%2?cream:'#bffaff',0,.016,4)
  }
  for(let j=0;j<2;j++){
   const ring=new T.Mesh(rippleShape,new T.MeshBasicMaterial({color:0xf4ffff,transparent:true,depthWrite:false}))
   ring.position.set(u,-.054,v);deck.add(ring);ripples.push(ring)
  }
 }
 // Painted iron railings step with the deck. Open only at the two gates.
 const edge=half-.14
 function fence(a,b,c,e,n){
  const at=(k,h)=>{const u=a+(c-a)*k/n,v=b+(e-b)*k/n;return [u,grade(u,v)+h,v]}
  for(let k=0;k<n;k++){
   for(const h of [.15,1.31])rod(at(k,h),at(k+1,h),.035,iron,0,.035,5)
   for(let l=1;l<7;l++)rod(at(k+l/7,.14),at(k+l/7,1.31),.018,iron,0,.018,4)
  }
  for(let i=0;i<=n;i++)rod(at(i,-.05),at(i,1.44),.055,iron,.007,.055,6)
 }
 for(const s of [-1,1]){
  fence(edge*s,-17.8,edge*s,front-.42,18)
  fence(edge*s,-17.8,1.6*s,-17.8,4)
  rod([s*1.6,-.8,-17.8],[s*1.6,2.46,-17.8],.08,iron,.008)
 }
 box(0,2.415,-17.8,3.37,.13,.15,iron,.009)
 // Two strings of double-sided race pennants.
 const flags=[],colors=[red,sun,cream,blue,aqua]
 for(const s of [-1,1]){
  const v=m+s*8.74,span=6.07
  for(const k of [-1,1])rod([k*span,0,v],[k*span,2.72,v],.046,iron,.008)
  const cord=t=>[span*t,2.02+.59*t*t,v]
  for(let j=0;j<23;j++){
   const t=-1+2*j/23
   rod(cord(t),cord(t+2/23),.012,ink,0,.012,4)
   const bottom=cord(t+.039)
   bottom[1]-=.395;bottom[2]+=.084
   flags.push(...cord(t+.009),...cord(t+.077),...bottom)
  }
 }
 const dyes=[]
 for(let i=0;i<flags.length/9;i++){
  const col=new T.Color(colors[i%colors.length])
  for(let k=0;k<3;k++)dyes.push(col.r,col.g,col.b)
 }
 // Two lifeguard stations. The seats face the water, ladders face the path.
 for(const s of [-1,1]){
  const u=s*6.29,v=s*3.5,y=grade(u,v)
  obstacle(u,v,.5,.48)
  for(const k of [-1,1]){
   for(const a of [-1,1])rod([u+a*.466,y-.14,v+k*.35],[u+a*.29,y+1.53,v+k*.35],.04,cream,.008)
   rod([u+s*.29,y+1.52,v+k*.35],[u+s*.29,y+2.01,v+k*.35],.032,cream,.007)
  }
  for(let j=1;j<5;j++){
   const a=u+s*(.47-.034*j)
   rod([a,y+.3*j,v-.35],[a,y+.3*j,v+.35],.044,cream,.007)
  }
  box(u,y+1.54,v,.69,.102,.84,red,.012)
  box(u+s*.29,y+1.88,v,.087,.48,.79,red,.011)
  box(u+s*.34,y+1.87,v,.018,.29,.085,cream,0)
  box(u+s*.34,y+1.87,v,.018,.087,.29,cream,0)
  rod([u+s*.46,y-.1,v],[u+s*.46,2.96,v],.033,iron,.009)
  const center=u+s*.46
  for(let j=0;j<12;j++){
   const at=t=>[center+1.21*Math.cos(t),2.59,v+1.21*Math.sin(t)]
   const dye=new T.Color(j%2?cream:red)
   for(let k=0;k<3;k++){
    const a=j*pi/6+k*pi/18
    flags.push(center,3.05,v,...at(a),...at(a+pi/18))
    for(let vertex=0;vertex<3;vertex++)dyes.push(dye.r,dye.g,dye.b)
   }
  }
  oval(center,3.08,v,.078,red,.009)
  const ring=a=>[u+.47*Math.cos(a),y+.86+.47*Math.sin(a),v-.415]
  for(let i=0;i<24;i++)rod(ring(i*pi/12),ring((i+1)*pi/12),.095,i%6<2?red:cream,.009)
 }
 const fabric=new T.BufferGeometry()
 fabric.setAttribute('position',new T.Float32BufferAttribute(flags,3))
 fabric.setAttribute('color',new T.Float32BufferAttribute(dyes,3))
 deck.add(new T.Mesh(fabric,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})))
 finish()
 groundLifts.push({x0:x-half,x1:x+half,z0:z-depth,z1:z+depth,lift})
 solids.push(...blockers)
 scene.add(deck)
 return (dt,time)=>{
  deck.visible=!INTERIOR.on&&Math.hypot(cam.position.x-x,cam.position.z-z)<scene.fog.far+22
  if(!deck.visible)return
  ripples.forEach((r,i)=>{
   const phase=(time*.48+i*.5)%1
   r.scale.setScalar(1.06+phase*.94)
   r.material.opacity=.83*(1-phase)
  })
 }
}
