// Rat King · the B+ muzzle rises toward the nose. The teeth sit
// beneath it and the whiskers grow from the same fixed nose pivot.
function makeKingHead(head,lead,eyes,accents,skip){
 for(const id of ['head','hat','ear_left','ear_right','eye_left','eye_right','whiskers','nose','mouth'])skip.add(id)
 const {dye,ring}=townFabric,fur=0x9b644a,pink=0xf49f89,yellow=0xffca34,pen=0x241d17,cream=0xfff9ea
 const face=group(head,0,0,lead)
 const oval=(p,id,col,x,y,z,w,h=w,d=w)=>dye(egg(p,col,x,y,z,w,h,d,28),id)
 const line=(p,r,pts,id=224)=>dye(path(p,pen,r,pts.map(v=>V(...v)),16),id)
 ring(face,224,fur,[[-42,0,0,19],[-27,12,14,9],[-8,25,25,4],[9,36,34,7],[21,42,38,4],[34,46,42,2],[46,46,42,0],[59,43,40,0],[70,37,35,0],[79,28,26,0],[85,19,18,0],[89,10,10,0],[90,0,0,0]],([y,w,d,z],a)=>V(w*sin(a),y,z+d*cos(a)))
 ring(face,224,fur,[[21,30,7,51],[34,27,14,50],[45,22,19,45],[61,16,22,43],[77,11,26,45],[89,7,32,46],[94,0,41,41]],([z,w,lo,hi],a)=>V(w*sin(a),(hi+lo+(hi-lo)*cos(a))/2,z))
 const nose=group(face,0,41,92)
 oval(nose,224,pen,0,0,0,7.8,7,7)
 for(const s of [-1,1]){
  const side=s<0?'left':'right'
  const ear=group(face,s*61,50,-31)
  ear.rotation.y=s*.94
  accents.push({target:ear,id:'ear_'+side})
  oval(ear,225,pink,0,0,0,36,33,15)
  line(ear,1.18,[[-s*23,-6,11.7],[-s*16,5,13.55],[-s*6,10,14.35]],225)
  const socket=group(face,s*26,54,31.25)
  socket.rotation.order="YXZ"
  socket.rotation.y=s*.67
  socket.rotation.x=-.18
  const eye=group(socket,0,0,0)
  eyes.push(eye)
  const rim=oval(eye,224,pen,0,0,.65,11,7.5,1.6)
  const white=oval(eye,224,cream,0,0,1.3,9,5.9,1.55)
  oval(eye,224,pen,-s,1,2.6,3.8,5.1,.85)
  const lid=group(eye,0,5,3.2)
  lid.rotation.z=-s*.24
  const fold=oval(lid,224,fur,0,0,0,10.9,5.7,.55)
  line(lid,1.32,[[-10,-3,-1.5],[0,-3,.6],[10,-3,-1.5]])
  // Curl the far edge of the lid into the skull, even in profile.
  for(const m of [rim,white,fold]){
   const q=m.geometry.attributes.position
   for(let i=0;i<q.count;i++)q.setZ(i,q.getZ(i)-(1.75*q.getX(i)**2+.72*q.getY(i)**2)/m.scale.z)
  }
  line(socket,1.35,[[-s*8,14,-2.25],[0,13,-1.6],[s*8,8,-2.2]])
  for(const j of [-1,0,1])line(nose,1.12,[[s*3,-1,3],[s*17,j*4-1,9],[s*34,j*8+1,28],[s*(48-j*j*3),j*12-2,39]])
  line(face,1.3,[[s*3,32,85],[s*9,26,76],[s*15,22,61],[s*20,21,46]])
 }
 const jaw=group(face,0,25,72)
 oval(jaw,228,cream,0,-3,0,7.6,6.5,6.8)
 line(jaw,1,[[0,-1,6.8],[0,-5,6.6]],228)
 const crown=group(face,3,81,-6)
 crown.rotation.z=-.32
 const tip=a=>(1+cos(a*5))/2
 ring(crown,227,yellow,[0,1,2,3],(j,a)=>{
  const h=j===0||j===3?0:16+13*tip(a),r=j===0?17:j===1?23:j===2?20:14
  return V(r*sin(a),h,r*cos(a))
 },60)
 for(let i=0;i<5;i++)oval(crown,227,yellow,23*sin(i*TAU/5),29,23*cos(i*TAU/5),4.5)
 return jaw
}
