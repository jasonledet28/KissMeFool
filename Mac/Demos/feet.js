// The original card owns the view and the animation clock. Its frame can
// also change independently of shoePh on stairs, on the wire or during a jump.
const footRoll=new T.Quaternion(),rollAxis=V(0,0,1),footOffset=V()
function syncFeet(){
 const wire=INTRO.hold||globalThis.DAY?.WR?.on
 const useModel=!useDrawings&&!INTERIOR.on&&!globalThis.WARDROBE?.ride
 shoes.visible=!!(useModel&&shoeRoot.visible&&shoeRoot.parent)
 for(let j=0;j<2;j++){
  const S=SHOES[j],g=S.card,{card:plane,pv}=g.userData,n=plane.userData.n
  const {m,attr,anchor,strap,sh}=pair[j]
  plane.visible=!useModel
  strap.visible=sh.visible=false
  m.visible=!!(shoes.visible&&g.visible&&n)
  if(!m.visible)continue
  const bow=!wire&&S.bow?.active===n?S.bow:null
  HighTops.stepInto(n,attr.array,bow)
  attr.needsUpdate=true
  // Mirror across the drawing, including its roll, without introducing
  // a turn toward the camera when travelling along the depth axis.
  m.scale.copy(g.scale).multiplyScalar(SHOE_PU)
  m.quaternion.copy(g.quaternion).multiply(footRoll.setFromAxisAngle(rollAxis,Math.sign(g.scale.x)*pv.rotation.z))
  if(wire){
   // Attach the actual top eyelet to the end of the original hanging lace.
   footOffset.fromBufferAttribute(attr,anchor).multiply(m.scale).applyQuaternion(m.quaternion)
   laceAnchor(S,m.position,true).sub(footOffset)
  }else{
   // The game places each frame relative to its own toe or heel. Use
   // that same pivot, including its half-step offset and world elevation.
   footOffset.set(plane.position.x+HighTops.origin(n)*SHOE_PU,0,0)
   pv.updateWorldMatrix(true,false)
   pv.localToWorld(m.position.copy(footOffset))
  }
 }
}
