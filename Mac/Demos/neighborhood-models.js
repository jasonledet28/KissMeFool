// Kids 09. Model-space landmarks use the sketch's 310 baseline, in the
// same scale as the reference layer in Studio. Only the review builds these.
const kidPatterns={
 lottie: {unit:1.01,face:144,tilt:5,top:181,hem:257,hip:248,lane:20,cloth:0xffc43a,socks:'red'},
 giz:    {unit:1.15,face:111,tilt:-3,top:145,hem:217,hip:222,lane:21,cloth:paper,print:'blueprint'},
 frankie:{unit:1.22,face:98,tilt:6,top:133,hem:212,hip:214,lane:26,cloth:0xe56540,print:'love-notes'},
 nell:   {unit:1.14,face:116,tilt:-7,top:154,hem:252,hip:235,lane:21,cloth:0xb29acf,boots:true},
 cass:   {unit:1.08,face:107,tilt:4,top:143,hem:208,hip:212,lane:20,cloth:paper,print:'daybreak',socks:'green'}
}
// "Close one eye. Now the other!" Use clip phase throughout, including
// the recovery, so the reference and the 3D study can be scrubbed together.
function lottieBeat(act,phase,gait){
 const {run,drive,sway,rise}=gait,move=run||act==='Walk'
 const beat=TAU*phase
 const hold=(a,b,c,d)=>ease((phase-a)/(b-a))*(1-ease((phase-c)/(d-c)))
 const idle=act==='Idle',speaking=act==='Talk',jump=act==='Hop'
 const red=idle?hold(.06,.20,.31,.40):0
 const blue=idle?hold(.36,.46,.57,.66):0
 const test=red-blue
 const pop=idle?hold(.59,.71,.81,.98):0
 const wave=act==='Wave'?hold(.045,.28,.72,.985):0
 const hello=wave*sin(beat*3-.35)
 const tell=speaking?hold(.01,.17,.78,.99):0
 const count=tell*sin(beat*2-.45)
 const lift=jump?max(0,1-((phase-.5)/.266)**2):0
 const dip=jump?hold(.01,.16,.19,.28)+.74*hold(.69,.785,.82,.995):0
 const settle=idle?hold(.56,.63,.65,.71):0
 const quiet=idle?sin(beat):0
 const blink=act==='Rest'||idle?0:jump?dip:move?0:hold(.77,.82,.835,.9)
 const mouth=pop*.82+wave*.45+lift*.88+tell*(.13+.8*(.5+.5*cos(beat*3-.6)))
 const bob=(run?4.1:3.6)*rise+quiet*1.4+pop*4-3*settle+wave*2.8+count*2.4-8*dip
 return {
  lift:lift*34,bob,
  offset:2.8*sway-3.2*test+3.4*wave+count*2,
  roll:gait.roll+.035*test-.045*wave+.023*count,
  pitch:gait.lean+.09*dip+.046*settle,
  head:[-.45*gait.lean+.04*quiet-.082*pop+.056*count-.08*lift,
   .165*test+.104*wave-.105*count+.034*sway,
   .084+.155*test-.052*pop+.058*sway+.092*wave+.032*hello+.044*count-.035*lift],
  mouth,red:max(blink,blue),blue:max(blink,red),
  glasses:.019*rise+.025*dip-.018*lift+.022*settle-.013*pop+.013*count,
  puffs:[sway+.48*test+.51*hello+.26*count,rise+pop+1.3*lift-dip],
  arm(s){
   const raise=s<0?wave:0,offer=s>0?tell:0
   const hand=s<0?hello:0
   const flip=pop+.92*lift
   const stretch=run?.91:.61
   // Fan the hands apart in the lift. Lead the wave with the elbow,
   // then rotate the palm back so the fingers still read in profile.
   return {
    hand,raise,offer,flip,
    upper:[-s*stretch*drive-.19*raise-.36*offer-.25*flip+.22*dip,
      -s*(.856*raise+.49*offer+.37*flip),
      s*(.43+.075*abs(drive)+.08*dip+.705*raise+.44*offer+.50*flip+.05*test*s)],
    lower:[-.10-(run?.75:0)-.27*raise-.52*offer-.21*flip-.15*dip,0,
     s*(-.39+1.22*raise+.142*hand+.39*offer+.18*count+.50*flip)],
    wrist:[.06*drive,s*(.24+(run?.45:0)-.70*raise-.24*offer-.46*flip),
     s*(.035+.25*hand+.13*offer+.17*flip)]
   }
  },
  foot(s){
   const step=castStep(gait,s,run?16:11)
   return {step,pitch:step.pitch*.81-.25*lift-.085*pop,
    turn:s*((move?.16:.48)+.06*s*test+.16*lift),
    x:s*(21+5.5*lift),fold:step.fold*(run?13:9)+lift*9+dip*10+settle*4}
  }
 }
}

function makeNeighborhoodKid(id){
 const {dye,ring,print,seam}=townFabric
 const pattern=kidPatterns[id]
 const {unit,face,tilt,top,hem,hip,lane,cloth}=pattern
 const L=id==='lottie',G=id==='giz',F=id==='frankie',N=id==='nell',C=id==='cass'
 const denim=0x527fa1,trim=0x93b5cd,scarlet=0xdf543c,pine=0x215e4e,cream=0xfff9ea
 const root=group(world),figure=group(root),body=group(figure,0,310-hip),head=group(body,0,hip-face,1)
 root.name='Kids 09 · '+id
 figure.scale.setScalar(unit)
 body.name='Torso';head.name='Head'
 if(L)head.scale.setScalar(1.04)
 const express=makeKidFace(head,id),hair=makeKidHair(head,id)
 const dot=(p,tag,c,...a)=>dye(egg(p,c,...a),tag)
 const slab=(p,tag,c,...a)=>dye(box(p,c,...a),tag)
 const tube=(p,tag,c,r,a,b,r2=r)=>dye(rod(p,c,r,a,b,r2,24),tag)
 const stroke=(p,tag,c,r,...points)=>dye(path(p,c,r,points.map(v=>V(...v)),14),tag)
 const sign=(p,tag,c,points,z,depth=.4)=>{
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  return dye(add(p,new T.Mesh(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),mat(c)),0,0,z),tag)
 }
 // Garments are closed volumes with a fine hem. Prints wrap around the
 // actual chest and continue to belong to the front during a turn.
 const tag=209,topY=hip-top,bottom=hip-hem,w=L?40:N?37:34,d=N?29:25
 const profile=([y,a,b],t)=>V(a*sin(t),y+1.7*sin(t)**2,b*cos(t))
 const garment=ring(body,tag,cloth,[[bottom,0,0],[bottom,w,d],[bottom+7,w,d],
  [topY-26,31,22],[topY-12,32,21],[topY-4,28,18],[topY,20,14],[topY,0,0]],profile)
 garment.name=L?'Dress':N?'Cloud pullover':'Shirt'
 seam(body,tag,ink,.78,t=>profile([bottom+6,w+.18,d+.28],t))
 tube(body,156,cream,9,V(0,topY-5),V(0,topY+19))
 if(!L&&!N)stroke(body,tag,ink,1.15,[-13,topY-1,11],[-6,topY-7,17],[3,topY-8,18],[14,topY-1,12])
 function panel(y,width,height,paint,name){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=384
  const c=canvas.getContext('2d')
  c.translate(192,192);c.scale(384/width,384/height)
  c.lineJoin=c.lineCap='round'
  paint(c)
  print(body,tag,name,canvas,(u,v)=>{
   const h=y+v*height,x=u*width
   const f=clamp((h-bottom-7)/(topY-26-bottom-7))
   return V(x,h,(mix(d,22,f)+.56)*Math.sqrt(max(0,1-(x/mix(w,31,f))**2)))
  })
 }
 if(F)panel(topY-43,58,54,c=>{
  c.rotate(-.035);c.translate(0,-43);c.strokeStyle='#fff9ea'
  for(const [curve,size] of frankieLetters){c.lineWidth=size;c.stroke(new Path2D(curve))}
 },'Nicer Than U!')
 if(C)panel(topY-37,54,49,c=>{
  c.fillStyle='#f59c54';c.beginPath();c.arc(0,0,21,0,TAU);c.fill()
  c.fillStyle='#357e73';c.fill(new Path2D('M-23 9L-7 -8L1 0L8 -6L23 9Z'))
  c.strokeStyle='#fff9ea';c.lineWidth=2;c.stroke(new Path2D('M-19 12L12 12M-10 16L12 16'))
 },'Mountain sunset')
 if(N)panel(hip-197,49,35,c=>{
  c.lineWidth=2;c.fillStyle='#fff9ea';c.strokeStyle='#271e19'
  const cloud=new Path2D('M-13 11Q-22 0 -12 -3Q-9 -17 5 -6Q19 -10 17 3Q26 11 13 14H-8Z')
  c.fill(cloud);c.stroke(cloud);c.fillStyle='#271e19'
  for(const x of [-4,2]){c.beginPath();c.ellipse(x,4,1.3,2.3,0,0,TAU);c.fill()}
 },'Cloud')
 if(L){
  const belt=group(body,0,hip-220);belt.name='Waist pack'
  ring(belt,174,scarlet,[[-4,38,27],[4,38,27]],profile)
  slab(belt,173,ink,0,0,27,10,8,3)
  slab(belt,173,cream,1,0,28.7,1.6,4,1)
  dot(belt,174,scarlet,-11,-5,-25,23,12,9)
  stroke(belt,174,ink,.9,[-32,-1,-28],[-12,0,-34],[9,-2,-29])
  dot(belt,173,gold,-26,-5,-32,1.7,3,1.5)
  stroke(body,tag,ink,1,[-15,hip-231,24],[0,hip-232,25.5],[15,hip-231,24])
  stroke(body,tag,ink,1,[-15,hip-231,24],[-13,hip-244,25],[0,hip-247,26],[13,hip-244,25],[15,hip-231,24])
 }
 if(!L&&!N){
  const shorts=G?denim:0x2b2420
  ring(body,171,shorts,[[-9,0,0],[-9,30,20],[14,30,21],[15,0,0]],profile)
  for(const s of [-1,1]){
   const leg=group(body,16*s,0,0)
   ring(leg,171,shorts,[[-15,0,0],[-15,16,19],[7,16,20],[9,0,0]],profile)
  }
  if(G){
   const fork=group(body,-20,0,19)
   fork.name='Pocket slingshot';fork.rotation.z=.17
   stroke(fork,175,0xb87847,2.7,[-9,19,0],[-6,11,0],[0,6,0],[6,11,0],[9,19,0])
   tube(fork,175,0xb87847,2.9,V(0,7),V(0,-4))
   stroke(fork,175,scarlet,1.3,[-9,18,0],[0,15,0],[9,18,0])
   slab(body,173,denim,-19,-8,20.6,18,15,2)
   slab(body,173,0xc38553,0,2,22,7,6,2)
  }
 }
 const arms=[],legs=[]
 const printMap=pattern.print?townFabricMap(pattern.print,false):null
 function boot(s){
  const shoe=group(figure),tag=s<0?187:188
  const yellow=0xffb626
  const rim=([y,r,q,z],a)=>V(r*sin(a),y,z+q*cos(a))
  ring(shoe,tag,0xc97132,[[0,0,0,7],[0,15,26,7],[6,15,26,7],[6,0,0,7]],rim)
  ring(shoe,tag,yellow,[[6,15,26,7],[11,15,26,7],[16,14,23,4],[19,13,16,-1],[39,15,16,-1],[40,0,0,-1]],rim)
  ring(shoe,tag,ink,[[5.5,15.2,26.3,7],[7.1,15.2,26.3,7]],rim)
  tube(shoe,173,yellow,16,V(0,33,-1),V(0,40,-1))
  for(const z of [-12,-5,2,9,16,23]){
   const r=15*Math.sqrt(1-((z-7)/26)**2)
   for(const v of [-1,1])slab(shoe,tag,ink,r*v,2.8,z,.95,4.7,.9)
  }
  stroke(shoe,tag,cream,.82,[4,16,24],[5,18,15],[5,28,13])
  return shoe
 }
 for(const s of [-1,1]){
  const left=s<0,tag=left?165:166,jeans=G?denim:cream,r=G?12:5.4
  const shoe=N?boot(s):add(figure,makeCastSneaker(s,!L,true))
  shoe.userData.treadSide=s
  shoe.name=(N?'Rain boot':pattern.print||'Cinema high-top')+(left?' L':' R')
  if(!N){
   const k=L?.70:C?.77:.765
   shoe.scale.set(k,L?.67:C?.72:.775,k)
   if(L){
    // Trace the actual rolled sole and toe cap of the shared kid sneaker.
    // The stock seam is inset into this unusually small canvas shoe.
    const shoeTag=left?187:188
    const [,soleInk,toeInk]=shoe.children
    shoe.remove(soleInk,toeInk)
    soleInk.geometry.dispose();toeInk.geometry.dispose()
    seam(shoe,shoeTag,ink,1.04,a=>V(19.69*sin(a),7.85,13.2+27.82*cos(a)))
    const toe=[],surface=shoe.children[0].geometry.attributes.position
    // Project the piping onto the actual toe dome, from sole to sole.
    // Cross-sections sit in rings of 48 vertices, starting at the toe.
    for(let i=-22;i<=22;i++){
     const q=i/22,x=16.1*q,y=8.1+14*(1-q*q)
     let row=1
     while(surface.getY(row*48)<y)row++
     const start=(row-1)*48,end=row*48
     const t=(y-surface.getY(start))/(surface.getY(end)-surface.getY(start))
     const front=mix(surface.getZ(start),surface.getZ(end),t)
     const back=mix(surface.getZ(start+24),surface.getZ(end+24),t)
     const width=mix(surface.getX(start+12),surface.getX(end+12),t)
     toe.push(V(x,y,(front+back+(front-back)*Math.sqrt(1-(x/width)**2))/2+.24))
    }
    dye(path(shoe,ink,.94,toe,48),shoeTag)
   }else shoe.userData.turnBow(-s*.44)
   // Echo the lenses on the canvas only. Keep the original saturated badges.
   const look=L?{upper:0xffc9bd,other:0xbce1ed,smile:left?scarlet:0x278dae,roundCap:true}
               :{print:pattern.print,smile:C?pine:gold}
   dressHighTop(shoe,look,printMap,s,shoe.userData.badge)
  }
  const thigh=tube(figure,tag,jeans,r,V(),V(0,1)),shin=tube(figure,tag,jeans,r,V(),V(0,1))
  const knee=dot(figure,tag,jeans,0,0,0,r)
  if(G){
   tube(shin,173,trim,13.5,V(0,-.49),V(0,-.14))
  }
  if(L){
   // Keep two wide red stripes visible over the tied collar. The cuff
   // and the stripes belong to the shin, even on the tucked leg.
   const sock=(c,from,to,width)=>tube(shin,tag,c,width,V(0,from),V(0,to))
   sock(cream,-.48,.55,7.7).name='Knee sock'
   sock(scarlet,.20,.296,7.94)
   sock(scarlet,.38,.476,7.94)
   sock(ink,.53,.59,8.08)
  }else if(pattern.socks){
   const band=pine
   dressShin(shin,r,tag,{cloth:cream,top:left?.42:-.07,bands:[band,band]})
  }
  if((F&&left)||(C&&!left)){
   const patch=group(knee);patch.rotation.z=.17
   // The knee sphere is scaled, so keep the plaster in local radius units.
   slab(patch,173,0xefb576,0,0,.94,2.53,1.29,.32)
   slab(patch,173,0xffdeab,0,0,1.13,.99,1.02,.08)
  }else if(F){
   for(const [x,y] of [[-2,2],[2,-2],[0,-4]])dot(knee,tag,0x9b5737,x/r,y/r,.96,.34,.28,.16)
  }
  legs.push({side:s,shoe,thigh,shin,knee})
  const aTag=left?181:182
  const grip=N&&!left,shirt=N?cloth:cream,armRadius=N?9:5.45
  const shoulder=group(body,s*(N?31:L?32:27),topY-(L?14:12),L?10:N?6:3)
  const upper=L?30:F?38:N?38:40,lower=L?25:N?37:F?31:32
  const elbow=group(shoulder,0,-upper),wrist=group(elbow,0,-lower)
  tube(shoulder,aTag,shirt,armRadius,V(),V(0,-upper))
  dot(elbow,aTag,shirt,0,0,0,armRadius)
  tube(elbow,aTag,shirt,armRadius,V(),V(0,-lower))
  if(N){
   dot(shoulder,tag,cloth,0,0,0,11)
   tube(elbow,173,cloth,10,V(0,-lower+8),V(0,-lower))
  }else{
   dot(shoulder,tag,cloth,0,1,0,10,11,11)
   const sleeve=tube(shoulder,tag,cloth,10,V(0,1),V(0,-19),12)
   sleeve.name='Sleeve'
   tube(shoulder,173,G?cream:cloth,12.2,V(0,-18),V(0,-22))
   tube(shoulder,173,0xe4d4be,10,V(0,-22),V(0,-22.6))
   if(F)tube(shoulder,tag,cream,11.95,V(0,-13),V(0,-16))
  }
  if(G&&!left){
   const gum=group(shoulder,0,-10,11)
   gum.name='Sleeve gum'
   slab(gum,173,0xbd4075,0,0,0,15,13,3)
   slab(gum,173,0xfba9c6,0,1,1.7,13,6,.65)
   for(let j=-1;j<=1;j++)dot(gum,173,cream,j*3.5,1,2.4,1.23,1.4,.36)
  }
  if((G&&left)||(F&&!left)){
   const stamps=group(elbow,0,G?-5:-8,5.55)
   const star=new Array(10).fill(0).map((_,i)=>{
    const a=i*PI/5,r=i%2?2:4.7;return [r*sin(a),r*cos(a)]
   })
   sign(stamps,aTag,gold,star,0)
   if(F){
    dot(stamps,aTag,scarlet,-2,13,0,2.3,2.6,.5)
    dot(stamps,aTag,scarlet,2,13,0,2.3,2.6,.5)
    sign(stamps,aTag,scarlet,[[-4,12],[0,8],[4,12]],0)
    sign(stamps,aTag,0x388f8a,[[-1,-9],[3,-9],[0,-13],[4,-13],[-2,-19],[-1,-15],[-4,-15]],0)
   }
  }
  const palm=group(wrist)
  if(L)palm.scale.set(-s*1.01,1.01,1.26)
  else palm.scale.set(-s*.92,.91,1.14)
  if(grip)syncPeople3.gripHand(palm,aTag)
  else syncPeople3.openHand(palm,aTag)
  palm.name=(grip?'Grip':'Open')+' hand_'+(left?'left':'right')
  arms.push({side:s,shoulder,elbow,wrist,grip})
 }
 const tow=N?makeNellToy(figure):null
 const hand=V(),ankle=V(),thighTop=V(),joint=V()
 function pose(u,t){
  const act=u.act,still=act==='Rest',run=act==='Run',moving=run||act==='Walk'
  if(still)t=0
  const phase=still?0:u.phase??0,beat=TAU*phase
  const breath=still?0:sin(t*2.1)
  // Put the two airborne splits on actual exposures at 12 fps.
  const gait=castGait(L&&run?phase+1/12:phase,run,+moving,(run?151:98)*(L?(run?.72:.62):N?.84:1),u.castMotion)
  const {drive,sway,rise}=gait
  const beatL=L?lottieBeat(act,phase,gait):null
  const wave=act==='Wave'?sin(phase*PI)**2:0
  const talk=act==='Talk'?sin(phase*PI)**2:0
  const hop=act==='Hop'?max(0,sin((phase-.14)*PI/.72)):0
  const bob=rise*(run?5:2.8)+breath*1.25+hop*29
  const lift=hop*39
  if(beatL){
   const b=beatL
   body.position.set(b.offset,310-hip+b.bob+b.lift,0)
   body.rotation.set(b.pitch,0,b.roll)
   head.rotation.set(...b.head)
   express(b.mouth,b.red,0,b.blue)
   express.glasses.rotation.x=b.glasses
   hair(...b.puffs)
  }else{
   body.position.set(1.9*sway,310-hip+bob,0)
   body.rotation.set(gait.lean,0,gait.roll+.008*breath-.04*wave)
   head.rotation.set(-gait.lean*.51+.04*talk*sin(beat*3),.12*wave+.12*talk,
    tilt*PI/180+.023*breath+.024*sway+.085*wave)
   express(talk*(.53+.47*cos(beat*4)),still?0:max(0,1-abs(phase-.74)*27),t*TAU*(moving?1:.25))
   hair(sway,rise,t)
  }
  for(const {side:s,shoulder,elbow,wrist,grip} of arms){
   if(beatL){
    const a=beatL.arm(s)
    shoulder.rotation.set(...a.upper,'YXZ')
    elbow.rotation.set(...a.lower)
    wrist.rotation.set(...a.wrist)
    // Roll an open palm off the wrist, without changing the joint or
    // drawing. Follow the elbow on the way up, then fan the fingers out.
    const show=max(a.raise,a.flip,a.offer)
    if(show>0){
     const yaw=s*(a.raise*.62-.51*a.offer-.53*a.flip)
     const angle=s*(2.56*a.raise+.32*a.hand+1.02*a.offer+1.25*a.flip)
     const target=new T.Quaternion().setFromEuler(new T.Euler(.05,yaw,angle,'YXZ'))
     const relative=shoulder.quaternion.clone().multiply(elbow.quaternion).invert().multiply(target)
     wrist.quaternion.slerp(relative,show)
    }
    continue
   }
   const hipHand=F&&s<0&&!moving
   const greet=s===(N?-1:1)
   const raise=greet?wave:0,offer=greet?talk:0
   const swing=(grip?.14:run?.87:.54)*drive
   // Lift in front of the shoulder. Keep the greeting clear of the
   // cheek in profile, with the elbow leading and the wrist following.
   const reach=(G?1.06:.88)*raise+.65*offer
   shoulder.rotation.set(-s*swing-.32*offer-.24*raise,-s*reach,
    s*((hipHand?.71:.36)+raise*.91+offer*.38+.11*hop),'YXZ')
   elbow.rotation.set(hipHand?-.26:-(run?.85:.08)-.73*offer-.29*raise,0,
    s*((hipHand?-1.44:-.32)+raise*((G?1.19:1.41)+.18*sin(beat*4))+.34*offer))
   wrist.rotation.set(0,s*(.48+(run?.40:0)-.32*offer-.85*raise),s*(raise*.29*sin(beat*4)+.14*offer))
   if(grip){
    wrist.updateWorldMatrix(true,false)
    figure.worldToLocal(wrist.localToWorld(hand.set(0,-5,0)))
    tow(hand,+moving,t)
   }
  }
  body.updateMatrix()
  for(const {side:s,shoe,thigh,shin,knee} of legs){
   const foot=beatL?.foot(s)
   const step=foot?.step??castStep(gait,s,run?24:14)
   const pitch=step.pitch*(N?.58:.86)
   shoe.rotation.set(foot?.pitch??pitch,foot?.turn??s*(moving?.12:N?.41:.50),0,'XYZ')
   shoe.position.set(foot?.x??s*lane,(beatL?.lift??lift)+step.lift,step.z)
   // Seat the lowest point of this shoe, including the broad rain boot.
   const pos=shoe.children[0].geometry.attributes.position
   let low=Infinity
   for(let j=0;j<pos.count;j++){
    if(pos.getY(j)>13)continue
    ankle.fromBufferAttribute(pos,j).multiply(shoe.scale).applyQuaternion(shoe.quaternion)
    low=min(low,ankle.y)
   }
   shoe.position.y-=low
   ankle.set(0,N?27:G?31:L?20:21,0).applyQuaternion(shoe.quaternion).add(shoe.position)
   thighTop.set(s*(G?16:lane*.82),4,0).applyMatrix4(body.matrix)
   joint.lerpVectors(ankle,thighTop,.5)
   joint.z+=1.5+(foot?.fold??(step.fold*(run?16:10)+hop*12))
   knee.position.copy(joint)
   between(thigh,joint,thighTop);between(shin,ankle,joint)
  }
 }
 return {root,pose}
}
