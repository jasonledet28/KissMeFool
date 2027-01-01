// The study uses world coordinates, with +Y up and +Z forward. Keep the
// flattened rest buffers intact so Stand always draws the actual model.
globalThis.CastMotion=(()=>{
 const {sin,cos,PI,sqrt,max,min,abs,hypot}=Math,TAU=PI*2
 const wrap=x=>x-Math.floor(x)
 const ease=x=>(x=max(0,min(1,x)),x*x*(3-2*x))
 const beat=(u,a,b,c,d)=>ease((u-a)/(b-a))*ease((d-u)/(d-c))
 const family={
  mountain:{walk:[1,.85],run:[.5,1.28],idle:3,jump:1},
  pigeon:{walk:[1,.415],run:[.5/.93,.79],idle:3/1.18,jump:1},
  bloom:{walk:[1,.58],run:[.5,.98],idle:3,jump:1}
 }
 const actionName=a=>String(a).toLowerCase().replace(/^hop$/,'jump')
 function timing(key,action){
  const a=actionName(action),f=family[key]
  if(a==='walk'||a==='run')return {duration:f[a][0],cycle:f[a][1]}
  return {duration:a==='wave'?2:a==='talk'?1.5:f[a]||1,cycle:0}
 }
 function point(m,x,y,z){
  const e=m.elements
  return [x*e[0]+y*e[4]+z*e[8]+e[12],x*e[1]+y*e[5]+z*e[9]+e[13],x*e[2]+y*e[6]+z*e[10]+e[14]]
 }
 function move(src,out,m){
  const a=m.elements
  for(let i=0;i<src.length;i+=3){
   const x=src[i],y=src[i+1],z=src[i+2]
   out[i]=a[0]*x+a[4]*y+a[8]*z+a[12]
   out[i+1]=a[1]*x+a[5]*y+a[9]*z+a[13]
   out[i+2]=a[2]*x+a[6]*y+a[10]*z+a[14]
  }
 }
 // The original straight cylinder has no knee ring. Give the moving copy
 // its own continuous tube with a rounded join rather than bending two caps.
 const rings=7,N=12
 function legBuffer(part){
  const indices=[]
  for(let i=0;i<rings-1;i++)for(let j=0;j<N;j++){
   const a=i*N+j,b=i*N+(j+1)%N
   indices.push(a,b,a+N,a+N,b,b+N)
  }
  const size=rings*N*3
  part.moved=new Float32Array(size)
  part.bend={n:new Float32Array(size),x:new Float32Array(size),index:new Uint16Array(indices)}
 }
 function leg(part,A,B,bend,bird){
  const r=part.o.geometry.parameters.radiusTop
  const sign=bird?-1:1,y=(A[1]+B[1])*.5,z=(A[2]+B[2])*.5
  const alpha=Math.atan2(B[2]-A[2],B[1]-A[1])
  const K=[(A[0]+B[0])*.5,y-sign*bend*sin(alpha),z+sign*bend*cos(alpha)]
  const out=part.moved,n=part.bend.n
  for(let row=0;row<rings;row++){
   const end=row<3?A:B
   const t=[1,.57,.13,0,.13,.57,1][row]
   const x=K[0]+(end[0]-K[0])*t,cy=K[1]+(end[1]-K[1])*t,cz=K[2]+(end[2]-K[2])*t
   const a=row===3?alpha:row<3?Math.atan2(K[2]-A[2],K[1]-A[1]):Math.atan2(B[2]-K[2],B[1]-K[1])
   for(let j=0;j<N;j++){
    const i=(row*N+j)*3,u=j*TAU/N
    n[i]=sin(u);n[i+1]=-sin(a)*cos(u);n[i+2]=cos(a)*cos(u)
    out[i]=x+n[i]*r;out[i+1]=cy+n[i+1]*r;out[i+2]=cz+n[i+2]*r
   }
  }
 }
 const bound=new WeakMap()
 function bind(model,key){
  const rig={feet:{},parts:[]}
  for(const part of model.parts){
   const o=part.o
   let top=o,boot
   for(let a=o;a&&a!==model.root;a=a.parent){
    top=a
    if(a.name==='Foot'||a.name.endsWith('high-top'))boot=a
   }
   const name=top.name,c=top.position
   let side=c.x<0?-1:1,kind='torso'
   part.moved=new Float32Array(part.p.length)
   if(boot){
    side=boot.position.x<0?-1:1
    kind='boot'
    if(!rig.feet[side]){
     const e=boot.matrixWorld.elements
     rig.feet[side]={x:e[12],z:e[14],sole:[]}
    }
    const sole=rig.feet[side].sole
    for(let i=0;i<part.p.length;i+=3)if(part.p[i+1]<13)sole.push(part.p[i+1],part.p[i+2])
   }else if(o.geometry.type==='CylinderGeometry'&&(name==='Footing'||(top===o&&c.y<80))){
    side=o.position.x<0?-1:1;kind='leg';legBuffer(part)
   }else if(key==='bloom'){
    if(name==='Head'){
     kind='head'
     if(o.parent===top&&o.geometry.type==='SphereGeometry'&&o.material.color.getHex()===0x2b211c)kind='eye'
     if(o.parent===top&&o.geometry.type==='TubeGeometry'&&o.material.color.getHex()===0x2b211c)kind='mouth'
    }else if(['Groceries','Hand','Bag grip','Sleeve'].includes(name)||(o===top&&abs(c.x)>43&&o.geometry.type==='CylinderGeometry'))kind='arm'
   }else if(key==='pigeon'){
    if(name==='Folded wing')kind='wing'
    else if(name==='Tail')kind='tail'
    else if(name==='Orange bill')kind='bill'
    else if(part.eye)kind='eye'
    else if(name==='Crown')kind='crown'
    else if(o===top)kind='neck'
   }else if(name==='Cloud')kind='cloud'
   else if(name==='Evergreen')kind='tree'
   else if(part.eye)kind='eye'
   rig.parts.push({kind,side,part,center:part.o.matrixWorld.elements[13]})
  }
  bound.set(model,rig)
  return rig
 }
 function sample(model,key,motion,yaw=0){
  const action=actionName(motion?.action)
  if(!['idle','walk','run','jump','wave','talk'].includes(action))return false
  const rig=bound.get(model)||bind(model,key)
  const u=wrap(motion.phase||0),a=u*TAU,h=model.height
  const bird=key==='pigeon',mount=key==='mountain',run=action==='run',gait=run||action==='walk'
  const jump=action==='jump',wave=action==='wave'?beat(u,.025,.22,.735,.975):0
  const speech=action==='talk'?beat(u,0,.07,.84,1):0
  const word=speech*(.22+.78*(.5-.5*cos(a*4+.6*sin(a*3)))**1.6)
  const blink=beat(u,.697,.725,.735,.765)
  const fly=jump?max(0,min(1,(u-.18)/.60)):0,air=4*fly*(1-fly)
  const load=jump?beat(u,.005,.115,.13,.21)+.8*beat(u,.75,.82,.835,.986):0
  const hop=h*(bird?.14:mount?.132:.109)*air
  const contact=run?.39:.62,cycle=timing(key,action).cycle*h
  const gain=bird?(run?.46:action==='idle'?.88:1):1
  const tilt=bird?(run?.26:action==='idle'?.38:1):1
  const weight=gait?sin(2*a):0
  const down=gait?(run?cos(2*a-1.72):weight):0
  const stride=gait?cos(a-.31):0
  const bounce=gait?(bird?2.9:mount?4:3)*(run?1.46:1)*down:0
  const breath=(gait||jump?0:sin(a))*(bird?1.7:1.22)
  const rise=hop+gain*(breath-bounce)-load*(bird?5:10)+word*1.25
  const sway=(gait?(bird?3:mount?4:3.6)*sin(a+.32):1.35*sin(a))+wave*(mount?-5:3)
  const base=model.root.matrix.clone().identity()
  const tr=(x,y,z)=>base.clone().makeTranslation(x,y,z)
  const rot=(x,y,z,rx=0,ry=0,rz=0)=>tr(x,y,z).multiply(base.clone().makeRotationZ(rz)).multiply(base.clone().makeRotationY(ry)).multiply(base.clone().makeRotationX(rx)).multiply(tr(-x,-y,-z))
  const lean=(run?(bird?.17*tilt:.105):gait?.035:0)+load*.085+word*.029
  // The study's front-facing ridge is a view-dependent projection. Apply
  // forward lean in that same plane to keep the eyes, peak and tree together.
  const facePlane=mount&&model.parts.some(p=>p.feature==='hem')
  const roll=tilt*(gait?-.03*sin(a+.2):.012*sin(a))+wave*(mount?.076:-.032)
  const hip=mount?106:bird?38:93
  const torso=tr(sway,rise,0).multiply(rot(0,hip,0,facePlane?0:lean,0,facePlane?roll-lean*sin(yaw):roll))
  const local=(...args)=>torso.clone().multiply(rot(...args))
  const body={torso},shoes={}
  for(const side of [-1,1]){
   const foot=rig.feet[side],phase=wrap(u+(side<0?.5:0)),s=ease((phase-contact)/(1-contact))
   const swing=Math.max(0,(phase-contact)/(1-contact))
   const lift=gait?(run?(bird?14:mount?39:28):(bird?7:mount?18:13))*sin(PI*swing)*(1+.24*cos(PI*swing)):0
   // Travel at precisely the inverse road speed on the planted interval.
   const advance=gait?cycle*(contact*.5-phase+s):air*side*(bird?8:mount?23:14)
   const strike=(run?.29:.225)*(1-ease(phase/.145)+ease((swing-.60)/.40))
   const push=(run?.78:.49)*beat(phase,contact*.55,contact,contact+.025,contact+.22)
   const pitch=gait?(push-strike+(run?.38:.17)*sin(TAU*swing))*(bird?.69:1):air*(side<0?.53:.07)
   const c=cos(pitch),d=sin(pitch)
   let lowest=Infinity
   for(let i=0;i<foot.sole.length;i+=2)lowest=min(lowest,c*foot.sole[i]-d*(foot.sole[i+1]-foot.z))
   const x=foot.x,z=foot.z
   const m=tr(side*air*4,hop+lift-lowest+air*(side<0?6:1),advance-(gait?z:0)).multiply(rot(x,0,z,pitch))
   shoes[side]=m
   const ankle=point(m,x,bird?4:21,z)
   const top=point(torso,x,hip,gait?0:z)
   const length=hip-(bird?4:21)
   const reach=hypot(top[1]-ankle[1],top[2]-ankle[2])
   const fold=run?(mount?16:bird?2:10)*sin(PI*swing):0
   const knee=hypot(fold,.49*sqrt(max(0,length*length-reach*reach)))
   for(const item of rig.parts)if(item.kind==='leg'&&item.side===side)leg(item.part,ankle,top,knee,bird)
  }
  if(mount){
   const tree=model.root.getObjectByName('Evergreen').position
   body.tree=local(tree.x,tree.y,tree.z,0,0,wave*(.36+.38*sin(3*a))+.04*sin(a*2))
   body.cloud=tr(2.8*sin(a),1.5*sin(a*2)-bounce*.42,0).multiply(torso)
   body.eye=torso
  }else if(bird){
   const bob=gait?sin(2*a-.4):sin(a)
   body.head=tr(0,0,(gait?5:1.3)*bob+word*2).multiply(local(0,131,19,.046*bob+word*.095,.1*wave,.045*wave))
   body.eye=body.head
   body.crown=body.head.clone().multiply(rot(0,184,16,-.045*bob,.02*stride,-.085*wave*sin(3*a)))
   body.bill=body.head.clone().multiply(rot(0,151,42,.22*word))
   body.tail=local(0,64,-49,.06*sin(a*2+.4)+load*.12,0,0)
   for(const side of [-1,1]){
    const spread=(side<0?wave*(1.13+.31*cos(4*a+.7)):0)+air*(1.02+.41*sin(4*a))+(run?.23+.17*sin(a*2):.045*(1+cos(a)))
    body['wing'+side]=local(49*side,94,3,.085*stride*side,side*-.38*spread,side*spread)
   }
  }else{
   body.head=local(0,166,3,.04*sin(a)+word*.072-.57*lean,.052*sin(a)+speech*.10*sin(2*a),.042*sin(a-.32)-wave*.09)
   body.eye=body.head
   body.mouth=body.head
   const arm=(run?.69:.43)*stride
   body.arm1=local(38,151,1,.39*arm-.12*air+.026*sin(2*a),0,.09*air+.035*wave)
   body['arm-1']=local(-37,151,0,-arm-.42*air-.34*speech-.6*wave,.15*wave,-wave*(1.93+.23*sin(3*a))-.36*air-.13*word)
  }
  for(const {part,kind,side,center} of rig.parts){
   if(kind==='leg')continue
   const m=kind==='boot'?shoes[side]:kind==='arm'||kind==='wing'?body[kind+side]:kind==='neck'?body.head:body[kind]
   const p=part.p,out=part.moved
   move(p,out,m)
   if(kind==='eye'&&bird&&model.parts[0].hasOwnProperty('feature')){
    // The eye slides around the bill in rest space, before the nod.
    // Conjugate that slide so the renderer cannot rotate the nod itself.
    const U=cos(yaw),V=sin(yaw),far=part.eye*V>0
    const angle=-max(-.78,min(.78,Math.atan2(V,U)))
    const inset=max(0,min(1,((far?.64:-.06)-U)*3.2))*6
    const slide=tr(0,0,-inset).multiply(rot(0,0,19,0,angle))
    const restore=slide.clone().invert()
    if(far)slide.premultiply(tr(0,0,-6*ease((.54-U)/.47)))
    move(p,out,restore.multiply(m).multiply(slide))
   }
   if(kind==='eye'&&facePlane){
    // The head's silhouette rotates on a constrained drawing plane. Carry
    // its offsets into the eye's true 3D frame, including the profile slide.
    const U=cos(yaw),V=sin(yaw),S=hypot(U,.72*V),side=part.eye
    const angle=side*V<0?.62*side*max(0,1-1.8*abs(U))**2:0
    const C=cos(angle),D=sin(angle)
    for(let i=0;i<p.length;i+=3){
     const dx=(out[i]-p[i])*S,dz=dx*(.72*.72-1)*U*V/(S*S)
     const x=dx*U-dz*V,z=dx*V+dz*U
     out[i]=p[i]+x*C-z*D/.72
     out[i+2]=p[i+2]+z*C+x*D*.72
    }
   }
   if(kind==='neck'&&part.o.name!=='Head'){
    // Apply the same blend at coincident rings, including the two scarf bands.
    const e=torso.elements
    for(let i=0;i<p.length;i+=3){
     const x=p[i],y=p[i+1],z=p[i+2],w=1-ease((y-101)/34)
     out[i]+=w*(e[0]*x+e[4]*y+e[8]*z+e[12]-out[i])
     out[i+1]+=w*(e[1]*x+e[5]*y+e[9]*z+e[13]-out[i+1])
     out[i+2]+=w*(e[2]*x+e[6]*y+e[10]*z+e[14]-out[i+2])
    }
   }
   if(kind==='eye'&&blink){
    for(let i=1;i<p.length;i+=3)out[i]-=(p[i]-center)*.88*blink
   }
   if(kind==='mouth'&&word){
    for(let i=1;i<p.length;i+=3)out[i]-=word*4*ease(1-abs(p[i-1])/8)
   }
  }
  return true
 }
 return {timing,sample}
})()
