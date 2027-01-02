// Placed residents only advance their walking phase. Start each gesture
// on entry. The editor and street walkers already own an action clock.
function townActionClock(listening=false,painter=false,business=false){
 const clocks=new WeakMap()
 return (g,u,t,placed)=>{
  let c=clocks.get(u)
  if(!c||t<c.t||t-c.t>.35){
   c={phase:0,t,wave:0}
   clocks.set(u,c)
  }
  // A placed speaker eases into and out of the conversational turn.
  const target=u.act==='Talk'?1:0
  const dt=t-c.t
  c.voice=(c.voice??target)+(target-(c.voice??target))*min(1,dt*10)
  g.voice=placed?c.voice:target
  if(c.act!==u.act){c.phase=0;c.t=t;c.act=u.act}
  const duration=u.act==='Wave'?2:(listening||painter||business)&&u.act==='Idle'?3:1
  c.phase=(c.phase+(t-c.t)*(u.castMotion?.speed??100)/(100*duration))%1
  c.t=t
  const f=placed?c.phase:(u.phase??0)
  // Keep the last reach on exit. Otherwise an already lowered arm
  // pops back up for one frame at the start of Idle.
  if(u.act==='Wave')c.wave=painter
   ?ease((f-.025)/.32)*ease((.975-f)/.32)
   :ease((f-.07)/.22)*ease((.94-f)/.21)
  g.wave*=c.wave
  if(listening){
   // If a passerby interrupts the touch, finish lowering the arm.
   // Each actor has its own clock even when a model slot is reused.
   if(u.act==='Idle'){
    c.touch=ease((f-.19)/.20)*ease((.80-f)/.20)
    c.touched=t
   }
   g.listen=c.touch?c.touch*ease(1-(t-c.touched)/.25):0
  }
  if(painter&&placed){
   // Hold the elbow up if conversation interrupts a high wave.
   // Ease back to rest independently of the two-frame speech cue.
   const step=dt/.54
   const keepRaised=u.act==='Wave'&&f<.35&&c.lift>g.wave
   const goal=target||keepRaised?1:g.wave
   const lift=c.lift??goal
   c.lift=lift+clamp(goal-lift,-step,step)
   g.present=ease(c.lift)
  }
  if(painter){
   // Preserve the last brush angle while the wrist comes down when
   // the player interrupts Idle with a question or greeting.
   if(u.act==='Idle'){
    c.brush=ease((f-.22)/.16)*ease((.77-f)/.18)
    c.stroke=f;c.painted=t
   }
   // A question during the stroke starts at the current hand height.
   const release=target?.95:.27
   g.trace=c.brush?c.brush*ease(1-(t-c.painted)/release):0
   g.phaseCheck=g.trace?c.stroke:f
  }
  return f
 }
}
// The full head turns on the neck, including the far eye, hat and hair.
// The opening varies with the depth of the face. Leave neutral front
// and rear views alone. Never turn the feet off the direction of travel.
const streetLooks={
 r27:.76,gus:.68,skater:.52,hoops:.49,pip:.49,nico:.49,ace:.49,
 curator:.68,king:.34,curly:.55,r2:.67,r9:.51,r15:.51,r0:.59,r3:.58,r7:.54,r21:.39,
 r23:.68,r24:.52,r25:.61,r26:.52,r28:.63,r29:.61,r30:.46,r32:.44,r31:.76,
 r1:.55,r4:.55,r6:.68,r8:.75,r20:.61,r22:.62,r10:.43,r11:.54,r12:.45,r13:.64,
 r14:.73,r16:.54,r17:.64,r18:.49,r19:.65
}
function streetLook(id,root,body,head,g){
 // The street faces -Z and Studio faces +Z. A frozen pose must
 // stay fixed as the player orbits, including the far eye and hand.
 const angle=(typeof review==='undefined'?PI:0)-root.rotation.y
 const side=sin(angle),turn=side**3*ease((cos(angle)+.71)/.71)
 // At the side, keep the glance within the readable arc. Leave room
 // for the head to lead a change of direction or a conversation.
 if(head!==body){
  const offset=head.rotation.y+body.rotation.y
  head.rotation.y+=streetLooks[id]*turn-.71*offset*abs(turn)
 }else body.rotation.y+=streetLooks[id]*turn
 g.presentSide=side*side
}

// Three seconds at the saved Idle speed. A gesture leads with the eyes
// and settles through the shoulders. Its tail can overlap the beginning
// of a new action but never survives a seek, a new owner or Stand.
function residentBusiness(id,root,body,head){
 if(!streetLooks[id])return null
 const screen=id==='r21',history=new WeakMap()
 return (u,g,t,f)=>{
  let c=history.get(u)
  if(u.act==='Idle'){
   c={t,f};history.set(u,c)
  }else if(c&&(t<c.t||t-c.t>=.25||u.act==='Rest')){
   history.delete(u);c=null
  }
  const release=c?ease(1-(t-c.t)/.25):0
  const at=c?c.f:0
  // Each beat has an approach, a short hold and a separate return.
  const beat=(start,peak,hold,end)=>release*ease((at-start)/(peak-start))*ease((end-at)/(end-hold))
  const a=beat(.09,.29,.42,.62),b=beat(.43,.60,.68,.92)
  const nod=beat(.55,.63,.66,.79),lift=beat(.23,.38,.53,.74)
  const scan=beat(.15,.25,.41,.53)-beat(.47,.57,.73,.87)
  let yaw=0,pitch=0,tip=0,lean=0,rise=0,offer=0
  switch(id){
   case 'curator': // Step back from a canvas, then agree with the framing.
    tip=.19*a;pitch=-.10*a+.135*nod;lean=-.04*a;offer=.27*b;break
   case 'king': // The whiskers lead a double sniff under the crown.
    pitch=-.105*(beat(.18,.26,.28,.39)+beat(.39,.47,.49,.60))+.05*b
    yaw=-.18*b;rise=1.7*lift;break
   case 'curly': tip=.185*a-.085*b;pitch=-.15*lift;break
   case 'r2': yaw=.36*b;tip=-.14*b;lean=.078*a;pitch=.17*b;break
   case 'r9': rise=-6.5*lift;pitch=.125*lift-.10*b;tip=.13*b;offer=.42*lift;break
   case 'r15': yaw=-.21*a;tip=.14*lift;lean=.036*b;offer=.39*b;break
   case 'r0': yaw=.32*scan;pitch=-.13*b;rise=2.6*b;break
   case 'r3': pitch=-.16*lift;tip=.11*b;rise=3.2*lift;offer=.5*lift;break
   case 'r7': // Two discrete stops, with an extra tick for the last word.
    yaw=.31*(beat(.14,.22,.41,.5)-beat(.43,.51,.7,.78));pitch=.14*nod;break
   case 'r21': lean=-.064*a+.04*b;rise=1.8*b;break
   case 'r23': yaw=.31*scan;pitch=-.17*lift;tip=-.11*a;break
   case 'r24': yaw=.36*scan;tip=.11*b;break
   case 'r25': rise=3.7*a-2.2*b;pitch=-.14*a+.14*b;lean=.025*b;break
   case 'r26': pitch=.21*a;tip=-.16*a; yaw=.29*b;offer=.27*b;break
   case 'r28': rise=-2.8*a;pitch=.12*a-.08*b;offer=.57*b;break
   case 'r29': pitch=-.24*a;tip=-.135*b;yaw=.29*b;break
   case 'r30': yaw=-.29*a;tip=.12*lift;pitch=-.11*b;break
   case 'r32': pitch=.21*lift; yaw=.18*scan;rise=-2.8*lift;break
   case 'r31': tip=.225*scan+.125*g.wave;lean=.036*scan;break
   case 'r1': yaw=-.34*a;tip=-.13*b;lean=-.05*lift;offer=.26*b;break
   case 'r4': yaw=.33*a;pitch=.19*a-.09*b;tip=-.08*a;break
   case 'r6': pitch=-.14*lift;tip=.18*scan;rise=1.9*b;break
   case 'r8': pitch=.16*a-.115*b;rise=-3*a;offer=.46*b;break
   case 'r20': yaw=.28*a;tip=-.155*b;lean=.058*lift;break
   case 'r22': yaw=.38*scan;pitch=.11*nod;lean=-.032*a;break
   case 'r10': yaw=.29*scan;tip=-.16*nod;break
   case 'r11': tip=.22*lift;lean=.065*lift;pitch=-.09*b;offer=.32*a;break
   case 'r12': yaw=-.36*a+.17*b;pitch=.15*nod;break
   case 'r13': pitch=.235*a-.13*b;yaw=.18*scan;rise=2*b;break
   case 'r14': rise=3.4*a;pitch=-.12*lift;tip=.127*b;offer=.4*b;break
   case 'r16': pitch=.18*a;yaw=-.26*a;offer=.68*lift;break
   case 'r17': yaw=.3*scan;pitch=.14*nod;tip=.09*a;break
   case 'r18': pitch=.175*a;tip=-.143*b;break
   case 'r19': rise=3*a-.9*b;pitch=-.125*a+.065*b;tip=.124*lift;break
  }
  body.rotation.z+=lean
  body.position.y+=rise
  if(!screen){
   head.rotation.x+=pitch
   head.rotation.y+=yaw
   head.rotation.z+=tip
  }
  streetLook(id,root,body,screen?body:head,g)
  g.offerHand=offer
  g.answer=b
 }
}

// Build once from the saved Stand. The drawing remains in the original
// rig, and each fitted component keeps a joint in three dimensions.
// The lemonade stand borrows r15's performance, with the look of the
// original sodaKid portrait. Keep both the model and its pool slot local.
function catieUniform(torso){
 const {ring,dye}=townFabric,thread=0x2b231c,mint=0x78c7bf
 const tee=group(torso.mesh=new T.Group(),torso.origin.x,torso.origin.y,0)
 torso.radius=28;torso.tag=209
 torso.zAt=x=>28*Math.sqrt(max(0,1-((x-torso.origin.x)/37)**2))
 const section=([y,r,z],a)=>V(r*sin(a),y,z*cos(a))
 const rows=[[4,0,0],[4,35,26],[14,37,28],[17,37,28],[33,37,28],[36,37,28],[52,35,26],[55,35,26],[65,31,22],[69,22,16],[70,0,0]]
 for(let i=1;i<rows.length;i++){
  const stripe=i===3||i===5||i===7
  ring(tee,209,stripe?thread:mint,[rows[i-1],rows[i]],section,32).name='Catie tee'
 }
 ring(tee,210,paper,[[9,0,0],[9,36,27],[0,36,27],[-14,37,27],[-15,0,0]],section,32)
 for(const s of [-1,1]){
  const cuff=group(tee,s*20,0,0)
  ring(cuff,210,paper,[[-31,0,0],[-31,18,23],[-11,20,26],[2,18,24],[2,0,0]],section,24)
  ring(cuff,210,thread,[[-26,18.9,24],[-24,19.1,24.4]],section,24)
  const strap=group(tee,s*17,0,0)
  strap.name='Catie suspender'
  dye(path(strap,paper,4,[V(0,9,26),V(0,38,26),V(0,58,23),V(0,66,17),V(0,67,-16),V(0,55,-22),V(0,32,-26),V(0,9,-26)],24),211)
  dye(egg(strap,paper,0,9,27,5,5,3,16),212)
 }
}
function catiePigtails(skull,head,lead){
 const {l}=skull,w=l.w*l.scale*.5,h=l.h*l.scale*.5
 const g=group(head,w*(1-2*l.px),h*(2*l.py-1),lead)
 const {ring,dye}=townFabric,honey=0xdda661
 // The fringe sits above the eyes. The two little notches rise with the bangs.
 const notch=(x,k)=>max(0,1-abs(x-k)/.11)
 ring(g,226,honey,[0,.025,.15,.32,.5,.67,.81,.94,1],(t,a)=>{
  const x=sin(a),z=cos(a)
  const hem=z<0?z*.75:.21-.30*abs(x)**5+.22*notch(x,.06)+.26*notch(x,.54)
  const b=Math.asin(hem)*(1-t)+t*PI*.5,r=cos(b)
  return V(w*1.05*r*x,h*1.055*sin(b),w*r*z*(z>0?.98+.12*Math.exp(-25*x*x):.98))
 },64).name='Catie bangs'
 for(const s of [-1,1]){
  const tail=group(g,s*w*.91,h*.47,-w*.16)
  tail.name=s<0?'Left pigtail':'Right pigtail'
  ring(tail,226,honey,[[-.99,.33,0],[-.86,.33,.12],[-.59,.33,.20],[-.24,.27,.22],[-.05,.17,.21],[.06,.08,.14],[.09,0,0]],
    ([y,x,r],a)=>V(w*(s*x+r*sin(a)),h*y,w*r*cos(a)),24)
  dye(egg(tail,0x6dbdb3,s*3,0,13,10,11,15,20),227)
 }
 return new Set(['hair_front','hair_back','flower_clip','freckles_left','freckles_right'])
}
function makeTown3(key,bundle,images,solver=liveActor,catie=false){
 const rig=solver(key,bundle),frame=rig.sample(0,'Rest',0)
 // The phone and tablet fit the same saved drawings on a lighter 3D mesh.
 // Keep the rig coordinates and original front texture at full precision.
 const mobile=!!globalThis.lacesDeviceFamily
 const samples=n=>mobile?max(9,Math.ceil(n*.64)):n
 const parts=new Map(),root=new T.Group(),name=key.split(' ·')[0]
 for(const l of frame.ls){
  if(l.hide||!frame.mats.has(l))continue
  const item=bundle.custom[l.k]||bundle.stock[l.k]
  const {m,f,surface}=rig.volume(frame,l,item)
  const origin=V(m.e-240,397-m.f)
  parts.set(l.id,{l,m,f,origin,item,image:surface(images),order:parts.size})
 }
 // Only fit the known stock shapes. A swapped part or imported
 // drawing stays on its own saved surface in the general fitter.
 const role=castRoles[key]
 const source=new Map((bundle.original?.front||[]).map(l=>[l.id,l.k]))
 // The fitted lobes already receive an outside contour from the ink pass.
 // Keep the old pencilled folds in the 2D references only. Striped Kid's
 // right stud is part of the drawing, so leave that surface intact.
 const plainEar=l=>/^ear_(left|right)$/.test(l.id)&&!bundle.custom[l.k]&&
  (['curator','curly','r1','r2','r6','r9','r17'].includes(role)||role==='r4'&&l.id==='ear_left')
 // A replacement shoe carries its own surface. It must not switch
 // the wearer's face, hands, jacket and accessories to generic art.
 const sharedWearer=['pizza','surveyor','buyer'].includes(role)
 // Replace only the edited ear or frames. Keep the opposite ear and the
 // independent wrist, watch and hand fittings on the original skeleton.
 const mail=role==='mail'
 const kit=role==='kid'
 const spritz=role==='spritz'
 const independentFeature=id=>(kit||role==='dance'||spritz)&&/^(hand|shoe)_(left|right)$/.test(id)||
   mail&&/^(satchel(_strap)?|hand_left|hand_right|hat|postal_patch|earring_left|earring_right)$/.test(id)||
   (mail||role==='surveyor')&&id==='glasses'||(mail||role==='pizza'||role==='surveyor')&&/^ear_(left|right)$/.test(id)
 const stock=[...parts.values()].every(p=>independentFeature(p.l.id)||(sharedWearer&&/^(shoe|hand)_(left|right)$/.test(p.l.id))||
    !bundle.custom[p.l.k]&&bundle.stock[p.l.k]&&
    (!source.has(p.l.id)||source.get(p.l.id)===p.l.k))
 const complete=names=>names.every(k=>parts.has(k))
 const limbs=['left','right'].every(s=>['leg','shoe','arm','forearm','hand','eye'].every(k=>parts.has(k+'_'+s)))
 if(stock&&limbs&&complete(['head','body','mouth','shorts'])){
  const asset=id=>parts.get(id)?.l.k
  if(role==='r27'&&parts.size===20&&asset('head')==='pose-d3374ad4bde184142c402b61'&&complete(['sprout','pocket']))
   return makeBroccoli3(root,parts,key)
  if(role==='gus'&&parts.size===26&&asset('head')==='pose-15fbdc59d07b04f80093ef35'&&
     asset('prop_right')==='pose-907a7887ca2442d7870111fc')return makeGus3(root,parts,key)
  if(role==='skater'&&parts.size===24&&asset('head')==='pose-4db2d40fc4954c42582b6b43'&&
     asset('smiley_print')==='piece-cf0437b3f0df6636c327cc36'&&complete(['shoulder_left','shoulder_right','bolt_patch']))
   return makeOllie3(root,parts,key,bundle)
  if(['hoops','nico','pip','ace'].includes(role)&&parts.size===24&&
     complete(['headband_patch','hair','hat','freckles','jersey_number','jersey_tag']))
   return makeCourt3(root,parts,key,bundle)
 }
 const torso=parts.get('body'),skull=parts.get('head')||torso
 const stockHead=stock&&skull!==torso&&[...parts.values()].every(({l})=>{
  if(kit&&(l.id==='hat'||l.id==='cap_patch')){
   const ref=bundle.original?.front?.find(p=>p.id===l.id)
   return ref&&ref.parent===l.parent&&ref.k===l.k
  }
  if(independentFeature(l.id)||l.id!=='head'&&l.parent!=='head')return true
  const saved=bundle.original?.front?.find(p=>p.id===l.id)
  if(kit&&saved&&['parent','scaleX','scaleY'].some(k=>l[k]!==saved[k]))return false
  // The pilot's entire saved head is offset. Match each feature in
  // head space, while retaining the actual saved skull transform.
  if(role==='r18'&&saved){
   const base=bundle.original.front.find(p=>p.id==='head')
   return base&&['k','scale','r','flip','px','py','w','h'].every(k=>saved[k]===l[k])&&
    ['x','y'].every(k=>abs(l[k]-skull.l[k]-saved[k]+base[k])<.001)
  }
  return saved&&['k','x','y','scale','r','flip','px','py','w','h'].every(k=>saved[k]===l[k])
 })
 const inspector=role==='surveyor'&&stockHead&&complete(['head','eye_left','eye_right','hat','mouth'])
 const unchanged=id=>{
  const l=parts.get(id)?.l,ref=bundle.original?.front?.find(p=>p.id===id)
  return l&&ref&&!bundle.custom[l.k]&&['parent','k','x','y','r','scale','scaleX','scaleY','w','h','px','py','flip'].every(k=>l[k]===ref[k])
 }
 const dee=role==='dance'&&limbs&&stockHead&&
  ['head','hair','hat','headwear','mouth','brow_left','eye_left','eye_right','body','shirt_print','prop_right','cord_right',
   'arm_left','arm_right','shoulder_left','shoulder_right','forearm_left','forearm_right'].every(unchanged)
 const courier=mail&&stockHead&&complete(['head','eye_left','eye_right','mouth'])
 const postalHat=courier&&parts.get('hat')?.l
 const hatRef=postalHat&&bundle.original?.front?.find(p=>p.id==='hat')
 const postCap=hatRef&&postalHat.k===hatRef.k&&postalHat.parent===hatRef.parent&&
   !bundle.custom[postalHat.k]&&unchanged('postal_patch')
 const postFit=postCap&&!unchanged('hat')?{l:postalHat,ref:hatRef}:null
 const apron=spritz&&['body','shirt_stripes','apron','paint_spots'].every(unchanged)
 const kitShirt=kit&&stock&&unchanged('body')&&unchanged('shirt_stripes')
 const satchel=mail&&['body','satchel_strap','satchel'].every(unchanged)
 // Paint the saved rear costume onto the opposite half of each solid.
 // Keep heads separate from shirts so the neck can rotate independently.
 const fittedHair=stock&&townSculptedHair.includes(role)&&['head','eye_left','eye_right'].every(id=>parts.has(id))&&
  (parts.has('hair')||parts.has('hair_front'))&&(!kit||stockHead)
 const back={}
 if(rig.available.includes(4)){
  rig.reset()
  const rear=rig.sample(4,'Rest',0)
  for(const type of ['body','head']){
   const c=document.createElement('canvas'),ctx=c.getContext('2d')
   // Empty backs still need a transparent sampler, but no full-size buffer.
   c.width=c.height=1
   for(const l of rear.ls){
    if(type==='head'&&(fittedHair||inspector||courier))continue
    if(type==='head'&&stockHead&&(role==='r8'||role==='r11')&&/^(head|hat)$/.test(l.id))continue
    if(satchel&&l.id.startsWith('satchel'))continue
    if(l.hide||!rear.mats.has(l))continue
    if(plainEar(l))continue
    // The back of an unadorned skull is already filled by the
    // shell. Its flat drawing would project a second contour across it.
    if(l.id==='head'&&['Alien','Gus','Astronaut','Broccoli','Flower Face','One Eye','Robot','Rain Cloud','Star Head','Fish Head','High Five','Windy Hat','Rat King','Horned Monster','Planet Head','Dinosaur'].includes(name))continue
    const shirt=/^(body|jersey_number|suspender_|shirt_|satchel_strap|vest|safety_vest|belt|bandana|apron)/.test(l.id)
    if(type==='body'?!shirt:!(/^(hair|hat|head|flower_clip|ear_|patch_strap)/.test(l.id)))continue
    const {m,f,surface}=rig.volume(rear,l,bundle.custom[l.k]||bundle.stock[l.k])
    const img=surface(images)
    if(!img)continue
    if(c.width===1)c.width=c.height=mobile?288:768
    ctx.setTransform(new DOMMatrix().scale(c.width/480).multiply(m))
    ctx.drawImage(img,f.x,f.y,f.w,f.h)
   }
   back[type]=new T.Texture(c);back[type].needsUpdate=true
  }
 }
 const hip=torso.origin,body=group(root,hip.x,hip.y,0),neck=skull.origin.clone().sub(hip)
 const head=group(body,neck.x,neck.y,0)
 // An altered garment keeps its drawing and its own pivot.
 const savedShorts=(kit||role==='dance'||spritz)&&parts.has('shorts')&&!unchanged('shorts')
 const legs=makeTownLegs(root,body,parts,catie?'catie':key,bundle,fit,savedShorts)
 // Round each silhouette from an interior distance field. A narrow lobe
 // (a tuft or the tip of a finger) has a smaller radius than its base.
 function fit(p,depth,anchor,offset=0){
  const {l,f,m,image}=p,id=l.id
  if(!image)throw Error('Missing '+key+' '+id)
  const detail=/^(pony|hair_front|shoulder_left|shoulder_right)$/.test(id)
  const lobes=id==='head'&&['r31','r14','r20','r25','r3','r26','r28','r32'].includes(role)
  const stamp=anchor&&depth<=.11
  const w=samples(clamp(Math.ceil(f.w*(lobes?1.45:detail?1.22:stamp?.5:.91)),9,lobes?178:detail?158:108))
  const h=samples(clamp(Math.ceil(f.h*(lobes?1.45:detail?1.22:stamp?.5:.91)),9,lobes?192:detail?158:118))
  const tile=document.createElement('canvas'),n=w+2
  tile.width=n;tile.height=h+2
  const c=tile.getContext('2d');c.drawImage(image,1,1,w,h)
  const rgba=c.getImageData(0,0,n,h+2).data,d=new Float32Array(n*(h+2))
  const dx=f.w/w,dy=f.h/h,diag=hypot(dx,dy)
  for(let i=0;i<d.length;i++)if(rgba[i*4+3]>78)d[i]=999
  for(let j=1;j<=h;j++)for(let i=j*n+1;i<=j*n+w;i++)
   d[i]=min(d[i],d[i-1]+dx,d[i-n]+dy,d[i-n-1]+diag,d[i-n+1]+diag)
  let radius=0
  for(let j=h;j>0;j--)for(let i=j*n+w;i>j*n;i--){
   d[i]=min(d[i],d[i+1]+dx,d[i+n]+dy,d[i+n+1]+diag,d[i+n-1]+diag)
   radius=max(radius,d[i])
  }
  // Carry interior pigment over the side wall. Preserve the original
  // strokes on the front face, but never stretch a two-pixel edge into
  // a band or put facial marks on the back of a head.
  const solid=!anchor&&radius>2
  const fillTile=document.createElement('canvas')
  fillTile.width=n;fillTile.height=h+2
  const paint=fillTile.getContext('2d'),out=paint.createImageData(n,h+2)
  out.data.set(rgba)

  if(solid){
   const border=min(radius*.51,4.7)
   for(let i=0;i<d.length;i++){
    if(!d[i]||d[i]>border)continue
    let j=i
    for(let r=0;r<8&&d[j]<border;r++){
     let best=j
     for(const dir of [-1,1,n,-n,n+1,n-1,-n+1,-n-1])if(d[j+dir]>d[best])best=j+dir
     if(best===j)break
     j=best
    }
    for(let k=0;k<3;k++)out.data[4*i+k]=rgba[4*j+k]
    out.data[4*i+3]=255
   }
   paint.putImageData(out,0,0)
  }
  const loft=solid&&!lobes&&/^(head|body|hair|hat)$/.test(id)&&
    !(id==='head'&&/High Five|Star Head/.test(name))&&
    !(id==='hair'&&p.order<skull.order)&&!(id==='hat'&&/Princess/.test(name))
  if(solid){
   const count=new Map()
   for(let i=0;i<d.length;i++){
    if(d[i]<Math.min(3,radius*.45)||rgba[4*i+3]<235)continue
    const [r,g,b]=rgba.subarray(i*4,i*4+3)
    const k=(r>>4)*256+(g>>4)*16+(b>>4)
    const q=count.get(k)||[0,0,0,0]
    q[0]++;q[1]+=r;q[2]+=g;q[3]+=b;count.set(k,q)
   }
   const [num,r,g,b]=[...count.values()].sort((a,b)=>b[0]-a[0])[0]||[1,255,248,230]
   paint.fillStyle=id==='head'&&name==='Astronaut'?'#fff8e6':'rgb('+[r,g,b].map(x=>Math.round(x/num)).join(',')+')'
   paint.fillRect(0,0,n,h+2)
  }
  const zMap=new Float32Array(d.length),inv=m.inverse()
  const zMax=stamp?0:lobes?min(30,radius*.59):max(.55,radius*depth*hypot(m.a,m.b))
  // A raised print stays part of its underlying panel. Independent
  // objects, such as ears and collars, keep a separate outside line.
  p.tag=anchor?anchor.tag:id==='body'?221:id==='head'?224:
   /^hair/.test(id)?226:/^(hat|headwear)$/.test(id)?227:
   /^ear/.test(id)?225:/^(arm|hand|forearm|shoulder)_/.test(id)?(id.endsWith('left')?222:223):228
  p.radius=zMax
  p.zAt=(x,y)=>{
   const u=clamp(((x+240)*inv.a+(397-y)*inv.c+inv.e-f.x)/dx+.5,0,w+.99)
   const v=clamp(((x+240)*inv.b+(397-y)*inv.d+inv.f-f.y)/dy+.5,0,h+.99)
   const i=Math.floor(u),j=Math.floor(v),k=j*n+i
   return mix(mix(zMap[k],zMap[k+1],u-i),mix(zMap[k+n],zMap[k+n+1],u-i),v-j)
  }
  const pos=[],uv=[],tris=[],wall=[]
  for(let j=0;j<h+2;j++)for(let i=0;i<w+2;i++){
   const index=j*n+i,u=(i-.5)/w,v=(j-.5)/h
   const a=f.x+u*f.w,b=f.y+v*f.h,x=m.a*a+m.c*b+m.e-240,y=397-(m.b*a+m.d*b+m.f)
   const r=d[index]/(radius||1),curve=r*(2-r)
   const thickness=lobes?Math.sqrt(1-(1-clamp(d[index]/(role==='r31'?14:24)))**2):id==='head'?Math.sqrt(curve):.24*Math.sqrt(curve)+.76*curve
   const thick=zMax*thickness
   const band=solid?1-ease((d[index]-min(3,radius*.32))/min(3.5,radius*.45)):0
   wall.push(band,band)
   const z=offset+(anchor?max(anchor.radius*.16,anchor.zAt(x,y)):0)
   zMap[index]=z+thick
   pos.push(x,y,z+thick,x,y,z-thick);uv.push(u,1-v,u,1-v)
   if(!i||!j||!(d[index]||d[index-1]||d[index-n]||d[index-n-1]))continue
   const A=2*index,B=A-2,C=A-2*n,D=C-2
   tris.push(D,B,A,D,A,C)
   if(!stamp)tris.push(D+1,A+1,B+1,D+1,C+1,A+1)
  }
  if(loft){
   // Follow the horizontal sections of the original silhouette. Front
   // pigments span a half-turn only. The rear keeps the costume color.
   const rows=[],slices=mobile?32:64
   const boxy=/TV|Spritz|House Head|Robot/.test(name)&&id!=='body'||name==='TV'
   const depthRatio=(id==='body'?.68:id==='head'?.82:.8)
   const maxDepth=(id==='hat'?min(f.w*.49,f.h*.93):id==='body'?min(f.w*.35,f.h*.48):min(f.w*.455,f.h*.56))
   const cap=/^(hat|hair|headwear|hair_back|roof)$/.test(id)
   for(let j=1;j<=h;j++){
    if(name==='Alien'&&id==='head'&&j<h*.206)continue
    let lo=1,hi=w
    while(lo<=w&&d[j*n+lo]===0)lo++
    while(hi>=1&&d[j*n+hi]===0)hi--
    if(hi<lo)continue
    const r=.5*(hi-lo+1),x=.5*(hi+lo)
    rows.push({j,r,x,z:min(maxDepth,dx*r*depthRatio)})
   }
   if(rows.length>1){
    // Smooth the sampled outline before both the shell and its
    // attachments use it. Otherwise ink on the cheek can disappear
    // into a different approximation of the same scanline.
    const smooth=rows.map((q,i)=>{
     const a=rows[max(0,i-1)],b=rows[min(rows.length-1,i+1)]
     const c=rows[max(0,i-2)],e=rows[min(rows.length-1,i+2)]
     const avg=k=>(6*q[k]+4*(a[k]+b[k])+c[k]+e[k])/16
     return {j:q.j,r:avg('r'),z:avg('z'),x:avg('x')}
    })
    rows.splice(0,rows.length,...smooth)
    const first=rows[0],last=rows.at(-1)
    rows.unshift({...first,j:first.j-.5,r:0,z:0})
    rows.push({...last,j:last.j+.5,r:0,z:0})
    pos.length=uv.length=tris.length=wall.length=0
    p.radius=max(...rows.map(row=>row.z))
    const weights=(x)=>Math.sign(x)*Math.pow(abs(x),boxy?.39:.9)
    for(let k=0;k<rows.length;k++){
     const row=rows[k],{r,z,x}=row
     for(let q=0;q<slices;q++){
      const theta=q*TAU/slices,across=weights(sin(theta)),front=weights(cos(theta))
      const u=(x+across*r-.5)/w,v=(row.j-.5)/h
      const xx=f.x+u*f.w,yy=f.y+v*f.h
      pos.push(m.a*xx+m.c*yy+m.e-240,397-(m.b*xx+m.d*yy+m.f),offset+front*z)
      uv.push(u,1-v)
      const hideRim=stockHead&&((id==='head'&&role==='r8')||(id==='hat'&&role==='r11'))
      const pole=hideRim&&(k<rows.length*.11||k>rows.length*.93)
      wall.push(pole?1:front<0?1+ease((-front-.44)/.31):1-ease((front-.44)/.31))
      if(k){
       const top=(k-1)*slices+q,next=(k-1)*slices+(q+1)%slices
       tris.push(top,top+slices,next,next,next+slices,top+slices)
      }
     }
    }
    p.zAt=(x,y)=>{
     const u=((x+240)*inv.a+(397-y)*inv.c+inv.e-f.x)/dx+.5
     const v=((x+240)*inv.b+(397-y)*inv.d+inv.f-f.y)/dy+.5
     const k=clamp(v-first.j+1,1,rows.length-2),a=rows[Math.floor(k)],b=rows[Math.ceil(k)]
     const point=row=>{
      const arc=abs((u-row.x)/row.r),power=boxy?5:2.22
      return row.z*Math.pow(max(0,1-arc**power),1/power)
     }
     return offset+mix(point(a),point(b),k%1)
    }
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('rim',new T.Float32BufferAttribute(wall,1))
  g.setIndex(tris)
  const texture=new T.Texture(image);texture.needsUpdate=true
  // Ink in a saved insert already includes its own edge. Preserve those
  // weights instead of charging a second outline to the adjacent solid.
  const color=solid?new T.Texture(fillTile):texture
  color.needsUpdate=true
  const material=new T.ShaderMaterial({side:T.DoubleSide,
   uniforms:{rear:{value:back[id==='body'?'body':'head']||color},closed:{value:loft||(solid&&/^(pony|hair_front|hair_back|hair|head|petals|saucer|shoulder_left|shoulder_right)$/.test(id))},drawing:{value:texture},fill:{value:color},padding:{value:new T.Vector2(1/n,1/(h+2))},tag:{value:(p.tag+24)/255}},
   vertexShader:'attribute float rim; varying float border; varying vec2 st; varying vec2 reverseUV;void main(){border=rim;reverseUV=vec2(240.-position.x,83.+position.y)/480.;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying float border; varying vec2 st; varying vec2 reverseUV; uniform vec2 padding; uniform sampler2D rear;uniform sampler2D fill;uniform sampler2D drawing;uniform float tag;uniform bool closed;void main(){vec4 col=texture2D(drawing,st);if(col.a<.47&&!closed)discard;vec4 tint=texture2D(fill,padding+(1.-2.*padding)*st);vec3 wall=tint.a<.05?vec3(.99,.96,.89):tint.rgb;if(col.a<.65)col.rgb=wall;vec4 back=texture2D(rear,reverseUV);vec3 base=mix(col.rgb,wall,step(.71,border));gl_FragColor=vec4(mix(base,back.rgb,step(.52,back.a)*step(1.5,border)),tag);}'})
  if(plainEar(l)&&source.get(id)===l.k){
   material.fragmentShader=`
    varying vec2 st;
    uniform sampler2D drawing;
    uniform float tag;
    void main(){
     if(texture2D(drawing,st).a<.47)discard;
     gl_FragColor=vec4(vec3(255.,249.,234.)/255.,tag);
    }`
  }
  // Trace the king's scooped hem in the stock drawing's 344 × 349 space.
  // Finish the curve around the flanks before it levels out on the back.
  // Its weight must not depend on the number of rows in the fitted mesh.
  if(loft&&role==='king'&&id==='body'&&l.k==='pose-5e7a2a90865fafdf74ebedab'&&!bundle.custom[l.k]){
   material.fragmentShader=material.fragmentShader.replace('gl_FragColor=',`
    float across=2.*st.x-1.;
    float frontHem=222.5-29.*across*across;
    float hem=mix(frontHem,198.,smoothstep(.15,1.,border));
    float offset=349.*(1.-st.y)-hem;
    float aa=max(.5,.5*fwidth(offset));
    vec3 seam=vec3(41.,31.,26.)/255.;
    vec3 belly=vec3(255.,237.,207.)/255.;
    if(offset> -11. && (border>.15 || offset<12.)){
     vec3 cloth=offset>0.?belly:wall;
     gl_FragColor=vec4(mix(seam,cloth,smoothstep(3.9-aa,3.9+aa,abs(offset))),tag);
     return;
    }
    gl_FragColor=`)
  }
  // Carry the saved double hem continuously through the side panels.
  // reverseUV stores drawing coordinates even on the back of the shirt.
  if(mail&&loft&&id==='body'&&unchanged('body')){
   material.fragmentShader=material.fragmentShader.replace('gl_FragColor=',`
    float across=(reverseUV.x*480.-240.)/55.;
    float hem=reverseUV.y*480.-185.-3.5*across*across;
    float aa=max(.24,.5*fwidth(hem));
    if(hem<14.){
     float cloth=smoothstep(4.-aa,4.+aa,hem)*smoothstep(1.-aa,1.+aa,abs(hem-10.));
     gl_FragColor=vec4(mix(vec3(36.,29.,23.),vec3(255.,249.,234.),cloth)/255.,tag);
     return;
    }
    gl_FragColor=`)
  }
  const mesh=new T.Mesh(g,material);mesh.name=id;p.mesh=mesh
  return p
 }
 function pivot(parent,at){
  const node=group(parent)
  node.position.copy(at).sub(parent.userData.bind)
  node.userData.bind=at.clone()
  return node
 }
 body.userData.bind=hip;head.userData.bind=skull.origin
 function mount(p,parent){
  parent.add(p.mesh)
  p.mesh.position.copy(parent.userData.bind).negate()
 }
 const skip=new Set()
 const cabinet=role==='r21'&&['body','eye_left','eye_right'].every(k=>{
  const l=parts.get(k)?.l
  return l&&!bundle.custom[l.k]&&source.get(k)===l.k
 })
 if(catie){
  catieUniform(torso)
  skip.add('shirt_print')
 }else if(dee){
  makeDeeShirt(torso,parts.get('shirt_print'))
  skip.add('shirt_print')
 }else if(kitShirt||apron){
  makeTownStripedTee(torso,apron&&parts.get('apron'),parts.get('paint_spots'))
  skip.add('shirt_stripes')
  if(apron){skip.add('apron');skip.add('paint_spots')}
 }else if(!(cabinet&&sculptTownHead(role,torso,0,skip)))fit(torso,.88)
 mount(torso,body)
 // The stock satchel is a single moving assembly. Keep edited drawings
 // and their own layer transforms on the saved surface path.
 let delivery
 if(satchel){
  const sling=group(body,-34,83,0)
  sling.name='satchel_strap'
  const pouch=group(sling,78,-83,38)
  pouch.name='satchel'
  const {ring,dye}=townFabric
  const leather=0xc98e54,brass=0xffc43b,thread=0x241d17
  const panels=group(pouch)
  panels.rotation.z=.14
  // One continuous rounded gusset under the flap. All surfaces share the
  // same axes, including the curved seam and the inset row of stitches.
  const square=x=>Math.sign(x)*abs(x)**.15
  const section=([z,w,h],a)=>V(w*square(cos(a)),h*square(sin(a)),z)
  ring(panels,228,0xb77947,[
   [-8,0,0],[-8,26,20],[-6,29,22],[5,29,22]
  ],section,56).name='Leather gusset'
  ring(panels,227,leather,[
   [5,29,22],[7,29,22],[7.5,28,21],[7.5,0,0]
  ],section,56).name='Satchel front'
  // Loft the folded lid across the full width. Its bottom edge sweeps
  // down gently toward the clasp and the back tucks into the gusset.
  const outline=[[-8,19],[-8,21],[-7,23],[7,23],[9,22],[10,20],
   [10,-2],[9,-3],[7,-3],[7,19]]
  const flap=ring(panels,225,leather,[-29,-28,-24,-18,-12,-6,0,6,12,18,24,28,29],
   (x,a)=>{
    const [z,y]=outline[Math.round(a*outline.length/TAU)%outline.length]
    return V(x,y+(y<0?3.2*(x/29)**2:0),z)
   },outline.length)
  flap.name='Leather flap'
  for(const side of [-1,1]){
   const fold=new T.Shape(outline.map(([z,y])=>new T.Vector2(z,y+(y<0?3.2:0))))
   const wall=add(panels,new T.Mesh(new T.ShapeGeometry(fold),mat(leather)),side*29,0,0)
   wall.rotation.y=-PI/2
   dye(wall,225)
  }
  const clasp=box(panels,brass,0,-3,9.5,11,13,4.6)
  clasp.name='Brass clasp'
  dye(clasp,223)
  for(const x of [-18,-8,2,12]){
   dye(rod(panels,thread,.85,V(x-3.4,-16,7.55),V(x+3.4,-16,7.55),.85,8),227)
  }
  // The strap goes over her left shoulder. Each end follows a brass
  // fastener on the pouch, while the middle stays seated on her shirt.
  const anchors=[-1,1].map(side=>{
   const seat=V(side*27.7,10,-1.2)
   dye(egg(panels,thread,side*30.8,10,1.75,3.1,6.2,6.2,22),224)
   dye(egg(panels,brass,side*33.4,9.3,1.75,1.8,4.15,4.15,22),224)
   return seat.applyQuaternion(panels.quaternion)
  })
  function strap(front){
   const points=[]
   for(let i=0;i<=24;i++){
    const t=i/24,x=mix(-34,front?14:42,t),y=mix(80,front?23:12,t)+(front?0:6*ease((t-.72)/.28))
    points.push(V(x+34,y-83,(front?1:-1)*(torso.zAt(x+hip.x,y+hip.y)+2.8)))
   }
   if(front)points.push(V(48,-66,49),V(50,-70,56))
   else points.push(V(83,-65,-22),V(89,-66,-2),V(93,-69,9))
   return points
  }
  pouch.rotation.set(-.055,.63,.015)
  const ends=anchors.map(a=>a.clone().applyQuaternion(pouch.quaternion).add(pouch.position))
  const route=[ends[0],...strap(true).reverse(),V(-2,-1,13),V(-3,1,0),V(-2,-1,-13),...strap(false),ends[1]]
  const curve=new T.CatmullRomCurve3(route)
  const band=add(sling,new T.Mesh(new T.TubeGeometry(curve,96,5.2,16,false),mat(leather)))
  band.name='Leather shoulder strap'
  paintMesh(band,226)
  const pos=band.geometry.attributes.position
  // Flatten the last few rings against the side of the satchel, under
  // each rivet. Keep the shoulder section of the strap at its full width.
  const axis=V(1,0,0).applyQuaternion(panels.quaternion).applyQuaternion(pouch.quaternion)
  for(const side of [-1,1]){
   for(let row=0;row<4;row++){
    const start=(side<0?row:96-row)*17
    for(let j=start;j<start+17;j++){
     const p=V().fromBufferAttribute(pos,j)
     const depth=side*axis.dot(p.clone().sub(pouch.position))
     if(depth>31)p.addScaledVector(axis,side*(31-depth))
     pos.setXYZ(j,p.x,p.y,p.z)
    }
   }
  }
  const rest=pos.array.slice()
  const offsets=ends.map(()=>V())
  skip.add('satchel_strap');skip.add('satchel')
  delivery=(g,hop)=>{
   const swing=g.weight*sin(TAU*g.phase-.84)
   const bounce=g.weight*sin(2*TAU*g.phase-.66)
   pouch.position.set(78+1.1*swing,-83-1.75*bounce+hop*.055,38+2.4*swing+.05*hop)
   pouch.rotation.set(-.055-.067*swing,.63+.042*swing,.015+.07*swing-.05*bounce)
   for(let i=0;i<2;i++){
    const delta=offsets[i].copy(anchors[i]).applyQuaternion(pouch.quaternion).add(pouch.position).sub(ends[i])
    for(let row=0;row<11;row++){
     const weight=ease(1-row/11),start=(i?96-row:row)*17
     for(let j=start;j<start+17;j++){
      pos.setXYZ(j,rest[3*j]+weight*delta.x,rest[3*j+1]+weight*delta.y,rest[3*j+2]+weight*delta.z)
     }
    }
   }
   pos.needsUpdate=true
  }
 }

 const lead=skull===torso?0:spritz&&stockHead?3:max(8,torso.radius*.47)
 const accents=[]
 const roundFace=stockHead&&(
  role==='king'&&parts.size===23&&skull.l.k==='pose-34d37d837db8e59da9231b8d'&&
    complete(['hat','ear_left','ear_right','eye_left','eye_right','whiskers','nose','mouth'])||
  role==='r18'&&skull.l.k==='pose-097557d7ea6d23d3e9999899'&&complete(['eye_left','eye_right','mouth'])||
  role==='r24'&&parts.size===18&&skull.l.k==='pose-c3306110ae1e325a50bd3bef'&&complete(['lashes','eyes'])||
  role==='r12'&&parts.size===20&&skull.l.k==='pose-994a26a2be359ca6a28dbaeb'&&complete(['tuft','eye_left','eye_right','mouth']))
 if(skull!==torso&&!roundFace&&!dee){
  if(!(stockHead&&(!mail||courier)&&(role!=='surveyor'||inspector)&&sculptTownHead(role,skull,lead,skip,postCap?parts.get('postal_patch').image:null,postFit,parts,accents)))fit(skull,.91,null,lead)
  mount(skull,head)
  const fittings=['ear_left','ear_right']
  if(inspector||courier)fittings.push('glasses')
  if(courier)fittings.push('earring_left','earring_right')
  if(stockHead&&(inspector||courier||role==='pizza'))for(const id of fittings){
   const seat=skull.mesh.getObjectByName(id)
   if(!seat)continue
   const part=parts.get(id),ref=bundle.original.front.find(l=>l.id===id)
   if(!part||!ref){seat.visible=false;continue}
   const l=part.l
   if(l.parent!==ref.parent){seat.visible=false;skip.delete(id);continue}
   // A duplicate of the original frame drawing has opaque paper inside
   // its lenses. Keep the open model for that exact drawing only.
   const glasses=id==='glasses'
   const sameFrames=glasses&&part.item.url&&part.item.url===bundle.stock[ref.k]?.url
   if(!sameFrames&&(l.k!==ref.k||bundle.custom[l.k])){
    // Fit the saved artwork at the temple, bypassing the loose accents.
    seat.visible=false
    if(glasses)fit(part,.1,skull,.35)
    else{
     fit(part,.96,null,lead+(id.startsWith('earring_')?18:seat.position.z))
     part.mesh.material.uniforms.closed.value=true
    }
    mount(part,head)
    continue
   }
   seat.position.x+=l.x-ref.x+(ref.px-l.px)*l.w*l.scale
   seat.position.y+=ref.y-l.y+(l.py-ref.py)*l.h*l.scale
   const ratio=l.scale/ref.scale
   seat.scale.set((l.flip===ref.flip?1:-1)*ratio*(l.scaleX||1)*l.w/ref.w,ratio*(l.scaleY||1)*l.h/ref.h,ratio)
   seat.rotation.z=(ref.r-l.r)*Math.PI/180
  }
 }
 if(name==='Alien'){
  for(const sign of [-1,1]){
   const tip=V(sign*36,126+2*sign,lead)
   rod(head,ink,1.75,V(sign*21,88,lead),tip)
   egg(head,ink,tip.x,tip.y,tip.z,5.7)
  }
  // A shallow circular cabin with the lamps seated in its outer wall.
  const deck=group(body,0,-4,0)
  const radial=([y,r],a)=>V(r*sin(a),y,r*cos(a))
  townFabric.ring(deck,221,0xb9dbcc,[[-22,0],[-21,33],[-19,48],[-16,57],[-10,68]],radial,80)
  townFabric.ring(deck,221,0x467a78,[[-10,68],[-9,78],[-7,82],[-4,83],[5,83],[8,81],[10,77]],radial,80)
  townFabric.ring(deck,221,0xb9dbcc,[[10,77],[10,0]],radial,80)
  for(const [y,r] of [[-10,68],[10,77]])townFabric.seam(deck,221,ink,1.9,a=>radial([y,r],a))
  for(let i=0;i<20;i++){
   const a=TAU*i/20
   const lamp=egg(deck,gold,83*sin(a),.5,83*cos(a),4.65,4.4,.7,22)
   lamp.rotation.y=a
   paintMesh(lamp,221)
  }
 }
 const arms=[],eyes=[]
 const sculpt=catie?catiePigtails(skull,head,lead):fittedHair?townHeadAccents(role,parts,skull,head,lead,eyes,bundle.original?.front):new Set()
 if(role==='spritz'&&stockHead&&complete(['eye_left','eye_right']))skull.solidEyes=true
 if(skull.solidEyes)for(const id of ['eye_left','eye_right']){
  const p=parts.get(id)
  if(!p)continue
  const l=p.l,dino=role==='r32',y=p.origin.y+(dino?4:0)
  const x=dino?skull.origin.x+(id==='eye_left'?-19:18):p.origin.x
  const eye=group(head,x-skull.origin.x,y-skull.origin.y,skull.zAt(x,y)-(dino?.55:.27))
  eye.name=id
  const r=l.w*l.scale*(dino?.64:.46)
  if(kit||spritz){
   // Fit the entire ink oval to the cheek instead of letting an eye
   // sphere stick out above the silhouette as Kit turns his head.
   const h=l.h*l.scale*.475
   townFabric.ring(eye,skull.tag,0x241d17,[0,.4,.75,1],(v,a)=>{
    const dx=r*v*cos(a),dy=h*v*sin(a)
    return V(dx,dy,skull.zAt(x+dx,y+dy)-eye.position.z+.38)
   },28)
   eyes.push(eye);skip.add(id)
   continue
  }
  if(['r15','r9'].includes(role)){
   eye.rotation.y=id==='eye_left'?-.46:.46
   eye.position.z+=1.4
  }
  if(role==='pizza'){
   eye.rotation.y=id==='eye_left'?-.28:.28
   eye.position.z+=.16
  }
  if(inspector||courier){
   eye.rotation.y=id==='eye_left'?-.31:.31
   eye.position.z+=courier?.03:.29
  }
  if(role==='buyer'||role==='r10')eye.position.z+=1.6
  if(role==='r10'&&id==='eye_left')eye.position.z+=1
  if(dino)eye.rotation.y=id==='eye_left'?-.66:.66
  if(role==='r16'||role==='buyer'||role==='r10')eye.rotation.y=id==='eye_left'?-.47:.47
  const spot=role==='r10'&&id==='eye_left'
  paintMesh(egg(eye,spot?paper:0x241d17,0,0,0,r,l.h*l.scale*.475,dino?2.7:role==='pizza'?1.38:role==='surveyor'||courier?1.8:role==='r16'?4.8:role==='buyer'?5.1:role==='r10'?5.6:r*1.06,24),skull.tag)
  eyes.push(eye);skip.add(id)
 }
 const pony=stock&&role==='r17'&&parts.get('pony')?.l.parent==='forearm_left'
 const frog=stock&&role==='r4'&&parts.get('frog')?.l.parent==='hand_right'
 const parrot=stock&&role==='r2'&&parts.get('prop')?.l.parent==='shoulder_right'
 const watch=stock&&role==='pizza'&&parts.has('prop_right')
 const plaid=stock&&role==='r10'&&parts.get('waist_shirt')?.l.k==='piece-6594136be551cd98796ce61b'
 const smile=spritz&&stockHead&&unchanged('mouth')&&makeSpritzSmile(head,skull,parts.get('mouth'),images)
 if(smile)skip.add('mouth')
 let mouth
 // Fitted facial volumes use the same saved attachment points as the
 // drawing. Keep the bill hinge and eye pivots on the rotating head.
 if(dee)mouth=makeDeeHead(skull,parts,skip,eyes)
 else if(roundFace&&role==='king')mouth=makeKingHead(head,lead,eyes,accents,skip)
 else if(roundFace){
  skip.add('head')
  const black=0x241d17,paper=0xfff9ea
  const {dye,ring}=townFabric
  function part(id,z){
   skip.add(id)
   const p=parts.get(id).origin.clone().sub(skull.origin)
   const node=group(head,p.x,p.y,z)
   node.name=id
   return node
  }
  function oval(parent,tag,c,x,y,z,w,h,d){
   const m=add(parent,new T.Mesh(new T.SphereGeometry(1,40,24),mat(c)),x,y,z)
   m.scale.set(w,h,d)
   return dye(m,tag)
  }
  function hair(parent,r,points){
   const pts=points.map(v=>V(...v))
   dye(path(parent,black,r,pts,14),224)
   for(const p of [pts[0],pts[pts.length-1]])dye(egg(parent,black,p.x,p.y,p.z,r),224)
  }
  const width=skull.l.w*.5-.9,height=skull.l.h*.5-.9
  const cy=(skull.l.py-.5)*skull.l.h,depth=width*.894
  if(role==='r18'){
   const form=[[-9,0],[-8,5],[-4,12],[5,23],[16,36],[28,47],[37,53],[46,57],[54,58.5],[61,58.6],[68,57.7],[76,54.6],[84,49],[91,41],[96,32],[100,20],[102,10],[102.5,0]]
   ring(head,224,paper,form,([y,r],a)=>V(r*sin(a),y,lead+.9*r*cos(a)))
   for(const s of [-1,1]){
    const eye=part(s<0?'eye_left':'eye_right',lead+(s<0?47:48.6))
    eye.rotation.set(-.24,s*.35,-s*.37,'YXZ')
    oval(eye,224,black,0,0,0,10.7,15.3,5.9)
    eyes.push(eye)
   }
   mouth=part('mouth',lead+35.4)
   hair(mouth,1.75,[[-8,-1,.1],[-3,-1.7,.15],[3,-1,.2],[8,2.6,.9]])
  }else{
   oval(head,224,paper,0,cy,lead,width,height,depth)
  }
  if(role==='r24'){
   const eye=part('eyes',lead+depth-6.5)
   oval(eye,225,paper,0,0,0,21.9,24.6,10.8)
   eye.userData.tracker=oval(eye,225,black,3.1,.75,9.65,9.7,13.8,6.8)
   const lashes=part('lashes',lead)
   for(const s of [-1,0,1])hair(lashes,1.58,[[s*9,0,0],[s*11,8,s*3],[s*13,14+(s===0?2:0),s*6]])
  }else if(role!=='r18'){
   for(const id of ['eye_left','eye_right']){
    const p=parts.get(id).origin.clone().sub(skull.origin)
    const z=lead+depth*Math.sqrt(max(0,1-(p.x/width)**2-((p.y-cy)/height)**2))
    const eye=part(id,z-.12)
    eye.position.y+=1.8
    oval(eye,224,black,0,0,0,4.52,6.55,5.3)
    eyes.push(eye)
   }
   const crest=part('tuft',lead)
   for(const s of [-1,1])hair(crest,1.95,[[s*6,5,0],[s*11,17,s*3],[s*17,24,s*6],[s*21,23,s*8]])
   hair(crest,2,[[0,6,0],[-1,19,1],[.5,28,2],[4,29,2]])
   const beak=part('mouth',lead+depth-10)
   beak.position.y-=.7
   const bill=([z,w,high,y],a)=>V(w*sin(a),y+high*cos(a),z)
   ring(beak,225,0xffc633,[[0,0,0,1],[3,21,8,2],[9,25,10,2.6],[14,25.6,9,2.3],[21,24,6.9,1],[28,19,5.3,.5],[32,12,4.4,.2],[34,6,3,0],[35,0,0,0]],bill)
   mouth=group(beak,0,-4,0)
   ring(mouth,228,0xf6ad33,[[3,0,0,0],[9,18,6,-.7],[15,21,5.8,-1],[23,19,5,-1.2],[29,13,4.5,-.9],[31,0,0,0]],bill)
   for(const side of [-1,1])oval(beak,225,black,side*5.1,4.65,31.4,1.64,1.38,2.1)
  }
 }
 const joints=new Map()
 if(dee){
  mount(skull,head)
  for(const id of parts.keys())if(/^(arm|forearm|hand|shoulder)_(left|right)$/.test(id))skip.add(id)
  skip.add('prop_right');skip.add('cord_right')
 }
 const moveArms=dee?makeDeeArms(body,head,parts,bundle,fit):['skater','hoops','ace','nico','pip'].includes(role)?null:makeTownArms(key,body,parts,bundle,joints,fit)
 if(!moveArms)for(const side of [-1,1]){
  const end=side<0?'left':'right'
  const arm=parts.get('arm_'+end),fore=parts.get('forearm_'+end),hand=parts.get('hand_'+end)
  if(!arm)continue
  const z=torso.radius*(name==='Ace'?.56:arm.order>torso.order?1.02:.28)
  const shoulder=pivot(body,arm.origin.clone().setZ(z))
  if(name==='Ace'){
   // The folded upper arms start out in front of the chest. Bridge
   // that depth with a short rounded sleeve at each saved pivot.
   const sleeve=egg(shoulder,0xa694be,-side*2,0,-z*.55,9,8,z*.86,24)
   paintMesh(sleeve,163)
  }
  // The frog rests on a forearm carried in front of the shirt.
  const pilot=stock&&name==='Alien',support=frog&&side>0,restZ=pilot?56:support?torso.radius+4:z
  const elbow=pivot(shoulder,(fore||hand||arm).origin.clone().setZ(pilot?32:restZ))
  const wrist=pivot(elbow,(hand||fore||arm).origin.clone().setZ(restZ))
  arms.push({side,shoulder,elbow,wrist})
  for(const [id,o] of [['arm',shoulder],['forearm',elbow],['hand',wrist],['shoulder',shoulder]]){
   const p=parts.get(id+'_'+end)
   if(!p)continue
   // Fit only the empty arm. The parrot's perch, frog cradle and
   // puppet sleeve retain their individual sockets and grip drawings.
   const free=side<0?(frog||parrot):pony
   if(free&&fore&&hand&&['arm','forearm','hand','shoulder'].every(k=>unchanged(k+'_'+end))){
    const tag=side<0?222:223
    if(id==='arm'){
     const edge=elbow.position.clone().multiplyScalar(.74)
     paintMesh(egg(shoulder,paper,0,0,0,10),tag)
     paintMesh(rod(shoulder,paper,10,V(),edge,12,24),tag)
     paintMesh(rod(shoulder,0x241d17,12,edge.clone().multiplyScalar(.8),edge.clone().multiplyScalar(.89),12,24),tag)
     paintMesh(rod(shoulder,paper,5.3,edge,elbow.position,5.1,18),tag)
    }else if(id==='forearm'){
     paintMesh(rod(elbow,paper,5.1,V(),wrist.position,4.8,18),tag)
     paintMesh(egg(elbow,paper,0,0,0,5.2),tag)
    }else if(id==='hand'){
     const palm=group(wrist)
     palm.scale.set(-side,1,1.37)
     palm.rotation.y=side*.5
     syncPeople3.openHand(palm,tag)
    }
    joints.set(p.l.id,o)
    continue
   }
   if(stock&&role==='buyer'&&fore&&hand){
    const tag=side<0?222:223
    if(id==='arm'){
     const cuff=elbow.position.clone().multiplyScalar(.72)
     paintMesh(rod(shoulder,0xd67858,15,V(),cuff,17,24),tag)
     paintMesh(egg(shoulder,0xd67858,0,0,0,15),tag)
     paintMesh(rod(shoulder,0x241d17,17.3,cuff.clone().multiplyScalar(.88),cuff.clone().multiplyScalar(.94),17.3,24),tag)
     paintMesh(rod(shoulder,paper,6.4,cuff,elbow.position,6.2,24),tag)
    }else if(id==='forearm'){
     paintMesh(rod(elbow,paper,6.2,V(),wrist.position,5.5,24),tag)
     paintMesh(egg(elbow,paper,0,0,0,6.2),tag)
    }else if(id==='hand'){
     makeLinkedHand(wrist,tag,side,role,bundle,hand,fit)
    }
    joints.set(p.l.id,o)
    continue
   }
   if(stock&&role==='king'&&fore&&hand&&(id==='forearm'||id==='hand')){
    // Taper to the saved wrist. Keep the shared palm's own finger ink.
    const tag=side<0?222:223,fur=0x9b644a
    if(id==='forearm'){
     paintMesh(rod(elbow,fur,11.4,V(),wrist.position,6.8,24),tag)
     paintMesh(egg(elbow,fur,0,0,0,11.4),tag)
    }else{
     const palm=group(wrist),color=pigment(fur,tag)
     syncPeople3.openHand(palm,tag)
     palm.scale.set(-side*1.2,1.2,1.75)
     palm.rotation.set(0,side*.62,side*.19)
     palm.traverse(m=>{
      if(!m.isMesh)return
      const a=m.geometry.attributes.pigment.array
      for(let i=0;i<a.length;i+=4)a.set(color,i)
     })
    }
    joints.set(p.l.id,o)
    continue
   }
   if(pilot&&id!=='hand'){
    // The sleeve and forearm slope forward to the circular rim.
    const tag=side<0?222:223
    if(id==='arm'){
     const end=elbow.position.clone().multiplyScalar(.94)
     paintMesh(rod(shoulder,0xfff9ea,12,V(),end,13,26),tag)
     paintMesh(egg(shoulder,0xfff9ea,0,0,0,12),tag)
     paintMesh(rod(shoulder,0x467a78,13.3,end.clone().multiplyScalar(.78),end.clone().multiplyScalar(.84),13.3,26),tag)
    }else if(id==='forearm'){
     paintMesh(egg(elbow,0xfff9ea,0,0,0,5.6),tag)
     paintMesh(rod(elbow,0xfff9ea,5.6,V(),wrist.position,5.1,18),tag)
    }
    joints.set(p.l.id,o)
    continue
   }
   mount(fit(p,id==='hand'?.72:.94,null,o.userData.bind.z+(id==='shoulder'?2:0)),o)
   if(support&&id==='arm'){
    const pos=p.mesh.geometry.attributes.position
    for(let i=0;i<pos.count;i++){
     const f=clamp((arm.origin.y-pos.getY(i))/(arm.origin.y-fore.origin.y))
     pos.setZ(i,pos.getZ(i)+f*(restZ-z))
    }
   }
   joints.set(p.l.id,o)
  }
 }
 let level=0
 for(const [id,p] of parts){
  if(sculpt.has(id))continue
  if(name==='Alien'&&(id==='saucer'||id==='rim'))continue
  if(skip.has(id)||joints.has(id)||p.mesh||id==='shorts'&&!savedShorts||/^(shoe|leg)_/.test(id))continue
  const parent=p.l.parent
  const face=parent==='head'||/^(eye|ear|nose|mouth|hair|hat|muzzle|brow|mustache|tuft|glasses|whisker|lash|freckle|roof|chimney|smoke|horn|spike|top_fin|tail_fin|petals|ring|nest_bird|antenna|cap_patch|helmet_patch|headband_patch|flower_clip|postal_patch|bolt_patch|stars_|scar|nostrils|patch)/.test(id)
  const base=face?skull:torso
  const rear=p.order<base.order
  const floating=/^(ear|tuft|antenna|horn|spike|top_fin|tail_fin|petals|smoke|chimney|stars_|tail|power_cord|hair_back|ring_back)/.test(id)
  const limb=joints.get(parent)
  let target=limb||(face?head:body)
  let z=rear?-base.radius*.63:0,thick=.1,anchor=base
  if(id==='hair'&&rear){
   anchor=null;thick=.52;z=-base.radius*.65
  }else if(limb){
   anchor=null;z=limb.userData.bind.z+5;thick=.45
  }else if(id==='shorts'){
   anchor=null;z=-2;thick=.84
  }else if(floating||rear){
   anchor=null;thick=.54;z=(face?lead:0)-(rear?base.radius*.56:0)
  }else{
   z=.72+(++level)*.16
   if(/^(hat|headwear|hair|hair_back)$/.test(id)){
    anchor=null;z=lead+(id==='hat'?7:1);thick=1
   }else if(/^(cap_patch|postal_patch|helmet_patch|headband_patch|bolt_patch)$/.test(id)&&parts.get('hat')?.mesh){
    anchor=parts.get('hat');z=2
   }else if(/^(hair_front|roof|muzzle|satchel|prop|saucer|pon[y]|ring)$/.test(id))thick=.19
   if(/^(eye|nose|mouth|whisker)/.test(id)&&parts.has('muzzle'))z+=parts.get('muzzle').radius||0
  }
  if(stockHead&&role==='r19'&&id==='patch_strap')z=.33
  if(name==='Gus'&&/^eye_/.test(id)){anchor=skull;z=9;thick=.06}
  if((inspector||courier||(kit||spritz)&&stockHead)&&id==='mouth')z=.18
  if(stock&&role==='r10'&&id==='mouth')z=1.3
  if(id==='paint_spots'&&parts.get('apron')?.mesh){anchor=parts.get('apron');z=.84}
  if(id==='flower_clip'){anchor=skull;z=16;thick=.17}
  if(id==='petals'){anchor=null;thick=.85;z=lead-3}
  if(id==='waist_shirt'){
   anchor=null;thick=.24;z=plaid?0:torso.radius+18
  }
  if(id==='pony'){
   // The puppet cuff and the end of the carrying arm share a centre.
   z=pony&&limb?limb.userData.bind.z:torso.radius+39;thick=.92
  }
  if(pony&&limb&&id==='pony'){
   target=pivot(limb,p.origin.clone().setZ(z))
   target.rotation.y=.24
  }
  if(frog&&limb&&id==='frog'){
   z=limb.userData.bind.z+2;thick=.94
   target=pivot(limb,p.origin.clone().setZ(z))
   target.rotation.y=.81
  }
  if(parrot&&limb&&id==='prop'){z=limb.userData.bind.z+7;thick=.81}
  if(watch&&id==='prop_right'&&limb){
   // A solid strap wraps the wrist behind the saved watch face.
   const center=V(-1.35,10,0)
   const band=rod(limb,0x241d17,8.6,center.clone().add(V(.6,-6)),center.clone().add(V(-.6,6)),8.6,24)
   band.name='Watch strap'
   paintMesh(band,163)
   z=limb.userData.bind.z+9;thick=.28
  }
  if(id==='hair_front'&&name==='Cowboy'){
   anchor=null;thick=1.38;z=lead+skull.radius*.28
  }
  if(stockHead){
   // A standing curl, feather and chimney need thickness even when
   // the front paint is edge on. Keep each original pivot and drawing.
   if(role==='curly'&&id==='nest_bird'){
    anchor=null;z=lead+6;thick=1.24
   }
   if(role==='r23'&&id==='petals')thick=1.15
   if(role==='r2'&&parrot&&id==='prop'){
    thick=1.21
    z+=7
    target=pivot(limb,p.origin.clone().setZ(z))
    target.rotation.y=.73
   }
   if(role==='r17'&&id==='hair_front')thick=.93
  }
  if(id==='headwear'){anchor=skull;z=5;thick=.05}
  if(id==='hat'&&['Jo','Pip','Nico','Ace'].includes(name)){
   anchor=parts.get('hair')||skull;z=4;thick=.06
  }
  // Robot's original 41 × 78 drawing has a round light on a leaning stem.
  // Give it a round section in depth, keeping the saved base and bounce.
  if(role==='r7'&&id==='antenna'&&p.l.k==='pose-13e8498e23013266422d7596'&&!bundle.custom[p.l.k]){
   const seat=pivot(target,p.origin)
   seat.name=id
   const {m,f}=p
   const x=f.x+f.w*.5,y=f.y+f.h*20.5/78
   // Clear the front corners of the case even at the diagonal views.
   const tip=V(m.a*x+m.c*y,-m.b*x-m.d*y+.14*f.h,z)
   const radius=.47*f.w*hypot(m.a,m.b)
   townFabric.dye(rod(seat,0x241d17,radius*.24,V(0,0,z),tip),228)
   townFabric.dye(egg(seat,0xd66045,tip.x,tip.y,tip.z,radius,radius,radius,20),228)
   accents.push({id,target:seat})
   continue
  }
  fit(p,thick,anchor,z)
  if(plaid&&id==='waist_shirt'){
   // Both saved sides use this same plaid. Bend the whole fitted volume
   // around the belt and join the two halves at the hips.
   const pos=p.mesh.geometry.attributes.position
   const span=p.l.w*p.l.scale*.5
   for(let i=0;i<pos.count;i++){
    const u=(pos.getX(i)-p.origin.x)/span,angle=u*(1.12+.62*u*u)
    const d=pos.getZ(i)
    pos.setXYZ(i,p.origin.x+(44+d)*sin(angle),pos.getY(i),(torso.radius+3.25+d)*cos(angle))
   }
   const back=p.mesh.clone()
   back.name='Plaid back';back.rotation.y=PI
   mount({mesh:back},target)
  }
  if(id==='hat'&&['Gus','Cap Boy'].includes(name)){
   const r=skull.radius
   const visor=egg(head,name==='Gus'?0xf1bb40:paper,
    0,p.origin.y-skull.origin.y,lead+r*.93,r*.78,2.9,r*.63,32)
   visor.rotation.x=.09
  }
  if(/^(eye_left|eye_right|eye)$/.test(id)){
   target=pivot(target,p.origin);eyes.push(target)
  }else if(id==='mouth'){
   target=pivot(target,p.origin);mouth=target
  }else if(/^(antenna|tail|ear_|power_cord|smoke|flower_clip|tuft|prop$|nest_bird|frog|ring|spike)/.test(id)){
   target=pivot(target,p.origin);accents.push({id,target})
  }
  mount(p,target)
 }
 const business=(stock||cabinet)&&residentBusiness(role,root,body,head)
 const gesture=townActionClock(dee,spritz,!!business)
 // Dee's saved cord follows the player at its base and the moving
 // right headphone at its tip. Keep the authored loop between them.
 let followCord=dee?makeDeeCord(body,head,moveArms.cord):null
 const cord=parts.get('cord_right'),cups=parts.get('headwear')
 if(stock&&role==='dance'&&cord?.mesh&&cups?.mesh&&joints.has('hand_right')){
  const wrist=joints.get('hand_right')
  const plug=V(68,219,cups.zAt(68,219)-2).sub(head.userData.bind)
  const base=cord.origin.clone().setZ(wrist.userData.bind.z+5)
  const tip=base.clone().add(V(3,111,0)).sub(wrist.userData.bind)
  const shift=V(),m=cord.mesh.material
  m.uniforms.cordShift={value:shift}
  m.vertexShader='uniform vec3 cordShift;'+m.vertexShader.replace(
   'vec4(position,1.)','vec4(position+cordShift*smoothstep(113.,215.,position.y),1.)')
  followCord=()=>{
   wrist.updateWorldMatrix(true,false)
   head.updateWorldMatrix(true,false)
   wrist.worldToLocal(head.localToWorld(shift.copy(plug))).sub(tip)
  }
 }
 function pose(u,t,placed){
  // Timed accents keep the saved Stand untouched. The courier checks
  // the satchel, the inspector sizes you up and the cook sniffs the air.
  const g=streetGait(u,t,root.scale.x,116,182)
  const phase=gesture(g,u,t,placed)
  const still=u.act==='Rest',talk=u.act==='Talk',hop=u.act==='Hop'?max(0,1-((phase-.47)/.29)**2)*46:0
  // Bea takes a light, brisk step. Keep the common pavement clock
  // and contact trajectory so her feet still plant on the route.
  if(mail){
   g.rise*=1.14
   g.sway*=1.32
  }
  if(kit){
   // The same footfall clock drives the glance and the answering arm.
   g.phaseCheck=placed?(t*(u.castMotion?.speed??100)/(talk?150:300))%1:phase
   g.rise*=1.20
   g.sway*=1.15
  }
  const breath=still?0:sin(t*2.55)*(1-g.weight),chat=talk?sin(12*t):0
  const listen=still?0:(1-g.weight)*(.5+.5*sin(2.4*t-.55))**5
  body.position.set(hip.x+g.sway*2,hip.y+hop+g.rise*3+breath*1.15,0)
  body.rotation.set(g.lean,-.112*g.drive,g.roll)
  head.rotation.set(.042*chat+.03*g.rise,-.13*listen+.055*g.drive,.042*breath+.065*g.wave)
  if(kit){
   // A glance towards the other runner in profile. The complete face
   // and the cap move together and turn away again towards the back.
   const facing=cam.isOrthographicCamera?0:Math.atan2(cam.position.x-root.position.x,cam.position.z-root.position.z)
   const angle=facing-root.rotation.y
   g.offer=sin(2*angle)**2
   head.rotation.y+=(.54+.115*g.weight+.035*g.voice+.03*g.wave)*sin(angle)**3*ease((cos(angle)+.77)/.77)
   body.rotation.y+=.10*sin(2*angle)*(g.wave+.7*g.voice)
  }
  if(role==='pizza')g.phaseCheck=placed&&u.act==='Idle'?t*(u.castMotion?.speed??100)/300%1:phase
  if(role==='pizza'&&stockHead){
   const bearing=cam.isOrthographicCamera?0:Math.atan2(cam.position.x-root.position.x,cam.position.z-root.position.z)
   const angle=bearing-root.rotation.y
   head.rotation.y+=.31*sin(angle)**3*ease((cos(angle)+.8)/.8)
   // A quick look at his watch, a beat of worry, then back to work.
   const check=u.act==='Idle'?ease((g.phaseCheck-.26)/.16)*ease((.81-g.phaseCheck)/.15):0
   head.rotation.y+=.4*check
   head.rotation.x+=.34*check
   head.rotation.z-=.056*check
  }
  if(spritz){
   // Lean away to judge the wall, follow the rising stroke, then
   // give it a single satisfied nod. No spray until the mural reveal.
   const f=g.phaseCheck,stroke=ease((f-.39)/.18)
   const study=u.act==='Idle'?ease((f-.09)/.15)*ease((.86-f)/.13):0
   const nod=u.act==='Idle'?sin(PI*clamp((f-.65)/.16))**2:0
   const bearing=cam.isOrthographicCamera?0:Math.atan2(cam.position.x-root.position.x,cam.position.z-root.position.z)
   const angle=bearing-root.rotation.y
   g.offer=sin(2*angle)**2;g.profile=sin(angle)**2
   g.farPalm=max(0,-sin(2*angle))**2
   body.position.x+=2.5*g.sway-3.8*study
   body.position.y-=2.15*study+2.2*nod
   body.rotation.x-=.072*study
   body.rotation.z+=.031*study-.016*g.sway
   body.rotation.y+=.071*g.trace-.049*g.drive
   if(stockHead){
    head.position.y=neck.y+3.2
    head.rotation.z+=.052+.047*g.voice*sin(4*PI*phase)-.115*study+.055*g.trace*stroke
    head.rotation.y=.64*sin(angle)**3*ease((cos(angle)+.77)/.77)+.11*g.trace+.044*g.drive-g.profile*body.rotation.y
    head.rotation.x+=.029*g.drive+.12*nod+.077*g.trace*(1-2*stroke)
   }
  }
  if(name==='Alien'){
   // Keep the pilot seated through the glide. Only the craft banks.
   body.position.set(hip.x,hip.y+hop+4,0)
   body.rotation.set(.085+.037*g.runBlend,0,.023*g.weight*sin(t*2))
  }
  if(!still){
   // Look along the pavement as the weight moves from heel to toe.
   // Both eyes travel with the head, even through a side-on pass.
   if(skull!==torso){
    head.rotation.y+=(g.weight*.145*sin(g.phase*TAU-.6)+g.voice*.31*sin(t*2.7))*(spritz?.43:1)
   }
   const beat=listen*(1-g.weight)
   if(mail){
    // Check the delivery, then lift her gaze and greet the next door.
    const routePhase=placed?t*(u.castMotion?.speed??100)/300%1:phase
    const glance=u.act==='Idle'?ease((routePhase-.19)/.14)*(1-ease((routePhase-.46)/.16)):0
    const nod=u.act==='Idle'?sin(PI*clamp((routePhase-.61)/.24))**2:0
    head.rotation.x+=.31*glance-.075*nod-.06*g.wave
    head.rotation.y+=.41*glance-.125*g.wave
    head.rotation.z+=.09*nod+.105*g.wave-.042*g.sway
    // Give her greeting a small turn at the waist and keep her gaze
    // on the street as she passes, without changing the foot path.
    const bearing=cam.isOrthographicCamera?0:Math.atan2(cam.position.x-root.position.x,cam.position.z-root.position.z)
    const turn=bearing-root.rotation.y
    head.rotation.y+=.36*sin(turn)**3*ease((cos(turn)+.83)/.83)
    body.rotation.y+=.23*sin(2*turn)*(g.wave+.78*g.voice)-.055*g.drive
    // Offer the palm past the shoulder at an oblique greeting.
    g.offer=sin(2*turn)**2
    body.rotation.z+=.021*g.sway+.035*g.wave
   }
   if(kit){
    // After the two quick scratches, check whether the shoes are keeping up.
    const f=g.phaseCheck
    const look=u.act==='Idle'?ease((f-.47)/.16)*ease((.91-f)/.19):0
    const shrug=u.act==='Idle'?sin(PI*clamp((f-.33)/.45))**2:0
    const nod=talk?sin(TAU*f*2):0
    body.rotation.y-=.13*look+.055*g.drive
    body.rotation.z+=.052*shrug+.034*g.sway
    head.rotation.y+=.42*look+.074*g.wave
    head.rotation.x+=.10*shrug-.16*look+.085*nod-.046*g.drive
    head.rotation.z+=.115*look-.115*g.voice+.048*nod-.053*g.sway
   }
   if(name==='Inspector')head.rotation.z-=beat*.17
   if(name==='Sal')head.rotation.x-=beat*(.17+.052*sin(13*t))
   if(name==='Windy Hat')body.rotation.z+=.033*sin(3*t)
   if(name==='Robot')head.rotation.y=Math.round(head.rotation.y*14)/14
   if(name==='Dog')head.rotation.z+=beat*.21
   if(name==='Alien')body.position.y+=3.6*sin(2*t)
   if(name==='Gus')head.rotation.x+=.12*beat
  }
  if(stock&&sharedWearer){
   head.position.z=neck.z-7*g.wave
   head.rotation.x-=.07*g.wave
  }
  if(dee){
   // Let Dee look towards the listener as he goes by. All of the face,
   // hair and headphones turn as one assembly about the neckline.
   const bearing=cam.isOrthographicCamera?0:Math.atan2(cam.position.x-root.position.x,cam.position.z-root.position.z)
   const turn=bearing-root.rotation.y
   const glance=sin(turn)**3*ease((cos(turn)+.78)/.78)
   head.position.z=14
   head.rotation.y+=.56*glance
   g.offer=sin(2*turn)**2
   head.rotation.z-=.038
   // A toe finds the rhythm. The shoulder and the listening nod follow
   // in succession while the same two soles continue to meet the ground.
   const f=phase
   const pause=u.act==='Idle'?ease(f/.14)*ease((1-f)/.14):0
   const beat=(delay)=>pause*(.5-.5*cos(TAU*(4*f-delay)))**2
   const dip=beat(0),answer=beat(.16),nod=beat(.32)
   const listenIn=pause*ease((f-.24)/.14)*ease((.80-f)/.19)
   head.rotation.y-=.30*glance*g.listen
   g.tap=.60*dip
   body.position.x+=-3.6*listenIn+2*g.sway
   body.position.y+=-5.8*dip+.4*g.rise
   body.rotation.z+=.049*answer+.021*g.sway-.036*g.wave
   body.rotation.y+=.084*answer-.066*g.drive
   head.rotation.z+=.075*listenIn+.03*answer-.05*g.sway+.051*g.wave
   head.rotation.x+=.125*nod-.035*listenIn-.052*g.wave+.038*g.drive
   head.rotation.y+=.045*g.wave-.058*g.drive
  }
  if(business)business(u,g,t,phase)
  if(delivery)delivery(g,hop)
  legs(g,t,hop)
  if(moveArms&&(role==='r9'||role==='r15'||role==='kid')){
   // Let the head counterbalance the reach, opening a little space
   // between the fingertips and the lower curls.
   head.rotation.z-=g.wave*(kit?-.18:role==='r9'?.28:.19)
   head.rotation.x-=g.wave*(kit?.07:.16)
  }
  if(moveArms)moveArms(g,t,u,hop)
  for(const {side,shoulder,elbow,wrist} of arms){
   const carrying=(side<0&&name==='Cowboy')||(side>0&&(frog||parrot||['Gus','Dee'].includes(name)))
   const wave=(side===(frog||parrot||['Gus','Dee'].includes(name)?-1:1)?g.wave:0)
   if(name==='Alien'){
    shoulder.rotation.set(0,0,.48*wave)
    if(business)shoulder.rotateOnWorldAxis(V(0,1,0),-.94*wave)
    elbow.rotation.z=(1.07+.17*sin(t*11))*wave
    wrist.rotation.z=wave*(.4+.2*sin(t*11))
    continue
   }
   if(name==='Dee'&&side<0){
    // This arm already bends up to the ear cup in the saved Stand.
    shoulder.rotation.set(-.08*g.drive,0,-.16*wave)
    elbow.rotation.set(0,0,wave*(.75+.12*sin(t*11)))
    wrist.rotation.z=.28*wave*sin(t*11)
    continue
   }
   if(name==='Ace'){
    // Unfold toward the face from the crossed forearms and wave at
    // the wrist. An outward turn would pull the elbow past the sleeve.
    shoulder.rotation.set(-.16*g.drive,0,side*(.06*breath+.36*wave))
    elbow.rotation.set(-.08*g.runBlend,0,-1.69*wave)
    wrist.rotation.z=wave*.29*sin(t*11)
    continue
   }
   if(carrying){
    shoulder.rotation.set(-side*.12*g.drive,pony?.12+1.04*g.presentSide+.15*g.answer:0,side*(.03*breath+.002*hop))
    elbow.rotation.set(-.09*g.runBlend,0,side*.05*chat)
    if(pony)shoulder.rotation.z+=.31*g.presentSide
    wrist.rotation.z=.05*breath
    continue
   }
   shoulder.rotation.set(-side*g.drive*(.6+.29*g.runBlend),0,side*(.046*breath+.014*hop+.98*wave))
   elbow.rotation.set(-g.runBlend*.86-.16*g.weight,0,side*(wave*(1.35+.21*sin(t*11))+.15*chat))
   wrist.rotation.z=wave*.32*sin(t*11)
   if(business&&wave){
    const reach=g.presentSide*wave
    shoulder.rotation.z-=side*.24*wave
    elbow.rotation.z-=side*.33*reach
    shoulder.rotateOnWorldAxis(V(0,1,0),-side*(.38+.87*g.presentSide)*wave)
   }
   if(stock&&role==='buyer'){
    shoulder.position.z=shoulder.userData.bind.z+wave*19
    if(wave){
     shoulder.rotation.z+=.28*wave
     elbow.rotation.z-=.44*wave
     wrist.rotation.z+=.13*wave
     shoulder.rotateOnWorldAxis(V(0,1,0),-1.08*wave)
    }
    wrist.rotation.order='ZXY'
    wrist.rotation.y=side*2.59*ease(clamp(wave/.72))
   }
  }
  if(followCord)followCord(g)
  for(const eye of eyes)eye.scale.y=still?1:1-.92*max(0,1-abs(t%3.72-2.4)/.078)
  if(smile){
   const f=g.phaseCheck
   const pleased=u.act==='Idle'?ease((f-.61)/.11)*ease((.91-f)/.13):0
   smile(talk,chat,pleased)
  }
  if(skull.chin)skull.chin.position.y=talk?-3.6*chat:0
  if(roundFace&&role==='r12'&&mouth)mouth.rotation.x=talk?.135+.10*chat:0
  else if(mouth)mouth.scale.y=talk?1.25+.49*chat:1
  for(const {target,id} of accents){
   const sign=/left/.test(id)?-1:1
   target.rotation.z=still?0:sign*(.05*breath+.06*g.drive+.003*hop)
   if(!business)continue
   if(id==='nest_bird'||id==='prop'||id==='frog')target.rotation.z-=.16*g.answer
   if(id==='smoke')target.rotation.z+=.21*g.answer
   if((role==='r3'||role==='r0')&&id==='ear_left')target.rotation.z+=.20*g.answer
  }
 }
 world.add(root)
 return {root,pose,baseline:397,performance:{body,head,legs,eyes,mouth,accents,listen:dee?moveArms:null,iris:role==='r24'?head.getObjectByName('eyes'):null,arms:moveArms?.joints||arms,after:followCord}}
}

// Reuse the crossing's two real shoe openings. A transfer moves the
// character, while the gameplay shoes continue to own the stride.
function fitBorrower3(h,u){
 const {root,performance:rig}=h,wear=u.wear3
 if(!rig?.legs?.rideLegs)return
 const join=wear?.join??(wear?.feet?1:0)
 const collars=cuffBlend(join)?(h.collars??=[V(),V()]):null
 if(collars){
  for(let i=0;i<2;i++)gran.shoeOpening(i,collars[i],root)
 }
 root.userData.borrowedShoes=collars
 root.userData.shoeJoin=join
 // Restore the full-scale shoe before solving the next stride, including
 // the frame when this model is returned to the neighborhood pool.
 for(const l of rig.legs.rideLegs){
  if(l.freeScale)l.shoe.scale.copy(l.freeScale)
  if(join)l.freeScale??=l.shoe.scale.clone()
  else l.freeScale=null
  l.shoe.visible=personalShoeSize(join)>.12
  // One pair of socks at a time. The player's fitted cuff takes over
  // at contact and the departing character gets their own print back.
  if(l.sockPieces){
   const equipped=join&&globalThis.WARDROBE?.socks
   for(const piece of l.sockPieces)piece.visible=l.shoe.visible||!equipped||equipped==='none'
  }
 }
 if(wear?.pack&&!h.pack){
  h.pack=group(rig.body,0,32,-36)
  paintMesh(egg(h.pack,0xefb640,0,0,0,30,38,16),174)
  paintMesh(box(h.pack,ink,0,-6,-15,37,3,3),175)
 }
 if(h.pack)h.pack.visible=!!wear?.pack
 const n=wear?.parcels||0
 if(n&&!h.load){
  const hand=rig.arms?.find?.(arm=>arm.side>0)?.wrist
  h.load=group(hand||rig.body,hand?0:65,hand?0:10,hand?0:38)
 }
 if(h.load){
  while(h.load.children.length<n){
   const parcel=group(h.load,0,13+26*h.load.children.length,0)
   paintMesh(box(parcel,0xd3a56e,0,0,0,54,25,38),177)
   paintMesh(box(parcel,paper,0,8,0,10,11,40),178)
  }
  h.load.children.forEach((child,i)=>child.visible=i<n)
 }
}

// The mission owns the ball trajectory. Fit the same linked arm used at
// handlebars to the release point, retaining the player's own palm.
function performanceProps3(h,u,t){
 const wear=u.wear3,rig=h.performance
 if(!rig?.arms)return
 const target=h.handTarget??=V()
 let arm
 if(wear?.wrist){
  h.root.updateWorldMatrix(true,false)
  h.root.worldToLocal(target.copy(wear.wrist))
  arm=rig.arms.find(a=>a.side===(target.x<0?-1:1))
 }else if(wear?.mic){
  arm=rig.arms.find(a=>a.side===-1)
  target.set(-87,205+4*(wear.downbeat||sin(t*6)),72)
 }else if(wear?.pizzas){
  arm=rig.arms.find(a=>a.side===1)
  target.set(69,125,68)
 }
 if(arm?.wrist&&arm.elbow&&arm.shoulder){
  poseRide3.reach(arm,rig.body,target.x,target.y,target.z,true)
  h.heldArm=arm
  if(wear.mic&&!h.mic){
   const mic=h.mic=group(h.root,0,0,0)
   mic.name='Royal microphone'
   const hand=group(mic,0,-2,-3)
   hand.scale.set(1.12,1.15,.95)
   syncPeople3.gripHand(hand,222)
   hand.traverse(m=>{
    if(!m.isMesh)return
    const colors=m.geometry.attributes.pigment?.array
    if(colors)for(let i=0;i<colors.length;i+=4)colors.set(pigment(0x9b644a,222),i)
   })
   paintMesh(rod(mic,0x63565a,4,V(0,-26,0),V(0,17,0),6),210)
   paintMesh(egg(mic,0xb5aba3,0,22,0,12,13,12),211)
   paintMesh(rod(mic,ink,12,V(0,20,0),V(0,23,0)),212)
  }
  if(wear.pizzas&&!h.trays){
   h.trays=group(h.root,0,0,0)
   for(let i=0;i<2;i++){
    const tray=group(h.trays,0,19*i,0)
    paintMesh(box(tray,0xfff3d6,0,0,0,105,16,78),212)
    paintMesh(box(tray,0xc95539,0,6,0,108,4,80),213)
   }
  }
 }
 if(h.mic){
  h.mic.visible=!!wear?.mic
  if(arm&&h.mic.visible){arm.wrist.visible=false;h.hiddenHand=arm.wrist}
  h.mic.position.copy(target)
  h.mic.rotation.z=u.act==='Talk'?-.48:-.72
 }
 if(h.trays){
  h.trays.visible=!!wear?.pizzas
  h.trays.position.copy(target);h.trays.position.y+=12
  h.trays.children.forEach((tray,i)=>tray.visible=i<wear?.pizzas)
 }
}

// Resolve named models by identity. Reordering the Studio list must never
// change which renderer a character uses. Discard fits on a new Playtest.
const syncTown3=(()=>{
 const keys=new Map(Object.entries(castRoles).filter(([,id])=>!(/^(?:ballmouse|capbird|b\d+|r(?:3[3-9]|[45]\d|6[0-2]))$/.test(id))).map(([k,id])=>[id,k]))
 syncTown3.parts=[...keys.values()]
 const pool=new Map(),hidden=new Map(),failed=new Set()
 let rigs,images,solver
 function syncTown3(t,active){
  for(const [src,mask] of hidden)src.layers.mask=mask
  hidden.clear()
  for(const slots of pool.values()){
   for(let i=0;i<slots.used;i++)slots[i].root.visible=false
   slots.used=0
  }
  if(!active||!solver)return false
  function show(src,key,size){
   if(!key||!rigs?.[key]?.views?.front||hidden.has(src)||
      !castSourceVisible(src)||(images.modelReady||images.ready)?.(key)===false)return
   const at=src.getWorldPosition(V())
   const u=src.userData,donor=u.reader&&keys.get(readerBody3(u.reader))
   if(donor&&(images.modelReady||images.ready)?.(donor)===false)return
   const catie=u.sodaKid===1&&key===keys.get('r15')
   const slot=catie?key+'#catie':u.reader?key+'#reader'+u.readerId:key
   if(failed.has(slot))return
   if(!pool.has(slot))pool.set(slot,Object.assign([],{used:0}))
   const slots=pool.get(slot)
   try{
    const h=slots[slots.used]??=makeTown3(key,rigs[key],images,solver,catie)
    h.root.visible=false
    h.root.position.copy(at)
    if(u.wear3?.anchor)h.root.position.copy(u.wear3.anchor)
    else if(u.wear3?.feet)h.root.position.set(P.x,P.y+.105,P.z)
    h.root.scale.setScalar(size)
    h.root.rotation.y=Math.atan2(u.hx??0,u.hz??1)
    if(u.wear3||h.wearing||isRide3(u.act)||!holdCastPose(h.root,src,t)){
     if(u.wear3||h.wearing)fitBorrower3(h,u)
     h.wearing=!!u.wear3
     h.releaseRide?.()
     if(h.hiddenHand){h.hiddenHand.visible=true;h.hiddenHand=null}
     if(h.heldArm){h.heldArm.shoulder.scale.setScalar(1);h.heldArm=null}
     h.pose(u,t,!!u.actorHeight)
     if(u.wear3||h.mic||h.trays)performanceProps3(h,u,t)
     if(isRide3(u.act))poseRide3(h,src,u,t,size)
     if(u.reader)poseReader3(h,src,u,t,size,role=>makeTown3(keys.get(role),rigs[keys.get(role)],images,solver))
    }
    globalThis.WEATHER?.shoeFinish?.cast?.(src,h.root)
    const {stanceWidth,soleLift}=h.root.userData
    u.modelSpan=(stanceWidth||0)*size
    u.profileSpan=h.root.userData.profileWidth*size
    u.modelLift=Number.isFinite(soleLift)?Math.max(0,soleLift)*size:0
    if(src.pickup&&src.chaseBall){
     const ball=src.chaseBall
     const grip=h.grip||h.root
     grip.updateWorldMatrix(true,false)
     const palm=grip.localToWorld(h.grip?V(0,-13,0):V(70,150,54))
     palm.y-=src.chaseRadius
     if(u.dribbling){
      // Follow the hand at the apex and release into a parabolic bounce.
      // Blend out the running arm's sideways swing before ground contact.
      const drop=u.bounce*u.bounce
      ball.position.copy(palm).lerp(V(u.bounceX,u.bounceY,u.bounceZ),drop)
     }else{
      palm.y=max(palm.y,src.pickup.y)
      ball.position.copy(src.pickup).lerp(palm,ease(clamp(u.catchAge/.32)))
     }
    }
    h.root.visible=true;slots.used++
    hidden.set(src,src.layers.mask);src.layers.mask=0
   }catch(e){
    failed.add(slot)
    if(slots[slots.used])slots[slots.used].root.visible=false
    console.warn('Using saved art for',slot,e)
   }
  }
  const runner=globalThis.INTRO?.chaseRunner
  if(runner)show(runner,keys.get('nico'),runner.userData.size)
  for(const src of placed3){
   const u=src.userData
   const unit=u.sodaKid?src.scale.x/400:u.modelUnit3||u.actorHeight*1.35/480
   show(src,keys.get(u.modelRole3||u.neighborRole),unit)
  }
  return hidden.size>0
 }
 syncTown3.setup=(r,i,s)=>{
  for(const slots of pool.values())for(const h of slots){
   h.root.parent?.remove(h.root)
   h.root.traverse(m=>{
    m.geometry?.dispose()
    for(const mat of [m.material].flat())if(mat){mat.map?.dispose();mat.dispose()}
   })
  }
  pool.clear();failed.clear()
  rigs=r;images=i;solver=s
 }
 return syncTown3
})()
