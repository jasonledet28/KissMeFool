// Match Studio's five reader outfits. The head, garment and shoes come
// from this run's model library and keep their original motion solvers.
function readerBody3(r){return ['curly','r22','r20','r30','r29'][r.body]}
function poseReader3(h,src,u,t,size,fit){
 const r=u.reader
 if(!h.reader){
  const outfit=fit(readerBody3(r)),{body,head,legs,arms}=outfit.performance
  // Keep the old pivots attached for pose updates and disposal. Only the
  // selected head travels on the donor's neckline.
  for(const child of h.root.children)child.visible=false
  h.root.add(outfit.root)
  outfit.root.visible=true
  const face=h.performance.head
  body.add(face)
  face.position.copy(head.position)
  head.visible=false
  for(const arm of arms)arm.shoulder.visible=false
  for(const leg of legs.rideLegs){
   leg.turnout=r.shoes?.9:.14
   const thickness=[1,1.22,.53][r.legs]
   for(const piece of [leg.shin,leg.thigh,leg.joint]){
    piece.scale.x*=thickness;piece.scale.z*=thickness
    if(piece===leg.joint)piece.scale.y*=thickness
    if(r.legs===2)paintMeshInk(piece)
   }
  }
  function paintMeshInk(piece){
   piece.material=mat(ink)
   paintMesh(piece,166)
  }
  // Preserve ink IDs and all saved surface textures. Use a private
  // material for each shared shader so ordinary residents keep color.
  const treatments=new Map()
  outfit.root.traverseVisible(m=>{
   if(!m.isMesh||!m.material.isShaderMaterial)return
   const base=m.material
   if(!treatments.has(base)){
    const mono=new T.ShaderMaterial()
    mono.copy(base)
    mono.uniforms=base.uniforms
    mono.fragmentShader=base.fragmentShader.replace(/void\s+main\s*\(/,'void readerSurface(')+`
     void main(){
      readerSurface();
      float v=dot(gl_FragColor.rgb,vec3(.299,.587,.114));
      gl_FragColor.rgb=mix(vec3(.145,.114,.09),vec3(.998,.975,.92),clamp((v-.17)*1.4,0.,1.));
     }`
    treatments.set(base,mono)
   }
   m.material=treatments.get(base)
  })
  // The same two wrists hold every prop. Keep the fingers and thumbs
  // wrapped around the edges while the body swings through the stride.
  // Taller items sit lower, leaving the eyes clear in front and profile.
  const lift=[24,25,26,31,51,41,32][r.prop]
  const carry=group(body,0,head.position.y-lift,65)
  const [width,drop]=readerObject3(carry,r)
  for(const side of [-1,1]){
   const start=V(side*27,head.position.y-12,0)
   const elbow=V(side*(width*.6+22),head.position.y-lift*.65-36,28)
   const grip=group(carry,side*width,-drop,-5)
   grip.scale.set(-side*.83,.97,.87)
   syncPeople3.gripHand(grip,side<0?211:212)
   const end=grip.position.clone().add(carry.position)
   for(const piece of [rod(body,paper,5.7,start,elbow),egg(body,paper,...elbow.toArray(),5.7),rod(body,paper,5.7,elbow,end)])
    paintMesh(piece,side<0?211:212)
  }
  h.reader=outfit
  h.root.userData.stanceWidth=outfit.root.userData.stanceWidth
  h.root.userData.profileWidth=outfit.root.userData.profileWidth
 }
 h.reader.pose(u,t,false)
 h.performance.head.rotation.x+=.12
 h.root.userData.soleLift=h.reader.root.userData.soleLift
}
function readerObject3(holder,r){
 const tone=new T.Color(window.labRig.readerColors[r.color]).getHex()
 const tile=(x,y,z,w,h,d,c=tone,tag=200)=>{
  const m=box(holder,c,x,y,z,w,h,d)
  paintMesh(m,tag);return m
 }
 const oval=(x,y,z,w,h,d,c,tag=201)=>{
  const m=egg(holder,c,x,y,z,w,h,d,10)
  paintMesh(m,tag);return m
 }
 const mark=(x,y,z,w)=>tile(x,y,z,w,2,1,ink,203)
 if(r.prop===0||r.prop===2){
  const book=r.prop===0,w=book?26:29,h=book?50:67
  for(const side of [-1,1]){
   const leaf=group(holder,side*w,0,-4)
   leaf.rotation.y=side*.16
   const old=holder;holder=leaf
   tile(0,0,0,2*w,h,book?8:2,book?tone:paper,side<0?200:201)
   if(book)tile(0,2,-1,2*w-3,h+3,5,paper,202)
   const front=book?4.5:1.5
   for(let i=0;i<(book?2:7);i++)mark(0,h*.35-i*7,front,2*w-15-i%3*5)
   if(!book&&side<0)tile(0,-5,3,39,23,2,tone,204)
   if(book&&side>0)oval(0,-7,5,8,8,1,paper)
   holder=old
  }
  return [2*w-4,12]
 }
 if(r.prop===1){
  tile(0,0,0,40,66,7)
  tile(0,0,-4,35,59,1,ink,201)
  oval(-11,24,4,5,5,2,ink);oval(1,24,4,3,3,1,paper)
  oval(0,-4,4,8,8,1,paper);mark(0,-25,4,13)
  return [20,12]
 }
 if(r.prop===3){
  tile(0,-29,1,105,15,60)
  tile(0,6,29,105,56,4,paper,201)
  for(let i=0;i<10;i++)tile(-45+i*10,28-i%2*8,32,10,8,2,tone,202)
  oval(0,-21,1,43,4,26,0xffcc67)
  for(let i=0;i<5;i++)oval(27*cos(i*1.257),-17,13*sin(i*1.257),5,1,5,0xb54932)
  mark(0,0,32,53);mark(0,-8,32,28)
  return [52,28]
 }
 if(r.prop===4){
  tile(0,-12,0,74,59,37,0xcd985e)
  oval(-22,32,0,10,34,9,0xeaa952).rotation.z=.29
  oval(0,22,1,14,15,12,0xd45a41)
  for(let i=0;i<3;i++)oval(22+i*4,28,-4*i,9,25,8,0x86ac68).rotation.z=.5-i*.4
  oval(0,-12,19,14,14,1,tone)
  return [37,20]
 }
 if(r.prop===5){
  const wrap=add(holder,new T.Mesh(new T.CylinderGeometry(39,9,46,10),mat(paper)),0,-19,0)
  paintMesh(wrap,200)
  for(let i=0;i<5;i++){
   const x=30*cos(i*1.257),y=23+13*sin(i*1.257),z=18*sin(i*1.257)
   oval(x,y/2,z,8,21,6,0x7b985b)
   for(let j=0;j<5;j++)oval(x+9*cos(j*1.257),y+9*sin(j*1.257),z,8,8,6,tone,202)
   oval(x,y,z+5,5,5,4,0xffcb57)
  }
  return [18,26]
 }
 for(let i=0;i<3;i++){
  const x=i===1?4:0,y=25*(1-i)
  tile(x,y,0,72,22,46,i===1?paper:tone)
  tile(x,y+10,0,79,5,51,paper,202)
  mark(x-13,y,24,14)
 }
 return [36,24]
}
