// Character Development clips are absolute poses over the saved Stand.
// Time is in seconds. The keys are on a 12 fps exposure sheet, independent
// of the display cadence. 0 and the closing frame are both neutral.
// y/p/z = gaze, nod and cant. b/s/t = torso pitch, lean and twist.
// l/r spread, f/g reach, c/d flex and w/v flick, paired by screen side
// in Front. h = lift, a/e = individual shoes, n = knee bend, i = blink,
// m = smile, k = the character's own secondary accent.
const storyTracks=new Map()
function storySample(score,t){
 let keys=storyTracks.get(score)
 if(!keys){
  const rest=Object.fromEntries(Array.from('ypzbstlrfgcdwvhaenimk',k=>[k,0]))
  keys=[[0,rest]]
  for(const key of score[2].split(';')){
   const [frame,values]=key.split(':'),pose={...rest}
   for(const pair of values.trim().split(/\s+/))if(pair)pose[pair[0]]=Number(pair.slice(1))
   keys.push([Number(frame),pose])
  }
  storyTracks.set(score,keys)
 }
 const end=keys[keys.length-1][0],at=(Math.max(0,t)*12+1e-7)%end
 let index=1
 while(keys[index][0]<at)index++
 const [start,a]=keys[index-1],[stop,b]=keys[index]
 const span=stop-start,u=(at-start)/span,p={}
 // Lead a change of direction with the eyes. Let the weight arrive next
 // and the wrist, crest or hat finish the arc. Short runs of two or three
 // exposures stay on the authored count. Long moves keep a readable hold.
 const room=Math.min(1,Math.max(0,(span-3)/4))
 function curve(delay,finish){
  const q=clamp((u-room*delay)/(1-room*(delay+finish)))
  return q*q*(3-2*q)
 }
 const eyes=curve(0,.29),weight=curve(.075,.17),tips=curve(.19,.025)
 for(const k in a){
  const blend='ypi'.includes(k)?eyes:'kwv'.includes(k)?tips:weight
  p[k]=a[k]+(b[k]-a[k])*blend
 }
 // A small ballistic arc instead of a soft ease at takeoff and contact.
 if(!a.h||!b.h)p.h=a.h? a.h*(1-u*u):b.h*u*(2-u)
 p.seconds=at/12
 return p
}
// A single display stage can render all directions and clips out of order.
// Save just the affected joints and restore before *any* subsequent draw,
// including classic actions and changes of subject.
const savedJoints=new WeakMap()
let priorStory=null
function restoreStory(){
 clearFright()
 if(activeVisitor){activeVisitor.visible=false;activeVisitor=null}
 if(!priorStory)return
 for(const {joint,position,rotation,scale} of priorStory){
  joint.position.copy(position);joint.quaternion.copy(rotation);joint.scale.copy(scale)
 }
 priorStory=null
}
function townNodes(h){
 const {body,head,eyes,mouth,arms,accents=[]}=h.performance
 const {iris}=h.performance
 const nodes=[h.root,body,head,...eyes,mouth,iris,iris?.userData.tracker,...accents.map(a=>a.target)]
 for(const a of arms)nodes.push(a.shoulder||a.start,a.elbow,a.wrist)
 return nodes.filter(Boolean)
}
function performStory(id,h,score,t,index){
 let saved=savedJoints.get(h)
 if(!saved){
  const targets=h.performance?townNodes(h):familyNodes(id,h)
  saved=Array.from(new Set(targets),joint=>({joint,position:V(),rotation:new T.Quaternion(),scale:V()}))
  savedJoints.set(h,saved)
 }
 priorStory=saved
 for(const {joint,position,rotation,scale} of saved){
  position.copy(joint.position);rotation.copy(joint.quaternion);scale.copy(joint.scale)
 }
 const p=storySample(score,t)
 if(h.performance)townBeat(id,h,p,index)
 else familyBeat(id,h,p,p.seconds,index)
}
function townBeat(id,h,p,index){
 const {body,head,eyes,mouth,arms,accents=[],legs,after}=h.performance
 const flying=id==='r18'
 // Work in drawing space up to the sole. Never move the camera or resize
 // the head to sell a gesture. The leg solver follows the tilted pelvis.
 h.root.position.y+=p.h*(flying?47:35)*h.root.scale.y
 // Drop the hips into the loaded leg. The ankle positions remain in
 // world space, so the existing two-link solver supplies the squash.
 const load=Math.max(p.n,.42*p.b,.21*Math.abs(p.s))
 body.position.y-=flying?0:Math.min(18,body.position.y*.23)*load
 body.position.x+=10*p.s
 body.rotation.x+=.36*p.b
 body.rotation.z-=.277*p.s
 body.rotation.y+=.51*p.t
 head.rotation.x+=.395*p.p
 const iris=h.performance.iris
 if(iris?.userData.tracker){
  iris.scale.y*=1-.84*p.i
  const pupil=iris.userData.tracker
  pupil.position.x+=7*p.y
  pupil.position.y-=4.8*p.p
  pupil.position.z-=1.1*p.y*p.y
 }
 head.rotation.y+=(iris&&index===0?.32:.76)*p.y
 if(id==='r21'){
  // Screen has no separate head or hands. Lead with the whole cabinet.
  body.rotation.y+=.54*p.y
  body.rotation.x+=.28*p.p
  body.rotation.z-=.24*p.z
  body.position.y+=3*(p.f+p.g)-5*p.d
 }
 if(id==='r13')body.rotation.y-=.22*(p.f+p.g)
 head.rotation.z-=.38*p.z
 for(const eye of eyes)eye.scale.y*=1-.93*p.i
 if(mouth)mouth.scale.y*=1+.67*p.m
 for(const {target,id:key} of accents){
  const sign=/right/.test(key)?-1:1
  target.rotation.z+=sign*p.k*(key==='tail'?.48:.24)
  target.rotation.x+=.1*p.k
  if(id==='r21'){
   const cord=key==='power_cord'
   target.rotation.z+=cord?.46*p.g+.32*p.r:sign*(.18*p.r+.19*p.d)
   target.rotation.x+=cord?-.42*p.g:.24*p.f
  }
 }
 // The headphone tap already solves its elbow against the moving pad.
 // Use that reach for Dee and keep the opposite arm free to count.
 const listening=id==='dance'&&index===0&&h.performance.listen
 if(listening)listening({weight:0,runBlend:0,drive:0,wave:0,listen:clamp(p.c*1.5)},0,{act:'Rest'},0)
 for(const a of arms){
  const side=a.side??a.s,positive=side>0
  if(listening&&side<0)continue
  const shoulder=a.shoulder||a.start,{elbow,wrist}=a
  const open=positive?p.r:p.l,reach=positive?p.g:p.f
  const curl=positive?p.d:p.c,flick=positive?p.v:p.w
  // Keep the carrying wrist on its existing chain. A puppet, frog and
  // hose travel with their grips even when their owner turns away.
  const carry=positive?['gus','r4','r2'].includes(id):id==='r17'
  if(id==='r17'&&!positive){
   // The pony is attached to the forearm, below the hand pivot.
   shoulder.rotateY(-.55*open-.12*Math.abs(flick))
   shoulder.rotateZ(.57*open+.12*Math.abs(flick))
   elbow.rotateX(-.24*open)
   elbow.rotateZ(.18*flick-.28*open)
   continue
  }
  if(id==='mail'&&index===3&&positive&&a.upper){
   // Bea knocks twice with the same palm. Open the crook of the
   // elbow in front of the bag, showing the full run of the fingers.
   const ready=ease(reach/.43),hit=ease((reach-.44)/.45)
   const down=V(0,-1,0)
   const aim=(x,y,z)=>new T.Quaternion().setFromUnitVectors(down,V(x,y,z).normalize())
   const upper=aim(.57,-.84+.38*hit,.48+.22*hit)
   const lower=aim(.33+.21*hit,.85-.39*hit,.45+.4*hit)
   const palm=aim(.29+.34*hit,.94-.28*hit,.39+.41*hit)
   palm.multiply(new T.Quaternion().setFromAxisAngle(down,.5))
   shoulder.quaternion.slerp(upper,ready)
   elbow.quaternion.slerp(upper.invert().multiply(lower),ready)
   wrist.quaternion.slerp(lower.invert().multiply(palm),ready)
   continue
  }
  const share=carry?.43:1
  const out=Math.max(0,open),forward=Math.max(0,reach)
  const swing=1.56*out+.18*Math.min(open,0)+.18*forward
  const turn=.67*forward+.42*curl+.16*out
  const q=new T.Quaternion().setFromEuler(new T.Euler(-reach*1.06*share,-side*turn*share,side*swing*share,'YXZ'))
  shoulder.quaternion.premultiply(q)
  elbow.rotateX(-share*(1.52*curl+.26*forward))
  elbow.rotateZ(side*share*(.75*out-.28*curl))
  // Give the astronaut a little daylight under the visor.
  if(id==='r13')shoulder.rotateZ(side*.48*(forward+.5*curl))
  wrist.rotateZ(.71*flick)
  wrist.rotateY(-side*.24*curl)
 }
 const support={phase:0,weight:0,run:false,travel:0,drive:0,performance:p}
 legs(support,0,0)
 if(after)after(support)
}
