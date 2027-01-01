// Gus · the saved Stand uses the teal jacket and the later yellow visor.
// All landmarks are in Stand units above the sole. His prop stays in the
// same hand through a turn, with the cable pinned to the belt and grip.
function makeGus3(root,parts,key){
 const hip=parts.get('body').origin,body=group(root,hip.x,hip.y,0)
 const legs=makeTownLegs(root,body,parts,key),coat=group(body,0,-hip.y)
 const gum=0xf3829e,blue=0x74b5ab,cap=0x393939,yellow=0xffc438,metal=0x394d57,pen=0x241d17
 const dye=(mesh,id)=>{paintMesh(mesh,id);return mesh}
 function trace(p,id,r,points,color=pen){
  return dye(path(p,color,r,points.map(v=>V(...v)),18),id)
 }
 // A ring may drift off-center. The softer bumps in the cheeks belong
 // to the same shell as the chin, without internal contour seams.
 function rings(parent,id,col,rows,n=48,exponent=1){
  const pts=[],faces=[],power=x=>Math.sign(x)*abs(x)**exponent
  rows.forEach(([y,w,d,x=0,z=0],j)=>{
   for(let i=0;i<n;i++){
    const t=TAU*i/n
    pts.push(x+w*power(sin(t)),y,z+d*power(cos(t)))
    if(j){
     const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
     faces.push(a,b,b+n,a,b+n,a+n)
    }
   }
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(faces)
  return dye(add(parent,new T.Mesh(g,mat(col))),id)
 }
 rings(coat,209,blue,[[94,0,0],[94,60,45],[98,62,46],[139,59,45],[167,55,41],[178,50,37],[185,40,30],[188,0,0]],48,.8)
 rings(coat,210,pen,[[80,0,0],[81,61,45],[87,65,47],[97,64,47],[98,61,46],[98,0,0]],48,.8)
 trace(coat,209,1.53,[[0,96,46.1],[0,121,45.7],[0,141,45.6],[0,166,42.8]])
 const tag=group(coat,26,134,43)
 tag.rotation.y=.21
 dye(box(tag,pen,0,0,0,32,21,4),209)
 dye(box(tag,paper,0,0,2.2,27.4,16.6,1.4),209)
 dye(box(tag,pen,0,0,3,19,2.2,1),209)
 function emblem(p,x,y,z,c,id){
  const badge=group(p,x,y,z)
  const outline=new T.Shape()
  outline.moveTo(-13,1);outline.quadraticCurveTo(-12,5,-7,6)
  outline.bezierCurveTo(-6,13,6,11,8,6)
  outline.bezierCurveTo(8,1,17,1,12,-4)
  outline.bezierCurveTo(10,-6,7,-5,3,-9)
  outline.bezierCurveTo(-3,-13,-5,-7,-9,-6)
  outline.quadraticCurveTo(-16,-5,-13,1)
  dye(add(badge,new T.Mesh(new T.ExtrudeGeometry(outline,{depth:3,bevelSegments:2,bevelThickness:1,bevelSize:1,curveSegments:6}),mat(c))),id)
  return badge
 }
 emblem(coat,0,90,47,yellow,211)
 dye(egg(coat,pen,0,90,51.3,2.5),211)
 const collar=group(coat,0,174,0),head=group(collar,0,-174,5)
 rings(head,217,gum,[[158,0,0,-7,44],[160,13,17,-7,40],[164,24,28,-5,32],[168,30,36,-5,25],[171,42,44,-8,18],
  [177,54,51,-6,10],[186,59,55,-5,5],[191,65,58,-4,2],[199,69,60,-4],[210,71,61,-3],
  [222,69,61],[231,72,62,1],[244,73,62,2],[256,70,61,1],[271,62,53],[284,44,41],[289,0,0]],64,.85)
 const eyes=[]
 for(const s of [-1,1]){
  const lens=group(head,26*s,225,62)
  lens.rotation.y=.24*s
  dye(egg(lens,pen,0,0,0,23.5,23.5,5.6,40),217)
  dye(egg(lens,paper,0,0,3,20,19.6,4.6,40),217)
  const lids=group(lens,0,.5,8)
  const pupil=dye(egg(lids,pen,0,0,0,5.2,5.2,1.3,22),217)
  // The upper lid cuts across the pupils on a sleepy shift.
  const sleepy=pupil.geometry.attributes.position
  for(let i=0;i<sleepy.count;i++)sleepy.setY(i,min(0,sleepy.getY(i)))
  const alert=dye(egg(lids,pen,0,0,0,5.1,5.1,1.3,22),217)
  const line=trace(lens,217,1.75,[[-21,0,6],[-9,0,8.8],[0,0,9.4],[10,0,8.8],[21,0,6]])
  line.rotation.z=.086
  eyes.push({lids,line,pupil,alert})
  trace(head,217,1.75,[[46*s,225,56],[61*s,229,45],[70*s,232,27],[72*s,234,10],[71*s,235,-6]])
  trace(head,217,1,[[16*s,201,60.8],[24*s,199,59.7],[33*s,200.5,57]])
 }
 trace(head,217,2,[[-6,226,65],[0,228,66],[6,226,65]])
 const mouth=group(head,0,201,60.9)
 trace(mouth,217,1.84,[[-10,-1,0],[-6,2,0],[1,3,0],[9,0,-.6]])
 const speech=dye(egg(mouth,pen,0,0,.3,8,4,2,20),217)
 const hat=group(head,0,254,0)
 hat.rotation.y=.25
 rings(hat,218,cap,[[0,0,0],[0,73,70],[5,73,70],[23,70,67],[39,64,60],[53,55,51],[65,42,39],[73,25,24],[76,0,0]],64)
 for(const s of [-1,1]){
  const line=group(hat)
  line.rotation.y=.56*s-.32
  trace(line,218,1.52,[[0,2,72],[0,23,69],[0,39,62],[0,53,53],[0,65,40.8],[0,73,25],[0,77,0]])
 }
 dye(egg(hat,cap,0,77,0,6,4,6,20),219)
 const patch=emblem(hat,-16,37,58.3,gum,220)
 patch.rotation.set(-.49,-.245,0)
 // Stitch the badge to the crown, including its left and right lobes.
 const badgePos=patch.children[0].geometry.attributes.position
 for(let i=0;i<badgePos.count;i++){
  const x=badgePos.getX(i),y=badgePos.getY(i)
  badgePos.setZ(i,badgePos.getZ(i)-.0075*(x*x+y*y))
 }
 const bill=group(hat,4,4,45)
 bill.rotation.x=-.063;bill.rotation.z=.045;bill.scale.set(1.33,1.26,1)
 rings(bill,219,yellow,[[-5,0,0],[-4,59,64],[-2,68,70],[3,69,70],[6,64,67],[7,0,0]],60,.87)
 const arms=[]
 for(const s of [-1,1]){
  const active=s<0,id=active?211:212
  const start=group(coat,s*48.4,179),elbow=group(start,0,-45),wrist=group(elbow,0,-49)
  rings(start,id,blue,[[-48,0,0],[-48,18,19],[-22,19,19],[0,17,18],[9,13,14],[14,7,8],[15,0,0]],28)
  dye(egg(elbow,blue,0,0,0,17.9),id)
  rings(elbow,id,blue,[[-43,0,0],[-43,16,17],[-34,16,17],[-12,17,18],[0,18,18],[0,0,0]],28)
  rings(elbow,id,pen,[[-34,16.65,17.65],[-29,16.88,17.88]],28)
  if(active){
   syncPeople3.openHand(wrist,211)
   wrist.scale.set(1.23,1.45,2.3)
  }
  arms.push({s,start,elbow,wrist})
 }
 const socket=group(coat,31,99,46)
 dye(egg(socket,pen,0,0,0,5),210)
 const tool=group(arms[1].wrist)
 // The palm wraps the back of the handle, exposing the thumb on
 // the belt side and the fingertips on the outside of the cylinder.
 const hold=group(tool,1.7,-4,-3)
 hold.rotation.y=.09
 hold.scale.set(-1.15,1.23,.92)
 syncPeople3.gripHand(hold,170)
 dye(rod(tool,metal,8,V(0,-13),V(0,16),8,28),214)
 dye(rod(tool,pen,9,V(0,-15),V(0,-12),9,28),214)
 dye(box(tool,metal,3,21,0,40,29,26),216)
 dye(box(tool,yellow,24,21,0,9,31,27),217)
 dye(rod(tool,metal,8,V(28,21,0),V(42,21,0),8,24),216)
 dye(rod(tool,gum,11,V(41,21,0),V(50,21,0),11,24),219)
 for(const s of [-1,1])dye(egg(tool,gum,1,21,s*13,6.6,6.6,2,20),217)
 const plug=group(tool,0,-14)
 // One continuous bent tube keeps the jacket-side seam smooth.
 const n=20,k=12,indices=[],hose=new T.BufferGeometry()
 const points=new T.BufferAttribute(new Float32Array((n+1)*k*3),3)
 for(let i=0;i<n;i++)for(let j=0;j<k;j++){
  const a=i*k+j,b=i*k+(j+1)%k
  indices.push(a,b,a+k,b,b+k,a+k)
 }
 hose.setAttribute('position',points);hose.setIndex(indices)
 dye(add(coat,new T.Mesh(hose,mat(0xa98d78))),214).frustumCulled=false
 const bend=new T.CubicBezierCurve3(socket.position,V(76,46,72),V(),V())
 const center=V(),axis=V(),across=V(),normal=V(),vertex=V(),inv=new T.Matrix4()
 function connect(){
  tool.updateWorldMatrix(true,false)
  const end=bend.v3.copy(plug.position).applyMatrix4(tool.matrixWorld).applyMatrix4(inv.copy(coat.matrixWorld).invert())
  bend.v2.set(end.x+9,42,end.z-10)
  for(let i=0;i<=n;i++){
   const f=i/n
   bend.getPoint(f,center)
   bend.getPoint(min(1,f+.001),axis).sub(bend.getPoint(max(0,f-.001),vertex)).normalize()
   across.set(axis.y,-axis.x,0).normalize()
   normal.crossVectors(across,axis)
   for(let j=0;j<k;j++){
    const t=j*TAU/k
    vertex.copy(center).addScaledVector(across,4.35*sin(t)).addScaledVector(normal,4.35*cos(t))
    points.setXYZ(i*k+j,vertex.x,vertex.y,vertex.z)
   }
  }
  points.needsUpdate=true
 }
 const gesture=townActionClock()
 function pose(u,t,placed){
  const g=streetGait(u,t,root.scale.x,125,193),run=g.runBlend||0
  const rest=u.act==='Rest',talk=u.act==='Talk',beat=t*TAU*(u.castMotion?.speed??100)/100
  const phase=gesture(g,u,t,placed),wave=g.wave||0
  const hop=u.act==='Hop'?max(0,1-((phase-.47)/.29)**2)*38:0
  const breath=rest?0:sin(beat/3),chat=talk?sin(beat*2):0
  const look=u.act==='Idle'?(.5-.5*cos(beat/4))**3:0
  body.position.set(hip.x+g.sway*2,hip.y+hop+g.rise*2.6+breath,0)
  body.rotation.set(g.lean,-.088*g.drive,g.roll)
  // A sigh, a slow inspection of the nozzle, then a double take.
  // In conversation his lids lift and he looks from side to side.
  const glance=talk?.43*sin(beat/3-.2):0
  collar.rotation.set(.04*chat+.092*look,.07*g.drive+.36*look+glance,.022*breath-.095*look)
  streetLook('gus',root,body,collar,g)
  mouth.scale.y=talk?-1:1
  speech.visible=talk
  speech.scale.y=3.6+2.6*chat
  const blink=rest?0:max(0,cos(beat/3-2.43))**260
  for(const {lids,line,pupil,alert} of eyes){
   alert.visible=talk||look>.23
   pupil.visible=!alert.visible
   line.visible=!talk||blink>.5
   line.position.y=7*look
   lids.scale.y=1-.96*blink
  }
  const free=arms[0],grip=arms[1],reach=wave+(talk?.41+.085*chat:0)
  free.start.rotation.set(.62*g.drive,-.1,-.48-.29*reach)
  free.elbow.rotation.set(-.31*run-.12*g.weight,0,.26-2.01*reach+.53*g.presentSide*wave)
  free.wrist.rotation.set(.09,-.24+3.4*wave+.62*Number(talk),-.12+.33*wave*sin(beat*2)-.16*Number(talk))
  free.start.rotateOnWorldAxis(V(0,1,0),(.49+1.03*g.presentSide)*reach)
  grip.start.rotation.set(-.03-.14*g.drive,.18,.73)
  grip.elbow.rotation.set(-1.02-.12*look-.075*g.drive,0,-.42)
  tool.position.set(0,8,15)
  grip.wrist.quaternion.copy(grip.start.quaternion).multiply(grip.elbow.quaternion).invert()
  tool.rotation.set(.04,-.16,.115+.1*look-.06*g.drive)
  legs(g,t,hop)
  connect()
 }
 world.add(root)
 return {root,pose,baseline:397,performance:{body,head:collar,legs,eyes:eyes.map(e=>e.lids),arms,after:connect}}
}
