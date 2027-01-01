/* Laces • A pair of empty, articulated high-tops.
   Shoe space is heel to toe along X. Z points toward the player's right. */
globalThis.HighTops=(()=>{
const {sin,cos,atan2,sqrt,PI,abs,min,max,pow,floor,round}=Math, TAU=2*PI
const clamp=(x,a=0,b=1)=>min(b,max(a,x)), smooth=x=>(x=clamp(x),x*x*(3-2*x))
const lerp=(a,b,t)=>a+(b-a)*t, mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t))
const V=(a,b)=>a.map((v,i)=>v-b[i]), add=(a,b)=>a.map((v,i)=>v+b[i])
const mul=(a,k)=>a.map(x=>k*x),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const norm=a=>mul(a,1/(Math.hypot(...a)||1))
const ink=0x2a201a, bone=0xfff8e8, rubber=0xfff9eb, lace=0xfffdf2, gold=0xffdb42,tan=0xc3a076
const signed=(x,p)=>Math.sign(x)*pow(abs(x),p)
function spline(pts,t){
 let q=clamp(t)*(pts.length-1),i=min(pts.length-2,floor(q)),u=q-i
 let a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(pts.length-1,i+2)]
 return b.map((k,j)=>k+u*(c[j]-a[j]+u*(2*a[j]-5*k+4*c[j]-d[j]+u*(3*k-3*c[j]+d[j]-a[j])))*.5)
}
function build(blend){
 const points=[],facets=[],pieces=[]
 let wiggle=0
 function mesh(name,color,nu,nv,fn,seam=0){
  const base=points.length/5,k=pieces.length
  pieces.push({name,color,seam})
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
   let [x,y,z]=fn(i/nu,j/nv)
   points.push(x,y,z,wiggle,i/nu)
   if(i*j){let n=base+i*(nv+1)+j;facets.push(n-nv-2,n-1,n,k,n-nv-2,n,n-nv-1,k)}
  }
 }
 function pipe(name,color,r,fn,n=18,seam=0,m=7){
  let last
  const rows=[]
  for(let i=0;i<=n;i++){
   const t=i/n,dir=norm(V(fn(min(1,t+.0005)),fn(max(0,t-.0005))))
   const right=norm(cross(dir,last||(abs(dir[1])>.85?[0,0,1]:[0,1,0]))),up=norm(cross(right,dir));last=up
   rows.push([fn(t),right,up])
  }
  mesh(name,color,n,m,(t,v)=>{
   const [o,a,b]=rows[round(t*n)],w=v*TAU
   return add(o,add(mul(a,r*cos(w)),mul(b,r*sin(w))))
  },seam)
 }
 function ball(name,c,pos,rx,ry,rz,mark=0){
  mesh(name,c,8,14,(u,v)=>add(pos,[rx*sin(u*PI)*cos(v*TAU),ry*cos(PI*u),rz*sin(u*PI)*sin(v*TAU)]),mark)
 }
 function dashed(fn,count,thickness=.83,take=.59){
  for(let i=0;i<count;i++)pipe('Stitch',ink,thickness,t=>fn((i+t*take)/count),3,0,5)
 }
 // Design coordinates follow the idle ink at one unit per pixel, Y from ground.
 // Keep the original heel / toe pivots for the articulated step.
 const origin=112
 function sole(a,long=blend){
  const x=109*signed(cos(a),.73),z=(long?48:54)*signed(sin(a),.81)*(1-.115*Math.exp(-((x+14)**2)/1480)+.042*x/109)
  return [x,z]
 }
 const bell=(x,c,r)=>Math.exp(-(((x-c)/r)**2))
 // The blended high-top has a long, low forefoot, a
 // thinner band, flatter waist and a short turn-up ahead of the toe.
 const edge=blend?x=>36+15*bell(x,-66,82)+8*smooth((x-66)/45)-3*smooth((-x-96)/13):x=>53+28*bell(x,-67,83)+9*smooth((x-69)/44)-7*smooth((-x-93)/17)
 const rise=blend?x=>3+6.1*bell(x,-65,76)+10*smooth((x-64)/45)+4*smooth((-x-100)/9):x=>4+13.3*bell(x,-71,67)+5*smooth((x-73)/37)+3*smooth((-x-100)/9)
 // Add forefoot length before drawing seams, vents and eyelets. That
 // way the small details keep their diameter and the toe still rounds off.
 const extend=(x,long=blend)=>long?39*smooth((x-53)/48):0
 function band(a,v,d=1){
  const [x,z]=sole(a)
  return [x*d+extend(x)+smooth((x-28)/81)*(-1.7+(blend?8.7:10.78)*sin(v*PI)**.65-2.9*v*v),rise(x)+v*(edge(x)-rise(x)),z*d]
 }
 const rows=[[0,.944],[.042,.976],[.14,.996],[.3,1],[.6,1],[.92,.994],[1,.973]]
 mesh('Rubber midsole',rubber,rows.length-1,80,(u,v)=>band(TAU*v,...rows[round(u*(rows.length-1))]))
 function gumPoint(u,v,long=blend){
  const [x,z]=sole(v*TAU,long)
  return [x*.944*u+extend(x,long)*u-1.7*smooth((x*u-28)/81),lerp(1.5*smooth((x*u-44)/65),rise(x),u**5),z*.944*u]
 }
 mesh('Gum sole',tan,18,80,gumPoint,1)
 // Outsole edges in (across, forward) order for the original drawing
 // and the long-toe model. Share the actual gum geometry with gameplay.
 const soleRims=[false,true].map(long=>{
  const edges=[]
  for(let i=0;i<80;i++){
   const [x,,z]=gumPoint(1,i/80,long),[x1,,z1]=gumPoint(1,(i+1)/80,long)
   edges.push(z,x,z1,x1)
  }
  return edges
 })
 pipe('Sole edge',ink,blend?1.86:2.6,t=>band(t*TAU,0,.944),88)
 pipe('Sole piping',ink,blend?2.45:3.1,u=>band(u*TAU,.992,.983),88)
 const cap=blend?1.006:1.07
 pipe('Foxing stripe',ink,blend?2.36:3.2,u=>band(cap+u*(TAU-2*cap),.53,1),64)
 for(const side of [-1,1]){
  pipe('Toe bumper edge',ink,2.5,t=>band(side*(cap-.05*t),t,1.01-.064*pow(1-t,13)-.028*pow(t,9)),12)
 }
 for(const row of (blend?[.767]:[.735,.853]))dashed(t=>band((t*2-1)*.935,row,.998),19,.79,.58)
 // Each cross section controls the heel, tongue, half width, two heights
 // and curvature. The back narrows into the heel before it rolls over the rim.
 const last=blend?[
  [7,218,45.3,46,48,.73],[8,209,45.7,58,57,.74],[10,200,45.3,68,61,.77],
  [12,182,44.5,79,66,.83],[16,162,43.1,91,75,.86],[19,145,42,108,87,.93],
  [21,132,40.5,124,105,.97],[21,121,40.5,144,129,.99],[20,115,41,161,149,1],[20,112,42.5,176,175,1]
 ]:[[7,220,51,73,61,.73],[7,213,51,90,72,.74],[10,202,50,101,80,.77],
  [12,190,49,110,84,.81],[17,172,48,124,96,.86],[22,163,46,140,116,.93],
  [27,160,45,160,146,.97],[28,156,45,186,179,.99],[27,150,46,213,207,1],[29,148,47,226,232,1]]
 function canvas(t,a,offset=0){
  const [bk,fr,r,yb,yf,e]=spline(last,t)
  const w=signed(cos(a),e),v=signed(sin(a),t<.45?.81+t*.37:.977)
  const x=lerp(bk,fr,(w+1)/2)-origin,q=1-.10*bell(x,-14,38)*clamp(1-t*2.5)+.034*x/109
  const lip=blend?10.5*bell(x,-70,29)-4*bell(x,-23,19)-4*bell(x,-90,9):15.53*bell(x,-52,35)-6*bell(x,14,24)-3*bell(x,-84,7)
  let y=lerp(yb,yf,(w+1)/2)+lip*smooth((t-.7)/.3)
  if(t<.117)y=lerp(edge(x)-3.1,y,t/.117)
  // Sink the lacing channel between the quarters and leave raised facings.
  const throat=smooth((w-.894)/.09)*smooth((t-.19)/.16)*(1-smooth((t-.85)/.11))
  const ledge=smooth((w-.76)/.105)*(1-smooth((w-.88)/.055))*smooth((t-.27)/.2)
  return [x+extend(x)+cos(a)*offset-(blend?7.85:9.8)*throat+3.05*ledge,y-2.4*throat*(1-smooth((t-.31)/.25)),v*r*q+sin(a)*offset]
 }
 mesh('Canvas upper',bone,42,64,(u,v)=>canvas(u,v*TAU))
 mesh('Inside collar',0xf4e6d1,7,64,(u,v)=>{const a=v*TAU,p=canvas(1,a,-2.8);return [p[0]+u*6,p[1]-u*(blend?67:88),p[2]*(1-.1*u)]})
 mesh('Insole',0x523f2f,1,48,(u,v)=>blend?[-46+44*u*cos(v*TAU),115,39*u*sin(v*TAU)]:[-19+58*u*cos(v*TAU),170,43*u*sin(v*TAU)])
 pipe('Collar',ink,2.82,t=>canvas(1,t*TAU,-.6),78)
 dashed(t=>canvas(.946,t*TAU,.72),34,1.12,.7)
 dashed(t=>canvas(.909,t*TAU,.72),32,1,.68)
 // A single row joins the quarters down the center of the heel. The
 // sketch comparison retains the two side seams from the original ink.
 if(blend)dashed(t=>canvas(.014+t*.877,PI,.88),11,1.59,.68)
 for(const side of [-1,1]){
  if(!blend)dashed(t=>canvas(.014+t*.877,side*(2.089+.006*cos(t*6)),.88),11,1.92,.68)
  pipe('Heel fold',ink,1.48,t=>canvas(.486+.182*t,side*(2.96-.537*t),.66),16)
  pipe('Placket',0x907968,.62,t=>canvas(.286+.713*t,side*(blend ? .767+.02*t:.407+.027*t),1),28)
 }
 pipe('Toe seam',ink,1.72,t=>canvas(.004+(blend ? .269:.23)*sin(PI*t),(t*2-1)*(blend?.84:.615),1.57),28)
 if(blend)for(const side of [-1,1]){
  dashed(t=>canvas(.275+.706*t,side*.86,.85),17,.72,.65)
  for(const t of [.40,.46]){
   const a=(t===.40?1.588:1.401)*side
   const p=canvas(.162,a,1.3)
   ball('Vent rim',ink,p,4.03,4.5,1.48)
   ball('Vent lining',rubber,add(p,[0,0,side*1.28]),2.27,2.7,.8)
  }
 }
 // A curved tongue rises behind the dipped front of the opening.
 function tongue(t,a){
  const p=canvas(.245+.755*t,a,blend?1.65:.9)
  const tip=smooth((t-.83)/.17)
  const frac=a/.77
  p[0]+=tip*(blend?3-17*frac*frac:-27*frac*frac)
  p[1]+=tip*(blend?16.04+5.3*sin(PI*frac*frac)-14*frac*frac:6+11*sin(PI*(a/.77)**2)-8*(a/.77)**2)
  return p
 }
 mesh('Tongue',0xfff9ee,28,18,(t,v)=>tongue(t,(2*v-1)*.77),2)
 pipe('Tongue edge',ink,2.43,t=>tongue(1,(2*t-1)*.77),22)
 const levels=blend?[.276,.371,.47,.568,.664,.763,.864]:[.296,.362,.443,.578,.704,.834]
 function eye(t,s){return canvas(t,s*(.6-t*.065),2)}
 const tie=add(eye(levels[levels.length-1],1),[0,0,4])
 for(const sign of [-1,1])for(const t of levels){
  const o=eye(t,sign),a=norm(V(eye(t+.001,sign),eye(t-.001,sign))),b=norm([-.61*a[1],.61*a[0],sign*.79])
  function ring(r,h){
   return u=>add(add(o,[h,0,(h+2.5)*sign]),add(mul(a,r*sin(TAU*u)),mul(b,r*cos(TAU*u))))
  }
  pipe('Eyelet edge',0x5c4a3d,1.18,ring(blend?6.85:7.5,0),22,39)
  pipe('Eyelet',rubber,2.25,ring(4.63,.6),22,39)
  ball('Eyelet hole',0x574839,add(o,[0,0,sign*3]),2.93,3.22,3.1,39)
 }
 function cord(name,pts,r,id,motion=0,n=18){
  wiggle=motion
  pipe(name,lace,r,t=>spline(pts,t),n,id,9)
  wiggle=0
 }
 for(let i=0;i<levels.length-1;i++)for(let sign of [-1,1]){
  const a=levels[i],b=levels[i+1],t=(a+b)/2,d=sign===1?12.7:6.5
  cord('Cross lace',[add(eye(a,sign),[0,0,sign*4]),canvas(a+.02,sign*.41,5.7),canvas(t,0,d),canvas(b-.019,-sign*.41,5.7),add(eye(b,-sign),[0,0,-sign*4])],4.25,10+i*2+sign,0,13)
 }
 const knot=blend?[12,146,0]:[44,193,0]
 for(const s of [-1,1]){
  if(blend){
   cord('Knot tie',[add(eye(levels[levels.length-1],s),[0,0,4*s]),[4,148,18*s],[8,149,11*s],knot],4.55,30)
   cord('Bow loop',[knot,[32,150,18*s],[53,147,31*s],[65,136,36*s],[61,127,37*s],[45,129,33*s],[22,142,14*s],knot],4.85,31+(s+1),1,34)
   const end=s>0?[48,101,44]:[66,93,-32]
   cord('Loose lace',[knot,[26,136,s*16],[s>0?39:51,121,s*31],end],4.65,36+s,2,20)
   wiggle=3
   pipe('Aglet',ink,4.3,t=>add(end,[t*5.5,-t*6.5,t*s*2]),3)
   wiggle=0
   continue
  }
  cord('Knot tie',[add(eye(levels[levels.length-1],s),[0,0,4*s]),[37,194,19*s],[43,196,11*s],knot],5.1,30)
  cord('Bow loop',[knot,[65,192,18*s],[88,185,31*s],[98,172,36*s],[94,163,38*s],[78,167,32*s],[55,187,14*s],knot],5.35,31+(s+1),1,34)
  const end=s>0?[74,135,45]:[80,115,-21]
  cord('Loose lace',[knot,[54,180,s*12],[s>0?66:67,158,s*28],end],5,36+s,2,20)
  wiggle=3
  pipe('Aglet',ink,4.3,t=>add(end,[t*3.2,-t*6.5,t*s*2]),3)
  wiggle=0
 }
 ball('Bow knot',bone,knot,10.8,9.7,11,39)
 // Project the oval onto each curved quarter. Solve for its actual surface
 // rather than stretching the smile as the panel bends toward the laces.
 for(const cheek of [-1,1]){
 function badge(x,y,h=0){
  const X=blend?x*.97-34-.055*y:x-.075*y,Y=blend?114+y*.823:147+y
  let t=.62+y/(blend?236:260),a
  for(let i=0;i<5;i++){
   const [bk,fr,,,,e]=spline(last,t)
   a=cheek*Math.acos(clamp(signed(2*(X+origin-bk)/(fr-bk)-1,1/e),-1,1))
   t=clamp(t+(Y-canvas(t,a)[1])/(blend?185:248))
  }
  return [X,Y,canvas(t,a)[2]+cheek*(2.4+h)]
 }
 mesh('Yellow patch',gold,7,46,(u,v)=>badge(u*23.4*cos(TAU*v),u*33*sin(TAU*v)))
 pipe('Patch rim',ink,3,u=>badge(23.4*cos(u*TAU),33*sin(u*TAU),.3),46)
 for(const s of [-1,1])mesh('Embroidered eye',ink,4,14,(u,v)=>badge(8.35*s+3.3*u*cos(v*TAU),10+7.12*u*sin(v*TAU),1.25))
 const grin=t=>badge(12.3*(2*t-1),-3.5-13*sin(PI*t)**.75,1.65)
 pipe('Grin',ink,2.32,grin,22)
 for(const i of [0,1])ball('Grin tip',ink,grin(i),2.32,2.32,2.32)
 }
 return {tie,soleRims,p:new Float32Array(points),tri:new Int32Array(facets),pieces}
}
const modes=['Idle','Walk','Run','Jump']
const periods=[2.4,1,.68,1.6], travel=[0,782,1100,0]
const wrap=t=>t-floor(t)
function pose(action,time,side){
 const t=wrap(time),u=wrap(t+(side===1?0:.5)),f=TAU*u
 let x=side*62,z=side*85,turn=side*.032,lift=0,pitch=0,flex=0,squash=0,tug=0,loop=0,spark=0
 if(action===0){
  const breath=.5+.5*sin(f),tap=smooth((u-.58)/.175)*smooth((.91-u)/.155)
  squash=.016*breath
  pitch=6.8*tap
  loop=1.7*cos(f)+3*sin(3*f)*tap;tug=2*cos(f-.55)+2.8*tap
 }else if(action<=2){
  const run=action===2, plant=run?.385:.62, heel=run?.104:.213, push=run?.176:.373
  const distance=travel[action],s=clamp((u-plant)/(1-plant)),back=distance*plant/2
  // A planted foot cancels the forward travel exactly. Ease in and out
  // of the passing stride with matching velocity at release and strike.
  x=back-u*distance+distance*smooth(s)
  z=side*(83+sin(s*PI)*(run?11:5));turn=side*(.045+sin(s*PI)*.08)
  let roll=smooth((u-push)/(plant-push))*(1-smooth((s-.15)/.59))
  flex=(run?40:31)*roll
  pitch=(run?16:14)*(1-smooth(u/heel)+smooth((s-.67)/.33))-(run?27:14)*sin(PI*s)*(1-smooth((s-.35)/.54))
  lift=(run?115:52)*sin(PI*s)*(1+(run?.32:.14)*cos(PI*s))
  squash=(run?.095:.043)*smooth(u/.046)*(1-smooth((u-.046)/(run?.115:.18)))
  tug=(run?9:6)*sin(f+.64)+sin(f*2-.15)*(run?7:3.6)
  loop=(run?7:4)*sin(f+1.08)+sin(f*2+.48)*(run?5:3)
  spark=smooth(u/.02)*smooth((.128-u)/.1)
 }else{
  const take=.27,land=.735,s=clamp((t-take)/(land-take)),air=4*s*(1-s)
  let ready=smooth((t-.076)/.11)*(1-smooth((t-.185)/.083)),hit=smooth((t-land)/.043)*(1-smooth((t-land-.043)/.135))
  squash=.18*ready+.215*hit-.03*sin(PI*s)-.021*sin(PI*clamp((t-.84)/.157))
  x=side*(62+34*air-17*ready+8*hit);z=side*(85+15*air)
  lift=air*(145+14*side)
  flex=26*smooth((t-.192)/.08)*(1-smooth(s/.58))+12*smooth((s-.78)/.22)*(1-smooth((t-land)/.059))
  pitch=-(29-14*side)*sin(PI*s)**.8+6*smooth((s-.82)/.18)*(1-smooth((t-land)/.07))
  turn=side*(.032+.16*air)
  loop=4*ready+air*(-13*cos(PI*s))+8*hit-4*sin(PI*clamp((t-.805)/.12))
  tug=6*ready-21*air*cos(PI*(s-.14))+14*hit-9*sin(PI*clamp((t-.827)/.13))
  spark=smooth((t-land)/.026)*smooth((land+.177-t)/.145)
 }
 return {x,z,side,u,lift,pitch:pitch*PI/180,flex:flex*PI/180,squash,turn,loop,tug,spark}
}
function makeFit(blend){
const model=build(blend), N=model.p.length/5
// Pose the rubber and canvas separately, in the drawing's pixel coordinates.
// Pitch along the ground, yaw of the heel, exposed tread, forefoot bend,
// ankle turn and lean, then the projected midsole origin and collar
// landmark. All three positions are in the authored frame, in pixels.
const steps={
 s1_f1:[ 22, 0,-17, 10,  0, 10, 126, 70,288],
 s1_f2:[ 10, 0,-17,  8,  0,  6, 114, 74,260],
 s1_f3:[  4, 0,-17,  6,  0,  5, 115, 78,238],
 s1_f4:[  0, 0,-17,  0,  0,  3, 116, 78,231],
 s3_f5:[  0, 0,  0,  0,  0,  0, 118, 97,234],
 s3_f4:[-15, 8, 11, 16,  3, -4, 112,104,240],
 s3_f3:[-25,13, 19, 24,  5, -6, 103,116,258],
 s3_f2:[-36,20, 28, 30,  7, -9,  94,118,277],
 s3_f1:[-53,31, 50, 10, 20, -6,  75,102,296],
 s2_f1:[-23,23, 29, 43,  8,  1, 108, 83,286],
 s2_f2:[-17,16, 19, 30,  4,  1, 110, 81,271],
 s2_f3:[ -9,11, 11, 14,  3,  4, 113, 82,252],
 s2_f4:[ -5, 6,  7,  5,  1,  3, 114, 85,243],
 jump: [-53,31, 50, 10, 20, -6,  79,105,288]
}
// Shorter forefoot and taller ankle of the original drawn high-top.
if(!blend)Object.assign(steps,{
 s1_f1:[ 25,-10,-15,10,5,12,146,70,289],
 s1_f2:[ 10, -6,-13,10,5, 6,126,75,262],
 s1_f3:[  4,  0,-14, 7,4, 4,119,79,239],
 s1_f4:[  3,  4,-14, 0,4, 2,118,80,232],
 s3_f4:[-15,10, 11, 9,5, -6,105,104,241],
 s3_f3:[-30,10, 16,18,3, -8, 96,118,260],
 s3_f2:[-42,11, 23,14,7,-11, 82,121,279],
 s3_f1:[-58,31, 55,-5,20,-17,80,114,299],
 jump:[-58,31, 55,-5,20,-17,84,117,291],
 s2_f1:[-18,22,29,36,9,2,106,83,283],
 s2_f2:[-17,16,20,30,7,0,107,85,275],
 s2_f3:[-12, 6,10,19,7,0,109,87,255],
 s2_f4:[-10, 5, 8,15,6,0,109,89,246]
})
const poses=new Map()
function stepFrame(n){
 if(poses.has(n))return poses.get(n)
 const [,,,,,,origin,cuff,rise]=steps[n]
 const [pitch,yaw,roll,bend,turn,lean]=steps[n].slice(0,6).map(a=>a*PI/180)
 const cp=cos(pitch),sp=sin(pitch),cy=cos(yaw),sy=sin(yaw),cr=cos(roll),sr=sin(roll)
 const ct=cos(turn),st=sin(turn),cl=cos(lean),sl=sin(lean)
 const p=model.p,out=new Float32Array(N*3)
 let bottom=Infinity
 for(let i=0,k=0;i<p.length;i+=5,k+=3){
  const x=p[i],y=p[i+1],z=p[i+2]
  const bendAt=blend?39:22,dx=x-bendAt,t=bend*smooth((dx+60)/120)
  const bx=bendAt+cos(t)*dx-sin(t)*y,by=sin(t)*dx+cos(t)*y
  const a=cr*by+sr*z,b=cr*z-sr*by,h=cy*bx+sy*b
  out[k]=cp*h-sp*a
  out[k+1]=sp*h+cp*a
  out[k+2]=cy*b-sy*bx
  bottom=min(bottom,out[k+1])
 }
 // Keep the upper upright over the rolling heel. Bind the ankle patch,
 // eyelets and bow to the same collar as the canvas that carries them.
 for(let i=0,k=0;i<p.length;i+=5,k+=3){
  const x=p[i],y=p[i+1],z=p[i+2],az=ct*(x+22)+st*z
  let w=n==='s3_f5'?0:smooth((y-(blend?36:56))/(blend?66:85))*(1-smooth((x-57)/58)*(1-smooth((y-80)/37)))
  // A stiffer fabric panel behind the oval stops its lower edge pinching.
  if(n!=='s3_f5')w=max(w,smooth((y-(blend?46:68))/(blend?41:44))*smooth((75-x)/48)*smooth((x+(blend?88:66))/(blend?28:40)))
  const ax=cuff-origin+cl*az-sl*(y-234)
  const arch=!blend&&(n==='jump'||n==='s3_f1')?20*smooth((x+63)/35)*smooth((y-65)/45)*(1-smooth((y-176)/48)):0
  const ay=rise+sl*az+cl*(y-234)+arch
  out[k]=lerp(out[k],ax,w)
  out[k+1]=lerp(out[k+1]-bottom,ay,w)
  out[k+2]=lerp(out[k+2],ct*z-st*(x+22),w)
 }
 poses.set(n,out)
 return out
}
const moving=[]
for(let i=0;i<model.p.length;i+=5)if(model.p[i+3])moving.push(i)
function stepInto(n,out,bow){
 out.set(stepFrame(n))
 if(!bow)return
 // The two lace springs are simulated by flexLaces in the game.
 for(const i of moving){
  const k=i/5*3,w=model.p[i+3],t=model.p[i+4]
  const a=w===1?bow.loop*sin(PI*t):bow.tail*(w===2?smooth(t):1)
  out[k]+=a*(w===1?5:16)
  out[k+1]-=a*(w===1?28:22)
 }
}
function transform(q,out){
 const p=model.p,{side,turn,flex,pitch,squash}=q,co=cos(turn),sn=sin(turn)
 const pivot=pitch>0?-89:blend?103:78,c=cos(pitch),s=sin(pitch)
 let bottom=1e9
 for(let j=0,i=0;j<p.length;j+=5,i+=3){
  let x=p[j],y=p[j+1],z=p[j+2]*side,w=p[j+3]
  if(w){
   const t=p[j+4],amount=w===1?sin(PI*t):w===2?smooth(t):1
   y+=amount*(w===1?q.loop:q.tug)
   x+=amount*(w===1?q.loop*.28:q.tug*.48)
   z+=side*amount*q.loop*.27
  }
  // Bend across the ball of the foot, with a stiffer toe and a yielding canvas shaft.
  const high=blend?smooth((y-30)/151):smooth((y-46)/189)
  const rot=flex*(1-.57*high)*(1-smooth((x-35)/43))
  const cr=cos(rot),sr=sin(rot)
  const sx=54+cr*(x-54)+y*sr,sy=-(x-54)*sr+cr*y
  const xx=(pivot+c*(sx-pivot)-s*sy)*(1+squash*.23)
  const yy=(s*(sx-pivot)+c*sy)*(1-squash)
  z*=1+squash*.31
  out[i]=q.x+xx*co-z*sn
  out[i+1]=yy;bottom=min(bottom,yy)
  out[i+2]=q.z+xx*sn+z*co
 }
 // Support by the lowest vertex as the curved rubber rolls over the ground.
 for(let j=1;j<out.length;j+=3)out[j]+=q.lift-bottom
}
function studio(create){
 const feet=[new Float32Array(N*3),new Float32Array(N*3)], screen=new Float32Array(N*3)
 let layer=create(1,1),lc=layer.getContext('2d'),Z,ind,buffer,raw,rgba
 const {pieces,tri}=model
 const paper=['#f6dfba','#d9e9d9','#dce9ed','#f2d9cb']
 function draw(ctx,width,height,action,time,yaw=-.43,elev=.185,settings={}){
  const H=round(height),W=round(width),len=H*W
  if(layer.width!==W||layer.height!==H){
   layer.width=W;layer.height=H
   Z=new Float32Array(len);ind=new Int16Array(len)
   raw=new Uint32Array(len);buffer=lc.createImageData(W,H);rgba=new Uint32Array(buffer.data.buffer)
  }
  Z.fill(-1e5);ind.fill(0);rgba.fill(0)
  const u=cos(yaw),v=sin(yaw),a=cos(elev),b=sin(elev)
  const q=[pose(action,time,1),pose(action,time,-1)]
  const zoom=settings.zoom||1
  // Use a single fit for the whole cycle, including the airborne pose.
  const high=smooth((elev-.182)/.29),fit=[380,486,572,602][action]+high*[60,97,68,52][action]
  const unit=settings.unit||min(W/[507,832,838,658][action],H/fit)*zoom
  const center=settings.center??W*.5,base=settings.base??H*.5+unit*([101,141,175,193][action]-high*[2,17,25,22][action])
  const px=(x,z)=>center+(x*u-z*v)*unit, py=(x,y,z)=>base+(b*(z*u+x*v)-y*a)*unit
  ctx.save()
  if(settings.fill!==false){
   ctx.fillStyle=settings.paper||paper[action];ctx.fillRect(0,0,W,H)
  }
  // Register the short paving marks to the stride, even as the camera turns.
  if(settings.ground!==false){
   const space=travel[action]||730,off=wrap(time)*travel[action]
   ctx.save()
   ctx.transform(unit*u,b*v*unit,-v*unit,u*b*unit,center,base)
   ctx.fillStyle='#59402e08';ctx.fillRect(-5600,-277,11200,554)
   ctx.lineWidth=2;ctx.strokeStyle='#4c3d2c32'
   ctx.beginPath()
   for(let z of [-277,277]){ctx.moveTo(-5600,z);ctx.lineTo(5600,z)}
   for(let j=-7;j<8;j++){
    let x=j*space-off
    ctx.moveTo(x-3,-277);ctx.lineTo(x+3,277)
    ctx.moveTo(x+7,-277);ctx.lineTo(x+13,277)
   }
   ctx.stroke()
   ctx.strokeStyle='#43392935';ctx.lineWidth=3.6;ctx.lineCap='round'
   ctx.beginPath()
   for(let j=-5;j<=5;j++)for(let k=0;k<31;k++){
     let x=space*(j+wrap(sin(k*9.33)*826)) - off,z=1000*wrap(sin(k*3.5237+3.41)*787)-500
     ctx.moveTo(x,z);ctx.lineTo(x+3+4*cos(k),z+2*sin(k))
   }
   ctx.stroke();ctx.restore()
  }
  if(settings.single){q.length=1;Object.assign(q[0],{x:0,z:0,turn:0,pitch:0,squash:0,loop:0,tug:0})}
  for(let foot=0;foot<q.length;foot++){
   const Q=q[foot],world=feet[foot]
   if(settings.vertices)world.set(settings.vertices)
   else transform(Q,world)
   if(!settings.single){
   ctx.save()
   const h=clamp(Q.lift/150),scale=unit*(1-h*.35)
   ctx.translate(px(Q.x,Q.z),py(Q.x,0,Q.z))
   ctx.scale(scale,scale)
   const angle=yaw+Q.turn,ca=cos(angle),sa=sin(angle)
   ctx.rotate(atan2(.72*b*sa*ca,ca*ca+.27*sa*sa))
   let sx=109*sqrt(ca*ca+.29*sa*sa),sy=7+48*b*109/sx
   ctx.fillStyle='#423324';ctx.globalAlpha=.13-h*.09
   ctx.beginPath();ctx.ellipse(0,0,sx,sy,0,0,TAU);ctx.fill()
   ctx.globalAlpha=.45-h*.29;ctx.lineWidth=2.8;ctx.lineCap='round'
   ctx.beginPath()
   for(let i=-sx+1;i<sx;i+=6.1){
    const span=sy*sqrt(1-(i/sx)**2)*(.78+.22*sin(i*2.143)**2)
    ctx.moveTo(i-span*.52,span);ctx.lineTo(i+span*.52,-span)
   }
   ctx.strokeStyle='#503b2c';ctx.stroke();ctx.restore()
   }
   for(let i=0;i<world.length;i+=3){
    let x=world[i],y=world[i+1],z=world[i+2],depth=z*u+x*v
    screen[i]=center+(x*u-z*v)*unit;screen[i+1]=base+(depth*b-y*a)*unit;screen[i+2]=depth*a+y*b
   }
   const X=screen
   for(let k=0;k<tri.length;k+=4){
    const i=tri[k]*3,j=tri[k+1]*3,r=tri[k+2]*3,part=pieces[tri[k+3]]
    if(settings.omit?.[tri[k+3]])continue
    const x0=X[i],x1=X[j],x2=X[r],y0=X[i+1],y1=X[j+1],y2=X[r+1]
    const xlo=max(0,Math.ceil(min(x0,x1,x2))),xhi=min(W-1,floor(max(x0,x1,x2))),ylo=max(0,Math.ceil(min(y0,y1,y2))),yhi=min(H-1,floor(max(y0,y1,y2)))
    if(xlo>xhi||ylo>yhi)continue
    const dx=x1-x0,dy=y1-y0,ex=x2-x0,ey=y2-y0,det=dx*ey-dy*ex
    if(abs(det)<1e-6)continue
    const dz=X[j+2]-X[i+2],ez=X[r+2]-X[i+2]
    const zx=(dz*ey-ez*dy)/det,zy=(ez*dx-dz*ex)/det
    const luma=(.43*zx+.71*zy+.57)/sqrt(1+zx*zx+zy*zy)
    const c=settings.colors?.[tri[k+3]]??part.color,f=settings.flat||c===ink||c===gold?1:luma<-.37?.803:luma<.02?.885:luma<.35?.946:1
    const color=(255<<24)|(round((c&255)*f)<<16)|(round(((c>>8)&255)*f)<<8)|round((c>>16)*(.14+.86*f))
    const tag=(foot+1)*128+part.seam,du=ey/det,dv=-dy/det
    const tread=c===tan
    for(let y=ylo;y<=yhi;y++){
     let p=(xlo-x0)*du-(y-y0)*ex/det,t=(xlo-x0)*dv+(y-y0)*dx/det
     for(let n=y*W+xlo,e=n+xhi-xlo;n<=e;n++,p+=du,t+=dv){
      if(p<-.00001||t<-.00001||p+t>1.00001)continue
      const z=X[i+2]+dz*p+ez*t
      if(z<Z[n])continue
      Z[n]=z;ind[n]=tag
      if(tread){
       const pts=model.p,A=tri[k]*5,B=tri[k+1]*5,C=tri[k+2]*5
       const tx=pts[A]*(1-p-t)+pts[B]*p+pts[C]*t,tz=pts[A+2]*(1-p-t)+pts[B+2]*p+pts[C+2]*t
       raw[n]=abs(sin((tx+.67*tz)*.183))<.20||abs(sin((tx-.67*tz)*.183))<.20?0xff2a231e:color
      }else raw[n]=color
     }
    }
   }
  }
  const w=settings.ink===false?0:max(1,round(unit*(settings.pen??2.54))),e=round(w*.7)
  if(!w){for(let i=0;i<len;i++)if(ind[i])rgba[i]=raw[i]}
  else for(let i=w*W;i<len-w*W;i++){
   const tag=ind[i],y=Z[i],h=w*W
   if(!tag){
    const edge=ind[i-w]||ind[i+w]||ind[i-h]||ind[i+h]||ind[i-e*(W+1)]||ind[i+e*(W+1)]||ind[i-e*(W-1)]||ind[i+e*(W-1)]
    if(edge){
     if(edge%128<9)rgba[i]=0xff1a202a
     else{
      const l=max(1,round(w*.42))
      if(ind[i-l]||ind[i+l]||ind[i-l*W]||ind[i+l*W])rgba[i]=0xff243141
     }
    }
    continue
   }
   const m=tag%128,low=tag-m
   let outline=ind[i-w]<low||ind[i+w]<low||ind[i-h]<low||ind[i+h]<low||ind[i-w]>=low+128||ind[i+w]>=low+128||ind[i-h]>=low+128||ind[i+h]>=low+128
   if(m===39){rgba[i]=raw[i];continue}
   if(!outline&&m){const l=m>=9?max(1,round(w*.36)):m===2?max(1,round(w*.45)):w;outline=ind[i-l]!==tag||ind[i+l]!==tag||ind[i-l*W]!==tag||ind[i+l*W]!==tag}
   if(!outline&&m<9){
    const limit=20
    outline=y-Z[i-w]>limit||y-Z[i+w]>limit||y-Z[i-h]>limit||y-Z[i+h]>limit
   }
   if(m>=9){
    const l=max(1,round(unit*1.26))
    outline=ind[i-l]!==tag||ind[i+l]!==tag||ind[i-l*W]!==tag||ind[i+l*W]!==tag
   }
   rgba[i]=outline?(m>=9?0xff243141:0xff1a202a):raw[i]
  }
  lc.putImageData(buffer,0,0)
  if(settings.dashes!==false)for(const Q of q){
   if(Q.spark<=.001)continue
   let direction=cos(yaw+Q.turn)>0?-1:1
   const x=px(Q.x-111,Q.z),y=py(Q.x-111,10,Q.z)
   ctx.save();ctx.translate(x,y);ctx.scale(direction*unit,unit)
   ctx.globalAlpha=Q.spark*.87;ctx.strokeStyle='#473326';ctx.lineWidth=3.4;ctx.lineCap='round'
   for(let i=0;i<3;i++){
    const a=-.98+i*.45,r=19+14*(1-Q.spark)
    ctx.beginPath();ctx.moveTo(cos(a)*r,sin(a)*r);ctx.lineTo(cos(a)*(r+13),sin(a)*(r+13));ctx.stroke()
   }
   ctx.restore()
  }
  ctx.drawImage(layer,0,0)
  ctx.restore()
  return {feet,q}
 }
 return {draw,feet}
}
return {studio,pose,transform,model,modes,periods,travel,stepFrame,stepInto,origin:n=>steps[n][6]}
}
return {...makeFit(false),blended:makeFit(true)}
})()
