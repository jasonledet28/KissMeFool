// Seventh to Eighth, Carroll Street to Montgomery Place. The eight
// retired rowhouse slots stay retired. Saved moves retain the art by ID.
const carrollParcels=new Set([
 44,45,46,47,48,49,50,51,52,53,54,55,56,57,
 58,59,60,61,62,64,66,68,69,71,72,
 73,74,75,76,77,79,81,83,84,86,87
].map(i=>'B'+i))
const carrollShops=new Set(['earlyCup','bagel','bagBakery','barber','books','cycleFix','tireShop','deli','sole','firehouse'])
function onCarrollBlock(x,z){
 return x>=-104.81&&x<=-24.29&&z>=-44.01&&z<=-2.74
}

// Trace the existing Eighth Avenue chain-link panels. Use the same slope
// samples as their mesh and four posts, leaving the 1.4-unit gate open.
// One ink draw, including the worn edges of both enamel notices.
function carrollFence(T,lot,H,c){
 const {front,nx,z0,z1}=lot,x=front-nx*.25,mid=(z0+z1)/2
 if(!onCarrollBlock(x,mid))return
 const wall=new T.Group()
 wall.name='Carroll lot ink'
 wall.position.set(x,0,mid)
 wall.rotation.y=nx*Math.PI/2
 wall.scale.set(.01,-.01,.01)
 const pen=blockInk(T,wall,c)
 for(const [a,b] of [[z0+.3,mid-.7],[mid+.7,z1-.3]]){
  const center=(a+b)/2,u=(mid-center)*100*nx,r=(b-a)*50
  const y=-100*H(x,center)
  pen.mark(u-r,y-200,u+r,y-200,1,4,c.denim)
  pen.mark(u-r,y-13,u+r*.34,y-13,1,2.5,c.brown)
  pen.mark(u+r*.49,y-13,u+r,y-13,1,2,c.brown)
  for(const z of [a,b]){
   const at=(mid-z)*100*nx,base=-100*H(x,z)
   pen.mark(at-4,base-212,at-4,base-9,5,2.6,c.denim)
   pen.mark(at+4,base-208,at+4,base-164,5,1.6,c.denim)
   pen.mark(at-5,base-188,at+5,base-188,7,3,c.brown)
  }
  // Both notices are mounted 35 cm toward the opening, on the
  // terrain at their own posts rather than at the panel centre.
  const signZ=center+Math.sign(mid-center)*.35
  const sx=(mid-signZ)*100*nx,sy=-100*H(x,signZ)
  pen.mark(sx-56,sy-175,sx+19,sy-175,4.5,1.8,c.denim)
  pen.mark(sx-56,sy-77,sx+56,sy-77,4.5,2.6,c.denim)
 }
 pen.finish()
 wall.children[0].material.side=T.DoubleSide
 lot.grp.add(wall)
}
