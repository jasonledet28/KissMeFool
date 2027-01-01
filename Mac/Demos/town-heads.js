// Stock fittings whose outer contours cannot be turned as a single
// stack of horizontal ellipses. All surfaces use the saved bind space.
function sculptTownHead(role,p,lead,skip,stamp,postFit){
 const {ring,seam,dye}=townFabric
 const skin=0xfff9ea,black=0x241d17,tag=role==='r21'?221:224
 const {origin,l}=p,h=l.h*l.scale,w=l.w*l.scale
 const low=origin.y-h*(1-l.py),mid=low+h/2
 const mesh=new T.Group(),node=group(mesh,origin.x,mid,lead)
 const shape=([y,r,d],a)=>V(r*sin(a),y,d*cos(a))
 function dot(color,x,y,z,a,b,c,id=tag){
  const ball=add(node,new T.Mesh(new T.SphereGeometry(1,40,28),mat(color)),x,y,z)
  ball.scale.set(a,b,c)
  return dye(ball,id)
 }
 const line=(r,pts,c=black,id=tag)=>dye(path(node,c,r,pts,24),id)
 const inside=v=>Math.sqrt(max(0,v))
 const pow=(v,s)=>Math.sign(v)*abs(v)**s
 let depth,surface
 // The original ink landmarks stay in the saved head frame. Raised
 // eyes and attachments share its turn and never change with the camera.
 const mail=role==='mail',roundEars=mail||role==='surveyor'
 function openEar(seat,s){
  const pin=(x,y,z)=>V(s*x,y,z)
  const stroke=(r,points)=>dye(path(seat,black,r,points,32),tag)
  const ear=dye(add(seat,new T.Mesh(new T.SphereGeometry(1,48,32),mat(skin))),tag)
  ear.scale.set(15.8,16.8,13.6)
  // The front lip sinks into the cheek. Keep the helix open.
  const bowl=(y,z)=>z+2.8*ease((z+1)/9)*ease((16-abs(y))/8)
  const vertices=ear.geometry.attributes.position
  for(let i=0;i<vertices.count;i++)vertices.setZ(i,bowl(16.8*vertices.getY(i),13.6*vertices.getZ(i))/13.6)
  const rim=Array.from({length:48},(_,i)=>{
   const a=.64+(TAU-1.24)*i/47
   // Roll the rim around the tilted ear so the arc carries through the turn.
   const roll=roundEars?1.65*ease(-cos(a)):0
   return pin(-.45+roll,(roundEars?16:15.6)*sin(a),13.85*cos(a)-2.6*ease(cos(a)))
  })
  // Sink both ends into the ear instead of exposing the tube caps.
  const curl=new T.CatmullRomCurve3(rim)
  const tube=new T.TubeGeometry(curl,56,roundEars?2.94:2.7,10,false)
  const pos=tube.attributes.position
  for(let k=0;k<=56;k++){
   const center=curl.getPointAt(k/56)
   const back=roundEars?ease((-center.z-6)/7):0
   const weight=ease(min(k,56-k)/8)*(1-.19*back)
   for(let j=k*11;j<k*11+11;j++){
    const v=new T.Vector3().fromBufferAttribute(pos,j).lerp(center,1-weight)
    pos.setXYZ(j,v.x,v.y,v.z)
   }
  }
  dye(add(seat,new T.Mesh(tube,mat(black))),tag)
  // Follow the round side wall so the fold carries through the turn.
  stroke(1.58,Array.from({length:25},(_,i)=>{
   const a=.18+2.96*i/24,y=5.4*sin(a)-1.35,z=6.3*cos(a)+(roundEars?1.6:.2)
   return pin(15.15*inside(1-(y/16.8)**2-(z/13.6)**2),y,z)
  }))
 }
 if(roundEars){
  depth=mail?52:57
  const rx=mail?55.5:63,ry=mail?51.5:61
  surface=(x,y)=>depth*inside(1-(x/rx)**2-(y/ry)**2)
  dot(skin,0,0,0,rx,ry,depth)
  const frames=group(node)
  frames.name='glasses'
  const wire=(r,points)=>dye(path(frames,black,r,points,40),tag)
  for(const side of [-1,1]){
   // A single ear per side. The bowl opens toward the cheek.
   const seat=group(node,(mail?54:61)*side,mail?-6.5:-4.5,5)
   seat.name=side<0?'ear_left':'ear_right'
   const form=group(seat)
   if(mail)form.scale.set(.85,.86,.88)
   else form.scale.set(.966,.92,.98)
   form.rotation.y=-side*.33
   openEar(form,side)
   if(mail){
    // Keep a small stud on the lobe as it turns with the ear.
    const stud=group(seat,side*5.4,-14,4.6)
    stud.name=side<0?'earring_left':'earring_right'
    dye(egg(stud,0xffc43b,0,0,0,7,7.3,7,32),225)
   }
   // The temples run outside the skull and sit on top of each ear.
   // Tilt each hoop gently around the face. The bridge and hinges
   // share the same depth as the rims at their attachment points.
   wire(2.15,Array.from({length:65},(_,i)=>{
    const a=TAU*i/64,x=(mail?20.25:21)+15.5*sin(a)
    return V(side*x,15.5*cos(a),surface(x,(mail?10:15.5)*cos(a))+(mail?3.3:4.15))
   }))
   const hinges=mail?[[35.2,2.8,43.2],[41,3.7,37],[50,5.1,26.2],[55,5.9,13],[55,6,7],[55,5,4]]:[[35.2,2.8,51.2],[42,3.7,44.1],[53,5.4,32.6],[61,7.6,20],[63,9.3,12],[64,9.5,7],[64,8,4]]
   const temple=new T.CatmullRomCurve3(hinges.map(([x,y,z])=>V(side*x,y,z)))
   wire(1.42,temple.getPoints(32))
  }
  wire(1.5,Array.from({length:17},(_,i)=>{
   const x=(i-8)*.72
   return V(x,1.5-.046*x*x,depth+(mail?3:3.85)+.48*(1-(x/5.76)**2))
  }))
  for(const id of ['ear_left','ear_right','glasses'])skip.add(id)
  if(mail){skip.add('earring_left');skip.add('earring_right')}
  if(mail&&stamp){
   // Slouch the crown over the right temple. The visor is an independent
   // dark crescent under the band, with the stamp on the curved crown.
   // Keep the band, brim and print together around the saved Parts pivot.
   const seat=group(node)
   seat.name='hat'
   const hat=group(seat,4,39,0)
   if(postFit){
    const {l:h,ref}=postFit
    const x=ref.x-l.x,y=l.y-ref.y-(mid-origin.y)
    const ratio=h.scale/ref.scale
    seat.position.set(x+h.x-ref.x,y+ref.y-h.y,0)
    seat.rotation.z=(ref.r-h.r)*Math.PI/180
    seat.scale.set((h.flip===ref.flip?1:-1)*ratio*(h.scaleX||1)/(ref.scaleX||1)*h.w/ref.w,
                   ratio*(h.scaleY||1)/(ref.scaleY||1)*h.h/ref.h,ratio)
    hat.position.x+=-x+(ref.px-h.px)*ref.w*ref.scale
    hat.position.y+=-y+(h.py-ref.py)*ref.h*ref.scale
   }
   hat.rotation.z=-.118
   const shell=[[0,0,0],[0,54,52],[1,59,55],[6,61,57],[13,61,57],[20,59,55],[26,54,51],[31,47,45],[35,39,38],[38,30,30],[40,19,20],[41,8,9],[41.25,0,0]]
   ring(hat,227,0x668f8c,shell,shape,88)
   ring(hat,227,black,[[-7,0,0],[-7,47,47],[-5,54,53],[2,58,55],[4,58,55],[4,0,0]],shape,80)
   const bill=add(hat,new T.Mesh(new T.SphereGeometry(1,64,18),mat(black)),3,-2,38)
   bill.scale.set(56,6.3,31)
   dye(bill,227)
   townFabric.print(hat,227,'postal_patch',stamp,(u,v)=>{
    const x=30*u,y=20+30*v,j=shell.findIndex(r=>r[0]>y)
    const [a,b,c]=shell[j-1],[e,f,g]=shell[j],t=(y-a)/(e-a)
    return V(x,y,mix(c,g,t)*inside(1-(x/mix(b,f,t))**2)+.48)
   })
   for(const id of ['hat','postal_patch'])skip.add(id)
  }
 }else if(role==='pizza'){
  // Sal's temples wrap beneath a side part. The fringe sweeps back
  // into the sideburns and leaves an open crescent around each ear.
  depth=59
  // A broad jaw with rounded corners. Keep the eyes and mouth seated
  // on the same cross sections as the cheeks throughout the turn.
  const cheek=y=>y>0?68*inside(1-(y/64)**2):68*(1+.1*y/64)*max(0,1-abs(y/61)**3.35)**(1/3.35)
  const reach=y=>59*inside(1-(y/(y<0?61:64))**2)
  surface=(x,y)=>reach(y)*inside(1-(x/max(.01,cheek(y)))**2)
  ring(node,tag,skin,Array.from({length:65},(_,i)=>(i>32?61:64)*cos(PI*i/64)),(y,a)=>V(cheek(y)*sin(a),y,reach(y)*cos(a)),80)
  // One swept crown. The first two rings tuck the hairline into the
  // forehead, then the combed section rolls forward over the temples.
  const crown=(row,a)=>{
   const x=sin(a),z=cos(a),side=abs(x),rear=ease((.311-z)/.685)
   const part=ease((side-.44)/.14)
   const temple=mix(23+14*x*x-5*x,6+7*ease((side-.84)/.14),part*ease((side-.52)/.32))
   const edge=mix(temple,-59+14*side*side,rear)
   const r=inside(1-(edge/64)**2)
   const lift=10*x+9*exp(-(((x+.76)/.22)**2))*ease(z+.5)
   const [y,w,d,c,dx=0]=[
    [edge,64*r,56*r,0],
    [edge,69*r,60*r,0],
    [edge+3,71*r+rear*7,64*r+rear*10,0],
    [mix(edge,51,.39),71,71,0],
    [45+lift*.19,70,74,3],
    [56+lift*.35,66,72,5],
    [68+lift*.78,57,63,6,2],
    [77+lift*.72,46,44,9,4],
    [82+lift*.36,26,25,10,8],
    [83,0,0,10,10]
   ][row]
   return V(w*x+dx,y,d*z+c)
  }
  function comb(f,a){
   const i=min(8,Math.floor(f))
   const p=crown(i,a),q=crown(i+1,a),t=f-i
   const u=q.clone().sub(crown(max(0,i-1),a)),v=crown(min(9,i+2),a).sub(p)
   const pt=p.lerp(q,ease(t)).addScaledVector(u,.5*t*(1-t)**2).addScaledVector(v,-.5*t*t*(1-t))
   if(f>=1&&pt.y<0){
    const radius=inside(1-(pt.y/64)**2)
    const k=max(1,radius/hypot(pt.x/70,pt.z/62))
    pt.x*=k;pt.z*=k
   }
   return pt
  }
  ring(node,tag,black,Array.from({length:37},(_,i)=>i/4),comb,112)
  // The short rolled end of the part tucks into the longer wave.
  const curl=dot(black,-37,67,14,19,12,20)
  curl.rotation.z=-.42
  function streak(fn){
   line(1.15,Array.from({length:37},(_,i)=>{
    const [f,a]=fn(i/36)
    return comb(f,a).add(V(.42*sin(a),0,.42*cos(a)))
   }),0x806957)
  }
  streak(t=>[4.71+.66*sin(t*PI),-.55+1.00*t])
  streak(t=>[4.22+.24*sin(t*PI),-.12+.54*t])
  for(const s of [-1,1]){
   streak(t=>[5.12+.87*sin(PI*t)-1.5*t*t,s*(1.21+.95*t)])
   streak(t=>[2.67+.75*t,s*(2.01+.1*sin(PI*t))])
   // The temple runs behind the ear. The rim opens toward the cheek
   // and the smaller fold follows the skin independently of view.
   const cy=-5,cz=4
   const seat=group(node,s*69,cy,cz)
   seat.name=s<0?'ear_left':'ear_right'
   openEar(seat,s)
   const tuft=dot(black,15*s,-23,51,19,10,9.5)
   tuft.rotation.set(0,s*.36,-s*.23,'YXZ')
   line(2.15,Array.from({length:11},(_,i)=>{
    const x=s*(7+1.85*i),y=17-i*(s<0?.74:.45)+.35*sin(i*.35)
    return V(x,y,surface(x,y)+.7)
   }))
  }
  for(const id of ['hair','ear_left','ear_right','brow_left','brow_right','mustache'])skip.add(id)
 }else if(role==='r10'||role==='buyer'||role==='r16'){
  const dog=role==='r10',bones=role==='r16'
  const rx=w*.49,ry=bones?51:h*.49,cy=bones?9:0
  depth=rx*.86
  const radius=(x,y)=>depth*inside(1-(x/rx)**2-((y-cy)/ry)**2)
  surface=radius
  dot(skin,0,cy,0,rx,ry,depth)
  if(dog){
   // Pendant ears curve around the sides. The spot is a curved patch
   // of fur, and the nose and mouth sit on a separate projecting muzzle.
   for(const s of [-1,1]){
    const ear=group(node,s*40,s<0?38:33,-3)
    ear.rotation.z=s*.26
    ring(ear,tag,black,[[1,0,0],[0,8,6],[-8,13,10],[-30,16,14],[-52,19,17],[-65,17,14],[-72,10,9],[-75,0,0]],([y,r,d],a)=>V(s*min(8,-y*.32)+r*sin(a),y,d*cos(a)))
   }
   ring(node,tag,black,[0,.25,.5,.75,1],(r,a)=>{
    const x=-15+16*r*sin(a),y=6+17*r*cos(a)
    return V(x,y,radius(x,y)+.55)
   })
   dot(skin,-2,-21,40,25,18,19,225)
   dot(black,-1,-14,58,10,6,6,225)
   for(const id of ['nose','ear_left','ear_right','eye_spot','muzzle'])skip.add(id)
   surface=(x,y)=>y<-13?40+19*inside(1-((x+2)/25)**2-((y+21)/18)**2):radius(x,y)
  }else if(bones){
   // Curve the teeth around the jaw instead of projecting the bars
   // across a flat chin. The fracture continues over the forehead.
   const rows=[[-59,0,0],[-58,25,28],[-55,30,34],[-51,32,36],[-24,33,38],[-15,32,34],[0,0,0]]
   const jaw=([y,r,d],a)=>V(r*pow(sin(a),.59),y,9+d*pow(cos(a),.59))
   const chin=group(node)
   p.chin=chin
   ring(chin,tag,skin,rows,jaw)
   for(const a of [-.96,-.31,0,.31,.96])dye(path(chin,black,1.65,[-48,-41,-35].map(y=>jaw([y,32.8,37.5],a))),tag)
   dye(path(chin,black,1.56,Array.from({length:25},(_,i)=>jaw([-41,33,37.6],(i-12)*.105))),tag)
   line(1.06,[[-15,57],[-8,49],[-12,46],[-5,39]].map(([x,y])=>V(x,y,radius(x,y)+.56)))
   surface=(x,y)=>max(radius(x,y),y<-23?46:0)
   const nose=new T.Shape()
   nose.moveTo(0,4);nose.lineTo(5,-4);nose.lineTo(-5,-4);nose.closePath()
   dye(add(node,new T.Mesh(new T.ExtrudeGeometry(nose,{depth:10,bevelEnabled:false}),mat(black)),0,-19,38),tag)
   skip.add('mouth');skip.add('nose')
  }else{
   // A close nape and swept temples leave a small uninked skin notch.
   ring(node,tag,black,Array.from({length:32},(_,i)=>i/31),(t,a)=>{
    const edge=mix(-60,11,ease((cos(a)+.154)/.42))
    const cap=ease((cos(a)-.23)/.3)
    const y=mix(edge,55,t)
    const radius=inside(1-(y/64)**2)
    return V((66.5-6*cap)*radius*sin(a),y,(59-7*cap)*radius*cos(a)-3)
   },96)
   for(const s of [-1,1]){
    dot(black,60.7*s,12,17,4.2,14,7)
    const seat=group(node,59*s,-1.5,2.2)
    seat.name=s<0?'ear_left':'ear_right'
    const ear=add(seat,new T.Mesh(new T.SphereGeometry(1,40,28),mat(skin)))
    ear.scale.set(9.4,11.7,11.3)
    ear.rotation.x=-.22
    dye(ear,tag)
   }
   // Two swept halves meet under the nose. Anchor each to the cheek.
   for(const side of [-1,1]){
    const tuft=dot(black,side*13,-24,50,16,6.8,10)
    tuft.rotation.z=-side*.23
    tuft.rotation.y=side*.36
   }
   skip.add('mustache');skip.add('mustache_right')
  }
 }else if(['kid','r9','r15','r0','r26','r28','r32'].includes(role)){
  const rabbit=role==='r0',fish=role==='r26',dino=role==='r32',monster=role==='r28'
  const rx=w*.49,ry=h*.49,off=w*(.5-l.px)
  depth=rx*(fish?.77:.88)
  // The jaw leads the forehead. Round the cheeks across the face
  // while preserving the broader, squared silhouette in front.
  const n=dino?2.84:monster||rabbit?2.16:2
  const jaw=y=>dino?8*ease((-y+1)/22):0
  const bend=dino?1.52:n
  // Roll both cheeks into a shallow bridge so the near eye has paper
  // beyond it in profile. Use the identical surface for the face ink.
  const rounded=['kid','r9','r15'].includes(role)
  const bridge=(x,y)=>rounded?(role==='kid'?2.4:9.8)*Math.exp(-((x/9)**2)-((y+2)/21)**2):0
  surface=(x,y)=>{
   const r=max(0,1-abs(y/ry)**n)**(1/n)
   return jaw(y)+bridge(x-off,y)+depth*r*max(0,1-abs((x-off)/(rx*r||1))**bend)**(1/bend)
  }
  const rows=Array.from({length:41},(_,i)=>-PI*.5+PI*i/40)
  ring(node,tag,skin,rows,(b,a)=>{
   const latitude=pow(cos(b),2/n)
   const y=ry*pow(sin(b),2/n)
   const x=rx*pow(sin(a),2/bend)*latitude
   return V(off+x,y,jaw(y)+depth*pow(cos(a),2/bend)*latitude+(cos(a)>0?bridge(x,y):0))
  },64)
  const gold=0xffc242
  if(dino||monster){
   for(const side of [-1,1]){
    const id=(dino?'spike_':'horn_')+(side<0?'left':'right')
    const base=group(node,dino?(side<0?-26:12):side*30,ry-18,side*(dino?12:2))
    const horn=dino?[[0,0,14],[12,0,13],[25,-2,7],[39,-4,1],[40,-4,0]]:
     [[-11,-5,13,.88],[-3,4,13,.82],[3,10,10.5,.65],[10,14,8,.46],[19,16,5,.19],[29,16,2.2,-.08],[37,14,0,-.14]]
    const arc=([y,x,r,t=0],a)=>V(side*(x+r*sin(a)*cos(t)),y-r*sin(a)*sin(t),.88*r*cos(a))
    ring(base,225,dino?0x8cb76a:skin,horn,arc,32).name=id
    if(monster)for(const k of [2,3])seam(base,225,black,1.13,a=>arc(horn[k],a))
    skip.add(id)
   }
  }else if(fish){
   // A fanned tail and a rounded dorsal fin keep thickness at the root.
   const fin=([x,r,d],a)=>V(x+3*cos(a)**2,r*sin(a),d*cos(a))
   ring(node,225,gold,[[-67,28,0],[-66,28,2],[-61,25,6],[-50,20,9],[-35,13,10],[-28,0,0]],fin).name='tail_fin'
   const top=group(node,8,ry-9)
   ring(top,225,gold,[[0,24,10],[7,21,9],[16,14,7],[23,7,5],[28,2,2],[29,0,0]],shape).name='top_fin'
   for(const side of [-1,1]){
    for(const y of [-1,1])dye(path(node,black,1.06,[V(-65,y*13,side*1.8),V(-60,y*11,side*4.9),V(-57,y*9,side*6.3)]),225)
    dye(path(top,black,1.12,[V(-6,7,side*8.7),V(-2,11,side*8),V(0,14,side*7.3)]),225)
   }
   for(const pts of [[[-22,-18],[-16,-8],[-15,2],[-18,12],[-23,20]],[[-33,-6],[-29,0],[-33,5]]])
    line(1.4,pts.map(([x,y])=>V(x,y,surface(x,y)+.32)))
   skip.add('tail_fin');skip.add('top_fin')
  }else if(rabbit){
   // The two ears have intentionally different silhouettes. Give the
   // folded tip a forward curl and inset the blush on the straight ear.
   const left=group(node,-26,ry-12)
   const ear=([x,y,r,d],a)=>V(x+r*sin(a),y,d*cos(a))
   ring(left,225,skin,[[0,0,6,6],[-2,21,7,8],[-6,43,11,10],[-10,62,15,11],
    [-12,72,14,10],[-12,79,11,8],[-12,83,5,5],[-12,84,0,0]],ear).name='ear_left'
   const pink=add(left,new T.Mesh(new T.SphereGeometry(1,30,26),mat(0xe99191)),-8,48,8.48)
   pink.scale.set(5.8,23,3.16);pink.rotation.z=.185;pink.rotation.x=.082;dye(pink,225)
   const right=group(node,19,ry-11)
   const curve=new T.CatmullRomCurve3([V(),V(0,30),V(5,53),V(14,65,1),V(25,61,4),V(32,47,8),V(33,40,9)])
   const cross=Array.from({length:41},(_,i)=>[curve.getPoint(i/40),curve.getTangent(i/40),5.4+4.5*i/40])
   ring(right,225,skin,cross,([p,t,r],a)=>V(p.x+t.y*r*sin(a),p.y-t.x*r*sin(a),p.z+r*cos(a)),30).name='ear_right'
   dye(egg(right,skin,33,40,9,9.9,9.9,9.9,24),225)
   for(const side of [-1,1]){
    const y=side>0?-10:-15
    for(const d of [-1,1])line(1.12,[V(side*31,y,surface(side*31,y)),V(side*43,y+3*d,31),V(side*56,y+6*d,23)])
    skip.add(side>0?'whiskers_right':'whiskers_left')
   }
   dot(black,1,-10,surface(1,-10),5.2,3.6,4.6)
   for(const id of ['ear_left','ear_right','nose'])skip.add(id)
  }
 }else if(role==='r7'||role==='r21'){
  const tv=role==='r21',r=w*.5,m=h*.5
  depth=tv?35:29
  const square=([y,s],a)=>V(r*pow(sin(a),.24)*s,y,depth*pow(cos(a),.24)*s)
  ring(node,tag,skin,[[-m,0],[-m,.85],[-m+1,.93],[-m+4,.98],[-m+9,1],[m-9,1],[m-4,.98],[m-1,.93],[m,.85],[m,0]],square,72)
  const panel=(x,y,z=0)=>V(x,y,surface(x,y)+z)
  surface=x=>depth*max(0,1-abs(x/r)**(2/.24))**.12
  // The inset screen is part of the front wall, with a separate
  // terminal and speaker slits on the back.
  function display(parent,col,y,rx,ry,offset){
   const a=Array.from({length:64},(_,i)=>{
    const f=TAU*i/64,x=rx*pow(sin(f),.35)
    return panel(x,y+ry*pow(cos(f),.35),offset)
   })
   a.push(a[0]);dye(path(parent,col,2,a,80),tag)
  }
  if(tv){
   display(node,black,10,51,34,.4)
   // The face belongs to the cabinet. Both eyes remain a rigid pair
   // even while walking or hopping.
   for(const side of [-1,1])dot(black,side*8,10,depth+.5,3.65,9.25,1.25)
   skip.add('eye_left');skip.add('eye_right')
   const bolt=[[1,-29],[-6,-40],[0,-40],[-2,-46],[7,-36],[1,-36],[5,-29],[1,-29]]
   line(1.62,bolt.map(([x,y])=>panel(x,y,.5)))
   line(1.24,[[2,-31],[-3,-38],[3,-38],[-1,-43]].map(([x,y])=>panel(x,y,1.9)),gold)
  }else{
   dye(box(node,black,0,3,depth,81,41,1.25),tag)
   for(const s of [-1,1]){
    dot(black,47*s,-39,depth-.3,2.8,2.8,1.1)
    dot(skin,55*s,0,0,8.4,17,14,225)
   }
   skip.add('ear_left');skip.add('ear_right')
  }
  for(let i=-2;i<=2;i++)line(1.12,[V(-15,i*6,-depth),V(0,i*6,-depth),V(15,i*6,-depth)])
 }else if(role==='r13'){
  const r=h*.5
  depth=r
  // The dark lens sits in a cream rim. Eyes are seated directly on
  // the curved glass instead of riding on an inflated black disc.
  dot(skin,0,0,0,r,r,r)
  for(const s of [-1,1])dot(skin,s*59,-1,0,12.6,21.5,16.7,225)
  const glass=(u,a)=>V(u*48*sin(a),1+u*41*cos(a),inside(r*r-(u*48*sin(a))**2-(1+u*41*cos(a))**2)+.54)
  ring(node,tag,black,[0,.12,.25,.38,.5,.6,.7,.8,.88,.94,1],glass,64)
  surface=(x,y)=>inside(r*r-x*x-y*y)+.55
  for(let i=0;i<2;i++){
   const pts=Array.from({length:9},(_,j)=>{
    const x=-31+10*i+j*1.46,y=11+j*1.46
    return V(x,y,surface(x,y)+.5)
   })
   line(1.6,pts,skin)
  }
 }else if(role==='spritz'){
  // Cylindrical paint can with rolled metal lips, domed lid and drips.
  depth=49
  ring(node,tag,skin,[[-66,0,0],[-66,51,46],[49,51,46],[49,0,0]],shape)
  for(const y of [-62,47])ring(node,225,skin,[[y-5,49,45],[y-5,57,51],[y+5,57,51],[y+5,49,45]],shape)
  dot(0x76b5aa,0,48,0,41,19,38)
  const drip=(t,a)=>shape([42-t*(10+10*(.5+.5*sin(5*a+.65))**2),51.5,46.5],a)
  ring(node,226,0xe26643,[0,.5,1],drip,80)
  seam(node,226,black,1.25,a=>drip(1,a))
  surface=x=>46*inside(1-(x/51)**2)
  for(const [x,y,r,c] of [[30,-20,4.25,0xffc83d],[24,-16,1.65,0xe26643],[34,-13,1.6,0x76b5aa]])
   dot(c,x,y,surface(x,y),r,r,.74).rotation.y=Math.asin(x/51)
  // A rounded actuator with a raised outlet and a paper label wrapped
  // around the back of the can. Both travel with the original head.
  const button=group(node,-3,74,0)
  ring(button,227,0xffc83d,[[-12,0,0],[-12,16,14],[10,16,14],[12,14,12],[12,0,0]],
   ([y,r,d],a)=>V(r*pow(sin(a),.35),y,d*pow(cos(a),.35)))
  dot(black,-3,75,14,5.6,5.6,2.6,227)
  dot(skin,-3,75,16.3,2.55,2.55,1,227)
  const back=(x,y)=>V(x,y,-surface(x)-.45)
  for(const y of [-30,-3])line(1,[-21,-14,-7,0,7,14,21].map(x=>back(x,y)))
  for(const x of [-21,21])line(1,[back(x,-30),back(x,-3)])
  for(const x of [-15,-11,-5,-1,5,10,15])line(x===-5||x===10?1.55:.83,[back(x,-25),back(x,-8)])
  skip.add('nozzle')
 }else if(role==='r31'){
  // Four independent rounded fingers and a turned thumb. Join each
  // at the palm, with the crease running into the base of the web.
  depth=22
  const rows=[[-73,0,0],[-71,18,9],[-65,31,15],[-55,40,19],[-43,44,21.4],[-30,45,22],
   [-13,44,20.5],[-5,43,17],[1,38,13],[6,31,8],[8,0,0]]
  const palm=group(node,6)
  ring(palm,tag,skin,rows,shape)
  surface=(x,y)=>22*inside(1-((x-6)/45)**2)-.25
  for(const [x,bottom,tip,top,r,z] of [[-13,-16,-24,38,10.1,4],[6,-12,0,67,10.4,0],
    [25,-10,23,73,10.2,-2],[41,-14,49,58,10,1],[-22,-48,-48,-7,11,5]]){
   const a=V(x,bottom,z),b=V(tip,top-r,z+2)
   dye(rod(node,skin,r+1,a,b,r,32),tag)
   dot(skin,b.x,b.y,b.z,r,r,r)
  }
  for(const face of [-1,1])for(const [x,y,dx] of [[-7,-11,-4],[13,-2,-1],[32,-4,2]]){
   const pts=[]
   for(let i=0;i<=14;i++){
    const v=i/14
    pts.push(V(x+dx*v,y+v*11,face*mix(16*inside(1-((x-6)/45)**2),5,v)))
   }
   line(1.4,pts)
  }
 }else if(role==='r14'){
  // Distribute the four saved glints around the point in depth.
  // Each glint has a shallow bevel so it survives a full orbit.
  for(const [x,y,z,r] of [[-47,57,19,8.8],[-23,52,-55,7.3],[21,65,51,5.9],[49,52,-20,9.1]]){
   const star=new T.Shape()
   for(let k=0;k<10;k++){
    const a=TAU*k/10,b=r*(k%2?.49:1)
    star[k?'lineTo':'moveTo'](b*sin(a),b*cos(a))
   }
   star.closePath()
   const geo=new T.ExtrudeGeometry(star,{depth:3,bevelSize:.5,bevelThickness:.8,bevelSegments:2})
   const spark=dye(add(node,new T.Mesh(geo,mat(0xffc340)),x,y,z),228)
   spark.rotation.y=Math.sign(z)*.52
  }
  skip.add('stars_back');skip.add('stars_front')
  // Bevel the concave perimeter and round each point in depth.
  depth=26
  const tips=[[.52,.015],[.61,.32],[.995,.40],[.69,.63],[.753,.996],[.36,.808],[.065,.924],[.185,.605],[.008,.306],[.34,.30]]
   .map(([x,y])=>V((x-.5)*w,(.5-y)*h))
  // Subdivide the entire face, including its centre. Triangulating
  // across the rim alone leaves the eyes above a recessed cheek.
  const border=[]
  for(const [i,tip] of tips.entries()){
   const prev=tips[(i+9)%10],next=tips[(i+1)%10]
   const a=tip.clone().lerp(prev,.071),b=tip.clone().lerp(next,.071)
   const bend=new T.QuadraticBezierCurve3(a,tip,b)
   for(let k=0;k<4;k++)border.push(bend.getPoint(k/4))
   const end=next.clone().lerp(tip,.071)
   for(let k=0;k<8;k++)border.push(b.clone().lerp(end,k/8))
  }
  surface=(x,y)=>depth*(1-.9*ease((hypot(x,y)-15)/55))
  const bands=Array.from({length:19},(_,i)=>[i/18,1])
  const back=bands.map(([r])=>[r,-1]).reverse()
  ring(node,tag,skin,[...bands,[1,0],...back],([r,f],a)=>{
   const p=border[Math.round(a*border.length/TAU)%border.length],x=p.x*r,y=p.y*r
   return V(x,y,f*surface(x,y)*(1-.35*ease((r-.92)/.08)))
  },border.length)
  for(const [x,y] of [[-37,-4],[-30,-5],[29,-8]])line(1.04,[0,2,4].map(k=>V(x+k,y+k,surface(x+k,y+k)+.2)))
 }else if(role==='r20'||role==='r25'){
  const rain=role==='r25'
  depth=w*.31
  const buds=[[-.34,-.045,.163,.232],[-.23,.152,.144,.224],[-.083,.256,.165,.24],
   [.139,.226,.174,.24],[.27,.143,.134,.188],[.337,-.069,.16,.239],
   [.228,-.241,.136,.222],[.028,-.248,.152,.25],[-.166,-.235,.149,.22],[0,0,.379,.359]]
  const shells=buds.map(([x,y,a,b],i)=>[x*w,y*h,a*w,b*h,depth*(i===9?1:.72)])
  for(const [x,y,a,b,d] of shells){
   const ball=dot(skin,x,y,0,a,b,d)
   if(rain){
    const {position,pigment}=ball.geometry.attributes
    for(let i=0;i<position.count;i++)if(y+position.getY(i)*b<-1+3*sin((x+position.getX(i)*a)*.074)){
     const k=i*4
     pigment.array[k]=178;pigment.array[k+1]=223;pigment.array[k+2]=242
    }
   }
  }
  surface=(x,y)=>max(...shells.map(([u,v,a,b,d])=>d*inside(1-((x-u)/a)**2-((y-v)/b)**2)))
  if(!rain)for(const [x,y] of [[-58,-4],[-53,-7],[43,-11]])line(1.02,[0,2,4].map(t=>V(x+t,y+t,surface(x+t,y+t)+.25)))
 }else if(role==='r29'){
  depth=54
  dot(skin,0,0,0,54,52.4,54)
  surface=(x,y)=>54*inside(1-(x/54)**2-(y/52.4)**2)
  const orbit=group(node,0,-4)
  orbit.rotation.z=.34;orbit.rotation.x=.18
  ring(orbit,229,0xffc340,[[0,68,68],[-3.6,75,75],[0,80,80],[3.6,75,75],[0,68,68]],shape,96)
  skip.add('ring');skip.add('ring_back')
 }else return false
 p.solidEyes=['mail','surveyor','pizza','r10','buyer','r16','kid','r9','r15','r0','r26','r28','r32','r14','r20','r25','r29','r31'].includes(role)
 p.radius=depth
 p.zAt=(x,y)=>lead+surface(x-origin.x,y-mid)
 p.tag=tag
 p.mesh=mesh
 return true
}
