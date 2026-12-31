// Carroll Street slip road. Only the apron up to the construction gate is
// open. Leave the existing greenway and its paint continuous across the mouth.
function bridgeApproach(T){
 const group=new T.Group(),cx=BRIDGE_RAMP.x,half=BRIDGE_RAMP.half
 group.name='Brooklyn Bridge approach'
 const ink='#302f30',steel='#526663',sand='#d7bda0',paper='#fff6db',orange='#f1763a',amber='#ffbf40'
 const {box,rod,finish}=cornerPen(group,{ink},'meters')
 const stop=PARK_ZN-EDGE_GRASS_D,start=GZ0-RD_HALF_S,end=stop-65
 const cycle=stop+1.4
 const lift=.091
 groundLifts.push({x0:cx-half,x1:cx+half,z0:stop,z1:start,lift})
 // The eastern approach follows the grade of the bridge, curving against
 // its outer parapet just before it disappears behind the northern trees.
 function point(z,offset,h=0){
  const t=Math.max(0,Math.min(1,(stop-z)/65)),f=t*t*(3-2*t)
  const x=cx+offset-4.882*f
  return [x,(1-f)*(H(x,z)+lift)+f*(8.2-.05*x)+h,z]
 }
 const pos=[],uv=[],idx=[]
 function road(z0,z1){
  const count=Math.ceil((z0-z1)/.8)
  for(let i=0;i<=count;i++){
   const z=z0+(z1-z0)*i/count
   for(let j=0;j<=6;j++){
    const k=pos.length/3,x=half*(j/3-1)
    pos.push(...point(z,x));uv.push(x/4,z/4)
    if(i&&j)idx.push(k-8,k-7,k,k-8,k,k-1)
   }
  }
 }
 road(start,cycle+2.25);road(cycle,end)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx)
 const pavement=new T.Mesh(geo,roadMat())
 pavement.userData.seeFlat=true;group.add(pavement)
 // Batch the painted edges, center dashes and raised concrete parapets.
 const vertices=[],colors=[]
 function strip(a,b,x0,x1,y0,y1,color){
  const v0=point(a,x0,y0),v1=point(a,x1,y1),v2=point(b,x1,y1),v3=point(b,x0,y0),c=new T.Color(color)
  for(const v of [v0,v1,v2,v0,v2,v3]){vertices.push(...v);colors.push(c.r,c.g,c.b)}
 }
 for(const side of [-1,1]){
  const x=side*(half-.16),outer=side*(half+.17),inner=side*half
  for(let i=0;i<Math.ceil(start-end);i++){
   const a=start-i,b=Math.max(end,a-1)
   if(a>cycle+2.25)strip(a,Math.max(b,cycle+2.25),x,x+.07,.012,.012,paper)
   if(b<cycle)strip(Math.min(a,cycle),b,x,x+.07,.012,.012,paper)
   if(a>stop)continue
   strip(a,b,outer,outer,-.43,.57,steel)
   strip(a,b,inner,inner,-.36,.57,'#817d71')
   strip(a,b,inner,outer,.57,.57,sand)
   strip(a,b,inner,inner,.46,.51,paper)
   if(i%4===0)rod(point(a,outer,.53),point(a,outer,.94),.05,steel)
   strip(a,b,outer,outer,.85,.94,ink)
  }
 }
 for(let a=stop;a>end;a-=2.5)strip(a,a-1.35,-.057,.057,.015,.015,amber)
 strip(start-.17,start-.53,.1,half-.17,.017,.017,paper)
 strip(start-2.9,start-4.24,-.057,.057,.013,.013,amber)
 // Crosswalk on the existing sidewalk, flanked by dotted bike priority markings.
 for(let j=-4;j<=4;j++)strip(start-.7,start-1.93,j*.51-.13,j*.51+.13,.018,.018,paper)
 for(const a of [cycle+2.28,cycle-.07])for(let j=-5;j<=5;j++)strip(a,a-.08,j*.43-.13,j*.43+.13,.014,.014,paper)
 const paint=new T.BufferGeometry()
 paint.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 paint.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const trim=new T.Mesh(paint,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 trim.userData.seeFlat=true;group.add(trim)
 // Two striped trestles follow the slope, meeting at the road center.
 function panel(x,y,z,w,h,color,draw){
  const canvas=document.createElement('canvas')
  canvas.width=960;canvas.height=Math.round(960*h/w)
  const c=canvas.getContext('2d')
  c.fillStyle=color;c.fillRect(0,0,960,canvas.height);draw(c,canvas.height)
  // Use the painted board itself as the front face to avoid depth bands.
  box(x,y,z,w,h,.061,color,.016,0,true)
  const board=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas)}))
  board.position.set(x,y,z+.0305);group.add(board)
 }
 const z=stop+.22,sign=cx+1.7,y=H(sign,z)+lift
 for(const side of [-1,1]){
  const x=cx+1.75*side,base=H(x,z)+lift
  for(const p of [x-1.39,x+1.39]){
   const ground=H(p,z)+lift
   box(p,ground+.037,z,.15,.08,.64,steel,.011)
   box(p,(ground+base+.82)*.5,z,.092,base+.82-ground,.085,steel,.011)
   rod([p,base+.79,z],[p,base+.91,z],.095,ink)
   rod([p,base+.9,z],[p,base+1.06,z],.082,amber,.009,.065)
  }
  panel(x,base+.57,z+.088,3.48,.37,paper,(c,h)=>{
   c.fillStyle=orange
   for(let j=-1;j<9;j++){
    const px=j*120
    c.beginPath();c.moveTo(px,0);c.lineTo(px+60,0)
    c.lineTo(px+60+side*60,h);c.lineTo(px+side*60,h);c.fill()
   }
   c.fillStyle=ink
   for(const a of [100,860]){c.beginPath();c.arc(a,h/2,6,0,7);c.fill()}
  })
  box(x,base+.217,z+.06,3.47,.1,.065,orange,.011)
  const sx=sign+side*.92
  box(sx,y+.89,z-.08,.106,1.73,.07,steel,.012)
  for(const off of [1.6,2.93]){
   const [px,py,pz]=point(z+.81,off*side)
   solids.push({x:px,z:pz,r:.15})
   box(px,py+.022,pz,.35,.05,.35,ink,.009)
   rod([px,py+.043,pz],[px,py+.495,pz],.14,orange,.009,.034)
   rod([px,py+.233,pz],[px,py+.33,pz],.101,paper,0,.078)
  }
 }
 panel(sign,y+1.15,z+.14,2.79,.53,orange,(c,h)=>{
  c.strokeStyle=c.fillStyle=ink;c.lineWidth=8;c.strokeRect(13,13,934,h-26)
  c.textAlign='center';c.font='900 101px Helvetica Neue, Arial, sans-serif'
  c.fillText('UNDER CONSTRUCTION',480,h*.7,883)
 })
 panel(sign,y+1.82,z,2.59,.65,'#28594e',(c,h)=>{
  c.strokeStyle=c.fillStyle=paper;c.lineWidth=9;c.strokeRect(14,14,932,h-28)
  c.textAlign='center';c.font='bold 114px Helvetica Neue, Arial, sans-serif'
  c.fillText('Brooklyn Bridge',407,h*.67,713)
  c.lineWidth=24;c.lineCap=c.lineJoin='round'
  c.beginPath();c.moveTo(846,181);c.lineTo(846,61);c.moveTo(796,111);c.lineTo(846,61);c.lineTo(896,111);c.stroke()
 })
 solids.push({x:cx,z,hx:3.51,hz:.24})
 finish()
 return group
}
