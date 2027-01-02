// Geometry in facade drawing units. X runs across the drawing, Y down from
// the roof, Z out toward the curb. Batch the colored surfaces and drawn details together.
function cornerPen(parent,palette,styled=false,distant=null,home=false){
 // Legacy landmark pens pass an ink color in slot three.
 const meters=styled==='meters'
 styled=styled===true||meters
 const T=THREE,ink=palette.ink
 const p=[],colors=[],base=[]
 const lines=styled&&blockInk(T,parent,palette,distant,home,meters?.018:1)
 function add(geo,c){
  const col=new T.Color(c)
  const attr=geo.attributes.position
  for(let i=0;i<(geo.index||attr).count;i++){
   const j=geo.index?geo.index.getX(i):i
   p.push(attr.getX(j),attr.getY(j),attr.getZ(j))
   let light=1
   if(styled){
    base.push(col.r,col.g,col.b)
    const n=geo.attributes.normal
    // +Y points down in the drawing. Keep the lit face at its palette value.
    const down=n.getY(j)*(meters?-1:1)
    if(c!==ink&&n.getZ(j)<.45)light=down>.4?.60:down<-.4?1:.8
   }
   colors.push(col.r*light,col.g*light,col.b*light)
  }
  geo.dispose()
 }
 function draw(make,c){
  add(make(0),c)
 }
 function box(x,y,z,w,h,d,c,b=.78,rot=0,sign=false){
  if(lines&&!rot&&c!==ink){
   if(!meters)lines.rim(x,y,z,w,h,d,c,b)
   else if(!sign&&b>=.005&&b<=.05&&h>=.055&&w>=.4){
    // Keep the passage and painted signs clear. Break the lower edge on broad trim.
    const foot=y-h/2+.007,face=z+d/2+.003
    lines.mark(x-w*.46,foot,x-w*.09,foot+.003,face,b*1.5,c)
    lines.mark(x+w*.06,foot,x+w*.42,foot,face,b,c)
   }
  }
  if(distant)distant.box(x,y,z,w,h,d,c,rot,sign)
  const geo=new T.BoxGeometry(w,h,d).rotateX(rot).translate(x,y,z)
  // The lettering panel is the face. Keep only the four returns behind
  // it, since a parallel backing can hide the words at low depth precision.
  if(meters&&sign)geo.setIndex(Array.from(geo.index.array).filter(i=>geo.attributes.normal.getZ(i)<=0))
  else if(distant&&sign)geo.setIndex(Array.from(geo.index.array).filter(i=>!geo.attributes.normal.getZ(i)))
  add(geo,c)
 }
 function oval(x,y,z,r,c,b=.8,ry=r,rz=r){
  draw(a=>new T.SphereGeometry(1,styled&&!meters?8:12,styled&&!meters?5:9).scale(r+a,ry+a,rz+a).translate(x,y,z),c,b)
 }
 function rod(from,to,r=1,c=ink,b=0,r2=r,n=8){
  const start=new T.Vector3(...from),end=new T.Vector3(...to),v=end.clone().sub(start),len=v.length(),mid=start.lerp(end,.5)
  const m=new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
  draw(a=>new T.CylinderGeometry(r2+a,r+a,len+2*a,styled&&!meters?Math.min(5,n):n).applyMatrix4(m).translate(mid.x,mid.y,mid.z),c,b)
 }
 function stroke(points,r=1,c=ink){
  for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,c)
 }
 // The arch projects over the recessed frame. Match the drawn lintel
 // profile relative to the top of the opening, including its flat underside.
 function lintel(x,y,w,c){
  draw(a=>{
   const profile=new T.Shape()
   profile.moveTo(-3-a,-1-a)
   profile.quadraticCurveTo(w/2,-17-a,w+3+a,-1-a)
   profile.lineTo(w+3+a,2+a)
   profile.lineTo(-3-a,2+a)
   profile.closePath()
   return new T.ExtrudeGeometry(profile,{depth:8+2*a,bevelEnabled:false,curveSegments:styled?7:20}).translate(x,y,-3-a)
  },c,1.15)
 }
 function finish(){
  if(!p.length)return
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const mat=new T.MeshBasicMaterial({vertexColors:true})
  if(lines){
   geo.setAttribute('unshaded',new T.Float32BufferAttribute(base,3))
   globalThis.worldShadows?.bind(mat,'faces')
   lines.finish()
  }
  parent.add(new T.Mesh(geo,mat))
 }
 return {box,oval,rod,stroke,lintel,finish,mark:lines?.mark}
}

function makeCornerFront(parent,o,texture,baseY,windowFrame,template=false,farWall=null,parts=null){
 const id=o.artId,home=['stoop','tile','bay','flats'].includes(id)
 const kit=streetKit.building(id,o.kit,windowFrame),right=kit.entry==='right',shop=kit.shop
 const turn=(o.turn||0)*Math.PI/2,cs=Math.round(Math.cos(turn)),sn=Math.round(Math.sin(turn))
 const toWorld=(x,z)=>({x:o.x+cs*x+sn*z,z:o.z-sn*x+cs*z})
 const solid=(x,z,hx,hz,extra={})=>!template&&solids.push({...toWorld(x,z),hx:sn?hz:hx,hz:sn?hx:hz,...extra})
 const T=THREE,h=streetKit.defs[o.artId].h,w=sn?o.d:o.w,d=sn?o.w:o.d,k=w/242
 const wall=new T.Group()
 wall.position.set(-128*k,h*k,d/2);wall.scale.set(k,-k,k);parent.add(wall)
 const c=streetKit.pen(o.tone),{ink,paper,red,brown,sand,clay,pine,green,yellow,umber}=c
 const distant=farWall&&distantShop(THREE,farWall,wall,c,id)
 const pen=cornerPen(wall,c,o.blockStyle,distant,home)
 const {box,oval,rod,stroke,lintel,finish}=pen
 const openings=[]
 const src=streetKit.doc(streetKit.facade(o.artId,o.tone,false,true,3,true,windowFrame,openings,o.kit),256,h,template&&id!=='movies'?2:4) + (distant?'<!-- Montgomery storefront -->':'')
 const tex=s=>texture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s))
 const p=[],uv=[]
 function panel(x,y,r,b,z){
  for(const [a,t] of [[x,y],[x,b],[r,b],[r,b],[r,y],[x,y]]){
   p.push(a,t,z);uv.push(a/256,1-t/h)
  }
 }
 // Keep the drawn frames in register. Split the wall around the openings
 // and return the jambs to the inset windows and doors.
 const holes=[]
 function inset(x,y,r,b,depth=5,sill=true,arch=false,stoneTrim=paper,reveal=null){
  holes.push({x,y,r,b});panel(x,y,r,b,-depth)
  for(const u of [x,r])box(u,(y+b)/2,-depth/2,1,b-y,depth,reveal||umber,reveal?0:.36)
  for(const v of [y,b])box((x+r)/2,v,-depth/2,r-x,1,depth,reveal||(v===y?ink:umber),reveal?0:.3)
  if(sill){
   box((x+r)/2,b+2.5,2,r-x+8,5,10,stoneTrim,1)
   if(arch)lintel(x,y,r-x,stoneTrim)
   else box((x+r)/2,y-2,1.6,r-x+6,3,5,stoneTrim,.76)
  }
 }
 for(const {x,y,r,b,arch,stoneTrim,reveal} of openings)inset(x,y,r,b,5,true,arch,stoneTrim,reveal)
 // Cut the existing art, including its handles, into independently hinged
 // leaves. Texture coordinates stay in facade space for both hinge sides.
 function shopDoor(x,top,r,b,depth,pair=false){
  holes.push({x,y:top,r,b})
  const w=r-x,mid=(x+r)/2,height=b-top,y=(top+b)/2,width=pair?w/2:w
  for(const side of pair?[1,-1]:[1]){
   const pivot=side===1?x:r
   const slab=new T.BoxGeometry(width,height,2.4).translate(side*width/2,height/2,-1.2)
   const {position,uv}=slab.attributes
   for(let i=0;i<position.count;i++)uv.setXY(i,(pivot+position.getX(i))/256,1-(top+position.getY(i))/h)
   const door=new T.Mesh(slab,new T.MeshBasicMaterial({map:tex(src)}))
   door.name=streetKit.defs[id].name+' · shop door'
   door.userData.hinge=side
   door.position.set(pivot,top,-depth)
   wall.add(door)
  }
  for(const edge of [x,r])box(edge,y,-32,1,height,64,ink,.36)
  box(mid,top,-32,w,1,64,ink,.3)
  box(mid,b,-32,w,1,64,umber,.3)
  box(mid,y,-65,w+1,height,2,id==='gallery'?'#383a40':'#302621',0)
  for(const z of [-13,-32,-51])box(mid,b-.6,z,w-1,.3,17,brown,0)
 }
 function retailDoor(){
  const entry=streetKit.shopDoors[id]
  shopDoor(entry.x,ground+entry.top,entry.r,ground+164,6)
 }
 const doorX=kit.doorway?.doorX??28
 const ground=h-166
 const trim=c[kit.shopTrim]||({electronics:c.denim,sole:sand,soda209:'#343936',unionMarket:'#ab493b',pizza:red,barber:c.blue,books:pine,bodega:yellow,gallery:paper,firehouse:red,deli:pine,flowers:pine,laundry:c.denim,studio:sand,records:yellow,bagel:clay})[id]
 if(home){
  inset(doorX,h-130,doorX+60,h-52,9,false)
 }else if(id==='books'){
  const door=kit.front.doorX
  inset(door,ground+54,door+58,h-2,9,false,false,pine,trim)
  holes.push({x:6,y:ground,r:250,b:ground+37})
  panel(6,ground,250,ground+37,7)
  box(128,ground+18.5,2,244,37,7,c.mint,.8,0,true)
  box(128,ground+1,6,248,4,15,trim,.9)
  box(128,ground+4,7,246,2,11,c.mint,.4)
  if(kit.awning==='solid'){
   box(128,ground+41,11,239,7,24,trim,.85)
   box(128,ground+43,22,238,9,4,c.mint,.8)
   box(128,ground+47,22,238,2,5,trim,.4)
  }
  for(const x of [12,95,161,244])box(x,ground+105,2,6,118,7,trim,.8)
  for(const x of [17,165]){
   inset(x,ground+52,x+74,ground+136,11,true,false,trim,trim)
   box(x+37,ground+137,4,80,2,11,c.mint,.5)
   box(x+37,h-2,2,80,4,7,trim,.6)
   if(kit.shelves!=='empty'){
    const easel=x===17&&kit.shelves==='original'
    for(const y of easel?[132]:[106,132])box(x+37,ground+y+1,-6,73,2,9,brown,.45)
    if(easel){
     for(const u of [29,58])box(u,ground+130,-5,2,7,4,brown,.4)
    }
   }
   for(const dx of kit.pane==='split'?[37]:kit.pane==='three'?[25,49]:[])box(x+dx,ground+94,-3,3,84,13,trim,.5)
  }
  box(128,h-1,0,59,2,18,c.stone,.5)
 }else if(id==='antiqueShop'){
  const steel='#303437',oak='#a86439',gold='#e5ad54',blue='#628e98',wine='#913e3d',cream='#ffe8a4'
  retailDoor()
  inset(102,ground+46,238,ground+138,6,false,false,paper,steel)
  holes.push({x:11,y:ground+1,r:245,b:ground+40})
  panel(11,ground+1,245,ground+40,8)
  box(128,ground+20,3,232,38,8,wine,.45,0,true)
  const side=new T.Mesh(new T.PlaneGeometry(354,166),new T.MeshBasicMaterial({
   map:tex(streetKit.doc(streetKit.antiques(c,true),354,166,3)),side:T.DoubleSide}))
  side.position.set(6,h-83,-177);side.scale.y=-1;side.rotation.y=-Math.PI/2
  wall.add(side)
  if(farWall)farWall.add(side.clone())
  // Turn each trim course around the same outside corner. The warm
  // underside sits above the painted signs, including the side return.
  const canopy=ground-10,bronze='#563e35',brass='#e2b065',soffit='#bd8156'
  function cornice(y,height,lip,color){
   const left=-37-lip,right=253+lip,front=64+lip,back=-354-lip
   box((left+right)/2,canopy+y,front/2,right-left,height,front,color,0)
   box((left+9)/2,canopy+y,back/2,9-left,height,-back,color,0)
  }
  cornice(-4,2.5,2,steel)
  cornice(-2.15,1.3,1,brass)
  cornice(1,5.1,0,'#793836')
  cornice(4,1.6,-1,bronze)
  // Soffit boards, beams, and a slim brass line along the fascia.
  box(108,canopy+5,29,278,1,57,soffit,0)
  box(-11,canopy+5,-175,40,1,350,soffit,0)
  for(let z=12;z<57;z+=11)box(108,canopy+5.55,z,278,.18,.85,bronze,0)
  for(let x=-21;x<9;x+=10)box(x,canopy+5.55,-175,.85,.18,350,bronze,0)
  box(108,canopy+5.6,54,281,2.8,6,steel,.3)
  box(-28,canopy+5.6,-146,6,2.8,406,steel,.3)
  box(108,canopy+2.1,64,289,1.15,.3,brass,0)
  box(-37,canopy+2.1,-145,.3,1.15,418,brass,0)
  for(const {x,z,kind} of streetKit.antiqueDisplays){
   if(kind==='column'){
    rod([x,canopy+6,z],[x,h+10,z],2.9,steel,.55)
    box(x,h,z,8,42,8,steel,.5)
    box(x,canopy+8,z,13,4,13,bronze,.4)
    box(x,canopy+11,z,10,2,10,brass,.32)
    for(const y of [canopy+14,h-22])rod([x,y,z],[x,y+2,z],4,brass,.3)
    // Braces follow the outside beam, keeping the entrance and signs clear.
    function brace(dx,dz){
     rod([x,canopy+31,z],[x+dx*23,canopy+7,z+dz*23],1.65,steel,.32)
     rod([x+dx*6,canopy+17,z+dz*6],[x+dx*6,canopy+7,z+dz*6],1,brass)
    }
    if(z>0)brace(x<0?1:-1,0)
    if(x<0)brace(0,z<0?1:-1)
    continue
   }
   // Orient the side street pieces along their own wall.
   const side=x<0
   const v=(a,b,c)=>side?[x-c,h-b,z+a]:[x+a,h-b,z+c]
   const plank=(a,b,c,w,t,d,paint)=>box(...v(a,b,c),side?d:w,t,side?w:d,paint,.62)
   const leg=(a,c,top)=>rod(v(a,top,c),v(a,side?-20:-8,c),1.65,oak,.55)
   const suitcase=(y,w,color)=>{
    plank(0,y,0,w,15,32,color)
    for(const dx of [-1,1])plank(dx*w*.3,y,0,2,16,33,gold)
    plank(0,y,17,10,3,2,steel)
   }
   if(kind==='desk'){
    for(const a of [-34,34])for(const b of [-14,14])leg(a,b,33)
    plank(0,33,0,81,5,38,oak);plank(0,26,0,73,10,34,'#c17e42')
    for(const dx of [-17,17])oval(...v(dx,26,18),1.7,gold)
    // A brass globe on a spindle, next to a stack of old books.
    plank(-18,37,0,19,2,11,gold)
    rod(v(-18,37,0),v(-18,50,0),1.5,steel)
    oval(...v(-18,57,0),13.5,blue)
    oval(...v(-23,60,10),4,'#b9ca88',.2,5,2)
    oval(...v(-14,52,11),3,'#b9ca88',.2,4,2)
    const hoop=Array.from({length:12},(_,i)=>v(-18+16*Math.cos(i*.34+1.2),57+16*Math.sin(i*.34+1.2),0))
    stroke(hoop,1.2,gold)
    ;[wine,cream,steel,'#669881'].forEach((paint,i)=>plank(18+i%2*3,38+i*4,0,26-i,3.5,22,paint))
   }else if(kind==='chair'){
    for(const a of [-14,14])for(const b of [-13,13])leg(a,b,29)
    for(const a of [-14,14])rod(v(a,27,-13),v(a,58,-16),1.6,oak,.55)
    plank(0,29,0,34,5,32,z===-116?blue:cream)
    plank(0,54,-16,34,10,4,z===-116?blue:cream)
    for(let j=-1;j<=1;j++)plank(j*10,55,-13,4,4,2,wine)
   }else{
    if(side)plank(0,-10,0,61,18,27,bronze)
    suitcase(6,67,'#774638');suitcase(22,62,wine);suitcase(38,56,blue)
   }
  }
 }else if(id==='socksShop'){
  const black='#2d353a',cream='#fff7e6'
  retailDoor()
  inset(91,ground+57,238,ground+141,6,false,false,paper,black)
  box(164.5,ground+141,1,150,3,7,black,.3)
  // A projecting canvas canopy with matching short striped valance.
  for(let i=0;i<23;i++){
   const x=14+i*10.35,fill=i%2?cream:black
   box(x,ground+44,11,10.38,1.4,24,fill,0,-.39)
   box(x,ground+52,22,10.38,8.6,1.6,fill,0)
  }
  for(const x of [42,128,214]){
   stroke([[x,ground+4,0],[x,ground,6],[x,ground,11],[x,ground+3,14]],1.05,black)
   rod([x,ground+2,14],[x,ground+7,14],1.7,black,.32,5.5,9)
   oval(x,ground+7,14,2.3,'#ffc65a',0,1.4)
  }
 }else if(id==='skateShop'){
  const steel='#2a3436'
  retailDoor()
  inset(103,ground+59,237,ground+161,10,false,false,paper,steel)
  holes.push({x:8,y:ground,r:248,b:ground+38})
  panel(8,ground,248,ground+38,10)
  box(128,ground+19,4,239,37,9,steel,.4,0,true)
  box(170,ground+63,1,145,3,6,steel,.6)
  box(170,ground+162,1,139,4,5,steel,.5)
  // The sidewalk sign stands beyond the window, clear of the door swing.
  const sign=new T.Mesh(new T.PlaneGeometry(38,51),new T.MeshBasicMaterial({
   map:tex(streetKit.doc(streetKit.gnarlyBoard(c),38,51,4)),side:T.DoubleSide,alphaTest:.4}))
  sign.position.set(170,h-29,31);sign.scale.y=-1;sign.rotation.x=.18
  wall.add(sign)
  for(const x of [153,187]){
   rod([x,h-54,25],[x,h+3,35],1.7,steel)
   rod([x,h-54,25],[x,h+3,13],1.7,steel)
   rod([x,h-19,20],[x,h-19,31],.85,sand)
  }
  box(170,h-53,25,38,2,2,steel,.4)
 }else if(id==='instrumentShop'){
  const frame='#633b32',stone='#e3c29c'
  inset(25,ground+54,146,ground+131,5,false,false,paper,frame)
  inset(157,ground+72,224,ground+139,10,false,false,paper,frame)
  box(85.5,ground+132,1,124,3,9,'#d36b50',.6)
  // Project the sign face and cap it with a shallow, warm metal return.
  holes.push({x:5,y:ground-3,r:251,b:ground+52})
  panel(5,ground-3,251,ground+52,12)
  box(128,ground+24.5,5.5,245,54,11,'#d36b50',.6,0,true)
  for(const x of [34,90,168,224])box(x,ground+52,5,2,2,10,frame,.3)
  // Three brick risers follow the right-hand door. The base runs down
  // past sidewalk level so the downhill end never floats.
  for(let j=0;j<3;j++){
   const z=5+9*j,y=h-27+9*j
   box(190,(h+11+y)/2,z,85,h+7-y,9,frame,.4)
   box(190,y+1.5,z,88,3,10,stone,.65)
  }
  stroke([[149,h-27,3],[149,h-54,3],[149,h-54,8],[149,h-35,27],[149,h-9,27]],1.25)
  rod([149,h-44,18],[149,h-18,18],.78)
 }else if(id==='puppetStage'){
  inset(108,ground+60,148,ground+164,9,false)
  for(const x of [19,165]){
   inset(x,ground+47,x+72,ground+115,5,false,false,paper,'#edc653')
   box(x+36,ground+117,2,78,4,9,'#30759a',.7)
  }
  box(128,ground+32,2,248,4,9,'#30759a',.7)
 }else if(id==='lateCup'){
  const frame='#343536'
  inset(15,ground+45,72,ground+162,8,false,false,paper,frame)
  inset(75,ground+44,244,ground+130,4,false,false,paper,frame)
  box(128,ground+40,2,242,5,7,frame,.6)
  box(141,ground+134,2,116,5,9,'#d9a060',.7)
 }else if(id==='midCup'){
  const frame='#413f3f'
  for(const [x,y,r,b,depth] of [[17,40,72,67,4],[17,71,72,163,9],[80,40,239,151,5]]){
   inset(x,ground+y,r,ground+b,depth,false,false,paper,frame)
  }
  for(const y of [14,39])box(128,ground+y,2,244,2,7,frame,.65)
  box(44,ground+69,2,59,3,7,frame,.7)
  box(159,ground+152,2,161,3,8,frame,.7)
 }else if(id==='earlyCup'){
  for(const x of [10,159]){
   inset(x,29,x+87,130,4,false,false,paper,'#373e40')
   box(x+43.5,132,2,90,4,8,'#515958',.7)
  }
  inset(102,52,154,152,10,false,false,paper,'#373e40')
  box(128,4.5,3,250,5,12,'#373e40',.9)
  box(128,24.5,2,246,5,8,c.stone,.7)
 }else if(id==='sole'){
  const steel='#313337'
  for(const [x,y,r,b,depth] of [[14,54,92,158,3],[97,53,159,70,10],[164,54,242,158,7]])
   inset(x,ground+y,r,ground+b,depth,false,false,paper,steel)
  shopDoor(97,ground+70,159,ground+164,10,true)
  for(let i=0;i<3;i++){
   const y=ground+116-15*i
   box(128,y,-62,57,2,4,umber,.45)
   for(const x of [109,128,147])box(x,y-5,-62,16,8,4,i===1?clay:sand,.6)
  }
  holes.push({x:4,y:ground,r:252,b:ground+48})
  panel(4,ground,252,ground+48,9)
  box(128,ground+24,3,246,46,10,steel,.9,0,true)
  for(const x of [53,203])box(x,ground+159,1,80,4,7,steel,.7)
 }else if(id==='soda209'){
  for(const [x,y,r,b] of [[15,51,95,146],[157,51,197,146],[201,34,244,163]])inset(x,ground+y,r,ground+b,6,false)
  // Cut the original glass panel out of the facade. The pull on the right
  // travels with it, while the string of bulbs stays under the steel hood.
  const top=ground+50
  shopDoor(99,top,153,top+114,6)
  const lights=streetKit.doc(streetKit.g(streetKit.sodaLights(c),-10,-45),191,18,5)
  const strand=new T.Mesh(new T.PlaneGeometry(191,18),new T.MeshBasicMaterial({map:tex(lights),alphaTest:.4,side:T.DoubleSide}))
  strand.position.set(105.5,ground+54,1)
  strand.scale.y=-1;wall.add(strand)
  // A dark doorway with the shop's warm plank floor and stocked shelves
  // beyond the swing. The full room still loads during the regular iris.
  for(let j=0;j<3;j++){
   const y=top+46+15*j
   box(126,y+6,-62,53,2,4,umber,.45)
   for(let i=0;i<6;i++){
    const x=106+8*i
    box(x,y,-62,6,10,3,[red,pine,yellow,clay][(i+j)%4],.6)
    box(x,y,-60.3,5,2,.5,sand,0)
   }
  }
  holes.push({x:5,y:ground,r:251,b:ground+30})
  panel(5,ground,251,ground+30,7)
  box(128,ground+15,2,245,29,6,brown,1,0,true)
  box(102,ground+39,9,192,13,20,trim,1)
 }else if(shop){
  const {windowX:x,doorX:u}=kit.front
  if(id==='gallery'){
   shopDoor(u+4,ground+59,u+54,ground+164,9)
   box(212,ground+103,-62,29,36,3,umber,.6)
   box(212,ground+103,-60,23,30,1,sand,.6)
   box(210,ground+106,-59,13,14,1,clay,.5)
  }else inset(u,ground+54,u+58,ground+164,9,false)
  inset(x,ground+51,x+154,ground+(id==='unionMarket'?159:id==='firehouse'?164:142),7,id!=='firehouse',false,paper)
  // Snap optional modules inside the existing recess, clear of the door sweep.
  if(kit.shelves&&kit.shelves!=='original'&&kit.shelves!=='empty'){
   for(const y of [98,139])box(x+77,ground+y,-3,152,3,7,brown,.55)
  }
  if(kit.pane&&kit.pane!=='original'){
   for(const dx of kit.pane==='split'?[77]:[51,103])box(x+dx,ground+96,-2,4,90,9,trim,.7)
  }
  if(id==='cycleFix'){
   // Return the stacked sign above the same operating door used by saved lots.
   holes.push({x:7,y:ground-96,r:249,b:ground+24})
   panel(7,ground-96,249,ground+24,6)
   box(128,ground-36,2,242,120,7,paper,.7,0,true)
   box(128,ground+32,6,244,15,18,sand,1)
   box(128,ground+39,6,245,2,19,brown,.5)
   for(const edge of [16,175,243])box(edge,ground+102,1,4,121,7,c.stone,.75)
   // Pavement pump at the workstand cue and a bent steel lock-up hoop.
   box(130,h-3,21,23,4,13,ink,0)
   rod([130,h-5,21],[130,h-39,21],3,red)
   rod([130,h-39,21],[130,h-52,21],1.3,ink)
   rod([121,h-52,21],[139,h-52,21],2,ink)
   stroke([[132,h-8,21],[141,h-8,21],[146,h-14,21],[146,h-28,21],[141,h-35,21],[133,h-35,21]],1,ink)
   oval(130,h-36,24,4,ink,0,4,1)
   oval(130,h-36,25,3,paper,0,3,.5)
   stroke([[33,h,21],[33,h-33,21],[36,h-40,21],[42,h-43,21],[50,h-43,21],[56,h-40,21],[59,h-33,21],[59,h,21]],1.8,ink)
   for(const x of [33,59])box(x,h-1,21,8,2,8,ink,0)
  }else{
   holes.push({x:5,y:ground,r:251,b:ground+42})
   panel(5,ground,251,ground+42,7)
   box(128,ground+21,1.8,245,42,5,trim,1,0,true)
  }
 }else{
  if(id!=='movies')inset(70,h-104,186,h-2,8,false)
  else{
   const y=h-166
   // The handles, glass panes and kick plates live on the two leaves.
   inset(70,y+62,186,y+67,8,false)
   for(const edge of [70,180])inset(edge,y+67,edge+6,y+162,8,false)
   inset(70,y+162,186,y+164,8,false)
   shopDoor(76,y+67,180,y+162,8,true)
   for(const x of [87,169])box(x,y+112,-62,19,89,3,'#773836',.5)
   for(const x of [108,148])box(x,y+91,-62,5,10,2,'#edb959',.5)
   box(128,y+161,-35,68,.6,50,'#9f3835',0)
   // Project the glazed cases just ahead of their bronze housings.
   for(const x of [14,188]){
    holes.push({x,y:y+71,r:x+54,b:y+154})
    panel(x,y+71,x+54,y+154,4)
    for(const edge of [x,x+54])box(edge,y+112.5,2,1,83,4,umber,0)
    for(const edge of [y+71,y+154])box(x+27,edge,2,54,1,4,umber,0)
   }
   holes.push({x:3,y,r:253,b:y+59})
   panel(3,y,253,y+59,41)
   box(128,y+30,19,248,56,40,umber,1)
   box(128,y+37,20,249,33,39,paper,.45)
   for(const dy of [31,42])box(128,y+dy,20,250,1,39,umber,0)
   box(128,47,5,249,5,13,sand,1)
   box(128,76,5,248,5,13,umber,1)
  }
 }
 const ys=[...new Set([0,h,...holes.flatMap(q=>[q.y,q.b])])].sort((a,b)=>a-b)
 for(let i=1;i<ys.length;i++){
  const a=ys[i-1],b=ys[i]
  let left=0
  for(const q of holes.filter(q=>q.y<=a&&q.b>=b).sort((a,b)=>a.x-b.x)){
   if(q.x>left)panel(left,a,q.x,b,0)
   left=q.r
  }
  panel(left,a,256,b,0)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const artwork=new T.Mesh(geo,new T.MeshBasicMaterial({map:tex(src),alphaTest:.4,side:T.DoubleSide}))
 artwork.userData.entryPrint=true
 wall.add(artwork)
 if(distant){
  // Filter fine lettering across the whole approach. Both models use
  // one texture and neighbouring lots retain their own sampling policy.
  const map=artwork.material.map
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.anisotropy=4
  // Only the close model has moving leaves. Cover their cutouts at
  // the closed depth on the distant model using the same drawing.
  for(const door of wall.children.filter(m=>m.userData.hinge)){
   const {x,y,z}=door.position,{width,height}=door.geometry.parameters
   const left=x+(door.userData.hinge<0?-width:0)
   panel(left,y,left+width,y+height,z)
  }
  const farArt=artwork.clone()
  if(p.length!==geo.attributes.position.array.length){
   farArt.geometry=new T.BufferGeometry()
   farArt.geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
   farArt.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  farWall.add(farArt)
 }
 if(!['studio','library','movies','earlyCup'].includes(id)){
  const top=home?(right?paper:sand):trim
  box(128,7,4,250,8,16,top,1.2)
  if(kit.cornice!=='plain')box(128,21,2,246,3,8,top,1,0)
  if(kit.cornice==='stepped')box(128,14,5,248,4,13,paper,.8)
 }
 box(128,h+5,-4,242,14,8,umber,.5)
 if(home){
  // Five treads and a landing. Use the same dimensions to register the
  // ground samples, collision volumes and the visible stair edges.
  const mid=doorX+30,x=(mid-128)*k,z=d/2,levels=[]
  for(let j=0;j<6;j++){
   const lo=j===5?0:30+(4-j)*11,hi=j===5?30:lo+11,top=9*(j+1)
   // The riser ends inside the cap so only the cream face covers the tread.
   box(mid,h-top/2+6.2,(lo+hi)/2,76,top+7.6,hi-lo,brown,.3)
   box(mid,h-top+1.6,(lo+hi)/2,80,3.2,hi-lo+1,c[kit.treads],.84)
   levels.push({lo:z+lo*k,hi:z+hi*k,y:baseY+top*k})
   // The stair surface carries the shoes. Only the rails block lateral motion.
  }
  const prior=globalThis.STOOP_FIELD
  if(!template)globalThis.STOOP_FIELD=(px,pz,gait)=>{
   const lx=cs*(px-o.x)-sn*(pz-o.z),lz=sn*(px-o.x)+cs*(pz-o.z)
   if(Math.abs(lx-x)<38*k){
    if(gait&&lz>=z&&lz<=z+90.5*k){
     gait.run=11*k;gait.rise=9*k
     const street=surfaceY(px,pz,true)
     return street+(baseY+54*k-street)*clamp((90.5-(lz-z)/k)/66,0,1)
    }
    const level=levels.find(a=>lz>=a.lo&&lz<=a.hi)
    if(level)return level.y
   }
   return prior?prior(px,pz,gait):null
  }
  const rail=kit.rail==='pine'?pine:kit.rail==='brass'?yellow:ink
  for(const u of [mid-38,mid+38]){
   solid((u-128)*k,z+42*k,1.4*k,42*k)
   stroke([[u,h-83,0],[u,h-83,30],[u,h-39,83],[u,h-10,83]],1.85,rail)
   for(let i=0;i<6;i++)rod([u,h-83+8.8*i,30+i*10.6],[u,h-54+9*i,30+i*10.6],1.03,rail)
   rod([u,h-83,13],[u,h-54,13],1.1,rail)
   oval(u,h-41,83,3.6,paper,1.2)
  }
  box(mid,h-55,12,40,1,18,pine,.45)
  for(let i=0;i<4;i++)rod([mid-14+9*i,h-56,5],[mid-14+9*i,h-56,19],.65,sand)
 }
 if(kit.tank){
  const tank=parts?parts('roof:'+o.tone,()=>streetModel3(T,'roof',{tone:o.tone})):streetModel3(T,'roof',{tone:o.tone})
  tank.position.set(156,kit.roofY,-70);tank.scale.set(1,-.9,1);wall.add(tank)
 }
 if(kit.awning!=='off'&&!(id==='books'&&kit.awning==='solid')){
  const offset=h-390
  // Slanted fabric, scalloped valance and exposed support arms.
  for(let i=0;i<12;i++){
   const x=18+i*20,color=kit.awning==='striped'&&i%2?paper:id==='deli'?red:trim
   box(x,offset+273,22,20.04,1.8,46.3,color,0,-Math.atan2(15,44))
   box(x,offset+284,44,20,8,1.9,color,0)
   oval(x,offset+287,44,9.9,color,.68,5.8,1.1)
   stroke([[x-10,offset+264,0],[x-10,offset+280,44],[x-10,offset+288,44]],.75)
  }
  rod([8,offset+280,44],[248,offset+280,44],1)
  for(const x of [9,247])stroke([[x,offset+307,0],[x,offset+281,44],[x,offset+265,0]],1.45)
 }
 if(id==='deli'){
  // Blade sign reads from either direction along the pavement.
  stroke([[240,204,0],[240,204,65],[240,211,65]],1.6)
  rod([240,204,28],[240,214,28],1.25)
  box(240,225,45,4,25,48,pine,1.25)
  const sign=streetKit.doc(c.rect(0,0,46,23,pine,0)+c.label(kit.shopName||'DELI',23,7,kit.shopName?Math.min(9,53/kit.shopName.length):9,'#ffcf4d',1.8),46,23,6)
  for(const side of [-1,1]){
   const face=new T.Mesh(new T.PlaneGeometry(46,23),new T.MeshBasicMaterial({map:tex(sign),side:T.DoubleSide}))
   face.scale.y=-1;face.rotation.y=side*Math.PI/2;face.position.set(240+side*3.8,225,45);wall.add(face)
  }
  // A real slatted produce stand, clear of the door.
  for(let j=0;j<2;j++){
   const x=149+j*55
   for(const u of [-23,23])for(const z of [5,31])box(x+u,371,z,4,41,4,umber)
   for(let i=0;i<3;i++)box(x,350+i*8,33,52,6,2,woodColor(i),.65)
   for(const u of [-25,25])box(x+u,356,18,2,21,31,brown)
   box(x,353,18,50,3,30,brown)
   for(let i=0;i<4;i++)for(let l=0;l<2;l++){
    const a=x-18+i*12,b=11+l*13
    oval(a,346+(i+l)%2,b,6.6,j?'#a1ad58':'#ef984a',.74)
    rod([a,340,b],[a+2,337,b],.85,pine)
   }
  }
  function woodColor(i){return i%2?sand:clay}
  solid(48*k,d/2+18*k,54*k,17*k)
 }
 if(o.blockStyle)blockFront(pen,c,id,h,home,doorX,trim,openings)
 finish()
 distant?.finish()
 return openings
}

// Ground artwork follows the existing five-percent street grade. Keep the
// sidewalk and asphalt separate so the curb stays crisp and the road is clear.
function cornerWalk(center,tone,texture,items,block,tree){
 const c=streetKit.pen(tone),{ink,stone,road,sand,paper,brown,green,pine,blue,red,yellow,p,line,e,rect,hatch}=c
 const {g,wrap,times,doc}=streetKit
 const T=THREE,W=1440
 const dirt='#95755b'
 function stamp(mark,x,z,width,depth,w,h,walk,lift=.012){
  const geo=new T.PlaneGeometry(width,depth,Math.ceil(width*4),Math.ceil(depth*4)).rotateX(-Math.PI/2)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
   const xx=x+pos.getX(i),zz=z+pos.getZ(i)
   pos.setY(i,H(xx,zz)+(walk?SWALK_LIFT:.05)+lift)
  }
  const mat=new T.MeshBasicMaterial({map:texture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(doc(mark,w,h,2))),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
  const mesh=new T.Mesh(geo,mat);mesh.position.set(x,0,z);mesh.renderOrder=-3;scene.add(mesh)
 }
 const crack='M0 0l6 9 -4 4 7 9 -1 7 5 6M3 13l-9 6 -4 -2'
 let pavement=rect(0,0,W,187,stone,0)
 pavement+=times(16,i=>{
  const x=i*90
  return g(wrap(rect(0,0,90,175,i%3===0?paper:brown,0),i%3===0?.13:.025)+line('M0 0L1 88L0 175M-1 175h91',.8,brown)+hatch(8,165,2,brown)+
   (i%3===1?wrap(line(crack,1,ink),.5):'')+
   times(10,j=>e(5+(j*37+i*57)%81,10+(i*31+j*59)%153,.7,.48,brown)),x,0)
 })
 pavement+=line('M0 88Q320 86 720 88T1440 88',.95,brown)+rect(0,176,W,11,'#c5b69e',0)+line('M0 177H1440M0 186H1440',1.3,ink)
 pavement+=times(20,i=>line('M'+i*72+' 177v9',1,brown))
 pavement+=wrap(p('M0 0H1440V11L0 17Z',ink,0),.12)
 // Chalk sun and the little hopscotch course near the stoop.
 pavement+=g(e(0,0,10,10,'none',2.2,'#fff6bf')+times(9,i=>g(line('M0 -15v-5',2.4,'#fff6bf'),0,0,1,i*40))+line('M-5 0q5 9 10 0M-4 -4v1M4 -4v1',1.55,ink),603,126,1,9)
 pavement+=g(streetKit.art('chalk',tone),664,147,.95,-22)
 if(tree){
 const pit=720+(tree.x-center)*56
 pavement+=g(rect(-36,-29,72,58,sand,1.7,3)+rect(-31,-25,62,50,dirt,1.7,2)+times(10,i=>g(line('M-3 -3l3 4 2 -5',1.6,pine),Math.sin(i*2)*25,Math.cos(i*2)*18,1,i*35)),pit,(tree.z+6.1)*56)
 for(let j=0;j<12;j++)pavement+=g(p('M0 0Q1 -8 10 -5Q8 1 0 0Z',j%2?yellow:green,.76)+line('M-2 1l8 -5',.7),pit-75+(j*83)%198,102+j*43%67,.84,j*55)
 }
 for(const o of items){
  const x=o.x-center,y=(o.z+6.1)*56
  const shape=({hydrant:[12.24,5.76],bench:[53,8],plane:[46,23],pear:[28,13],ginkgo:[35,18],spruce:[28,14],blossom:[33,17]})[o.artId]
  if(shape&&y>=0)pavement+=wrap(e(720+x*56,y,...shape,ink),.14)
  if(o.artId==='deli')pavement+=wrap(e(720+x*56+48,23,62,15,ink),.14)
  if(['stoop','flats','tile','bay'].includes(o.artId)){
   const right=streetKit.building(o.artId,o.kit).entry==='right'
   pavement+=wrap(e(720+x*56+(right?65:-70),58,44,28,ink),.14)
  }
 }
 stamp(pavement,center,-4.425,25.71,3.34,W,187,true)
 const grate=rect(0,0,54,22,road,1.6,2)+times(8,i=>rect(4+i*6,4,3,14,ink,0))
 const cover=e(0,0,26,26,road,2)+e(0,0,21,21,'none',1.7)+times(7,i=>g(line('M-12 0h24',1.45),0,-12+i*4))+times(4,i=>g(e(0,-23,1.5,1.5),0,0,1,90*i))
 const asphalt=g(grate,800,3)+g(cover,579,65,.91,18)+g(streetKit.art('puddle',tone),850,9,1.08,-4)+times(13,i=>g(hatch(0,0,3,brown),i*107,12+i%3*16))
 stamp(asphalt,center,-1.746,25.71,1.99,W,112,false,.019)
 if(tree){
  const guard=streetModel3(T,'guard',{tone})
  guard.position.set(tree.x,surfaceY(tree.x,tree.z),tree.z)
  guard.scale.set(.46/56,.58/56,.76/56);scene.add(guard)
 }
 const bird=streetModel3(T,'pigeon',{tone}),head=bird.getObjectByName('Head')
 const birdX=center+[-1.25,-.62,-1.6,1.42][block]
 bird.position.set(birdX,surfaceY(birdX,-3.05)+.012,-3.05)
 bird.scale.multiplyScalar(.012);bird.rotation.y=-.48;scene.add(bird)
 return time=>{
  const u=time%5.8
  head.rotation.z=u<1.5?-1.42*Math.pow(Math.sin(u*Math.PI*2/1.5),4):.05*Math.sin(time*3)
  head.rotation.y=.3*Math.sin(time*2)
 }
}
