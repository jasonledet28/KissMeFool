// Kids 09. Keep each silhouette in head coordinates, including the nape
// under Cass's cap. The lower edge of the shell follows the drawn fringe.
function makeKidHair(head,id){
 const {ring,dye}=townFabric
 const dark=0x271e19,cream=0xfff9ea
 const hair=group(head)
 hair.name='hair'
 const puff=(p,x,y,z,w,h,d,c=dark)=>dye(egg(p,c,x,y,z,w,h,d,20),226)
 const sweep=(p,rows)=>ring(p,226,dark,rows,
  ([x,y,z,r,d],a)=>V(x,y+r*sin(a),z+d*cos(a)),24)
 const bangs={
  lottie:[[-55,-5],[-45,10],[-22,9],[8,8],[44,8],[55,-6]],
  giz:[[-55,-5],[-42,18],[-29,19],[-14,18],[3,20],[33,20],[43,16],[55,-4]],
  frankie:[[-55,-5],[-47,6],[-14,17],[-19,7],[0,13],[23,23],[42,5],[41,14],[55,-4]],
  nell:[[-55,-22],[-46,4],[-35,4],[-22,6],[-11,10],[0,15],[9,21],[18,14],[34,10],[42,1],[55,-18]],
  cass:[[-55,-4],[-43,8],[0,22],[30,21],[45,8],[55,-3]]
 }
 const line=bangs[id]
 const height=id==='cass'?50:53
 const shell=(x,y)=>50*Math.sqrt(max(0,1-(x/55)**2-(y/height)**2))
 // Close the edge into the skin. Keep the crown rounded all the way
 // around, even at a sharp part or a tapered lock on the forehead.
 const rows=[-1,...Array.from({length:15},(_,i)=>i/14)]
 ring(hair,226,dark,rows,(t,a)=>{
  const x=55*sin(a)
  const i=line.findIndex(([end],j)=>j>0&&x<=end)
  const [x0,y0]=line[i-1],[x1,y1]=line[i]
  const y=mix(y0,y1,(x-x0)/(x1-x0))
  // Carry the hairline behind Lottie’s lobes so the ear reads in
  // profile from its outer edge alone.
  const wrap=id==='lottie'?(.385-cos(a))*1.77:-cos(a)*1.35
  const start=Math.asin(mix(y,-41,ease(wrap))/height)
  const b=mix(start,PI/2,max(0,t)),r=cos(b)*(t<0?.76:1)
  return V(55*r*sin(a),height*sin(b),50*r*cos(a))
 },96).name='hairline'
 if(id==='lottie'||id==='frankie'){
  for(const x of [-37,-30]){
   const y=id==='lottie'?26:23
   const points=Array.from({length:6},(_,j)=>{
    const u=x+j*1.26,v=y+j
    return V(u,v,shell(u,v)+.65)
   })
   dye(path(hair,cream,1.08,points,7),226)
  }
 }
 if(id==='lottie'){
  const bunches=[]
  for(const s of [-1,1]){
   const pivot=group(hair,39*s,s<0?21:26,-16)
   pivot.name=s<0?'puff_left':'puff_right'
   const bunch=group(pivot,10*s,11,-7)
   puff(bunch,0,0,0,24,24,23)
   for(let i=0;i<8;i++){
    const a=TAU*i/8+.21*s
    puff(bunch,16.6*sin(a),16*cos(a),3*sin(3*a),12,11.8,15.5)
   }
   bunches.push(pivot)
  }
  return (sway,bounce)=>{
   bunches.forEach((p,i)=>{p.rotation.z=.14*sway+(i?1:-1)*.12*bounce})
  }
 }
 if(id==='giz'){
  // The two left tufts point in different directions on the sketch.
  sweep(hair,[[-65,29,8,0,0],[-50,24,6,7,11],[-29,23,5,14,17]])
  sweep(hair,[[-58,43,0,0,0],[-43,33,-1,8,12],[-27,29,-4,12,17]])
  for(const [x,y,r] of [[-44,23,12],[-25,26,15],[-3,27,16],[20,26,15],[40,23,13]]){
   puff(hair,x,y,shell(x,y)-3,r,r,16)
  }
  for(const [x,y,r] of [[-41,26,14],[-26,37,16],[-5,40,18],[18,39,17],[36,30,16],[45,17,14]]){
   puff(hair,x,y,-4,r,r,22)
  }
  return ()=>{}
 }
 if(id==='frankie'){
  sweep(hair,[[-68,15,3,0,0],[-52,15,4,9,12],[-36,16,4,14,19]])
  sweep(hair,[[-64,3,6,0,0],[-51,5,4,7,11],[-40,9,4,9,16]])
  sweep(hair,[[-33,53,5,0,0],[-28,46,4,9,8],[-15,41,2,6,12]])
  // Two tapered tails leave a notch at the tip. The band stays attached
  // to the crown and only the loose hair swings beyond its pivot.
  const tie=group(hair,31,39,-21)
  tie.name='hair_tie'
  puff(tie,0,0,0,12,11,12,0x72b2aa)
  const pony=group(tie,5,5,-3)
  pony.name='ponytail'
  sweep(pony,[[-6,-2,0,5,6],[1,2,0,12,13],[8,4,-4,17,16],[17,4,-9,19,20],
   [26,3,-14,17,19],[37,2,-19,16,16],[48,-1,-21,11,13],[61,-10,-25,0,0]])
  sweep(pony,[[1,-6,-4,6,8],[14,-8,-10,15,16],[26,-8,-16,16,18],
   [36,-10,-17,15,17],[42,-17,-20,17,15],[47,-24,-22,19,11],[51,-24,-23,5,7],[52,-22,-24,0,0]])
  return (sway,bounce)=>{
   pony.rotation.set(.1*sway,.18*sway,-.16*bounce-.045*sway)
  }
 }
 if(id==='nell'){
  const mane=group(hair,0,7,-27)
  mane.name='hair_back'
  ring(mane,226,dark,[[24,0,0],[19,43,19],[0,53,27],[-29,55,25],[-59,57,22],
   [-79,67,22],[-78,55,22],[-91,59,22],[-103,73,22],[-111,64,20],[-116,48,16],[-116,0,0]],
   ([y,w,d],a)=>V(w*sin(a),y+min(1,max(0,(-y-89)/23))*5*cos(6*a),d*cos(a)-3+min(0,y*.12)),64)
  const clip=group(hair,-33,25,shell(-33,25))
  clip.name='moon'
  clip.quaternion.setFromUnitVectors(V(0,0,1),clip.position.clone().normalize())
  clip.rotation.z+=.3
  const moon=new T.Shape()
  moon.moveTo(4,13);moon.quadraticCurveTo(-6,-1,11,-8)
  moon.bezierCurveTo(-3,-18,-16,-5,-9,7);moon.quadraticCurveTo(-5,13,4,13)
  const shape=new T.ExtrudeGeometry(moon,{bevelEnabled:false,depth:5,curveSegments:10})
  dye(add(clip,new T.Mesh(shape,mat(0xffc63c)),0,0,-3),226)
  puff(clip,7,5,1,2,2,1.7,cream)
  const lock=group(hair,45,-4,19)
  lock.name='beads'
  const beads=[[4,-14,0xe65637],[7,-23,cream],[8,-32,0x61bcb1],[7,-41,0xffc63c],[5,-50,0xed8671]]
  dye(path(lock,dark,3,[V(-3,8,0),...beads.map(([x,y])=>V(x,y,0)),V(5,-62,0)]),226)
  beads.forEach(([x,y,c],i)=>{
   const m=dye(egg(lock,c,x,y,0,5.9,5.6,5.9,16),228)
   m.name='bead_'+i
   puff(lock,x-1.6,y+1.6,5.5,1,1,.75,cream)
  })
  return (sway,bounce)=>{
   mane.rotation.set(.035*bounce,.09*sway,.05*sway)
   lock.rotation.z=.11*sway+.05*bounce
  }
 }
 // Cass keeps a complete curly hairline with the cap lifted off.
 for(let i=0;i<18;i++){
  const a=i*TAU/18
  const y=20*max(0,cos(a))+3*sin(a)-27*max(0,-cos(a))
  const r=Math.sqrt(1-(y/50)**2)
  puff(hair,47*r*sin(a),y,43*r*cos(a),10,10.5,10)
 }
 const cap=group(head,0,17,0)
 cap.name='hat'
 cap.rotation.set(0,.39,.19,'ZXY')
 const pine=0x1c594b
 const crown=(v,a)=>V(57*cos(v)*sin(a),52*sin(v),55*cos(v)*cos(a))
 ring(cap,227,cream,rows, (t,a)=>t<0?V():crown(t*PI/2,a),64).name='crown'
 for(const a of [-.77,.77,PI-.77,PI+.77]){
  dye(path(cap,dark,1.1,rows.slice(1).map(t=>crown(t*PI/2,a).multiplyScalar(1.004))),227)
 }
 dye(egg(cap,dark,0,52,0,6,3,6),227).name='button'
 const bill=group(cap,0,0,23)
 bill.name='bill'
 ring(bill,228,pine,[[0,-3.6],[.96,-3.6],[1,-2.1],[1,.4],[.96,2],[0,2]],
  ([r,y],a)=>V(49*r*sin(a),y-4*(r*sin(a))**2,29+39*r*cos(a)),56)
 const logo=group(cap)
 logo.name='cap_patch'
 const loop=[[-19,14],[-18,24],[-14,31],[-6,35],[3,36],[11,33],[14,28],[11,21],[3,18],[-6,19],[-9,24],[-5,27],[4,24],[13,19],[19,20],[23,25]]
 dye(path(logo,pine,2.3,loop.map(([x,y])=>V(x,y,55*Math.sqrt(1-(x/57)**2-(y/52)**2)+.65)),56),227)
 return ()=>{}
}
