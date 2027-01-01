// Broccoli · Ink, saved front. The waistband is the origin and the
// shoulder, elbow and wrist pivots are in 480-unit Parts coordinates.
function makeBroccoliBody(body,parts,key){
 const cream=0xfff9ea,thread=0x241d17,leaf=0x54895f
 const hip=parts.get('body').origin
 const shirt=group(body),arms=[]
 shirt.name='Pocket tee'
 function dye(m,id){paintMesh(m,id);return m}
 // A ring is [height, half width, half depth, centre-to-side hem drop].
 // The same curved hem and cuff turn all the way around to the back.
 function loft(parent,id,color,rows,n=40){
  const pos=[],index=[]
  rows.forEach(([y,w,d,drop=0],j)=>{
   for(let i=0;i<n;i++){
    const a=TAU*i/n,s=sin(a),c=cos(a)
    pos.push(w*s,y+drop*s*s,d*c)
    if(j){
     const p=n*(j-1)+i,q=n*(j-1)+(i+1)%n
     index.push(p,q,q+n,p,q+n,p+n)
    }
   }
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(index)
  return dye(add(parent,new T.Mesh(g,mat(color))),id)
 }
 function seam(parent,id,y,w,d,drop,r){
  const points=[]
  for(let i=0;i<48;i++){
   const a=i*TAU/48
   points.push(V(w*sin(a),y+drop*sin(a)**2,d*cos(a)))
  }
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(points,true),48,r,6,true)
  dye(add(parent,new T.Mesh(g,mat(thread))),id)
 }
 loft(shirt,209,cream,[
  [4.1,0,0],[4.1,30,20.45,1.8],[4.6,32,21,1.8],[6,32.4,21,1.7],
  [10,31.7,20.9,1.5],[23,29.4,20.4,1],[36,27.1,19.6,.6],
  [49,25,18.7],[58,24,17.5],[63,23.4,15.8],[66,20,12],[68,0,0]
 ],56)
 seam(shirt,209,10.1,31.7,20.94,1.55,.86)
 // A sewn, shallow pocket bends around the chest. A rolled welt and
 // a small return on the inside give the opening depth from the side.
 function front(x,y){
  const d=21.3-.049*y,w=33.4-.174*y
  return d*Math.sqrt(1-(x/w)**2)
 }
 const pocket=group(shirt)
 pocket.name='Sprout pocket'
 const pos=[],idx=[],welt=[]
 for(let i=0;i<=24;i++){
  const u=i/12-1,x=u*13.1,low=17.2+5.7*u*u,top=36.4
  const j=pos.length/3
  for(const [h,d] of [[low,-.8],[low,1.55],[top,3.6],[top,-.35],[low,-.8]])pos.push(x,h,front(x,h)+d)
  welt.push(V(x,31.4,front(x,31.4)+3.08))
  if(i)for(let n=0;n<4;n++){
   const p=j+n
   idx.push(p-5,p-4,p,p-4,p+1,p)
  }
  if(!i||i===24)idx.push(j,j+1,j+2,j,j+2,j+3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx)
 dye(add(pocket,new T.Mesh(geo,mat(cream))),214)
 dye(path(pocket,thread,.83,welt,24),214)
 const sprout=group(shirt,0,33.1,21.7)
 sprout.name='Two leaves'
 for(const s of [-1,1]){
  const bud=group(sprout,s*.4)
  bud.rotation.z=-s*.62
  const blade=loft(bud,213,leaf,[[0,0,0],[2,2.9,.9],[6,4.7,1.5],[9,5,1.6],[12,4.4,1.4],[15,2.8,1],[19.5,0,0]],16)
  blade.rotation.x=-.06
  const suffix=s<0?'left':'right',id=s<0?211:212
  const point=name=>parts.get(name+'_'+suffix).origin
  const start=point('arm'),middle=point('forearm'),end=point('hand')
  const upper=start.distanceTo(middle),lower=middle.distanceTo(end)
  const shoulder=group(body),elbow=group(shoulder,0,-upper),wrist=group(elbow,0,-lower)
  shoulder.position.copy(start).sub(hip)
  shoulder.position.z=4*s
  shoulder.position.x+=s*1.5
  shoulder.name='Short sleeve '+suffix
  elbow.name='Elbow '+suffix
  // The cuff slopes down from the shoulder, enclosing the elbow even
  // on the high wave. Its embroidery follows that same local axis.
  loft(shoulder,210,cream,[
   [-upper+1.1,0,0],[-upper+1.1,9.1,9],[-upper+2,10.1,9.4],
   [-upper+7.25,10.1,9.45]
  ],28)
  loft(shoulder,209,cream,[
   [-upper+7.25,10.1,9.45],[-11,9.7,9.2],[-4,9,8.6],
   [1,7.8,7.6],[5,5.4,5.8],[7,3,3.2],[7.6,0,0]
  ],28)

  dye(rod(shoulder,cream,5,V(0,-upper+8),V(0,-upper)),id)
  dye(egg(elbow,cream,0,0,0,5.1,5.1,5.1,20),id)
  dye(rod(elbow,cream,5,V(),V(0,-lower),4.6,20),id)
  // The same palmPath, finger folds and bevel as the other people.
  // Its thumb points toward the waist in Stand.
  syncPeople3.openHand(wrist,id)
  wrist.name='Palm '+suffix
  wrist.scale.set(-s*.78,1,1.68)
  arms.push({s,shoulder,elbow,wrist,angle:Math.atan2(abs(middle.x-start.x),start.y-middle.y)})
 }
 poseBroccoliBody.joints=arms
 return poseBroccoliBody
 function poseBroccoliBody(g,t,u,hop){
  const rest=u.act==='Rest',talk=u.act==='Talk',jump=clamp(hop/46)
  const phase=t*TAU*(u.castMotion?.speed??100)/100
  const nod=talk?sin(2*phase-.4):0,breath=rest?0:sin(phase/3)*(1-g.weight)
  const wave=g.wave||0,hello=wave*sin(phase*2-.5)
  const chat=talk?.72+.16*nod+.06*sin(phase/1.5):0
  sprout.rotation.z=.065*g.drive+.044*breath+.055*nod
  sprout.rotation.x=.047*g.rise+.11*jump
  for(const {s,shoulder,elbow,wrist,angle} of arms){
   const active=s<0,reach=active?wave:0,speak=active?chat:0
   const swing=s*g.drive*(.62+.43*g.runBlend)
   // The near arm travels back with the advancing leg. Gather both
   // hands forward together for the hop. Roll a raised palm inwards.
   shoulder.rotation.set(swing-.43*jump-.15*speak-.15*reach,0,
    s*(angle+.028+.015*breath-.055*g.weight+.68*reach+.48*speak+.13*jump),'XYZ')
   if(active)shoulder.rotateOnWorldAxis(V(0,1,0),(.54+.57*g.presentSide)*(reach+.76*speak))
   elbow.rotation.set(-.15*g.weight-.57*g.runBlend-.21*jump-.31*speak-.30*reach,0,
    s*(-angle+.093+.235*g.weight+1.43*reach+1.45*speak+(active?.14*hello:0)),'XYZ')
   wrist.rotation.set(.16+.095*g.runBlend,s*(.61+.25*g.weight)+3.58*reach+4.24*speak,
    s*(-.054+.015*reach-.02*speak+(active?.33*hello:0)),'ZXY')
  }
 }
}
