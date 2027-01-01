// Dimensions are measured from the approved standing views. +Z is forward.
// The group hierarchy keeps accessories independent from the drawings.
globalThis.StudyModels=function(T){
const {sin,cos,sqrt,PI,abs}=Math, TAU=PI*2
const milk=0xfff8e9, light=0xfffdf5, ink=0x2b211c, cocoa=0x5d4431, yellow=0xffca44
const point=([x,y,z])=>new T.Vector3(x,y,z)
function group(p,name,x=0,y=0,z=0){
 const g=new T.Group(); g.name=name;g.position.set(x,y,z);if(p)p.add(g);return g
}
let tag=1
function accent(m,label){m.userData.pen=label??++tag;return m}
const materials=new Map()
function mesh(p,geo,c,x=0,y=0,z=0){
 if(!materials.has(c))materials.set(c,new T.MeshBasicMaterial({color:c,side:T.DoubleSide}))
 const m=new T.Mesh(geo,materials.get(c));m.position.set(x,y,z);p.add(m);return m
}
function ball(p,c,x,y,z,rx,ry=rx,rz=rx,n=20){
 const m=mesh(p,new T.SphereGeometry(1,n,Math.max(7,n/2)),c,x,y,z);m.scale.set(rx,ry,rz);return m
}
function rope(p,c,r,path,smooth=false,closed=false){
 const points=path.map(point)
 const line=smooth?new T.CatmullRomCurve3(points,closed):new T.CurvePath()
 if(!smooth)for(let j=0;j<points.length-1+Number(closed);j++)line.add(new T.LineCurve3(points[j],points[(j+1)%points.length]))
 return mesh(p,new T.TubeGeometry(line,smooth?Math.max(13,path.length*3):Math.max(1,path.length-1),r,8,closed),c)
}
function rod(p,c,r,a,b,r2=r,n=12){
 const v=point(b).sub(point(a)),center=point(a).lerp(point(b),.5)
 const m=mesh(p,new T.CylinderGeometry(r2,r,v.length(),n),c,...center.toArray())
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
 return m
}
function ring(p,c,x,y,z,r,w,angle=0){
 const m=mesh(p,new T.TorusGeometry(r,w,8,40),c,x,y,z);m.rotation.x=angle;return m
}
function wafer(p,c,shape,depth,x=0,y=0,z=0,round=0){
 const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:round>0,bevelThickness:round,bevelSize:round,bevelSegments:2,curveSegments:8})
 return mesh(p,g.translate(0,0,-depth/2),c,x,y,z)
}
function poly(p,c,xy,depth,x=0,y=0,z=0,round=0){return wafer(p,c,new T.Shape(xy.map(a=>new T.Vector2(...a))),depth,x,y,z,round)}
function skin(p,c,rows,fn,n=32){
 const xyz=[],ids=[]
 rows.forEach((r,j)=>{
  for(let i=0;i<n;i++){
   xyz.push(...fn(r,TAU*i/n,i,j))
   const a=j*n+i,b=j*n+(i+1)%n
   if(j)ids.push(a-n,b-n,a,b-n,b,a)
  }
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setIndex(ids);g.computeVertexNormals()
 return mesh(p,g,c)
}
const lathe=(p,c,rows,n=32)=>skin(p,c,rows,([y,rx,rz=rx,z=0,x=0],t)=>[x+rx*sin(t),y,z+rz*cos(t)],n)
function shoe(parent,side,x,s=1){
 const p=group(parent,side===1?'Left high-top':'Right high-top',x,0,0)
 p.scale.setScalar(s);p.rotation.y=side*.088
 lathe(p,milk,[[0,.01,.01,6],[0,14.6,23,6],[2,16.3,24,6],[8,16.3,24,6],[11,16,23.6,6],[14,15.5,22,5],[17.5,14.8,18,2],[21,14.1,15,.5],[24,13.8,14,0],[30,14.4,14.4],[32,13,13],[32,0,0]])
 lathe(p,ink,[[7,16.6,24.3,6],[8.7,16.6,24.3,6]])
 lathe(p,cocoa,[[30.5,14.6,14.6],[32,14.6,14.6]])
 rope(p,ink,.64,[[-13,10,20],[-9,14,21.4],[0,15.6,21.6],[9,14,21.4],[13,10,20]],true)
 for(const dir of [-1,1]){
  rope(p,ink,.82,[[0,29,14],[dir*5,33,15],[dir*9,33.2,15],[dir*9.7,30,15],[dir*4.5,28.5,15.7],[0,29,14],[dir*6,23,15]],true)
  rope(p,ink,.72,[[dir*5,23,14.8],[-dir*5,21,15.6]])
 }
 ball(p,ink,0,29,15,1.7)
 const badge=group(p,'Smiley patch',side*14,20,-3)
 badge.rotation.y=side*1.78
 ball(badge,light,0,0,0,5.4,6.2,1.35)
 ring(badge,ink,0,0,.45,5.25,.74).scale.y=1.15
 for(const j of [-1,1])ball(badge,ink,1.48*j,1.58,1.28,.74,1,.4,10)
 rope(badge,ink,.68,[[-2.5,-.9,1.35],[0,-2.8,1.37],[2.5,-.9,1.35]],true)
}
function cloud(p,x,y,z,s){
 const g=group(p,'Cloud',x,y,z);g.scale.setScalar(s)

 for(const [dx,dy,r] of [[-13,1,8],[-5,6,8.5],[3,7,10],[13,1,8]])ball(g,light,dx,dy,0,r,r*.9,r,18)
 ball(g,light,0,-1,0,20,6,15,20)
 for(const j of [-1,1])ball(g,light,j*2,1,j*9,8,6.7,7,18)

}
function mountain(){
 const p=group(null,'Mountain Guy')
 for(const side of [-1,1]){
  // A short stagger keeps both ankles and boots readable in profile.
  const foot=group(p,'Footing',0,0,-side*6.25)
  rod(foot,milk,3.9,[side*18.7,24,0],[side*18.7,120,0])
  shoe(foot,side,side*18.7,1.06)
 }
 const body=group(p,'Ridge')
 // Sixteen alternating rock points run around an elliptical tent. A
 // separate serrated snowcap seam follows the same surface.
 function contour(r,t,i){
  const u=abs(((i/3+1)%2)-1)
  const radius=r[0]-r[3]*u
  return [radius*sin(t),r[1]+r[2]*u,radius*cos(t)*.78]
 }
 skin(body,milk,[[0,108,0,0],[31,98,9,4],[70,89,18,7],[71,90,18,7],[70,93,18,7],[28,179,0,0],[5,226,0,0],[2.7,230,0,0],[.1,231.3,0,0]],contour,48)
 const peak=231.5
 const at=(x,y,f=1)=>[x,y,f*.78*sqrt(Math.max(0,(28+(179-y)*42/86)**2-x*x))]
 for(const side of [-1,1]){
  const pos=at(7.6*side,164)
  const eye=ball(body,ink,...pos,3.75,8,3.45);eye.rotation.x=-.33;eye.userData.eye=side
  for(const x of [-1,1])rope(body,0xae997e,.65,[[28.5*side,119,x*40.2],[33*side,111,x*41.7]],false)
 }
 const snow=[]
 for(let k=0;k<=64;k++){
  const a=k*TAU/64,y=182+8*abs(((k/4)%2)-1),r=28-(y-179)*23/47+.7
  snow.push([r*sin(a),y,.78*r*cos(a)])
 }
 for(let i=1;i<snow.length;i++)rod(body,ink,.83,snow[i-1],snow[i],.83,6)
 const tree=group(p,'Evergreen',-41,151,-5)
 tree.rotation.set(0,-.79,1.11,'YXZ')
 rod(tree,cocoa,1.9,[0,-3,0],[0,21,0])
 for(let j=0;j<3;j++)rod(tree,[0x536f3c,0x6e914b,0x86a75a][j],10.3-j*1.9,[0,8.5+7*j,0],[0,19.5+7*j,0],.28,12)
 cloud(p,-36,216,-13,.62);cloud(p,37,200,11,.84)
 return p
}
function pigeon(){
 const p=group(null,'Pigeon')
 const charcoal=0x51494b,bill=0xf38638
 for(const s of [-1,1]){
  rod(p,ink,2.35,[19*s,4,1],[19*s,39,1])
  const foot=group(p,'Foot',19*s,0,1)
  foot.rotation.y=s*.18
  accent(lathe(foot,yellow,[[0,0,0,8],[0,9,14.5,8],[2.1,9.6,15.3,8],[5,9,14,6],[8,5,8,2],[8.8,0,0,1]],18),-6)
 }
 const tail=group(p,'Tail')
 // Tuck the tip above the belly line. The upper fan follows the back.
 tail.rotation.y=-Math.PI/2
 poly(tail,charcoal,[[-51,84],[-61,73],[-65,59],[-72,53],[-89,39],[-76,26],[-43,47],[-37,78]],27,0,0,0,1)
 // A pear-shaped breast, color bands that run all the way round the neck.
 const torso=[[23,0,0,0],[23.7,26,32,0],[27,39,46,0],[34,50,57,0],[45,57,62,0],[58,60,63,1],[72,59,60,3],[88,54,54,6],[106,43,45,10],[115,37,39,12],[126,31,33,14],[136,29,29.5,15],[148,29.5,31,15],[158,32,32,15],[170,31,31,15],[181,25,25,14],[188,15,15,14],[191,0,0,14]]
 lathe(p,milk,torso.slice(0,10),40)
 lathe(p,0xdfb7c2,torso.slice(9,11),40);lathe(p,0x88bbb6,torso.slice(10,12),40)
 lathe(p,milk,torso.slice(11),40)
 for(const side of [-1,1]){
  // Rounded, tapering wings lie on the moving shoulder, not on a decal.
  const wing=group(p,'Folded wing',side*52,82,-10)
  wing.rotation.x=1.03
  wing.rotation.z=.135*side
  const a=[[-54,0,0],[-51,6,11],[-42,9,19],[-31,11,24],[-20,12,27],[-9,12,28],[3,12,28],[14,12,27],[26,11,21],[33,9,15],[37,6,10],[39,0,0]]
  for(const [i,j,c] of [[0,3,0xf4f1e7],[3,4,charcoal],[4,6,0xf4f1e7],[6,7,charcoal],[7,11,0xf4f1e7]])accent(lathe(wing,c,a.slice(i,j+1),24),-1)
  const eye=ball(p,ink,side*12,160,44.3,5.1,6.7,2.2);eye.rotation.y=side*.42;eye.userData.eye=side
 }
 const beak=group(p,'Orange bill',0,151,44)
 const w=10
 const verts=[[-w,0,0],[0,8,0],[w,0,0],[0,-8,0],[0,-1,19]]
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([0,1,4,1,2,4,2,3,4,3,0,4].flatMap(i=>verts[i]),3))
 g.computeVertexNormals();mesh(beak,g,bill)
 for(const v of [0,2])rod(beak,ink,.68,verts[v],verts[4])
 const crown=group(p,'Crown',-3,184,13)
 crown.rotation.z=.15
 accent(skin(crown,yellow,[0,1],(u,a,i)=>{
  const tooth=i%2===0,peak=i===0?29:22
  const r=u?(tooth?28:21):17
  return [r*sin(a),u?(tooth?peak:11):0,r*cos(a)]
 },12),-2)
 accent(lathe(crown,0xe4a12d,[[-2,0],[-2,17.5],[2,18.8],[3,0]],24),-2)
 return p
}
function flower(p,x,y,z,s,ang=0){
 const g=group(p,'Daisy',x,y,z)
 g.rotation.z=ang;g.scale.setScalar(s)
 for(let j=0;j<5;j++){
  const a=j*TAU/5
  accent(ball(g,light,10.8*sin(a),10.8*cos(a),0,6.75,9.6,3.7,16),-3).rotation.z=-a
 }
 accent(ball(g,yellow,0,0,4,6.5,6.5,3.4))
 return g
}
function hand(p,s,x,y,z){
 // Hand silhouette from the shared Animation Lab open palm.
 const shape=new T.Shape()
 shape.moveTo(-4.7,4);shape.bezierCurveTo(-5,1,-9,-1,-9,-7)
 shape.bezierCurveTo(-9,-11,-6.8,-14,-4.6,-12)
 shape.quadraticCurveTo(-2.3,-16.8,.7,-13)
 shape.quadraticCurveTo(5.5,-15,6,-9)
 shape.lineTo(6,-6);shape.bezierCurveTo(9,-10,14,-6,11,-2)
 shape.quadraticCurveTo(10,0,7,2);shape.lineTo(4.7,5)
 const h=group(p,'Hand',x,y,z);h.scale.x=-s
 wafer(h,milk,shape,6,0,0,0,.8)
 for(const dir of [-1,1])for(const dx of [-4.3,1])rope(h,ink,.65,[[dx,-12,4*dir],[dx-.7,-10,4*dir],[dx-.4,-7,4*dir]],true)
 return h
}
function bag(p){
 const b=group(p,'Groceries',78,36,8)
 b.rotation.z=-.04
 const kraft=0xe6ad70,fold=0xb67b4f
 for(const j of [-1,1]){
  poly(b,kraft,[[-19,0],[19,0],[21,51],[14,50],[9,52],[0,50],[-7,52],[-14,50],[-21,51]],2.4,0,0,15*j)
  const side=poly(b,fold,[[-15,0],[15,0],[15,51],[-15,51]],2,19*j,0,0)
  side.rotation.z=-j*.039;side.rotation.y=PI/2;side.rotation.order="ZXY"
  rope(b,cocoa,.8,[[j*19.65,2,-10],[j*20.5,11,0],[j*22.1,47,0]])
  rope(b,ink,1.58,[[-12,43,16*j],[-13,59,15*j],[-10,72,9*j+3],[-3,75,3*j+4],[6,73,6*j+4],[12,60,13*j],[12,43,16*j]],true)
 }
 poly(b,kraft,[[-19,-15],[19,-15],[19,15],[-19,15]],2).rotation.x=-PI/2
 const bread=group(b,'Baguette',10,47,-7.2)
 bread.rotation.z=-.29;bread.rotation.x=-.405
 lathe(bread,0xe8a14a,[[-13,7],[0,10],[36,10],[48,8],[52,5.5],[54,0]],20)
 for(let j=0;j<3;j++){
  const y=11+13*j
  rope(bread,0xffdc8c,1.67,[[-6,y,7.5],[-2,y+1,9],[2,y+3,9.65],[6,y+6,7.4]],true)
  rope(bread,cocoa,.75,[[-6,y-1,8],[-2,y,10],[2,y+2,10.1],[6,y+5,7.8]],true)
 }
 for(let i=0;i<5;i++){
  const x=-10+(i-2)*5
  ball(b,i%2?0x90b264:0x7e9d56,x,56+5*sin(i*2),-3+6*cos(i*2),7,12,6,16).rotation.z=(2-i)*.43
 }
 flower(b,0,25,16.3,.66,.27)
}
function bloom(){
 const p=group(null,'Mrs. Bloom')
 for(const s of [-1,1]){
  rod(p,milk,4.6,[20*s,20,0],[20*s,106,0])
  shoe(p,s,20*s,.89)
 }
 // Scalloped underskirt and coat, collar and a tied bow at the back.
 skin(p,light,[[.03,77],[50,77],[51,89],[0,89]],([r,y],a)=>[r*sin(a),y+(y===77?6*(1-cos(12*a)):0),r*.78*cos(a)],72)
 lathe(p,milk,[[85,0,0],[85,55,42],[87,57,44],[93,56,44],[124,46,36],[151,40,30],[160,36.5,28],[166,25,22],[167,0,0]])
 lathe(p,cocoa,[[91,56.7,44.8],[92.4,56.6,44.7]])
 for(const y of [103,119,135])ball(p,ink,0,y,43-(y-94)*.24,3.1,3.1,2.4,12)
 for(const s of [-1,1]){
  accent(ball(p,light,s*13.8,157,27,14,11,5.2)).rotation.z=-s*.32
  const sleeve=group(p,'Sleeve',s*34.5,151,1)
  sleeve.rotation.z=s*.53
  if(s<0)rod(sleeve,milk,6,[0,-32,0],[0,-49,5])
  const handX=s*60,handY=108
  hand(p,s,handX,handY,6).rotation.z=s*.42
  accent(lathe(sleeve,milk,[[-37,0],[-37,15],[-34,15],[-31,15.2],[-3,14.5],[6,12.4],[11,8],[14,0]],22),-4)
  accent(lathe(sleeve,cocoa,[[-32,15.5],[-30.7,15.45]],22),-4)
  poly(p,ink,[[0,0],[12*s,8],[12*s,-6],[0,0]],4,0,124,-36)
  rod(p,ink,1.2,[0,124,-37],[s*6,113,-40])
  rope(p,cocoa,.92,[[0,124,-37],[s*21,122,-33],[s*35,125,-24.1],[s*43,125,-13]],true)
 }
 // Bag-side arm reaches around the handles.
 const hands=p.children.filter(a=>a.name==='Hand'),h=hands[1]
 h.position.set(72,116.5,12.5);h.rotation.z=.82;h.rotation.y=.1
 rod(p,milk,6.1,[51,122,1],[72,116.5,12.5])
 bag(p)
 const head=group(p,'Head',0,204,1)
 accent(ball(head,milk,0,-1,1,45,41,39,32),-5)
 const hair=group(head,'Hair')
 ball(hair,milk,0,15,-12,50,45,39,32)
 for(let i=0;i<13;i++){
  const a=i*TAU/13
  ball(hair,milk,sin(a)*40,15+35*cos(a),-13,14,14,19,16)
 }
 accent(ball(hair,milk,0,57,-18,34,25,28,24),-8)
 for(let i=0;i<6;i++){
  const a=i*TAU/6
  accent(ball(hair,milk,22*sin(a),57+16*cos(a),-20,13,12,13,14),-8)
 }
 for(const s of [-1,1]){
  ball(hair,milk,14*s,35,16,25,17,16,20).rotation.z=-s*.18
  ball(hair,milk,33*s,27,14,19,15,16,20).rotation.z=-s*.44
  ball(hair,milk,44*s,16,9,11,14,11,18)
  ball(head,milk,44*s,-4,-1,7,9,7.8,16)
  rod(head,ink,1.15,[46*s,-4,2],[46*s,-14,3])
  accent(ball(head,yellow,46*s,-15,3,6))
  accent(ball(head,ink,s*19,-2,36.6,4,7.3,2.4),-5).rotation.y=s*.34
 }
 const glasses=group(head,'Glasses',0,-.85,39.8)
 for(const s of [-1,1]){
  ring(glasses,ink,19.8*s,0,0,17.1,1.41)
  rope(glasses,ink,1.35,[[37*s,2,0],[44*s,4,-12],[48*s,4,-31],[46*s,-1,-38]],true)
  rope(head,cocoa,.55,[[s*28,-4,31.8],[s*31,0,29.5]])
 }
 rope(glasses,ink,1.22,[[-3.4,2,0],[0,3,0],[3.4,2,0]],true)
 rope(head,ink,1.04,[[-6.2,-22,35.2],[0,-25,33.5],[6.2,-22,35.2]],true)
 flower(head,-29,40,33,1.09,.42).rotation.y=-.48
 return p
}
return {mountain,pigeon,bloom}
}
