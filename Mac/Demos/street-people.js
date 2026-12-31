// The opening car, tag, sidewalk routes, conversation targets and hatching
// still belong to the street. Borrow their exact transforms for one draw.
const syncPeople3=(()=>{
 const red=0xde6144,mint=0x62bba9,blue=0xb5d7e8,navy=0x284660
 const pool={artist:[],cop:[]},hidden=new Map(),used={artist:0,cop:0}
 const eyeView=V()
 const sneakers=mt.body.children.filter(o=>o.name==='Footing')
  .map(o=>o.userData.streetShoe||o.children.find(m=>/high-top/i.test(m.name)))
 function badge(p,x,y,z,r){
  const pts=[]
  for(let i=0;i<10;i++){
   const a=i*PI/5,d=i%2?r*.53:r
   pts.push(new T.Vector2(d*sin(a),d*cos(a)))
  }
  add(p,new T.Mesh(new T.ShapeGeometry(new T.Shape(pts)),mat(gold)),x,y,z)
 }
 // Graffiti Kid · B13929DB. Use the pre-1.4 Parts scale. Keep the
 // sneaker turned out about its ankle while it rolls in travel direction.
 function kidFeet(root,s){
  const shoe=add(root,makeCastSneaker(s,true,true))
  shoe.name=s<0?'Artist left high-top':'Artist right high-top'
  shoe.scale.set(.64,.63,.64)
  const thigh=rod(root,paper,5.5,V(),V(0,1),5.5,14)
  const shin=rod(root,paper,5.5,V(),V(0,1),5.5,14)
  const joint=egg(root,paper,0,0,0,5.55)
  const cuff=egg(root,paper,0,0,0,5.5)
  cuff.visible=false // Collar registration only, no floating ankle joint.
  for(const part of [thigh,shin,joint,cuff])paintMesh(part,s<0?185:186)
  // A ring has one heel and one toe extremum in the direction of
  // travel. Cache contact hulls for the small range of turnout from
  // the splayed front pose into the parallel quarter and profile poses.
  return {s,shoe,thigh,shin,joint,cuff,hip:V(),support:V()}
 }
 const kidRims=[]
 function kidRim(shoe,index){
  if(kidRims[index])return kidRims[index]
  const turn=index*.89/32,c=cos(turn),sn=sin(turn)
  // The lowest vertex can change during heel strike and toe release.
  const points=[]
  for(const mesh of shoe.children.slice(0,2)){
   const a=mesh.geometry.attributes.position
   for(let i=0;i<a.count;i++){
    if(a.getY(i)>11)continue
    points.push([a.getY(i)*.63,(a.getZ(i)*c-a.getX(i)*sn)*.64])
   }
  }
  const rim=[]
  for(const p of points.sort((a,b)=>a[1]-b[1]||a[0]-b[0])){
   if(rim.length&&rim[rim.length-1][1]===p[1])continue
   while(rim.length>1){
    const a=rim[rim.length-2],b=rim[rim.length-1]
    if((b[1]-a[1])*(p[0]-b[0])>(b[0]-a[0])*(p[1]-b[1]))break
    rim.pop()
   }
   rim.push(p)
  }
  const flat=rim.findIndex(p=>p[0]===0)
  rim[flat][2]=rim[flat][1]
  for(const dir of [-1,1])for(let i=flat+dir;rim[i];i+=dir){
   const a=rim[i-dir],b=rim[i]
   b[2]=a[2]+dir*hypot(b[0]-a[0],b[1]-a[1])
  }
  return kidRims[index]=rim
 }
 function poseKidFoot(limb,body,foot,gait,dip,out,step,yaw){
  const {s,shoe,thigh,shin,joint,cuff,hip,support}=limb
  const index=Math.round(32*(1-ease(abs(sin(yaw))/.69)))
  const turn=s*index*.89/32,rim=kidRim(shoe,index)
  const f=gait.phase+(s<0?.5:0),beat=f-Math.floor(f)
  // Hold the heel up through toe release, then carry it back under
  // the seat. The toes pass level before the next heel comes forward.
  const {run,weight}=gait,plant=run?.39:.62
  const swing=clamp((beat-plant)/(1-plant))
  const heel=(run?.27:.21)*(1-ease(beat/.14)+ease((swing-.65)/.35))
  const push=(run?.58:.39)*ease((beat-plant*.54)/(plant*.46))
  const roll=push*(1-ease((swing-.12)/.56))+(run?.23:.11)*sin(PI*ease(swing/.64))
  const rear=ease((-cos(yaw)-.08)/.59)
  const pitch=weight*(roll-heel)*(1-.43*rear),c=cos(pitch),sn=sin(pitch)
  let low=Infinity,advance=0
  for(const [y,z,distance] of rim){
   const h=y*c-z*sn
   if(h<low){low=h;advance=distance-z*c-y*sn}
  }
  // In profile stagger the resting feet without shifting the support
  // point of a traveling step as the camera pans.
  const stagger=s*9*abs(sin(yaw))**6*(1-gait.weight)
  shoe.rotation.set(pitch,turn,0,'XYZ')
  shoe.userData.turnBow(yaw-turn)
  shoe.position.set(s*(14.2+3.4*sin(2*yaw)**2),foot.lift-low+(s<0?step*9:0),
    foot.z+advance+stagger-s*dip*16)
  // Release the toe before the heel sweeps back. Preserve the
  // grounded path exactly, including the shared opening chase clock.
  const recovery=weight*ease(swing/.25)*(1-ease((swing-.26)/.51))
  shoe.position.z-=recovery*(run?4:2)
  hip.set(s*15,0,s*5*abs(sin(yaw))**6).applyQuaternion(body.quaternion).add(body.position)
  const ankle=cuff.position.set(0,40.7*.63,-1.5*.64).applyQuaternion(shoe.quaternion).add(shoe.position)
  // Ease into clearance under the shorts instead of snapping to a fixed
  // ceiling. Keep a little independent toe lift even at the lowest hip.
  const clearance=hip.y-ankle.y-(ankle.z-hip.z)*sin(body.rotation.x)
  const room=max(0,clearance+foot.lift-20)
  const lower=foot.lift*(1-.68*room/hypot(room,foot.lift||.001))
  ankle.y-=lower
  shoe.position.y-=lower
  // The ankle hinge sits inside the canvas, below the cuff. Aim
  // two fixed links toward the pelvis with the fold pointing forward.
  const pivot=support.set(0,-6.1,0).applyQuaternion(shoe.quaternion).add(ankle)
  const thighLength=26.5,shinLength=16.5
  const load=weight*sin(PI*clamp(beat/(plant*.62)))**2
  const pass=weight*sin(PI*swing)**2
  const bend=.035+weight*.055+load*(run?.35:.27)+pass*(run?.50:.37)+.22*recovery+.27*dip
  const up=hip.y-pivot.y,forward=hip.z-pivot.z
  const aim=Math.atan2(forward,up)
  const shinAngle=pitch+.50*Math.tanh((aim+bend-pitch)/.50)
  // Let the hidden end slide inside the waistband rather than stretching
  // either link. Keep the visible knee forward through leg extension.
  const reach=(forward-shinLength*sin(shinAngle))/thighLength
  const thighAngle=min(shinAngle-.05,Math.asin(clamp(reach,-.73,.73)))
  const slope=Math.atan2(hip.x-pivot.x,hypot(up,forward))
  const knee=joint.position.set(sin(slope)*cos(bend),cos(shinAngle),sin(shinAngle)).setLength(shinLength).add(pivot)
  hip.set(sin(slope),cos(thighAngle),sin(thighAngle)).setLength(thighLength).add(knee)
  between(thigh,hip,knee)
  between(shin,knee,pivot)
 }


 // Cast Review artist-revision, B13929DB. Units follow artist-poses.cjs
 // before its 1.4 drawing scale. The waistband is the movement pivot.
 const teal=0x70b8ab,coral=0xdc6044,black=0x241d17,cream=0xfff9ea
 function dye(mesh,id){paintMesh(mesh,id);return mesh}
 // Draw each separation in the flat hand's own coordinates. Extending
 // the outer end through the entire bevel lets the silhouette clip
 // it exactly at the finger notch, even when the grip turns edge-on.
 const fingerInk=new T.ShaderMaterial({side:T.DoubleSide,extensions:{derivatives:true},
  vertexShader:'varying vec2 handPoint;'+shadeVertex.replace('tint=pigment;','handPoint=uv;tint=pigment;'),
  fragmentShader:`
   varying vec2 handPoint;
   varying vec4 tint;
   float fold(vec2 p,vec2 notch,vec2 control,vec2 endPoint){
    float t=clamp((p.y-notch.y)/(endPoint.y-notch.y),0.,1.);
    float x=mix(mix(notch.x,control.x,t),mix(control.x,endPoint.x,t),t);
    float d=length(vec2(p.x-x,max(0.,p.y-endPoint.y)));
    return d-mix(.94,.71,t);
   }
   void main(){
    float d;
    if(abs(tint.a*255.-194.)<.5){ // spray grip pigment 24 + 170
     d=min(fold(handPoint,vec2(-2.,-9.),vec2(-3.,-6.),vec2(-2.,-4.)),
           fold(handPoint,vec2(6.2,-8.5),vec2(4.,-6.),vec2(5.,-3.5)));
    }else{
     d=min(fold(handPoint,vec2(-4.6,-12.),vec2(-5.6,-10.),vec2(-5.,-7.)),
           fold(handPoint,vec2(.7,-13.),vec2(-.7,-11.),vec2(-.3,-7.5)));
    }
    float aa=clamp(.5*fwidth(d),.025,.65);
    gl_FragColor=vec4(mix(vec3(.14,.114,.09),tint.rgb,smoothstep(-aa,aa,d)),tint.a);
   }`
 })
 function kidHand(wrist,closed){
  // Animation Lab palmPath and gripPath, in wrist coordinates.
  const p=new T.Shape()
  if(closed){
   p.moveTo(-5,9.36);p.quadraticCurveTo(-10,7.51,-10,2)
   p.quadraticCurveTo(-12,-1,-9,-3);p.bezierCurveTo(-10,-9,-6,-12,-2,-9)
   p.quadraticCurveTo(2,-12,5,-8);p.bezierCurveTo(10,-9,12,-3,10,2)
   p.quadraticCurveTo(9.25,8.01,5,9.36)
  }else{
   p.moveTo(-4.7,-4);p.bezierCurveTo(-5,-1,-9,1,-9,7)
   p.bezierCurveTo(-9,11,-6.8,14,-4.6,12);p.quadraticCurveTo(-2.3,16.8,.7,13)
   p.quadraticCurveTo(5.5,15,6,9);p.lineTo(6,6)
   p.bezierCurveTo(9,10,14,6,11,2);p.quadraticCurveTo(10,0,7,-2);p.lineTo(4.7,-5)
  }
  wrist.name=closed?"Spray grip":"Free hand"
  const palm=group(wrist),inkId=closed?170:189
  // Curl the approved grip around the cylinder. The fingertips turn
  // toward the outside of the can, leaving its front label exposed.
  const geom=new T.ExtrudeGeometry(p,{depth:6,bevelSize:1.2,bevelThickness:1.2,bevelSegments:4,curveSegments:10})
  const coords=[]
  function drawHand(surface,z){
   surface.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
   const mesh=dye(add(palm,new T.Mesh(surface,mat(cream)),0,0,z),inkId)
   mesh.material=fingerInk
  }
  if(closed){
   const wrap=(x,y,z)=>{
    const a=(9.36-y)*.067,r=14.65+.67*z
    return V(-r*sin(a),-x*.79,14-r*cos(a))
   }
   // Split the broad faces so their chords cannot cut through the can.
   const pos=geom.attributes.position,vertices=[]
   // Cut every shared edge at matching heights before bending it.
   // This keeps the knuckle surface closed even at close range.
   function strip(a,b,c){
    const lo=min(a.y,b.y,c.y),hi=max(a.y,b.y,c.y)
    const y=(Math.floor(lo/3)+1)*3
    if(y>=hi-1e-5){
     for(const v of [a,c,b]){
      coords.push(v.x,v.y)
      vertices.push(...wrap(v.x,v.y,v.z-3).toArray())
     }
     return
    }
    if((a.y<y)===(b.y<y)){const t=a;a=c;c=b;b=t}
    else if((a.y<y)===(c.y<y)){const t=a;a=b;b=c;c=t}
    const cut=v=>a.clone().lerp(v,(y-a.y)/(v.y-a.y)).setY(y)
    const ab=cut(b),ac=cut(c)
    strip(a,ab,ac)
    if(b.y!==y)strip(ab,b,c)
    if(c.y!==y)strip(ab,c,ac)
   }
   const vertex=i=>V().fromBufferAttribute(pos,i)
   for(let i=0;i<pos.count;i+=3)strip(vertex(i),vertex(i+1),vertex(i+2))
   const grip=new T.BufferGeometry()
   grip.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   grip.computeVertexNormals()
   drawHand(grip,0)
   geom.dispose()
   // Lift the thumb fold from gripFolds onto the opposite side of
   // the can. Its base overlaps the palm at the wrist.
   const thumb=new T.Shape()
   thumb.moveTo(-9,-3);thumb.bezierCurveTo(-6,-5,1,-4,0,0)
   thumb.quadraticCurveTo(0,3,-5,3);thumb.lineTo(-10,3)
   const pad=new T.ExtrudeGeometry(thumb,{depth:4,bevelSize:1.15,bevelThickness:1.15,bevelSegments:4,curveSegments:9})
   const xyz=pad.attributes.position
   for(let i=0;i<xyz.count;i++){
    const x=xyz.getX(i),y=xyz.getY(i),r=14.8+xyz.getZ(i)-2
    const a=(x+10)*.108
    xyz.setXYZ(i,r*sin(a),3-y*.85+.23*x,14-r*cos(a))
   }
   pad.computeVertexNormals()
   dye(add(palm,new T.Mesh(pad,mat(cream)),0,0,0),170)
  }else{
   palm.scale.set(.94,-.94,1.02)
   const pos=geom.attributes.position
   for(let i=0;i<pos.count;i++)coords.push(pos.getX(i),-pos.getY(i))
   drawHand(geom,-3)
  }
 }
 function kidModel(){
  const root=group(world),body=group(root),head=group(body,0,93,8)
  root.name='Graffiti Kid'
  const dot=(p,id,c,...v)=>dye(egg(p,c,...v),id)
  const line=(p,id,c,r,...v)=>dye(path(p,c,r,v.map(a=>V(...a)),8),id)
  function band(p,id,c,y,h,a,b,depth=1){
   const mesh=dye(rod(p,c,a,V(0,y),V(0,y+h),b,40),id)
   mesh.scale.z=depth
   return mesh
  }
  const shorts=band(body,165,black,-10,24,35,32,.72)
  const hem=shorts.geometry.attributes.position
  for(let i=0;i<hem.count;i++)if(hem.getY(i)<0){
   const x=abs(hem.getX(i))
   hem.setY(i,-.5+(.16*max(0,1-x/5)+.10*(x/35)**3))
  }
  const shirt=band(body,166,teal,6,47,36.5,28.5,.72)
  const edgeY=shirt.geometry.attributes.position
  for(let i=0;i<edgeY.count;i++)if(edgeY.getY(i)<0)
   edgeY.setY(i,-.5+.051*(edgeY.getX(i)/36.5)**2)
  dot(body,166,teal,0,51,0,29,14,21)
  const hood=group(body,0,47,-22)
  dot(hood,165,teal,0,0,0,44,20,15,32)
  for(const s of [-1,1])line(hood,165,black,.8,[s*26,1,-12],[s*23,-3,-12.8],[s*18,-6,-13.1])
  const seam=[]
  for(let i=0;i<=48;i++){
   const a=TAU*i/48
   seam.push(V(35.4*sin(a),12.5+.9*sin(a)**2,25.55*cos(a)))
  }
  dye(path(body,black,.8,seam,48),166)
  line(body,166,black,.9,[-19,15,21.3],[-12,22,23],[0,22,24.7],[12,22,23],[19,15,21.3])
  for(const [x,y,r] of [[-19,26,3.45],[-24,30,1.6],[-15,31,1.35],[21,25,1.65],[16,32,3]]){
   dot(body,166,x<0?cream:gold,x,y,.72*Math.sqrt((37-.17*y)**2-x*x),r,r,1.6).rotation.y=x/36
  }
  for(const s of [-1,1]){
   for(const [z,c,r] of [[0,black,2],[1.4,cream,1]])
    line(body,166,c,r,[s*11,59,20+z],[s*9,48,22.2+z],[s*7,40,24+z],[s*6,30,24+z])
   dot(body,166,black,s*6,30,25,1.65,2.5,1.6)
  }
  // Keep separate ear lobes, side locks and fitted cap. The folded
  // knit band overhangs the temple rather than cutting into the face.
  dot(head,168,cream,0,2,0,48.5,44.5,45,56)
  const shell=group(head,0,2,0)
  const hair=dye(add(shell,new T.Mesh(new T.SphereGeometry(1,44,34,PI,PI),mat(black))),169)
  shell.scale.set(49.5,45.5,46.2)
  const face=group(head),eyes=[],ears=[],cheeks=[],locks=[]
  for(const s of [-1,1]){
   const ear=dot(head,168,cream,s*48,-6,-2,10.6,8.2,7.5)
   ear.name=s<0?"Right ear":"Left ear"
   ears.push(ear)
   const tuft=new T.Shape([[-10,12],[-3,8],[1,11],[6,6],[11,12]].map(([x,y])=>new T.Vector2(x,y)))
   const lock=dye(add(head,new T.Mesh(new T.ExtrudeGeometry(tuft,{depth:3,bevelEnabled:false}),mat(black)),s*36,0,28),169)
   lock.scale.x=s;lock.rotation.y=.80*s;locks.push(lock)
   eyes.push(dot(face,168,black,s*12,1,43.6,4,5.7,2.5))
   cheeks.push(dot(face,168,0xf39672,s*28,-9,35.6,4.8,2.3,2));cheeks[cheeks.length-1].rotation.y=.58*s
  }
  const smile=line(face,168,black,1.26,[-6,.8,-.42],[-3,-.9,0],[0,-1.5,.1],[4,-.7,0],[7,1.4,-.55])
  smile.position.y=-16
  const grin=new T.Shape()
  grin.moveTo(-7,1);grin.quadraticCurveTo(-1,-1.2,7.5,2.3)
  grin.bezierCurveTo(5,-5.8,-3,-6.2,-7,1)
  const mouth=dye(add(face,new T.Mesh(new T.ShapeGeometry(grin,12),mat(black)),0,-16,41),168)
  const cap=group(head,0,27,0)
  dot(cap,171,coral,0,-1,0,46,38.25,44,56)
  const rim=band(cap,172,coral,-14,23,51,50.5,.96)
  // The knit band dips at either temple.
  const edge=rim.geometry.attributes.position
  for(let i=0;i<edge.count;i++)edge.setY(i,edge.getY(i)-.13*(edge.getX(i)/51)**2)
  for(const a of [-.55,-.15,.46,1.3,2.1,2.9,3.8,4.7]){
   const seam=[]
   for(let i=0;i<=8;i++){
    const t=.28+i*.12
    seam.push([46*sin(a)*cos(t),38.5*sin(t)-1,44*cos(a)*cos(t)])
   }
   line(cap,171,black,.85,...seam)
  }
  const patch=group(cap)
  dye(box(patch,cream,0,-2,48.7,27,19,1.8),173)
  const crown=new T.Shape([[-7,4],[-4,0],[0,5],[4,0],[8,4],[6,-4],[-5,-4]].map(([x,y])=>new T.Vector2(x,y)))
  dye(add(patch,new T.Mesh(new T.ShapeGeometry(crown),mat(black)),0,-2,49.75),173)
  const mist=[]
  const limbs=[-1,1].map(s=>{
   const limb=kidFeet(root,s),upper=group(body,s*28,44,5)
   band(upper,167,teal,-19,21,12,11)
   dot(upper,167,teal,0,0,0,11,9,11,28)
   band(upper,167,black,-14,1.65,12.35,12.35)
   const armId=s<0?170:189
   const arm=dye(rod(body,cream,5.45,V(),V(0,1)),armId)
   const lower=dye(rod(body,cream,5.45,V(),V(0,1)),armId)
   const elbow=dot(body,armId,cream,0,0,0,5.48),wrist=group(body)
   kidHand(wrist,s<0)
   let can
   if(s<0){
    can=group(body)
    can.name="Spray can"
    band(can,174,0xffc43b,-19,36,12.3,12.3)
    band(can,174,coral,-11,7,12.5,12.5)
    for(const y of [-16,-11,-4])band(can,174,black,y,1.6,12.6,12.6)
    dot(can,174,teal,0,16,0,12,7,12,24)
    band(can,174,black,15,1.6,12.45,12.45)
    band(can,174,cream,22,5,5,5)
    for(let j=0;j<12;j++)mist.push(dot(can,174,j%3?gold:teal,0,0,0,1.8))
   }
   return {...limb,upper,arm,lower,elbow,wrist,can}
  })
  return {root,body,head,face,hair,hood,locks,cap,patch,eyes,cheeks,ears,mouth,smile,limbs,mist}
 }
 const kidClocks=new WeakMap()
 function poseKid(model,u,t){
  const {root,body,head,face,hair,hood,locks,cap,patch,eyes,cheeks,ears,mouth,smile,limbs,mist}=model
  const corner=u.corner3,out=corner?.out??1,dip=corner?.dip||0,look=corner?.look||0
  const step=sin(PI*out),reach=dip*(2*(corner?.sweep??.5)-1),run=corner?.run??(u.act==='Run')
  const scale=1.4*(corner?.0046:u.actorHeight?u.actorHeight*1.35/480:1.91/400)
  const gait=corner?castGait((corner.phase||0)/TAU,run,(corner.weight||0)*(1-dip),(run?1.12:.81)/scale):
    streetGait(u,t,scale,94,148)
  const {weight,drive}=gait,still=u.act==='Rest',talk=u.act==='Talk'
  // Time gestures from the start of the action. A late street encounter
  // should never begin halfway through a wave. Keep clocks with the actor
  // so a hidden or recycled mesh cannot inherit its neighbour's gesture.
  let clock=kidClocks.get(u)
  if(!clock||t<clock.last){
   clock={last:t,act:u.act,waveTime:0,talkTime:0,chat:+talk}
   kidClocks.set(u,clock)
  }
  const dt=t-clock.last
  // Continue interrupted gestures along their arc while fading them out.
  const delta=dt*(u.castMotion?.speed??100)/100
  clock.waveTime=u.act==='Wave'&&clock.act!=='Wave'?0:clock.waveTime+delta
  clock.talkTime=talk&&clock.act!=='Talk'?0:clock.talkTime+delta
  clock.act=u.act
  clock.chat=clamp(clock.chat+(talk?1:-1)*dt/.18)
  clock.last=t
  const chat=ease(clock.chat),phase=clock.waveTime/2%1
  const wave=(gait.wave||0)*ease((phase-.02)/.2)*(1-ease((phase-.72)/.25))
  const phrase=TAU*(clock.talkTime/1.5%1)
  const speech=chat*ease(.53+.38*sin(phrase*4-.6)+.21*sin(phrase*7))
  const breath=still?0:sin(t*TAU/3)*(1-weight)
  // Weight lands on one hip, compresses, then lifts into the next
  // stride. The sternum leads the chin and the loose hood follows.
  const stride=gait.phase*TAU,beat=stride*2,fast=gait.run
  const shift=weight*sin(stride+.13),settle=weight*cos(beat-(fast?1.12:.88))
  const bounce=clamp((u.castMotion?.bounce??100)/100,.2,1.6)
  const rise=-settle*bounce*(fast?3.4:1.95)
  const lean=gait.lean*.84,roll=-shift*(fast?.037:.028)
  const nod=chat*(.056*sin(phrase-.45)+.022*sin(3*phrase))
  root.scale.setScalar(scale)
  root.rotation.y=corner?corner.yaw:Math.atan2(u.hx??0,u.hz??1)
  body.position.set((fast?2.2:3.6)*shift+1.8*wave,56-8*(dip+1-out)+rise+.82*breath,9*reach)
  body.rotation.set(lean+.32*dip+.04*reach+.66*(1-out),-.095*drive-.052*wave,roll-.036*wave)
  head.rotation.set(.14*dip-.08*look+.016*breath-.54*lean-.03*weight*cos(beat-1.94)+nod,
    .52*look+.088*drive-.12*reach-.06*chat*sin(phrase),
    .13*look-.64*roll+.052*chat-.082*wave)
  head.position.y=93-.74*weight*cos(beat-1.95)+.36*breath
  cap.rotation.z=-.024*wave+.014*weight*sin(stride-.8)
  hood.rotation.x=.07*weight*sin(beat-1.6)
  head.updateWorldMatrix(true,false)
  root.worldToLocal(eyeView.copy(cam.position))
  const yaw=Math.atan2(eyeView.x,eyeView.z),profile=sin(yaw)**4
  head.worldToLocal(eyeView.copy(cam.position))
  const bearing=Math.atan2(eyeView.x,eyeView.z)
  const rear=ease((abs(bearing)-1.6)/.48)
  hood.scale.x=1-.28*rear
  hood.position.y=48-6*rear
  hair.rotation.y=rear*(bearing-Math.sign(bearing)*PI)-.24*sin(bearing)*profile*(1-rear)
  for(const lock of locks){
   lock.scale.y=1-ease((abs(bearing)-.9)/.4)
   lock.position.y=14*(1-lock.scale.y)
   lock.visible=lock.scale.y>.01
  }
  for(const ear of ears){
   const side=Math.sign(ear.position.x)
   ear.visible=abs(bearing)<.85||side*bearing>0||abs(bearing)>2.72
   ear.position.z=mix(-2+10*profile,49*sin(abs(bearing)),rear)
   ear.position.x=side*Math.sqrt(max(1,(48+4*profile)**2-ear.position.z**2))
  }
  for(const blush of cheeks){
   blush.visible=blush.position.x*bearing>0||abs(bearing)<1.06
   blush.position.x=Math.sign(blush.position.x)*(28-4*profile)
   blush.position.z=35.6+3*profile
   blush.scale.x=4.8*(1-.42*clamp(-blush.position.x*bearing/20))
  }
  face.rotation.y=.34*bearing
  face.scale.z=1+.018*profile
  for(const part of [smile,mouth]){
   part.rotation.y=.22*bearing
   part.position.x=12*profile*Math.sign(bearing)
   part.position.z=42-2.6*profile
  }
  patch.rotation.y=.43*bearing
  patch.scale.x=1-ease((abs(bearing)-1.5)/.36)
  patch.visible=patch.scale.x>.01
  face.visible=abs(bearing)<1.85
  const turn=1-ease((abs(bearing)-1.59)/.26)
  for(const blush of cheeks)blush.scale.x*=turn
  mouth.scale.y=.32+1.07*speech
  mouth.visible=speech>.07
  smile.visible=speech<.18
  for(const eye of eyes){
   eye.scale.x=4*turn*(1-ease((-bearing*Math.sign(eye.position.x)-.83)/.28))
   eye.visible=eye.scale.x>.01
   eye.scale.y=5.7*(1-(still?0:.88*Math.pow(max(0,cos(t*1.75+4)),90)))
  }
  for(const limb of limbs){
   const {s,arm,lower,elbow,upper,wrist,can}=limb
   poseKidFoot(limb,body,castStep(gait,s,gait.run?16:8),gait,dip,out,step,yaw)
   // Keep both links at their drawn lengths. Angles swing forward in
   // the direction of travel and open outward from the shoulder.
   const a=upper.position,b=elbow.position,c=wrist.position
   const beat=TAU*gait.phase,pace=gait.run?1:0
   const push=-s*weight*cos(beat-.16)
   const trail=-s*weight*cos(beat-.52)
   const lift=can?0:wave
   const time=clock.talkTime
   const phrase=chat*(.5-.5*cos(PI*time))
   const flick=sin(3*TAU*phase-.7)
   a.set(s*30,44,4)
   const quarterReach=max(0,-sin(2*yaw))*ease(2*cos(yaw))*(1-dip)
   const nearPalm=profile*max(0,sin(yaw))
   let spread,pitch,open,bend
   if(can){
    // Carry the can ahead of the hip. The forearm takes the bounce
    // out of the stride and extends to spray on the car beat.
    const behind=max(0,-sin(2*yaw))*ease(-cos(yaw)*2)*(1-dip)
    const quarter=sin(2*yaw)*max(0,cos(yaw))*(1-dip)-.92*behind
    spread=.57-.43*quarter-.16*weight-.17*dip
    pitch=.21+.43*quarter-.4*quarterReach+.32*nearPalm*(1-dip)+.21*weight+.052*breath+(.39+.14*pace)*push+.27*phrase+.46*dip+.18*reach
    open=.64-.88*quarter-.31*weight-.41*dip
    bend=1.31+.12*weight+.14*pace*weight+.29*trail+.42*phrase+.42*dip+.18*reach
   }else{
    // The elbow leads the open hand into the greeting. Keep the hand
    // moving on its own smaller arc after the upper arm settles.
    spread=mix(.49-.13*weight+.18*phrase,1.48+.07*flick,lift)
    pitch=mix(-.12-.48*nearPalm*pace*weight*max(0,push)-.03*breath+(.61+.38*pace)*push-.46*pace*weight+.34*phrase,.23,lift)
    open=mix(.19+.36*phrase,2.48+.30*flick,lift)
    bend=mix(.29-.34*nearPalm*pace*weight*max(0,trail)+.05*breath+(.55+.26*pace)*trail+.79*pace*weight+1.29*phrase,-.15,lift)
   }
   b.set(a.x+s*25*sin(spread),a.y-25*cos(spread)*cos(pitch),a.z+25*cos(spread)*sin(pitch))
   c.set(b.x+s*22*sin(open),b.y-22*cos(open)*cos(bend),b.z+22*cos(open)*sin(bend))
   between(arm,a,b);between(lower,b,c)
   upper.quaternion.copy(arm.quaternion)
   upper.rotateX(PI)
   if(can){
    const tilt=.36+.06*trail-.17*phrase-.26*dip
    const tip=.21+.14*push-.075*trail+.035*breath+1.18*dip
    can.rotation.set(tip,0,tilt)
    // The wrist and paint can share one axis, even in the spray crouch.
    wrist.quaternion.copy(can.quaternion)
    const cradle=(1-profile)*(1-dip)
    // Ease the can away from the forearm on the inward swing.
    const clear=.72*max(0,sin(2*yaw))*ease(2*cos(yaw))*(.3+.7*weight)*(1-dip)
    wrist.rotateY(-1.13*cradle-1.04*quarterReach+clear)
    can.position.set(0,-1,14).applyQuaternion(wrist.quaternion).add(c)
   }else{
    wrist.rotation.set(-.44*bend*(1-lift),0,open+lift*.14*sin(3*TAU*phase-1.2))
    // Keep the thumb readable as the relaxed arm turns through profile.
    const inward=ease((sin(yaw)-.14)/.45)
    wrist.rotateY(yaw+.09*(1-lift)-.16*sin(2*yaw)-PI*inward)
   }

  }
  mist.forEach((dot,i)=>{
   dot.visible=!!corner?.spray
   if(dot.visible){
    const r=(t*3+i*.43)%1
    dot.position.set(sin(i*3)*r*9,27+45*r,cos(i*4)*r*9)
   }
  })
 }
 function copModel(){
  const cloth=blue
  const root=group(world),body=group(root),head=group(body,0,69,0)
  root.name='Coffee Cop'
  // The local body pivot is the waistband. Each sleeve swings from its
  // shoulder, with a separate forearm for reaching down to the crown.
  function drum(parent,color,y,height,base,top,z=0){
   return rod(parent,color,base,V(0,y,z),V(0,y+height,z),top,24)
  }
  drum(body,navy,-16,21,36,36).scale.z=.74
  drum(body,cloth,0,61,40,31).scale.z=.74
  egg(body,cloth,0,55,0,33,14,24)
  const eyes=[],mist=[]
  drum(body,ink,-3,9,40,40).scale.z=.76
  box(body,gold,0,1,31,15,9,3)
  for(const h of [18,33,47])egg(body,ink,0,h,30-h*.106,2.6)
  badge(body,-17,36,25,10)
  box(body,blue,17,30,24,15,12,3).rotation.y=.45
  drum(body,blue,56,19,19,15)
  drum(head,paper,0,84,45,57)
  drum(head,paper,80,8,60,60)
  drum(head,0x794329,88,1,52,52)
  for(const s of [-1,1]){
   eyes.push(egg(head,ink,s*15,42,49,5.5,10,3))
   egg(head,ink,s*11,23,47,14,5.8,4.8).rotation.z=-s*.28
  }
  const hat=group(head,34,94,0)
  hat.rotation.z=-.29
  drum(hat,navy,0,18,31,36)
  drum(hat,navy,18,12,36,5)
  drum(hat,0x517b93,1,7,32,34)
  egg(hat,ink,0,1,29,34,4,24)
  badge(hat,0,14,36,9)
  for(let i=0;i<2;i++){
   const x=-10-i*20
   mist.push(path(head,paper,2.6,[V(x,91,0),V(x-4,99,0),V(x+2,108,0),V(x-3,116+i*9,0)],9))
  }
  const limbs=sneakers.map((boot,i)=>{
   const s=i?1:-1
   const arm=group(body,s*31,48,0),wrist=group(arm,0,-28,0)
   rod(arm,cloth,12,V(),V(0,-28,0),14)
   rod(arm,cloth,14,V(0,-24,0),V(0,-28,0))
   rod(wrist,paper,6,V(),V(0,-32,0))
   egg(wrist,paper,0,-35,0,10,11,9)
   egg(wrist,paper,-6*s,-31,6,5)
   const thigh=rod(root,navy,5,V(),V(0,1,0))
   const shin=rod(root,navy,5,V(),V(0,1,0))
   const joint=egg(root,navy,0,0,0,5.1)
   const shoe=add(root,boot.clone())
   shoe.scale.multiplyScalar(.96)
   return {s,arm,wrist,thigh,shin,joint,shoe}
  })
  root.traverse(m=>{
   if(m.isMesh&&m.material!==toon)paintMesh(m,175+([paper,ink,gold,red,mint,blue,navy,0x517b93,0x794329,0xf19474].indexOf(m.material.color.getHex())))
  })
  return {root,body,head,eyes,limbs,mist}
 }
 function pose(m,role,t){
  if(!m?.visible||!m.parent||m.material?.visible===false||hidden.has(m))return
  const u=m.userData,corner=u.corner3,cop=role==='cop'
  if((u.streetAlpha??1)<.12)return
  const index=used[role]++,model=pool[role][index]??=(cop?copModel():kidModel())
  const {root,body,head,eyes,limbs,mist}=model
  hidden.set(m,m.layers.mask);m.layers.mask=0
  root.visible=true
  m.getWorldPosition(root.position)
  if(!cop)return poseKid(model,u,t)
  const out=corner?.out??1,look=corner?.look||0
  const run=corner?.run??(u.act==='Run'),talk=u.act==='Talk'
  const dip=corner?.dip||0,step=sin(PI*out)
  const size=corner?(.00505):u.actorHeight?u.actorHeight/(272):1.91/400
  // The opening chase supplies radians and metres for its fixed beats.
  // Ordinary street and placed characters keep their own motion settings.
  const gait=corner?castGait((corner.phase||0)/TAU,run,(corner.weight||0)*(1-dip),
    (run?1.12:.81)/size):streetGait(u,t,size,146,212)
  const {weight,drive,sway,rise,lean,roll}=gait
  const reach=dip*(2*(corner?.sweep??.5)-1)
  root.scale.setScalar(size)
  root.rotation.y=corner?(-PI/2+1.22*(1-out)*(1-2*corner.turn)+.29*look):Math.atan2(u.hx??0,u.hz??1)
  body.position.set((3)*sway,(82)-30*dip-30*(1-out)+
    rise*(3.35)+sin(t*3)*(1-weight),12*reach)
  body.rotation.set(lean+.42*dip+.09*reach+.66*(1-out),-.07*drive,roll)
  // The rim trails the heel strike.
  head.rotation.set(.14*dip-.08*look+.025*sin(t*(talk?13:3))-.38*lean+.023*rise,
    .52*look+.06*drive-.12*reach,.13*look-.45*roll)
  const blink=Math.pow(max(0,cos(t*1.75+(2))),90)
  // Carry the nearer eye around the rounded face as in the profile art.
  // The counter-swing of the shoulders should never blink it out.
  head.worldToLocal(eyeView.copy(cam.position))
  const yaw=Math.atan2(eyeView.x,eyeView.z)
  for(const eye of eyes){
   const side=Math.sign(eye.position.x)
   const slide=ease((side*yaw-.54)/.94)
   const x=(15)+slide*(12)
   eye.position.x=side*x
   eye.position.z=(51)*Math.sqrt(1-(x/(51))**2)
   eye.rotation.y=side*.54*slide
   eye.scale.y=(10)*(1-.88*blink)
   const far=ease((1.27+side*yaw)/.26)
   eye.scale.x=(5.5)*max(.005,far)
   eye.visible=abs(yaw)<1.85&&far>0
  }
  for(const limb of limbs){
   const {s,arm,wrist,shoe}=limb
   const foot=castStep(gait,s,gait.run?(28):(13))
   shoe.position.set(s*21,foot.lift+(s<0?step*14:0),foot.z-s*dip*24)
   rollCastFoot(shoe,foot.pitch)
   const flex=weight*3.6-2.4*rise+foot.fold*(gait.run?22:13)+dip*20+18*(1-out)
   bendCastLeg(limb,body.position.x+s*17,body.position.y,body.position.z,s,flex,foot.fold)
   arm.rotation.z=s*.34+(s>0?(gait.wave||0)*(2.01+.18*sin(t*6)):0)
   arm.rotation.x=s*drive*(gait.run?.89:.53)+(s*.38*dip)-.32*step
   wrist.rotation.x=-mix(.06,.86,gait.run?weight:0)-.11*weight*(1-s*sway)-(talk?.26*(1+sin(t*5)):0)
  }
  mist.forEach((steam,i)=>steam.position.x=3*sin(t*4+i))
 }
 return (t,active)=>{
  for(const [m,mask] of hidden)m.layers.mask=mask
  hidden.clear()
  for(const role of ['artist','cop']){
   for(let i=0;i<used[role];i++)pool[role][i].root.visible=false
   used[role]=0
  }
  if(!active||INTERIOR.on)return false
  const corner=globalThis.INTRO?.cornerCast?.()
  if(corner){pose(corner[0],'cop',t);pose(corner[1],'artist',t)}
  function neighbor(m){
   const role=m.userData.neighborRole
   if(role==='artist'||role==='cop')pose(m,role,t)
  }
  for(const walker of sidewalkPeople)neighbor(walker.m)
  for(const m of placed3)neighbor(m)
  return hidden.size>0
 }
})()
