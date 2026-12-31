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
 // The original clouds have a low, almost level shelf and one tall billow.
 lathe(g,milk,[[-4.4,0,0],[-4,13,7],[-3,17,9],[0,18,9],[2,15,8],[3,0,0]])
 for(const [x,y,r] of [[-14.6,-.4,3.4],[-9,3.06,5.6],[0,6.98,7.5],[8.6,3,4.8],[14,-.1,4]])
  ball(g,milk,x,y,0,r,r,r*.95,18)
 for(const dir of [-1,1]){
  rope(g,ink,.46,[[-11,-1.1,dir*8.25],[-8,-1.55,dir*9.1],[-5,-1.86,dir*9.1]],true)
  rope(g,ink,.43,[[-3,-1.96,dir*9.3],[-1,-2.16,dir*9.4]])
 }
}
function mountain(){
 const p=group(null,'Mountain Guy')
 for(const side of [-1,1]){
  const foot=group(p,'Footing',0,0,-side*6.5)
  rod(foot,milk,4.05,[side*19.5,26,0],[side*19.5,120,0])
  const boot=group(foot,side===1?'Left high-top':'Right high-top',side*19.5,0,0)
  boot.rotation.y=.095*side
  lathe(boot,milk,[[0,0,0,5],[.9,17.2,24.7,5],[7,17.9,25.5,5],[12,17.6,25,5],[16,16.4,23.1,4.1],[19,15,20.3,3.6],[22,12.9,16.8,2],[24,11.5,13,0],[34.5,11.2,11.8,0],[36,0,0]])
  lathe(boot,ink,[[6.4,18.18,25.82,5],[7.85,18.18,25.82,5]])
  // Arched toe seam wraps onto both sides of the cap.
  rope(boot,ink,.56,[[-13.4,8.8,22.4],[-10,11.6,25.7],[-6.2,14.1,27.8],[0,15.4,28.1],[6.2,14.1,27.8],[10,11.6,25.7],[13.4,8.8,22.4]],true)
  for(const dir of [-1,1]){
   const knot=dir*side
   rope(boot,ink,.78,[[0,28,13],[5*knot,29.7,12.7],[8*knot,33,10.7],[7.2*knot,35,10.7],[4*knot,34.6,12.7],[0,28,13],[5.5*knot,21.9,18.9]],true)
  }
  rope(boot,ink,.79,[[-5,23.4,17.7],[5,22,19.8]])
  rope(boot,ink,.79,[[-5,21,21.2],[2,19,24.2]])
  const badge=group(boot,'Smiley patch',side*13.34,21,-3)
  badge.rotation.set(0,side*1.69,side*.38,'ZYX')
  ball(badge,milk,0,0,0,5.4,6.2,1.6)
  ring(badge,ink,0,0,1.6,5.15,.66).scale.y=1.16
  for(const j of [-1,1])ball(badge,ink,1.55*j,1.4,1.85,.75,1,.65,10)
  rope(badge,ink,.6,[[-2.65,-.45,1.91],[0,-2.4,1.93],[2.65,-.45,1.91]],true)
 }
 const body=group(p,'Ridge')
 // Keep the hand-cut hem asymmetric. Each zigzag sits on the surface
 // of the mountain rather than on a separate flat layer.
 const aspect=.72
 const radius=y=>2+(230-y)*.485
 const hem=[89,106,92,112,98,112,92,106,89,106,92,112,98,112,92,106]
 const angles=[0,15,30,47,90,133,150,165,180,195,210,227,270,313,330,345]
 const edge=angles.map((a,i)=>[sin(a*PI/180)*radius(hem[i]),hem[i],cos(a*PI/180)*radius(hem[i])*aspect])
 skin(body,milk,[0,1,2,3,4,5,6,7,8],(r,t,i)=>{
  const j=Math.floor(i/4),f=(i%4)/4
  const e=edge[j],d=edge[(j+1)%16]
  const a=(angles[j]+((angles[j+1]||360)-angles[j])*f)*PI/180
  if(r===0)return [e[0]+(d[0]-e[0])*f, e[1]+(d[1]-e[1])*f,0]
  if(r===1)return e.map((v,k)=>v+(d[k]-v)*f)
  const y=[0,0,144,160,180,211,228.5,230.6,231.3][r]
  const rad=r===8?.01:r===7?1.95:radius(y)
  return [rad*sin(a),y,rad*cos(a)*aspect]
 },64)
 for(const side of [-1,1]){
  const depth=aspect*sqrt(radius(164)**2-7.25**2)
  const eye=ball(body,ink,side*7.25,164,depth+1.22,3.7,8.15,3.3)
  eye.userData.eye=side
 }
 const surface=(a,y)=>[(radius(y)+.37)*sin(a),y,(radius(y)+.37)*cos(a)*aspect]
 const snow=[]
 for(let k=0;k<=96;k++){
  const a=k*TAU/96,y=182.5+9.5*abs(((k/6)%2)-1)
  snow.push(surface(a,y))
 }
 for(let i=1;i<snow.length;i++)rod(body,ink,.91,snow[i-1],snow[i],.91,6)
 for(const [a,y,h] of [[-1.30,115,15],[-1.13,120,2.6],[-1.27,185,24],[1.25,136,12]]){
  rope(body,cocoa,.42,[surface(a,y),surface(a,y+h)])
 }
 const tree=group(p,'Evergreen',-39,158,0)
 tree.rotation.z=.77
 rod(tree,ink,1.05,[0,-2,0],[0,17,0])
 for(let j=0;j<3;j++){
  const r=10.5-j*2.5,y=3+5.65*j
  rod(tree,0x7d9f51,r,[0,y,0],[0,y+10.4,0],.13,16)
  ring(tree,ink,0,y,0,r,.54,PI/2)
 }
 tree.children.forEach(m=>m.userData.ridgeFeature='tree')
 body.children.forEach(m=>{if(!m.userData.eye)m.userData.ridgeFeature='hem'})
 cloud(p,-30,217,-10,.65);cloud(p,33,202,19,1.02)
 return p
}
function pigeon(){
 const p=group(null,'Pigeon')
 // Crowned pigeon, saved Stand. Y is the traced height above the ground.
 const paper=0xfff9ea,wingPaper=0xede9df,coal=0x474345,bill=0xed8139,marigold=0xf2b840
 for(const s of [-1,1]){
  const z=-s*8.7
  rod(p,ink,1.85,[21.7*s,4,z],[21.7*s,38,z])
  const foot=group(p,'Foot',21.7*s,0,z)
  foot.rotation.y=s*.10
  accent(lathe(foot,marigold,[[0,0,0,4],[0,9.4,13,4],[1.4,9.8,13.9,5],[3.4,9.3,11.5,3.3],[6.7,7.2,8,.3],[8.2,4.4,5,-1],[8.6,0,0,-1]],22),-6)
 }
 const tail=group(p,'Tail')
 // Deliberately asymmetric like the little rectangular feather in the drawing.
 tail.rotation.y=-Math.PI/2
 accent(poly(tail,coal,[[-51,86],[-68,86],[-73,66],[-95,39],[-81,27],[-51,53]],28,0,0,0,.65),-7)
 // The breast and back have different slopes. Carry the neck colors over
 // the curved sections so they drop slightly lower between the shoulders.
 const torso=[[26,0,0,1],[27.2,17,22,0],[30,32,39,-1],[34,43,50,-.5],[39,51,60,0],[47,56,66,1],[56,59.1,70,1.2],[66,60.2,72,1.3],[78,58.1,72,1.4],[90,54.2,67.4,2.8],[101,48,58,6],[112,41,46.5,11],[116.7,34.5,37,15],[124,29.8,30.5,18],[134,24,25.3,19],[145,22,22.5,19],[152,24.4,24.6,19],[162,25.5,25.6,19],[170,24.1,24,19],[178,19.4,19.8,19],[185,10,10,19],[187,0,0,19]]
 function section(rows,color){
  return skin(p,color,rows,([y,x,z,d],a)=>{
   const bend=(y>=124&&y<=145)?5.5:0
   return [x*sin(a),y-bend*(.43+.57*cos(a)**2),d+z*cos(a)]
  },40)
 }
 section(torso.slice(0,14),paper)
 section(torso.slice(13,15),0xd8b6c3)
 section(torso.slice(14,16),0x86b2a6)
 section(torso.slice(15),paper).name='Head'
 for(const side of [-1,1]){
  const wing=group(p,'Folded wing',side*52,82,-10)
  wing.rotation.x=1.03;wing.rotation.z=.135*side
  // The tip drops back. Each stripe follows a curved cross-section from
  // the leading edge down to the feather tips, including the underside.
  const undo=wing.quaternion.clone().invert()
  const quills=[
   [-74,71,-74,71,74,0],[-69,79,-70,65,71,3],[-63,88,-61,61,68,5],
   [-57,94,-48,60,65,7],[-52,99,-37,60,63,9],[-47,104,-27,61,61,10],
   [-42,108,-18,63,59,11],[-36,111,-10,66,57,12],[-31,114,-4,70,56,12],
   [-26,116,2,74,55,12],[-18,117,7,80,54,11],[-9,117,10,87,53,10],
   [0,115,12,96,52,9],[7,112,12,101,51,7],[11,108,11,108,50,0]
  ]
  for(const [i,j,c] of [[0,3,wingPaper],[3,5,coal],[5,8,wingPaper],[8,10,coal],[10,14,wingPaper]]){
   accent(skin(wing,c,quills.slice(i,j+1),([z0,y0,z1,y1,x,r],a)=>{
    const u=(1-cos(a))*.5
    const y=y0+(y1-y0)*u-2*sin(a)**2*r/12
    const z=z0+(z1-z0)*u-3.4*sin(a)**2*r/12+Math.max(0,-z0-42)*.04
    const lateral=Math.min(x, 49+(z0+74)*.6)+sin(a)*r+u*Math.min(r,2)
    return new T.Vector3(side*(lateral-52),y-82,z+10).applyQuaternion(undo).toArray()
   },30),-1)
  }
  const eye=ball(p,ink,side*9.8,162.6,42,5.0,6.5,2.6);eye.rotation.y=side*.405;eye.userData.eye=side
 }
 const beak=group(p,'Orange bill',0,151.9,41.4)
 const corners=[[-10.3,0,0],[-5.5,3.8,1.45],[0,5.2,1.8],[5.5,3.8,1.45],[10.3,0,0],[0,-11.4,1.2]]
 const billMesh=skin(beak,bill,[0,1],(u,a,i)=>u?[0,4.9,18.2]:corners[i],6)
 accent(billMesh,-9)
 // A raised center point keeps the three-peak silhouette as the head turns.
 const crown=group(p,'Crown',-3.8,181.6,17)
 crown.rotation.z=.15
 accent(skin(crown,marigold,[0,1,2,3,4],(u,a,i)=>{
  const x=sin(a),z=cos(a)
  if(u===0)return [0,1,0]
  if(u===1)return [16.8*x,.8+2*z*z,16.8*z]
  if(u===2)return [24.8*x,26-11*Math.abs(sin(2*a)),24.8*z]
  if(u===3)return [11*x,16.2,11*z]
  return [0,32.2,0]
 },32),-2)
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
 const b=group(p,'Groceries',84,31,30)
 b.rotation.y=-.38
 b.rotation.z=-.075
 const kraft=0xe0a763,fold=0xb57d4c
 for(const j of [-1,1]){
  poly(b,kraft,[[-19,0],[19,0],[21,51],[14,50],[9,52],[0,50],[-7,52],[-14,50],[-21,51]],2.4,0,0,15*j)
  const side=poly(b,fold,[[-15,0],[15,0],[15,51],[-15,51]],2,19*j,0,0)
  side.rotation.z=-j*.039;side.rotation.y=PI/2;side.rotation.order="ZXY"
  rope(b,cocoa,.8,[[j*19.65,2,-10],[j*20.5,11,0],[j*22.1,47,0]])
  rope(b,ink,1.58,[[-12,43,16*j],[-13,59,15*j],[-10,72,9*j+3],[-3,75,3*j],[6,73,6*j],[12,60,13*j],[12,43,16*j]],true)
 }
 poly(b,kraft,[[-19,-15],[19,-15],[19,15],[-19,15]],2).rotation.x=-PI/2
 const bread=group(b,'Baguette',10,47,-7.2)
 bread.rotation.z=-.26;bread.rotation.x=-.24
 lathe(bread,0xe8a14a,[[-13,7],[0,10],[36,10],[48,8],[52,5.5],[54,0]],20)
 for(let j=0;j<3;j++){
  const y=11+13*j
  for(const side of [-1,1])rope(bread,ink,.85,[[-7,y+2,7.4*side],[-3,y,9.7*side],[2,y,10*side],[7,y+4,7.5*side]],true)
 }
 for(let i=0;i<5;i++){
  const x=-10+(i-2)*5
  ball(b,i%2?0x90b264:0x7e9d56,x,56+5*sin(i*2),-3+6*cos(i*2),7,12,6,16).rotation.z=(2-i)*.43
 }
 flower(b,0,25,16.3,.77,.27)
 flower(b,0,25,-16.3,.77,-.27).rotation.y=PI
}

// Drape one scalloped panel on the coat. Its silhouette supplies the ink
// so a second traced edge never separates from the collar during a turn.
function collar(coat,rows,t=0){
 const sections=Array.from({length:49},(_,i)=>i/24-1)
 const steps=16,top=rows[rows.length-2][0]
 const panel=skin(coat,milk,sections,(u,angle,i)=>{
  const bottom=149+5*t-(46-7*t)*abs(u)+(59-12*t)*u*u
  const y=bottom+(top-bottom)*Math.min(i,steps)/steps
  const j=rows.findIndex(([h])=>h>=y)
  const [h,r,d]=rows[j-1],[h2,r2,d2]=rows[j]
  const f=(y-h)/(h2-h),width=r+f*(r2-r),depth=d+f*(d2-d)
  const x=u*Math.min(29.5-t*4,width*.96)
  // Close each section inside the coat, behind the visible surface.
  return [x,y,depth*sqrt(1-(x/width)**2)+(i>steps?-3:1.35)]
 },steps+2)
 panel.name='Collar'
 accent(panel,-7)
}
function bloom(){
 const p=group(null,'Mrs. Bloom')
 for(const s of [-1,1]){
  rod(p,milk,4.65,[20*s,20,0],[20*s,102,0])
  shoe(p,s,20*s,.835)
  const high=p.children[p.children.length-1]
  high.scale.x=.96;high.rotation.y=s*.42
 }
 // A fluted petticoat sits under the curved hem. The bottom rim stays
 // scalloped in side views and its edges overlap the two shins.
 const skirt=group(p,'Skirt')
 skin(skirt,milk,[[0,82],[52,76.5],[56,85],[0,92]],([r,y],a)=>{
  const drop=y===76.5?7*sqrt(abs(cos(PI*2.5*sin(a))))+2.6*abs(sin(a))**2:0
  return [r*sin(a),y-drop,r*.675*cos(a)]
 },96)
 const coat=group(p,'Coat')
 const rows=[[85,0],[85,64],[93,59],[125,46],[153,39],[161,34],[168,22],[169,0]].map(([y,r])=>[y,r,r*.674])
 skin(coat,milk,rows,([y,r,d],a)=>
  [r*sin(a),y+(y<94?4*sin(a)**2:0),d*cos(a)],56)
 collar(coat,rows)
 rope(coat,ink,1.48,Array.from({length:48},(_,i)=>{let a=TAU*i/48;return [64*sin(a),85+4*sin(a)**2,43.4*cos(a)]}),true,true)
 for(const y of [99,116,133])ball(coat,ink,0,y,39-(y-94)*.25,3.15,3.35,2.5,12)
 for(const s of [-1,1]){
  rope(coat,ink,.6,[[s*49,101,19.7],[s*46,110,19.2]])
  const sleeve=group(p,'Sleeve',s*40,151,s===1?2:0)
  sleeve.rotation.z=s*(s===1?.65:.505)
  sleeve.rotation.x=s===1?-.35:.36
  accent(lathe(sleeve,milk,[[-40,0],[-40,14],[-36,14],[-12,13.3],[2,12.7],[9,9.5],[13,5],[14,0]],24),-4)
  accent(lathe(sleeve,ink,[[-34,14.4],[-32.8,14.4]],24),-4)
  accent(rope(sleeve,ink,.65,[[-s*10,-26,10],[-s*4,-27,13.2]]),-4)
  poly(p,ink,[[0,0],[11*s,10],[14*s,6],[14*s,-4],[12*s,-8],[0,0]],4,0,117,-38)
  rod(p,ink,1.2,[0,117,-37],[s*7,104,-40])
  rope(p,ink,.93,[[0,117,-36],[s*21,118,-32],[s*35,121,-24],[s*44,123,-15]],true)
 }
 rod(p,milk,5.3,[-56,119,-12],[-65,105,-20])
 hand(p,-1,-64,106,-20).rotation.set(.21,-.54,-.45)
 // The grocery handle passes through an outside grip. Keep the wrist
 // free of an interior outline, even while the bag sways.
 rod(p,milk,5.9,[61,125,11],[79,108.5,29])
 const grip=group(p,'Bag grip',84,105,30)
 ball(grip,milk,0,0,0,10,9,8.8)
 for(let j=-1;j<=1;j++)ball(grip,milk,j*4.9,j*2.2-5,1,4.8,5.2,6.7)
 ball(grip,milk,7,5,1,5.1,4.6,6)
 bag(p)
 const head=group(p,'Head',0,202,1)
 accent(ball(head,milk,0,0,3,45,42,39,36),-5)
 const hair=group(head,'Hair')
 // Sweep curls over the brow, around both ears and below the nape.
 const meridians=Array.from({length:23},(_,i)=>Math.min(i/21,1))
 accent(skin(hair,milk,meridians,(u,a,i,j)=>{
  if(j===22)return [0,10,-12]
  const edge=cos(a),top=62,base=-39+60*Math.pow((edge+1)/2,1.8)
  const curl=2.3*cos(9*a+.6)+1.3*sin(15*a)
  const t=u*(1.93+.276*(1-edge)),r=sin(t)
  const d=(1-cos(t))/(1-cos(1.93+.276*(1-edge)))
  return [r*sin(a)*(55+curl),top-(top-base)*d+curl*u,-10+r*cos(a)*(49+curl)]
 },72),-9)
 const bun=group(hair,'Bun',5,59,-24)
 accent(ball(bun,milk,-7,4,2,23,23,23,28),-8)
 accent(ball(bun,milk,17,-2,-1,21,20,21,28),-8)
 accent(ball(bun,milk,-22,-5,-2,15,16,17,22),-8)
 for(const s of [-1,1]){
  accent(ball(hair,milk,s*10,43,25,21,20,19,24),-9)
  accent(ball(hair,milk,s*33,37,20,19,17,19,24),-9)
  accent(ball(hair,milk,s*43,20,16,15,16,15,18),-9)
  accent(ball(hair,milk,s*46,9,10,10,11,13,18),-9)
  accent(ball(hair,milk,s*38,0,-26,18,22,23,24),-9)
  accent(ball(hair,milk,s*22,-14,-31,22,21,20,24),-9)
  ball(head,milk,44*s,-5,7,8.5,9,7.8,18)
  rod(head,ink,1.08,[47*s,-4,13],[50*s,-14,13])
  accent(ball(head,yellow,50*s,-14,13,6,7,5.7))
  const eye=ball(head,ink,s*20,-2,38.7,4.2,8,3.2)
  eye.rotation.y=s*.36;eye.userData.eye=s*.5
 }
 accent(ball(hair,milk,-1,-25,-36,17,15,14,18),-9)
 rope(hair,ink,.59,[[34,3,-50],[35,-3,-50],[32,-9,-51],[29,-11,-52]],true)
 rope(hair,ink,.6,[[21,-15,-53],[18,-19,-53],[13,-21,-53],[8,-21,-53]],true)
 const glasses=group(head,'Glasses',0,-3,44)
 glasses.rotation.z=-.026
 for(const s of [-1,1]){
  // Soft, wrapped lenses keep the rim visible in profile.
  const lens=(x,y)=>[x,y,-.0125*x*x]
  rope(glasses,ink,1.53,Array.from({length:20},(_,i)=>{
   const a=i*TAU/20
   return lens(20.8*s+18.6*cos(a),18.6*sin(a))
  }),true,true)
  rope(glasses,ink,1.5,[[39*s,3,-19],[44*s,4,-24],[48*s,4,-29],[46*s,-1,-35]],true)
  rope(glasses,ink,.58,[lens(20*s-11,-6),lens(20*s-7,-1)])
 }
 rope(glasses,ink,1.35,[[-3.4,2,0],[0,3,0],[3.4,2,0]],true)
 for(const s of [-1,1])rope(head,ink,1,[[0,-27,33.4],[4*s,-25.8,34.3],[8*s,-23,34.8]],true).userData.eye=s
 flower(head,-28,46.3,41,1.22,.33).rotation.y=-.34
 return p
}
return {mountain,pigeon,bloom}
}
