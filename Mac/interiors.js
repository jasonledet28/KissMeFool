// Room-local models. Batch the solid faces of each moving or hideable part.
function roomPart(parent,name,x,y,z,draw){
 const T=THREE,points=[],colors=[]
 function add(g,c){
  const p=g.attributes.position,n=g.attributes.normal,tint=new T.Color(c)
  for(let i=0;i<(g.index||p).count;i++){
   const k=g.index?g.index.getX(i):i
   const shade=Math.min(1,.915+.075*n.getY(k)+.035*n.getZ(k)-.04*n.getX(k))
   points.push(p.getX(k),p.getY(k),p.getZ(k))
   colors.push(tint.r*shade,tint.g*shade,tint.b*shade)
  }
 }
 const box=(x,y,z,w,h,d,c,tilt=0)=>add(new T.BoxGeometry(w,h,d).rotateZ(tilt).translate(x,y,z),c)
 const disk=(x,y,z,r,d,c)=>add(new T.CylinderGeometry(r,r,d,24).rotateX(Math.PI/2).translate(x,y,z),c)
 draw(box,disk,add)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const m=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true}))
 m.position.set(x,y,z);m.name=name;parent.add(m)
 return m
}
  // Notoriously R (3). Use the recording's accents, including its gradual tempo drift.
  const accents=[0,.76,1.56,2.33,3.10,3.86,4.65,5.42,6.2,6.96,7.76,8.53,9.3,10.08,10.88,11.65,12.44,13.22,14.02,14.79,15.57,16.36,17.16,17.93,18.72,19.52,20.32,21.08,21.87,22.66,23.48,24.26,25.04,25.82,26.63,27.41,28.2,29,29.8,30.58,31.38,32.17,32.98,33.76,34.56]
function royalPhase(t){
   const i=Math.max(0,accents.findLastIndex(a=>a<=t)),phase=(t-accents[i])/((accents[i+1]??accents[i]+.8)-accents[i])
   const pulse=phase%1
 return pulse
}
function royalRadio(parent){
 return roomPart(parent,'Boom box',0,0,0,(box,disk)=>{
    box(0,.18,0,.29,.083,.04,'#251f20')
    box(0,0,0,.64,.35,.13,'#231f21')
    box(0,0,.07,.6,.3,.02,'#576375')
    for(const x of [-.19,.19]){
     disk(x,0,.092,.113,.02,'#19191e');disk(x,0,.108,.08,.02,'#f2bd4b');disk(x,0,.126,.052,.02,'#26222b')
    }
    box(0,0,.09,.134,.12,.022,'#221c22')
    box(0,.024,.111,.105,.039,.02,'#75d9ae')
   })
}
function roomProp(R,id,x,y,z,w,angle){
 const m=streetModel3(THREE,id,{tone:window.roomTone})
 const bounds=new THREE.Box3().setFromObject(m)
 const s=w/(bounds.max.x-bounds.min.x)
 m.scale.multiplyScalar(s);m.position.set(x,y-bounds.min.y*s,z);m.rotation.y=angle
 m.name=id;R.group.add(m);return m
}
function roomWood(o,base,vertical,loose=[]){
 const {g,W,H,rr}=o
 g.fillStyle=base;g.fillRect(0,0,W,H)
 g.save()
 if(vertical){g.translate(W,0);g.rotate(Math.PI/2)}
 const width=vertical?H:W,height=vertical?W:H
 const seams=[]
 if(g.canvas)g.canvas.cabinJoins=seams
 for(let y=0;y<height;y+=44){
  const cuts=[];seams.push(cuts)
  g.fillStyle=rr()<.5?'#66412a0b':'#fff3d210';g.fillRect(0,y,width,44)
  g.fillStyle='#714c354d';g.fillRect(0,y,width,1.6)
  for(let x=55+rr()*210;x<width;x+=210+rr()*120){
   cuts.push(x/110)
  }
  // Keep the random grain sequence while placing the two working joints.
  const plank=loose.find(b=>b.row===y/44)
  if(plank){
   const {start,end}=plank
   cuts.splice(0,cuts.length,...cuts.filter(t=>t<start-.6),start,end,...cuts.filter(t=>t>end+.6))
  }
  for(const t of cuts){
   const x=t*110
   g.fillRect(x,y,1.5,44)
   for(const dy of [10,32]){g.beginPath();g.arc(x-6,y+dy,1.3,0,7);g.fill()}
  }
  g.strokeStyle='#75432b32';g.lineWidth=1.2
  for(let j=0;j<width/19;j++){
   const x=rr()*width,v=y+4+rr()*35
   g.beginPath();g.moveTo(x,v);g.quadraticCurveTo(x+9,v-2,x+11+rr()*23,v);g.stroke()
  }
 }
 g.restore()
}
// Each view is cut into the wall artwork. The matching jambs and sill stand
// proud of it, and disappear with that wall when the camera moves outside.
const cabinViews=[
 {wall:'right',view:1,u:3.5,y:1.50,w:.54,h:.46,paint:'#ffedca',door:true},
 {wall:'left',view:0,u:3.28,y:1.9,w:1.12,h:1.32,paint:'#80a392'},
 {wall:'right',view:2,u:1.53,y:1.88,w:1.29,h:1.37,paint:'#ffedca'},
 {wall:'right',view:3,u:5.53,y:1.94,w:1.12,h:1.24,paint:'#82a394'},
 {wall:'front',view:4,u:2.02,y:1.82,w:1.52,h:1.23,paint:'#ffeac1'},
 {wall:'front',view:5,u:4.94,y:1.88,w:1.32,h:1.35,paint:'#ffeac1'}
]
const roofGap='M-77 1L-51 -8L-59 -12L-28 -20L-31 -24L-10 -27L3 -38H61L51 -33L55 -30L39 -16L54 -15L27 -6L35 1L22 10L27 12L3 21L-12 38L-52 41L-50 35L-66 35L-46 28L-60 18L-55 9Z'
function roofLeaves(g,draw){
  draw('M-52 46Q-42 28 -15 23M24 -46Q17 -28 -5 -21',null,'#675237',2.5)
  for(const [x,y,r,c] of [[-38,32,-1.7,'#7f904b'],[-32,29,-.84,'#a2ab57'],[-21,24,.27,'#94a759'],[16,-30,1.24,'#96a653'],[25,-37,.82,'#748a4a'],[5,-25,2.44,'#849450']]){
   g.save();g.translate(x,y);g.rotate(r)
   draw('M0 0Q6 -11 22 -2Q13 9 0 0Z',c,'#536035',1.5)
   g.restore()
  }
}
// Mirror the ceiling art onto the floor. Leave exposed wood in the leaf shadows.
function cabinSunlight(R,api){
 const x=468/api.PX-R.w/2,z=R.d/2-440/api.PX,dx=.69,dz=-1.18
 const patch=api.tex(1.6,.9,({g,W,H})=>{
  g.translate(W/2,H/2);g.scale(1,-1)
  g.fillStyle='#fff1a8';g.fill(new Path2D(roofGap))
  g.globalCompositeOperation='destination-out'
  roofLeaves(g,(d,fill,edge,width)=>{
   const path=new Path2D(d)
   if(fill)g.fill(path)
   g.lineWidth=width;g.stroke(path)
  })
 })
 const pool=api.plane(1.6,.9,patch,[x+dx,.003,z+dz],0,-Math.PI/2)
 pool.name='Leaf shadows on sunlit boards'
 pool.material.depthWrite=false;pool.material.alphaTest=0;pool.renderOrder=1
 // A single translucent face along each edge keeps the light faint from every angle.
 const rim=[[-55,0],[6,-34],[45,-34],[21,-6],[5,17],[-36,32]]
 const points=[]
 for(let i=0;i<rim.length;i++){
  const point=(j,t)=>[x+rim[j][0]/api.PX+t*dx,R.h*(1-t)+.004*t,z-rim[j][1]/api.PX+t*dz]
  const j=(i+1)%rim.length
  points.push(...point(i,0),...point(j,0),...point(i,1),...point(j,0),...point(j,1),...point(i,1))
 }
 const geo=new THREE.BufferGeometry()
 geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
 const shaft=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:'#ffefab',transparent:true,depthWrite:false}))
 shaft.name='Sun through roof';shaft.renderOrder=2;R.group.add(shaft)
 shaft.raycast=pool.raycast=()=>{}
 return ()=>{
  const minutes=globalThis.DAY?.t??420
  const light=globalThis.WEATHER?.raining?.()?0:Math.max(0,Math.min(1,(1200-minutes)/60))
  pool.visible=shaft.visible=light>0
  pool.material.opacity=.47*light
  shaft.material.opacity=.065*light
 }
}
// Painted recesses keep the room's continuous walking surface and wall cutaways.
function cabinOpening(g,kind){
 g.save()
 g.lineJoin=g.lineCap='round'
 const ink='#543825'
 function draw(d,fill,edge=ink,width=2){
  const p=new Path2D(d)
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke(p)}
  return p
 }
 if(kind==='floor'){
  // A thin split along the grain. The floor runs parallel to the texture's Y axis.
  g.translate(770-44*12-22,411)
  draw('M0 -75L3 -34L8 -45L10 32L6 26L1 65L-4 29L-9 38L-10 -39L-5 -31Z','#754a30')
  draw('M-5 -24L0 -33L4 -21L7 -30L7 20L3 16L0 35L-3 17L-6 22Z','#9c995d','#503922',1.5)
  draw('M-5 0L-1 -6L1 -2L5 -5L6 16L3 13L0 29L-3 13L-5 17Z','#dbc773',null)
  draw('M-13 -42L-12 -13M12 14L11 41M-4 49L0 71',null,'#f0bc82',1.8)
 }else if(kind==='ceiling'){
  g.translate(468,440)
  const split=draw('M-87 0L-64 -9L-71 -13L-34 -22L-44 -26L-15 -31L-2 -44H75L60 -34L66 -30L50 -18L79 -15L53 -10L36 -5L45 0L31 10L40 12L8 23L-10 39L-47 40L-58 34L-77 35L-53 28L-69 18L-61 11Z','#855236','#543623',2.5)
  g.clip(split)
  const sky=draw(roofGap,'#b8dbdf','#62412d',1.7)
  g.clip(sky)
  roofLeaves(g,draw)
 }else{
  g.translate(181,154)
  draw('M-88 4L-35 0Q-21 -1 -15 -8L-23 -10Q-4 -15 13 -11L22 -12L17 -8Q21 -3 36 -4L83 -7L30 0Q21 2 15 8L21 10Q2 15 -18 11L-13 9L-25 4Z','#956338')
  draw('M-19 3Q-10 1 -7 -6Q3 -10 13 -6L21 -2L11 5L13 8Q1 12 -11 8Z','#c2dfe1',ink,1.6)
  draw('M-44 -4L-33 -5L-23 -8M-17 15Q-1 19 17 14M28 5L52 1',null,'#796146',1.4)
 }
 g.restore()
}
function cabinCeiling(o){
 roomWood(o,'#c09060',false)
 cabinOpening(o.g,'ceiling')
}
function cabinWall(o,wall){
 const {g,X,Y,W,H}=o
 roomWood(o,'#a6ad80',false)
 g.save();g.lineCap=g.lineJoin='round'
 // Worn paint around the fasteners and a few split, mended boards.
 const path=(d,fill,edge='#604633',width=2)=>{
  const p=new Path2D(d)
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke(p)}
 }
 // Leave quiet stretches of paint between the knots and chips.
 const phase=['left','back','right','front'].indexOf(wall)
 for(let i=0;i<7;i++){
  const x=59+(i*163+phase*97)%648,y=25+44*((i*3+phase)%7)
  g.save();g.translate(x,y);g.scale(i%2?-1:1,1)
  if(i%3===1){
   path('M-29 2Q-14 1 -6 -3Q1 -9 10 -3L25 -1Q12 -1 7 3Q0 8 -9 3Z','#8b774c46',null)
   path('M-17 1Q-7 1 -4 -2Q2 -6 7 0Q2 5 -5 1M7 0L19 -1',null,'#6b523493',1.4)
  }else{
   path('M-20 0L-11 -1L-8 -4L5 -3L2 -1L16 0L9 2L-6 2L-3 0Z','#ddbc82aa',null)
   path('M-19 0L-10 -1L-8 -3L1 -3M14 0L23 0',null,'#80613f88',1.3)
  }
  g.restore()
 }
 // The wall meets the underside of the beam and the raised skirting.
 path('M0 12H770V25L566 23L550 27L270 25L0 31Z','#59462a30',null)
 path('M0 342H770V350H0Z','#4e3c242a',null)
 g.fillStyle='#73563e';g.fillRect(0,H-16,W,16)
 g.fillStyle='#cf9666';g.fillRect(0,H-13,W,11)
 g.fillStyle='#654830';g.fillRect(0,0,W,17)
 g.fillStyle='#b47a4e';g.fillRect(0,0,W,13)
 for(const x of [0,W-20]){
  g.fillStyle='#77513a';g.fillRect(x,0,20,H);g.fillStyle='#c58c5d';g.fillRect(x+2,0,16,H)
  for(let y=24;y<H;y+=81){g.fillStyle='#674b38';g.fillRect(x+8,y,3,3)}
 }
 if(wall==='right'){
  g.save();g.translate(619,264)
  path('M-90 0H83L65 9L78 12L52 20L84 27L68 29L90 44H-80L-54 27L-79 29L-63 21L-86 12L-66 9Z','#594333')
  g.fillStyle='#feebbd';g.fillRect(-59,9,112,22)
  g.fillStyle='#99ac70';g.fillRect(-59,18,112,13)
  g.fillStyle='#87613e';g.fillRect(-8,3,18,38)
  g.rotate(.12)
  path('M-124 12L123 10L125 31L-122 34Z','#d8a56e')
  path('M-120 14L38 12M58 12L120 12',null,'#f6cf90',2)
  path('M-60 20L-40 19M-28 25L-2 24M46 20L66 20M-120 31L121 28',null,'#ae764a')
  for(const a of [-109,110]){g.fillStyle='#5a4336';g.beginPath();g.arc(a,22,3,0,7);g.fill()}
  g.restore()
 }
 if(wall==='back')cabinOpening(g,'wall')
 if(wall==='right'){
  g.save();g.translate(W/2,H)
  g.fillStyle='#60422f50';g.fillRect(-70,-239,148,239)
  g.fillStyle='#443930';g.fillRect(-63,-233,126,233)
  const paints=['#648a7a','#719483','#668b7b','#6a907f','#658a79']
  for(let i=0;i<5;i++){
   g.save();g.translate(-59+i*23.6,-2)
   g.fillStyle=paints[i];g.fillRect(0,-228,23.7,228)
   path('M1 -221L1 -126M1 -118L1 -3',null,'#425e52',1.25)
   path('M3 -193V-152M3 -86L3 -36',null,'#92aa8c',1.1)
   g.translate(9,-24-(i*47)%83)
   path('M0 16Q1 6 -2 0Q-5 -8 0 -14Q4 -8 2 -2M0 -9Q-2 -6 0 -4',null,'#3a52474f',1.1)
   g.restore()
  }
  path('M-58 -14L-52 -18L-54 -10L-49 -12L-53 -5H-58ZM-34 -2L-31 -13L-29 -6L-25 -7L-28 -2ZM43 -8L47 -13L48 -7L53 -9L50 -4Z','#b7af80',null)
  path('M27 -100l-4 5m6 -2 -3 4M-26 -15l2 -5',null,'#d0bf8a',1.6)
  g.restore()
 }
 cabinViews.forEach(({wall:key,view:i,u,y,w,h,door})=>{
  if(key!==wall)return
  const scale=door?.44:1,a=X(w)/(2*scale),b=X(h)/(2*scale)
  g.save();g.translate(X(u),Y(y));g.scale(scale,scale)
  g.fillStyle='#57432935';g.fillRect(-a-9,-b-5,2*a+24,2*b+21)
  path('M'+(-a-14)+' '+(b+8)+'h'+(2*a+37)+'l-18 12h-'+(2*a+20)+'Z','#48301e36',null)
  g.beginPath();g.rect(-a,-b,2*a,2*b);g.clip()
  g.fillStyle='#bedcda';g.fillRect(-a,-b,2*a,2*b)
  g.fillStyle='#fff7df';g.beginPath();g.ellipse(i%2?23:-21,-41,37,5,0,0,7);g.fill()
  for(let j=0;j<4;j++){
   const roof=11-((i*17+j*29)%36)
   g.save();g.translate(-96+j*53,roof)
   g.fillStyle=['#bb7956','#90a18a','#728794'][(i+j)%3];g.strokeStyle='#534a3f';g.lineWidth=1.6
   g.fillRect(0,0,53,100);g.strokeRect(0,0,53,100)
   g.fillStyle='#f7e2b8';g.fillRect(-1,0,55,5);g.strokeRect(-1,0,55,5)
   for(const x of [9,31])for(const yy of [14,40,66]){
    g.fillStyle=yy===40&&j%2?'#f6c166':'#c9dbcf';g.fillRect(x,yy,12,17);g.strokeRect(x,yy,12,17)
    g.fillStyle='#695545';g.fillRect(x,yy+6,12,1.5)
   }
   if((i+j)%4===1)path('M14 -1L17 -28H36L38 -1M11 -28L26 -38L41 -28Z','#856451')
   g.restore()
  }
  for(let n=0;n<8;n++){
   g.save();g.translate(-a+n*24,b-10-17*Math.sin(n+i*2))
   path('M-27 2Q-32 -16 -15 -15Q-6 -33 10 -21Q27 -22 29 0V42H-27Z',['#8da061','#adba6d','#e6bc61'][(n+i)%3],'#5b623e',1.6)
   g.restore()
  }
  path('M-90 17L30 -79H80L-60 28Z','#fffde227',null)
  g.save();g.translate(i%2?44:-4,i===3?7:0)
  path('M-38 -24l17 -22M-27 -24l8 -10',null,'#fffbe5cc',3.2)
  g.restore()
  g.restore()
 })
 g.restore()
}
function cabinFrames(R){
 return cabinViews.map(({wall,view:i,u,y,w,h,paint,door})=>{
  const side=wall==='left'?1:wall==='right'?-1:0
  const frame=roomPart(R.group,'Salvaged sash '+i,side?-side*(R.w/2-.035):R.w/2-u,y,side?side*(R.d/2-u):R.d/2-.035,(box,disk)=>{
   const trim=(x,y,w,h,c,z=.02,t=0)=>{
    box(x,y,z,w+.037,h+.035,.068,'#553e30',t)
    box(x,y,z+.026,w,h,.081,c,t)
   }
   if(door){
    // This frame shares the sash origin. The wall behind it remains the exit hit target.
    const ink='#553e30',brass='#dfaa55'
    for(const s of [-1,1]){
     trim(s*.596,1.06-y,.09,2.12,paint)
     trim(s*(w/2+.018),0,.044,h+.085,paint,.015)
     box(s*.597,-.86,.09,.022,.083,.009,'#c69a6c',s*.12)
    }
    trim(0,2.145-y,1.45,.095,paint,.046,.004)
    // Keep the door posts in place and take the sash and knob with the leaf.
    R.doorFittings=roomPart(R.group,'Treehouse door fittings',0,0,0,(box,disk)=>{
     const trim=(x,y,w,h,c,z=.02)=>{
      box(x,y,z,w+.037,h+.035,.068,'#553e30')
      box(x,y,z+.026,w,h,.081,c)
     }
    trim(0,h/2+.022,w+.165,.05,paint,.042)
    trim(0,-h/2-.038,w+.19,.057,'#dca775',.094)
    box(0,-h/2-.014,.074,w+.18,.022,.17,'#efd1a1')
    box(.18,-h/2-.034,.164,.085,.009,.01,'#966548')
    for(const v of [.29-y,1.86-y]){
     trim(-.456,v,.156,.043,'#836042',.006)
     disk(-.415,v,.075,.015,.022,brass)
    }
    trim(.387,1-y,.106,.19,'#af7d47',.008)
    disk(.387,1.02-y,.099,.08,.092,ink)
    disk(.387,1.025-y,.142,.063,.042,'#f4bd48')
    disk(.368,1.045-y,.166,.018,.01,'#ffdf90')
    disk(.387,.934-y,.079,.014,.015,ink)
    })
    return
   }
   for(const s of [-1,1]){
    trim(s*(w/2+.03),0,.086,h+.16,paint)
    trim(0,s*(h/2+.035),w+.28,.084,paint,.046,s*.009)
    disk(s*w*.5,h/2+.032,.108,.016,.026,'#664933')
   }
   box(0,.07,0,w,.047,.044,'#805c43')
   // Brass catches and chipped paint along the hand-rest.
   box(0,.071,.042,.114,.056,.042,'#544131')
   box(-.005,.081,.072,.077,.029,.027,'#d9ac61',.08)
   box(-w*.28,-h/2-.067,.186,.18,.012,.012,'#ffdc98',.023)
   box(w*.5,h*.26,.089,.025,.092,.011,'#c69a6c',-.09)
   if(i!==0&&i!==3)box(0,0,0,.043,h,.042,'#805c43')
   trim(0,-h/2-.06,w+.32,.077,'#dca775',.116)
   box(0,-h/2-.024,.092,w+.31,.035,.2,'#efd1a1')
   box(w*.26,-h/2-.055,.185,.13,.011,.01,'#a2744b')
  })
  frame.rotation.y=side?side*Math.PI/2:Math.PI
  return {frame,side}
 })
}

const shoeboxScale=.73
// Distances along a run from the back wall, in repair save order.
const loosePlanks=[{row:12,start:2.92,end:4.56},{row:6,start:.93,end:2.25}]
function treehouseFloor(o,base){
 roomWood(o,base,true,loosePlanks)
 cabinOpening(o.g,'floor')
 const {g,X}=o
 // Layer narrow contact shadows where the skirting meets the floor.
 g.save()
 for(let i=0;i<4;i++){
  g.translate(o.W,0);g.rotate(Math.PI/2)
  for(const [width,color] of [[50,'#5928170b'],[33,'#5928170d'],[24,'#5928171c'],[17,'#59281743']]){
   g.fillStyle=color;g.fillRect(0,0,o.W,width)
  }
 }
 g.restore()
 // Window light breaks around the muntins on the worn boards.
 {
  g.save();g.translate(2,X(3.28));g.transform(1,-.29,0,1,0,0)
  g.fillStyle='#ffedb83d'
  for(const x of [18,116])for(const y of [0,65])g.fillRect(x,y,90,58)
  g.restore()
 }
 // A scuffed threshold and a tight contact shadow beneath the carton.
 g.save();g.translate(X(6.96),X(3.5));g.lineCap='round'
 for(let j=0;j<14;j++){
  g.strokeStyle=j%3?'#ffe0a54a':'#82543355';g.lineWidth=1.5+j%3
  const x=-6-(j*17)%62,y=-51+j*8
  g.beginPath();g.moveTo(x,y);g.lineTo(x-4,y+8+j%7);g.stroke()
 }
 g.restore()
 g.save()
 {
  const x=1.61,y=.97+.39*shoeboxScale,a=1.12*shoeboxScale,b=.24*shoeboxScale
  g.save();g.translate(X(x),X(y));g.fillStyle='#6540204d'
  g.beginPath();g.ellipse(0,0,X(a),X(b),0,0,Math.PI*2);g.fill();g.clip()
  g.strokeStyle='#56332277';g.lineWidth=1.4
  for(let j=-160;j<180;j+=5){g.beginPath();g.moveTo(j,-30);g.lineTo(j-32,30);g.stroke()}
  g.restore()
 }
 g.restore()
}
// Match the existing grain and nail locations. Faces stay at the gameplay
// floor and wall planes, with the bevels recessed into each joint.
function cabinBoards(mesh,vertical,wall){
 const T=THREE,{width:w,height:h}=mesh.geometry.parameters
 const across=vertical?w:h,length=vertical?h:w
 const joins=mesh.material.map?.image?.cabinJoins||[]
 const pos=[],uv=[],colors=[]
 const vertex=([x,y,z],c)=>{
  const u=vertical?w-y:x,v=vertical?h-x:h-y
  pos.push(u-w/2,v-h/2,z)
  uv.push(u/w,v/h)
  colors.push(c,c,c)
 }
 const quad=(a,b,c,d,k)=>{
  for(const p of [a,d,c,a,c,b])vertex(p,k)
 }
 // Recess the glass behind the sashes. Split the boards around each
 // opening, so their grooves never continue across the painted skyline.
 const openings=cabinViews.filter(v=>v.wall===wall&&!v.door).map(v=>({
  l:v.u-v.w/2,r:v.u+v.w/2,t:h-v.y-v.h/2,b:h-v.y+v.h/2
 }))
 for(const {l,r,t,b} of openings){
  const a=[l,t,-.105],u=[r,t,-.105],c=[r,b,-.105],d=[l,b,-.105]
  quad(a,u,c,d,1)
  quad([l,t,0],[r,t,0],u,a,.47)
  quad(u,[r,t,0],[r,b,0],c,.68)
  quad(d,c,[r,b,0],[l,b,0],.81)
  quad([l,t,0],a,d,[l,b,0],.58)
 }
 // Ease the wall bevels toward the face tone. Keep floor and ceiling unchanged.
 const wallEdge=wall==='ceiling'?1:.74
 const width=44/110
 if(vertical)mesh.seats=[]
 for(let row=0;row*width<across;row++){
  const y=row*width,end=Math.min(y+width,across)
  const cuts=[0,...(joins[row]||[]).filter(x=>x<length-.06),length]
  const pieces=[]
  for(let i=1;i<cuts.length;i++){
   let from=cuts[i-1],to=cuts[i]
   for(const gap of openings){
    if(end<=gap.t||y>=gap.b||from>=gap.r||to<=gap.l)continue
    if(from<gap.l)pieces.push([from,gap.l,y,end])
    const start=Math.max(from,gap.l),stop=Math.min(to,gap.r)
    if(y<gap.t)pieces.push([start,stop,y,gap.t])
    if(end>gap.b)pieces.push([start,stop,gap.b,end])
    from=gap.r
   }
   if(from<to)pieces.push([from,to,y,end])
  }
  for(const [i,[x,r,top,bottom]] of pieces.entries()){
   const lip=Math.min(vertical?.009:.013,(r-x)/3,(bottom-top)/3)
   const z=-(vertical?.003:.008)*((row*11+i*7)%5)/4
   const a=[x+lip,top+lip,z],b=[r-lip,top+lip,z],c=[r-lip,bottom-lip,z],d=[x+lip,bottom-lip,z]
   const base=vertical?-.010:-.034
   const A=[x,top,base],B=[r,top,base],C=[r,bottom,base],D=[x,bottom,base]
   const tone=1.025-.026*((row*7+i*3)%5)
   quad(a,b,c,d,tone)
   quad(A,B,b,a,vertical?.80:1-.48*wallEdge)
   quad(b,B,C,c,vertical?.82:1-.37*wallEdge)
   quad(d,c,C,D,vertical?1.09:1+.18*wallEdge)
   quad(A,a,d,D,vertical?.94:1-.12*wallEdge)
   // Keep this exact beveled face and UVs for the moving board. The fixed
   // floor carries only the shaded bottom of its socket.
   const slot=vertical?loosePlanks.findIndex(b=>b.row===row&&b.start===x&&b.end===r):-1
   if(slot>=0){
    const face=new T.BufferGeometry()
    for(const [key,values,n] of [['position',pos,3],['color',colors,3],['uv',uv,2]])
     face.setAttribute(key,new T.Float32BufferAttribute(values.splice(-30*n),n))
    face.computeVertexNormals()
    const seat=new T.Mesh(face,mesh.material)
    seat.name='Seated floorboard'
    seat.userData={x:w/2-(top+bottom)/2,z:(x+r-h)/2,len:r-x,width:bottom-top}
    mesh.seats[slot]=seat
    mesh.add(seat)
    quad(A,B,C,D,.43)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.parameters={width:w,height:h}
 for(const [name,data,n] of [['position',pos,3],['uv',uv,2],['color',colors,3]])
  geo.setAttribute(name,new T.Float32BufferAttribute(data,n))
 geo.computeVertexNormals()
 mesh.geometry.dispose();mesh.geometry=geo;mesh.material.vertexColors=true
 mesh.name='Timber · '+wall
}
function cabinStructure(R){
 const {w,h,d}=R
 for(const [key,mesh] of Object.entries(R.shell)){
  cabinBoards(mesh,key==='floor',key)
  if(key==='floor'||key==='ceiling')continue
  roomPart(mesh,'Framing · '+key,0,0,0,(box,disk)=>{
   const dark='#54392a',beam='#a46b43',warm='#c58c58',sun='#dfaa6e'
   // Straight headers meet the upright posts at the ceiling.
   box(0,h/2-.101,.10,w,.202,.20,dark)
   box(0,h/2-.089,.112,w-.012,.162,.218,beam)
   box(0,h/2-.05,.224,w-.02,.062,.012,warm)
   box(0,h/2-.217,.052,w,.035,.104,'#785133')
   for(const s of [-1,1]){
    const x=s*(w/2-.119)
    box(x,-.09,.118,.239,h-.18,.236,dark)
    box(x,-.09,.127,.198,h-.18,.248,warm)
    box(x-s*.075,-.09,.254,.02,h-.18,.012,sun)
    for(const y of [-1.32,-.56,.39,.96])disk(x,y,.26,.02,.017,dark)
    const span=key==='right'?(w-1.31)/2:w/2
    const mid=s*(w-span)/2
    box(mid,-h/2+.085,.048,span,.17,.096,dark)
    box(mid,-h/2+.078,.059,span,.14,.101,beam)
    box(mid,-h/2+.151,.065,span,.027,.123,sun)
    box(mid,-h/2+.014,.083,span,.026,.14,'#805235')
   }
   // Keep the old split by the door but raise the board that patches it.
   if(key==='right'){
    const x=619/110-w/2,y=h/2-286/110
    box(x,y,.051,2.29,.224,.086,dark,-.12)
    box(x,y,.072,2.24,.18,.095,'#d7a16c',-.12)
    for(const s of [-1,1])disk(x+s*.998,y-s*.12,.13,.032,.02,dark)
   }
  })
 }
}
// One draw behind the porthole. The wall masks the view and the flared
// sky well closes the far edge even from a grazing angle.
function cabinDepthView(R){
 const T=THREE,view=new T.Group()
 view.name='Porthole neighborhood'
 view.position.set(0,2,-R.d/2)
 R.group.add(view)
 roomPart(view,'Rooftops and water tank',0,0,0,(box,disk,add)=>{
  const sky='#c5dadd',cream='#fff0cd',ink='#574237'
  // Reverse the shell winding to show only its inside.
  add(new T.CylinderGeometry(.632,1.05,.96,48,1,true).scale(-1,1,1).rotateX(Math.PI/2).translate(0,0,-.48),sky)
  add(new T.CircleGeometry(1.052,48).translate(0,0,-.96),sky)
  const puff=(x,y,z,w,h,d,c)=>add(new T.SphereGeometry(1,10,6).scale(w,h,d).translate(x,y,z),c)
  puff(-.30,.34,-.87,.29,.055,.044,'#fff8e5')
  puff(-.38,.38,-.87,.11,.064,.038,'#fff8e5')
  puff(-.21,.36,-.87,.09,.072,.042,'#fff8e5')
  for(const [x,top,z,c] of [[-.47,-.025,-.56,'#c58768'],[-.048,-.145,-.42,'#dda573'],[.374,.04,-.51,'#b96e50']]){
   box(x,top-.37,z-.116,.416,.74,.232,c)
   box(x,top-.04,z,.43,.035,.029,ink)
   box(x,top-.012,z,.438,.04,.05,cream)
   for(const col of [-1,0,1])for(let row=0;row<3;row++){
    const u=x+.126*col,y=top-.137-.162*row
    box(u,y,z,.076,.112,.017,'#6e837c')
    box(u,y+.06,z,.094,.015,.032,cream)
    box(u,y+.013,z+.01,.076,.011,.008,'#d0a17c')
   }
  }
  // Water tank above the right-hand cornice.
  for(const side of [-1,1]){
   box(.337+.075*side,.122,-.575,.018,.166,.025,ink)
   box(.337,.122,-.55,.014,.211,.018,ink,side*.77)
  }
  const drum=(top,base,h,y,c)=>add(new T.CylinderGeometry(top,base,h,14).translate(.337,y,-.58),c)
  drum(.114,.114,.215,.306,'#b99068')
  for(const y of [.211,.333,.404])drum(.12,.12,.012,y,'#6c5950')
  drum(0,.153,.104,.468,'#6c5950')
  // Close leaves cross the facades as the camera moves.
  for(const [x,y,z,r,c] of [[-.49,-.23,-.242,.201,'#95aa6b'],[-.3,-.444,-.164,.218,'#bac06f'],[.496,-.334,-.236,.216,'#96a256'],[.246,-.556,-.154,.206,'#aab46b']]){
   puff(x,y,z,r,r,.092,c)
   puff(x-.072,y+.105,z+.019,r*.61,r*.63,.069,c)
  }
 })
 return view
}

function treehouseView({g,X,Y},w){
 g.save()
 g.globalCompositeOperation='destination-out'
 g.fillStyle='#000'
 g.beginPath();g.arc(X(w/2),Y(2),X(.61),0,Math.PI*2);g.fill()
 g.restore()
}
// The live room is cached across visits. Only an explicitly published layout
// belongs here. Drafts and the furniture shop's temporary room stay separate.
function treehousePosters(R,api){
 const prints=R.posters=[]
 function refresh(){
  const layout=window.lacesTreehousePosters
  if(!Array.isArray(layout))return
  for(const mesh of prints){
   R.group.remove(mesh)
   mesh.geometry.dispose()
   mesh.material.map.dispose()
   mesh.material.dispose()
  }
  prints.length=0
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
  for(const item of layout.slice(0,8)){
   if(!item||typeof item.src!=='string'||!/^[-a-z0-9_]{1,96}\.svg$/i.test(item.src))continue
   if(![item.x,item.y,item.w].every(Number.isFinite))continue
   // The 1750 × 1000 reference is a perspective view. Fit its two bays
   // outside the .765 half-sill, below the lowest bulb and above the trim.
   const width=clamp(item.w,112,320),half=width/2
   const dx=clamp(Math.abs(item.x-875),146+half,510-half)
   const x=(item.x<875?-1:1)*dx/180
   const square=item.src.startsWith('lp-')
   const height=square?width:width*4/3
   const y=1.43+(275-clamp(item.y,51+height/2,499-height/2))/190
   const w=width/190,index=prints.length
   const image=new Image()
   const map=api.tex(384/api.PX,(square?384:512)/api.PX,()=>{})
   const mesh=api.plane(w,height/190,map,[x,y,-R.d/2+.009+index*.002])
   mesh.name='Wall print · '+item.src
   // The free camera can see a print from across the entire cabin.
   // Bias the decal toward the lens so low-precision depth buffers keep
   // the wall behind it without moving the saved artwork off its surface.
   mesh.material.polygonOffset=true
   mesh.material.polygonOffsetUnits=-2
   mesh.visible=false
   prints.push(mesh)
   image.onload=()=>{
    if(!mesh.parent)return
    const canvas=map.image
    const ctx=canvas.getContext('2d')
    ctx.drawImage(image,0,0,canvas.width,canvas.height)
    // A running older Studio may still supply a file URL. Never upload
    // a tainted canvas, which WebKit would render as an opaque black plane.
    if(!data){try{ctx.getImageData(0,0,1,1)}catch{return}}
    map.needsUpdate=true
    mesh.visible=true
   }
   const data=window.labPosterArt?.[item.src]
   image.src=data?'data:image/svg+xml;base64,'+data:'Posters/'+item.src
  }
 }
 refresh()
 window.addEventListener('laces-treehouse-posters',refresh)
}
function treehouseRewards(R,count){
 const wall=-R.d/2
 if(count>=1&&!R.rug){
  const yarn=R.api.tex(5,3.1,({g,W,H})=>{
   g.translate(W/2,H/2);g.scale(1,.62)
   const ring=(r,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,7);g.stroke()}
   ring(134,'#633d31',268)
   for(const [r,c] of [[230,'#b66446'],[193,'#e19b70'],[151,'#ffe0aa'],[100,'#d88762'],[46,'#f5ce98']])ring(r,c,r===230?68:r===46?92:54)
   for(let r=28;r<266;r+=15){
    ring(r,'#73372e69',2)
    for(let i=0;i<r*.44;i++){g.rotate(Math.PI*2/Math.ceil(r*.44));g.strokeStyle='#fff0bd99';g.lineWidth=3;g.beginPath();g.moveTo(r+2,-4);g.lineTo(r+10,3);g.stroke()}
   }
  })
  R.rug=R.api.plane(2.5,1.55,yarn,[.62,.004,-.28],0,-Math.PI/2);R.rug.name='Braided rug'
 }
 if(count>=3&&!R.sprout){
  R.sprout=roomPart(R.group,'Tin can sprout',-.42,0,wall+.56,(box,disk,add)=>{
   const tin=(y,r,h,c)=>add(new THREE.CylinderGeometry(r,r,h,32).translate(0,y,0),c)
   tin(.23,.175,.46,'#c8ac89')
   for(const y of [.015,.11,.21,.31,.41,.46])tin(y,.185,.022,'#725641')
   tin(.476,.163,.02,'#57392a')
   box(0,.63,0,.024,.32,.022,'#4b5932')
   for(const s of [-1,1]){
    const leaf=new THREE.Shape();leaf.moveTo(0,0);leaf.quadraticCurveTo(.15,.24,.36,.10);leaf.quadraticCurveTo(.23,-.054,0,0)
    add(new THREE.ExtrudeGeometry(leaf,{depth:.03,bevelEnabled:false}).rotateZ(.31).scale(s,1,s).translate(0,.68+s*.09,0),s===1?'#88934e':'#a8ad53')
   }
  })
  R.sproutBlock=[-.75,wall+.25,-.1,wall+.89]
 }
 if(count>=5&&!R.lights){
  R.lights=roomPart(R.group,'String lights',0,0,wall+.38,(box,disk,add)=>{
   const point=t=>new THREE.Vector3(-1.13+4.49*t,3.23-.35*Math.sin(t*Math.PI),0)
   const cord=new THREE.CatmullRomCurve3(Array.from({length:17},(_,i)=>point(i/16)))
   add(new THREE.TubeGeometry(cord,32,.016,6,false),'#362b24')
   for(let i=0;i<8;i++){
    const {x,y}=point((i+.5)/8)
    box(x,y-.035,0,.077,.105,.065,'#443426')
    disk(x,y-.145,0,.095,.075,'#553923')
    disk(x,y-.145,.025,.078,.055,'#ffcf62')
    disk(x-.023,y-.118,.057,.028,.01,'#fffce2')
   }
  })
 }
 R.earned=count
 if(R.rug)R.rug.visible=count>=1
 if(R.sprout){
  R.sprout.visible=count>=3
  if(count<3)R.blocks=R.blocks.filter(b=>b!==R.sproutBlock)
  else if(!R.blocks.includes(R.sproutBlock))R.blocks.push(R.sproutBlock)
 }
 if(R.lights)R.lights.visible=count>=5
}
window.roomArt={
 part:roomPart,
 sole(R,{plane,tex}){
  const {w,d,h,group}=R,ink='#30271f',pine='#245349',mint='#81b4a0',paper='#fff5d9',
   red='#cf543b',gold='#ffca40',oak='#bd8052',glass='#9ec5c5',wall='#ead6b4',
   iron='#272728',rail='#464644',edge='#716f62',light='#ffdf92',blue='#567889',gum='#c8894d'
  // Keep the materials in a small family, the way the same colorways
  // recur on the wire wall, the shelves and the stacks of size-four boxes.
  const pairs=[
   [paper,red,iron],[blue,paper,mint],[iron,iron,gold],[paper,pine,mint],
   [red,iron,paper],[wall,paper,gum],[iron,blue,paper],[gold,paper,red],
   [pine,mint,paper],[paper,iron,gum],[red,paper,iron],[mint,pine,gold],
  ]
  // The vending machine face doubles as its tap target. Draw detailed
  // merchandise at twice the room resolution, only when the room is built.
  const sign=(width,height,draw,detail=1)=>tex(width*detail,height*detail,({g,W,H})=>{
   g.scale(W/(width*100),H/(height*100))
   g.lineCap=g.lineJoin='round'
   const rect=(x,y,a,b,c,n=2,r=0)=>{
    g.beginPath();g.roundRect(x,y,a,b,r);g.fillStyle=c;g.fill()
    if(n){g.strokeStyle=ink;g.lineWidth=n;g.stroke()}
   }
   const dot=(x,y,r,c,n=1.5)=>{
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()
    if(n){g.strokeStyle=ink;g.lineWidth=n;g.stroke()}
   }
   const line=(points,color=ink,n=2)=>{
    g.beginPath();g.strokeStyle=color;g.lineWidth=n
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()
   }
   const label=(s,x,y,n,c,max)=>{
    g.fillStyle=c;g.font='900 '+n+'px Nunito, Arial Rounded MT Bold, sans-serif';g.textAlign='center'
    const step=Math.min(.78*n,max/s.length)
    for(let i=0;i<s.length;i++){
     g.save();g.translate(x+(i-(s.length-1)/2)*step,y+Math.sin(i*7)*n*.03)
     g.rotate(.042*Math.cos(i*4));g.fillText(s[i],0,0,step*.94);g.restore()
    }
   }
   const smile=(x,y,r)=>{
    dot(x,y,r,gold,r*.08)
    for(const s of [-1,1])rect(x+s*r*.29-r*.085,y-r*.5,r*.17,r*.38,ink,0,.09*r)
    g.beginPath();g.moveTo(x-r*.61,y+.04*r);g.quadraticCurveTo(x,y+r*1.14,x+r*.61,y)
    g.strokeStyle=ink;g.lineWidth=.086*r;g.stroke()
   }
   const shape=(d,fill,n=1.5,stroke=ink)=>{
    const p=new Path2D(d)
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(n){g.strokeStyle=stroke;g.lineWidth=n;g.stroke(p)}
    return p
   }
   // Draw to the sole at y. A canvas high-top, a runner, a slip-on
   // and a padded court shoe each have their own collar, tread and seams.
   const sneaker=(x,y,index,flip,k=1)=>{
    const [upper,panel,trim]=pairs[index%pairs.length],style=(index+Math.floor(index/12))%4
    g.save();g.translate(x,y-1);g.scale(flip?-k:k,k)
    if(style===0){
     shape('M-24 -5 Q-22 -17 -24 -32 Q-19 -34 -7 -32 L-5 -34 L-1 -34 Q1 -18 10 -13 C21 -13 26 -11 26 -6Z',upper,2)
     shape('M-23 -30 Q-12 -29 -6 -31 L-4 -26 L-22 -25Z',panel,1)
     shape('M8 -12 Q23 -15 26 -7 L7 -6Z',paper,1)
     const face=trim===iron?paper:ink
     dot(-13,-18,5.4,trim,1.2)
     for(const p of [-14.5,-11.5])dot(p,-19.6,.76,face,0)
     shape('M-15.4 -17.5 Q-13 -13 -10.6 -17.5',null,1,face)
     for(let j=0;j<5;j++)line([[-5+j*1.6,-27+j*3.2],[.5+j*1.65,-28+j*3.2]],upper===paper?ink:paper,1.7)
    }else if(style===1){
     shape('M-26 -7 L-21 -21 Q-19 -26 -14 -22 Q-10 -18 -5 -19 L-2 -25 Q6 -16 16 -14 Q29 -14 26 -7Z',upper,2)
     shape('M-25 -9 L-21 -19 L-14 -18 L-9 -13 L-4 -15 L2 -10 L11 -15 L21 -12 L26 -8 L-12 -4Z',panel,1.1)
     shape('M-21 -13 L-12 -15 L-8 -9 L-16 -7Z',trim,1.1)
     for(let j=0;j<3;j++)line([[-3+j*3,-21+j*2],[1+j*3,-23+j*2]],upper===paper?ink:paper,1.7)
    }else if(style===2){
     shape('M-23 -5 L-24 -18 Q-21 -21 -17 -19 Q-11 -15 -7 -17 L0 -20 Q5 -15 18 -14 Q25 -13 25 -6Z',upper,2)
     shape('M-11 -15 L0 -20 Q6 -15 16 -13 L8 -9 L-4 -9Z',panel,1.2)
     shape('M-10 -15 L-6 -11 L-4 -17Z',paper,.9)
     for(let j=0;j<3;j++)rect(-2+4*j,-16+j,3.8,3.8,trim,0)
     for(let j=0;j<2;j++)rect(4*j,-12+j,3.8,3.8,trim,0)
    }else{
     shape('M-24 -6 L-24 -26 Q-25 -31 -20 -31 L-8 -28 Q-8 -34 -3 -30 L6 -16 Q9 -14 19 -13 Q26 -12 25 -6Z',upper,2)
     shape('M-24 -26 L-9 -23 L-3 -29 L0 -24 L-7 -18 L-23 -20Z',panel,1.2)
     shape('M-23 -17 L-16 -18 L-10 -12 L1 -17 Q5 -13 18 -13 L24 -10 L24 -7 L-24 -7Z',panel,1.1)
     shape('M-14 -12 L-5 -16 L-2 -11 L-10 -9Z',trim,1)
     for(let j=0;j<4;j++)line([[-6+2.4*j,-22+2*j],[-1+2.5*j,-24+2*j]],panel===paper?ink:paper,1.7)
    }
    shape(style===1?'M-27 -11 Q-14 -8 -4 -8 Q12 -6 26 -10 Q30 -6 23 -3 Q10 0 0 -1 L-8 -3 L-11 -1 H-27Z':
     'M-25 -8 Q-3 -7 25 -9 Q29 -4 23 -2 Q12 0 -25 -1Z',style===2?gum:paper,2)
    line([[-22,-5],[-10,-5]],style===0?panel:ink,1)
    line([[8,-4],[21,-5]],ink,1)
    g.restore()
   }
   draw({g,rect,dot,line,label,smile,shape,sneaker})
  })
  plane(w,d,tex(w,d,o=>{
   roomWood(o,'#d39d6d',false)
   // Short, hard-edged contact shadows sit under the cabinets and shelving.
   const {g,X,Y}=o
   g.fillStyle='#5c3b2d4a'
   for(const x of [0,w-.19])g.fillRect(X(x),0,X(.19),Y(0))
   g.fillRect(X(.52),0,X(3.64),X(1.04));g.fillRect(X(4.14),0,X(1.98),X(.87))
  }),[0,0,0],0,-Math.PI/2)
  plane(w,d,sign(w,d,({rect,line})=>{
   rect(0,0,660,670,rail,0)
   for(let z=16;z<670;z+=44)line([[0,z],[660,z]],iron,2)
   for(const x of [48,248,412,612]){
    rect(x-8,0,16,670,iron,1)
    for(let z=54;z<660;z+=146)rect(x-5,z,10,82,paper,1,4)
   }
  }),[0,h,0],0,Math.PI/2)
  const walls=(width,side)=>sign(width,h,({g,rect,dot,line,label,smile})=>{
   const b=width*100
   rect(0,0,b,350,rail,0)
   for(let i=0;i<26;i++){
    const y=12+i*13
    line([[0,y],[b,y]],iron,2)
    line([[0,y+2],[b,y+2]],'#5d5b51',.9)
   }
   rect(0,325,b,25,iron);rect(0,0,b,14,iron)
   line([[0,328],[b,328]],edge,2);line([[0,345],[b,345]],'#171817',3)
   if(side===0){
    // Cut through the rear wall between the sill and the service window header.
    for(const [y,n,c] of [[42,13,red],[55,7,gold],[64,4,mint]])
     line([[0,y+51],[73,y],[b-73,y],[b,y+51]],c,n)
    for(const x of [26,b-26]){
     rect(x-10,117,20,165,iron,2,5)
     rect(x-4,122,8,153,paper,0,3)
    }
    g.clearRect(84,102,302,153)
    return
   }
   const center=b/2
   for(const x of side<0?[20,241,b-208]:[20,b-208]){
    rect(x-5,21,198,302,iron,3,5)
    rect(x,27,188,289,'#353837',0)
    for(let i=0;i<16;i++)line([[x+7+i*11.5,29],[x+7+i*11.5,313]],'#282a29',1.5)
    for(const u of [x+4,x+184]){
     line([[u,30],[u,311]],edge,3)
     for(let y=39;y<314;y+=13)dot(u,y,1.5,iron,0)
    }
    for(let i=0;i<6;i++){
     const y=39+46*i
     rect(x+7,y-6,174,5,'#be8d52',0)
     rect(x+8,y-6,172,2.5,paper,0)
     for(const u of [x+34,x+94,x+154]){
      line([[u-19,y+2],[u+19,y+2]],'#ffe6ac28',3)
      line([[u-12,y+6],[u+12,y+6]],'#ffe6ac22',2)
     }
    }
   }
   if(side>0){
    // Enamel sign above the fitting bench.
    rect(center-111,23,222,230,pine,4,5)
    rect(center-104,30,208,216,wall,2,3)
    for(const x of [-95,95])for(const y of [39,237])dot(center+x,y,2,iron,0)
    smile(center,123,62)
    for(const s of [-1,1])for(let i=-1;i<=1;i++)
     line([[center+s*71,122+19*i],[center+s*(92-4*Math.abs(i)),122+29*i]],red,5)
    label('FOOT ROCKER',center,221,23,pine,189)
   }
  },1.5)
  plane(w,h,walls(w,0),[0,h/2,-d/2])
  const racks=[]
  for(const s of [-1,1]){
   const rot=-s*Math.PI/2
   plane(d,h,walls(d,s),[s*w/2,h/2,0],rot)
   // Recess the supports behind the shoes, keep the fronts inside the
   // existing wall clearance and cut the whole bay away with its wall.
   const shelves=roomPart(group,'Floating shelves',s*(w/2-.11),0,0,box=>{
    for(const z of s<0?[-2.21,0,2.21]:[-2.21,2.21])for(let i=0;i<6;i++){
     const y=2.69-i*.46
     box(0,y-.033,z,.22,.066,1.88,iron)
     box(-s*.11,y-.02,z,.013,.021,1.85,edge)
     box(-s*.05,y-.065,z,.055,.018,1.74,light)
    }
   })
   const shoes=plane(d,h,sign(d,h,({sneaker})=>{
    for(const [bay,x] of [20,462].entries())for(let i=0;i<6;i++)for(let j=0;j<3;j++)
     sneaker(x+34+60*j,81+46*i,i*5+j*3+bay*17+(s>0?9:0),!!bay)
    if(s<0)for(let i=0;i<6;i++)for(let j=0;j<3;j++)
     sneaker(275+j*60,81+46*i,14+i*7+j*5,i%2===0)
   },2),[s*(w/2-.14),h/2,0],rot)
   racks.push({s,shelves,shoes})
  }
  R.doorMesh=plane(w,h,sign(w,h,({rect,dot,line,label,shape,g})=>{
   const copper='#b96b48',shadow='#703f33',steel='#384c51'
   // One continuous view through the transom, glass doors and left display.
   // The arena's striped turf roof sits above two rolled bands of copper.
   rect(0,0,660,350,'#8ec9df',0)
   shape('M29 68 Q26 58 41 58 Q49 44 60 55 Q74 51 75 62 Q89 64 85 69 Z M372 64 Q372 56 383 57 Q395 40 408 57 Q424 55 422 65Z',paper,0)
   const turf=shape('M87 121 Q122 63 230 63 Q347 57 402 112Z','#a7bb71',2,steel)
   g.save();g.clip(turf)
   for(let i=0;i<5;i++)shape('M'+(121+i*54)+' 110 q3 -22 35 -32 l16 -5 q-18 10 -22 37Z','#8da45b',0)
   g.restore()
   rect(85,135,320,90,glass,2)
   for(let x=89;x<405;x+=14){
    line([[x,137],[x,223]],steel,2)
    line([[x+2,205],[x+11,188]],'#e7f5e5',1.8)
   }
   for(const y of [92,136]){
    g.save();g.translate(0,y)
    shape('M77 17 Q90 -3 231 -6 Q366 -8 413 12 L413 44 Q344 26 232 27 Q109 30 77 49Z',copper,2,shadow)
    for(let i=0;i<5;i++){
     g.translate(0,6.1)
     shape('M78 12 Q114 -5 231 -6 Q371 -7 412 7',null,1.3,shadow)
     shape('M79 13.8 Q116 -3 232 -4 Q371 -5 411 9',null,.8,'#dc9364')
    }
    g.restore()
   }
   // Projecting canopy and glass lobby.
   rect(167,137,218,86,'#729299',1)
   for(let i=0;i<12;i++){
    const x=169+i*18
    rect(x,138,17,82,i%3?'#789da2':'#8eb2b2',1)
    rect(x,177,17,43,steel,1);rect(x+2,180,13,25,'#63878c',1)
    line([[x,198],[x+17,198]],paper,1)
   }
   shape('M144 117 Q145 108 176 107 L385 107 Q407 108 409 117 L409 145 L383 158 H164 L144 146Z',shadow)
   rect(144,111,265,35,copper,2,8)
   for(const y of [117,124,132,139])line([[146,y],[406,y]],shadow,1)
   rect(243,115,161,26,iron,1,4)
   rect(245,117,157,22,iron,0,3)
   g.strokeStyle=paper;g.lineWidth=.8;g.stroke()
   label('MORE-PLAYS',288,133,14,paper,69);label('CENTER',366,133,14,paper,55)
   for(const x of [169,379]){rect(x,153,12,70,shadow);rect(x+2,154,7,68,copper,0)}
   rect(0,222,450,118,'#e8cfac',0)
   rect(0,236,450,50,'#83847e',1.3)
   for(let i=0;i<6;i++)line([[i*83,256],[i*83+48,256]],'#f9d595',3)
   for(let x=15;x<450;x+=72)line([[x,288],[x+(x-329)*.22,346]],'#b0967e',1.5)
   rect(0,25,430,311,'#d1edee26',0)
   for(const x of [58,151,302,402])for(const [i,b] of [[0,12],[15,4]])
    line([[x-50+i,190],[x+24+i,54]],'#fffce433',b)
   // From here the plain, closed shutter is to the right of the doors.
   rect(423,20,237,321,'#39413e')
   for(let y=32;y<315;y+=11)line([[425,y],[656,y]],'#242929',2)
   // Black storefront mullions. Keep the walkable opening at 251–409.
   rect(0,0,660,28,iron,0)
   for(const x of [0,230,409,644])rect(x,24,x===230?21:16,326,iron,2)
   for(const x of [16,425]){
    rect(x,306,219,44,iron,3)
    line([[x,311],[x+213,311]],'#707567',2)
   }
   for(const x of [50,123,195,468,539,610]){
    rect(x-3,6,6,20,iron,1);rect(x-11,15,22,16,'#4e524d',2,3)
    rect(x-10,27,20,6,paper,1.5,3)
    shape('M'+(x-8)+' 33 l-20 51 h56 l-20 -51Z','#ffe49124',0)
   }
   rect(251,49,158,8,iron,1)
   rect(251,325,158,25,iron,2);rect(251,343,158,5,'#817c69',1)
   rect(325,56,10,271,iron,1)
   line([[329,58],[329,323]],'#575955',1)
   for(const x of [313,347]){
    dot(x,218,4,iron);dot(x,260,4,iron)
    rect(x-3,214,6,50,'#bfbbb0',2,2)
    line([[x-1,217],[x-1,260]],paper,1)
   }
   // Hang the sign on one glass leaf so the lettering stays together.
   line([[265,161],[290,145],[315,161]]);dot(290,145,4,gold)
   rect(260,155,60,29,paper,2,4);label('EXIT',290,176,18,red,52)
  },2),[0,h/2,d/2],Math.PI)
  // A wire display just inside each pane gives a little parallax against
  // the street. No mesh spans the doorway or the sign above the exit.
  const laces=globalThis.DESIGNER_LACES
  const windows=[1,-1].map(s=>plane(2.12,2.78,sign(2.12,2.78,({rect,line,sneaker})=>{
   for(let j=0;j<5;j++){
    const x=4+51*j
    line([[x,0],[x,278]],iron,1.8)
    line([[x+.6,0],[x+.6,278]],'#c7c1aa',.65)
   }
   for(let i=0;i<7;i++){
    const y=37+38*i
    if(s>0&&i===5)continue
    rect(1,y,210,3,glass,1.2,1)
    line([[2,y+.6],[210,y+.6]],paper,.9)
    for(let j=0;j<5;j++)rect(2+51*j,y-1,4,6,edge,1,1)
    if(s>0&&i===6){
     // Keep the recognizable smileys and the marker drawings in their own bay.
     rect(46,y-9,120,9,iron,1.4,2);rect(49,y-7,114,2,light,0)
    }else for(let j=0;j<4;j++)sneaker(29+51*j,y,i*7+j*5+(s>0?2:13),s>0,.84)
   }
  },2),[s*2.08,1.84,d/2-.14],Math.PI))
  // Use the exterior's live texture so the pair appears even on a cold
  // start directly inside Foot Rocker, before the idle frame has loaded.
  windows.push(plane(.98,.686,laces.windowTexture(),[2.08,.997,d/2-.15],Math.PI))
  plane(2.27,1.03,sign(2.27,1.03,({rect,smile})=>{
   rect(1,1,225,101,pine,2,5)
   for(const s of [-1,1])for(let j=0;j<2;j++)for(let i=0;i<6;i++){
    rect(s===1?202-j*16:9+j*16,4+i*16,16,16,(i+j)%2?paper:ink,0)
   }
   smile(113,51,36)
  }),[0,.006,2.59],0,-Math.PI/2)

  // The service hatch opens into a deeper, lit stockroom behind the back wall.
  // Keep the shoe cartons behind the counter and off the walkable floor.
  const cx=-.95,back=-d/2
  const stock=plane(3.52,2.56,sign(3.52,2.56,({rect,dot,line,label,sneaker})=>{
   rect(0,0,352,256,'#302524',0)
   const cartons=[red,pine,blue,oak]
   for(let j=0;j<5;j++){
    const y=48+50*j
    for(let k=0;k<6;k++){
     const a=9+k*56
     if((j===1&&k===4)||(j===2&&k===1)||(j===3&&k===3)){
      sneaker(a+27,y-4,j*4,k%2,.92)
      continue
     }
     for(let m=0;m<2;m++){
      if(m&&(j*3+k*7)%8===0)continue
      const t=y-24-m*21,c=cartons[(j*3+k+m)%4]
      rect(a+1,t,50,21,c,1.6)
      rect(a,t,52,5,wall,1.4)
      rect(a+5,t+7,21,11,paper,1)
      label('4',a+11,t+16,10,ink,8)
      for(const px of [18,21,22])line([[a+px,t+9],[a+px,t+16]],ink,1)
      dot(a+41,t+12,3.1,ink,0)
     }
    }
    rect(2,y-4,348,6,oak,1.5)
    rect(4,y-3,344,1.6,light,0)
   }
   for(const x of [0,172,345])rect(x,0,7,256,iron,1.6)
  },1.5),[cx,1.51,back-1.24])
  const hatch=roomPart(group,'Foot Rocker • stockroom and service counter',cx,0,back,(box,disk,add)=>{
   box(0,2.67,-.62,3.42,.14,1.4,iron)
   box(0,2.59,-.6,2.5,.032,.24,paper)
   box(0,.45,-.62,3.42,.94,1.34,iron)
   for(const s of [-1,1]){
    box(s*1.57,1.82,-.62,.14,1.62,1.79,'#654537')
    box(s*1.58,1.79,.09,.21,1.82,.21,ink)
    box(s*1.58,1.79,.12,.155,1.78,.2,oak)
    box(s*1.53,1.79,.22,.024,1.71,.012,light)
   }
   box(0,2.58,.12,3.45,.28,.35,ink)
   box(0,2.59,.16,3.39,.19,.32,pine)
   box(0,2.54,.325,3.34,.025,.012,mint)
   box(0,2.445,.08,2.93,.02,.17,light)
   box(0,.45,.52,3.39,.89,.66,ink)
   box(0,.94,.53,3.58,.16,.84,ink)
   box(0,.94,.54,3.53,.106,.84,oak)
   box(0,.974,.965,3.49,.019,.012,light)
   box(0,1.022,.53,3.47,.015,.76,'#e3a968')
   // Brass call bell with a small plunger.
   const bell=(y,r,h,color)=>add(new THREE.CylinderGeometry(r,r,h,20).translate(1.11,y,.66),color)
   bell(1.06,.18,.06,iron)
   add(new THREE.SphereGeometry(.147,16,7,0,Math.PI*2,0,Math.PI/2).translate(1.11,1.09,.66),gold)
   bell(1.25,.021,.06,ink);bell(1.285,.061,.023,gold)
  })
  const face=plane(3.36,.78,sign(3.36,.78,({rect,line,smile,label,dot})=>{
   rect(0,0,336,78,pine,0)
   for(let x=8;x<330;x+=12)line([[x,1],[x,77]],'#1c453c',1)
   for(const [j,c] of [red,gold,mint].entries()){
    const y=23+j*12
    rect(0,y,336,9,c,0)
   }
   rect(52,13,232,53,ink,2,11);rect(55,15,226,47,paper,1,9)
   smile(81,39,17);label('FOOT ROCKER',188,49,28,ink,168)
   for(const x of [62,274])for(const y of [23,55])dot(x,y,1.4,iron,0)
  },2),[cx,.45,back+.856])

  R.laceBlocked=(ray,hit)=>hatch.visible&&ray.intersectObjects([hatch,face],false)[0]?.distance<hit.distance

  // The same positions drive the dispenser artwork and the six individual taps.
  const packs=laces.styles.slice(0,6).map((style,i)=>({
   ...style,x:52+76*(i%2),y:69+43*Math.floor(i/2)
  }))
  R.laceAt=uv=>packs.find(p=>Math.abs(180*uv.x-p.x)<37&&Math.abs(246*(1-uv.y)-p.y)<21)?.id
  R.rack=plane(1.8,2.46,sign(1.8,2.46,({g,rect,line,label,dot})=>{
   rect(2,2,176,242,red,4,11)
   rect(9,9,162,33,paper,3,6)
   label('STRINGS-O-MATIC',90,31,14,pine,144)
   for(const x of [16,164])for(const y of [17,34])dot(x,y,2.5,gold,1)
   rect(10,46,160,133,pine,3,4)
   for(const {id,x,y,price} of packs){
    rect(x-36,y-19,72,38,iron,1.2,3)
    rect(x-35,y-18,70,35,paper,1,3)
    g.drawImage(laces.swatch(id),x-32,y-17,55,33)
    rect(x+14,y+3,20,13,gold,1.5,2)
    label('$'+price,x+24,y+13,10,ink,18)
   }
   line([[21,140],[88,50]],'#fff7d92b',8)
   line([[114,174],[164,107]],'#fff7d92b',4)
   rect(10,186,160,48,paper,2.7,5)
   label('SHOELACES',68,199,10,pine,94)
   rect(18,204,103,23,ink,2,6);rect(22,207,95,7,pine,0,3)
   rect(134,192,22,5,ink,1.3,2)
   dot(145,214,13,gold,3)
  },3),[1.84,1.25,-2.62])
  const machine=roomPart(group,'Strings-O-Matic',1.84,0,-2.62,(box,disk)=>{
   box(0,1.25,-.37,1.76,2.42,.72,ink)
   box(0,1.25,-.37,1.77,2.33,.64,red)
   box(0,.04,-.35,1.68,.08,.7,ink)
   disk(.55,.34,.01,.118,.14,ink)
   disk(.55,.34,.03,.098,.14,gold)
   box(.55,.34,.11,.046,.16,.03,ink,.51)
  })
  const bench=roomPart(group,'Fitting bench',2.9,0,.05,(box)=>{
   for(const z of [-1.12,1.12])for(const x of [-.21,.21])box(x,.18,z,.07,.36,.095,ink)
   box(0,.35,0,.68,.12,2.66,ink)
   box(0,.436,0,.66,.1,2.63,red)
   box(0,.49,0,.68,.014,2.64,ink)
   box(0,.506,0,.64,.018,2.59,red)
  })
  // Keep the front clear for the door. The full-width strip prevents
  // getting wedged between the fixtures or seeing behind the counter.
  R.blocks.push([-w,-d,w,-2.26],[2.25,-1.6,w,1.7])
  R.cutaway=()=>{
   const x=cam.position.x-group.position.x,z=cam.position.z-group.position.z
   machine.visible=R.rack.visible=z>-2.46
   stock.visible=hatch.visible=face.visible=z>back+1
   bench.visible=x<2.49
   for(const {s,shelves,shoes} of racks)shelves.visible=shoes.visible=s*x<w/2-.24
   for(const pane of windows)pane.visible=z<d/2-.16
  }
 },
 soda(R,{plane,tex}){
  const {w,d,h,group}=R,ink='#302924',cream='#fff3d7',wood='#bd7845',gold='#ffce37'
  const pop=['#cd5843','#80ba98','#efb54b','#a4c7db','#e991a7','#38685e']
  const text=(o,s,x,y,n,color=ink)=>{
   const g=o.g;g.font='900 '+n+'px Nunito, sans-serif';g.textAlign='center';g.fillStyle=color;g.fillText(s,o.X(x),o.Y(y))
  }
  plane(w,d,tex(w,d,o=>roomWood(o,'#af7756',false)),[0,0,0],0,-Math.PI/2)
  plane(w,d,tex(w,d,o=>o.box(0,0,w,d,cream)),[0,h,0],0,Math.PI/2)
  // Keep the dense stock on inward-facing walls so the chase camera can see through.
  const shelves=(width,wall)=>tex(width,h,o=>{
   const {box,disc,ink:stroke,g,X,Y,rr}=o
   const line=(points,c,n)=>{
    g.strokeStyle=c;g.lineWidth=n;g.lineJoin=g.lineCap='round';g.beginPath()
    points.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke()
   }
   box(0,0,width,h,'#efe3ce')
   for(let j=0;j<8;j++)for(let x=-(j%2)*.32;x<width;x+=.64)
    line([[x,h-.19*j],[x,h-.19*(j+1)],[x+.64,h-.19*(j+1)]],'#cdbda9',1.4)
   const rack=(a,b,rows,style)=>{
    const steel=style==='wire',cold=style==='cold',edge=steel?'#a29882':cold?'#394642':wood
    const top=.12+rows*.57
    box(a,.01,b,top,cold?'#526562':steel?'#695749':'#483129',4)
    for(let row=0;row<rows;row++){
     const y=.12+row*.57,n=Math.floor((b-a-.12)/.24),step=(b-a-.12)/n
     let col,kind,tall
     for(let i=0;i<n;i++){
      if(i%3===0){
       col=pop[Math.floor(rr()*pop.length)]
       kind=Math.floor(rr()*4);tall=row>0&&rr()<(steel?.1:.38)
      }
      const x=a+.06+(i+.5)*step,r=tall?.09:.104,H=y+(tall?.315:.38)+rr()*.04
      const body=tall?(kind%2?'#233c31':'#61392b'):col
      if(tall){
       box(x-.046,H-.04,x+.046,H+.16,body,2)
       box(x-.058,H+.13,x+.058,H+.17,col,1.5)
      }
      box(x-r,y,x+r,H,body,2)
      if(!tall)box(x-r,H-.03,x+r,H+.012,'#d9d7c9',1.3)
      if(kind===0||tall)box(x-r,y+.05,x+r,y+.26,tall?col:cream,1.2)
      if(kind===1){
       disc(x,y+.17,.072,cream,1.2)
       for(const s of [-1,1])disc(x+s*.026,y+.19,.008,ink,1)
       stroke([[x-.04,y+.16],[x,y+.135],[x+.04,y+.16]],1.5)
      }else if(kind===2)line([[x+.023,y+.25],[x-.04,y+.16],[x+.04,y+.16],[x-.02,y+.081]],cream,3)
      else text(o,kind?'POP':'209',x,y+.13,9,kind?cream:ink)
      line([[x-r+.035,H-.033],[x-r+.035,H-.093]],'#ffffff85',2)
     }
     if(!cold&&(row===0||steel&&row<3)){
      const count=Math.round((b-a)/1.15),span=(b-a-.08)/count
      for(let i=0;i<count;i++){
       const x=a+.04+span*i
       box(x,y,x+span-.02,y+.22,i%2?'#c28e5b':'#e2ba87',2)
       box(x+.08,y+.08,x+.27,y+.15,ink,1)
       text(o,['FIZZ','POP','209'][(i+row)%3],x+span*.66,y+.066,12)
      }
     }
     box(a,y-.078,b,y,edge,2)
     if(steel)for(let x=a+.05;x<b-.14;x+=.14)stroke([[x,y-.068],[x+.07,y],[x+.14,y-.068]],1)
     if(!steel&&row%2){
      const x=a+.21+rr()*(b-a-.62)
      box(x,y-.14,x+.3,y+.01,gold,1.4);text(o,'$1',x+.15,y-.106,12)
     }
    }
    for(const x of [a,b-.06])box(x,.01,x+.06,top,edge,2)
    box(a,top-.09,b,top,edge,3)
    if(cold){
     const mid=(a+b)/2
     for(const x of [a,mid]){
      g.fillStyle='#b1e2e928';g.fillRect(X(x),Y(top-.1),X(mid-a),X(top-.22))
      line([[x+.16,1.76],[x+.62,2.46]],'#fffee978',6)
      line([[x+.38,1.85],[x+.66,2.28]],'#fffee978',3)
     }
     box(mid-.06,.08,mid+.06,top,ink,2)
     for(const s of [-1,1])box(mid+s*.13-.02,1.13,mid+s*.13+.02,1.76,cream,2)
     box(a,top,b,top+.43,cream,3);text(o,'ICE COLD',mid,top+.1,26,'#b94436')
     for(let i=0;i<5;i++){disc(mid,.42+i*.43,.104,pop[i],2);text(o,i%2?'★':'BK',mid,.38+i*.43,11,cream)}
    }
   }
   if(wall==='back'){
    rack(.05,2.13,4,'wire');rack(2.14,5.95,5,'wood')
    box(2.28,3.01,5.86,3.54,'#30473f',3)
    text(o,'209 SODA STATION',4.07,3.18,29,cream)
    for(const x of [2.39,5.75])disc(x,3.27,.032,gold,1)
    // Woven hamper and red festival drum on the low wire rack.
    box(.14,2.4,.81,3.26,'#bb7842',3)
    for(let j=0;j<9;j++)for(let i=0;i<5;i++){
     const x=.19+i*.128,y=2.46+j*.09
     line([[x,y],[x+.084,y+.016]],(i+j)%2?'#e0a85d':'#98542f',6)
    }
    disc(1.44,2.94,.57,'#b43029',3)
    for(const y of [2.42,3.43]){
     box(.94,y-.045,1.94,y+.05,'#d7a25b',2)
     for(let i=0;i<10;i++)disc(.99+i*.1,y,.015,ink,1)
    }
    const curl=[[1.1,2.83],[1.21,2.69],[1.5,2.68],[1.64,2.81],[1.55,2.94],[1.31,2.96],[1.24,3.1],[1.37,3.24],[1.61,3.2]]
    line(curl,'#6d3022',12);line(curl,'#ecb947',8)
    line([[1.46,3.19],[1.41,3.34],[1.53,3.26],[1.64,3.34],[1.61,3.22]],gold,3)
    disc(1.57,3.2,.079,gold,1.4);disc(1.6,3.22,.018,ink,1)
    line([[1.62,3.17],[1.79,3.14],[1.87,3.24]],gold,3)
   }else if(wall==='left'){
    rack(.04,3.91,5,'wire');rack(3.94,width-.04,5,'wood')
   }else{
    rack(.04,2.76,5,'wood');rack(2.78,width-.04,5,'cold')
   }
  })
  plane(w,h,shelves(w,'back'),[0,h/2,-d/2])
  for(const s of [-1,1])plane(d,h,shelves(d,s<0?'left':'right'),[s*w/2,h/2,0],-s*Math.PI/2)
  R.doorMesh=plane(w,h,tex(w,h,o=>{
   o.box(0,0,w,h,'#49443f')
   for(const x of [.1,2.22,3.89])o.box(x,.37,x+(x===2.22?1.56:2),2.92,'#aecdc6',6)
   o.box(2.22,.02,3.78,2.91,'#a8c3c2',6)
   o.box(2.44,1.66,3.56,2.17,cream,4);text(o,'EXIT',3,1.78,38,'#bf463a')
   o.box(2.35,.86,2.43,1.32,gold,3)
   for(let i=0;i<18;i++)o.disc(.16+i*.334,3.18+.11*Math.cos(i*.7),.07,pop[i%6],2)
  }),[0,h/2,d/2],Math.PI)
  // Low vinyl entry mat and a pair of enamel shades frame the central aisle.
  plane(2.25,1.14,tex(2.25,1.14,o=>{
   o.box(.02,.02,2.23,1.12,'#303b36',3)
   o.g.strokeStyle='#e8bf76';o.g.lineWidth=2
   o.g.strokeRect(10,10,o.W-20,o.H-20)
   text(o,'209',1.125,.4,58,cream)
   for(const sign of [-1,1])for(let j=0;j<3;j++){
    const x=1.125+sign*(.68+.12*(j%2)),y=.34+j*.24
    o.disc(x,y,.053+j*.012,j===1?gold:'#e28157',2)
   }
  }),[0,.007,2.45],0,-Math.PI/2)
  roomPart(group,'Enamel pendant lamps',0,0,0,(box,disk,add)=>{
   for(const x of [-1.93,1.93]){
    box(x,3.37,.39,.023,.58,.023,ink)
    box(x,3.11,.39,.15,.16,.15,ink)
    add(new THREE.CylinderGeometry(.105,.33,.215,16).translate(x,2.96,.39),'#476c60')
    add(new THREE.CylinderGeometry(.34,.34,.04,16).translate(x,2.85,.39),ink)
    add(new THREE.CylinderGeometry(.31,.31,.02,16).translate(x,2.83,.39),'#f9d486')
    add(new THREE.SphereGeometry(.105,12,8).translate(x,2.82,.39),cream)
   }
  })
  // Project the display lips into the room. Hide them with their wall when
  // the camera looks in from behind the stock.
  const shelving=roomPart(group,'Station display racks',0,0,-d/2,(box,disk,add)=>{
   for(const [x,width,rows,c] of [[-1.91,2.08,4,'#999687'],[1.045,3.81,5,wood]]){
    for(let i=0;i<=rows;i++){
     const y=.08+i*.57
     box(x,y,.095,width,.078,.19,ink)
     box(x,y,.105,width-.02,.044,.19,c)
    }
    for(const side of [-1,1])box(x+side*(width/2-.037),rows*.285+.05,.107,.055,rows*.57+.09,.17,c)
   }
   for(let i=0;i<7;i++){
    const x=1.04+.263*i,y=1.26
    const bottle=(top,bottom,h,dy,c)=>add(new THREE.CylinderGeometry(top,bottom,h,10).translate(x,y+dy,.13),c)
    bottle(.095,.095,.31,.155,'#283b33');bottle(.043,.095,.074,.347,'#283b33')
    bottle(.043,.043,.09,.429,'#283b33');bottle(.051,.051,.026,.482,gold)
    bottle(.097,.097,.18,.16,pop[Math.floor(i/2)])
    disk(x,y+.16,.225,.043,.009,cream)
   }
  })
  // Stacked toy uprights. Leave a through aisle on either side.
  const px=-.49,pz=-2.26
  roomPart(group,'Toy pianos',px,0,pz,(box,disk)=>{
   for(let i=0;i<2;i++){
    const y=i*.79,c=i?gold:cream
    box(0,y+.4,0,2.23,.78,.55,ink)
    box(0,y+.4,.025,2.17,.72,.55,c)
    box(0,y+.77,0,2.31,.07,.68,i?'#b83e37':cream)
    box(0,y+.34,.42,2.24,.12,.36,ink)
    box(0,y+.34,.44,2.21,.082,.38,c)
    for(const sign of [-1,1]){
     const trim=i?(sign<0?'#3e3840':'#487757'):cream
     box(sign*1.074,y+.53,.393,.09,.45,.22,ink)
     box(sign*1.074,y+.53,.404,.055,.42,.226,trim)
     box(sign*1.074,y+.24,.47,.076,.38,.25,trim)
    }
    for(let j=0;j<15;j++){
     const x=(j-7)*.138
     box(x,y+.42,.44,.129,.067,.32,cream)
     if(i)box(x,y+.57,.315,.129,.18,.04,pop[j%6])
     if(j<14&&![2,6].includes(j%7))box(x+.068,y+.48,.395,.073,.065,.19,ink)
    }
   }
  })
  for(let i=0;i<2;i++){
   plane(2.05,.23,tex(2.05,.23,o=>{
    const g=o.g
    if(i){
     for(let j=0;j<15;j++){
      g.fillStyle=pop[j%6];g.fillRect(j*o.W/15,0,o.W/15,o.H)
      text(o,'CDEFGAB'[j%7],(j+.5)*2.05/15,.055,12,ink)
     }
    }else{
     o.box(.01,.01,2.04,.22,cream,1.5)
     text(o,'★  LITTLE  KEYS  ★',1.025,.061,15)
    }
   }),[px,.59+i*.79,pz+.342])
  }
  const toys=[]
  for(let i=0;i<4;i++){
   const green=['#619963','#82a658','#50956c'][i%3],height=[.74,.88,.67,.83][i]
   const x=px+(i-1.5)*.53
   roomPart(group,'Planter '+i,x,1.6,pz,(box,disk,add)=>{
    add(new THREE.CylinderGeometry(.159,.116,.21,12).translate(0,.105,0),wood)
    add(new THREE.CylinderGeometry(.17,.17,.07,12).translate(0,.21,0),'#754733')
    disk(0,.11,.14,.042,.015,cream)
   })
   const toy=roomPart(group,'Cactus toy '+(i+1),x,1.6,pz,(box,disk,add)=>{
    const ball=(x,y,z,r,c)=>add(new THREE.SphereGeometry(r,10,7).translate(x,y,z),c)
    const stalk=(x,y,a,b,r,c)=>{
     const len=Math.hypot(a-x,b-y)
     add(new THREE.CylinderGeometry(r,r,len,9).rotateZ(Math.atan2(x-a,b-y)).translate((x+a)/2,(y+b)/2,0),c)
     ball(a,b,0,r,c)
    }
    for(const j of [-1,1])disk(j*.048,height-.043,.073,.015,.01,'#f4a488')
    const lean=[-.068,.05,-.04,.073][i]
    stalk(0,.23,-lean,.45,.072,green);stalk(-lean,.45,lean,height,.083,green)
    for(const s of [-1,1]){
     const y=.39+((i+s+3)%3)*.05
     stalk(0,y,s*.15,y+.045,.05,green);stalk(s*.15,y+.045,s*.15,y+.14,.05,green)
     disk(lean+s*.044,height,.075,.043,.04,cream);disk(lean+s*.044,height,.1,.021,.018,ink)
    }
    disk(lean,height-.066,.083,.033,.012,ink);disk(lean,height-.05,.093,.03,.012,green)
    if(i%2)for(let j=0;j<5;j++)ball(lean+.05+.044*Math.cos(j*1.257),height+.08+.04*Math.sin(j*1.257),0,.039,i===1?gold:'#ef8ca1')
   })
   toy.geometry.translate(0,-.23,0);toy.position.y+=.23;toys.push(toy)
  }
  let clock=0,sway=0
  const still=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  R.toys=(dt,x,z)=>{
   shelving.visible=cam.position.z>INTERIOR.O.z-d/2+.27
   if(still)return
   clock+=dt
   const near=Math.max(0,1-Math.hypot(x-px,z-pz-.85)/2.7)
   sway+=(near-sway)*(1-Math.exp(-5*dt))
   for(const [i,toy] of toys.entries()){
    toy.rotation.z=.21*sway*Math.sin(clock*4.3-i*.9)
    toy.rotation.y=.19*sway*Math.cos(clock*4.3-i*.9)
   }
  }
  R.blocks.push([px-1.4,pz-.63,px+1.4,pz+.88],[1.45,-1.86,3,.68],[-3,-.95,-1.67,1.2])
  roomPart(group,'Soda counter',2.35,0,-.58,(box,disk)=>{
   box(0,.48,0,1.16,.96,1.86,wood);box(0,.96,0,1.3,.11,2,ink)
   box(0,.97,0,1.32,.065,2.02,cream)
   for(let j=0;j<4;j++)box(0,.19+j*.2,.94,1.15,.02,.02,ink)
  })
  roomPart(group,'Counter samples',2.38,1.018,-.05,(box,disk,add)=>{
   for(let i=0;i<3;i++){
    const x=(i-1)*.28,z=i===1?-.14:0
    for(const [r,y,h,c] of [[.11,.18,.34,pop[i]],[.1,.35,.024,cream],[.105,.018,.025,ink]])
     add(new THREE.CylinderGeometry(r,r,h,12).translate(x,y,z),c)
    disk(x,.18,z+.098,.072,.022,cream)
    box(x,.18,z+.114,.03,.098,.012,ink,-.45)
   }
  })
  roomPart(group,'Cash register',2.13,1.023,-.565,(box,disk)=>{
   box(0,.062,0,.63,.124,.43,ink)
   box(0,.135,0,.6,.08,.41,'#97968b')
   box(.115,.256,0,.32,.216,.395,'#475046')
   box(.115,.267,.203,.24,.098,.015,'#b2d8b7')
   for(let i=0;i<3;i++)for(let j=0;j<4;j++)box(-.23+i*.069,.192,(j-1.5)*.082,.052,.046,.06,i===2?gold:cream)
   box(.147,.39,0,.055,.095,.25,cream)
  })
  plane(1.75,.72,tex(1.75,.72,o=>{
   o.box(.01,.01,1.74,.71,'#324943',3)
   text(o,'COLD  SODA',.875,.4,24,cream)
   text(o,'★   $1   ★',.875,.097,26,gold)
  }),[1.761,.5,-.58],-Math.PI/2)
  const radio=royalRadio(group);radio.position.set(2.36,1.3,-1.13);radio.scale.setScalar(1.5);radio.rotation.y=-.55
  plane(1.15,.46,tex(1.15,.46,o=>{o.box(0,0,1.15,.46,gold);text(o,'SODA $1',.575,.13,25)}),[2.35,.58,.39])
  roomPart(group,'Cardboard flats',-2.37,0,.1,(box,disk,add)=>{
   for(let j=0;j<3;j++){
    const y=j*.34
    box(0,y+.095,0,1,.19,1.47,ink)
    box(0,y+.095,0,1.015,.153,1.484,j===1?'#446459':'#d8ab76')
    box(0,y+.014,0,1.024,.028,1.49,'#805539')
    box(0,y+.11,.746,.34,.07,.025,ink)
    for(let i=0;i<24;i++){
     const x=(i%4-1.5)*.226,z=(Math.floor(i/4)-2.5)*.224
     add(new THREE.CylinderGeometry(.103,.103,.32,8).translate(x,y+.17,z),pop[(j+i%4)%6])
     add(new THREE.CylinderGeometry(.108,.108,.027,10).translate(x,y+.326,z),ink)
     add(new THREE.CylinderGeometry(.095,.095,.013,10).translate(x,y+.339,z),cream)
     if(i>=20)disk(x,y+.246,z+.097,.044,.014,cream)
    }
   }
  })
  for(let j=0;j<3;j++)plane(1.38,.145,tex(1.38,.145,o=>{
   text(o,['BERRY  •  24 PK','LIME  •  24 PK','COLA  •  24 PK'][j],.69,.027,12,j===1?cream:ink)
  }),[-1.854,.094+j*.34,.1],Math.PI/2)
  const ball=roomPart(group,'Shop basketball',-2.32,1.29,.38,(box,disk,add)=>{
   for(const [i,c] of ['#b84e42',cream,'#426a92',cream].entries()){
    add(new THREE.SphereGeometry(.255,9,16,i*Math.PI/2,Math.PI/2),c)
   }
   for(const a of [0,Math.PI/2])add(new THREE.TorusGeometry(.255,.008,5,40).rotateY(a),ink)
   for(const s of [-1,1])add(new THREE.TorusGeometry(.221,.007,5,36).rotateX(Math.PI/2).translate(0,s*.1275,0),ink)
  })
  ball.rotation.set(.42,-.68,-.48)
 },
 cabinWall,view:treehouseView,
 floor:treehouseFloor,ceiling:cabinCeiling,
 decorations:treehouseRewards,
 wood:roomWood,
 home(R,api){
  const wall=-R.d/2
  cabinStructure(R)
  R.depthView=cabinDepthView(R)
  const frames=cabinFrames(R),sunlight=cabinSunlight(R,api)
  if(!api.previewStand)treehousePosters(R,api)
  R.sill=roomPart(R.group,'Round window',0,2,wall+.035,(box,disk,add)=>{
   add(new THREE.TorusGeometry(.627,.079,8,64),'#49362a')
   add(new THREE.TorusGeometry(.627,.058,8,64).translate(0,0,.04),'#fff0cd')
   box(0,0,.01,1.2,.055,.055,'#fff0cd')
   box(0,0,.01,.055,1.2,.055,'#fff0cd')
   box(0,-.64,.105,1.53,.085,.34,'#614231')
   box(0,-.627,.114,1.49,.058,.342,'#ce935e')
   box(-.13,-.61,.288,.74,.013,.012,'#f1c488',.008)
   for(const side of [-1,1]){
    box(.52*side,-.75,.042,.087,.18,.115,'#885838')
    disk(.52*side,-.73,.104,.018,.016,'#533926')
   }
  })
  R.bed=[-1.87,wall+.97]
  // The shallow detached lid sits beneath the open carton.
  R.box=roomPart(R.group,'Shoebox bed',R.bed[0],0,R.bed[1],(box,disk,add)=>{
   box(-.035,.062,.025,1.99,.124,1.01,'#414044')
   box(-.035,.12,.025,2,.016,1.02,'#242226')
   box(0,.152,0,1.88,.05,.91,'#343139')
   box(0,.365,-.435,1.88,.475,.04,'#39383b')
   for(const side of [-1,1]){
    box(.918*side,.365,0,.044,.475,.91,'#35353a')
    box(.918*side,.603,0,.044,.01,.91,'#a7977e')
   }
   for(const side of [-1,1])box(side*.525,.608,.453,.814,.019,.016,'#201e22')
   box(0,.125,.538,1.99,.019,.014,'#211f23')
   for(const side of [-1,1]){
    box(.933*side,.363,.459,.019,.468,.012,'#222125')
    box(.902*side,.363,.459,.022,.456,.013,'#666267')
    box(.918*side,.584,.463,.064,.022,.014,'#997d60',.41*side)
   }
   box(-.035,.018,.534,1.99,.031,.017,'#211f23')
   box(-.34,.087,.535,.31,.012,.014,'#b3a895',-.017)
   const face=new THREE.Shape()
   face.moveTo(-.94,.129);face.lineTo(.94,.129);face.lineTo(.94,.604)
   face.lineTo(.122,.604);face.absarc(0,.604,.122,0,-Math.PI,true)
   face.lineTo(-.94,.604);face.closePath()
   add(new THREE.ExtrudeGeometry(face,{depth:.04,bevelEnabled:false}).translate(0,0,.415),'#2e2e33')
   for(const side of [-1,1])box(.531*side,.604,.435,.818,.009,.04,'#b7a58b')
   // Folded tissue and a rolled sock stay below the cardboard rim.
   for(let i=0;i<7;i++){
    const t=i%2?-.16:.16
    box(-.738+i*.246,.299,-.01,.255,.02,.772,i%2?'#e7d2ad':'#fff0d3',t)
   }
   for(let i=0;i<9;i++){
    const roll=new THREE.CylinderGeometry(.098,.098,.072,18)
    add(roll.rotateX(Math.PI/2).translate(.60,.43,-.29+i*.072),i%2?'#f4dfb8':'#b75e48')
   }
  })
  // A small stuffed pillow projects above the rim, leaving the tag side clear.
  const pillow=roomPart(R.box,'Pillow',-.57,.59,-.01,(box,disk,add)=>{
   add(new THREE.SphereGeometry(1,20,12).scale(.147,.295,.358),'#fff3ce')
  })
  pillow.rotation.z=.40
  const k=shoeboxScale
  R.box.scale.setScalar(k)
  // Print in carton-local space so the branding follows the bed cutaway.
  // Reserve the right end of the long face for the story's dangling price tag.
  const brand=api.tex(4.8,1,({g,W,H})=>{
   g.scale(W/480,H/100)
   g.fillStyle='#ffcf43'
   g.beginPath();g.arc(49,50,45,0,Math.PI*2);g.fill()
   g.fillStyle=g.strokeStyle='#262326'
   for(const x of [35,63]){
    g.beginPath();g.ellipse(x,39,5.6,8,0,0,Math.PI*2);g.fill()
   }
   g.lineWidth=6;g.lineCap='round'
   g.beginPath();g.arc(49,47,26,.44,Math.PI-.44);g.stroke()
   g.fillStyle='#fff6e1';g.font='900 88px Nunito, Arial Rounded MT Bold, sans-serif'
   g.textBaseline='middle';g.fillText('ProVerse',111,54,364)
  })
  R.box.add(api.plane(1.2,.25,brand,[-.247,.328,.459],0))
  // The end label uses the same size as the Foot Rocker receipt.
  const stamp=api.tex(2.64,1.12,({g,W,H})=>{
   g.scale(W/264,H/112)
   g.fillStyle='#fff1cf';g.fillRect(0,0,264,112)
   g.fillStyle='#302e31';g.font='bold 68px sans-serif';g.fillText('4',14,80)
   g.font='bold 35px sans-serif';g.fillText('ProVerse',80,44,172)
   for(let i=0;i<41;i++)g.fillRect(82+i*4.1,60,i%3?1.5:3,37)
   g.fillRect(66,13,3,86)
  })
  for(const side of [-1,1])R.box.add(api.plane(.66,.28,stamp,[side*.944,.355,0],side*Math.PI/2))
  R.sleepAnchor=new THREE.Object3D()
  R.sleepAnchor.position.set(-.13,.72,0);R.box.add(R.sleepAnchor)
  const [x,z]=R.bed
  R.boxHalf=[.94*k,.455*k]
  const [w,d]=R.boxHalf
  R.blocks.push([x-w-.18,z-d-.165,x+w+.18,z+d+.185])
  // The third-person eye can orbit behind the bed. Test the sightline to
  // the shoes, including its length so objects beyond the player stay visible.
  const bounds=(x0,z0,x1,z1,h)=>new THREE.Box3(new THREE.Vector3(x0,0,z0),new THREE.Vector3(x1,h,z1))
  const bed=bounds(x-w-.09,z-d-.09,x+w+.09,z+d+.09,.604*k)
  const tin=bounds(-.63,wall+.34,-.21,wall+.79,.93)
  const fridge=bounds(1.21,wall+.04,1.99,wall+.71,1.04)
  // Leave the bed, round window, tin plant, refrigerator and door clear.
  if(api.previewStand){
   sunlight()
   // Playtest mounts this on the moving hinge. The preview keeps the
   // door shut, so the hardware shares its fixed sash instead.
   frames[cabinViews.findIndex(view=>view.door)].frame.add(R.doorFittings)
  }
  let stands=[],stacks=[]
  // Use the street's screen-aligned dots across the whole display, including
  // anything resting on top. Swap materials only when the sightline changes.
  const furnitureScreens=new WeakMap()
  function screenStack(stack,blocked){
   if(stack.blocked===blocked)return
   stack.blocked=blocked
   for(const mesh of stack.members)mesh.traverse(part=>{
    if(!part.isMesh)return
    let pair=furnitureScreens.get(part)
    if(!pair){
     const normal=part.material,screen=seeWhole(normal)
     normal.addEventListener('dispose',()=>screen.dispose())
     pair={normal,screen}
     furnitureScreens.set(part,pair)
    }
    part.material=blocked?pair.screen:pair.normal
   })
  }
  if(api.previewStand){
   api.previewStand.position.set(2.74,0,wall+.59)
   api.previewStand.rotation.y=-.14
   R.group.add(api.previewStand)
  }else{
   // Reserve the two earned fixtures even before they appear. Keep placement
   // constraints separate from walk collisions, which change with story state.
   R.decorBounds=[...R.blocks,[-.75,wall+.25,-.1,wall+.89],[1.12,wall,2.08,wall+.81],
    [-.77,wall,.77,wall+.32]]
   R.furnitureGroup=new THREE.Group()
   R.group.add(R.furnitureGroup)
   R.getFurniture=()=>stands.map(s=>({...s.entry}))
   R.setFurniture=layout=>{
    const legacy=layout==null&&globalThis.homeDisplay
    let rows
    try{rows=ScribbleCollection.layout(legacy?[{...legacy,x:2.74,z:wall+.59,a:0}]:(layout??[]))}
    catch{return false}
    const next=rows.map(entry=>({entry}))
    const spare=stands.slice()
    for(const s of next){
     const e=s.entry
     const i=spare.findIndex(({entry:t})=>t.furniture===e.furniture&&t.toy===e.toy)
     s.mesh=i>=0?spare.splice(i,1)[0].mesh:legacy?ScribbleCollection.stand(THREE,globalThis.homeDisplay):ScribbleCollection.stand(THREE,e)
    }
    // A saved edit can split a previously screened stack or reuse its base.
    for(const stack of stacks)screenStack(stack,false)
    const old=new Set(stacks.map(s=>s.block))
    R.blocks=R.blocks.filter(b=>!old.has(b))
    R.furnitureGroup.clear()
    for(const s of spare)s.mesh.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
    stands=next
    stacks=[]
    const above=new Map(stands.filter(s=>s.entry.on).map(s=>[s.entry.on,s]))
    for(const s of stands){
     const {mesh,entry:e}=s
     mesh.visible=true
     mesh.position.set(e.x,ScribbleCollection.stackY(rows,e),e.z)
     mesh.rotation.y=e.a*Math.PI/2
    }
    // Measure the whole column for cutaways and only its foot for walking.
    // Keep both in room space by measuring before parenting.
    for(const base of stands){
     if(base.entry.on)continue
     const box=new THREE.Box3(),members=[]
     for(let s=base;s;s=above.get(s.entry.furniture)){
      box.expandByObject(s.mesh)
      members.push(s.mesh)
     }
     const {min,max}=base.mesh.geometry.boundingBox.clone().applyMatrix4(base.mesh.matrix)
     const block=[min.x-.12,min.z-.12,max.x+.12,max.z+.12]
     stacks.push({box,members,block,blocked:false})
     R.blocks.push(block)
    }
    for(const {mesh} of stands){
     R.furnitureGroup.add(mesh)
    }
    R.furnitureGroup.updateWorldMatrix(true,true)
    R.repairs?.layout()
    return true
   }
   if(!R.setFurniture(window.treehouseFurniture))R.setFurniture(null)
  }
  const sight=new THREE.Ray(),cross=new THREE.Vector3()
  R.cutaway=()=>{
   sunlight()
   const eye=sight.origin.copy(cam.position).sub(INTERIOR.O)
   sight.direction.set(P.x,P.y+.095,P.z).sub(cam.position)
   const length=sight.direction.lengthSq()
   sight.direction.normalize()
   const blocks=b=>!R.decorating&&(b.containsPoint(eye)||(sight.intersectBox(b,cross)&&cross.distanceToSquared(eye)<length))
   const {x,z}=R.decorEye||eye
   R.box.visible=!blocks(bed)
   if(R.tag)R.tag.visible=R.box.visible&&globalThis.STORY?.step!=='locked'
   // Projecting sills cross the lens before it reaches the wall plane.
   const trim=R.decorEye ? .36 : 0
   for(const {frame,side} of frames)frame.visible=side?side*x>-R.w/2+trim:z<R.d/2-trim
   R.sill.visible=z>wall+trim
   if(R.shell){
    R.shell.back.visible=R.depthView.visible=R.sill.visible
    R.shell.front.visible=z<R.d/2-trim
    R.shell.left.visible=x>-R.w/2+trim
    R.shell.right.visible=x<R.w/2-trim
    R.shell.ceiling.visible=(R.decorEye||eye).y<R.h
   }
   if(R.guide)R.guide.visible=R.sill.visible
   if(R.lights)R.lights.visible=R.earned>=5&&z>wall+.38
   if(R.sprout)R.sprout.visible=R.earned>=3&&z>wall&&!blocks(tin)
   if(R.repairs){
    const a=R.repairs
    a.group.visible=!R.decorating
    for(const b of a.boards)b.userData.seat.visible=R.decorating||!b.visible
    for(const s of a.shutters)s.visible=R.sill.visible

   }
   for(const stack of stacks)screenStack(stack,!!blocks(stack.box))
   if(R.fridge)R.fridge.visible=R.blocks.includes(R.fridgeBlock)&&z>wall&&!blocks(fridge)
  }
 },
 fridge(R){
  const wall=-R.d/2
  if(!R.fridge){
   R.fridge=roomPart(R.group,'Mini fridge',1.6,0,wall+.35,(box,disk)=>{
    box(0,.5,0,.69,1,.54,'#9eafa2')
    for(const [y,h] of [[.35,.61],[.83,.30]])box(0,y,.29,.68,h,.075,'#e6e7d7')
    for(const y of [.51,.8])box(.24,y,.35,.038,.155,.05,'#52645f')
    disk(-.13,.46,.34,.052,.027,'#bb644b');disk(-.03,.39,.34,.04,.027,'#dda643')
   })
   R.fridgeBlock=[1.12,wall,2.08,wall+.81]
  }
  R.fridge.visible=true
  if(!R.blocks.includes(R.fridgeBlock))R.blocks.push(R.fridgeBlock)
 },
 royalCar(R,{plane,tex}){
  const {w,h,d}=R
  const ink='#273739',metal='#b8c5bb',sun='#f9c64c'
  const floor=tex(w,d,({g,W,H,rr})=>{
   g.fillStyle='#546568';g.fillRect(0,0,W,H)
   for(let i=0;i<2000;i++){g.fillStyle=rr()<.5?'#f8e3ba55':'#17252966';g.fillRect(rr()*W,rr()*H,2,2)}
   // Carry the platform runner from the gold doors to the footrest.
   const x=W/2-73
   g.fillStyle='#67282e';g.fillRect(x,0,146,H)
   g.fillStyle='#b73737';g.fillRect(x+4,0,138,H)
   g.fillStyle=sun
   for(const offset of [10,132])g.fillRect(x+offset,0,4,H)
   g.fillRect(x-4,H-6,154,6)
  })
  plane(w,d,floor,[0,0,0],0,-Math.PI/2)
  const ceiling=tex(w,d,({g,W,H})=>{
   g.fillStyle='#e7dbbe';g.fillRect(0,0,W,H)
   for(const y of [H*.25,H*.75]){
    g.fillStyle=ink;g.fillRect(0,y-3,W,22)
    g.fillStyle='#fff9e3';g.fillRect(0,y,W,15)
   }
  })
  plane(w,d,ceiling,[0,h,0],0,Math.PI/2)
  const wall=tex(w*2,h*2,({g,W,H})=>{
   g.scale(2,2);g.translate(W/4,0)
   const path=(d,c,line=ink,width=3)=>{
    const p=new Path2D(d)
    if(c){g.fillStyle=c;g.fill(p)}
    if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke(p)}
   }
   const plate=(x,y,w,h,r,c)=>{
    g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=c;g.fill()
    g.strokeStyle=ink;g.lineWidth=3;g.stroke()
   }
   g.lineCap='round';g.lineJoin='round'
   g.fillStyle=metal;g.fillRect(-W/4,0,W/2,H/2)
   for(let i=-2;i<=2;i++){
    g.save();g.translate(i*224,0)
    plate(-103,56,206,166,15,'#88948c')
    plate(-97,62,194,154,12,'#40444d')
    if(i){
     for(let j=0;j<16;j++){
      const high=18+(j*17+i*i*13)%39
      g.fillStyle='#262b35';g.fillRect(-95+12*j,201-high,12,high+8)
      if(j%3===1){g.fillStyle='#eabc6c';g.fillRect(-92+12*j,206-high,3,4)}
     }
     if(Math.abs(i)===1){
      g.save();g.scale(-i,1)
      path('M-96 170L97 141M-96 150Q-7 141 37 96Q61 117 96 120',null,'#212630',3)
      path('M30 192V97H46V192M30 102H46',null,'#212630',6)
      for(let x=-84;x<28;x+=10)path('M'+x+' '+(146-.003*(x+86)**2)+'V'+(170-.15*(x+96)),null,'#212630',1.5)
      g.restore()
     }
     path('M-48 64H-16L-84 210H-94V172Z','#fffae410',null)
    }else{
     // Hand-painted crown, with a few dry edges and runs.
     path('M-64 121L-82 81L-35 96L-3 68L34 94L77 78L59 120Q0 108 -64 121Z',null,'#e7af39',7)
     path('M-77 94L-77 113M68 103V122M-52 119V136M56 119V131',null,'#e7af39',2)
     path('M-73 78L-62 85M-16 79L-5 68M42 99L69 86',null,'#ffda6c',1.6)
    }
    for(const x of [-109,109])for(const y of [16,48,104,210]){g.fillStyle='#687975';g.fillRect(x,y,2,3)}
    plate(-100,7,200,41,6,i?'#f8e7c3':ink)
    if(i===0){
     g.fillStyle=sun;g.beginPath();g.arc(-78,27,14,0,7);g.fill()
     g.fillStyle=ink;g.font='900 18px Nunito,sans-serif';g.fillText('R',-85,34)
     g.fillStyle='#fff1cc';g.font='900 16px Nunito,sans-serif';g.fillText('ROYAL EXPRESS',-55,33,147)
    }else if(Math.abs(i)===2){
     g.fillStyle=ink;g.font='900 16px Nunito,sans-serif';g.textAlign='center'
     g.fillText(i<0?'CARROLL ST':'BROOKLYN',0,33)
     for(const x of [-77,77])path('M'+x+' 34l-8 -13 6 3 2 -8 4 8 6 -4 -4 14Z',sun,ink,1.5)
    }else if(i<0){
     path('M-86 34H-62L-45 20H9L28 32H81',null,'#347569',4)
     for(const [x,y] of [[-76,34],[-41,20],[-16,20],[7,20],[37,32],[70,32]]){
      g.fillStyle='#fff3dc';g.beginPath();g.arc(x,y,4,0,7);g.fill();g.stroke()
     }
    }else{
     path('M-34 39L-30 23L14 12Q37 14 35 25L29 40Z',sun)
     path('M-30 24L35 25M-53 16L-44 21M-55 32L-45 30M46 27L59 22M46 35L55 38',null,ink,2)
     for(const [x,y] of [[-17,34],[1,30],[15,20],[18,36]]){g.beginPath();g.arc(x,y,3,0,7);g.fillStyle='#bb732d';g.fill()}
    }
    g.restore()
   }
  })
  plane(w,h,wall,[0,h/2,-d/2],0)
  // Brushed panels, rubber seals and brass details shared by both ends and exit.
  function lining(g,W,H){
   g.fillStyle=metal;g.fillRect(0,0,W,H)
   for(let x=W/2-53;x<W;x+=106)for(const u of [x,W-x]){
    g.fillStyle='#818f88';g.fillRect(u,0,2,H)
    for(let y=16;y<H;y+=46){g.beginPath();g.arc(u+6,y,1.5,0,7);g.fill()}
   }
   g.fillStyle='#526464';g.fillRect(0,H-23,W,23);g.fillRect(0,0,W,7)
   g.fillStyle='#f6edd5';g.fillRect(0,9,W,5)
  }
  function plate(g,x,y,w,h,r,c){
   g.fillStyle=c;g.strokeStyle=ink;g.lineWidth=3
   g.beginPath();g.roundRect(x-w/2,y,w,h,r);g.fill();g.stroke()
  }
  function glass(g,x,y,w,h){
   plate(g,x,y,w,h,10,'#647573')
   plate(g,x,y+5,w-10,h-10,7,'#334454')
   g.strokeStyle='#94b7b6';g.lineWidth=3
   g.beginPath();g.moveTo(x-12,y+41);g.lineTo(x+6,y+19);g.moveTo(x-5,y+44);g.lineTo(x+5,y+31);g.stroke()
  }
  const end=tex(d,h,({g,W,H})=>{
   lining(g,W,H);g.translate(W/2,0)
   plate(g,0,41,126,H-38,12,'#586563')
   plate(g,0,48,111,H-52,8,'#94a69f')
   glass(g,0,65,90,112)
   plate(g,38,192,17,44,6,sun)
   plate(g,25,202,33,9,4,'#eee1b1')
   for(let y=245;y<286;y+=7){g.fillStyle=ink;g.fillRect(-36,y,72,3)}
   for(const sign of [-1,1]){
    glass(g,sign*148,69,128,113)
    plate(g,sign*147,194,109,44,4,'#f2e4bd')
    g.textAlign='center';g.fillStyle=ink;g.font='900 17px Nunito,sans-serif'
    g.fillText(sign<0?'R • 718':'CREW',sign*147,222)
    plate(g,sign*74,83,7,182,3,'#f9dfa4')
   }
   plate(g,0,12,92,24,6,ink)
   g.fillStyle=sun;g.fillText('R.A.T.',0,30)
  })
  for(const s of [-1,1]){
   plane(d,h,end,[s*w/2,h/2,0],-s*Math.PI/2)
   R.blocks.push([s*2.75-1.86,-d/2,s*2.75+1.86,-d/2+.94])
  }
  roomPart(R.group,'Bench seats and grab rails',0,0,0,box=>{
   for(const sign of [-1,1]){
    const x=sign*2.75
    box(x,.22,-d/2+.35,3.5,.4,.62,ink)
    for(let i=-2;i<=2;i++){
     const color=i%2?'#cd6745':'#e99a4a'
     box(x+i*.69,.47,-d/2+.42,.66,.14,.76,color)
     box(x+i*.69,.76,-d/2+.09,.66,.58,.14,color)
    }
    for(const pos of [1.02,4.48])box(sign*pos,h/2,-d/2+.77,.047,h,.047,'#f7efd7')
   }
   box(0,h-.23,-d/2+.77,w,.055,.055,'#f7efd7')
  })
  R.footrest=.18
  R.blocks.push([-.93,-d/2,.93,-.76])
  const wine='#962f39',brass='#e9ad40'
  roomPart(R.group,'Royal Express · bench throne',0,0,0,(box,disk,add)=>{
   box(0,.08,-1.35,1.57,.16,1.02,ink)
   box(0,.16,-1.35,1.53,.04,.98,brass)
   box(0,.23,-1.69,1.62,.16,.76,ink)
   box(0,.32,-1.69,1.58,.11,.74,wine)
   box(0,.82,-1.97,1.57,1.02,.17,ink)
   box(0,.84,-1.93,1.48,.94,.16,wine)
   for(let row=0;row<3;row++)for(let j=-2;j<=2;j++){
    const x=j*.265+(row%2?.063:0),y=.59+row*.26
    disk(x,y,-1.84,.037,.024,'#641d2a')
    disk(x,y+.006,-1.82,.016,.018,brass)
   }
   for(const side of [-1,1]){
    box(side*.78,.79,-1.91,.067,1.12,.09,brass)
    box(side*.78,.43,-1.24,.066,.56,.078,brass)
    box(side*.78,.72,-1.55,.083,.068,.69,brass)
    box(side*.78,.77,-1.56,.135,.075,.63,wine)
    disk(side*.78,.75,-1.2,.072,.08,brass)
   }
   box(0,1.35,-1.90,1.62,.07,.095,brass)
   for(const side of [-1,1])disk(.77*side,1.35,-1.89,.061,.11,brass)
  })
  const pages=[-1,1].map((s,i)=>{
   const ch=33+i*3,m=charSprite(ch),radio=royalRadio(R.group)
   m.userData.royalCrew=i+1
   R.group.add(m)
   m.position.set(s*1.32,0,-.58)
   radio.scale.setScalar(.72)
   R.blocks.push([s*1.32-.30,-1.17,s*1.32+.30,-.28])
   return {s,ch,m,radio}
  })
  // Open on the performer, then widen to reveal both sides of the car.
  let lowered=0,age=0,cut=false
  R.beginShow=()=>{age=lowered=0;cut=false;R.royalShade=.95}
  R.royalPush=dt=>{
   if(Math.abs(P.x-INTERIOR.O.x)>.02||Math.abs(P.z-INTERIOR.O.z-.74)>.02||Math.abs(P.yaw)>.02)cut=true
   if(!INTERIOR.busy)age+=dt*(cut?5:1)
   const u=Math.min(1,age/1.95),hold=1-u*u*(3-2*u)
   R.royalShade=.49+.46*hold
   return hold*Math.min(.91,cam.aspect*.53)
  }
  let beatTime=0
  R.attendants=(dt,speaking)=>{
   beatTime=globalThis.gameSound?.expressTime?.()??beatTime+dt
   R.downbeat=Math.cos(royalPhase(beatTime)*Math.PI*2)
   lowered+=((speaking?1:0)-lowered)*(1-Math.exp(-dt*8))
   for(const a of pages){
    const {m,radio,s}=a
    rigUpdate(a,dt,false,-s*.45,1,false)
    m.scale.setScalar(1.24)
    const groove=(1-lowered)*R.downbeat
    m.scale.y*=1-.038*groove
    radio.position.set(s*1.514,.196-.036*lowered-.01*groove,-.521)
    radio.rotation.z=s*.08*(1-lowered)
   }
  }
  const side=tex(w,h,({g,W,H})=>{
   lining(g,W,H);g.translate(W/2,0)
   // The exit stays open. The tile band and name match the platform beyond.
   plate(g,0,41,208,H-34,9,ink)
   g.fillStyle='#dbcfae';g.fillRect(-91,53,182,H-53)
   g.fillStyle='#afa489'
   for(let y=54;y<221;y+=17){
    g.fillRect(-91,y,182,1)
    for(let x=-87+(y%2)*16;x<90;x+=32)g.fillRect(x,y,1,17)
   }
   g.fillStyle='#405a55';g.fillRect(-91,94,182,24);g.fillRect(-91,204,182,24)
   g.fillStyle='#968b7b';g.fillRect(-91,228,182,H-228)
   plate(g,0,126,129,34,3,ink)
   g.fillStyle='#fff5dd';g.font='bold 20px Nunito,sans-serif';g.textAlign='center';g.fillText('Carroll St',0,150)
   for(const s of [-1,1]){
    for(const x of [252,406]){
     glass(g,x*s,63,139,119)
     plate(g,x*s,23,119,25,4,'#f2d897')
     g.fillStyle=ink;g.font='bold 14px Nunito,sans-serif';g.fillText(x===252?'BROOKLYN':'ROYAL EXPRESS',x*s,41)
    }
    plate(g,s*137,39,88,H-42,5,'#7b9491')
    glass(g,s*137,64,66,113)
    plate(g,s*98,46,10,H-48,3,sun)
    plate(g,s*137,192,75,11,3,sun)
    for(let j=0;j<5;j++){
     const x=s*(217+j*64)
     plate(g,x,190,63,64,9,j%2?'#ca6041':'#ef9a42')
     plate(g,x,247,64,18,6,'#f4ab54')
     plate(g,x,266,63,36,2,'#647270')
     for(let k=0;k<6;k++){g.fillStyle=ink;g.fillRect(x-19+7*k,276,3,15)}
    }
    for(const x of [193,501])plate(g,s*x,16,7,H-17,3,'#f5e5b9')
   }
   plate(g,0,10,191,29,6,ink)
   g.fillStyle=sun;g.font='900 19px Nunito,sans-serif';g.fillText('EXIT  •  PLATFORM',0,32)
   g.fillRect(-96,H-10,192,8)
  })
  R.doorMesh=plane(w,h,side,[0,h/2,d/2],Math.PI)
 },
 station(R,api){
  const {w,d,h}=R,{plane,tex}=api,green='#405a55',dark='#303e3b',trim='#e3d6b4'
  const edge=3.4,axis=edge+1
  // Keep the Royal Express threshold at the same platform stop as the F.
  const royalScale=.45,royalAxis=axis-.859*(1-royalScale)
  const label=(text,width,height,base='#303935',fg='#fff5da')=>tex(width,height,({g,W,H})=>{
   g.fillStyle=base;g.fillRect(0,0,W,H);g.fillStyle=fg
   g.font='bold '+Math.round(H*.58)+'px Nunito,sans-serif'
   g.textAlign='center';g.textBaseline='middle';g.fillText(text,W/2,H*.54,W*.9)
  })
  const name=label('Carroll St',2.8,.64),small=label('Carroll St',.94,.31)
  const tiles=(length,end)=>tex(length,h,({g,X,Y,W,H})=>{
   g.fillStyle='#eee8d8';g.fillRect(0,0,W,H);g.fillStyle='#d9d1bc'
   for(let y=0;y<H;y+=25){
    g.fillRect(0,y,W,1)
    for(let x=(y%50?0:25);x<W;x+=50)g.fillRect(x,y,1,25)
   }
   g.fillStyle=green;g.fillRect(0,Y(3.05),W,22);g.fillRect(0,Y(.42),W,45)
   g.fillStyle='#b4775e';g.fillRect(0,Y(2.81),W,5)
   if(end)for(const x of end===true?[1,length-1]:[end<0?1:length-1]){
    g.fillStyle='#2d3434';g.beginPath();g.moveTo(X(x-1),H);g.lineTo(X(x-1),Y(2.42))
    g.quadraticCurveTo(X(x),Y(3.19),X(x+1),Y(2.42));g.lineTo(X(x+1),H);g.fill()
   }
  })
  const wall=tiles(w,false),stairX=9.65,landing=stairX+12*.22,rim=1.16,wing=d/2-rim
  // The track tunnels flank a clear central opening all the way to daylight.
  plane(d,h,tiles(d,true),[-w/2,h/2,0],Math.PI/2)
  for(const s of [-1,1]){
   plane(w,h,wall,[0,h/2,s*d/2],s<0?0:Math.PI)
   plane(wing,h,tiles(wing,s),[w/2,h/2,s*(rim+wing/2)],-Math.PI/2)
   for(const x of [-9,0,9])plane(2.8,.64,name,[x,2.93,s*(d/2-.015)],s<0?0:Math.PI)
  }
  // Use the same concrete and edge paint on both sides, mirrored around Z=0.
  plane(w,d,tex(w,d,({g,W,H,X,rr})=>{
   g.fillStyle='#bcb4a4';g.fillRect(0,0,W,H)
   g.fillStyle='#928a772f'
   for(let x=0;x<W;x+=105)g.fillRect(x,0,1,H)
   for(let y=0;y<H;y+=105)g.fillRect(0,y,W,1)
   for(let j=0;j<6800;j++)g.fillRect(rr()*W,rr()*H,1.6,1.6)
   for(const s of [-1,1]){
    g.save();g.translate(0,H/2);g.scale(1,s)
    g.fillStyle='#474743';g.fillRect(0,X(edge),W,X(2.01))
    g.fillStyle='#625747';for(let x=0;x<W;x+=51)g.fillRect(x,X(edge+.16),15,183)
    g.fillStyle='#e3b94c';g.fillRect(0,X(edge-.29),W,X(.29))
    g.fillStyle='#b48b36';for(let x=7;x<W;x+=12)for(const u of [.08,.19])g.fillRect(x,X(edge-u),3,3)
    g.restore()
   }
  }),[0,0,0],0,-Math.PI/2)
  const ceiling=tex(1,1,({g,W,H})=>{g.fillStyle='#ded6bf';g.fillRect(0,0,W,H)})
  const gap=2.55
  plane(w-gap,d,ceiling,[-gap/2,h,0],0,Math.PI/2)
  for(const s of [-1,1])plane(gap,wing,ceiling,[w/2-gap/2,h,s*(rim+wing/2)],0,Math.PI/2)
  const posts=[]
  for(const s of [-1,1]){
   R.blocks.push([-14,s<0?-6:edge-.21,14,s<0?-edge+.21:6])
   for(const x of [-10,-5,0,5,10]){
    const z=s*1.58
    const post=roomPart(R.group,'Riveted column',x,0,z,(box,disk)=>{
     box(0,h/2,0,.19,h,.27,green)
     for(const side of [-1,1]){
      box(0,h/2,side*.14,.34,h,.045,green)
      for(const y of [.27,.44,2.9,3.09])for(const u of [-.11,.11])disk(u,y,side*.168,.021,.018,dark)
     }
     box(0,.11,0,.43,.22,.42,dark)
     box(0,h-.27,0,.51,.36,.42,dark)
    })
    for(const side of [-1,1]){
     const sign=plane(.94,.31,small,[side*.185,2.22,0],side*Math.PI/2)
     post.add(sign)
    }
    posts.push(post)
    R.blocks.push([x-.36,z-.35,x+.36,z+.35])
   }
  }
  const benches=[]
  for(const [x,s] of [[-7.5,-1],[2.5,1]]){
   benches.push(roomProp(R,'bench',x,0,s*1.58,2.55,s<0?Math.PI:0))
   R.blocks.push([x-1.43,s*1.58-.54,x+1.43,s*1.58+.54])
  }
  const royalRails=roomPart(R.group,'Royal Express rails',0,0,0,box=>{
   for(const offset of [-.4,.4])box(0,.03,-royalAxis+offset*royalScale,w,.06,.08*royalScale,'#928d81')
  })
  roomPart(R.group,'Rails and beams',0,0,0,(box)=>{
   for(const s of [-1,1]){
    for(const offset of [-.4,.4])box(0,.03,s*axis+offset,w,.06,.08,'#928d81')
    box(0,h-.14,s*1.58,w,.28,.38,green)
    for(let x=-11;x<13;x+=4){
     box(x,h-.13,s*2.22,3.85,.18,.27,dark)
     box(x,h-.239,s*2.22,3.72,.045,.2,'#fff5d7')
    }
   }
   for(let x=-12;x<w/2-gap;x+=2)box(x,h-.07,0,.16,.14,d,'#928d7f')
  })
  const stairs=roomPart(R.group,'Stairs to street',stairX,0,0,(box)=>{
   for(let i=0;i<12;i++){
    box(.11+i*.22,.09*i+.06,0,.22,.18*i+.12,2.07,i<8?'#968d7c':'#b8aa93')
    box(.11+i*.22,.18*i+.12,0,.23,.04,2.09,i<8?trim:'#fff0cc')
   }
   for(const s of [-1,1]){
    box(1.32,1.84,s*1.01,3.42,.07,.08,green,.68)
    for(const x of [.04,1.32,2.64])box(x,.81*x+.37,s*1.01,.07,.84,.07,green)
    box(3.03,2.91,s*1.01,.78,.07,.08,green)
    box(3.42,2.52,s*1.01,.1,.88,.1,dark)
    box(3.42,2.98,s*1.01,.14,.07,.14,green)
    box(3,1.06,s*1.12,.72,2.12,.15,green)
   }
  })
  // A short sidewalk beyond the last tread, with the buildings set back
  // across the road so the view moves naturally between the handrails.
  const street=roomPart(R.group,'Carroll Street',landing,2.12,0,(box,disk,add)=>{
   box(.36,-.09,0,.72,.18,2.22,'#e5dac1')
   box(1.92,-.09,0,2.4,.18,17,'#e5dac1')
   box(5.5,-.14,0,4.8,.12,17,'#808887')
   box(8.5,-.09,0,1.2,.18,17,'#e5dac1')
   for(const s of [-1,1]){
    add(new THREE.SphereGeometry(.145,16,10).translate(.78,1.02,s*1.01),'#478673')
    box(.68,-.24,s*1.13,.11,3.75,.14,green)
    // Curbside tree silhouettes break up the row of houses.
    box(6.95,1,s*2.52,.17,2,.2,'#906e50')
    for(const [z,y,r] of [[2.21,2.23,.76],[2.87,2.18,.79],[2.54,2.85,.88]]){
     add(new THREE.SphereGeometry(r,10,8).translate(6.95,y,s*z),s>0?'#91a765':'#abba72')
    }
   }
   box(10,5,0,.1,24,42,'#c1dedb')
   box(2,11,0,16,.1,27,'#c1dedb')
  })
  const houses=plane(18,9,tex(9,4.5,({g,W,H,box,ink})=>{
   g.fillStyle='#c1dedb';g.fillRect(0,0,W,H)
   for(const [i,c] of ['#869aa6','#b47c5e','#95a88d','#ba795a','#8a9aa6'].entries()){
    const x=i*1.8,y=[2.9,3.35,2.8,3.2,2.9][i]
    box(x,0,x+1.8,y,c,2)
    box(x-.02,y-.07,x+1.82,y+.04,'#ffecc4',2)
    for(let j=0;j<3;j++)for(let k=0;k<3;k++){
     const a=x+.18+j*.54,b=y-.82-k*.89
     if(k===2&&j===0){
      box(a,0,a+.37,.9,'#456159',3)
      box(a+.06,.43,a+.31,.82,'#c5dad4',2)
      box(a-.05,.9,a+.42,.96,'#ffebbf',2)
      continue
     }
     box(a,b,a+.33,b+.55,(i+j+k)%5?'#d3e2d8':'#f4cc7d',3)
     ink([[a,b+.32],[a+.33,b+.32]],2)
     box(a-.03,b-.04,a+.36,b+.02,'#f8e7c6',2)
    }
   }
  }),[landing+9,6.62,0],-Math.PI/2)
  R.blocks.push([stairX,-1.22,13.5,-.78],[stairX,.78,13.5,1.22])
  R.floorAt=(x,z,gait)=>{
   const run=x-stairX
   if(Math.abs(z)>.99||run<(gait?-.11:0))return 0
   if(gait){
    if(x<landing){gait.run=.22;gait.rise=.18}
    return Math.min(2.12,(run+.11)*.18/.22)
   }
   return .14+.18*Math.min(11,Math.floor(run/.22))
  }
  R.doorMesh=plane(2.06,2.55,null,[stairX,1.275,0],-Math.PI/2)
  R.doorMesh.material.visible=false
  // Black enamel wayfinding with a thin top rule, line discs and an exit tile.
  const wayfinding=tex(3.38,.68,({g,W,H})=>{
   g.scale(W/500,H/100)
   g.fillStyle='#232628';g.fillRect(0,0,500,100)
   g.fillStyle='#c95834';g.fillRect(317,10,93,90)
   g.fillStyle='#fffaec';g.fillRect(0,8,500,2)
   g.textAlign='center';g.textBaseline='middle'
   g.font='bold 42px Helvetica, sans-serif'
   for(const [x,c,t] of [[46,'#df7439','F'],[120,'#73a444','G']]){
    g.fillStyle=c;g.beginPath();g.arc(x,55,33,0,Math.PI*2);g.fill()
    g.fillStyle='#fffbed';g.fillText(t,x,57)
   }
   g.fillText('Exit',364,55,81)
   g.font='bold 32px Helvetica, sans-serif';g.fillText('Carroll St',236,55,145)
   g.strokeStyle=g.fillStyle;g.lineWidth=12;g.beginPath();g.moveTo(454,85);g.lineTo(454,27)
   g.moveTo(428,54);g.lineTo(454,27);g.lineTo(480,54);g.stroke()
  })
  const exit=plane(3.38,.68,wayfinding,[stairX,3.21,0],-Math.PI/2)
  roomPart(R.group,'Sign hangers',stairX,0,0,box=>{
   for(const z of [-1.38,1.38])box(0,(h+3.55)/2,z,.035,h-3.55,.035,dark)
  })
  plane(1.65,1.36,tex(1.65,1.36,({g,W,H})=>{
   g.fillStyle='#434d47';g.fillRect(0,0,W,H);g.fillStyle='#f5ebd6';g.fillRect(5,5,W-10,H-10)
   g.fillStyle=dark;g.font='bold 15px sans-serif';g.fillText('SUBWAY MAP',15,26)
   for(const [i,c] of ['#c67644','#759469','#568098','#b75244'].entries()){
    g.strokeStyle=c;g.lineWidth=5;g.beginPath();g.moveTo(12,40+22*i);g.lineTo(58+i*9,40+22*i)
    g.lineTo(94+i*9,72+22*i);g.lineTo(W-12,72+22*i);g.stroke()
    g.fillStyle=dark;g.beginPath();g.arc(40,40+22*i,4,0,7);g.fill()
   }
  }),[-12.98,1.69,0],Math.PI/2)
  R.train=roomPart(R.group,'Carroll St train',-30,0,-axis,(box,disk)=>{
   const metal='#bbc4bf',glass='#658181',ink='#374645'
   box(0,1.21,0,10.4,1.89,1.44,metal)
   box(0,2.17,0,10.46,.13,1.48,'#909e9a')
   box(0,2.26,0,10.24,.09,1.25,'#b2b9b2')
   box(0,.28,0,10.1,.2,1.14,ink)
   for(const side of [-1,1]){
    for(const x of [-4.42,-3.82,3.82,4.42])disk(x,.216,side*.4,.16,.12,ink)
    box(0,.76,side*.729,10.4,.16,.026,'#557482')
    for(const x of [-4.56,-2.36,-1.41,1.41,2.36,4.56]){
     box(x,1.43,side*.74,.78,.76,.04,ink)
     box(x,1.43,side*.767,.7,.68,.019,glass)
     box(x-.12,1.53,side*.78,.055,.41,.014,'#adc5bc',-.64)
    }
    for(const x of [-3.45,0,3.45]){
     box(x,1.145,side*.752,1.27,1.74,.05,ink)
     for(const u of [-.31,.31]){
      box(x+u,1.145,side*.79,.59,1.68,.04,'#a3b0ac')
      box(x+u,1.47,side*.82,.42,.65,.025,ink)
      box(x+u,1.47,side*.84,.35,.57,.02,glass)
     }
    }
    box(side*5.206,1.26,0,.045,1.65,.52,ink)
     box(side*5.235,1.28,0,.018,1.53,.455,'#657371')
     box(side*5.248,1.41,0,.014,.59,.38,ink)
     box(side*5.208,.345,0,.075,.17,1.49,ink)
     for(const z of [-.38,.38]){
     box(side*5.206,1.49,z,.04,.72,.56,ink)
     box(side*5.23,.63,z,.04,.12,.16,side>0?'#ffeead':'#bf6750')
    }
   }
  })
  // The cars share geometry. Each runs toward its own front end.
  R.returnTrain=R.train.clone()
  R.returnTrain.rotation.y=Math.PI;R.returnTrain.position.z=axis
  R.group.add(R.returnTrain)
  renderer.localClippingEnabled=true
  const clips=[new THREE.Plane(new THREE.Vector3(1,0,0),w/2-INTERIOR.O.x),new THREE.Plane(new THREE.Vector3(-1,0,0),w/2+INTERIOR.O.x)]
  R.train.material.clippingPlanes=clips
  for(const [car,letter,color] of [[R.train,'F','#eba455'],[R.returnTrain,'G','#9dbd79']]){
   car.name=letter+' train'
   const badge=tex(.38,.38,({g,W,H})=>{
    g.fillStyle=color;g.beginPath();g.arc(W/2,H/2,W*.49,0,7);g.fill()
    g.fillStyle='#26332e';g.font='bold 26px sans-serif';g.textAlign='center';g.fillText(letter,W/2,H*.73)
   })
   for(const [x,y,z,a] of [[4.56,.76,.756,0],[5.26,1.91,0,Math.PI/2]]){
    const m=plane(.38,.38,badge,[x,y,z],a)
    m.material.clippingPlanes=clips;car.add(m)
   }
  }
  R.trainT=0
  const position=t=>t<4?-21*(1-t/4)**2:t<9?0:t<13?21*((t-9)/4)**2:-21
  // The royal service uses the same rolling stock, with a working centre door.
  const royal=new THREE.Group()
  R.train.add(royal)
  const panel=(width,height,x,y,z,draw)=>{
   const m=plane(width,height,tex(width,height,draw),[x,y,z],0)
   m.material.clippingPlanes=clips;royal.add(m);return m
  }
  R.royalDoor=panel(1.42,2.06,0,1.04,.859,({g,W,H})=>{
   // Recessed view down the runner through the open doors.
   g.fillStyle='#243138';g.fillRect(0,0,W,H)
   g.fillStyle='#778783';g.fillRect(7,5,W-14,H-12)
   g.fillStyle='#ffebb2';g.fillRect(14,12,W-28,8)
   g.fillStyle='#303340';g.fillRect(19,32,W-38,75)
   g.save();g.translate(W/2,0)
   const paint=(d,c)=>{g.fillStyle=c;g.fill(new Path2D(d))}
   paint('M-39 53L-15 68L0 43L17 69L38 53L29 90H-30Z','#e0ab42')
   for(const sign of [-1,1]){
    for(let j=0;j<3;j++){
     g.fillStyle=j%2?'#cc6042':'#efa349';g.fillRect(sign*(36+j*13)-6,107,12,34)
    }
    g.fillStyle='#ffe1a0';g.fillRect(sign*48-2,23,4,128)
   }
   g.fillStyle='#602731';g.fillRect(-34,96,68,50)
   paint('M-22 146H22L68 224H-68Z','#ae3436')
   paint('M-20 146L-59 224H-54L-17 146ZM20 146L59 224H54L17 146Z','#ffcd59')
   g.restore()
   g.fillStyle='#ffc941';g.fillRect(0,H-7,W,7)
  })
  const halves=[-1,1].map(s=>panel(.71,2.06,s*.355,1.04,.868,({g,W,H})=>{
   g.fillStyle='#293b3f';g.fillRect(0,0,W,H);g.fillStyle='#73928d';g.fillRect(3,3,W-6,H-6)
   for(const inset of [0,5]){
    g.fillStyle=inset?'#425862':'#253d43';g.beginPath();g.roundRect(9+inset,19+inset,W-18-2*inset,90-inset*2,8);g.fill()
   }
   g.fillStyle='#acbfaf';g.fill(new Path2D('M20 65L45 30H52L25 65Z'))
   g.fillStyle='#fbc74a';g.fillRect(2,H*.62,W-4,9);g.fillRect(s<0?W-7:2,2,5,H-4)
   for(let j=0;j<4;j++){g.fillStyle='#3c5755';g.fillRect(14,H-23-j*6,W-28,2)}
  }))
  panel(2.12,.38,0,2.19,.88,({g,W,H})=>{
   g.fillStyle='#212824';g.fillRect(0,0,W,H)
   g.fillStyle='#ffce51';g.font='bold '+Math.floor(H*.62)+'px Nunito,sans-serif';g.textAlign='center';g.fillText('R  •  ROYAL EXPRESS',W/2,H*.72,W*.94)
  })
  // Painted pieces travel with the train. The carpet and welcoming party
  // stay on the platform and only appear once the carriage is at rest.
  for(const side of [-1,1]){
   panel(3.55,.91,side*3.22,.74,.875,({g,W,H})=>{
    g.scale(W/390,H/100);g.lineJoin=g.lineCap='round'
    const path=(d,c,l=4)=>{const p=new Path2D(d);g.fillStyle=c;g.fill(p);g.strokeStyle='#241d21';g.lineWidth=l;g.stroke(p)}
    path('M9 67Q-2 32 38 42Q22 8 72 21Q95 2 140 21L205 9L229 31Q292 0 318 27Q377 4 361 46Q402 50 364 81L335 73L299 91L248 78L180 96L141 81L91 92L65 70Z',side<0?'#ed816c':'#67b9b0')
    g.save();g.transform(1,-.035,-.21,1,13,9)
    g.font='1000 74px Nunito, sans-serif';g.lineWidth=13;g.strokeStyle='#251f23'
    const word=side<0?'R.A.T.':'ROYAL'
    g.strokeText(word,80,80,231);g.fillStyle='#fff2cf';g.fillText(word,80,76,231)
    g.restore()
    path('M22 23L43 35L50 10L64 33L83 19L72 54L34 57Z','#ffcb48')
    path('M323 73Q285 33 328 37Q339 14 356 37Q368 54 323 73Z','#e96058')
    for(let i=0;i<11;i++){g.fillStyle=i%2?'#241f20':'#ffe578';g.beginPath();g.arc(12+i*36,84-13*Math.sin(i*7),2+i%4,0,7);g.fill()}
   })
  }
  const rug=plane(1.33,2.65,tex(1.33,2.65,({g,W,H})=>{
   g.fillStyle='#59272d';g.fillRect(0,0,W,H)
   g.fillStyle='#cc3d3b';g.fillRect(4,0,W-8,H-5)
   g.fillStyle='#ffcb57'
   for(const x of [10,W-14])g.fillRect(x,0,4,H-13)
   for(let x=7;x<W-5;x+=8)g.fillRect(x,H-12,4,12)
   g.fill(new Path2D('M45 225L60 237L73 213L87 237L102 225L95 255L51 255Z'))
  }),[2.5,.026,0],0,-Math.PI/2)
  const roll=roomPart(R.group,'Velvet roll',2.5,.093,0,(box,disk,add)=>{
   add(new THREE.CylinderGeometry(.085,.085,1.34,20).rotateZ(Math.PI/2),'#ac3237')
   for(const s of [-1,1])add(new THREE.CylinderGeometry(.09,.09,.047,20).rotateZ(Math.PI/2).translate(s*.55,0,0),'#ffd358')
  })
  rug.scale.x=roll.scale.x=royalScale
  // Low steam rolls out under the doors, then splits around the runner.
  const mist=[0,1,2].map(k=>tex(2.1,.96,({g,W,H})=>{
   for(let i=0;i<8;i++){
    const x=26+i*25,y=62-12*Math.sin(i*.93+k),r=21+13*Math.sin(Math.PI*i/7)
    const soft=g.createRadialGradient(x,y,0,x,y,r)
    soft.addColorStop(0,'#fff5ddcc');soft.addColorStop(.65,'#ebede7a1');soft.addColorStop(1,'#d3dce100')
    g.fillStyle=soft;g.fillRect(x-r,y-r,2*r,2*r)
   }
   g.lineCap='round';g.lineWidth=2;g.strokeStyle='#fff7dfac'
   g.beginPath();g.moveTo(40,49);g.quadraticCurveTo(55,24+k*6,73,42)
   g.bezierCurveTo(90,8,132,24,119,43);g.quadraticCurveTo(110,52,105,42);g.stroke()
  }))
  const fog=Array.from({length:14},(_,i)=>{
   const p=plane(1.5,.69,mist[i%3],[0,0,0],0)
   p.material.depthWrite=false;p.material.alphaTest=0
   return p
  })
  const crew=[-1,1].map((s,i)=>{
   const ch=33+i*3,m=charSprite(ch);m.userData.royalCrew=i+1;R.group.add(m)
   const radio=royalRadio(R.group)
   const note=plane(.32,.43,tex(.32,.43,({g})=>{
    g.lineWidth=5;g.strokeStyle='#271e21';g.fillStyle='#ffd053'
    const p=new Path2D('M12 31V5L31 10V20L20 15V34Q18 46 6 41Q-3 30 12 31Z');g.stroke(p);g.fill(p)
   }),[0,0,0],0)
   return {ch,m,s,radio,note}
  })
  // A fan of warm light widens with the doors and falls off before the player.
  const spill=plane(4.1,3.8,tex(4.1,3.8,({g,W,H})=>{
   for(let y=0;y<H;y++){
    const u=y/H,r=W*(.152+.34*u),band=g.createLinearGradient(W/2-r,0,W/2+r,0)
    for(const [x,c] of [[0,'#ffcc7400'],[.16,'#ffd887'],[.5,'#fff2b9'],[.84,'#ffd887'],[1,'#ffcc7400']])band.addColorStop(x,c)
    g.globalAlpha=.66*(1-u)**1.5;g.fillStyle=band;g.fillRect(0,y,W,1)
   }
  }),[2.5,.012,-1.65],0,-Math.PI/2)
  spill.material.depthWrite=false;spill.material.alphaTest=0;spill.renderOrder=-1
  let invited=false,speaking=false
  R.closeWelcome=()=>{
   if(speaking)INTRO.ui.hush()
   speaking=false
  }
  const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
  function reception(t,dt){
   const pulse=royalPhase(t)
   const f=smooth((t-5.42)/1.54)
   rug.visible=f>0;roll.visible=f>0&&f<1
   rug.scale.y=f;rug.position.z=-3.56+1.325*f
   roll.position.z=-3.56+2.65*f;roll.scale.y=roll.scale.z=1-.8*f
   if(!t){R.closeWelcome();invited=false}
   else if(!invited&&t>=6.96){
    invited=speaking=true
    INTRO.ui.play('royalWelcome',()=>{speaking=false})
   }
   const open=smooth((t-3.10)/.76)
   spill.visible=open>0;spill.scale.x=open*royalScale;spill.material.opacity=open
   R.royalDolly=.68*smooth((t-1.56)/2.3)*(1-smooth((t-6.2)/2.33))
   R.royalShade=(t?.52+.48*smooth(t/.85):0)*(1-.46*smooth((t-7.76)/1.54))
   R.boombox=t>0
   for(const a of crew){
    const {s,m,radio,note}=a,u=smooth((t-3.86-(s+1)*.205)/1.15)
    m.visible=radio.visible=note.visible=u>0
    if(!m.visible)continue
    const beat=pulse*2*Math.PI+s*.18
    m.position.set(2.5+s*(1.05*u+.24*royalScale*(1-u)),.24*royalScale*(1-u),-3.51+1.17*u)
    rigUpdate(a,dt,s<0&&speaking,s*(.23-.46*u),1,u<1)
    m.userData.inDialogue=speaking
    m.scale.setScalar(1.24)
    m.scale.y*=1-.037*Math.cos(beat)*u
    radio.scale.setScalar(.72);radio.position.copy(m.position);radio.position.x+=s*.205;radio.position.y+=.195-.012*Math.cos(beat);radio.position.z+=.08
    radio.rotation.z=Math.sin(beat)*.071
    note.position.copy(radio.position);note.position.x+=s*.31;note.position.y+=.29+.33*pulse
    note.rotation.z=s*.24;note.scale.setScalar(.9*Math.sin(Math.PI*pulse))
   }
   fog.forEach((p,i)=>{
    const row=Math.floor(i/2),s=i%2?1:-1
    const a=(t-3.21-row*.19-(s>0?.065:0))/(1.62+.16*(row%4))
    p.visible=a>=0&&a<1
    if(!p.visible)return
    const drift=1-(1-a)**2,curl=Math.sin(a*Math.PI*2+row)
    p.position.set(2.5+s*(.08+drift*(1.17+.33*(row%4))),.12+a*(.31+row%3*.18)+curl*.06,
     -3.48+drift*(.94+row%3*.5))
    p.rotation.z=s*(.16*curl-.1)
    p.scale.set(.32+drift*.85,.36+a*.94,1)
    p.material.opacity=.86*smooth(a/.18)*(1-smooth((a-.22)/.78))
   })
  }
  let arrival=0,departure=0,stall=0,freeClock=false
  const badge=R.train.children.find(m=>m.position.z>0&&m!==royal)
  R.resetService=()=>{
   arrival=departure=stall=0;freeClock=false;R.boardable=false;reception(0,0)
   R.train.position.x=-30
  }
  R.advance=dt=>{
   R.trainT=(R.trainT+dt)%22
   const called=!!globalThis.BLOCK_STORY?.trainCalled
   if(called){
    // Open the station iris first. A silent or stalled player cannot lock the story.
    if(!arrival&&INTERIOR.busy)return
    const song=globalThis.gameSound?.expressTime?.()
    if(!arrival)arrival=.001
    else if(!freeClock&&song!=null&&song<arrival+.001&&stall<.5)stall+=dt
    else if(!freeClock&&song!=null&&song>=arrival+.001){arrival=song;stall=0}
    else{freeClock=true;arrival+=dt}
    departure=0
   }else if(arrival){
    departure+=dt
    if(departure>=4){R.resetService();R.trainT=13}
   }
   // Visitors can board the parked train without starting the chapter's
   // music, welcome dialogue, crew or camera sequence.
   const parked=!arrival&&globalThis.BLOCK_STORY?.exploreTrain
   royal.visible=!!parked||arrival>0
   badge.visible=!royal.visible
   royalRails.visible=royal.visible
   R.train.scale.setScalar(royal.visible?royalScale:1)
   R.train.position.z=royal.visible?-royalAxis:-axis
   // Wheel bottoms sit .056 above the unscaled car origin.
   R.train.position.y=royal.visible?.056*(1-royalScale):0
   const t=parked?1:Math.min(1,arrival/3.10),slide=parked?1:Math.max(0,(Math.min(3.86,arrival)-3.10-departure)/.76)
   halves.forEach((door,i)=>door.position.x=(i?1:-1)*(.355+.71*slide*slide*(3-2*slide)))
   reception(called?arrival:0,dt)
   R.boardable=!!parked||called&&arrival>=8.53
   const leaving=Math.max(0,departure-.76)/3.25
   R.train.position.x=royal.visible?2.5-23*(1-t)**2+19*leaving**2:position(R.trainT)
   R.returnTrain.position.x=-position((R.trainT+8)%22)
  }
  R.advance(0)
  R.cutaway=()=>{
   const x=cam.position.x-INTERIOR.O.x,z=cam.position.z-INTERIOR.O.z
   for(const car of [R.train,R.returnTrain])car.visible=z*Math.sign(car.position.z)<edge&&Math.abs(car.position.x)<w/2+5.25
   const px=P.x-INTERIOR.O.x,pz=P.z-INTERIOR.O.z
   stairs.visible=x<stairX||px>=stairX-.11
   exit.visible=x<stairX
   street.visible=houses.visible=x<landing
   const dx=P.x-cam.position.x,dz=P.z-cam.position.z
   // Lift the gaze gently on approach without overriding a manual look up.
   const ease=THREE.MathUtils.smoothstep
   const q=cam.quaternion,pitch=Math.asin(2*(q.x*q.w-q.y*q.z))
   const facing=ease(dx,.85,1.8)*ease(px,6,stairX)*(1-ease(Math.abs(pz),.8,1.55))
   if(facing)cam.rotateX(facing*Math.max(0,-.065-pitch))
   // Cut away a foreground bench when looking across the island platform.
   for(const bench of benches){
    const bx=bench.position.x,bz=bench.position.z
    const t=Math.max(0,Math.min(1,(bz-z)/(dz||.00001)))
    bench.visible=!(Math.abs(bx-x-t*dx)<1.52&&Math.abs(bz-z-t*dz)<.61)
   }
   for(const post of posts){
    const u=post.position.x-x,v=post.position.z-z,t=(u*dx+v*dz)/(dx*dx+dz*dz||1)
    post.visible=!(t>0&&t<1&&Math.hypot(u-t*dx,v-t*dz)<.38)
   }
  }
 }
}
