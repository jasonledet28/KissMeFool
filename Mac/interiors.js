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
function roomProp(R,id,x,y,z,w,angle){
 const m=streetModel3(THREE,id,{tone:window.roomTone})
 const bounds=new THREE.Box3().setFromObject(m)
 const s=w/(bounds.max.x-bounds.min.x)
 m.scale.multiplyScalar(s);m.position.set(x,y-bounds.min.y*s,z);m.rotation.y=angle
 m.name=id;R.group.add(m);return m
}
function roomWood(o,base,vertical){
 const {g,W,H,rr}=o
 g.fillStyle=base;g.fillRect(0,0,W,H)
 g.save()
 if(vertical){g.translate(W,0);g.rotate(Math.PI/2)}
 const width=vertical?H:W,height=vertical?W:H
 for(let y=0;y<height;y+=44){
  g.fillStyle=rr()<.5?'#66412a0b':'#fff3d210';g.fillRect(0,y,width,44)
  g.fillStyle='#714c354d';g.fillRect(0,y,width,1.6)
  for(let x=55+rr()*210;x<width;x+=210+rr()*120){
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
// Treehouse. All bark coordinates are room-local. The arch is open through
// its whole depth, with the shoebox seated inside it, just behind the lip.
function treehouseHollow(R,api){
 const T=THREE,wall=-R.d/2,ink='#412b21',root=new T.Group()
 root.name='Hollow oak';R.group.add(root)
 const shape=new T.Shape()
 shape.moveTo(-3.48,0)
 shape.bezierCurveTo(-3.31,.47,-3.58,1.25,-3.33,1.93)
 shape.bezierCurveTo(-3.16,2.32,-3.39,2.83,-3.49,3.29)
 shape.lineTo(-2.86,3.29)
 shape.quadraticCurveTo(-2.55,2.96,-2.42,2.49)
 shape.bezierCurveTo(-1.99,2.90,-1.38,2.73,-.97,3.29)
 shape.lineTo(.24,3.29)
 shape.bezierCurveTo(-.13,2.95,-.45,2.89,-.86,2.81)
 shape.bezierCurveTo(-1.37,2.69,-1.49,2.46,-1.73,2.25)
 shape.bezierCurveTo(-1.32,2.11,-1.06,2.38,-.69,2.34)
 shape.quadraticCurveTo(-1.05,2.09,-1.32,2.02)
 shape.bezierCurveTo(-.55,1.41,-1.02,.45,-.54,.04)
 shape.quadraticCurveTo(-.79,-.01,-1.02,.014)
 shape.bezierCurveTo(-1.24,.42,-.81,1.36,-1.88,1.65)
 shape.bezierCurveTo(-2.64,1.54,-2.97,.75,-2.79,.04)
 shape.quadraticCurveTo(-3.1,-.02,-3.48,0)
 // Curve the grain around the hollow and split it at the fork.
 const face=api.tex(7,6.6,({g})=>{
  g.scale(220,-220);g.translate(3.5,-3.3)
  g.fillStyle='#b77950';g.fillRect(-3.5,0,3.8,3.3)
  g.lineJoin=g.lineCap='round'
  function mark(d,c,w){
   const p=new Path2D(d)
   if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke(p)}
   else {g.fillStyle=c;g.fill(p)}
  }
  mark('M-3.5 0 Q-3.05 .49 -3.13 1.03 Q-3.31 1.93 -2.84 2.21 Q-3.22 2.23 -3.16 3.31 L-3.5 3.31Z','#935c40')
  mark('M-3 .04 C-3.19 .91 -2.75 1.75 -1.9 1.8 Q-1 1.72 -.95 .83 Q-.88 .21 -.66 .01 L-1.34 0 L-2 1.43 L-2.62 0Z','#915537')
  mark('M-2.92 1.57 Q-2.54 2.16 -1.92 2.06 Q-2.49 2.02 -2.92 1.57 M-2.27 2.46 Q-1.91 2.86 -1.30 2.94 Q-1.9 2.73 -2.27 2.46','#d99a68')
  mark('M-3.35 .12 C-2.98 .95 -3.55 1.11 -3.11 1.84 M-3.08 .05 C-2.86 .25 -3.28 1.33 -2.53 1.88 M-2.72 1.52 Q-2.25 1.93 -1.86 1.86 M-1.68 1.8 Q-1.08 1.62 -1.03 1.02 M-.97 .73 Q-.98 .26 -.84 .12 M-3.26 3.3 Q-3.28 2.6 -2.95 2.42 M-2.6 2.33 Q-2.36 2.97 -1.22 3.16 M-2.07 2.32 Q-1.69 2.77 -1.26 2.84 M-1 2.98 Q-.52 3.02 -.32 3.23 M-1.95 2.13 Q-1.59 1.98 -1.18 2.17','#6e412d',.018)
  mark('M-2.98 2.15C-3.09 2.82 -2.61 2.64 -2.81 2.17Q-2.95 1.93 -2.98 2.15 M-2.89 2.23Q-2.87 2.4 -2.92 2.4 M-3.32 1.04l.04 .12M-3.3 .92l.04 .09 M-1.23 1.64l.11 -.14 M-1.15 1.65l.07 -.09 M-2.18 2.8l.13 .09','#643e2b',.014)
  const edge=shape.getPoints(24)
  g.beginPath();for(const p of edge)g.lineTo(p.x,p.y)
  g.closePath();g.strokeStyle=ink;g.lineWidth=.055;g.stroke()
 })
 const geo=new T.ExtrudeGeometry(shape,{depth:1.34,bevelEnabled:false,curveSegments:24})
 const {position,uv}=geo.attributes
 for(let i=0;i<position.count;i++)uv.setXY(i,(position.getX(i)+3.5)/3.5,position.getY(i)/3.3)
 const trunk=new T.Mesh(geo,[new T.MeshBasicMaterial({map:face}),new T.MeshBasicMaterial({color:'#805137'})])
 trunk.name='Oak arch';trunk.position.z=wall+.015;root.add(trunk)
 const hollow=api.tex(4.8,4.1,({g,W,H})=>{
  g.fillStyle='#674330';g.fillRect(0,0,W,H)
  g.strokeStyle='#472d22';g.lineWidth=2
  for(let i=-H;i<W;i+=13){g.beginPath();g.moveTo(i,H);g.lineTo(i+H*.67,0);g.stroke()}
 })
 // Trace the inside edge so no corner of the hatch shows past the trunk.
 const recess=new T.Shape()
 recess.moveTo(-1.02,.014)
 recess.bezierCurveTo(-1.24,.42,-.81,1.36,-1.88,1.65)
 recess.bezierCurveTo(-2.64,1.54,-2.97,.75,-2.79,.04)
 recess.lineTo(-1.02,.014)
 const inset=new T.ShapeGeometry(recess,24)
 const ip=inset.attributes.position
 for(let i=0;i<ip.count;i++)inset.attributes.uv.setXY(i,(ip.getX(i)+3)/2,ip.getY(i)/1.7)
 const back=new T.Mesh(inset,new T.MeshBasicMaterial({map:hollow}))
 back.position.z=wall+.022;root.add(back)
 // Tapered roots make the foot of the trunk follow the floor.
 roomPart(root,'Flared roots',0,0,wall+1.32,(box,disk,add)=>{
  for(const [x,v,h] of [[-3.21,-.21,.62],[-3.04,.12,.33]]){
   const g=new T.ConeGeometry(.18,h,9)
   const p=g.attributes.position
   for(let i=0;i<p.count;i++){
    const f=.5-p.getY(i)/h
    p.setXYZ(i,x+p.getX(i)+v*f*f,p.getY(i)+h/2,p.getZ(i)+.31*f*f-.09)
   }
   g.computeVertexNormals();add(g,'#9e6141')
  }
 })
 R.blocks.push([-3.5,wall,-.44,wall+1.52],[-3.5,wall,-2.74,wall+1.84])
 R.oak=root
}
function treehouseFloor(o,base){
 roomWood(o,base,true)
 const {g,X}=o
 // Soft pools of hatching under the roots and carton, behind the feet.
 g.save()
 for(const [x,y,a,b] of [[1.6,1.35,1.18,.22],[.32,1.61,.45,.23],[2.68,1.56,.43,.18]]){
  g.save();g.translate(X(x),X(y));g.fillStyle='#6540204d'
  g.beginPath();g.ellipse(0,0,X(a),X(b),0,0,Math.PI*2);g.fill();g.clip()
  g.strokeStyle='#56332277';g.lineWidth=1.4
  for(let j=-160;j<180;j+=5){g.beginPath();g.moveTo(j,-30);g.lineTo(j-32,30);g.stroke()}
  g.restore()
 }
 g.restore()
}
function treehouseView({g,X,Y},w){
 // A tiny slice of the neighborhood visible through the crossbars.
 const r=X(.62)
 g.save();g.translate(X(w/2),Y(2));g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.clip()
 g.fillStyle='#c5dadd';g.fillRect(-r,-r,2*r,2*r)
 g.fillStyle='#fff8e5';g.beginPath();g.ellipse(-27,-34,28,7,0,0,7);g.fill()
 g.strokeStyle='#493c31';g.lineWidth=1.8
 for(const [x,y,c] of [[-72,6,'#c58768'],[-30,16,'#dda573'],[15,1,'#b96e50']]){
  g.fillStyle=c;g.fillRect(x,y,50,80);g.strokeRect(x,y,50,80)
  g.fillStyle='#fff0cd';g.fillRect(x-1,y-3,53,4);g.strokeRect(x-1,y-3,53,4)
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){g.fillStyle='#6e837c';g.fillRect(x+6+14*i,y+7+j*20,8,13);g.strokeRect(x+6+14*i,y+7+j*20,8,13)}
 }
 g.stroke(new Path2D('M26 0L43 -18M44 0L27 -18M26 0V-20M44 0V-20'))
 g.fillStyle='#b99068';g.fillRect(23,-39,24,24);g.strokeRect(23,-39,24,24)
 g.fillStyle='#6c5950';const roof=new Path2D('M19 -39L35 -51L51 -39Z');g.fill(roof);g.stroke(roof)
 for(const [x,y,c] of [[-58,19,'#95aa6b'],[-32,39,'#bac06f'],[58,32,'#96a256'],[27,59,'#aab46b']]){
  g.fillStyle=c;g.beginPath();g.arc(x,y,26,0,7);g.fill();g.stroke()
 }
 g.restore()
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
 view:treehouseView,
 floor:treehouseFloor,
 decorations:treehouseRewards,
 wood:roomWood,
 home(R,api){
  const wall=-R.d/2
  treehouseHollow(R,api)
  R.sill=roomPart(R.group,'Round window',0,2,wall+.035,(box,disk,add)=>{
   add(new THREE.TorusGeometry(.627,.079,8,64),'#49362a')
   add(new THREE.TorusGeometry(.627,.058,8,64).translate(0,0,.04),'#fff0cd')
   box(0,0,.01,1.2,.055,.055,'#fff0cd')
   box(0,0,.01,.055,1.2,.055,'#fff0cd')
   box(0,-.64,.105,1.53,.085,.34,'#926546')
  })
  R.pigeon=roomProp(R,'pigeon',.24,1.405,wall+.18,.54,-.32)
  R.bed=[-1.87,wall+.97]
  // The shallow detached lid sits beneath the open carton.
  R.box=roomPart(R.group,'Shoebox bed',R.bed[0],0,R.bed[1],(box,disk,add)=>{
   box(-.035,.062,.025,1.99,.124,1.01,'#a55039')
   box(-.035,.12,.025,2,.016,1.02,'#783e30')
   box(0,.152,0,1.88,.05,.91,'#986641')
   box(0,.365,-.435,1.88,.475,.04,'#b88454')
   for(const side of [-1,1]){
    box(.918*side,.365,0,.044,.475,.91,'#b47c4c')
    box(.918*side,.603,0,.044,.01,.91,'#ecc893')
   }
   for(const side of [-1,1])box(side*.525,.608,.453,.814,.019,.016,'#704328')
   box(0,.125,.524,1.99,.019,.014,'#713e2d')
   const face=new THREE.Shape()
   face.moveTo(-.94,.129);face.lineTo(.94,.129);face.lineTo(.94,.604)
   face.lineTo(.122,.604);face.absarc(0,.604,.122,0,-Math.PI,true)
   face.lineTo(-.94,.604);face.closePath()
   add(new THREE.ExtrudeGeometry(face,{depth:.04,bevelEnabled:false}).translate(0,0,.415),'#d49e68')
   for(const side of [-1,1])box(.531*side,.604,.435,.818,.009,.04,'#f0ce99')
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
  const k=.83
  R.box.scale.setScalar(k)
  const stamp=api.tex(2.64,1.12,({g,W,H})=>{
   g.fillStyle='#fff1cf';g.fillRect(0,0,W,H)
   g.fillStyle='#49392c';g.font='bold 68px sans-serif';g.fillText('7',14,78)
   g.font='bold 37px sans-serif';g.fillText('SHOES',93,47)
   for(let i=0;i<33;i++)g.fillRect(94+i*5.4,62,i%3?2:4,36)
   g.fillRect(71,15,3,H-30)
  })
  const label=api.plane(.66*k,.28*k,stamp,[R.bed[0]-.49*k,.355*k,R.bed[1]+.46*k],0)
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
  const oak=bounds(-3.5,wall,-.52,wall+1.46,2.1)
  const tin=bounds(-.63,wall+.34,-.21,wall+.79,.93)
  const fridge=bounds(1.21,wall+.04,1.99,wall+.71,1.04)
  const sight=new THREE.Ray(),cross=new THREE.Vector3()
  R.cutaway=()=>{
   const eye=sight.origin.copy(cam.position).sub(INTERIOR.O)
   sight.direction.set(P.x,P.y+.095,P.z).sub(cam.position)
   const length=sight.direction.lengthSq()
   sight.direction.normalize()
   const blocks=b=>b.containsPoint(eye)||(sight.intersectBox(b,cross)&&cross.distanceToSquared(eye)<length)
   const z=eye.z,x=eye.x
   label.visible=R.box.visible=!blocks(bed)
   if(R.tag)R.tag.visible=R.box.visible
   if(R.bang&&!R.box.visible)R.bang.visible=false
   R.sill.visible=R.pigeon.visible=z>wall
   R.oak.visible=z>wall&&x>-R.w/2&&!blocks(oak)
   if(R.lights)R.lights.visible=R.earned>=5&&z>wall+.38
   if(R.sprout)R.sprout.visible=R.earned>=3&&z>wall&&!blocks(tin)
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
   g.fillStyle=sun;g.fillRect(W/2-78,H-14,156,14)
  })
  plane(w,d,floor,[0,0,0],0,-Math.PI/2)
  const ceiling=tex(w,d,({g,W,H})=>{
   g.fillStyle='#e7dbbe';g.fillRect(0,0,W,H)
   for(const y of [H*.25,H*.75]){g.fillStyle='#fff9e3';g.fillRect(0,y,W,15)}
  })
  plane(w,d,ceiling,[0,h,0],0,Math.PI/2)
  const wall=tex(w,h,({g,W,H})=>{
   g.fillStyle=metal;g.fillRect(0,0,W,H)
   for(let i=-2;i<=2;i++){
    const x=W*(.5+i*.196)
    g.fillStyle=ink;g.beginPath();g.roundRect(x-W*.083,H*.24,W*.166,H*.42,13);g.fill()
    g.fillStyle='#4e696c';g.beginPath();g.roundRect(x-W*.083+6,H*.24+6,W*.166-12,H*.42-12,10);g.fill()
    g.fillStyle='#93a59a';g.fillRect(x-W*.083,H*.38,W*.166,5)
    g.fillStyle='#ecf1d61c';g.beginPath();g.moveTo(x,H*.27);g.lineTo(x+27,H*.27);g.lineTo(x-18,H*.63);g.lineTo(x-45,H*.63);g.fill()
   }
   g.fillStyle=ink;g.fillRect(0,H*.04,W,H*.14)
   g.fillStyle=sun;g.font='bold '+Math.round(H*.092)+'px Nunito, sans-serif';g.textAlign='center'
   g.fillText('R   •   ROYAL EXPRESS',W*.5,H*.143)
  })
  plane(w,h,wall,[0,h/2,-d/2],0)
  const end=tex(d,h,({g,W,H})=>{
   g.fillStyle=metal;g.fillRect(0,0,W,H);g.fillStyle=ink;g.fillRect(W*.35,H*.16,W*.30,H)
   g.fillStyle='#61797b';g.fillRect(W*.37,H*.2,W*.26,H*.39)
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
  const side=tex(w,h,({g,W,H})=>{
   g.fillStyle=metal;g.fillRect(0,0,W,H);g.fillStyle=ink;g.fillRect(W*.415,H*.16,W*.17,H)
   g.fillStyle='#efe6ca';g.fillRect(W*.422,H*.23,W*.156,H)
   g.fillStyle=sun;g.font='bold 20px Nunito,sans-serif';g.textAlign='center';g.fillText('PLATFORM',W/2,H*.13)
  })
  R.doorMesh=plane(w,h,side,[0,h/2,d/2],Math.PI)
 },
 station(R,api){
  const {w,d,h}=R,{plane,tex}=api,green='#405a55',dark='#303e3b',trim='#e3d6b4'
  const edge=3.4,axis=edge+1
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
   if(end)for(const x of [1,length-1]){
    g.fillStyle='#2d3434';g.beginPath();g.moveTo(X(x-1),H);g.lineTo(X(x-1),Y(2.42))
    g.quadraticCurveTo(X(x),Y(3.19),X(x+1),Y(2.42));g.lineTo(X(x+1),H);g.fill()
   }
  })
  const wall=tiles(w,false),ends=tiles(d,true)
  for(const s of [-1,1]){
   plane(w,h,wall,[0,h/2,s*d/2],s<0?0:Math.PI)
   plane(d,h,ends,[s*w/2,h/2,0],-s*Math.PI/2)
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
  plane(w,d,tex(w,d,({g,W,H})=>{g.fillStyle='#ded6bf';g.fillRect(0,0,W,H)}),[0,h,0],0,Math.PI/2)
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
  roomPart(R.group,'Rails and beams',0,0,0,(box)=>{
   for(const s of [-1,1]){
    for(const offset of [-.4,.4])box(0,.03,s*axis+offset,w,.06,.08,'#928d81')
    box(0,h-.14,s*1.58,w,.28,.38,green)
    for(let x=-11;x<13;x+=4){
     box(x,h-.13,s*2.22,3.85,.18,.27,dark)
     box(x,h-.239,s*2.22,3.72,.045,.2,'#fff5d7')
    }
   }
   for(let x=-12;x<13;x+=2)box(x,h-.07,0,.16,.14,d,'#928d7f')
  })
  const stairs=roomPart(R.group,'Stairs to street',10.35,0,0,(box)=>{
   for(let i=0;i<12;i++){
    box(.1+i*.22,.12*i+.06,0,.22,.12*i+.12,2.03,'#968d7c')
    box(.1+i*.22,.18*i+.12,0,.23,.04,2.05,trim)
   }
   for(const s of [-1,1]){
    box(1.3,1.82,s*1.01,3.38,.07,.08,green,.68)
    for(const x of [.08,1.3,2.5])box(x,.81*x+.39,s*1.01,.07,.83,.07,green)
   }
  })
  R.blocks.push([10.35,-1.12,13.5,1.12])
  R.doorMesh=plane(2.06,2.55,null,[10.34,1.275,0],-Math.PI/2)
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
  const exit=plane(3.38,.68,wayfinding,[10.35,2.99,0],-Math.PI/2)
  roomPart(R.group,'Sign hangers',10.35,0,0,box=>{
   for(const z of [-1.38,1.38])box(0,(h+3.33)/2,z,.035,h-3.33,.035,dark)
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
  R.royalDoor=panel(1.42,2.06,0,1.04,.85,({g,W,H})=>{
   g.fillStyle='#263739';g.fillRect(0,0,W,H)
   g.fillStyle='#efdcae';g.fillRect(5,6,W-10,H*.67)
   g.fillStyle='#577274';g.fillRect(9,13,W-18,H*.4)
   g.fillStyle='#dc754c';g.fillRect(6,H*.58,W-12,H*.11)
   g.fillStyle='#ffc941';g.fillRect(0,H-7,W,7)
  })
  const halves=[-1,1].map(s=>panel(.71,2.06,s*.355,1.04,.868,({g,W,H})=>{
   g.fillStyle='#293b3f';g.fillRect(0,0,W,H);g.fillStyle='#73928d';g.fillRect(3,3,W-6,H-6)
   g.fillStyle='#253d43';g.fillRect(9,20,W-18,H*.36);g.fillStyle='#628287';g.fillRect(12,23,W-24,H*.36-6)
   g.fillStyle='#fbc74a';g.fillRect(2,H*.62,W-4,9)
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
  const mist=tex(1.4,.8,({g,W,H})=>{
   for(let i=0;i<7;i++){
    g.fillStyle='#fff8e3';g.beginPath();g.arc(21+i*18,52-17*Math.sin(i*.53),19+10*Math.sin(i*.53),0,7);g.fill()
   }
  })
  const fog=Array.from({length:12},()=>{const p=plane(1.4,.8,mist,[0,0,0],0);p.material.depthWrite=false;return p})
  const crew=[-1,1].map((s,i)=>{
   const ch=33+i*3,m=charSprite(ch);R.group.add(m)
   const radio=roomPart(R.group,'Boom box',0,0,0,(box,disk)=>{
    box(0,.18,0,.29,.083,.04,'#251f20')
    box(0,0,0,.64,.35,.13,'#231f21')
    box(0,0,.07,.6,.3,.02,'#576375')
    for(const x of [-.19,.19]){
     disk(x,0,.092,.113,.02,'#19191e');disk(x,0,.108,.08,.02,'#f2bd4b');disk(x,0,.126,.052,.02,'#26222b')
    }
    box(0,0,.09,.134,.12,.022,'#221c22')
    box(0,.024,.111,.105,.039,.02,'#75d9ae')
   })
   const note=plane(.32,.43,tex(.32,.43,({g})=>{
    g.lineWidth=5;g.strokeStyle='#271e21';g.fillStyle='#ffd053'
    const p=new Path2D('M12 31V5L31 10V20L20 15V34Q18 46 6 41Q-3 30 12 31Z');g.stroke(p);g.fill(p)
   }),[0,0,0],0)
   return {ch,m,s,radio,note}
  })
  const welcome=plane(3.06,1.04,tex(4.59,1.56,({g,W,H})=>{
   g.fillStyle='#221e20';g.beginPath();g.roundRect(0,0,W,H-30,43);g.fill()
   g.fill(new Path2D('M78 128L71 171L133 127Z'))
   g.fillStyle='#fff7dd';g.font='900 39px Nunito, sans-serif';g.textAlign='center'
   g.fillText('You may enter.',W/2,58);g.fillText('He will see you now.',W/2,107)
  }),[2.5,1.55,-1.97],0)
  const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)}
  function reception(t,dt){
   const f=smooth((t-4.85)/1.18)
   rug.visible=f>0;roll.visible=f>0&&f<1
   rug.scale.y=f;rug.position.z=-3.56+1.325*f
   roll.position.z=-3.56+2.65*f;roll.scale.y=roll.scale.z=1-.8*f
   welcome.visible=t>=6.18&&t<9.7
   R.boombox=t>3.72
   for(const a of crew){
    const {s,m,radio,note}=a,u=smooth((t-3.99-(s+1)*.095)/1.23)
    m.visible=radio.visible=note.visible=u>0
    if(!m.visible)continue
    const beat=t*9.42+s*.18
    m.position.set(2.5+s*(.24+.81*u),.24*(1-u),-3.51+1.17*u)
    rigUpdate(a,dt,s<0&&welcome.visible,s*(1-u),1,u<1)
    m.scale.setScalar(1.24)
    radio.scale.setScalar(.72);radio.position.copy(m.position);radio.position.x+=s*.22;radio.position.y+=.185+.023*Math.sin(beat);radio.position.z+=.14
    radio.rotation.z=Math.sin(beat)*.071
    note.position.copy(radio.position);note.position.x+=s*.31;note.position.y+=.29+.33*(t%1)
    note.rotation.z=s*.24;note.scale.setScalar(.9*Math.sin(Math.PI*(t%1)))
   }
   fog.forEach((p,i)=>{
    const a=(t-3.42-i*.119)/1.64
    p.visible=a>=0&&a<1
    if(!p.visible)return
    p.position.set(2.5+(i%2?1:-1)*(.14+(1.12+i%3*.44)*a),.37+a*(.36+i%4*.19),-3.48+a*.87)
    p.scale.setScalar(.48+a);p.material.opacity=.72*Math.sin(Math.PI*a)
   })
  }
  let arrival=0,departure=0
  const badge=R.train.children.find(m=>m.position.z>0&&m!==royal)
  R.resetService=()=>{arrival=departure=0;R.boardable=false;reception(0,0)}
  R.advance=dt=>{
   R.trainT=(R.trainT+dt)%22
   const called=!!globalThis.BLOCK_STORY?.trainCalled
   if(called){
    arrival+=dt;departure=0
   }else if(arrival){
    departure+=dt
    if(departure>=4){R.resetService();R.trainT=13}
   }
   royal.visible=arrival>0
   badge.visible=!royal.visible
   const t=Math.min(1,arrival/3.25),slide=Math.max(0,(Math.min(4,arrival)-3.25-departure)/.75)
   halves.forEach((door,i)=>door.position.x=(i?1:-1)*(.355+.71*slide*slide*(3-2*slide)))
   reception(called?arrival:0,dt)
   R.boardable=called&&arrival>=7.85
   const leaving=Math.max(0,departure-.75)/3.25
   R.train.position.x=royal.visible?2.5-23*(1-t)**2+19*leaving**2:position(R.trainT)
   R.returnTrain.position.x=-position((R.trainT+8)%22)
  }
  R.advance(0)
  R.cutaway=()=>{
   const x=cam.position.x-INTERIOR.O.x,z=cam.position.z-INTERIOR.O.z
   for(const car of [R.train,R.returnTrain])car.visible=z*Math.sign(car.position.z)<edge&&Math.abs(car.position.x)<w/2+5.25
   stairs.visible=exit.visible=x<10.35
   const dx=P.x-cam.position.x,dz=P.z-cam.position.z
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
