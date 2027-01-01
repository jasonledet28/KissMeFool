// Player compact. Use the street compact's drawing units and axle locations.
// Only the steering, wheels, and two doors have moving geometry.
function compactModel(T){
 const u=70,pi=Math.PI,rad=18,axle=43.25
 const body='#5b9ea3',lid='#6fa8aa',trim='#396266',frame='#36494b',rubber='#343533'
 const upholstery='#ae7657',seatTop='#d1976e',cream='#fff4da',steel='#90918a',sun='#e1b76c'
 const root=new T.Group(),eye=new T.Vector3(-.16,.84,-.29),seat=new T.Vector3(-.12,.39,-.29)
 root.name='Compact'
 const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 const glass=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.36,depthWrite:false})
 const group=(parent,name,x=0,y=0,z=0)=>{
  const g=new T.Group()
  g.name=name;g.position.set(x/u,y/u,z/u);parent.add(g)
  return g
 }
 // One indexed color buffer per rigid piece. Keep the driver's sightline
 // clear by switching off only the glass and reflections in the cabin view.
 const colors=new Map()
 function batch(parent,name,material=paint){
  const pos=[],rgb=[],idx=[]
  function vertex(c,x,y,z){
   if(!colors.has(c))colors.set(c,new T.Color(c))
   const {r,g,b}=colors.get(c)
   rgb.push(Math.round(255*r),Math.round(255*g),Math.round(255*b))
   pos.push(x/u,y/u,z/u)
   return pos.length/3-1
  }
  function quad(c,a,b,d,e){
   const j=vertex(c,...a)
   vertex(c,...b);vertex(c,...d);vertex(c,...e)
   idx.push(j,j+1,j+2,j,j+2,j+3)
  }
  // Extrude a convex side profile along Z.
  function slab(c,points,z,depth){
   const n=points.length,j=pos.length/3
   for(const side of [-1,1])for(const [x,y] of points)vertex(c,x,y,z+side*depth/2)
   for(let i=0;i<n;i++){
    const a=j+i,b=j+(i+1)%n
    idx.push(a,b,b+n,a,b+n,a+n)
    if(i&&i+1<n)idx.push(j,b,a,j+n,a+n,b+n)
   }
  }
  function box(c,x,y,z,w,h,d){
   const l=x-w/2,r=x+w/2,t=y+h/2,b=y-h/2
   slab(c,[[l,b],[r,b],[r,t],[l,t]],z,d)
  }
  function bar(c,x,y,X,Y,z,w,d){
   const r=w/(2*Math.hypot(X-x,Y-y)),a=(X-x)*r,b=(Y-y)*r
   slab(c,[[x+b,y-a],[X+b,Y-a],[X-b,Y+a],[x-b,y+a]],z,d)
  }
  function disc(c,x,y,z,r,d,n=20){
   slab(c,Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*pi/n),y+r*Math.sin(i*2*pi/n)]),z,d)
  }
  function finish(){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true))
   geo.setIndex(idx)
   const mesh=new T.Mesh(geo,material)
   mesh.name=name;parent.add(mesh)
   return mesh
  }
  return {box,slab,bar,disc,quad,finish}
 }
 const chassis=batch(root,'Compact body'),windows=batch(root,'Windshield',glass)
 const {box,bar,quad}=chassis
 // The footwell is open between the sills. Leave clearance for the front
 // wheels to turn below the fenders without crossing either door.
 box(trim,0,12.6,0,136,2.4,82)
 box('#494b43',-1,14,0,60,1,80)
 box(frame,26.8,21,0,2.8,15,78)
 box(frame,-27,25,0,3,23,78)
 for(const s of [-1,1]){
  box(body,49*s,24,0,42,21,65)
  box(body,68*s,24,0,8,24,85)
  box(body,48*s,35.6,0,44,4.4,85)
  box('#888b82',73*s,14,0,6,5,88)
  box(cream,76*s,14,0,.45,4,14)
  for(const t of [-1,1]){
   box(s>0?'#fff9d9':'#932f2d',72*s,30,t*31,3,8,15)
   const z=t*43
   // A narrow band above each wheel, with a dark return underneath.
   const arch=[[21,13],[23,24],[28,33],[35,37],[52,37],[60,31],[64,23],[65,13]]
   for(let i=1;i<arch.length;i++){
    const [x,y]=arch[i-1],[X,Y]=arch[i]
    quad(body,[s*x,y,z],[s*X,Y,z],[s*X,38,z],[s*x,38,z])
    bar(trim,s*x,y,s*X,Y,z,.95,2)
   }
   box(body,s*68.5,24,z,7,22,1)
  }
 }
 box(frame,72.2,29,0,1,4,31)
 box(lid,54,38,0,34,1,84)
 box(lid,-66,38,0,10,1,84)
 box(lid,-19,72,0,85,3,84)
 box(trim,-19,70.2,0,84,1,83)
 // Raked windshield, hatch and both fixed rear quarter windows.
 for(const [x,X] of [[39.7,21.7],[-61.8,-53.8]]){
  for(const s of [-1,1])bar(frame,x,37,X,71,s*39,3.4,3)
  box(frame,x,38,0,3,2,79)
  box(frame,X,70,0,3,2,79)
  windows.quad('#a5c9c9',[x,38,-39],[x,38,39],[X,70,39],[X,70,-39])
  windows.quad('#fff4da',[x+(X-x)*.58,56.56,17],[x+(X-x)*.58,56.56,21],[X,70,31],[X,70,27])
 }
 const doors=[]
 for(const s of [-1,1]){
  const z=40*s
  box(trim,0,14.5,41*s,47,5,5)
  for(const end of [-1,1])box(frame,30*end,25,s*34,19,23,3)
  box(frame,-21,43,z,3,55,3)
  box(frame,-40,39,z,41,2,3)
  windows.quad('#77979c',[-61,39,z],[-22,39,z],[-22,70,z],[-54,70,z])
  // The triangular vent stays on the car as the vertical hinge swings.
  windows.quad('#94b4b8',[26,39,z],[39,39,z],[22,70,z],[22,68,z])
  box(body,32,38,z,14,2,3)
  const g=group(root,s<0?'Driver door':'Passenger door',26,0,42*s)
  g.userData.compactDoor=s
  const panel=batch(g,'Door panel'),pane=batch(g,'Door window',glass),pull=batch(g,'Door pull')
  panel.slab(body,[[-46,17],[-5,17],[0,34],[0,38],[-46,38]],0,2)
  panel.box(trim,-23,17,0,37,1.35,2.2)
  panel.box(frame,-23,39,0,46,2,2.6)
  panel.box(frame,-45,54,0,2,31,2)
  panel.box(frame,-25,69,0,41,1.7,2)
  panel.bar(frame,-1,39,-5,69,0,2,2)
  panel.box(frame,-24,27,-1.3*s,36,16,.8)
  panel.box(steel,-2,40,s*4,4,2,8)
  panel.box(body,-3,42,s*8,5,6,8)
  panel.box('#a5c9c9',-5.6,42,s*8,.4,4,6)
  pane.quad('#94b4b8',[-45,39,0],[-1,39,0],[-5,69,0],[-45,69,0])
  pull.box(rubber,-36,32,1.8*s,10,2.7,2)
  pull.box(cream,-36,32.5,2.9*s,8,.62,.45)
  pull.box(steel,-28,30,-2.9*s,11,2.3,2.8)
  panel.finish();pull.finish().userData.compactHandle=s
  doors.push({g,glass:pane.finish()})
  // Comfortable, warm cloth seats. Keep the front of the cushion clear of
  // the pedals and the top of the backrest below the driver's eyes.
  const lane=s*20.3
  box(frame,-10,19,lane,19,9,24)
  box(upholstery,-10,24,lane,24,5.5,27)
  box(seatTop,-10,27,lane,23,.6,26)
  bar(upholstery,-20,24,-24,47,lane,5,26)
  bar(seatTop,-17,27,-20.4,45,lane,.8,23)
  box(frame,-24,49,lane,2,7,10)
  box(upholstery,-24.6,53,lane,5,8,17)
 }
 // Dashboard, speedometer, vents, console and a two-pedal footwell.
 box(frame,31,33,0,14,11,75)
 box('#596863',31,38.7,0,14,1.1,75)
 box('#232928',23.8,35,-20,1,6.6,17)
 for(let i=0;i<7;i++)box(i===6?'#db795e':cream,23.15,36,-26+i*2,.4,1.8,.62)
 box(sun,23,34,-20,.3,1,5)
 for(const z of [-4,4,30]){
  box(rubber,23.7,35,z,1,4,6.6)
  box(steel,23,35,z,.6,.6,6)
 }
 for(const [z,w] of [[-22,5],[-14,3]]){
  bar(rubber,24,28,16,18,z,1.1,1)
  bar(steel,15,16,16.5,21,z,1.2,w)
  for(const y of [17,18.5,20])box(rubber,14.6+(y-17)*.3,y,z,.65,.42,w*.85)
 }
 box(frame,-1,20,0,28,9,10)
 box(steel,4,27,0,1.5,7,1.5)
 box(rubber,4,31,0,4,3,4)
 bar(rubber,24,32,11,39,-20.3,3,4)
 const column=group(root,'Column',11,39,-20.3)
 column.rotation.z=-.36
 const steering=group(column,'Steering wheel')
 const rim=batch(steering,'Steering rim')
 for(let i=0;i<20;i++){
  const a=i*pi/10,b=a+pi/10
  rim.bar(rubber,8*Math.cos(a),8*Math.sin(a),8*Math.cos(b),8*Math.sin(b),0,1.45,1.5)
 }
 rim.box(frame,0,0,0,15,1.5,1.1)
 rim.box(frame,0,-4,0,1.6,8,1.1)
 rim.disc(rubber,0,0,0,2.8,2,10)
 rim.disc(sun,0,0,-1.1,1.2,.35,8)
 rim.box(cream,0,8,0,1.2,1.55,1.6)
 rim.finish().rotation.y=pi/2
 chassis.finish()
 const windshield=windows.finish()
 // Match the street fleet tire, half-radius hub and rotating off-axis glint.
 const tires=[],profile=batch(root,'Tire')
 profile.disc(rubber,0,0,0,rad,12)
 profile.disc(steel,0,0,6.6,rad*.52,2)
 profile.disc('#656862',0,0,7.8,rad*.19,.8,12)
 profile.box('#dad2b9',0,rad*.32,7.8,rad*.23,rad*.09,1)
 const tire=profile.finish()
 for(const x of [axle,-axle])for(const s of [-1,1]){
  const pivot=group(root,x>0?'Front axle':'Rear axle',x,rad,41*s)
  const wheel=tires.length?tire.clone():tire
  pivot.add(wheel)
  wheel.scale.z=s
  tires.push({pivot,wheel,front:x>0})
 }
 function update(doorLeft,doorRight,steer,spin,inside){
  for(let i=0;i<doors.length;i++){
   const door=doors[i]
   door.g.rotation.y=door.g.userData.compactDoor*(i?doorRight:doorLeft)*1.12
   door.glass.visible=!inside
  }
  windshield.visible=!inside
  steering.rotation.x=steer*3.2
  for(const t of tires){
   t.pivot.rotation.y=t.front?-steer:0
   t.wheel.rotation.z=-spin
  }
 }
 return {root,update,eye,seat,length:3.05/1.4,width:1.89/1.4,wheelRadius:rad/u}
}
