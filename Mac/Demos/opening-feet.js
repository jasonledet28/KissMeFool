// The original game owns stride timing, ground height and interactions.
const footRoll=new T.Quaternion(),rollAxis=V(0,0,1),footOffset=V()
// The two cord pivots add opposite .21 radian offsets. At rest this leaves
// the lower shoe pointing down 61° and its partner 37° with room to kick.
const hangingPitch=.85
function ordinaryPair(){
 const wardrobe=globalThis.WARDROBE
 return (!wardrobe?.socks||wardrobe.socks==='none')&&
  !globalThis.LUCKY_LACES?.equipped?.()&&!globalThis.DESIGNER_LACES?.equipped?.()&&
  !globalThis.DESIGNER_SHOES?.equipped?.()&&!SHOES.some(s=>s.card.userData.card.userData.wearingSock)
}
// During a loan, the wearer's own shoes shrink around their ankles just
// as the legs settle into the player's pair. Run it in reverse on exit.
function personalShoeSize(join){return 1-ease((join-.813)/.182)}
function cuffBlend(join){return ease((join-.785)/.215)}
// A forward step follows the street, even as the player looks around.
// Lay out the two tracks before ground tests, shadows and gum attachment
// so all three use the same toe point as the mesh.
function streetStride(S,weight,k,height){
 const side=S.o.side>0?1:-1
 const heading=P.yaw+PI/2
 // Turn the shoes about their own footprints. The path and camera retain
 // the player's actual heading, including when looking over a shoulder.
 const angle=globalThis.shoeForwardAngle??32.5
 const yaw=heading-(angle+side*(globalThis.shoeToeOut??0))*PI/180
 const stance=globalThis.shoeStanceScale??1.6
 const scale=k/PLAYER_SHOE_SCALE
 // Keep the takeoff stride until the feet leave the pavement.
 S.flight=P.grounded?0:T.MathUtils.smoothstep(height,0,.30)
 const step=P.grounded?S.q:shoePose(shoePh+S.off)
 const travel=weight*(1-S.flight)
 if(!P.grounded)S.q.lift=step.lift*(1-S.flight)
 // Preserve the original and default widths while giving the lower end
 // of the slider useful travel. Allow for shoe length near a full profile.
 const standing=stance<1.6?.083+.027*(stance-1):.062*stance
 const clearance=.068*T.MathUtils.smoothstep(abs(angle),35,85)
 const lane=(mix(standing,.101,travel)+clearance)*side*scale
 const along=mix(-.024*stance*side*scale,step.a,travel)
 const toe=SHOE_L*k*.5
 S.wx=P.x+cos(heading)*along+sin(heading)*lane+cos(yaw)*toe
 S.wz=P.z-sin(heading)*along+cos(heading)*lane-sin(yaw)*toe
 return yaw
}
// Use the turntable's shallow viewing angle at each footprint. A normal
// perspective view looks down inside the collar and obscures the heel.
// Keep perspective between feet and full 3D rotation within each step.
const streetInk=shoeToon.clone()
// Cloning uniforms would freeze the finish at the instant the game starts.
streetInk.uniforms={...shoeToon.uniforms,rideView:{value:0}}
streetInk.vertexShader=`
 uniform float rideView;
 attribute vec4 pigment;
 attribute vec4 soleUV;
 varying vec4 tint;
 varying vec3 vP;varying vec4 outsole;
 void main(){
   tint=pigment;outsole=soleUV;
   vec3 center=vec3(21.,0.,0.);
   vec4 anchor=modelViewMatrix*vec4(center,1.);
   vec3 offset=mat3(modelMatrix)*(position-center);
   vec2 right=normalize(vec2(viewMatrix[0].x,viewMatrix[2].x));
   float x=dot(offset.xz,right);
   float z=dot(offset.xz,vec2(-right.y,right.x));
   // Two degrees below level, just enough to show the bottom heel edge.
   float y=.99939*offset.y+.03490*z;
   float depth=.99939*z-.03490*offset.y;
   vP=anchor.xyz+vec3(x,y,depth);
   vec4 clip=projectionMatrix*anchor;
   clip.xy+=vec2(projectionMatrix[0].x*x,projectionMatrix[1].y*y);
   // Keep the toe on the visible side of the pavement at low angles.
   vec4 surface=projectionMatrix*(anchor+vec4(0.,0.,depth*.12,0.));
   clip.z=surface.z*clip.w/surface.w;
   // Ease into the deck camera while the feet lift off the street.
   vec4 eye=modelViewMatrix*vec4(position,1.);
   vP=mix(vP,eye.xyz,rideView);
   gl_Position=mix(clip,projectionMatrix*eye,rideView);
 }`
function walkFoot(S,m,attr){
 const side=S.o.side>0?1:-1
 const weight=ease(shoeWalk)*(1-S.flight)
 // Use the articulated heel and forefoot. The drawing's turned tread is
 // already visible from behind, so adding its painted yaw would turn twice.
 const q=HighTops.pose(1,shoePh,side)
 q.x=q.z=q.lift=q.turn=0
 q.pitch*=weight
 q.flex*=weight
 q.squash*=weight
 q.tug*=weight
 q.loop*=weight
 if(S.flight){
  const rise=clamp(P.vy/3,-1,1)
  q.pitch+=S.flight*(-15-6*side-12*rise)*PI/180
  q.flex+=S.flight*(12+4*side)*PI/180
 }
 HighTops.transform(q,attr.array)
 m.scale.copy(S.card.scale).multiplyScalar(SHOE_PU)
 m.quaternion.copy(S.card.quaternion)
 // The long-toe last spans -111 to +154, with its center 21 units
 // forward of the rig origin. Keep this pivot through heel and toe rolls.
 footOffset.set(-SHOE_L*.5-21*SHOE_PU,0,0).multiply(S.card.scale)
 m.position.copy(S.card.position).add(footOffset.applyQuaternion(m.quaternion))
}
// The drawing and the 3D actor ask for the same foot at different points
// in the frame. Deform it once per fresh shoePose, before reading the lip.
function streetFoot(S,f){
 if(f.step===S.q)return
 walkFoot(S,f.m,f.attr)
 f.step=S.q
}
const lipCenter=V(),lipRight=V(),lipUp=V(),lipRay=V()
function projectStreetLip(foot,out){
 // Match streetInk's level view around the sole, including its two-degree
 // roll. A normal perspective projection puts the ankle through the vamp.
 const center=foot.localToWorld(lipCenter.set(21,0,0))
 const right=lipRight.set(1,0,0).applyQuaternion(cam.quaternion)
 const up=lipUp.set(0,1,0).applyQuaternion(cam.quaternion)
 out.sub(center)
 const x=out.dot(right),z=out.z*right.x-out.x*right.z
 const y=.99939*out.y+.03490*z-.014
 out.copy(center).addScaledVector(right,x).addScaledVector(up,y)
 // Sink the joint behind the rim along the sightline, without shifting
 // the projected endpoint. The shoe should hide the end of the sock.
 out.addScaledVector(lipRay.subVectors(out,cam.position).normalize(),.042)
}
const soleUp=V(),gripUp=V(),deckTilt=new T.Quaternion()
function skateFoot(ride,j,m,attr,plane){
 const s=ride.skating
 // Read the original charge plane after skatePose has folded it. Use
 // material height so the laces move with the cuff even on a rolled toe.
 const surface=plane.geometry.attributes.position
 if(surface.count>4){
  const drop=1-surface.getY(0)
  const p=HighTops.model.p,verts=attr.array,fold=drop*plane.scale.y/SHOE_PU
  for(let i=0,k=1;i<p.length;i+=5,k+=3){
   verts[k]-=fold*T.MathUtils.smoothstep(p[i+1],74,178)
  }
 }
 // A billboard only has one projected angle. Give the real sole the
 // cross-slope too, without turning the shoe away from the chosen view.
 // Tricks, impacts and foot plants already have independent rotations.
 if(s.impact||s.lift>1e-6||(j===0&&footPlant?.motion===s&&footPlant.t<PLANT_END))return
 gripUp.set(0,1,0).applyQuaternion(ride.m.quaternion)
 if(j===0&&s.push&&!s.rail&&!s.air){
  const push=s.pushDirection<0?1-s.push:s.push
  const smooth=T.MathUtils.smoothstep
  const press=smooth(push,.14,.29)-smooth(push,.57,.73)
  gripUp.lerp(soleUp.set(0,1,0),press).normalize()
 }
 soleUp.set(0,1,0).applyQuaternion(m.quaternion)
 m.quaternion.premultiply(deckTilt.setFromUnitVectors(soleUp,gripUp))
}
// Only restore cards that this pass actually suppressed. A hidden foot or
// a detached rig during a scene change must stay hidden in both passes.
const replacedFeet=new Set()
function syncFeet(active=true){
 for(const plane of replacedFeet)plane.visible=true
 replacedFeet.clear()
 shoes.visible=false
 for(const foot of pair){
  foot.m.visible=false
  if(foot.strap)foot.strap.visible=false
  if(foot.sh)foot.sh.visible=false
 }
 if(!active||!shoeRoot.parent)return
 for(let o=shoeRoot;o;o=o.parent)if(!o.visible)return
 const wire=INTRO.hold||globalThis.DAY?.WR?.on
 const wardrobe=globalThis.WARDROBE,ride=wardrobe?.ride
 const skating=!wire&&ride?.kind==='skate'&&ride.skating
 // Special footwear carries its own artwork and child meshes.
 if(!ordinaryPair())return
 // Keep the same 3D high-tops from takeoff through pedal or deck contact.
 const boarding=!wire&&ride?.motion?.boarding
 streetInk.uniforms.rideView.value=boarding?boarding.view:0
 for(let j=0;j<2;j++){
  const S=SHOES[j],g=S.card,{card:plane,pv}=g.userData,n=plane.userData.n
  const {m,attr,anchor}=pair[j]
  if(!g.visible||!g.parent||!pv.visible||!plane.visible||!plane.material.visible||!n)continue
  if(n!=='jump'&&!/^s(?:[12]_f[1-4]|3_f[1-5])$/.test(n))continue
  if(S.stepYaw!=null&&!wire&&!skating){
   m.material=streetInk
   streetFoot(S,pair[j])
  }else{
   pair[j].step=null
   m.material=boarding?streetInk:shoeToon
   const bow=!wire&&!skating&&S.bow?.active===n?S.bow:null
   // Airborne cards share the jump drawing. On the wire the whole high-top
   // swings about the eyelet, with the same flat side profile as standing.
   HighTops.stepInto(wire?'s3_f5':n,attr.array,bow)
   // Mirror across the drawing, including its roll, without introducing
   // a turn toward the camera when travelling along the depth axis.
   m.scale.copy(g.scale).multiplyScalar(SHOE_PU)
   const roll=Math.sign(g.scale.x)*(pv.rotation.z-(wire?hangingPitch:0))
   m.quaternion.copy(g.quaternion).multiply(footRoll.setFromAxisAngle(rollAxis,roll))
   if(skating&&!boarding)skateFoot(ride,j,m,attr,plane)
   if(wire){
    // Attach the actual top eyelet to the end of the original hanging lace.
    footOffset.fromBufferAttribute(attr,anchor).multiply(m.scale).applyQuaternion(m.quaternion)
    laceAnchor(S,m.position,true).sub(footOffset)
   }else if(skating){
    // skatePose registers the middle of each sole, including the toe roll
    // on the pushing foot. Carry its offset along the actual grip plane.
    footOffset.set(plane.position.x/SHOE_PU+HighTops.origin(n),0,0)
    m.position.copy(g.position).add(footOffset.multiply(m.scale).applyQuaternion(m.quaternion))
   }else{
    // The game places each frame relative to its own toe or heel. Use
    // that same pivot, including its half-step offset and world elevation.
    footOffset.set(plane.position.x+HighTops.origin(n)*SHOE_PU,0,0)
    pv.updateWorldMatrix(true,false)
    pv.localToWorld(m.position.copy(footOffset))
   }
  }
  if(!wire&&ride?.motion?.tie){
   // Use a vertex on the animated knot. The 2D lace drawing sits higher,
   // especially when the scooter's pushing foot rolls onto its toe.
   const foot=pair[j]
   if(foot.knot===undefined){
    const {pieces,tri}=HighTops.model,part=pieces.findIndex(p=>p.name==='Bow knot')
    const i=tri.findIndex((id,k)=>k%4===3&&id===part)
    foot.knot=i<0?-1:tri[i-3]
   }
   if(foot.knot>=0){
    // Three r128 localToWorld reads the cached transform until render.
    m.updateWorldMatrix(true,false)
    ride.motion.tie(j,m.localToWorld(footOffset.fromBufferAttribute(attr,foot.knot)))
   }
  }
  attr.needsUpdate=true
  replacedFeet.add(plane)
  plane.visible=false
  shoes.visible=m.visible=true
 }
}
