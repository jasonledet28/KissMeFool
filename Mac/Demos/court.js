// The four court kids share a cut of jersey and a family resemblance.
// Their shoulders, collar, neck length, head cant and stance come from
// each child's Stand. A stripe, number or label belongs to its fabric.
function makeCourt3(root,parts,key,bundle){
 const id=castRoles[key],nico=id==='nico',pip=id==='pip',ace=id==='ace',jo=id==='hoops'
 const color={nico:0xe78965,hoops:0xffc83d,pip:0x8fc7b3,ace:0xaf9cc7}[id]
 const pen=0x241d17,cream=0xfff9ea
 const at=k=>parts.get(k).origin,part=k=>parts.get(k).l,hip=at('body')
 const body=group(root,hip.x,hip.y),legs=makeTownLegs(root,body,parts,key)
 const arms=makeTownArms(key,body,parts,bundle,new Map())
 const torso=group(body,0,-hip.y),skull=at('head'),center=at('eye_left').y*.5+at('eye_right').y*.5
 const head=group(torso,skull.x,center,3)
 const tilt=Math.atan2(at('eye_right').y-at('eye_left').y,at('eye_right').x-at('eye_left').x)
 const {dye,ring,seam,print}=townFabric
 const width=part('body').w*part('body').scale*.49
 const h=at('arm_left').y-hip.y+(pip?11:14),lean=nico?7:pip?-2:0
 const cx=y=>mix(nico?4:0,lean,clamp(y/h))
 const rows=[[.6,0,0],[1,width-1,25,2.2],[2.2,width,25.8,2.4],[7,width-.6,25.8,2],
  [18,width-3,25.5,1],[h*.5,width-5,24.5],[h-21,width-7.5,23.8],
  [h-15,width-6,23],[h-10,width-5.6,22],[h-6,width-7,20.5],
  [h-3,width-10,19],[h-1,width-14,17],[h,width-18,15],[h,0,0]]
 function jersey([y,w,d,drop=0],a){
  const s=sin(a),c=cos(a)
  const scoop=clamp((y-h+16)/16)**2
  return V(cx(y)+w*s,hip.y+y+drop*s*s-scoop*(max(0,c)**3*10+max(0,-c)**3*3),d*c)
 }
 ring(torso,209,color,rows,jersey).name='Tank top'
 seam(torso,209,pen,1.07,a=>jersey([7.5,width-.42,25.93,2],a))
 function collar([y,w,d],a){
  const f=cos(a)
  return V(lean+w*sin(a),hip.y+h+y-8.5*max(0,f)**2-3*max(0,-f),d*f)
 }
 ring(torso,210,color,[[-4,20,19.2],[-1,18,17],[1,16.2,14.9],[1.3,10,10]],collar)
 // Bind each opening around the actual upper-arm pivot. Ace reaches
 // forward to fold his arms, so his binding also rolls toward the chest.
 for(const side of [-1,1]){
  const socket=at(side<0?'arm_left':'arm_right').y-hip.y
  function opening(r,a){
   const y=socket-1.9+7.3*r*cos(a)
   const z=(ace?7.5-.37*(y-socket):0)+5.75*r*sin(a)
   const i=rows.findIndex(row=>row[0]>=y),p=rows[i-1],q=rows[i]
   const f=(y-p[0])/(q[0]-p[0]),w=mix(p[1],q[1],f),d=mix(p[2],q[2],f)
   return V(cx(y)+side*(w*Math.sqrt(1-(z/d)**2)+.58),hip.y+y,z)
  }
  // The skin belongs to the moving arm. A static disk here used
  // to leave a second shoulder behind when a player waved.
  const lip=Array.from({length:23},(_,i)=>opening(.95,1.3+i*.164))
  dye(path(torso,pen,1.18,lip,30),209).name='Armhole binding'
 }
 // Binding follows the scooped collar. A separate neck extends inside
 // the vest and leans toward the actual centre of the head.
 const shoulder=V(lean,hip.y+h-8,0),chin=V(skull.x,skull.y+4,3)
 dye(rod(torso,cream,11.5,shoulder,chin,11,36),210)
 dye(egg(torso,cream,lean,hip.y+h-7,0,11.4,6,11.45,24),210)
 const label=parts.get('jersey_tag'),number=parts.get('jersey_number')
 function cloth(x,y,face){
  const i=rows.findIndex(r=>r[0]>=y),a=rows[i-1],b=rows[i],f=(y-a[0])/(b[0]-a[0])
  const w=mix(a[1],b[1],f),z=mix(a[2],b[2],f)
  return V(cx(y)+x,hip.y+y,face*(.49+z*Math.sqrt(max(0,1-(x/w)**2))))
 }
 const numY=number.origin.y-hip.y-1
 for(const side of [-1,1])print(torso,209,side>0?'Chest number':'Back number',number.image,(u,v)=>
  cloth(side*u*number.l.w*number.l.scale*.92,numY+v*number.l.h*number.l.scale*.90,side))
 print(torso,209,'Woven label',label.image,(u,v)=>cloth(width*.58+u*12,15+v*8+1.15*u,1))
 // Round cheeks and a narrow jaw. Use the same face at every angle.
 const radius=part('head').w*part('head').scale*.49
 const jaw=center-skull.y+(1-part('head').py)*part('head').h*part('head').scale
 const depth=radius*.78
 const cheek=(x,y)=>1-.25*clamp(1-abs(y/jaw)/.87)
 const ellipse=([y,w,d],a)=>{
  const f=cheek(w,y)
  return V(w*Math.sign(sin(a))*abs(sin(a))**f,y,d*Math.sign(cos(a))*abs(cos(a))**f)
 }
 const profile=[[-1,0],[-.972,.30],[-.90,.53],[-.79,.69],[-.64,.827],[-.46,.924],[-.25,.98],[0,1],[.36,.97],[.69,.87],[.92,.63],[1,0]]
 ring(head,217,cream,profile.map(([y,r])=>[jaw*y,r*radius,r*depth]),ellipse).name='Cheeks'
 function front(x,y){
  const n=profile.findIndex(r=>r[0]>=y/jaw),p=profile[n-1],q=profile[n]
  const size=mix(p[1],q[1],(y/jaw-p[0])/(q[0]-p[0]))
  const power=2/cheek(x,y)
  return depth*max(0,size**power-abs(x/radius)**power)**(1/power)
 }
 const eyes=[]
 for(const s of [-1,1]){
  const k='eye_'+(s<0?'left':'right'),r=part(k)
  const x=at(k).distanceTo(at('eye_'+(s>0?'left':'right')))*.485*s
  const eye=dye(egg(head,pen,x,0,front(x,0)+.08,r.w*r.scale*.46,r.h*r.scale*.478,1.7,22),217)
  eye.rotation.y=.52*x/radius;eye.name=k;eyes.push([eye,eye.scale.y])
  dye(egg(head,cream,s*(radius+.65),1.3,0,11,11.3,9.7,24),217)
  const ear=group(head,s*(radius+.65),1.3,0)
  const curl=Array.from({length:18},(_,i)=>{
   const a=i/17*PI*.83-PI*.8
   return V(s*(.4+8*cos(a)),8.4*sin(a),7.14)
  })
  dye(path(ear,pen,1.28,curl),217)
  dye(egg(ear,pen,curl[0].x,curl[0].y,curl[0].z,1.25),217)
  for(const [dx,y] of [[-3,-10],[2.5,-9],[.2,-14.6]]){
   const xx=s*(radius*.61+dx)
   dye(egg(head,pen,xx,y,front(xx,y)+.34,1.48,1.47,1.34,14),217)
  }
 }
 const lipY=at('mouth').y-center
 const mouth=dye(egg(head,pen,1,lipY,front(1,lipY)+.25,6.5,3.6,1.9,22),217)
 const smile=dye(path(head,pen,1.57,Array.from({length:13},(_,i)=>{
  const x=1+(i-6)*1.3,y=lipY+.021*x*x+(ace?.06:.12)*x
  return V(x,y,front(x,y)+.45)
 })),217)
 // A continuous terrycloth band over the curls. The upper and lower
 // curls stay in place on the back of the head when the camera turns.
 const hair=part('hair'),top=(at('hair').y+hair.py*hair.h*hair.scale-center)
 const bandY=at('hat').y-center,cap=group(head,0,bandY,0),rw=hair.w*hair.scale*.5
 const rh=top-bandY,rd=rw*.91
 dye(egg(cap,pen,0,rh*.27,0,rw*.87,rh*.64,rd*.87,40),218)
 for(let j=0;j<11;j++){
  const a=j*TAU/11,k=1+.071*cos(4*a+.3)
  dye(egg(cap,pen,rw*.71*sin(a),rh*(.31+.036*cos(a*5)),rd*.71*cos(a),rw*.29*k,rh*.37*k,rd*.29*k,22),218)
  const low=5+7*max(0,-cos(a))
  dye(egg(cap,pen,rw*.72*sin(a),-low,rd*.72*cos(a),rw*.244,12+low*.46,rd*.245,22),218)
 }
 for(let j=0;j<6;j++){
  const a=j*TAU/6+.36
  dye(egg(cap,pen,rw*.43*sin(a),rh*(.603+.051*cos(3*a)),rd*.43*cos(a),rw*.335,rh*.347,rd*.35,24),218)
 }
 const bw=rw*.973,bd=rd*1.015
 function band([y,w],a){return V((bw+w)*sin(a),y+2.1*cos(a*2+.3), (bd+w)*cos(a))}
 ring(cap,219,cream,[[-9,-13],[-8.7,0],[-7,.5],[7,.4],[8.7,0],[9,-13]],band).name='Headband'
 seam(cap,219,pen,1.04,a=>band([0,.62],a))
 print(cap,219,'Headband patch',parts.get('headband_patch').image,(u,v)=>band([v*20,2.06],.49+u*.38))
 // Curls cradle the back of the head down to the nape. The ribbon
 // comes out of a real knot, with two tapered ends that follow the run.
 const nape=group(head,0,.5,-radius*.58)
 dye(egg(nape,pen,0,1,-1,radius*.99,jaw*.94,radius*.68,36),218)
 for(let i=0;i<9;i++){
  const a=i*PI/8,sz=.92+.08*cos(a*7)
  dye(egg(nape,pen,radius*.83*cos(a),-jaw*.755*sin(a),-9,13*sz,13*sz,16,22),218)
 }
 for(const [x,y] of [[-.6,.18],[-.12,.06],[.52,.26],[.46,-.32],[-.48,-.38],[0,-.66]]){
  const curve=[]
  for(let i=-5;i<=5;i++){
   const xx=x*radius+1.35*i,yy=y*jaw+i*i*.11
   const z=-1-radius*.68*Math.sqrt(max(0,1-(xx/(radius*.99))**2-((yy-1)/(jaw*.94))**2))
   curve.push(V(xx,yy,z-.26))
  }
  dye(path(nape,0x65574a,1.31,curve),218)
 }
 const ties=group(cap,4,-1,-bd)
 const ends=[]
 for(const s of [-1,1]){
  const end=group(ties,0,0,-4)
  const shape=([z,r,bend],a)=>V(4.85*sin(a)*r,bend+7*r*cos(a),-z)
  ring(end,219,cream,[[0,.74,0],[9,1,1],[16,1.04,0],[25,.67,-2],[32,.12,-6],[33,0,-6]],shape,16)
  ends.push(end)
 }
 dye(egg(ties,color,0,0,-3.5,10,9.8,8,24),220)
 // Warm, short crescent marks on curls, following the rounded buds.
 for(const i of [0,1,3,5,6,8,10]){
  const a=i*TAU/11,k=1+.071*cos(4*a+.3)
  const row=group(cap,rw*.71*sin(a),rh*(.31+.036*cos(a*5)),rd*.71*cos(a))
  row.rotation.y=a
  dye(path(row,0x65574a,1.25,Array.from({length:13},(_,j)=>{
   const x=(j-6)*1.03,y=5.1-x*x*.09
   const z=rd*.29*k*Math.sqrt(1-(x/(rw*.29*k))**2-(y/(rh*.37*k))**2)
   return V(x,y,z+.24)
  })),218)
 }
 const gesture=townActionClock()
 function pose(u,t,placed){
  const rest=u.act==='Rest',talk=u.act==='Talk',idle=u.act==='Idle'
  const g=streetGait(u,t,root.scale.x,pip?96:nico?110:jo?128:138,pip?134:nico?146:jo?170:180)
  // The approved court cycle opens on the other heel. Keep the
  // planted leg and the opposite elbow on the same half-cycle.
  g.phase=(g.phase+.5)%1
  g.drive*=-1;g.sway*=-1;g.roll*=-1
  const phase=gesture(g,u,t,placed)
  const hop=u.act==='Hop'?max(0,1-((phase-.47)/.29)**2)*42:0
  const a=TAU*t*(u.castMotion?.speed??100)/100
  const breath=rest?0:sin(a/3)*(1-g.weight)
  const look=idle?(.5-.5*cos(a/3))**3:0,chat=talk?sin(2*a):0
  const lift=pip?look*3:ace?-look*1.3:0
  body.position.set(hip.x+g.sway*1.8,hip.y+hop+g.rise*2.74+breath+lift,0)
  body.rotation.set(g.lean,-.11*g.drive+.09*look,g.roll+(jo?-.07:ace?.042:0)*look)
  head.rotation.set(.038*chat+(jo?-.16:ace?.062:-.055)*look,.11*g.drive+look*(pip?.34:ace?-.22:.18),tilt+.029*breath-.086*g.wave)
  // Keep the catch aimed at the live ball during the chase.
  if(!u.reach)streetLook(id,root,body,head,g)
  for(const [eye,h] of eyes)eye.scale.y=h*(rest?1:1-.89*max(0,cos(a/3-2.8))**245)
  smile.visible=!talk;mouth.visible=talk;mouth.scale.y=3.4+2*chat
  cap.position.y=bandY+.48*g.rise+.025*hop
  ends[0].rotation.set(.08+.1*g.rise,.5+.16*g.drive,.1)
  ends[1].rotation.set(-.63+.14*g.rise,-.68+.18*g.drive,-.48)
  if(nico&&idle)g.tap=look*(.5-.5*cos(2*a))
  legs(g,t,hop)
  if(nico&&u.reach){
   const bend=u.reach*(1-ease(clamp((u.catchAge??0)/.32)))
   body.rotation.x+=.88*bend
   head.rotation.y+=.45*sin(PI*clamp(((u.catchAge??0)-.4)/.55))
  }
  arms(g,t,u,hop)
  if(g.ballGrip)model.grip=g.ballGrip
 }
 world.add(root)
 const model={root,pose,baseline:397,performance:{body,head,legs,eyes:eyes.map(a=>a[0]),arms:arms.joints}}
 return model
}
