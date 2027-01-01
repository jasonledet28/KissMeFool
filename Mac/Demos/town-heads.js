// Stock fittings whose outer contours cannot be turned as a single
// stack of horizontal ellipses. All surfaces use the saved bind space.
function sculptTownHead(role,p,lead,skip,stamp,postFit,parts,accents){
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
  const shell=ring(node,tag,tv?0xa9b0b3:skin,[[-m,0],[-m,.85],[-m+1,.93],[-m+4,.98],[-m+9,1],[m-9,1],[m-4,.98],[m-1,.93],[m,.85],[m,0]],square,72)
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
   // Graphite B. Mask the cream glass on the curved shell itself so it
   // stays under the bezel on turns and keeps the cabinet's ink ID.
   const screen=new T.Vector3(10,51,34)
   shell.material=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{screenRect:{value:screen}},
    vertexShader:`
     attribute vec4 pigment;
     varying vec4 tint; varying vec3 localPoint;
     void main(){
      tint=pigment; localPoint=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
    fragmentShader:`
     uniform vec3 screenRect;
     varying vec4 tint; varying vec3 localPoint;
     void main(){
      vec2 delta=(localPoint.xy-vec2(0.,screenRect.x))/screenRect.yz;
      vec2 q=pow(abs(delta),vec2(2./.35));
      bool glass=localPoint.z>0. && q.x+q.y<1.;
      gl_FragColor=vec4(glass?vec3(255.,249.,234.)/255.:tint.rgb,tint.a);
     }`
   })
   display(node,black,screen.x,screen.y,screen.z,.4)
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
  // A continuous painted cylinder, closed under both rolled rims.
  // Separate the button, lid and can so the nozzle keeps its own pivot.
  depth=51
  const tin=ring(node,tag,skin,[[-60,0,0],[-60,52,50],[48,52,50],[48,0,0]],shape,80)
  tin.name='Can'
  for(const y of [-59,47]){
   ring(node,225,skin,[[y-4.8,0,0],[y-4.8,56,54],[y-4.2,57.3,55.3],
    [y+4.2,57.3,55.3],[y+4.8,56,54],[y+4.8,0,0]],shape,80).name='Rolled rim'
  }
  ring(node,tag,0x76b5aa,[[49,43,41],[54,41.2,39.2],[58,38,36],[61,34,32],
   [63.4,29,27],[65.3,22,20],[66,14,12],[66,0,0]],shape,72).name='Lid'
  // A narrow central drop between two much wider scallops, as in Stand.
  const drip=(t,a)=>{
   const u=sin(3*a),v=cos(3*a)
   const scallop=6.5+11.6*u*u+14*Math.exp(-18*(1-v))
   return shape([43-t*scallop,52.4,50.4],a)
  }
  ring(node,226,0xe26643,[0,.5,1],drip,156)
  const edge=new T.CatmullRomCurve3(Array.from({length:156},(_,i)=>drip(1,i*TAU/156)),true)
  dye(add(node,new T.Mesh(new T.TubeGeometry(edge,180,1,7,true),mat(black))),226)
  surface=x=>50*inside(1-(x/52)**2)
  // The warm strip of reflected light on the approved can wraps with
  // its paint, stopping under the red edge and behind the bottom bead.
  const glint=dye(add(node,new T.Mesh(new T.PlaneGeometry(1,1,10,1),mat(0xe9dcc6))),tag)
  const shine=glint.geometry.attributes.position
  for(let i=0;i<shine.count;i++){
   const a=-1.065+.263*shine.getX(i)
   shine.setXYZ(i,52.22*sin(a),-9+94*shine.getY(i),50.2*cos(a))
  }
  // Rest the drops on the curved metal rather than beneath a tangent plane.
  for(const [x,y,r,c] of [[30,-20,4.25,0xffc83d],[24,-16,1.65,0xe26643],[34,-13,1.6,0x76b5aa]]){
   ring(node,tag,c,[0,.5,1],(t,a)=>{
    const u=x+r*t*sin(a)
    return V(u,y+r*t*cos(a),surface(u)+.45)
   },24)
  }
  const button=group(node,-3,74,0)
  button.name='nozzle'
  const square=([y,w,d],a)=>V(w*pow(sin(a),.32),y,d*pow(cos(a),.32))
  ring(button,227,0xffc83d,[[-10,0,0],[-10,16,14],[10,16,14],[12,14,12],[12,0,0]],square)
  dye(rod(button,black,5.9,V(0,1,13),V(0,1,16.5),5.5,32),227)
  dye(rod(button,skin,2.55,V(0,1,16),V(0,1,17),2.55,28),227)
  // The barcode and the spot of overspray around the far side turn
  // with the face. Keep the near paint dots on their original side.
  // The barcode is printed ink. Conform each bar to the same wall
  // so the far edge never puts a ridge in the silhouette.
  const stripe=(x,y,w,h)=>{
   const panel=new T.PlaneGeometry(w,h,Math.ceil(w/2.5),1)
   const points=panel.attributes.position
   for(let i=0;i<points.count;i++){
    const u=x+points.getX(i)
    points.setXYZ(i,u,y+points.getY(i),-surface(u)-.19)
   }
   dye(add(node,new T.Mesh(panel,mat(black))),tag)
  }
  for(const y of [-32,0])stripe(0,y,48.5,2.5)
  for(const x of [-23,23])stripe(x,-16,2.5,32)
  for(const x of [-17,-12,-6,-2,5,10,16])stripe(x,-16,x===-6||x===10?3.3:2,20)
  for(const [x,y,r,c] of [[-29,-23,3.45,0xffc83d],[-31,-16,1.52,0x76b5aa]]){
   ring(node,tag,c,[0,.5,1],(t,a)=>{
    const u=x+r*t*sin(a)
    return V(u,y+r*t*cos(a),-surface(u)-.19)
   },24)
  }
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
 }else if(['r3','r19','r22','r2','r17','r4'].includes(role)){
  // Give simple cream cheeks one continuous surface. Turning a stack
  // of inked scanlines made a black wedge at both poles in profile.
  const cat=role==='r3',bear=role==='r19',cap=role==='r22'
  const rx=w*.484,ry=h*(bear?.46:.48),cy=bear?-3:0
  depth=rx*(cat?.71:.91)
  const power=cat?2.5:2
  const radius=v=>max(0,1-abs(v)**power)**(1/power)
  surface=(x,y)=>depth*max(0,1-abs(x/rx)**power-abs((y-cy)/ry)**power)**(1/power)
  ring(node,tag,skin,Array.from({length:41},(_,i)=>i*PI/40-PI/2),(e,a)=>{
   const r=radius(sin(e)),k=2/power
   return V(rx*r*pow(sin(a),k),cy+ry*sin(e),depth*r*pow(cos(a),k))
  },60)
  for(const side of [-1,1]){
   const id=side<0?'ear_left':'ear_right'
   const ear=parts.get(id)
   if(!ear||!accents)continue
   const seat=group(node,ear.origin.x-origin.x,ear.origin.y-mid,-3)
   seat.name=id
   if(cat){
    const top=side<0?23:30
    ring(seat,tag,skin,[[-27,0,0,-side*7],[-19,11,13,-side*5],[-3,15.5,12,-side*2],[9,9.5,8,side*2],[top-3,2.2,2,side*11],[top,0,0,side*12]],
     ([y,r,d,x],a)=>V(x+r*sin(a),y,d*cos(a)),32)
   }else if(bear){
    const inset=group(seat,side*10,9)
    inset.rotation.y=side*.46
    dye(egg(inset,skin,0,0,0,20,20,12,32),225)
    dye(egg(inset,black,0,0,10.7,9,9,2.5,28),225)
    if(side>0)line(1.8,[V(49,47,3),V(58,51,4)])
   }else{
    seat.rotation.y=side*.6
    dye(egg(seat,skin,0,0,0,11.5,10,7.5,28),tag)
   }
   accents.push({id,target:seat})
   skip.add(id)
  }
  if(bear){
   // Two tufts break the crown but leave the eye-patch strap alone.
   for(const x of [-10,1])dye(rod(node,skin,7,V(x,50,0),V(x+6,60,0),1.2,12),tag)
  }
  if(cap&&parts.has('hat')){
   const crown=group(node,-4,22,1)
   crown.rotation.z=.192
   const green=0x22584a
   const rows=[[-4,0,0],[-4,41,41],[1,41,41],[11,40,40],[21,36,36],[30,29,29],[36,22,22],[40,14,14],[42,6,6],[42,0,0]]
   ring(crown,227,skin,rows,shape)
   seam(crown,227,black,1.55,a=>V(41*sin(a),-2,41*cos(a)))
   for(const a of [-.72,1.05,PI]){
    const pts=rows.slice(2,-1).map(([y,r])=>V(r*sin(a),y,r*cos(a)))
    dye(path(crown,black,1.27,pts,26),227)
   }
   dye(egg(crown,black,0,42,0,5,2.35,5,18),227)
   const brim=group(crown,24,-1.8,30)
   brim.rotation.y=.47;brim.rotation.x=.056
   dye(egg(brim,green,0,0,0,46,3.5,34,48),228)
   seam(brim,228,black,1.38,a=>V(46*sin(a),0,34*cos(a)))
   // Reuse the saved green emblem, cropped clear of the original bill.
   const image=parts.get('hat').image
   const inkTile=document.createElement('canvas')
   inkTile.width=91;inkTile.height=52
   const ctx=inkTile.getContext('2d')
   ctx.drawImage(image,46,32,91,52,0,0,91,52)
   const pixels=ctx.getImageData(0,0,91,52)
   for(let k=0;k<pixels.data.length;k+=4)
    if(pixels.data[k+1]-pixels.data[k]<16)pixels.data[k+3]=0
   ctx.putImageData(pixels,0,0)
   townFabric.print(crown,227,'Cap embroidery',inkTile,(u,v)=>{
    const y=19+22*v,a=.16+1.18*u
    const r=inside(42.3**2-y*y)
    return V(r*sin(a),y,r*cos(a))
   })
   skip.add('hat')
  }
 }else if(role==='r11'&&parts?.get('hat')?.l.k==='pose-90ce74b679c9241c288833dd'){
  // Mushroom's three saved spots sit on the dome. Close the underside
  // so the brim still reads when she tips her head over the plants.
  depth=40
  dot(skin,0,0,0,43,45,depth)
  surface=(x,y)=>depth*inside(1-(x/43)**2-(y/45)**2)
  const hat=group(node,0,7,0),red=0xd76044
  hat.rotation.z=.078
  const dome=(v,a)=>V(67*cos(v)*sin(a),61*sin(v),60*cos(v)*cos(a))
  ring(hat,227,red,Array.from({length:31},(_,i)=>i*PI/60),dome,80)
  ring(hat,227,skin,[[0,67,60],[-1.2,63,57],[-1.2,0,0]],shape,80)
  seam(hat,227,black,1.43,a=>dome(0,a))
  for(const [x,y,r] of [[-40,19,10],[-8,39,11.5],[33,27,9]]){
   ring(hat,227,skin,[0,.33,.66,1],(f,a)=>{
    const u=x+r*f*sin(a),v=y+r*.91*f*cos(a)
    return V(u,v,60*inside(1-(u/67)**2-(v/61)**2)+.5)
   },36)
  }
  skip.add('hat')
 }else if(role==='r30'){
  // Keep edited or missing layers in the ordinary saved-art fitter.
  // The two windows remain the original independent eye drawings.
  const stock=[
   ['head','pose-c9ac092fd2afbf8eacb812f8'],
   ['roof','pose-d4efc4b463911e74380f6970'],
   ['chimney','pose-5c96b7adc8d5515d5c7db5a6'],
   ['smoke','pose-8ef7de8bd15611f7008c5ddd']
  ]
  if(!accents||!stock.every(([id,key])=>{
   const layer=parts?.get(id)?.l
   return layer?.k===key&&layer.parent===(id==='head'?'body':'head')&&
    (layer.scaleX??1)===1&&(layer.scaleY??1)===1
  }))return false
  depth=34
  surface=()=>depth
  // Extrude a complete gable and one folded roof sheet. Both slopes
  // continue to the back wall, with a narrow overhang on all four sides.
  function gable(name,color,id,outline,d){
   const face=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y)))
   const geo=new T.ExtrudeGeometry(face,{depth:2*d,bevelEnabled:false})
   const part=dye(add(node,new T.Mesh(geo,mat(color)),0,0,-d),id)
   part.name=name
  }
  const eave=w/2-1,base=w/2-3
  gable('House',skin,tag,[[-base,-h/2],[base,-h/2],[eave,6],[0,h/2],[-eave,6]],depth)
  const roof=parts.get('roof'),span=roof.l.w/2-1
  const ridge=roof.origin.y-mid+roof.l.py*roof.l.h-1
  gable('roof',0xce5235,225,[[-span,5],[0,ridge],[span,5],[span-5,0],[0,ridge-10],[-span+5,0]],depth+5)
  for(const x of [-32,29])line(1.2,[V(x,-39,depth),V(x+2,-36.5,depth),V(x+4,-34,depth)])
  const stack=parts.get('chimney'),cx=stack.origin.x-origin.x
  const top=stack.origin.y-mid+stack.l.py*stack.l.h
  // The stack penetrates the slope without poking through the gable.
  const chimney=group(node,cx,top,-6)
  chimney.name='chimney'
  dye(box(chimney,skin,0,-24,0,15,39,16),226)
  dye(box(chimney,skin,0,-4.5,0,24,9,23),227)
  dye(box(chimney,black,0,.05,0,16,.25,15),227)
  // Pivot at the flue so the existing answering gesture moves all three
  // puffs without dragging their source away from the chimney.
  const smoke=group(node,cx,top,-6)
  smoke.name='smoke'
  for(const [x,y,z,r] of [[1,9,0,5.4],[10,20,-5,8],[25,32,-13,10.5]]){
   for(const [dx,dy,dz,s] of [[0,.1,0,1],[-.86,-.12,.12,.59],[.84,-.15,-.08,.65],[.1,-.22,.69,.59]]){
    dye(egg(smoke,skin,x+dx*r,y+dy*r,z+dz*r,r*s,r*s*.9,r*s,16),228)
   }
  }
  accents.push({id:'smoke',target:smoke})
  for(const id of ['roof','chimney','smoke'])skip.add(id)
 }else if(role==='r29'){
  depth=54
  dot(skin,0,0,0,54,52.4,54)
  surface=(x,y)=>54*inside(1-(x/54)**2-(y/52.4)**2)
  const orbit=group(node,0,-4)
  orbit.rotation.z=.34;orbit.rotation.x=.18
  ring(orbit,229,0xffc340,[[0,68,68],[-3.6,75,75],[0,80,80],[3.6,75,75],[0,68,68]],shape,96)
  skip.add('ring');skip.add('ring_back')
 }else return false
 p.solidEyes=['mail','surveyor','pizza','r10','buyer','r16','kid','r9','r15','r0','r26','r28','r32','r14','r20','r25','r29','r31','r3','r22','r2','r17','r4'].includes(role)
 p.radius=depth
 p.zAt=(x,y)=>lead+surface(x-origin.x,y-mid)
 p.tag=tag
 p.mesh=mesh
 return true
}

// Dee's knit cap, headband and pads are separate solids on the same
// head pivot. The pad centres are also the anchors for Idle and the cord.
function makeDeeHead(p,parts,skip,eyes){
 const {ring,dye}=townFabric,black=0x241d17,tag=216
 const mesh=p.mesh=new T.Group(),node=group(mesh,p.origin.x,p.origin.y,0)
 p.mesh.name='Dee'
 const curve=(o,id,c,r,points)=>dye(path(o,c,r,points,22),id)
 const zAt=(x,y)=>50*Math.sqrt(max(0,1-(x/52)**2-((y-47)/59)**2))
 p.zAt=(x,y)=>zAt(x-p.origin.x,y-p.origin.y)
 p.tag=tag;p.radius=50
 const cheek=add(node,new T.Mesh(new T.SphereGeometry(1,64,48),mat(paper)),0,47,0)
 cheek.scale.set(52,59,50);dye(cheek,tag).name='head'
 const hair=group(node)
 hair.name='hair'
 ring(hair,tag,black,[-1,...Array.from({length:27},(_,i)=>i/26)],(v,a)=>{
  const fringe=ease((cos(a)-.13)/.68)
  const y=mix(-8+72*fringe+2*sin(3*a),82,max(0,v))
  const r=Math.sqrt(max(0,1-((y-47)/59)**2))
  return v<0?V(45*r*sin(a),y,45*r*cos(a)):V(54*r*sin(a),y,54*r*cos(a)-2)
 },80)
 for(const id of ['eye_left','eye_right']){
  const pos=parts.get(id).origin.clone().sub(p.origin)
  const eye=group(node,pos.x,pos.y,zAt(pos.x,pos.y))
  eye.name=id;eyes.push(eye)
  ring(eye,tag,black,[0,.35,.7,1],(v,a)=>{
   const x=5*v*cos(a)+.7*v*sin(a),y=7.65*v*sin(a)
   return V(x,y,zAt(pos.x+x,pos.y+y)-eye.position.z+.55)
  },32)
 }
 const smile=group(node,-2.75,20.4,0)
 smile.name='mouth'
 const lip=[-10,-7,-3,0,4,7,10].map(x=>{
  const y=.019*x*x-.1*x-1.5
  return V(x,y,zAt(x-2.75,y+20.4)+.55)
 })
 curve(smile,tag,black,1.62,lip)
 for(const i of [0,6])dye(egg(smile,black,...lip[i].toArray(),1.62),tag)
 const hat=group(node)
 hat.name='hat'
 const dome=(v,a)=>V(59.5*cos(v)*sin(a),76+61*sin(v),57*cos(v)*cos(a))
 ring(hat,222,paper,Array.from({length:23},(_,j)=>PI*j/44),dome,72)
 for(const a of [.55,-.55,PI-.55,PI+.55]){
  const seam=Array.from({length:21},(_,i)=>dome(.1+i*.058,a+.06*sin(i*.15)))
  curve(hat,222,black,.97,seam)
 }
 const fold=([y,w,d],a)=>V(w*sin(a),y+2.35*sin(a)**2,d*cos(a))
 ring(hat,223,paper,[[59,0,0],[59,60,58],[61,62,60],[80,62,60],[82,60,58],[82,0,0]],fold,72)
 for(let j=0;j<44;j++){
  const a=j*TAU/44
  dye(rod(hat,black,.88,fold([64,62,60],a),fold([77,62,60],a+.018),.88),223)
 }
 const phones=group(node)
 phones.name='headwear'
 // Wrap a broad, thin strap over the crown and turn down into each pad.
 const hoop=[-.25,-.1,...Array.from({length:53},(_,j)=>j*PI/52),PI+.1,PI+.25]
 ring(phones,220,black,hoop,(a,b)=>{
  const r=63.25+5.75*cos(b)
  return V(r*cos(a),76+(r+1.4)*sin(a),8*sin(b))
 },16)
 for(const s of [-1,1]){
  const cup=group(phones,s*69,46,0)
  cup.name=s<0?'Right earcup':'Left earcup'
  const cap=([x,y,z],a)=>V(s*x,y*cos(a),z*sin(a))
  ring(cup,220,black,[[-23,0,0],[-21,21,19],[-18,25,22],[-9,25,22],[-6,21,19],[-6,0,0]],cap)
  ring(cup,219,0xf0aa31,[[-10,0,0],[-10,23,20],[-6,23,21],[3,22,20],[8,19,17],[11,14,13],[12,8,7],[12,0,0]],cap)
  curve(cup,219,paper,1.1,Array.from({length:12},(_,i)=>{
   const a=.05+i*.104
   return V(s*11.4,13.4*cos(a),12.4*sin(a))
  }))
 }
 for(const id of ['hair','hat','headwear','brow_left','eye_left','eye_right','mouth'])skip.add(id)
 return smile
}

// Wrap both saved expressions onto the can. The smile opens on the
// nod, then settles back into the narrow ink line from Stand.
function makeSpritzSmile(head,skull,part,images){
 const {origin,item,l}=part
 const talk=item.talk,art=images.get(talk?.url)
 if(!art)return null
 const pos=origin.clone().sub(skull.origin)
 const smile=group(head,pos.x,pos.y,0)
 smile.name='mouth'
 const paint=(name,art,w,h,x,y)=>{
  const layer=group(smile)
  townFabric.print(layer,skull.tag,name,art,(u,v)=>{
   const dx=x+w*u
   return V(dx,y+h*v,skull.zAt(origin.x+dx,origin.y)+.48)
  })
  return layer
 }
 const line=paint('Stand',part.image,l.w,l.h,0,0)
 const grin=paint('Talk',art,talk.w,talk.h,talk.dx,-talk.dy)
 return (speaking,chat,pleased)=>{
  const open=speaking?.72+.26*chat:pleased*.88
  grin.visible=open>.31
  line.visible=!grin.visible
  grin.scale.y=open
 }
}
