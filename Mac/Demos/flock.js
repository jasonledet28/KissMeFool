// The 19 sidewalk birds and Cap Bird. Heights, pivots and feather colours
// use the 1.85x Bird Parts drawings, with the pavement at drawing y=395.
// Slot zero is the story Pigeon and stays in cast.js.
const syncFlock3=(()=>{
 const hidden=new Map(),pool=new Map(),sides=[-1,1]
 const blue=0x80aaba,sage=0xa5b596,sea=0xa9c4b6,apricot=0xe3a372
 const rust=0xd39e88,mist=0xb2c0d0,sun=0xf2ba4b,coral=0xe77c57
 // Kind, torso pivot, eye height & spacing, shoulder, plumage, spring.
 const profiles=[
  ['cap',93,177,13,105,paper,1.09],
  ['puff',102,126,21.25,102,sea,1.27],
  ['short',70,128,10.5,80,blue,1.06],
  ['block',102,126,18.5,102,apricot,.79],
  ['tall',63,141,7.75,72,sage,1.16],
  ['egg',102,126,18.5,102,mist,1.12],
  ['short',70,131,14.25,80,rust,.91],
  ['tall',63,146,7.75,72,sun,.94],
  ['egg',102,126,18.5,102,sea,1.035],
  ['tall',63,152,7.75,72,blue,1.04],
  ['block',94,118,18.5,94,apricot,.85],
  ['owl',102,126,21.25,102,sage,.74],
  ['tall',91,157,7.75,100,mist,1.12],
  ['short',70,118,10.5,82,rust,1.1],
  ['triangle',102,117,10.5,103,sun,.96],
  ['short',70,135,10.5,80,sea,1.18],
  ['egg',102,126,18.5,102,blue,.89],
  ['tall',63,130,7.75,76,apricot,1.015],
  ['short',70,139,10.5,80,sage,1.13],
  ['short',70,130,10.5,80,mist,1.06]
 ]
 // Each surface turns through the full circle. A row gives height, width
 // radius, depth radius and displacement towards the beak. Use the same
 // interpolated rings for the eye seats, chest printing and wing roots.
 function surface(p,col,rows,roundness=1,n=48){
  const rings=[]
  for(let j=1;j<rows.length;j++){
   const a=rows[max(j-2,0)],b=rows[j-1],c=rows[j],d=rows[min(j+1,rows.length-1)]
   for(let q=0;q<3;q++){
    const f=q/3
    rings.push([0,1,2,3].map(i=>{
     const v=b[i]||0,w=c[i]||0
     if(i===0)return mix(v,w,f)
     const tangent=(w-(a[i]||0))*(c[0]-b[0])/(c[0]-a[0])
     const next=((d[i]||0)-v)*(c[0]-b[0])/(d[0]-b[0])
     return mix(v,w,ease(f))+f*(1-f)*((1-f)*tangent-f*next)
    }))
   }
  }
  rings.push(rows.at(-1))
  const pos=[],idx=[],soft=x=>Math.sign(x)*abs(x)**roundness
  rings.forEach(([y,w,r,z=0],i)=>{
   for(let j=0;j<n;j++){
    const u=j*TAU/n
    pos.push(w*soft(sin(u)),y,z+r*soft(cos(u)))
    if(i){
     const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n
     idx.push(a,b,b+n,a,b+n,a+n)
    }
   }
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx)
  const mesh=add(p,new T.Mesh(geo,mat(col)))
  function ring(y){
   const i=max(1,rings.findIndex(row=>row[0]>=min(y,rows.at(-1)[0])))
   const a=rings[i-1],b=rings[i],u=clamp((y-a[0])/(b[0]-a[0]))
   return [mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3]||0,b[3]||0,u)]
  }
  function front(x,y){
   const [w,d,z]=ring(y)
   return z+d*max(0,1-(abs(x)/max(w,.001))**(2/roundness))**(roundness/2)
  }
  return {mesh,front,ring}
 }
 function ellipse(p,c,x,y,z,w,h,d){
  const o=add(p,new T.Mesh(new T.SphereGeometry(1,28,20),mat(c)),x,y,z)
  o.scale.set(w,h,d)
  return o
 }
 function panel(p,col,points,z,depth=6){
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  return add(p,new T.Mesh(new T.ExtrudeGeometry(shape,{depth,bevelThickness:1,bevelSize:.7,bevelSegments:3}),mat(col)),0,0,z-depth*.5)
 }
 function tag(p,id){p.userData.flock=id;return p}
 function plumage(p,k,kind,y){
  const lift=rows=>rows.map(([h,...row])=>[y+h,...row])
  switch(kind){
   case 'cap':return surface(p,paper,[[42,0,0],[44,17,14],[50,32,25],[62,42,33],[76,44,36],[96,38,32],[122,26,24],[141,21,20],[157,28,25],[175,34,31],[192,31,29],[203,18,18],[207,0,0]])
   case 'tall':case 'short':{
    const tall=kind==='tall',w=tall?42:50,d=tall?54:62,h=tall?31:38,upper=tall?27:26
    return surface(p,paper,lift([[-h,0,0],[-h*.9,w*.5,d*.5],[-h*.63,w*.83,d*.83],[-h*.27,w*.99,d*.99],[upper*.16,w*.98,d*.98],[upper*.66,w*.76,d*.76],[upper*.92,w*.46,d*.46],[upper,0,0]]))
   }
   case 'egg':
    if(k===8)return surface(p,paper,lift([[-72,0,0],[-69,26,22],[-62,45,39],[-48,54,47],[-29,57,51],[-7,56,50],[17,51,46],[38,44,40],[56,33,30],[68,18,16],[71,10,9],[72,0,0]]),1,72)
    return surface(p,paper,lift([[-70,0,0],[-68,25,21],[-60,45,40],[-42,55,48],[-16,56,51],[15,51,47],[41,41,39],[60,26,26],[68,14,14],[70,0,0]]))
   case 'block':{
    const h=k===3?70:62
    return surface(p,paper,lift([[-h,0,0],[4-h,38,34],[12-h,54,48],[22-h,56,50],[-12,55,49],[4,54,48],[15,53,47],[26,52,46],[h-26,52,46],[h-13,48,40],[h-4,34,30],[h,0,0]]),.66)
   }
   case 'triangle':return surface(p,paper,lift([[-72,0,0],[-70,34,32],[-65,59,55],[-63,61,57],[-61,60.3,56.3],[-48,54.8,51.2],[-16,41.6,39],[0,35,33],[16,28.4,27],[32,21.8,20.8],[59,10.7,10.3],[78,3,3],[80,0,0]]))
   case 'owl':return surface(p,paper,lift([[-70,0,0],[-67,20,19],[-52,44,40],[-30,60,55],[0,66,60],[28,61,55],[50,46,43],[66,24,23],[70,0,0]]))
   case 'puff':{
    const shape=surface(p,paper,lift([[-65,0,0],[-60,26,23],[-44,48,45],[-23,61,57],[0,65,61],[23,61,57],[44,48,45],[60,26,23],[65,0,0]]))
    for(let i=0;i<12;i++){
     const f=i*TAU/12
     ellipse(p,paper,52*sin(f),y+51*cos(f),0,23+1.6*sin(i*4),22+2*cos(i*4),37)
     // Carry the scallops over the breast and back, clear of the eyes.
     if(i===4||i===5)for(const s of sides)
      egg(p,paper,0,y+49*cos(f),s*51*sin(f),27,23,22,18)
    }
    return shape
   }
  }
 }
 function makeHead(p,k,kind,y,eyeY,torso){
  const tall=kind==='tall',jointed=tall||kind==='short'
  if(!jointed)return {node:p,skin:torso}
  const pivot=group(p,0,y,0),node=group(pivot,0,-y,0)
  pivot.name='Neck'
  const z=tall?28:17,r=tall?23:k===6?43:32
  const rows=[[y-12,0,0],[y,16,16,8]]
  const start=eyeY-.8*r
  if(start>y+10)rows.push([start,16,16,z*.86])
  for(const [u,w] of [[-.62,.78],[-.34,.94],[0,1],[.42,.91],[.76,.65],[.94,.34],[1,0]])
   rows.push([eyeY+r*u,w*r,w*r,z])
  return {node,pivot,skin:surface(node,paper,rows)}
 }
 function mark(p,skin,r,points){
  return path(p,ink,r,points.map(([x,y])=>V(x,y,skin.front(x,y)+.25)),max(16,points.length*2))
 }
 function breast(p,k,body,y,color){
  if(k===8){
   // Two continuous rows of scallops follow the egg around to the tail.
   for(const offset of [-3,-36]){
    const pts=[]
    for(let i=0;i<=144;i++){
     const angle=TAU*i/144,h=y+offset-8*abs(sin(angle*6))
     const [w,d]=body.ring(h)
     pts.push(V((w-.74)*sin(angle),h,(d-.74)*cos(angle)+max(0,cos(angle))*(body.front(w*sin(angle),h)-d*abs(cos(angle)))))
    }
    path(p,ink,1.36,pts,216)
   }
  }
  if(k===3){
   for(let j=0;j<4;j++){
    const pts=[]
    for(let i=0;i<=40;i++){
     const f=i/40
     pts.push([(f-.5)*108,y-(j*13+4-7*(f-.5)**2)])
    }
    mark(p,body,1.6,pts)
   }
  }
  if(k===5||k===14)for(const [x,h] of [[-17,5],[17,0],[-29,-24],[0,-28],[29,-22]]){
   const yy=y+h-(k===14?20:12),z=body.front(x,yy)
   const spot=group(p,x,yy,z)
   spot.rotation.y=k===14?Math.asin(x/body.ring(yy)[0]):x*.019
   spot.rotation.x=k===14?-.39:0
   if(k===14){
    spot.rotation.order='YXZ'
    spot.scale.z=.42
   }
   egg(spot,ink,0,0,0,6.9,7.4,2.4,20)
   egg(spot,color,0,0,1.92,4.3,4.9,1.5,20)
   if(k===14&&x){
    const rear=spot.clone()
    rear.position.z=-z
    rear.rotation.y=PI-spot.rotation.y
    p.add(rear)
   }
  }
  if(k===16){
   const bow=tag(group(p,0,y-16,body.front(0,y-16)+3),205)
   for(const side of sides){
    const loop=group(bow)
    loop.rotation.z=-side*PI/2
    // Gather the two loops at the knot, with a rounded fold in depth.
    surface(loop,coral,[[0,3,3],[8,6,5],[19,11,8],[22,12,7],[23,10,3],[23.5,0,0]],.64,20)
   }
   tag(egg(bow,sun,0,0,6,6.5,6.5,5),206)
  }
 }
 function millinery(p,k,y,color){
  const z=[0,4,7,9,12,17].includes(k)?(k?28:0):17
  const crest=group(p,0,y,z)
  crest.name='Headwear'
  if(k===0||k===2||k===19){
   const c=k===0?0x83acc2:k===2?sun:mist
   const cap=tag(group(crest,0,k===0?12:11,0),204)
   const dome=surface(cap,c,k?[[-1,0,0],[0,35,35],[12,34,34],[24,30,30],[32,24,24],[38,13,13],[39,0,0]]:
    [[-1,0,0],[0,34,35],[11,33,34],[23,29,30],[32,22,23],[38,13,14],[40,6,6],[40.5,0,0]])
   if(k===19){
    for(const s of sides)ellipse(cap,c,s*31,-12,1,8,19,16)
    ellipse(cap,c,0,0,0,35,4,35)
   }else{
    const peak=ellipse(cap,c,0,k?0:1,27,k?36:47,k?4.8:5.1,41)
    peak.rotation.x=k?.025:-.07
    if(k===2){
     tag(peak,205)
     peak.rotation.x=-.045
    }
    if(!k){
     tag(peak,205)
     peak.scale.set(48,5.25,44)
     ellipse(cap,c,0,41,0,4.1,3.4,4.1)
     // Rear cap opening follows the dome, with a narrow band below.
     const opening=tag(group(cap,0,0,-35.8),205)
     surface(opening,paper,[[0,12,3.2],[4,11,3.3],[8,8,3.4],[10,5,3.1],[11,0,0]],1,32)
     tag(ellipse(cap,c,0,.6,-35.2,14,1.55,2.4),206)
     const line=[]
     for(let i=0;i<39;i++)line.push([.15*(36-i),i])
     mark(cap,dome,1,line)
    }
   }
  }
  if(k===4){
   // Three tapered, swept quills. Their tips fan in depth as well as
   // across the brow, keeping a pointed crest when seen from the side.
   for(const [x,z,dx,dz,h] of [[-9,-5,-31,-22,35],[0,0,-10,0,46],[8,4,12,19,43]]){
    const vane=group(crest,x,10,z)
    const axis=V(dx,h,dz)
    vane.quaternion.setFromUnitVectors(V(0,1,0),axis.clone().normalize())
    const l=axis.length()
    surface(vane,paper,[[-10,0,0],[-4,12,12],[2,14,14],[l*.45,10,10],[l*.9,3,3],[l,0,0]],1,16)
   }
  }
  if(k===9)for(const s of sides){
   const tip=V(s*18,45,s*8)
   rod(crest,ink,1.7,V(s*7,16,5),tip)
   egg(crest,ink,...tip.toArray(),5.4)
  }
  if(k===11)for(const s of sides){
   const ear=tag(group(crest,s*36,31,0),204)
   // Broad roots converge on a single feather tip in profile.
   const tuft=panel(ear,color,[[s*20,-16],[-s*17,4],[s*18,28]],-6,26)
   const v=tuft.geometry.attributes.position
   for(let i=0;i<v.count;i++)v.setZ(i,13+(v.getZ(i)-13)*clamp((29-v.getY(i))/23,.06,1))
   ear.rotation.y=s*.42
  }
  if(k===13){
   const tuft=tag(group(crest,0,33,0),204),leaf=0x95ae73
   // Overlapping florets give the same scalloped brow on a full turn.
   ellipse(tuft,leaf,0,4,0,39,20,35)
   for(const [x,y,z,r] of [[-31,3,1,16],[-24,14,-9,15],[-6,22,2,17],[17,17,-2,18],[31,5,1,17],
    [-15,4,21,16],[8,3,22,16],[25,8,16,13],[-12,7,-20,17],[15,6,-20,16]])
    ellipse(tuft,leaf,x,y,z,r,r*1.08,r)
  }
  if(k===17)for(let i=-2;i<=2;i++){
   const quill=tag(group(crest,i*6,11,2-abs(i)),205+(i&1))
   quill.rotation.z=-i*.395;quill.rotation.x=i*.39
   surface(quill,color,[[-4,0,0],[2,5,5],[31,10.5,10],[46,11,10],[53,9.3,8.5],[57,6,5.6],[59,0,0]],1,24)
  }
  if(k===18){
   const scarf=tag(group(p,0,y-37,20),204)
   scarf.rotation.z=.09
   ellipse(scarf,coral,0,0,0,30,7,29)
   const knot=group(scarf,-14,0,24)
   knot.rotation.y=-.55
   egg(knot,coral,0,0,0,8,8,7)
   panel(knot,coral,[[-4,1],[-12,-19],[-1,-23],[5,0]],3).rotation.x=-.52
  }
  return crest
 }
 function face(node,skin,k,y,dx){
  const eyes=[],owl=k===11,chick=k===6,aviator=k===19
  // Round the forehead into the base of the beak. A small central ridge
  // leaves actual cheek area between the pupil and the profile contour.
  if(!owl&&!chick&&!aviator){
   const pos=skin.mesh.geometry.attributes.position
   const depth=(x,h)=>(k===8?7.1:k===14?3.7:[3,10].includes(k)?12.5:8.5)*exp(-((x/(dx*.76))**2)-((h-y+3)/16)**2)
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),h=pos.getY(i),z=pos.getZ(i)
    if(z>skin.ring(h)[2])pos.setZ(i,z+depth(x,h))
   }
   const front=skin.front
   skin.front=(x,h)=>front(x,h)+depth(x,h)
  }
  for(const side of sides){
   // Seat the near eye on the cheek rather than the leading edge.
   const x=side*(k===14?18.2:k===8?23.5:owl?23:chick?16:aviator?12.2:dx+1.3)
   const socket=group(node,x,y,skin.front(x,y)+(owl?5.2:chick?1:k===14?.55:k===8?.68:-.85))
   if(k===14){socket.rotation.x=-.38;socket.position.z-=1.18}
   socket.rotation.y=side*(owl?.59:chick?.77:aviator?.72:.65)
   if(chick||owl||aviator){
    const radius=owl?22:chick?15:11
    const frame=group(socket,0,0,1)
    ellipse(frame,ink,0,0,0,radius+1.8,radius+1.8,4.5)
    ellipse(frame,aviator?blue:paper,0,0,2,radius-1.6,radius-1.6,3.6)
    if(side===1)rod(node,ink,1.7,V(-x*.62,y,socket.position.z+5),V(x*.62,y,socket.position.z+5))
   }
   const eye=group(socket,0,0,chick||owl||aviator?6:0)
   egg(eye,ink,0,0,0,k===8?5.4:k===14?4.6:k?5:3.7,k===8?5.68:k===14?4.95:k?5.35:3.9,k===8?4.05:k===14?3.3:3.8,20)
   eyes.push(eye)
  }
  const by=y-(k===7?21:k===11?20:k?17:11),z=skin.front(0,by)
  const bill=tag(group(node,0,by,z-(k===14?3:7)),207)
  bill.name='Upper bill'
  const lower=group(bill,0,-2,0)
  lower.name='Lower bill'
  if(!k){bill.scale.set(1,.63,.83)}
  // Sweep cross sections out from the face. The long toucan tip has
  // a separate dark hook, aligned to the last orange section.
  const ridge=group(bill)
  ridge.rotation.x=PI/2
  if(k===7){
   surface(ridge,sun,[[-4,0,0],[0,11,9,-2],[12,13,10,-3],[36,10,9,-3],[46,9,7,-3],[47,0,0]])
   surface(ridge,ink,[[42,0,0],[43,4.7,3.6,1],[50,4,2.9,2],[57,2,2,5],[60,0,0,7]])
  }else{
   const w=k===14?10:k?12:10
   const top=surface(ridge,sun,[[-6,0,0],[2,w-1,6,-2],[10,w,6,-2],[20,w*.62,4,1],[29,0,0,6]])
   // Bow the top ridge and draw the lower edge to a point.
   const pos=top.mesh.geometry.attributes.position
   for(let i=0;i<pos.count;i++)pos.setZ(i,pos.getZ(i)+3.8*(pos.getX(i)/w)**2)
  }
  if(k===8){
   bill.scale.set(.98,1.02,1.14)
   bill.position.y+=1.4
   ridge.scale.z=.94
   lower.position.y-=1.4
  }
  if(k===14){
   // The lower point folds under a short, broad orange upper bill.
   ridge.scale.set(1,.93,1.24)
   lower.position.y-=1.6
  }
  const jaw=group(lower)
  jaw.rotation.x=PI/2
  surface(jaw,sun,[[-4,0,0],[0,9,4,0],[10,9,4,1],[20,4,4,3],[k===7?43:26,0,0,4]])
  if(k===8){
   jaw.scale.set(1.08,.89,1.44)
   jaw.rotation.x-=.14
  }
  if(k===13||k===17){
   bill.position.y+=2.5
   jaw.scale.z=1.72
   jaw.rotation.x+=.11
  }
  return {eyes,lower}
 }
 function feathers(parent,k,torso,sy,col){
  const cap=!k,[w,d]=torso.ring(sy)
  const tail=tag(group(parent,0,sy-(k===14?25:k===17?16:23),-d*(k===17||k===13?.52:.72)),202)
  tail.name='Tail'
  if(k===8){
   tail.position.set(0,sy-39,-d*.64)
   tail.scale.set(1.08,1,.65)
  }
  if(k===14||k===8){
   // A folded fan, wider at the lower edge. Seat the top inside the
   // taper and keep the feather marks on the same surface as it lifts.
   const fan=surface(tail,col,[[-14,0,0,-38],[-13,20,19,-38],[-10,20,24,-34],
    [8,14,22,-32],[20,10,12,-26],[21,0,0,-26]],.62,32)
   for(const s of sides){
    const pts=[]
    for(let i=0;i<=12;i++){
     const y=-11+i*1.6,x=s*(6.5-.1*y)
     const [w,d,z]=fan.ring(y)
     pts.push(V(x,y,z-d*(1-(abs(x)/w)**(2/.62))**.31))
    }
    path(tail,ink,1.2,pts)
    for(const y of [-4,6]){
     const [w,d,z]=fan.ring(y)
     path(tail,ink,k===8?.85:1.05,(k===8?[-.81,-.68,-.55,-.42,-.29]:[-.73,-.57,-.41,-.25,-.09]).map(f=>
      V(s*w*(1-abs(f)**(2/.62))**.31,y,z+d*f)))
    }
   }
  }else if(!cap){
   if(k===17||k===13)ellipse(tail,col,0,0,-6,11,11,17)
   const blades=group(tail)
   blades.rotation.x=-PI/2+.24
   if(k===10)blades.scale.y=1.38
   surface(blades,col,[[0,0,0],[2,13,12],[36,23,22,7],[43,24,20,9],[46,0,0,10]],.73,20)
   for(const s of sides){
    path(blades,ink,1.12,[V(s*6,34,27),V(s*7,40,30),V(s*8,44,29),V(s*8,46,20),V(s*8,46,10)])
    for(const side of sides){
     const x=side*22
     path(blades,ink,.94,[V(.9*x,27,6+s*6),V(x,34,7+s*7),V(x*1.06,40,8+s*8)])
    }
   }
  }
  // Rotate each mirrored shoulder around the same socket. Both sides
  // share the complete loft and the two short feather marks.
  const wings=[]
  const wing=tag(group(parent),204)
  const shell=surface(wing,col,[[-51,0,0,-39],[-47,8,17,-37],[-39,13,26,-29],[-25,16,34,-21],[-11,15,32,-17],[-3,10,22,-14],[2,0,0,-10]],.9,26)
  shell.mesh.rotation.x=cap?-.26:-.11
  const front=group(wing)
  front.rotation.x=-.11
  if(k===15){
   // A wrap over the outside shoulder keeps the flower legible in profile.
   const daisy=tag(group(front,8.5,-26,5.6),205)
   daisy.rotation.y=-.92
   for(let i=0;i<6;i++){
    const t=i*TAU/6
    egg(daisy,paper,0,8*cos(t),8*sin(t),4.2,6.4,6.4)
   }
   tag(egg(daisy,sun,3,0,0,4.5,6.2,6.2),206)
  }else if(!cap){
   for(const offset of [-7,3]){
    const marks=[]
    for(let j=0;j<=8;j++){
     const h=-37+j,z=-31+offset+j
     const [r,d,c]=shell.ring(h)
     marks.push(V(r*max(0,1-abs((z-c)/d)**(2/.9))**.45,h,z))
    }
    path(front,ink,.87,marks,8)
   }
  }
  for(const side of sides){
   const hinge=group(parent,side*(w*(cap?.78:k===14?.95:k===8?.85:.79)),sy+(cap?1:5),d*(cap?.68:k===14?.45:k===8?.31:.63))
   hinge.name=side<0?'Left wing':'Right wing'
   const panel=side<0?wing.clone():wing
   hinge.add(panel)
   panel.scale.set(side*(cap?.81:1),cap?.77:.86,cap?.68:1.06)
   if(k===8)panel.scale.set(side*1.08,.87,1.02)
   if(k===14)panel.scale.set(side*1.04,.81,.90)
   if(k===13||k===17)panel.scale.set(side*1.14,.92,1.03)
   wings.push({hinge,side})
  }
  return {wings,tail}
 }
 function make(role){
  const k=role==='capbird'?0:Number(role.slice(1))
  const [kind,y,eyeY,dx,sy,color,spring]=profiles[k]
  const root=group(world),body=group(root,0,y,0),chest=group(body,0,-y,0)
  root.name=role
  const torso=plumage(chest,k,kind,y)
  const {node,pivot,skin}=makeHead(chest,k,kind,y,eyeY,torso)
  const crest=millinery(node,k,eyeY,color)
  const {eyes,lower}=face(node,skin,k,eyeY,dx)
  breast(chest,k,torso,y,color)
  const {wings,tail}=feathers(chest,k,torso,sy,color)
  const feet=[]
  let toeEdge=0
  for(const side of sides){
   const foot=tag(group(root),202)
   if(k){
    surface(foot,sun,[[0,0,0,5],[.28,9,14,5],[2,9.4,15,5],[5,8.8,12,3],[9,7,8,0],[12,4,5,0],[13,0,0,0]],.93,22)
    if(k===8)foot.children[0].geometry.scale(1.09,.96,1.03)
    if(k===14)foot.children[0].geometry.scale(1.14,.94,1.02)
    if(k===13||k===17)foot.children[0].geometry.scale(1.12,1.16,1.06)
   }else{
    const arch=[]
    for(let i=-10;i<=10;i++)arch.push(V(1.32*i,1.8+8.2*(1-(i/10)**2),3+.9*i*side))
    path(foot,ink,1.8,arch,20)
    path(foot,ink,1.8,[V(0,10,3),V(.6*side,7,9),V(side,1.8,15)],10)
   }
   const leg=tag(rod(root,ink,1.9,V(),V(0,1)),201)
   const sole=foot.userData.sole=[]
   // Retain only the lowest vertex at each depth.
   const lowest=new Map()
   for(const toe of foot.children){
    const pos=toe.geometry.attributes.position
    for(let i=0;i<pos.count;i++){
     toeEdge=max(toeEdge,abs(pos.getX(i)))
     const z=pos.getZ(i)
     lowest.set(z,min(lowest.get(z)??Infinity,pos.getY(i)))
    }
   }
   for(const [z,y] of lowest)sole.push([y,z])
   feet.push({side,leg,foot})
  }
  // Keep painted details seamless with the surface underneath. Feather
  // groups carry a distinct line where they overlap the breast.
  root.traverse(m=>{
   if(!m.isMesh)return
   let p=m
   while(p.parent&&p.userData.flock===undefined)p=p.parent
   paintMesh(m,p.userData.flock??203)
  })
  // Keep a little negative space around the toes. Tiny toes need
  // enough room beneath the breast for the separate strokes to read.
  const stanceWidth=2*((k?18.5:13)+toeEdge)+54
  return {root,body,feet,wings,pivot,crest,eyes,tail,lower,k,y,spring,stanceWidth}
 }
 const a=V(),b=V()
 // Placed actors receive world time, but their Hop and Wave must start
 // at the beginning. Key by owner, since the model pool reuses slots.
 // Direct Studio samples are absolute and never consult this history.
 const gestures=new WeakMap()
 function placedPhase(u,t){
  let c=gestures.get(u)
  if(!c||c.act!==u.act||t<c.t){
   c={act:u.act,t,phase:0}
   gestures.set(u,c)
  }
  if(u.act!=='Hop'&&u.act!=='Wave')return
  const duration=window.labRig?.clips?.[u.act]||(u.act==='Wave'?2:1)
  c.phase=(c.phase+(t-c.t)*(u.castMotion?.speed??100)/(100*duration))%1
  c.t=t
  return c.phase
 }
 function pose(h,u,t,size,native,localPhase){
  const {body,feet,wings,pivot,crest,eyes,tail,lower,k,y,spring}=h
  const act=u.act,rest=act==='Rest',moving=act==='Walk'||act==='Run',run=act==='Run'
  const motion=u.castMotion,tempo=(motion?.speed??100)/100
  const tilt=(motion?.tilt??100)/100,bounce=(motion?.bounce??100)/100
  const clock=t*tempo/(window.labRig?.clips?.[act]||({Idle:3,Wave:2,Talk:1.5})[act]||1)
  const phase=rest?0:(moving?(native?2*u.phase:u.phase??0):localPhase??clock)
  const f=phase-Math.floor(phase),p=TAU*f
  const arc=(l,r)=>sin(PI*clamp((f-l)/(r-l)))**2
  const wave=act==='Wave'?ease((f-.08)/.22)*ease((.91-f)/.22):0
  const talk=act==='Talk',accent=talk?arc(.06,.32)+.7*arc(.65,.90):0
  const tuck=k===12&&act==='Idle'?ease((f-.12)/.22)*ease((.84-f)/.19):0
  const jump=act==='Hop'?max(0,1-((f-.48)/.28)**2):0
  const land=act==='Hop'?arc(.01,.22)+arc(.73,.96):0
  const g=native?.rg,o=native?.bh?.on?native.bh.o:null
  const airborne=g?.fw??(act==='Float'?1:0)
  const flap=airborne*(.56-.44*cos(g?.fp??2*p))
  const hit=g&&g.land<1?sin(PI*g.land)*(1-g.land):0
  const pecking=g?.act==='peck'&&g.at>.2&&g.at<.2+.46*g.n
  const q=pecking?((g.at-.2)/.46)%1:0
  const peck=o?.head??(pecking?ease(q/.28)*ease((1-q)/.6):0)
  const look=g?.act==='look'?ease(g.at/.22)*ease((g.dur-g.at)/.28):0
  // The original sidewalk phase covers a long shuffle in world units.
  // Two steps per half-turn keep each planted toe within leg reach.
  const travel=native?g.cyc/(2*size):(run?106:44)*(motion?.stride??100)/100
  const gait=g?castGait(2*g.ph,run,g.ww,travel):streetGait(u,t,size,travel,travel)
  const w=gait.weight,breath=rest?0:sin(p),nod=rest?0:sin(3*p-.65)
  const shift=rest?0:sin(p-.4)
  const air=bounce*(jump*45*spring+(act==='Float'?19-8*cos(p):0))
  const press=1.95*gait.rise*spring-(talk?1.5*nod:breath+land*4-1.6*wave)*(1-w)
  const fall=native?.bh?.gag==='pratfall'&&native.bh.st==='gag'&&o?.rot
  const bend=peck*(pivot?.22:.39)+airborne*.31
  body.position.set(2.5*gait.sway-3.5*tuck,y+air+bounce*press-6*hit-peck*5-(o?.bodyY??0),3*peck)
  body.rotation.set(bend+gait.lean+.036*accent-.04*jump,0,tilt*(gait.roll+.017*breath+.04*wave+.045*jump+.04*tuck)+(fall?0:o?.rot||0))
  // A curious double take, followed by a delayed tail flick.
  const glance=k===8&&act==='Idle'?arc(.04,.44)-.65*arc(.46,.85):0
  if(k===8){
   body.rotation.y=.18*glance+.07*accent
   body.rotation.z+=tilt*(.097*glance+.085*wave+.045*accent)
  }
  const bob=w*sin(2*p-.85)
  if(pivot)pivot.rotation.set(.46*peck-.16*look+.08*accent+.048*bob-.11*jump+
   (k===19&&act==='Idle'?-.13*arc(.22,.62):0),.31*look+.053*shift,.054*wave+.045*nod)
  crest.rotation.z=(k===9||k===17||k===13?.085:.024)*(bob+.41*shift+.62*land)
  const extra=g?.pr?.pose
  if(k===13){
   // Peekaboo slides Broccoli's tuft over his eyes, then back on top.
   const hair=extra?.broccoli
   crest.position.y=profiles[k][2]-1.85*(hair?.y||0)
   crest.position.z=17+.65*(hair?.y||0)
   crest.rotation.z-=(hair?.r||0)*PI/180
  }
  if(k===11)for(const [i,ear] of crest.children.entries()){
   const tilt=extra?.[i?'ear_right':'ear_left']?.r||0
   ear.rotation.z=-tilt*PI/180
  }
  tail.rotation.x=.15*bob+.054*shift+.16*jump-.09*land
  if(k===8)tail.rotation.x+=.14*arc(.25,.59)*(act==='Idle'?1:0)+.11*accent+.12*wave*sin(3*p)
  // Signature beats live on the existing joints. Yield to native story
  // acts, pecks and takeoff so the street behaviour keeps its own timing.
  let open=0,tiptoe=0
  if(k!==8&&k!==14){
   if(k===9||k===13||k===17)crest.rotation.x=0
   if(act==='Idle'&&!airborne&&!hit&&!peck&&!look&&!o&&!extra&&!g?.ww){
    const tip=pivot||body
    const lean=arc(.12,.64),settle=arc(.55,.92)
    switch(k){
     case 0: // Peek from under the brim.
      body.rotation.x+=tilt*(-.10*lean+.13*settle)
      break
     case 1: // A shy peek followed by a tuck.
      body.rotation.z+=tilt*(.15*lean-.06*settle)
      open=-.13*settle
      break
     case 2: // Sprinter's crouch and backward glance.
      body.position.y-=6*bounce*lean
      tip.rotation.x+=.13*lean
      tip.rotation.y-=.22*settle
      break
     case 3: // Caught creeping, hold a toe up before setting it down.
      body.rotation.z+=tilt*.072*lean
      tiptoe=ease((f-.15)/.17)*ease((.71-f)/.23)
      tail.rotation.x+=.19*settle
      break
     case 4:
      open=.33*arc(.16,.43)+.23*arc(.45,.74)
      tip.rotation.x+=.36*open
      break
     case 5:
      body.position.y-=6*bounce*lean
      body.rotation.z+=tilt*.096*settle
      open=-.14*lean
      break
     case 6: // Inspect a detail through each lens.
      tip.rotation.z+=tilt*(.16*arc(.08,.5)-.19*arc(.47,.89))
      break
     case 7:
      tip.rotation.x+=.15*lean-.054*settle
      break
     case 9:
      body.position.y+=6*bounce*lean
      crest.rotation.x=.15*arc(.45,.66)-.09*arc(.66,.85)
      break
     case 10:
      body.rotation.y+=.21*lean
      tail.rotation.x+=.28*settle
      break
     case 11: // One ear twitches before the slow turn.
      crest.children[0].rotation.z+=.19*arc(.07,.24)
      body.rotation.y+=.22*arc(.23,.9)
      break
     case 12:
      tip.rotation.x-=.10*tuck
      tip.rotation.y+=.18*lean
      break
     case 13:
      crest.rotation.z+=.19*sin(5*p)*lean
      crest.rotation.x=-.12*settle
      break
     case 15:
      body.position.y-=5*bounce*lean
      open=.35*lean+.11*settle
      break
     case 16:
      body.rotation.x+=tilt*.18*ease((f-.14)/.21)*ease((.82-f)/.27)
      break
     case 17:
      tip.rotation.y+=.21*(lean-settle)
      crest.rotation.x=-.11*arc(.17,.8)
      break
     case 18:
      body.rotation.z+=tilt*.046*sin(6*p)*lean
      tip.rotation.x+=.13*settle
      break
     case 19:
      tip.rotation.z+=tilt*.11*settle
      open=.16*settle
      break
    }
   }
  }
  const blink=act==='Idle'?max(0,1-abs(f-.69)/.047):0
  for(const eye of eyes)eye.scale.y=1-.93*blink
  lower.rotation.x=talk?.48*(.5-.5*cos(3*p))+.1*accent:0
  for(const {side,hinge} of wings){
   const near=side<0,count=[2,4,5,13,15].includes(k)?4:[3,6,11,16,17,19].includes(k)?2:3
   const salute=wave*(near?(k===0?1.15:1.5):k===15?.54:.16)*(1+.16*sin(count*p-.65))
   const beat=w*((run?.21:.09)+.135*sin(p-(near?.4:1.15)))
   const chat=talk?(near?.27:.1)*(1-cos(p))+.09*accent+(k===16&&!near?.26*arc(.29,.64):0):0
   const flutter=(o?(near?o.w0:o.w1):0)||0
   const spread=(k===8?max(0,side*glance)*.28:0)+open+salute+beat+chat+jump*(1+(k===15?.22*sin(4*p):0))-.14*land+
    .039*shift+.19*tuck+max(flap,flutter)*1.44+.32*hit
   // Both joints swivel forward to clear the flank as they open. The
   // same vane folds to the tail again without swapping profile art.
   const fold=k===13||k===17?.55:k===0?.37:k===14?.52:.43
   hinge.rotation.set(.04+spread*.36,side*(.08-.48*spread),side*(fold+spread),'ZYX')
  }
  h.soleLift=Infinity
  for(const {side,leg,foot} of feet){
   const step=castStep(gait,side,(run?12:9)*spring*(k===12?1.45:1))
   const fold=side>0?tuck+.27*tiptoe:0,kick=o?(side<0?o.legL:o.legR)||0:0
   const pitch=foot.rotation.x=(k?.65*step.pitch:step.fold*.21)+.49*fold+.42*airborne
   const x=side*(k?18.5:13)
   // Support on the actual sole vertices, including Cap Bird's arched
   // toes, through heel roll and takeoff. Keep the two pivots independent.
   const c=cos(pitch),s=sin(pitch)
   let floor=Infinity
   for(const [y,z] of foot.userData.sole)floor=min(floor,c*y-s*z)
   foot.position.set(x+side*(2*step.fold+3*jump),air+step.lift+6*jump+27*fold+max(10*airborne,14*kick)-floor,
    step.z+side*(k===8?9:k===14?7:5)*(1-w)-jump*8+fold*15-airborne*12)
   h.soleLift=min(h.soleLift,foot.position.y+floor)
   a.set(x,(k===12?68:k?42:51)-y,k===14||k===8?side*5*(1-w):0).applyQuaternion(body.quaternion).add(body.position)
   b.set(0,k?9:10,k?0:3).applyQuaternion(foot.quaternion).add(foot.position)
   between(leg,a,b)
  }
 }
 function syncFlock3(t,active){
  for(const [src,mask] of hidden)src.layers.mask=mask
  hidden.clear()
  for(const actors of pool.values()){
   for(let i=0;i<actors.used;i++)actors[i].root.visible=false
   actors.used=0
  }
  if(!active)return false
  function show(src,role,u,size,native){
   if(!castSourceVisible(src)||hidden.has(src)||!(size>0))return
   if(!pool.has(role))pool.set(role,Object.assign([],{used:0}))
   const actors=pool.get(role),h=actors[actors.used++]??=make(role)
   hidden.set(src,src.layers.mask);src.layers.mask=0
   src.getWorldPosition(h.root.position)
   h.root.visible=true
   h.root.scale.setScalar(size)
   src.userData.modelSpan=h.stanceWidth*size
   const bh=native?.bh,o=bh?.on?bh.o:null
   const angle=native?native.dir+Math.acos(clamp(o?.spin??1,-1,1)):Math.atan2(u.hx??0,u.hz??1)
   const fall=bh?.gag==='pratfall'&&bh.st==='gag'?o?.rot||0:0
   h.root.rotation.set(0,angle,fall,'YXZ')
   if(!holdCastPose(h.root,src,t,u.act)){
    const local=!native&&h.k!==8&&h.k!==14?placedPhase(u,t):undefined
    pose(h,u,t,size,native,local)
   }
   // Native flight already moves the source. Only add local clearance.
   // During a pratfall the folded wing, not a tucked foot, makes contact.
   src.userData.modelLift=fall?0:max(0,h.soleLift)*size
   if(fall){
    // In the sideways tumble both legs must come along for the ride.
    // Let the actual folded wing support the actor when he lands.
    h.root.updateMatrixWorld(true)
    let bottom=Infinity
    h.root.traverse(m=>{
     if(!m.isMesh)return
     const matrix=m.matrixWorld.elements,pos=m.geometry.attributes.position
     for(let i=0;i<pos.count;i++)
      bottom=min(bottom,matrix[1]*pos.getX(i)+matrix[5]*pos.getY(i)+matrix[9]*pos.getZ(i)+matrix[13])
    })
    h.root.position.y+=max(0,src.position.y-(o?.hop||0)-bottom)
   }
  }
  for(const src of placed3){
   const u=src.userData,role=u.modelRole3||u.neighborRole
   if(role==='capbird'||/^b(?:[1-9]|1[0-9])$/.test(role))
    show(src,role,u,u.modelUnit3||u.actorHeight*1.35/480)
  }
  // Native cards are 2 world units wide before scaling. The source
  // packs a 1.85x drawing into a 200-unit plane, so 2 / 370 = 1 / 185.
  // Slot zero and the active guide use cast.js for the crown, grip and
  // nest cues. The pizza flock already uses articulated street models.
  if(!INTERIOR.on&&typeof pigeons!=='undefined')for(const bird of pigeons){
   if(!bird.rg||!bird.k||bird.k>19||bird===globalThis.INTRO?.B||bird.wild)continue
   const g=bird.rg,src=bird.m
   if(!castSourceVisible(src))continue
   const act=g.ww>.01?(bird.dodge>0?'Run':'Walk'):'Idle'
   show(src,'b'+bird.k,{act,phase:g.ph},globalThis.labCastUnits?.['b'+bird.k]??src.scale.x/185,bird)
  }
  return hidden.size>0
 }
 syncFlock3.make=make
 syncFlock3.pose=pose
 return syncFlock3
})()
