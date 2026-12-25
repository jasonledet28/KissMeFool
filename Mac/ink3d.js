function fountainJet(t){return [-21+9*t,54+26*t*(1-t)-5*t,0]}
// Local coordinates in drawing units, Y up and +Z toward the street.
// Bake the pen strokes into a single geometry per material, including the rails.
// The street, review turntable and generated previews all start here.
function streetLook(id,tone=3){
 const style={tone,accent:false,bright:false,weight:.75}
 if(id==='escape')Object.assign(style,{weight:.6,depth:36,ladder:'Off',width:128,floors:3,reverse:false,pitch:(streetKit.defs.flats.h-189)/3})
 return style
}
function streetModel3(T,id,opt={}){
 opt={...streetLook(id,opt.tone),...opt}
 let anchor=null
 const group=new T.Group(),batches=new Map(),V=(...xyz)=>new T.Vector3(...xyz)
 const k=opt.weight??.75,bright=opt.bright,accent=opt.accent!==false
 const ink='#302d29',ivory='#fff4da',wood=bright?'#ef9854':'#d79b70',red=bright?'#da543d':'#b5634c',iron='#536058'
 const gold=accent?'#ffbf21':wood,leaf=bright?'#41996a':'#859e69',dark=bright?'#29785a':'#6c885c'
 const add=(geo,color,back=false,fill=color)=>{
  const key=color+back+(anchor?.name||"")
  if(!batches.has(key))batches.set(key,{color,back,p:[],anchor})
  const arr=batches.get(key).p,v=geo.attributes.position
  if(typeof detailControl!=='undefined')detailControl.record(batches.get(key),geo,arr.length/3)
  for(let i=0;i<(geo.index||v).count;i++){
   const j=geo.index?geo.index.getX(i):i
   arr.push(v.getX(j),v.getY(j),v.getZ(j))
  }
  // Record fill runs instead of splitting the outline into extra draw calls.
  if(back)(batches.get(key).runs??=[]).push([arr.length,fill])
  geo.dispose()
 }
 function shape(make,c,b=1){
  add(make(0),c)
  if(b&&k)add(make(b*k),ink,true,c)
 }
 function bar(a,b,r=.7,c=ink,end=r,edge=0,n=7){
  const start=V(...a),finish=V(...b),axis=finish.clone().sub(start),mid=start.clone().lerp(finish,.5)
  const len=axis.length(),q=new T.Quaternion().setFromUnitVectors(V(0,1,0),axis.normalize())
  shape(d=>new T.CylinderGeometry(end+d,r+d,len+2*d,n).applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(q)).translate(...mid.toArray()),c,edge)
 }
 function stroke(points,r=.7,c=ink){
  for(let i=1;i<points.length;i++)bar(points[i-1],points[i],r*k,c)
 }
 function board(x,y,z,w,h,d,c,tilt=0,b=1){
  shape(a=>new T.BoxGeometry(w+2*a,h+2*a,d+2*a).rotateX(tilt).translate(x,y,z),c,b)
 }
 function outline(path,x,y,z,d,c,b=1){
  shape(a=>new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:a>0,bevelSize:a,bevelThickness:a,bevelSegments:2,curveSegments:7}).translate(x,y,z-d/2),c,b)
 }
 function rounded(x,y,z,w,h,d,r,c,edge=1.25){
  const path=new T.Shape(),u=w/2,v=h/2
  path.moveTo(-u+r,-v);path.lineTo(u-r,-v);path.quadraticCurveTo(u,-v,u,-v+r)
  path.lineTo(u,v-r);path.quadraticCurveTo(u,v,u-r,v);path.lineTo(-u+r,v)
  path.quadraticCurveTo(-u,v,-u,v-r);path.lineTo(-u,-v+r);path.quadraticCurveTo(-u,-v,-u+r,-v)
  outline(path,x,y,z,d,c,edge)
 }
 function oval(x,y,z,w,h,d,c,b=1){
  shape(a=>new T.SphereGeometry(1,24,16).scale(w+a,h+a,d+a).translate(x,y,z),c,b)
 }
 if(id==='headstone'||id==='mausoleum'){
  const k=opt.variant??0
  const stone=['#cabfa9','#acb8af','#ded0b5','#acaba1','#d2c7af'][k%5]
  const trim='#e6d9be',cut='#736e60',slate='#606e68'
  // Relief is confined to the face looking toward a walk. The back is plain stone.
  function emblem(y,z,r){
   if(k%3===0){
    board(0,y,z,3,2*r,1.5,cut,0,0)
    board(0,y+r*.3,z,1.45*r,3,1.5,cut,0,0)
   }else if(k%3===1){
    for(let j=0;j<5;j++){
     const a=j*Math.PI*.4
     oval(Math.sin(a)*r*.65,y+Math.cos(a)*r*.65,z,r*.4,r*.4,1,cut,0)
    }
    oval(0,y,z+1,r*.37,r*.37,1,trim,0)
   }else{
    const moon=new T.Shape()
    moon.moveTo(0,r);moon.bezierCurveTo(-1.5*r,r,-1.2*r,-1.5*r,r,-r*.53)
    moon.bezierCurveTo(0,-r*.6,-r*.35,r*.2,0,r)
    outline(moon,0,y,z,1.4,cut,0)
   }
  }
  if(id==='headstone'){
   const top=new T.Shape()
   top.moveTo(-39,9);top.lineTo(-39,65)
   switch(k%5){
    case 0:top.bezierCurveTo(-39,109,39,109,39,65);break
    case 1:top.lineTo(-39,85);top.lineTo(0,99);top.lineTo(39,85);break
    case 2:top.lineTo(-39,79);top.quadraticCurveTo(-22,79,-22,97);top.lineTo(22,97);top.quadraticCurveTo(22,79,39,79);break
    case 3:top.lineTo(-39,96);top.lineTo(39,96);break
    case 4:top.quadraticCurveTo(-9,81,0,100);top.quadraticCurveTo(9,81,39,65);break
   }
   top.lineTo(39,9);top.closePath()
   board(0,3,0,98,16,46,stone)
   if(k>=5)board(0,14,0,87,7,37,trim)
   outline(top,0,0,0,25,stone,1.4)
   emblem(66,13,11)
   for(const [x,y,w] of [[0,44,38],[-1,37,27],[1,30,17]])board(x,y,13,w,2,1.2,cut,0,0)
  }else{
   board(0,2,0,99,14,97,stone)
   board(0,44,-4,86,73,79,stone)
   board(0,34,36,45,55,4,trim)
   board(0,33,39,36,49,3,slate)
   board(0,33,41,1,48,1,ink,0,0)
   for(const side of [-1,1]){
    board(35*side,42,39,9,68,9,trim)
    for(const y of [12,72])board(35*side,y,39,14,6,13,stone)
    board(4*side,30,42,1.6,6,2,wood)
    for(let j=-1;j<=1;j++)board(43*side,48,j*11-4,2,15,4,slate)
   }
   board(0,77,0,99,6,94,trim)
   const crown=new T.Shape()
   crown.moveTo(-48,80)
   if(k%3===0)crown.lineTo(0,99)
   if(k%3===1)crown.quadraticCurveTo(0,118,48,80)
   if(k%3===2){crown.lineTo(-48,91);crown.lineTo(-26,91);crown.lineTo(-26,98);crown.lineTo(26,98);crown.lineTo(26,91);crown.lineTo(48,91)}
   crown.lineTo(48,80);crown.closePath()
   outline(crown,0,0,0,89,k%2?stone:slate)
   emblem(67,37,5)
  }
 }else if(id==='swings'||id==='climber'){
  const teal='#537772',ochre='#d2a05b'
  const pipe=(a,b,c,r=2.6)=>bar(a,b,r,c,r,.72,10)
  if(id==='swings'){
   for(const x of [-132,132]){
    for(const z of [-53,53])pipe([x,-9,z],[x,135,0],teal,3.5)
    pipe([x,56,-29],[x,56,29],teal,2)
    oval(x,135,0,6,6,6,ochre)
   }
   pipe([-139,135,0],[139,135,0],teal,3.7)
   for(const x of [-63,63]){
    for(const side of [-1,1]){
     const u=x+side*19
     bar([u,135,0],[u,27,0],1,iron)
     oval(u,130,0,3,4,3,ochre)
    }
    rounded(x,26,0,43,5,17,2,red)
   }
  }else{
   for(const side of [-68,68]){
    for(const z of [-62,62]){
     pipe([side,-10,z],[side,113,z],teal,3.6)
     oval(side,114,z,4.6,4.6,4.6,ochre)
    }
    for(let y=16;y<=112;y+=16)pipe([side,y,-62],[side,y,62],y===112?teal:ochre,2.2)
    pipe([-68,112,side*.91],[68,112,side*.91],teal,3)
   }
   for(let x=-48;x<=48;x+=16)pipe([x,112,-62],[x,112,62],red,2)
  }
 }else if(id==='hydrant'){
  const [sx,sy]=streetKit.propScale.hydrant
  group.scale.set(sx,sy,sx)
  const ring=(lo,hi,r,c,top=r,n=24)=>bar([0,lo,0],[0,hi,0],r,c,top,.87,n)
  ring(1,5,14,red,13);ring(5,38,10.8,red,11.3)
  ring(6,8,11.6,red);oval(0,39,0,12,11,12,red)
  ring(37,40,13.6,red);ring(49,54,4,accent?'#ffb224':red,3.6,6)
  for(const [x,z] of [[1,0],[-1,0],[0,1]]){
   const port=(a,b,r,c,n=18)=>bar([x*a,25,z*a],[x*b,25,z*b],r,c,r,.92,n)
   port(7,15,6+z,red);port(14,18,7+z,red);port(18,20,3,accent?'#ffc42b':iron,6)
  }
  for(let i=0;i<6;i++){
   const a=i*Math.PI/3
   bar([11*Math.cos(a),5,11*Math.sin(a)],[11*Math.cos(a),6,11*Math.sin(a)],1.1,ink)
  }
  stroke([[-6,42,9.8],[-5,45,8.9],[-2,47,7.5]],1,ivory)
  stroke([[-6,11,9.2],[-6,17,9.3]],.92,ivory)
  for(const s of [-1,1])stroke([[s*16,18,1],[s*15,12,4],[s*12,10,7],[s*9,13,8]],.62)
 }else if(id==='bench'){
  group.scale.setScalar(streetKit.defs.bench.w/148)
  const supports=[-64,64]
  for(const x of supports){
   const tube=pts=>{for(let i=1;i<pts.length;i++)bar([x,...pts[i-1]],[x,...pts[i]],2.2,iron,2.2,1.1)}
   tube([[2,-18],[21,-13],[30,-14],[62,-21]])
   tube([[2,19],[21,14],[24,9],[24,-15]])
   tube([[26,13],[39,13],[43,9],[43,-16]])
   for(const z of [-18,19])board(x,1.7,z,9,2,7,iron)
  }
  for(let i=0;i<4;i++)board(0,27+Math.sin(i)*.3,-10+i*7.7,144,3.2,7,i===1?'#c78c63':wood,0,1.1)
  for(let i=0;i<3;i++){
   const y=36+i*11,z=-11-i*2.3
   board(0,y,z,144,9.8,3.2,wood,-.205,1.12)
   for(const x of supports)oval(x,y,z+1.8,1.08,1.08,.6,ink,0)
   for(let j=0;j<3;j++)stroke([[29+3*j,y-3,z+2.7],[31+3*j,y+.5,z+1.8]],.52)
  }
  board(0,58,-12.4,19,6,1,gold,-.205,.7)
  stroke([[-6,58,-11.7],[5,58,-11.7]],.7)
 }else if(id==='escape'){
  const floors=opt.floors||3,w=opt.width||128,d=opt.depth||40,step=opt.pitch||110
  const edge=w/2,rail=30,dir=opt.reverse?-1:1,r=1.22
  for(let i=0;i<floors;i++){
   const y=i*step,s=i%2?-dir:dir
   // A narrow walking strip along the wall leaves clearance for the stair run.
   board(0,y, d*.22+1,w,2,d*.44,iron,0,.7)
   if(!i)board(0,y,d*.72,w,2,d*.56,iron,0,.7)
   else board(-s*(edge-11),y,d*.72,22,2,d*.56,iron,0,.7)
   for(const z of [2,d])stroke([[-edge,y,z],[edge,y,z]],2)
   for(const x of [-edge,edge]){
    stroke([[x,y-23,0],[x,y,d],[x,y+rail,d],[x,y+rail,1],[x,y,1],[x,y,d]],r)
    for(let j=1;j<4;j++)stroke([[x,y,d*j/4],[x,y+rail,d*j/4]],.86)
   }
   for(const h of [rail,rail-5,5])stroke([[-edge,y+h,d],[edge,y+h,d]],h===rail?1.6:.78)
   const count=Math.ceil(w/10)
   for(let j=1;j<count;j++){
    const x=w*j/count-edge
    stroke([[x,y,d],[x+.44*Math.sin(j),y+rail,d]],.84)
    stroke([[x,y+1.19,2],[x,y+1.19,i?d*.43:d]],.58,ink)
   }
   if(i===floors-1)continue
   const run=edge-18
   for(const z of [d*.48,d*.96]){
    stroke([[-run*s,y,z],[run*s,y+step,z]],1.7)
    stroke([[-run*s,y+24,z],[run*s,y+step+24,z]],1.15)
    for(let j=0;j<=4;j++)stroke([[s*run*(j/2-1),y+j*step/4,z],[s*run*(j/2-1),y+j*step/4+24,z]],.87)
   }
   for(let j=1;j<11;j++)board(s*run*(j/11*2-1),y+j*step/11,d*.72,2*run/11+1,1.8,d*.5,ink,0,0)
  }
  if(opt.ladder!=='Off'){
   const x=(opt.ladder==='Right'?1:-1)*(edge-15)
   for(const a of [-10,10])stroke([[x+a,rail,d],[x+a,rail,d+5],[x+a,-68,d+5]],1.4)
   for(let j=0;j<7;j++)stroke([[x-10,-4-j*10,d+5],[x+10,-4-j*10,d+5]],1.1)
   if(accent)stroke([[x-9,-64,d+5],[x+9,-64,d+5]],1.75,gold)
  }
 }else if(id!=='treehouse'&&(['scooter','skate','wagon','newsBox'].includes(id)||streetKit.defs[id].layer==='Props')){
  // Anchors are at pavement level. Details are attached to the relevant
  // face in object space, including the lettering and the wheel spokes.
  const {pine,blue,denim,mint,sand,clay,brown,paper,yellow,stone,green,lime,pink}=streetKit.colors(bright?0:(opt.tone??3))
  const sun=accent?'#ffc437':yellow,pi=Math.PI
  const sides=[-1,1]
  const tube=(a,b,r=1.6,c=iron,e=.84,end=r)=>bar(a,b,r,c,end,e,10)
  const drum=(x,z,y,h,r,c,top=r,b=1,n=20)=>bar([x,y,z],[x,y+h,z],r,c,top,b,n)
  const disc=(x,y,z,r,c,d=2,b=.8)=>bar([x,y,z-d/2],[x,y,z+d/2],r,c,r,b,20)
  const dot=(x,y,z,r,c,b=.65)=>shape(a=>new T.SphereGeometry(r+a,10,7).translate(x,y,z),c,b)
  const hoop=(x,y,z,r,t,c,flat=false)=>shape(a=>new T.TorusGeometry(r,t+a,8,32).rotateX(flat?pi/2:0).translate(x,y,z),c,.72)
  function arc(x,y,z,r,start,end,width,c){
   const points=[]
   for(let i=0;i<=14;i++){
    const a=start+(end-start)*i/14
    points.push([x+r*Math.cos(a),y+r*Math.sin(a),z])
   }
   stroke(points,width,c)
  }
  // Short signs use actual ink strokes, with the reverse left blank.
  const glyph={K:["0006","400346"],L:["000646"],M:["0600234046"],X:["0046","4006"],Z:["00400646"],J:["0040453606"],Q:["100105163645413010","2346"],"1":["112026","0646"],"2":["001041420646"],"3":["00402343453606"],"8":["100102334546160104033342413010"],C:['401001051646'],P:['06003041423303'],G:['401001051636444323'],'6':['40100105163645443303'],A:['06103046','1333'],B:['060030414230','033344453606'],D:['06003041453606'],E:['40000646','0333'],F:['400006','0333'],H:['0006','4046','0343'],I:['0040','2026','0646'],N:['06004640'],O:['100105163645413010'],R:['06003041423303','2346'],S:['40100102133344453606'],T:['0040','2026'],U:['000516364540'],V:['002640'],W:['0006234640'],Y:['002340','2326'],'7':['004016']}
  function word(str,x,y,z,h,c=ink,aspect=1,weight=.69){
   const scale=h/6
   Array.from(str).forEach((ch,i)=>{
    for(const path of glyph[ch]||[]){
     const pts=[]
     for(let j=0;j<path.length;j+=2)pts.push([x+((i-(str.length-1)/2)*6.6+Number(path[j])-2)*scale*aspect,y+(3-Number(path[j+1]))*scale,z])
     stroke(pts,weight*scale,c)
    }
   })
  }
  function parasol(x,y,z,r,base=0){
   const peak=y+r*.52
   drum(x,z,base,peak-base,1.8,iron)
   // A continuous, two-sided cloth hem between adjacent ribs.
   for(let i=0;i<12;i++){
    const angle=i*pi/6,fill=i%2?paper:red,tri=[]
    const rim=(j,low)=>[x+r*Math.sin(angle+j*pi/48),y-(low?3+6*Math.sin(j*pi/8):0),z+r*Math.cos(angle+j*pi/48)]
    const tip=[x,peak,z]
    for(let j=0;j<8;j++){
     const a=rim(j,false),b=rim(j+1,false),p=rim(j,true),q=rim(j+1,true)
     for(const [u,v,w] of [[tip,a,b],[a,p,q],[a,q,b]])tri.push(...u,...v,...w,...w,...v,...u)
     bar(p,q,.86,ink);bar(a,b,.51,ink)
    }
    add(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(tri,3)),fill)
    stroke([tip,rim(0,false),rim(0,true)],1.23)
   }
   dot(x,peak+2,z,3,sun)
  }
  function wheel(x,y,z,r){
   hoop(x,y,z,r,1.7,ink)
   hoop(x,y,z,r-2.5,.7,stone)
   for(let i=0;i<8;i++)bar([x,y,z],[x+r*Math.cos(i*pi/4),y+r*Math.sin(i*pi/4),z],.44,iron)
   disc(x,y,z,2.5,iron,6)
  }
  function flowers(x,y,z,size){
   for(let i=0;i<7;i++){
    const a=i*2.4+x*.04,dx=Math.sin(a)*size*.67,dz=Math.cos(a)*size*.49
    const tip=[x+dx,y+size*(.69+.22*Math.sin(5*i)),z+dz],base=V(x+dx*.33,y-1,z+dz*.3)
    const [u,v,w]=tip
    tube(base.toArray(),tip,.69,pine,0,.57)
    const leafCenter=base.clone().lerp(V(...tip),.46)
    shape(b=>new T.SphereGeometry(1,12,8).scale(2.7+b,7+b,.62+b).rotateZ(i%2?.64:-.64).rotateY(a*.6).translate(...leafCenter.toArray()),i%2?green:lime,.55)
    if(i%2)continue
    // Tilt the thin cut-paper rosettes individually so the side view stays legible.
    const turn=Math.sin(a)*1.15,tilt=-.36-.26*Math.cos(i)
    for(let j=0;j<5;j++){
     const angle=j*2*pi/5+i
     shape(b=>new T.SphereGeometry(1,12,8).scale(2+b,3.45+b,.36+b).translate(0,3.3,0).rotateZ(angle).rotateX(tilt).rotateY(turn).translate(u,v,w),i===2?pink:i===6?yellow:paper,.74)
    }
    shape(b=>new T.SphereGeometry(1,12,8).scale(2+b,2+b,1+b).rotateX(tilt).rotateY(turn).translate(u,v,w),i===6?brown:sun,.55)
   }
  }
  function crate(x,y,z,w,h){
   for(const s of sides){
    board(x+s*(w/2-2),y+h/2,z,4,h,32,wood)
    for(let i=0;i<3;i++)board(x,y+(i+.5)*h/3,z+16*s,w,h/3-1,2,i===1?sand:wood,0,.65)
   }
   board(x,y+2,z,w,3,32,brown)
   for(let i=0;i<4;i++)for(const s of sides){
    const u=x+(i-1.5)*w*.22,v=y+h+2+2*Math.sin(i+s)
    dot(u,v,z+7*s,w*.105,s===1?clay:lime)
    bar([u,v+5,z+7*s],[u+2,v+10,z+7*s],1,pine)
   }
  }
  // All road vehicles point down local +X. Each axle turns about its own Z axis.
  const car=streetKit.fleet.find(o=>o.id===id)
  if(car){
   const L=car.L*50,W=car.W*50,H=car.H*50,A=L/2,B=W/2
   const color=({compact:'#587e99',jeep:green,beetle:clay,pickup:red,minibus:mint,taxi:yellow,convertible:mint,delivery:denim,iceCream:pink,police:'#35404a',fireEngine:red,ambulance:paper,sports:red,monster:pine,racer:yellow,camper:sand,schoolBus:yellow,tractor:green,garbage:pine,mixer:clay})[id]
   const rig=['delivery','iceCream','fireEngine','ambulance','camper','garbage','mixer'].includes(id)
   const bus=id==='schoolBus',wagon=id==='monster',bug=id==='beetle',tractor=id==='tractor',race=id==='racer'
   const light=id==='police'||id==='ambulance'||id==='fireEngine'
   const van=bus||id==='minibus',open=id==='convertible'||race
   const glass='#a6c2c6',black='#363532'
   const sedan=['compact','taxi','police','sports'].includes(id)
   // All passenger cars use the compact's tire. Scale the same assembly for heavy vehicles.
   const r=rig||bus?27:18
   const sill=tractor?42:race?32:Math.max(r*1.91,H*(rig?.41:sedan?.568:.54))
   const top=H-(light?9:id==='taxi'?10:2)
   const axle=(x,R)=>{
    anchor=new T.Group();anchor.name='Axle '+x;anchor.userData.radius=R/70
    anchor.position.set(x,R,0);group.add(anchor)
    for(const s of sides){
     const z=s*(B-4)
     disc(x,R,z,R,black,12,0)
     disc(x,R,z+s*6.5,R*.55,'#797974',2,.65)
     disc(x,R,z+s*8,R*.235,stone,1,0)
     bar([x,R+R*.3,z+s*8],[x,R+R*.46,z+s*8],1,stone)
    }
    anchor=null
   }
   const inset=rig||bus?10:sedan?13:10
   axle(A-r-inset,r)
   axle(-A+(tractor?40:r+inset),tractor?30:r)
   if(id==='mixer'||id==='garbage'||id==='fireEngine')axle(-A+3*r+inset+5,r)
   const base=r*.67
   rounded(0,(base+sill)/2,0,L-8,sill-base,W-9,Math.min(16,(sill-base)*.46),color,2.5)
   const front=rig?A-9:bus?A-40:van?A-12:tractor?6:bug?A*.73:sedan?A*.48:A*.59
   const rear=wagon?-A+9:rig?A-87:van?-A+9:tractor?-A+10:bug?-A*.83:id==='pickup'?-A*.22:sedan?-A*.64:-A*.72
   const roof=rig?Math.min(top,sill+63):top
   const slope=bug?29:sedan?(id==='sports'?21:15):wagon||van||rig||tractor||id==='jeep'?11:Math.min(22,(front-rear)*.21)
   const mid=(front+rear)/2
   function cap(inset,z,depth,paint,edge){
    const a=rear+inset,b=front-inset,t=roof-inset,l=sill+inset-1
    const path=new T.Shape()
    path.moveTo(a,l);path.quadraticCurveTo(a+slope*.5,t,a+slope+6,t)
    path.lineTo(b-slope-4,t);path.quadraticCurveTo(b-slope,t,b,l);path.closePath()
    outline(path,0,0,z,depth,paint,edge)
   }
   const width=W-15
   if(!open){
    cap(0,0,width,color,2)
    cap(4.2,0,width+1,glass,1.1)
    for(const s of sides){
     const z=(width/2+1.5)*s
     const n=bus?6:van||wagon?3:rig||tractor?1:2
     for(let i=1;i<n;i++)board(rear+i*(front-rear)/n,(sill+roof)/2,z,4,roof-sill-3,2,color,0,.7)
     if(!rig&&!bus)bar([mid,sill,z],[mid,base+4,z],.8,iron)
     board(mid-8,sill-6,s*(B-4),10,2,2,black,0,0)
     if(!sedan&&!bug)tube([front-20,roof-11,z],[front-26,roof-17,z],1.15,paper,0)
    }
   }else{
    for(const s of sides)rounded(mid-12,sill+6,s*W*.22,10,19,21,4,iron)
   }
   // Wrap glass around the end faces, including the back window.
   for(const s of sides){
    if(s===-1&&(open||rig))continue
    const x=s===1?front:rear
    const pts=[]
    for(let i=0;i<=8;i++){
     const u=i/8,dx=s===1?2*(1-u)*u*slope+u*u*(slope+4):2*(1-u)*u*slope*.5+u*u*(slope+6)
     pts.push([x+s*(1.6-dx),sill+(roof-sill)*(2*u-u*u)])
    }
    for(let i=0;i<7;i++){
     const [x1,y1]=pts[i],[x2,y2]=pts[i+1]
     const a=-Math.atan2(x2-x1,y2-y1)
     add(new T.BoxGeometry(1.6,Math.hypot(x2-x1,y2-y1)+.5,width-8).rotateZ(a).translate((x1+x2)/2,(y1+y2)/2,0),glass)
    }
    for(const z of sides)stroke(pts.map(([x,y])=>[x,y,z*(width/2-4)]),1.6)
    board(x+s*2,sill,0,2,2,width-8,ink,0,0)
   }
   for(const s of sides){
    board(s*(A-3),base+3,0,6,6,W-6,stone)
    board(s*A,base+5,0,1,6,17,paper,0,.6)
    for(const t of sides){
     const lamp=race?4:rig||bus?8:5.5
     const y=sill-lamp-5,z=t*W*.29
     bar([s*(A-8),y,z],[s*(A-1),y,z],lamp+1.6,black,lamp+1.6,0,16)
     bar([s*(A-2),y,z],[s*A,y,z],lamp,s===1?paper:red,lamp,0,16)
    }
   }
   for(let j=0;j<2;j++)board(A-3,sill-10-j*4,0,2,2,W*.28,black,0,0)
   if(rig){
    const back=-A+6,end=rear-5,len=end-back,cx=(back+end)/2
    if(id==='mixer'){
     const drumGeo=new T.LatheGeometry([[0,-.5],[41,-.46],[65,-.15],[64,.13],[30,.47],[0,.5]].map(([x,y])=>new T.Vector2(x,y*(len-16))),20)
     drumGeo.rotateZ(-1.36).translate(cx,sill+57,0)
     add(drumGeo.clone().translate(-cx,-sill-57,0).scale(1.018,1.034,1.034).translate(cx,sill+57,0),ink,true,stone)
     add(drumGeo,stone)
     for(const i of [-1,1])add(new T.TorusGeometry(64,5,6,22).rotateY(pi/2).rotateZ(.21).translate(cx+i*23,sill+57+i*5,0),clay)
    }else{
     const boxTop=id==='fireEngine'?top-32:top
     rounded(cx,(sill+boxTop)/2-3,0,len,boxTop-sill+6,W-6,14,id==='delivery'||id==='iceCream'?paper:color,2)
     board(back-1,(sill+boxTop)/2,0,3,boxTop-sill-13,W-20,stone)
     for(let j=1;j<=4;j++)board(back-3,sill+j*(boxTop-sill)/5,0,1,1,W-21,iron,0,0)
     for(const s of sides){
      const z=s*(B-2),y=(boxTop+sill)/2
      if(id==='ambulance'){
       board(cx,y,z,40,12,2,red,0,0);board(cx,y,z,12,40,2,red,0,0)
      }else if(id==='fireEngine'){
       for(let i=-1;i<=1;i++)board(cx+i*len*.3,y,z,len*.27,boxTop-sill-15,3,stone)
       bar([back,top-11,s*17],[end,top-11,s*17],4,sand,4,1)
      }else if(id==='iceCream'){
       rounded(cx+23,y,z,64,43,3,4,glass)
       for(let i=-3;i<=3;i++)board(cx+23+i*9,y+23,z+s*2,9,9,8,i%2?pink:red,0,.4)
       const cone=new T.Shape()
       cone.moveTo(-14,0);cone.lineTo(0,-26);cone.lineTo(14,0);cone.closePath()
       outline(cone,cx-40,y+3,z,2,sand,1)
       disc(cx-40,y+12,z+s*2,16,pink,2,1)
      }else if(id==='camper'){
       for(const i of [-1,1])rounded(cx+i*len*.235,y,z,len*.39,39,3,6,glass)
       board(cx,y-27,z,len-8,8,2,clay,0,0)
      }else if(id==='garbage'){
       for(let j=-2;j<=2;j++)tube([cx+j*len*.19-12,sill,z],[cx+j*len*.19+12,top-6,z],3,green)
      }else{
       board(cx,y,z,len-8,11,2,denim,0,0)
       disc(cx,y,z+s*2,24,yellow,3)
       for(let j=0;j<3;j++)board(cx,y+8-8*j,z+s*4,26-j*5,3,2,ink,0,0)
      }
     }
     if(id==='fireEngine'){
      for(let x=back;x<end;x+=18)tube([x,top-11,-17],[x,top-11,17],2,stone)
      for(const x of [back+25,end-25])board(x,top-23,0,8,21,41,iron)
     }
    }
   }
   if(light)for(const s of sides)board(mid,roof+4,s*15,14,7,29,s>0?red:denim)
   if(id==='taxi'){
    rounded(mid,roof+4,0,22,10,29,2,paper)
    word('TAXI',mid,roof+4,15.5,5,ink,.82)
   }
   if(bus){
    for(const s of sides){
     board(rear-1,roof-12,s*39,4,8,11,red)
     for(let i=0;i<2;i++)board(0,sill-21-i*21,s*(B-4),L-18,3,2,black,0,0)
    }
    word('SCHOOL BUS',0,sill-32,B-2,10,black)
   }
   // Keep the old asset ID so saved placements also get the new station wagon.
   if(wagon){
    const left=rear+slope+3,right=front-slope-2
    rounded((left+right)/2,roof,0,right-left,4,width+2,1.8,ivory,1)
    for(const s of sides)board(0,sill-2,s*(B-4),L-24,2,1.5,ivory,0,0)
   }
   if(id==='jeep')bar([-A-3,sill,0],[-A+6,sill,0],18,black,18,1.4,18)
   if(id==='pickup'){
    board(-A*.61,sill,0,A*.64,3,W-20,iron)
    for(const s of sides)board(-A*.61,sill+3,s*(B-8),A*.68,6,6,color)
    board(-A+9,sill+3,0,5,6,W-17,color)
   }
   if(id==='tractor')drum(A*.52,0,sill,27,3,iron)
   if(race||id==='sports'){board(-A+14,sill+9,0,16,4,W,ink);for(const s of sides)board(-A+14,sill+4,s*B*.6,4,10,3,iron)}
   for(const s of sides){
    const z=s*(B-4)
    if(id==='taxi')for(let i=-4;i<=4;i++)board(i*6,sill-9+Math.abs(i%2)*5,z,5,5,2,ink,0,0)
    if(id==='police'||bus||van)board(0,sill-6,z,L-18,5,2,id==='police'?stone:bus?ink:paper,0,0)
    if(id==='police'){
     const badge=new T.Shape()
     badge.moveTo(-8,6);badge.lineTo(0,8);badge.lineTo(8,6);badge.quadraticCurveTo(8,-4,0,-9);badge.quadraticCurveTo(-8,-4,-8,6)
     outline(badge,6,sill-12,z+s*2,2,yellow,.7)
     disc(6,sill-12,z+s*3,2,black,1,0)
    }
    if(race||id==='sports'){
     disc(0,sill-9,z+s*2,9,paper)
     if(s>0)word('7',0,sill-9,z+4,9,ink)
    }
   }
  }else switch(id){

   case 'globe':
   case 'lantern':{
    drum(0,0,1,6,13,pine);drum(0,0,7,32,9,iron,6)
    drum(0,0,39,130,4,pine,3)
    for(const y of [38,46,151,160])drum(0,0,y,4,7,iron)
    if(id==='globe'){
     drum(0,0,164,7,9,pine,13);dot(0,186,0,19,paper,1.6)
     drum(0,0,199,7,14,iron,4);dot(0,208,0,3,iron)
    }else{
     drum(0,0,164,33,10,paper,16,1,6)
     for(let i=0;i<6;i++){
      const a=i*pi/3,x=Math.sin(a),z=Math.cos(a)
      tube([10*x,164,10*z],[16*x,197,16*z],.96,iron,.48)
     }
     drum(0,0,196,12,21,pine,4,1,6);dot(0,211,0,3,iron)
    }
    break
   }
   case 'trolley':case 'blueCart':{
    const color=id==='blueCart'?'#3862a0':'#454c47',lip=id==='blueCart'?'#557fba':'#606861'
    for(const a of sides)bar([13*a,5,-12],[18*a,5,-12],5,ink,5,.5,14)
    board(0,25,0,31,42,25,color)
    for(const a of sides)board(11*a,23,13,7,41,5,color,0,.45)
    tube([-8,23,14],[8,23,14],1.15,stone,.32)
    board(0,40,13,32,13,6,color,0,.45)
    board(0,47,0,36,3,34,ink,0,0)
    rounded(0,50,0,38,5,35,1.8,lip)
    board(0,53,0,30,2,26,color,0,.5)
    tube([-17,50,-18],[17,50,-18],1.7,color)
    if(id==='blueCart'){
     const a=[[0,45,16.5],[5,38,16.5],[-5,38,16.5]]
     for(let i=0;i<3;i++){
      const p=a[i],q=a[(i+1)%3],at=t=>p.map((v,j)=>v+(q[j]-v)*t)
      bar(at(.06),at(.64),.53,paper);bar(at(.52),at(.91),1.35,paper,.03)
     }
     word('RECYCLE',0,35,16.6,2.2,paper)
    }else word('32',0,40,16.5,6,paper)
    break
   }
   case 'can':case 'recycle':{
    const rim=id==='recycle'?'#368abe':'#35393e',metal='#a4b3b8',shadow='#434d54'
    drum(0,0,0,3,16,shadow,17)
    drum(0,0,3,48,16,metal,19,.7,32)
    drum(0,0,51,10,19.3,rim,20,.75,32)
    drum(0,0,61,.35,17,ink,17,0)
    board(0,61.6,-5,33,1.5,8,rim,.16,.35)
    for(let i=0;i<32;i++){
     const a=i*pi/16
     for(let j=0;j<6;j++){
      const pt=y=>[(16.12+(y-3)/16)*Math.sin(a),y,(16.12+(y-3)/16)*Math.cos(a)]
      bar(pt(6+j*6),pt(10+j*6),.44,shadow,.44,0,4)
     }
    }
    board(0,46,18.8,18,6,1,pine,0,.32)
    word('NYC',0,46,19.5,3.7,paper)
    word(id==='recycle'?'RECYCLE':'LANDFILL',0,56,20,3.6,paper,.8)
    break
   }
   case 'pay':
    board(0,3,0,38,5,30,iron)
    rounded(0,55,0,32,103,23,5,denim)
    rounded(0,84,12,27,38,3,3,iron)
    word('P',0,93,14,11,paper)
    board(0,77,14,18,8,2,mint)
    board(-1,57,13,17,3,1,ink)
    for(let i=0;i<3;i++)disc(-7+i*7,68,14,2,i===0?red:sun)
    break
   case 'steam':
    board(0,3,0,34,5,34,iron)
    for(let i=0;i<6;i++)drum(0,0,5+14*i,14,11,i%2?paper:clay,11,.45)
    drum(0,0,88,5,13,iron);drum(0,0,93,1,10,ink)
    for(let i=0;i<3;i++){
     const pts=[]
     for(let j=0;j<18;j++)pts.push(V((i-1)*8+Math.sin(j*.43+i)*4,95+2*j+(i%2)*4,4*Math.cos(i*2+j*.25)))
     shape(a=>new T.TubeGeometry(new T.CatmullRomCurve3(pts),22,1.65+a,7),paper,.45)
    }
    break
   case 'crownBox':
    board(0,22,0,39,42,30,clay);board(0,44,0,43,5,33,red)
    board(0,38,16,28,4,3,ink)
    stroke([[-10,24,16],[-7,12,16],[8,12,16],[10,24,16],[5,18,16],[0,27,16],[-5,18,16],[-10,24,16]],1.9)
    break
   case 'postbox':
    for(const s of sides)board(s*14,14,0,5,26,24,iron)
    board(0,36,0,34,32,24,pine)
    bar([0,51,-12],[0,51,12],17,pine,17,1,26)
    board(0,48,13,25,4,4,ink)
    board(0,34,13,18,11,1,paper)
    stroke([[-8,39,14],[0,33,14],[8,39,14]],1)
    break
   case 'stop':case 'yield':case 'oneway':case 'noPark':case 'cycle':{
    drum(0,0,0,145,2.5,iron);drum(0,0,0,6,6,pine)
    if(id==='stop'){
     shape(a=>new T.CylinderGeometry(24+a,24+a,3+2*a,8).rotateY(pi/8).rotateX(pi/2).translate(0,135,4),red,1.3)
     word('STOP',0,135,6,8,paper)
    }else if(id==='yield'){
     for(const [r,z,c] of [[30,4,red],[21,6,paper]])bar([0,135,z-1],[0,135,z+1],r,c,r,.85,3)
    }else if(id==='cycle'){
     board(0,135,4,47,39,3,pine)
     for(const x of sides)arc(11*x,131,6,7,0,pi*2,1.55,paper)
     stroke([[-11,131,6],[-5,142,6],[0,131,6],[-11,131,6],[7,141,6],[11,131,6]],1.55,paper)
    }else{
     if(id==='oneway'){
      disc(0,135,4,23,red,3)
      board(0,135,6,34,8,1,paper,0,0)
     }else{
      const enamel='#fff9ec',paint='#c34336'
      rounded(0,135,4,36,52,2.4,3.8,enamel,.85)
      rounded(0,135,5.3,33.8,49.8,.32,3,paint,0)
      rounded(0,135,5.53,31.6,47.6,.22,2.3,enamel,0)
      word('NO',0,141,5.77,9,paint,.78,.76)
      word('PARKING',0,130,5.77,8,paint,.49,.61)
      for(const y of [115,155])disc(0,y,5.8,.66,iron,.35,0)
     }
    }
    break
   }
   case 'lamp':{
    drum(0,0,0,6,12,pine);drum(0,0,6,30,9,pine,7);drum(0,0,35,4,9,iron)
    drum(0,0,37,143,3.2,iron)
    const curve=new T.CubicBezierCurve3(V(0,179,0),V(0,220,0),V(42,216,0),V(45,191,0))
    shape(a=>new T.TubeGeometry(curve,22,3.2+a,9,false),iron,1.2)
    oval(45,176,0,14,16,14,sun,1.2)
    drum(45,0,180,13,21,pine,4);drum(45,0,179,3,21,iron)
    break
   }
   case 'mail':
    for(const x of sides)for(const z of sides)tube([21*x,0,13*z],[20*x,22,13*z],2.2)
    board(0,40,0,51,51,33,denim)
    bar([-25,64,0],[25,64,0],16.5,denim,16.5,1.1,24)
    board(0,60,17,42,7,3,ink);board(0,65,19,45,2,7,denim)
    board(0,38,17,32,18,2,paper)
    stroke([[-15,46,18.5],[0,36,18.5],[15,46,18.5]],1.1)
    for(const s of sides)disc(20*s,21,17,1.4,iron)
    break
   case 'news':
    board(0,14,0,32,28,25,red);board(0,2,0,39,4,30,iron)
    board(0,48,0,46,47,33,sun);board(0,43,17,37,25,3,paper)
    board(-9,46,19,12,11,1,blue);word('NEWS',0,63,17.4,8)
    for(let i=0;i<4;i++)stroke([[i<3?1:-15,51-i*5,19],[14,51-i*5,19]],.85)
    break
   case 'litter':{
    drum(0,0,0,4,16,pine,16)
    drum(0,0,4,1,15,ink)
    const pt=(i,t)=>[(15+5*t)*Math.sin(i*pi/16),4+t*45,(15+5*t)*Math.cos(i*pi/16)]
    for(let i=0;i<32;i++){
     if(i%4===0)bar(pt(i,0),pt(i,1),.98,pine)
     for(const dir of sides)for(let j=0;j<6;j++)
      bar(pt(i+j*dir,j/6),pt(i+(j+1)*dir,(j+1)/6),.28,'#375549',.28,0,3)
    }
    hoop(0,26,0,17.6,.56,pine,true)
    drum(0,0,48,9,20,pine,21)
    hoop(0,57,0,21,1.1,iron,true)
    drum(0,0,57,.25,19,'#223932',19,0)
    word('KEEP NYC CLEAN',0,52.5,21.2,2.6,paper,.71)
    break
   }
   case 'tub':case 'pot':{
    const tub=id==='tub',r=tub?35:25,h=tub?43:33,c=tub?brown:clay
    drum(0,0,1,h-5,r*.76,c,r);drum(0,0,h-6,6,r+2,c)
    if(tub)for(const y of [8,30])hoop(0,y,0,r*.76+y*.24,1.4,iron,true)
    drum(0,0,h,1,r-2,iron);flowers(0,h,0,r)
    break
   }
   case 'planter':
    board(0,16,0,107,30,38,clay);board(0,32,0,112,7,43,sand)
    board(0,36,0,102,1,34,brown)
    for(const x of [-35,0,35])flowers(x,36,0,26)
    break
   case 'guard':case 'fence':{
    const fence=id==='fence',w=fence?66:72,h=fence?63:36
    const finish=fence?'#404d46':iron
    for(const z of fence?[0]:[-34,34]){
     for(let i=0;i<=w*2;i+=12){
      tube([i-w,0,z],[i-w,h,z],1.15,finish,fence?0:.54)
      if(fence)dot(i-w,h,z,3,finish,0)
     }
     for(const y of [4,h-5])tube([-w,y,z],[w,y,z],1.5,finish,fence?0:.84)
    }
    if(!fence)for(const x of sides){
     for(const y of [4,h-5])tube([w*x,y,-34],[w*x,y,34],1.5)
     for(let i=1;i<6;i++)tube([w*x,0,-34+i*68/6],[w*x,h,-34+i*68/6],1.15,iron,.54)
    }
    else for(const x of sides)board(x*w,2,0,9,4,17,finish,0,0)
    break
   }
   case 'board':
    for(const s of sides){
     board(0,38,s*12,48,74,4,sand,-s*.31)
     for(const x of sides)tube([x*22,1,s*24],[x*22,75,0],2,wood)
    }
    board(0,40,14,37,57,2,pine,-.31)
    word('HOT',0,57,11.2,8,paper)
    stroke([[-9,42,17],[-7,29,21],[6,29,21],[8,42,17],[-9,42,17]],1.6,paper)
    arc(8,36,19.5,5,-pi/2,pi/2,1.5,paper)
    break
   case 'crate':crate(0,0,0,65,28);break
   case 'fruit':
    for(const x of sides)for(const z of sides)tube([x*58,0,z*17],[x*58,116,z*17],2,pine)
    for(const y of [6,48]){
     board(0,y,0,126,4,43,pine)
     for(const s of sides)crate(30*s,y+3,0,57,23)
    }
    for(let i=0;i<6;i++){
     const x=(i-2.5)*22,c=i%2?paper:red
     board(x,118,0,22,4,51,c,.19)
     board(x,107,25,22,12,3,c);oval(x,102,25,11,5,2,c)
    }
    break
   case 'table':
    drum(0,0,9,43,3,iron);drum(0,0,51,7,49,sun)
    for(const x of sides)for(const z of sides)tube([0,13,0],[x*23,1,z*19],2.1)
    drum(17,8,59,16,7,paper);hoop(25,67,8,4,1.2,iron)
    break
   case 'chair':
    for(const x of [-19,19]){
     tube([x,1,17],[x,63,-22]);tube([x,1,-17],[x,30,25])
     dot(x,17.4,6.7,2.6,wood)
    }
    board(0,30,12,44,5,33,mint)
    board(0,54,-15.1,44,23,4,mint,-Math.atan2(39,62))
    break
   case 'parasol':parasol(0,108,0,74);break
   case 'scooter':
    for(const x of [-40,40]){
     disc(x,10,0,9,iron,6)
     for(const side of sides)disc(x,10,side*3,4,paper,1,.5)
    }
    board(-5,12,0,68,5,17,pine)
    for(const z of [-4,4]){
     tube([25,12,z],[37,32,z],2.4,pine)
     tube([40,10,z],[37,32,z],1.9,iron)
    }
    tube([37,31,0],[29,85,0],2.6,pine)
    tube([29,85,-19],[29,85,19],1.85,iron)
    for(const side of sides)tube([29,85,side*10],[29,85,side*20],2.65,wood)
    drum(36,0,35,4,3.4,wood)
    break
   case 'skate':
    board(0,13,0,78,3,26,wood)
    board(0,14.6,0,74,.8,24,iron,0,0)
    for(const side of sides){
     shape(a=>new T.BoxGeometry(12+2*a,3+2*a,26+2*a).rotateZ(side*.32).translate(44*side,14.8,0),wood)
     disc(29*side,5.5,0,2.4,iron,21)
     board(29*side,9,0,6,5,6,iron)
     for(const z of [-10,10])disc(29*side,5.5,z,4.8,red,5)
    }
    break
   case 'wagon':
    board(0,18,0,73,6,42,red)
    for(const side of sides){
     board(0,27,side*20,75,14,3,red)
     board(0,34,side*20,76,2,4,wood)
     board(36*side,27,0,3,15,38,red)
     for(const x of [-24,24]){
      disc(x,10,side*21,9,iron,6)
      disc(x,10,side*24,4,ivory,2)
     }
    }
    tube([34,18,0],[94,53,0],1.7,iron)
    tube([94,53,-8],[94,53,8],2.5,wood)
    break
   case 'newsBox':{
    const v=opt.edition||0,c=['#bc4255','#dc6943','#298278'][v],low=['#873343','#aa4c37','#215954'][v],y=v===1?91:98
    rounded(0,3,0,49,6,39,2,low)
    rounded(0,26,0,v===1?30:44,46,33,3,c)
    rounded(0,(y+42)/2,0,46,y-42,37,4,c)
    board(0,y,0,47,4,41,c,.09)
    rounded(0,65,19,39,42,2,2,low,.45)
    rounded(0,65,20.2,34,36,1,1,'#273739',0)
    for(let j=0;j<4;j++)board(-1,49+j*1.6,21,27,1.2,1,ivory,0,0)
    if(v!==2){
     board(-2,66,21,21,25,1,ivory,0,0)
     board(-2,75,22,18,3,.4,low,0,0)
     board(-6,67,22,8,8,.5,denim,0,0)
     for(let i=0;i<6;i++)board(i<4?3:-2,70-i*2.5,22,i<4?7:17,.8,.4,iron,0,0)
     stroke([[-14,72,22.5],[-9,80,22.5]],.84,ivory)
     rounded(18,65,22,3,14,4,1,c)
    }
    word('FREE',0,y-7,19.2,6,ivory,1,.96)
    board(0,28,17.1,v===1?26:35,16,1,v===0?denim:low,0,.3)
    word(['POST','SUN','DAILY'][v],0,29,18,7,ivory,.87,.92)
    for(const [x,h] of [[-11,13],[10,40]])board(x,h,17.6,8,4,.7,x>0?ivory:gold,0,0)
    stroke([[-9,9,18],[-6,17,18],[-4,8,18],[0,15,18],[3,9,18],[7,17,18],[6,7,18],[11,12,18]],.83,ivory)
    break
   }
   case 'bike':{
    const v=opt.bikeStyle??0,road=v===1,city=v===3,paint=opt.paint||['#56bcb1','#99bcdc','#ffbf24','#364c50'][v]
    const tyre='#302e2c',steel='#acb6ad',leather='#744634',trim=v===2?'#4dc2c0':'#ed6252'
    const top=[-13,v===0?46:54,0],head=[23,56,0],hub=[0,24,0]
    for(const x of [-36,36]){
     const t=road?1.8:v===0?3.1:2.35
     hoop(x,24,0,24-t,t,tyre)
     shape(a=>new T.TorusGeometry(24-2*t,.92+a,6,32).translate(x,24,0),ivory,0)
     for(let i=0;i<14;i++)bar([x,24,(i%2?1:-1)*1.7],[x+(24-2*t)*Math.cos(i*pi/7),24+(24-2*t)*Math.sin(i*pi/7),0],.31,iron)
     disc(x,24,0,2.6,tyre,10,.32)
    }
    for(const s of sides){
     const rear=[-36,24,4*s]
     tube(rear,top,1.13,paint,.35);tube(rear,hub,1.22,paint,.35)
     tube([36,24,4*s],head,1.39,paint,.38)
     bar([-36,24+3*s,5],[0,24+6*s,5],.48,tyre)
    }
    if(city)stroke([[-5,35,0],[4,36,0],[12,40,0],[19,48,0],head],2.16,paint)
    else tube(top,head,1.94,paint,.48)
    tube(hub,head,2.1,paint,.51);tube([9.2,36.8,0],[13.8,43.2,0],2.23,trim,0)
    tube(hub,top,1.82,paint,.4);tube(top,[-17,62,0],1.26,steel,.35)
    oval(-17,63,0,9,2.25,4.7,city?leather:tyre,.6)
    tube(head,[20,68,0],1.32,steel,.3)
    for(const s of sides){
     const grip=[city?14:23,road?69:74,s*14]
     tube([20,68,0],grip,1.15,steel,.32)
     stroke([grip,[grip[0]-6,grip[1],s*16]],2.4,city?leather:tyre)
     if(road)stroke([grip,[27,68,s*14],[28,64,s*14],[25,61,s*14],[20,61,s*14]],2.05,tyre)
     if(opt.ridePedals){
      const arm=new T.Group(),pad=new T.Group()
      arm.name='Crank '+s;pad.name='Pedal '+s
      arm.position.set(0,24,0);pad.position.set(s*7,24+s*6,s*11)
      group.add(arm,pad);(group.userData.pedals??=[]).push({s,arm,pad,grip})
      anchor=arm
      bar([0,24,s*6],[s*7,24+s*6,s*6],1.1,tyre)
      bar([s*7,24+s*6,s*6],[s*7,24+s*6,s*11],1,tyre)
      anchor=pad
      board(s*7,24+s*6,s*11,8,1.8,7,tyre,0,.28)
      anchor=null
     }else{
      bar([0,24,s*6],[s*7,24+s*6,s*6],1.1,tyre)
      board(s*7,24+s*6,s*9,6,1.8,6,tyre,0,.28)
     }
    }
    hoop(0,24,5,5.7,1,iron);disc(0,24,0,2.5,steel,13,.4)
    dot(-29,37,0,2,red);dot(24,62,0,2.25,ivory)
    if(road||v===2){
     tube([-1,34,0],[-5,45,0],3,trim,.43)
     tube([-5,45,0],[-6,48,0],1.5,tyre,.2)
    }
    if(v===2){
     bar([-36,24,-5],[-43,74,-5],.6,tyre)
     const flag=new T.Shape();flag.moveTo(-43,74);flag.lineTo(-61,70);flag.lineTo(-42,65);flag.closePath()
     outline(flag,0,0,-5,1,trim,.35)
    }
    if(city){
     board(37,52,0,25,2,17,iron)
     for(const s of sides){
      for(let i=-2;i<=2;i++)bar([37+i*5,53,s*8],[37+i*6,65,s*10],.54,tyre)
      for(let i=0;i<4;i++)bar([27-i*.66,53+4*i,s*(8+i*.66)],[47+i*.66,53+4*i,s*(8+i*.66)],.58,tyre)
      bar([37+s*12,65,-10],[37+s*12,65,10],.58,tyre)
     }
     for(let i=-1;i<=1;i++){
      const x=37+i*7,y=77-Math.abs(i)*4
      bar([37+i*4,53,0],[x,y,0],.54,pine)
      oval(x+2,y-6,0,2.5,1.3,1,green,0)
      for(let j=0;j<5;j++)dot(x+2*Math.cos(j*1.257),y+2*Math.sin(j*1.257),0,1.75,i?pink:red,0)
      dot(x,y,0,1.8,gold,0)
     }
    }
    break
   }
   case 'rack':
    for(const s of sides)tube([23*s,0,0],[23*s,29,0],3,blue)
    shape(a=>new T.TorusGeometry(23,3+a,9,24,pi).translate(0,29,0),blue,1)
    for(const s of sides)drum(s*23,0,0,3,5,iron)
    break
   case 'post':
    drum(0,0,0,172,3,iron);drum(0,0,0,9,7,pine);dot(0,172,0,3.3,iron)
    board(0,154,4,103,23,4,pine);word(opt.street||'UNION ST',0,154,6.6,Math.min(10,83/(opt.street||'UNION ST').length),paper)
    board(0,126,4,73,22,4,pine);word(opt.avenue||'7 AV',0,126,6.6,Math.min(10,62/(opt.avenue||'7 AV').length),paper)
    break
   case 'cone':
    board(0,4,0,38,6,38,iron)
    drum(0,0,7,15,15,clay,10);drum(0,0,22,10,10,paper,7);drum(0,0,32,13,7,clay,3)
    drum(0,0,45,.8,2,ink)
    break
   case 'signal':{
    const shell='#db942e',walk=opt.live?'#fefcef':paper,hand='#ff633b'
    drum(0,0,0,170,4.3,pine);drum(0,0,0,13,7,iron)
    for(const y of [100,154]){
     drum(0,0,y-2,4,5.6,stone)
     tube([5,y,0],[48,y,0],2.4,shell)
    }
    rounded(34,127,0,51,50,16,4,shell)
    rounded(34,127,8,46,45,3,3,'#252a2e',.5)
    for(const x of [14,54])for(const y of [108,146])disc(x,y,10,.65,stone,.6,0)
    if(opt.live||!opt.stop){
     disc(36,140,10,3.5,walk,1,0)
     stroke([[24,128,10],[26,133,10],[34,135,10],[39,129,10],[45,126,10]],2.3,walk)
     bar([34,135,10],[31,124,10],3,walk)
     stroke([[21,112,10],[31,125,10],[37,121,10],[41,112,10]],2.95,walk)
    }
    if(opt.live||opt.stop){
     board(32,124,10,15,12,1,hand,0,0)
     board(32,116,10,11,6,1,hand,0,0)
     for(let i=0;i<4;i++)bar([26+4*i,129,10],[26+4*i,[137,141,143,140][i],10],1.48,hand)
     bar([37,121,10],[46,132,10],2.2,hand)
    }
    break
   }
   case 'subway':
    // Opening at +Z. Below-grade risers darken toward the sign.
    board(0,-27,-34,162,54,3,ink,0,0)
    for(let i=0;i<7;i++){
     const z=30-i*10,y=-1-7*i
     const c=new T.Color(stone).multiplyScalar(1-i*.125)
     board(0,y-4,z,156,8,10,'#'+c.getHexString(),0,0)
     board(0,y-.4,z+4,156,1,2,ink,0,0)
     for(const s of sides)board(78*s,y/2,z,3,-y,10,iron,0,0)
    }
    for(const s of sides)board(86*s,1,0,15,3,72,pine)
    board(0,1,-33,160,3,6,pine)
    for(const s of sides){
     const x=81*s
     drum(x,-30,0,123,4,pine);drum(x,32,0,61,3,pine)
     for(let i=0;i<5;i++)tube([x,-1,i*12-24],[x,61,i*12-24],1.2)
     tube([x,62,-30],[x,62,32],2,pine);tube([x,5,-30],[x,5,32],2,pine)
     oval(x,127,-30,15,15,15,paper);drum(x,-30,127,14,15.8,green,6)
    }
    board(0,90,-30,169,40,6,'#252a2e')
    board(0,106,-26.8,168,1,.3,paper,0,0)
    word('SUBWAY',-50,88,-26,12,paper,.74)
    for(const s of sides){
     const x=17+s*15
     disc(x,88,-25,13,s===1?'#75a444':'#de753d',2,0)
     word(s===1?'G':'F',x,88,-23,13,paper)
    }
    stroke([[53,98,-25],[71,79,-25],[71,92,-25]],3,paper)
    stroke([[71,79,-25],[58,79,-25]],3,paper)
    break
   case 'fountain':{
    const navy='#354e60',steel='#547184',brass='#cf9e4a',silver='#acc7cd'
    drum(12,0,0,3,13,navy,12)
    drum(12,0,3,5,12,steel,9)
    drum(12,0,8,31,9,navy,4.6)
    for(const [y,r] of [[3,12],[8,9],[36,5.4],[47,6]])hoop(12,y,0,r,.83,steel,true)
    for(let j=0;j<20;j++){
     const a=j*pi/10
     tube([12+9.5*Math.sin(a),5,9.5*Math.cos(a)],[12+8.5*Math.sin(a),8,8.5*Math.cos(a)],.46,steel,0)
    }
    oval(12,43,0,6.6,7,6.6,steel)
    oval(12,49,0,5,2.8,5,navy)
    const arm=new T.Shape()
    arm.moveTo(13,34);arm.bezierCurveTo(6,42,0,42,-13,40);arm.lineTo(-13,47)
    arm.quadraticCurveTo(0,49,13,46);arm.closePath()
    outline(arm,0,0,0,6,navy,.88)
    rounded(-13,42,0,13,8,11,2,navy)
    disc(-13,42,6,2.75,steel,1.4)
    disc(-13,42,7,1.8,silver,1)
    const profile=[[0,45],[6,45],[13,48],[15,51],[14,51],[10,49],[4,48],[0,48]]
    add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),36).translate(-13,0,0),brass)
    hoop(-13,51,0,14.5,1,'#f1c66e',true)
    drum(-13,0,48,1,2.4,navy)
    drum(-22,0,48,5,2.1,silver)
    oval(-22,53,0,2.2,1.8,2.1,silver)
    for(const s of sides)tube([-22,49,s*2.6],[-22,55,s*2.6],.52,steel,.45)
    const path=Array.from({length:21},(_,i)=>V(...fountainJet(i/20)))
    add(new T.TubeGeometry(new T.CatmullRomCurve3(path),20,.66,6,false),'#85c7d7')
    break
   }
   case 'glassTower':{
    const frame='#343138',panes=['#b93956','#ec9378','#efa832','#244f78','#659db3','#b3d7d3','#f6e9ca','#d189a6','#638369','#614e78']
    for(const s of sides)for(const q of sides){
     const a=33*s,b=33*q
     board(a,3,b,11,6,11,frame)
     tube([a,1,b],[a,62,b],2.4,frame)
     tube([a,7,b],[-a,56,b],1.35,frame,.45)
     tube([a,7,b],[a,56,-b],1.35,frame,.45)
    }
    board(0,61,0,108,6,108,frame)
    drum(0,0,63,115,49.7,frame,49.7,1,48)
    let seed=463
    const pick=()=>((seed=seed*16807%2147483647)-1)/2147483646
    const step=pi/12
    function pane(a,b,y,h,c){
     const panel=new T.CylinderGeometry(50.5,50.5,h-1.3,4,1,true,a+.012,b-a-.024)
     add(panel.translate(0,y+h/2,0),c)
    }
    for(let j=0;j<24;j++){
     const a=j*step
     let y=64,prev=-1
     while(y<177){
      let h=9+Math.floor(pick()*21)
      if(y+h>169)h=177-y
      let index=Math.floor(pick()*panes.length)
      if(index===prev)index=(index+3)%panes.length
      prev=index
      if(pick()<.29){
       pane(a,a+step*.47,y,h,panes[index])
       pane(a+step*.47,a+step,y,h,panes[(index+4)%panes.length])
      }else pane(a,a+step,y,h,panes[index])
      y+=h
     }
    }
    for(const y of [64,101,139,177])hoop(0,y,0,50.8,1.1,frame,true)
    drum(0,0,178,24,56,'#617e8b',3)
    for(let j=0;j<12;j++)tube([56*Math.sin(j*pi/6),178,56*Math.cos(j*pi/6)],[0,203,0],.78,frame,0)
    dot(0,203,0,3,sun)
    break
   }
   case 'stoopSale':{
    const hues=[denim,red,leaf,yellow,pink,blue]
    for(const s of sides)for(const q of sides)tube([s*29,1,q*12],[s*23,35,q*10],1.6,brown)
    board(0,35,0,66,3,28,wood)
    board(0,10,0,54,2,22,brown)
    for(let i=0;i<5;i++){
     board(-17+i%2,38+i*3.3,3,21-i%3,3,14,hues[i])
     board(-17+i%2,38+i*3.3,10.1,12,1,.4,ivory,0,0)
    }
    // Flea-market lamp with a scalloped shade.
    drum(19,0,37,2,8,iron)
    drum(19,0,39,16,1.4,iron)
    oval(19,43,0,5,6,5,mint)
    drum(19,0,53,11,11,ivory,6)
    for(let i=0;i<14;i++)dot(19+9.6*Math.cos(i*pi/7),53,9.6*Math.sin(i*pi/7),2,ivory,.4)
    dot(19,65,0,1.8,wood)
    board(0,48,-12,2,45,2,brown)
    board(0,74,-12,55,29,2,ivory)
    word('STOOP',0,80,-10,8,ink,1,.85)
    word('SALE',0,68,-10,9,red,1,.9)
    for(const s of sides)board(s*22,88,-10,6,5,1,sand,0,0)
    // A crate of records and a portrait of the local royalty.
    board(35,8,14,28,16,21,wood)
    for(let i=0;i<6;i++)board(35+i%2,17+i*.65,21-3*i,23,17,2,hues[i])
    disc(35,18,22,7,ink,1)
    disc(35,18,23,2.2,ivory,1,0)
    board(35,9,25,15,7,1,ivory)
    word('1',35,9,26,4)
    board(-33,16,13,26,32,3,brown)
    board(-33,16,15,22,28,1,denim)
    oval(-34,11,16,7,7,1.3,ivory)
    disc(-32,18,16,5,ivory)
    dot(-30,19,17.5,.8,ink,0)
    bar([-28,17,17],[-24,16,17],1.6,yellow,.1,.4)
    for(const j of [-1,0,1])bar([-32+2*j,22,17],[-32+3*j,26,17],1.7,yellow,.3,.35)
    break
   }
   case 'roof':
    for(const s of sides)for(const q of sides){
     tube([s*33,1,q*27],[s*33,56,q*27],2.2)
     tube([s*33,4,q*27],[-s*33,52,q*27],1.1)
    }
    drum(0,0,51,79,44,brown,46)
    for(let i=0;i<20;i++){
     const a=i*pi/10
     tube([44*Math.sin(a),52,44*Math.cos(a)],[46*Math.sin(a),128,46*Math.cos(a)],.62,iron,0)
    }
    for(const y of [65,107,129])hoop(0,y,0,44+y*.02,1.6,ink,true)
    drum(0,0,130,34,56,denim,1)
    break
   case 'ball':
    oval(0,16,0,15,15,15,clay,1.4)
    for(const rot of [0,pi/2])add(new T.TorusGeometry(15,.7,6,40).rotateY(rot).translate(0,16,0),ink)
    for(const s of sides)add(new T.TorusGeometry(13,.7,6,40).rotateX(pi/2).translate(0,16+s*7.5,0),ink)
    break
   case 'cat':{
    // Draw one continuous silhouette, then taper the sides toward the back.
    const cat=new T.Shape()
    cat.moveTo(-19,1)
    cat.bezierCurveTo(-29,6,-24,22,-12,22)
    cat.quadraticCurveTo(-5,23,0,19)
    cat.quadraticCurveTo(-4,26,-1,39)
    cat.quadraticCurveTo(1,41,7,34)
    cat.quadraticCurveTo(12,35,16,33)
    cat.quadraticCurveTo(24,41,24,37)
    cat.bezierCurveTo(25,26,27,19,19,15)
    cat.quadraticCurveTo(17,12,18,7)
    cat.bezierCurveTo(26,6,24,0,19,1)
    cat.quadraticCurveTo(2,0,-19,1)
    outline(cat,0,0,0,15,ink,0)
    for(const s of sides){
     const z=s*7.7
     for(const x of [6,17])oval(x,25,z,1.8,2.15,.5,sun,0)
     stroke([[10,21,z],[11,20,z],[12,21,z]],.76,paper)
     for(let i=0;i<3;i++)stroke([[-18+4*i,17-i,z],[-16+4*i,14-i,z]],.78,paper)
     stroke([[7,1,z],[8,5,z],[11,6,z]],.77,paper)
    }
    add(new T.TubeGeometry(new T.CatmullRomCurve3([[-16,7,0],[-26,10,0],[-30,22,-2],[-26,29,-2],[-22,26,-2]].map(p=>V(...p))),26,2.35,9),ink)
    dot(-22,26,-2,2.35,ink,0)
    break
   }
   case 'pigeon':{
    const joint=(name,x,y,z)=>{
     anchor=new T.Group();anchor.name=name;anchor.position.set(x,y,z);group.add(anchor)
     return anchor
    }
    for(const s of sides){
     joint("Foot"+s,-2,10,s*4)
     tube([-2,1,s*4],[-2,12,s*4],.9,ink,0);bar([-3,1,s*4],[4,1,s*4],.9)
     joint("Wing"+s,1,15,s*5)
     shape(()=>new T.SphereGeometry(1,26,14).scale(11.6,5.7,3.1).rotateZ(-.18).translate(-5.7,13.25,s*6.15),denim,0)
     for(let i=0;i<2;i++)stroke([[-11+i*3,14,s*(8.6+i*.49)],[-9+i*3,11,s*(8.9+i*.25)]],.68)
    }
    anchor=null
    oval(-3,13,0,13,9,8,blue,.87)
    tube([-9,14,0],[-22,18,0],4,denim,.7,2)
    joint('Head',6,16,0)
    oval(8,20,0,6,8,6,pine);dot(10,28,0,7,blue)
    tube([15,26,0],[22,25,0],2.5,sun,.6,.4)
    const head=anchor,eyes=joint('Eyes',11,29,0)
    for(const s of sides)dot(11,29,s*6.5,1.3,ink,0)
    head.add(eyes)
    // Geometry is baked in model space. Offset the nested eye pivot after batching.
    group.scale.setScalar(streetKit.propScale.pigeon[0])
    break
   }
   case 'shrub':{
    // One low, lobed mass, with a few ink curls that follow the surface.
    const hedge=(a,t,b=0)=>{
     const u=Math.sin(a)*Math.cos(t),v=Math.sin(t),w=Math.cos(a)*Math.cos(t)
     const soft=x=>Math.sign(x)*Math.pow(Math.abs(x),.63)
     const bump=1+.053*Math.sin(9*u+2*v)*Math.cos(6*w)+.044*Math.sin(8*w-4*v)+.024*Math.cos(11*v+4*w)
     return [soft(u)*(62+b)*bump,Math.max(-b,28+soft(v)*(28+b)*bump+3*Math.sin(u*5)+1.8*Math.cos(w*6)),soft(w)*(30+b)*bump]
    }
    shape(b=>{
     const geo=new T.SphereGeometry(1,96,48),p=geo.attributes.position
     for(let i=0;i<p.count;i++){
      const a=Math.atan2(p.getX(i),p.getZ(i)),t=Math.asin(p.getY(i))
      p.setXYZ(i,...hedge(a,t,b))
     }
     return geo
    },leaf,1.5)
    for(let j=0;j<15;j++){
     const a=j*2.4,t=.21+.48*Math.sin(j*4.1)
     const pts=[]
     for(let i=0;i<=14;i++)pts.push(hedge(a+(i-7)*.013,t+.095*Math.sin(i*pi/7),.54))
     stroke(pts,1.12,j%3?dark:ink)
    }
    break
   }
   case 'box':
    board(0,25,0,8,50,9,brown);board(0,67,0,55,44,32,sun)
    board(0,66,17,45,34,3,paper)
    for(let i=0;i<6;i++){
     const h=16+(i*7)%12
     board(-17+7*i,50+h/2,20,6,h,4,[pine,clay,blue][i%3],0,.55)
    }
    for(const s of sides)shape(a=>new T.BoxGeometry(40+a*2,5+a*2,41+a*2).rotateZ(-s*.5).translate(s*17,98,0),red,1)
    break
   case 'cart':
    for(const x of [-54,54])for(const z of sides)wheel(x,15,z*23,12.5)
    board(0,43,0,146,48,43,stone);board(0,68,0,154,4,49,iron)
    board(0,44,23,112,26,3,sun);word('HOT DOGS',0,44,25.4,11)
    board(33,83,-5,55,23,29,blue)
    for(const s of sides){drum(-46+s*8,8,71,17,5,s===1?sun:red);drum(-46+s*8,8,88,5,3,paper,1)}
    parasol(-3,111,-13,74,69)
    break
   case 'tubing':
    // The regulation court has a deeper setback than a sidewalk hoop.
    {const z=opt.postZ??-15
     drum(0,z,0,135,4,iron);drum(0,z,0,6,10,iron)
     if(z<-15){
      tube([0,132,z],[0,132,-12],3.5)
      tube([0,105,z],[0,130,-12],2.4)
     }
    }
    board(0,148,-9,99,66,7,paper)
    board(0,135,-5,40,33,1,ink);board(0,135,-4,35,28,1,paper,0,0)
    hoop(0,119,19,23,2.1,red,true)
    // Knot adjacent strands together. The last row ends in loose loops.
    for(let row=0;row<5;row++){
     const knot=(j,i)=>{
      const a=(i+(j%2)*.5)*pi/6,r=(opt.postZ==null?[22,20,17,14,13,13.5]:[22,21,20,19.8,19.6,19.8])[j]
      return [r*Math.sin(a),118-6.4*j+(j===5?1.35*Math.sin(3*a):0),19+r*Math.cos(a)]
     }
     for(let i=0;i<12;i++)for(const j of [i,i+(row%2?1:-1)])bar(knot(row,i),knot(row+1,j),.61,ink)
    }
    break
   case 'meter':
    drum(0,0,0,7,10,iron);drum(0,0,7,60,3.8,denim);drum(0,0,61,7,7,iron)
    board(0,80,0,27,29,19,denim)
    disc(0,95,0,18,denim,20);disc(0,95,11,14,paper)
    arc(0,95,12.6,10,.15,2.98,1.2,iron)
    for(let i=0;i<5;i++){
     const a=.3+i*.64
     bar([7*Math.cos(a),95+7*Math.sin(a),13],[10*Math.cos(a),95+10*Math.sin(a),13],.66,ink)
    }
    stroke([[0,93,13],[-5,102,13]],1.1,red);disc(0,94,13,1.7,red)
    board(-4,74,10,11,2,2,ink,0,.4);disc(7,74,11,3.4,sun)
    board(0,81,-10,19,20,2,iron)
    break
   case 'bollard':
    drum(0,0,0,5,13,iron);drum(0,0,5,8,10,pine,8)
    drum(0,0,12,38,7,pine);drum(0,0,48,7,7.3,sun);drum(0,0,55,6,8,pine,10)
    drum(0,0,60,4,11,iron);oval(0,65,0,9,7,9,pine)
    for(let i=0;i<8;i++){
     const u=i*pi/4
     bar([7*Math.cos(u),15,7*Math.sin(u)],[7*Math.cos(u),43,7*Math.sin(u)],.72,iron)
    }
    break
   case 'phone':
    // Keep the old map key so existing lots get the new station.
    board(0,3,0,41,5,29,iron)
    rounded(0,73,-3,43,138,17,7,pine)
    rounded(0,119,6,36,34,3,5,paper)
    stroke([[2,131,8],[-6,118,8],[5,119,8],[-2,107,8]],3.7,sun)
    word('CHARGE',0,94,6.3,6,paper)
    board(0,73,7,33,21,4,iron)
    for(const side of sides){
     const x=side*9
     board(x,77,10,10,5,2,paper,0,.52)
     board(x,77,11.2,6,1.7,1,ink,0,0)
     stroke([[x,71,10],[x,65,16],[x,55,17],[x+side*4,52,17],[side*15,56,17],[side*15,62,17]],1.5)
     board(side*15,63,17,3,5,3,sun,0,.5)
    }
    board(0,48,13,42,4,21,denim)
    board(0,51,23,42,4,2,iron)
    break
   case 'bus':
    drum(0,0,0,6,9,pine);drum(0,0,6,178,3,iron)
    board(0,142,4,44,43,4,paper)
    for(const s of sides){
     const z=4+s*3
     disc(0,176,z,24,denim,3);board(0,177,z+2*s,27,23,3,paper)
     board(0,180,z+4*s,22,10,2,blue)
     for(const u of sides){
      disc(u*9,170,z+4*s,2,sun)
      board(u*9,163,z+2*s,5,5,2,ink)
     }
    }
    word('B67',0,141,7,10,denim);board(0,128,7,42,7,2,red)
    board(0,88,4,28,40,5,paper)
    for(let i=0;i<4;i++){
     disc(-8,100-i*8,7,1.8,i===0?red:pine,1,.3)
     bar([-5,100-i*8,7],[9,100-i*8,7],.7,denim)
    }
    break
   case 'traffic':{
    const metal='#788184',shell='#e39930',offset=opt.mast===false?0:-289,y0=offset?279:195
    drum(0,0,0,8,13,iron);drum(0,0,8,19,11,metal,7)
    drum(0,0,27,offset?346:123,5.4,metal,3.8)
    if(offset){
     const arm=t=>[offset*t,286+94*t-43*t*t,0]
     for(let j=0;j<9;j++)tube(arm(j/9),arm((j+1)/9),3.5-j*.14,metal,.65)
     tube([0,367,0],arm(.96),.84,iron,.3)
     for(const y of [282,361])drum(0,0,y,8,6,iron)
     tube(arm(1),[offset,y0+42,0],3,metal)
     board(0,255,6,55,14,2,pine)
     word(opt.avenue||'8 AVE',0,255,7.5,8,paper)
     board(0,230,6,54,14,2,ink)
     word('ONE WAY',-5,230,7.5,6,paper)
     stroke([[13,230,8],[22,230,8],[18,234,8],[22,230,8],[18,226,8]],1.25,paper)
    }
    rounded(offset,y0,0,33,90,24,4,shell)
    board(offset,y0,12,28,84,2,'#34383a')
    for(let i=0;i<3;i++){
     const y=y0+27-27*i
     disc(offset,y,14,12,iron,3);disc(offset,y,16,9,opt.live?['#ee3938','#ffc132','#54cc80'][i]:[red,yellow,green][i])
     shape(a=>new T.CylinderGeometry(12+a,12+a,14+2*a,16,1,true,-pi/2,pi).rotateX(-pi/2).translate(offset,y,21),shell,.7)
    }
    break
   }
   case 'pump':
    board(0,2,0,39,4,17,iron);drum(0,0,4,52,6,red);drum(0,0,55,5,8,iron)
    drum(0,0,60,19,2.2,denim);tube([-19,79,0],[19,79,0],2.7,iron)
    for(const s of sides)tube([6*s,79,0],[20*s,79,0],3.4,pine)
    disc(0,23,7,9,iron,5);disc(0,23,10,7,paper)
    stroke([[0,22,11.5],[4,26,11.5]],1,red)
    const hose=new T.CubicBezierCurve3(V(4,7,0),V(41,2,0),V(15,80,0),V(7,47,0))
    add(new T.TubeGeometry(hose,36,1.7,8,false),ink)
    tube([7,47,0],[7,40,0],2.5,iron)
    break
   case 'dolly':
    for(const s of sides){
     const x=s*17
     tube([x,5,0],[x,91,-13],2.2,red);tube([x,91,-13],[x,94,-26],2.6,iron)
     bar([x-s*2,11,-7],[x+s*6,11,-7],10,ink,10,0,20)
     bar([x,11,-7],[x+s*7,11,-7],4,red)
    }
    for(const y of [16,44,73,90])tube([-17,y,-y*.14],[17,y,-y*.14],2,red)
    board(0,3,14,42,4,31,iron)
    board(0,22,15,38,34,29,wood);board(0,40,15,7,1,30,sand)
    board(0,31,30,7,17,1,sand,0,.4);board(-10,16,30,12,9,1,paper,0,.6)
    stroke([[-14,17,31],[-7,17,31]],.7);stroke([[-14,14,31],[-9,14,31]],.7)
    break
   case 'bag':{
    const fabric=bright?'#374658':'#434848'
    shape(a=>{
     const geo=new T.SphereGeometry(1,30,22),p=geo.attributes.position
     for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1-.32*y+.04*Math.sin(7*Math.atan2(x,z))
      p.setXYZ(i,x*f*(26+a)+4*y,Math.max(-a,23+y*(29+a)),z*f*(22+a))
     }
     return geo
    },fabric,1.5)
    const fold=new T.Shape()
    fold.moveTo(-4,48);fold.lineTo(-13,59)
    fold.bezierCurveTo(-8,65,-5,55,1,60)
    fold.bezierCurveTo(6,64,9,57,13,60)
    fold.lineTo(4,48);fold.closePath()
    outline(fold,4,0,0,7,fabric,1.1)
    drum(4,0,47,4,6,red)
    for(const s of sides){
     stroke([[4,48,3],[4+5*s,39,10],[4+11*s,34,13]],1.2,ink)
     stroke([[s*14,4,18],[s*9,12,20],[s*9,18,21]],1.1,ink)
    }
    break
   }
   case 'plazaArch':case 'greenWood':{
    const plaza=id==='plazaArch',rock=plaza?'#d3c3a7':'#ab8268',light=plaza?'#efdfbf':'#dbb996'
    const shadow=plaza?'#ac9e86':'#805f52',bronze='#38534c',patina='#648378',deep='#283b39'
    const column=(x,z,y,h,r,c)=>drum(x,z,y,h,r,c,r,.88,10)
    const spire=(x,y,z,h,r)=>{
     bar([x,y,z],[x,y+h,z],r,bronze,1,1.1,8)
     for(const f of [.25,.5,.75])drum(x,z,y+h*f,2,r*(1-f)+1,patina)
     dot(x,y+h,z,2.7,light)
    }
    function medallion(x,y,z,r){
     disc(x,y,z,r,shadow,3)
     disc(x,y,z,r*.84,light,4)
     disc(x,y,z,r*.49,bronze,5)
     for(let j=0;j<8;j++){
      const a=j*pi/4
      dot(x+Math.cos(a)*r*.65,y+Math.sin(a)*r*.65,z,1.6,rock,0)
     }
    }
    if(plaza){
     function smilePatch(x,y,z,r,f){
      disc(x,y,z,r,deep,1.6,0)
      disc(x,y,z+f,r*.84,light,1,0)
      for(const dx of [-.3,.3])dot(x+dx*r,y+.22*r,z+1.65*f,.115*r,deep,0)
      arc(x,y,z+1.75*f,.49*r,1.08*pi,1.92*pi,r*.09,deep)
     }
     // Leave the middle open all the way through. The feet extend below the slope.
     const vault=new T.Shape()
     vault.moveTo(-166,134);vault.lineTo(-166,266);vault.lineTo(166,266);vault.lineTo(166,134)
     vault.lineTo(76,134);vault.absarc(0,134,76,0,pi,false);vault.closePath()
     outline(vault,0,0,0,194,rock,1.5)
     for(const s of sides){
      const x=123*s
      board(x,116,0,90,286,204,rock,0,1.6)
      for(const [y,w,h,d,c] of [[-4,94,39,214,shadow],[19,94,6,214,light],[30,91,7,211,rock],[125,94,9,214,shadow],[133,96,7,216,light],[246,94,6,212,light],[290,92,46,210,rock],[315,98,9,216,light]])
       board(x,y,0,w,h,d,c)
      for(let y=44;y<245;y+=22)board(s*168,y,0,1,1.6,202,shadow,0,0)
      for(const f of sides){
       for(const offset of [-34,0,34]){
        column(x+offset,f*101,37,78,5.8,light)
        for(const y of [35,113,119])board(x+offset,y,f*102,15,5,13,light)
       }
       for(const dx of [-17,17])medallion(x+dx,75,f*103,9)
       const z=106*f
       board(x,147,z,68,7,17,bronze)
       // Winged sneaker relief on each pier.
       rounded(x,164,z,54,19,10,8,rock)
       rounded(x-12*s,176,z,29,27,10,5,rock)
       board(x,157,z,57,5,12,light)
       smilePatch(x-17*s,179,z+6*f,7.6,f)
       for(let i=0;i<3;i++){
        tube([x-12*s,177+i*3,z],[x-s*(26+i*7),189+i*7,z],4,shadow,.8,1)
        bar([x+s*(-6+i*5),175,z+6*f],[x+s*(-2+i*5),169,z+6*f],1.35,deep)
       }
       arc(x,187,z,35,.13,pi-.13,3,bronze)
       medallion(x,226,z,8)
      }
     }
     for(let j=-2;j<=2;j++)add(new T.TorusGeometry(76,1.2,6,36,pi).translate(0,134,j*38),shadow)
     for(const f of sides){
      for(const [r,c,t] of [[78,light,4],[83,shadow,2],[87,light,2]])arc(0,134,98*f,r,0,pi,t,c)
      if(f>0)for(let j=1;j<12;j++){
       const t=j*pi/12
       bar([76*Math.cos(t),134+76*Math.sin(t),-96],[76*Math.cos(t),134+76*Math.sin(t),96],.95,shadow)
      }
      board(0,215,f*99,15,18,8,light)
      board(0,240,f*98,150,21,4,shadow)
     }
     word('GRAND ARMY',0,240,101,12,light)
     board(0,288,0,160,45,197,rock)
     for(const y of [259,266,309])board(0,y,0,350,6,218,light)
     for(const f of sides)for(let j=-7;j<=7;j++)board(j*22,288,f*106,10,32,7,light)
     board(0,320,0,146,14,100,light)
     board(0,330,0,137,8,88,bronze)
     // The stone chariot is a high-top with two wheels and a very important passenger.
     for(const s of sides){
      disc(-21,348,16*s,15,bronze,8)
      disc(-21,348,21*s,8,patina,3)
      disc(32,344,16*s,11,bronze,7)
     }
     rounded(0,364,0,100,26,34,11,rock)
     rounded(-21,381,0,48,37,34,6,rock)
     board(0,355,0,101,6,36,light)
     for(const s of sides){
      smilePatch(-25,380,18*s,12,s)
      for(let j=0;j<3;j++)tube([j*8,389-j*6,s*18],[j*8+7,380-j*6,s*18],1.8,deep,.2)
      for(let j=0;j<4;j++)tube([-26,383,0],[-66-j*5,388+j*11,0],6,shadow,.8,2)
     }
     oval(-13,406,0,20,19,16,bronze)
     oval(0,423,0,15,15,14,bronze)
     bar([11,421,0],[29,419,0],6,sun,.4,.7,6)
     for(const s of sides)dot(5,425,s*13,2.4,light)
     for(let j=-1;j<=1;j++)bar([j*7,436,0],[j*12,446+(j===0?5:0),0],5,sun,.8,1,5)
     board(0,436,0,25,5,12,sun)
    }else{
     // A pair of pointed portals share one central pier.
     for(const x of [-114,0,114]){
      const h=x?165:208
      board(x,h/2-12,0,31,h+24,30,rock)
      for(const y of [5,19,57,h-17,h])board(x,y,0,35,6,36,y===5?shadow:light)
      for(const f of sides){
       for(const dx of [-11,11]){
        column(x+dx,15*f,21,67,3.2,light)
        spire(x+dx,88,15*f,20,4)
       }
       medallion(x,42,16*f,7)
       for(let i=0;i<4;i++)board(x,116+i*10,16*f,28,1,1,shadow,0,0)
      }
      for(const dx of [-9,9])for(const z of [-9,9])column(x+dx,z,h+2,29,3.1,light)
      board(x,h+33,0,30,5,30,light)
      spire(x,h+35,0,x?44:60,20)
     }
     for(const s of sides){
      const x=s*57,p=new T.Shape()
      p.moveTo(-42,57);p.quadraticCurveTo(-41,87,0,110);p.quadraticCurveTo(41,87,42,57)
      p.lineTo(42,122);p.lineTo(0,207);p.lineTo(-42,122);p.closePath()
      outline(p,x,0,0,25,rock,1.15)
      dot(x,207,0,4,light)
      for(const f of sides){
       const z=14*f
       for(const a of sides){
        tube([x+a*41,122,z],[x,207,z],2.5,light)
        for(let j=0;j<7;j++)dot(x+a*(40-5*j),126+10*j,z,2.2,light)
        for(let k=0;k<2;k++){
         const curve=new T.QuadraticBezierCurve3(V(x+a*41,57+k*7,z),V(x+a*40,87+k*7,z),V(x,110+k*7,z))
         add(new T.TubeGeometry(curve,16,2.2,7,false),k?shadow:light)
        }
        disc(x+22*a,123,z,7,bronze)
       }
       disc(x,142,z,20,bronze,3)
       for(let j=0;j<6;j++){
        const t=j*pi/3
        disc(x+12*Math.cos(t),142+12*Math.sin(t),z+2*f,5,patina,2)
       }
       disc(x,142,z+3*f,6,light,2)
       disc(x,171,z,6,bronze)
      }
     }
     for(const f of sides){
      const z=f*19
      oval(0,182,z,16,20,5,bronze)
      for(const s of sides){
       bar([s*9,193,z],[s*16,207,z],6,bronze,.5,1,6)
       disc(s*7,185,z+f*5,6,light,2)
       arc(s*7,186,z+f*7,3.7,pi,2*pi,1.45,ink)
      }
      bar([0,180,z+f*6],[0,174,z+f*7],3,sun,.5,0,4)
     }
    }
    break
   }
   case 'soccerGoal':{
    // The opening faces +Z. Diamond cords follow a bowed net, closing down
    // both sides without an opaque panel behind the ball.
    const cord='#f2e7c7',trim='#46746e',half=108,high=72
    const tie=(a,b)=>bar(a,b,.6,cord,.6,0,5)
    function weave(cols,rows,point){
     for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const flip=(i+j)%2
      tie(point(i+flip,j),point(i+1-flip,j+1))
     }
    }
    function back(u,v){
     const slack=Math.sin(pi*u)
     return [(2*u-1)*half,2+v*(high-2)-5*v*slack,-60+42*v-9*Math.sin(pi*v)*(1+.5*slack)]
    }
    weave(24,10,(i,j)=>back(i/24,j/10))
    for(let i=0;i<24;i++){
     const x=half*(i/12-1)
     tie(back(i/24,1),back((i+1)/24,1))
     tie(back(i/24,1),[x+9,high,0])
     tie(back((i+1)/24,1),[x,high,0])
    }
    tube([-half,high,0],[half,high,0],3.3,ivory,1)
    tube([-half,2,-60],[half,2,-60],1.65,trim,.42)
    for(const s of sides){
     const x=s*half
     tube([x,0,0],[x,high,0],3.5,ivory,1)
     dot(x,high,0,3.65,ivory,.9)
     tube([x,2,0],[x,2,-60],1.65,trim,.42)
     tube([x,high,0],[x,high,-18],1.7,trim,.42)
     for(let j=0;j<10;j++)bar(back((s+1)/2,j/10),back((s+1)/2,(j+1)/10),1.1,cord)
     weave(6,10,(i,j)=>[x,2+7*j,back((s+1)/2,j/10)[2]*i/6])
     drum(x,0,0,9,4.3,trim,4.3,.7)
     for(const y of [58,64])drum(x,0,y,3,3.85,red,3.85,0)
     for(const dx of [8,14])tube([x-s*dx,high,0],[x-s*(dx+3),high,0],3.65,red,0)
    }
    break
   }
   case 'playTower':{
    const aqua='#518681',steel='#9cacae',post='#45627a'
    for(const s of sides){
     const x=s*81
     for(const dx of [-46,46])for(const z of [-46,46]){
      tube([x+dx,-7,z],[x+dx,185,z],4,post)
      dot(x+dx,185,z,5,sun)
     }
     board(x,98,0,98,8,98,aqua)
     shape(b=>new T.CylinderGeometry(6,81+b,42,4).rotateY(pi/4).translate(x,205,0),s===1?aqua:denim,1.5)
     for(const z of [-46,46]){
      if(z>0)continue
      for(let j=-36;j<=36;j+=12)tube([x+j,102,z],[x+j,151,z],1.8,sun,.4)
      tube([x-46,151,z],[x+46,151,z],3,sun)
     }
     for(let j=-34;j<=34;j+=11)tube([s*127,102,j],[s*127,151,j],1.8,sun,.4)
     tube([s*127,151,-46],[s*127,151,46],3,sun)
    }
    board(0,98,0,69,7,70,brown)
    for(const z of [-35,35]){
     tube([-36,150,z],[36,150,z],3,red)
     for(let x=-30;x<=30;x+=12)tube([x,99,z],[x,150,z],1.8,red)
    }
    // Open chute with rolled lips following the same profile as the bed.
    const curve=new T.CatmullRomCurve3([[81,102,44],[81,97,70],[81,36,127],[81,17,153],[81,16,184]].map(a=>V(...a)))
    const line=curve.getPoints(16)
    for(let i=1;i<line.length;i++){
     const a=line[i-1],b=line[i],mid=a.clone().lerp(b,.5)
     board(81,mid.y-2,mid.z,50,4,a.distanceTo(b)+.6,steel,Math.atan2(a.y-b.y,b.z-a.z),0)
    }
    for(const s of sides){
     const pts=line.map(v=>V(81+25*s,v.y+2,v.z))
     shape(d=>new T.TubeGeometry(new T.CatmullRomCurve3(pts),20,4+d,8,false),paper,1)
     tube([81+s*25,103,46],[81+s*25,142,46],3,sun)
     tube([81+s*25,142,46],[81+s*46,142,46],3,sun)
     tube([-81+s*25,0,100],[-81+s*25,120,35],3.2,post)
    }
    for(let i=1;i<=8;i++)board(-81,i*12,100-i*6.5,49,4,12,red)
    break
   }
   case 'worksite':{
    const steel='#475456',ochre='#dfa340',wrap='#426488',net='#b7654c',slab='#e5ccaa'
    // Street-facing cutaway, with unfinished bays and netting on alternating levels.
    for(let i=0;i<6;i++){
     const y=i*82
     board(0,y,-42,496,9,270,slab,0,2)
     if(i===5)break
     for(const z of [-164,80])for(let x=-236;x<=236;x+=118)
      board(x,y+41,z,11,82,11,slab,0,1.5)
     board(0,y+40,-111,464,78,10,steel)
     for(let j=0;j<4;j++){
      const x=-177+j*118
      if(i>0&&(i+j)%4!==1){
       board(x,y+37,74,107,68,3,net)
       for(let q=0;q<3;q++)board(x,y+15+q*20,76,106,1.6,1,clay,0,0)
      }
      for(const h of [14,30])bar([x-59,y+h,92],[x+59,y+h,92],1.65,red)
      if((i+j)%2===0&&i>0){
       const pts=[]
       for(let q=0;q<=8;q++){
        const t=q/8,sag=Math.sin(pi*t)
        const end=[x-58+116*t,y+6-24*sag,102+27*sag]
        pts.push(end);bar([end[0],y+29,94],end,1.25,steel)
       }
       stroke(pts,3)
      }
     }
    }
    for(let i=0;i<2;i++){
     const w=456-i*86,y=454+i*82
     board(0,y,-42,w,82,246,wrap,0,2)
     for(let x=-w/2+15;x<w/2;x+=31)board(x,y,82,2,81,1,denim,0,0)
     for(const s of sides)for(let z=-150;z<80;z+=32)board(s*(w/2+.4),y,z,1,81,2,denim,0,0)
    }
    word('BROOKLYN',0,531,87,36,paper,.89)
    // Braced scaffold and covered walkway behind the plywood line.
    for(let x=-270;x<=270;x+=90){
     for(const z of [110,183])bar([x,0,z],[x,137,z],3,steel,3,1)
     if(x<270)for(const s of sides)bar([x,68+60*s,182],[x+90,68-60*s,182],1.6,steel)
    }
    board(0,139,147,574,15,92,pine,0,2)
    for(const s of sides){
     for(let j=0;j<4;j++)bar([s*260,0,88-86*j],[s*260,432,88-86*j],2.6,steel)
     for(let i=0;i<5;i++){
      const y=i*82
      board(s*259,y+10,-41,28,4,270,brown)
      for(let j=0;j<3;j++)bar([s*262,y+9,88-j*86],[s*262,y+91,2-j*86],2,steel)
     }
    }
    // Four-sided tower crane. The hoist hangs clear of the wrapped roof.
    const X=-140,Z=141
    for(const s of sides)for(const t of sides)bar([X+s*21,149,Z+t*21],[X+s*21,694,Z+t*21],4,ochre,4,1)
    for(let j=0;j<13;j++){
     const y=149+j*42,u=j%2?21:-21
     for(const s of sides){
      bar([X+u,y,Z+s*21],[X-u,y+42,Z+s*21],2.7,ochre)
      bar([X+s*21,y,Z+u],[X+s*21,y+42,Z-u],2.7,ochre)
     }
    }
    board(X,698,Z,94,12,85,ochre)
    board(X+29,722,Z+23,33,39,39,ochre)
    board(X+29,726,Z+24,35,22,40,blue)
    board(X-99,717,Z,64,32,44,steel)
    for(const z of [Z-15,Z+15]){
     for(const y of [746,775])bar([-272,y,z],[280,y,z],3.8,ochre,3.8,1)
     for(let i=0;i<24;i++)bar([-272+i*23,746+i%2*29,z],[-249+i*23,775-i%2*29,z],2.4,ochre)
    }
    for(const x of [-262,-172,-106,220])bar([x,775,Z],[X,821,Z],1.9,steel)
    for(const x of [178,189])bar([x,749,Z],[x,602,Z],1.55,steel)
    board(184,595,Z,19,18,16,ochre)
    arc(184,577,Z,8,pi*.5,pi*1.96,3,ink)
    break
   }
   case 'barrier':
    for(const x of [-42,42])for(const s of sides){
     tube([x,1,25*s],[x,66,0],2.7,wood)
     board(x,2,25*s,12,4,8,iron)
    }
    for(const s of sides)for(const y of [25,54]){
     const z=(68-y)*.4*s
     board(0,y,z,103,18,3,paper,-s*.36)
     for(let i=-3;i<=3;i++){
      const q=new T.Shape()
      q.moveTo(-8,-8);q.lineTo(-1,-8);q.lineTo(8,8);q.lineTo(1,8);q.closePath()
      add(new T.ShapeGeometry(q).rotateY(s<0?pi:0).rotateX(-s*.36).translate(i*14,y,z+s*2.1),clay)
     }
    }
    for(const x of [-42,42]){drum(x,0,66,5,5,iron);disc(x,76,0,7,sun,6)}
    break
   case 'weekly':
    for(const s of sides){
     tube([s*23,0,-11],[s*23,93,-11],1.5,pine)
     tube([s*23,0,16],[s*23,81,-11],1.5,pine)
    }
    board(0,87,-10,49,15,4,pine);word('FREE',0,87,-7,8,paper)
    for(let j=0;j<3;j++){
     const y=8+j*23,z=13-j*7
     board(0,y,z,46,3,12,iron)
     for(const s of sides){
      const x=s*11
      board(x,y+12,z-2,20,23,5,[paper,sand,mint][(j+(s+1)/2)%3],-.13,.65)
      board(x,y+19,z+1,15,2,1,ink,0,0)
      board(x-4,y+13,z+2,7,7,1,[blue,red,green][j],0,0)
      for(let i=0;i<3;i++)bar([x+2,y+15-i*3,z+2],[x+8,y+15-i*3,z+2],.53,ink)
     }
     tube([-23,y+6,z+5],[23,y+6,z+5],1,iron)
    }
    break
   default:throw Error('No volume for '+id)
  }
 }else{
  // Sweep one continuous bark surface along each limb. Internal cylinder
  // caps show through the bark as ink rings, especially looking uphill.
  function limb(path,bark,edge=1.94){
   const points=path.map(([x,y,z])=>V(x,y,z)),n=14
   const axes=points.map((p,i)=>{
    const dir=V()
    if(i)dir.add(p.clone().sub(points[i-1]).normalize())
    if(i+1<points.length)dir.add(points[i+1].clone().sub(p).normalize())
    return dir.normalize()
   })
   const u=V(1,0,0)
   if(Math.abs(axes[0].x)>.9)u.set(0,0,1)
   const pos=[],outline=[],faces=[]
   points.forEach((p,i)=>{
    const axis=axes[i],r=path[i][3]
    u.addScaledVector(axis,-axis.dot(u)).normalize()
    const v=V().crossVectors(axis,u)
    for(let j=0;j<n;j++){
     const a=2*Math.PI*j/n
     const normal=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a))
     pos.push(...p.clone().addScaledVector(normal,r).toArray())
     outline.push(...p.clone().addScaledVector(normal,r+k*Math.min(edge,r*.55)).toArray())
     if(i){
      const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n
      faces.push(a,b,a+n,b,b+n,a+n)
     }
    }
   })
   const mesh=xyz=>{
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geo.setIndex(faces.slice())
    return geo
   }
   // Open ink ends bury into the parent fork. Only the fill needs end caps.
   if(k)add(mesh(outline),ink,true,bark)
   const last=(points.length-1)*n
   for(let j=1;j<n-1;j++)faces.push(0,j+1,j,last,last+j,last+j+1)
   add(mesh(pos),bark)
  }
  const home=id==='treehouse'
  const summer=id==='sycamore'
  if(opt.grove){
   // A handful of rounded masses per distant crown, sharing the street palette.
   const bark='#977456'
   limb([[0,-5,0,16],[-3,69,3,12],[7,202,0,6]],bark,2)
   if(id==='spruce'){
    for(let j=0;j<3;j++)bar([0,65+j*64,0],[0,207+j*69,0],131-23*j,'#56796c',4,2.5,10)
   }else{
    const green=id==='ginkgo'?'#d5b459':id==='plane'?'#839958':'#9bad70'
    for(const s of [-1,1])bar([0,71,0],[s*68,172,s*18],7,bark,3,1.5,6)
    for(const [x,y,z,r] of [[-56,186,12,80],[57,198,-8,76],[6,244,0,95],[0,190,50,65],[-8,175,-53,61]]){
     shape(a=>new T.SphereGeometry(1,10,7).scale(r+a,r+a,r+a).translate(x,y,z),green,2.8)
    }
   }
  }else if(home||summer||id==='plane'||id==='ginkgo'){
   // London plane and golden ginkgo. Draw in the round, with an uneven
   // ring of boughs at different heights and a second fork above each one.
   const golden=id==='ginkgo',bark=golden?'#ac8554':'#cdb58b'
   const foliage=summer?['#718354','#93a563','#b3bd78']:golden?['#c49b49','#dfbc59','#edd174']:bright?['#678845','#95ad56','#b6c961']:['#929549','#b4b35b','#cac36e']
   const trunk=home?[[0,-4,0,26],[-5,40,1,19],[1,80,-3,16],[1,117,-26,13],[-4,149,-57,11],[4,224,-67,8],[4,313,-48,1]]:[[0,-3,0,17],[-3,47,1,14],[3,95,-3,12],[1,138,0,10],[10,187,4,7],[-1,231,0,4],[14,299,-5,1]]
   limb(trunk,bark)
   for(let i=0;i<6;i++){
    const a=i*2.4
    limb([[0,26,0,9],[(home?39:24)*Math.cos(a),0,(home?38:23)*Math.sin(a),2]],bark,1.45)
   }
   // Patches hug the tapered trunk. Break the edges so the pale bark
   // runs uninterrupted through the branch joints.
   for(let i=0;i<23;i++){
    const a=i*2.4,y=12+i*7.6
    const j=trunk.findIndex(v=>v[1]>y),lo=trunk[j-1],hi=trunk[j]
    const q=(y-lo[1])/(hi[1]-lo[1]),[x,,z,r]=lo.map((v,k)=>v+(hi[k]-v)*q)
    const size=r*.39
    for(let b=0;b<3;b++){
     const u=a+.15*Math.sin(i+b)
     add(new T.SphereGeometry(1,8,6).scale(size*.74,size*(1+.3*Math.sin(i+b)),size*.74).translate(x+Math.cos(u)*(r-1.7),y+(b-1)*size,z+Math.sin(u)*(r-1.7)),i%3?'#a58a66':'#b89c72',false)
    }
   }
   function tuft(x,y,z,w,h,d,seed){
    // Distort the same sphere for the ink and fill. A rippled silhouette
    // and bands of olive shadow remain attached while orbiting the tree.
    const geo=new T.SphereGeometry(1,summer?22:36,summer?14:22),v=geo.attributes.position
    const shades=[]
    for(let i=0;i<v.count;i++){
     const u=v.getX(i),t=v.getY(i),s=v.getZ(i)
     const wave=Math.sin(10*u+seed+3*t)*Math.cos(11*s-2*t)+Math.sin(12*t+2*s+seed)*.68
     const f=1+.105*wave+.045*Math.cos(5*u-3*s+seed)
     v.setXYZ(i,x+w*u*f,y+h*t*f,z+d*s*f)
     shades.push(t+.14*wave+.13*u)
    }
    const idx=geo.index.array
    for(let i=0;i<idx.length;i+=3){
     const level=(shades[idx[i]]+shades[idx[i+1]]+shades[idx[i+2]])/3
     const color=foliage[level<-.4?0:level>.61?2:1],key=color+false
     if(!batches.has(key))batches.set(key,{color,back:false,p:[]})
     const arr=batches.get(key).p
     for(let j=i;j<i+3;j++)arr.push(v.getX(idx[j]),v.getY(idx[j]),v.getZ(idx[j]))
    }
    for(let i=0;i<v.count;i++){
     const f=1+k*(1.72+.47*Math.sin(v.getX(i)*.24))/h
     v.setXYZ(i,x+(v.getX(i)-x)*f,y+(v.getY(i)-y)*f,z+(v.getZ(i)-z)*f)
    }
    if(k)add(geo,ink,true,foliage[1]);else geo.dispose()
   }
   if(home){
    // A forked plane tree. Keep the central sightline open from the park.
    for(const s of [-1,1]){
     limb([[1,61,0,13],[s*27,92,-5,11],[s*63,112,-15,9],[s*90,152,-20,7],[s*99,219,-18,4],[s*123,251,-25,1]],bark)
     limb([[s*89,151,-20,6],[s*120,173,-5,4],[s*143,202,9,1]],bark)
     limb([[s*98,205,-18,4],[s*80,242,-32,3],[s*54,277,-40,1]],bark)
     tuft(s*138,203+s*17,6,46,30,37,s+4)
     tuft(s*116,248+s*14,-22,59,43,55,s+6)
     tuft(s*57,280+s*9,-33,65,39,54,s+10)
     tuft(s*88,209,-74,54,43,50,s+12)
     limb([[s*2,85,-3,9],[s*22,101,17,7],[s*47,118,36,4]],bark)
    }
    tuft(-17,304,-52,69,46,55,26)
    tuft(8,249,-83,74,43,54,22)
    const cedar='#ac724d',honey='#d69c65',teal='#517b70',sun='#f5bb45',glass='#a5c9cc'
    // Deck, projecting joists and diagonal knees.
    for(const s of [-1,1]){
     board(44*s,114,14,7,9,112,cedar)
     bar([s*10,65,4],[s*44,113,54],3.4,cedar,3.4,1,8)
    }
    for(let i=0;i<10;i++)board(0,121,-36+11*i,151,6,10.8,i%3?honey:'#c48a58',0,.85)
    for(const s of [-1,1]){
     for(const x of [s*71,s*51])board(x,139,64,4,33,4,cedar)
     for(const z of [-33,15,39])board(s*71,139,z,4,33,4,cedar)
     for(const y of [136,153]){
      board(s*71,y,15,4,4,103,honey)
      board(s===1?61:-27,y,64,s===1?24:92,4,4,honey)
     }
    }
    board(-5,139,64,4,33,4,cedar)
    board(16,139,64,4,33,4,cedar)
    // The ladder runs through a gap in the rail.
    for(const s of [-1,1])bar([33+s*13,1,83],[33+s*13,131,65],2.4,cedar,2.4,1.1)
    for(let j=0;j<10;j++)board(33,9+j*12,82-j*1.65,28,3.6,5,honey)
    // Cabin walls, siding, corner boards and both gables.
    board(0,159,5,106,70,74,cedar)
    for(let i=0;i<7;i++){
     const hue=[honey,'#e1aa76','#d69c65','#d29762'][i%4]
     for(const s of [-1,1]){
      board(0,129+i*10,5+s*38,107,9.75,3,hue,0,.65)
      if(i)board(0,124+i*10,5+s*39.5,103,.65,.36,'#855336',0,0)
      board(54*s,129+i*10,5,3,9.75,76,s===1?'#bd8058':'#ca9060',0,.7)
     }
    }
    const gable=new T.Shape()
    gable.moveTo(-55,193);gable.lineTo(55,193);gable.lineTo(-6,234);gable.closePath()
    outline(gable,0,0,5,79,honey,1)
    for(const s of [-1,1]){
     for(const z of [-33,43])board(s*53,159,z,5,72,5,cedar)
     const angle=s>0?-.59:.697
     const plank=(x,y,z,w,h,d,c,b=1)=>shape(e=>new T.BoxGeometry(w+2*e,h+2*e,d+2*e).rotateZ(angle).translate(x,y,z),c,b)
     for(let i=0;i<5;i++){
      const t=i*16+8
      plank(-6+s*t*Math.cos(angle),236+s*t*Math.sin(angle),5,16.5,6,105,i%2?'#ac5141':'#bc6049')
     }
     for(const z of [-48,58])plank(-6+s*40*Math.cos(angle),235+s*40*Math.sin(angle),z,82,7,4,ivory)
     // Side windows with deep sills.
     board(56*s,161,6,4,31,31,ivory)
     board(59*s,161,6,2,25,25,glass)
     board(61*s,161,6,2,2,26,ivory,0,.65)
     board(61*s,161,6,2,26,2,ivory,0,.65)
     board(59*s,144,6,11,4,37,ivory)
    }
    board(-6,237,5,9,6,110,red)
    // Round portholes and a hand-painted smile on the door.
    for(const s of [-1,1]){
     const z=5+s*41
     oval(-23,169,z,17,17,2,ivory,1.6)
     oval(-23,169,z+s*2,13,13,1,glass)
     board(-23,169,z+s*3.5,2,27,1,ivory,0,.6)
     board(-23,169,z+s*3.5,27,2,1,ivory,0,.6)
    }
    rounded(23,154,46,36,60,4,4,ivory)
    rounded(23,153,49,30,56,3,3,teal)
    oval(23,163,51,10,10,1,sun)
    for(const x of [20,26])oval(x,165,52.3,.85,1.6,.7,ink,0)
    stroke([[18,162,52.5],[20,159,52.5],[24,158,52.5],[27,160,52.5],[28,162,52.5]],1.2)
    oval(33,147,52,2.3,2.3,2,sun)
    for(let i=0;i<3;i++)board(-5,203+5*i,46,16-i*3,1.4,1,ink,0,0)
    // A little pennant visible above the roof from either side.
    bar([-6,237,32],[-6,273,32],1.4,cedar,1.4,.8)
    const flag=new T.Shape()
    flag.moveTo(-5,272);flag.lineTo(30,262);flag.lineTo(-5,255);flag.closePath()
    outline(flag,0,0,32,1.6,sun,1.2)
   }else if(summer){
    // Narrow street pits need a compact crown, with space beneath the lowest branches.
    for(let i=0;i<7;i++){
     const a=i*2.4+.5,x=Math.cos(a),z=Math.sin(a),y=126+15*i
     const reach=i<4?52:40
     limb([[i<5?6:2,y,2,6],[x*32,y+25,z*32,4],[x*reach,y+63,z*reach,1]],bark)
     tuft(x*reach,y+66+6*Math.sin(i),z*reach,36,34,35,i+2)
    }
    tuft(8,283,-4,48,34,43,12)
    tuft(-4,231,6,49,42,44,16)
   }else{
   for(let i=0;i<8;i++){
    const a=i*2.4+.16,c=Math.cos(a),s=Math.sin(a),y=109+i*17
    const len=(i<5?92:62)+9*Math.sin(i*5),h=y+63+11*Math.cos(i*4)
    const pt=(l,t,b,r)=>[l*c-b*s,t,l*s+b*c,r]
    const fork=pt(len*.63,y+33,5,4)
    const j=trunk.findIndex(p=>p[1]>y),lo=trunk[j-1],hi=trunk[j]
    const base=lo.map((v,k)=>v+(hi[k]-v)*(y-lo[1])/(hi[1]-lo[1]))
    base[3]=Math.min(7,base[3]*.74)
    limb([base,pt(23,y+17,-3,5.4),fork,pt(len*.77,h-9,3,2.8),pt(len,h+12,6,1)],bark)
    limb([[fork[0],fork[1],fork[2],2.9],pt(len*.73,h-12,-19,2.4),pt(len*.83,h+6,-31,1)],bark)
    tuft(...pt(len,h+12,5).slice(0,3),i<2?31:40,golden?34:26,34,i)
    if(i>1)tuft(...pt(len*.75,h+18,-28).slice(0,3),32,25,30,i+4)
   }
   tuft(9,302,-5,54,34,48,13)
   }
  }else{
  const tone={blossom:'#dba49a',ginkgo:'#d8ad56',pear:'#9bad70',spruce:'#638777'}[id]||leaf
  const bark='#977456'
  limb([[0,0,0,15],[-5,83,3,10.5],[3,216,-6,4]],bark,2.65)
  for(let i=0;i<6;i++){
   const a=i*2.4,x=Math.cos(a),z=Math.sin(a)
   limb([[0,19,0,9],[x*24,1,z*22,2]],bark,1.8)
   if(id==='spruce')continue
   const y=92+i*11,t=(y-83)/133
   const start=[-5+8*t,y,3-9*t,6.75-3*t]
   const tip=[x*72,193+i*9,z*63,3]
   const fork=start.map((v,j)=>(v+tip[j])*.5)
   limb([start,fork,tip],bark,2)
   limb([[...fork.slice(0,3),3],[x*44,206+i*10,z*40,1]],bark,1.6)
  }
  if(id==='winter'){
   for(let i=0;i<6;i++){const a=i*2.4,x=Math.cos(a),z=Math.sin(a);limb([[x*72,193+i*9,z*63,3],[x*81,225+i*9,z*71,2],[x*77,248+i*9,z*76,.6]],bark,1.4)}
  }else if(id==='spruce'){
   for(let i=0;i<3;i++)bar([0,89+i*60,0],[0,224+i*60,0],112-i*21,tone,3,3,14)
  }else{
   oval(0,228,0,103,86,93,tone,2.8)
   for(let i=0;i<9;i++){
    const a=i*2*Math.PI/9,x=Math.cos(a),z=Math.sin(a),y=201+Math.sin(i*5)*16
    oval(78*x,y,72*z,54,56,51,i%4===1&&id==='plane'?dark:tone,2.55)
    oval(56*x,263+13*Math.sin(i*4),50*z,53,50,49,tone,2.65)
    // A single smooth wave follows the curved surface of the crown.
    const wave=[]
    for(let j=0;j<=24;j++){
     const t=j/24,u=(t-.5)*24,v=3.1*Math.sin(2*Math.PI*t)
     const r=Math.sqrt(1-(u/52)**2-(v/56)**2)
     wave.push(V(78*x+54*x*r-z*u,y+v,72*z+51*z*r+x*u))
    }
    add(new T.TubeGeometry(new T.CatmullRomCurve3(wave),24,1.44*k,8,false),ink)
   }
   oval(-9,287,3,65,55,64,tone,2.9)
  }
  }
  if(accent){
   board(0,69,17,18,21,2,gold,0,1.55)
   bar([0,69,6],[0,69,17],2,iron)
   stroke([[-5,69,18.3],[0,75,18.3],[5,69,18.3]],1.3)
   stroke([[0,74,18.3],[0,63,18.3]],1.3)
  }
  const a=home?{w:270,h:345}:streetKit.defs[id]
  group.scale.set(a.w/270,a.h/345,a.w/270)
 }
 for(const {p,color,back,runs,curves,anchor:joint} of batches.values()){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  if(joint)geo.translate(-joint.position.x,-joint.position.y,-joint.position.z)
  const mat=new T.MeshBasicMaterial({color,side:back?T.BackSide:T.FrontSide})
  if(back&&globalThis.styleWorldContour){
   const rgb=new Uint8Array(p.length)
   let j=0
   for(const [end,fill] of runs){
    const hex=new T.Color(fill).getHex()
    while(j<end){rgb[j++]=hex>>16;rgb[j++]=hex>>8;rgb[j++]=hex}
   }
   geo.setAttribute('color',new T.BufferAttribute(rgb,3,true))
   mat.vertexColors=true
   globalThis.styleWorldContour(mat)
  }
  if(typeof detailControl!=='undefined')detailControl.bind(geo,curves)
  ;(joint||group).add(new T.Mesh(geo,mat))
 }
 if(id==='pigeon')group.getObjectByName('Eyes').position.sub(group.getObjectByName('Head').position)
 return group
}
