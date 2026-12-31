// Call from guide() immediately after setting neck.position and rotation.
// Replace the overlap egg with shared rings so the colored band stays sewn
// into the rotating head, including at the full knot strike.
const stitchNeck=(()=>{
 const head=neck.getObjectByName('Head')
 const bands=cowl.children.filter(o=>o.geometry?.attributes.position.count===80)
 const green=bands[bands.length-1]
 const H=head.geometry.attributes.position,A=green.geometry.attributes.position
 const source=H.array.slice(0,80*3),p=V(),inv=new T.Quaternion()
 const seam=new T.Quaternion(),throat=new T.Quaternion()
 return ()=>{
  const dy=neck.position.y-110,dz=neck.position.z-19
  inv.copy(neck.quaternion).invert()
  // Ease the entire head turn through the collar, including a curious
  // sideways cock. Only the pitch changes during the knot strike.
  seam.identity().slerp(neck.quaternion,.48)
  throat.identity().slerp(neck.quaternion,.75)
  for(let i=0;i<80;i++){
   // Share the boundary between the last 40 band and first 40 head vertices.
   const w=i<40?.48:.75
   p.fromArray(source,i*3).add(head.position).applyQuaternion(i<40?seam:throat)
   p.y+=dy*w
   p.z+=dz*w
   if(i<40)A.setXYZ(i+40,p.x,p.y+140,p.z+19)
   p.y-=dy
   p.z-=dz
   p.applyQuaternion(inv).sub(head.position)
   H.setXYZ(i,p.x,p.y,p.z)
  }
  H.needsUpdate=A.needsUpdate=true
 }
})()
