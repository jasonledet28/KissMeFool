const fixtureTitles={signs:'Street sign',lights:'Streetlight',fences:'Fence',shops:'Storefront'}
// Assemblies are values. The original asset ID still owns placement, feedback,
// collision and saved map identity. Absent overrides use the original drawing.
const fixtureGroups={
 fences:['fence','woodFence','chainFence','chainGap','stoneFence'],
 lights:['lamp','globe','lantern','parkLight'],
 shops:['pizza','barber','books','gallery','bagel','deli','records','laundry','flowers','studio'],
 signs:['stop','yield','oneway','noPark','cycle','post','streetPair','bus']
}
const fixtureFamily=id=>Object.keys(fixtureGroups).find(group=>fixtureGroups[group].includes(id))
const fixtureFaces={stop:'Stop',yield:'Yield',oneway:'Do not enter',noPark:'No parking',cycle:'Bike lane',street:'Street name',arrow:'Directional arrow',parking:'Parking hours',bus:'Bus stop'}
function fixtureDefault(id){
 const kind=fixtureFamily(id)
 if(kind==='shops'){
  const b=streetKit.building(id)
  return {kind,awning:b.awning,door:b.door,frame:b.frame,trim:'original',name:'',shelves:'original',pane:'original'}
 }
 if(kind==='fences'){
  const type=({fence:'iron',woodFence:'wood',chainFence:'wire',chainGap:'torn',stoneFence:'stone'})[id]
  return {kind,panel:type,post:type==='torn'?'wire':type,cap:type==='iron'?'ball':'flat',gate:'off',ends:'both'}
 }
 if(kind==='lights')return {kind,base:id==='lamp'?'stepped':id==='parkLight'?'park':'turned',pole:id==='lamp'?'iron':id==='parkLight'?'park':'green',height:id==='lamp'?179:id==='parkLight'?175:164,head:id,arm:id==='lamp'?'curve':id==='parkLight'?'straight':'off',banner:'off',angle:0}
 if(kind==='signs'){
  const pair=id==='streetPair',names=pair||id==='post'
  return {kind,pole:id==='bus'?'transit':names?'street':'standard',faces:[
   {face:names?'street':id,angle:pair?90:0,y:id==='bus'?176:names?158:135,text:pair?'6 AV':names?'UNION ST':''},
   {face:names?'street':'off',angle:0,y:names?126:77,text:pair?'PRESIDENT ST':'7 AV'},
   {face:'off',angle:180,y:135,text:'PARK SLOPE'}
  ]}
 }
}
function fixtureText(value){
 return String(value||'').toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,16).trim()
}
function drawSignAssembly(q,p){
 const {board,drum,dot,word,stroke,iron,pine,paper,ink,face,mount}=p
 const faces=q.faces.filter(o=>Object.hasOwn(fixtureFaces,o.face))
 const height=Math.max(({standard:145,tall:191,street:172,decorative:177,transit:184})[q.pole]||145,...faces.map(o=>o.y+8))
 const r=q.pole==='standard'?2.5:3
 if(!q.part||q.part==='pole'){
  drum(0,0,0,height,r,iron)
  drum(0,0,0,6,q.pole==='transit'?9:6,pine)
  if(q.pole==='decorative'){
   drum(0,0,6,23,7,iron,4);drum(0,0,27,4,6,pine);dot(0,height,0,5,pine)
  }else if(q.pole==='street')dot(0,height,0,3.3,iron)
 }
 if(q.part==='pole')return
 for(const o of faces){
  // Rotate around the shaft, with a small stand-off for the plate.
  mount(o.angle,o.y-(o.face==='bus'?176:135),o.face==='bus'?6:1,()=>{
   if(o.face==='street'){
    const name=fixtureText(o.text)||'7 AV'
    const w=Math.max(52,Math.min(128,name.length*9+14))
    const mid=4+w/2
    board(mid,135,-1,w,23,3,pine)
    board(4,135,-1,6,24,7,iron)
    for(const side of [-1,1])word(name,0,135,2,Math.min(10,(w-7)/(1.1*name.length)),paper,1,.69,([x,y,z])=>[mid+x*side,y,-1+z*side])
   }else if(o.face==='arrow'){
    board(0,135,4,60,23,3,paper)
    stroke([[-22,135,6],[20,135,6]],4,ink)
    stroke([[11,143,6],[21,135,6],[11,127,6]],4,ink)
   }else if(o.face==='parking'){
    board(0,135,4,44,45,3,paper)
    word('P',0,144,6,13,pine)
    word(fixtureText(o.text).slice(0,7)||'2 HR',0,127,6,6,pine,.8)
   }else face(o.face)
  })
 }
}
function drawLightAssembly(q,p){
 const {T,V,drum,shape,tube,board,stroke,word,iron,paper,pine,sun,denim,lightHead,mount}=p
 const h=q.height
 if(q.base==='stepped'){
  drum(0,0,0,6,12,pine);drum(0,0,6,30,9,pine,7);drum(0,0,35,4,9,iron)
 }else if(q.base==='turned'){
  drum(0,0,0,7,13,pine);drum(0,0,7,32,9,iron,6);drum(0,0,38,4,7,iron)
 }else{
  drum(0,0,0,9,10,iron);drum(0,0,9,26,7,iron,5);drum(0,0,35,4,7,iron)
 }
 const color=q.pole==='green'?pine:iron,r=q.pole==='park'?2.5:q.pole==='green'?4:3.2
 drum(0,0,38,h-36,r,color,Math.min(r,3))
 for(const y of [44,h-9])drum(0,0,y,3,6,iron)
 if(q.banner!=='off'){
  const s=q.banner==='left'?-1:1
  for(const y of [78,137])tube([0,y,0],[44*s,y,0],1.6,iron)
  board(24*s,107.5,0,34,58,2,denim)
  for(const side of [-1,1]){
   const points=Array.from({length:11},(_,i)=>{
    const a=i*Math.PI/5,R=i%2?6:14
    return [24*s+R*Math.sin(a),107+R*Math.cos(a),side*1.4]
   })
   stroke(points,2.5,sun)
  }
 }
 const pendant=q.head==='lamp'||q.head==='parkLight'
 const reach=q.arm==='off'?0:q.arm==='curve'?45:59
 const joint=pendant?h-12:h
 mount(q.angle,0,0,()=>{
  if(q.arm==='curve'){
   const path=new T.CubicBezierCurve3(V(0,h,0),V(0,h+40,0),V(reach,h+34,0),V(reach,h+12,0))
   shape(a=>new T.TubeGeometry(path,14,3+a,8,false),iron,1)
  }else if(q.arm==='straight'){
   tube([0,h,0],[reach,h,0],2.6,iron)
   tube([0,h-21,0],[23,h,0],1.55,iron)
   if(pendant)tube([reach,h,0],[reach,joint,0],1.6,iron)
  }
 })
 const y=q.arm==='curve'?h+12:pendant?joint:h
 const [ox,oy]=q.head==='lamp'?[45,191]:q.head==='parkLight'?[59,163]:[0,164]
 mount(q.angle,y-oy,0,()=>lightHead(q.head),reach-ox)
 return {r,height:h-36}
}
function drawFenceAssembly(id,q,p){
 const {board,bar,drum,dot,tube,iron,sand,stone,brown,ink}=p
 const [w,h]=id==='fence'?[132,63]:id==='stoneFence'?[72,42]:[streetKit.defs[id].w,streetKit.defs[id].h]
 const edge=w/2-4,H=h-6,colors={wood:brown,stone:sand,iron,wire:'#718985'}
 const {umber,clay}=streetKit.colors(p.opt.tone??3)
 const post=q.post==='wood'?umber:colors[q.post]||iron,panel=id==='chainGap'?'torn':q.panel
 const paint=colors[panel]||colors.wire
 for(const s of [-1,1]){
  if(q.ends==='left'&&s>0||q.ends==='right'&&s<0)continue
  const x=edge*s
  if(q.post==='wire')drum(x,0,0,H,3,post,3,0,8)
  else board(x,H/2,0,7,H,7,post)
  board(x,3,0,9,6,9,post)
  if(q.cap==='ball')dot(x,H+2,0,4,post)
  if(q.cap==='flat')board(x,H+1,0,9,3,9,post)
  if(q.cap==='tiered'){board(x,H,0,10,3,10,post);board(x,H+3,0,7,3,7,q.post==='wood'?clay:post)}
 }
 if(panel==='torn'){
  streetKit.chainGap((a,b,r,c)=>bar(a,b,r,c,r,0,5),true)
  tube([-edge,H,0],[edge,H,0],2.1,paint)
  return
 }
 const gate=q.gate!=='off',g=Math.min(edge*.48,32)
 function section(l,r){
  const mid=(l+r)/2,span=r-l
  for(const y of [6,H-4])board(mid,y,0,span,panel==='stone'?6:3,4,paint)
  const n=Math.max(2,Math.round(span/(panel==='wood'?13:11)))
  if(panel==='wire'){
   for(const sign of [-1,1])for(let t=-H;t<span;t+=15){
    const x1=Math.max(0,t),x2=Math.min(span,t+H-10)
    if(x2<=x1)continue
    const pt=x=>[l+x,sign===1?6+x-t:H-4-x+t,0]
    bar(pt(x1),pt(x2),.53,paint,.53,0,4)
   }
  }else for(let j=0;j<n;j++){
   const x=l+(j+.5)*span/n
   if(panel==='wood'){
    const width=span/n-1.25
    board(x,H/2,2.4,width,H,3,j%3===1?clay:brown)
    board(x-width/2+.5,H/2,4,1,H,.35,umber)
    if(j%3===0)board(x+1,H*.38,4,1,H*.17,.4,umber)
    for(const y of [6,H-4])board(x,y,4.1,1.2,1.2,.6,ink)
   }else if(panel==='stone'){
    drum(x,0,8,H*.38,4,sand,2.3,0,7)
    drum(x,0,8+H*.38,H*.62-14,2.3,stone,3.6,0,7)
   }else{
    board(x,H/2,0,2,H,2,iron)
    dot(x,H,0,2.3,iron,0)
   }
  }
 }
 if(!gate)section(-edge,edge)
 else{
  section(-edge,-g);section(g,edge)
  for(const s of [-1,1])board(g*s,H/2,0,4,H,6,post)
  const hinge=q.gate==='left'?-1:1
  section(-g+3,g-3)
  tube([hinge*(g-3),7,5],[-hinge*(g-3),H-5,5],1.55,post)
  for(const y of [7,H-6])board(hinge*(g-2),y,4.8,8,3,2,ink)
  board(-hinge*(g-3),H*.62,5,10,4,2,ink)
 }
}
function fixtureFit(q){
 if(q.kind==='lights'&&q.height===150&&q.banner!=='off'&&q.arm==='straight'&&
   (q.banner==='left'&&q.angle===180||q.banner==='right'&&q.angle===0))return 'Move the banner to the other side or raise the pole.'
 if(q.kind!=='signs')return ''
 const list=q.faces.filter(o=>o.face!=='off')
 const span=o=>({bus:[-109,24],street:[-12,12],arrow:[-12,12],yield:[-30,16],noPark:[-26,26]})[o.face]||[-23,23]
 for(const [i,a] of list.entries())for(const b of list.slice(i+1)){
  if((a.angle+180)%360===b.angle&&![a.face,b.face].some(s=>s==='street'||s==='bus'))continue
  const [lo,hi]=span(a),[l,h]=span(b)
  if(a.y+hi+3>b.y+l&&a.y+lo<b.y+h+3)return 'Move the overlapping signs apart or turn one to the other side.'
 }
 return ''
}
