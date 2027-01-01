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
 const bea=id==='mail',kit=id==='kid'
 const linked=bea||kit||['pizza','surveyor','buyer'].includes(id)
 const ollie=id==='skater',nico=id==='nico',ace=id==='ace',jo=id==='hoops',pip=id==='pip'
 const court=nico||ace||jo||pip
 const full=['pizza','kid','spritz','surveyor','curator','mail'].includes(id)
 const greeting=['r9','r15'].includes(id)
 const bare=id==='r28'||id==='r32'
 const regular=['curly','r0','r1','r3','r6','r7','r8','r9','r10','r11','r12','r13','r14','r15','r16','r19','r22','r24','r26'].includes(id)
 if(!(court||ollie||full||bare||regular))return null
 const generic=!court&&!ollie,tee=full||regular||ollie
 // Keep bespoke limbs and attachments in the saved fitter. In particular
 // do not substitute an open palm on a prop, wristband or animal puppet.
 if(generic){
  const saved=bundle.original?.front
  if(!saved)return null
  for(const [name,p] of parts){
   if(id==='surveyor'&&name==='glasses')continue
   if(linked&&id!=='buyer'&&/^ear_(left|right)$/.test(name))continue
   if(linked&&/^shoe_(left|right)$/.test(name))continue
   if(linked&&/^hand_(left|right)$/.test(name)&&p.l.parent===saved.find(l=>l.id===name)?.parent)continue
   if((bea||kit)&&!/^(arm|forearm|hand|shoulder)_/.test(name)&&!/^(arm|forearm|hand|shoulder)_/.test(p.l.parent))continue
   if(bundle.custom[p.l.k])return null
   if(/^(arm|forearm|hand|shoulder)_/.test(name)){
    const base=saved.find(l=>l.id===name)
    if(kit&&base&&['scaleX','scaleY','w','h'].some(k=>p.l[k]!==base[k]))return null
    if(!base||['k','x','y','r','flip','scale','parent','px','py'].some(k=>p.l[k]!==base[k]))return null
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
  if(id==='r32'){
   // The drawing hides the top of the arm beneath the square jaw.
   // Start the moving elbow chain at the actual edge of the tee.
   a.y-=22;b.y-=14;c.y-=9
  }
  b.z=ace?(s<0?35:48):onHip?6:0
  c.z=ace?b.z+4:onHip?(ollie?31:bent?34:21):nico?18:freeWristZ
  if(kit&&onHip){
   // The bent drawing exaggerates the elbow. Fit the bend in depth
   // using the relaxed arm's two lengths, then keep them for every pose.
   const [top,mid,tip]=arms.find(other=>other.side>0).pieces
   const upper=top.origin.distanceTo(mid.origin)
   const lower=hypot(mid.origin.distanceTo(tip.origin),freeWristZ)
   b.x=mix(a.x,b.x,.70)
   b.z=14
   c.z=22.5
   b.y=a.y-Math.sqrt(max(0,upper**2-(b.x-a.x)**2-b.z**2))
   c.y=b.y-Math.sqrt(max(0,lower**2-(c.x-b.x)**2-(c.z-b.z)**2))
  }
  if(id==='pizza'&&onHip){c.x-=4;c.z=22}
  if(id==='spritz'&&onHip){
   c.x-=3;c.z=21
  }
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
  const r=ollie||full?7.1:small?4.7:jo?5.42:5.03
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
  if(tee){
   const cuff=upper*(ollie||full?.68:.79),radius=ollie||full?16:small?9.3:11.25
   const seam=cuff-(full||ollie?6:4.7),cap=radius*.81
   const trim=id==='r13'?0xd3583e:id==='r19'?0x54895f:fabric
   paint(egg(shoulder,fabric,0,-5,0,cap,cap*1.26,cap,22),209)
   if(kit){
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
  const size=kit?1.29:greeting?scale*1.13:scale
  wrist.scale.set(-s*size,size,(kit?1.51:greeting?.99:id==='pizza'?1:1.56)*scale)
  if(linked)makeLinkedHand(wrist,tag,s,id,bundle,pieces[2],fit)
  else syncPeople3.openHand(wrist,tag)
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
 return function poseTownArms(g,t,u,hop){
  const beat=TAU*t*(u.castMotion?.speed??100)/100
  const weight=g.weight,run=g.runBlend,jump=clamp(hop/46)
  const chat=(g.voice??(u.act==='Talk'?1:0))*(.76+.14*sin(beat*2))
  const breathe=u.act==='Rest'?0:sin(.44*beat)*(1-weight)
  for(const arm of arms){
   const {side:s,shoulder,elbow,wrist,onHip,top,bottom,spread}=arm
   const wave=(kit?s>0:s<0)?g.wave:0,speak=(bea?s<0:ollie||full?s>0:s<0)?chat:0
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
   if(linked&&!kit&&s<0)shoulder.position.z=wave*(id==='pizza'?23:20)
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
   if(kit){
    const phase=g.phaseCheck??0,diagonal=g.offer??0
    shoulder.position.y=arm.shoulderY
    shoulder.position.z=0
    if(s<0)roll+=.36-.12*weight
    if(s<0&&(u.act==='Idle'||u.act==='Talk')){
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
    if(s>0){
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
    }
   }
   aim(shoulder,null,s*a,x)
   const fore=aim(elbow,shoulder.quaternion,s*b,y)
   wrist.quaternion.copy(fore).invert()
   direction.setFromEuler(euler.set(greeting?mix(y+.12,.45,wave):wristPitch,roll,s*hand,ace?'ZXY':'XZY'))
   wrist.quaternion.multiply(direction)
   if(bea&&speak)shoulder.quaternion.premultiply(direction.setFromEuler(euler.set(0,(.83-.87*(g.offer||0))*speak,0)))
   if(kit&&s>0)shoulder.quaternion.premultiply(direction.setFromEuler(euler.set(0,-(.89-.235*ease(wave)-.62*(g.offer||0))*wave-(.82-.90*(g.offer||0))*speak,0)))
   if(linked&&!kit&&wave){
    // Turn the whole gesture forward without lengthening either link.
    shoulder.quaternion.premultiply(direction.setFromEuler(euler.set(0,(id==='pizza'?.98:bea?.76-.58*(g.offer||0):1.01)*wave,0)))
   }
  }
 }
}
