// The wrist belongs to the pose (and Sal's watch). Only the hand below
// it receives the shared fit. Each drawing has its own saved pivot.
function makeLinkedHand(wrist,tag,side,role,bundle,hand,fit){
 const l=hand.l,base=bundle.original?.front?.find(p=>p.id===l.id)
 const edited=bundle.custom[l.k]||!base||['k','x','y','r','flip','scale','px','py','w','h','scaleX','scaleY'].some(k=>base[k]!==l[k])
 const palm=group(wrist)
 if(edited&&fit&&hand.image){
  const mesh=fit({...hand},.72).mesh
  mesh.position.copy(hand.origin).negate()
  // The layer matrix already includes mirroring, scale and rotation.
  palm.scale.set(1,1,1).divide(wrist.scale)
  palm.add(mesh)
  palm.name='Saved '+l.id
  return
 }
 const style=bundle.parts3D?.hand
 const factor=v=>Number.isFinite(v)?clamp(v,.85,1.15):1
 const size=factor(style?.size)*factor(bundle.parts3D?.handFit?.[role])
 const depth=size*factor(style?.depth)
 if(role==='buyer'){
  palm.scale.set(-side*1.07*size,1.08*size,1.55*depth)
  palm.rotation.y=side*.66
 }else palm.scale.set(size,size,depth)
 // These poses use the free palm. Keep the can grip with its prop.
 syncPeople3.openHand(palm,tag)
 palm.name='Open '+l.id
}

// Fixed-length upper arms, forearms and the shared palmPath. Shoulder
// anchors and link lengths come from the saved front, in Parts units.
function makeTownArms(key,body,parts,bundle,joints,fit){
 const id=castRoles[key]||key
 const bea=id==='mail',kit=id==='kid',spritz=id==='spritz',striped=kit||spritz
 const linked=bea||striped||['pizza','surveyor','buyer'].includes(id)
 const ollie=id==='skater',nico=id==='nico',ace=id==='ace',jo=id==='hoops',pip=id==='pip'
 const court=nico||ace||jo||pip
 const full=['pizza','kid','spritz','surveyor','curator','mail'].includes(id)
 const greeting=['r9','r15'].includes(id)
 const bare=id==='r28'||id==='r32'
 const longSleeve=id==='r23'||id==='r30'
 const bands=id==='r20'&&['left','right'].every(s=>{
  const name='watch_'+s,p=parts.get(name)?.l,ref=bundle.original?.front?.find(l=>l.id===name)
  return p&&ref&&!bundle.custom[p.k]&&['k','x','y','parent','scale','r','w','h'].every(k=>p[k]===ref[k])
 })
 const regular=bands||['r25','r29','curly','r0','r1','r3','r6','r7','r8','r9','r10','r11','r12','r13','r14','r15','r16','r19','r22','r24','r26'].includes(id)
 if(!(court||ollie||full||bare||regular||longSleeve))return null
 const generic=!court&&!ollie,tee=full||regular||ollie
 // Keep bespoke limbs and attachments in the saved fitter. In particular
 // do not substitute an open palm on a prop, wristband or animal puppet.
 if(generic){
  const saved=bundle.original?.front
  if(!saved)return null
  for(const [name,p] of parts){
   if(id==='surveyor'&&name==='glasses')continue
   if(linked&&id!=='buyer'&&/^ear_(left|right)$/.test(name))continue
   if(bands&&name.startsWith('watch_'))continue
   if(linked&&/^shoe_(left|right)$/.test(name))continue
   if(linked&&/^hand_(left|right)$/.test(name)&&p.l.parent===saved.find(l=>l.id===name)?.parent)continue
   if((bea||striped)&&!/^(arm|forearm|hand|shoulder)_/.test(name)&&!/^(arm|forearm|hand|shoulder)_/.test(p.l.parent))continue
   if(bundle.custom[p.l.k])return null
   if(/^(arm|forearm|hand|shoulder)_/.test(name)){
    const base=saved.find(l=>l.id===name)
    if(striped&&base&&['scaleX','scaleY','w','h'].some(k=>p.l[k]!==base[k]))return null
    // Rain Cloud and Planet Head aim each cap with the arm during
    // sampling. Compare their authored sleeve rotation before that aim.
    const savedCap=(id==='r25'||id==='r29')&&name.startsWith('shoulder_')&&bundle.views?.front?.find(l=>l.id===name)
    if(!base||['k','x','y','r','flip','scale','parent','px','py'].some(k=>(savedCap&&k==='r'?savedCap.r:p.l[k])!==base[k]))return null
   }else if(/^(arm|forearm|hand|shoulder)_/.test(p.l.parent)&&!(id==='pizza'&&name==='prop_right'&&saved.some(l=>l.id===name&&l.k===p.l.k)))return null
  }
 }
 const small=id==='r26'||id==='r32'
 const fabric=({pizza:0x453f40,surveyor:0x332e2c,r7:0x72ada4,r8:0x72ada4,r16:0x241d17})[id]??0xfff9ea
 const width=parts.get('body').l.w*.5
 const wide=id==='curator'||id==='r1'||id==='r9'||id==='r15'
 const bent=id==='kid'||id==='spritz'||id==='pizza'
 const standWidth=width+(full?11:7)
 const ids=['arm','forearm','hand']
 if(tee)ids.push('shoulder')
 const hip=parts.get('body').origin,arms=[]
 for(const side of [-1,1]){
  const end=side<0?'left':'right'
  const pieces=ids.map(k=>parts.get(k+'_'+end))
  // Edited art and nonstandard chains keep the original surface fitter.
  if(pieces.some((p,i)=>!p||(!(linked&&i===2)&&(bundle.custom[p.l.k]||!bundle.stock[p.l.k]))))return null
  arms.push({side,end,pieces})
 }
 function paint(m,tag){paintMesh(m,tag);return m}
 const cream=0xfff9ea,freeWristZ=4
 for(const arm of arms){
  const {side:s,end,pieces}=arm,tag=s<0?211:212
  const [a,b,c]=pieces.map(p=>p.origin.clone().sub(hip))
  const onHip=jo&&s>0||(ollie||bent)&&s<0
  // The tucked palms rest against the fabric. Ace crosses the near
  // forearm over the far one in depth, clear of the jersey number.
  a.z=ace?6:0
  if(court&&!ace){
   // Seat the ball of the shoulder just inside the jersey binding.
   a.x=(nico?6.4:pip?-1.8:0)+s*(width*.98-7.8)
  }
  if(id==='r32'){
   // The drawing hides the top of the arm beneath the square jaw.
   // Start the moving elbow chain at the actual edge of the tee.
   a.y-=22;b.y-=14;c.y-=9
  }
  b.z=ace?(s<0?35:48):onHip?6:0
  c.z=ace?b.z+4:onHip?(ollie?31:bent?34:21):nico?18:freeWristZ
  if(striped&&onHip){
   // The bent drawing exaggerates the elbow. Fit the bend in depth
   // using the relaxed arm's two lengths, then keep them for every pose.
   const [top,mid,tip]=arms.find(other=>other.side>0).pieces
   const upper=top.origin.distanceTo(mid.origin)
   const lower=hypot(mid.origin.distanceTo(tip.origin),spritz?6:freeWristZ)
   b.x=mix(a.x,b.x,.70)
   b.z=spritz?-12:14
   if(spritz)c.x-=1
   c.z=spritz?-19:22.5
   b.y=a.y-Math.sqrt(max(0,upper**2-(b.x-a.x)**2-b.z**2))
   c.y=b.y-Math.sqrt(max(0,lower**2-(c.x-b.x)**2-(c.z-b.z)**2))
  }
  if(id==='pizza'&&onHip){c.x-=4;c.z=22}
  if(nico){
   // The lean shifts the shoulder sockets. Keep matching limb lengths
   // on each side instead of stretching the arm opposite the lean.
   b.x=s<0?-46:53
   b.y=a.y-Math.sqrt(42**2-(a.x-b.x)**2)
   c.x=s<0?-42:46
   c.y=b.y-Math.sqrt(38**2-(b.x-c.x)**2-(b.z-c.z)**2)
  }
  if(ace){
   b.x=s*40
   c.x=-s*10
   b.y+=3
   c.y+=3
  }
  if(jo&&s>0)b.x=59
  if(generic&&!onHip){
   // A wide skirt needs a little more room at the cuff. Keep the
   // original socket and the wrist directly underneath the elbow.
   b.x=s*max(abs(b.x),standWidth)
   c.x=s*max(abs(c.x),standWidth+2)
   c.z=full?6:10
   if(wide)c.z=14
   if(bea&&s>0){
    // Let the resting hand hang just behind the bag, leaving its flap clear.
    b.z=-5;c.z=-15
   }
  }
  const upper=a.distanceTo(b),lower=b.distanceTo(c)
  const shoulder=group(body,a.x,a.y,a.z),elbow=group(shoulder,0,-upper),wrist=group(elbow,0,-lower)
  const r=longSleeve?10.5:ollie||full?7.1:small?4.7:jo?5.42:5.03
  const nodes=[shoulder,elbow,wrist,shoulder]
  for(let i=0;i<pieces.length;i++){
   const node=nodes[i],part=pieces[i]
   node.userData.bind=[a,b,c,a][i].clone().add(hip)
   joints.set(part.l.id,node)
  }
  shoulder.name='Upper arm '+end
  elbow.name='Elbow '+end
  paint(egg(shoulder,cream,0,0,0,r,r,r,18),tag)
  paint(rod(shoulder,cream,r,V(),V(0,-upper),r*.94,18),tag)
  paint(egg(elbow,cream,0,0,0,r*.95,r*.95,r*.95,18),tag)
  paint(rod(elbow,cream,r*.94,V(),V(0,-lower),r*.87,18),tag)
  if(bands){
   // The double cuff is a fabric band around the actual forearm.
   const id='watch_'+end
   joints.set(id,elbow)
   for(const [a,b,c] of [[0,4,cream],[4,11,0xffc83d],[11,15,cream]])
    paint(rod(elbow,c,9,V(0,a-lower),V(0,b-lower),9,24),210).name=id
  }
  if(longSleeve){
   // The flower's hands disappear into long hems. House Head has
   // hands just beyond the ribbing. Keep both cuffs on the forearm.
   const cuff=lower+(id==='r23'?36:2)
   paint(rod(elbow,cream,r,V(),V(0,6-cuff),r*1.13,26),tag)
   paint(rod(elbow,0x241d17,r*1.14,V(0,7-cuff),V(0,5-cuff),r*1.14,26),tag)
   paint(rod(elbow,cream,r*1.14,V(0,5-cuff),V(0,-cuff),r*1.17,26),tag)
  }
  if(tee){
   const cuff=upper*(ollie||full?.68:.79),radius=ollie||full?16:small?9.3:11.25
   const seam=cuff-(full||ollie?6:4.7),cap=radius*.81
   const trim=id==='r13'?0xd3583e:id==='r19'?0x54895f:fabric
   paint(egg(shoulder,fabric,0,-5,0,cap,cap*(spritz?1.06:1.26),cap,22),209)
   if(striped){
    // Carry the shirt stripe around the sleeve, with no ink seam.
    const bands=[5,seam*.58-2.25,seam*.58+2.25,seam]
    const width=y=>mix(cap,radius*.97,(y-5)/(seam-5))
    for(let i=1;i<bands.length;i++){
     const u=bands[i-1],v=bands[i]
     paint(rod(shoulder,i===2?0xccc8c1:fabric,width(u),V(0,-u),V(0,-v),width(v),26),209)
    }
   }else paint(rod(shoulder,fabric,cap,V(0,-5),V(0,-seam),radius*.97,26),209)
   if(bea){
    // Fold Bea's hem back inside the sleeve. Leave the arm free to
    // pass through the opening and keep the lining behind the lip.
    const edge=([size,y],angle)=>{
     const inset=clamp((-y-seam)/6)
     return V((size-.9*inset)*sin(angle)+s*1.7*inset,y,size*cos(angle))
    }
    const lip=[radius-1.45,-cuff-2.2]
    townFabric.ring(shoulder,210,trim,[
     [radius*.97,-seam],[radius,-cuff-1.55],[radius-.45,-cuff-2.2],lip
    ],edge,26)
    const fold=[radius-2.6,-cuff-1.95]
    townFabric.ring(shoulder,210,0x574535,[lip,fold],edge,26)
    townFabric.ring(shoulder,210,0xe6d4b2,[
     fold,[radius-2.95,-cuff-.35],[r*.55,-cuff-.35]
    ],edge,26)
   }else paint(rod(shoulder,trim,radius*.97,V(0,-seam),V(0,-cuff),radius,26),210)
  }
  const scale=bea?1.08:id==='pizza'?1.06:ollie||full?1.25:small?.8:jo?1.03:.96
  const size=striped?1.29:greeting?scale*1.13:scale
  wrist.scale.set(-s*size,size,(striped?1.51:greeting?.99:id==='pizza'?1:1.56)*scale)
  if(linked)makeLinkedHand(wrist,tag,s,id,bundle,pieces[2],fit)
  else if(id!=='r23')syncPeople3.openHand(wrist,tag)
  wrist.name=(linked?'Wrist ':'Open hand ')+end
  const angles=(start,end)=>ace?
   [Math.atan2((end.x-start.x)*s,start.y-end.y),-Math.atan2(end.z-start.z,hypot(end.x-start.x,start.y-end.y))]:
   [Math.atan2((end.x-start.x)*s,hypot(start.y-end.y,end.z-start.z)),-Math.atan2(end.z-start.z,start.y-end.y)]
  Object.assign(arm,{shoulder,elbow,wrist,onHip,upper,lower,shoulderY:a.y,
   top:angles(a,b),bottom:angles(b,c),spread:Math.asin(clamp(((generic?max(abs(b.x),standWidth+2):ollie?69:jo?55:51)+(nico?5*s:0)-abs(a.x))/upper,.16,.8))})
 }
 // Each segment rotates from a down axis. Cancel the parent's rotation,
 // never its translation, so a moving elbow carries the entire forearm.
 const direction=new T.Quaternion(),euler=new T.Euler()
 function aim(node,parent,angle,pitch,roll=0){
  direction.setFromEuler(euler.set(pitch,roll,angle,ace?'ZXY':'XZY'))
  if(parent)node.quaternion.copy(parent).invert().multiply(direction)
  else node.quaternion.copy(direction)
  return direction
 }
 poseTownArms.joints=arms
 return poseTownArms
 function poseTownArms(g,t,u,hop){
  const beat=TAU*t*(u.castMotion?.speed??100)/100
  const weight=g.weight,run=g.runBlend,jump=clamp(hop/46)
  const voice=g.voice??(u.act==='Talk'?1:0)
  const chat=voice*(.76+.14*sin(beat*2))
  const breathe=u.act==='Rest'?0:sin(.44*beat)*(1-weight)
  for(const arm of arms){
   const {side:s,shoulder,elbow,wrist,onHip,top,bottom,spread}=arm
   // Spritz blends the two gestures below instead of stacking
   // the generic lift, palm flip and sleeve turn on the same arm.
   const wave=!spritz&&(kit?s>0:s<0)?g.wave:0
   const speak=!spritz&&(bea?s<0:ollie||full?s>0:s<0)?chat:0
   let turnArm=0
   const flutter=wave*sin(beat*2-.6)
   const swing=s*g.drive*(.5+.31*run)
   let a=top[0],b=bottom[0],x=top[1],y=bottom[1]
   let hand=onHip?b*.78:b*.51,roll=s*.51
   if(ace){
    // Unfold the forearms in front of the jersey before the elbow
    // swings back. Retain the crossed pose through quiet conversation.
    const unfold=clamp(weight+wave),out=ease(clamp(unfold*1.7))
    const sweep=ease(clamp((unfold-.56)/.44))
    a=mix(a,.46+1.04*wave,sweep)
    b=mix(b,-.07+.21*run+2.36*wave+.1*flutter,out)
    x=mix(x-.025*breathe,(swing+.24)*(1-wave),sweep)
    y=mix(y,-.35*wave+(1-wave)*(swing-.68-.50*run),sweep)
    hand=b+.2*flutter
    roll=s*(.13+.25*weight-3.17*wave)
   }else{
    // Swing opposite the advancing foot. Move the elbow out before
    // drawing the lower hand past the hip in the transition to stride.
    a=mix(a,spread*(court?.82:1),weight)+.018*breathe+.25*jump
    b=mix(b,.065-.04*run,Math.sqrt(weight))+.12*jump
    x=mix(x,swing+.13,weight)-.42*jump
    y=mix(y,swing-.35-.69*run,weight)-.63*jump
    hand=mix(hand,.025,weight)+.2*jump
    const raise=clamp(wave+speak*1.3)
    a=mix(a,wave?1.53:ollie||full?.75:.83,raise)
    b=mix(b,wave?2.36+.1*flutter:2.09+.26*speak,raise)
    x=mix(x,-.18,raise);y=mix(y,-.31,raise)
    if(greeting){
     // Reach out first, then lift the fingers clear of the hair.
     const lift=ease(clamp((wave-.22)/.78))
     a=mix(a,id==='kid'?.91:id==='r9'?1.02:.85,wave)
     b=mix(b,(id==='r9'?2.26:2.50)+.08*flutter,lift)
     x=mix(x,-1.29,wave)
     y=mix(y,id==='r9'?1.31:1.08,lift)
    }
    if(small||id==='r28'){
     // A small chest sits directly under the cheeks. Reach forward
     // and out, with the wrist clear of the face as the palm rises.
     a=mix(a,1.14,wave)
     b=mix(b,2.29+.21*flutter,wave)
     x=mix(x,-.80,wave)
     y=mix(y,1.17,wave)
    }
    hand=mix(hand,b,raise)+.24*flutter
    // Turn the palm before the hand clears the shoulder.
    roll=s*(.48+.24*weight-3.5*(linked&&wave?ease(clamp(raise/.64)):raise))
    if(linked&&wave){
     a+=.19*wave
     b+=.095*flutter-.14*wave
     hand+=.44*wave+.19*flutter
    }
    if(small||id==='r28')roll+=s*.68*wave
    if(greeting){
     hand=mix(hand,2.78+.25*flutter,wave)
     roll=mix(roll,-s*2.84,wave)
    }
   }
   if(linked&&!striped&&s<0)shoulder.position.z=wave*(id==='pizza'?23:20)
   if(weight>0){
    // During the pass keep the fingers outside the shorts. Only open
    // the elbow while the wrist is beside the hip, never at full reach.
    const z=shoulder.position.z-arm.upper*sin(x)*(ace?1:cos(a))-arm.lower*sin(y)*(ace?1:cos(b))
    const radius=(generic?width+(full?16:12):ollie?69:jo||ace?57:54)+(nico?4*s:0)
    const inner=radius*Math.sqrt(max(0,1-(z/(generic?width+16:ollie?59:47))**2))
    const span=s*shoulder.position.x+arm.upper*sin(a)*(ace?cos(x):1)
    const fromHip=(inner-span)/(arm.lower*(ace?max(.35,cos(y)):1))
    b=mix(b,max(b,Math.asin(clamp(fromHip,-.5,.75))),ease(clamp(weight*2)))
   }
   if(bea&&s>0){
    // Keep a clear gap above the strap at the passing pose. Open the
    // upper arm and bring the forearm back in to keep the hand by the bag.
    const reach=ease(clamp((weight+.4*jump)*2.2))
    const stride=ease(weight*2.2)
    a=mix(a,.79+.04*run+.20*stride,reach)
    b=mix(b,.48-.19*stride,reach)
    // Lead with the forearm, then arc slightly out on the return
    // so the wrist clears the strap in both halves of the walk.
    const walk=weight*(1-run)
    y-=.08*ease(-2*y)*walk
    if(walk>0)b+=.07*ease(-sin(TAU*g.phase))*walk
    roll-=.28*reach
   }
   if(bea&&s<0&&speak){
    // Carry the elbow away from the hip through the quiet part of Talk.
    a+=.37*speak
    x-=.70*speak
    y+=.92*speak
    roll+=.4*speak
   }
   if(greeting){
    // A small forward shoulder reach keeps the elbow bend natural.
    shoulder.position.z=wave*(full?10:8)
    roll-=s*.86*weight
   }
   let wristPitch=y+.12
   if(id==='pizza'&&s>0&&u.act==='Idle'){
    const phase=g.phaseCheck
    const glance=ease((phase-.22)/.16)*ease((.86-phase)/.18)
    a=mix(a,.54,glance);b=mix(b,-.77,glance)
    x=mix(x,-.54,glance);y=mix(y,-2.12,glance)
    hand=mix(hand,-1.03,glance);roll=mix(roll,-.08,glance)
    wristPitch=mix(wristPitch,-.45,glance)
   }
   if(bea&&s>0){
    const reach=clamp(weight+1.6*jump)
    wristPitch-=.30*y*reach
    roll+=.55*reach
   }
   if(bea&&s<0)shoulder.position.z+=9*speak
   if(bea&&wave){
    // Let the elbow lead, then turn the open palm across the greeting.
    a=mix(a,.97,wave)
    b=mix(b,2.47+.135*flutter,wave)
    y=mix(y,.27,wave)
    hand=mix(hand,2.62+.32*flutter,wave)
    wristPitch=mix(wristPitch,.13,wave)
    roll=mix(roll,3.51+.055*flutter,wave)
   }
   if(striped){
    const phase=g.phaseCheck??0,diagonal=g.offer??0
    // Spritz's can overhangs his shoulders. Seat the sleeve under the
    // lower rim and keep the arm rotating around its original joint.
    shoulder.position.y=arm.shoulderY-(spritz?9:0)
    if(spritz)shoulder.position.x=s*38.4
    shoulder.position.z=0
    if(s<0)roll+=.36-.12*weight
    const profile=spritz?(g.profile||0):0
    if(spritz){
     // Carry the thumb around the hip without burying it in the apron.
     if(s<0)roll-=.30*(1-weight)
     roll+=s*(.34*profile-(s>0?.29:.145)*diagonal)*weight
     // Supinate as the bent forearm leads, then release on the backswing.
     const lead=ease(-s*(g.drive||0)/.68)
     roll+=s*run*weight*lead*((s>0?.60:.84)-.44*diagonal)
     roll-=s*diagonal*jump*.42
    }
    if(kit&&s<0&&(u.act==='Idle'||u.act==='Talk')){
     // Open the elbow before carrying the palm around the outside of
     // the waistband. Two quick strokes, then return over the same arc.
     const reach=ease((phase-.21)/.19)*ease((.86-phase)/.21)
     const taps=t=>Math.max(0,1-((phase-t)/.056)**2)**2
     const beat=taps(.455)+.90*taps(.595)
     const around=sin(PI*reach)
     // Tuck the shoulder slightly back. The wrist circles the side
     // seam and the fingers land just below the hem.
     shoulder.position.z=-8*reach
     shoulder.position.y-=(6+1.5*beat)*reach
     a=mix(a,.35-.115*beat,reach)+.23*around
     x=mix(x,.475-.035*beat,reach)
     b=mix(b,-.64+.145*beat,reach)+.51*around
     y=mix(y,.232+.045*beat,reach)+.31*around
     hand=mix(hand,-.46+.209*beat,reach)+.39*around
     roll=mix(roll,-.17,reach)
     wristPitch=mix(wristPitch,-.045+.024*beat,reach)+.12*around
    }
    if(weight>0){
     // Let the fingers follow the elbow with a small lag on the pass.
     wristPitch=y+.12-weight*(.14*y+.05*s*g.drive)
     roll-=s*.52*weight
     hand+=.08*weight
    }
    if(kit&&s>0){
     const lift=ease((wave-.12)/.88)
     shoulder.position.z=(18*wave+15*speak)*(1-.63*diagonal)
     a=mix(a,.77-.07*flutter+.095*diagonal,lift)-.32*ease((speak-.70)/.2)+.19*speak*diagonal
     b=mix(b,2.28+.14*flutter,lift)
     x=mix(x,-.18,lift)-.56*speak
     y=mix(y,.19,lift)+.81*speak
     hand=mix(hand,2.52+.29*flutter,lift)
     wristPitch=mix(wristPitch,.14,lift)
     // Turn the fingers out before the lift and open the palm to speak.
     const offer=ease(speak/.79)
     hand=mix(hand,2.10+.16*sin(beat*2),offer)
     wristPitch=mix(wristPitch,.06,offer)
     roll-=.38*(1-weight)*(1-wave)*(1-offer)
     roll=mix(roll,-3.42-.13*sin(beat*2),offer)
     roll=mix(roll,-3.37-.05*flutter,lift)
     turnArm=(.89-.235*ease(wave)-.62*diagonal)*wave+(.82-.90*diagonal)*speak
    }
    if(spritz&&s>0){
     // The resting hand and air-painting stroke share one wrist.
     const trace=g.trace||0
     const stroke=ease((phase-.39)/.18)
     const sweep=sin(PI*stroke)
     shoulder.position.z=trace*(12+5*profile-10*diagonal)
     a=mix(a,.69+.37*stroke+.09*sweep,trace)
     b=mix(b,1.14+.99*stroke,trace)
     x=mix(x,-.31-.22*sweep,trace)
     y=mix(y,.18+.27*stroke,trace)
     hand=mix(hand,.96+1.44*stroke+.14*sweep,trace)
     wristPitch=mix(wristPitch,.04+.13*sweep,trace)
     roll+=(-.18+.30*profile-.08*diagonal)*(1-weight)
     roll=mix(roll,-.16+.12*stroke,trace)
     turnArm=(.81-.96*diagonal)*trace
     // Give both gestures one elbow bend and one palm turn. Keep the
     // sleeve quiet in Talk and let the fingertips lead the greeting.
     const reach=g.present??(g.wave+voice*(1-g.wave))
     if(reach>0){
      const wave=g.wave
      const phrase=beat/1.5
      const accent=sin(phrase-.6)+.31*sin(2*phrase-.1)
      // Carry the arc outside the can on the near three-quarter turn.
      const far=g.farPalm||0,near=diagonal-far
      const high=2.59+.085*sin(beat-.47)-.17*near
      const forearm=mix(2.16+.071*accent,high,wave)-.11*profile
      const tip=mix(.065+.075*sin(phrase-.94),.115+.32*sin(beat-.92),wave)
      const turn=.38-.72*diagonal+.69*profile+.125*far-.11*near*wave
      shoulder.position.z=mix(shoulder.position.z,5+(10+6*wave)*profile-9*diagonal,reach)
      const bend=reach*(1-reach)
      a=mix(a,.67+.31*wave+.012*accent,reach)-.46*bend
      b=mix(b,forearm,reach)+.71*bend
      x=mix(x,-.08*(1-diagonal),reach)
      y=mix(y,.08*(1-diagonal),reach)
      hand=mix(hand,forearm+tip,reach)+1.74*bend
      wristPitch=mix(wristPitch,.10,reach)
      roll=mix(roll,2.97+.16*profile-.08*diagonal+.63*far,reach+.13*bend)
      turnArm=mix(turnArm,turn,reach)
     }
    }
   }
   if(g.presentSide!=null){
    // Rotate both links in depth so the palm clears the cheek even at
    // the far shoulder. The lengths and the drawing at the wrist stay fixed.
    if(g.presentSide&&wave&&!greeting){
     // Lower the crook just enough to open a gap under the cheek.
     const clear=g.presentSide*wave
     a-=.42*clear;b-=.41*clear;hand-=.33*clear
     x-=.24*clear;y-=.23*clear
    }
    if(!greeting&&!small&&id!=='r28'){
     turnArm+=s*(.36+.77*g.presentSide)*(wave+.76*speak)
    }
    if(s<0&&g.offerHand){
     const give=g.offerHand*(1-weight)*(1-clamp(wave+speak*1.3))
     a+=.30*give;b+=1.12*give
     x-=.32*give;y-=.59*give;hand+=.93*give
     roll+=1.12*give
    }
   }
   if(nico&&s>0&&u.reach){
    const reach=u.reach,tuck=ease(clamp((u.catchAge??0)/.32))
    a=mix(a,.58,reach);b=mix(b,.36,reach)
    // Push through the release, then lift the open palm for the rebound.
    const press=sin(PI*(u.bounce||0)*.5)
    x=mix(x,mix(-.26,-1.17+.32*press,tuck),reach)
    y=mix(y,mix(-.46,-2.48+.54*press,tuck),reach)
    hand=mix(hand,.16,reach);roll=mix(roll,.1,reach);wristPitch=mix(wristPitch,-1.45,reach)
    g.ballGrip=wrist
   }
   aim(shoulder,null,s*a,x)
   const fore=aim(elbow,shoulder.quaternion,s*b,y)
   wrist.quaternion.copy(fore).invert()
   direction.setFromEuler(euler.set(greeting?mix(y+.12,.45,wave):wristPitch,roll,s*hand,ace?'ZXY':'XZY'))
   wrist.quaternion.multiply(direction)
   if(bea&&speak)shoulder.quaternion.premultiply(direction.setFromEuler(euler.set(0,(.83-.87*(g.offer||0))*speak,0)))
   if(turnArm)shoulder.quaternion.premultiply(direction.setFromEuler(euler.set(0,-turnArm,0)))
   if(linked&&!striped&&wave){
    // Turn the whole gesture forward without lengthening either link.
    shoulder.quaternion.premultiply(direction.setFromEuler(euler.set(0,(id==='pizza'?.98:bea?.76-.58*(g.offer||0):1.01)*wave,0)))
   }
  }
 }
}

// Dee's band stays on his left wrist. The other hand listens briefly.
function makeDeeArms(body,head,parts,bundle,fit){
 const {ring,dye}=townFabric,cream=0xfff9ea,ink=0x241d17
 const upper=41,lower=42
 const arms=[]
 for(const s of [-1,1]){
  const end=s<0?'left':'right',id=s<0?211:212
  const shoulder=group(body,38*s,66,0)
  const elbow=group(shoulder,0,-upper,0)
  const wrist=group(elbow,0,-lower,0)
  shoulder.name='Upper arm '+end
  elbow.name='Elbow '+end
  wrist.name='Wrist '+end
  dye(rod(shoulder,cream,7,V(),V(0,-upper),6.55,26),id)
  dye(egg(elbow,cream,0,0,0,6.65,6.65,6.65,22),id)
  dye(rod(elbow,cream,6.55,V(),V(0,-lower),5.75,26),id)
  const edge=([y,r],a)=>V(r*sin(a),y,r*cos(a))
  ring(shoulder,210,cream,[[12,0],[11,5],[8,10],[3,13],[-4,14.6],[-12,15.8],[-24,17]],edge,36)
  ring(shoulder,214,cream,[[-24,17],[-29,17.45],[-30,17],[-30,15.2]],edge,36)
  ring(shoulder,214,0xe5d5b9,[[-30,15.2],[-29,14.6],[-24,14],[-23,5]],edge,36)
  const palm=group(wrist)
  palm.scale.set(-s*1.28,1.28,1.59)
  makeLinkedHand(palm,id,s,'dance',bundle,parts.get('hand_'+end),fit)
  if(s>0){
   const cuff=group(elbow,0,9-lower,0)
   cuff.name='prop_right'
   ring(cuff,217,cream,[[7,0],[7,8],[6,11],[-6,11],[-7,8],[-7,0]],edge,32)
   const watch=group(cuff)
   watch.rotation.z=-.04
   dye(box(watch,ink,0,0,8,27,18,6),218)
   dye(box(watch,cream,0,0,11.2,21.6,12.4,1),218)
   for(const x of [-6,0,6])dye(box(watch,ink,x,0,11.85,1.8,7,.5),218)
   pose.cord=group(watch,12,3,7)
   pose.cord.name='Cord socket'
  }
  arms.push({s,shoulder,elbow,wrist})
 }
 const axis=V(0,-1,0),target=V(),joint=V(),bend=V(),q=new T.Quaternion(),fore=new T.Quaternion(),e=new T.Euler()
 function pose(g,t,u,hop){
  const weight=g.weight,run=g.runBlend
  const listen=g.listen
  const beat=TAU*t*(u.castMotion?.speed??100)/100
  const jump=clamp(hop/40)
  const bounce=u.act==='Rest'?0:sin(beat*.70)*(1-weight)
  for(const {s,shoulder,elbow,wrist} of arms){
   const wave=s<0?g.wave:0,voice=s<0?(g.voice??(u.act==='Talk'?1:0)):0
   const tap=s<0?listen:0
   const open=g.offer||0
   const flutter=wave*sin(2*beat-.52)
   const offer=voice*(.82+.12*sin(2*beat-.45))
   const raise=clamp(wave+offer)
   const swing=s*g.drive*(.49+.26*run)
   let a=.54+.02*bounce+.09*weight+.33*jump
   let b=.07+.028*bounce+.06*weight+.17*jump
   let x=(swing+.16)*weight-.3*jump
   let y=-.12+(swing-.25-.63*run)*weight-.46*jump
   a=mix(a,.89+.025*wave-.12*open,raise)
   b=mix(b,2.19+.065*wave+.155*flutter,raise)
   x=mix(x,-.25,raise)
   y=mix(y,.35,raise)
   // Answer the speaking palm with a small lift of the player.
   const reply=s>0?(g.voice??(u.act==='Talk'?1:0))*(.65+.26*sin(beat*2-1)):0
   a+=.25*reply
   b-=.14*reply
   x+=.07*reply
   y-=.59*reply
   shoulder.position.z=16*raise*(1-open)
   shoulder.quaternion.setFromEuler(e.set(x,0,s*a,'XZY'))
   fore.setFromEuler(e.set(y,0,s*b,'XZY'))
   let hand=mix(.05+.13*jump,2.52+.37*flutter,raise)
   let roll=s*(.15-.27*weight+1.25*run*ease(-swing/.52)-3.42*ease(raise/.83))
   let pitch=mix(.84*y+.08,.12,raise)
   if(tap>0){
    // Aim the palm at the actual moving earcup in body space. Both
    // links rotate about their sockets and retain their bind lengths.
    head.updateMatrix()
    target.set(-81.8,32+1.4*sin(beat*2),9).applyMatrix4(head.matrix).sub(shoulder.position)
    const d=clamp(target.length(),1,upper+lower-.001)
    const along=(upper*upper-lower*lower+d*d)/(2*d)
    target.normalize()
    bend.set(-1,-.65,.75)
    bend.addScaledVector(target,-bend.dot(target)).normalize()
    joint.copy(target).multiplyScalar(along).addScaledVector(bend,Math.sqrt(max(0,upper*upper-along*along)))
    shoulder.quaternion.slerp(q.setFromUnitVectors(axis,bend.copy(joint).normalize()),tap)
    target.multiplyScalar(d).sub(joint)
    // Sweep outside the shoulder on the way up and down.
    const angle=Math.atan2(-target.x,-target.y)
    const tilt=mix(Math.asin(sin(y)*cos(b)),Math.asin(clamp(-target.z/lower,-1,1)),tap)
    const sweep=mix(Math.atan2(sin(b),cos(y)*cos(b)),angle<0?angle+TAU:angle,tap)
    fore.setFromEuler(e.set(tilt,0,-sweep,'ZXY'))
    hand=mix(hand,PI+.14-head.rotation.z,tap)
    roll=mix(roll,-1.04-head.rotation.y,tap)
    pitch=mix(pitch,.15+head.rotation.x,tap)
   }
   elbow.quaternion.copy(shoulder.quaternion).invert().multiply(fore)
   wrist.quaternion.copy(fore).invert().multiply(q.setFromEuler(e.set(pitch,roll,s*hand,'XZY')))
   if(raise>0)shoulder.quaternion.premultiply(q.setFromEuler(e.set(0,(.88-.22*wave-.82*open)*raise,0)))
  }
 }
 pose.joints=arms
 return pose
}

// Keep the cable plugged into both moving sockets. Shape a little slack
// behind the arm without adding a second drawing to either profile.
function makeDeeCord(body,head,socket){
 const {ring}=townFabric
 const steps=48,sides=7
 const cord=ring(body,219,0x241d17,Array.from({length:steps+1},(_,i)=>i),
  (i,a)=>V(cos(a),i,sin(a)),sides)
 cord.name='cord_right';cord.frustumCulled=false
 const pos=cord.geometry.attributes.position
 const top=V(),plug=V(),tangent=V(),axis=V(),across=V(),v=V()
 const points=Array.from({length:steps+1},()=>V())
 return g=>{
  head.updateMatrix()
  top.set(66,27,-6).applyMatrix4(head.matrix)
  socket.getWorldPosition(plug)
  body.worldToLocal(plug)
  // Shorten the loop as the wrist swings away. Let it hang below
  // the player on the upstroke instead of crossing the forearm.
  const slack=clamp((plug.z-6)/55)
  const depth=44-30*slack
  const bow=34-6*slack+2*g.drive
  for(let i=0;i<=steps;i++){
   const f=i/steps,bend=sin(PI*f)
   const p=points[i].lerpVectors(top,plug,f)
   p.x+=bow*bend
   p.y-=bend*(.38*(top.y-plug.y)*(f-.5)+slack*44)
   p.z-=bend*depth
  }
  for(let i=0;i<=steps;i++){
   tangent.subVectors(points[min(steps,i+1)],points[max(0,i-1)]).normalize()
   if(!i)axis.set(0,0,1)
   across.crossVectors(axis,tangent).normalize()
   axis.crossVectors(tangent,across)
   for(let k=0;k<sides;k++){
    const a=k*TAU/sides
    v.copy(points[i]).addScaledVector(axis,1.53*sin(a)).addScaledVector(across,1.53*cos(a))
    pos.setXYZ(i*sides+k,v.x,v.y,v.z)
   }
  }
  pos.needsUpdate=true
 }
}
