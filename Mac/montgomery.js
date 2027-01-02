// 7th to 8th, Montgomery Place to 1st. Parcels keep their treatment when
// moved. Curb furniture uses its actual saved position on launch.
const montgomeryParcels=new Set([88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,107,108,109,110,115,116].map(n=>'B'+n))
const montgomeryShops=new Set(['toolsShop','soda209','records','pizza','electronics','books','midCup'])
// Seventh Avenue south of the Bodega. Each shop shares its near artwork
// with a lighter distant front, including the door in its closed position.
const firstShops=new Set(['antiqueShop','vintageShop','flowers','socksShop','iceShop','skateShop','burgerShop','petShop'])
const secondShops=new Set(['gallery','puppetStage','artShop','comicShop','toysShop','laundry','instrumentShop','lateCup','studio'])
function onMontgomeryBlock(x,z){
 return x>=-104.81&&x<=-24.29&&z>=2.74&&z<=44.01
}

// Short tapered ribbons in the same drawing coordinates as cornerPen.
// The negative wall scale is handled by the district's normal winding pass.
function blockInk(T,wall,palette,distant=null,home=false,unit=1){
 const strokes=bodegaStrokes(T,wall,palette)
 let seed=0
 function mark(x,y,u,v,z,width,color){
  const dx=u-x,dy=v-y,len=Math.hypot(dx,dy)
  if(len<.1*unit)return
  const nx=-dy/len,ny=dx/len,phase=++seed*2.4,col=new T.Color(color)
  const steps=Math.min(6,Math.max(2,Math.ceil(len/(28*unit))))
  // Keep the same tip position and pressure on tiny residential marks.
  // Only their middle sample drops out. Shops share samples across tiers.
  const stride=home&&!distant&&len<=20?2:1
  let last,anchor
  for(let i=0;i<=steps;i+=stride){
   const f=i/steps,bow=Math.sin(f*Math.PI)*Math.sin(phase+f*5)*.39*unit
   const a=x+dx*f+nx*bow,b=y+dy*f+ny*bow
   const r=width*(.51+.14*Math.cos(phase+i*1.6)-.26*f*f)
   const pair=[-1,1].map(k=>[a+nx*r*k,b+ny*r*k,z,a,b,z,col])
   if(last)for(const vertex of [last[0],pair[0],pair[1],last[0],pair[1],last[1]])strokes.vertex(...vertex)
   // Thin out long strokes without changing pressure, breaks or phase.
   if(distant&&len>=distant.minStroke&&(i%2===0||i===steps)){
    if(anchor)for(const v of [anchor[0],pair[0],pair[1],anchor[0],pair[1],anchor[1]])distant.ink.vertex(...v)
    anchor=pair
   }
   last=pair
  }
 }
 function rim(x,y,z,w,h,d,color,pressure){
  if(pressure<=0||w<3||h<2||z<0)return
  const l=x-w/2,r=x+w/2,t=y-h/2,b=y+h/2,face=z+d/2+.14
  mark(l,b,r,b,face,pressure*1.85,color)
  if(w>14){
   mark(l,t,l+w*.62,t,face,pressure,color)
   mark(l+w*.69,t,l+w*.83,t,face,pressure*.8,color)
  }
  if(h>4){
   mark(l,t,l,b,face,pressure*1.3,color)
   mark(r,t,r,b,face,pressure,color)
  }
 }
 return {mark,rim,finish:strokes.finish}
}

// Retain the depth of the painted panels and their projecting trim. At
// distance an open-backed strip is enough for a sill, hood or roof cap.
function distantShop(T,far,wall,palette,id){
 far.position.copy(wall.position)
 far.scale.copy(wall.scale)
 const ink=bodegaStrokes(T,far,palette),p=[],rgb=[],base=[]
 function box(x,y,z,w,h,d,c,rot,sign){
  const cloth=rot!==0,hem=w===20&&z===44||id==='socksShop'&&z===22&&w<11
  // Replace the deli's individual fruit slats (52 units) and thin legs
  // with a pair of crates below. Keep its projecting sign at both levels.
  const blade=id==='deli'&&d===48
  if(!cloth&&!hem&&!blade&&(z<0||Math.max(w,h)<(id==='deli'?53:38)))return
  const color=new T.Color(c)
  const l=x-w/2,r=x+w/2,t=y-h/2,b=y+h/2,a=z-d/2,f=z+d/2
  function face(quad,light=1){
   for(const i of [0,1,2,0,2,3]){
    p.push(...quad[i])
    base.push(color.r,color.g,color.b)
    rgb.push(color.r*light,color.g*light,color.b*light)
   }
  }
  if(cloth){
   const rise=Math.sin(rot)*d/2,run=Math.cos(rot)*d/2
   face([[l,y+rise,z-run],[r,y+rise,z-run],[r,y-rise,z+run],[l,y-rise,z+run]])
   return
  }
  const bottom=hem&&w===20?b+4:b
  // The sign already has a painted face. A second fill behind it
  // can win the depth test at street distance and erase the letters.
  if(!sign)face([[l,t,f],[r,t,f],[r,bottom,f],[l,bottom,f]])
  if(w>30&&d>3)face([[l,b,f],[r,b,f],[r,b,a],[l,b,a]],.6)
  if(h>15&&d>3){
   face([[l,t,a],[l,t,f],[l,b,f],[l,b,a]],.8)
   face([[r,t,f],[r,t,a],[r,b,a],[r,b,f]],.8)
  }
 }
 function finish(){
  if(id==='deli'){
   for(const x of [149,204]){
    box(x,346,29,53,11,12,x===149?'#ef984a':'#a1ad58',0)
    box(x,358,18,54,23,32,palette.clay,0)
    box(x,358,34,53,6,2,palette.sand,0)
   }
  }
  const g=new T.BufferGeometry(),m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setAttribute('unshaded',new T.Float32BufferAttribute(base,3))
  globalThis.worldShadows?.bind(m,'faces')
  far.add(new T.Mesh(g,m))
  ink.finish()
 }
 return {box,finish,ink,minStroke:id==='books'?100:id==='deli'?55:38}
}

// Build details into the existing face and ink batches. Leave the sign art,
// interior triggers, moving door leaves and walkable stoop dimensions intact.
function blockFront(pen,c,id,h,home,doorX,trim,openings){
 const {box,rod,oval,mark}=pen
 const {umber,brown,paper,sand,denim,yellow,clay,pine,red,ink}=c
 function brick(x,y,col){
  box(x,y,.32,16,.82,.42,col,0)
  box(x+3,y+2.6,.32,.88,5,.42,col,0)
  box(x+6,y+5,.32,14,.74,.42,col,0)
  box(x-1,y+5,.32,1.4,.74,.42,col,0)
 }
 const seed=id.charCodeAt(0)+id.length
 for(const [i,q] of openings.entries()){
  const {x,r,y,b}=q
  mark(x,y,x,b,.22,1.45,umber)
  mark(r,y,r,b,.22,1.15,umber)
  if((seed+i)%3===0)brick(x+9,b+14,paper)
  if(q.acClear&&(i+seed)%4===1){
   q.acClear=false // Reserve the sill for this planter.
   const mid=(x+r)/2
   box(mid,b-4,6,27,8,13,clay,.86)
   for(let j=-1;j<=1;j++){
    rod([mid+j*6,b-8,6],[mid+j*10,b-15+(j?1:-3),6],2.7,j?pine:c.green,0,1,5)
   }
   box(mid,b-7,7,29,2.5,14,sand,.68)
  }
 }
 if(home){
  const x=doorX+30
  for(const sign of [-1,1])box(x+sign*32,h-91,1.4,4,79,7,umber,.85)
  box(x,h-132,3,73,6,12,sand,1.35)
  box(x,h-135,3,78,2,14,paper,.7)
  brick(doorX>100?16:213,h-31,paper)
  mark(x-32,h-3,x-9,h-3,86,.95,brown)
  return
 }
 const top=h-166
 if(id==='books')return // Both display bays have their own sills and pilasters.
 if(id==='cycleFix')return // The tall sign and brass trim share the pump's facade batch.
 if(id==='earlyCup'){
  // One storey. Follow the two planted bays below the existing frieze.
  for(const x of [10,159]){
   box(x+43.5,52,1,87,2,5,umber,.7)
   box(x+43.5,135,1,84,3,6,brown,.8)
   mark(x+5,138,x+49,138,1,1.4,sand)
  }
  box(128,153,2,55,3,8,sand,.95)
  return
 }
 if(id==='sole'){
  // Frame both moving leaves and keep the custom shoe display clear.
  box(128,top+2,8,248,4,9,sand,1)
  box(128,top+48,8,248,4,9,denim,1.3)
  for(const x of [12,94,162,244])box(x,top+106,2,4,109,9,denim,1.1)
  mark(97,h-2,137,h-2,2,1.2,brown)
  return
 }
 if(id==='midCup'){
  box(128,top+4,4,247,5,11,sand,1)
  mark(10,top+6,12,h-8,1,1.7,brown)
  mark(246,top+6,245,h-8,1,1.7,brown)
  return
 }
 // Retain each custom door reveal and clear its swing. The wide antiques
 // cornice, puppet windows and music shop risers replace the standard trim.
 if(id==='antiqueShop'||id==='skateShop'||id==='socksShop'){
  const antique=id==='antiqueShop',socks=id==='socksShop'
  const start=antique?48:socks?57:52
  for(const x of antique?[21,97]:[19,89]){
   box(x,top+(start+164)/2,1,4,164-start,6,umber,1.1)
   box(x,h-10,2,6,18,8,sand,.7)
  }
  mark(28,h-1,69,h-1,2,1.25,brown)
  if(antique){
   mark(-32,top-8,104,top-8,64.6,1.6,umber)
   mark(126,top-8,218,top-8,64.6,1.1,umber)
  }else{
   box(128,top-1,3,245,3,10,sand,1.2)
   brick(203,h-180,paper)
  }
  return
 }
 if(id==='instrumentShop'||id==='puppetStage'||id==='lateCup'){
  const music=id==='instrumentShop',show=id==='puppetStage'
  const [l,r,t,b]=music?[154,227,72,137]:show?[105,151,60,164]:[12,75,45,162]
  const color=music?brown:show?c.blue:umber
  for(const x of [l,r])box(x,top+(t+b)/2,1,4,b-t,7,color,1.15)
  box((l+r)/2,top+t-2,2,r-l+6,4,9,color,1.1)
  box(128,top-3,4,248,4,14,sand,1.25)
  if(show)for(const x of [27,174]){
   box(x+25,top+123,1,52,3,5,yellow,.7)
   brick(x,h-24,paper)
  }
  if(music)mark(154,h-8,209,h-8,32.6,1.5,umber)
  if(id==='lateCup')mark(84,h-29,149,h-29,7,1.4,brown)
  return
 }
 const soda=id==='soda209',left=id==='records'||id==='deli'||id==='studio',door=left?15:183,x=left?84:18
 const bottom=top+(soda?30:42)
 box(128,top+1,4,249,4,14,paper,1.35)
 box(128,bottom,5,248,3,12,trim||brown,1.6)
 for(const s of [11,245]){
  box(s,top+21,8,3,27,2,trim||brown,.75)
  for(const y of [top+10,bottom-5])oval(s,y,10,1.12,paper,0)
 }
 if(soda)return
 if(id==='firehouse'){
  // Engine 3 has a full-height rolling bay instead of a shop sill.
  box(95,top+48,4,165,6,12,sand,1.3)
  for(const u of [16,174,242]){
   box(u,top+107,2,5,114,9,umber,1.4)
   box(u,h-13,4,7,23,10,sand,.85)
   box(u,top+51,5,9,7,12,paper,.8)
  }
  box(212,top+52,3,59,5,9,sand,1)
  // Pair of hooded bay lamps above the red door.
  for(const u of [34,156]){
   box(u,top+50,11,10,6,6,umber,.7)
   box(u,top+51,15,7,3,3,yellow,.4)
  }
  mark(20,h-2,93,h-2,1,1.3,brown)
  mark(104,h-2,166,h-2,1,.95,brown)
  return
 }
 for(const a of [door,door+58,x,x+154]){
  const ht=a===door||a===door+58?110:90
  box(a,top+53+ht/2,1,3.8,ht,6,trim||pine,1)
 }
 box(door+29,top+54,1,60,4,7,trim||pine,1)
 box(door+29,h-2,4,60,3,10,sand,.9)
 box(x+77,h-18,1,164,4,6,umber,.8)
 mark(x+12,h-21,x+57,h-21,7.4,1.15,brown)
 brick(x+21,h-14,sand)
 if(id==='deli'||id==='studio'||id==='bodega')return // Has a projecting lettered sign and produce stand.
 // Small enamel blade signs. Their symbols read along both approaches.
 const ax=left?231:25,ay=top+65
 rod([ax,ay-19,0],[ax,ay-19,38],1.25,ink)
 for(const z of [13,32])rod([ax,ay-19,z],[ax,ay-12,z],.8,ink)
 box(ax,ay,23,3.6,25,26,umber,.55)
 for(const side of [-1,1]){
  const u=ax+side*2
  box(u,ay,23,.6,22,23,trim||pine,0)
  const bar=(y,z,w,l,col)=>box(u+side*.6,ay+y,23+z,.6,w,l,col,0)
  // Small two-sided emblems are part of the facade batch, with no
  // additional texture or draw per shop. Read from either end of Seventh.
  const dot=(y,z,r,color)=>oval(u+side,ay+y,23+z,1,color,0,r,r)
  if(id==='flowers'){
   bar(3,0,11,1.8,pine)
   for(const [y,z] of [[-3,-4],[-3,4],[-7,0],[1,0]])dot(y,z,3,paper)
   dot(-3,0,2,yellow)
  }
  if(id==='vintageShop'){
   bar(-3,0,5,16,paper);bar(2,0,11,9,paper);bar(4,0,2,9,red)
  }
  if(id==='iceShop'){
   for(let j=0;j<4;j++)bar(j*2+1,0,2,9-2*j,brown)
   dot(-3,0,5,paper)
  }
  if(id==='burgerShop'){
   bar(-4,0,5,14,yellow);bar(0,0,3,16,umber);bar(4,0,4,14,yellow)
  }
  if(id==='petShop'){
   dot(3,0,4.5,paper)
   for(const z of [-5,0,5])dot(z?-3:-6,z,2,paper)
  }
  if(id==='gallery'){
   bar(0,0,13,15,brown);box(u+side*1.3,ay,23,.6,10,12,sand,0)
   box(u+side*2,ay+2,22,.6,4,8,clay,0)
  }
  if(id==='artShop')for(let j=-1;j<=1;j++){
   bar(1,5*j,11,3,[red,yellow,pine][j+1]);bar(-6,5*j,3,2,paper)
  }
  if(id==='comicShop'){
   bar(-2,0,10,16,paper);bar(4,-4,4,3,paper)
   for(const z of [-4,0,4])box(u+side*1.4,ay-2,23+z,.6,2,2,ink,0)
  }
  if(id==='toysShop'){
   bar(-4,0,7,7,yellow);bar(4,-4,7,7,red);bar(4,4,7,7,pine)
  }
  if(id==='laundry'){
   bar(0,0,17,14,paper);dot(1,0,5,denim);bar(-6,-3,1,3,pine)
  }
  if(id==='barber')for(let j=-2;j<=2;j++)bar(j*3,0,3,7,j%2?paper:j?red:denim)
  if(id==='bagel'||id==='tireShop'){
   oval(u+side,ay,23,1, id==='bagel'?sand:ink,0,9,9)
   oval(u+side*2,ay,23,1,id==='bagel'?brown:paper,0,id==='bagel'?3:6,id==='bagel'?3:6)
  }
  if(id==='bagBakery'){
   oval(u+side,ay,23,1,clay,0,6,10)
   for(const z of [19,23,27])rod([u+side*2,ay-4,z+1],[u+side*2,ay,z-1],.8,sand)
  }
  if(id==='toolsShop'){bar(2,0,13,3,yellow);bar(-5,0,5,14,paper)}
  if(id==='records'){oval(u+side,ay,23,1,ink,0,9,9);oval(u+side*2,ay,23,1,paper,0,3,3)}
  if(id==='books')for(let j=-1;j<=1;j++)bar(j,5*j,14-2*j,3,[yellow,paper,clay][j+1])
  if(id==='electronics'){bar(0,0,11,16,paper);box(u+side*1.3,ay,23,.6,8,13,denim,0);bar(7,0,2,8,paper)}
  if(id==='pizza')for(let j=0;j<5;j++)bar(j*3-6,0,3,16-j*3,j?yellow:paper)
 }
}

// Repeated classroom artwork shares four texture draws across the four wings.
function schoolPanes(T,parent){
 const batches=new Map()
 function pane(map,x,y,z,width,height,face){
  if(!batches.has(map))batches.set(map,{p:[],uv:[]})
  const {p,uv}=batches.get(map)
  face.updateMatrix()
  for(const [a,b] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]]){
   const q=new T.Vector3(x+(a-.5)*width,y+(b-.5)*height,z).applyMatrix4(face.matrix)
   p.push(q.x,q.y,q.z);uv.push(a,b)
  }
 }
 function finish(){
  for(const [map,{p,uv}] of batches){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   parent.add(new T.Mesh(geo,new T.MeshBasicMaterial({map,alphaTest:.45})))
  }
 }
 return {pane,finish}
}
